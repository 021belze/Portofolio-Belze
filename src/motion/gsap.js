// Satu tempat daftar plugin GSAP
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, MorphSVGPlugin)
// Bilah alamat HP yang muncul-hilang tidak perlu menghitung ulang semuanya
ScrollTrigger.config({ ignoreMobileResize: true })

// Klik link navbar: meluncur melewati bagian di antaranya, bukan loncat
function glideTo(event, id) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()
  gsap.to(window, {
    duration: 1.4,
    ease: 'power3.inOut',
    scrollTo: { y: `#${id}`, autoKill: true },
    overwrite: 'auto',
  })
  window.history.pushState(null, '', `#${id}`)
}

export { gsap, ScrollTrigger, useGSAP, glideTo }
