import { test, expect } from '@playwright/test'
import { voices } from '../src/items.js'

test('The porter can read every voice and return through each action on a narrow screen', async ({ page }) => {
  test.setTimeout(90000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await expect(page.locator('#passage')).toBeVisible({ timeout: 30000 })
  const panel = page.locator('#panel')
  const open = async () => {
    await page.keyboard.press('c')
    await expect(panel).toHaveAttribute('data-mode', 'character')
    await expect(page.locator('#close')).toBeFocused()
  }
  await open()
  await page.evaluate(() => document.fonts.ready)
  const rows = panel.locator('.voices .row')
  expect(await rows.evaluateAll((list) => list.map((row) => row.childNodes[1].textContent))).toEqual(voices)
  await expect(rows.locator('svg[aria-hidden=true]')).toHaveCount(voices.length)
  await expect(rows.locator('.pips')).toHaveText(voices.map(() => /^.{3}$/))
  await expect(panel.locator('.condition .row')).toHaveText(['Health 4 / 5', 'Morale 3 / 5'])
  const options = panel.locator('.choice')
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab')
    await expect(options.nth(i)).toBeFocused()
    await expect(options.nth(i)).toBeInViewport()
  }
  await page.keyboard.press('Enter')
  await expect(panel).toHaveAttribute('data-mode', 'pockets')
  await open()
  await page.keyboard.press('2')
  await expect(panel).toHaveAttribute('data-mode', 'mind')
  await open()
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
  await page.keyboard.press('Escape')
  await panel.locator('.choice').filter({ hasText: 'Reduce ambient motion' }).click()
  await page.keyboard.press('Escape')
  await open()
  expect(await panel.locator('.likeness img').evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
  for (const [width, height] of [[320, 568], [360, 640], [390, 844], [530, 740], [568, 320], [980, 720], [1280, 800]]) {
    await page.setViewportSize({ width, height })
    for (const size of [16, 20, 24]) {
      await page.evaluate((n) => { document.documentElement.style.fontSize = n + 'px' }, size)
      const m = await panel.evaluate((el) => ({
        excess: el.scrollWidth - el.clientWidth,
        height: el.scrollHeight - el.clientHeight,
        last: el.querySelector('.voices .row:last-child').getBoundingClientRect().bottom - el.getBoundingClientRect().bottom,
      }))
      expect(m.excess, [width, size].join(' / ')).toBe(0)
      if (size === 16 && width >= 390 && height >= 720) expect(m.last).toBeLessThan(0)
      if (size === 16 && width >= 980) expect(m.height).toBe(0)
    }
  }
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  expect(errors).toEqual([])
})
