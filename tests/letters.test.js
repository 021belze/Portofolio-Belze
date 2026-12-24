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
