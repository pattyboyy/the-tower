import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

test('Tap an open threshold and use the keyboard to return through the door', async ({ page }) => {
  test.setTimeout(65000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('/')
  const exit = page.locator('#passage')
  await expect(exit).toHaveAccessibleName('Go to Hallway')
  await exit.tap()
  await expect(page.locator('h1')).toHaveText('Hallway', { timeout: 30000 })
  await expect(page.locator('#game')).not.toHaveClass(/crossing/)
  await expect(page.locator('.passage')).toHaveCount(5)
  await expect(page.locator('.passage[title], .passage span')).toHaveCount(0)
  await page.locator('#eye').tap()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#elevator')).toBeFocused()
  await expect(page.locator('#elevator')).toBeInViewport()
  await page.keyboard.press('ArrowRight')
  await expect(exit).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toHaveText('Apartment 4B', { timeout: 20000 })
  expect(errors).toEqual([])
})
