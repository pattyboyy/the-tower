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
