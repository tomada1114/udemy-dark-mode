---
name: starting-an-app
description: >
  Covers turning the WXT extension template into a new browser extension, the procedure
  this repository was started by: the rename driven by tests/placeholders.test.ts,
  AGENTS.md's Product section and single purpose, replacing or deleting the template's
  sample behavior, the icons in public/icon/ and the store images, keeping or dropping a
  locale, the first permissions review, and the GitHub and store setup before the first
  release. Use when renaming the package, display name or repository slug, replacing the
  icons, or revisiting a step of that start.
---

# Starting an App

**Owns:** turning this repository into a new extension — the order of the steps, the
rename, what the new extension keeps, replacing the sample behavior, the icons, the
locale decision, and when the store setup happens. **Does not own:** how a skill is
authored or mirrored (`authoring-skills`); the README's own prose (`updating-docs`);
what a gate file may contain (`changing-gates`); writing an entrypoint
(`building-entrypoints`); what a permission costs and the sign-off it needs
(`changing-permissions`); the store listing, credentials and release
(`releasing-to-stores`).

There is deliberately no bootstrap script. What stands in for one is this procedure plus
`tests/placeholders.test.ts`, which holds the list a script would have hard-coded. Do
not introduce a script, a profile, or a self-deleting block.

This repository has been through it: the identity inventory is empty, AGENTS.md's
Product section describes the extension, and none of the template's sample behavior
remains. The steps stay as the record of that start and as the procedure for redoing one
of them — a rename, new icons, a locale.

## The order

1. **Agent:** rename using the identity inventory, before writing anything against the
   template's identity.
2. **Human:** settle what the extension is, who it is for, its single purpose, core
   actions and non-goals. **Agent:** fill AGENTS.md's Product section and remove its
   marker row.
3. **Agent:** replace the sample behavior with the extension's own, context by context,
   or delete a context the product does not need.
4. **Human:** supply the icon artwork. **Agent:** replace the placeholder icons.
5. **Human:** choose the locales. **Agent:** follow the locale checklist.
6. **Agent:** review the consent surface against the single purpose and propose the
   diff. **Human:** sign off on it.
7. **Human:** enable the repository's settings, create the `store-submission`
   environment, and make the first store upload. **Agent:** prepare the files and the
   package; settings and store writes stay the owner's.
8. **Agent:** run `pnpm check:source` on the result. Each step names the narrower checks
   to run while doing it.

## The rename

Follow the [identity inventory and foundation checklist](references/rename.md). Leave
the product row for the next step.

## The product

Fill AGENTS.md's Product section immediately after the rename. The single purpose is the
sentence that matters most: the Chrome Web Store judges the extension against it, and
step 6 judges every permission against it, so write it before any code that needs a
permission. Remove the section's marker row from `EXPECTED_INVENTORY` and rerun
`tests/placeholders.test.ts`; keep the marker in `PLACEHOLDERS` so it cannot return
unnoticed. Non-goals change only by human decision.

## The sample behavior

The template's sample gives every extension context one working, tested example. Keep
that property while replacing it:

- **Replace in place, one context at a time**, keeping a passing test at each step.
  Deleting every example first leaves nothing to copy from and nothing proving the
  wiring still works.
- **Delete a context only when the product has none.** It takes its entrypoint, its zone
  under `src/`, its tests, its `e2e/` spec and its catalog keys with it; deleting the
  last screen also removes the design-direction marker with the stylesheet and the skill
  that carry it. The zone is also named by `eslint.config.mjs`'s zone blocks,
  `tests/boundaries.test.ts`'s cases and the coverage globs in `vitest.config.ts`;
  dropping a deleted directory from those is not weakening a gate, as long as no rule
  for a remaining zone loosens and no threshold number moves. A deletion that narrows
  the consent surface changes `tests/manifest.test.ts` with it — step 6, not a side
  edit.
- The coverage floors stay where they are while code is deleted; a floor that a smaller
  tree no longer meets means a missing test, per AGENTS.md.

**REQUIRED:** `building-entrypoints` for the contexts, and `tdd` for the order of work.

## The icons and store images

`public/icon/` holds PNGs at 16, 32, 48, 96 and 128 pixels, which WXT finds by name and
writes into the manifest's `icons` (observed in the built manifest, 2026-10-23). They
are rendered from `store-assets/icon.svg` by the command its README gives: change the
source and regenerate all five at the same names and sizes, and check the small ones at
their real size, where the browser's extension menu shows them.

The store asks for more than the zip carries: a 128x128 icon whose artwork is 96x96 with
transparent padding, a 440x280 small promotional tile, and one to five screenshots at
1280x800 or 640x400 (<https://developer.chrome.com/docs/webstore/images>, checked
2026-10-23). Those are uploaded in the store dashboard, not shipped: keep them out of
`public/`, whose every file lands in the package. Save store artwork in `store-assets/`;
its README separates the dashboard uploads from the packaged icons. **BACKGROUND:**
`releasing-to-stores`.

## The locale decision

Follow the [locale checklist](references/locales.md) to keep both locales, drop one, or
add another, and run the checks it names.

## The permissions review

Before the first release, read the consent surface `changing-permissions` describes
against the Product section's single purpose: every permission and every host pattern
either serves it or goes, and the narrowest pattern that serves it is the one to
propose. Propose the diff; the sign-off is the human's. **REQUIRED:**
`changing-permissions`.

## The GitHub settings and the store

"Use this template" copies the tree and none of the repository's settings. As soon as
the repository exists — before its first pull request merges — work through AGENTS.md's
"GitHub settings a new repository must enable", which holds the list and the reasons,
the `store-submission` environment among them. Each item is a remote write the owner
signs off on. When the new extension renames or drops a CI job, edit
`.github/rulesets/main.json` in the same change and run `pnpm repo:ruleset` again;
`tests/ruleset-contexts.test.ts` fails while the two disagree.

`release.yml` skips the store submission until the store item's identifier is set, and
that identifier exists only once the store has an item: a first submission goes through
the store's own dashboard by hand ("If you're publishing an extension to a store for the
first time, you must manually navigate the process",
<https://wxt.dev/guide/essentials/publishing>, checked 2026-10-23), from a `pnpm zip`
package. That upload, the identifiers it yields and where each one is stored are
`releasing-to-stores`' subject. **REQUIRED:** `releasing-to-stores`.

For a private repository, follow
[the private-repository procedure](references/private-repository.md) to check
security-feature availability, obtain the owner's gate decision, and reconcile only
affected required contexts before the first merge.

## What the new extension keeps

The [foundation checklist](references/rename.md#what-the-new-extension-keeps) names the
repository machinery that survives the rename.
