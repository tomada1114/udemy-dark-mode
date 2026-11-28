import { fakeBrowser } from "wxt/testing/fake-browser";

// `@wxt-dev/browser`, which `wxt/browser` re-exports, reads the `chrome` global.
// Pointing it at WxtVitest's fake puts code that reaches `chrome` directly and
// code that imports `browser` on one in-memory browser.
// Assign once per file rather than through `vi.stubGlobal`: `unstubGlobals`
// would undo it after the first test.
Object.assign(globalThis, { chrome: fakeBrowser });
