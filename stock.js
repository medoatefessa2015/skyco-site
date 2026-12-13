/* برنامج المخازن — غلاف مستقل فوق نفس الكود ونفس الدخول والصلاحيات.
   بيقفل على شاشات المخازن الخمس بس، ويسيب باقي البرنامج المحاسبي بره. */
(function () {
  var STOCK = ["wdash", "wh", "stk", "wcnt", "wrep"];
  var LABEL = { wdash: ["🏬", "لوحة المخازن"], wh: ["🏢", "المخازن"], stk: ["🔄", "عمليات المخزون"], wcnt: ["🗒️", "الجرد"], wrep: ["📑", "تقارير المخزون"] };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function key(a) { return (a.getAttribute("href") || "").replace(/^#/, ""); }

  function tidyNav() {
    var nav = $("#nav"); if (!nav) return;
    $$("a", nav).forEach(function (a) {
      var k = key(a);
      if (STOCK.indexOf(k) < 0) { a.remove(); return; }
      var t = LABEL[k];
      if (t) a.innerHTML = "<i>" + t[0] + "</i>" + t[1];
    });
    // شيل عناوين الأقسام الفاضية
    $$(".navgrp", nav).forEach(function (h) {
      var n = h.nextElementSibling;
      if (!n || n.classList.contains("navgrp")) h.remove();
    });
    // شيل أي أزرار إضافة بتاعة المحاسبي
    $$("main>header button, main>header a.btn").forEach(function (b) {
      var t = (b.textContent || "").trim();
      if (/جديد|فاتورة|عرض سعر|مصروف|دفعة|Excel|الأدمن/.test(t) && !/خروج|☰/.test(t)) b.style.display = "none";
    });
    var gs = $(".gsw"); if (gs) gs.style.display = "none";
  }

  function bottomBar() {
    var b = $("#bnav"); if (!b) return;
    b.innerHTML = "";
    STOCK.forEach(function (k) {
      var a = document.createElement("a");
      a.href = "#" + k;
      a.innerHTML = "<i>" + LABEL[k][0] + "</i><span>" + LABEL[k][1].replace("لوحة ", "") + "</span>";
      b.appendChild(a);
    });
    markActive();
  }
  function markActive() {
    var k = (location.hash || "#wdash").replace(/^#/, "");
    $$("#bnav a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + k); });
  }

  function route() {
    var k = (location.hash || "").replace(/^#/, "");
    if (STOCK.indexOf(k) < 0) location.hash = "#wdash";
    markActive();
  }

  function render() {
    try { tidyNav(); } catch (e) {}
    try { bottomBar(); } catch (e) {}
    try { route(); } catch (e) {}
    document.title = "المخازن | سكاي";
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(render, 120); }
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("hashchange", soon);
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(soon, 500);
})();
