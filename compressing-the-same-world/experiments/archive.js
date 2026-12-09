(() => {
  const switches = document.querySelectorAll("[data-set]");

  function keepSection() {
    for (const link of switches) {
      const target = new URL(link.href);
      target.hash = location.hash;
      link.href = target.href;
    }
  }

  keepSection();
  window.addEventListener("hashchange", keepSection);

  const button = document.getElementById("copy-citation");
  const status = document.getElementById("citation-status");
  const code = document.getElementById("project-bibtex");
  const chinese = document.documentElement.lang.startsWith("zh");

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = chinese ? "已复制" : "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = chinese ? "已选中条目，请使用系统复制命令。" : "Entry selected. Use your system copy command.";
    }
  });
})();
