var $=function(i){return document.getElementById(i)},D;
async function sha(s){if(!(window.crypto&&crypto.subtle)){var h=5381,i=0;for(;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return "d"+h}var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")}
async function go(){var p=$("pw").value;if(p.length<6){$("err").textContent="٦ أحرف على الأقل";return}
var h=await sha(p),s=localStorage.getItem("sky_pw");if(!s){localStorage.setItem("sky_pw",h)}else if(s!==h){$("err").textContent="كلمة المرور غلط";return}
sessionStorage.setItem("sky_in","1");start()}
function logout(){sessionStorage.removeItem("sky_in");location.reload()}
function start(){$("login").classList.add("hide");$("app").classList.remove("hide");D=skyLoad();render()}
document.querySelectorAll(".side a[data-t]").forEach(function(a){a.onclick=function(){document.querySelectorAll(".side a").forEach(function(x){x.classList.remove("on")});a.classList.add("on");["dash","inq","prj","set"].forEach(function(t){$(t).classList.toggle("hide",t!=a.dataset.t)});render()}});
function save(){skySave(D);render()}
function render(){D=skyLoad();var n=D.inquiries.filter(function(i){return i.status=="جديد"}).length;
$("stats").innerHTML=[["طلبات جديدة",n],["إجمالي الطلبات",D.inquiries.length],["مشاريع منشورة",D.projects.length],["مشاريع بفيديو",D.projects.filter(function(p){return p.video}).length]].map(function(x){return '<div class="stat">'+x[0]+'<b>'+x[1]+'</b></div>'}).join("");
$("last").innerHTML=D.inquiries.slice(0,5).map(function(i){return '<p>'+esc(i.name)+' · '+esc(i.phone)+' · '+esc(i.type)+'</p>'}).join("")||"<p>لا توجد طلبات بعد</p>";
$("ib").innerHTML=D.inquiries.map(function(i,k){return '<tr><td>'+esc(i.name)+'</td><td>'+esc(i.phone)+'</td><td>'+esc(i.type)+'</td><td>'+esc(i.msg)+'</td><td>'+esc(i.date)+'</td><td><select onchange="st('+k+',this.value)">'+["جديد","تم التواصل","تم التعاقد","مرفوض"].map(function(s){return '<option'+(s==i.status?' selected':'')+'>'+s+'</option>'}).join("")+'</select></td><td></td></tr>'}).join("");
$("pb").innerHTML=D.projects.map(function(p,k){return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.area)+'</td><td>'+esc(p.type)+'</td><td><input value="'+esc(p.video)+'" onchange="pv('+k+',this.value)"></td><td><button class="r" onclick="delP('+k+')">حذف</button></td></tr>'}).join("");
var s=D.settings;$("s_name").value=s.name;$("s_tag").value=s.tagline;$("s_phone").value=s.phone;$("s_email").value=s.email;$("s_addr").value=s.address;$("s_wa").value=s.whatsapp||"";$("s_fb").value=D.facebook||"";$("s_about").value=D.about||""}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function st(k,v){D.inquiries[k].status=v;skySave(D)}function pv(k,v){D.projects[k].video=v;skySave(D)}
function addP(){if(!$("pn").value)return;D.projects.push({id:Date.now(),name:$("pn").value,area:$("pa").value,type:$("pt").value,video:$("pv").value});save();$("pn").value=$("pa").value=$("pt").value=""}
function delP(k){if(confirm("متأكد من حذف المشروع؟")){D.projects.splice(k,1);save()}}
function saveS(){D.settings={name:$("s_name").value,tagline:$("s_tag").value,phone:$("s_phone").value,email:$("s_email").value,address:$("s_addr").value,whatsapp:$("s_wa").value};D.facebook=$("s_fb").value;D.about=$("s_about").value;save();alert("تم الحفظ")}
if(sessionStorage.getItem("sky_in"))start();
