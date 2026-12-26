import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, portrait, renderPortrait, renderScene, validate, TirinhaError } from 'tirinha'
import { bounds } from '../src/portrait.js'
import { measure, skeleton } from '../src/body.js'
import { resolve } from '../src/character.js'
import { STYLES } from '../src/styles.js'
import { read, sound } from './helpers.js'

const story = read('../examples/stories/last-light.json')
const [luz, rui] = story.characters

test('profiles, three-quarter turns and front views draw distinct expressions on either side', () => {
  for (const style of ['classic', 'manga'])
    for (const actor of [luz, rui]) {
      const views = new Set()
      for (const yaw of [-1, -0.5, 0, 0.5, 1]) {
        const opts = { crop: 'head', style, yaw, background: 'none', face: 'determined' }
        const head = portrait(actor, opts)
        sound(head, actor.id)
        assert.ok(bounds(head.ops).y0 >= 0)
        views.add(renderPortrait(actor, opts))
      }
      assert.equal(views.size, 5)
    }
  for (const yaw of [1.1, -1.1, NaN, '1']) assert.throws(() => portrait(luz, { yaw }), TirinhaError)
})

test('light changes the color of an actor without moving the features or affecting the next drawing', () => {
  const day = portrait(luz),
    night = portrait(luz, { time: 'night' })
  assert.deepEqual(bounds(day.ops), bounds(night.ops))
  assert.notEqual(renderPortrait(luz), renderPortrait(luz, { time: 'night' }))
  assert.deepEqual(day, portrait(luz, { time: 'day' }))
  assert.throws(() => portrait(luz, { time: 'midnight' }), TirinhaError)
})

test('spacing opens a view between actors, without changing a close shot', () => {
  const panel = story.panels.at(-1)
  const gap = (shot, spacing) => {
    const page = compose({ ...story, panels: [{ ...panel, scene: 'rooftop', shot, spacing }] })
    const [a, b] = page.report[0].heads
    return b.x - a.x
  }
  assert.ok(gap('wide', 145) > gap('wide', 0))
  assert.equal(gap('close', 145), gap('close', 0))
  assert.ok(validate({ ...story, panels: [{ ...panel, spacing: -1 }] }).length)
  assert.notEqual(renderScene('city'), renderScene('rooftop'))
})

test('a straight punch projects both arm segments and fits the portrait', () => {
  const look = resolve(rui)
  const [s, e, w] = skeleton(look, STYLES.classic, 'straightPunch').arms.R.pts
  const length = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
  const [upper, lower] = measure(look, STYLES.classic).arm
  assert.ok(length(s, e) < upper * 0.7 && length(e, w) < lower * 0.6)
  for (const actor of [luz, rui]) {
    const p = portrait(actor, { pose: 'straightPunch', background: 'none' })
    const { x0, x1 } = bounds(p.ops)
    assert.ok(x0 >= 0 && x1 <= p.width)
  }
})

test('named poses and object poses share the same starting gesture', () => {
  for (const name of ['pointing', 'wave', 'standing', 'kick', 'run'])
    assert.equal(renderPortrait(luz, { pose: name }), renderPortrait(luz, { pose: { name } }))
})

import { Pen } from '../src/pen.js'
import { drawHand } from '../src/hands.js'
test('animal faces turn, retain their identity and render in either ink style', () => {
  for (const style of ['classic', 'manga']) {
    const faces = new Set()
    for (const species of ['cat', 'fox', 'wolf', 'dog', 'bear', 'lion', 'tiger', 'rabbit']) {
      const actor = { id: 'same', species, skin: '#de914c' }
      for (const yaw of [-0.65, 0, 0.65]) {
        const options = { style, crop: 'head', yaw }
        sound(portrait(actor, options), species)
        faces.add(renderPortrait(actor, options))
      }
    }
    assert.equal(faces.size, 24)
  }
})
test('hand silhouettes and finger gestures remain distinct in both ink styles', () => {
  for (const style of ['classic', 'manga']) {
    const gestures = ['open', 'relaxed', 'point', 'fist', 'flat', 'palm', 'grip', 'thumbUp', 'stop', 'peace', 'ok', 'claw', 'rock']
    const shapes = gestures.map(gesture => {
      const p = new Pen(STYLES[style])
      drawHand(p, gesture, '#dc935f', {})
      sound(p, gesture)
      return JSON.stringify(p.ops.map(o => o.d))
    })
    assert.equal(new Set(shapes).size, gestures.length)
  }
})
test('home interiors follow the clock and the dessert can be removed from the plate', () => {
  for (const style of ['classic', 'manga']) {
    for (const room of ['kitchen', 'livingRoom', 'bedroom']) {
      const views = ['morning', 'day', 'sunset', 'night', 'storm'].map(time => renderScene(room, { time, style }))
      assert.equal(new Set(views).size, 5)
    }
    const page = read('../examples/stories/midnight.json')
    const full = compose(page, { style })
    sound(full, style)
    page.panels.at(-1).characters[0].holding = 'plate'
    assert.notDeepEqual(full.ops, compose(page, { style }).ops)
  }
})
