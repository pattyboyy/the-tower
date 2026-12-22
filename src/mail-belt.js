export const beltCorners = [275, 345, 348, 306, 359, 312, 284, 352]

// The averaged edges of the painted track are (74, -39.5) and (10, 6.5).
// Invert that basis about the centre of the four corners for rigid motion.
// Keep the guards in the original UVs, fitted to the tapered ends.
export const conveyor = `
    vec2 at=q-vec2(316.5,328.75);
    vec2 belt=vec2(dot(at,vec2(6.5,-10.)),dot(at,vec2(39.5,74.)))/876.;
    // t counts roller pulses. One letter arrives per pulse.
    float cell=(belt.x+.5)*3.25+t;
    float id=floor(cell);
    float pick=hash(id+5.);
    float sway=hash(id+41.)-.5;
    float lift=sin(39.*time+id*3.);
    vec2 z=vec2((fract(cell)-.5)*3.36,2.02*belt.y+.31*sway+.012*lift);
    z+=vec2(z.y,-z.x)*(.19*sway);
    z*=vec2(.92+.21*pick,1.+.12*sin(id*3.7));
    float px=clamp(.62*max(fwidth(belt.x)*10.92,fwidth(belt.y)*2.02),.007,.16);
    float detail=1.-smoothstep(.028,.124,px);
    vec2 size=vec2(1.,.59);
    vec2 d=abs(z)-size;
    float edgeDist=max(d.x,d.y);
    vec2 shadow=abs(z-vec2(-.032,.081+.012*lift))-size;
    float shade=1.-smoothstep(-.046,.09,max(shadow.x,shadow.y));
    vec3 plateRGB=paint(q);
    float rollers=.12*sin(2.8*q.x+q.y*3.4+17.*time);
    rgb=mix(plateRGB*(1.+rollers),vec3(.053,.04,.027),shade*.88);

    // Rag paper, blue stationery, buff packets and the striped airmail stock.
    float kind=mod(id,5.);
    vec3 stock=kind==0. ? vec3(.76,.48,.24) : kind==2. ? vec3(.715,.774,.738) : tint;
    float tooth=noiseAt(z*vec2(48.,74.)+id);
    float age=softNoise(z*vec2(4.,6.)+id);
    float fold=z.x+z.y*.09+.22-.43*pick;
    stock*=.817+.121*tooth+.135*age+.067*bell(21.*fold)-.104*bell(13.*(fold-.056));
    vec3 red=vec3(.67,.134,.071), blue=vec3(.075,.275,.345);
    if(kind==1. || kind==4.){
      float band=1.-smoothstep(.043,.087,abs(edgeDist+.057));
      float slash=(z.x+.58*z.y)*4.36;
      vec3 dye=mix(red,blue,step(.5,fract(.5*slash)));
      stock=mix(stock,dye,band*(1.-smoothstep(.21,.37,abs(fract(slash)-.5)))*.86);
    }

    if(kind==3.){
      // The folded back, closed in oxblood wax.
      float flap=z.y-.17+.81*abs(z.x);
      float seam=abs(z.y-.59+.77*(1.-abs(z.x)));
      stock*=1.-.21*bell(28.*seam)*step(0.,flap)-.35*bell(26.*(flap-.016))+.139*bell(21.*(flap+.04))-.072*smoothstep(.04,.21,flap);
      vec2 v=z-vec2(.02,.135);
      float wax=length(v)+.012*sin(32.*v.x+13.*v.y)+.009*cos(44.*v.y);
      stock*=1.-.64*bell(length(v-vec2(.008,.05))*5.7);
      vec3 seal=red*(.69+.33*bell((wax-.112)*43.)-.28*bell((wax-.078)*52.)+.52*bell(length(v+vec2(.052,.069))*22.));
      stock=mix(stock,seal,1.-smoothstep(.144-px,.144+px,wax));
    }else{
      // A toothed stamp, pale silhouette and circular cancellation.
      vec2 v=z-vec2(.686,-.272);
      float perforation=.012*detail*cos(119.*v.x)*cos(98.*v.y);
      float frame=max(abs(v.x)-.152,abs(v.y)-.186)+perforation;
      vec3 dye=kind==0.||kind==4. ? blue : red;
      float head=length((v+vec2(0.,.018))*vec2(1.26,1.));
      float bust=min(head,length((v-vec2(.019,.107))*vec2(.72,1.22)));
      dye+=vec3(.47,.4,.26)*(1.-smoothstep(.05-px,.073+px,bust));
      dye=mix(dye,tint,smoothstep(-.042-px,-.032+px,frame));
      stock=mix(stock,dye,1.-smoothstep(-px,px,frame));
      vec2 mark=v+vec2(.219,-.101*sway);
      float radius=length(mark);
      float ring=bell((radius-.169)*49.)+.53*bell((radius-.113)*55.);
      float bars=bell((abs(v.y+.02*sin(23.*v.x))-.047)*51.)*step(0.,mark.x)*step(mark.x,.376);
      stock*=1.-(.31+.34*detail)*min(1.,ring+bars);

      // Different margins, line lengths and pen pressure for every hand.
      float line=(z.y+(.065*sway-.031)*z.x+.12)*6.14;
      float row=floor(line);
      float hand=hash(id*11.+row);
      float u=z.x+.62-.14*row-.076*hand;
      float pen=u*(77.+hand*38.)+hand*21.+1.04*sin(33.*u);
      float nib=.174*sin(pen)+.077*cos(pen*2.4);
      float script=fract(line)-.57-detail*nib-.083*sin(23.*u+hand*21.);
      float lengthInk=.89+.29*hand-.22*row;
      float baseline=bell(script*(4.75+hand))*smoothstep(0.,.037,u)*
        (1.-smoothstep(lengthInk-.04,lengthInk,u))*step(0.,row)*step(row,2.);
      float gap=abs(sin(u*(10.+hand*4.)+8.*hand));
      float stroke=.68+.23*detail*sin(pen)+.19*tooth;
      float ink=baseline*stroke*smoothstep(.11,.42,gap);
      stock=mix(stock,vec3(.085,.065,.047),ink);
      if(kind==0. || kind==2.){
        // A numbered registration label on the left.
        vec2 label=z-vec2(-.682,-.355);
        float sticker=max(abs(label.x)-.217,abs(label.y)-.099);
        float rule=step(label.x,-.078)+.72*bell(96.*(sticker+.023));
        float code=step(-.06,label.x)*step(abs(label.y),.037)*smoothstep(-.1,.42,sin(129.*label.x+hand));
        vec3 stockLabel=mix(tint,red,min(1.,rule))*(1.-.71*code);
        stock=mix(stock,stockLabel,1.-smoothstep(-px,px,sticker));
      }
    }

    // The edge of the stock catches the light above the roller shadow.
    stock*=.60+.61*blurPaint(q,4.);
    stock*=1.+.14*bell(22.*(edgeDist+.03))-.24*smoothstep(-.053,.02,z.y-size.y);
    rgb=mix(rgb,stock,1.-smoothstep(-px,px,edgeDist));

    // Both ends run under a worn enamel guard with a brass screw at each foot.
    float g=min(p.x,1.-p.x)*23.;
    rgb*=.34+.66*smoothstep(.71,1.48,g);
    float wear=noiseAt(q*4.);
    vec3 cover=vec3(.19,.268,.257)*(.57+.49*wear+.23*cos(6.*g));
    cover+=vec3(.57,.532,.416)*(.54*bell((g-.19)*16.)+.29*bell((g-.69)*22.));
    cover*=1.-.68*smoothstep(.69,.83,g);
    float rivet=length(vec2(g-.412,abs(c.y)*1.4-1.053));
    cover=mix(cover,vec3(.71,.516,.278)*(.71+.64*bell(22.*(g-.365))-.55*bell((g-.421)*53.)),1.-smoothstep(.091,.153,rivet));
    rgb=mix(rgb,cover,1.-smoothstep(.81,.87,g));
    a=smoothstep(0.,.08,edge(p.y))*smoothstep(0.,.065,g);
`
