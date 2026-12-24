import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, glideTo } from '../motion/gsap'
import { MOTION, STILL, SCRUB } from '../motion/media'
import { LETTERS, ALTS, LINES, OFFSETS, VIEWBOX } from '../motion/letters'
import { letterIndexAt, letterBoxes, canMorph, blocksLogoJump, shouldPlayIntro, introSeen, markIntroSeen } from '../motion/rules'

function sessionStore() {
  try {
    return window.sessionStorage
  } catch {
    return undefined
  }
}

// Satu logo untuk hero dan navbar: diam di #hero-slot, lalu mengecil ke #nav-slot saat scroll.
// Slot dicari lewat id karena ref milik komponen lain belum terpasang saat efek ini jalan.
export default function BelzeMark() {
  const markRef = useRef(null)

  useGSAP(() => {
    const mark = markRef.current
    const paths = [...mark.querySelectorAll('path')]
    const header = mark.closest('header')
    const heroSlot = document.getElementById('hero-slot')
    const navSlot = document.getElementById('nav-slot')

    // offset, bukan getBoundingClientRect: hero menempel dan menyusut saat scroll
    const heroBox = () => ({
      x: heroSlot.offsetLeft,
      y: heroSlot.offsetTop,
      width: heroSlot.offsetWidth,
      height: heroSlot.offsetHeight,
    })
    // Posisi slot saat navbar sudah jadi pill penuh, diukur sekali tiap refresh
    let docked
    const navBox = () => docked
    const measureDocked = () => {
      const { style } = header
      const before = ['--dock', '--mini'].map((name) => [name, style.getPropertyValue(name)])
      style.setProperty('--dock', '1')
      style.setProperty('--mini', '0')
      docked = navSlot.getBoundingClientRect()
      before.forEach(([name, value]) => (value ? style.setProperty(name, value) : style.removeProperty(name)))
    }
    const sizeMark = () => {
      measureDocked()
      const box = heroBox()
      mark.style.width = `${box.width}px`
      mark.style.height = `${box.height}px`
    }
    const showLetters = () => paths.forEach((path, i) => path.setAttribute('d', LETTERS[i]))
    const dockScale = () => navBox().width / heroBox().width

    sizeMark()
    ScrollTrigger.addEventListener('refreshInit', sizeMark)
    // true = tunggu scroll berhenti, supaya geseran jari tidak terpotong
    document.fonts.ready.then(() => ScrollTrigger.refresh(true))

    const mm = gsap.matchMedia()
    mm.add(
      { motion: MOTION, reduce: STILL },
      (context) => {
        if (context.conditions.reduce) {
          showLetters()
          const place = (isDocked) => {
            const to = isDocked ? navBox() : heroBox()
            const scale = to.width / heroBox().width
            gsap.set(mark, { x: to.x, y: to.y, scale, '--mark-scale': scale })
            gsap.set(header, { '--dock': isDocked ? 1 : 0 })
          }
          ScrollTrigger.create({
            start: 40,
            end: () => ScrollTrigger.maxScroll(window) + 100,
            onToggle: (self) => place(self.isActive),
            onRefresh: (self) => place(self.isActive),
          })
          return undefined
        }

        const storage = sessionStore()
        const play = shouldPlayIntro({
          scrollY: window.scrollY,
          hash: window.location.hash,
          seen: introSeen(storage),
        })
        let ready = !play

        // Intro: satu garis berubah jadi BELZE. Ditandai "sudah dilihat" setelah selesai,
        // bukan saat mulai, karena StrictMode menjalankan efek dua kali.
        if (play) {
          paths.forEach((path, i) => path.setAttribute('d', LINES[i]))
          const intro = gsap.timeline({
            delay: 0.4,
            onComplete: () => {
              ready = true
              markIntroSeen(storage)
            },
          })
          paths.forEach((path, i) => {
            intro.to(path, { morphSVG: LETTERS[i], duration: 0.9, ease: 'power4.inOut' }, i * 0.08)
          })
        } else {
          showLetters()
        }

        // Kursor atau sentuhan: huruf berubah bentuk, lalu balik
        let active = -1
        const setActive = (next) => {
          if (next === active) return
          if (active > -1) {
            gsap.to(paths[active], { morphSVG: LETTERS[active], duration: 0.7, ease: 'elastic.out(1, 0.6)', overwrite: true })
          }
          active = next
          if (active > -1) {
            gsap.to(paths[active], { morphSVG: ALTS[active], duration: 0.45, ease: 'power3.out', overwrite: true })
          }
        }
        const onPoint = (event) => {
          if (!ready || !canMorph(window.scrollY, window.innerHeight)) return setActive(-1)
          return setActive(letterIndexAt(event.clientX, event.clientY, letterBoxes(mark.getBoundingClientRect())))
        }
        const release = () => setActive(-1)
        const onUp = (event) => {
          if (event.pointerType !== 'mouse') release()
        }

        // Scroll: logo besar mengecil ke navbar.
        // --mark-scale ikut di-tween supaya CSS bisa menjaga garis fokus tetap 3px,
        // termasuk setelah ScrollTrigger menghitung ulang.
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              start: 0,
              end: () => window.innerHeight * 0.6,
              scrub: SCRUB,
              invalidateOnRefresh: true,
              onUpdate: () => {
                if (!canMorph(window.scrollY, window.innerHeight)) release()
              },
            },
          })
          .fromTo(
            mark,
            { x: () => heroBox().x, y: () => heroBox().y, scale: 1, '--mark-scale': 1 },
            { x: () => navBox().x, y: () => navBox().y, scale: dockScale, '--mark-scale': dockScale },
            0,
          )
          .fromTo(header, { '--dock': 0 }, { '--dock': 1 }, 0)

        window.addEventListener('pointermove', onPoint)
        window.addEventListener('pointerdown', onPoint)
        window.addEventListener('pointerup', onUp)
        window.addEventListener('pointercancel', release)
        window.addEventListener('blur', release)
        document.documentElement.addEventListener('pointerleave', release)

        return () => {
          window.removeEventListener('pointermove', onPoint)
          window.removeEventListener('pointerdown', onPoint)
          window.removeEventListener('pointerup', onUp)
          window.removeEventListener('pointercancel', release)
          window.removeEventListener('blur', release)
          document.documentElement.removeEventListener('pointerleave', release)
          gsap.killTweensOf(paths)
        }
      },
    )

    return () => ScrollTrigger.removeEventListener('refreshInit', sizeMark)
  })

  return (
    <div className="mark-shift">
    <a
      ref={markRef}
      id="belze-mark"
      href="#top"
      aria-label="Belze, ke atas"
      draggable={false}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        if (blocksLogoJump(event.detail, window.scrollY, window.innerHeight)) event.preventDefault()
        else glideTo(event, 'top')
      }}
      className="belze-mark"
    >
      <svg viewBox={VIEWBOX} className="block h-full w-full overflow-visible" aria-hidden="true">
        {OFFSETS.map((offset) => (
          <path key={offset} transform={`translate(${offset} 0)`} fill="currentColor" fillRule="evenodd" />
        ))}
      </svg>
    </a>
    </div>
  )
}
