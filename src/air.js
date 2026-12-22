import { bell, lampsDown } from './locks.js'

// Eleven o'clock. Three notes go out from ten on every loudspeaker, and after
// them whatever has been arranged by then (bible 5.4). `facts.reader` is who
// said they would stand at the microphone. `facts.eleven` is what went out:
//   correction  they heard that she came, and who kept her out
//   notice      they heard that she came, and nobody said who
//   forgery     they heard a knock he made himself, or a face he never saw
//   settlement  they heard the rest of the terms, and who has been in charge
//   live, silence, tape

// Signed for, or signed again later with three proofs beside it.
export const cleared = ({ facts, knows }) =>
  ['evidence', 'witnesses'].includes(facts?.strikeReport) || !!knows?.corroborated
// Anything on the sheet that says there was somebody there.
export const amended = (s) => cleared(s) || s.facts?.strikeReport === 'partial'
// She has gone up to ten to read it, and is not on the fourth floor until the
// lamp is out.
export const upstairs = (facts) =>
  facts.reader === 'signe' && !facts.night && (facts.eleven !== 'correction' || facts.air === 'live')
// He said it himself, and the building knows his voice.
export const byHim = (s) => s.facts.eleven === 'correction' && s.facts.reader !== 'signe'
export const byHer = (s) => s.facts.eleven === 'correction' && s.facts.reader === 'signe'

export function notices({ facts }) {
  if (['correction', 'notice', 'forgery', 'settlement'].includes(facts.eleven)) return facts.eleven
  if (facts.reader === 'signe') return 'correction'
  if (facts.notices === 'live') return 'live'
  // He was written in against eleven o'clock, and she kept it open for him.
  if (facts.reader === 'elias') return 'silence'
  return facts.eleven === 'silence' || facts.notices === 'struck' ? 'silence' : 'tape'
}

// The lift only ever rang for him from twelve. After a correction the people
// who were at the fire ring for the porter, until he has been to see them.
// Bengt is seven floors down with his pears, and only got the tune of it.
const rang = [
  ['olaf', 'B7'],
  ['ivar', 'G'],
  ['lennart', '2'],
  ['karin', '3'],
  ['frida', '8'],
  ['sylvia', '87'],
  ['marta', '318'],
]
// He read them the settlement and told them to bring it to him, and these are
// the people who had something they had been waiting to ask. Nobody rings about
// what he has already settled, or from behind a door that has shut.
const asking = [
  ['magnus', 'G'],
  ['dag', 'G'],
  ['nora', '3'],
  ['rolf', '6', (facts, minutes) => minutes < lampsDown],
  ['nina', '6'],
  ['sylvia', '87', (facts) => !facts.car],
  ['nadia', '318'],
  ['klara', '1001', (facts) => !facts.sunrise],
]
export const invited = ({ facts }) => facts.eleven === 'settlement' && facts.said === 'bring'
const floors = (facts, people, minutes = 0) => [
  ...new Set(
    (invited({ facts }) ? asking : rang)
      .filter(([id, , still]) => !people?.[id]?.heard && (!still || still(facts, minutes)))
      .map(([id, floor]) => (id === 'frida' && facts.frida ? 'B7' : floor)),
  ),
]
export function ringing({ facts, people, minutes = 0 }) {
  return (facts.eleven === 'correction' || invited({ facts })) && !facts.night && minutes < bell ? floors(facts, people, minutes) : []
}
export const count = (facts) => {
  const all = floors(facts)
  return all.join('. ') + '. ' + (['One', 'Two', 'Three', 'Four', 'Five', 'Six'][all.length - 1] ?? 'Seven') + ' floors, and one ' + (invited({ facts }) ? 'of you.' : 'porter.')
}

// Where he was standing when she read it.
const heard = {
  lobby: ['Magnus Falk', '“Yes, m—” He stops, and writes it down.'],
  linen: ['Märta Söderlund', 'Her foot comes off the mangle at “relief”, with a sheet half through it.'],
  jazz: ['Selma Vale', 'It has cut her recording off in the middle of a word. At her table she finishes the word, without any sound.'],
  bowling: ['Lennart Fors', 'He writes something on the back of the score card. Then he looks at the clock, and writes that.'],
  security: ['Dag Nordin', 'On every monitor he has, somebody has stopped walking and is looking at the ceiling.'],
  barrels: ['Olaf Brandt', 'He puts his palm flat on the nearest barrel, and keeps it there until she has finished.'],
  sorting: ['Karin Stål', 'She writes the time in her day book, and leaves a line under it.'],
  rotunda: ['Sylvia Håkansson', 'She looks at her watch. “To the minute,” she tells the floor.'],
  hall: ['Observation', 'There is a dent in the wainscot the size of the end of a brass pen. She made it tonight, to show you how it went.'],
  studio: ['Observation', 'She has her cap on, and is reading it to the clock. Nobody has told Oona Niemi she can sit down again.'],
}
const anywhere = ['Attention', 'Somewhere on this floor a tap is turned off, so as to hear the rest.']
const voices = ['Observation', 'Attention']

// Signe Lindholm reads it. She does what she did at the side door, and this
// time somebody comes.
export function airPage(progress, room) {
  const { facts } = progress
  const [who, text] = heard[room] ?? anywhere
  const her = (text) => ({ who: 'Signe Lindholm', text, kind: 'npc', aloud: true })
  const voice = (who, text) => ({ who, text, kind: 'voice' })
  return [
    {
      who: 'Every loudspeaker',
      text: 'Three notes. Then, close to the microphone, somebody knocks on a door. Two short. A chair goes back. One long, and the door is open before it has finished.',
      kind: 'npc',
    },
    her(
      '“Good evening. This is a correction. On strike night the relief came to the side door, at twenty to midnight, and knocked. The night porter was on the inside of it, and kept it shut. That is Elias Vale, and he has signed for it. The relief is Lindholm. It’s spelled the way it sounds.”' +
        (facts.strikeReport === 'witnesses' ? ' Paper. “My daughter was with me. She has signed as well.”' : ''),
    ),
    her('A pause, as long as it takes to turn over a page with nothing on the back. “I will say that again.”'),
    { who, text, kind: voices.includes(who) ? 'voice' : 'npc' },
    voice('Attention', 'The first time, they were only finding out that there was somebody talking.'),
    voice('Instinct', 'That door opened.'),
    { who: 'The lift', text: 'It rings. Once, a long way down. Then again, higher up, and then higher than that. That is not how twelve does it.', kind: 'npc' },
    voice('Arithmetic', count(facts)),
  ]
}
