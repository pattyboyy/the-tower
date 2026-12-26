import * as T from 'three'
import { cos, sin } from './navigation.js'

// The reel jackets sit just in front of the painted shelf. The camera
// sees their spines from below the top shelf and the desk lid from above.
function jacket(scene, name, x, y, w, h, draw) {
  const paper = document.createElement('canvas')
  paper.width = w * 10
  paper.height = h * 10
  const c = paper.getContext('2d')
  c.scale(10, 10)
  draw(c)
  const map = new T.CanvasTexture(paper)
  map.colorSpace = T.SRGBColorSpace
  const card = new T.Mesh(new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  const dy = 700 - y
  card.name = name
  card.rotation.x = -Math.asin(sin)
  card.position.set(x - 512, dy * cos - sin * 1650, -dy * sin - cos * 1650)
  card.renderOrder = -108
  scene.add(card)
  return card
}

function fill(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function spine(c, x, y, lean, stock, label, worn = false) {
  c.save()
  c.transform(1, -0.425, lean, 1, x, y)
  fill(c, '#150b09ab', -2, -35, 12, 36)
  // A little of the left face and folded top edge is visible between sleeves.
  c.save()
  c.transform(1, 0.75, 0, 1, 0, 0)
  fill(c, '#2f1812', -3.5, -35, 3.5, 35)
  fill(c, '#5d3528', -1.6, -35, 1, 35)
  c.restore()
  c.save()
  c.transform(1, 0, 1.33, 1, 0, -35)
  fill(c, '#391e15', 0, -2.7, 8.34, 2.7)
  fill(c, '#977157', 0.17, -0.73, 8.12, 0.54)
  c.restore()
  fill(c, '#311817', -0.54, -35.4, 9.46, 35.4)
  fill(c, stock, 0, -35, 8.37, 34.7)
  fill(c, '#f9c58879', 0.12, -34.8, 0.42, 34.1)
  fill(c, '#2b130a77', 7.67, -35, 0.66, 34.6)
  fill(c, '#e4c599', 1.02, -32, 6.1, 24.76)
  fill(c, '#88331c', 1.31, -31.8, 5.6, 2.31)
  c.save()
  c.translate(3.92, -18.3)
  c.rotate(-Math.PI / 2)
  c.fillStyle = '#301915'
  c.textAlign = 'center'
  c.font = 'bold 2.2px monospace'
  c.fillText(label, 0, 0.78, 20.2)
  c.restore()
  if (label !== 'STANDING ORDERS') {
    c.fillStyle = '#411a11'
    c.font = 'bold 1.55px monospace'
    c.textAlign = 'center'
    c.fillText('GALA', 4.12, -7.84, 5.44)
    c.fillText('S.V.', 4.12, -1.98, 5.44)
  }
  for (let i = 0; i < 65; i++)
    fill(c, '#47170028', 0.36 + ((i * 2.71) % 7.1), -34 + ((i * 7.31) % 33), 0.64, 0.52)
  fill(c, '#361810', 0.22, -5.6, 7.6, 0.54)
  fill(c, '#efb876', 0.31, -4.85, 7.46, 0.31)
  if (worn) {
    // Only the broadcast copy has been pulled out every night.
    for (let i = 0; i < 76; i++) {
      const d = 0.56 + 0.55 * Math.sin(i * 3.91)
      fill(c, '#fff1cecb', i % 2 ? 8.2 - d : 0, -34.83 + (i * 7.63) % 33.84, d, 0.81)
    }
    for (const end of [-35, -1.52]) {
      fill(c, '#f7e4c3', 0, end, 2.31, 1.46)
      fill(c, '#f3deba', 6.2, end, 2.12, 1.24)
    }
  }
  const shade = c.createLinearGradient(0, -35, 1, 0)
  shade.addColorStop(0, '#1e0909c9')
  shade.addColorStop(0.43, '#49180869')
  shade.addColorStop(0.91, '#fa550d3e')
  shade.addColorStop(1, '#240907ac')
  fill(c, shade, 0, -35, 8.43, 35)
  c.restore()
}

function sealed(c) {
  c.translate(6, 10)
  c.transform(1, -0.16, 0, 1, 0, 0)
  fill(c, '#150b0860', 10, 15, 33, 4.7)
  fill(c, '#150b08a0', 11, 15, 31, 3.83)
  c.save()
  c.transform(1, 1, 0, 1, 0, 0)
  fill(c, '#371813', 0, 0, 12.6, 5.4)
  fill(c, '#77331e', 0, 0, 12.6, 1.8)
  c.restore()
  fill(c, '#602519', 12.6, 12.56, 29.8, 5.4)
  fill(c, '#873925', 12.6, 12.56, 29.8, 2.08)
  fill(c, '#351211', 12.6, 14.58, 29.8, 0.61)
  fill(c, '#c18d54', 30, 12.55, 5.1, 5.4)
  c.transform(1, 0, 0.42, 0.42, 0, 0)
  const cover = c.createLinearGradient(0, 30, 22, 0)
  cover.addColorStop(0, '#b45732')
  cover.addColorStop(1, '#632719')
  fill(c, cover, 0, 0, 30, 30)
  fill(c, '#c6936c', 1.6, 4, 17.3, 19)
  fill(c, '#4a1d13', 2.8, 6, 14.7, 0.9)
  c.font = 'bold 2.9px monospace'
  c.fillStyle = '#391709'
  c.fillText('STANDING', 3, 11.2, 14.4)
  c.fillText('ORDERS', 3, 15.2, 14.4)
  c.fillText('MASTER', 3, 21, 13.4)
  fill(c, '#f8db929c', 0, 29.1, 30, 0.71)
  c.transform(1, 0, -0.09, 1, 20.1, 0)
  fill(c, '#efd08bc7', 0, 0, 5.1, 30)
  fill(c, '#fff1ca78', 0.31, 27.8, 4.2, 1.3)
}

export function reelShelf(scene) {
  jacket(scene, 'Winter Gala tapes', 215, 208, 56, 58, (c) => {
    fill(c, '#190b08aa', 15.8, 11, 11.8, 38)
    spine(c, 27.8, 48, -0.066, '#955431', 'BROADCAST', true)
    spine(c, 37.4, 44, -0.066, '#344342', 'MASTER')
  })
  const orders = jacket(scene, 'Standing orders', 207, 213, 26, 54, (c) =>
    spine(c, 9, 46, 0.058, '#9f3922', 'STANDING ORDERS'))
  orders.renderOrder++
  const box = jacket(scene, 'Taped lid', 332, 260.7, 54, 32, sealed)
  box.visible = false
  return (notices) => {
    box.visible = notices === 'struck'
    orders.visible = !box.visible
  }
}
