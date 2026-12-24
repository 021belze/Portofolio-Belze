import { useRef } from 'react'
import { gsap, useGSAP } from '../motion/gsap'
import { ALTS } from '../motion/letters'
import { MOTION, SCRUB } from '../motion/media'
import { portfolioData } from '../data/portfolioData'
import Clock from './Clock'
import Hero from './Hero'
import ShapeArt from './ShapeArt'

const { about, tools, principles } = portfolioData

// shape = huruf mana dari B E L Z E yang jadi gambar kartu
const CARDS = [
  {
    id: 'siapa',
    shape: 0,
    tone: 'bg-sun text-black',
    title: 'Siapa Belze',
    body: <p className="card-lead">{about}</p>,
  },
  {
    id: 'alat',
    shape: 1,
    tone: 'bg-sky text-black',
    title: 'Yang aku pakai',
    body: (
      <ul className="card-lead">
        {tools.map((tool) => <li key={tool}>{tool}</li>)}
      </ul>
    ),
  },
  {
    id: 'cara',
    shape: 3,
    tone: 'bg-coral text-black',
    title: 'Cara aku kerja',
    body: (
      <ul className="card-lead space-y-3">
        {principles.map((line) => <li key={line}>{line}</li>)}
      </ul>
    ),
  },
  {
    id: 'sekarang',
    shape: 4,
    tone: 'bg-deep text-white',
    title: 'Sekarang di Jakarta',
    body: <Clock className="block text-[clamp(64px,13vw,190px)] font-extrabold leading-none tracking-tight tabular-nums" />,
  },
]

// Hero menyusut jadi kartu pertama, kartu lain menumpuk di atasnya,
// lalu kartu terakhir melebar jadi latar bagian Project.
export default function Story() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const [hero, ...cards] = gsap.utils.toArray('.layer')
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom bottom', scrub: SCRUB },
        })

        tl.fromTo(hero, { '--open': 1 }, { '--open': 0, duration: 0.45, ease: 'power1.inOut' }, 0.6)

        cards.forEach((card, i) => {
          const at = 1 + i * 1.2
          const below = [hero, ...cards.slice(0, i)]
          const art = card.querySelector('[data-shape]')

          tl.fromTo(card, { yPercent: 105, rotation: 5 }, { yPercent: 0, rotation: 0, duration: 1, ease: 'power2.out' }, at)
          tl.to(art, { morphSVG: ALTS[CARDS[i].shape], duration: 0.7, ease: 'power2.inOut' }, at + 0.4)
          below.forEach((layer, j) => {
            const depth = below.length - j
            tl.to(layer, { scale: 1 - 0.045 * depth, y: -8 * Math.min(depth, 2), duration: 1 }, at)
          })
          tl.to(below.at(-1).querySelector('.shade'), { opacity: 0.35, duration: 1 }, at)
        })

        const last = cards.at(-1)
        // Panah berputar ke bawah, menunjuk ke Project yang naik dari bawah
        tl.to(last.querySelector('.card-art'), { rotation: 90, duration: 0.6, ease: 'power2.inOut' }, 5.8)
        tl.to(last, { '--open': 1, duration: 0.7, ease: 'power1.inOut' }, 5.8)
        tl.to({}, { duration: 0.1 }, 6.5)
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} className="story">
      {/* Titik berhenti link "Tentang": saat kartu pertama sudah terpasang */}
      <span id="tentang" className="story-anchor" />
      <div className="story-stage">
        <Hero />
        {CARDS.map((card) => (
          <article key={card.id} className={`layer layer-card ${card.tone}`}>
            <div className="card-body">
              <ShapeArt index={card.shape} className="card-art" />
              <h2 className="card-title">{card.title}</h2>
              <div className="relative">{card.body}</div>
            </div>
            <div className="shade" />
          </article>
        ))}
      </div>
    </section>
  )
}
