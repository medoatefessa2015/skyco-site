(function(){
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
var CK=["navy","navy2","blue","blue2","blue3","gold","gold2","bg","ink","mut"];
function ap(t){if(!t||typeof t!=="object")return;var r=document.documentElement.style;
CK.forEach(function(k){if(/^#[0-9a-fA-F]{6}$/.test(t[k]||""))r.setProperty("--"+k,t[k]);else r.removeProperty("--"+k)});
function ff(n){return /^[A-Za-z0-9 ]{2,40}$/.test(n||"")?n:""}
var f=ff(t.font),h=ff(t.fonth);
if(f)r.setProperty("--font",'"'+f+'","Segoe UI",Tahoma,Arial,sans-serif');else r.removeProperty("--font");
if(h)r.setProperty("--fonth",'"'+h+'","Segoe UI",Tahoma,Arial,sans-serif');else r.removeProperty("--fonth");
var fs=+t.fs;if(fs>=14&&fs<=22)r.setProperty("--fs",fs+"px");else r.removeProperty("--fs");
[f,h].forEach(function(n){if(!n||n==="Tajawal"||document.querySelector('link[data-sf="'+n+'"]'))return;var l=document.createElement("link");l.rel="stylesheet";l.dataset.sf=n;l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(n).replace(/%20/g,"+")+":wght@400;700&display=swap";document.head.appendChild(l)})}
window.skyApplyTheme=ap;
var PV=/[?&]skypreview=1/.test(location.search);
try{var c=localStorage.getItem(PV?"sky_theme_draft":"sky_theme");if(c)ap(JSON.parse(c))}catch(e){}
if(!PV)try{fetch(SB+"/rest/v1/site_content?key=eq.theme&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(j){if(j&&j[0]&&j[0].value){localStorage.setItem("sky_theme",JSON.stringify(j[0].value));ap(j[0].value)}else if(Array.isArray(j)){localStorage.removeItem("sky_theme")}}).catch(function(){})}catch(e){}
})();

/* ===== light/dark mode + auto-pause media ===== */
(function(){
var K="sky_mode",root=document.documentElement,mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
function saved(){try{var v=localStorage.getItem(K);return v==="dark"||v==="light"?v:null}catch(e){return null}}
function sys(){return mq&&mq.matches?"dark":"light"}
function cur(){return root.getAttribute("data-theme")==="dark"?"dark":"light"}
function paint(m){root.setAttribute("data-theme",m);var tc=document.querySelector('meta[name="theme-color"]');if(!tc){tc=document.createElement("meta");tc.name="theme-color";(document.head||root).appendChild(tc)}tc.content=m==="dark"?"#0b1320":"#ffffff";
var b=document.getElementById("sky_tg");if(b){b.setAttribute("aria-pressed",m==="dark");b.setAttribute("aria-label",m==="dark"?"التبديل إلى الوضع الفاتح":"التبديل إلى الوضع الداكن");b.textContent=m==="dark"?"☀":"☾"}}
(function(){var m=document.createElement('meta');m.name='color-scheme';m.content='light dark';(document.head||root).appendChild(m)})();
paint(saved()||sys());
if(mq){var f=function(){if(!saved())paint(sys())};mq.addEventListener?mq.addEventListener("change",f):mq.addListener(f)}
var css='html[data-theme=light]{color-scheme:light}html[data-theme=dark]{color-scheme:dark;--bg:#0b1320!important;--ink:#e6ebf2!important;--mut:#aebdd1!important;--blue:#6aa8ff!important}'
+'html[data-theme=dark] body{background:#0b1320;color:var(--ink)}'
+'html[data-theme=dark] header{background:#0e1a2cd9;box-shadow:0 1px 0 #ffffff14}'
+'html[data-theme=dark] .logo,html[data-theme=dark] h2,html[data-theme=dark] .card h3,html[data-theme=dark] .fi b,html[data-theme=dark] .st h3,html[data-theme=dark] #cards .card p,html[data-theme=dark] .mqt{color:#f1f5fb}'
+'html[data-theme=dark] .logo b{color:var(--gold)}'
+'html[data-theme=dark] .card,html[data-theme=dark] .qlinks a,html[data-theme=dark] .fi,html[data-theme=dark] .st,html[data-theme=dark] form,html[data-theme=dark] .mq,html[data-theme=dark] .cbox,html[data-theme=dark] .cm.bot,html[data-theme=dark] .cfm{background:#111e33;border-color:#22314a}'
+'html[data-theme=dark] #svc .card:nth-child(1){background:linear-gradient(145deg,var(--navy2),var(--blue2))}'
+'html[data-theme=dark] section.alt{background:linear-gradient(180deg,#0d1727,#0a1220)}'
+'html[data-theme=dark] input,html[data-theme=dark] textarea,html[data-theme=dark] select{background:#0e1a2c;color:#e6ebf2;border-color:#2a3a55}'
+'html[data-theme=dark] input::placeholder,html[data-theme=dark] textarea::placeholder{color:#7d8ea6}'
+'html[data-theme=dark] .tag{background:#16315a;color:#8ab8ff}html[data-theme=dark] .tag.done{background:#123524;color:#58d68d}'
+'html[data-theme=dark] .cnt{background:#3a2e0e;color:#f3bd3a}html[data-theme=dark] .ci{background:linear-gradient(135deg,#3a2e0e,#5a4513)}'
+'html[data-theme=dark] .ticks li:before{background:#123524;color:#58d68d}html[data-theme=dark] .ab-txt p{color:#cbd5e1}'
+'html[data-theme=dark] nav ul{background:#111e33;box-shadow:0 10px 24px #0008}html[data-theme=dark] nav ul li a{color:var(--ink);border-top-color:#22314a}html[data-theme=dark] nav a.on{color:#6aa8ff}'
+'html[data-theme=dark] .burger span{background:#e6ebf2}html[data-theme=dark] .vid{background:#0d1727}html[data-theme=dark] .clog{background:#0d1727}'
+'html[data-theme=dark] .co button,html[data-theme=dark] .cl{background:#2a2108;color:#f3bd3a}'
+'html[data-theme=dark] .ob{background:#111e33;border-color:#2a3a55;color:var(--ink)}html[data-theme=dark] .fi{color:var(--ink)}'
+'html[data-theme=dark] .tl li{color:#7d8ea6}html[data-theme=dark] .tl li.d,html[data-theme=dark] .tl li.c{color:#f1f5fb}html[data-theme=dark] .tl li:before,html[data-theme=dark] .tl li i{background:#22314a}html[data-theme=dark] .tl li.d i{background:var(--gold)}html[data-theme=dark] .tl li.c i{background:var(--blue)}'
+'html[data-theme=dark] [style*="#f6f8fb"]{background:#16233a!important}html[data-theme=dark] [style*="#667085"]{color:#9fb0c6!important}html[data-theme=dark] th{border-bottom-color:#2a3a55!important;color:#9fb0c6!important}html[data-theme=dark] td{border-bottom-color:#22314a!important}'
+'html[data-theme=dark] label,html[data-theme=dark] .hlp,html[data-theme=dark] form h3,html[data-theme=dark] .lbl{color:#dbe4f0}html[data-theme=dark] .mqt span:nth-child(4n+3){-webkit-text-stroke-color:#8ab8ff}'
+'#sky_tg{margin-inline-start:auto;margin-inline-end:6px;width:42px;height:42px;border-radius:50%;border:1px solid color-mix(in srgb,var(--navy) 18%,transparent);background:transparent;color:var(--navy);font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'
+'#sky_tg:focus-visible{outline:2px solid var(--gold);outline-offset:2px}html[data-theme=dark] #sky_tg{color:#f3bd3a;border-color:#ffffff30}'
+'@media(prefers-reduced-motion:no-preference){body,header,.card,.fi,.st,form,input,textarea,select,.qlinks a{transition:background-color .25s,color .25s,border-color .25s}}';
var st=document.createElement("style");st.id="sky_dark_css";st.textContent=css;(document.head||root).appendChild(st);
function btn(){if(document.getElementById("sky_tg"))return;var n=document.querySelector("header nav");var b=document.createElement("button");b.id="sky_tg";b.type="button";b.className="keep";
b.onclick=function(){var m=cur()==="dark"?"light":"dark";try{localStorage.setItem(K,m)}catch(e){}paint(m)};
if(n){n.appendChild(b)}else{b.style.cssText="position:fixed;top:12px;left:12px;z-index:40;background:#fff";document.body.appendChild(b)}paint(cur())}
/* pause media when scrolled out of view */
var seen=new WeakMap();
function yt(f){return /youtube(-nocookie)?\.com\/embed/.test(f.src||"")}
function vm(f){return /player\.vimeo\.com/.test(f.src||"")}
function pauseIf(el){
if(el.tagName==="VIDEO"){try{el.pause()}catch(e){}return}
if(yt(el)){try{el.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}',"*")}catch(e){}return}
if(vm(el)){try{el.contentWindow.postMessage('{"method":"pause"}',"*")}catch(e){}return}
/* other embeds (e.g. Facebook player) have no pause API: reload the frame, which stops playback */
var d=seen.get(el);if(d&&d.dwell){try{el.src=el.src}catch(e){}}}
var io="IntersectionObserver"in window?new IntersectionObserver(function(es){es.forEach(function(e){var el=e.target,s=seen.get(el)||{};seen.set(el,s);
if(e.intersectionRatio>=.5){if(!s.t)s.t=setTimeout(function(){s.dwell=true},800)}
else if(e.intersectionRatio<.1){clearTimeout(s.t);s.t=0;if(!e.isIntersecting||e.intersectionRatio<.1){pauseIf(el);s.dwell=false}}})},{threshold:[0,.1,.5]}):null;
function watch(el){if(!io||seen.has(el))return;seen.set(el,{});
if(el.tagName==="IFRAME"&&yt(el)&&!/enablejsapi=1/.test(el.src)){el.src+=(el.src.indexOf("?")<0?"?":"&")+"enablejsapi=1"}
io.observe(el)}
function scan(r){if(!r||r.nodeType!==1)return;if(r.matches&&r.matches("video,iframe"))watch(r);if(r.querySelectorAll)r.querySelectorAll("video,iframe").forEach(watch)}
function init(){btn();scan(document.body);try{new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)})}).observe(document.body,{childList:true,subtree:true})}catch(e){}
document.addEventListener("play",function(e){if(e.target&&e.target.tagName==="VIDEO")watch(e.target)},true)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

;(function(){var n=0,t=0,last=0,bound=null;
function go(){location.href="/"+atob("c2t5LWhxLWIyNDU3OWNjMDcuaHRtbA==")}
function hit(e){var tg=e.target;if(tg&&tg.closest&&tg.closest("a"))return;var now=Date.now();if(now-last<60)return;last=now;if(now-t>1500)n=0;t=now;if(++n>=5){n=0;go()}}
function bind(){var f=document.querySelector("footer");if(!f||f===bound)return;bound=f;f.style.cursor="pointer";f.style.webkitTapHighlightColor="transparent";f.style.touchAction="manipulation";f.style.webkitUserSelect="none";f.style.userSelect="none";
["pointerup","touchend","click"].forEach(function(ev){f.addEventListener(ev,hit,{passive:true})})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();
window.addEventListener("load",bind);try{new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}setTimeout(bind,1500);setTimeout(bind,4000)})();
