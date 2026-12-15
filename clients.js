/* حسابات العملاء — شاشة جوه البرنامج المحاسبي، مربوطة بالمواقع نفسها.
   كل موقع ليه حساب عميل واحد بس. الإنشاء والتغيير بيمر على خدمة client-admin
   اللي بتشتغل بمفتاح الخدمة جوه السيرفر، فمفيش أي مفتاح سري هنا. */
(function () {
  'use strict';
  try { if (window.__skyClientsDispose) window.__skyClientsDispose(); } catch (e) { }
  var SB = "https://yyqrlkuvaqlstybqlzgd.supabase.co";
  var KEY = "sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
  var AUTO_SINCE = "2026-12-13T21:50:00Z";     /* المواقع اللي اتضافت بعد الوقت ده بتاخد حساب تلقائي */
  var CL = [], PRJ = [], SEL = 0, NEW = false, Q = "", F = "all";
  var FEES = {}, obsView = null, obsNav = null, pollT = null, ws = null, wsRef = 0, hb = null, tries = 0, busy = false, started = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { return localStorage.getItem("sky_atok"); }
  function money(v) { return (Number(v) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " ج.م"; }
  function ts(v) { var t = Date.parse(String(v || "").replace(/(\.\d{3})\d+/, "$1")); return isNaN(t) ? 0 : t; }
  function un(c) { return String((c && c.login) || "").replace("@clients.skyco.dpdns.org", ""); }
  function toast(m) { var t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.className = "toast on"; setTimeout(function () { t.className = "toast"; }, 2600); }

  function hdr() { return { apikey: KEY, Authorization: "Bearer " + tok(), "Content-Type": "application/json", Prefer: "return=representation" }; }
  async function rest(path, opt) {
    opt = opt || {};
    var r = await fetch(SB + path, { method: opt.method || "GET", headers: hdr(), body: opt.body ? JSON.stringify(opt.body) : undefined });
    var j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok) throw new Error((j && (j.message || j.msg || j.error)) || ("خطأ " + r.status));
    return j;
  }
  async function cadmin(body) {
    var r = await fetch(SB + "/functions/v1/client-admin", { method: "POST", headers: hdr(), body: JSON.stringify(body) });
    var d = {}; try { d = await r.json(); } catch (e) { d = {}; }
    if (!r.ok && !d.error) d.error = "فشل الطلب (" + r.status + ")";
    return d;
  }

  /* ---------- البيانات ---------- */
  async function load() {
    var a = await rest("/rest/v1/acc_projects?select=id,name,status,client_user_id,created_at,fee_mode,fee_pct,fee_fixed&order=id.desc");
    var b = await rest("/rest/v1/client_info?select=*&order=created_at.desc");
    PRJ = Array.isArray(a) ? a : [];
    CL = Array.isArray(b) ? b : [];
  }
  function cli(uid) { for (var i = 0; i < CL.length; i++) if (CL[i].user_id === uid) return CL[i]; return null; }
  function projOf(uid) { for (var i = 0; i < PRJ.length; i++) if (PRJ[i].client_user_id === uid) return PRJ[i]; return null; }
  function sel() { for (var i = 0; i < PRJ.length; i++) if (PRJ[i].id === SEL) return PRJ[i]; return null; }

  /* ---------- إنشاء حساب لموقع ---------- */
  async function createFor(p, quiet) {
    if (!p || p.client_user_id) return null;
    var login = "site" + p.id;
    var d = await cadmin({ action: "create", login: login, name: p.name, phone: "", project: p.name });
    if (!d.ok || !d.user_id) throw new Error(d.error || "فشل إنشاء الحساب");
    await rest("/rest/v1/acc_projects?id=eq." + p.id, { method: "PATCH", body: { client_user_id: d.user_id } });
    if (!quiet) toast("اتعمل حساب للعميل: " + login);
    return d;
  }

  /* ---------- الرسم ---------- */
  function shell() {
    var st = { all: PRJ.length, on: 0, off: 0, none: 0 };
    PRJ.forEach(function (p) {
      if (!p.client_user_id) { st.none++; return; }
      var c = cli(p.client_user_id);
      if (c && c.active) st.on++; else st.off++;
    });
    var h = '<div class="clh"><div class="clk"><b>' + st.all + '</b><span>المواقع</span></div>' +
      '<div class="clk"><b>' + st.on + '</b><span>حساب نشط</span></div>' +
      '<div class="clk"><b>' + st.none + '</b><span>بدون حساب</span></div>' +
      '<div class="clk"><b>' + st.off + '</b><span>موقوف</span></div></div>' +
      '<div class="clbar"><input id="cl_q" type="search" placeholder="ابحث باسم الموقع أو اسم الدخول" value="' + esc(Q) + '">' +
      '<button class="ghost" id="cl_back">تجهيز حسابات المواقع القديمة</button></div>' +
      '<div class="cllist" id="cl_l"></div>' +
      '<div id="cl_d" class="cld"></div>';
    return h;
  }

  function listHtml() {
    var q = Q.trim().toLowerCase();
    var rows = PRJ.filter(function (p) {
      var c = p.client_user_id ? cli(p.client_user_id) : null;
      if (F === "on" && !(c && c.active)) return false;
      if (F === "off" && !(c && !c.active)) return false;
      if (F === "none" && c) return false;
      if (!q) return true;
      return (p.name + " " + (c ? un(c) : "") + " " + (c ? (c.phone || "") : "")).toLowerCase().indexOf(q) >= 0;
    });
    if (!rows.length) return '<div class="clnone">مفيش نتايج</div>';
    return rows.map(function (p) {
      var c = p.client_user_id ? cli(p.client_user_id) : null;
      var g = c ? Math.max(0, Math.min(100, +c.progress || 0)) : 0;
      var badge = !c ? '<span class="clb none">بدون حساب</span>' : (c.active ? '<span class="clb on">نشط</span>' : '<span class="clb off">موقوف</span>');
      return '<button class="clrow' + (p.id === SEL ? ' sel' : '') + '" data-id="' + p.id + '">' +
        '<div class="clav">' + esc((p.name || "?").trim().charAt(0)) + '</div>' +
        '<div class="clin"><b>' + esc(p.name) + '</b><small>' + (c ? '<bdi dir="ltr">' + esc(un(c)) + '</bdi>' : 'لسه مفيش حساب عميل') + '</small>' +
        (c ? '<div class="clbar2"><i style="width:' + g + '%"></i></div>' : '') + '</div>' +
        '<div class="clend">' + badge + (c ? '<small>' + g + '%</small>' : '') + '</div></button>';
    }).join("");
  }

  function detailHtml() {
    var p = sel();
    if (NEW || !p) {
      var free = PRJ.filter(function (x) { return !x.client_user_id; });
      return '<div class="cldhead"><b>حساب جديد</b></div>' +
        '<p class="clmut">اختار الموقع، وهيتعمل له حساب عميل باسم الموقع على طول.</p>' +
        (free.length ? '<div class="clf"><label>الموقع<select id="cl_newp">' + free.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join("") + '</select></label>' +
          '<label>اسم الدخول<input id="cl_newu" dir="ltr" value="site' + free[0].id + '"></label></div>' +
          '<div class="clacts"><button class="btn" id="cl_do">إنشاء الحساب</button></div><div id="cl_msg" class="clerr"></div>'
          : '<div class="clnone">كل المواقع عندها حسابات خلاص</div>');
    }
    var c = p.client_user_id ? cli(p.client_user_id) : null;
    if (!c) {
      return '<div class="cldhead"><b>' + esc(p.name) + '</b></div>' +
        '<p class="clmut">الموقع ده لسه مفيش له حساب عميل.</p>' +
        '<div class="clacts"><button class="btn" id="cl_mk">إنشاء حساب للعميل</button></div><div id="cl_msg" class="clerr"></div>';
    }
    var g = Math.max(0, Math.min(100, +c.progress || 0));
    return '<div class="cldhead"><div><b>' + esc(c.name || p.name) + '</b><br><small>اسم الدخول: <bdi dir="ltr">' + esc(un(c)) + '</bdi></small></div>' +
      (c.active ? '<span class="clb on">نشط</span>' : '<span class="clb off">موقوف</span>') + '</div>' +
      '<div class="clsec"><h4>كلمة المرور</h4>' +
      '<div class="clacts"><button class="ghost" id="cl_rev">إظهار كلمة المرور</button>' +
      '<button class="ghost" id="cl_gen">كلمة مرور جديدة</button></div>' +
      '<div class="clf" style="margin-top:8px"><label>أو حدّد كلمة مرور بنفسك<input id="cl_set" type="text" dir="ltr" placeholder="8 أحرف على الأقل" autocomplete="off"></label></div>' +
      '<div class="clacts"><button class="ghost" id="cl_save">تعيين كلمة المرور دي</button></div>' +
      '<div id="cl_pw" class="clpw"></div></div>' +
      '<div class="clsec"><h4>البيانات</h4><div class="clf">' +
      '<label>الاسم<input id="cl_name" value="' + esc(c.name) + '"></label>' +
      '<label>الموبايل<input id="cl_phone" dir="ltr" value="' + esc(c.phone) + '"></label></div></div>' +
      '<div class="clsec"><h4>اللي العميل بيشوفه</h4><div class="clf">' +
      '<label>المرحلة (نص)<input id="cl_stage" value="' + esc(c.stage) + '"></label>' +
      '<label>خطة المشروع<select id="cl_no">' + ["لسه مبدأناش", "خلصنا الاستلام والمعاينة", "خلصنا التصميم والاعتماد", "خلصنا التنفيذ", "خلصنا التشطيبات النهائية", "تم التسليم"].map(function (o, k) { return '<option value="' + k + '"' + ((+c.stage_no || 0) === k ? " selected" : "") + '>' + k + ' · ' + o + '</option>'; }).join("") + '</select></label></div>' +
      '<label class="cllbl">نسبة التقدم: <b id="cl_pv">' + g + '</b>%<input id="cl_prog" type="range" min="0" max="100" step="5" value="' + g + '"></label>' +
      '<label class="cllbl">ملاحظات للعميل<textarea id="cl_notes" rows="2">' + esc(c.notes) + '</textarea></label>' +
      '<div class="clacts"><button class="btn" id="cl_sv">حفظ</button></div><div id="cl_m2" class="clok"></div></div>' +
      '<div class="clsec"><h4>المستندات اللي العميل بيشوفها</h4><div id="cl_docs">' + docsList(c) + '</div>' +
      '<div class="clacts"><button class="ghost" id="cl_up">+ رفع مستند</button></div>' +
      '<input type="file" id="cl_file" multiple style="display:none">' +
      '<div id="cl_dm" class="clok"></div></div>' +
      '<div class="clsec"><h4>الحساب</h4><div class="clacts">' +
      '<button class="ghost" id="cl_act">' + (c.active ? "إيقاف الحساب" : "تفعيل الحساب") + '</button>' +
      '<a class="ghost cllnk" href="https://skyco.dpdns.org/client.html" target="_blank" rel="noopener">فتح صفحة العميل</a></div></div>';
  }

  function draw() {
    var v = document.getElementById("view");
    if (!v) return;
    if (!NEW && !SEL && PRJ.length) SEL = PRJ[0].id;
    v.innerHTML = '<div class="clwrap">' + shell() + '</div>';
    var l = document.getElementById("cl_l"); if (l) l.innerHTML = listHtml();
    var d = document.getElementById("cl_d"); if (d) d.innerHTML = detailHtml();
    bind();
  }
  function redrawList() { var l = document.getElementById("cl_l"); if (l) l.innerHTML = listHtml(); }

  function bind() {
    var q = document.getElementById("cl_q");
    if (q) q.oninput = function () { Q = this.value; redrawList(); };
    var b = document.getElementById("cl_back");
    if (b) b.onclick = backfill;
    $$(".clrow").forEach(function (r) { r.onclick = function () { SEL = +r.dataset.id; NEW = false; redrawList(); var d = document.getElementById("cl_d"); if (d) { d.innerHTML = detailHtml(); bind(); } }; });
    var doNew = document.getElementById("cl_do");
    if (doNew) doNew.onclick = async function () {
      var sel1 = +document.getElementById("cl_newp").value, login = (document.getElementById("cl_newu").value || "").trim();
      var p = PRJ.filter(function (x) { return x.id === sel1; })[0];
      if (!p) return;
      doNew.disabled = true;
      try {
        var d = await cadmin({ action: "create", login: login || ("site" + p.id), name: p.name, phone: "", project: p.name });
        if (!d.ok) throw new Error(d.error || "فشل");
        await rest("/rest/v1/acc_projects?id=eq." + p.id, { method: "PATCH", body: { client_user_id: d.user_id } });
        await load(); SEL = p.id; NEW = false; draw();
        pw("اتعمل الحساب. اسم الدخول: " + login, d.password);
      } catch (e) { msg("cl_msg", e.message, 1); doNew.disabled = false; }
    };
    var mk = document.getElementById("cl_mk");
    if (mk) mk.onclick = async function () {
      var p = sel(); if (!p) return;
      mk.disabled = true;
      try { var d = await createFor(p, true); await load(); draw(); pw("اتعمل الحساب", d && d.password); }
      catch (e) { msg("cl_msg", e.message, 1); mk.disabled = false; }
    };
    var rev = document.getElementById("cl_rev");
    if (rev) rev.onclick = async function () {
      var c = cli(sel().client_user_id); if (!c) return;
      rev.disabled = true;
      var d = await cadmin({ action: "reveal", user_id: c.user_id });
      rev.disabled = false;
      if (!d.ok) return msg("cl_pw", d.error || "فشل", 1);
      if (!d.password) return msg("cl_pw", d.reason === "changed" ? "العميل غيّر كلمة مروره بنفسه، فالمحفوظة مبقتش صح. اعمل كلمة جديدة." : "الكلمة دي اتعملت قبل تفعيل الحفظ. اعمل كلمة جديدة.", 0);
      pw("كلمة المرور الحالية", d.password);
    };
    var gen = document.getElementById("cl_gen");
    if (gen) gen.onclick = async function () {
      var c = cli(sel().client_user_id); if (!c) return;
      if (!confirm("توليد كلمة مرور جديدة؟ الكلمة القديمة هتتوقف.")) return;
      gen.disabled = true;
      var d = await cadmin({ action: "reset", user_id: c.user_id });
      gen.disabled = false;
      if (!d.ok) return msg("cl_pw", d.error || "فشل", 1);
      pw("كلمة المرور الجديدة", d.password);
    };
    var sv = document.getElementById("cl_save");
    if (sv) sv.onclick = async function () {
      var c = cli(sel().client_user_id), v = (document.getElementById("cl_set").value || "").trim();
      if (!c) return;
      if (v.length < 8) return msg("cl_pw", "كلمة المرور لازم 8 أحرف على الأقل", 1);
      if (!confirm("تعيين كلمة المرور دي؟ القديمة هتتوقف.")) return;
      sv.disabled = true;
      var d = await cadmin({ action: "reset", user_id: c.user_id, password: v });
      sv.disabled = false;
      if (!d.ok) return msg("cl_pw", d.error || "فشل", 1);
      document.getElementById("cl_set").value = "";
      pw("كلمة المرور اتحفظت", v);
    };
    var pr = document.getElementById("cl_prog");
    if (pr) pr.oninput = function () { var e = document.getElementById("cl_pv"); if (e) e.textContent = this.value; };
    var s2 = document.getElementById("cl_sv");
    if (s2) s2.onclick = async function () {
      var p = sel(), c = cli(p.client_user_id); if (!c) return;
      s2.disabled = true;
      try {
        await rest("/rest/v1/client_info?user_id=eq." + c.user_id, { method: "PATCH", body: {
          name: (document.getElementById("cl_name").value || "").trim(),
          phone: (document.getElementById("cl_phone").value || "").trim(),
          stage: document.getElementById("cl_stage").value,
          stage_no: +document.getElementById("cl_no").value || 0,
          progress: Math.max(0, Math.min(100, +document.getElementById("cl_prog").value || 0)),
          notes: document.getElementById("cl_notes").value,
          updated_at: new Date().toISOString()
        } });
        await load(); msg("cl_m2", "اتحفظ ✔", 0); redrawList();
      } catch (e) { msg("cl_m2", e.message, 1); }
      s2.disabled = false;
    };
    var up = document.getElementById("cl_up");
    if (up) up.onclick = function () { var f = document.getElementById("cl_file"); if (f) f.click(); };
    var fi = document.getElementById("cl_file");
    if (fi) fi.onchange = function () {
      var c = cli(sel().client_user_id);
      if (!c || !this.files || !this.files.length) return;
      var files = [].slice.call(this.files);
      this.value = "";
      uploadDocs(files, c);
    };
    var ac = document.getElementById("cl_act");
    if (ac) ac.onclick = async function () {
      var p = sel(), c = cli(p.client_user_id); if (!c) return;
      if (!confirm(c.active ? "إيقاف دخول العميل؟ البيانات بتفضل محفوظة." : "تفعيل الحساب؟")) return;
      var d = await cadmin({ action: "active", user_id: c.user_id, active: !c.active });
      if (!d.ok) return msg("cl_m2", d.error || "فشل", 1);
      await load(); draw();
    };
  }

  function msg(id, t, bad) { var e = document.getElementById(id); if (!e) return; e.textContent = t; e.className = bad ? "clerr" : "clok"; }
  function pw(title, password) {
    var e = document.getElementById("cl_pw"); if (!e) return;
    e.className = "clpw on";
    e.innerHTML = '<b>' + esc(title) + '</b><div class="clpwl"><bdi dir="ltr">' + esc(password) + '</bdi>' +
      '<button class="ghost" id="cl_cp">نسخ</button></div>' +
      '<small>الكلمة دي متخزنة مشفرة وتظهر للأدمن بس. تقدر ترجّعها من هنا في أي وقت.</small>';
    var b = document.getElementById("cl_cp");
    if (b) b.onclick = function () { try { navigator.clipboard.writeText(password); b.textContent = "تم النسخ"; } catch (x) { } };
  }

  /* ---------- تجهيز حسابات المواقع القديمة (بموافقته، بزر) ---------- */
  async function backfill() {
    var old = PRJ.filter(function (p) { return !p.client_user_id && ts(p.created_at) < ts(AUTO_SINCE); });
    if (!old.length) return toast("مفيش مواقع محتاجة حساب");
    if (!confirm("هيتعمل حساب عميل لـ " + old.length + " موقع. تقدر توقف أي حساب بعد كده. نكمل؟")) return;
    var done = 0, fail = 0;
    for (var i = 0; i < old.length; i++) {
      try { await createFor(old[i], true); done++; } catch (e) { fail++; }
      toast("اتعمل " + done + " من " + old.length);
    }
    await load(); draw();
    toast("خلص: " + done + " حساب" + (fail ? " · فشل " + fail : ""));
  }

  /* ---------- مزامنة: أي موقع جديد ياخد حساب على طول ---------- */
  var wsOk = false, joinOk = false, lastMsg = 0, fallbackT = null, slowT = null, dotEl = null, wdT = null, joinT = null;
  function wsSend(o) { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) { } }

  function dot() {
    if (dotEl && dotEl.isConnected) return dotEl;
    dotEl = document.createElement("div");
    dotEl.id = "cl_ws_dot";
    dotEl.style.cssText = "position:fixed;bottom:10px;left:10px;z-index:9998;width:10px;height:10px;border-radius:50%;" +
      "background:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.18);transition:background .3s,box-shadow .3s";
    dotEl.title = "التحديث المباشر متصل";
    dotEl.style.cursor = "pointer";
    dotEl.onclick = function () { toast(wsOk && joinOk ? "التحديث المباشر متصل ✔" : "التحديث المباشر واقف — الشاشة بتتحدّث كل ٢٠ ثانية"); liveRefresh(); };
    document.body.appendChild(dotEl);
    return dotEl;
  }
  function setWs(ok) {
    wsOk = ok;
    var d = dot();
    d.style.background = ok ? "#16a34a" : "#f59e0b";
    d.style.boxShadow = ok ? "0 0 0 3px rgba(22,163,74,.18)" : "0 0 0 3px rgba(245,158,11,.25)";
    d.title = ok ? "التحديث المباشر متصل" : "التحديث المباشر واقف — بيحاول يتصل، والبيانات بتتحدّث كل ٢٠ ثانية";
    if (ok) { if (fallbackT) { clearInterval(fallbackT); fallbackT = null; } }
    else if (!fallbackT) { fallbackT = setInterval(function () { liveRefresh(); }, 20000); }
    if (!slowT) slowT = setInterval(function () { liveRefresh(); }, 60000);
  }

  function rtStart() {
    if (!tok()) return;
    try {
      ws = new WebSocket("wss://yyqrlkuvaqlstybqlzgd.supabase.co/realtime/v1/websocket?apikey=" + encodeURIComponent(KEY) + "&vsn=1.0.0");
    } catch (e) { setWs(false); setTimeout(rtStart, 15000); return; }
    ws.onopen = function () {
      lastMsg = Date.now();
      wsSend({ topic: "realtime:acc_expenses", event: "phx_join", payload: { config: { broadcast: { self: false }, presence: { key: "" }, postgres_changes: [
          { event: "*", schema: "public", table: "acc_projects" },
          { event: "*", schema: "public", table: "acc_expenses" },
          { event: "*", schema: "public", table: "acc_docs" },
          { event: "*", schema: "public", table: "acc_payments" },
          { event: "*", schema: "public", table: "acc_wages" },
          { event: "*", schema: "public", table: "acc_stock_moves" },
          { event: "*", schema: "public", table: "custody_contracts" }
        ] }, access_token: tok() }, ref: String(++wsRef) });
      clearInterval(hb);
      hb = setInterval(function () { wsSend({ topic: "phoenix", event: "phx_heartbeat", payload: {}, ref: String(++wsRef) }); }, 25000);
    };
    ws.onmessage = function (ev) {
      lastMsg = Date.now();
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.event === "phx_reply") {
        if (String(m.topic || "").indexOf("realtime:") === 0) { var _ok = !!(m.payload && m.payload.status === "ok"); joinOk = _ok; if (_ok) tries = 0; setWs(_ok); if (!_ok) { clearTimeout(joinT); joinT = setTimeout(function () { try { ws.close(); } catch (e) { } }, 4000); } }
        return;
      }
      if (m.event === "system" && m.payload && m.payload.extension === "postgres_changes") { joinOk = (m.payload.status === "ok"); setWs(joinOk); return; }
      if (m.event === "phx_error") { joinOk = false; setWs(false); return; }
      if (m.event === "postgres_changes") {
        var pl = m.payload || {}, dt = pl.data || {};
        if (dt.table === "acc_projects" && dt.type === "INSERT") autoFor(dt.record || pl.record);
        liveRefresh();
      }
    };
    ws.onclose = function () {
      clearInterval(hb);
      setWs(false);
      tries++;
      var wait = Math.min(30000, 1500 * Math.pow(1.6, Math.min(tries, 8)));
      setTimeout(rtStart, wait);
    };
    ws.onerror = function () { try { ws.close(); } catch (e) { } };
    if (!wdT) {
      wdT = setInterval(function () {
        if (ws && ws.readyState === 1 && Date.now() - lastMsg > 80000) { try { ws.close(); } catch (e) { } }
      }, 20000);
    }
  }

  async function autoFor(rec) {
    if (!rec || rec.client_user_id || busy) return;
    if (ts(rec.created_at) < ts(AUTO_SINCE)) return;
    busy = true;
    try {
      await createFor({ id: rec.id, name: rec.name }, false);
      await load();
      if ((location.hash || "").replace("#", "") === "cli") draw();
    } catch (e) { toast("الموقع اتضاف بس الحساب مش متعمل: " + e.message); }
    busy = false;
  }
  async function sweep() {
    if (!tok()) return;
    try {
      await load();
      var fresh = PRJ.filter(function (p) { return !p.client_user_id && ts(p.created_at) >= ts(AUTO_SINCE); });
      for (var i = 0; i < fresh.length; i++) { try { await createFor(fresh[i], true); } catch (e) { } }
      await load(); await loadFees();
      if (isCli()) draw();
    } catch (e) { }
  }


  /* كارت بوابة العميل جوه شاشة المشروع */
  function prjCard() {
    if ((location.hash || "").replace("#", "") !== "prj") return;
    var v = document.getElementById("view");
    if (!v || v.querySelector(".clmini")) return;
    var cp = (window.W && window.W.cp) || null;
    if (!cp) return;
    var p = null;
    for (var i = 0; i < PRJ.length; i++) if (PRJ[i].name === cp) { p = PRJ[i]; break; }
    if (!p) return;
    var c = p.client_user_id ? cli(p.client_user_id) : null;
    var el = document.createElement("div");
    el.className = "card clmini";
    el.innerHTML = '<div class="clminir"><div><b>بوابة العميل</b><div class="clmut">' +
      (c ? 'اسم الدخول: <bdi dir="ltr">' + esc(un(c)) + '</bdi> · ' + (c.active ? 'نشط' : 'موقوف') : 'لسه مفيش حساب عميل للموقع ده') +
      '</div></div><div class="clminia">' +
      (c ? '<button class="ghost" id="clmini_rev">إظهار كلمة المرور</button>' : '') +
      '<a class="ghost cllnk" href="#cli">حسابات العملاء</a></div></div>' +
      '<div id="clmini_pw" class="clpw"></div>';
    v.insertBefore(el, v.firstChild);
    var b = document.getElementById("clmini_rev");
    if (b) b.onclick = async function () {
      b.disabled = true;
      var d = await cadmin({ action: "reveal", user_id: c.user_id });
      b.disabled = false;
      var e = document.getElementById("clmini_pw");
      if (!d.ok) { e.className = "clpw"; e.textContent = d.error || "فشل"; return; }
      if (!d.password) { e.className = "clpw"; e.textContent = d.reason === "changed" ? "العميل غيّر كلمة مروره بنفسه. اعمل كلمة جديدة من شاشة الحسابات." : "الكلمة دي مش متخزنة. اعمل كلمة جديدة من شاشة الحسابات."; return; }
      e.className = "clpw on";
      e.innerHTML = '<b>كلمة المرور</b><div class="clpwl"><bdi dir="ltr">' + esc(d.password) + '</bdi></div>';
    };
  }



  /* اتفاقيات المقاولين: بتتسجل في عهدتي وبتظهر هنا بس، ومش بتتحسب في مصروفات الموقع */
  function prjContracts() {
    if ((location.hash || "").replace("#", "") !== "prj") return;
    var v = document.getElementById("view"); if (!v) return;
    var cp = (window.W && window.W.cp) || null; if (!cp) return;
    rest("/rest/v1/custody_contracts?select=id,site,contractor,amt,cdate,note&site=eq." + encodeURIComponent(cp) + "&order=cdate.desc,id.desc").then(function (rows) {
      var old = document.getElementById("accContracts"); if (old) old.remove();
      if (!rows || !rows.length) return;
      var tot = 0;
      rows.forEach(function (r) { tot += Number(r.amt) || 0; });
      var el = document.createElement("div");
      el.className = "card"; el.id = "accContracts";
      var h = '<div style="font-weight:800;margin:0 0 4px">اتفاقيات المقاولين</div>';
      h += '<div style="font-size:12px;color:#64748b;margin-bottom:8px">مسجلة في عهدتي · مش محسوبة في مصروفات الموقع · المصروف بيتحسب لما تتدفع للمقاول</div>';
      h += '<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="color:#64748b;text-align:right"><th style="padding:6px 4px;font-weight:600">المقاول</th><th style="padding:6px 4px;font-weight:600">التاريخ</th><th style="padding:6px 4px;font-weight:600">القيمة</th><th style="padding:6px 4px;font-weight:600">ملاحظة</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        h += '<tr style="border-top:1px solid #e8eef3"><td style="padding:7px 4px">' + esc(r.contractor) + '</td><td style="padding:7px 4px;direction:ltr;text-align:right">' + esc(String(r.cdate || "").slice(0, 10)) + '</td><td style="padding:7px 4px;direction:ltr;text-align:right">' + money2(r.amt) + '</td><td style="padding:7px 4px;color:#64748b">' + esc(r.note || "") + '</td></tr>';
      });
      h += '</tbody><tfoot><tr style="border-top:2px solid #e8eef3;font-weight:800"><td style="padding:8px 4px" colspan="2">إجمالي الاتفاقيات</td><td style="padding:8px 4px;direction:ltr;text-align:right">' + money2(tot) + '</td><td></td></tr></tfoot></table>';
      el.innerHTML = h;
      var anchor = v.querySelector(".clmini");
      if (anchor && anchor.nextSibling) v.insertBefore(el, anchor.nextSibling); else v.insertBefore(el, v.firstChild);
    }).catch(function () { });
  }

  /* تحديث حي: أي حركة في أي برنامج تظهر هنا من غير refresh */
  var liveT = null, liveBusy = false, liveRetry = null;
  function typing() {
    var a = document.activeElement;
    if (!a || !a.matches) return false;
    if (!a.matches("input,textarea,select")) return false;
    var v = document.getElementById("view");
    if (!v || !v.contains(a)) return false;
    if (a.type === "search" || a.type === "checkbox" || a.type === "radio" || a.type === "range") return false;
    return String(a.value) !== String(a.defaultValue);
  }
  function liveRefresh() {
    clearTimeout(liveT);
    liveT = setTimeout(async function () {
      if (liveBusy) return;
      if (typing()) { if (!window.__liveBlur) { window.__liveBlur = 1; document.addEventListener("blur", function () { setTimeout(function () { if (!typing()) liveRefresh(); }, 400); }, true); } clearTimeout(liveRetry); liveRetry = setTimeout(liveRefresh, 2500); return; }
      liveBusy = true;
      try {
        if (window.__skyReload) await window.__skyReload();
        await loadFees();
        if (isCli()) { await load(); draw(); }
        else if (window.__skyRender) window.__skyRender(); else { location.reload(); return; }
        prjCard(); prjContracts(); feeColumn(); feeCard();
      } catch (e) { }
      liveBusy = false;
    }, 900);
  }

  /* ---------- طريقة أرباح الموقع ---------- */
  function money2(v) { return (Number(v) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  async function loadFees() {
    try {
      var d = await rest("/rest/v1/rpc/project_fees", { method: "POST", body: {} });
      FEES = {};
      (Array.isArray(d) ? d : []).forEach(function (x) { FEES[x.id] = x; });
    } catch (e) { FEES = {}; }
  }
  function feeText(p) {
    var f = p ? FEES[p.id] : null;
    if (!f || !f.mode) return '<span class="clb none">غير محددة</span>';
    if (f.mode === "pct") return '<span class="clb on">إشراف ' + money2(f.pct) + '%</span><br><small>مستحق ' + money2(f.accrued) + '</small>';
    var left = Math.max(0, (Number(f.fixed) || 0) - (Number(f.collected) || 0));
    return '<span class="clb on">ثابت ' + money2(f.fixed) + '</span><br><small>محصّل ' + money2(f.collected) + ' · باقي ' + money2(left) + '</small>';
  }


  function docsList(c) {
    var dl = Array.isArray(c.docs) ? c.docs : [];
    if (!dl.length) return '<p class="clmut">لسه مفيش مستندات. ارفع عقد أو مخطط أو أي ورقة، والعميل هيشوفها في بوابته.</p>';
    return dl.map(function (x) {
      var label = esc((x && x.t) || "مستند");
      var kind = x && x.p ? "ملف" : (x && x.u ? "رابط" : "");
      return '<div class="clrow2"><span>📄 ' + label + '</span><small>' + kind + '</small></div>';
    }).join("");
  }

  async function uploadDocs(files, c) {
    var dm = document.getElementById("cl_dm");
    var dl = Array.isArray(c.docs) ? c.docs.slice() : [];
    var done = 0, fail = 0;
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var safe = String(f.name || "file").replace(/[^\w.\-]+/g, "_").slice(-80);
      var path = c.user_id + "/" + Date.now() + "-" + safe;
      try {
        var r = await fetch(SB + "/storage/v1/object/client-docs/" + path, {
          method: "POST",
          headers: { apikey: KEY, Authorization: "Bearer " + tok(), "x-upsert": "true", "Content-Type": f.type || "application/octet-stream" },
          body: f
        });
        if (!r.ok) throw new Error("فشل الرفع (" + r.status + ")");
        dl.push({ t: f.name, p: path });
        done++;
      } catch (e) { fail++; }
      if (dm) dm.textContent = "اترفع " + done + " من " + files.length + (fail ? " · فشل " + fail : "");
    }
    await rest("/rest/v1/client_info?user_id=eq." + c.user_id, { method: "PATCH", body: { docs: dl, updated_at: new Date().toISOString() } });
    await load();
    var p2 = sel(), c2 = p2 && p2.client_user_id ? cli(p2.client_user_id) : null;
    var box = document.getElementById("cl_docs");
    if (box && c2) box.innerHTML = docsList(c2);
    if (dm) dm.textContent = done ? ("اترفع " + done + " مستند ✔" + (fail ? " · فشل " + fail : "")) : ("فشل الرفع");
  }

  function feeBlock() {
    var m = document.getElementById("modal");
    if (!m || m.hidden || document.getElementById("fee_mode")) return;
    var jn = document.getElementById("j_n");
    if (!jn) return;
    var name = (jn.value || "").trim(), p = null;
    for (var i = 0; i < PRJ.length; i++) if (PRJ[i].name === name) p = PRJ[i];
    var mode = p ? (p.fee_mode || "") : "", pct = p && p.fee_pct != null ? p.fee_pct : "", fix = p && p.fee_fixed != null ? p.fee_fixed : "";
    var box = document.createElement("div");
    box.className = "feeb2";
    box.innerHTML = '<b style="display:block;margin:10px 0 4px">طريقة أرباح الموقع</b><div class="clf">' +
      '<label>الطريقة<select id="fee_mode">' +
      '<option value=""' + (mode === "" ? " selected" : "") + '>بدون (ربح = إيراد - تكلفة)</option>' +
      '<option value="pct"' + (mode === "pct" ? " selected" : "") + '>نسبة إشراف</option>' +
      '<option value="fixed"' + (mode === "fixed" ? " selected" : "") + '>مبلغ ثابت</option></select></label>' +
      '<label id="fee_pct_w" style="display:none">النسبة %<input id="fee_pct" type="number" step="any" min="0" max="100" value="' + esc(pct) + '"></label>' +
      '<label id="fee_fix_w" style="display:none">المبلغ الثابت<input id="fee_fixed" type="number" step="any" min="0" value="' + esc(fix) + '"></label></div>' +
      '<p class="clmut" id="fee_hint"></p>';
    var tools = m.querySelector(".tools");
    if (tools && tools.parentNode) tools.parentNode.insertBefore(box, tools); else m.appendChild(box);
    var sel = document.getElementById("fee_mode");
    function sync() {
      document.getElementById("fee_pct_w").style.display = sel.value === "pct" ? "" : "none";
      document.getElementById("fee_fix_w").style.display = sel.value === "fixed" ? "" : "none";
      document.getElementById("fee_hint").textContent = sel.value === "pct"
        ? "الربح = النسبة × كل تكلفة الموقع (مصروفات + أجور + موردين + خامات)."
        : sel.value === "fixed" ? "بدون نسبة على المصروفات. الأتعاب بتتحقق من تقسيم دفعات العميل." : "";
    }
    sel.onchange = sync; sync();
    var sv = document.getElementById("jsv");
    if (sv) {
      var orig = sv.onclick;
      sv.onclick = function () {
        var m2 = sel.value, p2 = document.getElementById("fee_pct").value, f2 = document.getElementById("fee_fixed").value;
        var nm = (document.getElementById("j_n") || {}).value || "";
        if (orig) orig();
        saveFee(nm.trim(), m2, p2, f2);
      };
    }
  }

  async function saveFee(name, mode, pct, fix) {
    if (!name) return;
    for (var k = 0; k < 8; k++) {
      try {
        var rows = await rest("/rest/v1/acc_projects?select=id&name=eq." + encodeURIComponent(name));
        if (rows && rows.length) {
          await rest("/rest/v1/acc_projects?id=eq." + rows[0].id, { method: "PATCH", body: {
            fee_mode: mode || null,
            fee_pct: mode === "pct" && pct !== "" ? Number(pct) : null,
            fee_fixed: mode === "fixed" && fix !== "" ? Number(fix) : null
          } });
          await load(); await loadFees();
          if ((location.hash || "").replace("#", "") === "prj") { feeColumn(); }
          return;
        }
      } catch (e) { }
      await new Promise(function (r) { setTimeout(r, 600); });
    }
  }

  function feeColumn() {
    if ((location.hash || "").replace("#", "") !== "prj") return;
    if (window.W && window.W.cp) return;
    var tbl = document.querySelector("#view table.prjt");
    if (!tbl || tbl.dataset.fee === "1") return;
    if (!Object.keys(FEES).length) { loadFees().then(function () { var t2 = document.querySelector("#view table.prjt"); if (t2) t2.dataset.fee = ""; feeColumn(); }); return; }
    var hr = tbl.querySelector("tr");
    if (!hr) return;
    tbl.dataset.fee = "1";
    var th = document.createElement("th");
    th.textContent = "طريقة الأرباح";
    hr.appendChild(th);
    [].slice.call(tbl.querySelectorAll("tr")).slice(1).forEach(function (tr) {
      var nm = ((tr.cells[0] || {}).textContent || "").trim();
      var p = null;
      for (var i = 0; i < PRJ.length; i++) if (PRJ[i].name.trim() === nm) p = PRJ[i];
      var td = document.createElement("td");
      td.innerHTML = p ? feeText(p) : "-";
      tr.appendChild(td);
    });
  }

  function feeCard() {
    if ((location.hash || "").replace("#", "") !== "prj") return;
    var cp = (window.W && window.W.cp) || null;
    if (!cp) return;
    var v = document.getElementById("view");
    if (!v || v.querySelector(".feecard")) return;
    var p = null;
    for (var i = 0; i < PRJ.length; i++) if (PRJ[i].name === cp) p = PRJ[i];
    if (!p) return;
    if (!Object.keys(FEES).length) { loadFees().then(feeCard); return; }
    var f = FEES[p.id] || {};
    var body;
    if (f.mode === "pct") {
      var left = 0;
      body = '<div class="feerow"><span>النسبة</span><b>' + money2(f.pct) + '%</b></div>' +
        '<div class="feerow"><span>قاعدة الحساب (تكلفة الموقع)</span><b>' + money2(f.cost) + ' ج.م</b></div>' +
        '<div class="feerow"><span>أتعاب مستحقة</span><b>' + money2(f.accrued) + ' ج.م</b></div>';
    } else if (f.mode === "fixed") {
      var rem = Math.max(0, (Number(f.fixed) || 0) - (Number(f.collected) || 0));
      body = '<div class="feerow"><span>المبلغ الثابت</span><b>' + money2(f.fixed) + ' ج.م</b></div>' +
        '<div class="feerow"><span>اتحصّل من العميل</span><b>' + money2(f.collected) + ' ج.م</b></div>' +
        '<div class="feerow"><span>المتبقي من الأتعاب</span><b>' + money2(rem) + ' ج.م</b></div>';
    } else {
      body = '<p class="clmut">الموقع ده لسه من غير طريقة أرباح. حدّدها من «تعديل الميزانية».</p>';
    }
    var el = document.createElement("div");
    el.className = "card feecard";
    el.innerHTML = '<b>طريقة الأرباح</b>' + body;
    v.insertBefore(el, v.children[1] || v.firstChild);
  }


  /* ---------- تقسيم دفعة العميل في طريقة المبلغ الثابت ---------- */
  async function paySplit(docId, dir) {
    if (!docId || dir === "out") return;
    var m = document.getElementById("modal");
    if (!m || m.hidden || document.getElementById("cl_fee_split")) return;
    var amtEl = document.getElementById("p_a");
    if (!amtEl) return;
    var doc = null;
    try { var rr = await rest("/rest/v1/acc_docs?select=id,number,project,contact_id,total&id=eq." + docId); doc = rr && rr[0]; } catch (e) { return; }
    if (!doc || !doc.project) return;
    var proj = null, f = null;
    try {
      var pr = await rest("/rest/v1/acc_projects?select=id,fee_mode,fee_fixed&name=eq." + encodeURIComponent(doc.project));
      proj = pr && pr[0];
    } catch (e) { proj = null; }
    if (!proj || proj.fee_mode !== "fixed") return;
    try {
      var feesNow = await rest("/rest/v1/rpc/project_fees", { method: "POST", body: {} });
      (Array.isArray(feesNow) ? feesNow : []).forEach(function (x) { if (x.id === proj.id) f = x; });
    } catch (e) { f = null; }
    if (!f) f = FEES[proj.id] || {};
    var fixed = Number(proj.fee_fixed) || 0;
    var collected = Number(f.collected) || 0;
    var remFee = Math.max(0, fixed - collected);
    var amt = Number(amtEl.value) || 0;
    var defFee = Math.min(remFee, amt), defSite = Math.max(0, amt - defFee);

    var box = document.createElement("div");
    box.className = "clsec";
    box.id = "cl_fee_split";
    box.innerHTML = '<h4>تقسيم الدفعة — الموقع ده أتعابه مبلغ ثابت</h4>' +
      '<p class="clmut">الأتعاب المتفق عليها ' + money2(fixed) + ' ج.م · اتحصّل ' + money2(collected) + ' · المتبقي ' + money2(remFee) + ' ج.م</p>' +
      '<div class="clf"><label>أتعاب الشركة<input id="cl_fee_part" type="number" step="any" min="0" inputmode="decimal" value="' + defFee.toFixed(2) + '"></label>' +
      '<label>الباقي للموقع<input id="cl_site_part" type="number" step="any" min="0" inputmode="decimal" value="' + defSite.toFixed(2) + '"></label></div>' +
      '<p class="clmut" id="cl_split_msg"></p>';
    var tools = m.querySelector(".tools");
    if (tools && tools.parentNode) tools.parentNode.insertBefore(box, tools); else m.appendChild(box);

    var feeEl = document.getElementById("cl_fee_part"), siteEl = document.getElementById("cl_site_part");
    function syncFrom(src) {
      var a = Number(amtEl.value) || 0;
      var v = Math.max(0, Number(src.value) || 0);
      if (src === feeEl) siteEl.value = Math.max(0, a - v).toFixed(2);
      else feeEl.value = Math.max(0, a - v).toFixed(2);
      var msg = document.getElementById("cl_split_msg");
      var sum = (Number(feeEl.value) || 0) + (Number(siteEl.value) || 0);
      msg.textContent = Math.abs(sum - a) > 0.01 ? "المجموع لازم يساوي مبلغ الدفعة (" + money2(a) + ")" : "";
    }
    feeEl.oninput = function () { syncFrom(feeEl); };
    siteEl.oninput = function () { syncFrom(siteEl); };
    amtEl.oninput = function () { feeEl.value = Math.min(remFee, Number(amtEl.value) || 0).toFixed(2); syncFrom(feeEl); };

    var btn = document.getElementById("psv");
    if (!btn) return;
    btn.onclick = async function () {
      var a = Number(amtEl.value) || 0;
      var err = document.getElementById("perr");
      if (a <= 0) { if (err) err.textContent = "مبلغ غير صحيح"; return; }
      var fee = Math.max(0, Number(feeEl.value) || 0), site = Math.max(0, Number(siteEl.value) || 0);
      if (Math.abs(fee + site - a) > 0.01) { if (err) err.textContent = "المجموع لازم يساوي مبلغ الدفعة"; return; }
      if (fee > remFee + 0.01 && !confirm("الأتعاب أكتر من المتبقي (" + money2(remFee) + "). نكمل؟")) return;
      btn.disabled = true;
      try {
        await rest("/rest/v1/acc_payments", { method: "POST", body: {
          doc_id: doc.id, contact_id: doc.contact_id, amount: a,
          pay_date: document.getElementById("p_d").value,
          method: document.getElementById("p_m").value,
          account_id: +document.getElementById("p_ac").value || null,
          note: document.getElementById("p_n").value,
          direction: "in", fee_part: fee, site_part: site
        } });
        if (window.W && window.W.close) window.W.close();
        if (window.__skyReload) await window.__skyReload();
        await loadFees();
        if (window.__skyRender) window.__skyRender();
        toast("اتسجلت الدفعة · أتعاب " + money2(fee) + " · للموقع " + money2(site));
      } catch (e) {
        if (err) err.textContent = e.message || "فشل الحفظ";
        btn.disabled = false;
      }
    };
  }

  /* ---------- التنقل ---------- */
  async function open() { try { await load(); } catch (e) { } draw(); }
  function isCli() { return (location.hash || "").replace("#", "") === "cli"; }

  function addLink() {
    var nav = document.getElementById("nav"); if (!nav || !nav.children.length) return;
    if (nav.querySelector('a[href="#cli"]')) return;
    var a = document.createElement("a");
    a.href = "#cli"; a.innerHTML = '<span class="ic">🔑</span>حسابات العملاء';
    var prj = nav.querySelector('a[href="#prj"]');
    if (prj && prj.parentNode === nav) prj.parentNode.insertBefore(a, prj.nextSibling);
    else nav.appendChild(a);
    if (isCli()) a.classList.add("on");
  }

  var guard = false, tEns = null;
  function ensure() {
    if (!isCli()) return;
    var v = document.getElementById("view");
    if (!v || v.querySelector(".clwrap")) return;
    if (guard) return;
    guard = true;
    try { open(); } catch (e) { } finally { setTimeout(function () { guard = false; }, 120); }
  }
  function ensureSoon() { clearTimeout(tEns); tEns = setTimeout(function () { ensure(); prjCard(); prjContracts(); feeColumn(); feeCard(); }, 120); }

  function boot() {
    if (started) return; started = true;
    var v0 = document.getElementById("view");
    if (v0) { obsView = new MutationObserver(ensureSoon); obsView.observe(v0, { childList: true }); }
    setTimeout(ensure, 800); setTimeout(ensure, 2000); setTimeout(ensure, 4000);

    try {
      var ovx = window.W && window.W.vexp;
      if (ovx && !ovx.__reason) {
        window.W.vexp = async function (id) {
          var why = prompt("سبب الإلغاء (هيوصل للمهندس اللي سجّل المصروف):", "");
          if (why === null) return;
          why = String(why || "").trim();
          if (!why) { toast("اكتب سبب الإلغاء الأول"); return; }
          if (!confirm("إلغاء المصروف؟ (يبقى ظاهر مشطوب، مفيش حذف)")) return;
          try {
            await rest("/rest/v1/acc_expenses?id=eq." + id, { method: "PATCH", body: { voided: true, void_reason: why } });
            if (window.__skyReload) await window.__skyReload();
            if (window.__skyRender) window.__skyRender();
            toast("اتلغى · السبب اتبعت لعهدتي");
          } catch (e) { toast("خطأ: " + e.message); }
        };
        window.W.vexp.__reason = 1;
      }
    } catch (e) { }
    try {
      var oap = window.W && window.W.addpay;
      if (oap && !oap.__split) {
        window.W.addpay = function (id, dir) { var r = oap.apply(window.W, arguments); setTimeout(function () { paySplit(id, dir); paySite(id, dir); }, 80); return r; };
        window.W.addpay.__split = 1;
      }
    } catch (e) { }
    try {
      var op = window.W && window.W.pj;
      if (op && !op.__fee) {
        window.W.pj = function () { var r = op.apply(window.W, arguments); setTimeout(feeBlock, 60); return r; };
        window.W.pj.__fee = 1;
      }
    } catch (e) { }
    var prev = window.onhashchange;
    window.onhashchange = function (e) {
      if (isCli()) { addLink(); open(); return; }
      if (typeof prev === "function") prev.apply(window, arguments);
    };
    obsNav = new MutationObserver(function () { addLink(); }); obsNav.observe(document.documentElement, { childList: true, subtree: true });
    if (isCli()) { addLink(); open(); }
    try { payHook(); } catch (e) { }
    sweep().then(function () { loadFees(); rtStart(); });
    pollT = setInterval(function () { sweep(); }, 20000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) return; sweep(); try { if (ws && ws.readyState !== 1) rtStart(); } catch (e) { } liveRefresh(); });
  }
  /* ---------- موقع الدفعة (دفعة عميل) ---------- */
  var HAS_PROJECT = null, PAYPRJ = null, PAYCON = null, payObs = null;
  var PAY_CSS = [
    '#modal .f input[type=number],#modal .clf input[type=number],#modal .clpay input{font-size:16px;letter-spacing:0;min-width:0;width:100%;padding-inline:12px}',
    '#modal .clf{grid-template-columns:1fr}',
    '#modal .clf label,#modal .clpay label{min-width:0}',
    '.clpay{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '@media(max-width:800px){.clpay{grid-template-columns:1fr}}',
    '.clpay label{display:block;font-size:12.5px;color:#475467}',
    '.clpay select,.clpay input{width:100%;box-sizing:border-box;margin-top:4px;padding:10px 12px;border:1px solid var(--b);border-radius:11px;font:inherit;background:var(--c)}',
    '.cllock{background:rgba(34,51,95,.06)!important;color:#334155!important;cursor:not-allowed}',
    '[data-t=dark] .cllock{background:rgba(255,255,255,.07)!important;color:#cbd5e1!important}',
    '.clnote{font-size:12px;color:#64748b;margin:6px 0 0;line-height:1.6}',
    '.clwarn{font-size:12.5px;color:#b45309;margin:6px 0 0;line-height:1.6;min-height:1px}',
    '.clpaybar{display:flex;gap:8px;margin:0 0 10px}',
    '.clpaybar .btn{width:auto;padding:10px 16px;margin:0;font-size:14px}'
  ].join('\n');
  function payStyle() {
    if (document.getElementById('cl_pay_css')) return;
    var st = document.createElement('style'); st.id = 'cl_pay_css'; st.textContent = PAY_CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  async function hasProject() {
    if (HAS_PROJECT !== null) return HAS_PROJECT;
    try { await rest('/rest/v1/acc_payments?select=project&limit=0'); HAS_PROJECT = true; }
    catch (e) { HAS_PROJECT = /42703|does not exist/i.test(String(e && e.message || '')) ? false : true; }
    return HAS_PROJECT;
  }
  async function payLists() {
    if (!PAYPRJ) { try { PAYPRJ = await rest('/rest/v1/acc_projects?select=id,name&order=name.asc') || []; } catch (e) { PAYPRJ = []; } }
    if (!PAYCON) { try { PAYCON = await rest('/rest/v1/acc_contacts?select=id,name&kind=eq.customer&order=name.asc') || []; } catch (e) { PAYCON = []; } }
  }
  function payBox(m) {
    var tools = m.querySelector('.tools');
    var box = document.createElement('div');
    if (tools && tools.parentNode) tools.parentNode.insertBefore(box, tools); else m.appendChild(box);
    return box;
  }
  async function paySite(docId, dir) {
    if (dir === 'out') return;
    var m = document.getElementById('modal'); if (!m || m.hidden) return;
    if (document.getElementById('cl_pay_site')) return;
    payStyle();
    window.__payProject = null;
    var doc = null;
    if (docId) { try { var rr = await rest('/rest/v1/acc_docs?select=id,number,project&id=eq.' + docId); doc = rr && rr[0]; } catch (e) { return; } }
    await hasProject();
    var box = payBox(m); box.className = 'clsec'; box.id = 'cl_pay_site';
    if (doc) {
      var pj = doc.project || '';
      if (pj) {
        box.innerHTML = '<h4>الموقع</h4><div class="clpay"><label>الموقع أو المشروع<input id="cl_pay_prj" class="cllock" value="' + esc(pj) + '" readonly tabindex="-1"></label></div>' +
          '<p class="clnote">الموقع جاي من الفاتورة ' + esc(doc.number || '') + ' ومش بيتغيّر من هنا.</p>';
        window.__payProject = HAS_PROJECT ? pj : null;
        var lock = document.getElementById('cl_pay_prj');
        if (lock) {
          lock.onclick = function () { lock.blur(); toast('الموقع لازم يطابق موقع الفاتورة'); };
          lock.onkeydown = function (e) { e.preventDefault(); };
          lock.onfocus = function () { lock.blur(); };
        }
        return;
      }
      await payLists();
      var pops2 = (PAYPRJ || []).map(function (x) { return '<option value="' + esc(x.name) + '">' + esc(x.name) + '</option>'; }).join('');
      box.innerHTML = '<h4>الموقع</h4><div class="clpay"><label>الموقع أو المشروع<select id="cl_pay_prj"><option value="">اختار الموقع</option>' + pops2 + '</select></label></div>' +
        '<p class="clwarn">الفاتورة دي مش مربوطة بموقع — اختار الموقع قبل الحفظ.</p><p class="clwarn" id="cl_pay_msg"></p>';
      window.__payProject = null;
      var b0 = document.getElementById('psv');
      if (b0) {
        var o0 = b0.onclick;
        b0.onclick = function () {
          var sel = document.getElementById('cl_pay_prj');
          var v = sel ? sel.value : '';
          var msg = document.getElementById('cl_pay_msg');
          if (!v) { if (msg) msg.textContent = 'الفاتورة دي مش مربوطة بموقع — اختار الموقع الأول'; return; }
          window.__payProject = HAS_PROJECT ? v : null;
          return o0 && o0.apply(this, arguments);
        };
      }
      return;
    }
    await payLists();
    var pops = PAYPRJ.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join('');
    var cops = PAYCON.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('');
    box.innerHTML = '<h4>دفعة على الحساب</h4><div class="clpay">' +
      '<label>العميل (اختياري)<select id="cl_pay_con"><option value="">بدون عميل</option>' + cops + '</select></label>' +
      '<label>الموقع أو المشروع<select id="cl_pay_prj"><option value="">اختار الموقع</option>' + pops + '</select></label></div>' +
      '<p class="clwarn" id="cl_pay_msg"></p>';
    var btn = document.getElementById('psv');
    if (!btn) return;
    btn.onclick = async function () {
      var err = document.getElementById('perr'), msg = document.getElementById('cl_pay_msg');
      var a = Number((document.getElementById('p_a') || {}).value) || 0;
      var con = (document.getElementById('cl_pay_con') || {}).value || '';
      var prj = (document.getElementById('cl_pay_prj') || {}).value || '';
      if (msg) msg.textContent = '';
      if (a <= 0) { if (err) err.textContent = 'مبلغ غير صحيح'; return; }
      if (!prj) { if (msg) msg.textContent = 'اختار الموقع الأول — الدفعة لازم تتحسب على موقع'; return; }
      if (!HAS_PROJECT) { if (msg) msg.textContent = 'حفظ الموقع على الدفعة لسه مش جاهز — جرّب بعد شوية'; return; }
      btn.disabled = true;
      try {
        await rest('/rest/v1/acc_payments', { method: 'POST', body: {
          doc_id: null, contact_id: con ? +con : null, project: prj, amount: a,
          pay_date: (document.getElementById('p_d') || {}).value,
          method: (document.getElementById('p_m') || {}).value,
          account_id: +((document.getElementById('p_ac') || {}).value) || null,
          note: (document.getElementById('p_n') || {}).value,
          direction: 'in'
        } });
        if (window.W && window.W.close) window.W.close();
        if (window.__skyReload) await window.__skyReload();
        if (window.__skyRender) window.__skyRender();
        toast('اتسجلت دفعة ' + money(a) + ' على ' + prj);
      } catch (e) {
        if (err) err.textContent = e.message || 'فشل الحفظ';
        btn.disabled = false;
      }
    };
  }
  function chqHook() {
    if (!window.W || !window.W.cclear || window.W.cclear.__site) return;
    var orig = window.W.cclear;
    window.W.cclear = async function (id) {
      var ch = null, doc = null;
      try { var r = await rest('/rest/v1/acc_cheques?select=*&id=eq.' + id); ch = r && r[0]; } catch (e) { }
      if (!ch) return orig.apply(window.W, arguments);
      if (ch.doc_id) { try { var d = await rest('/rest/v1/acc_docs?select=id,project&id=eq.' + ch.doc_id); doc = d && d[0]; } catch (e) { } }
      if (doc && doc.project) return orig.apply(window.W, arguments);
      await payLists();
      var ops = (PAYPRJ || []).map(function (x) { return '<option value="' + esc(x.name) + '">' + esc(x.name) + '</option>'; }).join('');
      var mbox = document.getElementById('mbox'); if (!mbox) return orig.apply(window.W, arguments);
      mbox.innerHTML = '<h3>تحويل الشيك لدفعة</h3><p class="clnote">الشيك مش مربوط بفاتورة، فاختار الموقع اللي الدفعة تتحسب عليه.</p>' +
        '<div class="clpay"><label>الموقع أو المشروع<select id="cl_chq_prj"><option value="">اختار الموقع</option>' + ops + '</select></label></div>' +
        '<p class="clwarn" id="cl_chq_msg"></p><div class="tools"><button class="btn" id="cl_chq_ok">تحويل لدفعة</button><button class="ghost" onclick="W.close()">إلغاء</button></div>';
      document.getElementById('modal').hidden = false;
      var ok = document.getElementById('cl_chq_ok');
      ok.onclick = async function () {
        var prj = (document.getElementById('cl_chq_prj') || {}).value || '';
        var msg = document.getElementById('cl_chq_msg');
        if (!prj) { if (msg) msg.textContent = 'اختار الموقع الأول'; return; }
        ok.disabled = true;
        try {
          var accs = null; try { accs = await rest('/rest/v1/acc_accounts?select=id,kind'); } catch (e) { accs = []; }
          var acc = (accs || []).filter(function (a) { return a.kind == 'bank'; })[0] || (accs || [])[0];
          await rest('/rest/v1/acc_payments', { method: 'POST', body: {
            doc_id: ch.doc_id || null, contact_id: ch.contact_id || null, amount: Number(ch.amount) || 0,
            method: 'شيك', account_id: acc ? acc.id : null, direction: ch.kind, project: prj,
            note: 'شيك ' + (ch.number || ''), pay_date: new Date().toISOString().slice(0, 10)
          } });
          await rest('/rest/v1/acc_cheques?id=eq.' + id, { method: 'PATCH', body: { status: 'تم التحصيل' } });
          if (window.W && window.W.close) window.W.close();
          if (window.__skyReload) await window.__skyReload();
          if (window.__skyRender) window.__skyRender();
          toast('اتحوّل لدفعة على ' + prj);
        } catch (e) { if (msg) msg.textContent = e.message || 'فشل التحويل'; ok.disabled = false; }
      };
    };
    window.W.cclear.__site = 1;
  }
  function payBar() {
    if ((location.hash || '').replace('#', '') !== 'pay') return;
    var v = document.getElementById('view'); if (!v || v.querySelector('.clpaybar')) return;
    var bar = document.createElement('div'); bar.className = 'clpaybar';
    var b = document.createElement('button'); b.className = 'btn'; b.type = 'button';
    b.textContent = '+ دفعة من عميل';
    b.onclick = function () { if (window.W && window.W.addpay) window.W.addpay(null, 'in'); };
    bar.appendChild(b);
    v.insertBefore(bar, v.firstChild);
  }
  function payFetch() {
    if (window.__payFetchOn) return;
    window.__payFetchOn = 1;
    var of = window.fetch;
    window.fetch = function (u, o) {
      try {
        var box = document.getElementById('cl_pay_site');
        var selEl = document.getElementById('cl_pay_prj');
        var proj = (selEl && selEl.tagName === 'SELECT') ? selEl.value : window.__payProject;
        if (box && box.offsetParent !== null && proj && o && o.method && /^post$/i.test(o.method) && typeof u === 'string' && u.indexOf('/rest/v1/acc_payments') > -1 && o.body) {
          var b = JSON.parse(o.body), arr = Array.isArray(b) ? b : [b], ch = false;
          arr.forEach(function (r) { if (r && typeof r === 'object' && r.project === undefined) { r.project = proj; ch = true; } });
          if (ch) o = Object.assign({}, o, { body: JSON.stringify(b) });
        }
      } catch (e) { }
      return of.call(window, u, o);
    };
  }
  function payHook() {
    payStyle(); payFetch(); chqHook();
    var v = document.getElementById('view');
    if (v && !payObs) { payObs = new MutationObserver(function () { payBar(); }); payObs.observe(v, { childList: true }); }
    window.addEventListener('hashchange', function () { setTimeout(payBar, 60); });
    setTimeout(payBar, 300); setTimeout(payBar, 1200);
  }

  window.__skyClientsDispose = function () {
    try { if (typeof obsView !== "undefined" && obsView) obsView.disconnect(); } catch (e) { }
    try { if (typeof obsNav !== "undefined" && obsNav) obsNav.disconnect(); } catch (e) { }
    try { clearInterval(pollT); } catch (e) { }
    try { clearInterval(hb); } catch (e) { }
    try { if (ws) ws.close(); } catch (e) { }
    try { clearInterval(fallbackT); clearInterval(wdT); } catch (e) { }
    ws = null;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.skyClients = { open: open, load: load, backfill: backfill };
})();
