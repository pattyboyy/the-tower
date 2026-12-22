import { point, upper, onFloor } from './navigation.js'

// The interaction point is on the prop. The approach position is on the floor.
export const objects = [
  {
    id: 'table',
    title: 'Dinner for two',
    mark: [342, 676],
    at: [387, 773],
    radius: 61,
    featured: true,
    voice: 'Observation',
    intro:
      'Two cups. One with a skin of milk thick enough to skate on, the other still giving off steam. A paper napkin is trapped under the hot one.',
    action: 'Ease the napkin out.',
    result:
      'In Ida’s wide, impatient hand, a single bar of music. Under the first note she’s written “Start on C, Eli.” She still thinks you can read music.',
    entry: 'Ida left a line of music under the cup. The first note is C.',
    note: 'C',
  },
  {
    id: 'tv',
    title: 'Portable television',
    mark: [342, 829],
    at: [404, 851],
    radius: 42,
    voice: 'Instinct',
    intro:
      'A little snowstorm in a black plastic box. There’s a cassette halfway into the slot. The label reads “FIRST RECITAL”.',
    action: 'Push the tape in.',
    result:
      'A small boy in a dinner jacket plays a C and freezes. A girl leans in from the wings. “E next,” she whispers. For thirty years you remembered the laughter. You forgot the whisper.',
    entry: 'The recital tape still plays. Ida whispers the second note to me. E.',
    note: 'E',
    morale: 1,
  },
  {
    id: 'fridge',
    title: 'Green refrigerator',
    mark: [644, 627],
    at: [684, 706],
    radius: 41,
    featured: true,
    voice: 'Appetite',
    intro:
      'The motor starts up with a shiver. Under a magnet shaped like a ferry, a note reads “For the night shift.”',
    action: 'Look inside.',
    result:
      'A wedge of apple cake wrapped in waxed paper. You eat it standing up, fridge door open, just as she used to complain you did.',
    entry: 'There was a piece of apple cake for me in the fridge. Ida knew I’d come.',
    health: 1,
  },
  {
    id: 'shelf',
    title: 'Bookcase',
    mark: [459, 549],
    at: [479, 700],
    radius: 48,
    voice: 'Memory',
    intro:
      'All the spines face inwards. A trick your sister picked up when the two of you ran out of wallpaper.',
    action: 'Pull out the thickest book.',
    result:
      'It’s the building ledger. Your name is down for the night shift until the end of time. Tomorrow’s line has been crossed out in red.',
    entry: 'Somebody cleared my shift tomorrow. For the first time in eleven years, I’m free.',
  },
  {
    id: 'window',
    title: 'Rain-streaked window',
    mark: [212, 352],
    at: [217, 466],
    radius: 85,
    featured: true,
    voice: 'Attention',
    intro:
      'A pale half-moon hangs in the glass. The mark is on this side of the window, just above the line of dead flies.',
    action: 'Breathe on the glass.',
    result:
      'The pane goes white. A treble clef blooms in the fog, then a very definite G. Two little vertical strokes to finish the bar.',
    entry: 'The last note was drawn on the window. G, followed by a double bar.',
    note: 'G',
  },
  {
    id: 'bath',
    title: 'Washbasin',
    mark: [577, 281],
    at: [577, 373],
    radius: 43,
    voice: 'Composure',
    intro:
      'A hairline fracture runs from the tap to the plughole. The tap keeps time, one heavy drop a second.',
    action: 'Wash your face.',
    result:
      'The water is cold enough to make you remember your own name. Elias Vale. Night porter. Brother. In that order, for too long.',
    entry: 'I used to be someone’s brother before I was the night porter.',
    morale: 1,
  },
  {
    id: 'bed',
    title: 'Unmade bed',
    mark: [767, 417],
    at: [699, 489],
    radius: 77,
    voice: 'Observation',
    intro:
      'The sheet has been pulled from the mattress on one side. Something with sharp corners was dragged out from underneath.',
    action: 'Lift the edge of the quilt.',
    result:
      'A luggage tag, torn clean through the loop. The boat for the island leaves just before midnight. Ida kept the suitcase here for years.',
    entry: 'Ida has taken the suitcase. The last ferry sails just before midnight.',
    give: 'luggage-tag',
  },
  {
    id: 'piano',
    title: 'Upright piano',
    mark: [731, 335],
    at: [657, 408],
    radius: 54,
    featured: true,
    voice: 'Memory',
    intro:
      'Three ivory keys have worn down to the wood. Ida’s old game. Finish the phrase and she’d open the little compartment under the keys.',
    action: 'Play the phrase.',
    result:
      'C. E. G. A quiet click. Inside are two ferry tickets and a note. “Eleven forty. I’ll wait at the rail. You can leave the keys with the new porter.”',
    entry: 'Two tickets for the 23:40 ferry. My sister is waiting at the rail. I have time.',
    morale: 1,
    give: 'tickets',
  },
]
for (const obj of objects) {
  const h = obj.mark[1] < 500 ? upper : 0
  obj.spot = onFloor(point(...obj.at, h))
  obj.look = point(obj.mark[0], obj.mark[1] + 40, h)
}
export const notes = ['table', 'tv', 'window']

// Optional observations never lock the player out of the central puzzle.
export const checks = {
  table: {
    stat: 'health',
    difficulty: 11,
    question: 'Listen for footsteps upstairs.',
    pass: 'There’s a soft thump above you. The piano. A key sticking, then springing back. Somebody played it very recently.',
    miss: 'You hold your breath until the pulse behind your eyes sounds like a fist on the ceiling.',
  },
  tv: {
    stat: 'morale',
    difficulty: 11,
    question: 'Stay for the end of the tape.',
    pass: 'The audience leaves. In the empty hall a small girl climbs onto the bench beside her brother. They play the rest of the song together.',
    miss: 'There’s your father in the front row, already reaching for his coat. Your hand goes straight to the eject button.',
  },
  bed: {
    stat: 'health',
    difficulty: 10,
    question: 'Reach into the gap behind the bed.',
    pass: 'Your fingertips close on a bent brass badge. NIGHT PORTER. Your first one. You thought you’d lost it on the day of the strike.',
    give: 'bent-badge',
    miss: 'You get a fistful of dust and a sharp warning from a tendon in your shoulder.',
  },
  window: {
    stat: 'morale',
    difficulty: 12,
    question: 'Picture yourself leaving the building.',
    pass: 'You can almost feel the deck move beneath your shoes. For a moment you have no idea who’s watching the front desk. It’s wonderful.',
    miss: 'The lift bell rings somewhere below. Your eyes go to the door. Eleven years of answering bells can do that to a man.',
  },
}
