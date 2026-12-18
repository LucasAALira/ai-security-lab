import type { MedalIcon } from '@/lib/progress'

// Cada par hexadecimal representa uma linha de oito pixels, da esquerda para a direita.
const marks: Record<MedalIcon, string> = {
  'book-open': '6699999999996618',
  library: '00d4d2d2d2d1d1ff',
  search: '3844828244390603',
  telescope: '031f7fe31a182442',
  wrench: '0505070e1c387060',
  hammer: '3078fc7e37224180',
  diamond: '003c66ff7e3c1800',
  'rotate-ccw': '009ca2c1f001423c',
  target: '3c4299a5a599423c',
  crosshair: '183c5a99995a3c18',
  'circle-dot': '3c4281999981423c',
  'graduation-cap': '183c7eff7d3d0100',
  mountain: '081c3e5bbfff0000',
  'flask-conical': '3c18182442bdff7e',
  'check-check': '0002050a54a85000',
  hexagon: '183c66c3c3663c18',
  'shield-check': '183c7e7a643c1800',
  flame: '08181a5e7e7e6618',
  crown: '008199dbff7e007e',
  repeat: '043e058181a07c20',
  sparkles: '42101738fe381012',
  'scroll-text': '7e81425a425a427e',
  shield: '183c7e7e7e3c1800',
  gift: '665a3cff997e5a7e',
  zap: '0c18307e3c183020',
  'flame-kindling': '081a3e3e180066ff',
  bug: '42245abdbd5a2442',
  'key-round': '0e11110e183868c0',
  'file-lock': '784c7e42665a7e00',
  'lightbulb-off': 'bc62619946243a01',
  'calendar-check': '247eff420a525e7e',
  'lock-open': '38444440feeeeffe',
  swords: '81c3663c183c66c3',
  eye: '003c429999423c00',
  'circle-help': '3c6646061c180018',
  link: '0e11152a54a88870',
  map: '62b6aaaaaaaad646',
  microscope: '0c183064423c087e',
  'search-check': '38448a9244390603',
  scale: '18ff5a5abd18183c',
  network: '1818187e4242e7e7',
  smartphone: '7e42424242425a7e',
  globe: '3c5aa5ffffa55a3c',
  server: 'ff81a1ff0081a1ff',
  'package-check': '183c7efffbd7efff',
  'git-branch': '6066464c70606060',
  radar: '3d468c989081423c',
  blocks: '1818006666001818',
}

function engrave(rows: string) {
  return Array.from(rows, (digit, i) => {
    const bits = Number.parseInt(digit, 16)
    return [8, 4, 2, 1].map((mask, j) =>
      bits & mask ? `M${(i % 2) * 4 + j} ${Math.floor(i / 2)}h1v1h-1z` : '',
    ).join('')
  }).join('')
}

export const medalIcons = Object.fromEntries(
  Object.entries(marks).map(([key, rows]) => [key, engrave(rows)]),
) as Record<MedalIcon, string>
