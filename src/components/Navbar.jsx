import BelzeMark from './BelzeMark'
import ThemeToggle from './ThemeToggle'

export default function Navbar({ isDark, toggleDarkMode }) {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 h-16">
      <div className="dock-bg pointer-events-none absolute inset-0 border-b border-line bg-page" />
      <BelzeMark />
      <nav aria-label="Utama" className="dock-color relative flex h-full items-center justify-between px-gutter">
        <div id="nav-slot" aria-hidden="true" className="aspect-[536/140] w-[92px]" />
        <div className="flex items-center gap-6 text-[15px] font-semibold">
          <a href="#project">Project</a>
          <a href="#kontak">Kontak</a>
          <ThemeToggle isDark={isDark} toggleDarkMode={toggleDarkMode} />
        </div>
      </nav>
    </header>
  )
}
