import test from 'node:test'
import assert from 'node:assert/strict'
import { portfolioData } from '../src/data/portfolioData.js'

// Tes ini memeriksa bentuk, bukan isi, supaya tetap lolos saat data asli dimasukkan
test('project lengkap dan id unik', () => {
  const { projects } = portfolioData
  assert.ok(projects.length > 0)
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
  for (const p of projects) {
    assert.ok(p.title.length > 0)
    assert.equal(typeof p.year, 'number')
    assert.ok(Array.isArray(p.tags))
    assert.equal(typeof p.liveUrl, 'string')
    assert.equal(typeof p.githubUrl, 'string')
  }
})

test('isi bersih dari template lama', () => {
  assert.equal(portfolioData.personal.name, 'Belze')
  assert.match(portfolioData.email, /^\S+@\S+$/)
  assert.doesNotMatch(JSON.stringify(portfolioData), /alex|morgan|antigravity/i)
  assert.deepEqual(Object.keys(portfolioData).sort(), ['about', 'email', 'facts', 'personal', 'principles', 'projects', 'socials', 'tools'])
})
