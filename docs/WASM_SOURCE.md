# Swiss Ephemerisの対応ソース

## 配布物と対応コミット

- npm: `swisseph-wasm@0.1.0`
- npm公開時のgitHead: `d35e7f75a28a196688dbdafc5f4e668c1ee6ba84`
- 固定ソース: https://github.com/prolaxu/swisseph-wasm/tree/d35e7f75a28a196688dbdafc5f4e668c1ee6ba84
- 同梱アーカイブ: `public/source/swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz`
- 取得元: https://codeload.github.com/prolaxu/swisseph-wasm/tar.gz/d35e7f75a28a196688dbdafc5f4e668c1ee6ba84

2026-09-09にnpmの公開メタデータとGitHub Git tree APIを照合しました。
現在の配布物のGit blob SHA-1は次の値と一致します。

| 上流ファイル | Git blob SHA-1 |
| --- | --- |
| `wasm/swisseph.wasm` | `a58d1b88947685562b367e56607c3b8002409a00` |
| `wasm/swisseph.data` | `03850e4899bd8e621869786ded88b515d39a8d9c` |
| `wasm/swisseph.js` | `f7d36e518e9f3743f1ea27b19a0aa1d7c75af225` |
| `src/swisseph.js` | `415647294bd970e00f7455f428ebd50c9b4cd279` |

`pnpm source:verify`で現在の配布物、インストール済みラッパー、ソースアーカイブの
SHA-256を確認できます。ハッシュは`licenses/wasm-source.json`に記録します。

## 上流ソースからの再ビルド

WindowsではWSLなどのBash環境を使います。Node.jsとEmscripten SDKの`emcc`が必要です。
SDKの導入方法: https://emscripten.org/docs/getting_started/downloads.html

```bash
tar -xzf public/source/swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz
cd swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84
bash init-dependency.sh
bash compile.sh
npm test
```

作業は別の一時ディレクトリで行ってください。`deps/swisseph/`にCソース、
`deps/sweph/`に天体データが同梱されており、`compile.sh`が公開関数やEmscripten設定を定義します。
出力は`wasm/swisseph.js`、`swisseph.wasm`、`swisseph.data`です。

上流READMEはEmscripten 3.xでの動作に言及し、同コミットのCIは`latest`を使っています。
配布物を生成した厳密なコンパイラ版は確認できませんでした。この環境ではC→WASMの
再コンパイルを実行しておらず、バイト単位の再現性は未検証です。
確認済みなのは、配布バイナリがこの固定コミットに含まれるものと一致することです。

## このアプリへの組み込み

通常のアプリビルドは`pnpm install --frozen-lockfile`と`pnpm build`で行います。
ラッパーはnpm依存、WASMとデータは`public/swisseph/`から配信します。
`vite.config.ts`はラッパーの資産参照先を`BASE_URL + 'swisseph/'`へ変更します。
ソース公開にはこの設定、ロックファイル、アプリのソースも含めます。

WASMを変更する際は、JavaScriptのglueコードを含め同じビルド由来のファイルを使い、
ラッパーもローカルパッケージなどで固定してください。WASMだけを置き換えないでください。
更新後はソースアーカイブ、ハッシュ、ライセンス通知も更新し、計算テストを実行します。
