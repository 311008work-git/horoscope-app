import type { ZodiacSignId } from '@/features/horoscope/models/horoscope'

export type ZodiacDefinition = {
  id: ZodiacSignId
  name: string
  symbol: string
}

export const zodiacDefinitions: ZodiacDefinition[] = [
  { id: 'aries', name: '牡羊座', symbol: '♈' },
  { id: 'taurus', name: '牡牛座', symbol: '♉' },
  { id: 'gemini', name: '双子座', symbol: '♊' },
  { id: 'cancer', name: '蟹座', symbol: '♋' },
  { id: 'leo', name: '獅子座', symbol: '♌' },
  { id: 'virgo', name: '乙女座', symbol: '♍' },
  { id: 'libra', name: '天秤座', symbol: '♎' },
  { id: 'scorpio', name: '蠍座', symbol: '♏' },
  { id: 'sagittarius', name: '射手座', symbol: '♐' },
  { id: 'capricorn', name: '山羊座', symbol: '♑' },
  { id: 'aquarius', name: '水瓶座', symbol: '♒' },
  { id: 'pisces', name: '魚座', symbol: '♓' },
]
