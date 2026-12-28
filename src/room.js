import { ladderExtension } from './ladder.js'
import { ownersChair } from './owners-chair.js'
import { pierFixtures } from './boardwalk.js'
import { threshold } from './threshold.js'
import { foreground } from './foreground.js'
import * as T from 'three'
import { world, point, cos, sin, upper, stairs, mix } from './navigation.js'
import { hallWall, hallFloor, hallSize } from './hallway.js'
import { landingHeight, stairTop, stairBottom } from './pool.js'
import { galleryHeight } from './amenities.js'

// Camera-projected material. The plate contributes the painted lighting and
// patina directly to each triangle, including the sides of the cutaway.
function projection(width, height) {
  const positions = [],
    uv = []
  function vertex(p) {
    positions.push(...world(p))
    uv.push(p.x / width, 1 - p.y / height)
  }
  function face(points) {
    const outline = points.map((p) => new T.Vector2(p.x, p.y))
    for (const triangle of T.ShapeUtils.triangulateShape(outline, [])) {
      for (const i of triangle) vertex(points[i])
    }
  }
  function ring(coords, h) {
    const pts = []
    for (let i = 0; i < coords.length; i += 2) pts.push(point(coords[i], coords[i + 1], h))
    return pts
  }
  function join(a, b, closed = true) {
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length
      for (const p of [a[i], b[i], a[j], a[j], b[i], b[j]]) vertex(p)
    }
  }
  function lift(p, height) {
    return point(p.x, p.y - cos * height, p.h + height)
  }
  function solid(coords, h, height) {
    const base = ring(coords, h),
      top = base.map((p) => lift(p, height))
    face(top)
    join(base, top)
  }
  function wall(coords, h, height) {
    const foot = ring(coords, h)
    join(
      foot,
      foot.map((p) => lift(p, height)),
      false,
    )
  }
  return { positions, uv, solid, wall, lift, join, face, ring }
}

// Project the same artwork over each floor, raised object and wall. Depth
// testing then hides the lower legs behind benches, tables and railings.
export function amenities(scene, map, name) {
  if (name === 'library') foregroundMeshes(scene, map, name)
  const { positions, uv, face, solid, wall } = projection(1024, 1024)
  const floor = (coords, h = 0) => face(coords.map(([x, y]) => point(x, y, h)))
  if (name === 'locker') {
    floor([
      [30, 718],
      [140, 646],
      [210, 686],
      [700, 390],
      [993, 628],
      [539, 894],
      [424, 829],
      [320, 891],
    ])
    wall([30, 718, 140, 646, 210, 686, 264, 654], 0, 183)
    wall([320, 626, 701, 387, 748, 434], 0, 178)
    wall([796, 440, 992, 563], 0, 177)
    solid([334, 594, 700, 380, 728, 404, 359, 611], 0, 127)
    solid([353, 617, 725, 408, 732, 424, 384, 636], 0, 32)
    solid([771, 501, 835, 458, 937, 535, 887, 566], 0, 106)
    solid([768, 495, 785, 490, 904, 562, 888, 590, 768, 521], 0, 29)
    solid([909, 582, 925, 548, 989, 576, 991, 624, 963, 635], 0, 102)
    solid([696, 760, 878, 656, 904, 665, 722, 775], 0, 32)
    solid([389, 650, 415, 638, 445, 654, 409, 664], 0, 28)
    solid([230, 836, 253, 822, 311, 853, 295, 866], 0, 19)
    solid([371, 849, 384, 842, 390, 850, 379, 855], 0, 42)
  } else if (name === 'library') {
    floor([
      [85, 867],
      [356, 708],
      [529, 648],
      [878, 588],
      [939, 874],
      [681, 1013],
      [300, 1013],
    ])
    // The shelf backs sit behind the inclined ladder, including the
    // section where its upper treads cross the gallery fascia.
    wall([95, 873, 124, 797, 186, 796, 231, 790, 306, 744], 0, 215)
    ladderExtension(scene)
    wall([380, 705, 537, 642, 674, 636, 813, 594, 903, 633], 0, 212)
    solid([307, 702, 351, 720, 351, 751, 308, 733], 0, 126)
    solid([408, 699, 432, 684, 453, 695, 441, 716], 0, 92)
    solid([389, 766, 397, 744, 419, 740, 412, 768], 0, 31)
    solid([586, 676, 589, 654, 638, 650, 648, 671, 603, 684], 0, 43)
    solid([678, 689, 701, 665, 830, 699, 800, 732], 0, 42)
    // A shallow slab leaves knee room at the reader's end. The nearest
    // chair has separate slats, seat and legs, with open space between.
    solid([647, 839, 715, 803, 749, 819, 681, 860], 0, 41)
    solid([611, 832.5, 647, 810.5, 681, 829.5, 648, 847.5], 37.5, 3.5)
    wall([644, 881, 648, 881], 0, 38)
    wall([635, 875, 637, 875], 0, 31)
    wall([608, 860, 610, 861, 620, 866, 622, 866], 21, 24)
    solid([610, 859, 625, 852, 637, 858, 621, 866], 18, 3)
    wall([620, 884, 622, 884], 0, 19)
    wall([636, 875, 638, 875], 0, 20)
    wall([609, 880, 611, 880], 0, 21)
    solid([846, 901, 897, 874, 918, 889, 871, 916], 0, 52)
    solid([210, 945, 232, 923, 279, 944, 243, 972], 0, 63)
    const h = galleryHeight
    floor(
      [
        [47, 592],
        [495, 361],
        [563, 389],
        [176, 582],
        [176, 547],
        [141, 565],
        [141, 599],
        [87, 626],
        [47, 610],
      ],
      h,
    )
    wall([47, 592, 495, 361], h, 170)
    // Leave a break in the balcony lip at the rolling ladder.
    for (const [x, y, u, v] of [
      [87, 626, 142, 598],
      [180, 579, 563, 389],
    ]) {
      wall([x, y, u, v], h - 13, 13)
    }
  } else {
    floor([
      [40, 620],
      [351, 399],
      [655, 542],
      [782, 493],
      [992, 585],
      [992, 646],
      [457, 861],
    ])
    wall([352, 399, 655, 542, 783, 493, 987, 595], 0, 218)
    solid([158, 657, 310, 608, 310, 652, 192, 701], 0, 47)
    solid([161, 699, 187, 688, 214, 698, 189, 713], 0, 145)
    solid([327, 644, 338, 640, 348, 645, 337, 651], 0, 34)
    solid([369, 615, 380, 612, 441, 641, 430, 650], 0, 23)
    solid([498, 586, 513, 579, 537, 586, 537, 596, 520, 604, 492, 593], 0, 28)
    solid([532, 608, 543, 597, 598, 622, 574, 634], 0, 24)
    solid([659, 560, 748, 512, 900, 578, 866, 608, 757, 559, 691, 582], 0, 55)
    solid([729, 580, 751, 573, 812, 598, 788, 611], 0, 23)
    solid([910, 632, 911, 599, 967, 622, 951, 650], 0, 110)
    // The aisle only runs behind this row. Follow the seat backs, cases
    // and rail on the print so the carpet shows through the gaps.
    const seats = [
      [705, 638], [721, 632], [723, 622], [725, 620], [737, 617],
      [747, 619], [749, 618], [764, 625], [785, 624], [791, 620],
      [796, 621], [826, 636], [830, 639], [829, 656], [877, 638],
      [881, 638], [882, 644], [886, 644], [886, 651], [883, 653],
      [883, 680], [734, 742], [707, 719], [707, 705], [742, 687],
      [707, 658],
    ]
    face(seats.map(([x, y]) => point(x, y, 95)))
    solid([653, 689, 677, 674, 712, 695, 681, 709], 0, 33)
    solid([250, 727, 277, 690, 346, 729, 316, 759], 0, 44)
    solid([528, 790, 587, 772, 603, 800, 554, 826], 0, 42)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
  mesh.name = name + ' • projected architecture'
  scene.add(mesh)
  backdrop(scene, map, 1024, 1024)
}

// The painted ground is already present in the backdrop. Project only the
// silhouettes that can pass in front of the actor. A click tolerance or a
// furniture clearance must never become a visible depth boundary.
export function towerRoom(scene, map, name, room) {
  backdrop(scene, map, 800, room.height)
  foregroundMeshes(scene, map, name, 800, room.height)
  if (name === 'ballroom') scene.userData.parquet = map
  if (name === 'beach') pierFixtures(scene)
  if (name === 'penthouse') ownersChair(scene)
}
function foregroundMeshes(scene, map, name, width = 1024, height = 1024) {
  threshold(scene, map, name, width, height)
  const layers = new Map()
  for (const { points, opacity } of foreground(name)) {
    if (!layers.has(opacity)) layers.set(opacity, projection(width, height))
    layers.get(opacity).face(points)
  }
  for (const [opacity, { positions, uv }] of layers) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const material = new T.MeshBasicMaterial({
      map,
      side: T.DoubleSide,
      opacity,
      transparent: opacity < 1,
      depthWrite: opacity === 1,
    })
    // The library balustrade is pierced scrollwork. Keep the dark iron
    // from the painting while letting the porter show through its openings.
    if (name === 'library')
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        if(dot(diffuseColor.rgb, vec3(.299,.587,.114)) > .012) discard;`,
        )
      }
    material.forceSinglePass = true
    const mesh = new T.Mesh(geo, material)
    mesh.name = name + (opacity === 1 ? ' • foreground' : ' • glazing and screens')
    // Composite reflections after the contact shadow.
    if (opacity < 1) mesh.renderOrder = 1
    scene.add(mesh)
  }
}

export function poolRoom(scene, map) {
  foregroundMeshes(scene, map, 'pool')
  const { positions, uv, solid, wall, lift, join, face } = projection(1024, 1024)
  const h = landingHeight
  const footprint = (coords, y = 0) => coords.map(([x, v]) => point(x, v, y))
  const plane = (coords, y = 0) => face(footprint(coords, y))
  // The basin meets the open cutaway edge. Trace the tiled deck inward,
  // following both ladder recesses, then close the contour at the glass.
  plane([
    [64, 615],
    [410, 432],
    [610, 446],
    [755, 497],
    [905, 650],
    [991, 753],
    [558, 1023],
    [330, 851],
    [468, 775],
    [593, 858],
    [843, 722],
    [645, 589],
    [535, 651],
    [414, 555],
    [247, 634],
    [350, 717],
    [240, 770],
  ])
  wall([146, 540, 383, 369, 474, 426, 568, 421, 705, 482, 797, 528], 0, 241)
  wall([692, 363, 796, 415], h, 178)
  solid([221, 535, 287, 504, 315, 515, 314, 536, 248, 562], 0, 26)
  solid([626, 465, 654, 450, 678, 473, 663, 493], 0, 26)
  solid([822, 771, 854, 751, 932, 792, 897, 820], 0, 19)
  solid([676, 882, 710, 866, 769, 890, 721, 926], 0, 18)
  // The stair side rails are on the near side of the treads.
  const edge = (p) => [point(p.x - 20, p.y + 10, p.h), point(p.x + 20, p.y - 10, p.h)]
  // Follow the change in elevation along the rear stringer. A flat wall
  // fixed at balcony height would pass through anyone halfway downstairs.
  const rear = [edge(stairTop)[1], edge(stairBottom)[1]]
  join(
    rear,
    rear.map((p) => lift(p, 180)),
    false,
  )
  for (let i = 0; i < 16; i++) {
    const low = mix(stairBottom, stairTop, i / 16),
      high = mix(stairBottom, stairTop, (i + 1) / 16)
    const half = (high.h - low.h) / 2
    const riser = edge(low).map((p) => lift(p, half))
    join(
      edge(low).map((p) => lift(p, -half)),
      riser,
      false,
    )
    join(
      riser,
      edge(high).map((p) => lift(p, -half)),
      false,
    )
  }
  const floating = positions.length / 3
  plane(
    [
      [475, 360],
      [505, 342],
      [575, 383],
      [669, 343],
      [796, 414],
      [801, 434],
      [765, 459],
      [680, 407],
      [568, 465],
      [475, 391],
    ],
    h,
  )
  wall([475, 391, 568, 465, 680, 407, 765, 459], h - 18, 18)
  solid([550, 565, 550, 538, 570, 529, 590, 539, 590, 566, 568, 576], 0, 405)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.addGroup(0, floating, 0)
  geometry.addGroup(floating, positions.length / 3 - floating, 1)
  const paint = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  const overhead = paint.clone()
  Object.assign(overhead, { transparent: true, opacity: 0.44, depthWrite: false, forceSinglePass: true })
  const mesh = new T.Mesh(geometry, [paint, overhead])
  mesh.name = 'Indoor pool • deck, stairs and mezzanine'
  scene.add(mesh)
  backdrop(scene, map, 1024, 1024)
}

export function corridor(scene, map) {
  const { width, height } = hallSize
  const { positions, uv, solid, wall } = projection(width, height)
  const coords = (vertices) => vertices.flat().map((n) => n / 1.5)
  solid(
    coords(hallFloor).map((v, i) => (i % 2 ? v + 10 * cos : v)),
    -10,
    10,
  )
  wall(coords(hallWall), 0, 176)
  solid(
    coords([
      [303, 858],
      [334, 832],
      [359, 853],
      [335, 867],
    ]),
    0,
    10,
  )
  solid(
    coords([
      [641, 565],
      [676, 550],
      [685, 573],
      [665, 577],
    ]),
    0,
    9,
  )
  solid(
    coords([
      [772, 510],
      [778, 494],
      [792, 499],
      [784, 514],
    ]),
    0,
    9,
  )
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
  mesh.name = 'Hallway'
  scene.add(mesh)
  backdrop(scene, map, width, height)
}

export function apartment(scene, map) {
  foregroundMeshes(scene, map, 'apartment')
  const { positions, uv, solid, wall, lift, join, face, ring } = projection(1024, 1024)
  const u = upper
  // Concrete slabs, stairwell, rear walls and returns
  solid([87, 719, 562, 513, 968, 716, 445, 956], -13, 13)
  wall([125, 699, 475, 551, 641, 627, 734, 587, 956, 694], 0, 233)
  // Recess the balcony at the return flight to leave headroom.
  solid(
    [
      44, 517, 606, 270, 979, 454, 979, 489, 734, 590, 468, 451, 378, 493, 351, 477, 350, 447, 307, 457, 215,
      496, 115, 542,
    ],
    u - 23,
    23,
  )
  wall([51, 491, 278, 395, 344, 426, 671, 291, 948, 430], u, 215)
  wall([456, 373, 456, 338, 543, 345, 543, 332, 603, 319, 678, 355], u, 210)
  solid([44, 502, 54, 498, 54, 509, 44, 513], u, 235)
  solid([946, 451, 960, 444, 978, 461, 978, 482, 946, 494], u, 208)
  // Store fronts and millwork downstairs
  solid([389, 634, 451, 608, 525, 644, 510, 692], 0, 183)
  solid([534, 687, 575, 667, 603, 683, 580, 702], 0, 95)
  solid([612, 692, 645, 674, 672, 687, 672, 695, 643, 704, 612, 700], 0, 146)
  solid([672, 687, 675, 637, 742, 610, 937, 700, 902, 740, 745, 661], 0, 68)
  // Keep the depth edge on the painted island, clear of the walk
  // from the fridge to the stove. The back corner sits below the oven.
  const island = [738, 734, 823.5, 694.5, 858.25, 713.5, 856, 717, 746, 766, 738, 762]
  solid(island.map((v, i) => i % 2 ? v + 62 * cos : v), 0, 62)
  // Only the portions of the jug and pot above the back edge can
  // interrupt the silhouette of a walker on the kitchen tiles.
  face(ring([744, 733, 744, 724, 747, 719, 745, 716, 747, 714, 754, 713, 756, 714, 758, 722, 758, 728], 67))
  face(ring([792, 710, 794, 708, 797, 707, 798, 705, 802, 705, 804, 707, 809, 708, 809, 710], 66))
  solid([851, 579, 888, 569, 934, 587, 898, 617], 98, 54)
  // Dining table, seats, television, ottoman, sofa and side table
  for (const [x, y] of [
    [284, 732],
    [344, 756],
    [390, 735],
    [406, 701],
  ]) {
    solid([x - 14, y - 6, x + 5, y - 14, x + 17, y - 7, x - 3, y + 6], 0, 29)
    wall([x - 10, y - 35, x + 5, y - 40], 29, 27)
  }
  for (const [x, y] of [
    [317, 769],
    [280, 751],
    [409, 728],
    [367, 711],
  ])
    solid([x - 2, y, x + 2, y, x + 2, y + 2, x - 2, y + 2], 0, 57)
  solid([277, 700, 366, 662, 413, 683, 318, 724], 53, 11)
  // The TV sits just inside the wheeled stand. Follow the sloping lid
  // from the stair to the right corner, leaving the blue light on the rug
  // clear for the cat and for boots passing behind the set.
  solid([306, 876, 330, 864, 381, 892, 393.4, 900.5, 372, 910], 0, 40)
  solid([308.5, 844, 313, 835, 324.5, 827.2, 380.9, 855.7, 358, 864], 40, 40)
  solid([487, 835, 488, 823, 523, 813, 522, 837, 504, 841], 0, 26)
  solid([512, 751, 521, 742, 542, 742, 551, 750, 546, 761, 521, 764], 0, 18)
  solid([578, 783, 631, 760, 729, 802, 672, 837], 0, 36)
  solid([619, 747, 635, 738, 725, 781, 711, 793], 27, 35)
  solid([580, 757, 623, 739, 637, 745, 591, 772], 25, 24)
  solid([668, 802, 716, 780, 725, 788, 679, 814], 24, 21)
  solid([536, 815, 579, 806, 619, 829, 573, 851], 0, 42)
  // Bed, headboard, pillows, nightstand, piano, wardrobe and bath
  solid([633, 454, 782, 390, 882, 431, 748, 502], u, 40)
  solid([777, 367, 789, 362, 881, 405, 876, 420], u + 28, 39)
  solid([753, 401, 786, 386, 865, 420, 831, 434], u + 39, 15)
  solid([851, 471, 891, 454, 915, 464, 884, 480], u, 46)
  solid([678, 373, 709, 357, 781, 387, 756, 405], u, 60)
  solid([703, 303, 718, 297, 781, 327, 779, 337], u + 60, 31)
  solid([632, 337, 670, 322, 712, 343, 678, 364], u, 185)
  solid([548, 329, 577, 319, 607, 333, 571, 345], u, 53)
  // Recess the sill behind the walkable strip so its rain-lit front
  // never cuts through the porter's legs when he approaches the glass.
  solid([91, 474, 319, 378, 342, 392, 109, 495], u, 62)
  solid([72, 449, 110, 431, 135, 444, 95, 460], u + 39, 64)
  // Individual treads. Each step has a tread surface and a vertical riser.
  function flight(a, b, n, dx, dy) {
    for (let i = 0; i < n; i++) {
      const p = mix(a, b, i / n),
        q = mix(a, b, (i + 1) / n)
      const edge = (t) => [point(t.x - dx, t.y - dy, t.h), point(t.x + dx, t.y + dy, t.h)]
      const half = (q.h - p.h) / 2
      const back = edge(q).map((v) => lift(v, -half)),
        front = edge(p).map((v) => lift(v, -half))
      const top = front.map((v) => lift(v, 2 * half))
      join(front, top, false)
      join(top, back, false)
    }
  }
  flight(stairs[1], stairs[2], 11, 32, -14)
  solid([123, 676, 191, 645, 243, 672, 175, 702], 91, 13)
  flight(stairs[4], stairs[5], 12, 28, 13)
  const pillarStart = positions.length / 3
  solid([505, 690, 520, 683, 537, 690, 521, 700], 0, 244)
  solid([501, 479, 519, 470, 537, 480, 537, 504, 521, 513, 501, 502], u - 28, 243)
  solid([709, 806, 721, 800, 738, 810, 738, 817, 721, 825, 709, 819], 0, 268)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const mat = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  // Keep the porter visible through the two columns in front of the paths.
  // Since the painted column also exists behind the mesh, it only looks
  // translucent on pixels where the actor passes behind it.
  geo.addGroup(0, pillarStart, 0)
  geo.addGroup(pillarStart, positions.length / 3 - pillarStart, 1)
  const pillars = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: T.DoubleSide,
  })
  pillars.forceSinglePass = true
  const mesh = new T.Mesh(geo, [mat, pillars])
  mesh.name = 'Apartment • projected architecture'
  scene.add(mesh)
  backdrop(scene, map, 1024, 1024)
}

function backdrop(scene, map, width, height) {
  // Fill recesses and the painted shadow outside the building. Fade only
  // the print margins to seamlessly continue the wall colour on wide screens.
  const back = new T.PlaneGeometry(width, height)
  const bg = new T.Mesh(
    back,
    new T.ShaderMaterial({
      uniforms: { plate: { value: map }, ink: { value: scene.background } },
      vertexShader: `varying vec2 v; void main(){v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D plate; uniform vec3 ink; varying vec2 v;
      void main(){
        vec2 margin=min(v,1.-v);
        float a=smoothstep(0.,.038,margin.x)*smoothstep(0.,.055,margin.y);
        gl_FragColor=vec4(mix(ink,texture2D(plate,v).rgb,a),1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  bg.rotation.x = -Math.asin(sin)
  const dy = 700 - height / 2
  bg.position.set(width / 2 - 512, dy * cos - sin * 1700, -dy * sin - 1700 * cos)
  scene.add(bg)
}
