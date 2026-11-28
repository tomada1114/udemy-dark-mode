/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from "vitest";

import {
  DARK_THEME_CSS,
  THEME_ATTRIBUTE,
  applyDarkTheme,
} from "../src/content/dark-theme";

beforeEach(() => {
  document.querySelectorAll(`[${THEME_ATTRIBUTE}]`).forEach((node) => {
    node.remove();
  });
});

const sheets = (): NodeListOf<Element> =>
  document.querySelectorAll(`[${THEME_ATTRIBUTE}]`);

describe("applyDarkTheme", () => {
  it("adds one dark stylesheet after the page's own content", () => {
    applyDarkTheme(document);
    expect(sheets()).toHaveLength(1);
    expect(sheets()[0]?.tagName).toBe("STYLE");
    expect(sheets()[0]?.textContent).toBe(DARK_THEME_CSS);
    expect(document.documentElement.lastElementChild).toBe(sheets()[0]);
  });

  it("replaces a stylesheet a previous version of the script left behind", () => {
    applyDarkTheme(document);
    applyDarkTheme(document);
    expect(sheets()).toHaveLength(1);
  });

  it("removes the stylesheet through the function it returns", () => {
    const remove = applyDarkTheme(document);
    remove();
    expect(sheets()).toHaveLength(0);
  });
});
