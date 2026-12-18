import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { extract } from '../src/engine/extract'
import { fold } from '../src/engine/places'
import { review, split } from '../src/engine/review'

const v = (text: string) => extract(text).values
test('folding keeps every letter in its place', () => { const s = 'Đường Nguyễn Thị Thập 😀 4m²'; expect(fold(s)).toHaveLength(s.length); expect(fold(s)).toContain('duong nguyen thi thap') })
test.each([['Bán nhà 3 tỷ 2', 3.2e9], ['bán nhà 3ty250', 3.25e9], ['Bán nhà giá 2,85 tỷ', 2.85e9], ['Bán 1 tỷ 350 triệu', 1.35e9], ['Bán 950 triệu', 9.5e8], ['Cho thuê 7tr5/tháng', 7.5e6], ['cho thuê 12.5 triệu/th', 1.25e7], ['Bán giá 3.200.000.000 đ', 3.2e9], ['Bán đất 100m2 giá 25tr/m2', 2.5e9],
  ['Cho thuê 15 triệu/tháng, cọc 30 triệu', 1.5e7], ['Cho thuê, phí quản lý 900k, cọc 20 triệu, giá 9tr', 9e6], ['Bán nhà 8 tỷ, đang cho thuê 45 triệu/tháng', 8e9], ['Bán nhà 5 tỷ 3PN', 5e9]])('price: %s', (text, want) => expect(v(text).price).toBe(want))
test.each([['DT 4x15m', 4, 15, 60], ['4,2m x 15m', 4.2, 15, 63], ['4m5x20', 4.5, 20, 90], ['ngang 5m dài 18m5', 5, 18.5, 92.5], ['DT 60m2 (4x15)', 4, 15, 60]])('size: %s', (text, w, l, a) => expect(v(`Bán đất ${text}`)).toMatchObject({ width: w, length: l, area: a }))
test('usable floor area is not the area of the land', () => expect(v('Bán nhà DTSD 180m2, DT đất 60m2').area).toBe(60))
test.each([['3PN 2WC', 3, 2], ['2pn2wc', 2, 2], ['hai phòng ngủ, 1 toilet', 2, 1], ['Phòng ngủ: 4, WC: 3', 4, 3]])('rooms: %s', (text, b, w) => expect(v(`Bán nhà ${text}`)).toMatchObject({ bedrooms: b, bathrooms: w }))
test.each([['1 trệt 2 lầu', 3], ['nhà 4 tầng', 4], ['trệt 3 lầu', 4], ['căn hộ lầu 5', undefined], ['căn hộ tầng 12', undefined]])('floors: %s', (text, want) => expect(v(`Bán ${text}`).floors).toBe(want))
test('abbreviations, direction, papers and place', () => { expect(v('BÁN NHÀ HXH, hướng ĐN, SHR, Q.7')).toMatchObject({ direction: 'Đông Nam', paper: 'sổ hồng', district: 'Quận 7', city: 'TP. Hồ Chí Minh' }); expect(v('Bán nhà Q12')).toMatchObject({ district: 'Quận 12' }); expect(v('bán đất đang chờ sổ hồng').paper).toBe('đang chờ sổ') })
test('a street without the word for street', () => { expect(v('Bán nhà Nơ Trang Long, Bình Thạnh, 60m2').street).toBe('Nơ Trang Long'); expect(v('ban nha tai nguyen thi thap quan 7').street).toBe('nguyen thi thap') })
test('bullets are not a multiplication sign', () => expect(v('* Diện tích: 150m2 * 4 phòng ngủ * 2 tầng').width).toBeUndefined())
test('"rộng 98m2" is an area, "ngang 4m2" is a width', () => { expect(v('Bán căn hộ rộng 98m2')).toMatchObject({ area: 98 }); expect(v('Bán căn hộ rộng 98m2').width).toBeUndefined(); expect(v('Bán nhà ngang 4m2 dài 15m').width).toBe(4.2) })
test('an area right after the price', () => expect(v('Bán căn hộ 1,35 tỷ 98m2 hướng Bắc')).toMatchObject({ area: 98, price: 1_350_000_000 }))
test('floors after "nhà phố"', () => expect(v('Nhà phố 2 tầng đường Cộng Hòa, Tân Bình').floors).toBe(2))
test('of two districts, the one in the stated city counts', () => expect(v('Cho thuê căn hộ Ngô Quyền, Long Biên, Hà Nội')).toMatchObject({ street: 'Ngô Quyền', district: 'Long Biên' }))
test('a car and a contact are not streets', () => { expect(v('Bán đất Dĩ An, đường ô tô vào tận nơi').street).toBeUndefined(); expect(v('Bán đất Quận 7, 64m2. Liên hệ Nguyễn Văn Bình, 0909').street).toBeUndefined() })
test('a street named like a district is not the district', () => expect(v('Bán nhà đường Ngô Quyền, Sơn Trà, Đà Nẵng')).toMatchObject({ street: 'Ngô Quyền', district: 'Sơn Trà' }))
test('without accents and with decomposed accents', () => { expect(v('ban nha quan 7 gia 5 ty 3pn')).toMatchObject({ deal: 'bán', district: 'Quận 7', price: 5e9, bedrooms: 3 }); expect(v('Bán nhà Gò Vấp giá 5 tỷ'.normalize('NFD'))).toMatchObject({ district: 'Gò Vấp', price: 5e9 }) })
test('marks point at the words that were read', () => { const text = 'Bán nhà Gò Vấp giá 5 tỷ 750, 3PN', x = extract(text), at = (f: 'price' | 'district' | 'bedrooms') => text.slice(...x.spans[f]!); expect([at('price'), at('district'), at('bedrooms')]).toEqual(['5 tỷ 750', 'Gò Vấp', '3PN']) })
test('nothing in, nothing out', () => { expect(v('')).toEqual({}); expect(v('Chào buổi sáng!')).toEqual({}) })
describe('review', () => {
  const list = split(readFileSync('public/sample.txt', 'utf8')).map((text) => ({ text, values: v(text) })), r = review(list)
  test('the sample holds twelve listings, one of them twice', () => { expect(list).toHaveLength(12); expect(r.map((x) => x.twin).filter((x) => x >= 0)).toEqual([0]); expect(r[6]!.notes).toEqual(['twin']) })
  test('a price far from its neighbours, and what is missing', () => { const many = [5, 5.2, 4.9, 5.1, 5.3, 0.5].map((p, i) => ({ text: `n${i}`, values: { deal: 'bán', kind: 'nhà phố', city: 'Hà Nội', area: 50, price: p * 1e9, bedrooms: i + 1 } })); expect(review(many)[5]!.notes).toEqual(['cheap']); expect(review([{ text: 'x', values: {} }])[0]!.notes).toEqual(['noPrice', 'noArea']) })
  test('listings are told apart', () => { expect(split('Tin thứ nhất dài\n---\nTin thứ hai dài\n\n\nTin thứ ba dài\n\nvẫn tin ba')).toHaveLength(3); expect(split('  ')).toEqual([]) })
})
