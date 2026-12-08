/*
  店铺信息和每个颜色系列的介绍写在这个文件里。
  每个颜色下面有哪些机型、价格和亚马逊链接，来自 listings.js（由亚马逊商品报告自动生成）。
*/

window.SHOP = {
  name: "NGB Supremacy",                       // 店铺名称
  eyebrow: "Liquid glitter phone cases",        // 首页大标题上方的小字
  slogan: "Shake it. Watch it sparkle.",        // 首页大标题
  intro: "Quicksand cases filled with floating glitter that drifts every time you move. Made for iPhone, Samsung Galaxy and Google Pixel.",
  amazonStore: "https://www.amazon.com/s?me=A1FZ2KABVFZX1L&marketplaceID=ATVPDKIKX0DER", // 你的亚马逊店铺链接
  contact: "",                                  // 页脚联系方式，例如 "hello@example.com"，留空则不显示
  pricesAsOf: "December 2, 2026",               // 价格来自哪一天的商品报告
};

/*
  每个颜色系列的字段：
  key      对应 listings.js 里的分组，格式是「glitter|亚马逊上的颜色名」，不要改
  name     网站上显示的名称
  featured 是否显示在首页
  photos   图片文件夹的名字（media/colors/ 里面），不要改
  shots    商品图张数，scenes 场景横幅张数，不要改
  tint     颜色的浅底色
  glitter  这个颜色的代表色（可以写多个）
  desc     介绍文字
*/
window.DESIGNS = [
  { key: "glitter|Pink/Purple", photos: "fz", shots: 7, scenes: 9, name: "Pink & Purple", featured: true,
    tint: "#f7dcf3", glitter: ["#ff7fc0", "#a98bf5", "#ffd0ea"], shape: "dot",
    desc: "Pink and purple glitter that swirls together and slowly settles, like a snow globe for your phone." },
  { key: "glitter|Pink/Aqua", photos: "fa", shots: 7, scenes: 9, name: "Pink & Aqua", featured: true,
    tint: "#e6f4f7", glitter: ["#ff86bd", "#4fd0d6", "#ffffff"], shape: "dot",
    desc: "Bubblegum pink meets cool aqua. Tilt your phone and watch the two colors drift past each other." },
  { key: "glitter|Aqua/Purple", photos: "az", shots: 7, scenes: 9, name: "Aqua & Purple", featured: true,
    tint: "#e0f1fb", glitter: ["#45c8d8", "#9d83f2", "#c9f2f5"], shape: "dot",
    desc: "Aqua and violet glitter with a mermaid feel, floating in clear liquid." },
  { key: "glitter|Rose Gold", photos: "rg", shots: 7, scenes: 9, name: "Rose Gold", featured: true,
    tint: "#ffe3da", glitter: ["#e8927c", "#f7c9a8", "#ffd9c9"], shape: "star",
    desc: "Warm rose gold glitter. The one that goes with everything." },
  { key: "glitter|Purple/Blue", photos: "zl", shots: 7, scenes: 9, name: "Purple & Blue",
    tint: "#e3e1ff", glitter: ["#8f6cf0", "#4f8dff", "#d6ccff"], shape: "dot",
    desc: "Deep purple fading into blue, like the sky just after sunset." },
  { key: "glitter|Crystal Gem", photos: "ll", shots: 7, scenes: 9, name: "Crystal Gem",
    tint: "#eef3ff", glitter: ["#8fd3ff", "#f5a3ff", "#fff3a0", "#7ee8c4"], shape: "star",
    desc: "Gem-like sparkles in a clear case that lets your phone's own color show through." },
  { key: "glitter|Green/Orange", photos: "ot", shots: 1, scenes: 0, name: "Green & Orange",
    tint: "#ebf7e0", glitter: ["#6fcf7a", "#ff9d4d", "#ffe08a"], shape: "dot",
    desc: "A bright, citrusy mix of green and orange glitter." },
  { key: "glitter|Purple", photos: "pp", shots: 7, scenes: 9, name: "Purple",
    tint: "#ece2ff", glitter: ["#9a6cf0", "#c9b3ff", "#ffffff"], shape: "dot",
    desc: "All-purple liquid glitter." },
];
