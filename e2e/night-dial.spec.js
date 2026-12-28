import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, reducedMotion: 'reduce' })

test('The night dial keeps the time of the last investigation and both gauges stay clear of the controls', async ({ page }) => {
  test.setTimeout(120000)
  await page.goto('/')
  await expect(page.locator('#passage')).toBeVisible({ timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  const dial = async (text, hour, minute) => {
    await expect(page.locator('#clock')).toHaveText(text)
    await expect(page.locator('#dial-hour')).toHaveAttribute('transform', 'rotate(' + hour + ' 16 16)')
    await expect(page.locator('#dial-minute')).toHaveAttribute('transform', 'rotate(' + minute + ' 16 16)')
  }
  await dial('22:17', 308.5, 102)
  const x = async () => (await page.locator('.time svg').boundingBox()).x
  const start = await x()
  await page.getByRole('button', { name: 'Dinner for two', exact: true }).dblclick()
  await expect(page.locator('#panel h2')).toHaveText('Dinner for two', { timeout: 45000 })
  await page.locator('#panel .choice').first().tap()
  await dial('22:20', 310, 120)
  await page.keyboard.press('Escape')
  await expect(page.locator('#panel')).toBeHidden()
  expect(await x()).toBeCloseTo(start, 1)
  for (const width of [441, 380, 320, 316, 315, 300, 280]) {
    await page.setViewportSize({ width, height: 560 })
    const spacing = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect()
      return [
        rect('#eye span').left - rect('#character').right,
        rect('.tools').left - rect('.location').right,
      ]
    })
    expect(Math.min(...spacing), 'width ' + width).toBeGreaterThan(10)
  }
  await expect(page.locator('.actions button svg[aria-hidden="true"]')).toHaveCount(4)
  const horn = page.locator('#audio')
  await expect(page.locator('.tools svg[aria-hidden="true"]')).toHaveCount(3)
  await expect(horn).toHaveAccessibleName('Enable sound')
  await expect(horn.locator('.off')).toBeVisible()
  await expect(horn.locator('.on')).toBeHidden()
  await horn.tap()
  await expect(horn).toHaveAccessibleName('Mute sound')
  await expect(horn.locator('.on')).toBeVisible()
  await expect(horn.locator('.off')).toBeHidden()
  await horn.tap()
  await expect(horn).toHaveAccessibleName('Enable sound')
  await expect(horn.locator('.off')).toBeVisible()
  const eye = page.locator('#eye')
  await expect(eye).toHaveAccessibleName('Highlight objects')
  const iris = eye.locator('.iris')
  const idle = await iris.evaluate((el) => getComputedStyle(el).fill)
  await eye.tap()
  await expect(eye).toHaveAttribute('aria-pressed', 'true')
  await expect(iris).not.toHaveCSS('fill', idle)
  await eye.tap()
  await expect(eye).toHaveAttribute('aria-pressed', 'false')
  await expect(iris).toHaveCSS('fill', idle)
  const gauges = page.locator('#character .stat svg[aria-hidden="true"]')
  await expect(gauges).toHaveCount(2)
  await page.locator('#character').tap()
  await expect(page.locator('#panel')).toHaveAttribute('data-mode', 'character')
  const details = page.locator('#panel .condition svg[aria-hidden="true"]')
  await expect(details).toHaveCount(2)
  const artwork = (icons) => icons.evaluateAll((nodes) => nodes.map((svg) => svg.innerHTML))
  expect(await artwork(details)).toEqual(await artwork(gauges))
  await page.keyboard.press('Escape')
  await page.locator('#settings').tap()
  await expect(page.locator('#panel time')).toHaveText('22:20')
})

for (const motion of ['no-preference', 'reduce']) {
  test('The last morale point and the recovered point stay distinct with motion ' + motion, async ({ page }) => {
    test.setTimeout(120000)
    await page.emulateMedia({ reducedMotion: motion })
    await page.addInitScript(() => {
      localStorage.setItem('apartment-4b.v1', JSON.stringify({ morale: 1, thoughts: { 'arvids-boy': {} } }))
    })
    await page.goto('/')
    const gauge = page.locator('#morale')
    await expect(gauge).toHaveAttribute('title', 'Morale 1/4', { timeout: 30000 })
    await expect(gauge.locator('i.last')).toHaveCount(1)
    // Check during the update, even on a slow renderer where the glint
    // could finish before the next frame.
    await gauge.evaluate((stat) => {
      window.cells = [...stat.querySelectorAll('.bar i')]
      window.lit = []
      new MutationObserver(() => {
        window.lit.push(...window.cells.flatMap((el, i) => el.getAnimations().length ? [i] : []))
      }).observe(stat, { attributeFilter: ['title'] })
    })
    await page.keyboard.press('0')
    await page.getByRole('button', { name: 'Portable television', exact: true }).dblclick()
    await page.locator('#panel .choice').first().tap({ timeout: 45000 })
    await expect(gauge).toHaveAttribute('title', 'Morale 2/4')
    await expect(gauge.locator('i.last')).toHaveCount(0)
    await expect(gauge.locator('i.shut')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await page.keyboard.press('c')
    await expect(page.locator('.condition .row').last()).toHaveText('Morale 2 / 4')
    expect(await gauge.evaluate(stat => [...stat.querySelectorAll('.bar i')].every((el, i) => el === window.cells[i]))).toBe(true)
    expect(await page.evaluate(() => window.lit)).toEqual(motion === 'reduce' ? [] : [1])
  })
}
