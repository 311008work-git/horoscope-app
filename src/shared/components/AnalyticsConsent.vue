<script setup lang="ts">
import { analyticsAvailable, analyticsSettingsOpen, setAnalyticsConsent } from '@/app/analytics'
</script>

<template>
  <aside v-if="analyticsAvailable && analyticsSettingsOpen" class="analytics-consent" aria-labelledby="analytics-title">
    <h2 id="analytics-title">アクセス解析へのご協力</h2>
    <p>使いやすさの改善のため、Google Analyticsで閲覧画面と鑑定・画像共有の利用状況を計測します。出生情報や鑑定内容は送りません。許可しなくてもすべての機能を利用できます。</p>
    <RouterLink to="/legal#analytics-settings">詳しい説明・設定変更</RouterLink>
    <div class="analytics-actions">
      <button type="button" @click="setAnalyticsConsent('denied')">許可しない</button>
      <button type="button" @click="setAnalyticsConsent('granted')">許可する</button>
    </div>
  </aside>
</template>

<style scoped>
.analytics-consent { position: fixed; z-index: 1000; bottom: 16px; left: 16px; right: 16px; margin: auto; max-width: 580px; max-height: 65dvh; overflow: auto; padding: 20px; background: white; border: 1px solid #d9d6e8; border-radius: 16px; box-shadow: 0 6px 32px #34304b25; }
h2 { font-size: 1rem; margin: 0 0 8px; }
p { font-size: .85rem; line-height: 1.8; }
.analytics-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
button { flex: 1; min-height: 44px; padding: 8px 16px; }
</style>
