# GitHubへ初めて公開する

ローカルGitリポジトリは`main`ブランチで初期化済みです。
公開予定先は`https://github.com/311008work-git/horoscope-app`です。
GitHubへの作成・送信と、本番のソースコードURL設定はログイン後に行います。

## 公開するもの

アプリのソース、テスト、設定、README、LICENSE、第三者通知、ロックファイル、
WASM・タイムゾーン境界データ、WASMの対応ソースアーカイブを含めます。
`.env.local`などの実環境設定、`node_modules/`、`dist/`、キャッシュは除外します。
`.env.example`は値のない設定例です。`VITE_`の変数はビルド後に利用者から見えるので秘密鍵を置かないでください。

## GitHub側の作成

GitHubで所有者`311008work-git`、リポジトリ名`horoscope-app`を指定し、Publicの空リポジトリを作ります。
README・ライセンス・.gitignoreはこのフォルダにあるため、GitHub側では追加しません。
リポジトリの公開はWebサイトのデプロイとは別です。

## 初回コミットと送信

この作業フォルダはGitHubの公開アカウント名とnoreplyアドレスを使います。
既に実行済みの初期設定・コミットは繰り返す必要がありません。

```sh
git status --short
git config user.name "311008work-git"
git config user.email "245577366+311008work-git@users.noreply.github.com"
git add .
git diff --cached --stat
git diff --cached --name-only
git commit -m "Initial horoscope app"
git remote add origin https://github.com/311008work-git/horoscope-app.git
git push -u origin main
```

`git config`はこのリポジトリだけに設定します。originが既にあれば追加は不要です。
認証はGitHubのブラウザログイン／Git Credential Managerなどで行い、トークンをファイルに記載しません。

## アプリから公開ソースへのリンク

公開コミットを`git rev-parse HEAD`で取得し、本番ビルド用の環境設定で
`VITE_SOURCE_CODE_URL=https://github.com/311008work-git/horoscope-app/tree/COMMIT_SHA`
を指定します。ビルドに対応するコミットへのリンクにしてください。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

## GitHub Pages用ビルド

公開予定URLは `https://311008work-git.github.io/horoscope-app/` です。
次のコマンドはローカルのビルドとプレビューだけを行い、公開はしません。

```sh
pnpm build:pages
pnpm preview:pages
```

PowerShellの実行ポリシーで止まる場合は `pnpm.cmd` を使ってください。
プレビューの `/horoscope-app/` を開きます（通常は `http://localhost:4173/horoscope-app/`）。
Pages版は `/horoscope-app/#/about` のようなハッシュ形式を使い、直接アクセス・再読み込みの404を防ぎます。
普段の `pnpm dev` と通常の `pnpm build` は従来のURL形式のままです。
ライセンス、タイムゾーンデータ、WASMも `/horoscope-app/` 以下から取得します。

公開時は `build:pages` の出力 `dist/` をデプロイしてください。
公開用MapTilerキーと対応コミットの `VITE_SOURCE_CODE_URL` はビルド時に設定します。
`.env.local` の開発用キーもビルドに取り込まれるため、手元で生成した `dist/` をそのまま公開しないでください。
GitHub Actionsの設定は `.github/workflows/pages.yml` に用意しています。
公開用キーの設定・実際のアップロードは別途行います。
リポジトリ名を変更する場合は `vite.config.ts` のPages用 `base` も変更してください。

## GitHub側の設定と手動公開

1. 公開用MapTilerキーのAllowed HTTP Originsを `311008work-git.github.io` に制限します。
2. リポジトリの Settings → Secrets and variables → Actions → New repository secret に
   `MAPTILER_API_KEY` という名前で公開用キーを保存します。キーをソースやチャットには貼りません。
3. Settings → Pages → Build and deployment → Source を GitHub Actions にします。
4. ソースの公開内容を確認した後、Actions → Publish GitHub Pages → Run workflow で `main` を指定します。
5. 公開URLで地図・鑑定・ライセンス・ソースリンクを確認します。

このワークフローは手動実行のみで、pushしただけではサイトは公開・更新されません。
テストやビルドが失敗した場合、またはキーが未設定の場合はデプロイしません。
対応ソースへのURLは、ビルドしたコミットのSHAから自動設定されます。
GitHub Actions上の実行は未確認のため、初回は実行ログも確認してください。
Secretsに保存しても、地図用キーは公開JavaScriptには含まれます。利用元制限と利用上限の設定は必須です。
