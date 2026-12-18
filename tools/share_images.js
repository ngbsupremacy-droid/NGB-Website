/* 生成 /fit/ 和 /gifts/ 两个专属链接的分享预览图（1200x630）。
   在项目根目录运行：node tools/share_images.js（需要 playwright） */
const { chromium } = require("playwright");
const path = require("path");
const root = "file://" + path.resolve(__dirname, "..") + "/";
const CARDS = [
  { out: "share-fit", eyebrow: "Find your fit", title: "Your phone.<br>Your color.", sub: "For iPhone, Samsung Galaxy and Google Pixel", imgs: ["colors/fz/thumb.webp", "colors/fa/thumb.webp", "colors/az/thumb.webp"] },
  { out: "share-gifts", eyebrow: "The gift edit", title: "A gift she'll use<br>every day.", sub: "Liquid glitter phone cases, delivered by Amazon", imgs: ["colors/rg/thumb.webp", "models/65c5351d16.webp", "colors/fz/thumb.webp"] },
];
const page = (c) => `<!DOCTYPE html><html><head><base href="${root}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:Outfit,sans-serif;color:#2b2350;background:linear-gradient(120deg,#ffd3ea,#dcd4ff 35%,#c8efff 75%,#fff1c7);display:flex;align-items:center;padding:0 46px 0 72px;gap:20px}
.copy{flex:1;display:flex;flex-direction:column;gap:22px}
.logo{display:flex;align-items:center;gap:16px;font-size:30px;font-weight:500;margin-bottom:26px}
.logo img{width:56px;height:56px;border-radius:50%}
.eye{font-size:17px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#c2408f}
h1{font-size:66px;font-weight:300;line-height:1.08;letter-spacing:-.02em}
p{font-size:23px}
.pics{position:relative;width:560px;height:440px;flex:none}
.pics img{position:absolute;width:172px;height:172px;object-fit:contain;background:#fff;border:10px solid rgba(255,255,255,.92);border-radius:30px;box-shadow:0 24px 50px rgba(90,60,160,.2)}
.pics img:nth-child(1){left:0;top:170px}.pics img:nth-child(2){left:192px;top:76px}.pics img:nth-child(3){left:384px;top:190px}
</style></head><body><div class="copy"><div class="logo"><img src="media/logo.png">NGB Supremacy</div>
<span class="eye">${c.eyebrow}</span><h1>${c.title}</h1><p>${c.sub}</p></div>
<div class="pics">${c.imgs.map((i) => `<img src="media/${i}">`).join("")}</div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const c of CARDS) {
    const f = path.resolve(__dirname, "..", "_share.html");
    require("fs").writeFileSync(f, page(c));
    await p.goto("file://" + f, { waitUntil: "networkidle" });
    await p.screenshot({ path: path.resolve(__dirname, "..", "media", c.out + ".jpg"), type: "jpeg", quality: 88 });
    require("fs").unlinkSync(f);
  }
  await b.close();
})();
