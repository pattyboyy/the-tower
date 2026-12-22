import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, noteOn, stateOf, tally } from '../src/dialogue.js'
import { aboard, adrift, ahead, berth, ferry, landfall } from '../src/ferry.js'
import { ida } from '../src/ida.js'
import { give, outfit } from '../src/items.js'
import { bell, lampsDown } from '../src/locks.js'
import { canRead } from '../src/reading.js'

const been = (...visited) => ({ visited, rolls: {}, flags: {}, node: visited.at(-1) })
const statement = { signe: been('hello', 'statement') }
const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 10, read: [], rolls: {}, routes: [], beats: [], ...extra, facts: { sailed: true, called: 'brother', ...extra.facts }, knows: { ...extra.knows }, people: { ...extra.people } })
const to = (node) => node.choices.map((c) => c.to ?? 'leave')
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key)
    assert.ok(i >= 0, node.key + ' -> ' + key + ' of ' + to(node))
    chat.choose(i)
  }
  return chat.current()
}
const nights = {
  signed: { minutes: bell, facts: { night: 'side-door', nightKeys: 'signe', signeOutside: true, strikeReport: 'evidence', rail: 'door' }, people: { ...statement, sidedoor: been('door', 'open', 'written'), ida: been('rail', 'ticket', 'door', 'aboard') } },
  nobody: { minutes: bell, facts: { night: 'side-door', rail: 'nothing', called: 'porter', notices: 'struck' }, people: { sidedoor: been('door', 'empty'), ida: been('rail', 'none', 'keep', 'aboard') } },
  kept: { minutes: lampsDown + 2, facts: { night: 'side-door', nightKeys: 'elias', rail: 'sorry', theRing: 'sea' }, people: { ...statement, ida: been('rail', 'ticket', 'sorry', 'aboard') } },
  early: { minutes: 12, facts: { night: 'hour-early', rail: 'chair', theRing: 'hut', notices: 'live' }, people: { ida: been('rail', 'ticket', 'chair', 'wait', 'aboard') } },
  sat: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'signe', atStep: 'left', rail: 'nothing' }, people: { ...statement, ida: been('rail', 'ticket', 'knock', 'stay', 'keep', 'aboard') } },
  both: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'elias', theRing: 'sea', notices: 'live', rail: 'hum' }, knows: { corroborated: true }, people: { ...statement, ida: been('rail', 'ticket', 'hum', 'aboard') } },
}
const minds = [
  {},
  { read: ['piano', 'fridge'], knows: { corner: true, letter: true, post: true, chair: true, tablenine: true, whyAVale: true, arvidAlive: true, answered: true }, people: { letters: been('stack', 'first', 'middle', 'last') } },
  { read: ['piano'], knows: { chair: true, anniversary: true }, people: { signe: been('hello', 'ida', 'metronome', 'statement'), hut: been('desk', 'porter', 'corner', 'island') } },
]
const mix = (n, m) => night({ ...n, ...m, facts: n.facts, knows: { ...n.knows, ...m.knows }, people: { ...n.people, ...m.people } })
// The same every time, and not the same as each other.
function chance(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

test('Whatever he does aboard, there is always something else to say, and the boat always gets there', () => {
  const reached = new Set()
  let seed = 0
  for (const [name, n] of Object.entries(nights))
    for (const m of minds)
      for (let times = 0; times < 60; times++) {
        const random = chance(++seed)
        const p = mix(n, m)
        if (n.people.ida.visited.includes('ticket')) give(p, 'tickets')
        if (times % 2) give(p, 'prybar')
        const said = []
        for (let steps = 0; !p.facts.crossed || steps === 0; steps++) {
          assert.ok(steps < 260, name + ' goes round and round: ' + said.slice(-12))
          const chat = conversation(ferry, p, random)
          let node = chat.current()
          for (;;) {
            reached.add(node.key)
            assert.doesNotMatch(berth(p), /undefined/)
            for (const next of ahead(p)) assert.doesNotMatch(next, /undefined/)
            const words = [node.line, node.speaker, node.direction, node.thought?.[1], ...(node.thoughts ?? []).map((t) => t[1]), ...(node.others ?? []).flat()].join(' ')
            assert.doesNotMatch(words, /undefined|null|=>|!|"|'|NaN/, name + '/' + node.key + ': ' + words)
            assert.ok(node.choices.length, name + '/' + node.key + ' has no way out')
            // He says a thing to her once.
            for (const c of node.choices) if (ferry.nodes[c.to] && ['door', 'corner', 'shoes', 'manager', 'chair', 'name', 'light', 'sorry'].includes(c.to)) assert.ok(!p.people.ida.visited.includes(c.to) && !p.people.ferry.visited.includes(c.to), c.to)
            const fresh = node.choices.filter((c) => !p.people.ferry.visited.includes(c.to))
            const from = fresh.length && random() < 0.7 ? fresh : node.choices
            const pick = from[(random() * from.length) | 0]
            said.push(pick.to)
            const next = chat.choose(node.choices.indexOf(pick))
            if (!next) break
            node = next
          }
        }
        for (const key of p.people.ferry.visited) reached.add(key)
        assert.ok(['slept', 'watched'].includes(p.facts.crossed))
        assert.equal(p.facts.midnight === 'book', canRead(p), name)
        assert.equal(berth(p, false), 'landing')
        assert.doesNotMatch(landfall(p), /undefined|null|=>/)
        assert.equal(typeof noteOn(ferry, p), 'string')
        assert.equal(p.facts.rail, n.facts.rail, 'what he said at the rail is what he said at the rail')
      }
  assert.deepEqual(Object.keys(ferry.nodes).filter((key) => !reached.has(key)), [])
})

test('What did not fit on the quay goes on the table, and nothing twice', () => {
  const p = mix(nights.signed, minds[1])
  const chat = conversation(ferry, p)
  const table = go(chat, 'sit', 'drink')
  assert.match(table.line, /So that’s what it looks like/)
  // Father is alive, but that is one of the things that he has not told her.
  for (const [key, there] of [['more', true], ['post', false], ['where', false], ['plans', false]]) assert.equal(to(table).includes(key), there, key)
  const more = go(chat, 'more')
  assert.match(more.line, /^“I know it wasn’t,”/)
  assert.deepEqual(to(more), ['corner', 'shoes', 'manager', 'name', 'light', 'sorry'])
  for (const key of ['corner', 'shoes', 'manager', 'name', 'light', 'sorry']) assert.equal(chat.current().choices.find((c) => c.to === key).text, ida.nodes.yours.choices.find((c) => c.to === key).text)
  const wind = go(chat, 'corner')
  assert.match(wind.line, /tells me what the wind’s doing/)
  // It is not the lot until it is. Whatever he puts off, he can come back to.
  assert.ok(!to(go(chat, 'shoes', 'manager')).includes('lot'))
  assert.ok(to(go(chat, 'window')).includes('more'))
  assert.match(go(chat, 'more').line, /room for it/)
  // She knows that he knows now, and need not be told it again.
  assert.deepEqual(to(go(chat, 'name')), ['sorry', 'lot'])
  assert.match(go(chat, 'lot').thought[1], /third floor/)
  const after = to(go(chat, 'window'))
  assert.deepEqual(['more', 'post', 'plans', 'where'].map((key) => after.includes(key)), [false, true, true, false])
  // He has said the one thing, and there is nothing else on him.
  const bare = mix({ ...nights.kept }, minds[0])
  assert.ok(to(go(conversation(ferry, bare), 'sit', 'drink')).includes('more'), 'he has not told her about the knock')
  bare.people = { ...bare.people, ferry: undefined, ida: been('rail', 'door', 'sorry', 'aboard') }
  delete bare.people.ferry
  assert.ok(!to(go(conversation(ferry, bare), 'sit', 'drink')).includes('more'))
})

test('Nobody asks about a man who has not been mentioned', () => {
  // He saw who was at the corner. That does not say where the man went after it.
  const p = mix({ ...nights.nobody, knows: { corner: true } }, minds[0])
  const chat = conversation(ferry, p)
  assert.deepEqual(to(go(chat, 'sit', 'drink')).slice(0, 2), ['more', 'where'])
  assert.match(chat.current().choices[0].text, /won’t keep/)
  assert.match(landfall(p), /That’s Pappa/)
  assert.match(go(chat, 'more', 'corner', 'lot', 'window', 'where').line, /where he writes from.*Pappa/)
  assert.deepEqual(to(chat.current()), ['post', 'window'])
  assert.ok(to(go(chat, 'window')).includes('plans'))
  assert.match(landfall(p), /“He’s come for the post,”/)
})

test('Once a cup has gone back it stays there', () => {
  for (const how of ['put', 'washed']) {
    const p = mix(nights.signed, { knows: { post: true }, people: { signe: been('hello', 'statement') } })
    const chat = conversation(ferry, p)
    assert.equal(berth(p), 'standing')
    go(chat, 'sit', 'drink', 'cups', how)
    assert.equal(berth(p), 'saloon clear')
    assert.match(adrift(p), /nobody in it/)
    for (const path of [['window'], ['more'], ['manager'], ['lot'], ['window'], ['heard', 'getup'], ['window'], ['benches'], ['window'], ['midnight']]) {
      const node = go(chat, ...path)
      assert.doesNotMatch(node.line + node.choices.map((c) => c.text), /tea|her cup (over|down|round)/, how + ' ' + path)
    }
    // And once the clock has said so, they are a good way out.
    assert.doesNotMatch(go(chat, 'window').direction, /tower|floors/)
  }
})

test('Nobody had ever asked', () => {
  const p = mix(nights.kept, minds[2])
  give(p, 'prybar')
  const chat = conversation(ferry, p)
  assert.deepEqual(to(go(chat, 'sit', 'drink', 'upright')), ['prise', 'whose', 'window'])
  go(chat, 'prise', 'whose', 'right', 'asking')
  assert.equal(p.facts.upright, 'open')
  const play = go(chat, 'play')
  assert.equal(play.cue, 'waltz')
  assert.match(play.others[0][1], /^At the far end.*I knocked, and it stopped/)
  assert.equal(berth(p), 'piano signe')
  const end = go(chat, 'end')
  const { check } = end.choices.find((c) => c.to === 'top')
  const labels = tally(check, p, stateOf(p, p.people.ferry)).parts.map(([label]) => label)
  assert.ok(labels.some((x) => /counting/.test(x)) && labels.some((x) => /rush the good bits/.test(x)))
  // Early or not, she is pleased.
  const roll = (value) => {
    const q = structuredClone(p)
    const one = conversation(ferry, q, () => value)
    one.choose(0)
    return [q, one.current()]
  }
  const [late, there] = roll(0.99)
  const [early, laughed] = roll(0)
  assert.deepEqual([there.key, laughed.key], ['top', 'rushed'])
  assert.deepEqual([there.cue, laughed.cue], ['top-note', 'top-early'])
  assert.deepEqual([late.morale, early.morale], [p.morale + 1, p.morale + 1])
  assert.ok(!to(go(conversation(ferry, late), 'lid', 'window')).includes('upright'))
})

test('She has the last bench to herself, and may have the keys as well', () => {
  assert.deepEqual(
    Object.entries(nights).filter(([, n]) => aboard(stateOf(mix(n, minds[0])))).map(([name]) => name),
    ['kept', 'early', 'both'],
  )
  const p = mix(nights.kept, minds[0])
  const bench = go(conversation(ferry, p), 'sit', 'drink', 'signe')
  assert.equal(bench.speaker, 'Signe Lindholm')
  assert.match(bench.line, /Booked till eight/)
  assert.deepEqual(to(bench), ['ring', 'ought', 'window'])
  // He may think about it first.
  assert.ok(to(go(conversation(ferry, p), 'ought', 'beside', 'window')).includes('ring'))
  assert.ok(!to(go(conversation(ferry, p), 'ring', 'window')).some((key) => ['ring', 'signe', 'fetch'].includes(key)))
  assert.equal(p.facts.theRing, 'signe')
  // Nobody has told him who she is, and he left the keys on a hatch.
  const q = mix(nights.early, minds[0])
  const stranger = go(conversation(ferry, q), 'sit', 'drink', 'signe')
  assert.equal(stranger.speaker, 'A woman in a ferry cap')
  assert.deepEqual(to(stranger), ['fetch', 'ought', 'window'])
  // She has said who she is, and after that he knows.
  assert.equal(go(conversation(ferry, q), 'ought').speaker, 'Signe Lindholm')
  assert.match(go(conversation(ferry, q), 'fetch').line, /reading out the labels/)
  assert.ok(!to(go(conversation(ferry, mix(nights.signed, minds[0])), 'sit', 'drink')).includes('signe'))
  assert.equal(berth(mix(nights.both, minds[0])), 'standing signe malte')
})

test('Midnight is whatever he left it to be', () => {
  const at = (name, change = {}, people = {}) => {
    const p = mix({ ...nights[name], facts: { ...nights[name].facts, ...change } }, { people })
    const chat = conversation(ferry, p)
    const clock = go(chat, 'sit', 'drink', 'midnight')
    return [p, clock, chat]
  }
  const [p, clock, chat] = at('signed')
  assert.deepEqual(to(clock), ['listening', 'window'])
  assert.equal(clock.choices[0].leave, true)
  assert.equal(chat.choose(0), undefined)
  // The reading has a page of its own. Then he comes in out of the cold.
  assert.equal(p.people.ferry.node, 'listening')
  assert.equal(berth(p), 'sea')
  assert.match(conversation(ferry, p).current().line, /lovely voice for it/)
  const out = (name, change, people) => {
    const [, node, talk] = at(name, change, people)
    assert.deepEqual(to(node), ['stern', 'window'])
    return go(talk, 'stern')
  }
  assert.match(out('nobody').line, /It is not the set/)
  assert.match(out('early').line, /little Oona/)
  // She laid the reel on its face, and there is nothing to read from.
  assert.match(out('kept', {}, { oona: been('desk', 'silence') }).line, /It is not the set/)
  assert.match(out('kept').line, /What’s he waiting for/)
  assert.deepEqual(out('kept').thought, ['Duty', 'Yes, sir.'])
  assert.equal(out('kept').cue, 'callsign')
})

test('It is the first time he has slept in the dark for eleven years', () => {
  const p = mix(nights.kept, minds[0])
  const chat = conversation(ferry, p)
  const cups = go(chat, 'sit', 'drink', 'cups')
  assert.match(cups.line, /about the only walk I get/)
  go(chat, 'put', 'window', 'midnight', 'stern')
  assert.deepEqual(go(chat, 'after').thought, ['Appetite', 'It is a good blanket.'])
  assert.equal(berth(p), 'late signe')
  const { health } = p
  assert.match(go(chat, 'watch', 'sleep').line, /Some time after two/)
  assert.equal(p.health, health + 1)
  assert.deepEqual([berth(p), berth(p, false)], ['asleep signe', 'landing'])
  assert.match(landfall(p), /you did not put it there/)
  const q = mix(nights.nobody, minds[0])
  go(conversation(ferry, q), 'sit', 'drink', 'cups', 'washed', 'window', 'midnight', 'stern', 'after', 'watch', 'up')
  assert.equal(q.facts.crossed, 'watched')
  assert.match(landfall(q), /He has left you the lamp/)
})
