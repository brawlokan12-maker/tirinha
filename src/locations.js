// Color masses, silhouettes and reflected light are drawn in world units.
import { rect, ellipse, mix, smooth } from './geom.js'

export function paints({ pen, v }) {
  const fill = (p, c, o = 1) => pen.blot(p, c, o, 'bg')
  const box = (x, y, w, h, c, o) => fill(rect(x, y, w, h), c, o)
  const wash = (x, y, w, h, a, b) => pen.path([pen.to(rect(x, y, w, h))], { gradient: [pen.color(a, 'bg'), pen.color(b, 'bg')] })
  const width = v.r - v.l + 12
  return { fill, box, wash, width, left: v.l - 6 }
}

export function grove(k, park) {
  const { v, night, each, R } = k
  const { fill, box, wash, left, width } = paints(k)
  const [sky, mist, leaf, sun, back, bark, deep] = {
    night: ['#131448', '#74619b', '#226178', '#90dece', '#333967', '#1b193d', '#101631'],
    sunset: ['#ac557c', '#ffcd79', '#a14a46', '#ffb949', '#954462', '#49233d', '#2a1b35'],
    morning: ['#b0e1db', '#fff8d6', '#9ab85b', '#f8e684', '#5b9e83', '#544052', '#193443'],
    storm: ['#4d5372', '#a8b9b9', '#447276', '#a8b49b', '#3f586e', '#2c2c49', '#161d30']
  }[v.time] ?? ['#61c1d6', '#fff5bb', '#6dae54', '#c4e868', '#33867b', '#463146', '#113346']
  wash(left, v.t - 5, width, v.b - v.t + 10, sky, mist)
  fill(ellipse(97, -338, night ? 33 : 62, night ? 33 : 62, 50), night ? '#fff9dc' : '#fff9cd')
  // Jagged clusters with a sunlit upper edge. Use one polygon per group of leaves.
  const canopy = (x, y, w, h, c, seed) => {
    const p = []
    for (let i = 0; i < 50; i++) {
      const a = (i * Math.PI) / 25
      const r = 0.77 + R(i + seed) * 0.23 + (i % 2) * 0.13
      p.push([x + w * Math.cos(a) * r, y + h * Math.sin(a) * r])
    }
    fill(p, c)
  }
  each(62, (x, i) => {
    const y = -176 - R(i) * 77 - (park ? 0 : 65)
    box(x, y, 7, -y, back, 0.61)
    canopy(x, y, 87, 78, mix(back, mist, 0.46), i)
  })
  each(83, (x, i) => {
    const y = -128 - R(i + 1) * 35
    canopy(x, y, 92, 69, back, i * 31)
    canopy(x, y + 31, 84, 58, mix(deep, back, 0.53), i * 9)
  })
  wash(left, -95, width, Math.max(10, v.b + 101), leaf, deep)
  fill(
    [
      [left, -95],
      [v.r + 6, -95],
      [v.r + 6, -73],
      [left, -56]
    ],
    sun,
    0.44
  )
  if (park) {
    fill(
      [
        [45, -96],
        [65, -96],
        [296, -49],
        [305, -28],
        [-42, 90],
        [-410, 92],
        [173, -40]
      ],
      night ? '#545980' : '#ecbb76'
    )
    fill(
      [
        [86, -88],
        [181, -62],
        [251, -47],
        [120, -64]
      ],
      mist,
      0.58
    )
  }
  const tree = (x, y, scale, s) => {
    const shape = (p, c) =>
      fill(
        p.map(([u, w]) => [x + u * scale * s, y + w * scale]),
        c
      )
    shape(
      [
        [-108, 5],
        [-39, -16],
        [-15, -93],
        [-32, -206],
        [-103, -278],
        [-135, -375],
        [-64, -279],
        [-23, -257],
        [0, -368],
        [75, -473],
        [28, -307],
        [16, -209],
        [79, -222],
        [198, -378],
        [137, -246],
        [82, -193],
        [15, -158],
        [25, -49],
        [47, -8],
        [97, 8],
        [14, -3],
        [-12, 7],
        [-25, -4]
      ],
      bark
    )
    shape(
      [
        [-76, -7],
        [-22, -45],
        [-1, -138],
        [-4, -191],
        [77, -216],
        [161, -314],
        [78, -198],
        [9, -164],
        [22, -40],
        [53, -5],
        [1, -16]
      ],
      deep
    )
    shape(
      [
        [-24, -9],
        [-11, -125],
        [-21, -195],
        [-2, -155],
        [-3, -101]
      ],
      leaf
    )
    shape(
      [
        [12, -157],
        [16, -81],
        [32, -32],
        [21, -99],
        [23, -155],
        [59, -183]
      ],
      sun
    )
    for (let i = 0; i < 10; i++) {
      const u = x + s * (i * 42 - 160) * scale,
        z = y - scale * (311 + R(13 + i) * 72)
      canopy(u, z, 95 * scale, 109 * scale, i % 2 ? leaf : back, i)
      canopy(u, z - 30, 99 * scale, 103 * scale, deep, i * 17)
      if (i % 2) canopy(u + 60 * s, z + 50, 56 * scale, 26 * scale, leaf, i + 2)
    }
    fill(
      [
        [x - 87, y + 4],
        [x + 48, y - 4],
        [x - 95, 8],
        [x - 235, 13]
      ],
      deep,
      0.54
    )
  }
  if (!park) {
    each(115, (x, i) => {
      const u = x + R(i) * 55
      fill(
        [
          [u, -510],
          [u + 19, -510],
          [u - 5, -106],
          [u + 18, -85],
          [u - 46, -85],
          [u - 29, -113]
        ],
        deep,
        0.69
      )
    })
  }
  if (!v.skip?.includes('tree')) {
    tree(-317, -46, 1.07, 1)
    tree(402, -63, 0.84, -1)
  }
  if (park) k.obj('bench', 240, -45, 0.86)
  for (const x of [-253, 12, 120, 245]) {
    fill(
      [
        [x + 98, -485],
        [x + 132, -485],
        [x - 145, 44],
        [x - 264, 44]
      ],
      mist,
      night ? 0.045 : 0.16
    )
  }
  each(33, (x, i) => {
    const y = -19 + R(i) * 93
    fill(ellipse(x, y, 7 + R(i + 4) * 32, 1 + R(i) * 3, 8), sun, 0.59)
    const u = x + R(i + 3) * 28,
      z = -72 - R(i + 14) * 301
    fill(
      [
        [u, z],
        [u + 4, z - 5],
        [u + 12, z - 6],
        [u + 6, z - 1]
      ],
      sun
    )
    if (Math.abs(x) > 148) {
      const h = 7 + R(i + 7) * 34
      fill(
        [
          [x - 15, y],
          [x - 25, y - h],
          [x - 9, y - 4],
          [x - 9, y - h * 1.4],
          [x, y - 7],
          [x + 19, y - h],
          [x + 10, y]
        ],
        deep
      )
    }
  })
}

export function coffeehouse(k) {
  const { v, each, R, night } = k
  const { fill, box, wash, left, width } = paints(k)
  const ink = '#271933',
    wood = '#6c3336',
    gold = '#ffc36a',
    cream = '#fff3c5'
  wash(left, v.t - 6, width, v.b - v.t + 12, ink, wood)
  // Leaded windows, a receding street, and the light they cast across the floor.
  const daylight = night ? '#5962aa' : v.time === 'storm' ? '#83b1be' : v.time === 'sunset' ? '#ff9663' : '#ffe497'
  each(152, (x, i) => {
    box(x - 5, -439, 147, 359, ink)
    wash(x, -427, 132, 327, daylight, night ? '#1b254f' : '#e78863')
    const h = 90 + R(i) * 108
    box(x, -100 - h, 132, h, night ? '#343454' : '#cd7760')
    for (let j = 0; j < 4; j++) {
      box(x + 7 + 32 * j, -86 - h, 17, 29, j % 2 ? wood : gold, 0.67)
      box(x + 7 + 32 * j, -45 - h, 17, 29, wood, 0.46)
    }
    fill(
      [
        [x, -223],
        [x + 93, -427],
        [x + 132, -427],
        [x, -138]
      ],
      cream,
      0.24
    )
    box(x, -346, 132, 6, ink)
    box(x + 63, -427, 6, 327, ink)
    box(x - 6, -107, 152, 7, gold)
  })
  wash(left, -61, width, Math.max(5, v.b + 70), wood, ink)
  each(77, x => {
    fill(
      [
        [x, -61],
        [x + 2, -61],
        [x * 2.3 + 3, 220],
        [x * 2.3, 220]
      ],
      ink
    )
    fill(
      [
        [x, -61],
        [x + 55, -61],
        [x + 182, 112],
        [x + 89, 112]
      ],
      daylight,
      0.31
    )
  })
  for (const y of [-47, -22, 17, 78]) box(left, y, width, 2, ink)
  box(29, -460, 423, 392, ink)
  for (let i = 0; i < 3; i++) {
    const y = -254 - i * 71
    box(43, y, 399, 9, wood)
    box(45, y, 396, 2, gold)
    for (let j = 0; j < 15; j++) {
      const x = 54 + j * 25,
        h = 21 + R(i * 14 + j) * 29
      box(x, y - h, 15, h, j % 2 ? '#b75c43' : '#407273')
      box(x + 4, y - h - 7, 7, 9, wood)
      box(x, y - h * 0.65, 15, 9, cream, 0.71)
    }
  }
  box(53, -176, 417, 116, wood)
  for (let j = 0; j < 17; j++) box(55 + j * 24, -158, 4, 98, ink, 0.56)
  box(41, -180, 446, 15, ink)
  box(41, -181, 446, 6, gold)
  k.obj('coffee', 123, -182, 1)
  k.obj('cake', 212, -182, 0.69)
  k.obj('plant', -376, -34, 1.2)
  each(
    232,
    (x, i) => {
      const y = -375 - R(i) * 52
      box(x, -650, 3, 650 + y, ink)
      fill(
        [
          [x - 27, y],
          [x + 27, y],
          [x + 147, -73],
          [x - 150, -73]
        ],
        gold,
        0.11
      )
      for (const r of [68, 42, 23]) fill(ellipse(x, y, r, r), gold, 0.1)
      fill(ellipse(x, y, 13, 15), cream)
      fill(
        smooth([
          [x - 39, y, 1],
          [x - 22, y - 30],
          [x, y - 40],
          [x + 22, y - 30],
          [x + 39, y, 1]
        ]),
        ink
      )
      box(x - 39, y, 78, 4, gold)
    },
    -69
  )
}
