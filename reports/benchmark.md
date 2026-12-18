# Results

## 239 test listings

The facts were drawn first, then Gemma 2 9B wrote a listing around them in one of six styles. The rules were written on listings by another model, Qwen 2.5 7B, about other districts and streets, and were fixed before any test listing was opened.

A fact counts only when the listing states it: `tools/clean.py` dropped the ones the model left out or changed (4% in both sets), and listings written partly in another script. That check itself was corrected after the test was opened, because it also dropped 15 facts the listings did state. The first scoring below uses the frozen rules with the corrected check, and came to 95.8% either way.

### The first scoring

| Field | Listings that state it | Right | Wrong | Not found |
| --- | ---: | ---: | ---: | ---: |
| Sale or rent | 236 | 100.0% | 0 | 0 |
| Type | 239 | 97.5% | 4 | 2 |
| Price | 219 | 94.1% | 3 | 10 |
| Area | 235 | 99.1% | 0 | 2 |
| Width | 115 | 98.3% | 0 | 2 |
| Length | 115 | 98.3% | 0 | 2 |
| Bedrooms | 178 | 99.4% | 0 | 1 |
| Bathrooms | 178 | 96.6% | 0 | 6 |
| Floors | 96 | 86.5% | 0 | 13 |
| Direction | 112 | 85.7% | 0 | 16 |
| Papers | 112 | 98.2% | 2 | 0 |
| Street | 236 | 86.4% | 16 | 16 |
| District | 236 | 96.2% | 9 | 0 |
| City | 188 | 99.5% | 1 | 0 |
| **All fields** | 2495 | **95.8%** | 35 | 70 |

### After fixing five bugs it showed

"Nhà phố 2 tầng" lost its floors, a bullet was read as a multiplication sign, "rộng 98m2" was read as a width, an area right after the price was skipped, and "Ngô Quyền, Long Biên" took the street for a district. These are the same listings, so this is no longer a blind result.

| Field | Listings that state it | Right | Wrong | Not found |
| --- | ---: | ---: | ---: | ---: |
| Sale or rent | 236 | 100.0% | 0 | 0 |
| Type | 239 | 97.5% | 4 | 2 |
| Price | 219 | 94.1% | 3 | 10 |
| Area | 235 | 99.6% | 1 | 0 |
| Width | 115 | 98.3% | 0 | 2 |
| Length | 115 | 98.3% | 0 | 2 |
| Bedrooms | 178 | 99.4% | 0 | 1 |
| Bathrooms | 178 | 96.6% | 0 | 6 |
| Floors | 96 | 92.7% | 0 | 7 |
| Direction | 112 | 85.7% | 0 | 16 |
| Papers | 112 | 98.2% | 2 | 0 |
| Street | 236 | 91.1% | 10 | 11 |
| District | 236 | 99.6% | 1 | 0 |
| City | 188 | 99.5% | 1 | 0 |
| **All fields** | 2495 | **96.8%** | 22 | 57 |

Reading a listing takes 0.7 ms.

## 229 development listings

| Field | Listings that state it | Right | Wrong | Not found |
| --- | ---: | ---: | ---: | ---: |
| Sale or rent | 217 | 100.0% | 0 | 0 |
| Type | 224 | 99.6% | 1 | 0 |
| Price | 226 | 96.9% | 0 | 7 |
| Area | 229 | 99.1% | 0 | 2 |
| Width | 108 | 90.7% | 0 | 10 |
| Length | 106 | 90.6% | 0 | 10 |
| Bedrooms | 172 | 94.8% | 6 | 3 |
| Bathrooms | 173 | 95.4% | 0 | 8 |
| Floors | 90 | 92.2% | 1 | 6 |
| Direction | 109 | 95.4% | 0 | 5 |
| Papers | 81 | 91.4% | 5 | 2 |
| Street | 216 | 93.1% | 7 | 8 |
| District | 227 | 99.1% | 1 | 1 |
| City | 218 | 100.0% | 0 | 0 |
| **All fields** | 2396 | **96.5%** | 21 | 62 |

## Every mistake on the test listings

- Area: wanted 101.8, got 101. "bán đất đường Cộng Hòa Hoàng Mai HN giá 18 tỷ dt 101,8m ngang 5,5 dài 18,5m hướng Tây Nam"
- Floors: wanted 2, got nothing. "💥 **bán biệt thự đẹp** 💥 PN: 4 PN, WC: 3, DT: 72m², 2 T, HXH: Nam, ĐT: Ngô Quyền, TX: Thanh Xuân, HN. Giá: 5,75 tỷ. ☘️ DTSD đẹp, MT thoáng ☘️. LH: (không có thông tin liên lạc)"
- Direction: wanted Nam, got nothing. "💥 **bán biệt thự đẹp** 💥 PN: 4 PN, WC: 3, DT: 72m², 2 T, HXH: Nam, ĐT: Ngô Quyền, TX: Thanh Xuân, HN. Giá: 5,75 tỷ. ☘️ DTSD đẹp, MT thoáng ☘️. LH: (không có thông tin liên lạc)"
- Price: wanted 18000000000, got nothing. "**🔥🔥bán ĐẤT NGỌC LÂM QUẬN 3 GIÁ CỰC ƯNG!! 🔥🔥** **LH NGAY!!!** Đất ngang 6m dài 25m, diện tích 150m2, vị trí đẹp khu Ngọc Lâm, Quận 3. **GIÁ BÁN CHỈ 18 TIỶ!!!** Giao dịch nhanh gọn, giấy tờ đầy đủ hợp đồng mua bán. **CÓ NÊN HỎI GÌ THÌ NHANH NHƯNG LÀM MẶT GI"
- Direction: wanted Đông Nam, got nothing. "Nhà phố đẹp đang chờ gia đình mình về ở ạ! 🏠 Nhà em ở đường Cộng Hòa, quận Nhà Bè, TP. Hồ Chí Minh. Ngôi nhà em thiết kế 4 tầng, rộng 110m2, ngang 5,5m, dài 20m, thoáng mát, đón nắng Đông Nam. ☀️ Bên trong nhà có 5 phòng ngủ, 2 phòng vệ sinh, đầy đủ tiện nghi"
- Floors: wanted 3, got nothing. "**Bán biệt thự đẹp, giá phải chăng, khu Trường Chinh Thủ Đức** Nhà mình cần bán biệt thự 3 tầng xinh xinh ở đường Trường Chinh, quận Thủ Đức, TP. Hồ Chí Minh. Diện tích 96m2, ngang 6m, dài 16m, 2 phòng ngủ, 1 phòng vệ sinh. Ngôi nhà thoáng mát, thiết kế đẹp, p"
- Street: wanted Ngô Quyền, got nothing. "cho thuê căn hộ 75m2 2pn 4wc ngô quyền tân bình tphcm giá 7,5tr/tháng ae cần ib"
- Direction: wanted Nam, got nothing. "Bán đất Long Biên - Ngô Quyền 💰💰💰 PN: Đất nền đẹp 🏞️ DT: 128m2 (8m x 16m) HXH: Nam ✨ MT: Đường ô tô rộng 🚗 DTSD: Sổ hồng riêng 📄 SHR Gía: 18 tỷ 🤑🤑🤑 LH: Liên hệ"
- Street: wanted Ngô Quyền, got nothing. "Bán đất Long Biên - Ngô Quyền 💰💰💰 PN: Đất nền đẹp 🏞️ DT: 128m2 (8m x 16m) HXH: Nam ✨ MT: Đường ô tô rộng 🚗 DTSD: Sổ hồng riêng 📄 SHR Gía: 18 tỷ 🤑🤑🤑 LH: Liên hệ"
- District: wanted Long Biên, got Ngô Quyền. "Bán đất Long Biên - Ngô Quyền 💰💰💰 PN: Đất nền đẹp 🏞️ DT: 128m2 (8m x 16m) HXH: Nam ✨ MT: Đường ô tô rộng 🚗 DTSD: Sổ hồng riêng 📄 SHR Gía: 18 tỷ 🤑🤑🤑 LH: Liên hệ"
- Bathrooms: wanted 4, got nothing. "- Bán căn hộ 56m2 - 3 phòng ngủ, 4 nhà tắm - Đường Trường Chinh, Ninh Kiều, Cần Thơ - Giá 3,95 tỷ - Giấy tờ đang chờ sổ"
- Direction: wanted Đông Nam, got nothing. "CHUYÊN GIA BÁN CĂN HỘ NINH KIÊU - CẦN THƠ 🏘️ 🏡 **PN: 3; WC: 1; DT: 98m2; SHR: 3; HXH: Đông Nam** **DTSD:** 98m2 **MT:** Gần đường Nguyễn Đình Chiểu 📍 **Giá:** 1,9 tỷ 💰 **Giấy tờ:** Hợp đồng mua bán ✍️ Liên hệ: ✅"
- Street: wanted Nguyễn Đình Chiểu, got PHỐ NHÀ NGƯỜI HƠN NHÀ. "BÁN NHÀ PHỐ NGUYỄN ĐÌNH CHIỂU LONG BIÊN HÀ NỘI GIÁ 2,85 TỶ 🔥🔥🔥🔥 NHÀ PHỐ NGẮN DÀI ĐẸP ĐƯỜNG PHỐ NHÀ NGƯỜI HƠN NHÀ NGỦ NHANH CHÓI MỖI NGÀY 🔥🔥 🏠 NHÀ CÓ 2 TẦNG, DIỆN TÍCH 120M2, NGANG 10M, DÀI 12M, TRÚNG TIỆN LÍ 4 PHÒNG NGỦ, 1 PHÒNG VỆ SINH. 🏡 HƯỚNG ĐÔNG, "
- Floors: wanted 4, got nothing. "**BÁN NHÀ PHỐ NHANH NHANH 🏡💯** PN: 1️⃣, WC: 1️⃣ DT: 48m² DTSD: 4️⃣ tầng HXH: Đông Nam MT: Đường Cộng Hòa, Ninh Kiều, Cần Thơ Giấy tờ đầy đủ, sổ đỏ chính chủ 📑 Giá: 3,95 tỷ 💰 Liên hệ nhanh để xem nhà 🤝"
- Direction: wanted Đông Nam, got nothing. "**BÁN NHÀ PHỐ NHANH NHANH 🏡💯** PN: 1️⃣, WC: 1️⃣ DT: 48m² DTSD: 4️⃣ tầng HXH: Đông Nam MT: Đường Cộng Hòa, Ninh Kiều, Cần Thơ Giấy tờ đầy đủ, sổ đỏ chính chủ 📑 Giá: 3,95 tỷ 💰 Liên hệ nhanh để xem nhà 🤝"
- Street: wanted Võ Văn Ngân, got nothing. "Cần bán căn hộ đẹp ở Q3, khu vực Võ Văn Ngân yên tĩnh, tiện nghi. Căn hộ em đang bán là 3 ngủ 2 vệ sinh, diện tích 56m2, phù hợp cho gia đình nhỏ. Giá em đang rao bán là 12,5 tỷ, đã bao gồm nội thất như hình. Khu vực thoáng mát, an ninh tốt, gần chợ, trường họ"
- Bathrooms: wanted 1, got nothing. "banh can ho 63.5m2 5pn ngủ 1vh hường tây đường trường chinh ninh kiều cần thơ giá 4.5 ty liên hệ"
- Street: wanted Trường Chinh, got trường chinh ninh kiều. "banh can ho 63.5m2 5pn ngủ 1vh hường tây đường trường chinh ninh kiều cần thơ giá 4.5 ty liên hệ"
- Street: wanted Trường Chinh, got TRÌNH NÀY. "BÁN BIỆT THỰ ĐẸP NGÀY NGÀY TRƯỜNG CHÍNH THUẬN AN!! LIÊN HỆ NGAY ĐỂ CÓ GIÁ TỐT! - DIỆN TÍCH 100M2 - 2 PHÒNG NGỦ , 1 VỆ SINH - 2 TẦNG GIÁ 2,45 TỶ KHÁCH HÀNG ĐẶC BIỆT NGÀY CÒN CÓ THỜI KHỞI NGHỈ NGHI NGHIÊN CỨU LÀ BIẾT NGAY GIÁ TRỊ CỦA CÔNG TRÌNH NÀY NHANH TAY MỞ "
- Price: wanted 5750000000, got 575000000000. "ban biêt thự 575 tỷ ạ diện tích 84 mét vuông ngang 4,2m dài 20m 5 phòng ngủ 2 wc 1 tầng huong đông nam giấy tờ dang cho sổ đường vở văn ngân thuận an bình dương"
- Floors: wanted 4, got nothing. "CH**O THUÊ** NhPh **48m2** 3PN - 2WC tại ĐC: Đường Cộng Hòa, Q Nhà Bè 🏠 **DT**: 48m2, **SHR**: 3PN - 2WC, **Số tầng**: 4 🏢 **PN**: 3PN, **WC**: 2WC, **HXH**: Giá: 35 triệu/tháng 🤑 Mức thuế 💰: Theo quy định LH: Liên hệ trực tiếp 🤝 **MT**: #chothuennhapho"
- Direction: wanted Đông Nam, got nothing. "**BÁN NHÀ PHỐ LONG BIÊN - 9,9 TỶ - KHÁC BỊ 💰💰💰** PN: 2 PN WC: 1 DT: 100m2 (Ngang 5m x Dài 20m) SHR: Đông Nam HXH: Ngô Quyền, Long Biên, HN. MT: Đang chờ sổ 📑 ☎️ LH NGAY để biết thêm chi tiết 🤝"
- Street: wanted Ngô Quyền, got Quyền Thanh Xuân. "Cho thuê mặt bằng ngõ Quyền Thanh Xuân Diện tích 82,5m2 ngang 5,5m dài 15m hướng Tây Giá 14tr/tháng Liên hệ"
- Bathrooms: wanted 2, got nothing. "Cho thuê nhà phố đường Cộng Hòa Qn Sơn Trà đn diện tích 110m2 ngang 5,5 dài 20m 2 phòng ngủ 2 nhà tắm 1 tầng hường đông giá 35 triệu 1 tháng ae cần liên hệ"
- Street: wanted Cộng Hòa, got Cộng Hòa Qn. "Cho thuê nhà phố đường Cộng Hòa Qn Sơn Trà đn diện tích 110m2 ngang 5,5 dài 20m 2 phòng ngủ 2 nhà tắm 1 tầng hường đông giá 35 triệu 1 tháng ae cần liên hệ"
- Street: wanted Ngọc Lâm, got ngọc lâm ninh kiều. "cho thuê phòng trọ 20m2 đường ngọc lâm ninh kiều cần thơ 4 triệu 1th"
- Direction: wanted Tây Bắc, got nothing. "Cho thuê nhà phố ng đường Ngô Quyền, Long Biên, Hà Nội PN: 1 WC: 2 DT: 150m2 SHR: 4 tầng HXH: Tây Bắc Giá: 35tr/tháng *MT* đẹp, vị trí đắc địa, thuận tiện cho sinh hoạt. 🤝 Liên hệ xem nhà!"
- Price: wanted 18000000000, got nothing. "**bán NHÀ PHỐ ĐẸP NGẬN GIÁ!!!** **KHƠNG THỂ BỎ LỠ NHÉ!!!** Nằm khu vực đường Ngọc Lâm, Hoàng Mai, Hà Nội. 🏠 DIỆN TÍCH 100M2, 2 TẦNG, 3 PHÒNG NGỦ, 2 PHÒNG VỆ SINH, MÁT MẺ, THANG BỘ CÓ ĐÓ. GIÁ BAO ƯNG 18 TIỶ. KHÔNG THỂ TÍNH ĐƯỢC GIÁ GIÁ VÀ ĐỊA ĐIỂM NÀY NHA. NHA"
- Papers: wanted sổ đỏ chính chủ, got sổ hồng. "Bán Biệt Thự Đẳng Cấp TP. Đà Nẵng **PN:** 2 PN **WC:** 1 WC **DT:** 185m2 ( ngang 10m, dài 18,5m) **DTSD:** 5 tầng **SHR:** 🏡Sổ đỏ chính chủ **HXH:** Đường Võ Văn Ngân, Quận Sơn Trà **MT:** 🤝 Liên hệ ngay! 2,85 tỷ"
- Type: wanted đất, got nhà phố. "Nhà mình ở đường Lê Trọng Tấn, quận Tân Bình, đang cho thuê miếng đất trống rộng rãi, thoáng mát. Diện tích 72m2, hướng Đông sáng sủa, thoáng mát. Mình thấy mấy anh chị cứ trăn trở tìm đất làm gara xe, trồng cây xanh hay kinh doanh nhỏ lẻ thì đây là cơ hội tuy"
- Type: wanted đất, got nhà phố. "Nhà mình bán đất ở Quận 3 luôn, vị trí đẹp lắm, đường Trường Chinh dễ đi lắm á. Đất 50,4m2, hình chữ nhật, rộng 4,2m, dài 12m, hông Tây Nam cực mát. Gần chợ, trường học, bệnh viện, mọi thứ thuận tiện luôn. Mình cần bán gấp cho nên bán với giá 2,45 tỷ, thỏa thu"
- Direction: wanted Tây Nam, got nothing. "Nhà mình bán đất ở Quận 3 luôn, vị trí đẹp lắm, đường Trường Chinh dễ đi lắm á. Đất 50,4m2, hình chữ nhật, rộng 4,2m, dài 12m, hông Tây Nam cực mát. Gần chợ, trường học, bệnh viện, mọi thứ thuận tiện luôn. Mình cần bán gấp cho nên bán với giá 2,45 tỷ, thỏa thu"
- Direction: wanted Đông Bắc, got nothing. "🏠 **BÁN NHÀ PHỐ 🏠** 📍 **Đường Nguyễn Đình Chiểu, Thanh Xuân, HN** 💰 **Giá: 4,5 tỷ** 📐 **DT: 80m²** 📏 **Kích thước: Ngang 5m, Dài 16m** 🛏️ **4PN / 2WC** 📈 **4T / HXH Đông Bắc** ✨ **Mặt tiền đẹp, thoáng mát** 🚗 **Đường ô tô 🚗** **Liên hệ nhanh cho nhà "
- Bathrooms: wanted 2, got nothing. "* Cho thuê căn hộ 45m2 Đường Võ Văn Ngân, Quận Sơn Trà, Đà Nẵng * 5 phòng ngủ * 2 nhà tắm * Giá 15,5 triệu / tháng"
- Type: wanted đất, got nhà phố. "CẨN CẦN ĐƯA VỀ NHÀ 🏠 **BÁN ĐẤT NGÔ QUYỀN - HOÀNG MAI - HÀ NỘI** **GIÁ 8,2 TIỆN - ĐỊA ĐIỂM VÔ CÙNG Ưu VỊ!** 🔥 **Diện tích 150m2** rộng rãi, thoáng mát, xây nhà san sát. 🔥 **Vị trí cực chiến lược:** Đường Ngô Quyền, Hoàng Mai, Hà Nội, dễ dàng di chuyển, an ni"
- Price: wanted 8199999999.999999, got nothing. "CẨN CẦN ĐƯA VỀ NHÀ 🏠 **BÁN ĐẤT NGÔ QUYỀN - HOÀNG MAI - HÀ NỘI** **GIÁ 8,2 TIỆN - ĐỊA ĐIỂM VÔ CÙNG Ưu VỊ!** 🔥 **Diện tích 150m2** rộng rãi, thoáng mát, xây nhà san sát. 🔥 **Vị trí cực chiến lược:** Đường Ngô Quyền, Hoàng Mai, Hà Nội, dễ dàng di chuyển, an ni"
- Price: wanted 9900000000, got nothing. "🔥🔥 **CÒN AI CHƯA ĐEM VỀ NGÔI NHÀ ỐP MỚI ĐẸP NGÀY TỪNG NGÀY** 🔥🔥 **BÁN ĐẸP NHÀ PHỐ, KIỂU TRANG TRÍ HIỆN ĐẠI, GẦN NHÀ THOÁT HẢI, ĐÍNH CHỈ 9,9 TIỆN, GIÁ THỜI GIANG NHƯNG KIẾN TRÚC NHƯ LOẠI CAO CẤP!!!** 💎 **CUNG ƯNG NGAY NGAY CHO NGƯỜI TIÊN TIÊU, KHÔNG PHẢI C"
- Street: wanted Lê Trọng Tấn, got nothing. "ban dat 60m2 o Le Trong Tan ThuAn binh duong gia 6ty8 tren hop dong mua ban lien hệ"
- Bathrooms: wanted 1, got nothing. "ban nha pho le trong tan thu duc gia 4ty 500tr dt 148m2 ngang 8m dai 18,5m 4pn ngủ 1vh 3t huong dong so do chinh chu giay to so do chinh chu liên hệ xem nhà"
- Street: wanted Lê Trọng Tấn, got nothing. "ban nha pho le trong tan thu duc gia 4ty 500tr dt 148m2 ngang 8m dai 18,5m 4pn ngủ 1vh 3t huong dong so do chinh chu giay to so do chinh chu liên hệ xem nhà"
- Street: wanted Ngọc Lâm, got VỊ TRÍ GIÁ TRỊ CAO. "**BÁN ĐẤT LONG BIÊN, GIÁ TRỊ CAO, NHÀ PHẾ ĐẦU TIẾN TÂY NAM** **ĐẤT 60M², HƯỚNG TÂY NAM, GIÁ 2,85 TỶ, NHẬN THÀNH ĐỒ** **CƠ HỘI KHÔNG THỂ BỜI** ĐẤT Ở VỊ TRÍ GIÁ TRỊ CAO, NGỘC LAM, LONG BIÊN. ĐẤT 60M², HƯỚNG TÂY NAM, NGỪNG NHUỘC, SỔ HỒNG RIÊNG, GIÁ 2,85 TỶ. LÀM V"
- Bedrooms: wanted 4, got nothing. "**💥BÁN CĂN HỘ NHÀ BÈ 💥** **DT:** 75m2️⃣ **PN:** 4 **WC:** 2 **Hướng:** Đông Bắc 🏞️ **Giấy tờ:** Hợp đồng mua bán ✅ **Đường:** Võ Văn Ngân **Quận/Huyện:** Nhà Bè **Tp/Tỉnh:** HCM **PN phong cách hiện đại, MT rộng rãi, DT phù hợp gia đình đông thành viên. Gần"
- Bathrooms: wanted 2, got nothing. "**💥BÁN CĂN HỘ NHÀ BÈ 💥** **DT:** 75m2️⃣ **PN:** 4 **WC:** 2 **Hướng:** Đông Bắc 🏞️ **Giấy tờ:** Hợp đồng mua bán ✅ **Đường:** Võ Văn Ngân **Quận/Huyện:** Nhà Bè **Tp/Tỉnh:** HCM **PN phong cách hiện đại, MT rộng rãi, DT phù hợp gia đình đông thành viên. Gần"
- Direction: wanted Đông Bắc, got nothing. "**💥BÁN CĂN HỘ NHÀ BÈ 💥** **DT:** 75m2️⃣ **PN:** 4 **WC:** 2 **Hướng:** Đông Bắc 🏞️ **Giấy tờ:** Hợp đồng mua bán ✅ **Đường:** Võ Văn Ngân **Quận/Huyện:** Nhà Bè **Tp/Tỉnh:** HCM **PN phong cách hiện đại, MT rộng rãi, DT phù hợp gia đình đông thành viên. Gần"
- Street: wanted Võ Văn Ngân, got nothing. "bán đất Võ Văn Ngân Thuận An Bình Dương dt 100m2 ngang 5 dài 20m giá 12.5 tỷ LH tư vấn"
- Street: wanted Cộng Hòa, got nothing. "Cho thuê đất giá 14tr/tháng dt 96m2 ngang 6m dài 16m hướng Đông Nam dt Cộng Hòa Q Thủ Đức tpHCM"
- Street: wanted Trường Chinh, got Ưu Việt. "**[BÁN ĐẤT CẦN THƠ]** PN: 1.9 tỷ 💰 DT: 84m² (Ngang 4.2m, Dài 20m) 📏 DT: Trường Chinh 📍 Ninh Kiều 🏙️ SHR: Riêng 📑 **[WC, HXH, MT Ưu Việt!]** 💥 Liên hệ 💌"
- Direction: wanted Bắc, got nothing. "bán căn hộ 68m2 2pn 2wc hng bắc đường Võ Văn Ngân Q3 TPHCM sổ đỏ chính chủ giá 4,5 tỷ ae quan tâm ib nhanh"
- Floors: wanted 1, got nothing. "**BÁN BIỆT THỰ ĐẸP TRÊN ĐƯỜNG TRƯỜNG CHINH - NHANH CHÓI KHÁCH TRONG NGÀY** Cần bán biệt thự 1 tầng 🏡 diện tích 60m2 ( ngang 5m, dài 12m) ở vị trí đẹp đường Trường Chinh, Ninh Kiều, Cần Thơ. 🏠 1 phòng ngủ, 1 phòng vệ sinh, đầy đủ tiện nghi, giấy tờ hợp đồng m"
- Price: wanted 3200000, got nothing. "📢📢📢 CHO THUÊ PHÒNG TRỌ Nằm VÙNG ĐẸP TRƯỜNG CHÍNH, THANH XUÂN, HÀ NỘI 📢📢📢 CHÍNH NGHIÊM CẦN NGƯỜI Ở Diện tích: 18m2, SANG TRỌNG, PHONG THÁI RÁNG, PHÙ HỢP SINH HOẠT, GIÁ THÁNG CHỈ 3,2 TRỶ 🤑🤑🤑 AI CẦN THUÊ NHANH TỚI NHANH VÀ LIÊN HỆ NGAY NHA!"
- Floors: wanted 1, got nothing. "Bán biệt thự 1 tầng đẹp ở Quận 3, đường Nguyễn Đình Chiểu. Diện tích 80m2, ngang 5m, dài 16m, 5 phòng ngủ, 3 nhà vệ sinh. Hướng Tây Nam, sổ hồng riêng. Giá 1,9 tỷ, liên hệ xem nhà."
- Direction: wanted Đông, got nothing. "Nhà phố 1 tầng, đường Võ Văn Ngân, quận Tân Bình, TP. HCM. Diện tích 85m2, 3 phòng ngủ, 2 nhà vệ sinh, hướn Đông. Sổ đỏ chính chủ. Giá bán 1,9 tỷ."
- Price: wanted 2850000000, got nothing. "**CẦN BÁN CĂN HỘ GIÁ RẺ NGẤT NGỜ!!!** 💥💥💥 TÌNH HUỐNG VUI LÒNG BÁN CĂN 56M² 4PN 3WC 🏡🏡🏡 ** GIÁ CƯNG CỰC RẺ CHỈ 2,85 TIỆN!** **TRỌNG ĐIỂM:** * HƯỚNG TÂY NAM ☀️🌤️ * GẦN DƯỚI DẦN ĐOÀN QUẬN SƠN TRÀ 🚗💨 * GIẤY TỜ SỔ ĐỎ CHÍNH CHỦ 📄🖋️ **NƠI Ở TIỆN LỢI, GIÁ C"
- Street: wanted Lê Trọng Tấn, got nothing. "bán căn hộ lê trọng tấn thuần an bình dương - giá : mười hai tỷ năm trăm triệu - diện tích : bốn lăm m2 - 4 phòng ngủ - 3 phòng tắm căn hộ đẹp , vị trí đẹp , lh xem trực tiếp"
- Type: wanted đất, got nothing. "cho thuê đất trên đường nguyễn đình cewek ninh kiều cần thơ dt 85m vuông giá 14tr/th ai có nhu cầu liên hệ"
- Direction: wanted Đông Nam, got nothing. "**Cần bán căn hộ đẹp ngọai thành, MT 🤫🤫** - DT: 56m2 🏢 - PN: 4PN 🛌 - WC: 2WC 🚽 - HXH: Đông Nam ☀️ - Giá: 12,5 tỷ 💸 Gía đã bao gồm giấy tờ hợp đồng mua bán 📝 Vị trí đường Ngô Quyền, Q. Thanh Xuân, HN. 🏘️ LH trực tiếp để xem 💬"
- Type: wanted biệt thự, got nothing. "**BÁN BIỆT THỪA LÂU LÂM LONG BIÊN 🍀** **🏠 DT: 72m² | PN: 4PN | WC: 2WC | 🏘️ 5T | PN: 1,35 tỷ ** **📍Vị trí đắc địa: Đường Cộng Hòa, Long Biên, Hà Nội. 🛵💯** **✨ Thiết kế sang trọng, hiện đại. 🛋️🍳** **💰 Giấy tờ đang chờ sổ đỏ. 📑** **💰 Lh: **"
- Price: wanted 60000000, got nothing. "**CHO THUÊ MẶT BẰNG PHÒNG NGOẠI Ô TỐT QUẬN 3** **KHÔNG CÓ ĐIỂM GÌ ĐỂ LO LẮNG, NGAY BÁO GIÁ CẦN CHỈ VIỆT LÀ LÀM** **DIỆN TÍCH 160M2, NGANG 8 MÉT, DÀI 20 MÉT, GIÁ 60 TRILLION 1 THÁNG, ĐƯỜNG TRƯỜNG CHINH QUẬN 3** **NƠI NÀY THÍCH CHO KINH DOANH NHƯ CHỢ THỊ TRẢNG, "
- City: wanted Đà Nẵng, got Hải Phòng. "Em bán căn hộ 68m2, hai phòng ngủ, hai phòng tắm, hẻm Cộng Hòa, Sơn Trà, Đà Nẵng. Bán giá 4,5 tỷ, sổ đỏ chính chủ, hướng Đông Bắc. Căn hộ thoáng mát, gần chợ, trường học, tiện ích đầy đủ. Anh chị nào đang tìm nhà ở Đà Nẵng thì cứ liên hệ, em chi tiết về căn hộ"
- Floors: wanted 1, got nothing. "🏡**Bán nhà phố Long Biên, giá 18 tỷ**🏡 PN: 5️⃣ WC: 2️⃣ DT: 84m2 ( ngang 4,2m x dài 20m) SHR: 1️⃣ HXH: ĐC Cộng Hòa, Q Long Biên, HN MT: Sổ đỏ chính chủ 💯 💰Giá bán: 18 tỷ 💰 Liên hệ"
- Papers: wanted sổ đỏ chính chủ, got sổ hồng. "🏡**Bán nhà phố Long Biên, giá 18 tỷ**🏡 PN: 5️⃣ WC: 2️⃣ DT: 84m2 ( ngang 4,2m x dài 20m) SHR: 1️⃣ HXH: ĐC Cộng Hòa, Q Long Biên, HN MT: Sổ đỏ chính chủ 💯 💰Giá bán: 18 tỷ 💰 Liên hệ"
- Width: wanted 10, got nothing. "**BÁN NHÀ PHỐ ĐÀ NẴNG, VIỆC NGÀY ĐÂY THÔI LÀ NGAY NHÀ CÓ!!** 🏡 **CÂU CHUYỆN ĐIÊN NÁNG VỚI CHIẾN LƯỢC GIÁ RẺ - NHÀ PHỐ ĐẸP 250M², VỠ VÀNG MỞ RỘNG ĐỜI!** - **ĐI TRÊN ĐƯỜNG VÕ VĂN NGÂN, QUẬN SƠN TRÀ, ĐÀ NẴNG!** - **KÍCH THƯỚC 10M NẰNG X 25M DÀI, NHÀ NGOẠI VÀ TRO"
- Length: wanted 25, got nothing. "**BÁN NHÀ PHỐ ĐÀ NẴNG, VIỆC NGÀY ĐÂY THÔI LÀ NGAY NHÀ CÓ!!** 🏡 **CÂU CHUYỆN ĐIÊN NÁNG VỚI CHIẾN LƯỢC GIÁ RẺ - NHÀ PHỐ ĐẸP 250M², VỠ VÀNG MỞ RỘNG ĐỜI!** - **ĐI TRÊN ĐƯỜNG VÕ VĂN NGÂN, QUẬN SƠN TRÀ, ĐÀ NẴNG!** - **KÍCH THƯỚC 10M NẰNG X 25M DÀI, NHÀ NGOẠI VÀ TRO"
- Street: wanted Nguyễn Đình Chiểu, got TỜ HOÀN CHÍNH. "!!! bán căn hộ NGUYỄN ĐÌNH CHIÊỦ !!! GIÁ 8.2 TỶ (TRỊ GIÁ SIÊU CẠNG) Căn hộ ĐẸP - NỘI THẤT SANG TRỌNG 75M² 2PN - 2WC GIẤY TỜ HOÀN CHÍNH HÃY MỞ CỔNG CHO NGÀY HOÀN HẢO CÙNG CĂN HỘ ĐẸP NÀY NHÉ. Liên hệ ngay để biết thêm chi tiết!"
- Street: wanted Lê Trọng Tấn, got nothing. "cho thuê nhà phố đường lê trọng tấn hoàng mai hà nội Diện tích 96m2 ngang 6 mét dài 16 mét 3 phòng ngủ 4 nhà vệ sinh giá 10 triệu một tháng ai thiện chí liên hệ để xem ạ"
- Price: wanted 1800000, got 18000000. "cho thuê phòng trọ 20m2 đường Võ Văn Ngân Thuận An Bình Dương giá 18tr/tháng tin vui liên hệ nhanh để xem"
- Direction: wanted Đông Nam, got nothing. "Bán căn hộ **82m2**, 1PN, 3WC, HXH Đông Nam, DT đường Cộng Hòa, Q.Hoàng Mai, HN. 💰2,85 tỷ. papeles: SHR, MT đẹp. Liên hệ 💬"
- Street: wanted Ngọc Lâm, got nothing. "**BÁN NHÀ PHỐ NGỘC LÂM, THANH XUÂN, HÀ NỘI** PN: 1, WC: 1, DT: 60m2, SỐ TẦNG: 3, SHR: 3, HXH: TRONG, MT: 3,95 tỷ VNĐ. LH ngay! 📞"
- Type: wanted biệt thự, got nhà phố. "Em chào anh chị, nhà e ở đường Trường Chinh, Thanh Xuân, Hà Nội, e đang muốn bán lại căn biệt thự này. Biệt thự em xây 3 tầng, ngang 4,2 mét, dài 12 mét, tổng diện tích 50,4 mét vuông, gồm 3 phòng ngủ và 1 nhà vệ sinh. Nhà e hiện đang chờ sổ đỏ, anh chị nào có"
- Price: wanted 8199999999.999999, got 82000000000. "bán đất đường trường chinh thđ tpHCM ạ diện tích 90m2 ngang 6m dài 15m giá 82 tỷ liên hệ dm"
- Street: wanted Trường Chinh, got nothing. "bán đất đường trường chinh thđ tpHCM ạ diện tích 90m2 ngang 6m dài 15m giá 82 tỷ liên hệ dm"
- Price: wanted 3200000000, got nothing. "## **BÁN BIỆT THỰ LÂU NGHI ĐẸP NGẤT Ở LONG BIÊN, HÀ NỘI!** **Sẵn sàng chuyển nhượng căn biệt thự xinh xắn, sang trọng 5 tầng, nằm ngay vị trí đắc địa đường Lê Trọng Tấn, quận Long Biên, Hà Nội!** * **DIỆN TÍCH 56M² - KIỆCH THỨC 4M NGANG x 14M DÀI** - Vừa vặn, "
- Street: wanted Trường Chinh, got trường chinh sơn trà. "Cho thuê nhà phố đường trường chinh sơn trà - dt 67,2m2 ngang 4,2m dài 16m - 3 phòng ngủ 3 nhà vệ sinh - 5 tầng Giá 25tr/tháng"
- Price: wanted 14000000, got nothing. "## 🔥🔥 CỌC ĐÁ NHÀ PHỐ 56M², 3PN 4WC TẠI NGUYỄN ĐÌNH CHIỂU, THUẬN AN, BINH DƯƠNG, GIÁ SIÊU HỜI 14 TRỊU/THÁNG!!! 🔥🔥 **🏡 CHO THUÊ NHÀ PHỐ ĐẸP NGON, SANG TRỌNG - GIÁ THÁNG CHỈ 14 TRỊU!** - Diện tích: **56m²**, ngang **4m**, dài **14m**. Kiểu nhà đẹp, thoáng má"
- Width: wanted 4, got nothing. "## 🔥🔥 CỌC ĐÁ NHÀ PHỐ 56M², 3PN 4WC TẠI NGUYỄN ĐÌNH CHIỂU, THUẬN AN, BINH DƯƠNG, GIÁ SIÊU HỜI 14 TRỊU/THÁNG!!! 🔥🔥 **🏡 CHO THUÊ NHÀ PHỐ ĐẸP NGON, SANG TRỌNG - GIÁ THÁNG CHỈ 14 TRỊU!** - Diện tích: **56m²**, ngang **4m**, dài **14m**. Kiểu nhà đẹp, thoáng má"
- Length: wanted 14, got nothing. "## 🔥🔥 CỌC ĐÁ NHÀ PHỐ 56M², 3PN 4WC TẠI NGUYỄN ĐÌNH CHIỂU, THUẬN AN, BINH DƯƠNG, GIÁ SIÊU HỜI 14 TRỊU/THÁNG!!! 🔥🔥 **🏡 CHO THUÊ NHÀ PHỐ ĐẸP NGON, SANG TRỌNG - GIÁ THÁNG CHỈ 14 TRỊU!** - Diện tích: **56m²**, ngang **4m**, dài **14m**. Kiểu nhà đẹp, thoáng má"
- Direction: wanted Tây, got nothing. "## 🔥🔥 CỌC ĐÁ NHÀ PHỐ 56M², 3PN 4WC TẠI NGUYỄN ĐÌNH CHIỂU, THUẬN AN, BINH DƯƠNG, GIÁ SIÊU HỜI 14 TRỊU/THÁNG!!! 🔥🔥 **🏡 CHO THUÊ NHÀ PHỐ ĐẸP NGON, SANG TRỌNG - GIÁ THÁNG CHỈ 14 TRỊU!** - Diện tích: **56m²**, ngang **4m**, dài **14m**. Kiểu nhà đẹp, thoáng má"
- Price: wanted 15500000, got nothing. "CÒN 1 CĂN HỘ ĐẸP GIÁ RẺ NGAY TRÊN ĐƯỜNG NGUYỄN ĐÌNH CHIỂU - SƠN TRÀ 🏠 CHỦ THUÊ 🏠 CHO THUÊ CĂN HỘ SANG TRỌNG 45M² 3PN - 2WC, GIÁ CHỈ 15,5 TRILLON 💰 MỘT THÁNG 😱😱😱 - VỊ TRÍ CỨNG NHẤT ĐÀ NẴNG: ĐƯỜNG NGUYỄN ĐÌNH CHIỂU, SƠN TRÀ, TIỆN ÍCH VƯỢT TRÊN - PHÒNG NGỦ "
- Direction: wanted Tây, got nothing. "Cho thuê nhà phố đẹp ơi là đẹp, dân cư an ninh, ngay trên đường Trường Chinh, quận Thanh Xuân, Hà Nội này. Ae đang tìm nhà ở tiện nghi, thoáng mát, phù hợp gia đình từ 3-4 người thì đây là lựa chọn tuyệt vời. Nhà em 2 tầng, diện tích 48m2, 3 phòng ngủ (1 phòng"
