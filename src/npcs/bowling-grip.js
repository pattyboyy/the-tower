import { Vector3, Quaternion, Matrix4 } from 'three'
import { ease, windowed } from './workshop.js'

// Each entry gives the surface normal at the centre of the palm and
// the direction back to the elbow. Build an orthogonal frame once, then
// turn the hand around the ball without travelling through its centre.
function arc(side, marks) {
  const poses = marks.map(([time, x, y, z, u, v, w]) => {
    const X = new Vector3(x, y, z).normalize().multiplyScalar(side)
    const Z = new Vector3().crossVectors(X, new Vector3(u, v, w)).normalize()
    const Y = new Vector3().crossVectors(Z, X)
    return [time, new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(X, Y, Z))]
  })
  const rotation = new Quaternion(),
    offset = new Vector3()
  return (t) => {
    let i = 1
    while (i < poses.length - 1 && t > poses[i][0]) i++
    const [start, from] = poses[i - 1],
      [end, to] = poses[i]
    rotation.slerpQuaternions(from, to, ease(t, start, end))
    offset.set(side * 8.94, 0, 0).applyQuaternion(rotation)
    return { rotation, offset }
  }
}

const throwHand = arc(-1, [
  [6.22, 1, 7, -3, 15, 12, 3],
  [6.9, 1, 8, -2, 18, 5, -2],
  [7.62, -3, 7, -3, 6, 2, -19],
  [8.61, -6, 6, -2, -17, 0, -16],
  [9.74, -6, 6, -2, -17, 0, -16],
  [10.38, -4, 6, -5, -5, 8, -21],
  [10.97, -4, 7, 3, 0, 12, 17],
  [11.39, -4, 7, 3, 0, 12, 17],
  [11.81, -3, 6, -5, 0, 17, 11],
  [12, -2, 7, -5.4, -2, 20, 7],
])
const support = arc(1, [
  [6.22, -8, -2, 1, -13, 15, 8],
  [6.9, -6, -5, 4, -7, 12, 14],
  [7.48, 2, -6, 6, 5, 3, 19],
  [8.55, 7, -5, 2, 17, 1, -12],
])
const release = throwHand(12).rotation.clone()
const axis = new Vector3(1, 0, 0)

// The middle and ring fingers enter the holes. The outside fingers and
// the supporting hand stay on the lacquer.
function pads(side) {
  return [-2.48, -0.85, 0.85, 2.48].map((z, i) => {
    const y = [-4.06, -4.72, -4.72, -4.59][i]
    const r = side < 0 && (i === 1 || i === 2) ? 6.68 : 7.94
    return new Vector3(side * (Math.sqrt(r * r - z * z - y * y) - 8.94), y, z)
  })
}
const rightPads = pads(-1),
  leftPads = pads(1)

export function drill(ball, ink) {
  for (const [y, z] of [
    [-4.72, -0.85],
    [-4.72, 0.85],
    [0.25, 2.6],
  ]) {
    const x = -Math.sqrt(7.48 ** 2 - y * y - z * z)
    ball.oval(ink, x, y, z, 0.81, 0.81, 0.81)
  }
  ball.userData.release = release
}

export function bowlingGrip(t) {
  const right = throwHand(t < 3 ? 12 : t)
  const left = support(t)
  const load = t < 3 ? 1 - ease(t, 0, 0.23) : ease(t, 5.48, 5.96)
  const brace = windowed(t, 5.51, 6.04, 9.74, 10.28)
  return {
    offset: right.offset,
    spin(ball, radius) {
      if (t < 3) ball.quaternion.setFromAxisAngle(axis, (t * 130) / radius).multiply(release)
      else {
        ball.quaternion.copy(right.rotation)
        if (t < 5.67)
          ball.quaternion.premultiply(
            new Quaternion().setFromAxisAngle(axis, -2.7 * (1 - ease(t, 4.96, 5.67))),
          )
      }
    },
    aim(side, base, center) {
      const amount = side < 0 ? load : brace
      if (!amount || t < 3) return base
      const v = side < 0 ? right.offset : left.offset
      return base.map((n, i) => n + amount * (center[i] + v.getComponent(i) - n))
    },
    turn(side, hand) {
      hand.quaternion.slerp(side < 0 ? right.rotation : left.rotation, side < 0 ? load : brace)
    },
    fingers(hands) {
      if (load === 1) hands[0].targets = rightPads
      if (brace === 1) hands[1].targets = leftPads
    },
  }
}
