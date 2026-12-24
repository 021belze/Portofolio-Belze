// Aturan murni (tanpa DOM) supaya bisa diuji dengan node:test
const INTRO_KEY = 'belze-intro'
const MORPH_ZONE = 0.15

export function letterIndexAt(x, y, boxes) {
  return boxes.findIndex((box) => x >= box.left && x < box.right && y >= box.top && y <= box.bottom)
}

export function canMorph(scrollY, viewportHeight) {
  return scrollY <= viewportHeight * MORPH_ZONE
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
