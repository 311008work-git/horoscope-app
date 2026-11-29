<script setup lang="ts">
import { RouterLink } from 'vue-router'

const sourceCodeUrl = import.meta.env.VITE_SOURCE_CODE_URL
</script>

<template>
  <footer class="app-footer">
    <RouterLink to="/about">このサイトについて</RouterLink>
    <RouterLink to="/legal">ライセンス・プライバシー</RouterLink>
    <RouterLink to="/about#contact">お問い合わせ</RouterLink>
    <a v-if="sourceCodeUrl" :href="sourceCodeUrl" target="_blank" rel="noreferrer">
      ソースコード
    </a>
    <RouterLink v-else to="/legal#source-code">ソースコード</RouterLink>
  </footer>
</template>
