import { windsock } from './squall.js'
import { Vector3, AdditiveBlending } from 'three'
import { sin, cos } from './navigation.js'

// Invert the guard through the paving after the pose has settled. Use the
// actual ends of the case and the rolled flag so the straps and selvage
// come round with her when she turns to answer the signal.
function guardImage(lantern, patch) {
  const root = lantern.parent
  const shoes = root.children.filter((part) => part.name === 'Shoe')
  const knees = root.children.filter((part) => part.name === 'Shin')
  const coat = root.getObjectByName('Torso')
  const casework = root.getObjectByName('Leather inspection case')
  const flag = root.getObjectByName('Rolled green flag')
  const points = new Float32Array(28)
  patch.material.uniforms.guard = { value: points }
  if (!coat || !casework || !flag || shoes.length !== 2 || knees.length !== 2) {
    patch.visible = false
    return
  }
  const v = new Vector3()
  function mark(i, joint, y, z) {
    joint.localToWorld(v.set(0, y, z))
    points[2 * i] = 512 + v.x
    points[2 * i + 1] = 700 + v.z * sin + v.y * cos
  }
  return (visible) => {
    patch.visible = visible
    if (!visible) return
    for (let i = 0; i < 2; i++) {
      mark(3 * i, shoes[i], -4, -3)
      mark(3 * i + 1, shoes[i], -4, 9)
      mark(3 * i + 2, knees[i], 0, 0)
    }
    mark(6, coat, -18, 0)
    mark(7, coat, 22, 0)
    mark(8, casework, 0, -9)
    mark(9, casework, 0, 9)
    mark(10, flag, -27, 0)
    mark(11, flag, 18, 0)
    mark(12, casework, 12, 0)
    mark(13, lantern, 12, 0)
  }
}

// The glass above the windsock is separate from the guard's amber hand lamp.
// Follow the rim in the painting. The click target is wider and lower.
export function platformLights(scene, { patch, rect }) {
  const green = 0x54ffab
  const glass = patch('ferryGlass', rect(469.25, 132.25, 63, 63), green, 1)
  const paving = patch('ferryPaving', rect(489, 281, 171, 65, 27), green, 1)
  const lantern = scene.getObjectByName('Departure signal')
  const light = lantern?.children.find((child) => child.isPointLight)
  const lens = new Vector3()
  let halo, reflection, mirror
  if (light) {
    // Centre the local quads at world zero. Tip the halo towards the camera
    // and depth-test it against the hand and anyone passing in front.
    halo = patch('handSignal', rect(512, 700, 22, 22), 0xffac43, 1)
    halo.rotation.x = Math.acos(sin)
    halo.scale.z = sin
    Object.assign(halo.material, { depthTest: true, stencilWrite: false, blending: AdditiveBlending })
    reflection = patch('amberTrace', rect(512, 700, 28, 41), 0xffb955, 1)
    mirror = guardImage(lantern, patch('guardTrace', rect(374, 247, 46, 49), 0x081627, 1))
  }
  // The reflection, halo and cloth all sample the same moving lens.
  const lamp = light && { position: lens, color: light.color, range: light.distance || 48, power: 0, signal: true }
  const cloth = windsock(scene, patch, rect, glass)
  function update(greenLamp, reduced) {
    cloth(reduced)
    glass.visible = paving.visible = !!greenLamp
    if (!light) return
    halo.visible = reflection.visible = lantern.parent.visible && lantern.visible
    mirror?.(halo.visible)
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
