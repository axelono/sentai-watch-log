import {common,finish as finishing} from '../jetman/shaders.js';
export const sky=`#version 300 es
${common}
in vec2 uv;
out vec4 colour;
void main(){
 vec3 d=normalize(camera*vec3((uv*2.-1.)/lens,1.));
 float h=abs(d.y);
 vec3 col=mix(horizon,zenith,smoothstep(.01,.83,h));
 vec2 p=d.xz/(h+.34);
 float light=max(0.,dot(d,sun));
 float a=fb(p*3.+vec2(time*.009,0.));
 float b=fb(p*7.-vec2(0.,time*.011)+a*.38);
 float cloud=smoothstep(.42,.72,.58*a+.42*b);
 col=mix(col,mix(horizon,vec3(1.),.55)*(.75+b*.33),cloud*.78);
 col+=daylight*(.39*pow(light,19.)+1.4*smoothstep(.995,.997,light));
 // Painted ribbons behind the floating islands.
 float ribbon=sin((d.y+.11*sin(d.x*4.+time*.1)+.07*d.z)*13.);
 col+=daylight*.068*pow(max(0.,ribbon),13.);
 colour=vec4(col,1.);
}`;
export const surface=`#version 300 es
${common}
in vec3 world,N,base,local;
in vec2 tex;
flat in int mat;
in float power;
uniform highp sampler2DShadow occluder;
uniform vec4 focus;
out vec4 colour;
float shade(vec3 normal){
 vec3 q=toLight(world)*.5+.5;
 if(min(q.x,q.y)<.005||max(q.x,q.y)>.995||q.z>1.)return 1.;
 q.z-=.00038+.00095*(1.-abs(dot(normal,sun)));
 float v=0.;
 for(int i=0;i<6;i++){
   float a=float(i)*2.4;
   v+=texture(occluder,q+vec3(vec2(cos(a),sin(a))*1.22/768.,0.));
 }
 return v/6.;
}
void main(){
 vec3 v=normalize(eye-world);
 if(mat==14){
   vec3 c=focus.xyz-eye;
   if(length(cross(v,c))>focus.w)discard;
   colour=vec4(base*1.5,1.);return;
 }
 vec3 Nf=normalize(N);
 if(dot(Nf,v)<0.)Nf=-Nf;
 float up=Nf.y*.5+.5, light=max(0.,dot(Nf,sun));
 float s=shade(Nf);
 vec3 r=reflect(-v,Nf);
 float edge=pow(1.-max(0.,dot(Nf,v)),3.);
 vec2 uv=local.xy+vec2(.67,.39)*local.z;
 float grain=n(uv*9.);
 vec3 pigment=base;
 if(mat==5||mat==7) {
   vec2 k=uv*.47;
   float brush=fb(k*vec2(.47,2.3))+.22*fb(k*5.);
   pigment*=.7+brush*.44+.13*grain;
   pigment+=vec3(.12,.08,.035)*smoothstep(.69,.91,brush);
 }
 vec3 col=pigment*(vec3(.29,.29,.42)+up*vec3(.29,.39,.42)+daylight*light*s*.74);
 col*=.71+.29*s;
 if(mat==1||mat==2||mat==8){
   float spec=pow(max(0.,dot(r,sun)),44.);
   float band=smoothstep(.02,.09,r.y)-smoothstep(.32,.39,r.y);
   col+=spec*s*daylight*.64+vec3(.89,.88,.78)*(.12*band+edge*.27);
   col+=grain*.025;
 }
 if(mat==3) col=base*(.69+.75*power)+.11*power;
 if(mat==4) {
   vec2 h=fract(uv*vec2(1.3,.61));
   float glass=step(.22,h.x)*step(.23,h.y);
   col=mix(col,mix(zenith*.76,horizon,.42+.24*r.y),.68*glass);
   col+=vec3(1.,.7,.25)*.8*glass*step(.84,n(floor(uv*vec2(1.3,.61))));
 }
 if(mat==6) {
   vec2 k=uv*vec2(.51,1.62)+time*vec2(.16,.07);
   float crest=fb(k+fb(k*.46));
   col=mix(col,vec3(.08,.85,.93),crest*crest);
   col+=vec3(.61,.92,1.)*smoothstep(.68,.74,crest)*s;
 }
 // Optical glass. The open annulus lets real objects on the hidden
 // route be seen through the core. Fresnel highlights live on its rim.
 if(mat==12) {
   float rad=length(tex-.5)*2.;
   if(rad<.9 && power<.5)discard;
   col=mix(vec3(1.,.85,.31),vec3(.83,.14,.025),rad);
   col+=vec3(.99,.87,.61)*(1.-smoothstep(.08,.26,length(tex-vec2(.39,.37))));
   col+=vec3(1.,.68,.24)*power*.41;
 }
 col+=daylight*edge*.14*s;
 col=mix(col,horizon,smoothstep(0.,1.,1.-exp(-density*length(world-eye))));
 colour=vec4(col,1.);
}`;
export const finish=finishing.replace(/float shock=.*?;/,'float shock=0.;');
