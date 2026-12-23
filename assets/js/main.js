/* ==========================================================================
   RSRoute — site behaviour
   Vanilla JS only. No build step, no dependencies, no server.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "rsroute-theme";
  var LIGHT_BG = "#ffffff";
  var DARK_BG = "#111214";
  var mql = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  /* ------------------------------------------------------------------ */
  /* Theme (light / dark)                                               */
  /* ------------------------------------------------------------------ */
  var themeToggle = document.getElementById("themeToggle");
  var themeColorMetas = document.querySelectorAll('meta[name="theme-color"]');

  function readStoredTheme() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* storage blocked — theme still applies for this page view */
    }
  }

  function syncThemeChrome(theme) {
    if (themeToggle) {
      var next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " mode");
      themeToggle.setAttribute("title", "Switch to " + next + " mode");
      themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      var label = themeToggle.querySelector(".theme-toggle__label");
      if (label) label.textContent = next === "dark" ? "Dark" : "Light";
    }
    themeColorMetas.forEach(function (meta) {
      meta.setAttribute("content", theme === "dark" ? DARK_BG : LIGHT_BG);
    });
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    syncThemeChrome(theme);
    if (persist) storeTheme(theme);
  }

  syncThemeChrome(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  if (mql) {
    var onSchemeChange = function (e) {
      if (!readStoredTheme()) applyTheme(e.matches ? "dark" : "light", false);
    };
    if (mql.addEventListener) mql.addEventListener("change", onSchemeChange);
    else if (mql.addListener) mql.addListener(onSchemeChange);
  }

  /* ------------------------------------------------------------------ */
  /* Mobile navigation                                                  */
  /* ------------------------------------------------------------------ */
  var menuToggle = document.getElementById("menuToggle");
  var nav = document.getElementById("primaryNav");

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  function openMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) closeMenu();
      else openMenu();
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        menuToggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || menuToggle.contains(e.target)) return;
      closeMenu();
    });

    var desktopMql = window.matchMedia("(min-width: 861px)");
    var onDesktop = function (e) {
      if (e.matches) closeMenu();
    };
    if (desktopMql.addEventListener) desktopMql.addEventListener("change", onDesktop);
    else if (desktopMql.addListener) desktopMql.addListener(onDesktop);
  }

  /* ------------------------------------------------------------------ */
  /* Header shadow on scroll + back-to-top                              */
  /* ------------------------------------------------------------------ */
  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScroll);
    },
    { passive: true }
  );
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Code tabs                                                          */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;

    function select(tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.setAttribute("tabindex", selected ? "0" : "-1");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.classList.toggle("is-active", selected);
      });
    }

    tabs.forEach(function (tab, i) {
      tab.setAttribute("tabindex", tab.getAttribute("aria-selected") === "true" ? "0" : "-1");
      tab.addEventListener("click", function () {
        select(tab);
      });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next);
          next.focus();
        }
      });
    });
  });

  /* ------------------------------------------------------------------ */
  /* Copy-to-clipboard on code blocks (respects active tab)             */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll(".code-wrap").forEach(function (wrap) {
    if (!wrap.querySelector("pre") || wrap.querySelector(".copy-btn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");

    btn.addEventListener("click", function () {
      var pre = wrap.querySelector(".code-panel.is-active pre") || wrap.querySelector("pre");
      if (!pre) return;
      var text = pre.innerText;

      var done = function (ok) {
        btn.textContent = ok ? "Copied" : "Failed";
        btn.classList.toggle("is-done", ok);
        window.setTimeout(function () {
          btn.textContent = "Copy";
          btn.classList.remove("is-done");
        }, 1600);
      };

      var legacyCopy = function () {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-1000px";
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand("copy");
          document.body.removeChild(ta);
          done(ok);
        } catch (e) {
          done(false);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          legacyCopy
        );
      } else {
        legacyCopy();
      }
    });

    wrap.appendChild(btn);
  });

  /* ------------------------------------------------------------------ */
  /* Active nav link while scrolling                                    */
  /* ------------------------------------------------------------------ */
  var sections = Array.prototype.slice
    .call(document.querySelectorAll("main section[id]"))
    .filter(function (s) {
      return s.id !== "top";
    });
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            var active = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer year                                                        */
  /* ------------------------------------------------------------------ */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
