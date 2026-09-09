<script setup lang="ts">
import AppFooter from '@/shared/components/AppFooter.vue'

defineProps<{
  eyebrow?: string
  title: string
  description?: string
}>()
</script>

<template>
  <main class="page-shell">
    <div class="page-frame">
      <section class="page-card">
        <p v-if="eyebrow" class="page-eyebrow">{{ eyebrow }}</p>
        <h1>{{ title }}</h1>
        <p v-if="description" class="page-description">{{ description }}</p>
        <slot />
      </section>
      <AppFooter />
    </div>
  </main>
</template>
