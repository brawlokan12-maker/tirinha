import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, render, validate, review, VOCABULARY as V } from '../src/index.js'
import { stories, sound } from './helpers.js'

test('the example stories are valid and pass the craft review', () => {
  for (const [f, s] of stories) {
    assert.deepEqual(validate(s), [], f)
    assert.deepEqual(review(s, compose(s)), [], f)
  }
})
for (const style of V.style.slice(0, 6))
  test(`the example stories keep balloons off faces in ${style}`, () => {
    for (const [f, s] of stories) {
      const p = compose(s, { style })
      sound(p, f)
      assert.deepEqual(
        review(s, p).filter(r => ['balloon-on-face', 'balloons-overlap', 'balloon-outside', 'reading-order'].includes(r.rule)),
        [],
        f
      )
    }
  })
test('the same story always gives the same page', () => {
  for (const [, s] of stories.slice(0, 4)) assert.equal(render(s), render(structuredClone(s)))
})
