// Symbols around the head (manpu), energy lines, weather, and sound words.
import { smooth, ellipse, star, heart, drop, rad, scallop } from './geom.js'

/** Symbols in head units, around a head at 0,0 with radius 1. */
export function drawSymbols(pen, ex, kinds) {
  const P = (p, c, o = {}) => pen.shape(p, c, { role: 'mark', shade: 0, line: 0.8, ...o }),
    s = (p, w = 1, c) => pen.stroke(p, w, c ? { color: c, role: 'mark' } : {})
  const water = '#8fd6ff',
    W = (p, l = 0.8) => pen.shape(p, water, { role: 'white', shade: 0, line: l })
  if (ex.sweat >= 0.7) W(drop(-0.98, -0.42, 0.15))
  if (ex.sweat >= 1.7) {
    W(drop(-1.2, -0.02, 0.11))
    W(drop(1.12, -0.5, 0.13))
  }
  if (ex.sweat >= 2.7) W(drop(1.24, 0, 0.1))
  for (const k of kinds)
    switch (k) {
      case 'hearts':
        for (const [x, y, r] of [
          [-1.15, -0.95, 0.2],
          [1.2, -1.05, 0.27],
          [0.86, -1.6, 0.16],
          [-0.72, -1.55, 0.14]
        ])
          P(heart(x, y, r), '#ff4d6d')
        break
      case 'heart':
        P(heart(1.15, -0.7, 0.24), '#ff4d6d')
        break
      case 'brokenHeart':
        P(heart(1.2, -1.05, 0.32), '#ff4d6d')
        s(
          [
            [1.2, -1.3],
            [1.1, -1.12],
            [1.27, -1.0],
            [1.17, -0.78]
          ].map(p => [...p, 1]),
          1.2
        )
        break
      case 'vein':
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1]
        ])
          s(
            smooth(
              [
                [0.82 + a * 0.06, -0.98 + b * 0.24],
                [0.82 + a * 0.07, -0.98 + b * 0.07],
                [0.82 + a * 0.24, -0.98 + b * 0.06]
              ],
              false
            ),
            1.7,
            '#e02b2b'
          )
        for (const x of [-1.2, 1.3])
          W(
            smooth([
              [x - 0.12, -0.55],
              [x - 0.16, -0.75],
              [x, -0.85],
              [x + 0.16, -0.75],
              [x + 0.14, -0.55],
              [x, -0.5]
            ]),
            0.6
          )
        break
      case 'scribble':
        s(
          smooth(
            Array.from({ length: 26 }, (_, i) => [Math.cos(i * 1.1) * (0.2 + (i % 5) * 0.05), -1.65 + Math.sin(i * 1.35) * 0.17]),
            false,
            5
          ),
          0.9
        )
        break
      case 'shiver':
        for (const q of [-1, 1])
          for (const d of [0, 0.16])
            s(
              smooth(
                [-0.5, -0.25, 0, 0.25, 0.5].map((y, i) => [q * (1.24 + d + (i % 2) * 0.08), y]),
                false
              ),
              0.8
            )
        break
      case 'gloom':
        for (let i = 0; i < 7; i++)
          s(
            [
              [-0.62 + i * 0.2, -1.05 + Math.abs(i - 3) * 0.05],
              [-0.62 + i * 0.2, -0.5 - (i % 2) * 0.14]
            ],
            0.7,
            '#5a5fa8'
          )
        break
      case 'burst':
        for (let i = 0; i < 9; i++) {
          const a = rad(200 + i * 17.5)
          s(
            [
              [Math.cos(a) * 1.42, Math.sin(a) * 1.42 - 0.05],
              [Math.cos(a) * (1.72 + (i % 2) * 0.16), Math.sin(a) * (1.72 + (i % 2) * 0.16) - 0.05]
            ],
            1.6
          )
        }
        break
      case 'dots':
        for (const i of [0, 1, 2]) pen.blot(ellipse(0.62 + i * 0.2, -1.42, 0.065, 0.065, 12))
        break
      case 'swirl':
        s(
          Array.from({ length: 34 }, (_, i) => {
            const r = (i / 34) * 0.24
            return [1.1 + Math.cos(i * 0.5) * r, -1.05 + Math.sin(i * 0.5) * r]
          }),
          1,
          '#6d9a4a'
        )
        break
      case 'question':
      case 'exclaim': {
        const X = 1.12,
          Y = -1.2
        if (k === 'question')
          s(
            smooth(
              [
                [X - 0.2, Y - 0.16],
                [X - 0.06, Y - 0.36],
                [X + 0.16, Y - 0.24],
                [X + 0.1, Y - 0.02],
                [X, Y + 0.14]
              ],
              false
            ),
            2,
            '#3f7fcb'
          )
        else
          P(
            [
              [X - 0.1, Y - 0.4],
              [X + 0.1, Y - 0.4],
              [X + 0.05, Y + 0.1],
              [X - 0.05, Y + 0.1]
            ],
            '#e2453c'
          )
        P(ellipse(X, Y + 0.3, 0.068, 0.068, 12), k === 'question' ? '#3f7fcb' : '#e2453c', { line: 0.5 })
        break
      }
      case 'idea': {
        const Y = -1.85
        P(
          smooth([
            [-0.17, Y + 0.24],
            [-0.33, Y - 0.06],
            [0, Y - 0.38],
            [0.33, Y - 0.06],
            [0.17, Y + 0.24]
          ]),
          '#ffe14d'
        )
        P(
          [
            [-0.13, Y + 0.24],
            [0.13, Y + 0.24],
            [0.1, Y + 0.42],
            [-0.1, Y + 0.42]
          ],
          '#aeb8c4'
        )
        for (const a of [-150, -120, -60, -30, 0, 180])
          s(
            [
              [Math.cos(rad(a)) * 0.48, Y - 0.05 + Math.sin(rad(a)) * 0.48],
              [Math.cos(rad(a)) * 0.66, Y - 0.05 + Math.sin(rad(a)) * 0.66]
            ],
            1.1
          )
        break
      }
      case 'zzz':
        for (const [x, y, r] of [
          [0.9, -1.0, 0.13],
          [1.2, -1.35, 0.18],
          [1.6, -1.75, 0.25]
        ])
          P(
            [
              [x - r, y - r],
              [x + r, y - r],
              [x + r, y - r * 0.5],
              [x - r * 0.2, y + r * 0.5],
              [x + r, y + r * 0.5],
              [x + r, y + r],
              [x - r, y + r],
              [x - r, y + r * 0.5],
              [x + r * 0.2, y - r * 0.5],
              [x - r, y - r * 0.5]
            ],
            '#5aa0ea',
            { line: 0.45 }
          )
        break
      case 'stars':
        for (let i = 0; i < 5; i++) {
          const a = rad(i * 72 + 20)
          P(star(Math.cos(a) * 1.05, -1.32 + Math.sin(a) * 0.27, 0.16), '#ffd23f')
        }
        s([...ellipse(0, -1.32, 1.05, 0.27, 30)], 0.5)
        break
      case 'notes':
        for (const [x, y, r] of [
          [1.2, -0.9, 1],
          [-1.25, -1.15, 0.85],
          [1.62, -1.4, 0.75]
        ]) {
          pen.blot(ellipse(x, y, 0.11 * r, 0.08 * r, 14))
          s(
            [
              [x + 0.1 * r, y],
              [x + 0.1 * r, y - 0.46 * r]
            ],
            1.1
          )
          s(
            [
              [x + 0.1 * r, y - 0.46 * r],
              [x + 0.28 * r, y - 0.3 * r]
            ],
            1.6
          )
        }
        break
      case 'sparkles':
        for (const [x, y, r] of [
          [1.2, -0.9, 0.26],
          [-1.2, -0.6, 0.2],
          [0.9, -1.45, 0.16],
          [-1.0, -1.3, 0.14]
        ])
          P(star(x, y, r, 0.3, 4), '#ffe14d', { line: 0.6 })
        break
      case 'flowers':
        for (const [x, y, r] of [
          [1.25, -0.95, 0.1],
          [-1.25, -0.8, 0.085],
          [0.95, -1.55, 0.075]
        ]) {
          for (let i = 0; i < 5; i++)
            P(ellipse(x + Math.cos(i * 1.257) * r * 1.5, y + Math.sin(i * 1.257) * r * 1.5, r, r, 12), '#ff9ebd', { line: 0.5 })
          P(ellipse(x, y, r, r, 12), '#ffd23f', { line: 0.4 })
        }
        break
      case 'steam':
        for (const q of [-1, 1]) W(scallop(ellipse(q * 1.35, -0.35, 0.2, 0.15), 7, 0.06), 0.6)
        break
      case 'halo':
        s([...ellipse(0, -1.5, 0.5, 0.14, 30), [0.5, -1.5]], 2, '#ffd23f')
        break
    }
}
export const SYMBOLS = [
  'hearts',
  'heart',
  'brokenHeart',
  'vein',
  'scribble',
  'shiver',
  'gloom',
  'burst',
  'dots',
  'swirl',
  'question',
  'exclaim',
  'idea',
  'zzz',
  'stars',
  'notes',
  'sparkles',
  'flowers',
  'steam',
  'halo'
]

export const EFFECTS = ['focus', 'speed', 'impact', 'rays', 'rain', 'snowfall', 'sparkle', 'confetti', 'hearts', 'gloom', 'dust', 'dark']
/** Energy behind (or, for weather, in front of) the people. Sizes are in page pixels. */
export function drawEffect(pen, kind, { w, h, cx, cy, rx, ry, ink, front, busy = [] }, rand) {
  const st = pen.style,
    raw = (p, c, o) => pen.raw(p, c, o)
  if (kind === 'focus' && !front) {
    const n = Math.round((w + h) / 9),
      R = Math.hypot(w, h)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + rand() * 0.05,
        k = 1 + rand() * 0.5,
        x = cx + Math.cos(a) * rx * k,
        y = cy + Math.sin(a) * ry * k,
        d = 0.004 + rand() * 0.011
      raw(
        [
          [x, y],
          [cx + Math.cos(a - d) * R, cy + Math.sin(a - d) * R],
          [cx + Math.cos(a + d) * R, cy + Math.sin(a + d) * R]
        ],
        ink
      )
    }
  }
  if (kind === 'speed' && !front)
    for (let i = 0; i < h / 7; i++) {
      const y = rand() * h,
        x = rand() * w * 0.7,
        l = w * (0.3 + rand() * 0.7),
        t = 0.6 + rand() * 1.8
      raw(
        [
          [x, y],
          [x + l * 0.2, y - t],
          [x + l, y],
          [x + l * 0.2, y + t]
        ],
        ink,
        0.8
      )
    }
  if (kind === 'impact' && !front) {
    const n = 18,
      p = Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / n) * 3.1416,
          r = i % 2 ? 1.02 : 1.5 + rand() * 0.55
        return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]
      })
    pen.shape(p, '#ffd23f', { role: 'mark', shade: 0, line: 1.2 })
    pen.shape(
      p.map(([x, y]) => [cx + (x - cx) * 0.84, cy + (y - cy) * 0.84]),
      '#ffffff',
      { role: 'white', shade: 0, line: 0 }
    )
  }
  if (kind === 'rays' && !front) {
    const R = Math.hypot(w, h),
      c = st.fill === 'tone' || st.fill === 'cut' ? ink : '#ffffff'
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        d = 0.1
      raw(
        [
          [cx, cy],
          [cx + Math.cos(a - d) * R, cy + Math.sin(a - d) * R],
          [cx + Math.cos(a + d) * R, cy + Math.sin(a + d) * R]
        ],
        c,
        st.fill === 'cut' ? 0.9 : 0.32
      )
    }
  }
  if (kind === 'gloom' && !front)
    for (let i = 0; i < w / 9; i++) {
      const x = i * 9 + rand() * 5,
        l = h * (0.15 + rand() * 0.4)
      raw(
        [
          [x - 1.3, 0],
          [x + 1.3, 0],
          [x, l]
        ],
        st.fill === 'tone' || st.fill === 'cut' ? ink : '#4c4a86',
        0.6
      )
    }
  if (kind === 'dark' && front)
    raw(
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h]
      ],
      '#141a44',
      st.fill === 'tone' || st.fill === 'cut' ? 0 : 0.3
    )
  if (kind === 'dust' && front)
    for (const s of [-1, 1])
      for (const [a, r] of [
        [1.1, 20],
        [1.4, 14],
        [0.85, 12]
      ])
        pen.shape(scallop(ellipse(cx + s * rx * a, h * 0.93, r * 1.4, r), 7, 4), '#f0e6d2', { role: 'white', shade: 0, line: 0.7 })
  if (!front) return
  if (kind === 'rain')
    for (let i = 0; i < (w * h) / 1500; i++) {
      const x = rand() * w * 1.1,
        y = rand() * h,
        l = 16 + rand() * 18
      raw(
        [
          [x, y],
          [x + 1.6, y],
          [x - l * 0.3, y + l]
        ],
        st.fill === 'tone' || st.fill === 'cut' || st.fill === 'carve' ? ink : '#d6efff',
        0.8
      )
    }
  if (kind === 'snowfall')
    for (let i = 0; i < (w * h) / 3400; i++) {
      const r = 1.6 + rand() * 3.4
      pen.shape(ellipse(rand() * w, rand() * h, r, r, 10), '#ffffff', { role: 'white', shade: 0, line: 0.3 })
    }
  if (kind === 'sparkle')
    for (let i = 0; i < 9; i++)
      pen.shape(star(rand() * w, rand() * h * 0.75, 6 + rand() * 11, 0.28, 4), '#ffe66b', { role: 'mark', shade: 0, line: 0.5 })
  if (kind === 'confetti')
    for (let i = 0; i < (w * h) / 4200; i++) {
      const x = rand() * w,
        y = rand() * h,
        a = rand() * 3
      raw(
        [
          [x, y],
          [x + Math.cos(a) * 9, y + Math.sin(a) * 9],
          [x + Math.cos(a) * 9 - Math.sin(a) * 4, y + Math.sin(a) * 9 + Math.cos(a) * 4],
          [x - Math.sin(a) * 4, y + Math.cos(a) * 4]
        ],
        st.color(['#ff5a5f', '#ffd23f', '#4aa3df', '#5fc77a', '#c77dff'][i % 5], 'mark')
      )
    }
  if (kind === 'hearts')
    for (let i = 0; i < 14; i++) {
      const x = rand() * w,
        y = rand() * h * 0.8,
        r = 6 + rand() * 10
      if (busy.some(q => Math.abs(q[0] - x) < q[2] + r && y > q[1] - r)) continue
      pen.shape(heart(x, y, r), '#ff6b8a', { role: 'mark', shade: 0, line: 0.5 })
    }
}
