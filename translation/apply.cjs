// Installs the Chinese layer into a copy of ruflo-console. Run: node apply.cjs <pluginDir> [<pluginDir> ...]
// Safe to run again. Run it after a plugin update, which puts the English files back.
const fs = require('fs'), path = require('path')
const here = __dirname

// English → Chinese pairs: tr/*.tsv rows are "<index into shown.json>\t<Chinese>", extra.tsv rows are "<English>\t<Chinese>".
const shown = JSON.parse(fs.readFileSync(path.join(here, 'shown.json'), 'utf8'))
const rows = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.includes('\t')).map(l => [l.slice(0, l.indexOf('\t')), l.slice(l.indexOf('\t') + 1)])
const dict = new Map()
for (const f of fs.readdirSync(path.join(here, 'tr')).sort()) {
  for (const [i, zh] of rows(path.join(here, 'tr', f))) {
    const entry = shown[Number(i)]
    if (!entry) throw new Error(`${f}: no string number ${i}`)
    const holes = s => (s.match(/\{\d?\}/g) ?? []).length
    if (holes(zh) > holes(entry[1])) throw new Error(`${f}: ${i} has more {} than the English`)
    dict.set(entry[1], zh)
  }
}
for (const [en, zh] of rows(path.join(here, 'extra.tsv'))) dict.set(en, zh)

const pairs = [...dict]
const SIZE = 400
const parts = Math.ceil(pairs.length / SIZE)

const edits = [
  ["import { hasTextWeight, withTextWeight } from './text-weight'", "import { hasTextWeight, withTextWeight } from './text-weight'\nimport { withZh, zh, zhLines } from './zh/translate'"],
  [/kitForSurface\(withTextWeight\(\$\.ui\.resolve\(e\) as unknown as Kit, textWeight\), e\.surface\)/g, 'withZh(kitForSurface(withTextWeight($.ui.resolve(e) as unknown as Kit, textWeight), e.surface))'],
  ['const table = withTextWeight($.ui.resolve(e) as unknown as Kit, textWeight)', 'const table = withZh(withTextWeight($.ui.resolve(e) as unknown as Kit, textWeight))'],
  ['show: (line, options) => $.ui.toast(line, options),', 'show: (line, options) => $.ui.toast(zh(line), options),'],
  [/return dispatch\(control, state, e\.args, async \(\) => \(await next\(e\)\) as \{ text\?: string \} \| undefined\)/g, 'return Promise.resolve(dispatch(control, state, e.args, async () => (await next(e)) as { text?: string } | undefined)).then(reply => (reply?.text === undefined ? reply : { ...reply, text: zhLines(reply.text) }))'],
]

for (const root of process.argv.slice(2)) {
  const out = path.join(root, 'hooks', 'zh')
  fs.mkdirSync(out, { recursive: true })
  for (let n = 0; n < parts; n++) {
    const body = pairs.slice(n * SIZE, (n + 1) * SIZE).map(p => `  ${JSON.stringify(p)},`).join('\n')
    fs.writeFileSync(path.join(out, `dict-${n}.ts`), `export const PART: readonly (readonly [string, string])[] = [\n${body}\n]\n`)
  }
  const names = [...Array(parts).keys()]
  fs.writeFileSync(path.join(out, 'dict.ts'), names.map(n => `import { PART as p${n} } from './dict-${n}'`).join('\n') + `\n\nexport const DICT: readonly (readonly [string, string])[] = [${names.map(n => `...p${n}`).join(', ')}]\n`)
  fs.copyFileSync(path.join(here, 'translate.ts'), path.join(out, 'translate.ts'))

  const register = path.join(root, 'hooks', 'register.ts')
  let text = fs.readFileSync(register, 'utf8')
  if (!text.includes("'./zh/translate'")) {
    for (const [from, to] of edits) {
      const before = text
      text = text.replace(from, () => to)
      if (text === before) throw new Error(`register.ts changed upstream, cannot find: ${from}`)
    }
    fs.writeFileSync(register, text)
  }
  // The plain-text pages (`/ruflo dump`, claude -p) draw with their own kit.
  const pane = path.join(root, 'hooks', 'views', 'pane.ts')
  let page = fs.readFileSync(pane, 'utf8')
  if (!page.includes("'../zh/translate'")) {
    if (!page.includes('kit: plainKit()')) throw new Error('views/pane.ts changed upstream, cannot find: kit: plainKit()')
    page = "import { withZh } from '../zh/translate'\n" + page.replace('kit: plainKit()', () => 'kit: withZh(plainKit())')
    fs.writeFileSync(pane, page)
  }
  console.log(`${root}: ${pairs.length} translations`)
}
