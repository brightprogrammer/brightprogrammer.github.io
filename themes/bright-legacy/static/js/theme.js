(function () {
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var order = ["auto", "light", "dark"];

  function read(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }

  function write(store, key, value) {
    try {
      if (value === null) window[store].removeItem(key);
      else window[store].setItem(key, value);
    } catch (e) {}
  }

  function getPref() {
    return read("localStorage", "theme") || read("sessionStorage", "theme") || "auto";
  }

  function remembered() {
    return read("localStorage", "theme") !== null;
  }

  function resolve(pref) {
    return pref === "dark" || (pref === "auto" && media && media.matches) ? "dark" : "light";
  }

  function label(pref) {
    var button = document.getElementById("theme-toggle");
    if (!button) return;
    button.textContent = "Theme: " + pref.charAt(0).toUpperCase() + pref.slice(1);
    button.hidden = false;
    var sep = document.querySelector(".theme-toggle-sep");
    if (sep) sep.hidden = false;
  }

  function apply(pref) {
    var theme = resolve(pref);
    var previous = root.getAttribute("data-theme");
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-pref", pref);
    label(pref);
    if (previous !== theme) {
      window.dispatchEvent(new CustomEvent("theme-change", { detail: { theme: theme } }));
    }
  }

  function hidePrompt() {
    var prompt = document.getElementById("theme-consent");
    if (prompt) prompt.remove();
  }

  function showPrompt() {
    if (document.getElementById("theme-consent")) return;
    var prompt = document.createElement("div");
    prompt.id = "theme-consent";
    prompt.className = "theme-consent";
    prompt.setAttribute("role", "dialog");
    prompt.setAttribute("aria-label", "Remember theme choice");
    prompt.innerHTML =
      '<p class="theme-consent__title">Remember this choice on this device?</p>' +
      '<p class="theme-consent__text">It is kept in your browser’s local storage. It is not a cookie and is never sent anywhere. ' +
      '“Only for now” keeps it until you close this tab.</p>' +
      '<div class="theme-consent__actions">' +
      '<button type="button" data-answer="session">Only for now</button>' +
      '<button type="button" data-answer="remember" class="theme-consent__yes">Remember</button>' +
      "</div>";
    prompt.addEventListener("click", function (event) {
      var answer = event.target && event.target.getAttribute("data-answer");
      if (!answer) return;
      var pref = getPref();
      if (answer === "remember") {
        write("localStorage", "theme", pref);
        write("sessionStorage", "theme", null);
      } else {
        write("sessionStorage", "theme-asked", "1");
      }
      hidePrompt();
    });
    document.body.appendChild(prompt);
  }

  function choose(pref) {
    if (pref === "auto") {
      write("localStorage", "theme", null);
      write("sessionStorage", "theme", null);
      hidePrompt();
    } else if (remembered()) {
      write("localStorage", "theme", pref);
    } else {
      write("sessionStorage", "theme", pref);
      if (!read("sessionStorage", "theme-asked")) showPrompt();
    }
    apply(pref);
  }

  function init() {
    label(getPref());
    var button = document.getElementById("theme-toggle");
    if (!button) return;
    button.addEventListener("click", function () {
      choose(order[(order.indexOf(getPref()) + 1) % order.length]);
    });
  }

  if (media) {
    var onChange = function () { if (getPref() === "auto") apply("auto"); };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  window.addEventListener("storage", function (event) {
    if (event.key === "theme") apply(getPref());
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
