import { useEffect, useRef, useState } from 'react'
import { Menu } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, glideTo } from '../motion/gsap'
import BelzeMark from './BelzeMark'
import ThemeToggle from './ThemeToggle'

const LINKS = [
  ['tentang', 'Tentang'],
  ['project', 'Project'],
  ['kontak', 'Kontak'],
]

// Navbar satu elemen yang berubah bentuk: selebar layar di hero, pill setelah scroll,
// pill kecil di Project. Bentuknya diatur --dock dan --mini di index.css.
export default function Navbar({ isDark, toggleDarkMode }) {
  const headerRef = useRef(null)
  const [inProjects, setInProjects] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const mini = inProjects && !expanded

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: '#project',
      start: 'top 50%',
      endTrigger: '#kontak',
      end: 'top 50%',
      onToggle: (self) => {
        setInProjects(self.isActive)
        setExpanded(false)
      },
    })
  })

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      gsap.to(headerRef.current, { '--mini': mini ? 1 : 0, duration: reduce ? 0 : 0.55, ease: 'power3.inOut', overwrite: 'auto' })
    },
    { dependencies: [mini] },
  )

  // Pill yang dibuka menutup lagi begitu halaman digeser
  useEffect(() => {
    if (!expanded) return undefined
    const from = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > 50) setExpanded(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [expanded])

  return (
    <header ref={headerRef} className="site-header">
      <BelzeMark />
      <nav aria-label="Utama" className="pill">
        <div className="pill-bg" />
        <div id="nav-slot" aria-hidden="true" className="relative aspect-[536/140] w-[70px] sm:w-[92px]" />
        <div className="absolute inset-y-0 right-12 flex sm:right-14 items-center">
          <div inert={mini} className="pill-links flex items-center gap-3 text-[15px] min-[375px]:gap-3.5 font-semibold sm:gap-6">
            {LINKS.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(event) => glideTo(event, id)}
                className={`py-2 ${id === 'tentang' ? 'max-[359px]:hidden' : ''}`}
              >
                {label}
              </a>
            ))}
          </div>
          <button
            type="button"
            inert={!mini}
            aria-label="Buka menu"
            onClick={() => setExpanded(true)}
            className="pill-menu absolute right-0 flex cursor-pointer items-center gap-1.5 py-2 text-[15px] font-semibold"
          >
            <Menu size={16} aria-hidden="true" />
            Menu
          </button>
        </div>
        <div className="absolute inset-y-0 right-4 flex items-center">
          <ThemeToggle isDark={isDark} toggleDarkMode={toggleDarkMode} />
        </div>
      </nav>
    </header>
  )
}
