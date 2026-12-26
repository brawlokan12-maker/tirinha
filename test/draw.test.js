import test from 'node:test'
import { portrait, VOCABULARY as V } from '../src/index.js'
import { sound } from './helpers.js'

for (const style of V.style.slice(0, 6))
  test(`every expression, pose and thing in the hand draws in ${style}`, () => {
    for (const face of V.expression) sound(portrait({ id: 'a' }, { style, face, crop: 'head' }), `${style} ${face}`)
    for (const pose of V.pose) sound(portrait({ id: 'b', sex: 'male' }, { style, pose }), `${style} ${pose}`)
    for (const holding of V.holding) sound(portrait({ id: 'c' }, { style, holding }), `${style} ${holding}`)
  })
