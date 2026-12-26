// Every color that has a name.
import { hex } from './geom.js'

export const SKINS = {
  porcelain: '#fde4d3',
  light: '#f9d2b4',
  warm: '#f0bd94',
  golden: '#e3a66f',
  tan: '#cd8d5a',
  brown: '#a86b42',
  dark: '#7d4b2e',
  deep: '#573322'
}
export const HAIR_COLORS = {
  black: '#231f2b',
  darkBrown: '#3f2a22',
  brown: '#6b4229',
  lightBrown: '#96643c',
  blond: '#edc462',
  platinum: '#f5e9c8',
  red: '#b8432a',
  ginger: '#dd7431',
  gray: '#9a9ea8',
  white: '#eceff3',
  blue: '#3f7fd6',
  pink: '#f27bab',
  purple: '#8c5cc9',
  green: '#3fa66b',
  teal: '#2aa8a8'
}
export const EYE_COLORS = {
  brown: '#6e3f20',
  darkBrown: '#3f2616',
  hazel: '#94702f',
  green: '#4a9455',
  blue: '#3d86c9',
  gray: '#7b8a99',
  amber: '#cf8b26',
  violet: '#8457c4',
  red: '#cf3535',
  black: '#26202c',
  pink: '#e2619a'
}
export const LIP_COLORS = { natural: '#c9605f', red: '#cf2f3d', pink: '#ea7090', dark: '#7b2a3f', none: '' }
export const COLORS = {
  red: '#d9443c',
  orange: '#ee8a34',
  yellow: '#f6c83c',
  green: '#4aa564',
  teal: '#2f9c95',
  blue: '#3f7fcb',
  navy: '#2c3e6b',
  purple: '#7d57b3',
  pink: '#ee7fa8',
  brown: '#8a5a3a',
  beige: '#e3cda8',
  white: '#fbfaf6',
  gray: '#8d95a1',
  black: '#2a2833',
  lime: '#a5cf4c',
  cream: '#f8ecd0',
  burgundy: '#8e2f42',
  sky: '#86c5ec',
  mint: '#9adbc0',
  gold: '#e6b02e',
  lavender: '#b9a3e3',
  olive: '#7f8544',
  coral: '#f5796a',
  khaki: '#bfa877',
  silver: '#c3ccd6'
}

const isHex = c => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)
/** A name or #rrggbb to #rrggbb. */
export const color = (c, table = COLORS, fallback) =>
  c === undefined || c === null || c === false
    ? fallback
    : isHex(c)
      ? '#' +
        hex(c)
          .map(v => v.toString(16).padStart(2, '0'))
          .join('')
      : (table[c] ?? COLORS[c] ?? HAIR_COLORS[c] ?? SKINS[c] ?? fallback)
