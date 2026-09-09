export type Point = {
  x: number
  y: number
}

export function polarPoint(angle: number, radius: number, center = 200): Point {
  const radians = ((angle - 90) * Math.PI) / 180
  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  }
}

export function angularDistance(first: number, second: number) {
  const difference = Math.abs(first - second) % 360
  return Math.min(difference, 360 - difference)
}

export function positiveAngularSpan(start: number, end: number) {
  return ((end - start) % 360 + 360) % 360
}

export function annularSectorPath(
  startAngle: number,
  endAngle: number,
  innerRadius: number,
  outerRadius: number,
) {
  const outerStart = polarPoint(startAngle, outerRadius)
  const outerEnd = polarPoint(endAngle, outerRadius)
  const innerEnd = polarPoint(endAngle, innerRadius)
  const innerStart = polarPoint(startAngle, innerRadius)
  const largeArcFlag = positiveAngularSpan(startAngle, endAngle) > 180 ? 1 : 0

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ')
}
