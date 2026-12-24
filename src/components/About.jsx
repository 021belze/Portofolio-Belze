import { portfolioData } from '../data/portfolioData'

export default function About() {
  return (
    <section id="tentang" className="px-gutter py-28">
      <h2 className="section-title">Tentang</h2>
      <p className="max-w-[40ch] text-[clamp(20px,2.4vw,28px)] leading-snug">{portfolioData.about}</p>
      <p className="mt-8 max-w-[65ch] text-muted">{portfolioData.tools.join(', ')}</p>
    </section>
  )
}
