import { useRef } from 'react'
import { gsap, useGSAP } from '../motion/gsap'
import { ALTS, LETTERS } from '../motion/letters'
import { MOTION, MOTION_COMPACT, SCRUB } from '../motion/media'
import { portfolioData } from '../data/portfolioData'
import Clock from './Clock'
import Hero from './Hero'
import ShapeArt from './ShapeArt'

const { about, facts, tools, principles } = portfolioData

// shape = huruf mana dari B E L Z E yang jadi gambar kartu
const CARDS = [
  {
    id: 'siapa',
    shape: 0,
    tone: 'bg-sun text-black',
    art: 'art-cobalt',
    title: 'Siapa Belze',
    body: (
      <>
        <p className="card-lead">{about}</p>
        <dl className="card-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    id: 'alat',
    shape: 1,
    tone: 'bg-sky text-black',
    art: 'art-coral',
    title: 'Yang aku pakai',
    body: (
      <ul className="card-tiles">
        {tools.map((tool) => <li key={tool}>{tool}</li>)}
      </ul>
    ),
  },
  {
    id: 'cara',
    shape: 3,
    tone: 'bg-coral text-black',
    art: 'art-sun',
    title: 'Cara aku kerja',
    body: (
      <ul className="card-rows">
        {principles.map((line) => <li key={line}>{line}</li>)}
      </ul>
    ),
  },
  {
    id: 'sekarang',
    shape: 4,
    tone: 'bg-deep text-white',
    art: 'art-sun',
    title: 'Sekarang di Jakarta',
    body: <Clock withDate className="card-clock" />,
  },
]

// Hero menyusut jadi kartu pertama, kartu lain menumpuk di atasnya,
// lalu kartu terakhir melebar jadi latar bagian Project.
export default function Story() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      gsap.matchMedia().add({ motion: MOTION, compact: MOTION_COMPACT }, ({ conditions }) => {
        if (!conditions.motion) return
        // Di HP kartu terakhir langsung melebar begitu sampai, jadi cukup satu geseran
        const openAt = conditions.compact ? 5.5 : 5.8
        const [hero, ...cards] = gsap.utils.toArray('.layer')
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom bottom', scrub: SCRUB },
        })

        // Bentuk di hero menyebar dengan kecepatan berbeda, jadi terasa berlapis
        gsap.utils.toArray('.float').forEach((el, i) => {
          tl.fromTo(el, { yPercent: 0, rotation: 0 }, { yPercent: [-70, -50, -110, -90][i], rotation: [50, -40, 70, -60][i], duration: 1.6 }, 0)
        })
        tl.fromTo(hero, { '--open': 1 }, { '--open': 0, duration: 0.45, ease: 'power1.inOut' }, 0.6)

        cards.forEach((card, i) => {
          const at = 1 + i * 1.2
          const below = [hero, ...cards.slice(0, i)]
          const art = card.querySelector('.card-art [data-shape]')

          tl.fromTo(card, { yPercent: 105, rotation: 5 }, { yPercent: 0, rotation: 0, duration: 1, ease: 'power2.out' }, at)
          tl.fromTo(card.querySelector('.card-ghost'), { yPercent: 25, rotation: -14 }, { yPercent: -12, rotation: 8, duration: 1.4 }, at)
          tl.to(art, { morphSVG: ALTS[CARDS[i].shape], duration: 0.7, ease: 'power2.inOut' }, at + 0.4)
          below.forEach((layer, j) => {
            const depth = below.length - j
            tl.to(layer, { scale: 1 - 0.045 * depth, y: -8 * Math.min(depth, 2), duration: 1 }, at)
          })
          // Isi kartu yang sudah tertutup tidak perlu digambar lagi
          tl.set(below.at(-1).querySelectorAll('.card-body, .card-ghost, .float'), { autoAlpha: 0 }, at + 1)
          tl.to(below.at(-1).querySelector('.shade'), { opacity: 0.35, duration: 1 }, at)
        })

        const last = cards.at(-1)
        // Panah berputar ke bawah, menunjuk ke Project yang naik dari bawah
        tl.to(last.querySelector('.card-art'), { rotation: 90, duration: 0.6, ease: 'power2.inOut' }, openAt)
        tl.to(last, { '--open': 1, duration: conditions.compact ? 0.5 : 0.7, ease: 'power1.inOut' }, openAt)
        // Panjang total harus 6.1 (HP) atau 6.6: titik berhenti di index.css dihitung dari sini
        tl.to({}, { duration: 0.1 }, conditions.compact ? 6 : 6.5)
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} className="story">
      {/* Titik berhenti link "Tentang": saat kartu pertama sudah terpasang */}
      <span id="tentang" className="story-anchor" />
      {/* Titik berhenti scroll: hero, lalu tiap kartu saat sudah terpasang (satuan timeline) */}
      {[0, 2.1, 3.3, 4.5].map((at) => (
        <span key={at} aria-hidden="true" className="snap-stop" style={{ '--at': at }} />
      ))}
      <span aria-hidden="true" className="snap-stop snap-stop-last" />
      <div className="story-stage">
        <Hero />
        {CARDS.map((card) => (
          <article key={card.id} className={`layer layer-card ${card.tone}`}>
            <svg viewBox="0 0 102 140" className="card-ghost" aria-hidden="true">
              <path d={LETTERS[card.shape]} fill="currentColor" fillRule="evenodd" />
            </svg>
            <div className="card-body">
              <h2 className="card-title">{card.title}</h2>
              <div className={`card-art ${card.art}`}>
                <ShapeArt index={card.shape} className="h-full w-full" />
              </div>
              <div className="card-content">{card.body}</div>
            </div>
            <div className="shade" />
          </article>
        ))}
      </div>
    </section>
  )
}
