import test from 'node:test'
import assert from 'node:assert/strict'
import { give, outfit, wear } from '../src/items.js'
import { bell, dark, lampsDown, lift, links, quarter, shut } from '../src/locks.js'
import { locations, stops } from '../src/locations.js'
import { crossings } from '../src/crossings.js'
import { reach } from './reach.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 24, read: [], rolls: {}, facts: {}, people: {}, ...extra })
const lit = (p) => stops.map(([floor]) => floor).filter((floor) => !dark(p, floor))
const door = (from, to) => {
  const found = locations[from].doors.find((d) => d.to === to)
  assert.ok(found, from + ' has no door to ' + to)
  return found
}
const everything = Object.keys(locations)

test('Every lift button has a rule, and every refusal is a sentence', () => {
  assert.deepEqual(Object.keys(lift).sort(), stops.map(([floor]) => floor).sort())
  const p = night({ minutes: 0 })
  for (const [floor] of stops) {
    const why = dark(p, floor)
    if (why) assert.match(why, /^[A-Z“].{30,}[.”]$/, floor)
  }
})

test('The lift lights by the hour, by what he carries and by what he knows', () => {
  const p = night()
  assert.deepEqual(lit(p), ['4', 'G', 'B1'], 'his own floor, his desk, and the boilers while the ring is his')
  assert.deepEqual(lit(night({ facts: { nightKeys: 'signe', strikeReport: 'partial' } })), ['4', 'G'])
  p.minutes = quarter
  assert.deepEqual(lit(p), ['10', '8', '6', '4', '3', '2', 'G', 'B1'])
  give(p, 'saucer')
  assert.ok(lit(p).includes('B7'), 'a saucer to take back down')
  p.hands = []
  assert.ok(!lit(p).includes('B7'))
  p.knows.orchard = true
  assert.ok(lit(p).includes('B7'), 'once he has been, he knows the button')
  give(p, ['tickets', 'time-card', 'lease', 'skate-ticket'])
  assert.deepEqual(lit(p), ['1440', '1001', '87', '54', '10', '8', '6', '4', '3', '2', 'G', 'B1', 'B7'])
  give(p, 'dinner-jacket')
  assert.ok(dark(p, '318'), 'owning the jacket is not wearing it')
  wear(p, 'dinner-jacket')
  assert.equal(dark(p, '318'), null)
  assert.match(dark(p, '12'), /23:39/)
  // The boiler floor is on the ring, and the ring may have changed hands.
  p.facts.nightKeys = 'signe'
  p.facts.strikeReport = 'unchanged'
  assert.match(dark(p, 'B1'), /Signe has the ring/)
  p.facts.strikeReport = 'evidence'
  assert.equal(dark(p, 'B1'), null)
})

test('At twenty to midnight two buttons are lit, and afterwards all of them', () => {
  const p = night({ minutes: bell })
  give(p, ['tickets', 'lease'])
  assert.deepEqual(lit(p), ['12', 'G'])
  p.facts.night = 'all-correct'
  assert.equal(lit(p).length, stops.length)
  assert.equal(lit(night({ minutes: 0, open: true })).length, stops.length)
  const manager = night({ minutes: 0 })
  manager.knows.post = true
  assert.equal(lit(manager).length, stops.length)
})

test('Doors answer for themselves: a key, a habit, a chain and a closing time', () => {
  const p = night({ minutes: quarter })
  assert.match(shut(p, door('hall', 'collector'), 'hall'), /pigeonhole/)
  give(p, 'collector-key')
  assert.equal(shut(p, door('hall', 'collector'), 'hall'), null)
  assert.match(shut(p, door('executive', 'penthouse'), 'executive'), /One reports/)
  p.knows.wall = true
  assert.equal(shut(p, door('executive', 'penthouse'), 'executive'), null)
  assert.match(shut(p, door('passage', 'chapel'), 'passage'), /Chained/)
  assert.equal(shut(p, door('chapel', 'passage'), 'chapel'), null, 'from inside, the chain lifts off its hook')
  give(p, 'committee-key')
  assert.equal(shut(p, door('passage', 'chapel'), 'passage'), null)
  assert.equal(shut(p, door('promenade', 'restaurant'), 'promenade'), null)
  assert.equal(shut(p, door('skates', 'cocoa'), 'skates'), null)
  p.minutes = lampsDown
  assert.match(shut(p, door('promenade', 'restaurant'), 'promenade'), /half past eleven/)
  assert.match(shut(p, door('skates', 'cocoa'), 'skates'), /half past eleven/)
  // Karin's counter passes anybody with something in his hands, and lets anybody out.
  assert.match(shut(p, door('postal', 'sorting'), 'postal'), /Your hands are empty/)
  assert.equal(shut(p, door('sorting', 'postal'), 'sorting'), null)
  give(p, 'saucer')
  assert.equal(shut(p, door('postal', 'sorting'), 'postal'), null)
  assert.match(shut(p, door('radio', 'studio'), 'radio'), /ON AIR/)
  give(p, 'slip')
  assert.equal(shut(p, door('radio', 'studio'), 'radio'), null)
  // Fire doors are on the ring, from the outside only.
  const signe = night({ facts: { nightKeys: 'signe', strikeReport: 'unchanged' } })
  assert.match(shut(signe, door('gallery', 'stairs'), 'gallery'), /Signe has the ring/)
  assert.equal(shut(signe, door('stairs', 'gallery'), 'stairs'), null)
  assert.equal(shut(signe, door('greenhouse', 'stairs'), 'greenhouse'), null)
  assert.equal(shut(night(), door('gallery', 'stairs'), 'gallery'), null)
  // An ordinary door is never shut.
  assert.equal(shut(p, door('lobby', 'gallery'), 'lobby'), null)
  assert.equal(shut(night({ open: true }), door('hall', 'collector'), 'hall'), null)
})

test('The stair behind the locker opens from Dag’s side only when he has shown it', () => {
  const p = night()
  const up = door('security', 'executive'),
    down = door('executive', 'security')
  assert.equal(up.link.id, 'guard')
  assert.match(shut(p, up, 'security'), /Dag Nordin/)
  assert.equal(shut(p, down, 'executive'), null, 'it is never locked from above')
  p.knows.stair = true
  assert.equal(shut(p, up, 'security'), null)
  const bees = everything.flatMap((room) => locations[room].doors.map((d) => [room, d])).find(([, d]) => d.link?.id === 'bees')
  assert.match(shut(p, bees[1], bees[0]), /veil/)
  give(p, 'veil')
  wear(p, 'veil')
  assert.equal(shut(p, bees[1], bees[0]), null)
  // Vera lends the booth key to anyone who sits through the reel.
  assert.match(shut(p, door('cinema', 'lighting'), 'cinema'), /sits through the reel/)
  assert.equal(shut(p, door('lighting', 'cinema'), 'lighting'), null)
  p.knows.boothKey = true
  assert.equal(shut(p, door('cinema', 'lighting'), 'cinema'), null)
})

test('The night opens in order: home and the lobby first, then one floor for each thing found', () => {
  // Signe has the keys, as she usually does by the time he leaves the hallway.
  const p = night({ facts: { nightKeys: 'signe', strikeReport: 'partial' } })
  const known = () => reach(p, 'apartment', false)
  const opens = (act, ...rooms) => {
    for (const room of rooms) assert.ok(!known().has(room), room + ' is open too early')
    act()
    for (const room of rooms) assert.ok(known().has(room), room + ' should have opened')
  }
  // Home, the lobby, and one corridor out of it that ends at a pool. The
  // turnstile to the rink and the gate to the bathhouse are both shut.
  assert.deepEqual(
    [...known()].sort(),
    [
      ...['apartment', 'hall', 'library', 'passage', 'utility', 'laundry'],
      ...['lobby', 'gallery', 'security', 'neon', 'jazz', 'cinema'],
      ...['bowling', 'locker', 'pool'],
    ].sort(),
  )
  opens(() => give(p, 'saucer'), 'harvest', 'pears', 'barrels', 'cider')
  // Dag shows him the stair, which marks it in the porter's routes.
  opens(() => {
    p.knows.stair = true
    p.routes = ['guard']
  }, 'executive')
  opens(() => (p.knows.wall = true), 'penthouse')
  opens(() => give(p, 'collector-key'), 'collector')
  opens(() => give(p, 'tickets'), 'rotunda', 'luggage', 'platform', 'winding', 'gondola')
  // A quarter to eleven: the ordinary building, and the stairs between its floors.
  opens(
    () => (p.minutes = quarter),
    ...['landing', 'daycare', 'promenade', 'bathhouse', 'beach', 'restaurant'],
    ...['postal', 'archive', 'sorting', 'radio', 'foley', 'transmitter'],
  )
  opens(() => give(p, 'slip'), 'studio')
  opens(() => (p.knows.boothKey = true), 'lighting', 'horizon')
  opens(() => Object.assign(p.knows, { blotter: true }), 'tunnel', 'storage', 'stairs', 'greenhouse')
  opens(() => give(p, 'lease'), 'claims', 'minute')
  opens(() => give(p, 'dinner-jacket') && wear(p, 'dinner-jacket'), 'reception', 'ballroom', 'suite')
  opens(() => give(p, 'committee-key'), 'chapel')
  opens(() => give(p, 'skate-ticket'), 'rink', 'blade', 'skates', 'organ', 'cocoa')
  assert.deepEqual(everything.filter((room) => !known().has(room)), [], 'and that is the tower')
})

test('A passage found is not a passage open: none of them is a way round a lock', () => {
  // Whatever he holds and whatever the hour, a man who has found all twenty
  // gets nowhere that the doors and the lift would not take him. The three
  // that have a keeper of their own (Dag's stair, Vera's booth and the bees)
  // are left out here and tested by name.
  const tokens = [
    (p) => give(p, 'saucer'),
    (p) => give(p, 'tickets'),
    (p) => give(p, 'time-card'),
    (p) => give(p, 'lease'),
    (p) => give(p, 'skate-ticket'),
    (p) => give(p, 'collector-key'),
    (p) => give(p, 'slip'),
    (p) => give(p, 'dinner-jacket') && wear(p, 'dinner-jacket'),
    (p) => (p.knows.wall = true),
    (p) => (p.knows.orchard = true),
    (p) => (p.facts.strikeReport = 'evidence'),
    (p) => (p.knows.post = true),
    (p) => give(p, 'committee-key'),
  ]
  const hands = [[], ...tokens.map((t) => [t]), ...tokens.flatMap((a, i) => tokens.slice(i + 1).map((b) => [a, b])), tokens]
  let states = 0
  for (const minutes of [0, quarter, lampsDown, bell])
    for (const facts of [{}, { nightKeys: 'signe', strikeReport: 'unchanged' }])
      for (const hand of hands) {
        const p = night({ minutes, facts: { ...facts } })
        for (const take of hand) take(p)
        const front = reach(p, 'apartment', 'none')
        const extra = [...reach(p)].filter((room) => !front.has(room))
        assert.deepEqual(extra, [], 'minute ' + minutes + ', ' + JSON.stringify([p.kept, p.hands, p.knows, p.facts]))
        states++
      }
  assert.ok(states > 700)
})

test('Every passage names whose it is, and opens to what that person asks for', () => {
  const side = (id, from) => {
    const d = locations[from].doors.find((d) => d.link?.id === id)
    assert.ok(d, id + ' has no end in ' + from)
    return d
  }
  assert.deepEqual(crossings.map((c) => c.id).filter((id) => !links[id]), [])
  const trusted = (p) => (p.facts.strikeReport = 'evidence')
  const keys = {
    'pipes/utility': trusted,
    'sheets/laundry': (p) => give(p, 'dinner-jacket') && wear(p, 'dinner-jacket'),
    'mirror/suite': (p) => Object.assign(p.knows, { stair: true, wall: true }),
    'mirror/penthouse': (p) => give(p, 'dinner-jacket') && wear(p, 'dinner-jacket'),
    'guard/security': (p) => (p.knows.stair = true),
    'booth/cinema': (p) => (p.knows.boothKey = true),
    'tide/beach': (p) => give(p, 'time-card'),
    'tide/horizon': (p) => (p.minutes = quarter),
    'towels/locker': (p) => (p.minutes = quarter),
    'pins/bowling': (p) => give(p, 'skate-ticket'),
    'hymn/organ': (p) => give(p, 'committee-key'),
    'hymn/chapel': (p) => give(p, 'skate-ticket'),
    'toys/daycare': (p) => (p.minutes = quarter),
    'steam/boiler': (p) => give(p, 'saucer'),
    'steam/cider': trusted,
    'bees/beekeeper': (p) => give(p, 'veil') && wear(p, 'veil'),
    'bees/greenhouse': (p) => give(p, 'veil') && wear(p, 'veil'),
    'cable/winding': (p) => (p.minutes = quarter),
    'cable/transmitter': (p) => give(p, 'tickets'),
    'parcels/luggage': (p) => (p.minutes = quarter) && give(p, 'pear'),
    'parcels/sorting': (p) => give(p, 'tickets'),
    'weight/dispatch': (p) => give(p, 'lease'),
    'weight/pendulum': (p) => (p.minutes = quarter) && give(p, 'pear'),
    'breakfast/collector': (p) => give(p, 'lease'),
    'breakfast/minute': (p) => give(p, 'collector-key'),
    'books/library': (p) => (p.minutes = quarter),
    'drain/pool': trusted,
    'air/jazz': (p) => (p.minutes = quarter) && give(p, 'slip'),
    'car/gondola': (p) => give(p, 'dinner-jacket') && wear(p, 'dinner-jacket'),
    'car/reception': (p) => give(p, 'tickets'),
  }
  assert.deepEqual(
    Object.entries(links).flatMap(([id, sides]) => Object.keys(sides).map((from) => id + '/' + from)).sort(),
    Object.keys(keys).sort(),
  )
  for (const [name, key] of Object.entries(keys)) {
    const [id, from] = name.split('/')
    const p = night({ minutes: 0, facts: { nightKeys: 'signe', strikeReport: 'unchanged' } })
    const why = shut(p, side(id, from), from)
    assert.match(why ?? '', /^[A-Z].{40,}[.”]$/, name + ' is shut to a man with nothing, and says why')
    key(p)
    assert.equal(shut(p, side(id, from), from), null, name)
    // The way back is never shut, unless it is somebody's on that side too.
    const link = crossings.find((c) => c.id === id)
    const other = [link.a[0], link.b[0]].find((room) => room !== from)
    if (!links[id][other]) assert.equal(shut(night({ minutes: 0 }), side(id, other), other), null, id + ' from ' + other)
  }
  // Two tests on one passage are answered in order: the hour, then the hands.
  const p = night({ minutes: quarter })
  assert.match(shut(p, side('parcels', 'luggage'), 'luggage'), /Your hands are empty/)
  assert.match(shut(night({ minutes: 0 }), side('parcels', 'luggage'), 'luggage'), /quarter to eleven/)
  // At the bell the back ways go where the lift goes.
  const late = night({ minutes: bell })
  give(late, ['skate-ticket', 'tickets'])
  assert.match(shut(late, side('pins', 'bowling'), 'bowling'), /Twenty to midnight/)
  assert.equal(shut(late, side('guard', 'executive'), 'executive'), null)
  assert.equal(shut(late, side('booth', 'lighting'), 'lighting'), null)
  // A Gala is shut from outside only: a man without a jacket can always leave one.
  const out = night({ minutes: quarter })
  assert.match(shut(out, door('reception', 'ballroom'), 'reception'), /fully booked/)
  assert.match(shut(out, door('ballroom', 'suite'), 'ballroom'), /fully booked/)
  assert.equal(shut(out, door('suite', 'ballroom'), 'suite'), null)
  assert.equal(shut(out, door('ballroom', 'reception'), 'ballroom'), null)
})

test('With every token in his pockets the whole tower is open without cheating', () => {
  const p = night({ minutes: quarter })
  give(p, ['tickets', 'time-card', 'lease', 'skate-ticket', 'collector-key', 'committee-key', 'slip', 'dinner-jacket', 'veil', 'prybar'])
  wear(p, 'dinner-jacket')
  wear(p, 'veil')
  Object.assign(p.knows, { wall: true, orchard: true, boothKey: true })
  p.minutes = bell
  assert.ok(reach(p, 'apartment', false).has('penthouse'), 'the bell lights twelve')
  p.minutes = quarter
  p.knows.stair = true
  p.routes = ['guard']
  // Not one hidden passage is needed, except the one Dag shows him.
  const open = reach(p, 'apartment', false)
  assert.deepEqual(everything.filter((room) => !open.has(room)), [])
  assert.equal(reach(night({ open: true })).size, everything.length)
})

test('No lock can strand him: from any room, at any hour, the lobby can be reached', () => {
  const states = [
    night({ minutes: 0 }),
    night({ minutes: quarter }),
    night({ minutes: lampsDown }),
    night({ minutes: bell }),
    night({ minutes: quarter, facts: { nightKeys: 'signe', strikeReport: 'fabricated' } }),
    night({ minutes: lampsDown, facts: { nightKeys: 'signe', strikeReport: 'unchanged' } }),
  ]
  for (const p of states)
    for (const room of everything)
      assert.ok(reach(p, room).has('lobby'), room + ' at minute ' + p.minutes + ' cannot get back to the lobby')
  // At the bell the two places the night can end are both within reach.
  for (const room of everything) {
    const p = night({ minutes: bell })
    assert.ok(reach(p, room).has('executive'), room)
  }
})
