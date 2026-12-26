// tirinha: write a comic as JSON, get a drawn page.
import { compose } from './compose.js'
import { scene } from './scene.js'
import { portrait } from './portrait.js'
import { toSVG } from './svg.js'

export { compose, portrait, scene, toSVG }
/** A background alone, using the same scenery as story panels. */
export const renderScene = (name, options) => toSVG(scene(name, options))
export { layer } from './layer.js'
export { toDataURI } from './svg.js'
export { validate, validateCharacter, review } from './check.js'
export { defineStyle, definePose } from './extend.js'
export { VOCABULARY } from './names.js'
export { TirinhaError } from './errors.js'

/** A story as one SVG page. Options: style, format, fonts, strict. */
export const render = (story, options = {}) => toSVG(compose(story, options), options)
/** One character as SVG. Options: style, time, yaw, face, pose, facing, holding, crop, size, background, fonts, strict. */
export const renderPortrait = (character, options = {}) => toSVG(portrait(character, options), options)

const FONTS = [
  'Bangers-Regular',
  'Chewy-Regular',
  'ComicNeue-Bold',
  'ComicNeue-BoldItalic',
  'GloriaHallelujah',
  'PatrickHand-Regular',
  'Rye-Regular',
  'SpecialElite-Regular'
]
/** The `fonts` option for a web page: the address of the folder where you put the files of tirinha/fonts. */
export const fontURLs = folder => Object.fromEntries(FONTS.map(f => [f, `${String(folder).replace(/\/$/, '')}/${f}.ttf`]))
