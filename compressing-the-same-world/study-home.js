(() => {
  const base = "/compressing-the-same-world/";
  const url = new URL(location.href);
  const zh = document.documentElement.lang.startsWith("zh");
  if (!zh && url.searchParams.get("lang") === "zh") {
    location.replace(base + "zh/" + url.hash);
    return;
  }
  const oldSections = new Set([
    "cross-media",
    "gate-case",
    "gate-case-title",
    "door-repeat",
    "door-switch",
    "paired",
    "paired-results",
    "pp-title",
    "history",
    "history-chart",
    "packets",
    "theory",
    "math-heading",
    "rule",
    "field",
    "citation-heading",
  ]);
  function resolveOldSection() {
    if (oldSections.has(location.hash.slice(1))) {
      location.replace(base + "experiments/" + (zh ? "zh/" : "") + location.hash);
    }
  }
  function setLanguageLinks() {
    for (const a of document.querySelectorAll("[data-locale]")) {
      const dest = new URL(a.href);
      dest.hash = location.hash;
      a.href = dest.href;
    }
  }
  resolveOldSection();
  setLanguageLinks();
  window.addEventListener("hashchange", () => {
    resolveOldSection();
    setLanguageLinks();
  });
  const btn = document.getElementById("copy-citation");
  btn.addEventListener("click", async () => {
    const bib = document.getElementById("project-bibtex");
    const status = document.getElementById("citation-status");
    try {
      await navigator.clipboard.writeText(bib.textContent);
      status.textContent = zh ? "已复制" : "Copied";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(bib);
      status.textContent = zh
        ? "已选中引用，可使用系统复制命令。"
        : "Citation selected. Use the system copy command.";
    }
  });
})();
