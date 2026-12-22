import { point } from './navigation.js'
import { bell, eleven, lampsDown, lastWaltz } from './locks.js'
import { byHim, cleared, upstairs } from './air.js'
import { notYet, sorry } from './habits.js'
import { riding } from './lift.js'
import { initial } from './npcs/aboard.js'
import { hut } from './ida.js'

// Things to look at outside the apartment. The mark is on the prop and the
// approach is on the floor, both on that room's own print.
//   needs   a sentence saying why it cannot be done yet, or nothing
//   when    whether it is there at all
//   give    what it puts in his hands, his pockets or on his back
//   learns  what he knows afterwards, anywhere in the building
// A thing with `nodes` is a scene, and runs on the dialogue engine.
const say = (text, to, when) => ({ text, to, when })
const everyFloor = (s) => cleared(s) && s.facts.eleven === 'correction'
const atBell = (s) => s.minutes() >= bell && !s.facts.night
// The wire is off the hammer on twelve. Twenty to midnight still comes.
const quiet = (s) => s.facts.bell === 'silenced'
const ring =(s) => (s.facts.nightKeys ?? 'elias') === 'elias' || s.trust() >= 2
// Order 318 is over, however it was ended.
const danced = (s) => ['struck', 'cadence'].includes(s.facts.dancing)
// Only an order nobody has touched, or one he initialled, still sends it up.
const pearUp = (s) => !s.facts.pear || s.facts.pear === 'kept'
// She went round at half past, and is on the step (5.5).
const outside = (s) => !!s.facts.signeOutside && s.minutes() >= lampsDown
// Ines holds the ferry for a passenger in transit, and Signe has asked her to.
const ferryHeld = (s) => !!s.knows.greenLamp && s.trust() >= 5
const appeared = (s) => (s.minutes() >= bell ? '23:40' : hhmm(s))

// The Door. Every line is set on another floor and shown by name before the
// dice. Nothing in this scene can raise the number except emptying his hands.
const bolt = {
  id: 'bolt',
  stat: 'morale',
  difficulty: 18,
  miss: 'held',
  voice: 'Instinct',
  white: true,
  low: true,
  mods: [
    [(s) => (s.worn('return-by-hand') ? 1 : -1) * s.voice('Duty'), 'Duty'],
    [+2, 'The report is cleared', (s) => cleared(s) && !everyFloor(s)],
    [+2, 'The report is cleared, and every floor has heard it', everyFloor],
    [+1, 'You signed for the knocking', (s) => !cleared(s) && s.facts.strikeReport === 'partial'],
    [-1, 'The report stands as it was', (s) => !cleared(s) && s.facts.strikeReport === 'unchanged'],
    [-2, 'You signed a lie', (s) => !cleared(s) && s.facts.strikeReport === 'fabricated'],
    [+1, 'No bell', quiet],
    [-1, 'Eleven years of answering bells', (s) => !quiet(s) && !s.worn('two-short')],
    [+2, 'Two short, one long', outside],
    [+1, 'Two short, one long, off a tape', (s) => s.flags.played && !outside(s)],
    [+1, 'You walked round the chair', (s) => s.knows.chair],
    [-1, '“He’ll open.”', (s) => s.knows.heOpen && !s.knows.corner],
    [+2, '“He’ll open.” He was at the corner', (s) => s.knows.corner],
    [+1, 'The way to the boat is drawn in red', (s) => s.knows.ida],
    [+1, 'Your sister asked what you had had to eat', (s) => s.knows.rang && !s.knows.ida],
    [+1, 'Your mother answered', (s) => s.knows.selmaAnswered],
    [+1, 'You answered it yourself', (s) => s.knows.answered],
    [-1, 'You have the book by heart', (s) => s.worn('all-correct')],
    [-1, 'You are learning the book', (s) => s.minds('all-correct') && s.worn('return-by-hand')],
    [-1, 'You have got used to there being somebody to send', (s) => s.worn('safe-hands')],
    [+1, 'There is no doorkeeper. It was the bottom line', (s) => s.knows.doorkeeper],
    [-1, 'He should never have asked', (s) => s.minds('never-asked') || s.worn('never-asked')],
    [(s) => Math.min(2, Math.floor(s.lent() / 3)), 'Minutes people lent you'],
    [+1, 'Your ticket cannot be refunded', (s) => s.knows.ticketSpent],
    [(s) => -s.carrying().length, 'Your hands are full'],
  ],
}
// What a miss tells him to go and find. Never more than four at a time, and
// only what the building can give him tonight: the knock from outside joins
// this list when it is built.
function missing(s) {
  const want = [
    [!cleared(s), 'a report that says she came'],
    [!s.knows.chair, 'the far side of a chair on twelve'],
    [!outside(s), 'somebody on the other side of it'],
    [!quiet(s), 'a twenty to midnight with no bell in it'],
    [!s.knows.selmaAnswered, 'three notes with an answer'],
    [!s.knows.ida && !s.knows.rang, 'the way to the boat, from someone who drew it'],
    [s.knows.heOpen && !s.knows.corner, 'where your father was standing when he said it'],
    [s.has('settlement') && !s.knows.doorkeeper, 'the bottom line of a page you stopped reading at four'],
    [s.carrying().length > 0, 'two empty hands'],
    // Duty is on the wrong side until it has worked out whose orders they were.
    [s.wearing('badge') && !s.worn('return-by-hand'), s.minds('return-by-hand') ? 'the end of an argument you are having with your badge' : 'a lapel with nothing on it'],
    [!s.wearing('badge') && s.worn('return-by-hand'), 'the badge, now that you know what it is for'],
    [s.wearing('greatcoat') && !s.worn('loaf'), 'your own shoulders, out of ' + (s.knows.collar ? 'his' : 'that') + ' coat'],
    [s.minds('never-asked') || s.worn('never-asked'), 'the other half of a sentence that starts with your father'],
  ]
    .filter(([lacking]) => lacking)
    .map(([, text]) => text)
    .slice(0, 4)
  return want.length
    ? 'What your hand wants and has not got: ' + want.join('; ') + '.'
    : 'You have brought everything there is to bring. It was still not enough, this time.'
}
const tryBolt = { text: 'Put your hand on the bolt.', to: 'drawn', check: bolt }
// He may have tried it already tonight, and it may still be shut to him.
const hand = [tryBolt, say('Look at the door.', 'door', (s) => s.checked('bolt'))]
// The ferry is being held (6.4): one more try, before the horn.
const again = { ...bolt, id: 'bolt-again', miss: 'gone', white: false }
const opening = [
  say('Open it.', 'open', outside),
  say('Open it.', 'early', (s) => !outside(s) && s.minutes() < lampsDown),
  say('Open it.', 'empty', (s) => !outside(s) && s.minutes() >= lampsDown),
]
// There is no right answer (4.3). Two of them have to be found out first.
const reasons = [
  say('“The manager gave an order.”', 'whyOrder'),
  say('“If you came in, he came in behind you.”', 'whyFather'),
  say('“Twenty minutes more and the desk was mine.”', 'whyDesk'),
  say('“I wanted him to have to knock.”', 'whyKnock', (s) => s.knows.corner || s.worn('arvids-boy')),
  say('“I’d been given something. I didn’t want to give it back.”', 'whyGiven', (s) => s.knows.asta),
  say('“I don’t know.”', 'whyNone'),
]
const sidedoor = {
  id: 'sidedoor',
  room: 'lobby',
  name: 'The side door',
  role: 'Order G',
  title: 'Side door to remain shut',
  // Nothing in his own head is announced over this one (6.5).
  hush: true,
  mark: [725, 545],
  at: [604, 650, 0],
  radius: 44,
  start: 'door',
  nodes: {
    door: {
      learns: { boards: true },
      direction: (s) =>
        s.flags.boardsOff
          ? 'The boards are stacked against the desk. A letter flap with a bent hinge. A bolt. The glass is painted black on both sides.'
          : 'Three boards, nailed across it at whatever angle came to hand. Behind them a letter flap with a bent hinge, and a bolt. The glass is painted black on both sides.',
      line: (s) =>
        outside(s)
          ? atBell(s)
            ? 'Two short. One long. Somebody is knocking on the side door, the way the union said she would.'
            : 'Somebody is on the step. You hear her stamp the cold off, and then nothing. She is waiting for twenty to.'
          : atBell(s)
            ? quiet(s)
              ? 'Twenty to midnight, and no bell. You took the wire off it yourself. Nobody is knocking.'
              : 'Twenty to midnight. Upstairs, the bell has not stopped. Nobody is knocking.'
            : 'It is beside your desk. You have not looked straight at it in eleven years.',
      cue: (s) => (outside(s) && atBell(s) ? 'knock' : null),
      thought: ['Arithmetic', 'It is the only way out of this building on foot that is not a revolving door. Thirty yards beyond it there is a gangway.'],
      choices: [
        say('Put Dag’s bar under the first board.', 'prised', (s) => !s.flags.boardsOff && s.carrying('prybar')),
        {
          text: 'Take hold of the boards with your hands.',
          to: 'off',
          when: (s) => !s.flags.boardsOff && !s.carrying('prybar'),
          check: { id: 'boards', stat: 'health', difficulty: 15, miss: 'stuck', white: true },
        },
        say('Put what you are carrying on the desk.', 'hands', (s) => s.flags.boardsOff && s.carrying().length > 0),
        say('Pick up what you left on the desk.', 'fetch', (s) => s.left() && s.free()),
        say('Go to the door.', 'flap', (s) => s.flags.boardsOff && outside(s) && !s.facts.why),
        {
          text: 'Put your hand on the bolt.',
          to: 'drawn',
          // A night ends once.
          when: (s) => !s.facts.night && s.flags.boardsOff && (!outside(s) || !!s.facts.why),
          check: bolt,
        },
        say('Stand the recorder on the desk, and press the key.', 'tape', (s) => s.flags.boardsOff && atBell(s) && !outside(s) && s.has('recorder') && !s.flags.played),
        say('Sit down with your back to the door.', 'sat', atBell),
        // Whichever side of the bolt he ends up, there is no money back.
        say('Tear the stubs off the tickets.', 'stubs', (s) => s.worn('refundable') && s.has('tickets') && !s.knows.ticketSpent),
        { text: 'Leave it', leave: true },
      ],
    },
    stubs: {
      after: 'door',
      learns: { ticketSpent: true },
      entry: 'I tore the refund stubs off both tickets.',
      direction: 'Along the dotted line, twice.',
      line: 'Two small pieces of card. They do not weigh anything. What is left says 23:40, and nothing about what happens if you change your mind.',
      choices: [say('Turn to the door.', 'door')],
    },
    // Nobody is on the step. He has brought the only knock there is.
    tape: {
      after: 'door',
      flags: { played: true },
      minutes: 1,
      cue: (s) => (s.knows.glove ? 'tape-glove' : 'tape'),
      direction: 'Two short. One long.',
      line: 'It is your own hand, and this is the right side of the door to hear it from. There is nobody on the step. There is only somebody on a tape, who has come a fair way, and thinks it is a mistake, and would like to be let in.',
      thought: ['Instinct', 'Well? It’s for you.'],
      choices: [say('Turn to the door.', 'door')],
    },
    // The flap. She asks before he opens, and there is no right answer (4.3).
    flap: {
      after: 'door',
      line: 'The flap lifts. Two gloved fingers hold it up from outside.',
      others: [
        [
          'Signe Lindholm',
          (s) => (byHim(s) ? '“You’ve told all of them that you didn’t. Before you open it. Why didn’t you?”' : '“Before you open it. Why didn’t you?”'),
        ],
      ],
      choices: [...reasons, sorry(say('“I’m sorry.”', 'whySorry'))],
    },
    // It was the wrong question to say it to. She goes on holding up the flap.
    whySorry: {
      after: 'flap',
      speaker: 'Signe Lindholm',
      line: '“I know you are. That isn’t what I asked.”',
      choices: reasons,
    },
    whyOrder: {
      after: 'door',
      facts: { why: 'order' },
      thought: ['Duty', 'It is true. It is the truest thing in the report.'],
      speaker: 'Signe Lindholm',
      line: '“That’s the report again. Shorter.”',
      choices: hand,
    },
    whyFather: {
      after: 'door',
      facts: { why: 'father' },
      thought: ['Instinct', 'Him at the desk again, and you on the stairs with the trays.'],
      speaker: 'Signe Lindholm',
      line: '“So I was a draught.”',
      choices: hand,
    },
    whyDesk: {
      after: 'door',
      facts: { why: 'desk' },
      thought: ['Arithmetic', 'Twenty minutes, and a desk for life. It came out. It always came out.'],
      speaker: 'Signe Lindholm',
      line: '“That’s the first sum of yours I’ve believed.”',
      choices: hand,
    },
    whyKnock: {
      after: 'door',
      facts: { why: 'knock' },
      thought: ['Memory', 'Quietly, and last. You have never said it in your own voice before.'],
      speaker: 'Signe Lindholm',
      line: (s) =>
        s.met('signe', 'father')
          ? '“He never came near it. He stood at the corner and watched me do it.”'
          : '“Who?” Then: “No. Tell me on this side of it.”',
      choices: hand,
    },
    whyGiven: {
      after: 'door',
      facts: { why: 'given' },
      thought: ['Composure', 'Asta Voss watched your face for twenty minutes. She was right, and you have let her say it for you.'],
      speaker: 'Signe Lindholm',
      line: '“That’s the one I had you down for.”',
      choices: hand,
    },
    whyNone: {
      after: 'door',
      facts: { why: 'none' },
      speaker: 'Signe Lindholm',
      line: '“Then write that down. It’ll be the first thing in that book you didn’t copy.”',
      choices: hand,
    },
    prised: {
      after: 'door',
      flags: { boardsOff: true },
      minutes: 2,
      entry: 'I took the boards off the side door with Dag Nordin’s bar.',
      direction: 'Three boards. The bar makes short work of two and an argument of the third.',
      line: 'A flap with a bent hinge. A bolt. It has been eleven years behind pine and it is not even rusty.',
      choices: [say('Look at the door.', 'door')],
    },
    off: {
      after: 'door',
      result: 'boards',
      flags: { boardsOff: true },
      entry: 'I took the boards off the side door with my hands.',
      direction: 'The last one comes away with its nails. Your palms will mention it tomorrow.',
      line: 'A flap with a bent hinge. A bolt.',
      choices: [say('Look at the door.', 'door')],
    },
    stuck: {
      after: 'door',
      result: 'boards',
      direction: 'Two come away. The third takes the skin off your hand and stays.',
      line: 'Somebody nailed these to last. There will be a bar for this somewhere in a building this size.',
      thought: ['Observation', 'Security keeps the tools. Security keeps everything.'],
      choices: [say('Step back.', 'door')],
    },
    hands: {
      after: 'door',
      put: 'all',
      direction: 'On the blotter, side by side.',
      line: 'Somebody will find them in the morning and wonder.',
      choices: [say('Turn to the door.', 'door')],
    },
    fetch: {
      after: 'door',
      fetch: true,
      line: 'They are where you left them. Nothing on this desk has ever moved by itself.',
      choices: [say('Turn to the door.', 'door')],
    },
    drawn: {
      after: 'door',
      result: 'bolt',
      direction: 'The bolt goes back. It is not even stiff.',
      line: 'A door, and a handle.',
      choices: opening,
    },
    drawn2: {
      after: 'door',
      result: 'bolt-again',
      direction: 'The bolt goes back. It is not even stiff.',
      line: 'A door, and a handle.',
      choices: opening,
    },
    held: {
      after: 'door',
      result: 'bolt',
      direction: 'Your hand is on the bolt. It is not stiff. It does not move.',
      line: (s) =>
        (outside(s)
          ? ''
          : !atBell(s)
            ? 'This is strike night again, exactly. '
            : quiet(s)
              ? 'There is no bell tonight. Your hand has heard one all the same. '
              : 'Upstairs, the bell has not stopped. ') + missing(s),
      others: (s) => (outside(s) ? [['Signe Lindholm', '“I can hear you’re there.” A pause. “That’s new.”']] : undefined),
      thought: (s) =>
        s.worn('return-by-hand')
          ? ['Duty', 'Side door to remain shut. No. I beg your pardon. That was only written down.']
          : ['Duty', 'Side door to remain shut. You are doing very well.'],
      choices: [
        {
          text: 'Try it again. The horn has not gone.',
          to: 'drawn2',
          when: (s) => ferryHeld(s) && outside(s) && atBell(s),
          check: again,
        },
        say('Sit down with your back to the door.', 'sat', atBell),
        say('Take your hand away.', 'door'),
      ],
    },
    gone: {
      after: 'door',
      result: 'bolt-again',
      direction: 'Your hand is on the bolt. It does not move. Then the horn.',
      line: 'Down the quay, somebody on Platform Nine puts a green lamp out.',
      others: [['Signe Lindholm', '“That’s her away. Sit down, Elias. I’m going to.”']],
      choices: [say('Sit down with your back to the door.', 'sat'), say('Take your hand away.', 'door')],
    },
    sat: {
      facts: { night: 'came-down' },
      entry: 'At 23:39 I came down. The door stayed shut.',
      direction: 'The boards, or the place where they were, are cold through the coat.',
      line: (s) =>
        outside(s)
          ? 'On the other side of the door, somebody sits down with her back to it. A ship’s horn. You have never heard it from down here.'
          : 'A ship’s horn. You have never heard it from down here.',
      choices: [{ text: 'Stay', leave: true }],
    },
    early: {
      facts: { night: 'hour-early' },
      entry: 'I opened the side door before half past. Ida was on the quay, sitting on the suitcase.',
      direction: 'Cold air, the alley, the quay clock. Thirty yards off, a woman is sitting on a suitcase to keep it shut.',
      line: (s) =>
        'You have never seen her wait. ' +
        (s.facts.eleven === 'correction'
          ? 'Behind you every floor knows who kept the door shut, and nobody has been told that it is open.'
          : s.facts.eleven === 'settlement' && s.facts.said
            ? 'Behind you every floor knows who was left in charge of it, and nobody has been told that he has gone out.'
            : 'Behind you nothing in the building has changed, and you could list the lines.'),
      choices: [{ text: 'Go and sit down next to her.', leave: true }],
    },
    // She is on the step. She comes in, and reports for duty.
    open: {
      facts: { night: 'side-door' },
      line: (s) =>
        'Cold air, the alley, the quay clock. A woman in a ferry cap with her card in her hand, eleven years out of date.' +
        (s.facts.wool ? ' There is something red buttoned inside her collar.' : ''),
      others: [['Signe Lindholm', '“Lindholm. Relief. Reporting for the fire watch.” She stamps the cold off and looks at the desk. “You’ll want to write that down.”']],
      choices: [say('Write it in the book.', 'written')],
    },
    written: {
      facts: { night: 'side-door' },
      entry: 'Relief appeared. S. Lindholm signed for the building, and I went out past her.',
      line: (s) => 'RELIEF APPEARED ' + appeared(s) + '. She signs under it, S. LINDHOLM, in a fire watch’s capitals. The door is still open behind her.',
      others: [['Signe Lindholm', '“Go on, then. It’s thirty yards. I’ve the building.”']],
      choices: [
        say('Give her what you have of Liv’s.', 'wool', (s) => (s.has('scarf') || s.has('mittens')) && !s.facts.wool),
        say('Give her the pear. In two hands.', 'pear', (s) => s.facts.pear === 'relief' && s.carrying('pear') && !s.facts.fed),
        say('Give her the jug.', 'jug', (s) => s.carrying('jug') && !s.knows.signeCider),
        { text: 'Go out past her.', leave: true },
      ],
    },
    // He has had them in his pocket since fifty-four, or a hand full of scarf.
    wool: {
      after: 'written',
      facts: { wool: 'signe' },
      aside: true,
      take: ['scarf', 'mittens'],
      entry: 'I gave Signe her daughter’s things at the door, on my way out of it.',
      direction: 'She has the wool in her hands before she knows what it is, and then she does.',
      line: 'Her thumb goes to the place where a mother’s thumb goes: the cuff, the seam, the name.',
      others: [['Signe Lindholm', '“Where did you…” She stops. She looks past you, up the stairwell, at fifteen hundred floors of it. “No. Don’t tell me now, I’ll want to sit down. Go. You’ll miss your boat.”']],
      thought: ['Composure', 'You have handed over the keys, the building, and a pair of mittens. It is only for the last that she wants a chair.'],
      choices: [{ text: 'Go out past her.', leave: true }],
    },
    // For the door: for the relief, when she came.
    pear: {
      after: 'written',
      facts: { fed: 'signe' },
      aside: true,
      take: 'pear',
      entry: 'The pear got to the side door, and the relief was on it.',
      direction: 'You have carried it the whole way down. She takes the saucer, and reads what is written on the plaster. FOR THE DOOR.',
      line: 'It is some time since either of you has said anything. The harbour comes in, and moves the sheets on the board.',
      others: [
        [
          'Signe Lindholm',
          '“Well,” she says. “I’m on it.” She holds it under the lamp. “Who from?” A man seven floors down, you tell her. “Since when?” You tell her that as well. She sits down on the doorkeeper’s stool with the saucer in her lap. “Go on,” says Signe Lindholm. “Before I say something.”',
        ],
      ],
      thought: ['Duty', 'One pear nightly, for the door. Delivered.'],
      choices: [{ text: 'Go out past her.', leave: true }],
    },
    // It was laid down for when the relief came, and she has just signed for it.
    jug: {
      after: 'written',
      learns: { signeCider: true },
      take: 'jug',
      morale: 1,
      entry: 'Signe Lindholm had her measure of the strike cider on the doorkeeper’s stool, on the inside of the door.',
      direction: 'The smell gets out ahead of the cork. Smoke, and pears.',
      line: 'She stops with the pen in her hand, and looks round at the step.',
      others: [
        [
          'Signe Lindholm',
          '“I could smell that,” she says. “From out there. I’d my hand up to knock, and I thought, somebody’s having a nice evening.” It was laid down for her, you tell her. It was for when she came. She drinks from the neck, the way people do on boats. Then she does up her top button. “Here I am, then,” says Signe Lindholm.',
        ],
      ],
      thought: ['Duty', 'Relief appeared. Relief refreshed. There is no column for the second one. Draw one.'],
      choices: [{ text: 'Go out past her.', leave: true }],
    },
    empty: {
      facts: { night: 'side-door' },
      entry: 'I opened the side door. Nobody was on the step.',
      direction: 'Cold air, the alley, the quay clock. Nobody is on the step.',
      line: 'The gangway is still down.',
      // She works the lift, so she came down with him, and is behind him.
      // Unless he walked, and then she has heard the bolt from a floor away.
      others: (s) =>
        s.facts.nightKeys === 'signe' && !s.signe() && riding(s.facts)
          ? [['Signe Lindholm', 'Over your head the lift opens, and somebody comes out as far as the rail. “So that’s what it looks like from in here,” says Signe. “Go on. I’ve the building.”']]
          : s.signe()
          ? [['Signe Lindholm', '“So that’s what it looks like from in here,” she says, behind you. “Go on. I’ve the building.”']]
          : s.facts.nightKeys === 'elias'
            ? [['Signe Lindholm', 'She is past you and out on the step before you have let go of the bolt. “That’s my boat as well,” says Signe. “I’ve the return.”']]
            : undefined,
      thought: ['Instinct', 'Nobody knocked, and it is open.'],
      choices: [{ text: 'Go.', leave: true }],
    },
  },
}

// Where the night goes between rounds. Sitting here is how he waits.
// Something he is carrying will have moved before the bell (6.5): as far as the
// halfway argument, or the end of it. While Signe is up on ten he does not sit
// through what she has gone to read.
const turning = (s) => s.ripe() > s.minutes() && s.ripe() < bell && (s.ripe() < eleven || !upstairs(s.facts))
const sat = (s) => ['thinking', 'still', 'notices', 'lamps'].some((key) => s.visited(key))
const seat = {
  id: 'seat',
  room: 'lobby',
  name: 'Your chair',
  role: 'Night desk',
  title: 'Between rounds',
  mark: [553, 520],
  at: [560, 628, 0],
  radius: 15,
  when: (s) => !s.facts.night,
  start: 'chair',
  nodes: {
    chair: {
      direction: (s) => (sat(s) ? 'The cushion is still warm.' : 'A wooden chair behind the desk, with a cushion that has taken your shape.'),
      line: (s) =>
        atBell(s)
          ? quiet(s)
            ? 'No bell. This is the one minute of the night you have never spent sitting down, and tonight nothing is telling you to get up.'
            : 'The bell is ringing. This is the one minute of the night you have never spent sitting down.'
          : sat(s)
            ? 'The side door is four paces off. It has not moved either.'
            : 'This is where the night goes, between rounds. From here the side door is four paces off, and you have never once sat and looked at it.',
      thought: (s) =>
        s.facts.reader === 'elias' && !s.aired()
          ? ['Duty', 'You are written in against 23:00, at a desk on ten. This is a different desk.']
          : undefined,
      choices: [
        say('Sit, and turn it over.', 'thinking', turning),
        say('Sit until eleven.', 'notices', (s) => s.minutes() < eleven && !s.aired()),
        say('Sit until half past eleven.', 'lamps', (s) => s.minutes() < lampsDown && !upstairs(s.facts)),
        say('Sit until the bell rings.', 'rung', (s) => s.minutes() < bell && !quiet(s) && !upstairs(s.facts)),
        say('Sit until twenty to midnight.', 'rung', (s) => s.minutes() < bell && quiet(s) && !upstairs(s.facts)),
        { text: 'Stay on your feet', leave: true },
      ],
    },
    // It is a different thought each time, so it can be sat through again.
    thinking: {
      until: (s) => s.ripe(),
      after: 'chair',
      direction: 'You sit. The lobby clock does the rest.',
      line: (s) => (s.minutes() >= lampsDown ? 'The lamps are down.' : 'Magnus Falk turns a page.') + ' Nobody asks what you are doing. You have always looked like this from the front.',
      choices: [say('Go on turning it over.', 'still', turning), say('Stay where you are.', 'chair'), { text: 'Get up', leave: true }],
    },
    still: {
      until: (s) => s.ripe(),
      after: 'chair',
      line: (s) =>
        s.minutes() >= lampsDown
          ? 'The lamps are down. From the street it would look as if there were nobody in.'
          : [
              'Magnus Falk sharpens his pencil, and looks at the point, and sharpens it again.',
              'A leaf comes off one of the palms. It has been thinking about it for some time.',
              'Your foot has gone to sleep. It is the only part of you that is allowed to.',
            ][s.minutes() % 3],
      choices: [say('Go on turning it over.', 'still', turning), say('Stay where you are.', 'chair'), { text: 'Get up', leave: true }],
    },
    notices: {
      until: eleven,
      after: 'chair',
      direction: 'You sit. The lobby clock does the rest.',
      line: 'Eleven o’clock. Along the desk Magnus Falk stops writing, and puts the point of the pencil where the next word will go.',
      choices: [{ text: 'Get up', leave: true }],
    },
    lamps: {
      until: lampsDown,
      after: 'chair',
      direction: 'You sit. The lobby clock does the rest.',
      line: (s) =>
        'Half past eleven. Sara Lund goes home through the revolving door without looking round. ' +
        (s.signe()
          ? 'On the mezzanine the lift goes off without Signe Lindholm in it, and comes back with ' + (pearUp(s) ? 'a pear.' : 'nothing.')
          : riding(s.facts)
            ? 'The lift goes by without stopping' + (pearUp(s) ? ', with a pear in it.' : '.')
            : 'The lift opens on nobody' +
              (pearUp(s) ? ', and on the floor of the car is a saucer with a pear on it.' : ', and there is nothing on the floor of the car.')),
      thought: (s) =>
        pearUp(s)
          ? ['Appetite', 'It goes up to twelve by itself and waits on the sideboard. It always has.']
          : ['Appetite', 'It is an odd thing to have arranged for yourself.'],
      choices: [{ text: 'Get up', leave: true }],
    },
    rung: {
      until: bell,
      after: 'chair',
      direction: 'You sit. You have never been so still on duty.',
      line: (s) =>
        quiet(s)
          ? 'Twenty to midnight comes, for the first time, without a sound. You are on your feet before you know there was nothing to stand up for.'
          : 'Twenty to midnight comes the way it has come four thousand and seventeen times.',
      choices: [{ text: 'Get up', leave: true }],
    },
  },
}

const chair = {
  id: 'chair',
  room: 'penthouse',
  name: 'The chair on twelve',
  role: 'Order 12',
  title: 'Report all correct',
  mark: [338, 530],
  at: [362, 562, 0],
  radius: 34,
  start: 'back',
  nodes: {
    back: {
      direction: 'The owners’ table, laid for a breakfast eleven years ago. At its head a high-backed chair, turned away from the hall.',
      line: (s) =>
        s.knows.chair
          ? 'An empty chair with a telephone on it. It still looks occupied from here.'
          : 'From behind it looks occupied. It has always looked occupied.',
      thought: (s) => (s.knows.chair ? null : ['Duty', 'One does not approach. One reports.']),
      choices: [
        {
          text: 'Walk round it.',
          to: 'empty',
          when: (s) => !s.knows.chair,
          check: {
            id: 'round',
            stat: 'morale',
            difficulty: 11,
            miss: 'cannot',
            voice: 'Composure',
            white: true,
            mods: [
              [+1, 'You have looked at Dag’s wall', (s) => s.knows.wall],
              [+1, 'Nobody has come down the owners’ lift', (s) => s.knows.mirror],
              [+1, 'The orders are a tape', (s) => s.knows.tape],
              [+2, 'You have read the settlement', (s) => s.knows.post],
              [+1, 'You are not wearing the badge', (s) => !s.wearing('badge')],
              [+1, 'You know what a room sounds like with somebody in it', (s) => s.worn('occupancy')],
              [-1, 'You are humming', (s) => s.minds('high-c')],
            ],
          },
        },
        say('Lift the receiver.', 'voice', (s) => s.knows.chair && !s.visited('voice')),
        // The only thing on twelve that has ever waited for him to answer.
        say('Lift the receiver again.', 'voice', (s) => s.visited('voice') && !s.visited('no')),
        say('“All correct.”', 'report', (s) => !s.knows.chair),
        notYet({ text: 'Go back down the hall', leave: true, when: (s) => !s.knows.chair }),
        { text: 'Go back down the hall', leave: true, when: (s) => !!s.knows.chair },
      ],
    },
    cannot: {
      after: 'back',
      result: 'round',
      line: 'Your shoes will not do it. You are four paces from a chair and it might as well be the harbour.',
      thought: ['Duty', 'Quite right.'],
      choices: [say('Stand there a moment.', 'back')],
    },
    report: {
      after: 'back',
      lean: 'blotter',
      line: '“All correct.” The chair does not turn. It never has.',
      thought: ['Composure', 'Wrong hour. Nobody noticed. There is nobody to notice.'],
      choices: [say('Stand there a moment.', 'back')],
    },
    empty: {
      after: 'back',
      result: 'round',
      learns: { chair: true },
      minutes: 1,
      entry: 'Nobody is in the chair on twelve. For eleven years I have reported to a telephone.',
      direction: 'You walk the length of the table. It takes eleven years and about nine seconds.',
      line: 'The chair is empty. On the seat is the house telephone, off its cradle, the cord run down through a hole drilled in the floor.',
      thought: ['Arithmetic', 'Four thousand and seventeen reports. You would like a moment alone with that figure.'],
      choices: [say('Lift the receiver.', 'voice'), { text: 'Leave it on the seat', leave: true }],
    },
    voice: {
      after: 'back',
      learns: { tape: true },
      entry: 'The voice on twelve is a recording with a pause in it. The pause is for “Yes, sir.”',
      direction: 'Bakelite, warm, as if somebody had only just put it down.',
      line: '“Keep the side door shut until midnight, Mr Vale.” A pause, exactly long enough for two words. Then the same sentence, in the same breath, with the same small click in the middle.',
      thought: ['Attention', 'A recording. The pause is for “Yes, sir.” Somebody downstairs has been filling it in every night.'],
      choices: [say('“No, sir.”', 'no'), { text: 'Put it back on the seat', leave: true }],
    },
    no: {
      after: 'back',
      morale: 1,
      line: 'The tape waits for you to finish, and goes on. It has no arrangements for that answer.',
      choices: [{ text: 'Put it back on the seat', leave: true }],
    },
  },
}

// Eleven letters his father could not address to him by name. The last one
// stays shut until he knows what it is answering.
const letters = {
  id: 'letters',
  room: 'archive',
  name: 'The returned letters',
  role: 'Dead letters',
  title: 'The Night Porter, by the side door',
  mark: [208, 366],
  at: [239, 412, 0],
  radius: 30,
  start: 'stack',
  nodes: {
    stack: {
      direction:
        'By the strongroom door the dead post is stacked as high as a child. One bundle has been tied with string by itself.',
      line: (s) =>
        s.knows.corner
          ? 'Eleven envelopes, three of them open now. You have tied the string again, the way the archivist had it.'
          : 'Eleven envelopes in one hand, a year apart by the postmarks. Each is addressed <i>The Night Porter, by the side door</i>, and each is stamped NOT AT THIS DOOR. On the string tag, in the archivist’s capitals: ADDRESSEE IS A POST, NOT A PERSON.',
      thought: (s) =>
        s.visited('first') ? null : ['Memory', 'You know the hand. It used to sign the night book on the line above yours.'],
      choices: [
        say('Open the first.', 'first', (s) => !s.visited('first')),
        say('Open one from the middle years.', 'middle', (s) => s.visited('first') && !s.visited('middle')),
        say('Open the last.', 'notyet', (s) => s.visited('middle') && !s.knows.heOpen && !s.visited('last')),
        say('Open the last.', 'last', (s) => s.visited('middle') && s.knows.heOpen && !s.visited('last')),
        say('Read the last one again.', 'again', (s) => s.visited('last')),
        { text: 'Leave them tied', leave: true },
      ],
    },
    first: {
      after: 'stack',
      minutes: 1,
      direction: 'Postmarked the spring after the Gala, from an island you have only seen on the harbour chart.',
      line: 'One sheet, folded in three. There is nothing on it. In four places the nib has been set down and lifted again.',
      thought: ['Observation', 'He paid the postage on a blank page. He wanted you to know he had sat down to it.'],
      choices: [say('Fold it back along his folds.', 'stack')],
    },
    middle: {
      after: 'stack',
      minutes: 1,
      line: '<i>Wind south-west, six. Relit at ten past four after a squall. The supply boat brought paraffin and no post.</i> Year after year of it, a page each, in the same hand. He never asks how you are. He never says why he is writing.',
      thought: [
        'Memory',
        'This is how he talked on the stairs at shift change. What the night had been like, and nothing else. You took it for having nothing to say.',
      ],
      choices: [say('Put it back in its year.', 'stack')],
    },
    notyet: {
      after: 'stack',
      line: 'The last envelope is thicker than the others. Your thumb is under the flap, and stays there.',
      thought: ['Memory', '“Not that one. Not yet.” It is an answer, and you have not heard what was asked.'],
      choices: [say('Leave it sealed.', 'stack')],
    },
    last: {
      after: 'stack',
      hush: true,
      learns: { letter: true, corner: true },
      minutes: 3,
      morale: -1,
      entry:
        'My father stood at the corner of the alley that night and watched the side door stay shut. At midnight he would not say my name in front of them, and he took a boat. He has written it to me eleven times. The post room could not deliver it to a man who was not at that door.',
      direction: 'Postmarked this winter. It is the only one that begins with a sentence.',
      line: '<i>I stood at the corner that night and watched the door. I saw the light under it and your shoes in the light. At midnight they asked me, and I looked at your name, and found I would sooner lose than say it in front of them. That was not mine to choose for forty people. I told the woman I would put it right, and I took a boat. I do not write to say it is forgiven. They are making the light automatic in the spring. I will leave it on.</i>',
      thought: [
        'Composure',
        'He said “He’ll open” and then went round to the corner. He had not staked the strike on you and walked away. He wanted to watch you do it.',
      ],
      choices: [say('Read it again.', 'again'), say('Tie the string.', 'stack')],
    },
    again: {
      after: 'stack',
      line: '<i>I saw the light under it and your shoes in the light.</i> It says the same thing the second time. It will say it for as long as there is paper.',
      thought: ['Instinct', 'He saw your shoes. He knew you were standing there with your hand on it. That is in the letter too, if you let it be.'],
      choices: [say('Tie the string.', 'stack')],
    },
  },
}

// At 23:39 the worn place in the marble is where the night ends, if he goes up.
// The Master Key leads, and he has not told them all to go on without him.
const masterful = (s) =>
  !!s.knows.chair &&
  !!s.knows.post &&
  !(s.facts.eleven === 'settlement' && s.facts.said === 'theirs') &&
  (s.worn('safe-hands') || (s.leaning() === 'key' && s.leans('key') >= 4))
const report = {
  id: 'report',
  room: 'executive',
  name: 'The worn place',
  role: '23:39',
  title: 'Twenty to midnight',
  mark: [630, 172],
  at: [628, 174, 0],
  radius: 36,
  when: atBell,
  start: 'hall',
  nodes: {
    hall: {
      direction: 'The Executive Hall. The worn place in the marble. Through the doors, the back of the chair.',
      line: (s) =>
        s.knows.chair
          ? 'You know what is in the chair. Your shoes have found their places anyway.'
          : quiet(s)
            ? 'No bell brought you up. Your shoes have found the worn place by themselves.'
            : 'The bell stops when your shoes reach the worn place. It always has.',
      thought: ['Memory', 'You know what is up here. You do not know what is down there.'],
      choices: [
        say('“All correct.”', 'correct'),
        say('Walk round to the front of the chair, and sit in it.', 'sit', masterful),
        { text: 'Say nothing. Go back to the lift.', leave: true },
      ],
    },
    // The other thing that can be done with a chair (9.2). It is his, and he
    // would be good at it, and somebody is at the side door.
    sit: {
      after: 'hall',
      direction: 'You walk the length of the table. It was further, the last time.',
      line: 'You lift the telephone off the seat, stand it among the cups, and sit down. It is a very good chair. It faces the other way. You cannot see the hall from it, or the lift, or the worn place in the marble. Whoever sat here would have had to take your word for it.',
      thought: ['Duty', 'Good evening, sir.'],
      choices: [say('Stay here, and put the book right.', 'rewrite'), say('Get up.', 'hall')],
    },
    rewrite: {
      facts: { night: 'night-manager' },
      entry: 'At 23:39 I went up to twelve, and sat down. I wrote the book out again. The side door is to be opened to anybody who knocks.',
      direction: 'You rule off the last page, turn to a clean one, and put the date at the top.',
      line: 'Fifteen orders. You write them out again the way they ought to have gone. They are good. Some of them are kind. The last is G. <i>Side door to be opened, at once, to anybody who knocks.</i> You look at that for some time. It is the best thing in the book. Somebody ought to go down and see to it.',
      choices: [{ text: 'Ring for the porter.', leave: true }],
    },
    correct: {
      facts: { night: 'all-correct' },
      entry: 'At 23:39 I went up to twelve and reported all correct.',
      line: (s) => (s.knows.chair ? '“All correct.” You say it to a chair you have walked round.' : '“All correct.”'),
      thought: (s) =>
        s.facts.pear && s.facts.pear !== 'kept'
          ? ['Appetite', 'The sideboard is bare tonight. You notice that you looked.']
          : ['Appetite', 'It is a good pear. He always sends a good one.'],
      choices: [{ text: 'Stand there until the horn has gone.', leave: true }],
    },
  },
}

// What rings. A clock, a hammer and a wire in a box beside the lift, where a
// porter stepping out has his back to it. Lifting the wire is worth two at the
// Door: one for the bell that is gone, one for the bell he no longer answers.
const works =
  'Inside: a clock movement no bigger than a fist, a hammer like a teaspoon, and a brass cup. One wire goes from the hammer up into the ceiling, where the real bell is. On the wheel there is a single peg, set at twenty to twelve.'
const bellbox = {
  id: 'bellbox',
  room: 'executive',
  name: 'The bell box',
  role: 'Order 12',
  title: 'To attend at 23:39',
  mark: [74, 306],
  at: [118, 358, 0],
  radius: 14,
  start: 'box',
  nodes: {
    box: {
      direction: (s) =>
        s.knows.box === 'forced'
          ? 'A cream enamel box beside the lift. The lid hangs open on one hinge, with a bright crescent in the paint where the bar went in.'
          : s.knows.box
            ? 'A cream enamel box beside the lift, its lid open on a brass hinge.'
            : 'A cream enamel box on the wall beside the lift, no bigger than a prayer book. A brass keyhole the size of a watch key. A wire goes up out of it into the cornice.',
      line: (s) =>
        quiet(s)
          ? atBell(s)
            ? 'Twenty to midnight. The peg has come round and the hammer is twitching at nothing. You came up anyway.'
            : 'The wire hangs clear of the hammer. Twenty to midnight will come to this box and find nothing to pull.'
          : atBell(s)
            ? 'It is ringing. From this close it is not much of a bell: a hammer the size of a teaspoon, going at a brass cup.'
            : s.knows.box
              ? 'A clock, a hammer, a brass cup. It ticks. It has been ticking behind you for eleven years.'
              : 'You step out of the lift with your back to it every night. You have never once turned round to see what rings.',
      thought: (s) =>
        s.knows.box || s.visited('locked') ? null : ['Attention', 'It ticks. You had always taken that for the lift cooling.'],
      choices: [
        say('Try the small brass key from the parcel.', 'opened', (s) => !s.knows.box && s.has('bell-box-key')),
        say('Put Dag’s bar under the lid.', 'forced', (s) => !s.knows.box && !s.has('bell-box-key') && s.carrying('prybar')),
        say('Try the lid.', 'locked', (s) => !s.knows.box && !s.has('bell-box-key') && !s.visited('locked')),
        say('Read the card pasted inside the lid.', 'card', (s) => s.knows.box && !s.visited('card')),
        say('Lift the wire off the hammer.', 'lifted', (s) => s.knows.box && !quiet(s)),
        { text: 'Leave it', leave: true },
      ],
    },
    locked: {
      after: 'box',
      line: 'Locked. It is not a porter’s lock. Nothing on the night ring is half small enough.',
      thought: [
        'Observation',
        'A key the size of the one that winds a watch. It would come in something small, addressed to somebody above you.',
      ],
      choices: [say('Step back.', 'box')],
    },
    opened: {
      after: 'box',
      learns: { box: 'opened' },
      minutes: 1,
      entry: 'The bell on twelve is a clock, a hammer and a wire, in a box by the lift. The key came in the Night Manager’s parcel.',
      direction: 'The key turns as if it had been turned yesterday.',
      line: works,
      thought: ['Arithmetic', 'One peg. For twenty-three hours and fifty-nine minutes it does nothing, and then it does you.'],
      choices: [say('Look at it.', 'box')],
    },
    forced: {
      after: 'box',
      learns: { box: 'forced' },
      minutes: 1,
      entry: 'I opened the bell box on twelve with Dag Nordin’s bar. It shows.',
      direction: 'The lid gives with a sound like a tooth. One hinge stays. There is a bright crescent in the enamel that was not there before.',
      line: works,
      thought: ['Composure', 'That will be seen. It is the first mark you have put on this building in eleven years.'],
      choices: [say('Look at it.', 'box')],
    },
    card: {
      after: 'box',
      learns: { winder: true },
      entry: 'The bell on twelve is wound every Sunday. The initials inside the lid are Dag Nordin’s, eleven years of them.',
      direction: 'Ruled in columns, in ink gone brown.',
      line: '<i>NIGHT PORTER’S BELL. TO RING 23:39. WIND WEEKLY.</i> Under that a column of initials, one for each week, and when the column was full somebody ruled another beside it. They are all the same two letters. <i>D.N.</i>',
      thought: (s) => [
        'Arithmetic',
        'Five hundred and seventy-three Sundays. He has not missed one.' +
          (s.met('dag', 'wall') ? ' This is the man who called you the most obedient in the building.' : ''),
      ],
      choices: [say('Look at the works.', 'box')],
    },
    lifted: {
      after: 'box',
      facts: { bell: 'silenced' },
      minutes: 1,
      entry: 'I took the wire off the bell on twelve. Twenty to midnight will have to come without it.',
      direction: (s) =>
        atBell(s)
          ? 'You put a finger under the wire and lift. The hammer stops in the air.'
          : 'One loop of wire over one small hook. It comes off with a fingernail.',
      line: (s) =>
        atBell(s)
          ? 'It is quiet on twelve. You had not known the bell was most of what you could hear.'
          : 'The clock goes on ticking. The peg will come round to twenty to twelve and lift a hammer that is tied to nothing.',
      thought: (s) =>
        s.knows.post
          ? ['Duty', 'House property. The Night Manager may dispose of house property. You have that in writing.']
          : ['Duty', 'That is house property. You will be asked about this. You will hear it at twenty to regardless.'],
      choices: [say('Let the wire hang.', 'box')],
    },
  },
}

// Order 4. One paper a day inside his door, put on the stack and never
// unfolded. Amending it wants the first one read: he has to know what is in
// them before he can say what they are for.
const settled = (s) => !!s.facts.deliveries
const newspapers = {
  id: 'newspapers',
  room: 'collector',
  name: 'Four thousand newspapers',
  role: 'Order 4',
  title: 'To be left inside his door',
  mark: [290, 345],
  at: [288, 392, 0],
  radius: 46,
  start: 'stacks',
  nodes: {
    stacks: {
      direction: (s) =>
        s.facts.collector === 'home'
          ? 'Stacked by date, one a day. The first stack is one short. He has it out on the landing, and he is reading it.'
          : s.visited('first')
            ? 'Stacked by date, one a day, from the morning after the Winter Gala. One has been unfolded, and folded again along its own creases.'
            : 'Stacked by date, one a day, from the morning after the Winter Gala. Not one has been unfolded.',
      line: (s) =>
        s.facts.deliveries === 'struck'
          ? 'Salvage, to the height of the picture rail. Tomorrow there will be no four thousand and eighteenth.'
          : s.facts.deliveries === 'read-first'
            ? s.facts.collector === 'home'
              ? 'The gap is at the top of the first stack, where you left the oldest for him. He found it before anything else.'
              : 'The oldest is on top of its stack now, face up, where a man coming in would find it before anything else.'
            : s.facts.deliveries
              ? 'Four thousand and seventeen. Tomorrow, four thousand and eighteen. Somebody will find room for it.'
              : s.knows.papers
                ? 'Four thousand and seventeen, and the top one is today’s. Behind the books a kitchen radio is playing.'
                : 'They fill the room to the picture rail, with a path left between them the width of one man.',
      thought: (s) =>
        s.knows.papers
          ? null
          : ['Appetite', 'Toast. Somewhere behind all this, somebody has been burning the same slice for a long time.'],
      choices: [
        say('Count the stacks.', 'counted', (s) => !s.knows.papers),
        say('Take the bottom paper off the first stack.', 'first', (s) => s.knows.papers && !s.visited('first') && s.facts.collector !== 'home'),
        say('Open the Night Book at 4.', 'order', (s) => s.knows.papers && s.knows.post && !settled(s)),
        { text: 'Leave them folded', leave: true },
      ],
    },
    counted: {
      after: 'stacks',
      learns: { papers: true },
      minutes: 1,
      entry: 'The Collector has not opened a paper since the morning after the Gala. Somebody on the staff still delivers them.',
      direction: 'You count the way you count the post: stacks, then the odd ones.',
      line: 'Four thousand and seventeen. The top one is today’s. Somebody is still taking them in, and it is not the tenant. Behind the books a kitchen radio is playing, and somewhere toast is burning that has been burning a long time.',
      thought: ['Arithmetic', 'You know that number. It is how many times you have gone up to twelve.'],
      choices: [say('Look along the stacks.', 'stacks')],
    },
    first: {
      after: 'stacks',
      learns: { headline: true },
      minutes: 1,
      entry: 'The oldest paper in the Collector’s flat is the morning after the Gala. RELIEF NO-SHOW ENDS TOWER STRIKE. They had it from my report.',
      direction: 'It has gone the colour of tea. It opens along folds nobody has opened.',
      line: '<i>RELIEF NO-SHOW ENDS TOWER STRIKE.</i> Two columns under it. <i>The night porter’s report, seen by this newspaper, records that the relief “failed to appear”. The committee conceded at midnight.</i> There is a photograph of the side door, taken from the alley. It is shut.',
      thought: (s) =>
        cleared(s)
          ? ['Composure', 'There is a correction on file tonight. It is eleven years late and nobody will set it in type. It is on file.']
          : ['Memory', 'Seen by this newspaper. Four words in your handwriting, and they were in type before the ink was dry.'],
      choices: [say('Fold it along its folds.', 'stacks')],
    },
    order: {
      direction: '4. Deliveries for the Collector to be left inside his door. The red pencil swings on its string.',
      line: 'It has been obeyed four thousand and seventeen times. The tenant has not been in to see.',
      thought: [
        'Observation',
        'Where a stack grew too tall and slumped, a new one has been started beside it. Whoever leaves them here is not going to stop for want of room.',
      ],
      choices: [
        say('Strike it. No more papers.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Write over it: “Deliveries to be read first.”', 'amended', (s) => s.visited('first') || (s.facts.collector === 'home' && s.knows.headline)),
        say('Close the book.', 'stacks'),
      ],
    },
    struck: {
      after: 'stacks',
      facts: { deliveries: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 4, struck. No more papers for the Collector. The flat can be cleared.',
      direction: 'One red line, ruled against the edge of a newspaper.',
      line: 'Tomorrow’s will not come. The four thousand and seventeen that did are salvage, and a man with a handcart could have the room empty in two mornings.',
      thought: ['Observation', 'Under the paper there is a flat. A bed, a wireless, a kitchen door. Nobody has seen any of it since the Gala.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'stacks',
      facts: { deliveries: 'kept' },
      lean: 'blotter',
      entry: 'Order 4 stands, over my initials. Tomorrow’s paper comes as usual.',
      direction: 'You put your initials beside it. They are the first in this book that are not his.',
      line: 'Four thousand and eighteen, tomorrow. Somebody will find room for it.',
      thought: ['Duty', 'A standing order, standing. There is nothing the matter with that.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    amended: {
      after: 'stacks',
      facts: { deliveries: 'read-first' },
      lean: 'key',
      morale: 1,
      minutes: 1,
      entry: 'Order 4, amended in my hand. Deliveries to be read first. He starts at the bottom.',
      direction: 'You write it small, over his line. It is still the longest thing you have written in this book.',
      line: (s) =>
        s.facts.collector === 'home'
          ? '<i>Deliveries to be read first.</i> Out on the landing a page turns. He has already begun.'
          : '<i>Deliveries to be read first.</i> You carry the oldest paper to the top of its stack and leave it face up, where a man coming in would find it before anything else.',
      thought: (s) => [
        'Memory',
        s.facts.collector === 'home'
          ? 'Four thousand and sixteen to go, before he may say a word about any of it. In order. One morning at a time.'
          : 'Whoever comes through that door next will have eleven years to read before he may say a word about any of it. In order. One morning at a time.',
      ],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order B1. A wedge under the relief lever has held the boiler at one
// pressure since the Gala. Every puddle in every painting comes from here.
const gauge = {
  id: 'gauge',
  room: 'boiler',
  name: 'The boiler gauge',
  role: 'Order B1',
  title: 'Hold steam at Gala pressure',
  mark: [598, 540],
  at: [540, 650, 0],
  radius: 34,
  start: 'plate',
  nodes: {
    plate: {
      direction: (s) =>
        s.facts.steam === 'struck'
          ? 'The needle is coming down the dial a hair at a time. The wedge is on the floor plates where it fell.'
          : s.facts.steam === 'tenants'
            ? 'The needle stands at WINTER. The wedge is under the lever again, turned on its side.'
            : 'A pressure gauge the size of a dinner plate on the boiler front. The needle is hard against a brass tab, and a hardwood wedge has been driven under the relief lever to keep it there.',
      line: (s) =>
        s.facts.steam === 'kept'
          ? 'It holds. Your initials are beside it now, which is the only thing down here that has changed since the Gala.'
          : s.facts.steam
            ? 'It is quieter. You can hear the fire now, and water going somewhere it ought to go.'
            : s.knows.steam
              ? 'This is what is boiling a learner pool three floors up. You have slept one floor above it for eleven years.'
              : 'It is very loud down here. The boiler has never been on the round.',
      thought: (s) =>
        s.facts.steam || s.visited('gala')
          ? null
          : ['Attention', 'The wedge is hardwood, and polished on one face. Somebody has checked it with a thumb, often.'],
      choices: [
        say('Read the brass tab.', 'gala', (s) => !s.visited('gala')),
        say('Put your hand on the wedge.', 'wedge', (s) => !s.knows.post && !s.facts.steam && !s.visited('wedge')),
        say('Open the Night Book at B1.', 'order', (s) => s.knows.post && !s.facts.steam),
        { text: 'Leave it', leave: true },
      ],
    },
    gala: {
      after: 'plate',
      learns: { steam: true },
      minutes: 1,
      entry: 'The boiler under the lobby has been wedged at Gala pressure for eleven years. Steam for six hundred rooms and a ballroom, in a building of forty-one flats.',
      direction: 'You wipe it with your cuff.',
      line: 'Stamped into the tab: <i>GALA. 600 ROOMS AND BALLROOM.</i> Further back round the dial, in the same stamping, are WINTER and SUMMER. The needle has not been near either since.',
      thought: [
        'Arithmetic',
        'Six hundred rooms. Forty-one are lived in. The other five hundred and fifty-nine are kept warm for nobody, and the difference comes out at the joints.',
      ],
      choices: [say('Step back from it.', 'plate')],
    },
    wedge: {
      after: 'plate',
      line: 'Your hand is on it. It would come out with one knock.',
      thought: (s) => [
        'Duty',
        danced(s)
          ? 'Hold steam at Gala pressure until the dancing stops. It has stopped. You were in the room. It is still not for a porter to say so.'
          : 'Hold steam at Gala pressure until the dancing stops. That is the Night Manager’s line. It is not for a porter to say when the dancing has stopped.',
      ],
      choices: [say('Take your hand away.', 'plate')],
    },
    order: {
      direction: 'B1. Hold steam at Gala pressure until the dancing stops. The red pencil swings on its string.',
      line: (s) =>
        danced(s)
          ? 'On three-eighteen they have stopped. Nobody has told the boiler. On four there are flats with the windows open in midwinter.'
          : 'On three-eighteen they are still dancing. On four there are flats with the windows open in midwinter.',
      thought: (s) => (danced(s) ? ['Arithmetic', 'Until the dancing stops. By its own wording this order ran out tonight, and there is steam up for a ballroom with two people standing in it.'] : null),
      choices: [
        say('Strike it. Knock the wedge out.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Write over it: “Steam for the tenants.” Bring the needle back to WINTER.', 'tenants', (s) => s.visited('gala')),
        say('Close the book.', 'plate'),
      ],
    },
    struck: {
      after: 'plate',
      facts: { steam: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order B1, struck. The wedge is out. The leaks will stop, and the pool will cool.',
      direction: 'One knock with the heel of your hand. The wedge skitters away across the plates.',
      line: 'The lever lifts by itself, and the boiler lets go of eleven years in one long breath up the flue. The needle starts down. Somewhere above you a pipe stops ticking, and then another.',
      does: (progress, s) => s.signe() && initial(progress, 'B1', 'struck'),
      others: (s) =>
        s.signe()
          ? [['Signe Lindholm', 'She has had a hand flat on the nearest pipe the whole time. “There,” says Signe. She holds the other one out for the pencil, and puts S.L. at the end of your line.']]
          : undefined,
      thought: ['Attention', 'You can hear the building. You had not known how much of the quiet was steam.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'plate',
      facts: { steam: 'kept' },
      lean: 'blotter',
      entry: 'Order B1 stands, over my initials. The boiler holds for the Gala.',
      does: (progress, s) => s.signe() && initial(progress, 'B1', 'kept'),
      others: (s) =>
        s.signe()
          ? [['Signe Lindholm', '“I’ve sailed with a wedge,” says Signe. She puts S.L. under your initials, and presses quite hard. “You want to be ashore the day it comes out.”']]
          : undefined,
      direction: 'You initial it. The gauge does not notice.',
      line: (s) =>
        danced(s)
          ? 'The needle stays against the tab. Upstairs nobody is dancing, in the warm, and the pool is at thirty-eight.'
          : 'The needle stays against the tab. Upstairs they are dancing in the warm, and the pool is at thirty-eight.',
      thought: (s) =>
        danced(s)
          ? ['Duty', 'Until the dancing stops. It has stopped. You have initialled an order that had already let you go.']
          : ['Duty', 'Until the dancing stops. It has not stopped. That is plain enough.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    tenants: {
      after: 'plate',
      facts: { steam: 'tenants' },
      lean: 'key',
      morale: 1,
      minutes: 2,
      entry: 'Order B1, amended in my hand. Steam for the tenants. The needle is at WINTER.',
      direction: 'You ease the wedge out a finger at a time and let the lever up slowly, the way you would see a guest down a step.',
      line: (s) =>
        'The needle comes back round the dial, and you stop it at WINTER with the wedge turned on its side. Forty-one flats’ worth. ' +
        (danced(s) ? 'On three-eighteen two people will be glad of their overcoats, going home.' : 'If they are still dancing on three-eighteen they can finish in their overcoats.'),
      does: (progress, s) => s.signe() && initial(progress, 'B1', 'tenants'),
      others: (s) =>
        s.signe()
          ? [['Signe Lindholm', 'When you go back to finish writing it there is an S and an L at the end of the line already, with a space left for the rest. “Go on,” says Signe.']]
          : undefined,
      thought: ['Composure', 'It is the first thing in this building you have set. Everything else you have kept.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 10. Two copies of the Gala set, and the reel that has read the
// building its orders every night since. The knock is on one of the three.
const steamOn = (s) => !['struck', 'tenants'].includes(s.facts.steam)
const master = {
  text: 'Thread the master, and wind on to twenty to midnight.',
  to: 'knock',
  when: (s) => !s.knows.reel,
  check: {
    id: 'master',
    stat: 'morale',
    difficulty: 11,
    miss: 'applause',
    voice: 'Attention',
    white: true,
    mods: [
      [+2, 'Oona Niemi rides the fader', (s) => s.met('oona', 'fader')],
      [+1, 'You have heard where the broadcast copy ends', (s) => s.visited('broadcast')],
      [-1, 'Gala steam ticking in every pipe', steamOn],
    ],
  },
}
const reels = {
  id: 'reels',
  room: 'studio',
  name: 'The reel shelf',
  role: 'Order 10',
  title: 'Notices to be read as recorded',
  mark: [215, 170],
  at: [262, 410, 0],
  radius: 40,
  start: 'shelf',
  nodes: {
    shelf: {
      direction: (s) =>
        s.facts.notices === 'struck'
          ? 'Tape boxes in an engineer’s capitals, at the end of the record shelves. There is a gap where the orders were.'
          : 'Tape boxes in an engineer’s capitals, at the end of the record shelves. Three stand apart from the rest.',
      line: (s) =>
        s.facts.notices === 'struck'
          ? '<i>S. VALE, WINTER GALA: BROADCAST.</i> <i>S. VALE, WINTER GALA: MASTER.</i> The standing orders are in their box on the desk, with the lid taped down.'
          : s.facts.notices === 'live'
            ? '<i>STANDING ORDERS: MASTER</i>, back in its box. Beside it the Gala set, twice: <i>BROADCAST</i>, and <i>MASTER</i>. Nobody will thread the first one tomorrow.'
            : '<i>STANDING ORDERS: MASTER.</i> <i>S. VALE, WINTER GALA: BROADCAST.</i> And beside it the same label again, and the word <i>MASTER</i>.',
      thought: (s) =>
        s.visited('broadcast') || s.knows.reel
          ? null
          : [
              'Observation',
              'The broadcast copy’s box is worn white at the corners. The master’s is not. One of these has been played every night for eleven years, and one has not been played at all.',
            ],
      choices: [
        say('Thread the broadcast copy, and wind on to the end.', 'broadcast', (s) => !s.visited('broadcast')),
        master,
        say('Open the Night Book at 10.', 'order', (s) => s.knows.post && !s.facts.notices),
        { text: 'Leave the shelf', leave: true },
      ],
    },
    broadcast: {
      after: 'shelf',
      minutes: 2,
      direction: 'You lace it on the little deck at the end of the desk, turn it down to a whisper, and wind on with a pencil in the spool.',
      line: 'Applause. The announcer: <i>twenty to midnight here in the Ballroom.</i> The band into the last chorus, Selma on the high line and the piano under her. Then three clean notes, and hiss.',
      thought: ['Memory', 'Twenty to midnight. Your mother was singing that one corridor from the side door, and your hand was on the flap.'],
      choices: [say('Take it off the deck.', 'shelf')],
    },
    knock: {
      result: 'master',
      after: 'shelf',
      learns: { reel: true },
      minutes: 2,
      entry: 'The knock is on the master reel of the Gala set, at twenty to midnight by the announcer’s time check, under the applause: two short and one long. The piano stops. The broadcast copy is a bar shorter.',
      direction: (s) =>
        s.met('oona', 'fader')
          ? 'Oona brings the applause down under her hand, a hair at a time, and something comes up out of it.'
          : 'You find the place, turn it up until the applause is a sea, and listen under it.',
      line: 'Under the applause, small and very near the microphone: two short, and one long. The piano stops after the third note of the bar and does not play the fourth. Selma sings a bar alone. Then the band, and the end of the set, a bar after the broadcast copy ends.',
      thought: ['Composure', 'Two short, one long. You have heard it once before, through a door, with your hand on the bolt. It sounds exactly the same from this side.'],
      choices: [say('Stop the tape.', 'shelf')],
    },
    applause: {
      result: 'master',
      after: 'shelf',
      direction: 'You find the place, turn it up until the applause is a sea, and listen under it.',
      line: 'Clapping, glasses, somebody laughing close to the microphone. Something under it, or nothing. The piano drops out for a bar, and you cannot say why.',
      thought: ['Attention', 'There is a shape in it. You cannot get it to hold still.'],
      choices: [say('Stop the tape.', 'shelf')],
    },
    order: {
      direction: '10. Notices to be read as recorded. The red pencil swings on its string.',
      line: 'Four thousand and seventeen readings, in one voice, with one pause, and Magnus saying “Yes, sir” into it.',
      thought: ['Duty', 'A notice is how a building is told things. Strike this and nobody in it will be told anything, by anyone.'],
      choices: [
        say('Strike it. Take the reel off the deck.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Write over it: “Notices to be read live, by the desk.”', 'live', (s) => s.met('oona', 'live')),
        say('Close the book.', 'shelf'),
      ],
    },
    struck: {
      after: 'shelf',
      facts: { notices: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 10, struck. No more notices. The lobby telephone will not ring at a quarter to eleven, and the reel from twelve is in its box.',
      direction: 'One red line. Then you lift STANDING ORDERS: MASTER off the deck, box it, and tape the lid down.',
      line: 'Tomorrow at a quarter to eleven the lobby telephone will not ring. Magnus will stand at the desk with the pencil up, and nobody to say “Yes, sir” to.',
      thought: (s) =>
        s.minutes() < eleven
          ? [
              'Instinct',
              s.facts.reader
                ? 'And eleven o’clock is still to come tonight. There will be nothing on the deck. There will be somebody at the second microphone.'
                : 'And eleven o’clock is still to come tonight. Three notes, and then nothing.',
            ]
          : ['Observation', 'The reel is warm from the deck. It has not been cold in eleven years.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'shelf',
      facts: { notices: 'kept' },
      lean: 'blotter',
      entry: 'Order 10 stands, over my initials. The notices go out as recorded.',
      direction: 'You initial it. The reel goes on turning at Oona’s elbow.',
      line: 'At a quarter to eleven tomorrow the lobby telephone will ring, and the voice from twelve will say the same two sentences, and Magnus will write them down regardless.',
      thought: ['Duty', 'Read as recorded. It is the one order in that book a machine has kept to the letter.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    live: {
      after: 'shelf',
      facts: { notices: 'live' },
      lean: 'key',
      morale: 1,
      minutes: 1,
      entry: 'Order 10, amended in my hand. Notices to be read live, by the desk. Oona Niemi reads them now, in her own voice, and decides what they are.',
      direction: 'You write it over his line, and under it, smaller: <i>What to read is the desk’s.</i>',
      line: (s) =>
        'STANDING ORDERS: MASTER goes back in its box. ' +
        (s.minutes() < eleven && !s.facts.reader ? 'At eleven' : 'Tomorrow') +
        ' the speakers will have whatever the woman at that desk thinks the building needs telling, or nothing, if that is what she thinks.',
      thought: ['Composure', 'You have given an order to somebody nobody has ever asked for her own voice. It is the first order in that book that can be refused.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 8, kept from 10. The order is typed; everything under it is in two hands.
const cues = {
  id: 'cues',
  room: 'foley',
  name: 'The cue sheet',
  role: 'Order 8',
  title: 'Maintain the appearance of occupancy',
  mark: [322, 238],
  at: [330, 300, 0],
  radius: 30,
  start: 'sheet',
  nodes: {
    sheet: {
      direction: (s) =>
        s.facts.occupancy
          ? 'The clipboard on the desk under the lamp, with your hand on the top sheet now.'
          : 'A clipboard on the desk under the lamp. The top sheet is typed, and has been typed again on fresh paper whenever it wore through.',
      line: (s) =>
        s.facts.occupancy === 'struck'
          ? '<i>MAINTAIN THE APPEARANCE OF OCCUPANCY</i>, ruled through in red. Under it, five hundred and fifty-nine walks nobody will make.'
          : s.facts.occupancy === 'asked'
            ? '<i>Footsteps on request.</i> In your hand, over the typed line. The list is still under it. Ada has started a column headed <i>Asked by</i>.'
            : '<i>MAINTAIN THE APPEARANCE OF OCCUPANCY.</i> Under it, in two hands, a flat number and a few words for each: <i>8C slippers. 8E heels, late. 4C child, Saturdays.</i>',
      thought: (s) =>
        s.facts.occupancy || s.visited('list')
          ? null
          : ['Observation', 'The order is typed. Everything under it is handwriting. Somebody has taken a great deal of trouble over a sentence they did not write.'],
      choices: [
        say('Read down the list.', 'list', (s) => !s.visited('list')),
        say('Open the Night Book at 8.', 'order', (s) => s.knows.post && !s.facts.occupancy),
        { text: 'Leave the sheet', leave: true },
      ],
    },
    list: {
      after: 'sheet',
      minutes: 1,
      learns: { occupancy: true },
      entry: 'Five hundred and fifty-nine empty flats have a tenant with a gait, made in the Foley Room on ten. It is on Ada and Leon’s cue sheet as a standing order: Maintain the appearance of occupancy.',
      direction: 'Pages of it, turned over the top of the clipboard and held with a bulldog clip.',
      line: 'Every empty flat in the building, in order, and a walk for each. <i>8D two, arguing, Fridays. 8F dog, claws. 4A piano practice, scales only.</i> And at the bottom, on its own: <i>Over the lobby. Night Manager. Resoled shoes. 31 steps window to door, cough at the door.</i>',
      thought: (s) =>
        s.knows.pacing
          ? ['Composure', 'Ada’s best. He is on the list with the dog.']
          : ['Duty', 'Over the lobby. You have looked up at that cough for eleven years.'],
      choices: [say('Let the pages fall back.', 'sheet')],
    },
    order: {
      direction: '8. Maintain the appearance of occupancy. The red pencil swings on its string.',
      line: 'Five hundred and fifty-nine walks, a cough over the lobby, and the door of 8C, stepping every nine seconds.',
      thought: ['Duty', 'Not every order is a wrong. Two people are proud of this one, and the flats either side of 8C sleep better for it.'],
      choices: [
        say('Strike it. Let the empty flats be empty.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Write over it: “Footsteps on request.”', 'asked', (s) => s.met('ada', 'widower')),
        say('Close the book.', 'sheet'),
      ],
    },
    struck: {
      after: 'sheet',
      facts: { occupancy: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 8, struck. No more footsteps behind the empty doors. The building sounds the size it is.',
      direction: 'One red line, across the typed sentence and not the handwriting under it.',
      line: 'Leon lowers the boom and takes his headphones off. Two floors down, the door of 8C stops walking.',
      thought: ['Attention', 'Listen. That is forty-one flats. It is smaller than you thought, and all of it is real.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'sheet',
      facts: { occupancy: 'kept' },
      lean: 'blotter',
      entry: 'Order 8 stands, over my initials. The empty flats go on walking.',
      direction: 'You initial it. Behind you the shells go back into the gravel.',
      line: '8C goes to the window, turns, and comes back. Over the lobby, at the usual time, somebody will cough at a door.',
      thought: ['Duty', 'The building has been seen to be working for eleven years. Nobody has asked by whom.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    asked: {
      after: 'sheet',
      facts: { occupancy: 'asked' },
      lean: 'key',
      morale: 1,
      minutes: 1,
      entry: 'Order 8, amended in my hand. Footsteps on request, for any tenant who cannot sleep without somebody awake upstairs.',
      direction: 'You write it over the typed line, small, and leave the list under it alone.',
      line: 'The empty flats go quiet, except where somebody next door has asked. Over the lobby nobody will cough at the door tonight, unless you ask.',
      thought: ['Composure', 'A widower in slippers, for whoever rings down. It is the kindest line in the book, and it was a lie until you wrote it.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 6. The view from the Panorama is a film of a sunset, run at night,
// with the 23:40 crossing it. Behind the glass is the real harbour.
const unveiled = (s) => ['struck', 'tables'].includes(s.facts.view)
const hhmm = (s) => {
  const now = 22 * 60 + 17 + s.minutes()
  return String(Math.floor(now / 60) % 24).padStart(2, '0') + ':' + String(now % 60).padStart(2, '0')
}
const harbour = (s) =>
  'The film goes dark in the middle of a crossing, and the sunset with it. Behind the glass, for the first time in eleven years, is the harbour: smaller than the film, and wet, and lit. The 23:40 is out past the breakwater, on its way in, with every light on. The clock over the ticket hut says ' +
  hhmm(s) +
  '. On the bench under it a woman is sitting on a suitcase to keep it shut.'
const ida = ['Memory', 'You know that suitcase. It came down off the top of her wardrobe, and the lock has never worked. She is early. She has never been early for anything.']
const panorama = {
  id: 'panorama',
  room: 'restaurant',
  name: 'The Panorama window',
  role: 'Order 6',
  title: 'The view to be kept',
  mark: [430, 108],
  at: [405, 285, 0],
  radius: 50,
  start: 'glass',
  nodes: {
    glass: {
      direction: (s) =>
        unveiled(s)
          ? 'The glass, and behind it the harbour as it is.'
          : 'The window runs the length of the restaurant, from the bar to the palms. Outside, the sea goes out to a horizon where the sun is going down.',
      line: (s) =>
        unveiled(s)
          ? 'The quay clock says ' + hhmm(s) + '. The 23:40 is on its way in with every light on, and the woman on the suitcase has not moved.'
          : s.knows.projection
            ? 'The ferry is out on the bright water, where it always is. The wake goes out behind it, and does not come in.'
            : 'A sunset, and a ferry crossing it with every light on.',
      thought: (s) =>
        unveiled(s) || s.knows.projection ? null : ['Attention', 'It is past ten at night, in the middle of winter. The sun is going down.'],
      choices: [
        say('Watch the water.', 'wake', (s) => !s.knows.projection && !unveiled(s)),
        say('Open the Night Book at 6.', 'order', (s) => s.knows.post && !s.facts.view),
        { text: 'Step back from the glass', leave: true },
      ],
    },
    wake: {
      after: 'glass',
      minutes: 1,
      learns: { projection: true },
      entry: 'The view from the Panorama is a film thrown on the inside of the glass: a sunset, run at night, and a ferry whose wake never reaches the shore.',
      direction: 'You stand at the glass long enough to see something happen.',
      line: 'The ferry crosses from left to right, lit from stem to stern. Its wake spreads behind it in a long V, and goes on spreading, and never reaches the shore. The sun does not go any lower. Over your head, from a slot in the back wall, a beam comes down through the dust onto the glass.',
      thought: ['Attention', 'A film, on the window. The real harbour is on the other side of the glass, a foot from your face, and nobody up here has seen it in eleven years.'],
      choices: [say('Step back.', 'glass')],
    },
    order: {
      direction: '6. Tables to be kept laid. The view to be kept. The red pencil swings on its string.',
      line: 'Every table in the building laid for somebody, and a sunset at eleven o’clock at night.',
      thought: ['Duty', 'Two sentences. One of them is a waiter’s whole night. The other is a projector.'],
      choices: [
        say('Strike it. Both sentences.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Strike the view and leave the tables: “Tables to be kept laid.”', 'tables', (s) => s.knows.projection),
        say('Close the book.', 'glass'),
      ],
    },
    struck: {
      after: 'glass',
      facts: { view: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 6, struck. The tables can be cleared, and the projector is off. Behind the glass of the Panorama is the harbour.',
      direction: 'One red line through both sentences. Somewhere behind you a switch goes, and a fan runs down.',
      line: harbour,
      thought: ida,
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'glass',
      facts: { view: 'kept' },
      lean: 'blotter',
      entry: 'Order 6 stands, over my initials. The tables stay laid, and the sun goes on going down.',
      direction: 'You initial it. The ferry comes round again on its loop.',
      line: 'The sun is where it was. Behind you a fork is laid straight on a table nobody has booked.',
      thought: ['Duty', 'A good view. Somebody chose it. Now you have initialled it.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    tables: {
      after: 'glass',
      facts: { view: 'tables' },
      lean: 'key',
      morale: 1,
      minutes: 1,
      entry: 'Order 6, amended in my hand. Tables to be kept laid. The view is struck, and behind the glass of the Panorama is the harbour.',
      direction: 'One red line, through the second sentence only. Somewhere behind you a switch goes, and a fan runs down.',
      line: (s) => harbour(s) + ' Behind you, the waiter goes on laying table nine.',
      thought: ida,
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 54. The hire desk can ring out only on the Night Manager's
// authority. With it he can close the hire himself, or ring Gothenburg and
// let the girl who took the skates out sign them in.
const gothenburg = (s) => s.met('signe', 'daughter') || s.met('signe', 'call')
const unknown = say('“Your mother doesn’t know you were inside.”', 'inside', (s) => !s.knows.signeKnows && !s.visited('inside'))
const knows = (s) => s.met('signe', 'inside') || !!s.knows.signeHeard
const known = say('“Your mother knows about the skates.”', 'mother', (s) => knows(s) && !s.visited('mother'))
const wool = say('“Your mother has the things you left on the tram.”', 'tram', (s) => s.knows.signeKnows && !knows(s) && !s.visited('tram'))
const hirephone = {
  id: 'hirephone',
  room: 'skates',
  name: 'The hire telephone',
  role: 'Order 54',
  title: 'Hire not closed',
  mark: [400, 242],
  at: [390, 330, 0],
  radius: 22,
  start: 'phone',
  nodes: {
    phone: {
      direction:
        'A black telephone at the end of the counter, on a long cord. A card under the glass beside it: HIRE DESK · INTERNAL 54 · TRUNK CALLS ON THE NIGHT MANAGER’S AUTHORITY.',
      line: (s) =>
        s.facts.call === 'open'
          ? 'The receiver is back on its cradle, and still warm. In the register there is nothing yet under IN.'
          : s.facts.hire === 'liv'
            ? 'The receiver is back on its cradle. Under it, in the register, one line in ink under eleven years of pencil.'
            : s.facts.hire
              ? 'Nobody has rung out of this room tonight, and nobody is going to.'
              : 'The receiver is warm from the lamp. Nobody has rung out of this room in years.',
      choices: [
        say('Lift the receiver.', 'internal', (s) => !s.knows.post),
        say('Open the Night Book at 54.', 'order', (s) => s.knows.post && !s.facts.hire),
        say('Ring Gothenburg again.', 'redial', (s) => s.facts.hire === 'liv' && !s.visited('signed')),
        { text: 'Put it back', leave: true },
      ],
    },
    internal: {
      after: 'phone',
      line: '“Lobby.” Magnus, at once. “Mr Vale? The hire desk can’t ring out, sir. Night Manager’s authority.” A pause, while he looks for the next sentence. “There isn’t one, sir.”',
      thought: ['Duty', 'There isn’t one. You have heard that a great many times, and never once wondered whose the authority would be if there were.'],
      choices: [say('Put it back.', 'phone')],
    },
    order: {
      direction: '54. Skates no. 26 out. Hire not closed. The red pencil swings on its string.',
      line: 'One skate on the counter, laced to the top. One line in the register, in crayon, with nothing under IN.',
      thought: ['Duty', 'It is not an order. It is a state of affairs that somebody wrote down, and nobody has been allowed to change.'],
      choices: [
        say('Close it. Sign it IN yourself.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Ring Gothenburg, and let her sign it in herself.', 'rung', (s) => s.knows.register && gothenburg(s)),
        say('Close the book.', 'phone'),
      ],
    },
    struck: {
      after: 'phone',
      facts: { hire: 'struck' },
      watch: 'petra',
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 54, struck. I signed skates no. 26 in myself, eleven years late, and Petra hung them up with the others.',
      direction: 'You write IN under the empty column, and the time, and your initials. Petra watches you do it and says nothing.',
      line: 'She unlaces no. 26 for the last time and hangs it on its hook with the rest. It is a hire skate again. Out on the ice, Liv Åström skates up to the mark and turns back short of it, as she does every night.',
      thought: ['Composure', 'Closed. Correct. And nobody knows how the figure ends any better than they did.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'phone',
      facts: { hire: 'kept' },
      lean: 'blotter',
      entry: 'Order 54 stands, over my initials. Skates no. 26 out. Hire not closed.',
      direction: 'You initial it. At the other end of the counter, Petra draws the slack out of a lace and works back to the toe.',
      line: 'Out. Not closed. Laced, every night, in case.',
      thought: ['Duty', 'Somebody wrote it down. Now you have initialled it.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    rung: {
      after: 'phone',
      facts: { hire: 'liv', call: 'open' },
      lean: 'key',
      morale: 1,
      minutes: 2,
      trust: 1,
      // If she has the lift doors open she is hearing which skates, and where.
      does: (progress, s) => s.signe() && (progress.knows.signeHeard = true),
      entry: 'Order 54, settled by trunk call. I rang Liv Lindholm at the print shop in Gothenburg, and she signed skates no. 26 in herself, down the line, and Petra wrote it in ink.',
      direction:
        'The operator, then a long way of wire, then a print shop at night: a press going somewhere behind a young woman’s voice. “Lindholm.”',
      line: '“The Black Swan,” you say. “The hire desk. You have skates out. Number twenty-six.” The press goes on for a moment. Then it stops.',
      thought: ['Instinct', 'She knew what this call was the moment you said the number.'],
      others: (s) => (s.signe() ? [['Signe Lindholm', 'By the lift she has stopped with one hand on the gate. It closes on her boot, and opens again.']] : undefined),
      choices: [unknown, known, wool, say('“How does the figure end?”', 'figure')],
    },
    // She was given the wool, and no more than that.
    tram: {
      after: 'phone',
      line: '“What did she say?” says Liv Lindholm, after a good while. That she would ask, you tell her. “Oh, God,” says Liv. “She’ll have made a list.”',
      choices: [
        say('“How does the figure end?”', 'figure', (s) => !s.visited('figure')),
        say('“Sign it in, then.”', 'signed', (s) => s.visited('figure')),
      ],
    },
    // He has told her, or she is standing there.
    mother: {
      after: 'phone',
      direction: (s) => (s.signe() ? 'By the lift Signe Lindholm is reading the certificate of inspection.' : undefined),
      line: (s) =>
        '“Knows what?” says Liv Lindholm. The skating, you tell her. There is a good deal of wire between you, and you can hear all of it. ' +
        (s.met('signe', 'inside')
          ? '“Was she angry?” She laughed, you say. “She <i>laughed</i>,” says Liv. She is telling somebody, or the wall. “I was going to tell her when I was thirty.”'
          : s.signe()
            ? '“Was she angry?” You hold the receiver out, at arm’s length, towards the lift.'
            : '“Was she angry?” She was standing at the lift when you rang the first time, you say. She heard all of it. “Oh, <i>God</i>,” says Liv.'),
      others: (s) => (s.signe() ? [['Signe Lindholm', '“I can hear you,” says Signe, not very loudly. “Both of you.”']] : undefined),
      choices: [
        say('“How does the figure end?”', 'figure', (s) => !s.visited('figure')),
        say('“Sign it in, then.”', 'signed', (s) => s.visited('figure')),
      ],
    },
    inside: {
      after: 'phone',
      line: '“No.” A long breath, down a long line. “I was inside. The whole time, Mr Vale. I was on the ice in hire skates and she was on the step, and I could have found a door. There’s always a door. I went out through a hatch and told her I’d been to the lavatory.”',
      thought: ['Composure', 'Eight years old, inside, in a building made of doors. And a man of twenty-nine at the one that mattered.'],
      choices: [
        say('“There was a door. I was standing at it.”', 'standing'),
        say('“You were eight.”', 'eight'),
        sorry(say('“I’m sorry.”', 'sorry')),
      ],
    },
    sorry: {
      after: 'phone',
      line: '“Mum only lets people have one of those.” You can hear her not quite laughing. “What for, though? I’ve never known which bit.”',
      choices: [say('“There was a door. I was standing at it.”', 'standing'), say('“You were eight.”', 'eight')],
    },
    standing: {
      after: 'phone',
      line: '“I know.” Not unkindly. “Mum told me. I thought if I said I’d been inside, she’d think it was both of us.” Somewhere behind her the press starts again. “It wasn’t both of us, was it.”',
      thought: ['Composure', 'No. It was not.'],
      choices: [say('“How does the figure end?”', 'figure', (s) => !s.visited('figure')), say('“Sign it in, then.”', 'signed', (s) => s.visited('figure'))],
    },
    eight: {
      after: 'phone',
      line: '“You were twenty-nine.” She lets it sit, and then laughs a little. “Sorry. I’ve had eleven years to think of that one.”',
      thought: ['Composure', 'Fair.'],
      choices: [say('“How does the figure end?”', 'figure', (s) => !s.visited('figure')), say('“Sign it in, then.”', 'signed', (s) => s.visited('figure'))],
    },
    figure: {
      after: 'phone',
      learns: { ending: true },
      entry: 'Liv Lindholm’s figure on the Black Swan ice, as she meant it: three-turn, loop, bracket, then a rocker, and out on a back outside edge with her arms out, like the dancer in her mother’s musical box. The organ stopped before the rocker.',
      line: '“Three-turn, loop, bracket,” she says at once, like a telephone number. “Then a rocker, and you come out on a back outside edge with your arms out, like the dancer in a musical box. Mum’s musical box. That was the whole point.” A pause. “I never got to the rocker. The organ stopped.”',
      thought: (s) =>
        s.met('liv', 'too')
          ? ['Instinct', 'Liv Åström is on the ice below the loft, turning back short of the mark. She asked you to find out how it ends. Now you know.']
          : ['Memory', 'The organ stopped at midnight, and Edith counted four children and sent them to bed.'],
      choices: [
        unknown,
        known,
        wool,
        say('“Sign it in, then.”', 'signed'),
      ],
    },
    redial: {
      after: 'phone',
      direction: 'The operator, and the long wire, and the press.',
      line: '“Lindholm.” The press stops at once. “Still here.”',
      choices: [
        say('“How does the figure end?”', 'figure', (s) => !s.visited('figure')),
        unknown,
        known,
        wool,
        say('“Sign it in, then.”', 'signed', (s) => s.visited('figure')),
      ],
    },
    // Not before this does Petra have a line to go by, or Edith.
    signed: {
      after: 'phone',
      facts: { call: 'signed' },
      aside: true,
      watch: 'petra',
      line: '“Lindholm, Liv. In.” You say it after her, to Petra, and Petra writes it, in ink, under eleven years of pencil. “Tell her thank you for the edge,” Liv says, and the line goes.',
      others: (s) => (s.signe() ? [['Signe Lindholm', '“Ask her if she’s eaten,” says Signe, from the lift.']] : undefined),
      thought: ['Composure', 'Petra hangs no. 26 on its hook with the others, and then takes it down again to look at the line in the register, and then hangs it back up.'],
      choices: [{ text: 'Put it back', leave: true }],
    },
  },
}

// Order 1001. A cloth sky held at the moment before morning since Gala
// night. Keep it, give the notice and run the sunrise Klara has, or strike
// it, open the shutters and wait seven hours for the real one.
const tank = {
  id: 'tank',
  room: 'horizon',
  name: 'The sky over the tank',
  role: 'Order 1001',
  title: 'Sunrise postponed',
  mark: [470, 150],
  at: [470, 320, 0],
  radius: 30,
  start: 'tank',
  nodes: {
    tank: {
      direction:
        'A tank of real water with a painted bay behind it, a model lighthouse on a model rock, and a cloth sky held at the moment before morning: a band of orange along the horizon that has not moved in eleven years. On the winch for the shutters behind the cloth, a card in a brass frame.',
      line: (s) =>
        s.facts.sunrise === 'struck'
          ? 'The cloth is rolled up into the gantry. Behind it the shutters stand open on the real night, black, with the lights of the quay a long way down.'
          : s.facts.sunrise === 'notice'
            ? 'The cloth sky is gold to the top, and the arc lamp ticks as it cools. On every floor, the loudspeakers have said good morning.'
            : 'SUNRISE POSTPONED UNTIL FURTHER NOTICE. T. LILJA, FOR THE OWNERS.',
      choices: [
        say('Read the card.', 'card', (s) => !s.knows.post && !s.visited('card')),
        say('Open the Night Book at 1001.', 'order', (s) => s.knows.post && !s.facts.sunrise),
        { text: 'Leave the sky as it is', leave: true },
      ],
    },
    card: {
      after: 'tank',
      learns: { sunrise: true },
      line: 'Typed, signed in ink, and dated the night of the Winter Gala. Underneath, smaller: <i>Further notice to be given by the Night Manager.</i>',
      thought: ['Duty', 'By the Night Manager. You have never seen a Night Manager, and nobody has ever told you there was not one.'],
      choices: [say('Step back.', 'tank')],
    },
    order: {
      direction: '1001. Sunrise postponed until further notice. The red pencil swings on its string.',
      line: 'The arc lamp stands cold by the winch, with five frames of coloured gel beside it. The shutters behind the cloth have not been opened since the tank was filled.',
      thought: ['Duty', 'Further notice. You could give it. You could open the shutters and let the night in. Or you could leave the sky where it is, which is what everybody has done.'],
      choices: [
        say('Keep it. No morning.', 'kept'),
        say('Give the notice, and run the sunrise they have.', 'notice', (s) => s.met('klara', 'before')),
        say('Strike it. Open the shutters and wait for the real one.', 'struck'),
        say('Close the book.', 'tank'),
      ],
    },
    kept: {
      after: 'tank',
      facts: { sunrise: 'kept' },
      lean: 'blotter',
      entry: 'Order 1001 stands, over my initials. Sunrise postponed until further notice. No morning.',
      direction: 'You initial it. The band of orange along the horizon goes on not moving.',
      line: 'Somewhere above the cloth, a brush taps against the rim of a tin.',
      thought: ['Composure', 'Things stand. They have stood for eleven years, and nobody can say you moved them.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    notice: {
      after: 'tank',
      facts: { sunrise: 'notice' },
      lean: 'key',
      trust: -1,
      minutes: 2,
      entry: 'Order 1001, given notice. Klara ran the sunrise they have on the arc lamp, and every loudspeaker in the tower said good morning in the middle of the night. A fire watch does not announce the morning at night, and Signe will not think much of it.',
      direction:
        'You sign the notice. Klara comes down the gantry stair two at a time. The arc lamp takes two minutes to come up, and then it goes through the gels one by one: black, ink, slate, the grey that isn’t grey—',
      line: (s) =>
        s.knows.fifth
          ? '—the inside of a mussel shell, then gold, then morning, all the way up the cloth. In every corridor of the tower a loudspeaker clears its throat and says good morning.'
          : '—then a pink that is nearly right and is not, then gold, then morning, all the way up the cloth. In every corridor of the tower a loudspeaker clears its throat and says good morning. Klara watches the fifth go past with her mouth shut.',
      thought: ['Duty', 'By the night clause the shift is over. Nothing has been settled. You have announced the morning, and the building will take your word for it until midnight.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    struck: {
      after: 'tank',
      facts: { sunrise: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 1001, struck. No manufactured dawn. I had the cloth rolled up and the shutters of the Horizon Tank opened on the real night. The real morning is seven hours off, and Klara says she will wait for it.',
      direction:
        'You strike the line. The winch is stiff, and then it isn’t. The cloth sky goes up into the gantry with its band of orange, and the shutters behind it fold back on a real window: black, with the lights of the quay a long way down and the sea under them.',
      line: (s) =>
        (s.met('klara', 'hello') ? 'Klara' : 'A woman in a paint-spattered apron') +
        ' comes down the gantry stair and stands at the rail for a long time, looking at the window. Then she goes back up for a stool.',
      thought: ['Arithmetic', 'Seven hours. She will see the fifth colour for herself at about ten to six. You will be somewhere else by then, one way or another.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 318. The ballroom dances to Oona's copy of the Gala set, which ends
// the last waltz a bar short, on C, E and G. A waltz can only stop on a
// cadence: from 23:15, the C above, from his own hand, in front of Nadia.
const dancing = (s) => !['kept', 'cadence'].includes(s.facts.dancing)
const cadence = {
  text: 'Play C, E and G, and then the C above.',
  to: 'played',
  when: (s) => dancing(s) && s.minutes() >= lastWaltz && s.met('nadia', 'piano'),
  check: {
    id: 'cadence',
    stat: 'morale',
    difficulty: 13,
    miss: 'froze',
    voice: 'Composure',
    white: true,
    mods: [
      [+2, 'Alva wants to stop', (s) => s.met('alva', 'stop')],
      [+1, 'Ludvig asked for a proper ending', (s) => s.met('alva', 'retired')],
      [+1, 'You know why the copy is a bar short', (s) => s.met('oona', 'cut')],
      [+1, 'You played the phrase in 4B', (s) => s.has('tickets')],
      [+2, 'You know what comes after the G', (s) => s.worn('high-c')],
      [-1, 'Your father’s coat is on your back', (s) => s.wearing('greatcoat') && s.knows.collar && !s.worn('loaf')],
      [-1, 'That coat was not cut for you', (s) => s.wearing('greatcoat') && !s.knows.collar],
      [+1, 'Your father’s coat is on your back', (s) => s.wearing('greatcoat') && s.worn('loaf')],
    ],
  },
}
const grand = {
  id: 'grand',
  room: 'ballroom',
  name: 'The grand piano',
  role: 'Order 318',
  title: 'Dancing to continue',
  mark: [540, 275],
  at: [540, 340, 0],
  radius: 34,
  start: 'lid',
  nodes: {
    lid: {
      direction: (s) =>
        s.facts.dancing === 'cadence'
          ? 'The grand piano at the edge of the floor, lid up, with a white glove on the music desk. The stool is where you left it.'
          : 'A black grand piano at the edge of the floor, lid down, with a white glove left on the music desk. Behind you the floor creaks on every third beat, in a ring.',
      line: (s) =>
        s.facts.dancing === 'cadence'
          ? 'The room is quiet. You had not known a room could be this quiet with two people standing in it.'
          : s.facts.dancing === 'struck'
            ? 'Ludvig and Alva stand in hold in the middle of the floor, not turning, waiting for the end of a phrase.'
            : s.facts.dancing === 'kept'
              ? 'They go round. Your initials are in the book beside it.'
              : s.knows.recital
                ? 'This is the hall. You know exactly where the front row was.'
                : 'The radio plays the Gala set from a speaker over the door, a little thin, and they dance to it.',
      thought: (s) =>
        s.knows.recital || s.facts.dancing ? null : ['Memory', 'You have sat at this piano before. You were nine.'],
      choices: [
        say('Lift the lid.', 'recital', (s) => !s.visited('recital')),
        cadence,
        say('Sit down and play them out.', 'early', (s) => dancing(s) && s.minutes() < lastWaltz),
        say(
          'Sit down and play them out.',
          'behind',
          (s) => dancing(s) && s.minutes() >= lastWaltz && !s.met('nadia', 'piano'),
        ),
        say('Open the Night Book at 318.', 'order', (s) => s.knows.post && !s.facts.dancing),
        { text: 'Leave it', leave: true },
      ],
    },
    recital: {
      after: 'lid',
      learns: { recital: true },
      minutes: 1,
      entry: 'The grand piano in the Lamp Ballroom is the one from my recital. I was nine. I played a C and looked up to see whether my father was watching, and the next bar never came. Ida whispered it from the wings.',
      direction: 'You lift the lid. The keys are yellow, the colour of old teeth, and cold.',
      line: 'This is the hall. You were nine, in a hired dinner jacket, and the chairs were set out in rows. You played a C, and looked up to see whether he was watching: the front row, a porter’s coat, his hand already on it. A girl leaned in from the wings. “E next,” she whispered. The hall laughed, and the next bar never came.',
      thoughts: [
        ['Memory', 'For thirty years you remembered the laughter. Tonight you remember the whisper first.'],
        ['Arithmetic', 'C, E, G, and the C above on the next downbeat. Three in a bar. You can still count it.'],
      ],
      choices: [say('Lower the lid.', 'lid')],
    },
    early: {
      after: 'lid',
      direction: 'You sit down at the keys.',
      line: 'The radio is still on the slow numbers, and Ludvig and Alva waltz to all of them, because that is what they were engaged for. The last waltz comes on at a quarter past eleven. It ends on three notes.',
      thought: (s) =>
        upstairs(s.facts)
          ? ['Duty', 'Not yet. She is on at eleven, and somebody from the building should be listening.']
          : ['Instinct', 'It has to be the last waltz. It has to be that bar.'],
      choices: [say('Wait for the last waltz.', 'waltz', (s) => !upstairs(s.facts)), say('Get up.', 'lid')],
    },
    waltz: {
      until: lastWaltz,
      after: 'lid',
      direction: 'You sit on the stool with your hands in your lap, and wait.',
      line: 'A quarter past eleven. The radio goes into the last waltz, and Ludvig and Alva change step without looking at each other. At the end of it, every night, three notes.',
      thought: ['Arithmetic', 'Three in a bar. You count it without meaning to. You always did.'],
      choices: [say('Put your hands on the keys.', 'lid')],
    },
    behind: {
      after: 'lid',
      direction: 'You sit. Through the door to reception you can see Nadia at her desk, writing in the register, looking up at the ballroom every so often.',
      line: 'It is her hotel, and her Gala. If it ends, it ends for her.',
      thought: ['Duty', 'Not behind her back. Tell her first.'],
      choices: [say('Get up.', 'lid')],
    },
    froze: {
      after: 'lid',
      result: 'cadence',
      direction: 'C. E. G.',
      line: 'Your hand is over the C above, and it stays there. Somebody in the front row is reaching for his coat; the front row is stacked chairs. Ludvig and Alva go round on the G and on into the top of the set, because nobody has told them it is over.',
      thought: ['Memory', 'Nine years old. You looked up. You are looking up now.'],
      choices: [say('Take your hands off the keys.', 'lid')],
    },
    played: {
      after: 'lid',
      result: 'cadence',
      watch: 'alva',
      hush: true,
      facts: { dancing: 'cadence' },
      learns: { answered: true },
      lean: 'key',
      morale: 1,
      trust: 1,
      minutes: 2,
      entry: 'Order 318, ended at the piano in the last waltz: C, E and G, and the C above from my own hand. Ludvig Bergman and Alva Sjödin bowed. It is the bar I froze in, at nine.',
      direction: 'You wait for the radio to come round to the end of the last waltz. C. E. G. The copy stops there, a bar short, as it has every night, and the room leans towards the top of the set again.',
      line: 'You play the C above. It is not loud. In the middle of the floor Ludvig and Alva come out of the turn exactly on it, and stop, and bow: to you, to the stacked chairs, to Nadia in the doorway with the register held against her chest. Then they stand in hold, because eleven years is in the arms and does not let go on one note.',
      thoughts: [
        ['Memory', 'Nobody in the front row. Nobody reaching for a coat. A girl in the wings would have said: there.'],
        ['Composure', 'Your hand is shaking now. It was not shaking then. That is the right way round.'],
      ],
      choices: [{ text: 'Close the lid', leave: true }],
    },
    order: {
      direction: '318. Dancing to continue until the owners retire. The red pencil swings on its string.',
      line: (s) =>
        s.knows.mirror || s.knows.chair
          ? 'Nobody has come down from twelve to retire. Nobody is going to.'
          : 'Behind you the floor creaks on every third beat, in a ring.',
      choices: [
        say('Strike it.', 'struck'),
        say('Let it stand, and initial it.', 'kept'),
        say('Close the book. If it ends, it ends at the piano.', 'lid'),
      ],
    },
    struck: {
      after: 'lid',
      watch: 'alva',
      facts: { dancing: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 318, struck. Ludvig Bergman and Alva Sjödin have stopped dancing. They did not bow. Nobody played the end.',
      direction: 'You strike it. Nothing in the room changes for a whole turn of the floor.',
      line: 'Then Ludvig stops, mid-turn, on the third beat, because the line has gone and he keeps to the wording; and Alva stops because he has. They stand in hold in the middle of the floor and wait for the end of a phrase that is not coming.',
      thought: ['Composure', 'Stopped is not ended. A waltz ends on a cadence, and you have given them a pencil line.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
    kept: {
      after: 'lid',
      facts: { dancing: 'kept' },
      lean: 'blotter',
      entry: 'Order 318 stands, over my initials. The dancing continues until the owners retire.',
      direction: 'You initial it. The floor creaks on the third beat.',
      line: 'They go round. Alva looks at you over Ludvig’s shoulder as they pass, once, and then at the door.',
      thought: ['Duty', 'Until the owners retire. It is not a porter’s place to retire them.'],
      choices: [{ text: 'Close the book', leave: true }],
    },
  },
}

// Order 87. The Glass Car is the hotel's: as ordered it never leaves the
// building. With Sylvia's running order, a bulb in the green lamp and Elias
// aboard by half past, it goes out over the roofs to the quay station.
const running = (s) => s.facts.car === 'running' && s.minutes() < lampsDown && !s.facts.night
const handle = {
  id: 'handle',
  room: 'gondola',
  name: 'The conductor’s handle',
  role: 'Order 87',
  title: 'Hold the last car',
  mark: [688, 250],
  at: [640, 300, 0],
  radius: 30,
  start: 'handle',
  nodes: {
    handle: {
      direction:
        'A brass handle on a quadrant at the front of the car, standing at STOP. Under it, screwed to the dash, a brass moth with its wings open.',
      line: (s) =>
        s.facts.car === 'running'
          ? s.minutes() < lampsDown
            ? 'The car hums. Sylvia’s running order is tucked behind the quadrant: OUT 23:30, QUAY STATION.'
            : 'Half past has gone. The running order behind the quadrant says 23:30, and not after.'
          : s.facts.car === 'kept'
            ? 'Held. Your initials are in the book.'
            : 'The quadrant is marked STOP and HOTEL, and a long way round, in older paint, QUAY.',
      thought: (s) =>
        s.visited('moth') ? null : ['Observation', 'The moth is the Imperial Moth’s. The car is the hotel’s, not the line’s.'],
      choices: [
        say('Look at the moth.', 'moth', (s) => !s.visited('moth')),
        say('Sit down and wait for half past.', 'roofs', (s) => running(s) && s.knows.greenLamp),
        say('Sit down and wait for half past.', 'unheld', (s) => running(s) && !s.knows.greenLamp),
        { text: 'Leave it', leave: true },
      ],
    },
    moth: {
      after: 'handle',
      learns: { brassMoth: true },
      line: 'Stamped across its wings: IMPERIAL MOTH · NIGHT SERVICE · 318. As ordered, the last car does not leave the building. It runs to the hotel and back, and is held.',
      thought: ['Instinct', 'Hold the last car for the company’s traveller. The company’s, not the line’s. It has been the hotel’s lift with a view.'],
      choices: [say('Step back.', 'handle')],
    },
    unheld: {
      after: 'handle',
      direction: 'You sit down on the front bench. Sylvia looks in from the step, and then down the line, and shakes her head.',
      line: '“Half past from here is twenty to at the quay, and the 23:40 doesn’t wait for a car it can’t see. Is there green on Platform Nine?” There is not.',
      thought: ['Arithmetic', 'Nine minutes, if somebody shows green. None, if nobody does.'],
      choices: [say('Get up and see to it.', 'handle')],
    },
    roofs: {
      until: lampsDown,
      facts: { night: 'roofs' },
      entry: 'At half past the Glass Car went out of the building on my running order, to the quay station, with Malte Engman aboard. The green lamp was lit on Platform Nine.',
      direction: 'You sit down on the front bench. At half past Sylvia swings up onto the step and takes the handle round, past STOP, past HOTEL, all the way to QUAY.',
      line: 'The car goes out of the building for the first time in eleven years. Behind you Malte Engman has the briefcase on the seat beside him, not on his knees.',
      thought: ['Composure', 'Every roof in the city, going by underneath. You have only ever seen them from the door.'],
      choices: [{ text: 'Look down', leave: true }],
    },
  },
}

// 1440. The Spare Minute: Torsten Lilja, the Night Manager, in the minute he
// drew at 08:14 the morning after the Gala to catch a falling cup. Nothing
// said in this kitchen costs time, so no node here carries minutes.
const liljaBack = say('“One more thing.”', 'hub')
const kitchenOut = { text: 'Back out of the kitchen', leave: true }
// He has walked round the chair, read the settlement, or read the name in
// Tom Rask's ledger. Until then everything he can say begins with "sir".
const pastSir = (s) => s.knows.chair || s.knows.post || s.knows.drawn
const sirReports = [
  say('“Yes, sir. All correct.”', 'yessir', (s) => !s.visited('yessir')),
  say('“Sir, it is gone eleven at night.”', 'slides'),
  say('“Sir, the relief came. I kept her out.”', 'slides'),
  say('“What time do you make it, Mr Lilja?”', 'time', pastSir),
  kitchenOut,
]
const lilja = {
  id: 'lilja',
  room: 'minute',
  name: 'Torsten Lilja',
  role: 'Night Manager',
  title: 'One minute, drawn at 08:14',
  mark: [305, 212],
  at: [340, 320, 0],
  radius: 30,
  start: 'hello',
  nodes: {
    hello: {
      entry: 'There is a man in the kitchen on 1440, stopped halfway out of his chair. It is the Collector.',
      direction:
        'Morning light, in a kitchen, at night. Toast. A wall telephone part-way through a ring. A man in shirtsleeves is coming up out of his chair with one hand under a cup that has not arrived. Only his eyes move, and they go to your badge.',
      line: '“Vale. You’re late with the night report. All correct?”',
      thought: ['Duty', 'That is the voice. Heels together.'],
      choices: sirReports,
    },
    slides: {
      after: 'hello',
      direction: 'He waits for you to finish. He waits exactly as long as “All correct, sir” takes to say.',
      line: '“Good. Good. I’ll countersign upstairs directly. I am just going to get this.”',
      thought: ['Attention', 'The hand has not moved. The cup has not moved. The telephone is on the same ring.'],
      choices: [say('Try again.', 'again'), kitchenOut],
    },
    again: {
      after: 'hello',
      line: '“Was there something further, Vale?”',
      choices: sirReports,
    },
    yessir: {
      after: 'hello',
      morale: -1,
      lean: 'blotter',
      line: '“Good man. I’ll have the desk made permanent this morning. The badge sits better on you than it did on your father.”',
      thought: ['Instinct', 'You said thank you for that once.'],
      choices: [say('Try again.', 'again'), kitchenOut],
    },
    time: {
      direction: 'There is a clock over the stove. He cannot turn his head to it and has no need to.',
      line: '“‘Mr Lilja.’” He has noticed. “Fourteen minutes past eight. Why?”',
      choices: [
        say('“Look at me.”', 'look'),
        say('“Tom Rask has you down for one minute. Purpose: cup.”', 'slip', (s) => s.knows.drawn),
      ],
    },
    slip: {
      line: '“Rask would not have told you that.”',
      choices: [say('“He wound your watch in front of me. I read the name upside down.”', 'look')],
    },
    look: {
      direction: 'His eyes come up off the badge. It takes them some time to reach your face.',
      line: '“You look dreadful, Vale. You were twenty-nine at dinner.” Then, with more care: “That is not one night’s work.”',
      thought: ['Observation', 'He has the same shaving cut. It has not closed. You are forty.'],
      choices: [
        say('“Eleven years.”', 'long'),
        say('“Four thousand and seventeen nights.”', 'long', (s) => s.voice('Arithmetic') > 0),
      ],
    },
    long: {
      learns: { liljaAwake: true },
      direction: 'He checks it. You can watch him carry the one.',
      line: '“On a single minute.” He sounds nearly pleased. “Rask will have charged me for it.” The eyes go up, as far as they can. “Then who have you been reporting to?”',
      choices: [say('“You. Every night, at 23:39.”', 'upstairs'), say('“A chair.”', 'upstairs', (s) => s.knows.chair)],
    },
    upstairs: {
      line: '“My chair. I had it turned, so the owners should not see my face while I thought.” A pause, the length of one “Yes, sir.” “I recorded those notices for a single evening, Vale. I had a buyer to walk round.”',
      thought: ['Composure', 'Stand up straight. You are being pitied by a man who cannot move.'],
      choices: [say('“I have questions.”', 'hub')],
    },
    hub: {
      line: (s) => (s.visited('report') ? '“The cup, Vale. If you would.”' : '“Go on. I appear to have the time.”'),
      choices: [
        say('“You told me to keep the door shut.”', 'order', (s) => !s.visited('order')),
        say(
          '“I rang you at twenty to. I said there was a woman at the door.”',
          'phone',
          (s) => s.visited('order') && !s.visited('phone'),
        ),
        say('“That telephone.”', 'owners', (s) => !s.visited('owners')),
        say(
          '“Your buyer went under in two years.”',
          'under',
          (s) => s.knows.carbon && s.visited('order') && !s.visited('under'),
        ),
        {
          text: 'Put a hand under the cup.',
          to: 'caught',
          when: (s) => s.visited('report') && !s.facts.minute,
          check: {
            id: 'cup',
            stat: 'health',
            difficulty: 13,
            miss: 'broke',
            voice: 'Attention',
            mods: [
              [+1, 'Both your hands are empty', (s) => s.carrying().length === 0],
              [-1, 'Both your hands are full', (s) => s.carrying().length === 2],
              [+1, 'You have said “Yes, sir” to him tonight', (s) => s.visited('yessir')],
              [-1, 'You are humming', (s) => s.minds('high-c')],
            ],
          },
        },
        say('“Let it fall, Mr Lilja.”', 'fall', (s) => s.visited('report') && !s.facts.minute),
        say(
          'Fill in your own slip. Purpose: to stay.',
          'stay',
          (s) => s.has('blank-slip') && s.visited('long') && !s.facts.minute && !s.facts.night,
        ),
        { text: 'Leave him with it', leave: true },
      ],
    },
    order: {
      after: 'hub',
      line: '“Until midnight. And you did.” No more than that, at first. “I had a buyer in the ballroom with his pen out. If the building was seen to work, he signed. If not, the company was wound up by spring, and six hundred leases with it. Thirty-four wages against six hundred front doors. I did the sum. It comes out the same this morning.”',
      thought: ['Arithmetic', 'It does come out. You have checked it most nights since.'],
      choices: [say('“You broke the strike.”', 'minute'), liljaBack],
    },
    minute: {
      after: 'hub',
      line: '“A minute broke it. The cover lapsed at twenty to and the pledge was called, which is what a pledge is for. I only arranged that nobody should be at the door for that minute. You were to be upstairs, Vale. I wired you a bell for the purpose.”',
      thought: ['Instinct', 'You were slow on the stairs. That is the only reason you ever heard her.'],
      choices: [liljaBack],
    },
    phone: {
      after: 'hub',
      direction: 'The telephone on the wall is still on the same ring.',
      line: '“You said, ‘There’s a Lindholm at the side door, sir, with a card.’ I said there was nobody there.” He goes over the wording once. “I could hear her down the line. Two short and one long. It was a perfectly good knock.”',
      choices: [say('“And the report?”', 'report')],
    },
    report: {
      after: 'hub',
      learns: { lilja: true },
      entry: 'The Collector heard her knock down the telephone. He had the wording ready before dinner. I copied it out and signed it.',
      line: '“I wrote it out before dinner. One does not leave a thing like that to the night. ‘Relief failed to appear.’ You copied it fair and signed. You have a clear hand, Vale. I remarked on it.”',
      thought: ['Memory', 'There was a slip, in pencil, in his writing. You have always left out the slip.'],
      choices: [say('“Why me? Anyone could have signed it.”', 'signed'), say('“It was written before she knocked.”', 'before')],
    },
    before: {
      after: 'hub',
      line: '“It was written before the strike was called. I am a bookkeeper, Vale. I do not wait to see how a column comes out.”',
      choices: [say('“Why me?”', 'signed', (s) => !s.visited('signed')), liljaBack],
    },
    signed: {
      after: 'hub',
      learns: { whyAVale: true },
      entry: 'The badge went on me because my father would not contest my signature. The Collector had allowed for it.',
      line: '“Anybody’s signature would have shut the door. I needed one your father would not contest. A strike leader does not stand at his own brazier and call his son a liar.” The eyes are steady. “He looked at it a good while. I had allowed for longer.”',
      thought: ['Memory', 'So that is what the badge was for.'],
      choices: [liljaBack],
    },
    owners: {
      after: 'hub',
      line: '“The owners. I knew when it rang. One does.” The eyes go to it and come back. “That is why I went for the cup.”',
      choices: [
        say('“They sold the tower and abolished your post.”', 'abolished', (s) => s.knows.post),
        say('“Then answer it.”', 'answer'),
        liljaBack,
      ],
    },
    answer: {
      after: 'hub',
      line: '“I drew a minute expressly so as not to.”',
      choices: [liljaBack],
    },
    abolished: {
      after: 'hub',
      line: '“Yes. That would be it.” He takes it as he would a figure he had already pencilled in. “And the duties?”',
      choices: [say('“Passed to the Night Porter.”', 'yours')],
    },
    yours: {
      after: 'hub',
      line: '“Then every order in that book has been yours since a quarter past eight, and you have gone on carrying them out.” This seems to interest him more than his own position. “How have you found it?”',
      choices: [say('“I didn’t know.”', 'didnt'), say('“Quiet.”', 'didnt')],
    },
    didnt: {
      after: 'hub',
      line: '“No. Well. I was not there to tell you.”',
      choices: [liljaBack],
    },
    under: {
      after: 'hub',
      direction: 'That one goes in. You see it go.',
      line: '“Two years.” Then: “How many flats are let?”',
      choices: [say('“Forty-one.”', 'fortyone')],
    },
    fortyone: {
      after: 'hub',
      learns: { liljaSum: true },
      direction: 'He does the sum again. It takes him no time at all. He is a very good bookkeeper.',
      line: '“That is not what I was quoted.”',
      thought: ['Arithmetic', 'Thirty-four wages, five hundred and fifty-nine leases, two years. It no longer comes out.'],
      choices: [liljaBack],
    },
    caught: {
      after: 'done',
      result: 'cup',
      facts: { minute: 'caught' },
      lean: 'blotter',
      entry: 'I caught the Collector’s cup. His minute is finished, and the Bureau can close its books for Gala night.',
      direction: 'It arrives in your palm, warm, with the tea still in it. The telephone finishes its ring and does not start another.',
      line: '“Thank you, Vale.” He straightens, and eleven years reach his back all at once. “Oh. That is unpleasant.”',
      choices: [say('Put the cup on the table.', 'done')],
    },
    broke: {
      after: 'done',
      result: 'cup',
      facts: { minute: 'broken' },
      entry: 'The Collector’s cup went through my fingers. His minute is finished all the same.',
      direction: 'It goes through your fingers and makes four pieces and a handle on the tiles. The telephone finishes its ring.',
      line: '“Well.” He looks at it for some time. “That is what I drew the minute against. And it is a cup.”',
      choices: [say('“Mind your feet.”', 'done')],
    },
    fall: {
      after: 'hub',
      line: '“I can’t. It’s on the slip. Purpose: cup.”',
      choices: [
        say('“It’s your slip. Finish it.”', 'let'),
        say('“I am the night manager. I’m striking the slip.”', 'let', (s) => s.knows.post),
        liljaBack,
      ],
    },
    let: {
      after: 'done',
      facts: { minute: 'let' },
      lean: 'pencil',
      entry: 'The Collector took his hand away and let the cup fall. His minute is finished.',
      direction:
        'He takes his hand away. It is the first thing he has done on purpose since breakfast. Four pieces and a handle. The telephone finishes its ring.',
      line: '“There.” He stands up the rest of the way. It takes eleven years. “Oh. That is unpleasant.”',
      choices: [say('“Mind your feet.”', 'done')],
    },
    stay: {
      take: 'blank-slip',
      facts: { night: 'long-minute' },
      entry: 'I filled in my own slip in the Collector’s kitchen. Purpose: to stay.',
      direction: 'You write it on the counter, among the tea rings. The pencil makes no sound. Nor does anything else.',
      line: '“Sit down, Vale. There is toast.”',
      choices: [{ text: 'Sit down.', leave: true }],
    },
    done: {
      after: 'gone',
      direction: (s) =>
        s.has('claim-slip')
          ? 'He feels for his jacket on the back of the chair. It has been at the menders on 318 for eleven years. The slip that was in its pocket is in yours.'
          : 'He feels for his jacket on the back of the chair. It has been at the menders on 318 for eleven years, with the slip in its pocket.',
      line: '“I live on four. Next door to your people. Has anybody been taking in my papers?”',
      thought: ['Arithmetic', 'Four thousand and seventeen. He will want them in order.'],
      choices: [
        { text: '“They’re inside your door. All of them.”', leave: true, when: (s) => s.facts.deliveries !== 'struck' },
        { text: '“Until tonight. I stopped them.”', leave: true, when: (s) => s.facts.deliveries === 'struck' },
        {
          text: '“The relief has the keys. Ask for Miss Lindholm.”',
          to: 'sent',
          when: (s) => s.facts.nightKeys === 'signe',
        },
      ],
    },
    sent: {
      after: 'gone',
      flags: { liljaSent: true },
      line: '“Lindholm.” He tries the name, as if it were a figure. “Very well.”',
      choices: [{ text: 'Go', leave: true }],
    },
    gone: {
      speaker: 'The kitchen',
      direction: (s) =>
        s.facts.minute === 'caught'
          ? 'The kitchen is empty. The cup is on the table, washed and upside down on its saucer. The telephone does not ring.'
          : 'The kitchen is empty. Somebody has swept four pieces and a handle into a neat pile by the stove. The telephone does not ring.',
      line: 'The breakfast cupboard is ajar. He has gone down through it to read his papers.',
      thought: ['Composure', 'The toast is cold. It was always going to be.'],
      choices: [say('Sit down at his table.', 'sat', (s) => !s.visited('sat')), kitchenOut],
    },
    sat: {
      after: 'gone',
      speaker: 'The kitchen',
      direction: 'You sit in his chair for a while. It is an ordinary kitchen chair, and it faces the window.',
      line: 'Through the rain on the glass, a long way down, the lights of the quay.',
      choices: [kitchenOut],
    },
  },
}

// The rest of 1440, to look at.
const tray = {
  id: 'tray',
  room: 'claims',
  title: 'The velvet tray',
  mark: [327, 166],
  at: [330, 240, 0],
  radius: 18,
  voice: 'Arithmetic',
  when: (s) => s.facts.pledge !== 'returned',
  intro:
    'A tray of red velvet in the last window but three, under the grille. Pocket watches laid out in rows, every one of them stopped at twenty to twelve.',
  action: 'Count them.',
  result:
    'Thirty-four. A Bureau tag on each, tied through the bow: PLEDGED, a name, and the same date. You know eight of the names. The last is VALE, A.',
  entry: 'In the Claims Hall on 1440 are thirty-four pocket watches, all stopped at twenty to twelve. Each is tagged PLEDGED. One is my father’s.',
  learns: { tray: true },
}
// The yellow door in the orchard. Frida lays two breakfasts, and one of them
// has been waiting for Bengt for eleven years. Appetite has form here.
const breakfast = {
  id: 'toast',
  room: 'beekeeper',
  name: 'The table',
  role: 'The Beekeeper’s Flat',
  title: 'Toast, with a pear in it',
  mark: [648, 285],
  at: [590, 350, 0],
  radius: 26,
  // From the time he sits down it is somebody's breakfast.
  when: (s) => !s.facts.bengt,
  start: 'table',
  nodes: {
    table: {
      learns: { toast: true },
      direction: (s) =>
        s.visited('ate')
          ? 'Two plates now, and both of them down to the crusts.'
          : s.visited('look')
            ? null
            : 'A table by the lamp, laid for two. One breakfast has been eaten. The other is a slab of toast as thick as a hymn book, dark with honey, and in the middle of it somebody has cut a pear.',
      line: (s) =>
        s.visited('ate')
          ? 'There is a small white pear-shaped gap in the morning.'
          : s.visited('look')
            ? 'It is still warm. From here you can see the yellow door, open on the orchard. Anybody going by with a barrow would see the table.'
            : 'It is still warm. On this floor they get up when the building goes to bed, so this is the morning. The chair in front of it has been pulled out.',
      thought: (s) =>
        s.visited('ate')
          ? ['Duty', 'It was not addressed to you. Neither was the other one, on the saucer.']
          : ['Appetite', 'It is warm. There is nobody here. It has a pear on it, and you eat the pear. It is practically addressed to you.'],
      choices: [
        say('Look at it properly.', 'look', (s) => !s.visited('look') && !s.visited('ate')),
        say('Eat it.', 'ate', (s) => !s.visited('ate')),
        { text: 'Leave it where it is', leave: true },
      ],
    },
    look: {
      after: 'table',
      minutes: 1,
      entry: 'In the flat behind the yellow door on B7 there are two breakfasts, and one has a pear cut in it. Nobody has sat in the chair.',
      direction: 'The pear is cut out of the crumb of a second slice, and set in. It has a stalk, and the stalk leans.',
      line: 'The chair has been pulled out every morning for a long time. There are four small dents in the floorboards where it goes, and over the back of it a clean cloth, folded in four, for somebody to wipe their hands on.',
      thought: (s) =>
        s.knows.breakfast
          ? ['Memory', 'That is two tables in this building laid every morning for somebody who does not come. The other one is for head office. This one has a pear on it.']
          : ['Observation', 'It is not any pear. It is a Conference. Whoever cut this knows exactly whose pears they are looking at.'],
      choices: [say('Straighten up.', 'table')],
    },
    ate: {
      after: 'table',
      morale: 1,
      minutes: 1,
      entry: 'I ate the breakfast with the pear in it, behind the yellow door on B7. It was not for me.',
      direction: 'You eat it standing up, with one hand under it for the crumbs. It is the best thing you have eaten in eleven years, and you have eaten a good pear every night.',
      line: 'You leave the stalk. You do not know why you leave the stalk.',
      thought: ['Memory', 'That is what you do with the other one, too. You leave the stalk on the saucer, and you go back down.'],
      choices: [{ text: 'Wipe your hands', leave: true }],
    },
  },
}
const beesuit = {
  id: 'beesuit',
  room: 'beekeeper',
  title: 'The veil on the hook',
  mark: [373, 132],
  at: [395, 300, 0],
  radius: 26,
  voice: 'Composure',
  when: (s) => !s.has('veil'),
  intro: 'A white suit on a hook, with the arms hanging, and over it a straw hat with a black net sewn round the brim. From across the room it is somebody waiting to be asked something.',
  action: 'Borrow the hat.',
  result: 'You try it on at the window. It smells of smoke and honey. From inside it the room is a shade darker and a good deal further off, and nobody in it could tell you what your face was doing. You could get used to this. You take it off again, and carry it by the brim.',
  entry: 'I have borrowed a beekeeper’s veil from the flat behind the yellow door. Forty thousand bees live on the ladder between there and the roof, and will want to see me in it.',
  give: 'veil',
}
// The Barrel Vault: the first in the row, and the last.
const booth = {
  id: 'booth',
  room: 'barrels',
  title: 'The tasting booth',
  mark: [226, 280],
  at: [290, 352, 0],
  radius: 28,
  voice: 'Appetite',
  intro: (s) =>
    s.facts.barrel === 'poured'
      ? 'The first barrel in the row, with its front taken out, and a bench and candles inside. There are two glasses on the table, and nobody on the bench.'
      : 'The first barrel in the row, with its front taken out, and a bench and candles inside. On the table there is a full glass, and nobody on the bench to drink it.',
  action: 'Smell the glass.',
  result:
    'Perry. There is still a bead in it, so it was poured tonight. Under the foot of the glass a white ring has worn through the varnish, where it always stands. The bench is another matter. The velvet lies all one way, as it was brushed. Nobody has ever sat on it.',
  entry: 'Somebody pours a fresh glass of perry every night in the tasting booth of the Barrel Vault, and nobody has ever sat down to it.',
  learns: { booth: true },
}
const laiddown = {
  id: 'laiddown',
  room: 'barrels',
  title: 'The last barrel in the row',
  mark: [600, 112],
  at: [580, 214, 0],
  radius: 24,
  voice: 'Observation',
  intro: (s) =>
    s.facts.barrel
      ? 'There is a spigot in the face of it, and Olaf Brandt’s lamp on a firkin in front. The notice is still up.'
      : 'There is a notice pasted to the face of it. In front, on a firkin, three glasses stand upside down, where somebody could get at them in a hurry.',
  action: 'Read the notice.',
  result:
    'It is the back of a bill for the Winter Gala. NOT TO BE BROACHED TILL THE DISPUTE ENDS, in cellarman’s chalk, and that night’s date. Under it people have signed, and not with names. A pear. A bee. A round hole, punched clean through. A rubber stamp, dead straight. Three beats on a stave. A laundry mark. A bowling pin. A chalk ring the size of a knuckle. That is eight. Somebody has ruled a ninth line, and left it empty.',
  entry: 'Eight people signed the notice on the strike barrel, each with a mark: a pear, a bee, a punched hole, a stamp, three beats, a laundry mark, a bowling pin and a knock. There is a ninth line with nothing on it.',
  learns: { laidDown: true },
}
const springs = {
  id: 'springs',
  room: 'watch',
  title: 'The cup of springs',
  mark: [320, 214],
  at: [350, 300, 0],
  radius: 14,
  voice: 'Attention',
  intro: 'A blue and white teacup on the bench, full to the brim with hairsprings, the finest wire there is.',
  action: 'Look closer.',
  result:
    'Blue willow, with a chip out of the rim. One of a breakfast set. Its twin is in the air in a kitchen down the corridor, and has been for eleven years. This one came up to the Bureau to be useful.',
  entry: 'Tom Rask keeps his hairsprings in a blue willow teacup. It is the twin of the Collector’s.',
  learns: { springs: true },
}
const arbor = {
  id: 'arbor',
  room: 'twelve',
  title: 'The wire on the minute arbor',
  mark: [505, 214],
  at: [480, 280, 0],
  radius: 22,
  voice: 'Observation',
  intro:
    'Behind the big dial the minute hand’s arbor turns once an hour, as thick as your wrist. Somebody has fixed a brass clip to it, and from the clip a wire runs off along the gallery.',
  action: 'Follow the wire.',
  result:
    'Along the gallery, through a grommet, and away towards the Claims Hall. Once an hour, at twenty to, the clip comes round and pulls it, and down the corridor a counter bell goes once. Most hours there is nobody at the counter to hear it.',
  entry: 'The big clock behind twelve has a wire on it that runs to the Bureau’s Claims Hall. At twenty to twelve it rings a counter bell.',
  learns: { wire: true },
}
const rings = {
  id: 'rings',
  room: 'minute',
  title: 'Tea rings on the counter',
  mark: [466, 218],
  at: [450, 340, 0],
  radius: 16,
  voice: 'Observation',
  intro: 'Rings on the counter from a cup set down wet, over and over, in the same three places.',
  action: 'Look at them.',
  result:
    'Three overlapping rings: three cups of tea the morning after the Gala, at eight, five past and ten past, standing up to telephone and sitting down again. The fourth was never put down.',
  entry: 'Three tea rings on the Collector’s counter. He drank three cups waiting for a telephone call, and dropped the fourth.',
  learns: { rings: true },
}

export const things = [
  {
    id: 'pigeonholes',
    room: 'lobby',
    title: 'The pigeonholes',
    mark: [588, 470],
    at: [585, 640, 0],
    radius: 36,
    voice: 'Observation',
    intro:
      'Six hundred brass labels behind the desk. Nearly all are empty. One is crammed so full the post has started to come out sideways: COLLECTOR. The one above it says NIGHT MANAGER and holds a single card.',
    action: 'Reach in behind the Collector’s post.',
    result:
      'Eleven years of envelopes, every one addressed to a title. Behind them, flat against the wood, a door key on a paper tag. 4 · COLLECTOR. He left it where a porter would find it. No porter looked.',
    entry: 'The Collector’s door key was behind his post the whole time. His flat is on my floor.',
    give: 'collector-key',
  },
  {
    id: 'saucer',
    room: 'lobby',
    title: 'Last night’s saucer',
    mark: [458, 556],
    at: [475, 612, 0],
    radius: 17,
    voice: 'Appetite',
    intro:
      'On the corner of the desk, a white saucer with a ring of dried juice. One comes up in the lift every night at half past eleven with a pear on it. None has ever gone back.',
    action: 'Pick it up and turn it over.',
    result:
      'A strip of sticking plaster on the underside, brown with age, and three words in pencil. FOR THE DOOR. You have eaten off this saucer four thousand times and never turned it over.',
    entry: 'The saucer says FOR THE DOOR. It comes from the orchard on B7 and has never gone back down.',
    give: 'saucer',
    learns: { forTheDoor: true },
  },
  {
    id: 'blotter',
    room: 'lobby',
    title: 'The desk blotter',
    mark: [494, 534],
    at: [490, 618, 0],
    radius: 18,
    voice: 'Attention',
    intro:
      'Green blotting paper, changed on the first of the month by somebody, never by you. Under it is last month’s, and under that the one before.',
    action: 'Lift them, down to the bottom sheet.',
    result:
      'The bottom sheet is eleven years old. Tilt it to the lamp and a word stands up out of the paper, where a pen pressed hard on something laid over it. LINDHOLM. In your handwriting.',
    entry: 'Proof. Her name is pressed into the blotter in my own hand. I wrote it down that night before I wrote that she never came.',
    learns: { blotter: true },
  },
  {
    id: 'revolving',
    room: 'lobby',
    title: 'The revolving door',
    mark: [100, 535],
    at: [150, 590, 0],
    radius: 44,
    voice: 'Arithmetic',
    intro:
      'Brass and bevelled glass, one quarter-turn from the street. Sara Lund from the Cocoa Bar goes home through it every night at half past eleven.',
    action: 'Push.',
    result:
      'It turns. You walk. The lobby comes round again: the same lobby, from the same side. It is, as far as you can count, a revolving door.',
    entry: 'The revolving door works for everyone else.',
  },
  seat,
  hut,
  sidedoor,
  {
    id: 'wall',
    room: 'security',
    title: 'The wall of red string',
    mark: [510, 262],
    at: [476, 548, 0],
    radius: 62,
    voice: 'Observation',
    intro:
      'Photographs, pinned and strung. You have slept on the cot under this wall since you moved out of 4B, and have always taken it for the rota.',
    action: 'Follow one string to its end.',
    result:
      'Every photograph is of the same man, taken from behind. Walking down a hall of marble. Standing. Eating a pear. There are a great many of him. Nobody knows the back of his own head, but you know that coat.',
    entry: 'Dag Nordin’s wall is about me. Four thousand nights of a man reporting to a chair, photographed from behind.',
    learns: { wall: true },
  },
  chair,
  letters,
  {
    id: 'footprints',
    room: 'executive',
    title: 'The worn place in the marble',
    mark: [630, 172],
    at: [628, 174, 0],
    radius: 36,
    voice: 'Composure',
    when: (s) => !atBell(s),
    intro: 'Two shallow prints in the stone, a pace short of the penthouse doors. Eleven years of one pair of shoes.',
    action: 'Stand in them.',
    result:
      'They are a nine. You are a nine. From here you can see the length of the owners’ table and the back of one chair.',
    entry: 'The footprints on twelve are mine. They stop a pace short of the doors.',
    check: {
      stat: 'morale',
      difficulty: 11,
      question: 'Stand there and say nothing.',
      pass: 'You say nothing. It is the first time. Nothing happens, and goes on happening.',
      miss: '“All correct.” It is out before you can stop it, to nobody, at the wrong hour.',
    },
  },
  report,
  bellbox,
  gauge,
  reels,
  cues,
  panorama,
  hirephone,
  tank,
  grand,
  handle,
  lilja,
  tray,
  breakfast,
  beesuit,
  booth,
  laiddown,
  springs,
  arbor,
  rings,
  {
    id: 'blackboard',
    room: 'chapel',
    title: 'The committee blackboard',
    mark: [540, 572],
    at: [505, 520, 0],
    radius: 40,
    voice: 'Memory',
    intro:
      'The side room was the strike’s soup kitchen. On its blackboard, under eleven years of nobody wiping it, are the committee’s last minutes in chalk.',
    action: 'Read the last lines.',
    result:
      '<i>Door: E. Vale. “He’ll open.” Carried.</i> And under it: <i>Photograph of doorman for relief’s card. A.V. to supply.</i> So that is why your picture is stapled to her card, and whose wallet it came out of.',
    entry: 'The committee minuted it. “He’ll open.” Somebody said that about me, and thirty-four people carried it.',
    learns: { heOpen: true },
    check: {
      stat: 'morale',
      difficulty: 11,
      question: 'Look at the hand the initials are written in.',
      pass: 'You know that capital V. It is on every birthday card you ever had.',
      miss: 'A.V. Assistant Verger, presumably. You are content with that.',
    },
  },
  newspapers,
  {
    id: 'hook',
    room: 'cloakroom',
    title: 'Hook 26',
    mark: [298, 190],
    at: [320, 350, 0],
    radius: 30,
    voice: 'Memory',
    intro:
      'A brass hook behind the counter, with the number on a little enamel plate: 26. On it, a long scarlet scarf, a child’s, knitted, brushed so often that the nap has come up like velvet.',
    needs: (s) =>
      s.has('token') || s.has('house-token')
        ? null
        : 'The cloakroom releases against the token, and the other half of 26 has never been handed in.',
    action: 'Hand in token 26.',
    result:
      'The token goes on the hook beside its other half, and the scarf comes down into your hands, light, and warm from the lamp. At one end, in red cross-stitch on a white tape: LIV L. Somebody’s mother sewed that, so that it would come home.',
    entry: 'Hook 26 in the Imperial Moth cloakroom: a child’s scarlet scarf, checked in at a quarter to twelve on Gala night and never collected. The name tape says LIV L.',
    learns: { scarf: true },
    give: 'scarf',
  },
  {
    id: 'mending',
    room: 'cloakroom',
    title: 'The mending counter',
    mark: [222, 245],
    at: [270, 380, 0],
    radius: 30,
    voice: 'Observation',
    intro:
      'A dinner jacket on a hanger over the mending counter, black, moth-eaten across the shoulders, with a needle and a length of black thread still in the lapel. Somebody started darning it and stopped.',
    action: 'Go through the pockets.',
    result:
      'In the inside breast pocket, a slip of pale green card from the Bureau of Borrowed Time: ONE (1) MINUTE. PURPOSE: CUP. Drawn at 23:40, signed T. LILJA, and nothing in the box marked RETURNED. The name tape in the collar says the same: T. LILJA.',
    entry: 'Lilja’s dinner jacket hangs over the mending counter in the Imperial Moth cloakroom. In the pocket, a Bureau slip: one minute, purpose: cup, drawn at 23:40 on Gala night and never returned.',
    learns: { cupSlip: true },
    give: 'claim-slip',
  },
  {
    id: 'chandelier',
    room: 'ballroom',
    title: 'The lowered chandelier',
    mark: [410, 165],
    at: [460, 320, 0],
    radius: 30,
    voice: 'Attention',
    intro:
      'The chandelier has been let down on its chain to the height of the stepladder beside it, and left there. Half its bulbs are dead. On the floor under it is a cardboard box of new ones, packed in straw.',
    action: 'Take the box of bulbs.',
    result:
      'Pearl bulbs, bayonet cap, from the company stores, forty to the box. The docket says FOR THE GALA. FITTED BY 23:45. Nine are gone. Whoever was fitting them went out on strike that morning with the rest, nine in and thirty-one to go, and nobody has been up the ladder since.',
    entry: 'A box of bulbs from under the lowered chandelier in the Lamp Ballroom: thirty-one, for the Gala, never fitted. The lamp over the side door has been dark as long.',
    learns: { bulbs: true },
    give: 'bulbs',
  },
  {
    id: 'mirror',
    room: 'suite',
    title: 'The tall mirror',
    mark: [722, 262],
    at: [645, 395, 0],
    radius: 30,
    voice: 'Observation',
    intro:
      'A tall mirror in a gilt frame, in the corner by the writing desk. The silvering has worn through at shoulder height, in a patch the size of a hand. There is light behind it.',
    action: 'Put your eye to the worn place.',
    result:
      'Behind the glass is a lift car, panelled in the same ivory as the room, with one button in it: 12. The car is lit. On its floor is eleven years of dust, even and grey, with no footprint in it. Nobody has come down. And somebody has stood where you are standing, night after night, with a shoulder to the glass, listening for it.',
    entry: 'Behind the mirror in the Ivory Suite is the owners’ private lift. Eleven years of dust on its floor, and no footprint: nobody has come down from twelve. Somebody on this side has worn the silvering through, waiting for them to.',
    learns: { mirror: true },
  },
  {
    id: 'breakfast',
    room: 'suite',
    title: 'Breakfast for two',
    mark: [442, 245],
    at: [440, 320, 0],
    radius: 28,
    voice: 'Appetite',
    intro:
      'A room-service trolley under the window, with two silver covers on it and two of everything else: two cups, two napkins in rings, two little pots of jam with the lids still on.',
    action: 'Lift the covers.',
    result:
      'Under one, a breakfast eaten slowly round the edges: an egg, toast, a curl of butter. Under the other, the same breakfast, untouched, with a card propped against the cup: FOR HEAD OFFICE. It was laid fresh this morning. It is laid fresh every morning.',
    entry: 'The one guest in the Ivory Suite has breakfast laid for two every morning, in case head office joins him. The second is never touched.',
    learns: { breakfast: true },
  },
  {
    id: 'greenlamp',
    room: 'platform',
    title: 'The green lamp',
    mark: [468, 135],
    at: [460, 265, 0],
    radius: 30,
    voice: 'Observation',
    intro:
      'A lamp post at the edge of the platform with a railway lamp on it, the green glass cracked across. There is no bulb in the socket.',
    needs: (s) => (s.carrying('bulbs') ? null : 'An empty bayonet socket. The company stopped paying for bulbs.'),
    action: 'Fit a bulb from the box.',
    result:
      'Bayonet cap. Push, and turn. It takes, and the green comes on through the crack in the glass and lies along the wet platform as far as the car. Down the line, at the quay station, somebody will see it.',
    entry: 'I fitted a Gala bulb in the green lamp on Platform Nine. A guard shows green to hold a ferry nine minutes for somebody who is on the way.',
    learns: { greenLamp: true },
  },
  {
    id: 'lightbox',
    room: 'clocking',
    title: 'The light box',
    mark: [545, 112],
    at: [520, 240, 0],
    radius: 30,
    voice: 'Attention',
    intro:
      'A light box set into the wall, lit from behind: seven transparencies of the same bay at first light, from black to full morning, in a row.',
    action: 'Look at the fifth.',
    result:
      'Grey going over to pink, and the water just showing. Somebody has held this one up so often that a thumbprint has worn into the corner of the emulsion, and the colour has come off under it: you can see the light box through the thumb. In the margin, in grease pencil: <i>F.B. · FERRY STEPS · 05:52.</i>',
    entry: 'The Dawn Works matched its sunrise to seven transparencies Frank Broman took from the ferry steps. The fifth, the one just before, has been held up so often that a thumb has worn the colour off it.',
    learns: { lightbox: true },
  },
  {
    id: 'lighthouse',
    room: 'horizon',
    title: 'The model lighthouse',
    mark: [358, 128],
    at: [330, 280, 0],
    radius: 30,
    voice: 'Memory',
    intro:
      'A model lighthouse on a model rock at the back of the tank, taller than a man, with a real lamp in the lantern. The lamp has been out since the sky stopped. There is a switch on the rail, and a brass plate: THE ISLAND LIGHT, AFTER A PHOTOGRAPH.',
    action: 'Light the lamp.',
    result: (s) =>
      'The lamp warms, and turns. A beam goes round the tank, across the painted water and the cloth sky and your face, and round again, once every twelve seconds.' +
      (s.knows.arvidAlive
        ? ' Somewhere across the real water the real one is going round at the same rate, and a man who would not give his name for the slate lit it at dusk.'
        : ''),
    entry: 'There is a model of the island light in the Horizon Tank. I lit it. It goes round once every twelve seconds.',
    learns: { lamp: true },
  },
  {
    id: 'punchclock',
    room: 'clocking',
    title: 'The punch clock',
    mark: [238, 232],
    at: [260, 320, 0],
    radius: 30,
    voice: 'Arithmetic',
    intro:
      'A punch clock on the wall by the lift, and a rack of time cards beside it, one slot to a name. Every card in the rack is punched IN at six o’clock on the evening of the Winter Gala.',
    action: 'Read the rack.',
    result:
      'IN 18:00, every one, and nothing in the OUT column for four thousand and seventeen nights. LIND, K. Colour. VOSS, A. Talent, with a second line in pencil: <i>Lobby, brochure, 23:20 —</i>, and nothing after the dash. BROMAN, F. Stills. One slot is empty: HOLM, V. Continuity.',
    entry: 'Every card on the Dawn Works rack is punched in for Gala night and none out. Asta Voss’s card puts her in the lobby for the brochure from 23:20, and says nothing after.',
    learns: { clock: true },
  },
  {
    id: 'trunk',
    room: 'luggage',
    title: 'A broken trunk',
    mark: [512, 326],
    at: [515, 390, 0],
    radius: 40,
    voice: 'Memory',
    intro:
      'A steamer trunk with the lid sprung, lined in white. A luggage label hangs from the handle, torn clean through the loop. Left Luggage hands over against the other half.',
    needs: (s) =>
      s.has('luggage-tag')
        ? null
        : 'You have nothing to match against the tear. Left Luggage hands over against a tag, and has done since before you were born.',
    action: 'Match the half you found under Ida’s bed.',
    result:
      'The tear fits. A. VALE, TO BE CALLED FOR. Inside, folded in tissue: a white dinner jacket, cut for the Winter Gala and never worn. A watch engraved for thirty years’ service, never presented and never wound. In the breast pocket, a strip of three photographs of you, with the fourth cut off.',
    entry: 'My father’s trunk was in Left Luggage. The jacket he was to wear at the Gala. The watch they never gave him. He cut one photograph of me off a strip and gave it to somebody.',
    give: ['dinner-jacket', 'service-watch', 'photographs'],
    learns: { trunk: true },
  },
  {
    id: 'pairs',
    room: 'blade',
    title: 'Two pairs on the rack',
    mark: [565, 120],
    at: [580, 315, 0],
    radius: 26,
    voice: 'Memory',
    intro:
      'On the rack over the grinder, among the loose runners, two pairs of boots hang by their laces: a man’s and a woman’s, both new, both sharpened to a shine, with one ticket stub tied between them.',
    action: 'Read the stub.',
    result: 'BLACK SWAN · BLADE SHOP · PAID · TO BE CALLED FOR. Under it, in your father’s hand, two initials: E. and I.',
    entry: 'On the rack in the blade shop on fifty-four, a nine and a six, new, paid for and never called for. My father’s hand on the stub: E. and I.',
    learns: { pairs: true },
  },
  {
    id: 'figure',
    room: 'rink',
    title: 'The figure in the ice',
    mark: [435, 288],
    at: [450, 300, 0],
    radius: 26,
    voice: 'Attention',
    intro: (s) =>
      s.facts.figure
        ? 'In the middle of the rink, under eleven years of resurfacing, a child’s figure is scored into the ice: a three-turn, a loop, a bracket. It used to stop halfway into a turn. Now a single line goes on from there, one long edge, out under the loft and most of the way home. Where the old line ends and the new one starts, something red is frozen in.'
        : 'In the middle of the rink, under eleven years of resurfacing, a child’s figure is scored into the ice: a three-turn, a loop, a bracket. It stops halfway into a turn. Where it stops, something red is frozen in.',
    action: 'Crouch over the end of it.',
    result:
      'A curl of red wool, an inch down, where a toe pick bit and held. Somebody small was pulled up short here, in the middle of a turn, hard enough to leave a piece of her mitten in the ice.',
    entry: 'A child’s figure is scored into the ice of the Black Swan. Where it stops, halfway into a turn, a curl of red wool is frozen in.',
    learns: { figure: true },
  },
  {
    id: 'hirebook',
    room: 'skates',
    title: 'The hire register',
    mark: [427, 263],
    at: [430, 345, 0],
    radius: 24,
    voice: 'Attention',
    intro: 'A tall ledger on a brass stand at the end of the counter, open at a page eleven years old. Every line on it is closed in ink but one.',
    needs: (s) => (s.met('petra', 'who') ? null : 'Petra keeps a hand near it. It is the counter’s book, not yours.'),
    action: 'Read the open line.',
    result:
      'The rest of the page is the clerk’s copperplate: name, flat, ticket, size, skates, out, in. The last line is in red crayon, in capitals that slope uphill: LIV L. · VISITING · NO TICKET · 33 · No. 26 · 23:50 · and nothing under IN. In the margin, in pencil, Petra has written “still out” and the date. She has dated it a great many times.',
    entry:
      'The Black Swan’s hire register for Gala night: LIV L., visiting, no ticket, size 33, skates no. 26 out at 23:50 and never signed in. A ten-year-old wrote it in crayon.',
    learns: { register: true },
  },
  {
    id: 'mittens',
    room: 'organ',
    title: 'Two red mittens',
    mark: [335, 315],
    at: [360, 440, 0],
    radius: 22,
    voice: 'Observation',
    // Once she has lifted them there is only a key to look at.
    when: (s) => !s.facts.loft,
    intro:
      'Two red mittens on the lowest keyboard, a child’s size. One lies on the keys. The other is folded over the lowest C and weighted with a hymn book, so that the note goes on.',
    action: 'Look at the thumbs.',
    result:
      'One thumb has been darned in orange wool, badly, by somebody small. The other is worn through and was never mended. They have lain here long enough to fade on top and stay red underneath.',
    entry: 'On the organ on fifty-four, two red mittens of a child’s size, one of them holding down the low C. One thumb is darned in orange wool.',
    learns: { mittens: true },
  },
  // Signe has paid for six hundred copies (6.7). This is who they are for.
  {
    id: 'directory',
    room: 'landing',
    title: 'The tenants’ directory',
    mark: [522, 212],
    at: [500, 352, 0],
    radius: 40,
    voice: 'Arithmetic',
    intro:
      'A framed list as tall as you are, under its own brass lamp. TENANTS, and six hundred lines in a typist’s capitals: a flat, a name. Somebody has been down it with a ruler, over a good many years, in a good many pencils.',
    action: 'Count the names that are left.',
    result:
      'Forty-one. The rest have a line through them, ruled, one at a time. The first few hundred are close together and all in the same red. After that there is a gap between them, and the pencil has changed. About a third of the way down is 4B, VALE. There is no line through it. Somebody has laid the ruler there, and thought about it, and left a dent.',
    entry: 'The tenants’ directory on eight has six hundred names on it, and five hundred and fifty-nine of them are ruled through. 4B is not. Somebody thought about it.',
    learns: { fortyOne: true },
  },
  {
    id: 'pegs',
    room: 'daycare',
    title: 'The coat pegs',
    mark: [130, 418],
    at: [180, 500, 0],
    radius: 26,
    voice: 'Observation',
    intro:
      'Coat pegs over the door, at the height of a child’s shoulder, each with a name card in a tin frame: NINA, GUSTAV, PETRA, and on along the wall. At the end, a paper label in crayon on a loop of string: LIV (VISITING). Nothing on that peg but a loop of orange wool.',
    action: 'Read the label.',
    result:
      'The crayon is red and pressed hard. The L and the I are by somebody older; the V is by somebody who had just learned it. On the back, in pencil, one word: GALA. Something hung here by the wool, and somebody untied it and took it in. Eleven years, and nobody has taken the label down.',
    entry: 'In the shut daycare on eight there is a coat peg labelled in crayon, LIV (VISITING), with GALA on the back and a loop of orange wool where something hung. Nina and Gustav have pegs on the same wall.',
    learns: { pegs: true },
  },
  {
    id: 'tablenine',
    room: 'restaurant',
    title: 'Table nine',
    mark: [285, 165],
    at: [270, 240, 0],
    radius: 26,
    voice: 'Memory',
    intro:
      'A table for two by the window, and a card on it: RESERVED · VALE · 2 · 22:00. One cup has been drunk to the bottom. The other is full, and cold.',
    action: 'Turn the card over.',
    result:
      'On the back, in a waiter’s pencil, one line a year: the date, <i>Vale 2</i>, and a tick. Ten ticks. Tonight’s line has none. There is lipstick on the rim of the empty cup, the colour she has worn since she was fifteen.',
    entry: 'Ida kept table nine in the Panorama tonight, for two, at ten, as she has every year since the Gala. Ten ticks on the back of the card. Tonight’s has none.',
    learns: { tablenine: true },
  },
  {
    id: 'eastdoor',
    room: 'residential',
    title: 'The door of 8C',
    mark: [352, 196],
    at: [365, 290, 0],
    radius: 24,
    voice: 'Attention',
    intro: (s) =>
      s.facts.occupancy && s.facts.occupancy !== 'kept'
        ? 'A door like the others, with 8C on it in brass, on the ring. Behind it, nothing. It has stopped walking.'
        : 'A door like the others, with 8C on it in brass, on the ring. Behind it somebody takes a step. Nine seconds. Another step. Nine seconds.',
    needs: (s) => (ring(s) ? null : 'The door is on the ring, and Signe has the ring.'),
    action: 'Open it with the ring.',
    result: (s) =>
      'A bare room with the paper coming off in sheets. No bed, no curtain, no tenant. In the middle of the floor a loudspeaker lies face up, wired through a hole in the ceiling, and ' +
      (s.facts.occupancy && s.facts.occupancy !== 'kept'
        ? 'until tonight it took a step every nine seconds.'
        : 'every nine seconds it takes a step.'),
    entry: 'Behind the door of 8C, which walked every nine seconds, there is a bare room and a loudspeaker. The wire goes up through the ceiling, towards the air floor.',
    learns: { speaker: true },
  },
  {
    id: 'cage',
    room: 'storage',
    title: 'Cage 4B',
    mark: [345, 500],
    at: [412, 575, 0],
    radius: 40,
    voice: 'Memory',
    intro:
      'A wire cage with your flat number wired to the door. Three tea chests in your sister’s handwriting, a child’s music stand, and a coat hanger on a nail with a label and no coat.',
    needs: (s) =>
      !s.wearing('orchard-boots')
        ? 'There is a foot of black water between you and the cage, and these are the only shoes you own.'
        : !ring(s) && !s.carrying('prybar')
          ? 'Padlocked. The cages are on the ring, and Signe has the ring. A bar would also do it.'
          : null,
    action: 'Open the top chest.',
    result: (s) =>
      'On top, your lease. Flat 4B, V. and I. Vale, and on the last page a Bureau account number nobody has ever quoted to you. The label on the hanger says A. VALE. So does the name tape in the collar of the coat you are wearing. You have had it on for eleven years' +
      // Unless he has thought his way into that pocket already.
      (s.knows.pocket
        ? ', and you found the inside pocket tonight.'
        : '. There is an inside pocket you have never used, because a porter’s coat is the house’s. In it is a skate ticket for the Black Swan, and on the back, in his hand: <i>For when he’s off.</i>'),
    entry: 'The coat is my father’s. His name is in the collar, and the hanger has been waiting for it. He left a skate ticket in the inside pocket for me. Our lease has an account number at the Bureau on floor 1440.',
    give: ['lease', 'shirtsleeves', 'skate-ticket'],
    learns: { collar: true },
  },
]
for (const thing of things) {
  thing.spot = point(...thing.at)
  thing.look = point(thing.mark[0], thing.mark[1], thing.at[2])
  thing.minutes ??= 1
}
export const scenes = things.filter((thing) => thing.nodes)
