import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { cast, rides } from '../src/npcs/index.js'
import { residents, visits } from '../src/npcs/residents.js'
import { portraits, preparePortraits, prepareRoomPortraits, speakerPortrait } from '../src/speakers.js'

test('Every resident has a painting, including the other half of the ballroom conversation', () => {
  for (const person of [...cast, ...residents, ...rides, ...visits]) {
    const art = portraits.get(person.name)
    assert.ok(art, person.name)
    if (person.id) assert.equal(person.portrait, art)
    if (person.partner) assert.ok(portraits.has(person.partner))
  }
  assert.equal(portraits.get('Signe Lindholm'), '/signe.png')
  const sources = new Set(portraits.values())
  assert.equal(sources.size, portraits.size)
  const root = new URL('../public/portraits/', import.meta.url)
  const files = readdirSync(root).filter((file) => file.endsWith('.webp'))
  assert.equal(files.length, sources.size - 1)
  for (const file of files) {
    assert.ok(sources.has('/portraits/' + file), file)
    const data = readFileSync(new URL(file, root))
    assert.equal(data.toString('ascii', 8, 12), 'WEBP')
    assert.equal(data.readUInt32LE(4) + 8, data.length)
  }
})

test('The portrait follows the latest speaker through an exchange, never the next line', () => {
  const npc = (who) => ({ kind: 'npc', who })
  const lines = [npc('Alva Sj\u00f6din'), npc('Ludvig Bergman'), { kind: 'voice', who: 'Duty' }, npc('The door')]
  assert.equal(speakerPortrait(lines, 1).src, '/portraits/alva.webp')
  assert.equal(speakerPortrait(lines, 2).src, '/portraits/ludvig.webp')
  assert.equal(speakerPortrait(lines, 2).name, 'Ludvig Bergman')
  assert.equal(speakerPortrait(lines, 2).role, 'The Lamp Ballroom')
  assert.equal(speakerPortrait(lines, 3).src, '/portraits/ludvig.webp')
  assert.equal(speakerPortrait(lines, 4), undefined)
  assert.equal(speakerPortrait([npc('A woman in a ferry cap')], 1), undefined)
  assert.equal(speakerPortrait([npc('A man with a lantern')], 1), undefined)
  for (const name of ['Ida Vale', 'The purser', 'The man at the hut', 'Your father'])
    assert.ok(speakerPortrait([npc(name)], 1), name)
})

function imageEnvironment(t) {
  const original = { Image: globalThis.Image, window: globalThis.window }
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })
  globalThis.window = {}
}

test('First meetings prepare just the current contact and release failed images for a retry', async (t) => {
  imageEnvironment(t)
  const decoded = []
  globalThis.Image = class {
    async decode() {
      decoded.push(this.src)
      if (this.src.endsWith('ludvig.webp')) {
        throw new Error('unavailable')
      }
    }
  }
  const signe = preparePortraits({ name: 'Signe Lindholm' })
  assert.deepEqual([...signe.keys()], ['/signe.png'])
  assert.equal(preparePortraits({ name: 'A woman in a ferry cap' }).size, 0)
  window.roomArt = (src) => 'offline:' + src
  const pair = preparePortraits(cast.find((person) => person.partner))
  await Promise.resolve()
  assert.deepEqual(decoded, ['/signe.png', 'offline:/portraits/alva.webp', 'offline:/portraits/ludvig.webp'])
  assert.equal(pair.get('/portraits/alva.webp').src, 'offline:/portraits/alva.webp')
  assert.equal(pair.has('/portraits/ludvig.webp'), false)
})

test('Preparing a destination starts only present contacts and never waits for a portrait', (t) => {
  imageEnvironment(t)
  const started = []
  globalThis.Image = class {
    decode() {
      started.push(this.src)
      return new Promise(() => {})
    }
  }
  const clerk = cast.find((person) => person.id === 'karin')
  const staff = { name: 'Signe Lindholm', away: (facts) => facts.posted }
  const list = [clerk, staff]
  const first = prepareRoomPortraits(list, { posted: true })
  assert.deepEqual(started, [clerk.portrait])
  assert.equal(first.has(staff), false)
  const face = first.get(clerk).get(clerk.portrait)
  assert.equal(face.fetchPriority, 'low')
  assert.strictEqual(first.get(clerk).get(clerk.portrait), face)
  const second = prepareRoomPortraits(list, { posted: false })
  assert.equal(second.get(staff).get('/signe.png').src, '/signe.png')
  assert.notEqual(second.get(clerk).get(clerk.portrait), face)
})
