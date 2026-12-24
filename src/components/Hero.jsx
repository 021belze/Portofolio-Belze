import { ArrowDown } from 'lucide-react'
import { portfolioData } from '../data/portfolioData'
import { gsap, glideTo } from '../motion/gsap'
import { ALTS, LETTERS } from '../motion/letters'
import Clock from './Clock'
import ShapeArt from './ShapeArt'

// Bentuk yang melayang di belakang logo. Posisinya di index.css (.float-*).
const FLOATS = [
  { shape: 0, art: 'art-sun' },
  { shape: 2, art: 'art-coral' },
  { shape: 3, art: 'art-sky' },
  { shape: 1, art: 'art-coral' },
]

function flip(event, shape) {
  const svg = event.currentTarget
  const path = svg.querySelector('[data-shape]')
  const isLetter = svg.dataset.letter === '1'
  svg.dataset.letter = isLetter ? '0' : '1'
  gsap.to(path, { morphSVG: isLetter ? ALTS[shape] : LETTERS[shape], duration: 0.6, ease: 'power3.inOut', overwrite: true })
  gsap.to(svg, { rotation: '+=180', duration: 0.8, ease: 'back.out(1.6)' })
}

export default function Hero() {
  return (
    <div className="layer layer-hero flex flex-col bg-cobalt px-gutter pb-9 pt-24 text-white">
      <h1 className="sr-only">Belze</h1>
      {FLOATS.map(({ shape, art }, i) => (
        <div key={i} className={`float float-${i} ${art}`}>
          <div onClick={(event) => flip(event, shape)} className="h-full w-full cursor-pointer">
            <ShapeArt index={shape} d={ALTS[shape]} className="h-full w-full" />
          </div>
        </div>
      ))}
      <div className="flex-[1.1]" />
      {/* Tempat logo besar. Lebarnya dibatasi supaya tingginya tidak lewat 55% layar. */}
      <div id="hero-slot" aria-hidden="true" className="aspect-[536/140] w-full max-w-[calc(55svh*536/140)]" />
      <p className="pointer-events-none relative mt-[clamp(28px,5vh,56px)] max-w-[24ch] text-[clamp(24px,2.8vw,38px)] font-semibold leading-[1.2] tracking-tight">
        {portfolioData.personal.tagline}
      </p>
      <div className="flex-1" />
      <div className="relative flex items-center justify-between gap-4 text-[15px] font-semibold sm:text-[17px]">
        <p>Jakarta, <Clock /></p>
        <a href="#tentang" onClick={(event) => glideTo(event, 'tentang')} className="flex items-center gap-2 py-2">
          Kenalan dulu
          <ArrowDown size={18} aria-hidden="true" />
        </a>
      </div>
      <div className="shade" />
    </div>
  )
}
