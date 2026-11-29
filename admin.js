var $=function(i){return document.getElementById(i)},D,INQ=[];
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
function hdr(){return{apikey:KEY,Authorization:"Bearer "+sessionStorage.getItem("sky_tok"),"Content-Type":"application/json"}}
async function go(){var e=$("em").value.trim(),p=$("pw").value;$("err").textContent="";
try{var r=await fetch(SB+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email:e,password:p})});var d=await r.json();
if(!r.ok||!d.access_token){$("err").textContent="الإيميل أو كلمة المرور غلط";return}
sessionStorage.setItem("sky_tok",d.access_token);sessionStorage.setItem("sky_in","1");start()}catch(x){$("err").textContent="مشكلة في الاتصال"}}
function logout(){sessionStorage.clear();location.reload()}
async function loadInq(){try{var r=await fetch(SB+"/rest/v1/inquiries?select=*&order=created_at.desc",{headers:hdr()});if(r.status==401){logout();return}INQ=await r.json();if(!Array.isArray(INQ))INQ=[]}catch(x){INQ=[]}render()}
var PR=null;
async function loadPr(){try{var r=await fetch(SB+"/rest/v1/site_content?key=eq.prices&select=value",{headers:hdr()});var d=await r.json();PR=(d&&d[0]&&d[0].value&&d[0].value.levels)?d[0].value:JSON.parse(JSON.stringify(SKY_PRICES))}catch(x){PR=JSON.parse(JSON.stringify(SKY_PRICES))}drawPr()}
function drawPr(){$("prb").innerHTML=PR.levels.map(function(l,k){return "<tr><td>"+esc(l.t)+"</td><td><input type=number value=\""+l.min+"\" onchange=\"PR.levels["+k+"].min=+this.value\"></td><td><input type=number value=\""+l.max+"\" onchange=\"PR.levels["+k+"].max=+this.value\"></td><td><input value=\""+esc(l.src)+"\" onchange=\"PR.levels["+k+"].src=this.value\"></td></tr>"}).join("");if(!PR.units)PR.units=JSON.parse(JSON.stringify(SKY_PRICES.units));$("pun").innerHTML=PR.units.map(function(u,k){return "<tr><td>"+esc(u.t)+"</td><td><input type=number min=0 max=100 value=\""+u.pct+"\" onchange=\"PR.units["+k+"].pct=+this.value\"></td></tr>"}).join("");$("pr_up").value=PR.updated||""}
async function savePr(){PR.updated=$("pr_up").value;for(var i=0;i<PR.levels.length;i++){var l=PR.levels[i];if(!(l.min>0&&l.max>=l.min)){$("pr_msg").textContent="راجع الأرقام: 'إلى' لازم يكون أكبر من أو يساوي 'من'";return}}
var h=hdr();h.Prefer="resolution=merge-duplicates";var r=await fetch(SB+"/rest/v1/site_content",{method:"POST",headers:h,body:JSON.stringify({key:"prices",value:PR,updated_at:new Date().toISOString()})});$("pr_msg").textContent=r.ok?"تم الحفظ، المساعد هيستخدم الأسعار الجديدة":"فشل الحفظ ("+r.status+")"}
function start(){$("login").classList.add("hide");$("app").classList.remove("hide");D=skyLoad();loadInq();loadPr()}
document.querySelectorAll(".side a[data-t]").forEach(function(a){a.onclick=function(){document.querySelectorAll(".side a").forEach(function(x){x.classList.remove("on")});a.classList.add("on");["dash","inq","prj","pr","set"].forEach(function(t){$(t).classList.toggle("hide",t!=a.dataset.t)});render()}});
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
