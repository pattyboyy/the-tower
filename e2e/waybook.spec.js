import { test, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { crossings } from '../src/crossings.js'

test.use({ hasTouch: true, viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' })

test('Routes stays reachable by touch and keyboard with a full pocket guide', async ({ page }) => {
  test.setTimeout(90000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.addInitScript(
    (routes) => localStorage.setItem('apartment-4b.v1', JSON.stringify({ routes })),
    crossings.filter((c) => !c.signed).map((c) => c.id),
  )
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/')
  await expect(page.locator('.passage').first()).toBeVisible({ timeout: 60000 })
  const routes = page.locator('#routes')
  const panel = page.locator('#panel')
  const summary = panel.locator('summary')
  await routes.tap()
  await expect(panel.locator('#close')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(summary).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(panel.locator('.route-row')).toHaveCount(crossings.length)
  const last = panel.locator('.route-row').last()
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport({ ratio: 0.95 })
  await expect(panel.locator('.choice').last()).toBeInViewport({ ratio: 0.99 })
  for (const target of [panel, panel.locator('.route-sheet')]) {
    expect(await target.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  }
  await panel.locator('.choice').last().tap()
  await expect(panel).toBeHidden()
  await routes.focus()
  await page.keyboard.press('r')
  await expect(panel.locator('details')).not.toHaveAttribute('open', '')
  await page.keyboard.press('Escape')
  await expect(routes).toBeFocused()
  expect(errors).toEqual([])
})
