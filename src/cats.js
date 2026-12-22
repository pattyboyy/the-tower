import { catModel } from './cat-model.js'
import { point, distance, mix, clamp, sin, walkable } from './navigation.js'
import { reading } from './amenities.js'
import { animalSound } from './sound.js'

export const rounds = {
  apartment: [
    [378, 810],
    [456, 855],
    [520, 784],
    [585, 729],
    [441, 739],
    [360, 802],
  ],
  library: [
    [527, 757],
    [682, 749],
    [564, 704],
    [482, 864],
    [330, 852],
  ],
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const angle = (p, q) => Math.atan2(q.x - p.x, (q.y - p.y) / sin)
export function catMotion(name, room, sound) {
  const scale = room.playerScale
  const spots = rounds[name].map((pair) => point(...pair))
  const open = name === 'library' ? reading.walkable : walkable
  const state = {
    position: spots[0],
    yaw: 1.08,
    stride: 0,
    pace: 0,
    sit: 0,
    gaze: 0,
    attention: 0,
    time: 0,
    wash: 0,
    washTime: 0,
    washSide: 1,
    stretch: 0,
  }
  let path = [],
    wait = 0.64,
    next = 1,
    called = false,
    cooldown = 0,
    curious = 0,
    stopped = 0,
    stops = 0,
    groom = -1,
    due = false,
    limber = -1
  function go(target) {
    path = room.navigation.route(state.position, target).slice()
    return path.length > 0
  }
  function call(player) {
    if (cooldown > 0) return
    cooldown = 1.25
    curious = 5
    sound('chirp', state.position.x - player.x)
    if (player.h !== 0) return
    called = true
    path = []
    wait = 0
    if (distance(state.position, player) < 36 * scale) return
    const bearing = angle(player, state.position)
    for (const offset of [0, 0.72, -0.72, 1.5, -1.5, 2.3, -2.3, Math.PI]) {
      const a = bearing + offset
      const end = point(player.x + 32 * scale * Math.sin(a), player.y + 32 * scale * sin * Math.cos(a))
      if (open(end) && go(end)) return
    }
  }
  function advance(dt, player) {
    const p = state.position
    const range = player.h === 0 ? distance(p, player) / scale : Infinity
    state.time += dt
    cooldown = Math.max(0, cooldown - dt)
    curious = Math.max(0, curious - dt)
    wait -= dt
    if (called && (range < 29 || !path.length)) {
      if (range < 46) sound('purr', p.x - player.x)
      wait = 5.4
      path = []
      called = false
    }
    if (wait <= 0 && !path.length && limber < 0) {
      go(spots[next])
      next = (next + 1) % spots.length
    }
    // Let a passing porter through. If he stops, choose a different waypoint.
    const blocked = path.length && range < 36 && Math.cos(angle(p, player) - angle(p, path[0])) > 0.24
    stopped = blocked ? stopped + dt : 0
    if (stopped > 1.5) {
      path = []
      wait = 0.73
      stopped = 0
    }
    const walking = path.length && !blocked
    const curiousNow = curious > 0 || range < 99
    // A finished wash ends in a long bow stretch, on its feet, before the
    // cat moves on.
    if (due && (walking || curiousNow)) due = false
    if (due && wait < 2.3) {
      limber = 0
      due = false
    }
    if (limber >= 0) limber = !walking && !curiousNow && limber < 2.3 ? limber + dt : -1
    state.stretch += ((limber > 0.45 && limber < 1.85 ? 1 : 0) - state.stretch) * (1 - Math.exp(-5.5 * dt))
    const sit = !walking && wait > 1.07 && limber < 0 ? 1 : 0
    state.sit += (sit - state.sit) * (1 - Math.exp(-5 * dt))
    state.attention += ((curiousNow ? 1 : 0) - state.attention) * (1 - Math.exp(-4 * dt))
    // Now and then the cat stays to wash a forepaw and its face. Company
    // or a call interrupts it, and the paw goes back down.
    if (groom >= 0) {
      if (!sit || curiousNow) groom = -1
      else if ((groom += dt) > 5.3) {
        groom = -1
        due = true
      }
    }
    if (groom >= 0) state.washTime = groom - 0.8
    state.wash += ((groom > 0.8 && groom < 4.9 ? 1 : 0) - state.wash) * (1 - Math.exp(-7 * dt))
    const target = walking ? path[0] : curiousNow && player.h === 0 ? player : null
    const turn = target ? wrap(angle(p, target) - state.yaw) : 0
    state.yaw += clamp(turn, -dt * 4.2, dt * 4.2) * (1 - state.sit * 0.79)
    const speed = walking ? clamp(1.5 - Math.abs(turn), 0, 1) * (called ? 1.32 : 1) * (1 - state.sit) : 0
    state.pace += (speed - state.pace) * (1 - Math.exp(-10 * dt))
    if (walking) {
      const d = distance(p, path[0])
      const step = Math.min(d, scale * 43 * dt * Math.min(speed, state.pace))
      state.position = step >= d ? path.shift() : mix(p, path[0], step / d)
      state.stride += (step * 2 * Math.PI) / (22.88 * scale)
      if (!path.length) {
        wait = 3.7 + 1.2 * Math.sin(state.time)
        // Only where it has stopped facing the room, so the wash can be
        // seen, and with the paw on the near side.
        const facing = wrap(state.yaw)
        if (!called && ++stops > 2 && Math.abs(facing) < 1.25) {
          wait += 4.6
          groom = stops = 0
          state.washSide = facing < 0 ? 1 : -1
        }
      }
    }
    const look =
      curiousNow && player.h === 0 ? wrap(angle(p, player) - state.yaw) : 0.34 * Math.sin(state.time * 1.79)
    state.gaze += (clamp(look, -0.96, 0.96) - state.gaze) * (1 - Math.exp(-7 * dt))
    return state
  }
  return { state, advance, call }
}
export function resident(scene, name, room) {
  if (!rounds[name]) return
  const actor = catMotion(name, room, animalSound)
  const pose = catModel(scene, room.playerScale, name === 'library')
  pose(actor.state)
  return {
    get position() {
      return actor.state.position
    },
    update(dt, player, reduced) {
      if (!reduced) pose(actor.advance(dt, player))
    },
    contains(x, y) {
      const p = actor.state.position,
        s = room.playerScale
      return Math.hypot((x - p.x) / (20 * s), (y - p.y + 11 * s) / (16 * s)) <= 1
    },
    call: actor.call,
  }
}
