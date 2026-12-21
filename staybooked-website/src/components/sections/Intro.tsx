/**
 * PITCH (home, 12/21): sits right under the hero. The pitch paragraph on the left and the "What we do" title
 * on the right, stacked on three lines and set flush right, introducing the Find / Qualify / Book rows below.
 * Classes are .pitch-* (not .intro-*: .intro is the fixed intro title card).
 */
export default function Intro() {
  return (
    <section className="pitch" id="pitch">
      <div className="pitch-inner">
        <p className="pitch-pitch">
          We're a small team, and we treat your business like it's our own. We run the ads, answer every new
          lead and keep your calendar full, so you can get on with the work in front of you. When you call, you
          talk to the people doing the work, not a call center.
        </p>
        <h2 className="pitch-wwd" id="what-we-do">
          What<br />we<br />do
        </h2>
      </div>
    </section>
  )
}
