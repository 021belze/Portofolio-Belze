// npm run deploy: build, lalu kirim isi dist/ ke branch gh-pages (yang ditampilkan GitHub Pages).
// Branch yang sedang dibuka dan file kerjamu tidak disentuh.
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'

const GIT_INDEX_FILE = resolve('.git/deploy-index')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE } }).trim()

rmSync(GIT_INDEX_FILE, { force: true })
git('-c', 'core.safecrlf=false', '--work-tree=dist', 'add', '-A', '-f', '.')
const tree = git('write-tree')
rmSync(GIT_INDEX_FILE, { force: true })

const source = git('rev-parse', '--short', 'HEAD')
const live = git('ls-remote', '--heads', 'origin', 'gh-pages').split('\t')[0]
if (live) git('fetch', '-q', 'origin', 'gh-pages')
const commit = git('commit-tree', tree, ...(live ? ['-p', live] : []), '-m', `deploy: ${source}`)
git('push', '-q', 'origin', `${commit}:refs/heads/gh-pages`)
console.log(`Terkirim (${source}). Online dalam 1-2 menit: https://021belze.github.io/Portofolio-Belze/`)
