/* Mat3am POS — local (APK) glue: printing, first-run, small UI differences */
(function () {
  'use strict';
  window.__LOCAL = true;

  var st = document.createElement('style');
  st.textContent =
    '#menucard{display:none!important}' +
    '#sfield{display:none!important}' +
    '.local-badge{position:fixed;inset-inline-start:10px;bottom:10px;z-index:5;font:600 11px/1 Cairo,system-ui;' +
    'background:#1f3d36;color:#e8b04a;padding:4px 8px;border-radius:999px;opacity:.75;pointer-events:none}';
  document.head.appendChild(st);

  /* Printing: WebView has no window.print(), so hand it to Android's print service. */
  var nativePrint = window.print ? window.print.bind(window) : function () {};
  window.print = function () {
    try {
      if (window.Android && window.Android.printPage) { window.Android.printPage(); return; }
    } catch (e) {}
    nativePrint();
  };

  /* Hardware back: step back through the app's hash routes before leaving. */
  window.__localBack = function () {
    var h = location.hash;
    if (h && h !== '#pos' && h !== '#') { history.back(); return true; }
    return false;
  };

  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.className = 'local-badge';
    b.textContent = 'نسخة لوكال';
    document.body.appendChild(b);
  });
})();
