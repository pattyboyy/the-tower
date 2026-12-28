// The three panes spread out from the bay towards the foot of the bed.
// Project every point on the coat along the same rays as the carpet.
export const bayProjection = `
  float bayLight(vec2 site,float age){
    float down=site.y-269.;
    float across=(site.x-392.-.21*down)/(62.+.15*down);
    float edge=abs(across);
    float soft=.029+.00066*max(0.,down);
    float panes=1.-smoothstep(.92-soft,.99+soft,edge);
    float bar=smoothstep(.012,.038+soft,abs(edge-.44));
    float sill=down+across*13.-max(0.,edge-.44)*37.;
    float lengthwise=smoothstep(3.,39.,sill)*(1.-smoothstep(111.,174.,sill));
    float cloud=.77+.18*sin(.57*age+across*2.5)+.13*sin(1.18*age-.038*down+across*4.);
    float wet=sin(24.*across+.044*down+age)*sin(39.*across-.89*age);
    return lengthwise*panes*(.14+.86*bar)*(cloud+.085*wet);
  }
`

export const bayCarpet = `
    vec3 base=paint(q);
    float moon=bayLight(q,time);
    float thread=noiseAt(q*1.7);
    rgb=base*vec3(.93,1.12,1.36)+vec3(.04,.081,.131);
    a=moon*(.51+.12*thread)*fade;
`

export const bayCoat = `
    vec2 site=floorPt+actorWorld.y*vec2(.18,.73);
    float moon=bayLight(site,bayTime);
    vec3 ray=normalize(vec3(-.18,1.,-1.72));
    float bayFacing=smoothstep(-.36,.39,dot(n,ray));
    color*=mix(vec3(1.),vec3(.45,.73,.99),moon);
    color+=moon*vec3(.49,.84,1.)*(5.5*response(n,viewRay,ray,base,finish,rim)+.31*base+2.05*rim*bayFacing*(sqrt(base)+.13));

    // Opposite the blue bay, the pleated shade lights the porter
    // just above the desk and falls away towards his boots.
    vec3 toShade=vec3(649.-floorPt.x,67.-actorWorld.y,(359.-floorPt.y)/.425);
    float range=length(toShade);
    vec3 shadeRay=toShade/max(1.,range);
    float warmth=1.-smoothstep(35.,147.,range);
    float piping=smoothstep(-.33,.44,dot(shadeRay,n))*rim;
    color+=warmth*vec3(1.,.56,.19)*(3.6*response(n,viewRay,shadeRay,base,finish,rim)+1.62*piping*(.1+sqrt(base))+.14*base);
`

// Half planes follow the four asymmetric wings in the painting. Bake the
// unit normals once so each fragment needs only dot products near the hem.
function wingEdges(name, outline) {
  return outline.map(([x, y], i) => {
    const [u, v] = outline[(i + 1) % outline.length]
    const length = Math.hypot(u - x, v - y)
    const nx = (y - v) / length, ny = (u - x) / length
    return `${name}=min(${name},dot(local,vec2(${nx.toFixed(5)},${ny.toFixed(5)})) - ${(nx * x + ny * y).toFixed(4)});`
  }).join('\n')
}

// Metallic thread catches the reading lamp below and the cold light in
// the bay. Work in the plane of the wall, leaving the painted lines visible.
export const mothSilk = `
  vec3 b=paint(q);
  vec2 d=q-vec2(600.75,182.);
  vec2 local=vec2(abs(d.x),d.y);
  float upper=64.,lower=64.;
  if(d.x<0.){
    ${wingEdges('upper', [
      [4, -3.3], [18.5, -5.1], [25.1, -5.3], [28.6, -4.6], [31.2, -3.3],
      [32.3, -1.5], [31.9, 0.7], [27.9, 5.5], [22.9, 9.7], [20, 10.8],
      [17.8, 10.6], [11, 7.7], [4.2, 3.3],
    ])}
    ${wingEdges('lower', [
      [3.1, 2.4], [11, 5.1], [17.8, 11.2], [18.5, 16.3], [16.9, 18.7],
      [13, 20.9], [8.1, 22.2], [4.8, 22], [2.6, 20.5],
    ])}
  }else{
    ${wingEdges('upper', [
      [3.1, 0.2], [12.1, 7.9], [21.3, 16.3], [27.9, 23.1], [31.2, 28.2],
      [31.9, 30.6], [31, 32.1], [28.6, 32.8], [25.1, 32.3], [20.2, 30.8],
      [17.2, 28.6], [12.1, 22.2], [5.9, 12.5], [2.9, 5.5],
    ])}
    ${wingEdges('lower', [
      [2.4, 3.5], [8.4, 10.6], [14.3, 24.4], [16.3, 30.8], [16.3, 33],
      [15, 33.9], [13, 33.4], [5.7, 28.8], [3.3, 26.2], [2.4, 23.1],
    ])}
  }
  d.x-=.032*d.y;
  d.y-=.496*d.x;
  float x=abs(d.x), y=d.y;
  float u=x/32.;
  float across=y-.535*x;
  float silk=max(upper,lower);
  float seam=bell((silk-.7)*1.74);
  float angle=atan(y+1.,max(.01,x-1.6));
  float vein=pow(.5+.5*cos(39.*angle+1.22*u),14.);
  float hem=bell((x-24.7+across*.35)*1.29);
  float spot=length(d-(d.x<0.?vec2(-19.15,7.81):vec2(18.43,8.91)));
  float eye=bell((spot-2.42)*2.02);
  float body=(1.-length(vec2(d.x/2.48,(y-6.69)/16.64)))*2.85;
  float antenna=bell((y+6.1+.064*(x-2.)*(x-2.))*2.28)
    *smoothstep(1.,3.,x)*(1.-smoothstep(10.,11.47,x));
  float stripe=pow(.5+.5*cos(y*2.32+.32*d.x*d.x),4.);
  float thread=.74+.42*softNoise(q*vec2(1.26,2.48));
  float beam=bell((d.x-26.*sin(.61*t+.29*sin(.91*t))+y*.45)*.185);
  // The narrow foiled rim returns more light than the silk backing.
  float gilt=(seam*.67+.66*eye+.36*vein+.34*hem)*smoothstep(-.2,.5,silk);
  gilt+=smoothstep(-.44,.35,body)*(.21+.75*stripe)+antenna*.79;
  float coverage=max(sqrt(antenna),smoothstep(-.2,.46,max(silk,body)));
  float wing=smoothstep(-.3,.32,upper);
  float tinting=smoothstep(-.2,.54,silk)*(.32+.32*wing)*smoothstep(1.78,2.28,spot);
  vec3 dye=mix(vec3(.19,1.28,1.49),vec3(1.,.44,.11),wing);
  vec3 lit=expose(b,dye,tinting*thread*(1.04+.4*beam),.17);
  rgb=expose(lit,tint,gilt*thread*(1.06+.94*beam),.21);
  a=coverage;
`
