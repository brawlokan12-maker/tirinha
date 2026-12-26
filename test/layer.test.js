import test from 'node:test'
import assert from 'node:assert/strict'
import { scene, portrait, layer, toSVG, TirinhaError } from 'tirinha'

test('a head stays cropped and reusable over a background', () => {
  const face = portrait({ id: 'm' }, { crop: 'head', size: 100, background: 'none' })
  const before = toSVG(face)
  const top = layer(face, { x: -10, y: 12, scale: 0.5 })
  assert.deepEqual(top.d, [
    [
      [-10, 12],
      [40, 12],
      [40, 62],
      [-10, 62]
    ]
  ])
  const bg = scene('mountain')
  assert.match(toSVG({ ...bg, ops: [...bg.ops, top] }), /clipPath/)
  top.items[0].d[0][0][0] = 500
  assert.equal(toSVG(face), before)
})

test('nested clips scale lettering, outlines and screens together', () => {
  const text = { k: 'text', x: 1, y: 2, size: 10, outlineWidth: 2, spin: 15 }
  const fill = { pattern: 'dots', pitch: 4, r: 1, color: '#fff' }
  const base = { width: 40, height: 20, ops: [text, { k: 'path', d: [[[1, 2]]], fill }] }
  const nested = layer({ ...base, ops: [layer(base)] }, { x: 5, y: 2, scale: 2 })
  const [label, path] = nested.items[0].items
  assert.deepEqual(label, { ...text, x: 7, y: 6, size: 20, outlineWidth: 4 })
  assert.deepEqual(path.fill, { ...fill, pitch: 8, r: 2 })
  assert.deepEqual(path.d, [[[7, 6]]])
  for (const options of [{ x: Infinity }, { y: NaN }, { scale: 0 }, { scale: -1 }]) assert.throws(() => layer(base, options), TirinhaError)
})
