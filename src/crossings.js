import { lanesClosed } from './cues.js'
// Each end names the painted detail, a reachable threshold and a separate
// arrival facing back into the room. Optional last coordinate is elevation.
const links = [
  [
    'pipes',
    'Pipe stairs',
    'The steel door smells of hot pennies. Someone has painted the number of each landing on the water main.',
    ['utility', 320, 248, 325, 325, 375, 329],
    ['tunnel', 121, 293, 144, 362, 186, 353],
    true,
  ],
  [
    'sheets',
    'Linen hoist',
    'Pull the brass coin return. A hidden cage rattles up with a stack of warm sheets and room for one porter.',
    ['laundry', 666, 469, 601, 540, 560, 545],
    ['linen', 198, 319, 234, 371, 301, 401],
  ],
  [
    'mirror',
    'The other suite',
    'The silver has worn off the mirror at shoulder height. Through the gap, a pair of private lift doors slides open.',
    ['suite', 719, 275, 639, 389, 577, 412],
    ['penthouse', 654, 354, 652, 406, 586, 388, 118],
  ],
  [
    'guard',
    'Night watch',
    'A locker swings out on silent hinges. A string of twelve small bulbs marks the way through the security stairwell.',
    ['executive', 183, 247, 193, 327, 240, 315],
    ['security', 639, 455, 595, 600, 527, 601],
  ],
  [
    'booth',
    'Projection stairs',
    'The film runs through a slot in the wall. Follow it up the iron steps and you can see where they make the sun.',
    ['cinema', 186, 305, 138, 381, 104, 383, 129],
    ['lighting', 440, 221, 447, 289, 402, 320],
    true,
  ],
  [
    'tide',
    'False horizon',
    'A narrow gangway runs behind the painted sea. At the bend the waves start leaving salt on your sleeves.',
    ['horizon', 468, 264, 457, 310, 389, 319],
    ['beach', 294, 284, 307, 315, 268, 333, 12],
  ],
  [
    'towels',
    'Towel stair',
    'Past the damp towels, a tiled stair smells of chlorine. The handrail is still wet.',
    ['bathhouse', 342, 178, 350, 249, 401, 260],
    ['locker', 650, 403, 664, 507, 605, 563],
    true,
  ],
  [
    'pins',
    'Players’ entrance',
    (s) =>
      lanesClosed(s.facts)
        ? 'There is no ball rolling. In the quiet you can hear something thinner, further up: the hiss of a blade on ice.'
        : 'You can hear a bowling ball roll overhead. Then the sound thins to the hiss of a blade on ice.',
    ['bowling', 939, 563, 895, 644, 846, 637],
    ['rink', 619, 196, 595, 255, 543, 274],
    true,
  ],
  [
    'hymn',
    'The wind chest',
    (s) =>
      s.facts.loft === 'open'
        ? 'A hymn book is holding down the lowest C, and the panel stands open on a wooden stair inside the organ. Each step plays a different note.'
        : s.facts.loft === 'quiet'
          ? 'Edith Moss puts one finger on the lowest C, for as long as it takes. A panel opens onto a wooden stair inside the organ. Each step plays a different note.'
          : 'Hold down the lowest C. A panel opens onto a wooden stair inside the organ. Each step plays a different note.',
    ['organ', 328, 325, 338, 450, 394, 464],
    ['chapel', 222, 477, 269, 599, 325, 583],
  ],
  [
    'steam',
    'Steam main',
    'A little brass wheel shuts off the steam. The grating lifts and a draught of sharp, sweet apples rises through it.',
    ['boiler', 355, 220, 362, 257, 406, 279, 246],
    ['cider', 392, 229, 406, 293, 459, 324],
  ],
  [
    'bees',
    'Bee ladder',
    'Tiny gold bodies disappear between the boards. The ladder beyond them is sticky with wax.',
    ['beekeeper', 244, 438, 269, 402, 343, 391],
    ['greenhouse', 271, 544, 321, 606, 388, 605],
  ],
  [
    'toys',
    'The toy cupboard',
    'A child has drawn a door on the back of the cupboard. The knob is real. On the other side, a roomful of grown-ups make thunder.',
    ['daycare', 404, 377, 408, 456, 454, 491],
    ['foley', 612, 278, 580, 340, 526, 366],
  ],
  [
    'cable',
    'Cable inspection',
    'A cage hangs from a braided cable. Press the black switch and the winch takes up the slack.',
    ['transmitter', 596, 199, 596, 261, 638, 286, 78],
    ['winding', 550, 345, 519, 408, 461, 430],
    true,
  ],
  [
    'parcels',
    'Parcel lift',
    'A luggage label is caught in the runners. Someone has crossed out the address and written “return by hand”.',
    ['luggage', 351, 185, 352, 319, 402, 346],
    ['sorting', 619, 184, 555, 282, 528, 298],
    true,
  ],
  [
    'weight',
    'Counterweight',
    'The little service bell rings once for every second. A counterweight slides past and leaves a cage at your feet.',
    ['dispatch', 375, 318, 396, 395, 346, 406],
    ['pendulum', 187, 311, 204, 390, 236, 419],
  ],
  [
    'breakfast',
    'Breakfast cupboard',
    'A kitchen radio plays behind the books. Push the shelf and the smell of burnt toast fills both rooms.',
    ['minute', 511, 217, 486, 338, 445, 377],
    ['collector', 242, 334, 255, 398, 275, 439],
  ],
  [
    'books',
    'Unclaimed volumes',
    'The portrait swings away from the gallery wall. Behind it, a spiral stair winds around a column of unopened letters.',
    ['library', 606, 177, 528, 391, 482, 412, 246],
    ['archive', 467, 291, 460, 371, 413, 397],
  ],
  [
    'drain',
    'Overflow tunnel',
    'The emergency drain is wider than it looks. A line of dry bricks leads along the wall, just above the water.',
    ['storage', 620, 493, 660, 512, 685, 507, 56],
    ['pool', 657, 450, 694, 570, 760, 586],
  ],
  [
    'air',
    'The live feed',
    'A velvet curtain hides a row of steps. At one end a band is playing. At the other, the tape is already running.',
    ['jazz', 581, 357, 550, 421, 508, 388, 62],
    ['studio', 431, 252, 442, 412, 381, 449],
  ],
  [
    'car',
    'Night service',
    'Under the conductor’s handle there’s a brass moth. Turn it and the car stops at a platform missing from the timetable.',
    ['gondola', 586, 162, 567, 299, 521, 339],
    ['reception', 562, 128, 553, 221, 503, 246],
  ],
]
export const crossings = links.map(([id, title, story, a, b, signed = false]) => ({
  id,
  title,
  story,
  a,
  b,
  signed,
}))
