window.SKY_PRICES = {
  updated: "نوفمبر 2026",
  note: "أرقام استرشادية من أدلة أسعار منشورة في السوق المصري، مش عروض أسعار سكاي.",
  levels: [
    { k: "eco", t: "اقتصادي", min: 4000, max: 5000, src: "shalabyholding.com (نوفمبر 2026)، egypiana.com (سبتمبر 2026)، fathyhosnydesigns.com (نوفمبر 2026)" },
    { k: "lux", t: "لوكس", min: 4500, max: 6000, src: "egypiana.com (سبتمبر 2026)، finishing-company.net (سبتمبر 2026)" },
    { k: "super", t: "سوبر لوكس", min: 5000, max: 9000, src: "fathyhosnydesigns.com، egypiana.com، finishing-company.net، shalabyholding.com" },
    { k: "ultra", t: "ألترا لوكس", min: 8000, max: 14000, src: "egypiana.com، finishing-company.net، shalabyholding.com" }
  ],
  units: [{t:"شقة",pct:0},{t:"دوبلكس",pct:10},{t:"بنتهاوس",pct:15},{t:"تاون هاوس",pct:25},{t:"فيلا",pct:30}],
  unitsrc: "زيادة تقديرية على تكلفة الشقة لنفس المساحة بسبب السلم والروف والحديقة. creativedesignegypt.com (2026): الفيلا أعلى 20-40% للمتر. باقي النسب تقدير داخلي."
};
window.SKY_DEFAULT = {
  settings: { name: "سكاي للتشطيبات", tagline: "خيارك الأمثل لتشطيب بيت متميز", phone: "+20 10 97676491", whatsapp: "201097676491", email: "info@skyco.dpdns.org", address: "الشيخ زايد، الحي التاسع، فيلا 35، الجيزة" },
  services: [
    { t: "تشطيب كامل", d: "من الاستلام عظم لحد التسليم مفتاح، شقق وفيلات وتاون هاوس." },
    { t: "تصميم داخلي", d: "تصميمات عملية وعصرية مع مخططات تنفيذية واضحة قبل البدء." },
    { t: "أعمال الرخام والسيراميك", d: "تركيب دقيق للأرضيات والحوائط بأيدي فنيين متخصصين." },
    { t: "كهرباء وسباكة", d: "تأسيس وتشطيب حسب الكود مع اختبار قبل التسليم." },
    { t: "نجارة وأبواب", d: "مطابخ ودواليب وأبواب بخامات مضمونة وتشطيب نظيف." },
    { t: "إشراف هندسي", d: "مهندس موقع يتابع الجودة والجدول والمصروفات أولاً بأول." }
  ],
  projects: [],
  about: "سكاي شركة تشطيبات وتصميم داخلي تنفذ شقق وفلل وتاون هاوس في القاهرة الكبرى. نشتغل بإشراف مهندس موقع على كل مشروع، ونتابع الجودة والجدول والمصروفات خطوة بخطوة لحد التسليم.",
  photos: ["https://www.facebook.com/photo/?fbid=1146041247938400","https://www.facebook.com/photo/?fbid=179117871297414"],
  reels: ["https://www.facebook.com/reel/4376792529238063/","https://www.facebook.com/reel/2900071667031207/","https://www.facebook.com/reel/1477615023874947/","https://www.facebook.com/reel/1647094916790712/","https://www.facebook.com/reel/1824121068599484/","https://www.facebook.com/reel/1715731416646551/","https://www.facebook.com/reel/1442451377313909/","https://www.facebook.com/reel/1580974600462402/","https://www.facebook.com/reel/1769905800794386/","https://www.facebook.com/reel/1448874210716933/","https://www.facebook.com/reel/1830081107996576/","https://www.facebook.com/reel/1155383773500224/","https://www.facebook.com/reel/1601515838106950/","https://www.facebook.com/reel/1912738976377531/","https://www.facebook.com/reel/1456837639591199/","https://www.facebook.com/reel/3288533191331320/","https://www.facebook.com/reel/1714458632962625/","https://www.facebook.com/reel/2175753482978703/","https://www.facebook.com/reel/2599760343819226/"],
  facebook: "https://www.facebook.com/share/1DwNehaP66/?mibextid=wwXIfr",
  inquiries: []
};
window.skyMerge = function (base, id, O) {
  if (!O) return base;
  var m = {}, all = base.slice();
  (O.add || []).forEach(function (a) { all.push(a); });
  all.forEach(function (x) { m[id(x)] = x; });
  var ed = O.ed || {}, out = [], seen = {};
  (O.order || []).forEach(function (k) { if (m[k] && !seen[k]) { seen[k] = 1; out.push(m[k]); } });
  all.forEach(function (x) { var k = id(x); if (!seen[k]) { seen[k] = 1; out.push(x); } });
  var h = O.hid || [];
  return out.filter(function (x) { return h.indexOf(id(x)) < 0; }).map(function (x) { var e = ed[id(x)]; return Object.assign({}, x, e || {}, { _k: id(x) }); });
};
window.skyLoad = function () {
  var s = null;
  try { s = JSON.parse(localStorage.getItem("sky_data")); } catch (e) {}
  if (!s) s = JSON.parse(JSON.stringify(window.SKY_DEFAULT));
  var dd = function (a) { var seen = {}; return (a || []).filter(function (u) { var m = String(u).match(/(\d{8,})/), k = m ? m[1] : u; if (seen[k]) return false; seen[k] = 1; return true; }); };
  s.photos = dd(window.SKY_DEFAULT.photos);
  s.reels = dd(window.SKY_DEFAULT.reels);
  s.services = window.SKY_DEFAULT.services;
  try {
    var C = JSON.parse(localStorage.getItem("sky_content") || "null");
    if (C && C.svc) s.services = window.skyMerge(window.SKY_DEFAULT.services, function (x) { return x.t; }, C.svc);
    if (C && C.rl) s.reels = window.skyMerge(window.SKY_DEFAULT.reels.map(function (u) { return { u: u }; }), function (x) { return x.u; }, C.rl).map(function (x) { return x.u; });
  } catch (e) {}
  return s;
};
window.skySave = function (d) { localStorage.setItem("sky_data", JSON.stringify(d)); };

document.addEventListener("DOMContentLoaded", function () {
  var n = document.querySelector("header nav"), u = n && n.querySelector("ul");
  if (!u) return;
  var b = document.createElement("button");
  b.className = "burger"; b.setAttribute("aria-label", "القائمة"); b.setAttribute("aria-expanded", "false");
  b.innerHTML = "<span></span><span></span><span></span>";
  n.appendChild(b);
  b.onclick = function () { var o = u.classList.toggle("open"); b.classList.toggle("x", o); b.setAttribute("aria-expanded", o); };
  u.addEventListener("click", function (e) { if (e.target.tagName == "A") { u.classList.remove("open"); b.classList.remove("x"); } });
});

document.addEventListener("DOMContentLoaded", function () {
  var ic = ["🏠", "🎨", "🧱", "⚡", "🚪", "📐"];
  document.querySelectorAll("#svc .card").forEach(function (c, i) {
    c.insertAdjacentHTML("afterbegin", '<span class="ci">' + ic[i % ic.length] + '</span><em class="cn">' + String(i + 1).padStart(2, "0") + "</em>");
  });
  var cm = { "الهاتف": ["📞", "tel:"], "واتساب": ["💬", "https://wa.me/"], "البريد": ["✉️", "mailto:"], "العنوان": ["📍", ""] };
  document.querySelectorAll("#cards .card").forEach(function (c) {
    var h = c.querySelector("h3"), p = c.querySelector("p"); if (!h || !cm[h.textContent]) return;
    c.insertAdjacentHTML("afterbegin", '<span class="ci">' + cm[h.textContent][0] + "</span>");
    var pre = cm[h.textContent][1], v = p.textContent.replace(/\s/g, "");
    if (pre) { var a = document.createElement("a"); a.href = pre + v.replace(/^\+/, pre.indexOf("wa.me") > -1 ? "" : "+"); a.className = "cl"; c.appendChild(a); }
    if (h.textContent == "الهاتف" || h.textContent == "البريد" || h.textContent == "واتساب") { p.dir = "ltr"; p.style.textAlign = "right"; }
  });
  var bar = document.createElement("div"); bar.className = "prog"; document.body.appendChild(bar);
  var hd = document.querySelector("header"), t = false;
  function sc() { var h = document.documentElement; bar.style.transform = "scaleX(" + (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ")"; if (hd) hd.classList.toggle("sm", h.scrollTop > 20); t = false; }
  addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(sc); } }, { passive: true }); sc();
});

document.addEventListener("DOMContentLoaded", function () {
  ["ph", "rl"].forEach(function (id) {
    var g = document.getElementById(id), h = g && g.previousElementSibling;
    if (g && h && h.tagName == "H2" && g.closest("section") && document.querySelector(".page-h")) h.insertAdjacentHTML("beforeend", ' <small class="cnt">' + g.children.length + "</small>");
  });
});

document.addEventListener("DOMContentLoaded", function () {
  var n = document.getElementById("name");
  if (n && n.textContent && !n.dataset.k) {
    n.dataset.k = 1; document.body.classList.add("home");
    n.innerHTML = n.textContent.split(" ").map(function (w, i) { return '<span class="w" style="animation-delay:' + (0.15 + i * 0.14) + 's">' + w + "</span>"; }).join(" ");
  }
  if (window.matchMedia && matchMedia("(hover:hover)").matches) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card,.fi,.st,.qlinks a"); if (!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }
});
