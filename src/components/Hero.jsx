import { portfolioData } from '../data/portfolioData'

export default function Hero() {
  return (
    <div className="layer layer-hero flex flex-col justify-center bg-cobalt px-gutter pb-16 pt-24 text-white">
      <h1 className="sr-only">Belze</h1>
      {/* Tempat logo besar. Lebarnya dibatasi supaya tingginya tidak lewat 55% layar. */}
      <div id="hero-slot" aria-hidden="true" className="aspect-[536/140] w-full max-w-[calc(55svh*536/140)]" />
      <p className="mt-[clamp(28px,5vh,56px)] max-w-[34ch] text-[clamp(18px,2.4vw,28px)] font-medium leading-snug">
        {portfolioData.personal.tagline}
      </p>
      <div className="shade" />
    </div>
  )
}
