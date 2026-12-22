import { upper, point } from './navigation.js'
import { outlines } from './navigation.js'
import { hallFloor, hallPoint } from './hallway.js'
import { deckBoundary, column, balconyBoundary, landingHeight } from './pool.js'
import {
  lockerBoundary,
  bowlingBoundary,
  ballReturn,
  readingBoundary,
  readingTable,
  parcel,
  galleryBoundary,
  galleryHeight,
} from './amenities.js'

const surface = (boundary, obstacles = [], h = 0) => ({ boundary, obstacles, h })
export const classic = {
  hall: [surface(hallFloor.map((pair) => hallPoint(...pair)))],
  locker: [surface(lockerBoundary)],
  bowling: [surface(bowlingBoundary, [ballReturn])],
  pool: [surface(deckBoundary, [column]), surface(balconyBoundary, [], landingHeight)],
  library: [surface(readingBoundary, [readingTable, parcel]), surface(galleryBoundary, [], galleryHeight)],
  apartment: outlines.map(([outer], i) => {
    const h = i * upper
    // The original apartment uses intersecting clearance rings, not polygon holes.
    // Its furniture writes depth in room.js, ahead of the receiver.
    return surface(
      Array.from({ length: outer.length / 2 }, (_, j) => point(outer[2 * j], outer[2 * j + 1], h)),
      [],
      h,
    )
  }),
}
export const surfaces = (name, room) => classic[name] ?? room.navigation.floors
