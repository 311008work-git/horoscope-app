<script setup lang="ts">
import { RouterLink } from 'vue-router'

const sourceCodeUrl = import.meta.env.VITE_SOURCE_CODE_URL
</script>

<template>
  <footer class="app-footer">
    <RouterLink to="/legal">ライセンス・プライバシー</RouterLink>
    <a v-if="sourceCodeUrl" :href="sourceCodeUrl" target="_blank" rel="noreferrer">
      ソースコード
    </a>
    <RouterLink v-else to="/legal#source-code">ソースコード</RouterLink>
  </footer>
</template>
