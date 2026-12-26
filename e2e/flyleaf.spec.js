import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('The journal loads only nearby, identified faces and keeps its notes readable on a phone', async ({ page }) => {
  test.setTimeout(240000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 568 })
  if (process.env.TEST_OFFLINE) await page.context().setOffline(true)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    const entries = {
      signe: 'hello', torsten: 'hello', marta: 'cider', otto: 'pairs', ada: 'hello',
      edith: 'mittens', dag: 'hello', frida: 'hello', asta: 'saw', klara: 'before',
      hut: 'ida', ida: 'sent',
    }
    const people = {}
    for (const [id, entry] of Object.entries(entries)) {
      people[id] = { entry, visited: [entry], flags: {}, rolls: {} }
    }
    localStorage.setItem('apartment-4b.v1', JSON.stringify({ people }))
  })
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL('dist/Apartment 4B.html').href : '/', { timeout: 120000 })
  await page.locator('#journal').click({ timeout: 60000 })
  const journal = page.locator('#panel[data-mode="journal"]')
  const notes = journal.locator('.encounter')
  await expect(notes).toHaveCount(12)
  const first = notes.first()
  const last = notes.last()
  await expect(first).toContainText('Signe Lindholm')
  await expect(last).toContainText('Ida Vale')
  await expect(last.locator('img')).not.toHaveAttribute('src', /.+/)
  await expect(notes.filter({ hasText: 'The desk telephone' })).toHaveCount(1)
  await expect(notes.filter({ hasText: 'The desk telephone' }).locator('img')).toHaveCount(0)

  // Unread objects have no section. Jumping to an encounter must keep its
  // heading below the index on a narrow phone.
  const index = journal.getByRole('navigation', { name: 'Journal sections' })
  await expect(index.getByText('Objects')).toHaveCount(0)
  const encounters = index.getByRole('button', { name: 'Encounters' })
  await encounters.press('Enter')
  await expect(encounters).toHaveAttribute('aria-current', 'location')
  const bar = await index.boundingBox()
  const heading = await first.boundingBox()
  expect(heading.y).toBeGreaterThanOrEqual(bar.y + bar.height)
  expect(heading.y).toBeLessThan(bar.y + bar.height + 25)
  await index.getByRole('button', { name: 'Tasks' }).click()
  await expect.poll(() => journal.evaluate((panel) => panel.scrollTop)).toBe(0)

  for (const [entry, path] of [[first, '/signe.png'], [last, '/portraits/ida.webp']]) {
    const face = entry.locator('img')
    await face.scrollIntoViewIfNeeded()
    await expect.poll(() => face.evaluate((img, path) =>
      img.naturalWidth > 0 && img.getAttribute('src') === (window.roomArt ? window.roomArt(path) : path), path),
    { timeout: 30000 }).toBe(true)
    expect(await journal.evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(journal).toBeHidden()
  await expect(journal.locator('.miniature img[src]')).toHaveCount(0)
  await page.keyboard.press('j')
  await first.scrollIntoViewIfNeeded()
  await expect(first.locator('img')).toHaveAttribute('src', /.+/, { timeout: 15000 })
  await page.keyboard.press('1')
  await expect(journal).toBeHidden()
  expect(errors).toEqual([])
})
