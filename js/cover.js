if (!location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("intro-on");
  setTimeout(() => document.documentElement.classList.remove("intro-on"), 6000);
}
