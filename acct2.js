/* طبقة تنظيم (نموذج تجريبي) — بتشتغل فوق البرنامج الحالي من غير ما تغيّر أي منطق أو بيانات */
(function () {
  var STOCK_KEYS = ["wdash", "wh", "stk", "wcnt", "wrep"];
  var STOCK_URL = "/stock-7f3a91.html";
  var GROUPS = [
    ["نظرة عامة", ["dash", "rep"]],
    ["التشغيل اليومي", ["exp", "pay", "acc", "prj", "wrk", "chq"]],
    ["البيع والشراء", ["inv", "quo", "bill", "cus", "sup", "itm"]],
    ["المخازن", ["__stock"]],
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
    navLinks().forEach(function (a) { if (STOCK_KEYS.indexOf(keyOf(a)) > -1) a.remove(); });
    var links = navLinks().filter(function (a) { return keyOf(a); });
    if (links.length < 6) return;                                   // القائمة لسه بتتحمّل
    if (nav.dataset.grp === "1" && nav.querySelector(".navgrp")) return;  // معمولة بالفعل
    var map = {}, others = [];
    navLinks().forEach(function (a) { var k = keyOf(a); if (k) map[k] = a; else others.push(a); });
    var frag = document.createDocumentFragment();
    GROUPS.forEach(function (g) {
      var items = g[1].map(function (k) { return map[k]; }).filter(Boolean);
      if (g[0] === "المخازن" && !items.length) {
        var sa = document.createElement("a");
        sa.href = STOCK_URL;
        sa.innerHTML = "<i>\uD83D\uDCE6</i>برنامج المخازن";
        items = [sa];
      }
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
  function hideStockCard() {
    var v = document.getElementById('view'); if (!v) return;
    [].slice.call(v.querySelectorAll('.card, section, div')).forEach(function (el) {
      if (el.dataset && el.dataset.hs === '1') return;
      var t = (el.textContent || '');
      if (t.indexOf('برنامج المخازن') > -1 && t.length < 220) {
        el.style.display = 'none'; el.dataset.hs = '1';
      }
    });
  }

  function stockRedirect() {
    var k = (location.hash || '').replace(/^#/, '');
    if (STOCK_KEYS.indexOf(k) > -1) location.href = STOCK_URL;
  }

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


  /* 8) مزامنة لحظية: أي مصروف جاي من عهدتي يظهر هنا فورًا */
  function cwLive() {
    if ((location.hash || '').indexOf('#cust') !== 0) return;
    var m = document.getElementById('modal'); if (m && !m.hidden) return;
    var a = document.activeElement; if (a && /^(input|textarea|select)$/i.test(a.tagName)) return;
    clearTimeout(window.__cwLiveT);
    window.__cwLiveT = setTimeout(function () {
      if (typeof cwLoad !== 'function' || typeof cwDraw !== 'function') { location.reload(); return; }
      Promise.resolve().then(function () { return cwLoad(); }).then(function () { try { cwDraw(); } catch (e) { } }).catch(function () { });
    }, 900);
  }
  function sbEnsure(cb) {
    if (window.supabase && window.supabase.createClient) return cb();
    window.__sbQ = window.__sbQ || [];
    window.__sbQ.push(cb);
    if (window.__sbLoading) return;
    window.__sbLoading = 1;
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
    s.onload = function () { window.__sbLoading = 0; var q = window.__sbQ || []; window.__sbQ = []; q.forEach(function (f) { try { f(); } catch (e) { } }); };
    s.onerror = function () { window.__sbLoading = 0; window.__sbQ = []; };
    document.head.appendChild(s);
  }
  function liveSync() {
    if (window.__liveSync) return;
    sbEnsure(liveSyncGo);
  }
  function liveSyncGo() {
    if (window.__liveSync || !window.supabase || !window.supabase.createClient) return;
    var tok = null;
    try { tok = localStorage.getItem('sky_atok'); } catch (e) {}
    if (!tok) return;
    window.__liveSync = 1;
    var sb = window.supabase.createClient(
      'https://yyqrlkuvaqlstybqlzgd.supabase.co',
      'sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40',
      { global: { headers: { Authorization: 'Bearer ' + tok } }, auth: { persistSession: false, autoRefreshToken: false } }
    );
    sb.channel('sky-acc-exp')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'acc_expenses' }, function (p) {
        var row = (p && (p.new || p.old)) || {};
        var fromCustody = String(row.note || '').indexOf('[عهدتي:') > -1;
        if (!fromCustody) return;
        var m = document.getElementById('modal');
        var busyModal = m && !m.hidden;
        var a = document.activeElement;
        var typing = a && /^(input|textarea|select)$/i.test(a.tagName);
        if (!busyModal && !typing) { location.reload(); return; }
        var bar = document.getElementById('sky-live');
        if (bar) return;
        bar = document.createElement('div'); bar.id = 'sky-live';
        bar.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:99998;display:flex;gap:10px;align-items:center;justify-content:center;padding:10px 14px;background:#0f766e;color:#fff;font:600 14px/1.4 system-ui,Tahoma,sans-serif;box-shadow:0 -4px 16px rgba(0,0,0,.25);direction:rtl';
        bar.innerHTML = '<span>وصل مصروف جديد من عهدتي</span>';
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'تحديث الآن';
        b.style.cssText = 'background:#f3bd3a;color:#1b1300;border:0;border-radius:8px;padding:8px 14px;font:700 14px system-ui,Tahoma,sans-serif;cursor:pointer';
        b.onclick = function () { location.reload(); };
        bar.appendChild(b); document.body.appendChild(bar);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custody_entries' }, function () { try { cwLive(); } catch (e) { } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custody_contracts' }, function () { try { cwLive(); } catch (e) { } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custody_site_feed' }, function () { try { cwLive(); } catch (e) { } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custody_members' }, function () { try { cwLive(); } catch (e) { } })
      .subscribe();
  }

  function render() {
    try { groupNav(); } catch (e) {}
    try { addHeaderBtn(); } catch (e) {}
    try { quickStrip(); } catch (e) {}
    try { bottomBar(); } catch (e) {}
    try { tagExpenseForm(); } catch (e) {}
    try { liveSync(); } catch (e) {}
    try { hideStockCard(); } catch (e) {}
    try { stockRedirect(); } catch (e) {}
    try { markActive(); } catch (e) {}
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(render, 120); }
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("hashchange", soon);
  var obs2 = new MutationObserver(soon);
  obs2.observe(document.documentElement, { childList: true, subtree: true });
  window.__skyAcct2Dispose = function () { try { obs2.disconnect(); } catch (e) { } };
  setTimeout(soon, 600);
})();

/* v2 design layer: page header band + data-page hook + phone row cards */
(function(){
  function apply(){
    var app=document.getElementById("app");if(!app)return;
    var k=(location.hash||"#dash").replace(/^#/,"").split("?")[0]||"dash";
    app.setAttribute("data-page",k);
    var hd=document.querySelector("main>header"),t=document.getElementById("title");
    if(hd&&t){
      var tt=hd.querySelector(".ds-tt");
      if(!tt){tt=document.createElement("div");tt.className="ds-tt";hd.insertBefore(tt,t);tt.appendChild(t);
        var c0=document.createElement("div");c0.className="ds-crumb";tt.insertBefore(c0,t);}
      var c=tt.querySelector(".ds-crumb");
      var act=document.querySelector("#nav a.on"),grp="";
      if(act){var p=act.previousElementSibling;while(p&&!grp){if(p.className&&(" "+p.className+" ").indexOf(" navgrp ")>=0)grp=(p.textContent||"").trim();p=p.previousElementSibling;}}
      var brand=document.querySelector("#side .brand");
      var line=grp||(brand?brand.textContent.trim():"");
      if(c.textContent!==line)c.textContent=line;
    }
    labelTables();
  }
  function mark(c,i,labels){
    if(labels[i])c.setAttribute("data-l",labels[i]);
    var act=c.querySelector("button,.btn,a,input,select");
    var tx=(c.textContent||"").trim();
    if(!tx&&!act){c.setAttribute("data-e","1");return;}
    c.removeAttribute("data-e");
    if(act)c.setAttribute("data-wide","1");else c.removeAttribute("data-wide");
  }
  function labelTables(){
    var v=document.getElementById("view");if(!v)return;
    [].slice.call(v.querySelectorAll("table")).forEach(function(tb){
      if(tb.closest("#ln"))return;
      var rows=[].slice.call(tb.rows);if(rows.length<2)return;
      var head=rows[0];
      if(!head.querySelector("th"))return;
      head.setAttribute("data-hd","1");
      [].slice.call(tb.rows).forEach(function(r){if(r.querySelector("th"))r.setAttribute("data-hd","1");});
      var labels=[].map.call(head.cells,function(c){return (c.textContent||"").trim();});
      var phone=window.innerWidth<=820;
      rows.slice(1).forEach(function(r){
        var st=(r.getAttribute("style")||"")+" "+(r.getAttribute("data-sd")||"");
        if(st.indexOf("line-through")>=0){
          r.setAttribute("data-void","1");
          r.setAttribute("data-void-label","\u0645\u0644\u063a\u064a");
          if(phone){
            if(r.getAttribute("data-ds")!=="1"){r.setAttribute("data-sd",r.style.textDecoration||"");r.style.textDecoration="none";r.setAttribute("data-ds","1");}
          }else if(r.getAttribute("data-ds")==="1"){
            r.style.textDecoration=r.getAttribute("data-sd")||"";r.removeAttribute("data-ds");
          }
        }else{r.removeAttribute("data-void");}
        [].map.call(r.cells,function(c,i){ mark(c,i,labels); });
      });
      tb.setAttribute("data-lb","1");
    });
  }
  function kick(){setTimeout(apply,80);}
  window.addEventListener("hashchange",kick);
  window.addEventListener("resize",function(){setTimeout(labelTables,120);});
  document.addEventListener("DOMContentLoaded",function(){
    setTimeout(apply,200);setTimeout(apply,900);setTimeout(apply,1800);
    var v=document.getElementById("view"),t=document.getElementById("title");
    if(window.MutationObserver){if(v)new MutationObserver(function(){setTimeout(labelTables,60);}).observe(v,{childList:true});if(t)new MutationObserver(kick).observe(t,{childList:true,characterData:true,subtree:true});}
  });
})();
/* v2.9: طبقة واحدة بس — فتح نافذة يقفل الدرج، وEsc يقفل النافذة الأول */
(function(){
 function ovOff(){var o=document.getElementById('ov');if(o)o.style.display='none';var s=document.getElementById('side');if(s)s.classList.remove('open')}
 function hook(){var m=document.getElementById('modal');if(!m||m.__dsH)return;m.__dsH=1;
  if(window.MutationObserver){new MutationObserver(function(){if(!m.hidden)ovOff()}).observe(m,{attributes:true,attributeFilter:['hidden']})}}
 document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'&&e.keyCode!==27)return;
  var m=document.getElementById('modal');
  if(m&&!m.hidden){e.stopPropagation();try{if(window.W&&W.close)W.close()}catch(x){};ovOff();return}
  ovOff()},true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
 setTimeout(hook,1200);setTimeout(hook,3000);
})();
/* v3 icons: بدّل الإيموجي في أشرطة التنقّل بأيقونات الستroke من الست */
(function(){
var MAP={'\uD83C\uDFE0':'home','\uD83E\uDDFE':'receipt','\uD83C\uDFD7':'building','\u2630':'menu','\uFF0B':'plus','\u2795':'plus','\uD83D\uDCDD':'docpen','\uD83D\uDCCB':'list','\uD83D\uDCCA':'chart','\uD83D\uDC77':'helmet','\u2699':'gear','\uD83D\uDCE6':'box','\uD83D\uDCB0':'money','\uD83D\uDC65':'users','\uD83D\uDCF7':'camera','\uD83D\uDCC4':'file','\uD83D\uDD0D':'search','\uD83D\uDD14':'bell','\u2705':'check','\u274C':'x','\uD83D\uDDD1':'trash','\u270F':'edit','\u2B07':'download','\u2B06':'upload','\uD83D\uDCC5':'calendar','\u23F1':'clock'};
function swap(root){
 [].forEach.call((root||document).querySelectorAll('#bnav i,#nav i,.bnav i,.ic'),function(i){
  var t=(i.textContent||'').replace(/\uFE0F/g,'').trim();if(!t)return;
  var c=MAP[t];if(!c)return;i.textContent='';i.classList.add('ds-ic',c)})}
function run(){swap(document)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setTimeout(run,700);setTimeout(run,2000);
if(window.MutationObserver){new MutationObserver(function(){run()}).observe(document.body,{childList:true,subtree:true})}
})();


;/* sidebar icon map by tab id */
(function(){var M={dash:'chart',inv:'receipt',quo:'docpen',bill:'file',wrk:'helmet',chq:'money',cus:'users',sup:'building',itm:'box',wdash:'chart',wh:'building',stk:'list',wcnt:'check',wrep:'chart',exp:'money',pay:'money',acc:'building',prj:'helmet',rep:'chart',par:'users',imp:'download',set:'gear',usr:'users'};
function fix(){var L=document.querySelectorAll('#nav a[href]');for(var k=0;k<L.length;k++){var a=L[k];var t=(a.getAttribute('href')||'').replace('#','');var i=a.querySelector('i');if(!i||!M[t])continue;var want='ds-ic '+M[t];if(i.className!==want||i.textContent){i.className=want;i.textContent='';}}}
setInterval(fix,1200);document.addEventListener('DOMContentLoaded',fix);setTimeout(fix,1500);})();

/* dsstage1nav: full icon map on span.ic + header action icons */
;(function(){
 var M={dash:'chart',rep:'chart',exp:'money',pay:'money',acc:'building',prj:'building',cli:'users',wrk:'helmet',chq:'money',inv:'receipt',quo:'docpen',bill:'file',cus:'users',sup:'building',itm:'box',par:'users',imp:'download',set:'gear'};
 var H={'/stock-7f3a91.html':'box'};
 function fix(){
  var L=document.querySelectorAll('#nav a[href]'),k,a,t,n,ic;
  for(k=0;k<L.length;k++){a=L[k];t=a.getAttribute('href')||'';
   n=t.charAt(0)==='#'?M[t.slice(1)]:H[t];if(!n)continue;
   ic=a.querySelector('.ic');
   if(!ic){ic=document.createElement('span');ic.className='ic';a.insertBefore(ic,a.firstChild);}
   if(!/ds-ic/.test(ic.className)||/�|[☀-➿�-�]/.test(ic.textContent)||ic.textContent.trim()!==''){
    ic.className='ic ds-ic '+n;ic.textContent='';}
  }
  var hb=document.querySelector('#hact button');
  if(hb&&hb.textContent.indexOf('⬇')>-1){hb.innerHTML='<span class="ds-ic download"></span>Excel';hb.classList.add('icb');}
  var pb=document.querySelector('header .btn.plus');
  if(pb&&pb.textContent.indexOf('＋')>-1){pb.innerHTML='<span class="ds-ic plus"></span>جديد';}
 }
 fix();setTimeout(fix,300);setTimeout(fix,1200);setInterval(fix,2500);
 document.addEventListener('click',function(){setTimeout(fix,400);},true);
})();

/* ds-dates: show every date as dd/mm/yyyy on screen (tables, cards, print) + drop stray emoji glyphs */
;(function(){
 var RE=/(\d{4})-(\d{2})-(\d{2})/g, EMOJI=/[\uD83C-\uDBFF][\uDC00-\uDFFF]|\u270B|\u270C|\u2600|\u26A1/g;
 function fixNode(n){
  var v=n.nodeValue;if(!v)return;
  if(v.indexOf('-')>-1){RE.lastIndex=0;if(RE.test(v)){RE.lastIndex=0;n.nodeValue=v.replace(RE,'$3/$2/$1');v=n.nodeValue;}}
  if(v&&/الخير/.test(v)&&EMOJI.test(v)){EMOJI.lastIndex=0;var nv=v.replace(EMOJI,'').replace(/\s{2,}/g,' ');if(nv!==v)n.nodeValue=nv;}
 }
 function walk(root){
  if(!root)return;
  if(root.nodeType===3){fixNode(root);return;}
  var nm=root.nodeName;
  if(nm==='INPUT'||nm==='SELECT'||nm==='TEXTAREA'||nm==='SCRIPT'||nm==='STYLE')return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[];
  while(w.nextNode())a.push(w.currentNode);
  for(var i=0;i<a.length;i++)fixNode(a[i]);
 }
 var t=null;
 function scan(){clearTimeout(t);t=setTimeout(function(){walk(document.querySelector('main')||document.body);},150);}
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,characterData:true});
 scan();
})();

/* ds-digits: Latin numerals everywhere */
;(function(){
 var MAP={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'};
 var RE=/[\u0660-\u0669\u06F0-\u06F9]/;
 function fx(n){var v=n.nodeValue;if(!v||!RE.test(v))return;n.nodeValue=v.replace(/[\u0660-\u0669\u06F0-\u06F9]/g,function(c){return MAP[c]||c});}
 function walk(root){if(!root)return;if(root.nodeType===3){fx(root);return;}
  var nm=root.nodeName;if(nm==='INPUT'||nm==='SELECT'||nm==='TEXTAREA'||nm==='SCRIPT'||nm==='STYLE')return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[];while(w.nextNode())a.push(w.currentNode);
  for(var i=0;i<a.length;i++)fx(a[i]);}
 var t=null;function scan(){clearTimeout(t);t=setTimeout(function(){walk(document.querySelector('main')||document.body);},150);}
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,characterData:true});scan();
})();

/* ds-icxjs: swap indicator emoji for the navy icon set */
;(function(){
 var M={'\uD83D\uDCB8':'money','\uD83D\uDCF7':'cam','\uD83D\uDC4C':'ok'};
 var RE=/(\uD83D\uDCB8|\uD83D\uDCF7|\uD83D\uDC4C)/g;
 function conv(txt){var out=document.createElement('span'),last=0,m;RE.lastIndex=0;
  while((m=RE.exec(txt))){var cls=M[m[1]];if(!cls)continue;
   if(m.index>last)out.appendChild(document.createTextNode(txt.slice(last,m.index)));
   var s=document.createElement('span');s.className='ds-icx '+cls;out.appendChild(s);last=m.index+m[0].length;}
  if(!last)return null;
  if(last<txt.length)out.appendChild(document.createTextNode(txt.slice(last)));
  return out;}
 function walk(root){if(!root)return;var nm=root.nodeName;
  if(nm==='INPUT'||nm==='SELECT'||nm==='TEXTAREA'||nm==='SCRIPT'||nm==='STYLE')return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[];while(w.nextNode())a.push(w.currentNode);
  for(var i=0;i<a.length;i++){var n=a[i],p=n.parentNode;if(!p||(p.classList&&p.classList.contains('ds-icx')))continue;
   RE.lastIndex=0;if(!RE.test(n.nodeValue))continue;var rep=conv(n.nodeValue);if(rep)p.replaceChild(rep,n);}}
 var t=null;function scan(){clearTimeout(t);t=setTimeout(function(){walk(document.querySelector('main')||document.body);},150);}
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,characterData:true});scan();
})();

/* ds-dwrapjs */
;(function(){
 function fd(iso){return iso&&/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4):''}
 function wrapDates(){
  var ins=document.querySelectorAll('input[type=date]');
  for(var i=0;i<ins.length;i++){var inp=ins[i];if(inp.getAttribute('data-dw'))continue;inp.setAttribute('data-dw','1');
   var w=document.createElement('span');w.className='dwrap';
   inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
   var s=document.createElement('span');s.className='dfmt';w.appendChild(s);
   (function(inp,s){function upd(){var t=fd(inp.value);s.textContent=t||'يوم/شهر/سنة';s.className='dfmt'+(t?'':' mut')}
    inp.addEventListener('input',upd);inp.addEventListener('change',upd);inp.addEventListener('blur',upd);upd();})(inp,s);}
 }
 var t=null;function scan(){clearTimeout(t);t=setTimeout(wrapDates,140);}
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
 wrapDates();
})();

/* ds-dfmt-sync : keeps the dd/mm/yyyy overlay in step even when code sets the value with no event */
;(function(){
 if(window.__dfsync)return;window.__dfsync=1;
 function fd(v){return v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4):''}
 function sync(){
  var w=document.querySelectorAll('.dwrap');
  for(var i=0;i<w.length;i++){
   var inp=w[i].querySelector('input[type=date]'),s=w[i].querySelector('.dfmt');
   if(!inp||!s)continue;
   var t=fd(inp.value),want=t||'يوم/شهر/سنة';
   if(s.textContent!==want){s.textContent=want;s.className='dfmt'+(t?'':' mut')}
  }
 }
 setInterval(sync,300);
 document.addEventListener('focusin',sync,true);
 document.addEventListener('click',sync,true);
 sync();
})();
/* ds-states */
;(function(){
 if(window.__dsStates)return;window.__dsStates=1;
 var bar=document.createElement('div');bar.id='dsBar';document.body.appendChild(bar);
 var pend=0,t0=0,tid=null;
 function done(){pend=Math.max(0,pend-1);if(pend)return;var d=Date.now()-t0;clearTimeout(tid);
  tid=setTimeout(function(){bar.classList.remove('on');t0=0},Math.max(0,280-d));}
 function toast(msg){var t=document.querySelector('.ds-toast');
  if(!t){t=document.createElement('div');t.className='ds-toast';document.body.appendChild(t);}
  t.textContent=msg;requestAnimationFrame(function(){t.classList.add('on')});
  clearTimeout(t.__h);t.__h=setTimeout(function(){t.classList.remove('on')},5200);}
 window.dsToast=toast;
 var of=window.fetch;
 if(of){window.fetch=function(){pend++;if(!t0)t0=Date.now();bar.classList.add('on');
  return of.apply(this,arguments).then(function(r){
   if(!r.ok&&r.status>=500)toast('السيرفر مش بارد دلوقتي. جرّب تحديث الصفحة بعد شوية.');
   done();return r;},function(e){toast('النت فصل أو الطلب ما وصلش. جرّب تاني.');
   done();throw e;});};}
 window.addEventListener('unhandledrejection',function(){done();});
 window.addEventListener('error',function(e){if(e&&e.message&&/fetch|network|load/i.test(e.message))toast('حصل خطأ في تحميل البيانات. جرّب تحديث الصفحة.');});
 var ICON="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 7h16v12H4z'/><path d='M4 7l2-3h12l2 3'/><path d='M9 13h6'/></svg>";
 function scan(){
  var tbs=document.querySelectorAll('table');
  for(var i=0;i<tbs.length;i++){var tb=tbs[i],b=tb.tBodies[0];if(!b)continue;
   var e=b.querySelector('.ds-empty');
   if(b.rows.length===0||(b.rows.length===1&&e)){
    if(!e&&b.rows.length===0){var tr=document.createElement('tr');tr.className='ds-empty';
     var td=document.createElement('td');
     var hd=tb.tHead&&tb.tHead.rows[0]?tb.tHead.rows[0].cells.length:1;
     td.colSpan=hd;
     td.innerHTML='<span class="ds-ei"><i style="--m:url(&quot;data:image/svg+xml;utf8,'+ICON+'&quot;)"></i></span><div>مفيش بيانات هنا لسه</div>';
     tr.appendChild(td);b.appendChild(tr);}
   } else if(e){e.remove();}
  }
 }
 var mo=new MutationObserver(function(){clearTimeout(scan.__t);scan.__t=setTimeout(scan,120);});
 mo.observe(document.body,{childList:true,subtree:true});
 setTimeout(scan,600);
})();

/* ===== إضافة سريعة: أيقونات SVG، شبكة منتظمة، وبنود على علاقة بالشاشة ===== */
(function () {
  if (window.__qaFix) return; window.__qaFix = 1;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var P = {
    doc: '<path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M10 12.5h5M10 16h5"/>',
    quote: '<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 4.5V3.2h5v1.3"/><path d="M9.5 9.5h5M9.5 13h5M9.5 16.5h3"/>',
    bill: '<path d="M6.5 3.5h11v17l-2.75-1.8L12 20.5l-2.75-1.8L6.5 20.5z"/><path d="M9.5 8.5h5M9.5 12h5"/>',
    wallet: '<rect x="3" y="6.5" width="18" height="12" rx="2.4"/><path d="M3 10.5h18"/><circle cx="17" cy="14.5" r="1.1"/>',
    cash: '<rect x="2.6" y="6.5" width="18.8" height="11" rx="2.2"/><circle cx="12" cy="12" r="2.4"/><path d="M6 12h.01M18 12h.01"/>',
    user: '<circle cx="12" cy="8.2" r="3.4"/><path d="M4.8 20c1.4-3.4 4.1-5 7.2-5s5.8 1.6 7.2 5"/>',
    truck: '<path d="M3 7h10v8.5H3z"/><path d="M13 10.2h4.2L20.5 13v2.5H13z"/><circle cx="7" cy="17.6" r="1.5"/><circle cx="17" cy="17.6" r="1.5"/>',
    building: '<path d="M4.5 20.5V9.2L12 4.2l7.5 5v11.3"/><path d="M9.5 20.5v-5.8h5v5.8"/>',
    cheque: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M6.5 14.5c1.8-3.6 3.2-3.6 4.6 0"/><path d="M14 10.5h4"/>',
    boxin: '<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M12 11.6v5.2M9.8 14.6 12 16.8l2.2-2.2"/>',
    boxout: '<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M12 16.8v-5.2M9.8 13.8 12 11.6l2.2 2.2"/>',
    swap: '<path d="M4 8.5h13.5l-3.2-3.2"/><path d="M20 15.5H6.5l3.2 3.2"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + P[k] + '</svg>'; }

  var ITEMS = [
    ['invoice', 'فاتورة مبيعات', 'doc', "W.close();W.newdoc('invoice')"],
    ['quote', 'عرض سعر / مقايسة', 'quote', "W.close();W.newdoc('quote')"],
    ['bill', 'فاتورة مورد', 'bill', "W.close();W.newdoc('bill')"],
    ['exp', 'مصروف', 'wallet', "W.close();W.exp()"],
    ['pay', 'استلام دفعة', 'cash', "W.close();W.pickinv()"],
    ['cus', 'عميل جديد', 'user', "W.close();W.con(0,'customer')"],
    ['sup', 'مورد جديد', 'truck', "W.close();W.con(0,'supplier')"],
    ['prj', 'مشروع جديد', 'building', "W.close();W.pj(0)"],
    ['chq', 'شيك', 'cheque', "W.close();W.chq()"],
    ['in', 'استلام مخزون', 'boxin', "W.close();W.op('in')"],
    ['out', 'صرف مخزون', 'boxout', "W.close();W.op('out')"],
    ['trf', 'تحويل بين مخازن', 'swap', "W.close();W.trf2()"]
  ];
  var BY = {}; ITEMS.forEach(function (i) { BY[i[0]] = i; });
  var CORE = ['invoice', 'exp', 'pay'];
  var PER = {
    dash: ['invoice', 'pay', 'exp', 'cus', 'sup', 'prj'],
    inv: ['invoice', 'quote', 'pay', 'cus'],
    quo: ['invoice', 'quote', 'pay', 'cus'],
    bill: ['bill', 'sup', 'out'],
    sup: ['bill', 'sup', 'out'],
    exp: ['exp', 'bill', 'out', 'chq'],
    itm: ['in', 'out', 'trf', 'bill'],
    cus: ['cus', 'pay', 'invoice'],
    prj: ['prj', 'invoice', 'exp'],
    pay: ['pay', 'exp'],
    acc: ['exp', 'pay', 'chq'],
    wrk: ['exp'],
    chq: ['chq', 'pay'],
    rep: [],
    set: [],
    par: [],
    imp: []
  };

  var CSS = [
    '#mbox .qg2{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px;margin-top:4px}',
    '#mbox .qb2{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:96px;width:100%;padding:10px 8px;margin:0;border:1px solid var(--b,#e3e8f1);border-radius:14px;background:var(--c,#fff);color:var(--tx,#131c36);font:inherit;font-size:13.5px;font-weight:700;line-height:1.35;text-align:center;box-shadow:0 1px 2px rgba(19,28,54,.05);transition:transform .12s,border-color .12s}',
    '#mbox .qb2:active{transform:translateY(1px)}',
    '#mbox .qb2 .qb2i{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:12px;background:rgba(34,51,95,.07);color:#22335f;flex:none}',
    '#mbox .qb2 svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block}',
    '#mbox .qb2 .qb2t{display:block;max-width:100%;overflow-wrap:anywhere}',
    '[data-t=dark] #mbox .qb2{background:#141d2f;border-color:#243049;color:#e8eef4}',
    '[data-t=dark] #mbox .qb2 .qb2i{background:rgba(169,189,228,.12);color:#a9bde4}',
    '@media(max-width:420px){#mbox .qg2{grid-template-columns:1fr 1fr;gap:8px}#mbox .qb2{height:92px;font-size:13px}}',
    'body[data-noqa="1"] .fab,body[data-noqa="1"] .btn.plus,body[data-noqa="1"] button[onclick*="W.qa"]{display:none!important}'
  ].join('\n');
  function css() {
    if (document.getElementById('qa_fix_css')) return;
    var st = document.createElement('style'); st.id = 'qa_fix_css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function open() {
    var key = (location.hash || '').replace('#', '') || 'dash';
    var ids = PER[key] || CORE;
    var list = ids.map(function (k) { return BY[k]; }).filter(Boolean);
    if (!list.length) { try { if (window.toast) toast('مفيش إضافة سريعة في الشاشة دي'); } catch (e) { } return; }
    var h = '<h3>إضافة سريعة</h3>';
    h += '<div class="qg2">' + list.map(function (it) {
      return '<button type="button" class="qb2" onclick="' + it[3] + '"><span class="qb2i">' + ic(it[2]) + '</span><span class="qb2t">' + esc(it[1]) + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="tools" style="margin-top:12px"><button class="ghost" onclick="W.close()">إغلاق</button></div>';
    var mbox = document.getElementById('mbox'); if (!mbox) return;
    mbox.innerHTML = h;
    document.getElementById('modal').hidden = false;
  }

  function toggleTriggers() {
    var k = (location.hash || '').replace('#', '') || 'dash';
    var hide = (PER[k] || CORE).length === 0;
    try {
      if (hide) document.body.setAttribute('data-noqa', '1'); else document.body.removeAttribute('data-noqa');
    } catch (e) { }
    [].slice.call(document.querySelectorAll('button,a')).forEach(function (el) {
      var oc = el.getAttribute('onclick') || '';
      if (oc.indexOf('W.qa') > -1 || el.classList.contains('fab')) el.style.display = hide ? 'none' : '';
    });
  }
  /* ---- مصروف كاش: خانة «العمولة في العهدة» (اختيارية، مش جوه إجمالي المصروف) ---- */
  var FEE_COL = "custody_fee";
  var SBX = "https://yyqrlkuvaqlstybqlzgd.supabase.co";
  var KEYX = "sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
  var pendingFee = 0, feeWarned = false, feeWrapped = false;

  function expDefaults() {
    var sel = document.getElementById('e_ac');
    if (!sel || sel.__d) return;
    sel.__d = 1;
    try {
      var A = (window.W && window.W.S && window.W.S.acc) || [];
      var cash = A.filter(function (x) { return x.kind === 'cash'; })[0];
      if (cash && [].some.call(sel.options, function (o) { return String(o.value) === String(cash.id); })) sel.value = String(cash.id);
    } catch (e) { }
  }
  function addFeeField() {
    var a = document.getElementById("e_a");
    if (!a) return;
    expDefaults();
    if (document.getElementById("e_fee")) return;
    var lab = a.parentNode;
    if (!lab || lab.tagName !== "LABEL") return;
    var w = document.createElement("label");
    w.id = "e_fee_l";
    w.innerHTML = 'العمولة في العهدة<input id="e_fee" type="number" step="any" inputmode="decimal" placeholder="0.00">';
    var h = document.createElement("small");
    h.className = "muted"; h.textContent = "بتتخصم من العهدة — مش جوه إجمالي المصروف";
    w.appendChild(h);
    lab.parentNode.insertBefore(w, lab.nextSibling);
  }

  function hookExp() {
    if (!window.W || !window.W.exp || window.W.exp.__fee) return;
    var o = window.W.exp;
    window.W.exp = function () { var r = o.apply(window.W, arguments); setTimeout(addFeeField, 0); return r; };
    window.W.exp.__fee = 1;
  }

  function feeFetch() {
    if (feeWrapped || typeof window.fetch !== "function") return;
    feeWrapped = true;
    var of = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : ((input && input.url) || "");
        var m = (init && init.method ? String(init.method) : "GET").toUpperCase();
        if (pendingFee > 0 && m === "POST" && /\/rest\/v1\/acc_expenses$/.test(url) && init && init.body) {
          var v = pendingFee; pendingFee = 0;
          var base = JSON.parse(init.body);
          var withFee = JSON.parse(JSON.stringify(base)); withFee[FEE_COL] = v;
          return of.call(window, input, Object.assign({}, init, { body: JSON.stringify(withFee) })).then(function (r) {
            if (r && r.status === 400) {
              return r.clone().text().then(function (t) {
                if (t && t.indexOf(FEE_COL) > -1) {
                  if (!feeWarned) { feeWarned = true; setTimeout(function () { try { window.toast("العمولة لسه مش متخزنة — عمودها هيتضاف قريب"); } catch (e) { } }, 2400); }
                  return of.call(window, input, Object.assign({}, init, { body: JSON.stringify(base) }));
                }
                return r;
              });
            }
            return r;
          });
        }
      } catch (e) { }
      return of.call(window, input, init);
    };
  }

  function feeInit() {
    hookExp(); feeFetch();
    if (feeInit.__on) return; feeInit.__on = 1;
    document.addEventListener("click", function (ev) {
      var t = ev.target;
      var b = t && t.closest ? t.closest("#esv") : null;
      if (!b) return;
      var f = document.getElementById("e_fee");
      pendingFee = f ? (Number(f.value) || 0) : 0;
      if (!(pendingFee > 0)) pendingFee = 0;
    }, true);
    setInterval(hookExp, 1500);
  }

  /* ================= زرار الرجوع + شاشة العهد ================= */
  var CW_CSS = [
    '.bkbtn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;padding:0;border:1px solid currentColor;border-radius:10px;background:transparent;color:inherit;opacity:.85;cursor:pointer;flex:none}',
    '.bkbtn:hover,.bkbtn:active{opacity:1}',
    '.bkbtn svg{display:block}',
    '@media(max-width:520px){.bkbtn{width:34px;height:34px;min-width:34px;border-radius:9px}header #title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}',
    '.cwwrap{display:flex;flex-direction:column;gap:12px}',
    '.cwk{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}',
    '@media(min-width:860px){.cwk{grid-template-columns:repeat(4,1fr)}}',
    '.cwk .k{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px}',
    '.cwk .k .l{font-size:11.5px;color:var(--m);margin-bottom:4px}',
    '.cwk .k .v{font-size:19px;font-weight:800;letter-spacing:-.3px;direction:ltr;text-align:right}',
    '.cwk .k.navy{background:linear-gradient(150deg,#22335f,#131c36);border-color:#22335f;color:#fff}',
    '.cwk .k.navy .l{color:#c9d4ea}',
    '.cwk .k.navy .v{color:#f9c83d}',
    '.cwl{display:grid;grid-template-columns:1fr;gap:10px}',
    '@media(min-width:1000px){.cwl{grid-template-columns:repeat(2,1fr)}}',
    '[data-t="dark"] tr.ds-void{background:#141c2b!important}',
    '[data-t="dark"] tr.ds-void td,[data-t="dark"] tr.ds-void td *{color:#9aa7bd!important}',
    '[data-t="dark"] tr.ds-void td[data-l="المبلغ"]{opacity:.75!important}',
    '.cwm{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px;cursor:pointer}',
    '.cwm .r{display:flex;align-items:center;gap:10px}',
    '.cwm .av{width:34px;height:34px;border-radius:50%;background:#e8eefb;color:#22335f;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}',
    '.cwm .nm{flex:1;min-width:0;font-size:14px;font-weight:700}',
    '.cwm .nm small{display:block;font-weight:400;font-size:11px;color:var(--m);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.cwm .am{font-size:15px;font-weight:800;direction:ltr;white-space:nowrap}',
    '.cwm .am.neg{color:var(--r)}',
    '.cwm .mini{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11px;color:var(--m);margin-top:8px;border-top:1px solid var(--b);padding-top:7px}',
    '.cwm .mini b{color:var(--t);font-weight:700;direction:ltr}',
    '.cwt{background:var(--c);border:1px solid var(--b);border-radius:12px;padding:10px 12px;margin-bottom:8px}',
    '.cwt .t1{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
    '.cwt .ty{font-size:11px;padding:2px 7px;border-radius:99px;font-weight:700}',
    '.cwt .ty.c{background:#e7f4ec;color:#1c7a4d}',
    '.cwt .ty.e{background:#fdeaea;color:#c0392b}',
    '.cwt .ty.r{background:#eef2f9;color:#3c4a68}',
    '.cwt .dt{font-size:11px;color:var(--m);margin-inline-start:auto}',
    '.cwt .am{font-size:15px;font-weight:800;direction:ltr;text-align:right;margin-top:3px}',
    '.cwt .mt{font-size:11.5px;color:var(--m);margin-top:3px;line-height:1.6}',
    '.engn{display:block;font-size:11px;color:var(--m);margin-top:3px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '@media(max-width:820px){#modal{padding-bottom:calc(88px + env(safe-area-inset-bottom,0px))!important;overflow:auto!important}}',
    '#modal .tools{position:static!important;background:transparent!important;border-top:0!important;margin-top:16px!important;padding-top:0!important;gap:10px!important}',
    '#modal .tools .btn,#modal .tools .ghost{flex:1 1 auto;min-height:44px}',
    '#modal #eerr{margin-top:10px}',
    '#modal label:has(#e_cv){margin-top:12px;margin-bottom:4px}',
    '.egl{display:grid;grid-template-columns:1fr;gap:10px}',
    '@media(min-width:1000px){.egl{grid-template-columns:repeat(2,1fr)}}',
    '.egc{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px}',
    '.egc.off{opacity:.62}',
    '.egc .r{display:flex;align-items:center;gap:10px}',
    '.egc .av{width:34px;height:34px;border-radius:50%;background:#e8eefb;color:#22335f;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}',
    '.egc .nm{flex:1;min-width:0;font-size:14px;font-weight:700}',
    '.egc .nm small{display:block;font-weight:400;font-size:11px;color:var(--m);margin-top:2px}',
    '.egc .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;border-top:1px solid var(--b);padding-top:9px}',
    '.egc .acts button{font-size:12.5px;min-height:38px;padding:0 12px}',
    '[data-t="dark"] .egc .av{background:#22304a;color:#c9d4ea}',
    '.sbbtn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;padding:0;border:1px solid currentColor;border-radius:10px;background:transparent;color:inherit;opacity:.85;cursor:pointer;flex:none}',
    '.sbbtn:hover,.sbbtn:active{opacity:1}',
    '@media(min-width:900px){.skywrap{display:block!important}#side{position:fixed!important;top:0;bottom:0;right:0;left:auto;width:262px;z-index:41;transform:translateX(0);transition:transform .22s ease;box-shadow:-8px 0 30px rgba(4,20,18,.28);display:flex;flex-direction:column;overflow:auto}body.sbc #side{transform:translateX(105%);box-shadow:none}.sbscrim{position:fixed;inset:0;background:rgba(10,20,50,.42);z-index:40;display:none}body.sbo .sbscrim{display:block}}',
    '.cwempty{background:var(--c);border:1px dashed var(--b);border-radius:14px;padding:18px;text-align:center;color:var(--m);font-size:13px}',
    '.cwbn{background:#fff6e5;border:1px solid #f3d08a;color:#8a5a00;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.7}',
    '[data-t="dark"] .cwbn{background:#2a2313;border-color:#5c4a1e;color:#f0d79a}',
    '[data-t="dark"] .cwm .av{background:#22304a;color:#c9d4ea}',
    '[data-t="dark"] .cwt .ty.c{background:#123322;color:#7fd6a4}',
    '[data-t="dark"] .cwt .ty.e{background:#3a1a1a;color:#f0a1a1}',
    '[data-t="dark"] .cwt .ty.r{background:#1e2a3d;color:#a9bcd8}'
  ].join('\n');

  function cwCss() {
    if (document.getElementById('cw_css')) return;
    var s = document.createElement('style'); s.id = 'cw_css'; s.textContent = CW_CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function goBack() {
    var m = document.getElementById('modal');
    if (m && !m.hidden) { try { if (window.W && window.W.close) window.W.close(); else m.hidden = true; } catch (e) { m.hidden = true; } return; }
    if (window.W && window.W.cp) { try { window.W.pback(); return; } catch (e) { } }
    var h = (location.hash || '').replace('#', '');
    if (h && h !== 'dash') {
      if (history.length > 1) {
        history.back();
        setTimeout(function () { if ((location.hash || '').replace('#', '') === h) location.hash = 'dash'; }, 320);
      } else location.hash = 'dash';
      return;
    }
    if (history.length > 1) history.back(); else location.href = 'sky-hq-b24579cc07.html';
  }

  function backBtn() {
    var h = document.querySelector('header'); if (!h) return;
    var b = document.getElementById('bkbtn');
    if (!b) {
      b = document.createElement('button'); b.id = 'bkbtn'; b.type = 'button'; b.className = 'ghost noprint bkbtn';
      b.title = 'رجوع'; b.setAttribute('aria-label', 'رجوع');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
      b.onclick = goBack;
    }
    var bg = document.getElementById('burger');
    if (bg && bg.parentNode === h) { if (bg.nextSibling !== b) h.insertBefore(b, bg.nextSibling); }
    else if (b.parentNode !== h) h.insertBefore(b, h.firstChild);
  }

  var CWD = { MEM: [], E: [], AGG: {}, loaded: false, err: '', src: '', open: null };
  function cwTok() { return localStorage.getItem('sky_atok') || ''; }
  async function cwRefresh() {
    var rt = localStorage.getItem('sky_art'); if (!rt) return false;
    var r = await fetch(SBX + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEYX, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: rt }) });
    if (!r.ok) return false;
    var j = await r.json();
    try { localStorage.setItem('sky_atok', j.access_token); localStorage.setItem('sky_art', j.refresh_token); } catch (e) { }
    return true;
  }
  async function cwGet(path, again) {
    var r = await fetch(SBX + path, { headers: { apikey: KEYX, Authorization: 'Bearer ' + cwTok() } });
    if (r.status === 401 && !again) { if (await cwRefresh()) return cwGet(path, 1); throw new Error('الجلسة انتهت — حدّث الصفحة'); }
    if (!r.ok) { var t = await r.text(); var msg = t; try { var j = JSON.parse(t); msg = j.message || j.hint || t; } catch (e) { } throw new Error(msg); }
    return r.json();
  }
  async function cwRpc(fn, args) {
    var r = await fetch(SBX + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEYX, Authorization: 'Bearer ' + cwTok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    if (r.status === 401) { if (await cwRefresh()) return cwRpc(fn, args); }
    if (r.status === 404) { var em = new Error('missing'); em.missing = true; throw em; }
    if (!r.ok) { var t = await r.text(); var msg = t; try { var j = JSON.parse(t); msg = j.message || t; } catch (e) { } throw new Error(msg); }
    return r.json();
  }
  function cwN(v) { return Math.round((+v || 0) * 100) / 100; }
  function cwF(v) { return cwN(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function cwD(s) { if (!s) return '—'; var p = String(s).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(s).slice(0, 10); }

  function cwAdapt(ov) {
    if (!ov) return null;
    var mem = [], ent = [], AGG = {};
    if (Array.isArray(ov)) mem = ov;
    else if (ov.members) { mem = ov.members || []; ent = ov.entries || []; }
    else if (ov.rows) { mem = ov.rows || []; ent = ov.entries || []; }
    if (!mem.length) return null;
    var M = [];
    mem.forEach(function (x) {
      var id = x.user_id || x.holder_id || x.id; if (!id) return;
      M.push({ user_id: id, full_name: x.full_name || x.name || x.username || '', email: x.email || '', username: x.username || '', role: x.role || '', active: x.active !== false });
      if (x.entries && x.entries.length) { x.entries.forEach(function (e) { var o = {}; for (var k in e) o[k] = e[k]; o.holder_id = id; ent.push(o); }); }
      else if (x.received != null || x.c != null || x.total != null || x.spent != null || x.balance != null) {
        AGG[id] = {
          c: cwN(x.received != null ? x.received : (x.c != null ? x.c : x.total)),
          e: cwN(x.spent != null ? x.spent : x.e),
          f: cwN(x.fee),
          r: cwN(x.returned != null ? x.returned : x.r),
          bal: (x.balance != null ? cwN(x.balance) : null),
          n: cwN(x.entries_count != null ? x.entries_count : (x.n != null ? x.n : x.count))
        };
      }
    });
    if (!M.length) return null;
    return { MEM: M, E: ent, AGG: AGG };
  }

  async function cwLoad() {
    CWD.err = ''; CWD.src = ''; CWD.AGG = {};
    try {
      var ov = await cwRpc('custody_overview', {});
      var a = cwAdapt(ov);
      CWD.TOT = (ov && ov.totals) ? ov.totals : null;
      if (a) { CWD.MEM = a.MEM; CWD.E = a.E; CWD.AGG = a.AGG; CWD.src = 'rpc'; CWD.loaded = true; return; }
    } catch (e) { }
    try {
      var mem = await cwGet('/rest/v1/custody_members?select=user_id,email,username,full_name,role,active&order=created_at.asc') || [];
      var ent = await cwGet('/rest/v1/custody_entries?select=id,holder_id,type,amt,edate,cat,site,note,acc_voided,ref,voided&order=edate.desc&limit=20000') || [];
      CWD.MEM = mem; CWD.E = ent; CWD.loaded = true;
      if (!mem.length) CWD.err = 'بيانات العهدة مش متاحة للقراءة من جلسة المحاسبي — محتاج صلاحية قراءة (custody_overview) من المحاسبي، وبعدها الأرقام دي هتبقى نفس أرقام شاشة الأدمن.';
    } catch (e) { CWD.err = 'تعذر قراءة العهدة: ' + e.message; }
  }

  function cwBal(id) {
    if (CWD.AGG && CWD.AGG[id]) { var a = CWD.AGG[id]; return { c: a.c, e: a.e, f: a.f || 0, r: a.r, avail: (a.bal != null ? a.bal : cwN(a.c - a.e - a.r)), n: a.n }; }
    var c = 0, e = 0, r = 0, n = 0;
    for (var i = 0; i < CWD.E.length; i++) {
      var x = CWD.E[i]; if (x.holder_id !== id) continue;
      var v = cwN(x.amt); n++;
      if (x.type === 'c') c += v; else if (x.type === 'e') e += v; else if (x.type === 'r') r += v;
    }
    return { c: c, e: e, r: r, avail: cwN(c - e - r), n: n };
  }

  function cwDetail(id) {
    var m = CWD.MEM.filter(function (x) { return x.user_id === id; })[0] || {};
    var rows = CWD.E.filter(function (x) { return x.holder_id === id; });
    var LBL = { c: 'عهدة مستلمة', e: 'مصروف', r: 'رديت فلوس' };
    var h = '<div class="card"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><b style="flex:1">حركات ' + esc(m.full_name || m.username || '') + '</b><button class="ghost" id="cwcls">إغلاق</button></div>';
    if (!rows.length) h += '<div class="cwempty">مفيش حركات مسجلة</div>';
    else {
      h += rows.slice(0, 300).map(function (x) {
        var t = x.type, cls = t === 'c' ? 'c' : t === 'e' ? 'e' : 'r';
        var meta = []; if (x.cat) meta.push(esc(x.cat)); if (x.site) meta.push(esc(x.site)); if (x.note) meta.push(esc(x.note));
        if (cwN(x.fee)) meta.push('عمولة ' + cwF(x.fee));
        return '<div class="cwt"><div class="t1"><span class="ty ' + cls + '">' + (LBL[t] || esc(t || '')) + '</span><span class="dt">' + cwD(x.edate) + '</span></div>'
          + '<div class="am">' + cwF(x.amt) + ' ج.م</div>' + (meta.length ? '<div class="mt">' + meta.join(' · ') + '</div>' : '') + '</div>';
      }).join('');
      if (rows.length > 300) h += '<div class="muted" style="font-size:11.5px">معروض أول 300 حركة من ' + rows.length + '</div>';
    }
    return h + '</div>';
  }

  function cwHtml() {
    var act = CWD.MEM.filter(function (m) { return m.active !== false; });
    var tc = 0, te = 0, tr = 0, tf = 0, tb = 0;
    act.forEach(function (m) { var b = cwBal(m.user_id); tc += b.c; te += b.e; tr += b.r; tf += (b.f || 0); tb += b.avail; });
    if (CWD.TOT) { tc = cwN(CWD.TOT.received); te = cwN(CWD.TOT.spent); tr = cwN(CWD.TOT.returned); tf = cwN(CWD.TOT.fee); tb = cwN(CWD.TOT.balance); }
    var any = (tc || te || tr);
    var h = '<div class="cwwrap"><div class="cwk">'
      + '<div class="k navy"><div class="l">إجمالي العهدة</div><div class="v">' + (any ? cwF(tc) : '—') + '</div></div>'
      + '<div class="k"><div class="l">المصروف</div><div class="v">' + (any ? cwF(te) : '—') + '</div></div>'
      + '<div class="k"><div class="l">المتاح</div><div class="v">' + (any ? cwF(tb) : '—') + '</div></div>'
      + '<div class="k"><div class="l">المردود</div><div class="v">' + (any ? cwF(tr) : '—') + '</div></div>'
      + '</div>';
    if (any && tf) h += '<div class="muted" style="font-size:11.5px">عمولة العهدة المخصومة: <b style="direction:ltr;display:inline-block">' + cwF(tf) + '</b> ج.م</div>';
    if (CWD.err) h += '<div class="cwbn">' + esc(CWD.err) + '</div>';
    if (!act.length) {
      h += '<div class="cwempty">' + (CWD.err ? 'مفيش أرقام معروضة لحد ما صلاحية القراءة تتفتح' : 'مفيش مهندسين مسجلين') + '</div>';
    } else {
      h += '<div class="cwl">';
      act.forEach(function (m) {
        var b = cwBal(m.user_id), nm = m.full_name || m.username || '—', init = String(nm).trim().charAt(0) || '؟';
        var has = b.n > 0;
        h += '<div class="cwm" data-id="' + esc(m.user_id) + '"><div class="r"><div class="av">' + esc(init) + '</div><div class="nm">' + esc(nm) + '<small>' + esc(m.username || m.email || '') + '</small></div>'
          + '<div class="am' + (b.avail < 0 ? ' neg' : '') + '">' + (has ? cwF(b.avail) + ' ج.م' : '—') + '</div></div>'
          + '<div class="mini">' + (has
            ? ('<span>مستلم <b>' + cwF(b.c) + '</b></span><span>مصروف <b>' + cwF(b.e) + '</b></span>' + (b.f ? '<span>عمولة <b>' + cwF(b.f) + '</b></span>' : '') + '<span>مردود <b>' + cwF(b.r) + '</b></span><span>حركات <b>' + b.n + '</b></span>')
            : '<span>مفيش حركات مسجلة</span>') + '</div></div>';
      });
      h += '</div>';
    }
    if (CWD.open) h += cwDetail(CWD.open);
    h += '<div class="muted" style="font-size:11.5px;line-height:1.7">' + (CWD.src === 'rpc'
      ? 'المصدر: custody_overview — نفس أرقام شاشة الأدمن.'
      : 'المصدر: نفس جداول شاشة الأدمن (custody_members / custody_entries) بجلسة المحاسبي.') + '</div></div>';
    return h;
  }

  function cwRoute() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'cust') return { on: true, id: null };
    if (h.indexOf('cust/') === 0) return { on: true, id: decodeURIComponent(h.slice(5)) || null };
    return { on: false, id: null };
  }
  function cwDraw() {
    var r = cwRoute(); if (!r.on) return;
    var v = document.getElementById('view'); if (!v) return;
    var t = document.getElementById('title'); if (t) t.textContent = 'العهد';
    CWD.open = r.id;
    v.innerHTML = cwHtml();
    [].slice.call(v.querySelectorAll('.cwm')).forEach(function (c) {
      c.onclick = function () { location.hash = 'cust/' + c.getAttribute('data-id'); };
    });
    var cl = document.getElementById('cwcls'); if (cl) cl.onclick = function () { location.hash = 'cust'; };
    if (CWD.open) { try { var dc = document.getElementById('cwcls'); var dcard = dc ? dc.closest('.card') : null; if (dcard) { var rr = dcard.getBoundingClientRect(); if (rr.top < 0 || rr.top > innerHeight - 140) window.scrollTo(0, Math.max(0, rr.top + (window.scrollY || 0) - 84)); } } catch (e) { } }
  }

  var cwGuard = false, cwLast = '';
  function cwEnsure() {
    var r = cwRoute(); if (!r.on) return;
    var v = document.getElementById('view'); if (!v) return;
    var key = (location.hash || '').replace('#', '');
    if (CWD.loaded && v.querySelector('.cwwrap') && key === cwLast) return;
    if (cwGuard) return;
    cwGuard = true;
    (async function () {
      try { if (!CWD.loaded) await cwLoad(); cwLast = key; cwDraw(); }
      catch (e) { CWD.err = 'تعذر قراءة العهدة: ' + e.message; cwDraw(); }
      finally { setTimeout(function () { cwGuard = false; }, 150); }
    })();
  }

  var mPushed = false;
  function modalWatch() {
    var m = document.getElementById('modal');
    if (!m || m.__mw) return; m.__mw = 1;
    try {
      new MutationObserver(function () {
        var open = !m.hidden;
        if (open && !mPushed) { mPushed = true; try { history.pushState({ skyModal: 1 }, ''); } catch (e) { } }
        else if (!open && mPushed) {
          mPushed = false;
          if (history.state && history.state.skyModal) { try { history.back(); } catch (e) { } }
        }
      }).observe(m, { attributes: true, attributeFilter: ['hidden'] });
    } catch (e) { }
    window.addEventListener('popstate', function () {
      if (!mPushed) return;
      mPushed = false;
      try { if (window.W && window.W.close) window.W.close(); else m.hidden = true; } catch (e) { m.hidden = true; }
    });
  }

  function cwLink() {
    var nav = document.getElementById('nav'); if (!nav || !nav.children.length) return;
    if (nav.querySelector('a[href="#cust"]')) return;
    var a = document.createElement('a'); a.href = '#cust';
    a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5h17v11h-17z"/><path d="M3.5 11.5h17"/><circle cx="16.5" cy="15.2" r="1.2"/></svg></span>العهد';
    var acc = nav.querySelector('a[href="#acc"]');
    if (acc && acc.parentNode) acc.parentNode.insertBefore(a, acc.nextSibling); else nav.appendChild(a);
  }

  function engFix() {
    if ((location.hash || '').replace('#', '') !== 'exp') return;
    var v = document.getElementById('view'); if (!v) return;
    var t = v.querySelector('table.expt'); if (!t) return;
    var rows = [].slice.call(t.querySelectorAll('tr')).filter(function (r) { return r.querySelector('td'); });
    var L = (window.W && window.W.S && window.W.S.exp) || [];
    rows.forEach(function (r, i) {
      var e = L[i]; if (!e) return;
      var cell = r.querySelector('td[data-l=""]') || r.cells[1]; if (!cell) return;
      if (cell.querySelector('.engn')) return;
      var nm = (e.engineer == null || String(e.engineer).trim() === '') ? 'الشركة' : String(e.engineer).trim();
      var s = document.createElement('span'); s.className = 'engn'; s.textContent = 'المهندس: ' + nm;
      cell.appendChild(s);
    });
  }

  function sbApply() {
    var open = document.body.classList.contains('sbo');
    var b = document.getElementById('sbbtn'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function sbSet(open) {
    document.body.classList.toggle('sbo', !!open);
    document.body.classList.toggle('sbc', !open);
    try { localStorage.setItem('sky_sb', open ? '1' : '0'); } catch (e) { }
    sbApply();
  }
  function sbInit() {
    if (sbInit.__on) return; sbInit.__on = 1;
    var st = null; try { st = localStorage.getItem('sky_sb'); } catch (e) { }
    var open = (st === '1');
    document.body.classList.toggle('sbo', open);
    document.body.classList.toggle('sbc', !open);
    var h = document.querySelector('header');
    var b = document.getElementById('sbbtn');
    if (!b && h) {
      b = document.createElement('button'); b.id = 'sbbtn'; b.type = 'button'; b.className = 'ghost noprint sbbtn';
      b.title = 'القائمة'; b.setAttribute('aria-label', 'القائمة'); b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>';
      b.onclick = function () { sbSet(!document.body.classList.contains('sbo')); };
      var bk = document.getElementById('bkbtn');
      if (bk && bk.parentNode === h) h.insertBefore(b, bk.nextSibling); else h.insertBefore(b, h.firstChild);
    }
    var mn = document.querySelector('main');
    if (mn && mn.parentElement) mn.parentElement.classList.add('skywrap');
    if (!document.getElementById('sbscrim')) {
      var sc = document.createElement('div'); sc.id = 'sbscrim'; sc.className = 'sbscrim';
      sc.onclick = function () { sbSet(false); };
      document.body.appendChild(sc);
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      if (window.innerWidth < 900) return;
      if (t.closest('#side #nav a') || t.closest('#sx')) { if (document.body.classList.contains('sbo')) sbSet(false); }
    }, true);
    sbApply();
  }

  function cwInit() {
    cwCss(); backBtn(); cwLink(); modalWatch(); sbInit();
    if (cwInit.__on) return; cwInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(cwEnsure, 90); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(function () { backBtn(); cwLink(); cwEnsure(); }, 90); });
    setTimeout(cwEnsure, 700); setTimeout(cwEnsure, 1800); setTimeout(cwEnsure, 3500);
    setTimeout(engFix, 700); setTimeout(engFix, 1800);
    if (v) { try { new MutationObserver(function () { setTimeout(engFix, 80); }).observe(v, { childList: true }); } catch (e) { } }
    setInterval(function () { backBtn(); cwLink(); sbInit(); }, 1500);
  }

  /* ================= تصدير الموقع بنفس شكل ملف محمد ================= */
  function siteNum(v) { return Math.round((+v || 0) * 100) / 100; }
  function siteDate(v) { if (!v) return null; var s = String(v).slice(0, 10); var p = s.split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }

  function siteData(name) {
    var S = (window.W && window.W.S) || {};
    var docs = S.doc || [], exps = S.exp || [], wags = S.wag || [], pays = S.pay || [], prj = S.prj || [], cons = S.con || [], wrk = S.wrk || [];
    var p = prj.filter(function (x) { return x.name === name; })[0] || {};
    function cname(id) { var c = cons.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
    var items = [];
    exps.forEach(function (e) {
      if (e.voided || e.project !== name) return;
      var nt = String(e.note || '').replace(/\[عهدتي:[^\]]*\]/g, '').replace(/^\s*من عهدتي\s*-?\s*/, '').replace(/\s+/g, ' ').trim();
      var d = (e.category ? e.category : 'مصروف') + (nt ? ' - ' + nt : '');
      items.push({ dt: e.exp_date || '', desc: d, amt: siteNum(e.amount) + siteNum(e.vat) });
    });
    wags.forEach(function (w) {
      if (w.voided || w.project !== name) return;
      var k = wrk.filter(function (x) { return x.id === w.worker_id; })[0];
      var d = 'أجر' + (k && k.name ? ' - ' + k.name : '') + (w.note ? ' - ' + w.note : '');
      items.push({ dt: w.wage_date || '', desc: d, amt: siteNum(w.amount) + siteNum(w.bonus) - siteNum(w.deduction) });
    });
    docs.forEach(function (x) {
      if (x.type !== 'bill' || x.project !== name || x.status === 'ملغاة') return;
      var d = 'فاتورة مورد' + (x.number ? ' ' + x.number : '') + (cname(x.contact_id) ? ' - ' + cname(x.contact_id) : '');
      items.push({ dt: x.doc_date || '', desc: d, amt: siteNum(x.subtotal) - siteNum(x.discount) });
    });
    items.sort(function (a, b) { return String(a.dt) < String(b.dt) ? -1 : String(a.dt) > String(b.dt) ? 1 : 0; });
    var projOf = {};
    docs.forEach(function (d) { projOf[d.id] = d.project || ''; });
    var recs = [];
    pays.forEach(function (y) {
      if (y.voided || y.direction !== 'in') return;
      var pj = y.project || projOf[y.doc_id] || '';
      if (pj !== name) return;
      recs.push({ dt: y.pay_date || '', amt: siteNum(y.amount), who: cname(y.contact_id), pm: y.method || '', note: y.note || '' });
    });
    recs.sort(function (a, b) { return String(a.dt) < String(b.dt) ? -1 : String(a.dt) > String(b.dt) ? 1 : 0; });
    var total = 0; items.forEach(function (i) { total += i.amt; });
    var mode = p.fee_mode || '', fee = 0;
    if (mode === 'pct') fee = siteNum((siteNum(p.fee_pct) / 100) * total);
    else if (mode === 'fixed') fee = siteNum(p.fee_fixed);
    var received = 0; recs.forEach(function (r) { received += r.amt; });
    return { items: items, recs: recs, total: total, fee: fee, mode: mode, received: received, left: siteNum(received - (total + fee)), prj: p };
  }

  function siteCell(v, opt) {
    opt = opt || {};
    var c = { v: (v == null ? '' : v), t: (typeof v === 'number' ? 'n' : 's') };
    if (opt.date) { c.t = 'd'; c.z = 'mm-dd-yy'; }
    if (opt.f) { c.f = opt.f; c.t = 'n'; }
    c.s = {
      font: { name: 'Calibri', sz: opt.sz || 26, bold: (opt.bold === false ? false : true) },
      alignment: { horizontal: (opt.al || 'center'), vertical: 'center', wrapText: !!opt.wrap, readingOrder: 2 }
    };
    if (!opt.nb) c.s.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
    if (opt.fill) c.s.fill = { patternType: 'solid', fgColor: opt.fill };
    return c;
  }
  var F_HEAD = { rgb: 'FFD9D9D9' };   /* theme 0 tint -0.15: الكاتب بيرمي theme=0 فبنكتب اللون نفسه */
  var F_TOT1 = { rgb: 'FF7C7C7C' };   /* theme 6 (A5A5A5) tint -0.25 */
  var F_TOT2 = { rgb: 'FFF4B183' };   /* theme 5 (ED7D31) tint +0.4 */
  var F_RED = { rgb: 'FFFF0000' };
  var F_YEL = { rgb: 'FFFFFF00' };

  function siteSheet(name, D) {
    var rows = [], r;
    rows[0] = [siteCell('                     سكاي للتشطيبات', { al: 'right', nb: true })];
    rows[1] = [siteCell('                    حسابات ' + String(name) + ' بنظام نسبه اشراف', { al: 'right' }), siteCell(''), siteCell(''), siteCell(''), siteCell(''), siteCell('')];
    rows[2] = [siteCell(''), siteCell(''), siteCell(''), siteCell(''), siteCell(''), siteCell('')];
    rows[3] = [siteCell('', { fill: F_HEAD }), siteCell('الاعمال', { wrap: true, fill: F_HEAD }), siteCell('الوحده', { fill: F_HEAD }), siteCell('الكميه', { fill: F_HEAD }), siteCell('الفئه', { fill: F_HEAD }), siteCell('الاجمالي', { fill: F_HEAD })];
    var first = 5, n = D.items.length;
    D.items.forEach(function (it, i) {
      rows[3 + i + 1] = [siteCell(i + 1), siteCell(it.desc, { wrap: true }), siteCell('ج.م'), siteCell(''), siteCell(''), siteCell(it.amt)];
    });
    var ret = 0; D.items.forEach(function (it) { if (it.amt < 0) ret += it.amt; });
    var lastItemRow = first + n - 1;
    if (ret < 0) {
      var rr0 = lastItemRow + 1;
      rows[rr0 - 1] = [siteCell(1, { fill: F_RED }), siteCell('مرتجع', { wrap: true, fill: F_RED }), siteCell('ج.م', { fill: F_RED }), siteCell('', { fill: F_RED }), siteCell('', { fill: F_RED }), siteCell(ret, { fill: F_RED })];
      lastItemRow = rr0;
    }
    var t0 = lastItemRow + 1, t1 = t0 + 1, t2 = t0 + 2, t3 = t0 + 3, t4 = t0 + 4;
    var grand = siteNum(D.total + D.fee);
    var tot = [
      { l: 'اجمالي المصاريف', f: 'SUM(F' + first + ':F' + lastItemRow + ')', v: siteNum(D.total) },
      { l: 'اتعاب الشركه علي ما تم انجازه من اعمال', v: D.fee },
      { l: 'الاجمالي شامل نسبه اتعاب الشركه على ما تم انجازه من اعمال', f: 'F' + t0 + '+F' + t1, v: grand },
      { l: 'اجمالي المبلغ الواصل للشركه', v: D.received },
      { l: 'اجمالي المبلغ المتبقي مع الشركه', f: 'F' + t3 + '-F' + t2, v: siteNum(D.received - grand) }
    ];
    var TH = [36, 33.75, 67.5, 33.75, 33.75];
    tot.forEach(function (t, k) {
      var rr = t0 + k, fl = (k % 2 === 0) ? F_TOT1 : F_TOT2;
      rows[rr - 1] = [siteCell('', { fill: fl }), siteCell(t.l, { wrap: (k === 2), sz: 28, fill: fl }), siteCell('ج.م', { fill: fl }), siteCell('', { fill: fl }), siteCell('', { fill: fl }), siteCell(t.v, { f: t.f, fill: fl })];
    });
    var ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 9.57 }, { wch: 101.14 }, { wch: 12.57 }, { wch: 12 }, { wch: 9.71 }, { wch: 23.43 }];
    ws['!rows'] = rows.map(function (_, i) { var rw = i + 1; return { hpt: (rw >= t0 && rw <= t4) ? TH[rw - t0] : 33.75 }; });
    ws['!merges'] = [{ s: { r: 1, c: 0 }, e: { r: 2, c: 5 } }];
    ws['!views'] = [{ rightToLeft: true, active: true }];
    return ws;
  }

  function sitePaysSheet(D) {
    var rows = [];
    var S12 = { sz: 12 };
    rows[0] = [siteCell('', S12), siteCell('الدفعات المتسلمه من العميل', S12), siteCell('', S12), siteCell('', S12), siteCell('', S12), siteCell('', S12)];
    rows[1] = [siteCell('', S12), siteCell('التاريخ', S12), siteCell('المبلغ', S12), siteCell('المستلم', S12), siteCell('طريقه الدفع', S12), siteCell('ملاحظات', S12)];
    var first = 3;
    D.recs.forEach(function (r, i) {
      rows[first - 1 + i] = [siteCell('', S12), siteCell(siteDate(r.dt), { date: true, sz: 12 }), siteCell(r.amt, S12), siteCell(r.who, S12), siteCell(r.pm, S12), siteCell(r.note, S12)];
    });
    var last = first + D.recs.length - 1;
    var tr = Math.max(last + 1, first);
    var payTot = 0; D.recs.forEach(function (r) { payTot += r.amt; });
    rows[tr - 1] = [siteCell('', S12), siteCell('الاجمالي', { sz: 12, fill: F_YEL }), siteCell(siteNum(payTot), { sz: 12, f: (D.recs.length ? 'SUM(C' + first + ':C' + last + ')' : null), fill: F_YEL }), siteCell('', { sz: 11, bold: false }), siteCell('', { sz: 11, bold: false }), siteCell('', { sz: 11, bold: false })];
    var ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 3 }, { wch: 15.14 }, { wch: 16 }, { wch: 15.86 }, { wch: 18.71 }, { wch: 20.29 }];
    ws['!rows'] = rows.map(function () { return { hpt: 33.75 }; });
    ws['!merges'] = [{ s: { r: 0, c: 1 }, e: { r: 0, c: 5 } }, { s: { r: tr - 1, c: 3 }, e: { r: tr - 1, c: 5 } }];
    ws['!views'] = [{ rightToLeft: true }];
    return ws;
  }

  function siteWorkbook(name) {
    var D = siteData(name);
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true, activeTab: 0 }] };
    var t1 = ('حسابات ' + String(name));
    if (t1.length > 31) t1 = String(name).slice(0, 31);
    XLSX.utils.book_append_sheet(wb, siteSheet(name, D), t1 || 'الحسابات');
    XLSX.utils.book_append_sheet(wb, sitePaysSheet(D), 'الدفعات');
    return { wb: wb, D: D };
  }

  function siteExport(name) {
    if (typeof XLSX === 'undefined') { try { window.toast('مكتبة Excel لم تُحمَّل، جرب تاني'); } catch (e) { } return; }
    var r = siteWorkbook(name);
    XLSX.writeFile(r.wb, 'sky-site-' + String(name).replace(/[\\\/:*?"<>|]/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.xlsx');
  }

  function siteHook() {
    if (!window.W || !window.W.xlsxPrj || window.W.xlsxPrj.__site) return;
    var o = window.W.xlsxPrj;
    window.W.xlsxPrj = function () {
      try { if (window.W && window.W.cp) return siteExport(window.W.cp); } catch (e) { try { window.toast('خطأ: ' + e.message); } catch (e2) { } return; }
      return o.apply(window.W, arguments);
    };
    window.W.xlsxPrj.__site = 1;
    window.W.xlSiteBuild = function (n) { return siteWorkbook(n).wb; };
  }

  /* ================= إدارة المهندسين (عهد) داخل المحاسبي ================= */
  function engOpenModal(html) {
    var mbox = document.getElementById('mbox'), m = document.getElementById('modal');
    if (!mbox || !m) return;
    mbox.innerHTML = html; m.hidden = false;
  }
  function engClose() { try { if (window.W && window.W.close) window.W.close(); else document.getElementById('modal').hidden = true; } catch (e) { } }

  async function engRpc(fn, args) {
    var r = await fetch(SBX + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEYX, Authorization: 'Bearer ' + cwTok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    if (r.status === 401) { if (await cwRefresh()) return engRpc(fn, args); }
    var t = await r.text();
    if (!r.ok) { var msg = t; try { var j = JSON.parse(t); msg = j.message || j.hint || t; } catch (e) { } throw new Error(msg); }
    return t ? JSON.parse(t) : null;
  }
  async function engReload() { CWD.loaded = false; await cwLoad(); cwDraw(); }

  function engAddForm() {
    engOpenModal('<h3>مهندس جديد</h3><div class="f">'
      + '<label>الاسم<input id="eg_n" placeholder="اسم المهندس"></label>'
      + '<label>اسم المستخدم<input id="eg_u" dir="ltr" placeholder="ahmed.hassan" autocapitalize="off" autocorrect="off"></label>'
      + '<label>كلمة المرور<input id="eg_p" type="password" dir="ltr" placeholder="8 أحرف على الأقل" autocomplete="new-password"></label>'
      + '</div><p class="err" id="eg_err"></p><div class="tools"><button class="btn" id="eg_save">إضافة المهندس</button><button class="ghost" id="eg_cancel">إلغاء</button></div>');
    document.getElementById('eg_cancel').onclick = engClose;
    document.getElementById('eg_save').onclick = async function () {
      var nm = (document.getElementById('eg_n').value || '').trim();
      var un = (document.getElementById('eg_u').value || '').trim().toLowerCase();
      var pw = document.getElementById('eg_p').value || '';
      var er = document.getElementById('eg_err');
      if (!nm) { er.textContent = 'الاسم مطلوب'; return; }
      if (!/^[a-z0-9._-]{3,40}$/.test(un)) { er.textContent = 'اسم المستخدم حروف إنجليزي وأرقام (3 على الأقل)'; return; }
      if (pw.length < 8) { er.textContent = 'كلمة المرور 8 أحرف على الأقل'; return; }
      this.disabled = true; this.textContent = 'بيتعمل...';
      try { await engRpc('custody_create_member', { p_username: un, p_name: nm, p_password: pw }); engClose(); try { window.toast('اتضاف ' + un); } catch (e) { } await engReload(); }
      catch (e) { this.disabled = false; this.textContent = 'إضافة المهندس'; er.textContent = 'مش اتعمل: ' + e.message; }
    };
  }

  function engPwForm(id, name) {
    engOpenModal('<h3>كلمة مرور ' + esc(name) + '</h3><div class="f"><label>كلمة المرور الجديدة<input id="eg_pw" type="password" dir="ltr" placeholder="8 إلى 72 حرف" autocomplete="new-password"></label></div><p class="err" id="eg_perr"></p><div class="tools"><button class="btn" id="eg_psave">تغيير</button><button class="ghost" id="eg_pcancel">إلغاء</button></div>');
    document.getElementById('eg_pcancel').onclick = engClose;
    document.getElementById('eg_psave').onclick = async function () {
      var pw = document.getElementById('eg_pw').value || '';
      var er = document.getElementById('eg_perr');
      if (pw.length < 8 || pw.length > 72) { er.textContent = 'من 8 إلى 72 حرف'; return; }
      this.disabled = true;
      try { await engRpc('custody_set_password', { p_user_id: id, p_password: pw }); engClose(); try { window.toast('اتغيرت كلمة المرور'); } catch (e) { } }
      catch (e) { this.disabled = false; er.textContent = 'مش اتغيرت: ' + e.message; }
    };
  }

  function engUserForm(id, name, cur) {
    engOpenModal('<h3>اسم مستخدم ' + esc(name) + '</h3><div class="f"><label>اسم المستخدم<input id="eg_un" dir="ltr" value="' + esc(cur) + '" autocapitalize="off" autocorrect="off"></label></div><p class="err" id="eg_uerr"></p><div class="tools"><button class="btn" id="eg_usave">حفظ</button><button class="ghost" id="eg_ucancel">إلغاء</button></div>');
    document.getElementById('eg_ucancel').onclick = engClose;
    document.getElementById('eg_usave').onclick = async function () {
      var v = (document.getElementById('eg_un').value || '').trim().toLowerCase();
      var er = document.getElementById('eg_uerr');
      if (!/^[a-z0-9._-]{3,40}$/.test(v)) { er.textContent = 'حروف إنجليزي وأرقام (3 على الأقل)'; return; }
      if (v === cur) { engClose(); return; }
      this.disabled = true;
      try { await engRpc('custody_set_username', { p_user_id: id, p_username: v }); engClose(); try { window.toast('بقى ' + v); } catch (e) { } await engReload(); }
      catch (e) { this.disabled = false; er.textContent = String(e.message || '').indexOf('taken') > -1 ? 'الاسم ده مستخدم بالفعل' : ('مش اتغير: ' + e.message); }
    };
  }

  async function engToggle(id, on, name) {
    var msg = on ? ('إيقاف دخول ' + name + '؟ بياناته هتفضل محفوظة.') : ('ترجّع دخول ' + name + '؟');
    if (!confirm(msg)) return;
    try { await engRpc('custody_set_active', { p_user_id: id, p_active: !on }); try { window.toast(on ? 'اتوقف' : 'اتفعّل'); } catch (e) { } await engReload(); }
    catch (e) { try { window.toast('فشل: ' + e.message); } catch (e2) { } }
  }

  function engHtml() {
    var list = CWD.MEM.slice().sort(function (a, b) { return (a.active === false ? 1 : 0) - (b.active === false ? 1 : 0); });
    var h = '<div class="cwwrap"><div class="tools" style="margin-bottom:0"><button class="btn" id="eg_add">+ مهندس جديد</button></div>';
    if (CWD.err) h += '<div class="cwbn">' + esc(CWD.err) + '</div>';
    if (!list.length) h += '<div class="cwempty">مفيش مهندسين مسجلين</div>';
    h += '<div class="egl">';
    list.forEach(function (m) {
      var nm = m.full_name || m.username || '—', init = String(nm).trim().charAt(0) || '؟';
      var on = m.active !== false;
      h += '<div class="egc' + (on ? '' : ' off') + '">'
        + '<div class="r"><div class="av">' + esc(init) + '</div>'
        + '<div class="nm">' + esc(nm) + '<small dir="ltr">' + esc(m.username || '') + '</small></div>'
        + '<span class="tag ' + (on ? 'g' : 'r') + '">' + (on ? 'نشط' : 'موقوف') + '</span></div>'
        + '<div class="acts">'
        + '<button class="ghost" data-un="' + esc(m.user_id) + '">اسم المستخدم</button>'
        + '<button class="ghost" data-pw="' + esc(m.user_id) + '">كلمة المرور</button>'
        + '<button class="' + (on ? 'ghost' : 'btn sec') + '" data-act="' + esc(m.user_id) + '" data-on="' + (on ? '1' : '0') + '">' + (on ? 'إيقاف' : 'تفعيل') + '</button>'
        + '</div></div>';
    });
    h += '</div></div>';
    return h;
  }

  function engDraw() {
    var h = (location.hash || '').replace('#', '');
    if (h !== 'custeng') return;
    var v = document.getElementById('view'); if (!v) return;
    var t = document.getElementById('title'); if (t) t.textContent = 'مهندسي العهد';
    v.innerHTML = engHtml();
    var add = document.getElementById('eg_add'); if (add) add.onclick = engAddForm;
    [].slice.call(v.querySelectorAll('[data-un]')).forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-un'); var m = CWD.MEM.filter(function (x) { return x.user_id === id; })[0] || {}; engUserForm(id, m.full_name || m.username || '', m.username || ''); };
    });
    [].slice.call(v.querySelectorAll('[data-pw]')).forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-pw'); var m = CWD.MEM.filter(function (x) { return x.user_id === id; })[0] || {}; engPwForm(id, m.full_name || m.username || ''); };
    });
    [].slice.call(v.querySelectorAll('[data-act]')).forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-act'); var m = CWD.MEM.filter(function (x) { return x.user_id === id; })[0] || {}; engToggle(id, b.getAttribute('data-on') === '1', m.full_name || m.username || ''); };
    });
  }

  var engGuard = false;
  function engEnsure() {
    if ((location.hash || '').replace('#', '') !== 'custeng') return;
    var v = document.getElementById('view'); if (!v) return;
    if (v.querySelector('.cwwrap')) return;
    if (engGuard) return;
    engGuard = true;
    (async function () {
      try { if (!CWD.loaded) await cwLoad(); engLast = 'custeng'; engDraw(); }
      catch (e) { CWD.err = 'تعذر قراءة المهندسين: ' + e.message; engDraw(); }
      finally { setTimeout(function () { engGuard = false; }, 150); }
    })();
  }
  var engLast = '';

  function engLink() {
    var nav = document.getElementById('nav'); if (!nav || !nav.children.length) return;
    if (nav.querySelector('a[href="#custeng"]')) return;
    var a = document.createElement('a'); a.href = '#custeng';
    a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c0-3.6 3.4-5.5 7.5-5.5s7.5 1.9 7.5 5.5"/></svg></span>مهندسي العهد';
    var cust = nav.querySelector('a[href="#cust"]');
    if (cust && cust.parentNode) cust.parentNode.insertBefore(a, cust.nextSibling); else nav.appendChild(a);
  }

  function engInit() {
    if (engInit.__on) return; engInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(engEnsure, 90); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(function () { engLink(); engEnsure(); }, 90); });
    setTimeout(engEnsure, 300); setTimeout(engEnsure, 900); setTimeout(engEnsure, 1600); setTimeout(engEnsure, 2400); setTimeout(engEnsure, 3400);
    setInterval(engLink, 1500);
  }

  /* ================= حركات العهد (استلام · مصروف · مردود) ================= */
  var MOV = { type: '', holder: '', q: '' };
  var MCATS = ['فاتورة', 'دفعة مقاول', 'عمالة', 'مشتريات بدون فاتورة', 'مصروف عام'];
  var MTYPES = { c: 'عهدة مستلمة', e: 'مصروف', r: 'رديت فلوس' };
  function movUid() {
    try {
      var t = (cwTok() || '').split('.');
      var p = JSON.parse(atob(t[1].replace(/-/g, '+').replace(/_/g, '/')));
      return p.sub || '';
    } catch (e) { return ''; }
  }
  function movFee(a) { a = +a || 0; if (!(a > 0)) return 0; var f = a <= 20000 ? a / 1000 : 20; return Math.round(f * 100) / 100; }
  function movName(id) { var m = CWD.MEM.filter(function (x) { return x.user_id === id; })[0]; return m ? (m.full_name || m.username) : '—'; }
  function movList() {
    var L = CWD.E.slice().sort(function (a, b) { return String(b.edate) < String(a.edate) ? -1 : String(b.edate) > String(a.edate) ? 1 : 0; });
    if (MOV.type) L = L.filter(function (x) { return x.type === MOV.type; });
    if (MOV.holder) L = L.filter(function (x) { return x.holder_id === MOV.holder; });
    if (MOV.q) { var q = MOV.q.toLowerCase(); L = L.filter(function (x) { return [x.cat, x.site, x.src, x.note, x.contractor].join(' ').toLowerCase().indexOf(q) > -1; }); }
    return L;
  }
  function movHtml() {
    var L = movList();
    var c = 0, e = 0, r = 0, f = 0;
    L.forEach(function (x) { var a = cwN(x.amt); if (x.type === 'c') c += a; else if (x.type === 'e') { e += a; f += cwN(x.fee); } else r += a; });
    var h = '<div class="cwwrap"><div class="tools" style="margin:0 0 4px"><button class="btn" id="mv_add">+ حركة جديدة</button></div>';
    h += '<div class="cwk" style="grid-template-columns:repeat(2,1fr)">'
      + '<div class="k navy"><div class="l">عهدة مستلمة</div><div class="v">' + (c ? cwF(c) : '—') + '</div></div>'
      + '<div class="k"><div class="l">مصروف</div><div class="v">' + (e ? cwF(e) : '—') + '</div></div>'
      + '<div class="k"><div class="l">مردود</div><div class="v">' + (r ? cwF(r) : '—') + '</div></div>'
      + '<div class="k"><div class="l">عمولة</div><div class="v">' + (f ? cwF(f) : '—') + '</div></div></div>';
    h += '<div class="tools" style="margin:0;gap:8px">'
      + '<select id="mv_t"><option value="">كل الأنواع</option>'
      + ['c', 'e', 'r'].map(function (k) { return '<option value="' + k + '"' + (MOV.type === k ? ' selected' : '') + '>' + MTYPES[k] + '</option>'; }).join('')
      + '</select><select id="mv_h"><option value="">كل المهندسين</option>'
      + CWD.MEM.map(function (m) { return '<option value="' + esc(m.user_id) + '"' + (MOV.holder === m.user_id ? ' selected' : '') + '>' + esc(m.full_name || m.username) + '</option>'; }).join('')
      + '</select><input id="mv_q" placeholder="بحث (بند · موقع · ملاحظة)" value="' + esc(MOV.q) + '"></div>';
    if (!L.length) h += '<div class="cwempty">مفيش حركات مسجلة</div>';
    else h += L.slice(0, 400).map(function (x) {
      var cls = x.type === 'c' ? 'c' : x.type === 'e' ? 'e' : 'r';
      var meta = []; if (x.cat) meta.push(esc(x.cat)); if (x.site) meta.push(esc(x.site)); if (x.src) meta.push('من/إلى: ' + esc(x.src)); if (x.note) meta.push(esc(x.note));
      if (cwN(x.fee)) meta.push('عمولة ' + cwF(x.fee));
      return '<div class="cwt"><div class="t1"><span class="ty ' + cls + '">' + MTYPES[x.type] + '</span><span class="dt">' + cwD(x.edate) + ' · ' + esc(movName(x.holder_id)) + '</span></div>'
        + '<div class="am">' + cwF(x.amt) + ' ج.م</div>' + (meta.length ? '<div class="mt">' + meta.join(' · ') + '</div>' : '') + '</div>';
    }).join('');
    if (L.length > 400) h += '<div class="muted" style="font-size:11.5px">معروض أول 400 حركة من ' + L.length + '</div>';
    h += '</div>';
    return h;
  }
  function movDraw() {
    if ((location.hash || '').replace('#', '') !== 'custmove') return;
    var v = document.getElementById('view'); if (!v) return;
    var t = document.getElementById('title'); if (t) t.textContent = 'حركات العهد';
    v.innerHTML = movHtml();
    var a = document.getElementById('mv_add'); if (a) a.onclick = movForm;
    var st = document.getElementById('mv_t'); if (st) st.onchange = function () { MOV.type = st.value; movDraw(); };
    var sh = document.getElementById('mv_h'); if (sh) sh.onchange = function () { MOV.holder = sh.value; movDraw(); };
    var q = document.getElementById('mv_q');
    if (q) q.oninput = function () { MOV.q = q.value; clearTimeout(movDraw.__t); movDraw.__t = setTimeout(movDraw, 250); };
  }
  function movForm() {
    var sites = [];
    try { sites = (window.__custSites || []); } catch (e) { }
    var opt = '<option value="">— بدون موقع —</option>' + sites.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
    engOpenModal('<h3>حركة عهد جديدة</h3><div class="f">'
      + '<label>النوع<select id="mv_ty"><option value="c">عهدة مستلمة</option><option value="e" selected>مصروف</option><option value="r">رديت فلوس</option></select></label>'
      + '<label>المهندس<select id="mv_ho">' + CWD.MEM.map(function (m) { return '<option value="' + esc(m.user_id) + '">' + esc(m.full_name || m.username) + '</option>'; }).join('') + '</select></label>'
      + '<label>المبلغ<input id="mv_am" type="number" step="any" inputmode="decimal" placeholder="0.00"></label>'
      + '<label>التاريخ<input id="mv_dt" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label>'
      + '<label>الطريقة<select id="mv_pm"><option value="cash">نقدي</option><option value="tr">إنستاباي</option></select></label>'
      + '<label>البند<select id="mv_ct">' + MCATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></label>'
      + '<label>الموقع<select id="mv_si">' + opt + '</select></label>'
      + '<div id="mv_rcvw" hidden><label>رديتها لمين<select id="mv_rcv"><option value="">— اختار المهندس اللي استلم —</option>' + CWD.MEM.filter(function (m) { return m.active !== false; }).map(function (m) { return '<option value="' + esc(m.user_id) + '">' + esc(m.full_name || m.username) + '</option>'; }).join('') + '<option value="__other__">الخزنة أو شخص تاني (اكتب الاسم)</option></select></label></div>'
      + '<label id="mv_srw">من / إلى<input id="mv_sr" placeholder="اسم الشخص أو الجهة (اختياري)"></label>'
      + '<label>ملاحظة<input id="mv_nt"></label>'
      + '</div><p class="err" id="mv_err"></p><div class="tools"><button class="btn" id="mv_save">حفظ الحركة</button><button class="ghost" id="mv_cancel">إلغاء</button></div>');
    document.getElementById('mv_cancel').onclick = engClose;
    var tyS = document.getElementById('mv_ty'), rcvS = document.getElementById('mv_rcv');
    function mvTyT() {
      var isR = tyS.value === 'r';
      var w = document.getElementById('mv_rcvw'), sw = document.getElementById('mv_srw');
      if (w) w.hidden = !isR;
      if (rcvS) rcvS.hidden = !isR;
      if (sw) sw.hidden = isR && rcvS && rcvS.value !== '__other__';
    }
    tyS.onchange = mvTyT; rcvS.onchange = mvTyT; mvTyT();
    var pm = document.getElementById('mv_pm');
    pm.onchange = function () {
      var a = document.getElementById('mv_am');
      var feeEl = document.getElementById('mv_fee');
      if (!feeEl && pm.value === 'tr') {
        var l = document.createElement('label'); l.id = 'mv_fee_l';
        l.innerHTML = 'العمولة<input id="mv_fee" type="number" step="any" inputmode="decimal" value="' + movFee(a.value) + '">';
        pm.closest('label').parentNode.insertBefore(l, pm.closest('label').nextSibling);
      } else if (feeEl) {
        if (pm.value === 'tr') feeEl.value = movFee(a.value); else { var lab = document.getElementById('mv_fee_l'); if (lab) lab.parentNode.removeChild(lab); }
      }
    };
    document.getElementById('mv_save').onclick = async function () {
      var er = document.getElementById('mv_err');
      var ty = document.getElementById('mv_ty').value;
      var ho = document.getElementById('mv_ho').value;
      var am = Number(document.getElementById('mv_am').value) || 0;
      var dt = document.getElementById('mv_dt').value;
      var sr = (document.getElementById('mv_sr').value || '').trim();
      if (!ho) { er.textContent = 'اختار المهندس'; return; }
      if (!(am > 0)) { er.textContent = 'اكتب المبلغ'; return; }
      if (!dt) { er.textContent = 'اختار التاريخ'; return; }
      var rcv = (document.getElementById('mv_rcv') || {}).value || '';
      if (ty === 'r' && rcv && rcv !== '__other__') {
        if (rcv === ho) { er.textContent = 'مينفعش ترد العهدة لنفس المهندس اللي معاه العهدة'; return; }
        var rcvm = CWD.MEM.filter(function (m) { return m.user_id === rcv && m.active !== false; })[0];
        if (!rcvm) { er.textContent = 'المهندس ده مش من الفريق النشط'; return; }
        sr = 'رد إلى ' + movName(rcv);
      } else if (ty !== 'e' && !sr) { er.textContent = ty === 'c' ? 'اكتب استلمتها من مين' : 'اكتب رديتها لمين'; return; }
      var feeEl = document.getElementById('mv_fee');
      var o = {
        holder_id: ho, created_by: movUid(), type: ty, amt: Math.round(am * 100) / 100, edate: dt,
        src: sr, pm: (ty === 'e' && document.getElementById('mv_pm').value === 'tr') ? 'tr' : 'cash',
        fee: (ty === 'e' && feeEl) ? (Number(feeEl.value) || 0) : 0,
        cat: ty === 'e' ? document.getElementById('mv_ct').value : '',
        contractor: '', site: ty === 'e' ? document.getElementById('mv_si').value : '',
        note: (document.getElementById('mv_nt').value || '').trim()
      };
      this.disabled = true; this.textContent = 'بيتحفظ...';
      try {
        if (ty === 'r' && rcv && rcv !== '__other__') {
          var pmSel = document.getElementById('mv_pm');
          var pmV = (pmSel && pmSel.value === 'tr') ? 'instapay' : 'cash';
          var trRes = await engRpcPost('/rest/v1/rpc/custody_transfer', { p_from: ho, p_to: rcv, p_amount: o.amt, p_pm: pmV, p_date: dt, p_note: o.note });
          if (trRes && Number(trRes.fee) > 0) { try { window.toast('العمولة ' + Number(trRes.fee).toFixed(2) + ' ج على المُرسِل'); } catch (e) { } }
        } else {
          await engRpcPost('/rest/v1/custody_entries', o);
        }
        window.__trfKey = ''; engClose(); try { window.toast('اتحفظت الحركة'); } catch (e) { }
        CWD.loaded = false; await cwLoad(); movDraw();
      } catch (e) { this.disabled = false; this.textContent = 'حفظ الحركة'; er.textContent = 'مش اتحفظت: ' + e.message; }
    };
  }
  async function engRpcPost(path, body) {
    var r = await fetch(SBX + path, { method: 'POST', headers: { apikey: KEYX, Authorization: 'Bearer ' + cwTok(), 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(body) });
    if (r.status === 401) { if (await cwRefresh()) return engRpcPost(path, body); }
    var t = await r.text();
    if (!r.ok) { var msg = t; try { var j = JSON.parse(t); msg = j.message || j.hint || t; } catch (e) { } throw new Error(msg); }
    return t ? JSON.parse(t) : null;
  }
  async function movSites() {
    if (window.__custSites) return;
    try { var s = await engRpc('custody_sites', {}); window.__custSites = (Array.isArray(s) ? s : []).map(function (x) { return typeof x === 'string' ? x : (x.name || x.site || ''); }).filter(Boolean); } catch (e) { window.__custSites = []; }
  }
  var movGuard = false, movLast = '';
  function movEnsure() {
    if ((location.hash || '').replace('#', '') !== 'custmove') return;
    var v = document.getElementById('view'); if (!v) return;
    if (v.querySelector('.cwwrap')) return;
    if (movGuard) return;
    movGuard = true;
    (async function () {
      try { if (!CWD.loaded) await cwLoad(); await movSites(); movLast = 'custmove'; movDraw(); }
      catch (e) { CWD.err = 'تعذر قراءة الحركات: ' + e.message; movDraw(); }
      finally { setTimeout(function () { movGuard = false; }, 150); }
    })();
  }
  function movLink() {
    var nav = document.getElementById('nav'); if (!nav || !nav.children.length) return;
    if (nav.querySelector('a[href="#custmove"]')) return;
    var a = document.createElement('a'); a.href = '#custmove';
    a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3"/><path d="M20 16H7l3 3"/></svg></span>حركات العهد';
    var eng = nav.querySelector('a[href="#custeng"]') || nav.querySelector('a[href="#cust"]');
    if (eng && eng.parentNode) eng.parentNode.insertBefore(a, eng.nextSibling); else nav.appendChild(a);
  }
  function movInit() {
    if (movInit.__on) return; movInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(movEnsure, 90); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(function () { movLink(); movEnsure(); }, 90); });
    setTimeout(movEnsure, 300); setTimeout(movEnsure, 950); setTimeout(movEnsure, 1600); setTimeout(movEnsure, 2400); setTimeout(movEnsure, 3400);
    setInterval(movLink, 1500);
  }

  function boot() {
    css(); toggleTriggers(); feeInit(); cwInit(); siteHook(); engInit(); movInit();
    if (window.W && !window.W.qa.__fixed) {
      window.W.qa = function () { open(); };
      window.W.qa.__fixed = 1;
    }
    if (window.W && window.W.pickw && !window.W.pickw.__fixed) {
      var ow = window.W.pickw;
      window.W.pickw = function () {
        var r = ow.apply(window.W, arguments);
        setTimeout(function () {
          var m = document.getElementById('mbox'); if (!m) return;
          [].slice.call(m.querySelectorAll('.qb')).forEach(function (b) {
            var sp = b.querySelector('span');
            if (sp && /[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/.test(sp.textContent)) {
              sp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block">' + P.user + '</svg>';
            }
          });
        }, 60);
        return r;
      };
      window.W.pickw.__fixed = 1;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(boot, 800);
  window.addEventListener('hashchange', function () { setTimeout(toggleTriggers, 80); });
  setInterval(toggleTriggers, 1200);
})();

/* modal height fit: keep tall dialogs fully inside the viewport */
(function () {
  if (document.getElementById('mv_modal_css')) return;
  var s = document.createElement('style');
  s.id = 'mv_modal_css';
  s.textContent = [
    '#modal{align-items:end!important}',
    '#modal>#mbox{max-height:calc(100dvh - 104px)!important}',
    '@media (min-width:821px){#modal>#mbox{max-height:calc(100dvh - 64px)!important}}'
  ].join('');
  document.head.appendChild(s);
})();
/* dialogs must sit above the sticky page header */
(function () {
  var s = document.getElementById('mv_modal_css');
  if (!s) { s = document.createElement('style'); s.id = 'mv_modal_css'; (document.head || document.documentElement).appendChild(s); }
  s.textContent += ['#modal{z-index:80!important}'].join('');
})();
/* dialogs: full-screen sheet, own scroll area, fixed action bar */
(function () {
  var s = document.getElementById('mv_modal_css');
  if (!s) { s = document.createElement('style'); s.id = 'mv_modal_css'; (document.head || document.documentElement).appendChild(s); }
  s.textContent += [
    'html body #modal{z-index:200!important;align-items:end!important;overflow:hidden!important;padding:8px 0 calc(8px + env(safe-area-inset-bottom,0px))!important}',
    'html body #modal>#mbox{max-height:calc(100dvh - 16px)!important;display:flex!important;flex-direction:column;overflow:hidden!important}',
    'html body #modal>#mbox>h3{flex:none;margin:0 0 8px}',
    'html body #modal>#mbox>.f{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}',
    'html body #modal>#mbox>.err{flex:none}',
    'html body #modal>#mbox>.tools{flex:none;position:sticky!important;bottom:0;margin:0!important;padding:10px 0 2px!important;background:var(--c,#fff);border-top:1px solid var(--b,rgba(0,0,0,.08));z-index:3}'
  ].join('');
})();
  /* ================= شاشة الفواتير ================= */
  var INV_CSS = [
    '.invwrap{display:flex;flex-direction:column;gap:12px}',
    '.invtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.invtools input{flex:1 1 160px;min-width:0}',
    '.invtools select{flex:0 0 auto}',
    '.invl{display:grid;grid-template-columns:1fr;gap:10px}',
    '@media(min-width:900px){.invl{grid-template-columns:repeat(2,1fr)}}',
    '.ivc{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px;cursor:pointer}',
    '.ivc:hover{border-color:#c3cee3}',
    '.ivr1{display:flex;align-items:center;gap:8px}',
    '.ivno{font-weight:800;font-size:14.5px;direction:ltr}',
    '.ivr1 .ivt{margin-inline-start:auto;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700}',
    '.ivt.p{background:#e7f4ec;color:#1c7a4d}',
    '.ivt.h{background:#fff6e5;color:#8a5a00}',
    '.ivt.n{background:#fdeaea;color:#c0392b}',
    '.ivt.v{background:#eef2f9;color:#3c4a68}',
    '.ivpr{font-size:13px;font-weight:700;margin-top:6px}',
    '.ivcl{font-size:11.5px;color:var(--m);margin-top:2px}',
    '.ivg{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 10px;margin-top:9px;border-top:1px solid var(--b);padding-top:8px}',
    '@media(min-width:900px){.ivg{grid-template-columns:repeat(4,1fr)}}',
    '.ivg div{display:flex;flex-direction:column;gap:2px}',
    '.ivg span{font-size:10.5px;color:var(--m)}',
    '.ivg b{font-size:13px;direction:ltr;text-align:right;font-weight:800}',
    '.ivg b.neg{color:#c0392b}',
    '.ivg b.pos{color:#1c7a4d}',
    '[data-t="dark"] .ivt.p{background:#123322;color:#7fd6a4}',
    '[data-t="dark"] .ivt.h{background:#2a2313;color:#f0d79a}',
    '[data-t="dark"] .ivt.n{background:#3a1a1a;color:#f0a1a1}',
    '[data-t="dark"] .ivt.v{background:#1e2a3d;color:#a9bcd8}',
    '@media(max-width:560px){',
    '  #ln table,#ln tbody{display:block;width:100%}',
    '  #ln tr:first-child{display:none}',
    '  #ln tr{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;border:1px solid var(--b);border-radius:12px;padding:8px 10px;margin:0 0 8px;position:relative}',
    '  #ln td{display:block;border:0!important;padding:0}',
    '  #ln td:nth-child(1){grid-column:1/-1}',
    '  #ln td:nth-child(1) input{width:100%}',
    '  #ln td:nth-child(2) input,#ln td:nth-child(3) input,#ln td:nth-child(4) input{width:100%!important}',
    '  #ln td:nth-child(5){grid-column:1/-1;text-align:left;font-weight:800;font-size:13.5px;direction:ltr}',
    '  #ln td:nth-child(6){position:absolute;top:6px;left:6px}',
    '  #ln td:nth-child(-n+4)::before{display:block;font-size:10.5px;color:var(--m);margin-bottom:2px}',
    '  #ln td:nth-child(1)::before{content:"البيان"}',
    '  #ln td:nth-child(2)::before{content:"الوحدة"}',
    '  #ln td:nth-child(3)::before{content:"الكمية"}',
    '  #ln td:nth-child(4)::before{content:"السعر"}',
    '}'
  ].join('\n');

  function invCss() {
    if (document.getElementById('inv_css')) return;
    var s = document.createElement('style'); s.id = 'inv_css'; s.textContent = INV_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function invNum(v) { return Math.round((+v || 0) * 100) / 100; }
  function invMoney(v) { return invNum(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function invDate(d) { if (!d) return '—'; var p = String(d).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(d); }
  function invEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function invS() { return (window.W && window.W.S) || {}; }
  function invPaid(id) {
    var P = invS().pay || [], t = 0;
    P.forEach(function (p) { if (p.doc_id === id && !p.voided && (p.direction || 'in') === 'in') t += invNum(p.amount); });
    return invNum(t);
  }
  function invCName(id) {
    var c = (invS().con || []).filter(function (x) { return x.id === id; })[0];
    return c ? c.name : '';
  }
  function invStatus(d, paid) {
    if (String(d.status || '') === 'ملغاة') return { t: 'ملغاة', c: 'v' };
    var tot = invNum(d.total);
    if (tot > 0 && paid >= tot - 0.005) return { t: 'مدفوعة', c: 'p' };
    if (paid > 0) return { t: 'مدفوعة جزئياً', c: 'h' };
    return { t: 'غير مدفوعة', c: 'n' };
  }
  var INQ = '', INF = '';
  function invRows() {
    var L = (invS().doc || []).filter(function (d) { return d.type === 'invoice'; });
    if (INQ) {
      var q = INQ.trim();
      L = L.filter(function (d) { return (String(d.number || '') + invCName(d.contact_id) + (d.project || '')).indexOf(q) >= 0; });
    }
    if (INF) {
      L = L.filter(function (d) { return invStatus(d, invPaid(d.id)).t === INF; });
    }
    L.sort(function (a, b) { return String(b.doc_date || '') < String(a.doc_date || '') ? -1 : String(b.doc_date || '') > String(a.doc_date || '') ? 1 : 0; });
    return L;
  }
  function invTotals(L) {
    var t = { total: 0, paid: 0, left: 0 };
    L.forEach(function (d) { var p = invPaid(d.id); t.total += invNum(d.total); t.paid += p; t.left += invNum(d.total) - p; });
    return t;
  }
  function invCard(d) {
    var paid = invPaid(d.id), left = invNum(d.total) - paid, st = invStatus(d, paid);
    var cl = invCName(d.contact_id);
    return '<div class="ivc" data-invid="' + d.id + '">' +
      '<div class="ivr1"><span class="ivno">' + invEsc(d.number) + '</span><span class="ivt ' + st.c + '">' + st.t + '</span></div>' +
      '<div class="ivpr">' + (d.project ? invEsc(d.project) : 'بدون موقع') + '</div>' +
      '<div class="ivcl">العميل: ' + (cl ? invEsc(cl) : '—') + '</div>' +
      '<div class="ivg">' +
      '<div><span>التاريخ</span><b>' + invDate(d.doc_date) + '</b></div>' +
      '<div><span>الإجمالي</span><b>' + invMoney(d.total) + '</b></div>' +
      '<div><span>المدفوع</span><b class="' + (paid > 0 ? 'pos' : '') + '">' + invMoney(paid) + '</b></div>' +
      '<div><span>المتبقي</span><b class="' + (left > 0.005 ? 'neg' : '') + '">' + invMoney(left) + '</b></div>' +
      '</div></div>';
  }
  function invDraw() {
    var v = document.getElementById('view'); if (!v) return;
    var L = invRows(), T = invTotals(L);
    var h = '<div class="invwrap">' +
      '<div class="cwk">' +
      '<div class="k navy"><div class="l">إجمالي الفواتير</div><div class="v">' + invMoney(T.total) + '</div></div>' +
      '<div class="k"><div class="l">المحصّل</div><div class="v">' + invMoney(T.paid) + '</div></div>' +
      '<div class="k"><div class="l">المتبقي</div><div class="v">' + invMoney(T.left) + '</div></div>' +
      '<div class="k"><div class="l">عدد الفواتير</div><div class="v">' + L.length + '</div></div>' +
      '</div>' +
      '<div class="invtools">' +
      '<input id="invq" placeholder="بحث بالرقم أو العميل أو الموقع" value="' + invEsc(INQ) + '">' +
      '<select id="invf">' +
      ['', 'غير مدفوعة', 'مدفوعة جزئياً', 'مدفوعة', 'ملغاة'].map(function (x) {
        return '<option value="' + x + '"' + (x === INF ? ' selected' : '') + '>' + (x || 'كل الحالات') + '</option>';
      }).join('') +
      '</select>' +
      '<button class="ghost" id="invxl">Excel</button>' +
      '<button class="btn" id="invnew">+ فاتورة جديدة</button>' +
      '</div>' +
      '<div class="invl">' + (L.length ? L.map(invCard).join('') : '<div class="cwempty">لا توجد فواتير</div>') + '</div>' +
      '</div>';
    v.innerHTML = h;
    v.dataset.inv = invSig();
    var qi = document.getElementById('invq');
    if (qi) qi.oninput = function () { INQ = this.value; invDraw(); var f = document.getElementById('invq'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } };
    var fs = document.getElementById('invf');
    if (fs) fs.onchange = function () { INF = this.value; invDraw(); };
    var xb = document.getElementById('invxl');
    if (xb) xb.onclick = invExport;
    var nb = document.getElementById('invnew');
    if (nb) nb.onclick = function () { if (window.W && window.W.newdoc) window.W.newdoc('invoice'); };
    [].slice.call(v.querySelectorAll('.ivc')).forEach(function (c) {
      c.onclick = function () { var id = +c.getAttribute('data-invid'); if (window.W && window.W.doc) window.W.doc(id); };
    });
  }
  function invSig() { return [INQ, INF, (invS().doc || []).length, (invS().pay || []).length].join('|'); }
  function invEnsure() {
    if ((location.hash || '').replace('#', '') !== 'inv') return;
    invCss();
    var v = document.getElementById('view'); if (!v) return;
    if (!v.querySelector('.invwrap')) { invDraw(); return; }
    if (v.dataset.inv === invSig()) return;
    invDraw();
  }
  function invExport() {
    if (typeof XLSX === 'undefined') { try { window.toast('مكتبة Excel لم تُحمَّل، جرب تاني'); } catch (e) { } return; }
    var L = invRows();
    var head = ['الرقم', 'التاريخ', 'العميل', 'الموقع', 'الاجمالي', 'المدفوع', 'المتبقي', 'الحالة'];
    var aoa = [head];
    L.forEach(function (d) {
      var paid = invPaid(d.id), st = invStatus(d, paid);
      aoa.push([d.number || '', invDate(d.doc_date), invCName(d.contact_id), d.project || '', invNum(d.total), paid, invNum(d.total) - paid, st.t]);
    });
    var T = invTotals(L);
    aoa.push(['', '', '', 'الإجمالي', T.total, T.paid, T.left, '']);
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var last = aoa.length;
    for (var c = 0; c < head.length; c++) {
      var hc = ws[XLSX.utils.encode_cell({ r: 0, c: c })];
      if (hc) hc.s = { font: { bold: true, sz: 12, color: { rgb: 'FFFFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FF22335F' } }, alignment: { horizontal: 'center', vertical: 'center', readingOrder: 2 } };
      var tc = ws[XLSX.utils.encode_cell({ r: last - 1, c: c })];
      if (tc) tc.s = { font: { bold: true, sz: 12 }, fill: { patternType: 'solid', fgColor: { rgb: 'FFF9C83D' } }, alignment: { horizontal: 'center', readingOrder: 2 } };
    }
    ws['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 22 }, { wch: 28 }, { wch: 13 }, { wch: 13 }, { wch: 13 }, { wch: 15 }];
    ws['!views'] = [{ rightToLeft: true }];
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true, activeTab: 0 }] };
    XLSX.utils.book_append_sheet(wb, ws, 'الفواتير');
    XLSX.writeFile(wb, 'sky-invoices-' + new Date().toISOString().slice(0, 10) + '.xlsx');
  }
  function invHook() {
    if (!window.W || !window.W.dl || window.W.dl.__inv) return;
    var o = window.W.dl;
    window.W.dl = function (t) { if (t === 'invoice') return invExport(); return o.apply(window.W, arguments); };
    window.W.dl.__inv = 1;
    if (window.W.exportView && !window.W.exportView.__inv) {
      var ov = window.W.exportView;
      window.W.exportView = function () { if ((location.hash || '').replace('#', '') === 'inv') return invExport(); return ov.apply(window.W, arguments); };
      window.W.exportView.__inv = 1;
    }
    window.W.xlInvExport = invExport;
    window.W.xlInvBuild = function () { return invRows(); };
  }
  function invInit() {
    invCss(); invHook(); invEnsure();
    if (invInit.__on) return; invInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(invEnsure, 60); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(invEnsure, 60); });
    setTimeout(invEnsure, 500); setTimeout(invEnsure, 1500); setTimeout(invEnsure, 3000);
    setInterval(invEnsure, 2000);
  }

  /* تشغيل */
  (function () {
    function go() { try { invInit(); } catch (e) { } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 400); });
    else setTimeout(go, 400);
    setTimeout(go, 1200);
  })();
/* dialogs: only the fields area flexes; other blocks keep their natural height */
(function () {
  var s = document.getElementById('mv_modal_css');
  if (!s) { s = document.createElement('style'); s.id = 'mv_modal_css'; (document.head || document.documentElement).appendChild(s); }
  s.textContent += [
    'html body #modal>#mbox>*{flex:none 0 auto!important}',
    'html body #modal>#mbox>.f{flex:1 1 auto!important;min-height:0}'
  ].join('');
})();
  /* ================= شاشة الفواتير ================= */
  var INV_CSS = [
    '.invwrap{display:flex;flex-direction:column;gap:12px}',
    '.invtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.invtools input{flex:1 1 160px;min-width:0}',
    '.invtools select{flex:0 0 auto}',
    '.invl{display:grid;grid-template-columns:1fr;gap:10px}',
    '@media(min-width:900px){.invl{grid-template-columns:repeat(2,1fr)}}',
    '.ivc{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px;cursor:pointer}',
    '.ivc:hover{border-color:#c3cee3}',
    '.ivr1{display:flex;align-items:center;gap:8px}',
    '.ivno{font-weight:800;font-size:14.5px;direction:ltr}',
    '.ivr1 .ivt{margin-inline-start:auto;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700}',
    '.ivt.p{background:#e7f4ec;color:#1c7a4d}',
    '.ivt.h{background:#fff6e5;color:#8a5a00}',
    '.ivt.n{background:#fdeaea;color:#c0392b}',
    '.ivt.v{background:#eef2f9;color:#3c4a68}',
    '.ivpr{font-size:13px;font-weight:700;margin-top:6px}',
    '.ivcl{font-size:11.5px;color:var(--m);margin-top:2px}',
    '.ivg{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 10px;margin-top:9px;border-top:1px solid var(--b);padding-top:8px}',
    '@media(min-width:900px){.ivg{grid-template-columns:repeat(4,1fr)}}',
    '.ivg div{display:flex;flex-direction:column;gap:2px}',
    '.ivg span{font-size:10.5px;color:var(--m)}',
    '.ivg b{font-size:13px;direction:ltr;text-align:right;font-weight:800}',
    '.ivg b.neg{color:#c0392b}',
    '.ivg b.pos{color:#1c7a4d}',
    '[data-t="dark"] .ivt.p{background:#123322;color:#7fd6a4}',
    '[data-t="dark"] .ivt.h{background:#2a2313;color:#f0d79a}',
    '[data-t="dark"] .ivt.n{background:#3a1a1a;color:#f0a1a1}',
    '[data-t="dark"] .ivt.v{background:#1e2a3d;color:#a9bcd8}',
    '@media(max-width:560px){',
    '  #ln table,#ln tbody{display:block;width:100%}',
    '  #ln tr:first-child{display:none}',
    '  #ln tr{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;border:1px solid var(--b);border-radius:12px;padding:8px 10px;margin:0 0 8px;position:relative}',
    '  #ln td{display:block;border:0!important;padding:0}',
    '  #ln td:nth-child(1){grid-column:1/-1}',
    '  #ln td:nth-child(1) input{width:100%}',
    '  #ln td:nth-child(2) input,#ln td:nth-child(3) input,#ln td:nth-child(4) input{width:100%!important}',
    '  #ln td:nth-child(5){grid-column:1/2;text-align:left;font-weight:800;font-size:13.5px;direction:ltr}',
    '  #ln td:nth-child(6){grid-column:2/3;justify-self:end;align-self:center}',
    '  #ln td:nth-child(-n+4)::before{display:block;font-size:10.5px;color:var(--m);margin-bottom:2px}',
    '  #ln td:nth-child(1)::before{content:"البيان"}',
    '  #ln td:nth-child(2)::before{content:"الوحدة"}',
    '  #ln td:nth-child(3)::before{content:"الكمية"}',
    '  #ln td:nth-child(4)::before{content:"السعر"}',
    '  #ln{overflow:visible!important}',
    '  #ln + button{margin-top:10px!important}',
    '  #ln + button + select{margin-top:6px}',
    '}'
  ].join('\n');

  function invCss() {
    if (document.getElementById('inv_css')) return;
    var s = document.createElement('style'); s.id = 'inv_css'; s.textContent = INV_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function invNum(v) { return Math.round((+v || 0) * 100) / 100; }
  function invMoney(v) { return invNum(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function invDate(d) { if (!d) return '—'; var p = String(d).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(d); }
  function invEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function invS() { return (window.W && window.W.S) || {}; }
  function invPaid(id) {
    var P = invS().pay || [], t = 0;
    P.forEach(function (p) { if (p.doc_id === id && !p.voided && (p.direction || 'in') === 'in') t += invNum(p.amount); });
    return invNum(t);
  }
  function invCName(id) {
    var c = (invS().con || []).filter(function (x) { return x.id === id; })[0];
    return c ? c.name : '';
  }
  function invStatus(d, paid) {
    if (String(d.status || '') === 'ملغاة') return { t: 'ملغاة', c: 'v' };
    var tot = invNum(d.total);
    if (tot > 0 && paid >= tot - 0.005) return { t: 'مدفوعة', c: 'p' };
    if (paid > 0) return { t: 'مدفوعة جزئياً', c: 'h' };
    return { t: 'غير مدفوعة', c: 'n' };
  }
  var INQ = '', INF = '';
  function invRows() {
    var L = (invS().doc || []).filter(function (d) { return d.type === 'invoice'; });
    if (INQ) {
      var q = INQ.trim();
      L = L.filter(function (d) { return (String(d.number || '') + invCName(d.contact_id) + (d.project || '')).indexOf(q) >= 0; });
    }
    if (INF) {
      L = L.filter(function (d) { return invStatus(d, invPaid(d.id)).t === INF; });
    }
    L.sort(function (a, b) { return String(b.doc_date || '') < String(a.doc_date || '') ? -1 : String(b.doc_date || '') > String(a.doc_date || '') ? 1 : 0; });
    return L;
  }
  function invTotals(L) {
    var t = { total: 0, paid: 0, left: 0 };
    L.forEach(function (d) { var p = invPaid(d.id); t.total += invNum(d.total); t.paid += p; t.left += invNum(d.total) - p; });
    return t;
  }
  function invCard(d) {
    var paid = invPaid(d.id), left = invNum(d.total) - paid, st = invStatus(d, paid);
    var cl = invCName(d.contact_id);
    return '<div class="ivc" data-invid="' + d.id + '">' +
      '<div class="ivr1"><span class="ivno">' + invEsc(d.number) + '</span><span class="ivt ' + st.c + '">' + st.t + '</span></div>' +
      '<div class="ivpr">' + (d.project ? invEsc(d.project) : 'بدون موقع') + '</div>' +
      '<div class="ivcl">العميل: ' + (cl ? invEsc(cl) : '—') + '</div>' +
      '<div class="ivg">' +
      '<div><span>التاريخ</span><b>' + invDate(d.doc_date) + '</b></div>' +
      '<div><span>الإجمالي</span><b>' + invMoney(d.total) + '</b></div>' +
      '<div><span>المدفوع</span><b class="' + (paid > 0 ? 'pos' : '') + '">' + invMoney(paid) + '</b></div>' +
      '<div><span>المتبقي</span><b class="' + (left > 0.005 ? 'neg' : '') + '">' + invMoney(left) + '</b></div>' +
      '</div></div>';
  }
  function invDraw() {
    var v = document.getElementById('view'); if (!v) return;
    var L = invRows(), T = invTotals(L);
    var h = '<div class="invwrap">' +
      '<div class="cwk">' +
      '<div class="k navy"><div class="l">إجمالي الفواتير</div><div class="v">' + invMoney(T.total) + '</div></div>' +
      '<div class="k"><div class="l">المحصّل</div><div class="v">' + invMoney(T.paid) + '</div></div>' +
      '<div class="k"><div class="l">المتبقي</div><div class="v">' + invMoney(T.left) + '</div></div>' +
      '<div class="k"><div class="l">عدد الفواتير</div><div class="v">' + L.length + '</div></div>' +
      '</div>' +
      '<div class="invtools">' +
      '<input id="invq" placeholder="بحث بالرقم أو العميل أو الموقع" value="' + invEsc(INQ) + '">' +
      '<select id="invf">' +
      ['', 'غير مدفوعة', 'مدفوعة جزئياً', 'مدفوعة', 'ملغاة'].map(function (x) {
        return '<option value="' + x + '"' + (x === INF ? ' selected' : '') + '>' + (x || 'كل الحالات') + '</option>';
      }).join('') +
      '</select>' +
      '<button class="ghost" id="invxl">Excel</button>' +
      '<button class="btn" id="invnew">+ فاتورة جديدة</button>' +
      '</div>' +
      '<div class="invl">' + (L.length ? L.map(invCard).join('') : '<div class="cwempty">لا توجد فواتير</div>') + '</div>' +
      '</div>';
    v.innerHTML = h;
    v.dataset.inv = invSig();
    var qi = document.getElementById('invq');
    if (qi) qi.oninput = function () { INQ = this.value; invDraw(); var f = document.getElementById('invq'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } };
    var fs = document.getElementById('invf');
    if (fs) fs.onchange = function () { INF = this.value; invDraw(); };
    var xb = document.getElementById('invxl');
    if (xb) xb.onclick = invExport;
    var nb = document.getElementById('invnew');
    if (nb) nb.onclick = function () { if (window.W && window.W.newdoc) window.W.newdoc('invoice'); };
    [].slice.call(v.querySelectorAll('.ivc')).forEach(function (c) {
      c.onclick = function () { var id = +c.getAttribute('data-invid'); if (window.W && window.W.doc) window.W.doc(id); };
    });
  }
  function invSig() { return [INQ, INF, (invS().doc || []).length, (invS().pay || []).length].join('|'); }
  function invEnsure() {
    if ((location.hash || '').replace('#', '') !== 'inv') return;
    invCss();
    var v = document.getElementById('view'); if (!v) return;
    if (!v.querySelector('.invwrap')) { invDraw(); return; }
    if (v.dataset.inv === invSig()) return;
    invDraw();
  }
  function invExport() {
    if (typeof XLSX === 'undefined') { try { window.toast('مكتبة Excel لم تُحمَّل، جرب تاني'); } catch (e) { } return; }
    var L = invRows();
    var head = ['الرقم', 'التاريخ', 'العميل', 'الموقع', 'الاجمالي', 'المدفوع', 'المتبقي', 'الحالة'];
    var aoa = [head];
    L.forEach(function (d) {
      var paid = invPaid(d.id), st = invStatus(d, paid);
      aoa.push([d.number || '', invDate(d.doc_date), invCName(d.contact_id), d.project || '', invNum(d.total), paid, invNum(d.total) - paid, st.t]);
    });
    var T = invTotals(L);
    aoa.push(['', '', '', 'الإجمالي', T.total, T.paid, T.left, '']);
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var last = aoa.length;
    for (var c = 0; c < head.length; c++) {
      var hc = ws[XLSX.utils.encode_cell({ r: 0, c: c })];
      if (hc) hc.s = { font: { bold: true, sz: 12, color: { rgb: 'FFFFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FF22335F' } }, alignment: { horizontal: 'center', vertical: 'center', readingOrder: 2 } };
      var tc = ws[XLSX.utils.encode_cell({ r: last - 1, c: c })];
      if (tc) tc.s = { font: { bold: true, sz: 12 }, fill: { patternType: 'solid', fgColor: { rgb: 'FFF9C83D' } }, alignment: { horizontal: 'center', readingOrder: 2 } };
    }
    ws['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 24 }, { wch: 46 }, { wch: 13 }, { wch: 13 }, { wch: 13 }, { wch: 16 }];
    Object.keys(ws).forEach(function (k) {
      if (k.charAt(0) === '!') return;
      var cell = ws[k];
      cell.s = cell.s || {};
      cell.s.alignment = { horizontal: (cell.s.alignment && cell.s.alignment.horizontal) || 'center', vertical: 'center', wrapText: true, readingOrder: 2 };
    });
    ws['!views'] = [{ rightToLeft: true }];
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true, activeTab: 0 }] };
    XLSX.utils.book_append_sheet(wb, ws, 'الفواتير');
    XLSX.writeFile(wb, 'sky-invoices-' + new Date().toISOString().slice(0, 10) + '.xlsx');
  }
  function invHook() {
    if (!window.W || !window.W.dl || window.W.dl.__inv) return;
    var o = window.W.dl;
    window.W.dl = function (t) { if (t === 'invoice') return invExport(); return o.apply(window.W, arguments); };
    window.W.dl.__inv = 1;
    if (window.W.exportView && !window.W.exportView.__inv) {
      var ov = window.W.exportView;
      window.W.exportView = function () { if ((location.hash || '').replace('#', '') === 'inv') return invExport(); return ov.apply(window.W, arguments); };
      window.W.exportView.__inv = 1;
    }
    window.W.xlInvExport = invExport;
    window.W.xlInvBuild = function () { return invRows(); };
  }
  function invInit() {
    invCss(); invHook(); invEnsure();
    if (invInit.__on) return; invInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(invEnsure, 60); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(invEnsure, 60); });
    setTimeout(invEnsure, 500); setTimeout(invEnsure, 1500); setTimeout(invEnsure, 3000);
    setInterval(invEnsure, 2000);
  }

  /* تشغيل */
  (function () {
    function go() { try { invInit(); } catch (e) { } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 400); });
    else setTimeout(go, 400);
    setTimeout(go, 1200);
  })();
  /* ================= شاشة المصروفات ================= */
  var EXP_CSS = [
    '.expwrap{display:flex;flex-direction:column;gap:12px}',
    '.exptools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.exptools input{flex:1 1 150px;min-width:0}',
    '.exptools select{flex:0 0 auto;max-width:46%}',
    '.expl{display:grid;grid-template-columns:1fr;gap:10px}',
    '@media(min-width:900px){.expl{grid-template-columns:repeat(2,1fr)}}',
    '.exc{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:11px 13px}',
    '.exc.void{opacity:.62}',
    '.exr1{display:flex;align-items:baseline;gap:8px}',
    '.exdt{font-size:11.5px;color:var(--m);direction:ltr}',
    '.exam{margin-inline-start:auto;font-size:15px;font-weight:800;direction:ltr;white-space:nowrap}',
    '.excat{font-size:13.5px;font-weight:700;margin-top:4px}',
    '.exprj{font-size:11.5px;color:var(--m);margin-top:2px}',
    '.exmeta{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--m);margin-top:6px}',
    '.exnote{font-size:11.5px;color:var(--m);margin-top:6px;line-height:1.6;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
    '.exact{display:flex;align-items:center;gap:8px;margin-top:9px;border-top:1px solid var(--b);padding-top:8px}',
    '.exact label{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--m);cursor:pointer}',
    '.exact .ghost{padding:4px 9px;font-size:11px;border-radius:9px}',
    '.exact .sp{margin-inline-start:auto}',
    '.extag{font-size:10.5px;padding:2px 8px;border-radius:99px;font-weight:700;background:#eef2f9;color:#3c4a68}',
    '.extag.v{background:#fdeaea;color:#c0392b}',
    '.extag.f{background:#fff6e5;color:#8a5a00}',
    '.cwk .k .s{font-size:10.5px;color:var(--m);margin-top:2px}',
    '.cwk .k.navy .s{color:#c9d4ea}',
    '[data-t="dark"] .extag{background:#1e2a3d;color:#a9bcd8}',
    '[data-t="dark"] .extag.v{background:#3a1a1a;color:#f0a1a1}',
    '[data-t="dark"] .extag.f{background:#2a2313;color:#f0d79a}'
  ].join('\n');
  function expCss() {
    if (document.getElementById('exp_css')) return;
    var s = document.createElement('style'); s.id = 'exp_css'; s.textContent = EXP_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function expNum(v) { return Math.round((+v || 0) * 100) / 100; }
  function expMoney(v) { return expNum(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function expDate(d) { if (!d) return '—'; var p = String(d).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(d); }
  function expEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function expS() { return (window.W && window.W.S) || {}; }
  function expAccName(id) { var a = (expS().acc || []).filter(function (x) { return x.id === id; })[0]; return a ? a.name : ''; }
  function expCName(id) { var c = (expS().con || []).filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
  function expTotal(e) { return expNum(e.amount) + expNum(e.vat); }
  function expNote(e) {
    return String(e.note || '').replace(/\[عهدتي:[^\]]*\]/g, '').replace(/^\s*من عهدتي\s*-?\s*/, '').replace(/\s*[-–]\s*$/, '').trim();
  }
  var EXQ = '', EXPJ = '', EXC = '';
  function expRows() {
    var L = (expS().exp || []).slice();
    if (EXQ) {
      var q = EXQ.trim();
      L = L.filter(function (e) {
        return (String(e.category || '') + String(e.project || '') + String(e.note || '') + String(e.engineer || '') + expCName(e.contact_id)).indexOf(q) >= 0;
      });
    }
    if (EXPJ) L = L.filter(function (e) { return (e.project || '') === EXPJ; });
    if (EXC) L = L.filter(function (e) { return (e.category || '') === EXC; });
    L.sort(function (a, b) {
      var va = a.voided ? 1 : 0, vb = b.voided ? 1 : 0;
      if (va !== vb) return va - vb;
      return String(b.exp_date || '') < String(a.exp_date || '') ? -1 : String(b.exp_date || '') > String(a.exp_date || '') ? 1 : (b.id - a.id);
    });
    return L;
  }
  function expOpts(field) {
    var seen = {}, out = [];
    (expS().exp || []).forEach(function (e) { var v = e[field]; if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
    out.sort();
    return out;
  }
  function expKpis(L) {
    var live = L.filter(function (e) { return !e.voided; });
    var m = new Date().toISOString().slice(0, 7);
    var tot = 0, month = 0;
    live.forEach(function (e) { var t = expTotal(e); tot += t; if (String(e.exp_date || '').slice(0, 7) === m) month += t; });
    return { total: expNum(tot), month: expNum(month), count: L.length, live: live.length, voided: L.length - live.length };
  }
  function expCard(e) {
    var t = expTotal(e), eng = e.engineer ? String(e.engineer).trim() : '';
    var tags = '';
    if (e.voided) tags += '<span class="extag v">ملغاة</span>';
    if (e.is_custody_fee) tags += '<span class="extag f">عمولة عهدة</span>';
    return '<div class="exc' + (e.voided ? ' void' : '') + '" data-expid="' + e.id + '">' +
      '<div class="exr1"><span class="exdt">' + expDate(e.exp_date) + '</span>' + tags + '<span class="exam">' + expMoney(t) + ' ج.م</span></div>' +
      '<div class="excat">' + expEsc(e.category || 'مصروف') + '</div>' +
      '<div class="exprj">' + (e.project ? expEsc(e.project) : 'بدون موقع') + '</div>' +
      '<div class="exmeta">' +
      (expCName(e.contact_id) ? '<span>المورد: ' + expEsc(expCName(e.contact_id)) + '</span>' : '') +
      (eng ? '<span>المهندس: ' + expEsc(eng) + '</span>' : '') +
      (expAccName(e.account_id) ? '<span>الحساب: ' + expEsc(expAccName(e.account_id)) + '</span>' : '') +
      (expNum(e.vat) ? '<span>ضريبة: ' + expMoney(e.vat) + '</span>' : '') +
      '</div>' +
      (expNote(e) ? '<div class="exnote">' + expEsc(expNote(e)) + '</div>' : '') +
      '<div class="exact">' +
      (e.voided ? '' : '<label><input type="checkbox" data-cvis="' + e.id + '"' + (e.client_visible ? ' checked' : '') + '> يظهر للعميل</label>') +
      (e.inv_path ? '<button class="ghost" data-photo="' + expEsc(e.inv_path) + '">فاتورة</button>' : '') +
      (e.voided ? '<span class="sp extag v">' + expEsc(e.void_reason || 'ملغاة') + '</span>' : '<button class="ghost sp" data-void="' + e.id + '">إلغاء</button>') +
      '</div></div>';
  }
  function expDraw() {
    var v = document.getElementById('view'); if (!v) return;
    var L = expRows(), K = expKpis(L);
    var h = '<div class="expwrap">' +
      '<div class="cwk">' +
      '<div class="k navy"><div class="l">إجمالي المصروفات</div><div class="v">' + expMoney(K.total) + '</div></div>' +
      '<div class="k"><div class="l">مصروفات هذا الشهر</div><div class="v">' + expMoney(K.month) + '</div></div>' +
      '<div class="k"><div class="l">عدد الحركات</div><div class="v">' + K.count + '</div><div class="s">' + K.live + ' سارية</div></div>' +
      '<div class="k"><div class="l">ملغاة</div><div class="v">' + K.voided + '</div></div>' +
      '</div>' +
      '<div class="exptools">' +
      '<input id="exq" placeholder="بحث في البند أو الموقع أو الملاحظة" value="' + expEsc(EXQ) + '">' +
      '<select id="expj"><option value="">كل المواقع</option>' + expOpts('project').map(function (x) { return '<option' + (x === EXPJ ? ' selected' : '') + '>' + expEsc(x) + '</option>'; }).join('') + '</select>' +
      '<select id="exc"><option value="">كل البنود</option>' + expOpts('category').map(function (x) { return '<option' + (x === EXC ? ' selected' : '') + '>' + expEsc(x) + '</option>'; }).join('') + '</select>' +
      '<button class="ghost" id="exxl">Excel</button>' +
      '<button class="btn" id="exnew">+ مصروف</button>' +
      '</div>' +
      '<div class="expl">' + (L.length ? L.map(expCard).join('') : '<div class="cwempty">لا توجد مصروفات</div>') + '</div>' +
      '</div>';
    v.innerHTML = h;
    v.dataset.exp = expSig();
    var qi = document.getElementById('exq');
    if (qi) qi.oninput = function () { EXQ = this.value; expDraw(); var f = document.getElementById('exq'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } };
    var pj = document.getElementById('expj');
    if (pj) pj.onchange = function () { EXPJ = this.value; expDraw(); };
    var ct = document.getElementById('exc');
    if (ct) ct.onchange = function () { EXC = this.value; expDraw(); };
    var xb = document.getElementById('exxl');
    if (xb) xb.onclick = expExport;
    var nb = document.getElementById('exnew');
    if (nb) nb.onclick = function () { if (window.W && window.W.exp) window.W.exp(); };
    [].slice.call(v.querySelectorAll('[data-cvis]')).forEach(function (cb) {
      cb.onchange = function () { if (window.W && window.W.cvis) window.W.cvis(+cb.getAttribute('data-cvis'), cb.checked); };
    });
    [].slice.call(v.querySelectorAll('[data-void]')).forEach(function (b) {
      b.onclick = function () { if (window.W && window.W.vexp) window.W.vexp(+b.getAttribute('data-void')); };
    });
    [].slice.call(v.querySelectorAll('[data-photo]')).forEach(function (b) {
      b.onclick = function () { if (window.W && window.W.inv) window.W.inv(b.getAttribute('data-photo')); };
    });
  }
  function expSig() {
    var S = expS();
    return [EXQ, EXPJ, EXC, (S.exp || []).length, (S.exp || []).map(function (e) { return e.voided ? 1 : 0; }).join('')].join('|');
  }
  function expEnsure() {
    if ((location.hash || '').replace('#', '') !== 'exp') return;
    expCss();
    var v = document.getElementById('view'); if (!v) return;
    if (!v.querySelector('.expwrap')) { expDraw(); return; }
    if (v.dataset.exp === expSig()) return;
    expDraw();
  }
  function expExport() {
    if (typeof XLSX === 'undefined') { try { window.toast('مكتبة Excel لم تُحمَّل، جرب تاني'); } catch (e) { } return; }
    var L = expRows();
    var head = ['التاريخ', 'البند', 'المورد', 'الموقع', 'المهندس', 'المبلغ', 'الضريبة', 'الاجمالي', 'الحساب', 'يظهر للعميل', 'ملاحظة', 'الحالة'];
    var aoa = [head], tot = 0;
    L.forEach(function (e) {
      var t = expTotal(e);
      if (!e.voided) tot += t;
      aoa.push([expDate(e.exp_date), e.category || '', expCName(e.contact_id), e.project || '', e.engineer || '', expNum(e.amount), expNum(e.vat), t, expAccName(e.account_id),
        e.client_visible ? 'نعم' : 'لا', expNote(e), e.voided ? 'ملغاة' : 'سارية']);
    });
    aoa.push(['', '', '', '', 'الإجمالي', '', '', expNum(tot), '', '', '', '']);
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var last = aoa.length;
    for (var c = 0; c < head.length; c++) {
      var hc = ws[XLSX.utils.encode_cell({ r: 0, c: c })];
      if (hc) hc.s = { font: { bold: true, sz: 12, color: { rgb: 'FFFFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FF22335F' } }, alignment: { horizontal: 'center', vertical: 'center', readingOrder: 2 } };
      var tc = ws[XLSX.utils.encode_cell({ r: last - 1, c: c })];
      if (tc) tc.s = { font: { bold: true, sz: 12 }, fill: { patternType: 'solid', fgColor: { rgb: 'FFF9C83D' } }, alignment: { horizontal: 'center', readingOrder: 2 } };
    }
    Object.keys(ws).forEach(function (k) {
      if (k.charAt(0) === '!') return;
      var cell = ws[k];
      if (cell.s && cell.s.fill) return;
      cell.s = { font: { sz: 12 }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true, readingOrder: 2 } };
    });
    ws['!cols'] = [{ wch: 12 }, { wch: 24 }, { wch: 20 }, { wch: 34 }, { wch: 16 }, { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 40 }, { wch: 10 }];
    ws['!views'] = [{ rightToLeft: true }];
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true, activeTab: 0 }] };
    XLSX.utils.book_append_sheet(wb, ws, 'المصروفات');
    XLSX.writeFile(wb, 'sky-expenses-' + new Date().toISOString().slice(0, 10) + '.xlsx');
  }
  function expHook() {
    if (!window.W || !window.W.csv || window.W.csv.__exp) return;
    var o = window.W.csv;
    window.W.csv = function (name) { if (name === 'expenses') return expExport(); return o.apply(window.W, arguments); };
    window.W.csv.__exp = 1;
    if (window.W.exportView && !window.W.exportView.__exp) {
      var ov = window.W.exportView;
      window.W.exportView = function () {
        if ((location.hash || '').replace('#', '') === 'exp') return expExport();
        return ov.apply(window.W, arguments);
      };
      window.W.exportView.__exp = 1;
    }
    window.W.xlExpExport = expExport;
  }
  function expInit() {
    expCss(); expHook(); expEnsure();
    if (expInit.__on) return; expInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(expEnsure, 60); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(expEnsure, 60); });
    setTimeout(expEnsure, 500); setTimeout(expEnsure, 1500); setTimeout(expEnsure, 3000);
    setInterval(expEnsure, 2000);
  }

  (function () {
    function go() { try { expInit(); } catch (e) { } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 500); });
    else setTimeout(go, 500);
    setTimeout(go, 1400);
  })();
  /* ================= شاشة التقارير ================= */
  var REP_CSS = [
    '.repwrap{display:flex;flex-direction:column;gap:12px}',
    '.reptools{display:flex;flex-wrap:wrap;gap:8px;align-items:end}',
    '.reptools label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--m)}',
    '.reptools input[type=date]{font-size:13px}',
    '.reptools .sp{margin-inline-start:auto;display:flex;gap:8px}',
    '.repsc{background:var(--c);border:1px solid var(--b);border-radius:14px;padding:12px 13px}',
    '.repsc h3{margin:0 0 9px;font-size:14px}',
    '.repln{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0;border-bottom:1px dashed var(--b)}',
    '.repln:last-child{border-bottom:0}',
    '.repln b{direction:ltr}',
    '.repln.big{font-size:15px;font-weight:800;border-top:2px solid var(--b);border-bottom:0;margin-top:4px;padding-top:8px}',
    '.repln .pos{color:#1c7a4d}.repln .neg{color:#c0392b}',
    '.repbar{display:flex;align-items:center;gap:8px;font-size:12px;padding:4px 0}',
    '.repbar .nm{flex:0 0 34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.repbar .tr{display:block;flex:1;height:8px;border-radius:99px;background:rgba(34,51,95,.12);overflow:hidden}',
    '.repbar .fl{display:block;height:100%;min-width:3px;border-radius:99px;background:linear-gradient(90deg,#22335f,#3c5a9a)}',
    '.repbar .vl{flex:0 0 62px;direction:ltr;text-align:left;font-weight:700;font-size:11.5px}',
    '.reptb{width:100%;border-collapse:collapse;font-size:11.5px;table-layout:fixed}',
    '.reptb th:nth-child(1),.reptb td:nth-child(1){width:40%;white-space:normal;overflow-wrap:anywhere;line-height:1.25}',
    '.reptb th,.reptb td{padding:6px 4px;border-bottom:1px solid var(--b);text-align:right}',
    '.reptb th{font-size:11px;color:var(--m);font-weight:600}',
    '.reptb td.n{direction:ltr;text-align:left;white-space:nowrap;font-size:11px;padding-inline-start:2px}',
    '.repscroll{overflow-x:auto}',
    '@media(min-width:900px){.repgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}}'
  ].join('\n');
  function repCss() {
    if (document.getElementById('rep_css')) return;
    var s = document.createElement('style'); s.id = 'rep_css'; s.textContent = REP_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function repN(v) { return Math.round((+v || 0) * 100) / 100; }
  function repM(v) { return repN(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function repEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function repS() { return (window.W && window.W.S) || {}; }
  function repToday() { return new Date().toISOString().slice(0, 10); }
  function repRange() {
    var f = (window.W && window.W.from) || repToday().slice(0, 4) + '-01-01';
    var t = (window.W && window.W.to) || repToday();
    return { f: f, t: t };
  }
  function repCalc() {
    var S = repS(), R = repRange(), f = R.f, t = R.t;
    var docs = S.doc || [], exps = S.exp || [], wags = S.wag || [], prjs = S.prj || [];
    function inR(d) { return d && d >= f && d <= t; }
    var invs = docs.filter(function (d) { return d.type === 'invoice' && d.status !== 'ملغاة' && inR(d.doc_date); });
    var rev = 0, vatOut = 0;
    invs.forEach(function (d) { rev += repN(d.total) - repN(d.vat); vatOut += repN(d.vat); });
    var cats = {}, exTotal = 0, vatIn = 0;
    exps.forEach(function (e) {
      if (e.voided || !inR(e.exp_date)) return;
      var a = repN(e.amount);
      cats[e.category || 'مصروف'] = (cats[e.category || 'مصروف'] || 0) + a;
      exTotal += a; vatIn += repN(e.vat);
    });
    wags.forEach(function (w) {
      if (w.voided || !inR(w.wage_date)) return;
      var a = repN(w.amount) + repN(w.bonus) - repN(w.deduction);
      cats['أجور العمال'] = (cats['أجور العمال'] || 0) + a; exTotal += a;
    });
    docs.forEach(function (d) {
      if (d.type !== 'bill' || d.status === 'ملغاة' || !inR(d.doc_date)) return;
      var a = repN(d.subtotal) - repN(d.discount);
      cats['فواتير الموردين'] = (cats['فواتير الموردين'] || 0) + a; exTotal += a; vatIn += repN(d.vat);
    });
    var recv = 0, due = 0;
    invs.forEach(function (d) {
      var p = 0;
      (S.pay || []).forEach(function (y) { if (y.doc_id === d.id && !y.voided && (y.direction || 'in') === 'in') p += repN(y.amount); });
      recv += p; due += repN(d.total) - p;
    });
    var age = { '0-30': 0, '31-60': 0, '61-90': 0, '+90': 0 };
    invs.forEach(function (d) {
      var p = 0;
      (S.pay || []).forEach(function (y) { if (y.doc_id === d.id && !y.voided && (y.direction || 'in') === 'in') p += repN(y.amount); });
      var b = repN(d.total) - p; if (b <= 0.005) return;
      var days = Math.floor((Date.now() - new Date(d.due_date || d.doc_date).getTime()) / 864e5);
      age[days <= 30 ? '0-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '+90'] += b;
    });
    var bySite = {};
    function site(n) { if (!n) return; bySite[n] = bySite[n] || { rev: 0, exp: 0 }; }
    invs.forEach(function (d) { site(d.project); if (d.project) bySite[d.project].rev += repN(d.total) - repN(d.vat); });
    exps.forEach(function (e) { if (e.voided || !inR(e.exp_date) || !e.project) return; site(e.project); bySite[e.project].exp += repN(e.amount); });
    wags.forEach(function (w) { if (w.voided || !inR(w.wage_date) || !w.project) return; site(w.project); bySite[w.project].exp += repN(w.amount) + repN(w.bonus) - repN(w.deduction); });
    docs.forEach(function (d) { if (d.type !== 'bill' || d.status === 'ملغاة' || !inR(d.doc_date) || !d.project) return; site(d.project); bySite[d.project].exp += repN(d.subtotal) - repN(d.discount); });
    var sites = Object.keys(bySite).map(function (k) { return { name: k, rev: repN(bySite[k].rev), exp: repN(bySite[k].exp), net: repN(bySite[k].rev - bySite[k].exp) }; });
    sites.sort(function (a, b) { return b.net - a.net; });
    return { f: f, t: t, rev: repN(rev), vatOut: repN(vatOut), exp: repN(exTotal), vatIn: repN(vatIn), net: repN(rev - exTotal), recv: repN(recv), due: repN(due), cats: cats, age: age, sites: sites, nInv: invs.length };
  }
  function repDraw() {
    var v = document.getElementById('view'); if (!v) return;
    var D = repCalc();
    var catKeys = Object.keys(D.cats).sort(function (a, b) { return D.cats[b] - D.cats[a]; });
    var maxCat = catKeys.length ? D.cats[catKeys[0]] : 0;
    var h = '<div class="repwrap">' +
      '<div class="reptools">' +
      '<label>من<input type="date" id="rf" value="' + D.f + '"></label>' +
      '<label>إلى<input type="date" id="rt" value="' + D.t + '"></label>' +
      '<div class="sp"><button class="ghost" id="rxl">Excel</button><button class="ghost" id="rpr">طباعة</button></div>' +
      '</div>' +
      '<div class="cwk">' +
      '<div class="k navy"><div class="l">الإيرادات</div><div class="v">' + repM(D.rev) + '</div><div class="s">' + D.nInv + ' فاتورة</div></div>' +
      '<div class="k"><div class="l">المصروفات</div><div class="v">' + repM(D.exp) + '</div></div>' +
      '<div class="k"><div class="l">صافي الربح</div><div class="v">' + repM(D.net < 0 ? -D.net : D.net) + '</div><div class="s">' + (D.net < 0 ? 'خسارة' : (D.rev > 0 ? Math.round(D.net / D.rev * 100) + '% من الإيرادات' : '—')) + '</div></div>' +
      '<div class="k"><div class="l">المتبقي مع العملاء</div><div class="v">' + repM(D.due) + '</div><div class="s">محصّل ' + repM(D.recv) + '</div></div>' +
      '</div>' +
      '<div class="repgrid">' +
      '<div class="repsc"><h3>قائمة الدخل</h3>' +
      '<div class="repln"><span>الإيرادات (بدون ضريبة)</span><b>' + repM(D.rev) + '</b></div>' +
      '<div class="repln"><span>المصروفات (بدون ضريبة)</span><b>' + repM(D.exp) + '</b></div>' +
      '<div class="repln big"><span>صافي الربح</span><b class="' + (D.net >= 0 ? 'pos' : 'neg') + '">' + repM(D.net) + '</b></div>' +
      '</div>' +
      '<div class="repsc"><h3>المصروفات حسب البند</h3>' +
      (catKeys.length ? catKeys.slice(0, 10).map(function (k) {
        var pc = maxCat ? Math.round(D.cats[k] / maxCat * 100) : 0;
        return '<div class="repbar"><span class="nm">' + repEsc(k) + '</span><span class="tr"><span class="fl" style="width:' + pc + '%"></span></span><span class="vl">' + repM(D.cats[k]) + '</span></div>';
      }).join('') : '<p class="muted">لا يوجد</p>') +
      '</div>' +
      '<div class="repsc"><h3>أعمار الديون</h3>' +
      Object.keys(D.age).map(function (k) { return '<div class="repln"><span>' + k + ' يوم</span><b>' + repM(D.age[k]) + '</b></div>'; }).join('') +
      '</div>' +
      '<div class="repsc"><h3>أرباح المواقع</h3><div class="repscroll"><table class="reptb"><tr><th>الموقع</th><th>إيرادات</th><th>مصروفات</th><th>صافي</th></tr>' +
      (D.sites.length ? D.sites.slice(0, 12).map(function (s) {
        return '<tr><td>' + repEsc(s.name) + '</td><td class="n">' + repM(s.rev) + '</td><td class="n">' + repM(s.exp) + '</td><td class="n" style="color:' + (s.net >= 0 ? '#1c7a4d' : '#c0392b') + '">' + repM(s.net) + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="muted">لا يوجد</td></tr>') +
      '</table></div></div>' +
      '</div></div>';
    v.innerHTML = h;
    v.dataset.rep = repSig();
    var rf = document.getElementById('rf'), rt = document.getElementById('rt');
    if (rf) rf.onchange = function () { window.W.from = this.value; repDraw(); };
    if (rt) rt.onchange = function () { window.W.to = this.value; repDraw(); };
    var xb = document.getElementById('rxl'); if (xb) xb.onclick = repExport;
    var pb = document.getElementById('rpr'); if (pb) pb.onclick = function () { window.print(); };
  }
  function repSig() {
    var S = repS(), R = repRange();
    return [R.f, R.t, (S.doc || []).length, (S.exp || []).length, (S.wag || []).length, (S.pay || []).length].join('|');
  }
  function repEnsure() {
    if ((location.hash || '').replace('#', '') !== 'rep') return;
    repCss();
    var v = document.getElementById('view'); if (!v) return;
    if (!v.querySelector('.repwrap')) { repDraw(); return; }
    if (v.dataset.rep === repSig()) return;
    repDraw();
  }
  function repExport() {
    if (typeof XLSX === 'undefined') { try { window.toast('مكتبة Excel لم تُحمَّل، جرب تاني'); } catch (e) { } return; }
    var D = repCalc();
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true, activeTab: 0 }] };
    function sheet(name, aoa, widths) {
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      for (var c = 0; c < aoa[0].length; c++) {
        var hc = ws[XLSX.utils.encode_cell({ r: 0, c: c })];
        if (hc) hc.s = { font: { bold: true, sz: 12, color: { rgb: 'FFFFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FF22335F' } }, alignment: { horizontal: 'center', vertical: 'center', readingOrder: 2 } };
      }
      Object.keys(ws).forEach(function (k) {
        if (k.charAt(0) === '!') return;
        var cell = ws[k];
        if (cell.s && cell.s.fill) return;
        cell.s = { font: { sz: 12 }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true, readingOrder: 2 } };
      });
      ws['!cols'] = widths.map(function (w) { return { wch: w }; });
      ws['!views'] = [{ rightToLeft: true }];
      XLSX.utils.book_append_sheet(wb, ws, name);
    }
    sheet('الملخص', [
      ['البند', 'القيمة'],
      ['من', D.f], ['إلى', D.t],
      ['الإيرادات (بدون ضريبة)', D.rev],
      ['المصروفات (بدون ضريبة)', D.exp],
      ['صافي الربح', D.net],
      ['ضريبة المبيعات', D.vatOut],
      ['ضريبة المشتريات', D.vatIn],
      ['محصّل من العملاء', D.recv],
      ['متبقي مع العملاء', D.due],
      ['عدد الفواتير', D.nInv]
    ], [34, 16]);
    var ck = Object.keys(D.cats).sort(function (a, b) { return D.cats[b] - D.cats[a]; });
    sheet('المصروفات حسب البند', [['البند', 'المبلغ', 'النسبة %']].concat(ck.map(function (k) {
      return [k, repN(D.cats[k]), D.exp ? Math.round(D.cats[k] / D.exp * 100) : 0];
    })), [34, 16, 12]);
    sheet('أعمار الديون', [['الفترة', 'المبلغ']].concat(Object.keys(D.age).map(function (k) { return [k + ' يوم', repN(D.age[k])]; })), [18, 16]);
    sheet('أرباح المواقع', [['الموقع', 'إيرادات', 'مصروفات', 'صافي']].concat(D.sites.map(function (s) { return [s.name, s.rev, s.exp, s.net]; })), [40, 14, 14, 14]);
    XLSX.writeFile(wb, 'sky-reports-' + D.f + '_' + D.t + '.xlsx');
  }
  function repHook() {
    if (!window.W || !window.W.rep || window.W.rep.__rep) return;
    var o = window.W.rep;
    window.W.rep = function () { repDraw(); };
    window.W.rep.__rep = 1;
    window.W.xlRepExport = repExport;
  }
  function repInit() {
    repCss(); repHook(); repEnsure();
    if (repInit.__on) return; repInit.__on = 1;
    var v = document.getElementById('view');
    if (v) { try { new MutationObserver(function () { setTimeout(repEnsure, 60); }).observe(v, { childList: true }); } catch (e) { } }
    window.addEventListener('hashchange', function () { setTimeout(repEnsure, 60); });
    setTimeout(repEnsure, 500); setTimeout(repEnsure, 1500); setTimeout(repEnsure, 3000);
    setInterval(repEnsure, 2000);
  }

  (function () {
    function go() { try { repInit(); } catch (e) { } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 600); });
    else setTimeout(go, 600);
    setTimeout(go, 1600);
  })();
/* إصلاحات صغيرة: تاريخ استحقاق افتراضي + رسالة عربية + توحيد مصطلح غير مدفوعة */
(function () {
  function init() {
  var W = window.W;
  if (!W || W.__fx) return;
  W.__fx = 1;

  /* 1) تاريخ الاستحقاق = تاريخ الفاتورة + 14 يوم لما يكون فاضي */
  var _newdoc = W.newdoc;
  W.newdoc = function () {
    var r = _newdoc.apply(this, arguments);
    try {
      var du = document.getElementById('d_du'), dt = document.getElementById('d_dt');
      if (du && dt && !du.value) {
        var b = dt.value || new Date().toISOString().slice(0, 10);
        var d = new Date(b + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + 14);
        du.value = d.toISOString().slice(0, 10);
      }
    } catch (e) {}
    return r;
  };

  /* 2) رسائل خطأ عربية بدل رسالة قاعدة البيانات */
  var _toast = window.toast;
  window.toast = function (m) {
    m = String(m == null ? '' : m);
    if (/invalid input syntax for type date/i.test(m)) m = 'اكتب تاريخ الاستحقاق الأول';
    else if (/null value in column .*due_date/i.test(m)) m = 'اكتب تاريخ الاستحقاق الأول';
    else if (/invalid input syntax/i.test(m)) m = 'فيه خانة فيها قيمة مش مقبولة';
    if (_toast) _toast(m);
  };

  /* 3) توحيد المصطلح: «غير مدفوعة» ← «مستحقة» في القوائم */
  function fixStatus() {
    try {
      var v = document.getElementById('view');
      if (!v) return;
      var walker = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null);
      var n, changed = false;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.indexOf('غير مدفوعة') >= 0) {
          n.nodeValue = n.nodeValue.replace(/غير مدفوعة/g, 'مستحقة');
          changed = true;
        }
      }

    } catch (e) {}
  }
  fixStatus();
  try {
    new MutationObserver(function () { fixStatus(); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  }
  var tries = 0;
  (function boot() {
    if (window.W) { init(); return; }
    if (tries++ < 100) setTimeout(boot, 100);
  })();
})();
/* نافذة الفاتورة على الموبايل: عمود واحد بيسكرول بدل صندوق مقصوص */
(function () {
  var css = [
    '@media (max-width:640px){',
    'html body #modal{overflow-y:auto !important;overflow-x:hidden !important;align-items:flex-start !important;padding:0}',
    'html body #modal>#mbox{display:block !important;height:auto !important;max-height:none !important;overflow:visible !important;width:100% !important;max-width:100% !important}',
    '#modal #mbox{width:100%;max-width:100%;height:auto;max-height:none;box-sizing:border-box;display:block;overflow:visible;margin:0}',
    'html body #modal>#mbox>.f{display:block !important;height:auto !important;max-height:none !important;overflow:visible !important;flex:0 0 auto !important;min-height:0 !important}',
    '#modal #mbox .f>label{display:grid;grid-template-columns:1fr;gap:4px;margin-bottom:10px;min-width:0}',
    '#modal input,#modal select,#modal textarea{width:100%;max-width:100%;box-sizing:border-box;min-width:0}',
    '#modal .dwrap{width:100%}',
    '#modal #ln{overflow-x:auto;-webkit-overflow-scrolling:touch}',
    '#modal .tools{position:sticky;bottom:0;background:var(--c,#fff);z-index:5;padding-top:8px}',
    '}'
  ].join('\n');
  function add() {
    if (document.getElementById('mm5_css')) return;
    var s = document.createElement('style');
    s.id = 'mm5_css';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  add();
  /* ترجمة نوع الصنف للعربي في جداول العرض */
  function ar() {
    try {
      var v = document.getElementById('view');
      if (!v) return;
      var w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        var t = (n.nodeValue || '').trim();
        if (t === 'product') n.nodeValue = 'خامة';
        else if (t === 'service') n.nodeValue = 'خدمة';
      }
    } catch (e) {}
  }
  ar();
  try { new MutationObserver(ar).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
/* توحيد نصوص: م² ← م2 و «صنف / خدمة» ← «خامة / خدمة» */
(function () {
  var REP = [['م²', 'م2'], ['صنف / خدمة', 'خامة / خدمة'], ['صنف/خدمة', 'خامة/خدمة']];
  function fixText(t) {
    var out = t, i;
    for (i = 0; i < REP.length; i++) out = out.split(REP[i][0]).join(REP[i][1]);
    return out;
  }
  function fix(root) {
    if (!root) return;
    try {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        var t = n.nodeValue;
        if (t && (t.indexOf('م²') >= 0 || t.indexOf('صنف / خدمة') >= 0 || t.indexOf('صنف/خدمة') >= 0)) {
          n.nodeValue = fixText(t);
        }
      }
      var vals = root.querySelectorAll ? root.querySelectorAll('input') : [];
      for (var k = 0; k < vals.length; k++) {
        if (vals[k].value === 'م²') vals[k].value = 'م2';
      }
      var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title]') : [];
      for (var i = 0; i < els.length; i++) {
        var ph = els[i].getAttribute('placeholder');
        if (ph && ph.indexOf('م²') >= 0) els[i].setAttribute('placeholder', fixText(ph));
        var ti = els[i].getAttribute('title');
        if (ti && (ti.indexOf('م²') >= 0 || ti.indexOf('صنف / خدمة') >= 0)) els[i].setAttribute('title', fixText(ti));
      }
    } catch (e) {}
  }
  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = null;
      fix(document.getElementById('view'));
      fix(document.getElementById('modal'));
      fix(document.getElementById('hact'));
    }, 60);
  }
  function boot() {
    fix(document.body);
    try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

/* sb-fix: زر قائمة واحد شغال على الديسكتوب والموبايل */
(function () {
  function sideEl() { return document.getElementById('side'); }
  function setWide(open) {
    document.body.classList.toggle('sbo', !!open);
    document.body.classList.toggle('sbc', !open);
    try { localStorage.setItem('sky_sb', open ? '1' : '0'); } catch (e) { }
  }
  function sync() {
    var s = sideEl(), b = document.getElementById('sbbtn');
    if (!b) return;
    var open = window.innerWidth >= 900 ? document.body.classList.contains('sbo') : !!(s && s.classList.contains('open'));
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function toggle() {
    var s = sideEl();
    if (window.innerWidth >= 900) setWide(!document.body.classList.contains('sbo'));
    else if (s) s.classList.toggle('open');
    sync();
  }
  function mount() {
    var old = document.getElementById('burger');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var b = document.getElementById('sbbtn');
    if (b) b.onclick = function (ev) { if (ev) ev.preventDefault(); toggle(); };
    var ov = document.getElementById('ov');
    if (ov) ov.onclick = function () { var s = sideEl(); if (s) s.classList.remove('open'); sync(); };
    sync();
  }
  mount();
  setTimeout(mount, 400); setTimeout(mount, 1200); setTimeout(mount, 2500);
  window.addEventListener('hashchange', function () {
    setTimeout(function () { var s = sideEl(); if (s) s.classList.remove('open'); sync(); }, 60);
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    if (window.innerWidth >= 900) return;
    if (t.closest('#side #nav a') || t.closest('#sx')) { var s = sideEl(); if (s) s.classList.remove('open'); sync(); }
  }, true);
})();
