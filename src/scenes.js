// Places. The floor where people stand is y = 0, an adult is about 330 tall, and v = {l, t, r, b} is what the panel shows.
// Every place has a far, a middle and a near plane. Far things have less contrast and thinner lines (air perspective).
import { smooth, ellipse, rect, round, band, scallop, star, dark, light, mix, lerp, move, scale, at } from './geom.js'
import { home, homes } from './home.js'
import { grove, coffeehouse } from './locations.js'
import { skyline } from './skyline.js'
import { drawObject } from './props.js'

const SKY = {
  day: ['#7cc8f2', '#d9f1fb'],
  morning: ['#9fd6ee', '#fdebc4'],
  sunset: ['#f2745f', '#ffd58a'],
  night: ['#1c2650', '#4a4f8c'],
  storm: ['#59687d', '#9aa7b5']
}
const S = (...p) => smooth(p, true, 5)
function kit(pen, v) {
  const night = v.time === 'night',
    far = (f, draw) => pen.with({ fade: Math.min(0.8, pen.fade + f), lw: pen.lw * 0.75 }, draw)
  const tint = c =>
    night ? mix(c, '#27305f', 0.52) : v.time === 'sunset' ? mix(c, '#ff9a5a', 0.16) : v.time === 'storm' ? mix(c, '#5d6b80', 0.3) : c
  const P = (pts, c, o = {}) => pen.shape(pts, v.outdoor ? tint(c) : v.lights === false ? tint(c) : c, { role: 'bg', shade: 0, ...o }),
    s = (p, w = 0.7, c) => pen.stroke(p, w, { taper: [0.5, 0.5], ...(c ? { color: c, role: 'bg' } : {}) })
  const W = v.r - v.l,
    wide = (y0, y1, c, o) =>
      P(
        [
          [v.l - 20, y0],
          [v.r + 20, y0],
          [v.r + 20, y1],
          [v.l - 20, y1]
        ],
        c,
        o
      )
  const each = (step, draw, off = 0) => {
    for (let i = Math.floor((v.l - step) / step); i * step + off < v.r + step; i++) draw(i * step + off, i)
  }
  const R = i => {
    const x = Math.sin(i * 127.1 + v.seed * 3.7) * 43758.5
    return x - Math.floor(x)
  }
  const sky = (h = -60) => {
    const g = SKY[v.time] ?? SKY.day,
      st = pen.style
    const q = [
      [v.l - 9, v.t - 9],
      [v.r + 9, v.t - 9],
      [v.r + 9, h + 9],
      [v.l - 9, h + 9]
    ]
    if (['flat', 'wash', 'pencil'].includes(st.fill) && !st.halftone && !st.negative && st.eyes !== 'pie')
      pen.path([pen.to(q)], { gradient: g.map(c => pen.color(c, 'bg')) })
    else pen.blot(q, night ? g[0] : g[1], 1, 'bg')
    if (st.halftone && !night) pen.path([pen.to(q)], { pattern: 'dots', pitch: 9, r: 2.6, color: st.color('#7cc7f2', 'bg') })
    if (night) {
      each(64, (x, i) => {
        const y = v.t + R(i) * Math.min(300, h - v.t) * 0.9
        pen.raw(star(x + R(i + 9) * 40, y, 3 + R(i + 4) * 4, 0.3, 4), '#fff7d0')
      })
      const mx = v.l + W * 0.8,
        my = v.t + Math.min(80, (h - v.t) * 0.28)
      pen.raw(ellipse(mx, my, 28, 28), '#fff3c4')
      pen.blot(ellipse(mx - 11, my - 5, 25, 25), g[0], 1, 'bg')
    } else if (v.time === 'sunset') {
      pen.raw(ellipse(v.l + W * 0.72, h - 26, 58, 58), '#fff1b8')
    } else if (v.time !== 'storm')
      (cloud(v.l + W * 0.2 + v.pan * 0.2, v.t + (h - v.t) * 0.28, 1), cloud(v.l + W * 0.78 + v.pan * 0.2, v.t + (h - v.t) * 0.42, 0.75))
    if (v.time === 'storm') for (let i = 0; i < 4; i++) cloud(v.l + (W * (i + 0.3)) / 4, v.t + 26 + R(i) * 30, 1.5, '#6c7889')
  }
  const cloud = (x, y, k = 1, c = '#ffffff') =>
    pen.shape(
      S(
        [x - 62 * k, y + 14 * k],
        [x - 52 * k, y - 8 * k],
        [x - 26 * k, y - 14 * k],
        [x - 6 * k, y - 34 * k],
        [x + 26 * k, y - 22 * k],
        [x + 42 * k, y - 8 * k],
        [x + 64 * k, y + 2 * k],
        [x + 56 * k, y + 16 * k],
        [x, y + 18 * k]
      ),
      c,
      { role: 'white', shade: 0, line: 0.5 }
    )
  const hills = (y, h, c, step = 260, off = 0) => {
    const p = []
    each(step / 2, (x, i) => p.push([x, y - (i % 2 ? h * (0.75 + R(i + off) * 0.4) : h * 0.22)]), off)
    P([...smooth(p, false, 6), [v.r + 60, y + 60], [v.l - 60, y + 60]], c)
  }
  const obj = (name, x, y = 0, k = 1, c) =>
    v.skip?.includes(name)
      ? null
      : pen.in(at(move(x, y), scale(k)), () => {
          const old = pen.style
          drawObject(pen, name, c)
          pen.style = old
        })
  const wall = (c, floor, line = -52, base = true) => {
    wide(v.t - 20, line, c)
    wide(line, v.b + 20, floor)
    if (base) wide(line - 13, line, light(c, 0.45), { line: 0.7 })
  }
  const windowAt = (x, y, w, h, curtains) => {
    P(rect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16), '#fdfaf2')
    const g = SKY[v.time] ?? SKY.day
    P(rect(x - w / 2, y - h / 2, w, h), night ? g[0] : g[1], { line: 0.6 })
    if (night) pen.raw(ellipse(x + w * 0.2, y - h * 0.2, 11, 11), '#fff3c4')
    else pen.clip(rect(x - w / 2, y - h / 2, w, h), () => cloud(x + w * 0.1, y - h * 0.05, 0.6))
    s(
      [
        [x, y - h / 2],
        [x, y + h / 2]
      ],
      1.3,
      '#fdfaf2'
    )
    s(
      [
        [x - w / 2, y],
        [x + w / 2, y]
      ],
      1.3,
      '#fdfaf2'
    )
    if (curtains)
      for (const k of [-1, 1])
        P(
          S(
            [x + k * (w / 2 + 16), y - h / 2 - 18],
            [x + k * w * 0.16, y - h / 2 - 18],
            [x + k * w * 0.34, y],
            [x + k * w * 0.42, y + h / 2 + 22],
            [x + k * (w / 2 + 20), y + h / 2 + 22]
          ),
          curtains
        )
  }
  const picture = (x, y, w, h, c) => {
    P(rect(x - w / 2, y - h / 2, w, h), '#a9713f')
    P(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12), c, { line: 0.5 })
    pen.clip(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12), () => {
      P(S([x - w, y + h], [x - w * 0.2, y], [x + w * 0.2, y + h * 0.2], [x + w, y + h]), dark(c, 0.25), { line: 0 })
      P(ellipse(x + w * 0.2, y - h * 0.2, h * 0.1), '#fff3c4', { line: 0 })
    })
  }
  const books = (x, y, w, h, seed = 0) => {
    let q = x
    let i = seed
    const C = ['#c9564c', '#4a78c4', '#e0a93b', '#4f9b6a', '#8a62b5', '#e8dcc0', '#d97f4a']
    while (q < x + w - 9) {
      const bw = 9 + R(i) * 9,
        bh = h * (0.62 + R(i + 50) * 0.33)
      P(rect(q, y - bh, Math.min(bw, x + w - q), bh), C[Math.floor(R(i + 90) * 7)], { line: 0.5 })
      q += bw
      i++
    }
  }
  const shelf = (x, top, w, rows, rh, fill = books) => {
    P(rect(x - 8, top - 8, w + 16, rows * rh + 16), '#a9713f')
    for (let i = 0; i < rows; i++) {
      P(rect(x, top + i * rh, w, rh - 9), '#6b442a', { line: 0.5 })
      fill(x + 3, top + (i + 1) * rh - 9, w - 6, rh - 14, i * 31 + Math.abs(Math.round(x)))
    }
  }
  const trees = (y, h, c, step = 90) =>
    each(step, (x, i) => {
      const k = 0.8 + R(i) * 0.5
      P(scallop(ellipse(x + R(i + 7) * 30, y - h * k * 0.6, step * 0.62, h * k * 0.62), 9, 9), c, { line: 0.7 })
    })
  const grass = (y, c) =>
    each(74, (x, i) => {
      const q = y + R(i) * Math.max(8, (v.b - y) * 0.85)
      s(
        [
          [x - 6, q],
          [x - 9, q - 11]
        ],
        0.6,
        c
      )
      s(
        [
          [x, q],
          [x, q - 14]
        ],
        0.6,
        c
      )
      s(
        [
          [x + 6, q],
          [x + 9, q - 10]
        ],
        0.6,
        c
      )
    })
  const buildings = (y, hs, c, step = 120, lit = 0.5, off = 0) =>
    each(step, (x, i) => {
      const h = hs * (0.55 + R(i + off) * 0.6),
        w = step * (0.8 + R(i + 3) * 0.16),
        col = mix(c, ['#c98b7a', '#8fa7c4', '#d8c29a'][Math.abs(i) % 3], 0.35)
      P(rect(x, y - h, w, h), col, { line: 0.8 })
      for (let a = 0; a < Math.floor(h / 34) - 0; a++)
        for (let b = 0; b < 3; b++) {
          const on = night && R(i * 9 + a * 5 + b) < lit
          P(rect(x + w * (0.14 + b * 0.27), y - h + 13 + a * 34, w * 0.17, 17), on ? '#ffe28a' : night ? '#3b4377' : light(col, 0.5), {
            line: 0
          })
        }
    })
  return {
    far,
    P,
    s,
    W,
    wide,
    each,
    R,
    sky,
    cloud,
    hills,
    obj,
    wall,
    windowAt,
    picture,
    books,
    shelf,
    trees,
    grass,
    buildings,
    night,
    v,
    pen,
    tint
  }
}
const boards = (k, y0, c) => {
  for (let i = 0; i < 5; i++) {
    const y = lerp(y0, Math.max(k.v.b, y0 + 60), (i / 5) ** 1.5)
    k.s(
      [
        [k.v.l, y],
        [k.v.r, y]
      ],
      0.5,
      dark(c, 0.16)
    )
  }
}

export const SCENES = {
  livingRoom: k => {
    k.wall('#f3d9b1', '#c99566')
    boards(k, -44, '#c99566')
    k.windowAt(-210, -268, 116, 128, '#d97862')
    k.picture(150, -292, 92, 68, '#8fc7d8')
    k.picture(238, -272, 56, 74, '#e8a77c')
    k.far(0.06, () => {
      k.obj('sofa', 170, -34, 1.05)
      k.obj('lamp', -330, -34, 1.05)
      k.obj('plant', 372, -34, 1.35)
    })
    k.P(ellipse(0, 26, 330, 42), '#b85b52')
  },
  kitchen: k => {
    k.wall('#cfe6dc', '#e6d6bd')
    k.each(74, (x, i) =>
      k.s(
        [
          [x, -44],
          [x * 1.4, k.v.b + 20]
        ],
        0.5,
        '#cbb898'
      )
    )
    for (const x of [-320, -190, 130, 260])
      (k.P(rect(x, -392, 122, 104), '#e98f6b'), k.P(ellipse(x + (x < 0 ? 106 : 16), -308, 4, 4), '#fff3d6', { line: 0.5 }))
    k.windowAt(0, -300, 128, 112, '#f6d06f')
    k.P(rect(-420, -168, 840, 116), '#f2b186')
    for (let x = -420; x < 400; x += 105) k.P(rect(x + 6, -146, 93, 84), '#e98f6b', { line: 0.6 })
    k.P(rect(-430, -182, 860, 17), '#fdf6ea')
    k.P(round(172, -252, 74, 68, 6), '#8c97a4')
    k.P(round(179, -243, 48, 50, 3), '#3b4354', { line: 0.5 })
    k.P(S([-150, -182], [-146, -218], [-96, -218], [-92, -182]), '#d9443c')
    k.P(rect(-318, -452, 116, 402), '#dfe9ef')
    k.s(
      [
        [-318, -300],
        [-202, -300]
      ],
      0.9
    )
    k.s(
      [
        [-216, -290],
        [-216, -230]
      ],
      1.6
    )
  },
  bedroom: k => {
    k.wall(k.night ? '#5b6496' : '#cfd6f2', '#d3a67a')
    boards(k, -44, '#d3a67a')
    k.windowAt(150, -280, 126, 134, '#8fa1e0')
    k.picture(-60, -300, 74, 58, '#f3b6c4')
    k.far(0.05, () => {
      k.obj('bed', -200, -30, 1.35)
      k.obj('lamp', 330, -30, 0.92)
    })
    k.P(ellipse(60, 28, 240, 34), '#8fa1e0')
  },
  bathroom: k => {
    k.wall('#d8f0f0', '#a9cfd6')
    k.each(58, x =>
      k.s(
        [
          [x, k.v.t],
          [x, -52]
        ],
        0.4,
        '#a9d3d6'
      )
    )
    for (let y = -52; y > k.v.t; y -= 58)
      k.s(
        [
          [k.v.l, y],
          [k.v.r, y]
        ],
        0.4,
        '#a9d3d6'
      )
    k.P(round(-62, -372, 124, 146, 14), '#f5e4c2')
    k.P(round(-52, -362, 104, 126, 9), '#c2e8f4', { line: 0.5 })
    k.P(S([-78, -188], [78, -188], [52, -142], [-52, -142]), '#ffffff')
    k.P(rect(-14, -142, 28, 92), '#ffffff')
    k.P(round(180, -132, 330, 92, 36), '#ffffff')
    k.s(
      smooth(
        [
          [210, -132],
          [210, -350],
          [262, -350]
        ],
        false
      ),
      1.6
    )
  },
  office: k => {
    k.wall('#dde3ea', '#9aa7b8')
    for (const x of [-250, 30]) k.windowAt(x, -286, 220, 142)
    k.far(0.05, () => {
      k.obj('desk', 230, -30, 1.1)
      k.obj('computer', 236, -148, 1.1)
      k.obj('plant', -370, -30, 1.45)
    })
    k.P(rect(-150, -150, 6, 100), '#7d8899')
    k.P(round(-180, -180, 150, 90, 6), '#b9c4d2', { line: 0.7 })
  },
  classroom: k => {
    k.wall('#f0e2c0', '#c99a69')
    boards(k, -44, '#c99a69')
    k.P(rect(-218, -372, 436, 186), '#a9713f')
    k.P(rect(-206, -360, 412, 162), '#3f7a62', { line: 0.6 })
    for (const [a, b] of [
      [
        [-170, -320],
        [-96, -320]
      ],
      [
        [-170, -292],
        [-60, -292]
      ],
      [
        [40, -320],
        [150, -320]
      ]
    ])
      k.s([a, b], 1, '#eef7ee')
    k.s([...ellipse(96, -262, 30, 30), [126, -262]], 0.9, '#eef7ee')
    k.P(ellipse(300, -352, 27, 27), '#ffffff')
    k.s(
      [
        [300, -352],
        [300, -370]
      ],
      1
    )
    k.s(
      [
        [300, -352],
        [312, -346]
      ],
      1
    )
    k.windowAt(-330, -270, 116, 150)
    k.far(0.05, () => {
      k.obj('desk', 270, -28, 0.9)
      k.obj('books', 300, -125, 0.8)
    })
  },
  cafe: k => {
    if (k.pen.style.dramatic) return coffeehouse(k)
    k.wall('#8a5b45', '#c79b72')
    boards(k, -44, '#c79b72')
    k.windowAt(-190, -268, 220, 156)
    k.P(rect(70, -388, 210, 124), '#2f2a30')
    for (let i = 0; i < 4; i++)
      (k.s(
        [
          [92, -362 + i * 24],
          [180 + (i % 2) * 34, -362 + i * 24]
        ],
        0.9,
        '#f7ecd6'
      ),
        k.s(
          [
            [236, -362 + i * 24],
            [258, -362 + i * 24]
          ],
          0.9,
          '#ffd23f'
        ))
    for (const x of [-300, -80, 150, 340]) {
      k.s(
        [
          [x, k.v.t],
          [x, -412]
        ],
        0.8
      )
      k.P(S([x - 30, -396], [x - 12, -420], [x + 12, -420], [x + 30, -396]), '#ffc95c')
    }
    k.P(rect(60, -156, 420, 108), '#a96f4e')
    k.P(rect(48, -170, 440, 16), '#f3dfc0')
    k.obj('coffee', 120, -168, 1)
    k.obj('cake', 214, -170, 0.7)
    k.obj('plant', -376, -34, 1.2)
  },
  library: k => {
    k.wall('#c7a37d', '#8d5f45')
    boards(k, -44, '#8d5f45')
    k.each(236, (x, i) => k.shelf(x, -470, 200, 5, 82), 18)
    k.P(ellipse(0, 30, 300, 40), '#4f7a62')
  },
  hospital: k => {
    k.wall('#e3f3f1', '#c3dbe0')
    k.wide(-150, -138, '#7cc4bd', { line: 0 })
    k.windowAt(200, -286, 150, 126, '#9ad3cd')
    k.P(round(-90, -372, 76, 76, 8), '#ffffff')
    k.P(
      [
        [-60, -362],
        [-44, -362],
        [-44, -342],
        [-24, -342],
        [-24, -326],
        [-44, -326],
        [-44, -306],
        [-60, -306],
        [-60, -326],
        [-80, -326],
        [-80, -342],
        [-60, -342]
      ],
      '#e2574c',
      { line: 0.4 }
    )
    k.far(0.05, () => k.obj('bed', -230, -30, 1.3))
    k.s(
      [
        [-20, -38],
        [-20, -300]
      ],
      1.3
    )
    k.P(S([-36, -300], [-4, -300], [-8, -250], [-32, -250]), '#cdeefa')
  },
  lab: k => {
    k.wall('#cfd8e6', '#8c9ab0')
    k.shelf(-330, -390, 190, 3, 78, (x, y, w, h, q) => {
      for (let i = 0; i < 4; i++) {
        const X = x + 20 + i * 46,
          c = ['#7ee08a', '#ff8ab0', '#7cc8f2', '#ffd45c'][Math.abs(i + q) % 4]
        k.P(S([X - 5, y - h * 0.9], [X + 5, y - h * 0.9], [X + 5, y - h * 0.5], [X + 15, y], [X - 15, y], [X - 5, y - h * 0.5]), c, {
          line: 0.6
        })
      }
    })
    k.P(round(40, -390, 230, 150, 8), '#2c3a55')
    k.s(
      smooth(
        Array.from({ length: 14 }, (_, i) => [56 + i * 15, -314 + (i % 3 ? 0 : i % 2 ? -34 : 26)]),
        false
      ),
      1,
      '#7ee08a'
    )
    k.P(rect(-420, -164, 860, 112), '#b7c3d4')
    k.P(rect(-430, -178, 880, 16), '#f0f4f8')
    k.obj('computer', 300, -178, 1)
    for (const [x, c] of [
      [90, '#7ee08a'],
      [150, '#ff8ab0']
    ])
      k.P(S([x - 6, -238], [x + 6, -238], [x + 6, -216], [x + 24, -178], [x - 24, -178], [x - 6, -216]), c)
  },
  shop: k => {
    k.wall('#fbe3c5', '#d8dde4')
    k.each(74, x =>
      k.s(
        [
          [x, -44],
          [x * 1.35, k.v.b + 20]
        ],
        0.5,
        '#b9c1cb'
      )
    )
    k.each(
      280,
      x =>
        k.shelf(x, -400, 236, 4, 88, (a, y, w, h, q) => {
          for (let i = 0; i * 31 < w - 20; i++) {
            const c = ['#e2574c', '#4aa3df', '#ffd23f', '#5fae5b', '#f58ab0'][Math.abs(i + q) % 5]
            i % 2
              ? k.P(round(a + i * 31, y - h * 0.7, 24, h * 0.7, 5), c, { line: 0.6 })
              : k.P(rect(a + i * 31, y - h * 0.55, 26, h * 0.55), c, { line: 0.6 })
          }
        }),
      20
    )
  },
  gym: k => {
    k.wall('#d5dbe6', '#6f7d92')
    k.wide(-250, -226, '#ee8a34', { line: 0 })
    k.P(rect(-300, -372, 260, 196), '#c6e4f0')
    k.s(
      [
        [-270, -200],
        [-170, -350]
      ],
      0.8,
      '#ffffff'
    )
    k.P(rect(90, -172, 280, 10), '#4a5568')
    for (const x of [110, 190, 270, 344]) {
      k.P(ellipse(x, -192, 21, 21), '#2f3646')
      k.P(ellipse(x, -192, 7, 7), '#aeb8c6', { line: 0.5 })
    }
    for (const x of [104, 348]) k.P(rect(x, -166, 11, 118), '#4a5568')
  },
  stage: k => {
    k.wide(k.v.t - 20, -40, '#4b2a5e')
    k.wide(-40, k.v.b + 20, '#a4683f')
    boards(k, -36, '#a4683f')
    for (const x of [-150, 150])
      k.pen.raw(
        [
          [x * 1.5 - 14, k.v.t - 10],
          [x * 1.5 + 14, k.v.t - 10],
          [x * 0.3 + 120, 20],
          [x * 0.3 - 120, 20]
        ],
        '#fff2b0',
        0.24
      )
    const c = '#b52f3f'
    k.each(56, (x, i) => {
      if (Math.abs(x) > k.W * 0.3)
        k.P(
          S([x - 32, k.v.t - 30], [x + 32, k.v.t - 30], [x + 26, -120], [x + 34, -14], [x - 34, -14], [x - 26, -120]),
          i % 2 ? c : dark(c, 0.15)
        )
    })
    k.each(110, x =>
      k.P(S([x - 62, k.v.t - 40], [x + 62, k.v.t - 40], [x + 46, k.v.t + 34], [x, k.v.t + 56], [x - 46, k.v.t + 34]), '#cf4152')
    )
  },
  bus: k => {
    k.wide(k.v.t - 20, k.v.b + 20, '#e9c65a')
    k.each(
      190,
      x => {
        k.P(round(x, -372, 164, 170, 16), SKY[k.v.time]?.[1] ?? '#d9f1fb')
        k.pen.clip(round(x, -372, 164, 170, 16), () => k.buildings(-200, 120, '#b7c0cf', 60))
      },
      13
    )
    k.wide(-404, -394, '#9aa3b0', { line: 0.6 })
    k.each(95, x => {
      k.s(
        [
          [x, -394],
          [x, -368]
        ],
        1,
        '#5b6472'
      )
      k.s([...ellipse(x, -355, 11, 13), [x + 11, -355]], 1.2, '#5b6472')
    })
    k.wide(-42, k.v.b + 20, '#7b8594')
    k.each(200, x => k.P(round(x, -150, 118, 108, 18), '#4a78c4'), 36)
  },
  street: k => {
    k.sky(-120)
    k.far(0.2, () => k.buildings(-60, 330, '#a9b7cc', 104, 0.4, 40))
    k.each(
      262,
      (x, i) => {
        const c = ['#e39a78', '#8fb8c9', '#e8c777', '#b99ad0'][Math.abs(i) % 4]
        k.P(rect(x, -430, 246, 384), c)
        for (const a of [26, 142]) {
          k.P(rect(x + a, -398, 74, 92), k.night ? '#ffe28a' : '#d6eef8')
          k.s(
            [
              [x + a + 37, -398],
              [x + a + 37, -306]
            ],
            0.8,
            '#fdfaf2'
          )
          k.P(rect(x + a - 7, -306, 88, 9), '#fdfaf2', { line: 0.5 })
        }
        k.P(
          [
            [x + 8, -256],
            [x + 238, -256],
            [x + 254, -212],
            [x - 8, -212]
          ],
          i % 2 ? '#d9443c' : '#3f8f7a'
        )
        for (let q = 0; q < 4; q += 1)
          k.P(
            [
              [x + 36 + q * 58, -256],
              [x + 64 + q * 58, -256],
              [x + 64 + q * 60, -212],
              [x + 32 + q * 60, -212]
            ],
            '#fdf6ea',
            { line: 0 }
          )
        k.P(rect(x + 22, -198, 124, 106), k.night ? '#ffeeb0' : '#cfeaf4')
        k.P(rect(x + 168, -198, 56, 152), '#6b442a')
        k.P(ellipse(x + 178, -118, 4, 4), '#ffd23f', { line: 0.4 })
      },
      -140
    )
    k.wide(-46, 66, '#c9ccd3')
    k.each(130, x =>
      k.s(
        [
          [x, -46],
          [x * 1.12, 66]
        ],
        0.5,
        '#a3a7b0'
      )
    )
    k.wide(66, k.v.b + 40, '#6d7480')
  },
  city: k => {
    if (k.pen.style.dramatic) return skyline(k, false)
    k.sky(-60)
    k.far(0.35, () => k.buildings(-30, 470, '#9fb0c9', 84, 0.5, 11))
    k.far(0.12, () => k.buildings(-20, 330, '#8a9cba', 124, 0.6, 70))
    k.wide(-88, -44, '#b9877a')
    k.each(52, x =>
      k.s(
        [
          [x, -88],
          [x, -44]
        ],
        0.5,
        '#94685d'
      )
    )
    k.wide(-98, -84, '#d8a797')
    k.wide(-44, k.v.b + 20, '#a7a3ad')
    k.P(rect(250, -190, 74, 104), '#8c97a4')
    k.P(S([244, -190], [287, -226], [330, -190]), '#6f7b8a')
  },
  park: k => {
    if (k.pen.style.dramatic) return grove(k, true)
    k.sky(-90)
    k.far(0.3, () => k.hills(-70, 110, '#8cc27a'))
    k.far(0.12, () => k.trees(-70, 130, '#74b56a', 110))
    k.wide(-74, k.v.b + 20, '#9bd07c')
    k.P(
      S([k.v.l - 60, 10], [-120, -40], [60, -58], [130, -62], [90, -36], [40, 20], [120, k.v.b + 60], [k.v.l - 60, k.v.b + 60]),
      '#efd9a7',
      { line: 0.5 }
    )
    k.obj('tree', -285, -46, 1.45)
    k.obj('bench', 210, -40, 0.95)
    k.obj('bush', 360, -52, 1.1)
    k.grass(-30, '#6aa958')
  },
  forest: k => {
    if (k.pen.style.dramatic) return grove(k, false)
    k.sky(-60)
    k.far(0.4, () => k.each(70, (x, i) => k.P(rect(x, k.v.t - 20, 15 + k.R(i) * 9, 640), '#7d9a86', { line: 0.4 })))
    k.wide(-70, k.v.b + 20, '#6fa05c')
    k.far(0.18, () =>
      k.each(150, (x, i) => {
        k.P(rect(x + k.R(i) * 50, k.v.t - 20, 30, -k.v.t - 30), '#7a5b45')
      })
    )
    k.each(
      330,
      (x, i) => {
        k.P(S([x - 34, -20], [x - 22, -160], [x - 26, k.v.t - 40], [x + 26, k.v.t - 40], [x + 22, -160], [x + 38, -20]), '#6b4a36')
        k.s(
          [
            [x - 6, -90],
            [x - 3, -190]
          ],
          0.8,
          '#523727'
        )
      },
      165
    )
    k.each(110, (x, i) => k.P(scallop(ellipse(x, k.v.t + 6, 88, 58 + k.R(i) * 26), 9, 12), i % 2 ? '#4f8f55' : '#5fa35f'))
    k.obj('bush', -330, -36, 1.2)
    k.obj('bush', 330, -30, 1)
    k.grass(-24, '#4f8a48')
  },
  beach: k => {
    k.sky(-150)
    const { v, R, pen } = k
    const wash = (points, c, opacity = 1) => pen.blot(points, k.tint(c), opacity, 'bg')
    // Headlands retreat into the haze behind the horizon.
    k.far(0.25, () =>
      k.each(
        570,
        (x, i) => {
          const y = -190 - R(i) * 45
          wash(
            [
              [x - 154, -148],
              [x - 92, -169],
              [x - 56, y + 5],
              [x - 30, y],
              [x - 17, y + 24],
              [x + 24, y + 29],
              [x + 70, -163],
              [x + 117, -149]
            ],
            '#57688d'
          )
        },
        -165
      )
    )
    for (const [y, c] of [
      [-150, '#145577'],
      [-131, '#299eb2'],
      [-101, '#60cbbd']
    ])
      wash(rect(v.l - 20, y, v.r - v.l + 40, -46 - y), c)
    const sun = v.l + (v.r - v.l) * (k.night ? 0.8 : 0.72)
    for (let i = 0; i < 10; i++) {
      const y = -148 + i * 8 + R(i) * 3
      k.each(92, (x, j) => {
        const dx = x + R(i * 51 + j) * 91
        wash(
          [
            [dx, y],
            [dx + 11, y - 2],
            [dx + 18 + R(j - i) * 36, y]
          ],
          '#e2ffff',
          0.63
        )
      })
      if (v.time === 'sunset' || k.night) {
        const x = sun + (R(i) - 0.5) * 55,
          w = 46 - i * 3
        pen.raw(
          [
            [x - w, y],
            [x + 6, y - 3],
            [x + w, y],
            [x, y + 2]
          ],
          '#fff3cc',
          0.82
        )
      }
    }
    // Continuous shoreline even when the camera crops into a small part of the beach.
    const edge = []
    k.each(64, x => edge.push([x, -66 + 10 * Math.sin(x / 79) + 4 * Math.sin(x / 23)]))
    const coast = smooth(edge, false, 4)
    for (const [dy, c] of [
      [-8, '#ecffff'],
      [0, '#d5ae76'],
      [14, '#f8dea0']
    ])
      wash([...coast.map(([x, y]) => [x, y + dy]), [v.r + 90, v.b + 20], [v.l - 90, v.b + 20]], c)
    k.each(79, (x, i) => {
      const y = -23 + R(i) * 63
      for (let j = 0; j < 3; j++) wash(ellipse(x + j * 7, y + R(i + j) * 8, 3 - j * 0.7, 1.2, 8), '#ac7448')
    })
    wash(ellipse(305, -19, 83, 8), '#975638', 0.42)
    k.P(S([225, -22], [235, -139], [283, -295], [298, -296], [263, -150], [256, -22]), '#95563a')
    for (let i = 0; i < 9; i++) {
      const t = i / 10,
        x = 242 + 47 * t * t,
        y = -36 - 28 * i
      k.s(
        [
          [x - 11 + 5 * t, y],
          [x + 8, y + 4]
        ],
        1,
        '#e8ac65'
      )
    }
    for (const [dx, dy, arch] of [
      [-130, -42, 58],
      [56, -66, 40],
      [144, 0, 58],
      [-166, 28, 58],
      [82, 83, 48],
      [-61, 100, 40]
    ]) {
      const point = (t, d) => [290 + dx * t, -294 + dy * t - arch * 4 * t * (1 - t) + d * Math.sin(Math.PI * t)]
      const leaf = [point(0, 0), point(0.22, -12), point(0.5, -16), point(0.8, -9), point(1, 0)]
      for (let j = 9; j > 0; j--) leaf.push(point(j / 10, 21), point(j / 10 - 0.065, j % 3 ? 11 : 1))
      k.P(leaf, dy < 0 ? '#509963' : '#196451')
      k.s(smooth([point(0, 0), point(0.36, -3), point(0.8, 0)], false), 1, '#afcf77')
    }
  },
  mountain: k => {
    k.sky(-90)
    const { pen, R } = k
    // Scale a whole ridge around its summit so the snow, rock faces and gullies stay registered.
    k.far(0.14, () =>
      k.each(
        341,
        (x, i) => {
          const h = 265 + R(i + 5) * 163
          const ridge = points => points.map(([u, v]) => [x + u * (0.85 + R(i + 2) * 0.45), -h + (v * (h - 52)) / 300])
          const rock = (points, c) => pen.blot(ridge(points), k.tint(c), 1, 'bg')
          const crest = [
            [-285, 300],
            [-166, 181],
            [-131, 160],
            [-97, 94],
            [-78, 100],
            [-50, 53],
            [-38, 51],
            [0, 0],
            [47, 63],
            [67, 71],
            [123, 167],
            [141, 153],
            [205, 243],
            [291, 300]
          ]
          k.P(ridge(crest), '#7785a1')
          rock([...crest.slice(7), [60, 300], [12, 188], [34, 210], [-16, 99], [6, 74]], '#354369')
          rock(
            [...crest.slice(3, 10), [99, 126], [48, 83], [55, 111], [12, 54], [4, 91], [-8, 65], [-58, 134], [-42, 84], [-88, 136]],
            '#fffafa'
          )
          rock(
            [
              [0, 0],
              [47, 63],
              [67, 71],
              [99, 126],
              [48, 83],
              [55, 111],
              [12, 54]
            ],
            '#afc9e4'
          )
          for (let j = 0; j < 7; j++) {
            const u = -35 - j * 14,
              v = 108 + j * 11 + R(j + i) * 31
            rock(
              [
                [u, v],
                [u - 25, v + 60],
                [u - 23, v + 45],
                [u - 65, v + 92]
              ],
              '#516186'
            )
          }
        },
        -50
      )
    )
    k.far(0.12, () => k.hills(-54, 98, '#426971', 365))
    // Staggered tree line and a path narrowing into the pass.
    k.each(19, (x, i) => {
      const h = 18 + R(i) * 40 + 14 * Math.cos(x / 86)
      pen.blot(
        [
          [x - 24, -54],
          [x - 6, -60 - h * 0.6],
          [x - 11, -58 - h * 0.5],
          [x, -64 - h],
          [x + 21, -54]
        ],
        k.tint('#214b51'),
        1,
        'bg'
      )
    })
    k.wide(-60, k.v.b + 20, '#87b075')
    k.P(S([-74, -60], [36, -37], [-52, 10], [-180, 110], [12, 110], [16, 25], [89, -34], [-50, -60]), '#e0c496', { line: 0 })
    for (const [x, y, scale] of [
      [-352, -37, 1.13],
      [-264, -24, 0.78],
      [317, -40, 0.83],
      [385, -16, 1.26]
    ]) {
      pen.blot(ellipse(x + 18, y, 67 * scale, 9 * scale), k.tint('#39614e'), 0.55, 'bg')
      pen.with({ fade: pen.fade * 0.12 }, () => k.obj('pine', x, y, scale))
    }
    k.obj('rock', -190, -22, 0.9)
    k.grass(-30, '#5f9a55')
  },
  desert: k => {
    k.sky(-90)
    k.far(0.25, () => {
      k.hills(-70, 60, '#d9a066', 420)
      k.P(
        [
          [-330, -70],
          [-310, -210],
          [-210, -214],
          [-186, -70]
        ],
        '#cf8a5a'
      )
    })
    k.wide(-74, k.v.b + 20, '#f0c987')
    for (const [x, q] of [
      [-280, 1.2],
      [300, 1]
    ]) {
      k.P(round(x - 17 * q, -200 * q, 34 * q, 176 * q, 17 * q), '#5f9d63')
      for (const a of [-1, 1])
        k.P(
          S(
            [x + a * 14 * q, -92 * q],
            [x + a * 48 * q, -92 * q],
            [x + a * 52 * q, -146 * q],
            [x + a * 34 * q, -146 * q],
            [x + a * 30 * q, -114 * q],
            [x + a * 14 * q, -114 * q]
          ),
          '#5f9d63'
        )
    }
    k.obj('rock', 190, -34, 0.8, '#c9a07a')
  },
  sertao: k => {
    k.sky(-90)
    k.far(0.2, () => k.hills(-66, 90, '#cf9a5f', 380))
    k.wide(-74, k.v.b + 20, '#e0a35e')
    for (const [x, h] of [
      [-300, 250],
      [-262, 180],
      [322, 230]
    ]) {
      k.P(round(x - 11, -h, 22, h - 30, 11), '#5d8f4e')
      for (const [a, y, l] of [
        [-1, 0.55, 70],
        [1, 0.42, 90]
      ])
        k.P(
          S(
            [x + a * 8, -h * y],
            [x + a * 32, -h * y - 6],
            [x + a * 34, -h * y - l],
            [x + a * 20, -h * y - l],
            [x + a * 18, -h * y - 24],
            [x + a * 8, -h * y - 18]
          ),
          '#5d8f4e'
        )
    }
    k.P(rect(120, -190, 150, 142), '#f3e2c0')
    k.P(
      [
        [102, -186],
        [195, -246],
        [288, -186]
      ],
      '#c9643f'
    )
    k.P(rect(178, -126, 38, 78), '#3f7a8a')
    k.P(rect(232, -146, 24, 28), '#3f7a8a')
    for (let i = 0; i < 6; i++)
      k.s(
        [
          [k.v.l + k.R(i) * k.W, 8 + i * 9],
          [k.v.l + k.R(i) * k.W + 34, 13 + i * 9]
        ],
        0.6,
        '#b87a3e'
      )
  },
  farm: k => {
    k.sky(-90)
    k.far(0.25, () => k.hills(-70, 90, '#a5c977'))
    k.wide(-74, k.v.b + 20, '#b8d272')
    k.P(rect(-350, -236, 196, 186), '#c9443c')
    k.P(
      [
        [-366, -232],
        [-330, -302],
        [-252, -346],
        [-174, -302],
        [-138, -232]
      ],
      '#a5362f'
    )
    k.P(rect(-288, -150, 72, 100), '#fdf6ea')
    k.s(
      [
        [-286, -148],
        [-218, -52]
      ],
      1.2,
      '#c9443c'
    )
    k.s(
      [
        [-218, -148],
        [-286, -52]
      ],
      1.2,
      '#c9443c'
    )
    k.each(92, x => {
      if (x > -130) k.P(rect(x, -112, 11, 76), '#f6efe0')
    })
    for (const y of [-98, -70])
      k.P(
        [
          [-120, y],
          [k.v.r + 20, y],
          [k.v.r + 20, y + 10],
          [-120, y + 10]
        ],
        '#f6efe0'
      )
    k.grass(-28, '#8aae4c')
  },
  snow: k => {
    k.sky(-90)
    k.far(0.35, () => k.hills(-66, 170, '#b9cbe3', 340))
    k.wide(-74, k.v.b + 20, '#f3f8fd')
    for (const [x, q] of [
      [-310, 1.4],
      [260, 1.15],
      [350, 1.4]
    ]) {
      k.obj('pine', x, -34, q)
      k.P(S([x - 20 * q, -34 - 206 * q], [x, -34 - 246 * q], [x + 20 * q, -34 - 206 * q], [x, -34 - 198 * q]), '#ffffff', { line: 0.4 })
    }
    k.far(0, () => k.obj('snowman', 150, -36, 0.8))
    k.each(120, (x, i) =>
      k.s(
        smooth(
          [
            [x, 10 + k.R(i) * 40],
            [x + 26, 4 + k.R(i) * 40],
            [x + 52, 10 + k.R(i) * 40]
          ],
          false
        ),
        0.5,
        '#b9cbe3'
      )
    )
  },
  space: k => {
    k.wide(k.v.t - 20, k.v.b + 20, '#1b1c40', { line: 0 })
    k.each(34, (x, i) => {
      const y = lerp(k.v.t, -40, k.R(i))
      k.pen.raw(star(x, y, 2 + k.R(i + 5) * 5, 0.3, 4), '#fff7d8')
    })
    const px = k.v.l + k.W * 0.78,
      py = lerp(k.v.t, 0, 0.3)
    k.P(ellipse(px, py, 62, 62), '#e78f5b', { shade: 0.8 })
    k.P(band(ellipse(px, py, 104, 22, 30, 12, 168), () => 6).pts, '#f7d9a0')
    k.P(ellipse(k.v.l + k.W * 0.18, lerp(k.v.t, 0, 0.22), 26, 26), '#7cc8e8', { shade: 0.8 })
    k.P(
      [
        ...smooth(
          [
            [k.v.l - 60, -34],
            [-160, -60],
            [60, -48],
            [220, -66],
            [k.v.r + 60, -36]
          ],
          false
        ),
        [k.v.r + 60, k.v.b + 30],
        [k.v.l - 60, k.v.b + 30]
      ],
      '#b9b4cc'
    )
    for (const [x, y, r] of [
      [-200, -20, 46],
      [180, 14, 62],
      [20, 40, 34]
    ])
      k.P(ellipse(x, y, r, r * 0.3), '#918ba9', { line: 0.6 })
  },
  underwater: k => {
    k.wide(k.v.t - 20, k.v.b + 20, '#3f9fc4', { line: 0 })
    for (const x of [-240, -40, 190])
      k.pen.raw(
        [
          [x, k.v.t - 10],
          [x + 60, k.v.t - 10],
          [x + 150, 40],
          [x - 10, 40]
        ],
        '#ffffff',
        0.12
      )
    k.wide(-46, k.v.b + 20, '#e6cf96')
    for (const [x, c] of [
      [-310, '#4fa866'],
      [-262, '#3f8f5f'],
      [300, '#4fa866'],
      [352, '#3f8f5f']
    ])
      k.P(
        band(
          smooth(
            [
              [x, -30],
              [x - 18, -110],
              [x + 16, -190],
              [x - 8, -270]
            ],
            false
          ),
          t => 13 * (1 - t * 0.85)
        ).pts,
        c
      )
    for (const [x, c] of [
      [230, '#ff7f6b'],
      [-190, '#f7a8c4']
    ])
      for (const a of [-34, 0, 32])
        k.P(
          band(
            [
              [x, -34],
              [x + a, -104 + Math.abs(a) * 0.4]
            ],
            () => 10
          ).pts,
          c
        )
    for (const [x, y, c, d] of [
      [-150, -350, '#ffc83f', 1],
      [210, -300, '#ff8a3d', -1],
      [60, -390, '#f58ab0', 1]
    ]) {
      k.P(
        [
          [x - d * 24, y],
          [x - d * 44, y - 15],
          [x - d * 44, y + 15]
        ],
        c
      )
      k.P(ellipse(x, y, 28, 17), c)
      k.pen.blot(ellipse(x + d * 14, y - 4, 3, 3, 8))
    }
    k.each(90, (x, i) => k.s([...ellipse(x, lerp(k.v.t, -60, k.R(i)), 6, 6, 14), [x + 6, lerp(k.v.t, -60, k.R(i))]], 0.6, '#e8fbff'))
  },
  castle: k => {
    k.wall('#9c97ab', '#7a7488', -52, false)
    for (let y = -52, i = 0; y > k.v.t - 40; y -= 44, i++) {
      k.s(
        [
          [k.v.l, y],
          [k.v.r, y]
        ],
        0.5,
        '#7d788e'
      )
      k.each(92, x =>
        k.s(
          [
            [x + (i % 2) * 46, y],
            [x + (i % 2) * 46, y - 44]
          ],
          0.5,
          '#7d788e'
        )
      )
    }
    for (const x of [-250, 250]) {
      k.P(S([x - 42, -190], [x - 42, -330], [x, -386], [x + 42, -330], [x + 42, -190]), SKY[k.v.time]?.[1] ?? '#d9f1fb')
      k.s(
        [
          [x, -382],
          [x, -190]
        ],
        1.2
      )
    }
    for (const x of [-120, 120]) {
      k.P(
        [
          [x - 34, k.v.t - 20],
          [x + 34, k.v.t - 20],
          [x + 34, -212],
          [x, -180],
          [x - 34, -212]
        ],
        '#a32f42'
      )
      k.P(star(x, -290, 20), '#ffd23f', { line: 0.5 })
    }
    k.P(
      [
        [-90, -52],
        [90, -52],
        [190, k.v.b + 30],
        [-190, k.v.b + 30]
      ],
      '#b8374a'
    )
  },
  cave: k => {
    k.wide(k.v.t - 20, k.v.b + 20, '#4d4560', { line: 0 })
    k.P(ellipse(0, -200, k.W * 0.36, 210), '#6d6484', { line: 0.5 })
    k.P(ellipse(0, -190, k.W * 0.24, 160), '#8b81a3', { line: 0.4 })
    k.each(76, (x, i) => {
      const h = 50 + k.R(i) * 100
      k.P(
        [
          [x - 36, k.v.t - 30],
          [x + 36, k.v.t - 30],
          [x, k.v.t + h]
        ],
        '#3b344c'
      )
    })
    k.wide(-46, k.v.b + 20, '#5d5472')
    k.obj('rock', -280, -20, 1.4, '#5d5472')
    k.obj('rock', 290, -24, 1.1, '#5d5472')
    for (const [x, c] of [
      [-210, '#7ce0e8'],
      [226, '#d58cf0']
    ])
      k.P(
        [
          [x - 16, -28],
          [x - 6, -96],
          [x + 6, -108],
          [x + 18, -30]
        ],
        c
      )
  },
  rooftop: k => (k.pen.style.dramatic ? skyline(k, true) : SCENES.city(k)),
  void: k => {
    k.wide(k.v.t - 20, k.v.b + 20, k.v.color ?? '#f6e3c5', { line: 0 })
  }
}
export const SCENE_NAMES = Object.keys(SCENES),
  TIMES = Object.keys(SKY)
export const OUTDOOR = ['street', 'city', 'rooftop', 'park', 'forest', 'beach', 'mountain', 'desert', 'sertao', 'farm', 'snow']
export function drawScene(pen, name, v) {
  v.outdoor = OUTDOOR.includes(name)
  const st = pen.style
  pen.with(
    {
      fade:
        st.dramatic && ['city', 'rooftop', 'park', 'forest', 'cafe', ...homes].includes(name)
          ? v.soft > 1
            ? 0.43
            : name === 'city' || name === 'rooftop'
              ? 0
              : 0.09
          : st.bgFade * (v.soft ?? 1),
      fadeTo: st.negative
        ? st.paper
        : v.time === 'night' && (v.outdoor || (st.dramatic && homes.includes(name)))
          ? st.fill === 'tone'
            ? '#3a3a42'
            : '#3a4478'
          : '#ffffff',
      lw: pen.lw * st.bgLine
    },
    () => (st.dramatic && homes.includes(name) ? home(kit(pen, v), name) : (SCENES[name] ?? SCENES.void)(kit(pen, v)))
  )
}
