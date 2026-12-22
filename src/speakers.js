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
