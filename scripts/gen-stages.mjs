// Writes docs/etl/stages.md and docs/it/etl/stages.md from data/stages.yaml. --check only verifies they are in sync.
import fs from 'node:fs'
import { parse, stringify } from 'yaml'

const groups = parse(fs.readFileSync('data/stages.yaml', 'utf8'))
const T = {
  en: {
    file: 'docs/etl/stages.md', title: 'Stage reference', args: 'Arguments', none: 'none',
    description: 'The stages of a WebRobot pipeline: arguments, meaning and an example of each.',
    intro: `A stage is one step of a [pipeline](./pipelines). Arguments are **positional**: \`args\` is always a list, in the order shown here. A \`?\` marks an optional argument; to set a later one, fill the earlier ones too.

This page covers the stages in general use. The list enabled for your organization, plugins included, is in the console's Pipeline Designer and in the API: \`GET /webrobot/api/catalog/stages\`. Names ignore case and underscores: \`wgetExplore\` and \`wget_explore\` are the same stage.

Connection details in the examples are placeholders. Data you read or write must be yours, or public and open to automated access.`,
  },
  it: {
    file: 'docs/it/etl/stages.md', title: 'Elenco degli stage', args: 'Argomenti', none: 'nessuno',
    description: 'Gli stage di una pipeline WebRobot: argomenti, significato e un esempio per ognuno.',
    intro: `Uno stage è un passo di una [pipeline](./pipelines). Gli argomenti sono **posizionali**: \`args\` è sempre una lista, nell'ordine mostrato qui. Il \`?\` indica un argomento facoltativo; per impostarne uno successivo vanno riempiti anche i precedenti.

Questa pagina copre gli stage di uso generale. L'elenco abilitato per la tua organizzazione, plugin compresi, è nel Pipeline Designer della console e nell'API: \`GET /webrobot/api/catalog/stages\`. Maiuscole e trattini bassi nei nomi non contano: \`wgetExplore\` e \`wget_explore\` sono lo stesso stage.

I dati di connessione negli esempi sono segnaposto. I dati che leggi o scrivi devono essere tuoi, oppure pubblici e aperti all'accesso automatico.`,
  },
}

const render = (lang) => {
  const t = T[lang]
  const out = [`---\ntitle: ${t.title}\ndescription: ${t.description}\noutline: [2, 3]\n---\n`, '<!-- Generated from data/stages.yaml: npm run stages -->\n', `# ${t.title}\n`, t.intro + '\n']
  for (const g of groups) {
    out.push(`## ${g.group[lang]}\n`)
    if (g.note) out.push(g.note[lang] + '\n')
    for (const s of g.stages) {
      out.push(`### ${s.name}\n`, s[lang] + '\n', `${t.args}: ${s.args ? `\`${s.args}\`` : t.none}\n`)
      if (!s.ex) continue
      const args = parse(s.ex)
      const yaml = stringify([args.length ? { stage: s.name, args } : { stage: s.name }], { lineWidth: 0 })
      out.push('```yaml\n' + yaml + '```\n')
    }
  }
  return out.join('\n')
}

const check = process.argv.includes('--check')
let bad = false
for (const lang of ['en', 'it']) {
  const text = render(lang)
  const { file } = T[lang]
  if (check) {
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) { console.error(`${file} is out of date: run npm run stages`); bad = true }
  } else { fs.mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(file, text) }
}
if (bad) process.exit(1)
console.log(`${groups.reduce((n, g) => n + g.stages.length, 0)} stages`)
