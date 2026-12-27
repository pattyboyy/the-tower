import { DataTexture, LinearFilter } from 'three'

// In pane coordinates, increasing y runs down the glass. Each row after
// the start is a pair of cubic controls and the next fingertip position.
export const strokes = [
  [
    -20,
    7,
    [-28, -2, -12, -7, -9, 3],
    [-5, 17, -34, 19, -28, 2],
    [-25, -7, -11, -12, -16, -24],
    [-24, -18, -20, -9, -18, 0],
    [-16, 10, -9, 24, -20, 24],
    [-26, 24, -25, 19, -23, 19],
  ],
  [11, -8, [7, -14, -3, -11, -3, 1], [-3, 13, 6, 15, 12, 8], [12, 6, 12, 3, 12, 1], [10, 1, 7, 1, 5, 1]],
  [19, -14, [18, -6, 19, 5, 18, 12]],
  [25, -14, [25, -5, 24, 7, 25, 12]],
]

// Build a distance field for each mark. Keeping the strokes in separate
// channels lets them surface at different times in the same draw.
function fingerTrails() {
  const scale = 3
  const size = 80 * scale
  const data = new Uint8Array(size * size * 4)
  strokes.forEach(([x, y, ...curves], channel) => {
    const radius = [1.47, 1.59, 1.14, 1.8][channel]
    for (const [a, b, c, d, u, v] of curves) {
      for (let j = 0; j <= 56; j++) {
        const t = j / 56,
          s = 1 - t
        const position = (p, q, r, f) =>
          size / 2 + scale * (p * s * s * s + 3 * s * t * (q * s + r * t) + f * t * t * t)
        const h = position(x, a, c, u),
          k = position(y, b, d, v)
        const width = radius + 0.11 * Math.sin(0.35 * h + 0.23 * k)
        for (let row = Math.floor(k) - 12; row <= k + 12; row++) {
          for (let col = Math.floor(h) - 12; col <= h + 12; col++) {
            const dx = col + 0.5 - h,
              dy = row + 0.5 - k
            const distance = Math.sqrt(dx * dx + dy * dy) / scale - width
            const i = 4 * (row * size + col) + channel
            data[i] = Math.max(data[i], Math.min(255, 128 - 60 * distance))
          }
        }
      }
      x = u
      y = v
    }
  })
  const texture = new DataTexture(data, size, size)
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

export function windowClue(patch, optics) {
  const pane = patch('windowClue', [194, 300, 284, 264, 284, 354, 194, 390], 0xdaf2ed, 1, 0, 0, 0)
  // Register last to preserve the room's lamp phases, draw under the bloom.
  pane.renderOrder = optics.renderOrder - 0.5
  const { material } = pane
  pane.visible = false
  material.uniforms.trails = { value: null }
  material.addEventListener('dispose', () => material.uniforms.trails.value?.dispose())
  let read, start, still
  return (known, t, reduced) => {
    // A visit with a previously solved note must not replay the discovery.
    if (read === false && known) {
      start = t
      still = reduced
      material.uniforms.trails.value ??= fingerTrails()
    }
    read = known
    if (!known) {
      start = undefined
      pane.visible = false
    }
    if (start === undefined) return
    const age = t - start
    pane.visible = age >= 0 && age < 7.5
    if (!pane.visible) {
      start = undefined
      return
    }
    // Enabling reduced motion mid-reveal completes the clue immediately.
    // Switching back must not redraw the strokes from the beginning.
    still ||= reduced
    material.uniforms.param.value = still ? 2 : age
  }
}

export const condensation = `
    float age=param;
    // The streaks follow gravity, but the writing follows the slope of the sill.
    vec2 z=q-vec2(234.,324.);
    z.y+=.29*z.x;
    float mist=cloud(z*.10+vec2(7.,23.));
    float spray=noiseAt(q*3.1);
    float gust=min(age,1.5);
    float curl=cloud(z*.058+vec2(5.,.38*gust));
    float spread=smoothstep(0.,.87,age);
    float clear=smoothstep(3.1,7.5,age);
    vec2 centre=mix(vec2(-13.,17.),vec2(-1.,1.),spread);
    vec2 offset=z-centre;
    offset.y+=.18*max(0.,offset.x);
    float radius=length(offset/vec2(39.,32.));
    float film=radius+.32*(mist-.5)+.47*(curl-.5)+.09*(spray-.5);
    float outer=.12+spread*1.13-.61*clear;
    float clouding=1.-smoothstep(outer-.75,outer,film);
    // Keep the plant on the sill in front of the fog.
    float plant=smoothstep(337.,350.,q.y+.63*max(0.,q.x-245.))*smoothstep(238.,256.,q.x);
    float glass=smoothstep(0.,.38,min(edge(p.x),edge(p.y)))*(1.-plant);

    vec2 uv=.5+(z+vec2(.44*mist,.54*curl)-.24)/69.;
    vec4 marks=texture2D(trails,uv);
    vec4 reveal=smoothstep(vec4(.19,.53,.73,.87),vec4(.68,.87,1.,1.1),vec4(age));
    vec4 wipe=marks*reveal;
    float d=max(max(wipe.r,wipe.g),max(wipe.b,wipe.a));
    float aa=clamp(.59*fwidth(d),.071,.21);
    float line=smoothstep(.5-aa,.5+aa,d);
    float ridge=bell(10.*(d-.38));
    float wet=bell(9.*(d-.55));

    // Cold, uneven mist. Little beads collect on the lip of the wiped track.
    vec2 cell=q*vec2(.67,.58)+vec2(mist,curl)*1.9;
    float seed=noiseAt(floor(cell));
    vec2 bead=fract(cell)-vec2(.23+.56*seed,.24+.5*fract(seed*23.));
    float droplets=bell(5.4*length(bead))*smoothstep(.53,.94,seed);
    float water=0., shine=0.;
    for(int i=0;i<3;i++){
      vec3 tip=i==0?vec3(-16.,20.,.95):i==1?vec3(4.,9.,1.6):vec3(21.5,10.,1.28);
      float fall=smoothstep(tip.z,tip.z+3.2,age);
      vec2 drip=z-tip.xy;
      drip.x+=.22*sin(drip.y*1.11);
      float speed=i==0?8.8:i==1?12.3:6.9;
      vec2 drop=drip-vec2(0.,speed*fall);
      float trail=bell(3.7*drip.x)*smoothstep(-.4,.3,drip.y)*(1.-smoothstep(.1,1.,drop.y));
      water+=smoothstep(0.,.09,fall)*(.5*trail+bell(length(drop*vec2(1.8,1.13))));
      shine+=smoothstep(0.,.09,fall)*bell(length((drop-vec2(.12,.41))*3.));
    }
    vec3 haze=mix(vec3(.55,.665,.698),tint,.2+.68*curl);
    haze*=.69+.32*mist+.22*spray;
    rgb=haze+.17*ridge+droplets*(.3+.42*ridge)-.19*water+.69*shine;
    rgb=mix(rgb,vec3(.145,.183,.19),.86*wet);
    a=glass*clouding*smoothstep(0.,.26,age)*(1.-clear)*(.64+.21*mist+.12*curl);
    a*=1.-.935*line;
`
