import { upstairs } from './air.js'
import { trust } from './items.js'
import { situation } from './locks.js'
import { locations } from './locations.js'

// Where Signe is (bible 6.7). With the keys she works the lift, and stands at
// its doors on whatever floor he has taken it to. Two facts say where:
//   facts.signe  hall, until he has settled the report and left the landing
//                lift, at the doors of it
//                car, inside with the doors shut, so as not to overhear
//                boiler, where she gets out unasked
//                lobby, if he kept the keys: beside a sofa, with her card
//   facts.lift   the room the lift is standing in
// They change only when he goes through a door, rings for the lift or finishes
// talking to somebody. The report hands her the keys in the middle of her own
// sentence, and she is not to leave before the end of it.
//
// While Mr Lilja is on the landing without a key, somebody stands there with one.
export const minding = (facts) => !!facts.minute && facts.collector !== 'home'
// Whether there is still something for her on the boiler floor.
const below = (p) =>
  !p.facts.steam || (trust(p) >= 3 && !p.people?.signe?.visited.includes('alley'))
// `how` is 'ride' when he has just come out of the lift, 'ring' when he has
// called it to him, and nothing when he came in by any other door.
export function place(progress, room, how) {
  const { facts } = progress
  if (how) facts.lift = room
  if (facts.night || !facts.nightKeys) return
  if (facts.nightKeys !== 'signe') return void (facts.signe = 'lobby')
  // From the landing, or from the sofa, she goes to the lift on that floor.
  if (!how && ['hall', 'lobby'].includes(facts.signe ?? 'hall')) facts.lift = facts.signe ?? 'hall'
  // She went up to ten in it, whatever she was looking at when he asked her.
  if (upstairs(facts)) return void (facts.signe = 'lift')
  // Once he has a key she only goes along to look at him when she is on four.
  // From the bell on she holds the lift, unless he has claimed a minute and
  // brought her to the landing in it.
  const along = facts.minute && room === 'hall' && facts.lift === 'hall'
  if (progress.beats?.includes('bell') ? along && facts.held === 'open' : minding(facts) || along)
    return void (facts.signe = 'hall')
  const down = locations[room].floor === 'B1'
  // She stays down there for as long as he does, or until he rings.
  if (facts.signe === 'boiler' && down && how !== 'ring') return
  if (how === 'ride' && down && !facts.signeOutside && below(progress)) return void (facts.signe = 'boiler')
  // On fifty-four they talk about her daughter, and she does not know yet.
  facts.signe = facts.lift === 'skates' && !progress.knows?.signeKnows ? 'car' : 'lift'
}
// The room she is to be found in, or null.
export function whereabouts(facts) {
  if (facts.signeOutside || upstairs(facts)) return null
  const at = facts.signe ?? 'hall'
  return at === 'lift' ? (facts.lift ?? 'hall') : at === 'car' ? null : at
}
export const standing = (facts, at, room) => (facts.signe ?? 'hall') === at && whereabouts(facts) === room
// She works the lift, wherever it is, and has not gone anywhere without it.
export const riding = (facts) =>
  facts.nightKeys === 'signe' && ['lift', 'car', 'boiler'].includes(facts.signe) && !facts.signeOutside && !upstairs(facts)

// 23:38 to 23:39, said by the lift (5.5, steps 1 and 2). There is nobody to
// talk to for most of it, so the lift speaks, then Signe if she is in it,
// then the bell, then every voice he has, quietest first.

// Where she is when the lamps dip.
export function signeAt(progress) {
  const facts = progress.facts ?? {}
  if (facts.signeOutside) return 'step'
  if (!facts.nightKeys) return 'hall'
  return facts.nightKeys === 'elias' ? 'lobby' : 'lift'
}
const pear = (s) =>
  s.facts.pear === 'struck'
    ? 'No pear on twelve tonight. You saw to that.'
    : s.facts.pear === 'relief'
      ? s.has('pear')
        ? 'The pear is in your hand, and it is not for you.'
        : 'The pear went to the relief. Nobody has sent another.'
    : s.facts.pear === 'roof'
      ? s.has('pear')
        ? 'The pear is in your hand, and it is for the roof.'
        : 'The pear went up to the roof. Good. Somebody up there knows what to do with one.'
      : 'There’s a pear on twelve.'
export function bellPage(progress, again = false) {
  const s = situation(progress)
  const quiet = s.facts.bell === 'silenced'
  const where = signeAt(progress)
  const turned = !!progress.thoughts?.['return-by-hand']?.worn
  // Memory has stopped leaving out the end of it.
  const whole = progress.thoughts?.['arvids-boy']?.worn ? ' You had already heard her. You looked at the bell so as to have been looking at something.' : ''
  const lift = (text) => ({ who: 'The lift', text, kind: 'npc' })
  const voice = (who, text) => ({ who, text, kind: 'voice' })
  const passages = [
    lift(
      again
        ? quiet
          ? 'The stroke you were hearing finishes. The lamps dip again, and the lift is still standing open.'
          : 'The hammer comes down the last inch. The bell finishes its stroke, the lamps dip again, and the lift is still standing open.'
        : 'The lamps dip, on whatever floor this is. The lift arrives without having been called.',
    ),
  ]
  if (where === 'lift')
    passages.push({
      who: 'Signe Lindholm',
      text: again
        ? '“Well?” She has kept her boot against the door the whole minute.'
        : '“That’ll be yours.” She has her boot against the door, and she is not looking at the bell.',
      kind: 'npc',
      aloud: true,
    })
  else if (!again)
    passages.push(
      lift(
        where === 'step'
          ? 'Nobody is holding the door. She went round at half past, and left the keys on your desk.'
          : where === 'lobby'
            ? 'Nobody is holding the door. The keys are on your belt, and the relief is in the lobby, beside a sofa, with her appointment card.'
            : 'Nobody is holding the door. The keys are on your belt, and the relief is still on the fourth floor, with her appointment card.',
      ),
    )
  if (!again)
    passages.push(
      lift(
        quiet
          ? 'Nothing rings. The wire is off the hammer on twelve. You hear it all the same, on the stroke, where you have kept it for four thousand and seventeen nights.'
          : 'The bell on twelve rings, as it has rung four thousand and seventeen times.',
      ),
    )
  passages.push(
    lift(
      'Fifteen buttons. Two are lit. <b>12</b>, ' +
        (quiet ? 'because that is where you go at this hour. ' : 'because you have been rung for. ') +
        '<b>G</b>, ' +
        (where === 'step' ? 'because somebody is knocking.' : 'because it is your desk, and the side door is beside it.'),
    ),
  )
  const duty = voice('Duty', turned ? 'A porter opens to the relief. That is the job.' : 'Twelve.')
  if (again) passages.push(voice('Arithmetic', 'That was the minute. It is spent. Two buttons, still.'), duty)
  else
    passages.push(
      voice('Arithmetic', 'One minute. Two buttons. You have done harder sums.'),
      voice('Appetite', pear(s)),
      voice('Composure', 'Whichever it is, press it as if you meant to.'),
      voice(
        'Memory',
        (where === 'step' || whole
          ? 'Eleven years ago tonight you were at the desk when the knock came, and you looked at the bell.'
          : 'Eleven years ago tonight you were at the desk, and you looked at the bell.') + whole,
      ),
      voice('Instinct', 'Down.'),
      duty,
    )
  return { passages, where }
}
