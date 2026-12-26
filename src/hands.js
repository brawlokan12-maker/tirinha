// Hands, in body units. The wrist is at 0,0 and the hand points to +x. The thumb is on the -y side, except when the arm hangs.
import { band, smooth, rad, mix, ellipse } from './geom.js'
// A finger has two bones: it bends in the middle and gets thinner to the tip.
const F = (x, y, angle, len, w = 3, curl = 0) => {
  const a = rad(angle),
    b = rad(angle + curl),
    m = [x + Math.cos(a) * len * 0.52, y + Math.sin(a) * len * 0.52]
  return band(smooth([[x, y], m, [m[0] + Math.cos(b) * len * 0.48, m[1] + Math.sin(b) * len * 0.48]], false, 5), t => w * (1.04 - 0.2 * t))
    .pts
}
const palm = (k = 1) =>
  smooth([
    [-3, -5.2],
    [4, -6.2 * k],
    [12, -8.6 * k],
    [17, -7.8 * k],
    [18.5, 0],
    [17, 7.4 * k],
    [11, 8.2 * k],
    [4, 6.4 * k],
    [-3, 5.2]
  ])
// The base of the thumb is a muscle, not a stick.
const thumb = (angle, len, curl, x = 5, y = -4.4) => [F(x, y, angle, len, 3.5, curl)]
const fist = () =>
  smooth([
    [-3, -5.2],
    [4, -6.4],
    [11, -9],
    [17.5, -8.6],
    [20.4, -4.6],
    [21, 0.6],
    [19.6, 6.4],
    [15, 8.8],
    [7, 7.6],
    [-3, 5.2]
  ])
const knuckles = [
  [
    [20.6, -4],
    [14.4, -3.6]
  ],
  [
    [21, 0.3],
    [14.4, 0.4]
  ],
  [
    [20.2, 4.5],
    [14.4, 4.3]
  ]
]
const HANDS = {
  relaxed: () => ({
    p: [
      palm(0.92),
      F(13.5, 5.4, 10, 11, 2.9, -16),
      F(15, 2, 5, 14, 3, -18),
      F(15.2, -1.8, 1, 15, 3, -18),
      F(14, -5.2, -4, 13.6, 3, -16),
      ...thumb(-38, 14.5, 26)
    ],
    l: [
      [
        [17.5, 3.8],
        [23, 3.8]
      ],
      [
        [18, 0.2],
        [25.5, -1]
      ],
      [
        [18, -3.6],
        [25, -5.6]
      ]
    ]
  }),
  open: () => ({
    p: [palm(), F(14, 5.6, 25, 13, 2.8), F(16, 2, 9, 16.4, 3), F(16.4, -2.2, -4, 17.6, 3), F(15, -6, -17, 16, 3), ...thumb(-62, 16, 14)],
    l: [
      [
        [6, -3.6],
        [11.5, -0.4]
      ]
    ]
  }),
  palm: () => ({
    p: [
      smooth([
        [-3, -4.8],
        [7, -6.4],
        [16, -5],
        [18, 2],
        [13, 6.4],
        [5, 6.4],
        [-3, 5]
      ]),
      F(13, 3.6, 12, 14, 2.8, -14),
      F(15, 0.8, 4, 16.4, 2.9, -12),
      F(15, -2.2, -4, 16.8, 2.9, -12),
      ...thumb(-50, 14, 18)
    ],
    l: [
      [
        [16, 2.2],
        [24, 3]
      ],
      [
        [17, -0.8],
        [26, -1.4]
      ]
    ]
  }),
  flat: () => ({
    p: [
      palm(0.94),
      F(14, 5.4, 4, 12, 2.8),
      F(15.5, 1.9, 2, 15.4, 3),
      F(16, -1.9, -1, 16.6, 3),
      F(14.5, -5.4, -4, 15, 3),
      ...thumb(-40, 14, 22)
    ],
    l: [
      [
        [17, 3.7],
        [26, 4]
      ],
      [
        [17, 0],
        [29, 0]
      ],
      [
        [17, -3.7],
        [28, -4.2]
      ]
    ]
  }),
  stop: () => ({
    p: [palm(), F(14, 5.8, 11, 13, 2.9), F(16, 2, 4, 16, 3), F(16.4, -2.1, -2, 17, 3), F(15, -6, -9, 15.6, 3), ...thumb(-58, 14.5, 26)],
    l: [
      [
        [6, -3.4],
        [11.5, 0.4]
      ],
      [
        [13, 3],
        [15, -4]
      ]
    ]
  }),
  fist: () => ({ p: [fist(), F(6, -5.4, 12, 13, 3.2, 40)], l: knuckles }),
  grip: () => ({ p: [fist(), F(6, -5.6, -4, 13.5, 3.2, 38)], l: knuckles }),
  point: () => ({ p: [fist(), F(15, -5.4, -3, 20, 3.1), F(6, -2.6, 14, 12, 3.2, 26)], l: knuckles.slice(1) }),
  thumbUp: () => ({ p: [fist(), F(8, -5, -84, 17, 3.7, -10)], l: knuckles }),
  peace: () => ({ p: [fist(), F(15, -1.4, 7, 20.5, 3.1), F(14, -5.6, -15, 20, 3.1), F(6, 1, 0, 12, 3.2, -26)], l: knuckles.slice(2) }),
  rock: () => ({ p: [fist(), F(14, -6, -9, 20, 3.1), F(14, 6, 12, 16.6, 2.9), F(6, -2, 20, 12, 3.2, 10)], l: knuckles.slice(1, 2) }),
  ok: () => ({
    p: [
      palm(0.9),
      F(14, 5.6, 24, 13, 2.8),
      F(15.5, 2, 10, 16, 3),
      F(15.5, -2, -4, 17, 3),
      F(14, -5.4, -44, 11, 3, -46),
      F(4, -4.6, -62, 15, 3.4, 42)
    ],
    l: []
  }),
  claw: () => ({
    p: [
      palm(),
      F(13.5, 6, 38, 13, 2.9, -46),
      F(15.6, 2.2, 16, 16, 3, -44),
      F(16, -2.2, -5, 17, 3, 40),
      F(14.4, -6, -28, 15.6, 3, 48),
      ...thumb(-78, 15, 44)
    ],
    l: []
  })
}
export const HAND_NAMES = [...Object.keys(HANDS), 'none']
export function drawHand(pen, name, color, { glove, robot } = {}) {
  if (pen.style.dramatic && !glove && name !== 'none') return articulatedHand(pen, name, color)
  const h = (HANDS[name] ?? HANDS.relaxed)(),
    c = glove ? '#ffffff' : color
  pen.group(
    h.p.map(pts => ({ pts })),
    { color: c, role: glove ? 'white' : 'skin', shade: 0, line: 0.8 }
  )
  for (const l of h.l) pen.detail(l, c, 0.6, { role: glove ? 'white' : 'skin', taper: [0.2, 1] })
  if (glove && !robot) {
    for (const y of [-3, 0, 3])
      pen.stroke(
        [
          [5, y],
          [11, y * 1.1]
        ],
        0.55
      )
    pen.shape(
      band(
        [
          [-1, -7.5],
          [-1, 7.5]
        ],
        () => 4
      ).pts,
      c,
      { role: 'white', shade: 0, line: 0.85 }
    )
  }
}

// The fist seen along the forearm. The thumb wraps underneath the first two fingers.
export function drawKnuckles(pen, color) {
  const fist = smooth([
    [-14, -5],
    [-10, -12],
    [1, -13],
    [11, -10],
    [14, -4],
    [12, 6],
    [6, 11],
    [-9, 10],
    [-14, 5]
  ])
  pen.shape(fist, color, { role: 'skin', line: 1.5, shade: 1.25 })
  pen.shape(
    smooth([
      [-13, -2],
      [-9, 2],
      [3, 5],
      [6, 9],
      [2, 12],
      [-8, 11],
      [-14, 7]
    ]),
    color,
    { role: 'skin', line: 0.85 }
  )
  for (let i = 3; i >= 0; i--) {
    const x = -10 + i * 6.6,
      y = [-11, -12, -10, -8][i]
    const p = smooth([
      [x - 3.2, y + 1],
      [x, y - 0.6],
      [x + 3.2, y + 1],
      [x + 3.4, 0],
      [x + 2.1, 3.7],
      [x - 2, 4],
      [x - 3.6, 2]
    ])
    pen.shape(p, color, { role: 'skin', line: 0.66, shade: 1.65 })
    pen.blot(
      [
        [x - 2, y + 1],
        [x + 1, y + 0.55],
        [x + 2, y + 2],
        [x - 2, y + 3]
      ],
      '#fff0c3',
      0.59
    )
    pen.detail(
      [
        [x - 2, y + 8],
        [x + 1, y + 7]
      ],
      color,
      0.62,
      { role: 'skin' }
    )
  }
}

// Angles at the knuckle, middle joint and fingertip in the plane of the palm.
const spreads = {
  open: [
    [-19, -17, -13],
    [-5, -3, 0],
    [12, 14, 16],
    [30, 36, 39]
  ],
  stop: [
    [-11, -10, -9],
    [-3, -2, 0],
    [6, 7, 9],
    [16, 19, 22]
  ],
  flat: [
    [-3, -4, -6],
    [0, -2, -5],
    [2, 1, -2],
    [5, 4, 0]
  ],
  relaxed: [
    [-6, -23, -46],
    [-1, -18, -44],
    [5, -17, -48],
    [11, -12, -47]
  ],
  palm: [
    [-7, -12, -33],
    [-1, -7, -24],
    [4, 1, -18],
    [11, 7, -13]
  ],
  claw: [
    [-35, 4, 67],
    [-12, 17, 70],
    [14, -10, -72],
    [42, 8, -49]
  ]
}

function articulatedHand(pen, name, c) {
  const spread = spreads[name]
  const mono = pen.style.fill === 'tone'
  const shadow = mono ? '#bababc' : mix(c, '#56203e', 0.43)
  const highlight = mono ? '#ffffff' : mix(c, '#ffe1ad', 0.55)
  const stroke = (points, width = 0.38) => pen.stroke(smooth(points, false, 4), width, { taper: [0.15, 0.55] })
  const draw = (p, line = 0.66) => pen.shape(p, c, { role: 'skin', shade: 0, line })
  const heel = smooth([
    [-3, -5.4],
    [3, -5.8],
    [9, -8.5],
    [16, -8.8],
    [19, -4],
    [17, 6.6],
    [12, 9.2],
    [4, 7],
    [-3, 5.1]
  ])
  draw(heel)
  if (pen.style.shade)
    pen.blot(
      [
        [-3, 4.6],
        [4, 3.5],
        [12, 6],
        [15, 4],
        [16, 7],
        [12, 9],
        [6, 7.4]
      ],
      shadow
    )
  const nearPalm = name === 'palm'
  const finger = (i, angles) => {
    const x = [15.2, 16.4, 15.2, 13.3][i],
      y = [-6.35, -2.1, 2.1, 6][i]
    const w = [2.47, 2.48, 2.24, 2.04][i],
      length = [15.8, 17.4, 16, 12.4][i]
    const points = [
      [x - 1.9, y],
      [x, y]
    ]
    for (const [j, angle] of angles.entries()) {
      const a = rad(angle),
        d = length * [0.46, 0.31, 0.23][j],
        [u, v] = points.at(-1)
      points.push([u + d * Math.cos(a), v + d * Math.sin(a)])
    }
    const path = smooth(points, false, 4)
    const contour = band(path, t => w * (1 - 0.21 * t + 0.048 * Math.sin(t * 5 * Math.PI)), [0.35, 0.81]).pts
    draw(contour, 0.49)
    if (pen.style.shade) {
      const edge = path.map(([u, v], j) => [u, v + w * (0.62 - (0.16 * j) / path.length)])
      pen.clip(contour, () => pen.blot(band(edge, t => w * 0.4 * (1 - t * 0.36)).pts, shadow))
    }
    const [u, v] = points[2]
    stroke(
      [
        [u - 0.3, v - w * 0.65],
        [u + 0.32, v],
        [u + 0.08, v + w * 0.43]
      ],
      0.25
    )
    if (!nearPalm) pen.blot(ellipse(points[3][0] + 0.8, points[3][1] - 0.39, 1.48, 0.85, 9), highlight, 0.85)
  }
  if (name === 'ok') {
    for (let i = 3; i > 0; i--) finger(i, [[0], [-8, -5, -1], [10, 12, 15], [32, 37, 38]][i])
    draw(
      smooth([
        [2, -4],
        [4, -11],
        [9, -16],
        [15, -18],
        [18, -16],
        [16, -13],
        [11, -13],
        [8, -9],
        [10, -5],
        [8, 1]
      ])
    )
    draw(
      smooth([
        [11, -6],
        [15, -9],
        [15, -14],
        [13, -16],
        [16, -18],
        [20, -16],
        [21, -10],
        [18, -4],
        [14, -2]
      ])
    )
    pen.blot(
      [
        [2, -4],
        [9, -6],
        [13, -5],
        [17, -3],
        [13, 5],
        [4, 5]
      ],
      mono ? '#ffffff' : c
    )
    stroke([
      [4, -7],
      [9, -4],
      [10, 1],
      [8, 4]
    ])
    stroke([
      [16, -13],
      [18, -13],
      [20, -14]
    ])
  } else if (spread) {
    for (let i = 3; i >= 0; i--) finger(i, spread[i])
    pen.blot(
      smooth([
        [2, -4],
        [11, -8],
        [17.5, -7.3],
        [15, -4.3],
        [18.7, -2],
        [16, 1],
        [16.4, 3],
        [13.5, 4.2],
        [14.6, 6.6],
        [7, 5.2]
      ]),
      mono ? '#ffffff' : c
    )
    stroke(
      [
        [15.7, -4.1],
        [13.4, -3.9],
        [11.4, -2.5]
      ],
      0.33
    )
    stroke(
      [
        [14.3, 4.6],
        [11.9, 4.2],
        [10.7, 4.6]
      ],
      0.29
    )
    const open = ['stop', 'open', 'claw'].includes(name)
    const thumb = smooth([
      [0, -4.4],
      [3, -8.2],
      [open ? 6 : 10, open ? -15 : -11],
      [open ? 10 : 17, open ? -19 : -12.5],
      [open ? 12 : 19, open ? -17 : -10.4],
      [open ? 9 : 13, open ? -10.1 : -7.9],
      [12, -4.6],
      [9, -0.7]
    ])
    draw(thumb, 0.52)
    pen.blot(
      [
        [0, -3.6],
        [6, -6.7],
        [10, -3.8],
        [8.7, 0.1],
        [3.3, 0.8]
      ],
      mono ? '#ffffff' : c
    )
    stroke(
      [
        [2.3, -7.3],
        [7, -3.8],
        [8.8, 0.7],
        [7.2, 4.1]
      ],
      0.42
    )
    stroke(
      [
        [13.3, -0.5],
        [12.2, 2.7],
        [12.9, 6.2]
      ],
      0.31
    )
    if (pen.style.shade)
      pen.blot(
        [
          [3, -7],
          [5, -8.7],
          [8.2, -5.2],
          [8.3, -2.4]
        ],
        highlight,
        0.76
      )
  } else {
    const extended =
      {
        point: [[-4, -2, 1]],
        peace: [
          [-23, -19, -18],
          [6, 10, 14]
        ],
        rock: [[-9, -5, -7]]
      }[name] ?? []
    for (let i = 3; i >= 0; i--) {
      if (i < extended.length) {
        finger(i, extended[i])
        continue
      }
      if (name === 'rock' && i === 3) {
        finger(i, [19, 20, 22])
        continue
      }
      const y = -6.2 + i * 4.18,
        x = [21.5, 22, 20.8, 18.3][i] + (name === 'grip' ? 2.5 : 0)
      draw(
        smooth([
          [x - 9, y - 1.7],
          [x - 3, y - 2.5],
          [x, y - 1.8],
          [x + 0.2, y + 1.2],
          [x - 2, y + 2.3],
          [x - 9, y + 2],
          [x - 10, y]
        ]),
        0.56
      )
      if (pen.style.shade)
        pen.blot(
          [
            [x - 10, y],
            [x - 5, y + 0.4],
            [x - 1, y + 1.8],
            [x - 8, y + 2.1]
          ],
          shadow
        )
      stroke(
        [
          [x - 3, y - 1.7],
          [x - 3.9, y - 0.2],
          [x - 3.3, y + 1.1]
        ],
        0.31
      )
    }
    const up = name === 'thumbUp'
    const thumb =
      name === 'grip'
        ? [
            [1, -4],
            [4, -9],
            [12, -11],
            [19, -10],
            [21, -7],
            [18, -6],
            [11, -6],
            [8, 0]
          ]
        : up
          ? [
              [0, -4],
              [4, -9],
              [6, -14],
              [7, -22],
              [10, -22],
              [12, -18],
              [11, -10],
              [15, -7],
              [10, -1],
              [6, 1]
            ]
          : [
              [1, -4],
              [4, -7],
              [11, -8.1],
              [15, -5.2],
              [16.2, -1],
              [13.9, 1],
              [11, -1.4],
              [9.2, -3],
              [7, 0]
            ]
    draw(smooth(thumb), 0.65)
    pen.blot(
      [
        [0, -4.6],
        [4, -6.4],
        [9, -3.5],
        [7.4, 1.2],
        [2, 3]
      ],
      mono ? '#ffffff' : c
    )
    stroke(
      [
        [3, 3],
        [6, 0.8],
        [9, -3]
      ],
      0.4
    )
    if (!up) pen.blot(ellipse(name === 'grip' ? 18 : 13.8, name === 'grip' ? -8 : -2.2, 1.34, 1.81, 10), highlight)
  }
}
