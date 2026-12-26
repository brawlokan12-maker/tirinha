// Things. HELD fit in a hand: 0,0 is the grip, y goes down. OBJECTS stand on the floor: 0,0 is where they touch it.
import { smooth, ellipse, band, dark, light, round, rect, star, heart, scallop, at, move, turn, scale, rad } from './geom.js'
const S = (...p) => smooth(p, true, 5),
  up = { a: [18, 104], hand: 'grip' },
  high = { a: [30, 138], hand: 'grip' },
  low = { a: [14, 10], hand: 'grip' },
  palm = { a: [22, 92], hand: 'palm' }
export const HELD = {
  phone: {
    arm: up,
    draw: P => {
      P(round(-9, -30, 18, 36, 4), '#2b2d3a')
      P(round(-6.5, -26.5, 13, 26, 1.5), '#9fdcff', { shade: 0, line: 0 })
    }
  },
  cup: {
    arm: up,
    draw: (P, s) => {
      P(
        [
          [-11, -15],
          [11, -15],
          [9, 11],
          [-9, 11]
        ],
        '#ffffff'
      )
      P(
        [
          [-11, -7],
          [11, -7],
          [10, 3],
          [-10, 3]
        ],
        '#e2574c',
        { line: 0, shade: 0 }
      )
      s(
        smooth(
          [
            [11, -10],
            [19, -9],
            [18, 2],
            [10, 4]
          ],
          false
        ),
        1.2
      )
      for (const x of [-4, 4])
        s(
          smooth(
            [
              [x, -20],
              [x + 3, -26],
              [x - 2, -32],
              [x + 2, -39]
            ],
            false
          ),
          0.7
        )
    }
  },
  coffee: {
    arm: up,
    draw: P => {
      P(
        [
          [-10, -20],
          [10, -20],
          [8, 13],
          [-8, 13]
        ],
        '#fdf8ef'
      )
      P(
        [
          [-10, -9],
          [10, -9],
          [9, 5],
          [-9, 5]
        ],
        '#8a5a3a',
        { line: 0, shade: 0 }
      )
      P(round(-11.5, -25, 23, 6, 2), '#3a2f2c', { shade: 0 })
    }
  },
  glass: {
    arm: up,
    draw: P => {
      P(
        [
          [-9, -20],
          [9, -20],
          [7, 11],
          [-7, 11]
        ],
        '#dff3ff'
      )
      P(
        [
          [-8, -10],
          [8, -10],
          [7, 10],
          [-7, 10]
        ],
        '#ff9f43',
        { line: 0, shade: 0 }
      )
    }
  },
  book: {
    arm: up,
    front: 1,
    draw: (P, s) => {
      P(
        [
          [-32, -29],
          [0, -23],
          [0, 14],
          [-32, 8]
        ],
        '#d9534f'
      )
      P(
        [
          [32, -29],
          [0, -23],
          [0, 14],
          [32, 8]
        ],
        '#d9534f'
      )
      P(
        [
          [-28, -31],
          [0, -25],
          [0, 10],
          [-28, 4]
        ],
        '#fffaf0',
        { shade: 0 }
      )
      P(
        [
          [28, -31],
          [0, -25],
          [0, 10],
          [28, 4]
        ],
        '#fffaf0',
        { shade: 0 }
      )
    },
    back: 1
  },
  newspaper: {
    arm: up,
    front: 1,
    draw: (P, s) => {
      P(
        [
          [-34, -42],
          [0, -37],
          [34, -42],
          [34, 12],
          [0, 17],
          [-34, 12]
        ],
        '#f2efe6'
      )
      for (let i = 0; i < 5; i++)
        for (const k of [-1, 1])
          s(
            [
              [k * 5, -21 + i * 6.4],
              [k * 29, -25 + i * 6.4]
            ],
            0.45
          )
      s(
        [
          [-28, -33],
          [-6, -29.5]
        ],
        1.8
      )
      s(
        [
          [0, -36],
          [0, 16]
        ],
        0.6
      )
    }
  },
  letter: {
    arm: up,
    draw: (P, s) => {
      P(rect(-17, -20, 34, 23), '#fff8e8')
      s(
        [
          [-17, -20],
          [0, -6],
          [17, -20]
        ],
        0.8
      )
      P(heart(0, -6, 5), '#e8425a', { shade: 0, line: 0.5 })
    }
  },
  paper: {
    arm: up,
    draw: (P, s) => {
      P(
        [
          [-13, -31],
          [14, -29],
          [12, 5],
          [-14, 3]
        ],
        '#ffffff'
      )
      for (let i = 0; i < 4; i++)
        s(
          [
            [-8, -23 + i * 6],
            [8, -22 + i * 6]
          ],
          0.5
        )
    }
  },
  flower: {
    arm: high,
    draw: (P, s) => {
      s(
        [
          [0, 14],
          [1, -26]
        ],
        1.4
      )
      P(S([1, -8], [12, -16], [14, -8], [6, -3]), '#4caf6a', { shade: 0 })
      for (let i = 0; i < 6; i++)
        P(ellipse(1 + Math.cos(i * 1.047) * 8.5, -33 + Math.sin(i * 1.047) * 8.5, 6.6, 6.6, 14), '#ff6f91', { shade: 0, line: 0.7 })
      P(ellipse(1, -33, 6, 6, 14), '#ffd23f', { shade: 0, line: 0.6 })
    }
  },
  bouquet: {
    arm: up,
    draw: P => {
      for (const [x, y, c] of [
        [-13, -30, '#ff6f91'],
        [12, -31, '#ffb84d'],
        [0, -39, '#ff5a5f'],
        [-5, -26, '#c77dff'],
        [7, -24, '#ff8fab']
      ])
        P(scallop(ellipse(x, y, 9, 9), 7, 3), c, { shade: 0.4, line: 0.8 })
      P(
        [
          [-17, -23],
          [17, -23],
          [5, 15],
          [-5, 15]
        ],
        '#fdf0d5'
      )
    }
  },
  gift: {
    arm: palm,
    grip: false,
    draw: P => {
      P(rect(-17, -34, 34, 28), '#4aa3df')
      P(rect(-4, -34, 8, 28), '#ffd23f', { shade: 0, line: 0.5 })
      P(rect(-20, -40, 40, 9), '#64b5ea')
      for (const k of [-1, 1]) P(S([0, -41], [k * 12, -52], [k * 15, -42]), '#ffd23f', { shade: 0 })
    }
  },
  balloon: {
    arm: high,
    force: 1,
    draw: (P, s) => {
      s(
        smooth(
          [
            [0, 6],
            [4, -25],
            [-3, -52],
            [2, -78]
          ],
          false
        ),
        0.6
      )
      P(S([2, -80], [-20, -100], [-21, -122], [2, -138], [25, -122], [24, -100]), '#ff5a5f')
      P(
        [
          [2, -82],
          [-3, -75],
          [7, -75]
        ],
        '#ff5a5f',
        { shade: 0 }
      )
    }
  },
  umbrella: {
    arm: high,
    force: 1,
    scale: 1.3,
    draw: (P, s) => {
      s(
        [
          [0, 26],
          [0, -70]
        ],
        1.6
      )
      const n = [-62, -37, -12.5, 12.5, 37, 62]
      P(
        smooth([
          [-62, -58, 1],
          [-48, -92],
          [0, -114],
          [48, -92],
          [62, -58, 1],
          [49, -64],
          [37, -57, 1],
          [24, -64],
          [12.5, -57, 1],
          [0, -64],
          [-12.5, -57, 1],
          [-24, -64],
          [-37, -57, 1],
          [-49, -64]
        ]),
        '#e2574c'
      )
      for (const x of n.slice(1, -1))
        s(
          smooth(
            [
              [x, -58],
              [x * 0.7, -90],
              [0, -113]
            ],
            false
          ),
          0.7
        )
      s(
        smooth(
          [
            [0, 24],
            [2, 33],
            [10, 32],
            [11, 26]
          ],
          false
        ),
        1.6
      )
    }
  },
  guitar: { arm: { to: 'belly', hand: 'relaxed', x: 14, y: 4 }, front: 0, big: 1, draw: (P, s) => {} },
  mic: {
    arm: { to: 'mouth', hand: 'grip', x: 13, y: 13, over: 1 },
    draw: P => {
      P(
        [
          [-4, -8],
          [4, -8],
          [3, 24],
          [-3, 24]
        ],
        '#2b2d3a'
      )
      P(ellipse(0, -14, 8.5, 9), '#9aa3b0')
    }
  },
  sword: {
    arm: high,
    along: 1,
    draw: P => {
      P(
        [
          [-4.5, -14],
          [4.5, -14],
          [4.5, -84],
          [0, -96],
          [-4.5, -84]
        ],
        '#dfe8f1'
      )
      P(round(-15, -16, 30, 7, 3), '#e0a92e', { shade: 0 })
      P(rect(-3.5, -9, 7, 20), '#7a4a2e')
    }
  },
  wand: {
    arm: high,
    along: 1,
    draw: P => {
      P(
        [
          [-2, 14],
          [2, 14],
          [1.6, -34],
          [-1.6, -34]
        ],
        '#5a3b2a',
        { shade: 0 }
      )
      P(star(0, -41, 12), '#ffd23f', { shade: 0 })
    }
  },
  staff: {
    arm: up,
    draw: P => {
      P(
        [
          [-3.5, 95],
          [3.5, 95],
          [3.5, -88],
          [-3.5, -88]
        ],
        '#8a5a3a'
      )
      P(ellipse(0, -98, 14, 14), '#62d2e8')
    }
  },
  hammer: {
    arm: high,
    along: 1,
    draw: P => {
      P(rect(-3, -36, 6, 50), '#c08a55')
      P(round(-17, -48, 32, 15, 3), '#7d8894')
    }
  },
  wrench: {
    arm: high,
    along: 1,
    draw: P => {
      P(rect(-4, -34, 8, 46), '#9aa6b2')
      P(
        [
          [-12, -54],
          [-5, -52],
          [-5, -44],
          [5, -44],
          [5, -52],
          [12, -54],
          [13, -40],
          [5, -31],
          [-5, -31],
          [-13, -40]
        ],
        '#9aa6b2'
      )
    }
  },
  brush: {
    arm: high,
    along: 1,
    draw: P => {
      P(
        [
          [-2.5, 16],
          [2.5, 16],
          [3, -24],
          [-3, -24]
        ],
        '#c08a55',
        { shade: 0 }
      )
      P(
        [
          [-4, -24],
          [4, -24],
          [4, -32],
          [-4, -32]
        ],
        '#b7c0ca',
        { shade: 0 }
      )
      P(S([-5, -32], [5, -32], [3, -44], [0, -50]), '#e2574c', { shade: 0 })
    }
  },
  magnifier: {
    arm: high,
    along: 1,
    draw: P => {
      P(rect(-3.5, -16, 7, 32), '#5a3b2a')
      P(ellipse(0, -32, 18, 18), '#3b3b48')
      P(ellipse(0, -32, 14, 14), '#cfeefc', { shade: 0, line: 0 })
    }
  },
  camera: {
    arm: up,
    front: 1,
    draw: P => {
      P(round(-20, -20, 40, 27, 4), '#3b3b48')
      P(rect(-8, -26, 16, 7), '#3b3b48', { shade: 0 })
      P(ellipse(0, -6, 10.5, 10.5), '#8a93a0')
      P(ellipse(0, -6, 6.5, 6.5), '#23314a', { shade: 0, line: 0.4 })
    }
  },
  bag: {
    arm: low,
    draw: (P, s) => {
      s(
        smooth(
          [
            [-10, 16],
            [-7, 0],
            [7, 0],
            [10, 16]
          ],
          false
        ),
        1.3
      )
      P(
        [
          [-20, 15],
          [20, 15],
          [24, 55],
          [-24, 55]
        ],
        '#e8a33d'
      )
    }
  },
  briefcase: {
    arm: low,
    draw: (P, s) => {
      s(
        smooth(
          [
            [-8, 12],
            [-7, 0],
            [7, 0],
            [8, 12]
          ],
          false
        ),
        1.6
      )
      P(round(-28, 11, 56, 38, 4), '#7a4a2e')
      P(rect(-4, 24, 8, 7), '#e6b325', { shade: 0 })
      s(
        [
          [-28, 27],
          [-4, 27]
        ],
        0.6
      )
      s(
        [
          [4, 27],
          [28, 27]
        ],
        0.6
      )
    }
  },
  suitcase: {
    arm: low,
    draw: (P, s) => {
      s(
        [
          [-7, 0],
          [-7, 32]
        ],
        1.2
      )
      s(
        [
          [7, 0],
          [7, 32]
        ],
        1.2
      )
      s(
        [
          [-8, 0],
          [8, 0]
        ],
        1.8
      )
      P(round(-24, 28, 48, 62, 6), '#3d8f86')
      for (const x of [-12, 0, 12])
        s(
          [
            [x, 36],
            [x, 82]
          ],
          0.6
        )
    }
  },
  basket: {
    arm: low,
    draw: (P, s) => {
      s(
        smooth(
          [
            [-20, 24],
            [-12, 0],
            [12, 0],
            [20, 24]
          ],
          false
        ),
        1.5
      )
      P(
        [
          [-24, 23],
          [24, 23],
          [18, 48],
          [-18, 48]
        ],
        '#c98d4b'
      )
      for (const y of [31, 39])
        s(
          [
            [-22, y],
            [22, y]
          ],
          0.6
        )
    }
  },
  bucket: {
    arm: low,
    draw: (P, s) => {
      s(
        smooth(
          [
            [-17, 22],
            [0, -2],
            [17, 22]
          ],
          false
        ),
        1
      )
      P(
        [
          [-19, 20],
          [19, 20],
          [14, 52],
          [-14, 52]
        ],
        '#5aa9d6'
      )
    }
  },
  plate: {
    arm: palm,
    grip: false,
    force: true,
    draw: P => {
      P(S([-38, -17], [-19, -7], [18, -7], [38, -17]), '#a0c6d7', { shade: 0, line: 0.62 })
      P(ellipse(0, -17, 39, 7), '#fff5d6', { shade: 0, line: 0.6 })
      P(ellipse(0, -17, 31, 4), '#74aabe', { shade: 0, line: 0 })
      P(ellipse(0, -16, 27, 3), '#f7eccc', { shade: 0, line: 0 })
    }
  },
  cookiePlate: {
    arm: palm,
    grip: false,
    force: true,
    draw: P => {
      HELD.plate.draw(P)
      P(
        S([-23, -16], [-20, -23], [-13, -26], [-8, -30], [1, -29], [7, -31], [16, -27], [21, -25], [23, -18], [15, -15], [0, -14]),
        '#ba5824',
        { shade: 0, line: 0.65 }
      )
      P(ellipse(0, -23, 20, 6), '#ffbc55', { shade: 0, line: 0 })
      for (const [x, y, r] of [
        [-15, -22, 2],
        [-7, -26, 2.3],
        [0, -21, 3],
        [7, -27, 2],
        [13, -22, 2.7],
        [-9, -18, 1.5],
        [7, -17, 1.6]
      ])
        P(ellipse(x, y, r, r * 0.8), '#351628', { shade: 0, line: 0.37 })
    }
  },
  pizza: {
    arm: palm,
    draw: P => {
      P(
        [
          [-20, -14],
          [22, -20],
          [4, 16]
        ],
        '#ffcf5a'
      )
      P(S([-22, -12], [-18, -20], [20, -27], [25, -19]), '#d18b47', { shade: 0 })
      for (const [x, y] of [
        [-4, -11],
        [9, -13],
        [3, 0]
      ])
        P(ellipse(x, y, 4, 4, 12), '#d9402f', { shade: 0, line: 0.4 })
    }
  },
  burger: {
    arm: palm,
    draw: P => {
      P(S([-19, -4], [19, -4], [16, 6], [-16, 6]), '#e0a052')
      P(round(-20, -11, 40, 7, 3), '#7a3f22', { shade: 0 })
      P(scallop(round(-20, -14, 40, 5, 2), 12, 2.5), '#6cc04a', { shade: 0, line: 0.5 })
      P(S([-19, -14], [-15, -27], [0, -31], [15, -27], [19, -14]), '#e8ad60')
    }
  },
  icecream: {
    arm: up,
    draw: P => {
      P(
        [
          [-9, -14],
          [9, -14],
          [0, 16]
        ],
        '#e0a052'
      )
      P(scallop(ellipse(0, -20, 12, 11), 8, 2), '#ffb3c7')
      P(ellipse(0, -34, 9.5, 9), '#fff3d6')
    }
  },
  cake: {
    arm: palm,
    grip: false,
    draw: P => {
      P(ellipse(0, -8, 27, 5), '#dfe6ee', { shade: 0 })
      P(round(-21, -31, 42, 22, 3), '#ffb3c7')
      P(scallop(round(-21, -34, 42, 8, 3), 12, 2.4), '#ffffff', { shade: 0 })
      P(rect(-1.6, -48, 3.2, 13), '#4aa3df', { shade: 0, line: 0.5 })
      P(S([0, -57], [3, -51], [0, -47], [-3, -51]), '#ffb52e', { shade: 0, line: 0.5 })
    }
  },
  donut: {
    arm: up,
    draw: (P, s) => {
      P(ellipse(0, -9, 15, 15), '#e0a052')
      P(scallop(ellipse(0, -10, 12, 12), 9, 1.5), '#ff8fb1', { shade: 0, line: 0.4 })
      P(ellipse(0, -9, 4.4, 4.4, 14), '#ffffff', { shade: 0, line: 0.6 })
    }
  },
  apple: {
    arm: up,
    draw: (P, s) => {
      P(S([0, -17], [10, -20], [14, -8], [7, 5], [0, 3], [-7, 5], [-14, -8], [-10, -20]), '#e23b3b')
      s(
        [
          [0, -17],
          [3, -26]
        ],
        1
      )
    }
  },
  banana: { arm: up, along: 1, draw: P => P(S([-3, 14], [4, 12], [13, -6], [10, -26], [6, -27], [5, -8]), '#ffd84a') },
  popcorn: {
    arm: up,
    draw: P => {
      P(scallop(ellipse(0, -21, 15, 8), 9, 4), '#fff3c9', { shade: 0.4 })
      P(
        [
          [-15, -18],
          [15, -18],
          [10, 14],
          [-10, 14]
        ],
        '#ffffff'
      )
      for (const x of [-9, 0, 9])
        P(
          [
            [x - 2.6, -18],
            [x + 2.6, -18],
            [x * 0.7 + 1.8, 14],
            [x * 0.7 - 1.8, 14]
          ],
          '#e23b3b',
          { shade: 0, line: 0 }
        )
    }
  },
  pan: {
    arm: up,
    draw: P => {
      P(rect(4, -7, 26, 6), '#3b3b48')
      P(S([28, -11], [72, -11], [68, 3], [32, 3]), '#4a4a58')
    }
  },
  spoon: {
    arm: high,
    along: 1,
    draw: P => {
      P(rect(-2, -30, 4, 44), '#c08a55', { shade: 0 })
      P(ellipse(0, -36, 7, 9.5), '#c08a55')
    }
  },
  knife: {
    arm: up,
    along: 1,
    draw: P => {
      P(rect(-3, -4, 6, 18), '#3b3b48')
      P(
        [
          [-3.5, -4],
          [3.5, -4],
          [3.5, -34],
          [-3.5, -28]
        ],
        '#dfe8f1'
      )
    }
  },
  ball: {
    arm: palm,
    grip: false,
    draw: (P, s) => {
      P(ellipse(2, -22, 17, 17), '#ff8a3d')
      s(
        smooth(
          [
            [-14, -24],
            [2, -19],
            [18, -24]
          ],
          false
        ),
        0.7
      )
      s(
        smooth(
          [
            [2, -39],
            [6, -22],
            [2, -5]
          ],
          false
        ),
        0.7
      )
    }
  },
  soccerBall: {
    arm: palm,
    grip: false,
    draw: P => {
      P(ellipse(2, -22, 17, 17), '#ffffff')
      for (const [x, y, r] of [
        [2, -22, 6],
        [-10, -31, 4],
        [14, -32, 4],
        [-7, -9, 4],
        [12, -9, 4]
      ])
        P(star(x, y, r, 0.81), '#23202c', { shade: 0, line: 0 })
    }
  },
  trophy: {
    arm: high,
    draw: P => {
      for (const k of [-1, 1]) P(ellipse(k * 15, -34, 8, 9, 16), '#e6a817', { shade: 0 })
      P(S([-16, -48], [16, -48], [13, -26], [0, -14], [-13, -26]), '#ffc72e')
      P(rect(-3, -16, 6, 12), '#e6a817', { shade: 0 })
      P(round(-11, -6, 22, 8, 2), '#7a4a2e')
    }
  },
  controller: {
    arm: up,
    front: 1,
    draw: P => {
      P(S([-22, -12], [0, -16], [22, -12], [27, 7], [18, 9], [10, 0], [-10, 0], [-18, 9], [-27, 7]), '#4a4f63')
      for (const [x, y, c] of [
        [13, -8, '#ff5a5f'],
        [18, -4, '#43c06b']
      ])
        P(ellipse(x, y, 2.6, 2.6, 10), c, { shade: 0, line: 0 })
      P(rect(-17, -8, 9, 3), '#ffffff', { shade: 0, line: 0 })
      P(rect(-14, -11, 3, 9), '#ffffff', { shade: 0, line: 0 })
    }
  },
  remote: {
    arm: up,
    along: 1,
    draw: P => {
      P(round(-6, -26, 12, 38, 3), '#2b2d3a')
      P(ellipse(0, -20, 3, 3, 10), '#ff5a5f', { shade: 0, line: 0 })
    }
  },
  key: {
    arm: up,
    draw: P => {
      P(ellipse(0, -14, 8.5, 8.5), '#e6b325')
      P(ellipse(0, -14, 3.6, 3.6, 12), '#ffffff', { shade: 0, line: 0.5 })
      P(
        [
          [-2, 14],
          [2, 14],
          [2, -6],
          [-2, -6]
        ],
        '#e6b325',
        { shade: 0 }
      )
      P(
        [
          [2, 13],
          [9, 13],
          [9, 8],
          [2, 8]
        ],
        '#e6b325',
        { shade: 0 }
      )
    }
  },
  money: {
    arm: up,
    draw: (P, s) => {
      for (const a of [-7, 0, 7])
        P(
          [
            [-19 + a, -22 - a * 0.3],
            [17 + a, -26 + a * 0.3],
            [19 + a, -6 + a * 0.3],
            [-17 + a, -2 - a * 0.3]
          ],
          '#7cc98a',
          { shade: 0 }
        )
      P(ellipse(7, -14, 5.5, 5.5, 14), '#eaf7ec', { shade: 0, line: 0.5 })
    }
  },
  moneyBag: {
    arm: up,
    draw: P => {
      P(S([-6, -26], [6, -26], [20, 0], [16, 16], [-16, 16], [-20, 0]), '#c9a066')
      P(S([-10, -36], [0, -31], [10, -36], [5, -25], [-5, -25]), '#c9a066', { shade: 0 })
      P(star(0, 0, 9), '#ffd23f', { shade: 0, line: 0.5 })
    }
  },
  flashlight: {
    arm: up,
    draw: P => {
      P(rect(-14, -6, 28, 11), '#3b3b48')
      P(
        [
          [14, -9],
          [24, -13],
          [24, 11],
          [14, 8]
        ],
        '#ffc72e'
      )
    }
  },
  torch: {
    arm: high,
    draw: P => {
      P(
        [
          [-4, 22],
          [4, 22],
          [6, -18],
          [-6, -18]
        ],
        '#7a4a2e'
      )
      P(S([0, -58], [10, -38], [13, -24], [0, -15], [-13, -24], [-8, -36]), '#ff8a2e', { shade: 0 })
      P(S([0, -42], [6, -29], [0, -19], [-6, -29]), '#ffe27a', { shade: 0, line: 0 })
    }
  },
  shield: {
    arm: { a: [30, 78], hand: 'fist' },
    front: 1,
    draw: P => {
      P(S([-28, -34], [0, -41], [28, -34], [25, 6], [0, 36], [-25, 6]), '#4a78c4')
      P(star(0, -8, 15), '#ffd23f', { shade: 0 })
    }
  },
  sign: {
    arm: high,
    draw: (P, s) => {
      P(rect(-2.5, -34, 5, 62), '#c08a55', { shade: 0 })
      P(round(-36, -78, 72, 46, 3), '#fffdf5')
    }
  },
  laptop: {
    arm: up,
    front: 1,
    draw: P => {
      P(round(-29, -39, 58, 38, 3), '#aeb8c4')
      P(ellipse(0, -20, 4.5, 4.5, 12), '#eef3f8', { shade: 0, line: 0 })
      P(
        [
          [-32, -1],
          [32, -1],
          [36, 5],
          [-36, 5]
        ],
        '#8c97a4',
        { shade: 0 }
      )
    }
  },
  box: {
    arm: palm,
    grip: false,
    draw: (P, s) => {
      P(rect(-31, -46, 62, 46), '#d2a06a')
      P(rect(-7, -46, 14, 46), '#e8c79b', { shade: 0, line: 0 })
      s(
        [
          [-31, -34],
          [31, -34]
        ],
        0.6
      )
    }
  },
  baby: {
    arm: { to: 'heart', hand: 'relaxed', x: 8, y: 22 },
    draw: (P, s) => {
      P(S([-26, -12], [14, -20], [26, 0], [4, 15], [-24, 8]), '#bfe3f5')
      P(ellipse(-20, -10, 14, 13.5), '#f7cba5')
      s(
        smooth(
          [
            [-27, -9],
            [-24, -7],
            [-21, -9]
          ],
          false
        ),
        0.7
      )
      s(
        smooth(
          [
            [-17, -9],
            [-14, -7],
            [-11, -9]
          ],
          false
        ),
        0.7
      )
    }
  },
  mug: { alias: 'cup' },
  heart: { arm: palm, grip: false, draw: P => P(heart(2, -24, 20), '#ff3b5c') },
  bone: {
    arm: up,
    draw: P =>
      P(
        S(
          [-18, -14],
          [-24, -18],
          [-26, -10],
          [-20, -6],
          [-25, 0],
          [-17, 3],
          [-13, -4],
          [13, -8],
          [18, -1],
          [25, -6],
          [20, -12],
          [24, -18],
          [16, -20],
          [12, -14],
          [-12, -10]
        ),
        '#fbf5e6'
      )
  },
  bomb: {
    arm: palm,
    grip: false,
    draw: (P, s) => {
      P(ellipse(2, -21, 18, 18), '#2b2d3a')
      P(rect(-3, -45, 10, 8), '#4a4f63', { shade: 0 })
      s(
        smooth(
          [
            [2, -45],
            [8, -55],
            [17, -54]
          ],
          false
        ),
        1
      )
      P(star(19, -55, 8, 0.4, 7), '#ffb52e', { shade: 0, line: 0.5 })
    }
  }
}
HELD.mug = HELD.cup
HELD.guitar.draw = (P, s) => {
  P(
    [
      [8, -17],
      [80, -50],
      [83, -43],
      [11, -8]
    ],
    '#7a4a2e'
  )
  P(
    [
      [78, -52],
      [94, -60],
      [98, -50],
      [82, -41]
    ],
    '#4a2d1e'
  )
  P(S([-44, 0], [-30, -18], [-10, -16], [8, -26], [18, -10], [8, 6], [-6, 12], [-14, 28], [-38, 26]), '#d9853b')
  P(ellipse(-9, -3, 8, 8), '#4a2d1e', { shade: 0, line: 0.4 })
  s(
    [
      [-30, 10],
      [80, -46]
    ],
    0.4
  )
  s(
    [
      [-28, 14],
      [82, -43]
    ],
    0.4
  )
}
export function drawProp(pen, name, look, { angle = 0 } = {}) {
  const h = HELD[name]
  if (!h) return
  const P = (pts, c, o = {}) => pen.shape(pts, c, { role: 'prop', ...o }),
    s = (p, w) => pen.stroke(p, w, { taper: [0.6, 0.6] })
  if (h.along) pen.in(turn(clampAngle(angle + 90) * 0.55), () => h.draw(P, s, look))
  else h.draw(P, s, look)
}
const clampAngle = a => ((a + 540) % 360) - 180

// Animals and furniture. Sizes match the characters: an adult is about 330 tall.
const O = {
  dog: (P, s, c = '#c98d56') => {
    const d = dark(c, 0.3)
    s(
      smooth(
        [
          [-52, -62],
          [-72, -78],
          [-70, -98]
        ],
        false
      ),
      4.4,
      c
    )
    for (const x of [-40, 24])
      P(
        band(
          [
            [x + 8, -40],
            [x + 8, -4]
          ],
          () => 7
        ).pts,
        d,
        { shade: 0 }
      )
    P(S([-56, -62], [-30, -74], [20, -72], [42, -60], [36, -34], [-20, -30], [-54, -38]), c)
    for (const x of [-46, 30]) P(S([x - 8, -46], [x + 8, -46], [x + 8, -8], [x + 15, -1], [x - 8, 0]), c, { shade: 0.4 })
    P(S([22, -70], [28, -104], [54, -116], [76, -104], [78, -84], [58, -66], [38, -56]), c)
    P(S([62, -92], [92, -92], [96, -78], [80, -70], [60, -74]), '#fdf0dc', { shade: 0.3 })
    P(ellipse(92, -91, 7, 5.5), '#2a2030', { shade: 0, line: 0, role: 'ink' })
    P(S([36, -112], [48, -116], [46, -84], [36, -72], [26, -82]), d, { shade: 0.4 })
    s.dot(65, -98, 4.2)
    s(
      smooth(
        [
          [74, -76],
          [84, -73],
          [92, -78]
        ],
        false
      ),
      0.8
    )
    P(
      band(
        smooth(
          [
            [30, -66],
            [44, -58],
            [58, -64]
          ],
          false
        ),
        () => 4
      ).pts,
      '#e2453c',
      { shade: 0 }
    )
  },
  cat: (P, s, c = '#8b8fa3') => {
    s(
      smooth(
        [
          [-34, -16],
          [-62, -20],
          [-64, -52],
          [-50, -66]
        ],
        false
      ),
      4.4,
      c
    )
    P(S([-38, -4], [-36, -42], [-12, -66], [14, -58], [24, -28], [22, -2]), c)
    P(S([6, -30], [20, -30], [22, -3], [28, 0], [4, 0]), c, { shade: 0.4 })
    for (const k of [-1, 1])
      P(
        smooth([
          [10 + k * 21, -80, 1],
          [10 + k * 20, -112, 1],
          [10 + k * 4, -96, 1]
        ]),
        c,
        { shade: 0 }
      )
    P(ellipse(10, -78, 29, 24), c)
    for (const k of [-1, 1]) {
      P(ellipse(14 + k * 11, -80, 6.4, 7.4), '#ffe27a', { shade: 0, line: 0.7 })
      s.dot(15 + k * 11, -80, 2.6, 5)
    }
    P(
      [
        [11, -72],
        [19, -72],
        [15, -67]
      ],
      '#f58ca0',
      { shade: 0, line: 0.5 }
    )
    s(
      smooth(
        [
          [6, -63],
          [11, -61],
          [15, -66],
          [19, -61],
          [24, -63]
        ],
        false
      ),
      0.7
    )
    for (const k of [-1, 1])
      for (const y of [-70, -66])
        s(
          [
            [14 + k * 14, y],
            [14 + k * 36, y + (y + 68) * 1.5]
          ],
          0.4
        )
  },
  bird: (P, s, c = '#4aa3df') => {
    P(
      [
        [-20, -20],
        [-40, -26],
        [-38, -12]
      ],
      dark(c, 0.2)
    )
    P(S([-24, -18], [-6, -36], [16, -40], [26, -28], [16, -8], [-10, -6]), c)
    P(S([-14, -22], [4, -24], [2, -12], [-12, -11]), dark(c, 0.2), { shade: 0 })
    P(
      [
        [25, -32],
        [38, -27],
        [24, -23]
      ],
      '#ffb52e',
      { shade: 0 }
    )
    s.dot(16, -30, 2.8)
    s(
      [
        [0, -7],
        [0, 0]
      ],
      1
    )
    s(
      [
        [7, -8],
        [7, 0]
      ],
      1
    )
  },
  chicken: (P, s, c = '#fdf8ee') => {
    for (const x of [-4, 10]) {
      s(
        [
          [x, -20],
          [x, -2]
        ],
        1.6,
        '#f09a2e'
      )
      s(
        [
          [x - 7, 0],
          [x, -4],
          [x + 9, 0]
        ],
        1.4,
        '#f09a2e'
      )
    }
    P(S([-30, -52], [-52, -76], [-44, -48], [-56, -50], [-36, -30]), dark(c, 0.15))
    P(S([-36, -46], [-14, -52], [8, -62], [12, -88], [32, -90], [36, -66], [34, -36], [10, -16], [-20, -20]), c)
    P(S([-22, -42], [2, -46], [6, -32], [-10, -26]), dark(c, 0.1), { shade: 0 })
    P(scallop(ellipse(22, -94, 11, 6), 5, 5), '#e2453c', { shade: 0 })
    P(
      [
        [34, -80],
        [50, -74],
        [34, -70]
      ],
      '#f09a2e',
      { shade: 0 }
    )
    P(ellipse(36, -64, 4.5, 7), '#e2453c', { shade: 0 })
    s.dot(26, -80, 3)
  },
  plant: P => {
    for (const [a, l] of [
      [-50, 58],
      [-25, 74],
      [0, 84],
      [26, 72],
      [52, 56]
    ]) {
      const x = Math.sin(rad(a)) * l,
        y = -34 - Math.cos(rad(a)) * l
      P(S([0, -34], [x * 0.5 - y * 0.0 - 9, (y - 34) * 0.55 - 2], [x, y], [x * 0.5 + 9, (y - 34) * 0.5 + 4]), '#4fa866', { shade: 0.5 })
    }
    P(
      [
        [-24, -40],
        [24, -40],
        [18, 0],
        [-18, 0]
      ],
      '#d9784a'
    )
    P(rect(-27, -46, 54, 10), '#e08a5e', { shade: 0 })
  },
  table: (P, s, c = '#c08a55') => {
    for (const x of [-92, 78]) P(rect(x, -92, 14, 92), dark(c, 0.2), { shade: 0 })
    P(round(-112, -104, 224, 15, 4), c)
  },
  desk: (P, s, c = '#b98556') => {
    P(rect(-116, -96, 58, 96), dark(c, 0.15))
    for (const y of [-84, -48]) {
      P(rect(-108, y, 42, 28), c, { shade: 0, line: 0.7 })
      s(
        [
          [-93, y + 13],
          [-81, y + 13]
        ],
        1.4
      )
    }
    P(rect(94, -96, 12, 96), dark(c, 0.15), { shade: 0 })
    P(round(-124, -108, 248, 14, 3), c)
  },
  chair: (P, s, c = '#d98f4e') => {
    for (const x of [-30, 24]) P(rect(x, -60, 8, 60), dark(c, 0.2), { shade: 0 })
    P(round(-38, -150, 13, 92, 5), c)
    P(round(-40, -68, 80, 13, 5), c)
  },
  sofa: (P, s, c = '#5b8fc7') => {
    P(round(-150, -128, 300, 96, 24), c)
    P(round(-128, -66, 256, 48, 12), light(c, 0.12))
    for (const k of [-1, 1]) P(round(k * 145 - 26, -92, 52, 86, 20), light(c, 0.06))
    s(
      [
        [0, -64],
        [0, -20]
      ],
      0.8
    )
    for (const x of [-130, 118]) P(rect(x, -8, 12, 9), '#5a3b2a', { shade: 0 })
  },
  armchair: (P, s, c = '#c75b5b') => {
    P(round(-62, -140, 124, 108, 26), c)
    P(round(-50, -66, 100, 46, 10), light(c, 0.12))
    for (const k of [-1, 1]) P(round(k * 62 - 19, -92, 38, 86, 16), light(c, 0.06))
  },
  bed: P => {
    P(round(-150, -110, 18, 110, 6), '#8a5a3a')
    P(rect(-136, -46, 270, 32), '#a26d45')
    P(round(-136, -66, 270, 34, 12), '#ffffff')
    P(round(-60, -72, 196, 48, 14), '#6fa8dc')
    P(round(-128, -86, 62, 30, 13), '#fdf6e6')
  },
  stool: (P, s, c = '#c08a55') => {
    for (const k of [-1, 1])
      P(
        [
          [k * 16 - 4, -78],
          [k * 16 + 4, -78],
          [k * 25 + 4, 0],
          [k * 25 - 4, 0]
        ],
        dark(c, 0.2),
        { shade: 0 }
      )
    P(round(-28, -88, 56, 13, 6), c)
  },
  bench: (P, s, c = '#b07a4a') => {
    for (const x of [-88, 76]) P(rect(x, -64, 12, 64), '#4a4f63', { shade: 0 })
    for (const y of [-128, -106, -84]) P(round(-108, y, 216, 15, 4), c, { shade: 0.5 })
    P(round(-114, -66, 228, 14, 4), c)
  },
  lamp: P => {
    P(rect(-3, -230, 6, 226), '#4a4f63', { shade: 0 })
    P(ellipse(0, -4, 27, 7), '#4a4f63', { shade: 0 })
    P(
      [
        [-22, -276],
        [22, -276],
        [42, -218],
        [-42, -218]
      ],
      '#ffdf8a'
    )
  },
  tv: P => {
    P(
      [
        [-14, -70],
        [14, -70],
        [20, -56],
        [-20, -56]
      ],
      '#3b3b48',
      { shade: 0 }
    )
    P(round(-84, -168, 168, 100, 6), '#2b2d3a')
    P(rect(-76, -160, 152, 84), '#8fd0ee', { shade: 0, line: 0 })
    P(rect(-96, -58, 192, 58), '#a26d45')
  },
  computer: P => {
    P(
      [
        [-10, -28],
        [10, -28],
        [14, -4],
        [-14, -4]
      ],
      '#8c97a4',
      { shade: 0 }
    )
    P(round(-24, -6, 48, 6, 2), '#8c97a4', { shade: 0 })
    P(round(-46, -88, 92, 62, 5), '#2b2d3a')
    P(rect(-40, -82, 80, 50), '#9fdcff', { shade: 0, line: 0 })
  },
  box: P => {
    P(rect(-42, -66, 84, 66), '#d2a06a')
    P(rect(-9, -66, 18, 66), '#e8c79b', { shade: 0, line: 0 })
  },
  crate: (P, s) => {
    P(rect(-46, -84, 92, 84), '#b98556')
    for (const y of [-84, -14]) P(rect(-46, y, 92, 14), '#cf9d6d', { shade: 0 })
    s(
      [
        [-44, -16],
        [44, -68]
      ],
      2.2
    )
  },
  chest: P => {
    P(rect(-52, -44, 104, 44), '#a0673c')
    P(S([-54, -44], [-46, -78], [46, -78], [54, -44]), '#b5794a')
    for (const x of [-36, 28]) P(rect(x, -74, 9, 74), '#e6b325', { shade: 0 })
    P(round(-9, -52, 18, 18, 3), '#ffd23f', { shade: 0 })
  },
  trash: (P, s) => {
    P(
      [
        [-26, -74],
        [26, -74],
        [21, 0],
        [-21, 0]
      ],
      '#8c97a4'
    )
    P(round(-31, -84, 62, 12, 5), '#a5b0bc', { shade: 0 })
    for (const x of [-10, 0, 10])
      s(
        [
          [x, -64],
          [x * 0.85, -10]
        ],
        0.7
      )
  },
  bike: (P, s) => {
    for (const x of [-46, 46]) {
      s([...ellipse(x, -34, 33, 33, 30), [x + 33, -34]], 2.6, '#2b2d3a')
      s([...ellipse(x, -34, 5, 5, 12), [x + 5, -34]], 1.4)
    }
    for (const l of [
      [
        [-46, -34],
        [-14, -86],
        [30, -84],
        [-2, -34],
        [-46, -34]
      ],
      [
        [-2, -34],
        [-18, -96]
      ],
      [
        [46, -34],
        [26, -104],
        [40, -110]
      ]
    ])
      s(
        l.map(([a, b]) => [a, b, 1]),
        2.8,
        '#e2453c'
      )
    P(round(-32, -103, 28, 8, 4), '#2b2d3a', { shade: 0 })
  },
  car: (P, s, c = '#e2453c') => {
    P(S([-150, -30], [-150, -66], [-96, -78], [-62, -122], [48, -122], [88, -78], [146, -66], [152, -28]), c)
    P(
      [
        [-82, -80],
        [-54, -112],
        [-8, -112],
        [-8, -80]
      ],
      '#cfeefc',
      { shade: 0 }
    )
    P(
      [
        [4, -80],
        [4, -112],
        [42, -112],
        [70, -80]
      ],
      '#cfeefc',
      { shade: 0 }
    )
    for (const x of [-88, 88]) {
      P(ellipse(x, -26, 27, 27), '#2b2d3a', { shade: 0 })
      P(ellipse(x, -26, 13, 13), '#c9d1da', { shade: 0, line: 0.6 })
    }
    P(ellipse(142, -54, 7, 9), '#ffe27a', { shade: 0 })
    s(
      [
        [-2, -76],
        [-2, -32]
      ],
      0.7
    )
    s(
      [
        [-26, -64],
        [-14, -64]
      ],
      1.4
    )
  },
  tree: P => {
    P(S([-14, 0], [-10, -60], [-26, -120], [26, -120], [11, -60], [17, 0]), '#8a5a3a')
    P(scallop(ellipse(0, -190, 92, 84), 12, 15), '#5fae5b')
  },
  pine: (P, s) => {
    P(rect(-9, -45, 18, 45), '#664332')
    for (const [y, w] of [
      [-26, 65],
      [-76, 55],
      [-122, 43],
      [-166, 29]
    ]) {
      const branch = (u, v) => [u * w, y + v]
      const edge = [
        [0, -86],
        [0.54, -42],
        [0.32, -49],
        [0.84, -16],
        [0.57, -25],
        [1, 1],
        [0.49, -7],
        [0.62, 5],
        [0.16, -2],
        [-0.1, 8],
        [-0.44, -3],
        [-0.39, 4],
        [-1, 1],
        [-0.6, -23],
        [-0.86, -16],
        [-0.34, -51],
        [-0.56, -44]
      ]
      P(
        edge.map(([u, v]) => branch(u, v)),
        '#123e39',
        { line: 0.55, shade: 0 }
      )
      P(
        [
          branch(0, -82),
          branch(-0.52, -45),
          branch(-0.3, -52),
          branch(-0.81, -17),
          branch(-0.36, -31),
          branch(-0.53, -15),
          branch(0.06, -38),
          branch(-0.16, -33)
        ],
        '#46806a',
        { line: 0, shade: 0 }
      )
      s([branch(0, -49), branch(0.39, -27)], 0.55, '#85ad87')
    }
  },
  bush: P => P(scallop(S([-64, 0], [-58, -36], [0, -58], [58, -36], [64, 0]), 11, 9), '#5fae5b'),
  rock: P => P(S([-46, 0], [-40, -30], [-8, -46], [30, -34], [46, 0]), '#9aa1ad'),
  mailbox: P => {
    P(rect(-4, -90, 8, 90), '#8a5a3a', { shade: 0 })
    P(S([-32, -92], [-32, -118], [-16, -130], [32, -130], [32, -92]), '#4a78c4')
    P(rect(16, -148, 5, 26), '#e2453c', { shade: 0 })
  },
  signpost: P => {
    P(rect(-4, -150, 8, 150), '#8a5a3a', { shade: 0 })
    P(
      [
        [-46, -146],
        [44, -146],
        [62, -126],
        [44, -106],
        [-46, -106]
      ],
      '#e8c79b'
    )
  },
  fire: P => {
    for (const a of [-1, 1])
      P(
        [
          [-34, a * 4 - 8],
          [34, -a * 4 - 8],
          [34, -a * 4 + 2],
          [-34, a * 4 + 2]
        ],
        '#7a4a2e',
        { shade: 0 }
      )
    P(S([0, -88], [14, -58], [30, -40], [24, -10], [-24, -10], [-32, -40], [-12, -52]), '#ff8a2e', { shade: 0 })
    P(S([2, -54], [13, -30], [8, -10], [-9, -10], [-13, -28]), '#ffe27a', { shade: 0, line: 0 })
  },
  tombstone: (P, s) => {
    P(
      S([-32, 0], [-32, -60], [0, -86], [32, -60], [32, 0]).map(([x, y]) => [x, Math.min(0, y)]),
      '#aab2bd'
    )
    s(
      [
        [0, -66],
        [0, -34]
      ],
      1.6
    )
    s(
      [
        [-11, -55],
        [11, -55]
      ],
      1.6
    )
  },
  snowman: (P, s) => {
    P(ellipse(0, -36, 42, 38), '#ffffff')
    P(ellipse(0, -92, 31, 29), '#ffffff')
    P(ellipse(0, -138, 23, 22), '#ffffff')
    P(
      [
        [0, -140],
        [28, -135],
        [0, -131]
      ],
      '#ff8a2e',
      { shade: 0 }
    )
    s.dot(-7, -145, 3)
    s.dot(8, -145, 3)
    s.dot(0, -100, 3)
    s.dot(0, -86, 3)
    P(rect(-24, -162, 48, 6), '#2b2d3a', { shade: 0 })
    P(rect(-15, -188, 30, 28), '#2b2d3a', { shade: 0 })
  },
  rocket: P => {
    for (const k of [-1, 1])
      P(
        [
          [k * 26, -70],
          [k * 54, -20],
          [k * 26, -26]
        ],
        '#e2453c'
      )
    P(S([-28, -20], [-34, -110], [0, -210], [34, -110], [28, -20]), '#f2f5f9')
    P(S([-22, -150], [0, -211], [22, -150], [0, -158]), '#e2453c', { shade: 0 })
    P(ellipse(0, -112, 14, 14), '#8fd0ee')
  },
  cake: P => {
    P(round(-44, -36, 88, 36, 5), '#ffb3c7')
    P(round(-32, -66, 64, 32, 5), '#fff3d6')
    for (const x of [-18, 0, 18]) {
      P(rect(x - 2, -84, 4, 18), '#4aa3df', { shade: 0, line: 0.5 })
      P(S([x, -96], [x + 4, -89], [x, -84], [x - 4, -89]), '#ffb52e', { shade: 0, line: 0.4 })
    }
  },
  gift: P => {
    P(rect(-30, -46, 60, 46), '#4aa3df')
    P(rect(-6, -46, 12, 46), '#ffd23f', { shade: 0, line: 0.6 })
    P(rect(-35, -57, 70, 13), '#64b5ea')
    for (const k of [-1, 1]) P(S([0, -58], [k * 20, -76], [k * 26, -60]), '#ffd23f', { shade: 0 })
  },
  ball: (P, s) => {
    P(ellipse(0, -18, 18, 18), '#ff8a3d')
    s(
      smooth(
        [
          [-17, -20],
          [0, -14],
          [17, -20]
        ],
        false
      ),
      0.7
    )
  },
  soccerBall: P => {
    P(ellipse(0, -18, 18, 18), '#ffffff')
    for (const [x, y, r] of [
      [0, -18, 6.5],
      [-12, -27, 4.5],
      [12, -27, 4.5],
      [-9, -5, 4.5],
      [10, -5, 4.5]
    ])
      P(star(x, y, r, 0.81), '#23202c', { shade: 0, line: 0 })
  },
  bomb: (P, s) => {
    P(ellipse(0, -34, 34, 34), '#2b2d3a')
    P(rect(-9, -78, 18, 13), '#4a4f63', { shade: 0 })
    s(
      smooth(
        [
          [0, -78],
          [10, -96],
          [28, -94]
        ],
        false
      ),
      1.6
    )
    P(star(32, -96, 14, 0.4, 8), '#ffb52e', { shade: 0, line: 0.6 })
  },
  door: (P, s) => {
    P(rect(-52, -236, 104, 236), '#8a5a3a')
    P(rect(-44, -228, 88, 228), '#b5794a')
    for (const y of [-212, -104]) P(rect(-31, y, 62, 88), '#a96f42', { shade: 0, line: 0.7 })
    P(ellipse(32, -112, 6, 6), '#ffd23f', { shade: 0, line: 0.7 })
  },
  ufo: P => {
    P(S([-34, -60], [-26, -92], [0, -102], [26, -92], [34, -60]), '#bfeefc')
    P(S([-96, -46], [-40, -66], [40, -66], [96, -46], [44, -28], [-44, -28]), '#a9b4c2')
    for (const x of [-56, -20, 20, 56]) P(ellipse(x, -46, 6, 6, 14), '#ffe27a', { shade: 0, line: 0.6 })
  },
  puddle: P => P(S([-60, -4], [-20, -12], [40, -10], [64, 0], [20, 8], [-40, 7]), '#8fd0ee', { shade: 0 }),
  books: P => {
    let y = 0
    for (const [w, c] of [
      [70, '#e2574c'],
      [60, '#4a78c4'],
      [66, '#e6b325'],
      [52, '#4fa866']
    ]) {
      P(rect(-w / 2, y - 15, w, 15), c)
      y -= 15
    }
  }
}
export const OBJECTS = Object.keys(O)
export function drawObject(pen, name, color) {
  const P = (pts, c, o = {}) => pen.shape(pts, c, { role: 'prop', ...o }),
    s = (p, w, c) => pen.stroke(p, w, { taper: [0.6, 0.6], ...(c ? { color: c, role: 'prop' } : {}) })
  s.dot = (x, y, r, ry = r) => pen.blot(ellipse(x, y, r, ry, 14))
  if (O[name]) O[name](P, s, color)
  else if (HELD[name]) pen.in(at(move(0, -14), scale(1.1)), () => HELD[name].draw(P, s))
}
