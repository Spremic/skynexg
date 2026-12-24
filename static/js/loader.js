// Session-Aware Page Loader Controller (Runs synchronously in <head> before first paint)
// Zero flash on subpage navigation; fast, non-blocking branded reveal on initial entry.
(function initPageLoaderController() {
  "use strict";

  var SESSION_KEY = "skynexg_session_loaded";
  var LEFT_AT_KEY = "skynexg_left_at";
  var REENTRY_IDLE_MS = 15000;

  var shouldSkip = false;
  try {
    var seen = sessionStorage.getItem(SESSION_KEY) === "1";
    var leftAt = parseInt(sessionStorage.getItem(LEFT_AT_KEY) || "0", 10);
    var sameOriginRef =
      document.referrer && document.referrer.indexOf(location.origin) === 0;
    var navEntries =
      performance.getEntriesByType &&
      performance.getEntriesByType("navigation");
    var isReload =
      navEntries && navEntries[0] && navEntries[0].type === "reload";
    var returnedAfterLeave =
      !sameOriginRef &&
      !isReload &&
      leftAt > 0 &&
      Date.now() - leftAt > REENTRY_IDLE_MS;

    if ((seen || sameOriginRef) && !returnedAfterLeave) {
      shouldSkip = true;
      document.documentElement.classList.add("loader-skip");
      sessionStorage.setItem(SESSION_KEY, "1");
      sessionStorage.removeItem(LEFT_AT_KEY);
    } else {
      document.documentElement.classList.add("loader-active");
      sessionStorage.removeItem(LEFT_AT_KEY);
    }
  } catch (e) {}

  window.addEventListener("pagehide", function () {
    try {
      sessionStorage.setItem(LEFT_AT_KEY, String(Date.now()));
    } catch (e) {}
  });

  if (shouldSkip) {
    window.hidePageLoader = function () {};
    return;
  }

  var LOADER_HTML =
    '<div id="page-loader" class="page-loader" role="status" aria-label="Loading Skynex Global">' +
    '<img src="/img/logo-beli-edited.webp" alt="Skynex Global" class="loader-logo" width="180" height="180" decoding="async" fetchpriority="high" />' +
    "</div>";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MIN_DISPLAY_MS = reduceMotion ? 100 : 280;
  var MAX_WAIT_MS = 1400;
  var startTime = Date.now();

  var mounted = false;
  var dismissed = false;
  var dismissTimer = null;

  function markSessionSeen() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
      sessionStorage.removeItem(LEFT_AT_KEY);
    } catch (e) {}
  }

  function executeDismiss(immediate) {
    if (dismissed) return;
    dismissed = true;
    if (dismissTimer) {
      clearTimeout(dismissTimer);
      dismissTimer = null;
    }

    markSessionSeen();
    document.documentElement.classList.remove("loader-active");

    var loader = document.getElementById("page-loader");
    if (!loader) return;

    if (immediate) {
      loader.classList.add("hidden");
      loader.style.display = "none";
      loader.setAttribute("aria-hidden", "true");
      return;
    }

    loader.classList.add("hidden");
    loader.setAttribute("aria-hidden", "true");
    setTimeout(function () {
      if (loader && loader.parentNode) {
        loader.parentNode.removeChild(loader);
      }
    }, 500);
  }

  function scheduleDismiss() {
    if (dismissed || dismissTimer) return;
    var elapsed = Date.now() - startTime;
    var remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
    if (remaining <= 0) {
      executeDismiss(false);
    } else {
      dismissTimer = setTimeout(function () {
        executeDismiss(false);
      }, remaining);
    }
  }

  function mountLoader() {
    if (mounted || dismissed || !document.body) return;
    mounted = true;

    if (document.body.classList.contains("not-found-page")) {
      executeDismiss(true);
      return;
    }

    if (!document.getElementById("page-loader")) {
      document.body.insertAdjacentHTML("afterbegin", LOADER_HTML);
    }
  }

  if (document.body) {
    mountLoader();
  } else if (typeof MutationObserver !== "undefined") {
    var bodyObserver = new MutationObserver(function () {
      if (document.body) {
        bodyObserver.disconnect();
        mountLoader();
      }
    });
    bodyObserver.observe(document.documentElement, { childList: true });
    document.addEventListener("DOMContentLoaded", function () {
      bodyObserver.disconnect();
      mountLoader();
    });
  } else {
    document.addEventListener("DOMContentLoaded", mountLoader);
  }

  window.hidePageLoader = scheduleDismiss;

  // Dismiss as soon as DOM is interactive (do not block LCP waiting on slow external assets)
  if (document.readyState === "interactive" || document.readyState === "complete") {
    scheduleDismiss();
  } else {
    document.addEventListener("DOMContentLoaded", scheduleDismiss);
  }

  // Safety net: never stall page visibility
  setTimeout(function () {
    executeDismiss(false);
  }, MAX_WAIT_MS);

  // Instant clean state on bfcache restore
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      executeDismiss(true);
    }
  });
})();
