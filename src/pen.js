// The pen turns shapes into a drawing list. Every style decision about line, color and shadow is here, so a character,
// a tree and a balloon always look like they come from the same hand.
// The list has only: path (polygons), clip (polygons + items) and text. Any platform can draw it.
import { rect, I, mul, apply, box, area, tangents, band, rng, mix, lum, dark, light, clamp, resample, ellipse } from './geom.js'

export class Pen {
  constructor(style, seed = 1) {
    this.style = style
    this.ops = []
    this.m = I
    this.lw = 1
    this.fade = 0
    this.fadeTo = style.paper
    this.rand = rng(seed)
  }
  // Runs `draw` with an extra transform.
  in(m, draw) {
    const old = this.m
    this.m = mul(old, m)
    draw()
    this.m = old
  }
  // Runs `draw` with other settings: lw (line weight), fade (how much far things lose contrast).
  with(set, draw) {
    const old = {}
    for (const k in set) {
      old[k] = this[k]
      this[k] = set[k]
    }
    draw()
    Object.assign(this, old)
  }
  to(p) {
    return p.map(q => apply(this.m, q))
  }
  path(polys, fill, o = 1, eo = false) {
    this.ops.push({ k: 'path', d: polys, fill, o, eo })
  }
  clip(p, draw, eo = false, raw = false) {
    const old = this.ops
    this.ops = []
    draw()
    const items = this.ops
    this.ops = old
    if (items.length) this.ops.push({ k: 'clip', d: raw ? (eo ? p : [p]) : eo ? p.map(q => this.to(q)) : [this.to(p)], eo, items })
  }
  color(c, role) {
    c = this.style.color(c, role)
    return this.fade ? mix(c, this.fadeTo, this.fade) : c
  }
  get ink() {
    return this.fade ? mix(this.style.ink, this.fadeTo, this.fade * 0.8) : this.style.ink
  }
  wob(p, amount) {
    if (!amount) return p
    const a = this.rand() * 9,
      b = this.rand() * 9
    return p.map(([x, y]) => [
      x + Math.sin(y * 0.045 + a + x * 0.02) * amount + Math.sin(x * 0.13 + b) * amount * 0.35,
      y + Math.sin(x * 0.05 + b + y * 0.015) * amount + Math.sin(y * 0.11 + a) * amount * 0.35
    ])
  }
  // The outline is a bigger copy under the fill. It is thicker on the side away from the light, like a brush.
  grow(p, w, weights) {
    const s = area(p) > 0 ? 1 : -1,
      t = tangents(p, true),
      { contrast } = this.style
    return p.map(([x, y], i) => {
      const nx = t[i][1] * s,
        ny = -t[i][0] * s,
        k = weights ? (weights[i] ?? 1) : 1,
        r = k ? w * (1 + contrast * (nx * 0.5 + ny * 0.8)) * k : -1
      return [x + nx * r, y + ny * r]
    })
  }
  outline(p, weights, scale = 1, color) {
    const st = this.style,
      w = st.line * this.lw * scale
    if (w < 0.05) return
    if (st.rim && color && lum(color) < 0.3) this.path([this.grow(p, w * 1.9, weights)], st.paper)
    if (st.passes > 1)
      for (let i = 0; i < st.passes; i++) this.path([this.grow(this.wob(p, st.wobble), w * (0.75 + i * 0.1), weights)], this.ink, 0.85)
    else this.path([this.grow(this.wob(p, st.wobble * 0.5), w, weights)], this.ink)
  }
  shape(pts, color, o = {}) {
    this.group([{ pts, color, ...o }], o)
  }
  // Parts of one group melt into one form: all outlines first, then all fills.
  group(parts, o = {}) {
    const ps = parts.map(q => ({ ...o, ...q, p: this.to(q.pts), c: this.color(q.color ?? o.color, q.role ?? o.role) }))
    for (const q of ps) if (q.line !== 0) this.outline(q.p, q.weights, q.line ?? 1, q.c)
    for (const q of ps) this.fill(q.p, q.c, q)
  }
  fill(p, c, { role, shade = 1, o = 1, soft } = {}) {
    const st = this.style,
      [x0, y0, x1, y1] = box(p),
      min = Math.min(x1 - x0, y1 - y0)
    if (o < 1) {
      this.path([p], c, o)
      return
    }
    if (st.fill === 'tone') {
      const l = lum(c),
        bg = role === 'bg'
      if (role === 'skin' || role === 'white' || l > 0.84) this.path([p], '#ffffff')
      else if (l < 0.24 && !bg) this.path([p], st.ink)
      else {
        this.path([p], '#ffffff')
        this.path([p], { pattern: 'dots', pitch: bg ? 4.6 : 5, r: clamp((1 - l) * (bg ? 2 : 2.5), 0.55, 2.2), color: st.ink })
      }
    } else if (st.fill === 'wash') {
      this.path([p], c)
      if (min > 14)
        this.clip(
          p,
          () => {
            const big = Math.max(x1 - x0, y1 - y0),
              n = Math.min(4, 2 + Math.round(big / min / 2))
            for (let i = 0; i < n; i++) {
              const r = min * (0.34 + this.rand() * 0.25),
                cx = x0 + (x1 - x0) * (n > 2 ? (i + 0.5) / n : 0.3 + this.rand() * 0.4),
                cy = y0 + (y1 - y0) * (n > 2 ? (i + 0.5) / n : 0.3 + this.rand() * 0.4),
                a0 = this.rand() * 6
              for (const k of [1, 0.78, 0.55])
                this.path(
                  [
                    ellipse(cx, cy, r * k, r * k, 26).map(([x, y], j) => [
                      x + Math.sin(j * 0.9 + a0) * r * 0.09,
                      y + Math.cos(j * 0.7 + a0) * r * 0.09
                    ])
                  ],
                  i % 2 ? dark(c, 0.5) : '#ffffff',
                  i % 2 ? 0.035 : 0.075
                )
            }
            const e = clamp(min * 0.05, 1.2, 5)
            this.path([p, this.wob(this.grow(resample(p, 12), -e), e * 0.4)], dark(c, 0.55), 0.28, true)
          },
          false,
          true
        )
    } else if (st.fill === 'pencil') {
      this.path([p], st.negative ? mix(st.paper, c, role === 'bg' ? 0.1 : 0.2) : mix(st.paper, c, role === 'white' ? 0 : 0.5))
      if (role !== 'white')
        this.path([p], {
          pattern: 'lines',
          pitch: 5.5,
          r: st.negative ? 1 : 1.5,
          angle: role === 'skin' ? -38 : role === 'bg' ? 20 : -52,
          color: c,
          o: st.negative ? 0.55 : 0.6
        })
    } else if (st.fill === 'carve') {
      this.path([p], c)
      if (min > 16 && role !== 'skin' && role !== 'white')
        this.clip(p, () => this.carve([x0, y0, x1, y1], lum(c) < 0.3 ? st.paper : st.ink, lum(c) < 0.3 ? 1 : 0.8), false, true)
    } else this.path([p], c)
    if (st.edgeLight && min > 9 && ['cloth', 'hair', 'skin'].includes(role)) {
      const offset = Math.min(min * 0.09, 3 * this.lw)
      const moved = p.map(([x, y]) => [x + offset, y + offset * 0.48])
      this.clip(p, () => this.path([rect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2), moved], st.edgeLight, 0.89, true), false, true)
    }
    if (st.shade && shade && role !== 'white' && min > 5) this.shadow(p, c, min, shade, role, soft)
  }
  shadow(p, c, min, k, role, soft) {
    const st = this.style,
      s = st.shade,
      a = clamp(min * 0.13 * s.amount * k, 1, 60),
      [x0, y0, x1, y1] = box(p)
    if (s.kind === 'solid' && role === 'bg') return
    const n = soft && tangents(p, true),
      way = soft && area(p) > 0 ? 1.5 : -1.5,
      moved = p.map(([x, y], i) => {
        const q = soft ? soft[i] : 1
        if (soft) {
          x += n[i][1] * way * (1 - q)
          y -= n[i][0] * way * (1 - q)
        }
        return [x - a * 0.75 * q, y - a * 0.9 * q]
      }),
      out = [
        [x0 - 9, y0 - 9],
        [x1 + 9, y0 - 9],
        [x1 + 9, y1 + 9],
        [x0 - 9, y1 + 9]
      ]
    const paint =
      s.kind === 'dots'
        ? { pattern: 'dots', pitch: st.halftone ? 6.5 : 4.6, r: st.halftone ? 2 : 1.25, color: st.halftone ? dark(c, 0.55) : st.ink }
        : s.kind === 'hatch'
          ? { pattern: 'lines', pitch: 6, r: 1, angle: 45, color: st.ink, o: 0.6 }
          : s.kind === 'solid'
            ? st.ink
            : st.dramatic
              ? mix(dark(c, 0.28), '#381740', 0.38)
              : dark(c, 0.24)
    if (s.kind === 'solid' && lum(c) < 0.3) return
    this.clip(p, () => this.path([out, moved], paint, 1, true), false, true)
  }
  carve([x0, y0, x1, y1], color, k) {
    const n = Math.min(40, Math.ceil((((x1 - x0) * (y1 - y0)) / 700) * k))
    for (let i = 0; i < n; i++) {
      const x = x0 + this.rand() * (x1 - x0),
        y = y0 + ((i + this.rand()) / n) * (y1 - y0),
        l = 9 + this.rand() * 14
      this.path(
        [
          band(
            [
              [x, y],
              [x + l * 0.5, y + l * 0.3],
              [x + l, y + l * 0.5]
            ],
            t => 1.7 * Math.sin(t * 2.9 + 0.1),
            [0, 0]
          ).pts
        ],
        color
      )
    }
  }
  // An ink stroke. Width 1 is the width of an outline. It gets thin at the ends.
  stroke(pts, width = 1, { color, taper = [0.15, 0.15], o = 1, role } = {}) {
    const st = this.style,
      p = this.to(pts),
      base = Math.max(st.line, 2.1) * this.lw * width * 0.62
    if (p.length < 2) return
    const c = color ? this.color(color, role) : this.ink
    const half = t =>
      base * Math.min(1, taper[0] + (1 - taper[0]) * Math.min(1, t * 5), taper[1] + (1 - taper[1]) * Math.min(1, (1 - t) * 5))
    for (let i = 0; i < (st.passes > 1 ? 2 : 1); i++) this.path([band(this.wob(p, st.wobble * 0.6), half).pts], c, o)
  }
  // Flat ink, no outline: pupils, nostrils, letters of a sign.
  blot(pts, color, o = 1, role = 'ink') {
    this.path([this.to(pts)], color ? this.color(color, role) : this.ink, o)
  }
  // Exact page color, for light effects and paper tricks.
  raw(pts, color, o = 1) {
    this.path([this.to(pts)], this.style.fill === 'tone' ? this.style.color(color, 'raw') : color, o)
  }
  // Lines inside a form (folds, wrinkles) take a darker shade of the form in the colored styles.
  detail(pts, color, width = 0.7, o = {}) {
    const c = this.color(color, o.role)
    this.stroke(pts, width, { taper: [0.1, 0.1], ...o })
    if (this.style.lines === 'color') {
      const op = this.ops[this.ops.length - 1]
      op.fill = dark(c, lum(c) < 0.25 ? -0.0 : 0.45)
      if (lum(c) < 0.25) op.fill = light(c, 0.25)
    } else if (lum(c) < 0.3 && !this.style.negative) this.ops[this.ops.length - 1].fill = this.style.paper
  }
  text(
    s,
    x,
    y,
    size,
    { font = this.style.font.body, color = this.style.ink, anchor = 'middle', outline, outlineWidth = 0, spin = 0 } = {}
  ) {
    this.ops.push({ k: 'text', s, x, y, size, font, fill: color, anchor, outline, outlineWidth, spin })
  }
}
