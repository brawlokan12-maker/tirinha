import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
export const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
export const dir = new URL('../examples/stories/', import.meta.url),
  stories = readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => [f, read('../examples/stories/' + f)])
// Every number is finite and every color is a real color.
export function sound(page, what) {
  const walk = ops => {
    for (const o of ops) {
      if (o.k === 'text') {
        assert.ok(Number.isFinite(o.x + o.y + o.size), `${what}: text "${o.text}"`)
        continue
      }
      for (const p of o.d)
        for (const [x, y] of p) if (!Number.isFinite(x) || !Number.isFinite(y)) assert.fail(`${what}: a point is not a number`)
      if (o.items) walk(o.items)
      else if (typeof o.fill === 'string') assert.match(o.fill, /^#[0-9a-f]{3,8}$/i, what)
    }
  }
  walk(page.ops)
  assert.ok(page.ops.length > 1, `${what} is empty`)
}
export const one = (panel, cast = [{ id: 'a' }], rest = {}) => ({ characters: cast, panels: [panel], ...rest })
export const who = (more = {}) => ({ id: 'a', ...more })
