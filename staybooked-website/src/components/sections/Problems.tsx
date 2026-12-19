import { Link } from 'react-router-dom'
import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { PROBLEMS } from '@/lib/services'

/**
 * Problems we solve: four general problems, each with the fix and the
 * services that make it. Kept broad on purpose so a visitor finds theirs
 * and connects the dots; the fit-check chat sits right under it.
 */
export default function Problems() {
  return (
    <section className="pr" id="problems">
      <div className="pr-inner">
        <Reveal className="pr-head" amount={0.4}>
          <RevealItem as="h2" className="title">Tell us what's wrong. We'll find the fix.</RevealItem>
          <RevealItem as="p" className="body pr-lede">
            Every plan starts with a study of your business: your market, your competitors, and what a new customer
            is worth to you. Then we use the services that fix your problem and skip the ones that don't.
          </RevealItem>
        </Reveal>
        <ul className="pr-list">
          {PROBLEMS.map((p) => (
            <Reveal as="li" className="pr-item" key={p.problem} amount={0.3}>
              <RevealItem as="h3" className="pr-problem">{p.problem}</RevealItem>
              <RevealItem as="p" className="pr-fix">{p.fix}</RevealItem>
              <RevealItem as="p" className="pr-uses">
                {p.uses.map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && <span className="pr-sep" aria-hidden="true"> / </span>}
                    <Link to={`/services#${s.id}`}>{s.name}</Link>
                  </span>
                ))}
              </RevealItem>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
