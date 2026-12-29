/* شاشة أرصدة الأصناف لكل مخزن — فوق برنامج المخازن من غير ما تلمس منطق acct.js
   بتفتح كطبقة فوق الصفحة (مش route) لأن برنامج المخازن بيرجّع أي hash مش معروف لـwdash */
(function () {
  var BTN = "stk3btn", OV = "stk3ov";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function n(v) { return Number(v) || 0; }
  function M(v) { var x = n(v); return (x < 0 ? "\u200E" : "") + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م"; }
  function Q(v) { var x = n(v); return (Math.abs(x % 1) < 1e-9) ? String(x) : x.toLocaleString("en-US", { maximumFractionDigits: 3 }); }
  function D() { return (window.W && window.W.S) || {}; }

  function rows() {
    var S = D();
    var itm = (S.itm || []).filter(function (i) { return i.kind === "product" && i.active !== false; });
    var whs = (S.wh || []).filter(function (w) { return w.active !== false; });
    var mv = (S.stk || []).filter(function (m) { return !m.voided; });
    return { itm: itm, whs: whs, mv: mv };
  }
  function bal(it, wh, mv) {
    return mv.filter(function (m) { return String(m.item_id) === String(it.id) && String(m.wh_id || "") === String(wh); })
      .reduce(function (a, m) { return a + n(m.qty); }, 0);
  }

  function body() {
    var R = rows(), q = (window.__stkQ || "").trim();
    if (q) R.itm = R.itm.filter(function (i) { return (i.name || "").indexOf(q) >= 0 || (i.sku || "").indexOf(q) >= 0; });
    var totalVal = 0;
    var head = '<tr><th>الصنف</th><th>الوحدة</th>' + R.whs.map(function (w) { return "<th>" + esc(w.name) + "</th>"; }).join("") + "<th>الإجمالي</th><th>القيمة</th></tr>";
    var bodyRows = R.itm.map(function (i) {
      var cells = R.whs.map(function (w) { var b = bal(i, w.id, R.mv); return '<td class="' + (b < 0 ? "neg" : b === 0 ? "muted" : "") + '">' + Q(b) + "</td>"; }).join("");
      var tot = R.whs.reduce(function (a, w) { return a + bal(i, w.id, R.mv); }, 0);
      var val = tot * n(i.cost); totalVal += val;
      return "<tr><td>" + esc(i.name) + (i.sku ? ' <span class="muted" style="font-size:11px">' + esc(i.sku) + "</span>" : "") + "</td><td>" + esc(i.unit || "") + "</td>" + cells + "<td><b>" + Q(tot) + "</b></td><td>" + M(val) + "</td></tr>";
    }).join("");
    var withBal = R.itm.filter(function (i) { return R.whs.some(function (w) { return bal(i, w.id, R.mv) !== 0; }); }).length;
    return '<div class="grid k4" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">'
      + '<div class="card kpi" style="padding:10px"><div class="l muted" style="font-size:11.5px">أصناف</div><div class="v" style="font-size:20px;font-weight:800">' + Q(R.itm.length) + "</div></div>"
      + '<div class="card kpi" style="padding:10px"><div class="l muted" style="font-size:11.5px">مخازن</div><div class="v" style="font-size:20px;font-weight:800">' + Q(R.whs.length) + "</div></div>"
      + '<div class="card kpi" style="padding:10px"><div class="l muted" style="font-size:11.5px">قيمة المخزون (بالتكلفة)</div><div class="v" style="font-size:20px;font-weight:800">' + M(totalVal) + "</div></div>"
      + '<div class="card kpi" style="padding:10px"><div class="l muted" style="font-size:11.5px">أصناف ليها رصيد</div><div class="v" style="font-size:20px;font-weight:800">' + Q(withBal) + "</div></div>"
      + "</div>"
      + '<div class="card" style="margin-top:10px;padding:8px"><input id="stkq" placeholder="بحث بالاسم أو الكود" value="' + esc(q) + '" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid var(--br,#dde);border-radius:10px;background:transparent;color:inherit;font:inherit"></div>'
      + '<div class="card tw" style="margin-top:10px;overflow:auto"><table style="width:100%;min-width:0;border-collapse:collapse;font-size:12px">' + head + bodyRows + "</table>"
      + (R.itm.length ? "" : '<p class="muted" style="padding:10px">مفيش أصناف من نوع «خامة» — ضيفها من الخدمات والأصناف.</p>')
      + "</div>"
      + '<div class="card" style="margin-top:10px;padding:10px"><p class="muted" style="margin:0;font-size:12px">الرصيد بيتحسب من حركات المخزون غير الملغية لكل مخزن على حدة.</p></div>';
  }

  function theme() {
    var ov = document.getElementById(OV); if (!ov) return;
    var b = getComputedStyle(document.body);
    var card = document.querySelector("#app .card");
    var c = card ? getComputedStyle(card) : null;
    ov.style.background = b.backgroundColor;
    ov.style.color = b.color;
    Array.prototype.forEach.call(ov.querySelectorAll(".card"), function (el) {
      el.style.background = c ? c.backgroundColor : "";
      el.style.border = "1px solid " + (c ? c.borderTopColor : "rgba(0,0,0,.12)");
      el.style.borderRadius = "14px";
    });
  }
  function paint() {
    var box = document.getElementById("stk3body"); if (!box) return;
    box.innerHTML = body();
    theme();
    var q = document.getElementById("stkq");
    if (q) q.oninput = function () {
      window.__stkQ = q.value;
      var pos = q.selectionStart;
      paint();
      var q2 = document.getElementById("stkq");
      if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) { } }
    };
  }

  function close() {
    var ov = document.getElementById(OV);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function open() {
    close();
    var ov = document.createElement("div");
    ov.id = OV;
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "أرصدة الأصناف لكل مخزن");
    ov.style.cssText = "position:fixed;inset:0;z-index:9999;overflow:auto;background:var(--bg,#f4f5f9);color:var(--tx,#16213e);padding:10px 10px calc(16px + env(safe-area-inset-bottom))";
    ov.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px 10px">'
      + '<b style="font-size:16px">أرصدة الأصناف لكل مخزن</b>'
      + '<button type="button" id="stk3close" style="border:1px solid var(--br,#dde);background:transparent;color:inherit;border-radius:10px;padding:6px 12px;font:inherit;cursor:pointer">إغلاق</button>'
      + "</div><style>#stk3ov table th,#stk3ov table td{padding:4px 5px;white-space:nowrap}#stk3ov table td:first-child,#stk3ov table th:first-child{white-space:normal;word-break:break-word}#stk3ov table th{font-size:11.5px;opacity:.75;font-weight:700}</style><div id=\"stk3body\"></div>";
    document.body.appendChild(ov);
    var c = document.getElementById("stk3close");
    if (c) c.onclick = close;
    paint();
  }

  function bind() {
    var b = document.getElementById(BTN);
    if (!b || b.__stk3) return;
    b.__stk3 = 1;
    b.addEventListener("click", function (e) { e.preventDefault(); open(); });
  }

  function boot() {
    /* الصفحة بتفضل شاشة دخول لحد ما الجلسة تتأكد، والشل بيتـrender بعد كده —
       فبنستنى زرار الشاشة يظهر بدل ما نحاول مرة واحدة ونستسلم */
    var tries = 0, iv = setInterval(function () {
      tries++;
      bind();
      if (document.getElementById(BTN) || tries > 600) clearInterval(iv);
    }, 400);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.id === "stk3ov") close();
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.__stk3open = open;
})();
