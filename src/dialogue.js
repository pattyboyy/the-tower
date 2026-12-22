import { bare, carrying, give, has, level, made, outfit, pickUp, proved, setDown, take, trust, wear, wearing } from './items.js'
import { whereabouts } from './lift.js'
import * as mind from './thoughts.js'

// Conversations store only stable IDs and facts. Text, odds and available
// answers are evaluated against the current save, even after a trip away.
// With `crit`, a double one always misses and a double six always lands.
// `crit` may be 'low' for the one check where a double one is only a low roll.
const lands = (a, b, stat, difficulty, crit) =>
  crit && a + b === 12 ? true : crit === true && a + b === 2 ? false : a + b + stat >= difficulty
export function odds(stat, difficulty, crit = false) {
  let wins = 0
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (lands(a, b, stat, difficulty, crit)) wins++
  return Math.round((100 * wins) / 36)
}

// The ladder in the rules. A number between two rungs takes the lower name,
// and the Door, at 18, reads as what it looks like at a quarter past ten.
const ladder = [
  [17, 'Impossible'],
  [15, 'Severe'],
  [13, 'Hard'],
  [11, 'Medium'],
  [9, 'Easy'],
  [0, 'Trivial'],
]
export const tier = (difficulty) => ladder.find(([least]) => difficulty >= least)[1]
// A passive check has no dice: the level of the voice against 1, 2 or 3.
export const passive = ['', 'Easy', 'Medium', 'Hard']

export function rollCheck(stat, difficulty, random = Math.random, crit = false) {
  const die = () => 1 + Math.floor(random() * 6)
  const a = die(),
    b = die()
  return { a, b, stat, pass: lands(a, b, stat, difficulty, crit) }
}

// What a line, a condition or a modifier may ask about the night so far, and
// about the room it is said in, when it is said in one.
export function stateOf(progress, memory = { visited: [], rolls: {}, flags: {} }, room) {
  progress.facts ??= {}
  progress.people ??= {}
  progress.read ??= []
  progress.rolls ??= {}
  outfit(progress)
  // Signe is in the room with the keys, and near enough to hear.
  const signe = () =>
    !!room && progress.facts.nightKeys === 'signe' && !!progress.facts.signe && whereabouts(progress.facts) === room
  return {
    room,
    signe,
    // From trust 3 she says what she thinks in front of people (bible 6.7).
    partner: () => signe() && trust(progress) >= 3,
    // The Night Book: what she has put her initials to, and the page it is open at.
    initialled: (floor) => progress.initials?.[floor],
    leaf: () => progress.leaf,
    // She has been somewhere in the lift with him.
    rode: () => !!progress.aboard?.some((key) => key.startsWith('first/')),
    // Nobody has said anything yet but hello.
    opening: () => false,
    flags: memory.flags,
    facts: progress.facts,
    knows: progress.knows,
    saw: (id) => progress.read.includes(id),
    passed: (id) => progress.rolls[id]?.pass === true,
    visited: (key) => memory.visited.includes(key),
    checked: (key) => !!memory.rolls[key],
    met: (who, key) => (key ? !!progress.people[who]?.visited.includes(key) : !!progress.people[who]),
    morale: () => progress.morale,
    health: () => progress.health,
    minutes: () => progress.minutes,
    carrying: (item) => carrying(progress, item),
    free: () => progress.hands.length < 2,
    wearing: (item) => wearing(progress, item),
    has: (item) => has(progress, item),
    left: (item) => (item ? progress.desk.includes(item) : progress.desk.length > 0),
    voice: (name) => level(progress, name),
    trust: () => trust(progress),
    lent: () => progress.lent ?? 0,
    // What went out on every loudspeaker at eleven, once it has.
    aired: () => (progress.beats?.includes('eleven') ? (progress.facts.eleven ?? 'tape') : undefined),
    proofs: () => proved(progress).length,
    // One of them was made on ten, and nobody has noticed yet.
    made: () => made(progress),
    // On his mind: worn in, or still being turned over (6.5).
    worn: (thought) => mind.worn(progress, thought),
    minds: (thought) => mind.carried(progress, thought),
    // Whether it could still come up tonight.
    might: (thought) => mind.open(progress, thought),
    // The minute at which the next of them will be halfway, or worn in.
    ripe: () => mind.ripe(progress),
    leaning: () =>
      Object.entries(progress.leanings ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0],
    leans: (habit) => progress.leanings?.[habit] ?? 0,
  }
}

// A check adds the level of the voice it names, whatever on his mind bears on
// that voice, and every modifier that applies. Each has a name, and the name
// is shown before the dice.
export function tally(check, progress, state) {
  const parts = []
  const voice = check.voice ? bare(progress, check.voice) : 0
  if (voice) parts.push([check.voice, voice])
  if (check.voice) parts.push(...mind.sway(progress, check.voice))
  for (const [amount, label, when] of check.mods ?? []) {
    if (when && !when(state)) continue
    const value = typeof amount === 'function' ? amount(state) : amount
    if (value) parts.push([label, value])
  }
  const base = progress[check.stat]
  return { base, parts, total: base + parts.reduce((sum, [, n]) => sum + n, 0) }
}
// Checks written before voices existed keep their plain arithmetic.
const critical = (check) => (check.voice || check.mods || check.white ? (check.low ? 'low' : true) : false)

// What the journal keeps of somebody: the entry of the last page that had one.
export function noteOn(person, progress) {
  const memory = progress.people[person.id]
  const note = person.nodes[memory?.entry]?.entry
  if (typeof note !== 'function') return note
  // As it was said to him then. What he has done since does not rewrite it.
  const heard = memory.visited.slice(0, memory.visited.indexOf(memory.entry) + 1)
  return note(stateOf(progress, { ...memory, visited: heard }))
}
export function conversation(person, progress, random = Math.random) {
  const { id, nodes } = person
  progress.people ??= {}
  const memory = (progress.people[id] ??= { visited: [], rolls: {}, flags: {} })
  const state = stateOf(progress, memory, person.room)
  // What the last step put in his hands or took out of them. Not saved.
  let news = []
  // What his own head says at the end of the step, under everybody else.
  let within
  // One stray line in a conversation is an interruption. Two is a habit.
  let strayed = false
  // Whatever went out at eleven is the first thing anybody says to him about
  // anything: once, instead of the usual greeting, and the replies stay.
  let first
  // Somebody who works on every floor has something to say about this one. It
  // is said when he walks up to them, not in the middle of anything.
  let opening = true
  state.opening = () => opening
  function remark(key) {
    const went = !memory.heard && person.remark?.at.includes(key) && state.aired()
    const said = went && person.remark[went]
    first = typeof said === 'function' ? said(state) : said
    // Whoever has nothing to say the first time does not think of it later.
    if (went) memory.heard = went
    if (!first && opening && person.remark?.at.includes(key)) first = person.musing?.(progress, state)
  }
  function enter(key, leaving) {
    const node = nodes[key]
    if (!node) throw new Error('Missing dialogue node ' + id + '/' + key)
    memory.node = key
    news = []
    // Putting things down on the desk and picking them up can be done again.
    if (node.put) {
      for (const item of progress.hands) news.push(['desk', item])
      setDown(progress)
    }
    if (node.fetch) for (const item of [...progress.desk]) if (pickUp(progress, item)) news.push(['held', item])
    // Waiting for something moves the clock on to it, never back.
    const until = typeof node.until === 'function' ? node.until(state) : node.until
    if (until) progress.minutes = Math.max(progress.minutes, until)
    // Whatever a page does that depends on the night, and not only on itself.
    node.does?.(progress, state)
    // The red lamp over the studio door, and the hours that go out under it.
    if (node.air) progress.facts.air = node.air
    for (const id of node.beats ?? []) if (!(progress.beats ??= []).includes(id)) progress.beats.push(id)
    if (!state.visited(key)) {
      memory.visited.push(key)
      Object.assign(memory.flags, node.flags)
      Object.assign(progress.facts, node.facts)
      Object.assign(progress.knows, node.learns)
      if (node.entry) memory.entry = key
      if (node.minutes) progress.minutes += node.minutes
      memory.change = 0
      for (const stat of ['morale', 'health']) {
        if (!node[stat]) continue
        const by = mind.change(progress, stat, node[stat])
        if (stat === 'morale') memory.change = by
        else if (by) news.push([by > 0 ? 'health' : 'hurt', stat])
      }
      // The scene remembers what was handed over, for the lines that follow.
      for (const item of take(progress, node.take)) {
        news.push(['gone', item])
        memory.flags[item] = true
      }
      for (const [item, where] of give(progress, node.give)) news.push([where, item])
      if (node.wear && wear(progress, node.wear)) news.push(['on', node.wear])
      if (node.lean) (progress.leanings ??= {})[node.lean] = (progress.leanings[node.lean] ?? 0) + 1
      if (node.trust) progress.trust = (progress.trust ?? 0) + node.trust
      // Somebody showing him a passage marks it in the porter's routes.
      if (node.route && !(progress.routes ??= []).includes(node.route)) progress.routes.push(node.route)
      // Something he may think about, and something he has just agreed to think.
      if (node.offer) mind.offer(progress, node.offer)
      if (node.accept) mind.accept(progress, node.accept)
      // A lent minute puts the clock back by one. Not past the bell: once it
      // has rung there is no quarter to eleven to go back to.
      // Some lend for others as well, and say so.
      if (node.lend) {
        const lent = node.lend === true ? 1 : node.lend
        progress.lent = (progress.lent ?? 0) + lent
        if (!progress.beats?.includes('bell')) progress.minutes = Math.max(0, progress.minutes - lent)
        // Nothing he is turning over gets a minute the clock did not give back.
        else for (const thought of Object.values(progress.thoughts ?? {})) if (thought.since != null) thought.since += lent
      }
    }
    // Nobody says it to the back of him.
    if (!leaving) remark(key)
    muse(key, leaving)
  }
  // What the step did to the inside of his head. This has to be settled before
  // the page is drawn, because the replies on it may depend on it.
  function muse(key, leaving) {
    const node = nodes[key]
    const aloud = !leaving && !person.hush && !node.hush && !node.air
    mind.mull(progress, aloud)
    within = leaving ? undefined : mind.speak(progress, id + '/' + key, { aloud, stray: !strayed && !first })
    if (within?.stray) strayed = true
  }
  function current() {
    const node = nodes[memory.node]
    const value = (x) => (typeof x === 'function' ? x(state) : x)
    // A thought with a number is a passive check. A voice below it says nothing.
    const heard = (thought) => !!thought && (thought[2] == null || state.voice(thought[0]) >= thought[2])
    const thought = value(node.thought)
    const choices = node.choices
      .filter((c) => !c.when || c.when(state))
      .map((c) => {
        const check = c.check
        const price = mind.price(progress, c, id + '/' + memory.node)
        if (!check) return { ...c, chance: null, ...(price && { price }) }
        const { total, parts } = tally(check, progress, state)
        const prior = memory.rolls[check.id]
        // A white check shuts on a miss. It opens again when the sum is higher
        // than it was for that roll, so winning the lost point back is not enough.
        const locked = !!(check.white && prior && !prior.pass && total <= prior.shut)
        return { ...c, chance: odds(total, check.difficulty, critical(check)), parts, total, locked }
      })
    return {
      ...node,
      key: memory.node,
      change: node.morale ? memory.change : 0,
      line: value(node.line),
      direction: value(node.direction),
      cue: value(node.cue),
      // A second person in the same conversation speaks under their own name.
      speaker: value(node.speaker),
      others: value(node.others)?.map(([who, text]) => [who, value(text)]),
      thought: heard(thought) ? thought : undefined,
      thoughts: node.thoughts?.map(([voice, text, need]) => [voice, value(text), need]).filter(heard),
      result: memory.rolls[node.result],
      ...(first && { direction: undefined, cue: undefined, others: undefined, thought: undefined, thoughts: undefined }),
      ...(typeof first === 'string' ? { line: first } : first),
      news,
      within,
      choices,
    }
  }
  function choose(index) {
    const reply = current().choices[index]
    if (!reply) return
    opening = false
    if (reply.locked) return current()
    mind.habit(progress, reply, id + '/' + memory.node)
    if (reply.leave) {
      if (reply.to) enter(reply.to, true)
      return
    }
    const { check } = reply
    let target = reply.to
    if (check) {
      const { total, parts } = tally(check, progress, state)
      let roll = memory.rolls[check.id]
      if (roll && check.white && !roll.pass && total > roll.shut) roll = null
      if (!roll) {
        roll = memory.rolls[check.id] = rollCheck(total, check.difficulty, random, critical(check))
        if (parts.length) roll.parts = parts
        // A white miss costs a point of whatever was staked.
        if (check.white && !roll.pass) {
          roll.shut = total
          if (progress[check.stat] > 0 && !(check.stat === 'morale' && mind.blameless(progress, check))) {
            progress[check.stat]--
            roll.cost = check.stat
          }
        }
      }
      if (!roll.pass) target = check.miss
    }
    enter(target)
    return current()
  }
  if (!nodes[memory.node]) enter(person.start)
  else if (nodes[memory.node].after) {
    // Where a side question goes back to can depend on how the scene went.
    const after = nodes[memory.node].after
    enter(typeof after === 'function' ? after(state) : after)
  } else {
    // What this page paid him, it paid the first time.
    memory.change = 0
    remark(memory.node)
    muse(memory.node)
  }
  return { current, choose }
}
