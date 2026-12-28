import { MathUtils } from 'three'

// Measure in from the centre of each sloping sill on the ballroom print.
// The Suite door faces the other way. The cast turns away from the glass
// while the porter crosses the fan of light, then rejoins the chandelier.
const reception = [111, 326]
const suite = [702, 326]
const { smoothstep, lerp } = MathUtils

export function ballroomShadow({ x, y }, slope, density) {
  const west = x < 400
  const [cx, cy] = west ? reception : suite
  const inward = west ? 1 : -1
  const along = (x - cx) * inward
  const reach = y - cy + 0.4 * along
  const offset = along - 0.48 * reach
  const spread = 1 - smoothstep(Math.abs(offset), 20, 63)
  const light = spread * smoothstep(reach, -8, 21) * (1 - smoothstep(reach, 48, 108))
  if (!light) return density
  slope.x = lerp(slope.x, inward * 0.44, light)
  slope.y = lerp(slope.y, 0.79, light)
  return lerp(density, west ? 0.73 : 0.62, light)
}

export const ballroomCoat = `
  {
    bool west=floorPt.x<400.;
    float inward=west?1.:-1.;
    vec2 sill=west?vec2(${reception}):vec2(${suite});
    float along=inward*(floorPt.x-sill.x);
    float reach=floorPt.y-sill.y+.4*along;
    float offset=along-.48*reach;
    float spread=1.-smoothstep(20.,63.,abs(offset));
    float spill=spread*smoothstep(-8.,21.,reach)*(1.-smoothstep(48.,108.,reach));
    if(spill>.001){
      // Follow the glass up the coat. The centre stile and two lead
      // rails break the amber light, softening with distance from it.
      float pane=actorWorld.y+1.16*reach;
      float soft=2.5+.09*max(0.,reach);
      float bar=min(abs(pane-83.),abs(pane-125.));
      float glazing=smoothstep(0.,soft+4.,abs(offset))*smoothstep(0.,soft,bar);
      float lamp=west ? .42+.58*glazing : .36+.64*smoothstep(68.,141.,pane);
      // The kick plates screen the soles. Let the bent knee and
      // swinging tails emerge into the bottom of the glass.
      lamp*=.08+.92*smoothstep(6.,36.,height);
      vec3 tint=west?vec3(1.,.48,.14):vec3(.58,.89,.83);
      vec3 ray=normalize(vec3(-.44*inward,1.,-.79));
      float fringe=rim*smoothstep(-.45,.38,dot(n,ray));
      color*=mix(vec3(1.),west?vec3(.47,.51,.61):vec3(.47,.62,.68),spill);
      color+=tint*spill*lamp*((west?6.4:4.4)*response(n,viewRay,ray,base,finish,rim)
        +(west?2.2:1.2)*fringe*(sqrt(base)+.14)+.12*base);
    }
  }
`
