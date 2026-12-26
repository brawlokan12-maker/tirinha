import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, review, VOCABULARY as V } from '../src/index.js'
import { stories, sound } from './helpers.js'

for (const style of V.style.slice(6))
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
