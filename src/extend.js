// Your own styles and poses, with a name that every story can use.
import { STYLES, getStyle } from './styles.js'
import { POSES } from './poses.js'
import { VOCABULARY } from './names.js'
import { StyleSpec, Pose, clean } from './spec.js'
import { TirinhaError } from './errors.js'

const own = new Set()
function add(kind, name, rule, value, save) {
  if (typeof name !== 'string' || !/^[a-z][\w-]*$/i.test(name))
    throw new TirinhaError(`The name of a ${kind} is a word, such as "my${kind[0].toUpperCase()}${kind.slice(1)}"`)
  if (VOCABULARY[kind].includes(name) && !own.has(kind + name))
    throw new TirinhaError(`"${name}" is already a ${kind} of tirinha. Choose another name`)
  const problems = [],
    safe = clean(rule, value, '', problems)
  if (problems.length) throw new TirinhaError(`The ${kind} "${name}" has mistakes`, problems)
  save(safe)
  if (!own.has(kind + name)) VOCABULARY[kind].push(name)
  own.add(kind + name)
}

/** defineStyle("mine", { base: "pop", line: 2, paper: "#ffffff" }) */
export const defineStyle = (name, spec) =>
  add('style', name, StyleSpec, spec, s => {
    STYLES[name] = getStyle(s)
  })
/** definePose("tada", { name: "openArms", lean: -8, legR: [30, 0] }) */
export const definePose = (name, spec) =>
  add('pose', name, Pose, spec, s => {
    const { name: from = 'standing', ...more } = s
    POSES[name] = { ...POSES[from], ...more }
  })
