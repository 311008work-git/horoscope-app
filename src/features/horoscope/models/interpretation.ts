import type { AxisId, PlanetId, ZodiacSignId } from '@/features/horoscope/models/horoscope'

export type InterpretationRelatedTag = {
  id: string
  type: 'planet' | 'zodiac'
  label: string
  symbol: string
  color: string
  theme: string
}

export type Interpretation = {
  targetType: 'planet' | 'zodiac' | 'house' | 'axis' | 'aspect'
  targetId: PlanetId | ZodiacSignId | AxisId | number | string
  categoryLabel: 'PLANET' | 'ZODIAC SIGN' | 'HOUSE' | 'ANGLE' | 'ASPECT'
  symbol: string
  title: string
  subtitle: string
  summary: string
  tendency: string
  keywords: string[]
  relatedTags?: InterpretationRelatedTag[]
}
