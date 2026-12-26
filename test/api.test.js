import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, portrait, render, toSVG, validate, review, TirinhaError, VOCABULARY as V } from '../src/index.js'
import { expression } from '../src/expressions.js'
import { resolve } from '../src/character.js'
import { stories, sound, one, who } from './helpers.js'

test('what the JSON says about a person wins over the preset', () => {
  const c = resolve({
    id: 'a',
    preset: 'witch',
    hair: { style: 'bob', color: '#123456' },
    eyes: { color: '#00ff00' },
    skin: '#abcdef',
    hat: 'none'
  })
  assert.equal(c.hair.style, 'bob')
  assert.equal(c.hair.color, '#123456')
  assert.equal(c.eyes.color, '#00ff00')
  assert.equal(c.skin, '#abcdef')
  assert.equal(c.hat, 'none')
})
test('every format draws, and a square is a square', () => {
  for (const format of V.format) sound(compose(stories[0][1], { format }), format)
  const s = compose(stories.find(([f]) => f === 'one-umbrella.json')[1])
  assert.ok(Math.abs(s.width - s.height) < 2, `${s.width} x ${s.height}`)
})
test('drawing does not change the story', () => {
  const [, s] = stories[0],
    before = JSON.stringify(s)
  render(s)
  assert.equal(JSON.stringify(s), before)
})
test('expressions can be mixed and made stronger', () => {
  const a = expression('happy'),
    b = expression('sad'),
    m = expression({ happy: 0.5, sad: 0.5 })
  assert.ok(m.s < a.s && m.s > b.s)
  assert.ok(expression({ name: 'happy', intensity: 1.5 }).s > a.s)
})
test('a mistake gets a message with a suggestion', () => {
  const v = validate(
    one({ scene: 'kitchn', characters: [who({ face: 'hapy', pose: 'waving' })], dialogue: [{ speaker: 'bob', text: 'hi' }] }, [
      { id: 'a', hair: { style: 'curley' } }
    ])
  )
  assert.equal(v.length, 5, JSON.stringify(v))
  assert.ok(v.some(q => /"kitchen"/.test(q.message)) && v.some(q => /"happy"/.test(q.message)) && v.some(q => /"curly"/.test(q.message)))
  for (const bad of [null, [], 'x', {}, { panels: [] }, { panels: [null] }]) assert.ok(validate(bad).length)
})
test('a story with wrong names still draws', () =>
  sound(
    compose(
      one(
        {
          scene: 'nowhere',
          shot: 'odd',
          characters: [who({ face: 'zzz', pose: 'zzz', holding: 'zzz' })],
          objects: ['zzz'],
          effects: ['zzz'],
          dialogue: [{ speaker: 'a', text: 'ok', kind: 'zzz' }]
        },
        [{ id: 'a', preset: 'zzz', species: 'zzz', hat: 'zzz', hair: 'zzz' }]
      )
    ),
    'wrong names'
  ))
test('text is safe inside the SVG', () => {
  const svg = render(
    one({ characters: ['a'], dialogue: [{ speaker: 'a', text: '<script>alert("x")</script> & co' }] }, [{ id: 'a' }], {
      title: '</svg><b>'
    })
  )
  assert.ok(!/<script|<b>/i.test(svg))
  assert.ok(svg.includes('&amp;'))
})
test('three people with long lines still fit', () => {
  const t = 'This is a long line that somebody wrote without thinking about space at all',
    cast = ['a', 'b', 'c'].map(id => ({ id }))
  for (const style of V.style) {
    const s = one({ scene: 'office', characters: ['a', 'b', 'c'], dialogue: cast.map(c => ({ speaker: c.id, text: t })) }, cast, { style }),
      r = review(s, compose(s))
    assert.deepEqual(
      r.filter(q => ['balloon-on-face', 'balloons-overlap', 'balloon-outside'].includes(q.rule)),
      [],
      style
    )
  }
})

test('pictures that differ only in a gradient or a word do not share ids', () => {
  const id = (fill, s) =>
    toSVG({
      width: 9,
      height: 9,
      ops: [
        {
          k: 'path',
          d: [
            [
              [0, 0],
              [9, 0],
              [9, 9]
            ]
          ],
          fill
        },
        { k: 'text', s, x: 1, y: 1, size: 9, font: 'ComicNeue-Bold', fill: '#000', anchor: 'middle' }
      ]
    }).match(/id="(\w+)"/)[1]
  const red = { gradient: ['#f00', '#fff'] }
  assert.equal(id(red, 'a'), id(red, 'a'))
  assert.notEqual(id(red, 'a'), id({ gradient: ['#00f', '#fff'] }, 'a'))
  assert.notEqual(id(red, 'a'), id(red, 'b'))
})
test('a size that is not a number is a clear error', () => {
  for (const size of ['300', 0, -1, NaN, Infinity]) assert.throws(() => portrait({ id: 'a' }, { size }), TirinhaError)
})
