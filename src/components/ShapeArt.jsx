import { useId } from 'react'
import { LETTERS } from '../motion/letters'

const LAYERS = [8, 7, 6, 5, 4, 3, 2, 1]

// Satu huruf BELZE sebagai benda tebal. Sisi tebalnya salinan path yang digeser
// menurut --ex/--ey (lihat useDepth), jadi ikut berubah waktu path-nya di-morph.
export default function ShapeArt({ index, d = LETTERS[index], className = '' }) {
  const id = useId()

  return (
    <svg data-depth viewBox="-4 -4 110 148" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <path id={id} data-shape={index} d={d} fillRule="evenodd" />
      </defs>
      {LAYERS.map((n) => (
        <use key={n} href={`#${id}`} className="side" style={{ '--n': n }} />
      ))}
      <use href={`#${id}`} fill="currentColor" />
    </svg>
  )
}
