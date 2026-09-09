import { aspectInterpretations } from '@/features/horoscope/interpretations/aspectInterpretations'
import { planetInterpretations } from '@/features/horoscope/interpretations/planetInterpretations'
import { zodiacInterpretations } from '@/features/horoscope/interpretations/zodiacInterpretations'
import { houseDefinitions } from '@/features/horoscope/definitions/houseDefinitions'
import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { HoroscopeData, PlanetId } from '@/features/horoscope/models/horoscope'
import type { NatalReading, NatalReadingHighlight } from '@/features/horoscope/models/natalReading'

function zodiacName(longitude: number) {
  return zodiacDefinitions[Math.floor((((longitude % 360) + 360) % 360) / 30)]!.name
}

function planet(chart: HoroscopeData, id: PlanetId) {
  return chart.planets.find((item) => item.id === id)!
}

const retrogradeThemes: Record<PlanetId, string> = {
  sun: '自分らしさや目標をすぐ形にするより、まず自分の中で確かめてから表そうとする',
  moon: '気持ちをすぐ表に出すより、自分の中でじっくり受け止めようとする',
  mercury: '考えや言葉をすぐ外へ出すより、自分の中で整理してから伝えようとする',
  venus: '好みや愛情をすぐ表現するより、本当に心地よい関係を自分の中で確かめようとする',
  mars: '意欲をすぐ行動に移すより、どこへ力を向けたいのかを内面で見極めようとする',
  jupiter: '可能性を外へ広げる前に、自分にとっての成長や豊かさを内面で確かめようとする',
  saturn: '責任や課題に向き合うとき、自分なりに納得できる基準を内面で育てようとする',
  uranus: '変化や独自性を外へ示す前に、自分らしい自由の形を内面で探ろうとする',
  neptune: '感覚や理想をすぐ形にするより、心の中でイメージを深めようとする',
  pluto: '大きな変化を外へ求めるより、自分の内側を深く見つめ直そうとする',
}

function houseTheme(houseNumber: number | null) {
  if (houseNumber === null) return '出生時間に左右されない領域'
  return houseDefinitions.find((house) => house.houseNumber === houseNumber)?.title ?? ''
}

function placementSentence(chart: HoroscopeData, id: PlanetId) {
  const placement = planet(chart, id)
  const sign = zodiacDefinitions.find((item) => item.id === placement.zodiacSign)!
  const endings: Partial<Record<PlanetId, string>> = {
    sun: 'ようです。',
    moon: '一面が読み取れます。',
    mercury: 'のかもしれません。',
    venus: 'ところがありそうです。',
    mars: '姿として現れやすそうです。',
    jupiter: 'ことが、可能性を広げるきっかけになりそうです。',
    saturn: '過程を大切にすると、自信につながるかもしれません。',
  }
  const tendency = zodiacInterpretations[sign.id].tendency.replace(
    /傾向があります。$/,
    endings[id] ?? '傾向が見られます。',
  )
  const retrograde = placement.isRetrograde
    ? `${placement.name}は出生時に逆行していました。その影響で、${retrogradeThemes[id]}傾向があるかもしれません。`
    : ''
  return `${placement.name}は${sign.name}・第${placement.houseNumber}ハウスにあります。${tendency}${retrograde}`
}

function zodiacHighlight(
  id: string,
  zodiac: (typeof zodiacDefinitions)[number],
): NatalReadingHighlight {
  return {
    id,
    label: zodiac.name,
    symbol: zodiac.symbol,
    theme: zodiacInterpretations[zodiac.id].summary,
    type: 'zodiac',
  }
}

function planetHighlight(
  chart: HoroscopeData,
  id: PlanetId,
  labelSuffix?: string,
): NatalReadingHighlight {
  const placement = planet(chart, id)
  return {
    id: `planet-${id}`,
    label: labelSuffix ? `${placement.name}・${labelSuffix}` : placement.name,
    symbol: placement.symbol,
    theme: planetInterpretations[id].summary,
    type: 'planet',
  }
}

function planetHouseHighlight(chart: HoroscopeData, id: PlanetId): NatalReadingHighlight {
  const placement = planet(chart, id)
  const house = houseDefinitions.find((item) => item.houseNumber === placement.houseNumber)
  return {
    id: `planet-house-${id}`,
    label: `${placement.name}・第${placement.houseNumber}ハウス`,
    symbol: placement.symbol,
    theme: `${planetInterpretations[id].summary}${house ? ` 第${house.houseNumber}ハウスは「${house.title}」を表し、${house.description}` : ''}`,
    type: 'house',
  }
}

function axisHighlight(
  axis: 'ASC' | 'MC',
  zodiacName: string,
): NatalReadingHighlight {
  return {
    id: `axis-${axis.toLowerCase()}`,
    label: `${axis} ${zodiacName}`,
    theme: axis === 'ASC'
      ? `ASCは第一印象や外から見える振る舞いを表します。このチャートでは${zodiacName}らしい性質を帯びます。`
      : `MCは仕事や社会的な役割、長期的に目指す方向を表します。このチャートでは${zodiacName}らしい性質を帯びます。`,
    type: 'axis',
  }
}

function conceptHighlight(id: string, label: string, theme: string): NatalReadingHighlight {
  return { id, label, theme, type: 'concept' }
}

export function generateNatalReading(chart: HoroscopeData): NatalReading {
  const sun = planet(chart, 'sun')
  const moon = planet(chart, 'moon')
  const ascendantName = chart.ascendant === null ? null : zodiacName(chart.ascendant)
  const midheavenName = chart.midheaven === null ? null : zodiacName(chart.midheaven)
  const sunSign = zodiacDefinitions.find((item) => item.id === sun.zodiacSign)!
  const moonSign = zodiacDefinitions.find((item) => item.id === moon.zodiacSign)!
  const strongest = chart.aspects.slice(0, 3)
  const supportive = strongest.find((aspect) => aspect.type === 'trine' || aspect.type === 'sextile')
  const challenging = strongest.find(
    (aspect) => aspect.type === 'square' || aspect.type === 'opposition',
  )
  const retrogradePlanets = chart.planets.filter((item) => item.isRetrograde)
  const guidancePlanetIds = Array.from(new Set<PlanetId>([
    ...(supportive ? [supportive.firstPlanetId, supportive.secondPlanetId] : []),
    ...(challenging ? [challenging.firstPlanetId, challenging.secondPlanetId] : []),
    ...retrogradePlanets.map((item) => item.id),
  ]))

  const aspectSentence = (aspect: (typeof chart.aspects)[number] | undefined) => {
    if (!aspect) return null
    const first = planet(chart, aspect.firstPlanetId)
    const second = planet(chart, aspect.secondPlanetId)
    const content = aspectInterpretations[aspect.type]
    return `${first.name}と${second.name}の${content.name}は、${content.tendency}`
  }

  const summary = `太陽は${sunSign.name}、月は${moonSign.name}${ascendantName ? `、ASCは${ascendantName}` : ''}です。${zodiacInterpretations[sunSign.id].keywords[0]}を軸にしながら、心の中では${zodiacInterpretations[moonSign.id].keywords[0]}を大切にする人物像が読み取れます。`

  return {
    summary,
    sections: [
      {
        id: 'overview',
        eyebrow: 'OVERVIEW',
        title: '全体像',
        body: `${planetInterpretations.sun.summary}${zodiacInterpretations[sunSign.id].tendency} 月がある${moonSign.name}からは、安心を得るときに${zodiacInterpretations[moonSign.id].keywords.join('・')}を求める一面がうかがえます。${ascendantName ? `周囲には、${ascendantName}らしい雰囲気を持つ人として映ることが多いかもしれません。` : ''}`,
        highlights: [
          zodiacHighlight('sun-sign', sunSign),
          zodiacHighlight('moon-sign', moonSign),
          ...(ascendantName ? [axisHighlight('ASC', ascendantName)] : []),
        ],
      },
      {
        id: 'inner-self',
        eyebrow: 'INNER SELF',
        title: '性格と内面',
        body: `${placementSentence(chart, 'sun')} 太陽が位置する「${houseTheme(sun.houseNumber)}」では、自分らしさを生かしやすそうです。${placementSentence(chart, 'moon')} 心を整えたいときは、月が位置する「${houseTheme(moon.houseNumber)}」を意識してみるといいかもしれません。`,
        highlights: [
          planetHouseHighlight(chart, 'sun'),
          planetHouseHighlight(chart, 'moon'),
          conceptHighlight('emotional-foundation', '心の土台', '月と第4ハウスは、安心感や心が落ち着く条件を読み取るときの手がかりになります。'),
        ],
      },
      {
        id: 'expression',
        eyebrow: 'EXPRESSION',
        title: '考え方・人間関係・行動',
        body: `${placementSentence(chart, 'mercury')} ${placementSentence(chart, 'venus')} ${placementSentence(chart, 'mars')}`,
        highlights: [
          planetHighlight(chart, 'mercury', '思考'),
          planetHighlight(chart, 'venus', '関係性'),
          planetHighlight(chart, 'mars', '行動'),
        ],
      },
      {
        id: 'direction',
        eyebrow: 'DIRECTION',
        title: '仕事・成長・人生のテーマ',
        body: `${midheavenName ? `MCは${midheavenName}にあります。社会での方向性を考えるときは、${zodiacInterpretations[zodiacDefinitions.find((item) => item.name === midheavenName)!.id].keywords.join('・')}を一つの手がかりにしてみるといいかもしれません。` : ''} ${placementSentence(chart, 'jupiter')} ${placementSentence(chart, 'saturn')}`,
        highlights: [
          ...(midheavenName ? [axisHighlight('MC', midheavenName)] : []),
          planetHighlight(chart, 'jupiter', '発展'),
          planetHighlight(chart, 'saturn', '成熟'),
        ],
      },
      {
        id: 'guidance',
        eyebrow: 'GUIDANCE',
        title: '強みと意識したいこと',
        body: [
          aspectSentence(supportive) ?? '調和的な配置は、意識して使ってみることで、自然な強みとして育つ可能性があります。',
          aspectSentence(challenging) ?? '緊張のある配置は少なめです。ときには自分から小さな挑戦を選んでみるのもよさそうです。',
          retrogradePlanets.length
            ? `${retrogradePlanets.map((item) => item.name).join('・')}は逆行しています。急いで外へ表現せず、自分の中で納得できる形を探してみると、持ち味として生かせるかもしれません。`
            : '逆行天体はありません。感じたことを素直に外へ表してみると、天体の働きを生かしやすそうです。',
        ].join(' '),
        highlights: [
          ...guidancePlanetIds.map((id) => planetHighlight(chart, id)),
          ...(supportive ? [conceptHighlight(
            `aspect-${supportive.type}`,
            aspectInterpretations[supportive.type].name,
            aspectInterpretations[supportive.type].summary,
          )] : []),
          ...(challenging ? [conceptHighlight(
            `aspect-${challenging.type}`,
            aspectInterpretations[challenging.type].name,
            aspectInterpretations[challenging.type].summary,
          )] : []),
          conceptHighlight(
            'retrograde',
            retrogradePlanets.length ? `逆行 ${retrogradePlanets.length}天体` : '逆行なし',
            retrogradePlanets.length
              ? `逆行中の天体は、そのテーマを外へ表す前に、内面で深く考え育てやすいと読みます。`
              : 'このチャートには逆行天体がなく、天体のテーマを比較的まっすぐ外へ表現しやすい配置です。',
          ),
        ],
      },
    ],
  }
}
