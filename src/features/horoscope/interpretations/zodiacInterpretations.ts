import type { ZodiacSignId } from '@/features/horoscope/models/horoscope'

export type ZodiacInterpretationContent = {
  summary: string
  tendency: string
  keywords: string[]
}

export const zodiacInterpretations: Record<ZodiacSignId, ZodiacInterpretationContent> = {
  aries: {
    summary: '牡羊座は、始まりの勢いと自分から動き出す力を表す星座です。',
    tendency: '考え込むより先に挑戦し、率直な行動で道を切り開こうとする傾向があります。',
    keywords: ['行動力', '率直さ', '開拓'],
  },
  taurus: {
    summary: '牡牛座は、五感で味わう豊かさと安定した価値観を表す星座です。',
    tendency: '心地よさや確かさを大切にし、時間をかけて物事を育てる傾向があります。',
    keywords: ['安定', '五感', '継続'],
  },
  gemini: {
    summary: '双子座は、好奇心と言葉を通じた情報交換を表す星座です。',
    tendency: 'さまざまな物事へ軽やかに関心を向け、学んだことを人へ伝える傾向があります。',
    keywords: ['好奇心', '言葉', '柔軟性'],
  },
  cancer: {
    summary: '蟹座は、心のつながりと安心できる居場所を表す星座です。',
    tendency: '身近な人の気持ちを敏感に感じ取り、大切な相手を守ろうとする傾向があります。',
    keywords: ['共感', '家庭', '安心感'],
  },
  leo: {
    summary: '獅子座は、創造性と自分らしい輝きを表す星座です。',
    tendency: '好きなことへ情熱を注ぎ、堂々と自分を表現して周囲を明るくする傾向があります。',
    keywords: ['創造性', '誇り', '自己表現'],
  },
  virgo: {
    summary: '乙女座は、細やかな観察力と物事を整える力を表す星座です。',
    tendency: '実用的な視点で改善点を見つけ、丁寧な働きによって人を支える傾向があります。',
    keywords: ['分析', '丁寧さ', '改善'],
  },
  libra: {
    summary: '天秤座は、調和と公平な対人関係を表す星座です。',
    tendency: '複数の立場を見比べ、美しいバランスや心地よい関係をつくる傾向があります。',
    keywords: ['調和', '公平', '美意識'],
  },
  scorpio: {
    summary: '蠍座は、深い集中力と本質へ迫る力を表す星座です。',
    tendency: '信頼した相手や大切なテーマと深く関わり、簡単には諦めない傾向があります。',
    keywords: ['集中', '信頼', '変容'],
  },
  sagittarius: {
    summary: '射手座は、自由な探究心と遠くへ視野を広げる力を表す星座です。',
    tendency: '未知の経験や考え方を求め、前向きに可能性を追いかける傾向があります。',
    keywords: ['探究', '自由', '向上心'],
  },
  capricorn: {
    summary: '山羊座は、責任感と現実的に目標を形にする力を表す星座です。',
    tendency: '長期的な見通しを持ち、努力を積み重ねて確かな成果を目指す傾向があります。',
    keywords: ['責任', '計画性', '達成'],
  },
  aquarius: {
    summary: '水瓶座は、独自の発想と未来に向けた変革を表す星座です。',
    tendency: '常識に縛られず、公平で新しい仕組みを仲間と考えようとする傾向があります。',
    keywords: ['独創性', '未来', '友情'],
  },
  pisces: {
    summary: '魚座は、豊かな想像力と境界を越える共感を表す星座です。',
    tendency: '人の気持ちや場の空気を繊細に受け取り、優しさや創作へ生かす傾向があります。',
    keywords: ['共感', '想像力', '癒やし'],
  },
}
