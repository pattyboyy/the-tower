import { test, expect } from '@playwright/test'

test('Walk, investigate, change floors, solve the phrase and reload', async ({ page }) => {
  // Walks are slower on a busy machine under software rendering: at three or
  // four frames a second the stairs alone can take twenty seconds.
  test.setTimeout(180000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page.locator('#eye').click()
  await page.keyboard.press('0')
  await expect(page.locator('.mark.named')).toHaveCount(8)
  await page.keyboard.press('Tab')
  const panel = page.locator('#panel')
  async function inspect(name, expected) {
    await page.getByRole('button', { name, exact: true }).dblclick()
    await expect(panel).toBeVisible({ timeout: 45000 })
    await expect(panel.locator('h2')).toHaveText(name)
    await page.keyboard.press('1')
    await expect(panel).toContainText(expected)
    if (name === 'Dinner for two') {
      await page.keyboard.press('1')
      await expect(panel).toContainText(/Success|Failure/)
    }
    await page.keyboard.press('Escape')
  }
  await inspect('Dinner for two', 'Journal updated')
  await inspect('Portable television', 'Journal updated')
  await inspect('Upright piano', '2 of 3 notes found')
  await expect(page.locator('#level')).toHaveText('Upper floor')
  await inspect('Rain-streaked window', 'Journal updated')
  await inspect('Upright piano', 'Task complete: Three notes')
  await inspect('Green refrigerator', '+1 Health')
  await expect(page.locator('#level')).toHaveText('Lower floor')
  await page.reload()
  await page.locator('#journal').click()
  await expect(panel).toContainText('Three notes')
  await expect(panel).toContainText('Two tickets')
  expect(errors).toEqual([])
})

test('An object caption stays inside the screen without shifting its diamond', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 375, height: 669 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?open')
  const mark = page.getByRole('button', { name: 'Green refrigerator', exact: true })
  await expect(mark).toBeInViewport({ timeout: 45000 })
  await mark.hover({ timeout: 45000 })
  const label = mark.locator('.caption')
  await expect(label).toHaveCSS('opacity', '1')
  const target = await mark.boundingBox()
  const box = await label.boundingBox()
  const center = target.x + target.width / 2
  expect(box.x).toBeGreaterThanOrEqual(7)
  expect(box.x + box.width).toBeLessThanOrEqual(368)
  expect(center).toBeGreaterThan(box.x)
  expect(center).toBeLessThan(box.x + box.width)
  expect(box.y + box.height).toBeLessThan(target.y)
})

test('The cat call points at the moving cat and leaves with the other highlights', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/?open')
  await page.locator('#eye').click({ timeout: 45000 })
  const call = page.getByRole('button', { name: /Call cat/i })
  await expect(call).toBeInViewport({ ratio: 1, timeout: 30000 })
  const pointer = await call.evaluate(button => {
    const box = button.getBoundingClientRect()
    const tip = getComputedStyle(button, '::after')
    const x = box.left + button.clientLeft + parseFloat(tip.left) + parseFloat(tip.width) / 2
    return Math.abs(x - parseFloat(button.style.left))
  })
  expect(pointer).toBeLessThan(1)
  await page.keyboard.press('k')
  await page.keyboard.press('Tab')
  await expect(call).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('#eye').click()
  await expect(page.locator('#eye')).toHaveAttribute('aria-pressed', 'true')
  await expect(call).toBeHidden()
})
