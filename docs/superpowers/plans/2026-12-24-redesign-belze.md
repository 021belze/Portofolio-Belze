# Redesign Belze "Huruf morph" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti tampilan portofolio dengan desain "Huruf morph": BELZE 2D yang bisa morph, daftar project yang melebar, tanpa 3D.

**Architecture:** Logika murni (bentuk huruf, aturan kapan morph/intro, salin email) dipisah ke `src/motion/*.js` dan diuji dengan `node --test`. Semua gerakan GSAP ada di komponen lewat `useGSAP`. Perpindahan warna navbar digerakkan satu variabel CSS `--dock` (0 sampai 1), jadi ganti tema tidak perlu menghitung ulang animasi.

**Tech Stack:** React 19, Vite 8, Tailwind 3, gsap ^3.15 (ScrollTrigger, MorphSVGPlugin), @gsap/react ^2.1, Node 25 `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-24-redesign-belze-design.md`. Acuan gerakan: `prototype/morph.html`. Panduan GSAP: `.claude/skills/gsap-react`, `gsap-scrolltrigger`, `gsap-plugins`.

## Global Constraints

- Warna: terang `#FFFFFF`/`#000000`/redup `#6B6B6B`/garis `#E4E4E4`; gelap `#000000`/`#FFFFFF`/`#9A9A9A`/`#262626`; kobalt `#1F3BFF` hanya sebagai blok hero, teks di atasnya selalu putih.
- Huruf: Archivo variable untuk semua. Judul section `clamp(32px, 6vw, 72px)`, lebar 112%, tebal 800. Baris project `clamp(20px, 3vw, 34px)`, tebal 600. Isi 17px / 1.55, maksimal 65ch.
- Rata kiri, jarak tepi `clamp(20px, 5vw, 64px)`.
- Tidak ada label di atas judul, `01 //`, font mono hiasan, kartu bersarang, badge, pill, glow, gradient, blur, fade-up section, atau loop animasi.
- Teks web bahasa Indonesia; isi contoh ditandai "contoh"; tidak ada angka atau klaim karangan.
- JS hasil build ≤ 170 KB gzip total.
- Commit di branch `dev`, tanpa push. Tiap commit diakhiri `Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>`.
- Sebelum commit tiap task: `npm test` dan `npm run build` lolos.

## Review Focus

1. HP membuka web lewat `http://<IP>` (bukan https): `navigator.clipboard` tidak ada. Tombol salin harus memberi tahu gagal, bukan error.
2. Halaman di-reload saat sudah scroll, atau dibuka lewat `#kontak`: logo langsung di navbar, huruf utuh, tanpa intro.
3. Layar diputar/di-resize atau font telat termuat: logo tetap pas di slotnya.
4. Scroll jari yang dimulai dari atas huruf: halaman tetap bergeser, huruf kembali ke bentuk asli.
5. Baris project diklik berkali-kali dengan cepat: tidak ada baris yang nyangkut setengah terbuka.

---

### Task 1: Fondasi logika dan GSAP

**Files:**
- Create: `src/motion/letters.js`, `src/motion/rules.js`, `src/motion/gsap.js`, `tests/letters.test.js`, `tests/rules.test.js`
- Modify: `package.json`

**Interfaces (Produces):**
- `letters.js`: `LETTERS`, `ALTS`, `LINES` (`string[5]` path), `WIDTHS`, `OFFSETS` (`number[5]`), `VIEWBOX = '0 0 536 140'`, `LETTER_HEIGHT = 140`
- `rules.js`:
  - `letterIndexAt(x: number, y: number, boxes: {left,right,top,bottom}[]): number` (-1 kalau tidak kena)
  - `canMorph(scrollY: number, viewportHeight: number): boolean`
  - `shouldPlayIntro({ scrollY: number, hash: string, seen: boolean }): boolean`
  - `introSeen(storage?: Storage): boolean`, `markIntroSeen(storage?: Storage): void` (key `belze-intro`, tidak pernah throw)
  - `nextOpenId(current: string|null, clicked: string): string|null`
  - `copyText(text: string, clipboard?: Clipboard): Promise<boolean>`
- `gsap.js`: `export { gsap, ScrollTrigger, useGSAP }`, plugin sudah didaftarkan sekali di sini

- [ ] **Step 1:** `npm install gsap@^3.15 @gsap/react@^2.1`, tambah script `"test": "node --test \"tests/*.test.js\""`.
- [ ] **Step 2: Tulis tes yang gagal**

```js
// tests/letters.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { LETTERS, ALTS, LINES, WIDTHS, OFFSETS, VIEWBOX } from '../src/motion/letters.js'

test('lima huruf lengkap', () => {
  for (const list of [LETTERS, ALTS, LINES, WIDTHS, OFFSETS]) assert.equal(list.length, 5)
  assert.deepEqual(OFFSETS, [0, 116, 224, 330, 442])
  assert.equal(VIEWBOX, '0 0 536 140')
})
test('tiap garis awal menutup lebar hurufnya', () => {
  LINES.forEach((d, i) => assert.equal(d, `M-7,68 H${WIDTHS[i] + 7} V72 H-7 Z`))
})
```

```js
// tests/rules.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { letterIndexAt, canMorph, shouldPlayIntro, introSeen, markIntroSeen, nextOpenId, copyText } from '../src/motion/rules.js'

const boxes = [{ left: 0, right: 10, top: 0, bottom: 20 }, { left: 10, right: 30, top: 0, bottom: 20 }]

test('letterIndexAt', () => {
  assert.equal(letterIndexAt(0, 0, boxes), 0)
  assert.equal(letterIndexAt(10, 5, boxes), 1)
  assert.equal(letterIndexAt(30, 5, boxes), -1)
  assert.equal(letterIndexAt(5, 21, boxes), -1)
})
test('morph hanya di 15% teratas', () => {
  assert.equal(canMorph(120, 800), true)
  assert.equal(canMorph(121, 800), false)
})
test('intro hanya untuk kunjungan segar di puncak halaman', () => {
  assert.equal(shouldPlayIntro({ scrollY: 0, hash: '', seen: false }), true)
  assert.equal(shouldPlayIntro({ scrollY: 300, hash: '', seen: false }), false)
  assert.equal(shouldPlayIntro({ scrollY: 0, hash: '#kontak', seen: false }), false)
  assert.equal(shouldPlayIntro({ scrollY: 0, hash: '', seen: true }), false)
})
test('storage yang menolak tidak merusak halaman', () => {
  const bad = { getItem() { throw new Error('x') }, setItem() { throw new Error('x') } }
  assert.equal(introSeen(bad), false)
  assert.equal(introSeen(undefined), false)
  assert.doesNotThrow(() => markIntroSeen(bad))
})
test('satu baris terbuka', () => {
  assert.equal(nextOpenId(null, 'a'), 'a')
  assert.equal(nextOpenId('a', 'b'), 'b')
  assert.equal(nextOpenId('a', 'a'), null)
})
test('copyText', async () => {
  let got
  assert.equal(await copyText('a@b.c', { writeText: async (t) => { got = t } }), true)
  assert.equal(got, 'a@b.c')
  assert.equal(await copyText('x', undefined), false)
  assert.equal(await copyText('x', { writeText: async () => { throw new Error('x') } }), false)
})
```

- [ ] **Step 3:** `npm test` → FAIL (modul belum ada).
- [ ] **Step 4:** Tulis `letters.js` (salin `LETTERS`, `ALTS`, `WIDTHS` persis dari `prototype/morph.html`), `rules.js`, `gsap.js`.
- [ ] **Step 5:** `npm test` → semua PASS. `npm run build` lolos.
- [ ] **Step 6:** Commit `feat: tambah GSAP dan logika huruf morph`.

### Task 2: Logo morph, hero, navbar, tema

**Files:**
- Create: `src/components/BelzeMark.jsx`
- Modify: `src/components/Navbar.jsx` (tulis ulang), `Hero.jsx` (tulis ulang), `ThemeToggle.jsx`, `src/App.jsx`, `src/index.css`, `tailwind.config.js`, `index.html`

**Interfaces:**
- Consumes: semua dari Task 1.
- Produces:
  - `BelzeMark({ heroSlotRef, navSlotRef, headerRef })`, merender `<a id="belze-mark" href="#top" aria-label="Belze, ke atas">`
  - `Navbar({ isDark, toggleDarkMode, heroSlotRef })` (memuat BelzeMark dan `#nav-slot`; link `#project`, `#kontak`)
  - `Hero({ slotRef })` (`#hero-slot` rasio 536/140, `h1.sr-only` "Belze", tagline `portfolioData.personal.tagline`)
  - Kelas Tailwind `page`, `ink`, `muted`, `line`, `cobalt`; `font-sans` = Archivo

- [ ] **Step 1:** Token warna sebagai variabel CSS (`--page`, `--ink`, `--muted`, `--line`, dipasang di `:root` dan `.dark`), dipetakan di `tailwind.config.js`. Gaya `:focus-visible` global yang terlihat di latar kobalt maupun halaman. Ganti link Google Fonts dengan Archivo (`wdth,wght@62..125,400..900`). Skrip tema di `index.html` memakai `#000000` / `#ffffff`, `lang="id"`, judul `Belze`, deskripsi `Portofolio Belze.` Ubah `tagline` di data jadi `Aku bikin web yang gerak waktu disentuh. Kalimat ini masih contoh.`
- [ ] **Step 2:** `App.jsx`: buang Lenis, Preloader, `AnimatePresence`, Footer tetap dulu; akses `localStorage` dibungkus try/catch; buat `heroSlotRef`. `ThemeToggle` tanpa framer-motion, satu varian, ikon lucide, `color: inherit`.
- [ ] **Step 3:** Tulis `BelzeMark.jsx` dengan perilaku prototype, plus:
  - Posisi dan lebar logo dihitung dari ref, diulang di `refreshInit`; `ScrollTrigger` memakai `invalidateOnRefresh`; panggil `ScrollTrigger.refresh()` setelah `document.fonts.ready`.
  - `--dock` di `headerRef` di-scrub 0→1 sejauh `innerHeight * 0.6`. Warna logo dan link: `color-mix(in srgb, var(--ink) calc(var(--dock) * 100%), #fff)`; opasitas latar navbar `var(--dock)`.
  - Intro hanya kalau `shouldPlayIntro(...)`; `markIntroSeen` dipanggil di `onComplete`, bukan saat mulai (StrictMode menjalankan efek dua kali). Kalau dilewati, path langsung `LETTERS`.
  - Morph: `pointermove`/`pointerdown` di window, kotak huruf dari `getScreenCTM`, hanya saat intro selesai dan `canMorph`. `pointercancel`, `pointerup` sentuh, dan pointer keluar jendela mengembalikan huruf. CSS `touch-action: pan-y`, `-webkit-touch-callout: none`, `user-select: none`; `onContextMenu` di-`preventDefault`.
  - `prefers-reduced-motion`: tanpa intro dan morph; `--dock` dan posisi logo langsung pindah saat scroll melewati 40px.
  - Semua listener dan trigger dibersihkan oleh `useGSAP`/`gsap.matchMedia`.
- [ ] **Step 4:** Tulis ulang `Navbar.jsx` dan `Hero.jsx` (tinggi `100svh`, blok `cobalt`, tanpa CTA). `html { scroll-padding-top: 64px }`.
- [ ] **Step 5: Verifikasi di preview** (1280×800, lalu 375×812; panel terlihat):
  - Scroll 0: kotak `#belze-mark` sama dengan `#hero-slot` (selisih ≤ 1px). Scroll 700: sama dengan `#nav-slot`.
  - `getBBox().width` kelima path setelah 3 detik: `[102, 94, 92, 98, 94]`.
  - Reload di scroll 700: logo di navbar, lebar path sama, tanpa garis intro.
  - Resize 1280→375 saat scroll 700: logo tetap di slot.
  - `pointermove` ke tengah huruf ke-3 mengubah `d`; `pointercancel` mengembalikannya.
  - Ganti tema di scroll 700: warna logo ikut `--ink`.
  - Console bersih.
- [ ] **Step 6:** `npm test`, `npm run build`, commit `feat: hero kobalt dengan logo BELZE morph`.

### Task 3: Daftar project yang melebar

**Files:**
- Create: `src/components/ProjectRow.jsx`, `tests/data.test.js`
- Modify: `src/components/Projects.jsx` (tulis ulang), `src/data/portfolioData.js` (`projects`)

**Interfaces:**
- Consumes: `nextOpenId`, `gsap`, `ScrollTrigger`, `useGSAP`.
- Produces: `Projects()` merender `<section id="project">`; `ProjectRow({ project, open, onToggle })`; project = `{ id: string, title: string, year: number, description: string, tags: string[], liveUrl: string, githubUrl: string }`

- [ ] **Step 1: Tes gagal**

```js
// tests/data.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { portfolioData } from '../src/data/portfolioData.js'

test('project lengkap dan id unik', () => {
  const { projects } = portfolioData
  assert.equal(projects.length, 3)
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
  for (const p of projects) {
    assert.match(p.title, /contoh/i)
    assert.equal(typeof p.year, 'number')
    assert.ok(Array.isArray(p.tags))
    assert.equal(typeof p.liveUrl, 'string')
    assert.equal(typeof p.githubUrl, 'string')
  }
})
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Ganti `projects` dengan tiga contoh: judul `Project contoh satu|dua|tiga`, tahun 2026, 2025, 2025; satu punya `liveUrl: 'https://example.com'`, dua lainnya link kosong.
- [ ] **Step 4:** Baris = `<button aria-expanded aria-controls>`; panel detail dianimasikan tingginya 0↔`auto`, 0.5 s `power2.inOut`, `overwrite: true`; panel tertutup `visibility: hidden` supaya link tidak bisa difokus. Link kosong tidak dirender; label `Demo`, `Kode`. `ScrollTrigger.refresh()` di `onComplete`. Reduced motion: durasi 0.
- [ ] **Step 5: Verifikasi:** klik tiga baris berurutan dalam < 0.3 s, setelah 1 s hanya baris terakhir `aria-expanded="true"` dan tinggi panel lain 0; Tab + Enter membuka baris; baris tanpa link tidak punya `<a>`.
- [ ] **Step 6:** `npm test`, `npm run build`, commit `feat: daftar project yang melebar`.

### Task 4: Tentang dan Kontak

**Files:**
- Modify: `src/components/About.jsx`, `Contact.jsx` (tulis ulang), `src/data/portfolioData.js` (sederhanakan), `src/App.jsx`, `tests/data.test.js`

**Interfaces:**
- Consumes: `copyText`.
- Produces: data = `{ personal: { name, tagline }, about: string, tools: string[], email: string, socials: {name,url}[], projects }`. `Hero` tetap membaca `personal.tagline`. `About` → `<section id="tentang">`, `Contact` → `<section id="kontak">` berisi `© {tahun} Belze`.

- [ ] **Step 1: Tambah tes gagal**

```js
test('isi bersih dari template lama', () => {
  assert.equal(portfolioData.personal.name, 'Belze')
  assert.equal(portfolioData.email, 'kamu@example.com')
  assert.doesNotMatch(JSON.stringify(portfolioData), /alex|morgan|antigravity/i)
  assert.deepEqual(Object.keys(portfolioData).sort(), ['about', 'email', 'personal', 'projects', 'socials', 'tools'])
})
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Sederhanakan data: `about: 'Paragraf contoh. Ceritakan di sini kamu ngerjain apa.'`, `tools: ['Tool contoh satu', 'Tool contoh dua', 'Tool contoh tiga']`, `socials: [{ name: 'GitHub (contoh)', url: 'https://github.com' }]`.
- [ ] **Step 4:** Tulis ulang `About` (judul `Tentang`, satu paragraf, tool sebagai teks) dan `Contact` (judul `Kontak`, link `mailto:`, tombol `Salin` → `Tersalin` atau `Gagal, salin manual` selama 2 s dengan `aria-live="polite"`, link sosmed). `App` tidak lagi memakai `Footer`.
- [ ] **Step 5: Verifikasi:** klik `Salin` → `Tersalin`; dengan `navigator.clipboard` ditimpa `undefined` → `Gagal, salin manual`; 375px tanpa scroll horizontal; buka `/#kontak` → tanpa intro.
- [ ] **Step 6:** `npm test`, `npm run build`, commit `feat: section Tentang dan Kontak yang ringkas`.

### Task 5: Bersih-bersih dan pembuktian

**Files:**
- Delete: `src/components/{ThreeBelzeCanvas,Preloader,WaveDivider,StackingCard,BlurReveal,CardReveal,ProjectCard,ProjectCard3D,ProjectModal,Icons,Footer}.jsx`, `src/assets/lib/utils.js`, `src/App.css`, `public/fonts/`; `public/icons.svg` dan `src/assets/{hero.png,react.svg,vite.svg}` hanya kalau `grep` tidak menemukan pemakaiannya
- Modify: `package.json`, `vite.config.js`, `tailwind.config.js`

- [ ] **Step 1:** Hapus file di atas.
- [ ] **Step 2:** `npm uninstall framer-motion three @react-three/fiber @react-three/drei canvas-confetti lenis clsx tailwind-merge tailwindcss-animate`; buang plugin dan font lama di `tailwind.config.js`; `manualChunks` dan `chunkSizeWarningLimit` dibuang dari `vite.config.js`.
- [ ] **Step 3:** `npm test`, `npm run lint` (0 error, 0 warning), `npm run build` lolos.
- [ ] **Step 4:** Jumlahkan `gzip -c` semua `dist/assets/*.js` → ≤ 174080 byte. Catat angkanya.
- [ ] **Step 5: Verifikasi menyeluruh:** 360px, 375px, 1280px; terang dan gelap; keyboard saja; reduced motion; console bersih; jalankan `node .claude/skills/kill-ai-slop/scripts/scan.mjs . --exclude=skills-and-guide --exclude=.claude --exclude=prototype --exclude=dist` dan periksa tiap temuan.
- [ ] **Step 6:** Commit `chore: lepas 3D, Framer Motion, Lenis, dan komponen lama`.

Setelah Belze mencoba di HP dan setuju: hapus `prototype/`.

## Perbedaan dari rancangan

Rancangan menyebut plugin Flip untuk baris project. Rencana ini memakai animasi tinggi panel: tampilannya sama (baris lain bergeser 0.5 s), lebih tahan klik cepat, dan mengurangi satu plugin.
