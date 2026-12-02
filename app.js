/* 网站的全部交互逻辑。一般不需要修改这个文件，改商品请看 products.js */
(function () {
  "use strict";
  var SHOP = window.SHOP, PRODUCTS = window.PRODUCTS;
  var app = document.getElementById("app");
  var BRANDS = ["iPhone", "Samsung"];
  var STYLES = ["editorial", "noir", "gallery"];
  var view = { brand: "all", sort: "default" };
  var uid = 0;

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

  /* ---------- 流沙手机壳示意图（用代码画的占位图，之后可换成真实照片） ---------- */
  function flake(shape, r) {
    if (shape === "star") return "M0 " + -r + "Q0 0 " + r + " 0Q0 0 0 " + r + "Q0 0 " + -r + " 0Q0 0 0 " + -r + "Z";
    if (shape === "heart") { var s = r / 5; return "M0 " + 4 * s + "C" + -8 * s + " " + -2 * s + " " + -3 * s + " " + -7 * s + " 0 " + -3 * s + "C" + 3 * s + " " + -7 * s + " " + 8 * s + " " + -2 * s + " 0 " + 4 * s + "Z"; }
    return "M" + -r + " 0a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z";
  }
  function art(p, live) {
    var k = "a" + (++uid), rand = rng(p.id), g = p.glitter, bits = "";
    for (var i = 0; i < 46; i++) {
      var deep = rand() < 0.6;
      var x = 22 + rand() * 156;
      var y = deep ? 250 + rand() * 130 : 120 + rand() * 150;
      var r = (p.shape === "dot" ? 2 : 4) + rand() * (p.shape === "dot" ? 4 : 5);
      bits += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')"><path class="gl" style="animation-delay:-' + (rand() * 6).toFixed(2) + 's" d="' +
        flake(p.shape, +r.toFixed(1)) + '" fill="' + g[i % g.length] + '" fill-opacity="' + (0.65 + rand() * 0.35).toFixed(2) + '"/></g>';
    }
    return '<svg class="art' + (live ? " live" : "") + '" viewBox="0 0 200 400" role="img" aria-label="' + esc(p.name) + ' quicksand case illustration">' +
      '<defs><clipPath id="' + k + 'c"><rect x="10" y="10" width="180" height="380" rx="36"/></clipPath>' +
      '<linearGradient id="' + k + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[0] + '" stop-opacity="0"/><stop offset="1" stop-color="' + g[0] + '" stop-opacity=".6"/></linearGradient></defs>' +
      '<rect x="10" y="10" width="180" height="380" rx="36" fill="' + p.tint + '"/>' +
      '<g clip-path="url(#' + k + 'c)">' +
      '<path d="M0 250Q50 228 100 250T200 250V400H0Z" fill="url(#' + k + 'g)"/>' + bits +
      '<path d="M158 20L92 400" stroke="#ffffff" stroke-opacity=".28" stroke-width="22"/></g>' +
      '<rect x="10" y="10" width="180" height="380" rx="36" fill="none" stroke="#000000" stroke-opacity=".14" stroke-width="2"/>' +
      '<rect x="26" y="26" width="82" height="82" rx="24" fill="#000000" fill-opacity=".2"/>' +
      '<circle cx="50" cy="50" r="15" fill="#15161c"/><circle cx="84" cy="50" r="15" fill="#15161c"/><circle cx="50" cy="84" r="15" fill="#15161c"/>' +
      '<circle cx="50" cy="50" r="6" fill="#343b55"/><circle cx="84" cy="50" r="6" fill="#343b55"/><circle cx="50" cy="84" r="6" fill="#343b55"/>' +
      '<circle cx="86" cy="86" r="5" fill="#ffffff" fill-opacity=".7"/></svg>';
  }

  function priceHtml(p) {
    return '<span class="price">' + money(p.price) + (p.was ? "<s>" + money(p.was) + "</s>" : "") + "</span>";
  }
  function card(p) {
    return '<a class="card" style="--c:' + p.glitter[0] + '" href="#p-' + p.id + '">' +
      '<div class="card-art">' + (p.tag ? '<span class="tag">' + esc(p.tag) + "</span>" : "") + art(p) + "</div>" +
      "<h3>" + esc(p.name) + "</h3>" + priceHtml(p) + "</a>";
  }

  /* ---------- 页面 ---------- */
  var PERKS = '<div class="perks">' +
    "<div><strong>Glitter that really moves</strong><span>Sealed liquid inside the case lets every flake float and settle.</span></div>" +
    "<div><strong>Pretty and protective</strong><span>Soft bumper with raised edges around the screen and camera.</span></div>" +
    "<div><strong>Checkout on Amazon</strong><span>Tap Buy on Amazon and finish your order there.</span></div></div>";
  function featured() { return PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 4); }
  function words(s) { var i = s.indexOf(". "); return i < 0 ? [s, ""] : [s.slice(0, i + 1), s.slice(i + 2)]; }

  /* 风格 A：杂志画报 */
  function homeEditorial() {
    var f = featured(), w = words(SHOP.slogan);
    return '<section class="ed-hero"><div class="wrap">' +
      '<div class="ed-top"><span>The Quicksand Edit</span><span>' + esc(SHOP.eyebrow) + "</span><span>iPhone &amp; Galaxy</span></div>" +
      "<h1>" + esc(w[0]) + (w[1] ? " <em>" + esc(w[1]) + "</em>" : "") + "</h1>" +
      '<div class="ed-cols"><div class="ed-text"><p>' + esc(SHOP.intro) + '</p><a class="btn" href="#shop">Shop all cases</a></div>' +
      '<a class="ed-arch" href="#p-' + f[0].id + '">' + art(f[0], true) + "<span>" + esc(f[0].name) + ", " + money(f[0].price) + "</span></a>" +
      '<div class="ed-side"><p class="ed-quote">Like a snow globe for your phone.</p>' +
      '<a class="ed-mini" href="#p-' + f[1].id + '">' + art(f[1]) + "<span>" + esc(f[1].name) + "<br>" + money(f[1].price) + "</span></a></div>" +
      "</div></div></section>" +
      '<div class="wrap"><section class="section"><div class="section-head"><h2>In this edit</h2><a href="#shop">See all ' + PRODUCTS.length + " colors</a></div>" +
      '<div class="ed-rows">' + f.map(function (p) {
        return '<a class="ed-row" href="#p-' + p.id + '"><div class="ed-thumb">' + art(p) + "</div><h3>" + esc(p.name) + "</h3><p>" + esc(p.desc) + "</p>" + priceHtml(p) + "</a>";
      }).join("") + "</div></section>" + PERKS + "</div>";
  }

  /* 风格 B：暗夜珠宝 */
  function homeNoir() {
    var f = featured(), w = words(SHOP.slogan);
    return '<section class="no-hero"><div class="wrap no-hero-in">' +
      '<span class="eyebrow">' + esc(SHOP.eyebrow) + "</span>" +
      "<h1>" + esc(w[0]) + (w[1] ? "<br>" + esc(w[1]) : "") + "</h1>" +
      '<div class="no-stage">' + [f[1], f[2], f[0]].map(function (p) { return art(p, true); }).join("") + "</div>" +
      "<p>" + esc(SHOP.intro) + '</p><a class="btn" href="#shop">Shop all cases</a></div></section>' +
      '<div class="wrap"><section class="section"><div class="section-head"><h2>The collection</h2>' +
      '<div class="no-arrows"><button type="button" data-scroll="-1" aria-label="Previous">←</button><button type="button" data-scroll="1" aria-label="Next">→</button></div></div>' +
      '<div class="scroller" id="scroller" tabindex="0">' + PRODUCTS.map(card).join("") + "</div></section>" + PERKS + "</div>";
  }

  /* 风格 C：极简画廊 */
  function homeGallery() {
    var f = featured();
    return '<div class="wrap"><section class="ga-hero"><span class="eyebrow">' + esc(SHOP.eyebrow) + "</span><h1>" + esc(SHOP.slogan) + "</h1></section>" +
      '<section class="ga-shelf">' + f.map(function (p) { return art(p, true); }).join("") + "</section>" +
      '<div class="ga-labels">' + f.map(function (p) {
        return '<a href="#p-' + p.id + '"><strong>' + esc(p.name) + "</strong><span>" + money(p.price) + "</span></a>";
      }).join("") + "</div>" +
      '<section class="ga-about"><p>' + esc(SHOP.intro) + '</p><a class="btn" href="#shop">View all ' + PRODUCTS.length + " colors</a></section>" + PERKS + "</div>";
  }

  function home() {
    var s = document.documentElement.getAttribute("data-style");
    return s === "noir" ? homeNoir() : s === "gallery" ? homeGallery() : homeEditorial();
  }

  function shop() {
    var list = PRODUCTS.filter(function (p) {
      return view.brand === "all" || p.models.some(function (m) { return m.indexOf(view.brand) === 0; });
    });
    if (view.sort === "asc") list.sort(function (a, b) { return a.price - b.price; });
    if (view.sort === "desc") list.sort(function (a, b) { return b.price - a.price; });
    var chips = ["all"].concat(BRANDS).map(function (b) {
      return '<button class="chip" type="button" data-brand="' + b + '" aria-pressed="' + (view.brand === b) + '">' + (b === "all" ? "All phones" : b) + "</button>";
    }).join("");
    function opt(v, t) { return '<option value="' + v + '"' + (view.sort === v ? " selected" : "") + ">" + t + "</option>"; }
    return '<div class="wrap"><section class="section"><div class="section-head"><h1>All quicksand cases</h1><span class="muted">' + list.length + " colors</span></div>" +
      '<div class="filters"><div class="chips">' + chips + "</div>" +
      '<select id="sort" aria-label="Sort">' + opt("default", "Featured") + opt("asc", "Price: low to high") + opt("desc", "Price: high to low") + "</select></div>" +
      (list.length ? '<div class="grid">' + list.map(card).join("") + "</div>" : '<p class="muted">No cases for this phone yet.</p>') +
      "</section></div>";
  }

  function detail(p) {
    var specs = Object.keys(p.specs).map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + esc(p.specs[k]) + "</dd>"; }).join("");
    return '<div class="wrap"><section class="section"><a class="back" href="#shop">← Back to all cases</a>' +
      '<div class="detail"><div class="detail-art" style="--c:' + p.glitter[0] + '">' + art(p, true) + "</div>" +
      '<div class="detail-info"><h1>' + esc(p.name) + "</h1>" + priceHtml(p) + "<p>" + esc(p.desc) + "</p>" +
      '<div class="fits"><span class="label">Fits</span><ul>' +
      p.models.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>" +
      '<a class="btn" href="' + esc(p.amazon) + '" target="_blank" rel="noopener">Buy on Amazon ↗</a>' +
      '<p class="buy-note">Choose your phone model on Amazon. Payment and delivery are handled there.</p>' +
      '<dl class="specs">' + specs + "</dl></div></div></section></div>";
  }

  /* ---------- 路由：根据网址里 # 后面的名字决定显示哪个页面 ---------- */
  function render() {
    var r = (location.hash || "#home").slice(1) || "home", html, nav = "home";
    if (r === "shop") { html = shop(); nav = "shop"; }
    else if (r.indexOf("p-") === 0 && find(r.slice(2))) { html = detail(find(r.slice(2))); nav = "shop"; }
    else html = home();
    app.innerHTML = html;
    [].forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- 风格 ---------- */
  function setStyle(s) {
    if (STYLES.indexOf(s) < 0) s = STYLES[0];
    document.documentElement.setAttribute("data-style", s);
    [].forEach.call(document.querySelectorAll("[data-style-pick]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-style-pick") === s));
    });
  }

  /* ---------- 点击与输入 ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.hasAttribute("data-scroll")) {
      var sc = document.getElementById("scroller");
      sc.scrollBy({ left: Number(t.getAttribute("data-scroll")) * sc.clientWidth * 0.8, behavior: "smooth" });
    }
    else if (t.hasAttribute("data-brand")) { view.brand = t.getAttribute("data-brand"); render(); }
    else if (t.hasAttribute("data-style-pick")) {
      setStyle(t.getAttribute("data-style-pick")); render(); window.scrollTo(0, 0);
      try { localStorage.setItem("look", t.getAttribute("data-style-pick")); } catch (err) { /* 记不住也不影响使用 */ }
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "sort") { view.sort = e.target.value; render(); }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });

  /* ---------- 启动 ---------- */
  var style = SHOP.style;
  if (SHOP.showStylePicker) {
    document.getElementById("picker").hidden = false;
    document.body.classList.add("has-picker");
    try { style = localStorage.getItem("look") || style; } catch (err) { /* 使用默认风格 */ }
  }
  setStyle(style);
  document.title = SHOP.name;
  document.getElementById("logo").textContent = SHOP.name;
  document.getElementById("store-link").href = SHOP.amazonStore;
  document.getElementById("footer-name").textContent = "© " + new Date().getFullYear() + " " + SHOP.name;
  document.getElementById("footer-contact").textContent = SHOP.contact;
  render();
})();
