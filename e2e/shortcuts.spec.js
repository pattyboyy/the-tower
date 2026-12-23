import { test, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { locations } from '../src/locations.js'

test('Walk the pipe stairs and uncover both ends of the linen hoist', async ({ page }) => {
  test.setTimeout(360000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.setViewportSize({ width: 920, height: 620 })
  // This walks the tower, not the story, so every door is unlocked.
  await page.goto((process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/') + '?open')
  const button = (name) => page.getByRole('button', { name, exact: true })
  const arrived = async (key) => {
    await expect(page.locator('h1')).toHaveText(locations[key].title, { timeout: 55000 })
    await expect(page.locator('#game')).not.toHaveClass(/crossing/)
  }
  const go = async (key, via = 'Go to ') => {
    await page.keyboard.press('0')
    await button(via + locations[key].title).dblclick()
    await arrived(key)
  }
  await page.locator('#audio').click()
  await go('hall')
  await go('utility')
  await go('tunnel', 'Shortcut to ')
  await go('utility', 'Shortcut to ')
  await go('laundry')
  await page.keyboard.press('0')
  await page.keyboard.press('Tab')
  await button('Investigate Linen hoist').dblclick()
  const panel = page.locator('#panel')
  await expect(panel).toContainText('Both entrances', { timeout: 55000 })
  await expect(panel.locator('.passage-end b')).toHaveText(['4', '318'])
  await expect(panel.locator('[aria-current="location"]')).toContainText('Laundromat')
  await expect(panel.locator('#close')).toBeFocused()
  for (const [width, height] of [[320, 568], [568, 320], [667, 375], [844, 390], [920, 620]]) {
    await page.setViewportSize({ width, height })
    await expect(panel.locator('.choice').first()).toBeInViewport({ ratio: 0.99 })
    await expect(panel.locator('.choice').last()).toBeInViewport({ ratio: 0.99 })
  }
  await panel.locator('.choice').first().click()
  await arrived('linen')
  await go('laundry', 'Shortcut to ')
  await page.keyboard.press('r')
  await expect(panel).toContainText('7 / 20')
  await panel.locator('summary').click()
  await expect(panel.locator('.route-row')).toHaveCount(7)
  await expect(panel).toContainText('Hotel Laundry')
  await page.reload()
  await expect(page.locator('.passage').first()).toBeVisible({ timeout: 60000 })
  await page.keyboard.press('r')
  await expect(panel).toContainText('7 / 20')
  expect(errors).toEqual([])
})
