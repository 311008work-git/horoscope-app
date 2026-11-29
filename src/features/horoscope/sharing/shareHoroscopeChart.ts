import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { HoroscopeData } from '@/features/horoscope/models/horoscope'

const svgStyleProperties = [
  'color',
  'display',
  'fill',
  'fill-opacity',
  'filter',
  'font-family',
  'font-size',
  'font-weight',
  'opacity',
  'paint-order',
  'stroke',
  'stroke-linecap',
  'stroke-width',
  'text-anchor',
  'vector-effect',
]

function inlineSvgStyles(source: SVGElement, clone: SVGElement) {
  const sourceElements = [source, ...Array.from(source.querySelectorAll<SVGElement>('*'))]
  const cloneElements = [clone, ...Array.from(clone.querySelectorAll<SVGElement>('*'))]

  sourceElements.forEach((element, index) => {
    const target = cloneElements[index]
    if (!target) return
    const styles = window.getComputedStyle(element)
    svgStyleProperties.forEach((property) => {
      target.style.setProperty(property, styles.getPropertyValue(property))
    })
    target.style.animation = 'none'
    target.style.transition = 'none'
  })
}

function svgToImage(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', '800')
  clone.setAttribute('height', '800')
  inlineSvgStyles(svg, clone)

  const source = new XMLSerializer().serializeToString(clone)
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('チャート画像を読み込めませんでした。'))
    }
    image.src = url
  })
}

function zodiacName(longitude: number) {
  const normalized = ((longitude % 360) + 360) % 360
  return zodiacDefinitions[Math.floor(normalized / 30)]!.name
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath()
  context.moveTo(x + radius, y)
  context.arcTo(x + width, y, x + width, y + height, radius)
  context.arcTo(x + width, y + height, x, y + height, radius)
  context.arcTo(x, y + height, x, y, radius)
  context.arcTo(x, y, x + width, y, radius)
  context.closePath()
}

export async function createHoroscopeShareImage(svg: SVGSVGElement, chart: HoroscopeData) {
  await document.fonts.ready
  const chartImage = await svgToImage(svg)
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const context = canvas.getContext('2d')
  if (!context) throw new Error('画像を作成できませんでした。')

  const background = context.createLinearGradient(0, 0, 1080, 1350)
  background.addColorStop(0, '#d8f5fc')
  background.addColorStop(0.48, '#e3eafb')
  background.addColorStop(1, '#eadff2')
  context.fillStyle = background
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.fillStyle = '#6875b5'
  context.font = '700 24px "Zen Kaku Gothic New", sans-serif'
  context.textAlign = 'center'
  context.fillText('YOUR HOROSCOPE', 540, 72)
  context.fillStyle = '#27242f'
  context.font = '700 54px "Zen Kaku Gothic New", sans-serif'
  context.fillText('ホロスコープチャート', 540, 132)

  context.drawImage(chartImage, 110, 155, 860, 860)

  const sun = chart.planets.find((planet) => planet.id === 'sun')!
  const moon = chart.planets.find((planet) => planet.id === 'moon')!
  const items = [
    { symbol: sun.symbol, label: '太陽', value: zodiacDefinitions.find((sign) => sign.id === sun.zodiacSign)!.name },
    { symbol: moon.symbol, label: '月', value: zodiacDefinitions.find((sign) => sign.id === moon.zodiacSign)!.name },
    { symbol: 'ASC', label: '第一印象', value: chart.ascendant === null ? '不明' : zodiacName(chart.ascendant) },
  ]

  items.forEach((item, index) => {
    const x = 70 + index * 330
    roundedRect(context, x, 1045, 280, 170, 28)
    context.fillStyle = 'rgba(255, 255, 255, 0.82)'
    context.fill()
    context.strokeStyle = 'rgba(104, 117, 181, 0.18)'
    context.lineWidth = 2
    context.stroke()
    context.fillStyle = '#6875b5'
    context.font = '700 28px "Segoe UI Symbol", "Zen Kaku Gothic New", sans-serif'
    context.fillText(item.symbol, x + 140, 1097)
    context.fillStyle = '#716b79'
    context.font = '500 20px "Zen Kaku Gothic New", sans-serif'
    context.fillText(item.label, x + 140, 1132)
    context.fillStyle = '#27242f'
    context.font = '700 31px "Zen Kaku Gothic New", sans-serif'
    context.fillText(item.value, x + 140, 1180)
  })

  const notes: string[] = []
  if (chart.calculation?.source === 'mock') notes.push('開発用の仮データです')
  if (chart.calculation?.isBirthTimeEstimated) {
    notes.push('出生時間不明：正午を仮定した参考図です。ASC・MC・ハウスは参考値です。')
  }
  if (chart.calculation?.localTimeStatus === 'ambiguous') notes.push('夏時間の重複時刻は、早いほうの時刻で計算しています。')
  if (chart.calculation?.localTimeStatus === 'nonexistent') notes.push('夏時間で存在しない時刻は、時計の変更幅だけ後へずらしています。')
  context.fillStyle = '#494052'
  context.font = '500 22px "Zen Kaku Gothic New", sans-serif'
  notes.forEach((note, index) => context.fillText(note, 540, 1250 + index * 30, 980))

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('PNG画像を作成できませんでした。'))
    }, 'image/png')
  })
}

export async function shareOrDownloadHoroscopeImage(blob: Blob) {
  const file = new File([blob], 'horoscope-chart.png', { type: 'image/png' })
  const shareData: ShareData = {
    title: 'ホロスコープチャート',
    text: '私のホロスコープチャート',
    files: [file],
  }

  if (navigator.share && navigator.canShare?.(shareData)) {
    try {
      await navigator.share(shareData)
      return 'shared' as const
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled' as const
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'horoscope-chart.png'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'downloaded' as const
}
