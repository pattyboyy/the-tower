import { dryLeaves } from './foley-leaves.js'
import { clippings, foldingTable } from './laundry-paper.js'
import { Vector2 } from 'three'
import { phoneRelay } from './carrier.js'
import { dryingLine } from './lather.js'
import { panorama } from './harbour.js'
import { windfall } from './pear-gallery.js'
import { scenicLoft } from './scenic-loft.js'
import { dawnWorks } from './dawn-works.js'
import { transmission } from './transmission.js'
import { world, sin } from './navigation.js'
import { beltCorners } from './mail-belt.js'
import { flyingLetter } from './paper.js'
import { pulse, lettersPerSecond, mailTubes, drops, signal, sand } from './cues.js'

const amber = 0xffbc59,
  ivory = 0xfff1c7,
  red = 0xff3216,
  mint = 0x86ffe5,
  blue = 0x90dcff

// Pool the prints. Each touchdown is consumed once, even across pauses.
function beachTracks({ patch, rect }) {
  const pool = Array.from({ length: 22 }, () => {
    const mesh = patch('footprint', rect(512, 700, 11, 11 * sin), ivory, 0, 0)
    mesh.visible = false
    return { mesh, start: -20 }
  })
  let previous,
    index = 0
  return (t, contact, reduced) => {
    if (contact !== previous) {
      previous = contact
      if (!reduced && sand(contact)) {
        const print = pool[index]
        index = (index + 1) % pool.length
        print.start = t
        print.mesh.position.set(...world(contact))
        print.mesh.material.uniforms.param.value = contact.yaw ?? 0
      }
    }
    for (const { mesh, start } of pool) {
      const age = t - start
      mesh.visible = age >= 0 && age < 13
      if (mesh.visible) mesh.material.uniforms.amount.value = 0.85 * (1 - (age / 13) ** 2)
    }
  }
}

export function stageEffects(name, fx) {
  const { patch, rect, lamp, plume, scatter } = fx
  const tracks = []
  function animate(mesh, uniform, value) {
    const target = mesh.material.uniforms[uniform]
    tracks.push((t) => {
      target.value = value(t)
    })
  }
  function spill(x, y, w, h, color, value, slope = 0) {
    animate(patch('spill', rect(x, y, w, h, slope), color, 0), 'amount', value)
  }
  function dial(x, y, w, h, tilt, value) {
    animate(patch('dial', rect(x, y, w, h, tilt), 0x32100b, 0.96), 'param', value)
  }
  function meter(x, y, w, h, tilt, color) {
    animate(patch('meter', rect(x, y, w, h, tilt), color, 0.98), 'param', signal)
  }
  switch (name) {
    case 'pears':
      return windfall(fx)
    case 'backdrop':
      return scenicLoft(fx)
    case 'clocking':
      return dawnWorks(fx)
    case 'lighting': {
      const arc = (t) => pulse(t % 16, 1.02, 0.36) * 0.57 + pulse(t % 16, 1.49, 12.31)
      lamp(185, 212, 136, amber, 0.53, arc)
      // Asta's mark faces the two stops of Frank's camera walk.
      fx.quadBatch('stageTape', [
        rect(367, 349, 39, 22),
        rect(435, 378, 39, 22),
        rect(486, 399, 39, 22),
      ], ivory, 1, 0)
      spill(198, 216, 91, 136, ivory, (t) => 0.38 * arc(t), -22)
      spill(271, 305, 204, 89, amber, (t) => 0.34 * arc(t), -45)
      break
    }
    case 'rotunda':
      // The till strikes at 2 s. The ticket tears free on the paper cue.
      flyingLetter(patch, [282.5, 173.55], [311, 211], 27.8, 12.4, 14, -2.65 / 14, 'ticket')
      break
    case 'platform':
    case 'gondola': {
      // The boarding bell and light stay in sync across both doors.
      const ding = (t) => pulse(t % 18, 2.94, 0.48) + pulse(t % 18, 3.54, 0.48)
      if (name === 'platform') {
        lamp(554, 207, 40, amber, 0.61, ding)
        lamp(649, 236, 40, amber, 0.61, ding)
        const pools = fx.quadBatch('boardingPool', [
          rect(553, 304, 86, 53, 13),
          rect(644, 326, 82, 42, 12),
        ], amber, 1)
        animate(pools, 'param', ding)
      } else {
        lamp(550, 182, 36, amber, 0.45, ding)
        spill(477, 312, 113, 43, amber, (t) => ding(t) * 0.24, -45)
      }
      break
    }
    case 'collector': {
      const paper = clippings(fx)
      // Three sets behind the stacks and one by the bed. The curved
      // glass catches the room even with the sets switched off.
      const glass = fx.quadBatch('cabinetGlass', [
        [265.2, 258.1, 285.3, 247.8, 284.3, 262.9, 265.8, 272.1],
        [265.3, 281.3, 293.6, 265.6, 297.3, 288.2, 270.1, 302.8],
        [301.2, 267.9, 323.9, 254.8, 326.4, 275.1, 304.9, 287.2],
        [563.6, 381.6, 589.7, 389.0, 589.5, 408.9, 563.9, 401.6],
      ], 0xa6dfff, 1)
      const visitor = new Vector2()
      glass.material.uniforms.contactPoint = { value: visitor }
      return (time, contact, reduced, player) => {
        paper(time, contact, reduced)
        visitor.set(player.x, player.y)
      }
    }
    case 'laundry': {
      const papers = foldingTable(fx)
      const glass = fx.quadBatch('drinkCase', [
        [622, 406.7, 671.2, 437.9, 671.2, 525, 622, 493.7],
        [614, 531, 673, 568.5, 651, 628, 592, 590.5],
      ], 0xbef8f0, 1)
      const visitor = new Vector2()
      const u = glass.material.uniforms
      u.contactPoint = { value: visitor }
      const tube = (t) => 0.91 + 0.05 * Math.sin(1.8 * t) - 0.47 * Math.max(0, Math.cos(t * 0.87 - 2)) ** 38
      fx.lamp(631, 467, 131, 0xbef8f0, 0.24, tube)
      return (time, contact, reduced, player) => {
        papers(time, contact, reduced, player)
        visitor.set(player.x, player.y)
        u.param.value = tube(time)
      }
    }
    case 'linen':
      return dryingLine(fx)
    case 'postal': {
      // One tube over the boxes. Drive the key light, tarnished brass and
      // floor from the same slow fluctuation, even when the clock is held.
      const tube = (t) => 0.87 + 0.09 * Math.sin(1.74 * t) + 0.04 * Math.sin(3.62 * t)
      const visitor = { value: new Vector2() }
      const boxes = patch('boxes', [213, 46, 456, 149, 456, 192, 213, 87], amber, 1, 1, 0, 0)
      const floor = patch('postalStone', rect(311, 195, 252, 91, 53.55), mint, 1, 1, 0, 0)
      const strength = boxes.material.uniforms.param
      floor.material.uniforms.param = strength
      for (const mesh of [boxes, floor]) mesh.material.uniforms.contactPoint = visitor
      lamp(286, 71, 115, 0xb3ffef, 0.27, tube)
      patch('haze', rect(184, 144, 180, 65, 21), mint, 0.086, 0.52)
      // The gap under box 21 is at (260.8, 92.7) on the painted wall.
      const period = 10
      const phase = 0.13
      flyingLetter(patch, [260.8, 132.52], [214, 181], 44, 16, period, phase, 'slot')
      patch('boxFlap', rect(260, 92, 14, 9, 2.975), amber, 1, 1 / period, 0, phase)
      return (t, contact, reduced, player) => {
        visitor.value.set(player.x, player.y)
        strength.value = tube(t)
      }
    }
    case 'sorting':
      patch('conveyor', beltCorners, ivory, 0.97, lettersPerSecond, 0, 0)
      flyingLetter(patch, [358, 333], [408, 394], 25, 13, 7, 0.52)
      patch('haze', rect(508, 268, 226, 91, -51), ivory, 0.17, 0.69)
      spill(648, 113, 182, 90, ivory, (t) => 0.3 * pulse(t % 14, 2, 5), 41)
      spill(433, 327, 299, 132, ivory, (t) => 0.21 * pulse(t % 14, 2, 5), -53)
      break
    case 'dispatch': {
      const cycle = (t) => t % 5
      // Pre-charge, thump, pressure release. Staggered by the receiver cycle.
      for (const { x, lampY: y, phase: offset } of mailTubes) {
        const flash = (t) => pulse((t + offset) % 15, 0.21, 0.98)
        lamp(x, y, 79, mint, 0.57, flash)
        spill(x, y + 26, 100, 62, mint, (t) => flash(t) * 0.38)
        animate(
          patch('vapor', rect(x, y - 9, 44, 62), ivory, 0, 1.6, 0.21),
          'amount',
          (t) => 0.65 * pulse((t + offset) % 15, 2.79, 1.7),
        )
      }
      for (let i = 0; i < 8; i++)
        dial(374 + i * 9.45, 316 - i * 4.3, 4.7, 5.4, -1, (t) => 0.24 + 0.59 * pulse(cycle(t), i * 0.11, 2.8))
      dial(586.5, 325.5, 11, 13, 2, (t) => 0.21 + 0.69 * pulse(cycle(t), 0.12, 3.1))
      patch('lamps', rect(389, 203, 48, 5, -11), mint, 0.93, 1, 9)
      patch('lamps', rect(441, 219, 41, 6, -9), mint, 0.95, 1, 8)
      spill(531, 415, 188, 81, mint, (t) => 0.32 * pulse(cycle(t), 0.42, 1.1))
      break
    }
    case 'archive': {
      // The lamp struggles as the typewriter starts. A page slips free.
      const failure = (t) => pulse(t % 14, 1.8, 0.32) + pulse(t % 14, 2.22, 0.58)
      fx.archiveLamp = lamp(377, 287, 122, amber, 0.34, (t) => 0.82 - 2.8 * failure(t))
      spill(374, 403, 103, 56, amber, (t) => 0.19 * (1 - failure(t)), -22)
      flyingLetter(patch, [366.4, 357], [403, 426], 55.4, 16, 14, -4.2 / 14, 'roller')
      patch('haze', rect(420, 176, 324, 196), mint, 0.097, 0.41)
      plume(396, 303, 21, 36, ivory, 0.43, 0.8, 0.26)
      patch('fileTags', rect(285, 289, 48, 46), ivory, 1, 1, 0, 0)
      patch('archiveTwine', rect(672, 376, 109, 151), ivory, 1, 1, 0, 0)
      const shade = patch('jadeShade', rect(377, 286.5, 21, 13), mint, 1, 1, 0, 0)
      shade.material.uniforms.param = fx.archiveLamp
      break
    }
    case 'promenade':
      patch('arch', rect(276, 142, 84, 93, -19), amber, 1, 1, 0, 0)
      for (const [x, y] of [
        [425.5, 278],
        [498, 318],
      ]) {
        patch('lamps', rect(x, y, 44, 5, 11.5), amber, 0.96, 1, 9, 0)
        spill(x - 10, y + 71, 105, 46, amber, (t) => 0.19 + 0.1 * Math.sin(t * 3.4), 19)
      }
      patch('palmTiles', rect(234, 285, 206, 78, 46.35), 0xffce72, 0.9, 1, 0, 0)
      patch('fronds', rect(142, 244, 87, 48, 18), ivory, 0.52, 0.74)
      plume(524, 370, 58, 41, blue, 0.3, 0.73, -0.28)
      lamp(278, 118, 121, amber, 0.12, (t) => 1 + 0.64 * Math.sin(t * 3.4))
      break
    case 'beach':
      patch('wash', rect(404, 461.5, 253, 74), ivory, 0.85, Math.PI / 3, 0, -0.33)
      // Draw the canopy over footprints and ground shadows, respecting the actor stencil.
      patch('parasol', rect(400, 471, 44, 25), ivory, 1, 1, 0, 0).renderOrder = 2
      patch('shoreFloat', rect(339.4, 442, 26, 24), ivory, 1, 1, 0, 0)
      patch('caustics', rect(474, 259, 297, 159, 38), mint, 0.28, 0.67)
      patch('caustics', rect(171, 274, 86, 143, 13), mint, 0.26, 0.83)
      patch('fronds', rect(167, 450, 113, 52, 9), amber, 0.52, 0.89)
      patch('haze', rect(415, 361, 256, 73, -12), mint, 0.1, 0.42)
      lamp(483, 325, 130, mint, 0.23, (t) => 1 + 0.66 * Math.cos(2.3 * t))
      tracks.push(beachTracks(fx))
      break
    case 'bathhouse': {
      for (const [x, y, hit, period] of drops) {
        const leak = patch('basinLeak', rect(x, hit - 12, 56, 56), 0xd4fff9, 0.96, 1 / period, hit - y, 0)
        tracks.push((t, contact, reduced) => {
          leak.visible = !reduced
        })
      }
      const stutter = (t) => pulse(t % 12, 4, 0.37) + pulse(t % 12, 4.48, 0.69)
      fx.bathTube = lamp(571, 193, 157, blue, 0.32, (t) => 0.65 - 2.5 * stutter(t))
      lamp(559, 294, 132, mint, 0.19, (t) => 1 - 2 * stutter(t))
      patch('caustics', rect(403, 216, 216, 79, 37), mint, 0.19, 1.2)
      patch('haze', rect(320, 233, 273, 80, 39), blue, 0.2, 0.73)
      // Condensation goes over the three exposed panes and their
      // reflections (-6). Let the tube illuminate each bead.
      const panes = [0, 1, 2].map((i) =>
        rect(520.69 + 33.36 * i, 204.91 + 12.04 * i, 16.1, 22.9, 2.898),
      )
      const mist = fx.quadBatch('basinMist', panes, mint, 1)
      mist.renderOrder = -5
      mist.material.uniforms.param = fx.bathTube
      break
    }
    case 'restaurant': {
      fx.panorama = panorama(patch)
      // Share the painted corner and the swim clock across both panes.
      const tank = patch('aquarium', [679, 268, 716, 284, 734, 277, 734, 299, 716, 307, 679, 289], 0xff8615, 0.98)
      tank.geometry.attributes.uv.array.set([0, 0, 1, 0, 1.55, 0, 1.55, 1, 1, 1, 0, 1])
      tank.geometry.setIndex([0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4])
      patch('caustics', rect(704, 250, 80, 159, 19), blue, 0.4, 0.9)
      patch('caustics', rect(362, 243, 262, 99, -39), blue, 0.14, 0.7)
      // The aquarium spills cool light across the aisle and onto
      // the passing coat. Keep it on the same clock as the glass.
      patch('tankParquet', rect(674, 329, 98, 90), 0x6cdedc, 0.88, 1, 0, 0)
      fx.windowLight(697, 281, 660, 335, 24, 46, 0x73dfec, 0.21)
      spill(446, 103, 173, 101, amber, (t) => 0.12 + 0.1 * Math.sin(0.64 * t))
      break
    }
    case 'radio':
      for (const pane of [
        [330, 122, 391, 142, 391, 181, 330, 163],
        [403, 146, 454, 162, 454, 201, 403, 186],
      ]) {
        animate(patch('silhouette', pane, 0x010006, 0.91, 1, 0, 0), 'param', signal)
      }
      {
        const boards = [[258, 83.85], [490.32, 157.31]].map(([x, y]) => {
          const face = rect(x + 15, y + 4.62, 54, 14, 8.316)
          return patch('airMeter', face, red, 1, 1, 0, 0).material.uniforms
        })
        tracks.push((t) => {
          const level = signal(t)
          // Sample the recent signal on the room clock so the peak lamp
          // falls at the same rate after skipped frames and during playback.
          let peak = level
          for (let i = 1; i <= 16; i++) {
            const age = i / 25
            peak = Math.max(peak, signal(Math.max(0, t - age)) - Math.max(0, age - 0.12) * 1.8)
          }
          for (const board of boards) {
            board.param.value = level
            board.phase.value = Math.min(1, peak)
          }
        })
      }
      tracks.push(phoneRelay(fx, 0), phoneRelay(fx, 1))
      spill(286, 196, 149, 81, red, (t) => signal(t) * 0.38, 21)
      break
    case 'studio': {
      patch('clock', rect(621.7, 110.7, 29, 35, 6.4), red, 0.96, 1, 0, 0)
      patch('vinyl', rect(348.5, 233, 43, 19), ivory, 0.88, (Math.PI * 10) / 9, 0, 0)
      patch('vinyl', rect(238.5, 271, 41, 18), ivory, 0.83, (Math.PI * 10) / 9, 0, 0)
      // Fit the four glass faces independently. Each movement trails the
      // same programme feed, with a short tail on the way down.
      const meters = [
        [480, 212.3, 497.3, 217.3, 495.8, 226.4, 478.8, 221.5],
        [500, 218.6, 516, 223.7, 514.6, 232.3, 499, 227.7],
        [578.1, 232.5, 593.5, 238.9, 592, 247.4, 577.8, 241.9],
        [596.4, 240.5, 609.6, 247, 609, 254.7, 595.8, 249.6],
      ].map((face, i) => {
        const mesh = patch('studioMeter', face, 0x30100a, 1)
        animate(mesh, 'param', (time) => {
          const t = Math.max(0, time - i * 0.027)
          return Math.min(1, 0.67 * signal(t) + 0.33 * signal(Math.max(0, t - 0.08)))
        })
        return mesh.material.uniforms
      })
      meter(365, 253, 29, 4, -1, amber)
      const relay = lamp(464, 95, 107, red, 0.29, 'broadcast')
      for (const face of meters) face.phase = relay
      spill(482, 256, 136, 61, amber, (t) => signal(t) * 0.26)
      plume(401, 255, 22, 53, ivory, 0.37, 0.73, -0.26)
      break
    }
    case 'foley':
      patch('chime', rect(511, 177, 68, 104), amber, 1, 1, 0, 0)
      patch('chime', rect(596, 154, 68, 104), ivory, 1, 1, 1, 8.56)
      scatter(595, 180, 31, 73, 7, amber)
      patch('haze', rect(384, 296, 272, 142, -81), ivory, 0.17, 0.73)
      // The steps cross the three trays on the existing four gravel cues.
      for (const [i, x] of [505, 528, 548, 578].entries()) {
        const y = [272, 278, 261, 283][i]
        const grains = patch('gravelStep', rect(x, y - 13, 46, 46), ivory, 1, 1, 0, i)
        tracks.push((t, contact, reduced) => {
          const age = (t % 9) - (3 + i * 0.61)
          grains.visible = !reduced && age > 0 && age < 1.08
          if (grains.visible) grains.material.uniforms.param.value = age
        })
      }
      tracks.push(dryLeaves(fx))
      spill(347, 319, 227, 126, ivory, (t) => 0.27 * pulse(t % 9, 2.3, 5), -64)
      break
    case 'transmitter':
      return transmission(fx)
  }
  return (time, contact, reduced) => {
    for (const track of tracks) track(time, contact, reduced)
  }
}
