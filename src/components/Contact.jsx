import { useEffect, useRef, useState } from 'react'
import { portfolioData } from '../data/portfolioData'
import { copyText } from '../motion/rules'

const LABELS = { idle: 'Salin', copied: 'Tersalin', failed: 'Gagal, salin manual' }

export default function Contact() {
  const { email, socials, personal } = portfolioData
  const [status, setStatus] = useState('idle')
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleCopy = async () => {
    // navigator.clipboard tidak ada di http biasa (misalnya dibuka lewat IP dari HP)
    const ok = await copyText(email, navigator.clipboard)
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <section id="kontak" className="px-gutter pb-10 pt-28">
      <h2 className="section-title">Kontak</h2>

      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
        <a href={`mailto:${email}`} className="break-all text-[clamp(22px,4vw,44px)] font-semibold underline underline-offset-8">
          {email}
        </a>
        <button type="button" onClick={handleCopy} aria-live="polite" className="cursor-pointer py-2 font-semibold text-muted">
          {LABELS[status]}
        </button>
      </div>

      <ul className="mt-10 flex flex-wrap gap-6">
        {socials.map((social) => (
          <li key={social.name}>
            <a href={social.url} target="_blank" rel="noreferrer" className="font-semibold">
              {social.name}
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-24 border-t border-line pt-6 text-[15px] text-muted">
        © {new Date().getFullYear()} {personal.name}
      </p>
    </section>
  )
}
