// Runs before first paint to avoid a light/dark flash.
(function () {
  document.documentElement.classList.remove("no-js");
  try {
    var stored = localStorage.getItem("pmp-theme");
    var dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (dark) {
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    }
    var lang = localStorage.getItem("pmp-language");
    if (lang) document.documentElement.lang = lang;
  } catch (e) {}
})();
