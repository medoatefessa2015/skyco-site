/* تحديث ذاتي صامت: يسجّل الـservice worker، ويتأكد من نسخة السيرفر كل دقيقة،
   ولو فيه نسخة أحدث بيعمل تحديث لوحده من غير أي شريط ولا رسالة.
   إعادة التحميل بتحصل بس لما مفيش شغل في إيده: مفيش حقول اتعدلت، مفيش صورة/ملف مستني،
   ومفيش حفظ شغال — عشان مفيش بيانات تتضيع وهو بيكتب. */
(function () {
  var KEY = "sky_ldg_ver";
  var target = null, bar = null, barMsg = null, reloading = false, lastAction = Date.now();
  var touched = new Set(), inflight = 0, idleMs = 20000;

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

  function show(build) {
    // صامت بالكامل: مفيش شريط ولا رسالة، بس بنسجل إن فيه نسخة جديدة
    if (reloading) return;
    target = build;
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
    if (!target || reloading) return;
    if (!(document.hidden || Date.now() - lastAction > idleMs)) return;
    if (pendingWork()) return;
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
