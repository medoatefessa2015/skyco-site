/* طبقة تنظيم (نموذج تجريبي) — بتشتغل فوق البرنامج الحالي من غير ما تغيّر أي منطق أو بيانات */
(function () {
  var GROUPS = [
    ["نظرة عامة", ["dash", "rep"]],
    ["البيع والشراء", ["inv", "quo", "bill", "cus", "sup", "itm"]],
    ["التشغيل اليومي", ["exp", "pay", "acc", "prj", "wrk", "chq"]],
    ["المخازن", ["wdash", "wh", "stk", "wcnt", "wrep"]],
    ["أدوات", ["par", "imp", "set"]]
  ];
  var CREATE = [
    ["مصروف جديد", "مصروف"], ["فاتورة جديدة", "فاتورة"], ["عرض سعر جديد", "عرض سعر"], ["دفعة جديدة", "دفعة"]
  ];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return (e.textContent || "").trim(); }

  function navLinks() { return $$('#nav a[href^="#"], #nav button'); }
  function keyOf(a) { var h = a.getAttribute("href") || ""; return h.replace(/^#/, ""); }

  /* 1) تجميع القائمة الجانبية في أقسام */
  function groupNav() {
    var nav = $("#nav"); if (!nav) return;
    var links = navLinks().filter(function (a) { return keyOf(a); });
    if (links.length < 6) return;                                   // القائمة لسه بتتحمّل
    if (nav.dataset.grp === "1" && nav.querySelector(".navgrp")) return;  // معمولة بالفعل
    var map = {}, others = [];
    navLinks().forEach(function (a) { var k = keyOf(a); if (k) map[k] = a; else others.push(a); });
    var frag = document.createDocumentFragment();
    GROUPS.forEach(function (g) {
      var items = g[1].map(function (k) { return map[k]; }).filter(Boolean);
      if (!items.length) return;
      var h = document.createElement("div"); h.className = "navgrp"; h.textContent = g[0];
      frag.appendChild(h);
      items.forEach(function (a) { frag.appendChild(a); });
    });
    others.forEach(function (a) { frag.appendChild(a); });
    nav.innerHTML = ""; nav.appendChild(frag);
    nav.dataset.grp = "1";
  }

  /* 2) تشغيل الإجراءات الموجودة في البرنامج نفسه */
  function clickCreate(word) {
    var b = $$("button").filter(function (x) { return txt(x).indexOf(word) > -1 && txt(x).length < 24; })[0];
    if (b) { b.click(); return true; }
    var plus = $$("button").filter(function (x) { return txt(x) === "＋ جديد" || txt(x) === "+ جديد"; })[0];
    if (plus) { plus.click(); return true; }
    return false;
  }

  /* 3) لوحة إجراءات سريعة */
  function palette() {
    if ($("#qa-ov")) { $("#qa-ov").remove(); return; }
    var ov = document.createElement("div"); ov.id = "qa-ov";
    var box = document.createElement("div"); box.id = "qa-box";
    var inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "اكتب اسم شاشة أو إجراء… (مصروف، فاتورة، تقارير)";
    var list = document.createElement("div"); list.id = "qa-list";
    box.appendChild(inp); box.appendChild(list); ov.appendChild(box); document.body.appendChild(ov);

    var rows = [];
    CREATE.forEach(function (c) { rows.push({ label: c[0], kind: "create", word: c[1], hint: "إجراء" }); });
    GROUPS.forEach(function (g) {
      g[1].forEach(function (k) {
        var a = $$('#nav a[href="#' + k + '"]')[0];
        if (a) rows.push({ label: txt(a).replace(/^[^\p{L}]+/u, ""), kind: "nav", key: k, hint: g[0], icon: (a.querySelector("i") || {}).textContent || "" });
      });
    });

    function draw(q) {
      list.innerHTML = "";
      var shown = rows.filter(function (r) { return !q || r.label.indexOf(q) > -1 || (r.hint || "").indexOf(q) > -1; });
      shown.slice(0, 40).forEach(function (r, i) {
        var b = document.createElement("button"); b.type = "button";
        b.innerHTML = '<span>' + (r.icon || (r.kind === "create" ? "＋" : "•")) + "</span><span>" + r.label + "</span><small>" + (r.hint || "") + "</small>";
        if (i === 0) b.className = "sel";
        b.onclick = function () {
          ov.remove();
          if (r.kind === "create") clickCreate(r.word);
          else { location.hash = "#" + r.key; }
        };
        list.appendChild(b);
      });
      if (!shown.length) list.innerHTML = '<div class="sec">مفيش نتائج</div>';
    }
    draw("");
    inp.oninput = function () { draw(inp.value.trim()); };
    inp.onkeydown = function (e) {
      var items = $$("#qa-list button"); var sel = items.findIndex(function (x) { return x.className === "sel"; });
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var n = sel + (e.key === "ArrowDown" ? 1 : -1); if (n < 0) n = items.length - 1; if (n >= items.length) n = 0;
        items.forEach(function (x) { x.className = ""; }); if (items[n]) items[n].className = "sel";
      } else if (e.key === "Enter") { e.preventDefault(); if (items[sel] || items[0]) (items[sel] || items[0]).click(); }
      else if (e.key === "Escape") { ov.remove(); }
    };
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    setTimeout(function () { inp.focus(); }, 30);
  }

  /* 4) زر ＋ إجراء سريع في الهيدر + اختصار Ctrl+/ */
  function addHeaderBtn() {
    var hd = $("main>header"); if (!hd || $("#qa-btn")) return;
    var b = document.createElement("button");
    b.id = "qa-btn"; b.type = "button"; b.className = "btn sec";
    b.innerHTML = "＋ إجراء سريع";
    b.style.cssText = "min-height:40px;white-space:nowrap";
    b.onclick = palette;
    var plus = $$("button", hd).filter(function (x) { return txt(x).indexOf("جديد") > -1; })[0];
    if (plus && plus.parentNode) plus.parentNode.insertBefore(b, plus); else hd.appendChild(b);
  }
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "/") { e.preventDefault(); palette(); }
  });

  /* 5) شريط إجراءات فوق الداشبورد */
  function quickStrip() {
    var v = $("#view"); if (!v || v.dataset.qs === "1") return;
    if (location.hash && location.hash !== "#dash") return;
    var grid = $(".grid.k4", v); if (!grid) return;
    var strip = document.createElement("div"); strip.className = "qa-strip";
    CREATE.forEach(function (c) {
      var b = document.createElement("button"); b.type = "button";
      b.innerHTML = "<b>＋</b>" + c[0];
      b.onclick = function () { clickCreate(c[1]); };
      strip.appendChild(b);
    });
    grid.parentNode.insertBefore(strip, grid);
    v.dataset.qs = "1";
  }

  /* 6) شريط سفلي للموبايل: ٥ عناصر */
  function bottomBar() {
    var b = $("#bnav"); if (!b || b.dataset.nb === "1") return;
    var items = [["dash", "📊", "الرئيسية"], ["exp", "💸", "مصروفات"], ["__new", "＋", ""], ["inv", "🧾", "فواتير"], ["__more", "☰", "المزيد"]];
    b.innerHTML = "";
    items.forEach(function (it) {
      var el = document.createElement(it[0].charAt(0) === "_" ? "button" : "a");
      el.innerHTML = "<i>" + it[1] + "</i>" + (it[2] ? "<span>" + it[2] + "</span>" : "");
      if (it[0] === "__new") { el.className = "fabbtn"; el.onclick = palette; }
      else if (it[0] === "__more") { el.onclick = function () { var s = $("#side"); if (s) s.classList.toggle("open"); }; }
      else { el.setAttribute("href", "#" + it[0]); el.onclick = function () { setTimeout(render, 60); }; }
      b.appendChild(el);
    });
    b.dataset.nb = "1";
  }

  function markActive() {
    var k = (location.hash || "#dash").replace(/^#/, "");
    $$("#bnav a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + k); });
  }



  function tagExpenseForm() {
    var box = document.getElementById('mbox'); if (!box) return;
    var h = box.querySelector('h3, h2');
    var isExp = h && /مصروف/.test(h.textContent || '');
    box.classList.toggle('exp-form', !!isExp);
  }

  function render() {
    try { groupNav(); } catch (e) {}
    try { addHeaderBtn(); } catch (e) {}
    try { quickStrip(); } catch (e) {}
    try { bottomBar(); } catch (e) {}
    try { tagExpenseForm(); } catch (e) {}
    try { markActive(); } catch (e) {}
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(render, 120); }
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("hashchange", soon);
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(soon, 600);
})();
