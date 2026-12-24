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
