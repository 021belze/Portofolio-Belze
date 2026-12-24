// Aturan murni (tanpa DOM) supaya bisa diuji dengan node:test
import { WIDTHS, OFFSETS, LETTER_HEIGHT } from './letters.js'

const INTRO_KEY = 'belze-intro'
const MORPH_ZONE = 0.15

export function letterIndexAt(x, y, boxes) {
  return boxes.findIndex((box) => x >= box.left && x < box.right && y >= box.top && y <= box.bottom)
}

export function canMorph(scrollY, viewportHeight) {
  return scrollY <= viewportHeight * MORPH_ZONE
}

// Kotak sentuh tiap huruf dari posisi logo di layar. Sengaja tidak pakai getScreenCTM:
// di sebagian Safari hasilnya salah kalau induknya di-scale lewat CSS.
export function letterBoxes({ left, top, width }) {
  const scale = width / (OFFSETS[4] + WIDTHS[4])
  return WIDTHS.map((letterWidth, i) => ({
    left: left + (OFFSETS[i] - 7) * scale,
    right: left + (OFFSETS[i] + letterWidth + 7) * scale,
    top: top - 20,
    bottom: top + LETTER_HEIGHT * scale + 20,
  }))
}

// Ketukan (detail > 0) saat huruf masih besar itu untuk morph, bukan untuk pindah halaman
export function blocksLogoJump(clickDetail, scrollY, viewportHeight) {
  return clickDetail !== 0 && canMorph(scrollY, viewportHeight)
}

export function shouldPlayIntro({ scrollY, hash, seen }) {
  return scrollY === 0 && !hash && !seen
}

export function introSeen(storage) {
  try {
    return storage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

export function markIntroSeen(storage) {
  try {
    storage.setItem(INTRO_KEY, '1')
  } catch {
    // Mode privat bisa menolak; intro cukup diputar lagi nanti
  }
}

export function nextOpenId(current, clicked) {
  return current === clicked ? null : clicked
}

export async function copyText(text, clipboard) {
  try {
    await clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Satu geseran memindahkan paling banyak satu titik berhenti.
// Jentikan (speed) menang atas jarak (drag), supaya geseran pendek yang cepat tetap jalan.
export function landingStop({ index, count, drag, speed }) {
  let step = 0
  if (Math.abs(speed) > 0.45) step = Math.sign(speed) === Math.sign(drag) ? Math.sign(speed) : 0
  else if (Math.abs(drag) > 0.12) step = Math.sign(drag)
  return Math.min(count - 1, Math.max(0, index + step))
}
