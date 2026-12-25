import { QUIZ_THEME_CSS } from "./quiz-theme";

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
  color-scheme: dark !important;
  --applied-text-default: #e6e6ec !important;
  --applied-text-subdued: #a3a3b2 !important;
  --applied-text-info: #e6e6ec !important;
  --applied-text-link: #c4b5fd !important;
  --applied-text-link-decoration: #a78bfa !important;
  --applied-icon-neutral: #e6e6ec !important;
  --applied-icon-subdued: #a3a3b2 !important;
  --applied-icon-info: #c4b5fd !important;
  --applied-border-default: #3a3a46 !important;
  --applied-border-subdued: #2c2c36 !important;
  --applied-border-input: #3a3a46 !important;
  --applied-border-info: #3a3a46 !important;
  --applied-border-dark: #8a8a99 !important;
  --applied-background-default: #1c1d1f !important;
  --applied-background-pale: #232429 !important;
  --applied-background-midtone: #2c2d33 !important;
  --applied-background-accent: #2e2640 !important;
  --applied-background-info: #232429 !important;
}
html,
body {
  background-color: #1c1d1f !important;
  color: #e6e6ec !important;
}
[class*="curriculum-item-view--content--"],
[class*="text-viewer--container"],
footer[class*="curriculum-item-footer--"],
[class*="app--sidebar-column"],
[class*="sidebar--content"],
[class*="transcript--transcript-panel"],
[class*="transcript--autoscroll-wrapper"] {
  background-color: #1c1d1f !important;
}
footer[class*="curriculum-item-footer--"] {
  border-color: #3a3a46 !important;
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
[class*="curriculum-item-link--metadata"],
[class*="curriculum-item-link--metadata"] * {
  color: #a3a3b2 !important;
}
[class*="star-rating-module--rating-number"] {
  color: #f4bf6a !important;
}
.ud-btn-link:not(.ud-link-neutral) {
  color: #c4b5fd !important;
}
a:not(.ud-btn),
[class*="show-more-module--show-more"],
[class*="rate-percent"] {
  color: #c4b5fd !important;
}
a.white-link,
[class*="individual-review"] p,
[class*="individual-review"] .ud-btn-label,
[class*="num-upvotes--num-upvotes"],
[class*="question-list-question--num-answers"] {
  color: #e6e6ec !important;
}
[class*="rate-gauge--bg"] {
  background-color: #3a3a46 !important;
}
[class*="rate-gauge--fill"] {
  background-color: #a3a3b2 !important;
}
.ud-text-input,
.ud-select {
  background-color: #26272c !important;
  border-color: #3a3a46 !important;
  color: #e6e6ec !important;
}
[class*="modal-module--dialog-container"] {
  background-color: rgb(0 0 0 / 60%) !important;
}
.ud-text-input-container,
.ud-btn-secondary {
  background-color: #26272c !important;
  color: #e6e6ec !important;
}
${QUIZ_THEME_CSS}`;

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
