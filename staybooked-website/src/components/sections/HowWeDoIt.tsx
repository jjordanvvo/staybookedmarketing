/**
 * HOW WE DO IT (home, 12/21). Kolby's brief: not a tool list ("we use Meta, Google"); the point is
 * fewer tools, more strategy: study the competition, understand the customer, test.
 * Left: headline plus the things people expect to buy, struck out by hand. Right: the three habits as
 * ledger entries. Still, no scroll effects; the hand-drawn marks are plain SVG strokes in the logo orange.
 */
const STRUCK = ['Another app', 'A new dashboard', 'A bigger ad budget']

const HABITS = [
  {
    word: 'Study the competition',
    line: "Before we spend a dollar, we read your competitors' ads, offers and reviews, and find the gap they leave open.",
  },
  {
    word: 'Understand the customer',
    line: 'We learn what your customers worry about, in the words they actually use, and write every ad and text around it.',
  },
  {
    word: 'Test, then double down',
    line: 'We start small and run a few angles at once. Money moves to whatever books appointments. The rest gets cut.',
  },
]

export default function HowWeDoIt() {
  return (
    <section className="hwd" id="how-we-do-it" aria-labelledby="hwd-title">
      <div className="hwd-left">
        <h2 className="title hwd-title" id="hwd-title">
          Fewer tools.
          <br />
          More{' '}
          <span className="hwd-mark">
            <em>thinking.</em>
            <svg viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 12 C 40 5, 92 4, 140 7 S 200 11, 217 6" />
            </svg>
          </span>
        </h2>
        <ul className="hwd-struck" aria-label="What we don't lead with">
          {STRUCK.map((s) => (
            <li key={s}>
              <s>{s}</s>
            </li>
          ))}
        </ul>
        <p className="hwd-note">Anyone can buy software. We do the homework first.</p>
      </div>

      <ol className="hwd-list">
        {HABITS.map(({ word, line }, i) => (
          <li key={word} className="hwd-item">
            <span className="hwd-num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3 className="hwd-word">{word}</h3>
              <p className="hwd-line">{line}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
