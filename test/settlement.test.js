import test from 'node:test'
import assert from 'node:assert/strict'
import { count, notices, ringing } from '../src/air.js'
import { conversation, stateOf } from '../src/dialogue.js'
import { about, give, outfit } from '../src/items.js'
import { bell, eleven, quarter } from '../src/locks.js'
import { stops } from '../src/locations.js'
import { turn } from '../src/npcs/aboard.js'
import { cast } from '../src/npcs/index.js'
import { lines } from '../src/reading.js'
import { book, review } from '../src/tasks.js'
import { scenes, things } from '../src/things.js'
import { carry, held, mull, onHisMind, speak, thoughts, worn } from '../src/thoughts.js'

const high = () => 0.99
const who = Object.fromEntries([...cast, ...scenes].map((p) => [p.id, p]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
const been = (...visited) => ({ visited, rolls: {}, flags: {}, node: visited.at(-1) })
const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], beats: ['quarter'], ...extra })
// Up on ten with the sealed pages in his pocket, and she has said what goes out.
const withPages = ({ facts, people, knows, ...extra } = {}) => {
  const p = night({
    facts: { nightKeys: 'signe', ...facts },
    knows: { notices: true, post: true, ...knows },
    people: { oona: been('hello', 'desk', 'hub'), ...people },
    ...extra,
  })
  give(p, 'settlement')
  return p
}
const aired = { minutes: 45, beats: ['quarter', 'eleven'] }
// It has gone out, and he told them this at the end of it.
const after = (said, { facts, ...extra } = {}) =>
  withPages({ ...aired, ...extra, facts: { eleven: 'settlement', reader: 'elias', fourth: 'read', ...(said && { said }), ...facts } })
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function go(chat, ...path) {
  for (const key of path) {
    const i = chat.current().choices.findIndex((c) => (c.to === key || c.check?.miss === key) && !c.leave)
    assert.ok(i >= 0, chat.current().key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const text = (node) =>
  [node.direction, node.line, ...(node.others ?? []), ...(node.thoughts ?? []), ...(node.thought ?? [])].flat().filter(Boolean).join(' ')
const upTo = ['slot', 'sealed', 'wait', 'mark', 'sale', 'first', 'three']
const hears = (id, p, key) => {
  p.people[id] ??= been('hello', key ?? who[id].remark.at.at(-1))
  return conversation(who[id], p).current()
}

test('The rest of the page can go out at eleven, and he does not need a report to ask', () => {
  // Without the pages, or a report that says something, nobody offers him eleven.
  assert.ok(!offers(conversation(who.oona, night({ knows: { notices: true }, people: { oona: been('hello', 'desk', 'hub') } })), 'slot'))
  const p = withPages()
  const chat = conversation(who.oona, p)
  assert.match(go(chat, 'slot').line, /“Reading what\?” says Oona\.$/)
  assert.deepEqual(
    chat.current().choices.map((c) => c.to),
    ['sealed', 'hub'],
  )
  const asked = go(chat, 'sealed')
  assert.match(asked.line, /It was a page.*They’re all eleven years late.*Two minutes to, on that mark/)
  assert.match(text(asked), /came in to work tonight/)
  assert.equal(p.facts.reader, 'elias')
  assert.deepEqual(
    go(chat, 'wait', 'mark').choices.map((c) => c.text),
    ['Read them the settlement.', 'Step back from it.'],
  )
  const sale = go(chat, 'sale')
  assert.equal(p.minutes, eleven)
  assert.ok(p.beats.includes('quarter') && p.beats.includes('eleven'))
  assert.deepEqual([p.facts.eleven, p.facts.air, sale.cue], ['settlement', 'live', 'callsign'])
  assert.match(sale.line, /The tower is sold.*08:14/)
  assert.match(text(go(chat, 'first')), /who shall report to no one.*Yes, s—/)
  assert.equal(p.knows.doorkeeper, undefined, 'he has not got to the bottom')
  assert.match(text(go(chat, 'three', 'four', 'rest')), /^<i>Five\. Night nurse.*Could you go back to six/)
  const last = go(chat, 'eleventh')
  assert.match(text(last), /Nine\..*Ten\..*Eleven\. Doorkeeper, side door\. The door to remain shut.*“nine” her hand stopped.*you stopped at four.*in your own time/s)
  assert.equal(p.knows.doorkeeper, true)
  assert.equal(p.facts.air, 'live')
  assert.deepEqual(
    last.choices.map((c) => c.to),
    ['bring', 'theirs', 'carry', 'pause'],
  )
  // Nobody but the loudspeaker is put down as saying what the loudspeaker says.
  for (const [key, node] of Object.entries(who.oona.nodes))
    if (node.speaker === 'Every loudspeaker' && node.facts?.eleven === undefined) assert.equal(node.direction, undefined, key)
  // It is all said at eleven o’clock.
  assert.equal(p.minutes, eleven)
  assert.match(about(p, 'settlement'), /The last is Doorkeeper/)
  assert.match(about(withPages(), 'settlement'), /not read to the bottom/)
})

test('There are eleven posts, and each is read out once, whichever way he goes round the fourth', () => {
  for (const [key, how] of [
    ['four', 'read'],
    ['keep', 'kept'],
    ['left', 'left'],
  ]) {
    const p = withPages()
    const chat = conversation(who.oona, p)
    go(chat, ...upTo.slice(0, 5))
    const said = []
    for (const step of ['first', 'three', key, 'rest', 'eleventh']) said.push(go(chat, step).line)
    const all = said.join(' ')
    const numbers = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven']
    for (const n of numbers) assert.equal(all.split(new RegExp('\\b' + n + '\\.')).length - 1, n === 'Four' && how === 'left' ? 0 : 1, key + ' ' + n)
    assert.equal(p.facts.fourth, how)
    assert.equal(p.facts.archivist, how === 'kept' ? 'retained' : undefined)
  }
})

test('What he knows about line four, and what Nora says about it after', () => {
  const fourth = (extra) => go(conversation(who.oona, withPages(extra)), ...upTo)
  assert.match(text(fourth()), /somebody on three with a box of cards/)
  assert.match(text(fourth({ people: { nora: been('hello', 'hub') } })), /seven floors under you.*nobody has told her/)
  assert.match(text(fourth({ people: { nora: been('hello', 'three', 'heard') } })), /It|did not say what happens next/)
  const kept = fourth({ facts: { archivist: 'retained' }, people: { nora: been('hello', 'three', 'retained') } })
  assert.deepEqual(
    kept.choices.map((c) => c.text),
    ['Read four.', 'Read four as it stands now.', 'Go from three to five.'],
  )
  const freed = fourth({ facts: { archivist: 'released' }, people: { nora: been('hello', 'three', 'released') } })
  assert.deepEqual(
    freed.choices.map((c) => c.to),
    ['four', 'left'],
  )
  // Writing her back on is an order. Saying again that she is, is not another.
  for (const [archivist, key, points] of [
    [undefined, 'keep', { key: 1 }],
    ['retained', 'stands', undefined],
  ]) {
    const p = withPages({ facts: { archivist } })
    assert.match(go(conversation(who.oona, p), ...upTo, key).line, /Archivist\. Retained\./)
    assert.equal(p.facts.fourth, 'kept')
    assert.deepEqual(p.leanings, points)
  }
  const nora = (how, ...visited) => hears('nora', after('carry', { facts: { fourth: how }, people: { nora: been('hello', ...visited, 'hub') } })).line
  assert.match(nora('read'), /I was not certain which of us you were telling/)
  assert.match(nora('read', 'three', 'heard'), /It is longer, out loud/)
  assert.match(nora('read', 'three', 'retained'), /a card that says otherwise/)
  assert.match(nora('kept'), /ABOLISHED, 23:00\. RETAINED, 23:00/)
  assert.match(nora('kept', 'three', 'retained'), /I did not need it twice/)
  assert.match(nora('left'), /You went from three to five/)
  // He stopped before he got to her.
  assert.match(hears('nora', after(undefined, { facts: { fourth: undefined } }), 'hub').line, /“Yes/)
})

test('Two sheets of paper and one microphone', () => {
  const p = withPages({ facts: { strikeReport: 'evidence' } })
  const chat = conversation(who.oona, p, high)
  assert.deepEqual(
    go(chat, 'slot').choices.map((c) => c.to),
    ['agreed', 'sealed', 'hub'],
  )
  assert.match(text(go(chat, 'sealed')), /two sheets of paper\. The other one is about you/)
  const mark = go(chat, 'wait', 'mark')
  assert.deepEqual(
    mark.choices.map((c) => c.text),
    ['Read them the correction.', 'Read them the settlement.', 'Step back from it.'],
  )
  assert.match(text(mark), /that is the hand that is steady/)
  // Whichever he said he had come to read, he can change his mind on the mark.
  go(chat, 'clear', 'mine')
  assert.equal(p.facts.eleven, 'correction')
  const q = withPages({ facts: { strikeReport: 'evidence' } })
  go(conversation(who.oona, q), 'slot', 'agreed', 'wait', 'mark', 'sale', 'first', 'three', 'four', 'rest', 'eleventh', 'carry')
  assert.equal(q.facts.eleven, 'settlement')
  // Signe can see what he did not read.
  const signe = hears('signe', Object.assign(q, { people: { ...q.people, signe: been('record') } }))
  assert.match(signe.line, /abolished before I’d had my breakfast.*And that’s the one you read them/)
  // And if he has only the report, the page is as it was.
  const bare = night({ facts: { strikeReport: 'evidence' }, knows: { notices: true }, people: { oona: been('hello', 'desk', 'hub') } })
  assert.deepEqual(
    go(conversation(who.oona, bare), 'slot', 'agreed', 'wait', 'mark').choices.map((c) => c.text),
    ['Read it out.', 'Step back from it.'],
  )
})

test('What he tells them to do about it, and what goes in the narrow column', () => {
  for (const [to, said, lean, morale] of [
    ['bring', 'bring', 'key', 0],
    ['theirs', 'theirs', undefined, 1],
    ['carry', 'carry', 'blotter', 0],
    ['pause', 'nothing', undefined, 0],
  ]) {
    const p = withPages()
    const chat = conversation(who.oona, p)
    go(chat, ...upTo, 'four', 'rest', 'eleventh', to)
    assert.equal(p.facts.said, said)
    assert.deepEqual(p.leanings ?? {}, lean ? { [lean]: 1 } : {}, to)
    assert.equal(p.morale, 3 + morale, to)
    if (to !== 'pause') go(chat, 'logged')
    assert.equal(p.facts.air, 'out', to)
    if (to !== 'pause') {
      assert.equal(chat.current().cue ?? null, to === 'bring' ? 'bells' : null)
      const post = go(chat, to === 'bring' ? 'asmanager' : 'asporter')
      assert.match(post.line, to === 'bring' ? /go up the margin/ : /It fits/)
      assert.equal(offers(chat, 'summoned'), to === 'bring')
    }
    if (to === 'bring') {
      assert.equal(p.leanings.key, 2)
      assert.match(go(chat, 'summoned').thought[1], /^G\. 3\. 6\. 87\. 318\. 1001\. Six floors, and one of you\.$/)
      assert.ok(chat.current().choices.some((c) => c.leave && c.text === 'Go to the lift.'))
    } else {
      // She was the junior, and nobody had told her that it had passed.
      assert.match(go(chat, 'senior').line, /I thought I was minding it/)
      assert.match(go(chat, 'engineer').line, /set for somebody taller/)
    }
    assert.match(go(chat, 'hub').line, /Go on/)
    assert.ok(!offers(chat, 'slot') && !offers(chat, 'mark'))
    assert.ok(offers(chat, 'late'))
  }
})

test('Nothing in his own head gets a word in while it is going out', () => {
  const p = withPages({ minutes: 32, leanings: { key: 3 } })
  const chat = conversation(who.oona, p)
  go(chat, 'slot', 'sealed', 'wait', 'mark')
  carry(p, 'occupancy')
  for (const key of ['sale', 'first', 'three', 'keep', 'rest', 'eleventh', 'bring']) {
    const node = go(chat, key)
    assert.deepEqual([node.within?.lines ?? [], node.within?.news ?? []], [[], []], key)
  }
  assert.ok(p.offered.includes('safe-hands'), 'it has come to him, and it waits for the lamp')
  go(chat, 'logged', 'asmanager')
  assert.deepEqual(chat.current().within.lines[0], ['Duty', 'That is four of them in your own words, sir.'])
})

test('He can walk away from the middle of the list', () => {
  const p = withPages()
  go(conversation(who.oona, p), ...upTo)
  const back = conversation(who.oona, JSON.parse(JSON.stringify(p)))
  assert.equal(back.current().key, 'hub')
  assert.ok(!offers(back, 'mark') && !offers(back, 'slot') && !offers(back, 'senior'))
  assert.equal(notices(p), 'settlement')
  assert.equal(p.facts.said, undefined)
  assert.deepEqual(ringing({ ...p, minutes: 50 }), [])
  assert.match(hears('magnus', p, 'desk').line, /It stopped, Mr Vale.*numbered the lines down to eleven/)
  for (const id of ['dag', 'selma', 'frida', 'karin', 'marta', 'nina', 'nadia', 'rolf', 'signe'])
    assert.doesNotMatch(hears(id, p, id === 'signe' ? 'record' : undefined).line, /abolished|gardener|Four|sir\b.*sitting/i, id)
  // The journal has him stopping, and the last page of it is still to be seen.
  assert.match(who.oona.nodes.sale.entry, /did not get to the end/)
  review(p)
  assert.equal(book(p).find((t) => t.id === 'sealed').state, 'open')
  assert.match(book(p).find((t) => t.id === 'sealed').text, /^(?!.*every loudspeaker at eleven).*Lennart Fors/)
})

test('He told them to bring it to him, and six floors ring', () => {
  const p = after('bring')
  assert.deepEqual(ringing(p), ['G', '3', '6', '87', '318', '1001'])
  for (const floor of ringing(p)) assert.ok(stops.some(([code]) => code === floor), floor)
  for (const said of ['theirs', 'carry', 'nothing', undefined]) assert.deepEqual(ringing(after(said)), [], said)
  assert.deepEqual(ringing({ ...p, minutes: bell }), [])
  for (const [id, floor] of Object.entries({ nora: '3', sylvia: '87', nadia: '318', klara: '1001' })) {
    hears(id, p, 'hub')
    assert.ok(!ringing(p).includes(floor), id + ' has stopped ringing')
  }
  // Two on the ground floor, and two on six.
  for (const [floor, one, other] of [
    ['G', 'magnus', 'dag'],
    ['6', 'rolf', 'nina'],
  ]) {
    hears(one, p)
    assert.ok(ringing(p).includes(floor), one)
    hears(other, p)
    assert.ok(!ringing(p).includes(floor), other)
  }
  assert.match(count({ eleven: 'correction' }), /one porter/)
  // Nobody rings about a thing he has settled, or from a room that has closed.
  const late = after('bring', { facts: { car: 'kept', sunrise: 'struck' } })
  assert.deepEqual(ringing(late), ['G', '3', '6', '318'])
  assert.match(count(late.facts), /^G\. 3\. 6\. 318\. Four floors, and one of you\.$/)
  late.people.nina = { ...been('hello', 'hub'), heard: 'settlement' }
  assert.ok(ringing({ ...late, minutes: 72 }).includes('6'))
  assert.ok(!ringing({ ...late, minutes: 73 }).includes('6'), 'the chairs are up on the tables')
})

// Who, where they are asked, the fact, the two ways he can settle it, and the
// question that hands it back.
const matters = [
  ['magnus', 'desk', 'tomorrow', 'tomorrow', { dictated: 'door', noslip: 'none' }, ['weather', 'weather']],
  ['dag', 'watch', 'fridays', 'fridays', { stopped: 'stopped', addressed: 'addressed' }, ['dayoff', 'off']],
  ['rolf', 'hub', 'breakfast', 'breakfast', { one: 'one', cleared: 'cleared' }, ['nine', 'nine']],
  ['nina', 'hub', 'sky', 'sky', { skyout: 'out', skyin: 'in' }, ['arguing', 'argued']],
  ['nadia', 'hub', 'engaged', 'reception', { appointed: 'engaged', staying: 'guest' }, ['shoes', 'hers']],
]
test('Each of them has something they want decided, and knew what it was already', () => {
  for (const [id, hub, node, fact, rulings, [back, theirs]] of matters) {
    const meet = (p) => {
      p.people[id] = { ...been('hello', hub), heard: 'settlement' }
      return conversation(who[id], p)
    }
    for (const said of ['theirs', 'carry', 'nothing', undefined]) assert.ok(!offers(meet(after(said)), node), id + ' ' + said)
    assert.ok(!offers(meet(withPages()), node), id + ' before eleven')
    for (const [to, value] of Object.entries(rulings)) {
      const p = after('bring')
      const chat = meet(p)
      go(chat, node, to)
      assert.equal(p.facts[fact], value)
      assert.deepEqual(p.leanings, { key: 1 }, id + ' ' + to)
      assert.equal(p.morale, 3)
      assert.ok(who[id].nodes[to].entry)
      go(chat, hub)
      assert.ok(!offers(chat, node), id + ' does not ask twice')
    }
    const p = after('bring')
    const chat = meet(p)
    const asked = go(chat, node)
    assert.ok(asked.choices.some((c) => c.stall), id + ' can be put off')
    go(chat, back)
    assert.equal(p.facts[fact], theirs)
    assert.equal(p.leanings, undefined, id + ' settles it alone')
    assert.equal(p.morale, id === 'nina' ? 3 : 4)
    // And it is still there tomorrow if he puts it off.
    const q = after('bring')
    const again = meet(q)
    const page = go(again, node)
    again.choose(page.choices.findIndex((c) => c.stall))
    assert.ok(offers(again, node))
  }
})

test('The one telephone call Magnus will not be getting', () => {
  const ask = (facts) => {
    const p = after('bring', { facts, people: { magnus: { ...been('hello', 'desk'), heard: 'settlement' } } })
    return go(conversation(who.magnus, p), 'tomorrow').line
  }
  assert.match(ask({}), /Two sentences, for a quarter to eleven/)
  assert.match(ask({ notices: 'struck' }), /Nobody will be ringing down with it now/)
})

test('What people say depends on what he told them, and on what they know', () => {
  const says = (id, said, extra, key) => {
    const p = after(said, extra)
    return text(hears(id, p, key))
  }
  assert.match(says('magnus', 'bring'), /“Yes, sir\?” says Magnus Falk\. Then he leaves a gap/)
  assert.match(says('magnus', 'theirs'), /about the weather/)
  assert.match(says('magnus', 'carry'), /before you had finished/)
  assert.match(says('magnus', 'nothing'), /small square/)
  assert.match(says('dag', 'theirs'), /Friday off/)
  // He does not say what is on the wall.
  assert.doesNotMatch(says('dag', 'bring'), /wall|photograph/)
  // She has an answer to what he told them, whatever he has signed.
  for (const strikeReport of [undefined, 'unchanged', 'evidence', 'partial']) {
    const p = withPages({ facts: { strikeReport } })
    go(conversation(who.oona, p), ...upTo.slice(0, 5))
    assert.equal(!!p.facts.both, /evid|part/.test(strikeReport), strikeReport)
    for (const [said, line] of [
      ['bring', /I’m not calling you sir/],
      ['theirs', /worse from a bridge/],
    ]) {
      const heard = says('signe', said, { facts: { strikeReport, both: p.facts.both } }, 'record')
      assert.match(heard, line, strikeReport)
      assert.equal(/that’s the one you read them/.test(heard), !!p.facts.both, strikeReport)
    }
  }
  // If he signed it afterwards, with her holding the pen, it was not in his pocket.
  assert.doesNotMatch(says('signe', 'carry', { facts: { strikeReport: 'evidence' } }, 'record'), /in your pocket|your pocket/)
  // One person counts along, and it is not her. Magnus was taking it down.
  assert.doesNotMatch(says('signe', 'carry', { facts: { fourth: 'left' } }, 'record'), /three|five|dropped/)
  assert.match(says('magnus', 'nothing', { facts: { fourth: 'left' } }), /I’ve got down to eleven, Mr Vale, and then a gap/)
  assert.match(says('nora', 'carry', { facts: { fourth: 'left' } }), /three to five/)
  assert.match(says('ivar', 'carry'), /‘The same\.’ It isn’t/)
  assert.match(says('benjamin', 'carry'), /In case it spilled/)
  // The owners have not retired. They have only sold.
  assert.match(says('alva', 'carry'), /Then they <i>have<\/i> retired.*It did not say retired/)
  assert.doesNotMatch(says('alva', 'carry', { facts: { dancing: 'struck' } }), /retired/)
  // Sylvia has been asking him every night, unless she has had her answer.
  assert.match(says('sylvia', 'bring'), /So it was you I was asking/)
  assert.match(says('sylvia', 'bring', { facts: { car: 'running' } }), /I don’t run on loudspeakers/)
  // Klara only knows whose notice it is if she has told him what it says.
  assert.match(says('klara', 'bring', { people: { klara: been('hello', 'before', 'hub') } }), /That’s <i>you<\/i>/)
  assert.match(says('klara', 'bring'), /What colour does it go.*there was somebody to ask/)
  assert.doesNotMatch(says('klara', 'carry'), /further notice/i)
  assert.doesNotMatch(says('klara', 'bring', { facts: { sunrise: 'struck' }, people: { klara: been('hello', 'before', 'hub') } }), /That’s <i>you/)
  // Malte has a copy of it in his briefcase, whoever he has shown it to.
  assert.match(says('malte', 'carry'), /I’ve got that <i>here<\/i>/)
  assert.match(says('malte', 'carry', { people: { malte: been('hello', 'carbon', 'hub') } }), /I suppose it has been delivered/)
  assert.match(says('nina', 'carry'), /“There were us two\.”$/)
  assert.match(says('nina', 'carry', { people: { nina: been('hello', 'told', 'hub') } }), /“Three,” says Gustav/)
  assert.match(says('tom', 'carry'), /It has not finished/)
  assert.doesNotMatch(says('tom', 'carry', { facts: { minute: 'caught' } }), /It has not finished/)
})

test('What was settled before is not settled twice', () => {
  // Rolf has one table on twelve, and it is laid or it is not.
  const rolf = (extra, ...visited) => {
    const p = after('bring', { ...extra, people: { rolf: { ...been('hello', 'hub', ...visited), heard: 'settlement' } } })
    return conversation(who.rolf, p)
  }
  assert.match(go(rolf({ facts: { view: 'struck' } }), 'harbour').line, /^“Then I’ll clear twelve in the morning/)
  assert.match(go(rolf({ facts: { view: 'struck', breakfast: 'one' } }, 'breakfast', 'one'), 'harbour').line, /^He stands at the glass/)
  assert.match(go(rolf({ facts: { view: 'struck' } }, 'harbour'), 'breakfast').line, /I said that I would clear it.*Would you be wanting it first\?”$/)
  assert.match(go(rolf(), 'breakfast').line, /laid for the owners since.*in the morning\?”$/)
  assert.match(go(rolf({ facts: { breakfast: 'one' } }, 'breakfast', 'one'), 'tables').line, /Every table in the building.*does not say for whom/)
  // Lennart has read it, and been told who bought it.
  const lennart = (...visited) => text(hears('lennart', after('carry', { people: { lennart: been('hello', ...visited, 'lane') } })))
  assert.match(lennart(), /I heard that part\. Who to\?/)
  assert.match(lennart('lane', 'sheets'), /three times.*never says who to/)
  assert.match(lennart('lane', 'sheets', 'unowned'), /To nobody\. You left that out/)
  // Signe does not ask what was in a parcel she has heard read out.
  const leaf = (p) => {
    turn(p, stateOf(p))
    return p.leaf.line
  }
  const signed = { parcel: 'returned' }
  assert.match(leaf(after('carry', { facts: signed })), /So that was the parcel/)
  assert.match(leaf(night({ facts: signed })), /What was in it\?/)
})

test('The committee is shown what it lost by', () => {
  const lane = (extra) => after('carry', { ...extra, people: { lennart: { ...been('hello', 'lane'), heard: 'settlement' }, ...extra?.people } })
  // He need not have read it out. This is the other way to get to the bottom of it.
  const p = withPages({ people: { lennart: been('hello', 'lane') } })
  const chat = conversation(who.lennart, p)
  const read = go(chat, 'sheets')
  assert.match(text(read), /a pin in each corner.*The door to remain shut.*they had a lad in.*did away with it.*in your own time/s)
  assert.equal(p.knows.doorkeeper, true)
  assert.match(go(chat, 'posted').line, /I’ve still got the drawing pins/)
  assert.equal(p.morale, 4)
  go(chat, 'lane')
  assert.ok(!offers(chat, 'sheets') && !offers(chat, 'unowned'))
  review(p)
  assert.equal(book(p).find((t) => t.id === 'sealed').state, 'done')
  // The buyer went under. It is worse if he has just won.
  assert.match(go(conversation(who.lennart, lane({ knows: { carbon: true } })), 'unowned').line, /Then who have I been on strike against\?/)
  assert.match(go(conversation(who.lennart, lane({ knows: { carbon: true }, facts: { lanes: 'won' } })), 'unowned').line, /Then who did we beat\?/)
  // Once Oona has heard it, neither of them needs telling twice.
  const heard = lane({ people: { oona: been('hello', 'eleventh', 'hub') } })
  const again = go(conversation(who.lennart, heard), 'sheets')
  assert.match(again.line, /I’ve heard it.*I’ll see it as well/)
  assert.doesNotMatch(text(again), /in your own time/)
  // And the other way about.
  const q = withPages({ people: { lennart: been('hello', 'lane', 'sheets') }, knows: { doorkeeper: true } })
  const last = go(conversation(who.oona, q), ...upTo, 'four', 'rest', 'eleventh')
  assert.match(text(last), /It is worse out loud/)
  assert.doesNotMatch(text(last), /you stopped at four/)
})

const minding = (extra) => {
  const p = night({ leanings: { key: 4 }, minutes: 20, ...extra })
  p.offered = ['safe-hands']
  assert.ok(carry(p, 'safe-hands'))
  return p
}
test('Four lines in his own hand, and they start to call him sir', () => {
  assert.ok(!thoughts['safe-hands'].when(night({ leanings: { key: 3 } })))
  const fresh = night({ leanings: { key: 4 } })
  mull(fresh)
  assert.ok(fresh.offered.includes('safe-hands'))
  // It is the same word every time, and there is less in it.
  const p = minding()
  p.stirred = []
  const said = ['karin/hub', 'dag/watch', 'magnus/desk', 'olaf/cellar'].map((spot) => speak(p, spot).lines[0][1])
  assert.match(said[0], /a thing she had read/)
  assert.match(said[1], /puts the time/)
  assert.match(said[2], /uses for the telephone/)
  assert.match(said[3], /raps a barrel\. It is an empty one/)
  assert.deepEqual(speak(p, 'karin/hub').lines, [], 'once each')
  // Carried or worn in, they go on saying it. Signe notices two different things.
  assert.match(speak(p, 'signe/filed').lines[0][1], /I looked round to see who had come in/)
  assert.deepEqual(speak(p, 'signe/filed').lines, [])
  p.minutes += thoughts['safe-hands'].minutes
  mull(p)
  assert.ok(worn(p, 'safe-hands'))
  p.stirred = []
  assert.match(speak(p, 'signe/filed').lines[0][1], /They only ask/)
  assert.match(speak(p, 'oona/hub').lines[0][1], /what the needle does/)
})

test('It says what it will cost him while he can still put it down, and argues about what happened', () => {
  const [page] = onHisMind(minding()).held
  assert.match(page.note, /count against you at the side door\. You can still put it down/)
  const argument = (extra) => {
    const p = minding(extra)
    p.minutes += thoughts['safe-hands'].minutes / 2
    mull(p, true)
    return onHisMind(p)
      .held[0].voices.map(([, line]) => line)
      .join(' ')
  }
  assert.match(argument(), /You had the pencil out/)
  assert.match(argument({ facts: { sky: 'out' } }), /They all had it on them/)
  // Karin is not calling anybody next if she has shut the drawer.
  const karin = (facts) => {
    const p = minding({ facts })
    p.stirred = []
    for (const spot of ['dag/watch', 'magnus/desk', 'olaf/cellar', 'bengt/hub']) speak(p, spot)
    return speak(p, 'karin/hub').lines[0][1]
  }
  assert.match(karin(), /“Next,”/)
  assert.match(karin({ karin: 'out' }), /not unfolded her arms/)
})

test('It costs him one at the side door, and the bottom line gives it back', () => {
  const { mods } = thing.sidedoor.nodes.door.choices.find((c) => c.check?.id === 'bolt').check
  const counts = (p, words) =>
    mods.filter(([, label, when]) => words.test(typeof label === 'function' ? label(stateOf(p)) : label) && when(stateOf(p))).map(([n]) => n)
  const p = minding()
  assert.deepEqual(counts(p, /somebody to send/), [])
  p.minutes += thoughts['safe-hands'].minutes
  mull(p)
  assert.deepEqual(counts(p, /somebody to send/), [-1])
  assert.deepEqual(counts(p, /no doorkeeper/), [])
  p.knows.doorkeeper = true
  assert.deepEqual(counts(p, /no doorkeeper/), [1])
})

test('A man who hands it back does not keep the thought, even once it has worn in', () => {
  const never = night({ leanings: { key: 4 }, facts: { eleven: 'settlement', said: 'theirs' } })
  mull(never)
  assert.ok(!never.offered.includes('safe-hands'))
  const p = minding()
  p.minutes += thoughts['safe-hands'].minutes
  mull(p)
  assert.ok(worn(p, 'safe-hands'))
  p.stirred = []
  Object.assign(p.facts, { eleven: 'settlement', said: 'theirs' })
  mull(p)
  assert.deepEqual(held(p), [])
  assert.match(speak(p, 'magnus/desk').lines[1][1], /There is only you and me/)
})

test('The page about it knows whether he has seen the front of the chair', () => {
  const note = (knows) => {
    const p = minding({ knows })
    p.minutes += thoughts['safe-hands'].minutes
    mull(p)
    const [page] = onHisMind(p).held
    return page.note + ' ' + page.voices.map(([, line]) => line).join(' ')
  }
  assert.match(note({}), /never been round to the front of it.*both seen the back of it/)
  assert.match(note({ chair: true }), /not seen it in writing/)
  assert.match(note({ chair: true, post: true }), /you can sit down.*We have seen what sits in it/)
})

test('The other thing that can be done with a chair', () => {
  const up = (extra) => night({ minutes: bell, leanings: { key: 4 }, knows: { chair: true, post: true }, ...extra })
  const sits = (p) => offers(conversation(thing.report, p), 'sit')
  assert.ok(sits(up()))
  for (const [why, extra] of Object.entries({
    'he has only seen the back of it': { knows: { post: true } },
    'nobody has told him it is his': { knows: { chair: true } },
    'three is not a habit': { leanings: { key: 3 } },
    'the red pencil leads': { leanings: { key: 4, pencil: 5 } },
    'he gave it back at eleven': { facts: { eleven: 'settlement', said: 'theirs' } },
  }))
    assert.ok(!sits(up(extra)), why)
  const p = up()
  const chat = conversation(thing.report, p)
  const sat = go(chat, 'sit')
  assert.match(text(sat), /It faces the other way.*Good evening, sir/)
  // Opening the book has never ended anything, so this does not say that it opens the book.
  assert.deepEqual(
    sat.choices.map((c) => c.text),
    ['Stay here, and put the book right.', 'Get up.'],
  )
  // He can still get up.
  assert.equal(go(chat, 'hall').key, 'hall')
  assert.equal(p.facts.night, undefined)
  const wrote = go(chat, 'sit', 'rewrite')
  assert.equal(p.facts.night, 'night-manager')
  assert.match(text(wrote), /at once, to anybody who knocks.*Somebody ought to go down and see to it\.$/)
  assert.deepEqual(
    wrote.choices.map((c) => [c.text, c.leave]),
    [['Ring for the porter.', true]],
  )
})

test('What the book and the journal say about it afterwards', () => {
  const ten = lines.find(([stop]) => stop === '10')[1]
  assert.match(ten(after('carry')), /to the bottom\. I was line two\./)
  assert.match(ten(after('carry', { facts: { fourth: 'kept' } })), /He amended one line of it as he went/)
  assert.match(ten(after('carry', { facts: { fourth: 'left' } })), /There were eleven posts, and he read ten/)
  assert.match(ten(after(undefined)), /part of the settlement/)
  assert.match(ten(after('bring')), /line two\. He told you all to bring it to him\. He is on a boat\./)
  assert.match(ten(after('theirs', { facts: { fourth: 'left' } })), /he read ten\. He said that you seemed to know/)
  assert.match(ten(after('nothing')), /I was line two\.$/)
  // And if he is out before anybody can be told that the door is open.
  const early = (p) => conversation({ ...thing.sidedoor, start: 'early' }, p).current().line
  assert.match(early(after('carry')), /who was left in charge of it, and nobody has been told that he has gone out/)
  for (const p of [after(undefined), night()]) assert.match(early(p), /nothing in the building has changed/)
  const task = (p, id) => {
    review(p)
    return book(p).find((t) => t.id === id)
  }
  const p = withPages({ minutes: quarter })
  assert.equal(task(p, 'sealed').state, 'open')
  assert.match(task(p, 'sealed').text, /every loudspeaker at eleven/)
  assert.equal(task(after('nothing'), 'sealed').state, 'done')
  const over = withPages({ minutes: bell })
  review(over)
  over.facts.night = 'all-correct'
  assert.equal(task(over, 'sealed').state, 'lost')
  // Eleven has been used for something else, and says what.
  const q = withPages({ facts: { strikeReport: 'evidence' }, knows: { loudspeaker: true } })
  assert.equal(task(q, 'eleven').state, 'open')
  Object.assign(q, aired, { facts: { ...q.facts, eleven: 'settlement', said: 'carry', fourth: 'read' } })
  assert.equal(task(q, 'eleven').state, 'lost')
  assert.match(task(q, 'eleven').text, /The report did not go out/)
  assert.match(task(after('carry'), 'archivist').text, /told, on a loudspeaker/)
  assert.match(task(after('carry', { facts: { fourth: 'left' } }), 'archivist').text, /left her out of it/)
})
