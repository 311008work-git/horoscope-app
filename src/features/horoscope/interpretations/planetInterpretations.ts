import type { PlanetId } from '@/features/horoscope/models/horoscope'

export type PlanetInterpretationContent = {
  summary: string
  tendency: string
  keywords: string[]
}

export const planetInterpretations: Record<PlanetId, PlanetInterpretationContent> = {
  sun: {
    summary: '太陽は、自分らしさや人生の目的、主体的な生き方を表す天体です。',
    tendency: '自分の意志を大切にし、得意なことを通して存在感を発揮しようとする傾向があります。',
    keywords: ['自分らしさ', '人生の目的', '自己表現'],
  },
  moon: {
    summary: '月は、感情や安心感、無意識に表れやすい反応を表す天体です。',
    tendency: '心が落ち着ける環境を求め、親しい人との関係から安心感を得やすい傾向があります。',
    keywords: ['感情', '安心感', '素の自分'],
  },
  mercury: {
    summary: '水星は、考え方や言葉の使い方、情報の受け取り方を表す天体です。',
    tendency: '興味を持ったことを理解し、自分なりの言葉で周囲へ伝えようとする傾向があります。',
    keywords: ['思考', '言葉', '学び'],
  },
  venus: {
    summary: '金星は、好きなものや心地よさ、人との調和や愛情表現を表す天体です。',
    tendency: '自分が美しい、楽しいと感じるものを大切にし、穏やかな関係を築こうとする傾向があります。',
    keywords: ['愛情', '美意識', '楽しみ'],
  },
  mars: {
    summary: '火星は、行動力や意欲、欲しいものへ向かうエネルギーを表す天体です。',
    tendency: '目標が決まると素早く行動し、自分の力で状況を前へ進めようとする傾向があります。',
    keywords: ['行動力', '情熱', '挑戦'],
  },
  jupiter: {
    summary: '木星は、成長や発展、物事を楽観的に広げていく力を表す天体です。',
    tendency: '可能性を信じて経験を広げ、学びや人との交流から成長しやすい傾向があります。',
    keywords: ['成長', '発展', '寛容さ'],
  },
  saturn: {
    summary: '土星は、責任や努力、時間をかけて身につける力を表す天体です。',
    tendency: '慎重に課題へ向き合い、継続することで確かな実力と自信を築く傾向があります。',
    keywords: ['責任', '継続', '成熟'],
  },
  uranus: {
    summary: '天王星は、独自性や変化、既存の枠を越えようとする力を表す天体です。',
    tendency: '自分らしい方法を探し、必要なときには思い切って環境を変えようとする傾向があります。',
    keywords: ['独自性', '変化', '自由'],
  },
  neptune: {
    summary: '海王星は、想像力や共感、目に見えないものへの感受性を表す天体です。',
    tendency: '雰囲気や人の気持ちを繊細に感じ取り、豊かなイメージを育てやすい傾向があります。',
    keywords: ['想像力', '共感', '感受性'],
  },
  pluto: {
    summary: '冥王星は、根本的な変化や再生、物事を深く掘り下げる力を表す天体です。',
    tendency: '表面的な答えだけで満足せず、本質を探りながら大きく変化していく傾向があります。',
    keywords: ['変容', '再生', '本質'],
  },
}
