(function(){
var SB="https://yyqrlkuvaqlstybqlzgd.supabase.co",KEY="sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40",WA="201097676491";
var hist=[],busy=false,open=false,box,log,inp,fab;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function say(t,who){var m=el("div","cm "+(who||"bot"),t);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
function chips(){var w=el("div","co");["عايز أعرف تكلفة تشطيب شقة","إيه الفرق بين مستويات التشطيب؟","إزاي أطلب معاينة؟"].forEach(function(q){var b=el("button","",q);b.type="button";b.onclick=function(){w.remove();send(q)};w.appendChild(b)});log.appendChild(w)}
function fail(){var a=el("a","cl","كلّمنا على واتساب");a.href="https://wa.me/"+WA;a.target="_blank";a.rel="noopener";say("حصلت مشكلة مؤقتة في الرد. جرّب تاني بعد شوية أو كلّمنا مباشرة.");log.appendChild(a);log.scrollTop=log.scrollHeight}
function send(t){if(busy)return;busy=true;say(t,"me");hist.push({role:"user",text:t});var w=say("بكتب...");w.classList.add("cw");
var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},30000);
fetch(SB+"/functions/v1/gemini-chat",{method:"POST",signal:ctl.signal,headers:{"Content-Type":"application/json",apikey:KEY},body:JSON.stringify({messages:hist.slice(-10)})}).then(function(r){return r.json()}).then(function(j){clearTimeout(to);busy=false;w.remove();if(j&&j.reply){hist.push({role:"model",text:j.reply});say(j.reply)}else throw 0}).catch(function(){clearTimeout(to);busy=false;w.remove();hist.pop();fail()})}
function build(){var root=el("div","chat");
fab=el("button","cfab","💬");fab.type="button";fab.setAttribute("aria-label","اسأل مساعد سكاي");
box=el("div","cbox");box.hidden=true;
var hd=el("div","chd");hd.appendChild(el("b","","مساعد سكاي (ذكاء اصطناعي)"));var x=el("button","","✕");x.type="button";x.setAttribute("aria-label","إغلاق");hd.appendChild(x);
log=el("div","clog");log.setAttribute("aria-live","polite");
var form=el("form","cfm");inp=el("input");inp.type="text";inp.placeholder="اكتب سؤالك...";inp.setAttribute("aria-label","رسالتك");inp.maxLength=400;
var s=el("button","","إرسال");s.type="submit";form.appendChild(inp);form.appendChild(s);
form.onsubmit=function(e){e.preventDefault();var t=inp.value.trim();if(!t)return;inp.value="";send(t)};
box.appendChild(hd);box.appendChild(log);box.appendChild(form);root.appendChild(box);root.appendChild(fab);document.body.appendChild(root);
function tg(){open=!open;box.hidden=!open;fab.hidden=open&&window.innerWidth<700;if(open&&!log.children.length){say("أهلاً بيك في سكاي للتشطيبات 👋 أنا مساعد آلي بالذكاء الاصطناعي. اسألني عن أي حاجة في التشطيب، وأقدر أحسبلك تكلفة تقريبية لو قلتلي المساحة والمستوى. الأرقام تقديرية دايماً والسعر الدقيق بعد المعاينة.");chips()}if(open)setTimeout(function(){inp.focus()},50)}
fab.onclick=tg;x.onclick=tg;var host=document.getElementById('chatpage');if(host){host.appendChild(box);box.classList.add('inl');box.hidden=false;open=true;x.hidden=true;fab.hidden=true;say('أهلاً بيك في سكاي للتشطيبات 👋 أنا مساعد آلي بالذكاء الاصطناعي. اسألني عن أي حاجة في التشطيب، وأقدر أحسبلك تكلفة تقريبية لو قلتلي المساحة والمستوى. الأرقام تقديرية دايماً والسعر الدقيق بعد المعاينة.');chips()}}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",build);else build()
})();
