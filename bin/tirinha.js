#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { compose, render, renderPortrait, renderScene, validate, validateCharacter, review, VOCABULARY } from '../src/index.js'
import { fonts } from '../src/fonts.js'

const HELP = `tirinha: write a comic as JSON, get a drawn page

  tirinha init [story.json]             write a small story to start from
  tirinha render story.json             draw it as SVG
      --out page.svg  --style manga  --format strip  --strict
  tirinha check story.json              find mistakes, and give craft advice
  tirinha portrait character.json       draw one character
      --out ana.svg  --style pop  --face happy  --pose wave  --facing left --yaw 1 --time sunset
      --holding umbrella  --crop head  --size 400  --background none
      --id ana                          when the file is a story
  tirinha scene mountain                draw a background
      --time sunset  --width 960  --height 540  --style manga  --out mountain.svg
  tirinha names [pose|scene|...]        every name you can use

Use - as the file to read from another program. Without --out, the SVG goes to the screen.`

const START = {
  version: 1,
  title: 'My first comic',
  style: 'classic',
  characters: [
    { id: 'ana', name: 'Ana', sex: 'female', hair: { style: 'curly', color: 'black' }, glasses: 'round' },
    { id: 'rex', name: 'Rex', species: 'dog', preset: 'detective' }
  ],
  panels: [
    {
      scene: 'kitchen',
      characters: [
        { id: 'ana', face: 'suspicious', pose: 'armsCrossed' },
        { id: 'rex', face: 'innocent' }
      ],
      dialogue: [
        { speaker: 'ana', text: 'Who ate the cake?' },
        { speaker: 'rex', text: 'I am **investigating**.' }
      ]
    },
    {
      characters: [{ id: 'rex', face: 'nervous' }],
      dialogue: [{ speaker: 'rex', text: 'It was very good. I mean, very bad.', kind: 'thought' }]
    }
  ]
}

const fail = message => {
  console.error(message)
  process.exit(1)
}
const read = file => {
  if (!file) fail('Which file? Try: tirinha --help')
  let content
  try {
    content = readFileSync(file === '-' ? 0 : file, 'utf8')
  } catch {
    fail(`Cannot read ${file}.`)
  }
  try {
    return JSON.parse(content)
  } catch (e) {
    fail(`${file} is not valid JSON. ${e.message}`)
  }
}
const show = problems => {
  for (const p of problems) console.error(`${p.path || 'story'}: ${p.message}`)
}

try {
  const option = type => ({ type }),
    {
      positionals: [command, file],
      values
    } = parseArgs({
      allowPositionals: true,
      options: {
        ...Object.fromEntries(
          [
            'out',
            'style',
            'format',
            'face',
            'pose',
            'facing',
            'yaw',
            'holding',
            'crop',
            'size',
            'background',
            'id',
            'time',
            'width',
            'height'
          ].map(k => [k, option('string')])
        ),
        strict: option('boolean'),
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'v' }
      }
    })
  const save = svg => {
    if (!values.out) return void process.stdout.write(svg)
    writeFileSync(values.out, svg)
    console.error(`Wrote ${values.out}`)
  }
  if (values.version) console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version)
  else if (values.help || !command) console.log(HELP)
  else if (command === 'init') {
    const target = file ?? 'story.json'
    if (existsSync(target)) fail(`${target} already exists.`)
    writeFileSync(target, JSON.stringify(START, null, 2) + '\n')
    console.log(`Wrote ${target}. Now: tirinha render ${target} --out page.svg`)
  } else if (command === 'render') {
    const story = read(file)
    if (!values.strict) show(validate(story))
    save(render(story, { ...values, fonts }))
  } else if (command === 'check') {
    const story = read(file),
      problems = validate(story)
    if (problems.length) {
      show(problems)
      process.exit(1)
    }
    const advice = review(story, compose(story, values))
    for (const a of advice) console.log(`panel ${a.panel}: ${a.message}`)
    if (!advice.length) console.log('No problems found.')
  } else if (command === 'portrait') {
    const input = read(file),
      character = input.characters ? input.characters.find(c => !values.id || c.id === values.id) : input
    if (!character) fail(`No character has the id "${values.id}".`)
    if (!values.strict) show(validateCharacter(character))
    if (values.yaw !== undefined) values.yaw = Number(values.yaw)
    save(renderPortrait(character, { ...values, size: Number(values.size ?? 400), fonts }))
  } else if (command === 'scene') {
    for (const key of ['width', 'height']) if (values[key] !== undefined) values[key] = Number(values[key])
    save(renderScene(file, values))
  } else if (command === 'names') {
    if (file && !VOCABULARY[file]) fail(`No names for "${file}". Use one of: ${Object.keys(VOCABULARY).join(', ')}.`)
    console.log(
      file
        ? VOCABULARY[file].join('\n')
        : Object.entries(VOCABULARY)
            .map(([k, v]) => `${k}: ${v.join(', ')}`)
            .join('\n')
    )
  } else fail(`"${command}" is not a command. Try: tirinha --help`)
} catch (e) {
  fail(e.message)
}
