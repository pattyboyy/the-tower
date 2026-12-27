// Map the lit stones to the same coordinates as the back of the clock.
// The painted spokes pin the origin and the two projected axes.
export const dialFloor = `
    vec2 screen=vec2(.61*stone.x+1.53*stone.y,.465*stone.x-1.24*stone.y);
`

// The noise texture and clock are shared by the opal panes, the gallery
// and the visitor. The clouds drift independently of the escapement.
export const dialCloud = `
    vec2 dialSky=vec2(aperture.x-cloudTime*7.,aperture.y+.095*aperture.x);
    float billow=softNoise(dialSky*vec2(.023,.051))+.28*softNoise(dialSky*vec2(.071,.12));
    float front=.5+.5*sin(.027*dialSky.x+.055*dialSky.y+2.4*billow);
    float haze=smoothstep(.37,.88,.65*front+.35*billow);
`
