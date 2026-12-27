import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('The two dice settle on the stored check and stay still on a return visit', async ({ page }) => {
  test.setTimeout(180000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  if (process.env.TEST_OFFLINE) await page.context().setOffline(true)
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL('dist/Apartment 4B.html').href : '/')
  const panel = page.locator('#panel')
  const table = page.getByRole('button', { name: 'Dinner for two', exact: true })
  const savedRoll = () => page.evaluate(() => JSON.parse(localStorage.getItem('apartment-4b.v1')).rolls.table)
  const fronts = () =>
    panel.locator('.die .facet:first-child').evaluateAll((faces) => faces.map((face) => face.childElementCount))
  const motion = () =>
    panel.locator('.die').evaluateAll((dice) => dice.map((die) => getComputedStyle(die).animationName))

  // A shadow must land with its die, including the delayed second throw.
  const shadows = () => panel.locator('.pair').evaluate((pair) =>
    ['::before', '::after'].map((side) => {
      const style = getComputedStyle(pair, side)
      return [style.animationName, style.animationDuration, style.animationDelay]
    }),
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await table.dblclick()
  await expect(panel.locator('h2')).toHaveText('Dinner for two', { timeout: 45000 })
  await page.keyboard.press('1')
  const listen = panel.locator('.choice').filter({ hasText: 'Listen for footsteps' })
  await listen.focus()
  const odds = panel.locator('#odds b:visible, .choice .odds b:visible').first()
  await expect(odds).toBeVisible()
  const hits = await odds.locator('.throws path').last().getAttribute('d')
  await expect(odds).toHaveText(Math.round((100 * (hits.split('M').length - 1)) / 36) + '% Roll 7+')
  await listen.press('Enter')
  await expect(panel.locator('.equation')).toBeVisible()
  const roll = await savedRoll()
  expect(await fronts()).toEqual([roll.a, roll.b])
  await expect(panel.locator('.sum')).toHaveText(String(roll.a + roll.b + roll.stat))
  expect(await motion()).toEqual(['settle-die', 'settle-die'])
  const timing = await panel.locator('.die').evaluateAll((dice) =>
    dice.map((die) => {
      const style = getComputedStyle(die)
      return ['die-shadow', style.animationDuration, style.animationDelay]
    }),
  )
  expect(await shadows()).toEqual(timing)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await motion()).toEqual(['none', 'none'])
  expect((await shadows()).map(([name]) => name)).toEqual(['none', 'none'])

  await page.keyboard.press('Escape')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await table.press('Enter')
  await expect(panel.locator('.equation')).toBeVisible({ timeout: 45000 })
  expect(await motion()).toEqual(['none', 'none'])
  expect((await shadows()).map(([name]) => name)).toEqual(['none', 'none'])
  expect(await savedRoll()).toEqual(roll)
  expect(await fronts()).toEqual([roll.a, roll.b])
  expect(errors).toEqual([])
})
