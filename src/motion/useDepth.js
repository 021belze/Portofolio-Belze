import { useEffect } from 'react'
import { gsap } from './gsap'

// Arah ketebalan semua bentuk [data-depth]: ikut kursor,
// atau ikut scroll di layar sentuh. Yang di luar layar dilewati.
export function useDepth() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const aim = (x, y) => {
      const visible = [...document.querySelectorAll('[data-depth]')].filter((shape) => {
        const box = shape.getBoundingClientRect()
        const onScreen = box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth
        return onScreen && getComputedStyle(shape).visibility !== 'hidden'
      })
      gsap.to(visible, { '--ex': x, '--ey': y, duration: 0.5, ease: 'power2.out', overwrite: 'auto' })
    }
    let frame = 0
    const later = (fn) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fn)
    }
    const onMove = (event) =>
      later(() => aim(1 - (2 * event.clientX) / window.innerWidth, 1.2 - (1.6 * event.clientY) / window.innerHeight))
    const onScroll = () => later(() => aim(Math.sin(window.scrollY / 420 + 0.8), 0.5 + 0.5 * Math.cos(window.scrollY / 560)))

    const [type, handler] = mouse ? ['pointermove', onMove] : ['scroll', onScroll]
    window.addEventListener(type, handler, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener(type, handler)
    }
  }, [])
}
