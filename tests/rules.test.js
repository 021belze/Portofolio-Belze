import test from 'node:test'
import assert from 'node:assert/strict'
import { letterIndexAt, canMorph, shouldPlayIntro, introSeen, markIntroSeen, nextOpenId, copyText } from '../src/motion/rules.js'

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
