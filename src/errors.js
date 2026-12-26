import { VOCABULARY } from './names.js'

/** A story or an option that cannot be drawn. `problems` has the list, with the path of each one. */
export class TirinhaError extends Error {
  constructor(message, problems = []) {
    super([message + (problems.length ? ':' : '.'), ...problems.map(p => `  ${p.path ? p.path + ': ' : ''}${p.message}`)].join('\n'))
    this.name = 'TirinhaError'
    this.problems = problems
  }
}

/** Options come from code, not from a story, so a wrong name is a mistake to show at once. */
export function option(kind, value, list = VOCABULARY[kind]) {
  if (typeof value === 'string' && !list.includes(value))
    throw new TirinhaError(`"${value}" is not a known ${kind}. Use one of: ${list.join(', ')}`)
  return value
}
