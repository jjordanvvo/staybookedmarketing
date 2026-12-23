import { Link } from 'react-router-dom'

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
          We've made quite the claim, we know. Allow us to explain. Most businesses hand their marketing team a
          check and hope for the best. But online advertising isn't the same as it was in 2010, and most agencies
          can't keep up with how fast it keeps changing. We don't blame them, but that's exactly why we take a
          different approach. StayBooked was started by a group of{" "}
          <Link className="pitch-link" to="/#about">young entrepreneurs</Link> who grew up inside this new
          world of marketing. Through modern advertising strategies, we turn a massive amount of exposure into
          real customers, with one goal: to scale your business, no matter the niche.
        </p>
        <h2 className="pitch-wwd" id="what-we-do">
          What<br />we<br />do
        </h2>
      </div>
    </section>
  )
}
