# Third-Party Notices

このプロジェクトは、以下の第三者ソフトウェア、フォント、データを利用しています。
公開ビルドに含まれるバージョンは`pnpm-lock.yaml`を参照してください。

| 名称 | ライセンス | 参照先 |
|---|---|---|
| Swiss Ephemeris | AGPL-3.0またはProfessional License | https://www.astro.com/swisseph/ |
| swisseph-wasm | GPL-3.0-or-later | https://github.com/prolaxu/swisseph-wasm |
| Vue | MIT | https://github.com/vuejs/core |
| Vue Router | MIT | https://github.com/vuejs/router |
| Pinia | MIT | https://github.com/vuejs/pinia |
| Zod | MIT | https://github.com/colinhacks/zod |
| MapLibre GL JS | BSD-3-Clause | https://github.com/maplibre/maplibre-gl-js |
| browser-geo-tz | MIT | https://www.npmjs.com/package/browser-geo-tz |
| Temporal Polyfill | ISC | https://github.com/js-temporal/temporal-polyfill |
| Zen Kaku Gothic New | SIL Open Font License 1.1 | https://github.com/googlefonts/zen-kakugothic |
| OpenStreetMap data | Open Database License 1.0 | https://www.openstreetmap.org/copyright |
| timezone-boundary-builder境界データ（node-geo-tz経由） | ODbL-1.0 | https://github.com/evansiroky/timezone-boundary-builder |

地図・地名検索には外部サービスのMapTiler Cloudを使用します。npmライブラリのライセンスとは別に、
サービスの利用条件と地図データの権利表記が適用されます。地図上のMapTilerロゴと帰属表示は維持します。

- 帰属表示・地図データの出典：https://www.maptiler.com/copyright/
- サービス利用条件：https://www.maptiler.com/terms/cloud/
- プライバシー：https://www.maptiler.com/privacy-policy/

本番の直接依存、推移的依存と必須peer依存の著作権表示およびライセンス本文は、
`pnpm licenses:generate`によって`public/THIRD_PARTY_LICENSES.txt`へ生成します。
`pnpm build`の前にも自動生成され、公開ビルドへ同梱されます。

本文が見つからない依存が追加されると生成・ビルドは失敗します。上流の原文を確認して
バージョンを限定した補足を追加してください。ビルドはネットワークを使わず生成します。
開発専用依存と任意の開発ツールpeerは対象外で、本番に不要なモジュールが保守的に含まれることもあります。

`LICENSE`はGNU公式のAGPL-3.0全文です。同じ本文を`public/AGPL-3.0.txt`へコピーします。
アプリ本体には`package.json`の宣言どおりAGPL-3.0-or-laterを適用します。
第三者ソフトウェア・フォント・データの元のライセンスを置き換えるものではありません。

同梱WASM・地理データの出典と補足は`licenses/ASSET_SOURCES.md`を参照してください。
stream-source 0.3.5は配布元に独立したLICENSEがないため、配布物の著作権表示と
package.jsonのBSD-3-Clause宣言をもとに標準条項を補足しています（上流原文との誤認を避ける注記付き）。
Swiss Ephemeris公式の二重ライセンス通知、GPL全文、地理データのODbL全文も同梱しています。

ライセンス本文の同梱とは別に、一般公開前には実際の配布物に対応するソース公開が必要です。
アプリのソースに加え、配布WASMを再構築する上流ソースの版とビルド手順も公開準備時に確認します。
