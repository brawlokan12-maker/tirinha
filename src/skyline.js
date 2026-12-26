// A fixed landmark in world space. Only the atmosphere changes between shots.
import { rect, ellipse, smooth, mix, star } from './geom.js'

const light = {
  // zenith, horizon, clouds, distant buildings, glass, reflected light, shadow, foreground
  sunset: ['#58458d', '#ffb466', '#ff8363', '#ca6273', '#773862', '#ffaf59', '#39264d', '#1c1937'],
  morning: ['#5994ce', '#ffe4b6', '#fff6da', '#ca9ba0', '#807694', '#ffddac', '#48476e', '#292944'],
  day: ['#1d77c2', '#b2eeef', '#fff9e5', '#5996b4', '#387193', '#96d4dd', '#254564', '#1a2644'],
  storm: ['#212142', '#90a6ae', '#4e6080', '#536d80', '#364060', '#8d98a4', '#252948', '#161532'],
  night: ['#0b1035', '#4856a6', '#253071', '#302969', '#1c2354', '#78d4ff', '#111233', '#0c0b25']
}

export function skyline({ pen, v, R, each, night }, roof) {
  const mono = pen.style.fill === 'tone'
  const [top, horizon, cloud, far, glass, lit, shade, ink] =
    mono && !night ? ['#aeaeae', '#ffffff', '#ffffff', '#cecece', '#999999', '#ededed', '#4d4d4d', '#171717'] : light[v.time]
  const gold = night ? '#ffcf71' : '#fff6c6'
  const color = c => pen.color(c, 'bg')
  const fill = (p, c, o = 1) => pen.blot(p, c, o, 'bg')
  const slab = (x, y, w, h, c, o) => fill(rect(x, y, w, h), c, o)
  const wire = (p, w, c) => pen.stroke(smooth(p, false, 6), w, { color: c, role: 'bg', taper: [1, 1] })
  const span = v.r - v.l
  const wash = (x, y, w, h, a, b) => pen.path([pen.to(rect(x, y, w, h))], { gradient: [color(a), color(b)] })
  wash(v.l - 4, v.t - 4, span + 8, v.b - v.t + 8, top, horizon)
  const sunX = night ? -241 : -171,
    sunY = night ? -398 : -301
  if (night)
    each(21, (x, i) => {
      const y = -200 - R(i) * 370
      fill(star(x, y, i % 7 ? 1.5 : 4, 0.23, 4), '#fffbda', 0.85)
    })
  if (v.time !== 'storm') {
    const radius = night ? 32 : 67
    for (const n of [1.8, 1.47, 1.24, 1.1]) fill(ellipse(sunX, sunY, radius * n, radius * n, 48), gold, 0.065)
    fill(ellipse(sunX, sunY, radius, radius, 60), gold)
    if (night) fill(ellipse(sunX + 11, sunY - 8, 27, 27, 40), mix(top, horizon, 0.27))
  }
  // Wind pulls the lower edge of the cloud banks into long broken ribbons.
  each(247, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const y = -240 - j * 96 - R(i + j * 9) * 58,
        u = x + R(31 + i + j) * 138
      fill(
        [
          [u - 189, y + 18],
          [u - 39, y - 4],
          [u - 24, y - 13],
          [u + 18, y - 14],
          [u + 46, y - 31],
          [u + 101, y - 34],
          [u + 86, y - 27],
          [u + 170, y - 28],
          [u + 27, y - 6],
          [u + 66, y - 7]
        ],
        cloud,
        0.64
      )
      fill(
        [
          [u - 98, y + 16],
          [u + 60, y - 4],
          [u + 6, y + 6]
        ],
        night ? far : gold,
        0.7
      )
    }
  })
  for (let i = 0; i < 6; i++) {
    const x = 83 + R(i) * 109,
      y = -330 - R(42 + i) * 66
    fill(
      [
        [x - 11, y - 4],
        [x - 4, y - 3],
        [x, y],
        [x + 3, y - 5],
        [x + 9, y - 8],
        [x + 1, y + 3]
      ],
      shade
    )
  }
  // Three overlapping distances. Group small windows into strips at the horizon.
  for (const [step, base, height, c] of [
    [33, 172, 109, far],
    [62, 129, 116, glass],
    [101, 76, 106, shade]
  ]) {
    each(step, (x, i) => {
      const y = -base - height * R(i + step),
        w = step + 1,
        d = w * (0.13 + R(i) * 0.18)
      slab(x, y, w, -y + 4, c)
      slab(x + w * 0.18, y - 9, w * 0.51, 9, c)
      if (i % 3) slab(x + w * 0.24, y - 26, 1.7, 21, c)
      slab(x, y, d, -y + 4, lit, night ? 0.18 : 0.62)
      slab(x + d, y, w - d, 2, lit, 0.8)
      if (step === 33) return
      for (let j = 0; y + j * 16 < -55; j++) {
        const row = y + 7 + 16 * j
        slab(x + d + 3, row, w - d - 6, 7, ink, 0.46)
        const n = R(i * 29 + j * 7)
        if (n > 0.38)
          slab(x + d + 4 + Math.floor(n * 3) * 5, row, w * 0.25 * n, 5, night ? (n > 0.75 ? gold : lit) : far, night ? 0.93 : 0.67)
      }
    })
  }
  // Stepped crown, antenna, and an upper-floor studio whose windows catch the eye at night.
  const x = roof ? 0 : 181
  slab(x - 1, -411, 2, 110, shade)
  slab(x - 4, -366, 8, 46, shade)
  for (let i = 0; i < 3; i++) slab(x - 7, -376 + i * 10, 14, 1.8, shade)
  for (const [w, y] of [
    [12, -345],
    [24, -329],
    [35, -311],
    [46, -288],
    [55, -205]
  ]) {
    slab(x - w, y, w * 2, -y, shade)
    slab(x - w, y, w * 0.38, -y, glass)
    slab(x - w, y, 3, -y, lit)
    slab(x - w, y, w * 2, 2, lit, 0.65)
  }
  for (let j = -1; j <= 1; j++) slab(x + 7 * j - 1, -339, 2, 37, lit, 0.7)
  for (let i = 0; i < 7; i++) {
    const u = x - 23 + i * 9
    slab(u, -277, 6, 24, night ? gold : ink)
    slab(u, -241, 6, 169, ink, 0.7)
    if (night && i % 2) for (let j = 0; j < 4; j++) slab(u, -230 + j * 31, 6, 7, lit, 0.65)
  }
  slab(x - 45, -268, 90, 2, shade)
  if (night) {
    for (const r of [48, 37, 24]) fill(ellipse(x + 5, -266, r, r * 0.64), gold, 0.09)
    fill(ellipse(x, -411, 3, 3), '#ff593c')
  }
  // Parapet and converging seams. The walking plane starts at y=-32.
  const y = roof ? -85 : -60
  slab(v.l - 4, y, span + 8, -y - 30, ink)
  slab(v.l - 4, y, span + 8, 4, lit)
  slab(v.l - 4, y + 5, span + 8, 6, glass)
  each(103, u => slab(u, y + 14, 3, -y - 45, glass, 0.57))
  const bottom = Math.max(9, v.b + 6)
  wash(v.l - 4, -32, span + 8, bottom + 32, glass, ink)
  each(100, u =>
    wire(
      [
        [u, -32],
        [u * (1 + (bottom + 32) / 177), bottom]
      ],
      0.7,
      ink
    )
  )
  for (const a of [-17, 13, 58, 124]) slab(v.l - 4, a, span + 8, 1.5, ink)
  if (roof) {
    for (const u of [-361, 322]) {
      slab(u, -500, 11, 468, ink)
      slab(u, -500, 2, 468, lit)
      for (let i = 0; i < 3; i++) {
        const y = -400 + i * 45
        slab(u - 27, y, 69, 6, ink)
        for (const d of [-18, 0, 31]) slab(u + d, y - 11, 6, 12, ink)
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = -400 + i * 43
      wire(
        [
          [-770, y + 115],
          [-361, y],
          [-140, y + 44 + i * 7],
          [91, y + 40 + i * 10],
          [322, y],
          [670, y + 53]
        ],
        i === 2 ? 1.42 : 0.74,
        ink
      )
    }
  }
}
