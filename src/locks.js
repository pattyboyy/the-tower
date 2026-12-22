import { carrying, has, outfit, take, trust, wearing } from './items.js'
import { locations } from './locations.js'

// Nothing in the tower is shut for the sake of it. Every lock is somebody's
// rule and answers with a sentence saying whose. A crossing is never a way
// round one: it opens on the terms of the place it comes out in. There are
// four kinds:
//   the ring     service floors and cages, for whoever holds the night keys
//   a bell       the night lift goes where the porter has been rung for
//   admission    the five concessions keep their own front doors
//   standing     a door that is a person, a habit or a closing time
// Minutes are counted from 22:17.
export const quarter = 28, // 22:45, the slip comes down from twelve
  eleven = 43, // 23:00, the notices go out from ten
  lastWaltz = 58, // 23:15, the last waltz, and the last car
  lampsDown = 73, // 23:30
  bell = 82 // 23:39

// What a lock is allowed to look at.
export function situation(progress) {
  outfit(progress)
  const facts = progress.facts ?? {}
  return {
    minutes: progress.minutes ?? 0,
    facts,
    knows: progress.knows,
    has: (id) => has(progress, id),
    wearing: (id) => wearing(progress, id),
    carrying: (id) => carrying(progress, id),
    trust: () => trust(progress),
    // Until the hallway is settled the keys are still in his pocket.
    ring: facts.nightKeys ?? 'elias',
    // Once he knows the post is his, bells and tickets stop applying to him.
    manager: !!progress.knows.post,
    free: !!progress.open || !!facts.night,
  }
}

const house = (s) =>
  s.minutes >= quarter
    ? null
    : 'Dark. The house floors ring for the night porter at a quarter to eleven, when tonight’s slip comes down from twelve.'
const boilers = (s) =>
  s.manager || s.ring === 'elias' || s.trust() >= 2
    ? null
    : 'A service floor, on the ring, and Signe has the ring. A fire watch asks for the boiler floor when she has reason to trust the man showing it to her.'
const gala = (s) =>
  s.wearing('dinner-jacket') || s.manager
    ? null
    : '“We are fully booked, sir.” The Imperial Moth admits Gala guests, and a Gala guest wears a white dinner jacket.'

export const lift = {
  1440: (s) =>
    s.has('lease') || s.has('claim-slip')
      ? null
      : 'Dark. The Bureau of Borrowed Time sees claimants only: a slip, or an account number.',
  1001: (s) =>
    s.has('time-card')
      ? null
      : 'Dark. The Dawn Works has a punch clock where its door should be. Admission by time card.',
  318: gala,
  87: (s) =>
    s.has('tickets') ? null : 'Dark. The Crosswind Line keeps its own gate. Admission by ticket, to be clipped.',
  54: (s) => (s.has('skate-ticket') ? null : 'Dark. The Black Swan keeps its own door. Admission by skate ticket.'),
  12: () => 'Dark. Twelve rings once a night, at 23:39. Nobody goes up before the bell.',
  10: house,
  8: house,
  6: house,
  4: () => null,
  3: house,
  2: house,
  G: () => null,
  B1: boilers,
  B7: (s) =>
    // After a correction the cellar rings for him.
    s.minutes >= lampsDown || s.carrying('saucer') || s.knows.orchard || s.facts.eleven === 'correction'
      ? null
      : 'Dark. The orchard sends one pear up at half past eleven and is not rung for otherwise. Nobody has ever taken a saucer back down.',
}

// What has him at 23:39. With the wire off there is no bell to name.
const hour = (s) => (s.facts.bell === 'silenced' ? 'Twelve' : 'The bell on twelve')
// At half past, a fire watch who trusts him puts the keys on his desk and
// goes round to the side door, to knock at twenty to (5.5).
// Also asked by the endings: a night that ended before half past still
// has her knocking at it afterwards.
export function willGoRound(progress) {
  const s = situation(progress)
  return s.ring === 'signe' && s.trust() >= 4
}
export function goRound(progress) {
  if (progress.facts?.night || !willGoRound(progress)) return false
  progress.facts.signeOutside = true
  return true
}
// "Give me a minute." At the bell he can claim a minute he has on account:
// his own slip from the Bureau, then the company's, in his father's watch.
// It holds the bell mid-stroke for one conversation, anywhere.
const holding = (s) => s.facts.held === 'open'
export function spare(progress) {
  const s = situation(progress)
  if (holding(s) || s.facts.night || s.minutes < bell) return null
  if (s.has('blank-slip')) return 'slip'
  if (s.has('service-watch') && s.knows.watchWound && !s.facts.watchSpent) return 'watch'
  return null
}
export function claim(progress) {
  const source = spare(progress)
  if (!source) return null
  if (source === 'slip') take(progress, 'blank-slip')
  else progress.facts.watchSpent = true
  progress.facts.held = 'open'
  delete progress.facts.heldWith
  return source
}
// The minute is spent when the conversation it was claimed for is over.
export function spend(progress) {
  if (progress.facts?.held !== 'open' || !progress.facts.heldWith) return false
  progress.facts.held = 'spent'
  delete progress.facts.heldWith
  return true
}
// Null when the button is lit. Otherwise the reason it is dark.
export function dark(progress, floor) {
  const s = situation(progress)
  if (s.free) return null
  if (s.minutes >= bell) {
    if (floor === '12' || floor === 'G') return null
    if (!holding(s)) return 'Dark. Twenty to midnight. ' + hour(s) + ', and the side door. Nothing else answers.'
  }
  if (s.manager) return null
  return lift[floor]?.(s) ?? null
}

// Rooms that keep their own door, whichever ordinary door he comes by.
export const rooms = {
  // Once Signe has let him in with it, he leaves it open behind him.
  collector: (s) =>
    s.has('collector-key') || s.facts?.collector === 'home'
      ? null
      : 'Locked. The Collector has not answered this door in eleven years. His post goes to a pigeonhole in the lobby with his title on it.',
  penthouse: (s) =>
    s.knows.wall || s.knows.tape || s.knows.chair || s.manager
      ? null
      : 'Your shoes stop where the marble is worn. One does not approach. One reports.',
  restaurant: (s) =>
    s.minutes < lampsDown ? null : 'The chairs are up on the tables. The Panorama closes at half past eleven.',
  cocoa: (s) =>
    s.minutes < lampsDown
      ? null
      : 'The shutter is down. Sara Lund went home at half past eleven, through the revolving door.',
}
const chain = (s) =>
  s.has('committee-key')
    ? null
    : 'Chained since the union was dissolved. The last member keeps the key.'
const fire = (s) =>
  s.ring === 'elias' || s.trust() >= 2
    ? null
    : 'A fire door, on the ring, and Signe has the ring. She opens what a fire watch would open, for a man she has reason to trust.'
const counter = (s) =>
  s.carrying().length || s.manager
    ? null
    : 'Karin Stål’s counter. ' +
      (s.facts?.eleven === 'correction' ? 'She rang for the porter, and the rule is still the rule. ' : '') +
      'Beyond it is staff, and anyone carrying something in to be posted. Your hands are empty.'
// One side of one door. The other side is never shut, so nobody is kept in:
// from inside the chapel the chain lifts off its hook, and a man without a
// jacket is always free to leave a Gala.
export const doors = {
  'passage>chapel': chain,
  'linen>ballroom': gala,
  'reception>ballroom': gala,
  'ballroom>suite': gala,
  'gallery>stairs': fire,
  'landing>stairs': fire,
  'stairs>greenhouse': fire,
  'postal>sorting': counter,
  'archive>dispatch': counter,
  'radio>studio': (s) =>
    s.has('slip') || s.manager
      ? null
      : 'ON AIR. Oona Niemi does not open to the porter. She might open to somebody who brought her tonight’s slip from twelve.',
}
// A passage found is not a passage open. Finding one shows him a door, and
// the door is somebody's: it opens on the terms of the floor or the room it
// comes out in, said in its own words. Each is listed by the room he is
// standing in. A side that is not named is the way back, and is never shut.
const way =
  (...tests) =>
  (s) => {
    for (const [ok, why] of tests) if (!ok(s)) return why
    return null
  }
const lit = (floor) => (s) => s.manager || !lift[floor](s)
const quarterTo = lit('3'),
  skater = lit('54'),
  clipped = lit('87'),
  guest = lit('318'),
  crew = lit('1001'),
  claimant = lit('1440'),
  orchard = lit('B7')
// Twelve sends for him at the bell, or Dag has shown him the stair.
const sentFor = (s) => s.manager || s.knows.stair || s.minutes >= bell
const posting = (s) => s.manager || s.carrying().length > 0
const veiled = way([
  (s) => s.wearing('veil'),
  'The ladder goes up through the hives, and forty thousand bees have the right of way. A veil would settle it.',
])
export const links = {
  pipes: { utility: boilers },
  sheets: {
    laundry: way([
      guest,
      'The coin return gives, and a cage comes halfway down the shaft and stops. It is worked from the hotel end, and the hotel end sends it for linen and for guests. A Gala guest wears a white dinner jacket.',
    ]),
  },
  mirror: {
    suite: way(
      [
        sentFor,
        'Where the silver has worn off the mirror there are lift doors behind the glass, and no button. They open from twelve, and twelve rings once a night, at 23:39.',
      ],
      [
        (s) => !rooms.penthouse(s),
        'The doors behind the mirror would let you out on the far side of the chair. Your shoes have stopped. One does not approach. One reports.',
      ],
    ),
    penthouse: way([
      guest,
      'Private lift doors with a brass moth on them. They are the hotel’s, and the hotel admits Gala guests. A Gala guest wears a white dinner jacket.',
    ]),
  },
  guard: {
    security: way([
      (s) => s.knows.stair,
      'A row of grey lockers. One is Dag Nordin’s, and Dag Nordin is sitting four feet from it.',
    ]),
  },
  booth: {
    cinema: way([
      (s) => s.knows.boothKey,
      'The projection booth. Vera Holm has the key on a string round her neck, and lends it to anyone who sits through the reel.',
    ]),
  },
  tide: {
    beach: way([
      crew,
      'Behind the painted sea a gangway runs to a chain with a punch clock hung on it. Dawn Works crew only. Admission by time card.',
    ]),
    horizon: way([
      quarterTo,
      'The gangway ends at a canvas flap, laced shut from the beach side. The house floors open at a quarter to eleven, when tonight’s slip comes down from twelve.',
    ]),
  },
  towels: {
    locker: way([
      quarterTo,
      'The gate at the head of the towel stair is locked. The bathhouse opens with the other house floors, at a quarter to eleven.',
    ]),
  },
  pins: {
    bowling: way([
      skater,
      'The players’ entrance ends in a turnstile, and the turnstile is the Black Swan’s. Admission by skate ticket, the same as at the front.',
    ]),
  },
  // Edith Moss will not shut her end of it. Lennart chained his, and the
  // wicket in front of hers is the ice palace's.
  hymn: {
    organ: way([
      (s) => s.has('committee-key'),
      'Hold down the lowest C and a panel opens on a wooden stair inside the organ, a note to each step. At the bottom a second panel moves an inch and stops on a chain. The union’s, since it was dissolved. The last member keeps the key.',
    ]),
    chapel: way([
      skater,
      'A panel behind the harmonium opens on a wooden stair, a note to each step. At the top somebody is holding the last door open with one key of an organ. In front of it is a wicket with a slot, and the wicket is the Black Swan’s. Admission by skate ticket.',
    ]),
  },
  steam: {
    boiler: way([
      orchard,
      'A brass wheel on the steam main, and under the grating a smell of sharp apples. The grating is bolted from below. The orchard answers at half past eleven, when the pear goes up, and sooner only to a porter bringing last night’s saucer back.',
    ]),
    cider: way([
      (s) => !boilers(s),
      'The grating comes up on the boiler floor, and the boiler floor is on the ring. Signe has the ring. She opens it for a man she has reason to trust.',
    ]),
  },
  bees: { beekeeper: veiled, greenhouse: veiled },
  toys: {
    daycare: way([
      quarterTo,
      'A child has drawn a door on the back of the cupboard. The knob is real, and it does not turn. Somebody on the far side bolts it while they are recording. The air floor answers at a quarter to eleven.',
    ]),
  },
  cable: {
    winding: way([
      quarterTo,
      'The winch is locked off, with a tag from Radio Hall on the switch: NO CAGE BEFORE THE SLIP. The house floors answer at a quarter to eleven.',
    ]),
    transmitter: way([
      clipped,
      'The cage goes down into the winding house of the Crosswind Line, and the Line keeps its own gate. Admission by ticket, to be clipped.',
    ]),
  },
  parcels: {
    luggage: way(
      [
        quarterTo,
        'The parcel lift is switched off at the sorting end. The post room opens with the house floors, at a quarter to eleven.',
      ],
      [
        posting,
        'The parcel lift takes parcels. It comes out behind Karin Stål’s counter, where it is staff and things to be posted. Your hands are empty.',
      ],
    ),
    sorting: way([
      clipped,
      'The parcel lift goes up to Left Luggage on the Crosswind Line, and the Line keeps its own gate. Admission by ticket, to be clipped.',
    ]),
  },
  weight: {
    dispatch: way([
      claimant,
      'A cage on a counterweight, and a brass plate on its gate: BUREAU OF BORROWED TIME · CLAIMANTS ONLY. A slip, or an account number.',
    ]),
    pendulum: way(
      [
        quarterTo,
        'The cage is locked off at the bottom. The post room opens with the house floors, at a quarter to eleven.',
      ],
      [
        posting,
        'The cage comes down on the staff side of Karin Stål’s counter. Staff, and things to be posted. Your hands are empty.',
      ],
    ),
  },
  breakfast: {
    collector: way([
      claimant,
      'Behind the books a kitchen radio is playing. The shelf gives a quarter of an inch and stops against a bolt stamped B.B.T. · CLAIMANTS ONLY. A slip, or an account number.',
    ]),
    minute: way([
      (s) => !rooms.collector(s),
      'The back of the cupboard is the back of a bookcase, with a keyhole in it. It is the Collector’s, and he has not answered a door in eleven years. His post goes to a pigeonhole in the lobby with his title on it.',
    ]),
  },
  books: {
    library: way([
      quarterTo,
      'The portrait swings an inch from the wall and stops on a hook. The post room keeps it hooked until the house floors open, at a quarter to eleven.',
    ]),
  },
  drain: {
    pool: way([
      (s) => !boilers(s),
      'The drain cover has a padlock on it, on the ring, and Signe has the ring. It goes down to the boiler floor, and she opens that for a man she has reason to trust.',
    ]),
  },
  air: {
    jazz: way(
      [
        (s) => s.manager || s.has('slip'),
        'Behind the velvet curtain the steps go up to a red lamp. ON AIR. Oona Niemi does not open to the porter. She might open to somebody who brought her tonight’s slip from twelve.',
      ],
      [quarterTo, 'The lamp over the steps is dark. The air floor answers at a quarter to eleven.'],
    ),
  },
  car: {
    gondola: way([
      guest,
      'Under the conductor’s handle there is a brass moth. Turn it and the car slows at a platform that is not on the timetable, where a doorman looks at your coat through the glass. “We are fully booked, sir.” A Gala guest wears a white dinner jacket.',
    ]),
    reception: way([
      clipped,
      'A platform of the hotel’s own, with the night car of the Crosswind Line standing at it. The Line keeps its own gate. Admission by ticket, to be clipped.',
    ]),
  },
}

export function shut(progress, door, from) {
  const s = situation(progress)
  if (s.free || door.elevator) return null
  if (door.link) {
    // At the bell the back ways go where the lift goes, and nowhere else.
    if (s.minutes >= bell && !holding(s) && !['12', 'G'].includes(locations[door.to].floor))
      return 'Twenty to midnight. ' + hour(s) + ', and the side door. Nothing else answers, and that goes for the back ways.'
    return links[door.link.id]?.[from]?.(s) ?? null
  }
  return doors[from + '>' + door.to]?.(s) ?? rooms[door.to]?.(s) ?? null
}
