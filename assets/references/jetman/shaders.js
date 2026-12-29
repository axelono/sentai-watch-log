// The sky and the sea share a world-space light direction and a tiled, seeded
// noise field. Inversion is a second water surface, seen from below.
export const common=`
precision highp float;
uniform mat3 camera;
uniform vec3 eye,sun,zenith,horizon,daylight;
uniform vec2 lens;
uniform float time,ceiling,density;
uniform sampler2D grain;
uniform vec3 anchor;
uniform mat3 lightView;
uniform float span;
vec3 toLight(vec3 world) { return ((world-anchor)*lightView)/vec3(span,span,3.*span); }
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
vec3 air(vec3 ray){
 float d=sat(dot(ray,sun));
 return mix(horizon,zenith,pow(sat(abs(ray.y)*1.18),.6))+daylight*(.38*pow(d,6.)+.1*d);
}
float n(vec2 p){return texture(grain,p/256.).r;}
float fb(vec2 p){return .5*n(p)+.28*n(2.15*p)+.15*n(4.3*p)+.07*n(9.4*p);}
`;
export const fullVertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 uv=p;gl_Position=vec4(p*2.-1.,0.,1.);
}`;
export const sky=`#version 300 es
${common}
in vec2 uv;
out vec4 colour;
vec3 sea(vec3 r,vec3 p,bool inverted) {
 vec2 st=p.xz+vec2(time*1.5,time*.8);
 float wheel=0.;
 if(inverted) {
    vec2 delta=p.xz-vec2(0.,13239.);
    float r=length(delta);
    float t=min(194.,time)+4.2*(1.-exp(-max(0.,time-194.)/4.2));
    float a=atan(delta.y,delta.x)-t*.53-.004*r;
    st+=vec2(cos(a),sin(a))*88.*smoothstep(175.,192.,time);
    wheel=pow(.5+.5*cos(a*18.),6.)*smoothstep(187.,200.,time)*(1.-smoothstep(588.,1620.,r));
 }
 float dist=distance(p,eye);
 float near=1.-smoothstep(120.,1600.,dist);
 vec2 a=vec2(st.x*.023+st.y*.009,st.y*.095);
 vec2 b=vec2(st.x*.073,st.y*.18-st.x*.041);
 float h=fb(a+time*.25);
 float chop=mix(h,n(b-time*.34),.28*near);
 float streak=mix(n(st*.006),n(b*3.),near);
 // A circular wave front sweeps outward as the fold opens or closes.
 if(inverted) {
   float annulus=length(p.xz-vec2(0.,13239.));
   float dt=time-198.;
   streak+=2.*exp(-sq((annulus-170.*dt)/56.));
 }
 float rim=pow(1.-abs(r.y),4.);
 vec3 normal=normalize(vec3((h-.5)*.6,inverted?-1.:1.,(chop-.5)*1.4));
 vec3 refl=reflect(r,normal);
 vec3 col=mix(vec3(.018,.095,.20),vec3(.05,.5,.53),chop*chop*1.6+streak*.09);
 col*=.42+.8*daylight;
 col=mix(col,air(refl),rim*.85+.16);
 float glint=sat(dot(refl,sun*vec3(1.,inverted?-1.:1.,1.)));
 col+=daylight*(pow(glint,20.)*.42+pow(glint,120.)*.84+pow(glint,540.)*2.2);
 float foam=smoothstep(.68,.82,chop+.11*streak);
 col+=foam*vec3(.6,.86,1.)*(.38+.55*near);
 if(inverted){
   float veins=abs(fb(.011*st+vec2(time*.19,h))-.5);
   col=vec3(.03,.06,.10)+col*vec3(.41,.68,.76)+wheel*vec3(.61,.82,1.)+vec3(.09,.24,.31)*pow(1.-veins,18.);
 }
 return mix(col,air(r),smoothstep(2400.,10000.,dist)*.86);
}
void main(){
 vec3 ray=normalize(camera*vec3((uv*2.-1.)/lens,1.));
 vec3 col=air(ray);
 // A layer of stars above the drydocks. The sky does not rotate with the glass.
 vec2 star=vec2(atan(ray.z,ray.x),asin(ray.y))*151.;
 float shine=n(floor(star)+.5);
 col+=vec3(1.,.88,.71)*step(.96,shine)*(1.-smoothstep(.0,.19,length(fract(star)-.5)))
        *smoothstep(.12,.54,ray.y)*smoothstep(106.,113.,time)*(1.-smoothstep(142.,146.,time));
 float d=length(ray-sun);
 vec2 p=ray.xz/(abs(ray.y)+.055);
 vec2 u=p*2.4+vec2(time*.018,time*.025);
 float value=fb(u+fb(u*1.21)*.68);
 float haze=smoothstep(.47,.79,value)*smoothstep(.02,.23,abs(ray.y));
 col=mix(col,horizon*.88+daylight*.3,haze*.85);
 col+=daylight*(.014/(d+.01)+.38*exp(-d*12.)+1.45*(1.-smoothstep(.033,.035,d)));
 if(ray.y<-.0001) col=sea(ray,eye-eye.y/ray.y*ray,false);
 if(time>54. && time<61.2 && ray.y>.0001){
   vec3 p=eye+(520.-eye.y)/ray.y*ray;
   float area=distance(p.xz,vec2(0.,5020.));
   float r=mix(0.,1870.,smoothstep(54.,59.3,time))+8000.*smoothstep(59.,61.2,time);
   float boundary=area-r+fb(p.xz*.006)*106.;
   col=mix(col,sea(ray,p,true),1.-smoothstep(-20.,90.,boundary));
   col+=vec3(.22,.78,1.)*exp(-abs(boundary)*.024);
 }
 if(time>=61.2 && ceiling<15000. && ray.y>.0001){
   vec3 pos=eye+(ceiling-eye.y)/ray.y*ray;
   float mask=1.-smoothstep(3000.,8500.,length(pos-eye));
   if(mask>0.) col=mix(col,sea(ray,pos,true),mask*(1.-smoothstep(3500.,9500.,ceiling)));
 }
 colour=vec4(col,1.);
}`;
export const vertex=`#version 300 es
${common}
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 ink;
layout(location=3) in float kind;
layout(location=4) in vec2 uv;
layout(location=5) in vec3 origin;
layout(location=6) in mat3 basis;
layout(location=9) in vec4 tint;
out vec3 world,N,base,local;
out vec2 tex;
flat out int mat;
out float power;
void main(){
 world=basis*pos+origin;
 vec3 v=(world-eye)*camera;
 // The cockpit depth range is in millimetres. Keep the precision
 // needed to resolve the stitching and the raised barbs.
 float projected=eye.y>4000.? v.z*1.01-80.4 : v.z*1.000025-.300004;
 gl_Position=vec4(v.xy*lens,projected,v.z);
 N=basis*normal;tex=uv;local=pos;
 base=ink*tint.xyz;power=tint.w;mat=int(kind+.5);
}`;
export const surface=`#version 300 es
${common}
in vec3 world,N,base,local;
uniform highp sampler2DShadow occluder;
uniform highp sampler2D distances;
uniform sampler2D fascia;
float visibility(vec3 p, vec3 normal) {
 vec3 q=toLight(p)*.5+.5;
 if(min(q.x,q.y)<.01 || max(q.x,q.y)>.99)return 1.;
 float nl=abs(dot(normal,lightView[2]));
 q.z-=.00062+.0012*(1.-nl);
 // First sample the core shadow. A more distant feather casts a soft
 // penumbra; at contact the quill and its individual notches resolve.
 float gap=0.;
 for(int i=0;i<4;i++){
   vec2 off=vec2((i&1)==0?-1.:1.,(i&2)==0?-1.:1.)*2./768.;
   gap=max(gap,q.z-texture(distances,q.xy+off).r);
 }
 float reach=mix(.8,6.,smoothstep(1.,94.,gap*6.*span));
 float v=0.;
 for(int i=0;i<12;i++) {
   float a=float(i)*2.39996;
   vec2 off=vec2(cos(a),sin(a))*sqrt(float(i)/12.)*reach/768.;
   v+=texture(occluder,q+vec3(off,0.));
 }
 return v/12.;
}
in vec2 tex;
flat in int mat;
in float power;
out vec4 colour;
void main(){
 // The submerged throat spans both sides of the waterline.
 bool tunnel=mat==13 || ((abs(time-106.)<3.45||abs(time-146.)<3.45)
   && world.y<1600. && distance(eye,world)<560.);
 if(!tunnel && (world.y<-.25 || world.y>ceiling+1.))discard;
 vec3 v=world-eye;
 float dist=length(v);
 vec3 ray=v/dist;
 vec3 nm=normalize(N);
 if(dot(nm,ray)>0.) nm=-nm;
 vec3 ref=reflect(ray,nm);
 float top=nm.y*.5+.5;
 float rim=pow(1.-sat(-dot(ray,nm)),3.);
 float shine=sat(dot(ref,sun));
 vec3 sky=mix(vec3(.05,.21,.27),air(ref),smoothstep(-.24,.025,ref.y));
 float light=sat(dot(nm,sun));
 vec3 key=mix(vec3(.22,.25,.34),vec3(.65,.75,.98),top)+daylight*(light*.64);
 vec3 col=base*key;
 if(mat==12||mat==13){
   vec2 q=local.xy;
   float r=length(q)*.01;
   float angle=atan(q.y,q.x);
   float d=mat==12?r:local.z*.008;
   vec2 samplePos=vec2(angle*4.774648+d*19.+time*2.,d*13.-3.*time);
   float sw=fb(samplePos*.64+fb(samplePos*.21)*2.);
   float surf=pow(.5+.5*sin(26.*d+sw*7.-time*5.+angle*3.),5.);
   col=mix(vec3(.02,.025,.17),vec3(.06,.58,.85),sw*sw*1.86);
   col+=vec3(.18,.65,.81)*surf*(.25+.75*sw);
   if(mat==12) {
     float hole=1.06*smoothstep(53.,57.7,time);
     if(r<hole)discard;
     col+=vec3(.34,.79,.91)*exp(-abs(r-hole)*34.);
     col*=smoothstep(.01,.58,r);
     col+=vec3(.3,.89,1.)*(exp(-abs(r-.94)*31.)+.68*exp(-r*9.));
   }else col+=vec3(.09,.02,.19);
 }else if(mat==10){
   vec3 dial=texture(fascia,tex).rgb;
   float gleam=pow(sat(dot(ref,normalize(vec3(-.36,.65,-.78)))),9.);
   col=dial*(.85+.32*daylight+.2*top)+gleam*vec3(.064,.105,.13);
   col+=vec3(.13,.026,.019)*smoothstep(106.,111.,time)*(1.-smoothstep(143.,146.,time));
 }else if(mat==11){
   vec2 s=tex*2.-1.;
   float turn=atan(sun.x,sun.y);
   float a=dot(s,vec2(.6*sin(turn),cos(turn)));
   col=mix(horizon*.7,zenith,smoothstep(-.3,1.,a))+.09*fb(s*4.+time*.21);
   if(a<-.12) col*=vec3(.23,.52,.64)*(.75+.34*n(s*15.+time*.24));
   float chase=smoothstep(62.,65.,time)*(1.-smoothstep(78.,83.,time))+smoothstep(128.,135.,time)*(1.-smoothstep(140.,141.,time));
   vec2 d=s-vec2(.4*sin(time*2.),.21*cos(time*2.13));
   if(abs(d.y-.73*abs(d.x))<.13*chase&&abs(d.x)<.38*chase)col=vec3(.14,.03,.16);
   col+=vec3(1.2,.06,.28)*exp(-length(d)*15.)*chase;
 }else if(mat==3) col=base*(.3+1.18*power);
 else if(mat==9) col=base*(.7+1.5*power)*(1.22-tex.y*.67+.16*n(tex*5.+time*14.));
 else if(mat==4){
   // Window bays in perspective. Distant rows dissolve into the glass.
   vec2 st=tex*vec2(9,31);
   vec2 cell=fract(st);
   float id=n(floor(st)+floor(local.y)*.065);
   float edge=step(.12,cell.x)*step(.18,cell.y);
   vec3 panes=mix(sky*.65,vec3(1.,.69,.32),step(.73,id)*.97)*(.55+.5*id);
   col=mix(col,panes,edge*.9);
 }else if(mat==5) {
   vec2 rock=world.xz*.015+world.y*vec2(.009,.036);
   float h=fb(rock);
   vec3 pigment=mix(vec3(.06,.12,.18),base,h*1.45);
   pigment=mix(pigment,vec3(.085,.255,.19),smoothstep(.12,.54,nm.y+.35*h-.3));
   col=pigment*key*(.77+.48*n(rock*8.));
   col+=vec3(.68,.82,.92)*smoothstep(460.,580.,world.y+h*190.)*top;
 }else{
   if(mat==6 || mat==7){
     vec2 st=local.xz*(mat==6?.14:.6);
     vec2 p=abs(fract(st)-.5);
     float trim=smoothstep(.47,.5,max(p.x,p.y))*(1.-smoothstep(.1,.38,length(fwidth(st))));
     col*=.81+.22*n(floor(st))+.1*n(st*27.)-.26*trim;
   }
   if(mat==2){
     col=sky*(.42+rim*.65)+base*.46;
     col+=vec3(.28,.6,1.)*pow(1.-abs(ref.y),18.);
   }
   if(mat==1){
     col=mix(col,sky*base*1.34,.57)+vec3(.22)*smoothstep(.68,.76,ref.y);
     col+=vec3(.52,.35,.17)*pow(1.-abs(ref.y),25.);
   }
   if(mat!=8){
     col+=daylight*(pow(shine,72.)*.43+pow(shine,350.)*1.18);
     col+=rim*sky*.38;
   }
 }
 if(!tunnel && ceiling<12000. && world.y>ceiling-1.) col=mix(col,vec3(.025,.33,.43),sat(world.y-ceiling+1.));
 // Brushed alloy, powdercoat grain, warm glints and cool bounced light.
 if(mat!=3 && mat!=4 && mat!=5 && mat<9) {
   vec2 q=local.xy+local.z*vec2(.28,-.38);
   float detail=1.-smoothstep(.24,1.43,length(fwidth(q)));
   float brush=n(q*vec2(1.4,27.));
   float pores=n(q*9.);
   col*=1.+(brush-.52)*.111*detail+(pores-.5)*.063*detail;
   if(mat==1||mat==7) {
     float vane=max(0.,1.-12.*abs(fract(q.y*.43+.072)-.48));
     col+=detail*vec3(.052,.054,.077)*vane;
     vec2 hatch=abs(fract(q*vec2(.11,.083))-.5);
     float gap=1.-smoothstep(.006,.018,.5-max(hatch.x,hatch.y));
     col*=1.-gap*.36*detail;
     float bolt=length(hatch-.421);
     col+=vec3(.09,.11,.14)*(1.-smoothstep(.004,.031,bolt))*detail;
     col+=vec3(.20,.14,.09)*smoothstep(.8,.92,ref.x);
   }
   float cal=smoothstep(48.,62.,time)*(1.-smoothstep(198.,211.,time));
   col+=vec3(.025,.096,.14)*cal*pow(top,5.)*(.35+fb(.14*world.xz+time*.57));
   vec3 l=normalize(vec3(.66,.41,-.54));
   col+=vec3(.41,.68,.87)*pow(sat(dot(ref,l)),32.)*(.31+.54*rim);
 }
 if(span>0. && mat!=3){
   float visible=visibility(world,nm);
   float fall=sat(dot(nm,-lightView[2]));
   if(mat==8) {
     float nap=n(local.xy*2.8+local.z*.33);
     col+=vec3(.043,.034,.027)*(nap-.34)+vec3(.17,.094,.063)*pow(rim,.7);
   }
   if(mat!=10 && mat!=11)col+=vec3(1.,.77,.47)*(.79*fall*base+.065*pow(fall,5.))*visible;
   col*=mix(vec3(.23,.32,.48),vec3(1.),visible);
   col+=vec3(.86,.43,.16)*pow(rim,3.)*.49;
 }
 float fog=1.-exp(-dist*density);
 col=mix(col,air(ray),fog);
 colour=vec4(col,1.);
}`;
export const spriteVertex=`#version 300 es
${common}
layout(location=0) in vec3 p;
layout(location=1) in vec3 size;
layout(location=2) in vec4 tint;
layout(location=3) in float tile;
out vec2 st;
out vec4 col;
flat out int mode;
void main(){
 vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);
 vec2 q=(a-.5)*size.xy;
 float ca=cos(size.z),sa=sin(size.z);
 vec3 v=(p-eye)*camera;
 v.xy+=mat2(ca,sa,-sa,ca)*q;
 // The cockpit depth range is in millimetres. Keep the precision
 // needed to resolve the stitching and the raised barbs.
 float projected=eye.y>4000.? v.z*1.01-80.4 : v.z*1.000025-.300004;
 gl_Position=vec4(v.xy*lens,projected,v.z);
 st=(vec2(mod(tile,2.),floor(tile/2.))+vec2(a.x,1.-a.y)*.998+.001)*.5;
 col=tint; mode=int(tile);
}`;
export const spriteFragment=`#version 300 es
${common}
uniform sampler2D atlas;
in vec2 st;
in vec4 col;
flat in int mode;
out vec4 colour;
void main(){
 vec4 a=texture(atlas,st);
 if(mode<2){
    vec3 shade=mix(zenith*.56+horizon*.18,horizon*.44+daylight*.76,a.r);
    shade+=daylight*pow(a.r,5.)*.43;
    colour=vec4(mix(shade*col.rgb,horizon,.22),a.a*col.a*.88);
 }else colour=vec4(col.rgb,a.a*col.a);
}`;
export const finish=`#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec4 grade;
uniform float time;
in vec2 uv;
out vec4 colour;
void main(){
 vec2 p=uv-.5;
 // Edge-directed reconstruction and a short horizontal optical halo. All
 // taps remain on the GPU, including the water-crossing refraction.
 vec2 dx=1./vec2(textureSize(picture,0));
 float shock=exp(-pow(abs(time-167.47)*4.,2.))+.95*exp(-pow(abs(time-200.3)*2.8,2.));
 vec2 q=uv-p*shock*.044*sin(length(p)*28.-time*24.);
 vec3 col=texture(picture,q).rgb;
 vec3 l=texture(picture,q-vec2(dx.x,0.)).rgb, r=texture(picture,q+vec2(dx.x,0.)).rgb;
 vec3 u=texture(picture,q+vec2(0.,dx.y)).rgb, d=texture(picture,q-vec2(0.,dx.y)).rgb;
 vec3 y=vec3(.24,.62,.14);
 vec2 axis=vec2(dot(u-d,y),dot(l-r,y));
 vec2 off=axis*dx/(.04+length(axis));
 vec3 near=(texture(picture,q+off).rgb+texture(picture,q-off).rgb)*.5;
 col=mix(col,near,.46*smoothstep(.06,.3,length(axis)));
 vec3 glow=max(vec3(0.),.25*(u+d+l+r)-.69);
 for(int j=1;j<4;j++){
   vec2 b=vec2(float(j*j)*dx.x,0.);
   glow+=max(vec3(0.),texture(picture,q+b).rgb-.81)*.24;
   glow+=max(vec3(0.),texture(picture,q-b).rgb-.81)*.24;
 }
 col+=glow*.29;
 col=(col-.38)*1.085+.382;
 col*=1.-dot(p,p)*.64;
 col+=grade.xyz;
 colour=vec4(mix(clamp(col,0.,1.),vec3(.018,.037,.075),grade.w),1.);
}`;

// Orthographic view from the reflected sun. This pass only sees the
// foreground models. It never copies a depth buffer back to the CPU.
export const shadowVS=`#version 300 es
${common}
layout(location=0) in vec3 pos;
layout(location=5) in vec3 origin;
layout(location=6) in mat3 basis;
void main(){gl_Position=vec4(toLight(basis*pos+origin),1.);}`;
export const shadowFS=`#version 300 es
precision highp float;
void main(){}`;
