(function () {
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      area.remove();
      ok ? resolve() : reject();
    });
  }

  function decorate(box) {
    if (box.dataset.codeTools) return;
    var code = box.querySelector("code");
    if (!code) return;
    var lang = code.getAttribute("data-lang") || "";
    if (lang === "mermaid") return;
    box.dataset.codeTools = "1";
    box.classList.add("code-box");

    var bar = document.createElement("div");
    bar.className = "code-tools";
    if (lang) {
      var label = document.createElement("span");
      label.className = "code-lang";
      label.textContent = lang;
      bar.appendChild(label);
    }
    var button = document.createElement("button");
    button.type = "button";
    button.className = "code-copy";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code");
    button.addEventListener("click", function () {
      copyText(code.innerText.replace(/\n$/, "")).then(function () {
        button.textContent = "Copied";
      }, function () {
        button.textContent = "Failed";
      }).then(function () {
        setTimeout(function () { button.textContent = "Copy"; }, 1500);
      });
    });
    bar.appendChild(button);
    box.insertBefore(bar, box.firstChild);
  }

  function init() {
    document.querySelectorAll(".content-body .highlight").forEach(decorate);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
