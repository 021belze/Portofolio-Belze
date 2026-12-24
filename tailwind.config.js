import tailwindcssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: 'var(--page)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        cobalt: '#1F3BFF',
      },
      spacing: {
        gutter: 'clamp(20px, 5vw, 64px)',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    tailwindcssAnimate,
  ],
}
