import { test, expect } from '@playwright/test'

test('Lift dial holds through loading, clears on failure and follows a return trip', async ({ page }) => {
  test.setTimeout(180000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 920, height: 620 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const ride = page.locator('#lift-ride')
  const panel = page.locator('#panel')
  const arrived = async (title) => {
    await expect(page.locator('h1')).toHaveText(title, { timeout: 50000 })
    await expect(page.locator('#game')).not.toHaveClass(/crossing/)
    await expect(ride).toBeHidden()
  }
  const checkDial = async (parent) => {
    const dial = parent.locator('.lift-dial')
    await expect(dial).toHaveAttribute('aria-hidden', 'true')
    // Both dials can remain in the DOM. Each must resolve its own gradients.
    expect(await dial.evaluate((svg) => {
      const surfaces = [...svg.querySelectorAll('[fill^="url("]')]
      return surfaces.length > 0 && surfaces.every((node) => {
        const id = node.getAttribute('fill').slice(5, -1)
        return svg.contains(document.getElementById(id))
      })
    })).toBe(true)
  }
  const ring = async () => {
    await page.keyboard.press('0')
    await page.locator('#elevator').dblclick()
    await expect(panel).toHaveClass(/elevator-panel/, { timeout: 50000 })
    await expect(panel).toBeVisible()
    await checkDial(panel)
  }
  await page.locator('#passage').dblclick()
  await arrived('Hallway')
  await ring()
  const choices = panel.locator('.choice')
  const plates = choices.locator('.floor-sign[aria-hidden="true"]')
  const count = await choices.count()
  await expect(plates).toHaveCount(count)
  expect(await plates.evaluateAll(list => new Set(list.map(svg => svg.innerHTML)).size)).toBe(count)
  await expect(choices.filter({ hasText: 'Radio Hall' }).locator('kbd.zero')).toHaveText('0')
  await expect(choices.filter({ hasText: 'Harvest Exchange' }).locator('kbd:not(.zero)')).toHaveText('O')
  for (const [key, floor] of [['0', '10'], ['o', 'B7']]) {
    await page.keyboard.press(key)
    await expect(panel.locator('.refusal b')).toHaveText(floor)
  }
  await page.keyboard.press('t')
  await expect(panel.locator('.refusal')).toContainText('1440')
  await expect(ride).toBeEmpty()

  // Hold the painting after the normal travel timer, then fail just this request.
  let fail
  const pending = new Promise((resolve) => { fail = resolve })
  await page.route('**/lobby.png', async (route) => {
    await pending
    await route.abort()
  }, { times: 1 })
  const loading = page.waitForRequest('**/lobby.png')
  await page.keyboard.press('g')
  await loading
  try {
    await expect(ride).toBeVisible()
    await expect(ride).toHaveCSS('opacity', '1')
    await expect(ride).toHaveCSS('pointer-events', 'none')
    await expect(ride).toContainText('Grand Lobby')
    await expect(ride.locator('.floor-code')).toHaveText('G')
    await expect(ride.locator('.needle')).toHaveCSS('animation-name', 'lift-sweep')
    await checkDial(ride)
    const needle = ride.locator('.needle')
    const lamp = ride.locator('.lit-stop')
    await expect(lamp).toBeVisible()
    expect(await lamp.evaluate((node) => node.parentElement.getAttribute('transform')))
      .toBe(await needle.getAttribute('transform'))
    // At rest the needle tip should leave the diamond unobscured.
    const tip = await needle.evaluate((node) => -node.getBBox().y)
    expect(await lamp.evaluate((node) => -(node.getBBox().y + node.getBBox().height))).toBeGreaterThan(tip)
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
  } finally {
    fail()
  }
  await expect(panel).toContainText('Room unavailable')
  await arrived('Hallway')
  await panel.locator('.choice').click()

  await ring()
  await panel.locator('.choice').filter({ hasText: 'Grand Lobby' }).click()
  await arrived('Grand Lobby')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ring()
  await page.keyboard.press('4')
  await arrived('Hallway')
  await expect(ride.locator('.floor-code')).toHaveText('4')
  await expect(ride.locator('.needle')).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('0')
  await page.getByRole('button', { name: 'Go to Apartment 4B' }).dblclick()
  await arrived('Apartment 4B')
  await expect(ride).toBeEmpty()
  expect(errors).toEqual([])
})
