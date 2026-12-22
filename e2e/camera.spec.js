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
