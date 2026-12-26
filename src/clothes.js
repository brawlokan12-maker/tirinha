// Clothes sit on the trunk with T(u, v): u goes from -1 to 1 across, v from 0 (hip) to 1 (neck).
import { smooth, ellipse, band, lerp, dark, light, star, heart, dist, mid, clamp } from './geom.js'

// sleeve: 0 none, .45 short, .95 long. hem: where it ends (v). neck: the opening.
export const TOPS = {
  tshirt: { sleeve: 0.44, hem: -0.06, neck: 'round', loose: 4 },
  tank: { sleeve: 0, hem: -0.05, neck: 'deep' },
  polo: { sleeve: 0.42, hem: -0.05, neck: 'collar', loose: 3.6 },
  shirt: { sleeve: 0.95, hem: -0.08, neck: 'collar', buttons: 1, cuff: 1 },
  blouse: { sleeve: 0.8, hem: -0.04, neck: 'v', flare: 5 },
  sweater: { sleeve: 0.95, hem: -0.06, neck: 'crew', loose: 4.6, cuff: 1, ribs: 1 },
  turtleneck: { sleeve: 0.95, hem: -0.05, neck: 'turtle' },
  hoodie: { sleeve: 0.95, hem: -0.09, neck: 'hood', loose: 5, cuff: 1, pocket: 1 },
  jacket: { sleeve: 0.95, hem: -0.1, neck: 'open', loose: 4.4, cuff: 1 },
  leather: { sleeve: 0.95, hem: -0.03, neck: 'open', loose: 4, zip: 1 },
  suit: { sleeve: 0.93, hem: -0.2, neck: 'lapel', loose: 3.4 },
  vest: { sleeve: 0.95, hem: -0.05, neck: 'vest', sleeveColor: l => l.colors.under },
  dress: { sleeve: 0.3, hem: 0, neck: 'round', skirt: 'mid', loose: 3.6 },
  gown: { sleeve: 0, hem: 0, neck: 'deep', skirt: 'floor' },
  overalls: { sleeve: 0.44, hem: -0.05, neck: 'round', bib: 1, loose: 4 },
  labcoat: { sleeve: 0.95, hem: 0, neck: 'lapel', coat: 1, loose: 4, color: '#ffffff' },
  scrubs: { sleeve: 0.45, hem: -0.1, neck: 'v', loose: 4.6 },
  coat: { sleeve: 0.95, hem: 0, neck: 'lapel', coat: 1, loose: 5 },
  robe: { sleeve: 0.92, hem: 0, neck: 'wrap', skirt: 'floor', loose: 4, flare: 3.4 },
  kimono: { sleeve: 0.9, hem: 0, neck: 'wrap', skirt: 'long', loose: 5, flare: 4, sash: 1 },
  gi: { sleeve: 0.8, hem: -0.14, neck: 'wrap', loose: 5, sash: 1 },
  super: { sleeve: 0.97, hem: -0.02, neck: 'none', loose: 1.2, emblem: 1, belt: 1 },
  armor: { sleeve: 0.97, hem: -0.05, neck: 'none', loose: 3, plates: 1 },
  space: { sleeve: 0.97, hem: -0.02, neck: 'ring', loose: 6, panel: 1, cuff: 1 },
  jersey: { sleeve: 0.45, hem: -0.1, neck: 'v', loose: 5, number: 1 },
  apron: { sleeve: 0.44, hem: -0.05, neck: 'round', apron: 1, loose: 4 },
  none: { sleeve: 0, hem: -0.05, neck: 'none', skin: 1 }
}
export const BOTTOMS = {
  pants: { len: 1, wide: 0.35 },
  jeans: { len: 1, wide: 0.2, cuff: 1 },
  wide: { len: 1, wide: 1.4 },
  leggings: { len: 1, wide: -0.35 },
  shorts: { len: 0.47, wide: 1.3 },
  skirt: { len: 0, wide: 0, skirt: 'short' },
  midi: { len: 0, wide: 0, skirt: 'mid' },
  longSkirt: { len: 0, wide: 0, skirt: 'floor' },
  briefs: { len: 0.1, wide: 0 },
  none: { len: 0, wide: 0 }
}
export const PATTERNS = ['plain', 'stripes', 'vertical', 'dots', 'plaid', 'checks', 'floral', 'stars', 'hearts', 'camo']

function pattern(pen, look, b, pts) {
  const k = look.pattern
  if (!k || k === 'plain') return
  const c = look.accent2,
    T = b.T,
    ln = (p, w) => pen.blot(band(smooth(p, false, 5), () => w).pts, c, 1, 'cloth'),
    W = 3.4 * b.limb + 0.4
  pen.clip(pts, () => {
    if (k === 'stripes' || k === 'plaid')
      for (let v = 0.02; v < 1.05; v += 0.15) ln([T(-1.2, v), T(-0.5, v - 0.02), T(0.5, v - 0.02), T(1.2, v)], k === 'plaid' ? W * 0.5 : W)
    if (k === 'vertical' || k === 'plaid') for (let u = -0.9; u < 1; u += 0.36) ln([T(u, -0.3), T(u, 0.4), T(u * 0.95, 1.05)], W * 0.5)
    if (['dots', 'stars', 'hearts', 'floral', 'checks', 'camo'].includes(k)) {
      let i = 0
      for (let v = 0.0; v < 1; v += 0.145) {
        i++
        for (let u = -0.95 + (i % 2) * 0.22; u < 1.1; u += 0.44) {
          const [x, y] = T(u, v),
            r = 4.4 * b.limb
          if (k === 'dots') pen.blot(ellipse(x, y, r, r, 12), c, 1, 'cloth')
          if (k === 'stars') pen.blot(star(x, y, r * 1.4), c, 1, 'cloth')
          if (k === 'hearts') pen.blot(heart(x, y, r * 1.2), c, 1, 'cloth')
          if (k === 'checks')
            pen.blot([T(u - 0.11, v - 0.07), T(u + 0.11, v - 0.07), T(u + 0.11, v + 0.07), T(u - 0.11, v + 0.07)], c, 1, 'cloth')
          if (k === 'camo')
            pen.blot(
              smooth([
                [x - r * 2, y],
                [x, y - r],
                [x + r * 2.2, y - r * 0.3],
                [x + r, y + r],
                [x - r, y + r * 0.8]
              ]),
              i % 2 ? c : dark(c, 0.3),
              1,
              'cloth'
            )
          if (k === 'floral') {
            for (let j = 0; j < 5; j++)
              pen.blot(ellipse(x + Math.cos(j * 1.257) * r * 0.8, y + Math.sin(j * 1.257) * r * 0.8, r * 0.6, r * 0.6, 8), c, 1, 'cloth')
            pen.blot(ellipse(x, y, r * 0.45, r * 0.45, 8), '#ffd23f', 1, 'cloth')
          }
        }
      }
    }
  })
}

export function drawSkirt(pen, b, kind, color) {
  const [LK, RK] = [b.legs.L[1], b.legs.R[1]],
    [LA, RA] = [b.legs.L[2], b.legs.R[2]],
    t = { short: 0.72, mid: 1.12, long: 1.62, floor: 1.88 }[kind],
    fl = { short: 15, mid: 20, long: 13, floor: 26 }[kind] * b.limb
  const on = (K, A, H) => (t <= 1 ? mid(H, K, t) : mid(K, A, t - 1)),
    l = on(LK, LA, b.legs.L[0]),
    r = on(RK, RA, b.legs.R[0]),
    a = l[0] < r[0] ? [l, r] : [r, l]
  const y = (a[0][1] + a[1][1]) / 2,
    sit = Math.abs(LK[1] - b.legs.L[0][1]) < b.leg[0] * 0.55
  const pts = smooth([
    b.T(-0.93, 0.22),
    b.T(0.93, 0.22),
    b.T(1.06, 0.02),
    ...(sit ? [[RK[0] + 6, RK[1] - 16 * b.limb]] : []),
    [a[1][0] + fl, a[1][1], 1],
    [lerp(a[0][0], a[1][0], 0.66), y + 6],
    [lerp(a[0][0], a[1][0], 0.3), y + 5],
    [a[0][0] - fl, a[0][1], 1],
    b.T(-1.06, 0.02)
  ])
  pen.shape(pts, color, { role: 'cloth' })
  for (const u of [-0.45, 0.05, 0.5]) {
    const e = [lerp(a[0][0] - fl * 0.6, a[1][0] + fl * 0.6, (u + 1) / 2), y - 3]
    pen.detail(smooth([mid(b.T(u, 0), e, 0.3), e], false), color, 0.65, { role: 'cloth' })
  }
  return pts
}

// The outline of the trunk with its clothes. The arms use it too, to melt into the shoulder.
export function trunk(b, K) {
  const T = b.T,
    bel = b.belly,
    h = K.hem,
    w = 1 + (K.loose ?? 2) * 0.008
  // From the neck the shoulder goes down, on the trapezius muscle, and ends round.
  const edge = s => [
    T(s * w * 0.93, h - 0.012),
    T(s * w, h + 0.02),
    T(s * w * (1 + bel * (s > 0 ? 0.08 : 0.02)), 0.18),
    T(s * w * (1 + bel * (s > 0 ? 0.06 : 0)), 0.38),
    T(s * w, 0.56),
    T(s * 0.98, 0.7),
    T(s * 0.93, 0.8),
    T(s * 0.87, 0.865),
    T(s * 0.8, 0.915),
    T(s * 0.73, 0.957),
    T(s * 0.6, 1.0),
    T(s * 0.46, 1.045)
  ]
  const R = edge(1),
    L = edge(-1).reverse()
  return smooth([...R, T(0, 0.985), ...L, T(-0.4, h - 0.032), T(0.4, h - 0.032)], true, 5)
}

// The hood rests on the shoulders. It is drawn again after the arms, so that no arm covers it.
export function drawHood(pen, b, col, role = 'cloth') {
  const T = b.T
  pen.shape(
    smooth([T(-0.74, 0.99), T(-0.5, 0.86), T(0, 0.78), T(0.5, 0.86), T(0.74, 0.99), T(0.5, 1.1), T(0, 1.06), T(-0.5, 1.1)]),
    dark(col, 0.1),
    { role, shade: 0.4 }
  )
  pen.shape(smooth([T(-0.34, 1.04), T(0, 0.87), T(0.34, 1.04), T(0, 1.1)]), dark(col, 0.4), { role, shade: 0, line: 0.5 })
  for (const s of [-1, 1]) pen.stroke([T(s * 0.14, 0.82), T(s * 0.17, 0.62)], 0.9, { color: light(col, 0.75), role, taper: [1, 1] })
}

export function drawTop(pen, look, b, { back, top: K, bot }) {
  const T = b.T,
    C = look.colors,
    L = b.limb,
    bel = b.belly,
    col = K.skin ? look.skin : K.color && !look.set.top ? K.color : C.top,
    role = K.skin ? 'skin' : 'cloth'
  if (bot.skirt && !K.skirt) drawSkirt(pen, b, bot.skirt, C.bottom)
  if (K.coat) {
    const k = look.age === 'child' ? 0.9 : 1.15,
      y = b.hip[1] + b.leg[0] * k,
      p = smooth([
        T(-1, 0.3),
        T(1, 0.3),
        T(1.12, 0),
        [b.hip[0] + b.hi * 1.45, y, 1],
        [b.hip[0] + b.hi * 0.28, y + 3, 1],
        T(0.12, 0.0),
        T(-0.12, 0.0),
        [b.hip[0] - b.hi * 0.28, y + 3, 1],
        [b.hip[0] - b.hi * 1.45, y, 1],
        T(-1.12, 0)
      ])
    pen.shape(p, col, { role })
  }
  const h = K.hem,
    body = trunk(b, K)
  // The shadow of the trunk ends before the shoulder: the arm starts there and must not look like a lighter patch.
  const low = T(0, 0),
    top1 = T(0, 1),
    ax = [top1[0] - low[0], top1[1] - low[1]],
    al = ax[0] ** 2 + ax[1] ** 2,
    soft = body.map(p => clamp((0.68 - ((p[0] - low[0]) * ax[0] + (p[1] - low[1]) * ax[1]) / al) * 5, 0, 1))
  if (K.skirt) pen.group([{ pts: skirtPts(b, K.skirt) }, { pts: body, soft }], { color: col, role })
  else
    pen.shape(body, col, {
      role,
      soft,
      ...(K.skin && !bot.len && !bot.skirt
        ? { weights: body.map(p => (dist(p, T(clamp((p[0] - b.hip[0]) / b.hi, -1, 1), h)) < 12 * L ? 0 : 1)) }
        : {})
    })
  const inside = draw => pen.clip(body, draw),
    D = (p, wd = 0.8, c = col) => pen.detail(smooth(p, false), c, wd, { role })
  if (!K.skin && !K.plates) pattern(pen, look, b, body)
  if (pen.style.dramatic && pen.style.shade && !K.skin && !K.plates)
    inside(() => {
      const fold = (points, c, o) =>
        pen.blot(
          points.map(([u, v]) => T(u, v)),
          c,
          o,
          'raw'
        )
      const shade = pen.style.ink
      fold(
        [
          [1.2, 0.87],
          [0.7, 0.66],
          [0.65, 0.45],
          [0.13, 0.17],
          [0.82, 0.32],
          [0.54, 0.24],
          [0.74, 0.08],
          [0.18, -0.14],
          [1.15, -0.14]
        ],
        shade,
        0.25
      )
      fold(
        [
          [-1, 0.88],
          [-0.28, 0.66],
          [-0.81, 0.79],
          [-0.56, 0.68],
          [-0.94, 0.74]
        ],
        shade,
        0.3
      )
      fold(
        [
          [-1, 0.38],
          [-0.52, 0.16],
          [0.48, 0.09],
          [-0.72, 0.13]
        ],
        shade,
        0.32
      )
      fold(
        [
          [-0.98, 0.21],
          [-0.52, 0.07],
          [-0.95, 0.13],
          [-0.43, -0.03],
          [-1.1, 0.04]
        ],
        shade,
        0.28
      )
      fold(
        [
          [-1, 0.85],
          [-0.28, 1.11],
          [-0.64, 0.88],
          [-0.65, 0.91],
          [-1, 0.73]
        ],
        '#fff3c4',
        0.7
      )
      fold(
        [
          [-0.92, 0.68],
          [-0.7, 0.33],
          [-0.67, 0.49],
          [-0.48, 0.23],
          [-0.78, 0.32]
        ],
        '#fff3c4',
        0.34
      )
    })
  if (K.skirt && Math.abs(b.legs.R[1][1] - b.legs.R[0][1]) > b.leg[0] * 0.8)
    for (const u of [-0.5, 0.05, 0.5]) D([T(u, -0.05), [T(u * 1.2, -0.05)[0], b.hip[1] + b.leg[0] * 0.7]], 0.65)
  if (back) {
    D([T(0, 0.85), T(0.02, 0.4), T(0, 0.1)], 0.5)
    return
  }

  // Folds at the waist and the armpit: cloth reacts to the body.
  if (!K.skin && !K.plates) {
    D([T(0.98, 0.74), T(0.7, 0.66)], 0.6)
    D([T(-0.98, 0.74), T(-0.7, 0.66)], 0.6)
    if (!K.skirt) {
      D([T(0.99, 0.3), T(0.62, 0.25)], 0.5)
      D([T(-0.99, 0.24), T(-0.66, 0.2)], 0.5)
    }
  }
  const skinV = d =>
    pen.shape(
      smooth([
        [...T(-0.36, 1.03), 1],
        [...T(0.36, 1.03), 1],
        [...T(0.03, d), 1]
      ]),
      look.skin,
      { role: 'skin', shade: 0, line: 0.7 }
    )
  const collar = c => {
    for (const s of [-1, 1])
      pen.shape([T(s * 0.4, 1.07), T(s * 0.02, 0.93), T(s * 0.3, 0.82), T(s * 0.56, 0.96)], c, { role: 'cloth', shade: 0, line: 0.8 })
  }
  const tie = () => {
    if (look.tie === 'bow') {
      const c = T(0.02, 0.9)
      for (const s of [-1, 1])
        pen.shape(smooth([c, [c[0] + s * 13 * L, c[1] - 7 * L], [c[0] + s * 13 * L, c[1] + 7 * L]]), look.tieColor ?? look.accent, {
          role: 'cloth',
          shade: 0,
          line: 0.8
        })
      return
    }
    if (look.tie) {
      const t = look.tieColor ?? look.accent
      pen.shape([T(-0.09, 0.92), T(0.13, 0.92), T(0.09, 0.83), T(-0.05, 0.83)], t, { role: 'cloth', shade: 0, line: 0.8 })
      pen.shape([T(-0.05, 0.83), T(0.09, 0.83), T(0.19, 0.42), T(0.03, 0.34), T(-0.12, 0.42)], t, { role: 'cloth', shade: 0.5, line: 0.8 })
    }
  }
  const belt = c => {
    pen.shape([T(-1.02, 0.1), T(1.02 + bel * 0.12, 0.1), T(1.02 + bel * 0.1, 0.0), T(-1.02, 0.0)], c, {
      role: 'cloth',
      shade: 0,
      line: 0.8
    })
  }
  switch (K.neck) {
    case 'round':
      pen.shape(smooth([T(-0.34, 1.03), T(0.34, 1.03), T(0.22, 0.95), T(0, 0.92), T(-0.22, 0.95)]), look.skin, {
        role: 'skin',
        shade: 0,
        line: 0.7
      })
      break
    case 'deep':
      pen.shape(smooth([T(-0.42, 1.03), T(0.42, 1.03), T(0.34, 0.88), T(0, 0.8), T(-0.34, 0.88)]), look.skin, {
        role: 'skin',
        shade: 0,
        line: 0.7
      })
      break
    case 'v':
      skinV(0.8)
      break
    case 'crew':
      pen.shape(smooth([T(-0.42, 1.04), T(0, 0.93), T(0.42, 1.04), T(0.3, 1.1), T(0, 1.02), T(-0.3, 1.1)]), light(col, 0.18), {
        role,
        shade: 0,
        line: 0.8
      })
      break
    case 'turtle':
      pen.shape(smooth([T(-0.36, 0.97), T(0.36, 0.97), T(0.34, 1.14), T(0, 1.12), T(-0.34, 1.14)]), light(col, 0.1), {
        role,
        shade: 0,
        line: 0.8
      })
      break
    case 'collar':
      if (look.tie) skinV(0.93)
      else skinV(0.84)
      tie()
      collar(light(col, 0.25))
      break
    case 'hood':
      drawHood(pen, b, col, role)
      break
    case 'open': {
      const u = C.under
      pen.shape(
        smooth([
          [...T(-0.36, 1.03), 1],
          [...T(0.36, 1.03), 1],
          T(0.3, 0.6),
          [...T(0.34, h - 0.02), 1],
          [...T(-0.24, h - 0.02), 1],
          T(-0.24, 0.6)
        ]),
        u,
        { role: 'cloth', shade: 0, line: 0.8 }
      )
      pen.shape(smooth([T(-0.3, 1.03), T(0.3, 1.03), T(0, 0.92)]), look.skin, { role: 'skin', shade: 0, line: 0.7 })
      for (const s of [-1, 1])
        pen.shape(
          [T(s * 0.36, 1.07), T(s * 0.3, 0.72), T(s * 0.68, 0.78), T(s * 0.66, 0.96)],
          K.zip ? light(col, 0.12) : light(col, 0.22),
          { role, shade: 0, line: 0.8 }
        )
      break
    }
    case 'lapel': {
      pen.shape([T(-0.38, 1.03), T(0.38, 1.03), T(0.1, 0.42), T(-0.02, 0.42)], C.under, { role: 'cloth', shade: 0, line: 0.8 })
      if (look.tie) tie()
      else skinV(0.86)
      for (const s of [-1, 1])
        pen.shape(
          [
            T(0.03 + s * 0.37, 1.06),
            T(0.04 + s * 0.03, 0.42),
            T(0.03 + s * 0.42, 0.66),
            T(0.03 + s * 0.36, 0.74),
            T(0.03 + s * 0.62, 0.8),
            T(0.03 + s * 0.58, 0.98)
          ],
          light(col, 0.12),
          { role, shade: 0, line: 0.8 }
        )
      D([T(0.04, 0.42), T(0.06, h)], 0.8)
      for (const v of [0.34, 0.2]) pen.blot(ellipse(...T(0.12, v), 2.1 * L, 2.1 * L, 10))
      break
    }
    case 'vest':
      pen.shape([T(-0.38, 1.03), T(0.38, 1.03), T(0.04, 0.56)], C.under, { role: 'cloth', shade: 0, line: 0.8 })
      tie()
      collar(C.under)
      D([T(0.04, 0.56), T(0.05, h)], 0.8)
      for (const v of [0.44, 0.3, 0.16]) pen.blot(ellipse(...T(0.13, v), 2 * L, 2 * L, 10))
      break
    case 'wrap':
      skinV(0.72)
      D([T(-0.4, 1.05), T(0.12, 0.66), T(0.5, 0.3)], 1.1)
      D([T(0.4, 1.05), T(0.06, 0.72)], 1.1)
      break
    case 'ring':
      pen.shape(smooth([T(-0.62, 0.96), T(0, 0.88), T(0.62, 0.96), T(0.55, 1.1), T(0, 1.04), T(-0.55, 1.1)]), '#b9c4d0', {
        role: 'prop',
        shade: 0.4
      })
      break
  }
  if (K.buttons) {
    D([T(0.02, 0.84), T(0.02, h)], 0.55)
    for (const v of [0.7, 0.52, 0.34, 0.16]) pen.blot(ellipse(...T(0.02, v), 1.7 * L, 1.7 * L, 8))
  }
  if (K.ribs) D([T(-0.96, 0.03), T(-0.4, 0.005), T(0.4, 0.005), T(0.96, 0.03)], 0.7)
  if (K.pocket) D([T(-0.5, 0.02), T(-0.36, 0.26), T(0.36, 0.26), T(0.5, 0.02)], 0.8)
  if (K.zip) D([T(0.36, 0.6), T(0.38, h)], 0.6)
  if (K.bib) {
    const o = C.bottom
    inside(() => pen.shape([T(-1.3, 0.32), T(1.3, 0.32), T(1.3, -0.2), T(-1.3, -0.2)], o, { role, shade: 0, line: 0.8 }))
    pen.shape([T(-0.52, 0.7), T(0.52, 0.7), T(0.6, 0.28), T(-0.6, 0.28)], o, { role, shade: 0, line: 0.8 })
    for (const s of [-1, 1]) {
      pen.shape(band([T(s * 0.45, 0.66), T(s * 0.58, 0.99)], () => 4 * L).pts, o, { role, shade: 0, line: 0.7 })
      pen.shape(ellipse(...T(s * 0.43, 0.66), 3.4 * L, 3.4 * L, 12), '#ffd23f', { role, shade: 0, line: 0.6 })
    }
    D([T(-0.28, 0.5), T(-0.26, 0.36), T(0.26, 0.36), T(0.28, 0.5)], 0.7, o)
  }
  if (K.apron) {
    const c = look.apronColor ?? '#ffffff'
    pen.shape(
      smooth([
        [...T(-0.42, 0.8), 1],
        [...T(0.42, 0.8), 1],
        T(0.55, 0.4),
        T(0.88, 0.24),
        [b.hip[0] + b.hi * 0.86, b.hip[1] + b.leg[0] * 0.62],
        [b.hip[0] - b.hi * 0.86, b.hip[1] + b.leg[0] * 0.62],
        T(-0.88, 0.24),
        T(-0.55, 0.4)
      ]),
      c,
      { role, shade: 0.6 }
    )
    for (const s of [-1, 1])
      pen.stroke([T(s * 0.38, 0.8), T(s * 0.34, 1.02)], 1.3, { color: c === '#ffffff' ? '#cfd3dc' : c, role, taper: [1, 1] })
    D([T(-0.36, 0.1), T(-0.34, -0.1), T(0.34, -0.1), T(0.36, 0.1)], 0.7, c)
  }
  if (K.sash) belt(look.accent)
  if (K.belt) {
    belt(look.accent2)
    pen.shape(ellipse(...T(0.04, 0.05), 8 * L, 6.5 * L), light(look.accent2, 0.5), { role, shade: 0, line: 0.7 })
    if (!look.set.bottom)
      pen.shape(
        smooth([
          [...T(-1, 0), 1],
          [...T(1, 0), 1],
          [b.legs.R[0][0] + 8 * L, b.legs.R[0][1] + 6],
          [b.hip[0], b.hip[1] + 22 * L],
          [b.legs.L[0][0] - 8 * L, b.legs.L[0][1] + 6]
        ]),
        look.accent,
        { role, shade: 0, line: 0.7 }
      )
  }
  const logo = K.emblem ? (look.emblem ?? 'star') : look.emblem
  if (logo) {
    const [x, y] = T(0.06, 0.66),
      r = (K.emblem ? 17 : 12) * L
    if (K.emblem)
      pen.shape(
        smooth([
          [x - r * 1.25, y - r * 0.75],
          [x, y - r * 0.95],
          [x + r * 1.25, y - r * 0.75],
          [x + r * 0.75, y + r * 0.5],
          [x, y + r * 1.2],
          [x - r * 0.75, y + r * 0.5]
        ]),
        look.accent2,
        { role, shade: 0, line: 0.8 }
      )
    const q = K.emblem ? r * 0.7 : r
    const f = {
      star: () => star(x, y, q),
      heart: () => heart(x, y, q * 0.9),
      bolt: () => [
        [x + q * 0.3, y - q],
        [x - q * 0.6, y + q * 0.15],
        [x - q * 0.05, y + q * 0.15],
        [x - q * 0.3, y + q],
        [x + q * 0.6, y - q * 0.2],
        [x + q * 0.05, y - q * 0.2]
      ],
      circle: () => ellipse(x, y, q * 0.8),
      smile: () => ellipse(x, y, q),
      skull: () => ellipse(x, y - q * 0.1, q * 0.75)
    }[logo]
    if (f) pen.shape(f(), K.emblem ? look.accent : look.accent2, { role, shade: 0, line: 0.5 })
    if (logo === 'smile') {
      for (const s of [-1, 1]) pen.blot(ellipse(x + s * q * 0.35, y - q * 0.2, q * 0.12, q * 0.2, 8))
      pen.stroke(
        smooth(
          [
            [x - q * 0.5, y + q * 0.2],
            [x, y + q * 0.55],
            [x + q * 0.5, y + q * 0.2]
          ],
          false
        ),
        0.6
      )
    }
    if (logo === 'skull') for (const s of [-1, 1]) pen.blot(ellipse(x + s * q * 0.3, y, q * 0.2, q * 0.22, 8))
  }
  if (K.plates) {
    pen.shape(smooth([T(-0.8, 0.92), T(0, 0.86), T(0.8, 0.92), T(0.86, 0.6), T(0, 0.42), T(-0.86, 0.6)]), light(col, 0.25), {
      role: 'prop',
      shade: 0.5
    })
    for (const s of [-1, 1]) pen.shape(ellipse(...T(s * 0.98, 0.88), 15 * L, 13 * L), light(col, 0.2), { role: 'prop', shade: 0.6 })
    belt(look.accent)
  }
  if (K.panel) {
    const p = (u, v, w, h) =>
      pen.shape([T(u - w, v + h), T(u + w, v + h), T(u + w, v - h), T(u - w, v - h)], '#dfe6ee', { role: 'prop', shade: 0, line: 0.8 })
    p(0.05, 0.52, 0.42, 0.11)
    for (const [u, c] of [
      [-0.2, '#ff5a4e'],
      [0.05, '#ffd23f'],
      [0.3, '#43c06b']
    ])
      pen.shape(ellipse(...T(u, 0.52), 4 * L, 4 * L, 12), c, { role: 'prop', shade: 0, line: 0.5 })
  }
  if (K.number) {
    const [x, y] = T(0.04, 0.5),
      n = 9 * L
    for (const o of [-0.75, 0.75])
      pen.stroke(
        smooth(
          o < 0
            ? [
                [x - n * 1.2, y - n],
                [x - n * 0.55, y - n * 1.5],
                [x - n * 0.55, y + n * 1.4]
              ]
            : [
                [x + n * 0.2, y - n * 1.2],
                [x + n * 1.3, y - n * 1.4],
                [x + n * 0.4, y - n * 0.1],
                [x + n * 1.2, y + n * 0.8],
                [x + n * 0.1, y + n * 1.4]
              ],
          false,
          4
        ),
        1.7,
        { color: look.accent2, role, taper: [1, 1] }
      )
  }
  if (look.sash) pen.shape([T(-0.9, 0.9), T(-0.55, 0.98), T(1, 0.16), T(0.95, -0.02)], look.sash, { role, shade: 0 })
  if (look.necklace) {
    pen.stroke(smooth([T(-0.34, 1.0), T(0, 0.8), T(0.34, 1.0)], false), 0.9, { color: '#e6b325', role: 'prop', taper: [1, 1] })
    pen.shape(ellipse(...T(0, 0.79), 4 * L, 4 * L, 12), look.accent, { role: 'prop', shade: 0, line: 0.6 })
  }
  if (look.backpack)
    for (const s of [-1, 1])
      pen.shape(band(smooth([T(s * 0.62, 0.98), T(s * 0.6, 0.7), T(s * 0.86, 0.4)], false), () => 4.6 * L).pts, look.accent2, {
        role,
        shade: 0,
        line: 0.8
      })
}
function skirtPts(b, kind) {
  const t = { short: 0.72, mid: 1.05, long: 1.62, floor: 1.88 }[kind],
    fl = { short: 15, mid: 20, long: 10, floor: 26 }[kind] * b.limb,
    on = k => {
      const [H, K, A] = b.legs[k]
      return t <= 1 ? mid(H, K, t) : mid(K, A, t - 1)
    }
  const l = on('L'),
    r = on('R'),
    a = l[0] < r[0] ? [l, r] : [r, l],
    y = (a[0][1] + a[1][1]) / 2,
    sit = Math.abs(b.legs.R[1][1] - b.legs.R[0][1]) < b.leg[0] * 0.55
  return smooth([
    b.T(-0.95, 0.3),
    b.T(0.95, 0.3),
    b.T(1.06, 0.02),
    ...(sit ? [[b.legs.R[1][0] + 6, b.legs.R[1][1] - 16 * b.limb]] : []),
    [a[1][0] + fl, a[1][1], 1],
    [lerp(a[0][0], a[1][0], 0.66), y + 6],
    [lerp(a[0][0], a[1][0], 0.3), y + 5],
    [a[0][0] - fl, a[0][1], 1],
    b.T(-1.06, 0.02)
  ])
}
