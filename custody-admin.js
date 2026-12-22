/* العهدة داخل برنامج المحاسبة — لوحة الأدمن (طبقة محمد) v2 */
(function(){
'use strict';
var SB='https://yyqrlkuvaqlstybqlzgd.supabase.co';
var KEY='sb_publishable_tE9LHc0TBZHUW70kwH2wzw_S3pTbi40';
var DOM='@ledger.skyco.dpdns.org';
var SS='custody_sess_v2';
var S=null,MEM=[],E=[],INV={},me=null,view='list',cur=null,curE=null,busy=false;

function $(s,r){return (r||document).querySelector(s)}
function el(t,c,h){var d=document.createElement(t);if(c)d.className=c;if(h!=null)d.innerHTML=h;return d}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fm(n){n=Math.round((+n||0)*100)/100;return n.toLocaleString('en-US',{maximumFractionDigits:2})}
function dstr(s){if(!s)return '';var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var LBL={c:'عهدة مستلمة',e:'مصروف',r:'رديت فلوس'};

function loadSess(){try{S=JSON.parse(localStorage.getItem(SS)||'null')}catch(e){S=null}return S}
function saveSess(){try{if(S)localStorage.setItem(SS,JSON.stringify(S))}catch(e){}}
async function refresh(){
  if(!S||!S.rt)throw new Error('no');
  var r=await fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:S.rt})});
  if(!r.ok)throw new Error('expired');
  var d=await r.json();
  S={at:d.access_token,rt:d.refresh_token,exp:d.expires_at,uid:d.user.id,un:S.un};
  saveSess();
}
async function login(u,p){
  var em=u.indexOf('@')>0?u:(u+DOM);
  var r=await fetch(SB+'/auth/v1/token?grant_type=password',{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:p})});
  var d=await r.json().catch(function(){return {}});
  if(!r.ok)throw new Error(d.error_description||d.msg||'بيانات الدخول غلط');
  S={at:d.access_token,rt:d.refresh_token,exp:d.expires_at,uid:d.user.id,un:u};
  saveSess();
}
async function api(path,opt,again){
  opt=opt||{};
  if(!S)throw new Error('login');
  if(S.exp&&S.exp*1000-Date.now()<90000){try{await refresh()}catch(e){}}
  var h=Object.assign({'apikey':KEY,'Authorization':'Bearer '+S.at},opt.headers||{});
  if(opt.body)h['Content-Type']='application/json';
  var r=await fetch(SB+path,{method:opt.method||'GET',headers:h,body:opt.body});
  if(r.status===401&&!again){await refresh();return api(path,opt,1)}
  var t=await r.text();
  if(!r.ok){var m=t;try{m=JSON.parse(t).message||t}catch(e){}throw new Error(m)}
  return t?JSON.parse(t):null;
}
async function rpc(fn,args){return api('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(args||{})})}
async function invUrl(path){
  var d=await api('/storage/v1/object/sign/custody-invoices/'+path,{method:'POST',body:JSON.stringify({expiresIn:3600})});
  var su=d&&(d.signedURL||d.signedUrl);
  if(!su)throw new Error('no url');
  return su.indexOf('http')===0?su:SB+'/storage/v1'+su;
}

async function loadAll(){
  MEM=await api('/rest/v1/custody_members?select=user_id,email,username,full_name,role,active&order=created_at.asc')||[];
  E=await api('/rest/v1/custody_entries?select=id,holder_id,created_by,type,amt,fee,pm,edate,src,cat,site,note,contractor,acc_voided,acc_void_reason&order=edate.desc,created_at.desc&limit=20000')||[];
  try{var iv=await api('/rest/v1/custody_invoices?select=entry_id,path&limit=20000')||[];INV={};iv.forEach(function(i){if(i&&i.entry_id)INV[i.entry_id]=i.path})}catch(e){INV={}}
  me=null;for(var i=0;i<MEM.length;i++)if(MEM[i].user_id===S.uid)me=MEM[i];
}
function bal(id){
  var c=0,e=0,r=0;
  for(var i=0;i<E.length;i++){var x=E[i];if(x.holder_id!==id)continue;
    if(x.type==='c')c+=+x.amt||0;else if(x.type==='e')e+=+x.amt||0;else if(x.type==='r')r+=+x.amt||0;}
  return {c:c,e:e,r:r,bal:c-e-r};
}
function totals(){var c=0,e=0,r=0;for(var i=0;i<MEM.length;i++){if(MEM[i].active===false)continue;var b=bal(MEM[i].user_id);c+=b.c;e+=b.e;r+=b.r}return {c:c,e:e,r:r,bal:c-e-r}}
function memName(id){for(var i=0;i<MEM.length;i++)if(MEM[i].user_id===id)return MEM[i].full_name||MEM[i].username||'—';return '—'}
function byId(id){for(var i=0;i<E.length;i++)if(E[i].id===id)return E[i];return null}

var CSS=[
'.cxa{position:fixed;inset:0;z-index:9999;background:#f4f7fc;display:flex;flex-direction:column;font-family:inherit;color:#16233d}',
'.cxa *{box-sizing:border-box}',
'.cxa-h{background:linear-gradient(135deg,#22335f,#131c36);color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 2px 10px rgba(19,28,54,.25)}',
'.cxa-h b{font-size:16px}',
'.cxa-h .sp{flex:1}',
'.cxa-h button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:10px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer}',
'.cxa-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 30px}',
'.cxa-sum{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px}',
'.cxa-k{background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 3px rgba(19,28,54,.10)}',
'.cxa-k .l{font-size:11.5px;color:#5b6b8c;margin-bottom:4px}',
'.cxa-k .v{font-size:19px;font-weight:800;letter-spacing:-.3px}',
'.cxa-k.navy{background:linear-gradient(150deg,#22335f,#131c36);color:#fff}',
'.cxa-k.navy .l{color:#c9d4ea}',
'.cxa-k.navy .v{color:#f9c83d}',
'.cxa-card{background:#fff;border-radius:14px;padding:12px 13px;margin-bottom:10px;box-shadow:0 1px 3px rgba(19,28,54,.10);cursor:pointer}',
'.cxa-row{display:flex;align-items:center;gap:10px}',
'.cxa-av{width:34px;height:34px;border-radius:50%;background:#e8eefb;color:#22335f;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}',
'.cxa-nm{flex:1;font-size:14px;font-weight:700}',
'.cxa-nm small{display:block;font-weight:400;font-size:11px;color:#7a879f;margin-top:2px}',
'.cxa-am{font-size:15px;font-weight:800;direction:ltr}',
'.cxa-am.neg{color:#c0392b}',
'.cxa-am.pos{color:#1c7a4d}',
'.cxa-mini{display:flex;gap:12px;font-size:11px;color:#7a879f;margin-top:8px;border-top:1px solid #eef2f9;padding-top:7px}',
'.cxa-mini b{color:#3c4a68;font-weight:700}',
'.cxa-tr{background:#fff;border-radius:12px;padding:11px 12px;margin-bottom:8px;box-shadow:0 1px 2px rgba(19,28,54,.08);cursor:pointer}',
'.cxa-tr .t1{display:flex;gap:8px;align-items:baseline}',
'.cxa-tr .t1 .ty{font-size:11px;padding:2px 7px;border-radius:99px;font-weight:700}',
'.cxa-tr .t1 .ty.c{background:#e7f4ec;color:#1c7a4d}',
'.cxa-tr .t1 .ty.e{background:#fdeaea;color:#c0392b}',
'.cxa-tr .t1 .ty.r{background:#eef2f9;color:#3c4a68}',
'.cxa-tr .t1 .dt{font-size:11px;color:#8b97ae;margin-inline-start:auto}',
'.cxa-tr .t2{font-size:15px;font-weight:800;margin-top:3px;direction:ltr;text-align:right}',
'.cxa-tr .t3{font-size:11.5px;color:#6b7893;margin-top:3px;line-height:1.5}',
'.cxa-tr.void{background:#fbfbfd}',
'.cxa-badge{display:inline-block;background:#fdeaea;color:#c0392b;font-size:10.5px;font-weight:700;border-radius:99px;padding:2px 8px;margin-top:5px}',
'.cxa-f{position:sticky;bottom:0;background:#fff;border-top:1px solid #e6ecf6;padding:10px 14px;display:flex;gap:8px}',
'.cxa-btn{flex:1;background:linear-gradient(135deg,#22335f,#131c36);color:#fff;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}',
'.cxa-btn.gold{background:linear-gradient(135deg,#f9c83d,#e0a800);color:#22335f}',
'.cxa-btn.ghost{background:#eef2f9;color:#22335f}',
'.cxa-btn.danger{background:#fdeaea;color:#c0392b}',
'.cxa-in{width:100%;padding:11px 12px;border:1px solid #dbe3f1;border-radius:11px;font:inherit;font-size:14px;background:#fff;margin-bottom:9px}',
'.cxa-lb{font-size:12px;color:#5b6b8c;margin-bottom:5px;font-weight:700}',
'.cxa-empty{text-align:center;color:#8b97ae;font-size:13px;padding:30px 10px}',
'.cxa-login{max-width:340px;margin:8vh auto;background:#fff;border-radius:16px;padding:20px;box-shadow:0 6px 24px rgba(19,28,54,.14)}',
'.cxa-login h3{margin:0 0 4px;font-size:17px;color:#22335f}',
'.cxa-login p{margin:0 0 14px;font-size:12.5px;color:#6b7893}',
'.cxa-err{background:#fdeaea;color:#c0392b;border-radius:10px;padding:9px 11px;font-size:12.5px;margin-bottom:10px;display:none}',
'.cxa-back{background:none;border:0;color:#22335f;font:inherit;font-size:13px;font-weight:700;padding:0 0 10px;cursor:pointer}',
'.cxa-ph{width:100%;border-radius:12px;background:#fff;border:1px dashed #cfd9ea;padding:10px;display:grid;place-items:center;min-height:120px;color:#8b97ae;font-size:12px;margin-bottom:12px;overflow:hidden}',
'.cxa-ph img{max-width:100%;border-radius:8px;display:block}',
'.cxa-kv{background:#fff;border-radius:12px;padding:12px;margin-bottom:10px;box-shadow:0 1px 2px rgba(19,28,54,.08)}',
'.cxa-kv div{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0;border-bottom:1px solid #f1f4fa}',
'.cxa-kv div:last-child{border:0}',
'.cxa-kv span:first-child{color:#7a879f;font-size:12px}'
].join('');
function css(){if($('#cxa-css'))return;var s=el('style');s.id='cxa-css';s.textContent=CSS;document.head.appendChild(s)}

function root(){
  var r=$('#cxa');if(r)return r;
  css();
  r=el('div','cxa');r.id='cxa';r.dir='rtl';
  r.innerHTML='<div class="cxa-h"><b>العهدة</b><span class="sp"></span><button id="cxa-x">إغلاق</button></div><div class="cxa-b" id="cxa-b"></div>';
  document.body.appendChild(r);
  $('#cxa-x').onclick=function(){close()};
  return r;
}
function close(){var r=$('#cxa');if(r)r.remove();view='list';cur=null;curE=null;try{history.back()}catch(e){}}
function head(t,sub){
  return '<button class="cxa-back" id="cxa-bk">‹ رجوع</button>'+'<div style="font-size:18px;font-weight:800;margin-bottom:2px">'+esc(t)+'</div>'+(sub?'<div style="font-size:12px;color:#7a879f;margin-bottom:12px">'+esc(sub)+'</div>':'<div style="height:10px"></div>');
}
function paint(){
  var b=$('#cxa-b');if(!b)return;
  if(!S){b.innerHTML=loginH();wireLogin();return}
  if(view==='list'){b.innerHTML=listH();wireList()}
  else if(view==='eng'){b.innerHTML=engH();wireEng()}
  else if(view==='add'){b.innerHTML=addH();wireAdd()}
  else if(view==='entry'){b.innerHTML=entryH();wireEntry()}
  else if(view==='edit'){b.innerHTML=editH();wireEdit()}
}
function loginH(){
  return '<div class="cxa-login"><h3>دخول العهدة</h3><p>بنفس حساب عهدتي (اسم المستخدم وكلمة السر)</p><div class="cxa-err" id="cxa-e"></div>'+
  '<div class="cxa-lb">المستخدم</div><input class="cxa-in" id="cxa-u" autocomplete="username">'+
  '<div class="cxa-lb">كلمة السر</div><input class="cxa-in" id="cxa-p" type="password" autocomplete="current-password">'+
  '<button class="cxa-btn" id="cxa-go" style="width:100%">دخول</button></div>';
}
function wireLogin(){
  $('#cxa-go').onclick=async function(){
    var u=$('#cxa-u').value.trim(),p=$('#cxa-p').value;if(!u||!p)return;
    this.disabled=true;this.textContent='بيدخل...';
    try{await login(u,p);await loadAll();view='list';paint()}
    catch(e){var x=$('#cxa-e');x.style.display='block';x.textContent=e.message;this.disabled=false;this.textContent='دخول'}
  };
}
function listH(){
  var t=totals(),h='<div class="cxa-sum">';
  h+='<div class="cxa-k navy"><div class="l">إجمالي العهدة مع المهندسين</div><div class="v">'+fm(t.bal)+'</div></div>';
  h+='<div class="cxa-k"><div class="l">استلموا</div><div class="v">'+fm(t.c)+'</div></div>';
  h+='<div class="cxa-k"><div class="l">صرفوا</div><div class="v" style="color:#c0392b">'+fm(t.e)+'</div></div>';
  h+='<div class="cxa-k"><div class="l">ردّوا</div><div class="v">'+fm(t.r)+'</div></div>';
  h+='</div>';
  var eng=MEM.filter(function(m){return m.active!==false});
  if(!eng.length)return h+'<div class="cxa-empty">مفيش مهندسين مسجلين</div>';
  h+=eng.map(function(m){
    var b=bal(m.user_id),n=m.full_name||m.username||'—';
    return '<div class="cxa-card" data-id="'+esc(m.user_id)+'"><div class="cxa-row"><div class="cxa-av">'+esc(String(n).split('/').pop().trim().slice(0,2))+'</div>'+
    '<div class="cxa-nm">'+esc(n)+'<small>'+esc(m.username||'')+'</small></div>'+
    '<div class="cxa-am '+(b.bal<0?'neg':'pos')+'">'+(b.bal<0?'-':'')+fm(Math.abs(b.bal))+'</div></div>'+
    '<div class="cxa-mini"><span>استلم <b>'+fm(b.c)+'</b></span><span>صرف <b>'+fm(b.e)+'</b></span><span>رد <b>'+fm(b.r)+'</b></span></div></div>';
  }).join('');
  return h;
}
function wireList(){
  Array.prototype.forEach.call(document.querySelectorAll('#cxa-b .cxa-card'),function(c){
    c.onclick=function(){cur=c.getAttribute('data-id');view='eng';paint();try{history.pushState({cxa:1},'')}catch(e){}};
  });
}
function engH(){
  var n=memName(cur),b=bal(cur);
  var list=E.filter(function(x){return x.holder_id===cur}).slice(0,120);
  var h=head(n,'الرصيد الحالي: '+fm(Math.abs(b.bal))+(b.bal<0?' (عليه)':' ليه'));
  h+='<div class="cxa-sum"><div class="cxa-k"><div class="l">استلم</div><div class="v">'+fm(b.c)+'</div></div><div class="cxa-k"><div class="l">صرف</div><div class="v" style="color:#c0392b">'+fm(b.e)+'</div></div></div>';
  h+='<div style="padding:0 0 12px"><button class="cxa-btn gold" id="cxa-add">+ حركة جديدة</button></div>';
  h+=list.length?list.map(trH).join(''):'<div class="cxa-empty">مفيش حركات</div>';
  return h;
}
function trH(x){
  var det=[];
  if(x.cat)det.push(esc(x.cat));
  if(x.site)det.push('موقع: '+esc(x.site));
  if(x.contractor)det.push('مقاول: '+esc(x.contractor));
  if(x.src)det.push(esc(x.src));
  if(x.note)det.push(esc(x.note));
  return '<div class="cxa-tr'+(x.acc_voided?' void':'')+'" data-e="'+esc(x.id)+'"><div class="t1"><span class="ty '+esc(x.type)+'">'+esc(LBL[x.type]||x.type)+'</span><span class="dt">'+esc(dstr(x.edate))+'</span></div>'+
  '<div class="t2">'+fm(x.amt)+'</div>'+(det.length?'<div class="t3">'+det.join(' · ')+'</div>':'')+
  (x.acc_voided?'<div class="cxa-badge">ملغاة من المحاسبي'+(x.acc_void_reason?': '+esc(x.acc_void_reason):'')+'</div>':'')+
  (INV[x.id]?'<div class="t3" style="color:#22335f">📷 فيها صورة فاتورة</div>':'')+'</div>';
}
function wireEng(){
  $('#cxa-bk').onclick=function(){view='list';cur=null;paint();try{history.back()}catch(e){}};
  $('#cxa-add').onclick=function(){view='add';paint();try{history.pushState({cxa:2},'')}catch(e){}};
  Array.prototype.forEach.call(document.querySelectorAll('#cxa-b .cxa-tr'),function(r){
    r.onclick=function(){curE=r.getAttribute('data-e');view='entry';paint();try{history.pushState({cxa:3},'')}catch(e){}};
  });
}
function entryH(){
  var x=byId(curE);if(!x)return head('حركة','مش موجودة');
  var h=head(LBL[x.type]||x.type,fm(x.amt)+' ج · '+dstr(x.edate));
  h+='<div class="cxa-ph" id="cxa-ph">'+(INV[x.id]?'بيحمّل الصورة...':'<span>مفيش صورة فاتورة للحركة دي</span>')+'</div>';
  var kv=[['المبلغ',fm(x.amt)+' ج'],['التاريخ',dstr(x.edate)],['البند',x.cat||'—'],['الموقع',x.site||'—'],['المقاول',x.contractor||'—'],['من/إلى',x.src||'—'],['ملاحظة',x.note||'—']];
  if(x.acc_voided)kv.push(['الحالة','ملغاة من المحاسبي'+(x.acc_void_reason?': '+x.acc_void_reason:'')]);
  h+='<div class="cxa-kv">'+kv.map(function(p){return '<div><span>'+esc(p[0])+'</span><span style="font-weight:700">'+esc(p[1])+'</span></div>'}).join('')+'</div>';
  h+='<div style="display:flex;gap:8px;margin-top:4px"><button class="cxa-btn" id="cxa-ed">تعديل</button><button class="cxa-btn danger" id="cxa-del">حذف</button></div>';
  h+='<div class="cxa-err" id="cxa-e3" style="margin-top:10px"></div>';
  return h;
}
function wireEntry(){
  $('#cxa-bk').onclick=function(){view='eng';paint();try{history.back()}catch(e){}};
  var x=byId(curE);
  if(x&&INV[x.id]){
    invUrl(INV[x.id]).then(function(src){
      var p=$('#cxa-ph');if(!p)return;
      p.innerHTML='<img src="'+src+'" alt="">';
    }).catch(function(){var p=$('#cxa-ph');if(p)p.innerHTML='<span>الصورة مش متاحة</span>'});
  }
  $('#cxa-ed').onclick=function(){view='edit';paint();try{history.pushState({cxa:4},'')}catch(e){}};
  $('#cxa-del').onclick=async function(){
    var y=byId(curE);if(!y)return;
    if(!confirm('تأكيد حذف الحركة ('+(LBL[y.type]||y.type)+' · '+fm(y.amt)+' ج)؟ الحذف نهائي.'))return;
    this.disabled=true;this.textContent='بيحذف...';
    try{await api('/rest/v1/custody_entries?id=eq.'+encodeURIComponent(curE),{method:'DELETE'});await loadAll();view='eng';paint();try{history.back()}catch(e){}}
    catch(e){var b=$('#cxa-e3');if(b){b.style.display='block';b.textContent=e.message}this.disabled=false;this.textContent='حذف'}
  };
}
function editH(){
  var x=byId(curE);if(!x)return head('تعديل','مش موجودة');
  var h=head('تعديل حركة',memName(x.holder_id));
  h+='<div class="cxa-lb">المبلغ</div><input class="cxa-in" id="e-am" type="number" step="0.01" value="'+esc(x.amt)+'">';
  h+='<div class="cxa-lb">التاريخ</div><input class="cxa-in" id="e-dt" type="date" value="'+esc(String(x.edate||'').slice(0,10))+'">';
  h+='<div class="cxa-lb">البند</div><input class="cxa-in" id="e-ct" value="'+esc(x.cat||'')+'">';
  h+='<div class="cxa-lb">الموقع</div><input class="cxa-in" id="e-st" value="'+esc(x.site||'')+'">';
  h+='<div class="cxa-lb">من/إلى</div><input class="cxa-in" id="e-sr" value="'+esc(x.src||'')+'">';
  h+='<div class="cxa-lb">ملاحظة</div><input class="cxa-in" id="e-nt" value="'+esc(x.note||'')+'">';
  h+='<div class="cxa-err" id="cxa-e4"></div>';
  h+='<div style="display:flex;gap:8px"><button class="cxa-btn" id="e-save">حفظ</button><button class="cxa-btn ghost" id="e-cancel">إلغاء</button></div>';
  return h;
}
function wireEdit(){
  $('#e-cancel').onclick=function(){view='entry';paint();try{history.back()}catch(e){}};
  $('#e-save').onclick=async function(){
    var amt=parseFloat($('#e-am').value),dt=$('#e-dt').value,er=$('#cxa-e4');
    er.style.display='none';
    if(!(amt>0)){er.style.display='block';er.textContent='اكتب المبلغ';return}
    if(!dt){er.style.display='block';er.textContent='اختار التاريخ';return}
    var o={amt:Math.round(amt*100)/100,edate:dt,cat:($('#e-ct').value||'').trim(),site:($('#e-st').value||'').trim(),src:($('#e-sr').value||'').trim(),note:($('#e-nt').value||'').trim(),updated_at:new Date().toISOString()};
    this.disabled=true;this.textContent='بيتحفظ...';
    try{
      await api('/rest/v1/custody_entries?id=eq.'+encodeURIComponent(curE),{method:'PATCH',headers:{'Prefer':'return=minimal'},body:JSON.stringify(o)});
      await loadAll();view='entry';paint();try{history.back()}catch(e){}
    }catch(e){er.style.display='block';er.textContent=e.message;this.disabled=false;this.textContent='حفظ'}
  };
}
function addH(){
  var h=head('حركة جديدة',memName(cur));
  h+='<div class="cxa-lb">النوع</div><select class="cxa-in" id="cxa-ty"><option value="e">مصروف</option><option value="c">عهدة مستلمة</option><option value="r">رديت فلوس</option></select>';
  h+='<div class="cxa-lb">المبلغ</div><input class="cxa-in" id="cxa-am" type="number" inputmode="decimal" step="0.01" placeholder="0">';
  h+='<div class="cxa-lb">التاريخ</div><input class="cxa-in" id="cxa-dt" type="date" value="'+today()+'">';
  h+='<div class="cxa-lb">البند</div><select class="cxa-in" id="cxa-ct"><option value="">—</option><option>فاتورة</option><option>دفعة مقاول</option><option>عمالة</option><option>مشتريات بدون فاتورة</option></select>';
  h+='<div class="cxa-lb">الموقع / المشروع</div><input class="cxa-in" id="cxa-st" placeholder="اسم الموقع">';
  h+='<div class="cxa-lb" id="cxa-rcvl" hidden>رديتها لمين</div><select class="cxa-in" id="cxa-rcv" hidden><option value="">— اختار المهندس اللي استلم —</option>'+MEM.filter(function(m){return m.active!==false}).map(function(m){return '<option value="'+esc(m.user_id)+'">'+esc(m.full_name||m.username)+'</option>'}).join('')+'<option value="__other__">الخزنة أو شخص تاني (اكتب الاسم)</option></select>';
  h+='<div class="cxa-lb" id="cxa-srl">من/إلى</div><input class="cxa-in" id="cxa-sr" placeholder="مثال: خزنة الشركة">';
  h+='<div class="cxa-lb">ملاحظة</div><input class="cxa-in" id="cxa-nt">';
  h+='<div class="cxa-err" id="cxa-e2"></div>';
  h+='<div><button class="cxa-btn" id="cxa-save" style="width:100%">حفظ</button></div>';
  return h;
}
function wireAdd(){
  $('#cxa-bk').onclick=function(){view='eng';paint();try{history.back()}catch(e){}};
  var cxaTy=$('#cxa-ty'),cxaRcv=$('#cxa-rcv');
  function cxaTyT(){
    var isR=cxaTy.value==='r';
    $('#cxa-rcvl').hidden=!isR;cxaRcv.hidden=!isR;
    var other=isR&&cxaRcv.value!=='__other__';
    $('#cxa-srl').hidden=other;$('#cxa-sr').hidden=other;
  }
  cxaTy.onchange=cxaTyT;cxaRcv.onchange=cxaTyT;cxaTyT();
  $('#cxa-save').onclick=async function(){
    var amt=parseFloat($('#cxa-am').value),dt=$('#cxa-dt').value,ty=$('#cxa-ty').value;
    var e2=$('#cxa-e2');e2.style.display='none';
    if(!(amt>0)){e2.style.display='block';e2.textContent='اكتب المبلغ';return}
    if(!dt){e2.style.display='block';e2.textContent='اختار التاريخ';return}
    var rcv=(($('#cxa-rcv')||{}).value||'');
    var sr=($('#cxa-sr').value||'').trim();
    if(ty==='r'&&rcv&&rcv!=='__other__'){
      if(rcv===cur){e2.style.display='block';e2.textContent='مينفعش ترد العهدة لنفس المهندس';return}
      if(!MEM.filter(function(m){return m.user_id===rcv&&m.active!==false}).length){e2.style.display='block';e2.textContent='المهندس ده مش من الفريق النشط';return}
      sr='رد إلى '+memName(rcv);
    }
    var o={holder_id:cur,created_by:S.uid,type:ty,amt:Math.round(amt*100)/100,edate:dt,
      src:sr,pm:'cash',fee:0,
      cat:ty==='e'?($('#cxa-ct').value||'').trim():'',
      contractor:'',site:ty==='e'?($('#cxa-st').value||'').trim():'',
      note:($('#cxa-nt').value||'').trim()};
    this.disabled=true;this.textContent='بيتحفظ...';
    try{
      var id=null;
      if(ty==='r'&&rcv&&rcv!=='__other__'){
        var pref='TR-'+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*90+10),insP=null;
        try{
          insP=await api('/rest/v1/custody_entries',{method:'POST',headers:{'Prefer':'return=representation'},body:JSON.stringify(Object.assign({},o,{ref:pref+'1'}))});
          await api('/rest/v1/custody_entries',{method:'POST',headers:{'Prefer':'return=minimal'},body:JSON.stringify({holder_id:rcv,created_by:S.uid,type:'c',amt:o.amt,edate:dt,src:'رد من '+memName(cur),note:o.note,pm:'cash',fee:0,cat:'',site:'',contractor:'',ref:pref+'2'})});
          id=insP&&insP[0]&&insP[0].id;
        }catch(pe){
          var oid=insP&&insP[0]&&insP[0].id;
          if(oid){try{await api('/rest/v1/custody_entries?id=eq.'+encodeURIComponent(oid),{method:'DELETE',headers:{'Prefer':'return=minimal'}})}catch(e4){}}
          throw pe;
        }
      }else{
        var ins=await api('/rest/v1/custody_entries',{method:'POST',headers:{'Prefer':'return=representation'},body:JSON.stringify(o)});
        id=ins&&ins[0]&&ins[0].id;
      }
      if(id&&o.type==='e'&&o.site){try{await rpc('custody_push_invoice',{p_entry:id})}catch(e){}}
      await loadAll();view='eng';paint();try{history.back()}catch(e){}
    }catch(e){e2.style.display='block';e2.textContent=e.message;this.disabled=false;this.textContent='حفظ'}
  };
}

async function open(){
  root();paint();
  try{history.pushState({cxa:0},'')}catch(e){}
  if(!loadSess())return;
  try{await loadAll();paint()}
  catch(e){S=null;paint()}
}
window.addEventListener('popstate',function(){var r=$('#cxa');if(!r)return;
  if(view==='edit'){view='entry';paint()}
  else if(view==='entry'){view='eng';paint()}
  else if(view==='add'){view='eng';paint()}
  else if(view==='eng'){view='list';cur=null;paint()}
  else{r.remove()}});
window.custodyAdminOpen=open;

function addNav(){
  var nav=document.getElementById('nav');if(!nav||!nav.children.length)return;
  if(nav.querySelector('[data-cxa]'))return;
  var a=document.createElement('button');a.type='button';a.setAttribute('data-cxa','1');
  a.innerHTML='<i class="ds-ic money"></i>العهدة';
  a.onclick=function(ev){ev.preventDefault();open()};
  nav.appendChild(a);
}
setInterval(addNav,1500);
document.addEventListener('DOMContentLoaded',addNav);
setTimeout(addNav,1200);
})();
