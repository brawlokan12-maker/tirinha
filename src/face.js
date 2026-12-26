// The face, in head units: the center is 0,0 and the head goes from about -1 to 1. `yaw` turns it: -1 left, 1 right.
import { smooth, ellipse, band, lerp, clamp, mix, dark, light, star, heart, drop, box, lum } from './geom.js'

import { inkEye, inkNose, inProfile } from './ink.js'
const SHAPES = {
  round: [
    [0, -1],
    [0.6, -0.86],
    [0.94, -0.36],
    [0.97, 0.14],
    [0.8, 0.64],
    [0.42, 0.95],
    [0, 1.02]
  ],
  oval: [
    [0, -1.04],
    [0.55, -0.9],
    [0.86, -0.4],
    [0.88, 0.1],
    [0.74, 0.6],
    [0.38, 0.98],
    [0, 1.1]
  ],
  square: [
    [0, -1],
    [0.62, -0.9],
    [0.88, -0.42],
    [0.9, 0.14],
    [0.87, 0.62],
    [0.5, 0.98],
    [0, 1.04]
  ],
  long: [
    [0, -1.1],
    [0.52, -0.96],
    [0.78, -0.45],
    [0.79, 0.1],
    [0.71, 0.66],
    [0.38, 1.1],
    [0, 1.2]
  ],
  heart: [
    [0, -1],
    [0.62, -0.88],
    [0.95, -0.38],
    [0.9, 0.14],
    [0.62, 0.62],
    [0.26, 0.97],
    [0, 1.08]
  ],
  pear: [
    [0, -1],
    [0.5, -0.86],
    [0.78, -0.4],
    [0.92, 0.14],
    [1, 0.6],
    [0.6, 0.98],
    [0, 1.05]
  ],
  diamond: [
    [0, -1.05],
    [0.48, -0.9],
    [0.8, -0.42],
    [0.96, 0.08],
    [0.66, 0.62],
    [0.26, 1],
    [0, 1.1]
  ],
  jaw: [
    [0, -0.98],
    [0.56, -0.88],
    [0.82, -0.42],
    [0.86, 0.12],
    [0.92, 0.62],
    [0.56, 1.04],
    [0, 1.12]
  ],
  wide: [
    [0, -0.92],
    [0.68, -0.8],
    [1.06, -0.32],
    [1.12, 0.16],
    [0.94, 0.62],
    [0.48, 0.9],
    [0, 0.95]
  ]
}
export const FACE_SHAPES = Object.keys(SHAPES)
export function headShape(look, yaw, open = 0, dramatic = false) {
  const h = SHAPES[look.face] ?? SHAPES.oval,
    drop = open * 0.1
  const a = Math.abs(yaw)
  // Turned a little: the far side shows the eye socket and the cheekbone, the near side shows the corner of the jaw.
  const side = (s, y) =>
    a < 0.05
      ? 1
      : s * yaw > 0
        ? y > 0 && y < 0.3
          ? 1 - 0.13 * a
          : y > 0.5 && y < 0.8
            ? 1 + 0.02 * a
            : 1 - 0.04 * a
        : y > 0.5 && y < 0.8
          ? 1 + 0.04 * a
          : 1
  if (dramatic) {
    if (inProfile(look, yaw)) {
      const tip = look.nose === 'long' || look.nose === 'hooked' ? 1.18 : 1.04
      return smooth([
        [0, -1.06],
        [0.64, -0.84],
        [0.85, -0.26],
        [0.82, -0.015, 1],
        [tip, 0.27, 1],
        [0.84, 0.35, 1],
        [0.87, 0.51],
        [0.82, 0.67],
        [0.76, 0.92 + drop],
        [0.49, 0.98 + drop],
        [-0.29, 0.65, 1],
        [-0.86, 0.26],
        [-0.93, -0.39],
        [-0.6, -0.89]
      ])
    }
    const young = look.age === 'baby' || look.age === 'child'
    const jaw = young
      ? look.age === 'baby'
        ? 0.93
        : 0.81
      : ({ heart: 0.46, diamond: 0.54, round: 0.69, square: 0.89, jaw: 0.79, pear: 0.86, wide: 0.9 }[look.face] ?? 0.63)
    const chin = h.at(-1)[1] + drop + (look.face === 'heart' ? -0.058 : 0)
    const u = yaw * 0.39
    const edge = s => {
      const far = s * yaw > 0,
        w = h[3][0] * (far ? 1 - 0.21 * a : 1)
      return [
        [s * 0.65, -0.82],
        [s * w, -0.37],
        [s * w * (far ? 0.94 : 1), 0.05],
        [s * w * (far ? 1 : 0.93), 0.29],
        [s * jaw * (far ? 0.82 : 1) + u * 0.39, chin * (young ? 0.61 : 0.66), young ? 0 : 1],
        [u + s * (jaw - 0.27) * 0.44, chin - 0.032]
      ]
    }
    return smooth([[0, -1.04], ...edge(1), [u, chin], ...edge(-1).reverse()], true, 5)
  }
  const f = ([x, y], s) => [s * x * side(s, y) + yaw * 0.16 * Math.max(-0.4, y), y > 0.5 ? y + drop * (y - 0.4) : y]
  return smooth(
    [
      ...h.map(p => f(p, 1)),
      ...h
        .slice(1, -1)
        .reverse()
        .map(p => f(p, -1))
    ],
    true,
    6
  )
}
const EYES = { oval: [0.182, 0.182], manga: [0.235, 0.31], dot: [0.15, 0.2], pie: [0.2, 0.33], almond: [0.24, 0.19] }
const FORMS = {
  round: [1, 1, 0],
  almond: [1.1, 0.84, 0.08],
  narrow: [1.12, 0.62, 0.05],
  big: [1.2, 1.22, 0],
  sleepy: [1, 0.92, -0.1],
  small: [0.8, 0.8, 0],
  upturned: [1.06, 0.92, 0.16],
  downturned: [1.04, 0.95, -0.16],
  hooded: [1.04, 0.8, 0]
}
export const EYE_FORMS = Object.keys(FORMS)

export function drawFace(pen, look, ex, yaw, geo = {}) {
  if (ex.ps < 0.1 || ex.o < 0) ex = { ...ex, ps: Math.max(0.1, ex.ps), o: Math.max(0, ex.o) }
  const st = pen.style,
    kind = look.robot ? 'oval' : st.eyes,
    manga = kind === 'manga',
    dot = kind === 'dot' || kind === 'almond'
  const old = look.age === 'elder',
    kid = look.age === 'child' || look.age === 'baby',
    fem = look.sex === 'female'
  const dramatic = st.dramatic && (look.species === 'human' || geo.inkFur)
  const profile = dramatic && inProfile(look, yaw)
  const sides = profile ? [-1] : [-1, 1]
  const ey = (geo.eyeY ?? 0.06) + (kid ? 0.12 : 0) + (manga && !dramatic ? 0.05 : 0),
    gap = (geo.gap ?? 0.385) * (look.eyes.gap ?? 1),
    form = FORMS[look.eyes.shape] ?? FORMS.round
  const ks = dramatic && look.age === 'baby' ? 1.24 : kid ? 1.14 : old ? 0.9 : 1,
    [rx0, ry0] = geo.inkFur
      ? ({ rabbit: [0.224, 0.228], dog: [0.247, 0.21], wolf: [0.27, 0.132], bear: [0.205, 0.184], fox: [0.267, 0.15] }[look.species] ?? [
          0.247, 0.164
        ])
      : dramatic
        ? [0.259, (fem ? 0.167 : 0.143) * (manga ? 1.17 : 1)]
        : EYES[kind],
    rx = rx0 * form[0] * ks * (geo.eye ?? 1) * (manga && geo.eye ? 0.82 : 1),
    ry = ry0 * form[1] * ks * (geo.eye ?? 1) * (manga && geo.eye ? 0.85 : 1)
  const skin = look.skin
  const eyeAt = s => ({
    x: profile ? 0.46 : s * gap * (s * yaw > 0 ? 1 - 0.1 * Math.abs(yaw) : 1) + yaw * 0.34,
    y: ey,
    k: profile ? 0.79 : s * yaw > 0 ? 1 - (dramatic ? 0.48 : 0.24) * Math.abs(yaw) : 1
  })
  const faceLine = (p, w, o) => pen.stroke(p, w, o)

  // Cheeks
  if (st.blush && (ex.blush > 0.05 || look.marks.includes('rosy')))
    for (const s of sides) {
      const e = eyeAt(s),
        b = Math.max(ex.blush, look.marks.includes('rosy') ? 0.6 : 0)
      if (st.fill === 'tone' || st.fill === 'pencil')
        for (let i = -1; i < 2; i++)
          faceLine(
            [
              [e.x + s * 0.1 + i * 0.08 + 0.04, 0.36],
              [e.x + s * 0.1 + i * 0.08 - 0.04, 0.5]
            ],
            0.45,
            { color: st.negative ? '#ff9d9d' : undefined, role: 'mark' }
          )
      else pen.blot(ellipse(e.x + s * 0.12, geo.cheekY ?? 0.43, 0.19 * e.k, 0.11), '#ff6b6b', 0.2 + 0.22 * Math.min(1.2, b), 'mark')
    }
  if (look.marks.includes('freckles'))
    for (const s of sides)
      for (const [a, b] of [
        [-0.06, 0],
        [0.06, 0.05],
        [0.16, -0.02],
        [0.02, 0.1],
        [0.13, 0.11]
      ]) {
        const e = eyeAt(s)
        pen.blot(ellipse(e.x + s * a, 0.37 + b, 0.021, 0.021, 8), dark(skin, 0.4), 1, 'mark')
      }
  if (look.marks.includes('mole')) pen.blot(ellipse(eyeAt(-1).x + 0.02, 0.62, 0.032, 0.032, 9))
  if (look.marks.includes('scar')) {
    const e = eyeAt(1)
    faceLine(
      [
        [e.x + 0.06, -0.34],
        [e.x + 0.02, 0.1],
        [e.x + 0.08, 0.5]
      ],
      0.7
    )
    for (const y of [-0.2, 0.34, 0.44])
      faceLine(
        [
          [e.x - 0.04, y],
          [e.x + 0.12, y - 0.03]
        ],
        0.45
      )
  }

  // Age and tension lines
  if (old) {
    for (const s of sides) {
      const e = eyeAt(s)
      pen.detail(
        [
          [e.x + s * (rx + 0.06), ey + 0.06],
          [e.x + s * (rx + 0.16), ey + 0.02]
        ],
        skin,
        0.5,
        { role: 'skin' }
      )
      pen.detail(
        [
          [e.x - s * 0.1, ey + ry + 0.1],
          [e.x + s * 0.06, ey + ry + 0.13],
          [e.x + s * 0.18, ey + ry + 0.06]
        ],
        skin,
        0.5,
        { role: 'skin' }
      )
      pen.detail(
        smooth(
          [
            [s * 0.3 + yaw * 0.36, 0.34],
            [s * 0.42 + yaw * 0.34, 0.52],
            [s * 0.4 + yaw * 0.32, 0.7]
          ],
          false
        ),
        skin,
        0.55,
        { role: 'skin' }
      )
    }
  }
  if (ex.crease > 0.3) {
    const x = yaw * 0.38
    for (const s of sides)
      faceLine(
        [
          [x + s * 0.05, ey - ry * 0.75],
          [x + s * 0.035, ey - ry * 0.35]
        ],
        0.55
      )
  }
  if (ex.bags > 0.3)
    for (const s of sides) {
      const e = eyeAt(s)
      pen.detail(
        smooth(
          [
            [e.x - rx * 0.8, ey + ry * 0.85],
            [e.x, ey + ry * 1.2],
            [e.x + rx * 0.8, ey + ry * 0.85]
          ],
          false
        ),
        skin,
        0.7,
        { role: 'skin' }
      )
    }

  // Eyes
  for (const s of sides) {
    const e = eyeAt(s),
      X = e.x,
      w = rx * e.k,
      uneven = ex.eye === 'uneven' ? (s < 0 ? 1.15 : 0.75) : 1,
      h = ry * uneven
    let sp = ex.eye
    if (sp === 'uneven') sp = ''
    if (sp === 'wink') sp = s > 0 ? 'happy' : ''
    const cx = q => X + q * w,
      arc = (a, b, k = 1) =>
        faceLine(
          smooth(
            [
              [cx(-1), ey + a * h],
              [cx(0), ey + b * h],
              [cx(1), ey + a * h]
            ],
            false
          ),
          1.25 * k
        )
    const lash = y => {
      if (fem || look.eyes.lashes)
        for (let i = 0; i < 2; i++)
          faceLine(
            [
              [X + s * w * (0.72 + i * 0.26), y + i * 0.05],
              [X + s * w * (1.1 + i * 0.32), y - 0.09 + i * 0.07]
            ],
            0.75,
            { taper: [1, 0.1] }
          )
    }
    if (sp === 'happy') {
      arc(0.25, -0.5)
      lash(ey - 0.02)
      continue
    }
    if (sp === 'closed' || (!sp && ex.eo < 0.12)) {
      arc(-0.02, 0.4)
      if (fem || look.eyes.lashes) lash(ey + 0.02)
      continue
    }
    if (sp === 'squeeze') {
      faceLine(
        [
          [X + s * w * 0.9, ey - h * 0.5],
          [X - s * w * 0.7, ey, 1],
          [X + s * w * 0.9, ey + h * 0.45]
        ],
        1.9
      )
      continue
    }
    if (sp === 'x') {
      for (const k of [-1, 1])
        faceLine(
          [
            [X - w * 0.8, ey - k * h * 0.55],
            [X + w * 0.8, ey + k * h * 0.55]
          ],
          2
        )
      continue
    }
    if (sp === 'spiral') {
      faceLine(
        Array.from({ length: 40 }, (_, i) => {
          const a = i * 0.42 * s,
            r = i / 40
          return [X + Math.cos(a) * r * rx * 1.15, ey + Math.sin(a) * r * rx * 1.15]
        }),
        0.8,
        { taper: [1, 1] }
      )
      continue
    }
    if (sp === 'heart') {
      pen.shape(heart(X, ey, rx * 1.35), '#ff3b5c', { role: 'mark', shade: 0, line: 0.7 })
      continue
    }
    if (sp === 'star') {
      pen.shape(ellipse(X, ey, w * 1.1, h * 1.2), '#ffffff', { role: 'white', line: 0.8 })
      pen.shape(star(X, ey, rx * 1.05, 0.48), '#ffc629', { role: 'mark', shade: 0, line: 0.5 })
      continue
    }

    const simple = dot && ex.eo <= 1.12 && !sp,
      H = h * (simple ? 1 : 1)
    const open = clamp(ex.eo * (kind === 'oval' && ex.eo > 0.5 ? 0.94 : 1), 0.12, 1.7),
      top = -Math.min(1, open) * 2 + 1,
      big = Math.max(1, open),
      slant = ex.es + form[2] * -1
    // The lids cut the eye: this is where most of the feeling is.
    const lidTop = x => ey + (top + ((slant * 0.55 * -(x - X)) / w) * s) * H * big,
      lidBot = x => ey + (1 - ex.el * 1.1 * (1 - ((x - X) / w) ** 2 * 0.3)) * H * big
    if (dramatic) {
      inkEye(pen, look, ex, s, X, ey, w, h, open, slant, sp)
      continue
    }
    if (simple) {
      // Dot eyes: only a pupil, with a lid line when half closed.
      const pr = kind === 'almond' ? 0.1 : 0.088,
        px = X + ex.px * 0.06,
        py = ey + ex.py * 0.06,
        ph = pr * 1.45
      if (kind === 'almond') {
        const al = smooth(
          [
            [X - w, ey + 0.02, 1],
            [X, ey - H * 0.95 * Math.min(1, open)],
            [X + w, ey + 0.02, 1],
            [X, ey + H * 0.75]
          ],
          true
        )
        pen.shape(al, '#ffffff', { role: 'white', line: 0.9 })
        pen.clip(al, () => pen.blot(ellipse(X + ex.px * 0.1, ey + ex.py * 0.05, pr, pr * 1.2)))
        lash(ey - H * 0.3)
        continue
      }
      const lt = ey - ph + (1 - open) * 2 * ph * 0.8,
        dotPts = ellipse(px, py, pr * e.k * ks, ph * ks).map(([x, y]) => [
          x,
          clamp(y, lt + slant * (x - X) * -s * 0.5, ey + ph * (1.2 - ex.el))
        ])
      pen.blot(dotPts)
      if (!st.negative)
        pen.raw(ellipse(px - 0.025, py - ph * 0.35 + Math.max(0, 1 - open) * 0.06, 0.026, 0.032, 8), '#ffffff', open > 0.6 ? 0.95 : 0)
      if (open < 0.75 || Math.abs(slant) > 0.25)
        faceLine(
          [
            [X - w * 0.85, lt - 0.015 + slant * 0.5 * w * 0.85 * s],
            [X + w * 0.85, lt - 0.015 - slant * 0.5 * w * 0.85 * s]
          ],
          0.95
        )
      if (open < 0.75)
        pen.detail(
          [
            [X - w * 0.6, ey + ph + 0.06],
            [X + w * 0.6, ey + ph + 0.06]
          ],
          skin,
          0.5,
          { role: 'skin' }
        )
      if (fem || look.eyes.lashes)
        for (let i = 0; i < 2; i++)
          faceLine(
            [
              [px + s * pr * (0.6 + i * 0.3), lt + 0.03 + i * 0.05],
              [px + s * pr * (1.5 + i * 0.5), lt - 0.05 + i * 0.06]
            ],
            0.7,
            { taper: [1, 0.1] }
          )
      continue
    }
    const ww = w * (dot ? 1.15 : 1),
      eyePts = ellipse(X, ey, ww, H * big, 32).map(([x, y]) => [x, Math.max(lidTop(x), Math.min(lidBot(x), y))])
    if (manga && (st.fill === 'tone' || lum(skin) > 0.72)) pen.blot(eyePts, '#ffffff', 1, 'white')
    else pen.shape(eyePts, '#ffffff', { role: 'white', shade: 0, line: kind === 'oval' && !look.robot ? 0.22 : 0.8 })
    // Empty eyes are a manga habit. In the other styles a tiny pupil keeps the person alive.
    if (sp === 'blank' && !manga) pen.blot(ellipse(X, ey, w * 0.17, w * 0.19, 12), st.ink, 1, 'raw')
    if (sp !== 'blank')
      pen.clip(eyePts, () => {
        const lim = 1 - 0.45 * Math.min(1, ex.ps),
          gx = X + (ex.px * lim * 0.95 + yaw * 0.1) * w,
          gy = ey + ex.py * lim * H * 0.7
        if (manga) {
          const ir = w * 0.74 * ex.ps ** 0.8,
            ih = H * 0.82 * ex.ps ** 0.8,
            c = look.eyes.color
          pen.blot(ellipse(gx, gy, ir, ih), st.ink, 1, 'raw')
          pen.blot(ellipse(gx, gy + ih * 0.12, ir * 0.82, ih * 0.78), light(c, 0.1), 1, 'iris')
          pen.blot(ellipse(gx, gy - ih * 0.05, ir * 0.48, ih * 0.5), st.ink, 1, 'raw')
          if (ex.ps > 0.5) {
            // Short radial glints in the lower iris, inside the existing lid clip.
            for (const a of [0.94, 1.22, 1.58, 1.81, 2.18]) {
              const point = (r, angle) => [gx + ir * r * Math.cos(angle), gy + ih * r * Math.sin(angle)]
              pen.raw([point(0.54, a), point(0.79, a - 0.09), point(0.79, a + 0.09)], '#ffffff', 0.65)
            }
            pen.raw(ellipse(gx - ir * 0.38, gy - ih * 0.42, ir * 0.34, ih * 0.27), '#ffffff')
            pen.raw(ellipse(gx + ir * 0.35, gy + ih * 0.42, ir * 0.17, ih * 0.14), '#ffffff')
          }
          pen.blot(ellipse(X, lidTop(X) - H * 0.08, w * 1.2, H * 0.26), st.ink, 0.16, 'raw')
        } else if (kind === 'pie') {
          const pr = w * 0.62 * ex.ps ** 0.7,
            ph = H * 0.62 * ex.ps ** 0.7
          pen.blot([[gx, gy], ...ellipse(gx, gy, pr, ph, 24, -20 + 0, 300 - 20)], st.ink, 1, 'raw')
        } else {
          const r = Math.min(w, H) * Math.max(st.fill === 'carve' ? 0.42 : 0.22, 0.8 * Math.min(1.15, ex.ps) ** 0.9),
            c = look.eyes.color
          pen.blot(
            ellipse(gx, gy, r, r * 1.12),
            st.fill === 'cut' || st.fill === 'carve' ? st.ink : dark(c, 0.55),
            1,
            st.fill === 'carve' ? 'ink' : 'iris'
          )
          if (st.fill !== 'cut' && st.fill !== 'carve') {
            pen.blot(ellipse(gx, gy + r * 0.1, r * 0.8, r * 0.86), c, 1, 'iris')
            pen.blot(
              smooth([
                [gx - r * 0.7, gy + r * 0.25],
                [gx, gy + r * 0.92],
                [gx + r * 0.7, gy + r * 0.25],
                [gx, gy + r * 0.55]
              ]),
              light(c, 0.4),
              1,
              'iris'
            )
          }
          pen.blot(ellipse(gx, gy, r * 0.5, r * 0.56), st.ink, 1, 'raw')
          if (!st.negative) {
            if (!st.negative && st.fill !== 'cut' && ex.eo < 1.3)
              pen.blot(ellipse(X, lidTop(X) - H * 0.02, w * 1.25, H * 0.3), st.ink, 0.2, 'raw')
            pen.raw(ellipse(gx - r * 0.34, gy - r * 0.38, r * 0.24, r * 0.24, 10), '#ffffff')
          }
        }
        if (sp === 'sparkle' && !st.negative)
          for (const [a, b, r] of [
            [-0.3, -0.35, 0.3],
            [0.32, 0.3, 0.2]
          ])
            pen.raw(star(gx + a * w, gy + b * H, r * w, 0.35, 4), '#ffffff')
        if (ex.tears >= 1)
          pen.raw(ellipse(X, ey + H * big, w * 1.05, H * 0.42), st.fill === 'tone' || st.fill === 'cut' ? '#ffffff' : '#bfe6ff', 0.85)
      })
    // Upper lash line: thick, it frames the eye.
    const xs = Array.from({ length: 13 }, (_, i) => -Math.cos((manga ? 0.13 + (i / 12) * 0.74 : 0.05 + (i / 12) * 0.9) * Math.PI)),
      upper = xs.map(q => {
        const x = X + q * ww * 1.02
        return [x, Math.max(lidTop(x), ey - H * big * Math.sqrt(Math.max(0, 1 - q * q)))]
      })
    faceLine(smooth(upper, false, 4), manga ? 2.3 : kind === 'oval' ? (fem ? 1.5 : 1.05) : 1.25, { taper: [0.3, 0.5] })
    // The fold of the lid and the shadow of the lashes on the eye: small things that make an eye look alive.
    if (kind === 'oval' && !look.robot) {
      if (!kid && ex.eo > 0.45 && ex.eo < 1.25)
        pen.detail(
          smooth(
            [
              [X - w * 0.8, upper[3][1] - 0.075],
              [X, upper[6][1] - 0.07],
              [X + w * 0.85, upper[9][1] - 0.07]
            ],
            false
          ),
          skin,
          0.5,
          { role: 'skin' }
        )
      pen.detail(
        smooth(
          [-0.5, 0.1, 0.8].map(q => {
            const x = X + q * w * s
            return [x, Math.min(lidBot(x), ey + H * big * Math.sqrt(1 - q * q))]
          }),
          false
        ),
        skin,
        0.6,
        { role: 'skin' }
      )
    }
    if (manga) {
      faceLine(
        smooth(
          [-0.6, 0, 0.6].map(q => {
            const x = X + q * w
            return [x, Math.min(lidBot(x), ey + H * big * Math.sqrt(1 - q * q))]
          }),
          false
        ),
        0.6
      )
      if (ex.eo > 0.5)
        faceLine(
          smooth(
            [
              [X - w * 0.8, upper[3][1] - 0.1],
              [X, upper[6][1] - 0.1],
              [X + w * 0.8, upper[9][1] - 0.1]
            ],
            false
          ),
          0.45
        )
    }
    if (fem || look.eyes.lashes) {
      const p = upper[s > 0 ? 10 : 2]
      for (let i = 0; i < (manga ? 2 : 3); i++)
        faceLine(
          [
            [p[0] + s * i * 0.045, p[1] + i * 0.05],
            [p[0] + s * (0.11 + i * 0.05), p[1] - 0.1 + i * 0.065]
          ],
          0.85,
          { taper: [1, 0.1] }
        )
    }
    if (form === FORMS.hooded || (old && ex.eo < 1.2))
      pen.detail(
        smooth(
          [
            [X - w * 0.9, upper[3][1] - 0.06],
            [X, upper[6][1] - 0.065],
            [X + w * 0.95, upper[9][1] - 0.05]
          ],
          false
        ),
        skin,
        0.6,
        { role: 'skin' }
      )
  }

  // Brows. In the manga way they stay visible.
  if (!geo.noBrows) {
    const bw = { none: 0, thin: 0.032, normal: 0.05, thick: 0.075, bushy: 0.1 }[look.brows.size] ?? 0.05,
      col = look.brows.color
    if (bw)
      for (const s of sides) {
        const e = eyeAt(s),
          base = ey - ry * (dot ? 0.95 : 1) - (dot ? 0.2 : 0.15) - Math.max(0, ex.eo - 1) * ry * 0.7,
          extra = s < 0 ? ex.bl : 0,
          len = rx0 * (dot ? 1.35 : 1.12)
        const inner = [e.x - s * len * e.k * 0.92, base - (ex.bi + extra * 0.8) * 0.3 + 0.02],
          outer = [e.x + s * len * e.k * 1.08, base - (ex.bo + extra) * 0.3 + 0.045],
          m = [lerp(inner[0], outer[0], 0.56), Math.min(inner[1], outer[1]) * 0.55 + (inner[1] + outer[1]) * 0.225 - ex.ba * 0.07]
        const line = smooth([inner, m, outer], false, 8),
          b = band(line, t => bw * (1.08 - 0.72 * t ** 1.6) * Math.min(1, 0.5 + t * 3), [1, 1]).pts
        if (st.line && look.brows.size === 'bushy') pen.shape(b, col, { role: 'hair', shade: 0, line: 0.5 })
        else if (st.fill === 'cut' || st.fill === 'carve' || st.fill === 'tone') pen.blot(b)
        else pen.blot(b, st.negative ? st.ink : dark(col, lum(col) > 0.72 ? 0.32 : 0.12), 1, 'hair')
      }
  }

  // Nose
  if (!geo.noNose) {
    const nx = yaw * 0.47,
      ny = (kid ? 0.3 : manga ? 0.27 : 0.37) + (geo.noseY ?? 0),
      d = yaw < -0.05 ? -1 : 1,
      k = kid ? 0.62 : old ? 1.12 : 0.95,
      form = st.nose === 'button' ? 'pie' : st.nose === 'small' && !['long', 'hooked', 'wide'].includes(look.nose) ? 'small' : look.nose
    const N = {
      button: [
        [-0.07, -0.02],
        [-0.02, 0.06],
        [0.06, 0.04],
        [0.08, -0.03]
      ],
      small: [
        [-0.01, 0],
        [0.05, 0.03],
        [0.01, 0.055]
      ],
      round: [
        [0.0, -0.16],
        [0.1, -0.06],
        [0.12, 0.05],
        [0.04, 0.1],
        [-0.05, 0.06]
      ],
      long: [
        [-0.01, -0.24],
        [0.08, 0.02],
        [0.13, 0.1],
        [0.05, 0.14],
        [-0.05, 0.1]
      ],
      pointed: [
        [0, -0.2],
        [0.17, 0.06],
        [0.13, 0.1, 1],
        [-0.02, 0.09]
      ],
      hooked: [
        [-0.02, -0.26],
        [0.1, -0.14],
        [0.14, 0.05],
        [0.1, 0.14],
        [-0.04, 0.08]
      ],
      wide: [
        [-0.15, 0.02],
        [-0.12, 0.09],
        [0, 0.1],
        [0.12, 0.09],
        [0.15, 0.02]
      ],
      broad: [
        [0, -0.12],
        [0.13, 0],
        [0.14, 0.08],
        [0.02, 0.12],
        [-0.12, 0.08]
      ]
    }[form]
    if (dramatic) inkNose(pen, look, yaw, ny, k)
    else if (form === 'pie') pen.shape(ellipse(nx, ny, 0.1, 0.075), '#1a1512', { shade: 0, line: 0.2 })
    else if (st.separate || st.fill === 'wash') {
      const p = (N ?? []).map(([a, b]) => [nx + a * d * k, ny + b * k])
      pen.detail(smooth(p, false), skin, 1, { role: 'skin' })
    } else if (N && st.lines === 'color' && form !== 'pie') {
      // A nose is a small box: a soft plane of shadow on the far side, and a line only where it turns.
      const P = N.map(([a, b, c]) => [nx + a * d * k, ny + b * k, c]),
        last = P[P.length - 1]
      if (form !== 'small' && st.shade)
        pen.blot(
          smooth(
            [
              [nx + d * 0.01, ny - 0.2 * k],
              ...P.slice(1),
              [last[0], last[1] + 0.035],
              [nx + d * 0.09 * k, ny + 0.16 * k],
              [nx + d * 0.17 * k, ny + 0.06 * k]
            ],
            true
          ),
          dark(skin, 0.3),
          0.45,
          'skin'
        )
      pen.detail(smooth(P, false), skin, form === 'small' ? 0.9 : 1.15, { role: 'skin' })
      pen.detail(
        smooth(
          [
            [nx - d * 0.1 * k, ny + 0.03 * k],
            [nx - d * 0.13 * k, ny + 0.08 * k],
            [nx - d * 0.08 * k, ny + 0.11 * k]
          ],
          false
        ),
        skin,
        0.7,
        { role: 'skin' }
      )
    } else if (N)
      faceLine(
        smooth(
          N.map(([a, b, c]) => [nx + a * d * k, ny + b * k, c]),
          false
        ),
        form === 'small' ? 0.7 : 0.95
      )
  }
  if (!geo.beak) drawMouth(pen, look, ex, yaw, geo, faceLine)

  // Sweat and tears
  const water = st.fill === 'tone' || st.fill === 'cut' || st.fill === 'carve' ? '#ffffff' : '#8fd6ff'
  if (ex.tears >= 1.6)
    for (const s of sides) {
      const e = eyeAt(s),
        y = ey + ry * 0.5
      if (ex.tears >= 2.6)
        pen.shape(
          smooth(
            [
              [e.x - 0.09, y],
              [e.x + s * 0.02 - 0.11, y + 0.4],
              [e.x + s * 0.1 - 0.13, y + 0.95, 1],
              [e.x + s * 0.1 + 0.12, y + 0.95, 1],
              [e.x + s * 0.02 + 0.1, y + 0.4],
              [e.x + 0.09, y]
            ],
            true
          ),
          water,
          { role: 'white', line: 0.6, shade: 0 }
        )
      else pen.shape(drop(e.x + s * 0.1, y + 0.38, 0.1), water, { role: 'white', line: 0.6, shade: 0 })
    }
  else if (ex.tears >= 1 && ex.eye)
    for (const s of sides) {
      const e = eyeAt(s)
      pen.shape(drop(e.x + s * (rx + 0.07), ey + 0.06, 0.062), water, { role: 'white', line: 0.5, shade: 0 })
    }
}

function drawMouth(pen, look, ex, yaw, geo, line) {
  const st = pen.style,
    skin = look.skin,
    kid = look.age === 'child' || look.age === 'baby',
    fem = look.sex === 'female'
  const profile = st.dramatic && inProfile(look, yaw)
  const x = profile ? 0.66 : yaw * (st.dramatic && look.species === 'human' ? 0.41 : 0.37) + ex.mx * 0.3 * (geo.mouth ?? 1),
    y = (geo.mouthY ?? (st.eyes === 'manga' || kid ? 0.62 : 0.67)) + ex.my,
    w = (profile ? 0.19 : 0.34) * ex.w * (kid ? 0.88 : 1) * (geo.mouth ?? 1) * (st.nose === 'small' ? 0.85 : 1) * (1 - 0.1 * Math.abs(yaw)),
    c = -ex.s * (st.dramatic && (look.species === 'human' || geo.inkFur) ? 0.099 : st.eyes === 'manga' && ex.s < 0 ? 0.1 : 0.17),
    o = Math.max(0, ex.o) * 0.42 * (kid ? 0.92 : 1)
  const tilt = ex.mx * 0.12,
    L = [x - w, y + c + tilt],
    R = [x + w, y + c - tilt],
    inside = st.fill === 'tone' || st.fill === 'cut' || st.fill === 'carve' ? '#101014' : '#5c1626',
    tongue = st.fill === 'cut' ? '#d3202a' : st.fill === 'tone' ? '#8a8a8a' : '#ef6a6f'
  const mouth = (pts, { teeth = ex.t, g = ex.g, top } = {}) => {
    pen.shape(pts, inside, { shade: 0, line: 0.85, role: 'mouth' })
    const [x0, y0, x1, y1] = box(pts),
      H = y1 - y0
    pen.clip(pts, () => {
      if (g && H > 0.1) pen.blot(ellipse(x + yaw * 0.05, y1 + H * (g > 1 ? -0.05 : 0.12), (x1 - x0) * 0.34, H * 0.48), tongue, 1, 'mouthIn')
      if (teeth === 1 && H > 0.1 && top) {
        const th = Math.min(0.11, H * 0.3),
          [a, m, b] = top
        pen.blot(
          [
            ...smooth(
              [
                [a[0], a[1] - 0.2, 1],
                [b[0], b[1] - 0.2, 1],
                [b[0], b[1] + th * 0.2, 1],
                [lerp(m[0], b[0], 0.55), lerp(b[1], m[1], 0.72) + th * 0.85],
                [m[0], m[1] + th],
                [lerp(m[0], a[0], 0.55), lerp(a[1], m[1], 0.72) + th * 0.85],
                [a[0], a[1] + th * 0.2, 1]
              ],
              true
            )
          ],
          st.negative ? st.ink : '#ffffff',
          1,
          st.negative ? 'raw' : 'white'
        )
      } else if (teeth === 1 && H > 0.1)
        pen.blot(
          smooth(
            [
              [x0 - 0.05, y0 - 0.1],
              [x1 + 0.05, y0 - 0.1],
              [x1, y0 + H * 0.2],
              [x, y0 + H * (0.22 + 0.1 * Math.max(0, ex.s))],
              [x0, y0 + H * 0.2]
            ].map(p => [...p, 0]),
            true
          ),
          st.negative ? st.ink : '#ffffff',
          1,
          st.negative ? 'raw' : 'white'
        )
    })
  }
  const lips = () => {
    if (look.lips.color && ex.o < 0.9) {
      const f = look.lips.size === 'full' ? 1.35 : 1
      pen.blot(
        smooth(
          [
            [x - w * 0.72, y + c * 0.5],
            [x - w * 0.25, y - 0.045 * f - c * 0.2],
            [x, y - 0.02 - c * 0.3],
            [x + w * 0.25, y - 0.045 * f - c * 0.2],
            [x + w * 0.72, y + c * 0.5],
            [x, y + 0.095 * f - c * 0.35]
          ],
          true
        ),
        look.lips.color,
        1,
        'mark'
      )
    }
  }
  switch (ex.k) {
    case 'open':
    case 'drool': {
      // Smile or cry: the corners go up or down, the middle opens.
      const up = ex.s > 0.25 ? y + c * 0.38 : y - c * 1.2 - o * 0.5,
        low = y - c * 0.5 + o + (ex.s > 0 ? 0.06 : 0)
      const pts =
        ex.s > 0.25
          ? smooth(
              [
                [L[0], L[1], 1],
                [x - w * 0.55, lerp(L[1], up, 0.72)],
                [x, up],
                [x + w * 0.55, lerp(R[1], up, 0.72)],
                [R[0], R[1], 1],
                [x + w * 0.72, lerp(R[1], low, 0.62)],
                [x + w * 0.3, low - 0.01],
                [x - w * 0.3, low - 0.01],
                [x - w * 0.72, lerp(L[1], low, 0.62)]
              ],
              true
            )
          : smooth(
              [
                [x - w * 0.9, y + 0.02 + c * 0.7],
                [x - w * 0.55, up + 0.02],
                [x + w * 0.55, up + 0.02],
                [x + w * 0.9, y + 0.02 + c * 0.7],
                [x + w * 0.66, low],
                [x - w * 0.66, low]
              ],
              true
            )
      if (look.lips.color) pen.shape(pts, look.lips.color, { shade: 0, line: 2.2, role: 'mark' })
      mouth(pts, { top: ex.s > 0.25 ? [L, [x, up], R] : null })
      if (ex.s > 0.7)
        for (const [p, s] of [
          [L, -1],
          [R, 1]
        ])
          line(
            [
              [p[0] + s * -0.02, p[1] - 0.05],
              [p[0] + s * 0.045, p[1] - 0.005],
              [p[0] + s * 0.02, p[1] + 0.05]
            ],
            0.6
          )
      if (ex.k === 'drool') pen.shape(drop(x + w * 0.8, low + 0.1, 0.07), '#a9ddff', { role: 'white', line: 0.5, shade: 0 })
      break
    }
    case 'square': {
      const q = [
        [x - w * 0.85, y - o * 0.42 + 0.03],
        [x, y - o * 0.52],
        [x + w * 0.85, y - o * 0.42 + 0.03],
        [x + w, y + o * 0.5],
        [x + w * 0.5, y + o * 0.72],
        [x - w * 0.5, y + o * 0.72],
        [x - w, y + o * 0.5]
      ]
      mouth(smooth(q, true))
      break
    }
    case 'scream':
      mouth(ellipse(x, y + o * 0.18, w * 0.62, o * 0.7))
      break
    case 'o':
    case 'yawn':
      mouth(ellipse(x, y + (ex.k === 'yawn' ? 0.06 : 0.02), w * 0.62, Math.max(0.05, o * 0.55)), { teeth: 0, g: o > 0.25 ? 1 : 0 })
      break
    case 'grit':
    case 'wavyGrit': {
      const h = Math.max(0.07, o * 0.62),
        n = 9,
        f = ex.k === 'wavyGrit' ? 0.028 : 0,
        Y = q => y + c * (Math.abs(q) ** 1.8 * 2 - 0.9) + (f ? Math.sin(q * 12) * f : 0),
        xs = Array.from({ length: n }, (_, i) => -1 + (2 * i) / (n - 1)),
        k = q => h * (1 - 0.45 * q * q)
      const pts = smooth([...xs.map(q => [x + q * w, Y(q) - k(q)]), ...xs.reverse().map(q => [x + q * w, Y(q) + k(q)])], true, 3)
      pen.shape(pts, '#ffffff', { role: 'white', line: 0.9 })
      pen.clip(pts, () => {
        if (st.dramatic && ex.s > 0) {
          pen.blot(
            [
              [x - w, y - h * 2],
              [x - w * 0.66, y - h * 0.62],
              [x - w * 0.9, y + h * 1.2]
            ],
            pen.ink,
            0.36
          )
          return
        }
        line(
          xs.map(q => [x + q * w * 1.05, Y(q)]),
          0.55,
          { taper: [1, 1] }
        )
        for (const q of [-0.6, -0.3, 0, 0.3, 0.6])
          line(
            [
              [x + q * w, Y(q) - h],
              [x + q * w, Y(q) + h]
            ],
            0.4,
            { taper: [1, 1] }
          )
      })
      break
    }
    case 'wobble':
    case 'wavy': {
      const a = ex.k === 'wavy' ? 0.05 : st.dramatic ? 0.011 : 0.032
      line(
        smooth(
          Array.from({ length: 7 }, (_, i) => {
            const q = -1 + i / 3
            return [x + q * w, y + c * (q * q * 2 - 1) + (i % 2 ? -a : a)]
          }),
          false
        ),
        1.1
      )
      if (ex.g && ex.k === 'wavy')
        pen.shape(
          smooth(
            [
              [x + w * 0.1, y + 0.02],
              [x + w * 0.55, y + 0.02],
              [x + w * 0.6, y + 0.2],
              [x + w * 0.3, y + 0.27],
              [x + w * 0.08, y + 0.18]
            ],
            true
          ),
          '#ef6a6f',
          { line: 0.7, shade: 0, role: 'mouthIn' }
        )
      break
    }
    case 'kiss':
    case 'pucker':
      pen.shape(
        smooth(
          [
            [x - 0.03, y - 0.1],
            [x + 0.07, y - 0.06],
            [x + 0.03, y],
            [x + 0.07, y + 0.06],
            [x - 0.03, y + 0.1],
            [x - 0.06, y]
          ],
          true
        ),
        look.lips.color ?? '#e8747c',
        { line: 0.7, shade: 0, role: 'mark' }
      )
      if (ex.k === 'pucker')
        for (const s of [-1, 1])
          for (const d of [-0.07, 0, 0.07])
            line(
              [
                [x + s * 0.13, y + d],
                [x + s * 0.22, y + d * 1.9]
              ],
              0.5
            )
      break
    case 'chew':
      line(
        smooth(
          [
            [x - w * 0.5, y],
            [x, y + 0.05],
            [x + w * 0.5, y]
          ],
          false
        ),
        1
      )
      for (const s of [-1, 1])
        line(
          smooth(
            [
              [x + s * (w + 0.16), y - 0.14],
              [x + s * (w + 0.24), y],
              [x + s * (w + 0.14), y + 0.12]
            ],
            false
          ),
          0.8
        )
      break
    case 'tongue':
    case 'tongueOut':
    case 'tongueSide':
    case 'tongueTip': {
      const side = ex.k === 'tongueSide' ? 0.5 : ex.k === 'tongueTip' ? 0.45 : 0,
        tw = ex.k === 'tongueTip' ? 0.06 : 0.11,
        tl = ex.k === 'tongueTip' ? 0.08 : ex.k === 'tongueOut' ? 0.3 : 0.2
      if (ex.k === 'tongueOut')
        mouth(
          smooth(
            [
              [x - w * 0.8, y - 0.06],
              [x, y - 0.1],
              [x + w * 0.8, y - 0.06],
              [x + w * 0.5, y + 0.12],
              [x - w * 0.5, y + 0.12]
            ],
            true
          ),
          { teeth: 0, g: 0 }
        )
      else line(smooth([L, [x, y - c * 0.7], R], false), 1.15)
      const tx = x + side * w,
        ty = y - c * 0.45
      pen.shape(
        smooth(
          [
            [tx - tw, ty, 1],
            [tx - tw, ty + tl * 0.7],
            [tx, ty + tl],
            [tx + tw, ty + tl * 0.7],
            [tx + tw, ty, 1]
          ],
          true
        ),
        '#ef6a6f',
        { line: 0.7, shade: 0, role: 'mouthIn' }
      )
      if (tl > 0.1)
        line(
          [
            [tx, ty + 0.03],
            [tx, ty + tl * 0.55]
          ],
          0.45
        )
      break
    }
    default: {
      if (look.lips.color) lips()
      else if (st.shade && st.lines === 'color' && st.eyes !== 'manga' && !geo.mouthY) {
        // Real lips are a little darker than the skin, not a line.
        const f = fem ? 1.3 : 0.9,
          q = mix(skin, '#a8323c', fem ? 0.42 : 0.26),
          t2 = tilt * 0.3
        pen.blot(
          smooth(
            [
              [L[0] + 0.02, L[1]],
              [x - w * 0.3, y - 0.05 * f - c * 0.5 + t2],
              [x, y - 0.028 * f - c * 0.55],
              [x + w * 0.3, y - 0.05 * f - c * 0.5 - t2],
              [R[0] - 0.02, R[1]],
              [x + w * 0.4, y - c * 0.62 - t2],
              [x - w * 0.4, y - c * 0.62 + t2]
            ],
            true
          ),
          dark(q, 0.1),
          1,
          'skin'
        )
        pen.blot(
          smooth(
            [
              [x - w * 0.7, y + c * 0.1 + t2],
              [x - w * 0.4, y - c * 0.62 + t2],
              [x + w * 0.4, y - c * 0.62 - t2],
              [x + w * 0.7, y + c * 0.1 - t2],
              [x + w * 0.35, y + 0.075 * f - c * 0.62],
              [x - w * 0.35, y + 0.075 * f - c * 0.62]
            ],
            true
          ),
          q,
          1,
          'skin'
        )
      }
      line(
        smooth([L, [x - w * 0.4, y - c * 0.62 + tilt * 0.3], [x + w * 0.4, y - c * 0.62 - tilt * 0.3], R], false),
        st.eyes === 'oval' ? 0.95 : st.eyes === 'manga' ? 0.86 : 1.2,
        st.eyes === 'manga' ? { taper: [0.15, 0.25] } : undefined
      )
      if (Math.abs(ex.s) > 0.4 || ex.mx)
        line(
          [
            [R[0] - 0.015, R[1] - 0.045],
            [R[0] + 0.035, R[1] + 0.015]
          ],
          0.7
        )
      if (!look.lips.color && !kid && st.eyes !== 'manga')
        pen.detail(
          [
            [x - w * 0.2, y + 0.13 - c * 0.5],
            [x + w * 0.2, y + 0.13 - c * 0.5]
          ],
          look.skin,
          0.6,
          { role: 'skin' }
        )
    }
  }
}
