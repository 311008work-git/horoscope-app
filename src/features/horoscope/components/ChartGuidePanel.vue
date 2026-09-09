<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'

import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { HoroscopeData } from '@/features/horoscope/models/horoscope'

const props = defineProps<{
  chart: HoroscopeData
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  selectPlanet: [planetId: 'sun' | 'moon']
  selectAscendant: []
}>()

const firstLookItems = computed(() => {
  const sun = props.chart.planets.find((planet) => planet.id === 'sun')
  const moon = props.chart.planets.find((planet) => planet.id === 'moon')
  const ascendant = props.chart.ascendant
  const ascendantZodiac = ascendant === null
    ? null
    : zodiacDefinitions[Math.floor(ascendant / 30) % zodiacDefinitions.length]

  return [
    sun && {
      id: 'sun',
      symbol: sun.symbol,
      label: `太陽：${sun.zodiacSign ? zodiacDefinitions.find((item) => item.id === sun.zodiacSign)?.name ?? '' : ''}`,
      description: '基本的な自分らしさ',
    },
    moon && {
      id: 'moon',
      symbol: moon.symbol,
      label: `月：${moon.zodiacSign ? zodiacDefinitions.find((item) => item.id === moon.zodiacSign)?.name ?? '' : ''}`,
      description: '感情や安心できる状態',
    },
    ascendantZodiac && {
      id: 'ascendant',
      symbol: 'ASC',
      label: `ASC：${ascendantZodiac.name}`,
      description: '周囲から見える印象',
    },
  ].filter(Boolean) as Array<{
    id: 'sun' | 'moon' | 'ascendant'
    symbol: string
    label: string
    description: string
  }>
})

function selectItem(id: 'sun' | 'moon' | 'ascendant') {
  if (id === 'ascendant') {
    emit('selectAscendant')
  } else {
    emit('selectPlanet', id)
  }
}

function handleEscape(event: KeyboardEvent) {
  if (props.open && event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', handleEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', handleEscape))
</script>

<template>
  <Teleport to="body">
    <Transition name="chart-guide">
      <div v-if="open" class="chart-guide-layer">
        <button
          class="chart-guide-backdrop"
          type="button"
          aria-label="チャートの見方を閉じる"
          @click="emit('close')"
        />

        <section
          class="chart-guide-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chart-guide-title"
        >
          <button
            class="chart-guide-close"
            type="button"
            aria-label="チャートの見方を閉じる"
            @click="emit('close')"
          >
            ×
          </button>

          <p class="chart-guide-eyebrow">CHART GUIDE</p>
          <h2 id="chart-guide-title">チャートの見方</h2>
          <p class="chart-guide-intro">
            円の外側から内側へ、星座・天体・ハウス・アスペクトを表示しています。気になる要素をタップすると詳しい意味を確認できます。
          </p>

          <dl class="chart-guide-elements">
            <div><dt>星座</dt><dd>性質がどのように現れるか</dd></div>
            <div><dt>天体</dt><dd>性格や行動のテーマ</dd></div>
            <div><dt>ハウス</dt><dd>どの分野に現れるか</dd></div>
            <div><dt>中央の線</dt><dd>天体同士の関係</dd></div>
            <div><dt>ASC</dt><dd>周囲から見える印象</dd></div>
            <div><dt>MC</dt><dd>仕事や社会で目指す方向</dd></div>
          </dl>

          <div class="chart-guide-first-look">
            <h3>まずはここから</h3>
            <div class="chart-guide-shortcuts">
              <button
                v-for="item in firstLookItems"
                :key="item.id"
                type="button"
                @click="selectItem(item.id)"
              >
                <span class="chart-guide-shortcut-symbol" aria-hidden="true">{{ item.symbol }}</span>
                <span>
                  <strong>{{ item.label }}</strong>
                  <small>{{ item.description }}</small>
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
