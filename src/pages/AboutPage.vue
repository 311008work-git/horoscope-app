<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import PageShell from '@/shared/components/PageShell.vue'

const contactEmail = '311008work+horoscope@gmail.com'
const copyMessage = ref('')
const isCopying = ref(false)
const showManualCopy = ref(false)

function selectEmail(event: Event) {
  (event.currentTarget as HTMLInputElement).select()
}

async function copyContactEmail() {
  if (isCopying.value) return
  isCopying.value = true
  copyMessage.value = ''
  try {
    await navigator.clipboard.writeText(contactEmail)
    showManualCopy.value = false
    copyMessage.value = 'メールアドレスをコピーしました。メールの宛先に貼り付けてください。'
  } catch {
    showManualCopy.value = true
    copyMessage.value = '自動コピーできませんでした。下のメールアドレスを選択して、手動でコピーしてください。'
  } finally {
    isCopying.value = false
  }
}
</script>

<template>
  <PageShell eyebrow="ABOUT" title="このサイトについて" description="星の配置を、自分を知るためのひとつのヒントに。">
    <div class="legal-content">
      <section aria-labelledby="about-intro">
        <h2 id="about-intro">ホロスコープを、気軽に眺める</h2>
        <p>生年月日・出生時間・出生地からホロスコープを作成し、天体や星座、ハウスの意味を確認できるアプリです。自分について考えるきっかけとして、気になる言葉を参考にしてみてください。</p>
        <p>現在は試験公開に向けて改善中です。無料で利用でき、アカウント登録は不要です。</p>
      </section>
      <section aria-labelledby="about-usage">
        <h2 id="about-usage">使い方</h2>
        <ol>
          <li>生年月日と、出生地での現地時刻を入力します。時間が不明な場合は「出生時間が分からない」を選びます。</li>
          <li>出生地を検索し、候補と地図を確認して場所を選びます。必要に応じて地図をタップし、ピンの位置を調整できます。</li>
          <li>「ホロスコープを見る」を押すと、チャートと総合鑑定を表示します。</li>
          <li>チャートの天体・星座・ハウス・ASC・MCや、アスペクト一覧をタップすると解説を読めます。見方に迷ったらチャートの「？」を開いてください。</li>
        </ol>
      </section>
      <section aria-labelledby="about-calculation">
        <h2 id="about-calculation">計算と鑑定について</h2>
        <p>天体の位置はSwiss Ephemerisを使い、ブラウザ内で計算します。星座はトロピカル方式、ハウスはプラシーダス方式を使用しています。鑑定文は配置に応じた説明を組み合わせて自動生成します。</p>
        <p>出生時間が不明な場合は、出生地の正午（12:00）を仮定します。特にASC・MC・ハウスは出生時間で大きく変わるため、参考チャートとしてご覧ください。</p>
        <p>一部の高緯度地域は現在のハウス方式では計算できません。また、夏時間の切り替えで時刻が重複・欠落する場合は補正の案内を表示します。出生当時の地域境界や時刻制度によって、追加の確認が必要な場合もあります。</p>
        <p>占星術の解釈は、性格や未来を科学的に証明・保証するものではありません。ご自身を決めつけるものではなく、ひとつの見方としてお楽しみください。</p>
      </section>
      <section aria-labelledby="about-credits">
        <h2 id="about-credits">制作・クレジット</h2>
        <p>制作：311008</p>
        <p>天体計算：Swiss Ephemeris ／ 地図・地名検索：MapTiler ／ 地図データ：OpenStreetMapなど ／ 地図描画：MapLibre GL JS ／ フォント：Zen Kaku Gothic New</p>
        <p>利用技術の権利表記、ライセンス全文、データの取り扱いは<RouterLink to="/legal">ライセンス・プライバシー</RouterLink>をご確認ください。</p>
      </section>
      <section id="contact" aria-labelledby="about-contact">
        <h2 id="about-contact">お問い合わせ・不具合報告</h2>
        <p>お問い合わせ用のメールアドレスは、<button class="contact-copy" type="button" :disabled="isCopying" aria-label="お問い合わせ用のメールアドレスをコピー" @click="copyContactEmail">こちら</button>を押すとコピーできます。</p>
        <p class="copy-status" role="status" aria-live="polite" aria-atomic="true">{{ copyMessage }}</p>
        <div v-if="showManualCopy" class="manual-copy">
          <label for="contact-email-manual">お問い合わせ用メールアドレス</label>
          <input id="contact-email-manual" type="text" :value="contactEmail" readonly spellcheck="false" aria-describedby="manual-copy-help" @focus="selectEmail" @click="selectEmail" />
          <p id="manual-copy-help">パソコンでは選択後に Ctrl+C（Macは ⌘C）、スマートフォンでは長押しして「コピー」を選んでください。</p>
        </div>
        <p>不具合の際は、ご利用の端末・ブラウザ、操作手順、表示されたエラーをお知らせください。個人で運営しているため、返信にお時間をいただく場合があります。</p>
        <p>生年月日・出生時間・詳しい住所・APIキーなどは送らないでください。スクリーンショットに含まれる場合も、その部分を隠してください。</p>
      </section>
    </div>
    <RouterLink class="back-link" to="/">← 入力画面へ戻る</RouterLink>
  </PageShell>
</template>

<style scoped>
ol { padding-left: 1.5em; color: var(--color-muted); font-size: 0.86rem; line-height: 1.85; }
li + li { margin-top: 8px; }
.contact-copy { appearance: none; border: 0; padding: 4px 2px; background: transparent; color: var(--color-primary, #6875b5); font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.contact-copy:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 3px; }
.contact-copy:disabled { cursor: wait; opacity: 0.65; }
.copy-status { min-height: 1.85em; }
.manual-copy { padding: 14px; border: 1px solid var(--color-line); border-radius: 10px; }
.manual-copy label { display: block; margin-bottom: 8px; font-size: 0.86rem; }
.manual-copy input { display: block; box-sizing: border-box; width: 100%; min-width: 0; padding: 10px; font: inherit; font-size: 16px; border: 1px solid var(--color-line); border-radius: 6px; }
.manual-copy input:focus-visible { outline: 2px solid var(--color-primary, #6875b5); outline-offset: 2px; }
</style>
