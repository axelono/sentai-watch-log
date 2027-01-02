// The prism's field tests and final projection share the brass optical bench.
export const observatory = `
uniform float reel;
uniform float reelTime;
uniform float reelPhase;

// Diffracted light separates at the edge of a hexagonal wavefront.
vec3 diffraction(vec2 offset,float phase,float scale){
  if(phase<=0. || phase>=1.)return vec3(0.);
  float u=phase;
  vec2 q=offset/scale;
  float envelope=smoothstep(0.,.14,u)*(1.-smoothstep(.45,1.,u));
  float angle=atan(q.y,q.x+.00001);
  float r=length(q);
  vec3 light=vec3(0.);
  for(int i=0;i<3;i++){
    float j=float(i);
    float front=.13+u*(.85+.13*j);
    vec2 turned=rot(j*.05+u*.13)*q;
    float ring=exp(-62.*abs(hex(turned)-front));
    float ray=pow(max(0.,cos(6.*angle+.15*j)),20.);
    float span=smoothstep(.14,.28,r)*(1.-smoothstep(front,front+.38,r));
    light+=enamel(j)*envelope*(ring*.72+ray*span*.72);
  }
  return light;
}
vec2 optic(vec3 p,int i){
  float j=float(i);
  vec3 q=p-vec3((j-1.)*1.03,0.,0.);
  float focus=reel<2.5?1.-step(.5,abs(j-reel)):1.;
  float lean=.25*sin(reelTime*.85+j*2.)*focus;
  q.xz=rot(.4+lean)*q.xz;
  q.xy=rot(.12*sin(reelTime*.64+j))*q.xy;
  float r=length(q.xy);
  float outer=length(vec2(r-.49,q.z))-.035;
  vec3 g=q;
  g.yz=rot(.52+.48*sin(reelTime*.64+j))*g.yz;
  float gimbal=length(vec2(length(g.xy)-.422,g.z))-.022;
  float base=box(p-vec3((j-1.)*1.03,-.65,0.),vec3(.18,.05,.19))-.025;
  float stem=box(p-vec3((j-1.)*1.03,-.55,0.),vec3(.035,.11,.045))-.014;
  float metal=min(min(outer,gimbal),min(base,stem));
  vec3 gem=q;
  gem.xy=rot(reelTime*.5+j)*gem.xy;
  float facets=max(hex(gem.xy)-.23,abs(gem.z)*1.3+.8*hex(gem.xy)-.23);
  return facets<metal?vec2(facets,j+2.):vec2(metal,1.);
}
vec2 bench(vec3 p){
  vec2 best=optic(p,0);
  for(int i=1;i<3;i++){vec2 m=optic(p,i);if(m.x<best.x)best=m;}
  return best;
}
vec3 exposePlate(vec2 uv){
  bool group=reel>2.5;
  float broad=group?smoothstep(.04,.40,reelPhase):1.-sin(3.14159*reelPhase)*.42;
  float view=group?mix(1.55,2.8,broad):1.87*broad;
  vec2 aim=vec2(group?mix(1.03,0.,broad):reel-1.,-.03);
  vec2 wp=uv*view+aim;
  vec3 ro=vec3(wp,2.7), rd=vec3(0.,0.,-1.);
  float dist=0.;vec2 hit=vec2(2.,0.);
  for(int i=0;i<56;i++){
    hit=bench(ro+dist*rd);if(hit.x<.002 || dist>3.6)break;
    dist+=max(.002,hit.x*.85);
  }
  vec3 col=mix(vec3(.024,.057,.10),vec3(.08,.17,.22),clamp(1.-length(uv),0.,1.));
  vec2 grid=abs(fract(wp*vec2(5.,7.))-.5);
  col+=vec3(.045,.085,.09)*smoothstep(.47,.497,max(grid.x,grid.y));
  if(hit.x<.003 && dist<3.6){
    vec3 p=ro+rd*dist;vec2 e=vec2(.002,0.);
    vec3 n=normalize(vec3(bench(p+e.xyy).x-bench(p-e.xyy).x,bench(p+e.yxy).x-bench(p-e.yxy).x,bench(p+e.yyx).x-bench(p-e.yyx).x));
    vec3 l=normalize(vec3(-.52,.71,.68));
    vec3 base=hit.y<1.5?vec3(.70,.53,.30):enamel(hit.y-2.);
    col=base*(.25+.74*max(0.,dot(n,l)))+.8*pow(max(0.,dot(n,normalize(l-rd))),22.);
  }
  for(int i=0;i<3;i++){
    float j=float(i), active=group?smoothstep(j*.13,j*.13+.16,reelPhase):1.-step(.5,abs(reel-j));
    vec2 origin=vec2((j-1.)*1.03,0.);
    vec2 dest=group?vec2(.08*sin(reelTime*.51)*(1.-reelPhase),.77):origin+vec2(.46*cos(reelTime),.66);
    vec2 axis=dest-origin;float k=clamp(dot(wp-origin,axis)/dot(axis,axis),0.,1.);
    float ray=length(wp-origin-axis*k);
    col+=enamel(j)*active*smoothstep(.06,.31,reelPhase)*(.2*exp(-28.*ray)+.61*exp(-186.*ray));
    vec2 sigil=origin+vec2(.11*cos(reelTime+j),.06*sin(reelTime*1.6+j));
    vec4 mark=seal(wp,sigil,vec2(.50,.415),j,mod(floor(reelTime*6.),4.));
    float backing=1.-smoothstep(.156,.21,length((wp-sigil)*vec2(.86,1.)));
    col=mix(col,vec3(.065,.088,.12),active*backing*.86);
    col=mix(col,mark.rgb,active*mark.a);
    // Engraved dial catches each focus setting in sequence.
    float angle=atan(wp.y-origin.y,wp.x-origin.x+.00001);
    float radius=length(wp-origin);
    float scaleTicks=pow(max(0.,cos(angle*56.)),12.)*exp(-93.*abs(radius-.544));
    col+=enamel(j)*scaleTicks*(.24+.55*active);

  }
  if(group){
    float resolve=smoothstep(.43,.78,reelPhase);
    col+=diffraction(wp-vec2(0.,.83),(reelPhase-.66)/.34,1.45);
    vec4 crest=seal(wp,vec2(0.,.83),vec2(.88,.733)*max(.02,resolve),3.,3.);
    col=mix(col,crest.rgb,crest.a*resolve);
    float echo=fract(reelTime*.46);
    col+=vec3(.19,.21,.15)*(1.-echo)*resolve*exp(-60.*abs(length(wp-vec2(0.,.8))-.12-echo*.8));
  }
  if(!group)col+=diffraction(wp-aim,(reelPhase-.58)/.42,.85);
  return col;
}`;
