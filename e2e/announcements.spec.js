import { test, expect } from '@playwright/test'
import { quarter } from '../src/locks.js'

for (const [width, height, quiet] of [[280, 360, true], [390, 844, true], [960, 640, false]]) {
  test(`The quarter-hour bulletin clears the controls at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addInitScript((save) => localStorage.setItem('apartment-4b.v1', JSON.stringify(save)), {
      minutes: quarter, reducedMotion: quiet,
    })
    await page.goto('/')
    const card = page.locator('.toast[role="status"]')
    await expect(card).toContainText('A quarter to eleven')
    await expect(card).toBeInViewport({ ratio: 0.99 })
    await page.evaluate(() => document.fonts.ready)
    const bell = card.locator('.notice-bell')
    await expect(bell).toHaveAttribute('aria-hidden', 'true')
    if (height > 430) await expect(bell).toBeVisible()
    const animation = await bell.locator('.bell-swing').evaluate((el) => getComputedStyle(el).animationName)
    expect(animation).toBe(quiet ? 'none' : 'bulletin-ring')
    expect(await card.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const overlaps = [...document.querySelectorAll('#character, #health, #morale, #eye, #journal, #pockets, #routes, h1, #settings')]
        .filter((item) => {
          const r = item.getBoundingClientRect()
          return r.width && r.height && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top
        })
      return overlaps.map((item) => item.id || item.tagName)
    })).toEqual([])
  })
}
