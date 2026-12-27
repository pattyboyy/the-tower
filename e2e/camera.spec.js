import { test, expect } from '@playwright/test'

test('Frame the player during movement, off-center zoom, drag and resize', async ({ page }) => {
  await page.goto('/')
  const door = page.locator('#passage')
  await expect(door).toBeVisible()
  // The threshold is centered at (474,925) and the player starts at (449,781).
  // A fixed landmark lets us check the exact offset of the camera from the player.
  async function checkFrame(dx, dy, scale) {
    const { width, height } = page.viewportSize()
    await expect
      .poll(async () => {
        const box = await door.boundingBox()
        return Math.hypot(
          box.x + box.width / 2 - width / 2 - dx * scale,
          box.y + box.height / 2 - height / 2 - dy * scale,
        )
      })
      .toBeLessThan(1)
  }
  const scale = 800 / 620
  await checkFrame(25, 196, scale)
  await page.mouse.move(320, 375)
  await page.mouse.down()
  await page.mouse.move(400, 310, { steps: 5 })
  await page.mouse.up()
  await page.keyboard.press('ArrowRight')
  await checkFrame(25, 196, scale)
  await expect(page.locator('#destination')).toHaveCSS('display', 'none')
  await page.mouse.wheel(0, 240)
  await checkFrame(25, 196, scale * Math.exp(-240 * 0.0013))
  await page.keyboard.press('0')
  await checkFrame(25, 196, 400 / (524 + 209))
  await page.keyboard.press('Space')
  await checkFrame(25, 196, scale)
  // Running must preserve the first click's destination as the floor moves.
  await page.mouse.dblclick(640 + 11 * scale, 400 + 151 * scale, { delay: 70 })
  await expect(page.locator('#destination')).toHaveCSS('display', 'block')
  await expect(page.locator('#destination')).toHaveCSS('display', 'none', { timeout: 10000 })
  await checkFrame(14, 97, scale)
  await page.setViewportSize({ width: 390, height: 844 })
  await checkFrame(14, 97, (390 * 1.35) / 620)
})

test('The enamel centre follows the selected floor point in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#passage')).toBeVisible()
  await page.mouse.click(640 + 11 * 800 / 620, 400 + 151 * 800 / 620)
  const mark = page.locator('#destination')
  await expect(mark).toHaveCSS('display', 'block')
  // Sample after the scene draws, before the browser clears the WebGL buffer.
  const samples = await mark.evaluate(async (anchor) => {
    const gl = document.querySelector('#scene').getContext('webgl2')
    const pixels = new Uint8Array(5 * 5 * 4)
    const counts = []
    for (let frame = 0; frame < 3; frame++) {
      await new Promise(requestAnimationFrame)
      const { x, y } = anchor.getBoundingClientRect()
      const cx = Math.floor(x * gl.drawingBufferWidth / innerWidth)
      const cy = Math.floor((1 - y / innerHeight) * gl.drawingBufferHeight)
      gl.readPixels(cx - 2, cy - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      let teal = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 1] > pixels[i] + 35 && pixels[i + 2] > pixels[i] + 20) teal++
      }
      counts.push(teal)
    }
    return counts
  })
  for (const count of samples) expect(count).toBeGreaterThan(3)
  await expect(mark).toHaveCSS('display', 'none', { timeout: 22000 })
})
