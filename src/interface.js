import { announcementBell } from './announcement.js'
import { engraving } from './voice-pins.js'
import { cameraMark, controlGuide, harbour, restartMark } from './control-guide.js'
import { callDirection, callLamps, floorSign, liftSignal } from './floor-signs.js'
import { objectMark, taskMark } from './task-marks.js'
import { discoveredPassage, shutDoor } from './door-panel.js'
import { portraits, preparePortraits } from './speakers.js'
import { emptyRack, pigeonholes, thoughtHeading, thoughtSeal } from './mind.js'
import { waybook } from './waybook.js'
import { committeeSlate } from './committee-slate.js'
import { frameNine } from './frame-nine.js'
import { bulbDocket } from './bulb-docket.js'
import { pegLabel } from './peg-label.js'
import { arborLink } from './arbor-link.js'
import { hireLine } from './hire-line.js'
import { tallMirror } from './tall-mirror.js'
import { organMittens } from './organ-mittens.js'
import { refrigerator } from './refrigerator.js'
import { pianoPhrase, proofTally } from './phrase.js'
import { pianoDrawer } from './piano-drawer.js'
import { eastRoom } from './east-room.js'
import { deskBlotter } from './desk-blotter.js'
import { reflectPorter, washbasin } from './washbasin.js'
import { rainGlass } from './rain-glass.js'
import { dinnerNote } from './dinner-note.js'
import { recitalTV } from './recital-tv.js'
import { shiftLedger } from './shift-ledger.js'
import { redThread, developPrints } from './evidence-wall.js'
import { collectorPost } from './collector-post.js'
import { scarfTag } from './scarf-tag.js'
import { iceScore } from './ice-score.js'
import { quayLamp } from './quay-lamp.js'
import { tastingGlass } from './tasting-glass.js'
import { caskBill } from './cask-bill.js'
import { islandRail } from './island-rail.js'
import { swanRack } from './swan-rack.js'
import { tableNine } from './table-nine.js'
import { blackLapel } from './black-lapel.js'
import { breakfastTray } from './breakfast-tray.js'
import { teaRings } from './tea-rings.js'
import { hiveVeil } from './hive-veil.js'
import { wornMarble } from './worn-marble.js'
import { springCup } from './spring-cup.js'
import { revolvingDoor } from './revolving-door.js'
import { deskSaucer } from './desk-saucer.js'
import { clockRack } from './clock-rack.js'
import { fifthPrint } from './fifth-print.js'
import { coverlet } from './coverlet.js'
import { claimTicket } from './claim-ticket.js'
import { tenantDirectory } from './directory.js'
import { velvetTray } from './pledge.js'
import { deskTray, fitting, keepsake } from './keepsakes.js'
import { cast, peopleIn, stance } from './npcs/index.js'
import { contactLabels } from './contact-labels.js'
import { noteOn, odds, rollCheck, stateOf, tier } from './dialogue.js'
import { bells, callsign, cap, checkCard, checkTag, dice, inward, mindful, notice, said, startConversation, turn } from './conversation-ui.js'
import { objects, notes, checks } from './story.js'
import { things, scenes } from './things.js'
import { about, eat, give, has, items, level, outfit, places, proved, removable, strip, voices, wear } from './items.js'
import { bell, claim, dark, eleven, goRound, lampsDown, quarter, shut, spare, spend, willGoRound } from './locks.js'
import { bellPage, place, whereabouts } from './lift.js'
import { arriving, called, ready } from './npcs/aboard.js'
import { airPage, byHim, notices, ringing, upstairs } from './air.js'
import { canRead, lines, reading, settledFloors, signedIn } from './reading.js'
import { ida, sailing } from './ida.js'
import { adrift, ahead, berth, ferry, landfall } from './ferry.js'
import { clock, ground, homeward, island, next, waiting } from './island.js'
import { quayside } from './quay.js'
import { audio, play, tone } from './sound.js'
import { locations, stops } from './locations.js'
import { crossings } from './crossings.js'
import { book, headline, review } from './tasks.js'
import { carry, ceiling, change, drain, drop, mull, onHisMind, settle, speak, tear, worn as grown } from './thoughts.js'

export const el = (id) => document.getElementById(id)
const key = 'apartment-4b.v1'
// One engraved tick per stop, with the basements at the left end.
// The printed label remains the accessible indication of the current floor.
const liftAngle = (index) => 70 - (140 * index) / (stops.length - 1)
function liftDial(stop, riding = false) {
  const target = liftAngle(stops.indexOf(stop))
  // The hidden crossing and the floor menu can coexist in the document.
  const id = riding ? 'ride' : 'selector'
  const marks = stops.map((_, i) =>
    `<g transform="rotate(${liftAngle(i)})">
       <path d="M0 -45v${i % 2 ? 5 : 8}" stroke="#f7da99" stroke-width="1.2"/>
       <path d="M0 -31v12" opacity=".24" stroke-width=".65"/>
     </g>`,
  )
  return `<svg class="lift-dial" aria-hidden="true" viewBox="-63 -58 126 63">
    <defs>
      <linearGradient id="${id}-brass" x2=".98" y2=".26">
        <stop stop-color="#6f4623"/><stop offset=".18" stop-color="#ffd99e"/>
        <stop offset=".33" stop-color="#b47736"/><stop offset=".53" stop-color="#e8b960"/>
        <stop offset=".75" stop-color="#855027"/><stop offset=".89" stop-color="#fff2be"/>
        <stop offset="1" stop-color="#8a542a"/>
      </linearGradient>
      <radialGradient id="${id}-enamel" cy="1" r="1.02">
        <stop stop-color="#091718"/><stop offset=".57" stop-color="#295153"/>
        <stop offset=".68" stop-color="#142f30"/><stop offset=".96" stop-color="#081115"/>
      </radialGradient>
      <linearGradient id="${id}-glass" x2=".84" y2=".3">
        <stop stop-color="#fffcc9" stop-opacity="0"/><stop offset=".28" stop-color="#b3f3ef" stop-opacity=".19"/>
        <stop offset=".39" stop-color="#edffff" stop-opacity=".03"/><stop offset=".73" stop-color="#edffff" stop-opacity="0"/>
        <stop offset="1" stop-color="#edffff" stop-opacity=".11"/>
      </linearGradient>
      <radialGradient id="${id}-halo">
        <stop stop-color="#fff9ba"/><stop offset=".36" stop-color="#ffbb36" stop-opacity=".65"/>
        <stop offset="1" stop-color="#ffa317" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path fill="url(#${id}-brass)" stroke="#452515" d="M-62 0h124l-6-5a56.2 56.2 0 0 0-112 0Z"/>
    <path d="M-55 -5a55.2 55.2 0 0 1 110 0" stroke="#ffeabc" stroke-width=".65"/>
    <path d="M-53 -4a53.2 53.2 0 0 1 106 0" stroke="#483020"/>
    <path fill="url(#${id}-enamel)" stroke="#291707" d="M-51 -3a51.1 51.1 0 0 1 102 0Z"/>
    <path d="M-48 -6a48.4 48.4 0 0 1 96 0M-34 -6a34.5 34.5 0 0 1 68 0" opacity=".65" stroke-width=".6"/>
    <path d="M-31 -9a32.3 32.3 0 0 1 62 0M-16 -5a16.8 16.8 0 0 1 32 0" opacity=".36"/>
    ${marks.join('')}
    <path d="M-43 -7h24m38 0h24M-36 -10h17m38 0h17" stroke="url(#${id}-brass)"/>
    <g fill="url(#${id}-brass)" stroke="#3f2513" stroke-width=".65">
      <circle cx="-46" cy="-7" r="1.7"/><circle cx="46" cy="-7" r="1.7"/>
      <path d="M-46.8 -6.3l1.6-1.4m90.4 0 1.6 1.4"/>
    </g>
    <g class="needle" transform="rotate(${target})" stroke="none">
      <path d="M-2 0 2 -41 5 -29 4 0Z" fill="#03090a" opacity=".66"/>
      <path d="M-2 0 -1.4 -26 -3 -29 0 -42 3 -29 1.4 -26 2 0Z" fill="#df7b32" stroke="#ffc571" stroke-width=".6"/>
      <path d="M-1.8 0 -1.25 -26 -2.6 -29 0 -42V0Z" fill="#ffefb2"/>
    </g>
    <path fill="url(#${id}-glass)" stroke="none" d="M-50 -4a50.2 50.2 0 0 1 100 0Q8 -30 -50 -4"/>
    <path fill="url(#${id}-brass)" stroke="#452515" d="M-9 0a9 9 0 0 1 18 0Z"/>
    <path d="M-5 -1a5.1 5.1 0 0 1 10 0" stroke="#664327" stroke-width="1.8"/>
    ${riding ? `<g transform="rotate(${target})">
      <circle cy="-47" r="9" stroke="none" fill="url(#${id}-halo)"/>
      <path class="lit-stop" d="M0 -51l3 4-3 4-3-4Z"/>
    </g>` : ''}
  </svg>`
}

const floorKey = (floor) =>
  ({ 1440: 't', 1001: 'd', 318: '9', 87: '7', 10: '0', B7: 'o' })[floor] ?? floor[0].toLowerCase()
const defaults = { read: [], rolls: {}, health: 4, morale: 3, minutes: 0, sound: false }
for (const obj of objects) obj.room = 'apartment'
// Everything that can be looked at, on every floor.
const everything = [...objects, ...things]
const signed = (n) => (n > 0 ? '+' : '−') + Math.abs(n)
const gained = {
  held: 'In your hand',
  kept: 'Kept',
  worn: 'Yours to wear',
  desk: 'Your hands are full. Left on your desk in the lobby',
}
// At eleven the desk on ten puts something out, and the night remembers what
// (air.js). A correction he reads himself has gone out by the time he hears a
// clock, and one that Signe reads is a page of its own.
const elevenOClock = {
  tape: 'Eleven o’clock. Three notes on every loudspeaker, and then the notices, in the voice from twelve, with a pause after each. In the lobby Magnus Falk says “Yes, sir” into every pause.',
  silence:
    'Eleven o’clock. Three notes on every loudspeaker, and then nothing. The first night in four thousand and seventeen without the notices. Half the building does not notice. The other half stops with a hand in the air.',
  live: 'Eleven o’clock. Three notes on every loudspeaker, and then a woman’s voice, live and not quite steady, telling the building what she thinks it needs telling. Nobody in it has heard her before.',
  // He was to read it, and he is not there.
  absent: 'Eleven o’clock. Three notes on every loudspeaker, and then somebody not speaking. It goes on for as long as Oona Niemi can leave it. Then a switch.',
}
const absent = ({ facts }) => facts.reader === 'elias' && facts.eleven === 'silence'
// What the building says at each hour. The last one stops the clock.
const beats = [
  [quarter, 'quarter', 'A quarter to eleven. The lift bell rings once: tonight’s slip is on the lobby desk, and the house floors are lit. At eleven the notices go out, from a desk on the tenth floor.'],
  [eleven, 'eleven', (progress) => elevenOClock[absent(progress) ? 'absent' : notices(progress)]],
  [
    lampsDown,
    'lamps',
    (progress, beside) =>
      'Half past eleven. The Cocoa Bar and the Panorama are closing' +
      (['struck', 'relief', 'roof'].includes(progress.facts.pear)
        ? ', and for the first time in eleven years no pear is going up from the orchard.'
        : ', and a pear is going up from the orchard.') +
      (progress.facts.signeOutside
        ? beside === 'G'
          ? ' “That’s me,” says Signe, and goes down the stairs. She puts the night keys on your desk and goes out through the revolving door, as if it were a door.'
          : (beside ? ' “That’s me,” says Signe, and goes ' + (beside[0] === 'B' ? 'up.' : 'down in the lift.') : '') +
            ' On the ground floor, Signe Lindholm puts the night keys on your desk and goes out through the revolving door, as if it were a door.'
        : ''),
  ],
  [bell, 'bell'],
]
// The three nights that end at the boat, and what he does about it.
const ashore = { 'side-door': 'Go to the rail.', 'hour-early': 'Sit down next to her.', roofs: 'Go down to the rail.' }
const hand = (p) => (has(p, 'tickets') ? 'you have her ticket' : 'she is holding out her hand')
const endings = {
  'side-door': [
    'The Side Door',
    (p) =>
      signedIn(p)
        ? 'She comes in, stamps the cold off, looks at the desk and reports for duty eleven years late. You write it in the book, and she signs for the building under it. Then you go out past her, onto the quay. The gangway is thirty yards off, Ida is at the rail, and ' +
          hand(p) +
          '. Behind you a woman in a ferry cap is putting the boards in a neat stack against the desk.' +
          (p.facts.eleven === 'correction' ? ' Overhead a door opens, and then another. They have all heard who she is.' : '') +
          ' A light, a long way out.'
        : p.facts.nightKeys === 'signe' && !p.facts.signeOutside
          ? 'You go out through it. Nobody is on the step. ' +
            // With Mr Lilja on four, or at the microphone on ten.
            (p.facts.signe === 'hall' || (p.facts.reader === 'signe' && p.facts.eleven !== 'correction')
              ? 'Somewhere over your head Signe Lindholm has the night keys. She is already in'
              : 'Behind you, Signe Lindholm is standing in the lobby with the night keys, already in') +
            ', and nobody has written down how. The gangway is thirty yards off, Ida is at the rail, and ' +
            hand(p) +
            '. A light, a long way out.'
          : 'You go out through it. Nobody is on the step, and nobody has signed for the building behind you. The gangway is thirty yards off, Ida is at the rail, and ' +
            hand(p) +
            '.' +
            (p.facts.nightKeys === 'elias'
              ? ' Ahead of you a woman in a ferry cap goes up it without holding on, with a return in her cuff. She has been in the building since the evening, and all she was asked to do was wait.'
              : '') +
            ' A light, a long way out.',
  ],
  'hour-early': [
    'An Hour Early',
    (p) =>
      'She is already there, sitting on the suitcase to keep it shut. You have never seen her wait. There is room on it for two. ' +
      (p.facts.eleven === 'correction'
        ? 'Behind you every floor knows who kept the door shut, and nobody has been told that it is open.'
        : p.facts.eleven === 'settlement' && p.facts.said
          ? 'Behind you every floor knows who was left in charge of it, and nobody has been told that he has gone out.'
          : 'Behind you nothing in the building has changed, and you could list the lines.'),
  ],
  'came-down': [
    'He Came Down',
    (p) =>
      p.facts.signeOutside
        ? 'You sit with your back to the door, and she sits with hers to the other side of it. The horn goes. Neither of you gets up. Somewhere around midnight she says, through the flap, “I could hear you were there. That’s new,” and you find that you can answer her. The door stays shut, and so does hers, but you are both on the floor beside it.'
        : 'You sit with your back to the door. The horn goes. It is the first time in eleven years that twenty to midnight has found you down here and not up there. ' +
          (p.facts.eleven === 'correction'
            ? 'The door stayed shut. It was the only thing in the building that had not heard.'
            : 'The door stayed shut, and so did everything else.') +
          (p.facts.nightKeys === 'signe'
            ? ' Up in the lift Signe Lindholm turns the lamp down, so that nobody need look at anybody.'
            : p.facts.nightKeys
              ? ' Signe Lindholm has gone for her boat by the other door, the one that turns. She said goodnight to you on her way past. She had to say it to the top of your head.'
              : ''),
  ],
  roofs: [
    'Over the Roofs',
    (p) =>
      'The Glass Car goes out over the city on your running order, Malte Engman behind you with his briefcase beside him. Far down the line there is a green light on Platform Nine, and at the quay the boat is waiting, nine minutes and not one more. Ida is at the rail. You make it with nine minutes of the night left behind you, unspent.' +
      (p.facts.signeOutside || willGoRound(p)
        ? ' Down there, at a boarded door, someone in a ferry cap is knocking. You have done to her, from the other side, exactly what you did before.'
        : ''),
  ],
  'long-minute': [
    'The Long Minute',
    (p) =>
      'You fill in the purpose on your own slip, at the Collector’s table, among the tea rings: to stay. The toast is warm and stays warm. The telephone stays on its ring. He asks how the sum came out, and you tell him, and there is time to tell it properly. There is all the time there is. Two men and a cup.' +
      (p.facts.signeOutside || willGoRound(p)
        ? ' Far below, at a boarded door, someone in a ferry cap knocks, two short and one long, and waits for a minute you have taken with you.'
        : ''),
  ],
  'night-manager': [
    'The Night Manager',
    (p) =>
      'You ring down for the porter to see to the side door' +
      // The night porter is whoever has the keys, and she is in already.
      (p.facts.nightKeys === 'signe' && !p.facts.signeOutside
        ? ', and Signe Lindholm comes in from the lift with the night keys. She reads the order upside down, across the cups. “There’s nobody there,” says Signe. “I’m in.” She waits, in case there is anything else.'
        : ', and you wait. Nobody comes. You ring again.' +
          (p.facts.signeOutside
            ? ' Far below, somebody in a ferry cap is knocking, two short and one long. You cannot hear it from there. You underline the order.'
            : '')) +
      ' A ship’s horn, through the glass. At 23:41 Magnus Falk puts a call through from the ticket hut. You tell Ida that you cannot get away tonight. There is a great deal here to put right, and people have been waiting, and it only wants a year. “That’s what you said last year,” says Ida. “In fewer words.”' +
      ({
        one: ' In the morning there is a table laid for one.',
        nine: ' In the morning there is a table on six, by the window, laid for two.',
      }[p.facts.breakfast] ?? '') +
      ' The next night, at a quarter to eleven, the telephone rings in the lobby, and it is you. ' +
      ({
        weather: 'Magnus Falk has put what the weather is doing, and there is one word of it that you would change. “Yes, sir,” he says.',
        none: 'You had told Magnus Falk that there would be no slip. You have thought of something. “Yes, sir,” he says. He had kept the pencil in his hand.',
      }[p.facts.tomorrow] ?? '“Yes, sir,” says Magnus Falk. You find that you had left him a gap for it.'),
  ],
  'all-correct': [
    'All Correct',
    (p) =>
      'Twelve. The back of the chair. A ship’s horn through the glass.' +
      (byHim(p) ? ' At eleven you told every floor what you did. At twenty to midnight you told a chair that all was correct.' : '') +
      ' At 23:41 Magnus has a message for you: Miss Vale rang from the ticket hut. She has bought a single. You are to do as you like with the two in your pocket. ' +
      (p.knows.ticketSpent ? 'They were the refundable kind.' : 'They are the refundable kind.'),
  ],
}
// Keep the enamel in place between turns. The sheet copies the settled
// markup, while a gain or loss travels only along the live gauge.
function gauge(stat, value, limit, reduced) {
  const bar = stat.querySelector('.bar')
  const points = bar.children
  const initial = !points.length
  if (initial) bar.innerHTML = '<i></i>'.repeat(5)
  const previous = bar.querySelectorAll('i:not(.empty)').length
  for (let i = 0; i < points.length; i++) {
    const cell = points[i]
    const state = i >= limit ? 'empty shut' : i >= value ? 'empty' : value === 1 ? 'last' : ''
    if (cell.className === state) continue
    cell.className = state
    if (initial) continue
    for (const effect of cell.getAnimations()) effect.cancel()
    const changed = i >= Math.min(previous, value) && i < Math.max(previous, value)
    if (reduced || i >= limit || !changed) continue
    const gain = value > previous
    const order = gain ? i - previous : previous - 1 - i
    const light = gain ? '#ffe8ae' : 'currentColor'
    const start = gain ? 'inset -24px 0 #090c0f' : 'inset 24px 0 currentColor'
    cell.animate([
      { boxShadow: start },
      { boxShadow: 'inset 0 0 3px ' + light + ', 0 0 4px ' + light, filter: 'brightness(1.26)', offset: .42 },
      { filter: 'brightness(1)' },
    ], { duration: 400, delay: order * 48, fill: 'backwards', easing: 'ease-out' })
  }
}

export function gameUI(view, walk, callCat) {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {}
  const progress = { ...defaults, people: {}, facts: {}, routes: [], ...saved }
  // A save from before there were pockets keeps what it had already found.
  const older = !progress.wearing
  outfit(progress)
  if (older)
    for (const obj of everything) {
      if (!progress.read.includes(obj.id)) continue
      give(progress, obj.give)
      if (progress.rolls[obj.id]?.pass) give(progress, (obj.check ?? checks[obj.id])?.give)
    }
  // Nor does one from before the lanes could close leave him bowling.
  if (progress.knows?.strikeWon) progress.facts.lanes ??= 'won'
  // Or the last barrel in the cellar shut again.
  if (progress.people.olaf?.visited.includes('won')) progress.facts.barrel ??= 'poured'
  // Or the parcel going up and down after he has signed for it.
  if (progress.people.karin?.visited.includes('opened')) progress.facts.parcel ??= 'returned'
  progress.beats ??= []
  // Nobody is on the air when the page is opened again. If it was Signe, she
  // has not been heard, and starts again.
  if (progress.facts.air === 'live' && progress.facts.reader === 'signe') {
    delete progress.facts.eleven
    progress.beats = progress.beats.filter((id) => id !== 'eleven')
  }
  delete progress.facts.air
  // Nor is he left in 4B if the page is closed while he is out on the quay, or
  // on the water, or on the other side of it.
  if (ashore[progress.facts.night] && !progress.facts.named) progress.ended = false
  // ?open walks the tower with every door unlocked, for looking at rooms.
  const query = new URLSearchParams(location.search)
  if (query.has('open')) progress.open = true
  const state = () => stateOf(progress)
  const nightMinutes = (m) => 22 * 60 + 17 + m
  const hhmm = (m) =>
    String(Math.floor(nightMinutes(m) / 60) % 24).padStart(2, '0') + ':' + String(nightMinutes(m) % 60).padStart(2, '0')
  function setClock(elapsed) {
    // The hands follow the same spent (or returned) minutes as the readout.
    const minutes = nightMinutes(elapsed)
    el('clock').textContent = hhmm(elapsed)
    el('dial-hour').setAttribute('transform', 'rotate(' + (minutes % 720) / 2 + ' 16 16)')
    el('dial-minute').setAttribute('transform', 'rotate(' + (minutes % 60) * 6 + ' 16 16)')
  }
  const known = (link) => link.signed || progress.routes.includes(link.id)
  // Passages he has found shut. They are not on the routes page until they open.
  progress.tried ??= []
  const tried = (link) => progress.tried.includes(link.id)
  // A save from before the journal had tasks is not told of them all at once.
  review(progress)
  // Nor does his head go back over the whole night at once.
  settle(progress)
  // Tasks given or finished while somebody is speaking wait for the log.
  const taskNews = []
  const unsaid = () => {
    // Once the night is over his own head has nothing to add to the ending.
    const mine = drain(progress)
    return [...taskNews.splice(0).map(headline), ...(progress.facts.night ? [] : mine)]
  }
  // An hour has come and is announced on the next frame. Whatever is still
  // unsaid goes with it.
  const struck = () =>
    !progress.facts.night && !progress.open && beats.some(([minute, id]) => progress.minutes >= minute && !progress.beats.includes(id))
  const destination = (door) => locations[door.to].floor + ' · ' + door.label
  function sign(door, btn) {
    const named = known(door.link)
    btn.classList.add('shortcut')
    btn.classList.toggle('secret', !named)
    btn.setAttribute('aria-label', named ? 'Shortcut to ' + door.label : 'Investigate ' + door.link.title)
  }
  const contacts = new Map()
  // A contact button lives only while its speaker is present.
  const paintings = new WeakMap()
  const tags = contactLabels(el('game'))
  const catLabel = document.createElement('button')
  catLabel.className = 'cat-hint'
  catLabel.textContent = 'Call cat · K'
  catLabel.hidden = true
  catLabel.onclick = callCat
  el('markers').after(catLabel)
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.setAttribute('role', 'status')
  toast.hidden = true
  el('game').append(toast)
  let toastTimer
  // What somebody says to the room, over their own head, with nobody asked.
  const over = document.createElement('div')
  over.className = 'bark'
  over.setAttribute('role', 'status')
  over.hidden = true
  el('game').append(over)
  let saying
  function bark({ who, text, at, height }) {
    over.innerHTML = '<b>' + who + '</b> ' + text
    over.hidden = false
    // Long enough to read twice, however fast he walks off.
    const seen = performance.now()
    saying = { at, height, seen, until: seen + 4500 + 62 * text.length }
  }
  function hush() {
    saying = undefined
    over.hidden = true
  }
  function announce(text, chime = true) {
    // Leave room for the portrait and actions below longer announcements.
    toast.classList.toggle('extended', text.length > 190)
    toast.replaceChildren(announcementBell(reduced()), text)
    toast.hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast.hidden = true), 9000)
    if (chime) tone(392, 0, 1.2, 0.05)
  }
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => progress.reducedMotion ?? motionPreference.matches
  function applyMotion() {
    view.reduceMotion(reduced())
    if (reduced()) {
      for (const bar of document.querySelectorAll('#character .bar'))
        for (const effect of bar.getAnimations({ subtree: true })) effect.cancel()
    }
  }
  applyMotion()
  motionPreference.addEventListener('change', applyMotion)
  let room = 'apartment'
  const buttons = []
  // Only what is in this room, and only while it is there.
  const here = (obj) => obj.room === room && (!obj.when || obj.when(state()))
  // A name over somebody's head, to go and talk to.
  function label(person) {
    const btn = document.createElement('button')
    btn.className = 'contact'
    btn.setAttribute('aria-label', 'Talk to ' + person.name)
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v13h-9l-5 4v-4H3Z"/><path d="M7 9h10M7 12h6"/></svg><span>' +
      person.name +
      '</span>'
    btn.onclick = (e) => walk(person.stand || person.spot, person, e)
    contacts.set(person, btn)
    // Retry a failed preload or prepare a contact who only just appeared.
    const ready = view.portraits?.get(person)
    paintings.set(btn, ready?.size ? ready : preparePortraits(person))
    // The first door is the last of them in the page, so a name lies over them all.
    buttons[0].after(btn)
    tags.add(btn)
    return btn
  }
  function changeRoom(name, how) {
    room = name
    place(progress, room, how)
    const { title, doors: exits } = locations[name]
    el('game').classList.toggle('hall', name !== 'apartment')
    document.querySelector('.location h1').textContent = title
    el('game').setAttribute('aria-label', title)
    el('markers').hidden = !everything.some((obj) => obj.room === name)
    for (const btn of buttons) btn.remove()
    buttons.length = 0
    for (const btn of contacts.values()) tags.remove(btn)
    contacts.clear()
    for (const door of exits) {
      const btn = document.createElement('button')
      btn.className = 'passage'
      btn.id = door.elevator
        ? door.secondary
          ? 'elevator-west'
          : 'elevator'
        : buttons.some((b) => b.id === 'passage')
          ? 'to-' + door.to + (door.pair ? '-' + door.pair : '')
          : 'passage'
      const { x, y, width, height, points } = door.area
      const vertices = []
      for (let i = 0; i < points.length; i += 2) {
        vertices.push(((points[i] - x) / width) * 100 + '% ' + ((points[i + 1] - y) / height) * 100 + '%')
      }
      btn.style.clipPath = 'polygon(' + vertices.join(',') + ')'
      btn.setAttribute('aria-label', door.elevator ? 'Elevator' : 'Go to ' + door.label)
      if (door.link) sign(door, btn)
      // Pointer gestures share the scene's hit test, including people in front of doors.
      btn.onclick = (e) => {
        if (!e.detail) walk(door.spot, door, e)
      }
      el('markers').after(btn)
      buttons.push(btn)
    }
    highlight = false
    show()
    hush()
    const said = arriving(progress, room, how)
    // Whoever is here gets a name, and where the lift is standing is saved.
    sync(true)
    if (said) bark(said)
    // Another floor shown to her is a step of a task, and is said on that floor.
    const rest = how && !struck() ? unsaid() : []
    if (rest.length) announce(rest.join('  ·  '))
  }
  const seen = (obj) => (obj.nodes ? !!progress.people[obj.id] : progress.read.includes(obj.id))
  const panel = el('panel'),
    paper = el('paper'),
    veil = el('veil')
  // True while the panel is about a thing in the room, not a person.
  let looking = false
  let mode = '',
    actions = [],
    highlight = false,
    active,
    previousFocus
  let shownHands = ''
  function sync(quiet) {
    // The bell on twelve stops the clock until the night is over.
    if (!progress.facts.night && progress.minutes > bell) progress.minutes = bell
    mull(progress, false)
    try {
      localStorage.setItem(key, JSON.stringify(progress))
    } catch {}
    for (const id of ['health', 'morale']) {
      const v = progress[id],
        stat = el(id)
      // A thought can put the last point of Morale out of his reach.
      const most = id === 'morale' ? Math.max(v, ceiling(progress)) : 5
      const title = id[0].toUpperCase() + id.slice(1) + ' ' + v + '/' + most
      if (stat.title !== title) {
        gauge(stat, v, most, reduced())
        stat.title = title
      }
    }
    setClock(progress.minutes)
    view.setFacts(progress.facts)
    view.dress({
      coat: progress.wearing?.coat,
      feet: progress.wearing?.feet,
      lapel: progress.wearing?.lapel,
      wrist: progress.wearing?.wrist,
      head: progress.wearing?.head,
      bare: !!progress.people.sidedoor?.flags?.boardsOff,
      portraitReleased: !!progress.people.asta?.visited?.includes('released'),
      dancing: progress.facts?.dancing,
      bulbsTaken: progress.read.includes('chandelier'),
      tvRead: progress.read.includes('tv'),
      tableRead: progress.read.includes('table'),
      windowRead: progress.read.includes('window'),
      wallRead: !!progress.knows?.wall,
      chairKnown: !!progress.knows?.chair,
      boothKey: !!progress.knows?.boothKey,
      scarf: !!progress.knows?.scarf,
      panorama: progress.facts.view,
      steam: progress.facts.steam,
      quayMinute: 17 + progress.minutes,
      sunrise: progress.facts.sunrise,
      fifth: !!progress.knows?.fifth,
      islandLamp: !!progress.knows?.lamp,
      greenLamp: !!progress.knows?.greenLamp,
      pledgeReturned: progress.facts.pledge === 'returned',
    })
    for (const person of buttons.length ? peopleIn(room) : [])
      if (person.away?.(progress.facts)) {
        // Gone home, or gone round to the other side of the door.
        if (contacts.has(person)) tags.remove(contacts.get(person))
        contacts.delete(person)
      } else {
        // She has something new to say about this floor.
        const fresh = person.musing && ready(progress, room)
        const btn = contacts.get(person) ?? label(person)
        const familiar = !!progress.people[person.id] && !fresh
        btn.classList.toggle('met', familiar)
        if (familiar && person.portrait && !btn.querySelector('img')) {
          const face = new Image()
          face.alt = ''
          face.draggable = false
          face.decoding = 'async'
          face.onload = () => face.classList.add('painted')
          face.src = window.roomArt ? window.roomArt(person.portrait) : person.portrait
          btn.prepend(face)
        }
      }
    // A passage somebody has just shown him is a shortcut from now on.
    locations[room].doors.forEach((door, i) => door.link && buttons[i] && sign(door, buttons[i]))
    const btn = el('audio')
    btn.classList.toggle('playing', progress.sound)
    btn.title = progress.sound ? 'Mute sound' : 'Enable sound'
    btn.setAttribute('aria-label', btn.title)
    const held = progress.hands.join(',')
    if (held !== shownHands) {
      shownHands = held
      const button = el('pockets')
      button.classList.toggle('full', progress.hands.length === 2)
      el('carried').innerHTML = progress.hands.map(keepsake).join('')
      if (held) button.setAttribute('aria-description', 'Holding ' + progress.hands.map((id) => items[id].name).join(' and '))
      else button.removeAttribute('aria-description')
    }
    // Something has come into his head, or changed there, and he has not looked.
    el('character').classList.toggle('new', !!progress.unseen?.length)
    el('character').setAttribute('aria-label', 'Elias Vale, character details' + (progress.unseen?.length ? '. Something new on your mind' : ''))
    updateMarkers()
    // The journal's tasks are read off the same night. Whatever is new is
    // said in the conversation's own log, or over the room when nobody is talking.
    const news = review(progress)
    if (news.length) {
      el('journal').classList.add('new')
      taskNews.push(...news)
    }
    // A conversation is under way from the moment he turns to somebody,
    // which is before its first page is on the screen.
    if (quiet === true || mode === 'talk' || el('game').classList.contains('talking')) return
    const all = unsaid()
    if (all.length) announce(all.join('  ·  '))
  }
  for (const obj of everything) {
    const mark = document.createElement('button')
    const title = obj.name ?? obj.title
    mark.className = 'mark'
    mark.setAttribute('aria-label', title)
    mark.innerHTML = '<span class="caption">' + title + '</span>'
    mark.onclick = (e) => walk(obj.spot, obj, e)
    mark.onpointerenter = () => show(obj)
    mark.onpointerleave = () => show()
    el('markers').append(mark)
    obj.markEl = mark
  }
  function show(hover) {
    for (const [person, btn] of contacts) {
      btn.classList.toggle('active', hover === person || active === person)
    }
    for (const obj of everything) {
      obj.markEl.classList.toggle('selected', hover === obj || active === obj)
    }
    updateMarkers()
  }
  function updateMarkers() {
    for (const obj of everything) {
      const mark = obj.markEl
      mark.hidden = !here(obj)
      if (mark.hidden) {
        mark.classList.remove('named')
        continue
      }
      mark.classList.toggle('done', seen(obj))
      mark.classList.toggle(
        'subtle',
        !highlight && (!obj.featured || seen(obj)) && !mark.classList.contains('selected'),
      )
      mark.classList.toggle('named', highlight && innerWidth > 700)
    }
    for (const btn of contacts.values()) btn.classList.toggle('named', highlight)
    el('eye').setAttribute('aria-pressed', String(highlight))
  }
  function toggleEye() {
    if (buttons.includes(document.activeElement)) document.activeElement.blur()
    highlight = !highlight
    updateMarkers()
    tone(highlight ? 493.88 : 329.63, 0, 0.45, 0.03)
  }
  // Out of doors: the quay, and then the boat. Anything he closes out there
  // leaves him at the card that ended the night.
  let outside = false
  const quay = quayside(el('scene'), reduced)
  const shore = () => {
    const { night } = progress.facts
    const been = (node) => progress.people.ida?.visited.includes(node)
    // The boat comes in while they are sitting there.
    if (night === 'hour-early') return been('gangway') ? 'quay' : been('wait') ? 'in' : 'early'
    // Somebody knocks, and goes in by the front, or sits down on the step.
    if (night === 'roofs') return !been('knock') || been('returned') ? 'shut' : been('alley') ? 'alley' : 'step'
    return signedIn(progress) ? 'relief' : 'quay'
  }
  // He may walk the building afterwards, and what he does in it goes in the
  // book. The minute he went out at does not move.
  const stood = () => ({ ...progress, minutes: progress.facts.over ?? progress.minutes })
  // The floors he did something about have their lights on, but not before
  // somebody has read out that he did.
  const lights = () => (canRead(stood()) && !progress.facts.heard ? [] : settledFloors(progress))
  let partner
  function endConversation() {
    partner = undefined
    // Whatever was going out, or was about to, the lamp is off now.
    const read = progress.facts.air === 'live' && progress.facts.reader === 'signe'
    if (['mark', 'live'].includes(progress.facts.air)) {
      progress.facts.air = 'out'
      sync(true)
    }
    if (read) bells()
    // Whoever has just been given the keys, or a reason to go, goes now.
    place(progress, room)
    sync(true)
    // A claimed minute lasts one conversation. The bell is waiting at the end of it.
    if (spend(progress)) sync()
    const rest = struck() ? [] : unsaid()
    if (rest.length) announce(rest.join('  ·  '))
    view.speak(null)
    el('game').classList.remove('talking')
    panel.classList.remove('conversation')
  }
  let journalFaces
  function close() {
    panel.onscroll = null
    if (mode === 'journal') {
      journalFaces?.disconnect()
      // Release the decoded faces and standalone data URLs while hidden.
      for (const image of paper.querySelectorAll('.miniature img')) image.removeAttribute('src')
    }
    if (mode === 'talk') endConversation()
    mode = ''
    actions = []
    looking = false
    view.study(false)
    panel.hidden = veil.hidden = true
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    previousFocus = null
    if (outside) {
      outside = false
      return ending()
    }
    quay.hide()
  }
  // An option is its text, what it does and, for a dark one, a class.
  function open(type, title, label, content, options = [], left = false) {
    panel.onscroll = null
    if (mode === 'journal') {
      journalFaces?.disconnect()
    }
    if (mode === 'talk' && type !== 'talk') endConversation()
    if (panel.hidden) previousFocus = document.activeElement
    mode = type
    // Elias studies an object for as long as its own panel is open.
    view.study(type === 'talk' && looking)
    actions = options.map((op) => op[1])
    paper.innerHTML =
      type === 'talk' ? content : '<div class="label">' + label + '</div><h2>' + title + '</h2>' + content
    panel.setAttribute('aria-label', title)
    for (const [i, [text, callback, cls]] of options.entries()) {
      const btn = document.createElement('button')
      btn.className = 'choice' + (cls ? ' ' + cls : '')
      // A conversation's Continue has no number: it is not something he says.
      btn.innerHTML = (cls === 'continue' ? '' : '<em>' + (i + 1) + '</em>') + text
      btn.onclick = callback
      paper.append(btn)
    }
    panel.classList.toggle('left', left)
    panel.classList.toggle('elevator-panel', type === 'elevator')
    panel.dataset.mode = type
    panel.hidden = veil.hidden = false
    panel.scrollTop = 0
    el('close').focus({ preventScroll: true })
  }
  function talk(person) {
    if (progress.facts.held === 'open') progress.facts.heldWith = person.id
    looking = false
    partner = person
    view.speak(person)
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    startConversation(person, {
      prepared: paintings.get(contacts.get(person)),
      progress,
      open,
      close,
      sync,
      voice: view.voice,
      watch: view.watch,
      knock: (sound, wet) => view.player.knock(sound, wet),
      tasks: () => taskNews.splice(0),
    })
  }
  // Each notice says where a thing went: a hand, a pocket, his back or the desk.
  const receive = (ids) =>
    give(progress, ids)
      .map(([id, where]) => notice(gained[where] + ' · ' + items[id].name, 'item'))
      .join('')
  // A thing in a room is read the way a person is heard: one log, the thing
  // speaking under its own name, and what he does to it written in as YOU.
  function examine(obj) {
    looking = true
    view.speak(obj, false)
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    const s = state()
    const text = (x) => (typeof x === 'function' ? x(s) : x)
    const check = obj.check ?? checks[obj.id]
    const heading = { name: obj.title, role: obj.voice ?? '', title: locations[room].title }
    const it = (line) => ({ who: obj.title, text: line, kind: 'npc' })
    const you = (line) => ({ who: 'You', text: line, kind: 'you', lead: true })
    const reply = (label, callback, stage) => [
      '<span>' + label + (stage ? ' <span class="stage">' + stage + '</span>' : '') + '</span>',
      callback,
    ]
    const away = (label = 'Step away.') => reply(label, close, '[Leave.]')
    // A roll speaks as the stat that made it, with the dice in small type under it.
    const rolled = (roll, toss = false) => ({
      toss,
      who: cap(check.stat),
      tag: '[' + tier(check.difficulty) + ': ' + (roll.pass ? 'Success' : 'Failure') + ']',
      text: (roll.pass ? check.pass : check.miss) + dice(roll, check.difficulty),
      kind: 'voice roll ' + (roll.pass ? 'pass' : 'miss'),
    })
    const past = []
    // One page: what has just been read, what it changed, and what he can do.
    function page(passages, { noted, notices = '' } = {}, replies = [away()], cards = []) {
      mull(progress)
      const within = speak(progress, obj.id)
      sync(true)
      passages = [...passages, ...inward(within)]
      // A task given or finished by this step is said under it.
      const all =
        (noted ? notice('Journal updated', 'task') : '') +
        taskNews.splice(0).map((item) => notice(headline(item), 'task ' + item[0])).join('') +
        notices +
        mindful(within)
      if (obj.id === 'chandelier' && seen(obj)) passages[0].inset = bulbDocket(reduced())
      if (obj.id === 'blackboard') passages[0].inset = committeeSlate(seen(obj), !!progress.rolls.blackboard, reduced())
      if (obj.id === 'pegs') passages[0].inset = pegLabel(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'arbor') passages[0].inset = arborLink(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'hirebook' && seen(obj)) passages[0].inset = hireLine(past.length > 0 && !reduced())
      if (obj.id === 'mirror') passages[0].inset = tallMirror(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'mittens') passages[0].inset = organMittens(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'fridge') passages[0].inset = refrigerator(seen(obj), past.length > 0, reduced())
      if (obj.id === 'piano') {
        const known = notes.map((id) => progress.read.includes(id))
        passages[0].inset = pianoDrawer(known, seen(obj), past.length > 0 && !reduced())
      }
      if (obj.id === 'eastdoor') passages[0].inset = eastRoom(seen(obj), past.length > 0, s.facts.occupancy, reduced())
      if (obj.id === 'blotter') passages[0].inset = deskBlotter(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'bed') passages[0].inset = coverlet(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'bath') passages[0].inset = washbasin(seen(obj), past.length > 0, reduced())
      if (obj.id === 'window') {
        const firstBreath = past.length > 0 && !progress.rolls.window && !reduced()
        passages[0].inset = rainGlass(seen(obj), firstBreath)
      }
      if (obj.id === 'table') {
        const firstRead = past.length > 0 && !progress.rolls.table && !reduced()
        passages[0].inset = dinnerNote(seen(obj), firstRead)
      }
      if (obj.id === 'tv') {
        const firstPlay = past.length > 0 && !progress.rolls.tv && !reduced()
        passages[0].inset = recitalTV(seen(obj), firstPlay)
      }
      if (obj.id === 'shelf') passages[0].inset = shiftLedger(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'wall') passages[0].inset = redThread(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'pigeonholes') passages[0].inset = collectorPost(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'hook') passages[0].inset = scarfTag(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'figure') passages[0].inset = iceScore(seen(obj), !!s.facts.figure, past.length > 0 && !reduced())
      if (obj.id === 'greenlamp') passages[0].inset = quayLamp(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'booth') passages[0].inset = tastingGlass(seen(obj), s.facts.barrel === 'poured', past.length > 0 && !reduced())
      if (obj.id === 'laiddown') {
        passages[0].inset = caskBill(seen(obj), past.length > 0 && !reduced(), !!s.facts.barrel)
      }
      if (obj.id === 'lighthouse') passages[0].inset = islandRail(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'pairs') passages[0].inset = swanRack(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'tablenine') passages[0].inset = tableNine(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'mending') passages[0].inset = blackLapel(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'breakfast') passages[0].inset = breakfastTray(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'rings') passages[0].inset = teaRings(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'beesuit') passages[0].inset = hiveVeil(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'footprints') passages[0].inset = wornMarble(seen(obj), past.length > 0 && !progress.rolls.footprints && !reduced())
      if (obj.id === 'springs') passages[0].inset = springCup(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'revolving') passages[0].inset = revolvingDoor(seen(obj) && past.length > 0 && !reduced())
      if (obj.id === 'saucer') passages[0].inset = deskSaucer(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'punchclock') passages[0].inset = clockRack(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'lightbox') passages[0].inset = fifthPrint(seen(obj), past.length > 0 && !reduced())
      if (obj.id === 'trunk') {
        passages[0].inset = claimTicket(seen(obj), s.has('luggage-tag'), past.length > 0 && !reduced())
      }
      if (obj.id === 'directory') passages[0].inset = tenantDirectory(seen(obj), reduced())
      const illustration = obj.id === 'tray' ? velvetTray(seen(obj)) : ''
      let reached
      if (obj.id === 'bath' && seen(obj)) reached = () => reflectPorter(paper, el('character').querySelector('img'))
      if (obj.id === 'wall' && seen(obj)) reached = () => developPrints(paper)
      turn({ open, heading, illustration, past: [...past], passages, notices: all, replies, cards: cards.map((card) => card()), reached })
      past.push(...passages.map((p) => said(p)), all)
    }
    // Once he has done the thing, all that is left is its check, if it has one.
    function after(passages, changes) {
      const replies = [away()]
      const cards = []
      if (check && !progress.rolls[obj.id]) {
        // Read when the page is drawn: a thought may take a point off him on it.
        const stat = () => progress[check.stat]
        replies.unshift(
          reply(checkTag(check) + check.question, () => {
            const result = rollCheck(stat(), check.difficulty)
            progress.rolls[obj.id] = result
            tone(result.pass ? 440 : 146.83)
            tone(result.pass ? 659.26 : 138.59, 0.21)
            const won = result.pass ? receive(check.give) : ''
            sync()
            after([you(check.question), rolled(result, true)], { notices: won })
          }),
        )
        cards.unshift(() => checkCard(check, { chance: odds(stat(), check.difficulty), base: stat() }))
      }
      page(passages, changes, replies, cards)
    }
    if (seen(obj)) {
      if (obj.id === 'piano') melody()
      const roll = check && progress.rolls[obj.id]
      // What it had to say is behind him. The last thing that happened is in front.
      if (roll) past.push(said(it(text(obj.result))))
      return after([roll ? rolled(roll) : it(text(obj.result))])
    }
    const missing = notes.filter((id) => !progress.read.includes(id))
    const locked = obj.id === 'piano' && missing.length > 0
    function investigate() {
      const did = you(text(obj.action))
      if (locked) {
        tone(196)
        tone(207.65, 0.4)
        return page(
          [
            did,
            it(
              'Wrong. The sound gets into your teeth. She always put the clues where you spent your evenings. At dinner, watching television, looking out at the rain.',
            ),
          ],
          { notices: notice(3 - missing.length + ' of 3 notes found', 'task') },
        )
      }
      if (obj.id === 'piano') melody()
      else tone({ C: 261.63, E: 329.63, G: 392 }[obj.note] || 349.23)
      progress.read.push(obj.id)
      // The eight things in 4B take three minutes each. Everything else takes one.
      progress.minutes += obj.minutes ?? 3
      Object.assign(progress.knows, obj.learns)
      let notices = ''
      for (const id of ['health', 'morale'])
        if (obj[id] && change(progress, id, 1)) notices += notice('+1 ' + cap(id), 'good')
      notices += receive(obj.give)
      sync()
      el('journal').classList.add('new')
      after([did, it(text(obj.result))], { noted: true, notices })
    }
    // Somebody's rule stands between him and it, and says so.
    const why = obj.needs?.(s)
    if (why) {
      tone(146.83, 0, 0.5, 0.05)
      return page([{ ...it(text(obj.intro)), lead: true }, it(why)])
    }
    page([it(text(obj.intro))], {}, [reply(text(obj.action), investigate), away('Leave it alone.')])
  }
  function melody() {
    ;[261.63, 329.63, 392, 523.25].forEach((hz, i) => tone(hz, 0.44 * i, 3.2, 0.12))
  }
  // A shut door says whose rule it is. It never just fails to open.
  function locked(door, why) {
    tone(146.83, 0, 0.5, 0.05)
    tone(138.59, 0.16, 0.6, 0.04)
    const secret = door.link && !known(door.link)
    open(
      'locked',
      secret ? locations[room].title : door.link ? door.link.title : door.label,
      'Shut  /  Floor ' + locations[room].floor,
      shutDoor(why, reduced()),
      [['Step back', close]],
    )
  }
  function discover(door, cross) {
    const link = door.link
    const why = shut(progress, door, room)
    if (why) {
      // He has tried this one. The routes page stops pointing him at it.
      if (!known(link) && !tried(link)) {
        progress.tried.push(link.id)
        sync()
      }
      return locked(door, why)
    }
    if (known(link)) return cross()
    progress.routes.push(link.id)
    sign(door, buttons[locations[room].doors.indexOf(door)])
    sync()
    el('journal').classList.add('new')
    tone(329.63, 0, 0.66, 0.046)
    tone(493.88, 0.13, 1.4, 0.035)
    open(
      'discovery',
      link.title,
      'Hidden passage  /  Floor ' + locations[room].floor,
      discoveredPassage(
        locations[room],
        locations[door.to],
        typeof link.story === 'function' ? link.story(state()) : link.story,
        reduced(),
        link.id,
      ),
      [
        [
          'Cross to ' + destination(door),
          () => {
            close()
            cross()
          },
        ],
        ['Stay here', close],
      ],
    )
  }
  // Search ordinary local doors first. Give one clue at a time, without
  // revealing where a hidden passage leads before the player reaches it.
  function nearestSecret() {
    const queue = [[room, []]],
      seen = new Set([room])
    for (const [key, path] of queue) {
      for (const d of locations[key].doors) {
        if (d.elevator) continue
        if (d.link && !known(d.link) && !tried(d.link)) return { key, path, link: d.link }
        if (seen.has(d.to) || d.link) continue
        queue.push([d.to, [...path, locations[d.to].title]])
        seen.add(d.to)
      }
    }
    return null
  }
  const ledgerTitle = () => 'Porter’s routes · ' + crossings.filter(known).length + ' / ' + crossings.length
  function ledger() {
    const here = locations[room]
    const clue = nearestSecret()
    const local = here.doors.find((d) => d.link)
    const signed = crossings.filter(known)
    const advice = clue
      ? '<h3>' +
        clue.link.title +
        '</h3><p>' +
        (clue.path.length ? 'Follow ' + clue.path.join(' → ') + '. ' : '') +
        'Look for a brass glint ' +
        (clue.path.length ? 'there' : 'here') +
        '. Use Tab or the eye to highlight the opening.</p>'
      : signed.length === crossings.length
        ? '<p>You know every crossing in the tower.</p>'
        : '<p>No more hidden doors nearby. Take a shortcut or try another floor.</p>'
    const waiting = crossings.filter((link) => !known(link) && tried(link)).length
    const shutNote = waiting
      ? '<p>' +
        (waiting === 1 ? 'One way through that you have found is' : waiting + ' ways through that you have found are') +
        ' shut to you for now. Each said what it wanted.</p>'
      : ''
    const actions = []
    if (local)
      actions.push([
        known(local.link) ? 'Take shortcut to ' + destination(local) : 'Investigate ' + local.link.title,
        () => {
          close()
          walk(local.spot, local, { detail: 2, timeStamp: performance.now() })
        },
      ])
    actions.push(['Resume', close])
    open(
      'ledger',
      ledgerTitle(),
      'Floor ' + here.floor + '  /  ' + here.title,
      waybook(signed, crossings.length, locations, room, advice + shutNote),
      actions,
    )
  }
  // Where she was last known to be, for the journal.
  const hers = (facts) =>
    facts.signeOutside
      ? 'The side door'
      : upstairs(facts)
        ? locations.studio.title
        : facts.signe === 'car'
          ? 'Elevator'
          : locations[whereabouts(facts) ?? 'hall'].title
  // Keep the journal as one continuous page. The index only points to
  // sections already on the page, so it cannot reveal an unseen entry.
  function journalIndex() {
    const tasks = paper.querySelector('.todo, details.closed')
    const sections = [
      ['Tasks', tasks, 'M4 5h2v2H4zM9 6h8M4 10h2v2H4zM9 11h8M4 15h2v2H4zM9 16h6'],
      ['Notes', paper.querySelector('.notes') || paper.querySelector('p'), 'M4 17l1-4L15 3l3 3L8 16zM13 5l3 3M4 18h12'],
      ['Encounters', paper.querySelector('.encounter'), 'M7 8a3.5 4 0 1 0 7 0 3.5 4 0 1 0-7 0M3 18q0-5 7.5-5t7.5 5Z'],
      ['Objects', paper.querySelector(':scope > h3'), 'M3 7l7-4 8 4v8l-8 4-7-4zM3 7l7 4 8-4M10 11v8M7 5l7 4'],
    ].filter(([, section]) => section)
    if (sections.length < 2 || panel.scrollHeight <= panel.clientHeight) return
    sectionIndex('Journal sections', sections, paper.querySelector('h2'))
  }
  // The inventory switches between one and two columns while the panel is open.
  window.addEventListener('resize', () => panel.onscroll?.())
  function sectionIndex(label, sections, heading) {
    const index = document.createElement('nav')
    index.className = 'journal-index'
    index.setAttribute('aria-label', label)
    heading.after(index)
    let jump, active = -1
    const buttons = sections.map(([name, section, path], i) => {
      const button = document.createElement('button')
      button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 21 21"><path d="${path}"/></svg>${name}`
      button.onclick = () => {
        const top = section.getBoundingClientRect().top - panel.getBoundingClientRect().top
        panel.scrollTop = i ? panel.scrollTop + top - index.offsetHeight - 14 : 0
        // Several short sections may share the final screen. Keep the chosen
        // one marked until the reader starts scrolling again.
        jump = panel.scrollTop
        mark(i)
      }
      index.append(button)
      return button
    })
    function mark(current) {
      if (current === active) return
      buttons[active]?.removeAttribute('aria-current')
      active = current
      buttons[current].setAttribute('aria-current', 'location')
    }
    panel.onscroll = (event) => {
      if (!index.offsetHeight || (event && jump === panel.scrollTop)) return
      jump = undefined
      const line = panel.getBoundingClientRect().top + index.offsetHeight + 18
      let current = 0
      for (let i = 1; i < sections.length; i++) {
        if (sections[i][1].getBoundingClientRect().top <= line) current = i
      }
      const bottom = panel.scrollTop > 0 && panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1
      mark(bottom ? sections.length - 1 : current)
    }
    panel.onscroll()
  }
  function journal() {
    el('journal').classList.remove('new')
    const solved = progress.read.includes('piano')
    const found = notes.map((id) =>
      progress.read.includes(id) ? objects.find((o) => o.id === id).note : '—',
    )
    const encounters = [...cast, ...scenes, ida, ferry, island]
      .map((person) => {
        const note = noteOn(person, progress)
        if (!note) return ''
        // Only illustrate the name printed on this entry. A telephone or
        // an overheard scene must not give away the person at the other end.
        const portrait = portraits.get(person.name)
        const location = person.id === 'signe' ? hers(progress.facts)
          : person === ida ? 'The quay'
          : person === ferry ? 'The last ferry'
          : person === island ? 'Island Light'
          : locations[person.room].title
        const face = portrait
          ? `<span class="miniature"><img width="54" height="54" alt="" decoding="async" data-face="${portrait}"></span>`
          : ''
        const byline = `<div class="label">${person.name} · <span>${location}</span></div>`
        return `<div class="encounter">${face}<div><h3>${person.title}</h3>${byline}</div></div><p>${note}</p>`
      })
      .join('')
    const proofs = proved(progress).length
    // Tasks first: what is open, each with its steps, then what is finished.
    const pages = book(progress)
    const page = (task) =>
      '<div class="todo ' +
      task.state +
      '"><h3>' +
      taskMark(task) +
      task.title +
      '</h3>' +
      (task.state === 'open'
        ? '<p>' +
          task.text +
          '</p>' +
          (task.steps.length
            ? '<ul>' + task.steps.map(([label, met]) => '<li' + (met ? ' class="met"' : '') + '>' + label + '</li>').join('') + '</ul>'
            : '')
        : '') +
      '</div>'
    const todo = pages.filter((task) => task.state === 'open')
    const closed = pages.filter((task) => task.state !== 'open')
    const tasksPage = pages.length
      ? '<div class="label">Tasks &nbsp; · &nbsp; ' +
        todo.length +
        ' open &nbsp; · &nbsp; ' +
        closed.length +
        ' closed</div>' +
        todo.map(page).join('') +
        (closed.length
          ? '<details class="closed"><summary>Closed &nbsp; · &nbsp; ' + closed.length + '</summary>' + closed.map(page).join('') + '</details>'
          : '') +
        '<div class="label notes">Notes</div>'
      : ''
    const content =
      tasksPage +
      '<p>' +
      (solved
        ? 'Ida left me two tickets. The ferry leaves at 23:40.'
        : 'My sister Ida is gone. She used to hide messages in the piano. I need three notes to open it.') +
      '</p>' +
      pianoPhrase(found) +
      proofTally(proofs) +
      (progress.read.length
        ? ''
        : '<p><i>Start with the dinner table, the television and the window.</i></p>') +
      encounters +
      progress.read
        .slice()
        .reverse()
        .map((id) => {
          const obj = everything.find((o) => o.id === id)
          const roll = progress.rolls[id]
          const check = obj.check ?? checks[id]
          return (
            '<h3 class="ledger-object">' +
            objectMark(id) +
            obj.title +
            '</h3><p>' +
            obj.entry +
            '</p>' +
            (roll ? '<p><i>' + (roll.pass ? check.pass : check.miss) + '</i></p>' : '')
          )
        })
        .join('')
    open('journal', 'The last ferry', 'Journal', content, [
      ['Resume', close],
      [ledgerTitle(), ledger],
      ...(progress.facts.night ? [['How the night ended', ending]] : []),
    ])
    journalIndex()
    // The standalone edition reads each portrait out of an embedded
    // resource. Wait until the entry approaches the panel in either direction.
    const faces = paper.querySelectorAll('.miniature img')
    if (!faces.length) return
    journalFaces ??= new IntersectionObserver((entries, observer) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || !target.isConnected || mode !== 'journal') continue
        observer.unobserve(target)
        const path = target.dataset.face
        target.src = window.roomArt ? window.roomArt(path) : path
      }
    }, { root: panel, rootMargin: '300px 0px' })
    for (const image of faces) journalFaces.observe(image)
  }
  const pips = (n) => '<i class="lit">●</i>'.repeat(n) + '<i>○</i>'.repeat(3 - n)
  // The skyline is confined to the gap between the job title and close button.
  const nightSky = `<svg class="porter-sky" viewBox="0 0 224 46" fill="none" aria-hidden="true">
    <circle cx="151" cy="20" r="14" fill="#dcb17a" opacity=".88"/>
    <path stroke="#b79e74" opacity=".7" d="M55 18h47m-36-3h21m42-3h28m7 3h16M17 25h32m134 0h26"/>
    <path fill="#486363" d="M1 36v-5h17v-4h7v6h10V22h9v6h3v-4h7v8h20v-8h8v3h19v-6h14v9h16V19h8v11h13v-7h9v4h10v-9h6v12h15v-6h5v5h13v7Z"/>
    <path fill="#15272b" stroke="#9abbb0" stroke-width=".8" d="M26 37v-6h34v-5h3v-4h8v9h18V20h6v-5h7v13h5V11h4V7h4V4h5v3h4v4h4v16h4v-4h8v8h6v-5h4v-5h8v9h11v-5h6v5h8v-2h13v5h9v4"/>
    <path stroke="#ffdda1" stroke-width="1.4" d="M117 4V0m-4 12v20m5-23v13m5-10v18M96 20v4m-3 3v5m7-10v5m35 1v4m20-8v4m-4 3v2m22-5v4M67 25v3"/>
    <path stroke="#d9bc89" d="M3 37h221m-139 3h48m-31 3h17m18-3h43m-41 3h17M57 40h16m101 3h11"/>
    <path fill="#b8cbbb" d="m46 9 1 2 2 1-2 1-1 2-1-2-2-1 2-1Zm43-4 1 3-1 3-1-3Zm102 5 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/>
  </svg>`
  function character() {
    panel.classList.toggle('still-portrait', reduced())
    const condition = (id, name, max) =>
      '<div class="row">' +
      el(id).querySelector('svg').outerHTML +
      name + ' <span>' + progress[id] + ' / ' + max + '</span>' +
      '<span class="bar" aria-hidden="true">' + el(id).querySelector('.bar').innerHTML + '</span></div>'
    const voiceRow = (voice) => {
      const score = level(progress, voice)
      return `<div class="row" data-level="${score}">${engraving(voice)}${voice}<span class="pips" role="img"
        aria-label="${score} out of 3">${pips(score)}</span></div>`
    }
    open(
      'character',
      'Elias Vale',
      'Night porter' + nightSky,
      '<div class="likeness"><span class="mount"><img src="' +
        document.querySelector('.portrait img').src +
        '" alt=""></span><p>Eleven years on the night shift. Tonight your sister’s apartment is lit up like a ship at sea.</p></div>' +
        '<div class="condition">' +
        condition('health', 'Health', 5) +
        condition('morale', 'Morale', Math.max(progress.morale, ceiling(progress))) +
        '</div><p><i>Food restores health. Familiar things can lift your spirits.</i></p>' +
        '<div class="label">Voices</div><div class="voices">' +
        voices.map(voiceRow).join('') +
        '</div><p><i>A voice is added to any check that names it. The first point in each comes from what you looked at in 4B. What you wear moves them, and so does what is on your mind.</i></p>',
      [
        ['Resume', close],
        ['On your mind' + (progress.unseen?.length ? ' <small>New</small>' : ''), () => mind()],
        ['What you have', pockets],
      ],
      true,
    )
    const controls = document.createElement('div')
    controls.className = 'porter-actions'
    controls.append(...paper.querySelectorAll('.choice'))
    // Reuse the number key as the mount so the three actions keep
    // their original hit areas and remain one stop each on the keyboard.
    const marks = [
      '<path d="M5 23V3h14v20H5" fill="#457574" stroke="#edc580"/><path d="M9 6h7v14H9z" fill="#162b30"/><path d="M18 4v18l-7-3V7Z" fill="#e7a45d"/><circle cx="13" cy="13" r="1.2" fill="#452623"/><path d="M3 23h19m-3-12h5l-2-2m2 2-2 2" stroke="#ffe0a4" stroke-width="1.6"/>',
      '<circle cx="12" cy="13" r="10" fill="#19373b" stroke="#6a9d95"/><path d="M16 4a9.6 9.6 0 1 0 5 14C11 21 7 8 16 4Z" fill="#ffe1a4"/><path d="m18 2 1.8 5.7L25 10l-5.2 1.8L18 17l-1.8-5.2L11 10l5.2-2.3Z" fill="#ed9a61"/><path d="m18 6 1 3 2.7 1-2.7 1-1 3-1-3-3-1 3-1Z" fill="#fff2c9"/>',
      '<path d="M10 3h6l7 4-2 6v9H5v-9L3 7Z" fill="#be8043" stroke="#e3b978"/><path d="M9 3h8l-4 10Z" fill="#9d2c24"/><path d="M9 2 6 8l3 1-1 2 5 4Zm8 0 3 6-3 1 1 2-5 4Z" fill="#ffe2a2"/><path d="M5 15h16m-8 0v7" stroke="#462425" stroke-width="2"/><path d="M7 18h4m4 0h4" stroke="#ffe7bb"/>',
    ]
    controls.querySelectorAll('em').forEach((key, i) => {
      key.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 26 25" fill="none" aria-hidden="true">${marks[i]}</svg>`)
    })
    paper.append(controls)
  }
  function modifier(voice, n) {
    const text = signed(n) + ' ' + voice
    return n < 0 ? '<span class="penalty">' + text + '</span>' : text
  }
  const shifts = (item) =>
    Object.entries(item.voices ?? {})
      // His father’s coat, once he wears it as that.
      .filter(([voice]) => !(item === items.greatcoat && voice === 'Instinct' && grown(progress, 'loaf')))
      .map(([voice, n]) => modifier(voice, n))
      .join(' · ')
  // Do it, and turn the page over again.
  const redo = (act, page) => () => {
    const left = act()
    tone(329.63, 0, 0.4, 0.04)
    sync()
    page(left)
  }
  // What is on his mind: four pockets, and whatever has come up and has not
  // been taken up (6.5). It says what a thought costs, and never what it becomes.
  function mind(parting) {
    // What he has not looked at yet is open. The rest is folded away.
    const fresh = progress.unseen ?? []
    if (fresh.length || !progress.mused) {
      progress.unseen = []
      progress.mused = true
      sync()
    }
    const { room: size, held, offered } = onHisMind(progress)
    const still = reduced()
    const full = held.length >= size
    const aside = ([who, text]) => '<p class="aside"><b>' + who + '</b> – ' + text + '</p>'
    const show = (t, open, state) =>
      '<details class="todo thought"' +
      (open ? ' open' : '') +
      '>' +
      thoughtHeading(t, state) +
      t.voices.map(aside).join('') +
      '<p>' +
      t.text +
      '</p><p class="effect">' +
      (t.effect.length ? '<b>' + t.effect.join(' · ') + '</b> ' : '') +
      (t.note ?? '') +
      '</p></details>'
    const options = [['Resume', close]]
    for (const t of offered)
      options.push([
        thoughtSeal(t, still) + '<span><small>' +
          (full
            ? 'No room. Put something down first'
            : progress.facts.night
              ? 'The night is over'
              : progress.minutes + t.minutes > bell
                ? t.minutes + ' min · not enough of the night left'
                : t.minutes + ' min · ready at ' + hhmm(progress.minutes + t.minutes)) +
          '</small>Take up: ' +
          t.title +
          '</span>',
        full ? () => tone(146.83, 0, 0.4, 0.04) : redo(() => void carry(progress, t.id), mind),
        full ? 'dark' : '',
      ])
    for (const t of held)
      if (!t.fast) {
        const price = [t.costs && '−1 Morale', t.final && 'it will not come back'].filter(Boolean).join(' · ')
        const put = redo(() => drop(progress, t.id) && t.adieu, mind)
        // The numbers move up when he takes a thought up. What cannot be undone is asked twice.
        const ask = () =>
          open('mind', t.title, 'Put it down?', '<p>' + price[0].toUpperCase() + price.slice(1) + '.</p>', [['Keep it', () => mind()], ['Put it down', put]], true)
        options.push([
          thoughtSeal(t, still) + '<span><small>' + (price || 'The minutes are lost') + '</small>Put down: ' + t.title + '</span>',
          t.final ? ask : put,
        ])
      }
    const list = (title, items, draw) =>
      items.length ? '<div class="label section">' + title + '</div>' + items.map(draw).join('') : ''
    open(
      'mind',
      'On your mind',
      pigeonholes(held, size),
      (parting ? aside(parting) : '') +
        (held.length + offered.length
          ? '<p><i>A thing you take up costs you something while you turn it over. After so many minutes of the night it wears in, and is about something else.</i></p>'
          : emptyRack(reduced()) + (progress.offered.length
            ? '<p><i>Nothing, for the moment.</i></p>'
            : '<p><i>Nothing yet. It fills up with whatever you keep doing.</i></p>')) +
        list('Come up tonight', offered, (t) => show(t, true, t.minutes + ' min')) +
        list(
          'Turning over',
          held.filter((t) => !t.worn),
          (t) => show(t, fresh.includes(t.id) || !offered.length, t.at > bell ? 'Not tonight' : t.left + ' min · ' + hhmm(t.at)),
        ) +
        list('Worn in', held.filter((t) => t.worn), (t) => show(t, fresh.includes(t.id), t.effect.join(' · ') || 'For good')),
      options,
      true,
    )
    // Reach the numbered actions without folding the passages being read.
    if (held.length + offered.length) {
      const rack = paper.querySelector('.pigeonholes').parentElement
      const resume = paper.querySelector('.choice')
      const jump = document.createElement('button')
      jump.className = 'mind-jump'
      jump.innerHTML = '<svg aria-hidden="true" viewBox="0 0 18 18"><path d="M9 2v10m-5-5 5 5 5-5M3 16h12"/></svg><span></span>'
      rack.append(jump)
      let returning
      const update = () => {
        jump.hidden = panel.scrollHeight <= panel.clientHeight
        const up = panel.scrollTop > 0 && (resume.getBoundingClientRect().top <= rack.getBoundingClientRect().bottom + 12 ||
          panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1)
        if (up === returning) return
        returning = up
        jump.classList.toggle('return', up)
        jump.setAttribute('aria-label', up ? 'Back to thoughts' : 'Jump to actions')
        jump.lastElementChild.textContent = up ? 'Top' : 'Actions'
      }
      jump.onclick = () => {
        if (returning) {
          panel.scrollTop = 0
          paper.querySelector('summary').focus({ preventScroll: true })
        } else {
          panel.scrollTop += resume.getBoundingClientRect().top - rack.getBoundingClientRect().bottom - 6
          resume.focus({ preventScroll: true })
        }
        update()
      }
      for (const item of paper.querySelectorAll('.thought')) item.ontoggle = update
      panel.onscroll = update
      update()
    }
  }
  const outlines = {
    coat: 'M3 18l2-12 6-3 3 5 3-5 6 3 2 12h-4l-1-7 1 10H7l1-10-1 7ZM11 4l3 5 3-5M14 8v12',
    lapel: 'M3 6h22v12H3ZM6 9h16M6 12h11M6 15h8',
    wrist: 'M9 6l1-5h8l1 5M9 18l1 5h8l1-5M14 5a7 7 0 1 0 .01 0M14 8v4l3 2M22 10v3',
    feet: 'M3 4h9l2 7 9 3 2 5H3ZM3 16h21M10 8h4M11 11h4',
    head: 'M2 15h24l-5 3H7ZM6 15l2-10 6 2 6-2 2 10M7 12h14',
  }
  const vacant = (place) =>
    '<svg aria-hidden="true" viewBox="0 0 28 24"><path d="' + outlines[place] + '"/></svg>'
  // Five places to wear a thing, two hands, and whatever goes between the
  // pages of the Night Book.
  function pockets() {
    const { wearing, owned, hands, kept, desk } = progress
    const entry = (id) =>
      '<article class="belonging">' + keepsake(id) + '<h3>' + items[id].name + '</h3><p>' + about(progress, id) +
      '</p>' + (id === 'door-print' ? frameNine('print', true) : '') + '</article>'
    const worn = Object.entries(places)
      .map(([place, name]) => {
        const item = items[wearing[place]]
        const onPeg = wearing[place] === 'greatcoat' && progress.facts.coat === 'left'
        const empty = onPeg || !item
        const icon = empty ? vacant(place) : keepsake(wearing[place])
        const change = empty ? '' : shifts(item)
        const bare = place === 'lapel' ? 'Nothing<small>' + modifier('Duty', -1) + '</small>' : 'Bare'
        const detail = onPeg ? 'On its peg, at Island Light' : item ? item.name : bare
        return (
          '<div class="row worn' + (empty ? ' unworn' : '') + '">' +
          '<div class="slot">' + icon + '</div><b>' + name + '</b><span>' +
          detail + (change ? '<small>' + change + '</small>' : '') + '</span></div>'
        )
      })
      .join('')
    const options = [['Resume', close]]
    const again = (act) => redo(act, pockets)
    if (grown(progress, 'refundable') && kept.includes('tickets') && !progress.knows.ticketSpent)
      options.push([
        '<span><small>For good</small>Tear the stubs off the tickets</span>' + keepsake('tickets'),
        again(() => tear(progress)),
      ])
    for (const id of owned) {
      const item = items[id]
      if (wearing[item.place] === id) continue
      const change = shifts(item)
      options.push([
        '<span><small>' + places[item.place] + (change ? ' · ' + change : '') + '</small>Put on: ' + item.name + '</span>' + keepsake(id),
        again(() => wear(progress, id)),
      ])
    }
    for (const place of Object.keys(places))
      if (wearing[place] && removable(place))
        options.push(['Take off: ' + items[wearing[place]].name + keepsake(wearing[place]), again(() => strip(progress, place))])
    for (const id of hands)
      if (items[id].eat) {
        const good = Object.entries(items[id].eat)
          .map(([stat, n]) => stat[0].toUpperCase() + stat.slice(1) + ' +' + n)
          .join(', ')
        options.push([
          '<span><small>' + good + '</small>' + (items[id].drink ? 'Drink: ' : 'Eat: ') + items[id].name + '</span>' + keepsake(id),
          again(() => eat(progress, id)),
        ])
      }
    open(
      'pockets',
      'What you have',
      'Worn, held and kept',
      '<div class="outfit">' + fitting(wearing, progress.facts, reduced()) + worn + '</div><div class="satchel">' +
        '<div class="label section">In your hands · ' +
        hands.length +
        ' of 2</div>' +
        (hands.map(entry).join('') ||
          '<p><i>Both empty.' +
            (progress.knows.boards ? ' A full hand counts against you at the side door.' : '') +
            '</i></p>') +
        (desk.length
          ? '<div class="label section">Left on your desk in the lobby</div>' +
            deskTray(desk) +
            '<p>' +
            desk.map((id) => items[id].name).join(', ') +
            '.</p>'
          : '') +
        '<div class="label section">Kept · ' +
        kept.length +
        '</div>' +
        (kept.map(entry).join('') || '<p><i>Nothing yet. Papers and keys go here.</i></p>') + '</div>',
      options,
    )
    const controls = document.createElement('div')
    controls.className = 'kit-actions'
    controls.append(...paper.querySelectorAll('.choice'))
    paper.append(controls)
    // In a single column all the kept objects sit between the outfit and the actions.
    if (kept.length || hands.length) {
      const labels = paper.querySelectorAll('.satchel .section')
      sectionIndex('Inventory sections', [
        ['Worn', paper.querySelector('.outfit'), 'M7 6a3 3 0 1 1 3 3v1l-8 5v2h17v-2l-9-5'],
        ['Held', labels[0], 'M3 11V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v8l2-3q3-2 2 1l-5 8H7z'],
        ['Kept', labels[labels.length - 1], 'M3 6h15v12H3zM7 6V3h7v3M3 10l7.5 3 7.5-3M10.5 11v4'],
        ['Actions', controls, 'M3 5h2M3 10h2M3 15h2M8 5h10M8 10h10M8 15h7'],
      ], paper.querySelector('.label'))
    }
  }
  function ending() {
    outside = false
    // She stops, if he goes out in the middle of it.
    play([])
    progress.ended = true
    progress.facts.over ??= progress.minutes
    sync()
    const { night, sailed, crossed, midnight, named } = progress.facts
    const within = sailed && !!progress.people.ferry
    const landed = crossed && !!progress.people.island
    const [title, told] = named ? ['By Hand'] : crossed ? ['Island Light'] : (endings[night] ?? ['The night is over', ''])
    const rail = ashore[night]
    const text = named ? homeward(progress) : landed ? waiting(progress) : crossed ? landfall(progress) : within ? adrift(progress) : sailed ? sailing(progress) : typeof told === 'function' ? told(progress) : told
    if (rail) {
      quay.show(landed ? ground(progress) : within ? berth(progress, !crossed) : sailed ? 'sea' : shore(), lights())
      // What comes next is painted while he is reading this.
      if (crossed) quay.prepare(next(progress))
      else if (sailed) quay.prepare(ahead(progress))
      else quay.prepare({ roofs: ['step', 'alley', 'sea'], 'hour-early': ['in', 'quay', 'sea'] }[night] ?? ['sea'])
    }
    const s = state()
    const had = [
      [proved(progress).length, proved(progress).length + ' of 10 proofs that she came'],
      [s.knows.chair, 'the far side of the chair'],
      [s.knows.selmaAnswered, 'your mother’s answer'],
      [s.knows.arvidAlive, 'word of your father'],
      [s.knows.ida, 'the way to the boat'],
      [s.knows.rang, 'two minutes of your sister'],
    ]
      .filter(([yes]) => yes)
      .map(([, what]) => what)
    open(
      'ending',
      title,
      (crossed ? clock(progress) : sailed ? 'The last ferry' : hhmm(progress.facts.over)) + (crossed && !named ? '' : '  /  The night is over'),
      '<p>' +
        text +
        '</p>' +
        (had.length && !sailed ? '<p><i>You had with you: ' + had.join(', ') + '.</i></p>' : ''),
      [
        ...(rail && !sailed ? [['<span>' + (progress.people.ida ? 'Go back to her.' : rail) + '</span>', meet]] : []),
        ...(sailed && !crossed ? [['<span>' + (within ? 'Go back to her.' : 'Go in, out of the rain.') + '</span>', crossing]] : []),
        ...(crossed && !named ? [['<span>' + (landed ? 'Go back to them.' : 'Go down the gangway.') + '</span>', landing]] : []),
        ...(crossed && midnight === 'book' ? [['<span>Midnight again. The purser’s radio.</span>', radio]] : []),
        ['Walk the building', close],
        [
          'Start the night again',
          () => {
            localStorage.removeItem(key)
            location.reload()
          },
        ],
      ],
    )
  }
  // Called every frame. Nothing interrupts a panel that is already open.
  function hour() {
    if (mode || el('game').classList.contains('crossing')) return
    if (progress.facts.night) {
      // Over the roofs he goes past eleven sitting down. The building does not.
      if (progress.minutes >= eleven && !progress.beats.includes('eleven')) {
        progress.beats.push('eleven')
        progress.facts.eleven = notices(progress)
      }
      if (!progress.ended) ending()
      return
    }
    // The held minute is over: the bell finishes its stroke.
    if (progress.facts.held === 'spent') {
      progress.facts.held = 'rung'
      sync()
      return ring(true)
    }
    // An hour he sat through is not announced after the one that followed it.
    const due = beats.filter(([minute, id]) => progress.minutes >= minute && !progress.beats.includes(id))
    // She has gone up to read it. Nothing after eleven happens until she has.
    const hers = upstairs(progress.facts) && due.some(([, id]) => id === 'eleven')
    if (hers) due.length = due.findIndex(([, id]) => id === 'eleven') + 1
    if (!due.length || (progress.open && !hers)) return
    progress.beats.push(...due.map(([, id]) => id))
    // Whether he heard it or slept through it, the building did.
    if (due.some(([, id]) => id === 'eleven')) progress.facts.eleven = notices(progress)
    // At half past she goes round, from wherever he had got her to.
    const beside = whereabouts(progress.facts) === room && locations[room].floor
    if (due.some(([, id]) => id === 'lamps') && goRound(progress)) progress.facts.lift = 'lobby'
    const [, id, text] = due.at(-1)
    toast.hidden = true
    if (hers) return air()
    // What the hour finished is said after the hour, not under it.
    sync(true)
    const say = (line, chime) => announce([line, ...unsaid()].join('  ·  '), chime)
    if (id === 'eleven') {
      callsign()
      return say(text(progress), false)
    }
    if (text) return say(typeof text === 'function' ? text(progress, beside) : text)
    ring(false)
  }
  // 23:39. Twice, if he has asked for a minute in between.
  function ring(again) {
    // With the wire off the hammer there is nothing to hear. He hears it.
    const quiet = progress.facts.bell === 'silenced'
    if (!quiet) {
      tone(523.25, 0, 2.2, 0.07)
      tone(523.25, 0.9, 2.2, 0.06)
    }
    const source = spare(progress)
    const { passages, where } = bellPage(progress, again)
    // It has come to whatever floor this is, and so has she.
    place(progress, stops.find(([floor]) => floor === locations[room].floor)[1], 'ring')
    if (where === 'lift') progress.facts.signe = 'lift'
    sync(true)
    const reply = (label, callback, stage) => [
      '<span>' + label + (stage ? ' <span class="stage">' + stage + '</span>' : '') + '</span>',
      callback,
    ]
    // The lift is the one speaking, so the page is a conversation with it.
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    turn({
      open,
      heading: { name: 'The lift', role: '23:39', title: 'Twenty to midnight' },
      past: [],
      passages,
      notices: notice('The clock has stopped. Nothing else answers until this is settled.'),
      replies: [
        reply(where === 'lift' ? 'Get in beside her.' : 'Get in.', close, '[Leave.]'),
        ...(source ? [reply('“Give me a minute.”', asked, source === 'slip' ? '[Your own slip.]' : '[Your father’s watch.]')] : []),
      ],
    })
  }
  // Eleven o'clock, wherever he has got to: Signe reads the correction (5.4).
  function air() {
    progress.facts.air = 'live'
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    // Whatever this finishes is said after she has.
    sync()
    callsign(0, {})
    turn({
      open,
      heading: { name: 'The loudspeaker', role: '23:00', title: 'A correction' },
      past: [],
      passages: airPage(progress, room),
      notices: '',
      replies: [['<span>Stand there till it clicks off.</span>', close]],
    })
  }
  // Ida, on the quay. Whichever way he leaves it, the card is still there.
  function meet() {
    outside = true
    quay.show(shore())
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    const tide = (quiet) => {
      sync(quiet)
      quay.show(shore())
    }
    startConversation(ida, { progress, open, close, sync: tide, voice: () => {}, tasks: () => taskNews.splice(0) })
  }
  // The saloon, and the three hours in it. If there is anybody to read the book
  // at midnight he goes out to the stern to hear it, and comes back in.
  const listening = () => progress.people.ferry?.node === 'listening'
  function crossing() {
    if (listening() && !progress.facts.heard) return radio()
    outside = true
    // It is not over until he is off the boat, even if the page is closed on it.
    progress.ended = false
    const here = () => {
      quay.show(berth(progress), lights())
      quay.prepare(ahead(progress))
    }
    here()
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    startConversation(ferry, {
      progress,
      open,
      close: () => (listening() ? radio() : close()),
      sync: (quiet) => {
        sync(quiet)
        here()
      },
      voice: () => {},
      tasks: () => taskNews.splice(0),
    })
  }
  // The slip, the kitchen, the lamp at four, and the morning.
  function landing() {
    outside = true
    progress.ended = false
    const here = () => {
      quay.show(ground(progress))
      quay.prepare(next(progress))
    }
    here()
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    startConversation(island, {
      progress,
      open,
      close,
      sync: (quiet) => {
        sync(quiet)
        here()
      },
      voice: () => {},
      tasks: () => taskNews.splice(0),
    })
  }
  // Midnight, from the boat: Signe reads the Night Book to the building (9.3).
  function radio() {
    outside = true
    quay.show('sea', [])
    el('game').classList.add('talking')
    panel.classList.add('conversation')
    turn({
      open,
      heading: { name: 'The purser’s radio', role: '00:00', title: 'The reading of the book' },
      past: [],
      passages: reading(stood()),
      notices: '',
      replies: [listening() ? ['<span>Go back in, out of the cold.</span>', crossing] : ['<span>Turn it down.</span>', close]],
      reached: ({ floor, lit }) => {
        if (lit) quay.floor(floor)
        // The last order in it. After that every light that is on stays on.
        if (floor !== lines.at(-1)[0]) return
        progress.facts.heard = true
        sync(true)
      },
    })
  }
  // The line he has stalled with all night, and this time it is a claim.
  function asked() {
    const source = claim(progress)
    if (!source) return close()
    sync()
    open(
      'bell',
      'One minute',
      '23:39  /  Claimed',
      (source === 'slip'
        ? '<p>You say it aloud, to the bell. “Give me a minute.” ' +
          (progress.stalls?.length
            ? 'You have said it all night to anyone who wanted anything.'
            : 'You have said it for eleven years to anyone who wanted anything.') +
          ' This time you put the Bureau’s slip on it.</p>' +
          '<p>The hammer stops an inch off the cup, mid-stroke, and stays there. On 1440 a pen moves in a ledger: VALE, E. One minute. Purpose, in your hand: <i>a word with somebody.</i></p>'
        : '<p>You give your father’s watch a quarter turn and say it. “Give me a minute.” The company’s minute, never pledged and never drawn, because nobody thought to.</p>' +
          '<p>The hammer stops an inch off the cup, mid-stroke, and stays there. The second hand on the watch goes round once, and you have not let it go.</p>') +
        '<p>Every button in the lift is lit.</p>' +
        '<p class="gain">One conversation, anywhere, and nothing said in it costs time. Then the bell finishes its stroke.</p>',
      [['Go on', close]],
    )
  }
  function settings() {
    open(
      'settings',
      'Controls',
      'Paused',
      controlGuide,
      [
        ['Resume', close, 'resume'],
        [
          progress.sound ? 'Mute sound' : 'Enable sound',
          () => {
            toggleAudio()
            settings()
          },
          progress.sound ? 'switch on' : 'switch',
        ],
        [
          reduced() ? 'Enable ambient motion' : 'Reduce ambient motion',
          () => {
            progress.reducedMotion = !reduced()
            applyMotion()
            sync()
            settings()
          },
          reduced() ? 'switch' : 'switch on',
        ],
        [
          'Reset camera' + cameraMark,
          () => {
            view.reset()
            close()
          },
        ],
        [
          progress.open ? 'Lock the tower again' : 'Unlock every door (look around freely)',
          () => {
            progress.open = !progress.open
            sync()
            settings()
          },
          progress.open ? 'switch on' : 'switch',
        ],
        [
          'Restart story' + restartMark,
          () =>
            open(
              'confirm',
              'Restart story?',
              'Apartment 4B',
              '<p>This clears your journal and resets your character.</p>',
              [
                ['Keep playing', close],
                [
                  'Restart' + restartMark,
                  () => {
                    localStorage.removeItem(key)
                    location.reload()
                  },
                ],
              ],
            ),
        ],
      ],
    )
    // Keep the same button and shortcut order at every width.
    const bar = paper.querySelector('.label')
    const place = document.createElement('span')
    place.textContent = locations[room].title
    const time = document.createElement('time')
    time.textContent = hhmm(progress.minutes)
    bar.append(place, time)

    const menu = document.createElement('div')
    menu.className = 'pause-actions'
    menu.append(...paper.querySelectorAll('.choice'))
    const seal = document.createElement('div')
    seal.className = 'pause-seal'
    seal.setAttribute('aria-hidden', 'true')
    seal.innerHTML = harbour
    seal.append(document.querySelector('.location .tower').cloneNode(true))
    menu.append(seal)
    bar.after(menu)
    const guide = paper.querySelector('.control-guide')
    guide.prepend(paper.querySelector('h2'))
    if (reduced()) menu.classList.add('still')
  }
  function toggleAudio() {
    progress.sound = !progress.sound
    audio(progress.sound)
    sync()
  }
  function hotkey(id, callback) {
    return () => (mode === id ? close() : callback())
  }
  el('audio').onclick = toggleAudio
  el('settings').onclick = settings
  el('character').onclick = character
  el('routes').onclick = ledger
  el('journal').onclick = journal
  el('pockets').onclick = pockets
  el('eye').onclick = toggleEye
  el('close').onclick = veil.onclick = close
  window.addEventListener('pointerdown', () => audio(progress.sound), { once: true })
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || el('game').classList.contains('crossing')) return
    const k = e.key.toLowerCase()
    if (k === 'escape') return mode ? close() : settings()
    if (k === 'j') return hotkey('journal', journal)()
    if (k === 'r') return hotkey('ledger', ledger)()
    if (k === 'c') return hotkey('character', character)()
    if (k === 'i') return hotkey('pockets', pockets)()
    // Not in the middle of somebody else's sentence.
    if (k === 'm' && mode !== 'talk') return hotkey('mind', () => mind())()
    if (k === 'tab') {
      e.preventDefault()
      if (!mode) return toggleEye()
      const list = Array.from(panel.querySelectorAll('button,summary')).filter((b) => b.getClientRects().length)
      list[(list.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus()
    }
    if (!mode && highlight && (k === 'arrowright' || k === 'arrowleft')) {
      e.preventDefault()
      const i = buttons.indexOf(document.activeElement)
      const next = k === 'arrowright' ? i + 1 : Math.max(0, i) - 1
      const btn = buttons[(next + buttons.length) % buttons.length]
      const box = btn.getBoundingClientRect()
      if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) view.fullRoom()
      btn.focus({ preventScroll: true })
      return
    }
    if (mode === 'elevator') {
      const index = stops.filter(([, name]) => name !== room).findIndex(([floor]) => floorKey(floor) === k)
      return actions[index]?.()
    }
    // Space and Enter read on. They never pick a reply and never shut the panel.
    if (mode === 'talk' && (k === ' ' || k === 'enter')) {
      const more = panel.querySelector('.continue')
      if (more || document.activeElement === el('close')) e.preventDefault()
      if (more) return more.click()
      return
    }
    if (mode) actions[Number(k) - 1]?.()
    else if (k === '0') view.fullRoom()
  })
  sync()
  changeRoom('apartment')
  function locate(dom, x, y, marker = false) {
    const [left, top] = view.pixel(x, y)
    dom.style.left = left + 'px'
    dom.style.top = top + 'px'
    if (marker) {
      dom.style.setProperty('--mark-x', left + 'px')
      dom.classList.toggle('below', top < 64)
      dom.classList.toggle('offscreen', left < -18 || left > innerWidth + 18)
    }
  }
  function render(p, dest) {
    hour()
    // A page that opens over it does not cost him the sentence.
    const now = performance.now()
    if (saying && mode) saying.until += now - saying.seen
    if (saying) saying.seen = now
    // Nor does it hang over the doors when she has gone.
    if (saying && (now > saying.until || upstairs(progress.facts) || progress.facts.signeOutside)) hush()
    over.hidden = !saying || !!mode
    if (saying) {
      const [x, y] = view.pixel(saying.at.x, saying.at.y - saying.height)
      // Clear of her name, and never off the side of the picture.
      const half = over.offsetWidth / 2 + 12
      over.style.left = Math.min(Math.max(x, half), innerWidth - half) + 'px'
      over.style.top = Math.max(y - 54, over.offsetHeight + 12) + 'px'
    }
    const cat = highlight && p.h === 0 && view.cat
    catLabel.hidden = !cat
    if (cat) {
      const [x, y] = view.pixel(cat.position.x, cat.position.y - 31 * locations[room].playerScale)
      // Hang the call sign away from the player's face. Limit its travel
      // near the edges so the pointer still lands above the cat.
      const [playerX] = view.pixel(p.x, p.y)
      const shift = Math.max(68 - x, Math.min(innerWidth - 68 - x, 2 * (x - playerX)))
      catLabel.style.setProperty('--shift', Math.max(-44, Math.min(44, shift)) + 'px')
      catLabel.style.left = x + 'px'
      catLabel.style.top = y + 'px'
    }
    el('level').textContent = locations[room].level(p)
    // The west aisle exit is directly behind Vera at overview scale.
    const aisle = room === 'cinema' && locations[room].doors.find((door) => door.to === 'neon')?.area
    const edge = aisle ? view.pixel(aisle.x + aisle.width, aisle.y) : undefined
    for (const [person, btn] of contacts) {
      const at = stance(person)
      const anchor = person.labelAt ?? at
      const [x, y] = view.pixel(anchor.x, anchor.y - at.height)
      tags.move(btn, x, y, view.pixel(anchor.x, anchor.y)[1], edge)
    }
    if (view.overview && contacts.size) {
      const { camera, doors, playerScale } = locations[room]
      const [x, y] = camera.center,
        [w, h] = camera.extent
      const box = (x, y, width, height) => {
        const [left, top] = view.pixel(x, y)
        const [right, bottom] = view.pixel(x + width, y + height)
        return { left, top, right, bottom }
      }
      tags.layout({
        ...box(x - w, y - h, 2 * w, 2 * h),
        player: box(p.x - 24 * playerScale, p.y - 112 * playerScale, 48 * playerScale, 116 * playerScale),
        doors: doors.map(({ area: a }) => box(a.x, a.y, a.width, a.height)),
      })
    } else tags.layout(null)
    locations[room].doors.forEach((door, i) => {
      const btn = buttons[i]
      const { x, y, width, height } = door.area
      const [left, top] = view.pixel(x, y)
      const [right, bottom] = view.pixel(x + width, y + height)
      btn.style.left = left + 'px'
      btn.style.top = top + 'px'
      btn.style.width = right - left + 'px'
      btn.style.height = bottom - top + 'px'
    })
    for (const obj of everything) if (obj.room === room) locate(obj.markEl, ...obj.mark, true)
    if (dest) locate(el('destination'), dest.x, dest.y)
    el('destination').style.display = dest ? 'block' : 'none'
  }
  // The lift goes where the porter has been rung for. A dark button says why.
  function elevator(ride, refusal = '', west) {
    // On foot he gets ahead of the lift. It comes when he rings, and so does she.
    if (!refusal) {
      const said = called(progress, room, west)
      place(progress, room, 'ring')
      sync(true)
      if (said) refusal = '<p class="aboard">' + said + '</p>'
    }
    const stop = stops.find(([, name]) => name === room)
    const others = stops.filter(([, name]) => name !== room)
    const lit = others.filter(([floor]) => !dark(progress, floor)).length
    const rung = ringing(progress)
    const choices = others.map(([floor, to, detail], i) => {
      const why = dark(progress, floor)
      const key = floorKey(floor).toUpperCase()
      return [
        '<span class="floor-code">' +
          floor +
          '</span><span>' +
          locations[to].title +
          '<small>' +
          (why ? 'Not lit' + (rung.includes(floor) ? ' · ringing' : '') : rung.includes(floor) ? 'Ringing' : detail) +
          '</small></span>' +
          floorSign(to) +
          (key === '0' ? '<kbd class="zero">' : '<kbd>') +
          key +
          '</kbd>',
        why
          ? () => {
              tone(146.83, 0, 0.5, 0.05)
              elevator(ride, '<p class="refusal"><b>' + floor + '</b> ' + why + '</p>')
            }
          : () => {
              close()
              ride(to)
            },
        [
          why ? 'dark' : callDirection(stops.indexOf(stop), i),
          rung.includes(floor) && 'ringing',
          i >= others.length / 2 && 'lower-bank',
        ]
          .filter(Boolean).join(' '),
      ]
    })
    open(
      'elevator',
      'Choose a floor',
      'Elevator  /  ' + stop[0] + ' · ' + locations[room].title + (lit < others.length ? '  /  ' + lit + ' lit' : ''),
      liftDial(stop) + callLamps() + refusal,
      choices,
    )
  }
  return {
    changeRoom,
    // Keep the destination lit through room loading, however long it takes.
    beginCrossing(liftTo) {
      const indicator = el('lift-ride')
      indicator.replaceChildren()
      if (liftTo) {
        const from = stops.findIndex(([, name]) => name === room)
        const stop = stops.find(([, name]) => name === liftTo)
        indicator.classList.toggle('still', reduced())
        indicator.style.setProperty('--departure', liftAngle(from) + 'deg')
        indicator.innerHTML =
          liftSignal(from, stops.indexOf(stop)) +
          liftDial(stop, true) +
          '<span class="floor-code">' + stop[0] + '</span>' +
          '<span>' + locations[liftTo].title + '</span>'
      }
      el('game').classList.add('crossing')
    },
    // On the quay, or the boat. There is no room under that.
    outdoors: quay.shown,
    exits(hover) {
      if (mode) return
      const focus = buttons.indexOf(document.activeElement)
      return {
        focus: focus >= 0 ? focus : locations[room].doors.indexOf(active),
        hover,
        survey: highlight && !el('game').classList.contains('immersive'),
      }
    },
    discover,
    loadError(title) {
      open(
        'error',
        title,
        'Room unavailable',
        '<p>The room artwork could not load. Check the game files and try the door again.</p>',
        [['Back', close]],
      )
    },
    elevator,
    // Null when the door is open to him.
    shut: (door) => shut(progress, door, room),
    locked,
    thingAt: (x, y) =>
      everything.find((o) => here(o) && Math.hypot(o.mark[0] - x, (o.mark[1] - y) * 1.3) < o.radius),
    talk,
    // Somebody who has gone somewhere else tonight is not there to be clicked.
    present: (person) => !person.away?.(progress.facts),
    examine,
    render,
    show,
    busy: () => !!mode,
    // Whoever he is in the middle of talking to.
    partner: () => partner,
    select(obj) {
      active = obj
      show()
    },
  }
}
