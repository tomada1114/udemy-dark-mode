import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";

/**
 * The `enum` ban, applied to every file this config sees.
 *
 * @remarks
 * Stated here rather than as `tsconfig.json`'s `erasableSyntaxOnly`, so the
 * rule can name the reason rather than ban a whole syntax class.
 */
const NO_ENUM = {
  selector: "TSEnumDeclaration",
  message:
    "`enum` emits a runtime object no other TypeScript construct needs. Use a union of string literals, or an `as const` object.",
};

/**
 * The `export *` ban, shared by the whole `src/` tree and by the extra
 * entry-point rules below.
 *
 * @remarks
 * `no-restricted-syntax` options replace rather than merge across config
 * objects, so every narrower block that sets this rule has to restate the
 * entries it still wants — otherwise it silently switches them back on.
 */
const NO_EXPORT_STAR = {
  selector: "ExportAllDeclaration",
  message:
    "`export *` publishes symbols implicitly. Re-export each public symbol by name.",
};

/** What `src/internal/**` is, in the words of the rule that made it private. */
const INTERNAL_IS_PRIVATE =
  "src/internal/ is private. Tests reach it through the public surface of the module that owns it (see the `writing-tests` skill), and repository automation must not depend on module internals at all.";

/**
 * Markup built from strings, banned across `src/`.
 *
 * @remarks
 * A content script writes into a page the extension does not control. Every
 * one of these turns text into markup — script included — and Chrome Web
 * Store review rejects an extension that does it with remote input. Build
 * nodes with `textContent` and `createElement`. The JSX selector stays so a
 * screen added later starts under the same ban.
 */
const NO_HTML_STRINGS = [
  {
    selector:
      "AssignmentExpression > MemberExpression.left[property.name=/^(innerHTML|outerHTML)$/]",
    message:
      "Assigning innerHTML/outerHTML parses a string as markup. Build the nodes with createElement and textContent.",
  },
  {
    selector:
      "CallExpression[callee.property.name=/^(insertAdjacentHTML|write|writeln)$/]",
    message:
      "insertAdjacentHTML and document.write parse a string as markup. Build the nodes with createElement and textContent.",
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message:
      "dangerouslySetInnerHTML parses a string as markup. Render the content as React children instead.",
  },
];

/**
 * Each zone under `src/`, as every specifier that can reach into it.
 *
 * @remarks
 * A zone is reachable two ways. Relatively, leaving your own zone costs at
 * least one `../`, and the same module is `../content/dark-theme` from one
 * file and `../../content/dark-theme` from another. The globstar after the `../`
 * absorbs the rest whatever the importer's depth, so one pattern covers every
 * caller; the bare form is listed alongside the recursive one because a
 * directory import (`../background`) has no trailing segment for a trailing
 * globstar to match.
 *
 * The leading `../` is load-bearing, not decoration: an unanchored
 * `**\/content` would also match a package subpath of that name, and the
 * anchored form cannot, because a bare specifier never starts with `..` or `.`.
 *
 * Each entry also carries a `./../**` twin of every `../**` pattern, because
 * `no-restricted-imports` matches the specifier text through the `ignore`
 * package rather than resolving it, and `ignore` treats a leading `./` as a
 * different string from a leading `../`. A bare specifier still cannot start
 * with `./..`, so the twin is exactly as safe as the pattern it doubles.
 *
 * The other way is the `@/*` → `./src/*` alias, which WXT resolves on its
 * own. It is already absolute from `src/`, so
 * `@/content/**` names the zone from any depth, and it is safe to match
 * unanchored because no bare package name can start with `@/`. A zone left
 * without its `@/` twin would be a boundary the alias walks straight through,
 * which is why {@link zonePatterns} generates every entry with both.
 *
 * @param {string} name
 * @returns {string[]}
 */
function zonePatterns(name) {
  return [
    `../**/${name}`,
    `../**/${name}/**`,
    `./../**/${name}`,
    `./../**/${name}/**`,
    `@/${name}`,
    `@/${name}/**`,
  ];
}

const ZONE =
  /** @type {Record<"entrypoints" | "background" | "content" | "components", string[]>} */ (
    Object.fromEntries(
      ["entrypoints", "background", "content", "components"].map((name) => [
        name,
        zonePatterns(name),
      ]),
    )
  );

/**
 * React and the UI libraries an extension screen would be built from.
 *
 * @remarks
 * None is installed; the list keeps the content script from growing a
 * dependency on one, the same edge `tests/boundaries.test.ts` asserts.
 */
const UI_LIBRARIES = ["react", "react/**", "react-dom", "react-dom/**", "@radix-ui/**"];

/** Why the content script never reaches a screen. */
const NO_SCREEN_IN_A_WORKER =
  "src/content/ runs in someone else's page and renders no extension screen, so it names no UI zone and no React — a content script that needs its own UI mounts it from src/content/ through WXT's content-script UI helpers.";

export default defineConfig([
  // Only generated trees are ignored; everything hand-written is linted,
  // including repository automation and config files. `.claude/skills/` is a
  // generated mirror of `.agents/skills/` (`pnpm agents:sync`), where the real
  // files are linted at their real path — linting the copy too would report
  // the same violation twice, at a path nobody may edit.
  // `.claude/worktrees/` holds full working copies created by agent sessions,
  // linted in their own checkout.
  // A `tests/fixtures/` file is malformed on purpose, so linting it reports
  // the very defect a test asserts on.
  // `.wxt/` and `.output/` are written by `wxt prepare` and `wxt build`, and
  // `test-results/` and `playwright-report/` by the end-to-end suite.
  globalIgnores([
    "dist/",
    ".wxt/",
    ".output/",
    "coverage/",
    "test-results/",
    "playwright-report/",
    ".claude/skills/",
    ".claude/worktrees/",
    "tests/fixtures/",
  ]),
  {
    linterOptions: {
      // A disable directive that no longer suppresses anything is dead weight
      // that hides the next real violation.
      reportUnusedDisableDirectives: "error",
    },
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          // `@ts-ignore` hides an error forever; `@ts-expect-error` fails once
          // the underlying problem is gone, so it is the only allowed escape
          // hatch and it must say why.
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": false,
          "ts-expect-error": "allow-with-description",
          minimumDescriptionLength: 10,
        },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports" },
      ],
      "no-console": "error",
      "no-restricted-syntax": ["error", NO_ENUM],
    },
  },
  {
    // Manifest V3 forbids executing code that is not in the package, and the
    // default extension CSP blocks `eval` at runtime anyway. These make the
    // attempt a lint error rather than a console error in a user's browser.
    name: "src/no-dynamic-code",
    files: ["src/**/*.ts", "src/**/*.tsx"],
    rules: {
      "no-eval": "error",
      "no-implied-eval": "off",
      "@typescript-eslint/no-implied-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
    },
  },
  {
    name: "src/shared-syntax",
    files: ["src/**/*.ts", "src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", NO_ENUM, NO_EXPORT_STAR, ...NO_HTML_STRINGS],

      // A `switch` over a union is the one place where adding a member to that
      // union silently changes behavior instead of failing to compile. With
      // `considerDefaultExhaustiveForUnions`, a `default` branch is accepted as
      // the deliberate answer, so this asks for a decision rather than for a
      // case per member.
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },
  {
    name: "public-api/explicit-surface",
    files: ["src/**/*.ts", "src/**/*.tsx"],
    // WXT finds an entrypoint by its file name under `src/entrypoints/` and
    // reads its default export (`defineBackground`, `defineContentScript`), so
    // that tree is the one place where a default export is the interface
    // rather than an unnamed hole in one. Everywhere else under `src/` the
    // surface stays named exports, which is what a reviewer can read a diff of.
    ignores: ["src/entrypoints/**"],
    rules: {
      "no-restricted-exports": [
        "error",
        {
          restrictDefaultExports: {
            direct: true,
            named: true,
            defaultFrom: true,
            namedFrom: true,
            namespaceFrom: true,
          },
        },
      ],
    },
  },
  {
    name: "src/size-budget",
    files: ["src/**/*.ts", "src/**/*.tsx"],
    rules: {
      // Blank lines and comments count, deliberately: the budget is on how
      // much a reader has to hold at once, and a file is not easier to follow
      // because two thirds of it is prose. 200 is a ceiling, not a target —
      // every module under `src/` is well under it today, so the rule fires
      // only on a file that grew past the point where it does one thing.
      // Splitting is the answer; raising the number or writing a disable
      // directive is what AGENTS.md's "never weaken a gate" rules out.
      //
      // `tests/**` and `scripts/**` are deliberately outside this: a table-
      // driven suite and a repository automation entry point are both long by
      // nature, and capping them would buy nothing but split files.
      "max-lines": ["error", { max: 200, skipBlankLines: false, skipComments: false }],
    },
  },
  {
    // An entrypoint is wiring, and WXT bundles each one separately: logic
    // written here cannot be unit-tested without a browser, and a helper
    // shared between two entrypoints is bundled into both. Keep each file to
    // the calls that join the zones below.
    name: "src/entrypoints-stay-thin",
    files: ["src/entrypoints/**/*.ts", "src/entrypoints/**/*.tsx"],
    rules: {
      "max-lines": ["error", { max: 60, skipBlankLines: false, skipComments: false }],
    },
  },
  // --- zone boundaries -------------------------------------------------------
  //
  // AGENTS.md states one import order — `entrypoints` on top, `content` below
  // it — and the blocks below are that order, written per zone as what each one
  // may not name. The `background` and `components` zones do not exist; they
  // stay forbidden so one added later starts outside the content script's reach. `tests/boundaries.test.ts` asserts the same shape from the module
  // graph, so deleting a block here still fails the suite.
  //
  // `no-restricted-imports` options replace rather than merge across config
  // objects, exactly like `no-restricted-syntax` (see NO_EXPORT_STAR above).
  // The blocks match disjoint file sets on purpose, so none of them can
  // silently drop another's patterns. Keep a new block disjoint from them too.
  {
    name: "boundaries/content-runs-without-a-screen",
    files: ["src/content/**/*.ts", "src/content/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [...UI_LIBRARIES, ...ZONE.components],
              message: NO_SCREEN_IN_A_WORKER,
            },
            {
              group: [...ZONE.entrypoints, ...ZONE.background],
              message:
                "src/content/ runs inside a web page. It reaches another extension context by message, never by import — an import would bundle that context's code into every page the script matches.",
            },
          ],
        },
      ],
    },
  },
  {
    // An extension page under src/entrypoints/<name>/ is a separate program
    // from the content script. None exists today; one added later sends a
    // message, because importing another context's zone bundles a second,
    // disconnected copy of its code into the page.
    name: "boundaries/screens-message-the-worker",
    files: ["src/entrypoints/*/**/*.ts", "src/entrypoints/*/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [...ZONE.background, ...ZONE.content],
              message:
                "An extension page reaches another context by message. Importing src/background/ or src/content/ bundles a copy of that code into the page, where it runs disconnected from the real context.",
            },
          ],
        },
      ],
    },
  },
  {
    name: "automation/node-scripts",
    files: ["scripts/**/*.mjs", ".agents/skills/**/*.mjs"],
    rules: {
      // These files are the CLI surface of repository automation.
      "no-console": "off",

      // Automation must run on plain Node before `pnpm install`, so it is
      // authored as `.mjs` and declares its boundary types in JSDoc, which
      // `checkJs` enforces just as strictly. This rule only recognises
      // TypeScript annotations, so leaving it on would demand syntax that is
      // not valid JavaScript.
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },
  {
    // The `writing-tests` skill states these rules in prose; this is what enforces the
    // ones a linter can see. The recommended set is taken as published and the
    // escalations below are the entries this repository will not run on
    // "warn", starting with the two that quietly shrink the suite.
    ...vitest.configs.recommended,
    name: "tests/vitest-rules",
    files: ["tests/**/*.ts", "tests/**/*.tsx"],
    rules: {
      ...vitest.configs.recommended.rules,

      // "No it.skip/it.todo left on main" and "a focused test never lands".
      "vitest/no-focused-tests": "error",
      "vitest/no-disabled-tests": "error",

      // An assertion outside a test reports nothing when it fails, and a test
      // with no assertion passes whatever the code does. `expectTypeOf` is
      // listed because a case whose whole assertion is type-level — see the
      // `type-testing` skill — has no runtime `expect` and is not meant to;
      // without it here, `expect-expect` would report such a case as
      // assertion-less.
      "vitest/no-standalone-expect": "error",
      "vitest/expect-expect": [
        "error",
        { assertFunctionNames: ["expect", "expectTypeOf"] },
      ],
      "vitest/valid-expect": "error",

      // One spelling, so a search for a test finds every one of them.
      "vitest/consistent-test-it": ["error", { fn: "it" }],

      // `vitest/require-top-level-describe` is deliberately left off. Several
      // suites here own a fixture for the whole file — a temp git repository,
      // a packed tarball — and set it up in a file-level `beforeAll`, which
      // this rule forbids. Satisfying it would mean wrapping five whole files
      // in an extra describe for no gain in what the tests assert.
      //
      // `vitest/no-conditional-expect` comes from the recommended set and is
      // turned off for the same kind of reason: AGENTS.md prescribes
      // asserting on a caught error inside `catch`, and the workflow suite
      // branches on what the repository actually contains before asserting
      // against it.
      "vitest/no-conditional-expect": "off",
    },
  },
  {
    name: "tests/relaxations",
    files: ["tests/**/*.ts", "tests/**/*.tsx"],
    rules: {
      // Tests deliberately construct invalid input to prove it is rejected.
      "@typescript-eslint/no-confusing-void-expression": "off",
    },
  },
  {
    name: "boundaries/private-trees-are-not-importable",
    files: ["tests/**/*.ts", "tests/**/*.tsx", "e2e/**/*.ts", "scripts/**/*.mjs"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // `dist/internal` used to be listed beside this: the same module
              // after a build, back when this repository published a tarball.
              // Nothing builds to `dist/` any more (issue #4 removed the
              // packaging gates), so the built spelling is gone and the source
              // one is the whole rule.
              // The `@/` spellings are the same module through the alias
              // `tsconfig.json` declares, which no `**/src/...` pattern sees.
              group: [
                "**/src/internal",
                "**/src/internal/**",
                "@/internal",
                "@/internal/**",
              ],
              message: INTERNAL_IS_PRIVATE,
            },
          ],
        },
      ],
    },
  },
  // Must stay last: turns off stylistic rules that would fight Prettier.
  eslintConfigPrettier,
]);
