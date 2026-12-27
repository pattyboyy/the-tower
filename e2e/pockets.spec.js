import { expect, test } from '@playwright/test'
import { items } from '../src/items.js'

test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

test('A full inventory keeps every section and numbered action reachable across layouts', async ({ page }) => {
  test.setTimeout(120000)
  const kept = Object.keys(items).filter((id) => items[id].kind === 'kept')
  await page.addInitScript(
    (ids) => localStorage.setItem('apartment-4b.v1', JSON.stringify({ kept: ids, hands: ['pear'], desk: ['jug'] })),
    kept,
  )
  await page.goto('/?open')
  await page.waitForFunction(() => !!document.querySelector('#pockets').onclick, null, { timeout: 60000 })
  await page.keyboard.press('i')
  const panel = page.locator('#panel')
  const nav = panel.getByRole('navigation', { name: 'Inventory sections' })
  const choices = panel.locator('.choice')
  const resume = choices.first()
  const labels = await choices.allTextContents()
  await page.evaluate(() => document.fonts.ready)
  for (const [name, target] of [
    ['Kept', panel.locator('.satchel .section').last()],
    ['Held', panel.locator('.satchel .section').first()],
    ['Worn', panel.locator('.outfit .row').first()],
    ['Actions', resume],
  ]) {
    const button = nav.getByRole('button', { name })
    await button.tap()
    await expect(button).toHaveAttribute('aria-current', 'location')
    await expect(target).toBeInViewport({ ratio: 0.99 })
    const bar = await nav.boundingBox()
    expect((await target.boundingBox()).y).toBeGreaterThanOrEqual(bar.y + bar.height)
  }
  await panel.evaluate((el) => { el.scrollTop = 0 })
  await expect(nav.locator('[aria-current]')).toHaveText('Worn')
  await page.setViewportSize({ width: 960, height: 640 })
  await expect(nav).toBeHidden()
  await page.locator('#close').focus()
  await page.keyboard.press('Tab')
  await expect(resume).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.keyboard.press('Shift+Tab')
  await expect(nav.getByText('Actions')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(resume).toBeInViewport()
  await expect(choices).toHaveText(labels)
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
  await page.keyboard.press('j')
  await expect(panel).toHaveAttribute('data-mode', 'journal')
  await expect(panel.getByRole('navigation', { name: 'Inventory sections' })).toHaveCount(0)
})

test('The starting outfit and both actions fit the small phone, with losses marked on the correct garment', async ({ page }) => {
  await page.goto('/?open')
  await page.waitForFunction(() => !!document.querySelector('#pockets').onclick, null, { timeout: 60000 })
  await page.keyboard.press('i')
  const panel = page.locator('#panel')
  const plate = panel.locator('.outfit svg.fitting')
  await expect(plate).toBeHidden()
  const wearingBadge = await plate.innerHTML()
  const rows = panel.locator('.outfit .row')
  const actions = panel.locator('.kit-actions .choice')
  await expect(rows).toHaveCount(5)
  await expect(panel.locator('.unworn .slot svg[aria-hidden=true]')).toHaveCount(2)
  await expect(rows.first().locator('.penalty')).toHaveText('−1 Instinct')
  await expect(rows.first().locator('small')).toHaveText('+1 Composure · −1 Instinct')
  await page.evaluate(() => document.fonts.ready)
  await expect(actions.last()).toBeInViewport({ ratio: 0.99 })
  await page.keyboard.press('2')
  expect(await plate.innerHTML()).not.toBe(wearingBadge)
  const lapel = rows.filter({ hasText: 'Lapel' })
  await expect(lapel.locator('.penalty')).toHaveText('−1 Duty')
  await expect(lapel.locator('.slot svg[aria-hidden=true]')).toHaveCount(1)
  for (const [width, height] of [[280, 560], [568, 320], [390, 844], [980, 720]]) {
    await page.setViewportSize({ width, height })
    if (width >= 360) await expect(plate).toBeVisible()
    for (const size of [16, 24]) {
      await page.evaluate((n) => { document.documentElement.style.fontSize = n + 'px' }, size)
      expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
    }
  }
  await page.keyboard.press('2')
  expect(await plate.innerHTML()).toBe(wearingBadge)
  await expect(lapel.locator('small')).toHaveText('+1 Duty')
  await expect(lapel.locator('.penalty')).toHaveCount(0)
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
})
