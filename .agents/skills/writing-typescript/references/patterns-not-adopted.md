# Patterns this extension does not adopt

Each row is a pattern an implementer tends to reach for out of habit, and the reason
this extension does without it. Adopting one is a change of stance: propose it in a pull
request the owner signs off, rather than introducing it inside an unrelated change.

| Pattern                           | Why not                                                                                                                                         | Instead                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| A dependency-injection container  | Each context wires its few dependencies in plain code a reader can follow: the content-script entrypoint hands `applyDarkTheme` the `document`. | Build dependencies in the entrypoint and pass them down as arguments.  |
| A client state-management library | The extension keeps no state. A context that later needs some shares it through extension storage, and a store beside that is a second source.  | Nothing until state exists; then a stored item, proposed to the owner. |
| An in-process event bus           | Who calls whom stops being visible in the import graph that `eslint.config.mjs` and `tests/boundaries.test.ts` check.                           | A direct function call inside a context; a typed message between them. |
| Use-case or interactor classes    | A class with one `execute` method is a function with ceremony, and an entrypoint's `main` already orchestrates.                                 | A plain exported function in the zone, called from the entrypoint.     |
| A global mutable singleton        | Module state is lost whenever its context is torn down — a reload, an update, an idle service worker — and in tests it leaks between cases.     | Immutable module constants; anything else passed in as arguments.      |

**BACKGROUND:** `building-entrypoints`, for which context a piece of logic runs in and
what adding another context involves.
