// Panels on a page. The reader goes in a Z, so panels fill rows, and gutters of two rows never meet in a cross.
import { clamp } from './geom.js'
export const FORMATS = {
  page: { width: 1200, row: 455, per: 2.3 },
  strip: { width: 1600, row: 470, per: 4 },
  square: { width: 1080, row: 520, per: 2, fit: 1080 },
  story: { width: 1080, row: 560, per: 1.35 },
  webtoon: { width: 800, row: 600, per: 1, gap: 46 }
}
export const CROP = { extreme: 0, close: 1, medium: 2, knee: 3, full: 4, wide: 4 },
  SHOTS = Object.keys(CROP),
  BORDERS = ['normal', 'none', 'slant', 'round', 'jagged']
export const MOODS = {
  warm: '#ffc78a',
  cold: '#a9cfe8',
  red: '#ef5a4c',
  pink: '#ffc2d6',
  yellow: '#ffdf6b',
  green: '#b5dda0',
  purple: '#b9a3e3',
  blue: '#7fb4e6',
  dark: '#2a2740',
  black: '#121118',
  white: '#ffffff',
  cream: '#f8ecd0',
  teal: '#7cc9c0',
  orange: '#ffa552'
}
const WEIGHT = { small: 0.72, normal: 1, large: 1.45, wide: 9 }
export function rows(panels, f, need = []) {
  const n = panels.length,
    w = panels.map((p, i) => (WEIGHT[p.size] ?? 1) * (WEIGHT[p.size] === 9 ? 1 : clamp(0.72 + (need[i] ?? 0.6) * 0.34, 0.9, 1.6))),
    cost = Array(n + 1).fill(Infinity),
    from = Array(n + 1).fill(0)
  cost[0] = 0
  for (let i = 1; i <= n; i++)
    for (let j = Math.max(0, i - 4); j < i; j++) {
      const k = i - j,
        s = w.slice(j, i),
        sum = s.reduce((a, b) => a + Math.min(b, f.per), 0),
        wide = s.some(v => v >= 9)
      if (wide && k > 1) continue
      let c = wide
        ? 0
        : ((sum - f.per) / f.per) ** 2 * 3 +
          (k === 1 && f.per > 1.2 ? (i === n || j === 0 ? 0.32 : 0.75) : 0) +
          (k > 3 && f.per < 3 ? 1.2 : 0)
      // Two equal rows in a row are a little boring.
      if (j && j - from[j] === k && k > 1) c += 0.06
      if (cost[j] + c < cost[i]) {
        cost[i] = cost[j] + c
        from[i] = j
      }
    }
  const out = []
  for (let i = n; i > 0; i = from[i]) out.unshift(Array.from({ length: i - from[i] }, (_, q) => from[i] + q))
  return out
}
export function widths(row, panels, total, gap, r, need) {
  const w = row.map(i => (WEIGHT[panels[i].size] === 9 ? 1 : (WEIGHT[panels[i].size] ?? 1)) * clamp(0.6 + need[i] * 0.42, 0.85, 1.6))
  if (row.length > 1 && row.every(i => !panels[i].size))
    row.forEach((_, q) => {
      w[q] *= (q + r) % 2 ? 0.93 : 1.07
    })
  const sum = w.reduce((a, b) => a + b, 0),
    room = total - gap * (row.length - 1)
  return w.map(v => (v / sum) * room)
}
