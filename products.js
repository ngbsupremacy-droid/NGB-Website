/*
  店铺信息和商品都写在这个文件里。
  想改店名、价格、商品、亚马逊链接，只需要改这里，保存后刷新网页即可。
*/

window.SHOP = {
  name: "NGB Supremacy",                       // 店铺名称
  eyebrow: "Liquid glitter phone cases",        // 首页大标题上方的小字
  slogan: "Shake it. Watch it sparkle.",        // 首页大标题
  intro: "Quicksand cases filled with floating glitter that drifts every time you move. Made for iPhone and Samsung Galaxy.",
  amazonStore: "https://www.amazon.com/s?me=A1FZ2KABVFZX1L&marketplaceID=ATVPDKIKX0DER", // 你的亚马逊店铺链接
  contact: "",                                  // 页脚联系方式，例如 "hello@example.com"，留空则不显示

  style: "editorial",     // 网站风格：editorial 杂志画报 / noir 暗夜珠宝 / gallery 极简画廊
  showStylePicker: true,  // 页面底部的风格切换条，选定风格后改成 false
};

/*
  每个商品的字段：
  id       网址里用的英文编号，不能重复，只能用小写字母、数字和短横线
  name     商品名称
  price    现价（美元）
  was      原价，没有折扣就删掉这一行
  tag      角标文字（如 New、Best seller），不需要就删掉
  featured 是否显示在首页
  amazon   这个商品的亚马逊购买链接（现在先跳到店铺页，之后换成 "https://www.amazon.com/dp/商品编号"）
  tint     壳身底色
  glitter  流沙亮片的颜色（可以写多个）
  shape    亮片形状：dot 圆点 / star 星星 / heart 爱心
  models   适配机型
  desc     商品介绍
*/
var STORE = window.SHOP.amazonStore; // 还没有单个商品链接时，先跳到店铺页
var MODELS = ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "iPhone 15", "iPhone 14", "Samsung Galaxy S25"];
var SPECS = { "Material": "Soft TPU bumper, clear hard back", "Filling": "Sealed liquid with loose glitter", "Protection": "Raised edges around screen and camera", "Wireless charging": "Compatible" };

window.PRODUCTS = [
  {
    id: "pink-champagne", name: "Pink Champagne", price: 14.99, was: 18.99,
    tag: "Best seller", featured: true, amazon: STORE,
    tint: "#ffd3e2", glitter: ["#ff7fb0", "#ffc4da", "#f6d28b"], shape: "dot",
    models: MODELS, specs: SPECS,
    desc: "Blush pink liquid with champagne gold flakes. Tilt your phone and the glitter slowly settles like a snow globe.",
  },
  {
    id: "lilac-dream", name: "Lilac Dream", price: 14.99,
    featured: true, amazon: STORE,
    tint: "#e6dcff", glitter: ["#a78bfa", "#d8c9ff", "#ffffff"], shape: "star",
    models: MODELS, specs: SPECS,
    desc: "Soft lavender with tiny silver stars. A calm, dreamy colorway that goes with everything.",
  },
  {
    id: "gold-stardust", name: "Gold Stardust", price: 16.99,
    tag: "New", featured: true, amazon: STORE,
    tint: "#fbeccb", glitter: ["#d9a441", "#f3d58a", "#fff6dc"], shape: "star",
    models: MODELS, specs: SPECS,
    desc: "Warm gold stars floating in clear liquid. Looks like jewelry for your phone.",
  },
  {
    id: "ocean-mermaid", name: "Ocean Mermaid", price: 14.99,
    featured: true, amazon: STORE,
    tint: "#cdeff2", glitter: ["#3cc4c9", "#8fd3ff", "#b79cff"], shape: "dot",
    models: MODELS, specs: SPECS,
    desc: "Teal, sky blue and violet glitter that swirls together like light on water.",
  },
  {
    id: "rose-hearts", name: "Rose Gold Hearts", price: 15.99,
    tag: "Best seller", amazon: STORE,
    tint: "#ffe0d6", glitter: ["#e8927c", "#ff9fb5", "#f7c9a8"], shape: "heart",
    models: MODELS, specs: SPECS,
    desc: "Rose gold hearts in a peachy pink liquid. A sweet gift for a best friend, a sister or yourself.",
  },
  {
    id: "aurora", name: "Aurora Holographic", price: 16.99,
    amazon: STORE,
    tint: "#e3f1ff", glitter: ["#7ee8c4", "#8fb8ff", "#f5a3ff", "#fff3a0"], shape: "dot",
    models: MODELS, specs: SPECS,
    desc: "Rainbow holographic flakes that change color as the light moves across them.",
  },
  {
    id: "peach-sunset", name: "Peach Sunset", price: 13.99,
    amazon: STORE,
    tint: "#ffe3cf", glitter: ["#ff9a6b", "#ffc46b", "#ff8fa3"], shape: "dot",
    models: MODELS, specs: SPECS,
    desc: "Peach, coral and golden orange. Warm like the last ten minutes of a beach day.",
  },
  {
    id: "midnight-galaxy", name: "Midnight Galaxy", price: 15.99,
    tag: "New", amazon: STORE,
    tint: "#2b2550", glitter: ["#c7b6ff", "#7fd6ff", "#ffffff", "#ff9fe0"], shape: "star",
    models: MODELS, specs: SPECS,
    desc: "Deep navy liquid with silver and violet stars. The dramatic one.",
  },
];
