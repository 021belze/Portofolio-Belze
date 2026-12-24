import { useEffect, useRef, useState } from 'react'
import { portfolioData } from '../data/portfolioData'
import { gsap, useGSAP } from '../motion/gsap'
import { ALTS, LETTERS, OFFSETS, VIEWBOX } from '../motion/letters'
import { MOTION, SCRUB } from '../motion/media'
import { copyText } from '../motion/rules'

const LABELS = { idle: 'Salin', copied: 'Tersalin', failed: 'Gagal, salin manual' }

// Naik menutup Project yang masih menempel, melebar jadi selayar,
// lalu lima bentuk kembali menjadi BELZE.
export default function Contact() {
  const { email, socials, personal } = portfolioData
  const [status, setStatus] = useState('idle')
  const timer = useRef(null)
  const rootRef = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const root = rootRef.current
        gsap.fromTo(
          '.contact-panel',
          { '--open': 0 },
          { '--open': 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top 90%', end: 'top 10%', scrub: SCRUB } },
        )
        const paths = gsap.utils.toArray('[data-end]')
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: 'top 55%', end: 'bottom bottom', scrub: SCRUB },
        })
        paths.forEach((path, i) => {
          tl.fromTo(path, { morphSVG: ALTS[i] }, { morphSVG: LETTERS[i], duration: 0.6, ease: 'power2.inOut' }, i * 0.1)
        })
      })
    },
    { scope: rootRef },
  )

  const handleCopy = async () => {
    // navigator.clipboard tidak ada di http biasa (misalnya dibuka lewat IP dari HP)
    const ok = await copyText(email, navigator.clipboard)
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <section ref={rootRef} id="kontak" className="contact">
      <div className="contact-panel flex flex-col justify-between gap-12 bg-cobalt px-gutter pb-8 pt-28 text-white">
        <div>
          <h2 className="card-title">Kontak</h2>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
            <a href={`mailto:${email}`} className="break-all text-[clamp(24px,5vw,64px)] font-semibold underline decoration-2 underline-offset-8">
              {email}
            </a>
            <button type="button" onClick={handleCopy} aria-live="polite" className="cursor-pointer py-2 text-[20px] font-semibold">
              {LABELS[status]}
            </button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-6">
            {socials.map((social) => (
              <li key={social.name}>
                <a href={social.url} target="_blank" rel="noreferrer" className="inline-block py-2 text-[20px] font-semibold">
                  {social.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <svg viewBox={VIEWBOX} className="block w-full max-w-[calc(45svh*536/140)] overflow-visible" aria-hidden="true">
            {OFFSETS.map((offset, i) => (
              <path key={offset} data-end d={LETTERS[i]} transform={`translate(${offset} 0)`} fill="currentColor" fillRule="evenodd" />
            ))}
          </svg>
          <p className="mt-6 text-[15px]">© {new Date().getFullYear()} {personal.name}</p>
        </div>
      </div>
    </section>
  )
}
