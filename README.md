# Udemy Dark Mode

[![CI](https://github.com/tomada1114/udemy-dark-mode/actions/workflows/ci.yml/badge.svg)](https://github.com/tomada1114/udemy-dark-mode/actions/workflows/ci.yml)

English | [日本語](README.ja.md)

A Chrome extension that shows Udemy's lecture page in a dark theme: the course content
sidebar, the transcript, the tabs under the video (Overview, Q&A, Notes, Announcements,
Reviews, Learning tools) and the header.

![The Udemy lecture page in dark mode (course content masked)](docs/images/screenshot.png)

- **Lecture pages only.** It runs on `https://www.udemy.com/course/*/learn/*` and
  nowhere else.
- **Nothing to set up.** Open a lecture and the page is dark. There is no popup and no
  settings page.
- **No permissions beyond that page.** It adds one stylesheet. It reads nothing, stores
  nothing and sends nothing.

It is not affiliated with or endorsed by Udemy.

## Install

The extension is not in the Chrome Web Store. Build it and load it unpacked.

You need Node.js 24 (see `.node-version`) and Corepack.

```sh
git clone https://github.com/tomada1114/udemy-dark-mode.git
cd udemy-dark-mode
corepack enable
pnpm install
pnpm build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select `.output/chrome-mv3` inside the clone. The folder
   starts with a dot, so in the macOS file dialog press <kbd>Cmd</kbd>+<kbd>Shift</kbd>+
   <kbd>.</kbd> to show it, or <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> to type the
   path.
3. Open a Udemy lecture.

Microsoft Edge works the same way: run `pnpm build:edge` and load `.output/edge-mv3`
from `edge://extensions`.

To update, `git pull`, run `pnpm build` again, press the reload button on the
extension's card in `chrome://extensions`, and reload the Udemy tab.

## How it works

The content script (`src/entrypoints/content.ts`) adds a `<style>` element at
`document_start`, so the page never flashes white. The stylesheet lives in
[`src/content/dark-theme.ts`](src/content/dark-theme.ts), with the rules for quizzes and
practice tests in [`src/content/quiz-theme.ts`](src/content/quiz-theme.ts):

- It overrides Udemy's `--applied-*` color tokens with `!important`, because Udemy loads
  more stylesheets after the extension's and those redefine the tokens.
- Many of Udemy's components have colors compiled in as literals, so those are matched
  by the stable prefix of their CSS-module class, such as `[class*="sidebar--content"]`.
  The hash after the prefix changes with every Udemy deploy; the prefix rarely does.

When Udemy renames a component, the part it styled turns light again. That is the most
likely bug, and the easiest to fix.

## Reporting a light spot

Open an [issue](https://github.com/tomada1114/udemy-dark-mode/issues/new/choose) with a
screenshot of what stayed light (mask the course content if you like) and, if you can,
the element's class name from DevTools.

## Development

```sh
pnpm check:quick      # format, lint, typecheck, unit tests
pnpm e2e:browsers     # once per machine: Playwright's Chromium
pnpm build && pnpm test:manifest && pnpm test:e2e
pnpm check:source     # everything CI runs
```

The end-to-end suite loads the built extension into headless Chromium and checks it
against a fake lecture page served by the test, so it runs offline.
[CONTRIBUTING.md](CONTRIBUTING.md) has the full workflow, and [AGENTS.md](AGENTS.md) has
the architecture and the rules every change follows.

## License

[MIT](LICENSE) © tomada
