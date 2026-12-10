"""Cut text-free crops for the home page out of the existing colour photos.
Run from the repo root:  python3 tools/home_crops.py"""
from PIL import Image
C = "media/colors/"
CROPS = {
    # name: (source, box, output width)
    "drift": ("fa/p3", (0, 150, 1100, 770), 1100),
    "edge": ("fa/p4", (0, 0, 1100, 770), 800),
    "facedown": ("fa/p5", (0, 0, 1100, 770), 800),
    "corner": ("fa/p6", (0, 100, 1100, 870), 800),
    "moment-fa": ("fa/a6", (0, 0, 1100, 600), 1100),
    "moment-fz": ("fz/a7", (0, 0, 1020, 600), 1020),
    "moment-rg": ("rg/a7", (585, 0, 1464, 600), 879),
    "moment-zl": ("zl/a7", (0, 0, 885, 600), 885),
    "moment-ll": ("ll/a8", (545, 0, 1464, 600), 919),
    "moment-pp": ("pp/a9", (340, 0, 1464, 600), 1124),
    "moment-az": ("az/a8", (560, 0, 1464, 390), 904),
    "gift-1": ("fa/a5", (519, 0, 821, 600), 302),
    "gift-2": ("fa/a5", (835, 0, 1142, 600), 307),
    "gift-3": ("fa/a5", (1153, 0, 1464, 600), 311),
}
for name, (s, box, w) in CROPS.items():
    im = Image.open(C + s + ".webp").convert("RGB").crop(box)
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save("media/home/" + name + ".webp", quality=84, method=6)
    print(name, im.size)
