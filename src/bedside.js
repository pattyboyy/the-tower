const x = 668.3,
  y = 254,
  strength = 0.56

// The painted chimney, its reflection and the nearby figures share one
// lamp. The room clock holds both its light and its flame in reduced motion.
export function bedsideLamp(lamp) {
  lamp(x, y, 136, 0xffb45c, strength, wick, 'wickGlass')
}

function wick(t) {
  const draft = Math.sin(2.76 * t + 0.52 * Math.sin(1.37 * t))
  return 0.94 + 0.18 * draft + 0.09 * Math.sin(7.1 * t + draft) + 0.045 * Math.sin(12.3 * t)
}

export const wickGlass = `
  vec2 d=q-vec2(${x},${y.toFixed(1)});
  float pixel=clamp(length(dFdx(q)),.12,1.25);
  float power=amount/${strength};
  float turn=sin(time*3.67+.61*sin(time*5.71))+.33*sin(time*9.43);
  float r=length(d);
  vec3 base=paint(q);
  if(d.x < -37. || d.x > 41. || d.y > 37.) discard;
  // Crooked fan of light on the wallpaper. The far edge follows the
  // corner of the room. Keep all the printed writing in the light.
  float wall=smoothstep(-1.,1.,d.x+34.)*(1.-smoothstep(33.,40.,d.x));
  float seam=d.x<0.?4.-.59*d.x:5.+.58*d.x;
  wall*=1.-smoothstep(seam-2.,seam+2.,d.y);
  float drift=turn*(.42-.054*d.y);
  float canopy=bell((d.x-6.-drift)/25.)*bell((d.y+13.)/29.);
  float pool=wall*canopy;
  float halo=bell(r/13.);
  float arc=d.y+6.7-.15*d.x+.016*d.x*d.x+1.9*turn;
  float rays=.27*bell(arc*.19)+.19*bell((arc+11.)*.28);
  // A slight break in the fan where the neck catches the light.
  float neck=bell((d.x+drift*1.32+1.7)/4.1)*smoothstep(8.,28.,-d.y);
  float bounce=power*(pool*(.54+rays)+.71*halo);
  vec3 honey=vec3(1.,.51,.16);
  vec3 lit=expose(base,honey,bounce,.14);
  // Gentle contrast outside the pool, without lifting black paint.
  lit*=1.-wall*(.22*bell(r/45.)*(1.-canopy)+.12*neck);
  // Reflected light runs along the grain beside the lamp foot. The
  // original slice and its replacement are outside this narrow strip.
  vec2 wood=d-vec2(.4,22.);
  float grain=wood.y-.56*wood.x;
  float trail=bell((wood.x+2.)/9.)*bell((wood.y-2.)/6.);
  float glimmer=.25+.21*bell((grain-3.+.5*turn)*1.7)+.12*bell((grain-6.)*2.5);
  lit=expose(lit,vec3(1.,.69,.28),power*trail*glimmer,.34);
  // Scuffed brass pedestal, shade collar and a line of gold on the mug.
  float foot=length((d-vec2(-.43,18.04))*vec2(1.,1.77));
  float footLight=bell((foot-6.58)/(.42+pixel))*(.21+.79*bell((d.x+3.)/3.3));
  float collar=bell((d.y-6.9-.09*d.x)/(.32+pixel))*bell(d.x/3.);
  float stem=bell((d.x+2.54)/(.29+pixel))*bell((d.y-10.66)/3.3);
  float cup=length((d-vec2(14.72,24.7))*vec2(1.,1.9));
  float enamel=bell((cup-4.22)/(.3+pixel))*bell((d.x-12.)/2.4);
  lit+=vec3(1.,.63,.27)*power*(.34*footLight+.67*collar+.37*stem+.36*enamel);

  float coverage=max(wall,1.-smoothstep(25.,35.,r));
  // The hourglass neck flares out to a round bowl. Preserve a thin
  // strip of the painted outline at either edge.
  if(abs(d.x)<7. && abs(d.y)<10.){
    float h=d.y;
    float w=mix(2.24,5.28,smoothstep(-6.5,.94,h));
    w*=sqrt(max(.001,1.-pow(max(0.,(h-1.)/5.23),2.)));
    float edge=w-abs(d.x);
    float surface=smoothstep(-pixel,pixel,edge)*smoothstep(-8.7,-7.4,h)*(1.-smoothstep(5.55,6.22,h));
    float hot=bell((h-1.)/5.7);
    vec3 glass=mix(vec3(.38,.156,.066),vec3(.98,.53,.147),hot);
    glass*=.69+.24*power;
    glass+=.10*base;
    // A carbon wick stays fixed while only the flame tip leans.
    float height=6.73+2.36*(power-.95);
    float v=clamp((3.47-h)/height,0.,1.);
    float flameX=d.x+.13-turn*v*v*1.41-.18*sin(7.*v+time*4.)*v;
    float width=.17+1.34*pow(max(0.,sin(3.141593*pow(v,.61))),.7);
    float mask=smoothstep(-pixel,pixel,width-abs(flameX))
      *smoothstep(-pixel,pixel,h-3.47+height)*(1.-smoothstep(3.27,3.6+pixel,h));
    float core=bell(flameX/1.97)*bell((h-.5)/4.9);
    glass+=vec3(.48,.39,.125)*power*core;
    glass=mix(glass,vec3(.21,.088,.035),bell((d.x+.13)/.47)*smoothstep(2.92,3.54,h));
    glass=mix(glass,mix(vec3(1.,.77,.33),vec3(1.,1.,.91),smoothstep(.09,.54,core)),mask);
    // The two rims of the chimney pick up different light sources.
    float lip=length((d-vec2(0.,-7.96))*vec2(1.,2.35));
    glass*=1.-.49*bell(lip/1.56);
    glass+=vec3(.93,.68,.39)*.54*bell((lip-2.04)/(.19+pixel));
    glass*=1.-.28*bell((h+5.94)*2.55);
    float glint=bell((edge-.67)/(.22+pixel))*(.41+.57*bell((h+1.4-.61*turn)*.52));
    glass+=mix(vec3(.49,.75,1.),vec3(1.,.78,.29),step(0.,d.x))*glint;
    glass+=vec3(.92,.87,.66)*bell((d.x+2.97-.14*turn)/(.28+pixel))*bell((h+.38)/1.76);
    lit=mix(lit,glass,surface);
  }
  rgb=lit;
  // The shared lamp compositor multiplies alpha by amount. The full
  // exposure is already in the pigment above.
  a=fade*coverage/max(.01,amount);
`
