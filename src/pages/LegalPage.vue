<script setup lang="ts">
import { RouterLink } from 'vue-router'

import PageShell from '@/shared/components/PageShell.vue'
import { analyticsAvailable, analyticsConsent, setAnalyticsConsent } from '@/app/analytics'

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
          このアプリは、Swiss Ephemeris、Vue、MapLibre GL JS、MapTiler、OpenStreetMap、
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
          <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">© MapTiler</a> ／
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap contributors
          </a>
        </p>
        <p>
          タイムゾーン境界データ：timezone-boundary-builder／OpenStreetMap由来のデータを利用しています（ODbL-1.0）。
          <a :href="`${licenseBaseUrl}timezone-data/timezones-1970.geojson.index.json`" target="_blank" rel="noreferrer">索引データ</a>
          ／ <a :href="`${licenseBaseUrl}timezone-data/timezones-1970.geojson.geo.dat`" download>境界データ</a>
          を取得できます。出典とライセンス全文は上記の第三者通知にも掲載しています。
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
          ユーザーが保存を選んだ場合、生年月日、出生時間とその不明設定、出生地名、緯度・経度、
          タイムゾーン、保存日時などをブラウザの
          localStorageへ保存します。保存データは入力画面から削除でき、
          ブラウザのサイトデータ削除によっても消去できます。
        </p>
        <p>
          また、チャートの見方を毎回自動表示しないため、ガイドを表示済みかどうかをlocalStorageへ保存します。
          この記録には出生情報を含みません。入力画面の削除ボタンは出生情報のみを削除します。
          ガイドの記録も消す場合は、ブラウザのサイトデータを削除してください。
          共用端末では出生情報を保存しないことをおすすめします。
        </p>

        <h3>地名検索と地図</h3>
        <p>
          地名検索時は検索文字列をMapTilerへ送信します。
          地図表示時は表示範囲に対応する地図データとロゴ等の取得のため、MapTilerと通信します。
          生年月日・出生時間をMapTilerへ送信する処理はありません。MapTilerには、IPアドレスやアクセス情報が
          通常のWeb通信として伝わる場合があります。
        </p>
        <p>
          検索した地名や地図の表示範囲から、閲覧している地域が推測される場合があります。
          検索には市区町村などを使い、個人名や詳細な住所を入力しないでください。
          詳しくは<a href="https://www.maptiler.com/privacy-policy/" target="_blank" rel="noopener noreferrer">MapTilerのプライバシーポリシー</a>をご確認ください。
        </p>

        <h3>サイトの配信</h3>
        <p>
          公開版の配信にはGitHub Pagesを使用します。GitHubはセキュリティ目的で訪問者のIPアドレスを記録・保存します。
          アプリ独自のアクセス解析とは別の取り扱いです。
          詳しくは<a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHubのプライバシー声明</a>をご確認ください。
        </p>

        <h3>共有機能</h3>
        <p>
          共有はユーザーがボタンを押した場合のみ実行します。共有画像にはチャート、太陽、月、
          ASCを掲載し、生年月日、出生時間、出生地、緯度・経度は含めません。
        </p>
        <p>
          ただし、チャートの配置から出生時期などが推測される可能性があり、匿名性を保証するものではありません。
          共有先はご自身で選び、公開範囲をご確認ください。共有後の画像は、共有先サービスの規約・方針に従って取り扱われます。
        </p>

        <h3>お問い合わせ</h3>
        <p>
          メールアドレスのコピーボタンだけでは、メールは送信されません。
          ご自身でメールを送信した場合、送信元アドレスと本文・添付資料を運営者が受け取り、問い合わせへの対応や不具合の確認に利用します。
          受信にはGmailを使用します。出生情報や詳しい住所、APIキーなどは送らないでください。
          連絡先は<RouterLink to="/about#contact">お問い合わせページ</RouterLink>に掲載しています。
        </p>

        <h3 id="analytics-settings">広告・アクセス解析</h3>
        <p>
          実広告は導入していません。公開版では、許可した方のみGoogle Analytics 4によるアクセス解析を行います。
          閲覧画面、鑑定完了、画像共有・保存の利用状況を、サービス改善のため計測します。
          出生情報、地名の検索文字列、座標、鑑定内容を解析へ送信する処理はありません。
        </p>
        <p>許可前はGoogleの解析タグを読み込みません。許可後はCookieによる識別子や端末・ブラウザ情報などがGoogleへ送信され、通信時にはIPアドレスも伝わります。広告目的の設定は無効にしています。</p>
        <p>許可・拒否の選択はこのブラウザのlocalStorageに保存します。出生情報の削除とは別の設定です。拒否へ変更すると以後の計測を停止し、このアプリが設定した解析Cookieを削除します。すでに送信されたデータはこの操作では削除されません。</p>
        <p><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Googleのプライバシーポリシー</a></p>
        <div v-if="analyticsAvailable">
          <p role="status">現在の設定：{{ analyticsConsent === 'granted' ? '許可' : analyticsConsent === 'denied' ? '拒否' : '未選択（計測なし）' }}</p>
          <button type="button" @click="setAnalyticsConsent('denied')">アクセス解析を拒否する</button>
          <button type="button" @click="setAnalyticsConsent('granted')">アクセス解析を許可する</button>
        </div>
        <p v-else>現在、この環境ではアクセス解析を停止しています。</p>
      </section>

      <p class="legal-updated-at">制定日：2026年8月26日 ／ 最終更新日：2026年12月1日</p>
    </div>

    <RouterLink class="secondary-link" to="/">入力画面へ戻る</RouterLink>
  </PageShell>
</template>
