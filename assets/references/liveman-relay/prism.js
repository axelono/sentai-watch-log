import {observatory} from './observatory.js';
// Ray-marched solid: a bored hexagonal bow, a notched blade and three coloured glass slugs.
const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fragment = `
precision highp float;
uniform vec2 res;
uniform float t;
uniform sampler2D academy;
vec4 seal(vec2 p,vec2 centre,vec2 size,float row,float pose){
  vec2 unit=(p-centre)/size+.5;
  if(min(unit.x,unit.y)<0. || max(unit.x,unit.y)>1.) return vec4(0.);
  return texture2D(academy,(vec2(pose,row)+vec2(unit.x,1.-unit.y))*.25);
}
vec2 station(float j){
  return j<.5?vec2(-1.53,.68):j<1.5?vec2(-.20,-.61):vec2(.89,.94);
}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float box(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float hex(vec2 p){p=abs(p);return max(p.y,dot(p,vec2(.866,.5)));}
vec2 key(vec3 p){
  p.xz=rot(.38+.82*sin(min(t,5.92)*1.04-.65))*p.xz;
  p.xy=rot(.12)*p.xy;
  vec3 h=p-vec3(-.88,.04,0.);
  float rim=max(max(hex(h.xy)-.52,.31-hex(h.xy)),abs(h.z)-.19)-.035;
  float blade=box(p-vec3(.43,0.,0.),vec3(.91,.16,.115))-.035;
  for(int i=0;i<3;i++){
    float z=float(i);
    blade=max(blade,-box(p-vec3(.56+z*.25,-.17+.04*z,0.),vec3(.057,.083,.22)));
  }
  vec2 best=vec2(min(rim,blade),1.);
  for(int i=0;i<3;i++){
    float j=float(i);
    float advance=smoothstep(.3+j*1.35,1.4+j*1.35,t);
    vec3 q=h; q.xy=rot(j*2.094+advance*.40)*q.xy;
    q.y-=.30+(1.-advance)*.21;
    float gem=abs(q.x)*.76+abs(q.y)*1.23+abs(q.z)*1.1-.26;
    if(gem<best.x)best=vec2(gem,j+2.);
  }
  float flute=box(p-vec3(.35,.06,.112),vec3(.76,.025,.012))-.008;
  if(flute<best.x)best=vec2(flute,5.);
  return best;
}
vec2 model(vec3 p){
  if(t<6.) return key(p);
  float reveal=smoothstep(6.,7.3,t), flight=smoothstep(7.3,10.5,t);
  float dock=smoothstep(10.5,11.4,t);
  float scale=mix(1.,.44,reveal);
  vec2 best=key((p-vec3(-1.42,-.53,0.)*reveal)/scale);
  best.x*=scale;
  vec3 b=p-vec3(mix(3.7,1.42,reveal),-.39,0.);
  vec3 shoulder=b; shoulder.x=abs(b.x)-.48; shoulder.xy=rot(.20)*shoulder.xy;
  float torso=box(shoulder,vec3(.28,.15,.19))-.055;
  torso=min(torso,box(b+vec3(0.,.23,0.),vec3(.39,.27,.16))-.07);
  for(int i=0;i<3;i++)
    torso=min(torso,box(b+vec3(0.,.62+.09*float(i),0.),vec3(.16,.026,.12))-.012);
  torso=min(torso,box(b-vec3(0.,.23,0.),vec3(.10,.17,.10))-.02);
  vec3 ram=b;ram.x=abs(ram.x)-.57;
  torso=min(torso,length(vec2(length(ram.xz)-.072,max(abs(ram.y+.37)-.22,0.)))-.024);
  float cap=length(vec3(ram.x,ram.y+.16,ram.z-.13))-.115;
  torso=min(torso,cap);
  if(torso<best.x)best=vec2(torso,5.);
  vec3 trim=b; trim.x=abs(trim.x)-.22; trim.xy=rot(.26)*trim.xy;
  float stripe=box(trim-vec3(0.,-.15,.20),vec3(.22,.036,.035))-.015;
  if(stripe<best.x)best=vec2(stripe,1.);
  if(t>7.1){
    float emerge=max(.01,smoothstep(7.1,7.45,t));
    vec3 centre=mix(vec3(-1.82,-.49,.22),vec3(1.42,.31,0.),flight);
    centre.y+=.99*sin(flight*3.14159)-.055*dock;
    vec3 h=(p-centre)/emerge;
    h.xz=rot(6.28318*flight)*h.xz;
    h.xy=rot(.5*sin(flight*6.28318))*h.xy;
    float cage=max(max(hex(h.xy)-.30,.222-hex(h.xy)),abs(h.z)-.115)-.018;
    float bar=box(h-vec3(0.,.055,.012),vec3(.34,.019,.085))-.012;
    cage=min(cage,bar);
    if(cage*emerge<best.x)best=vec2(cage*emerge,1.);
    for(int i=0;i<3;i++){
      vec3 facet=h; facet.xy=rot(float(i)*2.0944)*facet.xy;
      facet.y-=.27+.095*sin(flight*3.14159);facet.z-=.095;
      float d=(length(facet*vec3(1.,1.8,1.))- .084)*emerge;
      if(d<best.x)best=vec2(d,float(i)+2.);
    }
  }
  // Three loose crystal splinters orbit the rim, then sink into its sockets.
  if(t>9.6 && t<11.7){
    float draw=smoothstep(9.6,10.05,t)*(1.-smoothstep(11.25,11.7,t));
    for(int i=0;i<3;i++){
      float j=float(i), a=j*2.0944+(t-9.6)*3.0;
      float radius=mix(.76,.28,smoothstep(10.1,11.5,t));
      vec3 shard=p-vec3(1.42+radius*cos(a),.30+radius*.67*sin(a),.25+.15*sin(a));
      shard.xy=rot(a)*shard.xy;
      float cut=(abs(shard.x)*.75+abs(shard.y)*1.7+abs(shard.z)*1.1-.12*draw)*.48;
      if(cut<best.x)best=vec2(cut,j+2.);
    }
  }
  return best;
}
vec3 enamel(float i){
  return i<.5?vec3(.98,.23,.13):i<1.5?vec3(1.,.72,.16):vec3(.10,.80,1.);
}
// Cut-glass vault. Each crystal bends a narrow band into a separate receiver.
vec3 vault(vec2 p){
  vec3 colour=mix(vec3(.035,.065,.12),vec3(.10,.16,.22),clamp(.6+p.y*.23,0.,1.));
  vec2 centre=vec2(.12,.12);
  vec2 q=p-centre;
  float radius=length(q);
  float angle=atan(q.y,q.x+.00001);
  float ticks=pow(max(0.,cos(angle*72.)),8.);
  for(int i=0;i<3;i++){
    float j=float(i);
    float ring=.67+j*.23;
    float edge=abs(radius-ring);
    colour+=vec3(.24,.35,.40)*exp(-85.*edge);
    colour+=vec3(.44,.33,.15)*ticks*exp(-48.*abs(edge-.042));
    float lock=smoothstep(10.65+j*.67,11.55+j*.67,t);
    float sector=.035+.965*pow(max(0.,cos(angle-j*2.094+t*.7*(1.-lock))),8.);
    colour+=enamel(j)*sector*(.10+.48*lock)*exp(-26.*edge);
    vec2 source=mix(station(j),vec2(1.20,-.12)+station(j)*.68,smoothstep(11.5,15.1,t));
    vec2 target=vec2(1.42,.255);
    vec2 ray=target-source;
    float k=clamp(dot(p-source,ray)/dot(ray,ray),0.,1.);
    float distanceToBeam=length(p-source-k*ray);
    float on=(87.+j*15.)/12.;
    float ignite=smoothstep(on,on+.45,t);
    colour+=enamel(j)*ignite*(.11*exp(-12.*distanceToBeam)+(.13+.35*lock)*exp(-140.*distanceToBeam));
  }
  if(p.y<-.78){
    float depth=max(.06,-p.y-.57);
    vec2 tile=abs(fract(vec2(p.x/depth,1./depth)*2.)-.5);
    colour+=vec3(.08,.20,.23)*smoothstep(.45,.495,max(tile.x,tile.y));
  }
  return colour;
}
${observatory}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;
  if(reel>=0.){gl_FragColor=vec4(exposePlate(uv),1.);return;}
  float closeup=smoothstep(11.5,15.1,t);
  vec2 world=uv*mix(3.15,2.16,closeup)+vec2(1.20,-.12)*closeup;
  vec3 ro=vec3(world,3.1), rd=vec3(0.,0.,-1.);
  vec3 bg=mix(vec3(.053,.082,.13),vec3(.14,.23,.27),clamp(.75-length(uv*.98),0.,1.));
  bg=mix(bg,vault(world),smoothstep(5.92,7.2,t));
  // The solid frame and robot occlude the flare on the rear wall.
  if(t<5.92){
    float beat=clamp(floor((t-.3)/1.35),0.,2.);
    float u=(t-(.3+1.35*beat))/1.35;
    vec2 center=vec2(-.88*cos(.38+.82*sin(t*1.04-.65)),.04);
    bg+=diffraction(world-center,u,1.06)*enamel(beat);
  }
  bg+=diffraction(world-vec2(1.42,.31),(t-10.5)/1.52,1.65);
  float travel=0.; vec2 hit;
  for(int i=0;i<72;i++){
    hit=model(ro+rd*travel); if(hit.x<.0015||travel>4.4)break;
    travel+=max(.001,hit.x*.84);
  }
  vec3 col=bg;
  if(travel<=4.4 && hit.x<.003){
    vec3 p=ro+rd*travel; vec2 e=vec2(.0015,0.);
    vec3 n=normalize(vec3(model(p+e.xyy).x-model(p-e.xyy).x,model(p+e.yxy).x-model(p-e.yxy).x,model(p+e.yyx).x-model(p-e.yyx).x));
    vec3 metal=vec3(.68,.59,.38);
    if(hit.y>1.5)metal=hit.y<2.5?vec3(.99,.14,.12):hit.y<3.5?vec3(1.,.67,.12):hit.y<4.5?vec3(.05,.77,.94):vec3(.20,.32,.36);
    vec3 l=normalize(vec3(-.45,.78,1.));float dif=max(dot(n,l),0.);
    float band=smoothstep(.22,.30,n.y)*.28+smoothstep(.70,.73,n.x)*.45;
    col=metal*(.34+.68*dif+band)+vec3(.93,.95,1.)*pow(max(dot(n,normalize(l-rd)),0.),29.)*.68;
    if(t>10.6){
      float sweep=.77-1.91*smoothstep(10.65,13.6,t);
      col+=vec3(.45,.92,1.)*exp(-38.*abs(p.y-sweep))*smoothstep(.65,.95,p.x);
      col+=vec3(.14,.11,.07)*pow(.5+.5*sin(115.*p.y+p.x*11.),12.);
    }
    col+=vec3(.12,.23,.26)*pow(1.-max(n.z,0.),2.);
  }
  // Heraldic projectors on the optical bench illuminate their own beam.
  for(int i=0;i<3;i++){
    float j=float(i),age=t*12.-(87.+j*15.);
    if(age<0.)continue;
    float answer=clamp(1.-abs(t*12.-(148.+j*15.))/6.,0.,1.);
    vec2 at=station(j);
    // The projectors travel on the inspection carriage so the team stays in shot.
    at=mix(at,vec2(1.20,-.12)+station(j)*.68,closeup);
    at.y+=.075*answer+.13*(1.-smoothstep(0.,6.,age));
    float pose=age<13.||answer>0.?mod(floor(t*6.),4.):0.;
    vec4 mark=seal(world,at,vec2(.73,.61),j,pose);
    col=mix(col,mark.rgb,mark.a);
    float wave=length(world-at)-(.13+.39*fract(age/12.));
    col+=enamel(j)*exp(-55.*abs(wave))*.38*max(1.-smoothstep(0.,16.,age),answer);
  }
  if(t*12.>=139.){
    float count=step(146.,t*12.)+step(161.,t*12.)+step(176.,t*12.);
    vec4 badge=seal(uv,vec2(-.57,.22),vec2(.42,.35),3.,count);
    col=mix(col,badge.rgb,badge.a*smoothstep(138.,145.,t*12.));
  }
  gl_FragColor=vec4(col,1.);
}`;
export function prism(canvas, atlas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
  if(!gl) throw new Error('WebGL is unavailable in this browser.');
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.uniform1i(gl.getUniformLocation(program,'academy'),0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const size=gl.getUniformLocation(program,'res'),time=gl.getUniformLocation(program,'t');
  const reel=gl.getUniformLocation(program,'reel');
  const reelTime=gl.getUniformLocation(program,'reelTime');
  const reelPhase=gl.getUniformLocation(program,'reelPhase');
  return (frame,shot=-1,elapsed=0,u=0)=>{
    gl.uniform1f(reel,shot);
    gl.uniform1f(reelTime,elapsed/12);
    gl.uniform1f(reelPhase,u);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(size,canvas.width,canvas.height);gl.uniform1f(time,frame/12);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
