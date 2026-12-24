// Isi situs. Ubah teks di sini, tampilannya ikut.
export const portfolioData = {
  personal: {
    name: 'Belze',
    tagline: 'Aku bikin web dan aplikasi Android, sambil terus nyoba hal baru.',
  },

  about:
    'Developer pemula yang belajar lewat eksperimen. Aku suka ngulik AI dan bahasa kode baru, lalu menjadikannya sesuatu yang bisa dipakai.',

  facts: [
    ['Tinggal di', 'Jakarta'],
    ['Fokus', 'Web (JavaScript), Android (Kotlin)'],
    ['Status', 'Masih sekolah'],
  ],

  // Diambil dari repo di GitHub
  tools: ['React', 'Kotlin', 'Laravel', 'GSAP', 'Tailwind', 'Vite'],

  principles: [
    'Gerak itu cara ngobrol, bukan hiasan.',
    'Tiap sentuhan harus ada jawabannya.',
    'Mulus dulu, baru ramai.',
  ],

  email: 'azriwoke@gmail.com',

  socials: [
    { name: 'GitHub', url: 'https://github.com/021belze' },
    { name: 'Instagram', url: 'https://www.instagram.com/bellzeb0b/' },
  ],

  projects: [
    {
      id: 'convx',
      title: 'Convx by Belze',
      year: 2026,
      description:
        'Pemutar musik Android. Ini fork dari Convx buatan Aryan (CosmicTaser). Aku menggarap performa, perbaikan bug, dan animasinya, termasuk navbar yang melar jadi kapsul.',
      tags: ['Kotlin', 'Jetpack Compose', 'GPL-3.0'],
      liveLabel: 'Unduh',
      liveUrl: 'https://github.com/021belze/Convx-belze-root/releases/latest',
      githubUrl: 'https://github.com/021belze/Convx-belze-root',
    },
    {
      id: 'toko-online',
      title: 'Toko HP Samsung',
      year: 2026,
      description:
        'Toko online untuk reseller Samsung: pilih varian, checkout satu halaman, invoice, dan lacak pesanan. Kartu utamanya menyusut saat di-scroll. Pembayarannya masih simulasi.',
      tags: ['Laravel', 'Inertia', 'React'],
      liveUrl: '',
      githubUrl: 'https://github.com/021belze/project-toko-online-belze',
    },
    {
      id: 'portofolio',
      title: 'Web ini',
      year: 2026,
      description:
        'Portofolio yang lagi kamu buka. Lima huruf BELZE digambar sendiri, lalu dipakai terus: jadi logo, gambar kartu, sampai penutup halaman.',
      tags: ['React', 'GSAP', 'Tailwind'],
      liveUrl: 'https://021belze.github.io/Portofolio-Belze/',
      githubUrl: 'https://github.com/021belze/Portofolio-Belze',
    },
  ],
}
