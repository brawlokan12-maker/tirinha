// An expression is a set of muscles, not a drawing. That is why any two can be mixed and any one can be made stronger.
//  bi, bo   brow height, inner and outer end (+ up)     ba  brow arch       bl  only the left brow (+ up)
//  eo       eye open (1 normal, 0 closed)               el  lower lid up     es  upper lid slant (+ angry, - sad)
//  ps       pupil size        px, py  where it looks
//  s        mouth curve (+ smile)   o  mouth open   w  mouth width   mx  mouth to one side   my  mouth height
//  k        mouth kind        t  teeth: 0 none, 1 top, 2 both closed      g  tongue
//  eye      special eyes      blush, tears (1 well, 2 drip, 3 stream), sweat, bags, crease (nose), fx (symbols around the head)
//  body     a pose that fits, used when the story gives none
export const NEUTRAL = {
  bi: 0,
  bo: 0,
  ba: 0.5,
  bl: 0,
  eo: 1,
  el: 0,
  es: 0,
  ps: 1,
  px: 0,
  py: 0,
  s: 0.12,
  o: 0,
  w: 1,
  mx: 0,
  my: 0,
  k: 'line',
  t: 0,
  g: 0,
  eye: '',
  blush: 0,
  tears: 0,
  sweat: 0,
  bags: 0,
  crease: 0,
  fx: '',
  body: 'standing'
}
const E = o => o
// prettier-ignore
export const EXPRESSIONS = {
  // Joy
  neutral: E({}),
  content: E({ s: 0.55, el: 0.15, bo: 0.05, body: 'standing' }),
  happy: E({ s: 0.95, o: 0.42, w: 1.05, t: 1, g: 1, k: 'open', el: 0.22, bi: 0.14, bo: 0.12, body: 'openArms' }),
  joyful: E({ s: 1, o: 0.78, w: 1.12, t: 1, g: 1, k: 'open', eye: 'happy', bi: 0.3, bo: 0.24, blush: 0.5, body: 'cheer' }),
  laughing: E({ s: 1, o: 1.05, w: 1.18, t: 1, g: 1, k: 'open', eye: 'happy', bi: 0.24, bo: 0.1, tears: 1, my: -0.02, body: 'laugh' }),
  grin: E({ s: 0.95, o: 0.3, w: 1.2, t: 2, k: 'grit', el: 0.32, bi: 0.05, bo: 0.12, body: 'handsOnHips' }),
  excited: E({ s: 1, o: 0.85, w: 1.05, t: 1, g: 1, k: 'open', eo: 1.22, ps: 1.12, bi: 0.38, bo: 0.3, eye: 'sparkle', body: 'jump' }),
  proud: E({ s: 0.75, eo: 0.42, bi: 0.16, bo: 0.16, w: 0.95, blush: 0.2, body: 'handsOnHips' }),
  relieved: E({ s: 0.5, o: 0.18, k: 'open', w: 0.6, eye: 'closed', bi: 0.3, bo: -0.1, sweat: 1, body: 'relax' }),
  grateful: E({ s: 0.8, eye: 'happy', bi: 0.3, bo: 0, blush: 0.5, body: 'prayer' }),
  hopeful: E({ s: 0.5, o: 0.12, k: 'open', w: 0.7, eo: 1.18, py: -0.35, bi: 0.42, bo: 0.06, eye: 'sparkle', body: 'prayer' }),
  playful: E({ s: 0.95, k: 'tongue', w: 0.95, eye: 'wink', bi: 0.12, bo: 0.2, body: 'peace' }),
  amused: E({ s: 0.7, mx: 0.16, el: 0.3, eo: 0.8, bl: 0.2, body: 'handOnChin' }),
  dreamy: E({ s: 0.5, eo: 0.62, py: -0.5, px: 0.3, bi: 0.3, bo: 0, blush: 0.6, body: 'handOnCheek' }),
  serene: E({ s: 0.45, eye: 'closed', bi: 0.1, bo: 0.02, body: 'meditate' }),
  triumphant: E({ s: 1, o: 0.8, w: 1.15, t: 1, g: 1, k: 'open', bi: -0.12, bo: 0.3, es: 0.2, body: 'fistUp' }),
  // Love
  inLove: E({ s: 0.9, o: 0.4, w: 0.95, k: 'open', g: 1, eye: 'heart', bi: 0.35, bo: 0.15, blush: 1, fx: 'hearts', body: 'handsOnHeart' }),
  flirty: E({ s: 0.6, mx: 0.2, eo: 0.55, eye: 'wink', bl: 0.22, blush: 0.4, body: 'handOnHip' }),
  kiss: E({ k: 'kiss', eye: 'closed', bi: 0.2, blush: 0.8, fx: 'heart', body: 'lean' }),
  shy: E({ s: 0.35, w: 0.5, px: -0.6, py: 0.35, bi: 0.3, bo: -0.05, blush: 1, eo: 0.85, body: 'shy' }),
  touched: E({ s: 0.4, k: 'wobble', w: 0.8, eo: 1.1, ps: 1.2, tears: 1, bi: 0.5, bo: -0.1, blush: 0.4, body: 'handsOnHeart' }),
  // Sadness
  sad: E({ s: -0.55, w: 0.8, bi: 0.42, bo: -0.16, es: -0.45, eo: 0.8, py: 0.4, body: 'slump' }),
  disappointed: E({ s: -0.4, w: 0.75, bi: 0.22, bo: -0.06, eo: 0.55, py: 0.45, px: -0.2, body: 'slump' }),
  crying: E({ s: -0.8, o: 0.5, w: 0.95, k: 'open', eye: 'squeeze', bi: 0.5, bo: -0.2, tears: 2, body: 'slump' }),
  sobbing: E({ s: -0.95, o: 1, w: 1.15, k: 'open', t: 1, g: 1, eye: 'squeeze', bi: 0.5, bo: -0.24, tears: 3, body: 'despair' }),
  heartbroken: E({ s: -0.75, k: 'wobble', w: 0.85, bi: 0.52, bo: -0.2, tears: 2, es: -0.5, fx: 'brokenHeart', body: 'handsOnHeart' }),
  lonely: E({ s: -0.3, w: 0.6, bi: 0.32, bo: -0.08, es: -0.3, eo: 0.72, px: 0.5, py: 0.3, body: 'sitFloor' }),
  pleading: E({ s: -0.25, w: 0.45, k: 'wobble', eo: 1.3, ps: 1.45, py: -0.12, bi: 0.52, bo: -0.04, tears: 1, eye: 'sparkle', body: 'prayer' }),
  guilty: E({ s: -0.25, w: 0.85, k: 'wobble', px: 0.7, py: 0.1, bi: 0.4, bo: -0.06, sweat: 1, body: 'handBehindHead' }),
  regret: E({ s: -0.4, k: 'grit', o: 0.12, t: 2, w: 0.7, eye: 'squeeze', bi: 0.3, bo: -0.1, body: 'facepalm' }),
  // Anger
  annoyed: E({ s: -0.3, w: 0.75, mx: 0.1, eo: 0.55, bi: -0.2, bo: 0.02, es: 0.15, body: 'armsCrossed' }),
  angry: E({ s: -0.7, w: 0.9, bi: -0.42, bo: 0.16, es: 0.55, eo: 0.85, ps: 0.8, crease: 1, body: 'fists' }),
  furious: E({ s: -0.65, o: 0.95, w: 1.2, k: 'square', t: 1, g: 1, bi: -0.55, bo: 0.32, es: 0.75, eo: 1.05, ps: 0.5, crease: 1, fx: 'vein', body: 'rage' }),
  grumpy: E({ s: -0.95, w: 0.72, bi: -0.3, bo: -0.06, eo: 0.6, es: 0.2, crease: 0.6, body: 'armsCrossed' }),
  frustrated: E({ k: 'grit', o: 0.26, t: 2, w: 1, s: -0.4, bi: -0.38, bo: 0.1, eye: 'squeeze', crease: 1, fx: 'scribble', body: 'headInHands' }),
  jealous: E({ s: -0.45, w: 0.65, mx: -0.2, px: 0.85, eo: 0.6, bi: -0.3, bo: 0.1, es: 0.3, body: 'armsCrossed' }),
  determined: E({ s: -0.12, w: 0.8, bi: -0.36, bo: 0.22, es: 0.42, eo: 0.9, body: 'fistUp' }),
  evil: E({ s: 0.95, w: 1.2, o: 0.3, k: 'grit', t: 2, bi: -0.5, bo: 0.42, es: 0.6, eo: 0.75, ps: 0.6, body: 'scheming' }),
  smug: E({ s: 0.55, mx: 0.25, w: 0.85, eo: 0.45, bl: 0.25, bi: -0.02, bo: 0.14, px: 0.3, body: 'armsCrossed' }),
  contempt: E({ s: 0.1, mx: 0.28, w: 0.62, eo: 0.42, bl: 0.22, bi: -0.14, px: 0.6, py: 0.2, body: 'armsCrossed' }),
  // Fear
  worried: E({ s: -0.35, w: 0.7, k: 'wobble', bi: 0.42, bo: -0.08, eo: 1.08, ps: 0.85, sweat: 1, body: 'handsTogether' }),
  nervous: E({ s: 0.1, o: 0.22, w: 1.1, k: 'wavyGrit', t: 2, bi: 0.38, bo: 0, eo: 1.12, ps: 0.62, sweat: 2, body: 'handBehindHead' }),
  scared: E({ s: -0.45, o: 0.5, w: 0.85, k: 'open', bi: 0.52, bo: 0.1, eo: 1.38, ps: 0.42, sweat: 1, fx: 'shiver', body: 'recoil' }),
  terrified: E({ s: -0.55, o: 1.15, w: 1, k: 'scream', bi: 0.62, bo: 0.2, eo: 1.55, ps: 0.26, sweat: 2, fx: 'gloom', body: 'scream' }),
  panicked: E({ s: -0.2, o: 0.75, w: 1.2, k: 'square', t: 1, g: 1, bi: 0.5, bo: 0.3, eo: 1.45, ps: 0.34, sweat: 2, fx: 'shiver', body: 'panic' }),
  embarrassed: E({ s: 0.2, k: 'wobble', w: 0.8, bi: 0.38, bo: -0.05, px: 0.7, py: 0.25, blush: 1.2, sweat: 1, body: 'handBehindHead' }),
  // Surprise
  surprised: E({ s: 0, o: 0.55, w: 0.5, k: 'o', bi: 0.52, bo: 0.46, eo: 1.38, ps: 0.8, body: 'surprised' }),
  shocked: E({ s: -0.1, o: 1.05, w: 0.78, k: 'o', bi: 0.7, bo: 0.6, eo: 1.6, ps: 0.36, fx: 'burst', body: 'handsOnFace' }),
  amazed: E({ s: 0.7, o: 0.8, w: 0.85, k: 'open', g: 1, bi: 0.58, bo: 0.5, eo: 1.4, ps: 1.1, eye: 'star', body: 'openArms' }),
  speechless: E({ k: 'line', s: 0, w: 0.45, eo: 1.25, ps: 0.4, bi: 0.3, bo: 0.3, fx: 'dots', body: 'standing' }),
  dumbfounded: E({ k: 'open', s: -0.1, o: 0.6, w: 0.9, eye: 'blank', eo: 1.3, bi: 0.4, bo: 0.3, sweat: 1, fx: 'gloom', body: 'slump' }),
  // Disgust
  disgusted: E({ s: -0.7, o: 0.35, w: 0.9, k: 'open', g: 2, bi: -0.3, bo: 0.02, el: 0.4, eo: 0.7, es: 0.1, crease: 1, body: 'stop' }),
  sick: E({ k: 'wavy', s: -0.3, w: 0.9, eo: 0.5, bi: 0.32, bo: -0.1, bags: 1, sweat: 1, fx: 'swirl', body: 'holdStomach' }),
  sour: E({ k: 'pucker', eye: 'squeeze', bi: -0.3, bo: 0.06, crease: 1, body: 'recoil' }),
  skeptical: E({ s: -0.12, w: 0.75, mx: 0.16, eo: 0.62, bl: 0.42, bi: -0.2, bo: -0.02, px: 0.3, body: 'handOnChin' }),
  unimpressed: E({ s: -0.05, w: 0.8, eo: 0.42, bi: -0.03, bo: -0.03, body: 'armsCrossed' }),
  // Mind
  thinking: E({ s: -0.05, w: 0.55, mx: 0.2, px: 0.5, py: -0.6, bl: 0.26, bi: 0.02, body: 'thinking' }),
  confused: E({ s: -0.2, k: 'wobble', w: 0.7, mx: -0.1, bl: 0.4, bi: 0.06, bo: -0.04, eo: 1.05, px: -0.2, fx: 'question', body: 'scratchHead' }),
  curious: E({ s: 0.3, w: 0.6, o: 0.12, k: 'open', bl: 0.32, bi: 0.2, bo: 0.2, eo: 1.2, px: 0.35, body: 'lean' }),
  suspicious: E({ s: -0.2, w: 0.7, eo: 0.48, el: 0.32, bi: -0.26, bo: 0.05, px: 0.6, bl: 0.1, body: 'armsCrossed' }),
  focused: E({ s: 0, w: 0.55, k: 'tongueTip', bi: -0.24, bo: 0.06, eo: 0.72, py: 0.4, body: 'standing' }),
  inspired: E({ s: 0.9, o: 0.5, w: 0.9, k: 'open', t: 1, g: 1, bi: 0.46, bo: 0.4, eo: 1.3, py: -0.25, fx: 'idea', body: 'idea' }),
  bored: E({ s: -0.15, w: 0.7, eo: 0.42, px: 0.3, py: 0.35, bi: 0.02, bo: -0.05, body: 'handOnCheek' }),
  sarcastic: E({ s: 0.4, mx: 0.24, w: 0.8, eo: 0.45, px: 0.5, py: -0.45, bl: 0.3, body: 'shrug' }),
  innocent: E({ s: 0.5, w: 0.45, eo: 1.15, px: 0.6, py: -0.6, bi: 0.4, bo: 0.22, fx: 'halo', body: 'handsBehind' }),
  // Body
  tired: E({ s: -0.15, w: 0.7, eo: 0.36, bi: 0.15, bo: -0.1, bags: 1, body: 'slump' }),
  sleepy: E({ k: 'yawn', o: 0.85, w: 0.6, eye: 'closed', bi: 0.42, bo: 0.1, tears: 1, body: 'stretch' }),
  asleep: E({ k: 'o', o: 0.16, w: 0.3, eye: 'closed', bi: 0.05, fx: 'zzz', body: 'sleep' }),
  dizzy: E({ k: 'wavy', s: -0.1, w: 1, eye: 'spiral', bi: 0.3, bo: 0, fx: 'stars', body: 'dizzy' }),
  hurt: E({ k: 'grit', o: 0.26, t: 2, w: 0.9, s: -0.4, eye: 'squeeze', bi: -0.3, bo: 0, tears: 1, fx: 'stars', body: 'holdStomach' }),
  knockedOut: E({ k: 'wavy', eye: 'x', g: 1, w: 0.9, bi: 0.2, fx: 'stars', body: 'lieDown' }),
  hungry: E({ s: 0.6, k: 'drool', o: 0.3, w: 0.9, eo: 1.25, ps: 1.2, bi: 0.3, bo: 0.2, body: 'holdStomach' }),
  delicious: E({ s: 0.95, k: 'tongueSide', eye: 'happy', bi: 0.28, bo: 0.15, blush: 0.6, body: 'handOnCheek' }),
  eating: E({ k: 'chew', eye: 'happy', bi: 0.2, blush: 0.4, body: 'standing' }),
  cold: E({ k: 'wavyGrit', o: 0.2, t: 2, w: 0.85, eo: 0.9, bi: 0.4, bo: -0.05, blush: 0.7, fx: 'shiver', body: 'hugSelf' }),
  hot: E({ k: 'tongueOut', o: 0.45, w: 0.8, s: -0.1, eo: 0.45, bi: 0.3, bo: -0.08, sweat: 3, blush: 0.8, body: 'slump' }),
  // Voice
  talking: E({ s: 0.3, o: 0.42, w: 0.8, k: 'open', t: 1, g: 1, bi: 0.06, bo: 0.08, body: 'explaining' }),
  shouting: E({ s: -0.2, o: 1.1, w: 1.15, k: 'square', t: 1, g: 1, bi: -0.3, bo: 0.25, es: 0.3, crease: 0.5, body: 'megaphone' }),
  whispering: E({ k: 'o', o: 0.22, w: 0.42, px: 0.7, bi: 0.1, bo: 0.1, body: 'whisper' }),
  singing: E({ k: 'o', o: 0.8, w: 0.62, eye: 'closed', bi: 0.4, bo: 0.22, fx: 'notes', body: 'sing' }),
  whistling: E({ k: 'kiss', px: 0.6, py: -0.5, bi: 0.3, bo: 0.25, fx: 'notes', body: 'handsInPockets' }),
  crazy: E({ s: 1, o: 0.8, w: 1.25, k: 'open', t: 1, g: 2, eo: 1.5, ps: 0.3, eye: 'uneven', bi: 0.1, bo: 0.45, bl: 0.3, body: 'rage' })
}
const KEYS = ['eye', 'k', 'fx', 'body']
const lay = (a, b, t) => {
  const r = { ...a }
  for (const k in NEUTRAL) {
    const v = b[k] ?? NEUTRAL[k]
    if (KEYS.includes(k)) {
      if (t >= 0.5) r[k] = v
    } else r[k] = a[k] + (v - a[k]) * t
  }
  return r
}
/** "happy", {"happy": .7, "sad": .4}, {"name": "happy", "intensity": 1.3} or muscles such as {"name": "happy", "px": -1} */
export function expression(x) {
  if (!x) return { ...NEUTRAL }
  if (typeof x === 'string') return { ...NEUTRAL, ...EXPRESSIONS[x] }
  const { name, intensity = 1, ...rest } = x,
    mixNames = Object.keys(rest).filter(k => EXPRESSIONS[k])
  let r = { ...NEUTRAL }
  if (name) r = lay(NEUTRAL, { ...NEUTRAL, ...EXPRESSIONS[name] }, intensity)
  if (mixNames.length) {
    const total = mixNames.reduce((s, k) => s + rest[k], 0) || 1,
      top = mixNames.reduce((a, b) => (rest[b] > rest[a] ? b : a))
    const all = Object.fromEntries(
      Object.keys(NEUTRAL).map(k => [
        k,
        KEYS.includes(k)
          ? { ...NEUTRAL, ...EXPRESSIONS[top] }[k]
          : (mixNames.reduce((s, m) => s + { ...NEUTRAL, ...EXPRESSIONS[m] }[k] * rest[m], 0) / total) * Math.min(1.4, Math.max(1, total))
      ])
    )
    r = lay(r, all, 1)
  }
  for (const k in rest) if (k in NEUTRAL) r[k] = rest[k]
  return r
}
