# Udemy ダークモード

[English](README.md) | 日本語

Udemy のレクチャー画面をダークテーマで表示する Chrome 拡張です。コースの内容のサイドバー、トランスクリプト、動画の下のタブ（概要・Q&A・メモ・お知らせ・レビュー・学習ツール）、ヘッダーが暗くなります。

![ダークモードにした Udemy のレクチャー画面（講座の中身はマスク済み）](docs/images/screenshot.png)

- **レクチャー画面だけ。** `https://www.udemy.com/course/*/learn/*` でだけ動きます。
- **設定不要。** レクチャーを開けば暗くなります。ポップアップも設定画面もありません。
- **余計な権限なし。**
  スタイルシートを1つ足すだけです。ページの内容を読まず、何も保存せず、どこにも送信しません。

Udemy とは無関係の非公式ツールです。

## インストール

Chrome ウェブストアには公開していません。ビルドして「パッケージ化されていない拡張機能」として読み込みます。

Node.js 24（`.node-version` のバージョン）と Corepack が必要です。

```sh
git clone https://github.com/tomada1114/udemy-dark-mode.git
cd udemy-dark-mode
corepack enable
pnpm install
pnpm build
```

1. `chrome://extensions` を開き、**デベロッパーモード**を ON にします。
2. **パッケージ化されていない拡張機能を読み込む**を押し、clone したフォルダの中の
   `.output/chrome-mv3` を選びます。ドットで始まる隠しフォルダなので、macOS では
   <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>.</kbd> で表示するか、
   <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> でパスを入力してください。
3. Udemy のレクチャーを開きます。

Microsoft Edge でも同じ手順です。`pnpm build:edge` を実行し、`edge://extensions` から
`.output/edge-mv3` を読み込みます。

更新するときは `git pull` して `pnpm build` し直し、`chrome://extensions`
で拡張の再読み込みボタンを押してから、Udemy のタブを再読み込みします。

## しくみ

コンテンツスクリプト（`src/entrypoints/content.ts`）が `document_start` で `<style>`
を足すので、白い画面が一瞬出ることはありません。スタイルシートは
[`src/content/dark-theme.ts`](src/content/dark-theme.ts)
に、小テストと演習テスト用のルールは
[`src/content/quiz-theme.ts`](src/content/quiz-theme.ts) にあります。

- Udemy の色トークン `--applied-*` を `!important`
  で上書きします。Udemy は拡張より後からスタイルシートを読み込み、トークンを定義し直すためです。
- Udemy のコンポーネントの多くは色がビルド時に直接書き込まれているので、
  `[class*="sidebar--content"]` のように CSS
  Modules のクラス名の前半で指定しています。後半のハッシュは Udemy のデプロイごとに変わりますが、前半はめったに変わりません。

Udemy がコンポーネントの名前を変えると、その部分が白く戻ります。いちばん起きやすい不具合で、直すのもいちばん簡単です。

## 白く残る箇所の報告

[Issue](https://github.com/tomada1114/udemy-dark-mode/issues/new/choose)
に、白く残った箇所のスクショ（講座の中身はマスクして構いません）と、できれば DevTools で見た要素のクラス名を添えてください。

## 開発

```sh
pnpm check:quick      # フォーマット・lint・型チェック・ユニットテスト
pnpm e2e:browsers     # マシンごとに1回: Playwright の Chromium
pnpm build && pnpm test:manifest && pnpm test:e2e
pnpm check:source     # CI と同じチェック一式
```

E2E テストはビルドした拡張をヘッドレスの Chromium に読み込み、テストが用意した偽のレクチャー画面で確認するので、オフラインで動きます。作業の流れは
[CONTRIBUTING.md](CONTRIBUTING.md)、設計とルールは
[AGENTS.md](AGENTS.md)（英語）にあります。

## ライセンス

[MIT](LICENSE) © tomada
