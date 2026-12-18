import { CITIES, DISTRICTS, fold } from './places'

export const FIELDS = ['deal', 'kind', 'price', 'area', 'width', 'length', 'bedrooms', 'bathrooms', 'floors', 'direction', 'paper', 'street', 'district', 'city'] as const
export type Field = (typeof FIELDS)[number]
export type Span = [start: number, end: number]
/** What a listing says, and where it says it. */
export interface Listing { values: Partial<Record<Field, string | number>>; spans: Partial<Record<Field, Span>> }

const A = '(?<![a-z0-9])', Z = '(?![a-z0-9])', N = '\\d+(?:[.,]\\d+)?'
const WORDS: Record<string, number> = { mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 }
const COUNT = `(?<![\\d][.,]?)(\\d{1,2}(?![.,]?\\d|\\s*(?:tr(?:ieu)?|ty|m2|mt2)(?![a-z]))|${Object.keys(WORDS).join('|')})`
const num = (s: string) => Number(s.replace(',', '.'))
const count = (s: string) => WORDS[s] ?? Number(s)
type Found = { value: number; span: Span } | null

/** "3 tỷ 2" is 3.2 billion, "3 tỷ 250" is 3.25 and "7tr5" is 7.5 million. */
function tail(whole: string, rest: string | undefined, unit: number): number {
  const v = num(whole) * unit
  return rest && !/[.,]/.test(whole) ? v + (Number(rest) / 10 ** rest.length) * unit : v
}
const NOT_PRICE = /(?:coc|phi(?: quan ly)?|dien|nuoc|thu nhap|doanh thu|dong tien|vay|tra gop|tra truoc|bot|giam|loc|hoa hong|thue lai|cho thue|dang thue|dau tu|tra hang thang)[^.;\n\d]{0,18}$/

function price(t: string, rent: boolean): { total: Found; perMetre: Found } {
  const list: { value: number; span: Span; per: boolean; score: number }[] = []
  const add = (m: RegExpMatchArray, value: number) => {
    const start = m.index!, end = start + m[0].length, before = t.slice(Math.max(0, start - 34), start), after = t.slice(end, end + 14), per = /^\s*(?:\/|tren|moi|mot)?\s*(?:m2|m²|met vuong|m vuong)/.test(after)
    let score = /(?:gia|chi|can ban|ban nhanh|thue)[^.\n\d]{0,16}$/.test(before) ? 3 : 0
    if (NOT_PRICE.test(before) && !/gia(?: cho)? thue[^.;\n\d]{0,12}$/.test(before)) score -= 5
    if (/^\s*(?:\/|mot |moi |1 )?\s*(?:thang|th\b|month)/.test(after)) score += rent ? 3 : -6
    if (rent ? value >= 3e5 && value < 1e9 : value >= 5e7) score += 2
    list.push({ value: Math.round(value), span: [start, end], per, score })
  }
  for (const m of t.matchAll(new RegExp(`${A}(${N})\\s*(?:ty|ti)${Z}(?:\\s*(\\d{1,3})\\s*(?:trieu|tr|cu)${Z}|\\s*(\\d{1,3})(?![\\d.,]*\\s*(?:m|x|pn|wc|phong|tang|lau|%)))?`, 'g'))) add(m, m[2] ? num(m[1]!) * 1e9 + Number(m[2]) * 1e6 : tail(m[1]!, m[3], 1e9))
  if (!rent) for (const m of t.matchAll(new RegExp(`${A}(\\d{1,3}[.,]\\d{1,3})\\s*t${Z}`, 'g'))) add(m, num(m[1]!) * 1e9)
  for (const m of t.matchAll(new RegExp(`${A}(\\d+)(?:ty|ti)(\\d{1,3})${Z}`, 'g'))) add(m, tail(m[1]!, m[2], 1e9))
  for (const m of t.matchAll(new RegExp(`${A}(${N})\\s*(?:trieu|tr|cu)(?:(\\d{1,3})${Z}|${Z}(?:\\s*(\\d{3})\\s*(?:nghin|ngan|k)?${Z})?)`, 'g'))) if (!/(?:ty|ti)\s*$/.test(t.slice(0, m.index))) add(m, tail(m[1]!, m[2] ?? m[3], 1e6))
  for (const m of t.matchAll(new RegExp(`${A}(\\d{1,3}(?:[.,]\\d{3}){2,3})(?:\\s*(?:vnd|dong|d))?${Z}`, 'g'))) add(m, Number(m[1]!.replace(/[.,]/g, '')))
  const best = (per: boolean) => list.filter((x) => x.per === per && x.score > -2).sort((a, b) => b.score - a.score || a.span[0] - b.span[0])[0] ?? null
  return { total: best(false), perMetre: best(true) }
}

function first(t: string, patterns: string[], read: (m: RegExpExecArray) => number = (m) => count(m[1]!), bad?: RegExp): Found {
  for (const p of patterns) for (const m of t.matchAll(new RegExp(p, 'g'))) {
    if (bad?.test(t.slice(Math.max(0, m.index - 22), m.index))) continue
    const value = read(m as RegExpExecArray)
    if (Number.isFinite(value) && value > 0) return { value, span: [m.index, m.index + m[0].length] }
  }
  return null
}
/** "4m5" is 4.5 metres. */
const metres = (whole: string, rest?: string) => (rest ? num(`${whole}.${rest}`) : num(whole))
const M = `(${N})\\s*(?:m(?:et(?:re)?)?(\\d{1,2})?(?![0-9a-wyz]))?(?:\\s*(?:ngang|rong|dai))?`

const KINDS: [pattern: string, kind: string][] = [['phong tro|nha tro(?! )|o ghep|ky tuc xa', 'phòng trọ'], ['biet thu|villa', 'biệt thự'], ['mat bang|kiot|shophouse|cua hang(?= cho thue)', 'mặt bằng'], ['can ho|chung cu|ccmn|apartment|studio|penthouse|officetel', 'căn hộ'], ['nha xuong|kho xuong|xuong', 'kho xưởng'], ['nha pho|nha rieng|nha mat tien|nha mat pho|nha hem|nha nguyen can|nha cap 4|nha lau|nha dep|can nha|ngoi nha|ban nha|thue nha|nha', 'nhà phố'], ['lo dat|dat nen|dat tho cu|dat ban|ban dat|thue dat|manh dat|mieng dat|nen dat|dat', 'đất']]
const PAPERS: [pattern: string, paper: string][] = [['(?:dang |chua |cho )+(?:cho |co |ra |lam )*so|cho (?:cap |ra )?so', 'đang chờ sổ'], ['hop dong mua ban|hdmb', 'hợp đồng mua bán'], ['so hong|shr|shcc|shc', 'sổ hồng'], ['so do|sdcc', 'sổ đỏ'], ['so rieng|co so|so san|chinh chu', 'có sổ']]
const DIRECTIONS: [pattern: string, name: string][] = [['dong[ -]*nam|dn', 'Đông Nam'], ['dong[ -]*bac|db', 'Đông Bắc'], ['tay[ -]*nam|tn', 'Tây Nam'], ['tay[ -]*bac|tb', 'Tây Bắc'], ['dong', 'Đông'], ['tay', 'Tây'], ['nam', 'Nam'], ['bac', 'Bắc']]

export function extract(raw: string): Listing {
  const text = raw.normalize('NFC'), t = fold(text), out: Listing = { values: {}, spans: {} }
  const set = (f: Field, value: string | number, span: Span) => { out.values[f] = value; out.spans[f] = span }
  const put = (f: Field, found: Found) => { if (found) set(f, found.value, found.span) }
  const look = (f: Field, list: [string, string][], around = (p: string) => `${A}(?:${p})${Z}`) => { for (const [p, v] of list) { const m = new RegExp(around(p)).exec(t); if (m) { set(f, v, [m.index, m.index + m[0].length]); return } } }

  // "Bạn", "bàn" and "ban công" look like "bán" once the accents are gone.
  const word = (pattern: RegExp, not: RegExp) => [...t.matchAll(pattern)].find((m) => !not.test(text.slice(m.index, m.index + m[0].length + 5).toLowerCase())) ?? null
  const rent = word(/(?<![a-z])(?:cho thue|can thue|thue nguyen can|thue)(?![a-z])/g, /^(?:thuế|hợp)/), sale = word(/(?<![a-z])(?:can ban|rao ban|ban)(?![a-z])/g, /^(?:bạn|bàn|bản|ban công|ban cong|ban quản|cần bạn)/)
  const monthly = /(?:\/|mot |moi |1 )\s*(?:thang|th)(?![a-z])/.test(t), billions = /\d\s*(?:ty|ti)(?![a-z])/.test(t), isRent = rent && sale ? !billions && (monthly || rent.index < sale.index) : !!rent || (!sale && monthly), deal = isRent ? rent : sale
  if (deal || monthly) set('deal', isRent ? 'cho thuê' : 'bán', deal ? [deal.index, deal.index + deal[0].length] : [0, 0])

  // The kind named first usually is the thing for sale. "Nhà" and "đất" are weak: they also appear in "nhà vệ sinh" and "mặt đất".
  const strong = KINDS.slice(0, 5).flatMap(([p, v]) => { const m = new RegExp(`${A}(?:${p})${Z}`).exec(t); return m ? [{ v, at: m.index, end: m.index + m[0].length }] : [] }).sort((a, b) => a.at - b.at)[0]
  const weak = KINDS.slice(5).flatMap(([p, v]) => { const m = new RegExp(`${A}(?:${p})${Z}(?! (?:ve sinh|hang|truong|nuoc|tre|bep|xe|nuoc))`).exec(t); return m ? [{ v, at: m.index, end: m.index + m[0].length }] : [] }).sort((a, b) => a.at - b.at)[0]
  const kind = strong && weak ? (strong.at <= weak.at + 60 ? strong : weak) : (strong ?? weak)
  if (kind) set('kind', kind.v, [kind.at, kind.end])

  const size = new RegExp(`${A}(?:(?:dt|dien tich|kt|kich thuoc|ngang|rong)[ :.]*)*${M}\\s*(?:[x×]|\\*(?=\\d)|(?:,|va)?\\s*(?:dai|sau)[ :]*|va(?=\\s*\\d))\\s*${M}`).exec(t)
  if (size) {
    const w = metres(size[1]!, size[2]), l = metres(size[3]!, size[4])
    if (w >= 1.5 && l >= 2 && w < 200 && l < 500) { set('width', Math.min(w, l), [size.index, size.index + size[0].length]); set('length', Math.max(w, l), [size.index, size.index + size[0].length]) }
  } else {
    put('width', first(t, [`${A}(?:ngang|mat tien|rong|chieu ngang|chieu rong)[ :]*(?:la |khoang |hon )?(${N})\\s*m(?:et(?:re)?)?(\\d{1,2})?${Z}`], (m) => (m[2] === '2' && num(m[1]!) >= 12 ? NaN : metres(m[1]!, m[2]))))
    put('length', first(t, [`${A}(?:dai|chieu dai|sau|chieu sau)[ :]*(?:la |khoang |hon )?(${N})\\s*m(?:et(?:re)?)?(\\d{1,2})?${Z}`], (m) => (m[2] === '2' && num(m[1]!) >= 12 ? NaN : metres(m[1]!, m[2]))))
  }
  const SQUARE = `(${N})\\s*(?:m2|m²|mt2|m\\^2|met(?:re)? vuong|m vuong|mv)${Z}`
  put('area', first(t, [`${A}(?:dien tich|dt|dtcn|dien tich dat)[ :.]*(?:dat |cong nhan |la |khoang |rong |tong |chi |su dung |thuc te )*${SQUARE}`, `${A}${SQUARE}`, `${A}(?:dien tich|dt)[ :.]*(${N})${Z}(?![\\d.,]*\\s*(?:m\\d*\\s*)?[x×*])`], (m) => num(m[1]!), /(?:dtsd|su dung|san|gia|\/|1)\s*[:/]?\s*$/))
  if (!out.values.area && out.values.width && out.values.length) set('area', Math.round(Number(out.values.width) * Number(out.values.length) * 10) / 10, out.spans.width!)

  const p = price(t, !!isRent)
  if (p.total) put('price', p.total); else if (p.perMetre && out.values.area) set('price', Math.round(p.perMetre.value * Number(out.values.area)), p.perMetre.span)

  // Nobody rents a home for half a billion a month: without a word for the deal, the amount tells.
  if (!out.values.deal && out.values.price) set('deal', Number(out.values.price) >= 3e8 ? 'bán' : 'cho thuê', out.spans.price!)

  const G = '[^\\S\\n]*', named = (label: string) => `${A}(?:so${G})?(?:${label})${G}:${G}${COUNT}${Z}`
  put('bedrooms', first(t, [named('phong ngu|pn'), `${A}${COUNT}${G}(?:pn|phong ngu|p\\.? ?ngu|ngu|bedrooms?|br)(?![a-z])`, `${A}(?:so )?(?:phong ngu|pn)${G}${COUNT}${Z}`]))
  put('bathrooms', first(t, [named('phong ve sinh|wc|toilet|nha ve sinh|phong tam|ve sinh'), `${COUNT}${G}(?:wc|toilets?|tolet|vs|phong (?:ve sinh|tam|wc)|nha ve sinh|nvs|ve ?sinh|phong (?:ve ?sinh|vs)|tam)(?![a-z])`, `${A}(?:so )?(?:phong ve sinh|wc|toilet|nha ve sinh|phong tam)${G}${COUNT}${Z}`]))
  put('floors', first(t, [`${A}(?:1 |mot )?tret[ ,+va]*${COUNT}\\s*(?:lau|tang)${Z}`], (m) => count(m[1]!) + 1) ?? first(t, [`${A}(?:so${G})?(?:tang|t)${G}:${G}${COUNT}${Z}`, `${A}${COUNT}${G}(?:tang|tam)${Z}`, `${A}(?:so tang|ket cau|xay)[ :]+${COUNT}(?: tang)?${Z}`, `${A}(?<!\\d[.,])([1-9])t${Z}`, ...(out.values.kind === 'căn hộ' ? [] : [`${A}tang ([1-9])(?=\\s*(?:[,.;\\n]|$))`])], undefined, /(?:^|[^a-z])(?:lau|o|thu|toa nha|gia)[ :]*$/) ?? first(t, [`${A}${COUNT}\\s*lau${Z}`]))
  look('direction', DIRECTIONS, (x) => `${A}(?:huong|h)[ :.]*(?:nha |cua |chinh |ban cong |mat tien |ve )*(?:la |ra )?(?:${x})${Z}`)
  look('paper', PAPERS)

  const inCity = (city: string) => CITIES.some((c) => c.city === city && t.search(c.pattern) >= 0)
  for (const [field, list] of [['district', DISTRICTS.map((d) => ({ ...d, value: d.district }))], ['city', CITIES.map((c) => ({ ...c, value: c.city }))]] as const) {
    const hits = list.flatMap((x) => [...t.matchAll(x.pattern)].map((m) => ({ x, at: m.index, end: m.index + m[0].length, sure: /(?:quan|huyen|thanh pho|tp|thi xa|tx|q|h)[ .]*$/.test(t.slice(Math.max(0, m.index - 11), m.index)) || /\d/.test(m[0]), street: /(?:duong|(?<!nha |khu )pho|mat tien|mt|hem)\s*$/.test(t.slice(Math.max(0, m.index - 14), m.index)) }))).filter((h) => !h.street), next = (h: { end: number }) => hits.some((o) => o.at > h.end && /^[^a-z0-9]{1,4}$/.test(t.slice(h.end, o.at)))
    // "Ngô Quyền, Long Biên, Hà Nội" holds two names of districts. The one in the stated city counts, and the first of two in a row is a street.
    if (field === 'district') hits.sort((a, b) => Number(b.sure) - Number(a.sure) || Number(inCity(b.x.city)) - Number(inCity(a.x.city)) || Number(next(a)) - Number(next(b)) || a.at - b.at)
    else hits.sort((a, b) => Number(b.sure) - Number(a.sure) || a.at - b.at)
    if (hits[0]) set(field, hits[0].x.value, [hits[0].at, hits[0].end])
  }
  if (!out.values.city && out.values.district) set('city', DISTRICTS.find((d) => d.district === out.values.district)!.city, out.spans.district!)

  const NAME = '((?:\\p{Lu}\\p{L}*|\\d{1,2}(?= Tháng))(?: (?:\\p{Lu}\\p{L}*|\\d{1,2}))*)', HOUSE = '(?:[Ss]ố )?(?:\\d+[\\w/]* )?', places = [...DISTRICTS.filter((d) => d.district === out.values.district || !out.values.district || !inCity(String(out.values.city)) || inCity(d.city)).map((d) => fold(d.district)), ...CITIES.map((c) => fold(c.city)), 'viet nam', 'trung tam', 'khu vuc']
  // First after a word for street, then after "tại" or "địa chỉ", where the name of a district may stand instead.
  for (const [rank, pattern] of [`(?:[Đđ]ường|ĐƯỜNG|(?<![Nn]hà |NHÀ |[Kk]hu )(?:[Pp]hố|PHỐ)|[Hh]ẻm|[Nn]gõ)(?: số \\d+| \\d+[\\w/]*| đường| phố| xe hơi| oto| ô tô)*[: ]+(?:tên |là )?${HOUSE}${NAME}`, `(?:[Đđ]ịa chỉ|ĐỊA CHỈ|[Đđ][/.]?[Cc]|[Vv]ị trí)[: ]+(?:tại |ở )?${HOUSE}${NAME}`, `(?:[Tt]ại|TẠI|[Ởở]|Ở)[: ]+(?:khu vực )?${HOUSE}${NAME}(?=,)`, `(?:[Mm]ặt tiền|MT|HXH)[: ]+(?:đường |Đường )?${HOUSE}${NAME}`].entries()) {
    for (const m of text.matchAll(new RegExp(`(?<!\\p{L})(?:${pattern})`, 'gu'))) {
      let name = m[1]!.replace(/^(?:(?:PN|WC|SHR|MT|HXH|DT|Q|Đường|ĐƯỜNG) )+/, '').split(' ').slice(0, 5).join(' ').replace(/(?: \d+)+$/, '').replace(/ (?:Quận|QUẬN|Q|Huyện|TP|Phường|P|Thành|Hướng|Diện|Giá|DT|Với|Gần)(?![\p{L}]).*$/u, '')
      // "Quang Trung Hà Đông" is a street followed by its district.
      for (const d of [out.values.district, out.values.city]) if (typeof d === 'string' && fold(name).indexOf(` ${fold(d)} `) > 0) name = name.slice(0, fold(name).indexOf(` ${fold(d)} `)); else if (typeof d === 'string' && fold(name).endsWith(` ${fold(d)}`)) name = name.slice(0, -d.length - 1).replace(/ \d+$/, '')
      if (name.split(' ').length < 2 || (rank > 0 && places.some((p) => fold(name).startsWith(p))) || /^(?:quan|huyen|tp|thanh pho|phuong|nha|can ho|dat|khu|chung cu|du an|kinh doanh|ngang|tron goi|trung tam|o to|xe hoi|lon|rong|ban|tai|nghi|nang dong|duong) /.test(`${fold(name)} `)) continue
      if (CITIES.some((c) => fold(c.city).endsWith(fold(name))) || new RegExp(`^(?:${DIRECTIONS.map(([d]) => d).join('|')})$`).test(fold(name))) continue
      const at = m.index + m[0].length - m[1]!.length + m[1]!.indexOf(name)
      set('street', name, [at, at + name.length])
      return out
    }
  }
  // Without a word for street: a name right before the district, then any name that starts with a family name, as most streets do.
  const END = '(?=\\s*(?:[,.;)(–-]|$)|\\n|\\s+(?:\\d|(?:quan|huyen|q|h|tp|phuong|p|co|gia|dt|dien|nha|huong|gan|ban|cho|voi|la|khu|tinh|can|chi|sdt|lh|lien)(?![a-z])))', FAMILY = '(?:nguyen|tran|le|pham|huynh|hoang|phan|vu|vo|dang|bui|do|ho|ngo|duong|ly|ha|dinh|truong|(?<!o )to|cao|lam|mai|phung|ton|luong|trinh|doan|dao|chu|thai|luu|quach|kim|bach|tang)'
  const good = (name: string) => !places.some((p) => name.startsWith(p) || p.endsWith(name)) && !/(?:^| )(?:ban|thue|nha|can ho|dat|dien tich|gia|huong|quan|huyen|tp|phuong|pn|wc|shr|mt|hxh|phong|tang|so|khu|ngay|dep|lien he|gan|tai|cap|chi|ho|du|cua|vao|noi|chinh chu|rong|o to|oto|xe|truoc|lon|de)(?: |$)/.test(name)
  for (const [cased, pattern] of [[true, `${A}([a-z]+(?: [a-z]+){1,3})\\s*[,-]\\s*(?:(?:quan|huyen|q|h|tp|thanh pho|thi xa|tx)[ .]*)?(?:${DISTRICTS.map((d) => fold(d.district).replace(/^quan (\\d+)$/, '(?:quan |q[ .]*)$1')).join('|')})${Z}`], [false, `${A}duong(?: so \\d+)?[ :]+([a-z]+(?: [a-z]+){1,3}?)${END}`], [false, `${A}(?:duong|dia chi|vi tri|adr|tai|o)[ :]+(?:tai |o |tren |duong |\\d+[\\w/]* )*(${FAMILY}(?: [a-z]+){1,3}?)${END}`], [true, `${A}(${FAMILY}(?: [a-z]+){1,3}?)${END}`]] as const) {
    for (const m of t.matchAll(new RegExp(pattern, 'g'))) {
      let at = m.index + m[0].indexOf(m[1]!), name = text.slice(at, at + m[1]!.length)
      if (cased) { const tidy = /(?:\p{Lu}\p{L}*(?: |$)){2,4}$/u.exec(name); if (!tidy) continue; at += tidy.index; name = tidy[0] }
      if (!good(fold(name)) || /(?:^|[^a-z])(?:lh|lien he|gap|anh|chi|mr|ms|mrs|co|chu|ong|ba|em|a|c)[ :.]*$/.test(t.slice(Math.max(0, at - 10), at))) continue
      set('street', name, [at, at + name.length])
      return out
    }
  }
  return out
}
