import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as library from '../src/index.js'
import { generated } from '../tools/docs.mjs'

const at = p => new URL('../' + p, import.meta.url),
  text = p => readFileSync(at(p), 'utf8')
const pages = [
  'README.md',
  'CONTRIBUTING.md',
  'ROADMAP.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'CHANGELOG.md',
  ...['docs', 'docs/i18n'].flatMap(folder =>
    readdirSync(at(folder))
      .filter(f => f.endsWith('.md'))
      .map(f => `${folder}/${f}`)
  )
]
const translations = pages.filter(p => p.startsWith('docs/i18n/'))

test('schema.json, the types and the reference are up to date (npm run docs)', () => {
  for (const [file, content] of Object.entries(generated())) assert.ok(text(file) === content, `${file} is old. Run: npm run docs`)
})
test('every JSON story and character in the docs is correct', () => {
  let seen = 0
  for (const page of pages)
    for (const [, code] of text(page).matchAll(/```json\n([\s\S]*?)```/g)) {
      const value = JSON.parse(code)
      if (value.panels) {
        seen++
        assert.deepEqual(library.validate(value), [], page)
      } else if (Array.isArray(value)) {
        assert.deepEqual(library.validate({ characters: [{ id: 'ana' }], panels: [{ characters: value }] }), [], page)
      } else if (value.id && !value.face?.name && !value.pose?.L) {
        seen++
        assert.deepEqual(library.validateCharacter(value), [], page)
      }
    }
  assert.ok(seen >= 3, `${seen} examples`)
})
test('every function that the docs import exists', () => {
  for (const page of pages)
    for (const [, names] of text(page).matchAll(/import \{([^}]+)\} from 'tirinha'/g))
      for (const n of names.split(',').map(s => s.trim())) assert.ok(n in library, `${page}: ${n}`)
  const api = text('docs/API.md')
  for (const n of Object.keys(library)) assert.ok(api.includes('`' + n), `${n} is not in docs/API.md`)
})
test('every link to a file in the docs works', () => {
  // ../../issues and ../../discussions are pages of GitHub, not files.
  for (const page of pages)
    for (const [, link] of text(page).matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g))
      if (!/^(https?:|\.\.\/\.\.\/(issues|discussions))/.test(link)) assert.ok(existsSync(new URL(link, at(page))), `${page}: ${link}`)
})
test('every README has the same code, pictures, links and languages', () => {
  const parts = page => {
    const s = text(page),
      full = link => (/^https?:/.test(link) ? link : new URL(link, at(page)).href)
    return {
      code: s.match(/```[\s\S]*?```/g),
      links: [...s.matchAll(/\]\(([^)\s]+)\)/g)]
        .map(m => full(m[1]))
        .filter(u => !u.includes('/README.') && !u.endsWith('/tirinha/README.md'))
        .sort(),
      titles: s.match(/^#+ /gm)
    }
  }
  const english = parts('README.md')
  assert.ok(translations.length >= 7)
  for (const page of translations) assert.deepEqual(parts(page), english, page)
  for (const page of ['README.md', ...translations])
    for (const other of translations.filter(p => p !== page))
      assert.ok(text(page).split('\n')[0].includes(other.split('/').at(-1)), `${page} has no link to ${other}`)
})
test('the numbers in every README are true', () => {
  const { style, expression, pose, species, scene, format, preset, hairStyle } = library.VOCABULARY
  for (const page of ['README.md', ...translations])
    for (const list of [style, expression, pose, species, scene, format, preset, hairStyle])
      assert.match(text(page), new RegExp(`(?<!\\d)${list.length}(?!\\d)`), `${page}: ${list.length}`)
})
test('the command line works from start to end', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tirinha-')),
    bin = fileURLToPath(at('bin/tirinha.js')),
    run = (...a) => spawnSync(process.execPath, [bin, ...a], { cwd: dir, encoding: 'utf8' })
  assert.equal(run('init').status, 0)
  assert.equal(run('init').status, 1)
  assert.match(run('check', 'story.json').stdout, /No problems found/)
  assert.equal(run('render', 'story.json', '--out', 'page.svg', '--style', 'pop').status, 0)
  assert.match(readFileSync(join(dir, 'page.svg'), 'utf8'), /font\/ttf/)
  assert.equal(run('portrait', 'story.json', '--id', 'rex', '--crop', 'head', '--out', 'rex.svg').status, 0)
  const landscape = run('scene', 'mountain', '--width', '420', '--height', '210', '--time', 'sunset')
  assert.equal(landscape.status, 0)
  assert.equal(landscape.stdout, library.renderScene('mountain', { width: 420, height: 210, time: 'sunset' }))
  assert.match(run('names', 'pose').stdout, /armsCrossed/)
  writeFileSync(join(dir, 'bad.json'), '{')
  for (const [a, say] of [
    [['render', 'bad.json'], /not valid JSON/],
    [['render', 'none.json'], /Cannot read/],
    [['render', 'story.json', '--style', 'x'], /not a known style/],
    [['zzz'], /not a command/],
    [['names', 'zzz'], /No names/]
  ]) {
    const r = run(...a)
    assert.equal(r.status, 1, a.join(' '))
    assert.match(r.stderr, say)
  }
})
