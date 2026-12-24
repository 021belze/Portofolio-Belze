import { useRef, useState } from 'react'
import { portfolioData } from '../data/portfolioData'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'
import { MOTION_WIDE, SCRUB } from '../motion/media'
import ProjectCard from './ProjectCard'
import ProjectDialog from './ProjectDialog'

const TONES = [
  'bg-sun text-black [--art:#1f3bff] [--side:#0b1a8c]',
  'bg-cobalt text-white [--art:#ffc21a] [--side:#0b1a8c]',
  'bg-coral text-black [--art:#ffffff] [--side:#a8321a]',
  'bg-sky text-black [--art:#ff6a45] [--side:#a8321a]',
]
const toneOf = (index) => TONES[index % TONES.length]

// Layar lebar: scroll ke bawah menggeser kartu ke samping. Layar kecil: geser pakai jari.
export default function Projects() {
  const { projects } = portfolioData
  const rootRef = useRef(null)
  const scrollerRef = useRef(null)
  const trackRef = useRef(null)
  const barRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const [current, setCurrent] = useState(0)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_WIDE, () => {
        const root = rootRef.current
        const track = trackRef.current
        const distance = () => Math.max(0, track.offsetWidth - scrollerRef.current.clientWidth)
        const measure = () => root.style.setProperty('--distance', `${distance()}px`)
        const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3.out' })
        const settle = () => skewTo(0)

        measure()
        ScrollTrigger.addEventListener('refreshInit', measure)
        ScrollTrigger.addEventListener('scrollEnd', settle)

        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: SCRUB,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                skewTo(gsap.utils.clamp(-5, 5, self.getVelocity() / -350))
                setCurrent(Math.round(self.progress * (projects.length - 1)))
              },
            },
          })
          .fromTo(track, { x: 0 }, { x: () => -distance() }, 0)
          .fromTo(barRef.current, { scaleX: 0 }, { scaleX: 1 }, 0)

        return () => {
          ScrollTrigger.removeEventListener('refreshInit', measure)
          ScrollTrigger.removeEventListener('scrollEnd', settle)
          root.style.removeProperty('--distance')
        }
      })
    },
    { scope: rootRef },
  )

  // Tab ke kartu di luar layar: geser halaman ke posisi kartu itu
  const revealCard = (card) => {
    if (!window.matchMedia(MOTION_WIDE).matches || !card.matches(':focus-visible')) return
    scrollerRef.current.scrollLeft = 0
    const top = rootRef.current.getBoundingClientRect().top + window.scrollY
    const room = trackRef.current.offsetWidth - scrollerRef.current.clientWidth
    window.scrollTo(0, top + gsap.utils.clamp(0, room, card.offsetLeft - 80))
  }

  // Geser jari di layar kecil: hitung kartu yang sedang di tengah
  const onSwipe = (event) => {
    const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget
    const room = scrollWidth - clientWidth
    if (room > 0) setCurrent(Math.round((scrollLeft / room) * (projects.length - 1)))
  }

  return (
    <section ref={rootRef} id="project" className="projects bg-deep text-white">
      <span aria-hidden="true" className="snap-stop" />
      <div className="projects-stage">
        <div className="flex items-end justify-between gap-6 px-gutter">
          <h2 className="card-title !mb-0">Project</h2>
          <p className="text-[20px] font-semibold tabular-nums">{current + 1} dari {projects.length}</p>
        </div>
        <div className="mx-gutter mt-5 hidden h-1 bg-white/20 lg:block">
          <div ref={barRef} className="h-full origin-left bg-white" />
        </div>
        <div ref={scrollerRef} onScroll={onSwipe} className="projects-scroller">
          <div ref={trackRef} className="projects-track">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                tone={toneOf(index)}
                onFocus={revealCard}
                onOpen={(card) => setSelected({ project, index, card })}
              />
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="flex gap-2 px-gutter lg:hidden">
          {projects.map((project, index) => (
            <span key={project.id} className={`h-1.5 flex-1 rounded-full ${index === current ? 'bg-white' : 'bg-white/25'}`} />
          ))}
        </div>
      </div>
      {selected && <ProjectDialog key={selected.project.id} {...selected} tone={toneOf(selected.index)} onClose={() => setSelected(null)} />}
    </section>
  )
}
