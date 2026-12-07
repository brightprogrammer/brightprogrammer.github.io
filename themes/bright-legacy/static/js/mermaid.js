(() => {
  const getTheme = () =>
    document.documentElement.getAttribute("data-theme") || "light";

  const collectDiagrams = () => {
    document
      .querySelectorAll("pre code.language-mermaid, pre code.mermaid")
      .forEach((block) => {
        const pre = block.parentElement;
        if (!pre) {
          return;
        }
        const wrapper = document.createElement("div");
        wrapper.className = "mermaid";
        wrapper.dataset.source = block.textContent;
        const highlight = pre.parentElement;
        if (highlight && highlight.classList.contains("highlight")) {
          highlight.replaceWith(wrapper);
        } else {
          pre.replaceWith(wrapper);
        }
      });

    const diagrams = Array.from(document.querySelectorAll(".mermaid"));
    diagrams.forEach((el) => {
      if (!el.dataset.source) {
        el.dataset.source = el.textContent;
      }
    });
    return diagrams;
  };

  let rendering = Promise.resolve();
  let pass = 0;

  const renderMermaid = (theme) => {
    if (typeof mermaid === "undefined") {
      return;
    }
    const diagrams = collectDiagrams();
    if (!diagrams.length) {
      return;
    }

    rendering = rendering.then(async () => {
      pass += 1;
      mermaid.initialize({
        startOnLoad: false,
        theme: theme === "dark" ? "dark" : "default",
        fontFamily: "Arial, Helvetica, sans-serif",
      });
      for (let i = 0; i < diagrams.length; i += 1) {
        const el = diagrams[i];
        try {
          const { svg, bindFunctions } = await mermaid.render(
            `mermaid-${pass}-${i}`,
            el.dataset.source
          );
          el.innerHTML = svg;
          el.setAttribute("data-processed", "true");
          if (bindFunctions) {
            bindFunctions(el);
          }
        } catch (error) {
          el.textContent = el.dataset.source;
        }
      }
    }).catch(() => {});
  };

  const init = () => {
    renderMermaid(getTheme());
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.addEventListener("theme-change", (event) => {
    const theme = (event && event.detail && event.detail.theme) || getTheme();
    renderMermaid(theme);
  });
})();
