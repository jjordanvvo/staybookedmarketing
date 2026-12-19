/**
 * TermsMarquee: proof first (founders, guarantee, speed), then the terms, in
 * one looping strip right under the hero. CSS-only loop
 * (two identical tracks sliding left); pauses on hover; reduced motion shows
 * a static, wrapping list instead.
 */
import { STRIP } from '@/lib/services'

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="tm-track" aria-hidden={hidden || undefined}>
      {STRIP.map((t) => (
        <li key={t.strong} className="tm-item">
          <strong>{t.strong}</strong>
          <span>{t.rest}</span>
        </li>
      ))}
    </ul>
  )
}

export default function TermsMarquee() {
  return (
    <section className="tm" id="terms" aria-label="Who we are, our guarantee and our terms">
      <div className="tm-rail">
        <Track />
        <Track hidden />
      </div>
    </section>
  )
}
