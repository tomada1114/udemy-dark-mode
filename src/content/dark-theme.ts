/** The attribute that identifies this extension's stylesheet in a host page. */
export const THEME_ATTRIBUTE = "data-udemy-dark-mode";

// Udemy resolves most of its design tokens into literal colors at build time,
// so overriding the `--applied-*` tokens only reaches the components that
// still read them. The rest are matched by the stable prefix of their CSS
// module class (`sidebar--content--<hash>`), since the hash changes per deploy.
// `--color-white` is deliberately left alone: Udemy also uses it as the text
// color on dark surfaces (captions, the footer, filled buttons).
export const DARK_THEME_CSS = `
:root {
  color-scheme: dark;
  --applied-text-default: #e6e6ec;
  --applied-text-subdued: #a3a3b2;
  --applied-text-info: #e6e6ec;
  --applied-text-link: #c4b5fd;
  --applied-text-link-decoration: #a78bfa;
  --applied-icon-neutral: #e6e6ec;
  --applied-icon-subdued: #a3a3b2;
  --applied-icon-info: #c4b5fd;
  --applied-border-default: #3a3a46;
  --applied-border-subdued: #2c2c36;
  --applied-border-input: #3a3a46;
  --applied-border-info: #3a3a46;
  --applied-border-dark: #8a8a99;
  --applied-background-default: #1c1d1f;
  --applied-background-pale: #232429;
  --applied-background-midtone: #2c2d33;
  --applied-background-accent: #2e2640;
  --applied-background-info: #232429;
}
html,
body {
  background-color: #1c1d1f;
  color: #e6e6ec;
}
[class*="app--sidebar-column"],
[class*="sidebar--content"],
[class*="transcript--transcript-panel"],
[class*="transcript--autoscroll-wrapper"] {
  background-color: #1c1d1f !important;
}
[class*="sidebar--close-btn-container"] {
  background-image: linear-gradient(to left, #1c1d1f 75%, transparent) !important;
}
.ud-accordion-panel-toggler,
[class*="course-unit-module--certification-unit-info"] {
  background-color: #26272c !important;
}
[class*="item-link--common"] {
  color: #e6e6ec !important;
}
[class*="item-link--common"]:hover,
[aria-current] > [class*="item-link--common"] {
  background-color: #33343c !important;
}
[class*="transcript--highlight-cue"],
[class*="ribbon-module--ribbon"] {
  background-color: #3b3270 !important;
  color: #ffffff !important;
}
.ud-text-input-container,
.ud-btn-secondary {
  background-color: #26272c !important;
  color: #e6e6ec !important;
}
`;

/**
 * Add the dark theme's stylesheet to the page and return the function that
 * removes it again.
 *
 * @remarks
 * Appended to `<html>` rather than `<head>` so it can run at `document_start`,
 * before the page has a head, and still come after the page's own sheets in
 * the cascade. A stylesheet a previous version of the script left behind is
 * replaced, so a reloaded extension never stacks two copies.
 */
export function applyDarkTheme(document: Document): () => void {
  document.querySelector(`[${THEME_ATTRIBUTE}]`)?.remove();

  const style = document.createElement("style");
  style.setAttribute(THEME_ATTRIBUTE, "");
  style.textContent = DARK_THEME_CSS;
  document.documentElement.append(style);

  return () => {
    style.remove();
  };
}
