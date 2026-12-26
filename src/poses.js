// Poses for a character that looks to the right. Facing left mirrors everything.
// Arms: L is on the left of the page. [upper, lower] are angles: 0 down, 90 away from the body, 180 up, negative across the body.
//       {to: anchor, x, y} reaches for a point of the body, so it works with any proportion. `up` puts the elbow high.
// Legs: the same angles. `toes`: 1 both feet to the front, 0 feet to the sides.
// `e: [u, v]` puts the elbow at a point of the trunk (see T in body.js), for arms that cross. `turn`: 0 to 1, the trunk turns to the side.
// curve: the line of action, how much the back bends (+ belly forward). lean: the whole trunk. tilt: head. hip: hips to one side.
const a = (upper, lower, hand = 'relaxed', o = {}) => ({ a: [upper, lower], hand, ...o })
const to = (anchor, hand = 'relaxed', x = 0, y = 0, o = {}) => ({ to: anchor, hand, x, y, ...o })
const P = (L, R, legL = [6, 4], legR = [6, 4], o = {}) => ({ L, R, legL, legR, lean: 0, curve: 0.05, tilt: 0, hip: 0, toes: 0, ...o })
// prettier-ignore
export const POSES = {
  // Everyday
  standing: P(a(13, 5), a(16, 9), [3, 0], [11, 5], { hip: -6, curve: 0.06, tilt: 2 }),
  relax: P(a(18, 4), to('pocket', 'pocket'), [2, -1], [16, 4], { hip: -9, curve: 0.1, tilt: -4 }),
  handsInPockets: P(to('pocket', 'pocket'), to('pocket', 'pocket'), [4, 1], [11, 6], { curve: 0.1, tilt: 3, hip: -4 }),
  handsOnHips: P(to('hip', 'fist', -3), to('hip', 'fist', 3), [14, 6], [14, 6], { curve: 0.08, lean: -2 }),
  handOnHip: P(to('hip', 'fist', -3), a(20, 14), [2, -2], [20, 8], { hip: -10, curve: 0.08, tilt: -7 }),
  armsCrossed: P(to('crossL', 'none', 0, 0, { order: 1, e: [-0.98, 0.36] }), to('crossR', 'flat', 0, 0, { order: 2, e: [0.98, 0.33] }), [3, 0], [14, 6], { lean: -3, tilt: 3, hip: -6 }),
  handsBehind: P(a(27, -56, 'none', { back: 1 }), a(27, -56, 'none', { back: 1 }), [4, 4], [4, 6], { curve: 0.14, tilt: 8 }),
  handsTogether: P(to('belly', 'relaxed', -5, 14), to('belly', 'relaxed', 5, 12), [3, 4], [4, 5], { lean: 2, tilt: 4 }),
  lean: P(a(30, 12, 'relaxed', { back: 1 }), a(20, 40, 'relaxed'), [-8, 4], [22, 4], { lean: 14, curve: 0.08, tilt: 6 }),
  walk: P(a(32, 8), a(26, 54, 'relaxed', { back: 1 }), [-27, -10], [-16, -48], { toes: 1, lean: 5, turn: 0.7 }),
  stretch: P(a(138, 184, 'fist'), a(142, 170, 'fist'), [8, 4], [10, 6], { curve: 0.15, tilt: 6, lean: -5 }),
  // Talk
  explaining: P(a(16, 8), a(26, 98, 'palm'), [6, 2], [12, 6], { hip: -5, tilt: 4, lean: 2 }),
  openArms: P(a(52, 100, 'open'), a(52, 100, 'open'), [8, 4], [10, 4], { curve: 0.12, tilt: -3 }),
  shrug: P(a(24, 118, 'palm'), a(24, 118, 'palm'), [6, 4], [8, 4], { tilt: 11, shrug: 9 }),
  pointing: P(a(18, 10), a(84, 90, 'point'), [8, 4], [16, 6], { lean: 5, tilt: 2 }),
  pointUp: P(to('hip', 'fist', -3), a(38, 168, 'point'), [6, 4], [10, 6], { lean: -2, tilt: 3 }),
  pointSelf: P(a(14, 6), to('heart', 'point', 14, 18), [4, 2], [10, 5], { lean: -3, tilt: 5 }),
  accuse: P(to('hip', 'fist', -3), a(80, 86, 'point'), [16, 0], [26, -4], { lean: 13, tilt: 5, curve: -0.05, turn: 0.3 }),
  wave: P(a(14, 8), a(76, 160, 'open'), [6, 2], [10, 6], { tilt: 8, hip: -5 }),
  stop: P(a(16, 24), a(66, 98, 'stop', { dir: -78 }), [10, 4], [6, 2], { lean: -9, tilt: -4 }),
  whisper: P(a(14, 10), to('cheekR', 'flat', 14, 44, { over: 1, dir: -104 }), [2, 2], [18, 8], { lean: 14, tilt: 8 }),
  megaphone: P(to('cheekL', 'flat', -10, 50, { over: 1, dir: -78 }), to('cheekR', 'flat', 16, 50, { over: 1, dir: -102 }), [14, 6], [16, 6], { lean: 6, curve: -0.05 }),
  offer: P(a(14, 6), a(48, 88, 'palm'), [4, 2], [16, 6], { lean: 6, tilt: 4 }),
  // Joy
  cheer: P(a(146, 166, 'fist'), a(146, 166, 'fist'), [14, 4], [14, 4], { curve: 0.09, tilt: -5 }),
  jump: P(a(140, 158, 'open'), a(140, 158, 'open'), [42, -46], [34, -62], { curve: 0.12, tilt: -6, air: 46, toes: 0 }),
  laugh: P(to('belly', 'relaxed', -6, 0), to('belly', 'relaxed', 8, -4), [8, 6], [10, 8], { lean: -8, curve: 0.16, tilt: -13 }),
  peace: P(to('hip', 'fist', -3), a(44, 160, 'peace'), [2, 0], [18, 6], { tilt: 11, hip: -8 }),
  thumbsUp: P(a(16, 8), a(34, 104, 'thumbUp'), [6, 4], [12, 6], { tilt: 5, lean: 2 }),
  fistUp: P(to('hip', 'fist', -3), a(150, 172, 'fist'), [14, 4], [16, 4], { curve: 0.12, tilt: -4 }),
  dance: P(a(120, 72, 'open'), a(60, 140, 'open'), [-8, -30], [34, -20], { hip: 12, curve: 0.1, lean: -7, tilt: 10 }),
  clap: P(to('heart', 'flat', -20, 16, { dir: -48 }), to('heart', 'flat', 14, 16, { dir: -130 }), [6, 4], [8, 4], { tilt: 4 }),
  highFive: P(a(14, 6), a(120, 150, 'open'), [6, 2], [16, 6], { lean: 7 }),
  bow: P(a(24, 12, 'relaxed', { back: 1 }), to('belly', 'relaxed', 4, 0), [2, 2], [4, 2], { lean: 36, tilt: 10, curve: -0.1, hip: -16, turn: 0.6 }),
  // Heart
  handsOnHeart: P(to('heart', 'flat', -4, 5), to('heart', 'flat', 8, 0), [3, 3], [3, 5], { tilt: 9, curve: 0.08 }),
  prayer: P(to('chest', 'flat', -4, -8, { dir: -78 }), to('chest', 'flat', 6, -8, { dir: -102 }), [3, 3], [3, 3], { tilt: 5, lean: 2 }),
  shy: P(to('lap', 'relaxed', -4, 0), to('lap', 'relaxed', 5, 0), [-4, 10], [-6, 8], { tilt: 13, curve: -0.05, shrug: 5 }),
  handOnCheek: P(to('elbowR', 'relaxed', -30, 8), to('cheek', 'flat', 12, 50, { over: 1, dir: -98 }), [4, 2], [12, 6], { tilt: 10 }),
  hug: P(a(74, 96, 'open'), a(74, 96, 'open'), [8, 4], [8, 4], { lean: 5, tilt: 6 }),
  hugSelf: P(to('armR', 'relaxed', -16, 4), to('armL', 'relaxed', 0, 0), [-3, 5], [-3, 5], { lean: 3, curve: -0.1, shrug: 8, tilt: 4 }),
  // Down
  slump: P(a(6, -4), a(8, 0), [4, 6], [5, 8], { lean: 8, curve: -0.16, tilt: 12, shrug: -7, turn: 0.3 }),
  handsOnHead: P(to('crown', 'open', -40, 10, { up: 1, over: 1 }), to('crown', 'open', 40, 10, { up: 1, over: 1 }), [6, 4], [8, 4], { curve: 0.08, tilt: -3 }),
  despair: P(to('templeL', 'open', -22, -4, { over: 1, dir: -62 }), to('templeR', 'open', 22, -4, { over: 1, dir: -118 }), [2, 8], [2, 8], { lean: 5, curve: -0.16, tilt: 5 }),
  facepalm: P(a(12, 4), to('eyes', 'open', 10, -4, { over: 1 }), [4, 2], [8, 4], { lean: 4, curve: -0.12, tilt: 12 }),
  headInHands: P(to('templeL', 'flat', -20, 16, { over: 1, dir: -66 }), to('templeR', 'flat', 20, 16, { over: 1, dir: -114 }), [4, 4], [4, 4], { lean: 3, curve: -0.12, tilt: 5 }),
  // Anger
  fists: P(a(24, -4, 'fist'), a(24, 0, 'fist'), [14, 4], [14, 4], { lean: 5, shrug: 6, tilt: 3 }),
  rage: P(a(82, 148, 'claw'), a(82, 148, 'claw'), [22, 2], [22, 2], { curve: 0.06, lean: 5, shrug: 6 }),
  scheming: P(to('heart', 'relaxed', -6, 4), to('heart', 'relaxed', 10, 2), [4, 4], [10, 4], { lean: 8, curve: -0.15, tilt: 9, shrug: 7 }),
  straightPunch: P(a(74,-49,'fist'), a(70,107,'fist',{over:1,order:2,depth:0.87}),[36,16],[44,-19],{lean:19,curve:-0.17,turn:0.45,tilt:-12}),
  punch: P(to('chest', 'fist', 2, -14), a(88, 92, 'fist'), [30, -8], [36, -4], { lean: 16, curve: -0.05, toes: 1, turn: 0.6 }),
  kick: P(a(64, 100, 'fist'), a(30, 110, 'fist'), [4, 4], [92, 84], { lean: -20, toes: 1, turn: 0.5 }),
  // Fear and surprise
  recoil: P(a(50, 128, 'open'), a(44, 122, 'stop'), [20, 10], [-6, -2], { lean: -16, curve: -0.05, tilt: -7 }),
  scream: P(to('cheekL', 'flat', -10, 26, { over: 1, dir: -84 }), to('cheekR', 'flat', 10, 26, { over: 1, dir: -96 }), [4, 4], [4, 4], { curve: -0.06 }),
  handsOnFace: P(to('cheekL', 'open', -12, 34, { over: 1, dir: -76 }), to('cheekR', 'open', 12, 34, { over: 1, dir: -104 }), [8, 4], [8, 4], { lean: -5 }),
  panic: P(a(128, 176, 'open'), a(118, 156, 'open'), [22, 88], [48, 2], { lean: 7, toes: 1, air: 12 }),
  surprised: P(a(46, 98, 'open'), a(50, 108, 'open'), [10, 4], [8, 2], { lean: -9, tilt: -5 }),
  hide: P(to('eyes', 'flat', -12, 0, { over: 1 }), to('eyes', 'flat', 14, 0, { over: 1 }), [-4, 8], [-4, 8], { curve: -0.14, lean: 4, tilt: 7 }),
  // Mind
  thinking: P(to('elbowR', 'relaxed', -30, 8), to('chin', 'fist', 20, 40, { over: 1, dir: -120 }), [4, 2], [12, 6], { tilt: 6, hip: -5 }),
  handOnChin: P(a(14, 6), to('chin', 'relaxed', 26, 44, { over: 1, dir: -128 }), [4, 2], [12, 6], { tilt: 8, lean: -2 }),
  scratchHead: P(a(16, 8), to('crown', 'relaxed', 62, 2, { up: 1, over: 1, dir: 215 }), [6, 4], [8, 4], { tilt: -10 }),
  handBehindHead: P(a(16, 6), to('nape', 'none', 6, 0, { up: 1, back: 1 }), [6, 2], [10, 6], { tilt: 8, curve: 0.08 }),
  idea: P(a(18, 10), a(58, 172, 'point'), [6, 4], [10, 4], { tilt: -4, curve: 0.1 }),
  salute: P(a(10, 4), to('forehead', 'flat', 78, -8, { over: 1, dir: 202 }), [3, 1], [3, 1], { curve: 0.1 }),
  meditate: P(a(28, 60, 'ok'), a(28, 60, 'ok'), [84, -96], [84, -96], { floor: 1, curve: 0.06 }),
  // Action
  run: P(a(52, -40, 'fist'), a(38, 116, 'fist', { back: 1 }), [-66, -2], [-14, -86], { lean: 15, toes: 1, air: 12, tilt: -4, turn: 0.7 }),
  sneak: P(a(-24, -106, 'claw'), a(40, 112, 'claw', { back: 1 }), [12, 52], [56, -8], { lean: 20, curve: -0.18, toes: 1, tilt: -6, turn: 0.7 }),
  fly: P(a(16, 4, 'fist'), a(166, 172, 'fist'), [4, 10], [2, -8], { spin: 58, air: 110, toes: 1, tilt: -24, curve: -0.08 }),
  fall: P(a(128, 160, 'open'), a(112, 150, 'open'), [56, 20], [70, 30], { spin: -58, air: 60 }),
  climb: P(a(150, 176, 'grip'), a(120, 168, 'grip'), [40, -30], [58, -10], { air: 30 }),
  push: P(a(-76, -90, 'stop'), a(44, 116, 'stop', { back: 1 }), [30, 16], [44, -2], { lean: 22, toes: 1, turn: 1 }),
  throw: P(a(74, 96, 'open'), a(128, 208, 'grip'), [34, 0], [8, -26], { lean: -13, curve: 0.12 }),
  kneel: P(a(18, 12), a(26, 70, 'palm'), [4, -86], [88, 2], { lean: 5, toes: 1, turn: 0.5 }),
  superhero: P(to('hip', 'fist', -4), to('hip', 'fist', 4), [18, 6], [18, 6], { curve: 0.16, tilt: -5, lean: -3 }),
  dizzy: P(a(38, 70, 'open'), a(34, 20, 'relaxed'), [12, -10], [-8, 14], { lean: -10, curve: 0.14, tilt: 14 }),
  holdStomach: P(to('belly', 'relaxed', -6, 4), to('belly', 'relaxed', 8, 0), [0, 8], [0, 8], { lean: 13, curve: -0.2, tilt: 8 }),
  sing: P(a(76, 118, 'open'), to('mouth', 'grip', 24, 30, { over: 1 }), [10, 4], [14, 4], { curve: 0.14, tilt: -9 }),
  // Rest and work
  sit: P(to('kneeL', 'relaxed', -8, -6), to('kneeR', 'relaxed', 0, -6), [-76, 0], [84, 4], { seat: 1, toes: 1, lean: 3, turn: 0.5 }),
  sitFloor: P(to('kneeL', 'relaxed', -4, 4), to('kneeR', 'relaxed', 0, 4, { back: 1 }), [-128, -18], [134, 22], { floor: 1, curve: -0.16, tilt: 9, toes: 1, turn: 0.8 }),
  sitRelax: P(a(50, 34), to('lap', 'relaxed', 14, 0), [-78, -30], [86, 44], { seat: 1, lean: -13, toes: 1, tilt: 2 }),
  lieDown: P(a(26, 14), a(30, 20), [6, 2], [10, 0], { spin: -90, curve: 0.02 }),
  sleep: P(a(12, 4), to('belly', 'relaxed', 0, 0), [4, 2], [8, -4], { spin: -90 }),
  phone: P(a(16, 8), to('cheekR', 'grip', 27, 16, { over: 1 }), [4, 2], [12, 6], { tilt: 9, hip: -5 }),
  reading: P(to('chest', 'grip', -26, 14, { dir: -30 }), to('chest', 'grip', 26, 14, { dir: -150 }), [5, 2], [10, 5], { tilt: 13 }),
  typing: P(a(-16, -84), a(20, 82, 'relaxed', { back: 1 }), [-76, 0], [84, 4], { seat: 1, toes: 1, lean: 5, turn: 0.9 }),
  carry: P(to('belly', 'palm', -4, 2, { e: [-1.06, 0.34], order: 2 }), to('belly', 'palm', 12, 6, { e: [1.06, 0.32], order: 1 }), [6, 3], [12, 6], { lean: -6, curve: 0.08 }),
  hold: P(a(14, 8), a(18, 104, 'grip'), [5, 2], [10, 6], { hip: -4, tilt: 3 }),
  holdUp: P(a(16, 6), a(142, 168, 'grip'), [8, 4], [10, 4], { curve: 0.1, tilt: -6 }),
  drink: P(a(14, 6), to('mouth', 'grip', 13, 14, { over: 1 }), [5, 2], [10, 6], { tilt: -8, curve: 0.06 }),
  dig: P(to('belly', 'grip', 10, 10), a(30, 52, 'grip'), [16, 0], [30, 2], { lean: 24, curve: -0.12, toes: 1, turn: 0.6 }),
  cook: P(to('hip', 'fist', -3), a(26, 86, 'grip'), [5, 2], [8, 4], { tilt: 7 }),
  selfie: P(to('hip', 'fist', -3), a(112, 128, 'grip'), [4, 2], [16, 4], { tilt: -9, hip: -7 }),
  ride: P(a(-66, -86, 'grip'), a(62, 84, 'grip', { back: 1 }), [-62, 14], [78, -22], { seat: 1, lean: 16, toes: 1, turn: 0.9 })
}
export const POSE_NAMES = Object.keys(POSES)
