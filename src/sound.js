import { playCues, score, hushed } from './cues.js'

// Pan a short cue toward its painted source, then let the room carry a
// quieter tail. Only finite sources use this bus. The air bed stays centered.
function soundEffect(event, hz, dx, room) {
  const pos = ctx.createStereoPanner()
  pos.pan.value = 0.78 * Math.tanh(dx / 178)
  pos.connect(master)
  const gain = 0.23 + 0.77 / (1 + (dx / 211) ** 2)
  const note = (pitch, delay, length, level) => tone(pitch, delay, length, level * gain, pos)
  const hit = (pitch, level, length) => noise(pitch, level * gain, length, pos)
  function swell(pitch, level, rise, length) {
    const now = ctx.currentTime
    const wave = hit(pitch, 0.0001, length)
    wave.gain.gain.setValueAtTime(0.0001, now)
    wave.gain.gain.linearRampToValueAtTime(level * gain, now + rise)
    wave.filter.frequency.linearRampToValueAtTime(pitch * 0.39, now + length)
  }
  switch (event) {
    case 'pipe': {
      const level = room === 'organ' ? 0.032 : 0.021
      for (const [ratio, volume] of [
        [1, 1],
        [2, 0.41],
        [3, 0.16],
        [0.5, 0.47],
      ]) {
        const pipe = ctx.createOscillator(),
          envelope = ctx.createGain()
        const now = ctx.currentTime
        pipe.frequency.value = hz * ratio
        pipe.connect(envelope).connect(pos)
        envelope.gain.setValueAtTime(0, now)
        envelope.gain.linearRampToValueAtTime(level * volume * gain, now + 0.07)
        envelope.gain.linearRampToValueAtTime(level * volume * gain * 0.8, now + 0.51)
        envelope.gain.exponentialRampToValueAtTime(0.00001, now + 2.17)
        pipe.start(now)
        pipe.stop(now + 2.18)
      }
      break
    }
    case 'tock':
      hit(1580, 0.058, 0.092)
      note(hz, 0, 0.28, 0.039)
      note(hz * 2.03, 0.072, 0.41, 0.015)
      break
    case 'piano':
      hit(840, 0.024, 0.047)
      note(hz, 0, 3.8, 0.029)
      note(hz * 1.002, 0.012, 3, 0.012)
      note(hz * 2.001, 0, 1.34, 0.014)
      note(hz * 3.008, 0, 0.74, 0.005)
      break
    case 'surf':
      swell(2350, 0.119, 1.73, 5.76)
      swell(550, 0.15, 2.35, 5.9)
      break
    case 'horn':
      note(110, 0, 3.9, 0.021)
      note(164.6, 0.07, 3.7, 0.013)
      note(110, 0.76, 3.2, 0.008)
      break
    case 'chimes':
      for (const [i, pitch] of [1046, 1568, 1318, 2093].entries())
        note(pitch, i * 0.24, 1.6, 0.012 - i * 0.0015)
      break
    case 'drop':
      note(hz, 0, 0.21, 0.022)
      note(hz * 1.52, 0.035, 0.33, 0.013)
      note(hz, 0.19, 0.45, 0.007)
      hit(1850, 0.036, 0.088)
      break
    case 'ring':
      for (let i = 0; i < 6; i++) {
        note(hz, i * 0.055, 0.16, 0.009)
        note(hz * 1.42, i * 0.055 + 0.026, 0.18, 0.007)
      }
      break
    case 'ident': {
      // Hold the carrier above the tape hiss until each meter pulse falls.
      const length = hz > 500 ? 0.2 : 0.71
      const start = ctx.currentTime
      const carrier = ctx.createOscillator()
      const envelope = ctx.createGain()
      carrier.frequency.value = hz
      const level = gain * (room === 'studio' ? 0.043 : 0.037)
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime(level, start + 0.018)
      envelope.gain.linearRampToValueAtTime(level * 0.71, start + length * 0.65)
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + length)
      carrier.connect(envelope).connect(pos)
      carrier.start(start)
      carrier.stop(start + length)
      note(2 * hz, 0, length, 0.009)
      break
    }
    case 'arc':
      hit(4360, 0.076, 0.23)
      note(120, 0, 0.34, 0.031)
      break
    case 'thunder':
      swell(168, 0.35, 0.24, 4.8)
      swell(97, 0.36, 0.77, 4.98)
      break
    case 'bell':
      note(hz, 0, 2.5, 0.019)
      note(hz * 2.73, 0, 1.3, 0.007)
      note(hz * 0.996, 0.04, 1.8, 0.009)
      break
    case 'neighbor':
      hit(223, 0.085, 0.22)
      note(hz, 0, 0.17, 0.021)
      note(hz * 0.79, 0.089, 0.22, 0.008)
      break
    case 'gravel':
      hit(582, 0.21, 0.29)
      hit(3940, 0.047, 0.27)
      note(104, 0, 0.14, 0.044)
      break
    case 'tick':
      hit(2740, 0.024, 0.06)
      note(612, 0, 0.055, 0.009)
      break
    case 'switch':
    case 'mail':
      hit(980, 0.075, 0.16)
      note(370, 0.035, 0.15, 0.019)
      break
    case 'paper':
      swell(3820, 0.033, 0.14, 0.68)
      break
    case 'roller':
      hit(1010, 0.072, 0.14)
      note(172, 0.04, 0.19, 0.024)
      break
    case 'type':
      for (let i = 0; i < 3; i++) {
        note(221 + 13 * i, 0.11 * i, 0.09, 0.061)
        note(1348, 0.11 * i + 0.021, 0.071, 0.012)
      }
      break
    case 'carriage':
      hit(1200, 0.08, 0.77)
      note(1156, 0, 1.4, 0.017)
      note(198, 0.36, 0.2, 0.035)
      break
    case 'vent':
      hit(2430, 0.086, 0.8)
      break
    case 'impact':
      note(112, 0, 0.19, 0.068)
      note(448, 0.04, 0.46, 0.018)
      break
    case 'release':
      swell(3100, 0.079, 0.12, 0.6)
      break
  }
}
// A small procedural soundscape, unlocked by the first user gesture.
let ctx, master, rain
export function audio(enabled) {
  if (!ctx && enabled) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    rain = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    const data = rain.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    startAmbience()
  }
  active = enabled
  if (ctx) {
    if (enabled && ctx.state === 'suspended') ctx.resume()
    master.gain.setTargetAtTime(enabled ? 0.65 : 0, ctx.currentTime, 0.12)
  }
}
// Filtered air, machinery and a low chord. Each source is created once,
// then fades to its new mix while moving between rooms.
const spaces = {
  surf: [2260, 0.057, 640, 0.14, 55, 0.004, 0.13],
  tape: [2640, 0.032, 270, 0.072, 60, 0.006, 0.28],
  rain: [1750, 0.072, 380, 0.094, 55, 0.008, 0.17],
  quiet: [850, 0.04, 230, 0.085, 65.41, 0.006, 0.11],
  chapel: [1450, 0.028, 310, 0.08, 73.42, 0.011, 0.06],
  // One low C, held down for eleven years, and what is there without it.
  pipe: [1450, 0.028, 310, 0.08, 65.41, 0.019, 0.06],
  loft: [2600, 0.022, 420, 0.05, 49, 0.003, 0.1],
  glass: [2200, 0.035, 510, 0.07, 49, 0.006, 0.22],
  water: [2440, 0.045, 730, 0.069, 65.41, 0.007, 0.31],
  motor: [1100, 0.039, 300, 0.13, 60, 0.012, 1.43],
  steam: [2850, 0.059, 415, 0.127, 48, 0.013, 0.43],
  club: [960, 0.032, 330, 0.105, 55, 0.005, 1.5],
  // An engine under the floor, and the weather on the other side of the wall.
  cabin: [640, 0.026, 170, 0.15, 43.65, 0.009, 2.2],
  film: [1530, 0.031, 570, 0.101, 48, 0.006, 12],
}
const soundscape = {
  harvest: 'quiet',
  pears: 'glass',
  beekeeper: 'quiet',
  cider: 'water',
  barrels: 'water',
  skates: 'glass',
  blade: 'motor',
  rink: 'chapel',
  organ: 'pipe',
  cocoa: 'quiet',
  claims: 'glass',
  watch: 'quiet',
  pendulum: 'motor',
  twelve: 'chapel',
  minute: 'quiet',
  clocking: 'quiet',
  colour: 'quiet',
  backdrop: 'glass',
  horizon: 'water',
  lighting: 'film',
  rotunda: 'glass',
  luggage: 'quiet',
  winding: 'motor',
  platform: 'rain',
  gondola: 'glass',
  reception: 'quiet',
  cloakroom: 'quiet',
  linen: 'steam',
  ballroom: 'chapel',
  suite: 'rain',
  promenade: 'glass',
  bathhouse: 'water',
  beach: 'surf',
  restaurant: 'club',
  radio: 'quiet',
  foley: 'quiet',
  studio: 'tape',
  transmitter: 'motor',
  postal: 'quiet',
  sorting: 'motor',
  dispatch: 'steam',
  archive: 'quiet',
  apartment: 'rain',
  hall: 'rain',
  corner: 'rain',
  landing: 'rain',
  quay: 'rain',
  saloon: 'cabin',
  bunk: 'cabin',
  island: 'surf',
  cottage: 'quiet',
  lamproom: 'motor',
  collector: 'rain',
  stairs: 'rain',
  library: 'quiet',
  residential: 'quiet',
  lobby: 'quiet',
  passage: 'chapel',
  chapel: 'chapel',
  utility: 'motor',
  laundry: 'motor',
  security: 'motor',
  bowling: 'motor',
  gallery: 'glass',
  executive: 'glass',
  penthouse: 'glass',
  daycare: 'glass',
  greenhouse: 'glass',
  pool: 'water',
  locker: 'water',
  storage: 'water',
  junction: 'water',
  tunnel: 'steam',
  boiler: 'steam',
  neon: 'club',
  jazz: 'club',
  cinema: 'film',
}
export const everywhere = Object.keys(soundscape)
let air,
  low,
  pulse,
  active,
  currentRoom,
  currentKind,
  nextCue = 0,
  beat = 0
const voices = []
function startAmbience() {
  air = noise(900, 0)
  low = noise(320, 0)
  pulse = ctx.createOscillator()
  const depth = ctx.createGain()
  depth.gain.value = 0.028
  pulse.connect(depth).connect(low.gain.gain)
  pulse.start()
  for (const ratio of [1, 1.5, 2.004, 3.002, 4.01]) {
    const osc = ctx.createOscillator(),
      volume = ctx.createGain()
    volume.gain.value = 0
    osc.connect(volume).connect(master)
    osc.start()
    voices.push({ osc, volume, ratio })
  }
}

// Early reflections off three walls, then one quiet return. Only transient
// sounds use these delays so the steady drone never builds up in the room.
let footBus
const returns = []
const spacesForSteps = {
  quiet: [0.019, 0.062, 920],
  rain: [0.026, 0.087, 1260],
  tape: [0.016, 0.043, 750],
  motor: [0.057, 0.17, 2010],
  glass: [0.063, 0.146, 2720],
  chapel: [0.132, 0.217, 1840],
  pipe: [0.132, 0.217, 1840],
  loft: [0.132, 0.217, 1840],
  water: [0.076, 0.193, 2910],
  steam: [0.051, 0.174, 2310],
  club: [0.035, 0.079, 1030],
  cabin: [0.028, 0.071, 860],
  surf: [0.11, 0.044, 953],
  film: [0.049, 0.082, 981],
}
function setAcoustics(kind, now) {
  if (!footBus) {
    footBus = ctx.createGain()
    footBus.connect(master)
    for (const [ratio, pan, gain] of [
      [1, -0.59, 1],
      [1.43, 0.56, 0.77],
      [2.37, -0.2, 0.51],
      [3.54, 0.29, 0.23],
    ]) {
      const tap = ctx.createDelay(1),
        filter = ctx.createBiquadFilter(),
        position = ctx.createStereoPanner(),
        level = ctx.createGain()
      position.pan.value = pan
      footBus.connect(tap).connect(filter).connect(level).connect(position).connect(master)
      returns.push({ tap, filter, level, ratio, gain })
    }
  }
  const [delay, amount, hz] = spacesForSteps[kind]
  for (const { tap, filter, level, ratio, gain } of returns) {
    tap.delayTime.setValueAtTime(delay * ratio, now)
    filter.frequency.setValueAtTime(hz / Math.sqrt(ratio), now)
    level.gain.setValueAtTime(amount * gain, now)
  }
}
let lastCueTime
// A slow three. A tune brings its own, and the room keeps quiet for it.
export const tempo = 0.62
let tock = 0
let still = 0
// What is ticking in there: how often, and one side of it and the other. It was
// packed still wound. The other two have somebody to see to them.
const ticking = { saloon: [tempo, 1175, 988, 0.009], cottage: [1, 1480, 1320, 0.006], lamproom: [0.5, 392, 330, 0.011] }
export function ambience(room, time, player) {
  if (!active || ctx.state !== 'running') return
  const now = ctx.currentTime
  const kind = room === 'organ' && hushed.has('low C') ? 'loft' : soundscape[room]
  if (currentRoom !== room || currentKind !== kind) {
    const [bright, hiss, base, hum, root, level, rate] = spaces[kind]
    const fade = (param, v) => param.setTargetAtTime(v, now, 0.42)
    fade(air.filter.frequency, bright)
    fade(air.gain.gain, hiss)
    fade(low.filter.frequency, base)
    fade(low.gain.gain, hum)
    fade(pulse.frequency, rate)
    for (const { osc, volume, ratio } of voices) {
      osc.frequency.setTargetAtTime(root * ratio, now, 0.07)
      fade(volume.gain, level / Math.sqrt(ratio))
    }
    setAcoustics(kind, now)
    currentRoom = room
    currentKind = kind
    lastCueTime = time
    nextCue = now + 0.38
    beat = 0
  }
  if (ticking[room] && now + 0.3 > still) {
    const [every, one, other, level] = ticking[room]
    for (tock = Math.max(tock, now, still); tock < now + 0.3; tock += every) tone(Math.round(tock / every) % 2 ? other : one, tock - now, 0.045, level)
  }
  if (score[room]) {
    playCues(room, lastCueTime, time, (x, event, hz) => soundEffect(event, hz, x - player.x, room))
    lastCueTime = time
    if (room !== 'restaurant' && kind !== 'loft') return
  }
  if (now < nextCue) return
  nextCue = now + 2 + Math.random() * 4
  if (kind === 'water' || room === 'utility') {
    const f = 480 + Math.random() * 410
    tone(f, 0, 0.19, 0.021)
    tone(f * 1.52, 0.035, 0.33, 0.012)
    tone(f, 0.19, 0.45, 0.006)
  } else if (kind === 'loft') {
    // One pair of blades, a long way down: away, round, and back.
    const far = 0.006 + Math.random() * 0.006
    noise(3300, far, 0.5)
    noise(2700, far * 0.8, 0.9)
    nextCue = now + 0.8 + Math.random() * 1.3
  } else if (kind === 'steam') {
    noise(1980 + Math.random() * 920, 0.072, 1.4 + Math.random() * 2)
  } else if (kind === 'club') {
    // Four bars of muted bass with a syncopated upper voice.
    const bass = [
      55, 65.41, 82.41, 98, 73.42, 110, 82.41, 77.78, 65.41, 98, 87.31, 82.41, 61.74, 73.42, 98, 61.74,
    ]
    const gain = room === 'jazz' ? 0.042 : 0.018
    tone(bass[beat], 0, 0.52, gain)
    if (beat % 4 === 1) {
      tone(bass[beat] * 3, 0.13, 0.84, gain * 0.26)
      tone(bass[beat] * 4, 0.15, 0.72, gain * 0.21)
    }
    beat = (beat + 1) % bass.length
    nextCue = now + 2 / 3
  } else if (room === 'greenhouse') {
    tone(1460, 0, 0.22, 0.009)
    tone(1710, 0.13, 0.17, 0.006)
  } else if (kind === 'chapel') {
    tone(146.83, 0, 4, 0.012)
    tone(220, 0.72, 3, 0.006)
  }
}

function noise(hz, volume, duration, out = master) {
  if (!ctx) return
  const s = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  s.buffer = rain
  // A swell may outlast the remaining noise after the random start offset.
  s.loop = !duration || duration > rain.duration - 3
  filter.frequency.value = hz
  gain.gain.value = volume
  s.connect(filter).connect(gain).connect(out)
  s.start(0, Math.random() * 3)
  if (duration) {
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
    s.stop(ctx.currentTime + duration)
  }
  return { filter, gain }
}
export function tone(hz, delay = 0, dur = 1.7, vol = 0.075, out = master) {
  if (!ctx) return
  const start = ctx.currentTime + delay
  for (const n of [1, 2, 3]) {
    const s = ctx.createOscillator(),
      g = ctx.createGain()
    s.frequency.value = hz * n
    s.connect(g).connect(out)
    g.gain.setValueAtTime(0.00001, start)
    g.gain.exponentialRampToValueAtTime(vol / (n * n), start + 0.012)
    g.gain.exponentialRampToValueAtTime(0.00001, start + dur / n)
    s.start(start)
    s.stop(start + dur)
  }
}
// Something with a beginning and an end. The next one stops it, wherever it is.
// If it does its own counting, the room keeps quiet for as long as it lasts.
let tune
export function play(notes, counted) {
  if (!ctx) return
  tune?.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
  tune = ctx.createGain()
  tune.connect(master)
  for (const [hz, at, dur, vol] of notes) tone(hz, at, dur, vol, tune)
  still = ctx.currentTime + (counted ? Math.max(...notes.map(([, at, dur]) => at + dur)) : 0)
}
export function step(wood, wet, sand) {
  if (!active) return
  const out = footBus ?? master
  const pitch = 0.94 + 0.12 * Math.random()
  const soft = ['suite', 'residential', 'cloakroom', 'cinema', 'skates'].includes(currentRoom)
  const metal = ['tunnel', 'platform', 'boiler', 'winding', 'stairs', 'dispatch', 'pendulum'].includes(
    currentRoom,
  )
  if (sand) {
    noise(2130, 0.115, 0.28, out)
    noise(540, 0.19, 0.21, out)
    tone(68, 0, 0.13, 0.059, out)
    return
  }
  if (wet) {
    noise(2450, 0.118, 0.32, out)
    tone(314 + Math.random() * 80, 0.04, 0.18, 0.016, out)
  }
  const level = soft ? 0.52 : 1
  noise((wood ? 670 : soft ? 480 : 1420) * pitch, 0.23 * level, 0.171, out)
  tone((wood ? 86 : metal ? 154 : 122) * pitch, 0, 0.139, 0.092 * level, out)
  if (metal) {
    tone(362 * pitch, 0.009, 0.41, 0.013, out)
    tone(847 * pitch, 0.016, 0.29, 0.005, out)
  }
  tone((wood ? 109 : 87) * pitch, 0.058, 0.123, 0.022 * level, out)
}
// A rising trill and a breath-modulated purr, both at the cat's position.
export function animalSound(kind, dx) {
  if (!active || ctx?.state !== 'running') return
  const channel = ctx.createStereoPanner(),
    now = ctx.currentTime
  channel.pan.value = 0.73 * Math.tanh(dx / 145)
  channel.connect(master)
  const soft = kind === 'purr'
  const end = soft ? 2.51 : 0.36
  const osc = ctx.createOscillator(),
    env = ctx.createGain()
  osc.type = soft ? 'triangle' : 'sine'
  osc.frequency.value = soft ? 49 : 432
  osc.connect(env).connect(channel)
  env.gain.setValueAtTime(0.00001, now)
  if (soft) {
    const air = noise(306, 0.0001, end, channel)
    for (let i = 1; i <= 60; i++) {
      const t = i / 24
      const breath = 0.18 + 0.82 * Math.abs(Math.sin(t * 2.5))
      const v = breath * Math.max(0.001, Math.sin((t * Math.PI) / 2.51))
      for (const [node, level] of [
        [env, 0.045],
        [air.gain, 0.087],
      ]) {
        node.gain.linearRampToValueAtTime(level * v, now + t - 0.024)
        node.gain.linearRampToValueAtTime(0.14 * level * v, now + t)
      }
    }
  } else {
    osc.frequency.exponentialRampToValueAtTime(683, now + 0.118)
    osc.frequency.exponentialRampToValueAtTime(494, now + 0.31)
    env.gain.linearRampToValueAtTime(0.026, now + 0.068)
    env.gain.exponentialRampToValueAtTime(0.0001, now + end)
    tone(1235, 0.06, 0.23, 0.003, channel)
  }
  osc.start(now)
  osc.stop(now + end)
}
export function rustle(leaves) {
  if (!active || ctx.state !== 'running') return
  const brush = noise(leaves ? 3160 : 2140, 0.026, 0.27)
  brush.filter.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.24)
  noise(4800, 0.014, 0.089)
}
