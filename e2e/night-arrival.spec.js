import { test, expect } from '@playwright/test'

test('The tower covers startup only until the first painting is ready', async ({ page }) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 280, height: 480 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let release, requested
  const gate = new Promise((resolve) => { release = resolve })
  const painting = new Promise((resolve) => { requested = resolve })
  await page.route('**/loft.png', async (route) => {
    requested()
    await gate
    await route.continue()
  })
  const arrival = page.locator('#night-arrival')
  try {
    await page.goto('/', { waitUntil: 'commit' })
    await painting
    await expect(arrival).toBeVisible()
    await expect(page.locator('#journal')).toBeHidden()
    await expect(arrival.locator('svg')).toBeInViewport({ ratio: 1 })
    const moving = () => arrival.evaluate((el) => el.getAnimations({ subtree: true }).length)
    expect(await moving()).toBe(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect.poll(moving).toBe(2)
    // The lift travels vertically while the clouds cross behind it.
    const shifts = await arrival.evaluate((el) => {
      const layers = ['.arrival-clouds', '.arrival-light'].map(selector => el.querySelector(selector))
      const sample = time => {
        for (const animation of el.getAnimations({ subtree: true })) {
          animation.pause()
          animation.currentTime = time
        }
        return layers.map(layer => layer.getBoundingClientRect())
      }
      const start = sample(0), end = sample(2700)
      return end.map(({ x, y }, i) => [x - start[i].x, y - start[i].y])
    })
    expect(shifts[0][0]).toBeGreaterThan(3)
    expect(shifts[0][1]).toBeCloseTo(0)
    expect(shifts[1][0]).toBeCloseTo(0)
    expect(shifts[1][1]).toBeLessThan(-40)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(moving).toBe(0)
  } finally {
    release()
  }
  await expect(arrival).toHaveCount(0, { timeout: 90000 })
  await page.keyboard.press('c')
  await expect(page.locator('#panel')).toBeVisible({ timeout: 30000 })
})
