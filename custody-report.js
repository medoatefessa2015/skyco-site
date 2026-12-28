/* تقرير العهد جوه البرنامج المحاسبي — عرض وطباعة وتصدير بس.
   مفيش أي تعديل أو حذف في بيانات العهدة: الشاشة دي بتقرا بس.
   الشكل: استلمت كذا · صرفت (كل مصروف وملاحظته) · الإجمالي كذا. */
(function () {
  if (window.__crInit) return;
  window.__crInit = 1;

  var SBX = "https://yyqrlkuvaqlstybqlzgd.supabase.co";
  var KEYX = "sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
  var ROUTE = "custrep";
  var CR = { MEM: [], E: [], loaded: false, loading: false, err: "", eng: "", from: "", to: "", touched: false };

  var CSS = [
    '.crwrap{display:flex;flex-direction:column;gap:12px}',
    '.crtools{display:flex;flex-wrap:wrap;gap:8px;align-items:end}',
    '.crtools label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--m)}',
    '.crtools select,.crtools input{font-size:13px;min-height:38px}',
    '.crtools .sp{margin-inline-start:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.crhead{background:linear-gradient(150deg,#22335f,#131c36);color:#fff;border-radius:14px;padding:14px 16px}',
    '.crhead .t{font-size:17px;font-weight:800}',
    '.crhead .s{font-size:12px;color:#c9d4ea;margin-top:4px;line-height:1.7}',
    '.crhead .s b{color:#f9c83d}',
    '.crsum{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}',
    '@media(min-width:860px){.crsum{grid-template-columns:repeat(4,1fr)}}',
    '.crsum .k{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px}',
    '.crsum .k .l{font-size:11.5px;color:var(--m);margin-bottom:4px}',
    '.crsum .k .v{font-size:19px;font-weight:800;letter-spacing:-.3px;direction:ltr;text-align:right}',
    '.crsum .k.navy{background:linear-gradient(150deg,#22335f,#131c36);border-color:#22335f;color:#fff}',
    '.crsum .k.navy .l{color:#c9d4ea}',
    '.crsum .k.navy .v{color:#f9c83d}',
    '.crsum .k .v.neg{color:var(--r)}',
    '.crsec{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px;overflow:hidden}',
    '.crsec h3{margin:0 0 8px;font-size:14px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
    '.crsec h3 small{font-size:11.5px;font-weight:400;color:var(--m)}',
    '.crscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}',
    '.crscroll .crtb{min-width:640px}',
    '.crscroll .crtbs{min-width:560px}',
    '.crtb{width:100%;border-collapse:collapse;font-size:12px;table-layout:fixed}',
    '.crtb th,.crtb td{padding:7px 5px;border-bottom:1px solid var(--b);text-align:right;vertical-align:top;line-height:1.5}',
    '.crtb th{font-size:11px;color:var(--m);font-weight:700;background:rgba(34,51,95,.05)}',
    '.crtb th:nth-child(1),.crtb td:nth-child(1){width:30px;text-align:center;color:var(--m);padding-inline-end:2px}',
    '.crtb th:nth-child(2),.crtb td:nth-child(2){width:78px;white-space:nowrap;direction:ltr;text-align:right;font-size:11.5px;padding-inline-start:6px}',
    '.crtb th:nth-child(3),.crtb td:nth-child(3){width:30%;overflow-wrap:anywhere}',
    '.crtb th:nth-child(4),.crtb td:nth-child(4){overflow-wrap:anywhere}',
    '.crtb th:nth-child(5),.crtb td:nth-child(5){width:88px;direction:ltr;text-align:left;white-space:nowrap;font-weight:700}',
    '.crtb tr.sub td{background:rgba(34,51,95,.05);font-weight:700;border-top:1px solid var(--b)}',
    '.crtb tr.tot td{font-weight:800;border-top:2px solid var(--b)}',
    '.crtb td.empty{color:var(--m);text-align:center;padding:12px}',
    '.crtbs{table-layout:auto}',
    '.crtbs th:nth-child(1),.crtbs td:nth-child(1){width:26px;text-align:center}',
    '.crtbs th:nth-child(2),.crtbs td:nth-child(2){width:34%;white-space:normal;direction:rtl;text-align:right;font-size:12px;overflow-wrap:anywhere;font-weight:600}',
    '.crtbs th:nth-child(n+3),.crtbs td:nth-child(n+3){width:auto;direction:ltr;text-align:left;white-space:nowrap;font-size:11.5px}',
    '.crtb .mt{display:block;font-size:11.5px;color:var(--m);margin-top:2px;font-weight:400}',
    '.crmem{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px}',
    '.crmem h3{margin:0 0 8px;font-size:14px}',
    '.crtot{display:grid;grid-template-columns:1fr;gap:6px;background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px}',
    '.crtot .r{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0;border-bottom:1px dashed var(--b)}',
    '.crtot .r:last-child{border-bottom:0}',
    '.crtot .r b{direction:ltr}',
    '.crtot .r.big{font-size:16px;font-weight:800;border-top:2px solid var(--b);border-bottom:0;padding-top:9px;margin-top:3px}',
    '.crtot .r.big .pos{color:#1c7a4d}.crtot .r.big .neg{color:var(--r)}',
    '.crnote{font-size:11.5px;color:var(--m);line-height:1.7}',
    '.crprint{display:none}',
    '.creng{break-inside:avoid}',
    '@media print{',
    '.crprint{display:block!important}',
    '.crwrap{gap:8px}',
    '.crhead{background:#fff!important;color:#111!important;border:1px solid #999!important;border-radius:0!important;padding:0 0 8px!important;border-width:0 0 2px!important}',
    '.crhead .t{font-size:15px;color:#111!important}.crhead .s{color:#333!important}.crhead .s b{color:#111!important}',
    '.crsum{grid-template-columns:repeat(4,1fr)!important;gap:6px!important}',
    '.crsum .k{background:#fff!important;border:1px solid #bbb!important;border-radius:0!important;padding:6px 8px!important}',
    '.crsum .k.navy{background:#fff!important;color:#111!important;border-color:#bbb!important}',
    '.crsum .k.navy .l{color:#333!important}.crsum .k.navy .v{color:#111!important}',
    '.crsum .k .v{font-size:14px!important}.crsum .k .l{font-size:10px!important}',
    '.crsec,.crmem,.crtot{background:#fff!important;border:1px solid #bbb!important;border-radius:0!important;padding:8px 10px!important;break-inside:auto}',
    '.crtb{font-size:10.5px!important}.crtb th{background:#eee!important;color:#111!important}',
    '.crtb th,.crtb td{border-bottom:1px solid #ccc!important;padding:5px 4px!important}',
    '.crtb tr{break-inside:avoid}',
    '.crscroll{overflow:visible!important}',
    '.crscroll .crtb,.crscroll .crtbs{min-width:0!important}',
    '.crpage{break-before:page}',
    '.crnote{color:#333!important}',
    '}'
  ].join('\n');

  function css() {
    if (document.getElementById('cr_css')) return;
    var s = document.createElement('style'); s.id = 'cr_css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function tok() { try { return localStorage.getItem('sky_atok') || ''; } catch (e) { return ''; } }
  async function refresh() {
    var rt = ''; try { rt = localStorage.getItem('sky_art') || ''; } catch (e) { }
    if (!rt) return false;
    var r = await fetch(SBX + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEYX, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: rt }) });
    if (!r.ok) return false;
    var j = await r.json();
    try { localStorage.setItem('sky_atok', j.access_token); localStorage.setItem('sky_art', j.refresh_token); } catch (e) { }
    return true;
  }
  async function get(path, again) {
    var r = await fetch(SBX + path, { headers: { apikey: KEYX, Authorization: 'Bearer ' + tok() } });
    if (r.status === 401 && !again) { if (await refresh()) return get(path, 1); throw new Error('الجلسة انتهت — حدّث الصفحة'); }
    if (!r.ok) { var t = await r.text(); var m = t; try { var j = JSON.parse(t); m = j.message || j.hint || t; } catch (e) { } throw new Error(m); }
    return r.json();
  }
  async function rpc(fn, args) {
    var r = await fetch(SBX + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEYX, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    if (r.status === 401) { if (await refresh()) return rpc(fn, args); }
    if (r.status === 404) { var e = new Error('missing'); e.missing = true; throw e; }
    if (!r.ok) { var t = await r.text(); var m = t; try { var j = JSON.parse(t); m = j.message || t; } catch (e) { } throw new Error(m); }
    return r.json();
  }

  function N(v) { return Math.round((+v || 0) * 100) / 100; }
  function F(v) { return N(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function D(s) { if (!s) return '—'; var p = String(s).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(s).slice(0, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function cleanNote(s) {
    return String(s || '').replace(/\[عهدتي:[^\]]*\]/g, '').replace(/^\s*من عهدتي\s*-?\s*/, '').replace(/\s*[-–]\s*$/, '').replace(/\s+/g, ' ').trim();
  }
  function lbl(x) { return x.type === 'c' ? 'عهدة مستلمة' : x.type === 'r' ? 'رديت فلوس' : 'مصروف'; }

  async function load() {
    CR.err = '';
    var mem = [], ent = [];
    try {
      var ov = await rpc('custody_overview', {});
      if (Array.isArray(ov)) mem = ov;
      else if (ov && (ov.members || ov.rows)) {
        mem = ov.members || ov.rows || [];
        ent = ov.entries || [];
        mem.forEach(function (x) {
          var id = x.user_id || x.holder_id || x.id;
          if (x.entries && x.entries.length) x.entries.forEach(function (e) { var o = {}; for (var k in e) o[k] = e[k]; o.holder_id = o.holder_id || id; ent.push(o); });
        });
      }
    } catch (e) { }
    if (!mem.length) {
      try {
        mem = await get('/rest/v1/custody_members?select=user_id,email,username,full_name,role,active&order=created_at.asc') || [];
        try {
          ent = await get('/rest/v1/custody_entries?select=id,holder_id,type,amt,edate,cat,site,note,fee,src,pm,voided,ref&order=edate.asc&limit=20000') || [];
        } catch (e2) {
          ent = await get('/rest/v1/custody_entries?select=id,holder_id,type,amt,edate,cat,site,note,voided&order=edate.asc&limit=20000') || [];
        }
      } catch (e) { CR.err = 'تعذر قراءة العهدة: ' + e.message; }
    }
    if (!mem.length && !CR.err) CR.err = 'بيانات العهدة مش متاحة للقراءة من جلسة المحاسبي — محتاج صلاحية قراءة (custody_overview) من المحاسبي.';
    CR.MEM = mem.map(function (x) {
      return { id: x.user_id || x.holder_id || x.id, name: x.full_name || x.name || x.username || '—', username: x.username || x.email || '', active: x.active !== false };
    }).filter(function (x) { return x.id; });
    CR.E = ent.filter(function (x) { return !x.voided; });
    CR.loaded = true;
  }

  function engName(id) {
    var m = CR.MEM.filter(function (x) { return String(x.id) === String(id); })[0];
    return m ? m.name : '—';
  }
  function inRange(x) {
    var d = String(x.edate || x.date || '').slice(0, 10);
    if (CR.from && d && d < CR.from) return false;
    if (CR.to && d && d > CR.to) return false;
    return true;
  }
  function calc(id) {
    var rows = CR.E.filter(function (x) { return (id ? String(x.holder_id) === String(id) : true) && inRange(x); });
    var c = 0, e = 0, r = 0, f = 0;
    rows.forEach(function (x) {
      var v = N(x.amt != null ? x.amt : x.amount);
      if (x.type === 'c') c += v;
      else if (x.type === 'e') { e += v; f += N(x.fee); }
      else if (x.type === 'r') r += v;
    });
    return { rows: rows, c: N(c), e: N(e), r: N(r), f: N(f), bal: N(c - e - r - f) };
  }
  function balWord(v) { return v < -0.005 ? 'ليك عندهم' : 'الباقي معاه'; }

  function rowHtml(x, i, kind) {
    var note = cleanNote(x.note);
    var desc;
    if (kind === 'e') {
      var parts = [];
      if (x.cat) parts.push(x.cat);
      if (x.site) parts.push(x.site);
      desc = parts.length ? parts.join(' — ') : 'مصروف';
      if (x.contractor) desc += ' — ' + x.contractor;
      if (String(x.pm || '') === 'tr' || String(x.pm || '') === 'instapay') desc += ' (إنستاباي)';
    } else {
      desc = kind === 'c' ? 'عهدة مستلمة' : 'رديت فلوس';
      if (x.src) desc += ' — ' + x.src;
    }
    var fee = (kind === 'e' && N(x.fee)) ? '<span class="mt">عمولة تحويل: ' + F(x.fee) + '</span>' : '';
    return '<tr><td>' + (i + 1) + '</td><td>' + D(x.edate || x.date) + '</td><td>' + esc(desc) + '</td><td>' + (note ? esc(note) : '<span class="mt">—</span>') + '</td><td><span dir="ltr">' + F(x.amt != null ? x.amt : x.amount) + '</span>' + fee + '</td></tr>';
  }
  function section(title, sub, rows, kind, sumLabel, sum) {
    var h = '<div class="crsec"><h3>' + esc(title) + (sub ? ' <small>' + esc(sub) + '</small>' : '') + '</h3><div class="crscroll"><table class="crtb">' +
      '<tr><th>#</th><th>التاريخ</th><th>البيان</th><th>الملاحظة</th><th>المبلغ</th></tr>';
    if (!rows.length) h += '<tr><td colspan="5" class="empty">مفيش حركات في القسم ده</td></tr>';
    else {
      rows.forEach(function (x, i) { h += rowHtml(x, i, kind); });
      h += '<tr class="sub"><td></td><td></td><td colspan="2">' + esc(sumLabel) + '</td><td><span dir="ltr">' + F(sum) + '</span></td></tr>';
    }
    return h + '</table></div></div>';
  }

  function statement(id, isFirst) {
    var S = calc(id);
    var recs = S.rows.filter(function (x) { return x.type === 'c'; });
    var exps = S.rows.filter(function (x) { return x.type === 'e'; });
    var rets = S.rows.filter(function (x) { return x.type === 'r'; });
    var h = '<div class="creng' + (isFirst ? '' : ' crpage') + '">';
    h += section('استلمت', recs.length + ' حركة', recs, 'c', 'إجمالي المستلم', S.c);
    h += '<div style="height:10px"></div>';
    h += section('صرفت', exps.length + ' مصروف — كل مصروف وملاحظته', exps, 'e', 'إجمالي المصروف', S.e);
    if (rets.length) {
      h += '<div style="height:10px"></div>';
      h += section('رديت', rets.length + ' حركة', rets, 'r', 'إجمالي المردود', S.r);
    }
    h += '<div style="height:10px"></div>';
    h += '<div class="crtot">' +
      '<div class="r"><span>إجمالي المستلم</span><b>' + F(S.c) + '</b></div>' +
      '<div class="r"><span>إجمالي المصروف</span><b>' + F(S.e) + '</b></div>' +
      '<div class="r"><span>إجمالي المردود</span><b>' + F(S.r) + '</b></div>' +
      (S.f ? '<div class="r"><span>عمولة التحويلات (بتتخصم من العهدة)</span><b>' + F(S.f) + '</b></div>' : '') +
      '<div class="r big"><span>الإجمالي ' + balWord(S.bal) + '</span><b class="' + (S.bal < 0 ? 'neg' : 'pos') + '">' + F(S.bal) + '</b></div>' +
      '</div>';
    return h + '</div>';
  }

  function summaryTable() {
    var rows = CR.MEM.filter(function (m) { return m.active !== false; }).map(function (m) {
      var S = calc(m.id);
      return { id: m.id, name: m.name, S: S };
    }).filter(function (x) { return x.S.rows.length || CR.eng === x.id; });
    var tc = 0, te = 0, tr = 0, tf = 0, tb = 0;
    rows.forEach(function (x) { tc += x.S.c; te += x.S.e; tr += x.S.r; tf += x.S.f; tb += x.S.bal; });
    var h = '<div class="crmem"><h3>ملخص كل الفريق</h3><div class="crscroll"><table class="crtb crtbs">' +
      '<tr><th>#</th><th>المهندس</th><th>استلمت</th><th>صرفت</th><th>مردود</th><th>الإجمالي</th></tr>';
    if (!rows.length) h += '<tr><td colspan="6" class="empty">مفيش حركات في الفترة دي</td></tr>';
    rows.forEach(function (x, i) {
      h += '<tr><td>' + (i + 1) + '</td><td>' + esc(x.name) + '</td><td><span dir="ltr">' + F(x.S.c) + '</span></td><td><span dir="ltr">' + F(x.S.e) + '</span></td><td><span dir="ltr">' + F(x.S.r) + '</span></td><td style="font-weight:700;color:' + (x.S.bal < 0 ? 'var(--r)' : 'inherit') + '"><span dir="ltr">' + F(x.S.bal) + '</span></td></tr>';
    });
    if (rows.length) h += '<tr class="tot"><td></td><td>الإجمالي</td><td><span dir="ltr">' + F(tc) + '</span></td><td><span dir="ltr">' + F(te) + '</span></td><td><span dir="ltr">' + F(tr) + '</span></td><td><span dir="ltr">' + F(tb) + '</span></td></tr>';
    return h + '</table></div></div>';
  }

  function periodTxt() {
    if (!CR.from && !CR.to) return 'من أول حركة لحد النهاردة';
    return (CR.from ? 'من ' + D(CR.from) : 'من الأول') + ' ' + (CR.to ? 'لحد ' + D(CR.to) : 'لحد النهاردة');
  }

  function draw() {
    var v = document.getElementById('view'); if (!v) return;
    var t = document.getElementById('title'); if (t) t.textContent = 'تقرير العهد';
    css();
    var who = CR.eng ? engName(CR.eng) : 'كل الفريق';
    var S = calc(CR.eng || '');
    var opts = '<option value="">كل الفريق</option>' + CR.MEM.filter(function (m) { return m.active !== false || String(m.id) === String(CR.eng); }).map(function (m) {
      return '<option value="' + esc(m.id) + '"' + (String(m.id) === String(CR.eng) ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    }).join('');
    var h = '<div class="crwrap">';
    h += '<div class="crtools noprint">' +
      '<label>المهندس<select id="cr_eng">' + opts + '</select></label>' +
      '<label>من<input type="date" id="cr_f" value="' + esc(CR.from) + '"></label>' +
      '<label>إلى<input type="date" id="cr_t" value="' + esc(CR.to) + '"></label>' +
      '<div class="sp"><button class="ghost" id="cr_xl">Excel</button><button class="btn" id="cr_pr">طباعة / PDF</button></div>' +
      '</div>';
    if (CR.err) h += '<div class="cwbn">' + esc(CR.err) + '</div>';
    h += '<div class="crhead"><div class="t">تقرير العهد' + (CR.eng ? ' — ' + esc(who) : '') + '</div>' +
      '<div class="s">' + esc(periodTxt()) + ' · تاريخ التقرير <b>' + D(today()) + '</b>' +
      (CR.eng ? '' : ' · ' + CR.MEM.filter(function (m) { return m.active !== false; }).length + ' مهندس') + '</div></div>';
    h += '<div class="crsum">' +
      '<div class="k navy"><div class="l">استلمت</div><div class="v">' + F(S.c) + '</div></div>' +
      '<div class="k"><div class="l">صرفت</div><div class="v">' + F(S.e) + '</div></div>' +
      '<div class="k"><div class="l">مردود</div><div class="v">' + F(S.r) + '</div></div>' +
      '<div class="k"><div class="l">الإجمالي المتبقي</div><div class="v' + (S.bal < 0 ? ' neg' : '') + '">' + F(S.bal) + '</div></div>' +
      '</div>';
    if (CR.loading && !CR.loaded) h += '<div class="crsec">بيتم تحميل بيانات العهدة…</div>';
    else if (!CR.eng) {
      h += summaryTable();
      var first = true;
      CR.MEM.filter(function (m) { return m.active !== false; }).forEach(function (m) {
        var s = calc(m.id);
        if (!s.rows.length) return;
        h += '<div class="crmem" style="padding:12px 13px"><h3 style="margin:0">' + esc(m.name) + '<small style="font-weight:400;color:var(--m);font-size:11.5px"> — استلم ' + F(s.c) + ' · صرف ' + F(s.e) + ' · المتبقي ' + F(s.bal) + '</small></h3></div>';
        h += statement(m.id, first); first = false;
      });
    } else {
      h += statement(CR.eng, true);
    }
    h += '<div class="crnote noprint">التقرير ده للعرض والطباعة بس — مفيش أي تعديل أو حذف في حركات العهدة. الأرقام من نفس جداول العهدة اللي في المحاسبي.</div>';
    h += '</div>';
    v.innerHTML = h;
    var es = document.getElementById('cr_eng');
    if (es) es.onchange = function () { CR.eng = this.value; draw(); };
    var ff = document.getElementById('cr_f');
    if (ff) ff.onchange = function () { CR.from = this.value; draw(); };
    var tt = document.getElementById('cr_t');
    if (tt) tt.onchange = function () { CR.to = this.value; draw(); };
    var pb = document.getElementById('cr_pr');
    if (pb) pb.onclick = function () { window.print(); };
    var xb = document.getElementById('cr_xl');
    if (xb) xb.onclick = exportXl;
  }

  function exportXl() {
    var aoa = [];
    var who = CR.eng ? engName(CR.eng) : 'كل الفريق';
    aoa.push(['تقرير العهد — ' + who]);
    aoa.push(['الفترة', periodTxt(), 'تاريخ التقرير', today()]);
    aoa.push([]);
    var list = CR.eng ? [{ id: CR.eng, name: engName(CR.eng) }] : CR.MEM.filter(function (m) { return m.active !== false; });
    var tc = 0, te = 0, tr = 0, tb = 0;
    list.forEach(function (m) {
      var S = calc(m.id);
      if (!S.rows.length && !CR.eng) return;
      aoa.push(['المهندس', m.name]);
      aoa.push(['التاريخ', 'النوع', 'البند', 'الموقع', 'الملاحظة', 'المبلغ']);
      S.rows.forEach(function (x) {
        aoa.push([String(x.edate || x.date || '').slice(0, 10), lbl(x), x.cat || '', x.site || '', cleanNote(x.note), N(x.amt != null ? x.amt : x.amount)]);
      });
      aoa.push(['', '', '', '', 'إجمالي المستلم', S.c]);
      aoa.push(['', '', '', '', 'إجمالي المصروف', S.e]);
      aoa.push(['', '', '', '', 'إجمالي المردود', S.r]);
      if (S.f) aoa.push(['', '', '', '', 'عمولة التحويلات', S.f]);
      aoa.push(['', '', '', '', 'الإجمالي ' + balWord(S.bal), S.bal]);
      aoa.push([]);
      tc += S.c; te += S.e; tr += S.r; tb += S.bal;
    });
    if (!CR.eng && list.length > 1) {
      aoa.push(['إجمالي الفريق', '', '', '', 'استلمت', N(tc)]);
      aoa.push(['', '', '', '', 'صرفت', N(te)]);
      aoa.push(['', '', '', '', 'مردود', N(tr)]);
      aoa.push(['', '', '', '', 'الإجمالي', N(tb)]);
    }
    var nm = 'تقرير-العهد-' + (CR.eng ? engName(CR.eng).replace(/\s+/g, '-') : 'كل-الفريق') + '-' + today();
    try { if (window.W && window.W.xl) return window.W.xl(nm, aoa); } catch (e) { }
  }

  function routeOn() {
    var h = (location.hash || '').replace('#', '');
    if (h.indexOf(ROUTE) !== 0) return null;
    var rest = h.slice(ROUTE.length).replace(/^\//, '');
    return { id: rest ? decodeURIComponent(rest) : '' };
  }

  var busy = false, lastKey = '';
  function ensure() {
    var r = routeOn(); if (!r) return;
    var v = document.getElementById('view'); if (!v) return;
    var key = (location.hash || '') + '|' + CR.from + '|' + CR.to + '|' + CR.eng;
    if (CR.loaded && v.querySelector('.crwrap') && key === lastKey) return;
    if (busy) return;
    busy = true;
    (async function () {
      try {
        if (r.id && CR.eng !== r.id) CR.eng = r.id;
        if (!CR.loaded) { CR.loading = true; draw(); await load(); CR.loading = false; }
        lastKey = (location.hash || '') + '|' + CR.from + '|' + CR.to + '|' + CR.eng;
        draw();
      } catch (e) { CR.err = 'تعذر قراءة العهدة: ' + e.message; draw(); }
      finally { busy = false; }
    })();
  }

  function addNav() {
    var nav = document.getElementById('nav'); if (!nav || !nav.children.length) return;
    var a = nav.querySelector('a[data-cr]');
    if (!a) {
      a = document.createElement('a');
      a.href = '#' + ROUTE; a.setAttribute('data-cr', '1');
      a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9l4 4V20.5H6z"/><path d="M9 9h6M9 12.5h6M9 16h4"/></svg></span>تقرير العهد';
      var cust = nav.querySelector('a[href="#cust"]') || nav.querySelector('[data-cxa]');
      if (cust && cust.parentNode) cust.parentNode.insertBefore(a, cust.nextSibling);
      else nav.appendChild(a);
    }
    var on = routeOn() ? ' on' : '';
    if (on && a.className.indexOf('on') < 0) a.className = 'on';
    else if (!on && a.className.indexOf('on') > -1) a.className = '';
  }

  function wrapRender() {
    if (window.__crRenderWrap) return;
    if (typeof window.render !== 'function') return;
    window.__crRenderWrap = 1;
    var base = window.render;
    window.render = function () {
      var out = base.apply(this, arguments);
      try { if (routeOn()) setTimeout(ensure, 0); } catch (e) { }
      return out;
    };
  }

  function boot() {
    css();
    window.addEventListener('hashchange', function () { setTimeout(function () { addNav(); ensure(); }, 95); });
    setTimeout(function () { addNav(); wrapRender(); ensure(); }, 700);
    setTimeout(function () { addNav(); wrapRender(); ensure(); }, 2000);
    setInterval(function () { addNav(); wrapRender(); if (routeOn()) ensure(); }, 1200);
    document.addEventListener('DOMContentLoaded', function () { addNav(); ensure(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
