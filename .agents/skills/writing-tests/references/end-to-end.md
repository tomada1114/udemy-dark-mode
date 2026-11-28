# Writing an end-to-end spec

A spec under `e2e/` loads the production build into Playwright's bundled Chromium and
drives it the way a user would. It is the only test that sees the manifest WXT generated
and a content script injected into a page. Everything an in-process test can assert
stays in-process; a spec covers the wiring, not the behavior a unit test already pins.
Which suite a test belongs in is `placing-tests`'.

## The fixture

Import `test` and `expect` from `./fixtures`, never from `@playwright/test` directly —
`e2e/fixtures.ts` is what loads the extension. It gives each test one fixture:

- **`context`** — a persistent browser context with its own throwaway profile and the
  built extension loaded. Every test gets a fresh one, so nothing one test leaves in the
  browser leaks into another. Open pages with `context.newPage()`.

The fixture refuses to start without a build (`ERR_E2E_NO_BUILD`) or when a file under
`src/`, `public/` or `wxt.config.ts` is newer than its manifest (`ERR_E2E_STALE_BUILD`).
Timestamp checks do not detect deletions or edits that preserve timestamps, so run
`pnpm build` immediately before the suite.

## A host page, served offline

A content script is tested against a page the spec serves itself:
`context.route("https://www.udemy.com/**", (route) => route.fulfill({ contentType: "text/html", body }))`
answers the navigation without the network, so the suite runs offline and the host page
is the same on every run. Route the URL patterns the script's `matches` names, and visit
a URL that pattern excludes to prove the script leaves that page alone — a course
landing page beside the lecture page. `e2e/content.spec.ts` is the model. Keep the
served markup to what the assertion needs — a real site's page is someone else's moving
target.

## Waiting for browser state

Nothing in a spec sleeps. Assert on a locator with a web-first assertion
(`await expect(locator).toHaveCount(1)`, `toHaveCSS(...)`), which retries until it holds
or times out. For state no locator can see, wrap the read in a function and hand it to
`expect.poll`, which retries it the same way.

## What to assert

- Query by role, text or a stable attribute — the content script's `THEME_ATTRIBUTE` —
  rather than by a host page's generated class name, unless that class is what the
  served markup exists to exercise.
- One user-visible flow per `test`, named after what the user observes.
- Prefer one assertion on the outcome the user sees to a chain of intermediate ones —
  the in-process suites already pinned each step.

## Running it

```bash
pnpm e2e:browsers                                    # once per machine
pnpm build && pnpm exec playwright test e2e/<name>.spec.ts
```

`playwright.config.ts` keeps a trace on failure (`trace: "retain-on-failure"`), and CI
uploads `playwright-report/` and `test-results/` when the job fails; open the trace
rather than re-running with sleeps added. The suite runs headless and closes its own
browser — never point it at the developer's Chrome profile. A question only a person
looking at a window can settle is `running-the-extension`'s hand-off, not a spec.
