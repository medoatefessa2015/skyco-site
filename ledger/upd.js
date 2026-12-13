/* تحديث ذاتي داخلي لعهدتي: مفيش إعادة تحميل للصفحة.
   بيجيب نسخة الصفحة الجديدة، يبدّل الستايل، ويعيد تشغيل كود التطبيق الجديد في مكانه
   من غير ما الصفحة تتنقّل. ولو فيه شغل في إيده بيستنى. */
(function () {
  var KEY = "sky_ldg_ver";
  var VER = "/ledger/version.json";
  var target = null, reloading = false, lastAction = Date.now();
  var touched = new Set(), inflight = 0, idleMs = 15000;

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

  function pendingWork() {
    var fs = document.querySelectorAll('input[type=file]');
    for (var i = 0; i < fs.length; i++) if (fs[i].files && fs[i].files.length) return true;
    if (inflight > 0) return true;
    var found = false;
    touched.forEach(function (el) {
      if (!el || !el.isConnected) { touched.delete(el); return; }
      if (el.type === "file" || el.type === "search") { touched.delete(el); return; }
      if (!el.getClientRects || el.getClientRects().length === 0) return;
      var box = el.type === "checkbox" || el.type === "radio";
      var cur = box ? el.checked : String(el.value);
      var def = box ? el.defaultChecked : String(el.defaultValue);
      if (String(cur) !== String(def)) found = true; else touched.delete(el);
    });
    return found;
  }

  function swap(html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    [].slice.call(doc.querySelectorAll('link[rel=stylesheet]')).forEach(function (l) {
      var href = l.getAttribute("href") || "", path = href.split("?")[0];
      var cur = [].slice.call(document.querySelectorAll('link[rel=stylesheet]')).filter(function (x) {
        return (x.getAttribute("href") || "").split("?")[0] === path;
      })[0];
      if (cur) { if (cur.getAttribute("href") !== href) cur.setAttribute("href", href); }
      else { var n = document.createElement("link"); n.rel = "stylesheet"; n.href = href; document.head.appendChild(n); }
    });
    // السكربتات الخارجية اللي اتغيرت
    var olds = [].slice.call(document.querySelectorAll("script[src]"));
    var todo = [];
    [].slice.call(doc.querySelectorAll("script[src]")).forEach(function (s) {
      var src = s.getAttribute("src") || "", path = src.split("?")[0];
      var cur = olds.filter(function (x) { return (x.getAttribute("src") || "").split("?")[0] === path; })[0];
      if (cur && cur.getAttribute("src") === src) return;
      if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
      todo.push(src);
    });
    // كود التطبيق الداخلي: نستبدل النص ونشغّله من جديد في نفس الصفحة
    var newInline = [].slice.call(doc.querySelectorAll("script:not([src])")).filter(function (s) {
      return (s.textContent || "").length > 3000;
    }).map(function (s) { return s.textContent; });
    var curInline = [].slice.call(document.querySelectorAll("script:not([src])")).filter(function (s) {
      return (s.textContent || "").length > 3000;
    });
    if (newInline.length && curInline.length && newInline[0] !== curInline[0].textContent) {
      curInline.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); });
      var sc = document.createElement("script");
      sc.textContent = newInline[0];
      document.body.appendChild(sc);
    }
    var pending = todo.length;
    function done() { pending--; if (pending <= 0) finish(); }
    if (!pending) return finish();
    todo.forEach(function (src) {
      var n = document.createElement("script");
      n.src = src; n.async = false;
      n.onload = done; n.onerror = done;
      document.body.appendChild(n);
    });
  }

  function finish() { reloading = false; }

  function go() {
    if (reloading) return;
    reloading = true;
    try { sessionStorage.setItem(KEY, target || ""); } catch (e) {}
    fetch(location.pathname + "?_=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(swap)
      .catch(function () { reloading = false; });
  }

  function check() {
    if (reloading) return;
    fetch(VER + "?_=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.build) return;
        var seen = null;
        try { seen = sessionStorage.getItem(KEY); } catch (e) {}
        if (!seen) { try { sessionStorage.setItem(KEY, j.build); } catch (e) {} return; }
        if (seen === j.build) return;
        target = j.build;
        maybeReload();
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
    if (document.hidden) maybeReload(); else check();
  });
  setInterval(check, 45000);
  setTimeout(check, 4000);
})();
