import { MeshBasicMaterial, DoubleSide } from 'three'
import { world, point, cos } from './navigation.js'
import { Section } from './porter-mesh.js'

// These are the two post caps on the far rail of the painted pier.
// The cage, the glass halo and the return on the planks share a centre.
const posts = [[691.6, 466.6], [756.5, 486.6]]
const amber = 0xffb45c

export function pierFixtures(scene) {
  const brass = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })
  const housing = new Section(scene, brass, 'Pier lights')
  for (const [x, y] of posts) {
    const [u, , v] = world(point(x, y))
    // A small turned foot, brass guards and a vent in the enamel shade.
    function turn(color, rows) {
      housing.loft(color, rows.map(([h, r, shade]) => [h, r, r, v, shade, u]), 12, (p, a) => {
        const catchLight = Math.max(0, Math.cos(a + 0.68)) ** 12
        p[3] *= 0.74 + 0.22 * Math.cos(a) + 0.95 * catchLight
      })
    }
    turn(0x946339, [[-0.66, 0.67, 0.42], [0.38, 0.76, 1], [0.88, 2.3, 0.48], [1.28, 2.42, 1.32], [1.57, 2.04, 0.9]])
    turn(0xffdb81, [[1.52, 1.8, 0.56], [2.2, 1.97, 1.32], [3.59, 2.01, 3.12], [5.42, 1.88, 1.21], [5.8, 1.68, 0.6]])
    for (let i = 0; i < 5; i++) {
      const a = 2 * Math.PI * (i + 0.5) / 5
      const dx = Math.sin(a) * 2.17, dz = Math.cos(a) * 2.17
      housing.loft(0x674626, [[1.3, 0.16, 0.16, v + dz, 1, u + dx], [5.88, 0.16, 0.16, v + dz, 0.62, u + dx]], 4)
    }
    turn(0xd39551, [[5.57, 2.12, 1.36], [5.92, 2.76, 1.3], [6.07, 2.81, 0.53]])
    turn(0x35504b, [[6.07, 2.81, 0.7], [6.35, 2.5, 1.1], [7.15, 1.39, 0.8], [7.36, 0.76, 1.22]])
    turn(0x986532, [[7.3, 0.58, 0.61], [7.95, 0.58, 1.61], [8.02, 0.39, 1.55]])
  }
  housing.finish()
}

export function boardwalkLights({ lamp, patch, rect }) {
  for (const [x, y] of posts) {
    const lens = y - 3.6 * cos
    patch('pierLight', rect(x, lens, 92, 88), amber, 1)
    lamp(x, lens, 82, amber, 0.39, () => 1)
  }
}
