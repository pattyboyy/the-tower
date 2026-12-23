import { Euler, Quaternion, Vector3 } from 'three'
import { box, ease, gold, grip, ink, ivory, keys, lerp, sin, windowed } from './workshop.js'

// Keep the card, the pencil point and both hand targets in the same
// moving frame as he turns away from the lane. The ruled side faces up.
export function scoreCard(part, root, body) {
  const card = part(root, 'Lane four • score card')
  const pencil = part(root, 'Scoring pencil')
  box(card, 0x6b251e, 0, -0.48, 0, 16.3, 0.65, 11.8)
  box(card, ivory, 0, 0, 0, 15.7, 0.54, 11.3)
  box(card, 0xbe4025, 0, 0.32, 4.55, 15.7, 0.15, 1.58)
  for (let x = -7; x <= 7; x += 2) box(card, 0x42707a, x, 0.3, -0.48, 0.13, 0.09, 8.4)
  for (const z of [-4.6, -1.65, 1.15, 3.7]) box(card, 0x42707a, 0, 0.3, z, 14, 0.1, 0.13)
  for (const x of [-6, -4, -2, 0, 2]) {
    card.stroke(ink, [[x - 0.38, 0.39, 2], [x + 0.36, 0.39, 3.09]], 0.16)
  }
  // Sharpened cedar, yellow lacquer, ferrule and rubber.
  pencil.loft(ink, [[0, 0.06, 0.06], [0.53, 0.23, 0.23]], 6)
  pencil.loft(0xf5c587, [[0.51, 0.23, 0.23], [1.65, 0.66, 0.66]], 6)
  pencil.loft(0xf49c1d, [[1.63, 0.66, 0.66], [10, 0.66, 0.66]], 6)
  pencil.loft(ivory, [[9.6, 0.69, 0.69], [10.6, 0.69, 0.69]], 8)
  pencil.loft(0xe24729, [[10.6, 0.65, 0.65], [11.7, 0.56, 0.56]], 8)

  const trim = (x, y, h = 0.55) => [x, y, body.chest(x, y) + h]
  body.stroke(0x08404b, [trim(3, 20), trim(3, 12), trim(7, 10.6), trim(11, 12), trim(11, 20)], 0.31)
  body.stroke(ivory, [trim(3, 20), trim(7, 20.4), trim(11, 20.9)], 0.42)
  for (const x of [5, 7, 9]) {
    const y = x === 7 ? 13.9 : 13.1
    body.oval(gold, ...trim(x, y + 1), 0.72, 1.32, 0.46)
    body.oval(ivory, ...trim(x, y + 2.7), 0.43, 0.89, 0.39)
  }
  const right = new Quaternion().setFromEuler(new Euler(0, Math.PI, Math.PI / 2, 'ZYX'))
  const left = new Quaternion().setFromEuler(new Euler(0, 0, -Math.PI / 2))
  const rotation = new Quaternion()
  const aim = new Vector3()
  const wrist = new Vector3()
  const pocket = new Vector3(...trim(5, 20.4, 0.69))
  const clip = new Quaternion().setFromEuler(new Euler(0.22, 0, -0.09))

  return (t, reaction, head) => {
    const reach = windowed(t, 2.09, 2.72, 4.48, 4.9)
    // Only the cap shows above the pocket when he bowls.
    const draw = windowed(t, 2.62, 3.04, 4.13, 4.55)
    card.visible = t > 2.69 && t < 4.51
    pencil.quaternion.copy(body.quaternion).multiply(clip)
    pencil.position.copy(pocket).applyQuaternion(body.quaternion).add(body.position)
    pencil.position.add(aim.set(0, -8.55, 0).applyQuaternion(pencil.quaternion))
    if (!reach) return null
    const out = windowed(t, 2.69, 3.16, 4.08, 4.51)
    const writing = windowed(t, 2.92, 3.24, 4.05, 4.35)
    const [x, y, z] = keys(t, [
      [2.69, 7, 19, 9], [2.86, 6, 25, 14], [3.16, 2, 17, 23],
      [3.65, 2, 17.6, 24], [4.08, 2, 17, 23], [4.34, 6, 25, 14], [4.51, 7, 19, 9],
    ])
    card.position.set(x, y, z).applyQuaternion(body.quaternion).add(body.position)
    card.rotation.set(lerp(1.56, 0.09, out), 0.12 * out, 0.25 * out, 'YXZ')
    card.quaternion.premultiply(body.quaternion)
    card.scale.set(0.5 + 0.5 * out, 1, 0.07 + 0.93 * out)
    const [u, lift, v] = keys(t, [
      [2.69, -4, 1, 0], [3.04, -4, 2, -1], [3.19, -3, 0, -0.9],
      [3.44, 0, 0, 0.6], [3.57, 0, 1.4, -0.3], [3.67, 1, 0, -1],
      [3.96, 3.4, 0, 0.55], [4.13, 1, 2, 0], [4.51, -4, 1, 0],
    ])
    aim.set(...grip(card, u, 0.39 + lift, v + 0.32 * writing * sin(45 * t)))
    pencil.position.lerp(aim, draw)
    rotation.setFromEuler(new Euler(-0.15, 0, 0.52 + 0.09 * sin(14 * t))).premultiply(card.quaternion)
    pencil.quaternion.slerp(rotation, out)
    wrist.set(0, 12, 0).applyQuaternion(pencil.quaternion).add(pencil.position)
    wrist.add(aim.set(-5, -1, 3.4).applyQuaternion(body.quaternion))
    reaction.focus *= 1 - reach
    head.rotation.x += 0.46 * reach
    head.rotation.y *= 1 - reach
    return {
      reach,
      point(s) {
        if (s > 0) return grip(card, 9.2, -3.45, 0)
        aim.set(-4.6, 5.4, 0.45).applyQuaternion(card.quaternion).add(pencil.position)
        return aim.lerp(wrist, 1 - out).toArray()
      },
      turn(s, hand) {
        rotation.copy(s > 0 ? card.quaternion : body.quaternion).multiply(s > 0 ? left : right)
        hand.quaternion.slerp(rotation, reach)
      },
    }
  }
}
