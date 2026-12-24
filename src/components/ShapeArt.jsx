import { LETTERS } from '../motion/letters'

// Satu huruf BELZE sebagai gambar besar. Bentuknya diubah GSAP lewat path di dalamnya.
export default function ShapeArt({ index, d = LETTERS[index], className = '' }) {
  return (
    <svg viewBox="-4 -4 110 148" className={`overflow-visible ${className}`} aria-hidden="true">
      <path data-shape={index} d={d} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}
