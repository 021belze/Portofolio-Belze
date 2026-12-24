import test from 'node:test'
import assert from 'node:assert/strict'
import { letterIndexAt, canMorph, shouldPlayIntro, introSeen, markIntroSeen, nextOpenId, copyText, letterBoxes, blocksLogoJump, landingStop } from '../src/motion/rules.js'

const boxes = [
  { left: 0, right: 10, top: 0, bottom: 20 },
  { left: 10, right: 30, top: 0, bottom: 20 },
]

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
  const bad = {
    getItem() { throw new Error('x') },
    setItem() { throw new Error('x') },
  }
  assert.equal(introSeen(bad), false)
  assert.equal(introSeen(undefined), false)
  assert.doesNotThrow(() => markIntroSeen(bad))
})

test('intro yang sudah ditandai terbaca lagi', () => {
  const data = new Map()
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  assert.equal(introSeen(storage), false)
  markIntroSeen(storage)
  assert.equal(introSeen(storage), true)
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

test('kotak sentuh huruf dihitung dari ukuran logo di layar', () => {
  const boxes = letterBoxes({ left: 100, top: 50, width: 268 }) // skala 0.5
  assert.equal(boxes.length, 5)
  assert.deepEqual(boxes[0], { left: 96.5, right: 154.5, top: 30, bottom: 140 })
  assert.equal(boxes[1].left, 154.5)
})

test('ketukan di logo besar tidak melompat ke atas halaman', () => {
  assert.equal(blocksLogoJump(1, 0, 800), true)
  assert.equal(blocksLogoJump(1, 100, 800), true)
  assert.equal(blocksLogoJump(0, 0, 800), false) // dari keyboard
  assert.equal(blocksLogoJump(1, 700, 800), false) // logo sudah di navbar
})

test('geseran jari mendarat di titik berhenti tetangganya', () => {
  // drag: bagian layar yang digeser (+ = maju), speed: tinggi layar per detik
  assert.equal(landingStop({ index: 1, count: 5, drag: 0.2, speed: 0 }), 2)
  assert.equal(landingStop({ index: 1, count: 5, drag: 0.03, speed: 0.9 }), 2) // jentikan pendek
  assert.equal(landingStop({ index: 1, count: 5, drag: 0.05, speed: 0.1 }), 1) // ragu-ragu: kembali
  assert.equal(landingStop({ index: 2, count: 5, drag: -0.2, speed: -1 }), 1)
  assert.equal(landingStop({ index: 1, count: 5, drag: 0.3, speed: -0.9 }), 1) // berubah pikiran
  assert.equal(landingStop({ index: 0, count: 5, drag: -0.5, speed: -2 }), 0)
  assert.equal(landingStop({ index: 4, count: 5, drag: 0.5, speed: 2 }), 4)
})
