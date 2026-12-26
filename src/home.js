// Three rooms share the same view across the roofs, woodwork and light sources.
import { move, rect, round, ellipse, smooth, mix, star } from './geom.js'
import { paints } from './locations.js'

const daylight = {
  morning: ['#66b7d4', '#fff6b3', '#ffe6ad', '#c88265', '#693f43', '#ffda86'],
  day: ['#409cdc', '#dbfaf0', '#f6d6b4', '#b67351', '#654145', '#ffeaa6'],
  sunset: ['#8e5984', '#ffb250', '#d58565', '#9c4b51', '#4d2342', '#ffb45f'],
  storm: ['#30394b', '#adb3c9', '#8484a4', '#50456a', '#231d42', '#e8decd'],
  night: ['#111545', '#5861bd', '#494178', '#29264c', '#121331', '#ffb557']
}
export const homes = ['kitchen', 'livingRoom', 'bedroom']

export function home(k, place) {
  const { v, pen, R, night, each } = k
  const { fill, box, wash, left, width } = paints(k)
  const [sky, horizon, wall, wood, ink, sun] = daylight[v.time]
  const warm = '#ffe5a3'
  const kitchen = place === 'kitchen',
    bed = place === 'bedroom'
  const base = -57,
    bottom = Math.max(v.b, 0) + 22
  const shadow = (x, y, w, h) => fill(ellipse(x, y, w, h), ink, 0.61)
  const panel = (x, y, w, h, c, r = 4) => fill(round(x, y, w, h, r), c)
  const glow = (x, y, r) => {
    for (const radius of [1, 0.72, 0.51, 0.33]) fill(ellipse(x, y, r * radius, r * radius), sun, 0.085)
  }
  const line = (points, c, w = 1) => pen.stroke(smooth(points, false), w, { color: c, role: 'bg', taper: [0.6, 0.6] })
  const tile = (x, y, w, h, c) => {
    box(x, y, w, h, ink)
    box(x + 2, y + 2, w - 5, h - 5, c)
    box(x + 2, y + 2, w - 5, 2, sun, 0.37)
  }
  const leaf = (x, y, dx, dy, c) =>
    fill(
      smooth([
        [x, y, 1],
        [x + dx * 0.46 - dy * 0.26, y + dy * 0.46 + dx * 0.26],
        [x + dx, y + dy, 1],
        [x + dx * 0.5 + dy * 0.13, y + dy * 0.5 - dx * 0.13]
      ]),
      c
    )
  const vine = (x, y, h) => {
    line(
      [
        [x, y],
        [x - 12, y + h * 0.4],
        [x + 4, y + h]
      ],
      ink,
      1.8
    )
    for (let i = 0; i < h / 11; i++) {
      const u = x - 11 * Math.sin(((i * 11) / h) * Math.PI)
      leaf(u, y + i * 11, (i % 2 ? 1 : -1) * (11 + R(i) * 21), 14 + R(i + 5) * 27, i % 3 ? ink : night ? '#396076' : '#427568')
    }
  }
  // Structure and floor, all seams converge above the back wall.
  wash(left, v.t - 6, width, base - v.t + 10, ink, wall)
  each(172, x => {
    box(x, v.t - 6, 14, base - v.t + 8, wood)
    box(x, v.t - 6, 4, base - v.t + 8, ink)
  })
  box(left, -520, width, 21, ink)
  box(left, -93, width, 38, ink)
  box(left, -89, width, 6, wood)
  wash(left, base, width, bottom - base, wood, ink)
  each(85, x => {
    const u = x + ((x - 24) * (bottom - base)) / 210
    fill(
      [
        [x, base],
        [x + 2, base],
        [u + 4, bottom],
        [u, bottom]
      ],
      ink
    )
  })
  for (const y of [-42, -17, 24, 87, 174]) box(left, y, width, 2, ink, 0.8)
  const windowX = kitchen ? 0 : bed ? 169 : -175
  const windowY = kitchen ? -458 : -476
  const sill = kitchen ? -188 : -118
  const radius = kitchen ? 172 : 196
  const x0 = windowX - radius,
    w = radius * 2
  box(x0 - 18, windowY - 16, w + 36, sill - windowY + 36, ink)
  pen.clip(rect(x0, windowY, w, sill - windowY), () => {
    wash(x0, windowY, w, sill - windowY, sky, horizon)
    const x = windowX + radius * 0.52,
      y = windowY + 64
    if (v.time !== 'storm') {
      fill(ellipse(x, y, 29, 29, 42), warm)
      if (night) fill(ellipse(x + 10, y - 7, 24, 24), sky)
    }
    if (night) for (let i = 0; i < 28; i++) fill(star(x0 + R(i) * w, windowY + R(i + 76) * 145, i % 5 ? 1.9 : 4, 0.26, 4), warm)
    for (let i = 0; i < 10; i++) {
      const u = x0 + i * 43,
        z = sill - 28 - R(7 + i) * 89
      box(u, z, 44, 160, mix(ink, sky, 0.54))
      box(u + 7, z - 8, 19, 8, ink)
      for (let j = 0; j < 3; j++) box(u + 7 + j * 10, z + 10, 6, 13, night && R(i * 7 + j) > 0.58 ? sun : ink)
    }
    for (let i = -1; i < 4; i++) {
      const u = x0 + i * 112,
        z = sill - 22 - R(i) * 50
      fill(
        [
          [u, z + 30],
          [u + 58, z - 14],
          [u + 110, z + 30],
          [u + 99, z + 30],
          [u + 99, sill],
          [u + 6, sill],
          [u + 6, z + 30]
        ],
        ink
      )
      box(u + 36, z + 26, 32, 18, night && i % 2 ? sun : wood)
      box(u + 50, z + 26, 4, 21, ink)
      box(u + 17, z - 13, 10, 37, ink)
    }
    line(
      [
        [x0 - 20, windowY + 62],
        [windowX, windowY + 115],
        [windowX + radius + 10, windowY + 100]
      ],
      ink,
      1.25
    )
    for (let i = -1; i <= 1; i++) box(windowX + (i * radius) / 2 - 3, windowY, 7, sill - windowY, ink)
    box(x0, windowY + 127, w, 7, ink)
    for (const dx of [-28, 108, 170])
      fill(
        [
          [x0 + dx, windowY],
          [x0 + dx + 35, windowY],
          [x0 + dx + 192, sill],
          [x0 + dx + 126, sill]
        ],
        '#fffdd6',
        0.09
      )
  })
  box(x0 - 27, sill, w + 54, 13, ink)
  box(x0 - 27, sill, w + 54, 4, warm, 0.7)
  for (let i = 0; i < 4; i++) {
    const u = x0 + 10 + (i * w) / 4
    fill(
      [
        [u, base],
        [u + w / 4 - 9, base],
        [u + w / 4 + 217, bottom],
        [u + 204, bottom]
      ],
      night ? '#7999ff' : sun,
      night ? 0.22 : 0.54
    )
  }
  // Narrow hanging pendants cast a pool of light across the work surface.
  const pendant = (x, y, reach) => {
    box(x - 2, Math.min(v.t - 5, y - 10), 4, Math.max(10, y - v.t + 5), ink)
    panel(x - 9, y - 32, 18, 29, wood)
    fill(
      [
        [x - 41, y],
        [x + 41, y],
        [x + 132, y + reach],
        [x - 132, y + reach]
      ],
      sun,
      night ? 0.21 : 0.11
    )
    glow(x, y, 92)
    fill(ellipse(x, y, 14, 18), warm)
    fill(
      smooth([
        [x - 44, y, 1],
        [x - 24, y - 26],
        [x, y - 33],
        [x + 24, y - 26],
        [x + 44, y, 1]
      ]),
      ink
    )
    box(x - 44, y - 1, 88, 4, sun)
    fill(ellipse(x, y + reach, 130, 7), sun, 0.35)
  }
  const books = (x, y, n) => {
    for (let i = 0; i < n; i++) {
      const h = 30 + R(i + x) * 37
      const c = [wood, '#ac5540', '#47726f', '#d09253'][i % 4]
      box(x + i * 14, y - h, 12, h, mix(c, ink, night ? 0.45 : 0.14))
      box(x + i * 14, y - h + 7, 12, 3, sun, 0.62)
    }
  }
  const shelf = (x, y, length) => {
    box(x, y, length, 14, ink)
    box(x, y, length, 3, wood)
    box(x + 20, y + 14, 7, 18, ink)
    box(x + length - 28, y + 14, 7, 18, ink)
  }
  if (kitchen) {
    // Louvered cabinets, worktop, a sink, steam and a few objects with different silhouettes.
    each(104, x => {
      tile(x, -168, 104, 112, wood)
      tile(x + 6, -159, 92, 28, mix(wood, wall, 0.32))
      box(x + 36, -146, 32, 4, sun)
      if (x < -285 || x > 183) {
        tile(x, -483, 104, 163, wood)
        tile(x + 9, -471, 86, 140, mix(wood, wall, 0.26))
        for (let i = 0; i < 6; i++) box(x + 18, -456 + i * 16, 67, 4, ink, 0.58)
        box(x + 14, -347, 8, 8, sun)
      }
    })
    box(left, -185, width, 19, ink)
    box(left, -185, width, 6, sun, 0.83)
    panel(-452, -437, 163, 380, ink, 19)
    panel(-445, -430, 151, 366, mix(wall, '#bad4d5', night ? 0.23 : 0.69), 16)
    box(-447, -314, 154, 11, ink)
    for (const y of [-391, -288]) panel(-319, y, 10, 62, ink)
    for (const [x, y, c] of [
      [-418, -396, '#f1daa4'],
      [-377, -351, '#cd6249'],
      [-398, -250, '#99ab8e']
    ]) {
      fill(
        [
          [x, y],
          [x + 33, y - 5],
          [x + 39, y + 28],
          [x + 6, y + 37]
        ],
        c
      )
      fill(ellipse(x + 15, y, 5, 5), ink)
      box(x + 10, y + 13, 16, 2, wood)
    }
    shelf(202, -278, 270)
    for (let i = 0; i < 5; i++) {
      const x = 219 + 46 * i,
        h = 26 + R(i) * 29
      panel(x, -278 - h, 31, h, ink)
      box(x + 2, -274 - h, 25, h - 8, ['#ba5837', '#dfa24b', '#418a75'][i % 3])
      box(x - 1, -284 - h, 33, 6, warm, 0.71)
      box(x + 6, -259 - h, 16, 8, warm)
    }
    for (const x of [-92, -19, 313]) {
      fill(ellipse(x, -186, 39, 5), ink)
      fill(ellipse(x, -189, 25, 3), wall)
    }
    line(
      [
        [114, -184],
        [114, -237],
        [94, -248],
        [74, -241],
        [74, -225]
      ],
      ink,
      5
    )
    pen.in(move(-102, 0), () => {
      const pot = night ? '#e05535' : '#b6382c'
      fill(
        smooth([
          [-133, -194],
          [-125, -226],
          [-104, -240],
          [-74, -240],
          [-55, -229],
          [-48, -192]
        ]),
        pot
      )
      line(
        [
          [-120, -227],
          [-114, -263],
          [-78, -264],
          [-68, -227]
        ],
        ink,
        5.5
      )
      fill(
        [
          [-64, -210],
          [-31, -238],
          [-20, -236],
          [-55, -194]
        ],
        pot
      )
      for (const dx of [-3, 10])
        line(
          [
            [-30 + dx, -246],
            [-37 + dx, -269],
            [-21 + dx, -289],
            [-27 + dx, -320]
          ],
          warm,
          1
        )
    })
    for (const x of [-232, 252]) pendant(x, -377, 190)
    vine(434, -467, 191)
    vine(-475, -480, 232)
  } else {
    const sign = bed ? -1 : 1
    for (let j = 0; j < 3; j++) {
      const x = sign * 266 - 92,
        y = -421 + 84 * j
      shelf(x, y + 53, 211)
      books(x + 22, y + 52, 7 + j * 2)
    }
    vine(sign * 338, -358, 164)
    shadow(sign * 202, -38, 244, 17)
    const rug = night ? '#433359' : '#b04941'
    for (const [r, c] of [
      [1, rug],
      [0.93, sun],
      [0.91, rug],
      [0.78, wood],
      [0.74, rug]
    ])
      fill(ellipse(0, 48, 363 * r, 57 * r, 54), c)
    if (bed) {
      for (const s of [-1, 1]) {
        const x = windowX + s * (radius + 11),
          cloth = night ? '#473465' : '#b44946'
        const fold = (d, c) =>
          fill(
            smooth([
              [x + s * 18, -488, 1],
              [x - s * d, -488, 1],
              [x - s * (d + 4), -347],
              [x - s * 14, -219],
              [x - s * d, -93, 1],
              [x + s * 18, -84, 1]
            ]),
            c
          )
        fold(72, cloth)
        fold(49, mix(cloth, ink, 0.44))
        fold(28, cloth)
        panel(x - 23, -226, 48, 12, sun)
      }
      k.obj('bed', -200, -30, 1.35)
      k.obj('lamp', 338, -33, 1.08)
      glow(338, -296, 149)
    } else {
      k.obj('sofa', 191, -33, 1.14, night ? '#31345b' : '#386467')
      k.obj('plant', -378, -34, 1.3)
      k.obj('lamp', 416, -33, 1.23)
      glow(416, -331, 149)
    }
    pendant(bed ? 102 : -235, -413, 346)
  }
  if (!night)
    for (const x of [x0, x0 + 99])
      fill(
        [
          [x, windowY],
          [x + 71, windowY],
          [x + 417, base],
          [x + 258, base]
        ],
        warm,
        0.11
      )
}
