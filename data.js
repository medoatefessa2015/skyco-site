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
  projects: [
    { id: 1, name: "مشروع تشطيب - التجمع الخامس", area: "التجمع الخامس", type: "تشطيب كامل", video: "" },
    { id: 2, name: "مشروع تشطيب - المقطم", area: "المقطم", type: "تشطيب كامل", video: "" },
    { id: 3, name: "مشروع تشطيب - ماونتن فيو", area: "ماونتن فيو", type: "تصميم وتنفيذ", video: "" },
    { id: 4, name: "مشروع تشطيب - مدينتي", area: "مدينتي", type: "تشطيب كامل", video: "" }
  ],
  about: "سكاي شركة تشطيبات وتصميم داخلي تنفذ شقق وفلل وتاون هاوس في القاهرة الكبرى. نشتغل بإشراف مهندس موقع على كل مشروع، ونتابع الجودة والجدول والمصروفات خطوة بخطوة لحد التسليم.",
  reels: ["https://www.facebook.com/reel/4376792529238063/","https://www.facebook.com/reel/2900071667031207/","https://www.facebook.com/reel/1477615023874947/","https://www.facebook.com/reel/1647094916790712/","https://www.facebook.com/reel/1824121068599484/"],
  facebook: "https://www.facebook.com/share/1DwNehaP66/?mibextid=wwXIfr",
  inquiries: []
};
window.skyLoad = function () {
  try { var s = JSON.parse(localStorage.getItem("sky_data")); if (s) return s; } catch (e) {}
  return JSON.parse(JSON.stringify(window.SKY_DEFAULT));
};
window.skySave = function (d) { localStorage.setItem("sky_data", JSON.stringify(d)); };
