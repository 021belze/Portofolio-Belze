import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'

export default function ProjectRow({ project, open, onToggle }) {
  const panelRef = useRef(null)
  const wasOpened = useRef(false)
  const panelId = `${project.id}-detail`
  const links = [
    ['Demo', project.liveUrl],
    ['Kode', project.githubUrl],
  ].filter(([, url]) => url)

  useGSAP(
    () => {
      // Baris yang belum pernah dibuka tidak perlu dianimasikan saat halaman dimuat
      if (!open && !wasOpened.current) return
      wasOpened.current = true
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      // Selalu tween (juga saat menutup) supaya klik cepat tidak menyisakan baris setengah terbuka
      gsap.to(panelRef.current, {
        height: open ? 'auto' : 0,
        autoAlpha: open ? 1 : 0,
        duration: reduce ? 0 : 0.5,
        ease: 'power2.inOut',
        overwrite: true,
        // true = tunggu scroll berhenti, supaya geseran jari tidak terpotong
        onComplete: () => ScrollTrigger.refresh(true),
      })
    },
    { dependencies: [open] },
  )

  return (
    <li className="border-t border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full cursor-pointer items-baseline justify-between gap-4 py-7 text-left text-[clamp(20px,3vw,34px)] font-semibold leading-tight"
        >
          <span>{project.title}</span>
          <span className="font-normal text-muted">{project.year}</span>
        </button>
      </h3>
      <div ref={panelRef} id={panelId} className="invisible h-0 overflow-hidden">
        {/* Ruang 4px di samping supaya garis fokus link tidak terpotong */}
        <div className="-mx-1 px-1 pb-8">
          <p className="max-w-[65ch]">{project.description}</p>
          {project.tags.length > 0 && <p className="mt-3 text-muted">{project.tags.join(', ')}</p>}
          {links.length > 0 && (
            <div className="mt-4 flex gap-6 py-1">
              {links.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
