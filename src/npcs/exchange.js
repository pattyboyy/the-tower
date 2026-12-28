import { clamp, depth } from '../navigation.js'
import { dispatchSatchel, messengerCap, messengerWaves, postalTunic } from './benjamin.js'
import { clerkDetails, postalCoat } from './karin.js'
import { punchChain } from './punch-chain.js'
import { punchTool, travelCard, punchBeat, caseTrim, timetable, conductorCap, travellerDetails } from './railway.js'
import { dispatchPocket } from './carbon.js'
import { postalBraid, feltBeret, stampTrim, wrapping, impression, envelopes, fittings, ledger } from './postal.js'
import {
  figure,
  blend,
  ease,
  lerp,
  grip,
  ink,
  ivory,
  gold,
  curls,
  lapels,
  box,
  stripe,
  sides,
  PI,
  cos,
  settle,
  sin,
  windowed,
} from './workshop.js'
import { jacket, pairedWalk, pivotFoot, walkLine, cuff, snaps } from './rounds.js'
import { makeShadow } from '../porter.js'

// Supply both participants with the very same clock, including time spent
// walking. An exchange remains synchronized on entry midway through a cycle.
const mailRoute = pairedWalk([387, 386], [485, 330], 0.362, 5, 2.1)
function mailBeat(t) {
  const offer = windowed(t, 0.18, 0.95, 3.92, 4.71)
  const stamp = windowed(t, 1.32, 1.95, 2.92, 3.72)
  return { offer, stamp, hit: windowed(t, 2.265, 2.392, 2.47, 2.696) }
}
// They keep one clock between them. Whoever is being spoken to holds the other
// up: he stands at her counter with the parcel out, or gets no further than
// his own mark. Once it has been signed for he brings it to her the last time,
// waits for the paper, goes back and stays there.
const held = 1,
  marked = 1.1,
  taken = 4.4
const rounds = new WeakMap()
function mailClock(scene, route, who) {
  if (!rounds.has(scene)) rounds.set(scene, { last: null, busy: {}, asked: new Set(), talk: 0 })
  const c = rounds.get(scene)
  const home = (start) => start + 2 * route.trip + 0.98 + route.wait + marked
  return (t, busy, over, reduced) => {
    c.busy[who] = busy
    // The second of them to ask gets the same answer as the first.
    if (t === c.last && !c.asked.has(who)) {
      c.asked.add(who)
      return c
    }
    c.asked = new Set([who])
    if (c.last === null || reduced || t < c.last) {
      // Already over when he walked in, or with motion reduced.
      c.cut = over ? t - 60 : null
      c.now = over ? home(0) : t
      c.talk = 0
    } else {
      const from = c.now,
        { start } = route.visitAt(from),
        counter = start + route.trip + held
      const step = t - c.last
      let now = from + step
      const stop = (at) => {
        if (from > at + 1e-6 || now < at) return false
        now = at
        return true
      }
      if (!over) c.cut = null
      const waiting = c.cut === null ? over || c.busy.karin : t - c.cut < taken
      if (waiting && stop(counter) && over && c.cut === null) c.cut = t
      if (c.cut !== null || c.busy.benjamin) stop(home(start))
      c.talk = Math.min(1, Math.max(0, c.talk + (now === from ? step : -step) / 0.6))
      c.now = now
    }
    c.last = t
    c.rest = c.cut === null ? null : t - c.cut
    return c
  }
}
// How the parcel is held out, how it lies when there is nothing in it, and
// where on the counter it is emptied. The last is in her frame.
const flat = [0.8, 0.12, 0.9]
const worktop = 54
const padRest = [-33.5, worktop + 0.84, -1]
// When it is in her hands and not in his.
const passed = 1.5
// Where he holds it out, in her frame, and where she puts it down: across and
// then along. He does not walk quite straight at her.
const offered = [-3.18, -31.5, 31.07, 14]
// She waits until he has gone before she goes to the drawer.
const alone = 11
// Out through the dispatch room, by way of Nora Åberg's desk.
const way = [449, 251]
export function benji(scene, p, scale) {
  const shirt = 0x24515a,
    hair = 0x2e2221
  const { root, head, body, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    hair,
    skin: 0xe2aa87,
    shirt,
    pants: 0x263951,
    shoe: 0x75391f,
    trim: 0x19313b,
    build: 1.06,
    jaw: 6.1,
    rest: 8.58,
  })
  jacket(body, shirt, -4, 1.05)
  stripe(body, 0x243646, 1, 12.56, 9.12, 3)
  postalTunic(body)
  const swingBag = dispatchSatchel(body, part)
  messengerWaves(head, hair)
  messengerCap(head)
  const parcel = part(root, 'String-tied parcel')
  wrapping(parcel)
  const seal = part(parcel, 'Postal seal', 0, 7.72, 0)
  impression(seal)
  // On a round of his own there is a bundle in the crook of one arm, and the
  // front envelope comes off it to be read and goes in again at the back.
  const bundle = part(root, 'Bundle of letters', 9, 64, 15)
  bundle.rotation.set(-0.42, -0.24, 0.1)
  for (let i = 0; i < 7; i++)
    box(
      bundle,
      [0xf3e4c4, 0xdcc59a, 0xe9d7b1][i % 3],
      0.5 * sin(5 * i),
      0.4 * sin(3 * i),
      0.62 * (3 - i),
      15 - (i % 3),
      10 - (i % 2),
      0.5,
    )
  box(bundle, 0x9a3b32, 0, 0, 0, 1, 10.6, 5)
  const letter = part(root, 'Envelope')
  box(letter, 0xf6e9cb, 0, 0, 0, 14, 9, 0.5)
  box(letter, 0x9a3b32, 4.8, 2.4, 0.3, 2.4, 2.6, 0.1)
  for (const [y, w] of [
    [0.4, 7],
    [-1.4, 5],
  ])
    box(letter, 0x574a55, -1.6, y, 0.3, w, 0.5, 0.1)
  envelopes(bundle, letter)
  const letterSeat = grip(bundle, 0, 0, 3.24)
  const route = mailRoute(scale, root)
  root.userData.walks = true
  const clock = mailClock(scene, route, 'benjamin')
  let busy = false,
    over = false,
    task = null,
    plain = false,
    // The way out, once he has been told he may take it.
    exit = null,
    gone = null,
    before = null,
    letters = null
  const update = finish((time, g, r) => {
    const c = clock(time, busy, over, plain)
    const t = c.now,
      rest = c.rest,
      done = rest === null ? 0 : ease(rest, 0, 0.7),
      still = 1 - Math.max(done, c.talk)
    let step = route.run(t)
    let turning = 0
    if (task === 'home') {
      // He goes when he has finished saying good night. Anybody who comes in
      // later finds him gone.
      if (gone === null && (before === null || plain)) gone = time - 60
      else if (gone === null && !busy && step.stop > 0) gone = time
    } else gone = null
    const late = before === null || plain
    before = time
    root.visible = true
    if (gone !== null) {
      exit ??= walkLine(root, p, ...way, 0.362)
      const u = time - gone - 1.3
      if (u > exit.trip) root.visible = false
      const heading = root.rotation.y
      step = {
        ...step,
        ...exit.run(Math.min(Math.max(u, 0), exit.trip), 9, 9),
        visit: step.visit,
        extra: 0,
        stop: 0,
      }
      if (u < 0) {
        turning = u / 1.3 + 1
        const round = Math.atan2(sin(root.rotation.y - heading), Math.cos(root.rotation.y - heading))
        root.rotation.y = heading + round * ease(turning, 0, 1)
      }
    }
    const { visit, extra, away, foot, bob, shift, stop, lag, travel, leadTurn } = step
    const settle = 1.1
    if (task === 'round') letters ??= late ? time - 60 - settle : time
    else letters = null
    const posting = letters === null ? 0 : ease(time - letters, 0.2, settle)
    const offer = rest === null ? mailBeat(away).offer : 1 - ease(rest, taken, taken + 1)
    const weigh = extra > 3 && rest === null ? windowed(stop, 2.1, 2.88, 4.21, 5.3) : 0
    // Pressed flat, it still gets looked at.
    const glance =
      rest === null
        ? 0
        : (1 - posting) *
          (windowed(rest, taken + 1, taken + 1.6, taken + 2.8, taken + 3.4) +
            windowed(rest % 11, 7, 7.7, 9.3, 10.1) * done)
    const inspect = windowed(stop, 0.08, 0.61, 1.27, 1.99) * still + 0.72 * glance
    const greet = windowed(away, -0.93, -0.16, 0.28, 0.7)
    // While she empties it he follows it to the counter and back.
    const follows = rest === null ? 0 : windowed(rest, 1.5, 2.4, 3.4, 4.2)
    const watch = rest === null ? windowed(away, 0.5, 1.16, 2.64, 3.21) : windowed(rest, -1, 0, 4.2, 5)
    const query = visit % 3 === 1 ? windowed(away, 2.12, 2.58, 2.92, 3.32) * (1 - done) : 0
    const nod = windowed(away, 3.17, 3.37, 3.43, 3.73) * (1 - done)
    const brace = rest === null ? windowed(away, -0.06, 0.62, 4.16, 4.86) : 1 - ease(rest, 1.4, 2.2)
    r.focus = 1 - 0.9 * watch
    const rebound = visit % 3 === 1 ? 0 : windowed(away, 2.47, 2.61, 2.62, 2.97) * (1 - done)
    body.position.set(shift + 2.1 * brace, 51.3 + bob - 0.88 * brace, 0.38 * brace)
    body.rotation.set(0.035 + 0.035 * brace - 0.053 * rebound, -0.071 * brace, -0.074 * brace)
    head.rotation.set(
      0.136 + 0.49 * inspect - 0.18 * greet + 0.225 * watch + 0.127 * nod,
      -0.06 * lag + 0.13 * inspect + 0.49 * weigh + 0.42 * follows - 0.15 * watch,
      0.036 * greet - 0.19 * query,
    )
    // Set the load down into the inspector's reach. Let the elbows
    // absorb the stamp before taking the weight back against the chest.
    parcel.position.set(
      0.69 * shift * (1 - offer),
      61 + 0.67 * bob * (1 - offer) + 4 * offer + 4 * inspect + weigh * (8 + 2 * sin(t * 7)) - 0.46 * rebound,
      20.6 + 3.3 * weigh + 9.4 * offer + 1.23 * sin(PI * offer),
    )
    parcel.rotation.set(
      0.19 * inspect - 0.055 * travel,
      0.064 * lag + 0.63 * weigh - 0.18 * leadTurn,
      0.016 * shift * (1 - offer),
    )
    // Nobody stamps it. It leaves his hands and comes back as brown paper.
    seal.visible = rest === null && visit % 3 !== 1 && away > 2.38 && stop < 0.92
    const paper = rest !== null && rest >= taken - 0.2
    parcel.visible = (rest === null || rest < passed || paper) && posting < 0.5
    // Follow the fold with the hidden copy too. His hands close around
    // the paper before it changes parents, not a frame after.
    const folded = rest === null ? 0 : ease(rest, 2.7, 3.2)
    parcel.scale.set(...flat.map((k) => lerp(1, k, folded)))
    if (paper) parcel.position.y += 1.5 * (1 - offer) - 0.5 * glance
    const empty = rest === null ? 0 : windowed(rest, passed, passed + 0.7, taken - 1, taken - 0.25)
    bundle.visible = letter.visible = posting >= 0.5
    const turnTime = Math.max(0, time - (letters ?? time) - settle) % 6.4
    // Reach the corner before lifting it. Clear the binding before the
    // wrist turns, then lower the paper squarely back against the bundle.
    const reach = posting * windowed(turnTime, 0.08, 0.66, 5.67, 6.31)
    const peel = posting * windowed(turnTime, 0.68, 1.34, 4.92, 5.65)
    const aside = posting * windowed(turnTime, 0.97, 1.84, 4.57, 5.32)
    const reading = posting * windowed(turnTime, 1.5, 2.38, 4.01, 4.96)
    const scan = reading * (windowed(turnTime, 2.06, 2.81, 2.95, 3.67) - 0.52 * windowed(turnTime, 3.07, 3.85, 4, 4.44))
    const [x, y, z] = letterSeat
    letter.position.set(
      x - 1.4 * peel - 13.8 * aside + 1.22 * reading + 0.71 * scan,
      y + 2.31 * peel + 1.26 * aside + 8.52 * reading - 1.16 * scan,
      z + 4.82 * peel + 0.87 * aside + 1.3 * reading,
    )
    letter.rotation.set(
      -0.42 + 0.08 * peel - 1.17 * reading + 0.104 * scan,
      -0.24 + 0.19 * aside + 0.23 * reading,
      0.1 - 0.21 * peel + 0.34 * reading - 0.17 * scan,
    )
    // Lead the page with his gaze, lean over the address, then listen.
    const follow = posting * windowed(turnTime, 0, 0.48, 5.46, 6.21)
    body.rotation.y += 0.097 * (reach - aside) - 0.043 * reading
    body.rotation.x += 0.046 * reading
    head.rotation.x += 0.37 * follow - 0.17 * reading + 0.035 * scan
    head.rotation.y += 0.17 * follow - 0.38 * aside + 0.067 * scan
    head.rotation.z -= 0.081 * reading - 0.043 * scan
    r.focus *= 1 - 0.88 * follow
    for (const s of sides) {
      const at = foot(s)
      // Four short steps on the spot to turn round for the door.
      if (turning) at[1] += 3.2 * Math.max(0, s * sin(4 * PI * turning))
      const hold = grip(parcel, s * 12.54, -5.22, 0.45)
      const idle = [s * 13, 55 + bob, 15]
      const post =
        s > 0 ? [9, 59, 15] : blend([-8, 58, 17], grip(letter, -6.5, -2, 0.4), reach)
      pose(s, at, blend(blend(hold, idle, empty), post, posting), [s * 0.86, -1, -0.69], s * 0.35)
      const hand = limbs[s > 0 ? 1 : 0].hand
      const free = hand.quaternion.clone()
      hand.quaternion.copy(parcel.quaternion)
      hand.rotateZ(-s * 0.28)
      hand.rotateX(-0.21)
      hand.quaternion.slerp(free, Math.max(empty, posting, rest === null ? 0 : ease(rest, 1.5, 1.92)))
    }
    swingBag(lag, travel, leadTurn, brace)
    const thanks =
      rest === null
        ? windowed(away, 2.94, 3.46, 3.73, 4.79)
        : windowed(rest, taken, taken + 0.6, taken + 2, taken + 3) + 0.5 * reading
    r.face = {
      smile: 0.57 * greet + 0.73 * thanks,
      brow: 0.39 * greet + 0.77 * rebound + 0.62 * query,
      effort: 0.48 * weigh,
      x: 0.27 * scan,
      y: -0.83 * watch - 0.74 * inspect + 0.25 * nod - 0.49 * follow,
      jaw: 0.25 * rebound,
    }
    r.hands = sides.map((s) => ({
      curl: 0.62 + 0.092 * offer + 0.061 * rebound - 0.29 * Math.max(empty, posting),
      spread: 0.45 + 0.18 * weigh,
      roll: 0.11 * s * weigh,
      bend: 0.14 * rebound,
    }))
  })
  return (time, dt, player, active, facts, reduced) => {
    busy = active
    over = !!facts?.parcel
    task = facts?.boy ?? null
    plain = reduced
    return update(time, dt, player, active, facts, reduced)
  }
}
export function kat(scene, p, scale) {
  const hair = 0x5a2c1d,
    shirt = 0x892e20
  const { body, root, head, part, fixture, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    shirt,
    hair,
    skin: 0xecaa81,
    jaw: 5.38,
    cheek: 6.69,
    mouth: 0x993f31,
    pants: 0x303840,
    shoe: ink,
    trim: 0x6e2829,
    build: 0.97,
    rest: 8.58,
  })
  jacket(body, shirt, -11)
  const flexMail = postalCoat(body)
  let bend = 0
  const plait = postalBraid(body, head, part, hair)
  const band = head.vertices.length / 3
  feltBeret(head)
  head.userData.headband = [band, head.vertices.length / 3]
  const spectacles = clerkDetails(head, hair)
  const stamp = part(root, 'Cancellation stamp')
  // An inked rubber die on a black mount with a brass date band, a
  // brass ferrule and a turned handle under the red knob.
  stamp.loft(
    0x7a1f1f,
    [
      [-6.3, 3.4, 3.4, 0, 0.8],
      [-5.9, 3.6, 3.6],
    ],
    18,
  )
  stamp.loft(
    ink,
    [
      [-5.9, 3.9, 3.9],
      [-4.9, 4, 4],
      [-4.3, 3.4, 3.4],
      [-3.9, 2, 2],
    ],
    18,
  )
  stripe(stamp, 0xb99854, -5.4, 4.06, 4.06, 0.5)
  stamp.loft(
    0xb99854,
    [
      [-4, 1.9, 1.9],
      [-3.2, 1.5, 1.5],
      [-2.8, 1.45, 1.45],
    ],
    14,
  )
  stamp.loft(
    0xb98549,
    [
      [-2.9, 1.3, 1.3],
      [-1.5, 1.12, 1.12],
      [0.5, 1.36, 1.36],
      [2, 1.18, 1.18],
      [2.6, 1.55, 1.55],
    ],
    14,
  )
  stampTrim(stamp)
  const route = mailRoute(scale)
  root.rotation.y = route.yaw + PI
  // Her counter stands at her right hand, across the end of his walk.
  const desk = fixture([p.look.x, p.look.y, root.rotation.y], 'Sorting counter')
  const { drawer, pad } = counter(desk, part)
  const parcel = part(root, 'Signed parcel')
  wrapping(parcel)
  const clock = mailClock(scene, route, 'karin')
  let busy = false,
    over = false,
    out = false,
    plain = false,
    before = null,
    shut = null
  const update = finish((time, g, r) => {
    const c = clock(time, busy, over, plain)
    const rest = c.rest,
      done = rest === null ? 0 : ease(rest, 0, 0.7)
    if (out) shut ??= before === null || plain ? time - 60 : time
    else shut = null
    before = time
    const { away, visit, back } = route.run(c.now)
    // Signed for. The stamp goes down, she empties the parcel on the counter
    // and gives him his paper back, and the stamp goes in the drawer.
    const at = rest ?? 0,
      off = shut === null ? 0 : time - shut
    const verify = visit % 3 === 1 || rest !== null
    const { stamp: extension, hit: strike } = mailBeat(away)
    const confirm = verify ? windowed(away, 2.81, 3.13, 3.19, 3.53) * (1 - done) : 0
    const reach = verify ? 0 : extension,
      hit = verify ? 0 : strike
    const glasses = windowed(back, 0.83, 1.58, 2.43, 3.21) * (1 - done)
    const nudge = windowed(back, 1.91, 2.18, 2.31, 2.92) * (1 - done)
    const point = verify ? windowed(away, 1.12, 1.95, 2.63, 3.32) * (1 - done) : 0
    const greet = windowed(away, -1.56, -0.66, 0.06, 0.67) * (1 - done)
    // Looking at whoever is talking to her, and not at what he is holding out.
    const inspect = windowed(away, 0.22, 0.92, 2.66, 3.39) * (1 - Math.max(done, 0.9 * c.talk))
    const brace = windowed(away, 0.93, 1.86, 2.86, 3.61) * (1 - done)
    r.focus = 1 - 0.94 * inspect
    const lift = windowed(away, 1.91, 2.18, 2.2, 2.37) * (1 - done)
    const release = windowed(away, 2.53, 2.84, 2.93, 3.36) * (1 - done)
    const clear = windowed(away, 3.17, 3.56, 4.01, 4.49) * (1 - done)
    const wave = r.hello * (1 - inspect) * (1 - glasses) * (1 - clear) * (1 - brace)
    body.position.x = 0.68 * brace + 0.84 * clear
    body.position.z = 1.84 * brace
    body.rotation.set(0.07 + 0.115 * inspect + 0.041 * hit, 0.082 * brace - 0.07 * clear, -0.091 * brace)
    head.rotation.set(
      0.19 + 0.17 * confirm - 0.21 * greet + 0.127 * inspect + 0.039 * hit - 0.164 * clear,
      0.32 * (1 - greet) * (1 - inspect) * (1 - clear) - 0.17 * brace,
      0.09 * clear,
    )
    stamp.position.set(
      -14 + 10.82 * reach - 3.34 * sin(PI * reach),
      58 + 28 * reach - 7.28 * hit + 3.62 * lift,
      13 + 18.07 * reach,
    )
    stamp.rotation.set(-0.26 * (1 - reach), 0, -0.38 * (1 - reach) + 0.09 * lift - 0.09 * release)
    const stampGrip = () => grip(stamp, -2.58, -0.17, -0.94)
    let right = stampGrip(),
      left = null
    const carry = rest === null ? 0 : ease(at, 1.65, 2.6),
      give = rest === null ? 0 : ease(at, 3.35, taken - 0.2),
      press = ease(at, 2.7, 3.2),
      both = rest === null ? 0 : windowed(at, 0.8, 1.45, taken, taken + 0.7)
    // Two things go in it, on two occasions.
    const late = at - alone
    const open =
      rest === null
        ? 0
        : windowed(late, 0.6, 1.2, 3.7, 4.2) + (shut === null ? 0 : windowed(off, 0.7, 1.2, 2.7, 3.1))
    drawer.position.x = 12.8 * open
    const fold = shut === null ? 0 : ease(off, 3.3, 4.3)
    parcel.visible = rest !== null && at >= passed && at < taken - 0.2
    pad.visible = shut === null || off < 2.75
    stamp.visible = rest === null || late < 4
    if (rest !== null) {
      const there = carry * (1 - give)
      parcel.scale.set(...flat.map((k) => lerp(1, k, press)))
      parcel.position.set(
        lerp(...offered.slice(0, 2), there),
        lerp(65, worktop + 0.11 + 7.25 * parcel.scale.y, there) +
          5 * sin(PI * carry) * (1 - press) +
          4 * sin(PI * give),
        // Pass the book before setting the string down on the blotter.
        lerp(...offered.slice(2), ease(there, 0, 0.9)),
      )
      parcel.rotation.set(0, PI, 0)
      const handle = [-17 + drawer.position.x, 46, 14]
      const down = [-24, worktop + 6.3, 1.63],
        inside = [-26.35 + drawer.position.x, 45.9, 14]
      // Down on the counter, up again for a last look, and in.
      const last = ease(late, 2.95, 3.49)
      const spot = blend([-14, 58, 13], down, ease(at, 0.05, 0.7))
      stamp.position.set(...blend(blend(spot, [-13, 63, 16], ease(late, 1.7, 2.4)), inside, last))
      // Turn the long handle along the drawer before crossing the rim.
      stamp.rotation.set(0.5 * ease(late, 1.8, 2.4) + (PI / 2 - 0.5) * ease(late, 2.8, 3.18), 0, -0.38 * (1 - done))
      const top = [-23, worktop + 1.6, 11]
      // Her frame is turned about from his, and so is the parcel in it.
      right = stampGrip()
      left = grip(parcel, -12.34, 2.1, 0.45)
      for (const [to, clock, a, b] of [
        [grip(parcel, 12.34, 2.1, 0.45), at, 0.8, 1.45],
        [top, at, taken, 5.4],
        [handle, late, 0, 0.6],
        [stampGrip(), late, 1.2, 1.7],
        [[-13, 55, 14], late, 3.48, 3.65],
        [handle, late, 3.63, 3.87],
        [top, late, 4.3, 5.1],
      ])
        right = blend(right, to, ease(clock, a, b))
      if (shut !== null) {
        const ink = [padRest[0] + 3, worktop + 3, 0]
        pad.position.set(
          ...blend(
            blend(padRest, [-13.55, worktop + 7, 14], ease(off, 1.7, 2.1)),
            inside,
            ease(off, 2.1, 2.5),
          ),
        )
        for (const [to, a, b] of [
          [handle, 0.1, 0.7],
          [ink, 1.2, 1.7],
          [[pad.position.x, pad.position.y + 3, pad.position.z], 1.7, 1.75],
          [[8.5, 63, 11.5], 3.3, 4.2],
        ])
          right = blend(right, to, ease(off, a, b))
      }
      body.rotation.x += 0.1 * both + 0.09 * open
      body.rotation.y -= 0.34 * carry * (1 - give) + 0.3 * open * (1 - fold)
      body.position.x -= 2.6 * windowed(off, 2.55, 2.85, 2.95, 3.35)
      head.rotation.x += 0.26 * both * (1 - give) + 0.3 * open
      head.rotation.y -= 0.42 * carry * (1 - give) + 0.36 * open
      r.focus *= 1 - Math.max(both, 0.9 * open)
    }
    pose(-1, [-8, 5.6, 3], right, blend([-1, -0.64, -0.28], [-1, -0.9, 1.1], fold), 0.32 + 0.5 * fold)
    pose(
      1,
      [7, 5.6, -4],
      settled(
        blend(
          blend(
            blend(
              [16 - 6.6 * brace + 7 * clear, 51 + 17 * brace + 19 * clear, 9 + 23 * brace + 9 * clear],
              [7, 78, 30],
              point,
            ),
            spectacles.adjust(nudge),
            glasses,
          ),
          [20 + 5 * sin(9 * time), 97, 18],
          wave,
        ),
        left,
        both,
        fold,
      ),
      [1, -1, -0.7 + 1.8 * fold],
      -0.58 * clear,
    )
    const stamping = rest === null ? 1 : 1 - ease(at, 0.72, 1.39) + windowed(late, 1.2, 1.7, 3.48, 3.65)
    const hand = limbs[0].hand
    const free = hand.quaternion.clone()
    hand.quaternion.copy(stamp.quaternion)
    hand.rotateX(-PI / 2)
    hand.quaternion.slerp(free, 1 - stamping)
    const steady = brace * (1 - point)
    const palm = limbs[1].hand
    free.copy(palm.quaternion)
    palm.rotation.set(-1.69, 0, 0.115)
    palm.quaternion.slerp(free, 1 - steady)
    if (glasses) {
      // Turn the palm out before the index arrives, avoiding a flip as the forearm rises.
      palm.quaternion.slerp(spectacles.turn, ease(glasses, 0, 0.42))
      palm.quaternion.slerp(spectacles.grip, ease(glasses, 0.26, 0.95))
    }
    bend = 0.38 * inspect + 0.83 * hit - 0.31 * lift - 0.22 * release
    plait(time, away, verify ? 0 : 1, fold)
    const receipt = windowed(away, 3.42, 3.93, 4.14, 4.89) * (1 - done)
    r.face = {
      smile: 0.38 * greet + 0.62 * receipt + 0.3 * fold,
      brow: 0.57 * point + 0.42 * clear,
      effort: 0.76 * inspect,
      y: -0.88 * inspect + 0.22 * clear,
      tilt: 0.51 * glasses,
    }
    r.hands = [
      {
        curl: 0.69 + 0.15 * reach + 0.024 * hit - 0.5 * (stamp.visible ? both : 1) * (1 - fold),
        bend: 0.14 * hit - 0.1 * release,
      },
      {
        curl: 0.25 - 0.18 * wave + 0.4 * fold + 0.13 * both + 0.14 * glasses,
        point: Math.max(point, glasses),
        spread: 0.8 * wave + 0.46 * clear,
        roll: 0.22 * clear,
        bend: 0.17 * wave * sin(time * 8),
      },
    ]
  })
  return (time, dt, player, active, facts, reduced) => {
    busy = active
    over = !!facts?.parcel
    out = facts?.karin === 'out'
    plain = reduced
    const hail = update(time, dt, player, active, facts, reduced)
    if (!reduced) flexMail(bend)
    return hail
  }
}
// Her left hand has the wave and the pointing already. It leaves them to take
// hold of the parcel, and at the last to go under the other arm.
const settled = (hand, parcel, both, fold) =>
  blend(parcel ? blend(hand, parcel, both) : hand, [-8.5, 68, 13.5], fold)
// A standing desk in the green of the lockers, with the sorting book, an ink
// pad and one drawer. It is on castors, and has not been moved.
function counter(desk, part) {
  const green = 0x35554f,
    edge = 0x24403c,
    wood = 0x8d5b33
  const frame = part(desk, 'Counter frame')
  const drawer = part(desk, 'Counter drawer')
  const [x, z] = [-31.5, 12]

  // Leave a recess for the open drawer behind the enamel face.
  // Both the stamp and pad pass between these runners.
  box(frame, green, x, 22.9, z, 21, 35.8, 30)
  box(frame, green, x - 7.5, 45.9, z, 6, 10.2, 30)
  box(frame, green, x + 3, 45.9, z - 11, 15, 10.2, 8)
  box(frame, green, x + 3, 45.9, z + 13, 15, 10.2, 4)
  box(frame, ink, x - 4.45, 45.6, z + 2, 0.16, 9.5, 17.98)
  box(frame, edge, x + 3, 50.31, z + 2, 15, 1.38, 18)
  box(frame, 0x172e2a, x + 3, 40.83, z + 2, 15, 0.08, 18)
  for (const s of sides) {
    box(frame, 0x9e7043, x + 3, 41.19, z + 2 + s * 8.81, 15, 0.52, 0.32)
    box(drawer, 0xac8258, x + 4, 47.99, z + 2 + s * 8.4, 13, 0.27, 0.65)
  }
  box(drawer, 0x542e24, x + 4, 41.65, z + 2, 12.9, 0.04, 16.1)
  box(drawer, edge, x - 2.57, 44.51, z + 2, 0.32, 6.4, 17.3)
  box(frame, edge, x, 6.4, z, 22, 3, 31)
  // Two panels on the front, one on each side of a rail.
  for (const y of [15.5, 30]) box(frame, edge, x + 10.4, y, z, 0.6, 11, 25)
  for (const y of [15.5, 30]) box(frame, 0x41675f, x + 10.8, y, z, 0.5, 9, 23)
  for (const [y, h] of [
    [18, 25],
    [41, 14],
  ])
    box(frame, 0x41675f, x, y, z + 15.1, 16, h, 0.5)
  // Keep a free rectangle between the pad and the bottom edge of the
  // book, even before the parcel folds flat. The string sits in the felt.
  box(frame, wood, x, worktop - 1.5, z, 25, 3, 34)
  box(frame, 0x6b4022, x, worktop - 3.2, z, 24, 0.8, 33)
  box(frame, 0x653923, x, 53.41, 30.38, 22, 1.18, 2.8)
  box(frame, 0xb88043, x, 53.84, 31.79, 22.1, 0.35, 0.21)
  box(frame, 0x322720, x, 54.02, 14, 23.8, 0.08, 16.9)
  box(frame, 0x285448, x, 54.07, 14, 23.32, 0.07, 16.47)
  // Brass corners and the broken ring of an old cancellation.
  for (const side of sides) {
    box(frame, 0xc89453, x + side * 11.16, 54.14, 21.59, 0.75, 0.11, 1.08)
    box(frame, 0xca9954, x + side * 10.69, 54.14, 6.15, 1.57, 0.11, 0.62)
  }
  frame.grid(2, 21, (j, i) => {
    const angle = 0.75 + 0.26 * i
    const radius = 3.2 + j * (0.31 + 0.12 * sin(4.1 * i))
    return frame.vertex(0x20352c, x - 5.4 + radius * sin(angle), 54.108, 16 + radius * cos(angle))
  }, false)
  // The book, open where it is signed, with its pen.
  const book = part(desk, 'Sorting book', x - 1.7, worktop + 0.53, 26.97)
  book.rotation.y = PI / 2
  book.scale.set(0.68, 0.94, 0.93)
  ledger(book)
  const pad = part(desk, 'Ink pad', ...padRest)
  box(pad, ink, 0, 0, 0, 9, 1.6, 7)
  box(pad, 0xb78651, 0, 0.75, 0, 8.76, 0.19, 6.72)
  box(pad, 0x621f26, 0, 0.9, 0, 7.9, 0.31, 5.8)
  pad.oval(0x451e21, 0.54, 1.05, 0.14, 2.73, 0.04, 2.5, 0, 12)
  box(drawer, 0x41675f, x + 11.2, 46, z + 2, 1.2, 8, 19)
  box(drawer, edge, x + 4, 41.3, z + 2, 13, 0.7, 17)
  for (const v of sides) box(drawer, edge, x + 4, 44.65, z + 2 + 8.4 * v, 13, 6.7, 0.6)
  fittings(frame, drawer, x, z)
  const [shade, cast] = makeShadow(desk)
  shade.position.set(x, 1.2, z)
  shade.scale.set(0.8, 0.95, 1)
  cast.position.set(x - 6, 1, z + 12)
  cast.scale.set(0.7, 1, 1)
  cast.material.opacity = 0.34
  return { drawer, pad }
}

const ticketLine = pairedWalk([208, 208], [374, 277], 0.43, 4.5, 3.5)
const extend = (u) => windowed(u, 0.1, 0.96, 3.26, 4.02)
export function milo(scene, p, scale) {
  const hair = 0x965f36,
    shirt = 0x77533c
  const { head, body, root, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    skin: 0xf2b88d,
    hair,
    shirt,
    pants: 0x463433,
    shoe: 0x311d1d,
    cheek: 6.93,
    nose: 1.47,
    rest: 10.13,
  })
  jacket(body, shirt, -14, 1.06)
  lapels(body, 0xae7944, 0xe0ceb2)
  travellerDetails(head, body, hair)
  const bag = part(root, 'Railway sample case')
  box(bag, 0x71341e, 0, -14, 0, 10, 21, 32)
  // The lid seam, brass corner caps and four studs to stand on.
  box(bag, 0x47200f, 0, -8.6, 0, 10.24, 0.5, 32.24)
  for (const x of sides)
    for (const z of sides) {
      for (const y of sides) box(bag, 0x94703a, x * 4.1, -14 + y * 9.6, z * 15.05, 2.2, 2.2, 2.3)
      bag.oval(0xa98344, x * 2.9, -24.6, z * 12, 0.8, 0.55, 0.8)
    }
  for (const z of [-10, 10]) {
    box(bag, 0x431f18, 0, -14, z, 10.7, 21.6, 2)
    // Each strap passes through a brass frame with a dark tongue.
    box(bag, gold, -5.5, -7, z, 0.7, 4, 3.2)
    box(bag, 0x431f18, -5.56, -7, z, 0.7, 2.5, 1.9)
    box(bag, 0x1d1513, -5.72, -7, z, 0.5, 0.5, 2.6)
    box(bag, 0x2f1611, -5.4, -11.2, z, 0.5, 1, 2.5)
  }
  // Two snap locks close the lid.
  for (const z of [-4.6, 4.6]) {
    box(bag, gold, -5.2, -7.3, z, 0.6, 2, 2.4)
    box(bag, 0xa98344, -5.3, -9.3, z, 0.7, 1.6, 1.5)
  }
  // A stitched leather grip on brass mounts.
  bag.stroke(
    0x2a1a15,
    [
      [0, -3.6, -4.4, 0.7],
      [0, 0.2, -4.2, 0.8],
      [0, 1.4, -2, 1.15],
      [0, 1.4, 2, 1.15],
      [0, 0.2, 4.2, 0.8],
      [0, -3.6, 4.4, 0.7],
    ],
    0.95,
    undefined,
    1,
    8,
  )
  for (const z of sides) bag.oval(gold, 0, -3.4, z * 4.4, 1.5, 0.55, 1.2)
  // The maker's label, a line of type on it, and two hotel stickers.
  box(bag, ivory, -5.43, -13, 3, 1, 5, 7)
  box(bag, 0xa03225, -5.5, -11.4, 3, 0.9, 0.7, 6)
  for (const y of [-12.8, -13.8, -14.8]) box(bag, ink, -5.5, y, 3, 0.9, 0.24, 4.6)
  bag.oval(0x2f6d6a, -5.02, -19.2, -5, 0.22, 2.7, 2.7)
  bag.oval(ivory, -5.08, -19.2, -5, 0.22, 1.5, 1.5)
  box(bag, 0xd9a03a, -5.02, -20.3, 4.4, 0.24, 3, 4.6)
  box(bag, 0x71341e, -5.06, -20.3, 4.4, 0.24, 0.6, 3.4)
  const swingTag = caseTrim(bag, part)
  const ticket = part(root, 'One-way ticket')
  const perforate = travelCard(ticket, part)
  const pocket = dispatchPocket(root, bag, ticket, part)
  const route = ticketLine(scale, root)
  const update = finish((t, g, r) => {
    const { visit, extra, foot, away, stop, sweep, bob, shift, lag, travel, leadTurn } = route.run(t)
    const checkCase = extra > 3 ? windowed(stop, 3.34, 4.23, 5.51, 6.66) : 0
    const show = extend(away),
      read = windowed(stop, 0.2, 0.98, 2.25, 3.18)
    const wait = windowed(away, 0.48, 1.21, 2.29, 2.89)
    const { bite } = punchBeat(away)
    perforate(away)
    r.focus = 1 - 0.94 * Math.max(show, read, checkCase)
    const follow = windowed(away, 3.18, 3.88, 4.45, 5.15)
    const tip = windowed(away, 2.68, 2.89, 2.94, 3.18)
    const checkAgain = visit % 3 === 2 ? windowed(away, 3.38, 3.83, 4.05, 4.61) : 0
    const dip = windowed(away, -0.08, 0.4, 0.53, 1.14)
    body.rotation.set(
      0.052 * show + 0.088 * read,
      -0.21 * show + 0.156 * follow - 0.39 * checkCase,
      0.042 + 0.051 * show + 0.062 * checkCase,
    )
    body.position.set(shift - 1.64 * show, 51.1 + bob - 0.84 * dip - 0.41 * bite, -0.36 * show)
    head.rotation.set(
      0.094 + 0.42 * read + 0.65 * checkCase - 0.12 * show + 0.25 * wait + 0.14 * tip,
      0.066 * sin(t * 1.19) + 0.24 * wait + (visit % 2 ? -0.41 : 0.54) * follow - 0.91 * checkCase,
      -0.059 * read - 0.17 * checkAgain,
    )
    bag.position.set(
      -21.1 + 0.64 * shift - 1.34 * travel - 12.6 * checkCase,
      46.6 + 0.74 * bob + 1.32 * lag * lag + 14.6 * checkCase,
      2 + 6.8 * sweep + 5 * checkCase,
    )
    bag.rotation.set(
      -0.161 * lag + 0.083 * checkCase,
      0.096 * lag - 0.28 * leadTurn + 0.59 * checkCase,
      -0.073 - 0.028 * shift - 0.093 * checkCase,
    )
    ticket.position.set(
      16 - 13.3 * show - 10 * read + 6 * r.hello * (1 - show) * (1 - read),
      54 + 18.8 * show + 18 * read + 0.76 * bob * (1 - show) + 3.24 * sin(PI * show),
      12 + 11.4 * show + 9 * read - 9 * sweep,
    )
    ticket.rotation.set(
      0.62 * read + 0.11 * lag + 0.44 * checkAgain,
      0.33 * read - 0.26 * (1 - show),
      -0.51 * (1 - show) + 0.32 * read,
    )
    const reading = pocket.move(t, away, bob, body, head, r)
    swingTag(sweep, bag.rotation.x, travel, checkCase, t)
    pose(-1, foot(-1), grip(bag, -1.42, 2.83, 0), [-0.82, -0.84, -1.16], -0.16)
    pose(1, foot(1), pocket.palm.toArray(), [1, -0.94, -0.63], -0.62 * show - 0.34 * read)
    limbs[1].hand.quaternion.copy(pocket.wrist)
    const carry = limbs[0].hand
    carry.quaternion.copy(bag.quaternion)
    carry.rotateZ(0.12)
    r.face = {
      smile: 0.42 * dip + 0.64 * tip + 0.28 * follow,
      brow: 0.51 * wait + 0.42 * reading,
      effort: Math.max(0.62 * read, 0.49 * reading),
      y: -0.85 * read - 0.79 * checkCase - 0.47 * wait,
      x: 0.72 * follow,
    }
    r.hands = [
      { curl: 0.84, roll: 0.1 * checkCase },
      {
        curl: lerp(0.14, 0.32, reading),
        pinch: 0.82 * reading,
        spread: lerp(0.1, 0.27 * read, reading),
        flatGrip: 1 - reading,
      },
    ]
  })
  return (t, dt, player, active, facts, reduced, speech) => {
    pocket.cue(active && speech?.beat === 'carbon', dt, reduced)
    return update(t, dt, player, active, facts, reduced)
  }
}

// Two loops pick up the rear of the belt, opposite the punch chain.
// Let the gusset swing from the line between the studs.
function farePouch(part, body) {
  const bag = part(body, 'Fare pouch', 4.4, 3.84, -8.26)
  const oxblood = 0x7a3023, welt = 0xc77a3b
  for (const s of sides) {
    const x = s * 4.23
    box(bag, 0x573021, x, -1.44, 0, 2.05, 5.8, 1.7)
    bag.oval(gold, x, 0, -0.93, 0.6, 0.62, 0.31, 0, 7)
  }
  bag.fabric = [0.43, 0.03, 0.58]
  bag.loft(0x542320, [
    [-13.25, 5.71, 1.4, -2.84, 0.58],
    [-12.43, 6.87, 2.46, -2.88, 0.87],
    [-6.33, 7.25, 2.61, -2.97, 1.1],
    [-3.48, 6.89, 1.96, -2.67, 0.89],
  ], 16, (v, a) => {
    v[0] *= 1 + 0.43 * cos(a) ** 2
    v[2] += 0.49 * cos(a) * sin(a) ** 2
  })
  const rim = []
  bag.panel(oxblood, [
    [-3.89, -0.7, 0.63], [-3.17, -1.1, 1.12], [-2.72, -4.5, 1.28],
    [-3.61, -5.54, 1], [-7.94, -6.12, 0.84],
  ].map(([y, z, shade], i) => [-1, -0.94, -0.62, 0, 0.62, 0.94, 1].map(u => {
    const pt = [7.06 * u, y + (i === 4 ? 1.74 * u * u : -0.36 * u * u), z + (i > 1 ? 1.14 * u ** 4 : -0.47 * u * u)]
    if (i === 4) rim.push(pt)
    return [...pt, shade]
  })))
  bag.stroke(welt, rim, 0.18)
  // Tan piping around the rolled corners and a dark turn-lock.
  bag.stroke(welt, [[-6.3, -10.6, -4.17], [-5.66, -12, -4.63], [0, -12.34, -5.43],
    [5.66, -12, -4.63], [6.3, -10.6, -4.17]], 0.12)
  bag.fabric = undefined
  box(bag, 0x401e1b, 0, -8.57, -5.87, 2.72, 5.16, 0.93)
  box(bag, gold, 0, -8.77, -6.39, 3.48, 2.52, 0.41)
  bag.oval(ink, 0, -8.77, -6.61, 1.05, 0.59, 0.27, 0, 8)
  bag.oval(welt, 0, -8.77, -6.87, 0.72, 0.32, 0.21, 0, 8)
  return bag
}

function conductorBow(body) {
  // Fold a strip of wine silk back on itself at each wing. The ends
  // sit behind the pleats and stay clear of the top pair of buttons.
  const knot = body.chest(0, 30) + 1.76
  for (const s of sides) {
    body.panel(0x6b1923, [
      [[1, 31], [2, 31.5]],
      [[1.55, 29], [4.34, 29]],
      [[2.64, 26.71], [4.59, 27.74]],
    ].map(row => row.map(([x, y]) => [s * x, y, knot - 0.56 - 0.09 * x])))
    const ribbon = [
      [-1, 0.05, 0.77], [-0.88, 0.38, 1.14], [-0.48, 0.48, 0.98],
      [0, -0.26, 0.58], [0.46, 0.48, 1.07], [0.87, 0.37, 1.24],
      [1, 0.09, 0.92], [0.87, -0.39, 0.65], [0, -0.57, 0.71],
      [-0.87, -0.48, 0.63], [-1, 0.05, 0.77],
    ]
    body.panel(0x9c2724, ribbon.map(([v, z, light]) =>
      [0, 0.35, 0.81, 1].map(u => [
        s * (0.66 + u * (4.85 - 0.38 * v * v)),
        31.57 + v * (1.28 + 1.53 * u) + u * (0.23 + 0.22 * s),
        knot + z * (1 + u) - 0.39 * u,
        light,
      ]),
    ))
  }
  body.oval(0x842020, 0, 31.57, knot + 0.3, 1.4, 1.67, 1.21, -0.1)
}

export function sylvie(scene, p, scale) {
  const hair = 0x282025,
    shirt = 0x182d43
  const { body, head, root, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    shirt,
    hair,
    skin: 0xf3c7b0,
    trim: gold,
    pants: 0x1c3347,
    shoe: ink,
    rest: 10.13,
  })
  jacket(body, shirt, -8)
  lapels(body, 0x101c34, ivory)
  conductorBow(body)
  const pouch = farePouch(part, body)
  for (const s of sides) {
    snaps(body, gold, 3 * s, [2, 8, 14])
    // Pin the top two buttons to the facing, clear of the bow.
    for (const [x, y] of [[3.7 * s, 20], [6.33 * s, 25.65]]) {
      const z = body.chest(x, y)
      body.oval(ink, x, y, z + 0.77, 1.12, 1.08, 0.49)
      body.oval(gold, x, y, z + 1.04, 0.96, 0.92, 0.51)
    }
  }
  curls(head, hair, 16, 6.6, 7, 2.24)
  const wear = conductorCap(root, head, body, part, hair, shirt)
  for (const { lower } of limbs) cuff(lower, gold)
  const punch = part(root, 'Brass ticket punch')
  const squeeze = punchTool(punch, part)
  const hang = punchChain(root, body, punch, part)
  const route = ticketLine(scale)
  const platform = route.yaw + PI
  root.rotation.y = platform
  const schedule = part(root, 'Folded timetable')
  const unfold = timetable(schedule, part)
  let previous,
    started = -Infinity,
    last,
    decision,
    age
  // Malte keeps walking while she talks. Leave enough time to step back to
  // the ticket, even if the porter is still waiting for his answer.
  const answer = settle(1.36)
  const listen = settle(0.44)
  let turn = 0, bearing = 0, phrase = 0, attention = 0
  const perform = finish((t, g, r) => {
    const off = decision === 'struck',
      order = decision === 'running'
    const busy = off ? ease(age, 0, 0.42) : order ? windowed(age, 0, 0.42, 1.71, 2.25) : 0
    const dip = busy * windowed(age, 0.19, 0.6, 1.14, 2.17)
    const { away, back, visit } = route.run(t)
    // A late question still gets a glance before she takes the card.
    const glanceBack = attention * (1 - ease(away, -0.64, 0.24))
    const gaze = Math.max(ease(turn, 0, 0.48), 0.82 * glanceBack)
    const address = ease(turn, 0.08, 0.86)
    const pace = clamp((turn - 0.13) / 0.82, 0, 1)
    const arc = turn ? 0.73 * bearing : 0
    const pivot = arc * ease(pace, 0, 1)
    // Allow both soles to settle briefly between the four steps.
    const beat = 4 * pace
    const planted = Math.floor(beat)
    const stepTime = (planted + clamp((beat - planted - 0.08) / 0.84, 0, 1)) / 4
    const transfer = Math.sign(arc) * sin(PI * beat)
    root.rotation.y = platform + pivot
    // Keep the supporting shoe planted in the floor frame as the hip turns.
    function step(s, x, z) {
      const [angle, lift] = pivotFoot(s, stepTime, arc, 4)
      const local = angle - pivot
      return [
        x * cos(local) + z * sin(local),
        5.6 + 0.85 * lift,
        z * cos(local) - x * sin(local),
        0.13 * s + local,
      ]
    }
    const read = (1 - busy) * (1 - address) * windowed(back, 1.24, 2.48, 4.19, 5.52)
    const meet = windowed(away, 0.63, 1.51, 2.48, 3.17)
    const { feed, bite: clip } = punchBeat(away)
    squeeze(clip)
    const notice = windowed(away, -1.61, -0.37, 3.81, 5.79)
    const check = windowed(away, 0.28, 1.12, 2.16, 2.81)
    r.focus = (1 - gaze) * (1 - 0.92 * Math.max(meet, read, dip))
    const signal = (1 - busy) * (1 - address) * windowed(away, 3.08, 3.72, 4.36, 5.25)
    const glance = windowed(away, 2.81, 3.36, 3.97, 4.42)
    const repeat = visit % 3 === 2 ? windowed(away, 4.4, 4.63, 4.76, 5.06) : 0
    const beckon = windowed(away, 3.68, 3.93, 4.08, 4.4) + repeat
    body.position.x = -3.41 * meet + 1.71 * signal
    body.position.z = -0.96 * meet
    body.rotation.set(
      0.08 + 0.064 * check + 0.032 * clip + 0.071 * dip,
      0.24 * meet + 0.22 * signal,
      0.08 * meet - 0.047 * signal,
    )
    head.rotation.set(
      0.16 - 0.14 * notice + 0.33 * check + 0.18 * read + 0.063 * clip + 0.23 * dip,
      -0.27 * (1 - notice) - 0.26 * check + (visit % 2 ? -0.41 : 0.55) * glance + 0.46 * read,
      0.045 - 0.13 * beckon - 0.16 * dip,
    )
    // Her eyes lead the turn. Leave the other hand free to tip or remove
    // the cap, and let the punch rise a little with the question.
    const twist = 0.14 * bearing * address
    // The bottom trails the planted foot and settles against the tunic.
    pouch.rotation.set(0.135 + 0.063 * meet + 0.11 * transfer ** 2, -0.32, -0.05 - 0.139 * transfer - 0.09 * signal, 'YXZ')
    body.position.x -= 1.58 * transfer
    body.position.y -= 0.82 * transfer ** 2
    body.rotation.y += twist
    head.rotation.y = lerp(head.rotation.y, clamp(bearing - pivot - twist, -1, 1), gaze)
    head.rotation.x = lerp(head.rotation.x, -0.055 + 0.23 * dip + 0.056 * phrase, gaze)
    head.rotation.z += 0.074 * address
    const offer = address * (1 - busy)
    punch.position.set(
      -19 + 16.3 * meet - 3.6 * sin(PI * meet),
      57 + offer * (2 + 1.65 * phrase) + 19.3 * meet + 2.5 * sin(PI * meet),
      19 + 3.65 * offer + 4.85 * meet + 6.5 * feed,
    )
    punch.rotation.set(0.24 * (1 - meet) + 0.53 * offer, 0.34 * (1 - meet), -0.32 * (1 - meet))
    const welcome = (1 - address) * (1 - busy) * r.hello * (1 - notice) * (1 - read)
    const palm = blend(
      [
        16 + (visit % 2 ? -18 : 24) * signal + 2.5 * beckon,
        50 + 34 * signal + 3.5 * beckon + 5 * repeat,
        8 + (visit % 2 ? 16 : 6) * signal + 12 * sin(PI * signal),
      ],
      [16 + 4 * sin(9 * t), 98, 21],
      welcome,
    )
    const hand = blend(palm, [16.7, 74, 30.2], read)
    const page = unfold(read)
    schedule.rotation.set(-0.29 * read, -0.43 * read, -0.11)
    schedule.visible = read > 0.02
    schedule.scale.setScalar(Math.min(1, read * 4))
    // Hold the outer edge in the same fingers as the folds turn.
    schedule.position.set(0, 0, 0)
    const edge = grip(schedule, ...grip(page, 6.54, -1.61, -0.31))
    schedule.position.set(...hand.map((v, i) => v - edge[i]))
    pose(-1, step(-1, -7, -3), grip(punch, -2.43, -3.45, -8.34), [-1, -1, -0.28], 0.42 * meet)
    hang()
    const press = limbs[0].hand
    press.quaternion.copy(punch.quaternion)
    press.rotateX(-1.19)
    press.rotateY(0.72)
    // The first pose has already resolved the head tilt and breathing.
    const { reach, hat, contact } = wear(age, off, order, t)
    const target = blend(hand, contact, reach)
    target[0] += 8 * sin(PI * reach)
    target[2] += 9 * sin(PI * reach)
    pose(1, step(1, 8, 6), target, [1, -1, -0.39], -0.75 * signal - 0.52 * reach)
    if (read > 0) {
      const palm = limbs[1].hand,
        free = palm.quaternion.clone()
      palm.quaternion.copy(schedule.quaternion)
      palm.rotateZ(-1.35)
      palm.rotateY(PI / 2)
      palm.quaternion.slerp(free, 1 - read)
    }
    if (reach > 0) {
      const palm = limbs[1].hand
      const free = palm.quaternion.clone()
      palm.quaternion.copy(hat.quaternion)
      palm.rotateZ(-2.75)
      palm.rotateY(PI)
      palm.quaternion.slerp(free, 1 - reach)
    }
    const permit = windowed(away, 2.14, 2.68, 3.26, 4.61)
    r.face = {
      smile: 0.69 * permit + 0.24 * signal,
      brow: 0.62 * signal + address * (0.21 + 0.4 * phrase),
      jaw: 0.63 * phrase * gaze,
      effort: 0.57 * check + 0.45 * read,
      y: -0.83 * check - 0.73 * read,
      x: 0.68 * glance,
    }
    r.hands = [
      { curl: 0.52 + 0.15 * meet + 0.31 * clip, bend: 0.12 * clip },
      {
        curl: 0.22 + 0.29 * beckon + 0.31 * reach,
        spread: 0.81 * welcome + 0.4 * signal,
        point: signal * (1 - beckon),
        pinch: 0.56 * read + 0.9 * reach,
        bend: -0.34 * beckon + 0.14 * welcome,
      },
    ]
  })
  return (time, dt, player, active, facts, reduced, speech) => {
    const { away } = route.run(time)
    const ready = away < (turn ? -1.22 : -2.55) || away >= 3.17
    if (active && !turn && !reduced) {
      const angle = Math.atan2(player.x - 512 - root.position.x, depth(player) - root.position.z) - platform
      bearing = Math.atan2(sin(angle), cos(angle))
    }
    const reset = reduced || time < last
    attention = listen(active && !reduced, dt, reset)
    turn = answer(active && ready && !reduced, dt, reset || (away >= 0.28 && away < 3.17))
    phrase = 0
    if (active && !reduced && speech?.span > 0) {
      const { clock, span } = speech
      const speaking = ease(clock, 0, 0.1) * ease(span - clock, 0, 0.17)
      phrase = speaking * (0.5 + 0.31 * sin(15 * clock) + 0.17 * sin(24 * clock))
    }
    decision = facts?.car
    if (reduced || last === undefined || time < last) started = -Infinity
    else if (previous !== decision) started = time
    age = Math.min(time - started, 3)
    last = time
    previous = decision
    return perform(time, dt, player, active, facts, reduced)
  }
}
