// Writes the drawing list as SVG.
const n = v => {
  const s = v.toFixed(1)
  return s.endsWith('.0') ? s.slice(0, -2) : s
}
// Drops points that do not change the form (less than a tenth of a pixel).
function thin(p, e = 0.09) {
  if (p.length < 5) return p
  const keep = new Uint8Array(p.length)
  keep[0] = keep[p.length - 1] = 1
  const todo = [[0, p.length - 1]]
  while (todo.length) {
    const [a, b] = todo.pop(),
      [ax, ay] = p[a],
      dx = p[b][0] - ax,
      dy = p[b][1] - ay,
      l = Math.hypot(dx, dy)
    let m = 0,
      k = 0
    for (let i = a + 1; i < b; i++) {
      const v = l < 1e-6 ? Math.hypot(p[i][0] - ax, p[i][1] - ay) : Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / l
      if (v > m) {
        m = v
        k = i
      }
    }
    if (m > e) {
      keep[k] = 1
      todo.push([a, k], [k, b])
    }
  }
  return p.filter((_, i) => keep[i])
}
const d = polys =>
  polys
    .map(q => {
      const p = thin(q)
      let s = '',
        lx,
        ly
      for (const [x, y] of p) {
        const a = n(x),
          b = n(y)
        if (a === lx && b === ly) continue
        s += (s ? (a[0] === '-' ? '' : ' ') : 'M') + a + (b[0] === '-' ? '' : ' ') + b
        lx = a
        ly = b
      }
      return s + 'Z'
    })
    .join('')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const FAMILY = f => 'tirinha-' + f

export function toSVG({ width, height, ops, title = '', description = '', language }, { fonts } = {}) {
  const defs = [],
    pats = new Map(),
    used = new Set()
  let id = 0
  // The ids come from the drawing itself, so many pictures can live in one web page without mixing their clips.
  let hash = 7
  const eat = v => {
      hash = (Math.imul(hash, 31) + v) >>> 0
    },
    read = o => {
      for (const c of `${o.k}${o.s ?? ''}${JSON.stringify(o.fill)}`) eat(c.charCodeAt(0))
      for (const p of o.d ?? [])
        for (const [x, y] of p) {
          eat(Math.round(x * 10))
          eat(Math.round(y * 10))
        }
      o.items?.forEach(read)
    }
  for (const c of title + width) eat(c.charCodeAt(0))
  ops.forEach(read)
  const uid = 't' + hash.toString(36)
  const paint = f => {
    if (typeof f === 'string') return f
    const key = JSON.stringify(f)
    if (!pats.has(key)) {
      const k = uid + 'p' + pats.size
      pats.set(key, k)
      const q = f.pitch,
        op = f.o ? ` opacity="${f.o}"` : ''
      if (f.gradient)
        defs.push(
          `<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1">${f.gradient.map((c, i) => `<stop offset="${i / (f.gradient.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
        )
      else if (f.pattern === 'dots')
        defs.push(
          `<pattern id="${k}" width="${q}" height="${q}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${q / 2}" cy="${q / 2}" r="${n(f.r)}" fill="${f.color}"${op}/></pattern>`
        )
      else
        defs.push(
          `<pattern id="${k}" width="${q}" height="${q}" patternUnits="userSpaceOnUse" patternTransform="rotate(${f.angle})"><rect width="${q}" height="${f.r}" fill="${f.color}"${op}/></pattern>`
        )
    }
    return `url(#${pats.get(key)})`
  }
  const draw = o => {
    if (o.k === 'path')
      return `<path d="${d(o.d)}" fill="${paint(o.fill)}"${o.o < 1 ? ` opacity="${+o.o.toFixed(2)}"` : ''}${o.eo ? ' fill-rule="evenodd"' : ''}/>`
    if (o.k === 'clip') {
      const k = uid + 'c' + id++
      const inner = o.items.map(draw).join('')
      defs.push(`<clipPath id="${k}"><path d="${d(o.d)}"${o.eo ? ' clip-rule="evenodd"' : ''}/></clipPath>`)
      return `<g clip-path="url(#${k})">${inner}</g>`
    }
    used.add(o.font)
    return `<text x="${n(o.x)}" y="${n(o.y)}" font-family="${FAMILY(o.font)}, 'Comic Neue', 'Comic Sans MS', sans-serif" font-size="${n(o.size)}" text-anchor="${o.anchor}" fill="${o.fill}"${o.outline ? ` stroke="${o.outline}" stroke-width="${n(o.outlineWidth)}" stroke-linejoin="round" paint-order="stroke"` : ''}${o.spin ? ` transform="rotate(${n(o.spin)} ${n(o.x)} ${n(o.y)})"` : ''}>${esc(o.s)}</text>`
  }
  const body = ops.map(draw).join('\n')
  const css = fonts
    ? `<style>${[...used]
        .filter(f => fonts[f])
        .map(f => `@font-face{font-family:"${FAMILY(f)}";src:url(${fonts[f]})}`)
        .join('')}</style>`
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(width)} ${n(height)}" width="${n(width)}" height="${n(height)}" role="img"${language ? ` lang="${esc(language)}"` : ''}><title>${esc(title)}</title>${description ? `<desc>${esc(description)}</desc>` : ''}${css}<defs>${defs.join('')}</defs>\n${body}\n</svg>\n`
}

/** An SVG as an address for <img src> or CSS. */
export const toDataURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
