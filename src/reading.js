import { notices } from './air.js'
import { bell, willGoRound } from './locks.js'

// The reading of the book (9.3). If he is on the boat and Signe is in, the
// last notice of the night goes out at midnight, live: she reads the
// Night Book from Oona's desk, fifteen lines and what he did with each, in
// the voice she used for the lifejacket drill. He hears it from the boat.
// She comments only where she cannot help it, and is exact about the flap.

const facts = (p) => p.facts ?? {}
const knows = (p, key) => !!p.knows?.[key]
const visited = (p, scene, node) => !!p.people?.[scene]?.visited?.includes(node)
// She came in at the side door, or was in already behind him.
export const signedIn = (p) => facts(p).night === 'side-door' && (visited(p, 'sidedoor', 'open') || visited(p, 'sidedoor', 'written'))
export const inBehind = (p) => facts(p).nightKeys === 'signe' && !facts(p).signeOutside
// He came down the alley to tell her that there was nobody in, and she went round.
const told = (p) => facts(p).atStep === 'told'
const early = (p) => facts(p).night === 'hour-early'
const over = (p) => facts(p).night === 'roofs'
export const canRead = (p) =>
  over(p) ? told(p) || (inBehind(p) && !willGoRound(p)) : early(p) ? inBehind(p) : facts(p).night === 'side-door' && (signedIn(p) || inBehind(p))

// As he wrote it in the book: at the bell, the minute after it.
const appeared = (p) => {
  if (told(p)) return '23:41'
  const now = 22 * 60 + 17 + ((p.minutes ?? 0) >= bell ? bell + 1 : (p.minutes ?? 0))
  return String(Math.floor(now / 60)).padStart(2, '0') + ':' + String(now % 60).padStart(2, '0')
}
// What he said through the flap, as he said it.
export const flapWords = {
  order: 'The manager gave an order.',
  father: 'If you came in, he came in behind you.',
  desk: 'Twenty minutes more and the desk was mine.',
  knock: 'I wanted him to have to knock.',
  given: 'I’d been given something. I didn’t want to give it back.',
  none: 'I don’t know.',
}
const untouched = 'Not touched.'
// One line per stop, in the order the book keeps them.
export const lines = [
  [
    '1440',
    (p) =>
      ({
        closed:
          'Order 1440. One minute outstanding. Closed. The Bureau has closed its books for Gala night.' +
          (facts(p).pledge === 'returned' ? ' The pledge is returned. If you have a watch in a drawer, it is going.' : ''),
        kept: 'Order 1440. One minute outstanding. Initialled. The books stay open.',
        struck: 'Order 1440. Struck. Written off as a bad debt. It is still running.',
      })[facts(p).books] ?? 'Order 1440. One minute outstanding. ' + untouched,
  ],
  [
    '1001',
    (p) =>
      ({
        kept: 'Order 1001. Sunrise postponed until further notice. Initialled. No morning.',
        notice: 'Order 1001. Given notice. That was the good morning you all heard in the middle of the night. It was not my idea.',
        struck: 'Order 1001. Struck. The tank is open on the real night. Morning at the usual time.',
      })[facts(p).sunrise] ?? 'Order 1001. Sunrise postponed until further notice. ' + untouched,
  ],
  [
    '318',
    (p) =>
      ({
        cadence: 'Order 318. Ended at the piano, in the last waltz. The dancers bowed. Somebody finished the bar.',
        struck: 'Order 318. Struck. The dancing has stopped. Nobody played the end.',
        kept: 'Order 318. Initialled. The dancing continues until the owners retire.',
      })[facts(p).dancing] ?? 'Order 318. Dancing to continue until the owners retire. ' + untouched,
  ],
  [
    '87',
    (p) =>
      ({
        running: 'Order 87. Amended: a running order. The Glass Car went out at half past, to the quay station.',
        kept: 'Order 87. Initialled. The last car is held for the company’s traveller.',
        struck: 'Order 87. Struck. The car is not held. Nobody has sent it anywhere.',
      })[facts(p).car] ?? 'Order 87. Hold the last car for the company’s traveller. ' + untouched,
  ],
  [
    '54',
    (p) =>
      (({
        liv: 'Order 54. Skates no. 26 signed in by the hirer, by trunk call, and written in ink.',
        struck: 'Order 54. Struck. Skates no. 26 signed in by the porter, eleven years late.',
        kept: 'Order 54. Initialled. Skates no. 26 out. Hire not closed.',
      })[facts(p).hire] ?? 'Order 54. Skates no. 26 out. ' + untouched) +
      (facts(p).figure ? ' The figure has been skated to the end. The ice may be resurfaced.' : '') +
      ({
        quiet: ' The low C is off.',
        open: ' The low C is held down by a hymn book. The stair to the chapel is open, to anybody.',
      }[facts(p).loft] ?? '') +
      (facts(p).hire === 'liv' ? ' That was my daughter.' : ''),
  ],
  [
    '12',
    (p) =>
      'Order 12. Night porter to attend at 23:39 and report all correct. He did not attend.' +
      (facts(p).bell === 'silenced' ? ' The bell did not ring. The wire is off the hammer.' : '') +
      (knows(p, 'chair') ? ' The chair on twelve is empty, and has been. He walked round it.' : ''),
  ],
  [
    '10',
    (p) =>
      (({
        live: 'Order 10. Amended. Notices to be read live, from the desk. You are hearing one.',
        struck: 'Order 10. Struck. No more notices. This is not a notice. It is the book.',
        kept: 'Order 10. Initialled. Notices to be read as recorded. This one is not recorded.',
      })[facts(p).notices] ?? 'Order 10. Notices to be read as recorded. ' + untouched + ' This one is not recorded.') +
      ({
        correction:
          facts(p).notices === 'struck'
            ? facts(p).reader === 'signe'
              ? ' What I read at eleven was a correction.'
              : ' At eleven a correction was read live, by the man it was about.'
            : facts(p).reader === 'signe'
              ? ' I read one at eleven as well.'
              : ' At eleven one was read live, by the man it was about.',
        notice: ' At eleven one was read live. It did not say who.',
        forgery: ' At eleven something went out from this desk that was not so. That was not me.',
        settlement: !facts(p).said
          ? ' At eleven part of the settlement was read live.'
          : (facts(p).fourth === 'left'
              ? ' At eleven the settlement was read live. There were eleven posts, and he read ten.'
              : ' At eleven the settlement was read live, to the bottom. ' +
                (facts(p).fourth === 'kept' ? 'He amended one line of it as he went.' : 'I was line two.')) +
            ({
              bring: ' He told you all to bring it to him. He is on a boat. I should ask each other.',
              theirs: ' He said that you seemed to know how it goes. I have walked round it tonight. You do.',
              carry: ' He told all posts to carry on as before. Then he went out ' + (over(p) ? 'over the roofs.' : 'by the side door.'),
            }[facts(p).said] ?? ''),
        // He may have gone out before eleven. The building did not wait for him.
      }[notices({ facts: facts(p) })] ?? ''),
  ],
  [
    '8',
    (p) =>
      ({
        asked: 'Order 8. Amended. Footsteps on request, for any tenant who cannot sleep without somebody awake upstairs.',
        struck: 'Order 8. Struck. No footsteps behind the empty doors. The building sounds the size it is.',
        kept: 'Order 8. Initialled. The empty flats go on walking.',
      })[facts(p).occupancy] ?? 'Order 8. Maintain the appearance of occupancy. ' + untouched,
  ],
  [
    '6',
    (p) =>
      ({
        tables: 'Order 6. Amended. The tables stay laid. The view is struck, and behind the glass is the harbour.',
        struck: 'Order 6. Struck. The tables can be cleared. Behind the glass is the harbour.',
        kept: 'Order 6. Initialled. The tables stay laid, and the sun goes on going down.',
      })[facts(p).view] ?? 'Order 6. Tables to be kept laid. The view to be kept. ' + untouched,
  ],
  [
    '4',
    (p) =>
      (({
        'read-first': 'Order 4. Amended. Deliveries to be read first. If he comes home, he starts at the bottom.',
        struck: 'Order 4. Struck. No more papers for the Collector. The flat can be cleared.',
        kept: 'Order 4. Initialled. Tomorrow’s paper comes as usual.',
      })[facts(p).deliveries] ?? 'Order 4. Deliveries for the Collector. ' + untouched + ' Four thousand and seventeen of them. It is still kindling.') +
      (facts(p).collector === 'home' ? ' He came home tonight. He is reading them.' : ''),
  ],
  [
    '3',
    (p) =>
      facts(p).parcel
        ? 'Order 3. Parcel for the Night Manager: return by hand. Returned by hand. He opened it. The post is his.' +
          ({
            home: ' The boy who carried it was relieved at once, and has gone home to bed.',
            round: ' The boy who carried it has a round now. If you hear your letterbox, that is all it is.',
          }[facts(p).boy] ?? '') +
          (facts(p).karin === 'out' ? ' The counter is shut. I am told that to the letter it was never open.' : '')
        : 'Order 3. Parcel for the Night Manager. ' + untouched + ' It went back to the counter and came back stamped.',
  ],
  [
    '2',
    (p) =>
      ({
        won: 'Order 2. Lanes to remain open until the last guest has bowled. He has bowled. Closed by the committee, two for, none against.',
        struck: 'Order 2. Struck. The lanes are closed. The guest was not asked.',
        kept: 'Order 2. Initialled by the management and the union. You can hear them from here.',
      })[facts(p).lanes] ??
      'Order 2. Lanes to remain open until the last guest has bowled. ' + untouched + ' You can hear them from here.',
  ],
  [
    'G',
    (p) =>
      signedIn(p)
        ? 'Order G. Side door to remain shut. Opened from the inside at ' +
          appeared(p) +
          '. Relief appeared. Asked through the flap why it was kept shut eleven years ago, he said, ‘' +
          (flapWords[facts(p).why] ?? flapWords.none) +
          '’' +
          (facts(p).why === 'none' ? ' I have written that down. It is the first thing in this book he did not copy.' : ' I have written that down as he said it.')
        : told(p)
          ? 'Order G. Side door to remain shut. It is shut. I knocked on it at twenty to, and he came up behind me and said that there was nobody in. I have that in writing. I came in by the front.'
          : over(p)
            ? 'Order G. Side door to remain shut. It is shut. He went over the top of it. I have been down to have a look. It is only a door.'
            : early(p)
              ? 'Order G. Side door to remain shut. Opened from the inside at ' +
                appeared(p) +
                ', and left open. ' +
                (willGoRound(p) ? 'I knocked on it at half past, in any case.' : 'I have stood a bucket against it.')
              : 'Order G. Side door to remain shut. Opened from the inside at ' + appeared(p) + ', on nobody. I was in already. Nobody had to knock.',
  ],
  [
    'B1',
    (p) =>
      ({
        tenants: 'Order B1. Amended. Steam for the tenants. The needle is at WINTER.',
        struck: 'Order B1. Struck. The wedge is out. The leaks will stop, and the pool will cool.',
        kept: 'Order B1. Initialled. The boiler holds for the Gala.',
      })[facts(p).steam] ?? 'Order B1. Hold steam at Gala pressure. ' + untouched + ' Mind the pipes.',
  ],
  [
    'B7',
    (p) =>
      (({
        relief:
          'Order B7. One pear nightly, for the door. Delivered to the relief.' +
          (facts(p).fed
            ? ' I am the relief. It was a good one.'
            : p.desk?.includes('pear')
              ? ' It was on the desk. I have eaten it.'
              : ' He took it with him.'),
        roof: (p.people?.frida?.visited.includes('pear')
          ? 'Order B7. One pear nightly. Amended, for the roof. Delivered. I am told it is a Conference.'
          : 'Order B7. One pear nightly. Amended, for the roof. It has not got there yet.'),
        struck: 'Order B7. Struck. No pear tonight.' + (facts(p).best ? ' B. Granlund ate it, and says it was a good one.' : ''),
        kept: 'Order B7. Initialled. One pear nightly, for the door. It went up to twelve, and nobody was there.',
      })[facts(p).pear] ?? 'Order B7. One pear nightly. ' + untouched) +
      (facts(p).table ? ' There was nobody grading when I went by. They were at breakfast.' : ''),
  ],
]
// The orders he did something with tonight. G he opened, unless he went over
// it, and 12 he did not attend.
const marks = {
  1440: 'books', 1001: 'sunrise', 318: 'dancing', 87: 'car', 54: 'hire', 10: 'notices', 8: 'occupancy',
  6: 'view', 4: 'deliveries', 3: 'parcel', 2: 'lanes', B1: 'steam', B7: 'pear',
}
export const touched = (p, stop) => (stop === '12' ? true : stop === 'G' ? !over(p) : !!facts(p)[marks[stop]])
export const settledFloors = (p) => lines.map(([stop]) => stop).filter((stop) => touched(p, stop))
export const settled = (p) => settledFloors(p).length
// What the whole of it looks like, laid end to end: whichever habit led (6.6).
const manner = (p) => {
  const [habit, n] = Object.entries(p.leanings ?? {}).sort((a, b) => b[1] - a[1])[0] ?? []
  if (habit === 'key' && n >= 4) return 'A good deal of it is in his own hand. '
  if (habit === 'pencil' && n >= 4) return 'There is more red in it than there was. '
  if (habit === 'blotter' && n >= 3) return 'He has initialled it very neatly. '
  return ''
}
const numbers = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen']
export function reading(p) {
  const radio = (text) => ({ who: 'The purser’s radio', text, kind: 'npc' })
  const her = (text) => ({ who: 'Signe Lindholm', text, kind: 'npc', aloud: true })
  const done = numbers[settled(p)]
  return [
    radio(
      'Midnight, out past the breakwater. The purser turns his set up for the crossing notices. Three notes, and then a woman’s voice, live, from a desk on ten.',
    ),
    her(
      '“Lindholm. Relief, fire watch. I am reading the Night Book as it stands at midnight. Fifteen orders. I will read what was done with each, and nothing else.”',
    ),
    // The windows of that floor come on as she reads it, or they do not.
    ...lines.map(([stop, read]) => ({ ...her('“' + read(p) + '”'), floor: stop, lit: touched(p, stop) })),
    her(
      '“The round was walked properly. ' +
        manner(p) +
        (signedIn(p) || told(p) ? 'Relief appeared ' + appeared(p) + '. ' : '') +
        'Signed for the building, S. Lindholm. That is the book.”',
    ),
    { who: 'Arithmetic', text: done[0].toUpperCase() + done.slice(1) + ' of fifteen in your hand. The rest are in somebody else’s now.', kind: 'voice' },
    ...(facts(p).pledge === 'returned'
      ? [radio('“Eight windows,” the purser says, to nobody much. “When she blew, at twenty to. Eight windows went up, all over that building. Eleven years I’ve heard that horn go, and I never saw one.”')]
      : []),
    radio('The purser turns it down. Behind the boat the tower has more of its windows lit than you have ever seen from outside.'),
  ]
}
