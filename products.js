/*
  店铺信息和商品都写在这个文件里。
  想改店名、价格、商品，只需要改这里，保存后刷新网页即可。
*/

window.SHOP = {
  name: "NGB 手机壳",            // 店铺名称
  slogan: "好看，也经得起摔",      // 首页大标题
  intro: "液态硅胶、透明防摔、芳纶纤维，适配 iPhone、华为、小米、三星主流机型。",
  freeShippingOver: 99,           // 满多少元包邮
  shippingFee: 8,                 // 不满包邮时的运费
  contact: "微信：请在 products.js 里填写", // 页脚联系方式
};

/*
  每个商品的字段：
  id       网址里用的英文编号，不能重复，只能用小写字母、数字和短横线
  name     商品名称
  price    现价（元）
  was      原价（元），没有折扣就删掉这一行
  material 材质
  tag      角标文字（如 新品、热卖），不需要就删掉
  featured 是否显示在首页
  pattern  图案：solid 纯色 / gradient 渐变 / stripes 条纹 / dots 波点 / grid 格子 / wave 波浪 / clear 透明
  c1, c2   主色和辅色
  models   可选机型
  desc     商品介绍
  specs    规格参数
*/
window.PRODUCTS = [
  {
    id: "silicone-sky",
    name: "液态硅胶壳 · 晴空蓝",
    price: 59, was: 79,
    material: "液态硅胶",
    tag: "热卖", featured: true,
    pattern: "solid", c1: "#5b8def", c2: "#3f6fd8",
    models: ["iPhone 16 Pro", "iPhone 16", "iPhone 15 Pro", "华为 Mate 70", "小米 15"],
    desc: "亲肤手感，不沾指纹。内衬超细纤维绒布，装卸不刮花机身。",
    specs: { "材质": "液态硅胶 + 超细纤维内衬", "厚度": "1.8 mm", "重量": "约 32 g", "无线充电": "支持" },
  },
  {
    id: "clear-armor",
    name: "透明防摔壳 · 气囊四角",
    price: 39,
    material: "TPU + PC",
    featured: true,
    pattern: "clear", c1: "#dfe7f2", c2: "#9fb2cc",
    models: ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "三星 Galaxy S25", "小米 15"],
    desc: "四角加厚气囊，镜头和屏幕边缘高出 1 mm。透明背板，露出手机原色。",
    specs: { "材质": "TPU 软边 + PC 硬背板", "厚度": "2.0 mm", "重量": "约 28 g", "无线充电": "支持" },
  },
  {
    id: "aramid-black",
    name: "芳纶纤维壳 · 斜纹黑",
    price: 129, was: 159,
    material: "芳纶纤维",
    tag: "新品", featured: true,
    pattern: "stripes", c1: "#22262e", c2: "#3a404b",
    models: ["iPhone 16 Pro Max", "iPhone 16 Pro", "华为 Mate 70 Pro", "三星 Galaxy S25 Ultra"],
    desc: "600D 芳纶纤维编织，薄到几乎感觉不到壳的存在。内置磁环，可吸附磁吸配件。",
    specs: { "材质": "600D 芳纶纤维", "厚度": "0.7 mm", "重量": "约 12 g", "磁吸": "支持" },
  },
  {
    id: "gradient-sunset",
    name: "渐变磨砂壳 · 落日橙",
    price: 49,
    material: "磨砂 PC",
    featured: true,
    pattern: "gradient", c1: "#ff8a5c", c2: "#ffd166",
    models: ["iPhone 16", "iPhone 15", "小米 15", "小米 14", "华为 Pura 70"],
    desc: "磨砂表面，防滑不留指纹。由橙到黄的渐变，每个角度颜色都不一样。",
    specs: { "材质": "磨砂 PC 硬壳", "厚度": "1.2 mm", "重量": "约 20 g", "无线充电": "支持" },
  },
  {
    id: "dots-mint",
    name: "波点软壳 · 薄荷绿",
    price: 35,
    material: "TPU",
    pattern: "dots", c1: "#8fd9c0", c2: "#ffffff",
    models: ["iPhone 16", "iPhone 15", "iPhone 14", "小米 15", "三星 Galaxy S25"],
    desc: "柔软 TPU，容易装卸。白色小波点，清爽不花哨。",
    specs: { "材质": "TPU 软壳", "厚度": "1.5 mm", "重量": "约 24 g", "无线充电": "支持" },
  },
  {
    id: "grid-cream",
    name: "格纹软壳 · 奶油棋盘",
    price: 35,
    material: "TPU",
    tag: "热卖",
    pattern: "grid", c1: "#f3e6c8", c2: "#c98f5a",
    models: ["iPhone 16 Pro", "iPhone 16", "iPhone 15", "华为 nova 13"],
    desc: "经典棋盘格，图案采用模内印刷，不易磨损掉色。",
    specs: { "材质": "TPU 软壳", "厚度": "1.5 mm", "重量": "约 24 g", "无线充电": "支持" },
  },
  {
    id: "wave-lilac",
    name: "波浪纹壳 · 丁香紫",
    price: 45,
    material: "磨砂 PC",
    pattern: "wave", c1: "#b9a6f5", c2: "#e9e2ff",
    models: ["iPhone 16 Pro", "iPhone 16", "华为 Pura 70", "小米 15", "三星 Galaxy S25"],
    desc: "背面有细微的波浪凹凸纹理，握持更稳，看起来也更有层次。",
    specs: { "材质": "磨砂 PC 硬壳", "厚度": "1.3 mm", "重量": "约 21 g", "无线充电": "支持" },
  },
  {
    id: "silicone-rose",
    name: "液态硅胶壳 · 蔷薇粉",
    price: 59,
    material: "液态硅胶",
    pattern: "solid", c1: "#f29bb3", c2: "#e57f9c",
    models: ["iPhone 16 Pro", "iPhone 16", "iPhone 15 Pro", "华为 Mate 70", "小米 15"],
    desc: "和晴空蓝同款，换了温柔的蔷薇粉。亲肤手感，不沾指纹。",
    specs: { "材质": "液态硅胶 + 超细纤维内衬", "厚度": "1.8 mm", "重量": "约 32 g", "无线充电": "支持" },
  },
];
