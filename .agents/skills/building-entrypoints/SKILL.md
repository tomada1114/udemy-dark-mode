---
name: building-entrypoints
description: >
  Covers the WXT content-script entrypoint src/entrypoints/content.ts and its logic in
  src/content/: a page the extension does not own, runAt document_start, writing with
  textContent and createElement, ctx.onInvalidated cleanup, styled in-page UI through
  createShadowRootUi, and what adding another context involves - a background service
  worker, an extension page, a message between contexts. Use when a content script
  leaves a second copy behind after an update, an entrypoint never reaches the manifest,
  logic creeps into an entrypoint, or a new context is proposed.
---

# Building Entrypoints

**Owns:** what goes in a file under `src/entrypoints/` and what it delegates, the
content script's rules for a page it does not own, and what adding another extension
context involves. **Does not own:** anything that changes the manifest's consent
surface, including a content script's `matches` (`changing-permissions`); a UI string
(`localizing-ui`); an error type or `ERR_*` code (`designing-errors`); the body and the
file of a test (`writing-tests`, `placing-tests`).

## An entrypoint is wiring

- WXT finds an entrypoint by its path, and an unrecognised name is not an error: any
  other `*.html` becomes an unlisted page and any other `*.ts` an unlisted script, so a
  misspelled `sidepanal/index.html` builds cleanly and never reaches the manifest. The
  recognised names are `PATH_GLOB_TO_TYPE_MAP` in
  `node_modules/wxt/dist/core/utils/building/find-entrypoints.mjs` (observed, WXT
  0.21.4, 2026-10-23); read the built `.output/chrome-mv3/manifest.json` after adding
  one.
- Auto-imports are off, so every helper is a written import: `defineContentScript` from
  `wxt/utils/define-content-script`, and another context's helper from its own subpath
  (`defineBackground` from `wxt/utils/define-background`, `defineUnlistedScript` from
  `wxt/utils/define-unlisted-script`). `browser` comes from `wxt/browser`.
- `src/entrypoints/content.ts` only connects the content script to its zone: the logic
  lives in `src/content/`, and the entrypoint hands the undo `applyDarkTheme` returns to
  `ctx.onInvalidated`. Logic left in the entrypoint can only be tested in a browser.
  Enforced by: `eslint.config.mjs` "src/entrypoints-stay-thin", and the zone order by
  its `no-restricted-imports` blocks plus `tests/boundaries.test.ts`.
- `src/content/` names no UI library and no other context's zone; it would reach another
  context by message. Enforced by: "boundaries/content-runs-without-a-screen".

## Entrypoint options that change the consent surface

Several WXT options write into the manifest a user consents to. Each one makes
`tests/manifest.test.ts` fail until `EXPECTED_CONSENT` is updated, and that update needs
a human's sign-off. **REQUIRED:** `changing-permissions` before landing any of these
(observed in `node_modules/wxt/dist/core/utils/manifest.mjs`, WXT 0.21.4, 2026-10-23):

| What you add                                   | What lands in the manifest                                 |
| ---------------------------------------------- | ---------------------------------------------------------- |
| a content script, or a change to its `matches` | `content_scripts[].matches`: host access on those sites    |
| `registration: "runtime"` on a content script  | its `matches` move into `host_permissions`                 |
| `cssInjectionMode: "ui"` with a CSS import     | a `web_accessible_resources` entry for the matched origins |
| a `sidepanel` entrypoint                       | the `sidePanel` permission                                 |

`world: "MAIN"`, `allFrames` and `matchOriginAsFallback` widen what a content script
reaches without touching a field the suite pins; propose them the same way. `pnpm dev`
adds `tabs`, `scripting`, a localhost host permission and a relaxed CSP to the manifest
it serves. They never ship, which is why the manifest suite reads the `pnpm build`
output only; never judge consent from a dev build.

## The content script

- **The page is input.** Its DOM, its globals and its events are someone else's. Read
  them as untrusted data and write into the page with `createElement` and `textContent`
  only. Enforced by: `eslint.config.mjs`, which bans `innerHTML`, `insertAdjacentHTML`,
  `dangerouslySetInnerHTML`, `eval` and `new Function` across `src/`. Stay in the
  default isolated world; `world: "MAIN"` runs beside the page's own scripts with no
  extension APIs and is a consent change.
- **It runs from `document_start`.** The page has no `<head>` or `<body>` yet, which is
  why `applyDarkTheme` appends to `document.documentElement`; code that needs one of the
  page's own elements waits for it rather than assuming it exists.
- **Every effect has an undo, handed to the context.** A function that changes the page
  returns the function that reverses it, and the entrypoint passes it to
  `ctx.onInvalidated`, as `applyDarkTheme` does. Use `ctx.setTimeout`, `ctx.setInterval`
  and `ctx.addEventListener` over the window's own; they clear themselves. An update
  orphans the previous release's script in every open tab: its page changes stay, and
  WXT invalidates its context once `browser.runtime.id` is gone or a newer copy starts
  in the same page (observed in
  `node_modules/wxt/dist/utils/content-script-context.mjs`, 2026-10-23). That is also
  why `applyDarkTheme` first removes a stylesheet an older copy left, found by
  `THEME_ATTRIBUTE` — the reason that attribute is contract (AGENTS.md's "What is
  contract and what is private").
- **`matches` is consent.** Keep the narrowest pattern that serves the feature; widening
  it is `changing-permissions`' procedure, not an edit here.
- **UI the script renders goes in a shadow root.** The theme itself has to reach the
  host page, so its stylesheet sits in the page's document. A panel or control the
  script adds is different: use `createShadowRootUi` from
  `wxt/utils/content-script-ui/shadow-root` with the existing `ctx`, so the page's CSS
  cannot restyle it and its CSS cannot leak into the page, and keep its teardown in
  `onRemove` so an update cannot leave the previous UI behind (observed in
  `node_modules/wxt/dist/utils/content-script-ui/shadow-root.d.mts` and
  `shadow-root.mjs`, WXT 0.21.4, 2026-10-26). The shadow root isolates styles, not
  trust: the page can still read and dispatch events into it, so nothing private is
  rendered there.
- **An inline `<style>` exposes nothing; an imported stylesheet does.** A sheet written
  with `textContent`, as `applyDarkTheme` writes one, needs no manifest entry. A CSS
  import under `cssInjectionMode: "ui"` adds the `web_accessible_resources` row above,
  which lets the matched origins fetch the file and so detect the extension. Propose it
  through **REQUIRED:** `changing-permissions`, then set
  `EXPECTED_CONSENT.web_accessible_resources` to the exact generated value from both
  builds and justify each exposed resource in the PR.

## Adding another context

The extension is one content script. `tests/manifest.test.ts` asserts the manifest has
no background service worker, and AGENTS.md's "The consent surface" makes a storage
schema or a message protocol a new contract and the owner's decision. Propose the
context first; the manifest suite's assertion changes in the same pull request as that
sign-off. Once it is agreed:

- **A new zone needs its own forbidden-import row** in `eslint.config.mjs` and
  `tests/boundaries.test.ts` before the suite passes (AGENTS.md's Architecture).
- **A service worker registers its listeners synchronously**, before any `await`: a
  listener added after one misses the event that woke the worker. It keeps no module
  state: Chrome may stop it after 30 seconds without events, and "any global variables
  you set will be lost"
  (https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle,
  checked 2026-10-23). A value that must outlive one event is a stored item, written in
  one storage write a stop cannot split, and a handler is safe to run twice. A timer
  does not survive either; `chrome.alarms` adds the `alarms` permission.
- **A message from a content script is input from a page.** The handler treats its
  payload as `unknown`, parses shape, type and bounds before acting, and checks
  `sender`; `sender.tab` alone does not tell a page from an extension page opened in a
  tab.
- **An extension page reaches another context by message, never by import.** Enforced
  by: "boundaries/screens-message-the-worker", which already covers
  `src/entrypoints/*/**`.

## What each change owes a test

| Change                                        | Test                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| content-script DOM logic                      | a unit test like `tests/dark-theme.test.ts`, a `.test.ts` with a `/** @vitest-environment jsdom */` docblock              |
| logic that copies page text into the page     | the same kind of test, with a hostile string that must render as text                                                     |
| invalidation cleanup                          | `new ContentScriptContext("content")` from `wxt/utils/content-script-context`, then `ctx.notifyInvalidated()`             |
| a new or rewired entrypoint, a `matches` edit | a spec like `e2e/content.spec.ts` on the `context` fixture in `e2e/fixtures.ts`; route the host with `context.route`      |
| a listener in a service worker added later    | a unit test on `fakeBrowser`, which `tests/browser-setup.ts` puts behind the `chrome` global; `fakeBrowser.reset()` first |

`e2e/content.spec.ts` also asserts the stylesheet is absent on a page outside `matches`;
a `matches` change keeps both halves. `e2e/fixtures.ts` resolves no service worker, so
an end-to-end spec for one needs a fixture of its own. AGENTS.md's "Validating a change"
names the narrowest command per change. **REQUIRED:** `writing-tests` for the bodies and
`placing-tests` for a new file.
