import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { ABOUT } from '@/lib/about'

/**
 * ABOUT US (home, 12/22): replaced the "Meet Our Team" headshot row. Title on the left, a few short paragraphs
 * on the right. Wording is in src/lib/about.ts. (The team page it used to link to is gone.)
 */
export default function About() {
  return (
    <section className="section section-offwhite" id="about">
      <Reveal className="wrap about-inner" amount={0.25}>
        <RevealItem as="h2" className="title about-title">{ABOUT.title}</RevealItem>
        <div className="about-copy">
          {ABOUT.paragraphs.map((p) => (
            <RevealItem as="p" className="about-p" key={p}>{p}</RevealItem>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
