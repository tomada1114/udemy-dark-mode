---
name: writing-tests
description: >
  Use when writing or reviewing a test under tests/ (.test.ts) or a Playwright spec
  under e2e/, or the regression test a src/ bug fix needs: naming an it() after
  behavior, a @vitest-environment jsdom docblock for content-script DOM code, handing
  the function the document it writes into, resetting fakeBrowser, the e2e context
  fixture, serving a host page with context.route, expect.poll, asserting an error's
  `code`, it.each, fakes over mocks, fake timers, or a flaky or skipped test.
---

# Writing Tests

**Owns:** how one test case is written — its name, the interface it asserts through,
what it asserts, how it fakes the world, and the anti-patterns to reject in review.
**Does not own:** which file a test lives in, which vitest project or suite it joins,
and the coverage floors (`placing-tests`); compile-time assertions with `expectTypeOf`
(`type-testing`); the shape of the errors a test asserts against (`designing-errors`);
where the code under test belongs (`building-entrypoints`); the order of work on a
`src/` change, failing test first (`tdd`).

## Naming and scope

- `describe`/`it` names state behavior, not implementation:
  `it("replaces a stylesheet a previous version of the script left behind", ...)`, not
  `it("calls querySelector")`.
- One behavior per `it`. Branching inside a test body belongs in a separate `it` or an
  `it.each` table, never an `if` in the test.
- Cover the happy path and the failure path of everything a zone publishes.

## Test through an interface, not around one

Each zone has its own surface, and that surface is the seam. The test follows the zone
the code lives in:

- **DOM code under `src/content/`** — the content script writing into a host page —
  lives in a `.test.ts` that opens with a `/** @vitest-environment jsdom */` docblock.
  jsdom comes with no matchers or cleanup of its own, so the file removes what the code
  added in a `beforeEach`. Pass the `document` in rather than reaching for the global,
  and assert what the page ends up holding — the node, its `textContent`, that the
  returned cleanup function removes it. `tests/dark-theme.test.ts` is the model.
- **Logic that calls a browser API** runs against `fakeBrowser`, the in-memory extension
  API that `WxtVitest` substitutes for `wxt/browser`; `tests/browser-setup.ts` points
  the `chrome` global at the same fake. Its state is module-wide, so a file that touches
  it resets it in a `beforeEach` with `fakeBrowser.reset()` imported from
  `wxt/testing/fake-browser`. Nothing under `src/` calls one today.
- **An entrypoint**, or anything only a loaded extension shows — the manifest wiring, a
  content script on a real page — is a Playwright spec under `e2e/`. Follow
  [references/end-to-end.md](references/end-to-end.md) for its fixture and waits.

A module is reached through the zone that owns it, never around it. Enforced by:
`eslint.config.mjs`'s `boundaries/private-trees-are-not-importable` block. Wanting to
reach past a surface to assert something means the module is the wrong shape, not that
the test needs an exception.

## Asserting errors

Assert the error's stable `code`, never its message text: `toMatchObject({ code })`, or
`instanceof` on an error the code under test threw directly. For a synchronous throw,
use `toThrow(expect.objectContaining({ code: "ERR_E2E_STALE_BUILD" }))`, as
`tests/build-freshness.test.ts` does. **BACKGROUND:** `designing-errors` explains why
`message` is not a contract.

An expected failure returned as a value rather than thrown is asserted on the returned
value — `rejects.toThrow` on a call that is supposed to resolve to a failure passes only
when the contract is already broken. Check that cleanup runs on the failure path too,
not only on success.

## Expected values come from outside the code

An expected value must come from an independent source — a known literal, a worked
example, the spec — never recomputed the way the implementation computes it.
`expect(double(n)).toBe(n * 2)` passes by construction: it restates the implementation
and can never disagree with it. Write the value you expect by hand. A catalog read from
disk is the same idea: `tests/locales.test.ts` asserts against `src/locales/*.json`
rather than against what a bundler resolved.

## Edge cases to sweep every time

`0`, `1`, negative, fractional where an integer is required, `Number.MAX_SAFE_INTEGER`;
an absent optional property versus an explicit `undefined`; long, unicode, and emoji
strings; single-element and duplicate-element collections; cancellation and cleanup for
anything async. For the host page a content script runs in: the element it looks for
absent, present twice, or left behind by a previous version of the script. For anything
read back from storage or received from another context, should the extension ever gain
one: nothing there yet, a value of the wrong type, an extra or a missing field, `null`.

Use `it.each([...])` for input/output variations, labelled through the `%s`/`%p`
placeholders in the title rather than a bare index. When the table is a mapping the
source states too, close it with `as const satisfies` so a new union member fails to
compile until the table covers it.

## Fixtures and isolation

- Prefer factory functions (`function hostPage(overrides = {})`) to shared mutable
  fixtures.
- `tests/fixtures/` is reserved for data under test, including deliberately malformed
  inputs that must remain byte-for-byte invalid. Fixture files are never imported as
  modules.
- Filesystem tests use a fresh `mkdtempSync(path.join(tmpdir(), "prefix-"))` removed in
  `afterEach` with `rmSync(dir, { recursive: true, force: true })` — never write into a
  real project directory.
- Environment and global replacements go through `vi.stubEnv`/`vi.stubGlobal`, not
  direct mutation. The one deliberate exception is `tests/browser-setup.ts`'s `chrome`
  global, assigned once per file because `unstubGlobals` would undo a stub after the
  first test.
- `vitest.config.ts` already resets mocks and env/global stubs between tests, so an
  `afterEach` whose only body is `vi.restoreAllMocks()` is noise. Anything the runner
  does not know about — `fakeBrowser`'s state, a timer, a temp directory, a node
  appended to the `document` — is cleaned up explicitly, including after a failure.

## Independence

Tests are independent: no shared mutable module state, no ordering dependency, no
dependence on timezone, locale, CPU count, or wall-clock time.

Nothing is left as `it.skip`/`it.todo` on `main`, and a flaky test is fixed rather than
retried. Enforced by: the `vitest/*` rules in `eslint.config.mjs`'s `tests/vitest-rules`
block for `tests/**`, and `playwright.config.ts`'s `forbidOnly` for `e2e/`.

## Fakes over mocks

Mock only at boundaries: network, filesystem, clock, child process, randomness. Never
mock the module under test or an internal collaborator — a test that mocks an internal
collaborator breaks on refactor while behavior is unchanged. Prefer a real in-memory
fake to a mock for anything beyond a one-shot call: jsdom's `document` and `fakeBrowser`
are real implementations, so the code under test runs the same path it runs in a
browser. A `vi.fn()` is right for a callback whose call is the contract. Assert on
behavior and captured arguments rather than call counts, unless the count itself is the
contract.

Do not introduce an abstraction, or a fake for it, until something actually varies
across it.

## Fake timers

No real `setTimeout` or sleep: `vi.useFakeTimers()` plus
`await vi.advanceTimersByTimeAsync(ms)`, restored with `vi.useRealTimers()` in a
`finally`. An abortable or scheduled operation is tested for the caller-visible effect
_and_ for the timer and listener it removes, on both outcomes — `vi.getTimerCount()`
back to zero is the check. A state change that settles asynchronously without a timer is
waited for with `expect.poll`.

## Anti-patterns

- Testing trivial property access while skipping business-logic edge cases.
- `toBeDefined()`/`not.toBeNull()` where a specific value is checkable.
- Testing that WXT or `fakeBrowser` works, rather than how this extension uses them.
- Mocking `wxt/browser` with `vi.mock` instead of letting `fakeBrowser` stand in.
- Mocking so much that the real code under test never runs.
- Pinning, in a test of one seam, a value another seam owns — a catalog's wording
  asserted anywhere but `tests/locales.test.ts` turns every copy change into an edit to
  an unrelated test.

## Property-based testing

`fast-check` is worth reaching for when a function has a well-defined invariant over a
large input space — a round trip, an idempotent normalization, an ordering guarantee —
not as a default for ordinary tests. It is not a dependency of this repository today,
and adding it goes through the same review as any other dependency. **REQUIRED:**
`managing-dependencies`.
