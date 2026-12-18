/* شاشات المحاسب الجديدة: الإعدادات · المحتجز · ربحية الموقع · مقاولو الباطن · أوامر الشراء · أوامر التغيير · تحويل المخازن
   بتقرا من الجداول والviews اللي جهزها وكيل الداتا، وبتشتغل فوق البرنامج الحالي من غير ما تلمس منطق acct.js */
(function () {
  var SBX = "https://yyqrlkuvaqlstybqlzgd.supabase.co";
  var KEYX = "sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";

  function tk() { try { return localStorage.getItem("sky_atok"); } catch (e) { return null; } }
  function rtk() { try { return localStorage.getItem("sky_art"); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function n(v) { return Number(v) || 0; }
  function M(v) { var x = n(v); return (x < 0 ? "\u200E" : "") + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م"; }
  function Q(v) { var x = n(v); return (Math.abs(x % 1) < 1e-9) ? String(x) : x.toLocaleString("en-US", { maximumFractionDigits: 3 }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dmy(d) { if (!d) return "—"; var p = String(d).slice(0, 10).split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(d); }
  function pct(v) { return Q(v) + "%"; }
  function toast(m) { try { var t = document.getElementById("toast"); if (t) { t.textContent = m; t.className = "toast on"; setTimeout(function () { t.className = "toast"; }, 2400); } } catch (e) { } }

  async function refreshTok() {
    var rt = rtk(); if (!rt) return false;
    var r = await fetch(SBX + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEYX, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: rt }) });
    if (!r.ok) return false;
    var j = await r.json(); if (!j.access_token) return false;
    try { localStorage.setItem("sky_atok", j.access_token); localStorage.setItem("sky_art", j.refresh_token); } catch (e) { }
    return true;
  }
  async function req(path, opt) {
    opt = opt || {};
    var r = await fetch(SBX + path, {
      method: opt.method || "GET",
      headers: { apikey: KEYX, Authorization: "Bearer " + tk(), "Content-Type": "application/json", Prefer: "return=representation" },
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (r.status === 401 && !opt.retry) { if (await refreshTok()) return req(path, Object.assign({ retry: 1 }, opt)); }
    var txt = await r.text(), j = null;
    try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = null; }
    if (!r.ok) {
      var msg = (j && (j.message || j.hint || j.details)) || txt || ("خطأ " + r.status);
      if (/permission denied|row-level security/i.test(msg)) msg = "مفيش صلاحية للكائن ده — ابعت اسمه للداتا.";
      throw new Error(msg);
    }
    return j;
  }
  function get(t, q) { return req("/rest/v1/" + t + (q || "")); }
  function post(t, body) { return req("/rest/v1/" + t, { method: "POST", body: body }); }
  function patch(t, filter, body) { return req("/rest/v1/" + t + "?" + filter, { method: "PATCH", body: body }); }
  function rpc(fn, args) { return req("/rest/v1/rpc/" + fn, { method: "POST", body: args }); }

  function meUid() {
    try {
      var t = tk(), p = JSON.parse(decodeURIComponent(escape(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))));
      return { id: p.sub, email: p.email };
    } catch (e) { return { id: null, email: "" }; }
  }

  /* ---------- هيكل الشاشة ---------- */
  var CUR = 0, DRAWN = "";
  function vw() { return document.getElementById("view"); }
  function head(html) { var v = vw(); if (v) v.innerHTML = html; }
  var TITLE_NOW = "";
  function applyChrome() {
    if (!TITLE_NOW) return;
    var e = document.getElementById("title");
    if (e && e.textContent !== TITLE_NOW) e.textContent = TITLE_NOW;
    var h = document.getElementById("hact");
    if (h && h.innerHTML) h.innerHTML = "";
  }
  function setHead(t) { TITLE_NOW = t; applyChrome(); }
  function load1() { head('<div class="card" data-acct3-view="1"><p class="muted">بيتحمّل…</p></div>'); }
  function fail(e) { head('<div class="card" data-acct3-view="1"><p class="err">مش قادر أقرأ البيانات: ' + esc(e && e.message) + '</p><p class="muted">لو الرسالة عن الصلاحيات، ابعت اسم الكائن للداتا.</p></div>'); }
  function empty(t) { return '<p class="muted" style="padding:8px 0">' + t + '</p>'; }
  function kpi(l, v, cls) { return '<div class="card kpi"><div class="l">' + l + '</div><div class="v' + (cls ? " " + cls : "") + '">' + v + '</div></div>'; }

  /* ---------- المودال ---------- */
  function openM(html) {
    var m = document.getElementById("modal"), b = document.getElementById("mbox");
    if (!m || !b) return; b.innerHTML = html; m.hidden = false;
  }
  function closeM() {
    try { if (window.W && window.W.close) { window.W.close(); return; } } catch (e) { }
    var m = document.getElementById("modal"); if (m) m.hidden = true;
  }
  function mErr(id, msg) { var e = document.getElementById(id); if (e) { e.textContent = msg; } else { toast(msg); } }

  /* ---------- القائمة ---------- */
  var IC = {
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.2M12 18.8V21M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3 12h2.2M18.8 12H21M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18 20c0-2.4-.8-4-2.2-5"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    edit: '<path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4 16.5V20z"/><path d="M13.5 6.5l4 4"/>',
    list: '<path d="M4 7h16M4 12h10M4 17h13"/>'
  };
  var LINKS = [["acset", "إعدادات المحاسب", "gear"], ["ret", "المحتجز", "clock"], ["pprofit", "ربحية المواقع", "chart"],
    ["subs", "مقاولو الباطن", "users"], ["po", "أوامر الشراء", "doc"], ["co", "أوامر التغيير", "edit"], ["trf", "تحويل المخازن", "list"]];

  function ensureNav() {
    var nav = document.getElementById("nav"); if (!nav) return;
    if (nav.querySelector('a[href="#acset"]')) return;
    var g = document.createElement("div"); g.className = "navgrp"; g.textContent = "المحاسب المتقدم"; g.setAttribute("data-acct3", "1");
    nav.appendChild(g);
    LINKS.forEach(function (l) {
      var a = document.createElement("a"); a.href = "#" + l[0]; a.setAttribute("data-acct3", "1");
      a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[l[2]] + '</svg></span>' + l[1];
      nav.appendChild(a);
    });
  }

  function key() { return (location.hash || "").replace(/^#/, "").split("?")[0]; }
  var ROUTES = {
    acset: { t: "إعدادات المحاسب", d: sSettings },
    ret: { t: "المحتجز المستحق", d: sRet },
    pprofit: { t: "ربحية المواقع", d: sProfit },
    subs: { t: "مقاولو الباطن", d: sSubs },
    po: { t: "أوامر الشراء", d: sPo },
    co: { t: "أوامر التغيير", d: sCo },
    trf: { t: "تحويل المخازن", d: sTrf }
  };
  function route() {
    var k = key(), r = ROUTES[k]; if (!r) return;
    var v = vw(); if (!v) return;
    if (DRAWN === k && v.querySelector('[data-acct3-view]')) return;
    DRAWN = k; var my = ++CUR;
    setHead(r.t); load1();
    Promise.resolve().then(function () { return r.d(my); }).catch(function (e) { if (my === CUR) fail(e); });
  }

  /* ---------- أدوات الحقول ---------- */
  function inp(id, type, val, step, extra) {
    return '<input id="' + id + '" type="' + type + '"' + (step ? ' step="' + step + '" inputmode="decimal"' : '') + (extra || "") + ' value="' + esc(val == null ? "" : val) + '">';
  }
  function selF(id, val, opts) {
    return '<select id="' + id + '">' + opts.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val == null ? "" : val) ? " selected" : "") + '>' + esc(o[1]) + '</option>';
    }).join("") + '</select>';
  }
  function L(l, c) { return '<label>' + l + c + '</label>'; }

  /* ================= ١) إعدادات المحاسب ================= */
  async function sSettings(my) {
    var rows = await get("acc_settings", "?id=eq.1&select=*");
    if (my !== CUR) return;
    var s = rows[0] || {};
    var def = { retention_pct: 5, retention_release_months: 3, advance_mode: "pct", advance_recover_pct: 10, advance_recover_fixed: 0, sub_contract_type: "boq", statement_basis: "qty", co_requires_approval: true, multi_warehouse: true };
    Object.keys(def).forEach(function (k) { if (s[k] === undefined || s[k] === null) s[k] = def[k]; });

    var h = '<div class="card" data-acct3-view="1"><div class="rowb"><b>إعدادات المحاسب</b><span class="muted" id="acset_st" style="font-size:12px">' + (s.updated_at ? "آخر تعديل " + dmy(s.updated_at) : "") + '</span></div>'
      + '<p class="muted">كل رقم هنا بيتحفظ فورًا وبيتقرا لحظيًا في المستخلصات والدفعات — مفيش قيمة مزروعة في الكود.</p></div>'
      + '<div class="grid k2" style="margin-top:12px">'
      + '<div class="card"><b>المحتجز</b><div class="f" style="margin-top:8px">'
      + L("نسبة المحتجز %", inp("retention_pct", "number", s.retention_pct, "0.01"))
      + L("مدة الإفراج (شهور)", inp("retention_release_months", "number", s.retention_release_months, "1"))
      + '</div><p class="muted" style="font-size:12px">بتتطبق على المستخلصات الجديدة، والمستخلص اللي له نسبة خاصة بيمشي على نسبته.</p></div>'
      + '<div class="card"><b>استرداد الدفعة المقدمة</b><div class="f" style="margin-top:8px">'
      + L("الطريقة", selF("advance_mode", s.advance_mode, [["pct", "نسبة من كل مستخلص"], ["fixed", "مبلغ ثابت لكل مستخلص"]]))
      + '<div id="adv_pct_w">' + L("نسبة الاسترداد %", inp("advance_recover_pct", "number", s.advance_recover_pct, "0.01")) + '</div>'
      + '<div id="adv_fix_w">' + L("المبلغ الثابت", inp("advance_recover_fixed", "number", s.advance_recover_fixed, "0.01")) + '</div>'
      + '</div><p class="muted" style="font-size:12px">الاسترداد بيتوقف عند الباقي من المقدمة، مش بيتعداها.</p></div>'
      + '<div class="card"><b>عقود الباطن والمستخلصات</b><div class="f" style="margin-top:8px">'
      + L("نوع عقد الباطن الافتراضي", selF("sub_contract_type", s.sub_contract_type, [["boq", "مقايسة (بنود)"], ["lump", "مقطوعة"]]))
      + L("أساس المستخلص", selF("statement_basis", s.statement_basis, [["qty", "كميات منفذة"], ["pct", "نسبة إنجاز"]]))
      + '</div></div>'
      + '<div class="card"><b>الاعتماد والمخازن</b><div class="f" style="margin-top:8px">'
      + L("اعتماد أمر التغيير قبل احتسابه", selF("co_requires_approval", String(s.co_requires_approval), [["true", "نعم — لازم اعتماد"], ["false", "لا — يتحسب على طول"]]))
      + L("أكتر من مخزن", selF("multi_warehouse", String(s.multi_warehouse), [["true", "نعم"], ["false", "لا — مخزن واحد"]]))
      + '</div><p class="muted" style="font-size:12px">اعتماد أوامر التغيير بيتسجل باسم اللي اعتمد ووقت الاعتماد.</p></div>'
      + '</div>';
    head(h);

    var MAP = { retention_pct: "num", retention_release_months: "int", advance_mode: "txt", advance_recover_pct: "num", advance_recover_fixed: "num", sub_contract_type: "txt", statement_basis: "txt", co_requires_approval: "bool", multi_warehouse: "bool" };
    function advShow() {
      var m = document.getElementById("advance_mode").value;
      var p = document.getElementById("adv_pct_w"), f = document.getElementById("adv_fix_w");
      if (p) p.style.display = m === "pct" ? "" : "none";
      if (f) f.style.display = m === "fixed" ? "" : "none";
    }
    advShow();
    Object.keys(MAP).forEach(function (k) {
      var el = document.getElementById(k); if (!el) return;
      el.onchange = async function () {
        var v = el.value, body = {};
        if (MAP[k] === "num") v = Number(v) || 0;
        else if (MAP[k] === "int") v = Math.round(Number(v) || 0);
        else if (MAP[k] === "bool") v = v === "true";
        body[k] = v;
        try {
          await patch("acc_settings", "id=eq.1", body);
          toast("اتحفظ");
          var st = document.getElementById("acset_st"); if (st) st.textContent = "آخر تعديل " + dmy(today());
          if (k === "advance_mode") advShow();
        } catch (e) { toast("مش اتحفظ: " + e.message); }
      };
    });
  }

  /* ================= ٢) المحتجز ================= */
  async function sRet(my) {
    var R = await get("v_retention_due", "?select=*&order=release_due_date.asc");
    if (my !== CUR) return;
    R = R || [];
    var t = today();
    var held = 0, due = 0, dueN = 0;
    R.forEach(function (r) {
      held += n(r.held);
      var d = String(r.release_due_date || "").slice(0, 10);
      if (d && d <= t) { due += n(r.held); dueN++; }
    });
    var rows = R.map(function (r) {
      var d = String(r.release_due_date || "").slice(0, 10);
      var isDue = d && d <= t;
      return '<tr><td>' + esc(r.project || "—") + '</td><td>' + esc(r.number || "—") + '</td><td>' + dmy(r.st_date) + '</td><td>' + M(r.work_value) + '</td><td>' + pct(r.retention_pct) + '</td><td>' + M(r.retention_amount) + '</td><td>' + M(r.released) + '</td><td><b>' + M(r.held) + '</b></td><td>' + dmy(r.release_due_date) + '</td><td><span class="tag ' + (isDue ? "o" : "g") + '">' + (isDue ? "مستحق" : "لسه") + '</span></td></tr>';
    }).join("");

    head('<div class="grid k4" data-acct3-view="1">'
      + kpi("إجمالي المحتجز", M(held))
      + kpi("مستحق للتحرير", M(due), due > 0 ? "neg" : "")
      + kpi("عدد المستخلصات", Q(R.length))
      + kpi("مستخلصات استحق موعدها", Q(dueN))
      + '</div>'
      + '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>المحتجز من مستخلصات العملاء</b><span class="muted" style="font-size:12px">المستخلصات المعتمدة اللي لسه فيها محتجز</span></div>'
      + '<table><tr><th>الموقع</th><th>المستخلص</th><th>التاريخ</th><th>قيمة الأعمال</th><th>النسبة</th><th>المحتجز</th><th>اتحرر</th><th>الباقي</th><th>تاريخ الاستحقاق</th><th>الحالة</th></tr>'
      + rows + '</table>' + (R.length ? "" : empty("مفيش محتجز مستحق دلوقتي — المحتجز بيظهر بعد اعتماد المستخلص.")) + '</div>'
      + '<div class="card" style="margin-top:12px"><b>المحتجز بيتحسب إزاي</b><p class="muted">نسبة المحتجز ومدة الإفراج من شاشة إعدادات المحاسب. تاريخ الاستحقاق = تاريخ المستخلص + المدة، والباقي هو اللي لسه محتفظ بيه العميل.</p></div>');
  }

  /* ================= ٣) ربحية الموقع ================= */
  async function sProfit(my) {
    var R = await get("v_project_profit", "?select=*&order=invoiced.desc");
    if (my !== CUR) return;
    R = R || [];
    var T = { c: 0, inv: 0, col: 0, cost: 0, prof: 0, ret: 0, adv: 0, sub: 0 };
    var isTest = function (r) { return /تجرب|اختبار|test/i.test(String(r.project || "")); };
    var TT = { inv: 0, cost: 0, prof: 0, n: 0, names: [] };
    var rows = R.map(function (r) {
      var inv = n(r.invoiced), cost = n(r.cost_actual), prof = inv - cost;
      var marg = inv > 0 ? (prof / inv * 100) : 0;
      var tst = isTest(r);
      if (tst) { TT.inv += inv; TT.cost += cost; TT.prof += prof; TT.n++; if (TT.names.length < 4) TT.names.push(String(r.project || "")); }
      T.c += n(r.contract_value_after_co); T.inv += inv; T.col += n(r.collected); T.cost += cost; T.prof += prof;
      T.ret += n(r.retention_held); T.adv += n(r.advance_outstanding); T.sub += n(r.subs_due);
      return '<tr' + (tst ? ' class="ds-test"' : '') + '><td>' + esc(r.project || "—") + (tst ? ' <span class="tag o" style="font-size:10.5px">تجريبي</span>' : "") + '<div class="muted" style="font-size:11.5px">' + esc(r.status || "") + '</div></td>'
        + '<td>' + M(r.contract_value_after_co) + (n(r.contract_value_after_co) !== n(r.contract_value) ? '<div class="muted" style="font-size:11.5px">قبل الأوامر ' + M(r.contract_value) + '</div>' : '') + '</td>'
        + '<td>' + M(inv) + '</td><td>' + M(r.collected) + '</td><td>' + M(cost) + '</td>'
        + '<td class="' + (prof >= 0 ? "pos" : "neg") + '"><b>' + M(prof) + '</b></td>'
        + '<td>' + (inv > 0 ? ((marg < 0 ? "\u200E" : "") + marg.toFixed(1) + '%') : "—") + '</td>'
        + '<td>' + M(r.retention_held) + '</td><td>' + M(r.advance_outstanding) + '</td>'
        + '<td>' + M(r.statements_net_due) + '</td><td>' + M(r.subs_due) + '</td></tr>';
    }).join("");

    head('<div class="grid k4" data-acct3-view="1">'
      + kpi("المفوتر", M(T.inv)) + kpi("المحصّل", M(T.col)) + kpi("التكلفة الفعلية", M(T.cost), "neg")
      + kpi("الربح من المفوتر", M(T.prof), T.prof >= 0 ? "pos" : "neg") + '</div>'
      + (TT.n ? '<div class="card" style="margin-top:12px;border-inline-start:4px solid #f9c83d;background:#fffbe9"><b>الإجماليات فوق فيها بيانات تجريبية</b>'
        + '<p class="muted" style="margin:6px 0 0">' + Q(TT.n) + ' صف تجريبي داخل في الأرقام (' + esc(TT.names.join(" · ")) + '): مفوتر ' + M(TT.inv) + ' وتكلفة ' + M(TT.cost) + '. دي مش أداء الشركة الحقيقي.'
        + ' بدون التجريبي: مفوتر <b>' + M(T.inv - TT.inv) + '</b> · تكلفة <b>' + M(T.cost - TT.cost) + '</b> · ربح <b>' + M(T.prof - TT.prof) + '</b>.</p></div>' : "")
      + '<div class="grid k4" style="margin-top:12px">'
      + kpi("قيمة العقود بعد الأوامر", M(T.c)) + kpi("محتجز عند العملاء", M(T.ret))
      + kpi("مقدمات لسه مستحقة", M(T.adv)) + kpi("مستحقات مقاولي الباطن", M(T.sub)) + '</div>'
      + '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>ربحية كل موقع</b><span class="muted" style="font-size:12px">المصدر: v_project_profit</span></div>'
      + '<table><tr><th>الموقع</th><th>العقد بعد الأوامر</th><th>المفوتر</th><th>المحصّل</th><th>التكلفة</th><th>الربح</th><th>الهامش</th><th>محتجز</th><th>مقدمة متبقية</th><th>مستخلصات مستحقة</th><th>باطن مستحق</th></tr>'
      + rows + '</table>' + (R.length ? "" : empty("مفيش مواقع مسجلة")) + '</div>'
      + '<div class="card" style="margin-top:12px"><b>الربح ده إيه بالظبط</b><p class="muted">الربح = المفوتر − التكلفة الفعلية المسجلة على الموقع. المصروفات العامة اللي مش مربوطة بموقع مش داخلة هنا، وبتظهر في تقرير الأرباح العام.</p></div>');
  }

  /* ================= ٤) مقاولو الباطن ================= */
  var SUBS = { sel: 0, B: [], St: [], prj: [], con: [] };
  function retLabel(v) {
    if (v === null || v === undefined || v === "") return "افتراضي";
    if (n(v) === 0) return "بدون";
    return pct(v);
  }
  function subStatements(cid) { return SUBS.St.filter(function (s) { return Number(s.contract_id) === Number(cid) && !s.voided; }); }

  async function sSubs(my) {
    var res = await Promise.all([
      get("v_sub_contract_balance", "?select=*&order=id.desc"),
      get("acc_sub_statements", "?select=*&order=id.desc&limit=500"),
      get("acc_projects", "?select=id,name&order=id.desc"),
      get("acc_contacts", "?select=id,name,kind,active&order=name.asc&limit=800")
    ]);
    if (my !== CUR) return;
    SUBS.B = res[0] || []; SUBS.St = res[1] || []; SUBS.prj = res[2] || []; SUBS.con = res[3] || [];
    if (!SUBS.B.some(function (c) { return Number(c.id) === Number(SUBS.sel); })) SUBS.sel = SUBS.B.length ? Number(SUBS.B[0].id) : 0;
    drawSubs();
  }
  function drawSubs() {
    var B = SUBS.B;
    var tv = 0, tw = 0, tn = 0, tr = 0;
    B.forEach(function (c) { tv += n(c.value); tw += n(c.work_done); tn += n(c.net_due_approved); tr += n(c.retention_held); });
    var rows = B.map(function (c) {
      var on = Number(c.id) === Number(SUBS.sel);
      return '<tr class="click' + (on ? ' sel' : '') + '" data-sub="' + c.id + '"><td><b>' + esc(c.contractor || "—") + '</b></td><td>' + esc(c.project || "—") + '</td>'
        + '<td>' + M(c.value) + '</td><td>' + M(c.work_done) + '</td><td>' + M(c.remaining_value) + '</td>'
        + '<td>' + retLabel(c.retention_pct) + '</td><td>' + M(c.retention_held) + '</td><td>' + M(c.advance_outstanding) + '</td>'
        + '<td><b>' + M(c.net_due_approved) + '</b></td><td>' + subStatements(c.id).length + '</td></tr>';
    }).join("");

    var sel = B.filter(function (c) { return Number(c.id) === Number(SUBS.sel); })[0];
    var st = sel ? subStatements(sel.id) : [];
    var stRows = st.map(function (s) {
      return '<tr><td>' + esc(s.number || "—") + '</td><td>' + dmy(s.st_date) + '</td><td>' + M(s.work_value) + '</td><td>' + pct(s.retention_pct) + '</td><td>' + M(s.retention_amount) + '</td><td>' + M(s.advance_recovered) + '</td><td>' + M(s.deductions) + '</td><td><b>' + M(s.net_due) + '</b></td><td><span class="tag ' + (/معتمد|approved/.test(String(s.status)) ? "g" : "o") + '">' + esc(s.status || "") + '</span></td></tr>';
    }).join("");

    head('<div class="grid k4" data-acct3-view="1">'
      + kpi("قيمة عقود الباطن", M(tv)) + kpi("المنفذ", M(tw)) + kpi("مستحق معتمد للمقاولين", M(tn), "neg") + kpi("محتجز من المقاولين", M(tr))
      + '</div>'
      + '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>عقود مقاولي الباطن</b><button class="btn sm" id="sub_new">+ عقد باطن</button></div>'
      + '<table><tr><th>المقاول</th><th>الموقع</th><th>قيمة العقد</th><th>المنفذ</th><th>المتبقي</th><th>النسبة</th><th>محتجز</th><th>مقدمة متبقية</th><th>مستحق معتمد</th><th>مستخلصات</th></tr>'
      + rows + '</table>' + (B.length ? '<p class="muted" style="font-size:11.5px;margin-top:6px">المحتجز: «افتراضي» = نسبة الإعدادات · «بدون» = مفيش محتجز · رقم = نسبة مخصصة للعقد.</p>' : empty("مفيش عقود باطن لسه — اضغط «+ عقد باطن».")) + '</div>'
      + (sel ? '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>مستخلصات ' + esc(sel.contractor || "") + ' — ' + esc(sel.project || "") + '</b><button class="btn sm" id="st_new">+ مستخلص</button></div>'
        + '<table><tr><th>الرقم</th><th>التاريخ</th><th>قيمة الأعمال</th><th>النسبة</th><th>محتجز</th><th>استرداد مقدمة</th><th>خصومات</th><th>الصافي</th><th>الحالة</th></tr>'
        + stRows + '</table>' + (st.length ? "" : empty("مفيش مستخلصات على العقد ده")) + '</div>' : ""));

    [].slice.call(document.querySelectorAll("#view tr[data-sub]")).forEach(function (tr) {
      tr.onclick = function () { SUBS.sel = Number(tr.getAttribute("data-sub")); drawSubs(); };
    });
    var nb = document.getElementById("sub_new"); if (nb) nb.onclick = subForm;
    var sb = document.getElementById("st_new"); if (sb) sb.onclick = function () { stForm(sel); };
  }

  function subForm() {
    var pOpt = SUBS.prj.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join("");
    var cOpt = SUBS.con.map(function (c) { var t = c.kind === "supplier" ? "مورد" : c.kind === "customer" ? "عميل" : ""; return '<option value="' + c.id + '">' + esc(c.name) + (t ? " — " + t : "") + '</option>'; }).join("");
    openM('<h3>عقد باطن جديد</h3><div class="f">'
      + L("الموقع", '<select id="sc_prj">' + pOpt + '</select>')
      + L("المقاول", '<select id="sc_con"><option value="">— اختار —</option>' + cOpt + '</select>')
      + L("نطاق الأعمال", '<input id="sc_scope" placeholder="تشطيبات، سباكة، كهربا…">')
      + L("قيمة العقد", '<input id="sc_val" type="number" step="0.01" inputmode="decimal" placeholder="0.00">')
      + L("المحتجز", '<select id="sc_rmode"><option value="default">افتراضي — نسبة الإعدادات</option><option value="none">بدون محتجز</option><option value="custom">نسبة مخصصة</option></select>')
      + '<div id="sc_rw" style="display:none">' + L("النسبة %", '<input id="sc_ret" type="number" step="0.01" inputmode="decimal" placeholder="0">') + '</div>'
      + L("دفعة مقدمة", '<input id="sc_adv" type="number" step="0.01" inputmode="decimal" value="0">')
      + L("نسبة استرداد المقدمة %", '<input id="sc_advr" type="number" step="0.01" inputmode="decimal" value="0">')
      + L("نوع العقد", '<select id="sc_typ"><option value="boq">مقايسة (بنود)</option><option value="lump">مقطوعة</option></select>')
      + L("من تاريخ", '<input id="sc_sd" type="date">')
      + L("إلى تاريخ", '<input id="sc_ed" type="date">')
      + L("ملاحظة", '<input id="sc_nt">')
      + '</div><p class="err" id="sc_err"></p><div class="tools"><button class="btn" id="sc_save">حفظ العقد</button><button class="ghost" id="sc_cancel">إلغاء</button></div>');
    document.getElementById("sc_cancel").onclick = closeM;
    var rmEl = document.getElementById("sc_rmode");
    rmEl.onchange = function () {
      var w = document.getElementById("sc_rw");
      if (w) w.style.display = rmEl.value === "custom" ? "" : "none";
    };
    document.getElementById("sc_save").onclick = async function () {
      var b = this, o = {
        project: document.getElementById("sc_prj").value,
        contact_id: document.getElementById("sc_con").value ? Number(document.getElementById("sc_con").value) : null,
        scope: document.getElementById("sc_scope").value.trim(),
        value: Number(document.getElementById("sc_val").value) || 0,
        __rmode: document.getElementById("sc_rmode").value,
        retention_pct: (function () {
          var m = document.getElementById("sc_rmode").value;
          if (m === "none") return 0;
          if (m === "custom") return Number(document.getElementById("sc_ret").value) || 0;
          return undefined;
        })(),
        advance_amount: Number(document.getElementById("sc_adv").value) || 0,
        advance_recover_pct: Number(document.getElementById("sc_advr").value) || 0,
        contract_type: document.getElementById("sc_typ").value,
        start_date: document.getElementById("sc_sd").value || null,
        end_date: document.getElementById("sc_ed").value || null,
        note: document.getElementById("sc_nt").value.trim()
      };
      var rm = o.__rmode; delete o.__rmode;
      if (o.retention_pct === undefined) delete o.retention_pct;
      if (rm === "custom" && !(o.retention_pct > 0)) return mErr("sc_err", "اكتب نسبة المحتجز أو اختار «بدون محتجز»");
      if (!o.project) return mErr("sc_err", "اختار الموقع");
      if (!o.contact_id) return mErr("sc_err", "اختار المقاول");
      b.disabled = true; b.textContent = "بيتحفظ…";
      try { await post("acc_sub_contracts", o); closeM(); toast("اتحفظ العقد"); reload(); }
      catch (e) { b.disabled = false; b.textContent = "حفظ العقد"; mErr("sc_err", "مش اتحفظ: " + e.message); }
    };
  }

  function stForm(c) {
    if (!c) return;
    openM('<h3>مستخلص باطن — ' + esc(c.contractor || "") + '</h3><div class="f">'
      + L("رقم المستخلص", '<input id="st_no" placeholder="مثال ١">')
      + L("التاريخ", '<input id="st_dt" type="date" value="' + today() + '">')
      + L("من فترة", '<input id="st_pf" type="date">')
      + L("إلى فترة", '<input id="st_pt" type="date">')
      + L("قيمة الأعمال", '<input id="st_wv" type="number" step="0.01" inputmode="decimal">')
      + L("خصومات", '<input id="st_dd" type="number" step="0.01" inputmode="decimal" value="0">')
      + L("ملاحظة", '<input id="st_nt">')
      + '</div><p class="muted">المحتجز واسترداد المقدمة والصافي بيتحسبوا تلقائي على العقد.</p><p class="err" id="st_err"></p>'
      + '<div class="tools"><button class="btn" id="st_save">حفظ المستخلص</button><button class="ghost" id="st_cancel">إلغاء</button></div>');
    document.getElementById("st_cancel").onclick = closeM;
    document.getElementById("st_save").onclick = async function () {
      var b = this, o = {
        contract_id: Number(c.id), project: c.project, number: document.getElementById("st_no").value.trim(),
        st_date: document.getElementById("st_dt").value || today(),
        period_from: document.getElementById("st_pf").value || null,
        period_to: document.getElementById("st_pt").value || null,
        work_value: Number(document.getElementById("st_wv").value) || 0,
        deductions: Number(document.getElementById("st_dd").value) || 0,
        note: document.getElementById("st_nt").value.trim(), status: "مسودة"
      };
      if (!(o.work_value > 0)) return mErr("st_err", "اكتب قيمة الأعمال");
      b.disabled = true; b.textContent = "بيتحفظ…";
      try { await post("acc_sub_statements", o); closeM(); toast("اتحفظ المستخلص"); reload(); }
      catch (e) { b.disabled = false; b.textContent = "حفظ المستخلص"; mErr("st_err", "مش اتحفظ: " + e.message); }
    };
  }

  /* ================= ٥) أوامر الشراء ================= */
  var PO = { P: [], L: [], com: [], con: [], prj: [], itm: [] };
  function poLines(id) { return PO.L.filter(function (l) { return Number(l.po_id) === Number(id); }); }
  function poTotal(id) { return poLines(id).reduce(function (a, l) { return a + n(l.amount); }, 0); }

  async function sPo(my) {
    var res = await Promise.all([
      get("acc_purchase_orders", "?select=*&order=id.desc&limit=300"),
      get("acc_purchase_order_lines", "?select=*&limit=3000"),
      get("v_po_committed", "?select=*"),
      get("acc_contacts", "?select=id,name,kind,active&order=name.asc&limit=800"),
      get("acc_projects", "?select=id,name&order=id.desc"),
      get("acc_items", "?select=id,name,unit,kind&order=name.asc&limit=800")
    ]);
    if (my !== CUR) return;
    PO.P = res[0] || []; PO.L = res[1] || []; PO.com = res[2] || []; PO.con = res[3] || []; PO.prj = res[4] || []; PO.itm = res[5] || [];
    drawPo();
  }
  function drawPo() {
    var open = 0, all = 0, cnt = 0;
    PO.P.forEach(function (p) {
      if (p.voided) return;
      var t = poTotal(p.id); all += t; cnt++;
      if (!p.received && /معتمد|approved/.test(String(p.status))) open += t;
    });
    var com = PO.com.reduce(function (a, r) { return a + n(r.committed); }, 0);
    var rows = PO.P.filter(function (p) { return !p.voided; }).map(function (p) {
      var t = poTotal(p.id), ap = /معتمد|approved/.test(String(p.status));
      var c = PO.com.filter(function (x) { return x.project === p.project; })[0];
      return '<tr><td><b>' + esc(p.number || ("#" + p.id)) + '</b></td><td>' + esc(p.project || "—") + '</td><td>' + esc(cnameOf(p.contact_id) || "—") + '</td><td>' + dmy(p.po_date) + '</td>'
        + '<td><span class="tag ' + (ap ? "g" : "o") + '">' + esc(p.status || "") + '</span></td><td><b>' + M(t) + '</b></td>'
        + '<td>' + (p.received ? '<span class="tag g">تم الاستلام</span>' : '<span class="tag x">لسه</span>') + '</td>'
        + '<td><button class="btn sm" data-po-view="' + p.id + '">السطور</button> '
        + (!ap ? '<button class="btn sec sm" data-po-ok="' + p.id + '">اعتماد</button> ' : "")
        + (!p.received && ap ? '<button class="ghost" data-po-rcv="' + p.id + '">تم الاستلام</button>' : "") + '</td></tr>';
    }).join("");

    head('<div class="grid k4" data-acct3-view="1">'
      + kpi("إجمالي أوامر الشراء", M(all)) + kpi("التزام مفتوح (معتمد وغير مستلم)", M(open), "neg")
      + kpi("عدد الأوامر", Q(cnt)) + kpi("التزام حسب الموقع (view)", M(com)) + '</div>'
      + '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>أوامر الشراء</b><button class="btn sm" id="po_new">+ أمر شراء</button></div>'
      + '<table><tr><th>الرقم</th><th>الموقع</th><th>المورد</th><th>التاريخ</th><th>الحالة</th><th>الإجمالي</th><th>الاستلام</th><th></th></tr>'
      + rows + '</table>' + (cnt ? "" : empty("مفيش أوامر شراء لسه")) + '</div>'
      + (PO.com.length ? '<div class="card tw" style="margin-top:12px"><b>الالتزامات المفتوحة لكل موقع</b><table><tr><th>الموقع</th><th>عدد الأوامر</th><th>الالتزام</th></tr>'
        + PO.com.map(function (r) { return '<tr><td>' + esc(r.project || "—") + '</td><td>' + Q(r.po_count) + '</td><td>' + M(r.committed) + '</td></tr>'; }).join("") + '</table></div>' : "")
      + '<div class="card" style="margin-top:12px"><p class="muted">الأمر المعتمد اللي لسه مااتستلمش بيظهر كالتزام على الموقع، ومش بيتسجل مصروف إلا لما يتحول لفاتورة مورد.</p></div>');

    var nb = document.getElementById("po_new"); if (nb) nb.onclick = poForm;
    [].slice.call(document.querySelectorAll("[data-po-view]")).forEach(function (b) { b.onclick = function () { poView(Number(b.getAttribute("data-po-view"))); }; });
    [].slice.call(document.querySelectorAll("[data-po-ok]")).forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try { await patch("acc_purchase_orders", "id=eq." + b.getAttribute("data-po-ok"), { status: "معتمد" }); toast("اتعتمد"); reload(); }
        catch (e) { b.disabled = false; toast("مش اتعتمد: " + e.message); }
      };
    });
    [].slice.call(document.querySelectorAll("[data-po-rcv]")).forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try { await patch("acc_purchase_orders", "id=eq." + b.getAttribute("data-po-rcv"), { received: true }); toast("تم الاستلام"); reload(); }
        catch (e) { b.disabled = false; toast("مش اتحفظ: " + e.message); }
      };
    });
  }
  function cnameOf(id) { var c = PO.con.filter(function (x) { return Number(x.id) === Number(id); })[0]; return c ? c.name : ""; }

  function poView(id) {
    var p = PO.P.filter(function (x) { return Number(x.id) === Number(id); })[0]; if (!p) return;
    var ls = poLines(id), t = ls.reduce(function (a, l) { return a + n(l.amount); }, 0);
    openM('<h3>أمر شراء ' + esc(p.number || ("#" + p.id)) + '</h3><p class="muted">' + esc(p.project || "") + ' · ' + dmy(p.po_date) + ' · <span class="tag ' + (/معتمد|approved/.test(String(p.status)) ? "g" : "o") + '">' + esc(p.status) + '</span></p>'
      + '<div class="tw"><table><tr><th>البند</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>'
      + ls.map(function (l) { return '<tr><td>' + esc(l.descr || "") + '</td><td>' + Q(l.qty) + '</td><td>' + M(l.unit_price) + '</td><td>' + M(l.amount) + '</td></tr>'; }).join("")
      + '<tr><td colspan="3"><b>الإجمالي</b></td><td><b>' + M(t) + '</b></td></tr></table></div>'
      + (p.note ? '<p class="muted">' + esc(p.note) + '</p>' : "")
      + '<div class="tools"><button class="ghost" id="pov_close">إغلاق</button></div>');
    document.getElementById("pov_close").onclick = closeM;
  }

  function poForm() {
    var pOpt = PO.prj.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join("");
    var cOpt = PO.con.slice().sort(function (a, b) { return (a.kind === "supplier" ? 0 : 1) - (b.kind === "supplier" ? 0 : 1); }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + (c.kind === "supplier" ? " — مورد" : "") + '</option>'; }).join("");
    openM('<h3>أمر شراء جديد</h3><div class="f">'
      + L("الموقع", '<select id="po_prj">' + pOpt + '</select>')
      + L("المورد", '<select id="po_con"><option value="">— اختار —</option>' + cOpt + '</select>')
      + L("التاريخ", '<input id="po_dt" type="date" value="' + today() + '">')
      + L("الرقم", '<input id="po_no" placeholder="PO-…">')
      + L("ملاحظة", '<input id="po_nt">')
      + '</div><div class="rowb" style="margin-top:12px"><b>السطور</b><button class="ghost" id="po_add">+ سطر</button></div>'
      + '<div id="po_lines"></div><p class="err" id="po_err"></p><div class="muted" id="po_tot" style="font-weight:700">الإجمالي: 0.00 ج.م</div>'
      + '<div class="tools"><button class="btn" id="po_save">حفظ الأمر</button><button class="ghost" id="po_cancel">إلغاء</button></div>');
    document.getElementById("po_cancel").onclick = closeM;
    var box = document.getElementById("po_lines");
    function addLine() {
      var d = document.createElement("div"); d.className = "po-line"; d.style.cssText = "display:grid;grid-template-columns:1.6fr .6fr .7fr;gap:8px;margin-bottom:8px";
      d.innerHTML = '<input class="pl_d" placeholder="البند"><input class="pl_q" type="number" step="0.001" inputmode="decimal" placeholder="الكمية"><input class="pl_p" type="number" step="0.01" inputmode="decimal" placeholder="السعر">';
      box.appendChild(d);
      [].slice.call(d.querySelectorAll("input")).forEach(function (i) { i.oninput = tot; });
    }
    function tot() {
      var s = 0;
      [].slice.call(box.children).forEach(function (d) {
        var q = Number(d.querySelector(".pl_q").value) || 0, p = Number(d.querySelector(".pl_p").value) || 0;
        s += q * p;
      });
      document.getElementById("po_tot").textContent = "الإجمالي: " + M(s);
    }
    document.getElementById("po_add").onclick = addLine;
    addLine();
    document.getElementById("po_save").onclick = async function () {
      var b = this, rows = [];
      [].slice.call(box.children).forEach(function (d) {
        var de = d.querySelector(".pl_d").value.trim(), q = Number(d.querySelector(".pl_q").value) || 0, p = Number(d.querySelector(".pl_p").value) || 0;
        if (de || q || p) rows.push({ descr: de, qty: q, unit_price: p });
      });
      if (!rows.length) return mErr("po_err", "ضيف سطر واحد على الأقل");
      b.disabled = true; b.textContent = "بيتحفظ…";
      try {
        var po = await post("acc_purchase_orders", {
          project: document.getElementById("po_prj").value,
          contact_id: document.getElementById("po_con").value ? Number(document.getElementById("po_con").value) : null,
          po_date: document.getElementById("po_dt").value || today(),
          number: document.getElementById("po_no").value.trim(),
          note: document.getElementById("po_nt").value.trim(), status: "مسودة", received: false
        });
        var id = (Array.isArray(po) && po[0] && po[0].id) || null;
        if (!id) throw new Error("الأمر اتحفظ بس مش رجع رقمه");
        for (var i = 0; i < rows.length; i++) { rows[i].po_id = id; await post("acc_purchase_order_lines", rows[i]); }
        closeM(); toast("اتحفظ أمر الشراء"); reload();
      } catch (e) { b.disabled = false; b.textContent = "حفظ الأمر"; mErr("po_err", "مش اتحفظ: " + e.message); }
    };
  }

  /* ================= ٦) أوامر التغيير ================= */
  async function sCo(my) {
    var res = await Promise.all([
      get("acc_change_orders", "?select=*&order=id.desc&limit=300"),
      get("acc_projects", "?select=id,name&order=id.desc"),
      get("staff_permissions", "?select=user_id,email,full_name").catch(function () { return []; })
    ]);
    if (my !== CUR) return;
    var CO = res[0] || [], prj = res[1] || [], st = res[2] || [];
    var me = meUid();
    function who(u) {
      if (!u) return "—";
      var s = st.filter(function (x) { return String(x.user_id) === String(u); })[0];
      if (s) return s.full_name || s.email;
      if (String(u) === String(me.id)) return me.email || "أنت";
      return String(u).slice(0, 8);
    }
    var pend = 0, appr = 0, pendN = 0;
    CO.forEach(function (c) {
      if (c.voided) return;
      if (/معتمد|approved/.test(String(c.status))) appr += n(c.amount); else { pend += n(c.amount); pendN++; }
    });
    var rows = CO.filter(function (c) { return !c.voided; }).map(function (c) {
      var ap = /معتمد|approved/.test(String(c.status));
      return '<tr><td><b>' + esc(c.number || ("#" + c.id)) + '</b></td><td>' + esc(c.project || "—") + '</td><td>' + dmy(c.co_date) + '</td>'
        + '<td>' + esc(c.descr || "") + '</td><td><b>' + M(c.amount) + '</b></td>'
        + '<td><span class="tag ' + (ap ? "g" : "o") + '">' + esc(c.status || "") + '</span></td>'
        + '<td>' + (ap ? esc(who(c.approved_by)) + '<div class="muted" style="font-size:11.5px">' + dmy(c.approved_at) + '</div>' : "—") + '</td>'
        + '<td>' + (ap ? "" : '<button class="btn sm" data-co-ok="' + c.id + '">اعتماد</button>') + '</td></tr>';
    }).join("");

    head('<div class="grid k4" data-acct3-view="1">'
      + kpi("أوامر معتمدة", M(appr), "pos") + kpi("معلقة بانتظار الاعتماد", M(pend), "neg")
      + kpi("عدد المعلقة", Q(pendN)) + kpi("عدد الأوامر", Q(CO.filter(function (c) { return !c.voided; }).length)) + '</div>'
      + '<div class="card tw" style="margin-top:12px"><div class="rowb"><b>أوامر التغيير</b><button class="btn sm" id="co_new">+ أمر تغيير</button></div>'
      + '<table><tr><th>الرقم</th><th>الموقع</th><th>التاريخ</th><th>الوصف</th><th>المبلغ</th><th>الحالة</th><th>اعتمد بواسطة</th><th></th></tr>'
      + rows + '</table>' + (rows ? "" : empty("مفيش أوامر تغيير")) + '</div>'
      + '<div class="card" style="margin-top:12px"><p class="muted">الأمر المعتمد بس هو اللي بيدخل في قيمة العقد وربحية الموقع. الاعتماد بيتسجل باسم حساب اللي اعتمد ووقت الاعتماد.</p></div>');

    var nb = document.getElementById("co_new");
    if (nb) nb.onclick = function () {
      var pOpt = prj.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join("");
      openM('<h3>أمر تغيير جديد</h3><div class="f">'
        + L("الموقع", '<select id="co_prj">' + pOpt + '</select>')
        + L("الرقم", '<input id="co_no" placeholder="CO-…">')
        + L("التاريخ", '<input id="co_dt" type="date" value="' + today() + '">')
        + L("الوصف", '<input id="co_ds" placeholder="زيادة أعمال…">')
        + L("المبلغ", '<input id="co_am" type="number" step="0.01" inputmode="decimal">')
        + L("ملاحظة", '<input id="co_nt">')
        + '</div><p class="err" id="co_err"></p><div class="tools"><button class="btn" id="co_save">حفظ</button><button class="ghost" id="co_cancel">إلغاء</button></div>');
      document.getElementById("co_cancel").onclick = closeM;
      document.getElementById("co_save").onclick = async function () {
        var b = this, o = {
          project: document.getElementById("co_prj").value, number: document.getElementById("co_no").value.trim(),
          co_date: document.getElementById("co_dt").value || today(), descr: document.getElementById("co_ds").value.trim(),
          amount: Number(document.getElementById("co_am").value) || 0, note: document.getElementById("co_nt").value.trim(), status: "مسودة"
        };
        if (!(o.amount > 0)) return mErr("co_err", "اكتب مبلغ الأمر");
        b.disabled = true; b.textContent = "بيتحفظ…";
        try { await post("acc_change_orders", o); closeM(); toast("اتحفظ أمر التغيير"); reload(); }
        catch (e) { b.disabled = false; b.textContent = "حفظ"; mErr("co_err", "مش اتحفظ: " + e.message); }
      };
    };
    [].slice.call(document.querySelectorAll("[data-co-ok]")).forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try {
          await patch("acc_change_orders", "id=eq." + b.getAttribute("data-co-ok"), { status: "معتمد", approved_at: new Date().toISOString(), approved_by: me.id });
          toast("اتعتمد باسم " + (me.email || "حسابك")); reload();
        } catch (e) { b.disabled = false; toast("مش اتعتمد: " + e.message); }
      };
    });
  }

  /* ================= ٧) تحويل المخازن ================= */
  var TR = { itm: [], wh: [], prj: [], mv: [] };
  async function sTrf(my) {
    var res = await Promise.all([
      get("acc_items", "?select=id,name,unit,kind&order=name.asc&limit=800"),
      get("inv_warehouses", "?select=*&order=id.asc"),
      get("acc_projects", "?select=id,name&order=id.desc"),
      get("acc_stock_moves", "?select=*&order=id.desc&limit=300")
    ]);
    if (my !== CUR) return;
    TR.itm = (res[0] || []).filter(function (i) { return i.kind === "product"; });
    TR.wh = (res[1] || []).filter(function (w) { return w.active !== false; });
    TR.prj = res[2] || []; TR.mv = res[3] || [];
    drawTrf();
  }
  function whName(id) { var w = TR.wh.filter(function (x) { return Number(x.id) === Number(id); })[0]; return w ? w.name : ("#" + id); }
  function itemName(id) { var i = TR.itm.filter(function (x) { return Number(x.id) === Number(id); })[0]; return i ? (i.name + (i.unit ? " (" + i.unit + ")" : "")) : ("#" + id); }

  function drawTrf() {
    var groups = {};
    TR.mv.forEach(function (m) {
      if (!/تحويل/.test(String(m.kind || "")) || m.voided) return;
      var ref = m.transfer_ref || ("m" + m.id);
      if (!groups[ref]) groups[ref] = { ref: ref, date: m.move_date, item: m.item_id, project: m.project, from: null, to: null, qty: 0 };
      var g = groups[ref];
      if (n(m.qty) < 0) { g.from = m.wh_id; g.qty = Math.abs(n(m.qty)); }
      else if (n(m.qty) > 0) { g.to = m.wh_id; if (!g.qty) g.qty = n(m.qty); }
    });
    var G = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });

    var iOpt = TR.itm.map(function (i) { return '<option value="' + i.id + '">' + esc(i.name) + (i.unit ? " — " + esc(i.unit) : "") + '</option>'; }).join("");
    var wOpt = TR.wh.map(function (w) { return '<option value="' + w.id + '">' + esc(w.name) + '</option>'; }).join("");
    var pOpt = '<option value="">— بدون موقع —</option>' + TR.prj.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join("");

    head('<div class="card" data-acct3-view="1"><div class="rowb"><b>تحويل بين المخازن</b><span class="muted" style="font-size:12px">بيسجل صرف من المخزن الأول واستلام في التاني بنفس رقم التحويل</span></div>'
      + '<div class="f" style="margin-top:8px">'
      + L("الصنف", '<select id="tr_it">' + iOpt + '</select>')
      + L("من مخزن", '<select id="tr_fr">' + wOpt + '</select>')
      + L("إلى مخزن", '<select id="tr_to">' + wOpt + '</select>')
      + L("الكمية", '<input id="tr_qt" type="number" step="0.001" inputmode="decimal" placeholder="0">')
      + L("الموقع (اختياري)", '<select id="tr_pj">' + pOpt + '</select>')
      + L("التاريخ", '<input id="tr_dt" type="date" value="' + today() + '">')
      + L("تكلفة الوحدة (اختياري)", '<input id="tr_cs" type="number" step="0.01" inputmode="decimal" placeholder="فاضي = متوسط التكلفة">')
      + '</div><p class="err" id="tr_err"></p><div class="tools"><button class="btn" id="tr_save">تحويل</button></div></div>'
      + '<div class="card tw" style="margin-top:12px"><b>آخر التحويلات</b><table><tr><th>التاريخ</th><th>الصنف</th><th>من</th><th>إلى</th><th>الكمية</th><th>الموقع</th><th>رقم التحويل</th></tr>'
      + G.slice(0, 60).map(function (g) {
        return '<tr><td>' + dmy(g.date) + '</td><td>' + esc(itemName(g.item)) + '</td><td>' + esc(g.from ? whName(g.from) : "—") + '</td><td>' + esc(g.to ? whName(g.to) : "—") + '</td><td>' + Q(g.qty) + '</td><td>' + esc(g.project || "—") + '</td><td>' + esc(g.ref) + '</td></tr>';
      }).join("") + '</table>' + (G.length ? "" : empty("مفيش تحويلات لسه")) + '</div>');

    var btn = document.getElementById("tr_save");
    if (!btn) return;
    btn.onclick = async function () {
      var b = this;
      var it = Number(document.getElementById("tr_it").value), fr = Number(document.getElementById("tr_fr").value), to = Number(document.getElementById("tr_to").value);
      var qt = Number(document.getElementById("tr_qt").value) || 0;
      var pj = document.getElementById("tr_pj").value, dt = document.getElementById("tr_dt").value || today();
      var cs = document.getElementById("tr_cs").value;
      if (!it) return mErr("tr_err", "اختار الصنف");
      if (!fr || !to) return mErr("tr_err", "اختار المخزنين");
      if (fr === to) return mErr("tr_err", "المخزن اللي بيتحول منه هو نفسه اللي بيتحول له");
      if (!(qt > 0)) return mErr("tr_err", "اكتب كمية أكبر من صفر");
      b.disabled = true; b.textContent = "بيتحول…";
      try {
        var r = await rpc("acc_stock_transfer", { p_item: it, p_from: fr, p_to: to, p_qty: qt, p_project: pj || null, p_date: dt, p_cost: cs === "" ? null : Number(cs) });
        closeM(); toast("تم التحويل: " + (typeof r === "string" ? r : "")); reload();
      } catch (e) { b.disabled = false; b.textContent = "تحويل"; mErr("tr_err", "مش اتحول: " + e.message); }
    };
  }

  /* ---------- تشغيل ---------- */
  function reload() { DRAWN = ""; route(); }
  function boot() {
    ensureNav();
    var v = document.getElementById("view");
    if (v) { try { new MutationObserver(function () { setTimeout(function () { ensureNav(); route(); }, 60); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener("hashchange", function () { setTimeout(function () { ensureNav(); route(); }, 90); });
    setTimeout(function () { ensureNav(); route(); }, 400);
    setTimeout(function () { ensureNav(); route(); }, 1500);
    setInterval(function () { if (ROUTES[key()]) { ensureNav(); applyChrome(); } }, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
