// All panels use the same 1024 × 576 gate. Shapes are in local drawing units.
// Random marks are indexed by stroke number so a backwards scrub retraces them.
export let c;
export const paper = ctx => { c = ctx; };
export const {sin, cos, PI, abs, min, max, pow} = Math, tau = 2*PI;
export const sides = [-1, 1], ink = '#09172e', ice = '#bfffff', gold = '#ffb33d';
export const mix = (a,b,k) => a+(b-a)*k;
export const clamp = x => max(0,min(1,x));
export function ease(t,a,b) {
  const u=clamp((t-a)/(b-a));
  return u*u*(3-2*u);
}
export const pulse = (t,a,b,d,e) => ease(t,a,b)*(1-ease(t,d,e));
export const frac = x => x-Math.floor(x);
export const rand = n => frac(sin(n*317.271+4)*7134.413);
export function at(x,y,s=1,a=0,sy=s) {
  c.save(); c.translate(x,y); c.rotate(a); c.scale(s,sy);
}
export function back() {c.restore();}
export function fade(opacity) {c.save();c.globalAlpha*=clamp(opacity);}
export function grad(y,h,...colours) {
  const g=c.createLinearGradient(0,y,0,h);
  colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v));return g;
}
export function rect(x,y,w,h,col) {c.fillStyle=col;c.fillRect(x,y,w,h);}
export function path(p,fill,stroke,w=1) {
  const d=typeof p==='string'?new Path2D(p):p;
  if(fill){c.fillStyle=fill;c.fill(d);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(d);}
  return d;
}
export function line(col,w,x,y,...coords) {
  c.strokeStyle=col;c.lineWidth=w;
  c.beginPath();c.moveTo(x,y);
  for(let j=0;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1]);
  c.stroke();
}
export function oval(x,y,r,fill,ry=r,stroke,w=1) {
  const p=new Path2D();p.ellipse(x,y,r,ry,0,0,tau);
  return path(p,fill,stroke,w);
}
export function glow(x,y,r,col,ratio=1) {
  at(x,y,1,0,ratio);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,col);g.addColorStop(.35,col+'60');g.addColorStop(1,col+'00');
  rect(-r,-r,r*2,r*2,g);back();
}
export function shine(x,y,r,col=ice){
  glow(x,y,r,col);glow(x,y,r*2,col,.062);
  oval(x,y,r*.14,'#fff');
}
export function type(t,x,y,size,col,align='center') {
  c.fillStyle=col;c.font='bold '+size+'px monospace';c.textAlign=align;c.fillText(t,x,y);
}
