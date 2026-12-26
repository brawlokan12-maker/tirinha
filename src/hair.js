// Hair, beards, glasses and hats, in head units. Every hair has a part behind the head and a part in front.
import { smooth, ellipse, band, lerp, rad, scallop, star, heart, round, dark, light, lum } from './geom.js'

import { hairLight } from './ink.js'
const deg = r => (r * 180) / Math.PI
// The hair on the skull: an arc outside, and the hairline inside, given from right to left.
function cap(y, { up = 0.1, wide = 0.07, l = 0.15, r = l, line, cx = 0, top = [] }) {
  const RX = 1 * (0.93 + wide),
    RY = 1 + up,
    a0 = 180 - deg(Math.asin(Math.min(0.95, l / RY))),
    a1 = 360 + deg(Math.asin(Math.min(0.95, r / RY))),
    n = 12,
    X = cx - y * 0.06
  const out = Array.from({ length: n + 1 }, (_, i) => {
    const a = rad(lerp(a0, a1, i / n))
    return [X + Math.cos(a) * RX, Math.sin(a) * RY - 0.02]
  })
  for (const [i, dx, dy] of top) {
    out[i][0] += dx
    out[i][1] += dy
  }
  out[0][2] = out[n][2] = 1
  return smooth(
    [
      ...out,
      ...line.map(([a, b, c]) => [
        a * (a * y > 0 && Math.abs(a) > 0.7 ? 1 - 0.16 * Math.abs(y) : 1) +
          y * (Math.abs(a) > 0.82 ? 0.06 : 0.3) * (b < 0.1 || Math.abs(a) < 0.8 ? 1 : 0.3),
        b,
        c
      ])
    ],
    true,
    5
  )
}
const S = (...p) => smooth(p, true, 6)
const shiftX = (p, d) => p.map(([x, y, c]) => [x + d, y, c])
const LINE = {
  high: [
    [0.86, -0.2, 1],
    [0.72, -0.5],
    [0.3, -0.66],
    [-0.3, -0.66],
    [-0.72, -0.5],
    [-0.86, -0.2, 1]
  ],
  side: [
    [0.88, 0.0, 1],
    [0.8, -0.34],
    [0.66, -0.36, 1],
    [0.5, -0.52],
    [0.22, -0.46, 1],
    [0.02, -0.62],
    [-0.24, -0.62, 1],
    [-0.36, -0.76],
    [-0.62, -0.54],
    [-0.8, -0.4],
    [-0.88, 0.02, 1]
  ],
  fringe: [
    [0.88, 0.0, 1],
    [0.8, -0.26],
    [0.66, -0.16, 1],
    [0.5, -0.34],
    [0.28, -0.16, 1],
    [0.12, -0.36],
    [-0.12, -0.18, 1],
    [-0.3, -0.38],
    [-0.5, -0.16, 1],
    [-0.66, -0.34],
    [-0.76, -0.22],
    [-0.88, 0.0, 1]
  ],
  sweep: [
    [0.88, 0.02, 1],
    [0.72, -0.28],
    [0.2, -0.34],
    [-0.42, -0.7, 1],
    [-0.72, -0.4],
    [-0.88, 0.02, 1]
  ],
  middle: [
    [0.86, 0.1, 1],
    [0.68, -0.32],
    [0.0, -0.8, 1],
    [-0.68, -0.32],
    [-0.86, 0.1, 1]
  ]
}
const lock = (x0, y0, x1, y1, w, bend = 0.15) => {
  const dx = x1 - x0,
    dy = y1 - y0
  return band(
    smooth(
      [
        [x0, y0],
        [x0 + dx * 0.33 - dy * bend, y0 + dy * 0.33 + dx * bend],
        [x0 + dx * 0.7 + dy * bend * 0.6, y0 + dy * 0.7 - dx * bend * 0.6],
        [x1, y1]
      ],
      false,
      5
    ),
    t => w * (1 - t ** 2.2) + 0.004,
    [1, 0]
  ).pts
}
const plait = (x, y, x1, y1, r, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    return ellipse(lerp(x, x1, t) + (i % 2 ? r * 0.22 : -r * 0.22), lerp(y, y1, t), r * (1.05 - t * 0.35), r * (1 - t * 0.3), 14)
  })
const curtain = (len, w, wave = 0, out = 0) => {
  const L = [],
    R = []
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      k = Math.sin(i * 1.9) * wave
    L.push([-(w + out * t) - k, lerp(-0.25, len, t)])
    R.push([w + out * t + k, lerp(-0.25, len, t)])
  }
  return smooth([[0, -1.1], ...R, [0.45, len + 0.1], [0, len + 0.02], [-0.45, len + 0.1], ...L.reverse()], true, 5)
}

const H = {
  bald: () => ({}),
  buzz: y => ({ front: [cap(y, { up: 0.015, wide: 0.0, l: -0.02, line: LINE.high })], thin: true }),
  short: y => ({
    front: [
      cap(y, {
        up: 0.12,
        l: 0.16,
        line: LINE.side,
        top: [
          [3, -0.02, -0.03],
          [4, 0.02, 0.02],
          [5, 0, -0.07],
          [6, 0.03, 0.0],
          [7, 0.03, -0.08],
          [8, 0.05, -0.01],
          [9, 0.04, -0.05]
        ]
      })
    ],
    strands: [
      [
        [-0.28, -0.72],
        [0.1, -0.92],
        [0.5, -0.88]
      ],
      [
        [0.2, -0.52],
        [0.5, -0.62],
        [0.76, -0.52]
      ]
    ]
  }),
  sidePart: y => ({
    front: [
      cap(y, {
        up: 0.17,
        l: 0.1,
        line: [
          [0.89, -0.02, 1],
          [0.8, -0.34],
          [0.3, -0.42],
          [-0.12, -0.55],
          [-0.42, -0.82, 1],
          [-0.72, -0.44],
          [-0.89, 0.02, 1]
        ],
        top: [
          [4, 0, 0.04],
          [6, 0.02, -0.05],
          [8, 0.04, -0.04]
        ]
      })
    ],
    strands: [
      [
        [-0.4, -0.82],
        [0.05, -0.98],
        [0.55, -0.86]
      ],
      [
        [-0.3, -0.74],
        [0.2, -0.72],
        [0.66, -0.6]
      ]
    ]
  }),
  quiff: y => ({
    front: [
      cap(y, { up: 0.1, l: 0.06, line: LINE.high }),
      shiftX(
        S(
          [-0.72, -0.46],
          [-0.84, -0.92],
          [-0.5, -1.26],
          [0, -1.38],
          [0.46, -1.32],
          [0.94, -1.4, 1],
          [0.84, -1.12],
          [1.04, -0.98, 1],
          [0.8, -0.82],
          [0.52, -0.66],
          [0.24, -0.72, 1],
          [-0.02, -0.58],
          [-0.34, -0.68, 1],
          [-0.56, -0.5]
        ),
        y * 0.22
      )
    ],
    strands: [
      [
        [-0.45, -0.7],
        [-0.32, -1.05],
        [0.2, -1.22]
      ],
      [
        [-0.05, -0.66],
        [0.1, -0.95],
        [0.55, -1.08]
      ]
    ].map(p => shiftX(p, y * 0.22))
  }),
  pompadour: y => ({
    front: [
      cap(y, { up: 0.08, l: 0.12, line: LINE.high }),
      shiftX(
        S(
          [-0.72, -0.55],
          [-0.86, -1.05],
          [-0.5, -1.5],
          [0.15, -1.62],
          [0.8, -1.4],
          [0.96, -0.98],
          [0.74, -0.66],
          [0.2, -0.58],
          [-0.3, -0.55]
        ),
        y * 0.2
      )
    ],
    strands: [
      [
        [-0.55, -0.62],
        [-0.5, -1.1],
        [0, -1.38],
        [0.6, -1.2]
      ],
      [
        [-0.2, -0.6],
        [-0.1, -0.98],
        [0.3, -1.15],
        [0.72, -0.95]
      ]
    ].map(p => shiftX(p, y * 0.2))
  }),
  slick: y => ({
    front: [
      cap(y, {
        up: 0.06,
        l: 0.14,
        line: [
          [0.87, -0.08, 1],
          [0.74, -0.5],
          [0.4, -0.72],
          [0, -0.62],
          [-0.4, -0.72],
          [-0.74, -0.5],
          [-0.87, -0.08, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.35, -0.72],
        [-0.3, -0.92],
        [-0.1, -1.03]
      ],
      [
        [0, -0.66],
        [0.04, -0.88],
        [0.12, -1.04]
      ],
      [
        [0.38, -0.72],
        [0.36, -0.9],
        [0.3, -1.02]
      ],
      [
        [0.68, -0.52],
        [0.7, -0.68],
        [0.62, -0.84]
      ]
    ]
  }),
  spiky: y => ({
    front: [
      shiftX(
        [
          [-0.91, 0.08],
          [-1.02, -0.32],
          [-1.29, -0.6],
          [-0.96, -0.55],
          [-1.24, -1.09],
          [-0.73, -0.93],
          [-0.89, -1.34],
          [-0.43, -1.13],
          [-0.52, -1.64],
          [-0.12, -1.4],
          [0.05, -1.17],
          [0.49, -1.57],
          [0.41, -1.14],
          [0.86, -1.34],
          [0.78, -0.95],
          [1.23, -1.02],
          [0.94, -0.58],
          [1.21, -0.63],
          [0.99, -0.29],
          [0.89, 0.1],
          [0.74, -0.44],
          [0.59, -0.36],
          [0.54, -0.64],
          [0.13, -0.31],
          [0.23, -0.69],
          [-0.02, -0.53],
          [-0.46, -0.72],
          [-0.33, -0.39],
          [-0.68, -0.55]
        ],
        y * 0.12
      )
    ],
    strands: []
  }),
  shonen: y => ({
    back: [
      shiftX(
        [
          [-0.8, 0.5],
          [-1.3, 0.3],
          [-1.02, 0.05],
          [-1.55, -0.35],
          [-1.1, -0.45],
          [-1.4, -1.1],
          [0, -1],
          [1.4, -1.1],
          [1.1, -0.45],
          [1.55, -0.35],
          [1.02, 0.05],
          [1.3, 0.3],
          [0.8, 0.5]
        ],
        0
      )
    ],
    front: [
      shiftX(
        [
          [-0.92, 0.22],
          [-1.05, -0.3],
          [-1.1, -0.95],
          [-0.72, -0.98],
          [-0.62, -1.62],
          [-0.2, -1.2],
          [0.22, -1.85],
          [0.42, -1.2],
          [0.95, -1.5],
          [0.9, -0.9],
          [1.12, -0.85],
          [1.02, -0.3],
          [0.92, 0.22],
          [0.8, -0.24],
          [0.56, -0.06],
          [0.48, -0.5],
          [0.14, -0.02],
          [0.0, -0.5],
          [-0.32, -0.08],
          [-0.42, -0.5],
          [-0.66, -0.1],
          [-0.78, -0.3]
        ],
        y * 0.14
      )
    ]
  }),
  messy: (y, R) => ({
    front: [
      cap(y, { up: 0.1, l: 0.12, line: LINE.fringe }),
      ...[
        [-0.8, -0.5, -1.12, -0.2],
        [-0.7, -0.8, -1.05, -0.95],
        [-0.3, -1, -0.52, -1.42],
        [0.1, -1.02, 0.12, -1.45],
        [0.5, -0.95, 0.82, -1.3],
        [0.8, -0.6, 1.14, -0.72],
        [-0.5, -0.6, -0.62, -0.12],
        [-0.15, -0.65, -0.22, -0.08],
        [0.2, -0.65, 0.3, -0.1],
        [0.55, -0.6, 0.7, -0.1]
      ].map(([a, b, c, d]) => shiftX(lock(a * 0.82, b * 0.8, c, d, 0.2), y * 0.16))
    ],
    strands: []
  }),
  floppy: y => ({
    front: [
      cap(y, {
        up: 0.2,
        wide: 0.1,
        l: 0.16,
        line: [
          [0.92, 0.12, 1],
          [0.84, -0.18],
          [0.62, -0.02],
          [0.4, -0.14],
          [0.1, -0.06],
          [-0.1, -0.32],
          [-0.4, -0.72, 1],
          [-0.74, -0.3],
          [-0.92, 0.14, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.36, -0.76],
        [0.1, -0.7],
        [0.42, -0.3]
      ],
      [
        [-0.34, -0.84],
        [0.3, -0.86],
        [0.72, -0.36]
      ]
    ]
  }),
  curly: (y, R) => ({
    back: [scallop(ellipse(0, -0.3, 1, 0.86), 13, 0.15, false, 0.4, R)],
    front: [
      scallop(
        cap(y, {
          up: 0.1,
          l: 0.1,
          line: [
            [0.86, -0.1, 1],
            [0.7, -0.36],
            [0.25, -0.44],
            [-0.25, -0.44],
            [-0.7, -0.36],
            [-0.86, -0.1, 1]
          ]
        }),
        17,
        0.13,
        false,
        0.5,
        R
      )
    ],
    curls: 9
  }),
  afro: (y, R) => ({
    back: [scallop(ellipse(-y * 0.08, -0.42, 1.36, 1.22, 40), 24, 0.075, false, 0.5, R)],
    front: [scallop(cap(y, { up: 0.4, wide: 0.22, l: 0.02, line: LINE.high }), 24, 0.05, false, 0.5, R)],
    curls: 14,
    wide: true
  }),
  bowl: y => ({
    front: [
      cap(y, {
        up: 0.13,
        wide: 0.14,
        l: 0.3,
        line: [
          [0.9, 0.28, 1],
          [0.84, -0.12, 1],
          [0.4, -0.17],
          [0, -0.18],
          [-0.4, -0.17],
          [-0.84, -0.12, 1],
          [-0.9, 0.28, 1]
        ]
      })
    ]
  }),
  pixie: y => ({
    front: [
      cap(y, {
        up: 0.13,
        wide: 0.1,
        l: 0.34,
        line: [
          [0.86, 0.34, 1],
          [0.82, -0.08],
          [0.6, -0.2],
          [0.1, -0.16],
          [-0.18, -0.4],
          [-0.46, -0.68, 1],
          [-0.74, -0.2],
          [-0.86, 0.34, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.4, -0.76],
        [0.1, -0.62],
        [0.4, -0.24]
      ],
      [
        [-0.3, -0.9],
        [0.35, -0.8],
        [0.72, -0.3]
      ]
    ]
  }),
  bob: y => ({
    back: [curtain(0.78, 1.08, 0, 0.06)],
    front: [
      cap(y, {
        up: 0.14,
        wide: 0.13,
        l: 0.72,
        line: [
          [0.8, 0.82, 1],
          [0.8, 0.1],
          [0.72, -0.24],
          [0.3, -0.27],
          [-0.3, -0.27],
          [-0.72, -0.24],
          [-0.8, 0.1],
          [-0.8, 0.82, 1]
        ]
      })
    ]
  }),
  lob: y => ({
    back: [curtain(1.05, 1.04, 0.05, 0.16)],
    front: [
      cap(y, {
        up: 0.16,
        wide: 0.12,
        l: 0.74,
        line: [
          [0.84, 0.95, 1],
          [0.82, 0.1],
          [0.6, -0.34],
          [-0.36, -0.82, 1],
          [-0.7, -0.3],
          [-0.84, 0.1],
          [-0.84, 0.95, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.32, -0.86],
        [0.3, -0.72],
        [0.8, -0.1]
      ],
      [
        [-0.4, -0.86],
        [-0.8, -0.4],
        [-0.94, 0.1]
      ]
    ]
  }),
  long: y => ({
    back: [curtain(1.95, 1.02, 0, 0.12)],
    front: [
      cap(y, {
        up: 0.13,
        wide: 0.1,
        l: 0.8,
        line: [
          [0.82, 1.0, 1],
          [0.82, 0.1],
          [0.62, -0.4],
          [0, -0.86, 1],
          [-0.62, -0.4],
          [-0.82, 0.1],
          [-0.82, 1.0, 1]
        ]
      })
    ],
    strands: [
      [
        [0.05, -0.88],
        [0.62, -0.62],
        [0.9, 0.1]
      ],
      [
        [-0.05, -0.88],
        [-0.62, -0.62],
        [-0.9, 0.1]
      ]
    ]
  }),
  hime: y => ({
    back: [curtain(2.05, 1.04, 0, 0.08)],
    front: [
      cap(y, {
        up: 0.13,
        wide: 0.12,
        l: 0.8,
        line: [
          [0.8, 0.92, 1],
          [0.78, -0.14, 1],
          [0.4, -0.18],
          [0, -0.19],
          [-0.4, -0.18],
          [-0.78, -0.14, 1],
          [-0.8, 0.92, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.4, -0.2],
        [-0.36, -0.5]
      ],
      [
        [0.4, -0.2],
        [0.36, -0.5]
      ],
      [
        [0, -0.2],
        [0, -0.42]
      ]
    ]
  }),
  wavy: y => ({
    back: [curtain(1.75, 1.08, 0.1, 0.22)],
    front: [
      cap(y, {
        up: 0.2,
        wide: 0.14,
        l: 0.8,
        line: [
          [0.92, 1.05, 1],
          [0.8, 0.55],
          [0.88, 0.1],
          [0.6, -0.36],
          [-0.3, -0.84, 1],
          [-0.66, -0.36],
          [-0.88, 0.1],
          [-0.8, 0.55],
          [-0.92, 1.05, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.26, -0.88],
        [0.4, -0.78],
        [0.92, -0.1],
        [0.88, 0.5]
      ],
      [
        [-0.34, -0.88],
        [-0.82, -0.4],
        [-0.98, 0.2]
      ]
    ]
  }),
  longCurly: (y, R) => ({
    back: [scallop(curtain(1.5, 1.2, 0, 0.2), 22, 0.15, false, 0.4, R)],
    front: [
      scallop(
        cap(y, {
          up: 0.18,
          wide: 0.16,
          l: 0.5,
          line: [
            [0.94, 0.62, 1],
            [0.82, 0.0],
            [0.6, -0.36],
            [0.1, -0.56],
            [-0.2, -0.58],
            [-0.6, -0.36],
            [-0.82, 0],
            [-0.94, 0.62, 1]
          ]
        }),
        22,
        0.1,
        false,
        0.5,
        R
      )
    ],
    curls: 12
  }),
  ponytail: y => ({
    back: [
      S(
        [-0.4 * Math.sign(y || 1), -0.6],
        [-1.05 * Math.sign(y || 1), -0.72],
        [-1.5 * Math.sign(y || 1), -0.2],
        [-1.42 * Math.sign(y || 1), 0.6],
        [-1.62 * Math.sign(y || 1), 1.1],
        [-1.1 * Math.sign(y || 1), 0.8],
        [-0.95 * Math.sign(y || 1), 0]
      )
    ],
    front: [cap(y, { up: 0.1, l: 0.12, line: LINE.sweep })],
    strands: [
      [
        [-0.4, -0.74],
        [0.2, -0.7],
        [0.74, -0.36]
      ],
      [
        [-0.36, -0.8],
        [0.3, -0.88],
        [0.8, -0.6]
      ]
    ]
  }),
  highPonytail: y => ({
    back: [
      S(
        [-0.2, -0.9],
        [-0.55, -1.42],
        [-1.1, -1.35],
        [-1.5, -0.7],
        [-1.42, 0.2],
        [-1.66, 0.75],
        [-1.15, 0.45],
        [-1.02, -0.3],
        [-0.7, -0.9]
      ).map(([a, b]) => [y < 0 ? -a : a, b])
    ],
    front: [cap(y, { up: 0.1, l: 0.1, line: LINE.fringe })],
    strands: [
      [
        [-0.4, -0.24],
        [-0.3, -0.6]
      ],
      [
        [0.4, -0.24],
        [0.3, -0.6]
      ]
    ]
  }),
  bun: y => ({
    back: [ellipse(-y * 0.5, -1.18, 0.42, 0.36)],
    front: [
      cap(y, {
        up: 0.09,
        l: 0.12,
        line: [
          [0.87, 0.02, 1],
          [0.72, -0.44],
          [0.36, -0.68],
          [0, -0.72],
          [-0.36, -0.68],
          [-0.72, -0.44],
          [-0.87, 0.02, 1]
        ]
      })
    ],
    strands: [
      [
        [-0.3, -0.7],
        [-0.18, -0.92],
        [0, -1.04]
      ],
      [
        [0.36, -0.7],
        [0.24, -0.92],
        [0.06, -1.04]
      ],
      [
        [0.72, -0.44],
        [0.6, -0.75],
        [0.3, -0.98]
      ]
    ]
  }),
  topknot: y => ({
    back: [],
    front: [cap(y, { up: 0.05, l: -0.02, line: LINE.high }), ellipse(-y * 0.2, -1.22, 0.27, 0.26)],
    strands: [
      [
        [-0.4, -0.66],
        [-0.2, -0.95]
      ],
      [
        [0.4, -0.66],
        [0.2, -0.95]
      ]
    ]
  }),
  twinBuns: y => ({
    back: [],
    front: [
      ellipse(-0.74 - y * 0.05, -0.98, 0.36, 0.34),
      ellipse(0.74 - y * 0.05, -0.98, 0.36, 0.34),
      cap(y, { up: 0.1, l: 0.1, line: LINE.fringe })
    ],
    strands: [
      [
        [-0.3, -0.24],
        [-0.24, -0.6]
      ],
      [
        [0.3, -0.24],
        [0.24, -0.6]
      ]
    ]
  }),
  pigtails: y => ({
    back: [-1, 1].map(s =>
      S([s * 0.8, -0.35], [s * 1.25, -0.62], [s * 1.62, -0.1], [s * 1.52, 0.55], [s * 1.72, 0.95], [s * 1.2, 0.72], [s * 1.08, 0.1])
    ),
    front: [cap(y, { up: 0.1, l: 0.02, line: LINE.fringe })],
    strands: [
      [
        [0, -0.24],
        [0, -0.98]
      ],
      [
        [-0.45, -0.24],
        [-0.34, -0.7]
      ],
      [
        [0.45, -0.24],
        [0.34, -0.7]
      ]
    ],
    ties: [
      [-0.98, -0.38],
      [0.98, -0.38]
    ]
  }),
  braids: y => ({
    back: [],
    front: [cap(y, { up: 0.1, l: 0.3, line: LINE.middle })],
    over: [-1, 1].flatMap(s => plait(s * 0.95, 0.38, s * 1.02, 1.62, 0.2)),
    strands: [
      [
        [0.06, -0.84],
        [0.55, -0.65],
        [0.84, -0.1]
      ],
      [
        [-0.06, -0.84],
        [-0.55, -0.65],
        [-0.84, -0.1]
      ]
    ],
    ties: [
      [-1.02, 1.72],
      [1.02, 1.72]
    ]
  }),
  sideBraid: y => ({
    back: [],
    front: [cap(y, { up: 0.13, l: 0.3, line: LINE.sweep })],
    over: plait(-0.86, 0.5, -0.62, 1.75, 0.23, 7),
    strands: [
      [
        [-0.4, -0.74],
        [0.2, -0.7],
        [0.74, -0.36]
      ]
    ],
    ties: [[-0.6, 1.88]]
  }),
  dreads: y => ({
    back: Array.from({ length: 11 }, (_, i) => {
      const t = (i / 10) * 2 - 1
      return lock(t * 0.8, -0.4, t * 1.22, 1.35 - Math.abs(t) * 0.35, 0.16, 0.05)
    }),
    front: [
      cap(y, { up: 0.16, wide: 0.1, l: 0.14, line: LINE.high }),
      ...[-1, 1].flatMap(s => [lock(s * 0.86, -0.45, s * 1.04, 0.8, 0.13, 0.06), lock(s * 0.7, -0.72, s * 0.98, 0.1, 0.12, 0.1)])
    ],
    strands: [
      [
        [-0.4, -0.68],
        [-0.3, -1.02]
      ],
      [
        [0, -0.68],
        [0, -1.08]
      ],
      [
        [0.4, -0.68],
        [0.3, -1.02]
      ]
    ]
  }),
  mohawk: y => ({
    front: [
      shiftX(
        [
          [-0.3, -0.62],
          [-0.42, -1.2],
          [-0.24, -1.12],
          [-0.24, -1.72],
          [-0.02, -1.35],
          [0.12, -1.82],
          [0.22, -1.32],
          [0.42, -1.6],
          [0.38, -1.05],
          [0.32, -0.62],
          [0, -0.5]
        ],
        y * 0.22
      )
    ],
    strands: [],
    shaved: true
  }),
  undercut: y => ({
    front: [
      shiftX(
        S(
          [-0.6, -0.62],
          [-0.78, -0.98],
          [-0.4, -1.28],
          [0.3, -1.32],
          [0.9, -1.0],
          [1.06, -0.5],
          [0.95, -0.18],
          [0.72, -0.42],
          [0.3, -0.5],
          [-0.2, -0.6]
        ),
        y * 0.14
      )
    ],
    shaved: true,
    strands: [
      [
        [-0.45, -0.7],
        [0.1, -1.02],
        [0.8, -0.72]
      ],
      [
        [-0.2, -0.66],
        [0.3, -0.78],
        [0.86, -0.42]
      ]
    ]
  }),
  mullet: y => ({
    back: [curtain(1.3, 0.8, 0.05, 0.2)],
    front: [cap(y, { up: 0.15, wide: 0.08, l: 0.14, line: LINE.fringe })],
    strands: [
      [
        [-0.3, -0.24],
        [-0.2, -0.6]
      ],
      [
        [0.3, -0.24],
        [0.2, -0.6]
      ]
    ]
  }),
  receding: y => ({
    front: [
      cap(y, {
        up: 0.04,
        l: 0.14,
        line: [
          [0.88, -0.04, 1],
          [0.78, -0.46],
          [0.52, -0.86],
          [0.15, -0.68],
          [-0.15, -0.68],
          [-0.52, -0.86],
          [-0.78, -0.46],
          [-0.88, -0.04, 1]
        ]
      })
    ],
    strands: [
      [
        [0, -0.72],
        [0.02, -0.94]
      ]
    ]
  }),
  horseshoe: y => ({
    front: [-1, 1].map(s =>
      scallop(
        S([s * 0.84 + y * 0.03, 0.3], [s * 1.0, 0.22], [s * 1.05, -0.1], [s * 0.98, -0.42], [s * 0.84, -0.5], [s * 0.78, -0.12]),
        9,
        0.035
      )
    ),
    strands: []
  }),
  combover: y => ({
    front: [-1, 1].map(s =>
      S([s * 0.88 + y * 0.03, 0.2], [s * 1.06, 0.1], [s * 1.08, -0.2], [s * 0.98, -0.5], [s * 0.8, -0.56], [s * 0.8, -0.2])
    ),
    hairs: [
      [
        [-0.9, -0.45],
        [-0.3, -1.1],
        [0.5, -0.98]
      ],
      [
        [-0.9, -0.4],
        [-0.3, -0.98],
        [0.6, -0.85]
      ],
      [
        [-0.88, -0.34],
        [-0.2, -0.86],
        [0.62, -0.72]
      ]
    ]
  })
}
export const HAIR = Object.keys(H)

export function hairParts(look, yaw, rand) {
  return look.species === 'human' || look.hair.forced ? (H[look.hair.style] ?? H.short)(yaw, rand) : {}
}
export function drawHairBack(pen, look, h) {
  if (h.back?.length)
    pen.group(
      h.back.map(pts => ({ pts })),
      { color: h.wide ? look.hair.color : dark(look.hair.color, 0.18), role: 'hair', shade: 0.4 }
    )
}
export function drawHairFront(pen, look, h, yaw, hat) {
  const c = look.hair.color,
    st = pen.style
  if (h.shaved)
    pen.shape(cap(yaw, { up: 0.01, wide: 0, l: 0, line: LINE.high }), mixSkin(look.skin, c), { role: 'skin', line: 0, shade: 0 })
  if (h.front?.length)
    pen.group(
      h.front.map(pts => ({ pts })),
      { color: h.thin ? mixSkin(look.skin, c) : c, role: 'hair', shade: 0.75, line: h.thin ? 0.4 : h.wide ? 0.5 : 1 }
    )
  if (h.flow || h.coils) hairLight(pen, h, c)
  if (h.front?.length && !h.flow && !h.coils && !h.curls && !h.thin && !['cut', 'carve'].includes(st.fill) && !st.negative) {
    // Locks and a broken shine: hair is many hairs, not a helmet.
    const main = h.front[0],
      X = yaw * 0.12,
      P = [X - 0.12, -1.12],
      n = 8
    pen.clip(main, () => {
      const shine = Array.from({ length: 27 }, (_, i) => {
          const a = rad(214 + i * 3),
            z = i % 4 === 1 ? 0.075 : i % 2 ? 0.03 : 0.045,
            e = Math.sin((i / 26) * Math.PI)
          return [a, z * e]
        }),
        arc = k => shine.map(([a, z]) => [X + Math.cos(a) * (0.8 + k * z), -0.02 + Math.sin(a) * (0.86 + k * z)])
      if (st.fill === 'tone') {
        if (lum(c) < 0.24) {
          // A few separate strokes following the locks, with paper between the tips.
          for (const [start, end, weight] of [
            [1, 8, 0.7],
            [10, 16, 0.46],
            [19, 22, 0.32]
          ])
            pen.raw([...arc(weight).slice(start, end), ...arc(-weight).slice(start, end).reverse()], '#ffffff')
        }
      } else pen.blot([...arc(1.1), ...arc(-1.1).reverse()], light(c, lum(c) < 0.25 ? 0.3 : 0.28), 1, 'hair')
      for (let i = 0; i < n; i++) {
        const a = rad(170 + (i * 200) / (n - 1)),
          e = [X + Math.cos(a) * 1.0, -0.1 + Math.sin(a) * 0.62],
          m = [lerp(P[0], e[0], 0.5) + Math.cos(a) * 0.16, lerp(P[1], e[1], 0.5) - 0.05]
        pen.stroke(
          smooth(
            [
              [lerp(P[0], m[0], 0.8 + (i % 3) * 0.1), lerp(P[1], m[1], 0.8 + (i % 3) * 0.1)],
              m,
              [lerp(m[0], e[0], 0.85), lerp(m[1], e[1], 0.85)]
            ],
            false
          ),
          0.5 + (i % 2) * 0.25,
          { color: lum(c) < 0.25 ? light(c, 0.2) : dark(c, lum(c) > 0.8 ? 0.18 : 0.34), role: 'hair', taper: [0.05, 0.05] }
        )
      }
    })
  }
  if (look.hair.streak && h.front?.length)
    pen.clip(h.front[h.front.length - 1], () =>
      pen.blot(
        smooth(
          [
            [0.1 + yaw * 0.3, -1.7],
            [0.5 + yaw * 0.3, -1.7],
            [0.62 + yaw * 0.3, -0.9],
            [0.5 + yaw * 0.3, 0.2],
            [0.28 + yaw * 0.3, 0.2],
            [0.34 + yaw * 0.3, -0.8]
          ],
          true
        ),
        look.hair.streak,
        1,
        'hair'
      )
    )
  for (const s of h.strands ?? [])
    pen.detail(
      smooth(
        s.map(([a, b]) => [a + yaw * 0.12, b]),
        false
      ),
      c,
      0.6,
      { role: 'hair', taper: [0.1, 0.1] }
    )
  for (const s of h.hairs ?? []) pen.stroke(smooth(s, false), 0.8, { color: c, role: 'hair' })
  if (h.curls)
    for (let i = 0; i < h.curls; i++) {
      const a = rad(200 + (140 * i) / (h.curls - 1)),
        r = h.wide ? 1.05 + (i % 2) * 0.22 : 0.82 + (i % 2) * 0.16,
        x = Math.cos(a) * r - yaw * 0.05,
        y = Math.sin(a) * r - (h.wide ? 0.12 : 0)
      pen.detail(ellipse(x, y, 0.075, 0.065, 8, 160, 400), c, 0.5, { role: 'hair' })
    }
}
export function drawHairOver(pen, look, h) {
  if (h.over?.length) for (const pts of h.over) pen.shape(pts, look.hair.color, { role: 'hair', shade: 0.5 })
  for (const [x, y] of h.ties ?? []) pen.shape(ellipse(x, y, 0.1, 0.09), look.accent, { role: 'cloth', shade: 0, line: 0.8 })
}
const mixSkin = (s, c) => {
  const a = parseInt(s.slice(1), 16),
    b = parseInt(c.slice(1), 16),
    f = k => Math.round(((a >> k) & 255) * 0.5 + ((b >> k) & 255) * 0.5)
  return '#' + [16, 8, 0].map(k => f(k).toString(16).padStart(2, '0')).join('')
}

export const BEARDS = ['none', 'stubble', 'moustache', 'handlebar', 'goatee', 'beard', 'fullBeard', 'longBeard', 'sideburns', 'soulPatch']
export function drawBeard(pen, look, yaw, head) {
  const b = look.facialHair,
    c = look.hair.beard ?? look.hair.color,
    x = yaw * 0.37,
    my = 0.6
  const tash = (w, h, curl = 0) =>
    pen.group(
      [-1, 1].map(s => ({
        pts: S(
          [x, my - 0.2],
          [x + s * w * 0.5, my - 0.22 - h * 0.3],
          [x + s * w, my - 0.06 - curl],
          [x + s * w * 1.02, my + 0.0 - curl * 1.4],
          [x + s * w * 0.5, my - 0.06 + h * 0.2],
          [x, my - 0.08]
        )
      })),
      { color: c, role: 'hair', shade: 0, line: 0.8 }
    )
  if (b === 'stubble') {
    pen.clip(head, () =>
      pen.blot(
        S([-0.95, 0.28], [-0.62, 0.36], [x - 0.3, 0.36], [x, 0.32], [x + 0.3, 0.36], [0.62, 0.36], [0.95, 0.28], [0.9, 1.3], [-0.9, 1.3]),
        c,
        0.2,
        'hair'
      )
    )
    return
  }
  if (b === 'sideburns') {
    pen.group(
      [-1, 1].map(s => ({ pts: S([s * 0.93, -0.3], [s * 0.72 + yaw * 0.05, -0.2], [s * 0.7 + yaw * 0.08, 0.35], [s * 0.86, 0.42]) })),
      { color: c, role: 'hair', shade: 0, line: 0.6 }
    )
    return
  }
  if (b === 'beard' || b === 'fullBeard' || b === 'longBeard') {
    const L = { beard: 0, fullBeard: 0.14, longBeard: 0.75 }[b],
      out = head
        .filter(p => p[1] > 0.1)
        .map(([a, y]) => {
          const k = Math.max(0, y - 0.3)
          return [a * (1.03 + (L ? 0.03 : 0)) * (b === 'longBeard' ? 1 - k * 0.18 : 1), y + 0.04 + L * k * (1.2 - Math.abs(a) * 0.6)]
        })
    const right = out.filter(p => p[0] >= 0).sort((p, q) => p[1] - q[1]),
      left = out.filter(p => p[0] < 0).sort((p, q) => q[1] - p[1])
    const pts = [
      ...right,
      ...left,
      [-0.82 + yaw * 0.05, 0.28],
      [-0.66 + yaw * 0.12, 0.44],
      [x - 0.4, 0.42],
      [x - 0.16, 0.36],
      [x, 0.4],
      [x + 0.16, 0.36],
      [x + 0.4, 0.42],
      [0.66 + yaw * 0.12, 0.44],
      [0.82 + yaw * 0.05, 0.28]
    ]
    pen.shape(pts, c, { role: 'hair', shade: 0.5 })
    if (L)
      for (const q of [-0.45, -0.15, 0.15, 0.45])
        pen.detail(
          smooth(
            [
              [q + x * 0.6, 0.92],
              [q * 0.9 + x * 0.6, 1.05 + L * 0.4]
            ],
            false
          ),
          c,
          0.55,
          { role: 'hair' }
        )
    pen.shape(ellipse(x, my + 0.025, 0.27, 0.1), look.skin, { role: 'skin', line: 0, shade: 0 })
    return
  }
  if (b === 'goatee') {
    pen.shape(
      S([x - 0.22, my + 0.16], [x, my + 0.2], [x + 0.22, my + 0.16], [x + 0.2, my + 0.42], [x, my + 0.62], [x - 0.2, my + 0.42]),
      c,
      { role: 'hair', shade: 0, line: 0.8 }
    )
    tash(0.3, 0.1)
  }
  if (b === 'soulPatch')
    pen.shape(S([x - 0.08, my + 0.14], [x + 0.08, my + 0.14], [x, my + 0.32]), c, { role: 'hair', shade: 0, line: 0.6 })
  if (b === 'moustache') tash(0.36, 0.22)
  if (b === 'handlebar') tash(0.46, 0.16, 0.16)
}

export const GLASSES = ['none', 'round', 'square', 'cat', 'half', 'sun', 'heart', 'star', 'monocle', 'goggles', 'eyepatch', '3d']
export function drawGlasses(pen, look, yaw) {
  const g = look.glasses
  if (!g || g === 'none') return
  const kid = look.age === 'child' || look.age === 'baby',
    y = 0.08 + (kid ? 0.12 : 0),
    gap = 0.4,
    st = pen.style,
    c = look.glassesColor ?? '#2b2b38'
  const X = s => s * gap * (s * yaw > 0 ? 1 - 0.1 * Math.abs(yaw) : 1) + yaw * 0.34,
    k = s => (s * yaw > 0 ? 1 - 0.22 * Math.abs(yaw) : 1)
  if (g === 'eyepatch') {
    pen.stroke(
      [
        [-0.95, -0.35],
        [X(1), -0.12],
        [1, 0.12]
      ],
      1.1
    )
    pen.shape(
      smooth([
        [X(1) - 0.24, -0.16],
        [X(1) + 0.22, -0.16],
        [X(1) + 0.2, 0.2],
        [X(1), 0.32],
        [X(1) - 0.2, 0.2]
      ]),
      '#1d1a26',
      { shade: 0 }
    )
    return
  }
  const lens = s => {
    const x = X(s),
      w = 0.33 * k(s)
    return g === 'square'
      ? round(x - w, y - 0.25, w * 2, 0.5, 0.09)
      : g === 'cat'
        ? smooth([
            [x - s * w, y - 0.2],
            [x + s * w * 1.25, y - 0.36, 1],
            [x + s * w * 0.95, y + 0.14],
            [x, y + 0.26],
            [x - s * w * 0.95, y + 0.1]
          ])
        : g === 'half'
          ? smooth([
              [x - w * 0.95, y + 0.02, 1],
              [x + w * 0.95, y + 0.02, 1],
              [x + w * 0.66, y + 0.27],
              [x - w * 0.66, y + 0.27]
            ])
          : g === 'sun'
            ? smooth([
                [x - w * 1.08, y - 0.22],
                [x, y - 0.25],
                [x + w * 1.08, y - 0.22],
                [x + w * 0.9, y + 0.14],
                [x, y + 0.27],
                [x - w * 0.9, y + 0.14]
              ])
            : g === 'heart'
              ? heart(x, y + 0.02, 0.34 * k(s))
              : g === 'star'
                ? star(x, y, 0.42 * k(s), 0.55)
                : g === '3d'
                  ? round(x - w, y - 0.2, w * 2, 0.4, 0.03)
                  : ellipse(x, y, w * (g === 'goggles' ? 1.15 : 1), 0.32 * (g === 'goggles' ? 1.1 : 1))
  }
  const sides = g === 'monocle' ? [1] : [-1, 1],
    solid = ['sun', 'heart', 'star', '3d'].includes(g)
  if (g !== 'monocle') {
    pen.stroke(
      [
        [X(-1) + 0.27 * k(-1), y - 0.04],
        [X(1) - 0.27 * k(1), y - 0.04]
      ],
      0.7,
      { taper: [1, 1] }
    )
    for (const s of [-1, 1])
      if (s * yaw < 0.2)
        pen.stroke(
          [
            [X(s) + s * 0.29 * k(s), y - 0.06],
            [s * 0.97 + yaw * 0.1, y - 0.04]
          ],
          0.65,
          { taper: [1, 1] }
        )
  }
  if (g === 'monocle')
    pen.stroke(
      smooth(
        [
          [X(1) + 0.25, y + 0.2],
          [X(1) + 0.36, 0.7],
          [X(1) + 0.2, 1.2]
        ],
        false
      ),
      0.5
    )
  for (const s of sides) {
    const p = lens(s)
    if (solid) {
      pen.shape(p, g === '3d' ? (s < 0 ? '#e33b3b' : '#2aa7e0') : g === 'sun' ? '#23202c' : look.accent, { role: 'prop', shade: 0 })
      pen.raw(
        band(
          [
            [X(s) - 0.12, y + 0.08],
            [X(s) + 0.04, y - 0.13]
          ],
          () => 0.025
        ).pts,
        '#ffffff',
        0.75
      )
    } else {
      if (st.fill !== 'cut') pen.raw(p, '#ffffff', st.negative ? 0.04 : 0.1)
      pen.stroke([...p, p[0], p[1]], g === 'goggles' ? 1.6 : 0.75, {
        taper: [1, 1],
        color: st.fill === 'tone' || st.fill === 'cut' || st.negative ? undefined : c,
        role: 'prop'
      })
    }
  }
}

export const HATS = [
  'none',
  'cap',
  'capBack',
  'beanie',
  'fedora',
  'topHat',
  'cowboy',
  'straw',
  'crown',
  'tiara',
  'wizard',
  'chef',
  'party',
  'santa',
  'helmet',
  'hardHat',
  'beret',
  'pirate',
  'police',
  'graduation',
  'viking',
  'headphones',
  'headband',
  'bow',
  'flower',
  'hijab',
  'turban',
  'bandana',
  'nightcap',
  'halo',
  'horns',
  'space',
  'cangaceiro'
]
const HIDE = ['hijab']
export const hidesHair = hat => HIDE.includes(hat)
export function drawHat(pen, look, yaw, layer) {
  const h = look.hat
  if (!h || h === 'none') return
  const c = look.hatColor ?? look.accent,
    d = yaw < 0 ? -1 : 1,
    x = yaw * 0.1,
    sh = (pts, col = c, o = {}) => pen.shape(pts, col, { role: 'cloth', ...o }),
    ln = (p, w = 0.7) => pen.detail(p, c, w, { role: 'cloth' })
  const dome = (top, w = 1.08, y = -0.36, sag = 0.1) =>
    smooth([
      [-w + x, y, 1],
      [-w * 0.92 + x, y - (y - top) * 0.55],
      [-w * 0.5 + x, top + 0.08],
      [x, top],
      [w * 0.5 + x, top + 0.08],
      [w * 0.92 + x, y - (y - top) * 0.55],
      [w + x, y, 1],
      [x, y + sag]
    ])
  const brim = (w, y, th = 0.13, lift = 0) =>
    smooth([
      [-w + x, y - lift],
      [-w * 0.5 + x, y + th * 0.6],
      [x, y + th],
      [w * 0.5 + x, y + th * 0.6],
      [w + x, y - lift],
      [w * 0.6 + x, y - th * 0.7],
      [x, y - th * 0.4],
      [-w * 0.6 + x, y - th * 0.7]
    ])
  if (layer === 'back') {
    if (h === 'hijab')
      sh(
        smooth([
          [0, -1.18],
          [0.9, -0.8],
          [1.14, 0],
          [1.05, 0.8],
          [1.3, 1.5],
          [0, 1.75],
          [-1.3, 1.5],
          [-1.05, 0.8],
          [-1.14, 0],
          [-0.9, -0.8]
        ]),
        dark(c, 0.2)
      )
    if (h === 'space') pen.shape(ellipse(0, -0.05, 1.5, 1.5, 40), '#dbeafd', { role: 'prop', shade: 0.3 })
    if (h === 'halo') {
    }
    return
  }
  switch (h) {
    case 'cap':
      sh(dome(-1.2))
      ln(
        smooth(
          [
            [x, -1.2],
            [x + yaw * 0.4, -0.8],
            [x + yaw * 0.5, -0.3]
          ],
          false
        )
      )
      sh(
        smooth([
          [-0.55 + yaw * 0.7, -0.34],
          [yaw * 0.8, -0.44],
          [0.55 + yaw * 0.7, -0.34],
          [0.72 + yaw * 0.95, -0.14],
          [yaw * 1.15, -0.02],
          [-0.72 + yaw * 0.95, -0.14]
        ]),
        dark(c, 0.18)
      )
      break
    case 'capBack':
      sh(dome(-1.18))
      sh(
        smooth([
          [-d * 0.95, -0.42],
          [-d * 1.5, -0.28],
          [-d * 1.55, -0.1],
          [-d * 1.0, -0.12]
        ]),
        dark(c, 0.18)
      )
      break
    case 'beanie':
      sh(dome(-1.34, 1.05, -0.42))
      sh(
        smooth([
          [-1.1, -0.62],
          [0, -0.7],
          [1.1, -0.62],
          [1.12, -0.3],
          [0, -0.34],
          [-1.12, -0.3]
        ]).map(([a, b]) => [a + x, b]),
        light(c, 0.22)
      )
      for (let i = -4; i < 5; i++)
        ln(
          [
            [i * 0.23 + x, -0.64],
            [i * 0.235 + x, -0.38]
          ],
          0.5
        )
      sh(ellipse(x, -1.4, 0.2, 0.19), light(c, 0.4))
      break
    case 'fedora':
      sh(
        smooth([
          [-0.86, -0.42, 1],
          [-0.8, -1.1],
          [-0.4, -1.36],
          [0, -1.2],
          [0.4, -1.36],
          [0.8, -1.1],
          [0.86, -0.42, 1]
        ]).map(([a, b]) => [a + x, b])
      )
      sh(
        [
          [-0.87, -0.72],
          [0.87, -0.72],
          [0.88, -0.42],
          [-0.88, -0.42]
        ].map(([a, b]) => [a + x, b]),
        dark(c, 0.5)
      )
      sh(brim(1.5, -0.4, 0.17, 0.06))
      break
    case 'topHat':
      sh(
        [
          [-0.72, -0.45],
          [-0.82, -1.75],
          [0.82, -1.75],
          [0.72, -0.45]
        ].map(([a, b]) => [a + x, b])
      )
      sh(
        [
          [-0.735, -0.72],
          [0.735, -0.72],
          [0.72, -0.45],
          [-0.72, -0.45]
        ].map(([a, b]) => [a + x, b]),
        look.accent2
      )
      sh(brim(1.25, -0.42, 0.14, 0.05))
      break
    case 'cowboy':
      sh(
        smooth([
          [-0.78, -0.45, 1],
          [-0.72, -1.15],
          [-0.42, -1.42],
          [0, -1.22],
          [0.42, -1.42],
          [0.72, -1.15],
          [0.78, -0.45, 1]
        ]).map(([a, b]) => [a + x, b])
      )
      sh(
        smooth([
          [-1.75, -0.78],
          [-1.2, -0.4],
          [0, -0.28],
          [1.2, -0.4],
          [1.75, -0.78],
          [1.5, -0.62],
          [0.8, -0.56],
          [0, -0.5],
          [-0.8, -0.56],
          [-1.5, -0.62]
        ]).map(([a, b]) => [a + x, b])
      )
      ln(
        smooth(
          [
            [-0.77 + x, -0.62],
            [x, -0.55],
            [0.77 + x, -0.62]
          ],
          false
        ),
        1.2
      )
      break
    case 'cangaceiro':
      sh(
        smooth([
          [-1.45, -0.32, 1],
          [-1.35, -0.95],
          [-0.7, -1.35],
          [0, -1.45],
          [0.7, -1.35],
          [1.35, -0.95],
          [1.45, -0.32, 1],
          [0.7, -0.42],
          [0, -0.44],
          [-0.7, -0.42]
        ]).map(([a, b]) => [a + x, b])
      )
      for (const [a, b, r] of [
        [0, -0.95, 0.2],
        [-0.6, -0.82, 0.14],
        [0.6, -0.82, 0.14]
      ])
        sh(star(a + x, b, r, 0.45, 6), '#ffd23f', { line: 0.6, shade: 0 })
      ln(
        smooth(
          [
            [-1.4 + x, -0.45],
            [x, -0.58],
            [1.4 + x, -0.45]
          ],
          false
        ),
        0.9
      )
      break
    case 'straw':
      sh(dome(-1.22, 0.85, -0.42))
      sh(
        [
          [-0.86, -0.66],
          [0.86, -0.66],
          [0.87, -0.42],
          [-0.87, -0.42]
        ].map(([a, b]) => [a + x, b]),
        look.accent2,
        { shade: 0 }
      )
      sh(brim(1.7, -0.38, 0.2, 0.02))
      for (const w of [0.6, 1.1])
        ln(
          smooth(
            [
              [-w + x, -0.36],
              [x, -0.27],
              [w + x, -0.36]
            ],
            false
          ),
          0.5
        )
      break
    case 'crown':
      sh(
        [
          [-0.8, -0.5],
          [-0.95, -1.2],
          [-0.5, -0.88],
          [0, -1.35],
          [0.5, -0.88],
          [0.95, -1.2],
          [0.8, -0.5]
        ].map(([a, b]) => [a + x, b]),
        look.hatColor ?? '#ffc72e'
      )
      for (const [a, b] of [
        [-0.95, -1.24],
        [0, -1.4],
        [0.95, -1.24]
      ])
        sh(ellipse(a + x, b, 0.09, 0.09, 12), '#ff5a5f', { line: 0.7, shade: 0 })
      sh(ellipse(x, -0.72, 0.11, 0.12, 12), '#3fa7ff', { line: 0.6, shade: 0 })
      break
    case 'tiara':
      sh(
        smooth([
          [-0.72, -0.62, 1],
          [-0.36, -0.84],
          [0, -1.2, 1],
          [0.36, -0.84],
          [0.72, -0.62, 1],
          [0, -0.72]
        ]).map(([a, b]) => [a + x, b]),
        look.hatColor ?? '#ffd76a'
      )
      sh(ellipse(x, -0.9, 0.08, 0.1, 12), '#ff6fa5', { line: 0.5, shade: 0 })
      break
    case 'wizard':
      sh(
        smooth([
          [-0.95, -0.42, 1],
          [-0.5, -1.3],
          [-0.25, -2.0],
          [-0.75 * d, -2.35, 1],
          [0.3, -2.05],
          [0.55, -1.3],
          [0.95, -0.42, 1]
        ]).map(([a, b]) => [a + x, b])
      )
      sh(brim(1.5, -0.4, 0.18, 0.04))
      for (const [a, b, r] of [
        [-0.25, -0.95, 0.15],
        [0.3, -1.25, 0.11],
        [0.02, -1.7, 0.09]
      ])
        sh(star(a + x, b, r), '#ffe27a', { line: 0, shade: 0 })
      break
    case 'chef':
      sh(scallop(ellipse(x, -1.42, 0.95, 0.52, 40), 7, 0.16), '#ffffff')
      sh(
        [
          [-0.76, -0.5],
          [-0.8, -1.25],
          [0.8, -1.25],
          [0.76, -0.5]
        ].map(([a, b]) => [a + x, b]),
        '#ffffff'
      )
      for (const q of [-0.4, 0, 0.4])
        ln(
          [
            [q + x, -1.12],
            [q + x, -0.64]
          ],
          0.5
        )
      break
    case 'party':
      sh([
        [-0.55, -0.72],
        [x + 0.1, -1.95],
        [0.6, -0.72]
      ])
      for (const [a, b] of [
        [-0.15, -1],
        [0.2, -1.2],
        [0.05, -1.5],
        [0.3, -0.88]
      ])
        sh(ellipse(a, b, 0.08, 0.08, 10), look.accent2, { line: 0, shade: 0 })
      sh(scallop(ellipse(x + 0.1, -1.98, 0.14, 0.14), 7, 0.07), '#ffffff', { line: 0.7 })
      break
    case 'santa':
    case 'nightcap':
      sh(
        smooth([
          [-1, -0.45, 1],
          [-0.75, -1.15],
          [-0.1, -1.55],
          [0.75, -1.4],
          [1.35, -0.7],
          [1.1, -0.6],
          [0.8, -0.95],
          [1, -0.45, 1]
        ]).map(([a, b]) => [a * -d + x, b]),
        h === 'santa' ? '#d9302f' : c
      )
      sh(scallop(round(-1.1 + x, -0.66, 2.2, 0.32, 0.16), 15, 0.05), '#ffffff')
      sh(scallop(ellipse(-d * 1.24 + x, -0.55, 0.2, 0.2), 8, 0.05), '#ffffff')
      break
    case 'helmet':
      sh(dome(-1.3, 1.16, -0.05, -0.1))
      sh(
        smooth([
          [-0.75 + yaw * 0.3, -0.5],
          [yaw * 0.4, -0.62],
          [0.75 + yaw * 0.3, -0.5],
          [0.82 + yaw * 0.3, -0.28],
          [yaw * 0.4, -0.36],
          [-0.82 + yaw * 0.3, -0.28]
        ]),
        light(c, 0.5),
        { shade: 0 }
      )
      break
    case 'hardHat':
      sh(dome(-1.25, 1.05, -0.42), look.hatColor ?? '#ffc52e')
      sh(
        smooth([
          [-0.17, -0.46],
          [-0.17, -1.2],
          [0, -1.34],
          [0.17, -1.2],
          [0.17, -0.46]
        ]).map(([a, b]) => [a + x + yaw * 0.2, b]),
        look.hatColor ?? '#ffc52e',
        { shade: 0 }
      )
      sh(brim(1.25, -0.4, 0.12), look.hatColor ?? '#ffc52e')
      break
    case 'beret':
      sh(
        smooth([
          [-1.05, -0.55],
          [-1.3, -0.95],
          [-0.6, -1.32],
          [0.5, -1.22],
          [1.02, -0.75],
          [0.8, -0.5],
          [0, -0.52]
        ]).map(([a, b]) => [a + x, b])
      )
      ln(
        [
          [-0.1 + x, -1.27],
          [-0.05 + x, -1.42]
        ],
        1.4
      )
      break
    case 'pirate':
      sh(
        smooth([
          [-1.45, -0.5, 1],
          [-1.0, -1.05],
          [0, -1.55],
          [1.0, -1.05],
          [1.45, -0.5, 1],
          [0.7, -0.4],
          [0, -0.36],
          [-0.7, -0.4]
        ]).map(([a, b]) => [a + x, b]),
        look.hatColor ?? '#22202c'
      )
      {
        const s = x + yaw * 0.1,
          w = light('#f4efe2', 0.3)
        sh(ellipse(s, -0.92, 0.2, 0.19, 18), w, { line: 0, shade: 0 })
        sh(round(s - 0.1, -0.8, 0.2, 0.14, 0.04), w, { line: 0, shade: 0 })
        for (const q of [-0.075, 0.075]) pen.blot(ellipse(s + q, -0.92, 0.05, 0.06, 10), '#22202c')
      }
      break
    case 'police':
      sh(
        smooth([
          [-1.02, -0.6],
          [-1.3, -1.05],
          [-0.6, -1.3],
          [0, -1.42],
          [0.6, -1.3],
          [1.3, -1.05],
          [1.02, -0.6]
        ]).map(([a, b]) => [a + x, b]),
        look.hatColor ?? '#27407a'
      )
      sh(
        [
          [-1, -0.68],
          [1, -0.68],
          [0.98, -0.42],
          [-0.98, -0.42]
        ].map(([a, b]) => [a + x, b]),
        '#1b2342',
        { shade: 0 }
      )
      sh(
        smooth([
          [-0.7, -0.44],
          [0, -0.5],
          [0.7, -0.44],
          [0.6, -0.2],
          [0, -0.12],
          [-0.6, -0.2]
        ]).map(([a, b]) => [a + yaw * 0.4, b]),
        '#15151f',
        { shade: 0 }
      )
      sh(star(x + yaw * 0.2, -0.98, 0.19), '#ffd23f', { line: 0.6, shade: 0 })
      break
    case 'graduation':
      sh(dome(-0.95, 0.9, -0.4), '#2a2738')
      sh(
        [
          [-1.35, -1.08],
          [0, -1.5],
          [1.35, -1.08],
          [0, -0.7]
        ].map(([a, b]) => [a + x, b]),
        '#2a2738'
      )
      pen.stroke(
        smooth(
          [
            [x, -1.1],
            [0.9 * d + x, -1.0],
            [1.05 * d + x, -0.45]
          ],
          false
        ),
        1.2,
        { color: '#ffc72e', role: 'cloth' }
      )
      sh(ellipse(1.05 * d + x, -0.38, 0.08, 0.14, 12), '#ffc72e', { line: 0.6, shade: 0 })
      break
    case 'viking':
      for (const s of [-1, 1])
        sh(
          smooth([
            [s * 0.85, -0.75],
            [s * 1.35, -0.85],
            [s * 1.5, -1.55, 1],
            [s * 1.75, -0.9],
            [s * 1.35, -0.5],
            [s * 0.95, -0.45]
          ]),
          '#f4ead0'
        )
      sh(dome(-1.2, 1.04, -0.42), look.hatColor ?? '#9aa3ad')
      sh(
        smooth([
          [-1.08, -0.6],
          [0, -0.68],
          [1.08, -0.6],
          [1.08, -0.38],
          [0, -0.42],
          [-1.08, -0.38]
        ]).map(([a, b]) => [a + x, b]),
        '#c99a3c',
        { shade: 0 }
      )
      break
    case 'headphones':
      pen.stroke(ellipse(-yaw * 0.05, -0.0, 1.08, 1.2, 24, 190, 350), 3.6, { taper: [1, 1], color: c, role: 'prop' })
      for (const s of [-1, 1]) if (s * yaw < 0.3) sh(round(s * 1.03 + yaw * 0.15 - 0.16, -0.22, 0.32, 0.62, 0.15), c, { role: 'prop' })
      break
    case 'headband':
      sh(
        smooth([
          [-0.95, -0.5],
          [0, -0.62],
          [0.95, -0.5],
          [0.98, -0.27],
          [0, -0.38],
          [-0.98, -0.27]
        ]).map(([a, b]) => [a + yaw * 0.02, b]),
        c,
        { shade: 0 }
      )
      sh(
        smooth([
          [-d * 0.95, -0.42],
          [-d * 1.4, -0.62],
          [-d * 1.45, -0.4],
          [-d * 1.02, -0.32]
        ]),
        c,
        { shade: 0 }
      )
      sh(
        smooth([
          [-d * 0.95, -0.38],
          [-d * 1.45, -0.2],
          [-d * 1.3, -0.02],
          [-d * 0.98, -0.28]
        ]),
        c,
        { shade: 0 }
      )
      break
    case 'bandana':
      sh(dome(-1.14, 1.02, -0.4, -0.02))
      for (const [a, b] of [
        [-0.6, -0.68],
        [-0.15, -0.9],
        [0.3, -0.66],
        [0.62, -0.72]
      ])
        sh(ellipse(a + x, b, 0.07, 0.07, 10), '#ffffff', { line: 0, shade: 0 })
      sh(
        smooth([
          [-d * 0.98, -0.46],
          [-d * 1.4, -0.55],
          [-d * 1.36, -0.22],
          [-d * 1.0, -0.34]
        ]),
        c
      )
      break
    case 'bow': {
      const X = 0.55 * -d,
        Y = -0.98
      for (const s of [-1, 1])
        sh(
          smooth([
            [X, Y],
            [X + s * 0.22, Y - 0.24],
            [X + s * 0.5, Y - 0.22],
            [X + s * 0.48, Y + 0.2],
            [X + s * 0.2, Y + 0.18]
          ])
        )
      sh(ellipse(X, Y, 0.11, 0.13, 14), dark(c, 0.15), { shade: 0 })
      break
    }
    case 'flower': {
      const X = 0.68 * -d,
        Y = -0.66
      pen.group(
        Array.from({ length: 6 }, (_, i) => ({
          pts: ellipse(X + Math.cos(i * 1.047) * 0.17, Y + Math.sin(i * 1.047) * 0.17, 0.13, 0.13, 14)
        })),
        { color: c, role: 'cloth', shade: 0 }
      )
      sh(ellipse(X, Y, 0.11, 0.11, 14), '#ffd23f', { line: 0.5, shade: 0 })
      break
    }
    case 'hijab': {
      const fx = yaw * 0.2
      pen.group(
        [
          {
            pts: [
              ...smooth([
                [fx, -1.2],
                [0.86, -0.86],
                [1.12, -0.1],
                [1.0, 0.75],
                [0.95, 1.35],
                [0, 1.62],
                [-0.95, 1.35],
                [-1.0, 0.75],
                [-1.12, -0.1],
                [-0.86, -0.86]
              ])
            ]
          }
        ],
        { color: c, role: 'cloth' }
      )
      return 'face'
    }
    case 'turban':
      sh(
        smooth([
          [-1.12, -0.42],
          [-1.25, -0.95],
          [-0.7, -1.4],
          [0, -1.52],
          [0.7, -1.4],
          [1.25, -0.95],
          [1.12, -0.42],
          [0.5, -0.52],
          [0, -0.62],
          [-0.5, -0.52]
        ]).map(([a, b]) => [a + x, b])
      )
      for (const q of [0, 0.25, 0.5]) {
        ln(
          smooth(
            [
              [-1.18 + q + x, -0.62 - q * 0.5],
              [-0.2 + x, -1.0 - q * 0.5],
              [0.4 + q + x, -1.44 + q * 0.1]
            ],
            false
          ),
          0.7
        )
      }
      ln(
        smooth(
          [
            [1.15 + x, -0.6],
            [0.4 + x, -0.86],
            [x, -1.0]
          ],
          false
        ),
        0.7
      )
      break
    case 'halo':
      pen.stroke([...ellipse(x, -1.5, 0.56, 0.15, 30), [x + 0.56, -1.5]], 2, { color: '#ffd23f', role: 'prop', taper: [1, 1] })
      break
    case 'horns':
      for (const s of [-1, 1])
        sh(
          smooth([
            [s * 0.45, -0.85],
            [s * 0.62, -1.25],
            [s * 0.95, -1.4, 1],
            [s * 0.95, -1.0],
            [s * 0.78, -0.68]
          ]),
          look.hatColor ?? '#c9303a'
        )
      break
    case 'space':
      pen.raw(ellipse(0, -0.05, 1.46, 1.46, 40), '#cfe8ff', 0.16)
      pen.stroke([...ellipse(0, -0.05, 1.5, 1.5, 44), [1.5, -0.05]], 1.6, { taper: [1, 1] })
      pen.raw(band(ellipse(0, -0.05, 1.25, 1.25, 14, 205, 255), t => 0.075 * Math.sin(t * 3.14)).pts, '#ffffff', 0.85)
      break
  }
}
