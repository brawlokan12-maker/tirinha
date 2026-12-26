// Turns what the author writes about a character into a complete look. Everything is optional: what is missing is chosen
// from the id, so "ana" always looks the same, and different people look different.
import { rng, dark } from './geom.js'
import { SKINS, HAIR_COLORS, EYE_COLORS, LIP_COLORS, COLORS, color } from './colors.js'
import { SPECIES } from './head.js'
import { HAIR, BEARDS, GLASSES, HATS } from './hair.js'
import { TOPS, BOTTOMS, PATTERNS } from './clothes.js'
import { FACE_SHAPES, EYE_FORMS } from './face.js'
import { BUILD_NAMES, AGE_NAMES } from './body.js'

// prettier-ignore
export const PRESETS = {
  doctor: { outfit: { top: 'labcoat', topColor: 'white', under: 'teal', bottom: 'pants', bottomColor: 'navy', shoes: 'shoes' }, tie: true },
  nurse: { outfit: { top: 'scrubs', topColor: 'teal', bottom: 'pants', bottomColor: 'teal', shoes: 'sneakers', shoesColor: 'white' } },
  chef: { hat: 'chef', scarf: 'red', outfit: { top: 'shirt', topColor: 'white', bottom: 'pants', bottomColor: 'gray' } },
  police: { hat: 'police', outfit: { top: 'shirt', topColor: 'blue', bottom: 'pants', bottomColor: 'navy', shoes: 'shoes', shoesColor: 'black' }, tie: true, accent: 'navy' },
  teacher: { glasses: 'round', outfit: { top: 'vest', topColor: 'olive', bottom: 'pants', bottomColor: 'brown', shoes: 'shoes' } },
  office: { outfit: { top: 'suit', topColor: 'navy', bottom: 'pants', bottomColor: 'navy', shoes: 'shoes', shoesColor: 'black' }, tie: true },
  boss: { build: 'heavy', outfit: { top: 'suit', topColor: 'gray', bottom: 'pants', bottomColor: 'gray', shoes: 'shoes', shoesColor: 'black' }, tie: true, accent: 'red' },
  superhero: { cape: 'red', mask: 'hero', build: 'athletic', outfit: { top: 'super', topColor: 'blue', bottom: 'leggings', bottomColor: 'blue', shoes: 'boots', shoesColor: 'red' }, accent: 'red', accent2: 'yellow' },
  villain: { cape: 'black', outfit: { top: 'turtleneck', topColor: 'purple', bottom: 'pants', bottomColor: 'black', shoes: 'boots', shoesColor: 'black' }, brows: 'thick' },
  detective: { hat: 'fedora', hatColor: 'khaki', outfit: { top: 'coat', topColor: 'khaki', under: 'white', bottom: 'pants', bottomColor: 'brown', shoes: 'shoes' }, tie: true },
  wizard: { hat: 'wizard', hatColor: 'purple', hair: { color: 'white' }, facialHair: 'longBeard', age: 'elder', sex: 'male', outfit: { top: 'robe', topColor: 'purple' }, accent: 'gold' },
  witch: { hat: 'wizard', hatColor: 'black', sex: 'female', nose: 'hooked', outfit: { top: 'gown', topColor: 'black' }, accent: 'purple' },
  knight: { outfit: { top: 'armor', topColor: 'silver', bottom: 'leggings', bottomColor: 'gray', shoes: 'boots', shoesColor: 'gray' }, build: 'athletic', accent: 'burgundy' },
  king: { hat: 'crown', cape: 'burgundy', facialHair: 'fullBeard', sex: 'male', outfit: { top: 'robe', topColor: 'burgundy' }, accent: 'gold' },
  queen: { hat: 'crown', cape: 'purple', sex: 'female', outfit: { top: 'gown', topColor: 'purple' }, necklace: true, earrings: true, accent: 'gold' },
  princess: { hat: 'tiara', sex: 'female', outfit: { top: 'gown', topColor: 'pink' } },
  pirate: { hat: 'pirate', glasses: 'eyepatch', outfit: { top: 'jacket', topColor: 'burgundy', under: 'white', bottom: 'pants', bottomColor: 'black', shoes: 'boots' }, facialHair: 'goatee', sex: 'male' },
  astronaut: { hat: 'space', outfit: { top: 'space', topColor: 'white', bottom: 'pants', bottomColor: 'white', shoes: 'boots', shoesColor: 'gray' }, gloves: 'silver', accent: 'orange' },
  viking: { hat: 'viking', facialHair: 'fullBeard', sex: 'male', build: 'strong', outfit: { top: 'tank', topColor: 'brown', bottom: 'pants', bottomColor: 'khaki', shoes: 'boots' } },
  ninja: { hat: 'headband', outfit: { top: 'gi', topColor: 'black', bottom: 'pants', bottomColor: 'black', shoes: 'boots', shoesColor: 'black' }, accent: 'red' },
  cowboy: { hat: 'cowboy', hatColor: 'brown', scarf: 'red', outfit: { top: 'shirt', topColor: 'blue', pattern: 'plaid', bottom: 'jeans', bottomColor: 'navy', shoes: 'boots' } },
  cangaceiro: { hat: 'cangaceiro', hatColor: 'brown', scarf: 'red', sex: 'male', facialHair: 'moustache', outfit: { top: 'jacket', topColor: 'khaki', under: 'cream', bottom: 'pants', bottomColor: 'khaki', shoes: 'sandals' }, accent: 'brown' },
  farmer: { hat: 'straw', hatColor: 'beige', outfit: { top: 'overalls', topColor: 'red', bottom: 'jeans', bottomColor: 'blue', shoes: 'boots' } },
  builder: { hat: 'hardHat', outfit: { top: 'tshirt', topColor: 'orange', bottom: 'jeans', bottomColor: 'navy', shoes: 'boots' } },
  mechanic: { hat: 'capBack', outfit: { top: 'overalls', topColor: 'gray', bottom: 'pants', bottomColor: 'navy', shoes: 'boots' } },
  scientist: { glasses: 'goggles', glassesColor: 'yellow', hair: { style: 'messy' }, outfit: { top: 'labcoat', topColor: 'white', under: 'lime', bottom: 'pants', bottomColor: 'black' } },
  artist: { hat: 'beret', scarf: 'yellow', outfit: { top: 'sweater', topColor: 'white', pattern: 'stripes', bottom: 'pants', bottomColor: 'black' }, accent: 'red', accent2: 'navy' },
  athlete: { hat: 'headband', build: 'athletic', outfit: { top: 'jersey', topColor: 'yellow', bottom: 'shorts', bottomColor: 'blue', shoes: 'sneakers' }, accent2: 'green' },
  gamer: { hat: 'headphones', outfit: { top: 'hoodie', topColor: 'purple', bottom: 'jeans', bottomColor: 'black' } },
  punk: { hair: { style: 'mohawk', color: 'pink' }, earrings: true, outfit: { top: 'leather', topColor: 'black', under: 'white', bottom: 'leggings', bottomColor: 'black', shoes: 'boots', shoesColor: 'burgundy' } },
  grandma: { age: 'elder', sex: 'female', hair: { style: 'bun', color: 'white' }, glasses: 'half', necklace: true, outfit: { top: 'sweater', topColor: 'lavender', bottom: 'midi', bottomColor: 'purple', shoes: 'shoes' } },
  grandpa: { age: 'elder', sex: 'male', hair: { style: 'horseshoe', color: 'white' }, facialHair: 'moustache', glasses: 'round', tie: 'bow', outfit: { top: 'vest', topColor: 'brown', under: 'cream', bottom: 'pants', bottomColor: 'khaki', shoes: 'shoes' } },
  student: { age: 'teen', backpack: true, outfit: { top: 'hoodie', topColor: 'green', bottom: 'jeans', bottomColor: 'navy' } },
  kid: { age: 'child', outfit: { top: 'tshirt', pattern: 'stripes', bottom: 'shorts' } },
  baby: { age: 'baby', hair: { style: 'topknot' }, outfit: { top: 'tshirt', topColor: 'mint', bottom: 'shorts', bottomColor: 'white', shoes: 'barefoot' } },
  santa: { hat: 'santa', facialHair: 'longBeard', hair: { color: 'white' }, age: 'elder', sex: 'male', build: 'heavy', outfit: { top: 'gi', topColor: 'red', bottom: 'pants', bottomColor: 'red', shoes: 'boots', shoesColor: 'black' }, accent: 'black' }
}
const pick = (list, r) => list[Math.floor(r() * list.length) % list.length]
const merge = (a, b) => {
  const r = { ...a }
  for (const k in b)
    r[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && r[k] && typeof r[k] === 'object' ? merge(r[k], b[k]) : b[k]
  return r
}
const obj = (v, key) => (typeof v === 'string' ? { [key]: v } : (v ?? {}))
export const flat = c => ({
  ...c,
  ...(c.hair !== undefined ? { hair: obj(c.hair, 'style') } : {}),
  ...(c.eyes !== undefined ? { eyes: obj(c.eyes, 'color') } : {}),
  ...(c.brows !== undefined ? { brows: obj(c.brows, 'size') } : {}),
  ...(c.lips !== undefined ? { lips: obj(c.lips, 'color') } : {}),
  ...(c.outfit !== undefined ? { outfit: obj(c.outfit, 'top') } : {})
})

export function resolve(input) {
  const c = merge(flat(PRESETS[input.preset] ?? {}), flat(input)),
    r = rng((input.id ?? input.name ?? 'x') + (input.seed ?? '')),
    sp = SPECIES[c.species] ?? null,
    species = sp ? c.species : 'human',
    person = species === 'human' || sp?.human
  const sex = c.sex ?? pick(['female', 'male'], r),
    age = AGE_NAMES.includes(c.age) ? c.age : 'adult',
    young = age === 'child' || age === 'baby'
  const styles =
    sex === 'male'
      ? ['short', 'sidePart', 'quiff', 'spiky', 'curly', 'undercut', 'floppy', 'messy', 'buzz', 'afro']
      : ['bob', 'long', 'wavy', 'ponytail', 'bun', 'longCurly', 'pixie', 'lob', 'braids', 'afro']
  const skin = color(c.skin, SKINS, undefined) ?? sp?.skin ?? SKINS[pick(Object.keys(SKINS), r)],
    o = c.outfit ?? {},
    h = c.hair ?? {},
    e = c.eyes ?? {}
  const natural =
    parseInt(skin.slice(1, 3), 16) < 190
      ? ['black', 'darkBrown', 'brown']
      : ['black', 'darkBrown', 'brown', 'lightBrown', 'blond', 'red', 'ginger']
  const hairColor = color(h.color, HAIR_COLORS) ?? (age === 'elder' ? pick(['#9a9ea8', '#eceff3'], r) : HAIR_COLORS[pick(natural, r)])
  const A = color(c.accent) ?? COLORS[pick(['red', 'orange', 'teal', 'purple', 'pink', 'blue'], r)],
    topKind = TOPS[o.top]
      ? o.top
      : pick(young ? ['tshirt', 'hoodie', 'overalls', 'sweater'] : ['tshirt', 'shirt', 'sweater', 'hoodie', 'jacket', 'polo'], r),
    bottomKind = BOTTOMS[o.bottom] ? o.bottom : TOPS[topKind].skirt ? 'none' : young ? 'shorts' : pick(['pants', 'jeans'], r)
  const top =
      color(o.topColor) ??
      COLORS[pick(['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'coral', 'mint', 'lavender'], r)],
    bottom = color(o.bottomColor) ?? COLORS[pick(['navy', 'brown', 'gray', 'khaki', 'black'], r)]
  const num = { short: 0.88, average: 1, tall: 1.14 }
  return {
    id: input.id,
    name: input.name,
    species,
    sex,
    age,
    skin,
    second: color(c.second),
    patch: c.patch === undefined ? undefined : c.patch === false ? false : color(c.patch),
    stripes: c.stripes,
    build: BUILD_NAMES.includes(c.build) ? c.build : 'average',
    height: Math.max(0.75, Math.min(1.3, num[c.height] ?? (typeof c.height === 'number' ? c.height : 1))),
    headSize: Math.max(0.8, Math.min(1.3, c.headSize ?? 1)),
    face: FACE_SHAPES.includes(c.face)
      ? c.face
      : young
        ? 'round'
        : pick(sex === 'male' ? ['oval', 'square', 'long', 'jaw', 'round'] : ['oval', 'heart', 'round', 'diamond'], r),
    ears: c.ears ?? 'normal',
    hair: {
      style: HAIR.includes(h.style)
        ? h.style
        : age === 'baby'
          ? 'topknot'
          : age === 'elder' && sex === 'male'
            ? pick(['receding', 'horseshoe', 'short'], r)
            : pick(styles, r),
      color: hairColor,
      streak: color(h.streak, HAIR_COLORS),
      beard: color(h.beard, HAIR_COLORS)
    },
    eyes: {
      color: color(e.color, EYE_COLORS) ?? EYE_COLORS[person ? pick(['brown', 'darkBrown', 'hazel', 'green', 'blue'], r) : 'amber'],
      shape: EYE_FORMS.includes(e.shape) ? e.shape : 'round',
      gap: { close: 0.9, normal: 1, wide: 1.12 }[e.spacing] ?? 1,
      lashes: e.lashes
    },
    brows: {
      size: c.brows?.size ?? (sex === 'male' ? 'thick' : 'normal'),
      color: color(c.brows?.color, HAIR_COLORS) ?? (person ? hairColor : dark(skin, 0.5))
    },
    nose: c.nose ?? pick(young ? ['small', 'round'] : ['round', 'pointed', 'long', 'broad', 'small'], r),
    lips: { size: c.lips?.size ?? 'normal', color: c.lips?.color === 'none' ? undefined : color(c.lips?.color, LIP_COLORS) },
    facialHair: BEARDS.includes(c.facialHair) ? c.facialHair : 'none',
    marks: [].concat(c.marks ?? []),
    glasses: GLASSES.includes(c.glasses) ? c.glasses : 'none',
    glassesColor: color(c.glassesColor),
    hat: HATS.includes(c.hat) ? c.hat : 'none',
    hatColor: color(c.hatColor),
    mask: c.mask,
    top: topKind,
    bottom: bottomKind,
    pattern: PATTERNS.includes(o.pattern) ? o.pattern : 'plain',
    emblem: o.emblem,
    shoes: o.shoes ?? (person ? 'sneakers' : 'barefoot'),
    tights: color(o.tights),
    colors: {
      top,
      bottom,
      under: color(o.under) ?? '#fbfaf6',
      shoes: color(o.shoesColor) ?? pick(['#e9e4da', '#3a3644', '#7a4a2e', '#c94f45'], r)
    },
    apronColor: color(o.apron),
    accent: A,
    accent2:
      color(c.accent2) ??
      (parseInt(top.slice(1, 3), 16) * 0.3 + parseInt(top.slice(3, 5), 16) * 0.59 + parseInt(top.slice(5, 7), 16) * 0.11 > 170
        ? COLORS.navy
        : COLORS.cream),
    cape: !!c.cape,
    capeColor: color(c.cape === true ? undefined : c.cape),
    scarf: c.scarf === true ? A : color(c.scarf),
    tie: c.tie,
    tieColor: color(c.tieColor),
    sash: color(c.sash),
    necklace: c.necklace,
    earrings: c.earrings,
    backpack: c.backpack,
    gloves: color(c.gloves),
    tail: sp && !person ? sp.tail : undefined,
    accentSet: !!c.accent,
    set: { hair: !!c.hair, top: !!o.topColor, bottom: !!o.bottomColor, face: !!c.face }
  }
}
