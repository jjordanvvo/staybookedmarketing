/**
 * Prerender — build-time SEO snapshots for every route (run after vite build).
 *
 * The site is a client-rendered React SPA, which search engines, AI crawlers,
 * and link previews can't reliably read. This script reads the built shell
 * (dist/index.html), and for each route writes a fully-formed static HTML
 * page: per-route title, meta description, canonical + Open Graph tags,
 * JSON-LD schema, and real semantic content inside #root. React still takes
 * over on load (createRoot replaces the content), so nothing changes for
 * visitors — crawlers just finally see the whole site.
 *
 * Copy is imported from the same data modules the app renders from, so it
 * can never drift. Routes with content: /, /team, /niches/*, /book.
 * Meta-only: /healthcare, /free-call, /privacy, /terms.
 *
 * Also regenerates dist/sitemap.xml with every route.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { GUIDES, GuideArticle, GuideLinks } from '../src/components/Guides'
import { join, dirname } from 'node:path'
import { NICHES } from '../src/lib/niches'
import { SPEED_EVIDENCE } from '../src/lib/evidence'
import { FAQS } from '../src/lib/faqs'
import { FOUNDERS } from '../src/lib/founders'
import { STEPS as HOW_STEPS } from '../src/components/sections/HowWeWork'
import { FOLDERS } from '../src/components/sections/WorkFolders'
import { TERMS } from '../src/lib/terms'
import { NEXT_STEPS } from '../src/lib/nextSteps'
import { SYSTEM_STAGES } from '../src/lib/systemStages'
import { SERVICE_GROUPS, PROBLEMS, STRIP, serviceById } from '../src/lib/services'

const DIST = join(process.cwd(), 'dist')
const SITE = 'https://staybookedmarketing.com'
const TEMPLATE = readFileSync(join(DIST, 'index.html'), 'utf8')

/* ---------- helpers ---------- */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

const label = (t: string) => `<p class="label">${esc(t)}</p>`
const title = (t: string) => `<h2 class="title">${esc(t)}</h2>`
const h1 = (t: string) => `<h1 class="title">${esc(t)}</h1>`
const body = (t: string) => `<p class="body">${esc(t)}</p>`
const section = (inner: string, id = '', tone = '') =>
  `<section class="section ${tone}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`

const faqSchema = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
})

type Route = {
  /** URL path, e.g. / or /team or /niches/home-services */
  path: string
  title: string
  description: string
  content: string
  schema?: string
}

/** Write the template with this route's head + content. */
function writeRoute(r: Route) {
  let html = TEMPLATE
  html = html.replace(/<title>.*?<\/title>/, `<title>${esc(r.title)}</title>`)
  html = html.replace(
    /<meta name="description" content=".*?" \/>/,
    `<meta name="description" content="${esc(r.description)}" />`,
  )
  html = html.replace(
    /<link rel="canonical" href=".*?" \/>/,
    `<link rel="canonical" href="${SITE}${r.path === '/' ? '/' : r.path}" />`,
  )
  html = html.replace(
    /<meta property="og:title" content=".*?" \/>/,
    `<meta property="og:title" content="${esc(r.title)}" />`,
  )
  html = html.replace(
    /<meta property="og:description" content=".*?" \/>/,
    `<meta property="og:description" content="${esc(r.description)}" />`,
  )
  html = html.replace(
    /<meta property="og:url" content=".*?" \/>/,
    `<meta property="og:url" content="${SITE}${r.path === '/' ? '/' : r.path}" />`,
  )
  html = html.replace(
    /<meta name="twitter:title" content=".*?" \/>/,
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
  )
  html = html.replace(
    /<meta name="twitter:description" content=".*?" \/>/,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
  )
  if (r.schema) html = html.replace('</head>', `${r.schema}\n</head>`)
  html = html.replace('<div id="root"></div>', `<div id="root">${r.content}</div>`)

  const out = join(DIST, r.path === '/' ? 'index.html' : r.path.replace(/^\//, '') + '/index.html')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
  console.log('prerendered', r.path)
}

/* ---------- home ---------- */

const servicesHtml = (level: 'h3' | 'h2') =>
  SERVICE_GROUPS.map(
    (g) =>
      `<${level} id="${g.id}">${esc(g.title)}</${level}><p class="body">${esc(g.intro)}</p>` +
      g.services
        .map(
          (sv) =>
            `<article id="${level === 'h2' ? sv.id : `svc-${sv.id}`}"><h4>${esc(sv.name)}</h4><p class="body">${esc(sv.line)}</p><ul>${sv.how
              .map((h) => `<li>${esc(h)}</li>`)
              .join('')}</ul></article>`,
        )
        .join(''),
  ).join('')

const homeContent = [
  section(
    h1('Get found. Get booked.') +
      `<p class="body"><a href="/book">Book a free strategy call</a> or call <a href="tel:+18134805818">(813) 480-5818</a>.</p>` +
      body('One team for your ads, your follow-up and your calendar.'),
    'hero',
  ),
  section(STRIP.map((t) => `<p class="body"><strong>${esc(t.strong)}.</strong> ${esc(t.rest)}.</p>`).join(''), 'terms'),
  section(
    title('What we do') +
      body('One team runs all of it: we plan with you, put you in front of the right people, and turn them into customers.') +
      HOW_STEPS.map(
        (s) =>
          `<h3>${esc(s.word)}</h3><p class="body">${esc(s.desc)}</p><ul>${s.services
            .map((id) => `<li><a href="/services#${id}">${esc(serviceById(id).name)}</a></li>`)
            .join('')}${s.cta ? `<li><a href="${s.cta.to}">${esc(s.cta.label)}</a></li>` : ''}</ul>`,
      ).join('') +
      body("And when off-the-shelf software doesn't fit, we build it. Websites, booking flows, client portals and custom tools, wired into your CRM, calendar and ad accounts.") +
      `<p class="body"><a href="/services">See every service and how we do it</a></p>`,
    'services',
  ),
  section(
    title("Tell us what's wrong. We'll find the fix.") +
      PROBLEMS.map((p) => `<p class="body"><strong>${esc(p.problem)}</strong> ${esc(p.fix)}</p>`).join(''),
    'problems',
  ),
  section(
    title("Most businesses answer too slowly. Yours won't.") +
      SPEED_EVIDENCE.map(
        (s) => `<p class="body"><strong>${esc(s.figure)}.</strong> ${esc(s.text)} <a href="${esc(s.url)}">${esc(s.source)}</a></p>`,
      ).join(''),
    'evidence',
  ),
  section(
    title('How we work') +
      NEXT_STEPS.map((n, i) => `<p class="body"><strong>${String(i + 1).padStart(2, '0')}. ${esc(n.name)}.</strong> ${esc(n.desc)}</p>`).join('') +
      `<p class="body"><strong>${esc(TERMS[0].strong)}.</strong> ${esc(TERMS[0].rest)}.</p>`,
    'how',
  ),
  section(`<p class="body">People are always asking how we built this system. <a href="/the-system">Here's how.</a></p>`, 'the-system'),
  section(
    title('Meet Our Team.') +
      `<p class="body">No account managers and no ticket queue: ${FOUNDERS.map((f) => `${esc(f.name)} (${esc(f.title)})`).join(', ')}.</p><p class="body"><a href="/team">Read their bios</a></p>`,
    'founders',
  ),
  section(
    title('Questions people ask us') +
      FAQS.map((f) => `<p class="body"><strong>${esc(f.q)}</strong><br/>${esc(f.a)}</p>`).join(''),
    'faq',
    'section-offwhite',
  ),
].join('')

/* ---------- routes ---------- */

const routes: Route[] = [
  ...GUIDES.map(guide => ({
    path: guide.path,
    title: guide.title + ' | StayBooked Marketing',
    description: guide.description,
    content: renderToStaticMarkup(createElement(GuideArticle, { guide })),
  })),
  {
    path: '/',
    title: 'Modern advertising, built to scale your business | StayBooked Marketing',
    description:
      "Online advertising isn't what it was in 2010. We learn your business, run your ads on Meta, Google, YouTube, TikTok and AI search, and follow up with every lead until they become customers.",
    content: homeContent,
    schema: jsonLd(faqSchema(FAQS)),
  },
  {
    path: '/services',
    title: 'Services | Stay Booked Marketing',
    description:
      'Paid ads, SEO and AI search, organic content, influencer campaigns, lead generation systems, AI voice agents, email, SMS and CRM automation, and custom software.',
    content: section(
      h1('Everything we do, in one place.') +
        body('Most of what we build is one system with two halves. The front end finds people who want what you sell and gets them to raise their hand. The back end answers them in minutes, follows up until they decide, and puts them on your calendar. Hire us for one half or both.') +
        servicesHtml('h2') +
        renderToStaticMarkup(createElement(GuideLinks)) +
        `<h2 id="how">How we work</h2>` +
        FOLDERS.map(
          (f) =>
            `<h3>${esc(f.name)}</h3><p class="body">${esc(f.lead)}</p>` +
            f.items.map((it) => `<p class="body"><strong>${esc(it.h)}.</strong> ${esc(it.p)}</p>`).join(''),
        ).join('') +
        `<p class="body"><a href="/the-system">See the system behind the scenes</a> or <a href="/book">book a free strategy call</a>.</p>`,
      'services-page',
      'section-offwhite',
    ),
  },
  {
    path: '/team',
    title: 'Meet the Team | Stay Booked Marketing',
    description:
      'Meet the five founders behind Stay Booked Marketing, from Stanford to Penn, running every account hands-on.',
    content: section(
      h1('The people behind Stay Booked.') +
        FOUNDERS.map(
          (f) =>
            `<article><h3>${esc(f.name)}</h3><p><strong>${esc(f.title)}</strong></p>${
              f.degree ? `<p>${esc(f.degree)}</p>` : ''
            }<p class="body">${esc(f.bio)}</p>${
              f.email
                ? `<p><strong>Contact ${esc(f.name)}, ${esc(f.title)}</strong><br/>Email: <a href="mailto:${esc(f.email!)}">${esc(f.email)}</a>${
                    f.phone ? `<br/>Phone: <a href="tel:${esc(f.phone.replace(/[^\d+]/g, ''))}">${esc(f.phone)}</a>` : ''
                  }</p>`
                : ''
            }</article>`,
        ).join(''),
      'team',
    ),
  },
  ...NICHES.map((n): Route => {
    const seo = n.seo ?? { title: `${n.name} Marketing | Stay Booked Marketing`, description: n.desc }
    const content = section(
      label(`Industries / ${n.name}`) +
        h1(n.name) +
        body(n.desc) +
        `<p class="body">${esc(n.whatWeDo)}</p>` +
        `<p class="body"><strong>What we book:</strong> ${n.books.map(esc).join(', ')}.</p>` +
        `<p class="body"><strong>The system is tuned around</strong> ${esc(n.tuned)}.</p>` +
        `<p class="body"><strong>Your AI books in real time and reports to</strong> ${esc(n.handoff)}.</p>` +
        `<p class="body"><strong>Pricing:</strong> every program is quoted for your business after a free strategy call. No startup fee, and if we don't hit the goal we set together within 90 days, we keep working for free until we do. Ad spend goes directly to the ad platforms. <a href="/book">Book a strategy call</a> or <a href="/#industries">see every niche</a>.</p>`,
      `nd-${n.id}`,
      'section-offwhite',
    )
    return {
      path: `/niches/${n.id}`,
      title: seo.title,
      description: seo.description,
      content,
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Service',
        serviceType: `${n.name} marketing and lead generation`,
        description: seo.description,
        provider: {
          '@type': 'ProfessionalService',
          name: 'Stay Booked Marketing',
          url: SITE,
        },
        areaServed: 'United States',
      }),
    }
  }),
  {
    path: '/book',
    title: 'Book a Strategy Call | Stay Booked Marketing',
    description:
      'Book a free 15-minute strategy call: we audit your setup, tell you what we would do to get more customers booked, and give you a clear quote. You leave with a plan either way.',
    content: section(
      h1('Grab a time that works.') +
        `<p class="body">Pick a time on our calendar and it books instantly. No back and forth.</p>` +
        `<p class="body"><strong>15 minutes, straight answers.</strong> We audit your current setup, look at your market, and tell you exactly what we'd do to get more customers booked. You leave with a plan whether or not you hire us.</p>` +
        `<p class="body"><strong>A clear quote.</strong> What we'd build for your business, the ad budget we'd recommend, and your price. No surprises.</p>`,
      'book',
      'section-offwhite',
    ),
  },
  {
    path: '/the-system',
    title: 'How Our Lead System Works | Stay Booked Marketing',
    description:
      'How Stay Booked gets a reply to every lead within minutes and onto your calendar: capture, AI reply, qualification, booking, summaries and monthly tuning.',
    content: section(
      h1('How the system works behind the scenes') +
        SYSTEM_STAGES.map((st, i) => `<h2 id="${st.id}">${i + 1}. ${esc(st.title)}</h2><p class="body">${esc(st.body)}</p>`).join('') +
        `<p class="body"><a href="/book">Book a free strategy call</a></p>`,
      'system',
      'section-offwhite',
    ),
  },
  {
    path: '/healthcare',
    title: 'Healthcare Marketing | Stay Booked Marketing',
    description:
      'Compliance-first healthcare marketing: BAAs, PHI-safe tracking, state advertising rules, and booking systems for solo NPs, clinics and growing practices.',
    content: section(
      label('Industries / Healthcare') + h1('Marketing built for regulated healthcare.') +
        `<p class="body">We work with medical and healthcare practices of every size: solo NPs, independent clinics, and growing groups. The same system that books customers for any local business gets a compliance-first layer here.</p><p class="body"><a href="/">See how the system works</a> or <a href="/book">book a call</a>.</p>`,
      'hc-intro',
      'section-offwhite',
    ),
  },
  {
    path: '/free-call',
    title: 'Free Strategy Call | Stay Booked Marketing',
    description: 'A free strategy call: your business, your market, and a plan to book more jobs.',
    content: section(
      label('Free call') + h1('The free strategy call.') +
        `<p class="body">A real conversation about your business, not a pitch deck. <a href="/book">Book a time</a>.</p>`,
      'freecall',
      'section-offwhite',
    ),
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | Stay Booked Marketing',
    description: 'Stay Booked Marketing privacy policy.',
    content: section(label('Legal') + h1('Privacy policy.'), 'privacy'),
  },
  {
    path: '/terms',
    title: 'Terms of Service | Stay Booked Marketing',
    description: 'Stay Booked Marketing terms of service.',
    content: section(label('Legal') + h1('Terms of service.'), 'terms'),
  },
]

for (const r of routes) writeRoute(r)

/* ---------- sitemap ---------- */

const today = new Date().toISOString().slice(0, 10)
/* /answers/ AI-answer pages are built as static files by build-answers.ts —
   they aren't React routes, so they're appended to the sitemap here. */
const ANSWER_PATHS = [
  '/growth-calculator/',
  '/answers/',
  '/answers/lead-generation-agency',
  '/answers/marketing-agency-cost',
  ...NICHES.map((n) => `/answers/${n.id}-marketing`),
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...routes.map((r) => (r.path === '/' ? '/' : r.path)), ...ANSWER_PATHS]
  .map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')}
</urlset>
`
writeFileSync(join(DIST, 'sitemap.xml'), sitemap)
console.log('sitemap written,', routes.length, 'routes')
