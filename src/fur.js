// Tufts break the silhouette at the cheekbone. The muzzle and markings follow the turn.
import { smooth, ellipse, mix, dark, light, band } from './geom.js'

export const coats = {
  fox: { width: 1, jaw: 0.32, ear: 1.57, tuft: 0.28, blaze: 1 },
  wolf: { width: 1.06, jaw: 0.48, ear: 1.39, tuft: 0.25, blaze: 1 },
  dog: { width: 0.93, jaw: 0.53, tuft: 0.1 },
  cat: { width: 1.03, jaw: 0.42, ear: 1.36, tuft: 0.16, feline: true },
  tiger: { width: 1.08, jaw: 0.59, tuft: 0.22, feline: true },
  lion: { width: 1, jaw: 0.53, tuft: 0.16, feline: true },
  bear: { width: 1.04, jaw: 0.68, tuft: 0.1 },
  rabbit: { width: 0.94, jaw: 0.46, tuft: 0.11 }
}

export function furryHead(coat, yaw, open) {
  const x = yaw * 0.32,
    chin = 0.99 + open * 0.13
  function side(s) {
    const w = coat.width * s * (s * yaw > 0 ? 1 - Math.abs(yaw) * 0.13 : 1),
      t = coat.tuft * s
    if (coat.tuft <= 0.11)
      return [
        [w * 0.67, -0.83],
        [w, -0.25],
        [w, 0.22],
        [w * 0.92, 0.58],
        [x * 0.43 + coat.jaw * s, chin * 0.84],
        [x + s * 0.23, chin - 0.026]
      ]
    return [
      [w * 0.58, -0.86],
      [w * 0.94, -0.45],
      [w, -0.04],
      [w + t, 0.24, 1],
      [w * 0.98, 0.2, 1],
      [w + t * 0.84, 0.49, 1],
      [w * 0.87, 0.43, 1],
      [w * 0.86 + t * 0.5, 0.65, 1],
      [x * 0.52 + coat.jaw * s, chin * 0.82],
      [x + s * 0.17, chin - 0.035]
    ]
  }
  return smooth([[0, -1.02], ...side(1), [x, chin], ...side(-1).reverse()], true, 4)
}

export function pointedEars(pen, coat, c, yaw, ex) {
  for (const s of [-1, 1]) {
    const scale = s * (s * yaw > 0 ? 1 - 0.12 * Math.abs(yaw) : 1)
    const droop = Math.max(0, -ex.s) * 0.19
    const tip = coat.ear - droop,
      u = (coat.feline ? 1.03 : 0.95) + droop
    const shape = pts =>
      smooth(
        pts.map(([x, y, k]) => [scale * x - yaw * 0.1, y, k]),
        true,
        4
      )
    pen.shape(
      shape([
        [0.24, -0.72],
        [u * 0.8, -tip + 0.14],
        [u, -tip, 1],
        [1.05, -0.79],
        [0.93, -0.29]
      ]),
      c,
      { role: 'hair', shade: 0.5 }
    )
    pen.blot(
      shape([
        [0.48, -0.8],
        [u * 0.94, -tip + 0.16, 1],
        [0.92, -0.59],
        [0.74, -0.39]
      ]),
      mix(c, '#512446', 0.76)
    )
    pen.blot(
      shape([
        [0.53, -0.74],
        [u * 0.87, -tip + 0.32, 1],
        [0.78, -0.76, 1],
        [0.92, -0.95, 1],
        [0.8, -0.55]
      ]),
      '#ffb18a'
    )
    if (!coat.feline)
      pen.blot(
        shape([
          [u * 0.72, -tip + 0.23],
          [u, -tip, 1],
          [1.02, -tip + 0.37, 1],
          [0.93, -tip + 0.26, 1],
          [0.87, -tip + 0.33, 1]
        ]),
        pen.ink
      )
  }
}

export function coatPlanes(pen, look, coat, head, c2, yaw) {
  const c = look.skin,
    x = yaw * 0.4,
    mono = pen.style.fill === 'tone'
  const shadow = mono ? '#a3a3a3' : mix(c, '#441e46', 0.51)
  const cheek = mono ? '#ffffff' : c2
  pen.clip(head, () => {
    if (coat.blaze) {
      pen.blot(
        [
          [x - 0.38, -0.96],
          [x, -0.42],
          [x + 0.31, -0.88],
          [x + 0.19, -0.21],
          [x + 0.05, 0.24],
          [x - 0.08, 0.32],
          [x - 0.18, -0.32]
        ],
        shadow,
        0.67
      )
    }
    if (pen.style.shade) {
      pen.blot(
        [
          [0.06, -1.13],
          [1.42, -1.14],
          [1.42, 1.2],
          [-1.38, 1.2],
          [-1.21, 0.37],
          [x - 0.28, 0.65],
          [x + 0.31, 0.51],
          [x + 0.66, 0.18],
          [x + 0.47, -0.52]
        ],
        shadow
      )
      pen.blot(
        [
          [-1.3, 0.31],
          [-1.18, -1.2],
          [0.39, -1.25],
          [-0.54, -0.77],
          [-0.87, -0.49],
          [-0.97, -0.04]
        ],
        light(c, 0.66)
      )
    }
    const broad = coat.blaze || coat.feline
    const w = broad ? 1.42 : 0.62
    pen.blot(
      smooth([
        [-w, broad ? 0.09 : 0.61, 1],
        [x - 0.58, 0.38],
        [x - 0.34, 0.41],
        [x, 0.27],
        [x + 0.35, 0.41],
        [x + 0.63, 0.33],
        [w, broad ? 0.12 : 0.53, 1],
        [w + 0.1, 1.2],
        [-w - 0.1, 1.2]
      ]),
      cheek
    )
    if (pen.style.shade)
      pen.blot(
        [
          [x + 0.22, 0.94],
          [x + 0.5, 0.58],
          [x + 0.39, 0.66],
          [x + 0.51, 0.47],
          [1.36, 0.22],
          [1.38, 1.23],
          [-0.68, 1.23],
          [-0.77, 0.62],
          [x - 0.21, 0.92]
        ],
        shadow,
        0.44
      )
    if (look.stripes !== false && (look.species === 'tiger' || look.species === 'cat')) {
      const stripe = look.species === 'tiger' ? pen.ink : dark(c, 0.53)
      for (const u of [-0.42, -0.21, 0.21, 0.42])
        pen.blot(
          [
            [x + u * 1.36, -1.1],
            [x + u * 0.66, -0.45 - Math.abs(u) * 0.42],
            [x + u * 0.67, -1.03]
          ],
          stripe
        )
      for (const s of [-1, 1])
        for (const y of [0.07, 0.27, 0.46])
          pen.blot(
            [
              [s * 1.25, y - 0.16],
              [x * 0.5 + s * 0.69, y + 0.06],
              [s * 1.23, y]
            ],
            stripe
          )
    }
  })
  if (look.hat === 'none' && !coat.feline && coat.tuft !== 0.1) {
    pen.shape(
      smooth([
        [-0.43, -0.84],
        [-0.68, -1.12, 1],
        [-0.16, -1.02],
        [-0.23, -1.23, 1],
        [0.42, -0.94],
        [0.17, -0.72]
      ]),
      c,
      { line: 0.62, shade: 0, role: 'hair' }
    )
    pen.blot(
      [
        [-0.51, -0.93],
        [0.4, -0.92],
        [0.27, -0.64],
        [-0.31, -0.59]
      ],
      mono ? '#ffffff' : c
    )
  }
}

export function muzzle(pen, look, coat, yaw) {
  const x = yaw * 0.4,
    y = 0.38
  const small = coat.feline || look.species === 'rabbit'
  const w = small ? 0.112 : 0.168
  pen.blot(
    smooth([
      [x - w, y - 0.04],
      [x, y - 0.08],
      [x + w, y - 0.04],
      [x, y + 0.1]
    ]),
    pen.ink
  )
  pen.blot(ellipse(x - w * 0.12, y - 0.025, w * 0.66, 0.034, 12), small ? '#e57772' : '#838398')
  pen.stroke(
    [
      [x, y + 0.06],
      [x, y + 0.18]
    ],
    0.51
  )
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) pen.blot(ellipse(x + s * (0.19 + j * 0.074), 0.5 + 0.044 * (j % 2), 0.015, 0.015, 7))
    if (small)
      for (let j = 0; j < 3; j++) {
        const a = 0.43 + j * 0.078
        const p = smooth(
          [
            [x + s * 0.38, a],
            [s * 0.86 + x * 0.5, a - 0.045],
            [s * (1.34 - j * 0.06), a - 0.18 + j * 0.16]
          ],
          false,
          5
        )
        pen.blot(band(p, t => 0.012 * (1 - t * 0.86), [0, 0]).pts)
      }
  }
}
