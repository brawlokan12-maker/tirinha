// A clean background plate. Keep the horizon and the scale of props stable across crops.
import { drawScene } from './scenes.js'
import { clean, StyleSpec } from './spec.js'
import { Pen } from './pen.js'
import { getStyle } from './styles.js'
import { at, move, rect, scale } from './geom.js'
import { option, TirinhaError } from './errors.js'

export function scene(name, { width = 960, height = 540, style, time = 'day' } = {}) {
  if (typeof name !== 'string' || typeof time !== 'string') throw new TirinhaError('Expected a scene name and time of day')
  option('scene', name)
  option('time', time)
  if (style !== undefined && typeof style !== 'string') {
    const problems = []
    style = clean(StyleSpec, style, 'style', problems)
    if (problems.length) throw new TirinhaError('Invalid scene style', problems)
  } else option('style', style)
  for (const n of [width, height])
    if (!Number.isSafeInteger(n) || n < 1 || n > 16384) throw new TirinhaError('Scene dimensions must be integers from 1 to 16384')

  const st = getStyle(style),
    pen = new Pen(st, name),
    k = Math.max(height / 540, width / 1440),
    half = width / (2 * k),
    floor = height * 0.85
  pen.path([rect(0, 0, width, height)], st.paper)
  pen.clip(rect(0, 0, width, height), () =>
    pen.in(at(move(width / 2, floor), scale(k)), () =>
      drawScene(pen, name, { l: -half, r: half, t: -floor / k, b: (height - floor) / k, time, seed: 0, pan: 0 })
    )
  )
  return { width, height, ops: pen.ops, title: name, description: time }
}
