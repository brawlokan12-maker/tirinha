// An art style is more than a color filter: it changes proportions, eyes, line, shading, balloons and letters.
import { mix, lum, shift, hsl } from './geom.js'
import { color } from './colors.js'
const base = {
  paper: '#ffffff',
  ink: '#1d1a26',
  line: 3,
  contrast: 0.45,
  wobble: 0,
  passes: 1,
  fill: 'flat',
  shade: { kind: 'cel', amount: 1 },
  color: c => c,
  eyes: 'oval',
  nose: 'round',
  head: 1,
  limb: 1,
  glove: false,
  noodle: false,
  bgFade: 0.22,
  bgLine: 0.55,
  blush: true,
  features: 1,
  font: {
    body: 'ComicNeue-Bold',
    loud: 'Bangers-Regular',
    sfx: 'Bangers-Regular',
    caption: 'ComicNeue-Bold',
    title: 'Bangers-Regular',
    caps: false
  },
  balloon: { fill: '#ffffff', ink: null, line: 1, shape: 'round' },
  caption: { fill: '#ffe9a8', ink: null, text: null },
  frame: { line: 1.35, wobble: 0, radius: 0 },
  gutter: 1,
  sfx: ['#ffd23f', '#ff5a4e', '#4fc3f7'],
  accent: '#ef4136',
  lines: 'color'
}
const style = o => ({
  ...base,
  ...o,
  font: { ...base.font, ...o.font },
  balloon: { ...base.balloon, ...o.balloon },
  caption: { ...base.caption, ...o.caption },
  frame: { ...base.frame, ...o.frame },
  shade: o.shade === null ? null : { ...base.shade, ...o.shade }
})
const gray = c => {
  const v = Math.round(lum(c) * 255)
    .toString(16)
    .padStart(2, '0')
  return '#' + v + v + v
}
const POP = [
  '#e8352e',
  '#ffd21f',
  '#1f6fd0',
  '#ffffff',
  '#161218',
  '#f7b58f',
  '#7cc7f2',
  '#f58ab0',
  '#3aa655',
  '#8a4b2a',
  '#f79a2e',
  '#c98a5e',
  '#7a4a30'
]
const near = (c, list) => {
  const f = x => {
      const [h, s, l] = hsl(x)
      return [Math.cos((h * Math.PI) / 180) * s, Math.sin((h * Math.PI) / 180) * s, l * 1.6]
    },
    a = f(c)
  return list.reduce(
    (m, p) => {
      const b = f(p),
        d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      return d < m[0] ? [d, p] : m
    },
    [9, c]
  )[1]
}

export const STYLES = {
  classic: style({
    about: 'Cinematic color, angular brushwork and split light',
    dramatic: true,
    line: 2.35,
    contrast: 0.85,
    ink: '#19142c',
    head: 1.04,
    limb: 1.07,
    shade: { amount: 1.65 },
    paper: '#fff9eb',
    frame: { line: 1.9 },
    balloon: { fill: '#fffdf4' },
    font: { caps: true }
  }),
  clearline: style({
    about: 'European clear line: one even line, flat color, no shadows, dot eyes, rich backgrounds',
    line: 2.5,
    contrast: 0,
    shade: null,
    eyes: 'dot',
    head: 0.86,
    bgFade: 0.06,
    bgLine: 0.85,
    color: c => shift(c, 0.82, 1.03),
    ink: '#23202a',
    font: { loud: 'ComicNeue-Bold' },
    balloon: { shape: 'box' },
    caption: { fill: '#fdf3cf' },
    frame: { line: 1 }
  }),
  manga: style({
    dramatic: true,
    about: 'Black and white manga: screentones, big eyes, focus lines',
    line: 2.5,
    contrast: 0.75,
    fill: 'tone',
    shade: { kind: 'dots', amount: 0.9 },
    eyes: 'manga',
    nose: 'small',
    head: 1.02,
    ink: '#0f0f14',
    lines: 'ink',
    color: gray,
    bgFade: 0.3,
    sfx: ['#ffffff', '#ffffff', '#ffffff'],
    accent: '#0f0f14',
    caption: { fill: '#ffffff' },
    balloon: { shape: 'tall' },
    frame: { line: 1.5 }
  }),
  pop: style({
    about: 'Sixties pop art: thick ink, few colors, halftone dots',
    line: 4,
    contrast: 0.65,
    paper: '#fff6df',
    shade: { kind: 'dots', amount: 1.15 },
    color: c => near(c, POP),
    bgFade: 0.1,
    halftone: true,
    eyes: 'oval',
    font: { caps: true },
    balloon: { fill: '#fffdf5' },
    caption: { fill: '#ffd21f' },
    frame: { line: 1.7 }
  }),
  noir: style({
    about: 'Crime noir: hard black shadows on white, one red accent',
    line: 2.6,
    contrast: 0.9,
    ink: '#08080b',
    shade: { kind: 'solid', amount: 2.1 },
    eyes: 'oval',
    head: 0.9,
    rim: true,
    bgFade: 0,
    lines: 'ink',
    blush: false,
    dark: true,
    fill: 'cut',
    color: (c, role) => {
      const [h, s, l] = hsl(c)
      if (role === 'skin' || role === 'white') return '#ffffff'
      if ((h < 14 || h > 340) && s > 0.45 && l > 0.2 && l < 0.72) return '#d3202a'
      return lum(c) > (role === 'bg' ? 0.93 : 0.56) ? '#ffffff' : '#08080b'
    },
    font: { caption: 'SpecialElite-Regular', caps: false },
    caption: { fill: '#08080b', text: '#ffffff', ink: '#ffffff' },
    sfx: ['#d3202a', '#ffffff', '#d3202a'],
    accent: '#d3202a',
    frame: { line: 1.5 }
  }),
  storybook: style({
    about: 'Picture book watercolor: soft washes, colored pencil line, paper',
    line: 1.7,
    contrast: 0.5,
    wobble: 0.5,
    paper: '#fbf6ea',
    ink: '#5d4a4a',
    fill: 'wash',
    shade: { kind: 'cel', amount: 0.8 },
    color: c => mix(shift(c, 0.8, 1.06), '#fff3df', 0.14),
    eyes: 'dot',
    bgFade: 0.22,
    bgLine: 0,
    lines: 'color',
    font: {
      body: 'PatrickHand-Regular',
      loud: 'PatrickHand-Regular',
      sfx: 'Chewy-Regular',
      caption: 'PatrickHand-Regular',
      title: 'Chewy-Regular'
    },
    balloon: { fill: '#fffdf6', line: 0.8 },
    caption: { fill: '#fffdf6' },
    frame: { line: 0.01, wobble: 3 }
  }),
  flat: style({
    about: 'Modern flat illustration: no outlines, clean shapes',
    line: 0,
    contrast: 0,
    ink: '#2c2540',
    shade: { kind: 'cel', amount: 0.8 },
    eyes: 'dot',
    head: 0.9,
    limb: 0.92,
    bgFade: 0.26,
    color: c => shift(c, 1, 1.02),
    lines: 'color',
    separate: true,
    font: { loud: 'Chewy-Regular', sfx: 'Chewy-Regular', title: 'Chewy-Regular' },
    balloon: { line: 0 },
    caption: { fill: '#2c2540', text: '#ffffff' },
    frame: { line: 0.01, radius: 18 }
  }),
  sketch: style({
    about: 'Sketchbook: loose pencil lines and hatching',
    line: 1.5,
    contrast: 0.3,
    wobble: 1.3,
    passes: 2,
    paper: '#f8f4e9',
    ink: '#3a3a44',
    fill: 'pencil',
    shade: { kind: 'hatch', amount: 1.2 },
    eyes: 'dot',
    bgFade: 0.35,
    lines: 'ink',
    font: {
      body: 'GloriaHallelujah',
      loud: 'GloriaHallelujah',
      sfx: 'GloriaHallelujah',
      caption: 'GloriaHallelujah',
      title: 'GloriaHallelujah',
      size: 0.86
    },
    balloon: { fill: '#fdfbf4' },
    caption: { fill: '#f8f4e9' },
    frame: { line: 1.1, wobble: 2 }
  }),
  rubberhose: style({
    about: 'Thirties cartoon: noodle arms, pie eyes, white gloves, old film',
    line: 4,
    contrast: 0.35,
    paper: '#efe6d2',
    ink: '#1a1512',
    shade: null,
    eyes: 'pie',
    nose: 'button',
    noodle: true,
    glove: true,
    limb: 0.58,
    head: 1.14,
    bgFade: 0.3,
    lines: 'ink',
    color: (c, role) => {
      const g = lum(c)
      return role === 'skin' ? mix('#efe6d2', '#6b5a48', (1 - g) * 0.8) : mix('#2a221c', '#f3ead6', Math.min(1, g * 1.08))
    },
    font: { body: 'ComicNeue-Bold', loud: 'Chewy-Regular', sfx: 'Chewy-Regular', title: 'Rye-Regular', caption: 'ComicNeue-Bold' },
    balloon: { fill: '#f6efdf' },
    caption: { fill: '#1a1512', text: '#f3ead6' },
    sfx: ['#f6efdf', '#f6efdf', '#f6efdf'],
    accent: '#1a1512',
    frame: { line: 1.5, radius: 26 }
  }),
  chibi: style({
    about: 'Cute and tiny: huge heads, pastel colors, soft brown line',
    line: 3,
    contrast: 0.3,
    ink: '#5b3a4e',
    color: c => mix(shift(c, 0.95, 1.08), '#ffe3ef', 0.2),
    shade: { kind: 'cel', amount: 0.6 },
    eyes: 'manga',
    nose: 'small',
    head: 1.62,
    limb: 0.95,
    squat: 0.62,
    bgFade: 0.4,
    bgLine: 0.35,
    font: { loud: 'Chewy-Regular', sfx: 'Chewy-Regular', title: 'Chewy-Regular' },
    caption: { fill: '#fff0f6' },
    frame: { line: 1, radius: 22 },
    sfx: ['#ffd166', '#ff7aa8', '#7fd1ff']
  }),
  cordel: style({
    about: 'Woodcut from the Brazilian cordel booklets: carved black shapes on colored paper',
    line: 3.6,
    contrast: 0.7,
    wobble: 1.6,
    paper: '#f3e3c0',
    ink: '#17110d',
    fill: 'carve',
    shade: null,
    eyes: 'almond',
    nose: 'long',
    head: 0.98,
    rim: true,
    bgFade: 0,
    bgLine: 0.8,
    lines: 'ink',
    blush: false,
    color: (c, role) => {
      if (role === 'skin' || role === 'white') return '#f3e3c0'
      const [h, s, l] = hsl(c)
      if (role === 'bg')
        return lum(c) < 0.42
          ? '#17110d'
          : s > 0.3 && l < 0.8
            ? h > 70 && h < 170
              ? '#8fa35b'
              : h >= 170 && h < 260
                ? '#6fa3a0'
                : '#dd9440'
            : '#f3e3c0'
      return lum(c) < 0.5 ? '#17110d' : s > 0.45 ? (h < 25 || h > 330 ? '#c23b22' : h < 70 ? '#dd9440' : '#6fa3a0') : '#f3e3c0'
    },
    font: { body: 'ComicNeue-Bold', loud: 'Rye-Regular', sfx: 'Rye-Regular', title: 'Rye-Regular', caption: 'SpecialElite-Regular' },
    balloon: { fill: '#f8edd3', shape: 'box' },
    caption: { fill: '#17110d', text: '#f3e3c0' },
    sfx: ['#c23b22', '#f3e3c0', '#dd9440'],
    accent: '#c23b22',
    frame: { line: 2.2, wobble: 2 }
  }),
  chalk: style({
    about: 'Chalkboard: light lines on a dark board',
    line: 2,
    contrast: 0.2,
    wobble: 1.2,
    passes: 2,
    paper: '#24382f',
    ink: '#f2efe2',
    fill: 'pencil',
    shade: null,
    eyes: 'dot',
    bgFade: 0.5,
    lines: 'ink',
    negative: true,
    blush: true,
    color: c => shift(c, 1, 1.12),
    font: {
      body: 'GloriaHallelujah',
      loud: 'GloriaHallelujah',
      sfx: 'GloriaHallelujah',
      caption: 'GloriaHallelujah',
      title: 'GloriaHallelujah',
      size: 0.86
    },
    balloon: { fill: '#24382f' },
    caption: { fill: '#24382f', text: '#f2efe2' },
    frame: { line: 1.1, wobble: 2 },
    sfx: ['#ffe08a', '#24382f', '#ffb3a7']
  })
}

/** A style from its name, or a style with small changes: { base: "pop", line: 2, paper: "#ffffff" }. */
export function getStyle(value) {
  if (typeof value !== 'object' || !value) return STYLES[value] ?? STYLES.classic
  const { base: from, shade, ink, paper, ...more } = value,
    start = STYLES[from] ?? STYLES.classic
  return {
    ...start,
    ...more,
    ink: color(ink) ?? start.ink,
    paper: color(paper) ?? start.paper,
    shade: shade === false ? null : shade === true ? (start.shade ?? base.shade) : start.shade
  }
}

// Apply the same ambient tint and edge light to portraits and actors in exterior panels.
const outdoorLight = {
  sunset: ['#ff8040', 0.17, '#ffcf78'],
  night: ['#242368', 0.51, '#7fe3ff'],
  storm: ['#233553', 0.34, '#adc4ff'],
  morning: ['#ffbe85', 0.11, '#fff3c0']
}
export function litStyle(st, time, indoor = false) {
  const light = outdoorLight[time]
  if (!st.dramatic || st.fill !== 'flat' || !light) return st
  const [ambient, amount, edgeLight] = indoor && time === 'night' ? ['#40245a', 0.23, '#ffd477'] : light
  return { ...st, edgeLight, color: (c, role) => mix(st.color(c, role), ambient, amount * (role === 'white' ? 0.32 : 1)) }
}
