// Layar yang kuat dan mau gerakan. Harus sama dengan media query di index.css.
export const MOTION = '(prefers-reduced-motion: no-preference) and (min-height: 500px)'
export const STILL = '(prefers-reduced-motion: reduce), (max-height: 499.98px)'
export const MOTION_WIDE = `${MOTION} and (min-width: 1024px)`

// HP dan tablet: geseran berhenti pas di tiap kartu (lihat useStops)
export const MOTION_COMPACT = `${MOTION} and (max-width: 1023.98px)`

const compact = window.matchMedia('(max-width: 1023.98px)').matches

// Jeda kejar semua animasi scroll. Satu angka supaya tiap bagian bergerak serempak.
// Di HP geseran jari sudah halus, jadi jedanya pendek saja.
export const SCRUB = compact ? 0.12 : 0.4

// Tinggi layar per satu satuan timeline cerita. Tinggi .story di index.css = 100svh + total x ini.
export const storyUnit = () => (window.matchMedia(MOTION_COMPACT).matches ? 0.6 : 0.85)
