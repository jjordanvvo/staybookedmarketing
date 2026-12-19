import { Reveal, RevealItem } from '@/components/ui/Reveal'
import LeadForm from '@/components/ui/LeadForm'
import StepTree from '@/components/ui/StepTree'

/**
 * See what we can do for you. The four next steps grow as a small tree you
 * can tap through, then the form. The 90-day guarantee (moved here from the
 * old terms strip) sits right above the form, where the decision happens.
 */
export default function SeeWhatWeCanDo() {
  return (
    <section className="swc" id="how">
      <div className="swc-inner">
        <div className="swc-copy">
          <Reveal amount={0.2}>
            <RevealItem as="h2" className="title">How we work</RevealItem>
            <RevealItem as="p" className="body swc-lede">
              Four steps, and you know what you're getting and what you're paying before anything goes live.
            </RevealItem>
          </Reveal>
          <StepTree />
        </div>
        <div className="swc-side">
          <Reveal amount={0.3}>
            <RevealItem as="p" className="swc-guarantee">
              <strong>90-day guarantee.</strong> If we don't hit the goal we set together, we keep working for free until we do.
            </RevealItem>
          </Reveal>
          <Reveal className="swc-form" amount={0.1}>
            <RevealItem>
              <LeadForm source="see-what-we-can-do" />
            </RevealItem>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
