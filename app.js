/* 网站的全部交互逻辑。一般不需要修改这个文件，改商品请看 products.js */
(function () {
  "use strict";
  var SHOP = window.SHOP, PRODUCTS = window.PRODUCTS;
  var app = document.getElementById("app");
  var BRANDS = ["iPhone", "Samsung"];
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
  function swatch(p) {
    var g = p.glitter;
    return '<span class="swatch" style="background:linear-gradient(135deg,' + p.tint + " 0 34%," + g[0] + " 34% 67%," + (g[1] || g[0]) + ' 67%)"></span>';
  }

  function home() {
    var f = featured();
    return '<section class="hero" id="hero"><canvas id="glitter" aria-hidden="true"></canvas><div class="wrap hero-row">' +
      '<div class="glass hero-panel"><span class="eyebrow">' + esc(SHOP.eyebrow) + "</span><h1>" + esc(SHOP.slogan) + "</h1><p>" + esc(SHOP.intro) + "</p>" +
      '<div class="hero-actions"><a class="btn" href="#shop">Shop all cases</a><a class="btn ghost" href="' + esc(SHOP.amazonStore) + '" target="_blank" rel="noopener">Amazon store ↗</a></div>' +
      '<span class="hint">Move your cursor or drag a finger across the glitter to stir it.</span></div>' +
      '<div class="hero-art">' + f.slice(0, 3).map(function (p) { return art(p, true); }).join("") + "</div></div></section>" +
      '<div class="wrap">' +
      '<section class="section"><div class="section-head"><h2>Our favorites</h2><a href="#shop">See all ' + PRODUCTS.length + " colors</a></div>" +
      '<div class="grid">' + f.map(card).join("") + "</div></section>" +
      '<section class="section"><div class="section-head"><h2>Shop by color</h2></div><div class="swatches">' +
      PRODUCTS.map(function (p) { return '<a href="#p-' + p.id + '">' + swatch(p) + "<span>" + esc(p.name) + "</span></a>"; }).join("") + "</div></section>" +
      PERKS +
      '<section class="glass cta"><h2>Ready to sparkle?</h2><p>Every color ships from our Amazon store.</p>' +
      '<a class="btn" href="' + esc(SHOP.amazonStore) + '" target="_blank" rel="noopener">Visit our Amazon store ↗</a></section></div>';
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
    var more = PRODUCTS.filter(function (q) { return q.id !== p.id; }).slice(0, 4);
    return '<div class="wrap"><section class="section"><a class="back" href="#shop">← Back to all cases</a>' +
      '<div class="detail"><div class="detail-art" style="--c:' + p.glitter[0] + '">' + art(p, true) + "</div>" +
      '<div class="glass detail-info">' + (p.tag ? '<span class="eyebrow">' + esc(p.tag) + "</span>" : "") +
      "<h1>" + esc(p.name) + "</h1>" + priceHtml(p) + "<p>" + esc(p.desc) + "</p>" +
      '<div class="fits"><span class="label">Fits</span><ul>' +
      p.models.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>" +
      '<a class="btn" href="' + esc(p.amazon) + '" target="_blank" rel="noopener">Buy on Amazon ↗</a>' +
      '<p class="buy-note">Choose your phone model on Amazon. Payment and delivery are handled there.</p>' +
      '<dl class="specs">' + specs + "</dl></div></div></section>" +
      '<section class="section"><div class="section-head"><h2>More colors</h2><a href="#shop">See all</a></div>' +
      '<div class="grid">' + more.map(card).join("") + "</div></section></div>";
  }

  /* ---------- 路由：根据网址里 # 后面的名字决定显示哪个页面 ---------- */
  function render() {
    var r = (location.hash || "#home").slice(1) || "home", html, nav = "home";
    if (r === "shop") { html = shop(); nav = "shop"; }
    else if (r.indexOf("p-") === 0 && find(r.slice(2))) { html = detail(find(r.slice(2))); nav = "shop"; }
    else html = home();
    app.innerHTML = html;
    startGlitter();
    [].forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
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
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "sort") { view.sort = e.target.value; render(); }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });

  /* ---------- 启动 ---------- */
  document.title = SHOP.name;
  document.getElementById("logo").textContent = SHOP.name;
  document.getElementById("store-link").href = SHOP.amazonStore;
  document.getElementById("footer-name").textContent = "© " + new Date().getFullYear() + " " + SHOP.name;
  document.getElementById("footer-contact").textContent = SHOP.contact;
  render();
})();
