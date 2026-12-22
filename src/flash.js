import { AdditiveBlending, Vector3 } from 'three'
import { sin, cos } from './navigation.js'

// Use the flash gun as the single clock and aim for the print, the lens
// and the people. It rolls with the bracket during the portrait take.
export function studioFlash(scene, { patch, rect }) {
  const bulb = scene.getObjectByName('Camera flash')
  if (!bulb) return null
  const lens = patch('flashGlass', rect(512, 700, 29, 29), 0xfff4dd, 0)
  lens.rotation.x = Math.acos(sin)
  lens.scale.z = sin
  Object.assign(lens.material, { depthTest: true, stencilWrite: false, blending: AdditiveBlending })
  const pool = patch('flashFloor', rect(512, 700, 158, 158 * sin), 0xffebd1, 0)
  const position = new Vector3(), axis = new Vector3()
  const flash = {
    position, axis, color: bulb.color, range: bulb.distance, power: 0,
    update(reduced) {
      flash.power = reduced ? 0 : bulb.intensity / 1150
      lens.visible = pool.visible = flash.power > 0
      if (!lens.visible) return
      bulb.getWorldPosition(position)
      bulb.getWorldDirection(axis)
      // The lamp projects a little beyond the lip of the dish. Put the
      // glint just in front of that lip, still occluded by passing figures.
      lens.position.copy(position).addScaledVector(axis, -1.8)
      lens.position.y += 4.2 * sin
      lens.position.z += 4.2 * cos
      lens.material.uniforms.amount.value = flash.power
      pool.position.copy(position).addScaledVector(axis, 54)
      pool.position.y = 0
      pool.material.uniforms.param.value = Math.atan2(axis.z, axis.x)
      pool.material.uniforms.amount.value = flash.power
    },
  }
  return flash
}
