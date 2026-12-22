import { test, expect } from '@playwright/test'
test('Enter the west hallway door, climb to the library gallery and walk back', async ({ page }) => {
  // A full two-way trip has 18 rung transfers per direction. Software
  // WebGL can advance the capped animation clock well below real time.
  test.setTimeout(135000)
  await page.goto('/')
  await page.locator('#passage').dblclick()
  const go = page.getByRole('button', { name: 'Go to Library' })
  await expect(go).toBeVisible({ timeout: 15000 })
  await go.dblclick()
  await expect(page.locator('h1')).toHaveText('Library', { timeout: 15000 })
  await expect(page.locator('#markers')).toBeHidden()
  await page.mouse.dblclick(630, 28)
  const level = page.locator('#level')
  await expect(level).toHaveText('Gallery ladder', { timeout: 10000 })
  await expect(level).toHaveText('Upper gallery', { timeout: 38000 })
  await expect(page.locator('#destination')).toHaveCSS('display', 'none', { timeout: 10000 })
  await page.keyboard.press('0')
  await page.getByRole('button', { name: 'Go to Hallway' }).dblclick()
  await expect(page.locator('h1')).toHaveText('Hallway', { timeout: 55000 })
  await expect(go).toBeVisible()
})
