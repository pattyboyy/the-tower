import { returnedPost } from './returned-post.js'
import { cueSheet } from './foley-order.js'
import { keeperStrip } from './keeper-strip.js'
import { frameNine } from './frame-nine.js'
import { dicePair, oddsChart } from './dice.js'
import './conversation.css'
import { speakerPortrait } from './speakers.js'
import { conversation, passive, tier } from './dialogue.js'
import { items, voices } from './items.js'
import { play, tempo, tone } from './sound.js'
import { headline } from './tasks.js'
import { noticeMark } from './task-marks.js'

export const signed = (n) => (n > 0 ? '+' : '−') + Math.abs(n)
export const cap = (word) => word[0].toUpperCase() + word.slice(1)
// Where a thing went, said in the notice under the passage.
const moved = {
  held: 'In your hand',
  kept: 'Kept',
  worn: 'Yours to wear',
  desk: 'On your desk in the lobby',
  gone: 'Handed over',
  on: 'Now wearing',
}
// Every passage is one speaker: a name, a dash, and what was said or done.
// A voice that had to pass a check to speak carries the result in brackets.
export const said = ({ who, text, kind, tag }, cls = '') =>
  `<p class="said ${kind} ${cls}"><b class="who">${who}</b>${tag ? ` <span class="tag">${tag}</span>` : ''} <span class="dash">–</span> ${text}</p>`
export const notice = (text, kind = '') => `<p class="notice ${kind}">${noticeMark(kind)}${text}</p>`
// What his own head adds to a page: the lines, then the notices.
export const inward = (within) =>
  (within?.lines ?? []).map(([who, text]) =>
    voices.includes(who) ? { who, text, kind: 'voice' } : { who, text, kind: 'npc', aloud: true },
  )
export const mindful = (within) => (within?.news ?? []).map(([kind, text]) => notice(text, 'mind ' + kind)).join('')
// A check's tag at the head of a reply, and the card that says what it is made of.
export const checkTag = (check) =>
  `<span class="tag ${check.white ? 'white' : 'red'}">[${check.voice ?? cap(check.stat)} – ${tier(check.difficulty)} ${check.difficulty}]</span> `
export const checkCard = (check, { chance, base, parts = [], locked }) =>
  `<b>${chance}%${oddsChart(chance, locked)}</b><span>${check.voice ?? cap(check.stat)} · ${tier(check.difficulty)} ${check.difficulty}</span>` +
  `<i>${cap(check.stat)} ${base}</i>` +
  parts.map(([label, n]) => `<i class="${n > 0 ? 'for' : 'against'}">${signed(n)} ${label}</i>`).join('') +
  `<u>${locked ? 'Shut until something changes.' : check.white ? 'White check. It opens again when something changes.' : 'Red check. One try.'}</u>`
export const dice = (result, difficulty) => {
  const { a, b, stat, cost, parts } = result
  const loss = cost ? ' <span class="stake">· −1 ' + cap(cost) + '</span>' : ''
  const factors = (parts ?? [])
    .map(([label, n]) => `<span><b class="${n > 0 ? 'for' : 'against'}">${signed(n)}</b> ${label}</span>`)
    .join('')
  return (
    '<small class="mods"><span class="equation">' + dicePair(a, b) +
    `<span>${a} + ${b} + ${stat} = <strong class="sum">${a + b + stat}</strong> against ${difficulty}${loss}</span>` +
    '</span>' +
    (factors ? `<span class="factors">${factors}</span>` : '') +
    '</small>'
  )
}

// One floating card for whichever check he is pointing at: the chance, then
// every modifier by name. It hangs off the panel so the log cannot clip it.
let card
function tip() {
  if (card?.isConnected) return card
  card = document.createElement('div')
  card.id = 'odds'
  card.hidden = true
  document.getElementById('panel').append(card)
  return card
}

// One page of the log, for a person or for a thing: the passages come one
// speaker at a time, and the replies wait for the last of them.
// `cards` runs beside `replies`: the odds card of each reply that is a check.
export function turn({ open, heading, illustration = '', past, passages, notices, replies, cards = [], spoken, reached, prepared }) {
  // How many passages are on the page. The rest wait for Continue.
  const first = Math.max(1, passages.findIndex((p) => !p.lead) + 1)
  let shown = first
  let image, previous
  function draw() {
    const done = shown >= passages.length
    // The eye is taken to where this step starts: his own line when the
    // passage is new, and the newest line after each Continue.
    const mark = shown === first ? 0 : shown - 1
    const face = speakerPortrait(passages, shown) ?? passages[shown - 1].listener
    const name = face?.name ?? heading.name
    const role = name === heading.name ? heading.role : (face.role ?? heading.name)
    const content = `
      <header><div><h2>${name}</h2><div class="label">${role}</div><div class="topic">${heading.title}</div></div></header>
      <div class="log" tabindex="-1" aria-live="polite">
        ${illustration}<div class="past">${past.join('')}</div>
        ${passages
          .slice(0, shown)
          .map((p, i) => {
            const current = (i === shown - 1 ? 'fresh' : '') + (p.toss && shown === first ? ' toss' : '')
            const anchor = i === mark ? 'newest' : ''
            // Scroll the close-up into view with the line it illustrates.
            if (p.inset) return `<div class="${anchor}">${p.inset}${said(p, current)}</div>`
            return said(p, current + ' ' + anchor)
          })
          .join('')}
        ${done ? notices : ''}
      </div>`
    const more = () => {
      shown++
      draw()
    }
    open('talk', name, '', content, done ? replies : [['Continue <i aria-hidden="true">▶</i>', more, 'continue']])
    const paper = document.getElementById('paper')
    const header = paper.querySelector('header')
    const portrait = face?.src
    if (portrait) {
      // Keep the offline data URL out of the transcript and reuse the
      // decoded image until the other person takes over.
      if (previous !== portrait) {
        image = prepared?.get(portrait) ?? new Image()
        image.alt = ''
        image.style.aspectRatio = '1'
        // A progressive image can expose half a face. Keep the decorative
        // plate in the same slot until the entire painting is ready. Each
        // callback owns its image, even after a change of speaker.
        if (!image.src) image.src = window.roomArt ? window.roomArt(portrait) : portrait
        if (!image.complete || !image.naturalWidth) {
          image.classList.add('unpainted')
          image.addEventListener('load', (e) => e.currentTarget.classList.remove('unpainted'), { once: true })
        }
        previous = portrait
      }
      header.prepend(image)
    }
    if (passages[shown - 1].aloud) spoken?.()
    reached?.(passages[shown - 1], done)
    // That line goes to the top of the column, or as near it as the page
    // allows. A short page stays at the bottom, with the replies in view.
    paper.scrollTo({
      top: paper.querySelector('.newest').offsetTop - header.offsetHeight - 10,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
    paper.querySelector('.log').focus({ preventScroll: true })
    hang(paper, done ? cards : [])
  }
  draw()
}
// Pointing at a check, or tabbing to it, says what it is made of.
function hang(paper, cards) {
  const box = tip()
  box.hidden = true
  const buttons = paper.querySelectorAll('.choice')
  cards.forEach((html, i) => {
    if (!html) return
    const btn = buttons[i]
    // On a touch screen there is nothing to point with, so it is written out.
    btn.querySelector('span').insertAdjacentHTML('beforeend', `<span class="odds">${html}</span>`)
    const show = () => {
      const panel = document.getElementById('panel').getBoundingClientRect()
      const at = btn.getBoundingClientRect()
      box.innerHTML = html
      box.hidden = false
      const beside = panel.left > 300
      box.style.right = beside ? innerWidth - panel.left + 12 + 'px' : 'auto'
      box.style.left = beside ? 'auto' : panel.left + 12 + 'px'
      const top = beside ? at.top - 8 : at.top - box.offsetHeight - 8
      box.style.top = Math.max(12, Math.min(innerHeight - box.offsetHeight - 12, top)) + 'px'
    }
    const hide = () => (box.hidden = true)
    btn.addEventListener('mouseenter', show)
    btn.addEventListener('focus', show)
    btn.addEventListener('mouseleave', hide)
    btn.addEventListener('blur', hide)
  })
}

// Two short, one long: on the side door, on a door that goes nowhere, or off a
// tape. In a wet glove the short ones hardly sound, and the last has no glove on.
const played = {
  knock: () => knuckles(),
  glove: (at) => knuckles(at, { glove: true }),
  tape: () => knuckles(0.35, { level: 0.62 }),
  'tape-glove': () => knuckles(0.35, { glove: true, level: 0.62 }),
  // After the dice have finished sounding.
  callsign: () => callsign(0.7),
  'air-tape': () => callsign(0.2, { level: 0.62 }),
  'air-glove': () => callsign(0.2, { glove: true, level: 0.62 }),
  bells,
  hum: () => hum(),
  'hum-c': () => hum(true),
  metronome: () => metronome(),
  waltz: () => play(waltz(), true),
  three: () => play(three),
  // Four legs, on stone. And the same again, from the top of the stair.
  scrape: () => scrape(0.35),
  'scrape-far': () => scrape(1.6, 0.3),
  ratchet,
  // After the dice, and after the beat that there is before it.
  'top-note': () => play([[130.81, 1.5, 3, 0.04], [196, 1.5, 2.6, 0.02], [329.63, 1.5, 2.6, 0.02], [523.25, 1.5, 3.2, 0.05]]),
  'top-early': () => play([[523.25, 0.35, 2.4, 0.06], [130.81, 0.72, 3, 0.04], [196, 0.72, 2.6, 0.02], [329.63, 0.72, 2.6, 0.02]]),
}
const three = [[261.63, 0.2, 1.1, 0.045], [329.63, 0.9, 1.1, 0.045], [392, 1.6, 2.6, 0.045], [98, 0.2, 2.8, 0.03]]
// What was left of the bar, and the seven after it. A left hand on the one,
// the rest of the chord on the two and the three, and something over the top.
function waltz() {
  const beat = tempo
  const bars = [
    [null, [246.94, 293.66], [[1, 587.33, 1], [2, 523.25, 1]]],
    [130.81, [196, 329.63], [[0, 659.25, 2], [2, 587.33, 1]]],
    [110, [220, 261.63], [[0, 523.25, 2], [2, 493.88, 1]]],
    [87.31, [220, 261.63], [[0, 440, 1.5], [1.5, 493.88, 0.5], [2, 523.25, 1]]],
    [98, [246.94, 293.66], [[0, 587.33, 3]]],
    [82.41, [196, 261.63], [[0, 659.25, 1], [1, 783.99, 1], [2, 659.25, 1]]],
    [87.31, [220, 293.66], [[0, 587.33, 1.5], [1.5, 523.25, 0.5], [2, 440, 1]]],
    [98, [174.61, 246.94], [[0, 493.88, 2], [2, 392, 1]]],
  ]
  return bars.flatMap(([low, chord, over], bar) => {
    const at = 0.6 + (bar * 3 - 1) * beat
    return [
      ...(low ? [[low, at, 2.4 * beat, 0.04]] : []),
      ...[1, 2].flatMap((b) => chord.map((hz) => [hz, at + b * beat, 0.7 * beat, 0.014])),
      ...over.map(([b, hz, long]) => [hz, at + b * beat, long * beat + 0.35, 0.04]),
      // It is in time.
      ...[0, 1, 2].filter((b) => at + b * beat > 0).map((b) => [(bar * 3 + b) % 2 ? 988 : 1175, at + b * beat, 0.045, 0.009]),
    ]
  })
}
// Three notes under his breath, and no fourth. Or a fourth.
function hum(c) {
  ;[261.63, 329.63, 392, ...(c ? [523.25] : [])].forEach((hz, i) => tone(hz, 0.2 + 0.42 * i, 0.7, 0.035))
}
// A lid, and then a thing that was packed still wound.
function metronome() {
  tone(174, 0.5, 0.16, 0.07)
  for (let i = 0; i < 12; i++) tone(i % 2 ? 988 : 1175, 1.3 + tempo * i, 0.055, 0.045)
}
// Three notes on every loudspeaker, and the fourth never comes. Tonight there
// may be somebody knocking after them.
export function callsign(at = 0, knock) {
  tone(523.25, at, 0.9, 0.05)
  tone(659.25, at + 0.45, 0.9, 0.05)
  tone(783.99, at + 0.9, 1.6, 0.05)
  if (knock) knuckles(at + 2.6, knock)
}
function scrape(at, level = 1) {
  for (let i = 0; i < 17; i++) tone(163 + 31 * (i % 3) + 4 * i, at + 0.042 * i, 0.075, level * (0.022 + 0.003 * (i % 4)))
  tone(98, at + 0.78, 0.3, level * 0.09)
}
// A hundred and eighty of them. This is some of the first.
function ratchet() {
  for (let i = 0; i < 22; i++) {
    const at = 0.5 + 0.125 * i + (i > 10 ? 0.35 : 0)
    tone(i % 2 ? 640 : 610, at, 0.045, 0.036)
    tone(174, at + 0.01, 0.07, 0.03)
  }
}
// The lift, rung for from two floors that are not twelve.
export function bells() {
  tone(392, 0.4, 1.8, 0.035)
  tone(440, 1.7, 1.8, 0.045)
}
function knuckles(at = 0, { glove = false, level = 1 } = {}) {
  for (const delay of [0, 0.19, 0.78]) {
    const long = delay > 0.5
    const wool = glove && !long
    tone(152, at + delay, long ? 0.39 : 0.21, level * (wool ? 0.08 : 0.15))
    tone(417, at + delay, 0.09, level * (wool ? 0.016 : 0.067))
    if (glove && long) tone(934, at + delay, 0.05, level * 0.034)
  }
}
export function startConversation(person, { progress, open, close, sync, voice, watch, knock, tasks, prepared }) {
  const entryBefore = progress.people[person.id]?.entry
  const chat = conversation(person, progress)
  let entry = entryBefore
  const checks = {}
  for (const node of Object.values(person.nodes))
    for (const c of node.choices) if (c.check) checks[c.check.id] = c.check
  // Everything already read in this conversation, oldest first.
  const past = []
  function say(last = '', thrown, listener) {
    sync()
    // That can finish a thought. The odds on the page are the ones he will roll.
    const node = chat.current()
    // The end of the dancing is worth turning round for.
    watch?.(node.watch, node.key)
    // Whatever this passage gave him to do, or finished, is said under it.
    const told = tasks?.() ?? []
    const noted = progress.people[person.id].entry !== entry
    if (noted) {
      entry = progress.people[person.id].entry
      document.getElementById('journal').classList.add('new')
    }
    const { direction, line, thought, thoughts, result, change, news } = node
    if (result && last) tone(result.pass ? 493.88 : 146.83)
    // His own hand does it, if it is his to do.
    if (node.cue === 'rap' || node.cue === 'glove') {
      const wet = node.cue === 'glove'
      knock?.((at) => (wet ? played.glove(at) : knuckles(at)), wet)
    }
    else played[node.cue]?.()
    played[node.within?.cue]?.()
    // What he said, and the dice if there were any, come with the first passage.
    const passages = []
    if (last) passages.push({ who: 'You', text: last, kind: 'you', lead: true })
    // A roll speaks in the voice that made it: the tier and the result in
    // brackets, what happened, and under it the dice and every modifier.
    const rolled = checks[person.nodes[node.key].result]
    if (result && rolled) {
      passages.push({
        who: rolled.voice ?? cap(rolled.stat),
        tag: `[${tier(rolled.difficulty)}: ${result.pass ? 'Success' : 'Failure'}]`,
        text: (direction ?? '') + dice(result, rolled.difficulty),
        kind: 'voice roll ' + (result.pass ? 'pass' : 'miss'),
        lead: !direction,
        toss: result === thrown,
        listener,
      })
    } else if (direction) passages.push({ who: node.speaker ?? person.name, text: direction, kind: 'npc' })
    if (person.id === 'cues') passages[0].inset = cueSheet(node.key, progress.facts.occupancy, progress.reducedMotion)
    let inset = ''
    if (person.id === 'frank') inset = frameNine(node.key, progress.reducedMotion)
    if (person.id === 'letters') inset = returnedPost(node.key, progress.reducedMotion)
    if (person.id === 'vera') inset = keeperStrip(node.key, progress.reducedMotion)
    passages.push({ who: node.speaker ?? person.name, text: line, kind: 'npc', aloud: true, inset })
    for (const [who, text] of node.others ?? []) passages.push({ who, text, kind: 'npc', aloud: true })
    for (const [who, text, need] of [...(thoughts ?? []), ...(thought ? [thought] : [])])
      passages.push({ who, text, kind: 'voice', tag: need ? `[${passive[need]}: Success]` : '' })
    passages.push(...inward(node.within))
    const notices =
      (noted || node.facts ? notice('Journal updated', 'task') : '') +
      told.map((item) => notice(headline(item), 'task ' + item[0])).join('') +
      (change ? notice(signed(change) + ' Morale', change > 0 ? 'good' : 'bad') : '') +
      (news ?? [])
        .map(([what, id]) =>
          what === 'health' || what === 'hurt'
            ? notice((what === 'health' ? '+1' : '−1') + ' Health', what === 'health' ? 'good' : 'bad')
            : notice(moved[what] + ' · ' + items[id].name, 'item'),
        )
        .join('') +
      mindful(node.within)
    const visited = progress.people[person.id].visited
    const replies = node.choices.map((c, index) => {
      const { check } = c
      const tag = check ? checkTag(check) : ''
      const final = !c.leave && person.nodes[c.to]?.facts && !person.nodes[c.to].aside
      // The cost of a habit is printed on it, once he has noticed the habit (6.5).
      const notes = [c.leave && 'Leave.', final && 'Final decision.', c.price].filter(Boolean)
      const stage = notes.length ? '[' + notes.join(' ') + ']' : ''
      const label = `<span>${tag}${c.text}${stage ? ` <span class="stage">${stage}</span>` : ''}</span>`
      return [
        label,
        () => {
          if (c.locked) return tone(146.83, 0, 0.4, 0.04)
          // Some replies lead back to a saved check. Only animate a
          // newly stored roll, including a reopened white check.
          const previous = check && progress.people[person.id].rolls[check.id]
          const next = chat.choose(index)
          if (!next) {
            sync()
            close()
            return
          }
          past.push(...passages.map((p) => said(p)), notices)
          const roll = check && progress.people[person.id].rolls[check.id]
          const listener = check && speakerPortrait(passages, passages.length)
          say(c.text, roll !== previous ? roll : undefined, listener)
        },
        // A reply he has already used is still there, and dimmer.
        c.locked ? 'dark' : !check && !c.leave && visited.includes(c.to) ? 'seen' : '',
      ]
    })
    // Only the words inside quotation marks are said aloud.
    const aloud = (line.match(/“[^”]*”/g) ?? []).join('').length
    turn({
      open,
      prepared,
      heading: { name: person.name, role: person.role, title: person.title },
      past,
      passages,
      notices,
      replies,
      cards: node.choices.map((c) =>
        c.check
          ? checkCard(c.check, {
              chance: c.chance,
              base: c.total - (c.parts ?? []).reduce((sum, [, n]) => sum + n, 0),
              parts: c.parts,
              locked: c.locked,
            })
          : null,
      ),
      spoken: () => voice?.(aloud && Math.min(7, 0.5 + aloud / 15)),
    })
  }
  say()
}
