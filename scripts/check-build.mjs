import assert from 'node:assert/strict'
import { parse } from 'yaml'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'dist')
const files = (await readdir(output, { recursive: true })).filter(file => file.endsWith('.html'))
const missing = new Set()
let checkedLinks = 0

for (const file of files) {
  const html = await readFile(join(output, file), 'utf8')
  const pathname = file === 'index.html' ? '/' : '/' + file.replace(/index\.html$/, '')
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${file} needs one primary heading`)
  assert(!html.includes('<astro-island'), `${file} unexpectedly hydrates a framework`)
  if (file === 'admin/index.html') {
    assert(!/<style\b|\sstyle=|<script(?![^>]*\bsrc=)/i.test(html), 'Admin assets must remain external to satisfy its strict CSP')
  }
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const raw = match[1].replaceAll('&amp;', '&')
    const url = new URL(raw, 'https://riz.kim' + pathname)
    if (url.origin !== 'https://riz.kim' || raw.startsWith('#') || url.pathname.startsWith('/cdn-cgi/')) continue
    const target = join(output, decodeURIComponent(url.pathname))
    let exists = false
    for (const candidate of [target, target.replace(/\/$/, '') + '.html', join(target, 'index.html')]) {
      try { if ((await stat(candidate)).isFile()) { exists = true; break } } catch {}
    }
    checkedLinks++
    if (!exists) missing.add(relative(output, target))
  }
}
assert.equal(missing.size, 0, `Missing internal links/assets: ${[...missing].join(', ')}`)
const feed = await readFile(join(output, 'rss.xml'), 'utf8')
assert(feed.includes('https://riz.kim/blog/how-much-coffee/'), 'RSS must link blog entries to blog routes')
assert(!feed.includes('/projects/how-much-coffee/'), 'RSS contains a misrouted blog entry')
const about = await readFile(join(output, 'about/index.html'), 'utf8')
assert(about.includes('Jul 2023') && about.includes('Nov 2017'), 'Employment dates moved across month boundaries')
const archive = await readFile(join(output, 'blog/index.html'), 'utf8')
assert(Buffer.byteLength(archive) < 150_000, 'Archive exceeds its 150 KB uncompressed HTML budget')
const sourcePosts = (await readdir(join(root, 'src/content/blog'), { recursive: true })).filter(file => file.endsWith('.md'))
for (const source of sourcePosts) {
  const markdown = await readFile(join(root, 'src/content/blog', source), 'utf8')
  const path = source.replace(/\/index\.md$/, '').replace(/\.md$/, '')
  if (parse(markdown.split('---')[1] || '')?.draft === true) continue
  await stat(join(output, 'blog', path, 'index.html'))
}
console.log(`Verified ${files.length} HTML pages, ${checkedLinks} internal links/assets, published article paths, RSS routing, and archive budget.`)
