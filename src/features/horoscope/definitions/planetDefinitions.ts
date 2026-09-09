import type { PlanetId } from '@/features/horoscope/models/horoscope'

export type PlanetDefinition = {
  id: PlanetId
  name: string
  symbol: string
  color: string
}

export const planetDefinitions: PlanetDefinition[] = [
  { id: 'sun', name: '太陽', symbol: '☉', color: '#e39b16' },
  { id: 'moon', name: '月', symbol: '☽', color: '#71869f' },
  { id: 'mercury', name: '水星', symbol: '☿', color: '#269ec2' },
  { id: 'venus', name: '金星', symbol: '♀', color: '#d76896' },
  { id: 'mars', name: '火星', symbol: '♂', color: '#d64d42' },
  { id: 'jupiter', name: '木星', symbol: '♃', color: '#3e9a68' },
  { id: 'saturn', name: '土星', symbol: '♄', color: '#59698e' },
  { id: 'uranus', name: '天王星', symbol: '♅', color: '#2a9c99' },
  { id: 'neptune', name: '海王星', symbol: '♆', color: '#486fc2' },
  { id: 'pluto', name: '冥王星', symbol: '♇', color: '#8555a6' },
]
