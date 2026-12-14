// Prints untranslated strings for one batch. Run: node page.cjs <group> <start> <count>
const [group, start, count] = process.argv.slice(2)
const all = require('./shown.json').map(([f, s], i) => [i, f, s]).filter(([, f]) => (f.startsWith('views/') ? 'views' : f.startsWith('data/') ? 'data' : 'core') === group)
let file = ''
for (const [i, f, s] of all.slice(+start, +start + +count)) { if (f !== file) console.log('## ' + (file = f)); console.log(i + ' ' + JSON.stringify(s).slice(1, -1)) }
console.log('-- ' + all.length + ' in ' + group)
