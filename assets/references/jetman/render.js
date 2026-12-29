import * as S from './shaders.js';
import {rand,sin,cos,PI,tau,norm,dot,sub,len,max,min,mix,rot,look,unit,mul,add} from './math.js';
import {rgb} from './mesh.js';

// Build the cloud silhouettes once. The red channel stores the lighting mask
// so the same bank catches sunrise, goes dark in the fold and takes sunset.
function brushes() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  function puff(x,y,r,light,opacity) {
    const key=Math.round(light*255), v=Math.round(light*156);
    const g=c.createRadialGradient(x,y-r*.4,0,x,y,r);
    g.addColorStop(0,'rgb('+key+',0,0)');
    g.addColorStop(.58,'rgb('+Math.round(key*.84)+',0,0)');
    g.addColorStop(.88,'rgba('+v+',0,0,.41)');
    g.addColorStop(1,'rgba('+v+',0,0,0)');
    c.fillStyle=g;c.globalAlpha=opacity;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let j=0;j<2;j++){
    const clusters=[];
    for(let i=1;i<=44;i++){
      const s=i+j*900,x=(rand(s)-.5)*329,d=1-Math.abs(x)/196;
      const y=291-(rand(s+70)-.26)*144*d;
      clusters.push([256+512*j+x,y,(.42+rand(s+170)*.68)*(38+86*d)]);
    }
    clusters.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,r] of clusters) puff(x,y,r*1.16,.86,.38);
    clusters.forEach(([x,y,r],a)=>{
      puff(x,y,r,1-.003*(y-180),.93);
      for(let i=0;i<200;i++){
        const k=4107*a+4*i,t=tau*rand(k),d=r*Math.sqrt(rand(k+1))*.81;
        const dy=d*sin(t),br=mix(.12,1,Math.min(1,(r-dy)/(r*1.7)));
        puff(x+d*cos(t),y+dy,r*(.045+rand(k+2)*.275),br,.128);
      }
    });
  }
  c.globalAlpha=1;
  for(let i=0;i<2;i++){
    const x=256+i*512, g=c.createRadialGradient(x,768,0,x,768,256);
    for(const [a,b] of (i?[[0,1],[.7,.1],[1,0]]:[[0,1],[.04,.92],[.14,.48],[.39,.14],[.7,.036],[1,0]]))
      g.addColorStop(a,'rgba(255,255,255,'+b+')');
    c.fillStyle=g;c.fillRect(i*512,512,512,512);
  }
  return canvas;
}

export function renderer(canvas, light) {
  const g=canvas.getContext('webgl2',{alpha:false,depth:true,antialias:false,powerPreference:'high-performance'});
  if(!g) throw Error('WebGL 2 is unavailable. Try a hardware-accelerated browser.');
  const {ARRAY_BUFFER:AB, TEXTURE_2D:T, FRAMEBUFFER:FB}=g;
  function pipeline(vs,fs){
    const p=g.createProgram();
    for(const [type,src] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){
      const s=g.createShader(type);
      g.shaderSource(s,src);g.compileShader(s);
      if(!g.getShaderParameter(s,g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s));
      g.attachShader(p,s);g.deleteShader(s);
    }
    g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    g.useProgram(p);
    const u={};
    for(const name of ['camera','eye','sun','zenith','horizon','daylight','lens','ceiling','time','density','grade','lightView','anchor','span'])
      u[name]=g.getUniformLocation(p,name);
    for(const [name,slot] of [['grain',0],['atlas',1],['picture',2],['fascia',3],['occluder',4],['distances',5]])g.uniform1i(g.getUniformLocation(p,name),slot);
    return {p,u};
  }
  const sky=pipeline(S.fullVertex,S.sky), solid=pipeline(S.vertex,S.surface);
  const sprites=pipeline(S.spriteVertex,S.spriteFragment), grade=pipeline(S.fullVertex,S.finish);
  function texture(slot,wrap=g.CLAMP_TO_EDGE){
    const t=g.createTexture();
    g.activeTexture(g.TEXTURE0+slot);g.bindTexture(T,t);
    g.texParameteri(T,g.TEXTURE_WRAP_S,wrap);g.texParameteri(T,g.TEXTURE_WRAP_T,wrap);
    g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
    return t;
  }
  texture(0,g.REPEAT);
  const grain=Uint8Array.from({length:65536},(_,i)=>rand(i)*256);
  g.texImage2D(T,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,grain);
  texture(1);
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,brushes());
  const tex=texture(2),depth=g.createRenderbuffer(),fb=g.createFramebuffer();
  let w,h;
  function resize(width,height,pixelRatio) {
    const scale=min(pixelRatio,Math.sqrt((light?590000:1840000)/(width*height)));
    w=canvas.width=Math.round(width*scale);
    h=canvas.height=Math.round(height*scale);
    g.bindTexture(T,tex);
    g.texImage2D(T,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
    g.bindRenderbuffer(g.RENDERBUFFER,depth);
    g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);
    g.bindFramebuffer(FB,fb);
    g.framebufferTexture2D(FB,g.COLOR_ATTACHMENT0,T,tex,0);
    g.framebufferRenderbuffer(FB,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth);
    if(g.checkFramebufferStatus(FB)!==g.FRAMEBUFFER_COMPLETE)throw Error('Incomplete sky framebuffer');
    g.viewport(0,0,w,h);
  }
  const cockpit=pipeline(S.fullVertex,S.combiner),panel=texture(3);
  g.activeTexture(g.TEXTURE2);
  const shade=pipeline(S.shadowVS,S.shadowFS);
  const shadowTarget=g.createFramebuffer(), shadowTex=texture(4);
  g.texImage2D(T,0,g.DEPTH_COMPONENT24,768,768,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
  g.texParameteri(T,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
  g.texParameteri(T,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
  // Bind the same map for raw blocker distances and hardware comparisons.
  const nearest=g.createSampler();
  g.samplerParameteri(nearest,g.TEXTURE_MIN_FILTER,g.NEAREST);
  g.samplerParameteri(nearest,g.TEXTURE_MAG_FILTER,g.NEAREST);
  g.activeTexture(g.TEXTURE5);g.bindTexture(T,shadowTex);g.bindSampler(5,nearest);
  g.activeTexture(g.TEXTURE2);
  g.bindFramebuffer(FB,shadowTarget);
  g.framebufferTexture2D(FB,g.DEPTH_ATTACHMENT,T,shadowTex,0);
  g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
  if(g.checkFramebufferStatus(FB)!==g.FRAMEBUFFER_COMPLETE)throw Error('Shadow target is incomplete');
  let shadow=null;
  const batch=g.createBuffer(),meshes=new Map();
  function attribute(slot,n,stride,offset,instance) {
    g.enableVertexAttribArray(slot);
    g.vertexAttribPointer(slot,n,g.FLOAT,false,4*stride,4*offset);
    g.vertexAttribDivisor(slot,instance);
  }
  function createMesh(mesh){
    const vao=g.createVertexArray();
    g.bindVertexArray(vao);
    g.bindBuffer(AB,g.createBuffer());
    g.bufferData(AB,mesh.vertices,g.STATIC_DRAW);
    attribute(0,3,12,0,0);attribute(1,3,12,3,0);attribute(2,3,12,6,0);
    attribute(3,1,12,9,0);attribute(4,2,12,10,0);
    g.bindBuffer(AB,batch);
    for(let i=0;i<5;i++)attribute(5+i,i===4?4:3,16,i*3,1);
    const group={vao,count:mesh.count,items:[]};
    meshes.set(mesh,group);
    return group;
  }
  const spriteVAO=g.createVertexArray();
  g.bindVertexArray(spriteVAO);g.bindBuffer(AB,batch);
  attribute(0,3,11,0,1);attribute(1,3,11,3,1);attribute(2,4,11,6,1);attribute(3,1,11,10,1);
  const clouds=[],lights=[],white=[1,1,1];
  let f,C,fx,fy;
  function begin(settings) {
    f=settings; C=f.camera;shadow=null;
    // Preserve angular size on the short axis. Portrait keeps extra vertical
    // field for the roll rather than cropping the action to a central strip.
    const a=w/h;
    fy=f.zoom*(a<1?Math.pow(a,.68):1);
    fx=fy/a;
  }
  function project(p){
    const q=sub(p,C[0]),z=dot(q,C[3]);
    return [fx*dot(q,C[1])/z,fy*dot(q,C[2])/z,z];
  }
  function put(mesh,frame=unit,tint=white,power=1) {
    const q=meshes.get(mesh)||createMesh(mesh);
    q.items.push(...frame[0],...frame[1],...frame[2],...frame[3],...tint,power);
  }
  function visible(p,r) {
    const q=sub(p,C[0]),z=dot(q,C[3]);
    return z>-r && Math.abs(dot(q,C[1]))*fx<z+r*(1+fx) && Math.abs(dot(q,C[2]))*fy<z+r*(1+fy);
  }
  function sprite(p,x,y,c,a,tile=2,angle=0,lightMode=tile===2){
    if(a<=.002||!visible(p,max(x,y)))return;
    const d=dot(sub(p,C[0]),C[3]);
    if(d<.2)return;
    const t=typeof c==='number'?rgb(c):c;
    (lightMode?lights:clouds).push([d,...p,x,y,angle,...t,a,tile]);
  }
  function use({p,u}){
    g.useProgram(p);
    g.uniform3fv(u.eye,C[0]);
    g.uniformMatrix3fv(u.camera,false,[...C[1],...C[2],...C[3]]);
    g.uniform2f(u.lens,fx,fy);
    for(const name of ['sun','zenith','horizon','daylight']) g.uniform3fv(u[name],f[name]);
    for(const name of ['ceiling','time','density'])g.uniform1f(u[name],f[name]);
  }
  function flush(list,mode){
    if(!list.length)return;
    const v=new Float32Array(list.length*11);
    let i=0;for(const a of list)for(let j=1;j<12;j++)v[i++]=a[j];
    g.bufferData(AB,v,g.STREAM_DRAW);
    g.blendFunc(g.SRC_ALPHA,mode);
    g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,list.length);
    list.length=0;
  }
  function endWorld(){
    g.bindFramebuffer(FB,fb);
    g.bindTexture(T,null);
    g.disable(g.DEPTH_TEST);g.bindVertexArray(null);
    use(sky);g.drawArrays(g.TRIANGLES,0,3);
    geometryPass();
  }
  function geometryPass(){
    g.enable(g.DEPTH_TEST);g.bindBuffer(AB,batch);
    if(shadow) {
      g.bindFramebuffer(FB,shadowTarget);
      g.viewport(0,0,768,768);
      g.clear(g.DEPTH_BUFFER_BIT);
      g.useProgram(shade.p);
      lightUniforms(shade.u);
      submitMeshes(false);
      g.bindFramebuffer(FB,fb);g.viewport(0,0,w,h);
    }
    g.clear(g.DEPTH_BUFFER_BIT);
    use(solid);lightUniforms(solid.u);submitMeshes(true);
    translucent();
  }
  function lightUniforms(u){
    g.uniform1f(u.span,shadow?.width||0);
    if(shadow) {
      g.uniformMatrix3fv(u.lightView,false,shadow.axes);
      g.uniform3fv(u.anchor,shadow.center);
    }
  }
  function shadowAt(center,width){
    const sun=look([0,0,0],[.72,-.48,1]);
    shadow={center,width,axes:[...sun[1],...sun[2],...sun[3]]};
  }
  function submitMeshes(drop) {
    for(const {vao,count,items} of meshes.values()) if(items.length){
      g.bindVertexArray(vao);g.bufferData(AB,new Float32Array(items),g.STREAM_DRAW);
      g.drawArraysInstanced(g.TRIANGLES,0,count,items.length/16);if(drop)items.length=0;
    }
  }
  function translucent(){
    g.enable(g.BLEND);g.depthMask(false);
    use(sprites);g.bindVertexArray(spriteVAO);
    flush(clouds.sort((a,b)=>b[0]-a[0]),g.ONE_MINUS_SRC_ALPHA);
    flush(lights,g.ONE);
    g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);
    g.bindVertexArray(null);
  }
  function foreground(painted) {
    // Hand, key and seat are close enough to need a fresh depth range.
    // Composite the instruments only while a physical prop crosses them.
    if (painted) {
      g.activeTexture(g.TEXTURE3);g.bindTexture(T,panel);
      g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,painted);
      g.activeTexture(g.TEXTURE2);
      g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
      g.useProgram(cockpit.p);g.drawArrays(g.TRIANGLES,0,3);g.disable(g.BLEND);
    }
    const light=C.slice(1).map(v=>dot(v,f.sun));
    C=rot([0,5000,0]);
    f={...f,sun:light,ceiling:20000,density:0};
    return fy*500*h/min(w,h);
  }
  function present(near){
    if(near)geometryPass();
    g.bindFramebuffer(FB,null);
    g.bindTexture(T,tex);
    g.useProgram(grade.p);g.uniform1f(grade.u.time,f.time);g.uniform4fv(grade.u.grade,f.grade);
    g.drawArrays(g.TRIANGLES,0,3);
  }
  return {begin,put,visible,sprite,project,resize,endWorld,foreground,shadowAt,present,range:p=>len(sub(p,C[0]))};
}
