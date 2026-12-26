// The painter foreshortened the two ends slightly differently. Work in
// the weave coordinates of the four corners, including the sunlit patch.
export const galleryRunner = `
    vec2 loom=p*vec2(594.,66.);
    vec2 margin=min(loom,vec2(594.,66.)-loom);
    float edgeDist=min(margin.x,margin.y);
    vec3 wool=paint(q);
    float wear=softNoise(loom*vec2(.036,.091));
    float fibre=softNoise(loom*vec2(.67,1.3));
    float aa=clamp(.38*length(fwidth(loom)),.32,2.7);
    float d=edgeDist+.32*(fibre-.5);
    // Two lengths of cord flank a chain of paired palm leaves.
    // Meet at the same small button in each mitred corner.
    float along=max(margin.x,margin.y)-6.6;
    const float period=13.2;
    float repeatX=abs(mod(along+.5*period,period)-.5*period);
    float row=d-6.6;
    float guards=abs(abs(row)-4.22);
    float cord=1.-smoothstep(.35-aa,.58+aa,guards);
    float stripe=1.-smoothstep(3.68-aa,4.15+aa,abs(row));
    vec2 sprig=vec2(repeatX,row);
    vec2 leaf=vec2(dot(sprig,vec2(.83,.56)),dot(sprig,vec2(-.56,.83)));
    float petals=length((leaf-vec2(3.41,-1.25))*vec2(.35,.94));
    float palm=1.-smoothstep(.84-.51*aa,1.03+.51*aa,petals);
    float bud=1.-smoothstep(.91-aa,1.2+aa,length(sprig-vec2(0.,.69)));
    float stem=1.-smoothstep(.19-aa,.39+aa,abs(row+2.1));
    float braid=max(cord,stripe*max(max(bud,palm),.59*stem));

    // Scattered octagonal bosses with a four-petal centre, worn down
    // along the line of travel. Leave the original scratches showing.
    vec2 flower=abs(vec2(mod(loom.x,54.)-27.,loom.y-33.));
    float cut=max(max(flower.x,flower.y),dot(flower,vec2(.7071)));
    float ring=abs(cut-11.6);
    float inner=length(vec2(max(flower.x,flower.y)-5.6,min(flower.x,flower.y))*vec2(.53,1.));
    float knot=1.-smoothstep(.49-aa,.84+aa,min(ring,abs(inner-1.64)));
    knot=max(knot,1.-smoothstep(1.43-aa,1.99+aa,cut));
    float stitch=clamp(braid+.52*knot,0.,1.);
    float light=smoothstep(.34,.93,lum(wool));
    float gold=(.27+.77*wear)*(.76+.48*fibre);
    // Amber thread bleaches in the light, with dark silk underneath.
    vec3 thread=mix(tint*(.38+.79*lum(wool)),vec3(1.,.87,.51),light);
    vec3 ground=wool*mix(vec3(1.),vec3(.57,.48,.42),stripe*(.81-.38*light));
    rgb=mix(ground,thread,min(1.,stitch*gold));
    a=smoothstep(.69,2.44,d)*(.48+.48*smoothstep(.16,.7,wear));
`

// Backlit fibres in the strip of air between the tall window and the
// carpet. Slower than the near particles that follow the porter's wake.
export const galleryDust = `
    float beam=q.x-477.+.63*(q.y-241.);
    float cone=1.-smoothstep(7.,46.,abs(beam));
    float wind=sin(.47*t+.039*q.y);
    vec2 cell=(q+vec2(4.3*t+2.63*wind,-2.61*t))/vec2(10.6,13.2);
    vec2 tile=floor(cell);
    float seed=noiseAt(tile);
    vec2 speck=fract(cell)-.5-.31*sin(tile*2.4+seed*34.+vec2(t*.51,t*.23));
    float twist=.5+.5*sin(seed*67.+t*2.3);
    float range=length(speck*vec2(10.6,13.2));
    float width=.23+.39*seed;
    float size=max(width,.45*fwidth(q.x));
    float glint=bell(range/size)*width/size+.15*bell(range*.82);
    float motes=glint*smoothstep(.24,.92,seed)*(.21+.68*twist);
    float veil=softNoise(vec2(.092*beam+.11*wind,.009*q.y-.23*t));
    float rib=bell((beam+4.)*.32)+.57*bell((beam-16.)*.68);
    a=cone*fade*(.016+(.048+.048*rib)*veil+motes);
`


// Lay the ironwork down the ray from the threshold. Across the sill,
// a unit right travels .355 down. A unit into the room travels .54 down.
export const galleryIron = `
  float windowShade(vec2 site,float seconds){
    vec2 d=site-vec2(521.,269.);
    float across=(d.y+.54*d.x)/.895;
    float along=across-d.x;
    // The cast of the two stiles converges slightly across the painted tiles.
    float halfPane=abs(across-3.+.026*along);
    float gate=(1.-smoothstep(12.6,14.6,halfPane))*smoothstep(.6,6.,along)*(1.-smoothstep(89.,98.,along));
    if(gate<=0.)return 0.;
    // The uprights meet paired scrolls immediately below the transom.
    float feather=.39+.006*along;
    float rail=min(abs(halfPane-9.48)-.46,abs(along-74.5)-.91);
    float mullion=abs(halfPane-4.68)-.37;
    rail=min(rail,max(mullion,along-61.));
    vec2 loop=vec2(halfPane-4.68,(along-66.)*.63);
    float scroll=abs(length(loop)-4.65)-.58;
    float finial=abs(halfPane)+abs(along-65.)*.78-2.22;
    float band=abs(along-77.4)-.31;
    float iron=min(min(rail,scroll),min(finial,band));
    float shadow=1.-smoothstep(-feather,feather,iron);
    float cloud=.5+.5*sin(.87*seconds-.034*along+.023*across+.23*sin(.86*seconds));
    return gate*(.025+.29*cloud*cloud+(.54-.18*cloud)*shadow);
  }
`

export const galleryShade = `
    float veil=windowShade(q,time);
    rgb=vec3(.22,.118,.064);
    a=veil*.86;
`
