# Rancangan redesign portofolio Belze: "Huruf morph"

Tanggal: 24 Desember 2026. Ukuran: project penuh.
Acuan gerakan: [prototype/morph.html](../../../prototype/morph.html) (disetujui setelah dicoba).

## Niat

Web portofolio atas nama **Belze** (nama internet) yang terasa interaktif lewat animasi morph, ringan di laptop dan HP kelas menengah ke bawah, dan tidak terlihat seperti template buatan AI.

Satu hal yang diingat pengunjung: kata BELZE yang berubah bentuk. Elemen lain dibuat tenang.

## Tujuan

- Gerakan muncul karena pengunjung melakukan sesuatu (membuka, menyentuh, scroll, klik).
- JavaScript hasil build paling besar **170 KB terkompres** (sekarang sekitar 368 KB). Ini target, dibuktikan lewat build.
- Morph dan scroll terasa mulus di HP Belze sendiri. Penilaiannya dari Belze.
- Terang dan gelap, lebar 360 px sampai desktop.

## Bukan tujuan

- Backend, CMS, blog, atau form yang mengirim pesan.
- Halaman terpisah per project.
- 3D.

## Anti-tujuan (dianggap gagal walau jalan)

- Label kecil di atas judul, penomoran `01 //`, font mono sebagai hiasan.
- Kartu di dalam kartu, badge dan pill, glow, dot grid, gelombang, glassmorphism.
- Fade-up atau blur di tiap section.
- Angka statistik atau klaim karangan.
- Loop animasi yang jalan terus saat tidak ada interaksi.

## Pendekatan

| Pendekatan | Untung | Rugi |
|---|---|---|
| **Huruf morph** (dipilih) | Khas, ringan, langsung menjawab keinginan morph | Efek metalik 3D hilang |
| Arsip tenang: daftar project saja | Paling cepat dan ringan | Tidak terasa interaktif |
| Tetap BELZE 3D, motion dirapikan | Modal visual lama terpakai | Library 3D 235 KB, sulit di-morph |

Dipilih "Huruf morph" karena cocok dengan HP menengah ke bawah dan keinginan morph. Belze sudah mencoba prototype-nya dan bilang cocok.

## Susunan halaman

```
┌ BELZE(logo)                    Project  Kontak    (☾) ┐  navbar, tetap di atas
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ blok kobalt ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│▓  B E L Z E  (selebar layar)                          ▓│  hero, setinggi layar
│▓  satu kalimat                                        ▓│
├────────────────────────────────────────────────────────┤
│ Project                                                │
│ ─ Judul project                                  2026  │  klik: baris melebar
│ ─ Judul project                                  2025  │
├────────────────────────────────────────────────────────┤
│ Tentang: satu paragraf + daftar tool sebagai teks      │
├────────────────────────────────────────────────────────┤
│ Kontak: email (bisa disalin) + link sosmed             │
│ © tahun Belze                                          │
└────────────────────────────────────────────────────────┘
```

Semua rata kiri. Jarak tepi `clamp(20px, 5vw, 64px)`. Tidak ada tombol CTA di hero (navbar sudah cukup) dan tidak ada filter project.

## Gaya

**Warna**

| Peran | Terang | Gelap |
|---|---|---|
| Latar | `#FFFFFF` | `#000000` |
| Teks | `#000000` | `#FFFFFF` |
| Teks redup | `#6B6B6B` | `#9A9A9A` |
| Garis | `#E4E4E4` | `#262626` |
| Kobalt (blok hero) | `#1F3BFF` | `#1F3BFF` |

Teks di atas kobalt selalu putih. Kobalt tidak dipakai untuk teks kecil di latar hitam (kontrasnya cuma sekitar 3:1).

**Huruf:** Archivo variable (Google Fonts) untuk semuanya.
- Judul section: `clamp(32px, 6vw, 72px)`, lebar 112%, tebal 800.
- Baris project: `clamp(20px, 3vw, 34px)`, tebal 600.
- Isi: 17 px, tinggi baris 1.55, paling lebar 65 karakter.

## Gerakan

Semua pakai GSAP. Kurva dan durasi mengikuti prototype.

| Momen | Yang terjadi | Setelan |
|---|---|---|
| Intro | Satu garis berubah jadi BELZE | jeda 0.4 s, 0.9 s, `power4.inOut`, selisih 0.08 s |
| Kursor / sentuhan | Huruf berubah ke bentuk kedua | 0.45 s, `power3.out` |
| Lepas | Huruf kembali | 0.7 s, `elastic.out(1, 0.6)` |
| Scroll 0 sampai 60% tinggi layar | BELZE mengecil ke navbar, ganti warna, latar navbar muncul | mengikuti scroll (scrub) |
| Klik baris project | Detail terbuka, baris lain bergeser | 0.5 s, `power2.inOut` |
| Salin email | Teks tombol jadi "Tersalin" 2 s | tanpa animasi |

Bentuk kedua: B lingkaran, E tiga garis, L segitiga, Z petir, E terakhir panah. Data path disalin dari prototype.

**Aturan**
- Morph huruf aktif hanya setelah intro selesai dan selama scroll di bawah 15% tinggi layar.
- Intro diputar sekali per sesi tab. Dilewati juga kalau halaman dibuka dalam keadaan sudah scroll atau lewat link `#`.
- Di HP: sentuh dan tahan untuk morph, lepas untuk kembali. Scroll vertikal tetap jalan dari atas huruf.
- Ukuran dan posisi logo dihitung ulang saat layar di-resize atau diputar.
- `prefers-reduced-motion`: huruf diam, logo pindah tanpa transisi, detail project terbuka seketika.

## Perilaku lain

- **Logo** adalah link ke atas halaman, bisa difokus keyboard, berlabel "Belze".
- **Baris project** adalah tombol dengan `aria-expanded`. Satu terbuka pada satu waktu. Posisi ScrollTrigger dihitung ulang setelah baris terbuka atau tertutup. Isinya deskripsi, daftar teknologi sebagai teks, link "Demo" dan "Kode". Link yang kosong tidak ditampilkan.
- **Anchor** `#project` dan `#kontak` diberi jarak setinggi navbar.
- **Fokus keyboard** selalu terlihat.
- **SEO:** judul tab "Belze", `h1` tersembunyi berisi "Belze", `lang` sesuai bahasa isi.
- Skrip tema di `index.html` disesuaikan ke warna latar baru.

## Teknis

- Tetap React 19, Vite, Tailwind 3.
- **Tambah:** `gsap`, `@gsap/react` (hook `useGSAP`, plugin ScrollTrigger dan MorphSVG, Flip untuk baris project).
- **Lepas:** `framer-motion`, `three`, `@react-three/fiber`, `@react-three/drei`, `canvas-confetti`, `lenis`, `clsx`, `tailwind-merge`. `lucide-react` tetap untuk ikon tema.
- **Hapus file:** `ThreeBelzeCanvas`, `Preloader`, `WaveDivider`, `StackingCard`, `BlurReveal`, `CardReveal`, `ProjectCard`, `ProjectCard3D`, `ProjectModal`, `Icons`, `Footer` (dilebur ke Kontak), `assets/lib/utils.js`, `public/fonts/`. Aset lain yang tidak diimpor dicek dulu sebelum dihapus.
- Pengaturan chunk di `vite.config.js` disesuaikan.
- `prototype/` dihapus setelah versi asli disetujui.

**Data** (`src/data/portfolioData.js`, disederhanakan):
`name`, `tagline`, `about`, `tools[]`, `email`, `socials[{name, url}]`,
`projects[{id, title, year, description, tags[], liveUrl, githubUrl}]`.

## Isi

Isi asli belum ada. Selama belum diisi, semua teks contoh ditandai jelas sebagai contoh ("Project contoh satu", `kamu@example.com`), tanpa angka atau klaim karangan. "Alex Morgan" diganti "Belze".

## Cara membuktikan

1. `npm run build` dan `npm run lint` lolos.
2. Ukuran JS terkompres dicatat dan dibandingkan dengan target 170 KB.
3. Di preview: 1280 px dan 375 px, terang dan gelap, console bersih.
4. Keyboard saja, dan mode reduced motion.
5. Belze mencoba di HP sendiri (belum pernah dilakukan, termasuk untuk prototype).

## Keputusan yang saya ambil sendiri

Cek bagian ini saat membaca:

1. Form kontak dan confetti dibuang.
2. Filter project dan modal dibuang, diganti baris yang melebar.
3. Smooth scroll Lenis dibuang, pakai scroll bawaan browser.
4. Empat kartu About, statistik, dan jam Jakarta dibuang.
5. Intro cuma sekali per sesi tab.
6. Tidak ada tombol CTA di hero.
7. Teks web berbahasa Indonesia (`lang="id"`), seperti prototype.

## Diserahkan ke pembuat

Pembagian komponen, cara `BelzeMark` mendapat posisi slot hero dan navbar, dan urutan pengerjaan.
