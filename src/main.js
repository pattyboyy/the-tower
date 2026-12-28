import { personAt } from './npcs/index.js'
import { routeMotion } from './gait.js'
import { sand } from './cues.js'
import { wetFloor } from './environments.js'
import './style.css'
import { createView } from './view.js'
import { point, mix, distance, upper } from './navigation.js'
import { el, gameUI } from './interface.js'
import { ambience, step, tone } from './sound.js'
import { locations } from './locations.js'

const canvas = el('scene')
const view = await createView(canvas).finally(() => document.getElementById('night-arrival')?.remove())
const ui = gameUI(view, walk, callCat)
function callCat() {
  if (!ui.busy() && !crossing) view.cat?.call(player)
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || ui.busy() || crossing) return
  const key = e.key.toLowerCase()
  if (key === 'k' && !e.repeat) callCat()
  if (key === 'h' && !e.repeat) el('game').classList.toggle('immersive')
  if (key === ' ') {
    e.preventDefault()
    if (!e.repeat) view.reset()
  }
})
let player = point(449, 781),
  room = 'apartment',
  crossing = false,
  path = [],
  running = false,
  inspect = null,
  lastStep = 0
let lastTime = performance.now(),
  time = 0,
  lastClick
function walk(dest, obj, event, pressed = event.timeStamp) {
  if (ui.busy() || crossing) return
  const { clientX: x, clientY: y, timeStamp: time } = event
  // The first click starts moving the camera. Keep that destination if the
  // second tap lands on a different part of the floor under the same pixel.
  // Measure the gap between taps without counting time held on the second press.
  const repeat = lastClick && pressed - lastClick.time < 380 && time - pressed < 380
  if (repeat && path.length && Math.hypot(x - lastClick.x, y - lastClick.y) < 12) {
    running = true
    lastClick = null
    return
  }
  if (!dest) return
  const next = locations[room].navigation.route(player, dest)
  if (!next.length || distance(next.at(-1), dest) > 0.01) return
  running = event.detail > 1 || (repeat && distance(dest, lastClick.dest) < 65)
  lastClick = { time, dest, x, y }
  path = next
  if (obj?.to) view.prepare(obj.to).catch(() => {})
  ui.select((inspect = obj))
  el('hints').classList.add('gone')
}
async function travel({ to, elevator, pair, link }) {
  crossing = true
  const entrance = locations[to].exits.find((exit) => exit.to === room && exit.pair === pair)
  if (elevator) tone(392, 0, 0.75, 0.06)
  if (link) {
    tone(146.83, 0, 0.77, 0.048)
    tone(220, 0.19, 0.65, 0.027)
  }
  ui.beginCrossing(elevator && to)
  await new Promise((resolve) => setTimeout(resolve, elevator ? 600 : 265))
  try {
    await view.enter(to)
  } catch (error) {
    console.error(error)
    el('game').classList.remove('crossing')
    crossing = false
    ui.loadError(locations[to].title)
    return
  }
  room = to
  ui.changeRoom(to, elevator && 'ride')
  player = entrance.arrival
  if (elevator) tone(587.33, 0, 1.3, 0.075)
  lastClick = null
  running = false
  view.player.face(player, entrance.look)
  lastStep = view.player.update(player, null, 0, false, time, 0.5)
  view.render(time, 0, player)
  ui.render(player)
  el('game').classList.remove('crossing')
  crossing = false
}
// Somebody he is talking to may go off in the middle of it. He goes with them,
// and once he is there he keeps his face to them, or to what they want of him.
let beside
function follow() {
  const partner = ui.partner()
  if (!partner) return (beside = undefined)
  const { stand, now, facing } = partner
  if (!stand) return
  if (stand !== beside) {
    beside = stand
    running = false
    path = locations[room].navigation.route(player, stand)
  }
  if (!path.length && (facing || now)) view.player.face(player, facing || now)
}
const motion = routeMotion()
function advance(dt) {
  const movement = motion(player, path, locations[room].playerScale, running, dt, room === 'library')
  let left = movement.distance
  // A second interaction can start exactly at its approach point. Consume
  // that waypoint even if there is no remaining distance to animate.
  while (path.length) {
    const dist = distance(player, path[0])
    if (dist > 0 && left === 0) break
    if (dist <= left) {
      player = path.shift()
      left -= dist
    } else {
      player = mix(player, path[0], left / dist)
      left = 0
    }
  }
  const moved = movement.distance - left
  if (!path.length && inspect) {
    const action = inspect
    ui.select((inspect = null))
    if (action.elevator) {
      lastClick = null
      running = false
      view.player.face(player, {
        x: 2 * player.x - action.look.x,
        y: 2 * player.y - action.look.y,
        h: player.h,
      })
      view.player.press()
      return ui.elevator((to) => travel({ to, elevator: true }), '', action.secondary)
    }
    if (action.link) {
      lastClick = null
      view.player.face(player, { x: action.mark[0], y: action.mark[1], h: player.h })
      return ui.discover(action, () => travel(action))
    }
    if (action.to) {
      // A shut door says whose rule it is, and he stays on this side of it.
      const why = ui.shut(action)
      if (!why) return travel(action)
      lastClick = null
      running = false
      view.player.face(player, action.look)
      return ui.locked(action, why)
    }
    view.player.face(player, action.now ?? action.look)
    if (action.nodes) ui.talk(action)
    else ui.examine(action)
  }
  const foot = view.player.update(player, path[0], moved, running, time, dt, movement)
  if (foot !== lastStep) {
    step(
      room === 'hall' ||
        room === 'watch' ||
        room === 'minute' ||
        room === 'beekeeper' ||
        room === 'blade' ||
        room === 'organ' ||
        room === 'restaurant' ||
        room === 'foley' ||
        room === 'studio' ||
        (room === 'beach' && player.x > 658 && player.y > 452) ||
        room === 'archive' ||
        room === 'library' ||
        (room === 'backdrop' && player.h === 0) ||
        (room === 'apartment' && (player.x < 630 || player.h === upper)),
      wetFloor(room, view.player.footfall),
      room === 'beach' && sand(view.player.footfall),
    )
    lastStep = foot
  }
}
function hit(x, y) {
  const [a, b] = view.coord(x, y)
  const person = personAt(room, a, b)
  if (person && ui.present(person)) return person
  const exit = locations[room].doors.find((door) => door.inside(a, b))
  if (exit) return exit
  return view.catAt(a, b) ?? ui.thingAt(a, b)
}
function destination(x, y) {
  return locations[room].navigation.targetAt(...view.coord(x, y))
}
let held = new Map(),
  dragged = false
function spread() {
  const [a, b] = held.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}
const game = el('game')
const onScene = (target) => target === canvas || target.closest('.passage')
let pointer
game.onpointerdown = (e) => {
  if (!onScene(e.target)) return
  e.preventDefault()
  pointer = null
  if (document.activeElement.matches('.passage')) document.activeElement.blur()
  dragged = held.size > 0 || e.button !== 0
  held.set(e.pointerId, { pressed: e.timeStamp, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY })
  canvas.setPointerCapture(e.pointerId)
}
game.onpointerout = (e) => {
  if (onScene(e.target) && !(e.relatedTarget instanceof Element && onScene(e.relatedTarget))) {
    pointer = null
    ui.show()
  }
}
game.onpointermove = (e) => {
  if (!onScene(e.target)) return
  const x = e.clientX,
    y = e.clientY,
    p = held.get(e.pointerId)
  if (!p) {
    if (e.pointerType !== 'touch') pointer = { x, y }
    const obj = hit(x, y)
    ui.show(obj)
    canvas.style.cursor = obj ? 'pointer' : destination(x, y) ? 'crosshair' : 'default'
    return
  }
  const old = held.size === 2 ? spread() : null
  if (old || Math.hypot(x - p.ox, y - p.oy) > 5) dragged = true
  p.x = x
  p.y = y
  if (old > 1) view.magnify(spread() / old)
}
canvas.onpointerup = (e) => {
  const press = held.get(e.pointerId)
  if (!press) return
  held.delete(e.pointerId)
  canvas.style.cursor = 'default'
  if (dragged || held.size) return
  const x = e.clientX,
    y = e.clientY,
    obj = hit(x, y)
  if (obj?.call && !crossing && !ui.busy()) return obj.call(player)
  const dest = obj?.stand || obj?.spot || destination(x, y)
  walk(dest, obj, e, press.pressed)
}
canvas.onpointercancel = (e) => held.delete(e.pointerId)
canvas.oncontextmenu = (e) => e.preventDefault()
el('game').addEventListener(
  'wheel',
  (e) => {
    if (ui.busy()) return
    e.preventDefault()
    view.magnify(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0013)))
  },
  { passive: false },
)
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.066)
  lastTime = now
  time += dt
  const out = ui.outdoors()
  ambience(out || room, time, player)
  if (!crossing) follow()
  if ((!ui.busy() || (beside && path.length)) && !crossing) advance(dt)
  else if (!path.length) view.player.update(player, null, 0, false, time, dt)
  // The camera and passers-by can move beneath a stationary pointer.
  const hover = pointer && !crossing && !ui.busy() ? hit(pointer.x, pointer.y) : null
  if (!out) view.render(time, dt, player, ui.exits(hover), path.at(-1), running)
  ui.render(player, path.at(-1))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
