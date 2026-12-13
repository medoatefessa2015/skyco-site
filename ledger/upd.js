/* عهدتي — تحديث ذاتي: بيقارن نسخة السيرفر بالنسخة اللي التاب فتحها،
   ولو فيه أحدث بيظهر شريط صغير ويعيد التحميل لوحده (مرة واحدة، من غير لوب). */
(function () {
  var KEY = "sky_ldg_ver";
  var reloading = false, bar = null, lastAction = Date.now();

  function touch() { lastAction = Date.now(); }
  ["keydown", "pointerdown", "touchstart", "input"].forEach(function (ev) {
    document.addEventListener(ev, touch, { passive: true, capture: true });
  });

  function busyTyping() {
    var a = document.activeElement;
    if (!a) return false;
    var t = (a.tagName || "").toLowerCase();
    return t === "input" || t === "textarea" || t === "select" || !!a.isContentEditable;
  }

  function go(build) {
    if (reloading) return;
    reloading = true;
    try { sessionStorage.setItem(KEY, build); } catch (e) {}
    try { location.reload(); } catch (e) {}
  }

  function show(build) {
    if (bar || reloading) return;
    bar = document.createElement("div");
    bar.id = "sky-upd";
    bar.__b = build;
    bar.style.cssText = "position:fixed;inset-inline:0;bottom:0;z-index:99999;display:flex;gap:10px;align-items:center;" +
      "justify-content:center;flex-wrap:wrap;padding:10px 14px;background:#0f766e;color:#fff;" +
      "font:600 14px/1.4 system-ui,Tahoma,sans-serif;box-shadow:0 -4px 16px rgba(0,0,0,.25);direction:rtl";
    var s = document.createElement("span");
    s.textContent = "فيه نسخة جديدة من عهدتي — هيتحدث لوحده";
    bar.appendChild(s);
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "تحديث الآن";
    b.style.cssText = "background:#f0b429;color:#1b1300;border:0;border-radius:8px;padding:8px 14px;" +
      "font:700 14px system-ui,Tahoma,sans-serif;cursor:pointer";
    b.onclick = function () { go(build); };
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
        if (seen !== j.build) show(j.build);
      })
      .catch(function () {});
  }

  setInterval(function () {
    if (!bar) return;
    if (document.hidden || (!busyTyping() && Date.now() - lastAction > 45000)) go(bar.__b);
  }, 5000);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (bar) go(bar.__b); }
    else check();
  });

  setInterval(check, 60000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(check, 3000); });
  else setTimeout(check, 3000);
})();
