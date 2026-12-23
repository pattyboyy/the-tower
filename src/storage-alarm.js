// Read the actual lamp intensity, including its phase and the held clock.
// The storage beacon runs from .19 to 1.33 times its nominal power.
export const alarmUniforms = `
  uniform float alarmPower;
  float alarmPulse(){
    return clamp((alarmPower/.39-.19)/1.14,0.,1.);
  }
`

export const alarmGlass = `
  vec3 base=paint(q);
  float level=alarmPulse();
  float grain=clamp(3.4*(lum(base)-lum(blurPaint(q,3.1))),-.36,.6);
  vec3 amber=vec3(1.,.26,.073);

  // The centre of the lens follows the perspective of the fuse box.
  vec2 d=q-vec2(510.91,161.49);
  float across=d.y-.49*d.x;
  float glass=(1.-smoothstep(2.18,3.05,abs(d.x)))*(1.-smoothstep(1.27,2.22,abs(across)));
  float ridges=1.-smoothstep(.24,.56,fwidth(q.x));
  float ribs=.5+.5*ridges*cos(6.1*d.x+.22*across);
  float rim=bell((abs(across)-1.86)*5.1)*bell(d.x*.29);
  float flange=bell((across+2.19)*3.4)*bell(d.x*.29);
  float box=bell(d.x*.108)*bell(across*.143);
  float wall=bell(d.x*.055)*bell(d.y*.037)*(1.-smoothstep(519.,525.,q.x));
  float lead=bell((q.x-518.1)*1.91)*bell((q.y-174.)*.045);
  float glow=bell(length(d)*.186);

  // The red light in the opposite bay is interrupted by two black pipes.
  // Only the thin rim and metal collars pick up a reflection there.
  float pipe=q.y-143.1+.556*(q.x-456.45);
  float steel=smoothstep(-.45,.35,pipe)*(1.-smoothstep(20.2,21.1,pipe))
              *(1.-smoothstep(498.,505.,q.x));
  float corner=bell((q.x-457.)*.067)*bell((q.y-150.)*.034);
  float ceiling=smoothstep(124.,129.,q.y+.56*(q.x-456.));
  float steelEdge=bell((pipe-.74)*2.6)+.57*bell((pipe-20.29)*2.5);
  float collar=steel*max(0.,grain)*bell((q.x-478.)*.042);
  float plaster=ceiling*(1.-steel)*(.82*corner+wall+.52*box);
  float red=clamp((base.r-max(base.g,base.b))*2.75,0.,1.);
  float bounce=plaster*(.14+.86*red);
  float bulb=bell((q.x-457.5)*.19)*bell((q.y-141.)*.15)*(1.-steel);

  // Thin hot threads on the mesh, with broken returns on the damp boards.
  float rail=q.y-171.88-.511*(q.x-443.55);
  float fence=bell((q.x-467.)*.037)*bell((rail-9.)*.066)*(1.-smoothstep(494.,495.,q.x));
  float wire=fence*(.8*bell(rail*2.1)+smoothstep(.09,.57,grain));
  float floorY=q.y-180.6-.59*(q.x-493.);
  float boards=bell((q.x-503.)*.039)*bell((floorY-12.)*.062)*smoothstep(-1.,2.,floorY);
  float stripe=bell((d.x+.73*d.y-26.)*.132);
  float scuff=softNoise(vec2(q.x*.41,floorY*1.86));
  float plank=boards*(.23+stripe)*max(.09,.18+.76*scuff+1.16*grain);
  float sill=bell((floorY-11.4)*1.8)*bell((q.x-511.)*.066);
  float dim=clamp(.69*bounce+.65*bulb+.53*glow,0.,.82);
  rgb=base*(1.-(1.-level)*dim*vec3(.88,.74,.62));
  rgb=expose(rgb,tint,level*(plaster*(.59+grain)+.96*plank+.65*wire),.12);
  rgb+=level*amber*(.43*glow+.35*bulb+.43*flange+.19*lead+.24*wire+.18*plank+.22*sill);
  rgb+=level*vec3(1.,.33,.14)*(.26*corner*steelEdge+.36*collar);
  vec3 dormant=base*vec3(.34,.094,.076)*(.72+.28*ribs)+vec3(.18,.055,.04)*rim;
  vec3 lens=mix(dormant,vec3(1.,.71,.49)+.19*base+vec3(.19,.14,.09)*ribs,level);
  rgb=mix(rgb,lens,glass);
  a=fade*clamp(3.*(plaster+box+glow+bulb+collar+wire+plank)+lead+sill+steelEdge*corner*3.,0.,1.);
`

export const alarmReflection = `
  // Two red streaks already in the print. Use the refracted colour and
  // existing wave slopes to split them up without moving the waterline.
  if(q.x>433. && q.x<487. && q.y>498. && q.y<626.){
    float level=alarmPulse();
    vec2 deep=q-vec2(457.2,585.5);
    vec2 farArc=q-vec2(462.,524.);
    float ribbon=bell((deep.x-4.3*n.x-.14*deep.y)*.151)*bell(deep.y*.052)
                +.69*bell((farArc.x-3.6*n.x-.11*farArc.y)*.156)*bell(farArc.y*.061);
    float ember=smoothstep(.021,.29,surface.r-max(surface.g,surface.b));
    float region=bell(deep.x*.064)*bell(deep.y*.041)+bell(farArc.x*.067)*bell(farArc.y*.048);
    float sparks=bell((n.y-.13)*6.8)*(.54+.67*grainWave);
    rgb*=1.-.78*(1.-level)*ember*region;
    float streak=ribbon*(.06+.56*sparks)+.47*ember*region;
    rgb+=vec3(1.,.27,.105)*level*streak*(1.-.72*surface);
    rgb+=vec3(.24,.27,.14)*level*ember*sparks;
  }
`
