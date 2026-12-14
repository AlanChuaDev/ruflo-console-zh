// Keeps the strings a person can see. Run: node filter.cjs <all.json> <shown.json>
const fs = require('fs')
const [inp, out] = process.argv.slice(2)
const all = JSON.parse(fs.readFileSync(inp, 'utf8'))
const shown = all.filter(([f, s]) => {
  if (f.startsWith('gfx/')) return false
  if (/^-{1,2}[a-z]|=>|\bfunction\b|^\\|\[\^|\(\?|;\s*$|^\{\}$|^https?:\/\/\S+$|^npx |^claude |^git /.test(s)) return false
  if (s.replace(/\{\}/g, '').replace(/[^A-Za-z]/g, '').length < 2) return false
  if (!/\s/.test(s) && !/^[A-Z][A-Za-z-]+[.?!:…]?$/.test(s) && !(f.startsWith('views/') && /^[a-z]{3,}$/.test(s))) return false
  if (s.length > 400) return false
  return true
})
fs.writeFileSync(out, JSON.stringify(shown))
const by = {}
for (const [f, s] of shown) { const g = f.startsWith('data/') ? 'data' : f.startsWith('views/') ? 'views' : 'core'; by[g] ??= { n: 0, chars: 0 }; by[g].n++; by[g].chars += s.length }
console.log(shown.length, by)
