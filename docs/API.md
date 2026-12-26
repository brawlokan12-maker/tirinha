# Using tirinha from code

- [Draw](#draw)
- [Backgrounds and layers](#backgrounds-and-layers)
- [Size and speed](#size-and-speed)
- [Fonts](#fonts)
- [In a web page](#in-a-web-page)
- [React and others](#react-and-others)
- [PNG](#png)
- [Mistakes](#mistakes)
- [Advice](#advice)
- [Your own poses and styles](#your-own-poses-and-styles)
- [With a language model](#with-a-language-model)
- [Draw on another screen](#draw-on-another-screen)
- [Command line](#command-line)

Everything has TypeScript types. The fields of a story are in [REFERENCE.md](REFERENCE.md).

## Draw

| Function | Gives |
| --- | --- |
| `render(story, options)` | a page, as an SVG text |
| `renderPortrait(character, options)` | one person, as an SVG text |
| `renderScene(name, options)` | a background as SVG |
| `scene(name, options)` | a background as a list of steps |
| `layer(drawing, options)` | a clipped copy to place in another drawing |
| `compose(story, options)` | a page, as a list of steps |
| `portrait(character, options)` | one person, as a list of steps |
| `toSVG(drawing, { fonts })` | a list of steps as SVG |
| `toDataURI(svg)` | an address for `<img src>` |
| `validate(story)`, `validateCharacter(character)` | the mistakes in the JSON |
| `review(story)` | advice to make a better comic |
| `defineStyle(name, style)`, `definePose(name, pose)` | your own styles and poses |
| `fontURLs(folder)` | the `fonts` option for a web page |
| `VOCABULARY` | every name, by kind: `VOCABULARY.pose` |
| `TirinhaError` | the error of this library |

**Options for a story**

| Option | |
| --- | --- |
| `style`, `format` | win over the ones in the story |
| `fonts` | see [Fonts](#fonts) |
| `strict` | `true`: throw for any mistake |

**Options for a portrait**

| Option | Without it |
| --- | --- |
| `style` | `classic` |
| `face` | `happy` |
| `pose` | the face chooses |
| `time`: lighting in `classic` | `day` |
| `yaw`: head turn from -1 to 1 | 0.5 |
| `facing`: `left`, `right`, `front`, `back` | `right` |
| `holding`: a thing, or `{ left, right }` | nothing |
| `crop`: `full`, `head` | `full` |
| `size`: the height in pixels | 400 |
| `background`: a color, or `none` | the paper of the style |

```js
import { renderPortrait } from 'tirinha'

const avatar = renderPortrait({ id: 'user-42' }, { crop: 'head', size: 96, background: 'none' })
```

### Direct a turn

```js
import { renderPortrait } from 'tirinha'

const actor = { id: 'luz', hair: 'bob', face: 'heart' }
const close = renderPortrait(actor, { crop: 'head', yaw: 1, time: 'sunset' })
const action = renderPortrait(actor, { pose: 'straightPunch', face: 'determined' })
```

In `classic` and `manga`, a human head at an absolute yaw of 0.9 or greater uses a side contour with one visible eye.
Glasses and facial hair keep the three-quarter construction. Use `facing: 'left'` to mirror the whole drawing.
Front and back facing override the head turn. Angles select drawn views, so the transition into profile is discrete.

When you combine a transparent portrait with an outdoor background in `classic`, pass the same `time` to both.
Story panels do this automatically. In a wide or full shot, use panel `spacing` to add 0–300 drawing units
between adjacent subjects. This replaces the automatic extra spacing in wide frames. A larger value may zoom the camera out.
Close shots ignore it. The `straightPunch` pose shows a foreshortened fist with the right hand empty.

## Backgrounds and layers

Use `renderScene('beach', { time: 'sunset' })` for a finished SVG. Use `scene` for editable drawing operations.
Run `tirinha names scene` or inspect `VOCABULARY.scene` for the full list.

```js
import { scene, portrait, layer, toSVG } from 'tirinha'

const background = scene('mountain', { time: 'morning' })
const actor = portrait({
  id: 'ana', sex: 'female', skin: 'brown', face: 'heart',
  hair: { style: 'curly', color: 'black' }, eyes: { color: 'green', shape: 'almond' },
  brows: 'thick', nose: 'round', marks: ['freckles'], glasses: 'round',
  outfit: { top: 'hoodie', topColor: 'teal', bottom: 'jeans', shoes: 'boots' }
}, { pose: 'wave', background: 'none' })

const svg = toSVG({
  ...background,
  title: 'Morning hike',
  description: 'Ana waves from a path below snowy peaks.',
  ops: [...background.ops, layer(actor, { x: 308, y: 80 })]
})
```

The default frame is 960 × 540 with the ground at 85% of its height. Width and height are integers from 1 to 16384.
The camera crops around the center, so a narrow image can leave out details near the edges. Style defaults to
`classic`. Time defaults to `day`. Try `morning`, `sunset`, `night` or `storm` outdoors. In `classic` and `manga`, `kitchen`, `livingRoom` and `bedroom` also change with the time of day.
Invalid names and dimensions throw `TirinhaError`.

Each `layer(drawing, { x, y, scale })` returns one clip operation. Coordinates locate the top left in destination
pixels and default to zero. Scale is positive and defaults to 1. A second call can reuse the original unchanged.
The frame clips overflow, including the body below a head portrait. Later operations cover earlier ones.
Add your own title and description to the combined drawing. For speech, camera direction and automatic staging,
use `compose` on a story. Layers only place artwork and leave page reports and reading order alone.

## Size and speed

A page takes about 30 to 150 milliseconds to draw. The SVG has 0.5 to 2 MB of text, and about a third of that when your server compresses it
with gzip. For a page with many comics, draw them once and keep the files, or make PNGs.

## Fonts

An SVG does not have letters inside. Without the `fonts` option it asks for the fonts of the computer that shows it, and
the text can change its form.

```js
// Node: everything inside the SVG (about 0.1 to 0.4 MB more)
import { fonts } from 'tirinha/fonts'
render(story, { fonts })

// Web page: copy the folder node_modules/tirinha/fonts to your site
import { fontURLs } from 'tirinha'
render(story, { fonts: fontURLs('/fonts') })
```

Only the fonts that a page uses go into the SVG. An `<img>` cannot load files from outside, so there use the first way.

## In a web page

```html
<!-- your copy of the package, or https://cdn.jsdelivr.net/gh/geovanneb/tirinha@v0.1.0/src/element.js -->
<script type="module" src="/tirinha/src/element.js"></script>

<tirinha-comic src="story.json" art="manga" format="strip"></tirinha-comic>

<tirinha-comic>
  <script type="application/json">{ "panels": [{ "scene": "park" }] }</script>
</tirinha-comic>
```

| | |
| --- | --- |
| `src` | the address of a story |
| `art`, `format` | the style and the format |
| `fonts` | the folder of the fonts. Without it, the ones of the package. |
| `element.story = {...}` | the story, from code |
| events `draw` and `error` | `error.detail` has the error |

## React and others

There is nothing to install. The SVG is a text:

```jsx
import { useMemo } from 'react'
import { render } from 'tirinha'

export const Comic = ({ story, art }) => {
  const svg = useMemo(() => render(story, { style: art }), [story, art])
  return <div dangerouslySetInnerHTML={{ __html: svg }} />
}
```

This is safe with stories written by other people: tirinha writes the drawing itself and escapes every text. Do not put
your own HTML in the `fonts` option.

## PNG

In a browser, draw the SVG on a canvas. The fonts must be inside it, as data URLs:

```js
const image = new Image()
image.src = toDataURI(svg)
await image.decode()
const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
canvas.getContext('2d').drawImage(image, 0, 0)
canvas.toBlob(save, 'image/png')
```

In Node, open the SVG with a real browser, as [tools/png.mjs](../tools/png.mjs) does. Some converters draw the clips wrong.

## Mistakes

- **A wrong name or number in a story** does not throw. It is left out, or taken to the nearest limit, and the rest is drawn.
  `validate` lists it.
- **A story that cannot be drawn**, with no panels for example, throws a `TirinhaError`. So does any mistake with `strict`.
- **A wrong option**, such as `render(story, { style: 'mangaa' })`, always throws, because it comes from your code.

```js
import { render, TirinhaError } from 'tirinha'

try {
  render(story, { strict: true })
} catch (error) {
  if (error instanceof TirinhaError) console.log(error.problems) // [{ path, message }]
}
```

## Advice

`review(story)` reads the finished page like an editor: `[{ panel, rule, message }]`. The first panel is 1. If you
already have the page, give it too, `review(story, page)`, and it does not draw again.

| Rule | |
| --- | --- |
| `too-many-words`, `long-balloon` | more than a reader wants |
| `balloon-outside`, `balloon-on-face`, `balloons-overlap` | letters in a bad place |
| `reading-order` | the second balloon is read first |
| `heads-overlap`, `head-cut` | a face that is not seen well |
| `same-shot` | three equal distances in a row |
| `no-establishing-shot` | the reader does not know where they are |

## Your own poses and styles

Write them in the story:

```json
{
  "style": { "base": "manga", "line": 1.5, "paper": "#fff7ea" },
  "characters": [{ "id": "ana" }],
  "panels": [
    { "characters": [{ "id": "ana", "pose": { "name": "standing", "lean": -6, "R": { "a": [120, 150], "hand": "open" } } }] }
  ]
}
```

Or give them a name, once, and use it in every story:

```js
import { definePose, defineStyle } from 'tirinha'

definePose('tada', { name: 'openArms', lean: -8, legR: [30, 0] })
defineStyle('newspaper', { base: 'classic', line: 2, paper: '#f4efe2', shade: false })
```

A pose starts from `name` and changes the rest. An arm is two angles, `a: [upper arm, forearm]`, where 0 is down, 90 is
away from the body, 180 is up, and a negative number goes across the body. Or it reaches for a point: `to: "hip"`. The second
way fits every body, from a baby to a giant. Every field is in [REFERENCE.md](REFERENCE.md#posespec).

## With a language model

```js
import { readFileSync } from 'node:fs'
import { render, validate } from 'tirinha'

const guide = readFileSync('node_modules/tirinha/docs/WRITING.md', 'utf8')
let messages = [{ role: 'user', content: 'A shy dragon joins a choir. Six panels.' }]

for (let turn = 0; turn < 3; turn++) {
  const answer = await askYourModel({ system: guide, messages })
  const story = JSON.parse(answer), problems = validate(story)
  if (!problems.length) return render(story)
  messages.push({ role: 'assistant', content: answer }, { role: 'user', content: 'Fix this: ' + JSON.stringify(problems) })
}
```

`tirinha/schema.json` is a JSON Schema of the format, for structured output and for editors:
`{ "$schema": "./node_modules/tirinha/schema.json", "panels": [] }` gives you completion in VS Code.

## Draw on another screen

`compose` gives `{ width, height, ops, panels, report }`. Do the steps of `ops` in order and you have the page on a canvas,
in Swift, in Kotlin, or on a plotter.

| Step | Do |
| --- | --- |
| `{ k: "path", d, fill, o, eo }` | fill the polygons of `d` (lists of `[x, y]`) with `fill`, at opacity `o`. `eo`: even-odd rule. |
| `{ k: "clip", d, items, eo }` | do the steps of `items` only inside `d` |
| `{ k: "text", s, x, y, size, font, fill, anchor }` | write `s`. With `outline`, a line of `outlineWidth` behind it. With `spin`, turn it, in degrees. |

There are no strokes and no curves: a line is a thin polygon. `fill` is a color, `{ gradient: [top, bottom] }`, or
`{ pattern: "dots" or "lines", pitch, r, angle, color, o }`.

## Command line

    tirinha init [story.json]             write a small story to start from
    tirinha render story.json             draw it (--out, --style, --format, --strict)
    tirinha check story.json              find mistakes, and give advice
    tirinha portrait character.json       draw one character (--face, --pose, --crop, --size...)
    tirinha portrait character.json --crop head --yaw 1 --time sunset --out profile.svg
    tirinha scene beach --time sunset --width 960 --height 540 --out sea.svg
    tirinha names [pose]                  every name you can use

`tirinha --help` has every option. `check` ends with the code 1 when there is a mistake, so it works in CI.
