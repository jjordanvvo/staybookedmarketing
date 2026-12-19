import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { BUILT_FOR, PROOF } from '@/lib/services'

/**
 * ProofBand — right under the hero, where their logo wall would sit. We
 * can't show client logos yet, so it carries what we can stand behind: who
 * runs the work, the guarantee, the speed, the ownership, and the kinds of
 * businesses we've built for (no names until each client says yes).
 */
export default function ProofBand() {
  return (
    <section className="pb" id="proof" aria-label="Why you can trust us">
      <Reveal as="ul" className="pb-inner" amount={0.3}>
        {PROOF.map((p) => (
          <RevealItem as="li" className="pb-item" key={p.big}>
            <strong className="pb-big">{p.big}</strong>
            <span className="pb-small">{p.small}</span>
          </RevealItem>
        ))}
      </Reveal>
      <p className="pb-note">
        Systems we've built run for {BUILT_FOR.slice(0, -1).join(', ')} and {BUILT_FOR[BUILT_FOR.length - 1]} businesses.
      </p>
    </section>
  )
}
