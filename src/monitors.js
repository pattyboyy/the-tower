import * as T from 'three'

// Keep four seconds per room in a circular atlas. Input is only the game's
// WebGL canvas, sampled before the frame is presented. UI is separate DOM.
const cols = 4,
  frames = cols * cols,
  width = 144,
  height = 96
export function monitors(canvas) {
  const library = []
  let current
  function enter(room) {
    if (current?.count) {
      const duplicate = library.findIndex((t) => t.name === current.name)
      if (duplicate !== -1) library.splice(duplicate, 1)[0].texture.dispose()
      library.unshift(current)
      if (library.length > 4) library.pop().texture.dispose()
    }
    current = null
    if (room.name === 'security') {
      const screens = room.scene.children.filter((m) => m.name === 'Atmosphere • crt')
      // Leave the other screens on their original fixed camera feeds.
      for (const [i, tape] of library.entries()) {
        const screen = screens[[5, 3, 8, 6][i]]
        screen.renderOrder = -4
        const u = screen.material.uniforms
        u.replay.value = tape.texture
        u.reelSize.value = tape.count
        u.first.value = tape.count === frames ? tape.write : 0
      }
      return
    }
    const sheet = document.createElement('canvas')
    sheet.width = width * cols
    sheet.height = height * cols
    const texture = new T.CanvasTexture(sheet)
    texture.generateMipmaps = false
    texture.minFilter = T.LinearFilter
    const ctx = sheet.getContext('2d', { alpha: false })
    current = { texture, ctx, name: room.name, next: 0, count: 0, write: 0 }
  }
  function sample(t, reduced) {
    if (!current || reduced || t < current.next) return
    const clip = current
    clip.next = t + 0.25
    const w = Math.min(canvas.width, (canvas.height * width) / height) * 0.39
    const h = (w * height) / width
    clip.ctx.drawImage(
      canvas,
      (canvas.width - w) / 2,
      (canvas.height - h) / 2,
      w,
      h,
      (clip.write % cols) * width,
      Math.floor(clip.write / cols) * height,
      width,
      height,
    )
    clip.write = (clip.write + 1) % frames
    clip.count = Math.min(frames, clip.count + 1)
    clip.texture.needsUpdate = true
  }
  return { enter, sample }
}
