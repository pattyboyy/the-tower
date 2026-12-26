import { Vector3 } from 'three'
import { floorStrokes } from './floor-strokes.js'

const frost = `
  float row=floorPoint.y;
  float frost=sin(row*1.23)+.65*sin(row*3.72);
  vec2 p=st+vec2(.044*frost,0.);
  float coverage=1.-smoothstep(.025,1.,dot(p,p));
  gl_FragColor=vec4(ink.rgb,ink.a*coverage*(.94+.14*frost));
`

const fade = (a, b) => 1 - Math.min(0.76, (a.y + b.y) / 180)

// Frost softens the reflected image very quickly. Paint the main masses
// as strokes on the ice, with the sharpest edges nearest the blade.
export function iceReflection(root, body, limbs) {
  const count = 2 + 4 * limbs.length
  const { begin, project, stroke, end } = floorStrokes(root, count, 'Skater reflection', frost)
  const a = new Vector3(), b = new Vector3()
  const blue = [0.016, 0.064, 0.126], navy = [0.007, 0.014, 0.044], ivory = [0.59, 0.65, 0.68]
  return () => {
    begin()
    stroke(project(a, body), project(b, body, 27), 16, blue, 0.55)
    stroke(project(a, body, -14), project(b, body, -5), 19, navy, 0.62)
    for (const { thigh, calf, foot } of limbs) {
      stroke(project(a, thigh), project(b, calf), 7, navy, 0.65)
      stroke(project(a, calf), project(b, foot, 6), 6, navy, 0.68)
      project(a, foot, 6)
      project(b, foot, -3)
      stroke(a, b, 4.9, ivory, 0.32 * fade(a, b))
      project(a, foot, -3.6, -4)
      project(b, foot, -3.6, 12)
      stroke(a, b, 4.2, ivory, 0.51 * fade(a, b))
    }
    end()
  }
}
