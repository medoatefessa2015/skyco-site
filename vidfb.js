(function(){
var UA=navigator.userAgent||"";
var mobile=/Android|iPhone|iPad|iPod|Mobile|FBAN|FBAV|Instagram|Messenger|Line\/|MicroMessenger/i.test(UA)||(navigator.maxTouchPoints>1&&/Macintosh/.test(UA))||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<900)||/[?&]vfb=1/.test(location.search);
var st=document.createElement("style");
st.textContent=".vfb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;width:100%;height:100%;min-height:320px;background:linear-gradient(160deg,#0b1a33,#16396b);color:#fff;text-decoration:none;text-align:center;padding:16px;box-sizing:border-box}.vfb img{width:64px;height:64px;border-radius:14px;background:#fff;padding:6px}.vfb i{display:flex;align-items:center;justify-content:center;width:76px;height:76px;border-radius:50%;border:3px solid #fff;font-style:normal;font-size:30px;padding-right:0}.vfb b{font-size:15px;font-weight:700}.vfb:active i{transform:scale(.95)}";
document.head.appendChild(st);
function link(f){try{var m=/[?&]href=([^&]+)/.exec(f.src||f.getAttribute("data-src")||"");return m?decodeURIComponent(m[1]):null}catch(e){return null}}
function card(box,f,url){
 if(!url||box.getAttribute("data-vfb"))return;
 box.setAttribute("data-vfb","1");
 var video=/video\.php/.test(f.src||"");
 var a=document.createElement("a");a.className="vfb";a.href=url;a.target="_blank";a.rel="noopener";
 var img=document.createElement("img");img.src="logo.svg";img.alt="";img.width=64;img.height=64;
 var p=document.createElement("i");p.textContent=video?"\u25B6":"\u2197";
 var t=document.createElement("b");t.textContent=video?"\u0634\u063A\u0651\u0644 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0639\u0644\u0649 \u0641\u064A\u0633\u0628\u0648\u0643":"\u0627\u0641\u062A\u062D \u0627\u0644\u0645\u0646\u0634\u0648\u0631 \u0639\u0644\u0649 \u0641\u064A\u0633\u0628\u0648\u0643";
 a.appendChild(img);a.appendChild(p);a.appendChild(t);
 box.style.display="block";
 f.parentNode.replaceChild(a,f);
}
var BASE="https://yyqrlkuvaqlstybqlzgd.supabase.co/storage/v1/object/public/sky-reels/";
var MAP={"4376792529238063":[50,49],"2900071667031207":[51,52],"1477615023874947":[53,54],"1647094916790712":[55,56],"1824121068599484":[57,58],"1715731416646551":[59,60],"1442451377313909":[61,62],"1580974600462402":[63,64],"1769905800794386":[65,66],"1448874210716933":[67,68],"1830081107996576":[69,70],"1155383773500224":[71,72],"1601515838106950":[73,74],"1912738976377531":[75,76],"1456837639591199":[77,78],"3288533191331320":[79,80],"1714458632962625":[81,82],"2175753482978703":[83,84],"2599760343819226":[85,86]};
function play(box,f,url){
 var m=/reel(?:%2F|\/)(\d+)/.exec(f.src||"");var e=m&&MAP[m[1]];if(!e||box.getAttribute("data-vfb"))return false;
 box.setAttribute("data-vfb","1");
 var v=document.createElement("video");v.controls=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.preload="none";v.poster=BASE+e[1]+"-p"+m[1]+".jpg";v.src=BASE+e[0]+"-v"+m[1]+".mp4";v.style.cssText="width:100%;height:100%;object-fit:contain;background:#0b1a33;display:block";
 v.addEventListener("error",function(){box.removeAttribute("data-vfb");if(v.parentNode)v.parentNode.replaceChild(f,v);card(box,f,url)});
 box.style.display="block";f.parentNode.replaceChild(v,f);return true;
}
function one(f){
 if(f.__vfb)return;f.__vfb=1;
 var box=f.parentNode,url=link(f);
 if(!box||!url||!/facebook\.com\/plugins\/(video|post)\.php/.test(f.src||""))return;
 if(play(box,f,url))return;
 if(mobile){card(box,f,url);return}
 var ok=false;f.addEventListener("load",function(){ok=true});
 f.addEventListener("error",function(){card(box,f,url)});
 function arm(){setTimeout(function(){if(!ok)card(box,f,url)},8000)}
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();arm()}},{rootMargin:"200px"});io.observe(box)}else arm();
}
function scan(){[].forEach.call(document.querySelectorAll(".vid iframe"),one)}
scan();
if(window.MutationObserver)new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",scan);
})();
