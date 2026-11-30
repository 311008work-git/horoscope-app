<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { trackAction } from '@/app/analytics'
import { hasSeenChartGuide, markChartGuideSeen } from '@/shared/storage/chartGuideStorage'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'

import { useBirthDataStore } from '@/app/stores/birthDataStore'
import { useHoroscopeStore } from '@/app/stores/horoscopeStore'
import AspectAccordion from '@/features/horoscope/components/AspectAccordion.vue'
import ChartGuidePanel from '@/features/horoscope/components/ChartGuidePanel.vue'
import HoroscopeChart from '@/features/horoscope/components/HoroscopeChart.vue'
import InterpretationPanel from '@/features/horoscope/components/InterpretationPanel.vue'
import NatalReading from '@/features/horoscope/components/NatalReading.vue'
import { planetInterpretations } from '@/features/horoscope/interpretations/planetInterpretations'
import { aspectInterpretations } from '@/features/horoscope/interpretations/aspectInterpretations'
import { zodiacInterpretations } from '@/features/horoscope/interpretations/zodiacInterpretations'
import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import { houseDefinitions } from '@/features/horoscope/definitions/houseDefinitions'
import type { Interpretation } from '@/features/horoscope/models/interpretation'
import { generateNatalReading } from '@/features/horoscope/readings/generateNatalReading'
import {
  createHoroscopeShareImage,
  shareOrDownloadHoroscopeImage,
} from '@/features/horoscope/sharing/shareHoroscopeChart'
import PageShell from '@/shared/components/PageShell.vue'

const birthDataStore = useBirthDataStore()
const horoscopeStore = useHoroscopeStore()
const router = useRouter()
const { birthData } = storeToRefs(birthDataStore)
const {
  chart,
  generationError,
  isGenerating,
  selectedPlanetId,
  selectedZodiacId,
  selectedHouseNumber,
  selectedAxisId,
  selectedAspectId,
} = storeToRefs(horoscopeStore)

const hasBirthData = computed(() => birthData.value.location !== null)
const chartGuideOpen = ref(false)
const chartStage = ref<HTMLElement | null>(null)
const isSharing = ref(false)
const shareFeedback = ref('')

watch(
  chart,
  (value) => {
    if (value && !hasSeenChartGuide()) {
      chartGuideOpen.value = true
    }
  },
  { immediate: true },
)

function closeChartGuide() {
  chartGuideOpen.value = false
  markChartGuideSeen()
}

function showChartGuide() {
  chartGuideOpen.value = true
}

function selectGuidePlanet(planetId: 'sun' | 'moon') {
  closeChartGuide()
  horoscopeStore.selectPlanet(planetId)
}

function selectGuideAscendant() {
  closeChartGuide()
  horoscopeStore.selectAxis('ascendant')
}

async function shareChart() {
  const svg = chartStage.value?.querySelector<SVGSVGElement>('svg')
  if (!svg || !chart.value || isSharing.value) return

  isSharing.value = true
  shareFeedback.value = ''
  try {
    const image = await createHoroscopeShareImage(svg, chart.value)
    const result = await shareOrDownloadHoroscopeImage(image)
    if (result === 'downloaded') trackAction('chart_downloaded')
    if (result === 'shared') trackAction('chart_shared')
    if (result === 'downloaded') shareFeedback.value = 'チャート画像を保存しました。'
    if (result === 'shared') shareFeedback.value = 'チャート画像を共有しました。'
  } catch {
    shareFeedback.value = '画像を作成できませんでした。もう一度お試しください。'
  } finally {
    isSharing.value = false
  }
}

const calculationNotice = computed(() => {
  const calculation = chart.value?.calculation
  if (calculation?.source !== 'swiss-ephemeris') {
    return '現在は開発用の仮データです。実際の天体配置や占星術計算結果ではありません。'
  }

  if (calculation.isBirthTimeEstimated) {
    return '出生時間が不明なため、現地時刻の正午を仮定した参考チャートです。ASC・MC・ハウスは実際の出生時間によって大きく変わる場合があります。'
  }

  if (calculation.localTimeStatus === 'ambiguous') {
    return 'Swiss Ephemerisによる計算結果です。夏時間の切り替えで同じ現地時刻が2回あるため、早いほうの時刻として計算しています。'
  }

  if (calculation.localTimeStatus === 'nonexistent') {
    return 'Swiss Ephemerisによる計算結果です。夏時間の切り替えで存在しない現地時刻のため、時計が進む時間幅だけ後へずらして計算しています。'
  }

  return 'Swiss Ephemerisによる天体・ASC・MC・ハウスの計算結果です。占星術上の解釈は参考情報としてお楽しみください。'
})

const natalReading = computed(() => (chart.value ? generateNatalReading(chart.value) : null))

if (!hasBirthData.value) {
  void router.replace('/')
} else if (!horoscopeStore.matchesInput(birthData.value)) {
  chart.value = null
  void router.replace('/reading')
}

const selectedInterpretation = computed<Interpretation | null>(() => {
  if (chart.value && selectedAspectId.value) {
    const aspect = chart.value.aspects.find((item) => item.id === selectedAspectId.value)
    if (!aspect) return null
    const first = chart.value.planets.find((planet) => planet.id === aspect.firstPlanetId)
    const second = chart.value.planets.find((planet) => planet.id === aspect.secondPlanetId)
    if (!first || !second) return null
    const content = aspectInterpretations[aspect.type]

    return {
      targetType: 'aspect',
      targetId: aspect.id,
      categoryLabel: 'ASPECT',
      symbol: content.symbol,
      title: `${first.name} × ${second.name}`,
      subtitle: `${content.name}・オーブ ${aspect.orb.toFixed(1)}°`,
      summary: content.summary,
      tendency: `${first.name}が表すテーマと${second.name}が表すテーマの間に、${content.tendency}`,
      keywords: content.keywords,
      relatedTags: [first, second].map((planet) => ({
        id: `planet-${planet.id}`,
        type: 'planet' as const,
        label: planet.name,
        symbol: planet.symbol,
        color: planet.color,
        theme: `${planetInterpretations[planet.id].keywords.join('・')}を表す天体です。`,
      })),
    }
  }

  if (chart.value && selectedAxisId.value) {
    const isAscendant = selectedAxisId.value === 'ascendant'
    const longitude = isAscendant ? chart.value.ascendant : chart.value.midheaven
    if (longitude === null) return null
    const zodiac = zodiacDefinitions[Math.floor(longitude / 30) % 12]!

    return isAscendant
      ? {
          targetType: 'axis',
          targetId: 'ascendant',
          categoryLabel: 'ANGLE',
          symbol: 'ASC',
          title: 'アセンダント',
          subtitle: `${zodiac.name}・第1ハウスの開始点`,
          summary:
            'ASCは、生まれた瞬間に東の地平線から昇っていた星座の位置で、第1ハウスの開始点です。',
          tendency: `第一印象や外から見える振る舞い、物事を始める姿勢に、${zodiac.name}らしい性質が表れやすいと読みます。`,
          keywords: ['第一印象', '振る舞い', zodiac.name],
        }
      : {
          targetType: 'axis',
          targetId: 'midheaven',
          categoryLabel: 'ANGLE',
          symbol: 'MC',
          title: 'ミッドヘブン',
          subtitle: `${zodiac.name}・社会的な方向性`,
          summary:
            'MCは、出生地から見た空の高い位置にあたる基準点で、社会的な役割や目標を表します。',
          tendency: `仕事や社会から見える姿、長期的に目指す方向に、${zodiac.name}らしい性質が表れやすいと読みます。`,
          keywords: ['社会的役割', '仕事', zodiac.name],
        }
  }

  if (chart.value && selectedHouseNumber.value) {
    const house = chart.value.houses.find(
      (item) => item.houseNumber === selectedHouseNumber.value,
    )
    const definition = houseDefinitions.find(
      (item) => item.houseNumber === selectedHouseNumber.value,
    )
    if (!house || !definition) return null

    const zodiac = zodiacDefinitions[Math.floor(house.cuspLongitude / 30) % 12]!
    const zodiacContent = zodiacInterpretations[zodiac.id]
    const planets = chart.value.planets.filter(
      (planet) => planet.houseNumber === selectedHouseNumber.value,
    )
    const planetNames = planets.map((planet) => planet.name)
    const planetInfluence = planets.length
      ? `さらに${planetNames.join('・')}がこのハウスにあり、${planets
          .map((planet) => planetInterpretations[planet.id].keywords[0])
          .join('や')}の力が、この分野に表れやすくなります。`
      : 'このハウスに天体がない場合も重要性がないわけではなく、入口の星座の性質を中心に読み取ります。'

    return {
      targetType: 'house',
      targetId: house.houseNumber,
      categoryLabel: 'HOUSE',
      symbol: String(house.houseNumber),
      title: `第${house.houseNumber}ハウス`,
      subtitle: `${definition.title}・入口は${zodiac.name}`,
      summary: `第${house.houseNumber}ハウスは「${definition.title}」の領域です。${definition.description} その入口には${zodiac.name}があります。`,
      tendency: `${zodiacContent.tendency} ${planetInfluence}`,
      keywords: [definition.title, ...(planetNames.length ? [] : ['天体なし'])],
      relatedTags: [
        {
          id: `zodiac-${zodiac.id}`,
          type: 'zodiac' as const,
          label: zodiac.name,
          symbol: zodiac.symbol,
          color: '#75619a',
          theme: `${zodiacContent.keywords.join('・')}を表す星座です。`,
        },
        ...planets.map((planet) => ({
          id: `planet-${planet.id}`,
          type: 'planet' as const,
          label: planet.name,
          symbol: planet.symbol,
          color: planet.color,
          theme: `${planetInterpretations[planet.id].keywords.join('・')}を表す天体です。`,
        })),
      ],
    }
  }

  if (selectedZodiacId.value) {
    const zodiac = zodiacDefinitions.find((item) => item.id === selectedZodiacId.value)
    if (!zodiac) return null

    return {
      targetType: 'zodiac',
      targetId: zodiac.id,
      categoryLabel: 'ZODIAC SIGN',
      symbol: zodiac.symbol,
      title: zodiac.name,
      subtitle: '12星座の性質',
      ...zodiacInterpretations[zodiac.id],
    }
  }

  if (!chart.value || !selectedPlanetId.value) return null

  const planet = chart.value.planets.find((item) => item.id === selectedPlanetId.value)
  if (!planet) return null

  const zodiac = zodiacDefinitions.find((item) => item.id === planet.zodiacSign)
  const content = planetInterpretations[planet.id]

  return {
    targetType: 'planet',
    targetId: planet.id,
    categoryLabel: 'PLANET',
    symbol: planet.symbol,
    title: planet.name,
    subtitle: `${zodiac?.name ?? ''} ${planet.degreeInSign.toFixed(1)}°・第${planet.houseNumber}ハウス${planet.isRetrograde ? '・逆行' : ''}`,
    summary: planet.isRetrograde
      ? `${content.summary} このチャートでは逆行しています。`
      : content.summary,
    tendency: planet.isRetrograde
      ? `${content.tendency} 逆行中の天体は、その力が内面で深まりやすく、自分なりの方法で表現されると読みます。`
      : content.tendency,
    keywords: [...content.keywords, ...(planet.isRetrograde ? ['逆行'] : [])],
  }
})
</script>

<template>
  <PageShell
    eyebrow="YOUR CHART"
    title="ホロスコープ"
  >
    <template v-if="hasBirthData && chart">
      <p class="demo-notice">{{ calculationNotice }}</p>
      <div ref="chartStage" class="chart-stage">
        <HoroscopeChart
          :chart="chart"
          :selected-planet-id="selectedPlanetId"
          :selected-zodiac-id="selectedZodiacId"
          :selected-house-number="selectedHouseNumber"
          :selected-axis-id="selectedAxisId"
          :selected-aspect-id="selectedAspectId"
          @select-planet="horoscopeStore.selectPlanet"
          @select-zodiac="horoscopeStore.selectZodiac"
          @select-house="horoscopeStore.selectHouse"
          @select-axis="horoscopeStore.selectAxis"
          @select-aspect="horoscopeStore.selectAspect"
        />
        <button
          class="chart-guide-button"
          data-dialog-return
          type="button"
          aria-label="チャートの見方を表示"
          aria-haspopup="dialog"
          :aria-expanded="chartGuideOpen"
          @click="showChartGuide"
        >
          ?
        </button>
      </div>
      <p class="chart-help">天体・星座・ハウス・アスペクト線・ASC・MCをタップすると、意味と傾向を確認できます。</p>
      <AspectAccordion
        :aspects="chart.aspects"
        :planets="chart.planets"
        :selected-aspect-id="selectedAspectId"
        @select="horoscopeStore.selectAspect"
      />
      <NatalReading
        v-if="natalReading"
        :reading="natalReading"
        :is-birth-time-estimated="chart.calculation?.isBirthTimeEstimated ?? false"
      />
    </template>

    <div v-else-if="isGenerating" class="empty-state" role="status">
      チャートを計算しています…
    </div>
    <div v-else class="empty-state">
      <strong>{{ generationError ?? '出生情報がまだ入力されていません。' }}</strong>
      <p>出生情報と出生地を入力してから、チャートを表示してください。</p>
    </div>

    <div class="result-actions">
      <button
        v-if="chart"
        class="primary-link share-result-button"
        type="button"
        :disabled="isSharing"
        @click="shareChart"
      >
        {{ isSharing ? '画像を作成中…' : '結果をシェア' }}
      </button>
      <RouterLink class="secondary-link" to="/">入力を変更する</RouterLink>
    </div>
    <p v-if="shareFeedback" class="share-feedback" role="status">{{ shareFeedback }}</p>
    <InterpretationPanel
      :interpretation="selectedInterpretation"
      @close="horoscopeStore.clearSelection"
    />
    <ChartGuidePanel
      v-if="chart"
      :chart="chart"
      :open="chartGuideOpen"
      @close="closeChartGuide"
      @select-planet="selectGuidePlanet"
      @select-ascendant="selectGuideAscendant"
    />
  </PageShell>
</template>
