// Every name a story can use, in one place.
import { STYLES } from './styles.js'
import { EXPRESSIONS } from './expressions.js'
import { POSES } from './poses.js'
import { SCENE_NAMES, TIMES } from './scenes.js'
import { SPECIES_NAMES } from './head.js'
import { HAIR, BEARDS, GLASSES, HATS } from './hair.js'
import { TOPS, BOTTOMS, PATTERNS } from './clothes.js'
import { PRESETS } from './character.js'
import { SKINS, HAIR_COLORS, EYE_COLORS, LIP_COLORS, COLORS } from './colors.js'
import { HELD, OBJECTS } from './props.js'
import { EFFECTS, SYMBOLS } from './effects.js'
import { FACE_SHAPES, EYE_FORMS } from './face.js'
import { BUILD_NAMES, AGE_NAMES } from './body.js'
import { HAND_NAMES } from './hands.js'
import { BALLOONS } from './letters.js'
import { FORMATS, SHOTS, BORDERS, MOODS } from './layout.js'

/** Every name a story can use, by kind: `VOCABULARY.pose`, `VOCABULARY.hairStyle`... */
export const VOCABULARY = {
  style: Object.keys(STYLES),
  format: Object.keys(FORMATS),
  scene: SCENE_NAMES,
  time: TIMES,
  shot: SHOTS,
  size: ['small', 'normal', 'large', 'wide'],
  backdrop: Object.keys(MOODS),
  border: BORDERS,
  effect: EFFECTS,
  symbol: SYMBOLS,
  object: [...OBJECTS, ...Object.keys(HELD).filter(k => !OBJECTS.includes(k))],
  expression: Object.keys(EXPRESSIONS),
  pose: Object.keys(POSES),
  hand: HAND_NAMES,
  holding: Object.keys(HELD),
  balloon: BALLOONS,
  facing: ['left', 'right', 'front', 'back'],
  preset: Object.keys(PRESETS),
  species: SPECIES_NAMES,
  sex: ['female', 'male', 'neutral'],
  age: AGE_NAMES,
  build: BUILD_NAMES,
  height: ['short', 'average', 'tall'],
  face: FACE_SHAPES,
  ears: ['small', 'normal', 'big'],
  skin: Object.keys(SKINS),
  hairStyle: HAIR,
  hairColor: Object.keys(HAIR_COLORS),
  eyeColor: Object.keys(EYE_COLORS),
  eyeShape: EYE_FORMS,
  eyeSpacing: ['close', 'normal', 'wide'],
  brows: ['none', 'thin', 'normal', 'thick', 'bushy'],
  nose: ['small', 'round', 'pointed', 'long', 'hooked', 'wide', 'broad'],
  lips: ['normal', 'full'],
  lipColor: Object.keys(LIP_COLORS),
  facialHair: BEARDS,
  glasses: GLASSES,
  hat: HATS,
  mask: ['none', 'hero', 'medical'],
  marks: ['freckles', 'mole', 'scar', 'rosy'],
  top: Object.keys(TOPS),
  bottom: Object.keys(BOTTOMS),
  shoes: ['sneakers', 'shoes', 'boots', 'heels', 'sandals', 'barefoot'],
  pattern: PATTERNS,
  emblem: ['star', 'heart', 'bolt', 'circle', 'smile', 'skull'],
  color: Object.keys(COLORS)
}
