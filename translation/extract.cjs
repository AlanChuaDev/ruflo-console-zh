// Lists every English string in the plugin's hooks. Run: node --expose-internals extract.cjs <pluginDir> <out.json>
const fs = require('fs'), path = require('path'), { stripTypeScriptTypes } = require('module')
const acorn = require('internal/deps/acorn/acorn/dist/acorn')
const [root, out] = process.argv.slice(2)
const files = fs.readdirSync(path.join(root, 'hooks'), { recursive: true }).filter(f => f.endsWith('.ts') && !f.endsWith('.d.ts')).map(f => f.replace(/\\/g, '/')).sort()
const found = new Map()
let failed = 0
const skipKeys = new Set(['key', 'id', 'go', 'view', 'type', 'kind', 'color', 'hotkey', 'cmd', 'argv', 'command', 'path', 'file'])
for (const f of files) {
  let ast
  try {
    ast = acorn.parse(stripTypeScriptTypes(fs.readFileSync(path.join(root, 'hooks', f), 'utf8')), { ecmaVersion: 'latest', sourceType: 'module' })
  } catch (e) { failed++; console.error(f, e.message); continue }
  const add = text => {
    const s = text.trim()
    if (!/[A-Za-z]{2}/.test(s) || /^[a-z0-9_./:@#-]+$/.test(s) || /^#[0-9a-f]{6}$/i.test(s) || /^<|^M[0-9 ]/.test(s)) return
    if (!found.has(s)) found.set(s, f)
  }
  const walk = (n, parent, key) => {
    if (Array.isArray(n)) return n.forEach(c => walk(c, parent, key))
    if (!n || typeof n.type !== 'string') return
    if (/^(Import|Export(All|Named))/.test(n.type) && n.source) return
    if (n.type === 'Property' && !n.computed && skipKeys.has(n.key.name)) return
    if (n.type === 'Literal' && typeof n.value === 'string' && !(parent?.type === 'Property' && key === 'key') && !(parent?.type === 'BinaryExpression' && /^[!=]==?$/.test(parent.operator)) && parent?.type !== 'SwitchCase') add(n.value)
    if (n.type === 'TemplateLiteral') add(n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? '{}' : '')).join(''))
    for (const k of Object.keys(n)) if (typeof n[k] === 'object') walk(n[k], n, k)
  }
  walk(ast)
}
fs.writeFileSync(out, JSON.stringify([...found].map(([s, f]) => [f, s])))
const by = {}
for (const [s, f] of found) { const g = f.startsWith('data/') ? 'data' : f.startsWith('views/') ? 'views' : f.startsWith('gfx/') ? 'gfx' : 'core'; by[g] ??= { n: 0, chars: 0 }; by[g].n++; by[g].chars += s.length }
console.log('files', files.length, 'failed', failed, 'strings', found.size, by)
