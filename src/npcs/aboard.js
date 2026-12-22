import { stateOf } from '../dialogue.js'
import { upstairs } from '../air.js'
import { minding, riding, standing, whereabouts } from '../lift.js'
import { eleven, lampsDown, lastWaltz } from '../locks.js'
import { locations } from '../locations.js'
import { point } from '../navigation.js'
import { posts, sofa } from './posts.js'

// What Signe says about the building while she is being walked round it (bible
// 6.7). She was booked for the fire watch, and she is still doing it.
//
//   firsts   one remark a stop, said to the room as the doors open
//   backs    what she says later about what he has done there, when he walks up
//            to her: once each, instead of the line that is usually there
//   panel    what she says when he goes to choose a floor
//   leaves   what she says when she puts her initials in the Night Book
//
// Everything is said once. `progress.aboard` keeps the keys of what has been.

const heard = (progress, key) => !!progress.aboard?.includes(key)
function say(progress, key) {
  ;(progress.aboard ??= []).push(key)
}
const quieter = (s) => ['struck', 'tenants'].includes(s.facts.steam)

const kindling = '“Four thousand newspapers behind one door. That isn’t a flat, it’s kindling.”'
const firsts = {
  claims: (s) =>
    s.facts.pledge === 'returned'
      ? '“Eight windows. One light.” She is looking up at the arches. “Somebody’s still in.”'
      : '“Thirty-odd watches, all stopped at twenty to. I could have told them the time.”',
  clocking: () => '“Every card clocked in and none out. I’d like to see the muster list.”',
  reception: () => '“One key out.” She has counted the hooks from the lift. “I’d still want to know which door.”',
  rotunda: () => '“That’s my company’s crest by the gate. Nobody told me they ran trains.”',
  // Until she has been told, she shuts herself in. He may wince. She does not know why.
  skates: (s) =>
    !s.knows.signeKnows
      ? '“Liv wanted skates the whole of that winter. I said when I’d a steady job.” She pulls the lift doors to. “Go on. You’re letting the cold in.”'
      : s.met('signe', 'ask')
        ? '“Don’t tell me.” She is looking at the small boots, on their hooks. “I said I’d ask.”'
        : '“So this is the tram.”',
  executive: (s) =>
    '“I’ll stay with the lift. I wasn’t sent for.”' +
    (s.knows.box || s.facts.bell === 'silenced' ? '' : ' You are three steps out when she says the rest of it. “This is ticking, by the way.”'),
  radio: () => 'She has turned over the tag on the extinguisher. “‘All correct.’” She lets go of it. “It doesn’t say who looked.”',
  landing: () => '“I’ve paid for six hundred copies. One a flat. How many of these names are still in?”',
  promenade: () => '“Sand, on the sixth floor. Who signs for the weight?”',
  hall: (s) =>
    s.knows.papers
      ? kindling
      : '“There’s newspaper down the whole of this corridor. I’ve stood here half the night looking for who to tell.”',
  postal: () => '“A post office with no street door. Who posts anything?”',
  pool: (s) =>
    quieter(s)
      ? '“No lifebelt.” She has looked along both walls.'
      : '“That water’s steaming. Something under us is running hot.” She looks along both walls. “And no lifebelt.”',
  lobby: () => '“I know that door. You’ve had the dry side of it.”',
  tunnel: (s) =>
    s.facts.signe !== 'boiler'
      ? quieter(s)
        ? '“That’s a good sound.” You cannot hear anything. “No.”'
        : '“Listen to those pipes.” She does not get out. “I’d not stand just there, if I were you.”'
      : quieter(s)
        ? '“Hold the lift yourself a minute. I’m getting out for this one.” She is through the far door before you are.'
        : '“Listen to those pipes. No. Hold the lift yourself, I’m getting out for this one.” She is through the far door before you are.',
  // On a night when it goes to somebody there is no pear in the lift to look at.
  harvest: (s) =>
    !s.facts.pear || s.facts.pear === 'kept'
      ? '“A pear travelling alone. First class, by the look of the saucer.”'
      : s.facts.fed
        ? '“So this is where they come from.” She is looking at how many there are. “And he picks the <i>one</i>.”'
        : undefined,
}

// She says it to the room, so it hangs over the doors of the lift.
function mouth(facts, room) {
  const seated = facts.signe === 'lobby'
  const [look] = seated ? sofa : posts[room]
  const h = seated ? 0 : locations[room].doors.find((door) => door.elevator).spot.h
  return { at: point(...look, h), height: 104 * locations[room].playerScale }
}
export function arriving(progress, room, how) {
  const { facts } = progress
  // He has gone in after her, so whatever she says next, it was not quick.
  if (room === 'boiler' && facts.signe === 'boiler' && !heard(progress, 'quick')) say(progress, 'quick')
  const waiting = facts.signe === 'lobby' && room === 'lobby'
  if (facts.night || !(waiting || (how === 'ride' && riding(facts)))) return
  const s = stateOf(progress, progress.people.signe, room)
  // From the sofa it is a remark, and not a floor she has been shown.
  const stop = waiting ? 'sofa/lobby' : 'first/' + room
  if (heard(progress, stop)) return
  say(progress, stop)
  // A thing she has said already, somewhere else, is not said again.
  const text = firsts[room]?.(s)
  const key = text === kindling ? 'kindling' : room === 'lobby' ? 'sofa/lobby' : undefined
  if (!text || (stop !== key && heard(progress, key))) return
  if (key === 'kindling') say(progress, key)
  return { who: 'Signe Lindholm', text, ...mouth(facts, room) }
}

const backs = [
  [
    'kindling',
    'hall',
    (s) => s.knows.papers && s.facts.deliveries !== 'struck',
    '“Four thousand newspapers behind one door,” says Signe. “That isn’t a flat, it’s kindling.”',
  ],
  [
    'carry',
    'hall',
    (s) => s.facts.deliveries === 'struck',
    '“Somebody’s got to carry that lot down,” says Signe, of the newspapers. A man with a handcart, you tell her. Two mornings. “What man?” says Signe.',
  ],
  [
    'light',
    'hall',
    (s) => s.facts.collector === 'home',
    '“He asked me for a light to read by,” says Signe. “I’ve given him the torch. I’ve kept the matches.”',
  ],
  [
    'body',
    'postal',
    (s) => s.visited('returned'),
    (s) => ({
      line: '“One of them in there has a stamp that says NO SUCH BODY,” says Signe. “I’d like to see the rest of the set.”',
      thought: s.met('karin') ? ['Observation', 'There is a NO SUCH POST. It has been kept busy.'] : undefined,
    }),
  ],
  [
    'wet',
    'pool',
    (s) => s.met('marit', 'floated'),
    '“You’re wet,” says Signe. You tell her about the floating. She looks over the rail at the water. “I’d have put you down for two lifejackets,” she says. “One, then.”',
  ],
  [
    'nails',
    'lobby',
    (s, p) => !!p.people.sidedoor?.flags?.boardsOff && s.minutes() < lampsDown,
    '“You’ve left the nails in those,” says Signe, of the boards. “Somebody’ll come in that way and find one.”',
  ],
  [
    'h',
    'harvest',
    (s) => s.met('bengt', 'spell'),
    '“He’s got the H in,” says Signe. She can read the saucer from the lift. “Nobody gets the H in.”',
  ],
  [
    'beds',
    'promenade',
    (s) => ['struck', 'tables'].includes(s.facts.view),
    '“Is she in?” says Signe. She is in, you tell her. With every light on. “They’ll be doing the beds,” says Signe Lindholm.',
  ],
  [
    'sand',
    'promenade',
    (s) => s.met('nina'),
    '“You’ve sand in your turn-ups,” says Signe. “Is it real?” It is. “Then somebody’s carrying it up.”',
  ],
  [
    'knock',
    'landing',
    (s) => s.knows.occupancy && !['struck', 'asked'].includes(s.facts.occupancy),
    '“So who do I knock for?” says Signe. “If it goes up. I’ve six hundred flats with somebody walking about in them.”',
  ],
  ['sticks', 'landing', (s) => s.facts.eleven === 'live', '“It does, too,” says Signe. She means the lift. She has her boot in the door of it.'],
  [
    'exits',
    'radio',
    (s) => s.facts.notices === 'live' && s.facts.eleven !== 'live',
    (s) =>
      (s.met('oona', 'yours')
        ? 'Oona Niemi is writing her own, you tell her. She does not know what a building wants telling.'
        : 'What gets read out is up to the desk now, you tell her.') +
      ' “Where the exits are,” says Signe. “They never mind hearing it.”',
  ],
  [
    'bolt',
    'radio',
    (s) => s.facts.eleven === 'live',
    '“She told them there’s a bolt on the side door,” says Signe. “Eleven years of notices, and that’s the first I’d have read out myself.”',
  ],
  [
    'used',
    'radio',
    (s) => s.facts.notices === 'struck',
    '“So nobody tells them anything.” You suppose not. “Well,” says Signe. “They’re used to it.”',
  ],
  ['nobody', 'executive', (s) => s.knows.chair, '“There’s nobody there,” you tell her. “I’ve been that,” says Signe Lindholm, and holds the door.'],
  [
    'stopped',
    'executive',
    (s) => s.facts.bell === 'silenced',
    '“It’s still ticking,” says Signe, of the box on the wall. “It’s not joined to anything. Was that you?” It was. She takes her boot out of the door.',
  ],
  [
    'hook',
    'skates',
    (s) => ['struck', 'liv'].includes(s.facts.hire),
    (s) =>
      unasked(s)
        ? '“Don’t say which,” says Signe. She has looked along the hooks as far as the small ones. “They’re tiny,” she says.'
        : '“Which was hers?” says Signe. Twenty-six, you tell her. She finds it from where she is standing. “They’re tiny,” says Signe.',
  ],
  [
    'relieves',
    'skates',
    () => true,
    '“Who relieves that girl?” says Signe. Nobody, you tell her. She looks at Petra Moss for a while. “No,” she says.',
  ],
  [
    'hole',
    'rotunda',
    (s) => s.met('sylvia', 'clip'),
    (s) =>
      'She holds out her hand for the tickets, and looks at the lift lamp through one of them. ' +
      (s.visited('tickets') ? '“Eleven years of those,” says Signe.' : '“I sold her the first pair of those,” says Signe.') +
      ' “I never saw one with a hole in it.”',
  ],
  [
    'half',
    'reception',
    (s) => ['struck', 'cadence'].includes(s.facts.dancing),
    '“You get so you don’t hear it,” says Signe. “Then it stops, and half the ship’s awake.”',
  ],
  [
    'table',
    'reception',
    (s) => s.met('marta', 'table'),
    (s) =>
      'You tell her she can come through by the laundry. Märta Söderlund says the table’s cleared. “What’s she like?” ' +
      (s.met('marta', 'full') || s.met('nadia', 'guests')
        ? 'She makes up two hundred and six rooms a night, you tell her, for one guest.'
        : 'She counts, you tell her.') +
      ' “I’d get on with her,” says Signe.',
  ],
  [
    'asked',
    'clocking',
    (s) => s.met('klara', 'steward'),
    'You tell her she is asked in. “Which door?” says Signe. The pink one, you tell her. She looks along the hall at it. “I’ve the key to that,” says Signe Lindholm. “I’ll knock.”',
  ],
  [
    'print',
    'clocking',
    (s) => s.has('door-print'),
    'You show her the photograph. She does not look at the woman in it. She has put her thumb down next to the small one, on its toes. “I told her to keep behind me,” says Signe.',
  ],
  [
    'appeared',
    'claims',
    (s) => s.met('tom', 'lindholm') && !s.knows.signeMinute,
    'You tell her they have her down as suspended. “Pending what?” Appearance. She looks down at herself, as far as the boots. “Tell him I’ve appeared,” says Signe.',
  ],
  [
    'step',
    'claims',
    (s) => s.knows.signeMinute,
    'You tell her she has a minute on account. It was put by for her, in case she was kept waiting on the step. “I could have used it on the step,” says Signe.',
  ],
  // Anywhere she has the lift.
  [
    'book',
    null,
    (s) => unsigned(s).length > 0,
    '“You’ve been writing in that,” says Signe. She means the Night Book. “If it’s mine in the morning, I’d like to see what I’m getting.”',
  ],
  // In front of the sofa, if he kept the keys.
  ['up', 'sofa', (s) => s.visited('sofa'), '“Don’t get up,” says Signe. You are standing.'],
  [
    'dull',
    'sofa',
    (s) => s.minutes() >= eleven,
    '“Sixteen years I’ve watched people wait for a boat,” says Signe. “I never knew it was this dull.”',
  ],
]
function next(progress, s) {
  const seated = s.facts.signe === 'lobby' && s.room === 'lobby'
  if (!seated && !s.signe()) return
  return backs.find(([key, room, when]) => {
    if (heard(progress, key)) return false
    if (seated ? room !== 'sofa' : room !== s.room && room !== null) return false
    return when(s, progress)
  })
}
export function musing(progress, s) {
  const found = next(progress, s)
  if (!found) return
  const [key, , , said] = found
  say(progress, key)
  return typeof said === 'function' ? said(s) : said
}
// Whether she has something ready, for the name over her head.
export const ready = (progress, room) =>
  whereabouts(progress.facts) === room && !!progress.people.signe && !!next(progress, stateOf(progress, progress.people.signe, room))

// He goes to choose a floor. She is in there already, or somewhere else and
// the lift says where. The first that is true and has not been said.
const panel = [
  ['gone/step', (s) => s.facts.signeOutside, 'It is empty. She has gone round to the side door, and left the keys on your desk.'],
  ['gone/ten', (s) => upstairs(s.facts), 'It is empty. Signe is on ten, with her cap on.'],
  ['gone/landing', (s) => minding(s.facts) && standing(s.facts, 'hall', 'hall'), 'It is empty. Signe is on the landing on four, with Mr Lilja. Somebody has to be.'],
  ['quick', (s) => s.riding && s.facts.signe === 'boiler' && !s.facts.steam && s.room === 'tunnel' && !s.visited('gauge'), '“That was quick,” says Signe. She comes back up the tunnel, wiping her hands.'],
  ['fifteen', (s) => s.riding, '“Fifteen,” says Signe. She has counted the buttons. “You say where. I’ll say what’s wrong with it.”'],
  [
    'loud',
    (s, p) => s.riding && s.trust() >= 3 && !s.visited('alley') && s.minutes() < lastWaltz && s.room !== 'tunnel',
    (s) =>
      '“There’s something I want to say to you,” says Signe, “and ' +
      (quieter(s) ? 'I’d as soon nobody else heard it' : 'I want to say it somewhere loud') +
      '.” She is looking at the button for B1.',
  ],
  [
    'under',
    (s, p) => s.riding && s.trust() >= 2 && !s.facts.steam && !heard(p, 'first/tunnel') && !heard(p, 'loud') && s.room !== 'tunnel',
    '“What’s under the lobby?” says Signe. A boiler, you tell her. It has never been on the round. “It’s on mine.”',
  ],
  [
    'half past',
    (s) => s.riding && s.trust() >= 4 && s.minutes() >= lastWaltz && s.minutes() < lampsDown,
    '“I’ll want half past to myself,” says Signe. “There’s a thing I never finished.”',
  ],
]
export function called(progress, room, west) {
  const { facts } = progress
  if (facts.night || facts.nightKeys !== 'signe' || !facts.signe) return
  const s = { ...stateOf(progress, progress.people.signe, room), riding: riding(facts) }
  // Eight has two pairs of doors, and she is at the other one.
  if (west && s.riding) {
    if (heard(progress, 'west')) return
    say(progress, 'west')
    return '“Wrong end,” says Signe Lindholm, from along the landing. She holds the doors until you have come round.'
  }
  const found = panel.find(([key, when]) => !heard(progress, key) && when(s, progress))
  if (!found) return
  const [key, , said] = found
  say(progress, key)
  return typeof said === 'function' ? said(s) : said
}

// The Night Book (5.2). He settles a line and she puts her initials to it, as
// the incoming porter, and says one thing. She never refuses to. It is her
// building in the morning. Three of the fifteen are a fire watch's business,
// and settling those the way she would is worth her good opinion.
const orders = [
  ['3', 'parcel', 'Parcel for the Night Manager: return by hand.'],
  ['B1', 'steam', 'Hold steam at Gala pressure until the dancing stops.'],
  ['B7', 'pear', 'One pear nightly, for the door.'],
  ['2', 'lanes', 'Lanes to remain open until the last guest has bowled.'],
  ['4', 'deliveries', 'Deliveries for the Collector.'],
  ['6', 'view', 'Tables to be kept laid. The view to be kept.'],
  ['8', 'occupancy', 'Maintain the appearance of occupancy.'],
  ['10', 'notices', 'Notices to be read as recorded.'],
  ['12', 'bell', 'Night porter to attend at 23:39.'],
  ['54', 'hire', 'Skates no. 26 out. Hire not closed.'],
  ['87', 'car', 'Hold the last car for the company’s traveller.'],
  ['318', 'dancing', 'Dancing to continue until the owners retire.'],
  ['1001', 'sunrise', 'Sunrise postponed until further notice.'],
  ['1440', 'books', 'One minute outstanding. Books for Gala night cannot close.'],
]
const fair = { B1: ['struck', 'tenants'], 4: ['struck'], 8: ['struck', 'asked'] }
const mark = {
  struck: 'Your line is through it. She puts S.L. at the end of the line.',
  kept: 'Your initials are beside it. She puts hers underneath.',
}
// She was given the wool and told nothing, and said she would ask (54). Until
// she has it from him, or from the telephone, she does not want to know.
const unasked = (s) => s.met('signe', 'ask') && !s.met('signe', 'inside') && !s.knows.signeHeard
const unread54 = (what) => [what, '“Don’t read me that one,” says Signe. She initials it with her thumb over the number. “I said I’d ask.”']
const leaves = {
  3: {
    returned: (s) => [
      'It is signed for, in your hand.',
      s.facts.eleven === 'settlement'
        ? '“So that was the parcel,” says Signe. That was the parcel, you tell her. She thinks about it. “And they’d <i>posted</i> it to you.”'
        : '“What was in it?” A list of jobs that do not exist, you tell her. Yours was at the top. “And they’d <i>posted</i> it to you,” says Signe.',
    ],
  },
  B1: {
    kept: [mark.kept, '“I’ve sailed with a wedge,” says Signe. “You want to be ashore the day it comes out.”'],
    struck: [mark.struck, '“You can hear the lift now,” says Signe. “I’d thought it was new.”'],
    tenants: [
      'You have written over it: <i>Steam for the tenants.</i> She puts S.L. after the last word.',
      '“Then somebody’ll ring down to say it’s too warm,” says Signe. “That’s how you’ll know it got there.”',
    ],
  },
  B7: {
    kept: [mark.kept, '“‘For the door,’” she reads. “That’s me, from tomorrow.” She thinks about it. “I’d sooner have a cheese roll.”'],
    relief: (s) =>
      s.facts.fed
        ? ['You have written <i>relief</i> where it said <i>door</i>.', '“Received,” says Signe, and writes that in as well.']
        : [
            'You have written <i>relief</i> where it said <i>door</i>.',
            s.carrying('pear')
              ? '“Where is it, then?” says Signe. You are holding it.'
              : s.left('pear')
                ? '“Where is it, then?” says Signe. On your desk, you tell her. In the lobby.'
                : '“Where is it, then?” says Signe. You do not say anything. She looks at your lapel, for crumbs.',
          ],
    roof: [
      'You have written <i>roof</i> where it said <i>door</i>.',
      '“Who’s on the roof?” A woman with a greenhouse, you tell her. She counts moths. “Does she want relieving?” says Signe.',
    ],
    struck: (s) => [
      mark.struck,
      '“What did he say?” says Signe. He said, what do I do at half past. ' +
        (s.facts.best ? 'Then he had it himself, you tell her. “Good,” says Signe.' : 'She has initialled it already. She looks at it. “And what does he?”'),
    ],
  },
  2: {
    kept: ['The union’s initials are beside it, and then yours. She puts hers under both.', '“It’s getting to be a list,” says Signe.'],
    struck: [
      mark.struck,
      '“Did he get his last ball?” It came back up, you tell her. He did not pick it up. “No,” says Signe.',
    ],
    won: ['You have copied the minute in beside it. Closed by the committee. Two for, none against.', '“Two for,” she reads. “I’d have made it three.”'],
  },
  4: {
    kept: [mark.kept, '“You’re building that man a chimney,” says Signe.'],
    struck: [mark.struck, '“Then it’ll only burn the once,” says Signe.'],
    'read-first': [
      'You have written <i>to be read first</i> after it. She puts S.L. after that.',
      '“From the bottom?” From the bottom, you tell her. “How long will that take him?” Eleven years, you suppose, if he keeps up. “I’ll look in,” says Signe.',
    ],
  },
  6: {
    kept: [mark.kept, '“So the sun goes on going down.” It does, you tell her. All night. “I’ve seen it do that,” says Signe. “It’s quicker.”'],
    struck: [
      mark.struck,
      '“What can they see now?” The harbour, you tell her. The boats. “We used to charge extra for that,” says Signe.',
    ],
    tables: [
      'Your line is through the second half of it. She puts S.L. after the first.',
      '“We kept ours laid,” says Signe. “You turn the cups over, that’s all. So they don’t slide.”',
    ],
  },
  8: {
    kept: [
      mark.kept,
      '“So there’s somebody walking about in every flat that’s empty,” says Signe, “and I’m to knock on the lot of them.” She blots it. “I’ll want better boots.”',
    ],
    struck: [mark.struck, '“Good,” says Signe. “If I’m knocking on a door I want to know who’s answering.”'],
    asked: [
      'You have written <i>Footsteps on request</i> over it.',
      '“For anybody who can’t sleep,” she reads. “Without somebody up.” She holds the pen over it a moment longer than the others. “I’d have asked for that,” says Signe. “The first winter.”',
    ],
  },
  10: {
    kept: [mark.kept, '“I never once heard a recording tell anybody where the door was,” says Signe.'],
    struck: [
      mark.struck,
      '“Then how do I tell them?” says Signe. “If it goes up.” You had not thought of that. She writes BELL in the margin, and puts a ring round it.',
    ],
    live: [
      'You have written <i>live, by the desk</i> over the end of it.',
      '“So if there’s a fire she can say which floor,” says Signe. She has initialled it before you have let go of the pencil.',
    ],
  },
  12: {
    silenced: [
      'You have not written anything beside that one. You tell her about the wire.',
      '“What did it do?” It rang, you tell her. Every night, at 23:39. “What for?” So that you would come. “And did you?” Four thousand and seventeen times. She initials the space. “I knocked the once,” says Signe.',
    ],
  },
  54: {
    // She does not know whose they were until he has told her, or she has asked.
    kept: (s) =>
      unasked(s)
        ? unread54(mark.kept)
        : s.knows.signeKnows
          ? [mark.kept, '“She’s nineteen,” says Signe. “She’s in Gothenburg. She’s got a print shop.” She initials it harder than she needs to. “She’s not out on the ice, Elias.”']
        : [mark.kept, '“Eleven years,” says Signe. “I’d want a word with the mother.”'],
    struck: (s) =>
      unasked(s)
        ? unread54('You have signed them in yourself, with the time beside it.')
        : s.knows.signeKnows
          ? ['You have signed them in yourself, with the time beside it.', '“I’d have liked to do that,” says Signe.']
        : ['You have signed them in yourself, with the time beside it.', '“Somebody’s mother will have had a letter about those,” says Signe. She initials it.'],
    liv: [
      'It says <i>signed in by the hirer, by trunk call</i>.',
      '“She’ll talk to the <i>ice rink</i>,” says Signe Lindholm. She initials it very neatly, and puts the date.',
    ],
  },
  87: {
    kept: [mark.kept, '“We held a boat once for a man’s hat,” says Signe. “He got the hat.”'],
    struck: [mark.struck, '“You’ve stopped holding it,” says Signe. “You’ve not sent it anywhere.” She looks for the rest of the sentence. “It’ll just be stood there, then. With the lights on.”'],
    running: [
      'It says <i>amended</i>, and there is a page gone from the back. You tell her what was on it.',
      '“Half past, for the twenty to,” says Signe. “That’s a <i>connection</i>. We used to write to head office and ask for one of those.”',
    ],
  },
  318: {
    kept: [mark.kept, '“‘Until the owners retire,’” she reads. “Has anybody rung them?”'],
    struck: [
      mark.struck,
      '“They’ll be stood about up there with their coats on,” says Signe. “Somebody ought to tell them it was a nice evening.”',
    ],
    cadence: [
      'You have not written anything beside that one. You tell her about the piano.',
      '“How did you stop them?” You finished the tune, you tell her. “Is that all it wanted?” says Signe.',
    ],
  },
  1001: {
    kept: [mark.kept, '“No morning,” says Signe. “I’m on till morning. You might have said.”'],
    notice: [
      'You have written <i>notice given</i> beside it.',
      '“It said good morning to me,” says Signe. “I looked at my watch.” She initials it, and does not say anything else for a moment. “There’s people set their clocks by that, Elias.”',
    ],
    struck: [mark.struck, '“So there’ll be a morning,” says Signe. “I’ve only ever worked the one night here. It’s still going.”'],
  },
  1440: {
    kept: [mark.kept, '“One minute,” says Signe. “Eleven years, and nobody’s found it.” She blots it. “Where did they look?”'],
    struck: [mark.struck, '“It was a minute,” says Signe. “I was stood in it.” She initials it all the same.'],
    closed: [
      'CLOSED, in copperplate, and the time. She puts S.L. after that.',
      '“So that’s what he’d been sat on,” says Signe. “I’ve known men make more fuss getting up off less.”',
    ],
  },
}
// The lines he has settled that have not got her initials yet. If Liv signed
// for the skates herself he keeps his thumb over that one, until Signe knows
// and Liv has got as far as signing.
export const unsigned = (s) =>
  orders.filter(([floor, fact]) => {
    const how = s.facts[fact]
    return leaves[floor][how] && s.initialled(floor) !== how && !(how === 'liv' && (!s.knows.signeKnows || s.facts.call === 'open'))
  })
export const settles = (floor, how) => !!fair[floor]?.includes(how)
export function initial(progress, floor, how) {
  if (progress.initials?.[floor] === how) return
  ;(progress.initials ??= {})[floor] = how
  if (settles(floor, how)) progress.trust = (progress.trust ?? 0) + 1
}
// She turns to the next one.
export function turn(progress, s) {
  const [order] = unsigned(s)
  if (!order) return
  const [floor, fact] = order
  // The page is what it says now. Something may be eaten, or told, tomorrow.
  const leaf = leaves[floor][s.facts[fact]]
  const [what, line] = typeof leaf === 'function' ? leaf(s) : leaf
  progress.leaf = { direction: '<b>' + floor + '</b>. <i>' + order[2] + '</i> ' + what, line, first: !Object.keys(progress.initials ?? {}).length }
  initial(progress, floor, s.facts[fact])
}
