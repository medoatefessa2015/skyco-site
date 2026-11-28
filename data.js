window.SKY_DEFAULT = {
  settings: { name: "سكاي للتشطيبات", tagline: "خيارك الأمثل لتشطيب بيت متميز", phone: "+20 10 97676491", whatsapp: "201097676491", email: "info@skyconstructions.com", address: "الشيخ زايد، الحي التاسع، فيلا 35، الجيزة" },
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
  photos: ["https://www.facebook.com/photo/?fbid=1146041247938400","https://www.facebook.com/photo/?fbid=1146041244605067","https://www.facebook.com/photo/?fbid=1146041241271734","https://www.facebook.com/photo/?fbid=1146041237938401","https://www.facebook.com/photo/?fbid=1146041234605068","https://www.facebook.com/photo/?fbid=1146041231271735","https://www.facebook.com/photo/?fbid=1146041227938402","https://www.facebook.com/photo/?fbid=1146041224605069","https://www.facebook.com/photo/?fbid=1146041221271736","https://www.facebook.com/photo/?fbid=1146041171271741","https://www.facebook.com/photo/?fbid=1146041174605074","https://www.facebook.com/photo/?fbid=1146041154605076","https://www.facebook.com/photo/?fbid=1146041141271744","https://www.facebook.com/photo/?fbid=1146041157938409","https://www.facebook.com/photo/?fbid=179117871297414","https://www.facebook.com/photo/?fbid=179117874630747"],
  reels: ["https://www.facebook.com/reel/4376792529238063/","https://www.facebook.com/reel/2900071667031207/","https://www.facebook.com/reel/1477615023874947/","https://www.facebook.com/reel/1647094916790712/","https://www.facebook.com/reel/1824121068599484/","https://www.facebook.com/reel/39645753768405990/","https://www.facebook.com/reel/1715731416646551/","https://www.facebook.com/reel/1442451377313909/","https://www.facebook.com/reel/1580974600462402/","https://www.facebook.com/reel/1064312123298928/","https://www.facebook.com/reel/1769905800794386/","https://www.facebook.com/reel/1448874210716933/","https://www.facebook.com/reel/1662605135298642/","https://www.facebook.com/reel/1830081107996576/","https://www.facebook.com/reel/1155383773500224/","https://www.facebook.com/reel/1601515838106950/","https://www.facebook.com/reel/1912738976377531/","https://www.facebook.com/reel/1456837639591199/","https://www.facebook.com/reel/3288533191331320/","https://www.facebook.com/reel/1714458632962625/","https://www.facebook.com/reel/2175753482978703/","https://www.facebook.com/reel/2599760343819226/"],
  facebook: "https://www.facebook.com/share/1DwNehaP66/?mibextid=wwXIfr",
  inquiries: []
};
window.skyLoad = function () {
  try { var s = JSON.parse(localStorage.getItem("sky_data")); if (s) return s; } catch (e) {}
  return JSON.parse(JSON.stringify(window.SKY_DEFAULT));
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
