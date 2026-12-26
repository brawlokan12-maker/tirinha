// Points are [x, y]. A third value of 1 marks a hard corner. y grows down.
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mid = (a, b, t = 0.5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const rad = d => (d * Math.PI) / 180

// The same seed always gives the same page.
export function rng(seed) {
  let s = typeof seed === 'number' ? seed : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Matrices are [a, b, c, d, e, f], as in SVG.
export const I = [1, 0, 0, 1, 0, 0]
export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5]
]
export const move = (x, y) => [1, 0, 0, 1, x, y]
export const scale = (x, y = x) => [x, 0, 0, y, 0, 0]
export const turn = deg => {
  const c = Math.cos(rad(deg)),
    s = Math.sin(rad(deg))
  return [c, s, -s, c, 0, 0]
}
export const at = (...ms) => ms.reduce(mul)
export const apply = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]
export const size = m => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))

// A smooth curve through all the points.
export function smooth(pts, closed = true, n = 7) {
  const out = [],
    N = pts.length,
    get = i => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)])
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p1 = get(i),
      p2 = get(i + 1),
      p0 = p1[2] ? p1 : get(i - 1),
      p3 = p2[2] ? p2 : get(i + 2)
    if (p1[2] && p2[2]) {
      out.push([p1[0], p1[1]])
      continue
    }
    for (let k = 0; k < n; k++) {
      const t = k / n,
        a = t * t,
        b = a * t
      out.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * p1[j] +
              (p2[j] - p0[j]) * t +
              (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * a +
              (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * b)
        )
      )
    }
  }
  if (!closed) out.push(pts[N - 1].slice(0, 2))
  return out
}
export const poly = (...pts) => pts
export const ellipse = (x, y, rx, ry = rx, n = 28, from = 0, to = 360) => {
  const full = to - from >= 360
  return Array.from({ length: full ? n : n + 1 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / n)
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]
  })
}
export const rect = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h]
]
export function round(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  return [
    [x + w - r, y + r, -90],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, 90],
    [x + r, y + r, 180]
  ].flatMap(([cx, cy, a]) => ellipse(cx, cy, r, r, 5, a, a + 90))
}
export const star = (x, y, r, inner = 0.45, n = 5, spin = -90) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = rad(spin + (i * 180) / n),
      q = i % 2 ? r * inner : r
    return [x + Math.cos(a) * q, y + Math.sin(a) * q]
  })
export const heart = (x, y, r) =>
  smooth([
    [x, y + r, 1],
    [x - r * 0.95, y - r * 0.05],
    [x - r * 0.85, y - r * 0.7],
    [x - r * 0.4, y - r * 0.85],
    [x, y - r * 0.4, 1],
    [x + r * 0.4, y - r * 0.85],
    [x + r * 0.85, y - r * 0.7],
    [x + r * 0.95, y - r * 0.05]
  ])
export const drop = (x, y, r) =>
  smooth([
    [x, y - r * 1.5, 1],
    [x + r * 0.75, y + r * 0.1],
    [x + r * 0.5, y + r * 0.8],
    [x, y + r],
    [x - r * 0.5, y + r * 0.8],
    [x - r * 0.75, y + r * 0.1]
  ])

export const box = pts => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9
  for (const [x, y] of pts) {
    a = Math.min(a, x)
    b = Math.min(b, y)
    c = Math.max(c, x)
    d = Math.max(d, y)
  }
  return [a, b, c, d]
}
export const area = p =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length]
    return s + a[0] * b[1] - b[0] * a[1]
  }, 0) / 2

// Direction of the curve at each point. Repeated points take the direction of their neighbors.
export function tangents(p, closed) {
  const N = p.length
  return p.map((_, i) => {
    let a = closed ? p[(i - 1 + N) % N] : p[Math.max(0, i - 1)],
      b = closed ? p[(i + 1) % N] : p[Math.min(N - 1, i + 1)]
    let x = b[0] - a[0],
      y = b[1] - a[1],
      l = Math.hypot(x, y)
    if (l < 1e-6) {
      b = p[(i + 1) % N]
      x = b[0] - p[i][0]
      y = b[1] - p[i][1]
      l = Math.hypot(x, y) || 1
    }
    return [x / l, y / l]
  })
}
// A band around a center line. `half` is half of the width, for each point or as a function of 0..1 and the side (1 or -1).
export function band(line, half, caps = [1, 1]) {
  const N = line.length,
    tan = tangents(line, false),
    h = (i, side) =>
      typeof half === 'function' ? (side ? half(i / (N - 1), side) : (half(i / (N - 1), 1) + half(i / (N - 1), -1)) / 2) : half[i]
  const left = [],
    right = []
  for (let i = 0; i < N; i++) {
    const [x, y] = line[i],
      [u, v] = tan[i],
      r = h(i, 1),
      q = h(i, -1)
    left.push([x + v * r, y - u * r])
    right.push([x - v * q, y + u * q])
  }
  // A cap of 1 is a half circle, .2 is almost flat (the end of a sleeve).
  const cap = (i, dir, k) => {
    const r = h(i),
      [u, v] = tan[i]
    if (r < 0.3) return []
    return Array.from({ length: 7 }, (_, j) => {
      const a = (Math.PI * (j + 1)) / 8,
        c = Math.cos(a) * r * dir,
        s = Math.sin(a) * r * k * dir
      return [line[i][0] + v * c + u * s, line[i][1] - u * c + v * s]
    })
  }
  const end = caps[1] ? cap(N - 1, 1, caps[1]) : [],
    start = caps[0] ? cap(0, -1, caps[0]) : []
  const pts = [...left, ...end, ...right.reverse(), ...start]
  return { pts, sides: [N, N + end.length, 2 * N + end.length] }
}
// A value that changes softly along a list of [position, value].
export const profile = list => t => {
  if (t <= list[0][0]) return list[0][1]
  for (let i = 1; i < list.length; i++)
    if (t <= list[i][0]) {
      const [a, v] = list[i - 1],
        [b, w] = list[i],
        k = (t - a) / (b - a)
      return lerp(v, w, k * k * (3 - 2 * k))
    }
  return list[list.length - 1][1]
}
export const inside = ([x, y], p) => {
  let r = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r
  return r
}
export const resample = (p, step, closed = true) => {
  const out = []
  for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      n = Math.max(1, Math.ceil(dist(a, b) / step))
    for (let k = 0; k < n; k++) out.push(mid(a, b, k / n))
  }
  if (!closed) out.push(p[p.length - 1])
  return out
}
// The same line with points at equal distances.
export function even(p, n = 26) {
  const L = [0]
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + dist(p[i - 1], p[i]))
  const T = L[L.length - 1] || 1,
    out = []
  let j = 0
  for (let i = 0; i <= n; i++) {
    const d = (T * i) / n
    while (j < p.length - 2 && L[j + 1] < d) j++
    out.push(mid(p[j], p[j + 1], clamp((d - L[j]) / (L[j + 1] - L[j] || 1), 0, 1)))
  }
  return out
}
// Bumps (curls, clouds, bushes) or spikes along a closed contour.
export function scallop(p, count, depth, spiky = false, jitter = 0, rand = Math.random) {
  const q = resample(p, (2 * Math.PI * Math.sqrt(Math.abs(area(p)) / Math.PI)) / (count * 8)),
    t = tangents(q, true),
    s = area(q) > 0 ? 1 : -1
  const k = Math.max(3, Math.round(q.length / 8)),
    J = Array.from({ length: k + 1 }, () => 1 + (rand() - 0.5) * jitter)
  return q.map(([x, y], i) => {
    const u = (i / q.length) * k,
      f = u % 1,
      a = (spiky ? 1 - Math.abs(f * 2 - 1) : Math.sin(f * Math.PI) ** 0.7) * depth * J[u | 0]
    return [x + t[i][1] * s * a, y - t[i][0] * s * a]
  })
}

// Colors
export const hex = c => {
  c = c.replace('#', '')
  if (c.length === 3) c = [...c].map(x => x + x).join('')
  return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))
}
export const toHex = c =>
  '#' +
  c
    .map(v =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
export const mix = (a, b, t) => {
  const x = hex(a),
    y = hex(b)
  return toHex(x.map((v, i) => lerp(v, y[i], t)))
}
export const lum = c => {
  const [r, g, b] = hex(c)
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255
}
export const hsl = c => {
  const [r, g, b] = hex(c).map(v => v / 255),
    M = Math.max(r, g, b),
    m = Math.min(r, g, b),
    d = M - m,
    l = (M + m) / 2
  return [
    d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0,
    d ? d / (1 - Math.abs(2 * l - 1)) : 0,
    l
  ]
}
export const fromHsl = (h, s, l) => {
  const f = n => {
    const k = (n + h / 30) % 12
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return toHex([f(0), f(8), f(4)])
}
export const shift = (c, s = 1, l = 1, h = 0) => {
  const [a, b, d] = hsl(c)
  return fromHsl((a + h + 360) % 360, clamp(b * s, 0, 1), clamp(d * l, 0, 1))
}
// A shadow is not only darker: it also moves toward blue.
export const dark = (c, t = 0.25) => mix(c, '#2b1b4d', t)
export const light = (c, t = 0.25) => mix(c, '#ffffff', t)
