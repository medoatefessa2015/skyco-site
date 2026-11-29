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
