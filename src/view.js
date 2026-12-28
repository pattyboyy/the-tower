import { reelShelf } from './reel-shelf.js'
import { hangSlate, slateSource } from './hang-slate.js'
import { beachVolley } from './npcs/stage.js'
import { spareMinute } from './npcs/torsten.js'
import { timeClockGlass, poolLiftGlass, landingGlass, shavingGlass, basinGlass, galleryGlass, radioGlass, ballroomGlass, suiteGlass } from './side-gallery.js'
import { doorLight } from './door-light.js'
import { monitors } from './monitors.js'
import { butterflies } from './butterflies.js'
import { drafts } from './drafts.js'
import { resident } from './cats.js'
import { shadowPass } from './receivers.js'
import { residentsIn } from './npcs/residents.js'
import { peopleIn } from './npcs/index.js'
import { prepareRoomPortraits } from './speakers.js'
import * as T from 'three'
import { floorReflections } from './reflections.js'
import { atmosphere } from './atmosphere.js'
import { cos, sin, clamp } from './navigation.js'
import { apartment, corridor, poolRoom, amenities, towerRoom } from './room.js'
import { locations } from './locations.js'
import { porter } from './porter.js'
import { hushed } from './cues.js'
import { conversationFrame, conversationScale, followScale, focusY, overviewScale, twoShotScale } from './framing.js'
import { conductor, windingGear } from './crosswind.js'

const scenes = {
  apartment: ['/loft.png', 0x1b1b1b, apartment],
  hall: ['/hallway.png', 0x151414, corridor],
  pool: ['/pool.png', 0x050a0d, poolRoom],
  locker: ['/locker.png', 0x000000, amenities],
  library: ['/library.png', 0x070402, amenities],
  bowling: ['/bowling.png', 0x040608, amenities],
}

// A small screen-space print, drawn after the security camera has sampled
// the room. Bit zero in the scene stencil belongs to the visible actors.
function destinationMark(renderer, camera) {
  const overlay = new T.Scene()
  const uniforms = {
    centre: { value: new T.Vector2() },
    resolution: { value: new T.Vector2() },
    radius: { value: 16 },
    pulse: { value: 0 },
    running: { value: false },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFuncMask: 1,
    stencilRef: 0,
    stencilFunc: T.EqualStencilFunc,
    vertexShader: `
      uniform vec2 centre,resolution;
      varying vec2 offset;
      void main(){
        offset=position.xy*vec2(42.,-21.);
        vec2 point=(centre+offset)/resolution;
        gl_Position=vec4(point*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
      }
    `,
    fragmentShader: `
      uniform float radius,pulse;
      uniform bool running;
      varying vec2 offset;
      void main(){
        vec2 q=abs(offset);
        float r=length(q*vec2(1.,2.3));
        float aa=max(.55,fwidth(r)*.68);
        float d=abs(r-radius);
        // Leave four small breaks in the brass ring at the compass points.
        float arc=smoothstep(.65,2.15,min(q.x,q.y*2.3));
        float rim=1.-smoothstep(.32,1.08+aa,d);
        float backing=1.-smoothstep(1.26,3.2+aa,d);
        float east=abs(q.x-radius-2.6)+1.76*q.y;
        float north=q.x+1.26*abs(q.y-radius/2.3-1.1);
        float spur=min(east*.73,north);
        float tips=1.-smoothstep(1.58,2.92,spur);
        float bed=1.-smoothstep(2.23,4.09,spur);
        float centre=q.x+1.22*q.y;
        float stone=1.-smoothstep(3.34,4.52,centre);
        float foil=1.-smoothstep(4.44,5.69,centre);
        float bezel=1.-smoothstep(5.65,7.25,centre);
        // An easing ripple starts under the rim and dissipates before the next beat.
        float wave=abs(r-radius*(1.+.78*pulse*(2.-pulse)));
        float echo=(1.-smoothstep(.21,.96+aa,wave))*(1.-pulse)*smoothstep(0.,.11,pulse)*.83;
        vec3 gold=mix(vec3(.99,.68,.30),vec3(1.,.94,.70),smoothstep(-4.,3.,-offset.y));
        vec3 enamel=mix(vec3(.02,.51,.5),vec3(.72,1.,.93),smoothstep(-1.8,1.5,-offset.y));
        float line=max(tips,max(foil,rim*arc));
        float shade=max(bezel,max(.74*backing,.89*bed));
        vec3 color=mix(vec3(.105,.062,.043),gold,max(line,sqrt(echo)));
        color=mix(color,enamel,stone);
        color+=vec3(.39,.25,.12)*(1.-smoothstep(.3,1.75,centre));
        // Two wings mark a run, including a second tap on the same destination.
        if(running){
          float x=q.x-radius-2.8;
          float y=offset.y+.19*x+.012*x*x;
          float upper=max(abs(y+2.48)-1.17+.043*x,max(1.65-x,x-11.85)+.9*(y+2.48));
          float lower=max(abs(y-.18)-1.08+.042*x,max(2.86-x,x-9.43)+.83*(y-.18));
          float tail=max(abs(y-2.68)-.93+.045*x,max(1.45-x,x-6.73)+.71*(y-2.68));
          float wings=min(upper,min(lower,tail));
          float wing=1.-smoothstep(-.28,.63,wings);
          float frame=1.-smoothstep(.05,1.32,wings);
          vec3 brass=mix(vec3(.95,.63,.27),vec3(1.,.97,.79),smoothstep(-.8,2.2,-y));
          color=mix(color,vec3(.035,.115,.115),frame);
          color=mix(color,brass,wing);
          shade=max(shade,frame);
        }
        gl_FragColor=vec4(color,max(shade,max(line,echo)));
      }
    `,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  overlay.add(quad)
  let last, onset
  return (dest, pixel, scale, time, reduced, running) => {
    if (!dest) {
      last = null
      return
    }
    if (last !== dest) onset = time
    last = dest
    uniforms.centre.value.set(...pixel(dest.x, dest.y))
    uniforms.resolution.value.set(innerWidth, innerHeight)
    uniforms.radius.value = clamp(10 + 3.7 * scale, 12, 21)
    uniforms.running.value = running
    uniforms.pulse.value = reduced ? 1 : ((time - onset) / 1.26) % 1
    const clear = renderer.autoClear
    renderer.autoClear = false
    try {
      renderer.render(overlay, camera)
    } finally {
      renderer.autoClear = clear
    }
  }
}

export async function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const camera = new T.OrthographicCamera(-512, 512, 512, -512, 1, 6000)
  camera.rotation.x = -Math.asin(sin)
  const shadow = shadowPass(renderer)
  const reflections = floorReflections(renderer)
  let facts = {}
  async function loadRoom(name) {
    const [file, ink, build] = scenes[name] ?? ['/' + name + '.png', 0x000000, towerRoom]
    const scene = new T.Scene()
    scene.background = new T.Color(ink)
    const source = window.roomArt ? await window.roomArt(file) : file
    const painting = new T.TextureLoader().loadAsync(source)
    const portraits = prepareRoomPortraits(peopleIn(name), facts)
    const map = await painting
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    build(scene, map, name, locations[name])
    if (name === 'chapel') scene.add(hangSlate(await new T.TextureLoader().loadAsync(slateSource())))
    return {
      name,
      scene,
      map,
      portraits,
      butterflies: butterflies(scene, name, locations[name]),
      drafts: drafts(scene, name, locations[name], map),
      resident: resident(scene, name, locations[name]),
      people: [...new Set([...peopleIn(name), ...residentsIn(name)])].map((person) => ({
        person,
        update: person.model(scene, person, locations[name].playerScale),
      })),
      breakfast: name === 'minute' ? spareMinute(scene, locations[name].playerScale) : null,
      tapes: name === 'studio' ? reelShelf(scene) : null,
      volley: name === 'beach' ? beachVolley(scene) : null,
      player: porter(scene, name, locations[name].playerScale, locations[name].navigation),
      mechanism: name === 'gondola' ? conductor(scene) : name === 'winding' ? windingGear(scene) : null,
      playerScale: locations[name].playerScale,
      cast: shadow(scene, locations[name], name),
      glass: name === 'apartment' ? shavingGlass(scene, renderer, map) :
        name === 'ballroom' ? ballroomGlass(scene, renderer, map) :
        name === 'suite' ? suiteGlass(scene, renderer, map) :
        name === 'clocking' ? timeClockGlass(scene, renderer, map) :
        name === 'pool' ? poolLiftGlass(scene, renderer, map) :
        name === 'landing' ? landingGlass(scene, renderer, map) :
        name === 'radio' ? radioGlass(scene, renderer, map) :
        name === 'gallery' ? galleryGlass(scene, renderer, map) :
        name === 'bathhouse' ? basinGlass(scene, renderer, map) : null,
      reflect: reflections(scene, locations[name], name),
      doors: doorLight(scene, locations[name].doors),
      atmosphere: atmosphere(scene, map, name, locations[name]),
      ...locations[name].camera,
    }
  }
  // At 4K–6K a single decoded plate can occupy 75 MB. Keep the active
  // room and at most one pending destination, including interrupted walks.
  let room = await loadRoom('apartment')
  const stamp = destinationMark(renderer, camera)
  const feeds = monitors(canvas)
  feeds.enter(room)
  let pending
  function prepare(name) {
    if (pending?.name !== name) {
      const promise = loadRoom(name).catch((error) => {
        if (pending?.promise === promise) pending = null
        throw error
      })
      pending = { name, promise }
    }
    return pending.promise
  }
  function release(scene) {
    const resources = new Set()
    scene.traverse((obj) => {
      if (obj.geometry) resources.add(obj.geometry)
      for (const mat of [obj.material].flat()) {
        if (!mat) continue
        resources.add(mat)
        if (mat.map) resources.add(mat.map)
      }
    })
    for (const resource of resources) resource.dispose()
    scene.clear()
  }
  let [cx, cy] = room.center
  let zoom = 1
  let overview = false
  let reduced = false
  let dressed = {},
    speaker,
    voiced = -1,
    speechStart = 0,
    studying = false,
    framing = 0,
    glance = { on: 0 }
  function defaultScale() {
    return followScale(room.playerScale, innerWidth, innerHeight)
  }
  function updateZoom() {
    const scale = overview ? overviewScale(room, cx, cy, innerWidth, innerHeight) : zoom * defaultScale()
    setScale(scale)
  }
  function setScale(scale) {
    if (camera.zoom !== scale) {
      camera.zoom = scale
      camera.updateProjectionMatrix()
    }
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight
    renderer.setPixelRatio(Math.min(2.25, Math.max(devicePixelRatio, 1.5)))
    renderer.setSize(w, h, false)
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 })
    camera.updateProjectionMatrix()
    updateZoom()
  }
  window.addEventListener('resize', resize)
  resize()
  function pixel(x, y) {
    return [(x - cx) * camera.zoom + innerWidth / 2, (y - cy) * camera.zoom + innerHeight / 2]
  }
  function coord(x, y) {
    return [(x - innerWidth / 2) / camera.zoom + cx, (y - innerHeight / 2) / camera.zoom + cy]
  }
  function magnify(factor) {
    zoom = clamp((camera.zoom / defaultScale()) * factor, 0.2, 2.5)
    overview = false
    updateZoom()
  }
  function reset() {
    overview = false
    zoom = 1
    updateZoom()
  }
  const speech = { clock: 0, span: 0 }
  // The mobile log grows with each line. Measure only on a layout change
  // so the shot can use the space above short passages without a forced
  // layout on every frame. Keep this breakpoint paired with conversation.css.
  const stacked = matchMedia('(max-width: 580px), (max-width: 760px) and (min-height: 531px)')
  const sidebarWidth = () => Math.min(486, innerWidth * 0.47)
  let logHeight = 0
  const panel = document.getElementById('panel')
  const readout = document.querySelector('.readout')
  const location = readout.querySelector('.location')
  const tools = readout.querySelector('.tools')
  let plateBottom = 0, cornerWidth = 0
  const measure = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === panel) {
        logHeight = panel.classList.contains('conversation') ? (entry.borderBoxSize?.[0]?.blockSize ?? panel.offsetHeight) : 0
      }
    }
    // The phone plate extends 7px beyond its contents. On short screens
    // it divides into two corners, leaving a gap between the controls.
    const rect = readout.getBoundingClientRect()
    plateBottom = rect.height ? rect.bottom + 7 : 0
    cornerWidth = 0
    if (!rect.height && innerWidth <= 530) {
      const left = location.getBoundingClientRect()
      const right = tools.getBoundingClientRect()
      if (left.height && right.height) {
        plateBottom = Math.max(left.bottom, right.bottom) + 7
        cornerWidth = Math.max(left.right, innerWidth - right.left) + 7
      }
    }
  })
  for (const element of [canvas, panel, readout, location, tools]) measure.observe(element)
  const ease = (a, b, t) => ({ x: T.MathUtils.lerp(a.x, b.x, t), y: T.MathUtils.lerp(a.y, b.y, t) })
  function positionCamera(dt, player) {
    // The projected foot position already accounts for stair and floor height.
    // Frame the middle of the body, even at the outermost walkable tiles.
    cx = player.x
    cy = focusY(player.y, room.playerScale)
    if (overview) updateZoom()
    // Keep the existing zoom preference separate from the conversation shot.
    if (speaker) {
      framing = reduced ? 1 : Math.min(1, framing + dt * 2.8)
      const f = T.MathUtils.smoothstep(framing, 0, 1)
      const mobile = stacked.matches
      const w = mobile ? innerWidth : innerWidth - sidebarWidth() - 32
      const space = logHeight ? innerHeight * 0.985 - logHeight : innerHeight * 0.31
      const available = mobile ? clamp(space, innerHeight * 0.25, innerHeight * 0.72) : innerHeight
      const { now, look, sweep, labelAt } = speaker.person
      // Keep stationary speakers above the transcript too. Inspected
      // objects keep their close-up, and moving speakers follow their route.
      const stationaryPair = mobile && speaker.listen && !now && !sweep && !labelAt && speaker.id !== 'dag'
      // Clear the growing transcript promptly, ease back as space opens.
      if (reduced || !speaker.height || speaker.stacked !== mobile) speaker.height = available
      const rate = available < speaker.height ? (stationaryPair ? 24 : 15) : 8
      speaker.height = T.MathUtils.lerp(speaker.height, available, 1 - Math.exp(-dt * rate))
      speaker.stacked = mobile
      const split = cornerWidth > 0
      const top = mobile && speaker.listen && (!split || stationaryPair) ? plateBottom : 0
      const opening = top && split ? w - 2 * cornerWidth : 0
      const bottom = mobile ? speaker.height : innerHeight
      const { height: h, center } = conversationFrame(bottom, top, opening, player, look, room.playerScale)
      // Trim empty floor and ceiling when the plate shares the shot.
      const tight = top && !split && stationaryPair
      // Leave space for the clerk’s cap when the log fills the lower screen.
      const desk = mobile && speaker.id === 'magnus'
      const rise = desk ? 185 : tight ? 144 : mobile ? 160 : 188
      const close = Math.min(w / (mobile ? 156 : 184), h / rise, 3.6) / room.playerScale
      const wide = (at) => Math.min(close, conversationScale(player, at, room.playerScale, w, h, tight ? 15 : 23))
      // Somebody who goes back and forth the whole time is followed from as far
      // off as their round ever takes them, or the shot would pump in and out.
      const far = sweep && {
        x: player.x + Math.max(...sweep.x.map((x) => Math.abs(x - player.x))),
        y: player.y + Math.max(...sweep.y.map((y) => Math.abs(y - player.y))),
      }
      if (far) speaker.far = reduced || !speaker.far ? far : ease(speaker.far, far, Math.min(1, dt * 1.4))
      let at = desk ? { x: look.x, y: look.y - 20 } : speaker.id === 'lilja' && room.breakfast ? { x: 278, y: 310 } : now ?? look
      let scale = far ? wide(speaker.far) : now || stationaryPair ? wide(now ?? at) : close
      // Keep the low monitor in the conversation when the log stacks
      // below Dag. Include the bezel, his raised hand and the porter's feet.
      if (mobile && speaker.id === 'dag') {
        at = { x: 300, y: 458 }
        scale = Math.min(close, w / (player.x - at.x + 100), h / (player.y - at.y + 192))
      }
      if (labelAt && !now) {
        // On phones leave space for the conductor beyond the ticket.
        at = mobile ? { x: labelAt.x + 0.08 * (labelAt.x - player.x), y: labelAt.y } : labelAt
        scale = Math.min(close, twoShotScale(player, labelAt, room.playerScale, w, h))
      }
      // The marker is out in the aisle. Frame the actual head of the table.
      // Keep the gantry, island and cloth together while signing Order 1001.
      if (speaker.id === 'tank') {
        scale = Math.min(w / 382, h / 333)
        at = { x: 872 - player.x, y: 362 + 104 * room.playerScale - player.y }
      }
      if (speaker.id === 'chair') at = room.scene.userData.chairFocus ?? at
      // What he has just done may happen on the other side of the room. The shot
      // goes across to it, and he looks round once it has gone quiet.
      if (glance.at) {
        glance.on = reduced ? +!!glance.held : T.MathUtils.clamp(glance.on + (glance.held ? dt : -dt) * 0.9, 0, 1)
        const g = T.MathUtils.smoothstep(glance.on, 0, 1)
        scale = T.MathUtils.lerp(scale, wide(glance.at), g)
        at = { x: T.MathUtils.lerp(at.x, glance.at.x, g), y: T.MathUtils.lerp(at.y, glance.at.y, g) }
        if (glance.held && !glance.turned && hushed.has(room.name)) {
          glance.turned = true
          room.player.face(player, glance.at)
        }
      }
      setScale(T.MathUtils.lerp(speaker.from, scale, f))
      cx += f * ((at.x - cx) / 2 + (innerWidth - w) / 2 / camera.zoom)
      cy += f * ((at.y - player.y) / 2 + (innerHeight / 2 - center) / camera.zoom)
    }
    camera.position.set(cx - 512, (700 - cy) * cos + 2500 * sin, -(700 - cy) * sin + 2500 * cos)
  }
  function render(t, dt, player, exits, destination, running = false) {
    // A moving label is placed by the actor's update below. Sample it in
    // the same frame, even when switching to the reduced-motion pose.
    const followLabel = speaker?.person.labelAt
    if (!followLabel) positionCamera(dt, player)
    // The warmest greeting in the room is the one Elias answers.
    let hail
    if (voiced >= 0) {
      speech.span = voiced
      speechStart = t
      voiced = -1
    }
    speech.clock = t - speechStart
    speech.beat = speaker?.beat
    speech.dinnerJacket = dressed.coat === 'dinner-jacket'
    speech.committee = dressed.lapel === 'committee-button'
    // Both performers respond on the same frame. A saved visit or a
    // reduced-motion transition starts directly in the resting pose.
    if (room.name === 'lighting') {
      const state = room.scene.userData
      if (!dressed.portraitReleased) state.portraitStart = null
      else if (reduced || state.portraitStart === undefined) state.portraitStart = -Infinity
      else if (state.portraitStart === null) state.portraitStart = t
    }
    if (room.name === 'cinema') {
      const state = room.scene.userData
      if (!dressed.boothKey) state.boothKeyAt = null
      else if (reduced || state.boothKeyAt === undefined) state.boothKeyAt = -Infinity
      else if (state.boothKeyAt === null) state.boothKeyAt = t
      const offer = speaker?.id === 'vera' && speaker.beat === 'hello'
      state.offer = reduced
        ? Number(offer)
        : T.MathUtils.clamp((state.offer ?? 0) + (offer ? dt / 0.76 : -dt / 0.66), 0, 1)
    }
    room.tapes?.(facts?.notices)
    room.scene.userData.chairLight?.(!!dressed.chairKnown, dt, reduced)
    room.volley?.(t, speaker, reduced)
    for (const { person, update } of room.people) {
      const speaking = !!speaker && speaker.id === person.id
      const sign = update(t, dt, player, speaking, facts, reduced, speaking ? speech : null)
      if (sign?.hello > (hail?.hello ?? 0)) hail = sign
    }
    if (followLabel) positionCamera(dt, player)
    room.breakfast?.(dt, player, speaker?.id === 'lilja', facts, reduced, room.player, speaker?.beat)
    room.player.acknowledge(hail)
    if (!reduced) room.windTime = t
    const departure = room.mechanism?.(room.windTime ?? 0, facts, reduced)
    room.butterflies?.(dt, player, reduced)
    room.drafts?.(room.windTime ?? 0, dt, player, reduced)
    room.resident?.update(dt, player, reduced)
    room.atmosphere(t, player, room.player, camera.zoom * renderer.getPixelRatio(), reduced, dressed, facts?.air, departure, facts?.occupancy)
    room.cast(player, room.player.keyLight)
    room.reflect?.(player, t, reduced)
    room.glass?.(player, t)
    room.doors(dt, camera.zoom, reduced, exits)
    const desk = room.name === 'security' && speaker?.id === 'dag' && speaker.beat === 'hello'
    if (room.name === 'security' && !desk) feeds.showPorter(false)
    // Only draw the exposed part of these wide shots. At the near end
    // of the walk the entire ticket counter can be behind the sidebar.
    // Match the viewport in device pixels and allow for the panel edge.
    if (followLabel && !stacked.matches && panel.classList.contains('conversation')) {
      const ratio = renderer.getPixelRatio()
      const width = Math.ceil((innerWidth - sidebarWidth() + 2) * ratio)
      camera.setViewOffset(canvas.width, canvas.height, 0, 0, width, canvas.height)
      renderer.setViewport(0, 0, width / ratio, canvas.height / ratio)
      try {
        renderer.render(room.scene, camera)
      } finally {
        camera.clearViewOffset()
        renderer.setViewport(0, 0, innerWidth, innerHeight)
      }
    } else renderer.render(room.scene, camera)
    if (desk) {
      const [x, y] = pixel(player.x, player.y)
      const ratio = renderer.getPixelRatio()
      feeds.showPorter(true, x * ratio, y * ratio, camera.zoom * room.playerScale * ratio)
    } else if (!speaker) feeds.sample(t, reduced)
    stamp(destination, pixel, camera.zoom * room.playerScale, t, reduced, running)
  }
  return {
    get overview() {
      return overview && !speaker
    },
    get cat() {
      return reduced ? null : room.resident
    },
    catAt(x, y) {
      return this.cat?.contains(x, y) ? this.cat : null
    },
    get player() {
      return room.player
    },
    prepare,
    get portraits() {
      return room.portraits
    },
    setFacts(next) {
      facts = next
      room.player.setFacts(facts)
    },
    // What he has moved or taken down, for the painting to show.
    dress(next) {
      dressed = next
      room.player.footwear(dressed.feet)
      room.player.coat(dressed.coat)
      room.player.lapel(dressed.lapel)
      room.player.wrist(dressed.wrist)
      room.player.headwear(dressed.head)
    },
    study(value) {
      studying = value
      room.player.study(value)
    },
    // A spoken line lasting `seconds` starts on the next frame.
    voice(seconds) {
      voiced = seconds
    },
    // A thing in the room is framed the same way, but nobody is listening to it.
    speak(person, listen = true) {
      if (person?.id === speaker?.id) return
      voiced = 0
      speaker = person && { id: person.id, person, from: camera.zoom, listen }
      glance = { on: 0 }
      room.player.attend(!!speaker && listen)
      framing = 0
      if (!speaker) updateZoom()
    },
    // While he stands talking, or at a thing, look across at somebody else.
    watch(id, beat) {
      if (speaker) speaker.beat = beat
      // On four there are two places she might be standing.
      const other = id && room.people.find(({ person }) => person.id === id && !person.away?.(facts))?.person
      if (other) glance = { ...glance, at: other.now ?? other.look, held: true }
      else glance.held = false
    },
    reduceMotion(value) {
      reduced = value
      room.player.reduceMotion(value)
    },
    async enter(name) {
      const next = await prepare(name)
      pending = null
      release(room.scene)
      room = next
      feeds.enter(room)
      room.player.setFacts(facts)
      room.player.footwear(dressed.feet)
      room.player.coat(dressed.coat)
      room.player.lapel(dressed.lapel)
      room.player.wrist(dressed.wrist)
      room.player.headwear(dressed.head)
      room.player.reduceMotion(reduced)
      room.player.attend(!!speaker?.listen)
      room.player.study(studying)
      // The overview fits one specific painting. Keep the last manual zoom.
      overview = false
      updateZoom()
    },
    pixel,
    coord,
    magnify,
    render,
    reset,
    fullRoom() {
      overview = true
      updateZoom()
    },
  }
}
