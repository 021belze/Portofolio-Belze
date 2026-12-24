import { useRef } from 'react'
import { X } from 'lucide-react'
import { gsap, useGSAP } from '../motion/gsap'
import { ALTS, LETTERS } from '../motion/letters'
import ShapeArt from './ShapeArt'

const OPEN = 'inset(0px 0px 0px 0px round 0px)'

// Bentuk kartu di layar, ditulis sebagai clip-path untuk dialog selebar layar
function cardClip(dialog, card) {
  const frame = dialog.getBoundingClientRect()
  const box = card.getBoundingClientRect()
  const sides = [box.top - frame.top, frame.right - box.right, frame.bottom - box.bottom, box.left - frame.left]
  return `inset(${sides.map((side) => `${Math.max(0, side)}px`).join(' ')} round 28px)`
}

export default function ProjectDialog({ project, index, tone, card, onClose }) {
  const dialogRef = useRef(null)
  const shape = index % ALTS.length
  const links = [
    [project.liveLabel ?? 'Demo', project.liveUrl],
    ['Kode', project.githubUrl],
  ].filter(([, url]) => url)

  useGSAP(
    () => {
      const dialog = dialogRef.current
      const root = document.documentElement
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      dialog.showModal()
      // showModal memfokus link pertama dan ikut menggeser isi di layar pendek
      dialog.scrollTop = 0
      root.style.overflow = 'hidden'

      if (!reduce) {
        gsap.fromTo(dialog, { clipPath: cardClip(dialog, card) }, { clipPath: OPEN, duration: 0.65, ease: 'power3.inOut' })
        gsap.fromTo('[data-shape]', { morphSVG: ALTS[shape] }, { morphSVG: LETTERS[shape], duration: 0.7, delay: 0.25, ease: 'power3.inOut' })
        gsap.from('.dialog-text', { autoAlpha: 0, y: 40, duration: 0.5, delay: 0.4, ease: 'power3.out' })
      }

      return () => {
        root.style.overflow = ''
        dialog.close()
      }
    },
    { scope: dialogRef },
  )

  const close = () => {
    const dialog = dialogRef.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    gsap.to(dialog.querySelector('.dialog-text'), { autoAlpha: 0, duration: 0.15, overwrite: true })
    return gsap.to(dialog, {
      clipPath: cardClip(dialog, card),
      duration: 0.5,
      ease: 'power3.inOut',
      overwrite: true,
      onComplete: onClose,
    })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose()
      }}
      className={`project-dialog ${tone}`}
    >
      <div className="grid min-h-full items-center gap-10 px-gutter py-20 md:grid-cols-2">
        <ShapeArt index={shape} className="h-[36svh] w-full md:h-[66svh]" />
        <div className="dialog-text">
          <h2 id="project-dialog-title" className="card-title">{project.title}</h2>
          <p className="card-lead">{project.description}</p>
          <p className="mt-6 text-[17px]">{[project.year, ...project.tags].join(', ')}</p>
          {links.length > 0 && (
            <div className="mt-6 flex gap-6">
              {links.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer" className="py-2 text-[20px] font-semibold underline underline-offset-4">
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <button type="button" onClick={close} aria-label="Tutup" className="fixed right-4 top-4 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-black text-white">
        <X size={20} aria-hidden="true" />
      </button>
    </dialog>
  )
}
