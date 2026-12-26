// From a story to a drawing: director, letters, camera, art.
import { Pen } from './pen.js'
import { getStyle, litStyle } from './styles.js'
import { resolve } from './character.js'
import { drawFigure, skeleton } from './body.js'
import { expression, EXPRESSIONS } from './expressions.js'
import { homes } from './home.js'
import { drawScene, OUTDOOR } from './scenes.js'
import { drawEffect, drawSymbols, SYMBOLS } from './effects.js'
import { drawObject } from './props.js'
import { balloon, drawBalloon, captionBox, drawCaption, drawSound, width } from './letters.js'
import { FORMATS, MOODS, CROP, rows, widths } from './layout.js'
import { readStory } from './spec.js'
import { TirinhaError, option } from './errors.js'
import { rad, at, move, scale, turn, apply, mul, rng, clamp, lerp, box, rect, round, I, dist, ellipse, resample, smooth } from './geom.js'

const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
const STRONG = ['furious', 'terrified', 'shocked', 'sobbing', 'inLove', 'crying', 'evil', 'panicked', 'amazed', 'heartbroken', 'scream']
const faceName = f =>
  typeof f === 'string'
    ? f
    : (f?.name ??
      (f &&
        Object.keys(f)
          .filter(k => EXPRESSIONS[k])
          .sort((a, b) => f[b] - f[a])[0]) ??
      'neutral')

/** Fills what the author left open, with the habits of comics directors. */
export function direct(story) {
  let scene = 'void',
    time = 'day',
    last = null,
    before = null
  const panels = story.panels,
    n = panels.length
  return panels.map((p, i) => {
    const cast = (p.characters ?? []).map(c =>
        typeof c === 'string' ? { id: c } : { ...c, x: { left: 0.15, center: 0.5, right: 0.85 }[c.x] ?? c.x }
      ),
      talk = p.dialogue ?? []
    scene = p.scene ?? scene
    time = p.time ?? time
    let shot = p.shot
    if (!shot) {
      const strong = cast.length === 1 && STRONG.includes(faceName(cast[0].face))
      const pick = !cast.length
        ? 'wide'
        : i === 0
          ? cast.length > 2
            ? 'wide'
            : 'full'
          : strong
            ? 'close'
            : i === n - 1
              ? cast.length === 1
                ? 'close'
                : 'medium'
              : cast.length > 2
                ? 'full'
                : ['medium', 'close', 'full'][i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 1]
      // The same shot three times in a row is dead. Change the distance.
      shot = pick === last && pick === before ? { close: 'medium', medium: 'full', full: 'medium', wide: 'full' }[pick] : pick
    }
    before = last
    last = shot
    return {
      ...p,
      characters: cast,
      dialogue: talk.map(d => ({ kind: 'speech', ...(typeof d === 'string' ? { text: d } : d) })),
      scene,
      time,
      shot
    }
  })
}

function stage(actor, look, st) {
  // The room a figure takes, in body units, measured from its bones.
  const ex = expression(actor.face),
    sk = skeleton(look, st, actor.pose ?? ex.body),
    { p } = sk,
    R = sk.R
  const spin = p.spin ? at(move(0, -sk.limb * (p.spin === -90 ? 34 * (sk.hi / 33) : 30)), turn(p.spin), move(0, -sk.hip[1] * 0.75)) : I
  const tall =
      {
        wizard: 1.35,
        topHat: 0.8,
        chef: 0.95,
        party: 0.95,
        cowboy: 0.4,
        graduation: 0.4,
        crown: 0.35,
        space: 0.55,
        halo: 0.6,
        pirate: 0.5,
        helmet: 0.25
      }[look.hat] ??
      (st.dramatic && look.species === 'human'
        ? { curly: 0.43, afro: 0.65, short: 0.22, pixie: 0.22, messy: 0.33, quiff: 0.48, bob: 0.18, long: 0.18, lob: 0.18 }[look.hair.style]
        : undefined) ??
      { afro: 0.5, pompadour: 0.55, quiff: 0.35, shonen: 0.75, mohawk: 0.7, bun: 0.45, topknot: 0.4 }[look.hair.style] ??
      0,
    carried = /umbrella|balloon/.test(JSON.stringify(actor.holding ?? '')) ? 1.5 : 0,
    ears = { rabbit: 1.1, fox: 0.5, cat: 0.35, wolf: 0.35, mouse: 0.2, robot: 0.5, duck: 0.35 }[look.species] ?? 0
  const q = (x, y) => apply(spin, [x, y]),
    H = (x, y) => apply(mul(spin, sk.HM), [x, y])
  const pts = [
      H(-1.1, 0),
      H(1.1, 0),
      H(0, -1.12 - Math.max(tall, ears, carried)),
      H(0, 1.1),
      ...Object.values(sk.arms).flatMap(arm =>
        arm.depth ? [-1, 1].map(sign => q(arm.pts[2][0] + sign * 40 * sk.limb, arm.pts[2][1])) : []
      ),
      ...['L', 'R'].flatMap(k => [q(...sk.arms[k].pts[2]), q(...sk.arms[k].pts[1]), q(...sk.legs[k][2])])
    ],
    b = box(pts),
    head = H(0, 0),
    lying = !!p.spin
  return {
    sk,
    spin,
    R,
    top: H(0, -1.12 - Math.max(tall, ears, carried))[1],
    box: b,
    head,
    chin: H(0, 1.1),
    lying,
    crops: lying
      ? [b[3], b[3], b[3], 12, 12].map(v => Math.min(14, v + 10))
      : [head[1] + R * 1.0, lerp(sk.neck[1], sk.hip[1], 0.52), sk.hip[1] + 6, lerp(sk.hip[1], -6, 0.5), 16],
    seat: p.seat ? sk.legs.L[0][1] : 0,
    air: p.air ?? 0
  }
}

/**
 * Draws a story as a list of simple steps (paths, clips and texts), so any screen can show it.
 * A wrong name in the JSON is ignored, and `validate` tells about it. With `strict` it throws.
 */
export function compose(input, opt = {}) {
  const { story, problems } = readStory(input)
  if (!story?.panels?.length || (opt.strict && problems.length)) throw new TirinhaError('This story cannot be drawn', problems)
  const st = getStyle(option('style', opt.style) ?? story.style),
    f = FORMATS[option('format', opt.format) ?? story.format] ?? FORMATS.page,
    W = f.width,
    seed = story.seed ?? story.title ?? 'tirinha'
  const looks = Object.fromEntries((story.characters ?? []).map(c => [c.id, resolve(c)])),
    panels = direct(story),
    gap = (f.gap ?? 20) * st.gutter,
    edge = 28,
    size = (story.letterSize ?? 1) * (f.width === 1600 ? 25 : 24.5) * (W / 1200) ** 0.35
  const pen = new Pen(st, seed + 'p'),
    report = [],
    transcript = []
  let y = edge
  const title = story.title && story.showTitle !== false ? story.title : null
  const titleSize = title ? Math.min(62, (62 * (W - edge * 2 - 40)) / width(title.toLocaleUpperCase(), st.font.title, 62)) : 0
  if (title) y += titleSize * 1.22 + (story.author ? 0 : 0)

  // Words per panel decide how much room a panel needs.
  const need = panels.map(
    p =>
      (p.dialogue.reduce((s, d) => s + String(d.text).length * (d.kind === 'shout' ? 1.7 : 1), 0) +
        (p.caption ? String(p.caption.text ?? p.caption).length * 0.6 : 0)) /
        60 +
      (p.characters.length > 2 ? 0.5 : 0)
  )
  const grid =
    story.layout?.reduce((a, b) => a + b, 0) === panels.length
      ? story.layout.reduce((r, k) => {
          const s = r.flat().length
          r.push(Array.from({ length: k }, (_, i) => s + i))
          return r
        }, [])
      : rows(panels, f, need)
  const boxes = [],
    tall = story.panelHeight ?? 1
  grid.forEach((row, r) => {
    const ws = widths(row, panels, W - edge * 2, gap, r, need)
    let h =
      f.row * tall * (row.length === 1 ? (panels[row[0]].size === 'wide' || f.per > 1.2 ? 0.96 : 1) : row.length > 2 && f.per < 3 ? 0.9 : 1)
    row.forEach((i, q) => {
      const t = lettersFor(panels[i], st, size, ws[q])
      h = Math.max(
        h,
        Math.min(f.row * 1.4, t.height / (t.side ? 0.8 : panels[i].shot === 'full' || panels[i].shot === 'wide' ? 0.36 : 0.42))
      )
    })
    let x = edge
    const cut = (a, b) => ([a, b].some(i => i !== undefined && ['slant'].includes(panels[i]?.border)) ? 34 : 0)
    row.forEach((i, q) => {
      const l = q ? cut(row[q - 1], i) : 0,
        rr = q < row.length - 1 ? cut(i, row[q + 1]) : 0
      boxes[i] = { x, y, w: ws[q], h, l, r: rr }
      x += ws[q] + gap
    })
    y += h + gap
  })
  // A square post stays square.
  if (f.fit && !story.panelHeight) {
    const k = clamp(
      (f.fit - edge * 2 - (title ? titleSize * 1.22 : 0) - gap * (grid.length - 1)) /
        boxes.filter((_, i) => grid.some(r => r[0] === i)).reduce((s, b) => s + b.h, 0),
      0.6,
      1.6
    )
    let Y = edge + (title ? titleSize * 1.22 : 0)
    for (const r of grid) {
      for (const i of r) {
        boxes[i].y = Y
        boxes[i].h *= k
      }
      Y += boxes[r[0]].h + gap
    }
    y = Y
  }
  const H = y - gap + edge + (story.author ? 20 : 0),
    gutter = st.dark ? '#08080b' : st.paper
  pen.path([rect(0, 0, W, H)], gutter)
  if (title) {
    const s = title.toLocaleUpperCase()
    if (st.dramatic) {
      const half = width(s, st.font.title, titleSize) / 2
      const room = W / 2 - edge - half - 30
      const y = edge + 0.54 * titleSize
      if (room > 45)
        for (const side of [-1, 1]) {
          const x = W / 2 + side * (half + 30)
          pen.blot(
            [
              [x, y - 3],
              [x + side * room, y],
              [x, y + 3]
            ],
            st.ink
          )
          for (let i = 0; i < 3; i++) {
            const u = x + side * (11 + 12 * i)
            pen.blot(
              [
                [u - 8, y + 11],
                [u, y - 11],
                [u + 6, y - 11],
                [u - 3, y + 11]
              ],
              st.fill === 'tone' ? st.ink : '#ec5032'
            )
          }
        }
      pen.text(s, W / 2, edge + titleSize * 0.88, titleSize, { font: st.font.title, color: st.ink })
    } else
      pen.text(s, W / 2, edge + titleSize * 0.88, titleSize, {
        font: st.font.title,
        color: st.sfx[0] === '#f6efdf' || st.fill === 'tone' ? '#ffffff' : st.dark ? '#d3202a' : st.sfx[0],
        outline: st.negative ? st.paper : st.dark ? '#ffffff' : st.ink,
        outlineWidth: titleSize * 0.16
      })
  }
  panels.forEach((p, i) =>
    drawPanel(pen, p, boxes[i], { st, looks, size, seed: seed + i, index: i, report, transcript, bg: story.background })
  )
  if (story.author)
    pen.text(story.author, W - edge, H - 14, 17, { anchor: 'end', color: st.dark ? '#ffffff' : st.ink, font: st.font.caption })
  return {
    width: W,
    height: H,
    ops: pen.ops,
    title: story.title ?? '',
    description: transcript.join('\n'),
    language: story.language,
    panels: boxes,
    report
  }
}

// Beside the head in wide panels, above the heads in the others.
const beside = (p, w, h) =>
  p.characters.length === 1 &&
  w > h * 1.12 &&
  p.dialogue.length &&
  p.dialogue.length < 3 &&
  ['close', 'medium', 'extreme', 'knee'].includes(p.shot)
function lettersFor(p, st, size, w) {
  const side = beside(p, w, 455),
    max = side ? w * 0.5 : Math.min(w * (p.dialogue.length > 1 && w > 520 ? 0.5 : 0.84), 470)
  const list = p.dialogue.map(d => balloon(d, st, size, max)),
    cap = p.caption ? captionBox(String(p.caption.text ?? p.caption), st, size, Math.min(w * 0.86, 620)) : null
  let height = list.reduce((s, b) => s + b.h + 6, 0) + (cap && cap.at !== 'bottom' ? cap.h : 0)
  if (!side && list.length > 1 && w > 520) height *= 0.72
  return { list, cap, side, height }
}
function place(list, cap, heads, w, pad, top0, zone) {
  // Reading order: the next balloon is to the right and a bit lower, or clearly below. Never up or back.
  const done = []
  const L = zone ? zone[0] : pad,
    R = zone ? zone[1] : w - pad
  for (const b of list) {
    const hx = heads[b.speaker],
      want = clamp(
        zone && !b.off
          ? zone[2]
            ? R - b.w / 2 - 30
            : L + b.w / 2 + 30
          : hx === undefined
            ? !b.speaker
              ? w / 2
              : b.from === 'left'
                ? L + b.w / 2 + 46
                : b.from && b.from !== 'right'
                  ? w / 2
                  : R - b.w / 2 - 46
            : lerp(hx, w / 2, 0.12),
        L + b.w / 2,
        Math.max(L + b.w / 2, R - b.w / 2)
      ),
      prev = done[done.length - 1]
    const capHit = x => cap && x - b.w / 2 < cap.x + cap.w + 8,
      clash = (x, y) => done.some(o => Math.abs(o.x - x) < (o.w + b.w) / 2 + 7 && Math.abs(o.y - y) < (o.h + b.h) / 2 + 5)
    let best
    for (let k = -8; k <= 8; k++) {
      const x = clamp(want + k * w * 0.055, L + b.w / 2, Math.max(L + b.w / 2, R - b.w / 2))
      let y = (capHit(x) ? cap.y + cap.h + 6 : top0) + b.h / 2
      if (prev)
        y = Math.max(
          y,
          x - b.w / 2 >= prev.x + prev.w / 2 - 4
            ? prev.y - prev.h / 2 + Math.min(prev.h, b.h) * 0.22 + b.h / 2
            : prev.y + prev.h * 0.5 + b.h * 0.5 - Math.min(prev.h, b.h) * 0.0
        )
      while (clash(x, y)) y += 6
      const cost =
        y +
        b.h / 2 +
        Math.abs(x - want) * 0.32 +
        (hx !== undefined && Object.entries(heads).some(([id, q]) => id !== b.speaker && Math.abs(q - x) < Math.abs(hx - x)) ? 34 : 0)
      if (!best || cost < best.cost) best = { x, y, cost }
    }
    done.push(Object.assign(b, { x: best.x, y: best.y }))
  }
  return done.reduce((m, b) => Math.max(m, b.y + b.h / 2), cap ? cap.y + cap.h : 0)
}

function drawPanel(pen, p, b, { st, looks, size, seed, index, report, transcript, bg }) {
  const { w, h } = b,
    rand = rng(seed + 'x'),
    pad = 12,
    cast = p.characters.filter(c => looks[c.id]),
    n = cast.length
  // Who looks where: people look at each other. One alone looks into the open space.
  const inRow = cast.map((c, i) => ({ ...c, look: looks[c.id], i })).sort((a, z) => (a.x ?? (a.i + 0.5) / n) - (z.x ?? (z.i + 0.5) / n))
  const speaks = id => p.dialogue.find(d => d.speaker === id && !['thought'].includes(d.kind))
  inRow.forEach((c, i) => {
    c.facing =
      c.facing ??
      (n === 1
        ? 'right'
        : i < n / 2 - 0.01 && !(n % 2 && i === (n - 1) / 2)
          ? 'right'
          : i === (n - 1) / 2
            ? i % 2
              ? 'left'
              : 'right'
            : 'left')
    c.flip = c.facing === 'left'
    // A person who talks has an open mouth, so the reader knows who it is.
    const ex = expression(c.face)
    if (speaks(c.id) && n > 1 && ex.o < 0.1 && ['line', 'wobble'].includes(ex.k))
      c.face = { ...ex, k: 'open', o: 0.3, t: 1, g: 1, w: ex.w * 0.85 }
    c.fig = stage(c, c.look, st)
  })
  const { list, cap } = lettersFor(p, st, size, w),
    side = beside(p, w, h) && n === 1,
    capBottom = p.caption?.at === 'bottom'
  if (cap) {
    cap.x = capBottom ? w - cap.w - 8 : 8
    cap.y = capBottom ? h - cap.h - 8 : 8
  }
  list.forEach(o => {
    o.off = !!o.speaker && !cast.some(c => c.id === o.speaker)
  })
  const topCap = cap && !capBottom ? cap : null

  // Camera
  // When the words take the room the camera comes closer, so people do not get tiny under tall balloons.
  const words = side ? 0 : (lettersFor(p, st, size, w).height * 0.85) / h
  const crop = inRow.some(c => c.fig.lying) ? 4 : p.shot === 'full' && index && words > 0.36 && !p.objects ? 2 : (CROP[p.shot] ?? 2),
    tight = crop < 2,
    unit = c => {
      const g = c.fig.box,
        hw = c.fig.R * (tight ? 1.28 : 1.45)
      return tight && !c.fig.lying
        ? [c.fig.head[0] - hw, c.fig.head[0] + hw]
        : [
            Math.min(lerp(c.fig.head[0], g[0], tight ? 0 : 0.82), c.fig.head[0] - hw),
            Math.max(lerp(c.fig.head[0], g[2], 0.82), c.fig.head[0] + hw)
          ]
    }
  // Things on the floor stand in the line with the people, so nothing hides behind a back. Seats go under who sits.
  const objs = (p.objects ?? []).map(o => (typeof o === 'string' ? { name: o } : { ...o })),
    spot = o => (typeof o.x === 'number' ? o.x : ({ left: 0, center: 0.5, right: 1 }[o.x] ?? 1.1)),
    sitters = inRow.filter(c => c.fig.seat || c.fig.lying),
    row = inRow.map((c, i) => ({ c, at: c.x ?? (i + 0.5) / n }))
  if (p.scene === 'bedroom' && inRow.some(c => c.fig.lying && !c.fig.air) && !objs.some(o => o.name === 'bed')) objs.push({ name: 'bed' })
  for (const o of objs) {
    const q = objectBox(o.name, st),
      k = o.scale ?? 1
    o.box = [q[0] * k, q[1] * k, q[2] * k, q[3] * k]
    if (SEATS.test(o.name) && sitters.length)
      ((o.under = sitters), (o.scale = o.scale ?? (/bed/.test(o.name) && sitters[0].fig.lying ? 1.22 : 1)))
    else if (n && !o.back && !o.front && !o.y && !tight) row.push({ o, at: spot(o) })
  }
  row.sort((a, z) => a.at - z.at)
  let cur = 0
  const near = (p.close ?? inRow.some(c => /hug|kiss/i.test((c.pose?.name ?? c.pose ?? '') + faceName(c.face)))) ? -26 : tight ? 6 : 16
  row.forEach(({ c, o }, i) => {
    let [a, z] = c ? unit(c) : [o.box[0], o.box[2]]
    if (c?.flip || o?.flip) [a, z] = [-z, -a]
    ;(c ?? o).pos = cur - a
    cur += z - a + (i < row.length - 1 ? near : 0)
  })
  // Nobody puts a hand on the face of a neighbor by accident: move apart until every face is free.
  const world = (c, q) => [c.pos + (c.flip ? -1 : 1) * q[0], q[1]],
    reach = c =>
      ['L', 'R'].flatMap(k => {
        const [, E, W] = c.fig.sk.arms[k].pts,
          a = rad(c.fig.sk.arms[k].angle)
        return [
          apply(c.fig.spin, W),
          apply(c.fig.spin, [W[0] + Math.cos(a) * 36 * c.fig.sk.limb, W[1] + Math.sin(a) * 36 * c.fig.sk.limb]),
          apply(c.fig.spin, lerpP(E, W, 0.5)),
          apply(c.fig.spin, E)
        ]
      })
  for (let i = 1; i < row.length; i++) {
    const a = row[i - 1].c,
      z = row[i].c
    if (!a || !z) continue
    let push = 0
    const near2 = near < 0 ? 0 : 140,
      torso = c => [[c.pos + (c.flip ? -1 : 1) * c.fig.sk.T(0, 0.55)[0], c.fig.sk.T(0, 0.55)[1]], c.fig.sk.sh * 1.2],
      into = (c, o) =>
        reach(c).some(q => {
          const [t, r] = torso(o),
            v = world(c, q)
          return Math.hypot(v[0] - t[0], (v[1] - t[1]) * 0.6) < r
        })
    const hits = () =>
      reach(a).some(q => dist(world(a, q), [z.pos + push + (z.flip ? -1 : 1) * z.fig.head[0], z.fig.head[1]]) < z.fig.R * 1.22 + 6) ||
      reach(z).some(q => dist([z.pos + push + (z.flip ? -1 : 1) * q[0], q[1]], world(a, a.fig.head)) < a.fig.R * 1.22 + 6)
    while (push < 170 && hits()) push += 8
    if (!a.fig.lying && !z.fig.lying) {
      const p0 = z.pos
      let more = 0
      while (more < near2 && ((z.pos = p0 + push + more), into(a, z) || into(z, a))) more += 8
      z.pos = p0
      push += more
    }
    if (push) {
      for (const t of row.slice(i)) (t.c ?? t.o).pos += push
      cur += push
    }
  }
  // A wide panel lets people breathe instead of standing together in the middle.
  if (!tight && row.length > 1 && (w > h * 1.45 || p.spacing !== undefined)) {
    const spare = p.spacing ?? clamp((w / h - 1.45) * 85, 0, 95) * (near < 0 ? 0 : 1)
    row.forEach((t, i) => {
      ;(t.c ?? t.o).pos += spare * i
    })
    cur += spare * (row.length - 1)
  }
  const total = Math.max(cur, 90)
  row.forEach(({ c, o }) => {
    ;(c ?? o).pos -= total / 2
  })
  const top = n ? Math.min(...inRow.map(c => (p.shot === 'extreme' ? c.fig.head[1] - c.fig.R * 0.72 : c.fig.top))) : -330,
    low = n ? Math.max(...inRow.map(c => c.fig.crops[crop])) : 20,
    region = Math.max(inRow.some(c => c.fig.lying) ? 270 : 60, low - top)
  let cam, bottom
  const headX = s => Object.fromEntries(inRow.map(c => [c.id, cam0(s) + (c.pos + (c.flip ? -1 : 1) * c.fig.head[0]) * s]))
  const cam0 = s => {
    if (side) return w * (inRow[0].flip ? 0.73 : 0.27)
    const room = w - total * s
    return w / 2 + (n === 1 && room > 60 ? clamp(room * 0.16, 0, w * 0.09) * (inRow[0].flip ? 1 : -1) : 0)
  }
  const fit = Hb => {
    const head = Hb + (Hb ? 6 : 0) + h * (p.shot === 'extreme' ? 0.0 : 0.035),
      avail = h - head,
      maxW = side ? w * 0.56 : w - (tight ? 6 : 26)
    let s = Math.min(avail / region, maxW / total) * (p.shot === 'wide' ? (Hb > h * 0.3 ? 0.92 : 0.78) : 1)
    s = Math.max(s, 0.24)
    let floor = head - top * s
    if (n && !tight) floor = Math.max(floor, h * (crop >= 4 ? 0.945 : 0.99) - (p.shot === 'wide' ? h * 0.035 : 0))
    else if (floor + low * s < h) floor = h - low * s
    return { s, floor, x: cam0(s) }
  }
  // The letters take the smallest room that keeps every head free.
  const free = c =>
    inRow.every(a => {
      const hx = c.x + (a.pos + (a.flip ? -1 : 1) * a.fig.head[0]) * c.s,
        hy = c.floor + a.fig.head[1] * c.s,
        r = a.fig.R * c.s,
        topY = c.floor + a.fig.top * c.s
      return list.every(o => {
        const nx = clamp(hx, o.x - o.w / 2, o.x + o.w / 2),
          ny = clamp(hy, o.y - o.h / 2, o.y + o.h / 2)
        return (
          Math.hypot((nx - hx) / (r * 1.13), (ny - hy) / (r * 1.13)) > 1 &&
          !(Math.abs(o.x - hx) < o.w / 2 && o.y + o.h / 2 > Math.max(topY, hy - r * 1.4) && o.y < hy)
        )
      })
    })
  if (side) {
    const flip = inRow[0].flip
    cam = fit(topCap ? topCap.h * 0.5 : 0)
    const reach = inRow[0].fig.R * cam.s * 1.2,
      hx = headX(cam.s)[inRow[0].id]
    const zone = flip ? [pad, hx - reach, 1] : [hx + reach, w - pad]
    bottom = place(list, topCap, {}, w, pad, pad + 4, zone)
    const slack = h - bottom - pad
    if (slack > 40)
      list.forEach(o => {
        o.y += Math.min(slack * 0.36, h * 0.16)
      })
  } else {
    for (const k of [0.5, 0.62, 0.74, 0.86, 1, 1.1]) {
      cam = fit(0)
      for (let r = 0; r < 3; r++) {
        bottom = place(list, topCap, headX(cam.s), w, pad, pad)
        cam = fit((list.length || topCap ? bottom : 0) * k)
      }
      if (free(cam)) break
    }
  }
  const { s, floor, x: cx } = cam
  // Balloons come down to be near who speaks, while the order, the faces and the other balloons stay as they are.
  if (!side)
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i],
        c = inRow.find(q => q.id === o.speaker)
      if (!c) continue
      const goal = floor + c.fig.top * s - Math.min(34, h * 0.07) - o.h / 2,
        y0 = o.y
      for (let y = y0; y <= Math.min(goal, y0 + h * 0.4); y += 4) {
        o.y = y
        if (
          !free(cam) ||
          list.some((q, k) => k !== i && Math.abs(q.x - o.x) < (q.w + o.w) / 2 + 6 && Math.abs(q.y - o.y) < (q.h + o.h) / 2 + 5) ||
          list.some((q, k) => k > i && q.y - q.h / 2 < y - o.h / 2 + Math.min(q.h, o.h) * 0.2)
        ) {
          o.y = Math.max(y0, y - 4)
          break
        }
      }
    }

  // Draw
  const shape = panelShape(p, b, st, rand),
    local = new Pen(st, seed)
  local.lw = 1
  const art = () => {
    const sc0 = s * (tight ? 0.8 : p.shot === 'medium' ? 0.92 : 1),
      fill = n && w > h * 1.5 ? clamp(w / 900 / sc0, 1, 1.28) : 1,
      sc = sc0 * fill,
      fy = tight ? floor - (floor - h * 0.5) * 0.2 : floor,
      v = {
        l: -cx / sc,
        r: (w - cx) / sc,
        t: -fy / sc,
        b: (h - fy) / sc,
        time: p.time,
        seed: index % 1,
        pan: 0,
        soft: tight ? 1.7 : 1,
        color: bg,
        skip: objs.map(o => o.name)
      }
    const back = p.backdrop,
      solid = back && back !== 'scene'
    if (solid) {
      const c = /^#/.test(back) ? back : (MOODS[back] ?? '#f6e3c5')
      local.blot(rect(-9, -9, w + 18, h + 18), c, 1, 'bg')
      if (st.halftone) local.path([rect(-9, -9, w + 18, h + 18)], { pattern: 'dots', pitch: 12, r: 3, color: st.color('#ffffff', 'bg') })
    } else local.in(at(move(cx, fy), scale(sc)), () => local.with({ lw: clamp(s, 0.5, 1.6) ** 0.6 }, () => drawScene(local, p.scene, v)))
    // Noir needs a lamp somewhere: a pool of light and the stripes of a window blind.
    if (st.fill === 'cut' && !solid && !OUTDOOR.includes(p.scene)) {
      const lx = w * (inRow[0]?.flip ? 0.3 : 0.66),
        k = h / 9
      local.raw(ellipse(lx, h * 0.98, w * 0.36, h * 0.1), '#34343c')
      for (let q = 0; q < 6; q++) {
        const y = h * 0.12 + q * k,
          d = h * 0.13
        local.raw(
          [
            [lx - h * 0.3, y + d],
            [lx + h * 0.3, y],
            [lx + h * 0.3, y + k * 0.5],
            [lx - h * 0.3, y + d + k * 0.5]
          ],
          '#34343c'
        )
      }
    }
    const H0 = inRow[0],
      fx = [].concat(p.effects ?? []),
      ink = st.fill === 'cut' ? (solid ? st.ink : '#ffffff') : st.ink,
      hx = n ? inRow.reduce((q, c) => q + cx + (c.pos + (c.flip ? -1 : 1) * c.fig.head[0]) * s, 0) / n : w / 2,
      hy = n ? floor + (tight ? H0.fig.head[1] : H0.fig.head[1] * 0.72) * s : h * 0.55
    const E = {
      w,
      h,
      cx: hx,
      cy: hy,
      rx: Math.min(w * 0.46, (n > 1 ? total * 0.5 : H0?.fig.R * 1.9 || 90) * s),
      busy: inRow.map(c => [cx + (c.pos + (c.flip ? -1 : 1) * c.fig.head[0]) * s, floor + c.fig.top * s, c.fig.R * 1.5 * s]),
      ry: Math.min(h * 0.44, (H0?.fig.R ?? 60) * (tight ? 1.7 : 2.5) * s),
      ink
    }
    for (const k of fx) drawEffect(local, k, { ...E, front: false }, rand)
    const lw = clamp(s, 0.32, 3) ** 0.62,
      put = o => {
        const seat = o.under && o.under.reduce((q, c) => q + c.pos, 0) / o.under.length,
          X =
            o.pos !== undefined
              ? cx + o.pos * s
              : o.under
                ? cx + seat * s
                : typeof o.x === 'number'
                  ? o.x * w
                  : ({ left: w * 0.17, center: w * 0.5, right: w * 0.83 }[o.x] ?? w * 0.84),
          k = (o.scale ?? 1) * s
        local.in(
          at(
            move(
              X,
              (o.front ? Math.min(h * 0.99, floor + 26 * s) : o.under ? floor - 4 * s : floor - (o.back ? 26 : 6) * s) - (o.y ?? 0) * h
            ),
            scale(k * (o.flip ? -1 : 1), k)
          ),
          () => local.with({ lw }, () => drawObject(local, o.name, o.color))
        )
      }
    objs.filter(o => !o.front).forEach(put)
    const order = [...inRow].sort((a, z) => (a.front ? 1 : 0) - (z.front ? 1 : 0))
    const actorStyle =
      !solid && !p.silhouette && (OUTDOOR.includes(p.scene) || homes.includes(p.scene)) ? litStyle(st, p.time, homes.includes(p.scene)) : st
    for (const c of order) {
      const F = c.fig,
        bed = F.lying && objs.find(o => o.under && o.name === 'bed'),
        m = at(move(cx + c.pos * s, floor - (bed ? 74 * s : 0)), scale(c.flip ? -s : s, s))
      local.with({ lw }, () =>
        local.in(m, () => {
          if (F.air && !F.lying && !tight) local.raw(ellipse(0, 2, F.sk.sh * 1.2, 7), '#1d1a40', 0.2)
          else if (!tight && !solid && st.fill !== 'cut' && st.fill !== 'carve' && !st.negative)
            local.raw(ellipse(F.lying ? -20 : 0, 2, F.lying ? 150 : F.sk.sh * 1.55, 9), '#1d1a40', 0.16)
          if (F.seat && !objs.some(o => o.under) && c.seat !== false)
            local.shape(round(-46, F.seat + 12 * F.sk.limb, 92, -F.seat - 12 * F.sk.limb, 8), '#a9713f', { role: 'prop' })
          if (st.dramatic && !tight && !F.air && !F.seat && !F.lying && !solid)
            for (const foot of Object.values(F.sk.legs))
              if (foot[2][1] > -20 * F.sk.limb) local.blot(ellipse(foot[2][0], 2, 28, 5), st.ink, 0.43)
          local.with({ style: actorStyle }, () => {
            c.out = drawFigure(local, c.look, {
              face: c.face,
              pose: c.pose,
              view: c.facing === 'back' ? 'back' : 'side',
              yaw: c.facing === 'front' ? 0 : (c.yaw ?? 0.5),
              holding: c.holding,
              silhouette: p.silhouette ? st.ink : undefined
            })
          })
          const kinds = c.symbols !== undefined ? [].concat(c.symbols).filter(k => SYMBOLS.includes(k)) : c.out.ex.fx ? [c.out.ex.fx] : []
          if (!p.silhouette && c.facing !== 'back') {
            const old = local.m
            local.m = c.out.HM
            drawSymbols(local, c.out.ex, kinds)
            local.m = old
          }
        })
      )
    }
    for (const c of inRow)
      if (c.fig.lying && objs.some(o => o.under && o.name === 'bed'))
        local.in(at(move(cx + c.pos * s, floor), scale(c.flip ? -s : s, s)), () =>
          local.with({ lw }, () => {
            local.shape(
              smooth([
                [-14, -132, 1],
                [40, -146],
                [110, -128],
                [168, -112],
                [176, -44, 1],
                [80, -38],
                [-18, -42, 1]
              ]),
              '#6fa8dc',
              { role: 'cloth' }
            )
            local.shape(
              smooth([
                [-22, -134],
                [14, -150],
                [28, -96],
                [20, -42],
                [-22, -40]
              ]),
              '#fdf6e6',
              { role: 'cloth', shade: 0.5 }
            )
          })
        )
    objs.filter(o => o.front).forEach(put)
    for (const k of fx) drawEffect(local, k, { ...E, front: true }, rand)
  }
  if (p.tilt) {
    const t = clamp(p.tilt, -14, 14),
      z = 1 + Math.abs(t) * 0.016
    local.in(at(move(w / 2, h / 2), turn(t), scale(z), move(-w / 2, -h / 2)), art)
  } else art()
  // Sounds go where they hide the least.
  const heads = inRow.map(c => c.out && { x: c.out.head[0], y: c.out.head[1], r: c.out.headR }).filter(Boolean),
    sounds = [].concat(p.sfx ?? []).map(q => (typeof q === 'string' ? { text: q } : q))
  sounds.forEach((q, k) => {
    let fs = 1.25 * Math.min(h * 0.2, 92) * (q.size === 'large' ? 1.5 : q.size === 'small' ? 0.62 : 1)
    const text = q.text.toLocaleUpperCase(),
      W1 = width(text, st.font.sfx, fs)
    if (W1 > w * 0.8) fs *= (w * 0.8) / W1
    const spin = q.spin ?? (k % 2 ? 7 : -8)
    let best, tw
    for (let turn = 0; turn < 5 && (!best || best.c > 62); turn++) {
      best = null
      fs *= 0.8
      tw = width(text, st.font.sfx, fs)
      for (const fx of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95])
        for (const fy of [0.3, 0.45, 0.6, 0.75, 0.88]) {
          const X = clamp(w * fx, tw / 2 + 12, w - tw / 2 - 12),
            Y = h * fy,
            y0 = Y - fs * 0.35
          let c = Math.abs(fy - 0.72) * 20
          // Letters never touch a face.
          for (const o of heads) {
            const away = Math.hypot(Math.max(0, Math.abs(X - o.x) - tw / 2), Math.max(0, Math.abs(y0 - o.y) - fs * 0.45)) / (o.r * 1.12)
            if (away < 1) c += 120 + 300 * (1 - away)
          }
          for (const o of heads) c += Math.max(0, o.r * 1.35 + Math.hypot(tw * 0.32, fs * 0.4) - Math.hypot(X - o.x, y0 - o.y)) * 6
          for (const o of list) c += Math.abs(X - o.x) < (tw + o.w) / 2 && Math.abs(y0 - o.y) < (fs + o.h) / 2 ? 900 : 0
          if (cap && Math.abs(X - cap.x - cap.w / 2) < (tw + cap.w) / 2 && Math.abs(y0 - cap.y - cap.h / 2) < (fs + cap.h) / 2) c += 900
          for (const k of inRow)
            if (k.out) {
              const [X1, Y1] = k.out.chest,
                r = k.out.headR
              if (Math.abs(X - X1) < tw * 0.5 + r * 0.7 && y0 > Y1 - r * 1.2) c += 34 * (1 - Math.abs(X - X1) / (tw * 0.5 + r * 0.7)) + 12
            }
          for (const o of heads) c += Math.max(0, 1 - Math.abs(X - o.x) / (tw * 0.5 + o.r * 1.1)) * (y0 > o.y ? 70 : 10)
          for (const o of list) {
            const q = heads.find((_, j) => inRow[j].id === o.speaker)
            if (q)
              for (const t of [0.35, 0.5, 0.65])
                if (Math.abs(lerp(o.x, q.x, t) - X) < tw * 0.5 && Math.abs(lerp(o.y, q.y, t) - y0) < fs * 0.6) c += 60
          }
          for (const o of sounds.slice(0, k)) c += Math.abs(o._y - Y) < fs && Math.abs(o._x - X) < tw ? 800 : 0
          if (!best || c < best.c) best = { c, X, Y }
        }
    }
    q._x = best.X
    q._y = best.Y
    drawSound(local, text, best.X, best.Y, fs, q.color ?? st.sfx[(index + k) % 3], spin)
  })
  // Balloons, first to last. Two in a row from the same person are joined.
  list.forEach((o, i) => {
    const who = inRow.find(c => c.id === o.speaker),
      prev = list[i - 1],
      next = list[i + 1],
      join = prev && prev.speaker === o.speaker && prev.kind === o.kind && o.kind === 'speech' && prev.shape ? prev : null
    let aim
    if (who?.out) {
      const m = who.out.mouth,
        H0 = who.out.head,
        r = who.out.headR,
        d = dist([o.x, o.y], m) || 1,
        ux = (o.x - m[0]) / d,
        uy = (o.y - m[1]) / d
      let t = d
      for (let q = 0; q < d; q += 3) {
        const X = m[0] + ux * q,
          Y = m[1] + uy * q
        if (Math.hypot(X - H0[0], Y - H0[1]) > r * 1.2) {
          t = q
          break
        }
      }
      aim = [m[0] + ux * t, m[1] + uy * t]
      const edge = dist(aim, [o.x, o.y])
      if (t >= d || edge < Math.min(o.h, o.w) * 0.5 + 10) {
        const e = Math.min(o.w / 2 / Math.abs(ux || 1e-6), o.h / 2 / Math.abs(uy || 1e-6)) + 15
        aim = [o.x - ux * e, o.y - uy * e]
      }
      // Long tails are ugly: they only need to point.
      const far = dist(aim, [o.x, o.y]),
        body = Math.min(o.w / 2 / Math.abs(ux || 1e-6), o.h / 2 / Math.abs(uy || 1e-6)),
        keep = body + Math.min((far - body) * 0.92, 330)
      if (far > keep) aim = [o.x - ux * keep, o.y - uy * keep]
    } else if (o.speaker) {
      const left = o.from ? o.from === 'left' : o.x < w / 2
      aim = o.from === 'top' ? [o.x, -14] : o.from === 'bottom' ? [o.x, h + 14] : [left ? -14 : w + 14, clamp(o.y + o.h * 0.62, 0, h - 10)]
    }
    if (next && next.speaker === o.speaker && next.kind === o.kind && o.kind === 'speech') aim = null
    drawBalloon(local, o, { aim, join, rand })
  })
  if (cap) drawCaption(local, cap, cap.x, cap.y)

  // Border
  pen.in(move(b.x, b.y), () => {
    const M = move(b.x, b.y),
      sh = shape
    pen.clip(sh, () => pen.ops.push(...shiftOps(local.ops, b.x, b.y)))
    if (p.border !== 'none' && st.frame.line > 0.1) {
      const line = Math.max(st.line, 2) * st.frame.line
      const old = pen.style,
        c = st.dark ? '#ffffff' : st.ink
      const n = st.passes > 1 ? 2 : 1
      for (let i = 0; i < n; i++) {
        const e = resample(sh, 40),
          o = pen.wob(
            e.map(q => apply(M, q)),
            st.frame.wobble
          )
        const inn = pen.wob(
          shrink(e, line, w, h).map(q => apply(M, q)),
          st.frame.wobble
        )
        pen.path([o, inn], c, 1, true)
      }
      pen.style = old
    }
  })
  for (const d of p.dialogue) transcript.push(`${looks[d.speaker]?.name ?? d.speaker ?? ''}: ${d.text}`.replace(/\*\*/g, ''))
  if (p.caption) transcript.push(String(p.caption.text ?? p.caption))
  report.push({
    index,
    shot: p.shot,
    scene: p.scene,
    w,
    h,
    scale: s,
    heads: heads.map((o, i) => ({ ...o, id: inRow[i].id })),
    balloons: list.map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h, n: o.n, speaker: o.speaker, text: o.text, kind: o.kind })),
    caption: cap && { x: cap.x, y: cap.y, w: cap.w, h: cap.h }
  })
}
const SEATS = /sofa|chair|bench|stool|bed|bike/i,
  sizes = {}
function objectBox(name, st) {
  if (!sizes[name]) {
    const q = new Pen({ ...st, fill: 'flat', shade: null, color: () => '#000000', passes: 1, wobble: 0, line: 0, rim: false }, 1)
    drawObject(q, name)
    const pts = q.ops.flatMap(o => o.d?.flat() ?? [])
    sizes[name] = pts.length ? box(pts) : [-20, -40, 20, 0]
  }
  return sizes[name]
}
function panelShape(p, b, st, rand) {
  const { w, h, l, r } = b,
    R = p.border === 'round' ? 60 : st.frame.radius
  if (p.border === 'jagged') {
    const q = resample(rect(6, 6, w - 12, h - 12), 46)
    return q.map(([x, y], i) =>
      i % 2
        ? [x + (w / 2 - x) * 0.035, y + (h / 2 - y) * 0.045]
        : [x - (x < 12 ? 5 : x > w - 12 ? -5 : 0), y - (y < 12 ? 5 : y > h - 12 ? -5 : 0)]
    )
  }
  if (l || r)
    return [
      [l ? l * 0.5 : 0, 0],
      [w + (r ? r * 0.5 : 0), 0],
      [w - (r ? r * 0.5 : 0), h],
      [-(l ? l * 0.5 : 0), h]
    ]
  return R ? round(0, 0, w, h, R) : rect(0, 0, w, h)
}
const shrink = (p, t, w, h) => p.map(([x, y]) => [x + ((w / 2 - x) / (w / 2)) * t, y + ((h / 2 - y) / (h / 2)) * t])
const shiftOps = (ops, x, y) =>
  ops.map(o =>
    o.k === 'text'
      ? { ...o, x: o.x + x, y: o.y + y }
      : { ...o, d: o.d.map(p => p.map(q => [q[0] + x, q[1] + y])), ...(o.items ? { items: shiftOps(o.items, x, y) } : {}) }
  )
