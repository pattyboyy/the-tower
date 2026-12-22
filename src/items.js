import { change, sway, worn as grown } from './thoughts.js'

// Everything Elias can wear, hold or keep. Nothing here is loot: each thing
// was somebody's, and is found where they left it.
//   worn: one thing in each place, and it shifts the voices
//   held: two hands, and a full hand counts against him at the side door
//   kept: papers and keys, no limit; these open doors and lines
export const places = { coat: 'Coat', lapel: 'Lapel', wrist: 'Wrist', feet: 'Feet', head: 'Head' }
export const voices = [
  'Observation',
  'Attention',
  'Instinct',
  'Appetite',
  'Composure',
  'Memory',
  'Arithmetic',
  'Duty',
]
const worn = (place, name, text, shift = {}) => ({ kind: 'worn', place, name, text, voices: shift })
const held = (name, text) => ({ kind: 'held', name, text })
const kept = (name, text) => ({ kind: 'kept', name, text })
export const items = {
  greatcoat: worn(
    'coat',
    'The night porter’s greatcoat',
    (p) =>
      'Issued, heavy, and a size too broad in the shoulder. ' +
      (p.knows?.collar
        ? 'The name tape in the collar says A. VALE.' + (grown(p, 'loaf') ? ' It was not cut for you, and nobody is going to ask for it back.' : '')
        : 'There is a name tape in the collar. You have never read it.'),
    { Composure: 1, Instinct: -1 },
  ),
  shirtsleeves: worn(
    'coat',
    'Shirtsleeves',
    'The coat is on its hanger in the cage on B1. Nobody calls you “porter”. It is colder than you expected.',
    { Composure: -1, Instinct: 1 },
  ),
  'dinner-jacket': worn(
    'coat',
    'Arvid’s white dinner jacket',
    'Cut for the Winter Gala, to mark thirty years on the door. He went out on strike that morning instead. It fits you everywhere but the conscience.',
    { Appetite: 1, Duty: -1 },
  ),
  badge: worn('lapel', 'NIGHT PORTER, current issue', 'Brass, straight, polished on a sleeve. It is what people look at first.', {
    Duty: 1,
  }),
  'bent-badge': worn(
    'lapel',
    'The bent badge',
    'NIGHT PORTER. Your first one. Something has folded it nearly double, the way a letter flap would.',
    { Memory: 1, Composure: -1 },
  ),
  'committee-button': worn(
    'lapel',
    'The committee button',
    'Tower Staff Union, in enamel, chipped at the rim. The last one in the building. It spent eleven years pinned inside a bowling shirt.',
    { Instinct: 1, Duty: -1 },
  ),
  'service-watch': worn(
    'wrist',
    'Arvid’s service watch',
    (p) =>
      p.knows?.watchWound
        ? p.facts?.watchSpent
          ? 'Engraved for thirty years’ service and never presented. Wound once, by Tom Rask. The company’s minute is spent.'
          : 'Engraved for thirty years’ service and never presented. Wound once, by Tom Rask on 1440. It holds the company’s minute.'
        : 'Engraved for thirty years’ service and never presented. It has never been wound.',
    { Arithmetic: 1 },
  ),
  shoes: worn('feet', 'Porter’s shoes, size nine', 'Resoled four times. They know the way to twelve without you.'),
  'orchard-boots': worn(
    'feet',
    'White orchard boots',
    'Bengt’s spare pair, hosed clean. They keep out a foot of water and announce you on any carpet.',
    { Composure: -1 },
  ),
  skates: worn(
    'feet',
    'Skates, size nine',
    'Paid for the night he sailed, to be called for. Otto has kept an edge on them for eleven years. Off the ice you walk like a man on a deck.',
    { Memory: 1, Composure: -1 },
  ),
  veil: worn(
    'head',
    'The beekeeper’s veil',
    'Straw brim, black net. Nobody can read your face in it, and you cannot quite read theirs.',
    { Attention: -1, Composure: 1 },
  ),
  prybar: held('Dag’s prybar', 'Two feet of steel with a split tongue. For boards, padlocks and lids.'),
  saucer: held(
    'Last night’s saucer',
    'White, a chip in the rim, a ring of dried juice. Printed on the underside in grease pencil: FOR THE DOOR.',
  ),
  pear: { ...held('The pear, on its saucer', 'Tonight’s. The best on the tray, and not a mark on it. It was picked for the relief.'), eat: { health: 1 } },
  cocoa: {
    ...held('A cup of cocoa', 'Sara Lund’s, with a skin on it already. It was poured for a skater who has been on the ice for two years.'),
    eat: { health: 1 },
    drink: true,
  },
  cider: {
    ...held('A glass of strike cider', 'Laid down on strike night, and broached tonight. Eleven years in the wood. It is the colour of a lamp seen through a door.'),
    eat: { morale: 1 },
    drink: true,
  },
  jug: held(
    'A stone jug',
    'Strike cider, eight measures, with a cork in it. One each for the seven who are left from the fire, and one for the relief, when she came.',
  ),
  'union-letter': kept(
    'Signe’s letter to the committee',
    'The Committee, Tower Staff Union, in a hand that presses hard. Stamped NO SUCH BODY. It has never been opened, and it is not yours to open.',
  ),
  'nora-card': kept(
    'Nora Åberg’s index card',
    'Typed, under a red rule. NIGHT MANAGER: post abolished. See NIGHT PORTER. There was never a drawer for it.',
  ),
  settlement: kept(
    'The settlement',
    (p) =>
      'Sealed by T. Lilja at 08:14 on the morning after the Gala. The sale of the tower, and a schedule of eleven posts abolished. The first is Night Manager, duties to pass to the Night Porter, who shall report to no one. The fourth is Archivist. ' +
      (p.knows?.doorkeeper ? 'The last is Doorkeeper, side door.' : 'You have not read to the bottom.'),
  ),
  'bell-box-key': kept('A small brass key', 'On a paper tag: BELL BOX. It is what rattled.'),
  'temperature-book': kept(
    'Marit Dahl’s temperature book',
    'An exercise book. A date and a figure on every line, and the figure is thirty-eight. Lent, to be brought back.',
  ),
  tickets: kept(
    'Two ferry tickets',
    (p) =>
      'The 23:40. ' +
      (p.knows?.ticketSpent ? 'They were the refundable kind until tonight.' : 'The refundable kind, as always.') +
      ' Both are in your pocket, so she cannot board without you.',
  ),
  plate: kept('Plate XIV', 'The harbour and the far shore, loose from Mira’s atlas. A red line from a side door to a gangway, drawn in from both ends.'),
  'luggage-tag': kept('A torn luggage tag', 'Torn clean through the loop. The other half is tied to something, somewhere.'),
  'collector-key': kept('The Collector’s door key', 'A flat key on a paper tag. It was behind eleven years of post.'),
  'committee-key': kept('The committee key', 'For the chain on the chapel. The last member of the union has carried it for eleven years.'),
  'skate-ticket': kept('A skate ticket', 'The Black Swan, one session. Your father’s hand on the back: “For when he’s off.”'),
  slip: kept(
    'Tonight’s slip from twelve',
    'Magnus’s hand, two sentences. “Side door to remain shut. Night porter to attend at 23:39.” He has drawn a small box where the voice pauses.',
  ),
  'time-card': kept('A time card for the Dawn Works', 'HOLM, V. Continuity. Every line clocked in. None clocked out.'),
  'blank-slip': kept(
    'Your own slip',
    'Pale green. ONE (1) MINUTE, on the account of VALE, E. Never pledged, never drawn. The line for the purpose is blank.',
  ),
  lease: kept('Your lease', 'Flat 4B, V. and I. Vale. On the last page, a Bureau account number nobody has ever quoted to you.'),
  'door-print': kept(
    'A print of the side door',
    'Frame nine, from the ferry steps on Gala night. A woman in a ferry cap with her fist raised, a child on her toes, two shoes in the line of light under the door, and a porter’s coat at the corner. Still damp at one edge.',
  ),
  recorder: kept('A field recorder, with a reel in it', (p) => {
    const lid = {
      forged: 'The label on the lid says SIDE DOOR. 23:40, in Leon Strand’s clear hand. It was made on ten, tonight, and you did the knocking.',
      honest: 'The label on the lid says FOLEY. E. VALE. A DOOR. And under that, smaller: take one.',
      bare: 'There is no label on the lid. Signe Lindholm found a better place for it.',
      logged: 'There is no label on the lid. It is in Oona Niemi’s log, against 23:00.',
    }
    return 'It goes over the shoulder, on a strap. Two short, one long, and a man waiting. ' + (lid[p.facts?.knock] ?? lid.honest)
  }),
  scarf: held('A scarlet scarf', 'A child’s, knitted, brushed soft. LIV L. in red cross-stitch on the name tape. Checked in on Gala night, and collected eleven years late.'),
  mittens: kept(
    'Two red mittens',
    'A child’s, one turned inside the other at the cuff. One thumb is darned in orange wool. They have been holding down a note for eleven years, and they are still warm from the lamp.',
  ),
  bulbs: held('A box of bulbs', 'Pearl bulbs, bayonet cap, from the company stores. FOR THE GALA. FITTED BY 23:45. Thirty-one left, in straw.'),
  token: kept('Cloakroom token 26', 'Brass, with a moth stamped on it. Eleven years on a string round Nina Holst’s neck.'),
  'house-token': kept('The house token for hook 26', 'Brass, stamped with a moth, the number 26 and, very small, N.M. Never asked for before tonight.'),
  'claim-slip': kept('A Bureau slip', 'Pale green. ONE (1) MINUTE. PURPOSE: CUP. Drawn at 08:14 the morning after the Gala by T. Lilja, and never returned.'),
  photographs: kept(
    'A strip of three photographs',
    'A young man in a porter’s coat, not looking at the lens. The fourth has been cut off with scissors.',
  ),
}
const starting = { coat: 'greatcoat', lapel: 'badge', feet: 'shoes' }

// Old saves have none of these fields.
export function outfit(progress) {
  progress.wearing ??= { ...starting }
  progress.owned ??= Object.values(starting)
  progress.hands ??= []
  progress.kept ??= []
  progress.desk ??= []
  progress.knows ??= {}
  return progress
}
const list = (x) => (x == null ? [] : [x].flat())
export const wearing = (progress, id) => Object.values(outfit(progress).wearing).includes(id)
export const carrying = (progress, id) => (id ? outfit(progress).hands.includes(id) : outfit(progress).hands)
export const has = (progress, id) =>
  outfit(progress).owned.includes(id) || progress.hands.includes(id) || progress.kept.includes(id)

// A third thing to carry is left on the porter's desk in the lobby.
export function give(progress, ids) {
  outfit(progress)
  const got = []
  for (const id of list(ids)) {
    const item = items[id]
    if (!item) throw new Error('Unknown item ' + id)
    if (has(progress, id) || progress.desk.includes(id)) continue
    if (item.kind === 'worn') progress.owned.push(id)
    else if (item.kind === 'kept') progress.kept.push(id)
    else if (progress.hands.length < 2) progress.hands.push(id)
    else {
      progress.desk.push(id)
      got.push([id, 'desk'])
      continue
    }
    got.push([id, item.kind])
  }
  return got
}
// Most things say the same about themselves whatever happens. A few do not.
export const about = (progress, id) =>
  typeof items[id].text === 'function' ? items[id].text(progress) : items[id].text
export function take(progress, ids) {
  outfit(progress)
  const gone = []
  for (const id of ids === 'all' ? [...progress.hands] : list(ids)) {
    for (const key of ['hands', 'kept', 'owned']) {
      const i = progress[key].indexOf(id)
      if (i < 0) continue
      progress[key].splice(i, 1)
      gone.push(id)
    }
    for (const [place, on] of Object.entries(progress.wearing))
      if (on === id) progress.wearing[place] = starting[place] ?? null
  }
  return gone
}
// Both hands go down on the desk, and can be picked up from it again.
export function setDown(progress) {
  outfit(progress)
  progress.desk.push(...progress.hands.splice(0))
}
export function pickUp(progress, id) {
  outfit(progress)
  const i = progress.desk.indexOf(id)
  if (i < 0 || progress.hands.length >= 2) return false
  progress.desk.splice(i, 1)
  progress.hands.push(id)
  return true
}
// Food is eaten out of a hand. It restores what its entry says.
export function eat(progress, id) {
  const food = items[id]?.eat
  if (!food || !carrying(progress, id)) return false
  take(progress, id)
  for (const [stat, n] of Object.entries(food)) change(progress, stat, n)
  ;(progress.knows.eaten ??= []).push(id)
  return true
}
export function wear(progress, id) {
  outfit(progress)
  const item = items[id]
  if (item?.kind !== 'worn' || !progress.owned.includes(id)) return false
  progress.wearing[item.place] = id
  return true
}
// A coat and shoes cannot simply come off. A badge, a watch and a veil can.
export const removable = (place) => !starting[place] || place === 'lapel'
export function strip(progress, place) {
  outfit(progress)
  if (!removable(place)) return false
  progress.wearing[place] = null
  return true
}
export function shift(progress, voice) {
  outfit(progress)
  let sum = 0
  for (const id of Object.values(progress.wearing)) {
    // His father's coat makes a man stand still, until he wears it as that.
    if (id === 'greatcoat' && voice === 'Instinct' && grown(progress, 'loaf')) continue
    sum += items[id]?.voices[voice] ?? 0
  }
  // A porter with nothing on his lapel has no post.
  if (voice === 'Duty' && !progress.wearing.lapel) sum -= 1
  return sum
}

// The first point in each voice comes from what he looked at in 4B.
const firsts = {
  Observation: ['table', 'bed'],
  Attention: ['window'],
  Instinct: ['tv'],
  Appetite: ['fridge'],
  Composure: ['bath'],
  Memory: ['shelf', 'piano'],
}
const heard = { Instinct: 'hello', Arithmetic: 'daughter', Duty: 'statement' }
const three = (n) => Math.max(0, Math.min(3, n))
// What he looked at and what he has on. The dice take this, and then whatever
// is on his mind, by name.
export function bare(progress, voice) {
  let n = progress.voices?.[voice] ?? 0
  if (firsts[voice]?.some((id) => progress.read?.includes(id))) n++
  else if (progress.people?.signe?.visited.includes(heard[voice])) n++
  return three(n + shift(progress, voice))
}
export const level = (progress, voice) =>
  three(bare(progress, voice) + sway(progress, voice).reduce((sum, [, n]) => sum + n, 0))

// Signe's opinion of him starts from how the hallway ended, and goes up by
// one for each of the first three proofs he finds. What the whole building
// heard at eleven counts as well.
const hallway = { evidence: 2, witnesses: 3, partial: 1, unchanged: -1, fabricated: -2 }
const aloud = { correction: 1, forgery: -2 }
export const proofs = ['blotter', 'glass', 'reel', 'register', 'scarf', 'peg', 'negative', 'asta', 'letter', 'lilja']
export const real = (progress) => proofs.filter((id) => progress.knows?.[id])
// A knock made on ten with SIDE DOOR on the label counts as well, until somebody
// who would know has listened to it. Beside the real one it is worth nothing.
export const made = (progress) =>
  progress.facts?.knock === 'forged' && !progress.knows?.exposed && !progress.knows?.reel
export const proved = (progress) => [...real(progress), ...(made(progress) ? ['knock'] : [])]
export function trust(progress) {
  // She can hear an excuse in a man's voice. If he has already tried it on her
  // aloud she has charged him for it.
  const excuse = grown(progress, 'never-asked') && !progress.people?.signe?.visited.includes('defence') ? 1 : 0
  const start = (hallway[progress.facts?.strikeReport] ?? 0) + (aloud[progress.facts?.eleven] ?? 0) - excuse
  return Math.max(-3, Math.min(6, start + Math.min(3, real(progress).length) + (progress.trust ?? 0)))
}
