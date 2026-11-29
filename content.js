(function(){
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
function secs(doc){var o=[];var ch=[].slice.call(doc.body.children),fi=ch.findIndex(function(e){return e.tagName==="FOOTER"});if(fi>=0)ch=ch.slice(0,fi);ch.forEach(function(e){if(!/^(DIV|SECTION|MAIN|ASIDE)$/.test(e.tagName))return;var c=e.classList;if(c.contains("wa")||c.contains("chat")||c.contains("hide"))return;o.push(e)});return o}
function lbl(e,i){var h=e.querySelector("h1:not([id]),h2:not([id]),h3:not([id])"),s=(h?h.textContent:"").trim().slice(0,40);if(!s)s=((e.className||"")+"").split(" ")[0];return s||("sec"+i)}
function keys(list){var n={};return list.map(function(e,i){var l=lbl(e,i);n[l]=(n[l]||0)+1;return n[l]>1?l+"#"+n[l]:l})}
function skip(n){var p=n.parentNode;if(!p||p.nodeType!==1)return true;if(p.id)return true;if(/^(SCRIPT|STYLE|TEXTAREA|SELECT|OPTION|IFRAME|NOSCRIPT)$/.test(p.tagName))return true;if(p.closest&&p.closest(".vid,.chat"))return true;return false}
function nodes(root){var w=(root.ownerDocument||root).createTreeWalker(root,4),a=[],n;while(n=w.nextNode()){if(n.nodeValue.trim()&&!skip(n))a.push(n)}return a}
function imgs(root){return[].filter.call(root.querySelectorAll("img[src]"),function(i){return!(i.closest&&i.closest(".vid,.chat"))})}
window.SkyC={secs:secs,lbl:lbl,keys:keys,nodes:nodes,imgs:imgs};
function navApply(C){var it=C&&C.nav&&C.nav.items;if(!it||!it.length)return;var u=document.querySelector("header nav ul");if(!u)return;var ex={};[].forEach.call(u.querySelectorAll("li"),function(li){var a=li.querySelector("a");if(a)ex[a.getAttribute("href")]=li});
var here=location.pathname.split("/").pop()+location.search;
it.forEach(function(x){var li=ex[x.h];if(!li){li=document.createElement("li");var a=document.createElement("a");a.setAttribute("href",x.h);li.appendChild(a)}var a=li.querySelector("a");if(x.l)a.textContent=x.l;a.classList.toggle("on",x.h===here||(x.h==="index.html"&&here===""));li.style.display=x.x?"none":"";u.appendChild(li)})}
var PG=(location.pathname.split("/").pop()||"index.html").replace(".html","")||"index";
if(PG==="admin")return;
function run(C){var P=C&&C.pages&&C.pages[PG];if(!P)return;
var l0=secs(document),k0=keys(l0);
try{var tx=P.texts||{},im=P.imgs||{};
if(Object.keys(tx).length)nodes(document.body).forEach(function(n){var t=n.nodeValue.trim();if(Object.prototype.hasOwnProperty.call(tx,t)&&tx[t]!=null&&tx[t]!==t)n.nodeValue=n.nodeValue.replace(t,tx[t])});
imgs(document.body).forEach(function(i){var s=i.getAttribute("src");if(im[s]&&im[s]!==s)i.setAttribute("src",im[s])})}catch(e){}
try{var l=l0,k=k0,m={};k.forEach(function(x,i){m[x]=l[i]});
var ord=(P.order||[]).filter(function(x){return m[x]});k.forEach(function(x){if(ord.indexOf(x)<0)ord.push(x)});
if(l.length&&(P.order||[]).length){var anchor=document.querySelector("body>footer")||l[l.length-1].nextSibling;ord.forEach(function(x){document.body.insertBefore(m[x],anchor)})}
(P.hidden||[]).forEach(function(x){if(m[x]){m[x].style.display="none"}})}catch(e){}}
var cur=null;function go(){if(cur)run(cur)}
var PV=/[?&]skypreview=1/.test(location.search);
try{var c=localStorage.getItem(PV?"sky_content_draft":"sky_content");if(c)cur=JSON.parse(c)}catch(e){}
function ready(f){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f()}
var applied=false;
function first(){if(applied)return;applied=true;try{navApply(cur)}catch(e){}window.SkyC.cur=cur;try{document.dispatchEvent(new CustomEvent("skycontent",{detail:cur}))}catch(e){}go();setTimeout(function(){if(cur&&cur.pages&&cur.pages[PG]&&Object.keys(cur.pages[PG].texts||{}).length)nodes(document.body).length&&run2()},1200)}
function run2(){var P=cur.pages[PG],tx=P.texts||{};nodes(document.body).forEach(function(n){var t=n.nodeValue.trim();if(Object.prototype.hasOwnProperty.call(tx,t)&&tx[t]!=null&&tx[t]!==t)n.nodeValue=n.nodeValue.replace(t,tx[t])})}
ready(function(){setTimeout(first,0)});
if(!PV)try{fetch(SB+"/rest/v1/site_content?key=eq.content&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(j){if(j&&j[0]&&j[0].value){var v=JSON.stringify(j[0].value);var same=localStorage.getItem("sky_content")===v;localStorage.setItem("sky_content",v);if(!same&&!applied){cur=j[0].value}else if(!same){cur=j[0].value;location.reload()}}else if(Array.isArray(j)){localStorage.removeItem("sky_content")}}).catch(function(){})}catch(e){}
})();
