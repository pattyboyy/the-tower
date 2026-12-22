import { onRail } from './railings.js'
import { clamp, mix, point } from './navigation.js'
import { walkSurface } from './walk-surface.js'

// Foot-level outlines on the 1024-square projections, inset for the porter's stride.
// Loose towels and papers stay on the floor. Furniture, bags and crates block paths.
const ring = (coords, height = 0) => coords.map(([x, y]) => point(x, y, height))
export const lockerBoundary = ring([
  [59, 718],
  [140, 670],
  [207, 705],
  [271, 670],
  [285, 648],
  [309, 636],
  [325, 640],
  [345, 629],
  [370, 644],
  [375, 660],
  [391, 674],
  [431, 674],
  [458, 655],
  [443, 635],
  [452, 619],
  [493, 611],
  [529, 587],
  [684, 475],
  [732, 460],
  [765, 447],
  [773, 454],
  [751, 472],
  [751, 519],
  [890, 605],
  [906, 604],
  [940, 631],
  [911, 649],
  [881, 625],
  [677, 733],
  [681, 778],
  [542, 873],
  [424, 808],
  [395, 827],
  [368, 826],
  [351, 842],
  [324, 860],
  [321, 830],
  [259, 795],
  [228, 809],
])
export const locker = walkSurface(lockerBoundary, 15)

// The service strip runs beside the far gutter. The approaches end at the foul line.
export const bowlingBoundary = ring([
  [338, 422],
  [357, 417],
  [416, 449],
  [423, 462],
  [456, 473],
  [473, 476],
  [621, 552],
  [629, 587],
  [653, 598],
  [688, 591],
  [710, 580],
  [758, 609],
  [790, 615],
  [824, 601],
  [863, 618],
  [894, 614],
  [900, 636],
  [937, 657],
  [897, 676],
  [889, 655],
  [851, 648],
  [826, 628],
  [785, 627],
  [722, 621],
  [693, 644],
  [678, 642],
  [636, 659],
  [636, 697],
  [690, 729],
  [718, 750],
  [625, 791],
  [602, 747],
  [562, 740],
  [509, 769],
  [476, 804],
  [450, 792],
  [450, 770],
  [430, 757],
  [407, 775],
  [397, 751],
  [375, 740],
  [361, 746],
  [357, 700],
  [322, 674],
  [355, 663],
  [356, 635],
  [325, 626],
  [324, 612],
  [359, 628],
  [436, 666],
  [455, 657],
  [449, 627],
  [422, 599],
  [474, 585],
  [493, 571],
  [515, 566],
  [540, 546],
  [538, 535],
])
// Ball return, rack and score stand between the approaches.
export const ballReturn = ring([
  [476, 589],
  [505, 573],
  [536, 570],
  [606, 599],
  [616, 646],
  [574, 646],
  [475, 604],
])
export const bowling = walkSurface(bowlingBoundary, 12, [ballReturn])

export const readingBoundary = ring([
  [196, 845],
  [214, 836],
  [247, 836],
  [306, 813],
  [312, 791],
  [359, 766],
  [367, 732],
  [393, 719],
  [439, 728],
  [479, 714],
  [537, 681],
  [564, 678],
  [594, 693],
  [657, 680],
  [674, 712],
  [801, 743],
  [844, 716],
  [843, 689],
  [864, 677],
  [861, 638],
  [829, 627],
  [706, 643],
  [686, 659],
  [649, 658],
  [637, 632],
  [687, 618],
  [880, 607],
  [884, 682],
  [852, 705],
  [852, 773],
  [902, 811],
  [834, 855],
  [832, 888],
  [803, 900],
  [761, 908],
  [695, 907],
  [686, 977],
  [646, 984],
  [642, 956],
  [526, 954],
  [518, 935],
  [500, 929],
  [463, 937],
  [459, 958],
  [431, 958],
  [427, 945],
  [382, 946],
  [368, 961],
  [327, 964],
  [319, 981],
  [295, 981],
  [298, 939],
  [281, 903],
  [260, 859],
  [216, 856],
])
export const readingTable = ring([
  [572, 841],
  [599, 825],
  [715, 780],
  [760, 782],
  [764, 852],
  [685, 893],
  [601, 897],
  [573, 878],
])
export const parcel = ring([
  [375, 751],
  [404, 736],
  [433, 748],
  [419, 777],
  [388, 781],
  [373, 768],
])
export const reading = walkSurface(readingBoundary, 14, [readingTable, parcel])
export const galleryHeight = 246
export const galleryBoundary = ring(
  [
    [59, 600],
    [144, 557],
    [189, 544],
    [233, 521],
    [249, 503],
    [406, 425],
    [440, 422],
    [491, 377],
    [516, 382],
    [530, 390],
    [91, 612],
  ],
  galleryHeight,
)
export const gallery = walkSurface(galleryBoundary, 22)
export const ladderFoot = point(205, 846)
export const ladderTop = point(161, 570, galleryHeight)
// The painted rolling ladder leans into the front of the gallery. Click either
// level to cross automatically, or stop and reverse partway up the rungs.
function targetAt(x, y) {
  if (onRail('library', x, y)) return null
  const t = clamp((ladderFoot.y - y) / (ladderFoot.y - ladderTop.y), 0, 1)
  const rung = mix(ladderFoot, ladderTop, t)
  if (Math.hypot(x - rung.x, y - rung.y) < 18) return rung
  return gallery.targetAt(x, y) ?? reading.targetAt(x, y)
}
function route(a, b) {
  const floor = (p) => (p.h === 0 ? reading : p.h === galleryHeight ? gallery : null)
  const start = floor(a),
    end = floor(b)
  if (start && start === end) return start.route(a, b)
  const anchor = (level) => (level === gallery ? ladderTop : ladderFoot)
  const path = start ? start.route(a, anchor(start)) : []
  if (!end) return [...path, b]
  const entry = anchor(end)
  return [...path, entry, ...end.route(entry, b)]
}
export const library = { targetAt, route }
