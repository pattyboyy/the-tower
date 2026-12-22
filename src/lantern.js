import { LatheGeometry, Mesh, ReplaceStencilOp, ShaderMaterial, Vector2, Vector3 } from 'three'

// The three wicks are four print units apart. Sum the independently
// flickering flames for the actors, keeping all three on the artwork.
export function vaultLights(lights) {
  const candles = lights.filter(l => l.style === 'fire' && l.size === 13.5 && l.y === 249 - 7 * 0.33)
  if (candles.length !== 3) return lights
  const intensity = {
    get value() { return candles.reduce((sum, l) => sum + Math.max(0, l.intensity.value), 0) },
  }
  return [{ ...candles[1], intensity }, ...lights.filter(l => !candles.includes(l))]
}

// The guard wires stay opaque and share Olaf's material. The globe has
// its own light source behind them, so its centre stays bright at any yaw.
export function inspectionGlobe(lamp, bulb) {
  const glass = new LatheGeometry([
    new Vector2(4.4, -5.1),
    new Vector2(4.95, -3.3),
    new Vector2(5.2, -0.3),
    new Vector2(5, 2.7),
    new Vector2(4.4, 5.5),
  ], 24)
  const flame = new Vector2()
  const material = new ShaderMaterial({
    uniforms: { flame: { value: flame } },
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: ReplaceStencilOp,
    vertexShader: `
      varying vec2 globe;
      varying vec2 facing;
      void main() {
        vec3 eye = mat3(modelViewMatrix) * position;
        globe = vec2(eye.x / length(modelViewMatrix[0].xyz), position.y);
        facing = normalize(normalMatrix * normal).xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 globe;
      varying vec2 facing;
      uniform vec2 flame;
      float bell(float x){return exp(-x*x);}
      void main() {
        float y=globe.y;
        float rise=smoothstep(-3.,3.,y);
        float x=globe.x-flame.x*(.21+1.38*rise*rise);
        float belly=bell(.23*x)*bell(.23*(y+.55));
        float wick=bell(x*(.53+.64*rise))*bell((y+.32)*.36/flame.y);
        float edge=1.-smoothstep(.05,.62,facing.y);
        float stripe=bell((facing.x+.68)*16.)+.42*bell((facing.x-.82)*21.);
        vec3 glass=mix(vec3(.51,.16,.033),vec3(1.,.63,.135),belly*flame.y);
        glass=mix(glass,vec3(1.,.985,.76),smoothstep(.035,.69,wick));
        glass+=vec3(.56,.48,.3)*(stripe+.36*edge)*bell(.18*y);
        gl_FragColor=vec4(glass,1.);
      }`,
  })
  const globe = new Mesh(glass, material)
  globe.name = 'Inspection glass'
  globe.position.copy(bulb.position)
  globe.renderOrder = lamp.renderOrder
  lamp.add(globe)
  return (t, inspection) => {
    const flutter = Math.sin(7.1 * t + 0.47 * Math.sin(4.4 * t))
    const power = 1 + 0.047 * flutter + 0.024 * Math.sin(12.67 * t)
    flame.set(0.45 * Math.sin(4.8 * t) + 0.17 * flutter, power)
    bulb.intensity = 246 * power
    bulb.userData.inspection = inspection
  }
}

// Both the staves and Olaf's clothes see the same lamp. Read its transform
// after the handoff to the firkin so the light stays with the glass.
export function inspectionLight(scene, { patch, rect }) {
  const bulb = scene.getObjectByName('Inspection flame')
  if (!bulb) return null
  const head = scene.getObjectByName('Mallet head')
  const spill = patch('lantern', rect(512, 700, 118, 103), 0xffac53, 0)
  const shadow = patch('knock', rect(512, 700, 18, 14), 0x170c07, 0)
  const position = new Vector3()
  const lamp = {
    position, range: bulb.distance, color: bulb.color, power: 0,
    update() {
      bulb.getWorldPosition(position)
      lamp.power = bulb.intensity / 246
      spill.position.copy(position)
      const { amount, phase, param } = spill.material.uniforms
      const m = bulb.matrixWorld.elements
      phase.value = Math.atan2(m[8], m[10])
      param.value = bulb.userData.inspection ?? 0
      amount.value = lamp.power * 0.76
      const contact = head?.userData.contact ?? 0
      shadow.visible = contact > 0
      if (!shadow.visible) return
      head.localToWorld(shadow.position.set(0, 5.65, 0))
      shadow.position.y -= 0.93
      shadow.position.x -= 0.6
      shadow.scale.setScalar(1.38 - 0.52 * contact)
      shadow.material.uniforms.amount.value = 0.69 * contact
    },
  }
  return lamp
}
