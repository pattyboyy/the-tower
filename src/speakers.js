import { cast } from './npcs/index.js'

// The dancers share a conversation, as do the passengers and the people
// speaking from the quay. Follow only names already printed on the page.
export const portraits = new Map([
  ...cast.map(({ name, portrait }) => [name, portrait]),
  ['Ludvig Bergman', '/portraits/ludvig.webp'],
  ['Ida Vale', '/portraits/ida.webp'],
  ['Your father', '/portraits/keeper.webp'],
  ['The purser', '/portraits/purser.webp'],
  ['The man at the hut', '/portraits/hut.webp'],
])

const roles = new Map(cast.map(({ name, role }) => [name, role]))
for (const person of cast) if (person.partner) roles.set(person.partner, person.role)

export function speakerPortrait(passages, shown) {
  // A thought following a reply leaves the last face in view.
  // An anonymous voice or a description never reveals a name early.
  for (let i = shown - 1; i >= 0; i--) {
    const { who, kind } = passages[i]
    if (kind !== 'npc') continue
    const src = portraits.get(who)
    if (src) return { name: who, src, role: roles.get(who) }
    return undefined
  }
}

// Only prepare people with a contact in this room. The ballroom pair share
// one contact, but the second face still waits for the second speaker.
export function preparePortraits({ name, partner }) {
  const images = new Map()
  for (const who of [name, partner]) {
    const src = portraits.get(who)
    if (!src) continue
    const image = new Image()
    images.set(src, image)
    image.fetchPriority = 'low'
    image.src = window.roomArt ? window.roomArt(src) : src
    // Let the walk to the speaker cover decoding. Failure must never block a turn.
    image.decode?.().catch(() => images.delete(src))
  }
  return images
}

// Start these alongside the destination painting. A change of course
// releases the unused set with its room. New arrivals are handled by label().
export function prepareRoomPortraits(people, facts) {
  const prepared = new Map()
  for (const person of people) {
    if (!person.away?.(facts)) prepared.set(person, preparePortraits(person))
  }
  return prepared
}
