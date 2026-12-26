// The format of a story, written once. The validator, schema.json, the TypeScript types and docs/REFERENCE.md all come
// from here, so they always say the same.
import { VOCABULARY } from './names.js'
import { NEUTRAL } from './expressions.js'

const isObject = v => typeof v === 'object' && v !== null && !Array.isArray(v)
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

// The kinds of value. `fits` only looks at the type of the value, so a union can choose which rule to use.
export const name = (list, about) => ({ type: 'name', list, about, fits: v => typeof v === 'string' })
export const color = (list, about) => ({ type: 'color', list, about, fits: v => typeof v === 'string' })
export const number = (min, max, about) => ({ type: 'number', min, max, about, fits: v => typeof v === 'number' && Number.isFinite(v) })
export const text = about => ({ type: 'text', about, fits: v => typeof v === 'string' })
export const flag = about => ({ type: 'flag', about, fits: v => typeof v === 'boolean' })
export const list = (item, about, more = {}) => ({ type: 'list', item, about, ...more, fits: Array.isArray })
export const either = (options, about) => ({ type: 'either', options, about, fits: v => options.some(o => o.fits(v)) })
export const object = (title, fields, { required = [], about } = {}) => ({ type: 'object', title, fields, required, about, fits: isObject })

const oneOrMany = (item, about) => either([item, list(item)], about)
const yesOrColor = about => either([flag(), color()], about)

const MUSCLES = {
  bi: 'inner brow up',
  bo: 'outer brow up',
  ba: 'brow arch',
  bl: 'only the left brow up',
  eo: 'eye open, 1 is normal',
  el: 'lower lid up',
  es: 'upper lid slant',
  ps: 'pupil size',
  px: 'look left or right',
  py: 'look up or down',
  s: 'mouth curve, + is a smile',
  o: 'mouth open',
  w: 'mouth width',
  mx: 'mouth to one side',
  my: 'mouth height',
  blush: 'red cheeks',
  sweat: 'drops of sweat',
  tears: 'tears'
}

const Hair = object('HairLook', {
  style: name('hairStyle'),
  color: color('hairColor'),
  streak: color('hairColor', 'A lock in another color'),
  beard: color('hairColor', 'The beard, when it is not the color of the hair')
})
const Eyes = object('EyeLook', {
  color: color('eyeColor'),
  shape: name('eyeShape'),
  spacing: name('eyeSpacing', 'How far apart they are'),
  lashes: flag('Long lashes. Without it, the sex decides.')
})
const Brows = object('BrowLook', { size: name('brows'), color: color('hairColor') })
const Lips = object('LipLook', { size: name('lips'), color: color('lipColor', '`none` for no color') })
const Outfit = object('Outfit', {
  top: name('top'),
  topColor: color(),
  under: color(undefined, 'What is seen under a jacket, a coat or a vest'),
  bottom: name('bottom'),
  bottomColor: color(),
  shoes: name('shoes'),
  shoesColor: color(),
  pattern: name('pattern', 'Drawn on the top, in the color `accent2`'),
  emblem: name('emblem', 'On the chest'),
  tights: color(),
  apron: color(undefined, 'The color of the apron, with `"top": "apron"`')
})

export const Character = object(
  'Character',
  {
    id: text('The panels use it to call this person. It also chooses everything you leave out, always the same way.'),
    name: text('The name for people. Screen readers say it.'),
    preset: name('preset', 'A ready costume. Every other field wins over it.'),
    seed: either([text(), number(-1e15, 1e15)], 'Change it to get other choices for what you leave out'),
    species: name('species', '`human` when you leave it out'),
    sex: name('sex'),
    age: name('age', '`adult` when you leave it out'),
    build: name('build', '`average` when you leave it out'),
    height: either([name('height'), number(0.75, 1.3)], '1 is average'),
    headSize: number(0.8, 1.3, '1 is normal'),
    skin: color('skin', 'Skin or fur'),
    second: color(undefined, 'Animals: the belly and the snout'),
    patch: yesOrColor('Animals: a patch around the eye'),
    stripes: flag('Animals: stripes'),
    face: name('face', 'The shape of the face'),
    ears: name('ears'),
    hair: either([name('hairStyle'), Hair], 'A style, or an object'),
    eyes: either([color('eyeColor'), Eyes], 'A color, or an object'),
    brows: either([name('brows'), Brows], 'A size, or an object'),
    nose: name('nose'),
    lips: either([color('lipColor'), Lips], 'A color, or an object'),
    facialHair: name('facialHair'),
    marks: oneOrMany(name('marks'), 'One, or a list'),
    glasses: name('glasses'),
    glassesColor: color(),
    hat: name('hat'),
    hatColor: color(),
    mask: name('mask'),
    outfit: either([name('top'), Outfit], 'A top, or an object'),
    cape: yesOrColor(),
    scarf: yesOrColor(),
    tie: either([flag(), { ...name('tie'), values: ['bow'] }], '`true`, or `"bow"`'),
    tieColor: color(),
    sash: color(),
    necklace: flag(),
    earrings: flag(),
    backpack: flag(),
    gloves: color(),
    accent: color(undefined, 'The color of small things: tie, scarf, belt'),
    accent2: color(undefined, 'The color of patterns and emblems')
  },
  { required: ['id'], about: 'One person of the story. Only `id` is needed.' }
)

const Face = object(
  'FaceMix',
  {
    name: name('expression'),
    intensity: number(0, 2, '1 is normal'),
    ...Object.fromEntries(VOCABULARY.expression.map(k => [k, { ...number(0, 1), hidden: true }])),
    ...Object.fromEntries(
      Object.entries(MUSCLES)
        .filter(([k]) => k in NEUTRAL)
        .map(([k, about]) => [k, number(-3, 3, about)])
    )
  },
  {
    about:
      'A mix, `{"sad": 0.6, "angry": 0.4}`, a strength, `{"name": "happy", "intensity": 1.4}`, or single muscles, `{"name": "happy", "px": -1}`.'
  }
)

const angles = about => ({ ...list(number(-220, 220), about), length: 2 })
const Arm = object(
  'Arm',
  {
    a: angles('Two angles, `[upper arm, forearm]`: 0 is down, 90 is away from the body, 180 is up, negative goes across the body'),
    to: {
      ...name('anchor'),
      about: 'Or: reach for a point of the body',
      values: [
        'hip',
        'pocket',
        'belly',
        'heart',
        'chest',
        'lap',
        'chin',
        'mouth',
        'cheek',
        'cheekL',
        'cheekR',
        'eyes',
        'forehead',
        'templeL',
        'templeR',
        'crown',
        'nape',
        'kneeL',
        'kneeR',
        'crossL',
        'crossR',
        'armL',
        'armR',
        'elbowR'
      ]
    },
    x: number(-200, 200, 'With `to`: move the hand to the right'),
    y: number(-200, 200, 'With `to`: move the hand down'),
    e: { ...list(number(-3, 3), 'With `to`: where the elbow is on the trunk, `[-1 to 1 across, 0 hip to 1 neck]`'), length: 2 },
    hand: name('hand'),
    dir: number(-360, 360, 'The angle of the hand'),
    up: either([flag(), number(0, 1)], 'The elbow goes up'),
    over: either([flag(), number(0, 1)], 'In front of the face'),
    back: either([flag(), number(0, 1)], 'Behind the body'),
    order: number(0, 9, 'The arm with the higher number is in front')
  },
  { about: 'Use `a`, or `to`.' }
)
export const Pose = object(
  'PoseSpec',
  {
    name: name('pose', 'Start from this pose and change the rest'),
    L: Arm,
    R: Arm,
    legL: angles('Two angles, `[thigh, shin]`'),
    legR: angles('Two angles, `[thigh, shin]`'),
    lean: number(-90, 90, 'The whole trunk, in degrees'),
    curve: number(-0.5, 0.5, 'How much the back bends'),
    turn: number(0, 1, 'The trunk turns to the side'),
    tilt: number(-60, 60, 'The head, in degrees'),
    hip: number(-40, 40, 'The hips to one side'),
    shrug: number(-15, 20, 'The shoulders up'),
    toes: either([flag(), number(0, 1)], 'Both feet point forward'),
    air: number(0, 300, 'How high above the floor'),
    floor: either([flag(), number(0, 1)], 'Sits on the floor'),
    seat: either([flag(), number(0, 1)], 'Sits on a seat'),
    spin: number(-180, 180, 'Turns the whole figure, in degrees')
  },
  { about: 'Your own pose. L is the arm on the left of the page.' }
)

const Holding = object('InHands', { left: name('holding'), right: name('holding') })
const Actor = object(
  'Actor',
  {
    id: text('Who'),
    face: either([name('expression'), Face], 'An expression, a mix, or a strength'),
    pose: either([name('pose'), Pose], 'A name, or your own. Without it, the face chooses.'),
    facing: name('facing', 'People look at each other when you leave it out'),
    yaw: number(-1, 1, 'How much the head turns: 0 is to the front'),
    holding: either([name('holding'), Holding], 'A thing in the right hand, or one for each hand'),
    symbols: oneOrMany(name('symbol'), 'Signs around the head. `[]` for none.'),
    x: either(
      [{ ...name('side'), values: ['left', 'center', 'right'] }, number(0, 1)],
      'The place in the panel. Without it, people stand in the order of the list.'
    ),
    front: flag('In front of the others'),
    seat: flag('`false`: no box under a person who sits')
  },
  { required: ['id'], about: 'One person in one panel.' }
)
const Line = object(
  'Line',
  {
    text: text('`**word**` makes it strong'),
    speaker: text('The id of who says it. Not in the panel: the tail goes out of the panel.'),
    kind: name('balloon', '`speech` when you leave it out'),
    from: { ...name('side'), about: 'Where a voice from outside comes from', values: ['left', 'right', 'top', 'bottom'] }
  },
  { required: ['text'], about: 'One balloon.' }
)
const Caption = object('Caption', { text: text(), at: { ...name('place'), values: ['top', 'bottom'] } }, { required: ['text'] })
const Thing = object(
  'Thing',
  {
    name: name('object'),
    x: either([{ ...name('side'), values: ['left', 'center', 'right'] }, number(0, 1)]),
    y: number(0, 1, 'Above the floor'),
    scale: number(0.2, 4),
    color: color(),
    front: flag('In front of the people'),
    back: flag('Far behind'),
    flip: flag()
  },
  { required: ['name'], about: 'A thing on the floor or in the air.' }
)
const Sound = object(
  'Sound',
  { text: text(), size: { ...name('size'), values: ['small', 'normal', 'large'] }, color: color(), spin: number(-45, 45, 'In degrees') },
  { required: ['text'] }
)

export const Panel = object(
  'Panel',
  {
    scene: name('scene', 'Stays the same until you change it'),
    time: name('time', 'Stays the same until you change it'),
    shot: name('shot', 'The distance of the camera. Without it, tirinha directs.'),
    size: name('size', '`wide` is a full row'),
    border: name('border'),
    backdrop: { ...color('backdrop', 'A plain color in place of the scene'), only: true, extra: ['scene'] },
    characters: list(either([text(), Actor]), 'From left to right: ids, or objects', { max: 6 }),
    dialogue: list(either([text(), Line]), 'In the order it is said'),
    caption: either([text(), Caption], 'A text, or an object'),
    sfx: either([text(), list(either([text(), Sound]))], 'Sounds: `"POP!"`, or a list'),
    objects: list(either([name('object'), Thing]), 'Names, or objects'),
    effects: oneOrMany(name('effect'), 'One, or a list'),
    tilt: number(-14, 14, 'Tilts the camera, in degrees'),
    silhouette: flag('People are black shapes'),
    spacing: number(0, 300, 'Extra space between subjects in non-close shots, in drawing units. An adult is about 380 tall.'),
    close: flag('People stand very near each other')
  },
  { about: 'One moment. Everything can be left out.' }
)

export const StyleSpec = object(
  'StyleSpec',
  {
    base: name('style', 'The style to start from'),
    line: number(0, 8, 'The width of the ink line'),
    ink: color(),
    paper: color(),
    wobble: number(0, 3, 'A hand that shakes'),
    head: number(0.7, 1.7, 'The size of the head'),
    limb: number(0.5, 1.3, 'How thick arms and legs are'),
    shade: flag('`false`: no shadows')
  },
  { about: 'A style with small changes.' }
)

export const Story = object(
  'Story',
  {
    $schema: text('For editors that complete JSON'),
    version: number(1, 1, 'The version of this format: 1'),
    title: text('Drawn at the top of the page'),
    showTitle: flag('`false`: keep the title only for screen readers'),
    author: text('Drawn at the bottom'),
    style: either([name('style'), StyleSpec], '`classic` when you leave it out'),
    format: name('format', '`page` when you leave it out'),
    language: text('For example `pt-BR`. It is written in the SVG, for screen readers.'),
    characters: list(Character, 'The cast'),
    panels: list(Panel, 'The moments, in order'),
    layout: list(number(1, 6), 'Panels in each row, for example `[1, 2, 1]`'),
    letterSize: number(0.6, 1.6, '1 is normal'),
    panelHeight: number(0.5, 2, '1 is normal'),
    background: color(undefined, 'The color of walls and skies'),
    seed: either([text(), number(-1e15, 1e15)], 'Changes small random things: clouds, wobble')
  },
  { required: ['panels'], about: 'The whole comic.' }
)

export const names = rule =>
  rule.values ??
  (rule.type === 'color'
    ? [...(VOCABULARY[rule.list] ?? []), ...(rule.extra ?? []), ...(rule.only ? [] : VOCABULARY.color)]
    : VOCABULARY[rule.list])

const distance = (a, b) => {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let p = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const t = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1))
      p = t
    }
  }
  return d[b.length]
}
// A near name when there is one, or the list when it is short.
const hint = (v, options) => {
  const near = closest(v, options)
  return (near && distance(String(v).toLowerCase(), near.toLowerCase()) <= Math.max(2, near.length / 2)) ||
    near?.toLowerCase().includes(String(v).toLowerCase())
    ? `Did you mean "${near}"?`
    : options.length <= 14
      ? `Use one of: ${options.join(', ')}.`
      : `Did you mean "${near}"?`
}
const closest = (v, options) => {
  const q = String(v).toLowerCase()
  return options.map(x => [distance(q, x.toLowerCase()) - (x.toLowerCase().includes(q) ? 3 : 0), x]).sort((a, b) => a[0] - b[0])[0]?.[1]
}
const KIND = {
  name: 'a name',
  color: 'a color',
  number: 'a number',
  text: 'a text',
  flag: 'true or false',
  list: 'a list',
  object: 'an object'
}
const wanted = rule => (rule.type === 'either' ? [...new Set(rule.options.map(o => KIND[o.type]))].join(' or ') : KIND[rule.type])
const DROP = Symbol('drop')

/** Reads a value with a rule. Gives back a clean copy, without what cannot be drawn, and adds what is wrong to `problems`. */
export function clean(rule, value, path, problems) {
  const bad = (at, message) => {
    problems.push({ path: at, message })
    return DROP
  }
  if (rule.type === 'either') {
    const option = rule.options.find(o => o.fits(value))
    return option ? clean(option, value, path, problems) : bad(path, `Must be ${wanted(rule)}.`)
  }
  if (!rule.fits(value)) return bad(path, `Must be ${wanted(rule)}.`)
  switch (rule.type) {
    case 'name': {
      const all = names(rule)
      return all.includes(value) ? value : bad(path, `"${value}" is not a known ${rule.list}. ${hint(value, all)}`)
    }
    case 'color': {
      const all = names(rule)
      return HEX.test(value) || all.includes(value)
        ? value
        : bad(path, `"${value}" is not a color. Use "#rrggbb" or a name such as "${closest(value, all)}".`)
    }
    case 'number': {
      if (value >= rule.min && value <= rule.max) return value
      bad(path, rule.min === rule.max ? `Must be ${rule.min}.` : `Must be from ${rule.min} to ${rule.max}.`)
      return Math.min(rule.max, Math.max(rule.min, value))
    }
    case 'list': {
      if (rule.length && value.length !== rule.length) return bad(path, `Must have ${rule.length} items.`)
      if (rule.max && value.length > rule.max) bad(path, `At most ${rule.max}.`)
      // A panel that cannot be read stays as an empty panel, so the numbers of the others do not change.
      return value
        .slice(0, rule.max)
        .map((v, i) => {
          const r = clean(rule.item, v, `${path}[${i}]`, problems)
          return r === DROP && rule.item === Panel ? {} : r
        })
        .filter(v => v !== DROP)
    }
    case 'object': {
      const out = {}
      for (const k of rule.required)
        if (value[k] === undefined || value[k] === null || value[k] === '') {
          bad(path ? `${path}.${k}` : k, 'Is missing.')
          if (rule !== Story) return DROP
        }
      for (const [k, v] of Object.entries(value)) {
        const at = path ? `${path}.${k}` : k
        if (v === undefined || v === null) continue
        if (!Object.hasOwn(rule.fields, k)) {
          bad(at, `Unknown field. ${hint(k, Object.keys(rule.fields))}`)
          continue
        }
        const r = clean(rule.fields[k], v, at, problems)
        if (r !== DROP) out[k] = r
      }
      return out
    }
    default:
      return value
  }
}

/** The clean copy of a story, and everything that is wrong with it. */
export function readStory(input) {
  const problems = [],
    story = clean(Story, input, '', problems)
  if (story === DROP) return { story: null, problems }
  const list = story.characters ?? [],
    ids = new Set()
  list.forEach((c, i) => {
    if (ids.has(c.id)) problems.push({ path: `characters[${i}].id`, message: `"${c.id}" is used twice.` })
    ids.add(c.id)
  })
  if (story.panels && !story.panels.length) problems.push({ path: 'panels', message: 'A story needs at least one panel.' })
  if (story.layout && story.layout.reduce((a, b) => a + b, 0) !== story.panels?.length)
    problems.push({ path: 'layout', message: 'The numbers (panels in each row) must add up to the number of panels.' })
  story.panels?.forEach((p, i) => {
    const known = (id, path) => {
      if (id !== undefined && !ids.has(id))
        problems.push({
          path,
          message: `No character has the id "${id}".${ids.size ? ` ${hint(id, [...ids])}` : ' Add it to "characters".'}`
        })
    }
    p.characters?.forEach((c, j) =>
      known(typeof c === 'string' ? c : c.id, `panels[${i}].characters[${j}]${typeof c === 'string' ? '' : '.id'}`)
    )
    p.dialogue?.forEach((d, j) => known(d.speaker, `panels[${i}].dialogue[${j}].speaker`))
  })
  return { story, problems }
}
export function readCharacter(input) {
  const problems = [],
    given = isObject(input) && input.id === undefined ? { id: 'someone', ...input } : input,
    character = clean(Character, given, '', problems)
  return { character: character === DROP ? null : character, problems }
}
