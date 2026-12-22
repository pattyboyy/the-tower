import test from 'node:test'
import assert from 'node:assert/strict'
import { cast, peopleIn, personAt, rides } from '../src/npcs/index.js'
import { arriving, called, musing, ready, unsigned } from '../src/npcs/aboard.js'
import { things } from '../src/things.js'
import { stops, locations } from '../src/locations.js'
import { distance } from '../src/navigation.js'
import { place, whereabouts } from '../src/lift.js'
import { bell, lastWaltz } from '../src/locks.js'
import { outfit, trust } from '../src/items.js'
import { conversation, stateOf } from '../src/dialogue.js'
import { review } from '../src/tasks.js'
import { goRound } from '../src/locks.js'

// Signe rides the lift (bible 6.7): where she is, and what she says there.
const signe = cast.find((p) => p.id === 'signe')
const everywhere = [signe, ...rides]
const at = (room, kind) => rides.find((r) => r.room === room && (!kind || r.title === kind))
const sofa = at('lobby', 'Booked till eight')
const boiler = at('boiler')
const met = (visited = ['hello', 'record'], node = 'record') => ({ signe: { visited, node, rolls: {}, flags: {} } })
const night = (facts = {}, extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 5, read: ['piano'], rolls: {}, facts, people: met(), routes: [], ...extra })
const hers = (facts, extra) => night({ nightKeys: 'signe', strikeReport: 'evidence', signe: 'lift', lift: 'hall', ...facts }, extra)
const present = (facts) => everywhere.filter((p) => !p.away(facts)).map((p) => p.room)
const texts = (chat) => {
  const { direction = '', line = '', others = [] } = chat.current()
  return [direction, line, ...others.map(([, t]) => t)].join(' ')
}
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key + ', only ' + node.choices.map((c) => c.to ?? 'leave'))
    chat.choose(i)
  }
  return chat.current()
}
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
const ride = (p, room) => {
  place(p, room, 'ride')
  return arriving(p, room, 'ride')
}

test('She has a post on every stop, by the sofa and in the Boiler Room, and is one person', () => {
  assert.deepEqual(rides.map((p) => p.room), [...stops.map(([, r]) => r), 'lobby', 'boiler'])
  for (const person of rides) {
    assert.ok(!cast.includes(person) && peopleIn(person.room).includes(person))
    assert.equal(person.nodes, signe.nodes)
    assert.equal(person.remark, signe.remark)
    assert.equal(person.musing, signe.musing)
    const { navigation: n, exits, playerScale, doors } = locations[person.room]
    assert.equal(personAt(person.room, person.look.x, person.look.y - person.height * 0.6), person)
    assert.ok(distance(person.look, person.spot) > 38 * playerScale, person.room)
    for (const exit of exits) {
      const path = n.route(exit.arrival, person.spot)
      assert.deepEqual(path.at(-1), person.spot, person.room)
    }
    if (n.walkable) assert.ok(!n.walkable(person.look), person.room)
    // The middle of every door can still be pressed with her standing there.
    for (const door of doors) {
      const { x, y, width, height } = door.area
      assert.notEqual(personAt(person.room, x + width / 2, y + height / 2), person, person.room + ' ' + door.label)
    }
    for (const t of things) if (t.room === person.room) assert.notEqual(personAt(person.room, ...t.mark), person, t.id)
    for (const o of peopleIn(person.room)) if (o !== person) assert.ok(distance(o.look, person.look) > 40 * playerScale, o.id)
  }
})

test('She is in one place or none, and it changes when he goes through a door', () => {
  const p = night({ strikeReport: 'evidence' })
  place(p, 'apartment')
  assert.deepEqual(present(p.facts), ['hall'])
  p.facts.nightKeys = 'signe'
  assert.deepEqual(present(p.facts), ['hall'], 'she finishes the sentence')
  place(p, 'hall')
  assert.deepEqual(present(p.facts), ['hall'], 'the lift is on four')
  assert.notEqual(everywhere.find((x) => !x.away(p.facts)), signe, 'at the other end of it')
  p.knows.signeKnows = true
  p.facts.steam = 'struck'
  p.people.signe.visited.push('alley')
  for (const [, room] of stops) {
    place(p, room, 'ride')
    assert.deepEqual(present(p.facts), [room])
  }
  // Up the pipe stairs, on foot: the lift is where he left it until he rings.
  place(p, 'claims', 'ride')
  place(p, 'tunnel')
  assert.deepEqual(present(p.facts), ['claims'])
  place(p, 'tunnel', 'ring')
  assert.deepEqual(present(p.facts), ['tunnel'])
  // On ten with the correction, and back at the door when the lamp is off.
  Object.assign(p.facts, { reader: 'signe' })
  assert.deepEqual(present(p.facts), [])
  Object.assign(p.facts, { eleven: 'correction', air: 'out' })
  assert.deepEqual(present(p.facts), ['tunnel'])
  // Mr Lilja, on the landing without a key.
  p.facts.minute = 'caught'
  place(p, 'hall', 'ride')
  assert.equal(everywhere.find((x) => !x.away(p.facts)), signe)
  place(p, 'pool', 'ride')
  assert.equal(whereabouts(p.facts), 'hall')
  place(p, 'hall', 'ride')
  p.facts.collector = 'home'
  place(p, 'hall')
  assert.equal(everywhere.find((x) => !x.away(p.facts)), signe, 'she has come along to look at him')
  place(p, 'pool', 'ride')
  assert.deepEqual(present(p.facts), ['pool'])
  place(p, 'hall')
  assert.deepEqual(present(p.facts), ['pool'], 'the lift is not on four')
  p.facts.signeOutside = true
  assert.deepEqual(present(p.facts), [])
})

test('She gets out on the boiler floor when there is something for her there', () => {
  const p = hers({}, { minutes: 30 })
  assert.match(ride(p, 'tunnel').text, /I’m getting out for this one/)
  for (const room of ['tunnel', 'junction', 'boiler', 'junction', 'storage', 'tunnel']) {
    place(p, room)
    assert.deepEqual(present(p.facts), ['boiler'], room)
  }
  // He rings for the lift, and she comes back to it.
  assert.match(called(p, 'tunnel'), /That was quick/)
  place(p, 'tunnel', 'ring')
  assert.deepEqual(present(p.facts), ['tunnel'])
  // With the steam seen to, only somebody she trusts has anything to hear.
  const dull = hers({ steam: 'struck', strikeReport: 'partial' }, { minutes: 30 })
  assert.equal(trust(dull), 1)
  assert.match(ride(dull, 'tunnel').text, /a good sound/)
  assert.deepEqual(present(dull.facts), ['tunnel'])
  const more = hers({ steam: 'struck', strikeReport: 'witnesses' }, { minutes: 30 })
  ride(more, 'tunnel')
  assert.deepEqual(present(more.facts), ['boiler'])
})

test('On fifty-four she shuts herself in until she has been told', () => {
  const p = hers()
  const said = ride(p, 'skates')
  assert.match(said.text, /Liv wanted skates/)
  assert.deepEqual(present(p.facts), [], 'nobody talks about her daughter in front of her')
  p.knows.signeKnows = true
  place(p, 'skates')
  assert.deepEqual(present(p.facts), ['skates'])
})

test('Refused, she is by the sofa until she is won, and then at the lift there', () => {
  const p = night({ nightKeys: 'elias', strikeReport: 'unchanged' }, { people: met(['hello', 'refuse'], 'refuse') })
  assert.deepEqual(present(p.facts), ['hall'])
  assert.ok(offers(conversation(signe, p), 'booked'))
  place(p, 'pool', 'ride')
  assert.equal(arriving(p, 'pool', 'ride'), undefined, 'the lift has nobody in it')
  assert.deepEqual(present(p.facts), ['lobby'])
  assert.equal(everywhere.find((x) => !x.away(p.facts)), sofa)
  assert.match(arriving(p, 'lobby').text, /I know that door/)
  assert.equal(arriving(p, 'lobby'), undefined, 'once')
  const chat = conversation(sofa, p)
  assert.match(chat.current().line, /I’ve the sofa/)
  assert.match(go(chat, 'sofa').line, /If I stand up I’m on duty/)
  assert.match(go(chat, 'fare').line, /I always buy the return/)
  assert.match(go(chat, 'three').thought[1], /none/)
  assert.ok(!offers(chat, 'book'), 'nobody initials anything')
  p.facts.nightKeys = 'signe'
  assert.deepEqual(present(p.facts), ['lobby'])
  place(p, 'lobby')
  assert.deepEqual(present(p.facts), ['lobby'])
  assert.notEqual(everywhere.find((x) => !x.away(p.facts)), sofa)
})

test('One remark a stop, as the doors open, and only out of the lift', () => {
  const p = hers({}, { minutes: 30 })
  for (const [, room] of stops) {
    place(p, room)
    assert.equal(arriving(p, room), undefined, room + ' on foot')
    const said = ride(p, room)
    assert.ok(said?.text && said.who === 'Signe Lindholm' && said.height > 20, room)
    assert.ok(Number.isFinite(said.at.x) && Number.isFinite(said.at.y), room)
    assert.equal(ride(p, room), undefined, room + ' twice')
    place(p, 'hall', 'ring')
  }
  // Nobody in it, nothing said, and nothing used up.
  const gone = hers({ signeOutside: true })
  assert.equal(ride(gone, 'pool'), undefined)
  delete gone.facts.signeOutside
  assert.ok(ride(gone, 'pool'))
  // The remark about the newspapers needs the newspapers.
  const papers = hers({}, { knows: { papers: true } })
  assert.match(ride(papers, 'hall').text, /kindling/)
  const late = hers()
  assert.match(ride(late, 'hall').text, /looking for who to tell/)
  late.knows.papers = true
  assert.match(conversation(at('hall'), late).current().line, /kindling/)
  assert.doesNotMatch(conversation(at('hall'), late).current().line, /kindling/)
  // The pear she might have remarked on, on the night there is not one.
  assert.equal(ride(hers({ pear: 'struck' }), 'harvest'), undefined)
})

test('What she says when he comes back is said once, where she is, and after eleven o’clock', () => {
  const p = hers({ lift: 'executive', notices: 'live', eleven: 'correction', reader: 'elias', said: 'mine' }, { knows: { chair: true }, beats: ['eleven'], minutes: 50, aboard: ['first/executive'] })
  assert.ok(ready(p, 'executive') && !ready(p, 'radio'))
  assert.match(conversation(at('executive'), p).current().line, /So that’s how I sound/)
  assert.match(conversation(at('executive'), p).current().line, /I’ve been that/)
  assert.ok(ready(p, 'executive'), 'and there is the book')
  assert.match(conversation(at('executive'), p).current().line, /writing in that/)
  assert.ok(!ready(p, 'executive'))
  assert.match(conversation(at('executive'), p).current().line, /Where next/)
  place(p, 'radio', 'ride')
  // Not in the middle of something else.
  p.aboard.push('book')
  const chat = conversation(at('radio'), p)
  assert.match(chat.current().line, /Where the exits are/)
  go(chat, 'book', 'corner')
  p.facts.notices = 'struck'
  go(chat, 'book', 'corner')
  assert.match(chat.current().line, /Where next/)
  assert.ok(ready(p, 'radio'))
})

test('In the lift she says where she would like to go, and the lift says where she is', () => {
  const p = hers({ strikeReport: 'witnesses' }, { minutes: 30 })
  assert.match(called(p, 'hall'), /Fifteen/)
  assert.match(called(p, 'hall'), /somewhere loud/)
  assert.equal(called(p, 'hall'), undefined)
  const two = hers({}, { minutes: 30 })
  called(two, 'hall')
  assert.match(called(two, 'hall'), /under the lobby/)
  assert.match(called(hers({ minute: 'caught', signe: 'hall' }), 'pool'), /with Mr Lilja/)
  assert.match(called(hers({ signeOutside: true }), 'pool'), /round to the side door/)
  assert.match(called(hers({ reader: 'signe' }), 'pool'), /on ten/)
  assert.equal(called(night({ nightKeys: 'elias' }), 'pool'), undefined)
  assert.equal(called(night(), 'hall'), undefined)
})

test('The man at the corner is told in the Boiler Room, or anywhere from a quarter past eleven', () => {
  const p = hers({ strikeReport: 'witnesses', lift: 'pool' }, { minutes: 30, knows: { corner: true } })
  p.people.signe.node = 'corner'
  for (const key of ['alley', 'father', 'collar', 'returned']) assert.ok(!offers(conversation(at('pool'), p), key), key)
  p.minutes = lastWaltz
  assert.ok(offers(conversation(at('pool'), p), 'alley'))
  p.minutes = 30
  ride(p, 'tunnel')
  const chat = conversation(boiler, p)
  assert.match(go(chat, 'alley').line, /She watches the needle/)
  assert.ok(offers(chat, 'corner'))
  go(chat, 'corner')
  for (const key of ['father', 'returned']) assert.ok(offers(chat, key), key)
})

test('She initials what he settles, one line at a time, and never refuses', () => {
  const settled = {
    parcel: ['returned'],
    steam: ['kept', 'struck', 'tenants'],
    pear: ['kept', 'relief', 'roof', 'struck'],
    lanes: ['kept', 'struck', 'won'],
    deliveries: ['kept', 'struck', 'read-first'],
    view: ['kept', 'struck', 'tables'],
    occupancy: ['kept', 'struck', 'asked'],
    notices: ['kept', 'struck', 'live'],
    bell: ['silenced'],
    hire: ['kept', 'struck', 'liv'],
    car: ['kept', 'struck', 'running'],
    dancing: ['kept', 'struck', 'cadence'],
    sunrise: ['kept', 'notice', 'struck'],
    books: ['kept', 'struck', 'closed'],
  }
  const seen = new Set()
  for (const knows of [{ post: true }, { post: true, signeKnows: true }])
    for (let i = 0; i < 4; i++) {
      const facts = Object.fromEntries(Object.entries(settled).map(([k, v]) => [k, v[i % v.length]]))
      const p = hers({ ...facts, lift: 'pool' }, { knows: { ...knows }, aboard: ['book', 'wet'] })
      const s = stateOf(p, p.people.signe, 'pool')
      const many = unsigned(s).length
      assert.equal(many, facts.hire === 'liv' && !knows.signeKnows ? 13 : 14)
      const before = p.trust ?? 0
      const chat = conversation(at('pool'), p)
      go(chat, 'book')
      assert.match(chat.current().thought[1], /incoming/)
      for (let n = 1; ; n++) {
        const { line, direction } = chat.current()
        assert.match(direction, /^<b>/)
        assert.ok(!seen.has(facts + direction + line))
        seen.add(line)
        if (!knows.signeKnows) assert.doesNotMatch(line, /Liv|nineteen|my daughter/)
        if (!offers(chat, 'book')) {
          assert.equal(n, many)
          break
        }
        go(chat, 'book')
      }
      const fair = ['struck', 'tenants'].includes(facts.steam) + (facts.deliveries === 'struck') + ['struck', 'asked'].includes(facts.occupancy)
      assert.equal((p.trust ?? 0) - before, fair, 'what a fire watch would have done')
      assert.ok(!offers(conversation(at('pool'), p), 'book'))
    }
  // She sees a line again when it says something else.
  const p = hers({ lanes: 'kept', lift: 'pool' }, { aboard: ['book'] })
  go(conversation(at('pool'), p), 'book')
  p.facts.lanes = 'won'
  assert.match(go(conversation(at('pool'), p), 'book').line, /made it three/)
})

test('What was found on the round, brought to her', () => {
  const p = hers({ lift: 'rotunda' }, { knows: { fortyOne: true, markStruck: true, greenLamp: true }, trust: 3 })
  p.people.ines = { visited: ['hello'], rolls: {}, flags: {} }
  const chat = conversation(at('rotunda'), p)
  assert.match(go(chat, 'names').line, /five hundred and fifty-nine/)
  const morale = p.morale
  assert.match(go(chat, 'mark').line, /what weather/)
  assert.equal(p.morale, morale + 1)
  assert.match(go(chat, 'lamp').line, /I’ll say you’re one/)
  p.trust = 0
  p.people.signe.visited = ['hello', 'record']
  assert.ok(!offers(conversation(at('rotunda'), p), 'lamp'))
  p.trust = 3
  p.minutes = bell
  assert.ok(!offers(conversation(at('rotunda'), p), 'lamp'))
})

test('Goodnight is not the end of it: she wants to be walked round', () => {
  for (const [report, node] of [['evidence', 'record'], ['fabricated', 'falsehood']]) {
    const p = night({ nightKeys: 'signe', strikeReport: report }, { people: met(['hello', node], node) })
    const chat = conversation(signe, p)
    assert.match(go(chat, 'round').line, /what I haven’t seen/)
    assert.equal(/One of us ought not to/.test(chat.current().line), report === 'fabricated')
    place(p, 'hall')
    assert.doesNotMatch(conversation(at('hall'), p).current().line, /Where next|Which floor/, 'she has not been anywhere yet')
    assert.ok(!offers(conversation(at('hall'), p), 'round'))
  }
})

// Other people's scenes, with her at the lift (map-floors): only from trust 3,
// only with the keys, and only while she is in that room.
const played = { magnus: ['yes'], bengt: ['spell'], nadia: ['guests'], malte: ['quay'], petra: ['now'] }
const person = (id) => cast.find((p) => p.id === id)
const stateAt = (p, room) => stateOf(p, undefined, room)
const added = (id, key, s) => {
  const { others } = person(id).nodes[key]
  return (typeof others === 'function' ? others(s) : others)?.[0]?.[0]
}
test('She puts a word in where other people are talking, once she trusts him and is there', () => {
  for (const [id, [key]] of Object.entries(played)) {
    const { room } = person(id)
    const p = hers({ lift: room, hire: 'liv' }, { trust: 3 })
    p.knows.signeKnows = true
    assert.equal(added(id, key, stateAt(p, room)), 'Signe Lindholm', id)
    p.trust = -1
    assert.equal(added(id, key, stateAt(p, room)), undefined, id + ' below three')
    p.trust = 3
    p.facts.lift = 'hall'
    assert.equal(added(id, key, stateAt(p, room)), undefined, id + ' with the lift elsewhere')
    p.facts.lift = room
    p.facts.signeOutside = true
    assert.equal(added(id, key, stateAt(p, room)), undefined, id + ' with her on the step')
    const kept = night({ nightKeys: 'elias', strikeReport: 'witnesses', signe: 'lobby', lift: room, hire: 'liv' }, { trust: 6 })
    assert.equal(added(id, key, stateAt(kept, room)), undefined, id + ' with the keys kept')
  }
})

test('At the gauge she puts her initials to it then and there, and the book does not ask again', () => {
  const gauge = things.find((t) => t.id === 'gauge')
  for (const [how, gain] of [['struck', 1], ['kept', 0], ['tenants', 1]]) {
    const p = hers({ signe: 'boiler', lift: 'tunnel' }, { trust: 0 })
    p.knows.post = true
    const before = trust(p)
    const chat = conversation(gauge, p, () => 0.5)
    go(chat, 'gala', 'plate', 'order', how)
    assert.equal(p.initials.B1, how)
    assert.equal(chat.current().others[0][0], 'Signe Lindholm')
    assert.equal(trust(p) - before, gain, how)
    assert.equal(unsigned(stateAt(p, 'boiler')).length, 0)
  }
  const alone = hers({ signe: 'lift', lift: 'pool' }, { trust: 0 })
  alone.knows.post = true
  const chat = conversation(gauge, alone, () => 0.5)
  go(chat, 'gala', 'plate', 'order', 'struck')
  assert.equal(chat.current().others, undefined)
  assert.equal(alone.initials?.B1, undefined)
  assert.equal(unsigned(stateAt(alone, 'boiler')).length, 1, 'she has still to see it')
})

test('On the telephone at fifty-four nobody tells Liv a thing that is no longer so', () => {
  const phone = things.find((t) => t.id === 'hirephone')
  const ring = (knows, extra = {}) => {
    const p = hers({ lift: 'skates', ...extra }, { trust: 4 })
    p.people.signe.visited.push('daughter')
    place(p, 'skates', 'ride')
    Object.assign(p.knows, { post: true, register: true, ...knows })
    place(p, 'skates', 'ride')
    const chat = conversation(phone, p, () => 0.5)
    return go(chat, 'order', 'rung') && [chat, p]
  }
  const [before, p] = ring({})
  assert.equal(whereabouts(p.facts), null, 'she has shut herself in')
  assert.ok(offers(before, 'inside') && !offers(before, 'mother'))
  assert.equal(before.current().others, undefined)
  const [after] = ring({ signeKnows: true })
  assert.ok(!offers(after, 'inside') && offers(after, 'mother'))
  assert.match(texts(after), /closes on her boot/)
  go(after, 'mother')
  assert.match(texts(after), /Both of you/)
  go(after, 'figure', 'signed')
  assert.match(texts(after), /eaten/)
  const [away, q] = ring({ signeKnows: true })
  q.facts.lift = 'hall'
  go(away, 'mother')
  assert.doesNotMatch(texts(away), /Both of you/)
  // Every way through the call ends with the hire signed in.
  for (const knows of [{}, { signeKnows: true }])
    for (let first = 0; first < 3; first++) {
      const [chat, r] = ring(knows)
      for (let i = 0; i < 12 && r.facts.call !== 'signed'; i++) {
        const { choices } = chat.current()
        const open = choices.filter((c) => !c.leave)
        const next = open[i ? open.length - 1 : first % open.length]
        chat.choose(choices.indexOf(next))
      }
      assert.equal(r.facts.call, 'signed')
    }
})

test('She stands on the landing with Mr Lilja until he has a key, and looks in when the lift is on four', async () => {
  const { landing } = await import('../src/npcs/torsten.js')
  const p = hers({ minute: 'caught', lift: 'pool' })
  place(p, 'hall')
  assert.equal(whereabouts(p.facts), 'hall')
  const chat = conversation(landing, p, () => 0.5)
  assert.match(texts(chat), /not on my sheet/)
  p.facts.collector = 'home'
  place(p, 'pool', 'ride')
  assert.equal(whereabouts(p.facts), 'pool')
  // Up the stairs, with the lift somewhere else: he is there and she is not.
  const s = stateAt(p, 'hall')
  const { others } = landing.nodes.reads
  assert.equal(others(s), undefined)
  place(p, 'hall', 'ride')
  assert.equal(others(stateAt(p, 'hall'))[0][0], 'Signe Lindholm')
  // Nothing he can be asked about her going round is asked while she has not.
  const open = landing.nodes.hub.choices.filter((c) => !c.when || c.when(s)).map((c) => c.to)
  assert.ok(!open.includes('alone'))
})

test('Nobody says that she is upstairs, on a bench or in the hall when she is not', () => {
  const told = person('bengt').nodes.told
  const said = (p, room = 'orchard') => told.line(stateAt(p, room)) + told.direction(stateAt(p, room))
  assert.match(said(hers({ lift: person('bengt').room }), person('bengt').room), /And that’s her/)
  assert.match(said(hers({ lift: 'pool' })), /she’s up there now/)
  assert.match(said(night({ nightKeys: 'elias', signe: 'lobby' })), /Next to a sofa/)
  assert.match(said(hers({ lift: 'pool', signeOutside: true })), /out on that step/)
  assert.match(said(night()), /up on four/)
})

test('At the bell she comes with the lift, whoever is waiting for his key', () => {
  const p = hers({ minute: 'caught', lift: 'pool' }, { minutes: bell })
  place(p, 'pool')
  assert.equal(whereabouts(p.facts), 'hall')
  p.beats = ['bell']
  place(p, 'pool', 'ring')
  assert.equal(whereabouts(p.facts), 'pool')
  // Closing the page does not send her back up to four.
  place(p, 'pool')
  assert.equal(whereabouts(p.facts), 'pool')
  // In a claimed minute he can still take her to the landing, to open a door.
  p.facts.held = 'open'
  place(p, 'hall', 'ride')
  assert.ok(p.facts.signe === 'hall' && whereabouts(p.facts) === 'hall')
})

test('He gives Mr Lilja the key on foot, and she stays to look at him', () => {
  const p = hers({ minute: 'caught', lift: 'claims' })
  place(p, 'hall')
  p.facts.collector = 'home'
  place(p, 'hall')
  assert.equal(p.facts.signe, 'hall')
  place(p, 'hall')
  assert.equal(p.facts.signe, 'hall', 'nor does she jump about when the next talk is over')
})

test('When she has gone to ten the lift says so, wherever she went from', () => {
  for (const facts of [{ signe: 'boiler', lift: 'tunnel' }, { minute: 'caught', signe: 'hall' }, {}]) {
    const p = hers({ reader: 'signe', ...facts }, { minutes: 32 })
    place(p, 'tunnel')
    assert.equal(whereabouts(p.facts), null)
    assert.match(called(p, 'tunnel'), /Signe is on ten/)
    assert.doesNotMatch(called(p, 'tunnel') ?? '', /quick|landing/)
  }
  const gone = hers({ reader: 'signe', eleven: 'correction', minute: 'caught' }, { minutes: 74, trust: 6 })
  assert.ok(goRound(gone))
  assert.match(called(gone, 'pool'), /side door/)
  assert.equal(called(gone, 'pool'), undefined, 'and only the once')
})

test('Goodnight is offered until he has taken her somewhere, and the sofa is not a floor', () => {
  const p = night({ nightKeys: 'elias', strikeReport: 'witnesses' })
  place(p, 'lobby')
  assert.match(arriving(p, 'lobby').text, /dry side/)
  assert.deepEqual(p.aboard, ['sofa/lobby'])
  p.facts.nightKeys = 'signe'
  p.facts.strikeReport = 'evidence'
  assert.ok(!stateAt(p, 'lobby').rode())
  review(p)
  assert.notEqual(p.tasks?.round, 'open')
  assert.ok(offers(conversation(at('lobby', 'The night round'), p, () => 0.5), 'round'))
  // The lobby counts for the round when she is taken there, and the line does not come again.
  assert.ok(ride(p, 'pool'))
  assert.equal(ride(p, 'lobby'), undefined)
  assert.ok(p.aboard.includes('first/lobby') && stateAt(p, 'lobby').rode())
})

test('Given the wool and told nothing, she does not want to be told on fifty-four', () => {
  const p = hers({ hire: 'struck', lift: 'skates' }, { trust: 4 })
  p.knows.signeKnows = true
  p.people.signe.visited.push('daughter', 'ask')
  assert.match(ride(p, 'skates').text, /Don’t tell me/)
  assert.match(musing(p, stateAt(p, 'skates')), /Don’t say which/)
  const talk = conversation(at('skates'), p, () => 0.5)
  assert.match(texts((go(talk, 'book'), talk)), /Don’t read me that one/)
  // If he rang Liv with her standing there, she has heard.
  const q = hers({ hire: 'liv', lift: 'skates' }, { trust: 4 })
  Object.assign(q.knows, { signeKnows: true, signeHeard: true })
  q.people.signe.visited.push('daughter', 'ask')
  assert.match(musing(q, stateAt(q, 'skates')), /Which was hers/)
  // Nobody has signed for them while the line is still open.
  q.facts.call = 'open'
  assert.ok(!unsigned(stateAt(q, 'skates')).some(([floor]) => floor === '54'))
  q.facts.call = 'signed'
  assert.ok(unsigned(stateAt(q, 'skates')).some(([floor]) => floor === '54'))
})

test('She asks for somewhere loud, or somewhere with one door when he has made it quiet', () => {
  for (const [steam, line, text] of [[undefined, /somewhere loud/, /loud enough/], ['struck', /as soon nobody else heard it/, /nobody else down here/]]) {
    const p = hers({ steam, lift: 'pool' }, { trust: 3 })
    p.aboard = ['fifteen']
    assert.match(called(p, 'pool'), line)
    ride(p, 'tunnel')
    place(p, 'boiler')
    const talk = conversation(boiler, p, () => 0.5)
    const [way, ...more] = talk.current().choices.filter((c) => c.to === 'alley')
    assert.ok(text.test(way.text) && !more.length)
  }
  // Later than that she says it with the lift doors shut, or out of Mr Lilja's hearing.
  const late = hers({ lift: 'reception' }, { trust: 3, minutes: lastWaltz })
  assert.ok(conversation(at('reception'), late, () => 0.5).current().choices.some((c) => /doors shut/.test(c.text)))
  late.facts.minute = 'caught'
  place(late, 'reception')
  const [walk, ...rest] = conversation(signe, late, () => 0.5).current().choices.filter((c) => c.to === 'alley')
  assert.ok(/far end of the landing/.test(walk.text) && !rest.length)
})

test('The greeting is not said again in the middle of a talk', () => {
  const p = night({ nightKeys: 'elias', strikeReport: 'unchanged', signe: 'lobby' })
  const talk = conversation(sofa, p, () => 0.5)
  assert.match(texts(talk), /I’ve the sofa/)
  go(talk, 'sofa', 'corner')
  assert.equal(texts(talk).trim(), '“Well?”')
  assert.match(texts(conversation(sofa, p, () => 0.5)), /Don’t get up|I’ve the sofa/)
})

test('Walk me round is over when she goes round to the side door', () => {
  const p = hers({ lift: 'pool' }, { trust: 6, minutes: 74 })
  ride(p, 'pool')
  review(p)
  assert.equal(p.tasks.round, 'open')
  assert.ok(goRound(p))
  review(p)
  assert.equal(p.tasks.round, 'lost')
})

test('On eight she is at one pair of doors, and he may ring at the other', () => {
  const p = hers({ lift: 'landing' })
  assert.match(called(p, 'landing', true), /Wrong end/)
  assert.equal(called(p, 'landing', true), undefined)
  assert.match(called(p, 'landing'), /Fifteen/)
})
