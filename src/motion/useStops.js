import { useGSAP } from '@gsap/react'
import { gsap } from './gsap'
import { MOTION, MOTION_WIDE } from './media'
import { landingStop } from './rules'

const NEXT_KEYS = ['ArrowDown', 'PageDown', ' ']
const PREV_KEYS = ['ArrowUp', 'PageUp']

// Satu geseran, satu putaran roda, atau satu tombol = satu kartu, selalu berhenti pas.
// Titik berhentinya .snap-stop, tiap project (layar lebar), lalu #kontak.
// Setelah Kontak, halaman bisa di-scroll biasa.
export function useStops() {
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const pageY = (el) => el.getBoundingClientRect().top + window.scrollY
      const readStops = () => {
        const stops = [...document.querySelectorAll('.snap-stop, #kontak')].map(pageY)
        if (window.matchMedia(MOTION_WIDE).matches) {
          // Di layar lebar project bergeser ke samping sejauh lebar isinya
          const top = pageY(document.getElementById('project'))
          const scroller = document.querySelector('.projects-scroller')
          const room = scroller.firstElementChild.offsetWidth - scroller.clientWidth
          const cards = [...scroller.querySelectorAll('.project-card')]
          cards.forEach((card) => stops.push(top + Math.min(room, card.offsetLeft - cards[0].offsetLeft)))
        }
        return stops
          .map(Math.round)
          .sort((a, b) => a - b)
          // Dua titik yang nyaris berimpit cukup satu
          .filter((y, i, all) => i === all.length - 1 || all[i + 1] - y > window.innerHeight * 0.2)
      }
      const nearest = (stops) =>
        stops.reduce((best, y, i) => (Math.abs(y - window.scrollY) < Math.abs(stops[best] - window.scrollY) ? i : best), 0)

      let glide = null
      let target = 0
      const busy = () => glide || gsap.isTweening(window)
      const land = (y, duration, ease) => {
        const done = () => { glide = null }
        glide?.kill()
        glide = gsap.to(window, { scrollTo: { y, autoKill: false }, duration, ease, overwrite: 'auto', onComplete: done, onInterrupt: done })
      }
      // Pindah satu titik; false kalau sudah di ujung dan browser boleh scroll sendiri
      const step = (direction) => {
        const stops = readStops()
        const last = stops.at(-1)
        if (window.scrollY > last + 2 || (window.scrollY >= last - 2 && direction > 0)) return false
        target = Math.min(stops.length - 1, Math.max(0, nearest(stops) + direction))
        land(stops[target], 0.8, 'power2.inOut')
        return true
      }

      // ---------- Jari ----------
      let touch = null
      const onStart = (event) => {
        touch = null
        const zoomed = (window.visualViewport?.scale ?? 1) > 1.01
        if (event.touches.length > 1 || zoomed || event.target.closest('dialog')) return
        const stops = readStops()
        const { clientX: x, clientY: y } = event.touches[0]
        touch = { x, y, stops, index: glide ? target : nearest(stops), own: false, trail: [[event.timeStamp, y]] }
      }

      const onMove = (event) => {
        if (!touch) return
        const { clientX, clientY } = event.touches[0]
        const { stops, index } = touch

        if (!touch.own) {
          const dy = touch.y - clientY
          const last = stops.at(-1)
          const sideways = Math.abs(clientX - touch.x) > Math.abs(dy) && event.target.closest('.projects-scroller')
          const beyond = window.scrollY > last + 2 || (window.scrollY >= last - 2 && dy > 0)
          const pullRefresh = window.scrollY <= 0 && dy < 0
          if (event.touches.length > 1 || sideways || beyond || pullRefresh || !event.cancelable) {
            touch = null
            return
          }
          glide?.kill()
          Object.assign(touch, { own: true, from: window.scrollY })
        }

        event.preventDefault()
        touch.trail = [...touch.trail.slice(-4), [event.timeStamp, clientY]]
        // Menggeser hampir selayar penuh = tepat satu titik, berapa pun jarak aslinya
        const ratio = (touch.y - clientY) / (window.innerHeight * 0.85)
        const low = stops[Math.max(0, index - 1)]
        const high = stops[Math.min(stops.length - 1, index + 1)]
        const reach = ratio > 0 ? high - stops[index] : stops[index] - low
        window.scrollTo(0, gsap.utils.clamp(low, high, touch.from + ratio * reach))
      }

      const onEnd = (event) => {
        const swipe = touch
        touch = null
        if (!swipe?.own) return
        const { stops, index, trail, y } = swipe
        const [t0, y0] = trail[0]
        const [t1, y1] = trail.at(-1)
        const held = event.timeStamp - t1 > 90 || t1 === t0
        const speed = held ? 0 : (((y0 - y1) / (t1 - t0)) * 1000) / window.innerHeight
        target = landingStop({ index, count: stops.length, drag: (y - y1) / window.innerHeight, speed })
        land(stops[target], 0.5, 'power3.out')
      }

      // ---------- Roda mouse dan trackpad ----------
      // Trackpad terus mengirim sisa dorongan setelah jari diangkat. Sisa itu diabaikan:
      // langkah baru butuh jeda, dorongan yang menguat, atau klik roda mouse yang tetap.
      let wheel = { time: 0, size: 0, sum: 0, armed: true }
      const onWheel = (event) => {
        if (event.ctrlKey || event.shiftKey || document.querySelector('dialog[open]')) return
        const delta = event.deltaY * (event.deltaMode === 1 ? 33 : 1)
        if (Math.abs(event.deltaX) > Math.abs(delta) || !delta) return
        const stops = readStops()
        const last = stops.at(-1)
        const beyond = window.scrollY > last + 2 ? window.scrollY + delta > last : window.scrollY >= last - 2 && delta > 0
        if (beyond && !busy()) return
        event.preventDefault()

        const size = Math.abs(delta)
        const paused = event.timeStamp - wheel.time > 260
        const pushed = (size > 12 && size > wheel.size * 1.6) || (size >= 90 && size === wheel.size)
        const armed = wheel.armed || paused || pushed
        const sum = paused ? delta : wheel.sum + delta
        wheel = { time: event.timeStamp, size, sum, armed }
        if (busy()) {
          wheel = { ...wheel, sum: 0, armed: false }
          return
        }
        if (!armed || Math.abs(sum) < 30) return
        wheel = { ...wheel, sum: 0, armed: false }
        if (window.scrollY > last + 2) {
          target = stops.length - 1
          land(last, 0.5, 'power2.out')
        } else step(Math.sign(delta))
      }

      // ---------- Papan tik ----------
      const onKey = (event) => {
        const direction = NEXT_KEYS.includes(event.key) ? 1 : PREV_KEYS.includes(event.key) ? -1 : 0
        if (!direction || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return
        if (event.key === ' ' && event.target.closest('a, button')) return
        if (busy() || step(event.key === ' ' && event.shiftKey ? -1 : direction)) event.preventDefault()
      }

      // Scroll lain (menarik scrollbar, pembaca layar, sisa luncuran): rapikan setelah berhenti
      const onRest = () => {
        if (touch || busy()) return
        const stops = readStops()
        const y = stops[nearest(stops)]
        if (window.scrollY < stops.at(-1) - 2 && Math.abs(y - window.scrollY) > 2) land(y, 0.4, 'power2.out')
      }

      const listeners = [
        ['touchstart', onStart, { passive: true }],
        ['touchmove', onMove, { passive: false }],
        ['touchend', onEnd],
        ['touchcancel', onEnd],
        ['wheel', onWheel, { passive: false }],
        ['keydown', onKey],
        ['scrollend', onRest],
      ]
      listeners.forEach(([type, fn, options]) => window.addEventListener(type, fn, options))
      return () => {
        glide?.kill()
        listeners.forEach(([type, fn]) => window.removeEventListener(type, fn))
      }
    })
  })
}
