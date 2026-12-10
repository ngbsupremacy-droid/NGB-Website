"""Cut text-free crops for the home page out of the existing colour photos.
Run from the repo root:  python3 tools/home_crops.py"""
from PIL import Image
C = "media/colors/"
CROPS = {
    # name: (source, box, output width)
    "drift": ("../models/b6ec92cf85", (0, 120, 1000, 690), 1000),
    # 产品细节卡片：边钻款（iPhone 15 那套图，文件在 media/models/）
    "rhinestone": ("../models/84a90251e4", (0, 0, 1000, 700), 800),
    "facedown": ("../models/f654efa2a0", (0, 20, 1000, 720), 800),
    "corner": ("../models/762fdf3685", (0, 80, 1000, 780), 800),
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
