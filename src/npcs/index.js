import { point } from '../navigation.js'
import { signe } from './signe.js'
import { createSigne } from './signe-model.js'
import { landing } from './torsten.js'
import { residents, visits } from './residents.js'
import { scripts } from './night.js'
import { remarks } from './eleven.js'
import { musing } from './aboard.js'
import { pipes, posts, sofa } from './posts.js'
import { standing } from '../lift.js'
import { locations, stops } from '../locations.js'

// Positions use the same projected units as room exits. The spot is the
// player's stopping point. The look point anchors the NPC's feet.
export const cast = [
  {
    ...signe,
    room: 'hall',
    spot: point(348, 476),
    look: point(284, 461),
    height: 104,
    model: createSigne,
    // Until the report is settled, and whenever Mr Lilja has to be minded.
    away: (facts) => !standing(facts, 'hall', 'hall'),
  },
  // Outside his own front door, between hers and yours, once his minute is over.
  { ...landing, room: 'hall', spot: point(462, 424), look: point(412, 397), height: 104 },
]
// A resident with a scene keeps the model and the routine they already had.
// The same object is in both lists, so a room builds each person once.
for (const person of residents) {
  const script = scripts[person.name]
  if (!script) continue
  const { at, elsewhere, ...scene } = script
  cast.push(Object.assign(person, scene, { spot: point(...at), height: 104 * locations[person.room].playerScale }))
}
// The cast has everybody once. Whoever goes to another room is there as well,
// from the time they have left their own.
for (const person of visits) {
  const { at, elsewhere, ...scene } = scripts[person.name]
  const { at: there, ...rest } = elsewhere[person.room]
  Object.assign(person, scene, rest, { spot: point(...there), height: 104 * locations[person.room].playerScale })
}
// Everywhere else Signe is to be found. It is the same person with the same
// memory every time, and never in two places: a room builds its own of her,
// because it takes its people with it when he leaves it.
const post = (at, room, [look, spot, facing], h = 0) => ({
  ...signe,
  role: at === 'lobby' ? 'Relief porter, by appointment' : 'Incoming night porter',
  title: at === 'boiler' ? 'The man at the corner' : at === 'lobby' ? 'Booked till eight' : 'The night round',
  room,
  look: point(...look, h),
  spot: point(...spot, h),
  yaw: facing,
  height: 104 * locations[room].playerScale,
  model: createSigne,
  away: (facts) => !standing(facts, at, room),
})
export const rides = [
  ...stops.map(([, room, , lift]) => post('lift', room, posts[room], lift.spot.h)),
  post('lobby', 'lobby', sofa),
  post('boiler', 'boiler', pipes),
]
// What each of them says about eleven o'clock.
for (const person of [...cast, ...visits, ...rides]) {
  person.remark = remarks[person.id]
  person.portrait ??= '/portraits/' + person.id + '.webp'
}
// And what Signe says about the floor she is on.
for (const person of [...cast, ...rides]) if (person.id === 'signe') person.musing = musing
const byRoom = new Map()
for (const person of [...cast, ...visits, ...rides]) {
  const people = byRoom.get(person.room) ?? []
  people.push(person)
  byRoom.set(person.room, people)
}
export const peopleIn = (room) => byRoom.get(room) ?? []
// Where somebody is to be found: on their mark, or as far round as they have
// walked, or wherever they have sat down.
export const stance = (person) => {
  if (person.seat?.when()) return person.seat
  const { x, y } = person.now ?? person.look
  return { x, y, height: person.height }
}
export function personAt(room, x, y) {
  return peopleIn(room).find((person) => {
    const at = stance(person)
    return Math.abs(x - at.x) < person.height * 0.2 && y >= at.y - at.height && y <= at.y + 4
  })
}
