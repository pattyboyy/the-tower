// High clouds cross the two panes at the same time. Use the room clock,
// independent of the random offsets in each layer of rain.
export const stairWeather = `
float stairSky(float seconds) {
  return .78+.16*sin(.84*seconds+.49*sin(1.07*seconds))+.06*sin(2.17*seconds);
}
`

export const stairGlass = `
    vec3 base=paint(q);
    // Read the same showers in silhouette against frost and in silver
    // against the shaded foot of the window.
    float sky=stairSky(time);
    float wet=softNoise(vec2(.14*q.x,.026*q.y-.35*time));
    vec3 glass=base*mix(vec3(.66,.81,.91),vec3(1.),sky*.63+.31*wet);
    // Wired safety glass. Runs of wire recede with the lintel, with
    // each intersection behind the rain on the near face of the glass.
    float paneX=q.x-456.;
    float paneY=q.y-.52*paneX;
    vec2 weave=vec2(paneX*.068+paneY*.044,paneX*.068-paneY*.044);
    vec2 pitch=fwidth(weave);
    vec2 strands=1.-smoothstep(.008-.56*pitch,.008+.56*pitch,abs(fract(weave+.5)-.5));
    float thread=1.-(1.-strands.x)*(1.-strands.y);
    float jamb=smoothstep(419.,423.,q.x);
    float sill=q.y<450.?min(q.y-123.-.56*paneX,343.+1.41*paneX-q.y):min(q.y-520.,582.+1.19*paneX-q.y);
    float mask=jamb*smoothstep(.5,3.,sill);
    float band=paneY-(q.y<450.?198.:545.);
    float y=abs(band);
    float edgeWidth=max(.27,fwidth(band)*.45);
    float x=abs(mod(paneX+6.15,12.3)-6.15);
    float diamond=x+.64*y;
    float lozenge=1.-smoothstep(4.76-edgeWidth,4.76+edgeWidth,diamond);
    float border=abs(y-9.);
    float stripe=1.-smoothstep(.53-edgeWidth,.53+edgeWidth,border);
    // Taper the rails before the stair stringer crosses the lower pane.
    float rail=stripe*(1.-smoothstep(26.,28.,abs(paneX)));
    lozenge*=1.-smoothstep(29.,31.,abs(paneX));
    float etch=.53*rail+.76*lozenge*(.75+.25*smoothstep(1.,2.,diamond));
    vec3 enamel=mix(vec3(.034,.085,.125),vec3(.19,.36,.38),wet);
    glass=mix(glass,glass*.31,mask*thread*.46);
    glass=mix(glass,enamel,mask*etch);
    glass+=mask*lozenge*.13*tint*bell((diamond-2.77)*1.68);
    float gust=.14+.041*sin(.73*time);
    vec2 wind=vec2(q.x+gust*(q.y-305.),q.y);
    vec2 lane=wind/vec2(5.4,65.);
    lane.y-=time*2.51+hash(floor(lane.x))*19.;
    float value=noiseAt(floor(lane));
    vec2 uv=fract(lane)-vec2(.18+.64*value,.5);
    float rain=bell(uv.x*12.)*bell(uv.y*4.7)*smoothstep(.24,.91,value);
    glass+=rain*(tint*.27-.42*base);

    // A bead stalls, gathers, then slips. Keep the centre of the trail
    // fixed in glass space as the head follows the old trickle.
    float id=hash(floor(q.x/8.8)+31.);
    vec2 strip=q/vec2(8.8,47.+49.*id);
    float age=time*(.14+.18*id)+id*23.;
    strip.y-=age-.151*sin(6.283*age);
    float seed=noiseAt(floor(strip));
    float reach=.42+.45*noiseAt(floor(strip)+18.);
    vec2 cell=fract(strip)-vec2(.19+.62*seed,reach);
    cell.x+=.05*sin(q.y*.21+id*23.)+.022*sin(q.y*.68+id);
    float size=.52+.39*id+.34*seed;
    vec2 norm=cell*vec2(8.3,31.)/size;
    float d=length(norm);
    float drop=1.-smoothstep(.61,1.15,d);
    float trail=smoothstep(.0,.09,-cell.y)*(1.-smoothstep(.08,reach,-cell.y));
    float line=norm.x*2.5;
    glass+=trail*(.14+.28*wet)*(.83*bell(line-.89)*tint-bell(line+.47)*base);
    vec3 lens=paint(q+norm*2.3);
    vec3 water=lens*(.39+.28*smoothstep(-.3,.6,norm.y))+.27*tint*smoothstep(.46,.99,d);
    glass=mix(glass,water,drop)+.82*tint*bell(length(norm-vec2(.19,.42))*2.8);
    // Condensation sits still between the larger rivulets.
    vec2 spot=q/vec2(4.1,5.3);
    vec2 speck=vec2(noiseAt(floor(spot)),noiseAt(floor(spot)+9.));
    vec2 r=(fract(spot)-.15-.7*speck)*vec2(9.,10.);
    float strength=smoothstep(.43,.85,speck.y)*(1.-trail);
    rgb=glass+strength*(.49*tint*bell(length(r-vec2(.21,.47))*1.56)-.47*glass*bell(length(r)));
    a=fade*smoothstep(.12,.46,lum(base));
`

export const stairPool = `
    // Align the long edge with the stair stringer. The worn patches of
    // concrete stay put while light from the runs of water travels over them.
    bool high=q.y<600.;
    vec2 local=q-(high?vec2(470.,469.):vec2(481.,704.));
    float across=local.x+.59*local.y;
    float along=local.y-.21*local.x;
    vec3 base=paint(q);
    vec2 brush=vec2(.153*q.x,.69*(q.y+.21*q.x));
    float rough=softNoise(brush);
    float broken=.49*rough+.51*softNoise(.27*brush);
    float lane=across+14.*(broken-.5);
    float pane=bell(lane/26.)+.49*bell((lane+24.)/5.);
    float wet=smoothstep(.36,.81,broken+.49*lum(base));
    float trace=softNoise(vec2(lane*.31,along*.12-.91*time));
    float sheen=pane*bell(along/40.)*(.093+.87*wet)*(.61+.56*trace);
    // The upper and lower flights overlap in projection. Only interrupt
    // the reflection while the walker is close to this floor.
    vec2 delta=q-stairFoot.xy;
    float nearFloor=1.-smoothstep(3.,24.,abs(stairFoot.z-(high?343.:112.)));
    float body=bell((delta.x+.32*delta.y)/12.)*bell((delta.y-9.)/25.);
    float contact=nearFloor*body*smoothstep(-9.,2.,delta.y);
    float light=stairSky(time)*sheen*(high?1.06:.71)*(1.-.91*contact);
    rgb=expose(base,tint,light,.32);
    a=fade*smoothstep(.025,.109,lum(base));
`
