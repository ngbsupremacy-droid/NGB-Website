#!/usr/bin/env python3
"""Turn an Amazon "All Listings Report" (.txt) into listings.js for the website.

Usage:  python3 tools/import_listings.py path/to/AllListingsReport.txt
        python3 tools/import_listings.py path/to/AllListingsReport.txt "Cherry Red" "Aqua/Yellow"

With color names after the report, only those colors are taken from the report
and every other color in listings.js is left exactly as it is.

Only Active listings are used. Each one is sorted into a product line
(Liquid Glitter or MagSafe), a color and a phone model, read from its title.
The report itself is not stored in this repository.
"""
import csv, json, re, sys
from pathlib import Path

COLORS = ["Purple Butterfly", "Sakura Pink", "Crystal Gem", "Rose Gold", "Green/Orange", "Cherry Red", "Sierra Blue",
          "Aqua/Yellow", "Pink/Purple", "Pink/Aqua", "Aqua/Purple", "Purple/Blue", "Diamond", "Purple", "Clear"]
BRANDS = [("iPhone", "Apple"), ("iPod", "Apple"), ("iPad", "Apple"), ("Galaxy", "Samsung"), ("Samsung", "Samsung"),
          ("Pixel", "Google Pixel"), ("Motorola", "Motorola"), ("Moto", "Motorola")]

# Left out of the website on purpose (owner's choice, 2026-12-02).
EXCLUDE_LINES = {"magsafe"}
EXCLUDE_MODELS = ["Razr"]
# Discontinued colour, only leftover stock (owner's choice, 2026-12-09).
EXCLUDE_COLORS = {"Green/Orange"}


def parse(title):
    head = title.split("|")[0].strip()
    paren = re.search(r"\(([^()]+)\)\s*$", head)
    tail = paren.group(1) if paren and paren.group(1) in COLORS else head
    color = next((c for c in COLORS if tail.endswith(c)), None)
    m = re.search(r"\bfor (.+)", head)
    if not color or not m:
        return None
    dev = m.group(1)
    dev = re.split(r",\s*(?:Cute|Liquid|Glitter|Magnetic|MagSafe|Tempered)| Case with| Magnetic Case|\s*\[", dev)[0]
    if dev.endswith(color):
        dev = dev[: -len(color)]
    dev = re.sub(r"\b(Phone Case|Case Magnetic|Case)\b", "", dev)
    dev = dev.replace("Designed for", "").replace("Samsung Galaxy", "Galaxy").replace("Google Pixel", "Pixel")
    dev = re.sub(r"\s*&\s*", " / ", dev)
    dev = re.sub(r",\s*", " / ", dev.strip(" ,"))
    dev = re.sub(r"\s+", " ", dev).strip(" ,/")
    brand = next((b for key, b in BRANDS if key in dev), "Other")
    line = "magsafe" if "Mag" in title else "glitter"
    return line, color, brand, dev


def main(path, only=()):
    text = Path(path).read_text(encoding="utf-8-sig")
    rows = list(csv.reader(text.splitlines(), delimiter="\t", quoting=csv.QUOTE_NONE))
    head, best, skipped = rows[0], {}, []
    for r in rows[1:]:
        x = dict(zip(head, r))
        if x.get("status") != "Active" or not x.get("price"):
            continue
        p = parse(x["item-name"])
        if not p:
            skipped.append(x["item-name"][:90])
            continue
        if p[0] in EXCLUDE_LINES or p[1] in EXCLUDE_COLORS or any(w in p[3] for w in EXCLUDE_MODELS):
            continue
        # Several listings can cover the same case; keep Amazon-fulfilled first, then the newest.
        rank = (x.get("fulfillment-channel", "").startswith("AMAZON"), x.get("open-date", ""))
        if p not in best or rank > best[p][0]:
            best[p] = (rank, x)
    groups = {}
    for (line, color, brand, dev), (_, x) in best.items():
        groups.setdefault(line + "|" + color, []).append(
            {"brand": brand, "model": dev, "price": float(x["price"]), "asin": x["asin1"]})
    order = ["Apple", "Samsung", "Google Pixel", "Motorola", "Other"]
    for v in groups.values():
        # Newest phones first within each brand.
        v.sort(key=lambda i: (order.index(i["brand"]), -max([int(n) for n in re.findall(r"\d+", i["model"])[:1]] or [0]), i["model"]))
    out = Path(__file__).resolve().parent.parent / "listings.js"
    if only:
        unknown = [c for c in only if c not in COLORS]
        if unknown:
            sys.exit("unknown color: " + ", ".join(unknown))
        old = out.read_text(encoding="utf-8")
        kept = json.loads(old[old.index("{"):old.rindex("}") + 1])
        for key in set(kept) | set(groups):
            if key.split("|")[1] in only:
                kept.pop(key, None)
                if key in groups:
                    kept[key] = groups[key]
        groups = kept
    out.write_text("/* 这个文件由 tools/import_listings.py 根据亚马逊商品报告自动生成，请不要手动修改。 */\n"
                   "window.LISTINGS = " + json.dumps(groups, ensure_ascii=False, indent=1, sort_keys=True) + ";\n", encoding="utf-8")
    print("listings:", sum(len(v) for v in groups.values()), "groups:", {k: len(v) for k, v in sorted(groups.items())})
    print("skipped:", len(skipped), skipped[:10])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
