/* 키즈핫딜픽 링크 페이지 — data/products.json 만 읽어서 그립니다.
   상품을 바꾸려면 data/products.json 만 고치면 됩니다(이 파일은 손대지 않아도 됩니다). */
(function () {
  "use strict";

  var DATA_URL = "data/products.json";
  var VISIBLE = 4; // 브랜드마다 처음에 보여 줄 상품 수
  var state = { data: null, brand: "all", open: {} };

  var el = {
    list: document.getElementById("list"),
    chips: document.getElementById("chips"),
    stats: document.getElementById("stats"),
    stamp: document.getElementById("stamp"),
    checked: document.getElementById("checked"),
    disclosure: document.getElementById("disclosure"),
    slogan: document.getElementById("slogan"),
    handle: document.getElementById("handle"),
    empty: document.getElementById("empty")
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function won(n) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    return n.toLocaleString("ko-KR") + "원";
  }

  function tail(name) {
    // "아디다스 키즈" → "아디다스" (필터 칩을 짧게)
    return name.replace(/\s*키즈$/, "").replace(/^스파오키즈$/, "스파오");
  }

  function group(products) {
    var map = {}, order = [];
    products.forEach(function (p) {
      var b = p.brand || "기타";
      if (!map[b]) { map[b] = []; order.push(b); }
      map[b].push(p);
    });
    var brands = order.map(function (b) {
      var items = map[b].slice().sort(function (x, y) {
        return (x.price || 0) - (y.price || 0);
      });
      return {
        name: b,
        items: items,
        count: items.length,
        from: items[0].price,
        image: (items.filter(function (i) { return i.image; })[0] || {}).image || null
      };
    });
    brands.sort(function (a, b) {
      return b.count - a.count || a.name.localeCompare(b.name, "ko");
    });
    return brands;
  }

  function rowHTML(p) {
    var sub = [];
    if (p.band) sub.push('<span class="band">' + esc(p.band) + "</span>");
    if (typeof p.discount_rate === "number" && p.discount_rate > 0) {
      sub.push(esc(p.discount_rate) + "% 할인");
    } else if (typeof p.reviews === "number" && p.reviews > 0) {
      sub.push("리뷰 " + esc(p.reviews) + "개");
    }
    var was = (typeof p.list_price === "number" && p.list_price > (p.price || 0))
      ? '<span class="was">' + won(p.list_price) + "</span>" : "";
    var now = typeof p.price === "number"
      ? '<span class="now">' + won(p.price).replace(/원$/, "<small>원</small>") + "</span>" : "";
    var inner =
      '<div class="row-l">' +
        '<span class="kind">' + esc(p.category || "상품") + "</span>" +
        '<span class="sub">' + sub.join('<span class="sep">·</span>') + "</span>" +
      "</div>" +
      '<div class="row-r">' + was + now + "</div>";

    if (p.url) {
      return '<a class="row" href="' + esc(p.url) + '" target="_blank" rel="nofollow sponsored noopener">' +
        inner + '<span class="cta">특가 링크</span></a>';
    }
    return '<div class="row">' + inner + '<span class="cta soon">준비 중</span></div>';
  }

  function brandHTML(b) {
    var thumb = b.image
      ? '<img class="brand-thumb" src="' + esc(b.image) + '" alt="' + esc(b.name) + ' 대표 상품" loading="lazy" decoding="async">'
      : '<div class="brand-thumb blank" aria-hidden="true">' + esc(b.name.charAt(0)) + "</div>";
    var from = typeof b.from === "number" ? '<b>' + won(b.from) + "</b>부터" : "";
    var open = !!state.open[b.name];
    var shown = open ? b.items : b.items.slice(0, VISIBLE);
    var more = b.items.length - shown.length;
    var moreBtn = more > 0
      ? '<button class="more" type="button" data-brand="' + esc(b.name) + '">' +
        esc(b.name === state.brand ? "" : "") + more + "개 더 보기" +
        '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3.5 5 7.5 9 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>'
      : "";
    return '<section class="brand">' +
      '<div class="brand-head">' + thumb +
        '<div class="brand-meta">' +
          "<h2>" + esc(b.name) + '<span class="count">' + b.count + "</span></h2>" +
          "<p>" + from + (from ? ' <span class="sep" style="opacity:.45">·</span> ' : "") + "최저가 순</p>" +
        "</div>" +
      "</div>" +
      '<ul class="rows">' + shown.map(rowHTML).join("") + "</ul>" +
      moreBtn +
    "</section>";
  }

  function renderChips(brands) {
    var html = '<button class="chip" type="button" data-brand="all" aria-pressed="true">전체<span class="n">' +
      state.data.products.length + "</span></button>";
    html += brands.map(function (b) {
      return '<button class="chip" type="button" data-brand="' + esc(b.name) + '" aria-pressed="false">' +
        esc(tail(b.name)) + '<span class="n">' + b.count + "</span></button>";
    }).join("");
    el.chips.innerHTML = html;
    el.chips.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      state.brand = btn.getAttribute("data-brand");
      Array.prototype.forEach.call(el.chips.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", c === btn ? "true" : "false");
      });
      paint();
    });
  }

  function bindMore() {
    el.list.addEventListener("click", function (e) {
      var btn = e.target.closest(".more");
      if (!btn) return;
      var name = btn.getAttribute("data-brand");
      state.open[name] = true;
      paint();
    });
  }

  function paint() {
    var brands = group(state.data.products);
    var shown = state.brand === "all" ? brands : brands.filter(function (b) { return b.name === state.brand; });
    el.list.innerHTML = shown.map(brandHTML).join("");
    el.empty.hidden = shown.length > 0;
    if (state.brand !== "all") el.chips.scrollIntoView({ block: "nearest" });
  }

  function boot(data) {
    state.data = data;
    var products = data.products || [];
    var brands = group(products);

    el.stats.textContent = "브랜드 " + brands.length + "곳 · 상품 " + products.length + "개 · " + (data.checked_label || "");
    el.stamp.textContent = data.updated_short || "업데이트";
    el.checked.textContent = data.checked_label || "-";
    if (data.disclosure) el.disclosure.textContent = data.disclosure;
    if (data.slogan) el.slogan.textContent = data.slogan;
    if (data.handle) el.handle.textContent = data.handle;

    renderChips(brands);
    bindMore();
    el.list.innerHTML = "";
    paint();
  }

  fetch(DATA_URL, { cache: "no-cache" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(boot)
    .catch(function (err) {
      el.list.innerHTML = '<p class="loading">상품 목록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.<br>' +
        '<span style="font-size:11px;opacity:.6">' + esc(err && err.message) + "</span></p>";
    });
})();
