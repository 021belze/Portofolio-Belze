// Layar yang kuat dan mau gerakan. Harus sama dengan media query di index.css.
export const MOTION = '(prefers-reduced-motion: no-preference) and (min-height: 500px)'
export const STILL = '(prefers-reduced-motion: reduce), (max-height: 499.98px)'
export const MOTION_WIDE = `${MOTION} and (min-width: 1024px)`

// Jeda kejar semua animasi scroll. Satu angka supaya tiap bagian bergerak serempak.
export const SCRUB = 0.4
