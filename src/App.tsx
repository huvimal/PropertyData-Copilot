import { useEffect, useMemo, useRef, useState } from 'react'
import { extract, FIELDS, type Field, type Listing } from './engine/extract'
import { review, split, type Checked } from './engine/review'
import { texts, type Lang, type T } from './i18n'
import sample from '../public/sample.txt?raw'
import { parseTable, save } from './table'

interface Item extends Listing { id: number; text: string }
type Sort = 'order' | 'price' | 'per' | 'area'
let next = 1
const make = (text: string): Item => ({ id: next++, text: text.normalize('NFC'), ...extract(text) })
const firstLang = (): Lang => ((new URLSearchParams(location.search).get('lang') ?? navigator.language).startsWith('en') ? 'en' : 'vi')
const NUMBERS = new Set<Field>(['price', 'area', 'width', 'length', 'bedrooms', 'bathrooms', 'floors']), COLUMNS: Field[] = ['kind', 'price', 'area', 'bedrooms', 'district', 'street']
const ENGLISH: Record<string, string> = { 'bán': 'for sale', 'cho thuê': 'for rent', 'căn hộ': 'apartment', 'nhà phố': 'house', 'đất': 'land', 'phòng trọ': 'room', 'mặt bằng': 'shop space', 'biệt thự': 'villa', 'kho xưởng': 'warehouse' }

export default function App() {
  const [lang, setLang] = useState(firstLang), t = texts[lang], say = (v: string | number | undefined) => (v === undefined ? '' : lang === 'en' ? (ENGLISH[v] ?? String(v)) : String(v))
  const [items, setItems] = useState<Item[]>(() => split(sample).map(make)), [pick, setPick] = useState<number | null>(() => items[0]?.id ?? null), [sort, setSort] = useState<Sort>('order'), [draft, setDraft] = useState<string | null>(null), [problem, setProblem] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { document.documentElement.lang = lang; document.title = `PropertyData: ${t.title}` }, [lang, t])
  const checked = useMemo(() => review(items), [items]), rows = useMemo(() => { const value = (i: number): number => (sort === 'per' ? checked[i]!.perMetre : Number(items[i]!.values[sort as 'price' | 'area'])) || Infinity, ids = items.map((_, i) => i); return sort === 'order' ? ids : ids.sort((a, b) => value(a) - value(b) || a - b) }, [items, checked, sort])
  const put = (texts: string[], replace: boolean) => { const made = texts.map(make); setItems((old) => (replace ? made : [...old, ...made])); if (made[0]) setPick(made[0].id) }
  const open = async (file?: File) => {
    if (!file) return
    try {
      if (file.size > 20e6) throw new Error()
      const text = await file.text()
      if (/\.(?:csv|tsv|json|jsonl)$/i.test(file.name)) { const b = parseTable(text, file.name), at = b.columns.map((_, i) => b.rows.reduce((n, r) => n + r[i]!.length, 0)).reduce((best, n, i, a) => (n > a[best]! ? i : best), 0); put(b.rows.map((r) => r[at]!).filter((x) => x.trim()), true) }
      else { const list = split(text); if (!list.length || text.slice(0, 2000).includes('\0')) throw new Error(); put(list, true) }
      setProblem(false)
    } catch { setProblem(true) }
  }
  const edit = (id: number, f: Field, raw: string) => setItems((old) => old.map((x) => { if (x.id !== id) return x; const values = { ...x.values }, spans = { ...x.spans }; delete spans[f]; const v = NUMBERS.has(f) ? Number(raw) : raw; if (raw === '' || (typeof v === 'number' && !(v > 0))) delete values[f]; else values[f] = v; return { ...x, values, spans } }))
  const at = items.findIndex((x) => x.id === pick), item = items[at]
  const csv = () => save('listings.csv', [[...FIELDS, 'price_per_m2', 'check', 'text'], ...rows.map((i) => { const x = items[i]!, c = checked[i]!; return [...FIELDS.map((f) => x.values[f] ?? ''), c.perMetre ? Math.round(c.perMetre) : '', c.notes.map((n) => (n === 'twin' ? t.twin(String(c.twin + 1)) : t.note[n])).join('; '), x.text] })])

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void open(e.dataTransfer.files[0]) }}>
      <header>
        <div className="bar"><strong>PropertyData</strong><button className="link" lang={t.switchTo} onClick={() => setLang(t.switchTo)}>{t.switch}</button></div>
        <h1>{t.title}</h1><p className="lead">{t.lead}</p>
        <div className="acts"><button className="solid" onClick={() => setDraft(draft === null ? '' : null)}>{t.paste}</button><button onClick={() => input.current!.click()}>{t.open}</button>{items.length ? <button className="link" onClick={() => { setItems([]); setPick(null) }}>{t.clear}</button> : <button className="link" onClick={() => put(split(sample), true)}>{t.sample}</button>}<input ref={input} data-testid="file" type="file" hidden accept=".txt,.csv,.tsv,.json,.jsonl" onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} /></div>
        {problem && <p role="alert" className="problem">{t.problem}</p>}
        {draft !== null && <form className="paste" onSubmit={(e) => { e.preventDefault(); put(split(draft), false); setDraft(null) }}><label htmlFor="paste">{t.pasteHint}</label><textarea id="paste" lang="vi" autoFocus rows={7} value={draft} onChange={(e) => setDraft(e.target.value)} /><button className="solid" disabled={!split(draft).length}>{t.add}</button></form>}
      </header>
      {items.length > 0 ? <Street items={items} checked={checked} rows={rows} pick={pick} onPick={setPick} t={t} say={say} /> : <p className="nothing">{t.none}</p>}
      {items.length > 0 && <main>
        <section className="table">
          <div className="head"><h2>{t.count(t.n(items.length))}</h2><label>{t.sort}<select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>{(Object.keys(t.sorts) as Sort[]).map((k) => <option key={k} value={k}>{t.sorts[k]}</option>)}</select></label><button className="link" onClick={csv}>{t.save}</button></div>
          <div className="scroll"><table><thead><tr><th>#</th>{COLUMNS.map((f) => <th key={f} className={NUMBERS.has(f) ? 'num' : ''}>{t.field[f]}</th>)}<th className="num">{t.per}</th><th>{t.notes}</th></tr></thead>
            <tbody>{rows.slice(0, 500).map((i) => { const { id, values: v } = items[i]!, c = checked[i]!, month = v.deal === 'cho thuê' ? t.month : ''; return <tr key={id} className={id === pick ? 'on' : ''} onClick={() => setPick(id)}>
              <td><button aria-pressed={id === pick} onClick={() => setPick(id)}>{i + 1}</button></td><td>{say(v.kind)}</td><td className="num">{v.price ? `${t.money(Number(v.price))}${month}` : ''}</td><td className="num">{v.area && t.n(Number(v.area))}</td><td className="num">{v.bedrooms}</td><td>{v.district ?? v.city}</td><td>{v.street}</td><td className="num">{c.perMetre ? t.money(c.perMetre) : ''}</td>
              <td className="notes">{c.notes.map((n) => <span key={n}>{n === 'twin' ? t.twin(t.n(c.twin + 1)) : t.note[n]}</span>)}</td></tr> })}</tbody></table></div>
        </section>
        {item && <aside key={item.id}>
          <h2>{t.source} {t.n(at + 1)}</h2><Marked item={item} t={t} /><p className="quiet">{t.sourceHint}</p>
          <div className="fields">{FIELDS.map((f) => <label key={f}>{t.field[f]}<input lang="vi" inputMode={NUMBERS.has(f) ? 'decimal' : undefined} type={NUMBERS.has(f) ? 'number' : 'text'} step="any" min="0" value={item.values[f] ?? ''} onChange={(e) => edit(item.id, f, e.target.value)} /></label>)}</div>
          <button className="link" onClick={() => { setItems(items.filter((x) => x !== item)); setPick(items.find((x) => x !== item)?.id ?? null) }}>{t.remove}</button>
        </aside>}
      </main>}
      <footer><p>{t.limits} {t.private}</p><a href="https://github.com/huvimal/PropertyData-Copilot">{t.code}</a></footer>
    </div>
  )
}

/** The listing as written, with the words that were read marked. */
function Marked({ item, t }: { item: Item; t: T }) {
  const spans = (Object.entries(item.spans) as [Field, [number, number]][]).filter(([, [a, b]]) => b > a).sort((x, y) => x[1][0] - y[1][0] || y[1][1] - x[1][1]), out: (string | { f: Field; text: string })[] = []
  let from = 0
  for (const [f, [a, b]] of spans) { if (a < from) continue; out.push(item.text.slice(from, a), { f, text: item.text.slice(a, b) }); from = b }
  out.push(item.text.slice(from))
  return <p className="raw" lang="vi">{out.map((x, i) => (typeof x === 'string' ? x : <mark key={i} title={t.field[x.f]}>{x.text}</mark>))}</p>
}

/** One house a listing: height for the price of a square metre, width for the area, windows for the bedrooms. */
function Street({ items, checked, rows, pick, onPick, t, say }: { items: Item[]; checked: Checked[]; rows: number[]; pick: number | null; onPick: (id: number) => void; t: T; say: (v: string | number | undefined) => string }) {
  const most = (rent: boolean) => Math.max(1, ...items.map((x, i) => ((x.values.deal === 'cho thuê') === rent ? (checked[i]!.perMetre ?? 0) : 0))), top = { sale: most(false), rent: most(true) }, on = useRef<HTMLButtonElement>(null)
  useEffect(() => { const b = on.current, box = b?.parentElement; if (b && box) box.scrollTo({ left: b.offsetLeft - box.clientWidth / 2 }) }, [pick])
  return (
    <section className="street" aria-label={t.street}>
      <div className="row">{rows.slice(0, 150).map((i) => {
        const x = items[i]!, rent = x.values.deal === 'cho thuê', per = checked[i]!.perMetre, land = x.values.kind === 'đất', tall = per ? 46 + 120 * Math.sqrt(per / (rent ? top.rent : top.sale)) : 34, wide = Math.min(120, 40 + 5 * Math.sqrt(Number(x.values.area) || 20)), windows = Math.min(8, Number(x.values.bedrooms) || 0)
        return <button key={x.id} ref={x.id === pick ? on : null} aria-pressed={x.id === pick} className={`house${rent ? ' rent' : ''}${land ? ' land' : ''}`} style={{ width: wide }} onClick={() => onPick(x.id)} title={[say(x.values.kind), x.values.price && t.money(Number(x.values.price)), x.values.district].filter(Boolean).join(', ')}>
          <span className="tag">{i + 1}</span>{!land && <span className="roof" />}<span className="wall" style={{ height: land ? tall * 0.35 : tall }}>{Array.from({ length: windows }, (_, n) => <i key={n} />)}</span></button>
      })}</div>
      <p className="key"><span className="sale">{t.sale}</span><span className="lease">{t.rent}</span><em>{t.streetHint}</em></p>
    </section>
  )
}
