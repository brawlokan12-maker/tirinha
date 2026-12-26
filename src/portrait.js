// One character alone, for avatars and character sheets.
import { Pen } from './pen.js'
import { getStyle, litStyle } from './styles.js'
import { resolve } from './character.js'
import { drawFigure, measure } from './body.js'
import { drawSymbols } from './effects.js'
import { color } from './colors.js'
import { at, move, scale } from './geom.js'
import { readCharacter } from './spec.js'
import { TirinhaError, option } from './errors.js'

export const bounds = ops => {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity
  for (const o of ops)
    for (const part of o.d ?? [])
      for (const [x, y] of part) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
  return { x0, x1, y0, y1 }
}

/** Draws one character. `crop` is "full" or "head". Gives a page, like `compose`. */
export function portrait(input, options = {}) {
  const {
    style,
    time = 'day',
    yaw = 0.5,
    face = 'happy',
    pose,
    facing = 'right',
    holding,
    crop = 'full',
    size = 400,
    background,
    strict
  } = options
  const { character, problems } = readCharacter(input)
  if (!character || (strict && problems.length)) throw new TirinhaError('This character cannot be drawn', problems)
  if (!Number.isFinite(yaw) || Math.abs(yaw) > 1) throw new TirinhaError('"yaw" must be between -1 and 1')
  if (typeof time !== 'string') throw new TirinhaError('Expected a time of day')
  option('time', time)
  option('style', style)
  option('expression', face)
  option('pose', pose)
  option('facing', facing)
  option('holding', holding)
  option('crop', crop, ['full', 'head'])
  if (!Number.isFinite(size) || size <= 0) throw new TirinhaError('"size" must be a number above 0')

  const st = litStyle(getStyle(style), time),
    look = resolve(character),
    head = crop === 'head',
    side = facing === 'left' ? -1 : 1
  const width = head ? size : size * 0.72,
    height = size,
    pen = new Pen(st, character.id)
  if (background !== 'none')
    pen.path(
      [
        [
          [0, 0],
          [width, 0],
          [width, height],
          [0, height]
        ]
      ],
      color(background) ?? st.paper
    )

  const how = {
      face,
      view: facing === 'back' ? 'back' : 'side',
      yaw: facing === 'front' ? 0 : yaw,
      pose: head ? (pose ?? 'standing') : pose
    },
    probe = new Pen(st, 1),
    first = drawFigure(probe, look, how)
  let place
  if (head) {
    // Long ears and tall hats need more room above: the head goes down a little, then gets smaller. Raised hands do not count.
    const calm = new Pen(st, 1),
      above = drawFigure(calm, look, { ...how, pose: 'standing' }).head[1] - bounds(calm.ops).y0,
      k = Math.min(size / (measure(look, st).R * 3.5), (height * 0.61) / above),
      y = Math.max(height * 0.56, height * 0.03 + above * k)
    pen.lw = k ** 0.62
    place = at(move(width / 2 - first.head[0] * k * side, y - first.head[1] * k), scale(k * side, k))
  } else {
    // A pose that is wider than the picture (a kick, someone lying down) is made smaller and centered, never cut.
    const { x0, x1, y0, y1 } = bounds(probe.ops),
      normal = size / 470,
      wide = Math.max(-x0, x1) * normal > width * 0.48
    const k = Math.min(normal, (width * 0.96) / (wide ? x1 - x0 : 1), (height * 0.94) / (y1 - y0)),
      middle = wide ? (x0 + x1) / 2 : 0
    pen.lw = k ** 0.62
    place = at(move(width / 2 - middle * k * side, height * 0.955 - Math.max(0, y1 - 14) * k), scale(k * side, k))
  }
  pen.in(place, () => {
    const out = drawFigure(pen, look, { ...how, holding })
    if (facing === 'back' || !(out.ex.fx || out.ex.sweat)) return
    const keep = pen.m
    pen.m = out.HM
    drawSymbols(pen, out.ex, [out.ex.fx])
    pen.m = keep
  })
  return { width, height, ops: pen.ops, title: character.name ?? '', description: '' }
}
