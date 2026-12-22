import * as T from 'three'
import { point, sin, clamp } from './navigation.js'
import { hallway } from './hallway.js'
import { reading } from './amenities.js'
import { rustle } from './sound.js'

// Centres of small pockets of loose material. Z distances (and velocities)
// are measured in the plane of the floor, before foreshortening.
const piles = {
  hall: [
    [398, 440],
    [639, 316],
    [772, 261],
  ],
  library: [
    [439, 745],
    [555, 716],
    [330, 831],
  ],
  archive: [
    [252, 425],
    [371, 466],
    [432, 408],
  ],
  postal: [
    [187, 164],
    [360, 218],
    [573, 313],
  ],
  sorting: [
    [331, 381],
    [432, 359],
    [512, 310],
  ],
  passage: [
    [326, 462],
    [460, 409],
    [572, 318],
  ],
  residential: [
    [167, 349],
    [341, 290],
    [514, 226],
  ],
  landing: [
    [366, 316],
    [562, 404],
  ],
  utility: [
    [252, 369],
    [489, 300],
  ],
  tunnel: [
    [265, 331],
    [576, 226],
  ],
  clocking: [
    [281, 320],
    [551, 214],
  ],
  backdrop: [
    [292, 465],
    [464, 401],
  ],
  collector: [
    [252, 454],
    [313, 552],
  ],
  cloakroom: [
    [238, 401],
    [546, 405],
  ],
  lighting: [
    [266, 332],
    [510, 398],
  ],
  claims: [
    [292, 232],
    [522, 321],
  ],
  daycare: [
    [308, 483],
    [540, 521],
  ],
  watch: [
    [340, 333],
    [508, 382],
  ],
  pears: [
    [176, 265],
    [329, 330],
    [487, 394],
    [626, 439],
  ],
  harvest: [
    [307, 326],
    [500, 258],
    [630, 212],
  ],
  beekeeper: [
    [233, 368],
    [374, 410],
  ],
  greenhouse: [
    [251, 600],
    [391, 602],
    [461, 528],
  ],
  barrels: [
    [228, 345],
    [433, 281],
  ],
  chapel: [
    [325, 578],
    [467, 510],
  ],
  lobby: [
    [216, 596],
    [383, 525],
  ],
  beach: [
    [327, 482],
    [581, 453],
  ],
}
const foliage = new Set([
  'harvest',
  'pears',
  'beekeeper',
  'greenhouse',
  'barrels',
  'chapel',
  'lobby',
  'beach',
])
const palettes = {
  blossom: [0xfff4dc, 0xffddce, 0xfff7e2, 0xefd6b8],
  leaf: [0xa96324, 0xc99a41, 0x9d4625, 0x8d722e],
  green: [0x617339, 0x959442, 0x666432, 0x969443],
  paper: [0xcbb287, 0xb79975, 0x958778, 0xcdc4a8],
  crayon: [0xad4140, 0xe8ae37, 0x408c87, 0x567190],
}
function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function floorDrafts(name, room, onStep = rustle) {
  if (!piles[name]) return
  const scale = room.playerScale
  const leaf = foliage.has(name)
  const palette =
    palettes[name === 'daycare' ? 'crayon' : !leaf ? 'paper' : name === 'greenhouse' ? 'green' : 'leaf']
  const rand = randomStream(name.charCodeAt(0) * 16807 + name.length)
  const floor =
    name === 'hall' ? hallway : name === 'library' ? reading : room.navigation.floors.find((f) => f.h === 0)
  const debris = []
  const allowed = (x, z) => floor.walkable(point(x, z * sin))
  for (const [cx, cy] of piles[name]) {
    // Spent flowers on the way in, autumn leaves past the fruiting trees.
    // Keep the random sequence and the original kick and rustle timing.
    const blossom = name === 'pears' && cx < 400
    for (let i = 0; i < (leaf ? 11 : 4); i++) {
      const x = cx + (rand() - 0.5) * 61 * scale,
        z = cy / sin + (rand() - 0.5) * 68 * scale
      if (!allowed(x, z)) continue
      const size = (leaf ? 4.25 : 6.2) * (0.68 + 0.64 * rand()) * scale
      debris.push({
        x,
        z,
        h: 0,
        vx: 0,
        vz: 0,
        vy: 0,
        angle: rand() * 6.28,
        spin: 0,
        size,
        phase: rand() * 6.28,
        blossom,
        color: new T.Color((blossom ? palettes.blossom : palette)[Math.floor(rand() * 4)]),
        cooldown: 0,
      })
    }
  }
  let last,
    draft = 2 + rand() * 4,
    index = 0,
    soundDelay = 0
  function advance(dt, p) {
    if (dt <= 0) return
    const speed =
      last && last.h === 0 && p.h === 0 ? Math.hypot(p.x - last.x, (p.y - last.y) / sin) / dt / scale : 0
    draft -= dt
    soundDelay -= dt
    const gust = draft < 0 ? piles[name][index++ % piles[name].length] : null
    if (gust) draft = 5.7 + rand() * 5
    for (const d of debris) {
      d.cooldown -= dt
      const dx = d.x - p.x,
        dz = d.z - p.y / sin,
        dist = Math.hypot(dx, dz) / scale
      const kick = speed > 8 && dist < 26 && d.cooldown <= 0
      const wind = gust && Math.hypot(d.x - gust[0], d.z - gust[1] / sin) < 49 * scale && rand() > 0.34
      if (kick || wind) {
        const impulse = scale * (kick ? clamp(speed * 0.75, 54, 131) : 18 + 29 * rand())
        const angle = kick ? Math.atan2(dz, dx) : 0.23 * Math.sin(index) + (index % 2 ? 0 : Math.PI)
        d.vx += impulse * Math.cos(angle)
        d.vz += impulse * Math.sin(angle)
        d.vy = impulse * (leaf ? 0.64 : 0.47) * (0.78 + 0.52 * rand())
        d.spin = (rand() - 0.5) * (leaf ? 17 : 9)
        d.cooldown = 0.69
        if (kick && soundDelay <= 0) {
          onStep(leaf)
          soundDelay = 0.45
        }
      }
      d.vy -= dt * 224 * scale
      d.h += d.vy * dt
      if (d.h < 0) {
        d.h = 0
        d.vy = d.vy < -27 * scale ? -0.21 * d.vy : 0
      }
      const drag = Math.exp(-dt * (d.h > 0 ? 2.32 : 10.4))
      d.vx *= drag
      d.vz *= drag
      d.spin *= drag
      const x = d.x + dt * d.vx,
        z = d.z + dt * d.vz
      if (allowed(x, z)) {
        d.x = x
        d.z = z
      } else {
        d.vx *= -0.36
        d.vz *= -0.36
      }
      d.angle += dt * d.spin
    }
    last = { ...p }
  }
  return { debris, advance, leaf, allowed }
}

// A single batch for the folded pieces and their contact shadows. Sample the
// painting under each piece so paper darkens as it slides out of a sunbeam.
export function drafts(scene, name, room, plate) {
  const field = floorDrafts(name, room)
  if (!field) return
  const { leaf, debris } = field
  const geo = new T.BufferGeometry(),
    indices = [],
    colors = [],
    uv = []
  const xyz = new T.BufferAttribute(new Float32Array(debris.length * 2 * 15 * 3), 3).setUsage(T.DynamicDrawUsage)
  const dim = name === 'hall' ? [972, 648] : name === 'library' ? [1024, 1024] : [800, room.height]
  for (const shadow of [true, false])
    for (const d of debris) {
      const first = uv.length / 2
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) {
          uv.push(i * 0.25, j * 0.5)
          const n = first + i * 3 + j
          if (i && j) indices.push(n - 4, n - 3, n, n - 4, n, n - 1)
          // Distinguish translucent petals and their fainter shadows.
          colors.push(...d.color.toArray(), d.blossom ? (shadow ? -1 : 2) : shadow ? 0 : 1)
        }
    }
  const air = new T.BufferAttribute(new Float32Array(xyz.count * 2), 2).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('loft', air)
  geo.setAttribute('position', xyz)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('pigment', new T.Float32BufferAttribute(colors, 4))
  geo.setIndex(indices)
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    depthTest: true,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFunc: T.EqualStencilFunc,
    stencilRef: 4,
    stencilFuncMask: 5,
    uniforms: {
      plate: { value: plate },
      dimensions: { value: new T.Vector2(...dim) },
      leaf: { value: leaf },
    },
    vertexShader: `
      uniform vec2 dimensions;
      uniform sampler2D plate;
      attribute vec4 pigment;
      attribute vec2 loft;
      varying vec2 st;
      varying vec4 col;
      varying vec2 air;
      varying float pattern;
      void main(){
        vec2 pt=vec2(position.x+512.,position.z*.425+700.);
        vec3 source=textureLod(plate,vec2(pt.x,dimensions.y-pt.y)/dimensions,4.).rgb;
        vec3 bounce=.232+1.57*sqrt(source);
        bounce=mix(bounce,vec3(.81,.74,.61),.20+.18*loft.x);
        if(pigment.w>1.5)bounce=mix(bounce,vec3(.99,.95,.88),.76);
        st=uv;
        air=loft;
        pattern=step(.39,pigment.g);
        col=vec4(sqrt(pigment.rgb)*bounce,pigment.w);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform bool leaf;
      varying vec2 st;
      varying vec4 col;
      varying vec2 air;
      varying float pattern;
      void main(){
        float side=abs(2.*st.y-1.);
        float end=abs(2.*st.x-1.);
        float lift=air.x;
        if(col.a<.5){
          // Edge softness increases with distance from the receiver.
          float rim=1.-smoothstep(1.-(.13+.63*lift),1.,max(side,end));
          float shade=(col.a<0.?.28:.58)*mix(.9,.26,lift);
          gl_FragColor=vec4(.029,.021,.018,shade*mix(.34,1.,rim));
          return;
        }
        float rib=1.-smoothstep(.008,.19,side);
        float catchLight=air.y;
        vec3 dye=col.rgb;
        if(leaf){
          float vein=abs(fract(4.*st.x-.5*side)-.5);
          float veins=(1.-smoothstep(.01,.16,vein))*(1.-end);
          float fold=.8+.29*st.y+.25*rib+.12*veins+.23*side*side;
          if(col.a>1.5) fold=.83+.15*side+.19*st.x;
          dye=dye*fold+vec3(.10,.054,.012)*rib;
        }else{
          // Broken ink rules, a faded margin and a turned-up edge.
          float pin=abs(st.x-.22);
          float detail=1.-smoothstep(.05,.16,fwidth(st.x));
          float rule=abs(fract((5.+2.*pattern)*st.x+.32)-.5);
          float ink=(1.-smoothstep(.055,.2,rule))*smoothstep(.22,.36,st.x)*(1.-smoothstep(.8,.85,st.x));
          ink*=1.-smoothstep(.46+.2*sin(34.*st.x),.76,side);
          float edge=smoothstep(.83,1.,max(end,side));
          ink=mix(.09,ink,detail);
          dye*=.94+.15*st.y-.37*ink-.17*rib+.16*edge;
          dye=mix(dye,dye*vec3(.82,.37,.24),.74*detail*pattern*(1.-smoothstep(.01,.054,pin))*(1.-smoothstep(.62,.87,side)));
        }
        gl_FragColor=vec4(dye*catchLight,.97);
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.name = leaf ? 'Fallen leaves' : 'Loose slips'
  mesh.renderOrder = -0.5
  mesh.frustumCulled = false
  scene.add(mesh)
  return (t, dt, p, reduced) => {
    if (!reduced) field.advance(dt, p)
    let n = 0
    const half = debris.length * 15
    for (const d of debris) {
      const c = Math.cos(d.angle),
        s = Math.sin(d.angle)
      const size = d.size * (d.blossom ? 0.52 : leaf ? 1.18 : 1.08)
      const lift = Math.min(1, d.h / size)
      const flutter = Math.sin(t * 13 + d.phase)
      const tilt = lift * flutter * (leaf ? 1.22 : 0.96)
      const lean = Math.cos(tilt),
        rise = Math.sin(tilt)
      const twist = lift * Math.cos(t * 9 + d.phase)
      const grain = Math.sin(d.phase)
      const bend = (leaf ? 0.17 : 0.078) + 0.064 * grain + (leaf ? 0.17 : 0.12) * lift
      // Compute each point once. Project the curved edge onto the floor
      // for the first half of the batch, then draw the paper above it.
      for (let i = 0; i < 5; i++) {
        const u = i / 2 - 1
        const width = d.blossom
          ? (0.68 - 0.23 * u) * (1 - 0.85 * u * u)
          : leaf
            ? (0.55 - 0.12 * u) * (1 - 0.97 * u * u)
            : 0.65
        const fold = u * u * bend
        const roll = 0.26 * twist + u * (0.28 * twist + 0.075 * grain)
        const pitch = tilt + 2 * u * bend
        const span = size * width * Math.cos(roll)
        const shine = 1 + 0.29 * Math.sin(pitch) * c + 0.2 * s * roll + 0.15 * lift
        for (let j = 0; j < 3; j++) {
          const v = j - 1
          const cup = d.blossom ? 0.28 * v * v * (1 - u) : v * v * (leaf ? 0.22 : 0.087)
          const curl = fold + cup + v * width * roll
          const x = size * (u * lean - curl * rise)
          const z = v * span
          const height = Math.max(0.34, d.h + size * (u * rise + curl * lean) + 0.44)
          const px = d.x - 512 + x * c - z * s
          const pz = d.z - 700 / sin + x * s + z * c
          const gap = Math.min(1, height / (1.5 * size))
          xyz.setXYZ(n, px + 0.41 * height + 0.21, 0.27, pz + 0.27 * height + 0.23)
          xyz.setXYZ(n + half, px, height, pz)
          air.setXY(n, gap, shine)
          air.setXY(n + half, gap, shine)
          n++
        }
      }
    }
    air.needsUpdate = true
    xyz.needsUpdate = true
  }
}
