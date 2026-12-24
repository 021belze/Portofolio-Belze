import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle({ isDark, toggleDarkMode }) {
  const label = isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      aria-label={label}
      title={label}
      className="-mr-2 flex h-10 w-10 cursor-pointer items-center justify-center"
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  )
}
