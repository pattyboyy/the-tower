import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { locations, stops } from '../src/locations.js'
import { tower } from '../src/tower.js'
import { mix, point } from '../src/navigation.js'

test('All 71 spaces are reachable from the apartment through the physical doors and elevator', () => {
  const seen = new Set(['apartment'])
  for (const key of seen) {
    const room = locations[key]
    for (const door of room.doors) {
      if (door.elevator) {
        assert.ok(stops.some(([, room]) => room === key))
        for (const [, to] of stops) seen.add(to)
      } else seen.add(door.to)
    }
  }
  assert.equal(seen.size, 71)
  assert.equal(seen.size, Object.keys(locations).length)
  for (const key of Object.keys(tower))
    assert.ok(existsSync(new URL('../public/' + key + '.png', import.meta.url)))
})

test('Every physical exit has a distinct, clickable silhouette', () => {
  for (const [name, room] of Object.entries(locations)) {
    for (const door of room.doors) {
      const { points, x, y, width, height } = door.area
      const label = name + ' / ' + door.label
      assert.ok(points.every(Number.isFinite) && points.length % 2 === 0, label)
      assert.ok(points.length >= 6 && points.length <= 48, label)
      assert.ok(x >= 0 && x + width <= (room.height ? 800 : 1024), label)
      assert.ok(y >= 0 && y + height <= (room.height ?? 1024), label)
      assert.ok(door.inside(x + width / 2, y + height / 2), label)
      for (let i = 0; i < points.length; i += 2) {
        const j = (i + 2) % points.length
        assert.ok(points[i] !== points[j] || points[i + 1] !== points[j + 1], label)
      }
      for (const other of room.doors) {
        if (other === door) continue
        const b = other.area
        for (let u = Math.max(x, b.x); u < Math.min(x + width, b.x + b.width); u++)
          for (let v = Math.max(y, b.y); v < Math.min(y + height, b.y + b.height); v++)
            assert.ok(!door.inside(u, v) || !other.inside(u, v), label)
      }
    }
  }
})

test('The 20 crossings connect all 71 rooms on foot and can each be used from either side', () => {
  const visited = new Set(['apartment']),
    routes = new Map()
  for (const name of visited) {
    const room = locations[name]
    assert.ok(stops.some(([floor]) => floor === room.floor))
    for (const door of room.doors) {
      if (door.elevator) continue
      visited.add(door.to)
      if (!door.link) continue
      assert.ok(room.exits.includes(door))
      assert.notEqual(locations[door.to].floor, room.floor)
      assert.equal(
        room.doors.find((d) => d.inside(...door.mark)),
        door,
        name,
      )
      const back = locations[door.to].exits.filter((d) => d.to === name && d.pair === door.link.id)
      assert.equal(back.length, 1, name)
      assert.equal(back[0].link, door.link)
      assert.ok(door.link.story && door.link.title)
      routes.set(door.link.id, door.link)
      for (const other of room.doors) {
        assert.deepEqual(room.navigation.route(other.arrival, door.spot).at(-1), door.spot, name)
        assert.deepEqual(room.navigation.route(door.arrival, other.spot).at(-1), other.spot, name)
      }
    }
  }
  assert.equal(visited.size, 71)
  assert.equal(routes.size, 20)
  assert.equal([...routes.values()].filter((r) => r.signed).length, 6)
})

function verify(n, start, end, context) {
  const path = n.route(start, end)
  assert.deepEqual(path.at(-1), end, context)
  for (const next of path) {
    for (let i = 0; i <= 24; i++)
      assert.ok(n.walkable(mix(start, next, i / 24)), context + ' ' + JSON.stringify({ start, next, i }))
    start = next
  }
}

test('Every entry and floor corner can be reached and exited without crossing walls or furniture', () => {
  for (const name of Object.keys(tower)) {
    const { doors, navigation: n } = locations[name]
    for (const door of doors) {
      for (const exit of doors) verify(n, door.arrival, exit.spot, name)
    }
    for (const f of n.floors)
      for (const p of [f.boundary, ...f.obstacles].flat()) {
        verify(n, doors[0].arrival, p, name)
        verify(n, p, doors[0].spot, name)
      }
    assert.equal(n.targetAt(0, 0), null)
  }
})

test('The original orchard, rink and clock loops retain their regular doors', () => {
  const standard = (name) => locations[name].doors.filter((d) => !d.link).map((d) => d.to)
  for (const [code, loop, branch] of [
    ['B7', ['harvest', 'pears', 'cider', 'barrels'], ['pears', 'beekeeper']],
    ['54', ['skates', 'blade', 'rink', 'organ', 'cocoa']],
    ['1440', ['claims', 'watch', 'pendulum', 'twelve'], ['twelve', 'minute']],
  ]) {
    assert.equal(stops.find(([floor]) => floor === code)?.[1], loop[0])
    for (const [i, name] of loop.entries()) {
      const expected = [loop.at(i - 1), loop[(i + 1) % loop.length]]
      if (branch?.[0] === name) expected.push(branch[1])
      if (i === 0) expected.push(null)
      assert.deepEqual(standard(name).sort(), expected.sort(), name)
    }
    if (branch) assert.deepEqual(standard(branch[1]), [branch[0]])
  }
})

test('Both rink entrances reach the mitten through the boards, and the stairs connect the landings', () => {
  const ice = tower.rink.navigation
  const mitten = point(436, 289)
  assert.deepEqual(ice.targetAt(436, 289), mitten)
  for (const door of locations.rink.doors) {
    verify(ice, door.arrival, mitten, door.label)
    verify(ice, mitten, door.spot, door.label)
  }
  for (const [key, from, to, levels] of [
    ['rink', 'blade', 'organ', [0, 85]],
    ['cocoa', 'skates', 'organ', [0, 110, 145]],
    ['pendulum', 'watch', 'twelve', [0, 133]],
  ]) {
    const { doors, navigation } = locations[key]
    const [a, b] = [from, to].map((dest) => doors.find((door) => door.to === dest))
    const elevations = (d, e) => [
      ...new Set([d.arrival, ...navigation.route(d.arrival, e.spot)].map((p) => p.h)),
    ]
    assert.deepEqual(elevations(a, b), levels)
    assert.deepEqual(elevations(b, a), [...levels].reverse())
  }
})

test('Floor 1001 connects both ends of the studio loop at their painted elevations', () => {
  const [, entry] = stops.find(([floor]) => floor === '1001')
  assert.equal(entry, 'clocking')
  const loop = [entry, 'colour', 'backdrop', 'horizon', 'lighting']
  for (const [i, name] of loop.entries()) {
    const { doors, navigation: n } = locations[name]
    const from = doors.find((door) => door.to === loop.at(i - 1))
    const to = doors.find((door) => door.to === loop[(i + 1) % loop.length])
    const elevations = { backdrop: [0, 136], lighting: [0, 52, 136] }[name] ?? [0]
    for (const [a, b, levels] of [
      [from, to, elevations],
      [to, from, [...elevations].reverse()],
    ]) {
      const path = [a.arrival, ...n.route(a.arrival, b.spot)]
      assert.deepEqual([...new Set(path.map((p) => p.h))], levels, name)
      verify(n, a.arrival, b.spot, name)
    }
  }
  for (const [name, x, y, h] of [
    ['backdrop', 328, 467, 0],
    ['backdrop', 608, 189, 136],
    ['lighting', 704, 313, 52],
    ['lighting', 504, 156, 136],
    ['horizon', 634, 334, 0],
  ])
    assert.deepEqual(tower[name].navigation.targetAt(x, y), point(x, y, h), name)
})

test('Floor 3 connects the elevator to both sides of the postal loop', () => {
  const [, stop] = stops.find(([floor]) => floor === '3')
  assert.equal(stop, 'postal')
  const loop = ['postal', 'sorting', 'dispatch', 'archive']
  for (const [i, name] of loop.entries()) {
    const room = locations[name]
    const adjacent = [loop.at(i - 1), loop[(i + 1) % loop.length]]
    const [a, b] = adjacent.map((to) => room.doors.find((door) => door.to === to))
    verify(room.navigation, a.arrival, b.spot, name)
    verify(room.navigation, b.arrival, a.spot, name)
  }
  for (const [name, aisle, obstacle] of [
    ['postal', [230, 140], [175, 196]],
    ['sorting', [216, 410], [126, 380]],
    ['dispatch', [478, 470], [538, 411]],
    ['archive', [550, 400], [564, 433]],
  ]) {
    const n = tower[name].navigation
    assert.deepEqual(n.targetAt(...aisle), point(...aisle), name)
    assert.equal(n.targetAt(...obstacle), null, name)
  }
})

test('Cable, beach and radio loops cross their stair landings and reach the farthest aisle', () => {
  for (const [name, low, high, far, stop] of [
    ['winding', 'luggage', 'platform', [583, 197], '87'],
    ['beach', 'promenade', 'bathhouse', [350, 304], '6'],
    ['transmitter', 'foley', 'radio', [391, 165], '10'],
  ]) {
    const entry = stops.find(([floor]) => floor === stop)?.[1]
    assert.ok(
      [low, high].some((key) => key === entry || locations[key].doors.some((door) => door.to === entry)),
    )
    const { doors, navigation: n } = locations[name]
    const a = doors.find((d) => d.to === low)
    const b = doors.find((d) => d.to === high)
    const end = n.targetAt(...far)
    assert.equal(n.level(a.arrival), n.floors[0])
    assert.equal(n.level(b.arrival), n.floors[1])
    assert.equal(n.level(end), n.floors[1])
    verify(n, a.arrival, end, name)
    verify(n, end, b.spot, name)
    const route = n.route(b.arrival, a.spot)
    for (const landing of n.flights[0].points) assert.ok(route.includes(landing))
  }
})

test('Stair treads are clickable and routes can reverse between landings', () => {
  for (const [name, { navigation: n }] of Object.entries(tower)) {
    for (const [i, run] of n.flights.entries()) {
      const bottom = run.points[0],
        top = run.points.at(-1)
      assert.equal(n.level(bottom), n.floors[i])
      assert.equal(n.level(top), n.floors[i + 1])
      for (let j = 1; j < run.points.length; j++) {
        const mid = mix(run.points[j - 1], run.points[j], 0.5)
        const picked = n.targetAt(mid.x, mid.y)
        assert.ok(Math.abs(mid.h - picked.h) < 1e-5, name)
        verify(n, bottom, picked, name)
        verify(n, picked, top, name)
        verify(n, top, picked, name)
        verify(n, picked, bottom, name)
      }
    }
  }
})

test('Large furniture, equipment, planters, pillars, seats and railings stop movement', () => {
  const blocked = {
    harvest: [441, 208],
    pears: [408, 315],
    beekeeper: [507, 265],
    cider: [317, 272],
    barrels: [430, 180],
    skates: [388, 283],
    blade: [503, 408],
    rink: [316, 377],
    organ: [340, 398],
    cocoa: [445, 361],
    claims: [411, 212],
    watch: [367, 219],
    pendulum: [448, 349],
    twelve: [512, 232],
    minute: [308, 256],
    clocking: [324, 211],
    colour: [399, 289],
    backdrop: [644, 419],
    horizon: [358, 181],
    lighting: [252, 293],
    rotunda: [356, 163],
    luggage: [266, 358],
    winding: [349, 361],
    platform: [596, 257],
    gondola: [326, 312],
    reception: [395, 239],
    cloakroom: [286, 287],
    linen: [537, 298],
    ballroom: [281, 307],
    suite: [535, 322],
    radio: [168, 140],
    studio: [400, 381],
    foley: [524, 272],
    transmitter: [406, 339],
    promenade: [338, 289],
    bathhouse: [399, 219],
    restaurant: [318, 333],
    beach: [392, 397],
    postal: [298, 253],
    sorting: [323, 404],
    dispatch: [478, 442],
    archive: [365, 350],
    laundry: [379, 521],
    utility: [413, 264],
    collector: [347, 481],
    daycare: [246, 468],
    security: [396, 657],
    boiler: [572, 521],
    cinema: [422, 587],
    greenhouse: [407, 563],
    penthouse: [245, 534],
    chapel: [359, 491],
    lobby: [514, 552],
    storage: [565, 550],
    corner: [496, 236],
    residential: [520, 174],
    landing: [468, 293],
    passage: [323, 509],
    gallery: [346, 221],
    neon: [537, 351],
    stairs: [364, 603],
    executive: [505, 162],
    junction: [382, 372],
    tunnel: [330, 241],
    jazz: [445, 462],
  }
  for (const [key, coords] of Object.entries(blocked)) {
    const n = tower[key].navigation
    for (const f of n.floors) assert.ok(!f.walkable(point(...coords, f.h)), key)
  }
})
