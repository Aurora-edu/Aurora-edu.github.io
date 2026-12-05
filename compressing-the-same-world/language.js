(() => {
  const languageLinks = document.querySelectorAll("[data-set]");
  function updateLanguage() {
    const chinese = /\/zh\/(index\.html)?$/.test(location.pathname) || new URL(location.href).searchParams.get("lang") === "zh";
    document.documentElement.lang = chinese ? "zh-CN" : "en";
    document.title = chinese ? "压缩同一个世界 · 语言模型与视频模型" : "Compressing the Same World · Language and Video Models";
    for (const link of languageLinks) {
      const selected = link.dataset.set === (chinese ? "zh" : "en");
      if (selected) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const plate = document.querySelector(".hero-plate img");
    plate.alt = chinese ? "留出的 24 号门。第一段从左侧进入并从右侧离开，新的查询从右侧开始。" : "Held-out gate 24. The observed ball enters left and exits right. The query starts on the right.";
    window.dispatchEvent(new Event("projectlanguagechange"));
  }
  for (const link of languageLinks) link.addEventListener("click", event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const anchor = document.querySelector(":target");
    const atAnchor = anchor && Math.abs(anchor.getBoundingClientRect().top) < 4;
    const url = new URL(link.href);
    url.hash = location.hash;
    history.pushState({}, "", url);
    updateLanguage();
    if (atAnchor) requestAnimationFrame(() => anchor.scrollIntoView({ block: "start" }));
  });
  window.addEventListener("popstate", updateLanguage);
  updateLanguage();
})();

document.querySelector("#copy-citation")?.addEventListener("click", async () => {
  const code = document.getElementById("project-bibtex");
  const status = document.getElementById("citation-status");
  const zh = document.documentElement.lang.startsWith("zh");
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = zh ? "已复制" : "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = zh ? "已选中条目，请使用系统复制命令。" : "Entry selected. Use your system copy command.";
  }
});
