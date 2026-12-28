import {
  Vector3,
  Quaternion,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  DoubleSide,
} from 'three'
import { hushed } from '../cues.js'
import { ground } from '../navigation.js'
import { iceRibbon } from './ice-costume.js'
import { iceReflection } from './ice-reflection.js'
import { ease, windowed, lerp, sides, sin, cos, PI } from './workshop.js'

// The rink organ repeats after eight bars in 3/4. Two circuits, with
// three seconds reserved between the laps for the upright spin.
export const rocker = [
  [-8.6, -8.78],
  [-8.3, -9.34],
  [-6, -9.7],
  [-3, -9.81],
  [4, -9.81],
  [8, -9.73],
  [10, -9.51],
  [11.6, -9.06],
  [12.5, -8.44],
  [13.3, -7.46],
  [13.63, -6.29],
  [13.17, -5.43],
]
const period = 18
const half = 3.75
const rinkAngle = Math.atan2(0.543, 0.84)
const wrap = (t) => ((t % period) + period) % period

// Integral of smoothstep. Brake continuously into a stationary pivot,
// then leave on the same edge without sliding the supporting boot.
function brake(t) {
  const u = Math.min(1, Math.max(0, (t + 0.42) / 0.84))
  return 0.84 * u * u * u * (1 - 0.5 * u) + Math.max(0, t - 0.42)
}
function travel(t) {
  return t - brake(t - 7.5) + brake(t - 10.5)
}

// Lay down the centre line by integrating speed and heading instead of
// rotating an ellipse at constant phase. The end curves ease in and out,
// keeping angular speed finite as the knees load into the turn.
const steps = 750
function tangent(t) {
  const u = t / half
  const f = u - Math.floor(u)
  const angle = PI * (Math.floor(u) + ease(f, 0.126, 0.874))
  const bank = windowed(f, 0.08, 0.42, 0.58, 0.92)
  return { angle, bank, speed: 137 - 47 * bank }
}
const track = [{ x: 0, z: 0 }]
for (let i = 0; i < steps; i++) {
  const { angle, speed } = tangent(((i + 0.5) * half) / steps)
  const d = (speed * half) / steps
  track.push({ x: track[i].x + d * cos(angle), z: track[i].z - d * sin(angle) })
}

function path(time) {
  const t = travel(time)
  const { angle, bank, speed } = tangent(t)
  const side = Math.floor(t / half) % 2 === 0 ? 1 : -1
  const u = (t / half - Math.floor(t / half)) * steps
  const k = Math.floor(u)
  const x = side * lerp(track[k].x, track[k + 1].x, u - k)
  const z = side * (lerp(track[k].z, track[k + 1].z, u - k) - track[steps].z / 2)
  const revolution = ease(time, 7.77, 10.23)
  return {
    x: x * cos(rinkAngle) + z * sin(rinkAngle),
    z: z * cos(rinkAngle) - x * sin(rinkAngle),
    yaw: rinkAngle + PI / 2 + angle + 6 * PI * revolution,
    speed: speed * (1 - windowed(time, 7.08, 7.92, 10.08, 10.92)),
    bank,
  }
}

// Each row describes the FREE skate, from toe-off to touchdown.
// The gaps are deliberate two-blade transfers. On a crossover the outside
// boot passes in front and the inside boot pushes underneath, behind it.
const strokes = [
  [0.49, 1.02, -1, 'push'],
  [1.16, 1.58, 1, 'short'],
  [1.7, 2.2, -1, 'over'],
  [2.31, 2.8, 1, 'under'],
  [2.94, 4.63, -1, 'spiral'],
  [4.8, 5.23, 1, 'push'],
  [5.37, 5.96, -1, 'over'],
  [6.09, 6.57, 1, 'under'],
  [6.69, 7.17, -1, 'short'],
  [7.31, 10.93, 1, 'spin'],
  [11.08, 11.56, -1, 'push'],
  [11.69, 12.11, 1, 'short'],
  [12.23, 12.74, -1, 'over'],
  [12.86, 13.36, 1, 'under'],
  [13.51, 14.98, -1, 'attitude'],
  [15.12, 15.77, 1, 'push'],
  [15.92, 16.48, -1, 'over'],
  [16.61, 17.12, 1, 'under'],
  [17.29, 18.38, -1, 'exit'],
]

// Which foot is free, and what it is doing, for one row of either table.
function footwork(rows, beat, wraps) {
  let weight = 0,
    rise = 0,
    cross = 0,
    scissor = 0,
    free = 0,
    u = 0,
    kind = ''
  for (const [start, end, side, step] of rows) {
    const at = wraps && step === 'exit' && beat < 1 ? beat + period : beat
    const w = windowed(at, start - 0.213, start + 0.127, end - 0.124, end + 0.213)
    weight -= side * w
    if (step === 'over') {
      cross += windowed(beat, start + 0.07, end - 0.04, end + 0.14, end + 0.48)
      scissor += windowed(beat, start - 0.05, end - 0.13, end + 0.29, end + 0.62)
    }
    if (at < start || at > end) continue
    u = (at - start) / (end - start)
    free = side
    kind = step
    rise = sin(PI * u) ** 2
  }
  return { weight, rise, cross, scissor, free, u, kind }
}

function phrasing(t) {
  const spin = windowed(t, 7.3, 7.86, 10.14, 10.86)
  const tight = windowed(t, 7.86, 8.76, 9.29, 10.04)
  const spiral = windowed(t, 2.94, 3.68, 4.05, 4.63)
  const attitude = windowed(t, 13.51, 14.14, 14.42, 14.98)
  const release = windowed(t < 1 ? t + period : t, 17.29, 17.81, 17.94, 18.38)
  return { spin, tight, spiral, attitude, release, ...footwork(strokes, t, true) }
}

function sample(time) {
  const t = wrap(time)
  return { t, ...path(t), ...phrasing(t) }
}

// How it ends. Once she has been told, she no longer turns short of the mark.
// Every round she carries on through it: right, to the place; a rocker there,
// and out backwards on one edge with her arms out, until the ice runs out
// under the loft; then forward again, and home behind the first half of it.
// It takes five bars, and leaves her where the round goes on from.
export const encore = { from: 0.43, lasts: 11.25 }
const bend = { right: 1, past: -0.37885589876084613, out: 5.8, home: 7.5550999010264785 }
const ending = [
  [0.1, 0.62, -1, 'push'],
  [0.8, 5.52, 1, 'edge'],
  [5.7, 6.16, -1, 'short'],
  [6.34, 6.86, 1, 'push'],
  [7.02, 7.54, -1, 'push'],
  [7.7, 8.12, 1, 'short'],
  [8.26, 8.76, -1, 'over'],
  [8.88, 9.37, 1, 'under'],
  [9.51, 10.01, -1, 'over'],
  [10.13, 10.63, 1, 'under'],
]
const { right, past, out, home } = bend
const bearing = (u) =>
  -right * ease(u, 0, 0.95) + (PI + right + past) * ease(u, 1.2, out) + (PI - past) * ease(u, home, 10.9)
function course(u) {
  const rate = (bearing(u + 0.01) - bearing(u - 0.01)) / 0.02
  const { lasts } = encore
  return {
    rate,
    speed: 137 + 13 * windowed(u, 0, 1.2, lasts - 1.2, lasts) - 30 * Math.min(1, Math.abs(rate) / 1.6),
  }
}
const entry = path(encore.from)
const pace = encore.lasts / 1800
const figure = [{ x: entry.x, z: entry.z }]
for (let i = 0; i < 1800; i++) {
  const u = (i + 0.5) * pace,
    angle = entry.yaw + bearing(u),
    d = course(u).speed * pace
  figure.push({ x: figure[i].x + d * sin(angle), z: figure[i].z + d * cos(angle) })
}
const joint = sample(encore.from)
function finale(u) {
  const k = Math.min(1799, Math.floor(u / pace)),
    f = u / pace - k
  const { rate, speed } = course(u)
  // She goes into the turn one way round and comes out of it the other.
  const turn = PI * (ease(u, 0.92, 1.42) + ease(u, 5.5, 6.12))
  const box = windowed(u, 1.05, 2, 4.8, 5.62)
  // Both ends of it are the same moment of the ordinary round.
  const own = windowed(u, 0, 0.35, encore.lasts - 0.35, encore.lasts)
  const steps = footwork(ending, u)
  for (const key of ['weight', 'cross', 'scissor']) steps[key] = lerp(joint[key], steps[key], own)
  return {
    t: encore.from,
    x: lerp(figure[k].x, figure[k + 1].x, f),
    z: lerp(figure[k].z, figure[k + 1].z, f),
    yaw: entry.yaw + bearing(u) + turn,
    speed,
    turn,
    // Which side of her the middle of the circle is on.
    bank: lerp(joint.bank, (rate / 1.68) * cos(turn), own),
    spin: 0,
    tight: 0,
    spiral: 0,
    attitude: 0,
    release: joint.release * (1 - own),
    box,
    sway: (4 * PI * u) / encore.lasts,
    check: 0.9 * windowed(u, 0.42, 0.86, 0.98, 1.3) + 0.7 * windowed(u, 5.1, 5.45, 5.6, 5.9),
    exit: 0.8 * windowed(u, 1.2, 1.5, 1.72, 2.4),
    ...steps,
  }
}
// One round, with the ending in it or without.
export function moment(clock, finished) {
  if (!finished) return sample(clock)
  const { from, lasts } = encore,
    whole = period + lasts
  const c = ((clock % whole) + whole) % whole
  return c < from ? sample(c) : c < from + lasts ? finale(c - from) : sample(c - lasts)
}

function edge(s, m) {
  return {
    x: s * 6 - 7.3 * m.bank - 10.6 * s * m.cross + (s === -1 ? 6 * m.spin : 0),
    z: -s * 14 * m.scissor,
  }
}

function skate(s, m) {
  const { t, free, u, rise, spin, tight, spiral, attitude, release, kind, box = 0 } = m
  let { x, z } = edge(s, m)
  let lift = 0,
    pitch = 0,
    turnout = 0
  // The ankle stays still relative to the carving edge when loaded.
  // The foot opens on the push, passes behind, then gathers under the hip.
  if (s === free) {
    const long = spiral + attitude + release
    const drive = windowed(u, 0, 0.44, 0.46, 1)
    const draw = windowed(u, 0.17, 0.64, 0.71, 1)
    if (kind === 'over') {
      z += 10 * rise
      x -= 4.3 * rise
      lift = 12 * rise
      pitch = 0.36 * rise
      turnout = 0.22 * rise
    } else if (kind === 'under') {
      z -= 9 * rise
      x -= 2.7 * drive
      lift = 12 * rise
      pitch = 0.56 * rise
      turnout = -0.34 * rise
    } else if (kind === 'spin') {
      const swing = windowed(t, 7.31, 7.79, 7.93, 8.66)
      const leave = windowed(t, 9.68, 10.23, 10.41, 10.93)
      // Sweep wide of the supporting shin. Cross only once the entire
      // blade has passed the knee and uncross before opening the exit.
      const across = windowed(t, 8.52, 8.94, 9.19, 9.53)
      x += 15 * swing + 6 * spin - 18 * across + 11 * leave
      z += -12 * swing + 21.9 * windowed(t, 7.96, 8.57, 9.56, 10.04) - 22 * leave
      lift = 14 * swing + 10 * tight + 15 * leave + 6 * spin
      pitch = 0.67 * swing + 0.45 * tight + 0.73 * leave
      turnout = 0.64 * swing - 0.23 * tight + 0.45 * leave
    } else if (kind === 'edge') {
      // Drawn in for the turn, then held behind her, the knee bent: the
      // dancer in a musical box.
      const angle = 0.3 * drive + 1.02 * box
      z = -44 * sin(angle)
      x += s * (4 * drive + 11 * box)
      lift = 7 * drive + 36 * box
      pitch = 0.4 * drive + 1.72 * box
      turnout = s * (0.2 * drive + 0.62 * box)
    } else if (long > 0) {
      // Spiral and attitude share an entry but differ at the knee.
      const angle = 1.74 * spiral + 1.08 * attitude + 0.87 * release
      const height = 46.7 * spiral + 40 * attitude + 28 * release
      z = -46.6 * sin(angle) + 4.8 * attitude
      x += s * (8 * spiral + 10 * attitude + 14 * release + 4 * sin(PI * long))
      lift = height + 6 * spiral + 7 * attitude + 2.5 * sin(PI * long)
      pitch = 1.96 * spiral + 2.28 * attitude + 1.18 * release
      turnout = s * (0.18 * spiral + 0.6 * attitude + 0.36 * release)
    } else {
      const power = kind === 'short' ? 0.68 : 1
      x += s * (14 * drive - 4.4 * draw) * power
      z += (-16 * drive - 6 * rise + 6 * draw) * power
      lift = (8 * rise + 4 * draw) * power
      pitch = (0.42 * rise + 0.13 * draw) * power
      turnout = s * (0.52 * drive - 0.16 * draw)
    }
  }
  return { x, z, lift, pitch, turnout }
}

// Differentiate the contact in the moving frame. The extra angular term
// matters on the inside edge, where the two blades travel at different speeds.
function blade(s, m, before, after) {
  const a = edge(s, before),
    b = edge(s, after),
    p = skate(s, m)
  const omega = sin(after.yaw - before.yaw) * 60
  // Going backwards the same blade runs the other way along the same line.
  // In the middle of a turn it belongs to the hip, not to the line.
  const { turn = 0 } = m,
    way = cos(turn) < 0 ? -1 : 1
  const vx = (b.x - a.x) * 60 + p.z * omega - m.speed * sin(turn)
  const vz = m.speed * cos(turn) + (b.z - a.z) * 60 - p.x * omega
  const air = ease(p.lift, 0, 7)
  const carve = (1 - m.spin) * ease(Math.abs(cos(turn)), 0.5, 1)
  const yaw = lerp(Math.atan2(way * vx, Math.max(28, way * vz)) * carve, p.turnout, air)
  const roll = lerp(-0.18 * m.bank - 0.047 * m.weight + 0.058 * s, -0.13 * s, air) * (1 - m.spin)
  // Rock the boot about the blade, and leave room for the toe pick.
  const base = 9.81 * cos(roll)
  let y = base + p.lift
  const side = 0.22 * Math.abs(sin(roll))
  for (const [z, h] of rocker) y = Math.max(y, z * sin(p.pitch) + (side - h * cos(roll)) * cos(p.pitch))
  const offset = 9.81 * sin(roll) * (1 - air)
  return [
    p.x - offset * cos(yaw),
    y,
    p.z + offset * sin(yaw),
    yaw,
    p.pitch,
    roll,
    s < 0 ? -1.86 * m.attitude - 0.75 * m.spiral : 0,
  ]
}

const mix = (v, x, y, z, amount) => {
  v.x = lerp(v.x, x, amount)
  v.y = lerp(v.y, y, amount)
  v.z = lerp(v.z, z, amount)
}

// Shoulder, elbow and fingers finish a phrase at slightly different times.
// Specify lines relative to the shoulder so even deep leans preserve reach.
function arm(m, s, shoulder, sideLead, flourish) {
  const { weight, bank, spiral, attitude, release, spin, tight, t, box = 0, sway = 0 } = m
  const open = spiral + attitude + release + box
  const roll = sin((PI * t) / 2.25 + sway)
  const wrist = new Vector3(
    s * (32 + 4 * bank),
    -16 + 6 * bank + s * 5 * roll,
    s * (8 * weight + 16 * bank) + 6,
  )
  const scoop =
    windowed(t, 0.16, 0.84, 1.24, 2.32) +
    windowed(t, 4.58, 5.19, 5.44, 6.34) +
    windowed(t, 10.91, 11.67, 12.01, 13.33) +
    windowed(t, 15.04, 15.61, 16.06, 16.9)
  mix(wrist, s < 0 ? -32 : 14, s < 0 ? 2 : -18, s < 0 ? -20 : 29, scoop)
  const float = sin((t - 3.74) * 3.9)
  mix(wrist, s * 29, s < 0 ? 8 + 5 * float : 14 - 4 * float, s < 0 ? 24 : -22, spiral)
  mix(wrist, s < 0 ? -34 : 1 - 6 * float, s < 0 ? 9 + 4 * float : 37, s < 0 ? 15 : 11, attitude)
  mix(wrist, s * 35, 6 - 12 * s, 10 * s, release)
  // Carry one arm overhead on the second pass and open into a low,
  // rounded presentation on the third. Both resolve before the next push.
  mix(wrist, s > 0 ? 12 : -36, s > 0 ? 36 : 5, 10, Math.max(0, flourish))
  mix(wrist, s * 24, -13 + s * 9, 27, Math.max(0, -flourish))
  mix(wrist, s * 37, 1 - s * 4, 8, spin)
  mix(wrist, -s * 6, 1 + s * 4, 14, tight)
  mix(wrist, s * 37.5, 5 + 1.5 * s, 9, box)
  const breath = 0.8 * sin((t * PI * 8) / 9 - 0.3 * s)
  wrist.y += breath + 2 * sideLead * (1 - open)
  if (s > 0) wrist.x += 9 * sin(PI * attitude)
  wrist.clampLength(0, 39.95)
  const palm = wrist.add(shoulder)
  // Keep the elbow softly rounded underneath the arm and outside the ribs.
  return {
    palm: palm.toArray(),
    pole: [s * (0.57 + 1.25 * tight + 1.42 * attitude), -1 + 0.82 * attitude, 0.16 - 0.49 * open],
    twist: s * (-1.15 + 0.96 * tight + 0.17 * roll),
  }
}

// Bake narrow cuts on the ice in rink space, independent of frame rate.
// Only loaded edges leave marks. The freshly disturbed frost catches the
// light briefly, then recedes into the older scratches on the rink floor.
function iceCuts(root, sample, lasts, period, name) {
  const positions = [],
    uv = [],
    flight = [],
    indices = []
  const rate = 60
  // Shavings fly away from the centre of a turn, then fall back to the
  // surface. Shoot them from the loaded blade, never from the free skate.
  // Bake their starts in the same strip batch as the groove.
  let seed = 7321
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function spray(m, t, x, z, pressure) {
    const braking = m.check ?? windowed(m.t, 7.08, 7.29, 7.5, 7.82)
    const force = Math.max(Math.abs(m.bank) * 0.83, braking)
    if (force < 0.18 || pressure < 0.22) return
    const side = m.bank * cos(m.turn ?? 0) < 0 ? 1 : -1
    const yaw = m.yaw - (m.turn ?? 0)
    const count = Math.floor(random() + force * pressure * 4.5)
    for (let j = 0; j < count; j++) {
      const lift = (38 + 108 * random() ** 2) * force
      const scatter = side * (22 + 74 * random()) * force
      const drift = (random() - 0.47) * m.speed * 0.42
      const vx = scatter * cos(yaw) + drift * sin(yaw)
      const vz = -scatter * sin(yaw) + drift * cos(yaw)
      const base = positions.length / 3
      const size = 0.42 + random() ** 2 * 0.83
      const birth = t + random() / rate
      for (const u of sides) {
        for (const v of sides) {
          positions.push(x, 0.42, z)
          uv.push(birth, u, v)
          flight.push(vx, lift, vz, size)
        }
      }
      indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
    }
  }
  for (const s of sides) {
    let previous
    for (let i = 0; i <= rate * lasts; i++) {
      const t = i / rate,
        m = sample(t)
      const { x, z } = edge(s, m)
      const contact = 1 - ease(skate(s, m).lift, 0, 0.6)
      const pressure = contact * (0.64 + 0.18 * m.bank - 0.21 * s * m.weight) * (1 - m.spin)
      const base = positions.length / 3
      for (const k of sides) {
        const offset = x + k * 1.85
        positions.push(
          m.x + offset * cos(m.yaw) + z * sin(m.yaw),
          0.31,
          m.z - offset * sin(m.yaw) + z * cos(m.yaw),
        )
        uv.push(t, k, pressure)
        flight.push(0, 0, 0, 0)
      }
      if (i) indices.push(previous, previous + 1, base, base, previous + 1, base + 1)
      previous = base
      if (i < rate * lasts) {
        const px = m.x + x * cos(m.yaw) + z * sin(m.yaw)
        const pz = m.z - x * sin(m.yaw) + z * cos(m.yaw)
        spray(m, t, px, pz, pressure)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('cut', new Float32BufferAttribute(uv, 3))
  geo.setAttribute('flight', new Float32BufferAttribute(flight, 4))
  geo.setIndex(indices)
  const clock = { value: 0 }
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
    uniforms: { clock, period: { value: period } },
    vertexShader: `
      attribute vec3 cut;
      attribute vec4 flight;
      uniform float clock,period;
      varying vec3 vCut;
      varying float flake;
      void main(){
        flake=-1.;
        vCut=cut;
        if(flight.w>0.){
          float t=mod(clock-cut.x,period);
          float land=flight.y/349.;
          if(t>land+.22){
            gl_Position=vec4(2.,2.,2.,1.);
            return;
          }
          float s=min(t,land);
          vec3 p=position+flight.xyz*s;
          p.y-=349.*s*s;
          vec4 view=modelViewMatrix*vec4(p,1.);
          vec3 velocity=flight.xyz-vec3(0.,698.*s,0.);
          vec2 arc=(mat3(modelViewMatrix)*velocity).xy;
          vec2 dir=arc/max(length(arc),.001);
          vec2 shard=dir*cut.y*(1.43-.59*step(land,t))+vec2(-dir.y,dir.x)*cut.z*.66;
          view.xy+=shard*flight.w*length(modelViewMatrix[0].xyz);
          gl_Position=projectionMatrix*view;
          flake=1.-smoothstep(land,land+.22,t);
        }else{
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      }`,
    fragmentShader: `
      varying vec3 vCut;
      varying float flake;
      uniform float clock,period;
      void main(){
        if(flake>=0.){
          float grain=1.-smoothstep(.28,1.,abs(vCut.y)*.84+abs(vCut.z));
          gl_FragColor=vec4(.77,.91,1.,grain*flake);
        }else{
          float age=mod(clock-vCut.x,period);
          float edge=1.-smoothstep(.0,.76,abs(vCut.y));
          float lip=1.-smoothstep(.0,.42,abs(vCut.y-.34));
          float fresh=smoothstep(0.,.04,age)*(1.-smoothstep(.18,2.42,age));
          float glint=.8+.2*sin(vCut.x*88.);
          vec3 ink=mix(vec3(.021,.085,.14),vec3(.68,.89,1.),lip);
          gl_FragColor=vec4(ink,glint*vCut.z*fresh*(.64*edge+.62*lip));
        }
        #include <colorspace_fragment>
      }`,
  })
  const marks = new Mesh(geo, material)
  marks.name = name
  marks.position.copy(root.position)
  marks.scale.copy(root.scale)
  root.parent.add(marks)
  return (t, hidden) => {
    marks.visible = !hidden
    clock.value = t
  }
}

// What the machine cannot take: the edge she goes out on, in the same dark line
// as the start of it, from the mark to where the ice runs out.
function scored(root) {
  const positions = [],
    profile = [],
    indices = []
  const from = 1.14,
    to = 5.42,
    count = 360
  for (let i = 0; i <= count; i++) {
    const u = lerp(from, to, i / count),
      m = finale(u)
    const { x, z } = edge(-1, m)
    const line = [m.x + x * cos(m.yaw) + z * sin(m.yaw), m.z - x * sin(m.yaw) + z * cos(m.yaw)]
    const along = entry.yaw + bearing(u),
      width = 2.08 * windowed(i / count, 0, 0.04, 0.72, 1)
    for (const k of sides) {
      profile.push(k, i)
      positions.push(line[0] + k * width * cos(along), 0.24, line[1] - k * width * sin(along))
    }
    const base = 2 * i
    if (i) indices.push(base - 2, base - 1, base, base, base - 1, base + 1)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('score', new Float32BufferAttribute(profile, 2))
  geo.setIndex(indices)
  const line = new Mesh(
    geo,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      forceSinglePass: true,
      vertexShader: `
        attribute vec2 score;
        varying vec2 edge;
        void main(){
          edge=score;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 edge;
        void main(){
          // The blade leaves a dark hollow and a broken ridge of frost.
          float x=edge.x;
          // At room scale the whole cut can be narrower than a pixel.
          // Keep its outline continuous when the lip is too fine to resolve.
          float span=fwidth(x);
          float detail=1.-smoothstep(.31,.74,span);
          float width=mix(.47,.39,detail);
          float aa=clamp(.38*span,.07,.43);
          float grit=fract(52.982*fract(floor(2.*edge.y)*.06711));
          float grain=mix(grit,.42,smoothstep(.18,.68,fwidth(edge.y)));
          float hollow=1.-smoothstep(width-aa,width+aa,abs(x));
          float lip=1.-smoothstep(.08,.28+aa,abs(x-.58));
          float chips=smoothstep(.57,.94,grain)*(1.-smoothstep(.08,.28+aa,abs(x+.51)));
          float snow=detail*max(chips*.48,lip*(.63+.36*grain));
          vec3 ink=mix(vec3(.005,.015,.032),vec3(.84,.97,1.),smoothstep(.05,.86,snow));
          gl_FragColor=vec4(ink,max((.79+.18*grain)*hollow,snow));
          #include <colorspace_fragment>
        }`,
    }),
  )
  line.name = 'The rest of the figure'
  line.position.copy(root.position)
  line.scale.copy(root.scale)
  line.visible = false
  root.parent.add(line)
  return (u) => {
    line.visible = u > from
    geo.setDrawRange(0, 6 * Math.floor(count * Math.min(1, Math.max(0, (u - from) / (to - from)))))
  }
}

export function skateProgram({ root, body, head, limbs, pose, finish, settleBody, part }, scale) {
  const ribbon = iceRibbon(part(head, 'Ivory ribbon', 0, 8.05, -9.93))
  const center = root.position.clone()
  const shoulder = new Vector3()
  const forward = new Vector3(0, 0, 1),
    down = new Vector3(0, -1, 0)
  const toForward = new Quaternion().setFromUnitVectors(down, forward)
  const trace = iceCuts(root, sample, period, period, 'Blade tracings')
  // The end of the figure, cut where nobody has cut it.
  const cut = iceCuts(root, finale, encore.lasts, 60, 'The end of the figure')
  const keep = scored(root)
  const reflect = iceReflection(root, body, limbs)
  root.userData.walks = true
  // Whoever is talking to her sees all of it: the round, and then the ending.
  const over = (...points) => {
    const at = points.map((p) => ground(new Vector3(center.x + scale * p.x, center.y, center.z + scale * p.z)))
    return Object.fromEntries(['x', 'y'].map((k) => [k, [Math.min, Math.max].map((most) => most(...at.map((p) => p[k])))]))
  }
  const steps = (f, lasts) => Array.from({ length: 121 }, (_, i) => f((i / 120) * lasts))
  const round = steps(sample, period),
    usual = over(...round),
    whole = over(...round, ...steps(finale, encore.lasts))
  let clock = 0,
    finished = false,
    origin = null,
    seen = false,
    // The first time she skates it, if he is there for it.
    first = Infinity
  const perform = finish((time, g, r) => {
    const m = moment(clock, finished),
      before = moment(clock - 1 / 120, finished),
      after = moment(clock + 1 / 120, finished)
    const { t, weight, bank, spin, tight, spiral, attitude, release, cross, rise } = m
    const { box = 0 } = m
    const long = spiral + attitude + release + box
    const lead = moment(clock + 0.23, finished).bank
    const check = m.check ?? windowed(t, 6.48, 7.22, 7.41, 7.97)
    const exit = m.exit ?? windowed(t, 9.78, 10.32, 10.7, 11.49)
    const extension = long + spin
    const compression = windowed(t, 6.7, 7.23, 7.38, 7.87) + windowed(t, 10.13, 10.68, 10.79, 11.22)
    const pass = Math.floor(clock / (finished ? period + encore.lasts : period)) % 3
    const present = (u) => windowed(u, 12.62, 13.69, 14.34, 15.16)
    const style = [0, 1, -1][pass]
    const greeting = present(t) * r.hello
    const flourish = style * present(t)
    r.focus = (0.38 + 0.42 * attitude) * (1 - spin) * (1 - spiral) * (1 - 0.7 * bank)
    root.position.set(center.x + scale * m.x, center.y, center.z + scale * m.z)
    root.rotation.y = m.yaw
    // Bend into the new edge, extend over the supporting boot and press
    // the free hip up on the spiral. Keep the centre over the spin axis.
    const shift = lerp(4.92 * weight - 1.8 * bank + 2 * cross, 2.65, spin)
    const height = lerp(47.2 + 4.1 * rise - 1.77 * bank, 57.36, extension) - 3.45 * compression
    const lean =
      0.21 +
      0.14 * bank +
      0.09 * (1 - rise) -
      0.23 * spin +
      0.79 * spiral -
      0.14 * attitude -
      0.13 * box +
      0.17 * release +
      0.18 * compression
    body.position.set(shift, height, lerp(-3.1 - 1.75 * bank, 0, extension))
    body.rotation.set(
      lean,
      -0.19 * weight * (1 - extension) +
        0.28 * lead +
        0.34 * spiral -
        0.29 * attitude -
        0.52 * check +
        0.47 * exit,
      -0.195 * bank - 0.067 * weight * (1 - spin) + 0.09 * spiral + 0.12 * attitude,
      'ZXY',
    )
    head.rotation.set(
      -0.82 * lean - 0.07 - 0.12 * flourish - 0.13 * attitude + 0.11 * compression,
      0.46 * lead +
        0.089 * long * sin((PI * t) / 1.12) +
        0.08 * weight * (1 - extension) -
        0.46 * spiral +
        0.45 * attitude +
        0.55 * check -
        0.29 * exit -
        0.5 * box,
      0.118 * bank - 0.12 * attitude - 0.09 * release,
    )
    settleBody()
    for (const s of sides) {
      const foot = blade(s, m, before, after)
      const delay = 0.09 + 0.037 * s
      const line = moment(clock - delay, finished)
      shoulder
        .set(s * 12.29, 28.25, 0)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      const { palm, pole, twist } = arm(line, s, shoulder, check - exit, style * present(line.t))
      pose(s, foot, palm, pole, twist)
      // Use a forward reference for the forearm. Measuring from vertical
      // would twist the palm as the fingers pass above the head.
      const { hand, lower } = limbs[s < 0 ? 0 : 1]
      const direction = shoulder.subVectors(hand.position, lower.position).normalize()
      lower.quaternion.setFromUnitVectors(forward, direction).multiply(toForward)
      hand.quaternion.copy(lower.quaternion)
      hand.rotateY(twist)
    }
    const lag = moment(clock - 0.145, finished)
    // The extra figure adds exactly 20 ripples, so both loops close cleanly.
    ribbon(m, lag, 2 * PI * 32 * clock / period)
    body.userData.skirt = {
      flare: 0.51 * lag.spin + 0.49 * lag.tight,
      pull: lag.weight - weight,
      bank,
      attitude,
      spiral,
      spin,
      twist: lag.tight - tight,
    }
    r.face = {
      smile: 0.62 * long + 0.5 * exit + 0.32 * greeting,
      effort: 0.53 * bank + 0.64 * tight + 0.34 * check,
      brow: 0.36 * lead + 0.59 * attitude,
      y: -0.36 * bank + 0.52 * attitude,
      x: 0.55 * lead - 0.48 * spiral,
    }
    r.hands = sides.map((s) => ({
      curl: 0.14 + 0.19 * tight + 0.09 * bank - 0.09 * long,
      spread: 0.23 + 0.34 * long + 0.19 * exit + 0.26 * Math.abs(flourish),
      roll: 0.13 * s * weight,
      bend: 0.12 * sin((PI * t) / 2.25 - 0.67 * s) - 0.21 * long + 0.17 * tight,
      notes: [-0.05, 0.01, 0.024, -0.03],
    }))
  })
  return (time, dt, p, active, facts, reduced) => {
    // She skates to the organ. When that stops, she has it in her head.
    if (facts?.edith === 'stopped' && facts.loft !== 'open') hushed.add('rink')
    else hushed.delete('rink')
    // The round she is on when she hears is one she has already started, so the
    // ending goes into the next one. Whoever comes in later need not wait.
    if (facts?.figure && !reduced) {
      const { from, lasts } = encore
      const now = wrap(time)
      if (origin === null) {
        origin = seen ? time - now - (now < from ? 0 : lasts) : time - (period + lasts - 3)
        first = !seen ? -Infinity : origin + from + (now < from ? 0 : period + lasts)
      }
      clock = time - origin
    } else {
      origin = null
      clock = reduced ? 0 : time
    }
    keep(!facts?.figure ? 0 : reduced ? Infinity : time - first)
    finished = origin !== null
    seen = true
    root.userData.sweep = reduced ? null : finished ? whole : usual
    const at = finished ? clock % (period + encore.lasts) : 0,
      into = at - encore.from
    const inside = finished && into >= 0 && into < encore.lasts
    trace(finished ? wrap(at < encore.from ? at : at - encore.lasts) : wrap(time), reduced || inside)
    cut(into, reduced || !finished || into < 0 || into > encore.lasts + 2.4)
    perform(time, dt, p, active, facts, reduced)
    reflect()
  }
}
