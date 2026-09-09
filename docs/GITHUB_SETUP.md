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

この手順はサイトの公開先を決める前にも実行できます。サイト公開時のSPAルーティング、
地図サービス、保存挙動など、別のレビュー項目は引き続き対応します。
