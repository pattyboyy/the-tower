import test from 'node:test'
import assert from 'node:assert/strict'
import { give, outfit } from '../src/items.js'
import { book, headline, review, tasks } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 0, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const names = (news) => news.map(headline)

test('Every task has its own name and can be asked about any night', () => {
  assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length)
  assert.equal(new Set(tasks.map((t) => t.title)).size, tasks.length)
  const empty = night()
  const full = night({
    read: ['table', 'tv', 'window', 'piano', 'cage', 'eastdoor', 'pegs', 'hirebook'],
    facts: { nightKeys: 'signe', strikeReport: 'evidence', night: 'side-door', pear: 'relief', archivist: 'retained', bell: 'silenced', deliveries: 'kept', steam: 'struck', notices: 'live', occupancy: 'asked', view: 'tables', hire: 'liv', sunrise: 'struck', dancing: 'cadence', car: 'running', books: 'closed', minute: 'caught', pledge: 'returned', lanes: 'won', boy: 'round', karin: 'out', parcel: 'returned', loft: 'quiet', mittens: 'his', figure: 'finished', wool: 'signe', reader: 'elias', eleven: 'correction', fed: 'signe', bengt: 'gone', frida: 'down', table: 'sat', knock: 'honest', named: true },
    people: Object.fromEntries(
      ['signe', 'selma', 'mira', 'vera', 'olaf', 'bengt', 'sidedoor', 'nora', 'dag', 'marit', 'gauge', 'oona', 'rolf', 'petra', 'edith', 'otto', 'liv', 'klara', 'asta', 'frank', 'marta', 'sylvia', 'ines', 'tom', 'lilja', 'lennart', 'ivar', 'karin', 'frida', 'benjamin', 'leon'].map((id) => [
        id,
        { visited: ['statement', 'jug', 'cider', 'empty', 'heard', 'won', 'pocket', 'wound', 'floated', 'gala', 'cut', 'here', 'years', 'laced', 'who', 'mittens', 'name', 'ticket', 'pairs', 'too', 'rest', 'before', 'pose', 'released', 'down', 'outside', 'picket', 'table', 'terms', 'signe', 'guard', 'long', 'time', 'pledge', 'returned', 'watch', 'opened', 'delivered', 'towork', 'home', 'made', 'tape', 'sheets'], rolls: {}, flags: { boardsOff: true, saucer: true } },
      ]),
    ),
  })
  for (const key of 'signeCider boards glass slip wall stair chair forTheDoor orchard strikeOpen heOpen corner unionHeard strikeWon papers trunk post selmaAnswered ida arvidAlive winder box steam reel notices occupancy peg register ending sunrise mussel fifth asta negative hook scarf markStruck greenLamp drawn lilja tray toast toastFor toastTold pacing ownWalk knocked loudspeaker hut rang'.split(' '))
    full.knows[key] = true
  give(full, 'skates')
  full.aboard = ['tunnel', 'pool', 'postal', 'skates', 'hotel', 'horizon', 'orchard'].map((room) => 'first/' + room)
  assert.deepEqual(review(empty), [], 'a man who has looked at nothing has been asked for nothing')
  assert.deepEqual(book(empty), [])
  review(full)
  const pages = book(full)
  assert.equal(pages.length, tasks.length)
  for (const page of pages) {
    assert.equal(page.state, 'done', page.id)
    assert.ok(page.text.length > 40 && page.steps.every(([, met]) => met), page.id)
  }
})

test('A task is given once, done once, and counts if it was done before anybody asked', () => {
  const p = night({ read: ['table'] })
  assert.deepEqual(names(review(p)), ['New task: Three notes'])
  assert.deepEqual(review(p), [], 'nothing is said twice')
  assert.deepEqual(book(p)[0].steps, [
    ['Find the three notes she left', false],
    ['Play them on the piano', false],
  ])
  p.read.push('tv', 'window')
  assert.deepEqual(review(p), [], 'a step is not news')
  assert.equal(book(p)[0].steps[0][1], true)
  p.read.push('piano')
  give(p, 'tickets')
  assert.deepEqual(names(review(p)), ['Task complete: Three notes', 'New task: The last ferry'])
  // He walks round the chair without ever having read the slip.
  p.knows.chair = true
  assert.deepEqual(names(review(p)), ['Task complete: The chair on twelve'])
  p.knows.slip = true
  assert.deepEqual(review(p), [], 'and reading the slip afterwards does not open it again')
  assert.equal(book(p).find((t) => t.id === 'twelve').state, 'done')
})

test('The letter lead is four tasks, and a tabled motion says so', () => {
  const p = night()
  give(p, 'union-letter')
  assert.deepEqual(names(review(p)), ['New task: The union’s post'])
  p.knows.unionHeard = true
  assert.deepEqual(names(review(p)), [
    'Task complete: The union’s post',
    'New task: A motion on lane four',
    'New task: Tell her it was minuted',
  ])
  const motion = () => book(p).find((t) => t.id === 'motion')
  assert.match(motion().text, /wants two to carry it/)
  p.knows.motionTabled = true
  assert.match(motion().text, /tabled it until you have been through/)
  p.knows.strikeWon = true
  assert.deepEqual(names(review(p)), ['Task complete: A motion on lane four', 'New task: The strike barrel'])
  p.people.olaf = { visited: ['hello', 'cellar', 'won'], rolls: {}, flags: {} }
  p.people.signe = { visited: ['heard'], rolls: {}, flags: {} }
  assert.deepEqual(names(review(p)), ['Task complete: Tell her it was minuted', 'Task complete: The strike barrel'])
})

test('A night that ends indoors closes the ferry and the door, and they stay closed', () => {
  const p = night({ read: ['piano'] })
  p.knows.boards = true
  review(p)
  p.facts.night = 'all-correct'
  assert.deepEqual(names(review(p)), ['Task over: The last ferry', 'Task over: Side door to remain shut'])
  p.facts.night = 'side-door'
  assert.deepEqual(review(p), [])
  assert.equal(book(p).find((t) => t.id === 'ferry').state, 'lost')
})

test('Being told whose coat it is does not open the cage for him', () => {
  const p = night()
  p.knows.collar = true
  assert.deepEqual(review(p), [])
  give(p, 'orchard-boots')
  assert.deepEqual(names(review(p)), ['New task: Cage 4B'])
  p.read.push('cage')
  assert.deepEqual(names(review(p)), ['Task complete: Cage 4B'])
})
