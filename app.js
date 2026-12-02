/* 网站的全部交互逻辑。一般不需要修改这个文件，改商品请看 products.js */
(function () {
  "use strict";
  var SHOP = window.SHOP, PRODUCTS = window.PRODUCTS;
  var app = document.getElementById("app");
  var BRANDS = ["iPhone", "华为", "小米", "三星"];
  var view = { brand: "all", sort: "default" };
  var uid = 0;

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function yuan(n) { return "¥" + n; }
  function find(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }

  /* ---------- 购物车（保存在浏览器本地） ---------- */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem("cart") || "[]") || []; } catch (e) { cart = []; }
  cart = cart.filter(function (l) { return l && find(l.id) && l.qty > 0; });
  function saveCart() {
    try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) { /* 无法保存时仍可正常使用 */ }
    var n = cart.reduce(function (s, l) { return s + l.qty; }, 0);
    document.getElementById("cart-count").textContent = n;
  }
  function addToCart(id, model, qty) {
    var line = cart.filter(function (l) { return l.id === id && l.model === model; })[0];
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({ id: id, model: model, qty: qty });
    saveCart();
  }
  function totals() {
    var sub = cart.reduce(function (s, l) { return s + find(l.id).price * l.qty; }, 0);
    var ship = sub === 0 || sub >= SHOP.freeShippingOver ? 0 : SHOP.shippingFee;
    return { sub: sub, ship: ship, total: sub + ship };
  }

  /* ---------- 手机壳示意图（用代码画的占位图，之后可换成真实照片） ---------- */
  function art(p) {
    var k = "a" + (++uid), defs = "", over = "";
    var body = '<rect x="10" y="10" width="180" height="380" rx="36" fill="' + p.c1 + '"/>';
    if (p.pattern === "gradient") {
      defs = '<linearGradient id="' + k + 'g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></linearGradient>';
      over = '<rect width="200" height="400" fill="url(#' + k + 'g)"/>';
    } else if (p.pattern === "stripes") {
      defs = '<pattern id="' + k + 'p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="' + p.c2 + '"/></pattern>';
      over = '<rect width="200" height="400" fill="url(#' + k + 'p)"/>';
    } else if (p.pattern === "dots") {
      defs = '<pattern id="' + k + 'p" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="5" fill="' + p.c2 + '"/><circle cx="23" cy="23" r="5" fill="' + p.c2 + '"/></pattern>';
      over = '<rect width="200" height="400" fill="url(#' + k + 'p)"/>';
    } else if (p.pattern === "grid") {
      defs = '<pattern id="' + k + 'p" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="' + p.c2 + '"/><rect x="30" y="30" width="30" height="30" fill="' + p.c2 + '"/></pattern>';
      over = '<rect x="10" y="10" width="200" height="400" fill="url(#' + k + 'p)"/>';
    } else if (p.pattern === "wave") {
      for (var y = 60; y < 420; y += 44) {
        over += '<path d="M0 ' + y + ' Q25 ' + (y - 22) + ' 50 ' + y + ' T100 ' + y + ' T150 ' + y + ' T200 ' + y + '" fill="none" stroke="' + p.c2 + '" stroke-width="10" stroke-linecap="round"/>';
      }
    } else if (p.pattern === "clear") {
      body = '<rect x="10" y="10" width="180" height="380" rx="36" fill="' + p.c1 + '" fill-opacity=".55"/>';
      over = '<rect x="22" y="22" width="156" height="356" rx="26" fill="none" stroke="' + p.c2 + '" stroke-width="2" stroke-dasharray="3 6"/>' +
        '<path d="M150 40 L60 380" stroke="#ffffff" stroke-opacity=".5" stroke-width="26"/>';
    }
    return '<svg class="art" viewBox="0 0 200 400" role="img" aria-label="' + esc(p.name) + ' 示意图">' +
      '<defs><clipPath id="' + k + 'c"><rect x="10" y="10" width="180" height="380" rx="36"/></clipPath>' + defs + '</defs>' +
      body + '<g clip-path="url(#' + k + 'c)">' + over + '</g>' +
      '<rect x="10" y="10" width="180" height="380" rx="36" fill="none" stroke="#000000" stroke-opacity=".14" stroke-width="2"/>' +
      '<rect x="26" y="26" width="82" height="82" rx="24" fill="#000000" fill-opacity=".24"/>' +
      '<circle cx="50" cy="50" r="15" fill="#0b0d12"/><circle cx="84" cy="50" r="15" fill="#0b0d12"/><circle cx="50" cy="84" r="15" fill="#0b0d12"/>' +
      '<circle cx="50" cy="50" r="6" fill="#2a3350"/><circle cx="84" cy="50" r="6" fill="#2a3350"/><circle cx="50" cy="84" r="6" fill="#2a3350"/>' +
      '<circle cx="86" cy="86" r="5" fill="#ffffff" fill-opacity=".7"/></svg>';
  }

  function priceHtml(p) {
    return '<span class="price">' + yuan(p.price) + (p.was ? "<s>" + yuan(p.was) + "</s>" : "") + "</span>";
  }
  function card(p) {
    return '<a class="card" href="#p-' + p.id + '">' +
      '<div class="card-art">' + (p.tag ? '<span class="tag">' + esc(p.tag) + "</span>" : "") + art(p) + "</div>" +
      "<h3>" + esc(p.name) + "</h3>" +
      '<span class="material">' + esc(p.material) + "</span>" + priceHtml(p) + "</a>";
  }

  /* ---------- 页面 ---------- */
  function home() {
    var feat = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 4);
    var trio = feat.slice(0, 3);
    return '<section class="hero"><div class="wrap hero-row">' +
      '<div class="hero-copy"><h1>' + esc(SHOP.slogan) + "</h1><p>" + esc(SHOP.intro) + "</p>" +
      '<div class="hero-actions"><a class="btn" href="#products">逛逛全部商品</a></div></div>' +
      '<div class="hero-art">' + trio.map(art).join("") + "</div></div></section>" +
      '<div class="wrap"><div class="perks">' +
      "<div><strong>满 " + SHOP.freeShippingOver + " 元包邮</strong><span>不满时运费 " + SHOP.shippingFee + " 元</span></div>" +
      "<div><strong>7 天无理由退换</strong><span>未使用可直接退</span></div>" +
      "<div><strong>48 小时内发货</strong><span>下单后尽快寄出</span></div></div>" +
      '<section class="section"><div class="section-head"><h2>店主推荐</h2><a href="#products">查看全部 ' + PRODUCTS.length + " 款</a></div>" +
      '<div class="grid">' + feat.map(card).join("") + "</div></section></div>";
  }

  function products() {
    var list = PRODUCTS.filter(function (p) {
      return view.brand === "all" || p.models.some(function (m) { return m.indexOf(view.brand) === 0; });
    });
    if (view.sort === "asc") list.sort(function (a, b) { return a.price - b.price; });
    if (view.sort === "desc") list.sort(function (a, b) { return b.price - a.price; });
    var chips = ["all"].concat(BRANDS).map(function (b) {
      return '<button class="chip" type="button" data-brand="' + b + '" aria-pressed="' + (view.brand === b) + '">' + (b === "all" ? "全部机型" : b) + "</button>";
    }).join("");
    function opt(v, t) { return '<option value="' + v + '"' + (view.sort === v ? " selected" : "") + ">" + t + "</option>"; }
    return '<div class="wrap"><section class="section"><div class="section-head"><h1>全部商品</h1><span class="muted">共 ' + list.length + " 款</span></div>" +
      '<div class="filters"><div class="chips">' + chips + "</div>" +
      '<select id="sort" aria-label="排序">' + opt("default", "默认排序") + opt("asc", "价格从低到高") + opt("desc", "价格从高到低") + "</select></div>" +
      (list.length ? '<div class="grid">' + list.map(card).join("") + "</div>" : '<p class="muted">这个机型暂时没有商品。</p>') +
      "</section></div>";
  }

  function detail(p) {
    var specs = Object.keys(p.specs).map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + esc(p.specs[k]) + "</dd>"; }).join("");
    return '<div class="wrap"><section class="section"><a class="back" href="#products">← 返回全部商品</a>' +
      '<div class="detail"><div class="detail-art">' + art(p) + "</div>" +
      '<div class="detail-info"><h1>' + esc(p.name) + "</h1>" + priceHtml(p) + "<p>" + esc(p.desc) + "</p>" +
      '<div class="field"><label for="model">选择机型</label><select id="model">' +
      p.models.map(function (m) { return "<option>" + esc(m) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><span class="label">数量</span><div class="buy-row">' +
      '<div class="qty"><button type="button" data-step="-1" aria-label="减少">−</button>' +
      '<input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="数量">' +
      '<button type="button" data-step="1" aria-label="增加">+</button></div>' +
      '<button class="btn" type="button" data-add="' + p.id + '">加入购物车</button></div></div>' +
      '<dl class="specs">' + specs + "</dl></div></div></section></div>";
  }

  function cartPage(checkout) {
    if (!cart.length) {
      return '<div class="wrap"><section class="section"><div class="section-head"><h1>购物车</h1></div>' +
        '<div class="empty"><p class="muted">购物车还是空的，去挑一个喜欢的壳吧。</p><a class="btn" href="#products">去逛逛</a></div></section></div>';
    }
    var t = totals();
    var lines = cart.map(function (l, i) {
      var p = find(l.id);
      return '<div class="line"><div class="line-art">' + art(p) + "</div>" +
        '<div class="line-main"><a href="#p-' + p.id + '">' + esc(p.name) + '</a><span class="muted">' + esc(l.model) + "</span>" +
        '<div class="qty"><button type="button" data-line="' + i + '" data-delta="-1" aria-label="减少">−</button>' +
        '<input id="line-qty-' + i + '" type="number" min="1" max="99" value="' + l.qty + '" data-line-input="' + i + '" aria-label="数量">' +
        '<button type="button" data-line="' + i + '" data-delta="1" aria-label="增加">+</button></div></div>' +
        '<div class="line-side"><span class="price">' + yuan(p.price * l.qty) + "</span>" +
        '<button class="link-btn" type="button" data-remove="' + i + '">删除</button></div></div>';
    }).join("");
    var gap = SHOP.freeShippingOver - t.sub;
    return '<div class="wrap"><section class="section"><div class="section-head"><h1>购物车</h1></div>' +
      '<div class="cart-layout"><div class="lines">' + lines + "</div>" +
      '<aside class="summary"><h2>订单小计</h2>' +
      '<div class="sum-row"><span>商品合计</span><span class="price">' + yuan(t.sub) + "</span></div>" +
      '<div class="sum-row"><span>运费</span><span class="price">' + (t.ship ? yuan(t.ship) : "包邮") + "</span></div>" +
      (gap > 0 ? '<p class="muted">再买 ' + yuan(gap) + " 即可包邮</p>" : "") +
      '<div class="sum-row total"><span>应付</span><span class="price">' + yuan(t.total) + "</span></div>" +
      '<button class="btn" type="button" data-checkout>去结算</button>' +
      (checkout ? '<p class="notice">这是演示版，还没有接入在线支付，所以不会真的下单或扣款。</p>' : "") +
      '<a href="#products" class="muted">继续逛逛</a></aside></div></section></div>';
  }

  /* ---------- 路由：根据网址里 # 后面的名字决定显示哪个页面 ---------- */
  function route() { return (location.hash || "#home").slice(1) || "home"; }
  function render(opts) {
    var r = route(), html, nav = r;
    if (r === "products") html = products();
    else if (r === "cart") html = cartPage(opts && opts.checkout);
    else if (r.indexOf("p-") === 0 && find(r.slice(2))) { html = detail(find(r.slice(2))); nav = "products"; }
    else { html = home(); nav = "home"; }
    app.innerHTML = html;
    [].forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }
  function clamp(n) { n = parseInt(n, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(99, n)); }

  /* ---------- 点击与输入 ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.hasAttribute("data-brand")) { view.brand = t.getAttribute("data-brand"); render(); }
    else if (t.hasAttribute("data-step")) {
      var q = document.getElementById("qty");
      q.value = clamp(clamp(q.value) + Number(t.getAttribute("data-step")));
    }
    else if (t.hasAttribute("data-add")) {
      var qty = clamp(document.getElementById("qty").value);
      addToCart(t.getAttribute("data-add"), document.getElementById("model").value, qty);
      toast("已加入购物车 × " + qty);
    }
    else if (t.hasAttribute("data-line")) {
      var l = cart[Number(t.getAttribute("data-line"))];
      l.qty = clamp(l.qty + Number(t.getAttribute("data-delta")));
      saveCart(); render();
    }
    else if (t.hasAttribute("data-remove")) { cart.splice(Number(t.getAttribute("data-remove")), 1); saveCart(); render(); }
    else if (t.hasAttribute("data-checkout")) { render({ checkout: true }); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "sort") { view.sort = t.value; render(); }
    else if (t.id === "qty") { t.value = clamp(t.value); }
    else if (t.hasAttribute("data-line-input")) {
      cart[Number(t.getAttribute("data-line-input"))].qty = clamp(t.value);
      saveCart(); render();
    }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });

  /* ---------- 启动 ---------- */
  document.title = SHOP.name;
  document.getElementById("logo").textContent = SHOP.name;
  document.getElementById("footer-name").textContent = "© " + new Date().getFullYear() + " " + SHOP.name;
  document.getElementById("footer-contact").textContent = SHOP.contact;
  saveCart();
  render();
})();
