import test from 'node:test'
import { compose, portrait, VOCABULARY as V } from '../src/index.js'
import { sound, one, who } from './helpers.js'

test('every trait of a character draws', () => {
  const traits = {
    preset: 'preset',
    species: 'species',
    sex: 'sex',
    age: 'age',
    build: 'build',
    face: 'face',
    skin: 'skin',
    nose: 'nose',
    brows: 'brows',
    facialHair: 'facialHair',
    glasses: 'glasses',
    hat: 'hat'
  }
  for (const [k, kind] of Object.entries(traits))
    for (const v of V[kind]) for (const facing of ['right', 'front', 'back']) sound(portrait({ id: 'a', [k]: v }, { facing }), `${k} ${v}`)
  for (const v of V.hairStyle) sound(portrait({ id: 'a', hair: { style: v, color: 'pink', streak: 'blue' } }), v)
  for (const v of V.eyeShape) sound(portrait({ id: 'a', eyes: { shape: v, color: 'violet' } }), v)
  for (const k of ['top', 'bottom', 'shoes', 'pattern', 'emblem'])
    for (const v of V[k]) sound(portrait({ id: 'a', outfit: { [k]: v } }), `${k} ${v}`)
})
test('every scene, object, effect, balloon, shot, border and backdrop draws', () => {
  for (const scene of V.scene) for (const time of V.time) sound(compose(one({ scene, time, characters: ['a'] })), `${scene} ${time}`)
  for (const [k, f] of [
    ['object', v => ({ objects: [v] })],
    ['effect', v => ({ effects: [v] })],
    ['shot', v => ({ shot: v })],
    ['border', v => ({ border: v })],
    ['backdrop', v => ({ backdrop: v })],
    ['balloon', v => ({ dialogue: [{ speaker: 'a', text: 'Hello there', kind: v }] })],
    ['symbol', v => ({ characters: [who({ symbols: [v] })] })]
  ])
    for (const v of V[k]) sound(compose(one({ scene: 'park', characters: ['a'], ...f(v) })), `${k} ${v}`)
})
