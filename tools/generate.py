"""Write Vietnamese property listings with an open model.

python tools/generate.py dev 0 4     part 0 of 4 of the development set (LLM_MODEL, LLM_BASE_URL)

The facts are drawn first and the model only words them, so the right answer for every field is known.
Development and test listings use different places, streets and models.
"""
import json
import os
import random
import sys
import urllib.request

PLACES = {
    "dev": [("Quận 7", "TP. Hồ Chí Minh"), ("Gò Vấp", "TP. Hồ Chí Minh"), ("Bình Thạnh", "TP. Hồ Chí Minh"), ("Quận 12", "TP. Hồ Chí Minh"), ("Cầu Giấy", "Hà Nội"), ("Đống Đa", "Hà Nội"), ("Hà Đông", "Hà Nội"), ("Hải Châu", "Đà Nẵng"), ("Dĩ An", "Bình Dương"), ("Biên Hòa", "Đồng Nai")],
    "test": [("Tân Bình", "TP. Hồ Chí Minh"), ("Thủ Đức", "TP. Hồ Chí Minh"), ("Quận 3", "TP. Hồ Chí Minh"), ("Nhà Bè", "TP. Hồ Chí Minh"), ("Long Biên", "Hà Nội"), ("Thanh Xuân", "Hà Nội"), ("Hoàng Mai", "Hà Nội"), ("Sơn Trà", "Đà Nẵng"), ("Thuận An", "Bình Dương"), ("Ninh Kiều", "Cần Thơ")]}
STREETS = {"dev": ["Nguyễn Thị Thập", "Lê Văn Thọ", "Nơ Trang Long", "Trần Duy Hưng", "Quang Trung", "Hà Huy Giáp", "Huỳnh Tấn Phát"], "test": ["Cộng Hòa", "Võ Văn Ngân", "Nguyễn Đình Chiểu", "Lê Trọng Tấn", "Ngọc Lâm", "Ngô Quyền", "Trường Chinh"]}
DIRECTIONS = ["Đông", "Tây", "Nam", "Bắc", "Đông Nam", "Đông Bắc", "Tây Nam", "Tây Bắc"]
STYLES = ["tin rao vặt nhiều chữ viết tắt (PN, WC, DT, DTSD, SHR, HXH, MT) và biểu tượng", "ngắn gọn, vài dòng", "kể dài, thân thiện, như chủ nhà tự viết", "kiểu môi giới hô hào, viết hoa nhiều", "gạch đầu dòng từng mục", "viết không dấu câu cẩn thận, gõ vội trên điện thoại"]


def facts(split: str, rng: random.Random) -> dict:
    rent = rng.random() < 0.35
    kind = rng.choice(["căn hộ", "căn hộ", "nhà phố", "nhà phố", "nhà phố", "đất", "phòng trọ" if rent else "đất", "mặt bằng" if rent else "biệt thự"])
    district, city = rng.choice(PLACES[split])
    f = {"deal": "rent" if rent else "sale", "kind": kind, "district": district, "city": city, "street": rng.choice(STREETS[split])}
    if kind in ("nhà phố", "đất", "mặt bằng", "biệt thự") and rng.random() < 0.7:
        f["width"], f["length"] = rng.choice([4, 4.2, 5, 5.5, 6, 8, 10]), rng.choice([12, 14, 15, 16, 18.5, 20, 25])
        f["area"] = round(f["width"] * f["length"], 1)
    else:
        f["area"] = {"căn hộ": rng.choice([45, 56, 63.5, 68, 75, 82, 98]), "phòng trọ": rng.choice([15, 18, 20, 25, 30])}.get(kind) or rng.choice([48, 60, 72, 85, 100, 120, 150])
    if rent:
        f["price"] = {"căn hộ": rng.choice([7.5, 9, 12, 15.5, 22]), "phòng trọ": rng.choice([1.8, 2.5, 3.2, 4])}.get(kind, rng.choice([10, 14, 25, 35, 60])) * 1e6
    else:
        f["price"] = rng.choice([1.35, 1.9, 2.45, 2.85, 3.2, 3.95, 4.5, 5.75, 6.8, 8.2, 9.9, 12.5, 18]) * 1e9
    if kind in ("căn hộ", "nhà phố", "biệt thự"):
        f["bedrooms"], f["bathrooms"] = rng.choice([1, 2, 2, 3, 3, 4, 5]), rng.choice([1, 2, 2, 3, 4])
    if kind in ("nhà phố", "biệt thự") and rng.random() < 0.8:
        f["floors"] = rng.choice([1, 2, 3, 4, 5])
    if kind != "phòng trọ" and rng.random() < 0.5:
        f["direction"] = rng.choice(DIRECTIONS)
    if not rent and rng.random() < 0.7:
        f["paper"] = rng.choice(["sổ hồng riêng", "sổ đỏ chính chủ", "đang chờ sổ", "hợp đồng mua bán"])
    return f


def number(x: float) -> str:
    return f"{x:g}".replace(".", ",")


def brief(f: dict) -> str:
    money = f"{number(f['price'] / 1e6)} triệu đồng một tháng" if f["deal"] == "rent" else f"{number(round(f['price'] / 1e9, 3))} tỷ đồng"
    lines = [("Giao dịch", "cho thuê" if f["deal"] == "rent" else "bán"), ("Loại", f["kind"]), ("Giá", money), ("Diện tích", f"{number(f['area'])} mét vuông")]
    if "width" in f: lines.append(("Kích thước", f"ngang {number(f['width'])} mét, dài {number(f['length'])} mét"))
    lines += [(n, str(f[k])) for k, n in (("bedrooms", "Số phòng ngủ"), ("bathrooms", "Số phòng vệ sinh"), ("floors", "Số tầng"), ("direction", "Hướng"), ("paper", "Giấy tờ")) if k in f]
    return "\n".join(f"{a}: {b}" for a, b in [*lines, ("Đường", f["street"]), ("Quận hoặc huyện", f["district"]), ("Tỉnh, thành", f["city"])])


split, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rng = random.Random(f"listings-{split}")
for i in range(240):
    f, style = facts(split, rng), rng.choice(STYLES)
    if i % parts != part:
        continue
    body = {"model": os.environ["LLM_MODEL"], "temperature": 0.9, "seed": i, "max_tokens": 420, "messages": [
        {"role": "system", "content": "Bạn viết tin rao bất động sản như người Việt thật đăng trên mạng. Dùng đúng mọi thông tin được cho, không thêm con số nào khác, không thêm số điện thoại hay tên người. Được viết số theo kiểu đời thường. Chỉ viết nội dung tin."},
        {"role": "user", "content": f"{brief(f)}\n\nPhong cách: {style}."}]}
    request = urllib.request.Request(os.environ["LLM_BASE_URL"].rstrip("/") + "/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=900) as response:
        text = json.loads(response.read())["choices"][0]["message"]["content"].strip()
    print("ROW " + json.dumps({"id": i, "facts": f, "text": text}, ensure_ascii=False), flush=True)
