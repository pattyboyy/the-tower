import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, noteOn } from '../src/dialogue.js'
import { clock, ground, homeward, island, next, waiting } from '../src/island.js'
import { give, outfit, wear } from '../src/items.js'
import { island as pictures, room } from '../src/lighthouse.js'
import { bell, lampsDown } from '../src/locks.js'
import { review } from '../src/tasks.js'

const been = (...visited) => ({ visited, rolls: {}, flags: {}, node: visited.at(-1) })
const night = (extra = {}) =>
  outfit({
    health: 4, morale: 3, minutes: bell, read: [], rolls: {}, routes: [], beats: [],
    ...extra,
    facts: { sailed: true, crossed: 'slept', called: 'brother', ...extra.facts },
    knows: { ...extra.knows },
    people: { ferry: been('sit', 'drink', 'landing'), ...extra.people },
  })
const to = (node) => node.choices.map((c) => c.to)
const words = (node) => [node.line, node.speaker, node.direction, node.thought?.[1], ...(node.thoughts ?? []).map((t) => t[1]), ...(node.others ?? []).flat()].filter(Boolean).join(' ')
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key)
    assert.ok(i >= 0, node.key + ' -> ' + key + ' of ' + to(node))
    chat.choose(i)
  }
  return chat.current()
}
const signe = been('hello', 'ida', 'statement', 'father', 'sorry')
const nights = {
  signed: { facts: { night: 'side-door', nightKeys: 'signe', strikeReport: 'evidence', midnight: 'book' }, knows: { heOpen: true, strikeWon: true, corner: true }, people: { signe, sidedoor: been('door', 'open', 'written'), ida: been('rail', 'ticket', 'aboard') } },
  nobody: { facts: { night: 'side-door', notices: 'struck' }, people: { sidedoor: been('door', 'empty'), ida: been('rail', 'none', 'aboard') } },
  early: { minutes: 12, facts: { night: 'hour-early', nightKeys: 'signe', over: 12 }, people: { ida: been('rail', 'ticket', 'relief', 'aboard') } },
  left: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'signe', atStep: 'left', signeOutside: true }, knows: { logSaysNot: true }, people: { signe, ida: been('rail', 'ticket', 'knock', 'stay', 'aboard') } },
  both: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'elias', pledge: 'returned' }, knows: { hollow: true, corroborated: true, toldSigne: true }, people: { signe, ida: been('rail', 'ticket', 'hum', 'aboard'), ferry: been('sit', 'signe', 'arriving') } },
}
const minds = [
  {},
  { read: ['piano', 'fridge'], knows: { corner: true, letter: true, collar: true, selmaAnswered: true, selmaTold: true, pairs: true, arvidAlive: true, whyAVale: true }, people: { letters: been('stack', 'first', 'middle', 'last'), selma: been('round'), olaf: been('glass'), vera: been('sit'), klara: been('hello') } },
]
const mix = (n, m) => night({ ...n, ...m, facts: { ...n.facts }, knows: { ...n.knows, ...m.knows }, people: { ...n.people, ...m.people } })
const kit = [(p) => p, (p) => (give(p, 'jug'), give(p, 'photographs'), give(p, 'service-watch'), p), (p) => (give(p, 'pear'), give(p, 'skates'), p), (p) => (give(p, 'dinner-jacket'), wear(p, 'dinner-jacket'), give(p, 'skates'), wear(p, 'skates'), p), (p) => (give(p, 'shirtsleeves'), wear(p, 'shirtsleeves'), p)]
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
const painted = (name) => pictures[name] ?? room(name)

test('Whoever he brings and whatever he says, it gets light, and he has his letters', () => {
  const reached = new Set()
  let seed = 0
  for (const [name, n] of Object.entries(nights))
    for (const m of minds)
      for (let times = 0; times < 80; times++) {
        const random = chance(++seed)
        const p = kit[times % kit.length](mix(n, m))
        const wanders = 0.15 + 0.8 * random()
        let steps = 0
        for (let open = true; open; ) {
          // The page may be shut on any of it, and opened again.
          const chat = conversation(island, p, random)
          for (let node = chat.current(); ; ) {
            assert.ok(++steps < 220, name + ' goes round and round at ' + node.key)
            reached.add(node.key)
            const text = words(node)
            assert.doesNotMatch(text, /undefined|null|=>|!|"|'|NaN| {2}| [,.]/, name + '/' + node.key + ': ' + text)
            assert.ok(node.choices.length, name + '/' + node.key + ' has no way out')
            for (const place of [ground(p), ...next(p)]) assert.ok(painted(place), node.key + ' is somewhere that nobody has painted: ' + place)
            assert.match(waiting(p), /^[A-Z].*\.$/)
            assert.ok(clock(p))
            // Nobody has said it since the Gala, and he is not going to say it early.
            if (node.key !== 'name') for (const [who, said] of [[node.speaker ?? 'Your father', node.line], ...(node.others ?? [])]) if (who === 'Your father') assert.doesNotMatch(said, /“[^”]*Elias[^”]*” says your father|says your father\. “[^”]*Elias/, node.key)
            const fresh = node.choices.filter((c) => !p.people.island.visited.includes(c.to))
            const on = node.choices.filter((c) => ['ten', 'stair'].includes(c.to))
            const from = on.length && random() > wanders ? on : fresh.length ? fresh : node.choices
            const pick = from[(random() * from.length) | 0]
            const after = chat.choose(node.choices.indexOf(pick))
            if (!after) {
              open = !p.facts.named
              break
            }
            if (random() < 0.04) break
            node = after
          }
        }
        for (const key of p.people.island.visited) reached.add(key)
        assert.ok(['on', 'back', 'stay'].includes(p.facts.after))
        assert.ok(['hung', 'kept', 'jacket', 'bare'].includes(p.facts.peg))
        assert.match(ground(p), /^morning flag/)
        const card = homeward(p)
        assert.match(card, /^“By hand, then,” says the purser/)
        assert.doesNotMatch(card, /undefined|null|=>|!|"|'| {2}/)
        assert.equal(typeof noteOn(island, p), 'string')
      }
  assert.deepEqual(Object.keys(island.nodes).filter((key) => !reached.has(key)), [])
})

test('The door is shut, and there is somebody on the other side of it, and it opens', () => {
  const p = mix(nights.signed, minds[1])
  const chat = conversation(island, p)
  assert.match(chat.current().others[0][1], /Hello, Pappa/)
  assert.equal(go(chat, 'nine').line, '“Nine,” says your father.')
  assert.equal(ground(p), 'landing')
  const step = go(chat, 'quiet', 'sack', 'cart', 'box', 'step')
  assert.match(step.line, /two shoes are standing in the light/)
  assert.equal(ground(p), 'sill')
  assert.deepEqual(to(step), ['knock', 'latch', 'stand'])
  assert.deepEqual(to(go(chat, 'stand')), ['knock', 'latch'])
  const open = go(chat, 'knock')
  assert.equal(open.cue, 'knock')
  assert.equal(ground(p), 'sill open')
  go(chat, 'in', 'pegs', 'yours', 'hang')
  assert.equal(ground(p), 'hearth coat standing')
  go(chat, 'chair')
  assert.equal(ground(p), 'hearth coat')
})

test('He is asked why once, and he is not asked by his father', () => {
  const p = mix(nights.signed, minds[1])
  const chat = conversation(island, p)
  const last = go(chat, 'nine', 'me', 'sack', 'cart', 'box', 'step', 'latch', 'in', 'pegs', 'keep', 'chair', 'tea', 'dresser', 'strips', 'answers', 'last')
  assert.match(last.others?.map((x) => x[1]).join(' ') + last.line, /Did Elias ever say why/)
  const why = to(last)
  assert.ok(why.length >= 4)
  go(chat, why[0])
  assert.equal(p.people.island.node, why[0])
  // Once it has been said it has been said.
  const after = go(chat, 'kitchen')
  assert.ok(!to(after).includes('dresser') && !to(after).includes('last'))
})

test('Whoever winds it, his father says what he was thinking, if he did not say it downstairs', () => {
  for (const how of ['wind', 'held']) {
    const p = mix(nights.nobody, minds[0])
    const chat = conversation(island, p)
    go(chat, 'nine', 'evening', 'sack', 'cart', 'box', 'step', 'knock', 'in', 'pegs', 'keep', 'chair', 'tea', 'ten', 'stair', 'lamp', how)
    assert.equal(p.facts.wound, how === 'wind' ? 'elias' : 'arvid')
    const node = go(chat, 'turning')
    assert.match(node.line, /And then I thought, now/)
    assert.match(node.line, how === 'wind' ? /weight comes up/ : /chalk/)
    assert.deepEqual(to(node).slice(0, 1), ['both'])
    // It is the same thing to say up here, and there is no kitchen to go back to.
    go(chat, 'both')
    assert.equal(ground(p), 'lamp')
    const again = conversation(island, p).current()
    assert.ok(['chalk', 'gallery'].includes(again.key), again.key)
  }
})

test('He sits down when he is finished', () => {
  const p = mix(nights.signed, minds[1])
  const chat = conversation(island, p)
  go(chat, 'nine', 'quiet', 'sack', 'cart', 'box', 'step', 'knock', 'in', 'pegs', 'hang', 'chair', 'tea', 'why')
  p.people.island.visited.push('now')
  go(chat, 'let', 'kitchen', 'ten', 'stair', 'lamp', 'wind', 'chalk', 'appeared', 'down')
  assert.equal(p.facts.sat, true)
  assert.match(chat.current().line, /a chair goes back on a stone floor/)
  go(chat, 'alone')
  assert.equal(ground(p), 'gallery coat alone')
  go(chat, 'count', 'dawn', 'out', 'morning')
  assert.equal(ground(p), 'hearth morning coat asleep')
  assert.equal(clock(p), 'First light')
  go(chat, 'leave')
  assert.equal(p.facts.coat, 'left')
  go(chat, 'slip', 'stay', 'flag', 'envelopes', 'name')
  assert.match(chat.current().line, /Elias Vale\. He’s my son/)
  assert.ok(!p.facts.named)
  const there = go(chat, 'there')
  assert.equal(there.line, '“He’s there,” says your father.')
  assert.equal(p.facts.named, true)
  assert.match(homeward(p), /two hands on the board/)
})

test('It is the letter box that is the task, and the flag that finishes it', () => {
  const p = mix(nights.nobody, minds[0])
  review(p)
  const chat = conversation(island, p)
  go(chat, 'nine', 'me', 'sack', 'cart')
  assert.ok(!review(p).some(([, t]) => t.id === 'flag'))
  go(chat, 'box')
  assert.ok(review(p).some(([state, t]) => state === 'open' && t.id === 'flag'))
  p.facts.named = true
  assert.ok(review(p).some(([state, t]) => state === 'done' && t.id === 'flag'))
})

test('A page that is shut on a question is opened on the same question', () => {
  for (const [ask, then, n] of [
    ['why', ['now', 'let'], { knows: { corner: true } }],
    ['relief', ['sign'], { facts: { night: 'side-door', nightKeys: 'signe' }, knows: { corner: true } }],
    ['mother', ['note'], { knows: { selmaAnswered: true } }],
    ['parcel', ['fast'], { facts: { pledge: 'returned' } }],
    ['log', ['before'], { knows: { logSaysNot: true } }],
    ['vouched', ['yes'], { knows: { heOpen: true } }],
  ]) {
    const p = night({ ...n, people: { island: been('door', 'in', 'pegs', 'chair', 'tea', 'kitchen') } })
    go(conversation(island, p, () => 0.5), ask)
    const again = conversation(island, p, () => 0.5).current()
    assert.equal(again.key, ask)
    assert.ok(to(again).some((x) => then.includes(x)) || again.choices.some((c) => c.check), ask + ' has lost ' + then)
  }
})

test('He writes to her once it is known who was at the corner, and not before', () => {
  const at = (knows, ...visited) => to(conversation(island, night({ facts: { night: 'side-door', nightKeys: 'signe' }, knows, people: { island: been('tea', ...visited, 'kitchen') } })).current())
  assert.ok(!at({ manAtCorner: true }, 'relief').includes('sign'))
  assert.ok(!at({ manAtCorner: true, corner: true }).includes('sign'))
  assert.ok(at({ manAtCorner: true, corner: true }, 'relief').includes('sign'))
  assert.ok(at({ corner: true }, 'relief', 'feet').includes('sign'))
})

test('There is nothing to pour out of a jug that eight people have had', () => {
  const at = (people, knows) => {
    const p = night({ knows, people: { ...people, island: been('tea', 'kitchen') } })
    give(p, 'jug')
    return to(conversation(island, p).current())
  }
  const seven = Object.fromEntries(['bengt', 'lennart', 'frida', 'marta', 'ivar', 'karin', 'sylvia'].map((id) => [id, been('cider')]))
  assert.ok(at(seven, {}).includes('jug'))
  assert.ok(!at(seven, { signeCider: true }).includes('jug'))
})

test('He is painted in what he has on, and it is dry before anybody looks at it', () => {
  const nightOf = { facts: { night: 'side-door' } }
  const paths = [
    [(p) => p, ['hang', 'chair', 'tea', 'ten', 'stair', 'lamp'], / coat/],
    [(p) => p, ['keep', 'chair', 'tea', 'ten', 'stair', 'lamp'], /^(hearth|lamp)( standing)?$/],
    [(p) => (give(p, 'dinner-jacket'), wear(p, 'dinner-jacket'), p), ['jacket', 'chair', 'tea', 'ten', 'stair', 'lamp'], / jersey/],
    [(p) => (give(p, 'shirtsleeves'), wear(p, 'shirtsleeves'), p), ['bare', 'chair', 'tea', 'ten', 'stair', 'lamp'], / jersey/],
  ]
  for (const [dress, path, look] of paths) {
    const p = dress(night({ ...nightOf, people: { island: been('door', 'in') } }))
    const chat = conversation(island, p, () => 0.99)
    if (chat.current().key !== 'pegs') go(chat, 'pegs')
    const dry = new Set([ground(p), ...next(p)])
    for (const key of path) {
      const i = chat.current().choices.findIndex((c) => c.to === key)
      if (i < 0) continue
      chat.choose(i)
      assert.match(ground(p), look, key)
      assert.ok(dry.has(ground(p)), key + ' is painted while he is looking at it: ' + ground(p))
      for (const x of next(p)) dry.add(x)
    }
    assert.ok(p.people.island.visited.includes('lamp'), 'got as far as ' + chat.current().key)
  }
})

test('The last card knows who has the keys, and whether there are any boards', () => {
  const card = (n) => homeward(night({ ...n, facts: { after: 'back', named: true, ...n.facts } }))
  const door = been('open', 'written')
  assert.match(card({ facts: { night: 'side-door', nightKeys: 'elias', theRing: 'signe' }, people: { signe, sidedoor: door } }), /with the keys in her hand/)
  assert.doesNotMatch(card({ facts: { night: 'side-door', nightKeys: 'elias', theRing: 'sea' }, people: { signe, sidedoor: door } }), /keys in her hand/)
  assert.match(card({ facts: { night: 'side-door' }, people: { sidedoor: been('empty') } }), /Magnus Falk/)
  assert.match(card({ facts: { night: 'roofs', nightKeys: 'elias' }, people: { signe } }), /still has its boards up/)
  assert.doesNotMatch(card({ facts: { night: 'roofs', nightKeys: 'elias' }, people: { signe, sidedoor: { ...been('prised'), flags: { boardsOff: true } } } }), /boards up|take them down/)
  // He has said on the boat what he is going to do about it.
  const on = (next) => homeward(night({ facts: { night: 'side-door', after: 'on', named: true, next } }))
  assert.equal(new Set([on('door'), on('pages'), on('back')]).size, 3)
})
