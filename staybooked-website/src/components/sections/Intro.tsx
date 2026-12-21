/**
 * INTRO (home, 12/21): sits right under the hero. The pitch paragraph that used to be in the hero on the
 * left, and a "How it works" card on the right that looks like a sheet of paper so it lifts off the page.
 * `card` picks the paper treatment while Kolby compares options (see .pitch-card--* in index.css).
 */
const STEPS = [
  { num: '01', title: 'A call', text: 'We learn your business, your numbers and what you have tried so far.' },
  { num: '02', title: 'A plan', text: 'We study your competition and your customers, then show you exactly what we will run.' },
  { num: '03', title: 'Launch', text: 'Ads go live, every lead gets answered, and we keep doing more of what books.' },
]

export default function Intro({ card = 'paper' }: { card?: string }) {
  return (
    <section className="pitch" id="pitch">
      <div className="pitch-inner">
        <p className="pitch-pitch">
          We're a small team, and we treat your business like it's our own. We run the ads, answer every new
          lead and keep your calendar full, so you can get on with the work in front of you. When you call, you
          talk to the people doing the work, not a call center.
        </p>
        <div className={`pitch-card pitch-card--${card}`}>
          <h2 className="pitch-card-title">How it works</h2>
          <ol className="pitch-steps">
            {STEPS.map((s) => (
              <li key={s.num}>
                <span className="pitch-num">{s.num}</span>
                <div>
                  <h3 className="pitch-step-title">{s.title}</h3>
                  <p className="pitch-step-text">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
