import { useId } from 'react'
import { LETTERS, OFFSETS, VIEWBOX } from '../motion/letters'

const LAYERS = [8, 7, 6, 5, 4, 3, 2, 1]

// Kata BELZE yang tebal, dipakai logo dan Kontak. Lima path-nya di-morph dari luar.
export default function BelzeWord({ filled = false, className = '' }) {
  const id = useId()

  return (
    <svg data-depth viewBox={VIEWBOX} className={`block overflow-visible ${className}`} aria-hidden="true">
      {LAYERS.map((n) => (
        <use key={n} href={`#${id}`} className="side" style={{ '--n': n }} />
      ))}
      <g fill="currentColor">
        <g id={id}>
          {OFFSETS.map((offset, i) => (
            <path key={offset} d={filled ? LETTERS[i] : undefined} transform={`translate(${offset} 0)`} fillRule="evenodd" />
          ))}
        </g>
      </g>
    </svg>
  )
}
