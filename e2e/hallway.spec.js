import { test, expect } from '@playwright/test'
import { focusY, overviewScale } from '../src/framing.js'
import { locations } from '../src/locations.js'

test('Exit Apartment 4B, cross the hallway in both directions and return', async ({ page }) => {
  test.setTimeout(90000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const door = page.locator('#passage'),
    destination = page.locator('#destination')
  await expect(door).toBeVisible()
  // Set a custom follow zoom before crossing the threshold.
  await page.mouse.wheel(0, -80)
  await expect(door).toBeInViewport()
  await expect(door).toHaveText('')
  await expect(door).toHaveAccessibleName('Go to Hallway')
  await expect(door).not.toHaveAttribute('title')
  // A corner of the bounding box is bare floor, outside the sloping threshold.
  const edge = await door.boundingBox()
  await page.mouse.move(edge.x + 3, edge.y + 3)
  expect(await door.evaluate((b) => b.matches(':hover'))).toBe(false)
  await door.hover()
  expect(await door.evaluate((b) => b.matches(':hover'))).toBe(true)
  await door.dblclick()
  await expect(page.locator('h1')).toHaveText('Hallway', { timeout: 15000 })
  await expect(page.locator('#markers')).toBeHidden()
  await expect(door).toHaveAccessibleName('Go to Apartment 4B')
  await expect(page.locator('#elevator')).not.toBeInViewport({ ratio: 0.5 })
  // The same zoom now applies to the hallway's differently scaled art.
  const scale = (800 / (620 * locations.hall.playerScale)) * Math.exp(80 * 0.0013)
  await expect
    .poll(async () => {
      const box = await door.boundingBox()
      return Math.abs(
        box.y + box.height / 2 - (400 + (357.5 - focusY(691 / 1.5, locations.hall.playerScale)) * scale),
      )
    })
    .toBeLessThan(1)
  await page.keyboard.press('0')
  let px = 558,
    py = 691
  async function run(x, y) {
    // The full-room view fits the farther edge on each axis, in 1458 x 972 survey units.
    const cy = focusY(py / 1.5, locations.hall.playerScale) * 1.5
    const scale = overviewScale(locations.hall.camera, px / 1.5, cy / 1.5, 1280, 800) / 1.5
    await page.mouse.dblclick(640 + (x - px) * scale, 400 + (y - cy) * scale)
    px = x
    py = y
    // The ring is drawn by pseudo-elements on a zero-size positioning anchor.
    await expect(destination).toHaveCSS('display', 'block')
    await expect(destination).toHaveCSS('display', 'none', { timeout: 22000 })
    await expect(page.locator('#panel')).toBeHidden()
  }
  await run(180, 840)
  await run(1237, 357)
  await run(190, 854)
  await door.dblclick()
  await expect(page.locator('h1')).toHaveText('Apartment 4B', { timeout: 12000 })
  await expect(page.locator('#level')).toHaveText('Lower floor')
  await expect(page.locator('#markers')).toBeVisible()
  expect(errors).toEqual([])
})
