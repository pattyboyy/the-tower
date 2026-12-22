import { point } from './navigation.js'
import { walkSurface } from './walk-surface.js'

// Survey points on a 1458 × 972 view of the original 3:2 artwork.
// A door measures about 134 world units in projection at this scale.
export const hallPoint = (x, y) => point(x / 1.5, y / 1.5)
export const hallSize = { width: 972, height: 648 }
export const hallWall = [
  [67, 834],
  [312, 718],
  [329, 712],
  [353, 718],
  [394, 698],
  [394, 680],
  [476, 641],
  [575, 630],
  [575, 594],
  [685, 542],
  [765, 504],
  [786, 494],
  [808, 504],
  [849, 485],
  [849, 465],
  [1047, 373],
  [1069, 383],
  [1110, 363],
  [1110, 346],
  [1217, 296],
  [1247, 310],
  [1261, 320],
  [1349, 361],
  [1361, 372],
  [1392, 383],
]
export const hallFloor = [...hallWall, [241, 922]]
export const hallBoundary = [
  [130, 825],
  [307, 742],
  [349, 743],
  // Leave shoulder clearance around the relief porter by the wall.
  [410, 732],
  [460, 710],
  [467, 670],
  [476, 665],
  [587, 653],
  [599, 643],
  // The same for the Collector, who waits between 4B and his own door.
  [650, 632],
  [664, 604],
  [686, 594],
  [706, 584],
  [706, 556],
  [760, 530],
  [789, 534],
  [870, 498],
  [870, 479],
  [1026, 405],
  [1073, 408],
  [1133, 376],
  [1133, 358],
  [1193, 330],
  [1200, 333],
  [1236, 333],
  [1241, 331],
  [1344, 383],
  [383, 833],
  [350, 814],
  [322, 813],
  [280, 845],
  [289, 874],
  [241, 897],
  [123, 838],
].map(([x, y]) => hallPoint(x, y))
export const hallway = walkSurface(hallBoundary)
export const passages = {
  apartment: {
    label: 'Hallway',
    spot: point(460, 928),
    arrival: point(460, 887),
    look: point(492, 860),
    to: 'hall',
  },
  hall: {
    label: 'Apartment 4B',
    spot: hallPoint(530, 663),
    arrival: hallPoint(558, 691),
    look: hallPoint(642, 656),
    to: 'apartment',
  },
}
