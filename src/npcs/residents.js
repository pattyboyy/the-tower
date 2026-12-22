import { lucian, alba, lune } from './duet.js'
import { benji, kat, milo, sylvie } from './exchange.js'
import { arden, frank, nini, gus } from './stage.js'
import { olaf } from './cellar.js'
import { raoul, sora } from './service.js'
import { edith, dell, maris, fern } from './seats.js'
import { nadia, pearl, otto } from './trades.js'
import { ada, leon } from './foley.js'
import { petra, marcel, noor, tom } from './counters.js'
import { kit, vera, basil, ines } from './regulars.js'
import { hostess, sitting } from './breakfast.js'
import { point } from '../navigation.js'
import { len } from './lanes.js'
import { mira, oona, ivo, selma } from './after-hours.js'

// Ambient residents never enter the dialogue registry or pick up a marker.
// For a seated figure the anchor is the floor directly below the seat.
// The profile key selects the sculpt, wardrobe and gait. Keep its original
// timing seed so changing a display name never retimes a gesture.
function resident(room, name, model, [profile, seed], x, y, h = 0) {
  return { room, name, model, profile, seed, look: point(x, y, h) }
}
export const residents = [
  resident('reception', 'Nadia Berg', nadia, ['Nadia', 941], 401, 245),
  resident('linen', 'Märta Söderlund', pearl, ['Pearl', 189], 354, 319),
  resident('blade', 'Otto Nyberg', otto, ['Otto', 167], 467, 316),
  resident('foley', 'Ada Wik', ada, ['Ada', 829], 317, 361),
  resident('foley', 'Leon Strand', leon, ['Leon', 849], 390, 375.2),
  resident('organ', 'Edith Moss', edith, ['Edith', 400], 361, 380),
  resident('security', 'Dag Nordin', dell, ['Dell', 308], 357, 498),
  resident('locker', 'Marit Dahl', maris, ['Maris', 721], 494, 559),
  resident('greenhouse', 'Frida Östman', fern, ['Fern', 308], 435, 542),
  resident('barrels', 'Olaf Brandt', olaf, ['Olaf', 209], 325, 305),
  resident('restaurant', 'Rolf Ekström', raoul, ['Raoul', 573], 320, 234),
  resident('cocoa', 'Sara Lund', sora, ['Sora', 509], 410, 306),
  resident('lighting', 'Asta Voss', arden, ['Arden', 892], 367, 349),
  resident('lighting', 'Frank Broman', frank, ['Frank', 967], 486, 399),
  resident('beach', 'Nina Holst', nini, ['Nini', 472], 374, 462),
  resident('beach', 'Gustav Eklund', gus, ['Gus', 445], 481, 449),
  resident('ballroom', 'Ludvig Bergman', lucian, ['Lucian', 168], 420, 366),
  resident('ballroom', 'Alva Sjödin', alba, ['Alba', 40], 420, 366),
  resident('rink', 'Liv Åström', lune, ['Lune', 619], 335, 283),
  resident('sorting', 'Benjamin Vik', benji, ['Benji', 527], 387, 386),
  resident('sorting', 'Karin Stål', kat, ['Kat', 926], 500, 322.3),
  resident('rotunda', 'Malte Engman', milo, ['Milo', 907], 208, 208),
  resident('rotunda', 'Sylvia Håkansson', sylvie, ['Sylvie', 756], 395, 285.73),
  resident('colour', 'Klara Lind', kit, ['Kit', 685], 394, 296),
  resident('cinema', 'Vera Holm', vera, ['Vera', 604], 416, 522, 59),
  resident('harvest', 'Bengt Granlund', basil, ['Basil', 144], 504, 242),
  resident('platform', 'Ines Sundin', ines, ['Ines', 931], 375, 230),
  resident('skates', 'Petra Moss', petra, ['Petra', 79], 306, 249),
  resident('lobby', 'Magnus Falk', marcel, ['Marcel', 189], 524, 560),
  resident('archive', 'Nora Åberg', noor, ['Noor', 904], 354, 334),
  resident('watch', 'Tom Rask', tom, ['Tom', 581], 396, 252),
  resident('bowling', 'Lennart Fors', len, ['Len', 453], 482, 555),
  resident('library', 'Mira Wallin', mira, ['Mira', 779], 611, 851),
  resident('studio', 'Oona Niemi', oona, ['Oona', 705], 417, 370),
  resident('jazz', 'Ivar Nord', ivo, ['Ivo', 720], 595, 407, 62),
  resident('jazz', 'Selma Vale', selma, ['Selma', 433], 439, 463, 15),
]
// Somebody who is somewhere else once the night has got that far. The same
// person, with the same script and the same memory, in another room.
export const visits = [
  resident('beekeeper', 'Bengt Granlund', sitting, ['Basil', 144], 638, 363),
  resident('beekeeper', 'Frida Östman', hostess, ['Fern', 308], 604, 324),
]
export const residentsIn = (name) => residents.filter((person) => person.room === name)
