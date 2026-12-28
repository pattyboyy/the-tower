import { vaultBooth } from './lantern.js'
import { firelight, diningFire } from './penthouse.js'
import { bedsideLamp } from './bedside.js'
import { dinnerTable } from './paperkey.js'
import { iceSheet } from './glide.js'
import { boilerWorks } from './stoker.js'
import { drops, mailTubes, score, signal } from './cues.js'
import { pearGallery } from './pear-gallery.js'
import { ciderPress } from './cider-press.js'
import { inside } from './navigation.js'
import { beacon, leader } from './cinema.js'

// Use one shoreline for refraction, wet footsteps and wakes.
const floods = {
  horizon: [
    [588, 365, 604, 343, 628, 320, 669, 306, 670, 332, 648, 342, 621, 352, 596, 369],
    [55, 240, 75, 222, 103, 231, 114, 251, 146, 264, 113, 260],
    [181, 279, 214, 277, 254, 295, 245, 301],
  ],
  linen: [[228, 396, 266, 381, 294, 387, 284, 413, 304, 417, 267, 436, 240, 437, 228, 425, 243, 412]],
  platform: [[539, 341, 589, 324, 626, 328, 665, 318, 696, 332, 659, 349, 603, 356]],
  bathhouse: [
    [108, 160, 144, 171, 144, 205, 109, 193, 94, 178],
    [
      187, 181, 259, 195, 298, 214, 326, 222, 360, 238, 339, 255, 309, 245, 291, 227, 245, 220, 222, 214, 191,
      217, 176, 208,
    ],
    [
      354, 244, 386, 243, 442, 257, 483, 243, 530, 266, 554, 266, 583, 280, 595, 279, 595, 309, 571, 316, 535,
      328, 499, 314, 447, 297, 423, 301, 376, 277, 350, 278,
    ],
  ],
  junction: [
    [302, 307, 365, 269, 386, 283, 400, 277, 400, 303, 322, 354, 304, 361],
    [
      403, 265, 461, 227, 467, 313, 533, 360, 574, 378, 565, 431, 509, 399, 508, 355, 480, 339, 460, 349, 409,
      322,
    ],
  ],
  storage: [
    [
      274, 622, 392, 546, 444, 540, 451, 454, 500, 471, 515, 488, 527, 556, 523, 611, 558, 616, 591, 588, 605,
      607, 505, 680, 432, 658, 422, 593, 395, 604, 386, 672, 343, 667, 286, 643,
    ],
  ],
}
export const hasWetFloor = (name) => !!floods[name]
export function wetFloor(name, p) {
  return p.h === 0 && !!floods[name]?.some((poly) => inside(poly, p.x, p.y))
}

// All positions measured on the same prints as the walking surfaces.
// Quadrilaterals run clockwise, starting at the upper-left of each pane.
const gold = 0xffc572,
  sun = 0xffe8b0,
  blue = 0x99dfff,
  ice = 0xc9f7ff,
  red = 0xff4429,
  rose = 0xff4980

// Both storage landings dim on the same circuit.
export function storageBallast(t) {
  const x = (t % 11.7) - 2.1
  return 1 - .84 * Math.exp(-x * x * (x < 0 ? 8 : 3.7))
}

export const environments = {
  harvest({ lamp, glint, shaft, rect, quadBatch }) {
    lamp(148, 311, 42, gold, 0.36)
    shaft(430, 163, 413, 228, 12, 78, sun, 0.19)
    shaft(571, 108, 553, 177, 12, 74, sun, 0.19)
    glint(323, 310, 118, 40, gold, 0.21, 0.44, -19)
    quadBatch('pearShade', [rect(433.5, 200.5, 118, 106), rect(571.4, 149.5, 118, 106)], 0xffd589, 1)
    quadBatch('pearEnamel', [
      rect(412, 206.25, 28, 9.6, -5.3),
      rect(475, 183, 28, 9.6, -5.3),
      rect(544, 157, 28, 9.6, -5.3),
      rect(605, 133, 28, 9.6, -5.3),
    ], 0xffdc8e, .94)
  },
  pears: pearGallery,
  beekeeper({ scatter, lamp, shaft, plume, patch, rect }) {
    shaft(186, 246, 288, 386, 33, 113, sun, 0.19)
    scatter(216, 302, 88, 60, 7, gold, 'moth')
    scatter(605, 171, 55, 31, 5, gold, 'moth')
    bedsideLamp(lamp)
    plume(418, 210, 16, 39, sun, 0.23, 0.86, 0.1)
    patch('hiveRug', [435, 300, 522, 350, 485, 375, 398, 325], 0xffd581, 0.93, 1, 0, 0)
    patch('stoveKettle', rect(108, 335, 42, 70), ice, 1, 1, 0, 0)
  },
  cider: ciderPress,
  barrels(fx) {
    const { lamp, glint, patch, rect } = fx
    vaultBooth(fx)
    patch('vaultThreshold', rect(92, 308, 80, 116), ice, 1, 1, 0, 0)
    glint(326, 324, 179, 39, sun, 0.28, 0.39, -45)
    lamp(692, 85, 115, ice, 0.18, 'tube')
  },
  skates({ strip, lamp, glint, patch, rect }) {
    strip(271, 183, 422, 245, 11, rose, 0.46)
    lamp(466, 181, 70, sun, 0.27)
    lamp(540, 210, 70, sun, 0.27)
    glint(710, 171, 92, 94, rose, 0.26, 0.45, 18)
    glint(94, 257, 85, 34, ice, 0.31, 0.4, -19)
    // The same eighteen-second arc as the rink and the Cocoa Bar.
    patch('hireGlass', rect(663, 237, 222, 292), 0xffdfb9, 1, Math.PI / 9, 0, 0)
  },
  blade({ lamp, glint, shaft, patch }) {
    shaft(672, 187, 506, 306, 14, 76, 0x8edaff, 0.38)
    lamp(457, 193, 76, sun, 0.28)
    glint(275, 194, 111, 56, ice, 0.54, 0.82, -30)
    glint(458, 201, 44, 10, ice, 0.55, 1.13, 3)
    const floor = patch('skateSpill', [403, 345, 688, 224, 688, 303, 403, 429], 0x83daff, 0.95)
    Object.assign(floor.material, { stencilFuncMask: 5, stencilRef: 4 })
  },
  rink({ patch, lamp, glint, quadBatch }) {
    patch(
      'skateLight',
      iceSheet,
      ice,
      0.51,
      1,
      0,
      0,
    )
    lamp(260, 204, 143, rose, 0.24, 'neon')
    glint(288, 290, 154, 52, rose, 0.34, 0.56, -26)
    glint(494, 261, 166, 54, ice, 0.27, 0.54, -24)
    // The wing panels and central neck are separated by two pilasters.
    quadBatch('swanGold', [
      [197, 127, 239, 113, 239, 223, 197, 237],
      [254, 108, 295, 95, 295, 204, 254, 218],
      [309, 91, 351, 78, 351, 185, 309, 199],
    ], 0xffbc5b, 0.95)
    // Three wing badges under the pink seats share the ice spot's clock.
    patch('swanRail', [232, 260, 377, 211.425, 377, 226.425, 232, 275], 0xffca78, 1, 1, 0, 0)
  },
  organ({ glint, shaft }) {
    glint(291, 201, 232, 174, gold, 0.24, 0.29, -56)
    shaft(521, 288, 353, 465, 48, 134, ice, 0.15, 0.42)
    glint(355, 391, 138, 21, sun, 0.35, 0.5, -31)
  },
  cocoa({ plume, lamp }) {
    for (const [x, y] of [
      [337, 241],
      [378, 262],
      [389, 265],
      [398, 271],
    ])
      plume(x, y, 24, 49, sun, 0.42, 0.8, 0.21)
    lamp(213, 65, 63, sun, 0.24)
  },
  claims({ glint, patch, rect, shaft, quadBatch }) {
    // The door and the loose brass hand share the light from Behind Twelve.
    quadBatch('twelveSeam', [
      rect(731.6, 227, 71, 100, 9.6),
      [589, 359, 727, 276, 727, 313, 589, 396],
    ], gold, 1)
    patch('watchPort', rect(147, 100, 34, 34), gold, 1, 1, 0, 0)
    shaft(426, 112, 374, 302, 16, 89, sun, 0.15)
    const [period, at] = score.claims[1]
    patch('claimSlip', rect(416.5, 180.5, 45, 63), sun, 1, 1, period, -at)
    glint(662, 331, 117, 14, gold, 0.44, 0.48, -34)
    glint(439, 316, 175, 54, ice, 0.22, 0.39, 24)
    patch('clock', rect(364, 182, 6, 7, 1), 0x39201b, 0.9, 1, 0, 0)
    quadBatch('claimsLift', [
      [54, 120.77, 82, 106.326, 82, 197.326, 54, 211.774],
      [54, 211.774, 82, 197.326, 184, 227.682, 144, 248.322],
    ], gold, 1)
    const heads = [
      [229.5, 35.5], [280, 51], [329.3, 66.5], [377.5, 81.8],
      [425.5, 97.4], [475, 112.5], [524, 128], [574, 143.3],
    ]
    quadBatch('claimsFans', heads.map(([x, y]) => rect(x, y + 12, 32, 26, 5)), gold, 1)
  },
  watch({ patch, rect, shaft }) {
    shaft(400, 49, 514, 348, 31, 165, ice, 0.17, 0.37)
    patch('magnifier', rect(395.37, 170.56, 57, 34, 0.6), ice, 1, 0.26, 0, 0)
    // Each case lies at its own angle. The two escapements advance the
    // same distance per minute, in whole and half second steps.
    for (const [x, y, w, h, slope, enamel, start, beat] of [
      [491.96, 183.18, 9.65, 5.42, -0.16, 0x6a1c12, 23, 1],
      [506.85, 192.11, 9.46, 5.42, -0.08, 0x14344c, 42, 1],
      [527.23, 200, 10.1, 5.38, -0.47, 0x461d13, 9, 0],
      [543.15, 210.27, 9.81, 5.56, -0.62, 0xffce76, 31, 1],
      [554.32, 218.9, 10.22, 5.67, -0.47, 0x5e1614, 52, 0],
    ]) {
      const [period, at] = score.watch[beat]
      patch('pocketWatch', rect(x, y, w, h, slope), enamel, 1, 1 / period, start, -at / period)
    }
  },
  pendulum({ shaft, lamp, glint }) {
    shaft(471, 75, 382, 369, 22, 107, ice, 0.17, 0.31)
    lamp(447, 346, 125, gold, 0.4, (t) => 0.62 + 0.38 * Math.cos(Math.PI * t))
    glint(452, 302, 52, 67, gold, 0.33, Math.PI)
    glint(395, 355, 154, 53, sun, 0.21, 0.52, -8)
  },
  twelve({ patch, lamp, glint }) {
    patch(
      'backwardsHand',
      [389, 227, 397, 123, 436, 77, 495, 68, 553, 101, 592, 162, 604, 223, 604, 302],
      0x24150f,
      0.86,
      1,
      0,
      0,
    )
    lamp(506, 173, 210, gold, 0.18, (t) => 0.77 + 0.23 * Math.cos(t * Math.PI))
    glint(388, 266, 247, 71, sun, 0.19, 0.22, 48)
  },
  minute({ shaft, glint }) {
    shaft(274, 143, 449, 396, 36, 153, ice, 0.15, 0.23)
    glint(420, 358, 168, 76, ice, 0.23, 0.24, 41)
  },
  clocking({ patch, rect, strip, glint }) {
    patch('clock', rect(243.8, 226, 5.4, 7, -0.8), 0x551400, 0.96, 1, 0, 0)
    strip(685, 16, 720, 29, 3, ice, 0.51)
    glint(342, 285, 149, 48, sun, 0.17, 0.49, -25)
    glint(684, 176, 108, 18, gold, 0.21, 0.54, 17)
  },
  colour({ strip, shaft, patch, rect, glint, plume }) {
    strip(297, 119, 370, 83, 8, ice, 0.48)
    shaft(538, 188, 298, 479, 46, 152, sun, 0.14, 0.37)
    glint(364, 206, 103, 27, sun, 0.27, 0.37, -22)
    plume(243, 258, 23, 61, ice, 0.18, 0.76, -0.22)
    patch('clock', rect(137, 204, 14, 19, -3), gold, 0.63, 1, 0, 0)
  },
  backdrop({ shaft, lamp, glint }) {
    for (const [x, y] of [
      [296, 198],
      [379, 155],
      [459, 110],
    ]) {
      shaft(x, y, x + 62, y + 238, 36, 84, 0xffedcc, 0.29, 0.29)
    }
    lamp(656, 101, 72, ice, 0.17, 'tube')
    glint(248, 467, 156, 58, sun, 0.2, 0.35, 39)
  },
  horizon({ water, tankWater, ripple, glint }) {
    // Trace the water around the rockwork and the base of the lighthouse.
    tankWater(
      [
        162, 167, 249, 126, 298, 143, 278, 157, 273, 170, 231, 161, 226, 174, 262, 186, 276, 181, 300, 191,
        289, 196, 325, 205, 335, 217, 389, 230, 414, 216, 450, 211, 437, 190, 479, 204, 493, 221, 478, 223,
        456, 239, 481, 235, 501, 227, 505, 244, 539, 232, 587, 237, 510, 278,
      ],
      0.53,
    )
    tankWater([302, 144, 349, 159, 347, 171, 327, 161, 319, 165], 0.38)
    tankWater([370, 165, 432, 184, 420, 193, 410, 184, 370, 178], 0.36)
    for (const puddle of floods.horizon) water(puddle, 0.24)
    ripple(215, 173, 30, 0.44)
    ripple(428, 230, 49, 0.33)
    glint(470, 302, 77, 29, gold, 0.23, 0.57, 13)
  },
  lighting({ shaft, glint, lamp, scatter }) {
    shaft(248, 244, 169, 204, 6, 87, gold, 0.25, 0.53)
    scatter(208, 231, 80, 84, 34, sun)
    lamp(598, 94, 79, ice, 0.19, 'tube')
    glint(467, 154, 140, 38, ice, 0.17, 0.53, 40)
  },
  rotunda({ patch, rect, shaft, glint, strip, windowLight }) {
    shaft(732, 213, 548, 350, 46, 116, ice, 0.15)
    strip(53, 130, 109, 105, 6, sun, 0.46)
    patch('compassRose', rect(291.4, 271.3, 118, 55), gold, 0.91, 1, 0, 0)
    glint(393, 207, 190, 62, sun, 0.14, 0.45, 87)
    // Warm ticket windows above the two pale reflections on the marble.
    // The direct paths also catch the top of the case and the brass punch.
    windowLight(321, 154, 192, 241, 22, 92, sun, 0.135)
    windowLight(445, 196, 338, 302, 27, 109, sun, 0.207)
  },
  luggage({ shaft, glint, lamp, patch, rect }) {
    patch('claimLamp', rect(492, 304, 62, 58), gold, 1, 1, 0, 0)
    patch('luggageDial', rect(242, 291, 36, 46), gold, 1, 1, 0, 0)
    shaft(323, 85, 446, 405, 54, 158, sun, 0.14, 0.33)
    glint(277, 431, 178, 23, sun, 0.18, 0.37, 71)
    lamp(505, 287, 37, gold, 0.27)
    patch('platformShade', rect(151, 273, 72, 96), gold, 1, 1, 0, 0)
    patch('platformShade', rect(640, 264, 72, 96), gold, 1, 1, 0, 0)
  },
  winding({ fire, plume, shaft, glint }) {
    fire(556, 362, 8, 7)
    plume(453, 154, 98, 115, blue, 0.19, 0.48, 0.42)
    shaft(192, 204, 278, 427, 29, 110, ice, 0.13)
    glint(329, 468, 150, 54, blue, 0.2, 0.51, 48)
  },
  platform({ water, ripple, patch, rect, glint }) {
    patch('platformRain', [281, 87, 515, 154, 513, 258, 281, 184], 0xc2eaff, 0.76)
    patch('haze', rect(398, 186, 231, 74, 69), blue, 0.2, 0.65)
    water(floods.platform[0], 0.28)
    ripple(598, 339, 25, 0.67)
    ripple(649, 335, 18, 0.93)
    glint(386, 254, 249, 44, blue, 0.16, 0.54, 72)
  },
  gondola(fx) {
    const { rain, glint, shaft, patch } = fx
    patch('roofRain', [118, 265, 173, 237, 173, 416, 118, 443], 0xc2eaff, 1)
    const rear = patch('streetRain', [426, 134, 485, 112, 485, 264, 426, 301], 0xc2eaff, 1)
    fx.traffic = rear
    for (let i = 0; i < 4; i++) {
      const x = 232 + 51 * i,
        y = 208 - 24 * i
      rain([x, y, x + 45, y - 21, x + 45, y + 67, x, y + 88], 0.37)
    }
    glint(358, 394, 284, 52, ice, 0.36, 0.56, -138)
    shaft(455, 222, 504, 341, 42, 99, blue, 0.16)
  },
  reception({ shaft, glint, scatter, quadBatch }) {
    glint(374, 161, 44, 64, sun, 0.41, 0.41, -19)
    shaft(681, 130, 542, 267, 81, 158, gold, 0.18, 0.36)
    scatter(670, 93, 96, 63, 4, sun, 'moth')
    // The leaded fanlight, doors and their spill share one pass.
    quadBatch('imperial', [
      [615, 0, 740, 47.5, 740, 244, 615, 196.5],
      [605, 204.64, 715, 246.44, 573, 306.79, 463, 264.99],
    ], sun, 1)
  },
  cloakroom({ shaft, glint, scatter }) {
    shaft(306, 116, 253, 308, 20, 105, sun, 0.16)
    glint(481, 166, 43, 111, sun, 0.38, 0.47)
    glint(262, 293, 79, 12, gold, 0.43, 0.54, -32)
    scatter(315, 125, 62, 60, 3, gold, 'moth')
  },
  linen({ water, ripple, lamp, shaft }) {
    water(floods.linen[0], 0.38)
    ripple(265, 402, 39, 0.36)
    shaft(596, 151, 364, 353, 48, 184, ice, 0.16)
    lamp(357, 159, 24, red, 0.47, 'neon')
  },
  ballroom({ scatter, glint, lamp, shaft }) {
    scatter(410, 165, 126, 113, 9, sun, 'moth')
    for (const [x, y] of [
      [392, 207],
      [399, 220],
      [414, 213],
      [425, 218],
      [432, 209],
    ])
      lamp(x, y, 30, sun, 0.32)
    shaft(114, 240, 247, 354, 49, 84, gold, 0.14)
    glint(407, 362, 240, 87, sun, 0.22, 0.28, -31)
  },
  suite({ shaft, plume, scatter, lamp, patch, rect }) {
    patch('bayRain', rect(396, 137, 126, 138), 0xc2eaff, 0.84, 1, 0, 0)
    shaft(391, 160, 451, 418, 74, 181, blue, 0.13, 0.29)
    plume(644, 304, 13, 23, sun, 0.22, 0.64, -0.2)
    scatter(651, 267, 48, 44, 2, sun, 'moth')
    for (const [x, y] of [
      [374, 97],
      [405, 124],
      [408, 161],
    ])
      lamp(x, y, 14, red, 0.47, (t) => 0.2 + 0.8 * Math.max(0, Math.sin(2 * t + y)) ** 6)
    const carpet = patch('bayCarpet', rect(421, 380, 248, 232), ice, 1, 1, 0, 0)
    Object.assign(carpet.material, { stencilFuncMask: 5, stencilRef: 4 })
    patch('silverService', rect(441, 217, 66, 66), 0xa1dcff, 1, 1, 0, 0)
    patch('mothSilk', rect(601, 194, 76, 62), 0xffb856, 1, 1, 0, 0)
  },
  promenade({ shaft, glint, lamp, scatter, patch, quadBatch }) {
    shaft(281, 141, 186, 294, 39, 118, gold, 0.21, 0.46)
    glint(224, 268, 219, 39, sun, 0.22, 0.45, 53)
    scatter(274, 157, 40, 46, 4, sun, 'moth')
    lamp(77, 150, 63, ice, 0.23, 'tube')
    glint(677, 452, 123, 45, ice, 0.19, 0.57, -30)
    patch('pearlRow', [397, 164, 611, 278, 611, 342, 397, 228], 0xa6e5db, 0.96, 1, 0, 0)
    patch('bathSign', [729, 364.3, 750.6, 355.1, 750.6, 361.9, 729, 371.1], 0xffcf78, 0.96, 1, 0, 0)
    quadBatch('shopValance', [
      [402, 264, 450, 289.5, 450, 302.5, 402, 277],
      [474.5, 304.75, 522.5, 330.25, 522.5, 343.25, 474.5, 317.75],
    ], gold, 1)
  },
  beach({ water, ripple, lamp, shaft, glint }) {
    water(
      [
        387, 291, 452, 294, 526, 308, 595, 352, 601, 368, 584, 388, 580, 374, 552, 365, 531, 388, 546, 411,
        508, 437, 441, 454, 385, 457, 323, 451, 284, 439, 273, 409, 281, 393, 256, 381, 226, 395, 202, 375,
        244, 366, 322, 349, 368, 328,
      ],
      0.84,
    )
    ripple(480, 330, 64, 0.32)
    ripple(339, 438, 38, 0.47)
    lamp(486, 130, 112, gold, 0.21, 'neon')
    shaft(152, 231, 375, 441, 38, 150, sun, 0.14, 0.34)
    glint(396, 415, 210, 64, sun, 0.21, 0.42, 18)
  },
  bathhouse({ water, patch, rect, strip, lamp, plume, windowLight }) {
    const [shallows, ...basins] = floods.bathhouse
    water(shallows, 0.33).material.defines.BEACH_ARCH = 1
    for (const basin of basins) water(basin, 0.33)
    windowLight(84, 123, 137, 181, 27, 68, 0xffcf80, 0.21)
    // The broader, slower return over the open water follows the first trap.
    const [x, , hit, period] = drops[0]
    patch('ring', rect(x, hit, 68, 68 * 0.425), 0xbff4ff, 0.36, 1 / period, 0, 0)
    strip(510, 172, 630, 216, 8, ice, 0.65)
    lamp(325, 142, 103, ice, 0.25, 'tube')
    plume(481, 300, 115, 91, ice, 0.24, 0.58, 0.27)
    plume(132, 183, 57, 48, sun, 0.24, 0.74, -0.2)
  },
  restaurant({ water, glint, lamp, plume }) {
    water([681, 265, 707, 254, 737, 269, 711, 282], 0.29)
    lamp(707, 276, 77, blue, 0.24, 'neon')
    glint(376, 255, 209, 86, gold, 0.12, 0.36, 26)
    glint(369, 133, 177, 25, sun, 0.22, 0.34)
    plume(489, 195, 22, 36, sun, 0.24, 0.73, 0.22)
  },
  radio({ lamp, strip, glint, rect }) {
    strip(42, 55, 72, 39, 8, ice, 0.68)
    lamp(55, 48, 92, ice, 0.25, 'tube')
    for (const [x, y] of [
      [258, 84],
      [489, 157],
    ])
      lamp(x, y, 66, red, 0.33, 'neon')
    glint(281, 222, 148, 47, red, 0.16, 0.46, 23)
    glint(525, 301, 135, 47, gold, 0.16, 0.58, 21)
    // The case and the light on a passing coat share the tube's slow dip.
    const ballast = (t) => 1 - .49 * (.5 + .5 * Math.cos(1.16 * t - 2.1)) ** 15
    lamp(164, 113, 104, 0x9dfff0, .29, ballast, 'bottleRack', rect(159, 144, 107, 164))
  },
  studio({ patch, rect, lamp, glint }) {
    // The tape heads stay fixed while the two spools turn at different rates.
    patch('reel', rect(366.2, 170.3, 35, 32.6), sun, 1, 1.12, 0, 0)
    patch('reel', rect(404, 169.2, 35.6, 32.2), sun, 1, 1.43, 0, 0)
    patch('crt', [643, 274, 652, 286, 652, 310, 643, 299], ice, 0.51)
    lamp(464, 95, 78, red, 0.37, 'broadcast')
    glint(594, 245, 44, 14, gold, 0.45, 2.2, 4)
    glint(499, 222, 39, 13, gold, 0.36, 2.8, 4)
  },
  foley({ shaft, lamp, scatter, glint }) {
    shaft(519, 73, 354, 338, 9, 194, sun, 0.22, 0.46)
    lamp(404, 102, 70, ice, 0.22, 'tube')
    scatter(110, 247, 25, 30, 3, gold, 'moth')
    glint(567, 201, 65, 97, ice, 0.16, 0.48, 12)
    glint(235, 387, 175, 51, sun, 0.17, 0.41, 16)
  },
  transmitter(fx) {
    const { rain, lamp, patch, rect, glint } = fx
    fx.relayPanes = [
      rain([207, 86, 232, 72, 232, 189, 207, 203], 0.52),
      rain([269, 55, 316, 43, 316, 147, 269, 197], 0.66),
      rain([357, 40, 384, 41, 384, 117, 357, 134], 0.63),
    ]
    for (const [x, y] of [
      [225, 92],
      [304, 78],
      [297, 126],
      [375, 72],
    ])
      lamp(x, y, 27, red, 0.54, 'alarm')
    const heat = (t) => 0.47 + 0.75 * signal(t)
    lamp(385, 173, 47, gold, 0.41, heat)
    lamp(415, 193, 47, gold, 0.41, heat)
    for (const [x, y] of [
      [448, 319],
      [473, 330],
      [495, 343],
    ])
      lamp(x, y, 33, gold, 0.39, 'fire')
    patch('crt', rect(336, 136, 10, 10, -2), ice, 0.55)
    glint(242, 438, 156, 58, blue, 0.14, 0.46, 18)
  },
  postal({ lamp, strip, shaft, glint, scatter, patch, rect }) {
    patch('lastCollection', rect(580, 244, 18, 21, 3.69), 0xffe8ad, 1, 1, 0, 0)
    const mint = 0xa7ffe2
    strip(268, 62, 302, 77, 8, mint, 0.72)
    lamp(285, 70, 103, mint, 0.32, 'tube')
    shaft(285, 73, 248, 222, 32, 129, mint, 0.13)
    glint(272, 195, 155, 38, mint, 0.15, 0.56, 31)
    scatter(461, 162, 14, 22, 2, gold, 'moth')
    strip(650, 295, 695, 314, 12, sun, 0.67, 0.86, true)
  },
  sorting({ rain, shaft, glint, plume }) {
    rain([600, 67, 696, 115, 696, 159, 600, 111], 0.44)
    rain([723, 133, 764, 154, 764, 193, 723, 173], 0.48)
    shaft(631, 101, 403, 328, 39, 111, sun, 0.2, 0.44)
    shaft(684, 133, 486, 307, 12, 58, sun, 0.18, 0.44)
    glint(449, 290, 156, 41, sun, 0.18, 0.36, -32)
    plume(531, 268, 25, 47, ice, 0.31, 0.82, -0.27)
  },
  dispatch({ patch, rect, lamp, strip, glint, plume, quadBatch }) {
    strip(49, 219, 77, 205, 7, ice, 0.76)
    lamp(62, 212, 92, ice, 0.26, 'tube')
    plume(357, 399, 42, 75, ice, 0.38, 1.3, 0.25)
    plume(535, 360, 79, 83, ice, 0.36, 1.1, -0.32)
    lamp(535, 304, 53, gold, 0.37, 'fire')
    glint(531, 459, 120, 45, ice, 0.24, 0.72, -23)
    for (const { x, y, w, h, phase, leather, opacity } of mailTubes)
      patch('capsule', rect(x, y, w, h), leather, opacity, 1, 0, phase)
    // Fit the individual glass faces, leaving the original rims in place.
    const gauges = [
      [373.9, 316.9], [383.4, 312.6], [393.5, 308.0], [402.7, 303.6],
      [413.1, 298.8], [422.3, 294.6], [431.7, 290.2], [440.4, 286.5],
    ]
    quadBatch('pressureBank', gauges.map(([x, y]) => rect(x, y, 5.1, 6.5, -1.12)), ice, 1)
    patch('dispatchTape', rect(608, 395, 23, 25), 0xffdead, 1, 1, 0, 0)
    patch('dispatchFan', rect(423.3, 417, 39, 20), 0xffc069, 1, 1, 0, 0)
    patch('dispatchBeacon', rect(556.6, 350.5, 39, 34), 0xff4121, 1, 1, 0, 0)
  },
  archive({ lamp, strip, shaft, glint, scatter }) {
    strip(126, 283, 155, 269, 9, sun, 0.64)
    lamp(377, 288, 51, 0x73fd94, 0.21)
    shaft(377, 290, 377, 333, 13, 75, gold, 0.24)
    scatter(374, 287, 17, 20, 2, gold, 'moth')
    glint(373, 407, 116, 72, gold, 0.17, 0.56, -19)
    glint(255, 469, 155, 36, 0x72bfba, 0.15, 0.39, 33)
  },
  apartment(fx) {
    const { patch, rect, shaft, lamp, strip, plume, glint, scatter } = fx
    const windows = [
      patch('loftRain', [72, 358, 185, 312, 185, 395, 72, 441], 0xc2eaff, .72),
      patch('loftRain', [191, 301, 284, 262, 284, 355, 191, 394], 0xc2eaff, .78),
    ]
    shaft(164, 315, 391, 493, 72, 208, ice, 0.165, 0.48)
    const drive = lamp(201, 341, 266, blue, 0.19, 'passing')
    for (const pane of windows) pane.material.uniforms.param = drive
    shaft(336, 562, 359, 728, 25, 197, gold, 0.21)
    strip(320, 569, 351, 569, 18, red, 0.51, 1.7)
    lamp(352, 669, 244, 0xff802d, 0.15, 'fire')
    fx.dinner = dinnerTable(patch, rect)
    plume(876, 645, 65, 123, ice, 0.54, 1.34, -0.23)
    glint(430, 756, 310, 129, gold, 0.135, 0.58, -41)
    glint(749, 735, 135, 43, sun, 0.35, 0.58, -33)
    patch('headlights', rect(447, 727, 480, 250, 92), 0xb6dbff, 0.27, 0.83)
    fx.recital = fx.television()
    scatter(345, 590, 18, 30, 2, sun, 'moth')
    patch('loftBasin', rect(778, 595, 44, 34), 0xb9e0ec, 1, 1, 0, 0)
    patch('loftRecord', rect(504, 803, 38, 22, 1.1), 0xb6dbff, 1, 0.83, 0, 0)
  },
  hall({ patch, rect, lamp, strip, shaft, glint, scatter }) {
    const pane = patch('landingRain', [739, 87, 788, 63, 788, 125, 739, 149], 0xc2eaff, 0.86)
    shaft(763, 97, 828, 294, 39, 145, ice, 0.24)
    pane.material.uniforms.param = lamp(763, 116, 157, ice, 0.18, 'passing')
    for (const [x, y] of [
      [151, 505],
      [459, 356],
      [630, 277],
    ]) {
      strip(x, y, x + 44, y - 21, 10, gold, 0.82, 0.8, true)
      glint(x + 52, y + 6, 122, 42, gold, 0.21, 0.78, -26)
    }
    patch('headlights', rect(646, 234, 387, 157, -92), ice, 0.32, 0.74)
    lamp(289, 332, 140, gold, 0.38, 'tube')
    scatter(288, 344, 12, 22, 2, sun, 'moth')
    shaft(420, 267, 439, 432, 18, 135, gold, 0.23)
  },
  pool({ water, ripple, rain, shaft, glint, plume, lamp }) {
    water(
      [
        280, 647, 414, 574, 494, 631, 499, 649, 532, 674, 539, 664, 594, 631, 602, 638, 608, 624, 644, 606,
        807, 722, 760, 748, 739, 734, 724, 743, 723, 771, 596, 845, 470, 757, 333, 829, 275, 782, 363, 736,
        363, 716,
      ],
      1.46,
    )
    for (const [x, y, w] of [
      [421, 665, 111],
      [662, 716, 124],
      [555, 754, 76],
      [361, 778, 58],
    ])
      ripple(x, y, w)
    rain([151, 391, 360, 280, 360, 322, 151, 431], 0.48)
    shaft(305, 268, 520, 566, 65, 212, ice, 0.26)
    shaft(203, 360, 357, 577, 33, 125, blue, 0.25)
    glint(364, 517, 264, 73, 0x62e9ff, 0.34, 0.87, -53)
    glint(769, 823, 225, 47, ice, 0.23, 1, -59)
    plume(544, 770, 310, 169, ice, 0.14, 0.57, 0.13)
    lamp(737, 705, 114, ice, 0.31, 'neon')
  },
  locker({ lamp, shaft, plume, glint, patch, ripple, rect }) {
    plume(770, 464, 113, 181, ice, 0.49, 0.85, -0.23)
    plume(704, 540, 231, 121, ice, 0.29, 0.76, -0.26)
    shaft(768, 338, 623, 586, 41, 146, blue, 0.21)
    glint(668, 517, 231, 92, ice, 0.32, 0.81, -66)
    const bulb = lamp(451, 376, 148, ice, 0.32, 'tube')
    glint(440, 464, 226, 106, blue, 0.2, 0.61, -66)
    // The separate ceiling leak lands on the lower lip of this pool.
    patch('lockerGlass', [
      714,585, 731,567, 750,562, 766,533, 783,540, 787,593, 802,607, 776,607, 748,600, 725,601,
    ], 0x9cfaff, 0.89, 1, 0, 0)
    ripple(233, 689, 39)
    // Narrow above the tray so the falling drop clears the brass taps.
    patch('showerTray', [
      90, 689, 140, 655, 159, 665, 159, 554, 166, 554, 166, 669, 195, 686, 146, 716,
    ], 0xb6ebfa, 1, 1, 0, 0)
    const tiles = patch('lockerTiles', rect(516, 673, 270, 124, -78.3), ice, 1, 1, 0, 0)
    tiles.material.uniforms.param = bulb
  },
  library({ shaft, lamp, glint, scatter, windowLight, patch }) {
    shaft(875, 427, 350, 815, 69, 262, gold, 0.26, 0.55)
    shaft(871, 488, 485, 785, 12, 63, sun, 0.27, 0.55)
    shaft(379, 196, 506, 426, 45, 162, ice, 0.16)
    glint(500, 734, 321, 86, sun, 0.24, 0.53, -67)
    lamp(356, 620, 107, ice, 0.275, 'tube')
    const bulb = lamp(713, 634, 172, gold, 0.275)
    patch('amberCrown', [330, 799, 570, 679, 678, 733, 438, 853], gold, 1, 1, 0, 0)
    const desk = patch('libraryDesk', [676, 598, 812, 598, 812, 701, 676, 701], gold, 1, 1, 0, 0)
    desk.material.uniforms.param = bulb
    scatter(706, 595, 38, 17, 2, 0xffedba, 'moth')
    windowLight(869, 504, 593, 838, 32, 105, 0xffd893, 0.29)
  },
  bowling({ lamp, glint, strip, shaft, patch, quadBatch, rect }) {
    shaft(433, 257, 531, 566, 48, 171, blue, 0.23)
    strip(231, 446, 458, 563, 8, ice, 0.68, 1.6)
    glint(345, 505, 280, 52, ice, 0.4, 1.12, 73)
    patch('mapleLane', [270, 407, 522, 537, 482, 550, 249, 430], ice, 1)
    // Two short loops at the corner and a long sag above the posters.
    const bulbs = [
      [754.3, 315.1], [758, 328.3], [764.6, 343], [783.8, 358.2], [795.6, 369], [791.8, 385.2],
      [785.1, 312.8], [789.1, 328.1], [786.5, 340.6], [780.4, 345.2], [778.1, 350.4], [775.7, 364],
      [766, 360.8], [765.9, 377.9], [771, 385.1],
      [804.2, 395.5], [810, 392.4], [818.8, 400.7], [824.4, 407.9], [830.9, 393.8], [834.7, 409.4],
      [841.7, 408.1], [848.2, 411], [860.3, 406.1], [877.4, 404.1], [887.7, 397], [895.6, 394.8],
    ]
    quadBatch('boothBulbs', bulbs.map(([x, y]) => rect(x, y + 12, 38, 60)), 0xffe9aa, 1)
    lamp(907, 535, 100, rose, 0.37, 'neon')
    lamp(756, 318, 64, sun, 0.27, 'fire')
    glint(631, 638, 214, 100, rose, 0.2, 0.9, -34)
  },
  utility({ patch, rect, plume, lamp, shaft, glint, strip }) {
    lamp(324, 169, 184, ice, 0.31, 'tube')
    strip(314, 172, 334, 164, 9, ice, 0.81, 1.8)
    shaft(320, 166, 380, 353, 22, 186, ice, 0.19)
    plume(464, 256, 119, 88, ice, 0.28, 1.41, -0.36)
    const spill = patch('washSpill', rect(567, 245, 135, 144), 0xffcb8a, 1, 1, 0, 0)
    Object.assign(spill.material, { stencilFuncMask: 5, stencilRef: 4 })
    // One clock from the lip of the vent to the dark spill by the trolley.
    patch('ductPool', rect(173, 377.5, 74, 42), ice, 1, 1, 0, 0)
    patch('condensation', rect(173, 285, 7, 209), ice, 1, 1, 0, 0)
    lamp(585, 164, 147, gold, 0.15, 'passing')
  },
  laundry({ patch, quadBatch, rect, plume, rain, lamp, shaft, glint }) {
    const drums = []
    for (const [x, y, speed] of [
      [389, 260, 1.28],
      [430, 287, -1.06],
      [472, 315, 1.02],
      [430, 356, 1.33],
      [514, 409, -0.87],
    ]) {
      drums.push(patch('drum', rect(x, y, 27, 36, 9), ice, 0.97, speed))
    }
    rain([148, 222, 239, 170, 239, 258, 148, 296])
    shaft(188, 222, 368, 457, 54, 155, ice, 0.23)
    lamp(308, 339, 78, gold, 0.45, 'neon')
    glint(408, 633, 145, 61, ice, 0.36, 0.93, 34)
    plume(268, 378, 125, 121, ice, 0.28, 0.96, 0.48)
    lamp(561, 314, 147, ice, 0.21, 'tube')
    // A shared ballast feeds the cool wash on the porter and the enamel.
    const current = lamp(417, 248, 167, 0xc4fff4, 0.34, (t) =>
      0.92 + 0.04 * Math.sin(1.87 * t) - 0.52 * Math.max(0, Math.cos(1.13 * t - 2)) ** 18)
    const bank = patch('dryerLights', [349, 136, 609, 312, 609, 449, 349, 273], 0xb9fff4, 1)
    bank.material.uniforms.param = current
    for (const drum of drums) drum.material.uniforms.param = current
    const dials = quadBatch('cycleDial', [
      rect(390.9, 290.9, 24, 16, 8),
      rect(432.4, 318.1, 24, 16, 8),
      rect(473.6, 345.7, 24, 16, 8),
      rect(514.8, 373.6, 24, 16, 8),
    ], ice, 1)
    dials.material.uniforms.param = current
  },
  collector({ rain, shaft, lamp, scatter, plume, patch, rect }) {
    rain([602, 261, 674, 303, 674, 376, 602, 346], 0.62)
    rain([408, 165, 450, 192, 450, 252, 408, 229])
    shaft(637, 302, 368, 531, 51, 182, ice, 0.24)
    shaft(241, 343, 267, 460, 37, 96, gold, 0.36, 0.44)
    lamp(135, 339, 118, gold, 0.36, 'fire')
    const passing = lamp(599, 366, 233, blue, 0.16, 'passing')
    scatter(277, 321, 24, 18, 3, sun, 'moth')
    plume(271, 373, 45, 94, sun, 0.29, 0.65, -0.47)
    patch('windowQuilt', rect(485, 434, 154, 116, -39), 0x92dcff, 1, 1, 0, 0)
    const shade = patch('readingShade', rect(527, 505, 28, 24), 0xffbb66, 1, 1, 0, 0)
    shade.material.uniforms.param = passing
  },
  landing({ rain, strip, glint, shaft, lamp, patch }) {
    rain([336, 144, 386, 102, 386, 229, 336, 250], 0.58)
    shaft(360, 174, 558, 397, 47, 138, ice, 0.24)
    glint(407, 279, 171, 75, blue, 0.25, 0.65, 40)
    for (const [x, y] of [
      [115, 176],
      [681, 206],
    ]) {
      lamp(x, y, 80, 0xff7635, 0.42, 'alarm')
      strip(x - 13, y + 6, x + 12, y - 5, 7, gold, 0.73, 1.85)
      glint(x - 12, y + 154, 120, 60, gold, 0.21, 0.82)
    }
    patch('directoryGlass', [484, 141, 561, 183.35, 561, 285.35, 484, 243], gold, 0.96, 1, 0, 0)
  },
  corner({ rain, lamp, shaft, plume, glint }) {
    rain([496, 68, 520, 77, 520, 150, 496, 141], 0.88)
    shaft(504, 76, 375, 296, 26, 132, ice, 0.28)
    lamp(490, 118, 181, blue, 0.22, 'passing')
    plume(509, 192, 77, 95, ice, 0.33, 0.87, -0.28)
    glint(379, 279, 191, 88, blue, 0.2, 0.81, -49)
    lamp(294, 244, 115, gold, 0.37, 'tube')
  },
  residential({ lamp, eastDoors, glint, shaft, rain }) {
    const pane = rain([685, 21, 749, 47, 749, 128, 685, 102], 0.87)
    for (const [x, y] of [
      [186, 234],
      [301, 191],
      [418, 141],
      [535, 97],
    ]) {
      shaft(x, y, x + 25, y + 112, 8, 82, gold, 0.23)
    }
    eastDoors(pane)
    glint(289, 278, 191, 66, red, 0.25, 0.53, -36)
    lamp(420, 143, 119, sun, 0.27, 'tube')
    lamp(241, 263, 101, gold, 0.28, 'passing')
  },
  daycare({ patch, rect, shaft, glint, scatter, lamp }) {
    shaft(509, 272, 235, 535, 38, 204, sun, 0.31, 0.5)
    shaft(658, 330, 401, 639, 65, 212, ice, 0.3, 0.61)
    glint(330, 491, 293, 94, sun, 0.3, 0.41, -37)
    glint(542, 563, 213, 105, sun, 0.33, 0.55, -27)
    patch('leaves', rect(446, 528, 406, 163, 48), 0x291b28, 0.36, 0.69)
    scatter(481, 411, 273, 330, 15, 0xffc75c, 'leaf')
    lamp(228, 400, 127, gold, 0.15, 'passing')
  },
  passage({ shaft, lamp, quadBatch, glint, plume, windowLight, scatter, patch, rect }) {
    // The stained pane is visible through a hand-width gap in the doors.
    patch('doorGlass', [643, 60, 767, 151, 555, 469, 373, 334], 0xffdfb4, 1, 0.64)
    // Across the same widening cone as doorGlass, measured in print units.
    // The hard edge of each band plays over the coat before scattering.
    for (const [offset, color, strength] of [
      [-0.64, 0x86bafd, 0.53],
      [-0.24, 0xffdb8f, 0.51],
      [0.16, 0xff8b73, 0.38],
    ]) {
      const end = 288
      const width = 9 + 0.17 * end
      windowLight(
        675 + 0.796 * 9 * offset,
        126 + 0.606 * 9 * offset,
        675 - 0.606 * end + 0.796 * width * offset,
        126 + 0.796 * end + 0.606 * width * offset,
        5,
        25,
        color,
        strength,
      )
    }
    scatter(589, 240, 163, 199, 42, sun)
    shaft(554, 208, 475, 364, 11, 88, gold, 0.19)
    glint(356, 436, 146, 74, gold, 0.33, 0.56, 27)
    // A draught from the chapel passes the upper shelves first.
    const light = (x) => (t) => {
      const wind = t + (x - 335) * 0.004
      return 0.87 + 0.22 * Math.sin(6.3 * wind) + 0.13 * Math.sin(13.7 * wind + x)
    }
    lamp(337, 359, 102, gold, 0.27, light(335.1))
    lamp(548, 180, 130, gold, 0.3, light(556.2))
    lamp(107.3, 441.2, 145, gold, 0.22, light(107.3), 'iconLight', rect(110, 420, 122, 140))
    // Centre each patch on its painted wick. A single batch includes
    // the shelf ends, the brass stands and the candles on the parapet.
    const wicks = [
      [185.6, 426], [335.1, 393], [369.1, 379.4], [347.1, 325.6],
      [528.8, 294.5], [556.2, 164.8], [572.5, 192.5],
      [519.2, 422.1], [602.1, 361.5], [638.7, 325.8], [107.3, 441.2],
    ]
    quadBatch('passageWicks', wicks.map(([x, y]) => rect(x, y, 44, 52)), gold, 1)
    plume(344, 398, 50, 141, sun, 0.24, 0.47, 0.48)
    plume(225, 469, 197, 93, blue, 0.145, 0.32, 0.17)
  },
  chapel({ windowLight, lamp, plume, glint, patch, scatter }) {
    // The two banks of windows are at different depths behind the pews.
    for (const [x, y, tint] of [
      [328, 385, 0xffda89],
      [419, 341, 0xb5dfff],
    ]) {
      patch('naveAir', [x - 29, y - 61, x + 29, y - 88, x + 114, y + 146, x + 6, y + 197], tint, 0.37, 0.51)
      windowLight(x, y - 44, x + 54, y + 161, 47, 104, tint, 0.21)
      scatter(x + 33, y + 44, 75, 193, 53, tint)
    }
    scatter(503, 437, 115, 198, 20, gold)
    glint(410, 538, 202, 86, 0xff9279, 0.3, 0.59, -62)
    lamp(354, 521, 139, gold, 0.23, 'fire')
    plume(528, 417, 57, 194, sun, 0.43, 0.67, -0.32)
    plume(341, 527, 80, 171, ice, 0.21, 0.53, 0.36)
  },
  lobby({ shaft, lamp, glint, scatter }) {
    shaft(183, 188, 368, 545, 65, 197, gold, 0.25, 0.42)
    shaft(211, 183, 409, 521, 18, 66, sun, 0.24, 0.53)
    glint(351, 526, 281, 139, sun, 0.21, 0.56, 78)
    glint(576, 347, 183, 62, sun, 0.22, 0.8, 29)
    for (const [x, y] of [
      [341, 324],
      [402, 300],
      [429, 330],
      [379, 349],
      [364, 305],
    ]) {
      lamp(x, y, 39, sun, 0.47, 'fire')
    }
    lamp(621, 235, 72, red, 0.3, 'alarm')
    scatter(379, 323, 66, 51, 3, sun, 'moth')
  },
  gallery({ patch, rect, shaft, lamp, glint, quadBatch }) {
    shaft(523, 165, 395, 355, 30, 74, sun, 0.18, 0.51)
    shaft(533, 204, 433, 344, 8, 25, sun, 0.15, 0.59)
    shaft(144, 61, 190, 238, 24, 79, gold, 0.2)
    lamp(231, 145, 109, ice, 0.29, 'tube')
    glint(318, 239, 282, 81, gold, 0.15, 0.61, 47)
    glint(464, 291, 121, 57, sun, 0.34, 0.8, -24)
    patch('galleryDust', rect(472, 241, 149, 154, -47), 0xffebb2, 0.74, 0.37)
    // Lay the weave under the reflected light, ahead of the moving shadow.
    const rug = patch('galleryRunner', [162, 183, 627, 344, 585.6, 366.4, 124.5, 205.3], 0xffc26a, 1)
    rug.renderOrder = -101
    const shade = patch('galleryShade', [504, 262, 538, 274, 435, 330, 401, 318], 0xffffff, 1)
    shade.renderOrder = -100
    // Leave the fluorescent tube and shaft phases in their original order.
    for (const [x, y] of [[126.3, 155.6], [199.3, 118.2]]) {
      lamp(x, y, 102, 0xffa04e, 0.36, 'warm', 'galleryGlass')
    }
    patch('passageNeon', rect(658.55, 265.1, 34, 28, 5.865), 0xffffff, 1).renderOrder = -101
    // The two gilt frames flank the tall window.
    quadBatch('galleryHoods', [
      rect(453.6, 169.8, 42, 98, 7.25),
      rect(584.7, 215.5, 50, 98, 8.63),
    ], gold, 1).renderOrder = -101
  },
  security({ patch, rect, lamp, shaft, glint, plume }) {
    // Follow each painted bezel. The right stack turns away from the desk.
    // Row order also locates the four replays in monitors.js.
    const speed = 1.35
    const tubes = [
      [137, 240, 189, 208, 191, 254, 139, 283],
      [199, 202, 258, 176, 257, 224, 201, 251],
      [265, 169, 320, 142, 321, 189, 265, 217],
      [334, 143, 400, 126, 399, 171, 334, 187],
      [135, 312, 190, 282, 193, 329, 138, 355],
      [199, 274, 257, 245, 259, 294, 202, 323],
      [264, 242, 319, 213, 323, 260, 266, 290],
      [332, 206, 392, 186, 396, 231, 335, 252],
      [165, 383, 204, 362, 205, 398, 165, 417],
      [217, 346, 258, 324, 264, 362, 222, 385],
      [267, 318, 315, 302, 318, 340, 271, 357],
    ].map((corners) => patch('crt', corners, 0x8dfff2, 0.99, speed))
    shaft(645, 280, 626, 385, 15, 82, gold, 0.38)
    lamp(240, 283, 219, 0x55ffd8, 0.21, 'neon')
    lamp(392, 208, 132, blue, 0.23, 'tube')
    glint(354, 469, 245, 155, 0x57e3dd, 0.21, 1.3, 54)
    plume(655, 573, 46, 104, ice, 0.31, 0.81, 0.22)
    const phase = (i) => tubes[i].material.uniforms.phase.value
    patch('consoleGlow', rect(256, 419, 246, 102, -59), 0x60f5e4, 0.82, speed, phase(8), phase(10))
  },
  stairs({ patch, shaft, plume, lamp, glint, rect, quadBatch }) {
    patch('stairGlass', [420, 102, 493, 143, 492, 398, 420, 295], 0xc2eaff, 0.93)
    patch('stairGlass', [416, 520, 492, 513, 492, 626, 442, 565], 0xc2eaff, 0.82)
    shaft(458, 169, 229, 353, 53, 191, blue, 0.28)
    shaft(480, 528, 258, 729, 40, 137, ice, 0.22)
    lamp(217, 566, 123, ice, 0.35, 'tube')
    lamp(431, 319, 213, ice, 0.16, 'passing')
    glint(293, 486, 206, 88, blue, 0.17, 0.61, 44)
    plume(483, 699, 146, 181, blue, 0.22, 0.69, -0.25)
    patch('landingTube', rect(209, 357, 87, 115), ice, 1, 1, 0, 0)
    patch('turnCage', rect(556.6, 554, 68, 96), gold, 1, 1, 0, 0)
    // Roof access, eighth floor, ground. Follow the rake of each plaster wall.
    quadBatch('stairSigns', [
      rect(323, 99, 45, 52, 12),
      rect(321, 338, 43, 49, 12),
      rect(318, 563, 42, 48, 11),
    ], 0xffe6b1, 0.82, 0)
  },
  executive({ shaft, lamp, plume }) {
    shaft(339, 134, 453, 289, 49, 126, sun, 0.26, 0.38)
    shaft(445, 102, 548, 263, 37, 123, gold, 0.22, 0.46)
    plume(399, 106, 51, 53, 0x795958, 0.36, 0.41, 0.47)
    lamp(164, 309, 133, gold, 0.18, 'passing')
    lamp(657, 140, 91, sun, 0.23, 'fire')
  },
  penthouse({ fire, shaft, glint, plume, lamp, strip }) {
    fire(591, 317, 24, 15)
    fire(584, 314, 10, 11)
    strip(565, 309, 606, 328, 10, gold, 0.74, 3.3)
    lamp(563, 330, 165, 0xff863a, 0.31, firelight)
    lamp(318, 499, 146, 0xff642a, 0.24, diningFire)
    shaft(179, 268, 362, 651, 43, 213, 0xffbb7f, 0.19, 0.46)
    shaft(373, 191, 495, 405, 49, 146, sun, 0.18, 0.39)
    glint(243, 589, 213, 88, blue, 0.21, 0.39, 49)
    glint(426, 440, 183, 29, ice, 0.34, 0.58, -42)
    glint(533, 612, 255, 103, gold, 0.23, 0.51, -61)
    plume(465, 535, 39, 83, sun, 0.25, 0.68, 0.31)
  },
  greenhouse({ patch, rect, shaft, scatter, glint, plume }) {
    shaft(467, 224, 220, 618, 87, 156, sun, 0.34, 0.5)
    shaft(511, 255, 347, 599, 22, 96, 0xf7ffb0, 0.31, 0.6)
    shaft(389, 186, 266, 481, 19, 94, sun, 0.23, 0.7)
    patch('gardenFloor', rect(429, 485, 288, 332), 0xffefae, 0.91, 1, 0, 0)
    scatter(401, 411, 384, 405, 41, 0xa8bc4e, 'leaf')
    scatter(355, 536, 173, 213, 13, 0xffdb68, 'leaf')
    plume(438, 607, 256, 187, 0xcceaae, 0.18, 0.56, 0.16)
    glint(448, 546, 119, 161, sun, 0.3, 0.76)
    patch('gardenVent', rect(294, 305, 28, 37, -7.56), ice, 1, 1, 0, 0)
    patch('gardenFountain', rect(402, 545, 86, 62), 0xe2fff3, 0.89, 1, 0, 0)
    patch('herbSpray', rect(424, 628, 72, 54), 0xd2fff4, 1, 1, 0, 0)
  },
  neon({ strip, glint, shaft, plume, lamp, quadBatch, patch }) {
    strip(93, 259, 193, 135, 19, 0xff58bf, 0.96, 2.5)
    lamp(146, 200, 194, 0xff1978, 0.32, 'neon')
    lamp(373, 108, 124, 0x43eedd, 0.29, 'tube')
    shaft(595, 196, 487, 358, 57, 195, 0xff632b, 0.34, 1.68)
    glint(517, 290, 227, 115, rose, 0.24, 1.27, 48)
    plume(355, 229, 192, 113, 0x7ebbc5, 0.2, 0.47, -0.38)
    patch('cinemaPlate', [560, 119.1, 617, 147.6, 617, 163.6, 560, 135.1], 0xffbf6f, 1, 1, 0, 0)
    quadBatch('posterGlass', [
      [679.4, 227.9, 704.2, 239.4, 704.2, 300.4, 679.4, 289.4],
      [712.5, 245.4, 737.3, 256.2, 737.3, 316.9, 712.5, 306.8],
      [745.7, 261.6, 769.8, 272.6, 769.8, 333.3, 745.7, 323.6],
    ], 0xffffff, 1)
  },
  jazz({ shaft, plume, glint, lamp, strip, patch, windowLight }) {
    shaft(563, 211, 501, 401, 14, 125, rose, 0.43, 1.18)
    shaft(360, 201, 450, 457, 12, 154, blue, 0.26, 1.09)
    shaft(457, 198, 584, 441, 11, 119, gold, 0.34, 0.89)
    lamp(548, 374, 157, red, 0.28, 'neon')
    lamp(245, 343, 144, 0xe33751, 0.36, 'neon')
    plume(467, 454, 267, 194, 0xf4afd3, 0.23, 0.63, 0.14)
    plume(259, 355, 90, 165, blue, 0.34, 0.79, -0.29)
    glint(437, 501, 237, 145, rose, 0.28, 0.99, 43)
    strip(147, 314, 266, 257, 13, rose, 0.62, 2.61)
    patch('standLamp', [503, 302, 556, 302, 558, 413, 477, 406], 0xffddac, 0.96)
    windowLight(530, 325, 514, 390, 16, 54, 0xffd99f, 0.49)
  },
  cinema({ patch, rect, shaft, lamp, plume, quadBatch }) {
    // Center on the axle between the two flanges. One turn per 48 frames of the 18 fps film.
    patch('projector', rect(205.05, 295.85, 26, 26), ice, 1, (2 * Math.PI * 18) / 48, 0, 0)
    patch('film', [566, 228, 703, 292, 703, 441, 566, 374], 0xffe5bc, 1, 1, 0, leader)
    shaft(185, 304, 656, 329, 10, 188, sun, 0.39, 2.8)
    shaft(186, 304, 583, 311, 4, 55, ice, 0.22, 2.24)
    lamp(189, 304, 62, ice, 0.64, (t) => 0.88 + 0.39 * beacon(t))
    lamp(613, 368, 195, sun, 0.16, (t) => 0.76 + 0.42 * beacon(t))
    patch('reflectedFilm', rect(570, 466, 217, 101, 48), 0xffe8cb, 1, 1, 0, leader)
    plume(358, 395, 161, 131, sun, 0.18, 0.63, -0.13)
    patch('reflectedFilm', rect(418, 561, 368, 192, -43), 0xffe8cf, 1, 1, 1, leader)
    lamp(489, 412, 205, 0xffe8cb, 0.31, (t) => 0.18 + 1.37 * beacon(t))
    patch('filmLint', rect(375, 316, 372, 124, 10), 0xffe6b6, 0.84, 1, 0, leader)
    // Upper left corner of each riser in the print. The first tread
    // is a little deeper than its neighbours.
    const stairs = [
      [625.3, 518.7], [634.8, 530.3], [642.9, 542.2], [651.3, 554.4], [658.2, 566.7],
    ]
    quadBatch('aisleLight', stairs.map(([x, y]) => rect(x + 12, y + 1.24, 24, 18, -5.76)), sun, 1)
  },
  tunnel({ plume, glint, lamp, shaft, patch, rect }) {
    // Three vents in the print feed a shared cloud below the overhead pipe.
    patch('pipeMeter', rect(364, 217, 26, 37), gold, 1, 1, 0, 0)
    patch('steamJets', rect(315, 233, 94, 112), ice, 1, 1, 0, 0)
    patch('steamBank', rect(329, 187, 120, 107), 0xffedd3, 1, 1, 0, 0)
    plume(511, 216, 123, 67, sun, 0.36, 1.45, 0.3)
    shaft(428, 164, 492, 250, 31, 111, gold, 0.26)
    glint(438, 238, 158, 51, sun, 0.3, 0.81, -34)
    glint(239, 326, 107, 64, sun, 0.24, 0.9, -23)
    lamp(627, 83, 165, ice, 0.32, 'tube')
    lamp(225, 235, 85, gold, 0.35, 'fire')
    patch('pipeFall', rect(75, 313, 10, 119), ice, 1, 1, 0, 0)
    patch('pipeSplash', rect(74, 362, 41, 19), ice, 1, 1, 0, 0)
  },
  junction({ water, ripple, plume, lamp, shaft, glint, patch, rect }) {
    // The walk passes behind the concrete pier. Cut its silhouette out
    // of the water stencil only, keeping the wet footstep boundary intact.
    const west = floods.junction[0]
    water([...west.slice(0, 8), 400, 289, 382, 282, 368, 290, 368, 324, ...west.slice(10)], 0.68).material.defines.GATE_LIGHT = 1
    water(floods.junction[1], 0.69)
    for (const [x, y] of [
      [335, 318],
      [426, 315],
      [533, 388],
    ])
      ripple(x, y, 48, 0.61)
    plume(401, 296, 121, 106, blue, 0.33, 0.95, -0.37)
    const signal = lamp(113, 349, 142, red, 0.48, 'alarm')
    const furnace = lamp(642, 144, 164, 0xff731e, 0.24, 'fire')
    shaft(543, 294, 539, 427, 17, 104, ice, 0.24)
    glint(225, 381, 178, 73, red, 0.21, 1.34, -44)
    const door = patch('junctionRelay', rect(119, 398, 96, 148), red, 1)
    door.material.uniforms.amount = signal
    const bars = patch('boilerGrille', rect(648, 172, 115, 113), 0xffb459, 1)
    bars.material.uniforms.amount = furnace
    patch('sluiceGate', rect(334, 248, 58, 72, -16.53), ice, 1, 0, 0, 0).material.defines.GATE_LIGHT = 1
    patch('toolRail', rect(551, 315, 24, 22, 6.48), ice, 1, 0, 0, 0)
  },
  boiler(fx) {
    const { fire, lamp, plume, glint, shaft } = fx
    const leaks = [
      plume(564, 159, 135, 148, blue, 0.48, 1.4, 0.4),
      plume(690, 238, 121, 182, ice, 0.48, 1.49, -0.35),
      plume(603, 535, 104, 138, ice, 0.55, 1.8),
      plume(244, 466, 137, 124, blue, 0.35, 0.83, -0.23),
    ]
    leaks[2].material.defines.RISER_JET = 1
    fire(646, 579, 32, 26)
    fire(542, 579, 15, 24)
    lamp(474, 538, 240, 0xff6817, 0.34, 'fire')
    glint(499, 633, 221, 97, 0xff7128, 0.32, 1.4, -35)
    shaft(142, 342, 202, 503, 24, 121, ice, 0.24)
    fx.boilerWorks = boilerWorks(fx, leaks)
    // Keep the painted heat behind the steam, sparks and existing light.
    const { patch, rect, quadBatch } = fx
    const grates = quadBatch('firebed', [rect(531, 562, 63, 54), rect(647, 563, 58, 51)], 0xffbc45, 1)
    const puddle = patch('firebed', rect(532, 669, 99, 56), 0xffbc45, 1, 1, 1, 0)
    grates.renderOrder = puddle.renderOrder = leaks[0].renderOrder - 1
    Object.assign(puddle.material, { stencilFuncMask: 5, stencilRef: 4 })
    // The enamel shade throws light past the door, under the steel walk.
    const power = 0.37
    const beam = shaft(274, 450, 254, 566, 14, 90, 0xffd48a, power, 0.42)
    const tile = patch('boilerTile', rect(256, 558, 122, 64), 0xffcb78, 1, 1, 0, 0)
    tile.renderOrder = puddle.renderOrder
    beam.modulated = true
    fx.boilerLamp = (height) => {
      // A crossing on the catwalk neither catches the light nor stops it below.
      const ground = Math.max(0, 1 - height / 48)
      beam.power = power * ground
      tile.material.uniforms.param.value = ground
    }
  },
  storage({ water, lamp, plume, shaft, ripple, patch, rect }) {
    const basin = water(floods.storage[0], 0.92)
    ripple(470, 551, 63, 0.56)
    ripple(361, 606, 85, 0.46)
    ripple(510, 616, 76, 0.67)
    shaft(626, 230, 539, 333, 20, 115, ice, 0.28)
    const alarm = lamp(511, 163, 134, red, 0.39, 'alarm')
    const glass = patch('alarmGlass', rect(486, 178, 112, 134), red, 1)
    const buoy = patch('lifeRing', rect(454, 240, 28, 45), red, 1)
    buoy.material.uniforms.param = alarm
    glass.material.uniforms.alarmPower = alarm
    basin.material.uniforms.alarmPower = alarm
    plume(450, 618, 221, 175, 0xaadbe0, 0.22, 0.61, 0.29)
    // One slow ballast dip, shared by the glass, wall, landing and porter.
    lamp(617, 214, 196, 0x92ddff, .38, storageBallast, 'storageTube', rect(604, 237, 112, 121))
  },
}
