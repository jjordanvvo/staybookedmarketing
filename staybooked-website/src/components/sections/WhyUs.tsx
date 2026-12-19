import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { WHY } from '@/lib/services'

/** Why StayBooked: four plain reasons. The speed-to-lead research follows it. */
export default function WhyUs() {
  return (
    <section className="why" id="why">
      <div className="why-inner">
        <Reveal amount={0.4}>
          <RevealItem as="h2" className="title">Why businesses pick StayBooked</RevealItem>
        </Reveal>
        <Reveal as="ul" className="why-list" amount={0.2}>
          {WHY.map((w) => (
            <RevealItem as="li" className="why-item" key={w.head}>
              <h3 className="why-head">{w.head}</h3>
              <p className="why-body-text">{w.body}</p>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
