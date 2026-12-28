import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('Signe’s portrait fits the remaining conversation space as the log grows', async ({ page }) => {
  // Resizing the live WebGL scene at each breakpoint is slow under SwiftShader.
  test.setTimeout(600000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1160, height: 810 })
  if (process.env.TEST_OFFLINE) await page.context().setOffline(true)
  let release
  if (!process.env.TEST_OFFLINE) {
    const pending = new Promise((resolve) => { release = resolve })
    await page.route('**/signe.png', async (route) => {
      await pending
      await route.continue()
    })
  }
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL('dist/Apartment 4B.html').href : '/')
  await page.locator('#passage').dblclick({ timeout: 45000 })
  await expect(page.locator('h1')).toHaveText('Hallway', { timeout: 150000 })
  await page.getByRole('button', { name: 'Talk to Signe Lindholm' }).click({ timeout: 45000 })
  const panel = page.locator('#panel')
  const portrait = panel.locator('header img')
  await expect(portrait).toBeVisible({ timeout: 45000 })
  if (release) {
    // A slow connection should leave a complete frontispiece in place.
    await expect(portrait).toHaveClass(/unpainted/)
    expect(await portrait.evaluate((img) => getComputedStyle(img).content)).toMatch(/^url\(/)
    const plate = await portrait.boundingBox()
    release()
    await expect(portrait).not.toHaveClass(/unpainted/, { timeout: 30000 })
    expect(await portrait.boundingBox()).toEqual(plate)
  }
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
  // The enamel key keeps the same hit area while the arrow moves.
  const next = panel.getByRole('button', { name: /^Continue$/i })
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(next).toBeInViewport({ ratio: 1 })
  const key = await next.boundingBox()
  expect(key.height).toBeGreaterThanOrEqual(44)
  const arrow = next.locator('i')
  const rest = await arrow.boundingBox()
  await next.focus()
  await next.hover()
  expect(await arrow.boundingBox()).toEqual(rest)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(async () => (await arrow.boundingBox()).x).toBeGreaterThan(rest.x + 2)
  expect(await next.boundingBox()).toEqual(key)
  expect(await next.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true)
  await page.mouse.move(1, 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await panel.locator('.log').focus()
  await page.setViewportSize({ width: 1160, height: 810 })
  // A tall tablet used to enlarge the portrait until only one eye fit.
  for (const [width, height] of [[820, 1440], [1024, 1366], [1440, 980]]) {
    await page.setViewportSize({ width, height })
    const frame = await portrait.boundingBox()
    const title = await panel.locator('header h2').boundingBox()
    const opening = await panel.locator('.said').first().boundingBox()
    expect(frame.width).toBeGreaterThan(370)
    expect(frame.height / frame.width).toBeLessThan(1.35)
    expect(title.y).toBeGreaterThan(frame.y + frame.height / 2)
    expect(opening.y).toBeGreaterThanOrEqual(frame.y + frame.height)
    expect(opening.y - frame.y - frame.height).toBeLessThan(24)
    await expect(panel.locator('.continue')).toBeInViewport()
    expect(await portrait.getAttribute('src')).toBe(painting)
  }
  // In a short landscape window the camera reserves the right side
  // for the transcript. The phone panel's left inset would cover Signe.
  for (const [w, h, min] of [[840, 531, 360], [840, 530, 360], [581, 375, 130], [756, 508, 330]]) {
    await page.setViewportSize({ width: w, height: h })
    await expect.poll(width).toBeGreaterThan(min)
    const layout = await panel.evaluate((p) => {
      const paper = p.querySelector('#paper')
      const header = p.querySelector('header').getBoundingClientRect()
      const line = p.querySelector('.said').getBoundingClientRect()
      return {
        right: p.getBoundingClientRect().right,
        gap: line.top - header.bottom,
        overflow: paper.scrollWidth - paper.clientWidth,
      }
    })
    expect(layout.right).toBeCloseTo(w, 0)
    expect(layout.gap).toBeGreaterThanOrEqual(0)
    expect(layout.gap).toBeLessThan(24)
    expect(layout.overflow).toBeLessThanOrEqual(1)
    await expect(panel.locator('.continue')).toBeInViewport()
  }
  await page.keyboard.press('Space')
  await expect.poll(width).toBeLessThan(220)
  expect(await width()).toBeGreaterThan(140)
  await read()
  await expect.poll(width).toBeLessThan(60)
  await expect(panel.locator('.choice').last()).toBeInViewport()
  expect(await portrait.getAttribute('src')).toBe(painting)
  await page.setViewportSize({ width: 1160, height: 810 })
  const replies = panel.locator('.choice')
  await expect(replies.first()).toContainText('Knock twice')
  expect(await width()).toBeGreaterThan(400)
  // The number keys share one column even with proportional text.
  // Keyboard selection must be legible without shifting the answers.
  const keys = replies.locator(':scope > em')
  await expect(keys).toHaveText(['1', '2', '3', '4'])
  const indents = () => replies.evaluateAll((rows) => rows.map((button) => {
    const text = button.querySelector('span').getBoundingClientRect()
    return text.left - button.getBoundingClientRect().left
  }))
  const offsets = await indents()
  expect(new Set(offsets).size).toBe(1)
  await page.mouse.move(0, 0)
  const label = keys.first()
  const ink = await label.evaluate((el) => getComputedStyle(el).color)
  const closeButton = panel.locator('#close')
  const checkClose = async () => {
    expect(await closeButton.evaluate(button => {
      const { width, height, left, top } = button.getBoundingClientRect()
      const header = button.closest('#panel').querySelector('header').getBoundingClientRect()
      return width >= 44 && height >= 44 && top >= header.top && top + height <= header.bottom &&
        [3, width - 3].every(x => [3, height - 3].every(y =>
          button.contains(document.elementFromPoint(left + x, top + y))))
    })).toBe(true)
  }
  await checkClose()
  await closeButton.focus()
  await page.keyboard.press('Tab')
  await expect(replies.first()).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(closeButton).toBeFocused()
  await expect.poll(() => closeButton.evaluate(button => getComputedStyle(button, '::before').outlineWidth)).toBe('2px')
  await closeButton.hover()
  await expect(closeButton.locator('svg')).toHaveCSS('transform', 'none')
  await page.mouse.move(0, 0)
  await page.keyboard.press('Tab')
  await expect(replies.first()).toBeFocused()
  await expect(label).not.toHaveCSS('color', ink)
  await expect(label).toHaveCSS('transform', 'none')
  expect(await indents()).toEqual(offsets)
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
  // On tall phones the painting sits beside the name. The transcript
  // and the close control must remain clear even after a reply.
  for (const w of [360, 390, 580, 760]) {
    await page.setViewportSize({ width: w, height: 844 })
    await expect.poll(width).toBeGreaterThan(88)
    const fits = await panel.evaluate((p) => {
      const paper = p.querySelector('#paper')
      const header = p.querySelector('header').getBoundingClientRect()
      const face = p.querySelector('header img').getBoundingClientRect()
      const text = p.querySelector('header > div').getBoundingClientRect()
      const close = p.querySelector('#close').getBoundingClientRect()
      return face.left >= header.left - 1 && face.bottom <= header.bottom + 1 &&
        text.left >= face.left + face.width * 0.9 && text.right <= close.left &&
        paper.scrollWidth <= paper.clientWidth + 1
    })
    expect(fits).toBe(true)
    await checkClose()
    // Resizing a long transcript keeps the reader's scroll position.
    const last = panel.locator('.choice').last()
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport({ ratio: 0.95 })
    expect(await last.evaluate(button => {
      const header = button.closest('#paper').querySelector('header')
      return button.getBoundingClientRect().top >= header.getBoundingClientRect().bottom
    })).toBe(true)
    expect(await portrait.getAttribute('src')).toBe(painting)
  }
  // Compact screens keep their short heading as the transcript grows.
  for (const [w, h] of [[312, 540], [320, 568], [360, 640], [568, 320], [760, 540]]) {
    await page.setViewportSize({ width: w, height: h })
    await expect.poll(width).toBeGreaterThanOrEqual(70)
    await checkClose()
    expect(await panel.evaluate((p) => {
      const paper = p.querySelector('#paper')
      const header = p.querySelector('header').getBoundingClientRect()
      const text = p.querySelector('header > div').getBoundingClientRect()
      const face = p.querySelector('header img').getBoundingClientRect()
      return header.height <= 72 && text.right <= p.querySelector('#close').getBoundingClientRect().left &&
        text.left >= face.left + face.width * .9 && paper.scrollWidth <= paper.clientWidth + 1
    })).toBe(true)
    const last = panel.locator('.choice').last()
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport({ ratio: .95 })
    expect(await portrait.getAttribute('src')).toBe(painting)
  }
  // On short screens the clock and location part to frame the speakers.
  for (const [width, height] of [[520, 375], [320, 480]]) {
    await page.setViewportSize({ width, height })
    const left = await page.locator('.location').boundingBox()
    const right = await page.locator('.tools').boundingBox()
    expect(left.x + left.width).toBeLessThan(width / 2 - 44)
    expect(right.x).toBeGreaterThan(width / 2 + 44)
    expect(right.y + right.height).toBeLessThan((await panel.boundingBox()).y)
    await expect(page.locator('#settings')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#audio')).toBeInViewport({ ratio: 1 })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.readout')).toHaveCSS('display', 'flex')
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
  await checkClose()
  await panel.locator('#close').click()
  await expect(panel).toBeHidden()
})
