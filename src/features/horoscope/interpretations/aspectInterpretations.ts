import type { AspectType } from '@/features/horoscope/models/horoscope'

export const aspectInterpretations: Record<
  AspectType,
  { name: string; symbol: string; summary: string; tendency: string; keywords: string[] }
> = {
  conjunction: {
    name: 'コンジャンクション',
    symbol: '☌',
    summary: '2つの天体がほぼ同じ位置で重なり、それぞれの働きが強く結びつく配置です。',
    tendency: '2つのテーマが一体となって強く表れます。扱いやすさは天体の組み合わせによって変わります。',
    keywords: ['融合', '集中', '強調'],
  },
  sextile: {
    name: 'セクスタイル',
    symbol: '⚹',
    summary: '2つの天体が約60度で結ばれ、互いの働きを穏やかに助ける配置です。',
    tendency: '意識して活用することで、才能や機会を育てやすい組み合わせと読みます。',
    keywords: ['機会', '協力', '発展'],
  },
  square: {
    name: 'スクエア',
    symbol: '□',
    summary: '2つの天体が約90度で結ばれ、異なる要求がぶつかりやすい配置です。',
    tendency: '葛藤や課題になりやすい一方、それを乗り越えようとする強い行動力にもつながります。',
    keywords: ['葛藤', '刺激', '成長'],
  },
  trine: {
    name: 'トライン',
    symbol: '△',
    summary: '2つの天体が約120度で結ばれ、互いの働きが自然に調和する配置です。',
    tendency: '力を無理なく発揮しやすく、生まれ持った得意分野として現れやすいと読みます。',
    keywords: ['調和', '才能', '安定'],
  },
  opposition: {
    name: 'オポジション',
    symbol: '☍',
    summary: '2つの天体が約180度で向かい合い、両極のテーマを意識させる配置です。',
    tendency: 'どちらか一方に偏るのではなく、対立する力のバランスを取ることがテーマになります。',
    keywords: ['対立', '客観性', 'バランス'],
  },
}
