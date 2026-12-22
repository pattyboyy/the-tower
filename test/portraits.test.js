import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { cast, rides } from '../src/npcs/index.js'
import { residents, visits } from '../src/npcs/residents.js'
import { portraits, speakerPortrait } from '../src/speakers.js'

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
