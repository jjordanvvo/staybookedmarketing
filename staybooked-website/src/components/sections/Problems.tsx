import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { PROBLEMS } from '@/lib/services'

/**
 * Problems we solve: four general problems, each with a one-line fix. Kept broad on purpose so a visitor finds theirs
 * and connects the dots; the fit-check chat sits right under it.
 */
export default function Problems() {
  return (
    <section className="pr" id="problems">
      <div className="pr-inner">
        <Reveal className="pr-head" amount={0.4}>
          <RevealItem as="h2" className="title">Tell us what's wrong. We'll find the fix.</RevealItem>
          <RevealItem as="p" className="body pr-lede">
            Every plan starts with a study of your business and your competitors. Then we use only what fixes your problem.
          </RevealItem>
        </Reveal>
        <ul className="pr-list">
          {PROBLEMS.map((p) => (
            <Reveal as="li" className="pr-item" key={p.problem} amount={0.3}>
              <RevealItem as="h3" className="pr-problem">{p.problem}</RevealItem>
              <RevealItem as="p" className="pr-fix">{p.fix}</RevealItem>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
