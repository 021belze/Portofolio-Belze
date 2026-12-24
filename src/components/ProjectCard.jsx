import { useRef } from 'react'
import { gsap } from '../motion/gsap'
import { ALTS, LETTERS } from '../motion/letters'
import ShapeArt from './ShapeArt'

export default function ProjectCard({ project, index, tone, onOpen, onFocus }) {
  const cardRef = useRef(null)
  const shape = index % ALTS.length

  const morph = (d) => {
    gsap.to(cardRef.current.querySelector('[data-shape]'), { morphSVG: d, duration: 0.5, ease: 'power3.out', overwrite: true })
  }

  // Kartu miring mengikuti kursor, hanya untuk mouse
  const tilt = (event) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = cardRef.current.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    gsap.to(cardRef.current, { rotationY: x * 14, rotationX: y * -14, transformPerspective: 900, duration: 0.4, ease: 'power2.out', overwrite: 'auto' })
  }

  const rest = () => {
    morph(ALTS[shape])
    gsap.to(cardRef.current, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
  }

  return (
    <button
      ref={cardRef}
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        gsap.set(cardRef.current, { rotationX: 0, rotationY: 0, overwrite: true })
        onOpen(cardRef.current)
      }}
      onFocus={() => onFocus(cardRef.current)}
      onPointerEnter={() => morph(LETTERS[shape])}
      onPointerMove={tilt}
      onPointerLeave={rest}
      className={`project-card ${tone}`}
    >
      <ShapeArt index={shape} d={ALTS[shape]} className="mx-auto min-h-0 w-full flex-1" />
      <span className="mt-6 flex items-end justify-between gap-4 text-left">
        <span className="text-[clamp(24px,2.4vw,34px)] font-extrabold leading-[1.05]">{project.title}</span>
        <span className="text-[17px] font-medium">{project.year}</span>
      </span>
    </button>
  )
}
