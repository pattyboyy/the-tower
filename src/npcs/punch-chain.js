import { Matrix4, Vector3 } from 'three'
import { box, cos, gold, grip, PI, sin } from './workshop.js'

// The conductor's punch hangs from the belt even when Malte holds out his card.
// Lay out the alternating links at equal arc lengths on a hanging chain.
export function punchChain(root, body, punch, part) {
  const belt = [-6, 3.8, body.chest(-6, 3.8) + 0.94]
  const swivel = [1.56, -4.86, -10.6]
  box(body, 0x613325, -6, 3.8, belt[2] - 0.59, 2.12, 3.45, 1.25)
  body.oval(gold, ...belt, 0.85, 1.06, 0.57, 0, 8)
  punch.oval(gold, ...swivel, 0.72, 0.85, 0.71, 0, 8)
  const chain = part(root, 'Punch chain')
  const count = 16, length = 27
  // One mesh, with a common local frame for each little oval.
  for (let i = 0; i < count; i++) {
    chain.grid(9, 5, (row, col, a) => {
      const b = row * PI / 4
      const wire = 0.26 * cos(a)
      return chain.vertex(gold, (1.18 + wire) * cos(b), (0.61 + wire) * sin(b), 0.26 * sin(a))
    })
  }
  const along = new Vector3(), across = new Vector3(), face = new Vector3()
  const matrix = new Matrix4(), v = new Vector3()
  let link, normals
  return () => {
    const { position, normal } = chain.geometry.attributes
    const size = position.count / count
    link ??= position.array.slice(0, size * 3)
    normals ??= normal.array.slice(0, size * 3)
    const [x, y, z] = grip(body, ...belt)
    const [endX, endY, endZ] = grip(punch, ...swivel)
    const dx = endX - x, dy = endY - y, dz = endZ - z
    const span = Math.hypot(dx, dz)
    // Invert the catenary span relation. Across the measured throw the
    // swivel always stays short of the full length and clear of the belt.
    const ratio = Math.sqrt(length ** 2 - dy ** 2) / span
    let lo = 0, hi = 6
    for (let i = 0; i < 14; i++) {
      const k = (lo + hi) / 2
      if (Math.sinh(k) < k * ratio) lo = k
      else hi = k
    }
    const scale = span / (lo + hi)
    const start = Math.atanh(dy / length) - (lo + hi) / 2
    const offset = scale * Math.sinh(start)
    const low = y - Math.hypot(scale, offset)
    for (let i = 0; i < count; i++) {
      const s = offset + length * (i + 0.5) / count
      const h = (Math.asinh(s / scale) - start) * scale / span
      along.set(dx / span, s / scale, dz / span).normalize()
      across.set(-dz / span, 0, dx / span).applyAxisAngle(along, i % 2 ? PI / 4 : -PI / 4)
      face.crossVectors(along, across)
      matrix.makeBasis(along, across, face)
      matrix.setPosition(x + h * dx, low + Math.hypot(scale, s), z + h * dz)
      for (let j = 0; j < size; j++) {
        v.fromArray(link, j * 3).applyMatrix4(matrix)
        position.setXYZ(i * size + j, v.x, v.y, v.z)
        v.fromArray(normals, j * 3).transformDirection(matrix)
        normal.setXYZ(i * size + j, v.x, v.y, v.z)
      }
    }
    position.needsUpdate = normal.needsUpdate = true
    chain.geometry.computeBoundingSphere()
  }
}
