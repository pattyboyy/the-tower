import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, has, outfit, proved, wear } from '../src/items.js'
import { dark, lastWaltz, lift, situation } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'
import { headline, review } from '../src/tasks.js'

const high = () => 0.99
const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key && !c.locked)
const names = (news) => news.map(headline)
// What a plain thing does when he does it: read, learned, and handed over.
const take = (p, id) => {
  p.read.push(id)
  Object.assign(p.knows, thing[id].learns)
  give(p, thing[id].give)
}

test('The Imperial Moth admits a guest in a white dinner jacket, and Nadia, Märta, hook 26 and the jacket are in it', () => {
  const p = night()
  assert.match(lift[318](situation(p)), /fully booked/)
  give(p, 'dinner-jacket')
  wear(p, 'dinner-jacket')
  assert.equal(lift[318](situation(p)), null)
  assert.deepEqual(
    [who.nadia.room, who.marta.room, thing.hook.room, thing.mending.room],
    ['reception', 'linen', 'cloakroom', 'cloakroom'],
  )
  // In the jacket he is the guest she has waited three years for.
  assert.match(conversation(who.nadia, p).current().line, /welcome to the Imperial Moth/)
  assert.match(conversation(who.marta, p).current().line, /Wear it properly or take it off/)
  const manager = night({ knows: { post: true } })
  assert.match(conversation(who.nadia, manager).current().line, /Our guests are very quiet/)
  assert.match(conversation(who.marta, manager).current().line, /Vale/)
})

test('Hook 26: the scarf comes down against the token Nina has worn for eleven years', () => {
  const p = night({ knows: { peg: true } })
  const nadia = conversation(who.nadia, p)
  const cloak = go(nadia, 'cloakroom')
  assert.match(cloak.line, /a quarter to twelve on Gala night/)
  assert.equal(cloak.thought[0], 'Instinct')
  assert.ok(names(review(p)).includes('New task: Hook 26'))
  assert.match(thing.hook.needs(stateOf(p)), /never been handed in/)
  // Nina gives it up only once she has stopped swearing.
  const q = night({ knows: { peg: true }, people: { nina: { visited: ['hello', 'hub', 'told', 'asked', 'rules'], node: 'rules', rolls: {}, flags: {} } } })
  assert.ok(!offers(conversation(who.nina, q), 'token'))
  p.people.nina = { visited: ['hello', 'hub', 'told', 'asked', 'opened'], node: 'opened', rolls: {}, flags: {} }
  const token = go(conversation(who.nina, p), 'token')
  assert.match(token.line, /You don’t skate with a ticket in your mitten/)
  assert.ok(has(p, 'token'))
  assert.equal(thing.hook.needs(stateOf(p)), null)
  assert.ok(!proved(p).includes('scarf'))
  take(p, 'hook')
  assert.ok(proved(p).includes('scarf'))
  assert.ok(p.hands.includes('scarf'), 'the scarf is carried, for Signe')
  assert.match(thing.hook.result, /LIV L\./)
  assert.ok(names(review(p)).includes('Task complete: Hook 26'))
  assert.ok(!offers(conversation(who.nina, p), 'token'), 'given once')
})

test('The Night Manager can have the house half of the token from Nadia', () => {
  const p = night({ knows: { post: true } })
  const nadia = conversation(who.nadia, p)
  go(nadia, 'guests', 'hub')
  assert.ok(!offers(nadia, 'house'), 'not before he has asked about the cloakroom')
  go(nadia, 'cloakroom', 'hub')
  assert.match(go(nadia, 'house').line, /Nobody has ever asked for one/)
  assert.ok(has(p, 'house-token'))
  assert.equal(thing.hook.needs(stateOf(p)), null)
  assert.match(go(nadia, 'hub', 'ends').line, /a building with a ballroom in it/)
  // Without the post, the desk keeps its half.
  const guest = night()
  go(conversation(who.nadia, guest), 'cloakroom')
  assert.ok(!offers(conversation(who.nadia, guest), 'house'))
})

test('Märta hears that she came when there are three proofs on her folding table', () => {
  const p = night({ knows: { blotter: true } })
  const marta = conversation(who.marta, p)
  assert.match(go(marta, 'vale').line, /said, he’ll open/)
  go(marta, 'hub')
  assert.ok(!p.knows.heOpen)
  assert.match(go(marta, 'picket').line, /Linen does what it’s told/)
  assert.equal(p.knows.heOpen, true)
  assert.ok(names(review(p)).includes('New task: Three on the table'))
  go(marta, 'hub')
  assert.ok(!offers(marta, 'table'))
  assert.match(go(marta, 'short').thought[1], /You could lay one thing on it/)
  go(marta, 'hub')
  assert.ok(!offers(marta, 'short'), 'she has said what she wants')
  p.knows.reel = true
  p.knows.register = true
  const again = conversation(who.marta, p)
  const morale = p.morale
  const table = go(again, 'table')
  assert.match(table.line, /Then she came/)
  assert.equal(p.morale, morale + 1)
  assert.equal(p.knows.tabled, true)
  assert.ok(names(review(p)).includes('Task complete: Three on the table'))
  assert.match(conversation(who.marta, p).current().line, /folding, not counting/)
})

test('Lilja’s jacket on the mending counter has his slip, and a slip is a claim at the Bureau', () => {
  const p = night()
  assert.match(dark(p, '1440'), /claimants only/)
  take(p, 'mending')
  assert.match(thing.mending.result, /PURPOSE: CUP/)
  assert.ok(has(p, 'claim-slip'))
  assert.equal(p.knows.cupSlip, true)
  assert.equal(lift[1440](situation(p)), null)
})

const low = () => 0.01
const guest = (extra) => {
  const p = night(extra)
  give(p, 'dinner-jacket')
  wear(p, 'dinner-jacket')
  return p
}
const toldNadia = { nadia: { visited: ['hello', 'hub', 'piano'], node: 'piano', rolls: {}, flags: {} } }

test('The couple in the Lamp Ballroom answer in turns, under their own names, and do not agree', () => {
  const p = guest()
  assert.equal(who.alva.partner, 'Ludvig Bergman')
  assert.ok(!who.ludvig, 'he answers inside her conversation')
  const couple = conversation(who.alva, p)
  const hello = couple.current()
  assert.match(hello.line, /wait for the end of the phrase/)
  assert.deepEqual(
    hello.others.map(([name]) => name),
    ['Ludvig Bergman'],
  )
  const stop = go(couple, 'stop')
  assert.match(stop.line, /Tonight/)
  assert.match(stop.others[0][1], /“No\.”/)
  assert.ok(names(review(p)).includes('New task: Dancing to continue until the owners retire.'))
  go(couple, 'hub')
  assert.ok(!offers(couple, 'retired'), 'not until he knows there is nobody on twelve')
  assert.equal(go(couple, 'knee').speaker, 'Ludvig Bergman')
  assert.equal(go(couple, 'hub', 'sugar').others[0][1], 'Round. “Two.”')
  assert.match(go(couple, 'hub', 'agency', 'hub', 'end').line, /You can’t bow on a G/)
  assert.equal(p.knows.noEnd, true)
  take(p, 'mirror')
  const retired = go(couple, 'hub', 'retired')
  assert.equal(retired.speaker, 'Ludvig Bergman')
  assert.match(retired.line, /play us out/)
})

test('Order 318 ends on a cadence from a quarter past eleven, played in front of Nadia', () => {
  const p = guest()
  go(conversation(who.alva, p), 'stop')
  const piano = conversation(thing.grand, p, high)
  assert.ok(!offers(piano, 'played'))
  assert.match(go(piano, 'early').line, /quarter past eleven/)
  go(piano, 'waltz')
  assert.equal(p.minutes, lastWaltz)
  go(piano, 'lid')
  assert.ok(!offers(piano, 'played'), 'not behind her back')
  assert.match(go(piano, 'behind').thought[1], /Tell her first/)
  const nadia = conversation(who.nadia, p)
  assert.match(go(nadia, 'guests', 'hub', 'piano').line, /once, as politely/)
  const again = conversation(thing.grand, p, high)
  const play = again.current().choices.find((c) => c.to === 'played')
  assert.deepEqual(
    play.parts.filter(([label]) => label !== 'Composure'),
    [['Alva wants to stop', 2]],
  )
  const morale = p.morale
  assert.match(go(again, 'played').line, /You play the C above/)
  assert.equal(p.facts.dancing, 'cadence')
  assert.equal(p.leanings.key, 1)
  assert.equal(p.morale, morale + 1)
  assert.ok(names(review(p)).includes('Task complete: Dancing to continue until the owners retire.'))
  const after = conversation(who.alva, p)
  assert.match(after.current().line, /still in hold/)
  assert.match(go(after, 'home').others[0][1], /So do I/)
  assert.match(go(conversation(who.nadia, p), 'over').line, /never had a checking out/)
  // He was never given the coat to take off: the porter’s coat costs a point.
  const coat = night({ knows: { post: true }, minutes: lastWaltz, people: { ...toldNadia } })
  give(coat, 'greatcoat')
  wear(coat, 'greatcoat')
  const parts = () => conversation(thing.grand, coat).current().choices.find((c) => c.to === 'played').parts
  // Whose coat it is he may not have been told yet, and the card does not tell him.
  assert.ok(parts().some(([label, n]) => /not cut for you/.test(label) && n === -1))
  coat.knows.collar = true
  assert.ok(parts().some(([label, n]) => /father’s coat/.test(label) && n === -1))
})

test('A miss at the piano is the bar he froze in, and it opens again for more than he lost', () => {
  const p = guest({ minutes: lastWaltz, people: { ...toldNadia } })
  const piano = conversation(thing.grand, p, low)
  const morale = p.morale
  const froze = go(piano, 'played')
  assert.equal(froze.key, 'froze')
  assert.match(froze.line, /it stays there/)
  assert.equal(p.morale, morale - 1)
  assert.equal(p.facts.dancing, undefined)
  go(piano, 'lid')
  assert.ok(!offers(piano, 'played'), 'shut')
  go(conversation(who.alva, p), 'stop')
  assert.ok(offers(conversation(thing.grand, p, low), 'played'), 'Alva’s two points are more than the one he lost')
})

test('Order 318 in the Night Book: struck leaves them standing in hold, kept leaves them turning', () => {
  const p = night({ knows: { post: true }, minutes: lastWaltz, people: { ...toldNadia } })
  const piano = conversation(thing.grand, p, high)
  assert.match(go(piano, 'order').direction, /Dancing to continue until the owners retire/)
  go(piano, 'struck')
  assert.equal(p.facts.dancing, 'struck')
  assert.equal(p.leanings.pencil, 1)
  const couple = conversation(who.alva, p).current()
  assert.match(couple.line, /standing in the middle of the floor/)
  assert.match(couple.others[0][1], /waiting for the end of the phrase/)
  assert.ok(!couple.choices.some((c) => c.to === 'stop'))
  // Stopped is not ended: the cadence can still play them out.
  assert.equal(go(conversation(thing.grand, p, high), 'played').key, 'played')
  assert.equal(p.facts.dancing, 'cadence')
  const q = night({ knows: { post: true, recital: true }, minutes: lastWaltz, people: { ...toldNadia } })
  go(conversation(thing.grand, q), 'order', 'kept')
  assert.equal(q.facts.dancing, 'kept')
  const kept = conversation(thing.grand, q)
  assert.ok(!['played', 'early', 'behind', 'order'].some((key) => offers(kept, key)))
  assert.ok(!offers(conversation(who.nadia, q), 'piano'))
})

test('The chandelier gives up its bulbs, and the mirror shows nobody has come down from twelve', () => {
  assert.deepEqual(
    [thing.grand.room, thing.chandelier.room, thing.mirror.room, thing.breakfast.room],
    ['ballroom', 'ballroom', 'suite', 'suite'],
  )
  const p = guest()
  take(p, 'chandelier')
  assert.ok(p.hands.includes('bulbs'))
  assert.match(thing.chandelier.result, /thirty-one to go/)
  const round = thing.chair.nodes.back.choices.find((c) => c.check?.id === 'round').check
  const lift12 = round.mods.find(([, label]) => /owners’ lift/.test(label))
  assert.equal(lift12[2](stateOf(p)), undefined)
  take(p, 'mirror')
  assert.match(thing.mirror.result, /no footprint/)
  assert.equal(lift12[2](stateOf(p)), true)
  assert.match(thing.breakfast.result, /FOR HEAD OFFICE/)
})
