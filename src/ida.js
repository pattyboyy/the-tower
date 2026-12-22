import { bell, willGoRound } from './locks.js'
import { notYet, sorry } from './habits.js'

// Ida Vale is on the quay all night and never comes in. He hears her twice:
// down the telephone, once, for two minutes, and at the rail, if he gets there.
// She asks three things, and each is answered by what he has already done.
const say = (text, to, when) => ({ text, to, when })
const her = 'Ida Vale'

// What he has had to eat since a quarter past ten.
const cake = (s) => s.saw('fridge')
const popcorn = (s) => s.met('vera', 'sit')
const half = (s) => s.met('signe', 'halves')
const cocoa = (s) => !!s.knows.eaten?.includes('cocoa')
// The breakfast on B7, or a pear that was picked for somebody else.
const theirs = (s) => s.met('toast', 'ate') || !!s.knows.eaten?.includes('pear')
const fasting = (s) => ![cake, popcorn, half, cocoa, theirs].some((ate) => ate(s))

// Until somebody has told him where she is there is nobody he would ring.
const placed = (s) =>
  !!s.knows.hut ||
  // The harbour is in the window on six, and she is in the harbour.
  ['struck', 'tables'].includes(s.facts.view) ||
  s.saw('piano') || s.saw('bed') || !!s.knows.ida || !!s.knows.anniversary || s.met('signe', 'ida') || s.met('rolf', 'hello')
const late = (s) => s.minutes() >= bell
const boarded = (s) => !s.met('sidedoor', 'prised') && !s.met('sidedoor', 'off')
const wood = (s) => (boarded(s) ? 'the boards on the side door' : 'the side door')
const topics = ['tickets', 'piano', 'truth', 'part', 'corner', 'island', 'inside', 'without']
const spoken = (s) => topics.filter((key) => s.visited(key)).length
const talking = (s) => spoken(s) < 3 && !s.visited('corner')
const topic = (text, to, when) => say(text, to, (s) => talking(s) && !s.visited(to) && (!when || when(s)))
const line = say('“Something else.”', 'line')
const eaten = [
  say('“There was cake.”', 'cake', cake),
  say('“Half a pear.”', 'pear', half),
  say('“A woman in the cinema gave me popcorn.”', 'popcorn', popcorn),
  say('“Something that wasn’t mine.”', 'theirs', theirs),
  say('“Cocoa.”', 'cocoa', cocoa),
  say('“Nothing yet.”', 'nothing', fasting),
]
const badge = (s) => [
  'Memory',
  'You had wedged the flap with it that night, to hold it open. ' +
    (s.passed('bed')
      ? 'You found it under her bed this evening, and took it for something you had lost.'
      : 'You told them you had lost it, and they took it out of your wages.'),
]
const known = '“I know,” says Ida. You wait for the rest of that. “I took your badge out of the letter box on my way home.”'
const knew = 'I told Ida what I did at the side door. She has known since that night. She took my badge out of the letter box on her way home.'
const back = { text: 'Put the receiver back on its cradle.', leave: true }
const heard = (s) => [
  ['Magnus Falk', '“Two minutes,” says Magnus Falk, along the desk, and writes it down. He has had to rule a column for it.'],
  ...(s.signe() ? [['Signe Lindholm', '“Is she still sat on it?” says Signe, over your head.']] : []),
]

export const hut = {
  id: 'hut',
  room: 'lobby',
  name: 'The desk telephone',
  role: 'Outside line',
  title: 'One call nightly',
  mark: [569, 553],
  at: [566, 652, 0],
  radius: 15,
  when: (s) => !s.facts.night,
  start: 'desk',
  nodes: {
    desk: {
      direction: (s) =>
        s.knows.rang ? undefined : 'A black telephone at your end of the desk, with a dial. Magnus Falk has the other one, the one that rings.',
      line: (s) =>
        s.knows.rang
          ? 'The receiver is on its cradle. That was tonight’s.'
          : 'There is a brass plate under the dial. ONE OUTSIDE CALL NIGHTLY, TWO MINUTES, FOR THE USE OF THE PORTER. You polish it on Thursdays.',
      thought: (s) =>
        s.knows.rang ? undefined : ['Arithmetic', 'One a night. You are owed four thousand and seventeen of them, and they do not carry over.'],
      choices: [
        say('Lift it, and ask for the ticket hut on the quay.', 'lift', (s) => placed(s) && !s.knows.rang && !late(s)),
        say('Lift it, and ask for the ticket hut on the quay.', 'empty', (s) => placed(s) && !s.knows.rang && late(s)),
        say('Lift it.', 'tone', (s) => !placed(s) && !s.knows.rang),
        { text: 'Leave it on its cradle', leave: true },
      ],
    },
    tone: {
      after: 'desk',
      line: 'It hums. It is a very patient noise, and it would like a number.',
      thought: ['Composure', 'Everybody you know is inside the building.'],
      choices: [say('Put it down.', 'desk')],
    },
    // 23:39. The boat is in, and nobody sells tickets in a hut any more.
    empty: {
      after: 'desk',
      direction: (s) => 'You hear it ring twice over: in the receiver, and a moment after, much smaller, through ' + wood(s) + '.',
      line: 'It goes on ringing. Everybody who was in the hut has gone out to hold a rope.',
      thought: ['Arithmetic', 'Thirty yards. The wire goes round by the exchange, and that is four miles.'],
      choices: [say('Put it down.', 'desk')],
    },
    lift: {
      after: 'desk',
      direction: (s) => 'You hear it ring twice over: in the receiver, and a moment after, much smaller, through ' + wood(s) + '.',
      line: 'It is answered on the fourth ring. By then you have had time to think of putting it down.',
      others: [
        [
          'The man at the hut',
          '“Ferry. Ticket hut.” A chair. “If it’s about the twenty-three forty, she’s running. I’ve only the one passenger, and she says she’s waiting.”',
        ],
      ],
      choices: [
        say('“This is the night porter, at the tower.”', 'porter'),
        say('“This is her brother.”', 'brother'),
        say('“Has she a suitcase?”', 'case'),
      ],
    },
    case: {
      after: 'desk',
      speaker: 'The man at the hut',
      line: '“She’s on it. I did offer her the chair.” He turns away from the receiver. “It’s somebody asking after your case, miss.” He listens. “She says who wants it.”',
      choices: [say('“The night porter.”', 'porter'), say('“Her brother.”', 'brother')],
    },
    porter: {
      after: 'desk',
      speaker: 'The man at the hut',
      line: '“It’s a porter, miss,” he says, away from the receiver. Somebody says something, some way off. He comes back. “She says she can manage, thank you.”',
      thought: ['Composure', 'That was a joke. You are nearly sure whose.'],
      choices: [say('“Tell her it’s Eli.”', 'ida')],
    },
    brother: {
      after: 'desk',
      speaker: 'The man at the hut',
      line: '“It’s your brother, miss.” A pause. “She says which one.” Somebody out there is laughing. “She told me she’d only the one,” says the man at the hut. “Mind the hatch.”',
      choices: [say('“Ida?”', 'ida')],
    },
    ida: {
      after: 'desk',
      speaker: her,
      learns: { rang: true },
      minutes: 2,
      entry: 'I rang the ticket hut from my own desk. Ida is on the quay, sitting on the suitcase to keep it shut. She asked what I had had to eat.',
      direction: 'The receiver goes out through a hatch, on a long cord. Wind, and then somebody breathing whom you have known all her life.',
      line: '“Don’t make me laugh,” says Ida. “I’m on the suitcase. If I stand up it’ll open.” She gets the receiver round to her other ear. “What have you had to eat?”',
      thought: ['Instinct', 'There is something she has not asked. You can hear the place where it would go.'],
      choices: [...eaten, say('“I’m on duty.”', 'duty')],
    },
    duty: {
      after: 'desk',
      speaker: her,
      line: '“I know you’re on duty,” says Ida. “That isn’t food.”',
      choices: eaten,
    },
    cake: {
      after: 'desk',
      speaker: her,
      line: '“Standing up,” says Ida, “with the door open.” You do not say anything. “Good. That’s the last of it. I’ve cleaned that fridge out.”',
      thought: ['Composure', 'Nobody cleans out a refrigerator for one night.'],
      choices: [say('Say nothing about the refrigerator.', 'line')],
    },
    pear: {
      after: 'desk',
      speaker: her,
      line: '“Who had the other half?” says Ida. You tell her. “And did she turn the plate round, so you got first pick?” She did, you say. “She’s done that to me with a cheese roll,” says Ida.',
      thought: ['Observation', 'They know each other well enough for a cheese roll. She has not told you that before. You have not asked.'],
      choices: [say('“You’ve been seeing her.”', 'friends'), say('Leave it at that.', 'line')],
    },
    friends: {
      after: 'desk',
      speaker: her,
      line: '“I’ve been buying tickets off her,” says Ida. “You get talking.”',
      choices: [say('Leave it at that.', 'line')],
    },
    popcorn: {
      after: 'desk',
      speaker: her,
      line: '“Popcorn,” says Ida. She passes this on to somebody. “He’s had popcorn.”',
      others: [['The man at the hut', 'A drawer opens. “I’ve a bun here,” says the man at the hut. “Tell him I’ve a bun.”']],
      choices: [say('“Thank him.”', 'line')],
    },
    theirs: {
      after: 'desk',
      speaker: her,
      line: '“Was it any good?” says Ida. It was, you tell her. “Then it was yours by the end of it,” says Ida.',
      choices: [say('Leave it at that.', 'line')],
    },
    cocoa: {
      after: 'desk',
      speaker: her,
      line: '“That’s a drink,” says Ida.',
      choices: [say('“It had a skin on it.”', 'line')],
    },
    nothing: {
      after: 'desk',
      speaker: her,
      line: '“It’s in the fridge, Eli. It’s got a note on it.” She waits. “It’s got a magnet on it. The magnet’s a boat.”',
      choices: [say('“I’ll look.”', 'line')],
    },
    // Three things will go into two minutes, or one large one.
    line: {
      after: 'desk',
      speaker: her,
      line: (s) =>
        !talking(s)
          ? '“He’d like it back,” says Ida.'
          : [
              '“Go on, then,” says Ida. “It’s his telephone.”',
              '“What else?” says Ida.',
              'A ship’s bell goes, on the quay: in the receiver, and through ' + wood(s) + '. “You’ll have to be quick,” says Ida.',
            ][spoken(s)],
      others: (s) => (talking(s) || s.visited('corner') ? undefined : [['The man at the hut', '“That’s two minutes, miss,” he says, a long way from the receiver.']]),
      choices: [
        topic('“I’ve got both the tickets.”', 'tickets', (s) => s.has('tickets')),
        topic('“Have you got your ticket?”', 'piano', (s) => !s.has('tickets')),
        topic('“She knocked, that night. I heard her, and I kept the door shut.”', 'truth', (s) => s.met('signe', 'statement') && !s.visited('part')),
        topic('“That night. The relief didn’t fail to appear.”', 'part', (s) => s.met('signe', 'statement') && !s.visited('truth')),
        topic('“Father was at the corner. He watched me not open it.”', 'corner', (s) => s.knows.corner),
        topic('“He’s alive. He’s keeping a light.”', 'island', (s) => s.knows.arvidAlive),
        topic('“Come back in. It’s cold.”', 'inside'),
        topic('“Will you go without me?”', 'without'),
        say('“I’ll be there.”', 'promise'),
        notYet(say('“I’ll see if I can get away.”', 'maybe')),
      ],
    },
    tickets: {
      after: 'desk',
      speaker: her,
      line: '“I know you have. I can’t get on without you.” The wind gets into the receiver, and out again. “I did that on purpose.”',
      thought: ['Arithmetic', 'Two tickets, and she has put both of them in the pocket of a man who does not go out.'],
      choices: [line, say('“I’ll be there.”', 'promise')],
    },
    piano: {
      after: 'desk',
      speaker: her,
      line: '“Haven’t you been in the piano?” It is shut, you tell her. “It’s three notes, Eli. They’re where you sit of an evening.” She breathes out. “They’re both in there. I can’t get on without you. I did that on purpose.”',
      thought: ['Memory', 'The table. The television. The window with the rain on it.'],
      choices: [line, say('“I’ll be there.”', 'promise')],
    },
    // He says it before she does, and that is worth something to him.
    truth: {
      after: 'desk',
      hush: true,
      speaker: her,
      morale: 1,
      entry: knew,
      line: known,
      thought: badge,
      choices: [say('“You never said.”', 'said'), line],
    },
    part: {
      after: 'desk',
      hush: true,
      speaker: her,
      line: '“No,” says Ida. “She knocked. I heard it from the piano.” She lets you have some of the two minutes to yourself. “Was there any more of that?”',
      choices: [say('“I kept the door shut.”', 'admitted'), say('“No.”', 'line')],
    },
    admitted: {
      after: 'desk',
      hush: true,
      speaker: her,
      entry: knew,
      line: known,
      thought: badge,
      choices: [say('“You never said.”', 'said'), line],
    },
    said: {
      after: 'desk',
      hush: true,
      speaker: her,
      line: '“I did,” says Ida. “I bought two tickets. Eleven times.”',
      thought: ['Instinct', 'She has been saying it for eleven years in the only language you speak. It has a stub.'],
      choices: [line],
    },
    // She has always known where he went.
    corner: {
      after: 'desk',
      hush: true,
      speaker: her,
      entry: 'I told Ida where our father was standing that night. She has always known where he went. He had never told her why.',
      direction: 'Nothing. The wind goes across the mouthpiece. It goes on for so long that you begin, from habit, to count it.',
      line: '“He never told me that,” says Ida.',
      others: [['The man at the hut', '“Two minutes, miss,” he says. He does not say it very loudly.']],
      choices: [say('“I’ll be there.”', 'promise'), notYet(say('“I’ll see if I can get away.”', 'maybe'))],
    },
    island: {
      after: 'desk',
      hush: true,
      speaker: her,
      entry: 'Ida has always known that our father is on the island. It is where the boat goes.',
      line: '“I know where he is, Eli,” says Ida. “What did you think the boat was for?”',
      thought: ['Composure', 'You had thought that it was for leaving.'],
      choices: [line],
    },
    inside: {
      after: 'desk',
      speaker: her,
      line: '“No,” says Ida, quite kindly. “I’ve come back in ten times.”',
      thought: ['Memory', 'The lobby, after midnight, once a year. A grey coat with the collar up, going past the desk to the lift. You wrote down the time.'],
      choices: [line],
    },
    without: {
      after: 'desk',
      speaker: her,
      line: '“I’ve the price of a single on me,” says Ida. She says it the way you would mention a spare key. “I counted it before I came out.”',
      thought: ['Arithmetic', 'She cannot get on without a ticket. She can get on without yours.'],
      choices: [line, say('“I’ll be there.”', 'promise')],
    },
    promise: {
      after: 'desk',
      speaker: her,
      line: '“Don’t tell me,” says Ida. “I’ll only sit here believing it.” Then: “Have something hot.” The receiver goes back in through the hatch, the whole length of its cord.',
      others: heard,
      choices: [back],
    },
    maybe: {
      after: 'desk',
      speaker: her,
      line: '“Is that a yes, in porter?” says Ida. It is not, and you both know that. “Have something hot,” she says. The receiver goes back in through the hatch, the whole length of its cord.',
      others: heard,
      choices: [back],
    },
  },
}

// The rail. It is on the far side of the side door, or at the bottom of an iron
// stair if he came over the roofs, or an hour before the boat (9.2). It opens
// from the card that ends the night, and it cannot be failed.
const early = (s) => s.facts.night === 'hour-early'
const over = (s) => s.facts.night === 'roofs'
export const signedFor = (s) => s.facts.night === 'side-door' && (s.met('sidedoor', 'open') || s.met('sidedoor', 'written'))
const hers = (s) => s.facts.nightKeys === 'signe'
// She went round to knock at twenty to, and he has gone over her head.
export const onStep = (s) => over(s) && hers(s) && (!!s.facts.signeOutside || s.trust() >= 4)
// He is out an hour early, and at half past she comes round to be let in.
export const comesRound = (s) => early(s) && hers(s) && s.trust() >= 4
const told = (s) => s.met('hut', 'truth') || s.met('hut', 'admitted')
// He knows where the first badge went.
const another = (s) => told(s) || s.facts.rail === 'door' || s.passed('bed')
const heardKnock = (s) => s.met('signe', 'statement') || s.proofs() > 0
const torn = (s) => !!s.knows.ticketSpent && !s.met('sylvia', 'clip')
const look = [
  { text: 'Look at the boat.', to: 'mamma', when: (s) => !early(s) },
  { text: 'Look at the water.', to: 'mamma', when: early },
]
const three = say('“That’s three.”', 'yours')
const up = [
  { text: 'Go with her to the gangway.', to: 'gangway', when: (s) => !early(s) },
  { text: 'Wait with her.', to: 'wait', when: early },
]
const paid = '“Not the kind you can hand back,” you hear her say, at the hatch. “The kind you can’t.” She comes back with two, and takes her suitcase back, and puts one of them in your hand.'
const asksEaten = [[her, '“Did you eat?” says Ida.']]
const supper = [
  say('“There was cake.”', 'cake', (s) => cake(s) && !s.met('hut', 'cake')),
  say('“Half a pear.”', 'pear', (s) => half(s) && !s.met('hut', 'pear')),
  say('“Popcorn.”', 'popcorn', (s) => popcorn(s) && !s.met('hut', 'popcorn')),
  say('“Something that wasn’t mine.”', 'theirs', (s) => theirs(s) && !s.met('hut', 'theirs')),
  say('“Cocoa.”', 'cocoa', (s) => cocoa(s) && !s.met('hut', 'cocoa')),
  say('“I told you. On the telephone.”', 'again', (s) => ['cake', 'pear', 'popcorn', 'theirs', 'cocoa'].some((ate) => s.met('hut', ate))),
  say('“No.”', 'bun', fasting),
]
// The bun is from the hut, and there is only the one.
const asksKeys = [[her, '“Who has the keys?”']]
const bun = 'She has a bun in her pocket, in a piece of paper, and now you have it. “It’s his,” says Ida. “From the hut. Don’t say anything, he thinks I ate it.”'
const bunned = (line) => ({ health: 1, line: line + ' ' + bun, others: asksKeys, choices: keys() })
export const things = [
  say('“I heard her knock. I kept the door shut.”', 'door', (s) => heardKnock(s) && !told(s)),
  say('“Father was at the corner. He watched me not do it.”', 'corner', (s) => s.knows.corner && !s.met('hut', 'corner')),
  say('“He wrote it down. He saw my shoes.”', 'shoes', (s) => s.knows.letter),
  say('“There wasn’t a manager. It was me.”', 'manager', (s) => s.knows.post),
  say('“There’s nobody in the chair on twelve.”', 'chair', (s) => s.knows.chair && !s.knows.post),
  say('“They gave me the badge because of the name.”', 'name', (s) => s.knows.whyAVale),
  say('“Father’s alive. He keeps the light.”', 'light', (s) => s.knows.arvidAlive && !s.met('hut', 'island')),
  say('“You kept a table. Every year.”', 'table', (s) => s.knows.tablenine || s.knows.anniversary),
  say('Hum it. C, E, G.', 'hum', (s) => s.saw('piano') && !s.knows.answered && !s.worn('high-c')),
  say('Hum it. All four of them.', 'four', (s) => s.knows.answered || s.worn('high-c')),
  sorry(say('“I’m sorry.”', 'sorry')),
  notYet(say('“It’ll keep.”', 'keep')),
]

export const ida = {
  id: 'ida',
  name: her,
  role: 'Sister',
  title: 'On the quay',
  // Nothing in his own head is announced out here.
  hush: true,
  start: 'rail',
  nodes: {
    rail: {
      direction: (s) =>
        early(s)
          ? 'You sit down beside her. The lid gives, and she puts a hand on your sleeve. “Both sides at once,” says Ida, “or it goes. One, two.”'
          : over(s)
            ? 'An iron stair down from the quay station, and at the bottom of it the boat, with every light on. Malte Engman goes up the gangway ahead of you with his ticket already out.'
            : 'It is thirty yards. For eleven years you have had it down as a good deal more.',
      line: (s) =>
        early(s)
          ? '“You’re early,” says Ida. She has to look at the word from both sides. “I don’t know that I’ve anything ready.”'
          : over(s)
            ? 'She is at the rail in her grey coat, with one foot up on the suitcase, looking the other way. “I was watching the wrong door,” says Ida.'
            : 'She is at the rail in her grey coat, with one foot up on the suitcase. “I saw it open,” says Ida. “It makes a shape on the ground, the light. I’d no idea.”',
      thought: ['Memory', 'You had something ready to say. It was about the time.'],
      choices: [
        say('Give her her ticket.', 'ticket', (s) => s.has('tickets')),
        say('Look at her hand. She is holding it out.', 'none', (s) => !s.has('tickets')),
      ],
    },
    ticket: {
      direction: (s) =>
        s.knows.ticketSpent ? 'She takes it by the edges, and turns it over.' : 'She takes it by the edges. She has bought a good many of them, and never been given one.',
      line: (s) =>
        !s.knows.ticketSpent
          ? '“He’d still give us the money for these,” says Ida. She does not look round at the hut. “Right up to when the rope’s off. I always thought that was the clever thing about them.” She puts it in her glove.'
          : torn(s)
            ? '“Where’s the end of it?” says Ida. You tore it off, you tell her. “<i>You</i> tore it off,” says Ida. She puts what there is of it in her glove, and does the glove up.'
            : '“There’s a hole in it,” says Ida. You had it clipped, you tell her. “They don’t take them back with a hole in,” says Ida. You tell her that you know. She puts it in her glove, and does the glove up.',
      thought: (s) =>
        s.knows.ticketSpent ? undefined : ['Arithmetic', 'Eleven pairs. She has never once found out what happens to the end of one.'],
      others: asksEaten,
      choices: supper,
    },
    // The piano is still shut, and they are both still in it.
    none: {
      line: (s) =>
        s.met('hut', 'piano')
          ? '“You’ve not got them,” says Ida. It was shut, you tell her. “I <i>told</i> you. It’s three notes.” She takes the hand back, and looks at you for some time. “Eli. What did you come out for, then?”'
          : '“You’ve not got them,” says Ida. Got what, you ask her. She takes the hand back, and looks at you for some time. “You didn’t go in the piano,” she says. “Eli. What did you come out for, then?”',
      choices: [
        say('“You.”', 'you'),
        say('“It was open.”', 'open', (s) => !over(s)),
        say('“There was a seat.”', 'open', over),
      ],
    },
    you: {
      direction: 'She gives you the suitcase to hold shut, and goes over to the hut, and has to come back to you for the difference.',
      line: paid,
      thought: ['Arithmetic', 'Twelve pairs, then. One of them is still in a piano.'],
      others: asksEaten,
      choices: supper,
    },
    open: {
      direction: (s) =>
        (over(s) ? '“There was a <i>seat</i>,” says Ida.' : '“It was <i>open</i>,” says Ida.') +
        ' She tries it again, to see if it gets any better, and it does. She gives you the suitcase to hold shut, and goes over to the hut.',
      line: paid,
      thought: ['Arithmetic', 'Twelve pairs, then. One of them is still in a piano.'],
      others: asksEaten,
      choices: supper,
    },
    cake: {
      line: '“Was it dry?” says Ida. It was not, you tell her. “It was dry,” says Ida. “I left it in. I was looking for my gloves.”',
      others: asksKeys,
      choices: keys(),
    },
    pear: {
      line: '“Who had the other half?” says Ida. You tell her. “And did she turn the plate round, so you got first pick?” She did, you say. “She’s done that to me with a cheese roll,” says Ida.',
      others: asksKeys,
      choices: keys(),
    },
    theirs: {
      line: '“Was it any good?” says Ida. It was, you tell her. “Then it was yours by the end of it,” says Ida.',
      others: asksKeys,
      choices: keys(),
    },
    again: bunned('“That was on the telephone,” says Ida.'),
    popcorn: bunned('“That’s mostly air,” says Ida.'),
    cocoa: bunned('“That’s a drink,” says Ida.'),
    bun: bunned('“No,” says Ida.'),
    // Who has the keys. There is only ever one true answer to this.
    signed: {
      line: '“With a time?” says Ida. With a time, you tell her. She looks across at the door. It is still open, and somebody in a ferry cap is going to and fro in the light of it with an armful of boards. “She said she’d get that off you if it took her all night,” says Ida.',
      choices: [say('“You sent her.”', 'sent'), ...look],
    },
    already: {
      line: '“How did she get in?” says Ida. Through the front, you tell her. She walked in. “All that time,” says Ida, “with a card and a cap, and there’s a door at the <i>front</i>.” She starts to laugh, and has to put her other foot on the suitcase.',
      choices: [say('“You sent her.”', 'sent'), ...look],
    },
    crept: {
      line: '“Does she know you’re out here?” says Ida. You did not say anything to her, you tell her. “Does anybody?” You think about it. “Eli,” says Ida. “You haven’t crept out.”',
      thought: ['Composure', 'You have crept out.'],
      choices: [say('“You sent her.”', 'sent'), ...look],
    },
    sent: {
      entry: 'Ida paid Signe Lindholm for the one night. The rest of it is Signe’s own.',
      line: '“I paid for the one night,” says Ida. “The rest of it’s hers. I think she’d have done it for the tram fare.”',
      // In the hallway she told him so herself, if he asked about the metronome.
      thought: (s) =>
        s.met('signe', 'metronome')
          ? undefined
          : s.saw('piano')
            ? ['Memory', '“You can leave the keys with the new porter.” You had wondered who had taken one on.']
            : ['Memory', 'A woman with a brass pen, at your sister’s door, on the one night of the year. You had put it down to the agency.'],
      choices: look,
    },
    mine: {
      direction: 'You take them out of your coat. There are a good many of them, and they have been making a noise the whole way across.',
      line: (s) =>
        '“All of them?” says Ida. All of them, you tell her. She looks up at it, behind you, as far as it goes. “So who’s got the building?” ' +
        (s.knows.fortyOne ? 'Forty-one flats, you say. That is who is in it. “That isn’t what I asked,” says Ida.' : 'Nobody, you tell her. You have not used the word about it before.'),
      others: (s) =>
        s.facts.nightKeys === 'elias' && !early(s)
          ? [['Signe Lindholm', '“Don’t look at me,” says Signe Lindholm, from the top of the gangway. “I’ve the return.”']]
          : undefined,
      choices: [say('Put them down on the hatch of the ticket hut.', 'hatch'), say('Put them back in your coat.', 'coat')],
    },
    hatch: {
      facts: { theRing: 'hut' },
      aside: true,
      entry: 'I left the night keys at the ticket hut. Somebody will ring for them.',
      speaker: 'The man at the hut',
      line: '“What’s this?” says the man at the hut. It is the night keys, you tell him. He reads one or two of the labels. “What do I do with them?”',
      others: [[her, '“Somebody’ll ring up,” says Ida, “and ask if you’ve found a building.”']],
      choices: look,
    },
    coat: {
      facts: { theRing: 'sea' },
      aside: true,
      entry: 'I have the night keys in my coat. They do not open anything where I am going.',
      direction: 'They go back in. The coat hangs straighter with them in it. It always has.',
      line: '“They’ll ring for you,” says Ida. You tell her that you know.',
      thought: ['Duty', 'Quite right. One would not want to leave them lying about.'],
      choices: look,
    },
    // Two short, one long, thirty yards off, and he is out here to hear it.
    knock: {
      cue: 'knock',
      direction: 'Two short. One long.',
      line: 'It comes across from the foot of the tower, quite small, and a woman in a ferry cap lowers her hand. Ida has lifted her head. “That’s it,” she says. “That’s what I stopped for.”',
      thoughts: [
        ['Duty', 'Side door to remain shut. It is shut.'],
        ['Arithmetic', 'Thirty yards. Nine minutes, and not one more.'],
      ],
      choices: [say('Go down the alley.', 'alley'), say('Stay at the rail.', 'stay')],
    },
    alley: {
      facts: { atStep: 'told' },
      morale: 1,
      speaker: 'Signe Lindholm',
      entry: 'Signe Lindholm knocked at the side door at twenty to midnight. I went down the alley and told her that there was nobody in.',
      direction: 'You run. It has been some time. She has her card in one hand, and the other is still half up.',
      line: '“There’s nobody in,” you tell her. She does not turn round straight away. “No,” says Signe Lindholm, to the door. “I was getting that impression.”',
      choices: [say('“The front’s open.”', 'front'), say('“I went over the top. I should have said.”', 'should')],
    },
    should: {
      speaker: 'Signe Lindholm',
      line: '“You should,” says Signe. She turns round then, and has a look at which side of the door you are on. “It’s cold out here,” she says. “Isn’t it.”',
      choices: [say('“The front’s open.”', 'front')],
    },
    front: {
      speaker: 'Signe Lindholm',
      line: '“I know it is. I came out of it,” says Signe. “Your keys are on your desk.” She looks at the card. “I’d a thing to say. When you opened it. I’ve had it ready since the tram.”',
      choices: [say('“Say it.”', 'relief')],
    },
    relief: {
      speaker: 'Signe Lindholm',
      entry: 'Relief appeared. I wrote it on the back of her own card, in an alley, and she went in by the front.',
      direction: 'She does up her top button.',
      line: '“Lindholm. Relief. Reporting for the fire watch.” She waits. “You’ll want to write that down.” You have nothing to write on. She lends you the pen, and turns the card over. You write it against the door: RELIEF APPEARED 23:41. She reads it through. “That’ll do,” says Signe Lindholm. “Go on. He’ll not hold it for you twice.”',
      thought: ['Observation', 'It is a small card, with a corner gone. There has always been room on the back of it.'],
      choices: [say('Go back to the rail.', 'returned')],
    },
    returned: {
      line: '“What did you write?” says Ida. You tell her. She watches a ferry cap go along the foot of the tower and round the corner to the front, not hurrying. “Well,” says Ida. “She’ll have had that ready since the tram.”',
      choices: look,
    },
    stay: {
      facts: { atStep: 'left' },
      morale: -1,
      entry: 'I heard her knock again, from the rail. I stayed where I was. Ida told me that she had not got up either.',
      line: (s) =>
        (s.met('signe', 'eighty')
          ? 'It does not come again. Over there somebody has begun to count the lifejackets. '
          : 'It does not come again. It only ever came the once. ') + '“Well,” says Ida, after a time. “I didn’t get up either.”',
      thought: ['Composure', 'She stopped playing, and sat there. She has had that for eleven years, and nobody has ever asked her for it.'],
      choices: look,
    },
    mamma: {
      direction: (s) =>
        early(s)
          ? 'Somewhere behind the tower a tram goes round. Nobody needs anything.'
          : 'A man with a ticket punch has come down to the foot of the gangway, and is taking an interest in the weather.',
      line: '“Did you see Mamma?” says Ida.',
      choices: [
        say('“I called her Mother.”', 'called', (s) => s.knows.mother),
        say('“She sang it. The top one.”', 'sang', (s) => s.knows.selmaAnswered),
        say('“I nearly called her Mother.”', 'nearly', (s) => s.met('selma', 'porter')),
        say('“She told me he was pleased. That night.”', 'pleased', (s) => s.knows.selmaTold),
        say('“I played her the top one.”', 'played', (s) => s.met('selma', 'answer')),
        say('“I said good evening.”', 'evening', (s) => s.met('selma') && !s.knows.mother && !s.knows.selmaAnswered && !s.knows.selmaTold && !s.met('selma', 'answer') && !s.met('selma', 'porter')),
        say('“No.”', 'round', (s) => !s.met('selma')),
      ],
    },
    called: {
      line: '“Out loud?” says Ida. Out loud, you tell her. “What did she call you?” You tell her that as well. Ida looks at the water for a bit, all along it. “I’ve been keeping that going on my own,” she says.',
      choices: [three],
    },
    sang: {
      line: '“In front of people?” says Ida. In front of Ivar Nord, you tell her. He took his trumpet down. She laughs, once, and something in the suitcase goes <i>tock</i>.',
      choices: [three],
    },
    pleased: {
      line: '“Who with?” says Ida. You tell her who with. She thinks about it. “She might have said so,” says Ida. “She’s had eleven years of quarter past elevens.”',
      choices: [three],
    },
    played: {
      line: '“And did she come in?” says Ida. She had her mouth open, you tell her, and then she shut it, and picked up her glass. “Oh, <i>Eli</i>,” says Ida. “You’re supposed to stop.”',
      choices: [three],
    },
    nearly: {
      line: '“What did she say?” says Ida. She said good evening, you tell her. “How did she say it?” You have to think. Kindly, you tell her. “Well, then,” says Ida.',
      choices: [three],
    },
    evening: {
      line: '“And what did she say?” Good evening, porter, you tell her. “God, the pair of you,” says Ida. “It’s like having two clocks.”',
      choices: [three],
    },
    round: {
      line: '“She’s on your round,” says Ida. You know that she is on your round. “A quarter past eleven, Eli. She’s there by ten, so as not to look as if she’s waiting.”',
      choices: [three],
    },
    // One of his own, and only one.
    yours: {
      line: (s) =>
        '“Now you,” says Ida. You ask her now what. “You’ve had something to tell me since you came ' +
        (over(s) ? 'down those stairs' : 'out of that door') +
        '. You’ve got your desk face on.”',
      thought: (s) => [
        'Arithmetic',
        early(s) ? 'There is time for all of it, for once. You have brought enough breath for one.' : 'There is time for one. The rest will have to be said on a boat.',
      ],
      choices: things,
    },
    door: {
      facts: { rail: 'door' },
      entry: knew,
      line: (s) =>
        '“I know,” says Ida, as if you had told her that it was raining. “I took your badge out of the letter box on my way home.”' +
        (s.has('bent-badge') || s.wearing('bent-badge')
          ? ' You put it in her hand, folded nearly double. “That’s the one,” says Ida. “I was going to give it back, and then I’d had it a year.”'
          : ''),
      thought: badge,
      choices: [say('“You never said.”', 'eleven')],
    },
    eleven: {
      line: (s) => '“I did,” says Ida. “I bought two tickets. ' + (s.visited('none') ? 'Twelve times, now.”' : 'Eleven times.”'),
      thought: ['Instinct', 'She has been saying it for eleven years in the only language you speak. It has a stub.'],
      choices: up,
    },
    corner: {
      facts: { rail: 'corner' },
      entry: 'I told Ida where our father was standing that night. She has always known where he went. He had never told her why.',
      direction: 'She does not say anything. The water goes up the stone, and comes down it.',
      line: '“He never told me that,” says Ida. “I’ve asked him why he went. I ask him every year. He writes back and tells me what the wind’s doing.”',
      thought: (s) =>
        s.met('letters', 'middle')
          ? ['Memory', '<i>Wind south-west, six.</i> You have had one of those. You have had eleven of them.']
          : ['Memory', 'He used to stop on the stairs at shift change and tell you what the night had been like. He never said anything else there either.'],
      choices: up,
    },
    shoes: {
      facts: { rail: 'shoes' },
      entry: 'I told Ida what our father had seen from the corner: a light under a door, and my shoes in the light.',
      line: 'You tell her about the letters, and what is in the last of them. The light under the door, and your shoes standing in the light. “He saw your <i>shoes</i>,” says Ida. She looks down at them, and so do you. “Well,” she says. “He’ll know you, then.”',
      thought: (s) => (s.wearing('shoes') ? ['Duty', 'Porter’s issue, black, size nine. Resoled four times. They are the same shoes.'] : undefined),
      choices: up,
    },
    manager: {
      facts: { rail: 'manager' },
      entry: 'I told Ida that there had been no Night Manager for eleven years but me. She wanted to know who I had been asking for the night off.',
      line: '“Since when?” says Ida. Since fourteen minutes past eight, the morning after. She works it out, and you watch her do it. “So all those years you couldn’t get away,” says Ida, “it was <i>you</i> you were asking.” It was. “And you said no,” says Ida. She has to hold on to your arm.',
      choices: up,
    },
    chair: {
      facts: { rail: 'chair' },
      entry: 'I told Ida that there is nobody in the chair on twelve. She had wondered.',
      line: '“No,” says Ida. “I did wonder.” You ask her how long she has wondered. “You never once told me he’d coughed,” says Ida.',
      choices: up,
    },
    name: {
      facts: { rail: 'name' },
      entry: 'I told Ida why they had put the badge on me. She says I had earned it, and that was the filthy part.',
      line: '“You thought you’d earned it,” says Ida. You did think so, you tell her. “You <i>had</i>,” says Ida. “You’d earned it twice over. That’s what made it such a filthy trick.”',
      thought: ['Composure', 'Nobody has said that to you before. You had stopped listening for it.'],
      choices: up,
    },
    light: {
      facts: { rail: 'light' },
      entry: 'Ida has always known that our father is on the island. It is where the boat goes.',
      line: '“Eli,” says Ida. She takes you by the sleeve and turns you round, until you are facing the way the boat goes. A light, a long way out, comes round, and goes. “What did you think the boat was for?”',
      thought: ['Composure', 'You had thought that it was for leaving.'],
      choices: up,
    },
    table: {
      facts: { rail: 'table' },
      entry: 'I told Ida that I knew about table nine. She says it was not the tea.',
      line: '“It’s terrible tea,” says Ida. You wait. “It wasn’t the tea,” she says. “It’s a very noticeable chair, that one, when there’s nobody in it.”',
      thought: (s) => (s.knows.chair ? ['Observation', 'You have met one of those.'] : undefined),
      choices: up,
    },
    hum: {
      facts: { rail: 'hum' },
      cue: 'hum',
      entry: 'I hummed three notes on the quay and stopped. Ida did the other one.',
      direction: 'You have no voice, and there is the wind. C. E. G.',
      line: 'You stop there, the way you always have. She lets you stand in it for longer than she needs to. Then she comes in on the top one without looking round. It is a little flat. “It’s cold,” says Ida.',
      choices: up,
    },
    four: {
      facts: { rail: 'four' },
      cue: 'hum-c',
      entry: 'I hummed four notes on the quay, and Ida had nothing left to put in.',
      direction: 'You have no voice, and there is the wind. C. E. G. You do not look at her. C.',
      line: '“Thirty years I’ve been coming in on that,” says Ida. “What am I supposed to do now?” There is generally a left hand, you tell her.',
      choices: up,
    },
    sorry: {
      facts: { rail: 'sorry' },
      entry: 'I told Ida that I was sorry. She could have done with hello.',
      line: '“You’ve been sorry at me across that lobby for eleven years,” says Ida. “Once a year, about one in the morning. I could have done with hello.”',
      thought: ['Composure', 'That was the one thing. You have had a good many years to choose it.'],
      choices: up,
    },
    keep: {
      facts: { rail: 'nothing' },
      entry: 'Ida asked what I had to tell her. I said that it would keep.',
      line: '“It has kept,” says Ida. She does up a button for you that was done up already.',
      thought: ['Instinct', 'She would have taken anything.'],
      choices: up,
    },
    // He got out an hour early, and there is an hour to sit through.
    wait: {
      cue: (s) => (comesRound(s) ? 'knock' : null),
      direction: 'You have never sat this long in one place without being paid for it. The boat comes in, and nobody has to do anything about it. At half past eleven the lamps go down in the lobby.',
      line: (s) =>
        comesRound(s)
          ? 'Somebody in a ferry cap comes round the corner of the building, doing up her top button, and sees the two of you on a suitcase. “It’s open,” says Ida, helpfully.'
          : hers(s)
            ? 'The side door stays open. After a while a hand comes round it with a fire bucket, and stands the bucket on the step, so that it will not blow to.'
            : 'Somebody in a ferry cap comes out by the front, with a return in her cuff, and sees the two of you on a suitcase.',
      others: (s) =>
        comesRound(s)
          ? [
              ['Signe Lindholm', '“I’d a whole thing to say,” says Signe Lindholm. She looks at the door, and at the light coming out of it. Then she goes up the three steps and does it in any case: two short, and one long, on a door that is standing open. She waits for a bit. She goes in.'],
            ]
          : hers(s)
            ? undefined
            : s.met('signe')
              ? [['Signe Lindholm', '“You might have <i>said</i>,” says Signe Lindholm. She goes on past, and up the gangway, without holding on.']]
              : [['A woman in a ferry cap', '“I’ve been stood outside your flat since a quarter past ten,” says the woman in the ferry cap. “I was your relief. You might have <i>said</i>.” She goes on past, and up the gangway, without holding on.']],
      choices: [say('Go with her to the gangway.', 'gangway')],
    },
    gangway: {
      speaker: 'The purser',
      direction: (s) => (s.minutes() >= bell && !over(s) ? 'There is a chain across the gangway, and a man behind it with a punch. He has let the horn go once, and is being nice about it.' : 'There is a chain across the gangway, and a man behind it with a punch.'),
      line: (s) =>
        s.wearing('badge')
          ? '“Is the porter coming aboard, miss,” says the purser, “or is it only the case?”'
          : '“The lady I’ve been expecting,” says the purser. “And who would this be?”',
      others: (s) => [[her, s.met('hut', 'porter') ? '“He rang up as a porter,” says Ida. “You’d have to ask him.”' : '“Ask him,” says Ida.']],
      choices: [
        say('Take the badge off, and give it to her.', 'badge', (s) => s.wearing('badge')),
        say('“I’m her brother.”', 'brother'),
        say('“I’m the night porter.”', 'porter'),
      ],
    },
    badge: {
      facts: { badge: 'ida' },
      aside: true,
      does: (progress) => {
        if (progress.wearing?.lapel === 'badge') progress.wearing.lapel = null
      },
      entry: (s) => 'I gave Ida my badge to look after.' + (another(s) ? ' She has had one before.' : ''),
      direction: 'The pin has made two holes in the cloth. They do not close up.',
      line: (s) =>
        'Ida breathes on it, and rubs it on her sleeve, and puts it in her bag. “I’ll look after it,” she says. ' + (another(s) ? '“I’ve had one before.”' : '“You’d only put it on.”'),
      others: [['The purser', '“And who does that leave?” says the purser, who is not a stupid man.']],
      choices: [say('“I’m her brother.”', 'brother')],
    },
    brother: {
      facts: { called: 'brother' },
      aside: true,
      speaker: 'The purser',
      entry: 'The purser asked who I was. I said that I was her brother.',
      line: '“Two, then,” says the purser. He punches them, one and then the other, and lifts the chain.',
      others: [[her, 'Ida does not say anything. She has shifted her hand along the handle of the suitcase, so that there is room on it for another one.']],
      choices: [say('Hold the chain for her.', 'after'), say('Go first.', 'aboard')],
    },
    porter: {
      facts: { called: 'porter' },
      aside: true,
      speaker: 'The purser',
      entry: 'The purser asked who I was. I said that I was the night porter.',
      line: '“You’ll have the case, then,” says the purser. He punches the tickets, and lifts the chain.',
      others: [[her, '“He won’t,” says Ida. “He’s off.”']],
      thought: ['Duty', 'Off, sir?'],
      choices: [say('Hold the chain for her.', 'after'), say('Go first.', 'aboard')],
    },
    after: {
      line: '“No,” says Ida. “I’ve been first. I got as far as there.” She shows you. It is about a yard. “You go.”',
      choices: [say('Go first.', 'aboard')],
    },
    aboard: {
      facts: { sailed: true },
      aside: true,
      cue: 'metronome',
      entry: 'We went aboard. The suitcase opened on the gangway, and Ida said to leave it.',
      direction: 'It gives. It is the first floor in eleven years that has known you were standing on it.',
      line: 'Behind you there is a click, and a lid, and then, quite evenly, <i>tock</i>, <i>tock</i>, <i>tock</i>. You look round. Ida is in the middle of the gangway with half of 4B round her feet. “Leave it,” says Ida. “It’s in time.”',
      thought: ['Duty', 'Nobody has rung.'],
      choices: [{ text: 'Leave it.', leave: true }],
    },
  },
}

function keys() {
  return [
    say('“Signe Lindholm. It’s in the book.”', 'signed', (s) => signedFor(s) && !over(s)),
    // The knock answers for her.
    say('“Signe Lindholm.”', 'knock', onStep),
    say('“Signe. She was in already.”', 'already', (s) => hers(s) && !signedFor(s) && !onStep(s) && !early(s)),
    say('“Signe has.”', 'crept', (s) => hers(s) && early(s)),
    say('“I have.”', 'mine', (s) => !hers(s) && !signedFor(s)),
  ]
}

// What is behind them when the rope comes off, for the card at the end.
export function sailing(p) {
  const { facts = {} } = p
  const signe = facts.nightKeys === 'signe'
  const out = ['The rope comes off at both ends, and nobody on the quay runs after it.']
  if (facts.night === 'roofs')
    out.push(
      facts.atStep === 'told'
        ? 'Along the foot of the tower the lobby lamps come on again, one after another. Somebody is walking the round.'
        : facts.atStep === 'left'
          ? 'Somebody in a ferry cap is sitting on the step of the side door. From there she can see the lifejackets go by, forty a side.'
          : signe
            ? 'The tower goes back from you all in one piece. Somebody in it has the keys, and has not been told that you are out.'
            : 'The tower goes back from you all in one piece, with nobody at the desk but Magnus Falk.',
    )
  else if (facts.night === 'side-door' && ['open', 'written'].some((node) => p.people?.sidedoor?.visited.includes(node)))
    out.push('The side door is standing open, with its shape on the ground in front of it, and a ferry cap going to and fro in the light.')
  else if (signe)
    out.push(
      facts.night === 'hour-early' && !willGoRound(p)
        ? 'The side door is standing open, with a fire bucket against it.'
        : 'The side door is standing open, and Signe Lindholm is in it with her back to you, looking at the size of the place.',
    )
  else out.push('The side door is standing open, and Magnus Falk has leaned out along the desk, as far as the cord will let him, to look at it.')
  if (facts.theRing === 'hut') out.push('On the hatch of the ticket hut there is a ring of keys, and a man reading the labels.')
  if (facts.theRing === 'sea') out.push('There is a ring of keys in your coat, and none of them is for a boat.')
  out.push('Ahead of the boat a light, a long way out, comes round, and goes, and comes round.')
  out.push('It is raining on the deck. There is a door, with a brass sill and a round window in it, and behind that somebody has put cups out.')
  return out.join(' ')
}
