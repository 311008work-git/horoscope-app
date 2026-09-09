<script setup lang="ts">
import { ref, watch } from 'vue'

import type {
  NatalReading,
  NatalReadingHighlight,
} from '@/features/horoscope/models/natalReading'

const props = defineProps<{
  reading: NatalReading
  isBirthTimeEstimated: boolean
}>()

const activeHighlightKey = ref<string | null>(null)
const pinnedHighlightKey = ref<string | null>(null)
const activeHighlight = ref<NatalReadingHighlight | null>(null)
const tooltipX = ref(16)
const tooltipY = ref(16)

watch(
  () => props.reading,
  () => {
    activeHighlightKey.value = null
    pinnedHighlightKey.value = null
    activeHighlight.value = null
  },
)

function positionTooltip(clientX: number, clientY: number) {
  const tooltipWidth = 300
  const tooltipHeight = 104
  tooltipX.value = Math.max(12, Math.min(clientX + 14, window.innerWidth - tooltipWidth - 12))
  tooltipY.value = Math.max(12, Math.min(clientY + 16, window.innerHeight - tooltipHeight - 12))
}

function positionTooltipFromElement(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  positionTooltip(rect.left + rect.width / 2, rect.bottom)
}

function showHighlight(highlight: NatalReadingHighlight, highlightKey: string, event: MouseEvent) {
  activeHighlightKey.value = highlightKey
  activeHighlight.value = highlight
  positionTooltip(event.clientX, event.clientY)
}

function showHighlightFromFocus(highlight: NatalReadingHighlight, highlightKey: string, event: FocusEvent) {
  activeHighlightKey.value = highlightKey
  activeHighlight.value = highlight
  positionTooltipFromElement(event.currentTarget as HTMLElement)
}

function moveTooltip(event: MouseEvent) {
  if (activeHighlightKey.value) positionTooltip(event.clientX, event.clientY)
}

function leaveHighlight(highlightKey: string) {
  if (pinnedHighlightKey.value !== highlightKey) {
    activeHighlightKey.value = null
    activeHighlight.value = null
  }
}

function toggleHighlight(highlight: NatalReadingHighlight, highlightKey: string, event: MouseEvent) {
  const shouldClose = pinnedHighlightKey.value === highlightKey
  pinnedHighlightKey.value = shouldClose ? null : highlightKey
  activeHighlightKey.value = shouldClose ? null : highlightKey
  activeHighlight.value = shouldClose ? null : highlight
  if (!shouldClose) positionTooltipFromElement(event.currentTarget as HTMLElement)
}
</script>

<template>
  <section class="natal-reading" aria-labelledby="natal-reading-title">
    <header class="reading-header">
      <p class="reading-eyebrow">YOUR READING</p>
      <h2 id="natal-reading-title">総合鑑定</h2>
      <p class="reading-summary">{{ reading.summary }}</p>
      <p v-if="isBirthTimeEstimated" class="reading-estimated-note">
        出生時間不明のため、正午を仮定したハウスとASC・MCを含む参考鑑定です。
      </p>
    </header>

    <div class="reading-sections">
      <article v-for="(section, index) in reading.sections" :key="section.id" class="reading-card">
        <div class="reading-card-number">{{ String(index + 1).padStart(2, '0') }}</div>
        <div class="reading-card-content">
          <p class="reading-card-eyebrow">{{ section.eyebrow }}</p>
          <h3>{{ section.title }}</h3>
          <ul class="reading-highlights" :aria-label="`${section.title}の要点`">
            <li v-for="highlight in section.highlights" :key="highlight.id">
              <button
                type="button"
                :class="{ 'is-active': activeHighlightKey === `${section.id}-${highlight.id}` }"
                :aria-expanded="activeHighlightKey === `${section.id}-${highlight.id}`"
                :aria-label="`${highlight.label}の簡単な説明を表示`"
                @mouseenter="showHighlight(highlight, `${section.id}-${highlight.id}`, $event)"
                @mousemove="moveTooltip"
                @mouseleave="leaveHighlight(`${section.id}-${highlight.id}`)"
                @focus="showHighlightFromFocus(highlight, `${section.id}-${highlight.id}`, $event)"
                @blur="leaveHighlight(`${section.id}-${highlight.id}`)"
                @click="toggleHighlight(highlight, `${section.id}-${highlight.id}`, $event)"
              >
                <span v-if="highlight.symbol" aria-hidden="true">{{ highlight.symbol }}</span>
                {{ highlight.label }}
              </button>
            </li>
          </ul>
          <p>{{ section.body }}</p>
        </div>
      </article>
    </div>

    <Teleport to="body">
      <div
        v-if="activeHighlight"
        class="reading-highlight-theme"
        role="status"
        :style="{ left: `${tooltipX}px`, top: `${tooltipY}px` }"
      >
        <strong>
          <span v-if="activeHighlight.symbol" aria-hidden="true">{{ activeHighlight.symbol }}</span>
          {{ activeHighlight.label }}
        </strong>
        <span>{{ activeHighlight.theme }}</span>
      </div>
    </Teleport>

    <p class="reading-disclaimer">
      この鑑定文はチャートの主要配置をもとに端末内で自動生成した参考情報です。
    </p>
  </section>
</template>
