<script setup lang="ts">
import { RouterLink } from 'vue-router'

import PageShell from '@/shared/components/PageShell.vue'

const sourceCodeUrl = import.meta.env.VITE_SOURCE_CODE_URL
const licenseBaseUrl = import.meta.env.BASE_URL
</script>

<template>
  <PageShell eyebrow="INFORMATION" title="ライセンス・プライバシー">
    <div class="legal-content">
      <section aria-labelledby="app-license-title">
        <h2 id="app-license-title">アプリのライセンス</h2>
        <p>
          このアプリのソースコードは、GNU Affero General Public License
          version 3以降（AGPL-3.0-or-later）の条件で公開します。
        </p>
        <p>
          このアプリは無保証で提供されます。利用者はライセンスの条件に従って、
          ソースコードの閲覧、複製、変更、再配布ができます。
        </p>
        <p>
          <a :href="`${licenseBaseUrl}AGPL-3.0.txt`" target="_blank" rel="noreferrer">
            AGPL-3.0ライセンス全文
          </a>
        </p>
      </section>

      <section id="source-code" aria-labelledby="source-code-title">
        <h2 id="source-code-title">ソースコード</h2>
        <p v-if="sourceCodeUrl">
          現在公開しているアプリに対応するソースコードは、
          <a :href="sourceCodeUrl" target="_blank" rel="noreferrer">こちらから取得できます</a>。
        </p>
        <p v-else class="legal-preparation-note">
          ソースコードの公開先は準備中です。一般公開前に、このアプリと対応する公開リポジトリへのリンクを掲載します。
        </p>
      </section>

      <section aria-labelledby="third-party-title">
        <h2 id="third-party-title">第三者のソフトウェアとデータ</h2>
        <p>
          このアプリは、Swiss Ephemeris、Vue、MapLibre GL JS、OpenStreetMap、
          Zen Kaku Gothic Newなどのソフトウェア、フォント、データを利用しています。
        </p>
        <p>
          <a :href="`${licenseBaseUrl}THIRD_PARTY_LICENSES.txt`" target="_blank" rel="noopener noreferrer">
            第三者ソフトウェアの著作権表示とライセンス全文
          </a>
          を確認できます。
        </p>
        <p>
          地図・地名データ：
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap contributors
          </a>
        </p>
        <p>
          天体計算ライブラリの
          <a :href="`${licenseBaseUrl}source/swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz`" download>
            対応ソースをダウンロード（約8MB）
          </a>
          ／
          <a :href="`${licenseBaseUrl}source/README.txt`" target="_blank" rel="noreferrer">ビルド手順</a>
        </p>
      </section>

      <section aria-labelledby="privacy-title">
        <h2 id="privacy-title">プライバシーについて</h2>
        <h3>出生情報と鑑定結果</h3>
        <p>
          天体計算と鑑定文の生成はブラウザ内で行います。出生情報と鑑定結果を、
          このアプリの運営サーバーへ送信する処理はありません。
        </p>

        <h3>ブラウザ内への保存</h3>
        <p>
          ユーザーが保存を選んだ場合、生年月日、出生時間、出生地をブラウザの
          localStorageへ保存します。保存データは入力画面から削除でき、
          ブラウザのサイトデータ削除によっても消去できます。
        </p>

        <h3>地名検索と地図</h3>
        <p>
          地名検索時は検索文字列をNominatimまたは設定された検索サービスへ送信します。
          地図表示時は、地図タイルの取得に必要な通信がOpenStreetMapまたは設定された
          地図サービスとの間で発生します。各サービスには、IPアドレスやアクセス情報が
          通常のWeb通信として伝わる場合があります。
        </p>

        <h3>共有機能</h3>
        <p>
          共有はユーザーがボタンを押した場合のみ実行します。共有画像にはチャート、太陽、月、
          ASCを掲載し、生年月日、出生時間、出生地、緯度・経度は含めません。
        </p>

        <h3>広告・アクセス解析</h3>
        <p>
          現在、実広告とアクセス解析は導入していません。導入する場合は、利用するサービス、
          取得する情報、オプトアウト方法をこのページへ追記します。
        </p>
      </section>

      <p class="legal-updated-at">制定日：2026年8月26日</p>
    </div>

    <RouterLink class="secondary-link" to="/">入力画面へ戻る</RouterLink>
  </PageShell>
</template>
