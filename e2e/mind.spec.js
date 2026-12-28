import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

test('Empty thought rack leaves Resume in view and respects reduced motion', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('apartment-4b.v1', JSON.stringify({ reducedMotion: true })))
  await page.goto('/?open')
  await page.waitForFunction(() => !!document.querySelector('#pockets').onclick)
  await page.keyboard.press('m')
  const panel = page.locator('#panel')
  await expect(panel.locator('.night-files')).toHaveAttribute('aria-hidden', 'true')
  await expect(panel.locator('.file-wind')).toHaveCSS('animation-name', 'none')
  await expect(panel.locator('.mind-jump')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[320, 568], [568, 320], [980, 720]]) {
    await page.setViewportSize({ width, height })
    await expect(panel.locator('.choice')).toBeInViewport({ ratio: 0.99 })
    await expect.poll(() => panel.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
  }
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
})

test('The rack shortcut keeps the thought order, expanded passages and number keys', async ({ page }) => {
  test.setTimeout(120000)
  page.setDefaultTimeout(15000)
  await page.addInitScript(() => localStorage.setItem('apartment-4b.v1', JSON.stringify({
    offered: ['high-c', 'loaf', 'refundable', 'safe-hands'],
    thoughts: { loaf: { since: 0, worn: true }, 'high-c': { since: 0 } },
  })))
  await page.goto('/?open')
  await page.waitForFunction(() => !!document.querySelector('#pockets').onclick)
  await page.keyboard.press('m')
  const panel = page.locator('#panel')
  const jump = panel.getByRole('button', { name: 'Jump to actions' })
  const back = panel.getByRole('button', { name: 'Back to thoughts' })
  const resume = panel.locator('.choice').first()
  const open = panel.locator('.thought[open]')
  const previous = await open.allTextContents()
  const labels = await panel.locator('.choice').allTextContents()
  await expect(panel.locator('.night-files')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(jump).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(resume).toBeFocused()
  await back.tap()
  for (const [width, height] of [[280, 525], [320, 568], [568, 320], [390, 844], [980, 720]]) {
    await page.setViewportSize({ width, height })
    // A wrapped capacity count covers the heading after a jump back.
    const capacity = panel.locator('.label:has(.pigeonholes)').first()
    expect((await capacity.boundingBox()).height).toBeLessThanOrEqual(58)
    expect((await panel.locator('.pigeonholes').boundingBox()).width).toBeGreaterThan(65)
    const bounds = await jump.boundingBox()
    expect(bounds.x + bounds.width).toBeLessThan((await page.locator('#close').boundingBox()).x)
    await jump.tap()
    await expect(resume).toBeInViewport({ ratio: 0.99 })
    await expect(back).toBeVisible()
    const rack = await panel.locator('.label').first().boundingBox()
    expect((await resume.boundingBox()).y).toBeGreaterThanOrEqual(rack.y + rack.height)
    expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
    await back.tap()
    await expect(panel.locator('summary').first()).toBeFocused()
    await expect(open).toHaveText(previous)
    await expect(panel.locator('.choice')).toHaveText(labels)
  }
  await jump.tap()
  await page.keyboard.press('2')
  await expect(panel.locator('.label').first()).toContainText('3 of 5')
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
})

test('Thought actions reuse the matching pin and keep two-digit numbers together', async ({ page }) => {
  test.setTimeout(120000)
  await page.addInitScript(() => localStorage.setItem('apartment-4b.v1', JSON.stringify({
    reducedMotion: true,
    minutes: 5,
    offered: ['refundable', 'safe-hands', 'high-c', 'loaf', 'all-correct', 'one-of-those',
      'arvids-boy', 'occupancy', 'never-asked', 'two-short', 'return-by-hand'],
    thoughts: { loaf: { since: 0, worn: true }, 'high-c': { since: 0 } },
  })))
  await page.goto('/?open')
  await page.waitForFunction(() => !!document.querySelector('#pockets').onclick)
  await page.keyboard.press('m')
  const panel = page.locator('#panel')
  await page.evaluate(() => document.fonts.ready)
  await panel.getByRole('button', { name: 'Jump to actions' }).tap()
  const actions = panel.locator('.choice')
  await expect(actions.locator('use')).toHaveCount(11)
  const loaf = actions.nth(10)
  await expect(loaf.locator('use')).toHaveAttribute('href', '#thought-loaf')
  await expect(actions.last().locator('use')).toHaveAttribute('href', '#thought-high-c')
  await loaf.focus()
  await expect(loaf.locator('.thought-seal')).toHaveCSS('animation-name', 'none')
  for (const width of [280, 320, 390]) {
    await page.setViewportSize({ width, height: 568 })
    const heights = await actions.locator('em').evaluateAll(nodes => nodes.map(n => n.offsetHeight))
    expect(new Set(heights).size).toBe(1)
    expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
    expect(await actions.locator('use').evaluateAll(nodes => nodes.every(n => n.getBBox().width > 0))).toBe(true)
  }
  await loaf.tap()
  await expect(panel.locator('.thought-seal')).toHaveCount(0)
  await panel.getByRole('button', { name: /Keep it/ }).tap()
  await expect(panel.locator('.thought-seal.worn')).toHaveCount(1)
})
