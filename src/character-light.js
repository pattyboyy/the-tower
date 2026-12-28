import { ballroomCoat } from './ballroom-light.js'
import { bayProjection, bayCoat } from './suite-light.js'
import { dialCloud, dialFloor } from './dial-light.js'
import { silhouette as passerSilhouette } from './night-shaders.js'
import { galleryIron } from './gallery-runner.js'
import { gardenCoat, gardenLight } from './glasshouse.js'
import { lacePattern } from './cloakroom.js'
import { beachLight } from './shore.js'
import { stairWeather } from './stair-rain.js'
import { cornerProjection, cornerCoat } from './corner-light.js'
import { boothLight } from './carrier.js'
import { galleryWindow, galleryCoat } from './scenic-loft.js'
import { westLight, westCoat } from './sunset.js'
import { loftProjection, loftCoat } from './organ-light.js'
import { cafeProjection, cafeCoat } from './glissade.js'
import { palmCoat, palmLight } from './promenade.js'
import { poolWaves } from './pool-light.js'
import { pearWindow, pearCoat } from './espalier.js'
import { hiveWindow, orchardMask } from './pear-gallery.js'
import { Vector3 } from 'three'
import { lightPatterns, breakfastProjection } from './weather-shaders.js'
import { sin, cos } from './navigation.js'

// Three vec4s per source: footprint, linear radiance + kind, shape parameters.
// One shared array per room, updated in place after the scenery's cue tracks.
// Keep a common shader size so visiting a room doesn't compile new variants.
const capacity = 24
export function characterLighting(
  scene,
  map,
  dimensions,
  scale,
  { lights, beams, spots, projections, grain, sunset, suiteClock, scenic, gallery, archiveLamp, kitchen, lobby, playroom, radio, baggage, utilityClock, dialClock, landingShadow, wellClock, watchBench, ballroom, bath, pool, surf, sashPhase, gardenClock, palmClock, cafe, loft, flood, stairClock, cloakClock, pearClock, orchardClock, trimLamps = false, trimPerActor = false, basicLights, flash, lantern },
) {
  const count = lights.length + beams.length + spots.length + projections.length
  const slots = Math.max(capacity, count + Number(!!flash) + Number(!!lantern))
  trimLamps ||= !!flash
  const data = new Float32Array(slots * 12)
  const uniforms = {
    roomPrint: { value: map },
    grain: { value: grain },
    printSize: { value: dimensions },
    roomScale: { value: scale },
    sourceCount: { value: count },
    sources: { value: trimLamps ? new Float32Array(data.length) : data },
  }
  let k = 0
  function add(x, y, w, h, c, gain, type, a = 0, b = 0, d = 0, e = 0) {
    data.set([x, y, w, h, c.r * gain, c.g * gain, c.b * gain, type, a, b, d, e], k)
    k += 12
  }
  for (const l of lights) {
    const radius = l.size * 0.54 + scale * 38
    add(l.x, l.y, radius, radius, l.color, 1, 0)
  }
  function addBeam(b) {
    const dx = b.u - b.x,
      dy = b.v - b.y,
      length = Math.hypot(dx, dy)
    add(b.x, b.y, dx, dy, b.color, b.power, 1, b.start * 0.5, b.end * 0.5, 1 / length)
  }
  for (const b of beams) addBeam(b)
  for (const s of spots)
    add(
      s.cx,
      s.cy,
      s.ice ? 54 : s.width * 0.34,
      s.ice ? 23 : s.height * 0.45,
      s.color,
      s.amount,
      2,
      s.ice ? 0 : s.slope / s.width,
      s.ice ? 1 : 0,
    )
  for (const p of projections)
    add(
      p.cx,
      p.cy,
      p.width,
      p.height,
      p.color,
      p.amount,
      { blinds: 3, headlights: 4, stained: 5, lancets: 8 }[p.kind],
      p.slope / p.width,
      p.kind === 'lancets' ? p.elevation : p.phase,
    )

  // Materials are shared between all parts of an individual figure. Room
  // ownership stays local even while the next room is being preloaded.
  const bound = new Set()
  const poses = []
  const localLights = []
  const stageMarks = []
  // Specialise only when every projected source fits the same family.
  // Retain the full shader if another cue is added to the room.
  const compact = basicLights && !flash && !lantern
  const dance = compact && !projections.length && spots.length && spots.every((s) => !s.ice)
  const glass = compact && !spots.length && projections.every((p) => p.kind === 'lancets')
  const ice = compact && !projections.length && spots.length && spots.every((s) => s.ice)
  // A portrait take uses only the studio lamps, a shaft and the camera.
  // Keep the full shader if another family of effects joins the set.
  const studio = flash && !lantern && !spots.length && !projections.length
  trimPerActor ||= !!studio
  if (pearClock) uniforms.pearTime = pearClock
  const orchard = orchardClock && !flash && !lantern && !spots.length && !projections.length
  if (orchard) uniforms.orchardTime = orchardClock
  const archive = archiveLamp && !projections.length && !spots.length && !flash && !lantern
  if (archive) {
    uniforms.archiveLamp = archiveLamp
    // Follow the file through every turn. The tray and its dividers are
    // rigid together, so the same soft blocker covers the full stack.
    const tray = scene.getObjectByName('Index tray')
    const inverse = scene.matrixWorld.clone()
    uniforms.traySpace = { value: inverse }
    poses.push(() => {
      if (!tray?.visible || !tray.parent?.visible) {
        // A collapsed transform leaves every sample inside the unshadowed core.
        inverse.makeScale(0, 0, 0)
        return
      }
      tray.updateWorldMatrix(true, false)
      inverse.copy(tray.matrixWorld).invert()
    })
  }
  const windowLight = gallery && !projections.length && !spots.length && !flash && !lantern
  const stairLight = stairClock && !projections.length && !spots.length && !flash && !lantern
  if (cloakClock) uniforms.cloakTime = cloakClock
  if (stairLight) uniforms.stairTime = stairClock
  if (loft || cafe) uniforms.iceSweep = (loft ?? cafe).sweep
  if (sashPhase) uniforms.sashPhase = sashPhase
  if (gardenClock) uniforms.gardenTime = gardenClock
  if (palmClock) uniforms.palmTime = palmClock
  if (surf) {
    uniforms.surfTime = surf.time
    uniforms.surfSpeed = surf.speed
    uniforms.surfPhase = surf.phase
  }
  if (pool) {
    uniforms.poolTime = pool.clock
    uniforms.waterRay = pool.direction
  }
  const basins = bath && !projections.length && !spots.length && !flash && !lantern
  if (basins) {
    uniforms.bathTime = bath.clock
    uniforms.tubeLight = bath.tube
  }
  const blinds = compact && !spots.length && projections.every((p) => p.kind === 'blinds')
  const bench = watchBench && blinds
  const well = wellClock && blinds
  if (landingShadow) {
    uniforms.landingTime = landingShadow.time
    uniforms.landingPhase = landingShadow.phase
    uniforms.landingSpeed = landingShadow.speed
    uniforms.paneRatio = landingShadow.param
  }
  if (well) uniforms.wellTime = wellClock
  const dial = dialClock && blinds
  if (dial) uniforms.dialTime = dialClock
  const kitchenLight = kitchen && compact && !spots.length && !projections.length
  if (kitchenLight) uniforms.ginghamEdge = kitchen
  if (flood) {
    uniforms.floodTime = flood.clock
    uniforms.floodLevel = flood.level
  }
  const handLamp = lantern?.signal && !beams.length && !spots.length && !projections.length && !flash
  if (utilityClock) uniforms.utilityTime = utilityClock
  if (playroom) uniforms.playroomTime = playroom
  const west = sunset && !spots.length && !projections.length && !flash && !lantern
  if (windowLight) uniforms.gateTime = gallery
  if (suiteClock) uniforms.bayTime = suiteClock
  if (scenic) uniforms.gallerySunTime = scenic.clock
  if (west) uniforms.westTime = sunset.clock
  const variant = landingShadow ? 'LANDING_LIGHTS' : archive ? 'ARCHIVE_LIGHTS' : cloakClock ? 'CLOAK_LIGHTS' : sashPhase ? 'CORNER_LIGHTS' : suiteClock ? 'SUITE_LIGHTS' : scenic ? 'SCENIC_LIGHTS' : west ? 'WEST_LIGHTS' : loft ? 'LOFT_LIGHTS' : cafe ? 'CAFE_LIGHTS' : gardenClock ? 'GARDEN_LIGHTS' : palmClock ? 'PALM_LIGHTS' : surf ? 'BEACH_LIGHTS' : pool ? 'POOL_LIGHTS' : pearClock ? 'PEAR_LIGHTS' : playroom ? 'NURSERY_LIGHTS' : handLamp ? 'SIGNAL_LIGHTS' : radio && blinds ? 'RADIO_LIGHTS' : utilityClock ? 'UTILITY_LIGHTS' : baggage ? 'BAGGAGE_LIGHTS' : flood ? 'FLOOD_LIGHTS' : lobby && blinds ? 'LOBBY_LIGHTS' : kitchenLight ? 'KITCHEN_LIGHTS' : dial ? 'DIAL_LIGHTS' : well ? 'WELL_LIGHTS' : bench ? 'WORKBENCH_LIGHTS' : basins ? 'BATH_LIGHTS' : stairLight ? 'STAIR_LIGHTS' : windowLight ? 'GALLERY_LIGHTS' : orchard ? 'ORCHARD_LIGHTS' : studio ? 'STUDIO_LIGHTS' : ice ? 'ICE_LIGHTS' : dance ? 'DANCE_LIGHTS' : glass ? 'BASIC_LIGHTS' : ''
  for (const root of scene.children) {
    const headCenter = new Vector3(),
      chestCenter = new Vector3()
    const perActor = {
      ...uniforms,
      actorAnchor: { value: root.position },
      headCenter: { value: headCenter },
      chestCenter: { value: chestCenter },
    }
    root.traverse((part) => {
      if (part.userData.castsOnClothes) {
        if (flash) stageMarks.push(root.position)
        poses.push(() => {
          // The neck and chest joints follow both seated and walking rigs.
          // These two soft occluders move with the figure, even during a bow.
          part.localToWorld(headCenter.set(0, 7, 0))
          chestCenter.set(0, 21, 0).applyMatrix4(part.parent.matrixWorld)
        })
      }
      const { material } = part
      if (!material?.userData?.actorFinish || bound.has(material)) return
      bound.add(material)
      if (trimPerActor && perActor.sources === uniforms.sources) {
        perActor.sources = { value: new Float32Array(data.length) }
        perActor.sourceCount = { value: 0 }
        localLights.push(perActor)
      }
      const thresholds = ballroom && material.userData.actorFinish === 'porter'
      bind(material, slots, perActor, thresholds ? 'BALLROOM_LIGHTS' : variant)
    })
  }
  return (time, west, east, north, south) => {
    for (const update of poses) update()
    k = 0
    for (const l of lights) {
      const power = Math.max(0, l.intensity.value) * (l.transmission ?? 1)
      data[k + 4] = l.color.r * power
      data[k + 5] = l.color.g * power
      data[k + 6] = l.color.b * power
      k += 12
    }
    for (const b of beams) {
      if (b.rotating || b.modulated) {
        addBeam(b)
        continue
      }
      data[k + 11] = b.moving ? 0.44 * b.end * Math.sin((time * b.speed + b.phase) * 0.64) : 0
      k += 12
    }
    for (const s of spots) {
      data[k] = s.x
      data[k + 1] = s.y
      k += 12
    }
    for (const p of projections) {
      data[k + 10] = time * p.speed + (p.kind === 'headlights' ? 0 : p.phase)
      k += 12
    }
    if (flash) {
      // Only visit the extra slot while the shutter is open.
      if (flash.power > 0) {
        const { position: p, axis: d, range, color, power } = flash
        add(p.x, p.y, p.z, range, color, 0.77 * power, 6, d.x, d.y, d.z)
      }
    }
    if (lantern) {
      const { position: p, range, color, power } = lantern
      add(p.x, p.y, p.z, range, color, power, 7)
      uniforms.sourceCount.value = k / 12
    }
    for (const actor of localLights) {
      actor.sourceCount.value = nearbySources(data, k, actor.sources.value, actor.actorAnchor.value, scale)
    }
    if (trimLamps && !studio) {
      // Past 2.76 radii a lamp is below the fragment shader's .0001
      // cutoff. Compact the shared array once, before drawing any actors.
      const active = uniforms.sources.value
      let length = 0
      for (let i = 0; i < k; i += 12) {
        if (i < lights.length * 12) {
          const radius = 2.76 * data[i + 2]
          if (flash) {
            // The stage has three moving figures and no detached props.
            // Leave room for the feather, the camera and the longest reach.
            let reaches = false
            for (const mark of stageMarks) {
              const dx = data[i] - (mark.x + 512)
              const dy = data[i + 1] - (700 + mark.z * sin - mark.y * cos)
              const u = Math.max(0, Math.abs(dx) - 68 * scale)
              const v = Math.max(0, -dy - 142 * scale, dy - 41 * scale)
              if (u * u + v * v <= radius * radius) {
                reaches = true
                break
              }
            }
            if (!reaches) continue
          } else {
            if (data[i] + radius < west || data[i] - radius > east) continue
            if (data[i + 1] + radius < north || data[i + 1] - radius > south) continue
          }
        } else if (data[i + 7] === 1 && west !== undefined && (windowLight || beams[i / 12 - lights.length]?.modulated)) {
          // Use the supplied bounds even on the first frame, before
          // the porter has been placed at the gallery entrance.
          const dx = (west + east) / 2 - data[i]
          const dy = (north + south) / 2 - data[i + 1]
          if (!beamReaches(data, i, dx, dy, (east - west) / 2, (south - north) / 2)) continue
        }
        for (let j = 0; j < 12; j++) active[length++] = data[i + j]
      }
      uniforms.sourceCount.value = length / 12
    }
  }
}

// Project the bounds along and across the beam, including the soft
// edges and the full excursion of a moving shaft.
function beamReaches(data, i, dx, dy, halfW, halfH) {
  const inv = data[i + 10], a = data[i + 2] * inv, b = data[i + 3] * inv
  const h = dx * a + dy * b, reach = halfW * Math.abs(a) + halfH * Math.abs(b)
  if ((h + reach) * inv < -0.06 || (h - reach) * inv > 1.27) return false
  const radius = 1.16 * (Math.max(data[i + 8], data[i + 9]) + 2) + Math.abs(data[i + 11])
  return Math.abs(dx * b - dy * a) <= radius + halfW * Math.abs(b) + halfH * Math.abs(a)
}

// A figure can only occupy a small part of the lit concourse. Test a
// conservative rectangle in painting coordinates, including raised arms,
// the case and the porter's feet. Keep the shader's original light order.
function nearbySources(data, size, active, anchor, scale) {
  const x = anchor.x + 512
  const y = 700 + anchor.z * sin - anchor.y * cos - 46 * scale
  const halfW = 75 * scale, halfH = 104 * scale
  let n = 0
  for (let i = 0; i < size; i += 12) {
    const dx = x - data[i], dy = y - data[i + 1]
    const kind = data[i + 7]
    if (kind === 0) {
      const u = Math.max(0, Math.abs(dx) - halfW), v = Math.max(0, Math.abs(dy) - halfH)
      if (u * u + v * v > (2.76 * data[i + 2]) ** 2) continue
    } else if (kind === 7) {
      // A hand lamp has a world-space radius. Keep the whole reach of
      // a moving arm, from the swinging case up to the raised lantern.
      const u = Math.max(0, Math.abs(anchor.x - data[i]) - 75 * scale)
      const v = Math.max(0, Math.abs(anchor.y + 54 * scale - data[i + 1]) - 84 * scale)
      const w = Math.max(0, Math.abs(anchor.z - data[i + 2]) - 75 * scale)
      if (u * u + v * v + w * w > data[i + 3] ** 2) continue
    } else if (kind === 1) {
      if (!beamReaches(data, i, dx, dy, halfW, halfH)) continue
    }
    for (let j = 0; j < 12; j++) active[n++] = data[i + j]
  }
  return n / 12
}

function bind(material, slots, uniforms, variant) {
  const original = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  const porter = material.userData.actorFinish === 'porter'
  material.customProgramCacheKey = () => key + '-room-' + slots + variant
  material.onBeforeCompile = (shader, renderer) => {
    original.call(material, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    // Use the deformed positions, not object centres or screen UVs. In
    // particular this also works through the camera below a mirrored floor.
    shader.vertexShader =
      'varying vec3 actorWorld;\n' +
      (porter ? 'attribute vec3 finishKind; varying vec3 surface;\n' : '') +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        'actorWorld=(modelMatrix*vec4(transformed,1.)).xyz;\n' +
          (porter ? 'surface=finishKind;\n' : '') +
          '#include <project_vertex>',
      )
    shader.fragmentShader =
      '#define ROOM_LIGHT\n#define LIGHT_SLOTS ' +
      slots +
      '\n' +
      (variant ? '#define ' + variant + '\n' : '') +
      (porter ? 'varying vec3 surface;\n' : '') +
      shader.fragmentShader
        .replace('void main() {', lighting + '\nvoid main() {')
        .replace(
          '#include <lights_fragment_begin>',
          `
        vec3 worldN=normalize(normal*mat3(viewMatrix));
        vec3 worldV=normalize(vec3(0.,0.,1.)*mat3(viewMatrix));
        reflectedLight.directDiffuse=relight(worldN,worldV,diffuseColor.rgb,surface);
      `,
        )
        .replace('#include <lights_fragment_maps>', '')
        .replace('#include <lights_fragment_end>', '')
  }
}

const lighting = `
#ifdef ARCHIVE_LIGHTS
uniform float archiveLamp;
uniform mat4 traySpace;
#endif
#ifdef SUITE_LIGHTS
uniform float bayTime;
${bayProjection}
#endif
#ifdef SCENIC_LIGHTS
uniform float gallerySunTime;
${galleryWindow}
#endif
#ifdef WEST_LIGHTS
uniform float westTime;
${westLight}
#endif
#ifdef LOFT_LIGHTS
${loftProjection}
#endif
#ifdef CAFE_LIGHTS
${cafeProjection}
#endif
#ifdef GARDEN_LIGHTS
uniform float gardenTime;
${gardenLight}
#endif
#ifdef PALM_LIGHTS
uniform float palmTime;
${palmLight}
#endif
#ifdef BEACH_LIGHTS
uniform float surfTime, surfSpeed, surfPhase;
#endif
#ifdef POOL_LIGHTS
uniform float poolTime;
uniform vec3 waterRay;
${poolWaves}
#endif
#ifdef PEAR_LIGHTS
uniform float pearTime;
${pearWindow}
#endif
#ifdef ORCHARD_LIGHTS
uniform float orchardTime;
${hiveWindow}
${orchardMask}
#endif
#ifdef GALLERY_LIGHTS
uniform float gateTime;
${galleryIron}
#endif
#ifdef CLOAK_LIGHTS
uniform float cloakTime;
${lacePattern}
#endif
#ifdef STAIR_LIGHTS
uniform float stairTime;
${stairWeather}
#endif
#ifdef FLOOD_LIGHTS
uniform float floodTime, floodLevel;
#endif
#ifdef BATH_LIGHTS
uniform float bathTime, tubeLight;
#endif
#ifdef LANDING_LIGHTS
uniform float landingTime, landingPhase, landingSpeed, paneRatio;
#endif
#ifdef WELL_LIGHTS
uniform float wellTime;
#endif
#ifdef CORNER_LIGHTS
${cornerProjection}
#endif
#ifdef RADIO_LIGHTS
${boothLight}
#endif
#ifdef NURSERY_LIGHTS
uniform float playroomTime;
#endif
#ifdef UTILITY_LIGHTS
uniform float utilityTime;
#endif
#ifdef DIAL_LIGHTS
uniform float dialTime;
#endif
#ifdef KITCHEN_LIGHTS
${breakfastProjection}
#endif
uniform sampler2D roomPrint;
uniform vec2 printSize;
uniform vec3 actorAnchor,headCenter,chestCenter;
uniform float roomScale;
uniform int sourceCount;
uniform vec4 sources[LIGHT_SLOTS*3];
varying vec3 actorWorld;

vec3 plateLight(vec2 xy,float lod){
  return textureLod(roomPrint, vec2(xy.x,printSize.y-xy.y)/printSize,lod).rgb;
}
${lightPatterns}

// Approximate how much of a broad source the chin or torso hides.
// Widen the penumbra with separation and skip the casting surface.
float blocked(vec3 d,vec3 L){
  float along=dot(d,L);
  float dist=length(d-along*L);
  return smoothstep(.62,1.35,along)*(1.-smoothstep(.52,1.08+.24*along,dist))*
         (1.-smoothstep(2.,5.,along));
}

// Local light with a soft terminator, a narrow metallic highlight and
// a wider, coloured fuzz lobe on the grazing edges of cloth.
vec3 response(vec3 N,vec3 V,vec3 L,vec3 pigment,vec3 finish,float edge){
  float incidence=dot(N,L);
  float diffuse=max(0.,.88*incidence+.12);
  float metal=max(finish.y,0.);
  float fabric=smoothstep(.56,.74,finish.z);
  float rough=finish.x;
  float gloss=pow(clamp(dot(N,normalize(L+V)),0.,1.),mix(104.,7.,rough*rough));
  float nap=edge*(.09+.34*fabric)*(1.26-.49*rough);
  vec3 spec=mix(vec3(.21-.20*rough),pigment*2.3,metal);
  float mask=max(blocked((headCenter-actorWorld)/(7.*roomScale),L),
                 blocked((chestCenter-actorWorld)/(10.*roomScale),L));
  return (1.-.78*mask)*((pigment*(1.-.53*metal)+nap*(.19+sqrt(pigment)))*diffuse+
     spec*gloss*min(1.,diffuse*4.));
}

vec3 relight(vec3 n,vec3 viewRay,vec3 base,vec3 finish){
  vec2 q=vec2(actorWorld.x+512.,700.+actorWorld.z*${sin}-actorWorld.y*${cos});
  float height=(actorWorld.y-actorAnchor.y)/roomScale;
  vec2 floorPt=q+vec2(0.,height*roomScale*${cos});
  float rim=pow(1.-clamp(dot(n,viewRay),0.,1.),2.6);
  // Infer soft ambient and floor return from the painting. Mip radii
  // are in scene units so a 6K plate and a smaller print behave alike.
  float lod=log2(float(textureSize(roomPrint,0).x)/printSize.x*clamp(23.*roomScale,9.,32.));
  vec3 floorColor=plateLight(floorPt,lod);
  vec3 local=plateLight(q,lod+.55);
  vec3 wide=plateLight(q,lod+2.);
  vec3 env=local*.46+floorColor*.33+wide*.21;
  vec3 sky=vec3(.063,.08,.129)+sqrt(env)*vec3(.86,.94,1.06);
  vec3 bounce=vec3(.036,.034,.051)+sqrt(floorColor)*.93;
  vec3 ambient=mix(bounce,sky,clamp(.52+.46*n.y,0.,1.));
  // Reserve the broad, cool fill for shadow planes. The far side of a
  // sleeve and the underside of a lapel should still hold their colour.
  vec3 color=base*ambient*vec3(.39,.46,.58)+(.008+.058*rim)*sqrt(base)*sky;
  // Pale floor return is strongest on the undersides of the sleeves,
  // shoe leather and the broken edge of the hem.
  color+=floorColor*(.04+.28*max(-n.y,0.))*(base+vec3(.08));
  #ifdef KITCHEN_LIGHTS
  // Blue window over the toast, warm pendant facing the other cheek.
  float window=1.-smoothstep(38.,190.,length((q-vec2(285.,203.))*vec2(1.,.67)));
  vec3 skyRay=normalize(vec3(-.79,.68,-.81));
  vec3 pendant=normalize(vec3(.78,.65,.35));
  color*=vec3(.66,.74,.88);
  color+=vec3(.59,.89,1.)*(.47+window*1.39)*(response(n,viewRay,skyRay,base,finish,rim)+.27*rim*sqrt(base)*smoothstep(.17,.72,n.y+.49));
  color+=vec3(1.,.68,.38)*1.71*response(n,viewRay,pendant,base,finish,rim);
  float underLamp=1.-smoothstep(23.,139.,length((q-vec2(420.,250.))*vec2(1.,.94)));
  float pane=1.-smoothstep(28.,111.,abs(floorPt.x-332.-.57*(floorPt.y-266.)));
  color+=base*(underLamp*vec3(.72,.51,.32)+vec3(.39,.54,.62)*pane);
  color+=vec3(.73,.94,1.)*(window+.49*pane)*response(n,viewRay,normalize(vec3(.12,.83,-.46)),base,finish,rim);
  vec3 crossed=breakfastSun(floorPt+vec2(height*.56,height*.29));
  float shade=crossed.x*(1.-.7*crossed.y)*(1.-.59*crossed.z);
  color*=mix(vec3(.96,.94,.94),vec3(.58,.66,.78),pane*(1.-shade));
  color+=shade*vec3(1.,.95,.67)*(2.07*response(n,viewRay,skyRay,base,finish,rim)+.51*sqrt(base)*rim+.13*base);

  #elif defined(DIAL_LIGHTS)
  // Follow the transmitted light down the gallery and across the back of the coat.
  float glassLight=1.-smoothstep(54.,222.,abs(q.x-461.));
  vec3 high=normalize(vec3(.61+.004*(460.-q.x),.32,-.77));
  float edgeLight=smoothstep(-.34,.63,dot(n,high))*rim;
  vec3 gold=vec3(1.,.64,.29)*glassLight*(1.+.048*cos(dialTime*3.14159));
  vec2 stone=floorPt-vec2(389.,263.);
  ${dialFloor}
  // Lift the sample up the glass as the beam grazes the shoulders.
  vec2 aperture=screen-vec2(0.,.6*height*roomScale);
  float cloudTime=dialTime;
  ${dialCloud}
  gold*=1.-vec3(.58,.39,.13)*haze*(1.-smoothstep(90.,124.,length(aperture)));
  color*=mix(vec3(.87,.96,1.),vec3(.56,.63,.73),glassLight);
  color+=gold*(2.53*response(n,viewRay,high,base,finish,rim)+1.2*edgeLight*sqrt(base));
  vec3 rail=normalize(vec3(-.71,.4,.28));
  float copper=1.-smoothstep(115.,248.,q.x);
  vec3 returnLight=mix(vec3(.43,.57,.75),vec3(1.12,.74,.44),copper);
  color+=returnLight*(.86-.52*glassLight)*response(n,viewRay,rail,base,finish,rim);
  color+=copper*vec3(.19,.089,.03)*base;
  #elif defined(WELL_LIGHTS)
  float swing=sin(3.14159265*wellTime);
  float nearBob=1.-smoothstep(35.,149.,length((q-vec2(451.+22.4*swing,338.+8.4*swing))*vec2(1.,.8)));
  float hatch=smoothstep(580.,660.,q.x)*(1.-smoothstep(224.,297.,q.y));
  vec3 beam=normalize(vec3(.48,.82,-.73));
  vec3 sand=normalize(vec3(.42+.32*swing,-.31,-.86));
  float rimlight=smoothstep(-.41,.69,dot(n,beam))*rim;
  float metal=max(0.,finish.y);
  float glint=smoothstep(.55,.91,dot(n,normalize(beam+viewRay)));
  vec3 fill=vec3(.57,.84,.87);
  color*=vec3(.74,.84,.86);
  color+=fill*(.72+nearBob*.96)*(response(n,viewRay,beam,base,finish,rim)+.49*rimlight*sqrt(base));
  color+=vec3(1.,.59,.19)*nearBob*(2.81*response(n,viewRay,sand,base,finish,rim)+.27*rim*sqrt(base)+metal*base*glint);
  // Cold light grazes the iron stairs, then gives way to the wall sconce.
  float rise=smoothstep(529.,570.,q.x)*(1.-smoothstep(641.,681.,q.x));
  vec3 iron=normalize(vec3(-.82,.53,-.31));
  color+=vec3(.65,.92,1.)*rise*(1.31+.22*swing)*response(n,viewRay,iron,base,finish,rim);
  vec3 door=normalize(vec3(-.83,.61,.29));
  color+=vec3(1.,.63,.32)*hatch*1.16*response(n,viewRay,door,base,finish,rim);
  #elif defined(WORKBENCH_LIGHTS)
  // Brass task lamp and high window on opposite sides of the stool.
  float bench=1.-smoothstep(26.,81.,length((q-vec2(384.,208.))*vec2(1.,.78)));
  vec3 lamp=normalize(vec3(-.72,.95,.22));
  vec3 windowRay=normalize(vec3(.91,.73,-.42));
  float rimlight=smoothstep(-.18,.68,dot(n,windowRay))*rim;
  float metal=max(0.,finish.y);
  float glint=smoothstep(.64,.95,dot(n,normalize(lamp+viewRay)));
  color*=mix(vec3(.98,1.,1.),vec3(.83,.77,.68),bench);
  vec3 pool=mix(vec3(.42,.43,.45),vec3(1.45,1.18,.83),bench);
  color+=pool*(response(n,viewRay,lamp,base,finish,rim)+metal*base*(.12+1.65*glint));
  color+=vec3(.58,.84,1.)*(.51+.51*bench)*(response(n,viewRay,windowRay,base,finish,rim)+.31*rimlight*sqrt(base));
  #else
  // Opposing walls, bright shop windows and pools of reflected colour
  // still give direction where the art has no explicit lamp.
  vec2 side=vec2(clamp(44.*roomScale,18.,65.),0.);
  vec3 left=plateLight(q-side,lod+.9);
  vec3 right=plateLight(q+side,lod+.9);
  color+=response(n,viewRay,vec3(-.8,.48,-.36),base,finish,rim)*sqrt(left)*.88;
  color+=response(n,viewRay,vec3(.8,.48,-.36),base,finish,rim)*sqrt(right)*.88;

  // Diffuse window return from the brighter wall. Blend continuously
  // through doorways, favouring the right cheek when both walls are dark.
  vec3 luma=vec3(.26,.63,.11);
  float sideLight=smoothstep(-.20,.105,dot(sqrt(right)-sqrt(left),luma));
  vec3 window=mix(sqrt(left),sqrt(right),sideLight);
  vec3 key=normalize(vec3(mix(-.83,.83,sideLight),.62,.49));
  vec3 light=vec3(.36,.315,.29)+.97*window;
  float facing=dot(n,key);
  float cut=smoothstep(.14,.47,facing);
  // Let the light break across the brow and shoulder. Keep the darkest
  // values below the belt and catch the bevel of metal in a wider arc.
  float top=smoothstep(30.,96.,height);
  color+=response(n,viewRay,key,base,finish,rim)*light*
         (.32+.68*cut)*(.49+.69*top);
  float metal=max(finish.y,0.);
  float glint=smoothstep(.52,.91,dot(n,normalize(key+viewRay)));
  color+=metal*base*light*(.12+1.65*glint);

  #endif
  // Morning light follows the cloth. The window and pendant above replace the moving sources.
  #ifndef KITCHEN_LIGHTS
  for(int i=0;i<sourceCount;i++){
    vec4 footprint=sources[i*3];
    vec4 power=sources[i*3+1];
    vec4 shape=sources[i*3+2];
    vec3 flux=power.rgb;
    vec3 L;
    float amount;
    if(power.w==0.){
      vec2 d=(footprint.xy-q)/footprint.zw;
      amount=4.0*exp(-dot(d,d)*1.4);
      L=normalize(vec3(d.x,.26-d.y*.84,-.43+d.y*.32));
    #ifdef SIGNAL_LIGHTS
    }else{
      vec3 delta=footprint.xyz-actorWorld;
      float d=length(delta);
      float r=d/footprint.w;
      L=delta/max(d,.001);
      // Keep the brass rim dark enough to frame the white core.
      float bezel=mix(.28,1.,smoothstep(.055,.19,r));
      amount=bezel*7.8*(1.-smoothstep(.40,1.,r))/(1.+15.*r*r);
    #else
    }else if(power.w==1.){
      vec2 axis=footprint.zw*shape.z;
      vec2 along=q-footprint.xy;
      float h=dot(along,axis)*shape.z;
      float transverse=dot(along,vec2(axis.y,-axis.x))-shape.w*clamp(h,0.,1.);
      float w=mix(shape.x,shape.y,clamp(h,0.,1.));
      amount=7.*smoothstep(-.06,.16,h)*(1.-smoothstep(1.,1.27,h))*
        (1.-smoothstep(.36,1.16,abs(transverse)/(w+2.)));
      #ifdef ORCHARD_LIGHTS
      if(amount>.0001){
        vec2 site=floorPt-vec2(.23*height*roomScale,0.);
        vec2 shade=canopy(roomPrint,printSize,site,footprint.xy,orchardTime);
        amount*=mix(.14,3.1,shade.x);
      }
      #endif
      L=normalize(vec3(-axis.x,.36+axis.y,-.5*axis.y));
    #if defined(DANCE_LIGHTS) || defined(ICE_LIGHTS)
    }else{
      vec2 delta=floorPt-footprint.xy;
      delta.y-=shape.x*delta.x;
      vec2 c=delta/footprint.zw;
      #ifdef ICE_LIGHTS
      amount=2.65*iceBeam(sqrt(dot(c,c)));
      #else
      amount=2.65*exp(-dot(c,c));
      #endif
      L=normalize(vec3(-c.x*.31,1.,.24-c.y*.29));
    #elif defined(ARCHIVE_LIGHTS) || defined(SUITE_LIGHTS) || defined(SCENIC_LIGHTS) || defined(WEST_LIGHTS) || defined(LOFT_LIGHTS) || defined(CAFE_LIGHTS) || defined(GARDEN_LIGHTS) || defined(PALM_LIGHTS) || defined(BEACH_LIGHTS) || defined(POOL_LIGHTS) || defined(KITCHEN_LIGHTS) || defined(PEAR_LIGHTS) || defined(ORCHARD_LIGHTS) || defined(GALLERY_LIGHTS) || defined(CLOAK_LIGHTS) || defined(STAIR_LIGHTS) || defined(BATH_LIGHTS) || defined(FLOOD_LIGHTS) || defined(BAGGAGE_LIGHTS) || defined(NURSERY_LIGHTS)
    }else{
      continue;
    #elif defined(RADIO_LIGHTS) || defined(LOBBY_LIGHTS) || defined(WORKBENCH_LIGHTS) || defined(WELL_LIGHTS) || defined(DIAL_LIGHTS)
    }else{
      // The open door admits a moving stripe from the corridor.
      vec2 delta=floorPt-footprint.xy;
      delta.y-=shape.x*delta.x;
      amount=3.*windowBeam(delta/footprint.zw,shape.z,shape.y);
      L=normalize(vec3(-.48,.72,-.48));
    #elif defined(STUDIO_LIGHTS)
    }else{
      vec3 delta=footprint.xyz-actorWorld;
      float dist=length(delta);
      L=delta/max(.001,dist);
      amount=smoothstep(.29,.89,dot(-L,shape.xyz))*
        (1.-smoothstep(.55,1.37,dist/footprint.w));
    #elif defined(BASIC_LIGHTS)
    }else{
      break;
    #else
    }else if(power.w==7.){
      vec3 offset=footprint.xyz-actorWorld;
      float dist=length(offset);
      float r=dist/footprint.w;
      L=offset/max(.001,dist);
      amount=3.9*(1.-smoothstep(.45,1.,r))/(1.+24.*r*r);
      // Transmission from the wick through the amber glass. Leave
      // the dark iron cage and the pierced chimney legible.
      color+=flux*base*2.5*(1.-smoothstep(.07,.104,r));
    }else if(power.w==6.){
      // The flash follows a real 3D bracket. Keep the back of the camera
      // dark and let the light fall away below the sitter's knees.
      vec3 delta=footprint.xyz-actorWorld;
      L=delta/max(.001,length(delta));
      amount=smoothstep(.29,.89,dot(-L,shape.xyz))*
        (1.-smoothstep(.55,1.37,length(delta)/footprint.w));
    }else{
      // A cone painted on the ground illuminates the column above it.
      vec2 delta=floorPt-footprint.xy;
      delta.y-=shape.x*delta.x;
      vec2 c=delta/footprint.zw;
      float r2=dot(c,c);
      if(power.w==2.){
        amount=2.65*(shape.y>0. ? iceBeam(sqrt(r2)) : exp(-r2));
        L=normalize(vec3(-c.x*.31,1.,.24-c.y*.29));
      }else{
        float t=shape.z;
        if(power.w==3.){
          amount=3.*windowBeam(c,t,shape.y);
        }else if(power.w==4.){
          amount=3.*headlightBeam(c,t);
        }else{
          vec4 pane=glassBeam(c,t);
          flux=mix(pow(pane.rgb,vec3(2.2)),flux,.17);
          amount=4.8*pane.a;
        }
        L=normalize(vec3(-.48,.72,-.48));
      }
    #endif
    #endif
    }
    if(amount>.0001)color+=flux*amount*(response(n,viewRay,L,base,finish,rim)+base*.063+sqrt(base)*.022);
  }
  #ifdef BASIC_LIGHTS
  // Glass projections follow all lamps and shafts. Keep the window patterns
  // out of the per-lamp loop, especially in the candlelit aisle.
  for(int i=sourceCount-1;i>=0;i--){
    if(sources[i*3+1].w!=8.)break;
    vec4 footprint=sources[i*3],shape=sources[i*3+2];
    // Trace from the shoulder to the receiving plane above the nave.
    bool raised=shape.y>0.;
    vec2 ray=raised?vec2(-.32,.83):vec2(.30,1.30);
    vec2 delta=q+(actorWorld.y-shape.y)*ray-footprint.xy;
    delta.y-=shape.x*delta.x;
    vec2 c=delta/footprint.zw;
    if(dot(c,c)>=1.)continue;
    vec4 pane=raised?roseBeam(c,shape.z):lancetBeam(c,shape.z);
    vec3 L=normalize(raised?vec3(.32,1.,.18):vec3(-.30,1.,-.93));
    float amount=3.41*pane.a;
    if(amount>.0001)color+=pow(pane.rgb,vec3(2.2))*amount*(response(n,viewRay,L,base,finish,rim)+base*.063+sqrt(base)*.022);
  }
  #endif
  #endif
  #ifdef BALLROOM_LIGHTS
  ${ballroomCoat}
  #endif
  #ifdef NURSERY_LIGHTS
  // Back-project down the sun ray from the hem, face and raised hand.
  vec4 sun=playroomSun(floorPt+actorWorld.y*vec2(-.84,.21),playroomTime);
  vec3 ray=normalize(vec3(.84,1.,-.494));
  float edgeLight=rim*smoothstep(-.44,.36,dot(n,ray));
  color*=mix(vec3(.68,.77,.89),vec3(.97,.95,.92),sun.w);
  color+=sun.rgb*sun.w*(4.1*response(n,viewRay,ray,base,finish,rim)+.77*edgeLight*sqrt(base));
  #endif
  #ifdef CORNER_LIGHTS
    ${cornerCoat}
  #endif
  #ifdef RADIO_LIGHTS
    float through=boothLight(floorPt,actorWorld.y);
    vec3 studio=normalize(vec3(.33,1.,-.58));
    float edge=rim*smoothstep(-.52,.44,dot(n,studio));
    color*=mix(vec3(1.),vec3(.63,.73,.84),through);
    vec3 lit=3.2*response(n,viewRay,studio,base,finish,rim);
    color+=vec3(.23,.58,1.)*through*(lit+.92*edge*(.17+sqrt(base))+.096*base+.03*sqrt(base));
    float amber=foleyLight(floorPt,actorWorld.y);
    vec3 door=normalize(vec3(.85,1.55,-1.72));
    float seam=rim*smoothstep(-.43,.32,dot(n,door));
    color+=vec3(1.,.49,.17)*amber*(3.85*response(n,viewRay,door,base,finish,rim)+1.46*seam*(.22+sqrt(base)));
  #endif
  #ifdef UTILITY_LIGHTS
    // Carry the bright edge up the sleeve, leaving the shadow side cool.
    vec3 spill=washBeam(floorPt+actorWorld.y*vec2(.094,.26),utilityTime);
    vec3 direction=normalize(vec3(.42,.46,-1.));
    float edge=smoothstep(-.34,.48,dot(direction,n));
    float nearDoor=bell(spill.y/40.)*(1.-smoothstep(74.,122.,spill.x));
    color*=mix(vec3(1.),vec3(.67,.78,.91),nearDoor);
    color+=vec3(1.,.75,.49)*spill.z*(4.2*response(n,viewRay,direction,base,finish,rim)+.14*base+1.21*edge*rim*(sqrt(base)+.14));
  #endif
  #ifdef BAGGAGE_LIGHTS
    // Project onto the carpet along the light from the high wire glass.
    // The narrow crossbars run with the two painted shadows.
    vec2 sole=floorPt+actorWorld.y*vec2(.23,.32);
    float span=sole.y+.441*sole.x;
    float stripY=sole.y-.51*sole.x;
    float pane=smoothstep(513.,527.,span)*(1.-smoothstep(625.,654.,span));
    pane*=smoothstep(56.,82.,stripY)*(1.-smoothstep(271.,298.,stripY));
    float crossbar=min(abs(stripY-203.),abs(stripY-138.));
    float clear=smoothstep(1.55,5.5,crossbar);
    vec3 high=normalize(vec3(-.23,1.,-.75));
    float facingGlass=smoothstep(-.24,.54,dot(high,n));
    float transmitted=pane*(.07+.93*clear);
    vec3 daylight=vec3(.88,1.,.78);
    color*=mix(vec3(.91,.95,.89),vec3(.37,.5,.49),pane);
    color+=daylight*transmitted*(5.75*response(n,viewRay,high,base,finish,rim)+.32*base+.08*sqrt(base)+.93*rim*(.42+.58*facingGlass)*sqrt(base));
  #endif
  #ifdef LOFT_LIGHTS
    ${loftCoat}
  #endif
  #ifdef CAFE_LIGHTS
    ${cafeCoat}
  #endif
  #ifdef GARDEN_LIGHTS
    ${gardenCoat}
  #endif
  #ifdef PALM_LIGHTS
    ${palmCoat}
  #endif
  #ifdef SUITE_LIGHTS
    ${bayCoat}
  #endif
  #ifdef SCENIC_LIGHTS
    ${galleryCoat}
  #endif
  #ifdef WEST_LIGHTS
    ${westCoat}
  #endif
  #ifdef ARCHIVE_LIGHTS
    // The underside of the green glass is at (377,290) on the print.
    // Measure from the actual bulb behind the lip, in front of the files.
    vec3 toLamp=vec3(377.-floorPt.x,63.-actorWorld.y,(347.-floorPt.y)/.425);
    float span=length(toLamp);
    vec3 ray=toLamp/max(span,.001);
    float reach=1.-smoothstep(48.,136.,span);
    float current=smoothstep(-.64,.275,archiveLamp);
    float openShade=smoothstep(-.09,.31,ray.y);
    vec3 glass=mix(vec3(.58,.92,.61),vec3(1.,.63,.23),openShade);
    vec3 falloff=mix(vec3(.46,.55,.67),vec3(.71,.72,.71),current);
    color*=mix(vec3(1.),falloff,reach);
    // Warm return from the typewriter paper onto her chin and frames.
    vec3 reflected=normalize(ray+vec3(-.42,-.35,.18));
    vec3 paper=vec3(1.,.61,.31)*response(n,viewRay,reflected,base,finish,rim);
    vec3 direct=glass*response(n,viewRay,ray,base,finish,rim);
    // Closest point on the light ray in tray space. Widen the shadow
    // edge as it falls away from the cards, leaving the file itself lit.
    vec3 radii=vec3(12.3,5.4,6.8);
    vec3 fromTray=((traySpace*vec4(actorWorld,1.)).xyz-vec3(0.,2.,0.))/radii;
    vec3 travel=(mat3(traySpace)*ray)/radii;
    float along=clamp(-dot(fromTray,travel)/max(.00001,dot(travel,travel)),0.,span);
    float edge=length(fromTray+travel*along);
    float blockedLight=smoothstep(1.1,1.52,length(fromTray))*
      (1.-smoothstep(.69,1.11+along*.025,edge));
    float lit=reach*current*(1.-.86*blockedLight);
    float lip=1.-smoothstep(14.,45.,toLamp.y);
    color*=mix(vec3(1.),vec3(.76,.78,.84),reach*blockedLight);
    color+=lit*(paper*(.42+.38*lip)+direct*(.53+.58*openShade)*(.4+.6*lip));
  #endif
  #ifdef GALLERY_LIGHTS
     // Intersect the ray through this piece of cloth with the painted runner.
     vec2 path=floorPt+actorWorld.y*vec2(-.79,.425);
     float crossbar=dot(path-vec2(470.,296.),vec2(.468,.884));
     float aperture=(1.-smoothstep(11.6,16.8,abs(crossbar)))*smoothstep(362.,402.,path.x);
     float bar=.28+.72*smoothstep(.38,1.42,abs(crossbar+2.6));
     float line=path.x-.29*path.y;
     float grating=.52+.48*smoothstep(.4,2.,abs(line-345.));
     float mask=aperture*bar*grating*(1.-windowShade(path,gateTime));
     vec3 ray=normalize(vec3(.79,1.,-1.));
     color*=mix(vec3(.94,.98,1.),vec3(.62,.65,.73),smoothstep(308.,430.,floorPt.x));
     color+=vec3(1.,.675,.338)*mask*(6.27*response(n,viewRay,ray,base,finish,rim)+.27*base+.095*sqrt(base)+1.17*rim*sqrt(base));
  #endif
  #ifdef ORCHARD_LIGHTS
    vec2 west=westDoor(floorPt);
    if(west.y>0. && west.y<81. && abs(west.x)<18.){
      vec3 ray=normalize(vec3(-.81,1.,-1.65));
      float sun=westBeam(west,actorWorld.y,orchardTime);
      color+=vec3(1.,.63,.28)*sun*(4.35*response(n,viewRay,ray,base,finish,rim)+.49*rim*sqrt(base)+.19*base);
    }
    vec2 door=jamb(floorPt);
    if(door.y>0. && door.y<64. && abs(door.x)<18.){
      vec3 ray=normalize(vec3(.84,1.,-.84));
      float beam=hiveRay(door,actorWorld.y,orchardTime);
      color+=vec3(1.,.66,.28)*beam*(5.4*response(n,viewRay,ray,base,finish,rim)+.55*rim*sqrt(base)+.26*base);
    }
  #endif
  #ifdef PEAR_LIGHTS
    ${pearCoat}
  #endif
  #ifdef CLOAK_LIGHTS
    vec2 delta=lampOffset(floorPt);
    float drop=max(40.,234.-actorWorld.y);
    float lace=brassLight(delta*(234./drop),cloakTime);
    vec3 ray=normalize(vec3(-delta.x,drop,-delta.y));
    color+=vec3(1.,.64,.28)*lace*(2.84*response(n,viewRay,ray,base,finish,rim)+.31*rim*sqrt(base));
  #endif
  #ifdef STAIR_LIGHTS
     // Let the painted switchback cut off the window light between floors.
     float topPane=(1.-smoothstep(382.,438.,q.y));
     float lowPane=smoothstep(464.,540.,q.y)*(1.-smoothstep(635.,735.,q.y));
     float east= smoothstep(280.,430.,q.x)*(1.-smoothstep(474.,561.,q.x));
     float cutout=smoothstep(81.,191.,q.y);
     float overcast=stairSky(stairTime);
     float landing=bell((floorPt.y-463.)/44.)*bell((actorAnchor.y-343.)/39.);
     float windowLight=east*cutout*max(max(topPane,lowPane*.73),landing*.76)*(.58+.55*overcast);
     vec3 ray=normalize(vec3(.64,.43,-.78));
     float runoff=.67+.33*softNoise(q*vec2(.25,.049)+vec2(.45*stairTime,-.62*stairTime));
     color*=mix(vec3(.85,.88,.95),vec3(.48,.62,.79),windowLight);
     color+=vec3(.42,.78,1.)*windowLight*runoff*(5.2*response(n,viewRay,ray,base,finish,rim)+.78*rim*(.24+sqrt(base))*smoothstep(-.42,.41,dot(n,ray)));
     float turn=smoothstep(365.,465.,q.x)*smoothstep(608.,720.,q.y);
     color+=vec3(1.,.48,.18)*turn*(1.6*response(n,viewRay,normalize(vec3(.71,-.37,.39)),base,finish,rim)+.17*rim);
  #endif
  #ifdef BEACH_LIGHTS
    ${beachLight}
  #endif
  #ifdef POOL_LIGHTS
    float waterGain=length(waterRay);
    if(waterGain>.001){
      vec3 lightDir=normalize(waterRay/waterGain-vec3(0.,.21+.006*height,0.));
      float arc=reflectedWave(floorPt,actorWorld.y,.88*poolTime);
      float falloff=1.-smoothstep(17.,104.,height);
      float edgeLight=smoothstep(-.45,.5,dot(n,lightDir));
      vec3 cloth=response(n,viewRay,lightDir,base,finish,rim);
      vec3 edgeGlow=rim*edgeLight*(.21+sqrt(base));
      color+=vec3(.18,.87,1.)*falloff*waterGain*(.44+2.08*arc)*
        (1.48*cloth+.69*edgeGlow+.13*sqrt(base)+.012);
    }
  #endif
  #ifdef BATH_LIGHTS
    // Warm from the two hall doors, greenish white from the tubes.
    float fromLeft=1.-smoothstep(119.,192.,q.x);
    float fromRight=smoothstep(615.,704.,q.x);
    float west=1.-smoothstep(28.,87.,abs(q.x-316.));
    float east=smoothstep(412.,491.,q.x)*(1.-smoothstep(584.,644.,q.x));
    float tube=.31+.69*clamp(tubeLight/.208,0.,1.);
    float glow=west+east*tube;
    vec3 ray=normalize(vec3(.46,.85,-.81));
    float edge=smoothstep(-.35,.74,dot(n,ray));
    color*=mix(vec3(.86,.9,.93),vec3(.48,.61,.73),glow);
    color+=glow*vec3(.51,.89,1.)*(2.55*response(n,viewRay,ray,base,finish,rim)+.58*edge*rim*sqrt(base));
    vec3 hRay=normalize(vec3(fromRight-fromLeft,.27,-.47));
    color+=vec3(1.,.48,.17)*(fromLeft+fromRight)*(2.86*response(n,viewRay,hRay,base,finish,rim)+.45*rim*smoothstep(.1,.67,dot(n,hRay))*sqrt(base));
    vec2 at=floorPt*.19;
    float wave=sin(at.y+sin(at.x*1.37+bathTime)+.84*bathTime)+sin(at.x-.79*bathTime+.59*sin(at.y*1.3));
    float pool=smoothstep(330.,400.,q.x)*(1.-smoothstep(576.,611.,q.x));
    float nearFloor=pool*(1.-smoothstep(0.,73.,height));
    float flicker=exp(-5.2*abs(wave-.22));
    color+=vec3(.1,.68,.74)*nearFloor*tube*(.15+.38*flicker)*(.06+base+rim*.13);
    color=mix(color,vec3(.014,.054,.06),pool*.34*(1.-smoothstep(2.,11.,height)));
  #endif
  #ifdef WORKBENCH_LIGHTS
    // The worktop screens the stool and blocks the light on his shoes.
    float shadow=(1.-smoothstep(25.,51.,length((floorPt-vec2(388.,255.))*vec2(1.,2.))))*(1.-smoothstep(7.,42.,height));
    color*=mix(vec3(.85,.86,.9),vec3(.28,.24,.23),shadow);
  #endif
  #ifdef LANDING_LIGHTS
  {
    // Invert the two edges of the painted shaft, then follow the light
    // uphill from each point on the coat to the frosted glass.
    vec2 offset=floorPt-vec2(336.,249.);
    vec2 uv=vec2(dot(offset,vec2(125.,-165.)),dot(offset,vec2(25.,50.)))/10375.;
    float path=uv.y+actorWorld.y/161.;
    float opening=(1.-smoothstep(.39,.59,abs(uv.x-.5)))*smoothstep(-.06,.08,uv.y)*(1.-smoothstep(.91,1.15,path));
    if(opening>.001){
      float t=landingTime*landingSpeed+landingPhase;
      float param=paneRatio;
      vec2 pane=vec2(uv.x,1.-path);
      ${passerSilhouette}
      float soft=.044+.063*clamp(uv.y,0.,1.);
      float shade=1.-smoothstep(-soft,soft,shape);
      vec3 north=normalize(vec3(-.53,.48,-.94));
      float edge=rim*smoothstep(-.44,.4,dot(n,north));
      color*=mix(vec3(1.),mix(vec3(.75,.86,.97),vec3(.29,.34,.44),shade),opening);
      float spill=(.54+.46*smoothstep(7.,39.,height))*opening*(1.-shade);
      color+=vec3(.38,.81,1.)*spill*(3.95*response(n,viewRay,north,base,finish,rim)+1.17*edge*(.16+sqrt(base))+.22*base);
    }
  }
  #endif
  #ifdef LOBBY_LIGHTS
    // High, raking light through the bowed window. Follow the bend in
    // the stair so the face comes out of shadow at the middle landing.
    float turn=1.-smoothstep(53.,154.,length((floorPt-vec2(246.,390.))*vec2(1.,.73)));
    float amber=1.-smoothstep(49.,183.,length((floorPt-vec2(385.,488.))*vec2(1.,.82)));
    vec3 west=normalize(vec3(-.9,.62,-.55));
    vec3 over=normalize(vec3((385.-q.x)*.007,.9,-.31));
    color*=mix(vec3(1.),vec3(.55,.61,.71),max(turn,amber*.76));
    color+=turn*vec3(1.,.76,.42)*(3.37*response(n,viewRay,west,base,finish,rim)+1.26*rim*(.24+sqrt(base))*smoothstep(-.34,.44,dot(west,n)));
    color+=vec3(1.,.63,.29)*amber*(1.82*response(n,viewRay,over,base,finish,rim)+.48*rim*sqrt(base)*smoothstep(-.3,.6,dot(over,n)));
  #endif
  // Soft ground contact and a shoulder on hot highlights.
  color*=mix(.58,1.,smoothstep(0.,19.,height));
  #ifdef FLOOD_LIGHTS
    // Use the deformed surface in room space. A raised toe breaks the
    // meniscus while the water stays level around the planted leg.
    if(floodLevel>0. && actorWorld.y<floodLevel+1.7){
      vec2 v=actorWorld.xz;
      float bob=.25*sin(v.x*.71+v.y*.53+floodTime*2.4)+.14*sin(v.x*1.15-v.y*.72-floodTime*2.8);
      float depth=floodLevel+bob-actorWorld.y;
      if(viewRay.y<0. && depth>0.)discard;
      float under=smoothstep(-.17,.23,depth);
      float lap=exp(-abs(depth)*5.2);
      float wave=sin(v.x*.87+floodTime*.92+1.4*sin(v.y*.62-floodTime*1.73));
      vec3 pool=plateLight(q+vec2(bob*1.8,wave*.18),1.5);
      vec3 murk=pool*vec3(.68,.74,.79)+vec3(.0003,.0008,.0012);
      vec3 below=mix(color*vec3(.61,.78,.84),murk,.28+.64*smoothstep(0.,6.2,depth));
      color=mix(color,below,under);
      color+=lap*(.087+.073*wave+.19*rim)*vec3(.23,.29,.32);
      color+=vec3(.02,.038,.04)*exp(-5.*abs(wave-.45))*under*(1.-smoothstep(0.,1.9,depth));
    }
  #endif
  float peak=max(color.r,max(color.g,color.b));
  float excess=max(0.,peak-.48);
  return color*((min(peak,.48)+excess/(1.+excess*1.93))/max(.0001,peak));
}
`
