import test from 'node:test'
import assert from 'node:assert/strict'
import { toSVG, portrait } from '../src/index.js'
import { skeleton, measure, BUILD_NAMES } from '../src/body.js'
import { resolve } from '../src/character.js'
import { STYLES } from '../src/styles.js'
import { POSES } from '../src/poses.js'
import { bounds } from '../src/portrait.js'

test('people have believable proportions, in every build and pose', () => {
  const arms = (look, name) => {
    const m = measure(look, STYLES.classic),
      d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
    for (const pose of Object.keys(POSES))
      for (const k of ['L', 'R']) {
        const [S, E, W] = skeleton(look, STYLES.classic, pose).arms[k].pts
        assert.ok(d(S, E) < m.arm[0] * 1.2 && d(E, W) < m.arm[1] * 1.2, `${name} ${pose}: the arm ${k} is too long`)
      }
  }
  const heads = b => (b.R * 2.15 + b.neckLen + b.torso + b.leg[0] + b.leg[1]) / (b.R * 2.15)
  for (const build of BUILD_NAMES)
    for (const sex of ['male', 'female']) {
      const look = resolve({ id: 'a', sex, build }),
        m = measure(look, STYLES.classic)
      for (const age of ['child', 'teen', 'elder']) arms(resolve({ id: 'a', sex, build, age }), `${age} ${build}`)
      arms(look, build)
      assert.ok(heads(m) > 4.3 && heads(m) < 6.5, `${build} ${sex}: ${heads(m).toFixed(1)} heads tall`)
      assert.ok(m.wa * 2 < (m.arm[0] + m.arm[1]) * 1.05, `${build} ${sex}: the belly is wider than the arm is long`)
    }
})

test('many pictures in one page never share an id', () => {
  const ids = new Map()
  for (const pose of Object.keys(POSES))
    for (const species of ['human', 'rabbit']) {
      const svg = toSVG(portrait({ id: 'a', species }, { pose }))
      for (const [, id] of svg.matchAll(/ id="([^"]+)"/g)) {
        assert.ok(!ids.has(id), `${pose} ${species} uses the id ${id} of ${ids.get(id)}`)
        ids.set(id, `${pose} ${species}`)
      }
    }
})

test('a head portrait never cuts long ears or a tall hat', () => {
  const tops = [{ species: 'rabbit' }, { preset: 'wizard' }, { preset: 'chef' }, { hat: 'topHat' }]
  for (const look of tops) {
    const { ops } = portrait({ id: 'a', ...look }, { crop: 'head', size: 200, background: 'none' })
    assert.ok(bounds(ops).y0 >= 0, JSON.stringify(look))
  }
})
