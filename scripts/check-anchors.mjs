// VitePress stops on links to missing pages, not on missing #anchors: check those in the built site.
import fs from 'node:fs'
import path from 'node:path'

const DIST = 'docs/.vitepress/dist'
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : [])
const pages = new Map()
for (const f of walk(DIST)) {
  const url = '/' + path.relative(DIST, f).replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
  pages.set(url, fs.readFileSync(f, 'utf8'))
}
const ids = new Map([...pages].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]))
let bad = 0, n = 0
for (const [url, html] of pages) for (const [, href] of html.matchAll(/<a [^>]*href="([^"]*#[^"]+)"/g)) {
  if (/^https?:/.test(href)) continue
  const u = new URL(href.replaceAll('&amp;', '&'), 'http://x' + url)
  const id = decodeURIComponent(u.hash.slice(1)); n++
  if (!ids.get(u.pathname)?.has(id)) { console.error(`${url}: ${href}`); bad++ }
}
if (bad) process.exit(1)
console.log(`${n} anchors checked`)
