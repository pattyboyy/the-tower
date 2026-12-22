import { give, has, wearing } from './items.js'
import { bell } from './locks.js'

// What is on his mind (6.5). A thought is offered when the night has noticed
// something he keeps doing. He can take it up, and it costs him something
// while he turns it over. When it has worn in it is about something else.
//   when     what the night has to have noticed. Left out, a node offers it
//   minutes  how long it takes to wear in, as he lives them
//   sooner   a scene that finishes it at once, if it happens while he carries it
//   gone     a scene that takes it off him, worn in or not, and costs nothing
//   carry    what it does to his voices meanwhile, and `kept` what it does after
//   now      the same in words, and `then` the same after
//   first, half, last   what is said when it is offered, halfway, and at the end
//   adieu    what is said when he puts it down
//   strays   lines it adds to other people's scenes, once each: before it has
//            worn in, or after (`worn`), or whichever it is (`always`)
const met = (p, who, node) => !!p.people?.[who]?.visited?.includes(node)
const knows = (p, key) => !!p.knows?.[key]
// Wherever he finds Signe once the hallway is settled.
const signe = ['filed', 'printed', 'yellow', 'sound', 'grey', 'locked', 'corner'].map((key) => 'signe/' + key)
// The ones in Lilja's own handwriting. 1440 and 54 are other people's, and the
// order for the air floor is typed.
const orders = ['sylvia', 'gauge', 'reels', 'panorama', 'tank', 'grand', 'newspapers']
  .map((id) => id + '/order')
  .concat('lennart/book')
// Struck or rewritten, in his own hand. An order he initialled is not one.
const marked = ['books', 'sunrise', 'dancing', 'car', 'hire', 'notices', 'occupancy', 'view', 'deliveries', 'lanes', 'steam', 'pear']
const unmade = (p) => marked.some((key) => p.facts?.[key] && p.facts[key] !== 'kept')

// What they call him, and what they mean by it. It is worth less every time.
const sirs = (p) => (p.strayed ?? []).filter((x) => x.startsWith('safe-hands/')).length
const sir = (who, meant, polite, neither) => (p) => [[who, sirs(p) <= 1 ? meant : sirs(p) <= 3 ? polite : neither]]
// He told the building at eleven to go on without anybody (5.4).
const handedBack = (p) => p.facts?.eleven === 'settlement' && p.facts.said === 'theirs'

export const thoughts = {
  refundable: {
    title: 'The Refundable Kind',
    minutes: 15,
    when: (p) => (p.stalls?.length ?? 0) >= 3 && has(p, 'tickets') && !knows(p, 'ticketSpent'),
    sooner: (p) => knows(p, 'ticketSpent'),
    carry: { Instinct: -1 },
    kept: { Arithmetic: 1 },
    first: (p) => [
      [
        'Arithmetic',
        'Three things tonight you have not said no to. You have said not yet. There is a kind of ticket for that, and ' +
          (knows(p, 'ticketSpent') ? 'until tonight you had two.' : 'you have two.'),
      ],
    ],
    text: 'Ida bought the refundable kind. It costs a little more, and you took it for a kindness. A thing you can hand back is not a loss, and a thing you have not decided is not a mistake. You have been living on that for years. At three minutes a night, four thousand and seventeen nights of “Give me a minute” come to a little over eight days.',
    now: 'Every new “not yet” costs a minute.',
    half: [
      ['Arithmetic', 'A minute is only sixty seconds.'],
      ['Instinct', 'Count them from the other end.'],
    ],
    last: [['Instinct', 'The boat goes at twenty to. I cannot count, and I know that.']],
    worn: (p) =>
      'The refundable kind costs a little more. She pays the little more so that you can go on not deciding' +
      (knows(p, 'anniversary') || met(p, 'signe', 'tickets') ? ', and she has paid it every year' : '') +
      (knows(p, 'ticketSpent')
        ? '. There was a dotted line at the end of each ticket. It said that if you tore along it nobody owed you anything. You had taken that for a warning.'
        : '. There is a stub at the end of each ticket, with a dotted line. It says that if you tear along it nobody owes you anything. You had taken that for a warning.'),
    then: (p) =>
      knows(p, 'ticketSpent')
        ? 'The tickets are spent, and the side door counts it.'
        : 'You can tear the stubs off the tickets, under “What you have”. It is for good, and the side door will count it.',
    adieu: ['Arithmetic', 'Refunded in full.'],
    strays: [
      { at: ['rolf/years'], say: [['Arithmetic', 'Eleven pairs bought, and ten refunded. The difference is in your pocket.']] },
      { at: ['vera/cant'], say: [['Instinct', 'She had the popcorn out. You only had to sit down.']] },
    ],
  },
  'one-of-those': {
    title: 'One of Those',
    minutes: 10,
    when: (p) => (p.sorries?.length ?? 0) >= 2,
    sooner: (p) => p.facts?.eleven === 'correction' && p.facts?.reader !== 'signe',
    kept: { Composure: 1 },
    first: (p) => [
      [
        'Composure',
        // Not straight after she, or her daughter, has just said it herself.
        met(p, 'signe', 'apology') && !/^(signe|hirephone)\//.test(p.sorries?.at(-1) ?? '')
          ? 'That is two. Signe said you get one of those.'
          : 'That is the second tonight. You say it the way other men say “Excuse me” in a doorway, and for the same reason.',
      ],
    ],
    text: '“Sorry” is a small word with a handle on it. You pick it up, and the conversation moves out of your way. You are sorry about the papers, the hour, the door. People are decent. They say “It’s all right”, and after that there is nothing either of you can say. It has been all right for eleven years.',
    now: 'Every “I’m sorry” costs 1 Morale.',
    half: [
      ['Duty', 'An apology has been made. That concludes the matter.'],
      ['Composure', 'Look at their faces when you say it. Does it look concluded?'],
    ],
    last: [['Composure', 'Say what you did. Then stop. The stopping is the difficult part.']],
    worn: 'Nobody ever doubted that you were sorry. What they did not know was what you thought you had done, because the word was always standing where the sentence should have been. So, the sentence. I heard knocking. I kept the door shut. It is shorter than you would have thought, and nobody has to forgive it before they can answer.',
    then: 'Where you would have said “I’m sorry”, you say what you did.',
    adieu: ['Duty', 'Noted, with regret.'],
    strays: [
      {
        at: signe.filter((spot) => spot !== 'signe/grey'),
        worn: true,
        when: (p) => (p.sorries ?? []).filter((where) => where.startsWith('signe/')).length >= 2,
        say: [['Signe Lindholm', '“You’ve stopped apologising.” She thinks about it. “Good. I was running out of things to say back.”']],
      },
    ],
  },
  'all-correct': {
    title: 'All Correct',
    minutes: 10,
    when: (p) => (p.leanings?.blotter ?? 0) >= 3 && !met(p, 'chair', 'no'),
    gone: (p) => met(p, 'chair', 'no'),
    fast: true,
    carry: { Duty: 1 },
    first: [['Duty', 'By the book, again. It is a pleasure to work with you.']],
    text: 'You read the line, you look at nothing in particular, and you say the words, and something in your back settles like a cup into its saucer. Nobody was ever told off for it. You could do the whole book like this. You have been doing the whole book like this.',
    now: 'It is very comfortable, everywhere but at the side door. You can still put it down.',
    half: [
      ['Duty', 'Fifteen orders, fifteen sets of initials, one clean page.'],
      ['Instinct', 'Who is it clean for?'],
    ],
    last: [['Instinct', 'Word for word, all fifteen, and you did not look down once. Now find me the line that says what to do if somebody knocks.']],
    worn: 'You have it by heart: fifteen orders, both columns, the stops and the commas. You can say any line of it in the voice it was written in, and people who live by a book will straighten up when they hear it. What you cannot do any more is hear yourself starting. It comes out before you have looked to see who is standing there.',
    then: (p) =>
      '+2 with people who go by a book. −1 at the side door. It will not be put down: ' +
      (knows(p, 'chair') ? 'the telephone on twelve' : 'somebody on twelve') +
      ' would have to hear you say no.',
    adieu: ['Duty', 'Another time. The book will be here.'],
    left: [
      ['Duty', 'Is that allowed?'],
      ['Instinct', 'Who would we ask?'],
    ],
    strays: [
      { at: ['magnus/desk'], when: (p) => !wearing(p, 'committee-button'), say: [['Magnus Falk', '“You’re very crisp tonight, Mr Vale.” He means it well.']] },
      {
        at: signe,
        worn: true,
        say: [
          [
            'Signe Lindholm',
            'You have given her the floor, the hour and the state of the lamps before she has asked. “Who are you talking to?” she says.',
          ],
        ],
      },
    ],
  },
  // The Master Key (6.6), at four. The building has been wanting somebody.
  'safe-hands': {
    title: 'A Safe Pair of Hands',
    minutes: 12,
    when: (p) => (p.leanings?.key ?? 0) >= 4,
    gone: handedBack,
    carry: { Attention: -1 },
    kept: { Composure: 1, Attention: -1 },
    first: [
      ['Duty', 'That is four of them in your own words, sir.'],
      ['Instinct', 'What did you call him?'],
    ],
    text: 'You pick up the pencil, you look at the line, and you can see how it ought to go. It ought to go the way you would put it. It is a better line when you have finished with it, and they thank you, and they mean it. You are surprised how few of them had thought of it for themselves. Then you are not surprised. Why would they? There is somebody to ask.',
    now: 'People call you sir. It will count against you at the side door. You can still put it down.',
    half: (p) =>
      ['tomorrow', 'fridays', 'breakfast', 'sky', 'reception'].some((what) => p.facts?.[what])
        ? [
            ['Instinct', 'They all had it on them. Did you notice? Before they asked.'],
            ['Duty', 'Then it is as well there was somebody to hand it to, sir.'],
          ]
        : [
            ['Instinct', 'You had the pencil out before they had got to the end.'],
            ['Duty', 'They were nearly at the end, sir.'],
          ],
    last: (p) => [
      ['Duty', 'There is a chair that goes with this, sir.'],
      ['Instinct', knows(p, 'chair') ? 'There is. We have seen what sits in it.' : 'There is. We have both seen the back of it.'],
    ],
    worn: 'The building needs a hand on it, and yours is a good one. You go and look. You ask what the trouble is, and you put it kindly. All of that is true. And every one of them goes away a little lighter, and comes back with something smaller. First it is the heating. Then it is what to write on a slip of paper. By the spring they will be asking you about the lamps, and you will know what to say about the lamps. There was a man before you who always knew what to say.',
    then: (p) =>
      '−1 at the side door: you have got used to there being somebody to send. ' +
      (knows(p, 'chair') && knows(p, 'post')
        ? 'If you go up to twelve at twenty to midnight, you can sit down.'
        : 'There is a chair on twelve that goes with it. You have ' +
          (knows(p, 'chair') ? 'not seen it in writing that it is yours.' : 'never been round to the front of it.')),
    adieu: ['Duty', 'I shall be at the desk, sir.'],
    left: [
      ['Duty', 'Will that be all, sir?'],
      ['Instinct', 'He has gone home. There is only you and me.'],
    ],
    strays: [
      {
        at: ['magnus/desk'],
        always: true,
        when: (p) => !wearing(p, 'committee-button'),
        say: sir(
          'Magnus Falk',
          '“Sir,” says Magnus Falk, and does up his top button.',
          '“Sir,” says Magnus Falk. It is the one he uses for the telephone.',
          '“Yes, sir.” He has said it before you have said anything, and gone on writing.',
        ),
      },
      {
        at: ['dag/watch'],
        always: true,
        say: sir(
          'Dag Nordin',
          '“Sir,” says Dag Nordin. He has turned the chair a quarter of the way round to do it.',
          '“Sir,” says Dag Nordin, and puts the time.',
          '“Sir,” says Dag Nordin, to the monitor with you on it.',
        ),
      },
      {
        at: ['karin/hub'],
        always: true,
        say: (p) =>
          sir(
            'Karin Stål',
            '“Sir,” says Karin Stål. She says it the way she would stamp a thing she had read.',
            '“Sir,” says Karin Stål. It is correctly addressed. There is nothing in it.',
            // She is not serving, once she has been told that she is out.
            p.facts?.karin === 'out'
              ? '“Sir,” says Karin Stål. She has not unfolded her arms for it.'
              : '“Next,” says Karin Stål. There is nobody behind you. “Sir.”',
          )(p),
      },
      {
        at: ['olaf/cellar'],
        always: true,
        say: sir(
          'Olaf Brandt',
          '“Sir.” Olaf Brandt tries it on the nearest barrel with a knuckle, and seems satisfied.',
          '“Sir,” says Olaf Brandt. He tries it with a knuckle. “It’s a bit thin, that.”',
          '“Sir,” says Olaf Brandt, and raps a barrel. It is an empty one.',
        ),
      },
      { at: ['bengt/hub'], always: true, say: [['Bengt Granlund', '“Yes, sir,” says Bengt, and goes red. He had only meant yes.']] },
      {
        at: ['lennart/lane'],
        always: true,
        when: (p) => !wearing(p, 'committee-button'),
        say: [['Lennart Fors', '“It’s still ‘Porter’ down here,” says Lennart Fors.']],
      },
      { at: ['marta/hub'], always: true, say: [['Märta Söderlund', '“Sir, is it,” says Märta Söderlund, to a pillowcase.']] },
      { at: ['oona/hub'], always: true, say: [['Oona Niemi', '“Sir,” says Oona, to see what the needle does. It does not do very much.']] },
      { at: signe, say: [['Signe Lindholm', '“I heard somebody call you sir,” says Signe. “I looked round to see who had come in.”']] },
      { at: signe, worn: true, say: [['Signe Lindholm', '“They’ve stopped telling you things,” says Signe Lindholm. “Have you noticed? They only ask.”']] },
    ],
  },
  'arvids-boy': {
    title: 'Arvid’s Boy',
    minutes: 12,
    when: (p) => knows(p, 'heOpen'),
    sooner: (p) => knows(p, 'corner'),
    kept: { Memory: 1 },
    ceiling: { carried: 4 },
    first: (p) => [
      [
        'Observation',
        met(p, 'bengt', 'chapel') || met(p, 'lennart', 'chapel')
          ? '“My boy,” he said. He had your name, and he did not use it.'
          : 'He told all of them that you would. He never told you that he had.',
      ],
    ],
    text: 'It is what they called you on the stairs. Not Elias: Arvid’s boy, the way you say whose coat is on the peg. You thought it was because nobody could remember your name. He had stood up in front of a room and said what you would do, and you did the other thing, and until tonight nobody has mentioned it to you in eleven years. You have those years very neatly put away. It is worth asking who does the tidying.',
    now: 'Morale does not rise above 4.',
    half: [
      ['Memory', 'He came to the recital. He was in the front row. Keep that one, that is a good one.'],
      ['Observation', 'He was reaching for his coat.'],
    ],
    last: [
      ['Observation', 'Say the rest of it.'],
      ['Memory', 'I only ever left out the parts that would have kept you awake.'],
    ],
    worn: 'Memory has been reading you the tidy copy. It was meant kindly. It stops a sentence early, always at the same place, just before the part where you could have done something else. You can hear the join now. As for what he said in the chapel: it was not a boast, and it was not a bet. He thought it was something he had noticed about you.',
    then: 'Memory no longer leaves things out.',
    adieu: ['Memory', 'Best not. Quite right.'],
    strays: [
      { at: ['bengt/hub'], say: [['Bengt Granlund', '“You’ve a look of him, doing that.” He does not say what you were doing.']] },
      { at: ['lennart/lane'], say: [['Lennart Fors', '“You stand like him.” It is entered as an observation, and not as a compliment.']] },
      {
        at: ['letters/middle'],
        worn: true,
        say: [
          [
            'Memory',
            'He used to stop on the stairs when he had finished. You said good night and went past him. He was waiting for you to ask him something.',
          ],
        ],
      },
      {
        at: ['reels/broadcast'],
        worn: true,
        say: [['Memory', 'You could hear her through the wall. You knew the song. You were waiting for her to get to the end of it.']],
      },
    ],
  },
  occupancy: {
    title: 'The Appearance of Occupancy',
    minutes: 8,
    when: (p) => knows(p, 'speaker'),
    sooner: (p) => knows(p, 'ownWalk'),
    carry: { Attention: -1 },
    kept: { Observation: 1 },
    first: (p) => [['Attention', silent(p) ? 'It has stopped. You are still counting.' : 'Seven. Eight. Nine. There.']],
    text: (p) =>
      'In 8C a loudspeaker on the floor ' +
      (silent(p) ? 'took' : 'takes') +
      ' a step every nine seconds, so that the building would sound lived in. Since you found it you have been counting underneath everything. When somebody stops talking you get as far as five. You have caught yourself looking at a man and wondering how long it is since he shifted his weight.',
    now: 'You cannot unhear it.',
    half: [
      ['Attention', 'Eight. Nine. That was you.'],
      ['Appetite', 'They might at least have put a kettle on in 8C.'],
    ],
    last: [['Appetite', 'A man who walks about all night goes and stands in front of the fridge, sooner or later. That one never did. I ought to have said something.']],
    worn: 'A sound that is only there to be heard does not mind whether you are listening. A person does. A person stops, and shifts, and tries to be quiet, and is no good at it. You will not be taken in by a ceiling again. You go the same way round at the same time every night yourself, so that the building will sound as if there were a porter in it. You do cough, though.',
    then: (p) => 'You can tell a door with somebody behind it.' + (knows(p, 'chair') ? '' : ' It will be worth something on twelve.'),
    adieu: ['Attention', 'Nine. Ten. I had forgotten there was a ten.'],
    strays: [
      { at: ['leon/hub', 'leon/tone'], say: [['Leon Strand', '“You’re counting,” says Leon. “Nine. I did that, the first week.”']] },
      // Only if they heard him at it. Leon’s line is the first of these.
      { at: ['ada/hub'], worn: true, when: (p) => !!p.strayed?.includes('occupancy/0'), say: [['Ada Wik', '“He’s stopped counting,” Ada says to Leon, as if you had been ill.']] },
      {
        at: ['sidedoor/door'],
        worn: true,
        when: (p) => !!p.facts?.signeOutside,
        say: [['Observation', 'She has shifted her weight three times, and not once on the nine. That is a person.']],
      },
      {
        at: ['sidedoor/door'],
        worn: true,
        when: (p) => !p.facts?.signeOutside,
        say: [['Observation', 'There is nobody out there trying to be quiet. It is a relief to be sure, and then it is not.']],
      },
      {
        at: ['chair/back'],
        worn: true,
        when: (p) => !knows(p, 'chair'),
        say: [['Observation', 'Nobody has breathed out in that chair since you came in.']],
      },
    ],
  },
  loaf: {
    title: 'A Loaf of Bread Having a Difficult Winter',
    minutes: 10,
    when: (p) => knows(p, 'collar') && (met(p, 'signe', 'coat') || met(p, 'signe', 'bread')),
    sooner: (p) => met(p, 'selma', 'name'),
    carry: { Composure: -1 },
    // Only in the coat it is about.
    kept: { Composure: 1 },
    with: 'greatcoat',
    // The one he found on B1 came out of the same pocket.
    turn: (p) => {
      const found = has(p, 'skate-ticket')
      give(p, 'skate-ticket')
      if (!found) p.knows.pocket = true
      return { found, note: found ? undefined : 'A skate ticket, in the inside pocket' }
    },
    first: [
      ['Appetite', 'Crust on the shoulders, soft in the middle. She has an eye.'],
      ['Composure', 'It is your father’s coat.'],
    ],
    text: 'It is a size too broad in the shoulder and it has gone at the elbows, and a woman who has watched a good many coats come up a gangway took one look at it and said bread. It was funny. It is also his, and you have been trying to stand up straight in it ever since, and it has not noticed.',
    now: 'You feel like bread.',
    half: [
      ['Appetite', 'Say what you like about bread, it is warm.'],
      ['Composure', 'Thirty years he wore it, and nobody laughed.'],
    ],
    last: [['Composure', 'It has stood out in every winter this building ever had, holding a door for somebody. Put your shoulders into it.']],
    worn: (p) =>
      'It does not fit because it was not cut for you. You have been wearing it the way one wears a thing that will be asked for back, and nobody is going to ask for it back. ' +
      (p.thoughts?.loaf?.found
        ? 'The inside pocket, where the ticket was, goes down a good deal further than you had thought.'
        : 'There is an inside pocket on the left that you have never used. In it is a ticket for the rink at the Black Swan, on fifty-four, and on the back of the ticket, in pencil: For when he’s off.'),
    then: 'With the greatcoat on. The coat no longer costs you Instinct, and there is room for one more thought.',
    adieu: ['Appetite', 'Toast, then.'],
    strays: [
      { at: ['ivar/hello'], when: (p) => wearing(p, 'greatcoat'), say: [['Ivar Nord', '“His coat.” He empties the trumpet on the floor.']] },
      {
        at: signe,
        worn: true,
        when: (p) => wearing(p, 'greatcoat'),
        say: [['Signe Lindholm', 'She looks at the coat for some time. “I’ve seen worse come up a gangway,” she says.']],
      },
    ],
  },
  'never-asked': {
    title: 'He Should Never Have Asked',
    minutes: 12,
    gone: (p) =>
      met(p, 'signe', 'straight') ||
      met(p, 'selma', 'corner') ||
      knows(p, 'letter') ||
      (p.facts?.eleven === 'correction' && p.facts?.reader !== 'signe'),
    ceiling: { worn: 4 },
    blameless: true,
    take: { morale: 1 },
    first: [['Instinct', 'There. It was never yours to carry.']],
    text: 'No father should put that on a son: thirty-four people, in front of everybody, and not so much as a word to him on the stairs. Once somebody has said it aloud it is so plainly true that you cannot think why it was never said before. You feel ten years younger. You could go round the whole building and be kind to people.',
    now: 'A failed check costs you no Morale. It was not your fault. The side door has heard that one: −1 there, and a miss costs what it always did.',
    half: [
      ['Instinct', 'Lighter. Is it not lighter?'],
      ['Composure', '“He should never have.” It used to start with “I”. Put it down before Signe hears it.'],
    ],
    last: [['Composure', 'There. Now it is something that was done to you.']],
    worn: 'He should never have asked. It is quite true, and there is nothing wrong with it except what it has done to the rest of the sentence. You kept the door shut. Now it goes: he should never have asked, and so. Everything after the “so” has got smaller, and you are in it. He never did ask, come to that. He only said you would.',
    then: (p) =>
      'Morale does not rise above 4, and −1 at the side door.' +
      (met(p, 'signe', 'defence') ? '' : ' Signe can hear it in your voice, and thinks a little less of you.') +
      ' It goes when you tell it straight, ' +
      (met(p, 'signe', 'defence') ? 'to your mother' : 'to Signe or to your mother') +
      (p.beats?.includes('eleven') ? '.' : ', or to the whole building at eleven.'),
    adieu: ['Instinct', 'Heavier. You see?'],
    left: [['Composure', '“I kept the door shut.” There. It starts with “I”. That is better.']],
    strays: [
      { at: ['bengt/hub'], when: (p) => met(p, 'bengt', 'taken'), say: [['Bengt Granlund', '“You look better for that.” He is glad. He is a kind man.']] },
      { at: ['otto/hub'], when: (p) => met(p, 'otto', 'taken'), say: [['Otto Nyberg', '“That’s right,” says Otto, to the blade. “That’s how I look at it.”']] },
      { at: signe, say: [['Signe Lindholm', '“You’re cheerful.” It is not quite a question.']] },
      {
        at: signe,
        worn: true,
        say: [['Signe Lindholm', '“Somebody’s been at you with a good excuse.” She does not ask who. “I can hear it from here.”']],
      },
    ],
  },
  'two-short': {
    title: 'Two Short, One Long',
    minutes: 10,
    when: (p) => knows(p, 'reel'),
    sooner: (p) => !!p.facts?.knock,
    kept: { Attention: 1 },
    first: [['Attention', 'There it is again. No. That was the spool, running down.']],
    text: 'It is in your ear now, and it goes about looking for company. A drawer, and then another drawer. The lift gate. Somebody’s heel on the stairs. Two of anything, and you wait for the one, and you have noticed that you do not breathe while you are waiting.',
    now: (p) =>
      p.ambushed?.includes('two-short')
        ? 'It has had its moment. It will cost you nothing now.'
        : 'It will cost you 1 Morale, once, when you are thinking about something else.',
    half: [
      [
        'Memory',
        'You wrote LINDHOLM down. Before you rang anybody, in your good handwriting, because that is what a porter does with a name. And then you signed that nobody had come.',
      ],
    ],
    ambush: { morale: -1 },
    last: [['Memory', 'You were not waiting for the long one, that night. You were hoping there would not be one.']],
    worn: 'Two short ones are manners. The long one is for a man who is in, and is keeping quiet about it. It was the right door, and you were in. There was a bell going as well, upstairs, and that one you have answered every night since. The bell would have rung for anybody. Nobody knocks like that unless somebody is in.',
    then: (p) =>
      p.facts?.bell === 'silenced'
        ? 'There is no bell left to count against you at the side door. You would not have heard it.'
        : 'At the side door the bell no longer counts against you.',
    adieu: ['Attention', 'Two short, and. No. All right.'],
    strays: [
      {
        // Not before she has said that she heard it too.
        at: ['oona/hub'],
        when: (p) => met(p, 'oona', 'cut'),
        say: [['Oona Niemi', '“You’re doing it with your fingers,” she says. “I did that for a year.”']],
      },
      {
        at: signe,
        worn: true,
        say: [['Signe Lindholm', 'You have been knocking on something without meaning to. “Yes,” she says, after a moment. “That’s the one.”']],
      },
    ],
  },
  'return-by-hand': {
    title: 'Return by Hand',
    minutes: 10,
    when: (p) => knows(p, 'post'),
    // Halfway round, and then a line of the book with his own pencil through it.
    // Asked when he takes it up, it says only whether he has done that already.
    sooner: (p, mine) => unmade(p) && (!mine || !!mine.half),
    carry: { Composure: -1 },
    first: [
      ['Duty', 'There has been a mistake. A porter reports to somebody.'],
      ['Instinct', 'Does he?'],
    ],
    text: (p) =>
      (met(p, 'karin', 'opened')
        ? 'Return by hand. It was on the label, and it is in the book, and you have always read it as a rule about post.'
        : 'Return by hand. It is the order for the third floor, and you have always read it as a rule about post.') +
      ' By whose hand? There was a manager, and these were his orders, and there has been no manager since breakfast, eleven years ago. Somebody has gone on carrying them out. You look at your hands.',
    now: 'Duty and Instinct are arguing, and it shows.',
    half: [
      ['Duty', 'An order is an order.'],
      ['Instinct', 'Whose?'],
      ['Duty', 'That is hardly the point.'],
    ],
    last: [['Duty', 'There is a door in the word “porter”, if you go back far enough. There is nothing in it about shut.']],
    worn: 'Duty has come round. It did not enjoy it, and has put that in writing. For eleven years it had taken the order for the job, because the order was written down, and the job was only somebody standing outside in the cold. The badge can stay on.',
    then: 'At the side door Duty counts for you, and so does the badge.',
    adieu: ['Duty', 'Quite right. Let us say no more about it.'],
    strays: [
      {
        at: orders,
        say: [
          ['Duty', 'That is the manager’s handwriting.'],
          ['Instinct', 'That is your pencil.'],
        ],
      },
      {
        at: ['benjamin/key'],
        say: [
          ['Duty', 'He is waiting for an order.'],
          ['Instinct', 'He is waiting for an answer.'],
        ],
      },
      {
        at: signe,
        worn: true,
        say: [['Signe Lindholm', 'You ask her if she is warm enough. It is out before you have looked in the book. “Who told you to ask that?” she says. Then: “No. Never mind.”']],
      },
    ],
  },
  'high-c': {
    title: 'High C',
    minutes: 10,
    when: (p) => knows(p, 'selmaAnswered') || knows(p, 'highC'),
    sooner: (p) => met(p, 'grand', 'played'),
    first: [['Memory', 'C. E. G. And then somebody else. It has always been somebody else.']],
    text: (p) =>
      'You play as much as you are sure of, and then there is a gap, and in the gap another person: Ida from the wings, ' +
      (knows(p, 'selmaAnswered') ? 'your mother over the top of her own recording' : 'Edith Moss with her eyes on the ice') +
      '. At nine you stopped on the C. It has taken you until tonight to get as far as the G, and you are still waiting for somebody to be kind about it. You are doing it now. You are humming.',
    now: 'You hum three notes and stop. −1 wherever you are supposed to be quiet.',
    half: [
      ['Composure', 'You are doing it again.'],
      ['Memory', 'It is only the three.'],
      ['Composure', 'Yes. That is what is wrong with it.'],
    ],
    last: [['Memory', 'Nobody is coming in. Go on. It is the next one up.']],
    worn: 'High C. You had thought the answer was a thing that other people had. It is a key like the others, seven along from where you started, and anybody’s finger will do. You can play it on the bar piano, or on the grand in the ballroom, or over Edith Moss’s shoulder if she will let you.',
    then: (p) =>
      (['kept', 'cadence'].includes(p.facts?.dancing) ? '' : '+2 at the piano in the ballroom. ') +
      (knows(p, 'answered')
        ? 'You have answered the phrase yourself, and the side door counts it.'
        : 'The side door will count it, once you have answered the phrase yourself.'),
    adieu: ['Memory', 'C. E.'],
    strays: [
      { at: ['ivar/hello'], cue: 'hum', say: [['Ivar Nord', '“Finish it.”']] },
      { at: ['oona/hub'], cue: 'hum', say: [['Oona Niemi', 'She has looked at every needle on the desk before she works out that it is you.']] },
      {
        at: ['alva/hub'],
        cue: 'hum',
        when: (p) => !p.facts?.dancing || p.facts.dancing === 'kept',
        say: [['Alva Sjödin', '“Please don’t,” over his shoulder. “We’ll never get home.”']],
      },
      { at: ['edith/hub'], cue: 'hum', say: [['Edith Moss', '“G,” says Edith Moss. “You have stopped on the G.”']] },
      { at: ['nadia/hub'], cue: 'hum', when: (p) => p.facts?.dancing !== 'cadence', say: [['Nadia Berg', 'She waits, with her pen over the register, for you to go on. You do not go on. She writes something down.']] },
    ],
  },
}
// Order 8 has been struck, or the steps are only sent when somebody asks.
const silent = (p) => ['struck', 'asked'].includes(p.facts?.occupancy)

const value = (x, p) => (typeof x === 'function' ? x(p) : x)
const entry = (p, id) => p.thoughts?.[id]
export const worn = (p, id) => !!entry(p, id)?.worn
// On his mind, and not worn in yet.
export const carried = (p, id) => !!entry(p, id) && !entry(p, id).worn && !entry(p, id).gone
export const held = (p) => Object.keys(p.thoughts ?? {}).filter((id) => thoughts[id] && !p.thoughts[id].gone)
export const room = (p) => (worn(p, 'loaf') ? 5 : 4)
// Nothing he carries is ever measured in minutes somebody lent him: a loan
// puts the clock back, and he has still lived them.
export const lived = (p) => Math.min(p.minutes ?? 0, bell) + (p.lent ?? 0)
const due = (p, id) => entry(p, id).since + thoughts[id].minutes - lived(p)

// How a voice stands with what is on his mind. Each thought is named, so that
// a check can say which.
export function sway(p, voice) {
  const parts = []
  for (const id of held(p)) {
    const thought = thoughts[id]
    const done = worn(p, id)
    if (done && thought.with && !wearing(p, thought.with)) continue
    const n = (done ? thought.kept : thought.carry)?.[voice]
    if (n) parts.push([thought.title, n])
  }
  return parts
}
// The most Morale he can win back tonight.
export function ceiling(p) {
  // What this very step has cured him of keeps nothing from him.
  const caps = held(p)
    .filter((id) => !thoughts[id].gone?.(p))
    .map((id) => thoughts[id].ceiling?.[worn(p, id) ? 'worn' : 'carried'] ?? 5)
  return Math.min(5, ...caps)
}
// A point lost or won, inside what his mind allows. What he has already is his.
export function change(p, stat, n) {
  const most = stat === 'morale' ? ceiling(p) : 5
  const before = p[stat]
  p[stat] = Math.max(0, n > 0 ? Math.max(before, Math.min(most, before + n)) : before + n)
  return p[stat] - before
}
// While it was never his fault, missing costs nothing.
// Except at the side door, which is what it is an excuse for.
export const blameless = (p, check) =>
  !check?.id?.startsWith('bolt') && held(p).some((id) => thoughts[id].blameless && !worn(p, id))

// Something has happened to a thought and nobody has said so yet.
const stir = (p, kind, id, note) => {
  ;(p.stirred ??= []).push(note ? [kind, id, note] : [kind, id])
  if (kind === 'offered' || kind === 'worn') (p.unseen ??= []).push(id)
}
// Whoever has said it straight already is past being offered the excuse.
export const open = (p, id) => !(p.offered ??= []).includes(id) && !thoughts[id].gone?.(p)
export function offer(p, id) {
  if (!open(p, id)) return false
  p.offered.push(id)
  stir(p, 'offered', id)
  return true
}
export function carry(p, id) {
  if (!p.offered?.includes(id) || entry(p, id) || thoughts[id].gone?.(p) || held(p).length >= room(p)) return false
  const thought = thoughts[id]
  // A scene finishes a thought only if he has the thought with him in it.
  ;(p.thoughts ??= {})[id] = { since: lived(p), ...(thought.sooner?.(p) && { late: true }) }
  // What it gives him for taking it up, it wants back if he thinks better of it.
  for (const [stat, n] of Object.entries(thought.take ?? {})) if (change(p, stat, n)) p.thoughts[id].took = true
  return true
}
// Somebody held it out to him and he took it, there and then.
export function accept(p, id) {
  // It may have come up before, when he had no room for it.
  offer(p, id)
  const before = p.morale
  if (!carry(p, id)) return false
  p.stirred = (p.stirred ?? []).filter(([, other]) => other !== id)
  stir(p, 'taken', id, p.morale > before ? '+1 Morale' : undefined)
  return true
}
// Before it has worn in it costs nothing to put down, except the minutes. After,
// it costs a point of nerve and does not come back. Nor does one that gave him
// something when he took it up.
export const fast = (p, id) => !!thoughts[id].fast && worn(p, id)
export function drop(p, id) {
  const mine = entry(p, id)
  if (!mine || mine.gone || fast(p, id)) return false
  if (mine.worn || mine.took) change(p, 'morale', -1)
  if (mine.worn || thoughts[id].take) p.thoughts[id] = { gone: true }
  else delete p.thoughts[id]
  p.stirred = (p.stirred ?? []).filter(([, other]) => other !== id)
  return true
}
// Saying “not yet”, and saying sorry. Both are counted by where he said it.
export function habit(p, reply, where) {
  if (reply.stall && !(p.stalls ??= []).includes(where)) {
    p.stalls.push(where)
    if (carried(p, 'refundable') && !p.facts?.night && p.minutes < bell) {
      p.minutes += 1
      stir(p, 'cost', 'refundable', 'a minute gone')
    }
  }
  if (reply.sorry) {
    if (!(p.sorries ??= []).includes(where)) p.sorries.push(where)
    if (carried(p, 'one-of-those') && change(p, 'morale', -1)) stir(p, 'cost', 'one-of-those', '−1 Morale')
  }
}
// What a reply will cost him for that, printed on the reply.
export const price = (p, reply, where) =>
  reply.stall && carried(p, 'refundable') && !p.facts?.night && p.minutes < bell && !p.stalls?.includes(where)
    ? 'One minute.'
    : reply.sorry && carried(p, 'one-of-those') && p.morale > 0
      ? '−1 Morale.'
      : undefined
// What the night has done to the inside of his head since it was last asked.
// `aloud` is false where the scene will not bear being interrupted.
export function mull(p, aloud = true) {
  p.offered ??= []
  p.thoughts ??= {}
  // Nothing is new on the page that is not on it.
  p.unseen = (p.unseen ?? []).filter((id) => thoughts[id] && !p.thoughts[id]?.gone && !thoughts[id].gone?.(p))
  if (p.facts?.night) return
  for (const id of held(p)) {
    const thought = thoughts[id]
    const mine = p.thoughts[id]
    if (thought.gone?.(p)) {
      p.thoughts[id] = { gone: true }
      stir(p, 'gone', id)
      continue
    }
    if (mine.worn) continue
    const left = due(p, id)
    const ready = left <= 0 || (!mine.late && !!thought.sooner?.(p, mine))
    if (aloud && !ready && !mine.half && left <= thought.minutes / 2) {
      mine.half = true
      // The point goes now, so it is said now. The argument can wait its turn.
      // Once is once, however often he puts it down and takes it up again.
      if (thought.ambush && !(p.ambushed ??= []).includes(id)) {
        p.ambushed.push(id)
        for (const [stat, n] of Object.entries(thought.ambush)) if (change(p, stat, n)) stir(p, 'cost', id, '−1 Morale')
      }
      stir(p, 'half', id)
    }
    if (ready) {
      const { note, ...turned } = thought.turn?.(p) ?? {}
      p.thoughts[id] = { ...mine, worn: true, ...turned }
      stir(p, 'worn', id, note)
    }
  }
  // Nothing new comes up once the bell has gone. One at a time until then: the
  // rest will still be true in a minute.
  if (p.minutes >= bell) return
  const next = Object.keys(thoughts).find((id) => thoughts[id].when?.(p) && !p.offered.includes(id) && !thoughts[id].gone?.(p))
  if (next) offer(p, next)
}

const where = (p) => (p.mused ? '' : '. Press M, or your portrait, when nobody is talking')
const said = {
  offered: (p, id) => 'New thought: ' + thoughts[id].title,
  taken: (p, id) => 'Thought taken up: ' + thoughts[id].title,
  worn: (p, id) => 'Thought worn in: ' + thoughts[id].title,
  gone: (p, id) => 'Thought put down: ' + thoughts[id].title,
}
const notice = (p, [kind, id, note]) =>
  [said[kind]?.(p, id) ?? thoughts[id].title, note].filter((x, i) => x && (i || said[kind] || note)).join(' · ') +
  (kind === 'offered' || kind === 'taken' ? where(p) : '')
const lines = { offered: 'first', taken: 'first', half: 'half', worn: 'last', gone: 'left' }
// A line about a thought he has since put down, or that has since worn in, is stale.
const stale = (p, [kind, id]) => kind === 'half' && !carried(p, id)
// What his head says at this point in somebody's scene: whatever has happened
// to one thought, or a stray line from one he is carrying, and never both.
export function speak(p, spot, { aloud = true, stray = true } = {}) {
  const found = { lines: [], news: [] }
  // What a reply has just cost him is said wherever he said it.
  p.stirred = (p.stirred ?? []).filter((it) => it[0] !== 'cost' || !found.news.push(['cost', notice(p, it)]))
  if (aloud) {
    p.stirred = p.stirred.filter((it) => !stale(p, it))
    while (p.stirred.length) {
      const it = p.stirred.shift()
      if (it[0] !== 'half') found.news.push([it[0], notice(p, it)])
      const say = value(thoughts[it[1]][lines[it[0]]], p)
      if (!say) continue
      found.lines = say
      return found
    }
  }
  if (!stray) return found
  for (const id of held(p)) {
    const i = (thoughts[id].strays ?? []).findIndex(
      (s, n) =>
        s.at.includes(spot) &&
        (s.always || !!s.worn === worn(p, id)) &&
        !p.strayed?.includes(id + '/' + n) &&
        (!s.when || s.when(p)),
    )
    if (i < 0) continue
    ;(p.strayed ??= []).push(id + '/' + i)
    const { say, cue } = thoughts[id].strays[i]
    return { ...found, lines: value(say, p), cue, stray: true }
  }
  return found
}
// Whatever nobody was there to say, for the line over the room.
export function drain(p) {
  const out = (p.stirred ?? []).filter((it) => it[0] !== 'half').map((it) => notice(p, it))
  p.stirred = []
  return out
}
// A save from before he had a mind to put anything in.
export function settle(p) {
  for (let i = 0; i < Object.keys(thoughts).length; i++) mull(p, false)
  p.stirred = []
}

// The page. What each one says of itself now, what it is doing to him, and
// how long it has left.
const plus = (n) => (n > 0 ? '+' : '−') + Math.abs(n)
const shifts = (voices) => Object.entries(voices ?? {}).map(([voice, n]) => plus(n) + ' ' + voice)
export function onHisMind(p) {
  const show = (id) => {
    const thought = thoughts[id]
    const done = worn(p, id)
    const mine = entry(p, id)
    return {
      id,
      title: thought.title,
      minutes: thought.minutes,
      worn: done,
      fast: fast(p, id),
      // What it takes to be rid of it.
      costs: done || !!mine?.took,
      final: done || !!thought.take,
      // Whoever spoke last. He may have been busy when they did.
      voices: value(done ? thought.last : mine?.half ? thought.half : thought.first, p),
      text: value(done ? thought.worn : thought.text, p),
      effect: [
        ...shifts(done ? thought.kept : thought.carry),
        // Only a point he will get, or did.
        ...(done || (mine ? !mine.took : p.morale >= ceiling(p)) ? [] : Object.entries(thought.take ?? {}).map(([, n]) => plus(n) + ' Morale')),
      ],
      note: value(done ? thought.then : thought.now, p),
      // The minute on the clock when it will be ready, if nobody lends him one.
      ...(!done && carried(p, id) && { left: due(p, id), at: p.facts?.night ? Infinity : Math.min(p.minutes, bell) + due(p, id) }),
      adieu: thought.adieu,
    }
  }
  return {
    room: room(p),
    held: held(p).map(show),
    offered: (p.offered ?? []).filter((id) => thoughts[id] && !entry(p, id) && !thoughts[id].gone?.(p)).map(show),
  }
}
// The next minute at which something he is carrying will have moved: halfway,
// where it is argued over, or the end. Nothing that cannot be ready tonight.
export function ripe(p) {
  const now = Math.min(p.minutes ?? 0, bell)
  const left = held(p)
    .filter((id) => !worn(p, id) && now + due(p, id) <= bell)
    .map((id) => Math.max(0, due(p, id) - (entry(p, id).half ? 0 : Math.floor(thoughts[id].minutes / 2))))
  return left.length ? now + Math.min(...left) : null
}
// Torn off the end of both tickets, for good.
export function tear(p) {
  if (!worn(p, 'refundable') || !has(p, 'tickets') || knows(p, 'ticketSpent')) return false
  p.knows.ticketSpent = true
  return true
}
