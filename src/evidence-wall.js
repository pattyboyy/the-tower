import { CanvasTexture } from 'three'

// A contact sheet for the wall of red string. The two maps share the same
// registration. One holds the prints and cotton, the other records when
// the eye reaches each tack. Neither map is needed before the discovery.
const width = 400, height = 448
const corners = [421.5, 168, 595, 168, 595, 362.3, 421.5, 362.3]

// Top left, vector along the upper edge, vector down the paper, and
// the crop of the surveillance camera. The tilted prints follow the art.
const prints = [
  [168, 34, 49, -2, 16, 82, 1.51, 49],
  [187, 97, 97, 56, -3, 72, 0.76, 33],
  [161, 173, 64, 29, -7, 69, 1.37, 60],
  [155, 269, 39, 22, 0, 61, 1.02, 47],
  [217, 246, 61, 27, -4, 70, 0.9, 53],
  [283, 272, 38, 19, 2, 48, 1.34, 43],
  [202, 322, 68, 40, -10, 51, 1.46, 40],
  [272, 317, 35, 21, 1, 51, 1.18, 48],
  [326, 386, 36, 19, -2, 32, 0.98, 60],
  [359, 338, 54, 26, -10, 78, 1.76, 48],
  [371, 249, 39, 20, -4, 64, 0.86, 51],
  [449, 255, 51, 26, -7, 67, 1.23, 56],
  [445, 170, 82, 49, -8, 66, 0.72, 61],
  [245, 58, 32, 24, -4, 48, 1.09, 51],
  [300, 95, 65, 33, -9, 84, 0.93, 36],
  [310, 177, 87, 38, -3, 55, 1.48, 55],
]

function shape(ctx, colour, path) {
  ctx.fillStyle = colour
  ctx.fill(new Path2D(path))
}

// Draw the back of the coat at several distances, from a high angle.
// The turned collar, single storm flap and red scarf survive small crops.
function exposure(c, scale, centre, index) {
  c.fillStyle = '#253438'
  c.fillRect(0, 0, 100, 100)
  const vanishing = index % 2 ? 25 : 73
  const y = index % 3 ? 9 : 29
  const light = c.createLinearGradient(0, 0, 0, 100)
  light.addColorStop(0, '#f4eec9')
  light.addColorStop(0.57, '#799893')
  light.addColorStop(1, '#24383d')
  shape(c, light, `M${vanishing - 11} 0 h22 L149 100 H-45 Z`)
  for (let k = 0; k < 6; k++) {
    const depth = (k + 1) ** 2
    for (const side of [-1, 1]) {
      const x = vanishing + side * (13 + 2.6 * depth)
      c.fillStyle = k % 2 ? '#586b67' : '#101b23'
      c.fillRect(x, 0, side * (4 + k), y + depth * 1.58)
      c.fillStyle = '#e5dab1'
      c.fillRect(x, 0, 1, y + depth * 1.58)
    }
    c.fillStyle = '#15232868'
    c.fillRect(0, y + 2.1 * depth, 100, 0.65 + 0.26 * k)
  }
  if (index % 4 === 0) {
    shape(c, '#14202a', 'M0 62 V0 H100 V48 H82 V24 Q65 -7 51 22 V51 H35 V25 Q18 -5 5 24 V59Z')
    shape(c, '#1821288c', 'M0 61 L100 44 V50 L0 70Z M0 76 L100 54 V57 L0 84Z')
  }
  c.translate(centre, index % 3 ? 10 : 15)
  c.scale(index % 3 === 2 ? -scale : scale, scale)
  c.rotate(0.065 * Math.sin(4 * index))
  const pear = index === 4 || index === 14
  const stride = pear || index % 3 === 0 ? 0 : 8
  for (const s of [-1, 1]) {
    c.save()
    c.translate(s * 9, 72)
    c.rotate(-s * stride * 0.02)
    c.fillStyle = '#111720'
    c.fillRect(-5, 0, 10, 30 + stride * s)
    c.fillRect(-6, 25 + stride * s, 13, 6)
    c.restore()
  }
  const wool = c.createLinearGradient(-27, 0, 26, 2)
  for (const [t, tone] of [[0, '#cdaa76'], [.16, '#493d38'], [.44, '#967451'], [.67, '#604b3d'], [.85, '#342c29'], [1, '#a3835a']]) {
    wool.addColorStop(t, tone)
  }
  shape(c, '#15171c', 'M-14 19 Q-30 20 -29 36 L-33 60 -29 70 -23 68 -17 47 -25 86 24 83 16 41 23 60 32 56 28 30 Q27 21 12 18Z')
  shape(c, wool, 'M-14 21 Q-29 22 -28 36 L-31 59 -23 61 -18 39 -13 52 -22 82 -2 81 0 57 1 81 21 80 13 53 18 33 22 55 30 53 26 29 Q25 23 13 21Z')
  if (pear) {
    shape(c, '#211e1f', 'M19 28 L12 10 21 7 Q47 45 28 49 L21 44Z')
    shape(c, '#ae8d60', 'M23 40 L19 18 27 16 Q42 42 29 45Z')
    shape(c, '#d8dc70', 'M17 1 Q23 14 15 13 Q9 13 17 1Z')
  }
  shape(c, '#352a26', 'M-17 29 L17 26 16 36 Q2 47 -16 40Z M-14 49 L14 47 15 53 -15 55Z')
  shape(c, '#b49266', 'M-24 24 Q-8 17 22 23 L16 35 Q-1 44 -16 38Z')
  shape(c, '#f0ca86', 'M-28 30 Q-22 17 -6 21 L-22 26Z M-23 57 L-32 54 -32 57Z M1 37 h3 v3 H1Z')
  shape(c, '#6a5038', 'M-16 12 L17 11 14 27 -11 29Z')
  shape(c, '#cea66c', 'M-17 12 L17 11 15 19 -13 22Z')
  shape(c, '#952e1c', 'M-16 14 Q-1 21 15 16 L10 22 -6 25 Q-6 36 -2 44 L-11 46 Q-15 38 -12 24Z')
  shape(c, '#e67437', 'M-14 16 L-9 19 -11 31 -12 22Z M-11 42 L-2 43 -3 45Z')
  shape(c, '#10171e', 'M-9 19 Q-14 13 -12 6 L-14 5 -9 1 -10 -2 Q-1 -9 9 -3 Q18 5 10 16 L6 22 -6 21Z')
  shape(c, '#605658', 'M-11 12 Q-12 -6 7 -2 L2 2 Q-7 0 -11 12Z M-5 9 Q3 -1 11 4 Q4 3 -5 9Z')
}

function canvas() {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  const ctx = el.getContext('2d')
  ctx.translate(-140, -16)
  return ctx
}

function timing(t) {
  const v = Math.round(202 * t)
  return `rgb(${v},${v},${v})`
}

function contactSheet() {
  const c = canvas(), order = canvas()
  for (const [i, [x, y, w, skew, lean, h, zoom, centre]] of prints.entries()) {
    for (const ctx of [c, order]) {
      ctx.save()
      ctx.transform(w / 100, skew / 100, lean / 100, h / 100, x, y)
    }
    order.fillStyle = timing(i / prints.length)
    order.fillRect(-7, -7, 114, 114)
    c.fillStyle = '#090e18a8'
    c.fillRect(2, 4, 101, 101)
    c.fillStyle = i % 2 ? '#c7b995' : '#abb5a1'
    c.fillRect(0, 0, 100, 100)
    c.beginPath()
    c.rect(3, 3, 94, 92)
    c.clip()
    exposure(c, zoom, centre, i)
    c.restore()
    order.restore()
  }

  // Trace the existing thread across its pins, with a small amount
  // of slack. Each stretch catches the light as the last one subsides.
  const pins = [[201, 67], [265, 133], [194, 206], [178, 294], [251, 276],
    [301, 297], [240, 355], [296, 360], [342, 405], [378, 375], [393, 278], [471, 288], [465, 215],
    [263, 93], [324, 121], [348, 213]]
  function strand(i, j) {
    const [x, y] = pins[i], [u, v] = pins[j]
    const line = new Path2D()
    line.moveTo(x, y)
    line.quadraticCurveTo((x + u) / 2, (y + v) / 2 + 4, u, v)
    c.save()
    c.translate(1, 2)
    c.strokeStyle = '#06091489'
    c.lineWidth = 3
    c.stroke(line)
    c.restore()
    c.lineWidth = 2.35
    c.strokeStyle = '#992516'
    c.stroke(line)
    c.lineWidth = 0.82
    c.strokeStyle = '#ff8e58'
    c.stroke(line)
    const travel = order.createLinearGradient(x, y, u, v)
    travel.addColorStop(0, timing(i / pins.length))
    travel.addColorStop(1, timing(j / pins.length))
    order.lineWidth = 3
    order.strokeStyle = travel
    order.stroke(line)
  }
  for (let i = 1; i < pins.length; i++) strand(i - 1, i)
  for (const [i, j] of [[1, 10], [2, 12], [3, 10], [7, 14], [10, 15]]) strand(i, j)
  for (const [i, [x, y]] of pins.entries()) {
    for (const [dx, dy, r, colour] of [[1, 2, 4, '#140f15'], [0, 0, 3, '#ba5134'], [-1, -1, 1.4, '#ffecbd']]) {
      c.fillStyle = colour
      c.beginPath()
      c.arc(x + dx, y + dy, r, 0, Math.PI * 2)
      c.fill()
    }
    order.fillStyle = timing(i / pins.length)
    order.fillRect(x - 4, y - 4, 8, 8)
  }
  return [c, order].map(ctx => {
    const map = new CanvasTexture(ctx.canvas)
    map.flipY = false
    return map
  })
}

export function evidenceWall(patch, makeSheet = contactSheet) {
  const wall = patch('evidence', corners, 0xffebcf, 1, 1, 0, 0)
  const { uniforms } = wall.material
  const sheet = uniforms.sheet = { value: null }
  const order = uniforms.sequenceMap = { value: null }
  wall.visible = false
  wall.material.addEventListener('dispose', () => {
    sheet.value?.dispose()
    order.value?.dispose()
  })
  let read, start
  return (known, time, reduced) => {
    if (!known || reduced) start = undefined
    else if (read === false) start = time
    if (known && !sheet.value) [sheet.value, order.value] = makeSheet()
    read = !!known
    wall.visible = read
    uniforms.param.value = start === undefined ? +read : Math.min(1, Math.max(0, (time - start) / 2.1))
    if (uniforms.param.value === 1) start = undefined
  }
}

export const evidence = `
    vec4 paper=texture2D(sheet,p);
    float reached=param-texture2D(sequenceMap,p).r;
    float reveal=smoothstep(0.,.16,reached);
    float flash=bell((reached-.07)*24.);
    vec3 printInk=paper.rgb*vec3(.68,.87,.91);
    float cotton=smoothstep(.18,.41,paper.r-paper.g);
    float grain=noiseAt(q*2.8)-.5;
    float glow=.68+.65*lum(blurPaint(q,5.));
    rgb=printInk*glow+grain*.119;
    rgb+=vec3(1.,.46,.14)*flash*(.21+.74*cotton);
    a=paper.a*reveal*.93;
`

// Reuse the camera angles on Dag's wall. Keep the prints out of the
// paper until the player follows the string.
const closeUps = [
  [91, 45, -8, 1],
  [267, 19, 3, 2],
  [448, 43, 8, 14],
]

export function developPrints(paper) {
  const images = paper.querySelectorAll('.dag-prints canvas')
  images.forEach((photo, i) => {
    const ctx = photo.getContext('2d')
    if (!ctx) return
    const index = closeUps[i][3]
    const [, , , , , , scale, centre] = prints[index]
    ctx.save()
    ctx.scale(photo.width / 100, photo.height / 100)
    exposure(ctx, scale, centre, index)
    ctx.restore()
  })
}

export function redThread(found, animate) {
  const cards = closeUps.map(([x, y, tilt], i) => `
    <g transform="translate(${x} ${y}) rotate(${tilt})">
      <path d="M-76 -6H84V155H-76Z" fill="#1d1012" opacity=".75"/>
      <path d="M-79 -12H79V149H-79Z" fill="url(#dag-paper)"/>
      <path d="M-71 0H71V134H-71Z" fill="url(#dag-fog)"/>
      <g transform="scale(${i === 1 ? -1 : 1} 1)">
        <path d="M-57 0H-17L69 134H-71Z" fill="#dfd4ad" opacity=".21"/>
        <path d="M-70 0H-62V82L-70 96ZM-55 0H-49V47L-55 59ZM-45 0H-42V28L-45 36ZM-12 0H-6V39L-12 32ZM6 0H17V65L6 48ZM43 0H61V111L43 85Z" fill="#17282c" opacity=".72"/>
        <path d="M-62 4V80M-49 3V46M-12 2V30M6 4V47M43 6V82" stroke="#e3dcbe" opacity=".46" stroke-width="2"/>
        <path d="M-71 99H71M-64 68H44M-50 45H9M-45 27H-13" stroke="#283b40" stroke-width="3" opacity=".55"/>
        <g clip-path="url(#dag-silhouette)" stroke="none">
          <g transform="translate(${[-24, -14, -20][i]} ${[22, 29, 23][i]}) scale(${[.88, 1.57, 1.06][i]})" fill="#14232b" opacity=".45">
            <path d="M-15 -2Q-14 -15 1 -13T14 1L11 15Q20 12 27 24L34 66L25 70L19 50L21 84L-22 84L-20 49L-25 71L-33 66L-28 24Q-24 16 -11 14Z"/>
            <path d="M-16 84H-1L-6 108H-22ZM1 84H14L21 128H7Z"/>
          </g>
        </g>
      </g>
      ${found ? `<foreignObject class="dag-print" x="-71" y="0" width="142" height="134" style="animation-delay:${i * 260}ms">
        <canvas xmlns="http://www.w3.org/1999/xhtml" width="284" height="268" style="width:142px;height:134px;display:block"></canvas>
      </foreignObject>` : ''}
      <path d="M-70 0H71L-56 134H-70Z" fill="#ffefc0" opacity=".088"/>
      <path d="M-71 134V0H71" fill="none" stroke="#120d14" opacity=".56" stroke-width="2"/>
    </g>`).join('')
  const pins = closeUps.map(([x, y]) => `
    <g transform="translate(${x} ${y})">
      <circle r="10" cx="3" cy="4" fill="#211118" opacity=".78"/>
      <circle r="8.4" fill="#922d1b" stroke="#501915" stroke-width="2"/>
      <circle r="6.7" cx="-1" cy="-2" fill="#e65c32"/>
      <circle r="2.7" cx="-3" cy="-5" fill="#ffeaae"/>
    </g>`).join('')
  const string = 'M-5 101L91 45Q175 41 267 19Q359 39 448 43L553 102'
  return `<svg class="dag-wall${found && animate ? ' playing' : ''}" viewBox="0 0 540 210" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dag-paper" x2=".6" y2="1">
        <stop stop-color="#b1ab86"/><stop offset=".4" stop-color="#fff1c9"/><stop offset="1" stop-color="#bca371"/>
      </linearGradient>
      <linearGradient id="dag-fog" x2=".16" y2="1">
        <stop stop-color="#253739"/><stop offset=".54" stop-color="#839084"/><stop offset="1" stop-color="#16252a"/>
      </linearGradient>
      <pattern id="dag-cork" patternUnits="userSpaceOnUse" width="21" height="16">
        <rect width="21" height="16" fill="#655035"/>
        <path d="M1 14L7 9L3 5M12 6L17 2L19 9M12 11L13 16" stroke="#957753" stroke-width="2" fill="none" opacity=".55"/>
        <path d="M3 3h5m7 8h6" stroke="#322022" stroke-width="2"/>
      </pattern>
      <clipPath id="dag-silhouette"><rect x="-71" width="142" height="134"/></clipPath>
      <clipPath id="dag-view"><rect x="3" y="3" width="534" height="204" rx="10"/></clipPath>
    </defs>
    <g clip-path="url(#dag-view)">
      <path d="M0 0H540V210H0Z" fill="url(#dag-cork)"/>
      <path d="M20 -5L321 21L277 228L49 198Z" fill="#988861"/>
      <path d="M20 134L268 213L411 -5M41 -5L49 177L355 4L537 158L302 229" stroke="#68201c" stroke-width="3" fill="none"/>
      <g${found ? ' class="dag-prints"' : ''}>${cards}</g>
      <g fill="none" stroke-linejoin="round">
        <path d="${string}" stroke="#1d1114" stroke-width="5" transform="translate(1 4)" opacity=".63"/>
        <path d="${string}" stroke="#a6281e" stroke-width="5"/>
        <path class="dag-cotton" d="${string}" stroke="#ff7545" stroke-width="2.2" pathLength="1"/>
      </g>
      ${pins}
    </g>
    <rect x="3" y="3" width="534" height="204" rx="10" fill="none" stroke="#bf985f" stroke-width="3"/>
  </svg>`
}
