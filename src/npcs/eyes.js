import { Color, Float32BufferAttribute, Vector2 } from 'three'

// The pupil lives on the cornea, independent of the aperture formed by
// the eyelids. Use local units so it stays round during a blink or wink.
export function cornea(eyes) {
  const { patches, iris, center, radius } = eyes.userData
  const gaze = new Vector2()
  eyes.userData.gaze = gaze
  const mask = new Float32Array(eyes.geometry.attributes.position.count)
  for (const [start, end] of patches) mask.fill(1, start, end)
  eyes.geometry.setAttribute('cornea', new Float32BufferAttribute(mask, 1))
  const original = eyes.material
  const mat = (eyes.material = original.clone())
  const costumeShader = original.onBeforeCompile
  mat.onBeforeCompile = (shader) => {
    costumeShader(shader)
    shader.uniforms.irisColor = { value: new Color(iris) }
    shader.uniforms.pupilCenter = { value: gaze }
    shader.uniforms.eyeSize = { value: new Vector2(center - 0.058, radius) }
    shader.vertexShader =
      'attribute float cornea; varying vec3 eyePoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\neyePoint=vec3(position.xy,cornea);',
      )
    shader.fragmentShader =
      `
      varying vec3 eyePoint;
      uniform vec3 irisColor;
      uniform vec2 pupilCenter, eyeSize;
    ` +
      shader.fragmentShader
        .replace(
          '#include <normal_fragment_begin>',
          `
      vec2 ray=(eyePoint.xy-vec2(sign(eyePoint.x)*eyeSize.x,.047)-pupilCenter)/eyeSize.y;
      float r=length(ray);
      float aa=clamp(fwidth(r)*.54,.018,.6);
      float angle=atan(ray.y,ray.x+.00001);
      float irisFiber=(.68*sin(31.*angle+2.*r)+.32*sin(57.*angle-4.*r))*(1.-smoothstep(.03,.15,aa));
      vec3 tint=irisColor*(.96+.24*irisFiber-.46*ray.y);
      tint+=vec3(.094,.048,.014)*(1.-smoothstep(.51,.78,r));
      tint=mix(tint,irisColor*.21,smoothstep(.75,.96,r));
      tint=mix(vec3(.008,.004,.008),tint,smoothstep(.48-aa,.48+aa,r));
      float cover=eyePoint.z*(1.-smoothstep(1.-aa,1.+aa,r));
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,cover);
      float glint=1.-smoothstep(.065,.205+aa,length(ray-vec2(-.27,.33)));
      glint+=.45*(1.-smoothstep(.02,.13+aa,length(ray-vec2(.37,-.24))));
      #include <normal_fragment_begin>
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      outgoingLight+=vec3(.94,.91,.84)*cover*glint;
      #include <opaque_fragment>
    `,
        )
  }
  return gaze
}
