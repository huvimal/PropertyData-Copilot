import type { Field } from './engine/extract'
import type { Note } from './engine/review'
export type Lang = 'vi' | 'en'
const money = (l: string, ty: string, tr: string) => (x: number) => x >= 1e9 ? `${(x / 1e9).toLocaleString(l, { maximumFractionDigits: 3 })} ${ty}` : `${(x / 1e6).toLocaleString(l, { maximumFractionDigits: x < 1e7 ? 2 : 1 })} ${tr}`
const vi = {
  switch: 'English', switchTo: 'en' as Lang, n: (x: number) => x.toLocaleString('vi'), money: money('vi', 'tỷ', 'triệu'), title: 'Từ tin rao thành bảng', lead: 'Dán tin rao nhà đất, nhận lại bảng có giá, diện tích, số phòng, địa chỉ. Đủ kiểu viết: 5tỷ750, 4m2x15, HXH, SHR.',
  paste: 'Dán tin rao', pasteHint: 'Nhiều tin thì ngăn bằng một dòng --- hoặc hai dòng trống.', read: 'Đọc tin', add: 'Thêm vào bảng', open: 'Mở tệp', sample: 'Dùng tin mẫu', clear: 'Xóa hết', count: (n: string) => `${n} tin`, private: 'Tin được đọc ngay trong trình duyệt và không gửi đi đâu.', problem: 'Không đọc được tệp này. Dùng TXT, CSV hoặc JSON dưới 20 MB.', none: 'Chưa có tin nào.',
  street: 'Dãy phố của bạn', streetHint: 'Mỗi nhà là một tin. Nhà càng cao, giá mỗi m² càng cao so với các tin cùng loại giao dịch.', sale: 'Bán', rent: 'Cho thuê', sort: 'Xếp theo', sorts: { order: 'Thứ tự nhập', price: 'Giá', per: 'Giá mỗi m²', area: 'Diện tích' },
  field: { deal: 'Giao dịch', kind: 'Loại', price: 'Giá', area: 'm²', width: 'Ngang', length: 'Dài', bedrooms: 'Phòng ngủ', bathrooms: 'Phòng tắm', floors: 'Tầng', direction: 'Hướng', paper: 'Giấy tờ', street: 'Đường', district: 'Quận, huyện', city: 'Tỉnh, thành' } as Record<Field, string>, per: 'Mỗi m²', notes: 'Cần xem',
  note: { twin: 'Trùng tin', cheap: 'Rẻ bất thường', dear: 'Đắt bất thường', noPrice: 'Thiếu giá', noArea: 'Thiếu diện tích', size: 'Ngang × dài không khớp diện tích' } as Record<Note, string>, twin: (n: string) => `Trùng tin ${n}`,
  source: 'Tin gốc', sourceHint: 'Chữ được tô là chỗ lấy dữ liệu. Sửa ô bên cạnh nếu đọc sai.', remove: 'Bỏ tin này', save: 'Tải CSV', limits: 'Tên quận, huyện theo cách gọi trước sáp nhập 2025, vì tin rao vẫn dùng tên cũ. Hãy kiểm tra lại trước khi dựa vào con số.', code: 'Mã nguồn và kết quả đo', month: '/tháng',
}
const en: typeof vi = {
  switch: 'Tiếng Việt', switchTo: 'vi', n: (x) => x.toLocaleString('en'), money: money('en', 'bn', 'm'), title: 'From listings to a table', lead: 'Paste Vietnamese property listings and get a table with price, area, rooms and address. It reads the many ways people write them: 5tỷ750, 4m2x15, HXH, SHR.',
  paste: 'Paste listings', pasteHint: 'Put a line of --- or two empty lines between listings.', read: 'Read listings', add: 'Add to table', open: 'Open file', sample: 'Use sample listings', clear: 'Clear all', count: (n) => `${n} listing${n === '1' ? '' : 's'}`, private: 'Listings are read in your browser and sent nowhere.', problem: 'This file could not be read. Use TXT, CSV or JSON below 20 MB.', none: 'No listings yet.',
  street: 'Your street', streetHint: 'Every house is a listing. The taller it is, the higher its price per m² among listings of the same deal.', sale: 'For sale', rent: 'For rent', sort: 'Sort by', sorts: { order: 'Order added', price: 'Price', per: 'Price per m²', area: 'Area' },
  field: { deal: 'Deal', kind: 'Type', price: 'Price (VND)', area: 'm²', width: 'Width', length: 'Length', bedrooms: 'Bedrooms', bathrooms: 'Bathrooms', floors: 'Floors', direction: 'Faces', paper: 'Papers', street: 'Street', district: 'District', city: 'Province, city' }, per: 'Per m²', notes: 'Check',
  note: { twin: 'Same listing', cheap: 'Unusually cheap', dear: 'Unusually dear', noPrice: 'No price', noArea: 'No area', size: 'Width × length does not fit the area' }, twin: (n) => `Same as listing ${n}`,
  source: 'Original listing', sourceHint: 'Marked words are where the values come from. Correct a field if it was misread.', remove: 'Remove this listing', save: 'Download CSV', limits: 'Districts carry their names from before the 2025 mergers, as listings still do. Check figures before you rely on them.', code: 'Source code and measurements', month: '/month',
}
export const texts = { vi, en }
export type T = typeof vi
