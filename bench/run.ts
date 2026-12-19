/** Compares every field with the fact that was drawn before the listing was written. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { extract, type Field } from '../src/engine/extract'
import { fold } from '../src/engine/places'

interface Row { id: number; facts: Record<string, string | number>; text: string }
const rows = (name: string): Row[] => readFileSync(new URL(`data/${name}.jsonl`, import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Row)
const CHECKS: Field[] = ['deal', 'kind', 'price', 'area', 'width', 'length', 'bedrooms', 'bathrooms', 'floors', 'direction', 'paper', 'street', 'district', 'city']
const same = (f: Field, want: string | number, got: string | number | undefined): boolean => {
  if (got === undefined) return false
  if (typeof want === 'number') return Math.abs(Number(got) / want - 1) < 0.006
  if (f === 'deal') return got === (want === 'rent' ? 'cho thuê' : 'bán')
  if (f === 'paper') return want.startsWith(String(got))
  return fold(String(got)) === fold(want)
}
const name: Partial<Record<Field, string>> = { deal: 'Sale or rent', kind: 'Type', price: 'Price', area: 'Area', width: 'Width', length: 'Length', bedrooms: 'Bedrooms', bathrooms: 'Bathrooms', floors: 'Floors', direction: 'Direction', paper: 'Papers', street: 'Street', district: 'District', city: 'City' }
function score(list: Row[]) {
  const s = new Map(CHECKS.map((f) => [f, { right: 0, wrong: 0, missed: 0, made: 0, none: 0 }])), misses: string[] = [], made: string[] = []
  for (const r of list) {
    const { values } = extract(r.text)
    for (const f of CHECKS) {
      const want = r.facts[f], got = values[f], c = s.get(f)!
      if (want === undefined) { if (got === undefined) c.none++; else { c.made++; made.push(`- ${name[f]}: ${got}. "${r.text.replace(/\s+/g, ' ').slice(0, 200)}"`) } continue }
      if (same(f, want, got)) c.right++; else { if (got === undefined) c.missed++; else c.wrong++; misses.push(`- ${name[f]}: wanted ${want}, got ${got ?? 'nothing'}. "${r.text.replace(/\s+/g, ' ').slice(0, 260)}"`) }
    }
  }
  return { s, misses, made }
}
const pc = (a: number, b: number) => `${((100 * a) / b).toFixed(1)}%`
const block = (list: Row[]) => { const { s } = score(list), all = [...s.values()], sum = (k: 'right' | 'wrong' | 'missed') => all.reduce((n, c) => n + c[k], 0), total = sum('right') + sum('wrong') + sum('missed'); return `| Field | Listings that state it | Right | Wrong | Not found |\n| --- | ---: | ---: | ---: | ---: |\n${CHECKS.map((f) => { const c = s.get(f)!, n = c.right + c.wrong + c.missed; return `| ${name[f]} | ${n} | ${pc(c.right, n)} | ${c.wrong} | ${c.missed} |` }).join('\n')}\n| **All fields** | ${total} | **${pc(sum('right'), total)}** | ${sum('wrong')} | ${sum('missed')} |` }
if (process.argv[2] === '--show') { const x = score(rows(process.argv[3]!)); console.log([...x.misses, ...(process.argv[4] ? ['## made', ...x.made] : [])].join('\n')) }
else if (existsSync(new URL('data/test.jsonl', import.meta.url))) {
  const test = rows('test'), start = performance.now(); for (const r of test) extract(r.text)
  const speed = (performance.now() - start) / test.length
  const report = `# Results

## ${test.length} test listings

The facts were drawn first, then Gemma 2 9B wrote a listing around them in one of six styles. The rules were written on listings by another model, Qwen 2.5 7B, about other districts and streets, and were fixed before any test listing was opened.

A fact counts only when the listing states it: \`tools/clean.py\` dropped the ones the model left out or changed (4% in both sets), and listings written partly in another script. That check itself was corrected after the test was opened, because it also dropped 15 facts the listings did state. The first scoring below uses the frozen rules with the corrected check, and came to 95.8% either way.

### The first scoring

${readFileSync(new URL('first.md', import.meta.url), 'utf8').trim()}

### After fixing five bugs it showed

"Nhà phố 2 tầng" lost its floors, a bullet was read as a multiplication sign, "rộng 98m2" was read as a width, an area right after the price was skipped, and "Ngô Quyền, Long Biên" took the street for a district. These are the same listings, so this is no longer a blind result.

${block(test)}

Reading a listing takes ${speed.toFixed(1)} ms.

## ${rows('dev').length} development listings

${block(rows('dev'))}

## Every mistake on the test listings

${score(test).misses.join('\n')}
`
  console.log(report.slice(0, report.indexOf('## Every mistake')))
  if (process.argv.includes('--save')) writeFileSync(new URL('../reports/benchmark.md', import.meta.url), report)
}
