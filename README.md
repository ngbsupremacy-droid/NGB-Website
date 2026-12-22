# NGB Supremacy

流沙手机壳店铺网站，包含首页、商品列表和商品详情。每个商品的购买按钮会跳转到亚马逊，网站本身不收款。

纯静态网站（HTML + CSS + JavaScript），不需要安装任何东西。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `index.html` | 网页骨架 |
| `style.css` | 颜色、字体、排版（流光玻璃风格） |
| `products.js` | **店铺名称、所有商品和亚马逊链接**，平时只需要改这个文件 |
| `listings.js` | 每个颜色有哪些机型、价格和亚马逊链接，由商品报告自动生成，不要手动改 |
| `app.js` | 页面切换等交互逻辑 |
| `tools/import_listings.py` | 把亚马逊「所有商品报告」转换成 `listings.js` 的小工具 |

## 怎么预览

把整个文件夹下载到电脑，双击 `index.html` 用浏览器打开即可。

## 怎么改

- 店名、首页文字、每个颜色的名称和介绍：改 `products.js`，文件里有中文说明。
- 商品上新、下架或改价后：从亚马逊卖家后台重新导出「所有商品报告」，然后运行
  `python3 tools/import_listings.py 报告文件.txt`，`listings.js` 会自动更新。只会收录状态为 Active 的商品。
  如果只想更新某几个颜色、其他颜色保持不动，在后面写上亚马逊的颜色名，例如
  `python3 tools/import_listings.py 报告文件.txt "Cherry Red" "Aqua/Yellow"`。

## 图片

- 商品图、场景横幅和色块图都在 `media/colors/` 里，每个颜色一个文件夹（az 青紫、fa 粉青、fz 粉紫、ll 透明银白、pp 紫色、rg 玫瑰金、zl 紫蓝）。
- 来源是桌面「NGB图片素材」里的 iPhone 17e/16e 主图附图、A+ 电脑版定稿和色块图，已缩小成适合网页的大小。
- 选了机型以后，如果素材里有这个机型自己的图，就显示它自己的图（放在 `media/models/`，对应关系记在 `photos.js`）；没有的机型显示 iPhone 17e/16e 的通用图，并在图片下方注明。
- 每个颜色有 7 张商品图和 9 张场景横幅。
- 樱桃红 jh（Cherry Red）和青黄 lh（亚马逊上叫 Aqua/Yellow）已经上架，可以购买。远峰蓝 lan（Sierra Blue）还没有在售的商品，网站上显示 Coming soon，没有购买按钮；它在 `products.js` 里带着 `soon: true`，等新的商品报告里有了它的在售商品，重新导入后会自动变成可购买。
- 绿橙色已淘汰，不在网站上显示（导入工具里的 EXCLUDE_COLORS 会自动跳过它）。

## 社交媒体（Facebook 和 Instagram）

- 页脚的 Instagram、Facebook 图标和首页的「On Instagram」板块：链接写在 `products.js` 最上面的 `instagram`、`facebook` 里，留空就不显示。
- 「On Instagram」板块的四张图是 `media/social/post-1.webp` 到 `post-4.webp`（正方形 640x640）。发了新帖想换图，替换这几个文件即可。
- 给帖子用的专属链接：`ngbsupremacy.com/fit/`（打开后直接到选机型的位置）和 `ngbsupremacy.com/gifts/`（到礼物板块）。它们在 Facebook 上分享时有各自的预览图（`media/share-fit.jpg`、`media/share-gifts.jpg`，用 `node tools/share_images.js` 重新生成）。首页的预览图是 `media/share.jpg`。
- Meta Pixel：在 `products.js` 的 `metaPixelId` 里填上 Pixel 编号才会启用，留空时网站不加载任何追踪代码。启用后会记录页面浏览、查看商品和点击去亚马逊的次数，页脚会自动加一句说明。
