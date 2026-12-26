# Contributing

Thank you for being here. You do not need to be an artist or an expert: a clear report of an ugly hand is already a contribution. You can write
in any language.

**Ways to help:** [report a bad drawing](../../issues/new/choose) · [ask or show something](../../discussions) ·
draw a pose, a place or a costume · write an example story · translate the README · [pick something from the roadmap](ROADMAP.md)

For a small fix, send the pull request directly. For something big, such as a new style or field, open an issue first, so your time is not lost.

## Start

You need Git and Node 18.3 or newer. There is nothing to install.

```sh
git clone https://github.com/geovanneb/tirinha.git
cd tirinha
npm test
npm run playground
```

Open http://127.0.0.1:8765, change something in `src`, and reload the page to see it.

| Command | |
| --- | --- |
| `npm test` | draws every name in every style, and checks the examples and the docs. About 10 seconds. |
| `npm run playground` | the page where you write JSON and see the drawing |
| `npm run docs` | writes the schema, the types and the reference again. Run it after you add a name or a field. |
| `npm run format` | formats the code. It downloads Prettier the first time. |
| `npm run lint` | finds unused code and wrong format |
| `npm run gallery` | draws `docs/gallery` again. Needs Chrome and ImageMagick. One picture: `npm run gallery -- poses` |

## Your first pose

1. In the playground, open any story and give a character this `pose`. Change the numbers until you like it:

   ```json
   { "name": "standing", "lean": -6, "R": { "a": [120, 150], "hand": "open" } }
   ```

   An arm has two angles: upper arm and forearm. 0 is down, 90 is away from the body, 180 is up.
   Every field is in [the reference](docs/REFERENCE.md#posespec).

2. Add one line to `src/poses.js` with a name that says what the person does.
3. Run `npm run docs` and `npm test`. The tests find the new name by themselves and draw it in every style.
4. Take a picture and open the pull request.

Other things work the same way:

| To add | Change |
| --- | --- |
| an expression | one line in `src/expressions.js`, with the pose that goes with it |
| a hat, hair, or glasses | one entry in `src/hair.js` |
| a thing | one entry in `src/props.js` |
| a place | one entry in `src/scenes.js` |
| a style | one entry in `src/styles.js` |
| a field of the JSON | `src/spec.js`, and then the code that uses it |

Draw only with `pen`. It knows the line, the color and the shadow of each style, so your drawing works in all twelve.

## A good drawing

- It is clear as a black shape. Look at it with `"silhouette": true` in the panel.
- Hands reach what they touch, elbows bend the right way, and no arm grows.
- It works on a child, a strong adult and a frog.
- It shows no real person, and no character, logo or art that belongs to somebody else.

## Where things are

| File | |
| --- | --- |
| `src/spec.js` | the format of a story. The validator, the schema, the types and the reference come from it. |
| `src/names.js` | every name |
| `src/compose.js` | the director: panels, camera, balloons |
| `src/layout.js`, `src/letters.js` | rows of panels, and balloons |
| `src/body.js`, `src/poses.js`, `src/hands.js` | bones, arms, legs, poses, hands |
| `src/clothes.js`, `src/hair.js`, `src/face.js`, `src/head.js` | what goes on the bones |
| `src/ink.js`, `src/fur.js` | faces, profiles, hair and animals in `classic` and `manga` |
| `src/expressions.js` | faces, as sets of muscles |
| `src/scenes.js`, `src/home.js`, `src/skyline.js`, `src/locations.js` | places |
| `src/props.js`, `src/effects.js` | things, effects |
| `src/styles.js`, `src/pen.js` | art styles, and the pen that draws in them |
| `src/svg.js` | writes the drawing as SVG |

Three rules hold the project together:

- **The same JSON gives the same page.** No `Math.random` and no clock in `src`. Use `rng` from `src/geom.js`.
- **No dependencies.**
- **A mistake in the JSON never breaks the page.** It is left out, and `validate` explains it.

## Translations

The README in other languages is in [docs/i18n](docs/i18n). To add one, copy `README.md` there as `README.xx.md`, translate the text, leave the code
blocks as they are, and add the language to the first line of every README. A test tells you if a code block or a link is different.

When you change the English README, change the others too if you can. If you cannot, say it in the pull request and somebody will help.

## The pull request

- One subject in each pull request.
- For a drawing, put a picture of before and after.
- `npm test` passes, and `CHANGELOG.md` says what is new.
- Your work is published under the [MIT license](LICENSE), so send only what is yours, or what has a license that allows it.
  It is fine to use an AI tool. Look at the result yourself first: you are the one who signs it.

Everybody here follows the [code of conduct](CODE_OF_CONDUCT.md).

## For maintainers: a new version

1. Put the version and the date in `CHANGELOG.md` and `package.json`, and in the CDN address of every README.
2. Run `npm run lint`, `npm test` and `npm pack --dry-run`.
3. Commit, then `git tag -s v0.2.0 -m "v0.2.0"` and `git push --follow-tags`.
4. Make a release on GitHub with the text of the changelog. `npm publish`, if the version goes to npm.
