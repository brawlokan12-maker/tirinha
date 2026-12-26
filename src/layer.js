import { rect } from './geom.js'
import { TirinhaError } from './errors.js'

// Clip to the source viewport, especially for head portraits whose body continues below the frame.
export function layer({ width, height, ops }, options) {
  const { x = 0, y = 0, scale = 1 } = options ?? {}
  if (![x, y, scale].every(Number.isFinite) || scale <= 0)
    throw new TirinhaError('Layer coordinates must be finite and scale must be positive')
  const transform = o => {
    if (o.k === 'text')
      return {
        ...o,
        x: x + o.x * scale,
        y: y + o.y * scale,
        size: o.size * scale,
        ...(o.outlineWidth && { outlineWidth: o.outlineWidth * scale })
      }
    const d = o.d.map(p => p.map(([u, v]) => [x + u * scale, y + v * scale]))
    if (o.k === 'clip') return { ...o, d, items: o.items.map(transform) }
    const fill = o.fill
    if (fill.pattern) return { ...o, d, fill: { ...fill, pitch: fill.pitch * scale, r: fill.r * scale } }
    if (fill.gradient) return { ...o, d, fill: { gradient: [...fill.gradient] } }
    return { ...o, d }
  }
  return { k: 'clip', d: [rect(x, y, width * scale, height * scale)], items: ops.map(transform) }
}
