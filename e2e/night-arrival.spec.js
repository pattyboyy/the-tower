import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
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
    await expect(page.locator('#arrival-gauge')).toBeHidden()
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

test('The offline tower measures artwork bytes and serves the same files with either decoder', async ({ page }, info) => {
  // Exercise the real packer with a small stand-in for the production bundle.
  const cwd = info.outputPath('offline')
  const dist = join(cwd, 'dist')
  mkdirSync(join(dist, 'portraits'), { recursive: true })
  mkdirSync(join(dist, 'assets'))
  const markup = readFileSync('index.html', 'utf8')
    .replace('/src/main.js', '/assets/start.js')
    .replace('</head>', '<link rel="stylesheet" href="/assets/start.css"></head>')
  writeFileSync(join(dist, 'assets/start.css'), '')
  writeFileSync(join(dist, 'index.html'), markup)
  writeFileSync(join(dist, 'assets/start.js'), '')
  writeFileSync(join(dist, 'porter.png'), '')
  writeFileSync(join(dist, 'loft.png'), 'room01')
  writeFileSync(join(dist, 'signe.png'), 'face')
  writeFileSync(join(dist, 'portraits/bengt.webp'), 'hi')
  execFileSync(process.execPath, [resolve('scripts/standalone.js')], { cwd })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    if (location.search) Object.defineProperty(Uint8Array, 'fromBase64', { value: undefined })
    window.steps = []
    const observer = new MutationObserver((records) => {
      for (const record of records) window.steps.push(record.oldValue)
    })
    observer.observe(document, { subtree: true, attributeOldValue: true, attributeFilter: ['aria-valuenow'] })
  })
  const url = pathToFileURL(join(dist, 'Apartment 4B.html')).href
  for (const query of ['', '?legacy']) {
    await page.goto(url + query)
    const bar = page.getByRole('progressbar')
    await expect(bar).toHaveAttribute('aria-valuenow', '100')
    await expect(page.locator('#arrival-rail')).toHaveAttribute('stroke-dashoffset', '0')
    expect(await bar.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    expect(await page.evaluate(() => window.steps)).toEqual([null, '0', '50', '83'])
    const files = await page.evaluate(async () => {
      const result = []
      for (const name of ['/loft.png', '/signe.png', '/portraits/bengt.webp']) {
        const url = window.roomArt(name)
        const response = await fetch(url)
        result.push([url.split(':')[0], response.headers.get('content-type'), await response.text()])
      }
      return result
    })
    const scheme = query ? 'data' : 'blob'
    expect(files).toEqual([[scheme, 'image/png', 'room01'], [scheme, 'image/png', 'face'], [scheme, 'image/webp', 'hi']])
  }
})
