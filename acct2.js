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
  function liveSync() {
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

  function addFeeField() {
    var a = document.getElementById("e_a");
    if (!a || document.getElementById("e_fee")) return;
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

  function boot() {
    css(); toggleTriggers(); feeInit();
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
