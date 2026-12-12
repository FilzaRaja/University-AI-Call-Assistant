const FONT_SIZES = {
  Small: "14px",
  Medium: "16px",
  Large: "18px",
  "Extra Large": "20px",
};

export function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", resolved);
  if (resolved === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
}

export function applyFontSize(size) {
  document.documentElement.style.setProperty("--base-font-size", size);
  document.body.style.fontSize = size;
}

export function initAppearanceFromStorage() {
  const theme = localStorage.getItem("ist_theme") || "light";
  const fontSize = localStorage.getItem("ist_font_size") || "16px";
  applyTheme(theme);
  applyFontSize(fontSize);
}

export { FONT_SIZES };
