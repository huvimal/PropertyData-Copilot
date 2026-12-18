/** Districts as people still write them in listings, with their province or city before the 2025 mergers. */
const BY_CITY: Record<string, string> = {
  'TP. Hồ Chí Minh': 'Quận 1,Quận 2,Quận 3,Quận 4,Quận 5,Quận 6,Quận 7,Quận 8,Quận 9,Quận 10,Quận 11,Quận 12,Bình Thạnh,Gò Vấp,Phú Nhuận,Tân Bình,Tân Phú,Bình Tân,Thủ Đức,Nhà Bè,Hóc Môn,Củ Chi,Bình Chánh,Cần Giờ',
  'Hà Nội': 'Ba Đình,Hoàn Kiếm,Hai Bà Trưng,Đống Đa,Cầu Giấy,Thanh Xuân,Hoàng Mai,Long Biên,Tây Hồ,Hà Đông,Bắc Từ Liêm,Nam Từ Liêm,Thanh Trì,Gia Lâm,Đông Anh,Hoài Đức,Đan Phượng,Sóc Sơn,Mê Linh,Thạch Thất,Quốc Oai,Chương Mỹ,Sơn Tây',
  'Đà Nẵng': 'Hải Châu,Thanh Khê,Sơn Trà,Ngũ Hành Sơn,Liên Chiểu,Cẩm Lệ,Hòa Vang', 'Cần Thơ': 'Ninh Kiều,Cái Răng,Bình Thủy,Ô Môn,Thốt Nốt', 'Hải Phòng': 'Hồng Bàng,Lê Chân,Ngô Quyền,Hải An,Kiến An,Đồ Sơn,Thủy Nguyên',
  'Bình Dương': 'Dĩ An,Thuận An,Thủ Dầu Một,Tân Uyên,Bến Cát,Bàu Bàng', 'Đồng Nai': 'Biên Hòa,Long Thành,Nhơn Trạch,Trảng Bom,Long Khánh,Vĩnh Cửu', 'Long An': 'Tân An,Đức Hòa,Bến Lức,Cần Giuộc,Cần Đước', 'Bà Rịa - Vũng Tàu': 'Vũng Tàu,Bà Rịa,Phú Mỹ,Long Điền,Xuyên Mộc',
  'Khánh Hòa': 'Nha Trang,Cam Ranh,Diên Khánh,Cam Lâm', 'Lâm Đồng': 'Đà Lạt,Bảo Lộc,Đức Trọng,Lâm Hà', 'Thừa Thiên Huế': 'Huế,Hương Thủy,Hương Trà', 'Quảng Nam': 'Hội An,Tam Kỳ,Điện Bàn', 'Quảng Ninh': 'Hạ Long,Cẩm Phả,Uông Bí,Móng Cái', 'Bắc Ninh': 'Từ Sơn,Yên Phong', 'Hưng Yên': 'Văn Giang,Mỹ Hào', 'Kiên Giang': 'Phú Quốc,Rạch Giá', 'Nghệ An': 'Vinh,Cửa Lò', 'Bình Định': 'Quy Nhơn', 'Thanh Hóa': 'Sầm Sơn', 'Bình Thuận': 'Phan Thiết,La Gi',
}
const CITY_NAMES: [pattern: string, city: string][] = [['(?:tp|thanh pho)?[ .]*(?:hcm|ho chi minh)|sai gon|(?<=[ ,.-])sg', 'TP. Hồ Chí Minh'], ['ha noi|(?<=[ ,.-])hn', 'Hà Nội'], ['da nang', 'Đà Nẵng'], ['vung tau', 'Bà Rịa - Vũng Tàu']]

/** Lower case without accents, one letter for one letter, so that places in the folded text are places in the original. */
export const fold = (text: string) => [...text].map((c) => (c.length > 1 ? ' '.repeat(c.length) : c === 'đ' || c === 'Đ' ? 'd' : (c.normalize('NFD')[0] ?? c).toLowerCase().slice(0, 1) || c)).join('')

interface Place { district: string; city: string; pattern: RegExp }
const EDGE = '(?<![a-z0-9])', END = '(?![a-z0-9])'
export const DISTRICTS: Place[] = Object.entries(BY_CITY).flatMap(([city, list]) => list.split(',').map((district) => { const n = /^Quận (\d+)$/.exec(district)?.[1]; return { district, city, pattern: new RegExp(n ? `${EDGE}(?:quan|q)[ .]*0?${n}${END}` : `${EDGE}${fold(district).replace(/ /g, ' +')}${END}`, 'g') } }))
export const CITIES: { city: string; pattern: RegExp }[] = [...CITY_NAMES.map(([p, city]) => ({ city, pattern: new RegExp(`${EDGE}(?:${p})${END}`, 'g') })), ...Object.keys(BY_CITY).filter((c) => !['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Bà Rịa - Vũng Tàu'].includes(c)).map((city) => ({ city, pattern: new RegExp(`${EDGE}${fold(city.replace('Thừa Thiên ', '')).replace(/ /g, ' +')}${END}`, 'g') }))]
