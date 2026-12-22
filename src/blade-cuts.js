import * as T from 'three'
import { inside, sin } from './navigation.js'
import { iceSheet } from './glide.js'

// Unlike Liv's rehearsed figure, these arcs come from the live ankle poses.
// Each pair of samples owns a quad, so a lifted blade always breaks the line.
export function bladeCuts(scene, scale) {
  const capacity = 256
  const life = 1.65
  const geometry = new T.BufferGeometry()
  const buffer = () => new T.BufferAttribute(new Float32Array(capacity * 12), 3).setUsage(T.DynamicDrawUsage)
  const position = buffer(),
    cut = buffer()
  geometry.setAttribute('position', position)
  geometry.setAttribute('cut', cut)
  const indices = []
  for (let i = 0; i < capacity * 4; i += 4) indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  geometry.setIndex(indices)
  geometry.setDrawRange(0, 0)
  const clock = { value: 0 }
  const marks = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: { clock },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `
      attribute vec3 cut;
      varying vec3 groove;
      varying vec2 sheet;
      void main(){
        groove = cut;
        sheet = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
      fragmentShader: `
      uniform float clock;
      varying vec3 groove;
      varying vec2 sheet;
      void main(){
        float age = clock - groove.x;
        float fade = 1. - smoothstep(.15, ${life}, age);
        float rim = abs(groove.y);
        float edge = 1. - smoothstep(.04,.39,rim);
        float fleck = fract(52.982 * fract(dot(floor(sheet*4.), vec2(.06711,.00584))));
        float powder = (1. - smoothstep(.25,1.,rim))*smoothstep(.57,.95,fleck);
        float cut = edge * (.31 + .39*groove.z) * (.66+.56*fleck);
        float snow = powder * groove.z * (1.-smoothstep(.0,.55,age));
        // Catch the rose lamps by the west boards.
        vec3 light = mix(vec3(1.,.56,.53), vec3(.62,.86,1.), smoothstep(-263.,-175.,sheet.x));
        gl_FragColor = vec4(light,fade*max(cut,snow));
        #include <colorspace_fragment>
      }`,
    }),
  )
  marks.name = 'Elias blade cuts'
  marks.frustumCulled = false
  marks.visible = false
  scene.add(marks)
  const points = [0, 1].map(() => ({ active: false, x: 0, z: 0 }))
  let next = 0,
    last = -Infinity
  function pair(i, p, nx, nz) {
    const width = scale * (2.8 + 3.5 * p.scrape) * p.weight
    position.setXYZ(i, p.x - width * nx, 0.1, p.z - width * nz)
    position.setXYZ(i + 1, p.x + width * nx, 0.1, p.z + width * nz)
    cut.setXYZ(i, p.time, -1, p.scrape)
    cut.setXYZ(i + 1, p.time, 1, p.scrape)
  }
  return (time, root, yaw, legs, amount, quiet) => {
    if (quiet || time < clock.value) {
      next = 0
      last = -Infinity
      geometry.setDrawRange(0, 0)
      for (const p of points) p.active = false
    }
    clock.value = time
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (let i = 0; i < 2; i++) {
      const leg = legs[i],
        p = points[i]
      const x = root.x + scale * (c * leg.track + s * leg.reach)
      const z = root.z + scale * (c * leg.reach - s * leg.track)
      if (quiet || amount < 0.2 || leg.height > 6.35 || !inside(iceSheet, x + 512, z * sin + 700)) {
        if (p.active && p.tip != null) {
          // Narrow the very last section as the blade leaves the ice.
          pair(p.tip, p, 0, 0)
          position.needsUpdate = true
        }
        p.active = false
        continue
      }
      if (p.active && time - p.time < 1 / 90) continue
      const scrape = Math.min(1, Math.abs(leg.toeOut) * 1.82) * amount
      const dx = x - p.x,
        dz = z - p.z
      const length = Math.hypot(dx, dz)
      const draw = p.active && time - p.time < 0.15 && length > 0.06 && length < 36 * scale
      const nx = draw ? dz / length : 0,
        nz = draw ? -dx / length : 0
      if (draw) pair(4 * next, p, nx, nz)
      p.x = x
      p.z = z
      p.time = time
      p.scrape = scrape
      p.weight = draw ? Math.min(1, p.weight + length / (scale * 6)) : 0
      p.tip = draw ? 4 * next + 2 : null
      p.active = true
      if (draw) {
        pair(p.tip, p, nx, nz)
        last = time
        position.needsUpdate = cut.needsUpdate = true
        geometry.setDrawRange(0, Math.max(geometry.drawRange.count, 6 * (next + 1)))
        next = (next + 1) % capacity
      }
    }
    marks.visible = time - last < life
  }
}
