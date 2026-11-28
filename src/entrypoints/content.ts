import { defineContentScript } from "wxt/utils/define-content-script";

import { applyDarkTheme } from "../content/dark-theme";

export default defineContentScript({
  // Every pattern here is a host permission a user consents to at install time.
  // `changing-permissions` owns this list beside the manifest's `permissions`.
  matches: ["https://www.udemy.com/course/*/learn/*"],
  runAt: "document_start",
  main(ctx) {
    ctx.onInvalidated(applyDarkTheme(document));
  },
});
