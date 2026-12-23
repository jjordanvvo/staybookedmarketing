import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/** Below this width the page stacks and the bloom sits in each section's own window. Keep in step with alive.css. */
export const MOBILE_MAX = 820

type Props = {
  text: string
  /** the most of its box's width the word may span (desktop, then phone) */
  fill?: number
  fillM?: number
  /** its size, in hundredths of the window's width (desktop, then phone); it shrinks from there only to fit */
  cap?: number
  capM?: number
  className?: string
  /** told the fitted width in px, so a line under it can match it */
  onFit?: (width: number) => void
  children?: ReactNode
}

/**
 * One section title (12/22; made headline sized 12/22 on Kolby's note). Sized by script so every title is the same
 * size and still fits its column at any width, and split into letters so each one can rise into place and slice
 * away as the page scrolls. The stage (AliveStage) writes --p on the outer box:
 * -0.5 when the word reaches the bottom of the window, 0 at the middle, 0.5 at the top. The letter motion itself is
 * plain CSS in alive.css, so it runs on the compositor and stays in step with the scroll.
 */
export default function Word({ text, fill = 1, fillM = 1, cap = 7.2, capM = 15, className = '', onFit, children }: Props) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLSpanElement>(null)
  const cb = useRef(onFit)
  cb.current = onFit

  useLayoutEffect(() => {
    const o = outer.current!, el = inner.current!
    let natural = 1
    const fit = () => {
      const phone = window.innerWidth < MOBILE_MAX
      const size = Math.min(((o.clientWidth * (phone ? fillM : fill)) / natural) * 100, ((phone ? capM : cap) * window.innerWidth) / 100)
      el.style.fontSize = `${size.toFixed(2)}px`
      cb.current?.((natural * size) / 100)
    }
    const measure = () => {
      el.style.fontSize = '100px'
      natural = el.getBoundingClientRect().width || 1
      fit()
    }
    measure()
    const ro = new ResizeObserver(fit)
    ro.observe(o)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [text, fill, fillM, cap, capM])

  return (
    <div ref={outer} className={`lv-word ${className}`} data-p="" aria-hidden="true">
      <span ref={inner} className="lv-word-in">
        {[...text].map((ch, i) =>
          ch === ' ' ? (
            <span key={i} className="lv-sp" />
          ) : (
            <span key={i} className="lv-ch" style={{ '--i': i } as CSSProperties}>
              <span>{ch}</span>
            </span>
          ),
        )}
        {children}
      </span>
    </div>
  )
}
