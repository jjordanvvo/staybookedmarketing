import plane from '@/assets/paper-plane.webp'

/**
 * PaperPlane (12/21): the hand-off from the hero into What we do. A real-looking folded paper plane
 * (code-drawn: creative/sbm-site-art/plane/make_plane.py) sits across the seam between the two sections,
 * nose right. The section title is printed on the top (far) wing, the line under it on the long wing.
 * Text is live SVG text laid onto each wing's plane with an affine matrix, so it stays crisp, readable
 * and follows the brand font. Geometry comes from plane.json (viewBox 1600 x 880).
 */
// far wing: along the top fold (A -> N), letters leaning with the wing (blend of A -> C and straight up)
const FAR = 'matrix(0.999 0.0435 0.32 0.95 0 0)'
// long wing: along its root fold (A2 -> N), letters leaning forward with the wing (A2 <- B)
const NEAR = 'matrix(0.99995 0.0098 -0.355 0.935 0 0)'

export default function PaperPlane({ title, line }: { title: [string, string]; line: string[] }) {
  return (
    <svg className="paper-plane" viewBox="0 0 1600 880" aria-hidden="true">
      <image href={plane} width="1600" height="880" />
      <g transform={`translate(352 300) ${FAR}`}>
        <text className="pp-title">
          {title[0]} <tspan className="pp-em">{title[1]}</tspan>
        </text>
      </g>
      <g className="pp-line" transform={`translate(370 404) ${NEAR}`}>
        {line.map((l, i) => (
          <text key={l} x={-i * 14} y={i * 40}>
            {l}
          </text>
        ))}
      </g>
    </svg>
  )
}
