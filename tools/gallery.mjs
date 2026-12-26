// Draws the pictures in docs/gallery. Needs Chrome to turn SVG into pixels and ImageMagick to make them small.
import { readFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs'
import { execFile, execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { compose, toSVG, portrait, scene, layer, VOCABULARY as V } from '../src/index.js'
import { STYLES } from '../src/styles.js'
import { EXPRESSIONS } from '../src/expressions.js'
import { drawHand } from '../src/hands.js'
import { at, move, scale, turn } from '../src/geom.js'
import { Pen } from '../src/pen.js'
import { png } from './png.mjs'
import { fonts } from '../src/fonts.js'
const root = new URL('../', import.meta.url),
  out = new URL('docs/gallery/', root),
  file = n => fileURLToPath(new URL(n + '.png', out))
mkdirSync(out, { recursive: true })
const stories = readdirSync(new URL('examples/stories/', root)).map(f => f.replace('.json', '')),
  read = n => JSON.parse(readFileSync(new URL(`examples/stories/${n}.json`, root)))
function sheet(name, cells, cols, w, h, { label = 15, bg = '#ffffff' } = {}) {
  const pen = new Pen(STYLES.classic, 1),
    W = cols * w,
    H = Math.ceil(cells.length / cols) * (h + (label ? label * 1.9 : 0))
  pen.path(
    [
      [
        [0, 0],
        [W, 0],
        [W, H],
        [0, H]
      ]
    ],
    bg
  )
  cells.forEach(([text, draw], i) => {
    const p = draw(),
      x = (i % cols) * w,
      y = Math.floor(i / cols) * (h + (label ? label * 1.9 : 0))
    pen.ops.push({
      k: 'clip',
      d: [
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h]
        ]
      ],
      items: [layer(p, { x: x + (w - p.width) / 2, y: y + (h - p.height) })]
    })
    if (label) pen.text(text, x + w / 2, y + h + label * 1.1, label)
  })
  png(toSVG({ width: W, height: H, ops: pen.ops }, { fonts }), file(name), W, H, 1.25)
}
const ana = {
  id: 'ana',
  sex: 'female',
  skin: 'brown',
  face: 'heart',
  hair: { style: 'curly', color: 'black' },
  eyes: { color: 'green', shape: 'almond' },
  brows: 'thick',
  nose: 'round',
  marks: ['freckles'],
  glasses: 'round',
  outfit: { top: 'hoodie', topColor: 'teal', bottom: 'jeans', shoes: 'boots' }
}
const leo = {
  id: 'leo',
  sex: 'male',
  skin: 'light',
  hair: { style: 'quiff', color: 'ginger' },
  eyes: 'blue',
  outfit: { top: 'tshirt', topColor: 'orange', bottom: 'jeans' }
}
// The face that goes with a pose: the expression that chooses it.
const faceFor = pose => Object.keys(EXPRESSIONS).find(k => EXPRESSIONS[k].body === pose) ?? 'content'
// The picture at the top of the README, and the card that a link to the project shows.
const code = text =>
  text
    .replace(/"([^"]*)"(?=:)/g, '<i>"$1"</i>')
    .replace(/: "([^"]*)"/g, ': <b>"$1"</b>')
    .replace(/: (\d+)/g, ': <b>$1</b>')
const face = Object.entries(fonts)
  .map(([name, url]) => `@font-face{font-family:"${name}";src:url(${url})}`)
  .join('')
const jobs = {
  hero: () => {
    const text = readFileSync(new URL('examples/cookie.json', root), 'utf8').trim(),
      page = toSVG(compose(JSON.parse(text)), { fonts })
    png(
      `<style>${face}main{display:flex;width:1600px;height:720px;background:#fff8e9}pre{margin:0;box-sizing:border-box;width:700px;padding:24px 0 0 34px;background:#1d1a2b;color:#a9a3c0;font:14.6px/1.52 Menlo,Consolas,monospace;white-space:pre-wrap}i{font-style:normal;color:#ffd491}b{font-weight:400;color:#8fe3d0}div{flex:1;display:grid;place-items:center}div svg{width:880px;height:auto}</style><main><pre>${code(text)}</pre><div>${page}</div></main>`,
      file('hero'),
      1600,
      720
    )
  },
  social: () => {
    const place = toSVG(scene('rooftop', { width: 1280, height: 640, time: 'sunset' })),
      cast = [
        [{ id: 'mel', species: 'cat', outfit: { top: 'sweater', topColor: 'red' } }, { face: 'suspicious', pose: 'handsOnHips' }, 590],
        [read('last-light').characters[0], { face: 'joyful', pose: 'cheer' }, 800],
        [{ id: 'tom', species: 'fox', outfit: { top: 'hoodie', topColor: 'teal' } }, { face: 'sarcastic', pose: 'shrug' }, 985]
      ].map(([who, how, x]) => [toSVG(portrait(who, { ...how, size: 520, time: 'sunset', background: 'none' })), x])
    png(
      `<style>${face}main{position:relative;width:1280px;height:640px;overflow:hidden}main>*{position:absolute}h1{margin:0;left:56px;top:150px;font:400 150px/1 Bangers-Regular;color:#fff8e9;-webkit-text-stroke:14px #1d1a2b;paint-order:stroke fill}p{margin:0;left:60px;top:320px;width:480px;font:36px/1.3 ComicNeue-Bold;color:#1d1a2b;background:#fff8e9;border:5px solid #1d1a2b;border-radius:14px;padding:16px 24px;box-sizing:border-box}</style><main>${place}${cast
        .map(([svg, x]) => `<div style="left:${x - 90}px;top:112px">${svg}</div>`)
        .join('')}<h1>tirinha</h1><p>Write a comic as JSON.<br>Get a drawn page.</p></main>`,
      file('social'),
      1280,
      640
    )
  },
  animals: () =>
    sheet(
      'animals',
      ['cat', 'fox', 'wolf', 'dog', 'bear', 'lion', 'tiger', 'rabbit'].map((species, i) => [
        species,
        () =>
          portrait(
            { species, id: species, sex: i % 2 ? 'male' : 'female' },
            { size: 252, crop: 'head', face: ['skeptical', 'grin', 'focused', 'hopeful', 'worried', 'angry', 'neutral', 'sad'][i] }
          )
      ]),
      4,
      252,
      252
    ),
  hands: () =>
    sheet(
      'hands',
      ['open', 'relaxed', 'point', 'fist', 'flat', 'palm', 'grip', 'thumbUp', 'stop', 'peace', 'ok', 'claw'].map(name => [
        name,
        () => {
          const p = new Pen(STYLES.classic)
          p.lw = 2
          p.in(at(move(40, 127), turn(-25), scale(4)), () => drawHand(p, name, '#dc935f', {}))
          return { ops: p.ops, width: 220, height: 200 }
        }
      ]),
      4,
      220,
      200
    ),
  interiors: () =>
    sheet(
      'interiors',
      ['kitchen', 'livingRoom', 'bedroom'].flatMap(name =>
        ['morning', 'night'].map(time => [name + ' · ' + time, () => scene(name, { time, width: 480, height: 270 })])
      ),
      2,
      480,
      270
    ),
  ages: () =>
    sheet(
      'ages',
      ['classic', 'manga'].flatMap(style =>
        ['baby', 'child', 'teen', 'adult', 'elder'].map(age => [
          age,
          () => portrait({ id: 'tina', sex: 'female', age, hair: { style: 'curly' } }, { style, crop: 'head', size: 228, face: 'content' })
        ])
      ),
      5,
      228,
      228
    ),

  action: () =>
    sheet(
      'action',
      ['run', 'straightPunch', 'kick', 'pointing'].map((pose, i) => [
        pose,
        () =>
          portrait(read('last-light').characters[i % 2], {
            pose,
            face: 'determined',
            size: 448,
            background: '#f8e8cf'
          })
      ]),
      4,
      324,
      448
    ),
  turns: () =>
    sheet(
      'turns',
      read('last-light').characters.flatMap(person =>
        [
          [0, 'day', 'neutral'],
          [0.5, 'morning', 'hopeful'],
          [1, 'sunset', 'determined'],
          [-1, 'night', 'worried']
        ].map(([yaw, time, face]) => [
          time + ' / ' + yaw,
          () => portrait(person, { crop: 'head', size: 264, yaw, time, face, background: time === 'night' ? '#151d43' : '#fff1d3' })
        ])
      ),
      4,
      264,
      264
    ),
  settings: () =>
    sheet(
      'settings',
      ['rooftop', 'park', 'forest', 'cafe'].flatMap(name =>
        ['day', 'sunset', 'night'].map(time => [name + ' / ' + time, () => scene(name, { width: 460, height: 258, time })])
      ),
      3,
      460,
      258
    ),

  layers: () => {
    const background = scene('mountain', { time: 'morning' })
    const actor = portrait(ana, { pose: 'wave', background: 'none' })
    const drawing = { ...background, ops: [...background.ops, layer(actor, { x: 308, y: 80 })] }
    png(toSVG(drawing), file('layers'), drawing.width, drawing.height)
  },
  landscapes: () =>
    sheet(
      'landscapes',
      ['mountain', 'beach'].flatMap(name =>
        ['sunset', 'day', 'night'].map(time => [
          name + ' / ' + (time === 'day' ? 'manga' : time),
          () => scene(name, { width: 480, height: 270, time, style: time === 'day' ? 'manga' : 'classic' })
        ])
      ),
      3,
      480,
      270
    ),
  expressions: () =>
    sheet(
      'expressions',
      ['bob', 'spiky', 'long', 'curly'].map((style, i) => {
        const face = ['neutral', 'angry', 'sad', 'happy'][i]
        return [
          style + ' / ' + face,
          () =>
            portrait(
              { id: 'a', sex: i === 1 ? 'male' : 'female', hair: { style, color: i === 2 ? 'blond' : 'black' } },
              { size: 240, crop: 'head', style: 'manga', face }
            )
        ]
      }),
      4,
      240,
      240
    ),
  styles: () =>
    sheet(
      'styles',
      V.style.map(style => [style, () => portrait(ana, { style, face: 'joyful', pose: 'wave', size: 420 })]),
      6,
      300,
      420,
      { label: 20 }
    ),
  faces: () =>
    sheet(
      'faces',
      V.expression.map((face, i) => [
        face,
        () => portrait(i % 2 ? leo : { ...ana, glasses: 'none' }, { face, crop: 'head', size: 150, background: 'none' })
      ]),
      12,
      160,
      150
    ),
  poses: () =>
    sheet(
      'poses',
      V.pose.map((pose, i) => [pose, () => portrait(i % 2 ? leo : ana, { pose, face: faceFor(pose), size: 230, background: 'none' })]),
      12,
      190,
      240
    ),
  species: () =>
    sheet(
      'species',
      V.species.map(species => [
        species,
        () => portrait({ id: species, species }, { face: 'happy', crop: 'head', size: 220, background: 'none' })
      ]),
      7,
      230,
      220,
      { label: 18 }
    ),
  cast: () =>
    sheet(
      'cast',
      V.preset.map(preset => [preset, () => portrait({ id: preset, preset }, { face: 'content', size: 290, background: 'none' })]),
      10,
      200,
      290,
      { label: 17 }
    ),
  traits: () =>
    sheet(
      'traits',
      [
        ['Ana, as written', {}],
        ['"hair": {"color": "pink"}', { hair: { style: 'curly', color: 'pink' } }],
        ['"hair": {"style": "bob"}', { hair: { style: 'bob', color: 'black' } }],
        ['"eyes": {"color": "violet"}', { glasses: 'none', eyes: { color: 'violet', shape: 'big' } }],
        ['"skin": "light"', { skin: 'light', hair: { style: 'curly', color: 'red' } }],
        ['"sex": "male"', { sex: 'male', hair: { style: 'afro', color: 'black' }, facialHair: 'beard' }],
        ['"age": "child"', { age: 'child' }],
        ['"age": "elder"', { age: 'elder', hair: { style: 'curly', color: 'white' } }],
        ['"build": "strong"', { build: 'strong' }],
        ['"species": "fox"', { species: 'fox' }]
      ].map(([t, more]) => [t, () => portrait({ ...ana, ...more }, { face: 'happy', pose: 'handOnHip', size: 380, background: 'none' })]),
      5,
      300,
      380,
      { label: 19 }
    ),
  ...Object.fromEntries(
    stories.map(n => [
      n,
      () => {
        const p = compose(read(n))
        png(toSVG(p, { fonts }), file(n), p.width, p.height)
      }
    ])
  ),
  'one-story-many-styles': () => {
    const s = read('good-boy'),
      w = 560,
      pages = V.style.map(style => [style, compose({ ...s, seed: 1 }, { style })])
    const k = w / pages[0][1].width,
      h = Math.max(...pages.map(p => p[1].height)) * k
    sheet(
      'one-story-many-styles',
      pages.map(([t, p]) => [t, () => ({ width: w, height: h, ops: [layer(p, { scale: k })] })]),
      4,
      w + 20,
      h,
      { label: 24 }
    )
  }
}
const only = process.argv[2]
if (only) {
  if (!jobs[only]) throw new Error(`No picture is called ${only}. Use one of: ${Object.keys(jobs).join(', ')}`)
  jobs[only]()
  execFileSync('magick', [
    file(only),
    '-resize',
    stories.includes(only) ? '1000x>' : '2400x>',
    '-quality',
    '86',
    file(only).replace('.png', '.webp')
  ])
  // GitHub takes no webp for the card of a repository.
  if (only === 'social') execFileSync('magick', [file(only), '-quality', '88', fileURLToPath(new URL('docs/social-preview.jpg', root))])
  rmSync(file(only))
} else {
  const list = Object.keys(jobs),
    next = () =>
      list.length
        ? new Promise(ok => {
            const n = list.shift()
            execFile(process.execPath, [fileURLToPath(import.meta.url), n], e => {
              if (e) process.exitCode = 1
              console.log(e ? `${n}: ${e.message}` : n)
              ok()
            })
          }).then(next)
        : null
  await Promise.all([1, 2, 3, 4, 5].map(next))
}
