export type NatalReadingSectionId =
  | 'overview'
  | 'inner-self'
  | 'expression'
  | 'direction'
  | 'guidance'

export type NatalReadingHighlight = {
  id: string
  label: string
  symbol?: string
  theme: string
  type: 'zodiac' | 'planet' | 'house' | 'axis' | 'aspect' | 'concept'
}

export type NatalReadingSection = {
  id: NatalReadingSectionId
  eyebrow: string
  title: string
  body: string
  highlights: NatalReadingHighlight[]
}

export type NatalReading = {
  summary: string
  sections: NatalReadingSection[]
}
