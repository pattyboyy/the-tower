import { byHer, byHim, cleared, invited } from '../air.js'

// What people say about eleven o'clock (bible 5.4). Each says it once, the next
// time he gets to the place in the conversation named in `at`, instead of the
// line that is usually there. The outcomes are the values of facts.eleven.
// Whoever has nothing to say about one of them says nothing.
const taped = (s) => !s.met('oona', 'face')
const booked = (s) => s.facts.reader === 'elias'
// He missed, and it came out in the voice from twelve.
const likeness = (s) => s.met('oona', 'cadence')
// The settlement, read to the end. `said` is what he told them to do about it.
const ended = (say) => (s) => (s.facts.said ? (typeof say === 'function' ? say(s) : say) : undefined)
const managed = (s) => s.facts.said === 'theirs'

export const remarks = {
  signe: {
    at: ['printed', 'yellow', 'sound', 'grey', 'locked', 'filed', 'corner'],
    correction: (s) =>
      byHer(s)
        ? '“She opened it on the last one, your Miss Niemi,” says Signe Lindholm. “I’d still got my hand up.”'
        : s.facts.said === 'named'
          ? '“You read him out very fairly,” says Signe. “Do you know him?”'
          : '“So that’s how I sound,” says Signe Lindholm. She has taken her cap off to listen. “I’d have said I was taller.”',
    notice: (s) =>
      s.facts.said === 'twelve'
        ? '“Who was <i>that</i>?” says Signe. You, you tell her. “It never was.” She looks up at the loudspeaker. “Well. Whoever he is, he’s owned up.”'
        : likeness(s)
          ? '“‘Lindholm, S.’” She is not cross. “You’d filed me.”'
          : s.facts.said === 'porter'
            ? '“You left a space, at the end,” says Signe. “I’d have put you in it.”'
            : '“You got as far as the door,” says Signe. “I know that bit.”',
    forgery: (s) =>
      !taped(s)
        ? '“Still grey,” says Signe Lindholm.'
        : '“I thought it was Liv,” says Signe. “For as long as it takes to turn round.” She looks at the loudspeaker, and then at you. ' +
          (s.met('oona', 'own') ? '“And then you said who it was.”' : '“And then I knew who it was.”'),
    silence: (s) =>
      s.met('oona', 'breath')
        ? '“Three notes,” says Signe. “And then somebody breathing in.” She puts the pen away. “I know what that’s like from the other end.”'
        : booked(s)
          ? '“I listened, at eleven,” says Signe. “Three notes. And then nobody came.” She puts the pen away. “I thought, well. I know this one.”'
          : undefined,
    // Line two was the post she had come to fill.
    settlement: ended(
      (s) =>
        '“‘Fire watch,’” says Signe Lindholm. “‘The building to be considered safe.’ I was abolished before I’d had my breakfast.”' +
        (s.facts.both
          ? ' Then she looks at your pocket, where the other sheet is. “You’d all of them listening,” she says. “And that’s the one you read them.”'
          : '') +
        (managed(s)
          ? ' She does up a button. “The last bit was all right,” she says. “I’ve heard worse from a bridge.”'
          : invited(s)
            ? ' She thinks about the rest of it. “And I’m not calling you sir,” says Signe.'
            : ''),
    ),
  },
  magnus: {
    at: ['desk'],
    correction: (s) =>
      byHer(s)
        ? '“I took it for a gap.” Magnus Falk turns the pad round to show you. “She was only turning the page. She’d said good evening, Mr Vale. I’d said it back.”'
        : likeness(s)
          ? '“I’d said ‘Yes, sir’,” says Magnus Falk. “And then he went on, and he was you.” He turns the pad round. There is a small square on it, and he has got your name into the square.'
          : '“I had the pencil up for the gap, Mr Vale.” He turns the pad round. Where there is a small square every other night, there is writing. “You’d put something in it.”',
    notice: (s) =>
      s.facts.said === 'twelve'
        ? '“It was long, tonight. By half a second. He’s never long.” Magnus Falk tears it off the pad and holds it out. “I took it down as yours.”'
        : '“I said ‘Yes, sir’,” says Magnus Falk. “I’m sorry, Mr Vale. There was a gap.”',
    forgery: (s) =>
      taped(s) ? '“I went to the side door, Mr Vale. I’d got hold of it before I thought who I was.”' : undefined,
    silence: 'He has the pencil up. “I said ‘Yes, sir’,” says Magnus Falk. “Nobody had said anything. I thought one of us should.”',
    live: '“It was a lady.” He turns the pad round. The lift on eight, the pool, the bolt. “She doesn’t leave a gap,” says Magnus Falk. “You have to write quite fast.”',
    settlement: (s) =>
      ({
        bring: '“Yes, sir?” says Magnus Falk. Then he leaves a gap, and you see that it is for you.',
        theirs:
          'He turns the pad round. It is tomorrow’s slip, and it is about the weather. “I’ve just put what it’s doing,” says Magnus Falk. “Nobody down here can see out.”',
        carry: '“As before, sir,” says Magnus Falk. He had that written down before you had finished saying it.',
        nothing: '“I’ve got down to eleven, Mr Vale, and then a gap.” He shows you. There is a small square in it. “I didn’t like to guess,” says Magnus Falk.',
      })[s.facts.said] ?? '“It stopped, Mr Vale.” Magnus Falk turns the pad round. He has numbered the lines down to eleven, to be ready.',
  },
  dag: {
    at: ['watch'],
    correction: (s) =>
      s.knows.glass
        ? '“' + (byHer(s) ? 'She' : 'You') + ' left out the paint,” says Dag Nordin. It is on his sheet already. <i>Side door. Glass blacked, both sides, 23:00. D.N.</i>'
        : '“Eleven o’clock,” says Dag Nordin. “To the minute.” He has put the time. “' + (byHer(s) ? 'She' : 'You') + ' left out the glass.”',
    forgery: (s) =>
      taped(s)
        ? 'Every monitor he has is a corridor with the doors open, and people in them looking the wrong way. “Nine seconds,” says Dag Nordin. ' +
          (s.knows.wall ? '“I’ve a whole wall of you not doing that.”' : '“I’ve put them all down. I’m on the back of the sheet.”')
        : 'He does not turn round. “Both sides,” says Dag Nordin.',
    silence: '“I rang round. Every floor.” He shows you the sheet. “Nobody’s got a fault,” says Dag. “It’s just nobody talking.”',
    settlement: ended((s) =>
      managed(s)
        ? '“I’ve given myself Friday off,” says Dag Nordin. He is looking at his own hand, with the pencil in it. “Nobody told me to. It was quite easy.”'
        : '“I’ve had a sheet go up to the Night Manager every Friday for eleven years,” says Dag Nordin. He has not turned round. “You might have said.”',
    ),
  },
  selma: {
    at: ['table'],
    correction: (s) =>
      byHer(s)
        ? '“She breathes in the right places,” says Selma Vale. “Who taught her?”'
        : (likeness(s)
            ? '“I took it for the one from twelve,” says Selma Vale. “Till you gave your own name.”'
            : '“You dropped the end of the line,” says Selma Vale. “So did your father.”') +
          ' Under the table her foot pushes the other chair out.',
    notice: (s) =>
      s.facts.said === 'porter' ? '“‘The porter,’” says Selma Vale. “I know him. He never sits down.”' : undefined,
    silence: '“Three notes,” says Selma Vale, “and everybody leaned in. I’ve had rooms like that.”',
    settlement: ended('“‘Musicians, four,’” says Selma Vale. “They never did count the singer.”'),
  },
  ivar: {
    at: ['hello'],
    correction: (s) => (byHer(s) ? '“Good voice, your relief.”' : '“Both names. Good.”'),
    notice: (s) => (s.facts.said === 'twelve' ? '“Was that <i>him</i>?”' : '“Which porter?”'),
    forgery: (s) => (taped(s) ? '“Wrong key, that knock.”' : undefined),
    silence: (s) => (s.met('oona', 'breath') ? '“Missed your entry.”' : '“Nice rest, that.”'),
    live: '“Who’s the girl? Good.”',
    settlement: ended('“‘The same.’ It isn’t.”'),
  },
  olaf: {
    at: ['cellar'],
    correction: (s) =>
      byHer(s)
        ? '“I had my hand on this one,” says Olaf Brandt. “It hummed.”'
        : likeness(s)
          ? '“That was him from twelve, till the name,” says Olaf Brandt. He tries the nearest barrel with a knuckle, and it answers. “The name’s sound.”'
          : '“You said she came,” says Olaf Brandt. “You didn’t say the log says.” He tries the nearest barrel with a knuckle, and it answers. “No. That’s sound.”',
    forgery: (s) =>
      !taped(s)
        ? undefined
        : s.visited('tape')
          ? '“I said not to play it to her,” says Olaf Brandt. “I didn’t think I had to say nobody.”'
          : '“I knew it for a wrong one by the second knock,” says Olaf Brandt. “I went to the door all the same.”',
    settlement: ended('“‘To be considered safe,’” says Olaf Brandt. He looks along the barrels, as far as the light goes. “Who considered it?”'),
  },
  bengt: {
    at: ['hub', 'after'],
    correction: '“Somebody was talking, at eleven. You only get the tune of it down here.” He thinks. “It wasn’t the usual tune.”',
    notice: '“Somebody was talking, at eleven. You only get the tune of it down here.” He thinks. “It wasn’t the usual tune.”',
    forgery: (s) =>
      !taped(s)
        ? undefined
        : s.facts.bengt || s.facts.pear
          ? 'He has his cap in both hands. “There was a knock,” says Bengt. “I’d got as far as the lift.”'
          : 'He has the good pear in both hands. “There was a knock,” says Bengt. “I’d got as far as the lift.”',
    settlement: ended('“Somebody was talking, at eleven. It went on a bit.” He thinks. “It had numbers in it,” says Bengt. “Like a hymn.”'),
  },
  lennart: {
    at: ['lane'],
    correction:
      'On the back of the score card, in pencil: <i>23:00</i>. “I read the other one out at the front doors,” says Lennart Fors. “Somebody should put down where this one was read.”',
    forgery: '“Out of order,” says Lennart Fors.',
    silence: '“No notices,” says Lennart Fors. “I’d have liked notice of it.”',
    settlement: (s) =>
      s.visited('unowned')
        ? '“Sold,” says Lennart Fors. “To nobody. You left that out.”'
        : s.visited('sheets')
          ? '“Sold,” says Lennart Fors. “That’s three times I’ve had that now. It never says who to.”'
          : '“Sold,” says Lennart Fors. “I heard that part. Who to?”',
  },
  marta: {
    at: ['hub'],
    correction: (s) =>
      s.visited('table')
        ? 'The house telephone is off its hook on the folding table, talking. She picks it up. “I told you that,” she says into it, and puts it down.'
        : 'The house telephone is off its hook on the folding table, talking. “That’s the others,” says Märta Söderlund. “They want to know what they think.” She clears a space beside it with the side of her hand. “That’s one.”',
    notice: '“Who?” says Märta Söderlund.',
    forgery: (s) =>
      taped(s) && !s.visited('tin')
        ? '“‘Hollow,’” says Märta Söderlund. She has not needed to ring anybody.'
        : undefined,
    settlement: (s) =>
      ({
        bring: 'She looks at you over the top of a sheet. “So there’s somebody to ask,” says Märta Söderlund. “I’ll let you know if I think of anything.”',
        theirs: '“‘You seem to know how it goes,’” says Märta Söderlund. She turns a sheet over. “We did, yes.”',
        carry: '“‘As before,’” says Märta Söderlund, to the mangle. “I’d never have guessed.”',
        nothing: '“And?” says Märta Söderlund.',
      })[s.facts.said],
  },
  karin: {
    at: ['hub'],
    correction: (s) =>
      s.facts.karin === 'out'
        ? '“I’d have stamped that one,” says Karin Stål.'
        : '“One correction. Delayed in transit.” Karin Stål puts her palm out flat. “There’s postage due.”',
    notice: (s) =>
      s.facts.said === 'porter' ? '“Insufficiently addressed,” says Karin Stål. “I can’t frank that.”' : undefined,
    forgery: (s) => (taped(s) ? '“I put the hatch up. Nobody.” She looks at the hatch. “There’s a form for that,” says Karin Stål.' : undefined),
    settlement: ended('“I’ve sent the outside of that round for eleven years,” says Karin Stål. “I’d only ever weighed it.”'),
  },
  sylvia: {
    at: ['hub'],
    correction:
      '“As booked, then.” She snaps the punch once, on nothing. “I’ve said for years she never ran,” says Sylvia Håkansson. “She ran to time. It was the platform.”',
    live: '“The lift on eight sticks,” says Sylvia Håkansson. “Eleven years I’ve reported that lift. It’s the first I’ve heard of it.”',
    settlement: ended((s) =>
      !s.facts.car
        ? '“So it was you I was asking,” says Sylvia Håkansson. “Every night. In the same words.” She snaps the punch once, on nothing.'
        : s.facts.car === 'running'
          ? '“I’d mine from you in writing,” says Sylvia Håkansson. She touches her cap, where it is. “I don’t run on loudspeakers.”'
          : undefined,
    ),
  },
  frida: {
    at: ['hub'],
    correction: (s) =>
      s.visited('came')
        ? (s.facts.frida
            ? 'There is a third plate on the table, with a saucer over it.'
            : 'There is a slice of bread on the rim of a flowerpot, with a saucer over it.') +
          ' “That’s hers,” says Frida Östman. “Don’t ' + (s.facts.frida ? 'either of ' : '') + 'you eat it.”'
        : s.facts.frida
          ? '“I heard,” says Frida Östman. “He’ll tell you it was a tune.” She looks at the plate. “Did anybody give her any toast?”'
          : '“I heard,” says Frida Östman. The can stops. “Did anybody give her any toast?”',
    forgery: (s) => (s.met('oona', 'own') ? '“And then you said it was only you,” says Frida Östman. “So I left the door open.”' : undefined),
    settlement: ended('“I was waiting for ‘gardener’,” says Frida Östman. “I’d have liked to be told I could stop.” She thinks about it. “I wouldn’t have.”'),
  },
  nora: {
    at: ['hub'],
    correction:
      '“It did not arrive. It was only said.” She has a clean sheet in her hand, in her own writing. “I have written it out,” says Nora Åberg, “so that it could.”',
    // Whatever he told the building afterwards, she was listening for one line.
    settlement: (s) =>
      ({
        read: s.visited('retained')
          ? '“I have a card that says otherwise,” says Nora Åberg. She does not sound worried. It is a good card.'
          : s.visited('three')
            ? '“It is longer, out loud,” says Nora Åberg.'
            : '“‘Four. Archivist.’ You were very clear.” There is a card in her hand that she has not filed. “I went on to the end of the drawer,” says Nora Åberg. “I was not certain which of us you were telling.”',
        kept: s.visited('retained')
          ? '“I have that on a card,” says Nora Åberg. “I did not need it twice.” She has gone slightly pink. “You were very clear.”'
          : 'She has two cards in her hand, and they are both hers. ABOLISHED, 23:00. RETAINED, 23:00. “They belong in the same drawer,” says Nora Åberg. “I have had to make one.”',
        left: '“You went from three to five,” says Nora Åberg.',
      })[s.facts.fourth],
  },
  ines: {
    at: ['hub'],
    correction: (s) =>
      s.knows.markStruck
        ? '“I heard it,” says Ines Sundin. “I’d already ruled it.”'
        : !cleared(s)
          ? '“I heard it,” says Ines Sundin. The ledger is open at L. “A loudspeaker’s not paper. Bring me one with her name on it.”'
          : '“I heard it,” says Ines Sundin. The ledger is open at L. “A loudspeaker’s not paper.” She holds out her hand.',
    settlement: ended('“Not my company,” says Ines Sundin.'),
  },
  tom: {
    at: ['hub'],
    correction: (s) =>
      s.facts.pledge
        ? undefined
        : 'He has the watch at his ear. “Forty seconds, Mr Vale,” says Tom Rask. “On the subject of a minute. The Bureau considers that reasonable.”',
    settlement: ended((s) =>
      s.facts.minute
        ? undefined
        : '“Fourteen minutes past eight,” says Tom Rask. He takes the watch away from his ear, and holds it out to you. “I have that one here, Mr Vale. It has not finished.”',
    ),
  },
  edith: {
    at: ['hub'],
    correction: (s) =>
      !byHim(s)
        ? undefined
        : likeness(s)
          ? '“Very even,” says Edith Moss. “I waited for you to breathe.”'
          : '“You breathed before her name,” says Edith Moss. “It was the only place for it.”',
    settlement: ended('“They left out the organist,” says Edith Moss. “I expect it was the noise.”'),
  },
  // She told him once what he sounds like.
  asta: {
    at: ['hub'],
    correction: (s) =>
      !byHim(s) || !s.visited('held')
        ? undefined
        : likeness(s)
          ? '“There,” says Asta Voss. “<i>That’s</i> what I meant.”'
          : '“I take it back,” says Asta Voss. “About the notice.”',
    notice: (s) => (likeness(s) && s.visited('held') ? '“There,” says Asta Voss. “<i>That’s</i> what I meant.”' : undefined),
  },
  ada: {
    at: ['hub'],
    forgery: (s) =>
      taped(s) ? '“Did you hear them?” says Ada Wik. She has gone quite pink. “All those feet. And not one of them was me.”' : undefined,
    settlement: ended('“We listened all the way down,” says Ada Wik. “We weren’t on it.” She cannot decide whether to be pleased. “I don’t think they knew.”'),
  },
  leon: {
    at: ['hub'],
    forgery: (s) =>
      taped(s)
        ? 'The boom pole is lying on the floor. “That was our door,” says Leon Strand. He cannot help himself. “It’s lovely in the bathhouse.”'
        : undefined,
    silence: (s) =>
      s.met('oona', 'breath') ? '“You breathed in, at eleven,” says Leon Strand. “I’ve one just like it on the shelf.”' : undefined,
    settlement: ended('“That’s good paper,” says Leon Strand. “You could hear it turn over.”'),
  },
  // The order for the ballroom runs until the owners retire.
  alva: {
    at: ['hub'],
    settlement: ended((s) =>
      ['struck', 'cadence'].includes(s.facts.dancing)
        ? undefined
        : {
            line: '“Sold,” says Alva Sjödin, over his shoulder. “Then they <i>have</i> retired.”',
            others: [['Ludvig Bergman', 'Round. “It did not say retired, sir.”']],
          },
    ),
  },
  klara: {
    at: ['hub'],
    settlement: ended((s) =>
      s.facts.sunrise
        ? undefined
        : !s.visited('before')
          ? invited(s)
            ? '“What colour does it go, just before?” says Klara Lind, to the fifth photograph. “They said on the loudspeaker there was somebody to ask.”'
            : undefined
          : '“Further notice,” says Klara Lind. She has put the brush down. “That’s <i>you</i>.” She looks you up and down. “Well, go on, then.”',
    ),
  },
  // He was handed a carbon of it, to carry to head office.
  malte: {
    at: ['hub'],
    settlement: ended((s) =>
      s.visited('carbon')
        ? (s.visited('quay') ? 'He has the briefcase open in the crook of his arm' : 'The briefcase is open on his knees') +
          ', and there is a sheet of grey flimsy in it, face up. “I was to have carried that to head office,” says Malte Engman. “I suppose it has been delivered.”'
        : '“I’ve <i>got</i> that,” says Malte Engman. Both his hands have come down flat on the briefcase. “I’ve got that <i>here</i>.”',
    ),
  },
  nina: {
    at: ['hub'],
    settlement: ended((s) =>
      managed(s)
        ? '“If it comes off the sky, it’s in,” says Nina. “We’ve decided.” “<i>She’s</i> decided,” says Gustav. The ball comes off a cloud.'
        : invited(s)
          ? '“Can you decide <i>anything</i>?” says Nina. She has the ball under her arm.'
          : '“‘There being no children,’” says Nina. “There were us two.”' + (s.visited('told') ? ' “Three,” says Gustav.' : ''),
    ),
  },
  nadia: {
    at: ['hub'],
    settlement: ended((s) =>
      managed(s)
        ? '“I have engaged myself, sir,” says Nadia Berg. “I gave myself very good references.”'
        : '“I stood for it, sir,” says Nadia Berg. She has both hands on the register. “One did not know how long it would be.”',
    ),
  },
  rolf: {
    at: ['hub'],
    settlement: ended((s) =>
      managed(s)
        ? '“I have been sitting down, sir,” says Rolf Ekström. He is still a little pink. “At nine. Only for a minute. One sees why they do it.”'
        : invited(s)
          ? '“Sir,” says Rolf Ekström. He has always said it. This time he waits.'
          : undefined,
    ),
  },
  sara: {
    at: ['hub'],
    settlement: ended((s) => (invited(s) ? '“Was that you?” says Sara Lund. “I was going to come and ask you something. Then I just did it.”' : undefined)),
  },
  torsten: {
    at: ['hub'],
    settlement: ended('“I was first,” says Mr Lilja. He seems to find it some comfort.'),
  },
  // He carried it back and forth for six years, and wondered.
  benjamin: {
    at: ['hub'],
    settlement: ended('“Was that what I had?” says Benjamin Vik. “All of that?” He looks at his hands. “I used to keep it level,” he says. “In case it spilled.”'),
  },
  oona: {
    at: ['hub'],
    correction: (s) =>
      byHer(s)
        ? '“She knocked,” says Oona. “It was lit. She could see it was lit.” She has put that in the log as well. “I had the door open before I thought.”'
        : undefined,
    silence: (s) =>
      booked(s) && !s.visited('breath')
        ? 'She turns the log round, so that you can read it. <i>23:00. Reader failed to appear.</i> “I didn’t know what else you’d call it,” says Oona.'
        : undefined,
  },
}
