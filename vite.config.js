import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages menaruh web ini di dalam folder nama repo
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/Portofolio-Belze/' : '/',
  plugins: [react()],
}))
