import { Color, MathUtils, Vector2 } from 'three'

// The set faces into the apartment. Its picture is visible only by the
// light it throws on the boards, the rug and the person watching it.
export function firstTape(patch, rect, lights) {
  const spill = patch('recital', rect(409, 790, 212, 166), 0xffffff, 1, 1, 0, 0)
  const u = spill.material.uniforms
  const watcher = new Vector2()
  u.watcher = { value: watcher }
  const snow = new Color(0x53c8ff)
  const stage = new Color(0xffae68)
  const picture = snow.clone()
  let gain = 1
  // Reuse the old tube lamp's slot. The actor shader consumes linear light,
  // while the reflection mixes with the sRGB room print.
  const lamp = {
    x: 352,
    y: 816,
    size: 109,
    power: 0.72,
    color: picture,
    intensity: u.amount,
    style: () => gain,
  }
  lights.push(lamp)
  let read, start
  const ease = MathUtils.smoothstep
  return (known, clock, reduced, p) => {
    if (!known || reduced) start = undefined
    else if (read === false) start = clock
    read = known
    const age = start === undefined ? 4 : clock - start
    if (age >= 4) start = undefined
    // The shared room clock already holds its last sample in reduced motion.
    const t = clock
    const play = known ? ease(age, 0.2, 1.24) : 0
    const tracking = ease(age, 0.04, 0.38) * (1 - ease(age, 0.38, 0.96))
    const roll = 0.5 + 0.5 * Math.sin(1.36 * t + 0.72 * Math.sin(0.73 * t))
    const flutter = 0.061 * Math.sin(4.37 * t) + 0.032 * Math.sin(7.82 * t)
    const opening = known ? ease(age, 0.49, 1.05) * (1 - ease(age, 1.08, 2.05)) : 0
    gain = (0.86 + 0.16 * roll + flutter + 0.34 * opening) * (1 - 0.86 * tracking)
    picture.copy(snow).lerp(stage, play * (0.91 + 0.09 * roll))
    u.tint.value.copy(picture).convertLinearToSRGB()
    u.param.value = play
    watcher.set(p.x, p.h > 0 ? 1024 : p.y)
    // At the back of the cabinet and upstairs, no screen light reaches Eli.
    lamp.transmission = p.h > 0 ? 0 : ease(0.49 * (p.x - 342) - (p.y - 875), -6, 27)
  }
}

export const reflectedPicture = `
    vec2 at=q-vec2(342.,800.);
    // The top of the case cuts a diagonal across the floor in this view.
    float depth=.526*at.x-at.y;
    float crosswise=.48*at.x+at.y;
    float reveal=smoothstep(1.,2.5,depth+max(0.,q.x-381.)*1.74);
    reveal*=smoothstep(317.,333.,q.x);
    float floorEdge=q.y+.48*(q.x-326.)-793.;
    float board=smoothstep(-1.4,2.6,floorEdge);
    float receiver=1.-smoothstep(70.,123.,depth);
    float width=27.+.34*max(0.,depth);
    float cone=bell((crosswise-16.)/width);
    float feather=bell((depth-20.)/66.)*cone*receiver;
    // Grazing reflection follows the old varnish. Wool takes a duller,
    // diffuse patch of colour without the long streaks in the wood.
    vec3 base=paint(q);
    float lightness=lum(base);
    vec2 timber=vec2(q.x*.045,depth*1.36);
    float fleck=noiseAt(q*1.1);
    float grainLine=softNoise(timber);
    float textureLight=.24+.76*smoothstep(.034,.36,lightness);
    // The cold wash narrows to broken streaks of stage colour as
    // tracking settles. A slow shift gives the reflected scene motion.
    float roll=sin(1.38*t+.53*sin(2.1*t));
    float beam=crosswise-16.+1.2*grainLine;
    float strip=bell((beam-3.*roll)/(18.-8.*param));
    float amber=bell((beam+12.+3.6*roll)/5.7);
    float blue=bell((beam-15.+4.1*roll)/8.4);
    float drag=bell((depth-21.)/28.)*(strip+.8*param*amber+.68*blue)*board;
    float sheen=drag*(.135+.76*grainLine+.21*fleck);
    float crest=bell((depth-1.24)*1.6)*smoothstep(325.,335.,q.x)*(1.-smoothstep(371.,380.,q.x));
    float soft=feather*(.37+.14*fleck+.097*board);
    float scatter=(soft+.76*sheen)*textureLight;
    // Break up the reflected picture behind the viewer's boots.
    vec2 feet=watcher-vec2(342.,872.);
    float reach=.492*feet.x-feet.y;
    float across=.48*feet.x+feet.y;
    float behind=depth-reach+72.;
    float blocked=smoothstep(-6.,8.,behind)*bell((crosswise-across-72.)/(10.+.17*max(0.,behind)));
    scatter*=1.-.55*blocked*smoothstep(0.,13.,reach);
    vec3 hue=mix(tint,vec3(.46,.68,1.),param*.76*blue);
    hue=mix(hue,vec3(1.,.82,.53),param*.74*amber);
    rgb=mix(hue,base,.14);
    a=fade*(scatter*reveal+.4*crest);
`
