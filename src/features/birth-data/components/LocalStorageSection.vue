<script setup lang="ts">
defineProps<{
  hasSavedData: boolean
  notice?: string | null
}>()

const emit = defineEmits<{
  delete: []
}>()

const shouldSave = defineModel<boolean>({ required: true })
</script>

<template>
  <section class="storage-section">
    <label class="checkbox-field">
      <input v-model="shouldSave" type="checkbox" />
      <span>この端末に出生情報を保存する</span>
    </label>

    <p class="privacy-note">
      出生情報はこのブラウザ内にのみ保存され、このアプリのサーバーには保存されません。
      地名検索時は、検索した地名が地図サービスへ送信されます。
    </p>

    <button
      class="text-button text-button--danger"
      type="button"
      :disabled="!hasSavedData"
      @click="emit('delete')"
    >
      この端末の保存データを削除
    </button>
    <p v-if="notice" class="storage-notice" role="status">{{ notice }}</p>
  </section>
</template>
