import { flight, outline } from './floors.js'
import { walkSurface } from './walk-surface.js'

export const lobbyStairs = {
  // Shorter segments keep the turn centered between the banisters.
  ...flight(
    30,
    [272, 555, 0],
    [249, 520, 24],
    [239, 496, 41],
    [232, 470, 59],
    [229, 444, 78],
    [230, 417, 98],
    [236, 393, 116],
    [246, 371, 133],
    [259, 355, 146],
    [285, 334, 164],
    [295, 323, 172],
    [317, 302, 186],
  ),
  // The opening between the rails narrows towards the mezzanine.
  treads: walkSurface(
    outline(
      '242,548 219,507 206,467 201,430 209,398 227,368 250,342 277,320 305,299 318,294 323,304 296,330 276,358 262,387 257,419 263,463 274,498 294,536 274,559',
    ),
    0,
  ),
}
