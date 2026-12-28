import { test, expect } from '@playwright/test'

test('Pause keeps the actions in reach and the entire control guide readable', async ({ page }) => {
  test.setTimeout(210000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('#passage')).toBeVisible({ timeout: 30000 })
  const panel = page.locator('#panel')
  const close = panel.locator('#close')
  const options = panel.locator('.choice')
  await page.locator('#settings').click()
  await expect(panel).toHaveAccessibleName('Controls')
  await expect(close).toBeFocused()
  await expect(options.locator('em')).toHaveText(['1', '2', '3', '4', '5', '6'])
  await expect(panel.locator('dt')).toHaveCount(15)
  const marks = panel.locator('dt svg[aria-hidden="true"][focusable="false"]')
  await expect(marks).toHaveCount(15)
  expect(await marks.evaluateAll(icons => {
    const paths = icons.map(icon => icon.querySelector('path'))
    return paths.every(path => path.getTotalLength() > 0) && new Set(paths.map(path => path.getAttribute('d'))).size === 15
  })).toBe(true)
  await expect(panel.locator('time')).toHaveText(await page.locator('#clock').innerText())
  await page.evaluate(() => document.fonts.ready)
  const thumb = (index) => options.nth(index).evaluate((btn) => {
    const style = getComputedStyle(btn, '::after')
    return [style.getPropertyValue('--pin').trim(), style.backgroundImage !== 'none']
  })
  const mark = (index) => options.nth(index).locator('svg.pause-mark[aria-hidden="true"][focusable="false"]')
  await expect(mark(3)).toBeVisible()
  await expect(mark(5)).toBeVisible()
  const restart = await mark(5).innerHTML()
  expect(await mark(3).innerHTML()).not.toBe(restart)
  const initial = await thumb(2)
  await page.keyboard.press('3')
  expect(await thumb(2)).toEqual([initial[0] === '30px' ? '10px' : '30px', true])
  await page.keyboard.press('3')
  expect(await thumb(2)).toEqual(initial)

  for (const [width, height] of [[1366, 820], [960, 640], [780, 390], [390, 844], [320, 568], [280, 520], [568, 320]]) {
    await page.setViewportSize({ width, height })
    for (const size of [16, 24]) {
      const result = await panel.evaluate((sheet, fontSize) => {
        document.documentElement.style.fontSize = fontSize + 'px'
        sheet.scrollTop = 0
        const bounds = sheet.getBoundingClientRect()
        const visible = (el) => {
          const rect = el.getBoundingClientRect()
          return rect.top >= sheet.querySelector('.label').getBoundingClientRect().bottom &&
            rect.bottom <= bounds.bottom && rect.left >= bounds.left && rect.right <= bounds.right
        }
        const choices = [...sheet.querySelectorAll('.choice')].filter(visible).length
        const excess = sheet.scrollWidth - sheet.clientWidth
        const clear = [...sheet.querySelectorAll('dt')].every(term =>
          term.getBoundingClientRect().right <= term.nextElementSibling.getBoundingClientRect().left &&
          term.scrollWidth <= term.clientWidth + 1
        )
        sheet.scrollTop = sheet.scrollHeight
        return { choices, excess, clear, last: visible(sheet.querySelector('dl > div:last-child')) }
      }, size)
      expect(result.excess, [width, size].join(' / ')).toBe(0)
      expect(result.clear, [width, size].join(' / ')).toBe(true)
      expect(result.last).toBe(true)
      expect(result.choices).toBeGreaterThanOrEqual(size === 16 && height >= 390 ? 6 : 1)
      await expect(close).toBeInViewport({ ratio: 1 })
    }
  }
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  await close.click()
  await expect(page.locator('#settings')).toBeFocused()
  await page.keyboard.press('Escape')
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    await expect(options.nth(i)).toBeFocused()
    await expect(options.nth(i)).toBeInViewport({ ratio: 1 })
  }
  await page.keyboard.press('Enter')
  await expect(panel).toHaveAttribute('data-mode', 'confirm')
  await expect(panel).toHaveAccessibleName('Restart story?')
  await expect(mark(0)).toHaveCount(0)
  expect(await mark(1).innerHTML()).toBe(restart)
  await expect(close).toBeFocused()
  await expect(options.locator('em')).toHaveText(['1', '2'])
  for (const [width, height] of [[960, 640], [280, 520], [568, 320]]) {
    await page.setViewportSize({ width, height })
    const box = await panel.boundingBox()
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(2)
    expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(2)
    await close.click({ trial: true })
    for (const choice of await options.all()) {
      await expect(choice).toBeInViewport({ ratio: 1 })
      expect((await choice.boundingBox()).height).toBeGreaterThanOrEqual(44)
    }
  }
  await page.keyboard.press('Tab')
  await expect(options.first()).toBeFocused()
  await expect(options.first()).toContainText('Keep playing')
  await page.keyboard.press('1')
  await expect(panel).toBeHidden()
  await page.keyboard.press('Escape')
  await page.keyboard.press('5')
  await expect(options.nth(4)).toContainText('Lock the tower again')
  expect(await thumb(4)).toEqual(['30px', true])
  await options.nth(4).click()
  await expect(options.nth(4)).toContainText('Unlock every door')
  expect(await thumb(4)).toEqual(['10px', true])
  await page.keyboard.press('4')
  await expect(panel).toBeHidden()
  await page.keyboard.press('Escape')
  await options.first().click()
  await expect(panel).toBeHidden()
  expect(errors).toEqual([])
})
