// Letters and balloons. The text is measured and placed first, and the art gets the room that is left.
import metrics from './metrics.js'
import { smooth, ellipse, band, mid, dist, lerp, clamp, scallop, resample, lum } from './geom.js'

export const width = (s, font, size) => {
  const m = metrics[font] ?? metrics['ComicNeue-Bold']
  let w = 0
  for (const c of s) w += m[c] ?? m.n ?? 560
  return (w * size) / 1000
}
const italic = f => (f === 'ComicNeue-Bold' ? 'ComicNeue-BoldItalic' : f)
// "I said **no**!" gives words, some of them strong.
function words(text) {
  let on = false
  const out = []
  for (const part of String(text).split(/(\*\*)/)) {
    if (part === '**') {
      on = !on
      continue
    }
    part.split(/(\s+)/).forEach((w, i) => {
      if (!w) return
      if (/^\s+$/.test(w)) out.push(null)
      else if (out.length && out[out.length - 1]) out[out.length - 1].push({ s: w, on })
      else out.push([{ s: w, on }])
    })
  }
  return out.filter(Boolean)
}
const seg = (g, font, size) => width(g.s, g.on ? italic(font) : font, size * (g.on ? 1.06 : 1))
export function wrap(text, font, size, max, ratio = 2.1) {
  const ws = words(text),
    W = ws.map(w => w.reduce((s, g) => s + seg(g, font, size), 0)),
    sp = width(' ', font, size),
    lh = size * 1.12
  let best
  const lo = Math.max(...W, 1),
    total = W.reduce((a, b) => a + b + sp, 0)
  for (let k = 1; k <= Math.min(ws.length, 14); k++) {
    const target = Math.max(lo, (total / k) * 1.08)
    if (target > max && target > lo && k < Math.min(ws.length, 14)) continue
    const lines = [[]]
    let x = 0
    ws.forEach((w, i) => {
      if (x && x + sp + W[i] > target) {
        lines.push([])
        x = 0
      }
      lines[lines.length - 1].push(i)
      x += (x ? sp : 0) + W[i]
    })
    const lw = lines.map(l => l.reduce((s, i) => s + W[i], 0) + sp * (l.length - 1)),
      w = Math.max(...lw),
      h = lines.length * lh
    // Good letterers make a diamond: the middle lines are the long ones. One word alone at the end looks weak.
    const last = lw[lw.length - 1] / w,
      first = lw[0] / w,
      score =
        Math.abs(Math.log(w / h / ratio)) +
        (lines.length > 1 && last < 0.38 ? 0.35 : 0) +
        (lines.length > 2 && (last > 0.97 || first > 0.97) ? 0.08 : 0) +
        (w > max ? 2 : 0)
    if (!best || score < best.score) best = { score, w, h, lh, lines: lines.map((l, j) => ({ w: lw[j], words: l.map(i => ws[i]) })) }
  }
  return { ...best, font, size, sp }
}
export function write(pen, t, cx, cy, color) {
  t.lines.forEach((l, i) => {
    let x = cx - l.w / 2
    const y = cy - t.h / 2 + t.lh * (i + 0.77)
    // Neighbor words with the same letter style go together, so screen readers and editors see real text.
    let run = '',
      on = null,
      x0 = x
    const flush = () => {
      if (run) pen.text(run, x0, y, t.size * (on ? 1.06 : 1), { font: on ? italic(t.font) : t.font, color, anchor: 'start' })
      run = ''
    }
    l.words.forEach((w, j) => {
      w.forEach((g, q) => {
        if (g.on !== on) {
          flush()
          on = g.on
          x0 = x
        }
        run += g.s
        x += seg(g, t.font, t.size)
        void q
      })
      if (j < l.words.length - 1) {
        if (l.words[j + 1][0].on === on) run += ' '
        else {
          flush()
          on = null
        }
        x += t.sp
      }
    })
    flush()
  })
}

const KIND = {
  speech: {},
  shout: { font: 'loud', scale: 1.2, ratio: 1.7 },
  whisper: { scale: 0.88 },
  thought: {},
  electric: {},
  sing: {},
  weak: {},
  cold: {},
  narration: {}
}
export const BALLOONS = Object.keys(KIND).filter(k => k !== 'narration')
export function balloon(d, st, size, max) {
  const k = KIND[d.kind] ?? KIND.speech,
    font = st.font[k.font ?? 'body'],
    caps = (st.font.caps && k.font !== 'loud') || d.kind === 'shout',
    up = s => (caps ? s.toLocaleUpperCase() : s)
  const long = String(d.text).split(/\s+/).length > 9 ? 0.84 : 1,
    t = wrap(
      up(d.text),
      font,
      size * (k.scale ?? 1) * (d.kind === 'shout' ? long : 1) * (st.font.size ?? 1) * (font.startsWith('Bangers') ? 1.06 : 1),
      max * 0.78,
      k.ratio ?? (st.balloon.shape === 'tall' ? 1.35 : 2)
    ),
    n = st.balloon.shape === 'box' && !['shout', 'thought'].includes(d.kind) ? 5 : d.kind === 'shout' ? 2.2 : 2.7,
    f = 2 ** (1 / n),
    pad = size * (d.kind === 'shout' ? 0.72 : 0.52)
  return { ...d, t, n, w: t.w * f + pad * 2, h: t.h * (n > 4 ? 1.06 : f * 0.98) + pad * 1.35 }
}
const oval = (x, y, rx, ry, n, count = 56) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a)
    return [x + Math.sign(c) * Math.abs(c) ** (2 / n) * rx, y + Math.sign(s) * Math.abs(s) ** (2 / n) * ry]
  })

// Tail: it starts inside the balloon, bends a little, and stops before the head, aiming at the mouth.
function tail(b, aim, w) {
  const c = [b.x, b.y],
    d = dist(c, aim) || 1,
    ux = (aim[0] - c[0]) / d,
    uy = (aim[1] - c[1]) / d
  const from = [c[0] + ux * b.w * 0.24 * Math.min(1, Math.abs(ux) * 1.2), c[1] + uy * b.h * 0.24],
    bend = clamp((aim[0] - c[0]) * 0.1, -16, 16)
  return band(
    smooth([from, [lerp(from[0], aim[0], 0.55) - uy * bend * -1, lerp(from[1], aim[1], 0.55) - ux * bend], aim], false, 7),
    t => w * (1 - t) ** 0.8 + 0.3,
    [0, 0]
  ).pts
}
export function drawBalloon(pen, b, { aim, join, small, rand }) {
  const st = pen.style,
    fill = st.balloon.fill,
    k = b.kind,
    rx = b.w / 2,
    ry = b.h / 2,
    w = clamp(b.t.size * 0.42, 7, 15),
    light = o => ({ role: 'balloon', shade: 0, ...o })
  const old = pen.style,
    ink = k === 'cold' ? '#3f8fc4' : (st.balloon.ink ?? st.ink)
  pen.style = {
    ...st,
    fill: 'flat',
    shade: null,
    color: c => c,
    contrast: Math.min(0.35, st.contrast),
    wobble: st.wobble * 0.8,
    ink,
    rim: false,
    line: Math.max(st.line, st.balloon.line ? 1.6 : 0) * st.balloon.line
  }
  if (!st.line || !st.balloon.line) pen.raw(oval(b.x + 2, b.y + 5, rx, ry, b.n), '#1d1a40', 0.2)
  const parts = []
  if (k === 'thought') {
    parts.push({
      pts: scallop(oval(b.x, b.y, rx * 0.95, ry * 0.93, 2.5), Math.max(9, Math.round((rx + ry) / 17)), clamp(b.t.size * 0.3, 5, 9))
    })
    if (aim) {
      const d = [aim[0] - b.x, aim[1] - b.y],
        L = Math.hypot(...d) || 1,
        e = Math.min(rx / Math.abs(d[0] / L || 1e-6), ry / Math.abs(d[1] / L || 1e-6)) * 0.98,
        gap = Math.max(14, L - e)
      for (const [t, r] of gap > 34
        ? [
            [0.22, 0.42],
            [0.55, 0.3],
            [0.86, 0.19]
          ]
        : [
            [0.35, 0.32],
            [0.85, 0.2]
          ]) {
        const q = (e + gap * t) / L
        parts.push({ pts: ellipse(b.x + d[0] * q, b.y + d[1] * q, b.t.size * r * 1.15, b.t.size * r, 20) })
      }
    }
  } else if (k === 'shout') {
    const n = clamp(Math.round((rx + ry) / 11), 14, 30),
      p = []
    const o = oval(b.x, b.y, rx, ry, 2.3, n * 2)
    o.forEach(([x, y], i) => {
      const q = i % 2 ? 1.0 : 1.13 + rand() * 0.11
      p.push([b.x + (x - b.x) * q, b.y + (y - b.y) * (i % 2 ? 1 : q + 0.05)])
    })
    parts.push({ pts: p })
    if (aim) parts.push({ pts: tail(b, aim, w * 1.35) })
  } else if (k === 'electric') {
    parts.push({
      pts: [
        [b.x - rx, b.y - ry * 0.8],
        [b.x - rx * 0.9, b.y - ry],
        [b.x + rx * 0.9, b.y - ry],
        [b.x + rx, b.y - ry * 0.8],
        [b.x + rx, b.y + ry * 0.8],
        [b.x + rx * 0.9, b.y + ry],
        [b.x - rx * 0.9, b.y + ry],
        [b.x - rx, b.y + ry * 0.8]
      ]
    })
    if (aim) {
      const a = [b.x + clamp(aim[0] - b.x, -rx * 0.6, rx * 0.6), b.y + (aim[1] > b.y ? 1 : -1) * ry * 0.8],
        m = mid(a, aim, 0.5)
      parts.push({
        pts: [
          [a[0] - w, a[1]],
          [a[0] + w, a[1]],
          [m[0] + w * 0.9, m[1] - w * 0.3],
          [m[0] + w * 0.1, m[1] - w * 0.1],
          aim,
          [m[0] - w * 0.8, m[1] + w * 0.5],
          [m[0] + w * 0.05, m[1] + w * 0.2]
        ]
      })
    }
  } else {
    const o =
      k === 'weak'
        ? smooth(
            oval(b.x, b.y, rx, ry, b.n, 22).map(([x, y], i) => [x + (i % 2 ? 3 : -2), y + (i % 2 ? 3 : -3)]),
            true,
            5
          )
        : oval(b.x, b.y, rx, ry, b.n)
    parts.push({ pts: o })
    if (aim) parts.push({ pts: tail(b, aim, w) })
    if (k === 'cold')
      for (const q of [-0.6, -0.25, 0.15, 0.5])
        parts.push({
          pts: [
            [b.x + rx * q - 7, b.y + ry * 0.8],
            [b.x + rx * q + 7, b.y + ry * 0.8],
            [b.x + rx * q, b.y + ry * (1.18 + Math.abs(q) * 0.1)]
          ]
        })
  }
  if (join)
    parts.push(
      {
        pts: band(
          [
            [join.x, join.y],
            [b.x, b.y]
          ],
          () => clamp(b.t.size * 0.6, 9, 16),
          [0, 0]
        ).pts
      },
      { pts: join.shape, line: 0 }
    )
  if (k === 'whisper') {
    if (parts[1]) pen.shape(parts[1].pts, fill, { line: 0.7, shade: 0 })
    pen.shape(parts[0].pts, fill, { line: 0, shade: 0 })
    const o = parts[0].pts,
      q = resample(o, 3)
    for (let i = 0; i < q.length; i += 5) {
      const s = q.slice(i, i + 3)
      if (s.length > 1) pen.raw(band(s, () => Math.max(1.1, st.line * 0.55)).pts, ink)
    }
  } else
    pen.group(
      parts.map(p => ({ color: fill, ...p })),
      light()
    )
  pen.style = old
  b.shape = parts[0].pts
  if (join?.t) write(pen, join.t, join.x, join.y, ink)
  write(pen, b.t, b.x, b.y, k === 'whisper' ? st.ink : ink)
  if (k === 'sing')
    for (const s of [-1, 1]) {
      const x = b.x + s * rx * 0.98,
        y = b.y - ry * 0.8
      pen.blot(ellipse(x, y, 6, 4.6, 12))
      pen.raw(
        band(
          [
            [x + 5, y],
            [x + 5, y - 22],
            [x + 13, y - 15]
          ],
          () => 1.4
        ).pts,
        st.ink
      )
    }
  void small
}
export const hitOval = (b, x, y) => Math.abs((x - b.x) / (b.w / 2)) ** b.n + Math.abs((y - b.y) / (b.h / 2)) ** b.n <= 1

export function captionBox(text, st, size, max) {
  const caps = st.font.caps,
    t = wrap(caps ? text.toLocaleUpperCase() : text, st.font.caption, size * 0.94 * (st.font.size ?? 1), max - size, 4.2)
  return { t, w: t.w + size * 1.1, h: t.h + size * 0.8 }
}
export function drawCaption(pen, c, x, y) {
  const st = pen.style,
    k = st.caption,
    old = pen.style
  pen.style = { ...st, color: q => q, fill: 'flat', shade: null, rim: false, ink: k.ink ?? st.ink, line: Math.min(st.line, 2.6) }
  pen.shape(
    [
      [x, y],
      [x + c.w, y],
      [x + c.w, y + c.h],
      [x, y + c.h]
    ],
    k.fill,
    { shade: 0, role: 'balloon' }
  )
  pen.style = old
  write(pen, c.t, x + c.w / 2, y + c.h / 2, k.text ?? st.ink)
}
export function drawSound(pen, text, x, y, size, color, spin, st = pen.style) {
  const f = st.font.sfx,
    s = text.toLocaleUpperCase(),
    W = width(s, f, size),
    a = (spin * Math.PI) / 180,
    dark = st.negative ? st.paper : lum(color) < 0.3 ? '#ffffff' : st.ink
  // Letters grow a little toward the end and dance on the line: the sound is a drawing too.
  let q = -W / 2
  ;[...s].forEach((c, i) => {
    const w = width(c, f, size),
      k = 1 + (i % 2 ? 0.07 : -0.03),
      dy = Math.sin(i * 1.9) * size * 0.05,
      px = q + w / 2,
      rx = x + Math.cos(a) * px - Math.sin(a) * dy,
      ry = y + Math.sin(a) * px + Math.cos(a) * dy
    if (c !== ' ') {
      pen.text(c, rx + size * 0.045, ry + size * 0.055, size * k, {
        font: f,
        color: dark,
        spin: spin + (i % 2 ? 4 : -4),
        outline: dark,
        outlineWidth: size * 0.2
      })
      pen.text(c, rx, ry, size * k, { font: f, color, spin: spin + (i % 2 ? 4 : -4), outline: dark, outlineWidth: size * 0.11 })
    }
    q += w
  })
}
