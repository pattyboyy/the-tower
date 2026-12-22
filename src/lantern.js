import { Vector3 } from 'three'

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

// Both the staves and Olaf's clothes see the same lamp. Read its transform
// after the handoff to the firkin so the light stays with the glass.
export function inspectionLight(scene, { patch, rect }) {
  const bulb = scene.getObjectByName('Inspection flame')
  if (!bulb) return null
  const head = scene.getObjectByName('Mallet head')
  const spill = patch('lantern', rect(512, 700, 82, 74), 0xffa143, 0)
  const shadow = patch('knock', rect(512, 700, 18, 14), 0x170c07, 0)
  const position = new Vector3()
  const lamp = {
    position, range: bulb.distance, color: bulb.color, power: 0,
    update() {
      bulb.getWorldPosition(position)
      lamp.power = bulb.intensity / 246
      spill.position.copy(position)
      spill.material.uniforms.amount.value = lamp.power * 0.49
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
