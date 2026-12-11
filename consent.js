/* consent.js: adds a required privacy-consent checkbox to forms that collect personal details.
   Configure before loading:
   window.CONSENT = { policy: "policies.html", business: "Name", targets: [
     { before: "#submitBtn",          // element the checkbox is inserted before (can appear later; watched)
       forms: "#bookForm",            // optional: forms whose submit is blocked until ticked
       buttons: "#placeOrder",        // optional: buttons whose click is blocked until ticked
       text: "custom label HTML" }    // optional
   ]};
   Bready Web Studios. */
(function () {
  var C = window.CONSENT; if (!C || !C.targets) return;
  var policy = C.policy || "policies.html";
  var css = ".consent-box{display:flex;gap:10px;align-items:flex-start;margin:12px 0;font-size:14px;line-height:1.45;text-align:left;color:inherit}" +
    ".consent-box input{flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:currentColor;cursor:pointer}" +
    ".consent-box.consent-box label{display:block;cursor:pointer;text-transform:none;letter-spacing:normal;font-size:14px;font-weight:400;line-height:1.45;margin:0;padding:0;opacity:1}" +
    ".consent-box.consent-box a{display:inline;color:inherit;text-decoration:underline;text-transform:none;letter-spacing:normal}" +
    ".consent-err{display:block;width:100%;margin-top:4px;font-size:13px;font-weight:600;color:"+(C.errColor||"#b3261e")+"}" +
    ".consent-box.bad input{outline:2px solid "+(C.errColor||"#b3261e")+";outline-offset:2px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function label(t) {
    return t.text || ('I agree to the <a href="' + policy + '#privacy" target="_blank" rel="noopener">Privacy Policy</a> and allow ' +
      (C.business || "us") + " to use my details to handle this " + (t.what || "request") + ".");
  }
  function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); }

  function inject() {
    C.targets.forEach(function (t, i) {
      document.querySelectorAll(t.before).forEach(function (anchor) {
        var host = anchor.parentNode; if (!host) return;
        var prev = anchor.previousElementSibling;
        if (prev && prev.classList.contains("consent-box")) return;
        var id = "consent-" + i + "-" + Math.random().toString(36).slice(2, 7);
        var box = document.createElement("div");
        box.className = "consent-box" + (t.cls ? " " + t.cls : ""); box.setAttribute("data-consent", i);
        box.innerHTML = '<input type="checkbox" id="' + id + '" required aria-describedby="' + id + '-e">' +
          '<label for="' + id + '">' + label(t) + '</label><span class="consent-err" id="' + id + '-e" role="alert"></span>';
        box.querySelector("input").addEventListener("change", function () {
          var on = this.checked;
          // keep every box for the same form in step (e.g. a summary panel and the form itself)
          document.querySelectorAll('.consent-box[data-consent="' + i + '"]').forEach(function (b) {
            if (t.sync === false && b !== box) return;
            b.querySelector("input").checked = on;
            if (on) { b.classList.remove("bad"); b.querySelector(".consent-err").textContent = ""; }
          });
        });
        host.insertBefore(box, anchor);
      });
    });
  }

  function boxFor(i, el) {
    var scope = el && (el.closest("form") || el.closest("[data-consent-scope]"));
    var b = (el && el.form && el.form.querySelector('.consent-box[data-consent="' + i + '"]')) ||
      (scope && scope.querySelector('.consent-box[data-consent="' + i + '"]'));
    if (b) return b;
    var all = document.querySelectorAll('.consent-box[data-consent="' + i + '"]');
    for (var k = 0; k < all.length; k++) if (visible(all[k])) return all[k];
    return all[0] || null;
  }
  function blocked(i, el) {
    var b = boxFor(i, el); if (!b || !visible(b)) return false;
    var cb = b.querySelector("input"); if (cb.checked) return false;
    b.classList.add("bad");
    b.querySelector(".consent-err").textContent = "Please tick this box to continue.";
    cb.focus(); b.scrollIntoView({ block: "center", behavior: "smooth" });
    return true;
  }
  document.addEventListener("submit", function (e) {
    C.targets.forEach(function (t, i) {
      if (t.forms && e.target.matches && e.target.matches(t.forms) && blocked(i, e.target)) {
        e.preventDefault(); e.stopImmediatePropagation();
      }
    });
  }, true);
  document.addEventListener("click", function (e) {
    C.targets.forEach(function (t, i) {
      var btn = t.buttons && e.target.closest && e.target.closest(t.buttons);
      if (btn && blocked(i, btn)) { e.preventDefault(); e.stopImmediatePropagation(); }
    });
  }, true);

  inject();
  new MutationObserver(function () { inject(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
