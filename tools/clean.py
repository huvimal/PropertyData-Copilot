"""Drops facts that the model left out or changed when it wrote a listing.

Usage: python tools/clean.py bench/dev.raw.jsonl bench/data/dev.jsonl

The rule was written on development listings and is the same for the test. It is
loose on purpose: a fact stays when its number or name appears anywhere in the
listing, in any usual form, whether or not the app can read it there.
"""
import json
import re
import sys
import unicodedata


def fold(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(c for c in s if not unicodedata.combining(c))


KINDS = {"căn hộ": r"can ho|chung cu|\bch\b|\bcc\b", "nhà phố": r"\bnha\b|\bnp\b", "đất": r"\bdat\b|\blo\b", "phòng trọ": r"phong tro|\bphong\b|\btro\b", "mặt bằng": r"mat bang|\bmb", "biệt thự": r"biet thu|\bbt\b|villa"}
CITIES = {"tp. ho chi minh": r"ho chi minh|hcm|sai gon|\bsg\b", "ha noi": r"ha noi|\bhn\b", "da nang": r"da nang|\bdn\b", "binh duong": r"binh duong|\bbd\b", "dong nai": r"dong nai|\bdn\b"}
WORDS = {1: "mot", 2: "hai", 3: "ba", 4: "bon", 5: "nam", 6: "sau", 7: "bay", 8: "tam"}


def digits(value):
    return f"{value:.4f}".rstrip("0").rstrip(".").replace(".", "")


def stated(field, value, text):
    t = fold(text)
    if field == "deal":
        return bool(re.search(r"thue|/ ?th" if value == "rent" else r"\bban\b", t))
    if field == "kind":
        return bool(re.search(KINDS.get(value, fold(value)), t))
    if field == "city":
        return bool(re.search(CITIES.get(fold(value), fold(value)), t))
    if field == "district":
        number = re.fullmatch(r"quan (\d+)", fold(value))
        return bool(re.search(rf"\bq(?:uan|\.)? ?\.?{number[1]}\b", t)) if number else fold(value) in t
    if field == "street":
        return fold(value) in t
    if field == "direction":
        short = "".join(w[0] for w in fold(value).split())
        return fold(value) in t or (len(short) > 1 and bool(re.search(rf"\b{short}\b", t)))
    if field == "paper":
        return bool(re.search(r"cho so|doi so", t) if "chờ" in value else re.search(r"hop dong|hdmb", t) if "hợp đồng" in value else re.search(r"\bso (?:hong|do|rieng)|\bshr\b|\bsh\b|\bsd", t))
    if field in ("bedrooms", "bathrooms", "floors"):
        return bool(re.search(rf"(?<!\d){int(value)}(?!\d)|\b{WORDS.get(int(value), '#')}\b", t)) or (field == "floors" and bool(re.search(r"\blau\b", t)))
    scale = (1e9 if value >= 1e9 else 1e6) if field == "price" else 1
    # "15,5", "15tr5" and "4m2" are one number each, with or without the separator. The plain text keeps "20m 5 phong" apart.
    joined = re.sub(r"(?<=\d)(?:[.,]|tr(?:ieu)?|ty|ti|m)(?=\d)", "", t)
    spaced = re.sub(r"(?<=\d)\s*(?:[.,]|tr(?:ieu)?|ty|ti)\s*(?=\d)", "", t)
    plain = f"{re.sub(r'm2', ' ', joined)} {joined} {spaced} {re.sub(r'm2|mt2', ' ', t)}"
    return any(re.search(rf"(?<!\d){digits(v)}0*(?!\d)", plain) for v in (value / scale, value / 1e6 if field == "price" else value))


def main():
    rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf8")]
    kept, facts, dropped = [], 0, 0
    for r in rows:
        if re.search(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0400-\u04ff]", r["text"]):
            continue
        good = {k: v for k, v in r["facts"].items() if stated(k, v, r["text"])}
        facts += len(r["facts"])
        dropped += len(r["facts"]) - len(good)
        kept.append({**r, "facts": good})
    with open(sys.argv[2], "w", encoding="utf8") as f:
        f.writelines(json.dumps(r, ensure_ascii=False) + "\n" for r in kept)
    print(f"{len(kept)} of {len(rows)} listings kept, {dropped} of {facts} facts dropped")


if __name__ == "__main__":
    main()
