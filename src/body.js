// The figure: bones first, then clothes on the bones. 1 unit is about 1/100 of an adult's chest-to-hip.
import {
  smooth,
  ellipse,
  band,
  even,
  lerp,
  clamp,
  rad,
  mid,
  dist,
  move,
  scale,
  turn,
  at,
  apply,
  mul,
  size,
  I,
  dark,
  light,
  lum,
  round,
  box,
  scallop,
  rng,
  profile,
  inside
} from './geom.js'
import { inProfile } from './ink.js'
import { POSES } from './poses.js'
import { drawHand, drawKnuckles } from './hands.js'
import { expression } from './expressions.js'
import { drawHead } from './head.js'
import { drawTop, drawHood, trunk, TOPS, BOTTOMS } from './clothes.js'
import { drawProp, HELD } from './props.js'

// An adult is about 5 heads tall: closer to a real person than a cartoon, and the face is still easy to read.
const AGES = {
  baby: { torso: 50, arm: [25, 21], leg: [21, 19], w: 0.7, limb: 0.76, head: 0.84, neck: 0 },
  child: { torso: 72, arm: [38, 33], leg: [44, 42], w: 0.72, limb: 0.74, head: 0.8, neck: 3 },
  teen: { torso: 98, arm: [52, 46], leg: [76, 74], w: 0.86, limb: 0.86, head: 0.77, neck: 7 },
  adult: { torso: 112, arm: [58, 51], leg: [88, 84], w: 1, limb: 1, head: 0.77, neck: 9 },
  elder: { torso: 104, arm: [55, 48], leg: [76, 72], w: 0.98, limb: 0.92, head: 0.78, neck: 5 }
}
const BUILDS = {
  slim: [0.88, 0.82, 0.86, 0.84],
  average: [1, 1, 1, 1],
  athletic: [1.16, 0.98, 0.98, 1.12],
  strong: [1.3, 1.14, 1.04, 1.34],
  round: [1.1, 1.4, 1.26, 1.22],
  curvy: [1.03, 1.02, 1.24, 1.1],
  heavy: [1.24, 1.36, 1.24, 1.32]
}
export const BUILD_NAMES = Object.keys(BUILDS),
  AGE_NAMES = Object.keys(AGES)

export function measure(look, style) {
  const A = AGES[look.age],
    B = BUILDS[look.build],
    adultish = look.age !== 'child' && look.age !== 'baby'
  const S = look.sex === 'male' ? [47, 34.5, 32.5] : look.sex === 'female' ? [38.5, 26.5, 34.5] : [43, 31, 33]
  const [sh, wa, hi] = (adultish ? S : [38, 35, 36]).map((v, i) => v * A.w * B[i]),
    h = look.height,
    q = style.squat ?? 1
  return {
    sh: style.dramatic && adultish ? sh * (look.build === 'athletic' || look.build === 'strong' ? 1.22 : 1.08) : sh,
    wa: style.dramatic && adultish ? wa * 0.95 : wa,
    hi: style.dramatic && adultish ? hi * 1.08 : hi,
    torso: A.torso * (0.6 + 0.4 * h) * (q < 1 ? q * 1.02 : 1),
    arm: A.arm.map(v => v * h * (q < 1 ? q * 1.12 : 1)),
    leg: A.leg.map(v => v * (h * 1.25 - 0.25) * (q < 1 ? q * 0.8 : 1)),
    limb: A.limb * B[3] * style.limb,
    R: 50 * A.head * style.head * (look.headSize ?? 1),
    neckLen:
      look.species === 'ghost'
        ? -9
        : (look.tail || ['frog', 'duck', 'penguin', 'owl', 'alien', 'monster'].includes(look.species) ? -1 : A.neck) *
          (look.build === 'strong' || look.build === 'heavy' ? 0.6 : 1) *
          (style.head > 1.3 ? 0 : 1),
    belly: look.build === 'round' || look.build === 'heavy' ? 1 : 0
  }
}

// Contrapposto and action lines for the inked styles. Keep explicit user poses unchanged.
const GESTURES = {
  standing: { hip: -11, curve: 0.13, turn: 0.24, tilt: -4, lean: 3, legL: [3, 1], legR: [20, 4] },
  handsInPockets: { hip: 9, lean: -6, tilt: 8, curve: -0.035, legL: [21, -1], legR: [1, 6] },
  armsCrossed: { hip: -12, lean: -7, tilt: 8, legL: [5, 2], legR: [23, 8] },
  wave: { hip: -12, curve: 0.12, lean: -6, tilt: 12, legL: [2, 0], legR: [22, -3] },
  pointing: {
    turn: 0.39,
    lean: 12,
    tilt: -6,
    legL: [20, 18],
    legR: [21, -5],
    L: { a: [31, 16], hand: 'fist' },
    R: { a: [95, 103], hand: 'point' }
  },
  kick: {
    lean: -31,
    turn: 0.6,
    tilt: 16,
    curve: 0.13,
    legL: [8, 2],
    legR: [118, 104],
    L: { a: [36, 123], hand: 'fist' },
    R: { a: [24, 149], hand: 'fist' }
  },
  run: {
    lean: 32,
    tilt: -11,
    curve: -0.09,
    legL: [-79, -9],
    legR: [-23, -103],
    L: { a: [71, -23], hand: 'fist' },
    R: { a: [58, 132], hand: 'fist', back: 1 }
  }
}
// A wrist bends, but not like a hinge of 180 degrees.
const wrist = (arm, hand) => (hand === undefined ? arm : arm + clamp(((hand - arm + 900) % 360) - 180, -68, 68))
const HANG = /chin|mouth|cheek|eyes|forehead|temple|nape|heart|chest/
const HEAD = /chin|mouth|cheek|eyes|forehead|temple|crown|nape/
// All the joints for a pose. y = 0 is the floor.
export function skeleton(look, style, poseSpec, yaw = 0.5) {
  const custom = typeof poseSpec === 'object'
  const name = custom ? (poseSpec.name ?? 'standing') : poseSpec
  const base = POSES[name] ?? POSES.standing
  const gesture = style.dramatic && GESTURES[name]
  const p = custom || gesture ? { ...base, ...gesture, ...(custom ? poseSpec : {}) } : base,
    m = measure(look, style),
    tn = p.turn ?? 0
  // `turn`: the trunk turns to the side, so the shoulders and the hips look narrower.
  m.sh *= 1 - 0.27 * tn
  m.wa *= 1 - 0.1 * tn
  m.hi *= 1 - 0.12 * tn
  const dir = (deg, s) => [Math.sin(rad(deg)) * s, Math.cos(rad(deg))]
  const legs = {}
  const hipW = m.hi * 0.47 * (1 - 0.4 * tn)
  for (const [k, s] of [
    ['L', -1],
    ['R', 1]
  ]) {
    const [u, l] = p['leg' + k],
      H = [s * hipW, 0],
      a = dir(u, s),
      b = dir(l, s),
      K = [H[0] + a[0] * m.leg[0], H[1] + a[1] * m.leg[0]]
    legs[k] = [H, K, [K[0] + b[0] * m.leg[1], K[1] + b[1] * m.leg[1]]]
  }
  const feet = Math.max(legs.L[2][1], legs.R[2][1], p.floor ? 8 : -99),
    lift = -(feet + 11 * m.limb) - (p.air ?? 0)
  for (const k of ['L', 'R'])
    for (const j of legs[k]) {
      j[1] += lift
      j[0] += p.hip * 0.5
    }
  const hip = [p.hip * 0.5, lift - 4],
    curve = p.curve - (look.age === 'elder' ? 0.1 : 0),
    lean = p.lean + (look.age === 'elder' ? 4 : 0)
  // The spine bends a little at each point, from the hip to the neck. It is not a board that turns at the hip.
  const bendAt = v => {
      const t = clamp(v / 0.75, 0, 1)
      return rad(lean * (0.45 + 0.85 * t * t * (3 - 2 * t)))
    },
    N = 24,
    bones = [hip]
  for (let i = 0; i < N; i++) {
    const a = bendAt((i + 0.5) / N),
      q = bones[i],
      l = m.torso / N
    bones.push([q[0] + Math.sin(a) * l, q[1] - Math.cos(a) * l])
  }
  const up = [Math.sin(bendAt(1)), -Math.cos(bendAt(1))],
    side = [-up[1], up[0]],
    up0 = [Math.sin(bendAt(0)), -Math.cos(bendAt(0))]
  // The trunk follows a curve: the line of action.
  const spine = v => {
    const c = clamp(v, 0, 1),
      i = Math.min(N - 1, Math.floor(c * N)),
      q = mid(bones[i], bones[i + 1], c * N - i),
      a = bendAt(c),
      o = Math.sin(c * Math.PI) * curve * 0.72 * m.torso - p.hip * 0.5 * c,
      over = (v - c) * m.torso,
      d = v < 0 ? up0 : up
    return [q[0] + Math.cos(a) * o + d[0] * over, q[1] + Math.sin(a) * o + d[1] * over]
  }
  const half = v => {
    const P = [
      [-0.1, m.hi * 0.96],
      [0.04, m.hi],
      [0.36, m.wa * (1 + m.belly * 0.06)],
      [0.68, lerp(m.wa, m.sh, 0.78)],
      [0.86, m.sh],
      [1, m.sh * 0.62]
    ]
    for (let i = 1; i < P.length; i++)
      if (v <= P[i][0]) {
        const t = clamp((v - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1)
        return lerp(P[i - 1][1], P[i][1], t * t * (3 - 2 * t))
      }
    return P[5][1]
  }
  // The front of the trunk turns with the face: the middle line goes to the far side, the outline stays.
  const T = (u, v) => {
    if (Math.abs(u) < 1) u += yaw * 0.2 * (1 - u * u)
    const a = spine(v - 0.02),
      b = spine(v + 0.02),
      l = dist(a, b) || 1,
      n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
      c = spine(v),
      w = u * half(v)
    return [c[0] + n[0] * w, c[1] + n[1] * w]
  }
  const neck = T(0, 1.0),
    tilt = p.tilt + lean * 0.45,
    R = m.R,
    headUp = [Math.sin(rad(tilt)), -Math.cos(rad(tilt))]
  const lift2 = R * (['long', 'jaw'].includes(look.face) ? 1.16 : 1.04) + m.neckLen - Math.max(0, p.shrug ?? 0),
    head = [neck[0] + headUp[0] * lift2, neck[1] + headUp[1] * lift2],
    HM = at(
      move(...head),
      turn(tilt),
      scale(R * (look.age !== 'child' && look.age !== 'baby' && style.head < 1.3 && !look.tail && look.species !== 'robot' ? 0.94 : 1), R)
    ),
    hp = (x, y) => apply(HM, [x, y])
  const shoulder = { L: T(-1, 0.775), R: T(1, 0.775) }
  for (const [k, s] of [
    ['L', 1],
    ['R', -1]
  ]) {
    const n = 12.4 * m.limb * (style.limb < 0.8 ? 0.5 : 1)
    shoulder[k][0] += n * s * side[0]
    shoulder[k][1] += n * s * side[1] - (p.shrug ?? 0) + Math.max(0, m.limb - 1) * 16
  }
  // The collar bone goes up and in when the arm is above the shoulder.
  for (const [k, s] of [
    ['L', -1],
    ['R', 1]
  ]) {
    const q = p[k],
      r = q.a ? clamp((q.a[0] - 70) / 75, 0, 1) : q.up || q.to === 'forehead' ? 0.8 : 0,
      S = shoulder[k]
    S[0] += up[0] * 9 * r * m.limb - side[0] * s * 5 * r * m.limb
    S[1] += up[1] * 9 * r * m.limb - side[1] * s * 5 * r * m.limb
  }
  const arms = {},
    anchors = {
      hip: s => T(s * 1.02, 0.11).map((v, i) => (i ? v : v + s * 9 * m.limb)),
      pocket: s => T(s * 0.86, -0.19),
      belly: () => T(0.05, 0.26),
      heart: () => T(0.14, 0.68),
      chest: () => T(0.05, 0.6),
      lap: () => T(0, -0.02),
      chin: () => hp(0.12, 1.02),
      mouth: () => hp(0.26, 0.62),
      cheek: () => hp(0.72, 0.62),
      cheekL: () => hp(-0.82, 0.5),
      cheekR: () => hp(0.95, 0.45),
      eyes: () => hp(0.2, 0.05),
      forehead: () => hp(0.15, -0.35),
      templeL: () => hp(-0.86, -0.3),
      templeR: () => hp(0.9, -0.3),
      crown: () => hp(0.35, -1.0),
      nape: () => hp(0.75, 0.1),
      kneeL: () => legs.L[1],
      kneeR: () => legs.R[1],
      crossL: () => T(0.62, 0.5),
      crossR: () => T(-0.52, 0.56),
      armL: () => mid(shoulder.L, T(-1, 0.5), 0.5),
      armR: () => mid(shoulder.R, T(1, 0.5), 0.5),
      elbowR: () => arms.R?.pts[1] ?? T(0.8, 0.45)
    }
  for (const [k, s] of [
    ['R', 1],
    ['L', -1]
  ]) {
    const q = { x: 0, y: 0, hand: 'relaxed', ...(p[k].a || p[k].to ? p[k] : POSES.standing[k]) },
      S = shoulder[k]
    let [la, lb] = m.arm,
      E,
      W
    const pull = (from, to, max) => {
      const d = dist(from, to)
      return d > max ? mid(from, to, max / d) : to
    }
    if (q.e) {
      E = pull(S, T(q.e[0], q.e[1]), la * 1.02)
      const A = anchors[q.to](s)
      W = pull(E, [A[0] + q.x, A[1] + q.y], lb)
    } // a pose that says where the elbow is
    else if (q.a) {
      // Orthographic lengths of an arm thrust towards the reader.
      if (q.depth) {
        la *= Math.sqrt(1 - (q.depth * 0.89) ** 2)
        lb *= Math.sqrt(1 - q.depth ** 2)
      }
      // Short arms and a big head: a raised arm opens until the hand comes out from behind the head.
      for (let open = 0; open <= 60; open += 5) {
        const a = dir(q.a[0] - open, s),
          b = dir(q.a[1] - open, s)
        E = [S[0] + a[0] * la, S[1] + a[1] * la]
        W = [E[0] + b[0] * lb, E[1] + b[1] * lb]
        if (q.a[0] < 100 || q.back || dist(W, head) > R * 1.32) break
      }
    } else {
      const A = anchors[q.to](s),
        z = HEAD.test(q.to) ? R / 50 : 1
      let t = [A[0] + q.x * z, A[1] + q.y * z],
        d = dist(S, t)
      for (let v = 0.13; q.to === 'hip' && d > (la + lb) * 0.8 && v < 0.4; v += 0.02) {
        const H = T(s * 1.02, v)
        t = [H[0] + q.x, H[1] + q.y]
        d = dist(S, t)
      }
      const back = Math.min(17 * m.limb, d * 0.3),
        hd = q.hand === 'none' ? 0 : back
      t = [t[0] - ((t[0] - S[0]) / d) * hd * 0.4, t[1] - ((t[1] - S[1]) / d) * hd * 0.4 + (q.over ? hd * 0.5 : 0)]
      d = dist(S, t)
      const stretch = clamp(d / ((la + lb) * 0.97), 1, 1.18),
        near = lerp(HEAD.test(q.to) ? 0.74 : 0.82, 1, clamp((d / (la + lb)) * 1.3 - 0.2, 0, 1))
      la *= stretch * near
      lb *= stretch * near // an arm in front of the body points to us, so it looks shorter
      if (d > (la + lb) * 0.985) {
        const r = ((la + lb) * 0.985) / d
        t = [S[0] + (t[0] - S[0]) * r, S[1] + (t[1] - S[1]) * r]
        d *= r
      } // no arm grows to reach a far point
      d = Math.max(d, Math.abs(la - lb) + 1)
      const x = clamp((la * la - lb * lb + d * d) / (2 * d), -la, la),
        y = Math.sqrt(Math.max(0, la * la - x * x)),
        ux = (t[0] - S[0]) / d,
        uy = (t[1] - S[1]) / d
      const c = [1, -1].map(j => [S[0] + ux * x - uy * y * j, S[1] + uy * x + ux * y * j]),
        score = e => (e[0] - S[0]) * s + (e[1] - S[1]) * (q.up ? -1.2 : HEAD.test(q.to) ? 1.7 : 0.8)
      E = score(c[0]) > score(c[1]) ? c[0] : c[1]
      W = t
      // A hand that goes to the face: the elbow hangs under the hand and the upper arm comes toward us (foreshortening).
      if (HANG.test(q.to) && !q.up && dist(S, t) < (m.arm[0] + m.arm[1]) * 0.92) {
        const lb2 = m.arm[1] * 0.96
        let best = -9
        const ik = E
        for (let g = 0.3; g < 1.4; g += 0.05) {
          const e = [W[0] + Math.sin(g) * lb2 * s, W[1] + Math.cos(g) * lb2],
            v =
              Math.min(1, dist(S, e) / (m.arm[0] * 0.7)) -
              Math.abs(g - 0.5) * 0.5 -
              (Math.max(0, S[1] + 6 - e[1]) / m.arm[0]) * 2.2 -
              Math.max(0, dist(S, e) / m.arm[0] - 1.02) * 6
          if (v > best) {
            best = v
            E = e
          }
        }
        if (dist(S, E) > m.arm[0] * 1.17) E = ik
      }
    }
    arms[k] = { pts: [S, E, W], ...q, angle: wrist((Math.atan2(W[1] - E[1], W[0] - E[0]) * 180) / Math.PI, q.dir) }
  }
  return { ...m, p, hip, legs, arms, T, half, neck, head, HM, tilt, up, headUp, feetY: feet, top: head[1] - R * 1.15 }
}

const curveOf = ([a, b, c], noodle) =>
  even(
    noodle
      ? smooth([a, mid(mid(a, c), b, 0.92), c], false, 14)
      : smooth([a, mid(a, b, 0.5), mid(a, b, 0.95), mid(mid(a, b, 0.99), mid(b, c, 0.01)), mid(b, c, 0.05), mid(b, c, 0.5), c], false, 12),
    60
  )
const part = (line, from, to) => {
  const n = line.length - 1,
    r = []
  for (let i = 0; i <= n; i++) if (i / n >= from - 0.001 && i / n <= to + 0.001) r.push(line[i])
  return r
}
// A tube with no line where it joins the body.
function limb(pen, line, w, color, role, { open = 0.1, shade = 0.8, endLine = 1, lineW = 1, end = 1, joint, melt, start = 1 } = {}) {
  const b = band(line, w, [open ? start : end, end]),
    n = line.length,
    k = i => {
      const a = b.sides[0],
        e = b.sides[1],
        z = b.sides[2]
      let t
      if (i < a) t = i / (n - 1)
      else if (i < e) return endLine
      else if (i < z) t = 1 - (i - e) / (n - 1)
      else return 0
      return clamp((t - open * 0.4) / Math.max(open, 0.001), 0, 1)
    }
  // On the inside of a sharp bend the edge goes over itself: those points are not part of the form.
  const hidden = i => {
    if (i >= b.sides[0] && i < b.sides[1]) return false
    const [x, y] = b.pts[i]
    return line.some((c, j) => (c[0] - x) ** 2 + (c[1] - y) ** 2 < (Math.min(w(j / (n - 1), 1), w(j / (n - 1), -1)) * 0.96) ** 2)
  }
  const keep = b.pts.map((_, i) => i).filter(i => i >= b.sides[2] || !hidden(i)),
    tube = {
      pts: keep.map(i => b.pts[i]),
      weights: keep.map(i =>
        melt && (i >= b.sides[2] || (i < b.sides[0] ? i : b.sides[2] - i) / (n - 1) < 0.4)
          ? inside(b.pts[i], melt)
            ? clamp((k(i) - 0.55) * 2.2, 0, 1)
            : 1
          : open
            ? k(i)
            : 1
      ),
      soft: melt ? keep.map(i => clamp((k(i) - 0.1) * 1.1, 0, 1)) : undefined,
      shade
    }
  // A sharp elbow or knee needs a round joint under the tube.
  let turnAt = 0,
    m = 0
  for (let i = 3; i < n - 3; i++) {
    const p = line[i - 3],
      q = line[i],
      r = line[i + 3],
      c = Math.abs(((Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]) + 9.4248) % 6.2832) - 3.1416)
    if (c > m) {
      m = c
      turnAt = i
    }
  }
  if (joint !== false && m > 0.3 && turnAt / (n - 1) > 0.15) {
    const r = Math.min(w(turnAt / (n - 1), 1), w(turnAt / (n - 1), -1))
    pen.group([{ pts: ellipse(...line[turnAt], r, r, 26), shade: 0, weights: undefined }, tube], { color, role, line: lineW })
  } else pen.group([tube], { color, role, line: lineW })
}

// Half widths along the limbs, on the outer and the inner side. Muscles are not in the same place on both sides.
const ARM = [
  profile([
    [0, 12.4],
    [0.13, 12.9],
    [0.34, 10.4],
    [0.5, 8.6],
    [0.62, 9.9],
    [0.86, 6.8],
    [1, 6]
  ]),
  profile([
    [0, 11],
    [0.16, 10.6],
    [0.32, 10.6],
    [0.5, 8.4],
    [0.61, 9.2],
    [0.86, 6.4],
    [1, 5.8]
  ])
]
const LEG = [
  profile([
    [0, 18],
    [0.2, 18.4],
    [0.49, 11.4],
    [0.56, 10.6],
    [0.69, 12],
    [0.9, 7.4],
    [1, 7.2]
  ]),
  profile([
    [0, 16],
    [0.2, 16.6],
    [0.48, 11.4],
    [0.56, 10.4],
    [0.67, 12.2],
    [0.88, 7.4],
    [1, 7.2]
  ])
]
const PANTS = [
  profile([
    [0, 16.4],
    [0.18, 18.6],
    [0.36, 15.2],
    [0.5, 12.4],
    [0.66, 12.6],
    [0.85, 10.6],
    [1, 10]
  ]),
  profile([
    [0, 15.4],
    [0.16, 15.8],
    [0.36, 13.2],
    [0.5, 11.8],
    [0.68, 12.4],
    [0.85, 10.4],
    [1, 10]
  ])
]

export function drawFigure(pen, look, { pose, face, view = 'side', yaw, holding, silhouette } = {}) {
  const ex = expression(face),
    st = pen.style
  const heldName = typeof holding === 'string' ? holding : (holding?.right ?? holding?.left)
  let spec = pose ?? ex.body
  const poseName = typeof spec === 'string' ? spec : spec?.name
  // Something in the hand needs a hand that holds.
  if (heldName && (typeof spec === 'string' || spec?.name)) {
    const P = POSES[poseName] ?? POSES.standing,
      side = typeof holding === 'object' && holding.left ? 'L' : 'R',
      h = HELD[heldName]
    const has = P[side].hand === 'grip' || P[side].hand === 'palm'
    // A guitar needs both arms: one hand on the strings, one on the neck.
    if (heldName === 'guitar')
      spec = {
        ...(typeof spec === 'object' ? spec : {}),
        name: poseName,
        L: { to: 'belly', hand: 'relaxed', x: -8, y: 4, over: 1 },
        R: { to: 'belly', hand: 'grip', x: 56, y: -34, over: 1 }
      }
    else if (!has || h?.force) spec = { ...(typeof spec === 'object' ? spec : {}), name: poseName, [side]: h?.arm ?? POSES.hold.R }
    else if (P[side].hand === 'palm' && h?.grip !== false)
      spec = { ...(typeof spec === 'object' ? spec : {}), name: poseName, [side]: { ...P[side], hand: 'grip' } }
  }
  const back = view === 'back',
    turned3 = (typeof spec === 'object' ? { ...POSES[spec.name], ...spec } : POSES[spec])?.turn ?? 0,
    Y = back ? 0 : (yaw ?? 0.5) > 0.2 ? Math.max(yaw ?? 0.5, 0.5 + 0.22 * turned3) : yaw,
    b = skeleton(look, st, spec, Y),
    { p } = b
  const L = b.limb,
    skin = look.skin,
    top = TOPS[look.top] ?? TOPS.tshirt,
    bot = BOTTOMS[look.bottom] ?? BOTTOMS.pants,
    robot = look.species === 'robot',
    bare = look.species === 'ghost'
  const spin = p.spin ? at(move(0, -L * (p.spin === -90 ? 34 * (b.hi / 33) : 30)), turn(p.spin), move(0, -b.hip[1] * 0.75)) : I

  const leg = k => {
    const s = k === 'L' ? -1 : 1,
      pts = b.legs[k],
      line = curveOf(pts, st.noodle),
      turned = !p.toes && !back && Y > 0.2,
      toes = p.toes ? 1 : turned && s < 0 ? -0.68 : s,
      side = d => (d === s ? 0 : 1)
    const skinW = (t, d) => LEG[side(d)](t) * L * (look.sex === 'female' ? 0.95 : 1)
    const [K, A] = [pts[1], pts[2]],
      legDir = (Math.atan2(A[1] - K[1], A[0] - K[0]) * 180) / Math.PI - 90
    const shoe = () =>
      pen.in(
        at(
          move(...A),
          turn(clamp(legDir, -80, 80)),
          scale(toes * L * (look.age === 'child' || look.age === 'baby' ? 1.22 : 1.16), L * 1.12)
        ),
        () => drawShoe(pen, look, back)
      )
    if (bot.len < 1 || look.shoes === 'barefoot') limb(pen, line, skinW, look.tights ?? skin, look.tights ? 'cloth' : 'skin')
    else if (st.noodle) limb(pen, line, skinW, look.colors.bottom, 'cloth')
    if (look.shoes === 'boots') {
      shoe()
      limb(pen, part(line, 0.66, 0.98), t => lerp(12.6, 10, t) * L, look.colors.shoes, 'cloth', { open: 0, end: 0.3 })
    } else shoe()
    if (bot.len > 0) {
      const n = part(line, 0, bot.len * 0.985),
        W = (t, d) => {
          const q = t * bot.len
          return PANTS[side(d)](q) * L + bot.wide * 7 * L * q
        }
      limb(pen, n, W, look.colors.bottom, 'cloth', { end: 0.22, start: 0.3 })
      if (bot.cuff) {
        const e = n.slice(-5)
        limb(pen, e, () => W(1, 1) + 1.2, light(look.colors.bottom, 0.25), 'cloth', { open: 0, shade: 0, end: 0.22 })
      }
      // Cloth breaks where the leg bends and where it lands on the shoe.
      const F = (a, c, o = 0.6) => pen.detail(smooth([a, mid(a, c, 0.5), c], false), look.colors.bottom, o, { role: 'cloth' }),
        bend = p['leg' + k][0] - p['leg' + k][1],
        [H] = pts,
        d = dist(H, K) || 1,
        n1 = [-(K[1] - H[1]) / d, (K[0] - H[0]) / d],
        q = (u, v, P = K) => [P[0] + n1[0] * u * L + ((K[0] - H[0]) / d) * v * L, P[1] + n1[1] * u * L + ((K[1] - H[1]) / d) * v * L]
      if (Math.abs(bend) > 30) {
        const z = bend > 0 ? s : -s
        F(q(z * 12, -3), q(-z * 1, -9))
        F(q(z * 11, 3), q(-z * 2, 1))
      }
      if (bot.len > 0.9 && !bot.cuff && Math.abs(bend) < 60) {
        F([A[0] - 9 * L, A[1] - 13 * L], [A[0] + 1 * L, A[1] - 10 * L], 0.5)
        F([A[0] + 9 * L, A[1] - 20 * L], [A[0] + 1 * L, A[1] - 17 * L], 0.5)
      }
    }
  }
  // An arm is two solid pieces, the upper arm and the forearm, that melt together at the elbow. When it bends, the forearm
  // is the piece in front, and the line of its inner side goes on over the upper arm: that line is the fold of the elbow.
  const arm = (k, again) => {
    if (heldName === 'guitar' && k === 'L') {
      const e = b.arms.L.pts[2]
      pen.in(at(move(e[0] + 16 * L, e[1] + 2 * L), scale((L / st.limb) * 1.15)), () => drawProp(pen, 'guitar', look, {}))
    }
    const s = k === 'L' ? -1 : 1,
      q = b.arms[k],
      [S, E, D] = q.pts,
      melt = z(k) === 'back' || z(k) === 'behind' ? null : body,
      fem = look.sex === 'female' ? 0.92 : 1
    const sleeve = bare ? 0 : top.sleeve,
      short = sleeve < 0.6,
      loose = (top.loose ?? 2.6) * L,
      held = typeof holding === 'string' ? (k === 'R' ? holding : null) : holding?.[k === 'L' ? 'left' : 'right']
    const arc = Math.atan2(E[1] - S[1], E[0] - S[0]),
      arc2 = Math.atan2(D[1] - E[1], D[0] - E[0]),
      bend = ((((arc2 - arc) * 180) / Math.PI + 540) % 360) - 180,
      inner = bend > 0 ? -1 : 1
    // p goes from 0 (shoulder) to .53 (elbow) to 1 (wrist), for any length the arm has on the page.
    const flesh = (p, d) => ARM[d === s ? 0 : 1](p) * L * fem,
      straight = (A, B, from = 0, to = 1) => Array.from({ length: 25 }, (_, i) => mid(A, B, lerp(from, to, i / 24)))
    const cloth = (p, d) =>
      flesh(p, d) +
      loose *
        (short
          ? 0.3 + p * 1.7
          : p < 0.53
            ? 0.5 + 0.3 * Math.sin((p / 0.53) * Math.PI)
            : 0.52 + 0.28 * Math.sin(((p - 0.53) / 0.47) * Math.PI) + (top.flare ?? 0) * (p - 0.53) * 2.6)
    const upper = (w, to = 1, endCap = 1) => {
      const line = straight(S, E, 0, to),
        B = band(line, (t, d) => w(t * to * 0.53, d), [1, endCap]),
        [n, n2, n3] = B.sides,
        along = i => (i < n ? i / (n - 1) : i < n2 ? 1 : i < n3 ? 1 - (i - n2) / (n - 1) : 0),
        ramp = i => clamp((along(i) * to - 0.24) * 5, 0, 1)
      return {
        pts: B.pts,
        weights: B.pts.map((p, i) => (melt && inside(mid(p, S, 0.04), melt) ? ramp(i) : melt || i < n3 ? 1 : 0)),
        soft: B.pts.map((_, i) => clamp(along(i) * to * 2.6 - 0.5, 0, 1))
      }
    }
    const fore = (w, from = 0, to = 1, endCap = 1, startCap = 1) => {
      const line = straight(E, D, from, to),
        B = band(line, (t, d) => w(0.53 + (from + t * (to - from)) * 0.47, d), [startCap, endCap]),
        [n, n2, n3] = B.sides,
        along = i => (i < n ? i / (n - 1) : i < n2 ? 1 : i < n3 ? 1 - (i - n2) / (n - 1) : 0)
      return {
        pts: B.pts,
        soft: B.pts.map((_, i) => clamp(along(i) * 3 - 0.2, 0, 1)),
        along,
        sideOf: d => (d > 0 ? B.pts.slice(0, n) : B.pts.slice(n2, n3).reverse())
      }
    }
    const both = (w, to, c, role, endCap) => {
      const U = upper(w),
        F = fore(w, 0, to, endCap),
        parts = [U, F]
      if (Math.abs(bend) > 35) {
        const r = w(0.53, 1) * 0.92,
          o = [Math.cos(arc) - Math.cos(arc2), Math.sin(arc) - Math.sin(arc2)],
          l = Math.hypot(...o) || 1
        parts.splice(1, 0, { pts: ellipse(E[0] + (o[0] / l) * 2.2 * L, E[1] + (o[1] / l) * 2.2 * L, r, r, 22), shade: 0 })
      } // the tip of the elbow bone
      pen.group(parts, { color: c, role })
      foldLine(U, F, w, c, role)
    }
    const foldLine = (U, F, w, c, role) => {
      if (Math.abs(bend) < 24) return
      const r = w(0.53, 1),
        line = F.sideOf(inner).filter(p => inside(p, U.pts) && dist(p, E) > r * 1.02)
      if (line.length > 2) pen.stroke(line, 1.05, { taper: [0.05, 1] })
      if (role !== 'cloth') return
      // Cloth: short folds that leave the inner corner and die before the outside of the elbow.
      const C = line[line.length - 1] ?? F.sideOf(inner).find(p => !inside(p, U.pts)) ?? E,
        back = Math.atan2(E[1] - C[1], E[0] - C[0]),
        reach = (dist(C, E) + r) * 0.5
      for (const [turnBy, len] of Math.abs(bend) > 120
        ? [[-0.42 * inner, 0.8]]
        : [
            [0.55, 0.95],
            [-0.55, 0.95],
            [0, 0.7]
          ]) {
        const h = back + turnBy,
          g = [C[0] + Math.cos(h) * reach * 0.16, C[1] + Math.sin(h) * reach * 0.16]
        pen.detail(
          [
            g,
            [
              g[0] + Math.cos(h) * reach * len * 0.55 - Math.sin(h) * turnBy * 1.5,
              g[1] + Math.sin(h) * reach * len * 0.55 + Math.cos(h) * turnBy * 1.5
            ],
            [g[0] + Math.cos(h) * reach * len, g[1] + Math.sin(h) * reach * len]
          ],
          c,
          0.6,
          { role: 'cloth', taper: [1, 0.05] }
        )
      }
    }
    // The hand
    const hs = L * 1.2 * (look.sex === 'female' ? 0.94 : 1) * (st.head > 1.3 ? 1.1 : 1) * (st.glove ? 1.25 : 1),
      flip = Math.cos(rad(q.angle)) < -0.05 ? -1 : 1,
      hangs = q.hand === 'relaxed' && Math.sin(rad(q.angle)) > 0.72,
      hm = at(move(...D), turn(q.angle), scale(hs, hs * flip * (hangs ? -1 : 1)))
    const hand = () => {
      if (q.hand === 'pocket') pocket()
      else if (q.hand !== 'none')
        pen.in(hm, () => drawHand(pen, q.hand, look.gloves ?? (robot ? '#cfd6de' : skin), { glove: st.glove && !look.gloves }))
    }
    // The hand is inside: the cloth covers the end of the arm, and the edge of the pocket is a line.
    const pocket = () => {
      const c = top.skirt || top.coat ? look.colors.top : look.colors.bottom,
        a = rad(q.angle),
        x = [Math.cos(a), Math.sin(a)],
        n = [-x[1], x[0]],
        at2 = (u, v) => [D[0] + x[0] * u * L + n[0] * v * L, D[1] + x[1] * u * L + n[1] * v * L]
      if (top.skirt || top.coat || bot.len > 0.2 || bot.skirt) {
        pen.shape(smooth([at2(-3, -11), at2(-1, 0), at2(-3, 11), at2(9, 11), at2(12, 0), at2(9, -11)]), c, {
          role: 'cloth',
          shade: 0,
          line: 0
        })
        pen.stroke(smooth([at2(-4, -12), at2(-1, 0), at2(-4, 12)], false), 0.8, { taper: [0.6, 0.6] })
      }
    }
    const thing = () => {
      if (held && held !== 'guitar') {
        const g = apply(hm, [13, 0])
        pen.in(at(move(...g), scale((L / st.limb) * (HELD[held]?.scale ?? 1))), () =>
          drawProp(pen, held, look, { angle: q.angle, pose: poseName })
        )
      }
    }
    const ends = () => {
      const front = HELD[held]?.front
      if (!front) thing()
      hand()
      if (front) thing()
    }
    const metal = robot ? '#aab4bf' : skin,
      mrole = robot ? 'prop' : 'skin',
      c = top.sleeveColor?.(look) ?? look.colors.top,
      cuffC = top.cuffColor?.(look) ?? light(look.colors.top, 0.2)

    if (q.depth && !back && !held && q.hand === 'fist') {
      const projected = (p, d) => (p < sleeve ? cloth(p, d) : flesh(p, d)) * (1 + q.depth * p * 1.36)
      const upperColor = sleeve ? c : metal
      pen.group([upper(projected)], { color: upperColor, role: sleeve ? 'cloth' : mrole })
      pen.group([fore(projected)], { color: short ? metal : c, role: short ? mrole : 'cloth' })
      const near = L * (1 + 1.54 * q.depth)
      pen.in(at(move(...D), turn(14 * s), scale(s * near, near)), () => drawKnuckles(pen, look.gloves ?? metal))
      return
    }
    if (again) {
      // Only the forearm and the hand, over the hood.
      if (st.noodle) return ends()
      const w = sleeve > 0.6 ? cloth : flesh,
        F = fore(w, 0.12, sleeve > 0.6 ? 0.92 : 1, 1)
      pen.group([{ ...F, weights: F.pts.map((_, i) => clamp(F.along(i) * 4 - 0.3, 0, 1)) }], {
        color: sleeve > 0.6 ? c : metal,
        role: sleeve > 0.6 ? 'cloth' : mrole
      })
      if (sleeve <= 0.6) return ends()
    }
    if (st.noodle) {
      // Rubber arms have no elbow.
      const line = curveOf(q.pts, true),
        W = (t, d) => flesh(t, d),
        limit = Math.min(0.95, sleeve)
      if (sleeve < 0.9) limb(pen, line, W, metal, mrole, { melt, open: 0.16 })
      ends()
      if (sleeve > 0) {
        limb(pen, part(line, 0, limit), (t, d) => W(t * limit, d) + loose * 0.7, c, 'cloth', { melt, open: 0.17, end: 0.22 })
        if (top.cuff)
          limb(pen, part(line, limit - 0.06, limit), (t, d) => W(limit, d) + loose, cuffC, 'cloth', { open: 0, shade: 0, end: 0.25 })
      }
      return
    }
    if (!again && (short || robot)) {
      both(flesh, 1, metal, mrole, 1)
      ends()
      if (sleeve > 0) {
        const to = Math.min(0.9, sleeve / 0.53),
          U = upper(cloth, to, 0.3)
        pen.group([U], { color: c, role: 'cloth' })
        const g = mid(S, E, to - 0.1),
          r = cloth(to * 0.53, 1) * 0.92,
          n = [-Math.sin(arc), Math.cos(arc)]
        pen.detail(
          smooth(
            [
              [g[0] + n[0] * r, g[1] + n[1] * r],
              [g[0] + Math.cos(arc) * 1.6 * L, g[1] + Math.sin(arc) * 1.6 * L],
              [g[0] - n[0] * r, g[1] - n[1] * r]
            ],
            false
          ),
          c,
          0.45,
          { role: 'cloth', taper: [1, 1] }
        )
        // Folded: the forearm and the hand are in front of the sleeve, not under it.
        if (Math.abs(bend) > 88) {
          const F = fore(flesh)
          pen.group(
            [
              {
                ...F,
                weights: F.pts.map(
                  (p, i) =>
                    clamp((F.along(i) - 0.12) * 6, 0, inside(p, U.pts) ? 1 : 0) ||
                    (inside(p, U.pts) ? 0 : dist(p, E) > flesh(0.53, 1) * 1.1 ? 1 : 0)
                )
              }
            ],
            { color: metal, role: mrole }
          )
          ends()
        }
      }
      return
    }
    // Long sleeves: the sleeve, then the hand, then the end of the sleeve again, so the hand always comes out of it.
    const to = clamp((sleeve - 0.53) / 0.47, 0.2, 0.96),
      end = top.flare ? 0.3 : 0.22
    if (!again) {
      if (sleeve < 0.9) both(flesh, 1, skin, 'skin', 1)
      both(cloth, to, c, 'cloth', end)
    }
    ends()
    const tip = fore(cloth, Math.max(0, to - 0.3), to, end, 0)
    pen.group([{ ...tip, weights: tip.pts.map((_, i) => clamp(tip.along(i) * 4 - 0.8, 0, 1)), soft: undefined }], {
      color: c,
      role: 'cloth'
    })
    if (top.cuff) {
      const u = fore((p, d) => cloth(p, d) + loose * 0.12, to - 0.13, to + 0.02, 0.25, 0.25)
      pen.group([{ pts: u.pts }], { color: cuffC, role: 'cloth', shade: 0, line: 0.85 })
    }
  }
  const order = [
      ['L', -1],
      ['R', 1]
    ]
      .sort((x, y) => (b.arms[x[0]].order ?? 0) - (b.arms[y[0]].order ?? 0))
      .map(x => x[0]),
    zone = k => (b.arms[k].back ? 'back' : b.arms[k].over ? 'front' : 'mid')
  if (back) for (const k of order) if (!b.arms[k].back) b.arms[k].z = 'behind'
  const z = k => b.arms[k].z ?? zone(k)
  const cape = () => {
    if (look.cape) {
      const c = look.capeColor ?? look.accent,
        f = p.air || poseName === 'run' ? 1 : 0
      const pts = smooth([
        b.T(-0.7, 0.97),
        b.T(0.7, 0.97),
        [b.T(1.1, 0.3)[0] + (f ? -20 : 8), b.T(1, 0.3)[1]],
        [f ? -b.sh * 2.6 : b.sh * 1.25, f ? b.hip[1] + 10 : Math.min(-14, b.hip[1] + b.leg[0] * 1.1)],
        [f ? -b.sh * 3.1 : 0, f ? b.hip[1] - 36 : Math.min(-8, b.hip[1] + b.leg[0] * 1.2)],
        [f ? -b.sh * 3 : -b.sh * 1.35, f ? b.hip[1] - 70 : Math.min(-14, b.hip[1] + b.leg[0] * 1.1)],
        [b.T(-1.1, 0.3)[0] - 8, b.T(-1, 0.3)[1]]
      ])
      pen.shape(pts, c, { role: 'cloth' })
      for (const u of [-0.5, 0, 0.5])
        pen.detail(smooth([b.T(u, 0.3), [b.T(u, 0)[0] + (f ? -40 : u * 10), b.hip[1] + (f ? 0 : b.leg[0] * 0.8)]], false), c, 0.7, {
          role: 'cloth'
        })
    }
  }

  const neckW =
    (look.sex === 'male' ? (look.build === 'strong' || look.build === 'heavy' ? 16 : 12.6) : 9.6) *
    (0.4 + 0.6 * L) *
    (look.age === 'child' || look.age === 'baby' ? 0.8 : 1)
  const body = bare || look.species === 'ghost' ? null : trunk(b, top)
  const draw = () => {
    if (!back) {
      cape()
      pen.in(b.HM, () => drawHead(pen, look, ex, Y, { layer: 'behind', rand: rng(look.id + 'hair') }))
    }
    drawTail(pen, look, b)
    if (look.backpack && !back)
      for (const s of [-1, 1])
        pen.shape(smooth([b.T(s * 0.6, 0.92), b.T(s * 1.28, 0.8), b.T(s * 1.3, 0.2), b.T(s * 0.6, 0.1)]), look.accent2, { role: 'cloth' })
    for (const k of order) if (z(k) === 'back' || z(k) === 'behind') arm(k)
    if (bare) {
      const c = skin
      const pts = smooth([
        b.T(-0.7, 0.95),
        b.T(0.7, 0.95),
        b.T(1.15, 0.5),
        b.T(1.3, 0),
        [b.hi * 1.25, -30],
        [b.hi * 0.8, -14, 1],
        [b.hi * 0.4, -34],
        [0, -14, 1],
        [-b.hi * 0.4, -34],
        [-b.hi * 0.8, -14, 1],
        [-b.hi * 1.25, -30],
        b.T(-1.3, 0),
        b.T(-1.15, 0.5)
      ])
      pen.shape(pts, c, { role: 'skin' })
    } else {
      const seat = (drop, line) =>
        pen.shape(
          smooth([
            b.T(-0.8, 0.04),
            b.T(0.8, 0.04),
            b.T(0.92, -0.1),
            [b.legs.R[0][0] + 5 * L, b.legs.R[0][1] + 8],
            [(b.legs.L[0][0] + b.legs.R[0][0]) / 2, b.hip[1] + drop * L],
            [b.legs.L[0][0] - 5 * L, b.legs.L[0][1] + 8],
            b.T(-0.92, -0.1)
          ]),
          look.colors.bottom,
          { role: 'cloth', shade: 0, line }
        )
      if (bot.len > 0 && !bot.skirt && !p.floor) seat(26, 1)
      if (p.toes) {
        leg('R')
        leg('L')
      } else {
        leg('L')
        leg('R')
      }
      if (bot.len > 0 && !bot.skirt && !p.floor) seat(15, 0)
      if (look.neck !== false)
        limb(pen, [b.T(0, 0.93), mid(b.neck, b.head, 0.5)], t => neckW * (1.14 - 0.3 * Math.sin(t * 2.4)), skin, 'skin', {
          open: 0,
          shade: 0
        })
      if (look.neck !== false && st.shade && !st.negative) {
        const c = mid(b.neck, b.head, 0.22),
          w = 11 * L
        pen.clip(band([b.T(0, 0.93), mid(b.neck, b.head, 0.5)], () => neckW).pts, () =>
          pen.blot(
            ellipse(c[0] - 2, c[1] - 6 - b.neckLen * 0.2, w * 1.6, 11 * L),
            st.shade.kind === 'cel' ? dark(skin, 0.28) : st.shade.kind === 'solid' ? st.ink : dark(skin, 0.3),
            st.shade.kind === 'cel' || st.shade.kind === 'solid' ? 1 : 0.5,
            'raw'
          )
        )
      }
      drawTop(pen, look, b, { back, top, bot })
    }
    if (back) cape()
    for (const k of order) if (z(k) === 'mid') arm(k)
    if (top.neck === 'hood' && !bare && !back && order.some(k => z(k) === 'mid')) {
      drawHood(pen, b, top.color && !look.set.top ? top.color : look.colors.top)
      for (const k of order) if (z(k) === 'mid' && /heart|chest/.test(b.arms[k].to)) arm(k, true)
    }
    if (look.scarf) {
      const c = look.scarf
      pen.shape(smooth([b.T(0.25, 0.98), b.T(0.62, 0.9), b.T(0.7, 0.55), b.T(0.35, 0.5)]), c, { role: 'cloth' })
      pen.shape(smooth([b.T(-0.72, 0.97), b.T(0, 0.84), b.T(0.72, 0.97), b.T(0.5, 1.12), b.T(0, 1.06), b.T(-0.5, 1.12)]), c, {
        role: 'cloth',
        shade: 0.5
      })
    }
    pen.in(b.HM, () => drawHead(pen, look, ex, Y, { back, rand: rng(look.id + 'hair'), glasses: true }))
    for (const k of order) if (z(k) === 'front') arm(k)
  }
  if (silhouette) {
    const keep = pen.style
    pen.style = {
      ...keep,
      fill: 'flat',
      shade: null,
      line: 0,
      passes: 1,
      wobble: 0,
      rim: false,
      lines: 'color',
      color: () => (silhouette === true ? keep.ink : silhouette),
      ink: silhouette === true ? keep.ink : silhouette,
      blush: false,
      negative: true
    }
    pen.in(spin, draw)
    pen.style = keep
  } else pen.in(spin, draw)
  const M = mul(pen.m, spin),
    H = (x, y) => apply(mul(M, b.HM), [x, y])
  return {
    mouth: H(st.dramatic && inProfile(look, Y) ? Math.sign(Y) * 0.66 : Y * 0.37, 0.66),
    head: H(0, 0),
    crown: H(0, -1.1),
    headR: b.R * size(M),
    headBox: box([H(-1.1, -1.25), H(1.1, -1.25), H(1.1, 1.05), H(-1.1, 1.05)]),
    ex,
    hands: ['L', 'R'].map(k => apply(M, b.arms[k].pts[2])),
    chest: apply(M, b.T(0, 0.6)),
    HM: mul(M, b.HM)
  }
}

function drawTail(pen, look, b) {
  const t = look.tail
  if (!t) return
  const [x, y] = [b.hip[0] - b.hi * 0.6, b.hip[1] - 6],
    c = look.skin,
    L = b.limb
  if (t === 'puff') return void pen.shape(scallop(ellipse(x - 12, y, 15, 14), 8, 3), light(c, 0.4), { role: 'skin' })
  if (t === 'curl')
    return void pen.stroke(
      smooth(
        [
          [x, y],
          [x - 16, y - 4],
          [x - 22, y - 16],
          [x - 12, y - 20],
          [x - 12, y - 8],
          [x - 28, y - 8]
        ],
        false
      ),
      2.4,
      { color: dark(c, 0.15), role: 'skin' }
    )
  const line = smooth(
      [
        [x + 14, y],
        [x - 26, y + 8],
        [x - 52, y - 16],
        [x - 48, y - 54],
        [x - 62, y - 76]
      ],
      false
    ),
    w =
      {
        cat: () => 6.5,
        dog: s => 9 * (1 - s * 0.45),
        fox: s => 6 + 17 * Math.sin(Math.min(1, s * 1.08) * 2.9),
        thin: s => 3.6 * (1 - s * 0.5),
        lion: () => 4.5,
        dragon: s => 15 * (1 - s * 0.9)
      }[t] ?? (() => 6)
  pen.shape(band(line, q => Math.max(0.6, w(q)) * L).pts, c, { role: 'skin' })
  if (t === 'fox')
    pen.shape(
      smooth([
        [x - 56, y - 52],
        [x - 38, y - 58],
        [x - 62, y - 86, 1],
        [x - 68, y - 62]
      ]),
      '#ffffff',
      { role: 'skin', line: 0, shade: 0 }
    )
  if (t === 'lion') pen.shape(scallop(ellipse(x - 62, y - 78, 10, 12), 7, 4, true), look.hair.color, { role: 'hair' })
}
function drawShoe(pen, look, back) {
  const c = look.colors.shoes,
    k = look.shoes,
    sole = lum(c) > 0.75 ? dark(c, 0.5) : '#f7f3ec'
  if (k === 'barefoot') {
    pen.shape(
      smooth([
        [-9, -8],
        [7, -8],
        [18, 0],
        [25, 5],
        [23, 11],
        [-8, 11],
        [-11, 3]
      ]),
      look.skin,
      { role: 'skin' }
    )
    for (const x of [17, 20.5])
      pen.stroke(
        [
          [x, 6],
          [x + 0.5, 10]
        ],
        0.5
      )
    return
  }
  if (k === 'heels') {
    pen.shape(
      [
        [-9, 0],
        [-5, 0],
        [-6, 12],
        [-9, 12]
      ],
      c,
      { role: 'cloth', shade: 0 }
    )
    pen.shape(
      smooth([
        [-10, -9],
        [2, -6],
        [15, 4],
        [26, 8],
        [25, 12],
        [12, 11],
        [0, 5],
        [-9, 3]
      ]),
      c,
      { role: 'cloth' }
    )
    return
  }
  if (k === 'sandals') {
    pen.shape(
      smooth([
        [-9, -8],
        [7, -8],
        [18, 0],
        [24, 5],
        [22, 9],
        [-8, 9],
        [-11, 3]
      ]),
      look.skin,
      { role: 'skin' }
    )
    pen.shape(round(-12, 8, 38, 4.5, 2), c, { role: 'cloth', shade: 0 })
    pen.stroke(
      [
        [2, -6],
        [14, 8]
      ],
      2,
      { color: c, role: 'cloth', taper: [1, 1] }
    )
    return
  }
  pen.shape(
    smooth(
      [
        [-10, -9],
        [8, -9],
        [15, -2],
        [27, 2],
        [30, 9],
        [26, 12],
        [-9, 12],
        [-12, 4]
      ],
      true,
      5
    ),
    c,
    { role: 'cloth' }
  )
  if (k === 'sneakers') {
    pen.shape(
      smooth(
        [
          [-12, 7],
          [10, 8.5],
          [30, 6.5],
          [30, 12],
          [-10, 12.5]
        ],
        true,
        4
      ),
      sole,
      { role: 'cloth', shade: 0, line: 0.7 }
    )
    for (const x of [9, 14])
      pen.detail(
        [
          [x, -5 + (x - 9) * 0.7],
          [x + 4, -8 + (x - 9) * 0.9]
        ],
        c,
        0.8,
        { role: 'cloth' }
      )
  } else
    pen.detail(
      [
        [-10, 8.5],
        [29, 8.5]
      ],
      c,
      0.8,
      { role: 'cloth' }
    )
}
