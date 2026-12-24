import { defineConfig } from 'vitepress'

const SITE = 'https://docs.webrobot.eu'

// One sidebar for both languages: [path, English, Italian].
const NAV = [
  ['Start here', 'Per iniziare', [
    ['guide/introduction', 'What WebRobot is', "Cos'è WebRobot"],
    ['guide/quickstart', 'Quickstart', 'Avvio rapido'],
    ['guide/concepts', 'Core concepts', 'Concetti di base'],
  ]],
  ['Data pipelines', 'Pipeline di dati', [
    ['etl/pipelines', 'Pipeline YAML', 'YAML delle pipeline'],
    ['etl/crawling', 'Reading web pages', 'Leggere pagine web'],
    ['etl/extraction', 'Extracting fields', 'Estrarre i campi'],
    ['etl/multi-source', 'Several sources', 'Più sorgenti'],
    ['etl/python-extensions', 'Python extensions', 'Estensioni Python'],
    ['etl/jobs', 'Projects, jobs, schedules', 'Progetti, job, orari'],
    ['etl/datasets', 'Datasets and SQL', 'Dataset e SQL'],
    ['etl/plugins', 'Plugins', 'Plugin'],
    ['etl/examples', 'Examples', 'Esempi'],
    ['etl/stages', 'Stage reference', 'Elenco degli stage'],
  ]],
  ['Agents', 'Agenti', [
    ['agents/profiles', 'Agent profiles', 'Profili degli agenti'],
    ['agents/runs', 'Running agents', 'Eseguire gli agenti'],
    ['agents/automation', 'Schedules and triggers', 'Orari e trigger'],
    ['agents/approval', 'Human approval', 'Approvazione umana'],
    ['agents/knowledge', 'Knowledge', 'Conoscenza'],
  ]],
  ['App Builder', 'App Builder', [
    ['app-builder/', 'Overview', 'Panoramica'],
    ['app-builder/quickstart', 'Build your first app', 'La prima app'],
    ['app-builder/app-studio', 'App Studio', 'App Studio'],
    ['app-builder/manifest', 'The manifest', 'Il manifest'],
    ['app-builder/views', 'Views and pages', 'Viste e pagine'],
    ['app-builder/data', 'Data', 'Dati'],
    ['app-builder/agents', 'Agents and automation', 'Agenti e automazioni'],
    ['app-builder/auth', 'Sign-in and roles', 'Accesso e ruoli'],
    ['app-builder/billing', 'Billing', 'Pagamenti'],
    ['app-builder/messaging', 'Messaging', 'Messaggi'],
    ['app-builder/publishing', 'Publishing', 'Pubblicazione'],
    ['app-builder/runtime', 'Runtime', 'Runtime'],
    ['app-builder/validation', 'Validation', 'Validazione'],
    ['app-builder/export', 'Export', 'Esportazione'],
    ['app-builder/reference', 'Manifest reference', 'Riferimento del manifest'],
  ]],
  ['Models', 'Modelli', [
    ['models/gateway', 'LLM gateway', 'Gateway LLM'],
    ['models/fine-tuning', 'Fine-tuning', 'Fine-tuning'],
  ]],
  ['Integrations', 'Integrazioni', [
    ['integrations/mcp', 'MCP server', 'Server MCP'],
    ['integrations/claude-plugin', 'Claude plugin', 'Plugin per Claude'],
  ]],
  ['Platform', 'Piattaforma', [
    ['platform/delivery-modes', 'SaaS and BYOC', 'SaaS e BYOC'],
    ['platform/credentials', 'Credentials', 'Credenziali'],
    ['platform/plans', 'Plans and prices', 'Piani e prezzi'],
    ['platform/roles', 'Organizations and roles', 'Organizzazioni e ruoli'],
    ['platform/security', 'Security', 'Sicurezza'],
    ['platform/marketplace', 'Marketplace', 'Marketplace'],
    ['platform/app-hosting', 'App Hosting', 'App Hosting'],
  ]],
  ['Reference', 'Riferimento', [
    ['reference/api-basics', 'API basics', "Basi dell'API"],
    ['reference/api', 'API reference', 'Riferimento API'],
    ['changelog', 'Changes', 'Novità'],
  ]],
]
const sidebar = (it) => NAV.map(([en, itt, items]) => ({
  text: it ? itt : en, collapsed: en === 'App Builder' ? true : false,
  items: items.map(([path, e, i]) => ({ text: it ? i : e, link: `${it ? '/it' : ''}/${path}` })),
}))
const nav = (it) => {
  const p = it ? '/it' : ''
  return [
    { text: it ? 'Guida' : 'Guide', link: `${p}/guide/introduction`, activeMatch: `^${p}/(guide|etl|agents|models|integrations|platform)/` },
    { text: 'App Builder', link: `${p}/app-builder/`, activeMatch: `^${p}/app-builder/` },
    { text: 'API', link: `${p}/reference/api`, activeMatch: `^${p}/reference/` },
    { text: 'Console', link: 'https://www.webrobot.eu/login' },
  ]
}

const footer = (it) => ({
  message: it
    ? '<a href="https://www.webrobot.eu/it">Sito</a> · <a href="https://www.webrobot.eu/it/contact">Contatti</a>'
    : '<a href="https://www.webrobot.eu">Website</a> · <a href="https://www.webrobot.eu/contact">Contact</a>',
  copyright: '© 2026 WebRobot Ltd',
})

const itSearch = {
  translations: {
    button: { buttonText: 'Cerca', buttonAriaLabel: 'Cerca' },
    modal: {
      displayDetails: 'Mostra i dettagli', resetButtonTitle: 'Azzera la ricerca', backButtonTitle: 'Chiudi la ricerca',
      noResultsText: 'Nessun risultato per',
      footer: { selectText: 'per aprire', navigateText: 'per scorrere', closeText: 'per chiudere' },
    },
  },
}

const isIt = (path) => path.startsWith('it/')
const toUrl = (rel) => `${SITE}/${rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`

export default defineConfig({
  title: 'WebRobot Docs',
  description: 'Documentation of WebRobot, the AI Lab infrastructure: data pipelines, specialised models, agents and apps.',
  cleanUrls: true,
  lastUpdated: false,
  sitemap: { hostname: SITE },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    ['meta', { name: 'theme-color', content: '#151b74' }],
    ['meta', { property: 'og:site_name', content: 'WebRobot Docs' }],
  ],
  transformHead({ pageData }) {
    const rel = pageData.relativePath
    if (rel === '404.md') return [['meta', { name: 'robots', content: 'noindex' }]]
    const en = isIt(rel) ? rel.slice(3) : rel
    return [
      ['link', { rel: 'canonical', href: toUrl(rel) }],
      ['link', { rel: 'alternate', hreflang: 'en', href: toUrl(en) }],
      ['link', { rel: 'alternate', hreflang: 'it', href: toUrl(`it/${en}`) }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: toUrl(en) }],
      ['meta', { property: 'og:title', content: pageData.title }],
      ['meta', { property: 'og:description', content: pageData.description }],
      ['meta', { property: 'og:url', content: toUrl(rel) }],
      ['meta', { property: 'og:image', content: `${SITE}/logo.png` }],
    ]
  },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' }, // Pages use no raw HTML; placeholders such as <slug> in the text stay as written.
    config: (md) => { md.set({ html: false }) },
  },
  vite: { build: { chunkSizeWarningLimit: 6000 } },
  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'WebRobot Docs',
    search: { provider: 'local', options: { locales: { it: itSearch } } },
    externalLinkIcon: true,
  },
  locales: {
    root: {
      label: 'English', lang: 'en',
      themeConfig: { nav: nav(false), sidebar: sidebar(false), footer: footer(false), outline: { level: [2, 3], label: 'On this page' } },
    },
    it: {
      label: 'Italiano', lang: 'it',
      description: "Documentazione di WebRobot, l'infrastruttura AI Lab: pipeline di dati, modelli specializzati, agenti e app.",
      themeConfig: {
        nav: nav(true), sidebar: { '/it/': sidebar(true) }, footer: footer(true),
        outline: { level: [2, 3], label: 'In questa pagina' },
        docFooter: { prev: 'Precedente', next: 'Successiva' },
        darkModeSwitchLabel: 'Tema', lightModeSwitchTitle: 'Passa al tema chiaro', darkModeSwitchTitle: 'Passa al tema scuro',
        sidebarMenuLabel: 'Menu', returnToTopLabel: "Torna all'inizio", langMenuLabel: 'Cambia lingua',
        notFound: { title: 'PAGINA NON TROVATA', quote: "L'indirizzo non corrisponde a nessuna pagina.", linkText: "Vai all'inizio", linkLabel: "vai all'inizio" },
      },
    },
  },
})
