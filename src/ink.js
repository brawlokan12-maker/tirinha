// Facial planes and brush shapes in head coordinates. Lids, pupils and jaw share the same turn.
import { star, smooth, ellipse, mix, light, clamp, lerp, band } from './geom.js'

export const inProfile = (look, yaw) =>
  look.species === 'human' && Math.abs(yaw) >= 0.9 && look.glasses === 'none' && look.facialHair === 'none'
const line = (...points) => smooth(points, false, 5)
const brush = (pen, points, width, color = pen.ink) =>
  pen.blot(band(points, t => width * Math.sin(Math.PI * t) ** 0.65, [0, 0]).pts, color, 1, 'raw')

export function planes(pen, head, look, yaw) {
  if (!pen.style.shade) return
  const mono = pen.style.fill === 'tone'
  const shade = mono ? '#d6d6d6' : mix(look.skin, '#622045', 0.42)
  const glow = mono ? '#ffffff' : mix(look.skin, '#fff3bd', 0.63)
  const x = yaw * 0.4
  pen.clip(head, () => {
    pen.blot(
      [
        [-1.3, -1.2],
        [1.2, -1.2],
        [1.2, 1.4],
        [-1.3, 1.4],
        [-1.3, 0.32],
        [-0.66, 0.64],
        [x - 0.18, 0.98],
        [x + 0.12, 0.96],
        [x + 0.38, 0.7],
        [x + 0.47, 0.42],
        [x + 0.36, 0.29],
        [x + 0.54, 0.19],
        [x + 0.51, -0.2],
        [x + 0.24, -0.36],
        [x + 0.12, -0.26],
        [x + 0.19, -0.5],
        [x - 0.36, -0.37],
        [-0.73, -0.22],
        [-1.3, 0.08]
      ],
      shade
    )
    pen.blot(
      [
        [-1, -0.6],
        [-0.72, -0.49],
        [-0.79, 0.04],
        [-0.64, 0.48],
        [-0.28, 0.85],
        [-0.98, 0.65]
      ],
      glow,
      0.83
    )
    for (const s of [-1, 1]) {
      const u = x + s * 0.49
      pen.blot(
        [
          [u - 0.19, 0.26],
          [u + 0.12, 0.21],
          [u + 0.18, 0.24],
          [u - 0.05, 0.31]
        ],
        glow,
        0.63
      )
      for (let i = 0; i < 4; i++) {
        const a = u + (i - 2) * 0.048
        pen.blot(
          [
            [a, 0.31],
            [a + 0.05, 0.275],
            [a - 0.028, 0.37 - i * 0.009]
          ],
          mono ? pen.ink : '#ae3434',
          0.45
        )
      }
    }
  })
}

export function inkEye(pen, look, ex, s, X, y, w, h, open, slant, special) {
  const ink = pen.ink,
    mono = pen.style.fill === 'tone',
    fem = look.sex === 'female'
  const rise = clamp(slant * 0.66 + (fem ? 0.16 : 0.08), -0.64, 0.81)
  const top = h * (1 - 2 * open),
    bottom = h * (1 - ex.el * 0.88)
  const point = (u, v) => [X + s * w * u, y + v - rise * h * u]
  const corner = (top + bottom) * 0.5
  const lid = line(
    point(-1, corner + 0.018),
    point(-0.56, top * 0.78 + corner * 0.22),
    point(0.16, top),
    point(0.72, top * 0.82 + corner * 0.18),
    point(1, corner - 0.02)
  )
  const lower = line(lid.at(-1), point(0.55, bottom * 0.82 + corner * 0.18), point(-0.16, bottom), lid[0])
  const shape = [...lid, ...lower.slice(1)]
  pen.blot(shape, '#fffaf1', 1, 'white')
  pen.clip(shape, () => {
    if (special !== 'blank') {
      const r = Math.min(w * 0.62, h * 1.08) * ex.ps ** 0.75
      const cx = X + w * ex.px * 0.58,
        cy = y + h * ex.py * 0.62
      const iris = mono ? '#555560' : look.eyes.color
      pen.blot(ellipse(cx, cy, r, r * 1.18), ink)
      pen.blot(ellipse(cx, cy + r * 0.15, r * 0.83, r * 0.94), iris)
      pen.blot(ellipse(cx, cy + r * 0.56, r * 0.69, r * 0.44), light(iris, 0.46))
      pen.blot(ellipse(cx, cy - r * 0.13, r * (look.species === 'cat' ? 0.27 : 0.48), r * 0.86), ink)
      pen.blot(ellipse(cx - r * 0.4, cy - r * 0.42, r * 0.26, r * 0.22), '#ffffff')
      pen.blot(ellipse(cx + r * 0.46, cy + r * 0.53, r * 0.13, r * 0.12), '#ffffff')
    }
    if (special === 'sparkle') pen.blot(star(X + 0.045, y, 0.095, 0.28, 4), '#ffffff')
    pen.blot([...lid, ...lid.map(([u, v]) => [u, v + h * 0.36]).reverse()], ink, 0.23)
  })
  const tail = point(1.26, corner - 0.092)
  pen.blot([...lid, tail, point(0.8, top * 0.8 + corner * 0.2 - 0.05), point(0.34, top - 0.052), point(-0.33, top - 0.006)], ink)
  brush(pen, lid, 0.021)
  brush(pen, lower.slice(1, 11), 0.012)
  brush(pen, line(point(-0.68, top + 0.006), point(-0.18, top - 0.076), point(0.76, top - 0.079)), 0.009)
  if (fem || look.eyes.lashes) pen.blot([lid.at(-1), point(1.33, corner - 0.019), point(0.81, corner + 0.022)], ink)
  if (look.age === 'elder' || look.eyes.shape === 'hooded')
    brush(pen, line(point(1.12, corner + 0.02), point(0.64, bottom + 0.045), point(-0.25, bottom + 0.04)), 0.013)
}

export function inkNose(pen, look, yaw, y, k) {
  if (inProfile(look, yaw)) {
    brush(pen, line([0.71, 0.33], [0.77, 0.35], [0.82, 0.34]), 0.013)
    return
  }
  const sign = yaw < 0 ? -1 : 1,
    x = yaw * 0.44
  const depth = ({ long: 1.5, hooked: 1.44, small: 0.55, pointed: 1.15, broad: 1.28, wide: 1.19, round: 1.04 }[look.nose] ?? 1) * k
  const tip = x + sign * depth * (0.044 + Math.abs(yaw) * 0.22)
  const shade = pen.style.fill === 'tone' ? '#93939b' : mix(look.skin, '#551633', 0.63)
  if (pen.style.shade)
    pen.blot(
      [
        [x, y - 0.3 * depth],
        [tip, y],
        [x - 0.04 * sign, y + 0.09 * depth],
        [x + 0.012 * sign, y + 0.025]
      ],
      shade
    )
  brush(pen, line([lerp(x, tip, 0.51), y - 0.16 * depth], [tip, y], [x, y + 0.084 * depth]), 0.015)
  brush(pen, line([x - sign * 0.14 * depth, y + 0.026], [x - sign * 0.1 * depth, y + 0.045], [x - sign * 0.07 * depth, y + 0.043]), 0.015)
  pen.blot(ellipse(x, y - 0.026, 0.032, 0.015), '#fff0c2', 0.85)
}

// Tapered locks follow the part and sweep away from the face.
export function windHair(style, yaw, original) {
  const x = yaw * 0.19
  if (style === 'bob' || style === 'long' || style === 'lob') {
    const end = style === 'long' ? 2.45 : style === 'lob' ? 1.49 : 0.98
    const back = smooth([
      [-0.94, -0.54],
      [0, -1],
      [0.91, -0.44],
      [1.06, end * 0.62],
      [0.9, end, 1],
      [0.82, end * 0.73, 1],
      [0.62, end * 1.02, 1],
      [0.23, end * 0.85],
      [-0.78, end * 0.98, 1],
      [-0.65, end * 0.7, 1],
      [-1.12, end * 0.98, 1],
      [-1, end * 0.75, 1],
      [-1.54, end * 0.73, 1],
      [-1.12, 0.26]
    ])
    const front = smooth([
      [-1.54, 0.56, 1],
      [-1.22, 0.04],
      [-0.99, -0.72],
      [-0.42, -1.18],
      [0.19, -1.23],
      [0.49, -1.11],
      [0.83, -0.94],
      [1.04, -0.45],
      [1.01, 0.24],
      [0.88, 0.71, 1],
      [0.79 + x, 0.12],
      [0.72 + x, -0.29],
      [0.43 + x, -0.74, 1],
      [0.54 + x, -0.29, 1],
      [0.27 + x, -0.58, 1],
      [0.11 + x, -0.27],
      [-0.24 + x, -0.04, 1],
      [0.01 + x, -0.46, 1],
      [-0.34 + x, -0.26],
      [-0.78 + x, -0.16, 1],
      [-0.58 + x, -0.39, 1],
      [-0.78 + x, 0.07],
      [-0.68 + x, 0.86, 1],
      [-0.98, 0.49],
      [-1.06, 0.17, 1],
      [-1.29, 0.51],
      [-1.65, 0.72, 1],
      [-1.27, 0.24, 1]
    ])
    return { front: [front], back: [back], flow: true }
  }
  if (style === 'short' || style === 'messy' || style === 'quiff') {
    const up = style === 'quiff' ? 0.29 : style === 'messy' ? 0.14 : 0
    return {
      flow: true,
      front: [
        smooth([
          [-0.9, 0.18, 1],
          [-1.03, -0.16],
          [-1.22, -0.28, 1],
          [-1, -0.38, 1],
          [-1.28, -0.74, 1],
          [-0.97, -0.66, 1],
          [-0.85, -1.08, 1],
          [-0.68, -0.97, 1],
          [-0.21, -1.23 - up],
          [0.44, -1.28 - up, 1],
          [0.28, -1.13 - up, 1],
          [0.98, -1.12 - up, 1],
          [1.12, -0.76],
          [0.92, -0.48],
          [0.87, 0.06, 1],
          [0.64 + x, -0.56, 1],
          [0.44 + x, -0.29, 1],
          [0.44 + x, -0.57, 1],
          [0.05 + x, -0.24, 1],
          [0.19 + x, -0.62, 1],
          [-0.2 + x, -0.44],
          [-0.62 + x, -0.39, 1],
          [-0.45 + x, -0.56, 1],
          [-0.72, -0.36],
          [-0.79, 0.21, 1]
        ])
      ]
    }
  }
  if (style === 'curly' || style === 'afro') {
    const curls = [],
      r = style === 'afro' ? 1.23 : 1
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (1 + i / 12)
      const radius = (0.23 + 0.085 * Math.sin(i * 2.4)) * r
      curls.push(ellipse(Math.cos(a) * r * 0.93 - 0.1, -0.18 + Math.sin(a) * r * 0.98, radius, radius * 1.18, 16))
    }
    curls.push(ellipse(-0.48, -0.69, 0.45, 0.42), ellipse(0.05, -0.78, 0.42, 0.38), ellipse(0.62, -0.66, 0.39, 0.36))
    return { front: curls, back: original.back, coils: true, wide: original.wide }
  }
  return original
}

export function hairLight(pen, h, c) {
  const mono = pen.style.fill === 'tone'
  const glint = mono ? '#ffffff' : mix(c, '#b2baff', 0.36)
  const rim = mono ? '#ffffff' : mix(c, pen.style.edgeLight ?? '#ffb477', 0.81)
  if (h.coils) {
    for (const [i, p] of h.front.entries()) {
      const a = p[0],
        b = p[8],
        x = (a[0] + b[0]) / 2,
        y = a[1],
        r = Math.abs(a[0] - b[0]) / 2
      brush(
        pen,
        line([x - r * 0.96, y], [x - r * 0.7, y - r * 0.72], [x - r * 0.15, y - r * 1.04], [x + r * 0.58, y - r * 0.8]),
        r * 0.11,
        i < 6 ? rim : glint
      )
      if (i % 2 === 0)
        brush(pen, line([x - r * 0.45, y], [x - r * 0.15, y - r * 0.47], [x + r * 0.32, y - r * 0.29], [x + r * 0.1, y]), r * 0.082, glint)
    }
  } else
    pen.clip(h.front[0], () => {
      for (let i = 0; i < 10; i++) {
        const u = i / 9
        const start = [0.34 - 0.42 * u, -1.21 + 0.58 * u]
        const lock = line(
          start,
          [-0.44 - 0.45 * u, -1.08 + u * 0.75],
          [-0.95 - 0.22 * u, -0.66 + u * 0.82],
          [-1.56 + 0.14 * u, 0.21 + u * 0.67]
        )
        brush(pen, lock, i === 0 ? 0.064 : 0.009 + (i % 3) * 0.006, i < 2 ? rim : i % 3 === 0 ? glint : mix(c, pen.ink, 0.68))
        const v = 0.17 + i * 0.027
        brush(pen, line([v, -1.31], [v * 1.93, -0.88], [v * 2.54, -0.12]), 0.015, i % 3 === 0 ? glint : pen.ink)
      }
      for (let i = 0; i < 11; i++) {
        const x = -0.98 + i * 0.078,
          y = -0.61 - i * 0.031
        pen.blot(
          [
            [x, y],
            [x + 0.15, y - 0.12],
            [x + 0.22, y - 0.132],
            [x + 0.09, y - 0.008],
            [x - 0.036, y + 0.048 * (i % 3)]
          ],
          glint,
          0.69
        )
      }
    })
}
