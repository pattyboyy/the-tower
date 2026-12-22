import { cleared } from './air.js'
import { aboard } from './ferry.js'
import { wearing } from './items.js'
import { bell } from './locks.js'
import { settled } from './reading.js'

// The island, from three in the morning until it is light (bible 12.2, 12.3):
// a slip, a step, one room, eighty-four stairs and a lamp. He has been expected
// for eleven years, and nobody is going to say so. His father talks about the
// wind, and asks after him in the third person, and has not said his name since
// the night of the Gala. It is the last thing in the game.
const say = (text, to, when) => ({ text, to, when })
const him = 'Your father'
const her = 'Ida Vale'
const purser = 'The purser'
const over = (s) => s.facts.night === 'roofs'
const pledged = (s) => s.facts.pledge === 'returned'
const signe = (s) => (s.met('signe') || s.met('ferry', 'signe') ? 'Signe Lindholm' : 'A woman in a ferry cap')
// She is in the building, with the keys, and he left her there.
const got = (s) => !aboard(s) && (s.met('sidedoor', 'open') || s.met('sidedoor', 'written') || s.met('ida', 'relief'))
const left = (s) => over(s) && s.facts.atStep === 'left'
const kept = (s) => !aboard(s) && !got(s) && !left(s) && s.facts.nightKeys === 'signe'
// They held the other thing he had signed out to him, and asked him.
const hollow = (s) => !!s.knows.logSaysNot || !!s.knows.hollow
const winding = (s) => !!s.facts.wound
const mine = (s) => s.facts.wound === 'elias'
const told = (s) => s.visited('now') || s.visited('turning')
const hhmm = (m) => String(Math.floor((22 * 60 + 17 + m) / 60) % 24).padStart(2, '0') + ':' + String((17 + m) % 60).padStart(2, '0')
// When the side door opened, by a clock three hours away.
const at = (s) => {
  const m = s.facts.over ?? s.minutes()
  return hhmm(m >= bell ? bell + 1 : m)
}
const early = (s) => s.facts.night === 'hour-early'
const onTime = (s) => at(s) === '23:40'
// Ida has asked him every year why he went. She may have had the answer tonight.
const toldHer = (s) => ['hut', 'ida', 'ferry'].some((x) => s.met(x, 'corner')) || ['ida', 'ferry'].some((x) => s.met(x, 'shoes'))
// Eight measures in the jug, and eight people who were at the fire.
const dry = (s) => !!s.knows.signeCider && ['bengt', 'lennart', 'frida', 'marta', 'ivar', 'karin', 'sylvia'].every((id) => s.met(id, 'cider'))
const own = (s) => !s.wearing('skates') && !s.wearing('orchard-boots')

// --- the slip ----------------------------------------------------------------
const he = ['Arithmetic', 'You are four feet away from him. He has gone round by way of Ida, and that is nearer seven.']
const cold = '“Is he cold?” he says.'
const there = [[her, '“He’s <i>there</i>, Pappa,” says Ida. “You can ask him.”']]
const fine = [say('“I’m all right.”', 'sack')]
const ashore = [
  say('Look round, at the gangway.', 'booked', (s) => aboard(s) && !s.visited('booked')),
  say('Look round, at the gangway.', 'malte', (s) => over(s) && !s.visited('malte') && !aboard(s)),
  say('See who is behind her.', 'malte', (s) => over(s) && !s.visited('malte') && s.visited('booked')),
  say('Give him a hand with the oil.', 'cart', (s) => (!aboard(s) || s.visited('booked')) && (!over(s) || s.visited('malte'))),
]

// --- the kitchen -------------------------------------------------------------
const topic = (text, to, when) => say(text, to, (s) => !s.visited(to) && (!when || when(s)))
const hub = [say('“Something else.”', 'kitchen')]
// He writes to her once they both know who was at the corner.
const late = (s) => (s.visited('relief') || s.visited('again')) && !!s.knows.corner
const writes = [
  topic('“She remembers you.”', 'sign', (s) => late(s) && !!s.knows.manAtCorner),
  topic('“You ought to write to her.”', 'sign', (s) => late(s) && !s.knows.manAtCorner),
]
const about = [
  topic('“You looked at my feet.”', 'feet'),
  topic('“Why didn’t you knock?”', 'why', (s) => !!s.knows.corner),
  topic('“You told them that I’d open.”', 'vouched', (s) => !!s.knows.heOpen),
  topic('“‘The log says not.’”', 'log', hollow),
  topic('“The relief got in.”', 'relief', got),
  topic('“I left her the keys. The relief.”', 'relief', kept),
  topic('“She knocked again, tonight. I stayed where I was.”', 'again', left),
  ...writes,
  topic('“The strike’s won. It’s been minuted.”', 'won', (s) => !!s.knows.strikeWon),
  topic('“You haven’t opened the little one.”', 'parcel', pledged),
  topic('“Mother’s still at her table.”', 'mother', (s) => !!s.knows.mother || !!s.knows.selmaAnswered || !!s.knows.selmaTold || s.met('selma', 'round')),
  topic('“Olaf pours you one. Every night.”', 'glass', (s) => s.met('olaf', 'glass')),
  topic('“You’re on at the cinema.”', 'film', (s) => s.met('vera', 'sit')),
  topic('“I called for the skates.”', 'skates', (s) => s.has('skates')),
  topic('“There are two pairs of skates at Otto’s.”', 'skates', (s) => !s.has('skates') && !!s.knows.pairs),
  topic('Put the strip of photographs on the table.', 'strip', (s) => s.has('photographs')),
  topic('Put the service watch on the table.', 'watch', (s) => s.has('service-watch')),
  topic('Put the jug on the table.', 'jug', (s) => s.carrying('jug') && !dry(s)),
  topic('“Who’s the pear for?”', 'pear'),
  topic('Put your pear next to it.', 'pears', (s) => s.visited('pear') && s.carrying('pear')),
  topic('See what Ida has found on the dresser.', 'dresser'),
  topic('Hang the coat up.', 'late', (s) => s.facts.peg === 'kept'),
  say('Look at the clock.', 'ten'),
]
const anything = (s) => about.slice(0, -1).some((x) => x.when(s))
const been = (s) => [...new Set(about.slice(0, -1).map((x) => x.to))].filter((to) => s.visited(to)).length

// A silence, and somebody who would be very glad to have it filled in for him.
const hush = {
  id: 'hush',
  stat: 'morale',
  voice: 'Composure',
  difficulty: 12,
  question: 'Leave it where it is, and see what he does with it.',
  miss: 'let',
  mods: [
    [1, 'He let you in'],
    [1, 'There is a peg with your name on it'],
    [1, 'You have read what he wrote', (s) => !!s.knows.letter],
    [1, 'Somebody told you what he was like the night he said it', (s) => !!s.knows.selmaTold],
    [-1, 'He would be so grateful'],
  ],
}
const nows = '“I kept thinking, <i>now</i>,” says your father.'
const waited = 'My father stood at the corner, and thought that I would open the door now. And then he thought, now. So did I.'
const asked = 'The last thing that my father asked Ida about me was whether I had ever said why. He cut it off with scissors. I told him.'
const because = (line, more = {}) => ({ after: 'kitchen', entry: asked, line, choices: hub, ...more })

// --- the lamp ----------------------------------------------------------------
const four = [
  say('Read the board.', 'board', (s) => !s.visited('board')),
  say('“Why does it have to be you?”', 'whose', (s) => !s.visited('whose')),
  say('“I’ll do it.”', 'wind'),
  say('Hold the lantern for him.', 'held'),
]
const outside = [
  say('“I’ve got it. Go and sit down.”', 'down', mine),
  say('Go out on the gallery with him.', 'gallery'),
]
const numbers = ['none of them', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'all of them']

export const island = {
  id: 'island',
  name: him,
  role: 'Keeper',
  title: 'Island Light',
  hush: true,
  start: 'gangway',
  nodes: {
    gangway: {
      speaker: 'A man with a lantern',
      direction: 'It has stopped raining. The gangway goes down on to wet concrete. The purser throws a rope without looking, and it is caught without looking, and made fast.',
      line: 'He holds the lantern up, to see who it is. He has an oilskin on, and a jersey, and a telescope round his neck on a piece of string. He looks at Ida for a good while. “It’ll go round south-west,” he says, “by morning.”',
      others: [[her, '“Hello, Pappa,” says Ida.']],
      thought: ['Memory', 'That was him saying hello. He used to say it to you, on the stairs, at the end of every shift.'],
      choices: [say('Go down the gangway.', 'nine')],
    },
    // The light under a door, and what was standing in it.
    nine: {
      direction: 'The lantern comes down the rail and along the planks, and stops a foot off the ground. He is not looking at your face. He is looking at your feet.',
      line: (s) =>
        s.wearing('skates')
          ? '“You called for them, then,” says your father.'
          : s.wearing('orchard-boots')
            ? '“Those aren’t yours,” says your father. They are Bengt Granlund’s, you tell him. “He’ll want them back.”'
            : '“Nine,” says your father.',
      thought: (s) =>
        s.wearing('skates')
          ? ['Composure', 'You are standing on a wet slip in a pair of skates. It seems to have been the right thing to do.']
          : s.wearing('orchard-boots')
            ? ['Observation', 'He looks put out. He had been going to say something else.']
            : s.knows.letter
              ? ['Memory', '<i>I saw the light under it and your shoes in the light.</i> He is making sure.']
              : s.knows.corner
                ? ['Observation', 'He has not had to ask. He has seen them before, and you know where.']
                : ['Observation', 'He has not had to ask, or to measure them.'],
      choices: [say('“It’s me, Father.”', 'me'), say('“Good evening.”', 'evening'), say('Say nothing.', 'quiet')],
    },
    me: {
      line: '“Yes,” says your father. He seems to have thought as much. He turns round to Ida. ' + cold,
      others: there,
      thought: he,
      choices: fine,
    },
    evening: {
      line: '“Morning,” says your father. He is right. It has gone three, and it would go in the book as the next day. He turns round to Ida. ' + cold,
      others: there,
      thought: he,
      choices: fine,
    },
    quiet: {
      line: 'Your father does not say anything either. You had forgotten how good the two of you used to be at it. After a while he turns round to Ida. ' + cold,
      others: there,
      thought: he,
      choices: fine,
    },
    sack: {
      speaker: purser,
      entry: 'Our father met the boat with a lantern. He had come for the post. It was a letter from Ida, to say that we were coming, and he read it to the end with both of us standing in front of him.',
      direction: 'The purser comes down sideways, with the sack over one shoulder and a drum of lamp oil under the other arm.',
      line: (s) =>
        '“There’s the one for you,” says the purser, “and there’s the lady who wrote it.” Your father takes the letter, and lets the rest of that go by. He opens it there and then, with his thumb, and holds it up to the lantern, and reads it.' +
        (pledged(s) ? ' “And there’s a little one from the Bureau,” says the purser. “It’s ticking. I didn’t like to ask.” It goes into the pocket of the oilskin.' : ''),
      others: [[him, '“‘Both of us,’” he reads out. He looks up, and counts. “So you are,” says your father.']],
      choices: ashore,
    },

    // The woman at the corner of the alley, if he has brought her with him.
    booked: {
      direction: (s) => signe(s) + ' has come to the top of the gangway, to see how the rope has been done. Your father takes his cap off. He had not taken it off for Ida.',
      line: '“You went home,” says your father.',
      others: (s) => [[signe(s), s.met('signe') ? '“You told me to,” says Signe Lindholm.' : '“You told me to,” she says.']],
      thought: (s) =>
        s.met('signe', 'father')
          ? ['Composure', 'She has had the whole of the crossing to get ready for this. So has he. He has had it eleven times.']
          : ['Observation', 'She has not seen his face before. It was dark, and there was a coat. It is the voice that she has turned round to.'],
      choices: [say('Wait.', 'owed')],
    },
    owed: {
      line: '“I said that I’d see it put right,” says your father. “I’m sorry.” It comes out all in one piece. He has had it by him for a long time, and it has kept.',
      others: (s) => [
        [
          signe(s),
          (s.met('signe', 'sorry')
            ? '“I told him that you could send your own,” says Signe Lindholm.'
            : s.met('signe')
              ? '“I wrote to them about you,” says Signe Lindholm. “I said that there was a man who had seen.”'
              : '“I wrote to them about you,” she says. “I said that there was a man who had seen.”') + ' She looks at the wind, getting at what hair he has. “Thank you,” she says. “Put your cap on.”',
        ],
      ],
      thought: ['Instinct', 'So he can do it. He can do it for her. It is only with you that it sticks.'],
      choices: [say('“It’s been put right.”', 'witness', cleared), say('“It hasn’t been put right yet.”', 'witness', (s) => !cleared(s))],
    },
    witness: {
      facts: { seen: 'signe' },
      aside: true,
      morale: 1,
      speaker: signe,
      entry: 'My father has put his name to the correction, as the man at the corner. The relief held the paper for him.',
      line: (s) =>
        (cleared(s) ? '“It’s been written down right,” she says. “That’s a start.” ' : '“No,” she says. “It hasn’t.” ') +
        (s.knows.toldSigne ? 'She turns to you. “I said that this one was mine to decide. I’ve decided.” ' : '') +
        'She has a sheet of paper with her, folded in four, that has been over the water more than once. She holds it flat against the rail. “There’s room at the bottom.”',
      others: [[him, 'He reads it by the lantern, all the way down, with a finger under the lines. When he gets to the end he does not ask what the room is for. “Put me on it,” says your father.']],
      thought: ['Duty', 'Seen by A. Vale. It wanted a witness. One had always thought so.'],
      choices: ashore,
    },
    malte: {
      speaker: 'Malte Engman',
      direction: 'There is a green silk scarf at the top of the gangway, with Malte Engman behind it. He has his briefcase in front of him, in both hands.',
      line: '“Good <i>morning</i>,” says Malte Engman.',
      others: [[him, 'Your father has a look at the sky. “Not for a while yet,” he says.']],
      thought: (s) => (s.met('ferry', 'arriving') ? ['Attention', 'He got the <i>good</i> exactly right.'] : undefined),
      choices: ashore,
    },

    cart: {
      direction: 'There is a handcart at the head of the slip, for the drums. You have got hold of the handle. So has your father.',
      line: 'Neither of you lets go of it, and neither of you mentions it. After a moment he moves over to the left, and you move over to the right, and it goes up between the whitewashed stones a good deal straighter than it would have done with one.',
      others: [[her, '“Don’t mind me,” says Ida, from behind.']],
      thought: ['Duty', 'Two porters, and the lady is carrying her own suitcase.'],
      choices: [say('Go back for the suitcase.', 'suitcase'), say('Look at the box on the post.', 'box')],
    },
    suitcase: {
      speaker: her,
      line: 'You go back for it. So does your father. That leaves nobody with the cart, and it sets off down the path by itself. Ida stops it with her foot. “I’ve got it,” says Ida. She means all of it.',
      choices: [say('Look at the box on the post.', 'box')],
    },
    // He puts them in, and he has never once put the flag up.
    box: {
      speaker: 'A letter box',
      direction: 'It is on a post by itself, where the slip stops and the path starts. There is a tin flag on the side of it, for the purser to see from the boat. The flag is down.',
      line: 'The flap will not quite shut. There is something white behind it, and something white behind that.',
      others: [[him, '“There’s nothing to go,” says your father. He has not looked round.']],
      thought: ['Observation', 'It has been full for years. The damp has got in at the top one.', 2],
      choices: [say('“It won’t shut.”', 'full'), say('Go on up to the house.', 'step')],
    },
    full: {
      line: '“It’s not for the post,” says your father. He leans on the cart.',
      thought: ['Instinct', 'It is a letter box.'],
      choices: [say('Go on up to the house.', 'step')],
    },

    // --- the step ------------------------------------------------------------
    // The same thing, from the other side of it.
    step: {
      speaker: 'The door',
      direction: 'A white house, and a step, and a door with the paint gone along the bottom. He goes in first, to see to the lamp, and Ida goes in after him. You have stopped to put the cart straight.',
      line: 'The door shuts. It is only the wind. Or it is only thirty years on a door. You are on the step, and it is dark, and there is a line of light along the bottom, and two shoes are standing in the light.',
      thought: ['Attention', 'He is just inside, and he has not gone away. So that is what it looks like from out here.'],
      choices: [say('Knock twice. Wait. Knock once.', 'knock'), say('Try the latch.', 'latch'), say('Stand there.', 'stand', (s) => !s.visited('stand'))],
    },
    stand: {
      line: 'You stand there. The wind goes round the house, and comes back. The shoes stay where they are. “Is there somebody there?” says your father, through the door, in the voice that you have always used for it yourself.',
      thought: ['Composure', 'One of you has to. It has been tried the other way.'],
      choices: [say('Knock twice. Wait. Knock once.', 'knock'), say('Try the latch.', 'latch')],
    },
    knock: {
      cue: 'knock',
      morale: 1,
      entry: 'I knocked at my father’s door, two short and one long. It was open before I had finished.',
      direction: 'Two short. You still have the long one in your knuckles when the door goes away from under it.',
      line: '“Come in,” says your father. “It’s blowing.”',
      thought: ['Arithmetic', 'Two seconds. So that is how long it takes.'],
      choices: [say('Go in.', 'in')],
    },
    latch: {
      entry: 'There is no lock on my father’s door. I opened it myself. He was on the other side of it, with his hand out.',
      direction: 'It is not locked. There is nothing on it to lock. It opens about a foot, and stops against your father, who has his hand out for the other side of it.',
      line: '“I was getting that,” says your father.',
      thought: ['Duty', 'No bolt. Not so much as a hook. And in all this time nothing has come in.'],
      choices: [say('Go in.', 'in')],
    },
    in: {
      direction: 'One room, and it is warm. There is a range, and a dresser, and a table under a lamp, laid for one. In the far corner there is another door, with a stair behind it, and a draught, and something up there ticking.',
      line: '“Shut the door,” says your father. Then he looks as if he would have liked to put it some other way.',
      others: [[her, '“There’s pegs,” says Ida, who has found them.']],
      choices: [say('Shut the door.', 'pegs')],
    },
    // Not all of them have a name on. Two of the three people it was put up for
    // would have known what to do.
    pegs: {
      speaker: 'Three pegs',
      entry: 'There are three pegs inside my father’s door. The middle one has a label under it, gone brown, with my name on. There has never been anything on it.',
      direction: 'The oilskin is on the first of them. Ida’s coat is on the third.',
      line: 'There is nothing on the one in the middle, and by the look of the varnish there never has been. It has a label under it, in a brass holder, in capitals, gone brown. ELIAS.',
      others: [
        [her, '“Where’s <i>my</i> label?” says Ida.'],
        [him, '“You’d not have needed one,” says your father. “You’d have hung it up.”'],
      ],
      thought: ['Memory', 'He has seen you stand in a hall with your coat over your arm, waiting for somebody to say where.'],
      choices: [
        say('Hang up the greatcoat.', 'hang', (s) => s.wearing('greatcoat')),
        say('“It’s your coat. It says so in the collar.”', 'yours', (s) => s.wearing('greatcoat') && !!s.knows.collar),
        say('“I’m all right with it on.”', 'keep', (s) => s.wearing('greatcoat')),
        say('Stand there, in his dinner jacket.', 'jacket', (s) => s.wearing('dinner-jacket')),
        say('“I didn’t bring one.”', 'bare', (s) => !s.wearing('greatcoat') && !s.wearing('dinner-jacket')),
      ],
    },
    yours: {
      line: '“I left it for you,” says your father. “It’s cold, on that door.”',
      thought: ['Memory', 'It was on the hook when you came down, the night after he sailed. Nobody told you whose it was. You thought that it came with the job.'],
      choices: [say('Hang it up.', 'hang'), say('“It is. I’ll keep it on.”', 'keep')],
    },
    hang: {
      facts: { peg: 'hung' },
      aside: true,
      morale: 1,
      entry: 'I hung the porter’s coat on a peg with my name under it.',
      direction: 'It takes some getting out of. You hang it up by the loop, and it goes on hanging there without you.',
      line: 'Your father has a look at it: the shoulders, and the elbows, and the place where the lapel has gone from being held open. “It’s lasted,” he says.',
      thought: ['Composure', 'You are a good deal narrower than you had been led to believe.'],
      choices: [say('Go over to the table.', 'chair')],
    },
    late: {
      after: 'kitchen',
      facts: { peg: 'hung' },
      aside: true,
      morale: 1,
      entry: 'I hung the porter’s coat on a peg with my name under it.',
      line: 'You get up, and take it off, and hang it on the middle one. Nobody remarks on it. When you come back your father has moved your chair a bit nearer to the range.',
      thought: ['Duty', 'If one were called away one could always put it on again.'],
      choices: hub,
    },
    keep: {
      facts: { peg: 'kept' },
      aside: true,
      line: '“You’ll not feel the benefit,” says your father, “when you go out.” It is what he used to say when you were six.',
      thought: ['Duty', 'One might be called away.'],
      choices: [say('Go over to the table.', 'chair')],
    },
    jacket: {
      facts: { peg: 'jacket' },
      aside: true,
      entry: 'I went to see my father in the dinner jacket that he never wore. He hung it up for me.',
      direction: 'He has got the kettle in his hand, and he puts it down again.',
      line: '“Turn round,” says your father. You turn round. He has a good look at the back of it. “I never had it on,” he says. “They’d have wanted a speech.” He takes it off you by the shoulders, and hangs it on the middle peg, and gives you a jersey out of the dresser instead.',
      others: [[her, '“You looked like the <i>band</i>,” says Ida.']],
      thought: ['Memory', 'Thirty years on the side door, and they gave him something to wear so that he could come in by the front.'],
      choices: [say('Go over to the table.', 'chair')],
    },
    bare: {
      facts: { peg: 'bare' },
      aside: true,
      line: '“In <i>this</i>?” says your father. It is on a hanger, you tell him, in the cage on B1. He gets a jersey out of the dresser. It is a size too broad in the shoulder. Then he looks at the peg, and so do you. “Well,” says your father. “It’ll be there.”',
      choices: [say('Go over to the table.', 'chair')],
    },
    chair: {
      cue: 'scrape',
      direction: 'There are two chairs. He takes hold of the second one, and pulls it out, and it makes a noise on the stone that all three of you look at.',
      line: '“It’s not been out,” says your father. There are four clean squares on the floor, where it was.',
      others: [[her, '“Where are you going to sit?” says Ida. She has got the other one. “I’ll stand,” says your father.']],
      thought: (s) => (s.met('olaf', 'glass') ? ['Memory', '<i>I’ll sit down when I’m finished.</i>'] : ['Memory', 'You try to think of him in a chair, and all that you get is the chair.']),
      choices: [say('Sit down.', 'tea')],
    },
    tea: {
      line: 'He has got one cup. He looks along the dresser, as if there might be another one behind it. Ida gets the cup. He has the lid of a flask, and you have a jar that has had brushes in it. “It’s clean,” says your father. He means the jar.',
      thought: (s) => (s.met('ferry', 'post') ? ['Arithmetic', 'One cup. I did say.'] : ['Appetite', 'Hot. Brown. A suggestion of white gloss.']),
      choices: about,
    },
    // He sees to things. It is what he does with his hands while he is talking.
    kitchen: {
      line: (s) => {
        const fills = [
          '“So,” says your father.',
          'He puts some water in the kettle. There was some in it.',
          '“South-west,” says your father. “You can hear it thinking about it.”',
          'He is seeing to the range. It had been seen to.',
          'He takes the lid off the teapot, and looks in, and puts it back.',
          '“You’ll have had your tea,” says your father. You are drinking it.',
          'The light goes past the window. He does not look up. He would if it did not.',
          'Ida has changed the cup for your jar, to see what it was like.',
          'He wipes the table, all the way round the pair of you.',
          '“It’s backed a bit,” says your father. He means the wind.',
          'Ida is reading an old tide table. “It came in,” says Ida.',
          'He has dried the spoon. It was dry.',
          'Ida has found the biscuits. There are two, and she has put out both of them.',
        ]
        return anything(s) ? fills[been(s) % fills.length] : '“Well,” says your father.'
      },
      choices: about,
    },

    // --- what there is to talk about -----------------------------------------
    feet: {
      after: 'kitchen',
      does: (p, s) => {
        s.flags.news = !p.knows.corner
      },
      learns: { corner: true },
      entry: (s) => (own(s) ? 'My father knew my shoes.' : 'My father was looking for my shoes.') + ' He had seen them from the corner of the alley on the night of the Gala, in the light under the side door.',
      line: (s) =>
        (own(s) ? '“I’d seen them before,” says your father. He is saying it to the range. “' : '“I was looking for the other ones,” says your father. He is saying it to the range. “I’d seen those before. ') +
        (s.knows.letter
          ? 'I put that in a letter.” You know, you tell him. It came back, with ten others, and somebody has tied them up with string. “Did you read it?” says your father. You did. He goes over the range from one end to the other with a cloth. “I’d have put it better,” he says.'
          : s.flags.news
            ? 'Under a door. I was at the corner. There was a light along the bottom of it, and your shoes were stood in the light.” You ask him when that was, although there has only been the one night that it could have been.'
            : 'Under a door.” You had heard that, you tell him. “Ah,” says your father. He goes over the range from one end to the other with a cloth.'),
      others: (s) => (toldHer(s) ? undefined : [[her, (s.flags.news ? 'Ida puts the cup down.' : 'Ida wants to know where. You tell her, and she puts the cup down.') + ' “<i>That’s</i> why you went,” says Ida.']]),
      choices: [topic('“Why didn’t you knock?”', 'why'), ...hub],
    },
    why: {
      line: '“It wasn’t my door,” says your father. He had handed the badge in at five that morning. It was in the rules that nobody from the picket was to go near it. He had put it in the rules himself.',
      thought: ['Observation', 'It is a very good answer. He has had it ready for some time.'],
      choices: [{ text: 'Say nothing.', to: 'now', check: hush }, say('“No. It wouldn’t have been right.”', 'let')],
    },
    // The one thing they have both done.
    now: {
      result: 'hush',
      morale: 1,
      entry: waited,
      direction: 'The clock has it to itself for a bit. Your father takes hold of the rail along the front of the range.',
      line: nows + ' “She’d knocked, and I could see you were stood there. I thought, he’ll do it now. And then I thought, now.” He gives that some thought. “And then it was a quarter to.”',
      thought: ['Memory', 'You were on the other side of it. It is what you were thinking.'],
      choices: [say('“So was I.”', 'both'), say('“You could have shouted.”', 'shout'), say('“I wanted you to have to knock.”', 'stalemate', (s) => s.facts.why === 'knock')],
    },
    let: {
      after: 'kitchen',
      result: 'hush',
      line: 'You find that you are telling him that it was a long time ago, and that it was raining. “It was,” says your father. He is very much obliged to you. You both have a look at the range.',
      thought: ['Composure', 'That was kind. It shut like a door.'],
      choices: hub,
    },
    both: {
      after: (s) => (!winding(s) ? 'kitchen' : mine(s) ? 'chalk' : 'gallery'),
      line: (s) =>
        mine(s)
          ? 'The handle stops. When you do look round he has got as far as your face, and he seems to be having some trouble with it, as if he had been told to look out for somebody younger. “That’s two of us, then,” says your father. “Don’t let it run back.”'
          : 'Your father looks round. He gets as far as your face, this time, and he seems to have some trouble with it, as if he had been told to look out for somebody younger. “That’s two of us, then,” says your father.',
      choices: [
        say('Go on winding.', 'chalk', (s) => mine(s) && !s.visited('chalk')),
        say('Go out on the gallery with him.', 'gallery', (s) => s.facts.wound === 'arvid'),
        say('“Something else.”', 'kitchen', (s) => !winding(s)),
      ],
    },
    shout: {
      after: 'kitchen',
      line: '“You’d have opened it for me,” says your father. He shakes his head. “It had to be you that did it. I’d said.”',
      choices: [say('“I wanted you to have to knock.”', 'stalemate', (s) => s.facts.why === 'knock' && !s.visited('stalemate')), ...hub],
    },
    // He would have opened it if his father had knocked. His father would not
    // knock, because then he would have opened it.
    stalemate: {
      after: 'kitchen',
      entry: 'I had wanted my father to have to knock. He was thirty yards off, wanting me not to need it.',
      line: '“Well,” says your father, after a time. “I was only round the corner.”',
      thought: ['Arithmetic', 'Thirty yards, and two men waiting for the other one to go first. I have tried it both ways round, and it comes to eleven years.'],
      choices: hub,
    },
    vouched: {
      entry: 'My father told thirty-four people that I would open the door, and he never told me that he had said it. He thinks that he ought to have.',
      line: (s) =>
        '“I did,” says your father. “It was going round the room. What if he won’t. I was on my feet before I’d thought.” He looks for something to do, and the teapot is nearest. ' +
        (s.met('otto', 'hello') || !!s.knows.pairs ? '“Otto thought that I should have asked you. He never said. He filed the one skate, the whole time that I was stood there.”' : '“I thought afterwards that I might have asked you. I was on the boat by then.”'),
      choices: [say('“I’d have said yes.”', 'yes'), ...hub],
    },
    yes: {
      after: 'kitchen',
      line: '“I know you would,” says your father. “That’s why I didn’t ask.”',
      thought: ['Arithmetic', 'It would have come out the same. There would only have been two of you who knew about it.'],
      choices: hub,
    },
    log: {
      entry: (s) => (s.knows.corner ? 'My father knew that the report was wrong when they read it out.' : 'They read my report out to my father, by the front doors.') + ' He knew the handwriting. He had taught me the capitals.',
      line: (s) => '“It did say not,” says your father. ' + (s.knows.corner ? 'He had known that it was wrong, you tell him.' : 'You ask him if he believed it.') + ' “I knew the <i>writing</i>,” says your father. “They held it out for me to see, and it was your capitals. I taught you those.”',
      choices: [say('“You might have said.”', 'before'), ...hub],
    },
    before: {
      after: 'kitchen',
      line: '“There were forty people stood there,” says your father. “I’d have had to say it in front of them.” He does not tell you what.',
      choices: hub,
    },
    relief: {
      line: (s) =>
        got(s)
          ? '“What time?” says your father. ' +
            (s.met('ida', 'relief') ? '23:41, you tell him. It’s written down. “And signed for?” It’s on the back of her card.' : (onTime(s) ? 'Twenty to midnight' : at(s)) + ', you tell him. It’s written down. “And signed for?” In capitals.') +
            ' He nods, for some time. He has the look of a man who has had a parcel come. “They told me she was particular,” says your father, “when I booked her.”'
          : '“Has she got a torch?” says your father. She has, you tell him. She brought her own. He nods, for some time. “They told me she was particular,” says your father, “when I booked her.”',
      choices: [...writes, ...hub],
    },
    sign: {
      after: 'kitchen',
      facts: { seen: 'post' },
      aside: true,
      morale: 1,
      entry: 'My father has written to the relief, to go with the correction: seen, from the corner. He put his name to it.',
      direction: 'He gets a pen down from behind the clock, and turns over last year’s tide table, to have something to write on.',
      line: '“I told her that I’d see it put right,” says your father. It takes him two lines, and it does not take him very long. <i>Seen, from the corner. I should have said so. A. Vale.</i> He blows on it. “That can go back with the boat,” he says.',
      thought: (s) => (s.met('ferry', 'wind') || s.visited('strips') ? ['Observation', 'Two lines, along the bottom of a page. He has left them on.'] : undefined),
      choices: hub,
    },
    again: {
      after: 'kitchen',
      entry: 'I told my father that the relief had knocked again, and that I stayed where I was. He said that he would go back for that one, if it was him.',
      line: (s) => '“Did you hear her?” says your father. You did, you tell him. You were on the quay by then. It was thirty yards. He does not say anything about that. ' + (s.knows.corner ? 'He is not in a position to. ' : '') + '“I’d go back for that one,” says your father. “If it was me.”',
      thought: (s) => (s.knows.corner ? ['Composure', 'It was him. He took a boat.'] : undefined),
      choices: [...writes, ...hub],
    },
    won: {
      after: 'kitchen',
      morale: 1,
      entry: 'I told my father that the strike was won. He wanted to know whether anybody had told Olaf Brandt.',
      direction: 'He has the poker in his hand. He puts it down very carefully, in the wrong place.',
      line: (s) =>
        '“Who says?” says your father. Lennart Fors, you tell him: that the relief attended. Moved on lane four, seconded, and carried. “By how many?” ' + (s.met('lennart', 'second') ? 'Three' : 'Two') + ', you tell him. It was unanimous. He looks out of the window for a while, and there is nothing in it but the two of you. “' +
        (s.visited('jug') ? 'Then that was in order,” says your father. He means what was in the jug.' : s.facts.barrel ? 'What was it like?” says your father. He means the barrel.' : 'Has anybody told Olaf Brandt?” says your father. “There’s a barrel.”'),
      others: (s) => (s.facts.barrel || s.visited('jug') ? [[him, (s.visited('jug') ? '' : 'Smoke, you tell him, and pears. ') + '“We thought that it’d be about Tuesday,” says your father.']] : undefined),
      thought: ['Memory', 'He is seventy-one. He looks, for a moment, about as old as you are.'],
      choices: hub,
    },
    // On what he said about somebody, in front of thirty-four people.
    parcel: {
      morale: 1,
      entry: 'The Bureau posted my father his watch back. There was a slip in with it, to say that the condition had been met. He read it twice.',
      direction: 'A small stiff box, from the Bureau of Borrowed Time. In it, in cotton wool, there is a plain pocket watch, with VALE, A. scratched on the back with a pin. It is going.',
      line: 'There is a slip in with it, in copperplate. PLEDGE RETURNED. CONDITION MET. He reads it the way that you have seen him read a gas meter, and then he goes back to the top and reads it again. “I said that you would,” says your father.',
      thought: ['Duty', 'The condition was that the relief be let in. The Bureau is satisfied. The Bureau is never satisfied.'],
      choices: [say('“It’s a bit fast.”', 'fast'), ...hub],
    },
    fast: {
      after: 'kitchen',
      line: '“It always was,” says your father. He hangs it on the nail next to the clock, and stands back, and listens to them disagree.',
      choices: hub,
    },
    mother: {
      entry: 'It was my father who asked my mother to stay. He said that one of them had better stop with me. She has been at that table every night since.',
      line: (s) =>
        (s.met('selma', 'round')
          ? 'Somebody had to be on your round, she says, you tell him. “I asked her that,” says your father. '
          : '“Do you go past it?” says your father. At a quarter past eleven, you tell him. Every night. “That’s right,” he says. “I asked her to.” ') + '“The morning I went. I said, one of us had better stop with him.”',
      others: [[her, '“You never <i>told</i> him that,” says Ida. “I thought she had,” says your father.']],
      choices: [topic('“She sang tonight. One note.”', 'note', (s) => !!s.knows.selmaAnswered), ...hub],
    },
    note: {
      after: 'kitchen',
      line: '“Which?” says your father. The top one, you tell him. He looks at the range, and it is some time before he looks at anything else. “She would,” says your father.',
      choices: hub,
    },
    glass: {
      after: 'kitchen',
      line: '“Does he?” says your father. He puts it at the end of the row, you tell him, with a candle. He says that you never told him you were finished. “I’m not,” says your father. He looks at the clock.',
      choices: hub,
    },
    film: {
      after: 'kitchen',
      line: (s) =>
        '“Am I?” says your father. “What do I do?” You go across with a can, you tell him. He runs through it in his head. “That’s about right,” he says.' +
        (s.met('vera', 'asked') ? ' You had asked her something, you tell him. “I wanted to know if they’d kept you on,” says your father.' : ''),
      choices: hub,
    },
    skates: {
      after: 'kitchen',
      entry: 'I told my father about the skates. The harbour froze, his third winter on the island. He went out and looked at it.',
      line: (s) =>
        (s.has('skates') ? '“Did he keep an edge on them?” says your father. You could shave in them, you tell him. The six is still on the rack.' : '“Has he still got them?” says your father. He files them every night, you tell him, the nine and the six.') +
        ' “It froze over, the third winter,” says your father. “The whole of the harbour, from here to there. I went out and had a look at it.”',
      others: [[her, '“There’s a <i>six</i>?” says Ida.']],
      thought: (s) => (s.has('skate-ticket') ? ['Memory', '<i>For when he’s off.</i> You never were. He would have come across it on foot.'] : undefined),
      choices: hub,
    },
    strip: {
      after: 'kitchen',
      line: 'Three of you, side by side, looking at three different things that are not the camera. “There were four,” says your father. “I cut one off, to go on the relief’s card. So that she’d know you.” He puts his thumb where it was. “It was the only one where you’d looked up.”',
      choices: hub,
    },
    watch: {
      after: 'kitchen',
      take: 'service-watch',
      morale: 1,
      entry: 'I gave my father the watch for thirty years’ service. The company had never got round to it.',
      line: 'He turns it over, and holds it away from him, to read the back. “Thirty years,” says your father. He gives it a few turns, and listens to it. “They might have posted it.”',
      choices: hub,
    },
    jug: {
      after: 'kitchen',
      take: 'jug',
      morale: 1,
      entry: 'There was a measure left in the jug. My father had it standing up, out of the lid of a flask.',
      direction: 'The smell gets out ahead of the cork. His head comes round.',
      line: '“That’s never the barrel,” says your father. He holds out the lid of the flask. He has it standing up, and it takes him a long time, for one mouthful. “I moved that,” says your father. “I said, till it’s over.”',
      choices: hub,
    },
    pear: {
      after: 'kitchen',
      entry: 'There is a pear on my father’s windowsill, on a saucer. It is for the relief. There is no relief. He has it for his breakfast.',
      direction: 'It is on the windowsill, on a saucer, by itself. It came off a tree in half a barrel, round the side, out of the wind.',
      line: '“That’s for the relief,” says your father. There isn’t a relief, you tell him. “No,” says your father. “I have it for my breakfast.”',
      thought: (s) => (s.knows.forTheDoor || s.met('bengt', 'putin') ? ['Memory', 'There is a man on B7 who has been doing the same thing for as long. Neither of them has heard about the other.'] : ['Arithmetic', 'One pear, nightly. It is the only thing in here that is laid for two.']),
      choices: hub,
    },

    pears: {
      after: 'kitchen',
      take: 'pear',
      entry: 'There are two pears on my father’s windowsill. They are off the same tree.',
      line: 'It has come all the way from B7 on a saucer of its own, and it has not got a mark on it. He looks from the one to the other, and turns yours round by the stalk. “That’s the same tree,” says your father. “I’d a cutting of it with me, when I came. In a wet sock.”',
      choices: hub,
    },

    // --- two lines, along the bottom -----------------------------------------
    dresser: {
      speaker: her,
      direction: 'Eleven years of tide tables, with the nights ruled off down the side in pencil, the way you would rule a duty roster. Behind them, a shoebox.',
      line: 'Ida has the lid off it. “These are <i>mine</i>,” she says.',
      others: [[him, '“They’re off yours,” says your father.']],
      choices: [say('See what they are.', 'strips')],
    },
    strips: {
      speaker: her,
      entry: 'At the bottom of every letter to Ida my father asked how I was, and then he cut it off with scissors. He has kept all eleven.',
      direction: 'Eleven strips of paper, two lines deep. She puts them out along the table, in their order, as if it were patience. Every one of them has the same word in it.',
      line: '“‘Is Elias eating?’” reads Ida. “‘Has Elias still got that cough?’” She looks up. “What did you cut them <i>off</i> for?”',
      others: [[him, '“You’d have had to ask him,” says your father. “I’d have <i>asked</i> him,” says Ida. “Yes,” says your father. “That’s what I thought.”']],
      thought: ['Memory', 'So that is where it went. He has been able to write it all along.'],
      choices: [say('“I’ll answer them, if you like.”', 'answers'), say('Leave them in their order.', 'kitchen')],
    },
    answers: {
      speaker: her,
      morale: 1,
      direction: 'Ida reads out the rest of them. You tell him. He goes on with what he was doing, and does it a good deal more quietly.',
      line: (s) =>
        '“‘Does Elias sleep?’” In the daytime, you tell him. Now and again. “‘Has Elias got anybody to cut his hair?’” You have a mirror, you tell him. “It <i>looks</i> like it,” says Ida. “‘Is Elias warm enough, on that door?’” ' +
        (s.wearing('greatcoat') || s.facts.peg === 'hung' ? 'It’s a good coat.' : 'There’s a good coat goes with it.') +
        ' “‘Does Elias still count things?’” “<i>Yes</i>,” says Ida. “‘Has Elias got anybody?’”',
      others: [[him, 'You go along the pair of them, to see. “I’ve got you two,” you tell him. The cloth stops. “That’s not many,” says your father.']],
      choices: [say('“There’s one more.”', 'last')],
    },
    last: {
      speaker: her,
      direction: 'It is this winter’s. It has not gone brown yet.',
      line: 'Ida looks at that one, and does not read it out. She turns it round on the table, and puts it in front of you. <i>Did Elias ever say why?</i>',
      choices: [
        say('“The manager gave an order.”', 'whyOrder'),
        say('“I thought, if she came in, you’d come in behind her.”', 'whyFather'),
        say('“I wanted the desk.”', 'whyDesk'),
        say('“I wanted you to have to knock.”', 'stalemate', (s) => !s.visited('stalemate') && !!s.knows.corner),
        say('“They’d given me your badge.”', 'whyBadge'),
        say('“I don’t know.”', 'whyNone'),
      ],
    },
    whyOrder: because('“I had thirty years of those,” says your father. “I opened it most nights.”', { thought: ['Duty', 'He did <i>what</i>?'] }),
    whyFather: because('“I’d have come in for a warm,” says your father. He thinks about it. “I’d not have stopped. It was your desk.”', { thought: ['Memory', 'You had him behind her with his sleeves rolled up. You had had him there since dinner time.'] }),
    whyDesk: because('“It’s not much of a desk,” says your father. No, you tell him. “Does that drawer still stick?” It’s the left-hand one, you tell him. You have to lift it. “That’s it,” says your father. “You have to lift it.”'),
    whyBadge: because('“It was only brass,” says your father. “It wanted doing every night, or it went green.” You know, you tell him. “I was glad to see the back of it,” he says. “I’d thought you’d have more sense.”'),
    whyNone: because('“No,” says your father. He looks at the clock, and the range, and the door. “I’ve never got to the bottom of mine, either.”'),

    // --- four in the morning -------------------------------------------------
    ten: {
      direction: 'The clock on the wall says ten to four. You could have told it that. So could he.',
      line: 'You have both looked up, and neither of you has moved his head. “It wants winding at four,” says your father.',
      others: [[her, '“Go <i>on</i>,” says Ida. “I’ll see if I can find another cup.”']],
      choices: [say('Go up with him.', 'stair'), say('Stay where you are for a bit.', 'kitchen', anything)],
    },
    stair: {
      speaker: 'The stair',
      direction: 'He goes in front, with the lantern. There is a window at every turn, and he puts his hand to the catch as he goes by, to be sure of it.',
      line: 'So do you.',
      thought: ['Arithmetic', 'Eighty-four. The windows were all shut. They were shut the first time as well.'],
      choices: [say('Go on up.', 'lamp')],
    },
    lamp: {
      direction: 'It is all glass, and it goes round. In the middle there is a lens, taller than either of you, and in the middle of that there is a flame no bigger than your thumb, and between them they are doing the whole of it.',
      line: 'Under the lens there is a clockwork in a case, and a weight on a chain, going down through the floor. There is not much chain left. “It’s good for four hours,” says your father. “Then it stops.”',
      thought: ['Arithmetic', 'Four hours. Then he has not slept for longer than that since he came here.'],
      choices: four,
    },
    board: {
      speaker: 'A blackboard',
      direction: 'It hangs by the handle, and it is ruled in columns, and the columns are full, all but the end of the last one.',
      line: (s) =>
        'The hour, and two initials. The hour, and two initials. It goes down one side and up the other, and it is one hand all the way. There is not a gap in it.' +
        (s.met('letters', 'middle') ? ' One line says ten past four, and he has put a ring round that.' : ''),
      thoughts: [
        ['Duty', 'That is the best-kept board that you have ever seen.'],
        ['Composure', 'Yes. That is what is the matter with it.'],
      ],
      choices: four,
    },
    whose: {
      line: '“It doesn’t,” says your father. He looks at the handle. “They wrote to me about it. They said that they could send a relief.”',
      choices: [say('“What did you tell them?”', 'expecting')],
    },
    expecting: {
      entry: 'The people who own the light offered to send my father a relief. He told them that he was expecting one.',
      line: '“I said that I was expecting one,” says your father.',
      thought: (s) => ['Observation', 'A chair. A peg.' + (s.visited('pear') ? ' A pear on a saucer, every night.' : ' A light, left on.')],
      choices: four,
    },
    wind: {
      cue: 'ratchet',
      facts: { wound: 'elias' },
      direction: 'He gives you the handle. You can see him having to think about how one lets go of it.',
      line: 'It is heavier than it looks, and then it is not. A hundred and eighty, he tells you, and not to let it run back. You can feel the weight coming up through the floors. At about forty he puts his hands in his pockets. Then he takes them out again, to see if that is any better.',
      thought: ['Duty', 'Relief.'],
      choices: [say('Go on winding.', 'turning', (s) => !told(s)), say('Go on winding.', 'chalk', told)],
    },
    held: {
      cue: 'ratchet',
      facts: { wound: 'arvid' },
      entry: 'I held the lantern while my father wound the light. He did not need the lantern.',
      line: 'You hold the lantern. He does not need it. He leans on the top of each one, and his lips move, and at a hundred and eighty he stops, and gives the chalk a look, and writes it up. 04:00. A.V. “That’s that, then,” says your father.',
      thought: ['Arithmetic', 'He has done that about fourteen thousand times. It is a very even hand.'],
      choices: [say('Say nothing.', 'turning', (s) => !told(s)), say('Go out on the gallery with him.', 'gallery')],
    },
    // People will tell you things, if one of you has his back turned.
    turning: {
      learns: { corner: true },
      morale: 1,
      entry: waited,
      direction: (s) => (mine(s) ? 'He is somewhere behind you. You go on turning the handle, and you do not look round.' : 'He is still looking at the board. It is easier to say things to.'),
      line: (s) => (s.visited('why') || s.visited('feet') ? 'It is about the corner, he says.' : 'He was at the corner, he says, that night.') + ' He had gone round to see you do it. ' + nows + ' “She’d knocked, and I could see your shoes. I thought, he’ll do it now. And then I thought, now.” ' + (mine(s) ? 'The weight comes up another floor.' : 'He puts the chalk straight on its ledge.') + ' “And then it was a quarter to.”',
      thought: ['Memory', 'You were on the other side of it. It is what you were thinking.'],
      choices: [say('“So was I.”', 'both'), say('Go on winding.', 'chalk', mine), say('Go out on the gallery with him.', 'gallery', (s) => !mine(s))],
    },
    chalk: {
      direction: 'A hundred and eighty. The weight has come up as far as it goes, and over your head the whole of the light leans round, and goes on.',
      line: 'He holds out the chalk. It has been worn down on the one side, by the one hand. There is a line on the board already, with nothing on it.',
      choices: [say('Write the hour, and your initials.', 'initials'), say('Write RELIEF APPEARED.', 'appeared')],
    },
    initials: {
      facts: { board: 'initials' },
      aside: true,
      morale: 1,
      entry: 'I wound the light at four in the morning, and wrote it up. My father read it. “The log says so,” he said.',
      direction: '04:00. E.V. It looks very white up there, underneath the others.',
      line: 'Your father reads it. He reads it for about as long as if there were a page of it. “Well,” he says. “The log says so.”',
      thought: (s) => (hollow(s) ? ['Memory', 'They held something else of yours out to him once, by the front doors, and asked him. He looked at that for a good while, too.'] : undefined),
      choices: outside,
    },
    appeared: {
      facts: { board: 'relief' },
      aside: true,
      morale: 1,
      entry: 'I wound the light at four in the morning, and wrote it up: relief appeared. My father read it. “The log says so,” he said.',
      direction: 'RELIEF APPEARED 04:00. E. VALE. You do it in capitals. They are quite good ones.',
      line: 'Your father reads it. He reads it for about as long as if there were a page of it. “Well,” he says. “The log says so.”',
      thought: (s) => (hollow(s) ? ['Memory', 'They held something else of yours out to him once, by the front doors, and asked him. He looked at that for a good while, too.'] : undefined),
      choices: outside,
    },
    // The only thing that he has never been told.
    down: {
      facts: { sat: true },
      aside: true,
      morale: 1,
      cue: 'scrape-far',
      entry: 'I told my father that I had got it. He went downstairs, and he sat down.',
      line: 'He looks at the flame, and the board, and the handle, and you, and he cannot find anything the matter with any of it. “It wants looking at now and again,” says your father. You’ll look at it, you tell him. He goes down. He does not stop at the windows. And then, a long way under you, a chair goes back on a stone floor, and creaks.',
      thought: (s) => (s.met('olaf', 'glass') ? ['Memory', 'He’s finished. Somebody will have to tell Olaf Brandt.'] : ['Attention', 'That was the second chair. He is in it.']),
      choices: [say('Go out on the gallery.', 'alone')],
    },

    // --- what you can see from there ------------------------------------------
    gallery: {
      direction: 'There is a rail, and then there is only the wind. The beam goes out over your heads, and round, and does not touch either of you.',
      line: 'He gives you the telescope. He does not take the string off, so you have to stand quite close together. It is a while before you find it: a tower, about as tall as a match, with its windows lit. “That’s your lamps, at the bottom,” says your father. “They go down at half past eleven. You’re never late with them.” They are on a clock. You do not tell him.',
      thought: ['Arithmetic', 'Four thousand and seventeen nights. You had thought that nobody was signing for them.'],
      choices: [say('“You’ve been watching.”', 'watching')],
    },
    // He told them that he would, and he went round to see it.
    watching: {
      morale: 1,
      entry: (s) =>
        over(s)
          ? 'My father has a telescope. Every night, from the gallery, he sees me put the lobby lamps down. Tonight he saw a car go over the roof with a lamp on it.'
          : 'My father has a telescope. Every night, from the gallery, he sees me put the lobby lamps down. Tonight he saw the side door open.',
      line: (s) =>
        over(s)
          ? '“It didn’t open,” says your father. He is talking about the side door. No, you tell him. “Something went over, though. With a lamp on it.” That was you, you tell him. He takes the telescope back, and has a look for himself, and there is nothing there now but the roof. “Over the <i>top</i>,” says your father.'
          : (early(s) ? '“It was early, tonight,” says your father. “I’d only come out to look at the wind.' : onTime(s) ? '“Twenty to,” says your father. “Tonight. I’d just come out.' : '“It wasn’t twenty to yet,” says your father. “Tonight. I’d just come out.') +
            ' There was a light along the bottom of it.” He shows you how much, with a finger and thumb. “And then there was a light all the way up.”',
      thought: (s) =>
        over(s)
          ? ['Composure', 'He is going to tell somebody about that. You can see him wondering who.']
          : s.knows.heOpen && s.knows.corner
            ? ['Memory', '“He’ll open.” He said it to thirty-four people, and then he went round to the corner to watch. It has taken a little longer than he thought.']
            : ['Observation', 'So he knew. When he held the lantern up, he knew already. He only wanted to see the shoes.'],
      choices: [say('“That was me.”', 'wide', (s) => !over(s)), say('Count the windows.', 'count')],
    },
    wide: {
      line: '“It would have to be,” says your father. He takes the telescope, and has a look to see whether anybody has shut it. Nobody has.',
      choices: [say('Count the windows.', 'count')],
    },
    alone: {
      speaker: 'A telescope',
      entry: (s) =>
        over(s)
          ? 'My father keeps a book on the gallery. Every night, at half past eleven, he writes down that I have put the lobby lamps out. Tonight he had put down that something went over the roof.'
          : 'My father keeps a book on the gallery. Every night, at half past eleven, he writes down that I have put the lobby lamps out. Tonight he had put down that the side door opened.',
      direction: 'He has left it for you, on a hook, by its string. There is a notch in the rail to rest it in. It has been worn there, and it only points one way.',
      line: (s) =>
        'A tower, about as tall as a match, with its windows lit. Under the hook there is a book on a nail, and there is a line in it for every night. <i>23:30. Lamps down. On time.</i> <i>23:30. Lamps down. On time.</i> You turn back as far as it goes. They are on a clock. He thinks that it is you. ' +
        (early(s) ? 'Tonight there is another line, before the usual one. ' : 'Tonight has a second line. ') +
        (over(s) ? '<i>Something over the roof, with a lamp on it. Not known.</i>' : '<i>' + at(s) + '. Side door. Open.</i> He has gone over the last word twice.'),
      thought: ['Arithmetic', 'Four thousand and seventeen nights. You had thought that nobody was signing for them.'],
      choices: [say('Count the windows.', 'count')],
    },
    // The last word that it has on the subject.
    count: {
      speaker: 'The tower',
      direction: 'You do it from the bottom.',
      line: (s) => {
        const n = settled(s)
        return (
          'Fifteen floors, and you saw to ' + numbers[n] + '. It does not look any different, from here. It looks like people who are up late. Then there is the fourth, and a window that you know.'
        )
      },
      thought: ['Arithmetic', 'You left that one on, and there is nobody in. I would leave it on. I have nothing to add.'],
      choices: [say('Stay out there until it gets light.', 'dawn')],
    },
    dawn: {
      speaker: 'The sky',
      entry: 'I have stayed up all night for eleven years. This morning I saw how it comes out.',
      direction: 'It is dark. Then it has not been dark for some time, and you did not see it stop.',
      line: (s) =>
        s.knows.mussel
          ? 'Along the bottom of the sky there is a colour, and you know what it is, because you have been told. It is the inside of a mussel shell. It stays for about as long as it would take you to say so. Then somebody puts the gold on, and it is only morning.'
          : 'Along the bottom of the sky there is a colour that you have not got a word for. It is not grey, and it is not any of the others. It stays for about as long as it would take you to go and fetch somebody. Then somebody puts the gold on, and it is only morning.',
      thought: (s) =>
        s.knows.fifth
          ? ['Memory', 'Klara Lind has that in a saucer. She got it right the first time.']
          : s.met('klara', 'before')
            ? ['Memory', 'The one just before. Klara Lind has a photograph of it, with the colour worn off.']
            : ['Appetite', 'Look at that. And it was free.'],
      choices: [say('Put the light out.', 'out')],
    },
    out: {
      speaker: (s) => (s.facts.sat ? 'The lamp' : him),
      direction: (s) =>
        s.facts.sat ? 'There is a brass wheel, and a card beside it, in his capitals. OFF, AT SUNRISE.' : '“You can put it out now,” says your father. He shows you which wheel.',
      line: 'You turn it down, and down, and it goes. The lens goes on round for a while with nothing in it. It is wound until eight.',
      thought: ['Duty', 'That will be all, I think. Thank you, Vale.'],
      choices: [say('Go down.', 'morning')],
    },

    // --- the morning ----------------------------------------------------------
    morning: {
      speaker: her,
      direction: (s) =>
        s.facts.sat
          ? 'Your father is in the second chair, with his hands on his knees, asleep. He is asleep the way that he does everything, very straight. Ida has put her coat over him.'
          : 'Your father is at the sink, washing up. Ida is drying.',
      line: (s) => (s.facts.sat ? '“I found another cup,” says Ida, very quietly. “It had nails in it.”' : '“I found another cup,” says Ida. “It had nails in it.”'),
      others: (s) => [
        [
          him,
          s.facts.sat
            ? 'Down at the slip the purser gives his horn the shortest one there is. “I wasn’t asleep,” says your father.'
            : 'Down at the slip the purser gives his horn the shortest one there is. “He’ll want to be off,” says your father. It might be any of you.',
        ],
      ],
      choices: [
        say('Eat the pear.', 'breakfast', (s) => s.visited('pear') && mine(s)),
        say('Take the coat off the peg.', 'take', (s) => s.facts.peg === 'hung'),
        say('Leave the coat where it is.', 'leave', (s) => s.facts.peg === 'hung'),
        say('Go down to the boat.', 'slip', (s) => s.facts.peg !== 'hung'),
      ],
    },
    breakfast: {
      speaker: her,
      health: 1,
      entry: 'I had the pear for my breakfast. It was for the relief.',
      line: (s) => 'It has been moved. It is on the table, on your side. You eat it at the window, standing up, and it is small, and hard, and has had weather at it from four directions, and it is very good. “Sit <i>down</i>,” says Ida. ' + (s.facts.sat ? '“<i>He</i> has.”' : '“Both of you.”'),
      choices: [
        say('Take the coat off the peg.', 'take', (s) => s.facts.peg === 'hung'),
        say('Leave the coat where it is.', 'leave', (s) => s.facts.peg === 'hung'),
        say('Go down to the boat.', 'slip', (s) => s.facts.peg !== 'hung'),
      ],
    },
    take: {
      facts: { coat: 'back' },
      aside: true,
      line: 'It has been next to the range all night, and it is warm the whole way through. He holds it for you. You had not known that he could do that end of it.',
      thought: ['Appetite', 'Like a loaf.'],
      choices: [say('Go down to the boat.', 'slip')],
    },
    // It is what one does with a coat, in a place that one is coming back to.
    leave: {
      facts: { coat: 'left' },
      aside: true,
      morale: 1,
      entry: 'I left the porter’s coat on my peg.',
      line: (s) => (s.facts.theRing === 'sea' ? 'You take the night keys out of the pocket first. ' : '') + '“You’ve forgotten your coat,” says your father. No, you tell him. He looks at it, on its peg, with the label under it. It takes him a moment. Then he gets you a jersey out of the dresser.',
      thought: ['Instinct', 'People leave a thing behind when they mean to come back for it. Even you know that.'],
      choices: [say('Go down to the boat.', 'slip')],
    },
    slip: {
      speaker: purser,
      direction: 'It is all there by daylight: the slip, and the shed, and a good deal of sea. There is a gull on the letter box.',
      line: '“She goes on to the far side,” says the purser, “and then she comes round by here, and goes back. It’s all the one boat.” He looks along the slip, for whoever it is.',
      choices: [
        say('“You could come with us.”', 'come', (s) => !s.visited('come')),
        say('Go on, with Ida.', 'on'),
        say('Go back.', 'back'),
        say('Stay until the spring.', 'stay'),
      ],
    },
    come: {
      line: '“Who’d do the light?” says your father. It’s going automatic, Ida tells him. She has read it in the paper. “In the spring,” says your father. He thinks about it. “I’ll come in the spring.”',
      thought: ['Attention', 'He said that the way other people tell you what the weather is going to do. You can put it in the book.'],
      choices: [say('Go on, with Ida.', 'on'), say('Go back.', 'back'), say('Stay until the spring.', 'stay')],
    },
    on: {
      facts: { after: 'on' },
      speaker: her,
      line: (s) =>
        ({
          pages: '“You can turn over,” says Ida. She gives you the metronome to carry. “I don’t look <i>worried</i>.”',
          door: '“It’s <i>open</i>,” says Ida. “I told you.” You’ll see when you get there, you tell her. She gives you the suitcase.',
          back: '“I thought you were going back,” says Ida. You are, you tell her. It goes round by the far side. She gives you the suitcase.',
        })[s.facts.next] ?? '“Good,” says Ida. She gives you the suitcase. It is the first time that she has let you.',
      others: [[him, '“Is he going as well?” says your father. “He’s <i>there</i>, Pappa,” says Ida.']],
      choices: [say('Put the flag up on the letter box.', 'flag')],
    },
    back: {
      facts: { after: 'back' },
      speaker: her,
      line: (s) => (s.facts.next === 'back' ? '“You <i>said</i>,” says Ida.' : '“What <i>for</i>?” says Ida.') + ' You have been thinking about it, you tell her. You thought that you might ask if they wanted anybody on days.',
      others: [[him, '“Is there a man on days?” says your father. There never has been, you tell him. It has always had to be ready by the morning. “Will he want his coat for that?” says your father. “He’s <i>there</i>, Pappa,” says Ida.']],
      choices: [say('Put the flag up on the letter box.', 'flag')],
    },
    stay: {
      facts: { after: 'stay' },
      line: '“There’s only the one bed,” says your father, to Ida. You won’t both be in it, you tell him. Turn and turn about, every four hours. He works it out. You can see him do it. “I’d get eight hours,” says your father.',
      others: (s) => [[her, s.visited('strips') ? '“I’ll write,” says Ida. “To <i>both</i> of you. You can cut it up between you.”' : '“I’ll write,” says Ida. “To <i>both</i> of you.”']],
      choices: [say('Put the flag up on the letter box.', 'flag')],
    },
    // It has been down for eleven years, and nobody has got it up in front of
    // forty people. It wants a purser, and a sister, and a gull.
    flag: {
      speaker: purser,
      direction: 'It is stiff. It goes up with a noise like a gull, and the gull leaves.',
      line: (s) => '“Right,” says the purser. He puts down a perfectly good rope. “I can see a flag.” He has a key for it, on the same chain as the punch' + (s.facts.upright === 'open' ? ' and the screwdriver' : '') + '. He opens the front, and it all comes out at once, over his boots.',
      others: [[him, '“That’s not,” says your father. He does not get to the end of it.']],
      choices: [say('Help him pick them up.', 'envelopes')],
    },
    envelopes: {
      speaker: purser,
      direction: 'Eleven of them, thick ones, stuck down. The purser squares them up against his apron. He turns the top one over, and turns it back.',
      line: '“There’s nothing <i>on</i> these,” says the purser. “I can’t take a letter with nothing on it. Who are they for?”',
      others: (s) => [
        [
          her,
          (aboard(s) ? 'Ida looks at your father. So does ' + (signe(s) === 'Signe Lindholm' ? signe(s) : 'the woman in the ferry cap') + ', from the top of the gangway' : 'Ida looks at your father. So does the purser') +
            (over(s) ? ', and so does Malte Engman.' : '.') +
            ' Nobody helps.',
        ],
      ],
      choices: [say('Look at your father.', 'name')],
    },
    name: {
      morale: 1,
      entry: 'My father said my name on the slip, out loud, in front of everybody. The purser needed it for the post.',
      direction: 'He has got hold of the rope. It is made fast at both ends, and there is nothing that he can do to it.',
      line: '“Elias,” says your father. It comes out rather loud. “Elias Vale. He’s my son.”',
      others: [[purser, '“And where’s he to be found?” says the purser. He has licked his pencil.']],
      choices: [say('Say nothing.', 'there')],
    },
    there: {
      facts: { named: true },
      aside: true,
      direction: 'Your father looks along the slip, as if there might be somebody else on it.',
      line: '“He’s there,” says your father.',
      choices: [{ text: 'Hold out your hand.', leave: true }],
    },
  },
}

// --- where it is, and what it looks like ---------------------------------------
const places = {
  landing: ['gangway', 'nine', 'me', 'evening', 'quiet', 'sack', 'booked', 'owed', 'witness', 'malte', 'cart', 'suitcase', 'box', 'full'],
  sill: ['step', 'stand'],
  'sill open': ['knock', 'latch'],
  lamp: ['stair', 'lamp', 'board', 'whose', 'expecting', 'wind', 'held', 'turning', 'chalk', 'initials', 'appeared', 'down'],
  gallery: ['gallery', 'watching', 'wide', 'alone', 'count'],
  dawn: ['dawn', 'out'],
  kettle: ['morning', 'breakfast', 'take', 'leave'],
  morning: ['slip', 'come', 'on', 'back', 'stay'],
  'morning flag': ['flag', 'envelopes', 'name', 'there'],
}
const where = (p) => {
  const node = p.people?.island?.node ?? 'gangway'
  // He is asked the same thing twice, and once it is up a stair.
  if (node === 'both' && p.facts?.wound) return 'lamp'
  return Object.keys(places).find((place) => places[place].includes(node)) ?? 'hearth'
}
const hung = (p) => p.facts?.peg === 'hung' && p.facts.coat !== 'back'
// It is on the peg, or it is on him, or he came without it. He is not left in his
// shirt for long.
const clad = (p) => (hung(p) ? ' coat' : wearing(p, 'greatcoat') ? '' : ['bare', 'jacket'].includes(p.facts?.peg) ? ' jersey' : wearing(p, 'dinner-jacket') ? ' white' : ' shirt')
// His father has hung that up himself.
const jacket = (p) => (p.facts?.peg === 'jacket' && !wearing(p, 'greatcoat') ? ' jacket' : '')
const dressed = (p, place) =>
  place === 'hearth'
    ? 'hearth' + clad(p) + jacket(p) + (['in', 'pegs', 'yours', 'hang', 'keep', 'jacket', 'bare'].includes(p.people?.island?.node) ? ' standing' : '')
    : place === 'kettle'
      ? 'hearth morning' + clad(p) + jacket(p) + (p.facts?.sat ? ' asleep' : '')
      : place === 'gallery' || place === 'dawn'
        ? place + clad(p) + (p.facts?.sat ? ' alone' : '')
        : place + (place === 'landing' ? '' : clad(p))
export const ground = (p) => dressed(p, where(p))
// What he may be looking at next, so that it is dry by then.
export function next(p) {
  const place = where(p)
  const warm = (q) => dressed({ ...p, people: { ...p.people, island: { ...p.people?.island, node: q } } }, 'hearth')
  return {
    landing: [dressed(p, 'sill'), dressed(p, 'sill open'), warm('in')],
    sill: [dressed(p, 'sill open'), warm('in')],
    'sill open': [warm('in')],
    hearth: p.facts?.peg
      ? [warm('kitchen'), dressed(p, 'lamp'), dressed(p, 'gallery'), ...(p.facts.peg === 'kept' ? ['hearth coat'] : [])]
      : wearing(p, 'greatcoat')
        ? ['hearth coat standing', 'hearth coat', 'hearth']
        : wearing(p, 'dinner-jacket')
          ? ['hearth jersey jacket standing', 'hearth jersey jacket']
          : ['hearth jersey standing', 'hearth jersey'],
    lamp: [dressed(p, 'gallery'), dressed({ ...p, facts: { ...p.facts, sat: true } }, 'gallery')],
    gallery: [dressed(p, 'dawn'), dressed(p, 'kettle')],
    dawn: [dressed(p, 'kettle'), dressed(p, 'morning')],
    kettle: [...(hung(p) ? [dressed({ ...p, facts: { ...p.facts, coat: 'back' } }, 'kettle')] : []), dressed(p, 'morning'), dressed(p, 'morning flag')],
    morning: [dressed(p, 'morning flag')],
    'morning flag': [],
  }[place]
}

// He has got up in the middle of it. They have kept his place.
export const clock = (p) => {
  const place = where(p).split(' ')[0]
  return ['lamp', 'gallery'].includes(place) ? 'Four in the morning' : ['dawn', 'kettle', 'morning'].includes(place) ? 'First light' : 'Three in the morning'
}
export function waiting(p) {
  const slip = 'It is morning, and the boat is ready to go, and everybody is standing on the slip.'
  return {
    landing: 'You are on a slip, on an island, at three in the morning. The boat is tied up, and it is not going anywhere until it is light. Your father is talking to Ida about the wind.',
    sill: 'You are on a step, in the dark, outside a door. There is a light along the bottom of it, and somebody is standing in the light.',
    'sill open': 'There is a door open, and your father is holding it.',
    hearth: 'There is one room, and it is warm, and they are both in it. ' + (p.people?.island?.visited?.includes('tea') ? 'Your tea is where you left it, in a jar.' : 'Nobody has sat down yet.'),
    lamp: 'It is four in the morning, more or less. Over your head the light goes round.',
    gallery: 'You are out on the gallery, in the wind. A long way off there is a tower, about as tall as a match.',
    dawn: 'You are out on the gallery, and it is getting light. Nobody has asked you to stop it.',
    kettle: 'It is morning. There are two cups, if you count the one that had nails in it.',
    morning: slip,
    'morning flag': slip,
  }[where(p)]
}

// The last card in the game. It is by hand, and after that it is up to him.
export function homeward(p) {
  const { facts = {}, knows = {}, people = {} } = p
  const was = (who, node) => !!people[who]?.visited?.includes(node)
  const relief = people.signe || was('ferry', 'signe') ? 'Signe Lindholm' : 'a woman in a ferry cap'
  // Somebody he has never set eyes on is not going to have the last word.
  const nobody = !people.signe && !facts.nightKeys && facts.night !== 'hour-early' && !['open', 'written'].some((x) => was('sidedoor', x)) && !was('ida', 'relief') && !was('ferry', 'signe')
  const boarded = !people.sidedoor?.flags?.boardsOff
  const spring = was('island', 'come') ? ' Your father has said the spring. You have put it in the book.' : ''
  const back = facts.nightKeys === 'elias' || (facts.night === 'hour-early' && facts.nightKeys !== 'signe')
  const bare = facts.coat === 'left' ? ' You have not got a coat on. It is on its peg.' : ''
  const out = [
    '“By hand, then,” says the purser, and puts all eleven of them into yours. You open the first one with your thumb. <i>Dear Elias,</i> it says. After that it is about the wind.' +
      (knows.letter ? ' The last one is about the door again, and he has put it better.' : ' So is the next. The last one is about a door.'),
  ]
  if (facts.after === 'on')
    out.push(
      'The boat goes on. You had not known that there was any more of it. Ida has her feet up on the suitcase, and is playing something on the edge of the table. You can nearly hear it.' + bare,
      'Behind you there is a white tower, with nothing in the top of it but the sky. Somebody comes round the gallery in a jersey.' +
        (was('vera', 'sit') ? ' Four frames, you would have said. But he stops in the middle, and puts his hand up, and stands there like that until you cannot see him.' : ' He stops, and puts his hand up, and stands there like that until you cannot see him.') + spring,
      {
        door: 'There is a school on the far side, and its door is open. You look at it for some time. You leave it open.',
        pages: 'There is a school on the far side, with a piano. You stand on her left, and watch her face, and when it looks worried you turn over. She says that it does not.',
      }[facts.next] ?? 'There is a jetty on the far side, and nobody on it is waiting for you to do anything. You carry the suitcase up.',
    )
  else if (facts.after === 'stay')
    out.push(
      'The boat goes on without you. Ida stands at the stern until it is round the point, with her hand up, as if she were waiting to be asked something.',
      'There are two hands on the board now. He gets eight hours, and does not know what to do with them. In the spring a man comes over with a box, and makes it automatic. At four in the morning you both go up all the same, to see that it has.',
    )
  else {
    out.push('The boat goes round by the far side, and puts Ida off at a jetty with a school behind it. You can hear the piano before they have got the gangway in.' + bare + spring + ' It is afternoon when you get to the tower. You have never seen it by daylight, from outside.')
    if (facts.night !== 'roofs')
      out.push(
        'The side door is standing open, with a chair against it. You knock all the same, two short and one long. ' +
          (nobody
            ? '“It’s <i>open</i>, Mr Vale,” says Magnus Falk, from the desk, and writes down the time.'
            : '“It’s <i>open</i>, Elias,” says ' + relief + (!back ? '.' : facts.theRing === 'sea' ? ', who is behind you.' : ', who is behind you, with the keys in her hand, and has not had to use them.')),
      )
    else if (back)
      out.push(
        (boarded ? 'The side door still has its boards up. ' : 'The side door is shut, with the holes in it where the boards were. ') +
          relief[0].toUpperCase() +
          relief.slice(1) +
          ' stands on the step and looks at it, and then she looks at you. You go in by the front, and round, ' +
          (boarded ? 'and take them down from the inside, ' : '') +
          'and draw the bolt. She still has her hand up. “I was just about to,” she says.',
      )
    else
      out.push(
        (boarded ? 'Somebody has had the boards off the side door, and it is shut.' : 'The side door is shut, and nobody has put the boards back.') +
          ' You knock, two short and one long, and it is open before the long one has finished. ' +
          (nobody ? '“I’ve never heard it from in here, Mr Vale,” says Magnus Falk. He looks for something to write it down on.' : '“So <i>that’s</i> what it sounds like from in here,” says ' + relief + '.'),
      )
  }
  return out.join('</p><p>')
}
