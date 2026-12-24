// Builds docs/public/openapi.json from the live API spec and the allowlist in openapi/operations.txt.
// Usage: node scripts/build-openapi.mjs [spec file or URL]
import fs from 'node:fs'

const SRC = process.argv[2] || 'https://api.webrobot.eu/api/openapi.json'
const PREFIX = '/webrobot/api'
const raw = /^https?:/.test(SRC) ? await (await fetch(SRC)).json() : JSON.parse(fs.readFileSync(SRC, 'utf8'))

// Fields a tenant does not set: platform internals, or values the API derives from the key.
const HIDE = {
  StartRequest: /^(namespace|clusterSelector|image|workingDir|entrypoint|runtimeEnvYaml|ttlSeconds|activeDeadlineSeconds|envPassthrough|userId|organizationId|partitioning|camoufoxMode|profileUrl|cloudCredentials|vmRoles|appUserEmail|forceReauthor|hpc.*|runpod.*|elastic.*|useEphemeral.*|vmCount|hetznerCredentialId|engine|llmProvider)$/,
  AgenticScheduleRequest: /^(secretName|secretKey)$/,
  AgentDto: /^(apiEndpoint|pysparkCode|code|codeTypeId|stackType|organizationId|toolIds|role|backstory|defaultPrompt|prompts)$/,
  AgenticProfile: /^(organizationId|createdById|ownerUserId|locked|sourceListingId)$/,
  AgenticMcpServer: /^(command|argsJson|organizationId|createdById)$/,
  DatasetDto: /^(userId|trinoSchema)$/,
  TaskDto: /^(botId|apiKey)$/,
  JobCategoryDto: /^organizationId$/,
  AskRequest: /^organizationId$/,
  TriggerCreateRequest: /^organizationId$/,
  DraftRequest: /^organizationId$/,
  CloneRequest: /^organizationId$/,
  CloudCredential: /^(id|name|description|provider|apiKey|apiSecret|region|endpoint|model|enabled)$/, // kept, see below
  InferRequest: /^(baseUrl|appUserEmail)$/,
  QueryRequest: /^(retriever_id|top_k|project_name|index_name|pipeline_id)$/,
  PrestoQueryRequest: /^(catalog|schema)$/,
  IndexRequest: /^(project_name|index_name|embedding_model)$/,
}
const KEEP_ONLY = new Set(['CloudCredential'])
const HIDE_PARAMS = new Set(['orgId', 'organizationId', 'organization_id', 'catalog'])
const RENAME = { DraftRequest: 'AppDraftRequest', PublishRequest: 'AppPublishRequest' }

const ops = []
const tags = []
for (const line of fs.readFileSync('openapi/operations.txt', 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  if (line.startsWith('@')) {
    const [, name, description] = line.match(/^@ ([^:]+): (.+)$/)
    tags.push({ name, description })
    continue
  }
  const [op, summary, role] = line.split('|').map((s) => s.trim())
  const [method, path] = op.split(' ')
  ops.push({ method: method.toLowerCase(), path: PREFIX + path, summary, role, tag: tags.at(-1).name })
}

const bySlashless = Object.fromEntries(Object.keys(raw.paths).map((p) => [p.replace(/\/$/, ''), p]))
const paths = {}
const missing = []
const FILE = { type: 'string', format: 'binary' }
// Multipart uploads: the generated schemas describe the server's classes, not the form fields.
const MULTIPART = {
  '/datasets/upload': { file: FILE, name: { type: 'string' }, datasetType: { type: 'string', enum: ['input'] } },
  '/rag/ingest': { file: FILE, index_name: { type: 'string' }, project_name: { type: 'string' } },
}
const ids = new Set()
const ERR = (d) => ({ description: d })
for (const o of ops) {
  const src = raw.paths[bySlashless[o.path]]?.[o.method]
  if (!src) { missing.push(`${o.method.toUpperCase()} ${o.path}`); continue }
  let id = src.operationId.replace(/_\d+$/, '')
  if (ids.has(id)) id = `${id}_${o.path.replace(PREFIX, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`
  ids.add(id)
  const op = {
    tags: [o.tag], summary: o.summary, operationId: id,
    parameters: (src.parameters || []).filter((p) => p.in === 'path' || !HIDE_PARAMS.has(p.name)),
  }
  if (src.requestBody && o.method !== 'get') op.requestBody = structuredClone(src.requestBody)
  const form = o.method === 'post' && MULTIPART[o.path.replace(PREFIX, '')]
  if (form) op.requestBody = { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['file'], properties: form } } } }
  const isPublic = o.role === 'public'
  if (['admin', 'developer'].includes(o.role)) op.description = `Minimum role: **${o.role}**.`
  if (isPublic) op.security = []
  if (o.role === 'token') { op.security = [{ TriggerToken: [] }]; op.description = 'Authenticated by the trigger token, not by an API key.' }
  if (o.role === 'gateway') op.security = [{ GatewayToken: [] }]
  op.responses = {
    200: { description: 'Success', content: { 'application/json': { schema: {} } } },
    ...(isPublic ? {} : { 401: ERR('Missing or invalid key'), 403: ERR('Role or scope not sufficient') }),
    ...(o.path.includes('{') ? { 404: ERR('Not found in your organization') } : {}),
  }
  if (/\/(execute|start|deployments)$/.test(o.path) && o.method === 'post') op.responses[402] = ERR('Out of credits, or plan limit reached')
  ;(paths[o.path] ||= {})[o.method] = op
}
if (missing.length) { console.error('Not in the live spec:\n' + missing.join('\n')); process.exit(1) }

// Only the schemas the published operations use, without internal fields.
const schemas = {}
const visit = (node) => {
  if (Array.isArray(node)) return node.forEach(visit)
  if (!node || typeof node !== 'object') return
  if (node.$ref) {
    const name = node.$ref.split('/').pop()
    if (!schemas[name]) {
      const s = structuredClone(raw.components.schemas[name])
      const rule = HIDE[name]
      if (rule && s.properties) for (const k of Object.keys(s.properties)) if (rule.test(k) !== KEEP_ONLY.has(name)) delete s.properties[k]
      schemas[name] = s
      visit(s)
    }
    return
  }
  Object.values(node).forEach(visit)
}
visit(paths)

// Bodies the generator cannot describe (declared as free-form maps in the API code).
const obj = (properties, required, example) => ({ required: true, content: { 'application/json': { schema: { type: 'object', required, properties }, example } } })
const S = (description) => ({ type: 'string', description })
const set = (method, path, body) => { paths[PREFIX + path][method].requestBody = body }
const manifest = 'kind: Project\nmetadata:\n  name: demo-books\nspec:\n  description: Book listing demo\n'
for (const p of ['/manifest/validate', '/manifest/apply'])
  set('post', p, obj({ yaml: S('One or more manifest documents separated by ---') }, ['yaml'], { yaml: manifest }))
set('post', '/datasets/upload-json', obj({ name: S('Dataset name'), filename: S('File name'), dataset_type: S('input'), content: S('CSV text'), content_base64: S('CSV as base64, instead of content') }, ['name'], { name: 'seed', filename: 'seed.csv', dataset_type: 'input', content: 'url\nhttps://books.toscrape.com/\n' }))
set('post', '/llm-gateway/token', obj({ ttlHours: { type: 'integer', minimum: 1, maximum: 168, default: 24 } }, [], { ttlHours: 24 }))
set('post', '/llm-gateway/deployments', obj({ model: S('Hugging Face id of an open-weight model'), runpodGpuType: S('Exact name of the GPU'), runpodHours: { type: 'number', default: 1, description: 'The machine is removed when the time is over' }, adapter: S('Adapter made by a fine-tuning, optional'), name: S('Name to call the adapter by, optional') }, ['model', 'runpodGpuType'], { model: 'Qwen/Qwen3-0.6B', runpodGpuType: 'NVIDIA RTX A5000', runpodHours: 2 }))
set('post', '/auth/api-keys', obj({ label: S('Name of the key'), scopes: { type: 'array', items: { type: 'string' }, description: 'Limited to the scopes of the caller' }, expires_at: S('ISO 8601 expiry, optional') }, ['label'], { label: 'ci', scopes: ['read'] }))

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'WebRobot API', version: raw.info.version,
    description: 'REST API of the WebRobot platform. Send your API key as `X-API-Key: key_id:secret`; every call is confined to the organization of the key. Guides: https://docs.webrobot.eu/',
    contact: { name: 'WebRobot', url: 'https://www.webrobot.eu', email: 'support@webrobot.eu' },
  },
  servers: [{ url: 'https://api.webrobot.eu/api', description: 'Production' }],
  security: [{ ApiKeyAuth: [] }],
  tags, paths,
  components: {
    securitySchemes: {
      ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'X-API-Key', description: '`key_id:secret`, as shown by the console when the key is created' },
      TriggerToken: { type: 'http', scheme: 'bearer', description: 'Token returned by POST /webrobot/api/agentic/triggers' },
      GatewayToken: { type: 'http', scheme: 'bearer', description: 'Token from POST /webrobot/api/llm-gateway/token' },
    },
    schemas,
  },
}
let text = JSON.stringify(spec, null, 1)
for (const [a, b] of Object.entries(RENAME)) text = text.replaceAll(`"${a}"`, `"${b}"`).replaceAll(`schemas/${a}"`, `schemas/${b}"`)
fs.writeFileSync('docs/public/openapi.json', text + '\n')
console.log(`${ops.length} operations, ${Object.keys(paths).length} paths, ${Object.keys(schemas).length} schemas`)
