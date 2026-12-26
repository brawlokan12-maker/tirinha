// Says what is wrong with a story, in words that a person or a language model can act on.
import { readStory, readCharacter } from './spec.js'
import { hitOval } from './letters.js'
import { compose } from './compose.js'

/** What is wrong in the JSON: [{ path, message }]. An empty list means that every field is drawn as written. */
export const validate = story => readStory(story).problems
/** The same for one character. */
export const validateCharacter = character => readCharacter(character).problems

/** Craft advice: [{ panel, rule, message }]. Things that can be drawn, but make a comic weaker. */
export function review(story, page = compose(story)) {
  const out = [],
    say = (panel, rule, message) => out.push({ panel, rule, message })
  page.report.forEach((r, i) => {
    const n = i + 1,
      words = r.balloons.reduce((s, b) => s + b.text.split(/\s+/).length, 0)
    if (words > 40) say(n, 'too-many-words', `${words} words in one panel. More than 35 slows the reader: split it.`)
    for (const b of r.balloons) {
      if (b.text.split(/\s+/).length > 25) say(n, 'long-balloon', `A balloon has ${b.text.split(/\s+/).length} words. Keep it under 25.`)
      if (b.x - b.w / 2 < -1 || b.x + b.w / 2 > r.w + 1 || b.y + b.h / 2 > r.h + 1)
        say(n, 'balloon-outside', `"${b.text.slice(0, 24)}" does not fit in the panel.`)
      for (const h of r.heads) {
        let hit = 0
        for (let a = 0; a < 24; a++)
          for (const k of [0.3, 0.62, 0.85]) if (hitOval(b, h.x + Math.cos(a * 0.262) * h.r * k, h.y + Math.sin(a * 0.262) * h.r * k)) hit++
        if (hit) say(n, 'balloon-on-face', `"${b.text.slice(0, 24)}" covers the head of ${h.id}.`)
      }
    }
    r.balloons.forEach((b, k) =>
      r.balloons.slice(k + 1).forEach(c => {
        if (Math.abs(b.x - c.x) < (b.w + c.w) / 2 - 6 && Math.abs(b.y - c.y) < (b.h + c.h) / 2 - 6)
          say(n, 'balloons-overlap', 'Two balloons are on top of each other.')
        if (c.y < b.y - 4 && c.x < b.x) say(n, 'reading-order', 'The second balloon is before the first one.')
      })
    )
    r.heads.forEach((a, k) =>
      r.heads.slice(k + 1).forEach(c => {
        if (Math.hypot(a.x - c.x, a.y - c.y) < (a.r + c.r) * 0.72) say(n, 'heads-overlap', `${a.id} and ${c.id} cover each other.`)
      })
    )
    for (const h of r.heads)
      if (r.shot !== 'extreme' && (h.x - h.r * 0.7 < 0 || h.x + h.r * 0.7 > r.w || h.y - h.r * 0.8 < 0 || h.y + h.r * 0.5 > r.h))
        say(n, 'head-cut', `The head of ${h.id} is cut by the border.`)
    const q = page.report
    if (i > 1 && q[i - 1].shot === r.shot && q[i - 2].shot === r.shot)
      say(n, 'same-shot', `Three "${r.shot}" shots in a row. Change the distance.`)
  })
  const first = page.report[0]
  if (
    first &&
    ['close', 'extreme'].includes(first.shot) &&
    page.report.length > 3 &&
    !page.report.slice(0, 3).some(r => ['full', 'wide'].includes(r.shot))
  )
    say(1, 'no-establishing-shot', 'Show the place early: one of the first panels should be full or wide.')
  return out
}
