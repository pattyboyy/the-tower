import { outgoingMail } from './postal-scales.js'
import { biplane } from './biplane.js'
import { hireCounter } from './hire-counter.js'
import { tankSky } from './tank-sky.js'
import { evidenceWall } from './evidence-wall.js'
import { gallerySun } from './scenic-loft.js'
import { hallSun, windowShadow } from './sunset.js'
import { loftLight } from './organ-light.js'
import { stackLight } from './stack-light.js'
import { eastLights } from './east-hall.js'
import { tunnelLights } from './conduit.js'
import { cafeLight } from './glissade.js'
import { poolDirection, poolLight, wetPrints } from './pool-light.js'
import { espalier } from './espalier.js'
import { firstTape } from './firsttape.js'
import { windowClue } from './clef.js'
import { hallPapers } from './laundry-paper.js'
import { landingFixtures } from './landing.js'
import { cloakroom, cloakLamp } from './cloakroom.js'
import { tankLamp, tankWater } from './tank-light.js'
import { neighbors, pulse } from './cues.js'
import * as T from 'three'
import { world, point, clamp, cos, sin } from './navigation.js'
import { hallSize } from './hallway.js'
import { vertexShader, fragmentShader } from './weather-shaders.js'
import { environments, hasWetFloor, storageBallast, wetFloor } from './environments.js'
import { coolingFan } from './transmission.js'
import { stageEffects } from './stage-effects.js'
import { beeLadder } from './bee-ladder.js'
import { particles } from './particles.js'
import { curtains } from './curtains.js'
import { pendulum } from './pendulum.js'
import { nightShift } from './night-shift.js'
import { platformLights } from './platform-lights.js'
import { characterLighting } from './character-light.js'
import { bindShore } from './shore.js'
import { beacon, bindProjector } from './cinema.js'
import { boardwalkLights } from './boardwalk.js'
import { studioFlash } from './flash.js'
import { inspectionLight } from './lantern.js'
import { cabinLights, departureLights, cabinFixture, motorLights } from './crosswind-shaders.js'
import { bindDoorGlass, lightCandles } from './votive.js'
import { bindPinsetter } from './pinsetter.js'
import { sampleStage, stageBrass } from './npcs/brass.js'
import { passageLights } from './marquee.js'

const originalLights = {
  pool: [
    [336, 389, 196, 0x99ecff, 0.16],
    [491, 457, 82, 0xffae60, 0.21],
    [748, 305, 154, 0xbcefff, 0.15],
    [386, 682, 213, 0x51d9ff, 0.18],
    [687, 721, 195, 0x76ffef, 0.17],
    [868, 548, 106, 0xffcb86, 0.18],
  ],
  locker: [
    [295, 466, 80, 0xb5ebff, 0.12],
    [580, 297, 75, 0x79eeff, 0.12],
    [772, 373, 184, 0x73efff, 0.15],
    [103, 554, 90, 0xffc182, 0.18],
  ],
  library: [
    [341, 610, 115, 0x88ebff, 0.15],
    [712, 634, 115, 0xffbe67, 0.18],
    [861, 418, 311, 0xff8c3a, 0.11],
    [334, 251, 130, 0xadd9ff, 0.09],
  ],
  bowling: [
    [192, 528, 102, 0xffb759, 0.2],
    [275, 422, 106, 0xffc970, 0.16],
    [431, 352, 190, 0x52cbef, 0.1],
    [672, 356, 93, 0xff8951, 0.15],
    [907, 534, 100, 0xffbc64, 0.2],
  ],
  hall: [
    [115, 411, 94, 0xff9e48, 0.18],
    [289, 330, 102, 0xff952d, 0.19],
    [422, 265, 92, 0xffda88, 0.15],
    [595, 187, 109, 0xff9a38, 0.18],
  ],
  apartment: [
    [336, 568, 140, 0xff6226, 0.21],
    [617, 200, 100, 0xff973a, 0.24],
    [698, 229, 63, 0xff9428, 0.2],
    [445, 218, 65, 0xff8725, 0.16],
    [804, 589, 119, 0xffb967, 0.16],
    [248, 407, 189, 0xbad7f3, 0.08],
  ],
}

// Repeatable texture for fluid eddies, surface normals and projector grain.
// Shared by every patch and room without a per-frame texture upload.
let grain
function noiseTexture() {
  if (!grain) {
    let seed = 2345
    const bytes = new Uint8Array(128 * 128 * 4)
    for (let i = 0; i < bytes.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      bytes[i] = seed >>> 24
    }
    grain = new T.DataTexture(bytes, 128, 128)
    grain.wrapS = grain.wrapT = T.RepeatWrapping
    grain.magFilter = grain.minFilter = T.LinearFilter
    grain.needsUpdate = true
  }
  return grain
}

export function atmosphere(scene, map, name, room) {
  const width = room.height ? 800 : name === 'hall' ? hallSize.width : 1024
  const dimensions = new T.Vector2(width, room.height ?? (name === 'hall' ? hallSize.height : 1024))
  const clock = { value: 2.7 }
  const lights = []
  const clouds = []
  const spots = []
  const beams = []
  const projections = []
  const wakes = []
  let craneShadows
  let flood
  let sequence = 0
  let surf, updateShore
  let updateProjector
  let updateDoorGlass, floorContact, keys
  const projectorBeams = []
  // UVs are local to a pane, screen or pool. q in the shader is the original
  // painting coordinate. Use the stencil of the visible actor to protect him
  // even when a patch crosses two floors at different elevations.
  function patch(kind, coords, color, amount, speed = 1, param = 0, phase = sequence * 1.73) {
    const points = []
    for (let i = 0; i < coords.length; i += 2) points.push(new T.Vector2(coords[i], coords[i + 1]))
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        points.flatMap(({ x, y }) => world(point(x, y))),
        3,
      ),
    )
    geo.setAttribute(
      'uv',
      new T.Float32BufferAttribute(
        points.length === 4 ? [0, 0, 1, 0, 1, 1, 0, 1] : new Float32Array(coords.length),
        2,
      ),
    )
    geo.setIndex(T.ShapeUtils.triangulateShape(points, []).flat())
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
      stencilWrite: true,
      stencilWriteMask: 0,
      stencilFuncMask: 1,
      stencilFunc: T.EqualStencilFunc,
      stencilRef: 0,
      uniforms: {
        grain: { value: noiseTexture() },
        plate: { value: map },
        dimensions: { value: dimensions },
        tint: { value: new T.Color(color).convertLinearToSRGB() },
        amount: { value: amount },
        time: clock,
        speed: { value: speed },
        param: { value: param },
        phase: { value: phase },
      },
      vertexShader,
      fragmentShader: (name === 'pool' && kind === 'water' ? '#define INDOOR_POOL\n' : '') + fragmentShader(kind),
    })
    if (kind === 'water' && name === 'storage') {
      material.fragmentShader = '#define FLOOD_EDGE\nuniform vec3 ankles[2];\n' + material.fragmentShader
      flood = storageWater(scene, coords, material.uniforms, clock, room.playerScale)
    }
    if (kind === 'drainTube') material.uniforms.sillBoots = flood.sillBoots
    if (kind === 'wash') {
      surf = material.uniforms
      updateShore = bindShore(scene, surf)
    }
    if (kind === 'consoleGlow') keys = keyContacts(scene, material.uniforms)
    if (kind === 'film') updateProjector = bindProjector(scene, material.uniforms, room.playerScale)
    if (['hiveTiles', 'liftGlobes', 'washSpill', 'dialShade', 'skateSpill', 'standLamp', 'lockerTiles', 'changingTube', 'boilerTile', 'tankParquet'].includes(kind)) {
      floorContact = new T.Vector2()
      material.uniforms.contactPoint = { value: floorContact }
    }
    if (kind === 'dialShade' || kind === 'doorGlass' || kind === 'copperHatch') updateDoorGlass = bindDoorGlass(scene, material.uniforms, room.playerScale)
    if (name === 'cinema' && (kind === 'shaft' || kind === 'filmLint'))
      projectorBeams.push([material.uniforms.amount, amount])
    if (kind === 'crt')
      Object.assign(material.uniforms, {
        replay: { value: null },
        reelSize: { value: 0 },
        first: { value: 0 },
      })
    // Bit zero protects the character. Bit one clips wakes to water.
    if (kind === 'water')
      Object.assign(material, {
        stencilRef: 2,
        stencilWriteMask: 2,
        stencilZPass: T.ReplaceStencilOp,
      })
    if (
      ['blinds', 'dance', 'mirrorFloor', 'scurry', 'headlights', 'fronds', 'palmTiles', 'playroom', 'stained', 'lancets'].includes(kind)
    )
      Object.assign(material, { stencilFuncMask: 5, stencilRef: 4 })
    if (kind === 'letter' && param === 1) Object.assign(material, { stencilFuncMask: 5, stencilRef: 4 })
    if (['skateLight', 'dance', 'blinds', 'headlights', 'stained', 'lancets'].includes(kind)) {
      const [x, y, u, v, , , , z] = coords
      const pattern = {
        kind,
        elevation: kind === 'lancets' ? param : 0,
        ice: kind === 'skateLight',
        cx: (x + u) / 2,
        cy: (v + z) / 2,
        width: (u - x) / 2,
        height: (z - y) / 2,
        slope: (v - y) / 2,
        speed,
        phase,
        amount,
        color: new T.Color(color),
      }
      if (kind === 'skateLight' || kind === 'dance') spots.push(pattern)
      else projections.push(pattern)
    }
    if (kind === 'playroom') {
      craneShadows = Array.from({ length: 18 }, () => new T.Vector2())
      material.uniforms.crane = { value: craneShadows }
    }
    material.forceSinglePass = true
    const mesh = new T.Mesh(geo, material)
    mesh.name = 'Atmosphere • ' + kind
    mesh.renderOrder = -100 + sequence++
    scene.add(mesh)
    return mesh
  }
  // Axis-aligned patches sharing a material and a clock draw together.
  function quadBatch(kind, quads, color, amount, speed = 1) {
    const mesh = patch(kind, quads[0], color, amount, speed, 0, 0)
    const geo = mesh.geometry
    const positions = [], uv = [], indices = []
    for (const corners of quads) {
      const start = positions.length / 3
      for (let i = 0; i < 8; i += 2) positions.push(...world(point(corners[i], corners[i + 1])))
      uv.push(...geo.attributes.uv.array)
      for (const index of geo.index.array) indices.push(start + index)
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    return mesh
  }
  function rect(x, y, w, h, slant = 0) {
    const a = x - w / 2,
      b = x + w / 2,
      u = y - h / 2,
      v = y + h / 2
    return [a, u - slant, b, u + slant, b, v + slant, a, v - slant]
  }
  function axis(x, y, u, v, width) {
    const k = (0.5 * width) / Math.hypot(u - x, v - y)
    const dx = (v - y) * k,
      dy = (x - u) * k
    return [x - dx, y - dy, x + dx, y + dy, u + dx, v + dy, u - dx, v - dy]
  }
  function lamp(x, y, size, color, power, style = 'warm', kind = 'lamp', bounds) {
    const mesh = patch(kind, bounds ?? rect(x, y, size, size), color, power)
    lights.push({
      x,
      y,
      size,
      power,
      color: new T.Color(color),
      style,
      intensity: mesh.material.uniforms.amount,
      // Skip the light-box bulbs and the broad lightning patches between cues.
      exposure: (name === 'clocking' || name === 'transmitter' || name === 'penthouse') && typeof style === 'function' ? mesh : null,
    })
    return mesh.material.uniforms.amount
  }
  function scatter(x, y, w, h, count, color, mode = 'dust') {
    clouds.push({ x, y, w, h, count, color, mode })
  }
  function shaft(x, y, u, v, start, end, color, power, speed = 0.65) {
    const moving = name === 'jazz'
    const mesh = patch(
      'shaft',
      axis(x, y, u, v, moving ? end * 2 : end),
      color,
      power,
      speed,
      ((moving ? -1 : 1) * start) / end,
    )
    const beam = {
      x,
      y,
      u,
      v,
      start,
      end,
      power,
      color: new T.Color(color),
      moving,
      speed,
      phase: mesh.material.uniforms.phase.value,
    }
    beams.push(beam)
    scatter((x + u) / 2, (y + v) / 2, Math.abs(u - x) + start, Math.abs(v - y) + start, 42, color)
    return beam
  }
  const sweep = name === 'horizon' ? { value: new T.Vector3() } : null
  let east
  const fx = {
    eastDoors(pane) {
      east = eastLights(scene, fx, pane)
    },
    television: () => firstTape(patch, rect, lights),
    patch,
    quadBatch,
    rect,
    shaft,
    // The reflection already exists in the painting. Only moving figures
    // and their floor shadows need to receive this light.
    windowLight(x, y, u, v, start, end, color, power) {
      const beam = { x, y, u, v, start, end, color: new T.Color(color), power, moving: false }
      beams.push(beam)
      return beam
    },
    scatter,
    lamp,
    rain: (corners, strength = 0.5) => patch('rain', corners, 0xc2eaff, strength),
    glint: (x, y, w, h, color, power, speed = 0.6, slant = 0) =>
      patch('sweep', rect(x, y, w, h, slant), color, power, speed),
    plume: (x, y, w, h, color, power, speed = 1, drift = 0) =>
      patch('vapor', rect(x, y - h / 2, w, h), color, power, speed, drift),
    strip: (x, y, u, v, width, color, power, speed = 1, shadow = false) => {
      const visitor = shadow && neighbors[name]?.find(([at]) => at === x)
      return patch(
        name === 'neon' ? 'roseTube' : 'strip',
        axis(x, y, u, v, width),
        color,
        power,
        visitor ? 1 : speed,
        Number(shadow),
        visitor ? -visitor[1] : undefined,
      )
    },
    water: (outline, power = 1) => patch('water', outline, 0x95edfc, 0.94, 0.88, power),
    ripple: (x, y, w, speed = 0.42) => patch('ring', rect(x, y, w, w * 0.43), 0xbff4ff, 0.6, speed),
    fire: (x, y, w, h) => {
      patch('flame', rect(x, y - h / 2, w, h), 0xff761c, 0.88, 2)
      lamp(x, y - h * 0.33, w * 4.5, 0xff922a, 0.37, 'fire')
      if (w > 10) scatter(x, y - h * 0.85, w * 1.5, h * 1.7, 21, 0xffb54c, 'ember')
    },
  }
  const sky = sweep && { value: new T.Vector2() }
  if (sweep) fx.tankWater = (outline, power) => tankWater(fx.water(outline, power), sweep, sky)
  environments[name](fx)
  const island = sweep && tankLamp(fx, beams, sweep)
  const sunset = name === 'executive' ? hallSun(scene, fx, room.playerScale) : null
  const updateStage = stageEffects(name, fx)
  const dress = nightShift(name, room, fx)
  const tunnel = name === 'tunnel'
    ? tunnelLights(scene, fx, lights.find((light) => light.style === 'tube').intensity)
    : null
  const cafe = name === 'cocoa' ? cafeLight(scene, fx) : null
  const rack = name === 'cloakroom' ? cloakroom(patch) : null
  const hemLight = name === 'minute' ? { value: 0 } : null
  const moveCurtains = hemLight ? curtains(fx, hemLight) : null
  const fixtures = room.lights ?? originalLights[name]
  for (const [x, y, size, color, power] of fixtures) {
    lamp(x, y, size * 1.32, color, power * 1.24, name === 'gondola' ? cabinFixture(x) : undefined)
    scatter(x, y + size * 0.13, size * 1.16, size, 27, color)
  }
  if (name === 'storage') {
    // Register the lower tube last to preserve the other fixtures’ flicker phases.
    // Trace the tube, the narrow wash down the door and its return on the concrete.
    lamp(730, 434, 154, 0xc0edff, .32, storageBallast, 'drainTube', [
      680, 413, 724, 413, 772, 438, 772, 460, 760, 468,
      756, 504, 686, 534, 650, 534, 664, 506, 698, 483,
      698, 446,
    ])
  }
  const scenic = name === 'backdrop' ? gallerySun(scene, fx, room.playerScale) : null
  if (name === 'harvest') espalier(patch)
  if (name === 'utility') {
    // Register after the lamps to keep their phase, but draw behind the steam.
    patch('extractor', rect(532, 109.1, 16.8, 20.8, -3.9), 0xffddaf, 1, 2.2, 0, 0).renderOrder = -101
    patch('extractor', rect(720, 85, 15.1, 18.8, 3.3), 0xc9f7ff, 1, -1.57, 0, 0.42).renderOrder = -101
    // Match the first two machines on the other side of the laundry door.
    for (const [x, y, rate, phase] of [[558.55, 119.08, 1.28, 0], [590.66, 132.68, -1.06, 1.73]]) {
      const port = patch('drum', rect(x, y, 25.2, 28.8, 8.2), 0xc9f7ff, 0.89, rate, 0.72, phase)
      port.material.defines = { THROUGH_DOOR: 1 }
      port.renderOrder = -101
    }
  }
  if (name === 'hall') {
    // Register after the hallway lamps so their phases stay put. Lay the
    // weave beneath the moving light and keep the actors in front.
    const runner = patch('hallRunner', [94, 565, 818, 226, 882, 256, 158, 595], 0xffd289, 0.84, 0, 0, 0)
    runner.renderOrder = -101
  }
  if (name === 'lobby') {
    // The sockets are painted on the front of the glass. Draw all fourteen
    // quads together just after the transparent basket, retaining actor stencil.
    const sockets = [
      [340.8, 301.8], [354.8, 299.7], [421, 299.8], [433.3, 305.3], [441, 311.8], [444.4, 318.1],
      [325.4, 321.8], [339, 330.5], [351.6, 337.8], [367.5, 340.7], [386.3, 342.5],
      [404.25, 340.1], [418.7, 334.8], [431.7, 330.9],
    ]
    const bulb = ([x, y]) => rect(x, y - 1.12, 26, 30)
    const rim = quadBatch('opalBulb', sockets.map(bulb), 0xffab56, 0.97, 1.43)
    rim.renderOrder = 3
    const marble = patch('inlaidStone', rect(381, 522, 191, 101), 0xffbd69, 0.89, 0.7, 0, 0)
    Object.assign(marble.material, { stencilFuncMask: 5, stencilRef: 4 })
    // Add the letters last to keep the chandelier and sweep in phase.
    patch('collectorPost', rect(581, 472, 28, 23), 0xffe3a1, 1, 1, 0, 0)
    // The four transoms turn with the bay. Register each fan with the
    // sloping brass rail beneath it, leaving the stone jambs uncovered.
    quadBatch('stairFans', [
      [157, 148.9, 180, 140.1, 180, 239.9, 157, 248.7],
      [203, 131.3, 228.6, 127.9, 228.6, 227.7, 203, 231.1],
      [258, 125, 285.2, 124.6, 285.2, 224.4, 258, 224.8],
      [315.4, 127.5, 341.4, 131.3, 341.4, 231.1, 315.4, 227.3],
    ], 0xffcc75, 0.94, 0.53)
  }
  if (hemLight) {
    patch('teaRings', rect(490, 228, 40, 26), 0x984521, 0.99, 1, 0, 0)
    const morning = patch('breakfastWindow', [308, 344, 379, 298, 526, 380, 455, 426], 0xffe6b4, 0.89, 1, 0, 0)
    morning.material.uniforms.ginghamEdge = hemLight
    const sink = patch('kitchenSink', rect(530, 254, 65, 44), 0xfff8cf, 1, 1, 0, 0)
    // Share the telephone's release time, including completed saves.
    sink.material.uniforms.param = scene.userData.breakfastTime ??= { value: 0 }
    const steam = patch('heldSteam', rect(596, 249, 63, 76), 0xffe6c3, 1, 1, 0, 0)
    steam.material.uniforms.param = sink.material.uniforms.param
  }
  if (name === 'twelve') {
    // Keep the phases of the original lamps and sweep by adding these last.
    patch('arborWire', rect(426, 201, 158, 76), 0xffbd6b, 0.99, 1, 0, 0)
    patch('dialShade', [124, 226, 200, 151, 632, 311, 561, 393], 0x190f14, 0.89, 1, 0, 0)
  }
  if (name === 'pendulum') pendulum(fx)
  const signals = name === 'platform' && platformLights(scene, fx)
  if (name === 'beach') boardwalkLights(fx)
  const carriage = name === 'gondola' ? cabinLights(fx, scene) : null
  // Cabin lamps sample the original print. Lay moving traffic over
  // those pools, but under the departure tower. Keep the old order
  // for the static street so reduced motion shows the same painting.
  const rainOrder = fx.traffic?.renderOrder
  const trafficOrder = -100 + sequence - 0.5
  const oil = name === 'winding' ? motorLights(fx) : null
  if (name === 'library') patch('readingLight', rect(645, 815, 282, 216), 0xffcb78, 0.94)
  let sortingDoor
  if (name === 'postal') {
    outgoingMail(scene)
    // The bank of mailboxes cuts across the foreground. Outline its top
    // so the beam stays on the tiles, including the sliver to its right.
    const floor = patch('sortingLight', [
      577, 274, 651, 291, 694, 309, 694, 363, 678, 370, 678, 323,
      674, 321, 643, 342, 637, 340, 628, 338, 617, 345, 617, 372, 577, 353,
    ], 0xffdd98, 1, 1, 0, -neighbors.postal[0][1])
    const step = windowShadow(scene, floor, room.playerScale, -0.86, 0.44, 0)
    const beam = fx.windowLight(683, 295, 609, 333, 36, 87, 0xffe3a6, 0)
    beam.modulated = true
    sortingDoor = (time) => {
      // The same five-second rise as the windows in Sorting Hall.
      const light = pulse(time % 14, 2, 5)
      floor.material.uniforms.param.value = light
      beam.power = 0.16 + 0.19 * light
      step()
    }
  }
  const plane = name === 'daycare' ? biplane(scene, craneShadows) : null
  const loft = name === 'organ' ? loftLight(scene, fx) : null
  const hire = name === 'skates' ? hireCounter(scene, patch) : null
  const stacks = name === 'library' ? stackLight(scene, fx) : null
  const candles = name === 'chapel' ? lightCandles(fx, lights) : null
  // Add the raised sanctuary after the lamps to keep their flicker in phase.
  if (candles) {
    const rose = patch('lancets', rect(574, 448.5, 51, 25), 0xf68aff, 0.84, 0.28, 22, 1.17)
    rose.material.defines.SANCTUARY = 1
  }
  const pinsetter = name === 'bowling' ? bindPinsetter(scene, fx) : null
  const brass = name === 'jazz' ? stageBrass(scene, beams) : null
  const marquee = name === 'neon' ? passageLights(scene, fx, lights) : null
  const flash = name === 'lighting' ? studioFlash(scene, fx) : null
  const wall = name === 'security' ? evidenceWall(patch) : null
  const torchPass = name === 'security' ? inspectionBeam(scene, patch, rect) : null
  const lantern = name === 'barrels' ? inspectionLight(scene, fx) : null
  const landing = name === 'hall' ? landingFixtures(scene, fx, room.doors.find((d) => d.elevator).spot) : null
  const pool = name === 'pool'
    ? poolLight(fx, clock, lights.find((l) => l.x === 491 && l.y === 457), room.playerScale)
    : null
  const order = name === 'foley' ? patch('cueSheet', rect(315, 250, 52, 47), 0xffe3af, 1, 1, 0, 0) : null
  const strokes = order && scene.getObjectByName('Gravel tray')?.userData.strokes
  const meters = strokes && patch('foleyMeters', rect(63, 307, 18, 24, -3.87), 0xffcf75, 1, 0, 0, 0)
  // A quick attack and a slower return follow the trajectory of each shell.
  function deflection({ phase, strength }) {
    const { smoothstep } = T.MathUtils
    return strength * smoothstep(phase, 0.24, 0.43) * (1 - smoothstep(phase, 0.47, 0.97))
  }
  const stairFoot = name === 'stairs' ? new T.Vector3() : null
  if (stairFoot) {
    const turns = quadBatch('stairPool', [
      [387, 496, 492, 430, 553, 461, 460, 506],
      [405, 733, 487, 662, 555, 697, 457, 756],
    ], 0xc2eaff, 1)
    turns.material.uniforms.stairFoot = { value: stairFoot }
  }
  if (name === 'landing') {
    // Both walls and their runners share one draw behind the door reflections.
    const globes = quadBatch('liftGlobes', [
      rect(151, 317, 218, 269),
      rect(650, 346, 216, 272),
    ], 0xffa24a, 1)
    globes.renderOrder = -101
  }
  const boothFoot = name === 'radio' ? new T.Vector2() : null
  if (boothFoot) {
    const rug = patch('boothCarpet', rect(411, 257, 280, 79, 43.68), 0x45deff, 1)
    rug.material.uniforms.contactPoint = { value: boothFoot }
  }
  let sashPhase, cornerFoot, crumble
  if (name === 'corner') {
    // Follow the sill, plaster and runner. Rain must fall over the glass.
    const outline = [492, 29, 533, 29, 533, 244, 501, 314, 444, 354, 384, 354,
      384, 241, 433, 232, 391, 215, 391, 107, 447, 66, 492, 64]
    const light = patch('cornerLight', outline, 0xcff5ff, 1, 1, 0, 0)
    light.renderOrder = -101
    cornerFoot = new T.Vector2()
    sashPhase = { value: new T.Vector2() }
    Object.assign(light.material.uniforms, { sashPhase, contactPoint: { value: cornerFoot } })
    const west = patch('sconceLight', [
      140, 318, 295, 151, 382, 249, 382, 363, 242, 505, 140, 505,
    ], 0xffa049, 1, 1, 0, 0)
    west.renderOrder = -101
    west.material.uniforms.contactPoint = light.material.uniforms.contactPoint
    // A footstep on the torn runner shakes the loose edge once per
    // visit. Cancellation retires it even if the same foot stays down.
    const flakes = patch('loosePlaster', rect(582, 292, 108, 164), 0xffebc7, 1, 1, 0, 0)
    flakes.visible = false
    let shaken
    crumble = (time, foot, reduced) => {
      if (shaken === undefined && foot && Math.hypot(foot.x - 565, foot.y - 357) < 52) shaken = time
      if (shaken === undefined) return
      const age = time - shaken
      flakes.visible = !reduced && age >= 0 && age < 2.1
      if (flakes.visible) flakes.material.uniforms.param.value = age
      else crumble = null
    }
  }
  // Add the tap last so the floor reflection and vapour keep their phases.
  const rinseTap = name === 'colour' && patch('rinseTap', rect(529, 252, 56, 49), 0xffefd0, 1, 1, 0, 0)
  const moth = name === 'passage' && patch('candleMoth', rect(531, 151, 28, 28), 0xffffff, 1, 1, 0, 0)
  if (name === 'laundry') patch('powderCarton', rect(107, 371, 62, 67), 0xffffff, 1, 1, 0, 0)
  const vent = name === 'bathhouse' && patch('ventSteam', rect(704, 303, 65, 71), 0xffcd97, 1, 1, 0, 0)
  if (vent) {
    // The arch and two sides of the column catch different colours from
    // the same water. Each lower edge follows the tiles at its own angle.
    const tiles = quadBatch('bathReturn', [
      [43.5, 118.5, 64, 110.5, 64, 168.5, 43.5, 176.5],
      [94.8, 88, 111.5, 94.3, 111.5, 152.3, 94.8, 146],
      [146.5, 157.8, 159.4, 162.5, 159.4, 220.5, 146.5, 215.8],
      [159.4, 162.5, 173, 156.3, 173, 214.3, 159.4, 220.5],
    ], 0xffdc94, 1, 0.88)
    tiles.renderOrder = -101
    const light = patch('changingTube', rect(315, 186, 93, 170), 0xbaf8ff, 1, 1, 0, 0)
    light.material.uniforms.param = lights.find((l) => l.style === 'tube').intensity
    patch('bathSheet', rect(398, 292, 56, 50), 0xffffff, 1, 1, 0, 0)
  }
  // The stationary tripod lamp is already painted into the tabletop.
  const movingLamps = name === 'jazz' && beams.filter((beam) => beam.moving)
  const tableLight = movingLamps && new T.Vector3()
  if (tableLight) {
    const table = patch('tableGlass', rect(471, 445, 51, 38), 0xffffff, 1, 1, 0, 0)
    table.material.uniforms.stage = { value: tableLight }
  }
  // Add the fan after the fixtures to retain the original lamp phases.
  const fan = name === 'transmitter' ? coolingFan(fx) : null
  const optics = patch('halation', rect(width / 2, dimensions.y / 2, width, dimensions.y), 0xffffff, 1)
  Object.assign(optics.material, {
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcColorFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
  })
  // Add the reflection after the shop lights to keep their phases intact.
  if (name === 'promenade') patch('cornetGlass', rect(523, 365, 41, 21, 11.75), 0xffce83, 0.92, 1, 0, 0)
  const departing = name === 'gondola' ? departureLights(fx) : null
  const updateDust = particles(scene, clouds, room.playerScale, map, dimensions)
  const bees = beeLadder(scene, name, room.playerScale, map, dimensions)
  const tracks = name === 'utility' ? washTracks(fx, room.playerScale) : null
  const wet = hasWetFloor(name)
  const flooded = name === 'storage' || name === 'junction'
  if (wet)
    for (let i = 0; i < 4; i++) {
      const mesh = patch(
        name === 'bathhouse' || flooded ? 'shoeWake' : 'ring',
        rect(512, 700, 52, 22), 0xccfaff, flooded ? 0.48 : 0.64, 0, flood ? 1 : 0, 0,
      )
      if (flood) {
        mesh.material.fragmentShader = '#define STORAGE_WAKE\nuniform vec4 floodKick;\n' + mesh.material.fragmentShader
        mesh.material.uniforms.floodKick = { value: new T.Vector4() }
      }
      mesh.material.stencilFuncMask = 3
      mesh.material.stencilRef = 2
      mesh.visible = false
      wakes.push({ mesh, start: -10 })
    }
  let lastContact,
    next = 0
  // Each touchdown supplies a new position. Never replay one after a pause.
  function stepRipples(contact, reduced) {
    if (!contact || contact === lastContact) return
    lastContact = contact
    if (reduced || !wetFloor(name, contact)) return
    const wake = wakes[next]
    wake.mesh.position.set(...world(contact))
    // Lift the centre from the tread to the flood surface.
    if (flood) {
      const depth = flood.depth(contact)
      wake.mesh.position.y += depth
      const yaw = contact.yaw ?? 0
      wake.mesh.material.uniforms.floodKick.value.set(
        Math.sin(yaw), Math.cos(yaw), T.MathUtils.smoothstep(depth, 0, 7), contact.x * 0.13 + contact.y * 0.27,
      )
    }
    wake.start = clock.value
    next = (next + 1) % wakes.length
  }
  if (name === 'passage') {
    // Register last to preserve the drafts and lamps' original phases.
    // Draw the loose notice over the icon light but behind the flames.
    const flames = scene.getObjectByName('Atmosphere \u2022 passageWicks')
    const notice = patch('passageNotice', rect(169, 389, 130, 144), 0xffcb80, 1, 1, 0, 0)
    notice.renderOrder = flames.renderOrder - 0.5
  }
  const skyCue = sweep && tankSky(patch, sky, lamp, scene.getObjectByName('Atmosphere \u2022 islandGlass'))
  const filigree = name === 'cloakroom' ? cloakLamp(patch) : null
  const illuminate = characterLighting(scene, map, dimensions, room.playerScale, {
    lights,
    beams,
    spots,
    projections,
    grain: noiseTexture(),
    sunset,
    scenic,
    gallery: name === 'gallery' ? clock : null,
    archiveLamp: fx.archiveLamp,
    kitchen: hemLight,
    lobby: name === 'lobby',
    playroom: name === 'daycare' ? clock : null,
    radio: !!boothFoot,
    suiteClock: name === 'suite' ? clock : null,
    baggage: name === 'luggage',
    utilityClock: name === 'utility' ? clock : null,
    dialClock: name === 'twelve' ? clock : null,
    landingShadow: fx.landingShadow,
    wellClock: name === 'pendulum' ? clock : null,
    watchBench: name === 'watch',
    ballroom: name === 'ballroom',
    pool,
    surf,
    cafe,
    loft,
    sashPhase,
    gardenClock: name === 'greenhouse' ? clock : null,
    palmClock: name === 'promenade' ? clock : null,
    bath: fx.bathTube ? { clock, tube: fx.bathTube } : null,
    flood,
    cloakClock: filigree ? clock : null,
    stairClock: name === 'stairs' ? clock : null,
    pearClock: name === 'harvest' ? clock : null,
    orchardClock: name === 'pears' ? clock : null,
    trimLamps: !!boothFoot || !!pool || name === 'laundry' || name === 'promenade' || name === 'daycare' || !!flood || name === 'luggage' || name === 'bathhouse' || name === 'stairs' || name === 'gallery' || name === 'pears' || !!island || name === 'cider' || name === 'backdrop' || name === 'colour' || name === 'clocking' || name === 'beach' || name === 'neon' || name === 'transmitter' || name === 'penthouse',
    basicLights: ['winding', 'boiler', 'laundry', 'radio', 'postal', 'library', 'residential', 'tunnel', 'lobby', 'minute', 'twelve', 'pendulum', 'watch', 'locker', 'security', 'beekeeper', 'cider', 'horizon', 'backdrop', 'colour', 'clocking', 'skates', 'blade', 'cocoa', 'rink', 'chapel', 'passage', 'bowling', 'jazz', 'neon', 'studio', 'transmitter', 'penthouse', 'restaurant'].includes(name),
    trimPerActor: !!east || name === 'library' || name === 'platform' || (name === 'rotunda' && beams.length > 1) ||
      ['boiler', 'greenhouse', 'lobby', 'minute', 'twelve', 'pendulum', 'watch', 'locker', 'security', 'beekeeper', 'skates', 'blade', 'gondola', 'winding', 'linen', 'reception', 'cinema', 'library', 'chapel', 'passage', 'bowling', 'jazz', 'studio', 'restaurant'].includes(name),
    flash,
    lantern: signals?.lamp ?? lantern,
  })
  const papers = name === 'hall' || name === 'landing' ? hallPapers(fx, name) : null
  if (name === 'cloakroom') patch('mothGlass', [589, 191, 622, 191, 622, 233, 589, 233], 0xffcd82, 1, 1, 0, 0)
  const breath = name === 'apartment' ? windowClue(patch, optics) : null
  if (name === 'apartment') patch('washstand', rect(579, 284, 54, 31), 0xffe6ad, 1, 1, 0, 0)
  const color = new T.Color()
  return (t, p, player, zoom, reduced, dressed = {}, air, departure = 0, occupancy) => {
    if (fx.traffic) {
      fx.traffic.material.uniforms.param.value = Number(!reduced)
      fx.traffic.renderOrder = reduced ? rainOrder : trafficOrder
    }
    departing?.(reduced ? 0 : departure)
    if (!reduced) clock.value = t
    dress(dressed, reduced, clock.value, p)
    wall?.(dressed.wallRead, t, reduced)
    breath?.(dressed.windowRead, t, reduced)
    fx.dinner?.(dressed.tableRead, t, reduced)
    fx.recital?.(dressed.tvRead, clock.value, reduced, p)
    landing?.(clock.value, p, reduced)
    papers?.(clock.value, p, reduced)
    filigree?.(p, reduced)
    rack?.(!!dressed.scarf, reduced, clock.value)
    if (vent) {
      // Stop drawing when the last plume has risen past the door latch.
      const age = clock.value % 9.4
      vent.visible = !reduced && age < 4.84
      vent.material.uniforms.param.value = age
    }
    if (moth) {
      // Hover beside the upper wick, then dip back towards the books.
      const u = clock.value * 1.18 + .21 * Math.sin(clock.value * 1.39)
      const x = 21 * Math.sin(u) + 5 * Math.sin(3 * u + 1) + 1.4 * Math.sin(9 * u)
      const y = 9 * Math.sin(2 * u + .45) + .32 * x - 7 * Math.cos(u) + 2.4 * Math.cos(6 * u)
      moth.position.set(x, 0, y / sin)
      moth.material.uniforms.param.value = Math.cos(u) * .86 + .37 * Math.cos(3 * u + 1)
    }
    if (rinseTap) {
      // A pair of drops, then a longer wait for the spout to fill.
      const cycle = clock.value % 8.8
      const age = cycle - (cycle < 3.24 ? 1.3 : 4.6)
      rinseTap.visible = !reduced && age > -1.18 && age < 1.42
      rinseTap.material.uniforms.param.value = age
    }
    fx.panorama?.(dressed, clock.value, reduced)
    fx.boilerWorks?.(dressed.steam, clock.value, reduced)
    fx.boilerLamp?.(p.h ?? 0)
    skyCue?.(dressed.sunrise, dressed.fifth, t, reduced)
    island?.(clock.value, !!dressed.islandLamp, reduced)
    if (signals) signals.update(dressed.greenLamp, reduced)
    flash?.update(reduced)
    lantern?.update()
    keys?.()
    torchPass?.()
    tunnel?.(p)
    east?.(clock.value, p, occupancy)
    if (meters) {
      const { param, phase } = meters.material.uniforms
      param.value = reduced ? 0 : deflection(strokes[0])
      phase.value = reduced ? 0 : deflection(strokes[1])
    }
    if (order) {
      const { param, speed } = order.material.uniforms
      param.value = occupancy === 'struck' ? 1 : occupancy === 'kept' ? 2 : occupancy === 'asked' ? 3 : 0
      speed.value = reduced ? 0 : 1
    }
    cafe?.update(clock.value, p)
    plane?.(clock.value)
    loft?.update(clock.value, p)
    if (pool) {
      poolDirection(p, pool.direction.value)
      pool.candle(p, reduced)
      pool.prints(clock.value, player.footfall, reduced)
    }
    tracks?.(clock.value, player.footfall, reduced)
    moveCurtains?.(clock.value)
    candles?.(clock.value, p, reduced)
    pinsetter?.()
    stacks?.(p)
    hire?.()
    oil?.(clock.value)
    brass?.(clock.value)
    if (tableLight) sampleStage(movingLamps, clock.value, 472, 448, tableLight)
    marquee?.(clock.value, p, reduced)
    sunset?.update()
    sortingDoor?.(clock.value)
    scenic?.update(p)
    updateStage(clock.value, player.footfall, reduced, p)
    carriage?.(clock.value, player.footfall, reduced, p)
    fan?.(clock.value)
    updateShore?.()
    updateDoorGlass?.()
    stairFoot?.set(p.x, p.y, p.h ?? 0)
    cornerFoot?.set(p.x, p.y)
    crumble?.(t, player.footfall, reduced)
    boothFoot?.set(p.x, p.y)
    floorContact?.set(p.x, p.y)
    if (updateProjector) {
      updateProjector(p)
      const gain = 0.88 + 0.63 * beacon(clock.value)
      for (const [amount, base] of projectorBeams) amount.value = base * gain
    }
    flood?.update(p)
    if (wet) stepRipples(player.footfall, reduced)
    for (const { mesh, start } of wakes) {
      const age = clock.value - start
      mesh.visible = !reduced && age >= 0 && age < 1
      mesh.material.uniforms.phase.value = age
    }
    updateDust(clock.value, zoom, p, reduced)
    bees?.(clock.value, zoom)
    // Blend all nearby sources in projected space so that the key light
    // changes continuously as the player crosses the room or climbs stairs.
    color.setRGB(0.13, 0.11, 0.11)
    let total = 0.16,
      dx = 0,
      dy = 0
    const head = p.y - 76 * room.playerScale
    // Use the window direction through the full length of a shaft, including
    // regions where the bulb is too far away for a local point light.
    for (const beam of beams) {
      const { x, y, u, v, end, power, color: tone } = beam
      const ds = ((u - p.x) ** 2 + ((v - head) * 0.68) ** 2) / (end + 55) ** 2
      const w = power * 1.58 * Math.exp(-2 * ds)
      total += w
      color.setRGB(color.r + w * tone.r, color.g + w * tone.g, color.b + w * tone.b)
      dx += (0.87 * w * (x - u)) / Math.hypot(u - x, v - y)
      dy += (0.43 * w * (y - v)) / Math.hypot(u - x, v - y)
    }
    // Match the follow-spot on the ice and the slower lamps on the parquet.
    for (const spot of spots) {
      const { ice, cx, cy, width, height, slope, speed, phase, amount, color: tone } = spot
      const beat = clock.value * speed + phase
      const angle = (beat * Math.PI) / 9
      const offset = 0.59 * Math.cos(beat)
      const x = ice ? 396 + 126 * Math.sin(angle) : cx + width * offset
      const y = ice
        ? 282 - 0.18 * (x - 396) + 22 * Math.sin(2 * angle)
        : cy + slope * offset + height * 0.27 * Math.sin(beat * 1.71)
      const u = (x - p.x) / (ice ? 54 : width * 0.36)
      spot.x = x
      spot.y = y
      const v = (y - p.y) / (ice ? 23 : height * 0.49)
      const w = amount * Math.exp(-u * u - v * v)
      total += w
      color.r += tone.r * w
      color.g += tone.g * w
      color.b += tone.b * w
      dx += 0.26 * w * u
      dy -= 0.37 * w
    }
    for (const [i, light] of lights.entries()) {
      const { x, y, size, power, style } = light
      const s = clock.value + i * 2.37
      let strength = 0.87 + 0.064 * Math.sin(0.79 * s) + 0.036 * Math.sin(s * 2.16 + 0.3 * Math.sin(0.81 * s))
      if (typeof style === 'function') strength = style(clock.value)
      if (style === 'fire') strength += 0.29 * Math.sin(7 * s) + 0.23 * Math.sin(12.44 * s)
      if (style === 'neon') strength = 1 + 0.21 * Math.sin(1.25 * s) + 0.076 * Math.sin(4.7 * s)
      // Both the glass and its halo follow the same desk relay, including
      // when animation is reduced or the visitor leaves the microphone.
      if (style === 'broadcast') strength = air === 'live' ? 1.94 : air === 'mark' ? 0.69 : -1.64
      if (style === 'alarm') strength = 0.19 + 1.14 * Math.pow(0.5 + 0.5 * Math.cos(s * 2.8), 3)
      if (style === 'tube')
        strength = 1 - 1.87 * Math.pow(0.5 + 0.5 * Math.sin(s * 0.91), 54) * (0.79 + 0.21 * Math.cos(17 * s))
      if (style === 'passing') {
        const angle = s * 0.55
        const glow = Math.pow(0.5 + 0.5 * Math.sin(angle), 13)
        strength = 1.8 * glow
        sashPhase?.value.set(-Math.cos(angle), glow)
      }
      light.intensity.value = power * strength
      if (light.exposure) light.exposure.visible = strength > 0.0001
      const u = x - p.x,
        v = y - head
      const radius = size * 0.55 + room.playerScale * 95
      const w = Math.exp(-(u * u + v * v) / (radius * radius)) * power * Math.max(0, strength) * (light.transmission ?? 1)
      total += w
      color.r += w * light.color.r
      color.g += w * light.color.g
      color.b += w * light.color.b
      dx += (w * u) / radius
      dy += (w * v) / radius
    }
    // Include both stationary players, the entire throw and the porter
    // with room for arms, hems and turns on the long approach.
    if (name === 'beach') {
      illuminate(clock.value,
        Math.min(374, p.x) - 44, Math.max(481, p.x) + 44,
        Math.min(449, p.y) - 66, Math.max(462, p.y) + 28,
      )
    } else if (pool || name === 'promenade' || flood || name === 'daycare' || name === 'luggage' || marquee || island || name === 'bathhouse' || name === 'stairs' || name === 'gallery' || name === 'pears' || name === 'cider' || name === 'backdrop' || name === 'transmitter' || name === 'penthouse' || name === 'clocking') {
      // Only the porter crosses the long landing. Include his raised
      // arms, the step above and the coat trailing behind on descent.
      illuminate(clock.value, p.x - 46, p.x + 46, p.y - 99, p.y + 36)
    } else illuminate(clock.value)
    // The porter's floor shadow and the secondary scenery lights still
    // use the weighted direction at his position.
    player.illuminate(
      color.multiplyScalar(1 / total),
      clamp(total - 0.16, 0, 1),
      (dx + 0.034) / total,
      dy / total,
    )
  }
}

// Only the two wet stretches transfer water onto the next tiles.
// Repeated frames on one planted foot never recharge the track.
function washTracks(fx, scale) {
  let water = 0,
    last = 0
  const prints = wetPrints(fx, scale, ({ x, y }, t) => {
    const duct = Math.hypot((x - 177) / 24, (y - 376 + 0.36 * (x - 177)) / 9)
    const drain = Math.hypot((x - 574 + 0.28 * (y - 232)) / 14, (y - 232) / 37)
    if (duct < 1 || drain < 1) {
      last = t
      water = 0.81
      return 0
    }
    const damp = water * (1 - T.MathUtils.smoothstep(t - last, 1.5, 4.5))
    water *= 0.72
    return damp > 0.11 ? damp : 0
  }, 0xe8fffb)
  return (t, contact, reduced) => {
    if (reduced) water = 0
    prints(t, contact, reduced)
  }
}

// Sample the same boundary as water refraction, sound and the footstep
// stencil. Feather across the last few units of floor before the dry ledge.
function storageWater(scene, outline, uniforms, clock, scale) {
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const ankles = [new T.Vector3(), new T.Vector3()]
  const knee = new T.Vector3()
  const level = { value: 0 }
  uniforms.ankles = { value: ankles }
  const sillBoots = { value: [new T.Vector3(), new T.Vector3()] }
  function depth(p) {
    if (!wetFloor('storage', p)) return 0
    let d2 = 64
    for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2) {
      const x = p.x - outline[j],
        y = (p.y - outline[j + 1]) / 0.425
      const dx = outline[i] - outline[j],
        dy = (outline[i + 1] - outline[j + 1]) / 0.425
      const t = clamp((x * dx + y * dy) / (dx * dx + dy * dy), 0, 1)
      d2 = Math.min(d2, (x - t * dx) ** 2 + (y - t * dy) ** 2)
    }
    const u = Math.sqrt(d2) / 8
    return 7.18 * u * u * (3 - 2 * u)
  }
  function update(p) {
    const h = depth(p)
    level.value = h
    scene.userData.floodLevel = h
    const landing = Math.abs(p.h - 56) < 1 && Math.abs(p.x - 705) < 76
    for (let i = 0; i < ankles.length; i++) {
      const boot = boots[i],
        at = ankles[i]
      const sill = sillBoots.value[i]
      if (landing && boot) {
        boot.getWorldPosition(knee)
        // As in the sole shadows, soften the contact as each ankle lifts.
        const pressure = clamp(1 - ((knee.y - p.h) / scale - 6) / 11, 0, 1)
        sill.set(knee.x + 512, 700 + knee.z * sin - p.h * cos, pressure)
      } else sill.set(0, 0, 0)
      if (!boot || h < 0.1) {
        at.set(0, 0, 0)
        continue
      }
      // Track the shin where it crosses the surface as the heel rises.
      boot.getWorldPosition(at)
      boot.parent.getWorldPosition(knee)
      const wet = clamp((h - at.y + 2.2) / 3.4, 0, 1) * Math.min(1, h / 3)
      at.lerp(knee, clamp((h - at.y) / Math.max(0.01, knee.y - at.y), 0, 1))
      at.set(at.x + 512, 700 + at.z * 0.425 - h * 0.905, wet)
    }
  }
  return { depth, level, clock, update, sillBoots }
}

// Track the lowest fingertip of each hand. The keyboard is painted,
// so the narrow shadow lies in print space under the actor stencil.
function keyContacts(scene, uniforms) {
  const hands = scene.getObjectByName('Dag Nordin')?.getObjectsByProperty('name', 'Fingers') ?? []
  const strikes = [new T.Vector3(), new T.Vector3()]
  uniforms.strikes = { value: strikes }
  const palms = [new T.Vector3(), new T.Vector3()]
  uniforms.palms = { value: palms }
  if (hands.length !== 2) return
  const tip = new T.Vector3()
  const sample = new T.Vector3()
  return () => {
    for (let i = 0; i < 2; i++) {
      const hand = hands[i]
      const position = hand.geometry.attributes.position
      const point = strikes[i]
      point.z = 0
      hand.updateWorldMatrix(true, false)
      // Project the heel of the hand onto the keyboard. The monitor
      // throws the shadow away from the raised bank of function keys.
      sample.set(0, -2, 0).applyMatrix4(hand.matrixWorld)
      const height = Math.max(0, sample.y - 92.5)
      palms[i].set(512 + sample.x - 0.54 * height, 700 + sample.z * sin - 92.5 * cos + 0.16 * height,
        1 - T.MathUtils.smoothstep(height, 3, 14))
      for (const digit of [2, 3]) {
        const start = hand.userData.tips[digit]
        tip.set(0, 0, 0)
        for (let n = start; n < start + 9; n++) tip.add(sample.fromBufferAttribute(position, n))
        tip.divideScalar(9).applyMatrix4(hand.matrixWorld)
        const x = 512 + tip.x
        const y = 700 + tip.z * sin - tip.y * cos
        const row = y + 0.38 * x
        if (row > 506.5 || row < 497 || x < 302 || x > 332) continue
        const down = 1 - T.MathUtils.smoothstep(tip.y, 92.8, 96.6)
        if (down > point.z) point.set(x, y, down)
      }
    }
  }
}

// Keep the recorded feeds under the spot. Both screen layers use the
// actor stencil, so a hand between the lens and the wall stays opaque.
function inspectionBeam(scene, patch, rect) {
  const searchlight = scene.getObjectByName('Inspection torch')
  if (!searchlight) return null

  const spot = patch('torchPool', rect(512, 700, 94, 78), 0xffbc63, 0)
  const lens = patch('torchPool', rect(512, 700, 28, 24), 0xffdb80, 0)
  const shade = patch('knock', rect(512, 700, 26, 19, 6), 0x0c0b09, 0.85)
  for (const mesh of [spot, lens]) {
    mesh.renderOrder = -2
    Object.assign(mesh.material, {
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcColorFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    })
  }
  return () => {
    const power = searchlight.userData.glow ?? 0
    const lift = searchlight.userData.lift ?? 0
    shade.visible = lift < 0.92
    if (shade.visible) {
      searchlight.parent.localToWorld(shade.position.set(25, 54.52, 39))
      shade.material.uniforms.amount.value = 0.94 * (1 - lift)
    }
    spot.visible = lens.visible = power > 0
    if (!spot.visible) return
    searchlight.localToWorld(spot.position.set(0, 68, 0))
    searchlight.localToWorld(lens.position.set(0, 7, 0))
    spot.material.uniforms.amount.value = 1.02 * power
    lens.material.uniforms.amount.value = 0.86 * power
  }
}
