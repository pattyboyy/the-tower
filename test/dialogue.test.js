import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, noteOn, odds, passive, tier } from '../src/dialogue.js'
import { signe } from '../src/npcs/signe.js'
import { cast, personAt } from '../src/npcs/index.js'
import { scenes } from '../src/things.js'
import { locations } from '../src/locations.js'
import { distance } from '../src/navigation.js'

const fresh = () => ({ morale: 3, minutes: 0, rolls: {}, read: [] })
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key)
    assert.ok(i >= 0, node.key + ' -> ' + key)
    chat.choose(i)
  }
  return chat.current()
}
test('Every NPC can be approached from each entrance and has valid reply targets', () => {
  assert.equal(new Set(cast.map((p) => p.id)).size, cast.length)
  for (const person of cast) {
    const room = locations[person.room]
    const { look, spot } = person
    assert.equal(personAt(person.room, look.x, look.y - person.height * 0.6), person)
    // The library and the two oldest rooms route without a walkable test.
    assert.ok(!room.navigation.walkable?.(look))
    assert.ok(distance(look, spot) > 40)
    for (const exit of room.exits) assert.deepEqual(room.navigation.route(exit.arrival, spot).at(-1), spot)
  }
  // A door, a chair and a worn place in the floor are scenes on the same engine.
  for (const person of [...cast, ...scenes]) {
    const visited = new Set()
    function visit(key) {
      if (visited.has(key)) return
      visited.add(key)
      const node = person.nodes[key]
      assert.ok(node?.line && node.choices.length, key)
      // A side question may go back to wherever the scene was; those places are reached anyway.
      if (typeof node.after === 'string') visit(node.after)
      for (const c of node.choices) {
        if (!c.leave || c.to) visit(c.to)
        if (c.check) visit(c.check.miss)
      }
    }
    visit(person.start)
    assert.deepEqual(visited, new Set(Object.keys(person.nodes)), person.id)
  }
})
test('Signe remembers how Elias addressed her, including an apology', () => {
  const chat = conversation(signe, fresh())
  const cold = go(chat, 'papers', 'statement')
  assert.match(cold.line, /dispute/)
  assert.ok(!cold.choices.some((c) => c.to === 'witness'))
  const warmer = go(chat, 'why', 'joke', 'statement')
  assert.ok(warmer.choices.some((c) => c.to === 'witness'))
  assert.doesNotMatch(warmer.line, /dispute/)
})
test('A missed roll survives reload. New apartment evidence opens a second way to prove the case', () => {
  const p = fresh()
  const chat = conversation(signe, p, () => 0)
  assert.equal(odds(3, 11), 42)
  const miss = go(chat, 'ida', 'statement', 'rhythm')
  assert.equal(miss.key, 'static')
  assert.equal(miss.result.pass, false)
  const save = JSON.parse(JSON.stringify(p))
  save.read.push('bed', 'shelf', 'piano')
  save.rolls.bed = { pass: true }
  const again = conversation(signe, save, () => assert.fail('repeated roll'))
  const hub = go(again, 'statement')
  assert.equal(save.minutes, 3)
  assert.ok(!hub.choices.some((c) => c.check))
  assert.ok(hub.choices.some((c) => c.to === 'ledger'))
  assert.ok(hub.choices.some((c) => c.to === 'tickets'))
  go(again, 'brass', 'pen', 'record')
  assert.equal(save.facts.strikeReport, 'evidence')
})
test('Five distinct resolutions persist and cannot award a second reward', () => {
  for (const [report, path, morale] of [
    ['witnesses', ['answer', 'statement', 'witness', 'call', 'pen', 'joint'], 4],
    ['evidence', ['papers', 'apology', 'coat', 'statement', 'rhythm', 'pen', 'record'], 4],
    ['partial', ['ida', 'statement', 'pen', 'honest'], 3],
    ['fabricated', ['answer', 'statement', 'pen', 'lie', 'falsehood'], 2],
    ['unchanged', ['papers', 'statement', 'pen', 'refuse'], 3],
  ]) {
    const p = fresh()
    const final = go(
      conversation(signe, p, () => 0.97),
      ...path,
    )
    assert.equal(p.morale, morale)
    assert.equal(p.facts.strikeReport, report)
    assert.equal(p.facts.nightKeys, report === 'unchanged' ? 'elias' : 'signe')
    assert.equal(p.people.signe.entry, final.key)
    const saved = structuredClone(p)
    const again = conversation(signe, saved)
    assert.equal(again.current().key, final.after)
    // She may have more to say once she trusts him, but nothing here pays out twice.
    assert.ok(again.current().choices.every((c) => c.leave || ['alley', 'corner', 'copies', 'bread', 'round', 'booked', 'three'].includes(c.to)))
    assert.ok(again.current().choices.some((c) => c.leave))
    assert.equal(saved.morale, morale)
    assert.equal(saved.minutes, p.minutes)
  }
})

test('Tiers are named from the rules, and a thought with a number is a passive check', () => {
  assert.deepEqual([8, 9, 11, 12, 13, 15, 18].map(tier), ['Trivial', 'Easy', 'Medium', 'Medium', 'Hard', 'Severe', 'Impossible'])
  const scene = {
    id: 'bench',
    start: 'a',
    nodes: {
      a: {
        line: 'A bench.',
        thought: ['Attention', 'Somebody has sat here every night.', 2],
        thoughts: [
          ['Memory', 'You have sat here.'],
          ['Arithmetic', 'Four thousand nights.', 3],
        ],
        choices: [{ text: 'Go', leave: true }],
      },
    },
  }
  // A voice at nothing says nothing, and nobody is told that it failed.
  const quiet = fresh()
  let node = conversation(scene, quiet).current()
  assert.equal(node.thought, undefined)
  assert.deepEqual(node.thoughts, [['Memory', 'You have sat here.', undefined]])
  const sharp = fresh()
  sharp.voices = { Attention: 2, Arithmetic: 2 }
  node = conversation(scene, sharp).current()
  assert.deepEqual(node.thought, ['Attention', 'Somebody has sat here every night.', 2])
  assert.equal(node.thoughts.length, 1)
  assert.equal(passive[node.thought[2]], 'Medium')
})

test('The journal keeps every page of everybody in words', () => {
  for (const person of [...cast, ...scenes])
    for (const [key, node] of Object.entries(person.nodes)) {
      if (!node.entry) continue
      const p = { ...fresh(), facts: {}, people: { [person.id]: { visited: [key], rolls: {}, flags: {}, node: key, entry: key } } }
      const note = noteOn(person, p)
      assert.ok(typeof note === 'string' && !note.includes('=>'), person.id + '/' + key)
    }
  assert.equal(noteOn(cast[0], { ...fresh(), people: {} }), undefined)
  // A page he read before he caught the ball is not rewritten when he catches it.
  const nina = cast.find((person) => person.id === 'nina')
  const kept = (visited) =>
    noteOn(nina, { ...fresh(), facts: {}, people: { nina: { visited, rolls: {}, flags: {}, node: 'hub', entry: 'gala' } } })
  assert.match(kept(['hello', 'hub', 'gala', 'caught']), /They say they were asleep/)
  assert.match(kept(['hello', 'hub', 'caught', 'gala']), /somebody else in it/)
})
