// Content checks: same pages in both languages, parsable examples, no text that must not be public.
import fs from 'node:fs'
import path from 'node:path'
import { parseAllDocuments } from 'yaml'

const errors = []
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.name === '.vitepress' || e.name === 'public' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : [])
const files = walk('docs').map((f) => path.relative('docs', f))
const en = files.filter((f) => !f.startsWith('it/')), it = files.filter((f) => f.startsWith('it/')).map((f) => f.slice(3))
for (const f of en) if (!it.includes(f)) errors.push(`${f}: no Italian page`)
for (const f of it) if (!en.includes(f)) errors.push(`it/${f}: no English page`)

const FORBIDDEN = [
  [/svc\.cluster|\b10\.\d+\.\d+\.\d+\b|\b192\.168\./, 'internal address'],
  [/\b(?!(?:0|127)\.)\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/, 'IP address'],
  [/\bminio\b|camoufox|sparklogs|strapi|super_?admin|nuvolaris|longhorn|anti-?bot/i, 'internal name'],
  [/(app|cloud|mcp-full)\.webrobot\.eu/, 'address that must not be published'],
  [/open[- ]source (language )?model|modell[oi] open[- ]source/i, 'say "open-weight models" / "modelli a pesi aperti"'],
  [/sk-ant-|sk_live|rk_live|ghp_[A-Za-z0-9]/, 'credential'],
  [/\bredocly\b/i, 'old tool'],
]
const scan = (name, text) => {
  text.split('\n').forEach((line, i) => { for (const [re, why] of FORBIDDEN) if (re.test(line)) errors.push(`${name}:${i + 1}: ${why}: ${line.trim().slice(0, 120)}`) })
}
let blocks = 0
for (const f of files) {
  const text = fs.readFileSync(path.join('docs', f), 'utf8')
  scan(f, text)
  try { const m = text.match(/^---\n([\s\S]*?)\n---\n/); const d = parseAllDocuments(m[1])[0]; if (d.errors.length) throw d.errors[0] } catch (e) { errors.push(`${f}: front matter: ${e.message.split('\n')[0]}`) }
  if (!/^---\n[\s\S]*?\btitle: .+\n[\s\S]*?\bdescription: .+\n[\s\S]*?---\n/.test(text)) errors.push(`${f}: title or description missing`)
  for (const [, lang, code] of text.matchAll(/^```(ya?ml|json)\b[^\n]*\n([\s\S]*?)^```$/gm)) {
    blocks++
    try {
      if (lang === 'json') JSON.parse(code)
      else for (const d of parseAllDocuments(code)) if (d.errors.length) throw d.errors[0]
    } catch (e) { errors.push(`${f}: ${lang} example does not parse: ${e.message.split('\n')[0]}`) }
  }
}
for (const f of ['openapi.json', 'api-reference.html', 'api-reference.js']) scan(`public/${f}`, fs.readFileSync(`docs/public/${f}`, 'utf8'))
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`${en.length} pages in each language, ${blocks} YAML/JSON examples parsed`)
