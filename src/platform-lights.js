import { windsock } from './squall.js'
import { Vector3, AdditiveBlending } from 'three'
import { sin, cos } from './navigation.js'

// The glass above the windsock is separate from the guard's amber hand lamp.
// Follow the rim in the painting. The click target is wider and lower.
export function platformLights(scene, { patch, rect }) {
  const green = 0x54ffab
  const glass = patch('ferryGlass', rect(469.25, 132.25, 63, 63), green, 1)
  const paving = patch('ferryPaving', rect(489, 281, 171, 65, 27), green, 1)
  const lantern = scene.getObjectByName('Departure signal')
  const light = lantern?.children.find((child) => child.isPointLight)
  const lens = new Vector3()
  let halo, reflection, shadow
  if (light) {
    // Centre the local quads at world zero. Tip the halo towards the camera
    // and depth-test it against the hand and anyone passing in front.
    halo = patch('handSignal', rect(512, 700, 22, 22), 0xffac43, 1)
    halo.rotation.x = Math.acos(sin)
    halo.scale.z = sin
    Object.assign(halo.material, { depthTest: true, stencilWrite: false, blending: AdditiveBlending })
    reflection = patch('amberTrace', rect(512, 700, 28, 41), 0xffb955, 1)
    shadow = patch('guardTrace', rect(375, 245, 41, 44), 0x0a1c21, 1)
  }
  // The reflection, halo and cloth all sample the same moving lens.
  const lamp = light && { position: lens, color: light.color, range: light.distance || 48, power: 0, signal: true }
  const cloth = windsock(scene, patch, rect, glass)
  function update(greenLamp, reduced) {
    cloth(reduced)
    glass.visible = paving.visible = !!greenLamp
    if (!light) return
    halo.visible = reflection.visible = shadow.visible = lantern.parent.visible && lantern.visible
    lantern.localToWorld(lens.set(0, -3, 6.3))
    halo.position.copy(lens)
    halo.position.y += 2 * sin
    halo.position.z += 2 * cos
    reflection.position.set(lens.x, 0, lens.z + lens.y * cos / sin)
    const power = light.intensity / 240
    lamp.power = halo.visible ? power : 0
    halo.material.uniforms.amount.value = power
    reflection.material.uniforms.amount.value = power * (1 - Math.min(0.62, lens.y / 85))
  }
  return { update, lamp }
}
