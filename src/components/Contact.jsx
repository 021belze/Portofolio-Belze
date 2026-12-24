import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { portfolioData } from '../data/portfolioData'
import { gsap, useGSAP } from '../motion/gsap'
import { ALTS, LETTERS } from '../motion/letters'
import { MOTION, SCRUB } from '../motion/media'
import { copyText } from '../motion/rules'
import BelzeWord from './BelzeWord'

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
        const paths = gsap.utils.toArray('.contact-word path')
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
      <div className="contact-panel flex flex-col bg-cobalt px-gutter pb-8 pt-24 text-white">
        <div className="grid flex-1 content-start gap-x-16 gap-y-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="card-title !max-w-[14ch] lg:!text-[clamp(56px,6vw,92px)]">Punya ide? Ngobrol yuk.</h2>
            <p className="card-lead">Kirim email aja, ceritain pelan-pelan juga boleh.</p>
          </div>
          <ul className="contact-rows">
            <li>
              <a href={`mailto:${email}`} className="min-w-0 flex-1 break-words py-5">{email}</a>
              <button type="button" onClick={handleCopy} aria-live="polite" className="cursor-pointer rounded-full bg-white px-5 py-2.5 text-[15px] text-black">
                {LABELS[status]}
              </button>
            </li>
            {socials.map((social) => (
              <li key={social.name}>
                <a href={social.url} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-between py-5">
                  {social.name}
                  <ArrowUpRight size={24} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-12">
          <BelzeWord filled className="contact-word w-full max-w-[calc(32svh*536/140)]" />
          <p className="mt-8 flex justify-between gap-4 text-[15px]">
            <span>© {new Date().getFullYear()} {personal.name}</span>
            <span>Dibuat di Jakarta</span>
          </p>
        </div>
      </div>
    </section>
  )
}
