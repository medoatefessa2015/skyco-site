var SGB=function(){return{svc:SKY_DEFAULT.services,rl:SKY_DEFAULT.reels.map(function(u){return{u:u}})}};
function sgId(k){return function(x){return x._k}}
function sgBid(k){return k=="svc"?function(x){return x.t}:function(x){return x.u}}
function sgO(k){CN[k]=CN[k]||{};var o=CN[k];o.ed=o.ed||{};o.order=o.order||[];o.hid=o.hid||[];o.add=o.add||[];return o}
function sgList(k){var o=sgO(k);return skyMerge(SGB()[k],sgBid(k),{add:o.add,order:o.order,hid:[],ed:o.ed})}
function sgLoad(){if(!window.CN||!window.skyMerge)return;sgDraw()}
function sgE(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function sgDraw(){var o=sgO("svc"),id=sgId("svc");document.getElementById("sg_s").innerHTML=sgList("svc").map(function(x,i){var k=id(x);return '<div class="cnr sgr"><div class="sgf"><input value="'+sgE(x.t)+'" onchange="sgEd(\'svc\','+i+',\'t\',this.value)"><textarea onchange="sgEd(\'svc\','+i+',\'d\',this.value)">'+sgE(x.d)+'</textarea></div><button onclick="sgMv(\'svc\','+i+',-1)">↑</button><button onclick="sgMv(\'svc\','+i+',1)">↓</button><label><input type="checkbox" '+(o.hid.indexOf(k)>=0?"checked":"")+' onchange="sgHd(\'svc\','+i+',this.checked)"> إخفاء</label></div>'}).join("");
var r=sgO("rl");document.getElementById("sg_r").innerHTML=sgList("rl").map(function(x,i){return '<div class="cnr sgr"><span dir="ltr" style="overflow:hidden;text-overflow:ellipsis"><a target="_blank" href="'+sgE(x.u)+'">'+sgE(x.u.replace(/^https?:\/\/(www\.)?facebook\.com\//,""))+'</a></span><button onclick="sgMv(\'rl\','+i+',-1)">↑</button><button onclick="sgMv(\'rl\','+i+',1)">↓</button><label><input type="checkbox" '+(r.hid.indexOf(x.u)>=0?"checked":"")+' onchange="sgHd(\'rl\','+i+',this.checked)"> إخفاء</label></div>'}).join("")}
function sgEd(k,i,f,v){var l=sgList(k),x=l[i],o=sgO(k),key=sgId(k)(x);o.ed[key]=Object.assign(o.ed[key]||{},{[f]:v})}
function sgMv(k,i,d){var l=sgList(k),j=i+d;if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;sgO(k).order=l.map(sgId(k));sgDraw()}
function sgHd(k,i,c){var o=sgO(k),key=sgId(k)(sgList(k)[i]),p=o.hid.indexOf(key);if(c&&p<0)o.hid.push(key);if(!c&&p>=0)o.hid.splice(p,1)}
function sgAddS(){var t=document.getElementById("sg_nt").value.trim(),d=document.getElementById("sg_nd").value.trim();if(!t)return;sgO("svc").add.push({t:t,d:d});document.getElementById("sg_nt").value=document.getElementById("sg_nd").value="";sgDraw()}
function sgAddR(){var u=document.getElementById("sg_nu").value.trim();if(!/^https:\/\/(www\.)?facebook\.com\//.test(u)){document.getElementById("sg_msg").textContent="الرابط لازم يكون رابط فيسبوك";return}sgO("rl").add.push({u:u});document.getElementById("sg_nu").value="";sgDraw()}
async function sgSave(){var m=document.getElementById("sg_msg");var ok=await saveWithHist("content",CN);m.textContent=ok?"تم الحفظ والنشر (السجل محفوظ). الموقع بيتحدث خلال دقيقة":"فشل الحفظ";if(window.histCn)histCn()}
