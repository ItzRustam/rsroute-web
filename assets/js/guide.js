/* ==========================================================================
   RSRoute — guide pages
   Sidebar scroll-spy + smooth anchors. Copy buttons are handled by main.js.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Sidebar scroll-spy                                                 */
  /* ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".guide-nav a[href^='#']")
  );

  if (navLinks.length && "IntersectionObserver" in window) {
    var targets = navLinks
      .map(function (link) {
        var id = link.getAttribute("href").slice(1);
        var el = document.getElementById(id);
        return el ? { link: link, el: el } : null;
      })
      .filter(Boolean);

    var setActive = function (activeLink) {
      navLinks.forEach(function (link) {
        var on = link === activeLink;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var match = targets.filter(function (t) {
            return t.el === entry.target;
          })[0];
          if (match) setActive(match.link);
        });
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );

    targets.forEach(function (t) {
      spy.observe(t.el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Smooth in-page anchors (respect reduced motion)                    */
  /* ------------------------------------------------------------------ */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".guide-nav a[href^='#']").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });
})();
