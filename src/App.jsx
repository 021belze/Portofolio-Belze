import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import Contact from './components/Contact'
import Footer from './components/Footer'

// localStorage bisa menolak (mode privat), jadi dibungkus
function readTheme() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
  } catch {
    // pakai preferensi sistem
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function App() {
  const [isDark, setIsDark] = useState(readTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.backgroundColor = isDark ? '#000000' : '#ffffff'
    root.style.colorScheme = isDark ? 'dark' : 'light'
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light')
    } catch {
      // tema tetap berlaku untuk kunjungan ini
    }
  }, [isDark])

  const toggleDarkMode = () => setIsDark((prev) => !prev)

  return (
    <div id="top" className="min-h-screen bg-page text-ink">
      <Navbar isDark={isDark} toggleDarkMode={toggleDarkMode} />
      <main>
        <Hero />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer isDark={isDark} toggleDarkMode={toggleDarkMode} />
    </div>
  )
}

export default App
