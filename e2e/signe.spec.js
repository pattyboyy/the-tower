import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('Meet Signe, resume after reload, hand over the keys and revisit her', async ({ page }) => {
  test.setTimeout(180000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL('dist/Apartment 4B.html').href : '/')
  const contact = page.getByRole('button', { name: 'Talk to Signe Lindholm' })
  const panel = page.locator('#panel')
  let firstSize
  async function outside() {
    await page.locator('#passage').dblclick()
    await expect(contact).toBeVisible({ timeout: 20000 })
    const face = contact.locator('img')
    const bubble = contact.locator('svg')
    const size = () => contact.evaluate((el) => [el.offsetWidth, el.offsetHeight])
    if (!firstSize) {
      await expect(face).toHaveCount(0)
      await expect(bubble).toBeVisible()
      firstSize = await size()
    } else {
      await expect(face).toHaveCSS('opacity', '1')
      await expect(bubble).toBeHidden()
      expect(await face.evaluate((img) => img.naturalWidth)).toBeGreaterThan(100)
      expect(await size()).toEqual(firstSize)
    }
    // The portrait and the speech bubble share a compartment. Neither
    // should run into the first letter, including during keyboard focus.
    const resting = await size()
    await contact.focus()
    await expect(contact).toBeFocused()
    expect(await size()).toEqual(resting)
    const gap = await contact.evaluate((el) => {
      const icon = el.querySelector('img.painted') || el.querySelector('svg')
      return el.querySelector('span').getBoundingClientRect().left - icon.getBoundingClientRect().right
    })
    expect(gap).toBeGreaterThanOrEqual(4)
    await contact.click()
    await expect(panel.locator('h2')).toHaveText('Signe Lindholm', { timeout: 15000 })
    await expect.poll(() => panel.locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(100)
  }
  // A passage is read one line at a time. Space reads on until the replies are up.
  async function read() {
    for (let i = 0; i < 12; i++) {
      await expect(panel.locator('.choice').first()).toBeVisible()
      if (!(await panel.locator('.continue').count())) return
      await page.keyboard.press('Space')
      await page.waitForTimeout(120)
    }
  }
  const choose = async (t) => {
    await read()
    await panel.locator('.choice').filter({ hasText: t }).click()
  }
  await outside()
  // The first line is hers, under her name, and nothing can be answered until it has been read.
  await expect(panel.locator('.said .who').first()).toHaveText('Signe Lindholm')
  await expect(panel.locator('.choice')).toHaveCount(1)
  await read()
  await page.keyboard.press('1')
  await expect(panel.locator('.said.you').last()).toContainText('Knock twice')
  await choose('I knew that knock')
  await choose('Who else heard')
  await read()
  await expect(panel).toContainText('crayon')
  // What was said earlier stays on the page above it.
  await expect(panel.locator('.past')).toContainText('Two short, one long')
  await page.reload()
  await outside()
  await read()
  await expect(panel).toContainText('crayon')
  await page.setViewportSize({ width: 390, height: 844 })
  await choose('Let Liv decide')
  await choose('Give me the pen')
  await choose('Call Liv')
  await read()
  await expect(panel).toContainText('+1 Morale')
  await page.keyboard.press('Escape')
  await page.keyboard.press('j')
  await expect(panel).toContainText('Liv agreed to testify')
  await page.keyboard.press('Escape')
  // She has gone along to the lift, which on a narrow screen is out of the picture.
  await contact.dispatchEvent('click')
  await expect(panel.locator('h2')).toHaveText('Signe Lindholm', { timeout: 40000 })
  await read()
  await expect(panel).toContainText('Mind the ink')
  // She trusts him enough by now to offer more, so the way out is no longer the first reply.
  await choose('Step away')
  await expect(panel).toBeHidden()
  await page.locator('#passage').dispatchEvent('click')
  await expect(page.locator('h1')).toHaveText('Apartment 4B', { timeout: 40000 })
  expect(errors).toEqual([])
})
