// Puts the head together, for people, animals and creatures.
import { scale, smooth, ellipse, band, dark, light, mix, scallop, round } from './geom.js'
import { coats, furryHead, pointedEars, coatPlanes, muzzle } from './fur.js'
import { headShape, drawFace } from './face.js'
import { hairParts, drawHairBack, drawHairFront, drawHairOver, drawBeard, drawGlasses, drawHat, hidesHair } from './hair.js'

import { planes, windHair, inProfile } from './ink.js'
const tri = (x, y, w, h, tip, bend = 0) =>
  smooth(
    [
      [x - w, y, 1],
      [x - w * 0.55 + tip * 0.4 + bend, y - h * 0.55],
      [x + tip, y - h, 1],
      [x + w * 0.55 + tip * 0.4 + bend, y - h * 0.55],
      [x + w, y, 1]
    ],
    true,
    5
  )
// color: skin or fur. second: snout and belly. ears, nose, tail, geo: where the features go.
export const SPECIES = {
  human: {},
  elf: { human: 1, ear: 'pointy' },
  vampire: { human: 1, skin: '#dfe3ea', ear: 'pointy', fangs: 1 },
  zombie: { human: 1, skin: '#9dbb7d', stitches: 1 },
  ogre: { human: 1, skin: '#7fae58', ear: 'pointy', tusks: 1 },
  cat: {
    skin: '#f0a04b',
    second: '#fff3e0',
    ears: 'tri',
    nose: 'tri',
    tail: 'cat',
    whiskers: 1,
    face: 'wide',
    stripes: 1,
    snout: [0.36, 0.24, 0.56]
  },
  tiger: {
    skin: '#f28c28',
    second: '#fff3e0',
    ears: 'round',
    nose: 'tri',
    tail: 'cat',
    whiskers: 1,
    face: 'wide',
    stripes: 2,
    snout: [0.4, 0.28, 0.56]
  },
  lion: {
    skin: '#eab04d',
    second: '#fff0cf',
    ears: 'round',
    nose: 'tri',
    tail: 'lion',
    whiskers: 1,
    face: 'round',
    mane: 1,
    snout: [0.4, 0.28, 0.56]
  },
  dog: { skin: '#c98d56', second: '#fdf0dc', ears: 'floppy', nose: 'oval', tail: 'dog', face: 'oval', snout: [0.45, 0.36, 0.55], patch: 1 },
  wolf: { skin: '#8b95a5', second: '#eef1f5', ears: 'tri', nose: 'oval', tail: 'fox', face: 'heart', snout: [0.4, 0.34, 0.57], cheeks: 1 },
  fox: { skin: '#ee7a33', second: '#fff6ea', ears: 'triBig', nose: 'oval', tail: 'fox', face: 'heart', snout: [0.38, 0.3, 0.6], cheeks: 1 },
  bear: { skin: '#94623d', second: '#e2bd92', ears: 'round', nose: 'oval', tail: 'puff', face: 'round', snout: [0.42, 0.33, 0.55] },
  panda: {
    skin: '#ffffff',
    second: '#ffffff',
    ears: 'round',
    earColor: '#25232e',
    nose: 'oval',
    tail: 'puff',
    face: 'round',
    snout: [0.36, 0.28, 0.55],
    eyePatch: '#25232e'
  },
  rabbit: {
    skin: '#efe9ee',
    second: '#ffffff',
    ears: 'long',
    nose: 'tri',
    tail: 'puff',
    face: 'oval',
    snout: [0.34, 0.23, 0.57],
    teeth: 1,
    whiskers: 1
  },
  mouse: {
    skin: '#b3b0bf',
    second: '#f6edf0',
    ears: 'disk',
    nose: 'pink',
    tail: 'thin',
    face: 'heart',
    snout: [0.3, 0.22, 0.6],
    whiskers: 1,
    teeth: 1
  },
  pig: { skin: '#f8b3b8', second: '#f39aa3', ears: 'fold', nose: 'pig', tail: 'curl', face: 'round' },
  cow: {
    skin: '#fbf7f2',
    second: '#f7c3b5',
    ears: 'side',
    nose: 'cow',
    tail: 'lion',
    face: 'long',
    snout: [0.6, 0.34, 0.68],
    horns: 1,
    patch: 2
  },
  monkey: { skin: '#8a5a3a', second: '#f3cfa6', ears: 'monkey', nose: 'dots', tail: 'thin', face: 'round', mask: 1 },
  frog: {
    skin: '#74b84f',
    second: '#dcedb0',
    face: 'wide',
    nose: 'dots',
    geo: { eyeY: -0.72, gap: 0.5, eye: 1.12, mouthY: 0.32, mouth: 1.6, noBrows: 0, cheekY: 0.25 },
    bumps: 1
  },
  duck: { skin: '#ffd84a', second: '#ffd84a', face: 'round', beak: '#f68b2c', tuft: 1, tail: 'puff' },
  penguin: { skin: '#2b3247', second: '#ffffff', face: 'round', beak: '#f6a52c', mask: 2 },
  owl: { skin: '#9a7350', second: '#f3e2c4', face: 'wide', beak: '#f0a93a', ears: 'tuft', mask: 3, geo: { eye: 1.35, gap: 0.42, eyeY: 0 } },
  robot: { skin: '#b9c6d3', second: '#e8eef4', robot: 1 },
  alien: { skin: '#8fd46b', second: '#c9f0ac', antennas: 1, face: 'heart', geo: { eye: 1.32, noNose: 1 } },
  monster: {
    skin: '#8f6fd6',
    second: '#cbb8f2',
    horns: 2,
    fur: 1,
    face: 'pear',
    fangs: 1,
    geo: { eye: 1.18, mouth: 1.35, noNose: 1 },
    tail: 'dragon'
  },
  dragon: {
    skin: '#4fae7b',
    second: '#f3e6a2',
    horns: 1,
    ears: 'fin',
    nose: 'dots',
    snout: [0.5, 0.36, 0.55],
    tail: 'dragon',
    face: 'oval'
  },
  skeleton: { skin: '#f3efe2', second: '#f3efe2', skull: 1, face: 'round' },
  ghost: { skin: '#f5f7ff', second: '#ffffff', face: 'round', geo: { noNose: 1, noBrows: 0 } }
}
export const SPECIES_NAMES = Object.keys(SPECIES)
export function drawHead(pen, look, ex, yaw, { back, rand, layer }) {
  const profile = pen.style.dramatic && !back && inProfile(look, yaw)
  if (profile && yaw < 0) return pen.in(scale(-1, 1), () => drawHead(pen, look, ex, -yaw, { back, rand, layer }))
  const sp = SPECIES[look.species] ?? {},
    human = look.species === 'human' || sp.human,
    st = pen.style,
    c = look.skin,
    c2 = look.second ?? sp.second
  const L = human ? look : { ...look, face: look.set.face ? look.face : (sp.face ?? 'round') },
    coat = st.dramatic && !look.set.face && coats[look.species],
    head = coat
      ? furryHead(coat, yaw, ex.o)
      : headShape(L, yaw, ex.k === 'open' || ex.k === 'square' || ex.k === 'scream' || ex.k === 'yawn' ? ex.o : 0, st.dramatic && human)
  const sk = (pts, col = c, o = {}) => pen.shape(pts, col, { role: 'skin', ...o }),
    cover = hidesHair(look.hat),
    h = cover ? {} : hairParts(human ? { ...look, species: 'human' } : look, yaw, rand)
  const hatted = look.hat && !['none', 'headphones', 'headband', 'bow', 'flower', 'halo', 'horns', 'tiara', 'space'].includes(look.hat)
  // A hat presses the hair: tall hair becomes the short version under it.
  const pressed =
    hatted &&
    [
      'quiff',
      'pompadour',
      'spiky',
      'shonen',
      'messy',
      'mohawk',
      'topknot',
      'bun',
      'twinBuns',
      'highPonytail',
      'afro',
      'curly',
      'floppy',
      'undercut'
    ].includes(look.hair.style)
      ? hairParts(
          {
            ...look,
            species: human ? 'human' : look.species,
            hair: {
              ...look.hair,
              style: look.hair.style === 'afro' || look.hair.style === 'curly' ? 'curly' : look.sex === 'female' ? 'pixie' : 'short'
            }
          },
          yaw,
          rand
        )
      : h
  const hh = st.dramatic && human && !cover && !hatted ? windHair(look.hair.style, yaw, pressed) : pressed
  if (look.hat === 'space' && human && !['bald', 'buzz', 'short'].includes(look.hair.style)) hh.back = hh.over = hh.ties = null
  if (layer !== 'behind' && (look.hat === 'space' || look.hat === 'hijab')) drawHat(pen, look, yaw, 'back')

  if (sp.robot) return layer === 'behind' ? null : robot(pen, look, ex, yaw, back)
  if (sp.mane && layer !== 'behind')
    pen.shape(scallop(ellipse(-yaw * 0.08, 0.02, 1.36, 1.38, 44), 16, 0.2, true, 0.3, rand), look.set.hair ? look.hair.color : '#a85a24', {
      role: 'hair',
      shade: 0.5
    })
  if (layer === 'behind') {
    if (human) {
      if (profile && hh.back?.length)
        pen.clip(
          [
            [-1.8, -1.7],
            [0.65, -1.7],
            [0.47, 0.4],
            [0, 1.1],
            [0, 3],
            [-1.8, 3]
          ],
          () => drawHairBack(pen, look, hh)
        )
      else drawHairBack(pen, look, hh)
    }
    return
  }
  if (coat?.ear) pointedEars(pen, coat, c, yaw, ex)
  else ears(pen, look, sp, yaw, 'back', c, c2)
  if (back) {
    sk(head)
    const col = look.hair.color
    if (human && look.hair.style !== 'bald' && !cover) {
      pen.shape(
        smooth([
          [0, -1.12],
          [0.62, -0.98],
          [1.02, -0.4],
          [1.0, 0.3],
          [0.78, 0.78],
          [0.3, 0.92],
          [-0.3, 0.92],
          [-0.78, 0.78],
          [-1.0, 0.3],
          [-1.02, -0.4],
          [-0.62, -0.98]
        ]),
        col,
        { role: 'hair' }
      )
      if (hh.back?.length)
        pen.group(
          hh.back.map(pts => ({ pts })),
          { color: col, role: 'hair' }
        )
      if (hh.flow || hh.coils) drawHairFront(pen, look, hh, yaw, hatted)
      else
        for (const q of [-0.5, -0.1, 0.35])
          pen.detail(
            smooth(
              [
                [q * 0.5, -0.9],
                [q, -0.2],
                [q * 1.1, 0.6]
              ],
              false
            ),
            col,
            0.6,
            { role: 'hair' }
          )
    }
    if (look.hat === 'hijab')
      pen.shape(
        smooth([
          [0, -1.2],
          [0.9, -0.85],
          [1.12, 0],
          [1, 0.9],
          [0, 1.5],
          [-1, 0.9],
          [-1.12, 0],
          [-0.9, -0.85]
        ]),
        look.hatColor ?? look.accent,
        { role: 'cloth' }
      )
    else if (look.hat && look.hat !== 'capBack') drawHat(pen, look, 0, 'front')
    return
  }
  if (human && !cover && !profile) humanEar(pen, look, sp, yaw, yaw > 0.12 ? 1 : yaw < -0.12 ? -1 : 0, true)
  if (coat) sk(head, c, { shade: 0 })
  else if (sp.fur) pen.shape(scallop(head, 22, 0.1, true, 0.5, rand), c, { role: 'skin' })
  else if (st.dramatic && human) {
    sk(head, c, { shade: 0 })
    planes(pen, head, look, yaw)
  } else if (!sp.skull) sk(head)
  if (sp.skull) {
    sk(
      smooth([
        [0, -1.02],
        [0.66, -0.86],
        [1, -0.3],
        [0.96, 0.22],
        [0.66, 0.5],
        [0.56, 0.98],
        [0, 1.06],
        [-0.56, 0.98],
        [-0.66, 0.5],
        [-0.96, 0.22],
        [-1, -0.3],
        [-0.66, -0.86]
      ])
    )
  }
  if (human && !cover && !profile) humanEar(pen, look, sp, yaw, yaw > 0.12 ? -1 : yaw < -0.12 ? 1 : 0, false)
  ears(pen, look, sp, yaw, 'front', c, c2)

  // Face markings
  const mx = yaw * 0.4
  if (sp.mask) {
    const m =
      sp.mask === 1
        ? [
            { pts: ellipse(-0.34 + yaw * 0.3, 0.02, 0.42, 0.42) },
            { pts: ellipse(0.34 + yaw * 0.3, 0.02, 0.42, 0.42) },
            { pts: ellipse(mx * 0.9, 0.52, 0.56, 0.42) }
          ]
        : sp.mask === 2
          ? [
              { pts: ellipse(-0.36 + yaw * 0.28, 0.12, 0.46, 0.52) },
              { pts: ellipse(0.36 + yaw * 0.28, 0.12, 0.46, 0.52) },
              { pts: ellipse(yaw * 0.28, 0.55, 0.56, 0.4) }
            ]
          : [{ pts: ellipse(-0.42 + yaw * 0.3, 0.02, 0.52, 0.54) }, { pts: ellipse(0.42 + yaw * 0.3, 0.02, 0.52, 0.54) }]
    pen.clip(head, () => pen.group(m, { color: c2, role: 'skin', line: 0, shade: 0 }))
  }
  if (sp.cheeks && !coat)
    pen.clip(head, () => {
      for (const s of [-1, 1])
        pen.blot(
          smooth([
            [s * 1.1, 0.12],
            [s * 0.55 + yaw * 0.2, 0.3],
            [mx + s * 0.06, 0.38],
            [mx, 1.3],
            [s * 1.1, 1.3]
          ]),
          c2,
          1,
          'skin'
        )
    })
  if (sp.eyePatch)
    for (const s of [-1, 1])
      pen.shape(
        smooth([
          [s * 0.22 + yaw * 0.33, -0.18],
          [s * 0.52 + yaw * 0.33, -0.28],
          [s * 0.7 + yaw * 0.33, 0.06],
          [s * 0.58 + yaw * 0.33, 0.4],
          [s * 0.3 + yaw * 0.33, 0.34]
        ]),
        sp.eyePatch,
        { role: 'hair', line: 0, shade: 0 }
      )
  if (sp.patch && look.patch !== false)
    pen.clip(head, () =>
      pen.blot(
        smooth(
          sp.patch === 1
            ? [
                [0.14 + yaw * 0.2, -0.42],
                [0.5 + yaw * 0.2, -0.6],
                [0.88 + yaw * 0.2, -0.3],
                [0.8 + yaw * 0.2, 0.26],
                [0.42 + yaw * 0.2, 0.42],
                [0.12 + yaw * 0.2, 0.2]
              ]
            : [
                [-1.1, -0.9],
                [-0.2, -1.1],
                [-0.12, -0.4],
                [-0.3, 0.25],
                [-1.1, 0.3]
              ]
        ),
        look.patch ?? (sp.patch === 1 ? dark(c, 0.35) : '#3a332f'),
        1,
        'hair'
      )
    )
  if (coat) coatPlanes(pen, look, coat, head, c2, yaw)
  if (!coat && sp.stripes && look.stripes !== false) {
    const s0 = dark(c, 0.42)
    for (const q of [-0.24, 0, 0.24])
      pen.blot(
        band(
          smooth(
            [
              [q + yaw * 0.16, -0.98],
              [q * 0.8 + yaw * 0.24, -0.62 + Math.abs(q) * 0.5]
            ],
            false
          ),
          t => 0.06 * (1 - t * 0.85),
          [1, 0]
        ).pts,
        s0,
        1,
        'hair'
      )
    for (const s of [-1, 1])
      for (const y of sp.stripes > 1 ? [-0.05, 0.18, 0.4] : [0.12, 0.32])
        pen.blot(
          band(
            [
              [s * 0.98 + yaw * 0.05, y - 0.04],
              [s * 0.7 + yaw * 0.1, y + 0.02]
            ],
            t => 0.052 * (1 - t * 0.85),
            [1, 0]
          ).pts,
          s0,
          1,
          'hair'
        )
  }
  if (sp.snout && !coat) {
    const [w, hh2, y] = sp.snout,
      wide = w * (1 - 0.06 * Math.abs(yaw))
    pen.shape(ellipse(mx, y, wide, hh2), c2, { role: 'skin', line: st.line ? 0.35 : 0, shade: 0 })
  }
  if (sp.stitches) {
    pen.stroke(
      [
        [-0.62, -0.55],
        [-0.2, -0.66]
      ],
      0.8
    )
    for (let i = 0; i < 4; i++)
      pen.stroke(
        [
          [-0.56 + i * 0.1, -0.66 - i * 0.015],
          [-0.53 + i * 0.1, -0.5 - i * 0.02]
        ],
        0.6
      )
  }
  if (look.hat === 'hijab') {
    drawHat(pen, look, yaw, 'front')
    sk(ellipse(yaw * 0.16, 0.04, 0.8, 0.92, 34))
  }
  if (human && look.facialHair !== 'none') drawBeard(pen, look, yaw, head)

  const geo = { ...(sp.geo ?? {}) }
  if (!human) {
    geo.noNose = 1
    if (sp.snout) {
      geo.mouthY = sp.snout[2] + 0.12
      geo.mouth = Math.min(1.1, sp.snout[0] * 2.3)
    }
    if (sp.nose === 'pig') {
      geo.mouthY = 0.7
      geo.mouth = 0.9
    }
  }
  if (coat) {
    geo.inkFur = true
    geo.eyeY = look.age === 'child' || look.age === 'baby' ? -0.1 : 0.006
    geo.gap = coat.feline ? 0.434 : 0.396
    geo.mouthY = 0.654
  }
  if (sp.bumps) {
    for (const s of [-1, 1]) {
      const x = s * 0.5 + yaw * 0.34
      pen.shape(ellipse(x, -0.74, 0.4, 0.4), c, { role: 'skin', shade: 0.5 })
    }
    pen.shape(
      smooth([
        [-0.86, -0.62],
        [0, -0.72],
        [0.86, -0.62],
        [0.9, -0.2],
        [-0.9, -0.2]
      ]),
      c,
      { role: 'skin', line: 0, shade: 0 }
    )
  }
  if (sp.skull) {
    for (const s of [-1, 1]) pen.blot(ellipse(s * 0.385 + yaw * 0.34, 0.08, 0.29, 0.32))
    pen.blot([
      [mx, 0.32],
      [mx + 0.09, 0.46],
      [mx - 0.09, 0.46]
    ])
    geo.noNose = 1
    geo.eye = 0.72
    geo.noBrows = 0
  }
  if (sp.beak) beak(pen, sp, ex, yaw)
  drawFace(
    pen,
    { ...L, eyes: { ...L.eyes, lashes: L.eyes.lashes ?? false } },
    sp.beak ? { ...ex, k: 'none-beak' } : ex,
    yaw,
    sp.beak ? { ...geo, beak: 1 } : geo
  )
  if (coat) muzzle(pen, look, coat, yaw)
  else if (sp.nose) nose(pen, sp.nose, mx, sp, c2)
  if (sp.whiskers && !coat)
    for (const s of [-1, 1])
      for (const q of [-0.06, 0.06])
        pen.stroke(
          [
            [mx + s * 0.34, 0.55 + q],
            [mx + s * 0.92, 0.5 + q * 3]
          ],
          0.5,
          { taper: [1, 0.1] }
        )
  if (sp.teeth && !ex.o && ['line'].includes(ex.k))
    pen.shape(round(mx - 0.085, 0.69, 0.17, 0.13, 0.03), '#ffffff', { role: 'white', shade: 0, line: 0.6 })
  if (sp.fangs && ex.s > -0.6 && ex.k !== 'grit')
    for (const s of [-1, 1])
      pen.shape(
        [
          [mx + s * 0.2 - 0.045, 0.6 - ex.s * 0.05],
          [mx + s * 0.2 + 0.045, 0.6 - ex.s * 0.05],
          [mx + s * 0.2, 0.74]
        ],
        '#ffffff',
        { role: 'white', shade: 0, line: 0.5 }
      )
  if (sp.tusks)
    for (const s of [-1, 1])
      pen.shape(
        smooth([
          [mx + s * 0.26 - 0.06, 0.66],
          [mx + s * 0.28, 0.44, 1],
          [mx + s * 0.26 + 0.06, 0.66]
        ]),
        '#fff7e0',
        { role: 'white', shade: 0, line: 0.6 }
      )

  if (look.earrings && !profile)
    for (const s of [-1, 1])
      if (s * yaw < 0.15)
        pen.shape(ellipse(s * 0.96 + yaw * 0.2, 0.46, 0.075, 0.095, 12), look.accent2, { role: 'prop', shade: 0, line: 0.6 })
  if (human) {
    if (profile) {
      if (hh.coils) drawHairFront(pen, look, { ...hh, front: hh.front.filter((_, i) => i !== 12) }, yaw, hatted)
      else
        pen.clip(
          [
            [-1.76, -1.65],
            [1.56, -1.65],
            [1.56, -0.46],
            [1.21, -0.31],
            [0.66, -0.47],
            [0.72, -0.35],
            [0.18, -0.22],
            [-0.18, 0.5],
            [-0.4, 2.8],
            [-1.76, 2.8]
          ],
          () => drawHairFront(pen, look, hh, yaw, hatted)
        )
      pen.shape(
        smooth([
          [-0.18, 0.11],
          [-0.39, -0.04],
          [-0.46, 0.15],
          [-0.26, 0.41],
          [-0.14, 0.3]
        ]),
        c,
        { role: 'skin', line: 0.56 }
      )
      pen.detail(
        smooth(
          [
            [-0.37, 0.16],
            [-0.32, 0.1],
            [-0.21, 0.19],
            [-0.28, 0.27]
          ],
          false
        ),
        c,
        0.62,
        { role: 'skin' }
      )
      if (look.earrings) pen.shape(ellipse(-0.25, 0.42, 0.065, 0.087), look.accent2, { role: 'prop', line: 0.5 })
    } else drawHairFront(pen, look, hh, yaw, hatted)
  } else if (look.set.hair && look.hair.style !== 'bald') {
    const q = hairParts({ ...look, hair: { ...look.hair, forced: 1 } }, yaw, rand)
    drawHairFront(pen, look, { ...q, over: null, ties: null }, yaw)
  }
  if (sp.tuft)
    pen.stroke(
      smooth(
        [
          [-0.02, -0.96],
          [-0.12, -1.3],
          [0.1, -1.42]
        ],
        false
      ),
      2,
      { color: dark(c, 0.1), role: 'skin', taper: [1, 0.2] }
    )
  drawGlasses(pen, look, yaw)
  if (look.hat && look.hat !== 'hijab') drawHat(pen, look, yaw, 'front')
  if (look.mask === 'hero') heroMask(pen, look, yaw)
  if (look.mask === 'medical')
    pen.shape(
      smooth([
        [mx - 0.5, 0.32],
        [mx, 0.24],
        [mx + 0.5, 0.32],
        [mx + 0.46, 0.74],
        [mx, 0.96],
        [mx - 0.46, 0.74]
      ]),
      '#bfe3ee',
      { role: 'cloth', shade: 0.4 }
    )
  if (human) drawHairOver(pen, look, hh)
}
function heroMask(pen, look, yaw) {
  // Drawn as a frame around the eyes, so the look stays readable.
  const y = 0.06,
    x = yaw * 0.34
  for (const s of [-1, 1])
    pen.stroke([...ellipse(x + s * 0.385, y, 0.27, 0.32, 26), [x + s * 0.385 + 0.3, y]], 2.8, {
      color: look.accent,
      role: 'cloth',
      taper: [1, 1]
    })
  pen.stroke(
    [
      [x - 0.12, y - 0.05],
      [x + 0.12, y - 0.05]
    ],
    3,
    { color: look.accent, role: 'cloth', taper: [1, 1] }
  )
}
function humanEar(pen, look, sp, yaw, side, behind) {
  const list = side ? [side] : behind ? [-1, 1] : []
  if (
    ['bob', 'long', 'lob', 'wavy', 'hime', 'longCurly', 'bowl', 'dreads'].includes(look.hair.style) &&
    look.hat !== 'hijab' &&
    sp.ear !== 'pointy'
  )
    return
  for (const s of list) {
    const far = behind && side,
      x = s * (far ? 0.82 : 0.95) + yaw * (behind ? 0.02 : 0.16),
      k = (look.ears === 'big' ? 1.35 : look.ears === 'small' ? 0.8 : 1) * (far ? 0.8 : 1)
    if (sp.ear === 'pointy')
      pen.shape(
        smooth([
          [x - s * 0.08, 0.3],
          [x - s * 0.05, -0.08],
          [x + s * 0.5, -0.42, 1],
          [x + s * 0.22, 0.22]
        ]),
        look.skin,
        { role: 'skin', shade: 0.4 }
      )
    else
      pen.shape(
        smooth([
          [x - s * 0.1 * k, -0.02],
          [x + s * 0.06 * k, -0.13 * k],
          [x + s * 0.17 * k, -0.02],
          [x + s * 0.14 * k, 0.16],
          [x + s * 0.03 * k, 0.33 * k],
          [x - s * 0.09 * k, 0.3]
        ]),
        look.skin,
        { role: 'skin', shade: 0.4 }
      )
    if (!behind)
      pen.detail(
        smooth(
          [
            [x + s * 0.07, 0.02],
            [x - s * 0.02, 0.04],
            [x + s * 0.02, 0.2]
          ],
          false
        ),
        look.skin,
        0.6,
        { role: 'skin' }
      )
  }
}
function ears(pen, look, sp, yaw, layer, c, c2) {
  const k = sp.ears
  if (!k) return
  const col = sp.earColor ?? c,
    inn = light(mix(c, '#f59aa4', 0.55), 0.2),
    A = (p, o, i) => {
      pen.shape(p, col, { role: sp.earColor ? 'hair' : 'skin', shade: 0.5, ...o })
      if (i) pen.shape(i, inn, { role: 'skin', shade: 0, line: 0 })
    },
    X = -yaw * 0.1
  if (layer === 'back')
    for (const s of [-1, 1]) {
      if (k === 'tri') A(tri(s * 0.6 + X, -0.55, 0.36, 0.82, s * 0.14), {}, tri(s * 0.6 + X, -0.58, 0.2, 0.56, s * 0.1))
      if (k === 'triBig') A(tri(s * 0.62 + X, -0.45, 0.42, 1.12, s * 0.2), {}, tri(s * 0.62 + X, -0.5, 0.23, 0.8, s * 0.16))
      if (k === 'round') A(ellipse(s * 0.74 + X, -0.76, 0.33, 0.32), {}, sp.earColor ? null : ellipse(s * 0.74 + X, -0.74, 0.18, 0.18))
      if (k === 'disk') A(ellipse(s * 0.92 + X, -0.72, 0.54, 0.54), {}, ellipse(s * 0.92 + X, -0.7, 0.36, 0.36))
      if (k === 'long')
        A(
          smooth([
            [s * 0.22 + X, -0.8],
            [s * 0.16 + X, -1.6],
            [s * 0.34 + X, -2.2],
            [s * 0.6 + X, -2.05],
            [s * 0.68 + X, -1.4],
            [s * 0.55 + X, -0.7]
          ]),
          {},
          smooth([
            [s * 0.36 + X, -0.95],
            [s * 0.32 + X, -1.6],
            [s * 0.42 + X, -1.98],
            [s * 0.54 + X, -1.5],
            [s * 0.48 + X, -0.95]
          ])
        )
      if (k === 'side')
        A(
          smooth([
            [s * 0.75, -0.5],
            [s * 1.35, -0.62],
            [s * 1.55, -0.32],
            [s * 1.2, -0.1],
            [s * 0.8, -0.16]
          ]),
          {},
          null
        )
      if (k === 'monkey') A(ellipse(s * 1.02 + yaw * 0.06, 0.02, 0.3, 0.32), {}, ellipse(s * 1.04 + yaw * 0.06, 0.03, 0.17, 0.19))
      if (k === 'tuft') A(tri(s * 0.74, -0.5, 0.26, 0.72, s * 0.28), {}, null)
      if (k === 'fin')
        A(
          [
            [s * 0.8, -0.35],
            [s * 1.5, -0.75],
            [s * 1.35, -0.35],
            [s * 1.55, -0.05],
            [s * 1.22, -0.02],
            [s * 0.85, 0.2]
          ],
          {},
          null
        )
    }
  if (layer === 'front')
    for (const s of [-1, 1]) {
      if (k === 'floppy')
        pen.shape(
          smooth([
            [s * 0.52, -0.88],
            [s * 1.0, -0.72],
            [s * 1.22, -0.1],
            [s * 1.14, 0.5],
            [s * 0.92, 0.58],
            [s * 0.78, 0.1],
            [s * 0.7, -0.4]
          ]).map(([a, b]) => [a + yaw * 0.04, b]),
          dark(c, 0.28),
          { role: 'hair', shade: 0.5 }
        )
      if (k === 'fold')
        pen.shape(
          smooth([
            [s * 0.34, -0.86],
            [s * 0.8, -1.18, 1],
            [s * 1.0, -0.62],
            [s * 0.78, -0.36, 1],
            [s * 0.52, -0.58]
          ]),
          dark(c, 0.1),
          { role: 'skin', shade: 0.4 }
        )
    }
  void c2
}
function nose(pen, k, x, sp, c2) {
  const y = (sp.snout?.[2] ?? 0.5) - (sp.snout?.[1] ?? 0.2) * 0.62,
    b = '#2a2030'
  if (k === 'tri' || k === 'pink') {
    const w = 0.11
    pen.shape(
      smooth([
        [x - w, y - 0.06],
        [x + w, y - 0.06],
        [x, y + 0.08]
      ]),
      k === 'pink' ? '#f58ca0' : '#e8747f',
      { role: 'mark', shade: 0, line: 0.7 }
    )
    pen.stroke(
      [
        [x, y + 0.09],
        [x, y + 0.22]
      ],
      0.7
    )
  }
  if (k === 'oval') {
    pen.shape(ellipse(x, y - 0.01, 0.16, 0.115), b, { role: 'ink', shade: 0, line: 0.3 })
    if (!pen.style.negative) pen.raw(ellipse(x - 0.05, y - 0.05, 0.045, 0.028, 10), '#ffffff', 0.8)
    pen.stroke(
      [
        [x, y + 0.11],
        [x, y + 0.22]
      ],
      0.7
    )
  }
  if (k === 'pig') {
    pen.shape(ellipse(x, 0.38, 0.28, 0.2), c2, { role: 'skin', shade: 0 })
    for (const s of [-1, 1]) pen.blot(ellipse(x + s * 0.1, 0.38, 0.042, 0.075, 12))
  }
  if (k === 'cow') for (const s of [-1, 1]) pen.blot(ellipse(x + s * 0.25, 0.52, 0.06, 0.08, 12))
  if (k === 'dots') for (const s of [-1, 1]) pen.blot(ellipse(x + s * 0.075, sp.bumps ? 0.02 : 0.34, 0.03, 0.042, 10))
}
function beak(pen, sp, ex, yaw) {
  const x = yaw * 0.42,
    y = 0.4,
    o = Math.max(0, ex.o) * 0.34,
    d = yaw < 0 ? -1 : 1,
    c = sp.beak,
    up = -ex.s * 0.06
  if (o > 0.03) {
    pen.shape(
      smooth([
        [x - 0.3, y + 0.02],
        [x + 0.3, y + 0.02],
        [x + 0.22, y + 0.12 + o],
        [x, y + 0.17 + o * 1.05],
        [x - 0.22, y + 0.12 + o]
      ]),
      dark(c, 0.25),
      { role: 'mark', shade: 0 }
    )
    pen.blot(
      smooth([
        [x - 0.2, y + 0.04],
        [x + 0.2, y + 0.04],
        [x + 0.13, y + 0.07 + o * 0.8],
        [x - 0.13, y + 0.07 + o * 0.8]
      ]),
      '#7a2231',
      1,
      'mouth'
    )
  }
  pen.shape(
    smooth([
      [x - 0.38, y + 0.06 + up, 1],
      [x - 0.16, y - 0.1],
      [x + d * 0.05, y - 0.2],
      [x + 0.16, y - 0.1],
      [x + 0.38, y + 0.06 + up, 1],
      [x + 0.12, y + 0.13],
      [x + d * 0.06, y + 0.2],
      [x - 0.12, y + 0.13]
    ]),
    c,
    { role: 'mark', shade: 0.5 }
  )
}
function robot(pen, look, ex, yaw, back) {
  const c = look.skin,
    P = (p, col, o) => pen.shape(p, col, { role: 'prop', ...o }),
    x = yaw * 0.12
  pen.stroke(
    [
      [0, -0.95],
      [0, -1.38]
    ],
    1.5,
    { taper: [1, 1] }
  )
  P(ellipse(0, -1.46, 0.13, 0.13), ex.bi < -0.2 ? '#ff4d4d' : look.accent, { shade: 0 })
  for (const s of [-1, 1]) P(round(s * 1.0 - 0.14, -0.22, 0.28, 0.5, 0.08), dark(c, 0.2))
  P(round(-0.98, -0.95, 1.96, 1.9, 0.3), c)
  if (back) {
    for (const q of [-0.3, 0, 0.3])
      pen.stroke(
        [
          [-0.5, q],
          [0.5, q]
        ],
        0.8
      )
    return
  }
  P(round(-0.8 + x, -0.68, 1.6, 1.42, 0.24), look.second ?? '#e8eef4', { shade: 0, line: 0.7 })
  for (const s of [-1, 1]) for (const y of [-0.8, 0.8]) pen.blot(ellipse(s * 0.82, y, 0.045, 0.045, 8))
  drawFace(pen, { ...look, robot: 1, marks: [] }, { ...ex, crease: 0 }, yaw * 0.6, { noNose: 1, eyeY: -0.1, mouthY: 0.38 })
  drawHat(pen, look, yaw, 'front')
}
