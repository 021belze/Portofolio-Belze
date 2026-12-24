// Huruf B E L Z E digambar sendiri. Koordinat lokal per huruf, tinggi 140.
export const LETTER_HEIGHT = 140
export const VIEWBOX = '0 0 536 140'
export const WIDTHS = [102, 94, 92, 98, 94]
export const OFFSETS = [0, 116, 224, 330, 442]

const E = 'M0,0 H94 V30 H34 V55 H86 V84 H34 V110 H94 V140 H0 Z'

export const LETTERS = [
  'M0,0 H62 C86,0 98,14 98,34 C98,50 90,62 78,67 C93,72 102,85 102,103 C102,126 88,140 64,140 H0 Z M34,28 V55 H56 C64,55 68,50 68,41.5 C68,33 64,28 56,28 Z M34,82 V112 H58 C67,112 72,106 72,97 C72,88 67,82 58,82 Z',
  E,
  'M0,0 H34 V108 H92 V140 H0 Z',
  'M0,0 H98 V28 L44,110 H98 V140 H0 V112 L54,30 H0 Z',
  E,
]

// Bentuk kedua tiap huruf saat disentuh: lingkaran, tiga garis, segitiga, petir, panah
export const ALTS = [
  'M51,19 C79,19 102,42 102,70 C102,98 79,121 51,121 C23,121 0,98 0,70 C0,42 23,19 51,19 Z',
  'M0,0 H94 V30 H0 Z M0,55 H94 V84 H0 Z M0,110 H94 V140 H0 Z',
  'M0,0 L92,140 H0 Z',
  'M66,0 L6,82 H46 L30,140 L96,54 H54 Z',
  'M0,50 H44 V14 L96,70 L44,126 V90 H0 Z',
]

// Keadaan awal intro: tiap huruf satu potongan dari satu garis tunggal
export const LINES = WIDTHS.map((width) => `M-7,68 H${width + 7} V72 H-7 Z`)
