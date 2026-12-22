import { Vector3, Vector4 } from 'three'
import { sin } from './navigation.js'

// Anchor the wash to the moving props in this scene. Sample the actual
// pose, including the held pose when the player requests reduced motion.
export function bindShore(scene, uniforms) {
  const ball = scene.getObjectByName('Beach ball')
  const soles = []
  scene.traverse(node => {
    if (node.name === 'Shore contact') soles.push(node)
  })
  const point = new Vector3()
  const shade = new Vector3(-1000, 0, 0)
  const shoes = Array.from({ length: 4 }, () => new Vector4(-1000, 0, 0, 1))
  uniforms.ballOverSand = { value: shade }
  uniforms.soles = { value: shoes }
  return () => {
    if (ball) {
      ball.getWorldPosition(point)
      shade.set(point.x + 512, point.z * sin + 700, point.y)
    }
    for (let i = 0; i < soles.length && i < shoes.length; i++) {
      const sole = soles[i]
      sole.getWorldPosition(point)
      const yaw = sole.parent.rotation.y + sole.rotation.z
      shoes[i].set(point.x + 512, point.z * sin + 700, Math.sin(yaw), Math.cos(yaw))
    }
  }
}
