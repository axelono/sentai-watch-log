// Flight coordinates are in metres. +Z is down the runway. A frame holds an
// origin followed by three basis vectors. The same math places a screw, a wing,
// the carrier, the camera and the points in a contrail.
export const {sin,cos,sqrt,abs,PI,min,max,floor,exp,pow,hypot,atan2,asin} = Math;
export const tau = 2*PI, sides=[-1,1], o=[0,0,0], right=[1,0,0], up=[0,1,0], ahead=[0,0,1];
export const sat=x=>min(1,max(0,x)), mix=(a,b,t)=>a+(b-a)*t;
export const step=(x,a,b)=>sat((x-a)/(b-a));
export function ease(x,a,b) { const t=step(x,a,b); return t*t*(3-2*t); }
export const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
export const bell=(x,m,r)=>exp(-(((x-m)/r)**2));
export function rand(i) { let x=Math.imul(i ^ 0x7832341,0x7feb352d); x=Math.imul(x^(x>>>16),0x846ca68b);return ((x^(x>>>15))>>>0)/4294967296; }
export const add=([a,b,c],[x,y,z],s=1)=>[a+s*x,b+s*y,c+s*z];
export const sub=(a,b)=>add(a,b,-1);
export const mul=([a,b,c],s)=>[s*a,s*b,s*c];
export const dot=([a,b,c],[x,y,z])=>a*x+b*y+c*z;
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const len=v=>sqrt(dot(v,v)), norm=v=>mul(v,1/(len(v)||1)), lerp=(a,b,s)=>add(a,sub(b,a),s);
export function rot(p=o,yaw=0,pitch=0,roll=0,k=1) {
  const c=cos(yaw),s=sin(yaw), d=cos(pitch),h=sin(pitch), b=cos(roll)*k, a=sin(roll)*k;
  return [p,[c*b-s*h*a,d*a,-s*b-c*h*a],[-c*a-s*h*b,d*b,s*a-c*h*b],[s*d*k,h*k,c*d*k]];
}
export const unit=rot();
export const dir=(f,[x,y,z])=>[1,2,3].map((_,i)=>x*f[1][i]+y*f[2][i]+z*f[3][i]);
export const point=(f,v)=>add(f[0],dir(f,v));
export const join=(f,q)=>[point(f,q[0]),dir(f,q[1]),dir(f,q[2]),dir(f,q[3])];
export const size=(f,x,y,z)=>[f[0],mul(f[1],x),mul(f[2],y),mul(f[3],z)];
export function look(p,to,roll=0,k=1) {
  const [x,y,z]=sub(to,p);
  return rot(p,atan2(x,z),atan2(y,hypot(x,z)),roll,k);
}
// Cubic Hermite interpolation with tangents measured in seconds.
export function path(keys,t) {
  let i=0;
  while(i<keys.length-2 && t>keys[i+1][0]) ++i;
  const a=keys[i],b=keys[i+1],p=keys[max(i-1,0)],q=keys[min(keys.length-1,i+2)];
  const d=b[0]-a[0],s=step(t,a[0],b[0]);
  return a.slice(1).map((v,j)=>{
    const n=j+1,m0=d*(b[n]-p[n])/(b[0]-p[0]),m1=d*(q[n]-v)/(q[0]-a[0]);
    return mix(v,b[n],s*s*(3-2*s))+s*(1-s)*((1-s)*m0-s*m1);
  });
}
