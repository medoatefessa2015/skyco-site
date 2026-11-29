var $=function(i){return document.getElementById(i)},D,INQ=[];
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
function hdr(){return{apikey:KEY,Authorization:"Bearer "+sessionStorage.getItem("sky_tok"),"Content-Type":"application/json"}}
async function go(){var e=$("em").value.trim(),p=$("pw").value;$("err").textContent="";
try{var r=await fetch(SB+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email:e,password:p})});var d=await r.json();
if(!r.ok||!d.access_token){$("err").textContent="الإيميل أو كلمة المرور غلط";return}
var tk=d.access_token;if(window.skyMfa){tk=await skyMfa.gate(tk);if(!tk){$("err").textContent="لم يتم التحقق بخطوتين";return}}sessionStorage.setItem("sky_tok",tk);sessionStorage.setItem("sky_in","1");start()}catch(x){$("err").textContent="مشكلة في الاتصال"}}
function logout(){sessionStorage.clear();location.reload()}
async function loadInq(){try{var r=await fetch(SB+"/rest/v1/inquiries?select=*&order=created_at.desc",{headers:hdr()});if(r.status==401){logout();return}INQ=await r.json();if(!Array.isArray(INQ))INQ=[]}catch(x){INQ=[]}render()}
var PR=null;
async function loadPr(){try{var r=await fetch(SB+"/rest/v1/site_content?key=eq.prices&select=value",{headers:hdr()});var d=await r.json();PR=(d&&d[0]&&d[0].value&&d[0].value.levels)?d[0].value:JSON.parse(JSON.stringify(SKY_PRICES))}catch(x){PR=JSON.parse(JSON.stringify(SKY_PRICES))}drawPr()}
function drawPr(){$("prb").innerHTML=PR.levels.map(function(l,k){return "<tr><td>"+esc(l.t)+"</td><td><input type=number value=\""+l.min+"\" onchange=\"PR.levels["+k+"].min=+this.value\"></td><td><input type=number value=\""+l.max+"\" onchange=\"PR.levels["+k+"].max=+this.value\"></td><td><input value=\""+esc(l.src)+"\" onchange=\"PR.levels["+k+"].src=this.value\"></td></tr>"}).join("");if(!PR.units)PR.units=JSON.parse(JSON.stringify(SKY_PRICES.units));$("pun").innerHTML=PR.units.map(function(u,k){return "<tr><td>"+esc(u.t)+"</td><td><input type=number min=0 max=100 value=\""+u.pct+"\" onchange=\"PR.units["+k+"].pct=+this.value\"></td></tr>"}).join("");$("pr_up").value=PR.updated||""}
async function savePr(){PR.updated=$("pr_up").value;for(var i=0;i<PR.levels.length;i++){var l=PR.levels[i];if(!(l.min>0&&l.max>=l.min)){$("pr_msg").textContent="راجع الأرقام: 'إلى' لازم يكون أكبر من أو يساوي 'من'";return}}
var okk=await saveWithHist("prices",PR);$("pr_msg").textContent=okk?"تم الحفظ، المساعد هيستخدم الأسعار الجديدة":"فشل الحفظ"}
function start(){$("login").classList.add("hide");$("app").classList.remove("hide");D=skyLoad();loadInq();loadPr();loadTh();loadCn().then(function(){window.nvLoad&&nvLoad();window.sgLoad&&sgLoad();window.clLoad&&clLoad();window.usLoad&&usLoad()})}
document.querySelectorAll(".side a[data-t]").forEach(function(a){a.onclick=function(){document.querySelectorAll(".side a").forEach(function(x){x.classList.remove("on")});a.classList.add("on");["dash","inq","prj","pr","th","cl","sg","nv","cn","us","set"].forEach(function(t){$(t).classList.toggle("hide",t!=a.dataset.t)});render()}});
function save(){skySave(D);render()}
function render(){D=skyLoad();var n=INQ.filter(function(i){return i.status=="جديد"}).length;
$("stats").innerHTML=[["طلبات جديدة",n],["إجمالي الطلبات",INQ.length],["مشاريع منشورة",D.projects.length],["مشاريع بفيديو",D.projects.filter(function(p){return p.video}).length]].map(function(x){return '<div class="stat">'+x[0]+'<b>'+x[1]+'</b></div>'}).join("");
$("last").innerHTML=INQ.slice(0,5).map(function(i){return '<p>'+esc(i.name)+' · '+esc(i.phone)+' · '+esc(i.type)+'</p>'}).join("")||"<p>لا توجد طلبات بعد</p>";
$("ib").innerHTML=INQ.map(function(i,k){return '<tr><td>'+esc(i.name)+'</td><td>'+esc(i.phone)+'</td><td>'+esc(i.type)+'</td><td>'+esc(i.msg)+'</td><td>'+esc(new Date(i.created_at).toLocaleString('ar-EG'))+'</td><td><select onchange="st('+k+',this.value)">'+["جديد","تم التواصل","تم التعاقد","مرفوض"].map(function(s){return '<option'+(s==i.status?' selected':'')+'>'+s+'</option>'}).join("")+'</select></td><td></td></tr>'}).join("");
$("pb").innerHTML=D.projects.map(function(p,k){return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.area)+'</td><td>'+esc(p.type)+'</td><td><input value="'+esc(p.video)+'" onchange="pv('+k+',this.value)"></td><td><button class="r" onclick="delP('+k+')">حذف</button></td></tr>'}).join("");
var s=D.settings;$("s_name").value=s.name;$("s_tag").value=s.tagline;$("s_phone").value=s.phone;$("s_email").value=s.email;$("s_addr").value=s.address;$("s_wa").value=s.whatsapp||"";$("s_fb").value=D.facebook||"";$("s_about").value=D.about||""}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
async function st(k,v){INQ[k].status=v;await fetch(SB+'/rest/v1/inquiries?id=eq.'+INQ[k].id,{method:'PATCH',headers:hdr(),body:JSON.stringify({status:v})});render()}function pv(k,v){D.projects[k].video=v;skySave(D)}
function addP(){if(!$("pn").value)return;D.projects.push({id:Date.now(),name:$("pn").value,area:$("pa").value,type:$("pt").value,video:$("pv").value});save();$("pn").value=$("pa").value=$("pt").value=""}
function delP(k){if(confirm("متأكد من حذف المشروع؟")){D.projects.splice(k,1);save()}}
function saveS(){D.settings={name:$("s_name").value,tagline:$("s_tag").value,phone:$("s_phone").value,email:$("s_email").value,address:$("s_addr").value,whatsapp:$("s_wa").value};D.facebook=$("s_fb").value;D.about=$("s_about").value;save();alert("تم الحفظ")}
if(sessionStorage.getItem("sky_in"))start();

var TH=null,THD={navy:"#0f2540",navy2:"#0b1d33",blue:"#1f6feb",blue2:"#14416e",blue3:"#1b4a7a",gold:"#e0a526",gold2:"#f2b83a",bg:"#f6f8fb",ink:"#1b2430",mut:"#667085",font:"Tajawal",fonth:"Tajawal",fs:17};
var THL={navy:"اللون الأساسي (كحلي)",navy2:"كحلي غامق",blue:"أزرق الروابط",blue2:"أزرق تدرج 1",blue3:"أزرق تدرج 2",gold:"الذهبي (الأزرار)",gold2:"ذهبي فاتح",bg:"خلفية الأقسام",ink:"لون النص",mut:"لون النص الخفيف"};
var THF=["Tajawal","Cairo","Almarai","IBM Plex Sans Arabic","Noto Kufi Arabic","Changa","El Messiri","Readex Pro","Noto Naskh Arabic","Amiri","Reem Kufi","Lemonada"];
async function getKey(k){try{var r=await fetch(SB+"/rest/v1/site_content?key=eq."+encodeURIComponent(k)+"&select=value,updated_at",{headers:hdr()});var d=await r.json();return d&&d[0]?d[0]:null}catch(x){return null}}
async function putKey(k,v){var h=hdr();h.Prefer="resolution=merge-duplicates";var r=await fetch(SB+"/rest/v1/site_content",{method:"POST",headers:h,body:JSON.stringify({key:k,value:v,updated_at:new Date().toISOString()})});return r.ok}
async function saveWithHist(k,v){var prev=await getKey(k);if(prev&&prev.value)await putKey("hist:"+k+":"+new Date().toISOString(),prev.value);return putKey(k,v)}
async function loadTh(){var r=await getKey("theme");TH=Object.assign({},THD,r&&r.value||{});drawTh();histTh()}
function drawTh(){$("thc").innerHTML=Object.keys(THL).map(function(k){return '<label>'+THL[k]+'<input type="color" value="'+TH[k]+'" oninput="TH.'+k+'=this.value;pvTh()"></label>'}).join("");
var o=THF.map(function(f){return '<option>'+f+'</option>'}).join("");$("th_f").innerHTML=o;$("th_h").innerHTML=o;$("th_f").value=TH.font;$("th_h").value=TH.fonth;$("th_s").value=TH.fs;
$("th_f").onchange=function(){TH.font=this.value;pvTh()};$("th_h").onchange=function(){TH.fonth=this.value;pvTh()};$("th_s").oninput=function(){TH.fs=+this.value;pvTh()};pvTh()}
function pvTh(){pvDraft("th");var p=$("th_pv"),s=p.style;["navy","gold","bg","ink"].forEach(function(k){s.setProperty("--p"+k,TH[k])});s.setProperty("--pbg",TH.bg);
$("th_sv").textContent=TH.fs+"px";
[TH.font,TH.fonth].forEach(function(n){if(!n||n==="Tajawal"||document.querySelector('link[data-sf="'+n+'"]'))return;var l=document.createElement("link");l.rel="stylesheet";l.dataset.sf=n;l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(n).replace(/%20/g,"+")+":wght@400;700&display=swap";document.head.appendChild(l)});
var hd=p.querySelector(".thh"),b=p.querySelector(".thb"),h3=b.querySelector("h3"),pp=b.querySelector("p"),bt=b.querySelector(".thbtn");
hd.style.background=TH.navy;hd.style.color="#fff";b.style.background=TH.bg;b.style.color=TH.ink;b.style.fontFamily='"'+TH.font+'",sans-serif';b.style.fontSize=TH.fs+"px";h3.style.fontFamily='"'+TH.fonth+'",sans-serif';h3.style.color=TH.navy;bt.style.background=TH.gold;bt.style.color="#1b1300";hd.style.fontFamily='"'+TH.fonth+'",sans-serif'}
async function saveTh(){var ok=await saveWithHist("theme",TH);$("th_msg").textContent=ok?"تم الحفظ، المظهر الجديد على الموقع (ممكن ياخد دقيقة يظهر)":"فشل الحفظ";histTh()}
async function resetTh(){if(!confirm("رجوع للألوان والخطوط الأصلية؟ النسخة الحالية هتفضل محفوظة في السجل."))return;TH=Object.assign({},THD);drawTh();await saveTh()}
async function histTh(){try{var r=await fetch(SB+"/rest/v1/site_content?key=like.hist:theme:*&select=key,value&order=key.desc&limit=15",{headers:hdr()});var d=await r.json();window.THH=Array.isArray(d)?d:[];$("th_h2").innerHTML=THH.map(function(x,i){var t=x.key.slice(11);return '<div class="vr"><span>'+esc(new Date(t).toLocaleString("ar-EG"))+'</span><button class="g" onclick="restoreTh('+i+')">استرجاع</button></div>'}).join("")||"<p>لسه مفيش نسخ سابقة.</p>"}catch(e){}}
async function restoreTh(i){if(!confirm("استرجاع النسخة دي؟ الحالية هتتحفظ في السجل."))return;TH=Object.assign({},THD,THH[i].value);drawTh();await saveTh()}

var CN=null,CP="index",CSE=[],CKY=[],CTX=[],CIM=[];
var CPG=[["index","الرئيسية"],["services","خدماتنا"],["calc","احسب التكلفة"],["gallery","المعرض"],["about","من نحن"],["order","اطلب تشطيب"],["contact","تواصل معنا"]];
async function loadCn(){var r=await getKey("content");CN=r&&r.value&&r.value.pages?r.value:{pages:{}};$("cn_p").innerHTML=CPG.map(function(p){return '<option value="'+p[0]+'">'+p[1]+'</option>'}).join("");loadPageCn();histCn()}
function cnP(){CN.pages[CP]=CN.pages[CP]||{texts:{},imgs:{},order:[],hidden:[]};var P=CN.pages[CP];P.texts=P.texts||{};P.imgs=P.imgs||{};P.hidden=P.hidden||[];P.order=(P.order||[]).filter(function(x){return CKY.indexOf(x)>=0});CKY.forEach(function(x){if(P.order.indexOf(x)<0)P.order.push(x)});return P}
async function loadPageCn(){CP=$("cn_p").value||"index";$("cn_v").href=CP+".html";$("cn_msg").textContent="";
try{var t=await (await fetch(CP+".html?_="+Date.now())).text();var doc=new DOMParser().parseFromString(t,"text/html");CSE=SkyC.secs(doc);CKY=SkyC.keys(CSE)}catch(e){$("cn_s").innerHTML="<p>تعذر تحميل الصفحة</p>";return}
drawCn();pvDraft("cn")}
function drawCn(){var P=cnP();
$("cn_s").innerHTML=P.order.map(function(k,i){return '<div class="cnr"><span>'+esc(k)+'</span><button class="g" onclick="mvCn('+i+',-1)">↑</button><button class="g" onclick="mvCn('+i+',1)">↓</button><label><input type="checkbox" '+(P.hidden.indexOf(k)<0?"checked":"")+' onchange="hdCn('+i+',this.checked)"> ظاهر</label></div>'}).join("");
CTX=[];CIM=[];var h="",seen={},seenI={};
CKY.forEach(function(k,si){var ns=SkyC.nodes(CSE[si]),rows="";ns.forEach(function(n){var t=n.nodeValue.trim();if(seen[t])return;seen[t]=1;var idx=CTX.push(t)-1;var v=P.texts[t]!=null?P.texts[t]:t;rows+='<div class="cnr"><textarea rows="'+(t.length>70?3:1)+'" oninput="cnT('+idx+',this.value)">'+esc(v)+'</textarea></div>'});
if(rows)h+='<div class="cnh">'+esc(k)+'</div>'+rows});
$("cn_t").innerHTML=h||"<p>لا توجد نصوص قابلة للتعديل.</p>";
var hi="";CKY.forEach(function(k,si){SkyC.imgs(CSE[si]).forEach(function(im){var s=im.getAttribute("src");if(seenI[s])return;seenI[s]=1;var idx=CIM.push(s)-1;var v=P.imgs[s]||s;hi+='<div class="cnr"><img src="'+esc(v)+'" alt=""><input class="u" dir="ltr" value="'+esc(v)+'" oninput="cnI('+idx+',this.value)"></div>'})});
$("cn_i").innerHTML=hi||"<p>لا توجد صور.</p>"}
function mvCn(i,d){var P=cnP(),j=i+d;if(j<0||j>=P.order.length)return;var t=P.order[i];P.order[i]=P.order[j];P.order[j]=t;drawCn();pvDraft("cn")}
function hdCn(i,on){var P=cnP(),k=P.order[i],x=P.hidden.indexOf(k);if(on&&x>=0)P.hidden.splice(x,1);if(!on&&x<0)P.hidden.push(k);pvDraft("cn")}
function cnT(i,v){var P=cnP(),o=CTX[i];if(v===o)delete P.texts[o];else P.texts[o]=v;pvDraft("cn")}
function cnI(i,v){var P=cnP(),o=CIM[i];if(!v||v===o)delete P.imgs[o];else P.imgs[o]=v;pvDraft("cn")}
function prune(){var P=CN.pages[CP];if(!P)return;if(P.order&&P.order.join("|")===CKY.join("|"))P.order=[];if(!Object.keys(P.texts||{}).length&&!Object.keys(P.imgs||{}).length&&!(P.hidden||[]).length&&!(P.order||[]).length)delete CN.pages[CP]}
async function saveCn(){cnP();prune();var ok=await saveWithHist("content",CN);$("cn_msg").textContent=ok?"تم الحفظ، التعديل ظاهر على الصفحة (ممكن ياخد دقيقة)":"فشل الحفظ";histCn();loadPageCn()}
async function resetCn(){if(!confirm("رجوع الصفحة دي لأصلها؟ النسخة الحالية هتتحفظ في السجل."))return;delete CN.pages[CP];await saveCn();loadPageCn()}
async function histCn(){try{var r=await fetch(SB+"/rest/v1/site_content?key=like.hist:content:*&select=key,value&order=key.desc&limit=15",{headers:hdr()});var d=await r.json();window.CNH=Array.isArray(d)?d:[];$("cn_h").innerHTML=CNH.map(function(x,i){var t=x.key.slice(13);return '<div class="vr"><span>'+esc(new Date(t).toLocaleString("ar-EG"))+'</span><button class="g" onclick="restoreCn('+i+')">استرجاع</button></div>'}).join("")||"<p>لسه مفيش نسخ سابقة.</p>"}catch(e){}}
async function restoreCn(i){if(!confirm("استرجاع النسخة دي؟ الحالية هتتحفظ في السجل."))return;CN=CNH[i].value;await saveCn();loadPageCn()}

var pvT={};
function pvDraft(kind){clearTimeout(pvT[kind]);pvT[kind]=setTimeout(function(){try{if(kind=="cn"){localStorage.setItem("sky_content_draft",JSON.stringify(CN));var f=$("cn_fr");f.src=CP+".html?skypreview=1&_="+Date.now()}else{localStorage.setItem("sky_theme_draft",JSON.stringify(TH));var g=$("th_fr");g.src="index.html?skypreview=1&_="+Date.now()}}catch(e){}},500)}
