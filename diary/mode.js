// The journal only shares visual preferences with the public site.
(() => {
  const root = document.documentElement;
  try {
    const mode = localStorage.getItem("wiw-theme");
    if (mode === "light" || mode === "dark") root.dataset.theme = mode;
  } catch {}
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("js-theme-toggle").addEventListener("click", () => {
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("wiw-theme", root.dataset.theme); } catch {}
    });
  });
})();
