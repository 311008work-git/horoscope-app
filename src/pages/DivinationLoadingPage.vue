<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import { useRouter } from 'vue-router'

import { useBirthDataStore } from '@/app/stores/birthDataStore'
import { useHoroscopeStore } from '@/app/stores/horoscopeStore'
import DivinationAnimation from '@/features/horoscope/components/DivinationAnimation.vue'
import PageShell from '@/shared/components/PageShell.vue'
import { trackAction } from '@/app/analytics'

const MINIMUM_DISPLAY_TIME = 2500
const MESSAGE_INTERVAL = 800
const messages = [
  '天体の配置を読み取っています…',
  '星座とハウスを重ねています…',
  'あなたのチャートを整えています…',
]

const router = useRouter()
const birthDataStore = useBirthDataStore()
const horoscopeStore = useHoroscopeStore()
const { birthData } = storeToRefs(birthDataStore)

const state = ref<'loading' | 'error'>('loading')
const message = ref(messages[0]!)
const errorMessage = ref<string | null>(null)

let isActive = true
let messageTimer: ReturnType<typeof setInterval> | null = null
let delayTimer: ReturnType<typeof setTimeout> | null = null
let resolveDelay: (() => void) | null = null

function waitForMinimumDisplay() {
  return new Promise<void>((resolve) => {
    resolveDelay = resolve
    delayTimer = setTimeout(resolve, MINIMUM_DISPLAY_TIME)
  })
}

function startMessageRotation() {
  let index = 0
  message.value = messages[index]!
  messageTimer = setInterval(() => {
    index = (index + 1) % messages.length
    message.value = messages[index]!
  }, MESSAGE_INTERVAL)
}

function stopTimers() {
  if (messageTimer !== null) clearInterval(messageTimer)
  if (delayTimer !== null) clearTimeout(delayTimer)
  resolveDelay?.()
  resolveDelay = null
  messageTimer = null
  delayTimer = null
}

async function startReading() {
  stopTimers()
  state.value = 'loading'
  errorMessage.value = null

  if (!birthData.value.location) {
    state.value = 'error'
    errorMessage.value = '出生地が選択されていません。入力画面へ戻って出生地を選択してください。'
    return
  }

  startMessageRotation()
  const minimumDisplay = waitForMinimumDisplay()
  const generation = horoscopeStore.generate(birthData.value)

  await minimumDisplay
  const generatedChart = await generation
  if (!isActive) return

  stopTimers()

  if (!generatedChart) {
    state.value = 'error'
    errorMessage.value =
      horoscopeStore.generationError ?? 'チャートを生成できませんでした。もう一度お試しください。'
    return
  }

  const failure = await router.replace('/horoscope')
  if (!failure) trackAction('horoscope_generated')
}

onMounted(() => {
  isActive = true
  void startReading()
})

onBeforeUnmount(() => {
  isActive = false
  horoscopeStore.cancelGeneration()
  stopTimers()
})
</script>

<template>
  <PageShell
    eyebrow="READING"
    :title="state === 'loading' ? '鑑定しています' : '鑑定を開始できませんでした'"
    :description="
      state === 'loading'
        ? 'あなたの出生情報からチャートを作成しています。'
        : '入力内容を確認して、もう一度お試しください。'
    "
  >
    <template v-if="state === 'loading'">
      <DivinationAnimation :message="message" />
      <p class="loading-note">画面を閉じずにそのままお待ちください。</p>
      <RouterLink class="secondary-link" to="/">計算を中止して入力画面へ戻る</RouterLink>
    </template>

    <div v-else class="reading-error" role="alert">
      <span aria-hidden="true">!</span>
      <p>{{ errorMessage }}</p>
    </div>

    <div v-if="state === 'error'" class="reading-actions">
      <button class="primary-button" type="button" @click="startReading">もう一度試す</button>
      <RouterLink class="secondary-link" to="/">入力画面へ戻る</RouterLink>
    </div>
  </PageShell>
</template>
