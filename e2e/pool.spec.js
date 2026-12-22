import { test, expect } from '@playwright/test'
import { followScale, focusY, overviewScale } from '../src/framing.js'
import { locations } from '../src/locations.js'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

test('Ride the elevator and walk through the locker room to the bowling alley and back', async ({ page }) => {
  test.setTimeout(180000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  // This walks the tower, not the story, so every door is unlocked.
  await page.goto((process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/') + '?open')
  const title = page.locator('h1')
  await page.locator('#passage').dblclick()
  await expect(title).toHaveText('Hallway', { timeout: 15000 })
  await page.keyboard.press('0')
  await page.locator('#elevator').dblclick()
  await page.locator('#panel .choice').filter({ hasText: 'Indoor Pool' }).click({ timeout: 40000 })
  await expect(title).toHaveText('Indoor Pool', { timeout: 25000 })
  await expect(page.locator('#level')).toHaveText('Elevator landing')
  await expect(page.locator('#markers')).toBeHidden()
  const ring = page.locator('#destination')
  const lift = page.locator('#elevator')
  // Use the illuminated opening itself, below the landing.
  await page.mouse.dblclick(652, 575)
  await expect(title).toHaveText('Locker Room', { timeout: 25000 })
  await expect(page.locator('#markers')).toBeHidden()
  await page.keyboard.press('0')
  await page.getByRole('button', { name: 'Go to Bowling Alley' }).dblclick()
  await expect(title).toHaveText('Bowling Alley', { timeout: 20000 })
  await expect(page.locator('#markers')).toBeHidden()
  await page.mouse.dblclick(425, 432)
  await expect(ring).toHaveCSS('display', 'block')
  await expect(ring).toHaveCSS('display', 'none', { timeout: 15000 })
  await page.getByRole('button', { name: 'Go to Locker Room' }).dblclick()
  await expect(title).toHaveText('Locker Room', { timeout: 15000 })
  await page.keyboard.press('0')
  await page.getByRole('button', { name: 'Go to Indoor Pool' }).dblclick()
  await expect(title).toHaveText('Indoor Pool', { timeout: 20000 })
  await expect(page.locator('#level')).toHaveText('Pool deck')
  // Walk across the rug, starting just outside the locker room.
  const deckScale = followScale(locations.pool.playerScale, 1280, 800)
  const deckY = focusY(550, locations.pool.playerScale)
  await page.mouse.dblclick(640 + (709 - 725) * deckScale, 400 + (537 - deckY) * deckScale)
  await expect(ring).toHaveCSS('display', 'block')
  await expect(ring).toHaveCSS('display', 'none', { timeout: 20000 })
  await expect(page.locator('#level')).toHaveText('Pool deck')
  await expect(lift).toBeInViewport()
  await page.keyboard.press('0')
  await expect(lift).toBeInViewport({ ratio: 1 })
  let px = 709,
    py = 537
  const run = async (x, y, level) => {
    const cy = focusY(py, locations.pool.playerScale)
    const scale = overviewScale(locations.pool.camera, px, cy, 1280, 800)
    await page.mouse.dblclick(640 + (x - px) * scale, 400 + (y - cy) * scale)
    px = x
    py = y
    await expect(ring).toHaveCSS('display', 'block')
    await expect(ring).toHaveCSS('display', 'none', { timeout: 30000 })
    await expect(page.locator('#level')).toHaveText(level)
  }
  // The cap must not snap to the steps. Pick the adjacent tread to climb.
  const overview = overviewScale(locations.pool.camera, px, focusY(py, locations.pool.playerScale), 1280, 800)
  await page.mouse.dblclick(
    640 + (842 - px) * overview,
    400 + (558 - focusY(py, locations.pool.playerScale)) * overview,
  )
  await expect(ring).toHaveCSS('display', 'none')
  await run(846, 558, 'Stairwell')
  await run(407, 519, 'Pool deck')
  await run(560, 944, 'Pool deck')
  await page.keyboard.press('Space')
  await expect(lift).not.toBeInViewport()
  await page.keyboard.press('0')
  await page.locator('#elevator').dblclick()
  await page.locator('#panel .choice').filter({ hasText: 'Hallway' }).click({ timeout: 40000 })
  await expect(title).toHaveText('Hallway', { timeout: 40000 })
  await expect(page.locator('#passage')).toHaveAccessibleName('Go to Apartment 4B')
  expect(errors).toEqual([])
})
