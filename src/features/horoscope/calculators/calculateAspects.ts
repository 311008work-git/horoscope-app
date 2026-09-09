import type {
  AspectPlacement,
  AspectType,
  PlanetPlacement,
} from '@/features/horoscope/models/horoscope'
import { angularDistance } from '@/features/horoscope/utils/chartGeometry'

type AspectRule = {
  type: AspectType
  exactAngle: number
  maxOrb: number
}

export const aspectRules: AspectRule[] = [
  { type: 'conjunction', exactAngle: 0, maxOrb: 8 },
  { type: 'sextile', exactAngle: 60, maxOrb: 5 },
  { type: 'square', exactAngle: 90, maxOrb: 7 },
  { type: 'trine', exactAngle: 120, maxOrb: 7 },
  { type: 'opposition', exactAngle: 180, maxOrb: 8 },
]

export function calculateAspects(planets: PlanetPlacement[]): AspectPlacement[] {
  const aspects: AspectPlacement[] = []

  for (let firstIndex = 0; firstIndex < planets.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < planets.length; secondIndex += 1) {
      const first = planets[firstIndex]!
      const second = planets[secondIndex]!
      const actualAngle = angularDistance(first.longitude, second.longitude)
      const rule = aspectRules.find(
        (candidate) => Math.abs(actualAngle - candidate.exactAngle) <= candidate.maxOrb,
      )
      if (!rule) continue

      aspects.push({
        id: `${first.id}-${second.id}-${rule.type}`,
        type: rule.type,
        firstPlanetId: first.id,
        secondPlanetId: second.id,
        exactAngle: rule.exactAngle,
        actualAngle,
        orb: Math.abs(actualAngle - rule.exactAngle),
      })
    }
  }

  return aspects.sort((first, second) => first.orb - second.orb)
}
