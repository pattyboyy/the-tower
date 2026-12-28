import { test, expect } from '@playwright/test'
import { locations } from '../src/locations.js'

import { focusY, overviewScale } from '../src/framing.js'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const sideTrips = {
  rink: [436, 289, 'Rink level'],
  cocoa: [84, 274, 'Half landing'],
  pendulum: [639, 237, 'Copper hatch'],
  backdrop: [608, 189, 'Scenic gallery'],
  lighting: [704, 313, 'Half landing'],
  winding: [583, 197, 'Winch gallery'],
  transmitter: [391, 165, 'Equipment gallery'],
  chapel: [565, 447, 'Sanctuary'],
  jazz: [446, 569, 'Dance floor'],
  cinema: [597, 461, 'Stage'],
  greenhouse: [455, 555, 'Garden paths'],
  penthouse: [496, 408, 'Private lounge'],
  storage: [481, 592, 'Flooded aisles'],
  boiler: [392, 287, 'Upper catwalk'],
}

// Each itinerary uses the actual labels, floor panel, approach and return
// animations. Split the long walk into independent browser sessions.
const tours = {
  'The Midnight Orchard':
    'hall harvest pears beekeeper pears cider barrels harvest barrels cider pears harvest hall',
  'The Black Swan Ice Palace': 'hall skates blade rink organ cocoa skates cocoa organ rink blade skates hall',
  'The Bureau of Borrowed Time':
    'hall claims watch pendulum twelve minute twelve claims twelve pendulum watch claims hall',
  'The Dawn Works':
    'hall clocking colour backdrop horizon lighting clocking lighting horizon backdrop colour clocking hall',
  'Crosswind Line':
    'hall rotunda luggage winding platform gondola platform:rear gondola:rear platform rotunda platform winding luggage rotunda hall',
  'Imperial Moth Hotel':
    'hall reception cloakroom linen ballroom suite ballroom reception ballroom linen cloakroom reception hall',
  'Sixth floor':
    'hall promenade beach bathhouse promenade restaurant beach restaurant promenade bathhouse beach promenade hall',
  'Tenth floor': 'hall radio studio radio transmitter foley radio foley transmitter radio hall',
  'Third floor': 'hall postal sorting dispatch archive postal archive dispatch sorting postal hall',
  'Fourth floor':
    'hall collector hall utility laundry utility hall library passage chapel passage library hall',
  'Upper floors':
    'hall executive penthouse executive landing corner residential daycare residential corner landing stairs greenhouse stairs gallery stairs landing hall',
  'Ground floor and clubs':
    'hall lobby gallery security gallery neon jazz neon cinema neon bowling neon gallery lobby hall',
  Basement: 'hall tunnel junction storage junction boiler junction tunnel hall',
}
for (const [title, itinerary] of Object.entries(tours))
  test(title, async ({ page }) => {
    test.setTimeout(360000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: 920, height: 620 })
    await page.goto(
      process.env.TEST_OFFLINE &&
        [
          'The Midnight Orchard',
          'The Black Swan Ice Palace',
          'The Bureau of Borrowed Time',
          'The Dawn Works',
          'Crosswind Line',
          'Imperial Moth Hotel',
          'Third floor',
          'Sixth floor',
          'Tenth floor',
          'Basement',
        ].includes(title)
        ? pathToFileURL(resolve('dist/Apartment 4B.html')).href + '?open'
        : '/?open',
    )
    if (
      [
        'The Midnight Orchard',
        'The Black Swan Ice Palace',
        'The Bureau of Borrowed Time',
        'The Dawn Works',
        'Crosswind Line',
        'Imperial Moth Hotel',
        'Third floor',
        'Sixth floor',
        'Tenth floor',
      ].includes(title)
    )
      await page.locator('#audio').click()
    let current = 'apartment'
    for (const step of itinerary.split(' ')) {
      const [next, pair] = step.split(':')
      const door = locations[current].exits.find((e) => e.to === next && e.pair === pair)
      await test.step(current + ' to ' + next, async () => {
        // Some physical openings are outside the follow camera.
        await page.keyboard.press('0')
        if (door.elevator) {
          await page.locator('#elevator').dblclick()
          await page
            .locator('#panel .choice')
            .filter({ hasText: locations[next].title })
            .click({ timeout: 55000 })
        } else await page.getByRole('button', { name: 'Go to ' + door.label, exact: true }).dblclick()
        await expect(page.locator('h1')).toHaveText(locations[next].title, { timeout: 55000 })
        await expect(page.locator('#game')).not.toHaveClass(/crossing/)
        const location = locations[next]
        await expect(page.locator('.passage')).toHaveCount(location.doors.length)
        if (sideTrips[next]) {
          const [x, y, level] = sideTrips[next]
          const entry = location.exits.find((e) => e.to === current).arrival
          const cy = focusY(entry.y, location.playerScale)
          const zoom = overviewScale(location.camera, entry.x, cy, 920, 620)
          await page.keyboard.press('0')
          await page.keyboard.press('h')
          await page.waitForTimeout(300)
          await page.mouse.dblclick(460 + (x - entry.x) * zoom, 310 + (y - cy) * zoom)
          await page.keyboard.press('h')
          await expect(page.locator('#level')).toHaveText(level, { timeout: 55000 })
          await expect(page.locator('#destination')).toHaveCSS('display', 'none', { timeout: 30000 })
        }
        expect(errors).toEqual([])
      })
      current = next
    }
  })

test('The morale gauge distinguishes a capped slot from a point Elias can recover', async ({ page }) => {
  test.setTimeout(90000)
  await page.addInitScript(() => {
    localStorage.setItem('apartment-4b.v1', JSON.stringify({ morale: 3, thoughts: { 'arvids-boy': {} } }))
  })
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/')
  const morale = page.locator('#morale')
  await expect(morale).toHaveAttribute('title', 'Morale 3/4')
  for (const width of [1024, 320]) {
    await page.setViewportSize({ width, height: 700 })
    await expect(morale.locator('.bar i')).toHaveCount(5)
    await expect(morale.locator('.empty:not(.shut)')).toHaveCSS('background-image', 'none')
    await expect(morale.locator('.shut')).toHaveCSS('background-image', /repeating-linear-gradient/)
    await expect(morale.locator('.shut')).toBeInViewport()
  }
  await page.locator('#character').click()
  await expect(page.locator('.condition .shut')).toHaveCSS('background-image', /repeating-linear-gradient/)
  await expect(page.locator('.condition')).toContainText('3 / 4')
})

test('Movement hints leave the character and action shortcuts clear', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/')
  const hints = page.locator('#hints')
  await expect(hints).toBeVisible()
  await expect(hints.locator('span')).toHaveText(['Click to move', 'Double-click to run', 'Scroll to zoom', 'Full room'])
  await expect(hints.locator('svg[aria-hidden="true"]')).toHaveCount(4)
  const symbols = await hints.locator('svg').evaluateAll((icons) => icons.map((icon) => icon.innerHTML))
  expect(symbols[0]).not.toBe(symbols[1])
  await page.evaluate(() => document.fonts.ready)
  for (const width of [981, 1024, 1151, 1224, 1250, 1251, 1366, 1520]) {
    await page.setViewportSize({ width, height: 700 })
    const [character, instructions, actions] = await Promise.all([
      page.locator('#character').boundingBox(),
      hints.boundingBox(),
      page.locator('.actions').boundingBox(),
    ])
    const middle = (box) => box.y + box.height / 2
    expect(Math.abs(middle(instructions) - middle(character))).toBeLessThan(1)
    const inset = await hints.evaluate((el) => Math.abs(parseFloat(getComputedStyle(el, '::before').left)))
    expect(instructions.x - inset).toBeGreaterThan(character.x + character.width)
    expect(instructions.x + instructions.width + inset).toBeLessThan(actions.x)
  }
  await page.setViewportSize({ width: 990, height: 720 })
  for (const key of ['j', 'Escape']) {
    await page.keyboard.press(key)
    await expect(page.locator('#panel')).toBeVisible()
    await expect(hints).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(page.locator('#panel')).toBeHidden()
    await expect(hints).toBeVisible()
  }
  for (const [width, height] of [[980, 700], [1100, 650], [360, 782]]) {
    await page.setViewportSize({ width, height })
    await expect(hints).toBeHidden()
    await expect(page.locator('#eye')).toBeInViewport()
  }
})

test('Room and floor labels stay legible beside the clock and controls', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto(process.env.TEST_OFFLINE ? pathToFileURL(resolve('dist/Apartment 4B.html')).href : '/')
  await page.evaluate(() => document.fonts.ready)
  const labels = Object.values(locations).flatMap(({ title, navigation, level, exits }) => {
    const floors = navigation.floors?.map((floor) => floor.label) ?? []
    return [...new Set([level(exits[0].arrival), ...floors])].map((floor) => [title, floor])
  })
  for (const width of [280, 315, 316, 320, 355, 356, 375, 380, 390, 399, 400, 530, 531, 631, 1020]) {
    await page.setViewportSize({ width, height: 700 })
    const overlaps = await page.evaluate((labels) => {
      // Measure one label at a time in the same space the game gives it.
      const original = document.querySelector('.location')
      const plate = original.cloneNode(true)
      const tools = document.querySelector('.tools')
      const text = plate.querySelector('div')
      original.replaceWith(plate)
      const left = tools.getBoundingClientRect().left + parseFloat(getComputedStyle(tools, '::before').left)
      const inset = parseFloat(getComputedStyle(plate, '::before').right)
      const issues = labels.filter(([title, floor]) => {
        plate.querySelector('h1').textContent = title
        plate.querySelector('.level').textContent = floor
        const bounds = plate.getBoundingClientRect()
        const clock = tools.getBoundingClientRect()
        const narrow = innerWidth <= 530
        return !(bounds.right - inset < left) || text.scrollWidth > text.clientWidth + 1 ||
          text.getBoundingClientRect().right > bounds.right + 1 || clock.right > innerWidth ||
          (narrow && (clock.left - bounds.right < 12 || bounds.height > 72))
      })
      plate.replaceWith(original)
      return issues
    }, labels)
    expect(overlaps, String(width)).toEqual([])
  }
})
