(function(){
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40";
var P=window.SKY_PRICES,WA=(window.SKY_DEFAULT&&window.SKY_DEFAULT.settings.whatsapp)||"201097676491";
var hist=[],busy=false,open=false,st={step:0},root,box,log,form,inp;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nf(n){return Math.round(n).toLocaleString("en-US")}
function dig(s){return String(s).replace(/[٠-٩]/g,function(d){return"٠١٢٣٤٥٦٧٨٩".indexOf(d)})}
function say(t,who){var m=el("div","cm "+(who||"bot"),t);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
function opts(list){var w=el("div","co");list.forEach(function(o){var b=el("button","",o[0]);b.type="button";b.onclick=function(){w.remove();say(o[0],"me");o[1]()};w.appendChild(b)});log.appendChild(w);log.scrollTop=log.scrollHeight}
function link(t,h){var a=el("a","cl",t);a.href=h;a.target=h.indexOf("http")==0?"_blank":"_self";a.rel="noopener";log.appendChild(a);log.scrollTop=log.scrollHeight}
function loadPrices(){try{fetch(SB+"/rest/v1/site_content?key=eq.prices&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(j){if(j&&j[0]&&j[0].value&&j[0].value.levels&&j[0].value.levels.length)P=j[0].value}).catch(function(){})}catch(e){}}
function menu(){opts([["احسب تكلفة تشطيب تقريبية",startEst],["أنواع التشطيب (اقتصادي، لوكس...)",levelsInfo],["إزاي أطلب؟",howOrder],["كلّم حد على واتساب",wa]])}
function wa(txt){say("تقدر تكلمنا مباشرة وفريقنا يرد عليك.");link("افتح واتساب","https://wa.me/"+WA+(typeof txt=="string"&&txt?"?text="+encodeURIComponent(txt):""));more()}
function more(){setTimeout(function(){say("تحب أساعدك في حاجة تانية؟");menu()},400)}
function howOrder(){say("سجّل طلبك من صفحة الطلب أو ابعتلنا على واتساب، وفريقنا هيتواصل معاك ويتفق على التفاصيل.");link("صفحة الطلب","order.html");more()}
function levelsInfo(){say("مستويات التشطيب في مصر أسماء بتستخدمها السوق (اقتصادي، لوكس، سوبر لوكس، ألترا لوكس) ومفيش كود مصري بيعرّفها، فالمواصفات المكتوبة في العقد هي اللي بتحدد الجودة. أسعار المتر التقريبية حالياً:");
P.levels.forEach(function(l){say(l.t+": من "+nf(l.min)+" إلى "+nf(l.max)+" جنيه للمتر")});say("الأرقام استرشادية ومش عرض سعر.");more()}
function startEst(){st={step:1};say("تمام. مساحة الوحدة كام متر مربع؟ اكتب الرقم (مثلاً 120).");inp.focus()}
function askLevel(){st.step=2;say("اختار مستوى التشطيب:");opts(P.levels.map(function(l){return[l.t,function(){st.lv=l;askRooms()}]}))}
function askRooms(){st.step=3;say("كام أوضة نوم في الوحدة؟ (اكتب رقم، أو اكتب 0 لو مش عارف)");inp.focus()}
function result(){st.step=0;var l=st.lv,a=st.area,lo=l.min*a,hi=l.max*a;
say("تكلفة تشطيب تقريبية لوحدة "+nf(a)+" م² بمستوى "+l.t+(st.rooms?" ("+st.rooms+" أوض نوم)":"")+": من "+nf(lo)+" إلى "+nf(hi)+" جنيه مصري.");
say("الحساب: من "+nf(l.min)+" إلى "+nf(l.max)+" جنيه للمتر × المساحة. ده تقدير تقريبي بس، ومش بيشمل المطبخ والأجهزة والتكييفات والأثاث. السعر الدقيق بيتحدد بعد معاينة ومواصفات متفق عليها.");
say("مصدر الأسعار: "+l.src+(P.updated?" — تحديث "+P.updated:"")+".");
link("سجّل طلب للحصول على سعر دقيق","order.html");
link("ابعت التفاصيل على واتساب","https://wa.me/"+WA+"?text="+encodeURIComponent("عايز سعر تشطيب دقيق: مساحة "+a+" م²، مستوى "+l.t+(st.rooms?"، "+st.rooms+" أوض نوم":"")));
more()}
function guess(t){var n=dig(t).match(/(\d+(?:\.\d+)?)/),L=null;
P.levels.slice().reverse().forEach(function(l){if(!L&&t.indexOf(l.t)>-1)L=l});
if(!L){if(/الترا|ألترا/.test(t))L=P.levels[3];else if(/سوبر/.test(t))L=P.levels[2];else if(/لوكس/.test(t))L=P.levels[1];else if(/اقتصاد/.test(t))L=P.levels[0]}return{n:n?parseFloat(n[1]):0,L:L}}
function free(t){var g=guess(t);
if(/واتس|كلم|اتصل|موبايل|رقم/.test(t))return wa();
if(/(سعر|تكلف|كام|بكام|حساب|تقدير|متر)/.test(t)||g.n){if(g.n>=20&&g.n<=5000&&g.L){st={step:3,area:g.n,lv:g.L,rooms:0};return result()}
if(g.n>=20&&g.n<=5000){st={step:1};return setArea(g.n)}return startEst()}
if(/مستوى|لوكس|اقتصاد|نوع/.test(t))return levelsInfo();
if(/اطلب|طلب|احجز|معاين|ازاي/.test(t))return howOrder();
if(/عنوان|فين|مكان|موقع/.test(t)){say("عنوانا: الشيخ زايد، الحي التاسع، فيلا 35، الجيزة.");return more()}
say("مش متأكد إني فهمت. أقدر أحسبلك تكلفة تقريبية، أو أوصلك بفريقنا على واتساب.");menu()}
function ai(t){if(busy)return;busy=true;hist.push({role:"user",text:t});var w=say("بكتب...");w.classList.add("cw");
var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},25000);
fetch(SB+"/functions/v1/gemini-chat",{method:"POST",signal:ctl.signal,headers:{"Content-Type":"application/json",apikey:KEY},body:JSON.stringify({messages:hist.slice(-10)})}).then(function(r){return r.json()}).then(function(j){clearTimeout(to);busy=false;w.remove();if(j&&j.reply){hist.push({role:"model",text:j.reply});say(j.reply);log.scrollTop=log.scrollHeight}else throw 0}).catch(function(){clearTimeout(to);busy=false;w.remove();hist.pop();free(t)})}
function setArea(n){st.area=n;askLevel()}
function submit(e){e.preventDefault();var t=inp.value.trim();if(!t)return;inp.value="";say(t,"me");
if(st.step==1){var n=parseFloat((dig(t).match(/\d+(?:\.\d+)?/)||[0])[0]);if(n<20||n>5000){say("اكتب مساحة منطقية بالمتر المربع من 20 لـ 5000.");return}return setArea(n)}
if(st.step==3){var r=parseInt((dig(t).match(/\d+/)||[0])[0],10);st.rooms=r>0&&r<20?r:0;return result()}
ai(t)}
function build(){root=el("div","chat");
var fab=el("button","cfab","💬");fab.type="button";fab.setAttribute("aria-label","اسأل مساعد سكاي");
box=el("div","cbox");box.hidden=true;
var hd=el("div","chd");hd.appendChild(el("b","","مساعد سكاي"));var x=el("button","","✕");x.type="button";x.setAttribute("aria-label","إغلاق");hd.appendChild(x);
log=el("div","clog");log.setAttribute("aria-live","polite");
form=el("form","cfm");inp=el("input");inp.type="text";inp.placeholder="اكتب سؤالك...";inp.setAttribute("aria-label","رسالتك");inp.maxLength=200;
var s=el("button","","إرسال");s.type="submit";form.appendChild(inp);form.appendChild(s);form.onsubmit=submit;
box.appendChild(hd);box.appendChild(log);box.appendChild(form);root.appendChild(box);root.appendChild(fab);document.body.appendChild(root);
function tg(){open=!open;box.hidden=!open;fab.hidden=open&&window.innerWidth<600;if(open&&!log.children.length){say("أهلاً بيك في سكاي للتشطيبات 👋 أنا المساعد الآلي. أقدر أحسبلك تكلفة تشطيب تقريبية وأجاوب على أسئلتك. الأرقام اللي بقولها تقديرية دايماً.");menu()}}
fab.onclick=tg;x.onclick=tg}
function init(){loadPrices();build()}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init()
})();
