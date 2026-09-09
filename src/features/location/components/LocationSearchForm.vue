<script setup lang="ts">
defineProps<{
  isLoading: boolean
}>()

const emit = defineEmits<{
  search: []
}>()

const query = defineModel<string>({ required: true })
</script>

<template>
  <form class="location-search-form" role="search" @submit.prevent="emit('search')">
    <label for="location-query">地名</label>
    <div>
      <input
        id="location-query"
        v-model="query"
        type="search"
        placeholder="例：東京都新宿区"
        autocomplete="off"
        enterkeyhint="search"
      />
      <button type="submit" :disabled="isLoading">
        {{ isLoading ? '検索中…' : '検索' }}
      </button>
    </div>
    <p>2文字以上の地名を入力し、検索ボタンを押してください。</p>
  </form>
</template>
