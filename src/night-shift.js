import { highWindows } from './penthouse.js'
import { keyGlint } from './keyglint.js'
import { floorMouse } from './whiskers.js'
import { flyingLetter } from './paper.js'
import { pulse, signal, hushed } from './cues.js'

const gold = 0xffc26a,
  ice = 0x93ddff,
  lilac = 0xf68aff,
  green = 0x75ffcb,
  dark = 0x120e0c

// Slopes specify the rise at the right edge of a painted surface.
// The light crossing a floor also reaches the porter at the same instant.
export function nightShift(name, room, fx) {
  const { patch, rect, lamp, scatter, plume } = fx
  function sweep(x, y, w, h, slope, color = gold, rate = 0.56) {
    patch('blinds', rect(x, y, w, h, slope), color, 0.22, rate, 0, 0)
    for (const side of [-1, 1]) {
      lamp(x + side * w * 0.28, y + side * slope * 0.56, w * 0.63, color, 0.14, (t) =>
        Math.exp(-((0.56 * side - 0.78 * Math.sin(t * rate)) ** 2) * 5),
      )
    }
  }
  // Sparkle follows the actual polished edges of pendants and glass.
  function facets(x, y, w, h, color = gold, rate = 0.38) {
    patch('crystal', rect(x, y, w, h), color, 0.79, rate)
  }
  function figure(x, y, w, h, slope = 0) {
    return patch('passer', rect(x, y, w, h, slope), dark, 0.71, 1, w / h, 0.9)
  }
  function birds(x, y, w, h, slope = 0) {
    patch('flight', rect(x, y, w, h, slope), 0x18232a, 0.81, 1, 0, 1.7)
  }
  function mist(x, y, w, h, slope = 0, color = ice) {
    patch('drift', rect(x, y, w, h, slope), color, 0.29, 0.76)
  }
  function paper(x, y, u, v, height, w = 14, period = 13, offset = 0) {
    flyingLetter(patch, [x, y], [u, v], height, w, period, -offset / period)
  }
  function leak(x, y, period, h = 76) {
    patch('drip', rect(x, y - 0.2 * h, 54, h), ice, 0.91, 1 / period, h / 54, 0)
  }
  function arc(x, y, period, start, color = gold) {
    patch('sparks', rect(x, y + 26, 131, 104), color, 0.98, 1, period, -start)
    lamp(
      x,
      y,
      132,
      color,
      0.43,
      (t) => pulse((t + period - start) % period, 0, 0.67) * (0.78 + 0.21 * Math.cos(27 * t)),
    )
  }
  const flash = (t) => pulse(t % 22, 4, 0.55) + 0.69 * pulse(t % 22, 4.63, 1.25)
  function storm(x, y, w) {
    lamp(x, y, w, ice, 0.49, flash)
    lamp(x + 105, y + 152, w * 1.6, ice, 0.23, flash)
  }
  function halo(x, y, w, h, count, color = gold) {
    scatter(x, y, w, h, count, color, 'firefly')
  }
  let lounge, sidedoor, hireGuest, grinder, junctionDrop, scurry, tray, box, reflectedBox, waltz, crossing, papers
  switch (name) {
    case 'apartment':
      storm(197, 337, 320)
      // Moving spindles of light from the window high over the stairwell.
      fx.shaft(250, 317, 427, 486, 29, 96, ice, 0.15, 0.36)
      sweep(401, 469, 303, 130, 68, ice, 0.43)
      break
    case 'hall':
      scurry = floorMouse(fx, room.playerScale, 403, 423, 435, -91)
      sweep(517, 344, 381, 87, -79)
      break
    case 'pool':
      patch('caustics', rect(452, 535, 186, 61, 57), green, 0.25, 0.56)
      mist(521, 686, 477, 117, 51)
      break
    case 'locker':
      mist(605, 491, 295, 152, -49)
      leak(770, 604, 3.6, 115)
      break
    case 'library':
      paper(390, 552, 476, 676, 298, 21, 17)
      patch('stained', rect(547, 742, 336, 102, -53), gold, 0.36, 0.29)
      break
    case 'bowling':
      lamp(259, 432, 123, gold, 0.36, (t) => (hushed.has('bowling') ? 0 : pulse(t % 12, 2.86, 0.64)))
      break
    case 'harvest':
      sweep(369, 303, 323, 107, -26)
      facets(382, 215, 310, 93)
      break
    case 'pears':
      facets(505, 256, 167, 121, gold, 0.46)
      break
    case 'beekeeper':
      scatter(505, 249, 128, 92, 12, 0xd39533, 'bee')
      mist(217, 285, 119, 72, -32, gold)
      break
    case 'cider':
      plume(318, 265, 102, 119, gold, 0.44, 1.38, 0.39)
      break
    case 'barrels':
      scurry = floorMouse(fx, room.playerScale, 414, 300, 282, -56)
      plume(246, 240, 32, 65, gold, 0.38, 0.73, 0.19)
      break
    case 'skates':
      // Keep the hat at the level of the two portholes and the feet
      // on the line of the sill, behind the Cocoa Bar doors.
      hireGuest = figure(698, 263.6, 166, 124, 33)
      hireGuest.material.defines.HIRE_DOORS = 1
      sweep(399, 294, 324, 76, 61, lilac)
      break
    case 'blade': {
      // Centre the spill at the exposed front rim, clear of the motor.
      grinder = patch('grinding', rect(477.5, 213.4, 96, 64), gold, 1, 1, 11, -3.4)
      const flash = lamp(496.5, 207.4, 119, gold, 0.52, (t) =>
        grinder.visible ? pulse((t + 7.6) % 11, 0, 0.67) * (0.78 + 0.21 * Math.cos(27 * t)) : 0,
      )
      const runner = patch('honedSteel', rect(459, 201, 42, 15), ice, 1)
      runner.material.uniforms.param = flash
      break
    }
    case 'rink':
      // Follow the existing spotlight on the scratched ice with its key light.
      for (let i = -1; i <= 1; i++) {
        lamp(396 + 126 * i, 282 - 23 * i, 116, ice, 0.17, (t) =>
          Math.exp(-6 * (Math.sin((t * Math.PI) / 9) - i) ** 2),
        )
      }
      break
    case 'organ':
      for (let i = 0; i < 8; i++) {
        lamp(198 + i * 29, 167 + 11 * i, 73, i % 2 ? ice : gold, 0.36, (t) => pulse(t % 9, i * 0.75, 1.7))
      }
      facets(315, 209, 212, 129, gold, 0.41)
      break
    case 'cocoa':
      mist(466, 281, 180, 71, 22, gold)
      break
    case 'claims':
      figure(403, 184, 359, 109, 56)
      tray = patch('watchTray', [322.61, 162.95, 342.94, 168.94, 335.61, 173.58, 315.54, 167.27], 0xefab50, 1, 1, 0, 0)
      paper(422, 257, 485, 321, 46, 11, 16, 6)
      break
    case 'watch':
      facets(393, 174, 230, 101)
      sweep(440, 328, 272, 106, -14, ice, 0.26)
      break
    case 'pendulum':
      sweep(431, 350, 185, 73, -3, gold, Math.PI)
      scatter(438, 318, 125, 85, 27, gold)
      break
    case 'twelve':
      sweep(372, 263, 341, 86, 58, gold, 0.25)
      break
    case 'minute':
      patch('rain', [260, 125, 301, 104, 301, 173, 260, 193], ice, 0.76, -0.56)
      patch('rain', [137, 226, 161, 196, 161, 268, 137, 294], ice, 0.73, -0.56)
      patch('milkyGlass', rect(416, 195, 120, 144), 0xffc776, 0.86)
      break
    case 'clocking':
      // The card feed and the light box share the stage clock in dawnWorks.
      break
    case 'colour':
      patch('stained', rect(340, 404, 235, 110, 31), lilac, 0.27, 0.25)
      mist(343, 203, 171, 60, -36, green)
      break
    case 'backdrop':
      mist(353, 251, 278, 152, -68)
      birds(353, 244, 232, 109, -52)
      patch('loftSea', [302, 353, 509, 245, 509, 293, 302, 400], 0xffcd80, 0.9, 1, 0, 0)
      break
    case 'horizon':
      birds(430, 128, 304, 94, 43)
      mist(370, 211, 277, 66, 44)
      break
    case 'lighting':
      arc(251, 244, 16, 1, ice)
      break
    case 'rotunda':
      figure(734, 204, 57, 107, 14)
      sweep(303, 250, 288, 76, 42)
      break
    case 'luggage': {
      const period = 16, draft = 5
      flyingLetter(patch, [318.7, 326], [361, 392], 114, 15.6, period, -draft / period, 'case')
      patch('claimStub', rect(480, 349, 29, 30), 0xffde97, 1, 1 / period, 0, -draft / period)
      scurry = floorMouse(fx, room.playerScale, 413, 383, 214, 47)
      break
    }
    case 'winding':
      arc(484, 284, 12.8, 4.1)
      plume(487, 286, 94, 164, ice, 0.32, 1.23, 0.43)
      break
    case 'platform':
      mist(390, 173, 337, 139, 35)
      sweep(452, 312, 340, 101, 64, ice, 0.78)
      break
    case 'gondola':
      figure(300, 190, 211, 102, -53)
      sweep(421, 357, 279, 101, -54, ice, 0.78)
      break
    case 'reception':
      waltz = [
        patch('ballroomGlass', rect(681, 147, 122, 109, 23), gold, 1, 1, 0, 0),
        patch('ballroomGlass', [592, 200, 728, 250, 603, 304, 467, 254], gold, 1, 1, 1, 0),
      ]
      waltz[1].material.stencilFuncMask = 5
      waltz[1].material.stencilRef = 4
      sweep(400, 284, 294, 81, -44)
      break
    case 'cloakroom':
      paper(294, 311, 365, 389, 161, 15, 19, 4)
      break
    case 'linen':
      for (const [x, y, rate] of [
        [327, 273, 1.31],
        [377, 248, -1.5],
        [425, 224, 1.73],
      ])
        patch('drum', rect(x, y, 28, 34, -7), ice, 0.91, rate)
      mist(329, 390, 218, 74, -23)
      break
    case 'ballroom':
      facets(409, 166, 142, 133)
      patch('dance', rect(403, 354, 387, 136, -32), gold, 0.26, 0.22)
      break
    case 'suite':
      figure(393, 130, 54, 108, 0)
      mist(393, 145, 140, 86, -21)
      break
    case 'radio':
      sweep(409, 252, 399, 92, 69, 0xff3e30, 0.91)
      break
    case 'studio':
      lamp(460, 223, 133, gold, 0.46, signal)
      break
    case 'foley':
      scatter(365, 275, 97, 110, 22, gold)
      break
    case 'transmitter':
      patch('haze', rect(311, 311, 264, 124, 38), 0x90dcff, 0.19, 0.48)
      break
    case 'promenade':
      birds(283, 172, 146, 77, -17)
      facets(281, 153, 107, 105, gold)
      break
    case 'bathhouse':
      mist(423, 285, 331, 91, 45)
      patch('caustics', rect(398, 292, 260, 91, 42), green, 0.28, 0.5)
      break
    case 'restaurant':
      birds(355, 86, 216, 82, -32)
      sweep(442, 296, 302, 99, 59)
      break
    case 'beach':
      birds(455, 144, 342, 125, 45)
      mist(457, 365, 349, 73, 57)
      break
    case 'postal':
      patch('postalClock', rect(540, 160, 24, 27, 5.1), 0xff3216, 1, 1, 0, 0)
      break
    case 'sorting':
      scurry = floorMouse(fx, room.playerScale, 428, 317, 216, -46)
      break
    case 'dispatch':
      plume(568, 330, 56, 94, ice, 0.34, 1.05, 0.25)
      mist(549, 313, 128, 105)
      break
    case 'archive':
      lamp(415, 374, 122, gold, 0.15, (t) => pulse(t % 14, 3.2, 2.7))
      break
    case 'utility':
      plume(390, 192, 81, 121, ice, 0.41, 1.3, -0.31)
      break
    case 'laundry':
      figure(192, 238, 84, 85, -22)
      leak(505, 614, 4.8, 132)
      break
    case 'collector':
      paper(275, 429, 364, 532, 94, 16)
      break
    case 'landing':
      // The same silhouette falls across the threshold and the parquet.
      patch('landingPasser', rect(361, 185, 47, 100, -12), dark, 0.83, 1, 0.47, 0.9)
      crossing = patch('landingShadow', [336, 249, 386, 224, 551, 349, 502, 373], dark, 0.78, 1, 0.47, 0.9)
      fx.landingShadow = crossing.material.uniforms
      break
    case 'corner':
      scurry = floorMouse(fx, room.playerScale, 307, 384, 214, -95)
      sweep(307, 373, 294, 68, -69, ice)
      break
    case 'residential':
      sweep(410, 248, 312, 63, -60)
      papers = [
        patch('eastPaper', [424, 204, 450, 204, 450, 226, 424, 226], 0xffcb89, 1, 1, 0, 0),
        patch('eastPaper', [190, 292, 221, 292, 221, 313, 190, 313], 0xffcb89, 1, 1, 0, -1.14),
      ]
      break
    case 'daycare':
      patch('playroom', rect(456, 525, 486, 180, 27), gold, 0.92, 1, 0, 0)
      patch('coatPegs', rect(120, 416, 51, 38), gold, 1, 1, 0, 0)
      break
    case 'passage':
      scurry = floorMouse(fx, room.playerScale, 442, 391, 244, -66)
      mist(413, 325, 279, 96, 62)
      break
    case 'chapel':
      patch('lancets', rect(414, 532, 354, 98, -79), lilac, 0.78, 0.28, 0, 1.17)
      facets(546, 173, 175, 204, ice, 0.31)
      break
    case 'lobby':
      patch('leadGlass', rect(385, 317, 150, 142), gold, 0.96, 0.59).renderOrder = 2
      sweep(363, 539, 317, 93, 46, gold, 0.24)
      sidedoor = patch('blackout', [710, 498, 747, 498, 747, 628, 710, 628], dark, 1, 1, 0, 0)
      break
    case 'gallery':
      lamp(513, 208, 134, gold, 0.092, 'warm')
      break
    case 'security':
      lamp(245, 275, 186, green, 0.24, 'neon')
      break
    case 'stairs':
      birds(455, 219, 124, 97, 26)
      mist(446, 227, 165, 108, 27)
      break
    case 'executive':
      birds(374, 117, 212, 58, -46)
      break
    case 'penthouse':
      birds(297, 265, 307, 129, -62)
      lounge = highWindows(fx, flash)
      break
    case 'greenhouse':
      halo(457, 346, 315, 230, 16, 0xffe987)
      mist(400, 560, 224, 89)
      break
    case 'neon':
      patch('bulbs', rect(600, 160.7, 130, 19, 32.59), 0xff8932, 1)
      mist(546, 314, 216, 91, 49, lilac)
      break
    case 'jazz': {
      patch('dance', rect(446, 571, 271, 115, -46), 0xff6048, 0.61, 0.56, 0, 0)
      patch('dance', rect(454, 567, 248, 115, -46), 0x5aafff, 0.47, -0.35, 0, 1.6)
      lamp(474, 522, 163, 0xff8a59, 0.24, (t) => 0.72 + 0.42 * Math.cos(t * 1.13))
      // Both patches use the same spindle. Keep the floor below the booths.
      const turn = Math.PI / 90
      patch('mirrorBall', rect(413.4, 259.3, 34.4, 34.4), ice, 1, turn, 0, 0)
      patch('mirrorFloor', [
        335, 580, 369, 548, 394, 524, 451, 493, 480, 506, 494, 526, 527, 522,
        540, 503, 582, 523, 561, 551, 590, 575, 580, 604, 527, 615, 499, 601,
        469, 611, 410, 627, 375, 611, 339, 612,
      ], ice, 1, turn, 0, 0)
      patch('bottleGlass', [143, 280, 222, 242, 222, 317, 143, 355], ice, 1, turn, 0, 0)
      break
    }
    case 'cinema':
      mist(415, 311, 422, 92, 9, gold)
      scatter(295, 311, 101, 69, 18, gold)
      break
    case 'tunnel':
      scurry = floorMouse(fx, room.playerScale, 482, 246, 276, -60)
      mist(482, 275, 289, 86, -63)
      break
    case 'junction':
      junctionDrop = patch('junctionDrop', rect(513, 351, 76, 112), ice, 0.94, 1 / 3.3, 0, 0)
      mist(443, 369, 336, 92, 34)
      break
    case 'boiler':
      arc(637, 580, 7, 1)
      break
    case 'storage':
      leak(444, 544, 4.1, 152)
      mist(437, 531, 379, 124, 53, green)
      break
    default:
      throw new Error('Missing night shift in ' + name)
  }
  keyGlint(name, room, fx)
  if (name === 'ballroom') {
    box = patch('bulbBox', rect(476, 280, 56, 58), gold, 1, 1, 0, 0)
    reflectedBox = patch('bulbBox', rect(211, 162, 24, 21), gold, 1, 1, 1, 0)
    // Under the pool of moving light, reflections and contact shadows.
    box.renderOrder = reflectedBox.renderOrder = -101
  }
  // What he has done to the room tonight.
  return ({ bare, pledgeReturned, bulbsTaken, dancing }, reduced, time, player) => {
    lounge?.(time, reduced, player)
    if (waltz) {
      // The pair stay in hold at the end of the order, including on re-entry.
      const stopped = dancing === 'struck' || dancing === 'cadence'
      for (const pane of waltz) {
        pane.material.uniforms.speed.value = stopped ? 0 : 1
        pane.material.uniforms.phase.value = stopped ? 0.9 : 0
      }
    }
    if (box) {
      box.material.uniforms.param.value = Number(!!bulbsTaken)
      reflectedBox.visible = !!bulbsTaken
    }
    if (tray) tray.material.uniforms.param.value = Number(!!pledgeReturned)
    scurry?.(time, reduced)
    // Skip the two newspaper corners between gusts. Use the same held
    // clock and phase as the printed surface when motion is reduced.
    if (papers) {
      for (const sheet of papers) {
        const t = (time + sheet.material.uniforms.phase.value + 11.7) % 11.7
        sheet.visible = t > 0.7 && t < 3.6
      }
    }
    if (hireGuest) hireGuest.visible = (time + hireGuest.material.uniforms.phase.value) % 17 < 3.34
    if (crossing) crossing.visible = (time + 0.9) % 17 < 2.31
    if (junctionDrop) junctionDrop.visible = !reduced
    if (grinder) grinder.visible = !reduced && (time + 7.6) % 11 < 1.13
    if (sidedoor) sidedoor.material.uniforms.param.value = Number(!!bare)
  }
}
