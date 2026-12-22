import test from 'node:test'
import assert from 'node:assert/strict'
import { airPage, count, notices, ringing, upstairs } from '../src/air.js'
import { conversation, odds, stateOf } from '../src/dialogue.js'
import { about, give, made, outfit, trust } from '../src/items.js'
import { dark, eleven, lift, quarter, situation, willGoRound } from '../src/locks.js'
import { locations, stops } from '../src/locations.js'
import { cast, peopleIn } from '../src/npcs/index.js'
import { remarks } from '../src/npcs/eleven.js'
import { reading } from '../src/reading.js'
import { book, review } from '../src/tasks.js'
import { things } from '../src/things.js'

const high = () => 0.99
const low = () => 0
const who = Object.fromEntries(cast.map((p) => [p.id, p]))
const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], beats: ['quarter'], ...extra })
const been = (...visited) => ({ visited, rolls: {}, flags: {}, node: visited.at(-1) })
// Signed in the hallway, up on ten, and she has said what the desk plays.
const onTen = ({ facts, people, knows, ...extra } = {}) =>
  night({
    facts: { strikeReport: 'evidence', nightKeys: 'signe', ...facts },
    knows: { notices: true, ...knows },
    people: { oona: been('hello', 'desk', 'hub'), ...people },
    ...extra,
  })
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
// A reply can be named by where it goes, or by where it goes on a miss.
function go(chat, ...path) {
  for (const key of path) {
    const i = chat.current().choices.findIndex((c) => c.to === key || c.check?.miss === key)
    assert.ok(i >= 0, chat.current().key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const text = (node) => [node.direction, node.line, ...(node.others ?? []), ...(node.thoughts ?? []), ...(node.thought ?? [])].flat().join(' ')
const aired = { minutes: 45, beats: ['quarter', 'eleven'] }

test('What goes out at eleven is whoever is at the microphone, and then whatever is on the deck', () => {
  const out = (facts) => notices({ facts })
  assert.equal(out({}), 'tape')
  assert.equal(out({ notices: 'kept' }), 'tape')
  assert.equal(out({ notices: 'struck' }), 'silence')
  assert.equal(out({ notices: 'live' }), 'live')
  assert.equal(out({ eleven: 'silence' }), 'silence')
  assert.equal(out({ reader: 'elias' }), 'silence', 'he said he would, and he is not there')
  assert.equal(out({ reader: 'elias', notices: 'live' }), 'live', 'and if the desk is hers, she goes on')
  for (const also of [{}, { eleven: 'silence' }, { notices: 'struck' }, { notices: 'live' }])
    assert.equal(out({ reader: 'signe', ...also }), 'correction', 'Signe goes on whatever else was arranged')
  // Once it has gone out, nothing takes it back.
  for (const went of ['correction', 'notice', 'forgery', 'settlement'])
    assert.equal(out({ eleven: went, reader: 'elias', notices: 'struck' }), went)
})

test('He reads it, and there is a gap at the end two words long', () => {
  const p = onTen({ minutes: 32 })
  const chat = conversation(who.oona, p, high)
  assert.match(go(chat, 'slot').line, /Who’d be reading/)
  assert.equal(p.minutes, 32, 'asking costs nothing')
  assert.match(go(chat, 'agreed').line, /Recorded where\?.*as recorded.*Two minutes to/)
  assert.equal(p.facts.reader, 'elias')
  assert.match(go(chat, 'wait').line, /Say something.*as far as me/)
  assert.equal(p.minutes, eleven - 2)
  const mark = go(chat, 'mark')
  assert.equal(p.minutes, eleven - 1)
  assert.equal(p.facts.air, 'mark')
  assert.match(mark.line, /left the lobby on/)
  const clear = go(chat, 'clear')
  assert.equal(clear.result.pass, true)
  assert.equal(p.minutes, eleven)
  assert.ok(p.beats.includes('eleven'), 'the clock does not announce it again')
  assert.equal(p.facts.air, 'live')
  assert.equal(p.facts.eleven, 'notice', 'if he stops here, nobody has said who')
  assert.equal(clear.speaker, 'Every loudspeaker')
  assert.equal(clear.cue, 'callsign')
  assert.match(clear.line, /Her name is Signe Lindholm\. The side door was kept shut\./)
  assert.match(clear.thought[1], /two words long.*asking who/)
  assert.deepEqual(
    clear.choices.map((c) => c.text),
    ['“I did.”', '“Elias Vale.”', '“The porter.”', 'Say nothing.'],
  )
  const before = trust(p)
  const said = go(chat, 'mine')
  assert.match(said.line, /I heard her, and I signed that nobody came\. Elias Vale/)
  assert.deepEqual([p.facts.eleven, p.facts.said, p.morale, trust(p) - before], ['correction', 'mine', 4, 1])
  const over = go(chat, 'over')
  assert.match(over.line, /READ BY.*E\. VALE.*only one in this book I’ve had to spell.*That isn’t twelve/)
  assert.equal(over.cue, 'bells')
  assert.equal(over.thought[1], 'B7. G. 2. 3. 8. 87. 318. Seven floors, and one porter.')
  assert.equal(p.facts.air, 'out')
  assert.match(go(chat, 'rung').line, /Then you’d better go/)
  assert.equal(p.minutes, eleven + 1)
  assert.equal(p.people.oona.entry, 'mine')
})

test('The same three words mean two things, by whose voice they are in', () => {
  const outcomes = []
  for (const [dice, read] of [
    [high, 'clear'],
    [low, 'cadence'],
  ])
    for (const word of ['mine', 'twelve', 'named', 'porter', 'faded']) {
      const p = onTen()
      const chat = conversation(who.oona, p, dice)
      go(chat, 'slot', 'agreed', 'wait', 'mark', read)
      if (!offers(chat, word)) continue
      go(chat, word)
      assert.equal(p.people.oona.entry, word)
      if (word !== 'faded') go(chat, 'over')
      outcomes.push([read, word, p.facts.eleven, p.facts.said ?? null, p.morale, trust(p)])
      assert.equal(p.facts.air, 'out')
      assert.equal(p.minutes, word === 'faded' ? eleven : eleven + 1)
      assert.deepEqual(p.beats, ['quarter', 'eleven'])
      go(chat, 'hub')
      for (const key of ['slot', 'mark', 'silence']) assert.ok(!offers(chat, key), 'eleven has been')
      assert.ok(offers(chat, 'late'))
    }
  assert.deepEqual(outcomes, [
    ['clear', 'mine', 'correction', 'mine', 4, 3],
    ['clear', 'named', 'correction', 'named', 3, 3],
    ['clear', 'porter', 'notice', 'porter', 3, 2],
    ['clear', 'faded', 'notice', null, 3, 2],
    // In the voice from twelve, “I did” is the Night Manager owning up.
    ['cadence', 'twelve', 'notice', 'twelve', 3, 2],
    ['cadence', 'named', 'correction', 'named', 3, 3],
    ['cadence', 'porter', 'notice', 'porter', 3, 2],
    ['cadence', 'faded', 'notice', null, 3, 2],
  ])
  const p = onTen()
  const chat = conversation(who.oona, p, low)
  const cadence = go(chat, 'slot', 'agreed', 'wait', 'mark', 'cadence')
  assert.match(cadence.others[0][1], /“Yes, sir,” says Magnus Falk/)
  const warned = () => (chat.current().thoughts ?? []).some(([, line]) => /Use the name/.test(line))
  p.voices = { Composure: 0 }
  p.wearing = {}
  assert.ok(!warned(), 'nobody tells him that he missed being told')
  p.voices = { Composure: 2 }
  assert.ok(warned())
  assert.match(go(chat, 'twelve').others[0][1], /…Sir\?/)
})

test('The check on the microphone names what he brought to it', () => {
  const { check } = who.oona.nodes.mark.choices.find((c) => c.check)
  assert.ok(!check.white, 'one try')
  const roll = (extra = {}) => {
    const p = onTen({ minutes: 41, ...extra, facts: { reader: 'elias', ...extra.facts } })
    return go(conversation(who.oona, p), 'mark').choices.find((c) => c.check)
  }
  const names = (c) => c.parts.map(([label, n]) => label + ' ' + n)
  const bare = roll()
  assert.equal(odds(bare.total, 13, true), bare.chance)
  const best = roll({
    knows: { chair: true },
    people: { signe: been('record', 'copies', 'drill'), magnus: been('hello', 'desk', 'square') },
  })
  assert.equal(best.total - bare.total, 3)
  assert.ok(best.chance >= 58, 'somebody who has prepared for it probably does it: ' + best.chance)
  assert.ok(names(roll({ facts: { strikeReport: 'partial' } })).includes('Her name is not on the sheet -1'))
  assert.ok(names(roll({ facts: { strikeReport: 'fabricated' } })).includes('What you signed is not what happened -2'))
  assert.ok(!names(roll({ facts: { strikeReport: 'partial' }, knows: { corroborated: true } })).some((n) => /sheet/.test(n)))
})

test('He can walk away from any part of it, and nothing is left on the air', () => {
  // Off the mark before the hour, and back on it.
  const p = onTen()
  go(conversation(who.oona, p), 'slot', 'agreed', 'wait', 'mark')
  const back = conversation(who.oona, JSON.parse(JSON.stringify(p)))
  assert.equal(back.current().key, 'hub')
  assert.ok(offers(back, 'mark') && !offers(back, 'slot'))
  // Out in the middle of the gap: nobody said who, and he does not get it back.
  for (const [dice, key] of [
    [high, 'clear'],
    [low, 'cadence'],
  ]) {
    const q = onTen()
    go(conversation(who.oona, q, dice), 'slot', 'agreed', 'wait', 'mark', key)
    const later = conversation(who.oona, JSON.parse(JSON.stringify(q)))
    assert.equal(later.current().key, 'hub')
    assert.ok(!offers(later, 'mark') && !offers(later, 'slot'))
    assert.equal(notices(q), 'notice')
  }
  // Eleven comes round while he is still talking to her, and waits for him.
  const late = onTen({ minutes: eleven + 2, facts: { reader: 'elias' } })
  assert.ok(offers(conversation(who.oona, late), 'mark'))
  go(conversation(who.oona, late, high), 'mark', 'clear')
  assert.equal(late.minutes, eleven + 2)
  // Written in at the last moment, he is not told to come back in two minutes.
  const last = onTen({ minutes: eleven - 1 })
  const now = go(conversation(who.oona, last), 'slot', 'agreed')
  assert.match(now.line, /On that mark.*Now/)
  assert.deepEqual(
    now.choices.map((c) => c.to),
    ['mark'],
  )
  // And nobody is sent up to read at eleven when it is five past.
  const signe = night({ trust: 3, minutes: eleven, facts: { strikeReport: 'evidence', nightKeys: 'signe' }, people: { signe: been('record', 'copies') } })
  for (const key of ['copies', 'drill', 'aloud']) assert.ok(!offers(conversation(who.signe, signe), key))
  // Once the hour has been, a minute lent to him does not bring it back.
  const lent = onTen({ ...aired, minutes: eleven - 1, facts: { reader: 'elias', eleven: 'silence' } })
  const chat = conversation(who.oona, lent)
  assert.match(chat.current().line, /Reader failed to appear/)
  assert.ok(!offers(chat, 'mark'))
})

test('Stepping back is one breath, and that goes out as well', () => {
  const p = onTen()
  const chat = conversation(who.oona, p)
  assert.match(go(chat, 'slot', 'agreed', 'wait', 'mark', 'breath').line, /The breath/)
  assert.equal(p.facts.eleven, 'silence')
  assert.ok(p.beats.includes('eleven'))
  assert.match(go(chat, 'hub').line, /Go on/, 'he was there: she does not tell him he failed to appear')
  assert.equal(p.facts.air, 'out')
  p.people.signe = been('record')
  assert.match(conversation(who.signe, p).current().line, /somebody breathing in/)
})

test('Nothing on the sheet, nothing to read. A liar has two things he could say', () => {
  const none = onTen({ facts: { strikeReport: 'unchanged' } })
  const slot = go(conversation(who.oona, none), 'slot')
  assert.match(slot.line, /It stands, doesn’t it\?.*the reel on the deck.*don’t need that one twice/)
  const boxed = conversation(who.oona, onTen({ facts: { strikeReport: 'unchanged', notices: 'struck' } }))
  assert.match(go(boxed, 'slot').line, /the empty deck/)
  assert.deepEqual(
    slot.choices.map((c) => c.to),
    ['hub'],
  )
  const p = onTen({ facts: { strikeReport: 'fabricated' } })
  const chat = conversation(who.oona, p)
  // He can tell which of the two is the truth before he opens his mouth.
  assert.deepEqual(
    go(chat, 'slot', 'agreed', 'wait', 'mark').choices.map((c) => c.text),
    ['Read out what you signed.', 'Say what happened instead.', 'Step back from it.'],
  )
  const face = go(chat, 'face')
  assert.match(face.line, /I saw her face, through the glass/)
  assert.match(face.others[1][1], /Nobody saw anything through that glass.*I had a call at eleven o’clock, and I painted it\. Both sides/)
  assert.equal(p.facts.eleven, 'forgery')
  assert.equal(p.knows.glass, true, 'and that is a proof, from the man who painted it')
  assert.match(go(chat, 'over').line, /D\. NORDIN/)
  p.people.dag = been('hello', 'watch')
  assert.ok(!offers(conversation(who.dag, p), 'glass'), 'he has told everybody')
  // The truth, from a man who signed otherwise.
  const q = onTen({ facts: { strikeReport: 'fabricated' } })
  const honest = conversation(who.oona, q, high)
  assert.match(go(honest, 'slot', 'agreed', 'wait', 'mark', 'clear').direction, /You put the sheet face down/)
  go(honest, 'mine')
  assert.equal(q.facts.eleven, 'correction')
  assert.equal(q.facts.strikeReport, 'fabricated', 'the paper is still what he signed')
  // Signed again with three proofs, there is no lie left to read.
  const fixed = onTen({ facts: { strikeReport: 'fabricated' }, knows: { corroborated: true } })
  const mark = conversation(who.oona, fixed)
  go(mark, 'slot', 'agreed', 'wait', 'mark')
  assert.ok(!offers(mark, 'face'))
})

const forger = (extra = {}) => {
  const p = onTen({ ...extra, facts: { strikeReport: 'partial', knock: 'forged', ...extra.facts } })
  give(p, 'recorder')
  return p
}
test('A made knock on every loudspeaker, and forty-one people go to the door', () => {
  const p = forger()
  const before = trust(p)
  const chat = conversation(who.oona, p)
  // He can put it away and think about it, and get it out again.
  assert.match(go(chat, 'slot', 'level').line, /For the level/)
  assert.match(go(chat, 'hub', 'slot', 'level').line, /For the level/)
  const out = go(chat, 'knocks')
  assert.equal(p.facts.eleven, 'forgery')
  assert.equal(p.minutes, eleven)
  assert.equal(out.cue, 'air-tape')
  assert.match(text(out), /It is bolts.*Leon’s door.*Forty-one doors open.*Say it/)
  assert.equal(made(p), false, 'it is not a proof any more')
  assert.equal(trust(p), before - 2)
  const own = go(chat, 'own')
  assert.match(own.direction, /It was only me/)
  go(chat, 'hub')
  assert.ok(!offers(chat, 'tin'), 'she has heard it. She put it out')
  assert.match(go(chat, 'live').line, /till tonight\. And it wasn’t mine/)
  assert.match(own.line, /Eight says, well, let him in, then/)
  assert.equal(trust(p), before - 1)
  assert.match(about(p, 'recorder'), /Oona Niemi’s log, against 23:00/)
  // The label is in the log, so Signe has nothing to peel off.
  p.people.signe = been('honest')
  const signe = conversation(who.signe, p)
  assert.match(signe.current().line, /I thought it was Liv.*And then you said who it was/)
  for (const key of ['tape', 'forgery', 'owned']) assert.ok(!offers(signe, key), key)
  assert.equal(trust(p), before - 1, 'and she does not charge him for it twice')
  p.people.olaf = been('hello', 'cellar')
  assert.ok(!offers(conversation(who.olaf, p), 'tape'), 'he has heard it')
})

test('Nobody at the door: he can still tell her', () => {
  const p = forger()
  const before = trust(p)
  const chat = conversation(who.oona, p)
  assert.match(go(chat, 'slot', 'level', 'knocks', 'nobody').line, /“No\. Nobody at the door\.”/)
  assert.equal(p.morale, 2)
  p.people.signe = been('honest')
  const signe = conversation(who.signe, p)
  assert.match(signe.current().line, /And then I knew who it was/)
  go(signe, 'owned')
  assert.equal(p.facts.knock, 'bare')
  assert.equal(trust(p), before - 1)
  assert.ok(!offers(conversation(who.signe, p), 'owned'))
})

test('The knock is only for a man who has nothing better, and only while nobody has listened to it', () => {
  for (const p of [
    forger({ facts: { strikeReport: 'evidence' } }),
    forger({ knows: { reel: true } }),
    forger({ knows: { exposed: true } }),
    onTen({ facts: { strikeReport: 'partial', knock: 'forged' } }),
  ]) {
    const chat = conversation(who.oona, p)
    go(chat, 'slot')
    assert.ok(!offers(chat, 'level'))
  }
  // If the notices are hers she wants to hear it, and then it never goes out.
  const p = forger({ facts: { notices: 'live' } })
  const before = trust(p)
  const chat = conversation(who.oona, p)
  go(chat, 'slot', 'level')
  assert.ok(!offers(chat, 'knocks'))
  assert.match(go(chat, 'tin').line, /That’s Leon’s door/)
  assert.equal(trust(p), before, 'she has told nobody')
  assert.equal(p.facts.eleven, undefined)
})

test('Signe is asked in the hallway, and what she says depends on what he has earned', () => {
  const p = night({ minutes: 10, beats: [], facts: { strikeReport: 'evidence', nightKeys: 'signe' }, people: { signe: been('record') } })
  const ask = () => {
    const chat = conversation(who.signe, p)
    return [chat, go(chat, 'aloud')]
  }
  assert.match(go(conversation(who.signe, p), 'copies').line, /On a boat.*that’s where we’d tell them/)
  assert.ok(review(p).some(([state, t]) => state === 'open' && t.id === 'eleven'))
  assert.match(ask()[1].line, /It’s you they’ve not heard it from/)
  assert.match(ask()[1].thought[1], /something better than your word/)
  p.trust = 1
  assert.match(ask()[1].line, /Ask me at a quarter to/)
  const no = ask()[1]
  assert.equal(no.thought, undefined, 'it is only the hour')
  p.minutes = quarter
  p.facts.minute = 'caught'
  assert.match(ask()[1].line, /And who minds/)
  p.facts.collector = 'home'
  const [chat, yes] = ask()
  assert.match(yes.line, /It isn’t difficult.*Which floor/)
  const i = yes.choices.findIndex((c) => c.to === 'gone')
  assert.ok(yes.choices[i].leave)
  assert.equal(chat.choose(i), undefined)
  assert.equal(p.facts.reader, 'signe')
  assert.ok(who.signe.away(p.facts) && upstairs(p.facts))
  assert.ok(who.torsten.away({ ...p.facts, collector: undefined }), 'Lilja is not left there talking to nobody')
  p.people.oona = been('hello', 'hub')
  const oona = conversation(who.oona, p)
  assert.match(oona.current().line, /She’s been/)
  for (const key of ['slot', 'mark', 'silence']) assert.ok(!offers(oona, key))
  // It has gone out, and the lamp is still on. Then it is off, and she is back.
  p.facts.eleven = notices(p)
  p.facts.air = 'live'
  assert.ok(who.signe.away(p.facts))
  p.facts.air = 'out'
  p.beats.push('quarter', 'eleven')
  assert.ok(!who.signe.away(p.facts))
  const back = conversation(who.signe, p)
  assert.match(back.current().line, /She opened it on the last one/)
  for (const key of ['copies', 'drill', 'aloud']) assert.ok(!offers(back, key))
})

test('He can be written in on ten, and still send her instead', () => {
  const p = night({
    trust: 1,
    facts: { strikeReport: 'evidence', nightKeys: 'signe', reader: 'elias' },
    people: { signe: been('record') },
  })
  const chat = conversation(who.signe, p)
  assert.equal(chat.current().choices.find((c) => c.to === 'copies').text, '“I’m reading it out at eleven.”')
  assert.match(go(chat, 'copies').line, /Out of all of them/)
  assert.match(go(chat, 'drill').line, /Read it to the one at the back who’s talking/)
  go(chat, 'aloud')
  assert.ok(offers(chat, 'gone'))
  // Refused, or lied to, she has nothing to read out for him.
  for (const [strikeReport, signed] of [
    ['unchanged', 'refuse'],
    ['fabricated', 'falsehood'],
  ]) {
    const q = night({ facts: { strikeReport, nightKeys: 'signe' }, people: { signe: been(signed) }, trust: 5 })
    assert.ok(!offers(conversation(who.signe, q), 'copies'))
  }
})

test('A side question puts him back where the hallway left them, not at the corner', () => {
  for (const [signed, left] of Object.entries({
    record: 'printed',
    joint: 'yellow',
    honest: 'sound',
    resigned: 'filed',
    relieved: 'filed',
    falsehood: 'grey',
    refuse: 'locked',
  })) {
    const p = night({ facts: { strikeReport: 'evidence', nightKeys: 'signe' }, people: { signe: { ...been(signed), node: 'copies' } } })
    assert.equal(conversation(who.signe, p).current().key, left, signed)
  }
  // And at the corner she still waits for the lift with him, if she trusts him to.
  const p = night({ trust: 3, facts: { strikeReport: 'evidence' }, people: { signe: { ...been('record'), node: 'corner' } } })
  assert.ok(offers(conversation(who.signe, p), 'alley'))
})

test('Her page: a knock, the correction twice, and the lift ringing for him', () => {
  const p = night({ facts: { strikeReport: 'evidence', reader: 'signe', eleven: 'correction' } })
  for (const room of Object.keys(locations)) {
    const page = airPage(p, room)
    assert.ok(
      page.every((x) => x.who && x.text && x.kind),
      room,
    )
    const all = page.map((x) => x.text).join(' ')
    assert.match(all, /Elias Vale, and he has signed for it.*I will say that again.*That door opened/s)
    // Not the two names that are hers to give, and not why.
    assert.doesNotMatch(all, /Arvid|Lilja|because|I was told|daughter/)
  }
  p.facts.strikeReport = 'witnesses'
  assert.match(airPage(p, 'lobby')[1].text, /My daughter was with me\. She has signed as well/)
  for (const key of ['clear', 'cadence', 'mine', 'named', 'twelve', 'porter']) {
    const { line } = who.oona.nodes[key]
    assert.doesNotMatch(typeof line === 'function' ? line(stateOf(onTen())) : line, /Arvid|Lilja|Liv\b|told to/, key)
  }
})

test('Seven floors ring for the porter, until he has been to see them', () => {
  const p = onTen({ ...aired, facts: { eleven: 'correction', reader: 'elias', said: 'mine' } })
  assert.deepEqual(ringing(p), ['B7', 'G', '2', '3', '8', '87', '318'])
  for (const floor of ringing(p))
    assert.ok(
      stops.some(([code]) => code === floor),
      floor,
    )
  assert.equal(dark(p, 'B7'), dark(p, 'G'), 'the cellar is lit for him')
  assert.ok(dark(p, '318'), 'the Moth still wants a jacket')
  for (const [id, floor] of Object.entries({ olaf: 'B7', ivar: 'G', lennart: '2', karin: '3', frida: '8', sylvia: '87', marta: '318' })) {
    assert.ok(ringing(p).includes(floor))
    const chat = conversation(who[id], p)
    // Up to the place where they usually ask him what he wants.
    for (let i = 0; i < 6 && !p.people[id].heard; i++) chat.choose(chat.current().choices.findIndex((c) => !c.leave && !c.check))
    assert.equal(p.people[id].heard, 'correction', id)
    assert.ok(!ringing(p).includes(floor), id + ' has stopped ringing')
  }
  // Two of them live on one floor, once Frida has come down.
  assert.match(count({ frida: 'down' }), /^B7\. G\. 2\. 3\. 87\. 318\. Six/)
  // Nobody rings for a notice, or a knock, or after the bell.
  for (const went of ['notice', 'forgery', 'silence', 'live', 'tape']) assert.deepEqual(ringing({ facts: { eleven: went } }), [])
  assert.deepEqual(ringing({ facts: { eleven: 'correction' }, minutes: 82 }), [])
  assert.deepEqual(ringing({ facts: { eleven: 'correction', night: 'came-down' }, minutes: 50 }), [])
  assert.match(lift.B7(situation(night())), /not rung for otherwise/)
})

test('Everybody says it once, instead of what they usually say, and the replies stay', () => {
  for (const [id, remark] of Object.entries(remarks)) {
    const person = who[id]
    assert.equal(person.remark, remark, id)
    for (const key of remark.at) assert.ok(person.nodes[key], id + '/' + key)
    for (const [went, extra] of [
      ['correction', { reader: 'elias', said: 'mine' }],
      ['correction', { reader: 'elias', said: 'named' }],
      ['correction', { reader: 'signe' }],
      ['notice', { reader: 'elias', said: 'twelve' }],
      ['notice', { reader: 'elias', said: 'porter' }],
      ['notice', { reader: 'elias' }],
      ['forgery', { reader: 'elias' }],
      ['silence', { reader: 'elias' }],
      ['silence', {}],
      ['live', { notices: 'live' }],
      ['tape', {}],
      ...['bring', 'theirs', 'carry', 'nothing', undefined].flatMap((said) =>
        ['read', 'kept', 'left', undefined].map((fourth) => ['settlement', { reader: 'elias', said, fourth }]),
      ),
    ]) {
      const p = night({
        ...aired,
        facts: { strikeReport: 'evidence', nightKeys: 'signe', eleven: went, ...extra },
        people: { [id]: been('hello', remark.at[0]) },
      })
      const usual = conversation(person, { ...p, people: { [id]: { ...been('hello', remark.at[0]), heard: 'already' } } }).current()
      const node = conversation(person, p).current()
      assert.doesNotMatch(node.line, /undefined|\[object/)
      const { heard } = p.people[id]
      assert.equal(heard, went, id + ' ' + went)
      if (node.line === usual.line) continue
      assert.ok(
        node.choices.some((c) => c.leave),
        id + ' lets him go',
      )
      assert.equal(node.cue, undefined)
      // The next time it is what it always was.
      const again = conversation(person, p).current()
      assert.deepEqual([again.key, again.line], [usual.key, usual.line], id)
      if (id === 'ivar') assert.ok(node.line.replace(/<[^>]*>/g, '').split(/\s+/).length <= 4, 'four words: ' + node.line)
    }
  }
  // Bengt and Frida say it wherever they are found.
  for (const person of peopleIn('beekeeper')) assert.equal(person.remark, remarks[person.id])
  // Nobody has heard anything until it has gone out.
  const early = onTen({ facts: { eleven: 'silence' }, people: { magnus: been('hello', 'desk') } })
  assert.match(conversation(who.magnus, early).current().line, /Was there something/)
})

test('What they say knows whose voice it was in, and where they are', () => {
  const says = (id, key, { facts, people, ...extra }) =>
    conversation(
      who[id],
      onTen({ ...aired, ...extra, facts: { eleven: 'correction', reader: 'elias', said: 'named', ...facts }, people: { [id]: been('hello', ...[key].flat()), ...people } }),
    ).current().line
  const missed = { people: { oona: been('hello', 'mark', 'cadence', 'named') } }
  for (const [id, key, his, twelve] of [
    ['asta', ['held', 'hub'], /I take it back/, /That’s<\/i> what I meant/],
    ['edith', 'hub', /You breathed before her name/, /I waited for you to breathe/],
    ['selma', 'table', /So did your father/, /I took it for the one from twelve/],
    ['olaf', 'cellar', /You didn’t say the log says/, /The name’s sound/],
    ['magnus', 'desk', /there is writing/, /And then he went on, and he was you/],
  ]) {
    assert.match(says(id, key, {}), his)
    assert.match(says(id, key, missed), twelve)
  }
  // Frida has put the can down, once she has come down the ladder.
  assert.match(says('frida', 'hub', {}), /The can stops/)
  assert.doesNotMatch(says('frida', 'hub', { facts: { frida: 'down' } }), /can stops|flowerpot/)
  assert.doesNotMatch(says('frida', ['came', 'hub'], { facts: { frida: 'down' } }), /can stops|flowerpot/)
  // Dag does not give away what is on the wall.
  assert.doesNotMatch(says('dag', 'watch', { facts: { eleven: 'forgery' } }), /wall/)
  assert.match(says('dag', 'watch', { facts: { eleven: 'forgery' }, knows: { wall: true } }), /a whole wall of you/)
  assert.match(says('dag', 'watch', { facts: { reader: 'signe' } }), /“She left out the glass/)
  // Ines does not hold her hand out for something he has not got.
  assert.match(says('ines', 'hub', { facts: { strikeReport: 'partial' } }), /Bring me one with her name on it/)
  const ines = conversation(who.ines, onTen({ ...aired, facts: { eleven: 'correction' }, people: { ines: been('hello', 'signe', 'hub') } }))
  assert.ok(ines.current().choices.some((c) => c.text === '“Here it is on paper.”'))
})

test('Nobody asks whether anybody knows, once everybody does', () => {
  const heard = { eleven: 'correction', reader: 'elias', said: 'mine' }
  const told = (facts) => {
    const p = onTen({ ...aired, facts, people: { bengt: been('hello', 'label', 'hub') } })
    const node = who.bengt.nodes.told
    return [node.line(stateOf(p, p.people.bengt)), node.choices.filter((c) => !c.when || c.when(stateOf(p, p.people.bengt))).map((c) => c.to)]
  }
  assert.match(told({})[0], /Does Märta know/)
  assert.ok(told({})[1].includes('marta'))
  assert.match(told(heard)[0], /So those were the words to it/)
  assert.ok(!told(heard)[1].includes('marta'))
  const edith = (facts) => who.edith.nodes.name.line(stateOf(onTen({ ...aired, facts })))
  assert.match(edith({}), /Then she came/)
  assert.match(edith(heard), /You said at eleven that she came/)
  const marta = (said) => who.marta.nodes.who.line(stateOf(onTen({ ...aired, facts: { eleven: 'notice', said } })))
  assert.match(marta('twelve'), /That was <i>you<\/i>/)
  // Order 10 made hers after he has been on.
  const yours = onTen({ ...aired, facts: { ...heard, notices: 'live' } })
  assert.match(go(conversation(who.oona, yours), 'yours').line, /Tomorrow, then\. I’d not have liked to follow you/)
})

test('Nobody says it to the back of him, or thinks of it later', () => {
  // Bengt turns to his grading as he leaves. He has not said it yet.
  const p = onTen({ ...aired, facts: { eleven: 'correction', pear: 'kept' }, people: { bengt: been('hello', 'label', 'kept') } })
  const chat = conversation(who.bengt, p)
  const i = chat.current().choices.findIndex((c) => c.leave && c.to === 'after')
  assert.ok(i >= 0)
  assert.equal(chat.choose(i), undefined)
  assert.equal(p.people.bengt.heard, undefined)
  assert.match(conversation(who.bengt, p).current().line, /It wasn’t the usual tune/)
  // Asta cannot take back tonight what she has not said yet.
  const q = onTen({ ...aired, facts: { eleven: 'correction', reader: 'elias', said: 'mine' }, people: { asta: been('hello', 'hub') } })
  conversation(who.asta, q)
  q.people.asta.visited.push('held')
  assert.doesNotMatch(conversation(who.asta, q).current().line, /I take it back/)
})

test('A night that is over does not keep her upstairs, and the chair does not sit through her', () => {
  const p = night({ trust: 3, facts: { strikeReport: 'evidence', nightKeys: 'signe', reader: 'signe' }, people: { signe: been('record', 'copies') } })
  assert.ok(upstairs(p.facts))
  const seat = things.find((t) => t.id === 'seat')
  const thinks = (facts, extra) => conversation(seat, onTen({ facts, ...extra })).current().thought?.[1]
  assert.match(thinks({ reader: 'elias' }), /written in against 23:00/)
  assert.equal(thinks({ reader: 'elias', eleven: 'silence' }, aired), undefined)
  assert.equal(thinks({}), undefined)
  const waits = () => conversation(seat, p).current().choices.map((c) => c.to).filter(Boolean)
  assert.deepEqual(waits(), ['notices'])
  p.facts.night = 'long-minute'
  assert.ok(!upstairs(p.facts) && !who.signe.away(p.facts))
  delete p.facts.reader
  for (const key of ['copies', 'drill', 'aloud']) assert.ok(!offers(conversation(who.signe, p), key), 'and nobody is asked after it')
  delete p.facts.night
  assert.deepEqual(waits(), ['notices', 'lamps', 'rung'])
  Object.assign(p, aired)
  assert.deepEqual(waits(), ['lamps', 'rung'])
})

test('It never talks over something that matters more', () => {
  const p = onTen({
    ...aired,
    facts: { eleven: 'correction' },
    people: { lennart: been('hello', 'lane', 'post'), magnus: been('hello', 'desk', 'square') },
  })
  assert.match(conversation(who.lennart, p).current().line, /Addressed to the committee/)
  const magnus = conversation(who.magnus, p)
  assert.match(magnus.current().line, /That’s where it waits/)
  assert.match(go(magnus, 'yes', 'desk').line, /pencil up for the gap/, 'he gets to it')
})

test('Märta counts it, and so does her table', () => {
  const facts = { eleven: 'correction', said: 'mine', reader: 'elias' }
  const proofs = { blotter: true, glass: true }
  const marta = () => been('hello', 'vale', 'picket', 'hub')
  const p = onTen({ ...aired, facts, knows: proofs, people: { marta: marta() } })
  const chat = conversation(who.marta, p)
  assert.match(chat.current().line, /They want to know what they think.*That’s one/)
  assert.match(go(chat, 'table').line, /“Two,” she says\. “And the one I heard\.”.*Then she came/)
  review(p)
  assert.ok(
    book(p)
      .find((t) => t.id === 'tabled')
      .steps.every(([, met]) => met),
  )
  // It said she came, and not who. He can say it to her face.
  const q = onTen({ ...aired, facts: { ...facts, eleven: 'notice', said: 'porter' }, knows: proofs, people: { marta: marta() } })
  const late = conversation(who.marta, q)
  assert.equal(late.current().line, '“Who?” says Märta Söderlund.')
  assert.ok(!offers(late, 'table'))
  assert.match(go(late, 'who').line, /You could have said that at eleven.*That’s one/)
  go(late, 'hub')
  assert.ok(offers(late, 'table'))
})

test('The task comes from Signe or from Oona, and is over when something else has gone out', () => {
  const state = (p) => {
    review(p)
    return book(p).find((t) => t.id === 'eleven')?.state
  }
  assert.equal(state(onTen({ ...aired, facts: { eleven: 'tape' } })), undefined, 'nobody had told him there was a chance to miss')
  const p = onTen()
  go(conversation(who.oona, p), 'slot')
  assert.equal(state(p), 'open')
  p.beats.push('eleven')
  p.facts.eleven = 'tape'
  assert.equal(state(p), 'lost')
  assert.equal(state(onTen({ ...aired, facts: { eleven: 'correction', reader: 'signe' } })), 'done')
  // What it asks of him depends on who said they would read it.
  const task = (facts) => {
    const r = onTen({ facts, knows: { loudspeaker: true } })
    review(r)
    return book(r).find((t) => t.id === 'eleven')
  }
  assert.match(task({}).text, /if there is somebody to read it/)
  assert.match(task({ reader: 'elias' }).text, /two minutes before/)
  assert.match(task({ reader: 'signe' }).text, /has gone up to ten/)
  assert.deepEqual(
    task({ strikeReport: 'fabricated', reader: 'elias' }).steps.map(([, met]) => !!met),
    [true, true, false],
  )
  // Over the roofs he sits through eleven. Signe does not.
  const roofs = onTen({ minutes: 73, facts: { strikeReport: 'evidence', reader: 'signe' }, knows: { loudspeaker: true } })
  review(roofs)
  roofs.facts.night = 'roofs'
  assert.ok(!review(roofs).some(([, t]) => t.id === 'eleven'))
  Object.assign(roofs, aired).facts.eleven = 'correction'
  assert.ok(review(roofs).some(([state, t]) => state === 'done' && t.id === 'eleven'))
  // It is not over while he is standing in the gap, with the lamp on.
  const q = onTen()
  const chat = conversation(who.oona, q, high)
  go(chat, 'slot', 'agreed', 'wait', 'mark', 'clear')
  assert.equal(state(q), 'open')
  go(chat, 'porter', 'over')
  assert.equal(state(q), 'lost')
})

test('What it does to the rest of the night', () => {
  const heard = { eleven: 'correction', reader: 'elias', said: 'mine' }
  // Signed for the knocking, two proofs, and the building told: she goes round.
  const p = onTen({ ...aired, facts: { strikeReport: 'partial' }, knows: { blotter: true, glass: true } })
  assert.equal(trust(p), 3)
  assert.equal(willGoRound(p), false)
  Object.assign(p.facts, heard)
  assert.equal(trust(p), 4)
  assert.equal(willGoRound(p), true)
  p.facts.eleven = 'forgery'
  assert.equal(trust(p), 1)
  // His mother, who heard it from him, or from her.
  const mother = (facts) => {
    const q = onTen({ ...aired, facts, people: { selma: been('hello', 'table') } })
    return conversation(who.selma, q)
      .current()
      .choices.find((c) => c.check)
      .parts.filter(([label]) => /heard it/.test(label))
  }
  assert.deepEqual(mother(heard), [['The building heard it from you', 2]])
  assert.deepEqual(mother({ ...heard, reader: 'signe' }), [['The building heard it from her', 1]])
  assert.deepEqual(mother({ eleven: 'notice' }), [])
  // The bolt gets a longer label and the same number.
  const door = things.find((t) => t.id === 'sidedoor')
  const { mods } = door.nodes.door.choices.find((c) => c.check?.id === 'bolt').check
  const cleared = (q) => mods.filter(([, label, when]) => /report is cleared/.test(label) && when(stateOf(q))).map(([n, label]) => [n, label])
  assert.deepEqual(cleared(onTen()), [[2, 'The report is cleared']])
  assert.deepEqual(cleared(onTen({ facts: heard })), [[2, 'The report is cleared, and every floor has heard it']])
  assert.deepEqual(cleared(onTen({ facts: { ...heard, strikeReport: 'partial' } })), [])
  // At midnight she says that one was read.
  const ten = (facts) =>
    reading(onTen({ facts }))
      .map((x) => x.text)
      .find((t) => /Order 10\b/.test(t))
  assert.match(ten(heard), /by the man it was about/)
  assert.match(ten({ ...heard, reader: 'signe' }), /I read one at eleven as well/)
  assert.doesNotMatch(ten({}), /eleven/)
})
