// The first residents who can be spoken to. Each entry is keyed by the
// resident's name in residents.js and adds a stopping point and a scene.
// `at` is where Elias stands: x, y and floor height on that room's print.
import { amended, byHer, byHim, cleared, count, invited } from '../air.js'
import { proofs } from '../items.js'
import { notYet, plainly, sorry } from '../habits.js'
import { riding, whereabouts } from '../lift.js'
import { bell, eleven, lampsDown } from '../locks.js'
import { lanesClosed, hushed } from '../cues.js'

const reply = (text, to, when) => ({ text, to, when })
// The building has been told she came, whether or not it was told who kept her out.
const told = (s) => ['correction', 'notice'].includes(s.facts.eleven)

const desk = reply('“Something else.”', 'desk')
const magnus = {
  id: 'magnus',
  role: 'Night telephone',
  title: 'Tonight’s slip',
  at: [505, 632, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Magnus Falk has the night telephone. Every evening a voice on twelve dictates two sentences to him.',
      direction: 'He has the receiver wedged against his shoulder and a pencil behind his ear, and is writing nothing.',
      line: '“Mr Vale.” He does not look up. “You’re off your round.”',
      choices: [reply('“Evening, Magnus.”', 'desk'), reply('“Evening.”', 'desk')],
    },
    desk: {
      line: (s) =>
        s.minutes() < 28 && !s.visited('slip')
          ? '“The slip comes down at a quarter to. It always does.”'
          : s.wearing('committee-button')
            ? '“Was there something.” His eyes go to your lapel and come away again. You are not Mr Vale while that is on.'
            : '“Was there something, Mr Vale?”',
      choices: [
        reply('Wait at the desk for the quarter.', 'wait', (s) => s.minutes() < 28 && !s.visited('slip')),
        reply('“What’s on tonight’s slip?”', 'slip', (s) => s.minutes() >= 28 && !s.visited('slip')),
        reply('“What is it, Magnus?”', 'tomorrow', (s) => invited(s) && !s.facts.tomorrow),
        reply('“The square on the slip. What is it?”', 'square', (s) => s.visited('slip') && !s.visited('square')),
        reply('“This saucer. Whose is it?”', 'saucer', (s) => s.knows.forTheDoor && !s.visited('saucer')),
        reply('“Any messages?”', 'messages', (s) => !s.visited('messages') && !s.knows.rang && !s.facts.night && s.minutes() < bell),
        reply('“Who is the Collector?”', 'collector', (s) => !s.visited('collector')),
        reply('“Were you here on strike night?”', 'night', (s) => !s.visited('night')),
        { text: 'Leave him to the telephone', leave: true },
      ],
    },
    wait: {
      until: 28,
      direction: 'You stand at the desk. It is the longest you have stood on this side of it without a reason.',
      line: 'At a quarter to eleven the telephone rings once. He says “Yes, sir,” twice, with a gap between, and writes two sentences.',
      choices: [reply('“What does it say?”', 'slip')],
    },
    slip: {
      give: 'slip',
      learns: { slip: true },
      direction: 'He tears it off the pad and holds it out between two fingers.',
      line: '“‘Side door to remain shut. Night porter to attend at 23:39.’ Same as last night. Same as the four thousand before. I write it down regardless.”',
      thought: ['Observation', 'He has drawn a small square on the slip, in the gap between the sentences.'],
      choices: [reply('“What’s the square?”', 'square'), desk],
    },
    square: {
      line: '“That’s where it waits.” He taps it. “Two sentences, and a gap long enough for two words. Every night the gap is the same, Mr Vale. To the tenth of a second. I’ve had it against the lobby clock.”',
      choices: [
        reply('“A man doesn’t pause the same every night.”', 'recording'),
        reply('“And you say ‘Yes, sir’ into it.”', 'yes'),
      ],
    },
    yes: {
      line: '“Somebody has to. It rings until somebody does.”',
      others: (s) =>
        s.partner()
          ? [
              ['Signe Lindholm', '“Have you tried ‘No’?” It comes from over his head, where the lift is. “It’s shorter.”'],
              ['Magnus Falk', 'He draws the square again on the pad, and prints it in, very small. There is room left over.'],
            ]
          : undefined,
      choices: [reply('“A man doesn’t pause the same every night.”', 'recording'), desk],
    },
    recording: {
      learns: { tape: true },
      minutes: 1,
      entry: 'The voice from twelve is a recording. Magnus worked it out years ago and wrote it down every night regardless.',
      direction: 'He puts the pencil down. You have not seen him do that before.',
      line: '“No. He doesn’t. I worked that out in my second year.” He straightens the pad. “I didn’t like to mention it to the porter. You went up so regular.”',
      thought: ['Duty', 'A recording has to be of somebody. Somebody is still in the chair.'],
      choices: [desk],
    },
    saucer: {
      line: '“Comes up in the lift at half past with a pear on it. For you, I always took it. Nobody’s ever sent one back down.” He considers the lift. “I’d not know which button.”',
      thought: ['Appetite', 'B7. You have never pressed it. The pear has always come to you.'],
      choices: [desk],
    },
    messages: {
      after: 'desk',
      learns: { hut: true },
      entry: 'The ticket hut on the quay rang the lobby at a quarter past ten, to ask whether we had lost a lady with a suitcase.',
      line: '“One, sir. Quarter past ten, from the ticket hut on the quay. Had we lost a lady with a suitcase.” He finds it on the spike. “I said I’d ask.”',
      thought: ['Instinct', 'You have.'],
      choices: [reply('“Ring them back for me.”', 'outside'), desk],
    },
    outside: {
      after: 'desk',
      line: '“Not on this one, sir. This one’s kept for twelve.” He moves his elbow, so that you can see along the desk. “You’ve your own. It’s one a night, it says on the plate. I’ve never known it used.”',
      choices: [desk],
    },
    collector: {
      line: '“Before my time. Top of the house, they say, and then not. His post still comes, and I put it in the hole.” He nods at a brass label behind him. “It’s your floor it’s addressed to, Mr Vale. I’d have thought you’d know.”',
      choices: [desk],
    },
    night: {
      line: '“I was not. I took a striker’s job the week after, and I have been told so every week since.” The receiver shifts on his shoulder. “We’ve shared this desk eleven years, Mr Vale. You’ve called me ‘the telephone’ twice.”',
      choices: [reply('“It won’t be three times, Magnus.”', 'three'), sorry(reply('“I’m sorry.”', 'sorry')), reply('“I don’t remember that.”', 'forgot')],
    },
    sorry: {
      line: '“Not at all, sir.” He says it the way he says “One moment, caller,” and reaches for the pencil.',
      choices: [reply('“It won’t be three times, Magnus.”', 'three'), desk],
    },
    forgot: {
      line: '“No. You wouldn’t.” He picks the pencil up again.',
      choices: [desk],
    },
    // Told at eleven to bring it to him, they do (5.4). Each of them has
    // known the answer for years, and will say what it is if he asks.
    tomorrow: {
      after: 'desk',
      minutes: 1,
      direction: 'He has turned the pad round to face you and laid the pencil across it, blunt end first, the way you would pass somebody a knife.',
      line: (s) =>
        '“Tomorrow’s slip, sir. ' +
        (boxed(s) ? 'Nobody will be ringing down with it now, so I thought you had better just tell me.”' : 'Two sentences, for a quarter to eleven.”') +
        ' He waits. “It was you all along, if you follow me. I’ve only been taking it down.”',
      thought: ['Memory', 'Four thousand and seventeen of them. You used to know what it would say before he had torn it off.'],
      choices: [
        reply('“‘Side door to be opened when somebody knocks.’”', 'dictated'),
        reply('“No slip.”', 'noslip'),
        reply('“What would you put?”', 'weather'),
        notYet(reply('“Later, Magnus.”', 'desk')),
      ],
    },
    dictated: {
      after: 'desk',
      facts: { tomorrow: 'door' },
      lean: 'key',
      entry: 'I gave Magnus Falk tomorrow’s slip: side door to be opened when somebody knocks. He has left a gap after it.',
      line: 'He takes it down, and reads it back to you in the voice he keeps for notices. “And the second sentence, sir?” There is only the one, you tell him. He looks at the space underneath it. “I’ll leave the gap,” says Magnus Falk. “People are used to it.”',
      choices: [desk],
    },
    noslip: {
      after: 'desk',
      facts: { tomorrow: 'none' },
      lean: 'key',
      entry: 'I told Magnus Falk that there would be no slip tomorrow. He took it down.',
      line: '“‘No slip,’” says Magnus Falk, writing it. He tears it off, reads it over, and puts it on the spike with the others. “Same again the night after, sir?”',
      choices: [desk],
    },
    weather: {
      after: 'desk',
      facts: { tomorrow: 'weather' },
      aside: true,
      morale: 1,
      entry: 'Magnus Falk is going to write tomorrow’s slip himself. It will be the weather.',
      line: 'He looks at the pad for some time. “I’d put what the weather was doing,” says Magnus Falk. “Nobody down here can see out.” He turns the pad back round to his own side of the desk, and it stays there.',
      choices: [desk],
    },
    three: {
      lend: true,
      direction: 'He looks at the lobby clock and then, deliberately, away from it.',
      line: '“That’s the first time you’ve used it.” He writes something on the pad that is not a notice. “Take your time tonight. If twelve asks, you were at the desk.”',
      thought: ['Arithmetic', 'He has just lent you a minute. You did not know that could be done.'],
      choices: [desk],
    },
  },
}

const watch = reply('“Something else.”', 'watch')
const dag = {
  id: 'dag',
  role: 'Security, nights',
  title: 'The wall',
  at: [436, 546, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Dag Nordin watches the monitors. I have slept in his office since I moved out of 4B.',
      direction: 'He points at one monitor without turning round. On it, from behind, a man in a porter’s coat is standing in a security office.',
      line: '“You’re early. You’re never early. You’re never anything.”',
      choices: [reply('“Evening, Dag.”', 'watch')],
    },
    watch: {
      line: (s) =>
        s.knows.box === 'forced' && !s.visited('box')
          ? '“Somebody’s had a bar under the lid of the bell box on twelve. I’ve one bar signed out tonight.”'
          : s.wearing('committee-button')
            ? '“That’s a union button. On a porter. Put it on the wall, shall I.”'
            : '“Go on, then.”',
      choices: [
        reply('“That was me.”', 'box', (s) => s.knows.box === 'forced' && !s.visited('box')),
        reply('“What have you been sending up, Dag?”', 'fridays', (s) => invited(s) && !s.facts.fridays),
        reply('“You wind the bell on twelve.”', 'wound', (s) => s.knows.winder && !s.visited('wound')),
        reply('“What is that wall, exactly?”', 'rota', (s) => !s.knows.wall && !s.visited('rota')),
        reply('“The wall. It’s me.”', 'wall', (s) => s.knows.wall && !s.visited('wall')),
        reply('“The glass in the side door. Who painted it?”', 'glass', (s) => !s.visited('glass') && !s.knows.glass),
        reply('“I need something for the boards.”', 'bar', (s) => s.knows.boards && !s.visited('bar')),
        { text: 'Leave him to the monitors', leave: true },
      ],
    },
    rota: {
      line: '“You’ve slept under it eleven years. You tell me.”',
      thought: ['Observation', 'You have always taken it for the rota. You have never once looked for your own name.'],
      choices: [watch],
    },
    wall: {
      direction: 'He turns the chair round at last.',
      line: '“Four thousand and some. Same hall, same chair, same pear. Either you’re in on it or you’re the most obedient man alive.” He looks at you for some time. “I’ve a wall says I can’t tell which.”',
      choices: [reply('“In on what?”', 'stair'), reply('“Obedient. I think it’s that one.”', 'stair')],
    },
    stair: {
      learns: { stair: true },
      route: 'guard',
      minutes: 1,
      entry: 'There is a stair to twelve behind Dag Nordin’s locker. He went up it in his first week and has never said what he found.',
      direction: 'He puts a boot against the locker beside him. It swings out on a hinge it should not have.',
      line: '“Then that’s my eleven years answered.” A string of small bulbs goes up into the dark. “I went up in my first week. I’m not going to tell you what’s in the chair. You’d say ‘Yes, sir’ to me, and I couldn’t stand it.”',
      thought: ['Instinct', 'Up.'],
      choices: [watch],
    },
    glass: {
      learns: { glass: true },
      minutes: 1,
      entry: 'Proof. Dag painted the side-door glass black at eleven that night, on an order down the telephone. Forty minutes before she knocked.',
      line: '“I did. Eleven o’clock that night, on the telephone from twelve. Black, both sides, and be quick about it.” He looks at his hands. “Forty minutes later there’s a woman knocking at a door nobody can see through. I’ve wondered what the hurry was. I’ve not wondered very hard.”',
      thought: ['Arithmetic', 'Eleven o’clock. She was booked for twenty to twelve. Somebody upstairs had the time-table.'],
      choices: [watch],
    },
    fridays: {
      minutes: 1,
      direction: 'He pulls a drawer right out, and sets it down between two monitors. It is full of carbons.',
      line: '“Top copy went up. I kept these.” He turns one round for you. What time the porter went up, what time he came down, what he had in his hands. That is you, you tell him. “I know it’s you,” says Dag Nordin. “I can’t go on sending you to yourself. So what do I do with Fridays?”',
      thought: ['Arithmetic', 'Five hundred and seventy-three Fridays. He never had an answer to one of them, and he never missed one. You know a man like that.'],
      choices: [
        reply('“Stop sending them.”', 'stopped'),
        reply('“Go on. Address them to me.”', 'addressed'),
        reply('“What would you do with a Friday?”', 'dayoff'),
        notYet(reply('“Let me think about it.”', 'watch')),
      ],
    },
    stopped: {
      facts: { fridays: 'stopped' },
      lean: 'key',
      entry: 'I told Dag Nordin to stop sending a sheet to the Night Manager every Friday. They were about me.',
      line: '“Stopped,” says Dag, and writes it down. “By order.” He looks up at the clock, and puts the time. Then he looks at what he has just done. “Do I stop putting the time?”',
      choices: [watch],
    },
    addressed: {
      facts: { fridays: 'addressed' },
      lean: 'key',
      entry: 'Every Friday Dag Nordin will send me a sheet about what I did.',
      line: '“To you,” says Dag Nordin. “About you.” He thinks it through. “Do I put ‘Dear Mr Vale’?”',
      choices: [watch],
    },
    dayoff: {
      facts: { fridays: 'off' },
      aside: true,
      morale: 1,
      entry: 'Dag Nordin is going to have Fridays off.',
      direction: 'He puts the drawer back, and leans on it until it shuts.',
      line: '“I’d have it off,” says Dag Nordin. It is out before he has had a look at it. He looks at it now. “I’d go home, Fridays.”',
      choices: [watch],
    },
    // The bell box. A forced lid is the one thing he asks about. The card in
    // the lid is the one thing he is asked.
    box: {
      direction: 'He has written it down before you have finished saying it.',
      line: '“I know it was. It’s on monitor four.” He puts the time. “Eleven years of you doing as you’re told. First thing you break in this building, and it’s the bell.” He very nearly smiles.',
      thought: ['Composure', 'He is not angry. He has waited eleven years to have something to write down.'],
      choices: [watch],
    },
    wound: {
      minutes: 1,
      entry: 'Dag Nordin winds the bell because it is on his sheet. He never asked what it was for.',
      direction: 'He looks at the monitors for some time. None of them shows anything.',
      line: (s) =>
        '“Sundays. It’s on my sheet, between the fire buckets and the roof door. <i>Wind bell, twelve.</i>” He turns a pencil end over end. ' +
        (s.knows.wall
          ? '“Eleven years I’ve photographed a man doing as he’s told. I never thought to turn the camera round.”'
          : '“It never said what the bell was for. I never asked. You’ll know how that goes.”'),
      thought: ['Arithmetic', 'He has rung you up to that chair five hundred and seventy-three times, and kept a file on why you went.'],
      choices: [reply('“Leave it unwound this week.”', 'unwound'), watch],
    },
    unwound: {
      morale: 1,
      direction: 'He looks at the sheet. Then he draws a line through one item on it, not very straight.',
      line: '“There. It’ll run down by Thursday.” He holds the pencil as if it had gone off. “First thing I’ve broken, too.”',
      choices: [watch],
    },
    bar: {
      give: 'prybar',
      direction: 'He does not ask which boards.',
      line: '“Bottom drawer. It’s signed out to you, and I’ve put the time.” He turns back to the monitors. “I put everything down. You’ll have noticed.”',
      choices: [watch],
    },
  },
}

const table = reply('Stay a moment longer.', 'table')
const selma = {
  id: 'selma',
  role: 'Band singer',
  title: 'Evening, Mrs Vale',
  at: [439, 505, 15],
  start: 'hello',
  nodes: {
    hello: {
      direction: 'She is at the table nearest the dance floor with her back to the bandstand. On the loudspeaker a woman with her voice is singing.',
      line: '“Evening, porter.”',
      choices: [reply('“Evening, Mrs Vale.”', 'table')],
    },
    table: {
      line: (s) =>
        s.wearing('committee-button')
          ? '“Your father wore one of those into the chapel and never wore it out.” She looks at it a moment longer than she means to. “It sits better on you than the brass did.”'
          : s.knows.mother
          ? '“Sit down, Eli. You make the place look inspected.”'
          : s.minutes() >= 58
            ? '“A quarter past. You could set the bar clock by you.”'
            : '“You’re before your time. A quarter past eleven, you come through.”',
      choices: [
        reply('“That’s you singing.”', 'tape', (s) => !s.visited('tape')),
        reply('“What happened to the last bar?”', 'bar', (s) => s.visited('tape') && !s.visited('bar')),
        reply('“Why this table? Every night.”', 'round', (s) => s.visited('tape') && s.morale() >= 3 && !s.visited('round')),
        reply('Go to the bar piano. Play C, E, G, and stop.', 'phrase', (s) => s.saw('piano') && !s.visited('phrase')),
        reply('Go to the bar piano. Play C, E, G, and the one above.', 'answer', (s) => s.worn('high-c') && !s.visited('answer') && (s.visited('phrase') || !s.saw('piano'))),
        reply('“He was at the corner of the alley. He watched me not do it.”', 'corner', (s) => s.knows.corner && !s.visited('corner')),
        {
          text: '“Mother.”',
          to: 'name',
          when: (s) => !s.checked('mother'),
          check: {
            id: 'mother',
            stat: 'morale',
            difficulty: 13,
            miss: 'porter',
            voice: 'Instinct',
            mods: [
              [+2, 'The building heard it from you', byHim],
              [+1, 'The building heard it from her', byHer],
              [+1, 'You have walked round the chair', (s) => s.knows.chair],
              [+1, 'You know whose coat this is', (s) => s.knows.collar],
              [+1, 'She has just sung to you', (s) => s.knows.selmaAnswered],
            ],
          },
        },
        { text: '“Evening, Mrs Vale.”', leave: true },
      ],
    },
    tape: {
      minutes: 1,
      line: '“It was. The last set before the terms. They play it every night as if I’d just stood up.” She listens to herself. “The tempo drags. I come in flat on the second verse. And the last bar isn’t there.”',
      choices: [reply('“What happened to the last bar?”', 'bar'), table],
    },
    bar: {
      learns: { lastBar: true },
      line: '“Ask the girl who cut it. I only sang it.” She turns her glass a quarter turn. “The piano stopped. That is all I ever knew. The piano stopped and I kept going.”',
      thought: ['Memory', 'Ida was at that piano. You have never once asked why she stopped.'],
      choices: [table],
    },
    round: {
      morale: 1,
      direction: 'She says it to the glass.',
      line: '“Somebody had to be on your round.”',
      choices: [table],
    },
    phrase: {
      learns: { selmaAnswered: true },
      morale: 1,
      minutes: 1,
      entry: 'I played three notes on the bar piano and stopped. My mother sang the fourth before she could help it.',
      direction: 'C. E. G. You take your hands off the keys.',
      line: 'She sings the C above it. One note, live, over her own recording. On the bandstand the trumpet comes down from a man’s mouth.',
      thought: ['Attention', 'It is the first live note in this room in eleven years.'],
      choices: [table],
    },
    // The other half of it, in his own hand. Nobody has to come in.
    answer: {
      hush: true,
      learns: { answered: true },
      minutes: 1,
      entry: 'I played the three notes on the bar piano, and then the fourth. Nobody had to help.',
      direction: 'C. E. G. You do not look up. C.',
      line: 'Nobody sings. On the loudspeaker your mother is halfway through a verse and takes no notice. At the table she has her mouth a little open, and shuts it, and picks up her glass. “I was going to come in,” she says.',
      thought: ['Memory', 'She looks like somebody who has been let off something.'],
      choices: [table],
    },
    corner: {
      learns: { selmaTold: true },
      morale: 1,
      minutes: 1,
      entry: 'My mother has known since the morning he sailed. She would not tell me what he did. She told me what he was like the night he said it.',
      direction: 'On the loudspeaker she goes on singing for four bars without her.',
      line: '“So he wrote it down.” She does not ask where you read it. “He told me the morning he sailed. He said it was his to tell you and he would. I have waited eleven years to find out whether he had.” She turns the glass. “I’ll not tell you what he did. I’ll tell you what he was like. He came through here at ten that night with his collar up, and he was pleased. Not with the strike. With you. He said it the way a man tells you what the weather will do.”',
      thought: ['Instinct', 'She has kept that for eleven years, in case you ever came in carrying the rest of it.'],
      choices: [table],
    },
    name: {
      result: 'mother',
      hush: true,
      learns: { mother: true, collar: true },
      morale: 1,
      entry: 'I called her Mother. She called me Eli.',
      direction: 'She puts the glass down.',
      line: '“Eli.” It is a long time since anybody in this building has used it. “You’ve your father’s coat on. I have been meaning to say so for eleven years.”',
      choices: [table],
    },
    porter: {
      result: 'mother',
      after: 'table',
      line: '“Evening, porter.” She says it kindly.',
      choices: [{ text: '“Evening, Mrs Vale.”', leave: true }],
    },
  },
}

// Olaf’s round. There is a measure in the jug for each of the seven who are left
// from the fire, and one over. They are asked what they put in it.
const atTheFire = ['bengt', 'lennart', 'frida', 'marta', 'ivar', 'karin', 'sylvia']
const putIn = reply('“What did you put in it?”', 'putin', (s) => s.visited('cider') && !s.visited('putin'))
const measure = [reply('Take the cork out of the jug.', 'cider', (s) => s.carrying('jug') && !s.visited('cider')), putIn]

const ivar = {
  id: 'ivar',
  role: 'Trumpet',
  title: 'Four words or fewer',
  at: [559, 428, 62],
  start: 'hello',
  nodes: {
    hello: {
      direction: (s) =>
        s.wearing('committee-button')
          ? 'He plays to the tape and nods to nobody. Then he sees your lapel, and takes the trumpet right down.'
          : 'He plays to the tape and nods to nobody. When the chorus has gone by he lowers the trumpet an inch.',
      line: (s) => (s.wearing('committee-button') ? '“Brother.”' : '“Porter.”'),
      choices: [
        reply('“Who was on piano, that last set?”', 'sister', (s) => !s.visited('sister')),
        reply('“You were on the picket.”', 'picket', (s) => !s.visited('picket')),
        reply('“The pledge came back.”', 'watch', (s) => returned(s) && !s.visited('watch')),
        reply('“Märta lent me two.”', 'lent', (s) => s.visited('watch') && martaGave(s) && !s.visited('lent')),
        ...measure,
        { text: 'Let him play', leave: true },
      ],
    },
    cider: {
      after: 'hello',
      minutes: 1,
      entry: 'Ivar Nord drank his strike cider out of a trumpet mute. He drank it to my father.',
      direction: 'He smells it, and misses his entry. He takes the mute out of the bell of the trumpet, stops the hole in the end with his thumb, and holds it out.',
      line: '“To Arvid. Pour.”',
      thought: ['Arithmetic', 'Three words. He is keeping one back.'],
      choices: [putIn, reply('“I’ll let you play.”', 'hello')],
    },
    putin: {
      after: 'hello',
      direction: 'He gives this four bars’ rest.',
      line: '“Three-four. For Sylvia.”',
      thought: ['Arithmetic', 'Waltz time. Somebody had a press to turn that day, and he stood next to them at the gates and gave them something to turn it to.'],
      choices: [reply('“I’ll let you play.”', 'hello')],
    },
    sister: {
      learns: { idaStopped: true },
      line: '“Your sister. She stopped.”',
      thought: ['Arithmetic', 'Four words. He has never spent five on you.'],
      choices: [reply('“Why did she stop?”', 'knock'), reply('“Thank you.”', 'hello')],
    },
    knock: {
      line: '“Heard something. Ask the reel.”',
      choices: [reply('“Thank you.”', 'hello')],
    },
    picket: {
      line: '“Steward. We lost.”',
      choices: [
        reply('“Because the relief never came.”', 'came', (s) => !told(s)),
        sorry(reply('“I’m sorry.”', 'sorry', (s) => !s.knows.strikeWon)),
        plainly(reply('“I heard her, and I kept the door shut.”', 'plain')),
        reply('“I know.”', 'hello'),
      ],
    },
    sorry: {
      line: '“Still lost.”',
      thought: ['Arithmetic', 'Two words. You are getting cheaper to talk to.'],
      choices: [reply('“Because the relief never came.”', 'came', (s) => !told(s)), reply('“I’ll let you play.”', 'hello')],
    },
    plain: {
      line: (s) => (byHim(s) ? '“Heard you at eleven.”' : '“Louder. From the top.”'),
      thought: (s) => (byHim(s) ? undefined : ['Composure', 'That is what a bandleader says to somebody he means to use.']),
      choices: [reply('“I’ll let you play.”', 'hello')],
    },
    watch: {
      after: 'hello',
      minutes: 1,
      entry: 'Ivar Nord has his watch back, and with it twenty bars of rest he has lost every night since the Gala.',
      direction: 'He lowers the trumpet, takes out a watch, and taps something slow against the glass with one finger. It takes him exactly a minute.',
      line: '“Twenty bars. Found them.”',
      thought: ['Arithmetic', 'Twenty bars of a slow waltz. He has come in late on the last chorus every night since the Gala, and blamed the tape.'],
      choices: [
        reply('“Märta lent me two.”', 'lent', (s) => martaGave(s) && !s.visited('lent')),
        reply('“I’ll let you play.”', 'hello'),
      ],
    },
    lent: {
      after: 'hello',
      lend: true,
      line: '“For Ida. Not you.”',
      thought: ['Composure', 'Four words, and one minute back on the clock. It is the kindest thing he has ever said to you, and he has taken care to tell you that it isn’t.'],
      choices: [reply('“I’ll tell her.”', 'hello')],
    },
    came: {
      direction: 'He looks at you for the first time tonight.',
      line: (s) =>
        s.knows.unionHeard
          ? '“Minuted. Eleven years late.”'
          : cleared(s) || s.knows.blotter
            ? '“You’d know.”'
            : '“So you wrote.”',
      choices: [reply('Say nothing.', 'hello')],
    },
  },
}

const vera = {
  id: 'vera',
  role: 'Continuity, Dawn Works',
  title: 'The lighthouse reel',
  at: [400, 470, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: 'On the screen a lighthouse turns. Nothing else happens. She holds the popcorn out without looking away.',
      line: '“Sit, if you’re staying. It’s the only film I know where nothing happens to anyone.”',
      choices: [reply('Sit down.', 'sit'), notYet(reply('“I can’t stay.”', 'cant'))],
    },
    cant: {
      after: 'hello',
      line: '“No. You never can. It’s on every night.”',
      choices: [{ text: 'Go', leave: true }],
    },
    sit: {
      health: 1,
      minutes: 1,
      learns: { boothKey: true },
      direction: 'The lamp goes round. A man in a keeper’s jersey crosses the gallery with a can of oil and does not look at the camera.',
      line: '“There. Four frames. You have to be watching.” She lifts a key on a string over her head and puts it on the armrest between you. “Booth’s behind us, if you want to see it from the other end.”',
      thought: ['Memory', 'He has your walk. No. You have his.'],
      choices: [reply('“Who is that?”', 'keeper'), reply('“Where was this shot?”', 'island')],
    },
    keeper: {
      line: '“The keeper. He wouldn’t give a name for the slate.”',
      choices: [reply('“Did he say anything?”', 'asked')],
    },
    island: {
      line: '“On the island, last winter. I was continuity. Four frames of him and nine minutes of lamp.”',
      choices: [reply('“Did he say anything?”', 'asked')],
    },
    asked: {
      learns: { arvidAlive: true },
      minutes: 1,
      entry: 'My father is alive. He keeps the light on the island. He asked Vera Holm whether the tower still had a night porter.',
      line: '“He asked if the tower still had a night porter. I said it had one. He said, ‘Good. That’ll be him.’” She eats one kernel. “He said I was only to tell you if you asked. You’ve asked.”',
      thought: ['Composure', 'Sit still. It is a cinema. People sit still in them.'],
      choices: [reply('“You work upstairs. On the film floor.”', 'card'), { text: 'Watch the lamp go round', leave: true, to: 'again' }],
    },
    card: {
      give: 'time-card',
      line: '“When there’s a sunrise to keep continuous. There hasn’t been.” She finds a card in her coat. “Punch clock on a thousand and one. Take it. Every line’s clocked in and none out. They’ll not notice one more.”',
      choices: [{ text: 'Watch the lamp go round', leave: true, to: 'again' }],
    },
    again: {
      line: '“It comes round again in nine minutes. It always does.”',
      choices: [
        reply('“You work upstairs. On the film floor.”', 'card', (s) => !s.visited('card')),
        { text: 'Go', leave: true },
      ],
    },
  },
}

const atlas = reply('“One more thing.”', 'atlas')
const mira = {
  id: 'mira',
  role: 'Tenant, fourth floor',
  title: 'Plate XIV',
  at: [569, 851, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      direction: 'She has an atlas open and is tracing a red line across it, from the far end.',
      line: '“You’re Ida’s brother. She said you’d come through here and not ask the way.”',
      choices: [reply('“The way where?”', 'plate'), reply('“How many of us are there on this floor?”', 'floor')],
    },
    atlas: {
      line: '“Go on.”',
      choices: [
        reply('“The way where?”', 'plate', (s) => !s.visited('plate')),
        reply('“How many of us are there on this floor?”', 'floor', (s) => !s.visited('floor')),
        { text: 'Leave her to the atlas', leave: true },
      ],
    },
    plate: {
      give: 'plate',
      learns: { ida: true },
      entry: 'Ida had Mira Wallin mark the ferry route for me. In both directions.',
      line: '“To the boat. She had me mark it on the loose plate, because you’d say you didn’t know the way.” She slides it out of the binding. “I’m tracing it backwards as well. She asked for the way home too. In case.”',
      thought: ['Instinct', 'A red line from a side door to a gangway. It is thirty yards. You could have drawn it.'],
      choices: [atlas],
    },
    floor: {
      learns: { fortyOne: true },
      line: '“Eleven on this floor. I’ve met four. Forty-one in the whole building, if you believe the directory, and six hundred doors.” She shrugs. “The rent is very reasonable.”',
      thought: ['Arithmetic', 'Forty-one flats of six hundred. You have been keeping a nearly empty building perfect.'],
      choices: [atlas],
    },
  },
}

const hub = reply('“Something else.”', 'hub')
const away = { text: 'Leave him to his grading', leave: true, when: (s) => !s.facts.bengt }
// Once he has gone to wash he is at the table behind the yellow door, and the
// same conversation goes on there.
const washed = { text: 'Leave him at the table', leave: true, when: (s) => !!s.facts.bengt && !s.facts.table }
const eating = { text: 'Leave them to it', leave: true, when: (s) => !!s.facts.table }
// In the flat, once she has come down, there is only one thing going on.
const seated = (s) => (s.facts.frida && !s.facts.table ? 'both' : 'hub')
const settled = (s) =>
  ['struck', 'relief'].includes(s.facts.pear) || (s.facts.pear === 'roof' && s.met('frida', 'pear'))
const wash = {
  after: 'table',
  facts: { bengt: 'gone' },
  aside: true,
  minutes: 1,
  thought: ['Composure', 'The biggest man in the building. He is going to walk through that door as if the floor were eggs.'],
  choices: [{ text: 'Let him go by', leave: true }],
}
const laid = reply('“There’s a table laid. Behind the yellow door.”', 'laid', (s) => (s.knows.toastFor || s.knows.toastTold) && !s.visited('laid'))
const eaten = (s) => ['relief', 'roof'].includes(s.facts.pear) && !s.has('pear') && !s.left('pear') && !s.facts.fed && !s.met('frida', 'pear')
// The pledge is back (6.9). Nobody tells the eight. He does.
const returned = (s) => s.facts.pledge === 'returned'
const martaGave = (s) => s.met('marta', 'returned')
const upstairs = [
  reply('“The toast behind the yellow door. It’s for you.”', 'toast', (s) => s.knows.toastFor && !s.visited('toast') && !s.visited('roof') && !s.facts.bengt),
  reply('“She says it goes cold.”', 'cold', (s) => s.met('frida', 'pear') && !s.visited('cold') && !s.facts.bengt),
  reply('“Is your watch going?”', 'watch', (s) => returned(s) && !s.visited('watch')),
  reply('“Märta’s had hers. She gave me two minutes out of it.”', 'lent', (s) => s.visited('watch') && martaGave(s) && !s.visited('lent')),
  ...measure,
]
const bengt = {
  id: 'bengt',
  role: 'Pear grader',
  title: 'One pear, for the door',
  at: [483, 278, 0],
  away: (facts) => !!facts.bengt,
  elsewhere: {
    beekeeper: { at: [565, 361, 0], role: 'The Beekeeper’s Flat', title: 'It goes cold', away: (facts) => !facts.bengt },
  },
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      learns: { orchard: true },
      take: 'saucer',
      entry: 'Bengt Granlund grades pears seven floors under the lobby. Every night he sends one up alone in the lift.',
      direction:
        'He tosses a bruised pear, catches it, frowns at it and puts it in the sack. On a saucer by the lift sits one without a mark on it.',
      line: (s) =>
        s.flags.saucer
          ? '“You’ve brought it back.” He takes the saucer in both hands. “Nobody brings it back.”'
          : '“Porter. You’re early. It doesn’t go up till half past.”',
      thought: ['Appetite', 'You know that pear. You know how cold it is in the middle.'],
      choices: [reply('“Who is it for?”', 'label'), reply('“Why keep the bruised ones?”', 'bruised'), away],
    },
    hub: {
      after: (s) => (s.facts.bengt && !s.facts.frida && !s.visited('table') ? 'table' : seated(s)),
      line: (s) =>
        s.facts.table
          ? 'He is on the other half. “Porter,” he says, round it.'
          : s.facts.bengt
            ? 'He has not touched it. He has tucked his elbows in, in case.'
            : s.flags.told
              ? '“Go on.” He has not picked the bruised one up again.'
              : '“Go on, then.”',
      choices: [
        reply('Go over to the two of them.', 'both', (s) => !!s.facts.frida && !s.facts.table),
        reply('“It’s for you.”', 'foryou', (s) => !!s.facts.bengt && !s.facts.table && !s.visited('foryou')),
        reply('“What are you waiting for?”', 'waiting', (s) => !!s.facts.bengt && !s.facts.frida && !s.visited('waiting')),
        reply('“I’ll go up and tell her.”', 'tell', (s) => s.visited('waiting') && !s.facts.frida && !s.visited('tell')),
        reply('“She had it.”', 'had', (s) => !!s.facts.bengt && !!s.facts.fed && !s.visited('had')),
        reply('“Who is it for?”', 'label', (s) => !s.visited('label') && !s.facts.bengt),
        reply('“Why keep the bruised ones?”', 'bruised', (s) => !s.visited('bruised')),
        reply('Hand him last night’s saucer.', 'back', (s) => s.carrying('saucer')),
        reply('“Were you in the chapel that night?”', 'chapel', (s) => s.visited('which') && !s.visited('chapel')),
        reply('“And at midnight?”', 'midnight', (s) => s.visited('chapel') && !s.visited('midnight') && !s.flags.told),
        {
          text: 'Tell him she came.',
          to: 'told',
          when: (s) => s.visited('chapel') && !s.flags.told,
          check: {
            id: 'she-came',
            stat: 'morale',
            difficulty: 11,
            miss: 'delicious',
            voice: 'Composure',
            white: true,
            mods: [
              [+1, 'You have already signed it once tonight', (s) => s.facts.strikeReport && s.facts.strikeReport !== 'unchanged'],
              [+1, 'Her name is in your own blotter', (s) => s.knows.blotter],
              [+1, 'Dag told you about the glass', (s) => s.knows.glass],
              [+1, 'The union has minuted that she came', (s) => s.knows.unionHeard],
              [+1, 'Something went out at eleven, and it wasn’t the usual tune', (s) => s.facts.eleven === 'correction'],
              [+1, 'A committee button on your lapel', (s) => s.wearing('committee-button')],
              [+1, 'She is standing along by the lift, and he keeps not looking', (s) => s.signe()],
              [-1, 'There is a pear in your hand', (s) => s.carrying('pear')],
            ],
          },
        },
        reply('“About tonight’s pear.”', 'order', (s) => (s.flags.told || s.knows.post) && !s.facts.pear),
        ...upstairs,
        away,
        washed,
        eating,
      ],
    },
    back: {
      take: 'saucer',
      line: '“You’ve brought it back.” He takes the saucer in both hands. “Nobody brings it back.”',
      choices: [hub],
    },
    label: {
      direction: 'A strip of sticking plaster on the saucer, brown with age. FOR THE DOOR, in pencil.',
      line: '“Says on the saucer.”',
      thought: ['Duty', 'The door is a post. The post is the porter. The pear is yours by right of office.'],
      choices: [reply('“Which door?”', 'which'), hub],
    },
    which: {
      line: '“Side door. For whoever was on it. The lad inside, and the relief when she came.” He turns the pear over. “She never came. It goes up all the same.”',
      choices: [reply('“Every night since?”', 'stop'), hub],
    },
    stop: {
      direction: 'He says it with no edge at all.',
      line: '“Nobody said not to. You’d know about that.”',
      choices: [hub],
    },
    bruised: {
      give: 'orchard-boots',
      line: (s) =>
        (s.facts.bengt
          ? '“Somebody has to want them.” He feels about under the chair and comes up with a pair of white boots. He has brought his spares to breakfast, in case. '
          : '“Somebody has to want them.” He nods at a pair of white boots by the lift. ') +
        '“Take those if you’re going anywhere wet. The press. The cellars under the lobby. They’re my spares.”',
      thought: (s) => (s.facts.bengt ? null : ['Observation', 'The sack is for one. He packs it as if someone were going to check.']),
      choices: [hub],
    },
    chapel: {
      minutes: 2,
      learns: { heOpen: true },
      entry: 'Bengt was in the chapel when my father vouched for me. Thirty-four people pledged their minutes on it.',
      direction: (s) =>
        s.facts.bengt ? 'He stops looking at the table. It is the first time he has since he sat down.' : 'He puts the pear down. It is the first time his hands have been still.',
      line: '“Back bench. Somebody asked what if the man on the door won’t let her in. Your father stood up. ‘My boy’s on that door tonight. He’ll open.’ So we put our minutes down. Thirty-four of us.” He shrugs. “Then she never showed, did she. Some ferry woman.”',
      thought: ['Memory', 'You were not in the chapel. You have always known exactly how he said it.'],
      choices: [reply('“He said that.”', 'said'), reply('“And at midnight?”', 'midnight')],
    },
    said: {
      learns: { collar: true },
      line: '“In front of everybody. I never saw him prouder. That’s his coat you’ve got on.”',
      choices: [reply('“And at midnight?”', 'midnight'), hub],
    },
    midnight: {
      learns: { logSaysNot: true },
      line: (s) =>
        '“They read your report out at the front doors. Somebody asked him, did she come, Arvid. He looked at it a good while. ‘The log says not.’ Gone the next night.” He picks at the ' +
        (s.facts.bengt ? 'peak of his cap' : 'plaster on the saucer') +
        '. “He shouldn’t have put it on you. Twenty-nine. That’s no age to carry thirty-four people.”',
      thought: ['Instinct', 'Take it. It’s warm. He’s holding it out to you like a sack.'],
      choices: [reply('Take it.', 'taken'), reply('“No. I was old enough.”', 'oldenough')],
    },
    // It is kindly meant, and it is somebody else's fault now (6.5).
    taken: {
      accept: 'never-asked',
      line: '“No age at all,” says Bengt. He nods for some time.',
      choices: [hub],
    },
    oldenough: {
      morale: -1,
      lean: 'pencil',
      line: '“Aye. I suppose you were.”',
      choices: [hub],
    },
    delicious: {
      result: 'she-came',
      direction: 'What you meant to say was that she came. What comes out is, “They’re delicious.”',
      line: '“…Good.”',
      thought: ['Appetite', 'They are, though.'],
      choices: [hub],
    },
    told: {
      result: 'she-came',
      flags: { told: true },
      minutes: 1,
      entry: 'I told Bengt Granlund that the relief came, and who kept the door shut.',
      direction: (s) =>
        (s.facts.bengt ? 'He puts his cap down on the table, next to the plate, very carefully.' : 'He puts the bruised pear down as carefully as if it were the good one.') +
        (s.signe() ? ' Along by the lift Signe Lindholm is reading the plate that says how many persons.' : ''),
      line: (s) =>
        (s.signe()
          ? '“And that’s her,” he says, low. “With your keys.”'
          : s.facts.signeOutside && s.facts.night !== 'side-door'
            ? '“And she’s stood out on that step now. Again.”'
            : s.facts.nightKeys === 'signe'
              ? '“And she’s up there now. With your keys.”'
              : s.facts.nightKeys
                ? '“And she’s stood in the lobby tonight. Next to a sofa.”'
                : '“And she’s stood up on four tonight. Outside your door.”') +
        ' It is some time before he says anything else. “Every name I had, I’ve called her.” ' +
        (s.facts.bengt ? 'He takes the cap back and holds it.' : 'He takes the good pear off the saucer and holds it.') +
        (told(s) ? ' “So those were the words to it,” says Bengt. “At eleven.”' : ' “Does Märta know?”'),
      choices: [notYet(reply('“Not yet.”', 'marta', (s) => !told(s))), hub],
    },
    marta: {
      line: '“Then you’ve three hundred floors to go. I’d not want that lift ride.”',
      choices: [hub],
    },
    order: {
      direction: 'One pear nightly, for the door. He looks at the saucer as if it had been read out to him.',
      line: '“I never thought of it as an order. What do you want done with it?”',
      choices: [
        reply('“You can stop, Bengt.”', 'struck'),
        reply('“Keep sending it. I’ll see it reaches a door.”', 'kept'),
        reply('“Give it to me. It’s for the relief. She’s eleven years owed.”', 'relief', (s) => s.flags.told),
        reply('“Send it up the ladder. To whoever cuts your toast.”', 'roof', (s) => s.knows.toastFor),
        hub,
      ],
    },
    struck: {
      facts: { pear: 'struck' },
      lean: 'pencil',
      line: '“Stop.” He tries the word. “What do I do at half past?”',
      choices: [
        reply('“Have one yourself.”', 'best'),
        laid,
        { text: 'Leave him with the question', leave: true, to: 'after' },
      ],
    },
    // Four thousand good ones, and he has only ever had the others.
    best: {
      after: 'after',
      facts: { best: 'bengt' },
      aside: true,
      morale: 1,
      minutes: 1,
      entry: 'Bengt Granlund has picked out the best pear on the tray every night for eleven years. Tonight he ate one.',
      direction: 'He looks at the good one, and then at you, and then up at the ceiling, as if there were somebody he ought to ask.',
      line: '“I’ve never had one. Not a good one. I have the bruised.” He turns it to find the best side, and it is all best side, so he bites it where it is. He chews for some time. “That’s a good pear,” says Bengt Granlund.',
      thought: ['Appetite', 'You have had four thousand and seventeen of those, and never once sent word. Tell him they were delicious. Now. This is the moment.'],
      choices: [reply('“They were delicious.”', 'word'), laid, hub],
    },
    word: {
      after: 'after',
      line: (s) =>
        s.visited('delicious')
          ? '“You said.” He holds what is left of it up to the lamp. “I thought you were changing the subject.”'
          : '“They’d want to be.” He holds what is left of it up to the lamp, and he is a good while putting it down. “Every night?” Every night, you tell him.',
      thought: ['Composure', 'It has taken eleven years, and it weighed about as much as a pear.'],
      choices: [laid, hub],
    },
    laid: {
      after: 'after',
      minutes: 1,
      learns: { toastTold: true },
      entry: 'I told Bengt Granlund whose place it is, at the table behind the yellow door.',
      direction: (s) =>
        s.visited('toast') || s.visited('roof')
          ? 'He looks at the green doors, and through them, at the far end of the gallery, where another door is standing open.'
          : 'He looks at the green doors, and through them, at a yellow one standing open. “That’s hers,” he says. “She’s making fun. There’s a pear cut in it.” You tell him whose place it is. The colour starts at his collar and goes up until it runs out of face.',
      line: (s) =>
        s.visited('goup')
          ? '“At half past,” says Bengt. He looks at the boots, and the apron. “I could be washed by half past.”'
          : '“In these boots?” He looks at the boots, and the apron. “I’d want a clean shirt.” He thinks. “I’ve got a clean shirt.” It is clear from how he says it that the shirt has been clean for some time.',
      choices: [reply('“Then go and put it on.”', 'wash'), hub],
    },
    wash: {
      ...wash,
      entry: 'Bengt Granlund has gone to put on a clean shirt. There is toast on a table behind a yellow door.',
      line: '“Right,” says Bengt. He puts the sack down, unties the apron, folds it in four, and lays it on the pears. After that he has nothing to do with his hands. “I’ll wash, then.”',
    },
    kept: {
      facts: { pear: 'kept' },
      lean: 'blotter',
      line: '“Then I’ll pick you a good one.”',
      choices: [{ ...away, to: 'after' }],
    },
    relief: {
      facts: { pear: 'relief' },
      lean: 'key',
      give: 'pear',
      minutes: 1,
      entry: 'The pear was for the relief. Tonight’s is going to her.',
      direction: (s) => 'He wipes the saucer on his apron first.' + (s.signe() ? ' He does not look along at the lift.' : ''),
      line: '“Tell her it’s a Conference. Tell her they keep.” He holds out the saucer. “Two hands, porter.”',
      choices: [{ text: 'Take the saucer', leave: true, to: 'after' }],
    },
    // Two shy people, and four thousand breakfasts between them.
    toast: {
      after: 'hub',
      morale: 1,
      minutes: 1,
      learns: { toastTold: true },
      entry: 'I told Bengt Granlund who the toast is for. He has walked past it with a barrow every morning for eleven years, and thought she was making fun.',
      direction: 'The colour starts at his collar and goes up until it runs out of face.',
      line: '“I go by with the barrow, and the door’s open, and there’s a pear cut in it.” He looks at his hands. “Every morning. I thought she was making fun.”',
      choices: [reply('“She isn’t.”', 'isnt'), hub],
    },
    isnt: {
      after: 'hub',
      line: '“Every morning?” You tell him every morning. He turns that over, the way he turns a pear over, looking for the bruise. There isn’t one.',
      thought: ['Arithmetic', 'Four thousand and seventeen slices of toast. He knows what it costs to pick one good thing a night and send it up to somebody who never says.'],
      choices: [
        reply('“Send her tonight’s pear.”', 'roof', (s) => !s.facts.pear),
        reply('“Go in and eat it.”', 'goup'),
        hub,
      ],
    },
    goup: {
      after: 'hub',
      line: '“In these boots?” He looks at the boots, and the apron, and the yellow door. “I’d want a clean shirt.” He thinks. “I’ve got a clean shirt.” It is clear from how he says it that the shirt has been clean for some time.',
      choices: [
        reply('“Send her tonight’s pear.”', 'roof', (s) => !s.facts.pear),
        reply('“Then go and put it on.”', 'wash', settled),
        reply('“Then go and put it on.”', 'halfpast', (s) => !settled(s) && !s.visited('halfpast')),
        hub,
      ],
    },
    halfpast: {
      after: 'hub',
      line: '“There’s half past to see to.” He looks at the good pear, and he means it. “I can’t just leave it.”',
      thought: ['Duty', 'No. You know exactly how that is.'],
      choices: [reply('“Send her tonight’s pear.”', 'roof', (s) => !s.facts.pear), hub],
    },
    roof: {
      facts: { pear: 'roof' },
      lean: 'key',
      give: 'pear',
      minutes: 1,
      learns: { toastTold: true },
      entry: 'Tonight’s pear is going up to the greenhouse, to Frida Östman. Bengt Granlund would rather I carried it.',
      direction: 'He looks at the saucer for some time. Then he wipes it on his apron, and then he finds a clean bit of apron and wipes it again.',
      line: (s) =>
        s.visited('toast')
          ? '“You take it. I’d drop it.” He would not drop it. He holds it out. “Two hands, porter.”'
          : '“She cuts a pear in it. Every morning. I thought she was making fun.” He holds out the saucer. “You take it. I’d drop it. Two hands, porter.”',
      thought: ['Appetite', 'Not for us. All right. We are getting used to it.'],
      choices: [{ text: 'Take the saucer', leave: true, to: 'after' }],
    },
    cold: {
      ...wash,
      entry: 'Bengt Granlund has gone to wash his hands. There is toast on a table behind a yellow door.',
      line: '“Does it.” He puts the sack down, unties the apron, folds it in four, and lays it on the pears. After that he has nothing to do with his hands. “I’ll wash, then,” says Bengt Granlund.',
    },
    cider: {
      after: seated,
      minutes: 1,
      entry: 'Bengt Granlund drank his strike cider off a saucer.',
      direction: (s) =>
        s.facts.bengt
          ? 'He smells it before the cork is right out. There is a saucer in the pocket of the clean shirt. Of course there is. He wipes it with his thumb, and holds it out in both hands.'
          : 'He smells it before the cork is right out. He takes a saucer off the pile, wipes it with his thumb, and holds it out in both hands.',
      line: '“That’s <i>ours</i>,” says Bengt. He drinks it all the way round the edge, with his eyes shut. “It’s gone nice.”',
      others: (s) =>
        s.facts.table
          ? [
              ['Frida Östman', '“You could use the mug,” says Frida Östman.'],
              ['Bengt Granlund', '“It’s got coffee in it,” says Bengt. He holds the saucer out for her to try.'],
            ]
          : undefined,
      choices: [putIn, hub],
    },
    putin: {
      after: seated,
      line: '“The pears.” He says it as if you ought to have known, and you ought. “They were the Gala’s. Two hundred and six, one to a room, all on their trays, and at five in the morning we came out. You can’t leave a pear on a tray because you’re on strike. <i>It</i> doesn’t know.” He looks into the saucer. “So I fetched them round in the barrow. All but the one.”',
      thought: ['Memory', 'All but the one. He wiped a saucer for that, and sent it up to the side door.'],
      choices: [hub],
    },
    // The flat behind the yellow door.
    table: {
      after: seated,
      minutes: 1,
      entry: 'Bengt Granlund is at the table behind the yellow door, in a clean shirt. He has not touched the toast.',
      direction: 'He is in the chair. His hair is wet. He has his cap on his knee and his knees together, and his hands are a very clean pink.',
      line: '“I’ve not touched it,” says Bengt.',
      thought: (s) =>
        s.met('toast', 'ate')
          ? ['Appetite', 'She has cut another one. Say nothing about the first one. Look at the lamp.']
          : ['Appetite', 'It is an arm’s length from his nose. It is warm. How is he doing that?'],
      choices: [reply('“It’s for you.”', 'foryou'), reply('“What are you waiting for?”', 'waiting'), washed],
    },
    foryou: {
      after: seated,
      line: '“I know it is. It’s got a pear on it.” He looks at it. “You can’t just eat it, though. Not with nobody here. That’s only stealing.”',
      thought: (s) => (s.met('toast', 'ate') ? ['Duty', 'You ate it standing up, with nobody here, and wiped your hands on his cloth.'] : null),
      choices: [reply('“What are you waiting for?”', 'waiting', (s) => !s.visited('waiting')), hub],
    },
    waiting: {
      after: seated,
      line: '“Her.” He lowers his voice. “She’ll be up with the bees. I’d not want to shout.” There is a ladder going up through the corner of the room with bees on it, and he looks at it the way you would look at somebody else’s dog.',
      choices: [reply('“I’ll go up and tell her.”', 'tell'), hub],
    },
    tell: {
      after: seated,
      line: '“Would you?” And then, when you have turned to go: “Don’t say I’m waiting. Say I’m sat down.”',
      choices: [{ text: 'Leave him at the table', leave: true }],
    },
    // Two shy people and a porter.
    both: {
      after: 'both',
      direction:
        'Neither of them is saying anything. She is standing by the end of the bed with her hat on. He is looking at the toast. It has gone on for long enough that you can hear the lamp.',
      line: '“Porter,” says Bengt, with great relief.',
      others: [['Frida Östman', '“He’s not touched it,” she tells you, as if he were out of the room.']],
      thought: ['Duty', 'Two residents and a hot breakfast. There is a coffee pot on the cupboard. You know how to do this one.'],
      choices: [
        reply('Pour the coffee.', 'pour', (s) => !s.visited('pour')),
        reply('“He thought you were making fun of him.”', 'stalk', (s) => !s.visited('stalk')),
        reply('“It’s getting cold.”', 'warm', (s) => !s.visited('warm')),
        reply('Say nothing. Stand where a porter stands.', 'bite', (s) => s.visited('pour') || s.visited('stalk') || s.visited('warm')),
        { text: 'Leave them alone with it', leave: true },
      ],
    },
    pour: {
      after: 'both',
      lean: 'key',
      facts: { coffee: 'poured' },
      aside: true,
      direction:
        'There is one mug. You find another behind the bee smoker. You pour both, put them down with the handles outwards, and step back to where one steps back to.',
      line: '“Ta,” says Bengt. He looks at the mug, and then at her, to see whether it is all right to have one.',
      thought: ['Composure', 'That is all service is. You put a thing down where a person can reach it, and look somewhere else.'],
      choices: [reply('Look somewhere else.', 'bite')],
    },
    stalk: {
      after: 'both',
      direction: 'It is out before you have thought about it. Bengt goes the colour of the lamp.',
      line: '“I didn’t say that.” He had. “I said I thought.”',
      others: [
        ['Frida Östman', '“Have you any idea,” she says to him, “how hard it is to do a stalk?”'],
        ['Bengt Granlund', 'He bends down and looks at the stalk. He looks at it professionally. “It’s a good stalk,” he says.'],
      ],
      choices: [reply('Say nothing else.', 'bite')],
    },
    warm: {
      after: 'both',
      line: 'Bengt leans over and puts his face near it, the way you would with a horse. “It’s warm,” he says.',
      others: [['Frida Östman', '“Of course it’s warm. I’ve been keeping it warm since the Gala.” She hears what she has said, and looks at the bees.']],
      choices: [reply('Look at the bees.', 'bite')],
    },
    bite: {
      after: 'hub',
      facts: { table: 'sat' },
      aside: true,
      morale: 1,
      minutes: 1,
      entry: 'Bengt Granlund ate his breakfast. It has been on the table for eleven years.',
      direction: 'She picks it up off the table, since nobody else is going to, and holds it out. He takes it in both hands, like a saucer. He eats the stalk first. In eleven years you have never once eaten the stalk.',
      line: 'It takes him some time, and nobody hurries him. “It’s a Conference,” says Bengt Granlund.',
      others: [['Frida Östman', '“I know it’s a Conference,” says Frida Östman.']],
      thought: ['Instinct', 'That was the whole of it. That was four thousand mornings. You were standing right there, and you nearly missed it.'],
      choices: [reply('Shut the door on your way out.', 'door'), { text: 'Leave them to it', leave: true }],
    },
    door: {
      after: 'hub',
      direction: 'It does not shut. It has stood open every morning since the Gala, and it has dropped on its hinge.',
      line: '“I’ll see to that,” says Bengt. He is looking at the hinge, and then at her. “If you want it shut.”',
      others: [['Frida Östman', '“I don’t mind either way,” she says. “Now.”']],
      choices: [{ text: 'Leave them to it', leave: true }],
    },
    watch: {
      after: seated,
      minutes: 1,
      entry: 'Bengt Granlund has his watch back. Every night at twenty to midnight he has found a pear in his hand and not known how it got there.',
      direction: (s) =>
        (s.facts.bengt ? 'It is in the pocket of the clean shirt, on its chain. He must have moved it over.' : 'He brings it out from under the apron on its chain.') +
        ' In his palm it looks like a button.',
      line: (s) =>
        '“It’s going.” He holds it well away from the ' +
        (s.facts.bengt ? 'plate' : 'pears') +
        ', in case. “There’s ' +
        (s.facts.bengt ? 'a pear' : 'one') +
        ' every night I don’t remember picking. I look down, and it’s in my hand. Twenty to, that’d be.” He thinks. “I thought it was the bees.” He turns it over. “Has Märta had hers?”',
      thought: (s) => (martaGave(s) ? null : ['Instinct', 'He will not go first. He never has.']),
      choices: [
        reply('“She gave me two minutes out of it.”', 'lent', (s) => martaGave(s) && !s.visited('lent')),
        hub,
      ],
    },
    lent: {
      after: seated,
      lend: true,
      direction: 'He puts the watch in your hand, and closes your hand round it, and then opens your hand and takes the watch back.',
      line: (s) =>
        s.facts.table
          ? '“Not the watch. The minute. You have it. What would I do with it?” He looks at the plate, and at who is standing behind it. “I’m all right for minutes,” says Bengt.'
          : '“Not the watch. The minute. You have it. What would I do with it?” He looks at ' +
            (s.facts.bengt ? 'his hands' : 'the tray') +
            '. “I’d only pick another pear.”',
      thought: ['Arithmetic', 'One minute back on the clock, from a man who has given something away every night for eleven years.'],
      choices: [hub],
    },
    after: {
      line: (s) =>
        s.carrying('pear')
          ? '“You’ve still got it.”'
          : s.facts.pear === 'roof'
            ? s.visited('cold')
              ? 'He has washed. He is holding his hands away from everything.'
              : s.met('frida', 'pear')
                ? '“Did she say anything?”'
                : '“Did it get there?”'
            : s.facts.pear === 'struck'
              ? s.minutes() >= lampsDown
                ? '“Half past came and went.”'
                : s.facts.best
                  ? 'He has kept the stalk. It is behind his ear, with the pencil.'
                  : '“It’s not half past yet,” says Bengt. “I keep looking.”'
              : s.facts.pear === 'relief' && !s.facts.saucer && !s.visited('ate')
                ? '“Did she have it?”'
                : '“Porter.”',
      choices: [
        reply('“She had it. She cut it in two and gave me half.”', 'had', (s) => s.met('signe', 'halves') && !s.visited('had')),
        reply('“She had it.”', 'had', (s) => !!s.facts.fed && !s.met('signe', 'halves') && !s.visited('had')),
        reply('“I ate it.”', 'ate', (s) => eaten(s) && !s.visited('ate')),
        reply('“Have one yourself.”', 'best', (s) => s.facts.pear === 'struck' && !s.visited('best')),
        { ...laid, when: (s) => s.facts.pear === 'struck' && laid.when(s) },
        reply('“Were you in the chapel that night?”', 'chapel', (s) => s.visited('which') && !s.visited('chapel')),
        ...upstairs,
        hub,
        away,
      ],
    },
    // The relief has had the relief's pear.
    had: {
      after: (s) => (s.facts.bengt ? seated(s) : 'after'),
      morale: 1,
      line: (s) =>
        (s.met('signe', 'halves') ? '“Half,” says Bengt. He seems to find this about right.' : '“Did she,” says Bengt.') +
        (s.facts.bengt ? ' He looks at his cap.' : ' He looks at the bruised one in his hand.') +
        ' “What’s she called? I’ve called her all sorts.”',
      choices: [reply('“Lindholm.”', 'spell', (s) => !s.facts.bengt), reply('“Lindholm.”', 'band', (s) => !!s.facts.bengt)],
    },
    // The saucers are across the way, and he has a pencil and a cap.
    band: {
      after: seated,
      minutes: 1,
      entry: 'Bengt Granlund has LINDHOLM written inside his cap, in pencil, so that there is a name to put on tomorrow’s saucer.',
      direction: 'He turns the cap over on his knee, and finds the pencil behind his ear, where he has washed round it.',
      line: '“How’s she spell it?” You tell him, and he puts it down inside the band, one letter at a time, and holds it off to look. “There,” he says. “It’ll go on the saucer. I’d only have forgot the H.”',
      thought: ['Memory', 'She spelled it through a letter flap, eleven years ago, one letter at a time, to a man who had a pen in his hand. It has taken until tonight for anybody to put it somewhere it will be kept warm.'],
      choices: [hub, washed, eating],
    },
    spell: {
      after: 'after',
      facts: { saucer: 'lindholm' },
      aside: true,
      minutes: 1,
      entry: 'There is a new strip of plaster on the saucer. FOR S. LINDHOLM, in pencil. Bengt Granlund asked how it was spelt.',
      direction: 'He puts the sack down on the crate, and there is a clean saucer behind the crate with a strip of new plaster on it already. The pencil is behind his ear.',
      line: (s) =>
        s.partner()
          ? '“How’s she spell it?” he asks you. “L,” says Signe Lindholm, from the lift. “I. N. D.” He puts it down one letter at a time, and does not look round until he has got to the end of it. FOR S. LINDHOLM. “It’ll go up at half past,” he tells the saucer. “Tomorrow.”'
          : '“How’s she spell it?” You tell him, and he puts it down one letter at a time, and holds it off to look. FOR S. LINDHOLM. “It’ll go up at half past,” he says. “Tomorrow. She can send the saucer back. She sounds the sort.”',
      others: (s) =>
        s.partner()
          ? [
              ['Signe Lindholm', '“You’ll have the saucer back.”'],
              ['Bengt Granlund', '“She sounds the sort,” he tells you.'],
            ]
          : undefined,
      thought: ['Memory', 'She spelled it through a letter flap, eleven years ago, one letter at a time, to a man who had a pen in his hand. It has taken until tonight for anybody to write it down.'],
      choices: [hub, away],
    },
    ate: {
      after: 'after',
      morale: -1,
      line: '“Ah,” says Bengt. He looks along the tray for some time. “Was it good?” You tell him it was very good. “Well,” he says. “That’s something.”',
      thought: ['Appetite', 'We are sorry. We were not sorry at the time. We would like that noted as well.'],
      choices: [reply('“Pick me another. I’ll carry this one.”', 'another'), hub],
    },
    another: {
      after: 'after',
      give: 'pear',
      minutes: 1,
      entry: 'Bengt Granlund picked out another pear. I am to carry it in two hands, and whistle.',
      direction: 'He goes along the tray, and comes back, and goes along it again. It is nearly as good. He wipes the saucer.',
      line: '“Two hands, porter.” He does not let go of it yet. “And whistle. All the way. So I can hear you’ve nothing in your mouth.”',
      choices: [{ text: 'Whistle', leave: true, to: 'after' }],
    },
  },
}

const cellar = reply('“Something else.”', 'cellar')
const drunk = (s) => atTheFire.filter((id) => s.met(id, 'cider')).length
const round = (s) => drunk(s) + (s.knows.signeCider ? 1 : 0)
const measures = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
const olaf = {
  id: 'olaf',
  role: 'Cellarman',
  title: 'A hollow stave',
  at: [346, 341, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      direction: 'He knocks on a barrel, listens with his head on one side, and moves to the next.',
      line: '“Porter. Mind the chalk marks.”',
      choices: [reply('“Evening.”', 'cellar')],
    },
    cellar: {
      line: (s) =>
        s.facts.barrel === 'poured'
          ? s.visited('empty')
            ? 'He is standing outside the booth with his glass, and his mallet through his belt. “I might sit down in a minute,” says Olaf Brandt.'
            : '“Hear that?” says Olaf Brandt. You listen. “No,” he says. “Nor me.” He has a glass in his hand, and his mallet through his belt.'
          : s.facts.table
          ? 'He has his head on one side, and it is not the barrels he is listening to. “Two mugs,” says Olaf. “And that chair. I’ve never heard that chair before.”'
          : s.facts.bengt
            ? '“Bengt’s had the tap on,” says Olaf. “The hot.” He thinks about it. “I’ve known him eleven years. I didn’t know he knew there was a hot.”'
            : '“Aye?”',
      choices: [
        reply('“You were at the fire on strike night.”', 'fire', (s) => !s.visited('fire')),
        reply('“What’s in that one?”', 'barrel', (s) => !s.visited('barrel') && !s.visited('won')),
        reply('“The committee met. The strike is declared won.”', 'won', (s) => s.knows.strikeWon && !s.visited('won')),
        reply('“I’ve closed the lanes. The strike is over.”', 'shut', (s) => s.facts.lanes === 'struck' && !s.knows.strikeWon && !s.visited('shut')),
        reply('“Lennart put a motion. I wouldn’t second it.”', 'held', (s) => s.knows.motionTabled && !s.knows.strikeWon && !s.visited('held')),
        reply('“Who else was at the fire?”', 'eight', (s) => s.facts.barrel === 'poured' && !s.visited('eight')),
        reply('“I’ll take it round to them.”', 'jug', (s) => s.visited('eight') && !s.visited('jug')),
        reply('Give him the jug.', 'weigh', (s) => s.carrying('jug') && round(s) < 8),
        reply('Give him the jug.', 'empty', (s) => s.carrying('jug') && round(s) === 8),
        reply('“And me? What did I put in?”', 'years', (s) => s.visited('empty') && !s.visited('years')),
        reply('“Who is the glass in the booth for?”', 'glass', (s) => s.knows.booth && !s.visited('glass')),
        reply('Play him the tape.', 'tape', (s) => s.has('recorder') && !s.visited('tape') && !s.met('oona', 'knocks')),
        reply('“Listen to your watch.”', 'watch', (s) => returned(s) && !s.visited('watch')),
        { text: 'Leave him to his barrels', leave: true, when: (s) => s.facts.barrel !== 'poured' },
        { text: 'Leave him to his glass', leave: true, when: (s) => s.facts.barrel === 'poured' },
      ],
    },
    // The label says one thing. He goes by the sound.
    tape: {
      after: 'cellar',
      minutes: 1,
      learns: { exposed: true },
      cue: (s) => (s.knows.glove ? 'tape-glove' : 'tape'),
      direction: 'You stand the recorder on the end of a barrel and press the key. Two short. One long. He listens to it with his head on one side, the way he would listen to one of his own.',
      line: (s) =>
        s.facts.knock === 'forged'
          ? '“What’s it say on the tin?” You show him. He reads the label, and raps the lid with one knuckle, out of habit. “There’s no house behind that,” says Olaf Brandt. “That’s a door with nothing round it.” He gives it back to you by the strap. “I’d not play that to her.”'
          : '“That’s a door with no house behind it,” says Olaf Brandt. You show him the label. He reads it twice. “That’s never you.” It is, you tell him. He has you play it again, for the workmanship. “That’s a good sound knock,” he says. “I’d not have thought it. You want to use that on something.”',
      thought: (s) =>
        s.facts.knock === 'forged'
          ? ['Duty', 'It took him as long as it takes to try a stave. There are other people in this building who were nearer to that door than he was.']
          : ['Attention', 'He knocks for a living. He does not say that to people.'],
      choices: [cellar],
    },
    fire: {
      minutes: 1,
      line: '“At midnight, aye. And at twenty to, when Arvid said he’d something to see to.” Knock. Listen. “He came back grey.”',
      choices: [reply('“What did he say?”', 'log'), cellar],
    },
    log: {
      learns: { hollow: true },
      entry: 'Olaf Brandt heard my father say “The log says not”, and has never believed it was what he meant.',
      line: '“They asked him, had the relief come. A man who believes a thing says ‘She never came.’ He said, ‘The log says not.’” He raps the barrel beside him. “I know a hollow stave when I hear one.”',
      thought: ['Attention', 'Twenty to. He left the fire at twenty to. Where does a man go for five minutes at twenty to?'],
      choices: [reply('“You never told Bengt.”', 'bengt'), cellar],
    },
    bengt: {
      line: '“It’d be calling Arvid Vale a liar on the strength of a tone of voice.”',
      choices: [cellar],
    },
    barrel: {
      line: '“Strike cider. Laid down that night. Not to be broached till the dispute ends.” He looks at you along the row. “Lennart Fors says it hasn’t.”',
      choices: [cellar],
    },
    // He will not start on it until he is told, and then he does not hurry. The
    // vault waits for him: what he does here he does in front of you.
    won: {
      after: (s) => (s.facts.barrel === 'poured' ? 'cellar' : 'won'),
      minutes: 1,
      facts: { barrel: 'broached' },
      aside: true,
      entry: 'Olaf Brandt has broached the strike barrel.',
      direction: (s) =>
        s.wearing('committee-button')
          ? 'He looks at your lapel for a long moment. Then he goes down the row to the last barrel, and does not knock on it.'
          : 'He looks at you for a long moment, deciding whether Lennart Fors would send word by a porter. Then he goes down the row to the last barrel, and does not knock on it.',
      line: 'You go with him. It seems to be that sort of occasion. “Eleven years,” says Olaf Brandt. There is a firkin in front of it, with three glasses upside down on top. They have been there since that night. He puts his lamp down next to them. He lays one hand flat on the wood, and does not listen to it. Then the mallet comes back, and the spigot goes in with one blow.',
      thought: ['Composure', 'Stand up straight. You do not know why. He has.'],
      choices: [reply('“Is it any good?”', 'poured')],
    },
    poured: {
      after: 'cellar',
      give: 'cider',
      facts: { barrel: 'poured' },
      aside: true,
      minutes: 1,
      entry: 'Three glasses of strike cider: one for me, one for Olaf Brandt, and one for the tasting booth, beside my father’s.',
      line: 'He does not know yet. He turns the first glass over, fills it, and holds it to the lamp for some time. “Aye,” says Olaf Brandt. Then he fills two more. “One’s yours. One’s for the tasting booth, beside the one I poured for your father.” He lifts the third. “And I’ve waited long enough for mine.”',
      thought: ['Appetite', 'It smells of the night it was made. Smoke from an oil drum, and pears.', 1],
      choices: [reply('“Who else was at the fire?”', 'eight'), cellar],
    },
    // Eight people made it, and it is not his to drink alone.
    eight: {
      after: 'cellar',
      line: '“Eight of us, at the end.” He goes along his knuckles. “Bengt. Lennart Fors. Frida on the toast and Märta on the soup. Ivar Nord. Karin, in her good coat. Sylvia, off the Glass Car. Me.” He looks along the row to the doors. “It took the lot of us to make that. I ought to take it round. I’d get there, that’s all, and not know what to say. I’d knock on something.”',
      thought: ['Duty', 'Seven people on seven floors, and something to be put into their hands. You have been in training for this for eleven years.'],
      choices: [reply('“I’ll take it round to them.”', 'jug'), cellar],
    },
    jug: {
      after: 'cellar',
      minutes: 1,
      give: 'jug',
      entry: 'Olaf Brandt has filled a stone jug at the strike barrel for me to take round. Eight people made that cider, and each of them put something in it.',
      direction: 'He finds a stone jug behind the firkin, rinses it, smells it, rinses it again, and fills it to the neck.',
      line: '“Don’t tell them what it is. They’ll know.” He looks about for the cork, with his thumb in the neck. “Ask them what they put in. They’ll each of them tell you it was theirs that made it.” The cork is in his waistcoat. “The barrel was mine,” says Olaf Brandt. “It was the barrel that made it.”',
      thought: ['Arithmetic', 'It holds eight. He has given you seven names.'],
      choices: [reply('“There’s one too many in here.”', 'over'), cellar],
    },
    over: {
      after: 'cellar',
      line: '“There’s not.” He gives the cork a quarter turn. “What do you think we laid it down <i>for</i>? You don’t make a barrel for losing. That was for when the relief came.” He holds the jug out to you by the ear. “She’s had a bit further to come than we allowed for.”',
      choices: [cellar],
    },
    // The best ear in the tower can tell how much is left in it.
    weigh: {
      after: 'cellar',
      direction: 'He does not look in it. He holds it up by the ear, raps it once with a knuckle, and listens.',
      line: (s) => {
        const left = 8 - round(s)
        if (left === 8) return '“Full,” says Olaf Brandt, and gives it back. “They’ll not come down here for it, porter. I’ve waited.”'
        if (left === 1 && !s.knows.signeCider) return '“One.” He goes on listening for longer than he needs to. “That’s not mine,” he says, and gives it back to you. “You know whose that is.”'
        return '“' + measures[left] + ' left,” says Olaf Brandt, and gives it back. “Who’s not had theirs?” You tell him. “They’ll say they’re busy,” he says. “They’re not busy.”'
      },
      choices: [cellar],
    },
    empty: {
      after: 'cellar',
      take: 'jug',
      morale: 1,
      minutes: 1,
      entry: 'The strike cider has been round. Everybody who was at the fire has had theirs, and so has Signe Lindholm. Olaf Brandt says that is the picket stood down.',
      direction: 'He does not look in it. He holds it up by the ear, raps it once with a knuckle, and listens. It rings.',
      line: (s) =>
        '“Empty.” He raps it again, for the pleasure of it. It is the only hollow thing he has ever been glad to hear. “And the relief? What did she say?” ' +
        (s.met('signe', 'here') ? 'You tell him. “‘Here I am,’” says Olaf Brandt. He hangs the jug up by its ear. ' : 'That she could smell it from the step, you tell him. “Aye,” says Olaf Brandt. “It carried.” He hangs the jug up by its ear. ') +
        '“That’s us stood down, then.”',
      thought: ['Duty', 'The relief takes the watch, and the old watch is stood down. That is the whole of the procedure. Nobody in this building had ever got as far as the second half.'],
      choices: [reply('“And me? What did I put in?”', 'years'), cellar],
    },
    years: {
      after: 'cellar',
      line: '“You?” He gives it fair thought. He holds his glass up to the candles. “We tried it, that night, out of the lid of a can. It’d have had the skin off a boot.” He tries it again now, and takes his time. “Eleven years,” says Olaf Brandt. “That’s what you put in.”',
      thought: ['Composure', 'It is not forgiveness. It is a cellarman’s opinion, and he has never given one of those to be kind.'],
      choices: [cellar],
    },
    glass: {
      after: 'cellar',
      line: '“Arvid.” He does not have to think. “He’d look in at the end of a shift and have the one, standing up. I’d say, sit down, Arvid, there’s a bench. ‘I’ll sit down when I’m finished.’” He looks along the row at it, with the candles going. “So I pour it. He’s never told me he’s finished.”',
      thought: ['Memory', 'He drank his tea at the sink, with his coat on. You thought it was because of the chairs.'],
      choices: [cellar],
    },
    shut: {
      after: 'cellar',
      direction: 'He raps the last barrel in the row, and listens, and shakes his head at it.',
      line: '“Over,” he says. “Aye. It was over eleven years ago, they read it out. I said when it ends.” He moves on to the next. “That one knows the difference.”',
      thought: ['Attention', 'He did not knock on that one to hear if it was hollow. He knocked so that you would.'],
      choices: [cellar],
    },
    watch: {
      after: 'cellar',
      minutes: 1,
      entry: 'Olaf Brandt has his watch back. He has lost one knock a night, at twenty to midnight, and has never heard the ferry.',
      direction: 'He frowns, takes it out of his waistcoat, and puts it to his ear before he looks at it.',
      line: '“That’s sound.” He listens to a good deal of it. “I lose a knock. Every night, about twenty to. I hit one, and I’m waiting on what it says, and then I’m stood at the next.” He lowers the watch. “What’s there to hear, at twenty to?”',
      choices: [reply('“The ferry.”', 'ferry'), cellar],
    },
    ferry: {
      after: 'cellar',
      direction: 'The best ear in the tower. Thirty years under a harbour.',
      line: '“Is there a ferry?” He winds the watch, carefully, and puts it back. “There’s some would lend you theirs. I’ll keep mine, if it’s the same to you. I’d like to stand still once and hear a boat.”',
      thought: ['Attention', 'One long. You have heard it every night, from twelve, through glass, and called it the end of your shift.'],
      choices: [cellar],
    },
    held: {
      after: 'cellar',
      line: '“Then it stays bunged.” He raps the last barrel in the row, and listens to it. “It’ll keep. It’s kept this long.”',
      choices: [cellar],
    },
  },
}

const lane = reply('“Something else.”', 'lane')
// He bowls until the order is over, however it is ended.
const bowling = (s) => !lanesClosed(s.facts)
const lent = reply(
  '“Märta Söderlund has lent me two minutes.”',
  'lent',
  (s) => s.met('marta', 'returned') && s.visited('watch') && !s.visited('lent'),
)
const tellers = (s) => (s.visited('second') ? '“Carried. Three for. Stål, to the letter.”' : '“Carried. Two for.”')
const lennart = {
  id: 'lennart',
  role: 'The committee',
  title: 'Lane four',
  at: [552, 560, 0],
  // On the kerb, once his last ball has come back.
  seat: { when: () => hushed.has('bowling'), x: 472, y: 572, height: 66 },
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry:
        'Lennart Fors has been bowling since a minute to midnight on strike night. While a guest is bowling the lanes cannot close, so the strike has not ended.',
      direction:
        'He sends the ball down lane four without hurry, and writes on a score card before the pins have finished falling.',
      line: '“Four thousand and seventeen nights. Somebody has to keep the count.”',
      choices: [reply('“Evening, Lennart.”', 'lane'), reply('“The count of what?”', 'terms')],
    },
    lane: {
      direction: (s) =>
        s.facts.lanes === 'won'
          ? 'He is sitting on the kerb at the end of the lane with his back to the pins. His ball is on the return, and nobody is reaching for it.'
          : s.facts.lanes === 'struck'
            ? 'He is sitting on the kerb at the end of the lane, looking at his shoes. They are the alley’s. He will have to hand them in.'
            : undefined,
      line: (s) =>
        s.flags.carried
          ? '“Member.”'
          : s.facts.lanes === 'struck'
            ? s.flags.tabled
              ? '“Porter. You shut the wrong one.”'
              : '“Porter. Am I on shift, or are you just looking?”'
          : s.flags.tabled
            ? '“Porter. Is it open yet?”'
            : s.has('committee-key')
              ? '“Bring it back when you’ve read it.”'
              : '“Porter.”',
      choices: [
        reply('Give him Signe Lindholm’s letter. “This came back. It is addressed to you.”', 'post', (s) => s.has('union-letter')),
        reply(
          '“The man at the corner, in her letter. That was my father.”',
          'arvid',
          (s) => s.knows.unionHeard && s.knows.corner && !s.visited('arvid'),
        ),
        reply(
          '“It’s open. Put the motion again.”',
          'carried',
          (s) => s.flags.tabled && !s.flags.carried && ['side-door', 'hour-early'].includes(s.facts.night),
        ),
        reply('“The count of what?”', 'terms', (s) => !s.visited('terms')),
        reply('“Were you in the chapel that night?”', 'chapel', (s) => !s.visited('chapel')),
        reply('“Sit down a minute. I’ll take this one.”', 'offer', (s) => bowling(s) && s.visited('terms') && !s.checked('frame')),
        reply('Open the Night Book at 2.', 'book', (s) => bowling(s) && !s.facts.lanes && s.knows.post && s.visited('terms')),
        reply('“The Bureau has returned the pledge.”', 'watch', (s) => s.facts.pledge === 'returned' && !s.visited('watch')),
        lent,
        reply('“Karin Stål never went back.”', 'second', (s) => s.facts.karin === 'out' && !s.visited('second')),
        reply('Hand him the settlement. “This is the part they didn’t post.”', 'sheets', (s) => s.has('settlement') && !s.visited('sheets')),
        reply(
          '“The buyer went under in two years. There isn’t anybody.”',
          'unowned',
          (s) => (s.visited('sheets') || s.facts.eleven === 'settlement') && s.knows.carbon && !s.visited('unowned'),
        ),
        ...measure,
        reply('“The chapel is chained.”', 'chained', (s) => s.visited('chapel') && !s.has('committee-key')),
        { text: 'Leave him to his frame', leave: true, when: bowling },
        { text: 'Leave him sitting', leave: true, when: (s) => !bowling(s) },
      ],
    },
    terms: {
      learns: { strikeOpen: true },
      minutes: 1,
      line: (s) =>
        '“The posted terms. Everybody back to work ‘when the building next closes for the night’.” ' +
        (bowling(s) ? 'He takes his ball off the return. ' : 'He looks across at his ball, on the return. ') +
        '“I read that twice. I bought a guest ticket at a minute to midnight and started bowling. While a guest is bowling the lanes can’t close. While the lanes are open the building hasn’t closed.”',
      thought: [
        'Arithmetic',
        'So on paper the strike has never ended and the union has one member. He is keeping its minutes on a score card.',
      ],
      choices: [reply('“That’s eleven years of bowling.”', 'years'), lane],
    },
    years: {
      line: (s) =>
        bowling(s)
          ? '“It’s one evening. It just isn’t over.” He looks at you for the first time. “You’d know about a night that won’t finish.”'
          : '“It was one evening. It took its time.” He looks at you for the first time. “You’d know about a night that won’t finish.”',
      choices: [lane],
    },
    chapel: {
      learns: { heOpen: true },
      minutes: 2,
      entry: 'Lennart Fors was in the chair when my father vouched for me. He wrote it on the board himself.',
      direction: (s) =>
        bowling(s) ? 'He does not put the ball down. He holds it against his chest like a hat.' : 'He sits up straight for it, as if there were minutes being taken.',
      line: (s) =>
        '“I was in the chair. Question from the floor: what if the lad on the side door won’t let her in. Arvid Vale stood up. ‘My boy’s on that door tonight. He’ll open.’ I chalked it up myself. Carried, thirty-four for.” ' +
        (bowling(s) ? 'The ball goes down the lane. ' : 'He looks at the pins, all ten of them, standing. ') +
        '“You were the only thing that night we didn’t vote on twice.”',
      thought: ['Memory', 'Nobody has ever told you this. You find you know exactly how he said it.'],
      choices: [reply('“And she never came.”', 'came', (s) => !told(s)), lane],
    },
    came: {
      line: (s) =>
        '“So your report said. I read it out at the front doors, because it was addressed to the committee.” ' +
        (bowling(s) ? 'Nine pins. ' : 'He rubs the arm he bowls with. ') +
        '“I’ve not chaired anything since that I enjoyed.”',
      choices: [lane],
    },
    chained: {
      line: '“I chained it, the night they dissolved us. A dissolved union can’t hold a meeting, and I wasn’t having anybody else hold one in there.” He touches a key on a bootlace round his neck. “What do you want it for?”',
      choices: [
        reply('“To read what was minuted about me.”', 'key'),
        reply('“Order of the house. All rooms open to the night porter.”', 'refused'),
        lane,
      ],
    },
    refused: {
      line: '“The house dissolved us. It doesn’t get the key as well.”',
      thought: ['Duty', 'He is within his rights. It is extremely annoying.'],
      choices: [reply('“Then for myself. To read what was minuted about me.”', 'key'), lane],
    },
    post: {
      take: 'union-letter',
      minutes: 1,
      direction: (s) =>
        bowling(s)
          ? 'He looks at the stamp. NO SUCH BODY. He sets the ball down on the return, which you have not seen him do.'
          : 'He looks at the stamp. NO SUCH BODY. He gets up off the kerb for it.',
      line: '“Addressed to the committee.” He wipes his hand on his trousers before he takes it. “Eleven years in the dead letters, because there was nobody to sign for it. There was. Nobody asked.” He opens it with his thumb, and reads it twice, the way he reads everything.',
      choices: [reply('Wait.', 'read')],
    },
    read: {
      learns: { unionHeard: true },
      minutes: 2,
      entry:
        'I carried Signe’s letter to the union, which is Lennart Fors. He read it out to the lanes and minuted it. The relief attended. The pledge was called on a false report, and the report was mine.',
      direction: 'He reads it aloud. There is nobody else in the alley, and he reads it to all of them.',
      line: '“‘To the committee. I came at twenty to midnight, as booked. I knocked, as agreed. The door was not opened. A man at the corner says he saw. I should like it minuted that I was there.’” He turns the score card over and writes on the back. “Minuted. The relief attended. So the cover never lapsed, so the strike was lawful, so the pledge was called on a false report.” He looks up. “Yours.”',
      choices: [reply('“Mine.”', 'mine'), reply('“I know what it says. I carried it here.”', 'mine')],
    },
    mine: {
      give: 'committee-button',
      direction: 'He unpins something from the inside of his bowling shirt. Enamel, chipped at the rim, the size of a coat button.',
      line: '“You knew what it would say about you, and you brought it. Carrying the union’s post is a member’s job.” He holds the button out. “Last one in the building. It’s not a reward. A committee wants two to be quorate, and I’ve a motion to put.”',
      choices: [reply('“What motion?”', 'motion')],
    },
    motion: {
      line: (s) =>
        s.facts.lanes === 'struck'
          ? '“That the strike be declared won, on the night, by attendance of the relief. And that the terms it closed on be struck out, having been signed for on a false report.” He nods at the pencil. “You’ve got the thing for it there.” He waits. “Seconded?”'
          : '“That the strike be declared won, on the night, by attendance of the relief. And that the lanes may close.” He looks down lane four for some time. “Seconded?”',
      thought: (s) =>
        s.facts.lanes === 'struck'
          ? ['Memory', 'You have ended this strike twice, once with a report and once with a pencil. He is asking you to end it properly.', 1]
          : ['Arithmetic', 'Four thousand and seventeen nights of bowling, to keep one sentence true. He is asking you to let him stop.', 1],
      choices: [reply('“Seconded.”', 'carried'), reply('“Not yet. Not while that door is shut.”', 'tabled')],
    },
    arvid: {
      after: 'lane',
      learns: { lennartKnows: true },
      minutes: 1,
      entry: 'I told Lennart Fors that the man at the corner was my father.',
      direction: (s) =>
        bowling(s) ? 'The ball comes back up the return, and he lets it sit there.' : 'He stops rubbing his arm.',
      line: '“Arvid.” He says it the way he says a score. “He was back at the fire by a quarter to. He stood beside me until midnight, and heard your report read out, and said, ‘The log says not.’” He turns the score card face down. “I chained that chapel on what he said in it. I have held it against you for eleven years. Half of that was his.”',
      thought: ['Composure', 'He has just handed you half of something. Do not thank him for it.', 2],
      choices: [lane],
    },
    carried: {
      after: 'lane',
      flags: { carried: true },
      facts: { lanes: 'won' },
      learns: { strikeWon: true },
      morale: 1,
      minutes: 1,
      entry: 'The committee met on lane four: Lennart Fors and me. The strike was declared won, eleven years late, and the lanes may close.',
      line: (s) =>
        s.visited('struck')
          ? tellers(s) + ' He writes it under the frame your pencil stopped him in, and adds up the card. It takes him a while. There are four thousand and seventeen nights on it. “You don’t leave a frame open,” he says. “That one I’ll leave.” He draws a neat box round it. “Tell Olaf Brandt. He has a barrel that’s been waiting on me.”'
          : tellers(s) + ' He writes it under the last frame and adds up the card. It takes him a while. There are four thousand and seventeen nights on it. “I’ll bowl this one out,” he says. “You don’t leave a frame open. Tell Olaf Brandt. He has a barrel that’s been waiting on me.”',
      thought: (s) => (s.visited('struck') ? undefined : ['Appetite', 'Watch this one. Watch what he does with his knees when it has gone.']),
      choices: [lane],
    },
    cider: {
      after: 'lane',
      minutes: 1,
      entry: 'Lennart Fors moved the strike cider, and I seconded it.',
      direction: 'There is a cup on the scoring desk with pencils in it. He tips them out, and looks for somewhere to put them. It is eleven years of pencils.',
      line: '“Moved,” says Lennart Fors, to the cup. He waits.',
      choices: [reply('“Seconded.”', 'toast'), putIn, lane],
    },
    toast: {
      after: 'lane',
      line: 'He drinks it sitting down. “Carried,” he says, when he has his breath back.',
      choices: [putIn, lane],
    },
    putin: {
      after: 'lane',
      line: '“The motion.” He turns the card over, as if it might be on there. “‘That a barrel be laid down, and not broached till the dispute ends.’ Moved, Vale. Seconded, Fors. Carried, with laughter.” He looks into the cup. “I minuted the laughter. We thought it’d be about Tuesday.”',
      thought: ['Memory', 'Moved, Vale. He had handed his badge in that morning, and by evening he was making people laugh round a fire. You had not known that he could.'],
      choices: [lane],
    },
    second: {
      after: 'lane',
      minutes: 1,
      entry: 'I told Lennart Fors that Karin Stål never went back. He had not said good evening to her for eleven years.',
      direction: (s) => (bowling(s) ? 'The ball stops at the top of the swing, and stays there.' : 'He stops rubbing his arm.'),
      line: (s) =>
        '“She did. The very next night. Ten to nine.” You read him his own sentence, with her in it. It takes him exactly as long as it took her. “She’s been out,” says Lennart Fors. “All that time. And I’ve gone past that counter with my face shut.” ' +
        (s.flags.carried ? 'He finds the card and turns it over. “I’ll have to amend the minutes.”' : 'He writes something small on the back of the card. “That’s two.”'),
      thought: ['Memory', 'Eleven years without a good evening. It is something the building does to people. You know how it is done.', 1],
      choices: [lane],
    },
    // The committee was shown one page of what it lost by.
    sheets: {
      after: 'lane',
      learns: { doorkeeper: true },
      minutes: 2,
      entry:
        'I showed Lennart Fors the rest of the settlement. The last of the eleven posts is the doorkeeper, at the side door. There has not been one since the morning after the Gala.',
      direction: (s) => (bowling(s) ? 'He lets the ball come back up the return, and go on sitting there.' : 'He wipes his hands on his knees first.'),
      line: (s) =>
        (s.facts.eleven === 'settlement'
          ? '“I’ve heard it,” says Lennart Fors. “I’ll see it as well.”'
          : '“One page,” says Lennart Fors. “On every landing, with a pin in each corner.”') +
        ' He reads it twice, the way he reads everything, and the second time he reads the bottom line out. “‘Doorkeeper, side door. The door to remain shut.’ He was at the fire with us. He went on the trams after. He said he’d heard they had a lad in.” He does not look at you.',
      thoughts: [['Memory', 'You had that post for one night, and in the morning they did away with it.']],
      thought: (s) =>
        s.met('oona', 'eleventh')
          ? undefined
          : ['Duty', 'Then there has been no doorkeeper for eleven years. You have been keeping that door shut in your own time.'],
      choices: [reply('“It ought to go up on the landings.”', 'posted'), lane],
    },
    posted: {
      after: 'lane',
      morale: 1,
      entry: 'Lennart Fors is going to put the rest of the settlement up on every landing in the morning. He has minuted that nobody ever agreed to it.',
      line: '“It ought to have gone up then.” He squares the sheets against the scoring desk, and turns the card over, and writes. “You don’t settle with people on one page out of three. Terms not shown to the committee. Not agreed.” He hands it back to you. “Leave that with Falk on your way past,” says Lennart Fors. “I’ve still got the drawing pins.”',
      choices: [lane],
    },
    unowned: {
      after: 'lane',
      minutes: 1,
      entry: 'I told Lennart Fors that the company that bought the tower went under in two years. Nobody has owned it since.',
      line: (s) =>
        s.facts.lanes === 'won'
          ? '“Nobody,” says Lennart Fors. He finds the last frame on the card' + (s.visited('struck') ? ', with the box round it' : '') + '. “Then who did we beat?”'
          : '“Nobody,” says Lennart Fors. He looks up at the ceiling, and all the floors on top of it. “Then who have I been on strike against?”',
      thought: ['Arithmetic', 'Two years of a company, and nine of nobody at all. He never missed a night of either.'],
      choices: [lane],
    },
    tabled: {
      after: 'lane',
      flags: { tabled: true },
      learns: { motionTabled: true },
      entry: 'Lennart Fors moved that the strike be declared won. I would not second it while the side door is shut. He tabled it.',
      line: (s) =>
        '“Tabled.” He does not seem to mind. ' + (bowling(s) ? 'He picks the ball up again. ' : 'He puts the card away. ') + '“You’re right. It’s your door. Come back when you’ve been through it and I’ll put it again.”',
      choices: [lane],
    },
    // Order 2. The house can end it with a pencil, and the terms he read twice
    // say what that does. Or it can be the one order both sides want kept.
    book: {
      direction: '2. Lanes to remain open until the last guest has bowled. He reads it upside down without stopping, the way you would read a clock.',
      line: '“He wrote that so the owners could have a frame after dinner. They never came down.” The ball goes. “It’s all that’s kept me legal. I’ve never agreed with an order so much in my life.”',
      thought: [
        'Arithmetic',
        'Close the lanes, and the building has closed for the night. When the building next closes for the night, everybody goes back to work. He has told you what the terms say. One red line, and the strike is over, and it is you that ended it.',
      ],
      choices: [
        reply('Strike it. Close the lanes.', 'struck'),
        reply('Let it stand, and initial it.', 'kept'),
        reply('Close the book.', 'lane'),
      ],
    },
    struck: {
      after: 'lane',
      facts: { lanes: 'struck' },
      lean: 'pencil',
      morale: -1,
      minutes: 1,
      entry: 'Order 2, struck. The lanes are closed, so the building has closed for the night, so on the posted terms the strike is over. I ended it with a pencil.',
      direction: 'One red line, ruled against the edge of his score card. Behind the pins something that has been humming for eleven years runs down.',
      line: (s) =>
        '“Closed for the night.” He waits for the ball to come back up, and does not pick it up. “Then it’s the terms. Everybody back to work.” ' +
        (s.visited('watch')
          ? 'He takes out his watch and looks at it. “Funny time to start a shift.”'
          : 'His hand goes to his trouser pocket and comes out again. “I’d tell you what time I clocked on, only I pledged my watch.”'),
      thought: ['Memory', 'That is twice you have ended it from behind a desk.'],
      choices: [reply('“You can stop now, Lennart.”', 'stopped'), lane],
    },
    stopped: {
      after: 'lane',
      line: '“I know I can stop. I could have stopped any night.” He puts a hand on each knee, and looks at the hands. “It was never the bowling.”',
      choices: [lane],
    },
    kept: {
      after: 'lane',
      facts: { lanes: 'kept' },
      lean: 'blotter',
      entry: 'Order 2 stands, over my initials. While the lanes are open the building has not closed, and while it has not closed the strike goes on.',
      direction: 'You put your initials beside it. He holds out the score card, and has you initial that as well.',
      line: '“Management and the union, agreed on a thing.” He blows on the ink. “I’ll minute it. Nobody’ll believe me.”',
      thought: ['Duty', 'A standing order, standing. You have never kept one for somebody’s sake before. It feels exactly the same, and it is not.'],
      choices: [lane],
    },
    // Somebody else's turn. A gutter ball is also relief of a kind.
    offer: {
      line: '“You?” He looks at the ball, and at you, and at your shoes. “It’d have to be a guest. The book says guest.” He thinks about it for the length of a frame. “A man who takes his badge off is a guest. Go on. Both hands.” He holds it out, and does not quite let go.',
      choices: [
        {
          text: 'Take the ball. Bowl his frame.',
          to: 'strike',
          check: {
            id: 'frame',
            stat: 'health',
            difficulty: 11,
            miss: 'gutter',
            voice: 'Composure',
            mods: [
              [+1, 'You have taken the badge off', (s) => !s.wearing('badge')],
              [+1, 'You know what the ball is for', (s) => s.visited('years')],
              [-2, 'Both your hands are full', (s) => !s.free()],
            ],
          },
        },
        notYet(reply('“Another night.”', 'lane')),
      ],
    },
    strike: {
      after: 'lane',
      result: 'frame',
      morale: 1,
      minutes: 1,
      entry: 'I bowled a frame for Lennart Fors. Ten pins. He sat down for it, and he has not sat down since strike night.',
      direction: 'It goes down the middle of lane four as if it had been told to. All ten.',
      line: '“Strike,” says Lennart Fors, very carefully. When you look round he is sitting on the kerb with his hands on his knees. He gets up at once. “I never sat down for that. Don’t you write that I sat down.”',
      thought: ['Composure', 'Somebody took his turn, and the roof stayed on. You both saw it.'],
      choices: [reply('“You sat down.”', 'sat'), lane],
    },
    gutter: {
      after: 'lane',
      result: 'frame',
      morale: 1,
      minutes: 1,
      entry: 'I bowled a frame for Lennart Fors, into the gutter. He sat down for it. He has not sat down since strike night.',
      direction: 'It goes into the gutter a third of the way down, with a noise like a drawer shutting, and rolls the rest of the way at its leisure.',
      line: '“Nought.” He writes it down. When you look round he is sitting on the kerb with the card on his knee. He gets up at once. “It counts. A guest bowled. It doesn’t say a guest has to be any good.”',
      thought: ['Composure', 'You were no use at all, and he sat down for the whole of it. That is what relief is. It was never a matter of being any good.'],
      choices: [reply('“You sat down.”', 'sat'), lane],
    },
    sat: {
      after: 'lane',
      line: '“Eleven seconds.” He takes the ball back. “I counted. It was very nice.” He sends it down the lane harder than he needs to.',
      choices: [lane],
    },
    // The pledge is back (6.9). Märta gave first, and the rest go by her.
    watch: {
      after: 'lane',
      entry: 'Lennart Fors has his watch back. There has been a frame missing from his score card every night at twenty to midnight, and he has found it.',
      direction: 'He feels in his trouser pocket for something that has not been in it since strike night. It is there. It is going.',
      line: '“Thirty-four for,” he tells it. Then he turns the score card to the light. “Every night there’s a frame I can’t account for. Twenty to midnight. I put it down to my age.” He pencils a small figure into a gap. “There you are. There you are, you little beggar.”',
      choices: [lent, lane],
    },
    lent: {
      after: 'lane',
      lend: true,
      line: '“Two, did she? Then it’s moved and seconded.” He turns the hand back with his thumb. “There’s one from the chair. Spend it on that door.”',
      thought: ['Arithmetic', 'One minute back on the clock. He has been hoarding them for eleven years and calling it bowling.'],
      choices: [lane],
    },
    key: {
      give: 'committee-key',
      minutes: 1,
      entry: 'Lennart Fors lent me the committee key. The minutes are on the blackboard in the chapel, off the library passage.',
      direction: 'He lifts the bootlace over his head. It takes him a moment. It has not been off in eleven years.',
      line: '“Minutes are open to any member. You were never a member.” He holds it out all the same. “Guest of the committee. Read all of it, mind. Not just the line with your name in.”',
      choices: [lane],
    },
  },
}

// The post room, floor 3. Three people and one parcel: this is where he
// learns that the post it is addressed to is his.
// Each of them is met again at the hub, not at the last thing that was said.
const resumed = (person, hub = 'hub') => {
  for (const [key, node] of Object.entries(person.nodes)) if (key !== hub) node.after ??= hub
  return person
}
// Order 3 is over when the parcel has been signed for, and not before. He can
// hear that the post is his from somebody else, and she has still got it.
const unwrapped = (s) => s.has('settlement') || s.met('karin', 'opened')
const drawers = reply('“Something else.”', 'hub')
const nora = {
  id: 'nora',
  role: 'Archivist',
  title: 'A card with no drawer',
  at: [327, 381, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Nora Åberg files what arrives. She has one card she cannot file.',
      direction: 'She files from a box held against her chest, by touch, without looking at the drawers. She stops with one card left over.',
      line: '“I am an archivist. I file what arrives.” She holds an index card out by its edges. “Do you know where this goes?”',
      choices: [
        reply('Read the card.', 'card'),
        reply('“What arrives, mostly?”', 'carbons'),
        { text: 'Leave her to the drawers', leave: true },
      ],
    },
    hub: {
      line: (s) => (s.has('nora-card') || s.knows.post ? '“Yes, Mr Vale?”' : '“Yes?” The card is still in her hand.'),
      choices: [
        reply('Read the card.', 'card', (s) => !s.visited('card')),
        reply('“In my pocket.”', 'pocket', (s) => s.visited('card') && !s.visited('pocket')),
        reply('“What arrives, mostly?”', 'carbons', (s) => !s.visited('carbons')),
        reply('“And on the night of the strike?”', 'filed', (s) => s.visited('carbons') && !s.visited('filed')),
        reply('“It goes to me. The post is mine.”', 'drawer', (s) => s.knows.post && !s.visited('drawer')),
        reply('Show her the schedule. “Archivist. Three lines under mine.”', 'three', (s) => unwrapped(s) && !s.facts.archivist),
        reply('“Did Benjamin Vik come through?”', 'goodnight', (s) => s.facts.boy === 'home' && !s.visited('goodnight')),
        { text: 'Leave her to the drawers', leave: true },
      ],
    },
    card: {
      direction: 'Typed, under a red rule. <i>NIGHT MANAGER: post abolished. See NIGHT PORTER.</i>',
      line: '“It came up the tube the morning after the Gala. There is a drawer for every post in the building.” She does not look at the drawers. She knows where they are. “There is no drawer for a post that is not one.”',
      thought: ['Duty', 'See Night Porter. It has been asking to see you for eleven years, from a desk three floors under your feet.'],
      choices: [
        reply('“In my pocket.”', 'pocket'),
        reply('“What is a post that is not one?”', 'abolished'),
        drawers,
      ],
    },
    abolished: {
      line: '“Abolished. I looked it up. Done away with, which is not the same as vacant. A vacant post has a drawer.” She considers the card. “And yet the orders come down every night, and somebody answers the bell. So either the work is done by nobody, or it has gone where the card says.”',
      thought: ['Arithmetic', 'Where the card says is you.', 1],
      choices: [reply('“In my pocket.”', 'pocket', (s) => !s.visited('pocket')), drawers],
    },
    pocket: {
      give: 'nora-card',
      learns: { card: true },
      entry: 'Nora Åberg’s card: NIGHT MANAGER, post abolished. See NIGHT PORTER. She let me take it. It is the first thing she has ever not filed.',
      direction: 'She gives this the time it takes to consider it properly.',
      line: '“That is not a drawer.” She sets the card in your palm, face up, square to your thumb. “But it is where it says to see. Sign for it.” She has a book for that as well.',
      thought: ['Composure', 'You sign. Where the book wants a name your hand writes NIGHT PORTER, as it always has.'],
      choices: [drawers],
    },
    carbons: {
      line: '“The standing orders. A carbon comes down the tube from twelve at midnight and I file it under the date.” She touches a drawer without turning round. “Four thousand and seventeen sheets. They are identical. I know they are identical. I am not asked to compare them.”',
      thought: ['Observation', 'Fifteen lines, four thousand times. Nobody has changed a word of them since the Gala, and she is the only person who could prove it.', 1],
      choices: [reply('“And on the night of the strike?”', 'filed'), drawers],
    },
    filed: {
      line: '“Your report arrived at two minutes to midnight. ‘Relief failed to appear.’ I filed it. I did not read it for sense.” She straightens a card that was straight. “I am sorry if that was wrong. It arrived.”',
      thought: ['Memory', 'She has apologised to you for your own handwriting.'],
      choices: [drawers],
    },
    goodnight: {
      line: '“He said good night.” She looks along the drawers, from one end to the other. “I did not know where to file it.” She has put it, as far as you can tell, in her cardigan.',
      choices: [drawers],
    },
    drawer: {
      direction: 'She writes a label in block capitals and slides it into a brass holder that has been empty since the building opened.',
      line: '“Then it is correspondence, and correspondence has a drawer.” NIGHT PORTER. She stands back from it. “Your card may go in whenever you have finished with it. I should like to see it filed.”',
      choices: [drawers],
    },
    three: {
      direction: 'She reads the schedule the way she reads everything, to the end.',
      line: '“‘Archivist.’ Yes.” She squares the page to the edge of the desk. “Then I have filed four thousand and seventeen carbons for nobody. They are in order.”',
      thought: ['Instinct', 'It is your schedule now. There is a red pencil on a string in the lift. This is the first thing it is for.'],
      choices: [
        reply('Write her back on. “Archivist: retained. By order, Night Porter.”', 'retained'),
        reply('“You can stop, Miss Åberg. You could have stopped eleven years ago.”', 'released'),
        reply('“I wanted you to hear it from somebody.”', 'heard'),
      ],
    },
    heard: {
      line: '“I have heard it.” She hands the schedule back by its edges. “It does not say what happens next. That is usually on a second sheet.”',
      choices: [drawers],
    },
    retained: {
      facts: { archivist: 'retained' },
      lean: 'key',
      morale: 1,
      entry: 'I wrote Nora Åberg back onto the schedule. It is the first order I have given that was mine to give.',
      line: '“I shall want that on a card.” She waits while you write it on one, reads it, files it under A, and shuts the drawer with one finger. “Thank you. I was not sure whom to ask.”',
      thought: ['Duty', 'Not struck. Kept, in your own hand. It turns out you are allowed to want a thing to go on.', 1],
      choices: [drawers],
    },
    released: {
      facts: { archivist: 'released' },
      entry: 'I told Nora Åberg her post ended eleven years ago. She is finishing the drawer.',
      line: '“I know I could.” She takes the next card out of the box. “I should like to finish the drawer. After that I shall see.”',
      thought: ['Composure', 'She has been given notice by a man who took eleven years to open his own post. She takes it better than you did.', 1],
      choices: [drawers],
    },
  },
}

// What he carries now. The word Elias has waited eleven years to hear can be
// given away, or there is a wall of other people's letters.
const idle = (s) => s.visited('delivered') && !s.facts.boy
const onward = [reply('“You’re relieved, Benjamin.”', 'relieved', idle), reply('“There’s other post.”', 'post', idle)]
const cage = reply('“Something else.”', 'hub')
const benjamin = {
  id: 'benjamin',
  role: 'Post boy',
  title: 'It rattles',
  at: [364, 426, 0],
  away: (facts) => facts.boy === 'home',
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Benjamin Vik has carried the Night Manager’s parcel to the counter every night for six years, and carried it back.',
      direction: (s) =>
        unwrapped(s)
          ? 'He is carrying the brown paper and the string, folded square, in both hands and level, as if there were still something in it.'
          : 'He has a parcel in both hands, tied with string, and carries it level, like soup.',
      line: (s) =>
        unwrapped(s)
          ? '“Mr Vale. She didn’t stamp it.” He says it again to hear it. “I’ve never seen her not stamp it.”'
          : '“Evening, Mr Vale. It’s only the Night Manager’s. I’m taking it over to Mrs Stål.” He does not move. “In a minute.”',
      choices: [
        reply('“What’s in it?”', 'rattle', (s) => !unwrapped(s)),
        reply('“Who is the Night Manager?”', 'who', (s) => !s.knows.post),
        reply('“What does she do with it?”', 'stamp', (s) => !unwrapped(s)),
        reply('Show him what was in it.', 'key', unwrapped),
        { text: 'Leave him to it', leave: true },
      ],
    },
    hub: {
      line: (s) =>
        s.facts.boy === 'round'
          ? '“Mr Vale.” He has an envelope in each hand. “Do we do the beach? There’s one here for the beach.”'
          : s.visited('delivered')
            ? 'He is still holding the paper. He holds it as if you might want it back.'
            : '“Yes, Mr Vale?”',
      choices: [
        reply('“What’s in it?”', 'rattle', (s) => !unwrapped(s) && !s.visited('rattle')),
        reply('“Who is the Night Manager?”', 'who', (s) => !s.knows.post && !s.visited('who')),
        reply('“What does she do with it?”', 'stamp', (s) => !unwrapped(s) && !s.visited('stamp')),
        reply('“What does the label say?”', 'label', (s) => !unwrapped(s) && s.visited('stamp') && !s.visited('label')),
        reply('Show him what was in it.', 'key', (s) => unwrapped(s) && !s.visited('key')),
        ...onward,
        reply('“We do the beach.”', 'beach', (s) => s.facts.boy === 'round' && !s.visited('beach')),
        reply('“Is there anything for 4B?”', 'forme', (s) => s.facts.boy === 'round' && !s.visited('forme')),
        { text: 'Leave him to it', leave: true },
      ],
    },
    rattle: {
      direction: 'He tilts it a quarter of an inch. Something small slides, and stops.',
      line: '“It rattles. I’m not supposed to know that.” He levels it again. “Paper, mostly. And one thing that isn’t paper. I’ve had six years to think what.”',
      thought: ['Appetite', 'You want to shake it. You are forty years old and you want to shake it.', 1],
      choices: [cage],
    },
    who: {
      line: '“I’ve never seen him. I asked Mr Falk at the desk, and he said to ask the porter.” He looks at you hopefully. “You’re the porter.”',
      thought: ['Duty', 'You report to him every night at 23:39. You have never seen him either. You have never thought of that as the same thing.'],
      choices: [reply('“I report to him. I’ve never met him.”', 'same'), cage],
    },
    same: {
      line: '“Oh.” He thinks about it honestly. “Then who do you report to?”',
      thought: ['Arithmetic', 'A boy with a parcel has asked it in six words.', 1],
      choices: [cage],
    },
    stamp: {
      line: '“Two nights in three she stamps it. ‘No such post.’ Then I take it back to the cage and book it in again.” He drops his voice, though she is thirty feet off and has not looked up. “The third night she doesn’t stamp it. She only points at the label. I don’t know which is worse.”',
      choices: [reply('“What does the label say?”', 'label'), cage],
    },
    label: {
      learns: { parcel: true },
      entry: 'The parcel Benjamin Vik carries is addressed to THE NIGHT MANAGER. RETURN BY HAND. Karin Stål will not take his.',
      direction: 'He turns the parcel so that you can read it, and keeps hold of it.',
      line: '“‘The Night Manager. Return by hand.’” He turns it back. “Whose hand, though. She won’t take mine.”',
      thought: ['Observation', 'The string has been retied so often it has worn two grooves in the paper. The seal under it has never been broken.', 1],
      choices: [cage],
    },
    key: {
      direction: 'He leans in over the folded paper to look at the key on its tag, and does not touch it.',
      line: '“A key.” He lets his breath go. “I knew it was a key. I said a key or a medal.” He looks at the folded paper in his hands, and at the cage, and at you. “What do I carry now?”',
      choices: [reply('“Nothing. It’s been delivered.”', 'delivered')],
    },
    delivered: {
      morale: 1,
      line: '“Delivered.” He tries the word on. “I’ve never delivered anything. I’ve only ever brought it back.” He is smiling at the floor.',
      thought: ['Instinct', 'Six years of one parcel, and he never once dropped it. Somebody should give that boy a round. Or the night off.', 1],
      choices: [...onward, cage],
    },
    relieved: {
      line: '“Relieved,” says Benjamin Vik. “What, off?” He looks round the hall for somebody it might be all right with, and comes back to you. “What do you do? When you’re off?”',
      thoughts: [
        ['Memory', 'It was out before you had looked at it. You have waited eleven years for somebody to say that, and it takes no time at all.'],
        ['Duty', 'He is asking the wrong man. You have only ever seen the word from this side.'],
      ],
      choices: [
        reply('“I don’t know. I think you go home.”', 'home'),
        reply('“Hold on. There’s other post.”', 'post', (s) => !s.visited('post')),
        cage,
      ],
    },
    home: {
      facts: { boy: 'home' },
      lean: 'key',
      morale: 1,
      minutes: 1,
      entry: 'I relieved Benjamin Vik. He had nothing left to carry. He went out through the dispatch room, so as to say good night to Nora Åberg on the way.',
      direction: 'He takes his cap off, which seems to be the first part of it, and then puts it on again for the walk.',
      line: '“I’ve a room on four. It’s got a window. I’ve only ever seen it get light.” He tucks the string in at the corner of the brown paper, and keeps it. “I’ll go round by Miss Åberg and say good night. I don’t think anybody does.” He gets as far as the white line on the floor and comes back, for his manners. “Good night, Mr Vale.”',
      thought: ['Memory', 'You have said good night to that boy two thousand times, and he was always there in the morning. This is the first one that meant anything.'],
      choices: [{ text: '“Good night, Benjamin.”', leave: true }],
    },
    post: {
      direction: 'You both look at the wall behind the rail. It is pigeonholes to the ceiling, and there is something in nearly all of them.',
      line: '“That’s not post, that’s the wall,” says Benjamin Vik. Then he looks at it again. “Is that post?”',
      thought: ['Arithmetic', 'Eleven years of it. The order was for one parcel. Nobody ever wrote down that it was for one parcel only.', 1],
      choices: [
        reply('“It’s a round. By hand, to the door. Somebody lives behind some of those.”', 'round'),
        reply('“It’ll keep. You’re relieved.”', 'relieved', (s) => !s.visited('relieved')),
        cage,
      ],
    },
    round: {
      facts: { boy: 'round' },
      lean: 'blotter',
      morale: 1,
      minutes: 1,
      entry: 'I gave Benjamin Vik a round. There are eleven years of letters in the wall of the Sorting Hall, and he is going to take them up by hand.',
      direction: 'He goes along the rail with one finger out, takes an envelope down, and holds it in both hands, level.',
      line: '“With doors,” he says. “With people in.” He tilts it a quarter of an inch, and listens. “It doesn’t rattle.” It is the best thing he has ever heard.',
      thought: ['Instinct', 'Give a man something to carry and he will stand up straight. That is how they kept you.'],
      choices: [cage],
    },
    beach: {
      line: '“‘Third deckchair from the end.’” He puts it on top of the others. “It doesn’t say which end.” He is delighted.',
      choices: [cage],
    },
    forme: {
      direction: 'He goes straight to it. He has known where it was for some time.',
      line: '“One. It’s from the library.” He holds it out by the corner, so as not to seem to have read it. “It says you’ve a book out.”',
      thought: ['Memory', 'You have. You are on page forty.'],
      choices: [cage],
    },
  },
}

const counter = reply('“Something else.”', 'hub')
const claim = {
  text: 'Put your hand flat on the parcel. “It’s mine.”',
  to: 'released',
  when: (s) => !unwrapped(s) && s.visited('rule'),
  check: {
    id: 'claim',
    stat: 'morale',
    difficulty: 13,
    miss: 'stamped',
    voice: 'Composure',
    white: true,
    mods: [
      [+3, 'Nora Åberg’s card: see Night Porter', (s) => s.has('nora-card')],
      [+2, 'Malte Engman read you the line that makes it yours', (s) => s.knows.carbon],
      [+2, 'The night keys are on your belt', (s) => s.facts.nightKeys !== 'signe'],
      [+1, 'A porter’s badge on your lapel', (s) => s.wearing('badge') || s.wearing('bent-badge')],
      [+1, 'A committee button on your lapel, and she was on the picket', (s) => s.wearing('committee-button')],
      [-2, 'Nothing on your lapel. She does not release to a man with no post', (s) => !['badge', 'bent-badge', 'committee-button'].some((id) => s.wearing(id))],
      [+1, 'You have walked round the chair on twelve', (s) => s.knows.chair],
      [+1, 'The relief is holding the lift for you, by the book', (s) => riding(s.facts) && whereabouts(s.facts) === 'postal'],
      [+2, 'You can say the rule back to her', (s) => s.worn('all-correct')],
    ],
  },
}
const letterOf = reply(
  '“‘When the building next closes for the night.’ How did you read that?”',
  'letter',
  (s) => unwrapped(s) && s.visited('towork') && s.knows.strikeOpen && !s.facts.karin && !s.visited('letter'),
)
const overStroke = reply(
  '“Märta Söderlund lent me two minutes out of hers.”',
  'lent',
  (s) => s.visited('watch') && martaGave(s) && !s.visited('lent'),
)
const karin = {
  id: 'karin',
  role: 'Counter clerk, working to rule',
  title: 'Return by hand',
  at: [454, 322, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Karin Stål works to rule at the sorting counter. She has stamped one parcel NO SUCH POST for eleven years.',
      direction: 'She has a rubber stamp in one hand, and does not put it down for you.',
      line: (s) =>
        s.knows.post
          ? '“Mr Vale.”'
          : s.carrying('saucer')
            ? '“That’s a saucer, porter. I don’t frank crockery.”'
            : s.carrying().length
              ? '“If that’s to post, it wants paper and string. If it isn’t, you’re a draught.”'
              : '“Staff side, porter. You’ll have come up in the parcel lift, then. Like a parcel.”',
      choices: [
        reply('“The Night Manager’s parcel.”', 'rule', (s) => !unwrapped(s)),
        reply('“You went back, after the strike.”', 'towork'),
        reply('“What do you stamp now?”', 'order', (s) => unwrapped(s) && !s.visited('order')),
        { text: 'Leave her to the counter', leave: true },
      ],
    },
    hub: {
      line: (s) => (s.facts.karin === 'out' ? '“I’m not serving.” She says it almost pleasantly.' : '“Well?”'),
      choices: [
        reply('“The Night Manager’s parcel.”', 'rule', (s) => !unwrapped(s) && !s.visited('rule')),
        reply('“And the third night?”', 'third', (s) => !unwrapped(s) && s.visited('rule') && !s.visited('third')),
        claim,
        reply('“You went back, after the strike.”', 'towork', (s) => !s.visited('towork') && s.facts.karin !== 'out'),
        reply('“And me?”', 'you', (s) => s.visited('towork') && !s.visited('you')),
        reply('“Did you know it was me?”', 'knew', (s) => unwrapped(s) && !s.visited('knew')),
        reply('“What do you stamp now?”', 'order', (s) => unwrapped(s) && !s.visited('order') && s.facts.karin !== 'out'),
        letterOf,
        reply('“I’ve sent Benjamin home.”', 'sent', (s) => s.facts.boy === 'home' && !s.visited('sent')),
        reply('“I’ve given Benjamin a round.”', 'given', (s) => s.facts.boy === 'round' && !s.visited('given')),
        reply('“The strikers’ pledge. It’s been returned.”', 'watch', (s) => returned(s) && !s.visited('watch')),
        overStroke,
        ...measure,
        { text: 'Leave her to the counter', leave: true, when: (s) => s.facts.karin !== 'out' },
        { text: 'Leave her to it', leave: true, when: (s) => s.facts.karin === 'out' },
      ],
    },
    watch: {
      minutes: 1,
      entry: 'Karin Stål has her watch back. There is a blank line in her day book every night, at twenty to midnight, in the exact width of one entry.',
      direction: 'She opens the drawer, moves the ink pad, and finds a watch she did not put there. She reads the tag on it through to the end.',
      line: '“Pledged. Called. Returned.” She lays it on the counter, square to the edge. “There’s a line I leave blank. Every night, twenty to midnight. My hand above it and my hand below it. I thought it was the rule.”',
      thought: ['Observation', 'She has left room for it four thousand and seventeen times. She is the only one of them who kept a place.'],
      choices: [overStroke, counter],
    },
    lent: {
      lend: true,
      line: (s) =>
        (s.facts.karin === 'out'
          ? '“I shouldn’t. I’m out.” She looks at the watch for some time. “Then again, there’s nothing written about what you do when you’re out.” '
          : '“That’s not in the rule.” She looks at the watch for some time. “Eleven years I’ve done what’s written, and not a stroke over.” ') +
        'She moves something you cannot see across the counter to you, with one finger. “There. That’s a stroke over.”',
      thought: ['Composure', 'One minute back on the clock. It is the first thing to come across that counter that you did not have to sign for.'],
      choices: [counter],
    },
    cider: {
      minutes: 1,
      entry: 'Karin Stål had her strike cider out of the pan of the letter scale.',
      direction: (s) =>
        s.facts.karin === 'out'
          ? 'She lifts the brass pan off the letter scale, blows the dust out of it, and squares it up in front of you.'
          : 'She looks at the jug, and at the clock. Then she lifts the brass pan off the letter scale, and holds it out to you below the level of the counter.',
      line: (s) =>
        s.facts.karin === 'out'
          ? '“Two ounces,” says Karin Stål. “Inland.” She drinks it in one, and does not put the pan back.'
          : '“No liquids on the counter. That’s the rule.” You both look at the pan. “That’s not on the counter,” says Karin Stål.',
      choices: [putIn, counter],
    },
    putin: {
      line: '“The seal. Red wax round the bung, and my stamp across it. <i>Registered</i>.” She holds an invisible stamp over an invisible barrel, and gets it exactly in the middle. “I’d walked out with it in my coat. It’s the only thing I ever stamped because I wanted to.”',
      choices: [counter],
    },
    rule: {
      direction: 'The stamp comes down on the blotter, to show you. NO SUCH POST.',
      line: '“Addressed to a post. Return by hand. So it comes to this counter by hand every night, and there’s no such post, so I stamp it, and it goes back.” She inks the stamp again. “That’s the rule. I didn’t write it. I only keep it better than the people who did.”',
      choices: [reply('“And the third night?”', 'third'), claim, counter],
    },
    third: {
      direction: 'She points at the label. She does not look where she is pointing.',
      line: '“The third night I read it, in case it’s changed. The address is right. There’s a Night Manager’s work done in this building every night of the week. Orders come down. Somebody answers the bell.” The stamp is quite still. “So there’s a hand. It’s never been the hand that carried it to me.”',
      thought: ['Observation', 'She has known for years that the address is right and the person is wrong. She is looking at your hands.', 2],
      choices: [claim, counter],
    },
    towork: {
      line: '“Under the posted terms. I read them. ‘Back to work.’ It doesn’t say how well.” She squares the ink pad to the edge of the counter. “I do what’s written, to the letter, and not a stroke over. Eleven years. Nobody’s complained. Nobody’s here to.”',
      thought: ['Composure', 'One stamp, kept going. It is the smallest strike in the building, and the most exact.', 1],
      choices: [reply('“And me?”', 'you'), letterOf, counter],
    },
    // The terms sent everybody back when the building next closed for the night.
    // She kept them to the letter for eleven years, and never read her own letter.
    letter: {
      minutes: 1,
      direction: 'She knows the rest, and says it under her breath, with one finger going along the edge of the counter as if it were printed there.',
      line: '“‘All staff to return to work.’ I know what it says. I came down the next night at ten to nine, and took my coat off.” The finger stops. “It closes every night. It’s a building.”',
      choices: [
        reply('“It hasn’t. Lennart Fors bought a guest ticket at a minute to midnight. He’s still bowling.”', 'never', bowling),
        reply('“It closed tonight. I closed the lanes. It was the first time since.”', 'late', (s) => s.facts.lanes === 'struck'),
        reply('“It closed tonight. Lennart Fors has let the lanes go. It was the first time since.”', 'late', (s) => s.facts.lanes === 'won'),
        counter,
      ],
    },
    never: {
      direction: 'She takes it the way she would take any form: from the top, and all of it.',
      line: '“While there’s a guest on the lanes they can’t close. While they’re open the building’s not closed.” She is looking straight ahead of her. “Then it’s not come into force. Then I’d no business taking my coat off.” A long breath. “I’ve been <i>out</i>. I’ve been out for eleven years, and I’ve come in every night to do it.”',
      thought: ['Arithmetic', 'To the letter, she never broke the strike. She has been standing in it.'],
      choices: [reply('“What does the rule say you do now?”', 'out')],
    },
    late: {
      direction: 'She takes it the way she would take any form: from the top, and all of it.',
      line: '“Tonight.” She is looking straight ahead of her. “Then it came in tonight, and not a night before. Then I’d no business taking my coat off.” A long breath. “Four thousand and seventeen nights, and this is the first one they’d a right to.”',
      thought: ['Arithmetic', 'To the letter, she never went back. She was eleven years early.'],
      choices: [reply('“What does the rule say you do now?”', 'out')],
    },
    out: {
      facts: { karin: 'out' },
      morale: 1,
      minutes: 1,
      entry:
        'Karin Stål went back too early. The terms said when the building next closed for the night, and in eleven years it never had. To the letter, she has been on strike the whole time. She has shut the drawer.',
      direction: 'She opens the drawer. The ink pad goes in beside the stamp, and the pen beside the ink pad. She shuts it with her hip.',
      line: (s) =>
        (bowling(s)
          ? '“It says I stop.” '
          : '“It says I start. Well. I’ve done tonight. I’ve done it four thousand and seventeen times.” ') +
        'She folds her arms, and unfolds them, and folds them the other way, until they are how they were at the fire. “There. You can tell Lennart Fors I never went back. He’ll want it minuted.”',
      thought: ['Composure', 'You have seen her stand at that counter every night for eleven years. You have never seen her stand still.', 1],
      choices: [counter],
    },
    sent: {
      line: '“He said good night.” She looks at the place on the floor where he turns round. “Six years he’s said ‘back in a minute’.” She squares the edge of the book, which is square. “He was, too. Every time.”',
      thought: ['Observation', 'It is very quiet with nobody walking up and down. She is still leaving a gap for him.', 1],
      choices: [counter],
    },
    given: {
      line: '“I heard. He’s read me three addresses.” She does not look over at him, with some care. “Two of them were right. It’s a start.”',
      choices: [counter],
    },
    you: {
      line: (s) =>
        cleared(s)
          ? '“I hear you’ve signed for what you did. Eleven years is a long time to hold a pen.” She does not say it unkindly. She does not say it kindly. “Post something or don’t.”'
          : '“You had his badge on before it was cold.” She says it without heat, the way she would read out a date. “I’ve nothing to say to the door, porter. Post something or don’t.”',
      choices: [
        sorry(reply('“I’m sorry.”', 'sorry')),
        plainly(reply('“The manager pinned the badge on me, and I said thank you.”', 'pinned')),
        counter,
      ],
    },
    sorry: {
      line: (s) =>
        s.facts.karin === 'out'
          ? '“I’d a stamp for most things,” says Karin Stål. “Not that.” She looks at the drawer, and leaves it shut.'
          : '“I’ve a stamp for most things,” says Karin Stål. “Not that.” She looks past you for the next person. There is no next person.',
      choices: [counter],
    },
    // Said, once, without anything in front of it.
    pinned: {
      morale: 1,
      entry: 'I told Karin Stål that the manager pinned the badge on me, and that I said thank you. They had thought I asked for it.',
      line: (s) =>
        (unwrapped(s) ? '' : 'She does not put the stamp down for that either. ') +
        '“Thank you,” says Karin Stål, as if it were an address she could not make out. “We thought you’d asked for it.”',
      thought: ['Instinct', 'You had. Every time you went past that desk with a tray, and never once out loud.'],
      choices: [counter],
    },
    released: {
      result: 'claim',
      direction: 'Your hand stays where you put it. It does not shake, and you are as surprised as she is.',
      line: (s) =>
        s.has('nora-card')
          ? '“Card.” She takes Nora Åberg’s card from you and reads it twice, which is once more than she reads anything. “‘See Night Porter.’” She looks at your lapel, and at the hand. “Well. That’s a hand.” She puts the stamp down. “Sign.”'
          : '“Eleven years I’ve had that stamp in the air, waiting for somebody to say it.” She looks at the hand a while longer. Then she puts the stamp down. “Sign.”',
      choices: [reply('Sign for it, and untie the string.', 'opened')],
    },
    opened: {
      minutes: 2,
      facts: { parcel: 'returned' },
      give: ['settlement', 'bell-box-key'],
      learns: { post: true },
      entry:
        'The parcel was mine. The post of Night Manager was abolished at 08:14 the morning after the Gala, and its duties passed to the night porter, who reports to no one. Every standing order in this building has been mine to strike for eleven years.',
      direction: 'She turns the book round and looks at the wall while you sign. Then she pushes the parcel across with one finger, the way you move a thing that was never yours.',
      line: '“Return by hand,” she says. “Returned.” She opens the drawer. She looks at the stamp for a moment, and puts it in.',
      thoughts: [
        ['Observation', 'The string comes away in one piece. Under it, a document sealed in red wax, T. LILJA, and a small brass key on a paper tag: BELL BOX.'],
        ['Arithmetic', 'The sale of the tower, and a schedule of posts abolished. Eleven of them. The first line: <i>Night Manager. Duties, keys and standing orders to pass to the Night Porter, who shall report to no one.</i> Dated the morning after the Gala, at 08:14.'],
        ['Duty', 'Report to no one. Then every order in the book has been yours to strike since before breakfast, eleven years ago. You have been asking a chair.'],
        ['Instinct', 'Bells and tickets are for a man who is sent for. Nobody sends for the man in charge. Every button in the lift is yours.'],
      ],
      choices: [reply('“Did you know it was me?”', 'knew'), { text: 'Take it, and go', leave: true }],
    },
    stamped: {
      result: 'claim',
      direction: 'Your hand is on the parcel, and your mouth has already added “on the Night Manager’s behalf, that is.”',
      line: '“No such post.” The stamp comes down an inch from your fingers. “Come back with something better than a hand, porter.”',
      choices: [counter],
    },
    knew: {
      line: '“I knew the address was right.” She looks at her right hand, which has nothing in it. “I didn’t know it was you. I’d have said anybody but you.” A breath. “I’d have been wrong. Mind how you go, Mr Vale.”',
      thought: ['Memory', 'She has called you porter for eleven years. That was your name.'],
      choices: [counter],
    },
    order: {
      morale: 1,
      entry: 'Karin Stål has turned her stamp to DELIVERED.',
      direction: 'She pulls the drawer out an inch and, without lifting the stamp from it, turns the band with her thumbnail until it reads something else. DELIVERED.',
      line: '“It’s been on there all along,” she says. “There was never any call for it.”',
      choices: [counter],
    },
  },
}

// The locker room, floor 2. She is how he first hears of the boiler order,
// and the one person in the building who offers him something for his body.
const lockers = reply('“Something else.”', 'hub')
const steamOff = (s) => ['struck', 'tenants'].includes(s.facts.steam)
const asked = (s) =>
  s.has('tickets') ? ['Instinct', 'There are two tickets for a boat in your pocket. She cannot know that. She asks everybody.'] : null
const marit = {
  id: 'marit',
  role: 'Swimming teacher',
  title: 'Thirty-eight degrees',
  at: [556, 595, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Marit Dahl teaches swimming on two. The first thing she asked me was whether I could.',
      direction: 'She is polishing a pair of swim goggles on her cuff. She holds them up to the light before she looks at you.',
      line: '“Night porter. Can you swim?”',
      choices: [reply('“No.”', 'no'), reply('“I’ve never needed to.”', 'need')],
    },
    hub: {
      line: (s) =>
        s.visited('floated')
          ? '“You’ll want a towel. Everybody forgets the towel.”'
          : steamOff(s) && !s.visited('off')
            ? '“The pipes have stopped ticking. Was that you?”'
            : '“Go on.”',
      choices: [
        reply('“Why are you asking a porter?”', 'degrees', (s) => !s.visited('degrees')),
        reply('“Who is heating it?”', 'boiling', (s) => s.visited('degrees') && !s.visited('boiling')),
        reply('“Lend me the book.”', 'book', (s) => s.visited('boiling') && !s.visited('book') && !s.facts.steam),
        reply('“The steam is coming off.”', 'off', (s) => steamOff(s) && !s.visited('off')),
        reply('“I’ve seen the boiler. The order stands.”', 'stands', (s) => s.facts.steam === 'kept' && !s.visited('stands')),
        reply('“Show me the floating.”', 'floated', (s) => s.visited('off') && !s.visited('floated')),
        reply('“It’s quiet next door.”', 'quiet', (s) => !bowling(s) && !s.visited('quiet')),
        { text: 'Leave her to the goggles', leave: true },
      ],
    },
    // Her lockers back on to the alley.
    quiet: {
      direction: 'She lays her palm on a locker door, and leaves it there. It does not jump.',
      line: (s) =>
        s.facts.lanes === 'won'
          ? '“Every twelve seconds, since the day I started. I teach the breathing to it.” She listens. “Did he win?” You tell her two for, none against. “Well then,” says Marit Dahl. “I’ll have to learn to count.”'
          : '“Every twelve seconds, since the day I started. I teach the breathing to it.” She listens. “Did he win?” You tell her who closed the lanes. “Oh,” says Marit Dahl. “I’d sooner have had the noise.”',
      choices: [lockers],
    },
    no: {
      line: '“Most men say that slower, or with a story. You said it like a room number.” She breathes on a lens. “You work thirty yards from a harbour.”',
      thought: asked,
      choices: [lockers],
    },
    need: {
      line: '“Nobody needs to until the once.” She breathes on a lens. “You work thirty yards from a harbour. I’d call that needing to.”',
      thought: asked,
      choices: [lockers],
    },
    degrees: {
      minutes: 1,
      learns: { steam: true },
      entry: 'The pool on two stands at thirty-eight degrees, and has every night Marit Dahl has worked here. She writes it down.',
      direction: 'She takes an exercise book off the top of a locker. Every line is a date and the same two figures.',
      line: '“Because I’ve nobody to teach. Thirty-eight. Blood heat and a bit. You can sit in it. Swim a length and you’d come over faint at the turn.” She shows you a page, and then another the same. “I write it down so that somebody has.”',
      thought: ['Arithmetic', 'A column of thirty-eights. You know a book like that. Yours says “All correct.”'],
      choices: [reply('“Who is heating it?”', 'boiling'), lockers],
    },
    boiling: {
      line: '“I’ve never been down. It isn’t my floor.” She shuts the book on her finger. “But I can’t hang a towel on the changing-room pipes, in a building with forty tenants. Somebody downstairs is boiling a ballroom.”',
      thought: [
        'Observation',
        'Every weeping pipe on your round. The green in the pool. You have mopped under it for eleven years and called it the weather.',
      ],
      choices: [reply('“Lend me the book.”', 'book', (s) => !s.facts.steam), lockers],
    },
    book: {
      give: 'temperature-book',
      direction: 'She holds it out by the spine, the way you would pass scissors.',
      line: '“Show it to whoever’s holding the pressure. And bring it back. Tonight’s isn’t in yet.”',
      choices: [lockers],
    },
    off: {
      minutes: 1,
      take: 'temperature-book',
      entry: 'I told Marit Dahl the steam is coming off. She wrote down tonight’s figure, and ruled a line under it.',
      direction: 'She puts her palm flat on the pipe behind the lockers and keeps it there.',
      line: (s) =>
        (s.facts.steam === 'tenants' ? '“Enough for the flats, and no more.” ' : '“Off.” ') +
        'She counts ten with her hand on it. “It’ll be an hour before the water knows. Thirty-eight tonight, then.” She writes it, and rules a line under it with the edge of a locker key. “First line I’ve ruled in this book.”',
      choices: [reply('“Show me the floating.”', 'floated'), lockers],
    },
    stands: {
      line: '“Then it’s thirty-eight tomorrow.” She is not angry. She has a column to keep. “I’ll go on sitting people in it. They like it. They don’t get anywhere.”',
      thought: ['Duty', 'She has taken it very well. You notice that you wanted her to.'],
      choices: [lockers],
    },
    floated: {
      minutes: 1,
      morale: 1,
      entry: 'Marit Dahl gave me the first lesson, which is only floating. The water held.',
      direction: 'The pool is too warm and smells of pennies. You go in in your shirt. Her hand is under your shoulder blades and then, at some point you cannot identify, it is not.',
      line: '“There. That’s all the first one is. The water was always going to hold you. It’s you that has to let it.”',
      thought: ['Appetite', 'Warm to the ears, and nothing asked of you. You had forgotten there were pleasures with no saucer under them.'],
      choices: [lockers],
    },
  },
}

// The Broadcast Studio, floor 10. The voice from twelve is played from her
// desk, and the knock is on the one reel she has never played.
const studio = reply('“Something else.”', 'hub')
const silenceable = (s) => s.minutes() < eleven && !s.facts.eleven && !s.facts.notices && !s.facts.reader && !s.aired()
// Eleven o'clock is live, for whoever says they will stand there (5.4). There is
// a lamp, a clock and one hand up, and it goes out as it is said.
const reading = reply(
  '“Could somebody read something at eleven?”',
  'slot',
  (s) =>
    (s.knows.notices || s.knows.loudspeaker) &&
    (s.facts.strikeReport || s.has('settlement')) &&
    !s.facts.reader &&
    !s.aired() &&
    !s.facts.night,
)
const lied = (s) => s.facts.strikeReport === 'fabricated' && !cleared(s)
const recorded = (s) => s.made() && s.has('recorder') && !cleared(s)
// Four things that fit in a gap two words long.
const who = [
  reply('“I did.”', 'mine', (s) => !s.visited('cadence')),
  reply('“I did.”', 'twelve', (s) => s.visited('cadence')),
  reply('“Elias Vale.”', 'named'),
  reply('“The porter.”', 'porter'),
  reply('Say nothing.', 'faded'),
]
const lamp = reply('Wait for the lamp to go out.', 'over')
// The reel from twelve, until he strikes the order or she turns it face down.
const boxed = (s) => ['struck', 'live'].includes(s.facts.notices)
const laced = (s) => !boxed(s) && !s.visited('silence')
// Somebody has said something live at her desk, whatever it was.
const read = (s) => told(s) || s.facts.eleven === 'settlement'
const spoken = (s) => read(s) || s.visited('own') || s.visited('face')
// She writes him in, and there are three things he can do about it.
const against = (s) =>
  s.minutes() < eleven - 1
    ? 'She writes you in against 23:00. “Two minutes to, on that mark. I don’t hold eleven for people.”'
    : 'She looks at the clock over the glass, and writes you in against 23:00. “On that mark,” says Oona. “Now.”'
const standBy = [
  reply('“I’ll wait.”', 'wait', (s) => s.minutes() < eleven - 1),
  reply('Stand on the mark.', 'mark', (s) => s.minutes() >= eleven - 1),
  notYet({ text: '“I’ll be back.”', leave: true, when: (s) => s.minutes() < eleven }),
]
// The other thing he could read. One page of the terms was ever posted, and the
// rest of them were in his parcel. `facts.fourth` is what he did about Nora's
// line, and `facts.said` is what he told them to do about it.
const sealed = (s) => s.has('settlement')
const dropped = (s) => s.facts.fourth === 'left'
const lines = (s) => (dropped(s) ? 'I read out the rest of the settlement, all but one line of it' : 'I read out the rest of the settlement, all eleven posts')
const logging = reply('Wait for the lamp to go out.', 'logged')
const junior = reply('“‘Duties to pass to the junior.’”', 'senior', (s) => s.visited('eleventh') && !s.visited('senior'))
const theLift = reply('“Is that the lift?”', 'summoned', (s) => invited(s) && !s.visited('summoned'))
// One try, whatever it is he has to say.
const microphone = {
  id: 'microphone',
  stat: 'morale',
  difficulty: 13,
  miss: 'cadence',
  voice: 'Composure',
  mods: [
    [+1, 'You have read it to somebody who timed it', (s) => s.met('signe', 'drill')],
    [+1, 'Magnus showed you where the gap is', (s) => s.met('magnus', 'square')],
    [+1, 'The chair is empty, and nobody is marking you', (s) => s.knows.chair],
    [-1, 'The badge is on your lapel', (s) => s.wearing('badge')],
    [-1, 'You are humming', (s) => s.minds('high-c')],
    [-1, 'Her name is not on the sheet', (s) => s.facts.strikeReport === 'partial' && !cleared(s)],
    [-2, 'What you signed is not what happened', lied],
  ],
}
const oona = {
  id: 'oona',
  role: 'Engineer',
  title: 'A bar short',
  at: [480, 410, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Oona Niemi runs the desk in the Broadcast Studio on ten. She is the engineer, not the editor. She told me so before I had asked.',
      direction: 'She has headphones round her neck and one hand on a fader, and she does not take it off to look at you.',
      line: (s) =>
        s.has('slip')
          ? '“I’m the engineer, not the editor. Whatever it says, I didn’t write it.” She sees the paper in your hand. “Is that tonight’s slip? From the lobby?”'
          : '“I’m the engineer, not the editor. Whatever it says, I didn’t write it.” She looks past you at the lamp. “Nobody comes in when that’s lit. Except, I suppose, whoever it’s lit for.”',
      choices: [reply('Hold out the slip.', 'slip', (s) => s.has('slip')), reply('“Who did write it?”', 'editor')],
    },
    hub: {
      air: 'out',
      line: (s) =>
        s.facts.reader === 'signe' && !s.aired()
          ? '“She’s been,” says Oona. “She wants to know where the exits are before she talks to anybody. I said, wait for the lamp.”'
          : s.facts.notices === 'live' && s.facts.eleven !== 'live' && !s.visited('yours') && !s.visited('level')
          ? '“You wrote something over the orders. In my studio. I’d like to know what.”'
          : s.facts.notices === 'struck' && !s.visited('blank')
            ? '“You took my reel off the deck.”'
            : '“Go on.” She does not take her hand off the fader.',
      choices: [
        reply('“Who did write it?”', 'editor', (s) => !s.visited('editor')),
        reply('“I’m here for eleven.”', 'mark', (s) => s.facts.reader === 'elias' && !s.aired() && !s.facts.night),
        reading,
        reply('“What does this desk play?”', 'desk', (s) => !s.visited('desk')),
        reply('“Have you ever read one yourself?”', 'live', (s) => s.visited('desk') && !s.visited('live')),
        reply('“You were on this desk on Gala night.”', 'gala', (s) => !s.visited('gala')),
        reply('“Play me the master of the Gala set.”', 'fader', (s) => (s.visited('gala') || s.visited('tin')) && !s.visited('fader') && !s.knows.reel),
        reply('Play her the tape from down the corridor.', 'tin', (s) => s.has('recorder') && !s.visited('tin') && !s.visited('knocks')),
        reply('“Why is the broadcast copy a bar short?”', 'cut', (s) => s.knows.reel && !s.visited('cut')),
        reply('“Don’t play the notices tonight.”', 'silence', (s) => s.visited('cut') && silenceable(s)),
        reply('“The notices are yours now.”', 'yours', (s) => s.facts.notices === 'live' && !s.visited('yours')),
        reply('“I’ve struck the notices.”', 'blank', (s) => s.facts.notices === 'struck' && !s.visited('blank')),
        junior,
        reply('“Is there another one tonight?”', 'late', (s) => read(s) && !s.visited('late')),
        { text: 'Leave her to the desk', leave: true },
      ],
    },
    slip: {
      direction: 'She takes it without letting go of the fader, and reads it the way you would read a meter.',
      line: '“‘Side door to remain shut. Night porter to attend at 23:39.’” She finds the little square in the gap, and almost smiles. “He marks the pause. Good man. I put that down the house telephone at a quarter to eleven every night, and I’ve never once known how it sounds at the far end.” She hands it back. “Clean, by the look. Eleven years on one tape, and still clean.”',
      thought: (s) =>
        s.knows.tape
          ? ['Instinct', 'There it is: the recording Magnus told you about, and the hand that plays it. The hand is on ten.']
          : ['Duty', 'The telephone from twelve rings from ten. You have been answering a desk.'],
      choices: [reading, reply('“What does this desk play?”', 'desk', (s) => !s.visited('desk')), studio],
    },
    editor: {
      direction: (s) =>
        'She taps the deck at her elbow with one fingernail. ' + (laced(s) ? 'A reel is laced on it, ready.' : 'There is nothing on it.'),
      line: (s) =>
        boxed(s)
          ? '“Nobody. Mr Lilja wrote the orders, and one of the orders said to read the orders as recorded. So I did. Or the tape did. I kept the heads clean.”'
          : '“Nobody, now. Mr Lilja wrote the orders, and one of the orders says to read the orders as recorded. So I do. Or the tape does. I keep the heads clean.”',
      thought: (s) => [
        'Arithmetic',
        'An order to read the orders. It ' +
          (boxed(s) ? 'would have gone round for as long as somebody kept' : 'will go round for as long as somebody keeps') +
          ' the heads clean.',
      ],
      choices: [reply('“What does this desk play?”', 'desk', (s) => !s.visited('desk')), studio],
    },
    desk: {
      minutes: 1,
      learns: { tape: true, notices: true },
      entry: 'Oona Niemi’s desk plays five things a night: tonight’s slip down the house telephone at a quarter to eleven, the notices on every speaker at eleven, my mother’s Gala set to the ballroom as if it were tonight, a three-note call sign, and at midnight the crossing notices, for anybody out on the water. None of it is live.',
      direction: 'She counts them off on the fader, one notch at a time.',
      line: (s) =>
        '“Quarter to eleven, tonight’s slip, down the telephone to your lobby. Eleven, the notices, on every speaker in the building. Then Selma’s last set from the Gala, to the ballroom on three-eighteen, as if it was tonight. Then the call sign, and the crossing notices, for the boats, and off.” She lays three fingers on the little organ by the desk without pressing them. ' +
        (spoken(s) ? '“All recorded, as a rule. None of it’s me.”' : '“All recorded. None of it’s me.”'),
      thought: ['Memory', 'Your mother is singing in the ballroom tonight. She has sung there every night for eleven years, to people who are still dancing.'],
      choices: [reading, reply('“Have you ever read one yourself?”', 'live'), studio],
    },
    // Whoever it is stands at the other microphone, and she keeps the fader.
    slot: {
      line: (s) =>
        '“Who’d be reading?” You would, you tell her. She looks along the desk at the second microphone. Nobody has stood at it in her time. ' +
        (amended(s) || lied(s) || recorded(s) || sealed(s)
          ? '“Reading what?” says Oona.'
          : '“Reading what?” The report, you tell her. “It stands, doesn’t it?” She looks at the ' + (laced(s) ? 'reel on the deck' : 'empty deck') + '. “They don’t need that one twice.”'),
      choices: [
        reply('“A correction to the night log.”', 'agreed', (s) => amended(s) || lied(s)),
        reply('“The settlement. The rest of it.”', 'sealed', sealed),
        reply('“A recording. It’s the knock.”', 'level', recorded),
        reply('“Nothing. I was only asking.”', 'hub'),
      ],
    },
    agreed: {
      facts: { reader: 'elias' },
      aside: true,
      minutes: 1,
      entry: 'I said I would read a correction at eleven o’clock, at the second microphone on Oona Niemi’s desk. She wanted me on the mark two minutes before.',
      line: (s) =>
        (s.facts.notices && s.facts.notices !== 'kept'
          ? ''
          : '“‘Notices to be read as recorded.’” She has the order by heart. “Recorded where?” In the night log, you tell her. She tries this the way she would try a fuse. “And yours is in the log.” Signed. “Then that’s as recorded,” says Oona Niemi. “It doesn’t say on what.” ') +
        against(s),
      thought: (s) =>
        lied(s)
          ? ['Instinct', 'She has not asked you whether it is true. She is the engineer.']
          : ['Composure', 'You have never said a sentence of your own into anything with a wire on it.'],
      choices: standBy,
    },
    // None of it is his, so there is nothing here to be brave about. It is the
    // easier of the two to read, and he can have both of them in his pocket.
    sealed: {
      facts: { reader: 'elias' },
      aside: true,
      minutes: 1,
      entry:
        'I said I would read the rest of the settlement out at eleven o’clock, at the second microphone on Oona Niemi’s desk. She wanted me on the mark two minutes before.',
      direction: 'You put it down by her elbow. She looks at the seal, and then at the thickness of it, the way she would look at how much was left on a reel.',
      line: (s) =>
        '“They put that up on the landings,” says Oona. “It was a page.” That is not a page, you tell her. She can see that it is not a page. “Is it a notice?” It is eleven years late. “They’re all eleven years late,” says Oona Niemi. ' +
        against(s),
      thought: (s) =>
        amended(s) || lied(s)
          ? ['Arithmetic', 'One microphone, one eleven o’clock, and two sheets of paper. The other one is about you.']
          : ['Observation', 'Eleven posts abolished. Some of those people came in to work tonight.'],
      choices: standBy,
    },
    // The longest quarter of an hour of the night, and it is a level.
    wait: {
      until: eleven - 2,
      direction: 'She turns the second microphone round to you, and holds one side of the headphones to her ear.',
      line: '“Say something,” says Oona. “It only goes as far as me.” You cannot think of anything. You clear your throat. She looks at a needle, and writes that down.',
      choices: [reply('“Where do you want me?”', 'mark')],
    },
    // One minute to. She sees to it that he is standing in the right place.
    mark: {
      until: eleven - 1,
      air: 'mark',
      direction: 'She stands you at the second microphone and puts one hand up, flat.',
      line: '“It’s live from when that’s red to when it isn’t. There’s nothing else to know.” The house telephone is lying off its hook beside the deck. “I’ve left the lobby on,” says Oona. “I’ve never heard the far end of it.”',
      thoughts: [['Duty', 'A notice is read as recorded. You are not recorded.']],
      thought: (s) =>
        sealed(s) && amended(s)
          ? ['Composure', 'Two sheets of paper. One of them is about eleven other people, and that is the hand that is steady.']
          : s.knows.glass
            ? ['Memory', 'Strike night, at this same minute, a telephone rang in Security. Black, both sides, and be quick about it.']
            : undefined,
      choices: [
        { text: 'Read it out.', to: 'clear', check: microphone, when: (s) => amended(s) && !sealed(s) },
        { text: 'Read them the correction.', to: 'clear', check: microphone, when: (s) => amended(s) && sealed(s) },
        reply('Read them the settlement.', 'sale', sealed),
        reply('Read out what you signed.', 'face', lied),
        { text: 'Say what happened instead.', to: 'clear', check: microphone, when: lied },
        notYet(reply('Step back from it.', 'breath')),
      ],
    },
    // He reads it, and there is one thing the sentence does not say.
    clear: {
      result: 'microphone',
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: 'callsign',
      facts: { eleven: 'notice' },
      entry: 'At eleven o’clock I read out that the relief came and that the side door was kept shut. I did not say who by.',
      speaker: 'Every loudspeaker',
      direction: (s) =>
        (lied(s) ? 'You put the sheet face down. ' : '') +
        'Three notes. Her hand drops, and the lamp goes red. You breathe in, and hear it leave by the door, go along the corridor and start down the lift shaft ahead of you.',
      line: (s) =>
        '<i>Correction to the night log. Strike night, twenty to midnight. The relief came. She knocked, two short and one long' +
        (s.knows.glove ? ', and took her glove off for the last' : '') +
        '. Her name is Signe Lindholm. The side door was kept shut.</i>',
      others: [['The house telephone', 'A lobby. A pencil, not moving.']],
      thought: ['Attention', 'There is a gap after that, two words long. You know the size of it. It is asking who.'],
      choices: who,
    },
    cadence: {
      result: 'microphone',
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: 'callsign',
      facts: { eleven: 'notice' },
      entry: 'At eleven o’clock I read out that the relief came and that the side door was kept shut. It came out in the voice from twelve. I did not say who by.',
      speaker: 'Every loudspeaker',
      direction: 'Three notes. Her hand drops, and the lamp goes red. Your voice comes out level and dry, and stops in all the right places. It is a very good likeness. You did not know you could do him.',
      line: '<i>Correction to the night porter’s report. Relief did attend. Lindholm, S. Side door was kept shut.</i>',
      others: [['The house telephone', '“Yes, sir,” says Magnus Falk.']],
      thoughts: [
        ['Duty', 'Beautifully read.'],
        ['Observation', 'It was true, every word of it, and there was nobody in it.'],
        ['Composure', 'There is a gap here, and he is still standing in it. Not “I”. Not in that voice. Use the name.', 2],
      ],
      choices: who,
    },
    mine: {
      facts: { eleven: 'correction', said: 'mine' },
      aside: true,
      morale: 1,
      entry: 'At eleven o’clock I told every floor of the building that the relief came, and that I heard her, and that I kept the door shut. I said it in my own voice.',
      speaker: 'Every loudspeaker',
      line: '<i>I did. I was on the door, and I heard her, and I signed that nobody came. Elias Vale, night desk.</i>',
      others: [['The house telephone', 'Down in the lobby, nobody says “Yes, sir”.']],
      thought: ['Duty', 'That was not on the slip.'],
      choices: [lamp],
    },
    named: {
      facts: { eleven: 'correction', said: 'named' },
      aside: true,
      entry: 'At eleven o’clock I read out on every loudspeaker that the relief came, and that Elias Vale kept the door shut. I read it as though he were somebody else.',
      speaker: 'Every loudspeaker',
      line: '<i>Elias Vale, night porter. He heard her, and he signed that nobody came.</i>',
      thought: ['Observation', 'Correct in every word. You stood a yard to one side of him throughout.'],
      choices: [lamp],
    },
    twelve: {
      facts: { said: 'twelve' },
      aside: true,
      entry: 'At eleven o’clock I told the building that I kept the side door shut. I said it in the voice from twelve, and they think it was him.',
      speaker: 'Every loudspeaker',
      line: '<i>I did.</i>',
      others: [['The house telephone', '“…Sir?” says Magnus Falk.']],
      thought: ['Arithmetic', 'Forty-one flats, and the man on twelve has just owned up to all of them.'],
      choices: [lamp],
    },
    porter: {
      facts: { said: 'porter' },
      aside: true,
      entry: 'At eleven o’clock I read out that the relief came and that the porter kept the door shut. I did not say which porter.',
      speaker: 'Every loudspeaker',
      line: '<i>The porter.</i>',
      thought: ['Memory', 'There have been two of those. The other one is your father.'],
      choices: [lamp],
    },
    faded: {
      air: 'out',
      entry: 'At eleven o’clock I read out that the relief came and that the side door was kept shut. Nobody said who by. I had eight seconds to.',
      direction: 'The clock over the glass has a second hand. You had not noticed it before.',
      line: 'The fader is right down. “I gave you eight seconds,” says Oona. “That’s a long time, up here. I thought you were getting to it.”',
      thought: ['Attention', 'Forty-one flats heard eight seconds of a man standing there. They will have filled it in for themselves.'],
      choices: [studio],
    },
    // The rest of the terms. He can see Nora's line from the top of the page.
    sale: {
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: 'callsign',
      facts: { eleven: 'settlement' },
      // Signe asks about the other sheet, and it has to have been there to leave.
      does: (progress, s) => amended(s) && (progress.facts.both = true),
      entry: 'At eleven o’clock I began to read out the rest of the settlement on every loudspeaker. I did not get to the end of it.',
      speaker: 'Every loudspeaker',
      direction: 'Three notes. Her hand drops, and the lamp goes red. It is somebody else’s typing, and your voice does not mind it at all.',
      line: '<i>Settlement of the strike. One page of this was posted. This is the rest of it. The tower is sold. Signed and sealed at 08:14, on the morning after the Gala. Schedule of posts abolished, with effect from the same. There are eleven.</i>',
      others: [['The house telephone', 'A lobby. A pencil, going quite fast.']],
      thought: ['Observation', 'You can see line four from here.'],
      choices: [reply('Read them the first.', 'first')],
    },
    first: {
      hush: true,
      speaker: 'Every loudspeaker',
      line: '<i>One. Night Manager. Duties, keys and standing orders to pass to the Night Porter, who shall report to no one.</i>',
      others: [['The house telephone', '“Yes, s—” says Magnus Falk. The pencil stops. You can hear him looking along the desk at your chair.']],
      thought: ['Duty', 'Report to no one. You have just reported it to everybody.'],
      choices: [reply('Two, and three.', 'three')],
    },
    three: {
      hush: true,
      speaker: 'Every loudspeaker',
      line: '<i>Two. Fire watch. The building to be considered safe. Three. Musicians, four. To pass to a recording of the same.</i>',
      others: [['Oona Niemi', 'She is watching the needle. It likes you.']],
      thought: (s) => [
        'Instinct',
        s.facts.archivist === 'retained'
          ? 'Four is Nora Åberg. You wrote her back on tonight. That is on a card, in a drawer. This is on every landing.'
          : s.facts.archivist === 'released'
            ? 'Four is Nora Åberg. She knows. You told her yourself, and she is finishing the drawer.'
            : s.met('nora', 'three')
              ? 'Four is Nora Åberg. She has seen it on paper. She said it did not say what happens next.'
              : s.met('nora')
                ? 'Four is Nora Åberg. She is seven floors under you with a box of cards against her chest, and nobody has told her.'
                : 'Four is somebody on three with a box of cards. You have seen her through the door. You do not know whether anybody has told her.',
      ],
      choices: [
        reply('Read four.', 'four'),
        reply('Read four, and write it back on.', 'keep', (s) => !s.facts.archivist),
        reply('Read four as it stands now.', 'stands', (s) => s.facts.archivist === 'retained'),
        reply('Go from three to five.', 'left'),
      ],
    },
    four: {
      hush: true,
      facts: { fourth: 'read' },
      aside: true,
      speaker: 'Every loudspeaker',
      line: '<i>Four. Archivist.</i>',
      thought: ['Attention', 'One word, the same as the others. A long way down, a drawer has stopped halfway.'],
      choices: [reply('Go on.', 'rest')],
    },
    keep: {
      hush: true,
      facts: { fourth: 'kept', archivist: 'retained' },
      aside: true,
      lean: 'key',
      speaker: 'Every loudspeaker',
      line: '<i>Four. Archivist. Retained. By order, Night Porter.</i>',
      others: [['Oona Niemi', 'You have written it in with her pencil, as you said it. She looks at the pencil.']],
      thought: ['Duty', 'That was an order. You gave it to six hundred flats, and nothing has fallen over.'],
      choices: [reply('Go on.', 'rest')],
    },
    // He has already written her back on. This is only saying so.
    stands: {
      hush: true,
      facts: { fourth: 'kept' },
      aside: true,
      speaker: 'Every loudspeaker',
      line: '<i>Four. Archivist. Retained. By order, Night Porter.</i>',
      others: [['Oona Niemi', 'She runs her finger along under the line as you read it, and where the line stops you have not.']],
      thought: ['Duty', 'That was an order on a card. Now it is a notice.'],
      choices: [reply('Go on.', 'rest')],
    },
    left: {
      hush: true,
      facts: { fourth: 'left' },
      aside: true,
      speaker: 'Every loudspeaker',
      line: '<i>Five.</i>',
      thoughts: [
        ['Composure', 'There. All that went out was the breath. Nobody counts along.'],
        ['Arithmetic', 'One person counts along.'],
      ],
      choices: [reply('Go on.', 'rest')],
    },
    rest: {
      hush: true,
      speaker: 'Every loudspeaker',
      line: (s) =>
        '<i>' +
        (dropped(s) ? '' : 'Five. ') +
        'Night nurse, daycare, there being no children. Six. Lift attendant. The lift to attend to itself. Seven. Window cleaner, the view being kept indoors. Eight. Chaplain. Vacant.</i>',
      others: [['The house telephone', '“Could you go back to six, Mr Vale?” says Magnus Falk, a long way off.']],
      thought: ['Memory', 'There was a window cleaner. He used to wave.'],
      choices: [reply('Go on.', 'eleventh')],
    },
    // The first line is his and so is the last. He was on that door for one night.
    eleventh: {
      hush: true,
      learns: { doorkeeper: true },
      speaker: 'Every loudspeaker',
      line: '<i>Nine. Senior engineer, broadcast. Duties to pass to the junior. Ten. Lamp-trimmer. The lamp over the side door not to be lit. Eleven. Doorkeeper, side door. The door to remain shut.</i>',
      others: [['Oona Niemi', 'At “nine” her hand stopped on the fader. It has not started again.']],
      thoughts: [
        [
          'Duty',
          (s) =>
            s.met('lennart', 'sheets')
              ? 'It is worse out loud.'
              : 'In the post room you stopped at four. There has been no doorkeeper for eleven years. You have been keeping that door shut in your own time.',
        ],
      ],
      thought: ['Attention', 'The lamp is still red. Forty-one flats have just been told that there is somebody to ask, and they are waiting to hear what he wants.'],
      choices: [
        reply('“If a thing wants deciding, bring it to me.”', 'bring'),
        reply('“You have all been doing it by yourselves. Go on, then.”', 'theirs'),
        reply('“All posts to carry on as before.”', 'carry'),
        reply('Say nothing.', 'pause'),
      ],
    },
    bring: {
      hush: true,
      facts: { said: 'bring' },
      aside: true,
      lean: 'key',
      entry: (s) => 'At eleven o’clock ' + lines(s) + ', and told every floor that if a thing wanted deciding they could bring it to me.',
      speaker: 'Every loudspeaker',
      line: '<i>That is the end of it. This is Elias Vale, on the night desk. If a thing wants deciding, bring it to me.</i>',
      others: [['The house telephone', '“Yes, sir,” says Magnus Falk. He did not wait for the gap.']],
      thought: ['Duty', 'He meant you.'],
      choices: [logging],
    },
    theirs: {
      hush: true,
      facts: { said: 'theirs' },
      aside: true,
      morale: 1,
      trust: 1,
      entry: (s) =>
        'At eleven o’clock ' + lines(s) + '. I told the building that nobody had been in charge of it for eleven years, and that it had better go on as it was going.',
      speaker: 'Every loudspeaker',
      line: '<i>That is the end of it. There has been no Night Manager since that morning. You have all been doing it by yourselves. Go on, then. You seem to know how it goes.</i>',
      others: [['The house telephone', 'The pencil stops. Then, after some time, it is put down.']],
      thought: ['Composure', 'You have just given away the only thing anybody ever left you. You feel quite well.'],
      choices: [logging],
    },
    carry: {
      hush: true,
      facts: { said: 'carry' },
      aside: true,
      lean: 'blotter',
      entry: (s) => 'At eleven o’clock ' + lines(s) + ', and told all posts to carry on as before.',
      speaker: 'Every loudspeaker',
      line: '<i>All posts to carry on as before.</i>',
      others: [['The house telephone', '“Yes, sir,” says Magnus Falk.']],
      thoughts: [
        ['Duty', 'Very proper.'],
        ['Observation', (s) => (dropped(s) ? 'Ten' : 'Eleven') + ' lines to tell them, and one to take it back.'],
      ],
      choices: [logging],
    },
    pause: {
      facts: { said: 'nothing' },
      aside: true,
      air: 'out',
      entry: (s) => 'At eleven o’clock ' + lines(s) + '. I did not say what anybody was to do about it.',
      direction: 'You turn the last sheet over. There is nothing on the back of it.',
      line: 'She gives you eight seconds, and brings the fader down. “Is that all it says?” asks Oona. “It doesn’t say what we’re to do.”',
      thought: ['Instinct', 'It was your turn.'],
      choices: [junior, studio],
    },
    // There is a second column, and nobody has ever had to fill it in.
    logged: {
      air: 'out',
      minutes: 1,
      cue: (s) => (invited(s) ? 'bells' : null),
      line: 'There is a column in the log headed READ BY, and it is ditto marks to the top of the page. She writes E. VALE. Beside it is a narrow one, headed POST, with nothing in it at all. “What do I put?” says Oona.',
      choices: [reply('“Porter.”', 'asporter'), reply('“Night Manager.”', 'asmanager')],
    },
    asporter: {
      line: '“It’s the other one that’s gone, then,” says Oona, and writes it down. It fits.',
      choices: [junior, theLift, studio],
    },
    asmanager: {
      lean: 'key',
      line: 'She starts it too big, and the last three letters go up the margin. “I’ve never had to write that,” says Oona. “It was only ever him on the tape.”',
      thought: ['Duty', 'They will want to rule a wider column.'],
      choices: [junior, theLift, studio],
    },
    senior: {
      line: '“That’s me,” says Oona. She looks along the desk, at all of it. “I was only to sit here till he came back. I thought I was minding it.”',
      thought: ['Arithmetic', 'Eleven years, on the junior’s money.'],
      choices: [reply('“You’re the senior engineer, Miss Niemi.”', 'engineer'), theLift, studio],
    },
    engineer: {
      line: '“I’m the engineer,” says Oona. “I did say.” All the same she gets up, and feels under the seat for the screw, and lets the chair down two inches. It has been set for somebody taller.',
      choices: [theLift, studio],
    },
    summoned: {
      direction: 'She takes the headphones off to listen.',
      line: 'One bell, a long way down. Then another on top of it, and after that there is no telling them apart. “They’ve been saving it up,” says Oona Niemi.',
      thought: (s) => ['Arithmetic', count(s.facts)],
      choices: [{ text: 'Go to the lift.', leave: true }, studio],
    },
    // She logs it. The column has had nothing in it but ditto marks.
    over: {
      air: 'out',
      minutes: 1,
      cue: (s) => (s.facts.eleven === 'correction' ? 'bells' : null),
      line: (s) =>
        s.facts.eleven === 'correction'
          ? 'There is a column in the log headed READ BY, and it is ditto marks to the top of the page. She writes E. VALE. “That’s the only one in this book I’ve had to spell.” Then she takes the headphones off. “Is that the lift?” One bell, a long way down. Then another, higher up. Then one higher than that. Twelve, you tell her. It only ever rings for you from twelve. She has her head on one side. “That isn’t twelve,” says Oona Niemi.'
          : s.visited('face')
            ? 'There is a column in the log headed READ BY, and it is ditto marks to the top of the page. She thinks about it for some time. Then she writes D. NORDIN.'
            : s.facts.said === 'porter'
              ? 'There is a column in the log headed READ BY. She writes <i>porter</i> in it. “I’ve room for a name,” says Oona.'
              : 'There is a column in the log headed READ BY, and it is ditto marks to the top of the page. She puts two more under the last two. “What else can I put?” says Oona.',
      thought: (s) => (s.facts.eleven === 'correction' ? ['Arithmetic', count(s.facts)] : undefined),
      choices: [
        reply('“Somebody’s ringing for me.”', 'rung', (s) => s.facts.eleven === 'correction' && !s.visited('rung')),
        studio,
      ],
    },
    rung: {
      line: (s) =>
        '“Then you’d better go,” says Oona. She puts the headphones back on. ' +
        (!laced(s)
          ? 'There is nothing on the deck, and she looks at the place where it would be. “I don’t know what I do now,” she says, not unhappily. “It’s only a minute past.”'
          : 'The reel from twelve is still on the deck, laced and ready, and she looks at it, and does not start it. “It’s gone eleven,” she says. “I can’t very well play it now.”'),
      thought: ['Instinct', 'Go on. You’re the porter.'],
      choices: [{ text: 'Go to the lift.', leave: true }, studio],
    },
    // One breath, live.
    breath: {
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: 'callsign',
      facts: { eleven: 'silence' },
      entry: 'I stood at the second microphone at eleven o’clock. Three notes went out on every loudspeaker, and after them one breath, which was mine.',
      direction: 'Three notes. Her hand comes down. You breathe in, and that is what goes out.',
      line: 'She gives you as long as anybody could, and then she brings the fader down herself. “They’ll have heard that,” says Oona. “The breath.”',
      thought: ['Memory', 'You used to be good at this. You would stand at a door, and hold it.'],
      choices: [studio],
    },
    // The other thing he could put out. She is not the editor, and she has ears.
    level: {
      line: (s) =>
        s.facts.notices === 'live'
          ? 'She holds out her hand for the recorder. “It’s mine, what goes out,” says Oona. She is still getting used to the taste of it. “I’ll want to hear it first.”'
          : 'She holds out her hand for the recorder. “I’ll want to hear it first,” says Oona. “For the level.”',
      thought: ['Composure', 'You would only have to press a key.'],
      choices: [
        reply('“Go on, then.”', 'tin'),
        reply('“Leon Strand did the level.” Wait for eleven, and press the key.', 'knocks', (s) => s.facts.notices !== 'live'),
        reply('“Never mind.”', 'hub'),
      ],
    },
    knocks: {
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: (s) => (s.knows.glove ? 'air-glove' : 'air-tape'),
      facts: { eleven: 'forgery' },
      learns: { exposed: true },
      entry: 'At eleven o’clock I put a made knock out on every loudspeaker, with SIDE DOOR on the label. It is not a proof any more.',
      speaker: 'Every loudspeaker',
      line: 'Three notes. She drops her hand, and you press the key. Two short. One long.',
      others: [
        [
          'The building',
          'In five hundred and fifty-nine flats it knocks, and nobody comes. Then, through the studio wall, and under the floor, and after that from a long way up, there is a noise you have to listen to before you know it. It is bolts.',
        ],
        ['Oona Niemi', '“That’s Leon’s door,” says Oona. She has not touched the fader.'],
      ],
      thoughts: [
        ['Arithmetic', 'Forty-one flats with somebody in. Forty-one doors open. Not one of them stopped to ask who it was.'],
        ['Instinct', 'It’s still red. Say it.'],
      ],
      choices: [reply('“It was me.”', 'own'), reply('Let her turn it down.', 'nobody')],
    },
    own: {
      air: 'out',
      trust: 1,
      facts: { knock: 'logged' },
      aside: true,
      entry: 'I told the building there was nobody at the door, and that the knock was mine. Oona Niemi has stuck the label in her log.',
      direction: 'You lean in to the second microphone and tell the building that there is nobody there. “It was only me,” you tell it.',
      line: (s) =>
        'The lamps on her exchange go out, one after another, all but the last. She listens to that one, and while she listens she peels the label off your recorder and sticks it in the log. “' +
        (s.facts.frida ? 'B7' : 'Eight') +
        ' says, well, let him in, then,” says Oona.',
      thought: ['Composure', 'You have just introduced yourself to six hundred flats. Five hundred and fifty-nine of them took it very well.'],
      choices: [studio],
    },
    nobody: {
      air: 'out',
      morale: -1,
      line: '“Nobody at the door,” says Oona, and pulls a plug. “No. Nobody at the door.” She says it to every floor in turn, quite kindly.',
      thought: ['Memory', 'You know this report. You wrote it.'],
      choices: [studio],
    },
    // Or he reads out the lie as he signed it, and the man who painted the
    // glass is listening.
    face: {
      until: eleven,
      beats: ['quarter', 'eleven'],
      air: 'live',
      cue: 'callsign',
      facts: { eleven: 'forgery' },
      learns: { glass: true },
      morale: -1,
      entry: 'I read out that I saw Signe’s face through the glass. Dag Nordin rang the studio before I had finished. He painted that glass himself on strike night, black, both sides, on an order down the telephone.',
      speaker: 'Every loudspeaker',
      line: '<i>Correction to the night log. Strike night, twenty to midnight. The relief came to the side door. I saw her face, through the glass.</i>',
      others: [
        ['Oona Niemi', 'One light comes up on the telephone before you have finished the word. She listens to it. Then she holds the receiver out to the microphone, with the lamp still red.'],
        ['Every loudspeaker', '“Nobody saw anything through that glass,” says Dag Nordin, on all six hundred. “I had a call at eleven o’clock, and I painted it. Both sides.”'],
      ],
      thought: ['Duty', 'The correction has been corrected.'],
      choices: [lamp],
    },
    late: {
      line: (s) =>
        '“Midnight. It’s only for the boats, and I’m gone by then, as a rule.” She looks along the desk at the second microphone, and moves it an inch, to where ' +
        (byHer(s) ? 'she' : 'you') +
        ' had it. “I’ll leave it up,” says Oona.',
      choices: [studio],
    },
    live: {
      line: (s) =>
        '“Never. I’m the engineer.” She says it the way you would give a room number. “They tell me I’ve a voice for the lifts. ' +
        (spoken(s)
          ? 'I’d never put one live word out of this room till tonight. And it wasn’t mine.”'
          : 'I’ve never put one live word out of this room. Eleven years, and not one word of it mine.”'),
      thought: ['Composure', 'Not one word. You have written “All correct” four thousand times, and that was not yours either.'],
      choices: [studio],
    },
    gala: {
      line: '“I was the junior. Seventeen. The senior went out with the strike, so I had the desk.” She moves the fader up a hair and back. “I recorded the set, I made the copy for the ballroom, and I went home. That’s an engineer’s night.”',
      thought: ['Instinct', 'That is how you would tell yours. A porter’s night: a door, a telephone, and bed.'],
      choices: [reply('“Play me the master of the Gala set.”', 'fader', (s) => !s.knows.reel), studio],
    },
    tin: {
      minutes: 1,
      learns: { exposed: true },
      cue: (s) => (s.knows.glove ? 'tape-glove' : 'tape'),
      direction: 'You put it down by her elbow. She has one side of her headphones to it before you have found the key. Two short. One long.',
      line: (s) =>
        s.knows.reel
          ? '“That’s Leon’s door,” says Oona. “The one with no wall. They’ve had it in every flat on four.” She winds it back for you, because she cannot leave a reel out. “You’ve heard the real one. What do you want with that?” You are not sure, you tell her. “It’s got a nice long tail on it,” says Oona, who is fair. “You waited.”'
          : '“That’s not it,” says Oona. She says it at once, the way you would tell somebody they had a wrong number. “That’s Leon’s door. And that’s a man. And there’s no piano under it.” You ask her what there would be a piano under. She opens her mouth, and looks at the fader, and shuts it again.',
      thought: (s) =>
        s.knows.reel
          ? ['Attention', 'She is an engineer, not an editor. That was a compliment.']
          : ['Instinct', 'Say nothing. Let her hear what she has just said.'],
      choices: [reply('“Play me the one with the piano.”', 'fader', (s) => !s.knows.reel && !s.visited('fader')), studio],
    },
    fader: {
      minutes: 1,
      direction: 'Her hand stops on the fader.',
      line: '“There’s nothing on the master that isn’t on the copy.” A pause, exactly one bar long. “It’s on the shelf by the door. Thread it yourself, your hands are steadier than they look. I’ll ride the fader.”',
      thought: ['Instinct', 'She said that too quickly, and then she offered to help. In that order.'],
      choices: [studio],
    },
    cut: {
      minutes: 1,
      entry: 'Oona Niemi heard the knock in her headphones on Gala night. Told to make the broadcast copy, she ended it a bar early and laid the call sign over the join. It is the only cut she has ever made.',
      direction: 'She takes the headphones from round her neck and puts them down on the desk. You have the impression that she does not do that.',
      line: '“Because I heard it. In the cans. Two short and one long, right on the microphone, and Ida stopping.” She looks at the deck, not at you. “Mr Lilja wanted a copy for the ballroom by midnight. I was seventeen, and I know what a knock is. So I ended it a bar early, and laid the call sign over the join so nobody would hear the edge.” She plays the three notes on the little organ. “It’s the only cut I’ve ever made. I kept the master. I’ve played the copy every night since.”',
      thoughts: [
        ['Memory', 'Three notes, and no fourth. They have gone out at the end of every night, and you never once heard that they were waiting.'],
        ['Duty', 'She kept the master. A junior on a desk kept the one thing that could show it, and played the other for eleven years, as ordered.'],
      ],
      choices: [reply('“Don’t play the notices tonight.”', 'silence', silenceable), studio],
    },
    silence: {
      facts: { eleven: 'silence' },
      entry: 'Oona Niemi will not play the notices at eleven tonight. Three notes, and nothing. It is the first night in eleven years without them.',
      direction: 'She lifts the standing orders off the deck, turns the reel over once in her hands, and lays it face down on the desk.',
      line: '“That’s not an engineer’s decision.” She does not put it back. “Eleven o’clock, then. Three notes, and nothing. Let them all stand there with a hand in the air and see what they do with it.”',
      thought: ['Duty', 'A notice not read is a notice not given. For one night nobody in this building will be told anything.'],
      choices: [studio],
    },
    yours: {
      direction: 'She puts a hand flat over the microphone, as if it might have heard.',
      line: (s) =>
        s.facts.eleven === 'live'
          ? '“You heard it.” She keeps the hand where it is. “I told them the lift on eight sticks, and the pool’s too hot, and that the side door has a bolt like any other door. I don’t know if those are notices. Nobody stopped me.”'
          : read(s)
            ? '“Mine.” She says it to the microphone. “Tomorrow, then. I’d not have liked to follow ' +
              (byHer(s) ? 'her' : 'you') +
              '.” She pulls a pad towards her. “I don’t know yet what a building wants telling.”'
            : s.minutes() < eleven && !s.facts.reader
              ? '“Mine.” She says it to the microphone. Then she looks at the clock over the glass. “At eleven. That’s minutes.” She pulls a pad towards her. “I’ll write them down first. I don’t know yet what a building wants telling.”'
              : '“Mine.” She says it to the microphone. “I’ve a voice for the lifts.” Then, to you: “Tomorrow, then. I’ll write them down first, and read them through. I don’t know yet what a building wants telling.”',
      thought: (s) =>
        s.facts.eleven === 'live'
          ? ['Instinct', 'A bolt like any other door. Half the building heard that, and the other half will be told it by the first half.']
          : ['Composure', 'Neither do you. You have both been told, for eleven years.'],
      choices: [studio],
    },
    blank: {
      line: '“Then there’s nothing down the telephone tomorrow, and Magnus stands there with the pencil up.” She does not sound angry. She sounds like somebody checking a level. “I’ll keep the reel. Somebody should know what was said.”',
      thought: ['Observation', 'She has put the taped box back on the shelf, label out, where she can see it from the chair.'],
      choices: [studio],
    },
  },
}

// The Foley Room, floor 10. Floor 8's order is kept here, by two people who
// are proud of it. Leon does not talk while the gravel is live; Ada talks for both.
const gravel = reply('“Something else.”', 'hub')
const occupied = (s) => s.facts.occupancy
const ada = {
  id: 'ada',
  role: 'Foley artist',
  title: 'Footsteps behind empty doors',
  at: [345, 335, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Ada Wik and Leon Strand work the Foley Room on ten. They make the building sound lived in.',
      direction:
        'A woman at a tray of gravel on a stand, with half a coconut shell in each hand. A man in headphones holds a boom pole over her. Neither of them looks round.',
      line: '“Shh.” She walks the shells across the gravel, four slow steps, a turn, and stops. The man in the headphones raises his thumb. “8C, going to the window. Widower. Slippers. Insomnia. Listen to the turn.”',
      thought: (s) =>
        s.knows.speaker
          ? ['Attention', 'Eight C. The bare room in East Hall, with the loudspeaker on the floor. You are standing at the other end of the wire.']
          : ['Attention', 'You know that turn. East Hall on eight, on the round, at about this time every night. You took it for a man who could not sleep.'],
      choices: [reply('“Who is 8C?”', 'widower'), reply('“Who is it for?”', 'cues')],
    },
    hub: {
      line: (s) =>
        s.facts.occupancy === 'struck' && !s.visited('quiet')
          ? 'The shells are face down in the gravel. Leon has stood the boom pole on its end, like a man waiting for a tram.'
          : s.facts.occupancy === 'asked' && !s.visited('asked')
            ? '“Leon says you’ve written on our sheet.”'
            : '“Go on. Quietly.”',
      choices: [
        reply('“Who is 8C?”', 'widower', (s) => !s.visited('widower')),
        reply('“Who is it for?”', 'cues', (s) => !s.visited('cues')),
        reply('“Whose order is it?”', 'whose', (s) => s.visited('cues') && !s.visited('whose')),
        reply('“Somebody walks over the lobby at night. Window to door.”', 'overhead', (s) => !s.visited('overhead') && !occupied(s)),
        reply('“The Night Manager. It’s me.”', 'sitter', (s) => s.knows.ownWalk && !s.visited('sitter')),
        reply('“I’ve struck the order.”', 'quiet', (s) => s.facts.occupancy === 'struck' && !s.visited('quiet')),
        reply('“Footsteps on request, from now on.”', 'asked', (s) => s.facts.occupancy === 'asked' && !s.visited('asked')),
        { text: 'Leave them to the gravel', leave: true },
      ],
    },
    widower: {
      line: '“Nobody. 8C’s been empty since before we came. But he paces, so the flats either side sleep.”',
      others: [
        ['Leon Strand', '“People sleep better with somebody awake upstairs,” says the man with the boom, from under his headphones. He does not look down.'],
        ['Ada Wik', '“That’s Leon. He does the thumbs.”'],
      ],
      thought: ['Instinct', 'Forty-one flats have somebody in them. Every one of them has a neighbour who is a tray of gravel.'],
      choices: [reply('“Who is it for?”', 'cues', (s) => !s.visited('cues')), gravel],
    },
    cues: {
      minutes: 1,
      learns: { occupancy: true },
      entry: 'Five hundred and fifty-nine empty flats have a tenant with a gait, made in the Foley Room on ten. It is on Ada and Leon’s cue sheet as a standing order: Maintain the appearance of occupancy.',
      direction: 'She points with her chin at a clipboard on the desk.',
      line: '“The building. It’s on the cue sheet. <i>Maintain the appearance of occupancy.</i> It was on there when we came.” She sets the shells down in the gravel, cut side up. “Five hundred and fifty-nine flats, and every one with somebody in it, by the sound. We’ve given them all a walk.”',
      thought: ['Arithmetic', 'Six hundred flats. Forty-one let. Five hundred and fifty-nine of them walked in by two people, with a tray of gravel and a thumb.'],
      choices: [reply('“Whose order is it?”', 'whose'), gravel],
    },
    whose: {
      line: '“The management’s. Whoever that is now.” She shrugs. “The cheques come from a bank. We came after, Mr Vale. We don’t know what it was like before, only what it’s meant to sound like.”',
      thought: (s) =>
        s.knows.post
          ? ['Duty', 'The management. Since 08:14 the morning after, that has been you. You have been paying for your own footsteps.']
          : ['Instinct', 'Somebody wrote “appearance” on that sheet and meant it. These two read “occupancy”.'],
      choices: [gravel],
    },
    overhead: {
      minutes: 1,
      learns: { pacing: true },
      entry: 'The footsteps the staff take for the Night Manager, over the lobby at night, are Ada Wik in a tray of gravel. Thirty-one steps, window to door, and a cough at the door.',
      direction: 'She lights up. You have asked about the one she is proudest of.',
      line: '“The Night Manager.” She lifts the shells to show you, and stops herself. “Thirty-one steps, window to door, and a cough at the door. He’s my best. Leon wanted him in boots. I said a man like that wears shoes he’s had resoled.”',
      thought: ['Composure', 'You have looked up at that cough for eleven years. Twice you have straightened your tie.'],
      choices: [gravel],
    },
    sitter: {
      morale: 1,
      direction: 'She goes as red as her hair.',
      line: (s) =>
        '“He wasn’t to tell you that.” Then she looks at your shoes, the way a painter might look at somebody who has come in to sit. “You’ve slowed up,” says Ada Wik. “On the turn, at the window. ' +
        (s.facts.occupancy ? 'I’d have had to do you again.”' : 'I’ll have to do you again.”') +
        ' She taps it out for herself with two fingers on the rim of the tray, and coughs, very quietly, at the end. “I did say,” she says. “You’re my best.”',
      thought: ['Composure', 'You have been called a number of things in eleven years. That was never one of them.'],
      choices: [gravel],
    },
    quiet: {
      line: '“Five hundred and fifty-nine flats, and you’ve emptied them with a pencil.” She is not angry. She sounds like somebody who has put down something heavy and does not know yet what to do with her arms. “We’ll hear the building now. I don’t think either of us ever has.”',
      thought: ['Attention', 'Leon has taken his headphones off, and is listening to the room without them.'],
      choices: [gravel],
    },
    asked: {
      line: '“On request.” She tries it out in her mouth. “Somebody rings down and says they can’t sleep, and we send them a widower in slippers.”',
      others: [['Leon Strand', '“We’ll want a telephone,” says Leon. And then, after a moment: “I’ve never been asked for anything.”']],
      thought: ['Composure', 'Neither of them has looked so pleased since you came in. A sound somebody asked for is a different thing to make.'],
      choices: [gravel],
    },
  },
}

// The other half of the Foley Room. Leon Strand listens for a living, and has
// had the porter's walk on a shelf for eleven years. The two of them will make
// any sound they are asked for, if they are told whose it is: so to have a
// knock made, he has to remember one, and then he has to do it himself.
const oneEar = reply('“Something else.”', 'hub')
const recorder = (s) => s.has('recorder')
const adaWik = 'Ada Wik'
const leonStrand = 'Leon Strand'
// The box is on the shelf behind him. He is asked about it once.
const lookedUp = (s) => s.knows.pacing || s.met('cues', 'list')
const aKnock = reply('“Could you make me a knock?”', 'ask', (s) => !s.facts.knock && !s.visited('ask'))
const leon = {
  id: 'leon',
  role: 'Recordist',
  title: 'Room tone',
  at: [436, 385, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Leon Strand records whatever Ada Wik does to the gravel. He knew who I was before he looked up. He has had my walk on a shelf for eleven years.',
      direction: (s) =>
        s.facts.occupancy === 'struck'
          ? 'The man with the boom pole has stood it on its end, and has his headphones round his neck. He is listening to your feet.'
          : 'The man with the boom pole holds up one finger, and you stop where you are. He listens to you stop.',
      line: (s) =>
        s.wearing('skates')
          ? '“Steel,” he says, and shuts his eyes. “On a sprung floor. Oh, don’t move.” He gets a good five seconds of you not moving. “You’re the porter, though. It’s the same walk. It’s only sharper.”'
          : s.wearing('orchard-boots')
            ? '“Rubber,” he says. “And not yours. You’re walking about in the middle of them.” He has not looked up. “You’re the porter. You put your left foot down as if it was somebody else’s turn.”'
            : '“Size nine,” he says. “Resoled four times, and there’s a nail coming through on the left.” He has not looked up. “You’re the porter.”',
      thought: (s) =>
        s.wearing('shoes')
          ? ['Observation', 'You look. There is a nail coming through on the left.']
          : ['Observation', 'You have never met this man in your life, and he is right about your left foot.'],
      choices: [reply('“Have we met?”', 'shoes'), reply('“What are you listening to?”', 'tone')],
    },
    hub: {
      line: (s) =>
        s.facts.occupancy === 'struck'
          ? s.visited('quiet')
            ? '“Go on,” says Leon Strand. He is listening to you with both ears. He does not seem to be used to it.'
            : '“Loud, isn’t it,” says Leon Strand. He means the quiet.'
          : s.facts.occupancy === 'asked' && !s.visited('rung')
            ? '“It’s rung,” says Leon Strand. He says it as you might report a sighting.'
            : 'One side of the headphones comes off his ear. It is as much of him as you are going to get.',
      choices: [
        reply('“What are you listening to?”', 'tone', (s) => !s.visited('tone')),
        reply('“Somebody walks over the lobby at night. What do you put him on?”', 'lobby', (s) => lookedUp(s) && s.visited('tone') && !s.visited('lobby')),
        reply('“What else is on that tape?”', 'breath', (s) => s.visited('lobby') && !s.visited('breath')),
        reply('“Who told you people sleep better with somebody awake upstairs?”', 'awake', (s) => s.met('ada', 'widower') && !s.visited('awake')),
        reply('“What can you hear?”', 'quiet', (s) => s.facts.occupancy === 'struck' && !s.visited('quiet')),
        reply('“Who has?”', 'rung', (s) => s.facts.occupancy === 'asked' && !s.visited('rung')),
        aKnock,
        reply('“About that knock.”', 'whose', (s) => s.visited('ask') && !s.facts.knock),
        reply('“I want something else on the label.”', 'relabel', (s) => s.facts.knock === 'forged' && recorder(s) && !s.met('oona', 'knocks')),
        reply('“I played it to her.”', 'played', (s) => s.met('signe', 'tape') && !s.visited('played')),
        { text: 'Leave him to the quiet', leave: true },
      ],
    },
    shoes: {
      line: '“No.” He seems surprised to be asked. “I’ve <i>had</i> you, that’s all. It all comes up the lift shaft. You’re on the stairs at ten past. You’re on the marble at a quarter to.” He thinks about you. “You slow down outside the Jazz Bar. You don’t stop. It’s four steps, and then you pick up again.”',
      thought: (s) =>
        s.knows.selmaAnswered
          ? ['Memory', 'Then she will have heard it too. She has a better ear than he has, and she knew whose feet they were.']
          : ['Memory', 'You have never once slowed down outside the Jazz Bar. You would have noticed.'],
      choices: [reply('“What are you listening to?”', 'tone', (s) => !s.visited('tone')), oneEar],
    },
    tone: {
      minutes: 1,
      line: '“Nothing,” says Leon. He means it as an answer. “Room tone. You go into an empty flat, and you stand still, and you record that for a minute. Then you’ve something to put the footsteps <i>on</i>.” He nods along a wall of boxes. “Five hundred and fifty-nine, and no two alike. There’s one on eight, somebody’s been happy in it.”',
      others: [
        [adaWik, '“That’s the radiator,” she says, without missing a step.'],
        [leonStrand, '“It’s the radiator,” he agrees. “And somebody’s been happy in it.”'],
      ],
      thought: ['Attention', 'You try it. There is a lamp, and a tray of gravel, and a man breathing through his mouth. The man is you.'],
      choices: [
        reply('“Somebody walks over the lobby at night. What do you put him on?”', 'lobby', (s) => lookedUp(s) && !s.visited('lobby')),
        oneEar,
      ],
    },
    lobby: {
      minutes: 2,
      learns: { ownWalk: true },
      entry: 'The Night Manager’s footsteps over the lobby are mine. In their first winter Leon Strand let a microphone down the lift shaft to record the lobby with nobody in it, and there was a man in it.',
      direction: 'He looks at Ada. Ada looks at the gravel.',
      line: '“Himself,” says Leon, in the end. “First winter we were here. I wanted the lobby with nobody in it, to put a Night Manager on. Gone half past eleven, I let a microphone down the lift shaft, on forty yards of wire. And there was a man in it. Window to door. Thirty-one steps, and he’d cough, and go back.” He turns his hand over. “I couldn’t get him out. So I gave him to Ada, and she put him upstairs.”',
      thoughts: [
        ['Arithmetic', 'Thirty-one. You do not have to go down and count it. From the window to the side door is thirty-one.'],
        ['Composure', 'You have looked up at that cough for eleven years. Twice you have straightened your tie at it.'],
      ],
      thought: (s) =>
        s.knows.post
          ? ['Duty', 'The Night Manager walks over the lobby at night. The Night Manager is you. For once the paperwork and the ceiling agree.']
          : null,
      choices: [reply('“What else is on that tape?”', 'breath'), oneEar],
    },
    breath: {
      minutes: 1,
      learns: { breath: true },
      entry: 'Every night that first winter, just before the bell, I stood at the side door and held my breath. Leon Strand has it on tape. He has always wanted to ask me what I was listening for.',
      direction: 'There is a box at his elbow marked <i>LOBBY, FIRST WINTER</i>. He laces it up without looking, and holds one side of the headphones to your ear.',
      line: 'Thirty-one steps, and a cough. Then nothing: no steps, no cloth, no breath. It goes on for nineteen seconds. Then a bell, a long way up, and somebody running for a lift. “I thought the tape had stopped,” says Leon. “It hadn’t. That’s you, at that door, not breathing. So I went back the next night. Seventeen. Night after, twenty-two.” He takes the headphones back. “I’ve always wanted to ask you what you were listening for.”',
      thought: ['Memory', 'Two short. One long.'],
      choices: [reply('“A knock.”', 'listening'), reply('Say nothing.', 'unsaid')],
    },
    listening: {
      line: '“Did it come?” No, you tell him. Not again. He nods, slowly, the way he does at the end of a good take. “No,” says Leon Strand. “I’d have it.”',
      thought: ['Composure', 'It is a strange thing to be comforted by. He would have it. You did not miss it.'],
      choices: [aKnock, oneEar],
    },
    unsaid: {
      line: 'You say nothing. It goes on for some time. He has his head on one side, and an expression you have only seen on people looking at the sea. “That’s it,” says Leon, very softly. “That’s the one. That’s exactly how it goes.”',
      choices: [aKnock, oneEar],
    },
    awake: {
      line: '“Nobody told me.” He watches the gravel. “There was a man over us, when I was small. I never met him. He’d be up and down till it got light, up and down, and I slept like a stone.” The thumb comes up, and goes down again. “Then he moved out. I was nineteen before I had another whole night. So I thought, well. I’ll do nights.”',
      thought: ['Duty', 'Somebody awake, so that somebody else need not be. That is your post he is describing. He makes it sound like a kindness.'],
      choices: [oneEar],
    },
    quiet: {
      line: '“Forty-one flats,” says Leon. “There’s a tap, on four. There’s somebody on eight laughing, I don’t know what at. It’s hardly anything.” He listens to hardly anything. “It’s all in time, though. That’s what gets me. All those years, and we never once got it all in time.”',
      choices: [oneEar],
    },
    rung: {
      line: '“Woman on eight. She’s had a widower next door for years, she says, and tonight he’s stopped, and is he all right.”',
      others: [
        [adaWik, '“I said he’d gone to his daughter’s.”'],
        [leonStrand, '“And could she have him back,” says Leon. “She’s not greedy. She says Thursdays would do.”'],
      ],
      thought: ['Composure', 'Somebody in this building has picked up a telephone to ask after a tray of gravel.'],
      choices: [oneEar],
    },
    ask: {
      minutes: 1,
      speaker: adaWik,
      direction: (s) =>
        s.facts.occupancy === 'struck'
          ? 'Ada’s hands stop moving on the rim of the tray.'
          : 'Ada stops, with one shell in the air. You have the impression that nobody has ever managed that before.',
      line: '“We can make anything,” says Ada. “Whose?”',
      others: [[leonStrand, '“On what?” He has said it in the same breath.']],
      thought: (s) =>
        s.knows.reel
          ? ['Attention', 'There is a real one on Oona Niemi’s shelf, forty feet from here. You have heard it. You are asking anyway.']
          : ['Instinct', 'You came in to ask for a noise. They are asking you for a person.'],
      choices: [reply('“A woman’s. On the side door in the lobby.”', 'whose'), reply('“Does it matter? A knock.”', 'any'), oneEar],
    },
    any: {
      speaker: adaWik,
      line: '“It’s the only thing that does,” says Ada. She raps on the rim of the tray for you. Landlord. Child. Police. Somebody who has lost a key, and lives there. “That’s four people,” says Ada. “Which of them’s at your door?”',
      thought: ['Attention', 'She is very good. You looked round for the child.'],
      choices: [reply('“None of those. A woman, on the side door in the lobby.”', 'whose'), oneEar],
    },
    whose: {
      line: '“What’s the door?” says Leon. Wood, you tell him, with wired glass in the top of it, painted over. “Both sides?” Both sides. “It’s dead, then, the glass. It won’t ring. Good.” He has shut his eyes to build it. “Stone floor, your side. Cold, hers. And how far off are you?”',
      choices: [reply('“At the desk.”', 'desk'), reply('“About a foot.”', 'foot')],
    },
    desk: {
      line: '“Ten feet of marble, then,” says Leon. He looks across at the tray.',
      others: [
        [adaWik, 'She reaches underneath and raps once on the leg of it, and it is exactly what you would have heard from the desk: a small, dry, reasonable noise. It might have been a pipe. You hear yourself say that it was nearer than that.'],
        [leonStrand, '“Yes,” says Leon. “I thought it might be.”'],
      ],
      thought: ['Instinct', 'He had built you somewhere to have been. You could have stopped there. You very nearly did.'],
      choices: [reply('“About a foot.”', 'foot')],
    },
    foot: {
      line: '“A foot,” says Leon. He does not say anything else about it. “Then there’s your coat in it as well, and you, breathing.”',
      others: [
        [adaWik, '“Or not breathing,” she says, to the gravel.'],
        [leonStrand, '“And there’s her hand,” says Leon. “What has she got on her hand?”'],
      ],
      choices: [
        {
          text: 'You were a foot away. What did she have on her hand?',
          to: 'glove',
          check: {
            id: 'glove',
            stat: 'morale',
            difficulty: 12,
            miss: 'vague',
            voice: 'Memory',
            mods: [
              [+2, 'You have heard it on the master', (s) => s.knows.reel],
              [+1, 'Nineteen seconds, every night for a winter', (s) => s.knows.breath],
              [+1, 'You have the badge that was in the flap', (s) => s.has('bent-badge')],
            ],
          },
        },
      ],
    },
    glove: {
      result: 'glove',
      learns: { glove: true },
      entry: 'Signe Lindholm took her glove off for the last knock. I had not remembered that until I had to tell somebody how to make it.',
      direction: 'A glove, you say. And then: no.',
      line: 'A glove for the two short ones. Wool, and wet, and hardly a sound at all. Then a gap, a shade longer than there ought to have been, and the long one was bone. “She’d taken it off,” you say. Nobody says anything. Ada has picked one stone out of the tray, and is looking at it. “She thought I hadn’t heard.”',
      thought: ['Memory', 'You have counted three knocks for eleven years. You have never once counted the glove.'],
      choices: [reply('“Can you make that?”', 'made')],
    },
    vague: {
      result: 'glove',
      direction: 'It was cold. A glove, you suppose.',
      line: '“You suppose,” says Leon. He is not unkind about it. He writes <i>glove</i> on the box, and after it he puts a question mark. It is the question mark you keep looking at.',
      thought: ['Memory', 'There was something about the last one. It was not like the other two. You have it here somewhere. You have had it here for eleven years.'],
      choices: [reply('“Can you make that?”', 'made')],
    },
    made: {
      speaker: adaWik,
      line: (s) =>
        '“I can make it,” says Ada. ' +
        (s.facts.occupancy === 'struck' ? 'Her hands stay where they are.' : 'She sets the shells down in the gravel, and does not pick anything else up.') +
        ' “I can’t do <i>her</i>, though. I’ve not met her. I do widowers. I do a dog.” She looks across the floor, to where a brown door hangs in a frame with no wall round it. “You’ve met her. You do it.”',
      thought: ['Instinct', 'No.'],
      choices: [reply('“I was on the other side.”', 'wrong'), reply('Go to the door.', 'door')],
    },
    wrong: {
      after: 'made',
      speaker: adaWik,
      line: '“It hasn’t got sides,” says Ada. “It’s a door in a frame. We walk round it for our tea.”',
      others: [[leonStrand, '“It’s got one he’s not been on,” says Leon.']],
      choices: [reply('Go to the door.', 'door')],
    },
    // The three of them cross the floor for this, and nothing else goes on
    // until it is done (npcs/foley.js).
    door: {
      after: 'door',
      facts: { door: 'set' },
      aside: true,
      direction: 'You go to it. Leon comes round the end of the tray after you with the pole upright, and lets the microphone down beside your shoulder. Behind you, Ada has taken her hands off everything that makes a noise.',
      line: '“You’ve just got here,” says Leon. “You’re cold. You’ve come a fair way, and you’ve been told to come, and you know there’s somebody in.” He thinks about it. “You’re not angry yet. You think it’s a mistake.”',
      thought: ['Duty', 'You have never stood on this side of a door in this building without having the key to it.'],
      choices: [reply('Knock.', 'rap')],
    },
    rap: {
      after: 'waited',
      minutes: 1,
      facts: { door: 'rapped' },
      aside: true,
      cue: (s) => (s.knows.glove ? 'glove' : 'rap'),
      direction: (s) =>
        s.knows.glove
          ? 'Ada has found you a wool glove, and run it under the tap. Two short. You pull it off with your teeth. One long.'
          : 'Ada has found you a wool glove. Two short. One long.',
      line: 'Leon holds up the flat of his hand, which means wait. So you wait. It is an ordinary brown door. You find that you are looking at the place where the bolt would be. “How long did she give it?” says Leon, hardly moving his lips. You do not know. You did not look at the clock. “Then give it till you can’t stand it,” says Leon.',
      choices: [reply('Wait.', 'waited')],
    },
    waited: {
      after: 'label',
      learns: { knocked: true },
      facts: { door: 'taken' },
      aside: true,
      entry: 'I knocked on a door in the Foley Room, two short and one long, and nobody opened it. Leon Strand has it on tape.',
      line: 'It is a long time to look at a door. You can hear the lamp. You can hear your coat. After a while you notice that you have leaned in, to find out whether anybody is breathing on the other side of it. Then Leon’s thumb goes up. He does not look pleased with himself. “Got it,” he says.',
      thought: (s) =>
        s.knows.breath
          ? ['Arithmetic', 'Longer than nineteen seconds. You have only ever done the one half of this.']
          : ['Memory', 'So that is what it was like.'],
      choices: [reply('“What happens now?”', 'label')],
    },
    label: {
      after: 'label',
      direction: 'He runs it off onto a small reel, and shuts the reel into a field recorder with a strap on it. There is a strip of white tape across the lid. He takes the cap off a pen.',
      line: '“They’re nothing without a label,” says Leon. “That’s a door. That could be anybody’s door.” He holds the pen over the tape. “What do I put?”',
      thought: (s) =>
        s.knows.reel
          ? ['Duty', 'The real one has a label already, in Oona Niemi’s hand. This is something else. Say what it is.']
          : ['Arithmetic', '<i>Side door. 23:40.</i> It would be one more proof than you have got. There are people in this building who would never know.'],
      choices: [
        reply('“Side door. Twenty to midnight.”', 'forged', (s) => !s.knows.reel),
        reply('“Foley. Elias Vale. A door.”', 'honest'),
        reply('“Nothing. Keep it here.”', 'left'),
      ],
    },
    // He can come back and have it changed, so none of these is final.
    forged: {
      give: 'recorder',
      facts: { knock: 'forged' },
      aside: true,
      entry: 'I have a knock on tape. The label says SIDE DOOR, 23:40. It was made on ten, tonight, and the hand is mine.',
      line: 'He writes it. He has a very clear hand. <i>SIDE DOOR. 23:40.</i> He looks at it, and then at you, and puts the cap back on the pen. “It’s a good one,” says Leon Strand. “That’s what I’d worry about.”',
      thought: ['Arithmetic', 'One more than you had. It comes out. You would sooner it had not come out quite so easily.'],
      choices: [oneEar],
    },
    honest: {
      give: 'recorder',
      facts: { knock: 'honest' },
      aside: true,
      morale: 1,
      entry: 'I have a knock on tape, and the label says who made it. Leon Strand says I ought to play it to somebody.',
      line: 'He writes it. <i>FOLEY. E. VALE. A DOOR.</i> And under that, smaller, <i>take one</i>. “Nobody’s ever asked for their name on it,” says Leon. He blows on the ink. “You’ll want to play that to somebody.” Who to, you ask him. “Whoever you were,” says Leon Strand, “just then.”',
      thought: ['Composure', 'It is worth nothing at all as evidence. You find that you can put it on your shoulder quite easily.'],
      choices: [oneEar],
    },
    left: {
      facts: { knock: 'left' },
      aside: true,
      entry: 'I left the knock with Leon Strand. He has shelved it beside a box marked LOBBY, FIRST WINTER.',
      line: '“It’ll want shelving, then,” says Leon. He writes a number on it, looks along the wall for a space, and makes one, beside a box marked <i>LOBBY, FIRST WINTER</i>. “There,” he says. “Company for it.”',
      thought: (s) =>
        s.knows.breath
          ? ['Duty', 'Two boxes, side by side. In one of them a man is listening for a knock. The other one is the knock.']
          : ['Observation', 'He has set it exactly square, and left his hand on it for a moment longer than anybody leaves a hand on a box.'],
      choices: [oneEar],
    },
    relabel: {
      facts: { knock: 'honest' },
      aside: true,
      morale: 1,
      entry: 'I had Leon Strand change the label. It says FOLEY on it now, and my name.',
      line: '“Give it here, then,” says Leon. He gets a thumbnail under the strip of tape, and it comes away clean, all in one piece. “I didn’t press it down,” says Leon Strand. <i>FOLEY. E. VALE. A DOOR.</i>',
      thought: ['Composure', 'He had the pen in his hand already. You wonder how long he was going to give you.'],
      choices: [oneEar],
    },
    played: {
      morale: 1,
      speaker: adaWik,
      line: '“What did she do?” says Ada, before he can. “We never hear. They go into a wall, and that’s the last we know of them.” She listened to it, you tell them. Right to the end. Neither of them says anything for a moment.',
      others: [[leonStrand, '“To the end,” says Leon Strand, and writes it on the box.']],
      choices: [oneEar],
    },
  },
}

// The Panorama, floor 6. The last waiter. Ida left word with him, and he
// keeps every table in the building laid, the owners' on twelve among them.
const tray = reply('“Something else.”', 'hub')
const unveiled = (s) => ['struck', 'tables'].includes(s.facts.view)
const rolf = {
  id: 'rolf',
  role: 'Waiter',
  title: 'Table nine',
  at: [345, 270, 0],
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Rolf Ekström is the last waiter in the Panorama on six. Ida left word with him: if her brother came, he was to say the tea is on the boat.',
      direction:
        'A waiter in a white jacket, with a silver tray. He has been clearing table nine by the window: one cup drunk to the bottom, and one full, with a skin on it.',
      line: '“Mr Vale.” He does not seem surprised. “Miss Vale left word. If her brother came, I was to say the tea is on the boat.”',
      choices: [reply('“What does that mean?”', 'tea'), reply('“She was here tonight?”', 'here')],
    },
    hub: {
      line: (s) => (unveiled(s) && !s.visited('harbour') ? '“The window, sir.” He has not stopped looking at it.' : '“Sir?”'),
      choices: [
        reply('“What does that mean, the tea is on the boat?”', 'tea', (s) => !s.visited('tea')),
        reply('“She was here tonight?”', 'here', (s) => !s.visited('here')),
        reply('“Every year?”', 'years', (s) => s.visited('here') && !s.visited('years')),
        reply('“Who else do you lay for?”', 'tables', (s) => !s.visited('tables')),
        reply('“The ferry in the window.”', 'ferry', (s) => s.knows.projection && !unveiled(s) && !s.visited('ferry')),
        reply('“The window.”', 'harbour', (s) => unveiled(s) && !s.visited('harbour')),
        reply('“What is it, Rolf?”', 'breakfast', (s) => invited(s) && !s.facts.breakfast),
        { text: 'Leave him to the tables', leave: true },
      ],
    },
    tea: {
      line: '“I didn’t ask, sir. A waiter doesn’t.” He lifts the full cup onto his tray without a ripple. “But she didn’t go down to the hut tonight, the way she does. She finished her cup, and went to the lift, and pressed four.”',
      thought: (s) =>
        s.has('tickets')
          ? ['Instinct', 'Four. Home, and the piano, and two tickets in it. She went down to leave them where you would look.']
          : ['Instinct', 'Four. Home. Whatever she left there, she left it for you.'],
      choices: [reply('“She was here tonight?”', 'here', (s) => !s.visited('here')), tray],
    },
    here: {
      line: '“At ten, as every year. Table nine, for two.” He nods at the reserved card. “She drinks one cup, and leaves the other.”',
      thought: ['Memory', 'The night of the Gala. Every year she has sat up here, and every year you were at the desk, six floors down, not looking up.'],
      choices: [reply('“Every year?”', 'years'), tray],
    },
    years: {
      learns: { anniversary: true },
      entry: 'Every year on the night of the Gala Ida has kept table nine in the Panorama, drunk one cup and left the other, and then cashed two ferry tickets in at the hut. Once she got as far as the gangway.',
      line: '“Eleven, with tonight. One cup. Then she goes down to the quay and cashes two tickets in at the hut, and I put a tick on the card.” He straightens it. “Once she got as far as the gangway. The man at the hut told me.”',
      thought: [
        'Composure',
        'Two tickets, every year, cashed in at the hut. She has been buying your passage for eleven years and losing her nerve for both of you.',
      ],
      choices: [tray],
    },
    tables: {
      learns: { tables: true },
      entry: 'Rolf Ekström keeps every table in the building laid, the owners’ table on twelve among them. It is Order 6: Tables to be kept laid. The view to be kept.',
      line: (s) =>
        (s.visited('breakfast')
          ? '“All of them, sir. Every table in the building.”'
          : '“All of them, sir. Here, and the owners’ on twelve. Twelve was laid for breakfast the morning after the Gala, and I have kept it laid.”') +
        ' He does not say for whom. “Order six. Tables to be kept laid. The view to be kept.”',
      thought: (s) =>
        s.knows.chair
          ? ['Observation', 'The owners’ table. You walked the length of it tonight. Every spoon on it was straight.']
          : ['Duty', 'The owners’ table. You have reported to the back of a chair at the head of it four thousand times, and never once wondered who polished the spoons.'],
      choices: [tray],
    },
    ferry: {
      line: '“Twenty to midnight. You can set the clocks by her.” He does not look round at it. “I know, sir. I have watched her cross four thousand times, and the water has never once come in. It is a good view. It was chosen.”',
      thought: ['Observation', 'He has always known. He kept it anyway, the way you keep a table laid.'],
      choices: [tray],
    },
    breakfast: {
      minutes: 1,
      direction: 'He has a clean napkin over his arm. He did not have one before.',
      line: (s) =>
        '“It is about the table on twelve, sir. ' +
        (s.facts.view === 'struck' && s.visited('harbour')
          ? 'I said that I would clear it.” He is careful not to look at your shoes. “It was laid for the owners, and I understand that is now you. Would you be wanting it first?”'
          : 'It has been laid for the owners since the morning after the Gala.” He is careful not to look at your shoes. “I understand that is now you. Would you be wanting it in the morning?”'),
      thought: ['Appetite', 'Breakfast. On twelve, with the silver. Say yes. Say kippers.'],
      choices: [
        reply('“For one, please.”', 'one'),
        reply('“Clear it.”', 'cleared'),
        reply('“Who would you give it to?”', 'nine'),
        notYet(reply('“Ask me tomorrow.”', 'hub')),
      ],
    },
    one: {
      facts: { breakfast: 'one' },
      lean: 'key',
      entry: 'Rolf Ekström will lay the owners’ table on twelve for one in the morning. I am the one.',
      line: '“For one, sir.” He takes out a pad and writes it down. “The chair at the head faces away from the hall. I could have it turned.” There is no need, you tell him. “No, sir,” says Rolf Ekström. “The other gentleman never minded.”',
      choices: [tray],
    },
    cleared: {
      facts: { breakfast: 'cleared' },
      lean: 'key',
      entry: 'I told Rolf Ekström to clear the owners’ table on twelve. He has kept it laid since the morning after the Gala.',
      line: '“Sir.” He folds the napkin in half, and in half again, and there does not seem to be anywhere to put it. “And the cruets, sir?” says Rolf Ekström.',
      choices: [tray],
    },
    nine: {
      facts: { breakfast: 'nine' },
      aside: true,
      morale: 1,
      entry: 'Rolf Ekström would give the owners’ breakfast to Ida, at table nine, by the window.',
      line: '“Miss Vale, sir.” He has not had to think. “She has never once sent anything back.” He looks at the napkin, and moves it to the other arm. “On nine, though. Not up there. It’s a better window.”',
      thought: ['Instinct', 'For two, he means. He has always laid that one for two.'],
      choices: [tray],
    },
    harbour: {
      line: (s) =>
        (s.facts.breakfast ? '' : s.facts.view === 'tables' ? '“The tables stay, then.” ' : '“Then I’ll clear twelve in the morning.” ') +
        'He stands at the glass with the tray against his chest. “It is smaller than the film. There is a woman on the quay, sir, sitting on a suitcase. I think she is early.”',
      thought: ['Composure', 'He has not looked out of that window in eleven years. Nobody has. It was never there to be looked out of.'],
      choices: [tray],
    },
  },
}

// The Indoor Beach, floor 6. Nina and Gustav were seven and nine in the night
// daycare on Gala night. They let a girl in through the parcel hatch, made her
// a peg, and swore each other to it at midnight. Nina does the talking.
const sand = reply('“Something else.”', 'hub')
const caught = (s) => s.visited('caught')
const nina = {
  id: 'nina',
  role: 'Grew up inside',
  title: 'A sea of their own',
  at: [430, 470, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A young woman in a yellow cap, braids down her back, throwing a striped beach ball across the sand to a young man in orange. They throw it the way other people breathe. When she sees you she holds on to it.',
      line: '“Evening, Mr Vale.” Too quickly, the way you say it to a teacher. Across the sand, Gustav lowers his hands.',
      thought: ['Instinct', 'They know who you are. They have known since they were small. That is not the face of somebody with nothing to tell.'],
      choices: [reply('“Throw it here.”', 'throw'), reply('“You two live here?”', 'sea')],
    },
    hub: {
      line: (s) =>
        s.visited('opened')
          ? 'Nina throws the ball to Gustav, and Gustav throws it back, and neither of them is watching you any more.'
          : caught(s)
            ? '“Mr Vale?” She has the ball under her arm, ready.'
            : '“Mr Vale?”',
      choices: [
        reply('“Throw it here.”', 'throw', (s) => !caught(s)),
        reply('“You two live here?”', 'sea', (s) => !s.visited('sea')),
        reply('“Were you in the building on the night of the Gala?”', 'gala', (s) => !s.visited('gala')),
        reply('“There’s a peg in the daycare. LIV, VISITING.”', 'liv', (s) => s.saw('pegs') && !s.visited('liv')),
        reply('“Nobody is being put out.”', 'nobody', (s) => s.visited('liv') && !s.visited('nobody')),
        reply('“Tell me about her.”', 'told', (s) => s.visited('nobody') && caught(s) && !s.visited('told')),
        reply('“Did she leave anything with you?”', 'token', (s) => s.visited('opened') && !s.visited('token')),
        reply('“What wants deciding?”', 'sky', (s) => invited(s) && !s.facts.sky),
        { text: 'Leave them to the ball', leave: true },
      ],
    },
    throw: {
      direction: 'Nina looks at Gustav. Gustav throws it, harder than he meant to, and shouts “Heads!” as it leaves his hands.',
      line: '“Gus!”',
      choices: [
        {
          text: 'Catch it.',
          to: 'caught',
          check: {
            id: 'ball',
            stat: 'health',
            difficulty: 9,
            miss: 'dropped',
            voice: 'Instinct',
            white: true,
            mods: [
              [+2, 'Nobody is being put out', (s) => s.visited('nobody')],
              [-1, 'Both hands full', (s) => !s.free()],
            ],
          },
        },
        reply('Let it go by.', 'past'),
      ],
    },
    caught: {
      result: 'ball',
      direction: 'You catch it against your chest in both hands, the way you take in a parcel. Gustav laughs, once, before he can stop himself.',
      line: '“He caught it.” Nina says it as if it settled something.',
      thought: ['Instinct', 'Eleven years of answering a bell on the first ring. Your hands still know what they are for.'],
      choices: [reply('Throw it back.', 'hub')],
    },
    dropped: {
      result: 'ball',
      direction: 'It hits you in the chest and weighs nothing, and you sit down in the sand anyway. Gustav runs to fetch it.',
      line: '“Sorry, Mr Vale.”',
      thought: ['Composure', 'A beach ball. Eleven years behind a desk, and a beach ball has put you on the ground in front of two people who are afraid of you.'],
      choices: [sand],
    },
    past: {
      direction: 'You let it go by. It rolls down to the water and floats there. Nobody fetches it.',
      line: '“Sorry, Mr Vale.”',
      thought: ['Duty', 'Correct. A porter does not play.'],
      choices: [sand],
    },
    sea: {
      line: '“We grew up inside.” Nina nods at the painted sky and the lamp in it. “Eighteen, and Gus is twenty. There’s a sea here. Why would we go to the other one?”',
      thought: ['Observation', 'Painted surf and a lamp for a moon. They have never been on a boat. Nobody born in this building has needed one.'],
      choices: [sand],
    },
    gala: {
      learns: { daycare: true },
      entry: (s) =>
        caught(s)
          ? 'Nina Holst and Gustav Eklund were in the night daycare on eight on the night of the Gala, seven and nine. They call it the best night of their lives. There was somebody else in it they will not talk about.'
          : 'Nina Holst and Gustav Eklund were in the night daycare on eight on the night of the Gala. They say they were asleep. They have had the answer ready for eleven years.',
      line: (s) =>
        caught(s)
          ? '“The best night of our lives.” Nina says it before Gustav can stop her. “Every grown-up in the building was outside, or downstairs, or dancing. Nobody came up to see if we were asleep. The organ went on till midnight.” “And then there was—” Gustav begins, and she stands on his foot.'
          : '“We were in the night daycare. On eight. Lights out at nine.” At once, as if she had been waiting to be asked. “We were asleep,” Gustav says. They say it in turns, like lines learned for a play.',
      thought: (s) =>
        caught(s)
          ? ['Observation', 'She stood on his foot. There was somebody else in that night, and she is not going to be the one who tells you.']
          : ['Instinct', 'Two people who have had the same answer ready for eleven years. Nobody who was asleep has an answer ready.'],
      choices: [sand],
    },
    liv: {
      direction: (s) =>
        caught(s)
          ? 'The ball slips out from under Nina’s arm and rolls down to the water. Nobody goes after it.'
          : 'Gustav stops where he is, at the edge of the water, and holds the ball against his chest.',
      line: '“Are you going to put us out?”',
      thought: ['Composure', 'She is eighteen. She asked it the way a seven-year-old asks, all at once, to get it over with.'],
      choices: [reply('“Nobody is being put out.”', 'nobody'), reply('“That depends what you tell me.”', 'see')],
    },
    see: {
      line: '“Then we were asleep.” Gustav turns his back, and throws the ball up at the painted sky, and catches it, and throws it again.',
      thought: ['Duty', 'Good. That is how a porter speaks to residents. That is exactly how.'],
      choices: [sand],
    },
    nobody: {
      line: (s) =>
        '“We swore.” Nina looks at Gustav, and he nods. “At midnight, in the hatch, both of us. We let a stranger in on strike night, and we were sure they’d put us out of the building. Mum and Dad and everybody.” ' +
        (caught(s) ? '“We still sort of are,” Gustav says.' : '“Catch it first,” Gustav says, and holds up the ball. It is not quite a joke.'),
      thought: ['Memory', 'Put out. On strike night the word meant a family on the pavement with its furniture. You wrote that word in the log yourself, more than once, that winter.'],
      choices: [
        reply('“Tell me about her.”', 'told', caught),
        reply('“Throw it, then.”', 'throw', (s) => !caught(s)),
        sand,
      ],
    },
    told: {
      learns: { peg: true },
      minutes: 2,
      entry:
        'Nina and Gustav let a girl called Liv in through the parcel hatch in the Side Gallery at twenty to twelve on Gala night, and made her a peg. Her mother was “at work, at the side door”. At ten to twelve she hired skates, no. 26. At midnight she went out through the hatch with her hands bare.',
      line: '“She was at the flap. Two red mittens on the brass, on tiptoe. We showed her the parcel hatch in the Side Gallery. It’s the right size for a hatbox, or for us. We made her a peg. LIV, VISITING, because she was. Her mum was at work, she said. At the side door. We took her up to see the ballroom and she checked her scarf, because that’s what you do at a ball. At ten to twelve she hired skates. Twenty-six. She could do a three-turn.” “At midnight the organ stopped and they came to put us to bed,” Gustav says, “and she went out through the hatch with her hands bare. She’d dropped one mitten in the hatch. We hung it on her peg, in case.”',
      thought: (s) =>
        s.met('signe', 'witness')
          ? ['Memory', 'Two hands on the letter flap, on tiptoe. You took the card through that flap. Two minutes later, two children were showing her the hatch.']
          : ['Instinct', 'At work, at the side door, at twenty to twelve on strike night. There was one person at the side door at twenty to twelve, and you were on the other side of it.'],
      choices: [reply('Say nothing for a moment.', 'asked')],
    },
    asked: {
      line: '“Was it wrong?” Nina asks. Gustav has the ball again, and is not throwing it.',
      choices: [
        reply('“It was the only door anybody opened that night.”', 'opened'),
        reply('“It was against every rule in the building.”', 'rules'),
      ],
    },
    opened: {
      morale: 1,
      line: '“Then we can stop swearing.” Nina takes the ball out of Gustav’s hands and throws it to the far end of the sand, and goes after it.',
      thought: ['Composure', 'Eleven years. They have been waiting for somebody from the desk to say it, and it turns out it was you.'],
      choices: [sand],
    },
    token: {
      give: 'token',
      entry: 'Liv gave Nina her cloakroom token to hold while she skated, and never came back for it. Nina wore it on a string for eleven years. She gave it to me: brass, a moth, 26.',
      direction: 'Nina looks at Gustav. Then she pulls a string out of her collar, and on the end of it a brass disc with a moth stamped on it and the number 26.',
      line: '“She gave it me to hold while she skated. You don’t skate with a ticket in your mitten.” She lifts the string over her head. “I was going to give it her back at bedtime. It’s a ticket. Somebody should use it.”',
      thought: ['Instinct', 'Eleven years on a string round a child’s neck, and then round a woman’s.'],
      choices: [sand],
    },
    sky: {
      minutes: 1,
      direction: 'They both start at once. When it has been sorted out, it is that the ball hits the sky.',
      line: '“Gus says the sky’s out,” says Nina. “I say it’s in.” “It’s <i>painted</i>,” says Gustav. “It’s a wall.” It has been going on since they were small. They look at you the way people look at a lift.',
      thought: ['Duty', 'They want a ruling.'],
      choices: [
        reply('“The sky is out.”', 'skyout'),
        reply('“The sky is in.”', 'skyin'),
        reply('“What have you been doing up to now?”', 'arguing'),
        notYet(reply('“I would have to look at it.”', 'hub')),
      ],
    },
    skyout: {
      facts: { sky: 'out' },
      lean: 'key',
      entry: 'I ruled that the sky on the Indoor Beach is out.',
      line: 'Gustav puts both arms up. Nina throws the ball at him, quite hard. “What about the lamp?” she says.',
      thought: ['Arithmetic', 'Eleven seconds.'],
      choices: [sand],
    },
    skyin: {
      facts: { sky: 'in' },
      lean: 'key',
      entry: 'I ruled that the sky on the Indoor Beach is in.',
      line: 'Nina throws the ball straight up at it, and catches it as it comes off a cloud. “What about the lamp?” says Gustav.',
      thought: ['Arithmetic', 'Eleven seconds.'],
      choices: [sand],
    },
    arguing: {
      facts: { sky: 'argued' },
      aside: true,
      entry: 'Nina and Gustav have been arguing for eleven years about whether the sky is in or out. They are going to go on.',
      line: '“Arguing,” says Nina. They think about it. “It’s quite good, actually,” says Gustav.',
      choices: [sand],
    },
    rules: {
      line: '“We know,” Nina says. “That’s why we swore.”',
      thought: ['Duty', 'Every rule. And you kept every one of them, that night, at the desk, while two children opened the building with a hatch.'],
      choices: [sand],
    },
  },
}
const gustav = {
  id: 'gustav',
  role: 'Grew up inside',
  title: 'Nina does the talking',
  at: [470, 468, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: 'A young man in orange, with red curls, spinning a beach ball on one finger.',
      line: (s) =>
        s.met('nina', 'told')
          ? '“I always thought she’d come back for the mitten.” He does not look at you. “You won’t tell anyone it was us?”'
          : '“Nina does the talking.” He spins the ball, and watches it instead of you.',
      choices: [{ text: 'Leave him to the ball', leave: true }],
    },
    hub: {
      line: (s) =>
        s.met('nina', 'opened')
          ? '“She’d be nineteen now.” He throws the ball to Nina without looking. “She could do a three-turn at eight.”'
          : s.met('nina', 'told')
            ? '“I always thought she’d come back for the mitten.”'
            : '“Nina does the talking.”',
      choices: [
        reply('“There’s nothing on her peg but a loop of wool.”', 'mitten', (s) => s.met('nina', 'told') && s.saw('pegs') && !s.visited('mitten')),
        { text: 'Leave him to the ball', leave: true },
      ],
    },
    mitten: {
      line: '“Gone?” He stops the ball. “Somebody took it in, then.” He spins it again. “I darned it. I was nine. Nina said you don’t send a guest home with a hole in her thumb, and then she went home without it anyway. I tied it on with the end of the wool.”',
      thought: (s) =>
        s.saw('mittens')
          ? ['Instinct', 'Somebody took it in. It is on the organ on fifty-four, holding down a key, with its pair.']
          : ['Observation', 'Orange wool. He is wearing the same orange now.'],
      choices: [{ text: 'Leave him to the ball', leave: true }],
    },
  },
}

// The Black Swan, floor 54. Petra signed skates no. 26 out at ten to twelve on
// Gala night, to a girl who was not a tenant or a guest. Her grandmother Edith
// played the organ to keep the children in, counted four at midnight, and has
// kept the fourth one's mittens on the keys ever since.
const daughter = (s) => s.met('signe', 'daughter') || s.met('signe', 'witness')
// The hire is closed once somebody has signed no. 26 in. Then, and not before,
// Edith can be told that the girl she counted got home. A call that was cut
// off halfway has not signed anything.
const signedIn = (s) => ['struck', 'liv'].includes(s.facts.hire) && s.facts.call !== 'open'
const gothenburg = (s) => s.met('signe', 'daughter') || s.met('signe', 'call') || s.facts.hire === 'liv'
const lace = reply('“Something else.”', 'hub')
const petra = {
  id: 'petra',
  role: 'Skate hire',
  title: 'Twenty-six, out',
  at: [300, 305, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: (s) =>
        signedIn(s)
          ? 'A young woman behind the hire counter with nothing in her hands. On the hooks behind her, among the hire skates, no. 26.'
          : 'A young woman behind the hire counter, lacing a white figure skate. She draws the slack out of each cross, tests it, and works back to the toe. The number is burned into the heel: 26.',
      line: (s) =>
        signedIn(s)
          ? '“Session’s on. Ticket and shoe size.” She looks at you as if you might be the one who closed it.'
          : '“Session’s on. Ticket and shoe size.” She does not look up from the lace.',
      thought: (s) =>
        s.knows.peg
          ? ['Instinct', 'Twenty-six. At ten to twelve on Gala night, a girl who could do a three-turn hired skates no. 26.']
          : ['Observation', 'She laced that boot to the top while you were coming in. Now she is unlacing it.'],
      choices: [reply('“Nine.”', 'nine'), reply('“Who are you lacing that for?”', 'laced')],
    },
    hub: {
      line: (s) =>
        s.facts.hire === 'liv' && signedIn(s)
          ? 'No. 26 is on its hook with the others. Petra keeps looking at the line in ink, as if it might go back to pencil.'
          : s.facts.hire === 'struck'
            ? 'No. 26 is on its hook with the others. Petra has nothing to lace, and does not know what to do with her hands.'
            : s.visited('door')
              ? 'She has put the boot down on the counter, laced, and is not touching it.'
              : '“Mr Vale?” She goes on lacing.',
      choices: [
        reply('“Who are you lacing that for?”', 'laced', (s) => !s.visited('laced')),
        reply('“Who hired it?”', 'who', (s) => s.visited('laced') && !s.visited('who')),
        reply('“Where were the grown-ups?”', 'grown', (s) => s.visited('who') && !s.visited('grown')),
        reply('“L is for Lindholm.”', 'lindholm', (s) => s.saw('hirebook') && (daughter(s) || s.knows.peg) && !s.visited('lindholm')),
        reply('“Nine.”', 'nine', (s) => !s.visited('nine')),
        reply('“What will you do now?”', 'now', (s) => signedIn(s) && !s.visited('now')),
        { text: 'Leave her to the lace', leave: true, when: (s) => !signedIn(s) },
        { text: 'Leave her to the counter', leave: true, when: signedIn },
      ],
    },
    now: {
      line: (s) =>
        s.facts.hire === 'liv'
          ? '“Close up, I suppose. End of the session.” Petra listens to how that sounds. “I’ve never closed up. I don’t know where the shutter is.” She looks at the rink door. “I’m a thirty-eight. I’d have to sign myself out.” And after a moment, at the line in ink: “And then I’d have to sign myself in.”'
          : '“Lace something else, I suppose.” She looks along the hooks. “They’re all in.” She has been ten for eleven years, minding the counter until the clerk got back from the fire. “He’s not coming back, is he? The clerk.”',
      thought: (s) =>
        s.facts.hire === 'liv'
          ? ['Instinct', 'She is twenty-one, she lives over an ice rink, and she has not been on the ice since she was ten.']
          : ['Composure', 'No. She is the clerk. Nobody told her, either.'],
      others: (s) =>
        s.facts.hire === 'liv' && s.partner()
          ? [
              ['Signe Lindholm', '“Above your head, on the left,” says Signe, from the lift. “They always are.”'],
              ['Petra Moss', 'She puts a hand up without taking her eyes off the line in ink. It is there.'],
            ]
          : undefined,
      choices: [lace],
    },
    nine: {
      line: '“Nines are at Otto’s, sharpened.” She nods at the blade shop. “That ticket’s for one session, Mr Vale. It’s been one session since before I was born, near enough. Nobody’s ever used it.”',
      thought: ['Memory', '“For when he’s off.” Your father’s hand, on the back of the ticket. You were never off.'],
      choices: [lace],
    },
    laced: {
      line: '“Nobody. It’s out.” She holds the boot up by the heel. “Twenty-six has been out on hire for eleven years. It came back at midnight, on the bench by the barrier, laced up in bows, but nobody signed it in. You can’t hire out a skate that’s out. So I keep it ready.”',
      thought: ['Arithmetic', 'One session a night. Four thousand and seventeen sessions on a single hire, and not a minute of them skated.'],
      choices: [lace],
    },
    who: {
      entry:
        'Petra Moss signed skates no. 26 out herself on Gala night. She was ten, minding the hire counter while the clerk was at the fire. The skater was a girl called Liv, not a tenant and not a guest, who came in with Nina and Gustav at ten to twelve.',
      line: '“I did.” She says it to the boot. “I was ten. The clerk was out at the fire with everybody, and Gran said mind the counter. A girl came in with Nina and Gus at ten to twelve. Not a tenant. Not a guest. No ticket. I asked where her mum was, and she said at work. So I wrote her in myself.” She lays her hand flat on the register.',
      thought: ['Instinct', 'Her hand is on that book the way yours is on the blotter. Whatever is written in it, she wrote.'],
      choices: [lace],
    },
    grown: {
      line: '“Outside. All of them, at the fire, or downstairs being proper.” She shrugs. “Gran was up in the loft, playing for us so we wouldn’t go out. She played till midnight, and then she counted us and sent us to bed.”',
      thought: ['Memory', 'Edith Moss. Thursdays at four. She would play through a fire if she had been told to keep the children in.'],
      choices: [lace],
    },
    lindholm: {
      line: (s) =>
        '“Lindholm.” Her hands stop on the lace. ' +
        (told(s) ? '“That was the name on the speaker. At eleven.”' : '“The relief who never came. That’s how everybody says it. The relief who never came.”') +
        ' She looks at the line in crayon for a long time. “Then what was her girl doing on my ice at ten to twelve?”',
      thought: ['Composure', 'She has looked at that line every night for eleven years and never once put a surname to the L. Nobody in this building has wanted to.'],
      choices: [reply('“Her mother was at the side door.”', 'door'), lace],
    },
    door: {
      line: '“At work, she said.” Petra laughs once, with no fun in it. “At work. At the side door. And they put it in the papers that she never came.” She sets the boot down on the counter, laced to the top. “I’d close it now. If somebody would come and sign for it.”',
      thought: ['Instinct', 'Somebody has to sign for it. She was eight in that register. She is nineteen now, and not in this building.'],
      choices: [lace],
    },
  },
}
const pedals = reply('“Something else.”', 'hub')
// Two ways to put it. Either way the mittens come off the organ.
const letUp = [
  reply('“You can let the key up.”', 'up'),
  reply('“Leave it down. Somebody else may want the stair.”', 'open'),
]
const edith = {
  id: 'edith',
  role: 'Organist',
  title: 'Low C',
  at: [415, 410, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'An old woman at the console in a plum jacket and gold spectacles. Her feet walk the pedals and her right hand jumps between keyboards. Two red mittens lie on the lowest one, and one of them is holding down a key. Under everything she plays, one low note goes on and does not stop.',
      line: '“Elias Vale.” She does not stop playing. “You have perfectly good hands. You looked up.”',
      thought: ['Memory', 'Thursdays at four, when you were eight. The recital in the ballroom at nine: the front row, a porter’s coat. You looked up to see whether he was watching, and the next bar never came.'],
      choices: [reply('“The low note.”', 'drone'), reply('“Those mittens.”', 'mittens')],
    },
    hub: {
      line: (s) =>
        s.facts.loft === 'quiet'
          ? 'Her hands are in her lap. She is watching the ice through the window, and listening to it.'
          : s.facts.loft === 'open'
            ? '“Well?” She is playing something with a tune. Under it the low C goes on, for anybody.'
            : s.visited('home')
              ? 'Nothing is playing but the low C. She has her hand flat on the hymn book.'
              : s.visited('name')
                ? 'She has shut the swell. She is playing as quietly as that organ goes, and listening for feet on the stair.'
                : '“Well?” She keeps playing.',
      choices: [
        reply('“She’s in. She signed for them herself, down the telephone.”', 'home', (s) => s.visited('name') && s.facts.hire === 'liv' && signedIn(s) && !s.visited('home')),
        reply('“She’s in. I signed for her. She got home, Edith.”', 'home', (s) => s.visited('name') && s.facts.hire === 'struck' && gothenburg(s) && !s.visited('home')),
        reply('“She got home. She’s in Gothenburg.”', 'out', (s) => s.visited('name') && !signedIn(s) && gothenburg(s) && !s.visited('out')),
        ...letUp.map((c) => ({ ...c, when: (s) => s.visited('home') && !s.facts.loft })),
        reply('“And the mittens?”', 'hers', (s) => !!s.facts.loft && !s.visited('hers')),
        reply('“The low note.”', 'drone', (s) => !s.visited('drone') && !s.facts.loft),
        reply('“Those mittens.”', 'mittens', (s) => !s.visited('mittens')),
        reply('“Her name was Liv Lindholm.”', 'name', (s) => s.visited('mittens') && (daughter(s) || s.knows.register) && !s.visited('name')),
        reply('“Will you give me the mittens?”', 'give', (s) => s.visited('name') && !s.visited('give') && !s.visited('home')),
        reply('“You taught Ida.”', 'ida', (s) => !s.visited('ida')),
        reply('“What should Ida have played?”', 'high', (s) => s.visited('ida') && !s.visited('high') && !s.worn('high-c')),
        reply('Reach over her shoulder. Play C, E, G, and the one above.', 'answer', (s) => s.worn('high-c') && !s.visited('answer')),
        { text: 'Leave her to the organ', leave: true },
      ],
    },
    drone: {
      line: '“Low C. It holds the wind open to the stair.” She nods down past the pedals. “The chest under this floor runs down to the chapel. Let the key up and the pallet shuts, and the door at the bottom with it. I don’t shut doors a child might come back through.”',
      thought: (s) =>
        s.met('lennart', 'chained')
          ? ['Instinct', 'The bottom of that stair is the chapel, and Lennart chained the chapel the night they were dissolved. A child coming back up would meet his padlock.']
          : ['Instinct', 'A stair kept open for eleven years with a child’s mitten. Whoever she is waiting for, she has not given up.'],
      choices: [pedals],
    },
    mittens: {
      learns: { fourth: true },
      entry:
        'Edith Moss played the organ for the children on Gala night to keep them in. At midnight she counted four and sent them to bed; there should have been three. One red mitten was under the bench in the morning, and its pair on a daycare peg marked LIV (VISITING). There is no Liv in the household book.',
      line: '“Gala night. I played for the children to keep them in, and at midnight I stopped and counted them and sent them to bed. Four.” Her right hand finds a chord. “There should have been three. In the morning there was a mitten under this bench, and its pair on a peg in the daycare with a label in crayon. LIV, VISITING. There is no Liv in the household book. There never was. Six years ago Petra brought me a skater called Liv, and I took her on. It was not the right one.”',
      thought: (s) =>
        s.knows.peg
          ? ['Instinct', 'Skates 26, a three-turn, and out through the hatch with her hands bare. Edith counted her at midnight and never found out whose she was.']
          : ['Observation', 'One thumb is darned in orange wool, badly, by somebody small. Somebody was looking after her that night, and it was not a grown-up.'],
      choices: [pedals],
    },
    name: {
      line: (s) =>
        '“Lindholm.” Her hands come off the keys, and the loft is quiet except for the low C, going on under nothing. “The relief’s girl.” She sits with it. ' +
        (told(s)
          ? (byHim(s) ? '“You' : '“They') + ' said at eleven that she came. And all that time her child was up here with me,'
          : '“Then she came. Arvid’s boy was on the door, and she came, and her child was up here with me,') +
        ' and I counted her with the others and sent her to bed, and she went out through a hatch.”',
      thought: ['Composure', 'She is not asking you anything. She was in that night. She played, and she counted, and she has just found out what the counting was.'],
      choices: [
        sorry(reply('“I’m sorry.”', 'sorry')),
        plainly(reply('“I heard her, and I kept the door shut.”', 'plain')),
        pedals,
      ],
    },
    sorry: {
      line: '“I was sorry the next morning, with a mitten in my hand,” says Edith Moss. She puts her hands back on the keys. “It didn’t bring her up the stair.”',
      choices: [pedals],
    },
    plain: {
      line: '“I’m sure you heard her,” says Edith Moss. She puts her hands back on the keys. “There was never anything wrong with your ear.”',
      choices: [pedals],
    },
    give: {
      line: '“No.” Not unkindly. “I’ll give them to her. If she comes up the stair. That’s what the key is for.”',
      thought: ['Duty', 'Evidence, kept by a witness, to be handed only to the owner. You would have done exactly the same, and logged it.'],
      choices: [pedals],
    },
    // Order 54, from up here. She does not take his word against the book's.
    out: {
      line: '“Is she signed in?” She does not stop playing. “Petra’s book has her out on the ice at ten to twelve. I hear it’s been that way some time. When it says she’s in, come up and tell me again.”',
      thought: (s) =>
        s.facts.hire === 'kept'
          ? ['Duty', 'Out. Hire not closed. You initialled that yourself. She is going by the book, and so did you.']
          : s.knows.post
            ? ['Duty', 'It is a hire register. It can be closed by a signature, and there is a telephone at the end of Petra’s counter.']
            : ['Duty', 'She will not have it from a porter. She will have it from the book. You cannot say she is wrong.'],
      choices: [pedals],
    },
    home: {
      facts: { edith: 'stopped' },
      aside: true,
      direction: 'Her hands come off the keys, and then her feet off the pedals, which you have never seen. Nothing is playing now but the low C.',
      line: '“In,” says Edith Moss. She looks at the mitten. “How old is she?” And when you have told her: “Nineteen. I’ve been keeping a stair open for somebody of eight.”',
      thought: ['Arithmetic', 'Eight and eleven. She taught arithmetic with a metronome for forty years, and she never once did that sum.'],
      choices: [
        reply('“She never finished her figure. She says the organ stopped.”', 'stopped', (s) => s.knows.ending && !s.visited('stopped')),
        ...letUp,
      ],
    },
    stopped: {
      line: '“To count them.” She holds her right hand out and looks at it, back and front. “Two bars from the end. I’ve told every child who ever sat on this bench that you finish the phrase, whatever is on fire.” She puts the hand away. “So that was me.”',
      thought: ['Memory', 'You looked up, and the next bar never came. She has never forgiven it, and it turns out she had one of her own.'],
      choices: letUp,
    },
    up: {
      facts: { loft: 'quiet' },
      lean: 'pencil',
      minutes: 1,
      morale: 1,
      entry: 'Edith Moss took the mitten off the low C, and the loft went quiet for the first time in eleven years. She can hear the ice from up there.',
      direction: 'She lifts off the hymn book and puts it on the bench beside her. She takes the mitten by the cuff. The key comes up by itself, and you do not know how long you have been hearing that note until it stops.',
      line: (s) =>
        s.facts.figure
          ? '“Listen.” She has turned to the window. “That’s our Liv. She used to stop, just there. I’ve heard her stop for six years, and I thought it was the pipe.” She lifts one finger, and waits. “She’s gone through it.”'
          : '“Listen.” She has turned to the window. A long way under your feet a panel knocks shut. Then, small and quite clear, one pair of blades. “I’ve not heard the ice for eleven years,” says Edith Moss. “I’d forgotten it had a tune.”',
      thought: ['Attention', 'No bell, no drone. A blade going away, and turning, and coming back. This is what the room sounds like.'],
      choices: [reply('“And the mittens?”', 'hers'), pedals],
    },
    open: {
      facts: { loft: 'open' },
      lean: 'key',
      minutes: 1,
      morale: 1,
      entry: 'Edith Moss took the mitten off the low C and left the hymn book on it. The stair stays open, and not for anybody in particular.',
      direction: 'She holds the hymn book up a quarter of an inch, slides the mitten out from under it by the cuff, and sets the book down square on the key. The note does not so much as waver.',
      line: '“Would you look at that,” says Edith Moss. “It never needed the mitten. It was only ever the book.” She thinks about it. “Well. It’s a stair. People go up and down them.”',
      thought: ['Duty', 'A door held for one child is a vigil. A door held for whoever comes is a door. You of all people should have known there was a difference.'],
      choices: [reply('“And the mittens?”', 'hers'), pedals],
    },
    hers: {
      give: 'mittens',
      facts: { mittens: 'his' },
      aside: true,
      entry: 'Edith Moss gave me the two red mittens. They are Liv Lindholm’s, and they are to go to her.',
      direction: 'She turns one inside the other at the cuff, the way you put away a pair, and holds them out to you without looking round.',
      line: '“I said I’d give them to her if she came up the stair. She’s a shop to run.” She does not let go at once. “See that she gets them. They won’t fit. That’s not what they’re for.”',
      thought: (s) =>
        s.facts.nightKeys === 'signe'
          ? ['Instinct', 'You do not have the daughter’s address. You know somebody who does, and you gave her your keys.']
          : ['Instinct', 'You do not have the daughter’s address. You know somebody who does. She has been standing ' + (s.facts.signe === 'lobby' ? 'next to your sofa' : 'in your hallway') + ' half the night.'],
      choices: [pedals],
    },
    ida: {
      line: '“Twelve years of Thursdays. Better than me by the time she was twelve, and she never once looked at her hands.” She plays a figure and breaks it off. “She stopped on Gala night, you know. In the middle of a bar. I heard it from up here, through the wind. Selma finished without her.”',
      thought: (s) =>
        s.knows.reel
          ? ['Memory', 'You have heard that bar on the master: the third note, the knock under the applause, and the note that answers it, not played.']
          : ['Memory', 'The third note of the bar, and then not the one that answers it. Something stopped her. Something under the applause.'],
      choices: [reply('“What should she have played?”', 'high'), pedals],
    },
    high: {
      learns: { highC: true },
      direction: (s) =>
        'She reaches up without looking, plays one note, and holds it. ' +
        (s.facts.loft === 'quiet' ? 'There is nothing under it now.' : 'The low one goes on underneath.'),
      line: '“High C. The one you started on, further up. It isn’t clever. It only has to be somebody.”',
      choices: [pedals],
    },
    // Thirty-one years after the hall laughed, over her shoulder.
    answer: {
      hush: true,
      learns: { answered: true },
      minutes: 1,
      entry: 'I played the C above on Edith Moss’s organ, over her shoulder. She taught both of us, and she had been waiting for one of us to do it.',
      direction: 'C. E. G. You do not look at her. C.',
      line: '“There,” says Edith Moss. She has shut her eyes. “Thirty-one years. It was never a hard note.”',
      choices: [pedals],
    },
  },
}

// The rest of the Black Swan. Otto kept the shop open the morning the staff
// went out, and keeps two pairs Arvid paid for. Sara pours cocoa for a session
// that never ends. Liv Åström skates the start of somebody else's figure.
const opened = (s) => s.visited('cocoa') || s.visited('ticket')
const file = reply('“Something else.”', 'hub')
const otto = {
  id: 'otto',
  role: 'Blade shop',
  title: 'To be called for',
  at: [470, 360, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'An old man in spectacles at the bench under the lamp, filing the edge of a skate runner by hand, one long stroke at a time. He has a moustache like a yard brush and does not look up.',
      line: '“Shop’s shut.” The file goes on. “Unless you’ve brought me something.”',
      thought: ['Instinct', 'He knows exactly who you are. He has been filing the same inch of edge since you came through the door.'],
      choices: [
        reply('“A cup of cocoa.”', 'cocoa', (s) => s.carrying('cocoa')),
        reply('“A skate ticket.”', 'ticket', (s) => s.has('skate-ticket')),
        { text: 'Leave him to the file', leave: true },
      ],
    },
    hub: {
      line: (s) => (opened(s) ? '“Well?” He tries the edge on his thumbnail.' : '“Shop’s shut.”'),
      choices: [
        reply('“A cup of cocoa.”', 'cocoa', (s) => !opened(s) && s.carrying('cocoa')),
        reply('“A skate ticket.”', 'ticket', (s) => !opened(s) && s.has('skate-ticket')),
        reply('“The skates on the rack.”', 'pairs', (s) => opened(s) && !s.visited('pairs')),
        reply('“I’ll take the nines.”', 'nines', (s) => s.visited('pairs') && !s.has('skates')),
        reply('“You didn’t go out.”', 'in', (s) => opened(s) && !s.visited('in')),
        reply('“He told thirty-four people that I would open.”', 'asked', (s) => s.visited('in') && !!s.knows.heOpen && !s.visited('asked')),
        reply(
          '“You sharpened no. 26 that night.”',
          'twentysix',
          (s) => opened(s) && (s.knows.register || s.knows.peg || s.met('petra', 'who')) && !s.visited('twentysix'),
        ),
        { text: 'Leave him to the file', leave: true },
      ],
    },
    cocoa: {
      take: 'cocoa',
      line: '“Sara’s.” He puts the file down for the first time and drinks half of it standing. “She pours them for the skaters. The session never ends, so nobody comes in for them.” He wipes his moustache. “Well, then.”',
      thought: ['Appetite', 'He drank it like a man who has waited two years for somebody to bring a cup through that door.'],
      choices: [file],
    },
    ticket: {
      line: '“Admit one.” He turns it over, and stops. “That’s Arvid’s hand.” He reads it twice. “For when he’s off.” He gives it back. “You never were, were you.”',
      thought: ['Memory', 'Not once. Eleven years of nights, and before that the nights you were the relief. The ticket was in his coat the whole time.'],
      choices: [file],
    },
    pairs: {
      learns: { pairs: true },
      entry: 'Otto Nyberg keeps two pairs of skates in the blade shop on fifty-four, a nine and a six, that my father paid for the night he sailed and left to be called for. Nobody has called.',
      line: '“A nine and a six.” He does not look round at them. “Your father brought them in the night he sailed. Paid cash, and said to be called for. I’ve kept an edge on both for eleven years.” The file goes back to work. “A nine and a six. You and your sister, I took it to mean.”',
      thought: ['Memory', 'Ida skated here on Thursdays after the piano. You stood behind the barrier in your coat, holding hers.'],
      choices: [file],
    },
    nines: {
      give: 'skates',
      line: '“Called for.” He lifts the nines down by their laces and puts them in your hands. The blades are bright enough to see your face in. “The six stays till she asks.”',
      thought: ['Composure', 'You hold them by the laces, the way he did, because you do not know how else to hold them.'],
      choices: [file],
    },
    in: {
      line: '“No.” The file stops. “We started the same winter, Arvid and me. He went out at five in the morning, and I came in at eight and opened up, because the Gala had the ice booked and skates don’t sharpen themselves.” He holds the edge up to the lamp. “He never held it against me. He came in here the night he sailed with two pairs of skates and paid cash.”',
      thought: ['Composure', 'In. He did one small, reasonable thing: he opened the shop. Like you, nobody has ever asked him what it added up to.'],
      choices: [reply('“He told thirty-four people that I would open.”', 'asked', (s) => !!s.knows.heOpen), file],
    },
    // He has had a use for this excuse himself, for eleven years.
    asked: {
      after: 'hub',
      line: '“Did he ask you?” The file stops again. “No. Nor me. He told me the hour, and he looked at me. That’s not asking.” He tries the edge on his thumbnail. “You don’t put that on a lad. I’ve always said so.”',
      thought: ['Composure', 'He has always said so to the skates.'],
      choices: [
        reply('Take it.', 'taken', (s) => s.might('never-asked')),
        reply('“He could have asked. I could have told him.”', 'both'),
      ],
    },
    taken: {
      after: 'hub',
      accept: 'never-asked',
      line: '“Good lad,” says Otto Nyberg. You are forty. Neither of you mentions it.',
      choices: [reply('“Something else.”', 'hub')],
    },
    both: {
      after: 'hub',
      line: '“Aye, well.” The file goes on. “There’s two of us, then.”',
      choices: [reply('“Something else.”', 'hub')],
    },
    twentysix: {
      line: '“For a child in a hurry. Petra brought it through at ten to twelve with a girl behind her who couldn’t keep still. Size thirty-three. I gave it an edge you could shave with.” He shakes his head. “There was red wool in the toe pick when it came back. She’d been holding the blade to see if it was sharp, I’d say. It’s still in there. Petra won’t let me clean it.”',
      thought: (s) =>
        s.saw('mittens')
          ? ['Instinct', 'Red wool. One of the two on the organ has a thumb worn through.']
          : ['Observation', 'Red wool in the pick of a hire skate. Somebody small, trying the edge with her thumb.'],
      choices: [file],
    },
  },
}
const jug = reply('“Something else.”', 'hub')
const sara = {
  id: 'sara',
  role: 'Cocoa bar',
  title: 'It’s a door',
  at: [420, 410, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: 'A woman in a green apron behind the pink counter, pouring hot milk from an enamel jug into a row of cups nobody has ordered.',
      line: '“Cocoa?” She is already pouring.',
      thought: ['Appetite', 'Cocoa. It reaches the backs of your knees before it reaches your nose.'],
      choices: [reply('“Please.”', 'cup', (s) => s.free()), reply('“Who are all those cups for?”', 'cups')],
    },
    hub: {
      line: (s) => (s.visited('cup') ? 'She tops up a cup nobody is going to drink.' : '“Cocoa?”'),
      choices: [
        reply('“Please.”', 'cup', (s) => s.free() && !s.visited('cup')),
        reply('“Who are all those cups for?”', 'cups', (s) => !s.visited('cups')),
        reply('“How do you get home?”', 'home', (s) => !s.visited('home')),
        reply('“Otto, in the blade shop.”', 'otto', (s) => !s.visited('otto')),
        reply('“That swan has no neck.”', 'swan', (s) => !s.visited('swan')),
        { text: 'Leave her to the jug', leave: true },
      ],
    },
    cup: {
      give: 'cocoa',
      line: '“On the house.” She slides it across. “There isn’t a house. It’s on me.”',
      thought: ['Appetite', 'Too hot to drink, and you are going to drink it anyway.'],
      choices: [jug],
    },
    cups: {
      line: '“For the skaters. They come in off the ice at the end of a session.” She nods at the rink door. “The session doesn’t end. So it goes cold, and I pour it away and pour more. Two years.” She does not sound troubled by it.',
      thought: ['Arithmetic', 'Two years, a jug an hour. She has poured away a small lake.'],
      choices: [jug],
    },
    home: {
      line: '“The revolving door, at half past eleven.” She looks at you as if you had asked how she breathes. “It’s a door. You push it.”',
      thought: ['Instinct', 'She is the only person in the building who has never been told it is difficult. So it has never once been difficult.'],
      choices: [jug],
    },
    otto: {
      line: '“Take him a cup. He’ll talk to anybody with a cup. He won’t come in for one, mind.”',
      choices: [jug],
    },
    swan: {
      line: '“Quality control.” She holds up a choux swan with no neck. “The neck’s the hard part. Every batch, one comes out without, and that one’s mine.” She bites the wing off.',
      thought: ['Observation', 'Every other swan on the counter is perfect. She keeps the broken one for herself, and seems the happier for it.'],
      choices: [jug],
    },
  },
}
const ice = reply('“Something else.”', 'hub')
const skater = {
  id: 'liv',
  role: 'Skater',
  title: 'Where it stops',
  at: [360, 315, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: (s) =>
        s.facts.edith && s.facts.loft !== 'open'
          ? 'The organ has stopped. A young woman in a hairband skates two circuits of the rink regardless, spins upright at the far end, and goes round again, exactly in time with nothing. Every time she comes to one place in the middle of the ice, she turns back short of it.'
          : 'A young woman in a hairband skates two circuits of the rink to the organ, spins upright at the far end, and goes round again. Every time she comes to one place in the middle of the ice, she turns back short of it.',
      line: '“Six years I’ve skated up to that mark and turned round.” She stops against the barrier, breathing. “Who stopped there?”',
      thought: ['Observation', 'A figure cut into the ice, a child’s size, never resurfaced. It goes round, and turns, and stops.'],
      choices: [reply('“Who are you?”', 'who'), reply('“What mark?”', 'mark')],
    },
    hub: {
      line: (s) => (s.facts.figure ? 'She comes out of the turn backwards, with her arms out, and sees you, and does not put them down.' : '“Mm?” She is already pushing off.'),
      choices: [
        reply('“Who are you?”', 'who', (s) => !s.visited('who')),
        reply('“What mark?”', 'mark', (s) => !s.visited('mark')),
        reply('“Her name was Liv too.”', 'too', (s) => s.visited('mark') && (s.knows.peg || s.knows.register || s.met('edith', 'mittens')) && !s.visited('too')),
        reply('“A rocker, and out on a back outside edge, arms out.”', 'rest', (s) => s.visited('mark') && s.knows.ending && !s.visited('rest')),
        { text: 'Let her skate', leave: true },
      ],
    },
    who: {
      line: '“Liv. Åström.” She laughs. “Edith took me on for my name. Petra asked her to. She said they’d been waiting for a Liv.” She looks up at the organ loft. “I don’t think I’m the one they meant.”',
      choices: [ice],
    },
    mark: {
      learns: { figure: true },
      entry:
        'A child’s figure is cut into the ice of the Black Swan, and the machine cannot take it out: a three-turn, a loop, a bracket, and then it stops halfway into a turn. Liv Åström has skated it every night for six years, to the place where it stops.',
      line: '“There.” She points with her toe. “A three-turn, then a loop, then a bracket, and then it stops. Halfway into the next turn, like somebody called her off. It went into the ice and the machine won’t take it out.”',
      thought: (s) =>
        s.knows.peg
          ? ['Instinct', 'Ten to twelve, and a three-turn. At midnight the organ stopped, and they came to put the children to bed.']
          : ['Attention', 'The ice keeps what the machine cannot take. Somebody small, on a figure blade, at full stretch.'],
      choices: [ice],
    },
    too: {
      line: '“The one who stopped there?” She looks at the mark for a long time. “Then I’ve been skating the start of somebody else’s figure for six years.” She pushes off, and stops, and comes back. “Find out how it ends. I’d like to skate the rest.”',
      thought: ['Composure', 'A figure is a sentence. Somebody was called off in the middle of one eleven years ago, and nobody has asked her what she meant to say.'],
      choices: [ice],
    },
    rest: {
      facts: { figure: 'finished' },
      aside: true,
      minutes: 1,
      entry: 'I told Liv Åström how the figure ends, and she skated it to the end: the rocker, and out on a back outside edge with her arms out.',
      direction:
        'She listens with her head on one side, nods, and pushes off. Two circuits, the spin, and the mark. This time she does not turn back: a rocker, and out on a back outside edge with her arms out, and she holds it until the ice runs out under the loft.',
      line: '“Like a musical box,” she says, coming back. “I see it now. It was for somebody.”',
      thought: ['Instinct', 'Her mother’s musical box. Eleven years late, by the wrong Liv, and finished.'],
      choices: [reply('Watch from the barrier.', 'watch'), reply('Go out on the ice.', 'skate', (s) => s.wearing('skates'))],
    },
    watch: {
      line: '“You can stand there all night,” she says. “Everybody does.”',
      thought: ['Duty', 'Behind the barrier, in your shoes. Where a porter stands.'],
      choices: [ice],
    },
    skate: {
      morale: 1,
      minutes: 2,
      direction: 'You step out onto the ice in skates your father paid for. You have not skated since you were nine. For one circuit it shows. For the second it does not.',
      line: '“There,” Liv says, skating backwards in front of you. “Two of us. That’s how it’s meant to be done.”',
      thought: ['Memory', 'Ida at twelve, going round backwards in front of you on a Thursday, telling you to look up.'],
      choices: [ice],
    },
  },
}

// 1001. The Dawn Works makes the building's outside, and has had no
// morning since Gala night. Klara needs the colour just before dawn, which
// only Signe has seen. Asta has been holding a pose since the photographer
// went out for the light; somebody has to say "got it" before she can say
// what she watched for twenty minutes from the lobby.
const palette = reply('“Something else.”', 'hub')
const kitchen = {
  id: 'klara',
  role: 'Colour Kitchen',
  title: 'The fifth colour',
  at: [380, 400, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A woman in a paint-spattered apron at the counter, under seven photographs of the same bay pinned to the tiles, dark to daylight. She holds a loaded brush against the fifth one, shakes her head, and wipes the brush on her apron.',
      line: '“What colour does it go, just before?” She asks it without turning round.',
      thought: ['Attention', 'Seven photographs of one bay. Six have a tin under them on the counter, mixed and labelled. The fifth has nothing.'],
      choices: [reply('“Just before what?”', 'before'), reply('“I don’t know. I work nights.”', 'nights')],
    },
    hub: {
      line: (s) =>
        s.facts.sunrise === 'notice'
          ? s.knows.fifth
            ? '“All five,” she says, to nobody in particular. “All five, and it was right.”'
            : '“The fifth was wrong,” she says. “Nobody noticed. Everybody went to bed.”'
          : s.facts.sunrise === 'struck'
            ? '“Seven hours,” she says. She is packing the tins into a box to carry down to the tank. “I can wait seven hours. I’ve waited eleven years.”'
            : s.knows.fifth
              ? 'She is stirring the fifth tin slowly, so as not to lose it.'
              : '“Mm?” She holds the brush against the fifth photograph.',
      choices: [
        reply('“Just before what?”', 'before', (s) => !s.visited('before')),
        reply('“I don’t know. I work nights.”', 'nights', (s) => !s.visited('nights')),
        reply('“Who postponed it?”', 'who', (s) => s.visited('before') && !s.visited('who')),
        reply('“The woman on the lighting stage.”', 'asta', (s) => s.met('asta', 'hello') && !s.visited('asta')),
        reply('“The inside of a mussel shell. Then weak tea.”', 'mussel', (s) => s.knows.mussel && s.visited('before') && !s.visited('mussel')),
        reply('“The fifth transparency is worn through.”', 'thumb', (s) => s.saw('lightbox') && s.visited('before') && !s.visited('thumb')),
        { text: 'Let her mix', leave: true },
      ],
    },
    before: {
      learns: { sunrise: true },
      entry:
        'The Dawn Works makes the building’s outside: the weather on the promenade, the horizon on the beach, the morning over the Panorama. On Gala night the sunrise was postponed until further notice, and the tower has not had a morning since. Klara Lind has matched six of the seven colours of a dawn from photographs. Nobody can tell her the fifth.',
      direction: 'She points the brush at the photographs one at a time.',
      line: '“Sunrise. One, black. Two, ink. Three, slate. Four, the grey that isn’t grey. Six is gold and seven is morning, anybody can do those. Five is the one just before.” She taps the fifth photograph, where a thumb has worn the colour off the corner. “We make the outside, up here. The weather on the promenade, the horizon on the beach, the morning. It was postponed on Gala night, and I’ve had eleven years to get five right, and I haven’t.”',
      thought: ['Arithmetic', 'Four thousand and seventeen nights without a morning. You had not noticed. You work nights.'],
      choices: [palette],
    },
    nights: {
      line: '“Everybody works nights.” She looks at you properly for the first time. “You’re the porter. You were on the desk when it was supposed to come up. Did you ever look?”',
      thought: ['Composure', 'The desk faces in. A porter watches the door and the lift and the clock, and the clock is all he has ever seen of the morning.'],
      choices: [palette],
    },
    who: {
      line: '“Mr Lilja. It’s on a card on the tank: SUNRISE POSTPONED UNTIL FURTHER NOTICE, for the owners. He didn’t want the night to be seen to end with the staff still out.” She shrugs. “Nobody ever gave further notice. That’s the Night Manager’s to give.”',
      thought: ['Duty', 'Further notice. Two words, and eleven years without anybody whose job it was to say them.'],
      choices: [palette],
    },
    asta: {
      line: '“Asta? She’s holding it for the brochure.” She says it as if it were the weather. “Frank said hold that, and he’s never said got it. You can’t just stop. Somebody has to say got it.”',
      thought: ['Instinct', 'Somebody to say that it is over. There is a great deal of that on this floor.'],
      choices: [palette],
    },
    mussel: {
      learns: { fifth: true },
      morale: 1,
      minutes: 1,
      entry: 'I gave Klara Lind the fifth colour of a dawn, in Signe’s words: the inside of a mussel shell. She matched it at the first try, and asked Signe in.',
      direction:
        'She stops with the brush in the air. Then she takes down the tins for four and six, pours a little of each into a saucer with a little white and something from a tin with no label, and stirs it with the handle.',
      line: '“The inside of a mussel shell.” She holds the saucer against the fifth photograph, and the colour disappears into it. “Who told you that?”',
      thought: ['Memory', 'Sixteen years of first sailings. She was the only person who would know, and nobody in this building has ever asked her anything.'],
      choices: [reply('“A ferry steward. The Lindholm woman.”', 'steward')],
    },
    thumb: {
      line: '“My thumb.” She looks at it. “Eleven years of holding it up to the light to see what colour it was. I wore the colour off, looking.”',
      thought: ['Composure', 'There is a lesson in that, and nobody on this floor will thank you for it.'],
      choices: [palette],
    },
    steward: {
      line: '“Then she can come up.” Klara writes 5 on the lid of the tin, and under it, LINDHOLM. “Tell her she’s asked in. Somebody has to tell me when to put the deck lights out.”',
      thought: ['Composure', 'The first door in the building to open for her from the inside, and it is a paint kitchen.'],
      choices: [palette],
    },
  },
}
const still = reply('“Something else.”', 'hub')
const posing = {
  id: 'asta',
  role: 'Lighting Stage',
  title: 'Hold that',
  at: [400, 430, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A woman in a red dress and a feathered hat, in the full light of the stage, one hand raised to the brim and her chin turned to the left. A man in a check jacket stands in front of her with a flash camera at his eye. Neither of them has moved since you came in.',
      line: '“Don’t make me laugh,” she says, through the smile. Her lips hardly move. “He said hold that.”',
      thought: ['Composure', 'A pose held so long it has become a posture. Every muscle in her neck is doing a job it was given eleven years ago.'],
      choices: [reply('“Who said?”', 'who'), reply('“Hold what?”', 'pose')],
    },
    hub: {
      line: (s) => (s.visited('released') ? 'She is sitting on a lighting case, rubbing the side of her neck. “Mm?”' : 'The smile does not move. “Mm?”'),
      choices: [
        reply('“Who said?”', 'who', (s) => !s.visited('who')),
        reply('“Hold what?”', 'pose', (s) => !s.visited('pose')),
        {
          text: '“Got it. Thank you, that’s the one.”',
          to: 'released',
          when: (s) => s.visited('pose') && !s.visited('released'),
          check: {
            id: 'got',
            stat: 'morale',
            difficulty: 11,
            miss: 'held',
            voice: 'Composure',
            white: true,
            mods: [
              [+2, 'Klara told you what she is waiting for', (s) => s.met('klara', 'asta')],
              [+1, 'You are dressed for the Gala', (s) => s.wearing('dinner-jacket')],
              [+2, 'You can do the voice', (s) => s.worn('all-correct')],
              [-1, 'She can see a porter’s coat', (s) => s.wearing('greatcoat')],
            ],
          },
        },
        reply('“What did you see from the lobby?”', 'saw', (s) => s.visited('released') && !s.visited('saw')),
        reply('“Will you tell her that?”', 'tell', (s) => s.visited('saw') && !s.visited('tell')),
        reply('“How did I look?”', 'looked', (s) => s.visited('saw') && !s.visited('looked')),
        { text: 'Leave her the light', leave: true },
      ],
    },
    who: {
      line: '“Frank.” Through the teeth, perfectly. “Gala night. They wanted me in the lobby for the sale brochure, a lady arriving, with the desk behind. He said hold that, and went outside, because the light was better outside. When he came back in he put the camera up, and it’s been up ever since.” A pause. “He never says got it.”',
      thought: ['Arithmetic', 'Twenty past eleven on Gala night, out through the revolving door for the light. Whatever he found out there, he came back in, put the camera to his eye and has not taken it down.'],
      choices: [still],
    },
    pose: {
      line: '“A lady arriving. Delighted by everything.” The hand at the brim trembles, and steadies. “I held it twenty minutes in the lobby, on my own. Then they moved the lights up here, and he came back, and I held it here. You can’t just stop. Somebody has to say got it.”',
      thought: ['Instinct', 'Twenty minutes in the lobby on Gala night. The lobby has a desk in it, and on Gala night you were at the desk.'],
      choices: [still],
    },
    held: {
      result: 'got',
      line: '“That’s not how a photographer says it.” The smile stays exactly where it is. Her eyes do not. “They say it like they mean it. You say it like a man reading out a notice.”',
      thought: ['Composure', 'You have said “All correct” down a telephone every night for eleven years. It shows.'],
      choices: [still],
    },
    released: {
      result: 'got',
      minutes: 1,
      direction:
        'For a moment nothing happens. Then her hand comes down from the brim, very slowly, as if it had been holding something up. She lets the smile go one muscle at a time, sits down on a lighting case and puts her face in her hands. Behind his camera, the man in the check jacket does not move.',
      line: '“Oh,” she says. “Oh, that’s my neck.”',
      thought: ['Composure', 'Eleven years of a lady arriving, and what is left is a woman on a lighting case rubbing her neck.'],
      choices: [reply('“What did you see from the lobby?”', 'saw')],
    },
    saw: {
      learns: { asta: true },
      minutes: 1,
      entry:
        'Asta Voss was posing in the lobby on Gala night, ten yards from the desk, from twenty past eleven. She watched me prop the letter flap with something brass, tear Signe’s card in it, press a name into the blotter, say all correct down the telephone and sign. She heard the knocking the whole time.',
      direction: 'She does not look at you. She looks at the place in the air where the desk would be.',
      line: '“The desk. You. Twenty minutes and nothing else to look at.” She counts it off on stiff fingers. “You propped the letter flap with something brass. A card came through it, and you and whoever was outside pulled it between you until it tore. You wrote on the blotter, pressing hard. The telephone went, and you said all correct, sir. Then you took the pen and signed something, and blotted it.” She stops. “And the knocking, the whole time. Two short and one long. I held the pose.”',
      thought: ['Memory', 'Every word of it. Somebody was watching, ten yards off, with her chin to the left.'],
      choices: [reply('“Will you tell her that?”', 'tell'), reply('“How did I look?”', 'looked')],
    },
    tell: {
      line: '“If she asks me.” She looks at her hands. “I was ten yards from a woman knocking, and I held a pose. I can hold still for her too, if she wants to look at me while I say it.”',
      thought: ['Duty', 'A witness. Not to the knock, which a reel can give you, but to what was done on the inside of the door.'],
      choices: [still],
    },
    looked: {
      learns: { given: true },
      line: '“You didn’t look frightened. I’d have remembered frightened.” She considers you, the way she must have considered you for twenty minutes. “You looked like a man who’d been given something.”',
      thought: ['Instinct', 'That is her opinion, and it proves nothing. It is also the only description of your face that night anybody has ever offered you.'],
      choices: [still],
    },
  },
}

// Frank has had the camera up since he came back in from the ferry steps.
// He lowers it when somebody else says "got it". Frame nine has the side
// door from outside, and a second porter's coat at the corner.
const lens = reply('“Something else.”', 'hub')
const released = (s) => s.met('asta', 'released')
const frank = {
  id: 'frank',
  role: 'Lighting Stage',
  title: 'Frame nine',
  at: [460, 440, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: (s) =>
        released(s)
          ? 'A man in a check jacket with a flash camera held in both hands, in front of his stomach, like something he has just been handed.'
          : 'A man in a check jacket with a flash camera at his eye, aimed at the woman in red. His finger is on the button. He has not pressed it.',
      line: (s) => (released(s) ? '“You said it.” He does not look up from the camera.' : '“Not now,” he says, without lowering it. “She’s nearly right.”'),
      choices: [reply('“Nearly right for what?”', 'nearly', (s) => !released(s)), reply('“She’s sitting down, Frank.”', 'down', released)],
    },
    hub: {
      line: (s) =>
        s.visited('down')
          ? 'He has the camera in both hands, in front of his stomach.'
          : '“Not now.” The camera does not move.',
      choices: [
        reply('“Nearly right for what?”', 'nearly', (s) => !s.visited('nearly') && !s.visited('down')),
        reply('“She’s sitting down, Frank.”', 'down', (s) => released(s) && !s.visited('down')),
        reply('“What did you shoot outside?”', 'outside', (s) => s.visited('down') && !s.visited('outside')),
        reply('“Show me.”', 'strip', (s) => s.visited('outside') && !s.visited('strip')),
        reply('“Why did you never print it?”', 'why', (s) => s.visited('strip') && !s.visited('why')),
        reply('“Print it.”', 'print', (s) => s.visited('strip') && !s.visited('print')),
        reply('“Who is that at the corner?”', 'corner', (s) => s.visited('print') && !s.visited('corner')),
        { text: 'Leave him the camera', leave: true },
      ],
    },
    nearly: {
      line: '“The brochure. A lady arriving.” He moves the focus a hair, and back. “You wait for the moment, and when it comes you say got it. I’ve been waiting eleven years. She’s nearly there.”',
      thought: ['Instinct', 'He is not waiting for her. A man who says got it has to go and develop the roll.'],
      choices: [lens],
    },
    down: {
      direction: 'He lowers the camera for the first time, looks at it, and then at his hands.',
      line: '“I saw. Eleven years, and you just said it.” He laughs, without much in it. “I never could. Got it means you’ve got it.”',
      thought: ['Composure', 'A photographer who could not end a sitting. You know a little about not ending things.'],
      choices: [reply('“What did you shoot outside?”', 'outside')],
    },
    outside: {
      line: '“The light. Gala night, the whole front of the building lit, the ferry in. I went down on the ferry steps for the facade.” He turns the camera over in his hands. “I took the side of the building by accident. The side door. There was a woman at it.”',
      thought: ['Memory', 'The ferry steps look straight across the quay at the side door. You have never stood on them. You have only ever been on the other side of that door.'],
      choices: [reply('“Show me.”', 'strip')],
    },
    strip: {
      direction: 'He takes a glassine envelope out of his breast pocket and holds a strip of negative up to the lamp.',
      line: '“Frame nine.” Everything is backwards: the light dark, the dark light. A door. A shape at it in a cap, its arm up. A smaller shape beside it on its toes. Under the door, a white line that is really a line of light, broken in two places.',
      thought: ['Attention', 'Broken in two places. Two shoes on the inside of the door, standing in the light.'],
      choices: [reply('“Print it.”', 'print'), reply('“Why did you never print it?”', 'why')],
    },
    why: {
      line: '“Because I was on the ferry steps with a camera, and I took one frame, and I went back in.” He puts the strip away. “And I photographed the buffet. Very good buffet. Lobster. I know exactly what kind of photographer that makes me.”',
      thought: ['Composure', 'He went back in and photographed the buffet. You stayed in and answered the telephone.'],
      choices: [reply('“Print it.”', 'print', (s) => !s.visited('print')), lens],
    },
    print: {
      learns: { negative: true },
      give: 'door-print',
      minutes: 3,
      entry:
        'Frank Broman printed frame nine in the sink of the Colour Kitchen: the side door on Gala night, from the ferry steps. Signe in her ferry cap with her fist up, Liv on her toes beside her, and a line of light under the door with two shoes in it. Mine. At the left edge, at the corner of the building, a man in a porter’s coat, watching.',
      direction: 'He is gone three minutes. He comes back holding a sheet of paper by one corner, dripping, smelling of fixer.',
      line: '“There.” The side door, from across the quay. A woman in a ferry cap with her fist raised to knock. A child beside her, up on her toes. Under the door a line of light, and two dark shoes standing in it. And at the left edge of the frame, at the corner of the building, half out of the picture: a man in a porter’s coat, watching.',
      thought: ['Duty', 'Two shoes in the light. You know whose. You polished them that afternoon.'],
      choices: [reply('“Who is that at the corner?”', 'corner')],
    },
    corner: {
      learns: { corner: true },
      entry:
        'There were two porter’s coats in the building on Gala night. One was on me, at the desk, in the line of light under the door. The man at the corner in Frank’s photograph is wearing the other. My father was watching.',
      line: '“A porter. I thought it was you, out for a smoke.” Frank looks at the print and then at you. “Then I went back in, and you were at the desk.”',
      thought: (s) =>
        s.knows.collar
          ? ['Memory', 'You were at the desk. There was one other porter’s coat in the building that night, and you are wearing it.']
          : ['Instinct', 'You were at the desk. There was one other porter’s coat in the building, on the man who had worn it for thirty years before you.'],
      choices: [lens],
    },
  },
}

// 318. The Imperial Moth is fully booked with one guest. Nadia runs it,
// and keeps the scarf on hook 26 brushed. Märta pledged her minute on
// "He'll open" and hears nothing about the Lindholm woman until three
// proofs are on her folding table.
const register = reply('“Something else.”', 'hub')
const nadia = {
  id: 'nadia',
  role: 'Night Reception',
  title: 'Fully booked',
  at: [420, 310, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A young woman behind the reception desk in a moth-grey uniform, with a fountain pen and the register open at a page with one name on it, many times. She has been watching the lift.',
      line: (s) =>
        s.wearing('dinner-jacket')
          ? '“Good evening, sir, and welcome to the Imperial Moth.” She says it as if she had been rehearsing it for three years, because she has. “You’ll be with the Gala.”'
          : '“We are fully booked, sir.” A smile with a great deal of training in it. “Our guests are very quiet.”',
      thought: (s) =>
        s.wearing('dinner-jacket')
          ? ['Appetite', 'She has been waiting for a guest the way some people wait for a meal.']
          : ['Observation', 'The key rack behind her is full. Every key is on its hook but one.'],
      choices: [reply('“How many guests?”', 'guests'), reply('“The cloakroom.”', 'cloakroom')],
    },
    hub: {
      line: (s) =>
        s.facts.dancing === 'cadence'
          ? 'The register is closed, with the pen laid across it. “Sir?”'
          : '“Sir?” She squares the register to the edge of the desk.',
      choices: [
        reply('“How many guests?”', 'guests', (s) => !s.visited('guests')),
        reply('“The cloakroom.”', 'cloakroom', (s) => !s.visited('cloakroom')),
        reply('“What happens when the Gala ends?”', 'ends', (s) => s.visited('guests') && !s.visited('ends')),
        reply(
          '“Release hook 26 to the Night Manager.”',
          'house',
          (s) => s.knows.post && s.visited('cloakroom') && !s.visited('house') && !s.has('token') && !s.knows.scarf,
        ),
        reply(
          '“I’m going to play the ballroom piano.”',
          'piano',
          (s) =>
            (s.knows.recital || s.knows.noEnd || s.met('grand', 'behind')) &&
            !s.visited('piano') &&
            !['kept', 'cadence'].includes(s.facts.dancing),
        ),
        reply('“The Gala is over.”', 'over', (s) => s.facts.dancing === 'cadence' && !s.visited('over')),
        reply('“Your post was not on the list, Miss Berg.”', 'engaged', (s) => invited(s) && !s.facts.reception),
        { text: 'Let her keep the desk', leave: true },
      ],
    },
    guests: {
      line: (s) =>
        '“One, sir.”' + (s.signe() ? '' : ' She does not lower her voice; there is nobody to lower it for.') + ' “The Ivory Suite. A gentleman from the company, up for the Winter Gala. He has breakfast for two every morning, in case head office joins him.” She turns the register round so that you can read it: one name, eleven years of nights. “Fully booked.”',
      others: (s) =>
        s.partner()
          ? [
              ['Signe Lindholm', '“I worked a crossing with one passenger once,” says Signe, from the lift. “You still do the drill.”'],
              ['Nadia Berg', '“Yes, madam,” says Nadia. “You do.” She turns the register back round, and squares it.'],
            ]
          : undefined,
      thought: ['Arithmetic', 'Two hundred and six rooms, one guest, and the house is full. It depends what you count.'],
      choices: [register],
    },
    cloakroom: {
      learns: { hook: true },
      line: '“Through there, sir. The cloakroom releases against the token.” She glances at the door with the brass hanger on it. “There’s one thing left on the hooks. Number twenty-six, a scarf. The book says a child checked it in, very politely, at a quarter to twelve on Gala night, and never came back for it. I keep it brushed.”',
      thought: (s) =>
        s.knows.peg || s.knows.register
          ? ['Instinct', 'Twenty-six. A child at a quarter to twelve on Gala night, in a building she came into by a hatch.']
          : ['Attention', 'A child, at a ball, on strike night. Somebody brought her up here.'],
      choices: [register],
    },
    ends: {
      line: '“Then it’s a building with a ballroom in it, sir.” She says it pleasantly. “I came three years ago. They had stopped advertising, so I wrote. I wanted a hotel, and here is a hotel, with a Gala and a guest and a register and keys. If the dancing stops, the owners have retired, and there is nobody to keep a hotel for.” She looks down at the register. “I would very much rather it didn’t.”',
      thought: ['Composure', 'She is not mad. She is employed. There is a difference, and it is narrower than she would like.'],
      choices: [register],
    },
    piano: {
      direction: 'She puts the pen down. You have not seen her do that.',
      line: (s) =>
        '“Sir. I will ask you once, as politely as I know how, not to.” She does not raise her voice' +
        (s.signe() ? '' : '; there is nobody to raise it for') +
        '. “It is the last thing this hotel has that works.” She closes the register on her finger to keep the place. “But if you are going to, I should like to be in the room. A hotel ought to see its own Gala end.”',
      thought: ['Composure', 'She has asked, and you heard her. Now it is done in front of her, or not at all.'],
      choices: [register],
    },
    over: {
      line: '“Yes, sir. I was there.” She opens the register at a clean page and writes the date at the top, tonight’s, and nothing under it. “Checking out is at eleven. We have never had a checking out.” She looks at the page for a while. “I expect I shall be very good at it.”',
      thought: ['Composure', 'She will be all right, or she will be a receptionist in a building with no hotel in it. Both, probably, for a while.'],
      choices: [register],
    },
    engaged: {
      minutes: 1,
      direction: 'She turns the register back a long way, to the first page that is in her own hand.',
      line: '“No, sir. Those were people who were here.” She squares it to the edge of the desk. “I wrote to ask if there was a position. Nobody answered, so I came. I have always supposed that somebody had decided.” She does not let go of the corners. “I was never engaged, sir. I thought that whoever was in charge should know.”',
      thought: ['Composure', 'Three years, in a uniform she must have found in a cupboard. She has expected to be asked every day of it.'],
      choices: [
        reply('“You are engaged. From the day you came.”', 'appointed'),
        reply('“Then you have been a guest.”', 'staying'),
        reply('“And if they had written back to say no?”', 'shoes'),
        notYet(reply('“I will have to look into it.”', 'hub')),
      ],
    },
    appointed: {
      facts: { reception: 'engaged' },
      lean: 'key',
      entry: 'I engaged Nadia Berg as night receptionist, with effect from three years ago.',
      line: '“Thank you, sir.” She writes it in, and blots it, and looks at it. “I had wondered,” says Nadia Berg, “about the money.”',
      thought: ['Arithmetic', 'Three years of nights. She will have the figure.'],
      choices: [register],
    },
    staying: {
      facts: { reception: 'guest' },
      lean: 'key',
      entry: 'I told Nadia Berg that if nobody had engaged her she must have been a guest. She signed in.',
      line: 'She looks round at the rack, with all the keys on it. “With breakfast, sir?” With breakfast, you tell her. She turns the register about, walks round to the other side of the desk, and signs in underneath the gentleman from the company. “Two,” says Nadia Berg.',
      choices: [register],
    },
    shoes: {
      facts: { reception: 'hers' },
      aside: true,
      morale: 1,
      entry: 'Nadia Berg would have come to work here whatever anybody had written back. She has put herself in the register, as the manager on duty.',
      line: 'She considers it, with the pen up. “I should have come anyway, sir,” says Nadia Berg. It has surprised her. “I had bought the shoes.” She turns forward to tonight, and on the line for the manager on duty, which is empty all the way back, she puts her own name.',
      choices: [register],
    },
    house: {
      give: 'house-token',
      line: '“Lost property passes to the Night Manager after a year and a day.” She takes a small brass token out of a drawer under the desk, stamped with a moth and the number 26. “The house half. Nobody has ever asked for one.” She writes it in the register, very small, under eleven years of the same name. “Sir.”',
      thought: ['Duty', 'The house half. A building keeps a second key to everything, for the man who is supposed to come and ask.'],
      choices: [register],
    },
  },
}
const counted = reply('“Something else.”', 'hub')
// What went out at eleven is on her table before he is. If nobody said who, he
// can say it to her.
const heardIt = (s) => (s.facts.eleven === 'correction' || s.visited('who') ? 1 : 0)
const onTable = (s) => proofs.filter((id) => s.knows[id]).length + heardIt(s)
const marta = {
  id: 'marta',
  role: 'Hotel Laundry',
  title: 'A full house',
  at: [400, 390, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A broad woman in a grey overall at the mangle, feeding sheets through and counting them out under her breath. Every sheet comes out of the rollers pressed and goes on a stack for a full house.',
      line: (s) =>
        s.wearing('dinner-jacket')
          ? '“Forty-one.” She looks at the jacket, and at you in it. “Wear it properly or take it off.”'
          : '“Forty-one. Forty-two.” She does not look up. “Vale.”',
      thought: ['Instinct', 'Not your first name, and not Mister. The surname, the way she would say the name of a stain she has been asked to get out.'],
      choices: [reply('“Who are the sheets for?”', 'full'), reply('“You know me.”', 'vale')],
    },
    hub: {
      line: (s) =>
        s.facts.dancing === 'cadence'
          ? '“They’ve stopped, upstairs. I heard it come through the ceiling.” She is folding, not counting.'
          : s.visited('table')
            ? 'She is folding, not counting.'
            : '“Forty-three.” The mangle turns.',
      choices: [
        reply('“Who are the sheets for?”', 'full', (s) => !s.visited('full')),
        reply('“You know me.”', 'vale', (s) => !s.visited('vale')),
        reply('“You were on the picket.”', 'picket', (s) => s.visited('vale') && !s.visited('picket')),
        reply('“I kept the door shut.”', 'who', (s) => s.facts.eleven === 'notice' && !s.visited('who') && !s.visited('table')),
        reply('“She came. I can prove it.”', 'short', (s) => s.visited('picket') && onTable(s) < 3 && !s.visited('short')),
        reply('“She came. I can prove it.”', 'table', (s) => s.visited('picket') && onTable(s) >= 3 && !s.visited('table')),
        reply('“And there’s this.”', 'tin', (s) => s.made() && s.visited('short') && onTable(s) < 3 && !s.visited('tin')),
        reply('“The Bureau has returned the pledge.”', 'returned', (s) => s.facts.pledge === 'returned' && !s.visited('returned')),
        reply('“Lennart Fors has stopped bowling.”', 'stopped', (s) => !bowling(s) && s.visited('picket') && !s.visited('stopped')),
        reply('“Signe Lindholm has the lift.”', 'lift', (s) => riding(s.facts) && s.visited('vale') && !s.visited('table') && !s.visited('lift')),
        ...measure,
        { text: 'Leave her counting', leave: true },
      ],
    },
    lift: {
      line: '“Then she can wait in it,” says Märta Söderlund. “It’s further in than she got last time.” The mangle turns once more, all the way round, before she has heard that.',
      thought: ['Instinct', 'Last time. Leave it where it is. Do not so much as look at it.'],
      choices: [counted],
    },
    stopped: {
      direction: 'She takes her foot off the mangle.',
      line: (s) =>
        s.facts.lanes === 'won'
          ? '“Carried?” You tell her, two for. She stands with a corner of the sheet in each hand. “Won, then. On the night.” She shakes it out so that it cracks. “Eleven years I’ve folded like a woman who lost.”'
          : '“You closed him.” She puts her foot back. “He was the only one of us who never went back. You could hear him down the hoist, if you put your ear to it. We all did.” The mangle turns. “I’ll not say what I think. You’ve a round to finish.”',
      choices: [counted],
    },
    cider: {
      minutes: 1,
      entry: 'Märta Söderlund stopped the mangle for the strike cider.',
      direction: 'She stops the mangle. She looks at the jug, wipes the starch measure out on her overall, and stands it on the folding table, exactly in the middle.',
      line: (s) =>
        s.visited('table')
          ? '“The Lindholm woman,” says Märta Söderlund. It takes you a moment to see that it is a toast.'
          : '“I’ll not say who to,” says Märta Söderlund, and takes it like medicine.',
      choices: [putIn, counted],
    },
    putin: {
      line: '“A sheet.” She turns a corner down. “It wanted straining, and they were all for using Lennart’s shirt. I took one off the top of the Gala pile. It came up brown. I’ve boiled it every Friday for eleven years.” She nods at the stack. “It’s at the bottom. I always know which it is.”',
      thought: ['Observation', 'Four hundred and eleven sheets for a full house, and one that was at the fire.'],
      choices: [counted],
    },
    // Her minute counts double: the other seven do what she does.
    returned: {
      lend: 2,
      direction: 'She stops the mangle with the sheet half through it.',
      line: '“Has it.” She looks at her wrist, where there is nothing. “Eleven years I’ve been a sheet short at twenty to, and I thought it was my counting.” She feeds the rest of the sheet in. “Have a minute, then. Have two. The others will give theirs when they hear I did, and I won’t have you going round asking them.”',
      thought: ['Arithmetic', 'Two minutes back on the clock. The first anyone from the picket has given you.'],
      choices: [counted],
    },
    full: {
      line: '“A full house. The Gala.” Forty-four. “Two hundred and six rooms, two sheets a bed, changed nightly. The owners never retired, so the Gala never ended, so the house is full.” She lifts the stack and squares it. “Somebody has to keep it ready.”',
      thought: ['Arithmetic', 'Four hundred and twelve sheets a night, for one guest who sleeps in a chair. Eleven years of them.'],
      choices: [counted],
    },
    vale: {
      line: '“I know two.” She feeds a sheet in. “One stood up in the chapel on strike night and said, he’ll open. The other one sat at the desk.”',
      thought: ['Duty', 'He’ll open. Your father said it about you, in front of all of them, and they pledged on it.'],
      choices: [counted],
    },
    picket: {
      learns: { heOpen: true },
      line: '“Nineteen hours. Soup.” She says it to the mangle. “I gave my minute in the chapel like the rest, on your father’s word. You didn’t open. They took the minutes. I came back under the settlement and I chose this.” She lays a sheet on the stack. “Linen. Linen does what it’s told.”',
      thought: ['Composure', 'Seven others went back with her, and what she thinks of the Vales and of the Lindholm woman, they think.'],
      choices: [sorry(reply('“I’m sorry.”', 'sorry')), plainly(reply('“I didn’t open.”', 'plain')), counted],
    },
    // It stops for proof (7.12). It does not stop for this.
    sorry: {
      line: '“Are you,” says Märta Söderlund. The mangle goes on turning. She gives you two corners of a sheet to hold, and when it is folded she takes them back, and counts it.',
      choices: [counted],
    },
    plain: {
      line: (s) =>
        s.facts.eleven === 'correction'
          ? '“So I heard,” says Märta Söderlund, and gives you two corners of a sheet.'
          : '“No,” says Märta Söderlund. She gives you two corners of a sheet. It is the first thing a Vale has told her that turned out to be so.',
      choices: [counted],
    },
    short: {
      line: '“On the table.” She points at the folding table with her chin and does not stop. “Three. Not one, not two. Three things on my table that say she came, and I’ll hear it.”',
      thought: (s) => ['Arithmetic', 'You could lay ' + ['nothing', 'one thing', 'two things'][onTable(s)] + ' on it. She said three.'],
      choices: [counted],
    },
    who: {
      minutes: 1,
      entry: 'I told Märta Söderlund who kept the side door shut. She counted it.',
      direction: 'She takes her foot off the mangle.',
      line: (s) =>
        (s.facts.said === 'twelve' ? '“That was <i>you</i>?” says Märta Söderlund.' : '“You could have said that at eleven,” says Märta Söderlund.') +
        ' She looks at the loudspeaker, and at you, and clears a space on the folding table with the side of her hand. “That’s one.”',
      choices: [counted],
    },
    tin: {
      minutes: 1,
      learns: { exposed: true },
      cue: (s) => (s.knows.glove ? 'tape-glove' : 'tape'),
      entry: 'I put a made knock on Märta Söderlund’s table. She rang Olaf Brandt and held the receiver to it. It is not a proof any more.',
      direction: 'You stand the recorder on the folding table, with the label towards her.',
      line: '“And what’s that?” The knock, you tell her. She listens to it with her arms folded, twice. “I’d not know,” says Märta Söderlund. “I was on the soup.” She takes the house telephone off its hook, dials two figures, and holds the receiver to the lid. You can hear a cellar, being quiet. Then you can hear Olaf Brandt say one word. She hangs up. “‘Hollow,’” says Märta.',
      thought: ['Arithmetic', 'That is not one more. She is looking at you as if there might be one fewer.'],
      choices: [counted],
    },
    table: {
      learns: { tabled: true },
      morale: 1,
      minutes: 2,
      entry:
        'I laid my proofs on Märta Söderlund’s folding table, and she counted three, and said it: then she came. Märta speaks for the seven who went back under the settlement. The Lindholm woman can come through the laundry.',
      direction:
        'You lay them out on the folding table between the stacks, one at a time. She stops the mangle. She reads each one with her hands flat either side of it, the way she would check a sheet for a mark.',
      line: (s) =>
        (heardIt(s) && proofs.filter((id) => s.knows[id]).length === 2 ? '“Two,” she says. “And the one I heard.” She counts them again, on the table and off it. ' : '') +
        '“Then she came.” She picks up the sheet she was holding and folds it, in half, in quarters, and does not count it. “She can come through here, the Lindholm woman. Tell her the table’s cleared.”',
      thought: ['Duty', 'Eight people went back under the settlement and each kept a piece of the strike going. One of them has just put hers down.'],
      choices: [counted],
    },
  },
}

// The Lamp Ballroom. An agency pair engaged for one evening, eight o'clock
// until the owners retire. They turn on one pivot and answer in turns, a
// sentence per turn of the floor, and they do not agree: one conversation,
// two speakers. Order 318 is ended at the piano (things.js).
const ludvig = 'Ludvig Bergman'
const roundAgain = reply('“Something else.”', 'hub')
const turning = (s) => !['struck', 'cadence'].includes(s.facts.dancing)
const couple = [
  reply('“Who engaged you?”', 'agency', (s) => !s.visited('agency')),
  reply('“Would you stop?”', 'stop', (s) => turning(s) && !s.visited('stop')),
  reply('“Why doesn’t it end?”', 'end', (s) => s.visited('agency') && turning(s) && !s.visited('end')),
  reply('“Your knee.”', 'knee', (s) => s.visited('stop') && !s.visited('knee')),
  reply('“Have you ever sat down together?”', 'sugar', (s) => s.visited('stop') && !s.visited('sugar')),
  reply(
    '“There is nobody on twelve to retire.”',
    'retired',
    (s) => (s.knows.mirror || s.knows.chair) && s.visited('stop') && turning(s) && !s.visited('retired'),
  ),
  reply('“Go home.”', 'home', (s) => s.facts.dancing === 'cadence' && !s.visited('home')),
]
const alva = {
  id: 'alva',
  // He turns on the same pivot and answers inside her conversation.
  partner: 'Ludvig Bergman',
  role: 'The Lamp Ballroom',
  title: 'One evening',
  at: [490, 385, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction: (s) =>
        turning(s)
          ? 'A couple going round the floor in hold, to a radio over the door: a woman in a long dress, and a tall man in tails who takes the weight off his left knee on every third beat. They answer over each other’s shoulders, a sentence a turn.'
          : 'A couple standing in hold in the middle of the floor, a woman in a long dress and a tall man in tails. Neither of them is turning.',
      line: (s) =>
        s.facts.dancing === 'cadence'
          ? '“Thank you.” Her arms have not caught up with her yet. “I’m going home. In a minute.”'
          : s.facts.dancing === 'struck'
            ? '“You struck it.” She does not let go of him. “So now we are standing in the middle of the floor.”'
            : s.wearing('dinner-jacket')
              ? '“If you’re cutting in, wait for the end of the phrase.”'
              : '“Sjödin. Agency. Engaged for one evening.”',
      others: (s) => [
        [
          ludvig,
          s.facts.dancing === 'cadence'
            ? 'He inclines his head: the bow that goes with the end of a set. “That was properly done, sir.”'
            : s.facts.dancing === 'struck'
              ? '“We are waiting for the end of the phrase, sir.”'
              : s.wearing('dinner-jacket')
                ? 'They go round. “There isn’t one, sir.”'
                : 'They go round. “Bergman. Until the owners retire, sir. They have not retired.”',
        ],
      ],
      thought: (s) =>
        turning(s) ? ['Attention', 'There is a ring worn into the parquet as wide as their turn. Eleven years of it.'] : null,
      choices: couple,
    },
    hub: {
      line: (s) => (turning(s) ? 'They come round again.' : 'They are still in hold.'),
      choices: [...couple, { text: 'Step back off the floor', leave: true }],
    },
    agency: {
      line: '“The agency. The Winter Gala, one evening, dress and tails, eight o’clock until the owners retire.”',
      others: [[ludvig, 'Round. “I liked the wording. It sounded permanent.”']],
      thought: ['Arithmetic', 'One evening, eleven years long. Somebody at an agency is still waiting to send the invoice.'],
      choices: [roundAgain],
    },
    stop: {
      line: '“Tonight.” She has had the answer ready for years. “I have a daughter. I see her in the afternoons. She comes up in the service lift and does her homework at that table, and I dance past. She was four. She is fifteen.”',
      others: [
        [
          ludvig,
          'Round. “No.” Round. “I have a knee, sir, and nothing else booked. A man with a knee is not engaged twice. If the owners retire, I should like to hear it from them.”',
        ],
      ],
      thought: (s) =>
        s.knows.post
          ? ['Duty', 'Dancing to continue until the owners retire. The line is in your book. So are both of them.']
          : ['Composure', 'Ending it means taking her side against his. They have never been on different sides of anything but this.'],
      choices: [roundAgain],
    },
    end: {
      learns: { noEnd: true },
      line: '“Because it’s a waltz, and you stop a waltz at the end of the phrase, and the phrase doesn’t end. The copy on the radio goes C, E, G at the end of the last waltz, and then it goes back to the top. You can’t bow on a G.”',
      others: [[ludvig, 'Round. “I will not.”']],
      thought: (s) =>
        s.met('oona', 'cut')
          ? ['Memory', 'Oona’s cut. The copy is a bar short, and they have danced on the edge of it for eleven years.']
          : ['Memory', 'Three notes, and no fourth. You know exactly what it is to stop on a G.'],
      choices: [roundAgain],
    },
    knee: {
      speaker: ludvig,
      line: '“It goes on the turn. It went in the second year.” Round. “If I stop, sir, I shall have to sit down. And then I shall have to get up.”',
      thought: ['Composure', 'He is not afraid of the dancing ending. He is afraid of the chair.'],
      choices: [roundAgain],
    },
    sugar: {
      line: '“Never. Eleven years in hold and never once at the same table. I don’t even know if he takes sugar.”',
      others: [[ludvig, 'Round. “Two.”']],
      thought: ['Attention', 'She looks at him. It is possible nobody has looked at him for some time.'],
      choices: [roundAgain],
    },
    retired: {
      speaker: ludvig,
      line: '“Is there not.” It is not a question. For the first time he looks at you and not over her. “Then they are not coming down to say so.” Round. “If it’s to end, sir, play us out. Properly. I won’t stop on a G.”',
      thought: ['Instinct', 'Not a yes. A condition. It is the most he has agreed to in eleven years.'],
      choices: [roundAgain],
    },
    home: {
      line: '“In a minute.” She laughs, which surprises them both. “It’s in the arms. Eleven years of it. I have to let go a finger at a time.”',
      others: [[ludvig, '“So do I,” he says, and does not.']],
      thought: ['Attention', 'Neither of them has let go yet.'],
      choices: [roundAgain],
    },
  },
}

// 87. The Glass Car is held for the company's traveller, who has his
// ticket clipped every evening and never gets on. Sylvia asks for a running
// order to his face; Ines keeps the quay station's end of the line.
const platformBack = reply('“Something else.”', 'hub')
const traveller = {
  id: 'malte',
  role: 'Ticket Rotunda',
  title: 'The company’s traveller',
  at: [200, 252, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A man in a good grey coat on the bench by the lift, with a briefcase on his knees and both hands flat on it. A clipped ticket in his hatband.',
      line: (s) =>
        s.wearing('dinner-jacket')
          ? '“Ah. You’re with the Gala.” He half rises, and thinks better of it. “Engman. Imperial Moth, silks. I’m waiting for the car.”'
          : '“Engman. Imperial Moth, silks.” He does not get up; he has the briefcase. “I’m waiting for the car.”',
      thought: ['Observation', 'The briefcase is locked, and his thumb is over the lock.'],
      choices: [reply('“Where to?”', 'where'), reply('“What are you waiting to deliver?”', 'carbon')],
    },
    hub: {
      line: (s) =>
        s.met('malte', 'quay') ? 'He is standing, with the briefcase in his hand instead of on his knees.' : 'He settles the briefcase.',
      choices: [
        reply('“Where to?”', 'where', (s) => !s.visited('where')),
        reply('“What are you waiting to deliver?”', 'carbon', (s) => !s.visited('carbon')),
        reply('“Who is the second breakfast for?”', 'second', (s) => s.knows.breakfast && !s.visited('second')),
        reply('“You listen at the mirror.”', 'listen', (s) => s.knows.mirror && !s.visited('listen')),
        reply(
          '“The car goes at half past. To the quay station.”',
          'quay',
          (s) => s.facts.car === 'running' && !s.visited('quay'),
        ),
        { text: 'Leave him his bench', leave: true },
      ],
    },
    where: {
      line: '“Head office.” He looks across at the conductor. “The last car is held for me. I have my ticket clipped every evening, and then I come back to the bench.” He turns the briefcase a little, square to his knees. “The company’s traveller doesn’t travel without something to report.”',
      thought: ['Instinct', 'He is not waiting for the car. The car is waiting for him, and he knows it, and that is worse.'],
      choices: [platformBack],
    },
    carbon: {
      learns: { post: true, carbon: true },
      minutes: 1,
      entry:
        'Malte Engman, the company’s traveller, has carried a carbon of the settlement for eleven years. He read me its first line: the post of Night Manager was abolished at 08:14 the morning after the Gala, and its duties passed to the night porter, who reports to no one.',
      direction:
        'He looks at you for a long time. Then he unlocks the briefcase, takes out one sheet of grey flimsy, and holds it where you cannot reach it.',
      line: '“I can’t hand over company papers. I can read them.” He reads in his salesman’s voice, the one for silks. “Schedule of posts abolished, with effect from 08:14. One. Night Manager. Duties, keys and standing orders to pass to the Night Porter, who shall report to no one.” He lowers the sheet. “There are ten more. I was to carry it to head office. By the time I could face the car there was no head office.”',
      thoughts: [
        ['Duty', 'Report to no one. Then every order in the book has been yours to strike since before breakfast, eleven years ago.'],
      ],
      thought: (s) =>
        s.met('karin', 'opened')
          ? ['Arithmetic', 'The same line as the parcel Karin held, in carbon. Two copies of one sentence, and both of them kept in the building.']
          : ['Instinct', 'Bells and tickets are for a man who is sent for. Nobody sends for the man in charge.'],
      choices: [platformBack],
    },
    second: {
      line: '“Head office. In case.” He smiles, and it costs him something. “They laid two the first morning, and I hadn’t the heart to send one back. Now it’s the only thing I order.”',
      thought: ['Appetite', 'He eats round the edges of his own, slowly, so as to be still at it if anybody sits down.'],
      choices: [platformBack],
    },
    listen: {
      line: '“For the lift. If anybody came down from twelve, I should have someone to report to, you see.” He rubs his left shoulder without noticing he is doing it. “Nobody has.”',
      thought: ['Observation', 'The left shoulder of the good grey coat is worn shiny, in a patch the size of a hand.'],
      choices: [platformBack],
    },
    quay: {
      line: '“Not head office.” He considers the briefcase. “No. There isn’t one.” Then he stands, for the first time since you came in. “The quay, then. I shall travel without a report. I’ve never done that.”',
      others: (s) =>
        s.partner()
          ? [
              ['Signe Lindholm', (cleared(s) ? '“I had' : '“I’ve had') + ' one eleven years,” says Signe, who is holding the lift. “You’ll not miss it.”'],
              ['Malte Engman', 'He lifts the briefcase an inch, to see.'],
            ]
          : undefined,
      thought: ['Composure', 'He holds the briefcase by the handle now, the way you carry a thing you might put down.'],
      choices: [platformBack],
    },
  },
}
const conductor = {
  id: 'sylvia',
  role: 'Ticket Rotunda',
  title: 'A proper running order',
  at: [410, 330, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A woman in a conductor’s uniform, cap square, a ticket punch on a chain at her belt, standing in the middle of the rotunda as if it were a platform.',
      line: (s) =>
        s.knows.post
          ? '“You’re the one with the book.” She does not say how she knows. “Sign me a running order and I’ll have her out by quarter past.”'
          : '“Sign me a running order and I’ll have her out by quarter past.” She says it the way other people say good evening. “No? Same as every night, then.”',
      thought: (s) =>
        s.knows.post
          ? ['Instinct', 'The first person in the building to ask you for an order to your face. It is the easiest line in the book.']
          : ['Duty', 'A running order is the Night Manager’s to give. You are the night porter. You have nothing to say to that.'],
      choices: [
        reply('“Why won’t it go?”', 'terms'),
        reply('“Clip my ticket.”', 'clip', (s) => s.has('tickets') && !s.knows.ticketSpent),
      ],
    },
    hub: {
      line: (s) =>
        s.facts.car === 'running'
          ? 'She is checking her watch against the rotunda clock.'
          : s.facts.car
            ? 'She is standing in the middle of the floor with nothing to wait for.'
            : '“Running order?”',
      choices: [
        reply('“Why won’t it go?”', 'terms', (s) => !s.visited('terms')),
        reply('“Clip my ticket.”', 'clip', (s) => s.has('tickets') && !s.knows.ticketSpent),
        reply('“I can sign it.”', 'order', (s) => s.knows.post && !s.facts.car),
        reply('“What time do you make it?”', 'watch', (s) => returned(s) && !s.visited('watch')),
        ...measure,
        { text: 'Leave her to her floor', leave: true },
      ],
    },
    cider: {
      minutes: 1,
      entry: 'Sylvia Håkansson had her strike cider out of the cup of her flask, filled to the line.',
      direction: 'She unscrews the cup from her flask and holds it out at arm’s length, dead level, as if there were a line on it.',
      line: (s) =>
        s.facts.car === 'running'
          ? '“One. I’m on a car tonight.” She drinks it looking at the clock.'
          : '“I’m not going anywhere,” says Sylvia Håkansson. “To the brim.”',
      choices: [putIn, platformBack],
    },
    putin: {
      line: '“Four hundred turns. There was no current. That was us. So somebody had to turn the press by hand, and I’ve the arm for it.” She shows you, on a handle that is not there, and her boots do something on the marble. “It’s only a hand brake that goes the other way. The trumpet kept time. You try turning a thing four hundred times to anything but a waltz.”',
      choices: [platformBack],
    },
    watch: {
      minutes: 1,
      entry: 'Sylvia Håkansson has her own watch back. Every running order she has drafted since the strike has come out a minute short.',
      direction: 'She looks at her wrist, which is the company’s. Then she puts a hand to her breast pocket, and takes out one that is hers.',
      line: (s) =>
        '“They agree.” She looks from one to the other. “I’ve drafted a running order every night since I came back, in case. Every night it comes out a minute short. I put it down to the company.” ' +
        (s.facts.car === 'running'
          ? 'She puts them both away. “I’ll want all of it tonight. I’ve a car out at half past.”'
          : s.facts.car === 'struck'
            ? 'She looks at the cap in her other hand. “Well. I was only going home.”'
            : 'She looks at the lift doors. “I’d lend it to anybody who was going somewhere. Nobody is, so far.”'),
      choices: [reply('“I am.”', 'lent', (s) => s.facts.car === 'struck'), platformBack],
    },
    lent: {
      lend: true,
      line: '“Go on, then. I shan’t miss it.” She winds hers once, for the look of the thing. “Mind the doors.”',
      thought: ['Arithmetic', 'One minute back on the clock. She gave it the way she would have held a door.'],
      choices: [platformBack],
    },
    terms: {
      line: '“Posted terms. The crew walked out at six on Gala morning, and she came back to the shed and stopped. She goes out again on a proper running order from the Night Manager.” She touches the punch at her belt. “I came back under the settlement. I’ve asked every night since, in the same words. Nobody’s said no. Nobody’s said anything.” A nod at the bench. “And I clip his ticket. He never gets on.”',
      thought: ['Composure', 'She is not on strike and she is not at work. She is waiting for paperwork, which is the most patient thing a person can do.'],
      choices: [platformBack],
    },
    clip: {
      learns: { ticketSpent: true },
      entry: 'Sylvia Håkansson clipped both ferry tickets for the 23:40. They cannot be refunded now.',
      direction: 'You hold out the two ferry tickets. She reads them as if they were hers to read.',
      line: '“Twenty-three forty, from the quay. The quay station’s on my line.” Click. Click. A clean hole in each. “There. Spent. They don’t refund a clipped ticket at the hut, so don’t try.”',
      thought: ['Instinct', 'The refundable kind, as always. Not any more.'],
      choices: [platformBack],
    },
    order: {
      direction:
        'You open the Night Book at 87. Hold the last car for the company’s traveller. She has seen the book before, and is careful not to look at it.',
      line: '“Well?”',
      choices: [
        reply(
          'Write her a running order: out at half past, to the quay station, the company’s traveller aboard.',
          'running',
        ),
        reply('Let it stand, and initial it.', 'kept'),
        reply('Strike it.', 'struck'),
        reply('Close the book.', 'hub'),
      ],
    },
    running: {
      facts: { car: 'running' },
      lean: 'key',
      morale: 1,
      minutes: 2,
      entry:
        'Order 87, amended in my hand: a running order for the Glass Car. Out at 23:30 to the quay station, the company’s traveller aboard. Sylvia Håkansson has it under her cap.',
      direction: 'You write it on a page torn out of the back of the book, and sign it. She takes it in both hands.',
      line: '“Half past. Timetabled.” She reads it twice, folds it once and puts it under her cap. “I’ll have her ready by quarter past. Anybody for the quay is aboard by half, sir, or they walk.”',
      thought: ['Duty', 'You could have written it any night in eleven years. Nobody told you it was yours to write.'],
      choices: [platformBack],
    },
    kept: {
      facts: { car: 'kept' },
      lean: 'blotter',
      entry: 'Order 87 stands, over my initials. The last car is held for the company’s traveller.',
      line: '“Same words tomorrow, then.” She goes back to the middle of the floor, and stands there.',
      thought: ['Duty', 'Held for a man who will not get on. It is the tidiest order in the book.'],
      choices: [platformBack],
    },
    struck: {
      facts: { car: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 87, struck. The last car is not held now, and nobody has sent it anywhere. Sylvia Håkansson says she will go home.',
      line: '“Struck.” She looks at the line, and at you. “That’s not an order, sir, that’s a crossing-out. She’s not held now, and she’s not sent. She’s a car in a shed.” She unpins her cap and holds it. “I’ll go home, then. In a minute. First time.”',
      thought: ['Composure', 'You have let her off. You have not let her go anywhere.'],
      choices: [platformBack],
    },
  },
}
const guard = {
  id: 'ines',
  role: 'Platform Nine',
  title: 'One mark',
  at: [360, 272, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A woman in a ferry company greatcoat and a guard’s cap, the company’s badge on it, not the tower’s. She is standing under a lamp post with a dead lamp on it, a green flag rolled under her arm.',
      line: '“Sundin. Quay station.” She looks you up and down. “You’re Vale. The porter.”',
      thought: ['Attention', 'Not the tower’s uniform. The ferry company’s, kept up, with a sixteen-year bar on the sleeve.'],
      choices: [reply('“What do you do up here?”', 'guard'), reply('“Signe Lindholm.”', 'signe')],
    },
    hub: {
      line: (s) => (s.visited('clear') ? '“Vale.”' : '“Porter.”'),
      choices: [
        reply('“What do you do up here?”', 'guard', (s) => !s.visited('guard')),
        reply('“Signe Lindholm.”', 'signe', (s) => !s.visited('signe')),
        reply('“The report’s been amended. She came.”', 'clear', (s) => s.visited('signe') && cleared(s) && !s.visited('clear') && s.facts.eleven !== 'correction'),
        reply('“Here it is on paper.”', 'clear', (s) => s.visited('signe') && cleared(s) && !s.visited('clear') && s.facts.eleven === 'correction'),
        reply('“There’s a bulb in it now.”', 'green', (s) => s.knows.greenLamp && !s.visited('green')),
        { text: 'Leave her on the platform', leave: true },
      ],
    },
    guard: {
      line: '“Guard. This is the quay station’s end of the line. The car comes down to me, or it did.” She lifts her chin at the lamp. “And that. A guard shows green for a colleague who’s on the way, and the boat waits nine minutes for them, and not one more.” She looks up at it. “No bulb. The company stopped paying for bulbs.”',
      thought: ['Arithmetic', 'The ferry is the 23:40. Nine minutes is a long time from up here.'],
      choices: [platformBack],
    },
    signe: {
      line: '“I took the union’s booking that night. Relief porter, the tower, side door, twenty to twelve. I wrote out her card myself.” She says the next part to the lamp. “The tower’s report came back: nobody at the door. A porter’s log outranks a guard’s opinion. So I entered the mark on her sheet. Me. Sixteen years, never missed a sailing, and one mark, in my hand.” A pause. “I’ve never believed it.”',
      thought: (s) =>
        cleared(s)
          ? ['Composure', told(s) ? 'She has heard it. She wants to see it.' : 'The report has been amended. She does not know yet.']
          : ['Duty', 'Your log. Her mark. Ines’s hand was only doing what yours told it.'],
      choices: [platformBack],
    },
    clear: {
      learns: { markStruck: true },
      morale: 1,
      minutes: 1,
      entry:
        'Ines Sundin struck the mark off Signe Lindholm’s sheet, in front of me, against the amended report. The ferry company’s paper is put right.',
      direction:
        'She reads the amended line twice, standing under the dead lamp. Then she takes a ledger out of the guard’s box at the end of the platform and opens it at L.',
      line: 'She strikes the mark through once, with a ruler, in front of you, and initials it. “There. Witnessed.” She closes the ledger. “That’s the company’s paper put right. The rest of it’s yours.”',
      thought: ['Composure', 'One line, ruled through. It took her four seconds. It took you eleven years to bring it.'],
      choices: [platformBack],
    },
    green: {
      line: '“So there is.” She looks at it, and at you, and at the clock on the post. “I show green for a colleague. You’re not company.” Then, before you can say anything: “But the car’s on my line, and anybody on the car is a passenger in transit, and I hold for those. Aboard by half past, Vale.”',
      thought: ['Instinct', 'Nine minutes, held, for you. Nobody has held anything for you before.'],
      choices: [platformBack],
    },
  },
}

// The roof. She was at the fire with honey toast, walked back in with the
// rest and kept walking, up. She likes the night, and is the argument
// against striking every line. Her one unsettled thing is on a table on B7.
const roofBack = reply('“Something else.”', 'hub')
const down = {
  facts: { frida: 'down' },
  aside: true,
  minutes: 1,
  entry: 'Frida Östman has gone down the bee ladder to breakfast. I am to mind the moths.',
  direction: 'The can goes on pouring for some time after the pot is full.',
  others: [
    [
      'Frida Östman',
      'She takes her hat off, looks at it, and puts it back on. “He’s only ever seen me in the hat.” She puts the can down where nobody will fall over it. “Mind the moths for me. They don’t need anything. Just mind them.”',
    ],
  ],
  thought: ['Observation', 'She does not hurry. She does not look where she puts her feet, either, for the first time tonight.'],
  choices: [{ text: 'Let her by', leave: true }],
}
const counting = (s) => s.visited('twentieth') && s.minutes() >= bell
const frida = {
  id: 'frida',
  role: 'Rooftop Greenhouse',
  title: 'What opens in the dark',
  at: [459, 595, 0],
  away: (facts) => !!facts.frida,
  elsewhere: { beekeeper: { at: [562, 354, 0], role: 'The Beekeeper’s Flat', away: (facts) => !facts.frida } },
  start: 'hello',
  nodes: {
    hello: {
      minutes: 1,
      entry: 'Frida Östman keeps the greenhouse on the roof and the bees under it. She is the first person tonight who did not want anything changed.',
      direction:
        'A woman in a straw hat, watering something in the dark by ear. She puts up one finger: wait. A white moth the size of a hand comes down past the lamp and settles on the rim of the can.',
      line: (s) =>
        s.wearing('veil')
          ? '“There. You can put your foot down now. Look where, first.” Then she looks at you. “That’s my hat. Keep it on. The bees will think better of you.”'
          : '“There. You can put your foot down now, porter. Look where, first.”',
      choices: [reply('“What are they?”', 'moths'), reply('“You were on the picket.”', 'picket'), roofBack],
    },
    hub: {
      line: (s) =>
        s.visited('moth')
          ? '“Is she still on there?” says Frida Östman. She is.'
          : s.facts.table && s.visited('twentieth')
            ? 'She has a twig in her hatband, with something brown and ordinary on the end of it. “She’s due at twenty to,” says Frida. “Who is?” says Bengt. “Wipe your hands,” she says. “You can hold her.”'
            : s.facts.table
              ? '“Mind your feet,” she says, out of habit. There is nothing down here to mind.'
              : s.facts.frida
                ? '“Don’t look at me,” says Frida Östman. “I laid it.”'
                : s.visited('pear')
                  ? 'She has put the pear where she can see it. “Mind your feet.”'
                  : s.visited('watch')
                    ? 'She is watering with one hand, and has the watch in the other. “Mind your feet.”'
                    : '“Mind your feet.” She waters.',
      choices: [
        reply('“Is it time?”', 'moth', (s) => counting(s) && !s.visited('moth')),
        reply('Hand her the pear.', 'pear', (s) => s.facts.pear === 'roof' && s.carrying('pear') && !s.visited('pear')),
        reply('“He says to tell you he’s sat down.”', 'sat', (s) => s.met('bengt', 'tell') && !s.facts.frida),
        reply('“Bengt is at your table. He won’t touch it.”', 'wont', (s) => s.met('bengt', 'table') && !s.met('bengt', 'tell') && !s.facts.frida),
        reply('“What are they?”', 'moths', (s) => !s.visited('moths') && !s.facts.frida),
        reply('“You were on the picket.”', 'picket', (s) => !s.visited('picket')),
        reply('“The night’s stuck.”', 'stuck', (s) => !s.visited('stuck') && !s.facts.frida),
        reply('“Who is the other breakfast for?”', 'toast', (s) => s.knows.toast && !s.visited('toast') && !s.facts.frida),
        reply('“He thought you were making fun of him.”', 'fun', (s) => s.visited('toast') && (s.met('bengt', 'toast') || s.met('bengt', 'roof')) && !s.visited('fun') && !s.facts.frida),
        reply('“I ate the toast.”', 'ate', (s) => s.met('toast', 'ate') && !s.visited('ate') && !s.facts.frida),
        reply('“The relief came that night. I kept the door shut.”', 'came', (s) => s.visited('picket') && (cleared(s) || s.knows.blotter) && !s.visited('came') && s.facts.eleven !== 'correction'),
        reply('“Nobody gave her any toast.”', 'none', (s) => s.facts.eleven === 'correction' && !s.visited('came') && !s.visited('none')),
        reply('“The Bureau has returned the pledge.”', 'watch', (s) => returned(s) && !s.visited('watch')),
        ...measure,
        { text: 'Leave her in the dark', leave: true, when: (s) => !s.facts.frida },
        { text: 'Leave them to it', leave: true, when: (s) => !!s.facts.frida },
      ],
    },
    cider: {
      minutes: 1,
      entry: 'Frida Östman had her strike cider out of a honey jar.',
      direction: (s) =>
        s.facts.frida
          ? 'She takes the honey jar off the table, goes round the inside of it with a finger, licks the finger, and holds out the jar.'
          : 'She finds a honey jar among the flowerpots, rinses it at the fountain, not very thoroughly, and holds it out.',
      line: (s) =>
        '“Oh, it’s <i>you</i>,” says Frida Östman, to the jug.' +
        (s.visited('moths') && !s.facts.frida
          ? ' She puts a drop on her finger for the moth, and then remembers.'
          : ' She has it in two goes, and looks into the jar to see where it went.'),
      choices: [putIn, roofBack],
    },
    putin: {
      line: '“Two combs, off the roof. Olaf said one, for it to work on. I said, it’s a <i>strike</i>, Olaf, how often do you have a strike?” She holds the jar up to the lamp. “That’s what the gold is. That’s the lime trees along the front, that is.” She looks at it for a bit. “They had those down in the spring.”',
      thought: (s) => [
        'Appetite',
        'There are no lime trees along the front. ' +
          (s.knows.eaten?.includes('cider') ? 'You have drunk the last of them. They were very good.' : 'What is in the jug is the last of them.'),
      ],
      choices: [roofBack],
    },
    // The can goes down for the second time tonight, and she goes with it.
    sat: {
      ...down,
      line: '“In the chair?” In the chair, you tell her. “He told you to say that.” She is quite sure of it. “Eleven years he goes by with a barrow, and now he’s <i>sat down</i>.”',
    },
    wont: {
      ...down,
      line: '“In the chair?” In the chair, you tell her. “In a shirt?” You tell her about the shirt. “Well, he wouldn’t,” she says. “Not on his own. He’d think it was stealing.”',
    },
    moths: {
      line: '“Silk. The last of the company’s. The whole works hung off these once, and then it hung off a factory, and nobody came up to tell the moths.” She lets this one walk on to her sleeve. “They’ve no mouths. They come out, they have a week, and there’s nothing they need. I’ve never met anybody with less to complain of.”',
      thought: ['Appetite', 'No mouth. You find you are more upset about this than she is.'],
      choices: [roofBack],
    },
    picket: {
      line: (s) =>
        '“I was at the fire. Märta did the soup and I did the toast, on the lid of the drum. Honey. Your father had four.” She ' +
        (s.facts.frida ? 'straightens the cloth on the back of the chair' : 'moves on to the next pot') +
        '. “I put my minute down with the rest. I’d have put it down for the toast. It was good company.”',
      others: (s) =>
        s.facts.frida
          ? [
              ['Bengt Granlund', '“I had three,” Bengt tells the plate.'],
              ['Frida Östman', '“You had six,” says Frida Östman.'],
            ]
          : undefined,
      thought: ['Memory', 'Four slices. It is the first thing anybody has told you about him at that fire that was not about you.'],
      choices: [reply('“And after?”', 'after'), roofBack],
    },
    after: {
      line: (s) =>
        '“They walked us back in at the front, all in a line, and there was a man with a list. I kept walking. I went up until there wasn’t any more up.” ' +
        (s.facts.frida ? 'A bee comes down the ladder and has a look at her sleeve.' : 'The water runs out of the bottom of the pot, and she stops.') +
        ' “Then I thought, well, somebody ought to see to those bees.”',
      choices: [reply('“And you’ve been stuck up here ever since.”', 'stuck', (s) => !s.visited('stuck') && !s.facts.frida), roofBack],
    },
    stuck: {
      minutes: 1,
      line: '“You say ‘stuck’. I say the moths come out at ten and nobody treads on them.” She points the spout into the dark, at something with its flowers shut. “That one opens one night a year. I’ve had a good run of it.”',
      thought: (s) =>
        s.knows.post
          ? ['Duty', 'You have been going through the book with a pencil. It had not crossed your mind that somebody might be living in it.']
          : ['Composure', 'She is the first person you have met tonight who is not waiting for something.'],
      choices: [reply('“Then I should leave it all alone.”', 'alone', (s) => s.knows.post), roofBack],
    },
    alone: {
      line: '“I’d not say that either. I said I like the night. I didn’t say anybody should be made to have it.” She shakes the last drops out of the can. “Ask them. It’s your book. That’s all a book’s for, isn’t it, so you know who to ask.”',
      thought: ['Instinct', 'It is the best account of the job anybody has ever given you, and she gave it to a fern.'],
      choices: [roofBack],
    },
    came: {
      direction: (s) => 'She thinks about this for as long as it takes to ' + (s.facts.frida ? 'butter a slice.' : 'water a fern.'),
      line: (s) => (told(s) ? '“So that was you.” ' : '“Did she.” ') + (s.facts.frida ? 'She looks at the plate.' : 'The can stops.') + ' “Did anybody give her any toast?”',
      thought: ['Composure', 'Everybody else has asked you about the door.'],
      choices: [reply('“No.”', 'none'), roofBack],
    },
    none: {
      line: (s) =>
        '“Nineteen hours, that fire was going, forty yards from where she stood. She could smell it.” She ' +
        (s.facts.frida ? 'wipes the honey knife' : 'fills the can at the fountain') +
        ', and does not look round. “That’s the part I’d mind.”',
      choices: [roofBack],
    },
    toast: {
      minutes: 1,
      learns: { toastFor: true },
      entry: 'The second breakfast behind the yellow door is for Bengt Granlund. Frida Östman has laid it every morning for eleven years, with the door open.',
      direction: 'The water goes on for a moment by itself, on to her boot.',
      line: '“Him. With the pears.” She straightens the can. “He goes by with his barrow, every morning, and he looks at it, and he goes redder than the toast, and he goes on by.”',
      choices: [reply('“Did you ask him in?”', 'asked'), roofBack],
    },
    asked: {
      line: '“The door’s open. It’s got a pear on it.” She looks at you as if you might be able to explain him. “I don’t know how much plainer a person can be.”',
      thought: ['Observation', 'She has told a porter in eleven seconds what she has not told him in eleven years. It is dark, and you are nobody in particular. That is the use of a porter.'],
      choices: [roofBack],
    },
    fun: {
      line: '“Of him?” She puts the can down. “I cut a pear out of a slice of bread every morning. Has he any idea how hard it is to do the stalk?”',
      choices: [roofBack],
    },
    ate: {
      line: '“You did not.” She looks to see. “All of it?” You tell her all of it. She laughs until the moth gets up and moves to the other sleeve. “Eleven years that’s been on that table, and it’s the porter has it. Well. There’s more bread.”',
      thought: ['Appetite', 'It was very good. You did not say so. You should say so.'],
      choices: [reply('“It was very good.”', 'good'), roofBack],
    },
    good: {
      line: '“I know it’s good,” says Frida Östman. “It’s not me that wants telling.”',
      choices: [roofBack],
    },
    pear: {
      take: 'pear',
      morale: 1,
      minutes: 1,
      entry: 'I carried a pear up to Frida Östman from Bengt Granlund. She says to tell him it’s on the table, and that it goes cold.',
      direction: 'She puts the can down to take it. It is the first time you have seen both her hands with nothing in them.',
      line: (s) =>
        '“He’s wiped the saucer.” She turns it round to be sure. “Eleven years I’ve had that door open, and he sends the porter.” She does not seem to mind. ' +
        (s.met('toast', 'ate') ? '“Tell him I’m cutting another. Tell him it goes cold.”' : '“Tell him it’s on the table. Tell him it goes cold.”'),
      thought: ['Appetite', 'You carried that the whole way up here and did not bite it. You would like that written down.'],
      choices: [roofBack],
    },
    // She did not want it back. Then she thinks what it is.
    watch: {
      minutes: 1,
      entry: 'Frida Östman has her watch back. She was going to give the minute away. Then she worked out which moth she has never seen come out.',
      direction: 'She feels in her apron, among the string and the seed packets, and brings out a small steel watch by its strap. She holds it the way you would hold something you had found in a lettuce.',
      line: '“Oh. It ticks.” She does not look pleased. “I never missed it. Have it, if you like, I’ve got all night.” Then she stops. “There’s nineteen come out,” she says slowly. “Every night I count nineteen, and then I look round and there’s twenty. I’ve never once seen the last one do it.”',
      choices: [reply('“Twenty to midnight.”', 'twentieth'), roofBack],
    },
    twentieth: {
      direction: 'She pushes up her sleeve and does up the strap.',
      line: '“Then you can’t have it,” says Frida Östman. “I’m sorry. I’d like to see her come out.”',
      thought: ['Composure', 'The only one of them who did not want it back. You are oddly glad not to be given it.'],
      choices: [reply('“Is it time?”', 'moth', counting), roofBack],
    },
    // Twenty to midnight, upstairs or down, with the minute in it.
    moth: {
      facts: { moth: 'out' },
      aside: true,
      morale: 1,
      entry: 'At twenty to midnight Frida Östman saw the twentieth moth come out. So did I.',
      direction: (s) =>
        s.facts.frida
          ? 'She has the twig out of her hatband and is holding it under the lamp. Bengt has a hand flat underneath, the way he would hold it under a branch. The brown thing on the end has split down one side.'
          : 'She has put the can down, and has her nose almost against the underside of a leaf. She puts up one finger: wait. There is something brown on the leaf, and it has split down one side.',
      line: (s) =>
        '“Nineteen,” says Frida Östman, under her breath. Something white and wet backs out of it, and stops, and seems to think, and ' +
        (s.facts.frida ? 'gets its legs on to his thumb. Nobody moves.' : 'hangs there getting bigger. Neither of you moves.') +
        ' It takes the whole of the minute. “Twenty,” says Frida.',
      others: (s) =>
        s.facts.frida
          ? [
              ['Bengt Granlund', '“What does she eat?” says Bengt, hardly opening his mouth.'],
              ['Frida Östman', '“She doesn’t.”'],
              ['Bengt Granlund', 'He looks at the toast, and then at the moth, and you have never seen a man so sorry for anybody.'],
              ['Frida Östman', 'It goes up round the lamp, once, and comes down on her hat. She holds very still under it. “What’s she doing?” “Sitting,” says Bengt.'],
            ]
          : [['Frida Östman', 'It lets go of the leaf, and goes up, and comes down on her hat. She holds very still under it. “What’s she doing?” Sitting, you tell her.']],
      thought: ['Duty', 'Twenty to midnight, and you are not at any door. Somebody has come in all the same.'],
      choices: [roofBack],
    },
  },
}

// 1440. The Bureau of Borrowed Time keeps everyone's spare minute on account.
// One was drawn the morning after the Gala and has never closed, so the books
// for that night cannot close, and the strikers' pledge stays in the tray.
const ledgerBack = reply('“Something else.”', 'hub')
const keeper = {
  id: 'tom',
  role: 'Watch Hospital',
  title: 'Keeper of Claims',
  at: [395, 295, 0],
  start: 'hello',
  nodes: {
    hello: {
      direction:
        'A small neat man on a stool at the bench under the big lens, with a pocket watch held to his ear. Not listening to it: timing it. A loupe pushed up on his forehead like a third eyebrow.',
      line: (s) =>
        s.has('claim-slip') && !s.has('lease')
          ? '“A claimant.” He does not look round. “Rask. Keeper of Claims. You have come up on another man’s slip, Mr Vale, which is irregular, and you are the first claimant in eleven years, which is more so. Sit down.”'
          : '“A claimant.” He does not look round. “Rask. Keeper of Claims. You have come up on an account number, Mr Vale, so you are entitled to a stool. Sit down.”',
      thought: ['Attention', 'The watch at his ear is going. Every other watch on the bench has stopped, and all of them at twenty to.'],
      choices: [reply('“What is this place?”', 'bureau'), reply('“Whose watch is that?”', 'whose')],
    },
    hub: {
      line: (s) =>
        s.facts.pledge === 'returned'
          ? '“Thirty-four,” he says, to nobody. “Less one, for the post.”'
          : s.facts.books === 'closed'
            ? 'The bench is quiet. Nothing on it is going.'
            : s.facts.minute
              ? 'He has the watch to his ear, and is frowning at it.'
              : 'The watch goes back to his ear.',
      choices: [
        reply('“What is this place?”', 'bureau', (s) => !s.visited('bureau')),
        reply('“Whose watch is that?”', 'whose', (s) => !s.visited('whose')),
        reply('“VALE, E. That’s my account.”', 'account', (s) => s.visited('upside') && s.has('lease') && !s.visited('account')),
        reply(
          '“VALE, E. That’s my account.”',
          'number',
          (s) => s.visited('upside') && !s.has('lease') && !s.visited('number') && !s.visited('account'),
        ),
        reply('“LINDHOLM, S.”', 'lindholm', (s) => s.visited('upside') && !s.visited('lindholm')),
        reply('“The watches in the Claims Hall.”', 'pledge', (s) => !s.visited('pledge')),
        reply('“Would you wind this?”', 'winding', (s) => s.has('service-watch') && !s.visited('winding')),
        reply('“I can sign it.”', 'order', (s) => s.visited('upside') && s.knows.post && !s.facts.books && !s.facts.minute),
        reply('“The minute is finished.”', 'close', (s) => !!s.facts.minute && s.facts.books !== 'closed'),
        reply('“Return the pledge.”', 'returned', (s) => s.facts.books === 'closed' && cleared(s) && !s.facts.pledge),
        reply(
          '“Return the pledge.”',
          'forfeit',
          (s) => s.facts.books === 'closed' && !cleared(s) && !s.visited('forfeit'),
        ),
        { text: 'Leave him to his bench', leave: true },
      ],
    },
    bureau: {
      line: '“The Bureau of Borrowed Time. Everyone in the building has one spare minute on account. Nobody uses it, so it sits with us.” He sets the watch down, face up, still going. “A man may draw his against a stated purpose, and it lasts as long as the purpose does. Most purposes are short. A sneeze. A name on the tip of the tongue.”',
      thought: ['Arithmetic', 'Most. He said most.'],
      choices: [ledgerBack],
    },
    whose: {
      direction:
        'He holds the watch out at arm’s length, face towards you, and winds it. The ledger lies open beside it on the bench, the right way up for him.',
      line: '“I am not permitted to tell you whose. I am permitted to wind it in front of you while you read the name upside down.”',
      thought: ['Composure', 'He is not looking at the ledger. He is looking, carefully, at a point just past your ear.'],
      choices: [reply('Read the name upside down.', 'upside')],
    },
    upside: {
      learns: { drawn: true },
      minutes: 1,
      entry:
        'Tom Rask winds a watch on 1440 that has been going for eleven years. In his ledger: LILJA, T. One minute, drawn at 08:14 the morning after the Gala. Purpose: cup. It has never closed.',
      direction:
        'Upside down, in copperplate: LILJA, T. Night Manager. One (1) minute, drawn 08:14. Purpose: cup. The column for closing is empty. Two lines further down, upside down too, LINDHOLM, S. and VALE, E.',
      line: '“A cup is a short purpose, as a rule,” he tells the watch. “It is dropped or it is caught. This one has done neither.”',
      thoughts: [['Memory', 'The Collector. A quarter past eight, the morning after. Nobody saw him come down to sign anything.']],
      thought: (s) =>
        s.has('claim-slip')
          ? ['Observation', 'The same words as the green slip in your pocket, in the same hand. That one is the counterfoil.']
          : null,
      choices: [ledgerBack],
    },
    account: {
      give: 'blank-slip',
      learns: { ownSlip: true },
      entry: 'I have a minute on account at the Bureau. Never pledged, never drawn. Tom Rask wrote me a slip for it and left the purpose blank.',
      direction: 'You read him the number off the last page of the lease. He finds the line without looking.',
      line: '“VALE, E. One minute. Never pledged, never drawn, never asked about.” He writes out a slip, blots it, and leaves the purpose blank. “Most claimants fill it in at the counter. You may fill it in where you like. It lasts as long as the purpose does, so choose one you can stand.”',
      thought: ['Instinct', 'Eleven years of saying “Give me a minute” to anyone who wanted anything. You had one the whole time. Nobody asked for it.'],
      choices: [ledgerBack],
    },
    number: {
      line: '“Account number?” He waits. “The Bureau pays out on a number, Mr Vale, not on a face. Faces change.” A glance. “Yours has.”',
      thought: ['Memory', 'There was a number on the last page of the lease. The lease is in a box nobody has opened since she left.'],
      choices: [ledgerBack],
    },
    lindholm: {
      line: '“Credited on the night she was booked. The union pledged it, in case the relief was kept waiting on the step.” He turns the ledger round to show you. “Suspended pending appearance. It has been pending for eleven years.”',
      thought: (s) =>
        cleared(s)
          ? ['Instinct', 'Your report says she came, now. Nobody has told the ledger.']
          : ['Duty', 'Pending your report. Everything up here waits on four words in your hand.'],
      choices: [reply('“She appeared. It’s in the book now.”', 'appeared', cleared), ledgerBack],
    },
    appeared: {
      learns: { signeMinute: true },
      line: '“So it is.” He lifts the line out of suspense with one ruled stroke. “Then it is hers, and it will be waiting for her at twenty to midnight. Where she is at twenty to midnight, I gather, is up to you.”',
      choices: [ledgerBack],
    },
    pledge: {
      learns: { pledge: true },
      line: '“Thirty-four watches. The strike committee pledged a minute each, as security that the relief would be let in. Twenty to midnight until nineteen to.” He does not look at the ledger. “The relief was not let in, so the pledge was called. It is called every night, on the minute, and the eight of them still in the building stand where they are for sixty seconds and never know it.”',
      thought: (s) =>
        s.knows.wire
          ? ['Instinct', 'The wire on the minute arbor behind twelve. It is the Bureau that rings at twenty to, not the bell.']
          : ['Duty', 'The minute she knocked in. You have spent it upstairs every night since.'],
      choices: [reply('“How do they get them back?”', 'terms')],
    },
    terms: {
      line: '“When the condition is met and the books close square. The condition was appearance.” He holds up the watch from his ear. “And the books for that night cannot close while one minute drawn on them is still running. This one.”',
      thought: ['Arithmetic', 'Two things, then. The report in your hand, and a cup in somebody else’s.'],
      choices: [ledgerBack],
    },
    winding: {
      learns: { watchWound: true },
      entry: 'Tom Rask wound my father’s service watch. A company watch holds the company’s minute, and nobody ever drew it.',
      direction:
        'He takes it from you as if it might go off, reads the engraving under the loupe, and opens the back with a thumbnail.',
      line: '“Thirty years’ service. Never presented, never wound.” He winds it, eleven turns, listening. “A company watch holds the company’s minute, Mr Vale. Never pledged and never drawn, because nobody thought to. It will be there when you ask for it. Ask for it once.”',
      thought: ['Instinct', 'It is going. It has your father’s pace, a little fast, as if it had somewhere to be.'],
      choices: [ledgerBack],
    },
    order: {
      direction:
        'You open the Night Book at 1440. One minute outstanding. Books for Gala night cannot close. It is not Lilja’s hand. It is copperplate, and the man who wrote it watches you find it.',
      line: '“Mine. I put it in his book the morning after, when the minute did not close.” He considers you. “I did not expect it to be you who read it.”',
      choices: [
        reply('Let it stand, and initial it.', 'kept'),
        reply('Strike it.', 'struck'),
        reply('Close the book.', 'hub'),
      ],
    },
    kept: {
      facts: { books: 'kept' },
      lean: 'blotter',
      entry: 'Order 1440, initialled. One minute outstanding, and the books for Gala night stay open.',
      line: '“Outstanding. Initialled.” He blots it for you. “I shall call the pledge at twenty to, as usual.”',
      choices: [ledgerBack],
    },
    struck: {
      facts: { books: 'struck' },
      lean: 'pencil',
      minutes: 1,
      entry: 'Order 1440, struck. The Bureau writes Lilja’s minute off as a bad debt. It is still running.',
      line: '“Written off.” He rules under the account and does not close it. “A minute written off is still drawn, Mr Vale. It goes on running. I simply stop sending him reminders. The books close with one minute outstanding, and the pledge stays in the tray: it was held against their closing square.”',
      thought: ['Arithmetic', 'Struck is not the same as finished. The cup is still in the air.'],
      choices: [ledgerBack],
    },
    close: {
      facts: { books: 'closed' },
      morale: 1,
      minutes: 1,
      entry: 'Order 1440 is closed. Lilja’s minute is finished, and the Bureau has closed its books for Gala night.',
      direction:
        'He takes the watch from his ear. It has stopped, at a quarter past eight and a little. He lays it on the bench with the others and rules off the account in red, two lines, the way a bookkeeper does it.',
      line: (s) =>
        cleared(s)
          ? '“Closed. Square, as it happens. The report on file says the relief appeared, so the condition is met.” He looks at the Claims Hall door. “Which means I owe thirty-four watches.”'
          : '“Closed. Not square. The report on file still says the relief failed to appear, so the pledge is forfeit.” He looks at the Claims Hall door. “Thirty-four watches, Mr Vale, held against a sentence in your hand.”',
      choices: [ledgerBack],
    },
    forfeit: {
      line: '“Returned on appearance. Appearance is a matter of record, and the record is yours.”',
      thought: ['Duty', 'The report. Put it right, and come back up.'],
      choices: [ledgerBack],
    },
    returned: {
      facts: { pledge: 'returned' },
      morale: 1,
      minutes: 2,
      entry:
        'The Bureau has returned the strikers’ pledge: thirty-four watches. Eight go back to people still in the building, with a minute a night in each, starting tonight. Tom Rask will have to post my father’s.',
      direction:
        'He carries the velvet tray through from the Claims Hall himself and sets it on the bench between you. Thirty-four watches, every one at twenty to twelve. He winds the first, then hands you the key.',
      line: '“Eight to people in the building. The rest to addresses, where we have them.” He turns one over. A plain pocket watch, the case-back scratched with a pin: VALE, A. “And this one I shall have to post.”',
      thought: ['Composure', 'You wind thirty-three watches. Nobody tells you whose was whose, and you do not ask. At twenty to twelve tonight eight people in this building will have a minute they did not know they were missing.'],
      choices: [ledgerBack],
    },
  },
}

export const scripts = {
  'Nadia Berg': resumed(nadia),
  'Märta Söderlund': resumed(marta),
  'Malte Engman': resumed(traveller),
  'Sylvia Håkansson': resumed(conductor),
  'Ines Sundin': resumed(guard),
  'Tom Rask': resumed(keeper),
  'Alva Sjödin': resumed(alva),
  'Klara Lind': resumed(kitchen),
  'Asta Voss': resumed(posing),
  'Frida Östman': resumed(frida),
  'Frank Broman': resumed(frank),
  'Otto Nyberg': resumed(otto),
  'Sara Lund': resumed(sara),
  'Liv Åström': resumed(skater),
  'Petra Moss': resumed(petra),
  'Edith Moss': resumed(edith),
  'Nina Holst': resumed(nina),
  'Gustav Eklund': resumed(gustav),
  'Rolf Ekström': resumed(rolf),
  'Ada Wik': resumed(ada),
  'Leon Strand': resumed(leon),
  'Oona Niemi': resumed(oona),
  'Marit Dahl': resumed(marit),
  'Lennart Fors': lennart,
  'Magnus Falk': magnus,
  // He is met again at the monitors, so a forced lid is the first thing he says.
  'Dag Nordin': resumed(dag, 'watch'),
  'Selma Vale': selma,
  'Ivar Nord': ivar,
  'Vera Holm': vera,
  'Mira Wallin': mira,
  'Bengt Granlund': bengt,
  'Olaf Brandt': olaf,
  'Nora Åberg': resumed(nora),
  'Benjamin Vik': resumed(benjamin),
  'Karin Stål': resumed(karin),
}
