---
name: designing-errors
description: >
  Covers the shape of an error type and the vocabulary of its `code` string, in
  scripts/** - where a stage prefix such as ERR_AGENTS_* or ERR_RULESET_* is reported on
  stderr - and in src/** once the content script or a later context raises one: a
  result's error branch, a thrown invariant. Use when adding an Error subclass, choosing
  or renaming an ERR_* code, deciding between returning a result and throwing, deciding
  what an error may never carry (a credential, page content, user data), or the PR line
  a changed code needs.
---

# Designing Errors

**Owns:** the shape of an error type and the vocabulary of `code` strings, in both
`src/**` and `scripts/**`. **Does not own:** which context a failure is raised in
(`building-entrypoints`); general type-system judgment (`writing-typescript`); how an
error is asserted in a test (`writing-tests`); the full stderr message shape for
repository automation (`writing-repo-scripts` — the `ERR_` prefix rule below is shared
with it).

## The one rule that matters

**`code` is the contract; `message` is not.** A caller branches on `code` because it is
a stable string literal; `message` is prose for a human reading a log and may be
reworded at any time. Never write a test, a catch clause, or a script's own error
handling that matches on `message` text — match on `code`, or on the error's class via
`instanceof` when the error never left the process that raised it.

## Return or throw

- Under `src/**`, an expected failure — a value that failed to parse, an action the
  current state does not allow — is part of the signature. Return it as the error branch
  of a discriminated result (`{ ok: false, error }`), so the caller cannot forget it the
  way an undocumented `throw` lets them.
- A bug — a broken invariant, a page missing the element it renders into — throws,
  because there is nothing useful for a caller to do with it. Give the error a literal
  `code` property, either on an error class or assigned to a plain `Error`.
- Under `scripts/**`, a failure that ends the run — a missing file, a refused `gh` call
  — throws an error whose `code` and message follow the stderr contract, as
  `RulesetError` does for `ERR_RULESET_FILE_MISSING`. **BACKGROUND:**
  `writing-repo-scripts`.

## Shape of an error class

- Subclass `Error`, set `this.name` to the class name in the constructor, and declare
  `readonly code` as a **literal** type — never `string`. The literal is what lets a
  consumer narrow on `code` and get a typed error back.
- Two spellings, both correct, chosen by how many failures the class covers. One class
  over a closed vocabulary takes the code as a constructor parameter typed as the union,
  as `RulesetError` in `scripts/apply-ruleset.mjs` does with its `RulesetErrorCode`
  typedef; a class per failure declares `readonly code = "ERR_..." as const`. A class
  whose `code` widens to `string` gives a consumer nothing to switch on and is the shape
  to reject in review.
- Declare `code` as an instance field, never a getter: a field is an own property, which
  is what `JSON.stringify` and a spread copy keep; a getter lives on the prototype and
  neither sees it.
- Keep the underlying failure on `cause` rather than folding it into `message`, so a log
  can still show it without any caller having to know where it came from.

An illustration of the class-per-failure spelling; neither the class nor the code exists
in the tree:

```ts
export class MissingElementError extends Error {
  /** Literal, not `string`: this is what a caller narrows on. */
  readonly code = "ERR_CONTENT_MISSING_ELEMENT" as const;

  /** The selector that matched nothing — never the page's markup. */
  readonly selector: string;

  constructor(selector: string, options?: ErrorOptions) {
    super(`No element in the page matched ${selector}.`, options);
    this.name = "MissingElementError";
    this.selector = selector;
  }
}
```

The extension sends no message today. If a protocol is added, an error does not keep its
class across it: branch on a `code` carried as data, declare an expected failure in the
reply type rather than throwing it, and remember the reply may land in a content script
inside someone else's page.

## What an error may never carry

An error travels further than the code that raised it: into the console of the context
that logs it, into a CI log, and from a content script into the host page's devtools
console. Decide what it holds on that basis, not on what would be convenient to debug
with.

- **Never a credential.** No token, no key, no URL with a secret in its query string.
  The extension bundles none (AGENTS.md's "Security and human approval"), and an error
  is not where one should first appear.
- **Never user content.** The text or URL of a page the user visits, a tab's title, and
  anything read from the page are the user's data; a message that quotes them turns
  every log line into a copy of their browsing. Name the shape instead — a selector, a
  field path, a length that was exceeded, an allowed set — not the content.
- For an argument-validation error, the field that names what was rejected is the dotted
  path as written in the public signature (`options.maxLength`) — never an internal
  variable name, which can be renamed without that being a contract change.

## Aborts keep the caller's reason by identity

When a function reports an abort, the reason the caller passed must survive as the same
object, not as a fresh error carrying the same message — a caller that aborts with its
own instance compares `error.cause === myReason` to learn that _its_ cancellation is
what happened, and a copy breaks that. Return the reason itself when it already is an
`Error`; otherwise wrap it and keep the raw value on `cause`. For a function that
_raises_ the abort, pass the exact same error instance to `controller.abort(...)` and to
the rejection. Identity holds inside one process only.

## Choosing a `code` string

- `ERR_` prefix, `SCREAMING_SNAKE_CASE`, describing the failure rather than the function
  that raised it (`ERR_CLEAN_OUTSIDE_ROOT`, not `ERR_CLEAN_FAILED`).
- Under `src/**`, which raises none today, the prefix after `ERR_` names the subject the
  code belongs to, and a zone that reports several failures declares their union once,
  beside the module that raises them, rather than spelling string literals at each site.
- Under `scripts/**`, the code carries the stage prefix of the check that raised it
  (`ERR_AGENTS_*` in `scripts/sync-agents.mjs`, `ERR_RULESET_*` in
  `scripts/apply-ruleset.mjs`, `ERR_LABELS_*` in `scripts/lib/labels-manifest.mjs`,
  `ERR_GIT_*`, `ERR_GH_*`), so the code alone — without opening the script — tells you
  which check to go read. Pick an existing stage prefix over inventing a new one when
  the failure belongs to a check that already has one.
- When a function can fail for several structurally different reasons, model them as a
  discriminated union keyed on `code` (or one class per reason) rather than one class
  with several optional fields — a consumer should be able to `switch` on `code` and get
  every field narrowed, not check which optional fields happen to be set.

## Changing a `code`

Nothing here is published, so this is not a semver decision. Whether it is a contract
change depends on where the code travels. A code that only one script or context raises
and catches is private: change it together with its tests. A code another program reads
— a CI step or a skill that matches a script's stderr, or, once a message protocol
exists, a content script from the previous release still running in an open tab — is
contract (AGENTS.md's "What is contract and what is private").

- Say so in the PR body, in one line naming the old code, the new one, and which reader
  has to change. A code that changes silently is one the other side finds out about only
  when a branch stops being taken.
- A `Record<Code, …>` table written `as const satisfies` fails to compile when a code is
  added to or removed from its union — the backstop for one half of it. It cannot see a
  reader outside the type checker, such as a workflow that greps stderr.
