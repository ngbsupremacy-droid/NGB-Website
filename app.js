/* 网站的全部交互逻辑。一般不需要修改这个文件。
   店铺信息和颜色介绍在 products.js，机型、价格和亚马逊链接在 listings.js */
(function () {
  "use strict";
  var SHOP = window.SHOP, LISTINGS = window.LISTINGS || {};
  var app = document.getElementById("app");
  var LINES = { glitter: "Liquid Glitter", magsafe: "MagSafe" };
  var view = { line: "all", model: "", brand: "" };
  /* 机型排序用：品牌顺序、三星系列顺序、同一代里的先后 */
  var BRANDS = ["Apple", "Samsung", "Google Pixel", "Motorola", "Other"];
  var SERIES = ["Galaxy S", "Galaxy Z", "Galaxy Note", "Galaxy A"];
  var TIERS = ["Pro Max", "Ultra", "Pro XL", "Pro", "Plus", "Air", "Edge"];
  var SHOTS = [1, 3, 4, 5, 6, 7, 8];   /* 商品图的编号：p1.webp、p3.webp…… */
  var SHOT_ALT = { 1: "case with screen protector, ring holder and wrist strap", 2: "compatible phone models", 3: "glitter drifting in three stages", 4: "close-up of the case edge", 5: "case lying face down on its raised edge", 6: "close-up of the cushioned corner", 7: "case held in hand", 8: "everything that comes in the box" };

  /* 把颜色介绍和亚马逊商品数据合并成网站上的商品 */
  var PRODUCTS = window.DESIGNS.map(function (d) {
    var v = LISTINGS[d.key] || [];
    return {
      id: d.key.toLowerCase().replace(/[^a-z0-9]+/g, "-"), line: d.key.split("|")[0], color: d.key.split("|")[1],
      name: d.name, featured: d.featured, soon: !!d.soon && !v.length, tint: d.tint, glitter: d.glitter, desc: d.desc,
      photos: d.photos, shots: SHOTS.slice(0, d.shots || 0), scenes: d.scenes || 0,
      variants: newestFirst(v), from: Math.min.apply(null, v.map(function (x) { return x.price; })),
    };
  }).filter(function (p) { return p.variants.length || p.soon; });
  var LIVE = PRODUCTS.filter(function (p) { return !p.soon; });
  var COUNT = PRODUCTS.reduce(function (n, p) { return n + p.variants.length; }, 0);

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return "$" + Number(n).toFixed(2); }
  function find(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  /* 固定的“随机数”，保证同一个商品每次画出来的亮片位置都一样 */
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6d2b79f5; var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 商品图片：来自 media/colors/<颜色代码>/ ---------- */
  function src(p, file) { return "media/colors/" + p.photos + "/" + file + ".webp"; }
  /* 某个颜色在某个机型下要显示的图片。own: "full" 有整套专属图 / "part" 只有一张专属图 / "" 用通用图 */
  var GENERIC = "iPhone 17e / iPhone 16e";   /* 通用图拍的是这个机型 */
  function photosFor(p, model) {
    var generic = p.shots.map(function (n) { return { n: n, src: src(p, "p" + n) }; });
    var mine = ((window.MODEL_PHOTOS || {})[p.photos] || {})[model] || [];
    mine = mine.map(function (x) { return { n: x[0], src: "media/models/" + x[1] + ".webp" }; });
    if (mine.length >= 7) return { list: mine, own: "full" };
    if (model === GENERIC && p.shots.length > 1) return { list: generic, own: "full" };
    if (mine.length) return { list: mine.concat(generic), own: "part" };
    return { list: generic, own: "" };
  }
  function thumb(p) {
    var ph = view.model ? photosFor(p, view.model) : null;
    if (ph && ph.own === "full" && view.model !== GENERIC) return '<img class="photo" src="' + ph.list[0].src + '" alt="' + esc(p.name + " liquid glitter case for " + label(view.model)) + '" width="1000" height="1000" loading="lazy">';
    return '<img class="photo" src="' + src(p, "thumb") + '" alt="' + esc(p.name) + ' liquid glitter case" width="560" height="560" loading="lazy">';
  }

  function variant(p, model) { return p.variants.filter(function (v) { return v.model === model; })[0]; }
  function amazon(v) { return "https://www.amazon.com/dp/" + v.asin; }
  /* 机型名称只在显示时整理写法（数据里的原名不动，图片和链接都靠原名对应） */
  var NICE = { "iPhone 5/5S/SE 1st Gen 2016": "iPhone 5 / 5s / SE (1st Gen)", "iPhone 8 Plus/7 Plus/6S Plus/6 Plus": "iPhone 8 Plus / 7 Plus / 6s Plus / 6 Plus",
    "iPhone SE (3rd/2nd Gen)/8/7/6/6S": "iPhone SE (3rd/2nd Gen) / 8 / 7 / 6s / 6", "iPhone Xs / iPhone X (10)": "iPhone Xs / X" };
  function label(m) {
    return NICE[m] || m.replace(/\+ Plus/g, "+").replace(/ \/ iPhone /g, " / ").replace(/(\S)\/(?!\d(?:st|nd|rd|th))(\S)/g, "$1 / $2");
  }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  /* 机型下拉菜单：按品牌分组 */
  /* ---------- 机型选择：先选品牌，再选机型（新款在前） ---------- */
  function rank(model) {
    var series = 0, m = /\d+/.exec(model), n = m ? Number(m[0]) : 0, tier = TIERS.length;
    SERIES.forEach(function (x, i) { if (model.indexOf(x) === 0) series = i; });
    if (/^iPhone X/.test(model)) n = 10;
    else if (/^iPhone Air/.test(model)) n = 17;
    else if (/^iPhone SE/.test(model)) n = 8;
    else if (/^iPod/.test(model)) n = 0;
    TIERS.some(function (x, i) { if (model.indexOf(x) >= 0) { tier = i; return true; } });
    return [series, -n, tier];
  }
  function newestFirst(list) {
    return list.map(function (v, i) { return { v: v, r: rank(v.model), i: i }; }).sort(function (a, b) {
      return BRANDS.indexOf(a.v.brand) - BRANDS.indexOf(b.v.brand) || a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.r[2] - b.r[2] || a.i - b.i;
    }).map(function (x) { return x.v; });
  }
  function brandOf(list, model) { var v = list.filter(function (x) { return x.model === model; })[0]; return v ? v.brand : ""; }
  /* id: 下拉菜单的名字；list: 可选的机型；selected: 已选机型；first: 没选时显示的文字（留空表示必须选一个） */
  function picker(id, list, selected, first) {
    var brands = BRANDS.filter(function (b) { return list.some(function (v) { return v.brand === b; }); });
    /* 没选品牌时（只在首页和商品列表页会出现）：品牌按钮都不亮，下拉菜单按品牌分组列出全部机型 */
    var brand = brandOf(list, selected) || (brands.indexOf(view.brand) >= 0 ? view.brand : (first ? "" : brands[0]));
    function options(b) {
      var seen = {};
      return list.filter(function (v) { if (v.brand !== b || seen[v.model]) return false; seen[v.model] = 1; return true; }).map(function (v) {
        return '<option value="' + esc(v.model) + '"' + (v.model === selected ? " selected" : "") + ">" + esc(label(v.model)) + "</option>";
      }).join("");
    }
    return '<div class="picker" data-picker="' + id + '"><div class="brands" role="group" aria-label="Phone brand">' + brands.map(function (b) {
      return '<button type="button" class="chip" data-brand="' + esc(b) + '" aria-pressed="' + (b === brand) + '">' + esc(b) + "</button>";
    }).join("") + '</div><select id="' + id + '" aria-label="' + esc(brand || "Phone") + ' model">' +
      (first ? '<option value="">' + esc(first) + "</option>" : "") +
      (brand ? options(brand) : brands.map(function (b) { return '<optgroup label="' + esc(b) + '">' + options(b) + "</optgroup>"; }).join("")) + "</select></div>";
  }
  var ALL_MODELS = (function () {
    var seen = {}, out = [];
    PRODUCTS.forEach(function (p) { p.variants.forEach(function (v) { if (!seen[v.model]) { seen[v.model] = 1; out.push(v); } }); });
    return newestFirst(out);
  })();

  function cardPrice(p) {
    var v = view.model && variant(p, view.model);
    return '<span class="price">' + (v ? money(v.price) : "from " + money(p.from)) + "</span>";
  }
  function card(p) {
    if (p.soon) return '<a class="card" href="#p-' + p.id + '"><div class="card-art"><span class="tag">Coming soon</span>' + thumb(p) + "</div><h3>" + esc(p.name) + '</h3><span class="fit-count">New color</span></a>';
    return '<a class="card" href="#p-' + p.id + '">' +
      '<div class="card-art">' + thumb(p) + "</div>" +
      "<h3>" + esc(p.name) + "</h3>" + cardPrice(p) +
      '<span class="fit-count">' + plural(p.variants.length, "phone model") + "</span></a>";
  }
  function swatch(p) {
    return '<img class="swatch" src="' + src(p, "swatch") + '" alt="" width="200" height="200" loading="lazy">';
  }
  function icon(d) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  /* 视频：静音自动循环播放；如果访客的设备设置了“减少动态效果”，改为手动点击播放 */
  var CALM = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !!(navigator.connection && navigator.connection.saveData);
  var WATCH = !!window.IntersectionObserver;   /* 视频滚动到眼前才开始下载和播放，滚走就暂停，省流量 */
  function video(name, label) {
    return '<video src="media/' + name + '.mp4" poster="media/' + name + '.jpg" aria-label="' + esc(label) + '" muted loop playsinline preload="none"' + (CALM ? " controls" : WATCH ? "" : " autoplay") + "></video>";
  }
  function startVideos() {
    if (CALM || !WATCH) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) { e.target.pause(); return; }
        var playing = e.target.play(); if (playing && playing.catch) playing.catch(function () {});
      });
    }, { threshold: 0.25 });
    [].forEach.call(document.querySelectorAll("video"), function (v) { io.observe(v); });
  }
  /* 横向滑动区的标题：手机上提示滑动，电脑上给左右箭头 */
  function railHead(title) {
    return '<div class="section-head"><h2>' + title + '</h2><span class="muted swipe">Swipe to explore</span>' +
      '<span class="rail-nav"><button type="button" data-rail="-1" aria-label="Previous">←</button><button type="button" data-rail="1" aria-label="Next">→</button></span></div>';
  }

  /* ---------- 页面 ---------- */
  function home() {
    var f = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 4);
    /* 首页的推荐商品始终显示通用图和起步价，不受之前选过的机型影响 */
    var chosen = view.model; view.model = ""; var favorites = f.map(card).join(""); view.model = chosen;
    /* 首页的 Pink & Aqua 用边钻款的主图（目前只有这个颜色有边钻款的图） */
    favorites = favorites.replace("media/colors/fa/thumb.webp", "media/models/65c5351d16.webp");
    return '<section class="hero" id="hero"><canvas id="glitter" aria-hidden="true"></canvas><div class="wrap hero-row">' +
      '<div class="glass hero-panel"><span class="eyebrow">' + esc(SHOP.eyebrow) + "</span><h1><span>" + esc(SHOP.slogan).replace(/\. /g, ".</span> <span>") + "</span></h1><p>" + esc(SHOP.intro) + "</p>" +
      '<div class="hero-actions"><a class="btn" href="#shop">Shop all cases</a><a class="btn ghost" href="' + esc(SHOP.amazonStore) + '" target="_blank" rel="noopener">Amazon store ↗</a></div>' +
      '<span class="hint">Move your cursor across the glitter to stir it.</span></div>' +
      '<div class="hero-video">' + video("glitter-studio", "NGB Supremacy liquid glitter cases in pink, aqua and purple") + "</div></div></section>" +
      '<div class="wrap">' +
      '<section class="glass finder" id="fit"><div><h2>Find cases for your phone</h2><p class="muted">' + LIVE.length + " colors across " + ALL_MODELS.length + " phone models.</p></div>" +
      picker("finder", ALL_MODELS, "", "Choose your model") + "</section>" +
      '<section class="section"><div class="section-head"><h2>Our favorites</h2><a href="#shop">See all colors</a></div>' +
      '<div class="grid">' + favorites + "</div></section>" +
      drift() + features() + moments() +
      '<section class="section reveal"><div class="section-head"><h2>Shop by color</h2><a href="#shop">See all cases</a></div><div class="swatches">' +
      PRODUCTS.map(function (p) { return '<a href="#p-' + p.id + '">' + swatch(p) + "<span>" + esc(p.name) + "</span></a>"; }).join("") + "</div></section>" +
      gifts() + comingSoon() +
      '<section class="story reveal"><div class="story-video">' + video("glitter-outdoors", "Liquid glitter cases held up outdoors") + "</div>" +
      '<div class="story-copy"><span class="eyebrow">Out and about</span><h2>Sparkle wherever you go</h2><p>Every tilt, tap and turn sets the glitter drifting again. No two moments look the same.</p>' +
      '<a class="btn" href="#shop">Find your color</a></div></section>' +
      steps() + about() + instagram() + faq() +
      '<section class="glass cta reveal"><h2>Ready to sparkle?</h2><p>Every case ships from our Amazon store.</p>' +
      '<div class="hero-actions"><a class="btn" href="#shop">Shop all cases</a><a class="btn ghost" href="' + esc(SHOP.amazonStore) + '" target="_blank" rel="noopener">Visit our Amazon store ↗</a></div></section></div>';
  }

  /* ---------- 首页的内容板块 ---------- */
  function pic(name, alt, w, h) { return '<img src="media/home/' + name + '.webp" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" loading="lazy">'; }
  function head(eyebrow, title, text) {
    return '<div class="intro"><span class="eyebrow">' + eyebrow + "</span><h2>" + title + "</h2>" + (text ? "<p>" + text + "</p>" : "") + "</div>";
  }
  /* 流沙怎么动：一张三连图配三步说明 */
  function drift() {
    return '<section class="section reveal">' + head("The liquid glitter", "Shake it. Watch it drift.", "Every case is filled with clear liquid, tiny hearts and fine glitter. Move your phone and the whole scene comes alive.") +
      '<div class="glass drift">' + pic("drift", "Three Pink & Aqua cases showing the glitter at rest, mid-shake and settling", 1000, 570) +
      "<ol><li><strong>At rest</strong><span>Tiny hearts gather at the base.</span></li>" +
      "<li><strong>With a shake</strong><span>Hearts and glitter swirl up through the color.</span></li>" +
      "<li><strong>A moment later</strong><span>Everything drifts down and slowly settles.</span></li></ol></div></section>";
  }
  /* 产品细节：四张卡片 */
  function features() {
    function f(img, alt, title, text, cls) {
      return '<article class="feature' + (cls || "") + '">' + img + "<div><h3>" + title + "</h3><p>" + text + "</p></div></article>";
    }
    return '<section class="section reveal">' + head("The details", "Pretty, with a point.", "The sparkle is the fun part. The rest is there for everyday life.") +
      '<div class="features">' +
      f(pic("rhinestone", "Close-up of the rhinestones around the case edge", 800, 560), "", "Rhinestone edge", "Faceted rhinestones run around the sides and catch the light.") +
      f(pic("facedown", "Case lying face down on its raised edge", 800, 560), "", "Raised edges", "Lay your phone face down and the case edge meets the table first.") +
      f(pic("corner", "Case corner touching down on a clay court", 800, 560), "", "Corner protection", "Corners that wrap around your phone for everyday bumps.") +
      f('<img class="contain" src="media/models/65c5351d16.webp" alt="Rhinestone-edge case with screen protector, ring holder and wrist strap" width="1000" height="1000" loading="lazy">', "", "Extras in the box", "Most cases come with a screen protector, a cat-ear ring holder and a wrist strap.") +
      "</div></section>";
  }
  /* 生活场景：从各颜色的场景图里裁出不带字的照片，用网站自己的字体和标签 */
  var MOMENTS = [["fa", "Golden hour"], ["fz", "At the flower shop"], ["rg", "One more page"], ["zl", "Coffee and a sketch"], ["ll", "Barefoot at dusk"], ["pp", "By the sea"], ["az", "The last light"]];
  function moments() {
    var tiles = MOMENTS.map(function (m) {
      var p = PRODUCTS.filter(function (q) { return q.photos === m[0]; })[0];
      if (!p) return "";
      return '<a class="moment" href="#p-' + p.id + '">' + pic("moment-" + m[0], p.name + " case, " + m[1].toLowerCase(), 1100, 600) +
        "<span><strong>" + m[1] + "</strong>" + esc(p.name) + " →</span></a>";
    }).join("");
    return '<section class="section reveal">' + head("Everyday moments", "Every color has a story.", "From first coffee to last light. Tap a moment to meet its color.") + '<div class="moments">' + tiles + "</div></section>";
  }
  /* 社交媒体：图标和首页的 Instagram 板块 */
  var SOCIAL_ICONS = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>',
    facebook: '<circle cx="12" cy="12" r="9.5"/><path d="M13 21.4v-8.2h2.6l.4-3H13V8.6c0-.9.4-1.5 1.6-1.5H16V4.5c-.5-.1-1.3-.2-2.1-.2-2.2 0-3.7 1.3-3.7 3.8v2.1H8v3h2.2v8.2"/>'
  };
  function socialLinks() {
    return [["instagram", "Instagram"], ["facebook", "Facebook"]].filter(function (s) { return SHOP[s[0]]; }).map(function (s) {
      return '<a href="' + esc(SHOP[s[0]]) + '" target="_blank" rel="noopener" aria-label="' + esc(SHOP.name) + " on " + s[1] + '">' + icon(SOCIAL_ICONS[s[0]]) + "</a>";
    }).join("");
  }
  /* 首页的 Instagram 板块：图片是 media/social/ 里的 post-1 到 post-4（发了新帖后替换这几张图即可） */
  var POSTS = ["Pink and aqua case held up on a tennis court", "Three pink and aqua liquid glitter cases", "Glitter hearts drifting inside the case", "Rhinestone edge close-up"];
  function instagram() {
    if (!SHOP.instagram) return "";
    return '<section class="section reveal" id="instagram"><div class="section-head"><div class="intro"><span class="eyebrow">On Instagram</span><h2>Follow the sparkle.</h2>' +
      "<p>New colors, close-ups and behind the scenes. Come say hi at " + esc(SHOP.instagramHandle) + ".</p></div>" +
      '<a class="btn" href="' + esc(SHOP.instagram) + '" target="_blank" rel="noopener">Follow ' + esc(SHOP.instagramHandle) + " ↗</a></div>" +
      '<div class="insta">' + POSTS.map(function (alt, i) {
        return '<a href="' + esc(SHOP.instagram) + '" target="_blank" rel="noopener"><img src="media/social/post-' + (i + 1) + '.webp" alt="' + esc(alt) + '" width="640" height="640" loading="lazy"></a>';
      }).join("") + "</div></section>";
  }
  /* 礼物专题 */
  function gifts() {
    return '<section class="glass gift reveal" id="gifts"><div class="gift-copy"><span class="eyebrow">The gift edit</span><h2>A gift she\'ll use every day.</h2>' +
      "<p>For her birthday, a sweet surprise, or just because. A little sparkle she'll carry everywhere.</p>" +
      '<ul class="pills"><li>Birthdays</li><li>Just because</li><li>For her</li></ul>' +
      '<a class="btn" href="#shop">Find her color</a></div>' +
      '<div class="gift-photos">' + pic("gift-1", "Girl unwrapping a gift", 302, 600) + pic("gift-2", "Woman holding a small gift box", 307, 600) + pic("gift-3", "Mother and daughter hugging beside a gift", 311, 600) + "</div></section>";
  }
  /* 即将上架的新颜色 */
  function comingSoon() {
    var list = PRODUCTS.filter(function (p) { return p.soon; });
    if (!list.length) return "";
    return '<section class="section split reveal">' + head(list.length === 1 ? "New color" : "New colors", "Coming soon.", plural(list.length, "new color") + " on the way to our Amazon store.") +
      '<div class="grid three">' + list.map(card).join("") + "</div></section>";
  }
  /* 怎么买：三步 */
  function steps() {
    return '<section class="section reveal">' + head("How it works", "Yours in three steps.") + '<ol class="steps">' +
      "<li><strong>Pick your color</strong><span>" + LIVE.length + " colors to choose from, each with its own glitter mix.</span></li>" +
      "<li><strong>Choose your phone</strong><span>Cases for " + ALL_MODELS.length + " iPhone, Samsung Galaxy and Google Pixel models.</span></li>" +
      "<li><strong>Buy on Amazon</strong><span>Tap Buy on Amazon and finish your order there. Amazon handles payment and delivery.</span></li></ol></section>";
  }
  /* 品牌故事 */
  function about() {
    var soonCount = PRODUCTS.length - LIVE.length;
    return '<section class="glass about reveal" id="story"><div class="about-copy"><span class="eyebrow">Our story</span><h2>A little joy, every time you pick up your phone.</h2>' +
      "<p>At " + esc(SHOP.name) + " we make one thing: liquid glitter phone cases. Your phone is the thing you reach for most in a day, so we think it should make you smile.</p>" +
      "<p>That's why every case holds its own little world of hearts and glitter that never settles the same way twice, wrapped in cushioned corners and raised edges so it's ready for real life.</p></div>" +
      '<dl class="stats"><div><dt>' + LIVE.length + "</dt><dd>colors to choose from</dd></div>" +
      "<div><dt>" + ALL_MODELS.length + "</dt><dd>phone models covered</dd></div>" +
      (soonCount ? "<div><dt>" + soonCount + "</dt><dd>new color" + (soonCount === 1 ? "" : "s") + " on the way</dd></div>" : "") +
      "<div><dt>3</dt><dd>extras in most boxes</dd></div></dl></section>";
  }
  /* 常见问题：只写确定的事实 */
  var FAQ = [
    ["How do I order?", 'Pick a color, choose your phone model and tap Buy on Amazon. You finish your order on our Amazon listing, so payment, delivery and returns are all handled by Amazon.'],
    ["Which phones do you make cases for?", "iPhone, Samsung Galaxy and Google Pixel, including many older models. Use the phone finder at the top of this page to see every color available for yours."],
    ["Does the glitter really move?", "Yes. Each case is filled with clear liquid, so the hearts and glitter float, swirl and slowly settle every time you move your phone."],
    ["What comes in the box?", "Most cases come with a screen protector, a cat-ear ring holder and a wrist strap. The Amazon listing for your phone model shows exactly what is included."],
    ["How does the case protect my phone?", "The corners are cushioned for everyday bumps, and the edges are raised around the screen and camera, so they sit off the table when your phone is lying down."],
    ["Will the photos match my phone?", "Some photos show a different phone model than yours. The case you receive is made for the model you choose, with the right camera cutout and buttons."],
  ];
  /* 还有即将上架的颜色时，自动加一条说明（颜色名来自 products.js） */
  (function () {
    var names = PRODUCTS.filter(function (p) { return p.soon; }).map(function (p) { return esc(p.name); });
    if (!names.length) return;
    var one = names.length === 1, last = names.pop();
    FAQ.push([one ? "When will " + last + " be available?" : "When will the new colors be available?",
      (one ? last + " is" : names.join(", ") + " and " + last + " are") + " on " + (one ? "its" : "their") + " way to our Amazon store. " +
      (one ? "It" : "They") + " will show a Buy on Amazon button here as soon as " + (one ? "it is" : "they are") + " listed."]);
  })();
  function faq() {
    return '<section class="section split reveal" id="faq">' + head("Good to know", "Questions, answered.") + '<div class="faq">' +
      FAQ.map(function (q) { return "<details><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>"; }).join("") + "</div></section>";
  }

  function shop() {
    var list = PRODUCTS.filter(function (p) {
      if (view.line !== "all" && p.line !== view.line) return false;
      if (view.model) return variant(p, view.model);
      return !view.brand || p.variants.some(function (v) { return v.brand === view.brand; });
    });
    var title = view.model ? "Cases for " + label(view.model) : view.brand ? "Cases for " + view.brand : "All cases";
    document.title = title + " | " + SHOP.name;
    return '<div class="wrap"><section class="section"><div class="section-head"><h1>' + esc(title) + '</h1><span class="muted">' + plural(list.length, "color") + "</span></div>" +
      '<div class="filters">' +
      picker("phone", ALL_MODELS, view.model, view.brand ? "All " + view.brand + " models" : "All models") + "</div>" +
      (list.length ? '<div class="grid">' + list.map(card).join("") + "</div>" : '<p class="muted">No ' + (LINES[view.line] || "") + " cases for this phone yet. Try another style or phone.</p>") +
      "</section></div>";
  }

  function detail(p) {
    if (p.soon) return soon(p);
    var v = (view.model && variant(p, view.model)) || p.variants.filter(function (x) { return x.brand === view.brand; })[0] || p.variants[0];
    var ph = photosFor(p, v.model), name = esc(label(v.model));
    var more = LIVE.filter(function (q) { return q.id !== p.id && (!view.model || variant(q, view.model)); }).slice(0, 4);
    var box = p.line === "magsafe" ? "Screen protector and wrist strap with most models" : "Screen protector, ring holder and wrist strap with most models";
    return '<div class="wrap"><section class="section"><a class="back" href="#shop">← Back to all cases</a>' +
      '<div class="detail"><div class="gallery"><div class="gallery-main"><img id="shot" src="' + ph.list[0].src + '" alt="' + esc(p.name + " " + SHOT_ALT[ph.list[0].n]) + '" width="1000" height="1000"></div>' +
      (ph.list.length > 1 ? '<div class="thumbs">' + ph.list.map(function (x, i) {
        return '<button type="button" data-shot="' + x.src + '" data-alt="' + esc(p.name + " " + SHOT_ALT[x.n]) + '" aria-label="Photo ' + (i + 1) + ": " + SHOT_ALT[x.n] + '"' + (i ? "" : ' aria-current="true"') + '><img src="' + x.src + '" alt="" width="1000" height="1000" loading="lazy"></button>';
      }).join("") + "</div>" : "") +
      '<p class="photo-note">' + (ph.own === "full" ? "Photos show the case for " + name + "." :
        ph.own === "part" ? "The first photo shows the case for " + name + ". The other photos show another phone model, so the camera cutout differs." :
        "Photos show another phone model. The camera cutout on yours will match " + name + ".") + "</p></div>" +
      '<div class="glass detail-info"><span class="eyebrow">' + LINES[p.line] + " case</span>" +
      "<h1>" + esc(p.name) + '</h1><span class="price">' + money(v.price) + "</span><p>" + esc(p.desc) + "</p>" +
      '<div class="fits"><span class="label">Your phone</span>' + picker("model", p.variants, v.model) + "</div>" +
      '<a class="btn" href="' + amazon(v) + '" target="_blank" rel="noopener">Buy on Amazon ↗</a>' +
      '<p class="buy-note">Opens the Amazon listing for ' + name + ". Payment and delivery are handled by Amazon.</p>" +
      '<dl class="specs"><dt>Style</dt><dd>' + (p.line === "magsafe" ? "Magnetic, MagSafe compatible liquid glitter" : "Liquid glitter") + "</dd>" +
      "<dt>Color on Amazon</dt><dd>" + esc(p.color) + "</dd><dt>In the box</dt><dd>" + box + "</dd>" +
      "<dt>Available for</dt><dd>" + plural(p.variants.length, "phone model") + "</dd></dl></div></div></section>" +
      scenes(p) +
      (more.length ? '<section class="section"><div class="section-head"><h2>More colors' + (view.model ? " for " + esc(label(view.model)) : "") + '</h2><a href="#shop">See all</a></div>' +
      '<div class="grid">' + more.map(card).join("") + "</div></section>" : "") + "</div>";
  }

  /* 即将上架的颜色：有图片，没有价格和购买按钮 */
  function soon(p) {
    var ph = photosFor(p, "");
    var more = LIVE.slice(0, 4);
    return '<div class="wrap"><section class="section"><a class="back" href="#shop">← Back to all cases</a>' +
      '<div class="detail"><div class="gallery"><div class="gallery-main"><img id="shot" src="' + ph.list[0].src + '" alt="' + esc(p.name + " " + SHOT_ALT[ph.list[0].n]) + '" width="1100" height="1100"></div>' +
      '<div class="thumbs">' + ph.list.map(function (x, i) {
        return '<button type="button" data-shot="' + x.src + '" data-alt="' + esc(p.name + " " + SHOT_ALT[x.n]) + '" aria-label="Photo ' + (i + 1) + ": " + SHOT_ALT[x.n] + '"' + (i ? "" : ' aria-current="true"') + '><img src="' + x.src + '" alt="" width="1100" height="1100" loading="lazy"></button>';
      }).join("") + '</div><p class="photo-note">Photos show the case for ' + esc(label(GENERIC)) + ".</p></div>" +
      '<div class="glass detail-info"><span class="eyebrow">New color</span><h1>' + esc(p.name) + '</h1><span class="soon-badge">Coming soon</span><p>' + esc(p.desc) + "</p>" +
      '<p class="buy-note">This color is on its way to our Amazon store. Check back soon, or browse the colors you can order today.</p>' +
      '<a class="btn" href="#shop">Shop available colors</a>' +
      '<dl class="specs"><dt>Style</dt><dd>Liquid glitter</dd><dt>In the box</dt><dd>Screen protector, ring holder and wrist strap with most models</dd><dt>Status</dt><dd>Coming soon</dd></dl></div></div></section>' +
      scenes(p) +
      '<section class="section"><div class="section-head"><h2>Available now</h2><a href="#shop">See all</a></div><div class="grid">' + more.map(card).join("") + "</div></section></div>";
  }

  /* 详情页下方的场景横幅：前 4 张是产品特写，后面是生活场景 */
  function scenes(p) {
    if (!p.scenes) return "";
    function pic(i) { return '<img src="' + src(p, "a" + i) + '" alt="' + esc(p.name) + ' case" width="1464" height="600" loading="lazy">'; }
    var top = "", life = "";
    for (var i = 1; i <= p.scenes; i++) { if (i <= 4) top += pic(i); else life += '<div class="rail-item">' + pic(i) + "</div>"; }
    return '<section class="section"><div class="section-head"><h2>A closer look</h2></div><div class="looks">' + top + "</div></section>" +
      (life ? '<section class="section">' + railHead("Made for everyday moments") + '<div class="rail">' + life + "</div></section>" : "");
  }

  /* 首页的互动亮片：鼠标或手指划过时亮片会被搅动 */
  var raf = 0;
  function startGlitter() {
    cancelAnimationFrame(raf);
    var c = document.getElementById("glitter");
    if (!c) return;
    var ctx = c.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cols = ["#ff8fc0", "#b79cff", "#8fd3ff", "#ffd98a", "#ffffff", "#7ee8c4"];
    var ps = [], mx = -9999, my = -9999, pmx = -9999, pmy = -9999, rand = rng("liquid");
    function size() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    for (var i = 0; i < 170; i++) ps.push({ x: rand() * W, y: rand() * H, vx: 0, vy: 0, r: 1.5 + rand() * 5, c: cols[i % cols.length], star: rand() < 0.35, a: rand() * 6.28, w: 0.15 + rand() * 0.5 });
    document.getElementById("hero").onpointermove = function (e) { var b = c.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function frame() {
      if (!c.isConnected) return;
      if (c.clientWidth !== W || c.clientHeight !== H) size();
      ctx.clearRect(0, 0, W, H);
      var dx = mx - pmx, dy = my - pmy, moved = Math.abs(dx) + Math.abs(dy) < 160;
      pmx = mx; pmy = my;
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i], ex = p.x - mx, ey = p.y - my, d2 = ex * ex + ey * ey;
        if (moved && d2 < 19600) { var f = (1 - d2 / 19600) * 0.3; p.vx += dx * f; p.vy += dy * f; }
        p.vx *= 0.95; p.vy *= 0.95; p.x += p.vx; p.y += p.vy + p.w; p.a += 0.03;
        if (p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
        if (p.y < -40) p.y = -12;
        if (p.x < -12) p.x = W + 12; else if (p.x > W + 12) p.x = -12;
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(p.a));
        ctx.fillStyle = p.c; ctx.beginPath();
        if (p.star) { var r = p.r * 1.8; ctx.moveTo(p.x, p.y - r); ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r); ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); }
        else ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      if (!still) raf = requestAnimationFrame(frame);
    }
    frame();
  }

  /* 板块滚动到眼前时轻轻浮现；设置了“减少动态效果”的设备直接显示 */
  var jump = null;
  function goTo() { if (jump) jump.scrollIntoView(); else window.scrollTo(0, 0); }
  function startReveal() {
    var list = document.querySelectorAll(".reveal");
    if (CALM || !WATCH) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    [].forEach.call(list, function (el) { el.classList.add("pre"); io.observe(el); });
  }

  /* ---------- Meta Pixel：只有在 products.js 里填了 metaPixelId 才会加载 ---------- */
  function track(name, data, custom) { if (window.fbq) window.fbq(custom ? "trackCustom" : "track", name, data); }
  if (/^\d+$/.test(SHOP.metaPixelId || "")) {
    (function (f, b, e, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = "https://connect.facebook.net/en_US/fbevents.js";
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script");
    window.fbq("init", SHOP.metaPixelId);
  }

  /* ---------- 路由：根据网址里 # 后面的名字决定显示哪个页面 ---------- */
  function render() {
    var r = (location.hash || "#home").slice(1) || "home", html, nav = "home";
    if (r === "shop") { html = shop(); nav = "shop"; }
    else if (r.indexOf("p-") === 0 && find(r.slice(2))) { html = detail(find(r.slice(2))); nav = "shop"; document.title = find(r.slice(2)).name + " liquid glitter phone case | " + SHOP.name; }
    else { html = home(); document.title = SHOP.name + " | Liquid glitter phone cases"; }
    app.innerHTML = html;
    track("PageView");
    if (r.indexOf("p-") === 0 && find(r.slice(2))) track("ViewContent", { content_name: find(r.slice(2)).name, content_type: "product" });
    startGlitter(); startVideos(); startReveal();
    /* #story、#faq、#fit、#gifts、#instagram：打开首页并滚动到对应板块 */
    jump = ["story", "faq", "fit", "gifts", "instagram"].indexOf(r) >= 0 ? document.getElementById(r) : null;
    [].forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- 点击与选择 ---------- */
  document.addEventListener("click", function (e) {
    /* 记录点去亚马逊的次数（只有装了 Meta Pixel 才会发送） */
    var out = e.target.closest('a[href*="amazon.com"]');
    if (out) track("AmazonClick", { url: out.href.split("?")[0] }, true);
    var t = e.target.closest("button");
    if (t && t.hasAttribute("data-line")) { view.line = t.getAttribute("data-line"); render(); }
    else if (t && t.hasAttribute("data-brand")) {   /* 换品牌：详情页直接换成该品牌最新的机型，其他页面清空已选机型 */
      var which = t.parentNode.parentNode.getAttribute("data-picker"), y = window.scrollY, b = t.getAttribute("data-brand");
      /* 首页和列表页：再点一次已选中的品牌就取消，回到全部品牌 */
      var off = which !== "model" && t.getAttribute("aria-pressed") === "true";
      view.brand = off ? "" : b;
      if (off) view.model = "";
      else if (which === "model") {
        var cur = find((location.hash || "").slice(3));
        var next = cur && cur.variants.filter(function (v) { return v.brand === view.brand; })[0];
        if (next) view.model = next.model;
      } else if (brandOf(ALL_MODELS, view.model) !== view.brand) view.model = "";
      render(); window.scrollTo(0, y);
      var again = document.querySelector('[data-picker="' + which + '"] [data-brand="' + b + '"]'); if (again) again.focus();
    }
    else if (t && t.hasAttribute("data-rail")) {   /* 左右箭头：滚动旁边的横向滑动区 */
      var rail = t.closest("section").querySelector(".rail");
      rail.scrollBy({ left: Number(t.getAttribute("data-rail")) * rail.clientWidth * 0.8, behavior: "smooth" });
    }
    else if (t && t.hasAttribute("data-shot")) {   /* 点小图换大图 */
      var big = document.getElementById("shot");
      big.src = t.getAttribute("data-shot"); big.alt = t.getAttribute("data-alt");
      [].forEach.call(t.parentNode.children, function (b) { if (b === t) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "phone" || t.id === "model") { var y = window.scrollY; view.model = t.value; if (t.value) view.brand = brandOf(ALL_MODELS, t.value); render(); window.scrollTo(0, y); }
    else if (t.id === "finder" && t.value) { view.model = t.value; view.brand = brandOf(ALL_MODELS, t.value); view.line = "all"; location.hash = "#shop"; }
  });
  window.addEventListener("hashchange", function () { render(); goTo(); });

  /* ---------- 启动 ---------- */
  document.getElementById("logo").textContent = SHOP.name;
  document.getElementById("store-link").href = SHOP.amazonStore;
  document.getElementById("footer-store").href = SHOP.amazonStore;
  document.getElementById("footer-brand").textContent = SHOP.name;
  document.getElementById("footer-name").textContent = "© " + new Date().getFullYear() + " " + SHOP.name;
  document.getElementById("footer-contact").textContent = SHOP.contact;
  document.getElementById("footer-social").innerHTML = socialLinks();
  document.getElementById("footer-note").textContent = "All orders are placed, paid for and delivered through Amazon. Prices may vary. The Amazon listing always shows the current price." +
    (window.fbq ? " This site uses the Meta Pixel to measure visits from Facebook and Instagram." : "");
  render(); goTo();
})();
