import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('Signe’s portrait fits the remaining conversation space as the log grows', async ({ page }) => {
  test.setTimeout(180000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1160, height: 810 })
  if (process.env.TEST_OFFLINE) await page.context().setOffline(true)
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL('dist/Apartment 4B.html').href : '/')
  await page.locator('#passage').dblclick({ timeout: 45000 })
  await page.getByRole('button', { name: 'Talk to Signe Lindholm' }).click({ timeout: 45000 })
  const panel = page.locator('#panel')
  const portrait = panel.locator('header img')
  await expect(portrait).toBeVisible({ timeout: 45000 })
  await portrait.evaluate(async (img) => {
    await document.fonts.ready
    await img.decode()
  })
  const painting = await portrait.getAttribute('src')
  const width = () => portrait.evaluate((img) => img.clientWidth)
  const read = async () => {
    for (let i = 0; i < 8 && (await panel.locator('.continue').count()); i++) await page.keyboard.press('Space')
    await expect(panel.locator('.continue')).toHaveCount(0)
  }
  await read()
  const replies = panel.locator('.choice')
  await expect(replies.first()).toContainText('Knock twice')
  expect(await width()).toBeGreaterThan(400)
  // A shorter viewport still has room for a painting beside the heading.
  await page.setViewportSize({ width: 956, height: 678 })
  await expect.poll(width).toBeLessThan(300)
  expect(await width()).toBeGreaterThan(180)
  await expect(replies.last()).toBeInViewport()
  await page.keyboard.press('1')
  await read()
  await expect(panel.locator('.said.you').last()).toContainText('Knock twice')
  await expect.poll(width).toBeLessThan(120)
  expect(await portrait.getAttribute('src')).toBe(painting)
  // The sticky heading must not cover the exit on a narrow phone.
  await page.setViewportSize({ width: 280, height: 520 })
  await expect.poll(width).toBeLessThan(50)
  expect(
    await panel.evaluate((p) => {
      const paper = p.querySelector('#paper')
      const close = p.querySelector('#close').getBoundingClientRect()
      const header = p.querySelector('header > div').getBoundingClientRect()
      return paper.scrollWidth <= paper.clientWidth + 1 && header.right <= close.left
    }),
  ).toBe(true)
  await panel.locator('#close').click()
  await expect(panel).toBeHidden()
})
