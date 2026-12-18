import type { Listing } from './extract'
import { fold } from './places'

export type Note = 'twin' | 'cheap' | 'dear' | 'noPrice' | 'noArea' | 'size'
export interface Checked { perMetre: number | null; notes: Note[]; /** Index of the first listing of the same property. */ twin: number }
const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2 }
const words = (t: string) => new Set(fold(t.normalize('NFC')).match(/[a-z0-9]+/g) ?? [])

/** Compares listings with each other: the same property twice, and prices far from similar ones. */
export function review(list: { text: string; values: Listing['values'] }[]): Checked[] {
  const per = list.map(({ values: v }) => (v.price && v.area ? Number(v.price) / Number(v.area) : null)), bags = list.map((l) => words(l.text)), groups = new Map<string, number[]>()
  list.forEach(({ values: v }, i) => { if (per[i]) { const k = `${v.deal} ${v.kind} ${v.city}`, g = groups.get(k); if (g) g.push(per[i]!); else groups.set(k, [per[i]!]) } })
  return list.map(({ values: v }, i) => {
    const notes: Note[] = [], twin = list.findIndex((o, j) => {
      if (j >= i) return false
      const w = o.values, same = (a: unknown, b: unknown) => a === undefined || b === undefined || a === b, close = (a: unknown, b: unknown) => !a || !b || Math.abs(Number(a) / Number(b) - 1) <= 0.03
      if (!same(v.deal, w.deal) || !same(v.kind, w.kind) || !same(v.district, w.district) || !same(v.street, w.street) || !same(v.bedrooms, w.bedrooms) || !close(v.area, w.area) || !close(v.price, w.price)) return false
      let both = 0
      for (const x of bags[i]!) if (bags[j]!.has(x)) both++
      const alike = both / (bags[i]!.size + bags[j]!.size - both || 1), facts = [v.price && w.price, v.area && w.area, v.street && w.street].filter(Boolean).length
      return alike > 0.75 || (facts === 3 && alike > 0.2)
    })
    if (twin >= 0) notes.push('twin')
    if (!v.price) notes.push('noPrice')
    if (!v.area) notes.push('noArea')
    if (v.width && v.length && v.area && Math.abs((Number(v.width) * Number(v.length)) / Number(v.area) - 1) > 0.25) notes.push('size')
    const g = groups.get(`${v.deal} ${v.kind} ${v.city}`)
    if (per[i] && g && g.length >= 5) { const m = median(g); if (per[i]! < m / 4) notes.push('cheap'); else if (per[i]! > m * 4) notes.push('dear') }
    return { perMetre: per[i]!, notes, twin }
  })
}
/** Listings in one text: apart by a line of dashes, or by two empty lines. */
export const split = (text: string): string[] => text.split(/\n\s*(?:-{3,}|={3,}|\*{3,})\s*(?:\n|$)|\n[^\S\n]*\n[^\S\n]*\n+/).map((t) => t.trim()).filter((t) => t.length > 10)
