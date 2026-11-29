<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useModal } from '@/shared/useModal'

import type { Interpretation } from '@/features/horoscope/models/interpretation'

const props = defineProps<{
  interpretation: Interpretation | null
}>()

const emit = defineEmits<{
  close: []
}>()

const pointerStartY = ref<number | null>(null)
const activeRelatedTagId = ref<string | null>(null)
const pinnedRelatedTagId = ref<string | null>(null)
const tooltipX = ref(16)
const tooltipY = ref(16)
const dialogPanel = ref<HTMLElement | null>(null)
useModal(() => props.interpretation !== null, dialogPanel, () => emit('close'))

const activeRelatedTag = computed(() =>
  props.interpretation?.relatedTags?.find((tag) => tag.id === activeRelatedTagId.value) ?? null,
)

watch(
  () => props.interpretation,
  () => {
    activeRelatedTagId.value = null
    pinnedRelatedTagId.value = null
  },
)

function positionTooltipFromPointer(event: MouseEvent) {
  const tooltipWidth = 270
  const tooltipHeight = 86
  tooltipX.value = Math.max(12, Math.min(event.clientX + 14, window.innerWidth - tooltipWidth - 12))
  tooltipY.value = Math.max(12, Math.min(event.clientY + 16, window.innerHeight - tooltipHeight - 12))
}

function showRelatedTag(tagId: string, event?: MouseEvent) {
  activeRelatedTagId.value = tagId
  if (event) positionTooltipFromPointer(event)
}

function showRelatedTagFromFocus(tagId: string, event: FocusEvent) {
  activeRelatedTagId.value = tagId
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  positionTooltipFromPointer({
    clientX: rect.left + rect.width / 2,
    clientY: rect.bottom,
  } as MouseEvent)
}

function leaveRelatedTag(tagId: string) {
  if (pinnedRelatedTagId.value !== tagId) activeRelatedTagId.value = null
}

function toggleRelatedTag(tagId: string, event: MouseEvent) {
  const shouldClose = pinnedRelatedTagId.value === tagId
  pinnedRelatedTagId.value = shouldClose ? null : tagId
  activeRelatedTagId.value = shouldClose ? null : tagId
  if (!shouldClose) positionTooltipFromPointer(event)
}

function startSwipe(event: PointerEvent) {
  pointerStartY.value = event.clientY
}

function finishSwipe(event: PointerEvent) {
  if (pointerStartY.value !== null && event.clientY - pointerStartY.value > 60) {
    emit('close')
  }
  pointerStartY.value = null
}
</script>

<template>
  <Teleport to="body">
    <Transition name="interpretation-panel" :duration="{ enter: 240, leave: 260 }">
      <div v-if="interpretation" class="interpretation-layer">
        <button
          class="interpretation-backdrop"
          tabindex="-1"
          type="button"
          aria-label="ポップアップの外側を押して閉じる"
          @click="emit('close')"
        />
        <aside
          ref="dialogPanel"
          tabindex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="interpretation-title"
          class="interpretation-panel"
          @click.stop
        >
        <div
          class="panel-drag-area"
          aria-hidden="true"
          @pointerdown="startSwipe"
          @pointerup="finishSwipe"
          @pointercancel="pointerStartY = null"
        >
          <span class="panel-handle" />
        </div>

        <button class="panel-close-button" type="button" aria-label="解説を閉じる" @click="emit('close')">
          ×
        </button>

        <div class="panel-heading">
          <span class="panel-symbol" aria-hidden="true">{{ interpretation.symbol }}</span>
          <div>
            <p class="panel-type">{{ interpretation.categoryLabel }}</p>
            <h2 id="interpretation-title">{{ interpretation.title }}</h2>
            <p class="panel-subtitle">{{ interpretation.subtitle }}</p>
          </div>
        </div>

        <ul class="keyword-list" aria-label="キーワード">
          <li v-for="tag in interpretation.relatedTags ?? []" :key="tag.id" class="related-tag-item">
            <button
              class="related-tag"
              type="button"
              :class="{ 'is-active': activeRelatedTagId === tag.id }"
              :style="{ '--tag-color': tag.color }"
              :aria-expanded="activeRelatedTagId === tag.id"
              :aria-label="`${tag.label}のテーマを表示`"
              @mouseenter="showRelatedTag(tag.id, $event)"
              @mousemove="positionTooltipFromPointer"
              @mouseleave="leaveRelatedTag(tag.id)"
              @focus="showRelatedTagFromFocus(tag.id, $event)"
              @blur="leaveRelatedTag(tag.id)"
              @click="toggleRelatedTag(tag.id, $event)"
            >
              <span aria-hidden="true">{{ tag.symbol }}</span>
              {{ tag.label }}
            </button>
          </li>
          <li v-for="keyword in interpretation.keywords" :key="keyword">{{ keyword }}</li>
        </ul>

        <Teleport to="body">
          <div
            v-if="activeRelatedTag"
            class="related-tag-theme"
            role="status"
            :style="{ left: `${tooltipX}px`, top: `${tooltipY}px` }"
          >
            <strong>{{ activeRelatedTag.symbol }} {{ activeRelatedTag.label }}</strong>
            <span>{{ activeRelatedTag.theme }}</span>
          </div>
        </Teleport>

        <p class="interpretation-summary">{{ interpretation.summary }}</p>

        <section class="tendency-section">
          <h3>表れやすい傾向</h3>
          <p>{{ interpretation.tendency }}</p>
        </section>

        <p class="interpretation-disclaimer">占星術上の一般的な解釈をもとにした参考情報です。</p>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>
