import { cleared } from './air.js'
import { ida, things } from './ida.js'
import { canRead, settled } from './reading.js'

// The Night Ferry, from the end of the gangway to the island (bible 7, 12.2).
// Three hours, and nothing in it is his to do. There was time for one thing at
// the rail. The rest of them are said here, over a cup of tea that he has not
// made, and the clock on the wall is somebody else's.
const say = (text, to, when) => ({ text, to, when })
const her = 'Ida Vale'
const purser = 'The purser'
const early = (s) => s.facts.night === 'hour-early'
const over = (s) => s.facts.night === 'roofs'

// He kept the keys, and so she had a boat to catch.
export const aboard = (s) => s.facts.nightKeys === 'elias' || (early(s) && s.facts.nightKeys !== 'signe')
const named = (s) => s.met('signe') || s.visited('signe')
const signe = (s) => (named(s) ? 'Signe Lindholm' : 'A woman in a ferry cap')
// They have both said where the boat goes, and who is at the end of it.
const known = (s) => !!s.knows.island || s.met('hut', 'island') || s.met('ida', 'light') || s.visited('light') || (s.knows.arvidAlive ? s.met('ida', 'corner') || s.visited('corner') : s.met('letters', 'first'))
// He writes, wherever he is.
const writes = (s) => s.met('ida', 'corner') || s.visited('corner')
// Who stopped, and when, is a thing that he may have found out.
const stopped = (s) => !!s.knows.idaStopped || !!s.knows.reel || s.met('ida', 'knock') || s.met('ida', 'stay') || s.met('selma', 'bar') || s.met('hut', 'part') || s.met('oona', 'cut') || s.visited('heard')
const heardKnock = (s) => s.met('signe', 'statement') || s.proofs() > 0 || s.met('ida', 'knock') || s.visited('door')
const tables = (s) => !!s.knows.tablenine || !!s.knows.anniversary

// What he has not told her yet. The table and the top note have places of their
// own, on a boat with a table in it, and a piano.
const elsewhere = ['table', 'hum', 'four', 'keep']
const owed = things
  .filter((x) => !elsewhere.includes(x.to))
  .map((x) => ({ ...x, when: (s) => (!x.when || !!x.when(s)) && !s.met('ida', x.to) && !s.visited(x.to) && !(x.to === 'light' && known(s)) }))
const told = (s) => owed.filter((x) => s.visited(x.to)).length
const owes = (s) => !s.visited('lot') && owed.some((x) => x.when(s))
// Being sorry is not a thing he has to tell her. She knows.
const more = (s) => owed.some((x) => x.to !== 'sorry' && x.when(s))
const left = [...owed, say('“That’s the lot.”', 'lot', (s) => !more(s)), say('“The rest will do later.”', 'window', more)]
// What she would have said to it at the rail, out of the wind.
const again = (key, more = {}) => ({ ...ida.nodes[key], facts: undefined, choices: left, ...more })

const look = say('Look out of the window for a bit.', 'window')
// She has said it already, if he has told her who was at the corner.
const wind = (s) => s.visited('post') && !s.visited('wind')
const asksWind = [
  say('“What does he write to you about?”', 'wind', (s) => wind(s) && !s.met('ida', 'corner') && !s.visited('corner')),
  say('“Is it only ever the wind?”', 'wind', (s) => wind(s) && (s.met('ida', 'corner') || s.visited('corner'))),
]
const about = [
  say('“It won’t keep.”', 'more', (s) => !s.visited('more') && s.facts.rail === 'nothing' && owes(s)),
  say('“That wasn’t all I had to tell you.”', 'more', (s) => !s.visited('more') && s.facts.rail !== 'nothing' && owes(s)),
  say('“There was something else.”', 'more', (s) => s.visited('more') && owes(s)),
  say('“You were at the piano. When she knocked.”', 'heard', (s) => !s.visited('heard') && heardKnock(s) && stopped(s)),
  say('“Where were you? When she knocked.”', 'heard', (s) => !s.visited('heard') && heardKnock(s) && !stopped(s)),
  say('“What is there, at the other end?”', 'where', (s) => !known(s) && (!s.knows.arvidAlive || !owes(s))),
  say('“Does Father know that we’re coming?”', 'post', (s) => !s.visited('post') && known(s)),
  ...asksWind,
  say('“What are you going to do?”', 'plans', (s) => !s.visited('plans') && known(s)),
  say('Look at the piano.', 'upright', (s) => s.facts.upright !== 'open'),
  say('Go along to Signe Lindholm.', 'signe', (s) => aboard(s) && s.met('signe') && !s.visited('signe')),
  say('Go along to the woman in the ferry cap.', 'signe', (s) => aboard(s) && !named(s)),
  say('Take the night keys along to the last bench.', 'ring', (s) => aboard(s) && s.visited('signe') && s.facts.theRing === 'sea'),
  say('Go and tell Signe Lindholm where the keys are.', 'fetch', (s) => aboard(s) && s.visited('signe') && s.facts.theRing === 'hut' && !s.facts.fetched),
  say('Go along to Malte Engman.', 'malte', (s) => over(s) && !s.visited('malte')),
  say('Go along and look at the rest of it.', 'benches', (s) => !aboard(s) && !over(s) && !s.visited('benches')),
  say('Take the cups back to the counter.', 'cups', (s) => !s.visited('cups')),
  say('Look at the clock.', 'midnight'),
]
const anything = (s) => about.slice(0, -1).some((x) => x.when(s))
// What follows on from something is not another thing.
const onward = ['post', 'wind']
const been = (s) => [...new Set(about.map((x) => x.to))].filter((to) => !onward.includes(to) && s.visited(to)).length
const clear = (s) => !!s.facts.cups

// The top one, on a piano. He has been early for it since he was six.
const top = {
  id: 'top-note',
  stat: 'morale',
  voice: 'Attention',
  difficulty: 11,
  question: 'Wait for the end of the bar.',
  miss: 'rushed',
  mods: [
    [1, 'Something is counting, on top of the piano'],
    [1, 'You have played it once tonight', (s) => !!s.knows.answered],
    [1, 'You have sat down, and drunk something hot'],
    [-1, 'You rush the good bits, to get to the end', (s) => s.met('signe', 'metronome')],
  ],
}

const numbers = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen']

export const ferry = {
  id: 'ferry',
  name: her,
  role: 'Sister',
  title: 'The saloon',
  hush: true,
  start: 'tea',
  nodes: {
    tea: {
      direction: 'A long low room, all cream paint and varnish, and warm. It hums. It comes up through your shoes. The tower is going past the windows from left to right, and it goes on going past for some time.',
      line: 'Ida has put two cups on the table by the window, and sat down on the side that faces you. “Eli,” she says. “You’re standing by the door.”',
      thought: ['Duty', 'Somebody ought to.'],
      choices: [say('Sit down.', 'sit'), say('“I’m all right here.”', 'stand')],
    },
    stand: {
      line: '“It’s got a hook,” says Ida. You look round. It has. It is holding the door quite well. “Sit <i>down</i>, Eli.”',
      choices: [say('Sit down.', 'sit')],
    },
    sit: {
      direction: 'It is a bench. Other people’s coats have polished it. Nothing happens. Across the saloon the purser has tied an apron on over his punch, and is being the counter.',
      line: 'There is a cup of tea in front of you that you did not make, and nobody is waiting to have the cup back. The metronome is on the table as well, because the case will not shut on it, and it is still going. “It’s all right,” says Ida. “It’s paid for.”',
      thought: ['Appetite', 'Hot. Brown. Two sugars, and somebody has stirred it.'],
      choices: [say('Drink it.', 'drink')],
    },
    drink: {
      morale: 1,
      entry: (s) =>
        tables(s)
          ? 'I sat down and drank a cup of tea that Ida had put out for me. She has been doing it for eleven years. It was the first time that I was there.'
          : 'I sat down on the ferry and drank a cup of tea that somebody else had made.',
      line: (s) =>
        tables(s)
          ? 'Ida does not touch hers. She watches the whole of yours go down, the way you would watch somebody come down a ladder. You put the cup back on the saucer. “So that’s what it looks like,” says Ida, and she starts on her own.'
          : '“It’s terrible, isn’t it,” says Ida. It is, you tell her. It is the colour of a handrail. Neither of you stops.',
      thought: (s) => (tables(s) ? ['Arithmetic', 'Eleven of them, one a year, by a window on six, with a skin on. This is the twelfth.'] : undefined),
      choices: about,
    },
    // Nothing on this page has to be done. That takes some getting used to.
    window: {
      direction: (s) =>
        [
          'The tower has stopped going past. It is standing in the back window with its lights on, the way people stand on platforms.',
          'You can count the floors now, as far up as the top of the window. You look for 4B. You have left the light on.',
          'The breakwater goes by, with a lamp on the end of it, and after that the floor begins to move about.',
          'There is a good deal of water. Every twelve seconds you can see it.',
          'A buoy goes by, leaning. It has a bell on it, and nobody has to answer it.',
          'It is raining on the deck overhead. It sounds like somebody going through their pockets.',
          'You find that you have been counting, between one light and the next, and that nobody has asked you for the total.',
          'There is a man in the glass, sitting down. It takes you a moment.',
        ][Math.min(7, Math.max(s.visited('midnight') ? 2 : 0, been(s) - 1))],
      line: (s) =>
        [
          '“You’re allowed to look,” says Ida. “It isn’t a round.”',
          'Ida has put her feet up on the suitcase. “What?” she says.',
          clear(s) ? '“It’s still there,” says Ida. She has her cheek against the glass, so as to see round the end of the boat.' : '“You can have mine,” says Ida. She means the tea.',
          'Ida is eating the sugar.',
          '“What are you counting?” says Ida.',
          'Ida has taken her shoes off.',
          '“Go on,” says Ida.',
        ][been(s) % 7],
      choices: about,
    },

    // --- the rest of what he had to tell her ---------------------------------
    more: {
      line: (s) =>
        told(s)
          ? '“There’s room for it,” says Ida. She has a look at the table, to make sure.'
          : (s.facts.rail === 'nothing' ? '“I thought it mightn’t,” says Ida.' : '“I know it wasn’t,” says Ida.') +
            (clear(s) ? ' She moves the metronome over to make room,' : ' She moves her cup over to make room,') +
            ' as if it were going to be put down on the table.',
      choices: owed,
    },
    door: again('door', { choices: [say('“You never said.”', 'eleven')] }),
    eleven: again('eleven', {
      line: (s) => '“I did,” says Ida. “I bought two tickets. ' + (s.met('ida', 'none') ? 'Twelve times, now.”' : 'Eleven times.”'),
    }),
    corner: again('corner', { direction: 'She does not say anything. The metronome does, a good many times.' }),
    shoes: again('shoes'),
    manager: again('manager', {
      line: (s) =>
        '“Since when?” says Ida. Since fourteen minutes past eight, the morning after. She works it out, and you watch her do it. “So all those years you couldn’t get away,” says Ida, “it was <i>you</i> you were asking.” It was. “And you said no,” says Ida. ' + (clear(s) ? 'She has to put her hand down flat on the table.' : 'She has to put her cup down.'),
    }),
    chair: again('chair'),
    name: again('name'),
    light: again('light', {
      line: '“Eli,” says Ida. She takes you by the sleeve and turns you round on the bench, until you are facing the way the boat goes. A light, a long way out, comes round, and goes. “What did you think it was <i>for</i>?” says Ida. “The boat.”',
    }),
    sorry: again('sorry', {
      thought: ['Composure', 'It is a short word. You had always supposed that there was more of it.'],
      choices: [say('“Hello.”', 'hello')],
    }),
    hello: {
      line: '“Hello, Eli,” says Ida. She shakes hands with you, over the metronome.',
      choices: left,
    },
    lot: {
      morale: 1,
      line: '“And you’ve had that on you the whole time,” says Ida. You have, you tell her. “No wonder you stand like that.”',
      thought: (s) => (told(s) > 2 ? ['Arithmetic', 'Eleven years of it. It took about as long as the third floor.'] : undefined),
      choices: [look],
    },

    // --- what she had to tell him --------------------------------------------
    heard: {
      entry: 'Ida was at the piano in the Jazz Bar when the relief knocked. She stopped in the middle of a bar, so as to hear me open the door.',
      direction: 'She moves the metronome an inch to the left. It makes no difference to it.',
      line: '“I was in the middle of a bar,” says Ida. “Two short and one long. I stopped, so that I could hear you open it.”',
      choices: [say('“You could have got up.”', 'getup'), say('“That’s a long bar.”', 'bar')],
    },
    getup: {
      line: (s) =>
        (s.met('ida', 'stay') ? '“I said,” says Ida. ' : '“I know I could,” says Ida. ') +
        '“Mamma was singing. You don’t get up in front of a singer. And it was only the door.” ' +
        (clear(s) ? 'She rubs at the ring that her cup has left.' : 'She turns her cup round by the handle.') +
        ' “I thought, that’s all right. Eli’s on the door.”',
      thought: ['Composure', 'So did everybody. It was the one thing that night that nobody was worried about.'],
      choices: [look],
    },
    bar: {
      line: (s) => (s.visited('play') ? '“It was,” says Ida. “It’s finished now.”' : '“I’m still in it,” says Ida.'),
      choices: [look],
    },
    where: {
      learns: { island: true },
      entry: 'The boat goes to the island. Our father is on it, and keeps the light. The first half of that is printed on the ticket.',
      line: (s) =>
        '“It’s on the ticket,” says Ida. You get yours out and read it, round the holes. QUAY TO ISLAND LIGHT, it says. CHILDREN HALF. ' +
        (writes(s) ? 'You ask her whether that is where he writes from.' : 'You ask her who there is, on an island.') +
        ' “Pappa,” says Ida. “He does the lamp.”',
      thought: ['Composure', 'It was the boat that Ida did not take. You had never thought of it as arriving.'],
      choices: [say('“Does he know that we’re coming?”', 'post'), look],
    },
    post: {
      entry: 'Ida wrote to our father to say that we were coming. The letter is on the boat with us.',
      line: '“I wrote on Monday,” says Ida. She looks along the saloon. There is a canvas sack on a seat by itself, with a label on it. “He’ll get it when we do.”',
      others: (s) => [
        [
          purser,
          s.met('letters')
            ? '“I’m the post as well,” says the purser. “I’ve had eleven off him for a side door. He pays for the stamp, and he stands there and watches me lick it.”'
            : '“I’m the post as well,” says the purser.',
        ],
      ],
      thought: ['Arithmetic', 'He will have got one cup out.'],
      choices: [...asksWind, look],
    },
    wind: {
      entry: 'Our father writes to Ida once a year, about the wind. He cuts a strip off the bottom before he posts it.',
      line: (s) =>
        (s.met('ida', 'corner') || s.visited('corner') ? '“Only ever the wind,” says Ida.' : '“The wind,” says Ida.') +
        ' “And then there’s a strip gone, along the bottom. He does it with scissors. Every year.” She shows you how much, with a finger and thumb. “I thought he’d changed his mind about something.”',
      thoughts: [['Observation', 'Two lines, or thereabouts. You could get a name and a question into that.']],
      thought: (s) =>
        s.met('letters', 'first')
          ? ['Memory', 'The first one that he sent to you had nothing on it but the marks where he had put the pen down. Between the two of you there is very nearly a letter.']
          : undefined,
      choices: [look],
    },
    plans: {
      entry: 'The ferry stops at the island until it is light, and then it goes on to the far side. There is a school there, with a piano in it. They have written to Ida every spring for eleven years.',
      line: '“It goes on,” says Ida. “Did you know that? Everybody forgets. It stops at the island till it’s light, and then it goes on to the far side.” You did not know that. “There’s a school there, with a piano. They write to me every spring. It’s always the same letter. They just change the date.”',
      choices: [say('“And me?”', 'me')],
    },
    me: {
      line: '“I don’t know, Eli,” says Ida. “I’d only ever got as far as the gangway.”',
      choices: [say('“They’ll want somebody on the door.”', 'doors'), say('“I could turn the pages.”', 'pages'), say('“Somebody ought to go back.”', 'back')],
    },
    doors: {
      facts: { next: 'door' },
      aside: true,
      line: '“It’s a <i>school</i>,” says Ida. “It’s open.” It will want shutting, then, you tell her. She looks at you for some time. “That was a joke,” says Ida. It was, you tell her.',
      choices: [look],
    },
    pages: {
      facts: { next: 'pages' },
      aside: true,
      line: '“You can read music,” says Ida. You never could, you tell her. You used to watch her face, and turn over when she looked worried. “I don’t look worried.” You do, you tell her. About two bars before.',
      choices: [look],
    },
    back: {
      facts: { next: 'back' },
      aside: true,
      line: (s) =>
        s.facts.nightKeys === 'signe' && s.facts.atStep !== 'left'
          ? '“It’s got somebody,” says Ida. “I interviewed her. I sat on one end of the suitcase and she sat on the other.”'
          : s.facts.theRing === 'signe' || s.facts.fetched
            ? '“Somebody is,” says Ida. She looks along the saloon at the last bench. “She’s got the return.”'
            : '“What for?” says Ida. ' + (s.knows.fortyOne ? 'Forty-one flats' : 'There are people in it') + ', you tell her. “They’ve all got <i>keys</i>, Eli,” says Ida.',
      choices: [look],
    },

    // --- by order ------------------------------------------------------------
    upright: {
      speaker: 'A card on the piano',
      direction: 'Up against the forward wall there is an upright piano, held to the floor with two iron straps. The lid has been screwed down, and there is a card on it in a brass frame.',
      line: 'NOT TO BE PLAYED WHILE UNDER WAY. BY ORDER.',
      others: (s) => (s.visited('whose') ? undefined : [[her, '“I hadn’t noticed,” says Ida, who has not looked at anything else since she sat down.']]),
      thought: (s) => (s.knows.post ? ['Duty', 'You have seen a good many of those tonight. One wants to know whose.'] : ['Duty', 'That is perfectly clear.']),
      choices: [
        say('Get out the prybar.', 'prise', (s) => s.carrying('prybar') && !s.visited('prise') && !s.visited('whose')),
        say('Ask the purser whose order it is.', 'whose', (s) => !s.visited('whose')),
        say('“Would you take the screws out?”', 'asking', (s) => s.visited('whose')),
        say('Leave it alone.', 'window'),
      ],
    },
    prise: {
      direction: 'You have got it about as far as your elbow.',
      line: '“Eli,” says Ida. “<i>Ask</i> the man.”',
      choices: [say('Ask the man.', 'whose')],
    },
    whose: {
      speaker: purser,
      line: '“The company’s,” says the purser. “It was on there when I came.” You ask him whether anybody has ever asked to have it off. He goes back over the years, and you can see him do it. “No,” says the purser. “They read the card.”',
      choices: [say('“Would you take the screws out?”', 'asking'), say('“Quite right.”', 'right')],
    },
    right: {
      speaker: purser,
      line: '“That’s what I always say,” says the purser. He looks a little let down.',
      others: [[her, 'Ida does not say anything. Her left hand has been doing something on the edge of the table, and it stops.']],
      choices: [say('“Would you take the screws out?”', 'asking'), look],
    },
    asking: {
      facts: { upright: 'open' },
      aside: true,
      speaker: purser,
      entry: 'The piano on the ferry had been screwed shut by order of the company. I asked the purser to open it, and he opened it. Nobody had ever asked him.',
      line: '“Right,” says the purser. He feels about under his apron, and comes out with a screwdriver. It is on the same chain as the punch. “It’s only six screws,” he says.',
      thought: ['Duty', 'Is that all one does?'],
      choices: [say('Look at Ida.', 'play')],
    },
    // She stopped so as to hear him open a door. She goes on from there.
    play: {
      cue: 'waltz',
      entry: (s) =>
        stopped(s)
          ? 'Ida played the piano on the ferry. She put her hands down in the middle of the bar where she had stopped eleven years ago, and went on from there.'
          : 'Ida played the piano on the ferry. She started in the middle of something, and went on to the end of it.',
      direction: 'She has got up already. She takes the metronome with her, and stands it on the top, and wipes the keys with her sleeve from one end to the other.',
      line: '“Where was I?” says Ida. She is not asking you. She puts both hands down in the middle of a bar, and goes on from there.',
      others: (s) =>
        aboard(s)
          ? [[signe(s), 'At the far end of the saloon ' + (named(s) ? 'Signe Lindholm' : 'a woman in a ferry cap') + ' has lifted her head. “It stopped,” she says. “I’d forgotten that. I knocked, and it stopped. I thought, that’s somebody coming.”']]
          : undefined,
      thought: (s) => ['Memory', 'Three-four, through a wall.' + (stopped(s) ? ' It broke off at twenty to midnight.' : '') + ' You have never heard the rest of it.'],
      choices: [say('Go and stand by the piano.', 'end')],
    },
    end: {
      cue: 'three',
      direction: 'It takes about three minutes. The boat leans on the left hand, and she lets it.',
      line: 'C. E. G. She takes her hands off, and keeps them off. She is looking at the music stand, and there is nothing on it. “Eli,” says Ida.',
      choices: [{ text: 'Play the top one.', to: 'top', check: top }, say('Leave it to her.', 'hers')],
    },
    top: {
      cue: 'top-note',
      result: 'top-note',
      morale: 1,
      entry: 'I played the top note, on the ferry, and I waited for it.',
      direction: 'There is a beat before it. You had always known that there was. You stand in it, with one finger on the key, and it is quite roomy.',
      line: 'C. “<i>There</i>,” says Ida.',
      others: [[purser, 'The purser has stopped with a cup in one hand and the cloth in the other. “I don’t see what they’ve got against that,” he says.']],
      choices: [say('Give the purser his piano back.', 'lid')],
    },
    rushed: {
      cue: 'top-early',
      result: 'top-note',
      morale: 1,
      entry: 'I played the top note, on the ferry. I was early. Ida laughed until she had to hold on to the piano.',
      line: 'C. It is early. It is early by about the width of a door. Ida puts her forehead down on the music stand, and her shoulders go, and it is a little while before you can be sure that she is laughing. “Thirty years,” says Ida.',
      choices: [say('Give the purser his piano back.', 'lid')],
    },
    hers: {
      cue: 'top-note',
      entry: 'Ida left me the top note, on the ferry. I left it to her.',
      line: '“No?” says Ida. She gives it a bit longer, in case. Then she puts it in herself, with one finger, the way you would do up somebody’s button.',
      choices: [say('Give the purser his piano back.', 'lid')],
    },
    // Under one order there is generally another one.
    lid: {
      speaker: purser,
      direction: 'He has the six screws in a saucer.',
      line: '“Do I do it up again?” says the purser. You tell him that it is his piano. He had not looked at it like that. He takes the card out of its frame, and there is another card behind it, a good deal older. KINDLY CLOSE LID AFTER USE. “Well,” says the purser. “That’s fair enough.”',
      others: [[her, 'Ida closes the lid. She brings the metronome back with her.']],
      choices: [look],
    },

    // --- who else there is ---------------------------------------------------
    signe: {
      speaker: (s) => (s.met('signe') ? 'Signe Lindholm' : 'A woman in a ferry cap'),
      direction: (s) =>
        s.met('signe') && cleared(s) ? 'She has the last bench to herself, and has undone the top button of her coat.' : 'She has the last bench to herself, and has not undone anything.',
      line: (s) =>
        !s.met('signe')
          ? '“Lindholm,” she says. “Relief.” You tell her that you are the night porter. “I know who you are,” says the woman in the ferry cap. “I’ve been on the other side of two of your doors.”'
          : cleared(s)
            ? '“You put it in the book,” says Signe Lindholm. “I’ll say that for you. You put it in the book, and you kept hold of the keys.” She thinks about it. “I’d brought a torch,” she says.'
            : '“Booked till eight,” says Signe Lindholm. She looks at the brass clock. “I went home early the last time as well.”',
      thought: (s) => (s.met('signe') ? undefined : ['Arithmetic', 'Two.']),
      choices: [
        say('Hold out the night keys.', 'ring', (s) => s.facts.theRing === 'sea'),
        say('“The keys are at the ticket hut.”', 'fetch', (s) => s.facts.theRing === 'hut'),
        say('“You ought to have had the keys.”', 'ought'),
        say('Leave her her bench.', 'window'),
      ],
    },
    ought: {
      speaker: signe,
      line: '“Yes,” says Signe Lindholm. She moves over. It takes you a moment to see that it is so that you can sit down.',
      choices: [
        say('Hold out the night keys.', 'ring', (s) => s.facts.theRing === 'sea'),
        say('“They’re at the ticket hut.”', 'fetch', (s) => s.facts.theRing === 'hut'),
        say('Sit there for a bit.', 'beside'),
      ],
    },
    beside: {
      speaker: signe,
      line: 'Neither of you says anything. After a while she looks at her watch, and then at you, and lets it go.',
      choices: [say('Go back to your own table.', 'window')],
    },
    ring: {
      facts: { theRing: 'signe' },
      morale: 1,
      speaker: signe,
      entry: 'I gave the relief the night keys, on the boat. She is taking them back on the first one over. She always buys the return.',
      line: '“We’re at <i>sea</i>,” she says. You go on holding them out. She takes them, after a while, and goes round the ring with her thumb, one at a time, the way she would count lifejackets. “It turns round at the far side. I’d be in for my tea.” She turns back her cuff, to look. “I’ve the return.”',
      thought: ['Duty', 'Relief appeared. There is nothing here to write it in. It will have to be remembered.'],
      choices: [say('Leave her her bench.', 'window')],
    },
    fetch: {
      facts: { fetched: true },
      aside: true,
      morale: 1,
      speaker: signe,
      entry: 'The relief is going to pick up the night keys at the ticket hut, on her way back. She always buys the return.',
      line: '“I know they are,” she says. “I could hear him reading out the labels.” She looks out at the tower for a while. There is not a great deal of it left. “It turns round at the far side. I’d be in for my tea.” She turns back her cuff, to look. “I’ve the return.”',
      choices: [say('Leave her her bench.', 'window')],
    },
    malte: {
      speaker: 'Malte Engman',
      entry: 'Malte Engman is on the boat, in one of his own samples.',
      direction: 'Malte Engman has a bench to himself, with the briefcase open beside him. He has taken out a square of green silk and tied it round his neck.',
      line: '“It’s only a sample,” says Malte Engman.',
      choices: [say('“It suits you.”', 'arriving'), say('Leave him to it.', 'window')],
    },
    arriving: {
      speaker: 'Malte Engman',
      entry: 'Malte Engman wanted to know what one says on arriving, if one has not got a report. We settled on good morning.',
      line: '“What does one say,” says Malte Engman, “when one arrives? If one hasn’t a report.” You have been wondering about that as well, you tell him. He gives it some thought. “Good morning?” he says. He tries it again, with more on the <i>good</i>.',
      choices: [say('Tell him that it’s better, and leave him to practise.', 'window')],
    },
    benches: {
      speaker: 'The saloon',
      direction: 'Twenty benches, back to back, with nobody on them. There is a door at each end, and you have not got a key to either.',
      line: 'You try one, to see. It is open.',
      thought: ['Duty', 'That ought to be written down somewhere.'],
      choices: [look],
    },

    // --- a cup that is not his to wash ---------------------------------------
    cups: {
      speaker: purser,
      direction: 'You are on your feet. You have both cups in one hand, and the spoons in the cups, and your other hand under the drips.',
      line: (s) =>
        (s.facts.called === 'porter' ? '“You’re off,” says the purser. “The lady said.”' : '“I was coming for those,” says the purser.') +
        ' He looks at how you have got hold of them. “It’s about the only walk I get.”',
      others: [[her, '“Eli,” says Ida, from the table.']],
      choices: [say('Put them back on the table, and sit down.', 'put'), say('“It’s no trouble.”', 'washed')],
    },
    put: {
      facts: { cups: 'left' },
      aside: true,
      morale: 1,
      entry: 'I left two cups on a table, for somebody else to clear.',
      line: 'You put them back more or less where they were. After a while the purser comes and gets them. He goes the long way round. “There,” says Ida.',
      thought: ['Duty', 'Then I believe I shall sit down as well.'],
      choices: [look],
    },
    washed: {
      facts: { cups: 'washed' },
      aside: true,
      speaker: purser,
      entry: 'I washed up, on the ferry. There were two cups, and then I did the clean ones.',
      line: 'He gives you a cloth. You do the two cups, and the spoons, and then eleven more that were on their hooks and were clean. “You’ve done that before,” says the purser.',
      thought: ['Duty', 'They hang better with the handles all one way.'],
      choices: [look],
    },

    // --- twelve --------------------------------------------------------------
    midnight: {
      // Whether there is anybody to read the book depends on where he left her.
      does: (p) => {
        p.facts.midnight = canRead(p) ? 'book' : p.facts.notices === 'live' ? 'live' : p.facts.notices === 'struck' || p.people?.oona?.visited?.includes('silence') ? 'nobody' : 'tape'
      },
      speaker: purser,
      direction: 'The brass clock over the counter says two minutes to twelve. You could have told it that.',
      line: 'The purser puts a set on, on the shelf among the cups, and gives it time to warm. “Crossing notices,” he says. “I have the door on the hook for them. You get the best of the tower from the stern.”',
      choices: [
        { text: 'Go out to the stern with Ida, and listen.', leave: true, to: 'listening', when: (s) => s.facts.midnight === 'book' },
        say('Go out to the stern with Ida.', 'stern', (s) => s.facts.midnight !== 'book'),
        say('Stay where you are for a bit.', 'window', anything),
      ],
    },
    // The reading has a page to itself (reading.js), and he comes back in after.
    listening: {
      after: 'after',
      speaker: purser,
      line: 'Three notes, and then a woman’s voice.',
      choices: [say('Go back in, out of the cold.', 'after')],
    },
    stern: {
      cue: 'callsign',
      entry: (s) =>
        ({
          live: 'At midnight Oona Niemi told anybody who was out on the water to put a coat on. We heard it from the boat.',
          nobody: 'At midnight three notes went out from the tower, and then nothing did. We heard it from the boat.',
        })[s.facts.midnight] ?? 'At midnight we heard the voice from twelve, from the boat. It left me the usual gap.',
      direction: 'It is all there behind you, from the gratings to the mast, the whole of it at once, and no glass in front of it. Three notes come out through the door on its hook.',
      line: (s) =>
        ({
          live: 'Then somebody breathes in. It is Oona Niemi, on ten, and not quite steady. She says that it is midnight, and wet, and that if there is anybody out on the water she hopes that they have a coat. “Is that <i>little Oona</i>?” says Ida.',
          nobody: 'Then nothing. The purser comes to the door with a cup in his hand and looks back at his set. It is not the set, you tell him. He listens to it for a bit longer. “It’s rather nice,” says Ida.',
        })[s.facts.midnight] ??
        'Then the voice from twelve, with a gap after every sentence. Ida listens to one of them go by. “What’s he waiting for?” she says. Me, you tell her. She listens to another. “He gives you quite a long time,” says Ida.',
      thoughts: [['Arithmetic', (s) => (settled(s) ? 'You did something about ' + numbers[settled(s)] + ' of its fifteen floors. You can count them from here. They have their lights on.' : 'Fifteen floors, and you did not do anything about any of them. They have managed to put a light on here and there.')]],
      thought: (s) => (s.facts.midnight === 'tape' ? ['Duty', s.knows.tape || s.knows.chair ? 'There is no need to say anything. I have looked into it.' : 'Yes, sir.'] : undefined),
      choices: [say('Go back in, out of the cold.', 'after')],
    },
    after: {
      direction: 'The purser has turned down every other lamp. There is a blanket on the end of your bench. He does not say who it is for.',
      line: (s) =>
        (s.facts.midnight === 'book' ? '“She’s got a lovely voice for it,” says Ida. “You’d go and stand by your lifeboat.” ' : '') +
        'She puts the suitcase at the end of the bench and her head on the suitcase. “It’s three hours,” says Ida. “I’m going to shut my eyes.” She does, and that is that. She was the same at six.',
      thought: (s) => (s.facts.cups === 'left' ? ['Appetite', 'It is a good blanket.'] : ['Duty', 'Somebody ought to stay up.']),
      choices: [say('Shut your eyes.', 'sleep'), say('Sit where you can see both doors.', 'watch')],
    },
    watch: {
      speaker: purser,
      direction: 'Nobody comes in by either of them. The light comes in at the first window, and goes along the wall, and out at the last, and in twelve seconds it does it again.',
      line: 'At two o’clock the purser comes through with a lamp, trying things. He stops. “You’re not <i>on</i>, are you?” says the purser. No, you tell him. “Only I’ve got it,” he says. “If you’d like.”',
      thought: ['Arithmetic', 'Six hundred times, so far.'],
      choices: [say('“Thank you.”', 'sleep'), say('“I’m used to it.”', 'up')],
    },
    up: {
      facts: { crossed: 'watched' },
      aside: true,
      speaker: purser,
      entry: 'I sat up for the whole of the crossing. The purser sat up as well. We did not have to say anything.',
      line: '“So am I,” says the purser. He sits down across from you, and puts the lamp on the floor between his feet. Neither of you says anything for an hour. It is very good company.',
      choices: [{ text: 'Sit there.', leave: true }],
    },
    sleep: {
      facts: { crossed: 'slept' },
      aside: true,
      health: 1,
      morale: 1,
      entry: 'I went to sleep on the ferry. It was at night.',
      direction: 'You wait for somebody to take over. It turns out that you only have to lie down.',
      line: (s) =>
        'It is eleven years since you were asleep in the dark, and you had forgotten how much of it there is. Some time after ' +
        (s.visited('watch') ? 'two' : 'one') +
        ' the metronome runs down. Nobody gets up to wind it.',
      choices: [{ text: 'Let it.', leave: true }],
    },
  },
}

// Which picture of it he is in, and who else is.
const others = (p) => (aboard(p) ? ' signe' : '') + (over(p) ? ' malte' : '')
const places = {
  standing: ['tea', 'stand'],
  piano: ['play', 'end', 'top', 'rushed', 'hers', 'lid'],
  sea: ['stern', 'listening'],
  late: ['after', 'watch'],
  up: ['up'],
  asleep: ['sleep'],
}
const inside = (p, place) => (place === 'sea' ? place : place + (['saloon', 'piano'].includes(place) && p.facts?.cups ? ' clear' : '') + others(p))
// Once he has let it run down, or sat it out, there is only where it stops.
export function berth(p, open = true) {
  const node = p.people?.ferry?.node ?? 'tea'
  if (p.facts?.crossed && !open) return 'landing'
  return inside(p, Object.keys(places).find((place) => places[place].includes(node)) ?? 'saloon')
}
// What he may be looking at next, so that it is dry by then.
export function ahead(p) {
  if (p.facts?.crossed) return ['landing']
  const node = p.people?.ferry?.node ?? 'tea'
  const next = {
    tea: ['standing', 'saloon'],
    stand: ['saloon'],
    whose: ['piano'],
    asking: ['piano'],
    put: ['saloon'],
    washed: ['saloon'],
    midnight: ['sea', 'late'],
    stern: ['late'],
    listening: ['late'],
    after: ['asleep', 'up'],
    watch: ['asleep', 'up'],
  }[node]
  return (next ?? []).map((place) => inside(p, place))
}

// He has got up, and gone out. It makes no difference to the boat.
export function adrift(p) {
  const node = p.people?.ferry?.node ?? 'tea'
  if (places.sea.includes(node)) return 'You are at the stern with Ida, and there is a good deal of dark in front of the tower. It is raining on both of you. The boat is getting on with it.'
  if (places.late.includes(node)) return 'Ida is asleep, with her head on the suitcase. There is one lamp on. The boat is getting on with it.'
  return (
    'The boat is getting on with it. Nobody needs you for anything' +
    (places.standing.includes(node)
      ? ', and there are two cups on the table by the window, and one of them is yours.'
      : p.facts?.cups
        ? ', and there is a place at the table with nobody in it.'
        : ', and your cup is where you left it.')
  )
}

// As far as it goes: a slip, and somebody coming down to meet the post.
export function landfall(p) {
  const { facts = {}, knows = {}, people = {} } = p
  return [
    'It is still dark when the engine changes its mind. Ida is awake, with her forehead on the window.',
    facts.crossed === 'slept'
      ? 'The blanket is over you, up to the chin, and you did not put it there.'
      : 'The purser has gone to see to his ropes. He has left you the lamp.',
    'The light does not go by any more. It goes over, a long way up, and under it everything is black and white: a slip, a tarred shed, a path with whitewashed stones along both sides of it. Somebody is coming down the path with a lantern. He is not hurrying. He puts his feet where he put them yesterday.',
    people.vera?.visited?.includes('sit')
      ? 'You know the walk. You have seen four frames of it, and you have done it yourself, up and down, for eleven years.'
      : 'You know the walk. You have done it yourself, up and down, for eleven years.',
    knows.island || knows.arvidAlive || people.hut?.visited?.includes('island') || people.letters?.visited?.includes('first') || [people.ida, people.ferry].some((x) => x?.visited?.includes('light'))
      ? '“He’s come for the post,” says Ida.'
      : '“That’s Pappa,” says Ida. “He’s come for the post.”',
  ].join(' ')
}
