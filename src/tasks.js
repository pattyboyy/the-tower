// The tasks in the journal. Nothing is stored about a task except that he has
// been told of it: whether it is given, and whether it is done, are both read
// from what the night already remembers. So a thing done before anybody asked
// for it still counts, and is announced as done the moment it is.
import { amended, upstairs } from './air.js'
import { has, proved } from './items.js'
import { minding } from './lift.js'
import { eleven } from './locks.js'
import { notes, objects } from './story.js'

const knows = (p, key) => !!p.knows?.[key]
const said = (p, who, key) => !!p.people?.[who]?.visited.includes(key)
const flag = (p, who, key) => !!p.people?.[who]?.flags?.[key]
const read = (p, id) => !!p.read?.includes(id)
const out = (p) => ['side-door', 'hour-early'].includes(p.facts?.night)
const stayed = (p) => !!p.facts?.night && !out(p)
// Over the roofs he makes the boat without going through the side door.
const aboard = (p) => out(p) || p.facts?.night === 'roofs'
const unwrapped = (p) => has(p, 'settlement') || said(p, 'karin', 'opened')
const quiet = (p) => p.facts?.bell === 'silenced'
const loudspeaker = (p) => knows(p, 'loudspeaker') || said(p, 'oona', 'slot')
const boxed = (p) => has(p, 'bell-box-key') || knows(p, 'box')

// The eight strikers still in the building, and the line in which each of
// them finds what has been missing.
const eight = [
  ['Märta Söderlund, in the hotel laundry', 'marta', 'returned'],
  ['Lennart Fors, on lane four', 'lennart', 'watch'],
  ['Bengt Granlund, in the orchard', 'bengt', 'watch'],
  ['Olaf Brandt, in the barrel vault', 'olaf', 'watch'],
  ['Ivar Nord, in the jazz bar', 'ivar', 'watch'],
  ['Karin Stål, at the sorting counter', 'karin', 'watch'],
  ['Sylvia Håkansson, in the ticket rotunda', 'sylvia', 'watch'],
  ['Frida Östman, on the roof', 'frida', 'watch'],
]
// The floors Signe has been shown, and has said something about.
const seen = (p) => (p.facts?.nightKeys === 'signe' ? (p.aboard ?? []).filter((key) => key.startsWith('first/')).length : 0)
const asked = (p) => said(p, 'signe', 'round') || seen(p) > 0
// Where somebody with a scarf in his hand would go to find her.
const mother = (facts) =>
  !facts.nightKeys
    ? 'is in the hallway on four.'
    : facts.nightKeys !== 'signe'
      ? 'is in the lobby, beside a sofa.'
      : facts.signeOutside
        ? 'is at the side door.'
        : upstairs(facts)
          ? 'has gone up to ten.'
          : minding(facts) && facts.signe === 'hall'
            ? 'is on the landing on four, with Mr Lilja.'
            : 'has the lift.'
export const tasks = [
  {
    id: 'notes',
    title: 'Three notes',
    text: 'Ida used to hide messages in the piano. She always put the clues where you spent your evenings.',
    // Anything in the flat sets him looking. A thing read elsewhere does not.
    given: (p) => objects.some((obj) => read(p, obj.id)),
    done: (p) => read(p, 'piano'),
    steps: [
      ['Find the three notes she left', (p) => notes.every((id) => read(p, id))],
      ['Play them on the piano', (p) => read(p, 'piano')],
    ],
  },
  {
    id: 'ferry',
    title: 'The last ferry',
    text: 'Two tickets for the 23:40 were in the piano. Ida is on the quay, and she cannot board without hers.',
    given: (p) => read(p, 'piano') || has(p, 'tickets'),
    done: aboard,
    lost: (p) => !!p.facts?.night && !aboard(p),
  },
  {
    id: 'hut',
    title: 'A lady with a suitcase',
    text: 'The ticket hut on the quay rang the lobby, to ask whether the building had lost her. There is a telephone of your own at the end of the desk, good for one call a night.',
    given: (p) => knows(p, 'hut'),
    done: (p) => knows(p, 'rang'),
    lost: (p) => knows(p, 'hut') && !!p.facts?.night,
  },
  {
    id: 'report',
    title: 'The night she knocked',
    text: 'Signe Lindholm reported for duty on strike night, and your report says the relief failed to appear. She wants it put right before she takes the desk.',
    given: (p) => said(p, 'signe', 'statement'),
    done: (p) => !!p.facts?.strikeReport,
  },
  // She does not sign for what she has not seen (6.7).
  {
    id: 'round',
    title: 'Walk me round',
    text: 'Signe Lindholm has the keys, and she will not sign for a building she has not seen. She has the lift. She was booked for the fire watch, and she is still doing it.',
    given: asked,
    done: (p) => seen(p) >= 7 && p.aboard.includes('first/tunnel'),
    // At half past she puts the keys down, seen or not.
    lost: (p) => asked(p) && !!(p.facts?.night || p.facts?.signeOutside),
    steps: [
      ['Take her to seven floors', (p) => seen(p) >= 7],
      ['Take her to the boiler floor, when she asks for it', (p) => !!p.aboard?.includes('first/tunnel')],
    ],
  },
  {
    id: 'door',
    title: 'Side door to remain shut',
    text: 'Order G. Boarded over, bolted, and the glass painted black. It is the only way to the quay that does not go round and round.',
    given: (p) => knows(p, 'boards'),
    done: out,
    lost: stayed,
    steps: [
      ['Get the boards off', (p) => flag(p, 'sidedoor', 'boardsOff')],
      ['Draw the bolt', out],
    ],
  },
  {
    id: 'glass',
    title: 'Who painted the glass',
    text: 'The pane in the side door is black on both sides. Somebody did that on purpose, and somebody will remember when.',
    given: (p) => knows(p, 'boards'),
    done: (p) => knows(p, 'glass'),
  },
  {
    id: 'twelve',
    title: 'The chair on twelve',
    text: 'Every night at 23:39 you report to the Collector’s chair and are told to carry on. You have never seen who is in it.',
    given: (p) => knows(p, 'slip') || knows(p, 'wall') || knows(p, 'stair'),
    done: (p) => knows(p, 'chair'),
    steps: [
      ['Find a way up before the bell', (p) => knows(p, 'stair') || knows(p, 'chair')],
      ['Walk round the chair', (p) => knows(p, 'chair')],
    ],
  },
  {
    id: 'card',
    title: 'A card with no drawer',
    text: 'Nora Åberg files what arrives. One card came up the tube the morning after the Gala, and there is no drawer for it. “Do you know where this goes?”',
    given: (p) => !!p.people?.nora,
    done: (p) => has(p, 'nora-card') || said(p, 'nora', 'pocket'),
  },
  {
    id: 'parcel',
    title: 'Return by hand',
    text: 'Order 3. A parcel for the Night Manager goes to Karin Stål’s counter every night and comes back stamped NO SUCH POST. It is addressed to a post, and she will not release it to a guess.',
    given: (p) => knows(p, 'parcel') || said(p, 'karin', 'rule') || unwrapped(p),
    done: unwrapped,
    steps: [
      ['Find something that says whose hand it is', (p) => has(p, 'nora-card') || knows(p, 'post') || unwrapped(p)],
      ['Claim it at the counter', unwrapped],
    ],
  },
  {
    id: 'carry',
    title: 'Nothing left to carry',
    text: 'Benjamin Vik carried one parcel for six years, and now it has been delivered. He would like to know what he carries now. The order was yours to end, so he is asking you.',
    given: (p) => said(p, 'benjamin', 'delivered'),
    done: (p) => !!p.facts?.boy,
  },
  {
    id: 'letter',
    title: 'To the letter',
    text: 'Karin Stål went back to work under the posted terms: when the building next closes for the night. Lennart Fors read that line twice. She ought to hear how he reads it.',
    given: (p) => unwrapped(p) && said(p, 'karin', 'towork') && knows(p, 'strikeOpen'),
    done: (p) => p.facts?.karin === 'out',
  },
  {
    id: 'archivist',
    title: 'Three lines down',
    text: (p) =>
      'The schedule of posts abolished has eleven lines. The fourth is Archivist. Nora Åberg has gone on filing for eleven years, and ' +
      ({
        read: 'she has now been told, on a loudspeaker.',
        left: 'you read the schedule to the whole building and left her out of it.',
      }[p.facts?.fourth] ?? 'nobody has told her.'),
    given: (p) => knows(p, 'post'),
    done: (p) => !!p.facts?.archivist,
  },
  {
    id: 'sealed',
    title: 'The rest of the page',
    text: (p) =>
      'One page of the terms was posted, on every landing. The rest of them came in your parcel: the sale of the tower, and eleven posts. Nobody on the staff has ever seen it. ' +
      (p.beats?.includes('eleven')
        ? 'It could be shown to the committee, which is Lennart Fors.'
        : 'It could go out on every loudspeaker at eleven, from Oona Niemi’s desk on ten, if there is nothing else you want to use eleven o’clock for. Or it could be shown to the committee, which is Lennart Fors.'),
    given: (p) => has(p, 'settlement'),
    done: (p) => (p.facts?.eleven === 'settlement' && !!p.facts.said) || said(p, 'lennart', 'sheets'),
    lost: (p) => has(p, 'settlement') && !!p.facts?.night,
  },
  {
    id: 'bell',
    title: 'A small brass key',
    text: 'It came in the Night Manager’s parcel, and it is too small for any door. Something on twelve rings for you at 23:39 every night, and you have never turned round to see what.',
    // A bar under the lid gives him the task as well as the key does.
    given: boxed,
    done: quiet,
    // Once the night is settled the bell has rung, or it has not.
    lost: (p) => boxed(p) && !!p.facts?.night,
    steps: [
      ['Open the box by the lift on twelve', (p) => knows(p, 'box')],
      ['Take the wire off the hammer', quiet],
    ],
  },
  {
    id: 'winder',
    title: 'Wind weekly',
    text: 'The card inside the bell box is initialled once a week for eleven years. D.N. He has a wall about why you answer it.',
    given: (p) => knows(p, 'winder'),
    done: (p) => said(p, 'dag', 'wound'),
  },
  {
    id: 'steam',
    title: 'Thirty-eight degrees',
    text: 'The pool on two is too warm to swim in, and has been every night Marit Dahl has worked here. Something under the lobby is holding steam for a ballroom.',
    given: (p) => knows(p, 'steam') || !!p.facts?.steam,
    done: (p) => !!p.facts?.steam,
    steps: [
      ['Find what is holding the pressure', (p) => said(p, 'gauge', 'gala') || !!p.facts?.steam],
      ['Settle the order on B1', (p) => !!p.facts?.steam],
    ],
  },
  {
    id: 'float',
    title: 'Can you swim?',
    text: 'Marit Dahl asks everybody. You are booked on a ferry tonight, and the answer is no.',
    given: (p) => !!p.people?.marit,
    done: (p) => said(p, 'marit', 'floated'),
  },
  {
    id: 'master',
    title: 'A bar short',
    text: 'Oona Niemi recorded your mother’s Gala set, and made the copy the ballroom still dances to. The master is on the shelf in her studio. Listen to it at twenty to midnight.',
    given: (p) => said(p, 'oona', 'gala') || said(p, 'reels', 'broadcast') || knows(p, 'reel'),
    done: (p) => said(p, 'oona', 'cut'),
    steps: [
      ['Hear the master at twenty to midnight', (p) => knows(p, 'reel')],
      ['Ask Oona why the copy is a bar short', (p) => said(p, 'oona', 'cut')],
    ],
  },
  {
    id: 'sunrise',
    title: 'Sunrise postponed until further notice.',
    text: 'Order 1001. The Dawn Works makes the building’s outside, and on Gala night Lilja postponed the morning so that nobody would see the night end with the staff still out. Further notice is the Night Manager’s to give: keep it, give it, or strike it and wait for the real one.',
    given: (p) => (knows(p, 'sunrise') && knows(p, 'post')) || !!p.facts?.sunrise,
    done: (p) => !!p.facts?.sunrise,
  },
  {
    id: 'fifth',
    title: 'The fifth colour',
    text: 'Klara Lind has mixed six of the seven colours of a dawn from photographs of a bay. The fifth is the one just before, and nobody in the building has been outside at that hour in eleven years. Somebody has.',
    given: (p) => said(p, 'klara', 'before'),
    done: (p) => knows(p, 'fifth'),
    steps: [
      ['Find someone who has seen it', (p) => knows(p, 'mussel')],
      ['Tell Klara', (p) => knows(p, 'fifth')],
    ],
  },
  {
    id: 'hold',
    title: 'Hold that',
    text: 'Asta Voss has held a pose since Gala night, when the photographer told her to hold it and went out for the light. She held it in the lobby first, ten yards from the desk.',
    given: (p) => said(p, 'asta', 'pose'),
    done: (p) => knows(p, 'asta'),
    steps: [
      ['Say “got it”', (p) => said(p, 'asta', 'released')],
      ['Ask what she saw from the lobby', (p) => knows(p, 'asta')],
    ],
  },
  {
    id: 'car',
    title: 'Hold the last car for the company’s traveller.',
    text: 'Order 87. The Glass Car has not left the building since its crew walked out on Gala morning. Under the posted terms it goes out again on a proper running order from the Night Manager. Sylvia Håkansson has asked for one every night, and clipped the traveller’s ticket every evening. He never gets on.',
    given: (p) => said(p, 'sylvia', 'terms') || !!p.facts?.car,
    done: (p) => !!p.facts?.car,
    steps: [
      ['Find out whose order it is to give', (p) => knows(p, 'post') || !!p.facts?.car],
      ['Sign her a running order, keep the line or strike it', (p) => !!p.facts?.car],
    ],
  },
  {
    id: 'mark',
    title: 'One mark',
    text: 'Ines Sundin, the ferry company’s guard, entered the mark on Signe Lindholm’s sheet herself, because the tower’s report said nobody came to the door. Sixteen years, never missed a sailing, and one mark in Ines’s hand. She has never believed it.',
    given: (p) => said(p, 'ines', 'signe'),
    done: (p) => knows(p, 'markStruck'),
    steps: [
      ['Put the report right', (p) => ['evidence', 'witnesses'].includes(p.facts?.strikeReport) || knows(p, 'corroborated')],
      ['Show her', (p) => knows(p, 'markStruck')],
    ],
  },
  {
    id: 'green',
    title: 'Green on Platform Nine',
    text: 'A guard shows green for somebody on the way, and the ferry waits nine minutes and not one more. The green lamp on Platform Nine has had no bulb since the company stopped paying for them.',
    given: (p) => said(p, 'ines', 'guard') || knows(p, 'greenLamp'),
    done: (p) => knows(p, 'greenLamp'),
    steps: [
      ['Find a bulb', (p) => has(p, 'bulbs') || knows(p, 'greenLamp')],
      ['Fit it in the lamp', (p) => knows(p, 'greenLamp')],
    ],
  },
  {
    id: 'books',
    title: 'One minute outstanding',
    text: 'Order 1440. The Bureau of Borrowed Time cannot close its books for Gala night while one minute drawn on them is still running. Tom Rask winds it every night.',
    given: (p) => knows(p, 'drawn') || !!p.facts?.books,
    done: (p) => !!p.facts?.books,
    steps: [
      ['Read whose minute it is', (p) => knows(p, 'drawn')],
      ['Close the books, keep the line or strike it', (p) => !!p.facts?.books],
    ],
  },
  {
    id: 'cup',
    title: 'Purpose: cup',
    text: 'Torsten Lilja, the Night Manager, drew one minute at 08:14 the morning after the Gala, to catch a falling cup. He is still in it, in a kitchen on 1440.',
    given: (p) => said(p, 'lilja', 'long') || (knows(p, 'drawn') && said(p, 'lilja', 'hello')),
    done: (p) => !!p.facts?.minute,
    steps: [
      ['Call him by his name', (p) => said(p, 'lilja', 'time')],
      ['Hear what he heard down the telephone', (p) => knows(p, 'lilja')],
      ['Catch the cup, or let it fall', (p) => !!p.facts?.minute],
    ],
  },
  {
    id: 'pledge',
    title: 'The pledge',
    text: 'Thirty-four watches in the Claims Hall, pledged by the strike committee that the relief would be let in. The Bureau returns them when the condition is met and the books close square.',
    given: (p) => said(p, 'tom', 'pledge') || knows(p, 'tray'),
    done: (p) => p.facts?.pledge === 'returned',
    steps: [
      ['Put the report right', (p) => ['evidence', 'witnesses'].includes(p.facts?.strikeReport) || knows(p, 'corroborated')],
      ['Finish the Collector’s minute', (p) => !!p.facts?.minute],
      ['Have the books closed', (p) => p.facts?.books === 'closed'],
      ['Have Tom Rask return them', (p) => p.facts?.pledge === 'returned'],
    ],
  },
  {
    id: 'dancing',
    title: 'Dancing to continue until the owners retire.',
    text: 'Order 318. Ludvig Bergman and Alva Sjödin were engaged for one evening, until the owners retire, and have danced in the Lamp Ballroom ever since, to a copy of the Gala set that ends the last waltz on three notes and no fourth. A waltz can only stop on a cadence. Alva would stop tonight. Ludvig would not.',
    given: (p) => said(p, 'alva', 'stop') || !!p.facts?.dancing,
    done: (p) => !!p.facts?.dancing,
    steps: [
      ['Find out why the waltz never ends', (p) => knows(p, 'noEnd') || !!p.facts?.dancing],
      ['End it at the piano, or settle it in the Night Book', (p) => !!p.facts?.dancing],
    ],
  },
  {
    id: 'hook',
    title: 'Hook 26',
    text: 'A scarlet scarf has hung on hook 26 of the Imperial Moth cloakroom since Gala night. A child checked it in very politely at a quarter to twelve, and never came back for it.',
    given: (p) => knows(p, 'hook') || has(p, 'token') || knows(p, 'scarf'),
    done: (p) => knows(p, 'scarf'),
    steps: [
      ['Find the other half of token 26', (p) => has(p, 'token') || has(p, 'house-token') || knows(p, 'scarf')],
      ['Claim the scarf', (p) => knows(p, 'scarf')],
    ],
  },
  {
    id: 'tabled',
    title: 'Three on the table',
    text: 'Märta Söderlund gave her minute in the chapel on “He’ll open”. She speaks for the seven who went back with her. She will hear that the Lindholm woman came when there are three proofs on her folding table, and not one fewer.',
    given: (p) => said(p, 'marta', 'picket'),
    done: (p) => said(p, 'marta', 'table'),
    steps: [
      // She counts what went out at eleven as one of them.
      ['Find three proofs', (p) => proved(p).length + (p.facts?.eleven === 'correction' || said(p, 'marta', 'who') ? 1 : 0) >= 3],
      ['Lay them on her table', (p) => said(p, 'marta', 'table')],
    ],
  },
  {
    id: 'frame',
    title: 'Frame nine',
    text: 'Frank Broman went out on the ferry steps on Gala night for the light, took one frame of the side door by accident, and came back in and photographed the buffet. He has never printed it.',
    given: (p) => said(p, 'frank', 'outside'),
    done: (p) => knows(p, 'negative'),
    steps: [
      ['Get Frank to lower the camera', (p) => said(p, 'frank', 'down')],
      ['Have him print frame nine', (p) => knows(p, 'negative')],
    ],
  },
  {
    id: 'hire',
    title: 'Skates no. 26 out. Hire not closed.',
    text: 'Order 54. One hire skate out for eleven years, and a ten-year-old’s line in crayon that nobody has been allowed to close. The post is yours, so the order is yours: close it, let it stand, or let the girl who took them out sign them in.',
    given: (p) => ((knows(p, 'register') || said(p, 'petra', 'laced')) && knows(p, 'post')) || !!p.facts?.hire,
    done: (p) => !!p.facts?.hire,
  },
  {
    id: 'ending',
    title: 'Where it stops',
    text: 'Liv Åström has skated the start of a child’s figure every night for six years, to the place in the ice where it stops. She wants to know how it ends.',
    given: (p) => said(p, 'liv', 'too'),
    done: (p) => said(p, 'liv', 'rest'),
    steps: [
      ['Find out how the figure was meant to end', (p) => knows(p, 'ending')],
      ['Tell her', (p) => said(p, 'liv', 'rest')],
    ],
  },
  {
    id: 'called',
    title: 'To be called for',
    text: 'Two pairs of skates in the blade shop on fifty-four, a nine and a six, paid for by my father the night he sailed. Nobody has called for them.',
    given: (p) => said(p, 'otto', 'pairs') || read(p, 'pairs'),
    done: (p) => has(p, 'skates'),
    steps: [
      ['Get Otto to talk', (p) => said(p, 'otto', 'cocoa') || said(p, 'otto', 'ticket')],
      ['Call for the nines', (p) => has(p, 'skates')],
    ],
  },
  {
    id: 'twentysix',
    title: 'Skates no. 26',
    text: 'Petra Moss at the Black Swan’s hire counter keeps skate no. 26 laced every night. It has been out on hire since Gala night, signed out by a ten-year-old to a girl who was not a tenant or a guest.',
    given: (p) => said(p, 'petra', 'laced') || read(p, 'hirebook'),
    done: (p) => knows(p, 'register'),
    steps: [
      ['Ask Petra who hired it', (p) => said(p, 'petra', 'who')],
      ['Read the open line in the register', (p) => knows(p, 'register')],
    ],
  },
  {
    id: 'fourth',
    title: 'The fourth child',
    text: 'Edith Moss counted four children at midnight on Gala night and sent them to bed. There should have been three. She has kept the fourth one’s mittens on the organ ever since, holding a stair open.',
    given: (p) => said(p, 'edith', 'mittens'),
    done: (p) => said(p, 'edith', 'name'),
  },
  {
    id: 'lowc',
    title: 'Low C',
    text: 'Edith Moss holds one key of the organ down with a child’s mitten, so that a stair stays open for the girl she miscounted. She will not let it up on a porter’s word. She goes by Petra’s register, and the register has the girl still out on the ice.',
    given: (p) => said(p, 'edith', 'name') || !!p.facts?.loft,
    done: (p) => !!p.facts?.loft,
    steps: [
      ['Find out from Signe what became of her daughter', (p) => said(p, 'signe', 'daughter') || said(p, 'signe', 'call') || p.facts?.hire === 'liv' || !!p.facts?.loft],
      ['See skates no. 26 signed in', (p) => ['struck', 'liv'].includes(p.facts?.hire) && p.facts.call !== 'open'],
      ['Tell Edith', (p) => said(p, 'edith', 'home')],
    ],
  },
  {
    id: 'wool',
    title: 'Left on the tram',
    text: (p) =>
      has(p, 'mittens') && !has(p, 'scarf')
        ? 'Two red mittens, a child’s, that spent eleven years on an organ. Edith Moss wants the girl to have them. Her mother is the nearest I can get.'
        : 'Things Liv Lindholm left behind in the tower on Gala night, when she was eight and was not supposed to be in it. Her mother ' +
          mother(p.facts ?? {}),
    given: (p) => has(p, 'scarf') || has(p, 'mittens') || !!p.facts?.wool,
    done: (p) => !!p.facts?.wool,
  },
  {
    id: 'visiting',
    title: 'LIV (VISITING)',
    text: (p) =>
      read(p, 'pegs')
        ? 'A coat peg in the shut daycare on eight, labelled in crayon for a visitor on the night of the Gala, with a loop of orange wool where something hung. Nina and Gustav had the pegs beside it. They live on six, by the indoor sea.'
        : 'Nina Holst and Gustav Eklund were in the night daycare on eight on the night of the Gala, seven and nine. Something happened there they will not talk about.',
    given: (p) => read(p, 'pegs') || said(p, 'nina', 'gala'),
    done: (p) => knows(p, 'peg'),
    steps: [
      ['Find what is left in the daycare', (p) => read(p, 'pegs')],
      ['Get Nina and Gustav to tell it', (p) => knows(p, 'peg')],
    ],
  },
  {
    id: 'tablenine',
    title: 'Table nine',
    text: 'Ida kept a table for two in the Panorama tonight, at ten, and drank one cup. The waiter says she does it every year. Ask him what she does after.',
    given: (p) => read(p, 'tablenine') || said(p, 'rolf', 'here'),
    done: (p) => said(p, 'rolf', 'years'),
  },
  {
    id: 'view',
    title: 'The view to be kept',
    text: 'Order 6. Every table in the building kept laid, and a sunset on the Panorama window at eleven at night. The post is yours, so the order is yours: strike it, let it stand, or put it in your own words.',
    given: (p) => ((knows(p, 'tables') || knows(p, 'projection')) && knows(p, 'post')) || !!p.facts?.view,
    done: (p) => !!p.facts?.view,
  },
  {
    id: 'nine',
    title: 'Nine seconds',
    text: 'Behind the door of 8C, in East Hall, a loudspeaker takes a step every nine seconds. The wire goes up through the ceiling, towards the air floor.',
    given: (p) => read(p, 'eastdoor'),
    done: (p) => read(p, 'eastdoor') && knows(p, 'occupancy'),
  },
  {
    id: 'walk',
    title: 'Thirty-one steps',
    text: 'The Night Manager over the lobby is Ada Wik, in a tray of gravel: thirty-one steps, window to door, and a cough. Leon Strand records every room before she walks in it. He may know where she got him.',
    given: (p) => knows(p, 'pacing'),
    done: (p) => knows(p, 'ownWalk'),
  },
  {
    id: 'takeone',
    title: 'Take one',
    text: 'Ada Wik and Leon Strand can make any sound there is, once they have been told whose it is. You are the only person who was a foot away from this one.',
    given: (p) => said(p, 'leon', 'ask') || !!p.facts?.knock,
    done: (p) => !!p.facts?.knock,
    steps: [
      ['Tell them what you heard', (p) => said(p, 'leon', 'made')],
      ['Knock', (p) => knows(p, 'knocked')],
      ['Say what goes on the label', (p) => !!p.facts?.knock],
    ],
  },
  {
    id: 'whoever',
    title: 'Whoever you were, just then',
    text: 'There is a knock in the recorder on your shoulder, with your own name on the label. Leon Strand says you ought to play it to somebody.',
    given: (p) => p.facts?.knock === 'honest',
    done: (p) => said(p, 'signe', 'tape'),
  },
  {
    id: 'occupancy',
    title: 'Maintain the appearance of occupancy',
    text: 'Order 8. Five hundred and fifty-nine empty flats are given a walk from the Foley Room on ten, so the building sounds let. The post is yours, so the order is yours: strike it, let it stand, or put it in your own words.',
    given: (p) => (knows(p, 'occupancy') && knows(p, 'post')) || !!p.facts?.occupancy,
    done: (p) => !!p.facts?.occupancy,
  },
  {
    id: 'eleven',
    title: 'Eleven o’clock',
    text: (p) =>
      p.facts?.eleven === 'settlement'
        ? 'What you read out at eleven was the rest of the settlement. The report did not go out.'
        : p.facts?.reader === 'elias'
          ? 'Oona Niemi has written you in against 23:00, at the second microphone on her desk on ten. She wants you on the mark two minutes before, and she does not hold eleven for people.'
          : p.facts?.reader === 'signe'
            ? 'Signe Lindholm has gone up to ten with the correction. It goes out on every loudspeaker in the building at eleven.'
            : 'The notices go out on every loudspeaker in the building at eleven, from Oona Niemi’s desk on ten. The report could go out with them, if it says that somebody came, and if there is somebody to read it. Ten is lit from a quarter to.',
    given: loudspeaker,
    done: (p) => p.facts?.eleven === 'correction',
    // Not in the middle of the gap, while the lamp is still on. And not when
    // he goes over the roofs at eleven, sitting down, and Signe is up on ten.
    lost: (p) =>
      loudspeaker(p) &&
      (p.beats?.includes('eleven')
        ? p.facts?.air !== 'live'
        : !!p.facts?.night && !(p.facts.reader === 'signe' && p.minutes >= eleven)),
    steps: [
      ['Put your name to a report that says she came', (p) => amended(p) || p.facts?.strikeReport === 'fabricated'],
      ['Find somebody to read it', (p) => !!p.facts?.reader],
      ['Have them hear who kept the door shut', (p) => p.facts?.eleven === 'correction'],
    ],
  },
  {
    id: 'notices',
    title: 'Notices to be read as recorded',
    text: 'Order 10. Every night the notices go out from a reel on Oona Niemi’s desk, in the voice from twelve. The post is yours, so the order is yours: strike it, let it stand, or put it in your own words.',
    given: (p) => (knows(p, 'notices') && knows(p, 'post')) || !!p.facts?.notices,
    done: (p) => !!p.facts?.notices,
  },
  {
    id: 'saucer',
    title: 'For the door',
    text: 'A saucer comes up from the orchard on B7 every night. Printed underneath: FOR THE DOOR. None has ever gone back down.',
    given: (p) => knows(p, 'forTheDoor'),
    done: (p) => flag(p, 'bengt', 'saucer'),
  },
  {
    id: 'pear',
    title: 'Tonight’s pear',
    text: 'Bengt Granlund has sent a pear up for the door every night since the strike. Nobody has told him who it was for, or to stop.',
    given: (p) => knows(p, 'orchard'),
    done: (p) => !!p.facts?.pear,
  },
  {
    id: 'toast',
    title: 'Toast, with a pear in it',
    text: 'Behind the yellow door in the orchard there is a second breakfast, with a pear cut in it, and a chair nobody has sat in. Whoever lays it thinks it is obvious who it is for.',
    given: (p) => knows(p, 'toast'),
    done: (p) => knows(p, 'toastTold'),
    steps: [
      ['Find out who lays it, and who for', (p) => knows(p, 'toastFor') || knows(p, 'toastTold')],
      ['Tell him', (p) => knows(p, 'toastTold')],
    ],
  },
  {
    id: 'conference',
    title: 'Two hands, porter',
    text: 'It was never the porter’s pear. The best one on the tray went up every night for the relief, when she came. This is tonight’s, on its saucer, and she is in the building.',
    given: (p) => p.facts?.pear === 'relief',
    done: (p) => !!p.facts?.fed,
  },
  {
    id: 'cold',
    title: 'It goes cold',
    text: 'Eleven years of breakfasts behind a yellow door, and a man who goes by every morning with a barrow. One of them has to sit down, and the other has to come downstairs.',
    given: (p) => said(p, 'frida', 'pear') || !!p.facts?.bengt,
    done: (p) => !!p.facts?.table,
    steps: [
      ['Get him to the table', (p) => !!p.facts?.bengt],
      ['Get her to the bottom of the ladder', (p) => !!p.facts?.frida],
      ['See him eat it', (p) => !!p.facts?.table],
    ],
  },
  {
    id: 'eight',
    title: 'A minute a night',
    text: 'The Bureau has returned the strikers’ pledge. It does not tell anybody when it returns a thing. Eight of the watches belong to people still in the building, and every one of them has been missing something at twenty to midnight.',
    given: (p) => p.facts?.pledge === 'returned',
    done: (p) => eight.every(([, id, key]) => said(p, id, key)),
    steps: eight.map(([text, id, key]) => [text, (p) => said(p, id, key)]),
  },
  {
    id: 'chapel',
    title: 'What was said in the chapel',
    text: 'The union met in the chapel on strike night, and it has been chained since. Something was minuted there about you.',
    given: (p) => knows(p, 'strikeOpen') || has(p, 'committee-key') || knows(p, 'heOpen'),
    done: (p) => knows(p, 'heOpen'),
  },
  {
    id: 'corner',
    title: 'Where he was standing',
    text: '“He’ll open.” Your father said it to thirty-four people. At twenty to midnight he left the fire, and nobody has said where he went.',
    given: (p) => knows(p, 'heOpen'),
    done: (p) => knows(p, 'corner'),
  },
  {
    id: 'union',
    title: 'The union’s post',
    text: 'Signe wrote to the committee of the Tower Staff Union and the letter came back unopened. It is not yours to read. It may still be somebody’s to open.',
    given: (p) => has(p, 'union-letter') || knows(p, 'unionHeard'),
    done: (p) => knows(p, 'unionHeard'),
  },
  {
    id: 'lanes',
    title: 'Until the last guest has bowled',
    text: 'Order 2. The lanes stay open until the last guest has bowled, and Lennart Fors has been the last guest for eleven years. While he bowls, the strike has not ended. The post is yours, so the order is yours: strike it, or let it stand. Or find him a better reason to stop.',
    given: (p) => (knows(p, 'strikeOpen') && knows(p, 'post')) || !!p.facts?.lanes,
    done: (p) => !!p.facts?.lanes,
  },
  {
    id: 'motion',
    title: 'A motion on lane four',
    text: (p) =>
      knows(p, 'motionTabled') && !knows(p, 'strikeWon')
        ? 'Lennart Fors moved that the strike be declared won. You would not second it while the side door is shut, and he has tabled it until you have been through.'
        : 'Lennart Fors has moved that the strike be declared won, by attendance of the relief. A committee wants two to carry it.',
    given: (p) => knows(p, 'unionHeard'),
    done: (p) => knows(p, 'strikeWon'),
  },
  {
    id: 'minuted',
    title: 'Tell her it was minuted',
    text: 'The union has heard Signe Lindholm, eleven years late. She does not know it yet.',
    given: (p) => knows(p, 'unionHeard'),
    done: (p) => said(p, 'signe', 'heard'),
  },
  {
    id: 'barrel',
    title: 'The strike barrel',
    text: 'Olaf Brandt laid down a barrel on strike night, not to be broached until the dispute ends. It has ended, and he has not been told.',
    given: (p) => knows(p, 'strikeWon'),
    done: (p) => said(p, 'olaf', 'won'),
  },
  {
    id: 'measures',
    title: 'Eight measures',
    text: 'It took eight people to make the strike cider, and each of them put something in. Olaf Brandt’s jug has a measure in it for the seven others, and one over.',
    given: (p) => said(p, 'olaf', 'jug'),
    done: (p) => said(p, 'olaf', 'empty'),
    steps: [
      ...eight.filter(([, who]) => who !== 'olaf').map(([where, who]) => [where, (p) => said(p, who, 'cider')]),
      ['The one over', (p) => knows(p, 'signeCider')],
      ['Take him back his jug', (p) => said(p, 'olaf', 'empty')],
    ],
  },
  {
    id: 'collector',
    title: 'The Collector’s door',
    text: 'His key was behind eleven years of post. His flat is on your floor, and you have never been in it.',
    given: (p) => has(p, 'collector-key') || knows(p, 'papers') || p.facts?.collector === 'home',
    done: (p) => knows(p, 'papers'),
  },
  {
    id: 'deliveries',
    title: 'To be left inside his door',
    text: 'Order 4. A paper a day for the Collector, stacked by date and never unfolded. The post is yours, so the order is yours: strike it, let it stand, or put it in your own words.',
    given: (p) => (knows(p, 'papers') && knows(p, 'post')) || !!p.facts?.deliveries,
    done: (p) => !!p.facts?.deliveries,
  },
  {
    id: 'tag',
    title: 'A torn luggage tag',
    text: 'Torn clean through the loop. The other half is tied to something, somewhere in the building.',
    given: (p) => has(p, 'luggage-tag') || knows(p, 'trunk'),
    done: (p) => knows(p, 'trunk'),
  },
  {
    id: 'cage',
    title: 'Cage 4B',
    text: 'Your own boxes are in the storage on B1, where you left them the day you moved out of the flat. The floor down there is under a foot of water.',
    // Bengt can tell him whose coat it is. Only the cage shows him the name.
    given: (p) => has(p, 'orchard-boots') || read(p, 'cage'),
    done: (p) => read(p, 'cage'),
  },
  {
    id: 'mother',
    title: 'The singer in the Jazz Bar',
    text: 'She has sat at the same table on your round every night for eleven years. You have never stopped at it.',
    given: (p) => !!p.people?.selma,
    done: (p) => knows(p, 'selmaAnswered'),
  },
  {
    id: 'plate',
    title: 'The way to the boat',
    text: 'The student in the library has an atlas open at the harbour, and something of Ida’s in it.',
    given: (p) => !!p.people?.mira,
    done: (p) => knows(p, 'ida'),
  },
  {
    id: 'reel',
    title: 'The lighthouse reel',
    text: 'Vera Holm watches the same reel of a lighthouse every night, because nothing happens in it to anyone. Watch it with her.',
    given: (p) => !!p.people?.vera,
    done: (p) => knows(p, 'arvidAlive'),
  },
  {
    id: 'flag',
    title: 'Nothing to go',
    text: 'There is a letter box on the slip at Island Light, with the flag down. It is so full that it will not shut, and your father says that there is nothing in it for the post.',
    given: (p) => said(p, 'island', 'box'),
    done: (p) => !!p.facts?.named,
  },
]

// What has changed since he was last told. A task that is done or over stays
// so: nothing is announced twice, and nothing done comes open again.
export function review(progress) {
  const told = (progress.tasks ??= {})
  const news = []
  for (const task of tasks) {
    if (told[task.id] === 'done' || told[task.id] === 'lost') continue
    const state = task.done(progress) ? 'done' : task.lost?.(progress) ? 'lost' : task.given(progress) ? 'open' : null
    if (!state || told[task.id] === state) continue
    told[task.id] = state
    news.push([state, task])
  }
  return news
}
export const headline = ([state, task]) =>
  (state === 'open' ? 'New task: ' : state === 'done' ? 'Task complete: ' : 'Task over: ') + task.title

// The journal's page: every task he has been told of, with its steps ticked.
export function book(progress) {
  return tasks
    .filter((task) => progress.tasks?.[task.id])
    .map((task) => ({
      id: task.id,
      title: task.title,
      state: progress.tasks[task.id],
      text: typeof task.text === 'function' ? task.text(progress) : task.text,
      steps: (task.steps ?? []).map(([label, met]) => [label, !!met(progress)]),
    }))
}
