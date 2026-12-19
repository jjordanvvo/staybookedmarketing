import { Link } from 'react-router-dom'
import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { SERVICE_GROUPS } from '@/lib/services'

type Props = {
  /** On /services the menu is the page itself: no section heading, h2 groups. */
  page?: boolean
}

/**
 * The menu: everything we do in one section, grouped front end, back end and
 * software. Each service shows what it gets you and how we do it, printed
 * straight on the paper like a menu, hairlines between items, no cards.
 */
export default function ServicesMenu({ page = false }: Props) {
  let n = 0
  return (
    <section className={`menu${page ? ' menu-page' : ''}`} id={page ? 'menu' : 'services'}>
      <div className="menu-inner">
        {!page && (
          <Reveal className="menu-head" amount={0.4}>
            <RevealItem as="h2" className="title">What we do</RevealItem>
            <RevealItem as="p" className="body menu-lede">
              The front end finds people who want what you sell. The back end answers them, follows up and books
              them. We build and run both, plus the software that ties it together.
            </RevealItem>
          </Reveal>
        )}

        {SERVICE_GROUPS.map((g) => (
          <div className="menu-group" key={g.id} id={g.id}>
            <Reveal className="menu-group-head" amount={0.5}>
              <RevealItem as="span" className="menu-tag">{g.tag}</RevealItem>
              <RevealItem as={page ? 'h2' : 'h3'} className="menu-group-title">{g.title}</RevealItem>
              <RevealItem as="p" className="menu-group-intro">{g.intro}</RevealItem>
            </Reveal>
            <ul className="menu-list">
              {g.services.map((s) => {
                n += 1
                return (
                  <Reveal as="li" className="menu-item" key={s.id} amount={0.25}>
                    <div id={page ? s.id : undefined} className="menu-anchor" />
                    <RevealItem as="span" className="menu-num">{String(n).padStart(2, '0')}</RevealItem>
                    <RevealItem as={page ? 'h3' : 'h4'} className="menu-name">{s.name}</RevealItem>
                    <RevealItem as="p" className="menu-line">{s.line}</RevealItem>
                    <RevealItem as="ul" className="menu-how">
                      {s.how.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </RevealItem>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        ))}

        {!page && (
          <Reveal amount={0.5}>
            <RevealItem as="p" className="menu-more">
              <Link to="/services">See every service in detail</Link>
            </RevealItem>
          </Reveal>
        )}
      </div>
    </section>
  )
}
