import { amended } from '../air.js'
import { notYet, plainly, sorry } from '../habits.js'
import { bell, eleven, lastWaltz, quarter } from '../locks.js'
import { turn, unsigned } from './aboard.js'

const reply = (text, to, when) => ({ text, to, when })
const leave = { text: 'Step away', leave: true }
const later = notYet({ ...leave, text: '“Give me a minute. I want to check something in 4B.”' })
const back = reply('“About that night…”', 'statement')
const forgiven = (s) => s.visited('apology')
// She has had something ready for that coat since she came in. Once she has
// told him about the man at the corner it is not the coat for a joke.
const bread = reply('“You keep looking at my coat.”', 'bread', (s) => !s.visited('coat') && !s.visited('bread') && !s.visited('alley') && s.wearing('greatcoat'))
const ticket = reply(
  'Show her the tickets from the piano. “Did you buy these?”',
  'tickets',
  (s) => s.saw('piano') && !s.visited('tickets'),
)
const ledger = reply(
  '“The ledger. That red line through my name. Your doing?”',
  'ledger',
  (s) => s.saw('shelf') && !s.visited('ledger'),
)
const badge = reply(
  'Fit the bent porter’s badge from under the bed to the tear.',
  'brass',
  (s) => s.passed('bed') && !s.flags.proof,
)
const listen = {
  text: 'Close your eyes. Put yourself back behind the glass.',
  check: { id: 'knock', stat: 'morale', difficulty: 11, miss: 'static' },
  to: 'rhythm',
  when: (s) => !s.checked('knock') && !s.flags.proof,
}
const decide = reply('“Give me the pen.”', 'pen')
// Eleven o'clock (5.4). The notices go out on every loudspeaker in the
// building, and the paper only has the one door it came in by.
const unread = (s) => amended(s) && !s.aired() && s.minutes() < eleven && !s.facts.night && s.facts.reader !== 'signe'
const aloud = reply('“Would you read it?”', 'aloud', (s) => unread(s) && s.visited('copies'))
const drill = reply('“Let me read it to you first.”', 'drill', (s) => unread(s) && s.visited('copies') && !s.visited('drill'))
const spread = [
  reply('“How will the building hear of it?”', 'copies', (s) => unread(s) && !s.facts.reader && !s.visited('copies')),
  reply('“I’m reading it out at eleven.”', 'copies', (s) => unread(s) && s.facts.reader === 'elias' && !s.visited('copies')),
  drill,
  aloud,
]
// With the keys she wants to be shown the building. Without them she waits.
const goodnight = [
  reply('“Goodnight, Signe.”', 'round', (s) => s.facts.nightKeys === 'signe' && !s.facts.night && !s.rode() && !s.visited('round')),
  reply('“Goodnight, Signe.”', 'booked', (s) => s.facts.nightKeys === 'elias' && s.facts.signe !== 'lobby' && !s.visited('booked')),
]
const farewell = (after) => ({
  after,
  hush: true,
  choices: [...spread, ...goodnight, { ...leave, to: after }],
})
// Once she has reason to trust him she tells him the part she cannot place.
// She wants to say it somewhere loud, which is by the boiler. If he has not
// taken her down there by a quarter past eleven she says it where they are.
const untold = (s) => s.trust() >= 3 && !s.visited('alley')
const quiet = (s) => ['struck', 'tenants'].includes(s.facts.steam)
const late = (s) => s.minutes() >= lastWaltz
// On the landing she does not go out of sight of Mr Lilja.
const watching = (s) => minding(s) && s.facts.signe === 'hall'
const wait = [
  reply('Stand with her a minute. It is loud enough down here.', 'alley', (s) => s.room === 'boiler' && untold(s) && !quiet(s)),
  reply('Stand with her a minute. There is nobody else down here.', 'alley', (s) => s.room === 'boiler' && untold(s) && quiet(s)),
  reply('Get in with her, and let the doors shut.', 'alley', (s) => s.facts.signe === 'lift' && untold(s) && late(s)),
  reply('Stand with her, out of Magnus Falk’s hearing.', 'alley', (s) => s.facts.signe === 'lobby' && untold(s)),
  reply('Walk with her to the far end of the landing.', 'alley', (s) => watching(s) && untold(s) && late(s)),
  reply(
    'Wait with her until there is nobody about.',
    'alley',
    (s) =>
      untold(s) &&
      !['boiler', 'lift', 'lobby'].includes(s.facts.signe) &&
      !watching(s) &&
      (s.facts.nightKeys !== 'signe' || late(s)),
  ),
]
const more = reply('“About the man at the corner.”', 'corner', (s) => s.visited('alley'))
const corner = reply('Stand there a moment.', 'corner')
const dawn = reply('“What colour does the sky go, just before the sun comes up?”', 'dawn', (s) => s.met('klara', 'before') && !s.visited('dawn'))
// A report signed in any form, and three proofs that she came, is corroborated.
const unproved = (s) =>
  ['partial', 'fabricated', 'unchanged'].includes(s.facts.strikeReport) && !s.knows.corroborated
const again = reply(
  'Lay out what you have found tonight. “Give me the pen again.”',
  'again',
  (s) => unproved(s) && s.proofs() - (s.made() ? 1 : 0) >= 3,
)
// The same three things, when one of them was made on ten.
const count = reply(
  'Lay out what you have found tonight. “Give me the pen again.”',
  'count',
  (s) => unproved(s) && s.made() && s.proofs() === 3,
)
// Somebody has to keep an eye on the landing while its tenant has no key.
const minding = (s) => !!s.facts.minute && s.facts.collector !== 'home'
// What has come up on the round.
const round = [
  reply('Show her the Night Book.', 'book', (s) => s.signe() && unsigned(s).length > 0),
  reply('“What do you make of it?”', 'gauge', (s) => s.room === 'boiler' && !s.facts.steam && !s.visited('gauge')),
  reply('“You can sit down.”', 'sofa', (s) => s.facts.signe === 'lobby' && !s.visited('sofa')),
  reply('“And if nobody sends for you?”', 'fare', (s) => s.facts.signe === 'lobby' && s.visited('sofa') && !s.visited('fare')),
  reply('“What would it take?”', 'three', (s) => unproved(s) && s.proofs() < 3 && !s.visited('three') && !s.visited('again')),
  reply('“There are forty-one of them in.”', 'names', (s) => (s.knows.fortyOne || s.knows.steam) && amended(s) && !s.visited('names')),
  reply('“The ferry company has struck your mark.”', 'mark', (s) => s.knows.markStruck && !s.visited('mark')),
  reply(
    '“There’s a bulb in Ines Sundin’s lamp, on Platform Nine.”',
    'lamp',
    (s) => s.knows.greenLamp && s.met('ines') && s.trust() >= 5 && s.minutes() < bell && !s.visited('lamp'),
  ),
]
// What she is standing next to, to stand a thing on or tap a pen against.
const ledge = (s) =>
  s.room === 'boiler' ? 'a pipe' : s.facts.signe === 'lobby' ? 'the back of the sofa' : s.facts.signe === 'lift' ? 'the lift door' : 'the wainscot'
// Once she has ridden in it, the lift is where she works.
const stands = (said) => (s) => {
  if (s.facts.signe === 'lobby') return '“You’ve the keys,” says Signe. “I’ve the sofa.”'
  if (!s.signe() || !s.rode()) return typeof said === 'function' ? said(s) : said
  if (watching(s)) return '“Somebody has to stop with him,” says Signe. “You’ve a building to get round.”'
  if (s.room === 'boiler')
    return !s.facts.steam
      ? '“It’s your boiler,” says Signe. “Till morning.”'
      : s.facts.steam === 'kept'
        ? '“I’d not stand there long,” says Signe.'
        : '“That’ll do,” says Signe, to the pipes.'
  if (['fabricated', 'unchanged'].includes(s.facts.strikeReport) && !s.knows.corroborated) return '“Which floor,” says Signe. She does not say it as a question.'
  if (!s.saw('piano') && s.minutes() < bell) return '“Where next?” says Signe. “You’ve still a piano to try, in that flat of yours.”'
  return s.trust() >= 4 ? '“Where next, Elias?”' : '“Where next?” says Signe.'
}
const reads = (s) => unread(s) && s.trust() >= 3 && s.minutes() >= quarter && !minding(s)
// The knock he made himself. What happens depends on what he had written on it.
// Or she has heard it already, with everybody else, at eleven.
const heard = (s) => s.visited('tape') || s.visited('forgery') || s.met('oona', 'knocks')
// He never told the building whose hand it was. He can still tell her.
const confess = reply(
  '“It was me.”',
  'owned',
  (s) => s.met('oona', 'knocks') && !s.met('oona', 'own') && s.has('recorder') && !s.visited('owned'),
)
const tape = reply('Play her the tape.', 'tape', (s) => s.facts.knock === 'honest' && s.has('recorder') && !heard(s))
const fake = reply('Play her the tape.', 'forgery', (s) => s.facts.knock === 'forged' && s.has('recorder') && !heard(s))
const listened = reply('“I used to stand at that door and hold my breath.”', 'breath', (s) => s.knows.breath && !s.visited('breath'))
const cueTape = (s) => (s.knows.glove ? 'tape-glove' : 'tape')
// A scarf from hook 26, and a pair of mittens off an organ. She knitted all
// three, and was told they had been lost.
const wool = reply('Give her what you have of Liv’s.', 'wool', (s) => (s.has('scarf') || s.has('mittens')) && !s.visited('wool'))
// The one on the saucer was hers all along.
const pear = reply('Give her the pear. In two hands.', 'pear', (s) => s.facts.pear === 'relief' && s.carrying('pear') && !s.facts.fed)
// Olaf’s jug has one over. It was laid down for when she came.
const nip = reply('Give her the jug.', 'cider', (s) => s.carrying('jug') && !s.knows.signeCider)
const recipe = [
  ['bengt', 'two hundred and five of the Gala’s pears'],
  ['frida', 'two combs of honey'],
  ['sylvia', 'four hundred turns of a press'],
  ['ivar', 'a waltz to turn it to'],
  ['marta', 'a hotel sheet'],
  ['karin', 'a registered seal'],
  ['lennart', 'a motion, carried with laughter'],
]
const known = (s) => recipe.filter(([id]) => s.met(id, 'putin')).map(([, what]) => what)
const other = reply('“There’s more of it.”', 'other', (s) => (s.has('scarf') || s.has('mittens')) && s.visited('wool') && !s.visited('other'))
const solved = (s) =>
  s.saw('piano') ? 'Your sister’s waiting at the rail.' : 'Go and try the piano before you leave.'
// Back to wherever the hallway left them, whether or not he has gone away since.
const left = {
  filed: ['resigned', 'relieved'],
  printed: ['record'],
  yellow: ['joint'],
  sound: ['honest'],
  grey: ['falsehood'],
  locked: ['refuse'],
}
const hallway = (s) =>
  (!s.visited('alley') && Object.keys(left).find((key) => [key, ...left[key]].some(s.visited))) || 'corner'
// Whose man he was, and what he makes of it.
const answers = [
  reply('“Yes. That is what he did. He wrote it down, and the post room could not deliver it.”', 'straight', (s) => s.knows.letter),
  reply('“Yes. That is what he did.”', 'straight', (s) => !s.knows.letter),
  reply('“He was a father. Anybody would have.”', 'defence'),
  reply('“I was the one on the door. He only stood there.”', 'defence'),
]
const nodes = {
  hello: {
    cue: 'knock',
    minutes: 1,
    entry: 'Signe Lindholm is here to take my shift. She has a question about the night I got the job.',
    direction:
      'The woman in the Göteborg ferry uniform taps twice on the wall with a brass pen. A pause. One last knock.',
    line: '“God kväll, Mr Vale. Before I take your keys, tell me something. How many times does a person have to knock before it counts as turning up for work?”',
    thought: ['Instinct', 'Your hand is already halfway to the deadbolt.'],
    choices: [
      reply('Knock twice. Wait. Knock once.', 'answer'),
      reply('“Where’s Ida?”', 'ida'),
      reply('“Show me your papers. That’s a ferry uniform.”', 'papers'),
      ledger,
      ticket,
      leave,
    ],
  },
  answer: {
    cue: 'knock',
    flags: { listened: true },
    direction:
      'She pockets the pen. For a moment both your hands are flat against the same patch of wallpaper.',
    line: '“Two short, one long. My daughter made that up so I’d know it was her at the cabin door. I used it here once. You were on the other side.”',
    choices: [
      reply('“I knew that knock before I knew your face.”', 'statement'),
      reply('“Tell me about your daughter.”', 'daughter'),
      reply('“Did my sister send you?”', 'ida'),
    ],
  },
  ida: {
    line: '“At the quay, last I saw. I had to sit on her suitcase to get it shut. There’s a whole bloody metronome in there.”',
    direction: 'She holds out an envelope. Someone has written RELIEF PORTER across an old coffee ring.',
    choices: [
      reply('“She took the metronome?”', 'metronome'),
      reply('“You’re my relief?”', 'statement'),
      ticket,
      ledger,
      later,
    ],
  },
  metronome: {
    line: '“She said you rush the good bits to get to the end. Then she paid me for a night’s work. Want to hear what I’m doing with the money?”',
    choices: [reply('“I do.”', 'daughter'), reply('“I want to know what you need from me.”', 'statement')],
  },
  daughter: {
    flags: { listened: true },
    line: '“My daughter Liv runs a print shop in Gothenburg. I’m paying her to run off six hundred copies of a correction. One for every flat in this tower.”',
    thought: ['Arithmetic', 'That’s a lot of ink for one wrong word.'],
    choices: [
      reply('“What are we correcting?”', 'statement'),
      reply('“A family business in blackmail. Lovely.”', 'threat'),
    ],
  },
  papers: {
    flags: { cold: true },
    direction: 'She produces a creased appointment card. Your own photograph is stapled to the back.',
    line: '“Signe Lindholm. Sixteen years on the Gothenburg boats. One night here, if you can call it a night. Would you like to frisk me for the rest of my career?”',
    choices: [
      sorry(reply('“Sorry. Checking papers is the only part I’m good at.”', 'apology', (s) => !forgiven(s))),
      sorry(reply('“Sorry. Checking papers is the only part I’m good at.”', 'spent', forgiven)),
      plainly(reply('“Checking papers is the only part I’m good at.”', 'stopped')),
      reply('“Why is my picture on your card?”', 'statement'),
      ledger,
    ],
  },
  threat: {
    flags: { cold: true },
    line: '“Blackmail would pay better. And I wouldn’t have to hear what you think of my daughter. Here. Read your own handwriting.”',
    choices: [
      sorry(reply('“That was cheap. I’m sorry.”', 'apology', (s) => !forgiven(s))),
      sorry(reply('“That was cheap. I’m sorry.”', 'spent', forgiven)),
      plainly(reply('“That was cheap.”', 'stopped')),
      reply('Read it.', 'statement'),
    ],
  },
  // The second one, and she said there would not be a second one.
  spent: {
    line: '“No. You’ve had yours.” She holds the card out until you take it.',
    choices: [reply('“Let me see what I signed.”', 'statement')],
  },
  // And if he has given it up, there is a space where it used to be.
  stopped: {
    flags: { cold: false },
    line: 'She waits to see what is coming after it. Nothing is. “All right,” she says, and holds out the card.',
    choices: [reply('“Let me see what I signed.”', 'statement')],
  },
  apology: {
    flags: { cold: false },
    line: '“All right. You get one of those. I had a good insult ready for your coat and I’m going to keep it to myself.”',
    choices: [
      reply('“Let me see what I signed.”', 'statement'),
      reply('“I’d actually like to hear it.”', 'coat'),
    ],
  },
  coat: {
    flags: { listened: true },
    line: '“It looks like a loaf of bread having a difficult winter.”',
    direction: 'You laugh. It startles you both. She turns the card over.',
    choices: [reply('Read the card.', 'statement')],
  },
  ledger: {
    line: '“Yes. I used the red pencil on a string. Still chewed flat at the end. I put myself down for tomorrow. I’d like to get paid for at least one of my shifts here.”',
    choices: [
      reply('“Tell me about that first shift.”', 'statement'),
      reply('“Tell me about Ida first.”', 'ida', (s) => !s.visited('ida')),
      ticket,
    ],
  },
  tickets: {
    line: '“Ida bought them. She buys two every year on the anniversary of the strike. I sold her the first pair. You’re the reason she always wants the refundable kind.”',
    direction: 'The perforations look particularly frail under her thumbnail.',
    flags: { family: true },
    choices: [
      reply('“Every year?”', 'year'),
      reply('“What happened on the night of the strike?”', 'statement'),
    ],
  },
  year: {
    line: '“Once she got as far as the gangway. Said she’d left the gas on. We could see you at the desk from the boat.”',
    thought: ['Memory', 'You waved. You thought she could see you waving.'],
    choices: [reply('“I’m going this time. What do we have to settle first?”', 'statement')],
  },
  statement: {
    minutes: 2,
    entry:
      'On strike night I signed “Relief failed to appear.” Signe says she knocked. She wants a correction before she takes the keys. The torn card might help.',
    direction:
      'Strike night, eleven years ago. RELIEF FAILED TO APPEAR. Your signature below it. A little triangular tear in the card.',
    line: (s) => {
      if (s.flags.proof)
        return '“I spent eleven years rehearsing how to convince you. Now I can’t think what to do with my hands.”'
      if (s.flags.consent) return '“Liv’s by the phone. She said she’d stay up.”'
      if (s.visited('pen')) return '“The ink will keep. What else do you want to know?”'
      if (s.visited('why') || s.visited('glass') || s.checked('knock'))
        return '“Try it the other way round, Elias. What would you have written if it was you outside?”'
      return s.flags.cold
        ? '“I came at eleven forty. You got my job. I got marked unreliable. Now tell me which part you dispute.”'
        : '“I knocked at eleven forty. The manager said I’d stayed home. You signed. I’d like you to write down what you remember before I take that desk tonight.”'
    },
    thought: ['Duty', 'The manager told you to keep the door shut. He never told you to go deaf.'],
    choices: [
      reply('“Why wait eleven years?”', 'why', (s) => !s.visited('why')),
      reply('“Could you have seen me through the door?”', 'glass', (s) => !s.visited('glass')),
      reply(
        '“Who else heard you knock?”',
        'witness',
        (s) => s.flags.listened && !s.flags.cold && !s.visited('witness'),
      ),
      badge,
      listen,
      ledger,
      ticket,
      decide,
      later,
    ],
  },
  why: {
    line: '“My girl applied here last month. They looked up Lindholm, and the man at the desk asked if she’d bother showing up.”',
    direction: 'She waits until you work out who was on the desk last month.',
    choices: [
      reply('“Christ. I thought I was making a joke.”', 'joke'),
      reply('“She put me down as a reference?”', 'reference'),
      back,
    ],
  },
  joke: {
    flags: { listened: true, cold: false },
    line: '“She thought so too. She laughed all the way down the stairs. She was still laughing when she rang me.”',
    choices: [reply('“Can I write to her?”', 'witness'), back],
  },
  reference: {
    line: '“No. She put me down. Apparently that was funny.”',
    choices: [sorry(reply('“I’m sorry.”', 'joke')), plainly(reply('“I asked her if she would bother showing up.”', 'joke')), back],
  },
  glass: {
    direction: 'She holds the card against the light. There’s something blue in the torn edge.',
    line: '“Wired glass. Painted over for the strike. I could see the stripe of light under the door. When I knocked, two shoes got in the way.”',
    choices: [badge, listen, reply('“I think I know what tore that card.”', 'clue'), back],
  },
  clue: {
    line: '“Something brass. You pushed it through the letter slot to hold the flap open. I shoved my card in. You pulled. I pulled harder.”',
    thought: ['Memory', 'Your first badge. Ida swept it up with the things that went under the bed.'],
    choices: [badge, back, later],
  },
  witness: {
    line: (s) =>
      s.visited('joke')
        ? '“Write to Liv, if you mean it. She was there with me. Eight years old, two hands on the letter flap. I told the union I’d come alone. Children couldn’t cross the picket.”'
        : '“My daughter Liv. She was eight. She reached up to the letter flap on tiptoe. I told the union I’d come alone. Children couldn’t cross the picket.”',
    direction:
      'She unfolds a small crayon rubbing of the mail slot. Two sets of initials, one in a child’s lopsided capitals.',
    choices: [
      reply('“I’ll leave her out of it. Tell me about the slot.”', 'clue'),
      reply('“Let Liv decide if she wants to put her name to this.”', 'call'),
      back,
    ],
  },
  call: {
    flags: { consent: true },
    line: '“I asked her this morning. She said yes. I’ve been trying to find a way to let her be eight for another five minutes.”',
    thought: ['Instinct', 'There it is. The part of this job you know how to do. Hold a door open.'],
    choices: [decide, back],
  },
  static: {
    result: 'knock',
    direction:
      'You hear the clock punch out a minute. The radiator joins in. For a moment the whole building is knocking.',
    line: '“Easy. I don’t want you to invent a memory for me. Look at the tear instead.”',
    choices: [
      badge,
      reply('“What made that mark?”', 'clue'),
      reply('“I can still give you an honest answer.”', 'pen'),
      back,
    ],
  },
  rhythm: {
    result: 'knock',
    flags: { proof: true },
    direction:
      'Two short. One long. A voice through the slot, spelling Lindholm. You wrote it on the blotter. You can still see the blue on your cuff.',
    line: '“You wrote it twice. Once on the blotter and once on the back of this card. Here. Tilt it.”',
    thought: ['Attention', 'A name pressed into the paper. Your unmistakable backward N.'],
    choices: [reply('“I took your name. Then I signed you out of existence.”', 'pen'), back],
  },
  brass: {
    flags: { proof: true },
    line: '“There. That’s where I caught the pin. I’ve still got the other half.”',
    direction:
      'She fits a brass splinter into the broken clasp of your badge. The two halves make a tiny, expensive click.',
    thought: ['Attention', 'The card and your badge were in that slot together. You can prove it.'],
    choices: [reply('“We’ll pin them to the correction.”', 'pen'), back],
  },
  pen: {
    hush: true,
    direction: 'One sheet of carbon paper. One copy for her, one for the building. The pen is warm.',
    line: (s) =>
      s.flags.cold
        ? '“I’ll take a statement. You can keep the apology.”'
        : '“Read it out to me before you sign. I want to hear how I sound in your voice.”',
    thought: (s) =>
      s.flags.family
        ? ['Memory', 'Ida at the rail, holding two refundable tickets.']
        : s.visited('metronome')
          ? ['Memory', 'You rush the good bits to get to the end.']
          : ['Duty', 'Whichever way this goes, somebody has to take the night shift.'],
    choices: [
      reply(
        '“I took Signe Lindholm’s card at 23:40.” Attach the evidence and hand over the keys.',
        'record',
        (s) => s.flags.proof,
      ),
      reply(
        'Call Liv as a second witness. Put all three names on the correction and pass Signe the keys.',
        'joint',
        (s) => s.flags.consent,
      ),
      reply('“I heard knocking. I kept the door shut.” Sign only that. Offer her the keys.', 'honest'),
      reply('“I saw her face through the glass.” Give her the certainty she wants.', 'lie'),
      reply('“The report stands. I’m keeping the shift.”', 'refuse'),
      notYet(back),
    ],
  },
  lie: {
    line: '“My face? They’d painted that glass black. If the manager asks what colour my eyes were, what are you going to say?”',
    direction: 'The pen hasn’t touched the paper yet.',
    choices: [
      reply('“Blue.” Sign the lie and hand her the keys.', 'falsehood'),
      reply('“I’m scared I won’t make the boat.” Put down the pen.', 'fear'),
      reply('“Let me start again.”', 'pen'),
    ],
  },
  fear: {
    flags: { cold: false },
    line: '“I used to watch men stand at the foot of the gangway reading the timetable. Sometimes for hours. You can still go, Elias. Write the part that’s true.”',
    choices: [decide, back],
  },
  record: {
    facts: { nightKeys: 'signe', strikeReport: 'evidence' },
    morale: 1,
    minutes: 2,
    entry:
      'I proved Signe reported for duty. She took my keys and left me the carbon copy. My name is going up in six hundred windows.',
    direction: 'She pins the evidence to the sheet and hooks the keyring onto her belt.',
    line: '“I’m going to print your name as big as mine. If anyone gives you trouble, tell them you’re under the protection of a very small print shop.”',
    ...farewell('printed'),
  },
  joint: {
    facts: { nightKeys: 'signe', strikeReport: 'witnesses' },
    morale: 1,
    minutes: 2,
    entry:
      'Liv agreed to testify. We signed together. Signe has the keys and Liv is printing our three names on the same line.',
    direction:
      'On speakerphone, Liv dictates her name. Signe takes your keys. For the first time tonight, she looks her age.',
    line: '“She says she’s going to print it in yellow. That’s her way of saying she forgives me.”',
    ...farewell('yellow'),
  },
  honest: {
    facts: { nightKeys: 'signe', strikeReport: 'partial' },
    minutes: 2,
    entry: 'I signed what I heard. Signe took my keys. Her name is still missing from the report.',
    line: (s) =>
      s.flags.cold
        ? '“You’ve given me a noise when I needed a name. Fine. I said I’d take the shift. Give me the keys.”'
        : '“It won’t get my name back on the roster. It might get the word ‘failed’ taken off. I’ll take that. And those.”',
    direction: 'She lifts the ring from your hand, one finger through the brass loop.',
    ...farewell('sound'),
  },
  falsehood: {
    facts: { nightKeys: 'signe', strikeReport: 'fabricated' },
    morale: -1,
    minutes: 2,
    entry:
      'I signed a lie about seeing Signe’s face. She kept both copies and took the keys. She knows what my signature is worth.',
    line: '“Grey. They’re grey.”',
    direction:
      'She folds both copies into her breast pocket. You wait for yours. Instead she holds out her hand for the keys.',
    ...farewell('grey'),
  },
  refuse: {
    facts: { nightKeys: 'elias', strikeReport: 'unchanged' },
    lean: 'blotter',
    minutes: 2,
    entry: 'I refused to amend the report. Signe has her appointment card. I still have the keys.',
    line: '“All right. I’ll tell Liv we’re printing the original. With your signature just where you put it.”',
    direction: 'She puts the cap straight. You feel every tooth on the ring against your hip.',
    ...farewell('locked'),
  },
  printed: {
    line: stands((s) => '“I’ve put you down as a witness. First promotion in eleven years. ' + solved(s) + '”'),
    choices: [...goodnight, ...round, ...spread, pear, nip, wool, other, tape, fake, confess, listened, bread, ...wait, more, dawn, leave],
  },
  yellow: {
    line: stands((s) => '“Liv says you can have the first copy. Mind the ink. ' + solved(s) + '”'),
    choices: [...goodnight, ...round, ...spread, pear, nip, wool, other, tape, fake, confess, listened, bread, ...wait, more, dawn, leave],
  },
  sound: {
    line: stands((s) => '“Two short, one long. If you ever hear it again, open up. ' + solved(s) + '”'),
    choices: [...goodnight, ...round, ...spread, pear, nip, wool, other, tape, fake, confess, listened, bread, again, count, ...wait, more, dawn, leave],
  },
  grey: {
    line: stands('“You’d better go. If we talk too long you might remember the colour of my dress.”'),
    choices: [...goodnight, ...round, pear, nip, wool, other, tape, fake, confess, listened, bread, again, count, ...wait, more, dawn, leave],
  },
  locked: {
    line: stands((s) =>
      s.saw('piano')
        ? s.knows.ticketSpent
          ? '“Two tickets, and nothing back on either of them, and you’re still here.”'
          : '“Two tickets and you’re still here. I’ll bet you know exactly how much you can get back for them.”'
        : '“You’ve got the keys. You can let yourself back in.”',
    ),
    choices: [...goodnight, ...round, pear, nip, wool, other, tape, fake, confess, listened, bread, again, count, ...wait, more, dawn, leave],
  },
  dawn: {
    after: hallway,
    learns: { mussel: true },
    direction: 'She does not have to think about it. She looks past you as if there were a rail there, and water.',
    line: '“The inside of a mussel shell. Then weak tea, and you put the deck lights out.” She looks back at you. “Sixteen years of first sailings. Why?”',
    thought: ['Memory', 'Nobody in the building has been outside at that hour in eleven years. She was outside at it for sixteen.'],
    choices: [...wait, more, leave],
  },
  again: {
    after: hallway,
    minutes: 2,
    direction: (s) => 'You go through them one at a time. She taps the pen on ' + ledge(s) + ' for each, the way she counts lifejackets.',
    line: (s) =>
      s.facts.strikeReport === 'fabricated'
        ? '“You signed for a face you never saw.” She counts them a second time. “These you saw.”'
        : s.facts.strikeReport === 'unchanged'
          ? '“You had this pen in your hand at the start of the night, and gave it back.” She takes the cap off it. “It’s the same pen.”'
          : '“You signed for half of it.” She counts them a second time. “That’s the other half.”',
    thought: ['Arithmetic', 'Your word, and three things that are not your word. That comes out.'],
    choices: [
      reply('Sign it.', 'resigned', (s) => s.facts.nightKeys === 'signe'),
      reply('Sign it, and give her the keys.', 'relieved', (s) => s.facts.nightKeys !== 'signe'),
      notYet({ ...leave, text: '“Not yet.”' }),
    ],
  },
  // Two of them happened. She has not said which she has noticed.
  count: {
    after: hallway,
    direction: (s) =>
      'You go through them one at a time. She taps the pen on ' + ledge(s) + ' for each, the way she counts lifejackets. One. Two. Then you unsling the recorder.',
    line: '“And what’s that one?” says Signe. She has read the label already. She has not tapped.',
    thought: ['Duty', 'It says what it is on the lid. The trouble is the lid.'],
    choices: [reply('Play it.', 'forgery'), reply('“Nothing. Two.”', 'two')],
  },
  two: {
    after: hallway,
    line: '“Two,” says Signe. She puts the cap back on the pen. “It wants three.” She goes on looking at the recorder for a moment longer than you would like. She does not ask you again.',
    choices: [corner],
  },
  forgery: {
    after: hallway,
    minutes: 1,
    trust: -2,
    learns: { exposed: true },
    cue: cueTape,
    entry: 'I played Signe Lindholm a knock with SIDE DOOR on the label. She knew whose hand it was before the end of it.',
    direction: 'You hold it up between you and press the key. She reads the lid while the reel takes up the slack. Two short. One long.',
    line: '“Again,” says Signe. You play it to her again. She has her head on one side. “Where’s this from?” Floor ten, you tell her. Off a reel. Every word of that is true. “That’s you,” says Signe.',
    thought: ['Composure', 'Do not look at your hand.'],
    choices: [reply('“It’s the side door. It says so.”', 'insist'), reply('“Yes. It’s me.”', 'owned')],
  },
  insist: {
    after: hallway,
    line: (s) =>
      '“It does say so.” She turns it round to look at the label properly. ' +
      (s.knows.glove
        ? '“I took my glove off for the last one. I’ve never told anybody that. There was nobody to tell.” She looks up. “So you were right up against it, and you heard that, and you’ve <i>had</i> that, for eleven years. And you took it upstairs and had it made, and brought it to me as somebody else’s.”'
        : '“I’ve been on the inside of that knock since Liv was five. She never did it that carefully in her life. Nobody would, who meant it.” She turns it back. “You could have just told me you heard it, Elias. I’d have taken that.”'),
    thought: ['Duty', 'It was true, all of it, until it had a label on.'],
    choices: [reply('“Yes. It’s me.”', 'owned'), corner],
  },
  owned: {
    after: hallway,
    trust: 1,
    facts: { knock: 'bare' },
    aside: true,
    entry: 'Signe Lindholm took the label off the tape and stuck it on me. SIDE DOOR. 23:40.',
    direction: 'She gets a thumbnail under the strip of tape, and it comes off the lid in one piece.',
    line: 'She looks about for somewhere to put it. Then she puts it on your lapel, and smooths it down flat with her thumb. <i>SIDE DOOR. 23:40.</i> “There,” says Signe. “Now it’s on the right thing.”',
    thought: ['Observation', 'You have worn a badge for eleven years. This is the first one that says where you were.'],
    choices: [corner],
  },
  tape: {
    after: hallway,
    minutes: 1,
    trust: 1,
    morale: 1,
    cue: cueTape,
    entry: 'I played Signe the knock I made on ten, with my own name on the label. She listened to it right to the end.',
    direction: 'You hold it out so that she can read the lid first. Then you press the key. Two short. One long. And then the rest of it, which is only a man waiting.',
    line: (s) =>
      s.knows.glove
        ? '“I took my glove off,” says Signe. “For the last one.” You know, you tell her. She listens to you not being let in. “I’d clean forgotten that. I thought, he’ll not hear me, it’s the wool.” She looks at you. “You could hear that it was <i>wool</i>.”'
        : 'She listens to you not being let in. It goes on for some time. “Is that how it was?” says Signe. “From in there?” As near as you could get it, you tell her. “It’s smaller than I thought,” she says. “I thought I was making a hell of a noise.”',
    thought: ['Composure', 'There was a foot of air and a door. It has taken the two of you eleven years to get this far across it.'],
    choices: [reply('“How long did you wait?”', 'eighty'), corner],
  },
  eighty: {
    after: hallway,
    line: '“Till I’d counted the lifejackets.” You can see the ferry’s from the step, she tells you, in racks along the rail, forty a side. “I got to eighty. So I did them again, in case.” She lifts the key with one finger, and the man on the tape stops waiting. “You gave it about sixty,” says Signe Lindholm. “That’s not bad. For your first time.”',
    choices: [corner],
  },
  breath: {
    after: hallway,
    minutes: 1,
    trust: 1,
    learns: { toldBreath: true },
    entry: 'I told Signe I had spent a winter listening for her. She had walked past twice.',
    line: '“What for?” In case, you tell her. Every night that first winter, just before the bell. There is a man on ten who has it on tape. She does up a button that was done up already. “I went past twice, that winter,” says Signe. “I saw they’d boarded it. I didn’t like to knock on boards.” You were listening, you tell her. “Well,” says Signe Lindholm. “It’s no good the one of us doing it.”',
    thought: ['Arithmetic', 'Two nights out of ninety, and nineteen seconds in each of them. You would both have had to be lucky.'],
    choices: [corner],
  },
  resigned: {
    learns: { corroborated: true },
    morale: 1,
    entry: 'I signed the correction again, with three proofs beside it that are not my word. The report is corroborated.',
    direction: 'You sign under the first signature. It is the same name, and it looks like somebody else’s.',
    line: '“‘Corroborated.’” She writes it across the top in capitals. “That’s a word I’ve only ever seen on other people’s.”',
    ...farewell('filed'),
  },
  relieved: {
    facts: { nightKeys: 'signe' },
    learns: { corroborated: true },
    morale: 1,
    entry: 'I signed the correction after all, with three proofs beside it, and gave Signe the keys. The report is corroborated.',
    direction: 'You sign. Then you take the ring off your belt, which takes longer.',
    line: '“‘Corroborated,’” she writes across the top. She weighs the keys in her hand. “You’ve kept these warm.”',
    ...farewell('filed'),
  },
  filed: {
    line: stands((s) => '“It’s filed. Relief appeared.” She taps the pocket it is in. ' + '“' + solved(s) + '”'),
    choices: [...goodnight, ...round, ...spread, pear, nip, wool, other, tape, fake, confess, listened, bread, ...wait, more, dawn, leave],
  },
  // A relief does not sign for a building she has not been walked through.
  round: {
    after: hallway,
    hush: true,
    entry: 'Signe Lindholm will not sign for a building she has not seen, so I am to show it to her, a floor at a time. She has the lift.',
    direction: (s) =>
      'She settles the ring on her belt until it stops swinging. ' +
      (s.facts.signe === 'lift'
        ? 'She has her back to the lift doors.'
        : 'Then she looks ' + (s.room === 'lobby' ? 'up at the mezzanine' : 'along the landing') + ', at the lift.'),
    line: (s) =>
      s.facts.strikeReport === 'fabricated'
        ? '“Is it?” says Signe. “I’ve a building to sign for, and I don’t sign for what I haven’t seen. One of us ought not to.” She has the key for the lift already, between two fingers. “Walk me round.”'
        : '“Is it?” says Signe. “I’ve a building to sign for, and I don’t sign for what I haven’t seen.” She has the key for the lift already, between two fingers. “Walk me round.”',
    thought: ['Duty', 'The relief is to be shown the building before she signs for it. It is in the porter’s book. Nobody ever showed it to you. They gave it to you.'],
    choices: [...spread, { ...leave, text: '“After you.”' }],
  },
  // Or she has no keys and no building, and was booked for the night.
  booked: {
    after: hallway,
    hush: true,
    entry: 'Signe Lindholm is booked until eight in the morning, and is going to see it out in the lobby. I still have the keys.',
    direction: 'She puts the appointment card away, in the inside pocket.',
    line: '“I’m booked till eight,” says Signe. “I went home early the last time.” She looks along the landing at the lift. “There’s a sofa in your lobby. I’ll be by that.”',
    thought: ['Duty', 'Let her. It is the first time in eleven years she has been on the inside of it.'],
    choices: [{ ...leave, text: '“It’s on the ground floor.”' }],
  },
  sofa: {
    after: hallway,
    line: '“I can,” says Signe. She does not. There is one dent in the sofa, and it has been there since the Gala. “If I sit down I’m waiting. If I stand up I’m on duty.”',
    thought: ['Duty', 'The sofas are for residents and their guests. You have had to say so to people.'],
    choices: [...round, corner, leave],
  },
  fare: {
    after: hallway,
    direction: 'She turns back one cuff. There is a ticket folded into it.',
    line: '“The twenty to,” says Signe. “I always buy the return.”',
    thought: ['Arithmetic', 'Sixteen years on the boats. She will have seen what happens to the ones who buy a single.'],
    choices: [...round, corner, leave],
  },
  three: {
    after: hallway,
    entry: 'Three things that are not my word, and Signe Lindholm will hold the pen out again.',
    line: '“Three things that aren’t your word,” says Signe.',
    thought: (s) => [
      'Arithmetic',
      ['You have none. It is a big building, and she knocked on it quite hard.', 'You have one.', 'You have two. She will be keeping count as well.'][
        Math.min(2, s.proofs())
      ],
    ],
    choices: [...round, corner, leave],
  },
  // She initials every line he settles, as the incoming porter (6.7, 6.8).
  book: {
    after: hallway,
    minutes: 1,
    does: turn,
    entry: 'Signe Lindholm puts her initials beside every line I settle in the Night Book. She says one thing about each of them.',
    direction: (s) => s.leaf()?.direction ?? 'You hold the book open for her.',
    line: (s) => s.leaf()?.line ?? '“That’s the lot,” says Signe.',
    thought: (s) =>
      s.leaf()?.first
        ? ['Duty', '<i>S.L., incoming.</i> There has been one set of initials in that column for eleven years. It looks as if somebody else has come in.']
        : undefined,
    choices: [reply('Turn the page.', 'book', (s) => unsigned(s).length > 0), { ...corner, text: 'Close the book.' }, leave],
  },
  gauge: {
    after: hallway,
    entry: 'Signe Lindholm has seen the wedge under the boiler’s relief lever. She would like to know what happens when the man who checks it is off sick.',
    direction: 'She found the wedge before you had the door shut. She has not touched it. There is a place on it where somebody puts a thumb.',
    line: '“Who checks this?” Somebody does, you tell her. Every night, by the look of it. “And if he’s off sick?” She follows the pipes up with her eyes, one after another, as far as they go. “There’s six hundred flats stood on that,” says Signe.',
    thought: ['Attention', 'She has moved, while she was talking, so that you are nearer the door than she is.'],
    choices: [...round, ...wait, corner, leave],
  },
  // The copies are paid for. She thought they were all in.
  names: {
    after: hallway,
    entry: 'Six hundred flats, and forty-one of them lived in. Signe is going to put a correction under every door all the same.',
    line: '“Forty-one,” says Signe. “I’ve paid for six hundred.” She works it out. “That’s five hundred and fifty-nine people I’ve not got to convince.” She works it out again. “I’ll put one under every door anyway. Somebody’ll move in.”',
    choices: [...round, corner, leave],
  },
  mark: {
    after: hallway,
    morale: 1,
    minutes: 1,
    entry: 'I told Signe the ferry company has struck the mark off her sheet, and who it was that had to write it in.',
    line: '“Struck it,” says Signe. “Who did?” Ines Sundin, you tell her. On Platform Nine, with a ruler. She was the one who had to write it in. “<i>Ines</i> wrote it?” She has the pen half out of her pocket, and leaves it there. “She sent me a card that Christmas. It said, <i>Sorry about the weather.</i>” She does up her top button. “I thought, what weather?”',
    choices: [...round, corner, leave],
  },
  lamp: {
    after: hallway,
    minutes: 1,
    entry: 'Signe Lindholm is going to ask Ines Sundin to hold the 23:40 for me. Nine minutes, for a colleague.',
    line: '“Then Ines can show a green,” says Signe. “Nine minutes, she’ll hold a boat, for a colleague. It’s in the rules. She wrote half of them.” She looks you over, as far as the shoes. “I’ll ring her. I’ll say you’re one.”',
    choices: [...round, corner, leave],
  },
  // Who tells the building. She has already said it, and through a letter slot.
  copies: {
    after: hallway,
    learns: { loudspeaker: true },
    entry: 'The notices go out on every loudspeaker in the building at eleven, from the desk on ten. The correction could go out with them.',
    direction: 'She tips her head back to look at the loudspeaker in the ceiling.',
    line: (s) =>
      s.facts.reader === 'elias'
        ? '“Out of that?” Out of all of them, you tell her. “On a boat,” says Signe Lindholm, “that’s where we’d tell them.”'
        : '“Six hundred by morning, if my daughter’s press behaves.” She goes on looking at it. “What do they use that for?” Notices, you tell her. Eleven o’clock, from a desk on ten. “Every night?” Every night. “On a boat,” says Signe Lindholm, “that’s where we’d tell them.”',
    thought: (s) =>
      s.minutes() < quarter
        ? ['Duty', 'Ten is dark until the slip comes down, at a quarter to. After that it is a quarter of an hour, and then it is eleven.']
        : ['Duty', 'Notices to be read as recorded. It is a very short order. You have never looked at it closely.'],
    choices: [drill, aloud, leave],
  },
  drill: {
    after: hallway,
    minutes: 1,
    direction: 'You read it to her off the carbon. She hears it out with her eyes on the ceiling.',
    line: '“You’re reading it to <i>me</i>,” says Signe. “I was there. Read it to the one at the back who’s talking.” You read it again, to him. “Better.” She thinks. “You go quiet at the end. That’s the end they’ll want.”',
    thought: ['Composure', 'You know the end she means. It has your name in it.'],
    choices: [aloud, leave],
  },
  aloud: {
    after: hallway,
    line: (s) =>
      s.trust() < 3
        ? '“No.” She does not have to think. “I’ve said it. I said it through a letter slot, and I spelled it. It’s you they’ve not heard it from.”'
        : s.minutes() < quarter
          ? '“Ask me at a quarter to. It’s dark till then, that floor. I’ve the keys. I’ve not the bell.”'
          : minding(s)
            ? '“And who minds <i>him</i>?” says Signe. Along the landing Mr Lilja looks at the ceiling.'
            : '“I read the safety notice aloud every night for sixteen years. You say it, and then it’s been said. It isn’t difficult.” She puts the cap on the pen. ' +
              (s.room === 'radio' ? '“Which door?”' : '“Which floor?”'),
    thought: (s) =>
      reads(s)
        ? ['Composure', 'You would not have to stand there. You would not have to hear yourself. Say yes. Say it quickly.']
        : s.trust() < 3
          ? ['Instinct', 'She does not trust you with it yet. Bring her something better than your word.']
          : undefined,
    choices: [
      { ...leave, text: '“Ten. Eleven o’clock.”', to: 'gone', when: (s) => reads(s) && s.room !== 'radio' },
      { ...leave, text: '“The one with the red lamp. Eleven o’clock.”', to: 'gone', when: (s) => reads(s) && s.room === 'radio' },
      drill,
      leave,
    ],
  },
  // She is in the lift before he has thanked her.
  gone: {
    after: hallway,
    facts: { reader: 'signe' },
    aside: true,
    minutes: 1,
    entry: 'Signe Lindholm went up to ten to read the correction herself, at eleven, in the voice she used for the lifejackets.',
    line: (s) => (s.room === 'radio' ? '“I’ll find it,” says Signe.' : '“Ten,” says Signe.'),
    choices: [leave],
  },
  wool: {
    after: hallway,
    minutes: 1,
    take: ['scarf', 'mittens'],
    facts: { wool: 'signe' },
    aside: true,
    entry: 'I gave Signe her daughter’s things. She had been told they were lost.',
    direction: (s) =>
      s.flags.scarf && s.flags.mittens
        ? 'A scarlet scarf and two red mittens. You hold them out in both hands. She does not take them. She looks at them the way you look at somebody getting off a boat.'
        : s.flags.scarf
          ? 'You hold out the scarf. She does not take it at once. She finds the name tape first, without having to look for it.'
          : 'You hold out the mittens. She does not take them at once. She looks at the thumbs.',
    line: (s) =>
      (s.flags.scarf ? '“I sewed that on so it would come home.” ' : '“I knitted those on the night boat.” ') +
      'She has to put the pen down to hold ' +
      (s.flags.scarf && !s.flags.mittens ? 'it' : 'them') +
      '. “She came back to me with her hands in her pockets. Twenty minutes, she’d been gone. She said the lavatory, and that she’d left her things on the tram.” She turns the wool over. “Where were they?”',
    thought: ['Composure', 'You have been waiting eleven years to tell this woman something she does not know. Look at her first.'],
    choices: [
      reply('“In here. She was in here, skating.”', 'inside'),
      reply('“I think she’d like to tell you that herself.”', 'ask'),
    ],
  },
  pear: {
    after: hallway,
    minutes: 1,
    take: 'pear',
    facts: { fed: 'signe' },
    aside: true,
    entry: 'I gave Signe Lindholm the relief’s pear.',
    direction: 'You hold the saucer out in both hands, as instructed. She reads the sticking plaster before she looks at the pear.',
    line: '“For the door,” says Signe. “Which door?”',
    choices: [reply('“Yours.”', 'yours'), corner],
  },
  cider: {
    after: hallway,
    minutes: 1,
    trust: 1,
    learns: { signeCider: true },
    entry: 'Signe Lindholm has had her measure of the strike cider. She could smell it from the step.',
    direction: (s) =>
      (recipe.every(([id]) => s.met(id, 'cider')) ? 'There is one measure left in it. ' : '') +
      'She looks round for a glass. There is no glass, so she takes the jug by the ear and drinks from the neck, the way people do on boats.',
    line: '“Smoke,” says Signe. She looks into the neck of it. “And pears. I could <i>smell</i> that. I was stood on that step with my hand up, and I thought, somebody’s having a nice evening.”',
    choices: [reply('“It was for you. They laid it down for when you came.”', 'here'), corner],
  },
  here: {
    after: hallway,
    morale: 1,
    direction: 'She does not say anything for long enough that you look at your shoes. Then she pushes the cork home with the heel of her hand, and does up her top button.',
    line: '“Well,” says Signe Lindholm, to the jug. “Here I am.”',
    thought: ['Duty', 'She is reporting. It is eleven years late, and it is the right way to do it.'],
    choices: [reply('Tell her what is in it.', 'recipe', (s) => known(s).length > 0), corner],
  },
  recipe: {
    after: hallway,
    line: (s) => {
      const parts = known(s)
      const all = [...parts, 'a barrel']
      return (
        'You tell her. ' +
        all[0][0].toUpperCase() +
        all[0].slice(1) +
        (all.length > 2 ? ', ' + all.slice(1, -1).join(', ') : '') +
        ' and ' +
        all.at(-1) +
        '. “And smoke,” says Signe. “Whose was the smoke?” Everybody’s, you say. She thinks about it, with the jug held against her coat. “They went to a lot of trouble,” says Signe Lindholm.'
      )
    },
    choices: [corner],
  },
  yours: {
    after: hallway,
    line: 'You tell her. A man seven floors under the lobby picked out the best one on the tray that night and put it in the lift: for the lad on the side door, and for the relief when she came. “And when she didn’t?” He went on sending it, you say. She is quick at it. “That’s four thousand pears.” She looks up. “So who’s been having them?”',
    thought: ['Appetite', 'Mice. Say mice. A great many mice, working shifts.'],
    choices: [reply('“I have.”', 'mine'), reply('Say nothing.', 'crumb')],
  },
  mine: {
    after: hallway,
    line: '“Every night.” Every night, on twelve, standing up. She looks at you for long enough to count them. “Were they good?”',
    choices: [reply('“They were very good.”', 'halves')],
  },
  crumb: {
    after: hallway,
    line: '“You’ve a stalk on your lapel,” says Signe. You look. There is nothing on your lapel. “Eleven years,” she says. “Were they good?”',
    choices: [reply('“They were very good.”', 'halves')],
  },
  halves: {
    after: hallway,
    health: 1,
    trust: 1,
    entry: 'Signe Lindholm has had her pear. She cut it in two and gave me half.',
    direction: 'She has a knife on her key ring, the folding kind they have on boats. She halves it on the saucer, exactly, and turns the saucer round so that you get first pick.',
    line: '“Here. I’d not want to break your run.” She eats hers the way people eat on watch, quickly, and looking past you. “I’d had a cheese roll at four that day,” she says presently. “I’d have given my cap for this.”',
    thought: ['Arithmetic', 'A half, against four thousand and seventeen. It does not come out. She does not seem to be doing it as a sum.'],
    choices: [reply('“He says it’s a Conference. He says they keep.”', 'keep'), corner],
  },
  keep: {
    after: hallway,
    line: '“They don’t,” says Signe. “Not that long.” She wipes the knife and folds it. “Tell him it was a good one. And tell him it’s Lindholm. I expect he’s been calling me something else.”',
    choices: [corner],
  },
  inside: {
    after: hallway,
    learns: { signeKnows: true },
    entry: 'I told Signe her daughter was inside the tower on strike night, on the ice, while she stood on the step.',
    line: '“In here.” She looks at the wall as if it might open. “I’d my hand through a letter slot. I was spelling my name. And she was upstairs. <i>Skating.</i>” It takes you a moment to know what the sound is. Signe Lindholm is laughing, and has a mitten over her mouth to do it. “Was she any good?”',
    choices: [
      reply('“Good enough for a register, a coat peg and a mark in the ice.”', 'good'),
      reply('“There’s a woman on fifty-four who has spent six years trying to finish what she started.”', 'good', (s) => s.met('liv', 'mark') && !s.facts.figure),
      reply('“There’s a woman on fifty-four who finished it for her tonight. Six years, it took her.”', 'good', (s) => !!s.facts.figure),
    ],
  },
  good: {
    after: hallway,
    trust: 1,
    line: '“She could have told me.” She has stopped laughing. “She was eight. She’ll have thought there was a door she should have found.” She folds the wool up small and undoes one button of the uniform and puts it inside. “I’ll ring her when I’m off. I’ll say I’ve found her things. That’s all I’ll say.”',
    thought: ['Memory', 'A woman who counts lifejackets for a living, and she has just put one back.'],
    choices: [corner],
  },
  ask: {
    after: hallway,
    trust: 2,
    learns: { signeKnows: true },
    entry: 'I gave Signe her daughter’s things and did not say where they had been. She is going to ask Liv.',
    direction: 'You do not say anything else. It is not like you, and she notices.',
    line: (s) =>
      s.flags.mittens
        ? '“This is darned,” says Signe. She has her thumb through the mitten’s thumb. “In orange. I don’t own any orange wool.” She looks at you for a good while, and then at the ceiling, and all the floors above it. “Somebody was looking after her.” She undoes a button and puts them inside the uniform. “All right. I’ll ask.”'
        : '“This has been brushed,” says Signe. She lays it along her sleeve, and the nap lies down all one way. “Not once. Somebody’s brushed this every week.” She looks at you for a good while, and then at the ceiling, and all the floors above it. She undoes a button and puts it inside the uniform. “All right. I’ll ask.”',
    thought: (s) =>
      s.facts.hire === 'liv'
        ? ['Instinct', 'There is a young woman beside a stopped press in Gothenburg who has not gone to bed. It is going to be a long call.']
        : ['Instinct', 'You had the answer in your mouth, and you held the door for somebody else. Write that down.'],
    choices: [corner],
  },
  other: {
    after: hallway,
    take: ['scarf', 'mittens'],
    entry: 'I found the rest of Liv’s things, and Signe has them.',
    direction: 'You hold out what you have.',
    line: '“There was a hat,” says Signe. She has the rest of it under her arm already. “Don’t tell me you’ve got the hat.” You have not got the hat. “No,” she says. “That one <i>was</i> the tram.”',
    choices: [corner],
  },
  alley: {
    after: 'corner',
    learns: { manAtCorner: true },
    minutes: 2,
    entry:
      'At five past midnight on strike night an old man in a porter’s coat was standing at the corner of the alley. He told Signe he had seen, and that he would put it right. She wrote to the union about him. The letter came back.',
    direction: (s) =>
      s.room === 'boiler'
        ? quiet(s)
          ? 'She counts the doors first. There is one. She shuts it, and comes and stands close enough not to have to raise her voice.'
          : 'She counts the doors first. There is one. Then she comes and stands close enough to be heard, with the noise at her back.'
        : s.facts.signe === 'lift'
          ? 'She keeps her thumb on the button that holds them shut, and waits until she has stopped hearing anybody.'
          : s.facts.signe === 'lobby'
            ? 'She goes round to the far end of the sofa, away from the desk, and keeps her voice down.'
            : watching(s)
              ? 'She goes as far as the lift, and stands where she can still see what Mr Lilja is doing.'
              : 'She waits until the last footstep has gone wherever it was going.',
    line: (s) =>
      '“There is one part of that night I have never been able to place. Five past midnight. I was still in the alley, because I had nowhere to take it. An old man in a porter’s coat was standing at the corner. He said he had seen. He said I should go home, and that he would see it put right.” ' +
      (s.room === 'boiler' ? 'She watches the needle.' : 'She looks at the pen.') +
      ' “I waited for a letter. Then I wrote one. It came back. There was no union left to open it.”',
    choices: [corner],
  },
  corner: {
    // About the sofa is for when he comes up to her, and is not said twice.
    line: (s) =>
      s.facts.signe === 'lobby' && !s.opening()
        ? '“Well?”'
        : s.visited('heard')
        ? '“Go on. You’ve a round to finish, and so have I.”'
        : s.has('union-letter')
          ? '“It has waited eleven years. It can wait for a lift.”'
          : stands('“Well?”')(s),
    choices: [
      ...round,
      ...spread,
      pear,
      nip,
      wool,
      other,
      reply('“That was my father.”', 'father', (s) => s.visited('alley') && s.knows.corner && !s.visited('father')),
      {
        text: 'An old man, in a porter’s coat. Think.',
        to: 'collar',
        when: (s) => s.visited('alley') && !s.knows.corner && !s.checked('coat'),
        check: {
          id: 'coat',
          stat: 'morale',
          difficulty: 13,
          miss: 'blank',
          voice: 'Observation',
          mods: [
            [+2, 'You know whose name is in the collar', (s) => s.knows.collar],
            [+1, 'A keeper on four frames of film, with your walk', (s) => s.knows.arvidAlive],
            [+1, 'He left the fire at twenty to and came back grey', (s) => s.knows.hollow],
          ],
        },
      },
      reply('“You still have the letter.”', 'returned', (s) => s.visited('alley') && !s.visited('returned')),
      tape,
      fake,
      confess,
      listened,
      bread,
      again,
      count,
      ...wait,
      dawn,
      reply(
        '“The union has read your letter. It is minuted that you were there.”',
        'heard',
        (s) => s.knows.unionHeard && !s.visited('heard'),
      ),
      leave,
    ],
  },
  collar: {
    after: 'corner',
    result: 'coat',
    learns: { corner: true },
    entry: 'The old man at the corner was wearing the coat I am wearing now. It was my father who told Signe he had seen.',
    line: 'The coat on your back is a size too broad in the shoulder. It was issued thirty years before it was issued to you. In all that time the tower has had one old man with a porter’s coat to stand in.',
    thought: ['Observation', 'He stood where he could see the side door and could not be seen from it. He was not passing. He had come to watch.'],
    choices: [reply('“That was my father.”', 'father')],
  },
  blank: {
    after: 'corner',
    result: 'coat',
    line: 'An old man in a porter’s coat. The tower has had a great many porters. You have nothing to give her.',
    thought: ['Duty', 'It is not in the log.'],
    choices: [corner],
  },
  father: {
    after: 'corner',
    minutes: 1,
    direction: 'She does not move for the length of time it takes a lift to pass a floor.',
    line: '“The strike leader.” She says it flatly, the way she would read a list on a ship. “He stood up in front of thirty-four people and vouched for you. Then he stood at the corner and watched. And at midnight he let every one of them lose, sooner than say your name.”',
    choices: [...answers, sorry(reply('“I’m sorry.”', 'sorry'))],
  },
  sorry: {
    after: 'father',
    line: (s) => (forgiven(s) ? '“You’ve had yours. He can send his own.”' : '“He can send his own.”'),
    choices: answers,
  },
  straight: {
    after: 'corner',
    trust: 1,
    learns: { toldSigne: true },
    entry: 'I told Signe who the man at the corner was, and did not defend him or myself.',
    line: '“Then I waited eleven years for a letter from a man who was writing to somebody else.” It is nearly a laugh. “He told me he would put it right, and took a boat. You told me nothing, and you’re standing here.” She puts her cap straight. “Whether his name goes on the correction is mine to decide. Not tonight.”',
    choices: [corner],
  },
  defence: {
    after: 'corner',
    trust: -1,
    line: '“Don’t.” Quite quietly. “I have had eleven years of people being understandable.”',
    thought: ['Composure', 'That was the wrong coat to put on it.'],
    choices: [corner],
  },
  bread: {
    after: hallway,
    flags: { listened: true },
    line: (s) =>
      (forgiven(s) ? '“I said I’d keep it to myself.” She looks at it a moment longer. ' : '“I’ve been trying not to say anything.” She gives it up. ') +
      '“It looks like a loaf of bread having a difficult winter.”',
    direction: (s) =>
      ['fabricated', 'unchanged'].includes(s.facts.strikeReport) && !s.knows.corroborated
        ? 'Nobody laughs. It is a good one, all the same.'
        : 'You laugh. It startles you both.',
    choices: [...wait, more, leave],
  },
  returned: {
    after: 'corner',
    give: 'union-letter',
    minutes: 1,
    entry: 'Signe gave me her letter to the union, returned unopened. If there is anybody left it belongs to, I am to give it to them.',
    direction: 'She takes an envelope out of the lining of her cap. Nobody has ever opened it.',
    line: '“<i>The Committee, Tower Staff Union.</i> Stamped NO SUCH BODY and sent back to me.” She holds it out, and does not let go of it at once. “You’re not to read it. If there is anybody left it belongs to, give it to them. If there isn’t, bring it back.”',
    thought: (s) =>
      s.knows.strikeOpen
        ? ['Arithmetic', 'One member, on lane four. A union of one is still somebody to sign for the post.', 1]
        : ['Arithmetic', 'A union with nobody in it. Somebody in this building will be keeping a count.', 1],
    choices: [corner],
  },
  heard: {
    after: 'corner',
    morale: 1,
    entry: 'I told Signe the union had minuted that she was there.',
    line: (s) =>
      '“Minuted.” She says the word over. “On the back of a score card, by a man in a bowling shirt. That is still more of a hearing than the ferry company gave me.”' +
      (s.wearing('committee-button')
        ? ' She looks at your lapel. “And he has pinned that on you. Then you’ve a meeting to get to. It’s at a door.”'
        : ''),
    choices: [corner],
  },
}

export const signe = {
  id: 'signe',
  name: 'Signe Lindholm',
  role: 'Relief porter',
  portrait: '/signe.png',
  title: 'The night she knocked',
  start: 'hello',
  nodes,
}
