import test from 'node:test'
import assert from 'node:assert/strict'
import { scene, renderScene, toSVG, VOCABULARY, TirinhaError } from 'tirinha'
import { sound } from './helpers.js'

test('every standalone scene draws in every style, clipped to the requested frame', () => {
  for (const name of VOCABULARY.scene)
    for (const style of VOCABULARY.style) {
      const plate = scene(name, { style, width: 320, height: 180 })
      sound(plate, name + '/' + style)
      const clip = plate.ops[1]
      assert.equal(clip.k, 'clip')
      assert.ok(clip.items.length)
      assert.deepEqual(clip.d, [
        [
          [0, 0],
          [320, 0],
          [320, 180],
          [0, 180]
        ]
      ])
    }
})

test('landscapes keep deterministic lighting, including portrait crops', () => {
  for (const name of ['beach', 'mountain']) {
    const results = VOCABULARY.time.map(time => {
      const options = Object.freeze({ time, width: 240, height: 400 })
      const svg = renderScene(name, options)
      assert.equal(svg, toSVG(scene(name, options)))
      assert.match(svg, /viewBox="0 0 240 400"/)
      return svg
    })
    assert.equal(new Set(results).size, results.length)
  }
})

test('background defaults and invalid inputs are explicit', () => {
  assert.equal(renderScene('park'), renderScene('park', { width: 960, height: 540, time: 'day', style: 'classic' }))
  for (const name of [undefined, {}, 'constructor', 'missing']) assert.throws(() => scene(name), TirinhaError)
  for (const options of [{ time: 'noon' }, { time: null }, { style: 'oops' }, { style: { base: 'oops' } }, { style: 4 }])
    assert.throws(() => scene('park', options), TirinhaError)
  for (const n of [0, -1, 0.1, NaN, Infinity, 16385, '100']) {
    assert.throws(() => scene('park', { width: n }), TirinhaError)
    assert.throws(() => scene('park', { height: n }), TirinhaError)
  }
})
