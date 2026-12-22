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
