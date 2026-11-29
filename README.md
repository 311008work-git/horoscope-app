# ホロスコープアプリ

生年月日・出生時間・出生地から出生図を作成し、天体・星座・ハウス・アスペクトの意味を確認できるVue製Webアプリです。

天体位置、12ハウス、ASC、MCはSwiss Ephemerisを使用してブラウザ内で計算します。占星術上の解釈は、自分を知るための参考情報として表示します。

## 主な機能

- 生年月日（1960年〜現在）と出生時間の入力
- 出生時間が不明な場合、現地時刻の正午を仮定した参考チャートを作成
- 地名検索と地図上での位置調整
- 緯度・経度とタイムゾーンを使用した出生時刻のUTC変換
- Swiss Ephemerisによる主要10天体、逆行、12ハウス、ASC、MCの計算
- コンジャンクション、セクスタイル、スクエア、トライン、オポジションの表示
- 天体・星座・ハウス・アスペクト・ASC・MCの解説パネル
- 主要配置をまとめた5セクションの総合鑑定文
- 太陽・月・ASCを含む共有用PNG画像の生成
- Web Share API対応端末での画像共有と、非対応環境でのPNG保存
- 出生情報のブラウザ内保存・復元・削除
- PC・スマートフォン向けのレスポンシブ表示

出生情報と鑑定結果はアプリのサーバーへ送信しません。保存を選んだ出生情報は、利用中のブラウザの`localStorage`にのみ保存されます。

## 使用技術

- Vue 3
- TypeScript
- Vite
- Pinia
- Vue Router
- Swiss Ephemeris（`swisseph-wasm`）
- MapLibre GL JS
- MapTiler（地図・地名検索） / OpenStreetMap（地図データ）
- Zen Kaku Gothic New
- Vitest

## 必要な環境

- Node.js 24系（動作確認: 24.19.0、`.nvmrc`に記録）
- pnpm 11.19.0（`package.json`の`packageManager`に記録）

## ローカルで起動

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに表示されたローカルURLをブラウザで開きます。環境変数を指定しない場合も、Swiss Ephemerisによる実計算が使用されます。

### 同じWi-Fiのスマートフォンで確認

```sh
pnpm dev --host
```

PCのIPv4アドレスを確認し、スマートフォンから`http://PCのIPv4アドレス:5173/`を開きます。PCとスマートフォンは同じネットワークへ接続してください。

## 開発用の仮計算

チャート画面だけを軽量に確認したい場合は、明示的にモック計算へ切り替えられます。

PowerShell：

```powershell
$env:VITE_HOROSCOPE_CALCULATOR='mock'
pnpm dev
```

モック計算は画面開発とテスト専用です。通常起動と公開ビルドでは使用しません。

## 検証とビルド

```sh
pnpm test
pnpm run type-check
pnpm run build
```

ビルド結果は`dist/`へ出力されます。
GitHub Pages向けには `pnpm build:pages` を使い、`pnpm preview:pages` でローカル確認します。
公開版は `/horoscope-app/#/about` のようなURL形式です。これらのコマンドだけでは公開されません。
ビルド時にWASMと対応ソースのハッシュ、第三者ライセンス、型を確認します。
WASMの対応ソースと再ビルド手順は[docs/WASM_SOURCE.md](docs/WASM_SOURCE.md)にあります。
GitHubへ初めて公開する手順は[docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md)を参照してください。

## 主な構成

```text
src/
├─ app/                         # ルーター、Piniaストア
├─ features/
│  ├─ birth-data/              # 入力モデル、検証、端末内保存、時刻変換
│  ├─ horoscope/
│  │  ├─ calculators/          # Swiss Ephemeris、アスペクト、開発用モック計算
│  │  ├─ components/           # チャート、解説、総合鑑定
│  │  ├─ definitions/          # 天体、星座、ハウスの固定定義
│  │  ├─ interpretations/      # 占星術上の一般的な解釈
│  │  ├─ readings/             # 総合鑑定文の生成
│  │  └─ sharing/              # 共有画像の生成
│  └─ location/                # 地名検索、地図、タイムゾーン判定
├─ pages/                      # 各画面
└─ shared/                     # 共通UIとスタイル
```

計算処理は`HoroscopeCalculator`インターフェースで画面から分離しています。通常は`SwissEphemerisCalculator`を使用し、`VITE_HOROSCOPE_CALCULATOR=mock`を指定した場合だけ`MockHoroscopeCalculator`へ切り替わります。

## 出生時間が不明な場合

出生時間が不明な場合は、出生地の現地時刻の正午を仮定します。そのため天体の星座は参考にできますが、月の位置、ASC、MC、ハウスは実際の出生時間によって変わる可能性があります。結果画面にも参考チャートであることを表示します。

## 地図・地名検索

地図と地名検索にはMapTilerを利用します。`.env.example`を参考に、`.env.local`へ `VITE_MAPTILER_API_KEY` を設定してください。

- 地名検索はユーザーが検索ボタンを押したときだけ実行
- 連続リクエストの間隔を制限
- 同一セッション内で検索結果を一時キャッシュ
- 地図と検索画面にMapTiler・OpenStreetMapの帰属表示を掲載

キーは配信後に閲覧可能なため、MapTiler側のAllowed HTTP Originsで利用元を制限します。
開発用と公開用のキーは分けてください。利用上限と契約条件は公開前に確認してください。

## データとプライバシー

- 天体計算と鑑定文の生成はブラウザ内で実行します。
- 出生情報は、ユーザーが保存を選んだ場合のみ`localStorage`へ保存します。
- タイムゾーン判定にはアプリへ同梱した境界データを使用します。
- 地名検索時は検索文字列がMapTilerへ送信されます。
- 地図表示時は、表示に必要なタイルを地図サービスから取得します。
- 共有画像に生年月日、出生時間、出生地、緯度・経度は含めません。

アプリ内の「ライセンス・プライバシー」ページから現在の方針を確認できます。

## 公開前のライセンス対応

アプリ本体はAGPL-3.0-or-laterです。`LICENSE`にGNU公式の全文を収録しています。
`pnpm licenses:generate`で本番依存の通知と同梱データのライセンスを生成します。
`pnpm build`も必ず生成処理を実行し、本文が見つからない依存があれば停止します。
公開物には`AGPL-3.0.txt`と`THIRD_PARTY_LICENSES.txt`が含まれ、法務ページから開けます。
出典・補足は`THIRD_PARTY_NOTICES.md`と`licenses/ASSET_SOURCES.md`を参照してください。

Swiss EphemerisはAGPLとProfessional Licenseの選択制です。このプロジェクトではAGPLを選びます。
広告の有無だけでProfessional Licenseが必須になるわけではありません。
公式条件：https://www.astro.com/swisseph/swephinfo_e.htm

## 現在の公開前タスク

- 公開中のバージョンに対応するソースコードURL（VITE_SOURCE_CODE_URL）の設定
- GitHubリポジトリの作成と、対応する公開コミットの設定
- GitHub Pagesのデプロイ設定と公開URLでの動作確認
- MapTiler公開用キーの利用元制限と利用上限の確認
- スマートフォン実機の画像保存・共有と、通信障害からの復旧確認

初期公開では広告を表示しません。
