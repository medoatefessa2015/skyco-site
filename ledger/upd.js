/* تحديث ذاتي: يسجّل الـservice worker، ويتأكد من نسخة السيرفر كل دقيقة،
   ولو فيه نسخة أحدث بيظهر شريط صغير. إعادة التحميل التلقائية بتحصل بس لما مفيش شغل في إيده:
   مفيش حقول اتعدلت، مفيش صورة/ملف مستني، ومفيش حفظ شغال. غير كده الشريط بيفضل ظاهر
   والتحديث بيستنى لحد ما يحفظ أو يقفل، أو يدوس "تحديث الآن". */
(function () {
  var KEY = "sky_ldg_ver";
  var target = null, bar = null, barMsg = null, reloading = false, lastAction = Date.now();
  var touched = new Set(), inflight = 0, idleMs = 45000;

  // عدّاد الكتابة الشغالة (أي طلب غير GET)
  try {
    var of = window.fetch;
    window.fetch = function (u, o) {
      var m = String((o && o.method) || "GET").toUpperCase();
      if (m === "GET") return of.apply(this, arguments);
      inflight++;
      var p = of.apply(this, arguments);
      var done = function () { inflight = Math.max(0, inflight - 1); };
      try { p.then(done, done); } catch (e) { done(); }
      return p;
    };
  } catch (e) {}

  function touch() { lastAction = Date.now(); }
  ["keydown", "pointerdown", "touchstart", "input"].forEach(function (ev) {
    document.addEventListener(ev, touch, { passive: true, capture: true });
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.matches && t.matches("input,textarea,select")) touched.add(t);
  }, true);
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.matches && t.matches("input,textarea,select")) touched.add(t);
  }, true);

  // فيه شغل في إيده؟ (حقول اتعدلت / ملف مستني / حفظ شغال)
  function pendingWork() {
    var fs = document.querySelectorAll('input[type=file]');
    for (var i = 0; i < fs.length; i++) {
      if (fs[i].files && fs[i].files.length) return "file";
    }
    if (inflight > 0) return "saving";
    var found = "";
    touched.forEach(function (el) {
      if (!el || !el.isConnected) { touched.delete(el); return; }
      if (el.type === "file") return;
      if (el.type === "search") { touched.delete(el); return; }
      // مش ظاهر للمستخدم (زي فورم اتقفل) → مش شغل في إيده
      if (!el.getClientRects || el.getClientRects().length === 0) return;
      var box = el.type === "checkbox" || el.type === "radio";
      var cur = box ? el.checked : String(el.value);
      var def = box ? el.defaultChecked : String(el.defaultValue);
      if (String(cur) !== String(def)) found = "typed";
      else touched.delete(el);
    });
    return found;
  }

  function go() {
    if (reloading) return;
    reloading = true;
    try { sessionStorage.setItem(KEY, target || ""); } catch (e) {}
    try { location.reload(); } catch (e) {}
  }

  function paintMsg(why) {
    if (!barMsg) return;
    barMsg.textContent = why
      ? "فيه نسخة جديدة — التحديث مستني لما تخلص اللي في إيدك (أو دوس تحديث الآن)"
      : "فيه نسخة جديدة من عهدتي — هيتحدث لوحده";
  }

  function show(build) {
    if (bar || reloading) return;
    target = build;
    bar = document.createElement("div");
    bar.id = "sky-upd";
    bar.style.cssText = "position:fixed;inset-inline:0;bottom:0;z-index:99999;display:flex;gap:10px;align-items:center;" +
      "justify-content:center;flex-wrap:wrap;padding:10px 14px;background:#0f766e;color:#fff;" +
      "font:600 14px/1.4 system-ui,Tahoma,sans-serif;box-shadow:0 -4px 16px rgba(0,0,0,.25);direction:rtl";
    barMsg = document.createElement("span");
    barMsg.textContent = "فيه نسخة جديدة من عهدتي — هيتحدث لوحده";
    bar.appendChild(barMsg);
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "تحديث الآن";
    b.style.cssText = "background:#f3bd3a;color:#1b1300;border:0;border-radius:8px;padding:8px 14px;" +
      "font:700 14px system-ui,Tahoma,sans-serif;cursor:pointer";
    b.onclick = go;
    bar.appendChild(b);
    document.body.appendChild(bar);
  }

  function check() {
    if (reloading) return;
    fetch("/ledger/version.json?_=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.build) return;
        var seen = null;
        try { seen = sessionStorage.getItem(KEY); } catch (e) {}
        if (!seen) { try { sessionStorage.setItem(KEY, j.build); } catch (e) {} return; }
        if (seen === j.build) return;
        show(j.build);
      })
      .catch(function () {});
  }

  function maybeReload() {
    if (!bar || reloading) return;
    if (!(document.hidden || Date.now() - lastAction > idleMs)) return;
    var why = pendingWork();
    paintMsg(why);
    if (why) return;
    go();
  }

  setInterval(maybeReload, 5000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) maybeReload();
    else check();
  });

  setInterval(check, 60000);
  setTimeout(check, 3000);
})();
