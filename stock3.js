/* شاشة أرصدة الأصناف لكل مخزن — فوق برنامج المخازن من غير ما تلمس منطق acct.js */
(function () {
  var KEY = "sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function n(v) { return Number(v) || 0; }
  function M(v) { var x = n(v); return (x < 0 ? "\u200E" : "") + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م"; }
  function Q(v) { var x = n(v); return (Math.abs(x % 1) < 1e-9) ? String(x) : x.toLocaleString("en-US", { maximumFractionDigits: 3 }); }
  function key() { return (location.hash || "").replace(/^#/, "").split("?")[0]; }
  function D() { return (window.W && window.W.S) || {}; }

  function rows() {
    var S = D(), itm = (S.itm || []).filter(function (i) { return i.kind === "product" && i.active !== false; });
    var whs = (S.wh || []).filter(function (w) { return w.active !== false; });
    var mv = (S.stk || []).filter(function (m) { return !m.voided; });
    return { itm: itm, whs: whs, mv: mv };
  }
  function bal(it, wh, mv) {
    return mv.filter(function (m) { return String(m.item_id) === String(it.id) && String(m.wh_id || "") === String(wh); })
      .reduce(function (a, m) { return a + n(m.qty); }, 0);
  }
  function draw() {
    var v = $("#view"); if (!v) return;
    var t = $("#title"); if (t) t.textContent = "أرصدة الأصناف لكل مخزن";
    var h = $("#hact"); if (h) h.innerHTML = "";
    var R = rows(), q = (window.__stkQ || "").trim();
    if (q) R.itm = R.itm.filter(function (i) { return (i.name || "").indexOf(q) >= 0 || (i.sku || "").indexOf(q) >= 0; });
    var totalVal = 0, anyBal = 0;
    var head = '<tr><th>الصنف</th><th>الوحدة</th>' + R.whs.map(function (w) { return '<th>' + esc(w.name) + '</th>'; }).join("") + '<th>الإجمالي</th><th>القيمة</th></tr>';
    var body = R.itm.map(function (i) {
      var cells = R.whs.map(function (w) { var b = bal(i, w.id, R.mv); if (b) anyBal++; return '<td class="' + (b < 0 ? "neg" : b === 0 ? "muted" : "") + '">' + Q(b) + '</td>'; }).join("");
      var tot = R.whs.reduce(function (a, w) { return a + bal(i, w.id, R.mv); }, 0);
      var val = tot * n(i.cost); totalVal += val;
      return '<tr><td>' + esc(i.name) + (i.sku ? ' <span class="muted" style="font-size:11px">' + esc(i.sku) + '</span>' : "") + '</td><td>' + esc(i.unit || "") + '</td>' + cells + '<td><b>' + Q(tot) + '</b></td><td>' + M(val) + '</td></tr>';
    }).join("");
    v.innerHTML = '<div class="grid k4">'
      + '<div class="card kpi"><div class="l">أصناف</div><div class="v">' + Q(R.itm.length) + '</div></div>'
      + '<div class="card kpi"><div class="l">مخازن</div><div class="v">' + Q(R.whs.length) + '</div></div>'
      + '<div class="card kpi"><div class="l">قيمة المخزون (بالتكلفة)</div><div class="v">' + M(totalVal) + '</div></div>'
      + '<div class="card kpi"><div class="l">أصناف ليها رصيد</div><div class="v">' + Q(R.itm.filter(function (i) { return R.whs.some(function (w) { return bal(i, w.id, R.mv) !== 0; }); }).length) + '</div></div>'
      + '</div>'
      + '<div class="card" style="margin-top:12px"><input id="stkq" placeholder="بحث بالاسم أو الكود" value="' + esc(q) + '"></div>'
      + '<div class="card tw" style="margin-top:12px"><table>' + head + body + '</table>'
      + (R.itm.length ? "" : '<p class="muted">مفيش أصناف من نوع «خامة» — ضيفها من الخدمات والأصناف.</p>')
      + '</div>'
      + '<div class="card" style="margin-top:12px"><p class="muted">الرصيد بيتحسب من حركات المخزون غير الملغية لكل مخزن على حدة. الأصناف اللي رصيدها صفر بتبان باهتة.</p></div>';
    var box = $("#stkq");
    if (box) box.oninput = function () { window.__stkQ = box.value; draw(); box = $("#stkq"); if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); } };
  }
  var CUR = 0;
  function route() {
    if (key() !== "stkbal") return;
    var v = $("#view"); if (!v) return;
    if (v.querySelector('[data-stk3]')) return;
    draw();
    var vv = $("#view"); if (vv) vv.setAttribute("data-stk3", "1");
  }
  function link() {
    var nav = $("#nav"); if (!nav) return;
    if (nav.querySelector('a[href="#stkbal"]')) return;
    var a = document.createElement("a"); a.href = "#stkbal";
    a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/></svg></span>أرصدة المخازن';
    var anchor = nav.querySelector('a[href="#wh"]') || nav.querySelector('a[href="#stk"]');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(a, anchor.nextSibling); else nav.appendChild(a);
  }
  function tick() { link(); route(); }
  function boot() {
    /* الصفحة بتفضل شاشة دخول لحد ما الجلسة تتأكد، والشل بيتـrender بعد كده —
       فبنستنى #view و#nav يظهروا بدل ما نحاول مرة واحدة ونستسلم */
    var tries = 0, iv = setInterval(function () {
      tries++;
      var v = $("#view"), nav = $("#nav");
      if (v && nav) {
        clearInterval(iv);
        try { new MutationObserver(function () { setTimeout(tick, 60); }).observe(v, { childList: true }); } catch (e) { }
        try { new MutationObserver(function () { setTimeout(tick, 60); }).observe(nav, { childList: true }); } catch (e) { }
        tick();
      }
      if (tries > 600) clearInterval(iv);
    }, 400);
    window.addEventListener("hashchange", function () { setTimeout(tick, 90); });
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href="#stkbal"]') : null;
      if (a) setTimeout(tick, 60);
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
