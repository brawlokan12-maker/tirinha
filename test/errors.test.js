import test from 'node:test'
import assert from 'node:assert/strict'
import {
  render,
  renderPortrait,
  compose,
  validate,
  validateCharacter,
  defineStyle,
  definePose,
  toDataURI,
  fontURLs,
  TirinhaError,
  VOCABULARY as V
} from '../src/index.js'
import { one, sound, stories } from './helpers.js'

const says = (story, path, message) => {
  const all = validate(story)
  assert.ok(
    all.some(p => p.path === path && message.test(p.message)),
    `${path} in ${JSON.stringify(all)}`
  )
}

test('what cannot be drawn throws an error that says why', () => {
  for (const bad of [null, undefined, 'x', 3, [], {}, { panels: {} }, { panels: [] }]) {
    assert.throws(() => render(bad), TirinhaError)
    assert.ok(validate(bad).length, JSON.stringify(bad))
  }
  assert.throws(() => renderPortrait(), TirinhaError)
})
test('any wrong value has a path, and the rest is still drawn', () => {
  const wrong = [3, 'zzz', true, [], {}, ['zzz'], [3], [null], { a: 1 }, -999, NaN]
  for (const k of [
    'scene',
    'time',
    'shot',
    'size',
    'border',
    'backdrop',
    'characters',
    'dialogue',
    'caption',
    'sfx',
    'objects',
    'effects',
    'tilt'
  ])
    for (const v of wrong) sound(compose(one({ characters: ['a'], [k]: v })), `${k} ${JSON.stringify(v)}`)
  for (const k of ['face', 'pose', 'facing', 'yaw', 'holding', 'symbols', 'x'])
    for (const v of wrong) sound(compose(one({ characters: [{ id: 'a', [k]: v }] })), `${k} ${JSON.stringify(v)}`)
  for (const k of ['height', 'headSize', 'hair', 'eyes', 'brows', 'lips', 'marks', 'outfit', 'skin', 'cape', 'tie', 'ears', 'mask'])
    for (const v of wrong) sound(compose(one({ characters: ['a'] }, [{ id: 'a', [k]: v }])), `${k} ${JSON.stringify(v)}`)
  for (const k of ['title', 'style', 'format', 'layout', 'letterSize', 'panelHeight', 'background', 'seed'])
    for (const v of wrong) sound(compose({ ...one({ characters: ['a'] }), [k]: v }), `${k} ${JSON.stringify(v)}`)
})
test('the message says where and what to write', () => {
  says(one({ dialogue: 'hi' }), 'panels[0].dialogue', /a list/)
  says(one({ tilt: 90 }), 'panels[0].tilt', /from -14 to 14/)
  says(one({ characters: ['b'] }), 'panels[0].characters[0]', /No character/)
  says(one({ characters: [{ id: 'a', face: { hapy: 1 } }] }), 'panels[0].characters[0].face.hapy', /"happy"/)
  says(one({}, [{ id: 'a' }, { id: 'a' }]), 'characters[1].id', /twice/)
  says(one({}, [{ id: 'a', height: 'giant' }]), 'characters[0].height', /short, average, tall/)
  says({ ...one({}), layout: [3] }, 'layout', /add up/)
  assert.deepEqual(validateCharacter({ id: 'a', nose: 'round' }), [])
})
test('strict does not forgive', () => {
  const story = one({ scene: 'kitchn' })
  assert.ok(render(story).startsWith('<svg'))
  assert.throws(
    () => render(story, { strict: true }),
    e => e instanceof TirinhaError && e.problems.length === 1 && /"kitchen"/.test(e.message)
  )
})
test('a wrong option throws at once', () => {
  assert.throws(() => render(one({}), { style: 'mangaa' }), /mangaa/)
  assert.throws(() => renderPortrait({ id: 'a' }, { pose: 'nope' }), /nope/)
  assert.throws(() => renderPortrait({ id: 'a' }, { crop: 'body' }), /body/)
})
test('a line can be only a text, and a portrait does not need an id', () => {
  assert.deepEqual(validate(one({ characters: ['a'], dialogue: ['Hello'] })), [])
  assert.match(render(one({ characters: ['a'], dialogue: ['Hello'] })), /Hello/)
  assert.ok(renderPortrait({ hair: 'bob' }).startsWith('<svg'))
})
test('your own style and pose work like the others', () => {
  defineStyle('mine', { base: 'noir', line: 2, ink: 'navy', paper: '#ffeeee' })
  definePose('tada', { name: 'openArms', lean: -8, R: { a: [120, 150], hand: 'open' } })
  const story = one({ characters: [{ id: 'a', pose: 'tada' }] }, [{ id: 'a' }], { style: 'mine' })
  assert.deepEqual(validate(story), [])
  sound(compose(story), 'mine')
  assert.ok(V.pose.includes('tada'))
  assert.notEqual(render(story), render({ ...story, style: 'noir' }))
  assert.throws(() => defineStyle('manga', {}), /already/)
  assert.throws(() => definePose('x y', {}), TirinhaError)
  assert.throws(() => definePose('odd', { lean: 'much' }), /lean/)
})
test('a style and a pose can also be written in the story', () => {
  const story = one(
    { characters: [{ id: 'a', pose: { L: { a: [90, 90], hand: 'open' }, R: { to: 'hip', hand: 'fist' }, turn: 0.5 } }] },
    [{ id: 'a' }],
    { style: { base: 'manga', line: 1.2, shade: false } }
  )
  assert.deepEqual(validate(story), [])
  sound(compose(story), 'own pose')
})
test('a screen reader gets the title, the language and every line', () => {
  const svg = render(
    one({ characters: ['a'], dialogue: [{ speaker: 'a', text: 'Bom **dia**' }] }, [{ id: 'a', name: 'Ana' }], {
      title: 'Oi',
      language: 'pt-BR'
    })
  )
  assert.match(svg, /role="img" lang="pt-BR"/)
  assert.match(svg, /<title>Oi<\/title>/)
  assert.match(svg, /<desc>Ana: Bom dia<\/desc>/)
})
test('helpers for the web', () => {
  assert.match(toDataURI(render(stories[0][1])), /^data:image\/svg\+xml/)
  assert.equal(fontURLs('/fonts/')['Bangers-Regular'], '/fonts/Bangers-Regular.ttf')
})
