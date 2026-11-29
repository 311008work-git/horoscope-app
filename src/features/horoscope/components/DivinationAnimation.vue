<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<template>
  <div class="divination-visual" aria-hidden="true">
    <div class="divination-orbit divination-orbit--outer">
      <span>☉</span>
    </div>
    <div class="divination-orbit divination-orbit--middle">
      <span>☽</span>
    </div>
    <div class="divination-orbit divination-orbit--inner">
      <span>✦</span>
    </div>
  </div>
  <p class="divination-status" aria-hidden="true">{{ message }}</p>
  <p class="sr-only" role="status">ホロスコープを計算しています。</p>
</template>
