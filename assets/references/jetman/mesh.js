// Offline-style mesh construction, done once on opening the player.
// No library dependency. Coordinates and face colours stay in model space.
import {tau,cos,sin,rot,join,unit,look,point,dir,add,sub,lerp,mul,cross,norm,len} from './math.js';
export const paint=0, alloy=1, glass=2, lamp=3, windows=4, stone=5, deck=6, tiles=7, silk=8, flame=9;
export function rgb(hex) { return [16,8,0].map(n=>((hex>>n)&255)/255); }
let data, f;
export function model(build) {
  data=[]; f=unit; build();
  const mesh={vertices:new Float32Array(data), count:data.length/12};
  data=null;
  return mesh;
}
export function group(frame,build) { const prev=f; f=join(f,frame); build(); f=prev; }
function vertex(p,n,c,m,u,v) { data.push(...point(f,p),...dir(f,n),...c,m,u,v); }
export function face(points,col,m=0,uv=null,normals=null) {
  const c=rgb(col), a=points[0],normal=norm(cross(sub(points[1],a),sub(points[2],a)));
  const put=i=>vertex(points[i],normals?normals[i]:normal,c,m,uv?uv[i][0]:+(i===1||i===2),uv?uv[i][1]:+(i>1));
  for(let i=2;i<points.length;i++) { put(0);put(i-1);put(i); }
}
export function box(p,[w,h,d],c,m=0) {
  const [x,y,z]=p, pts=Array.from({length:8},(_,i)=>[x+w*((i&1)-.5),y+h*((i>>1&1)-.5),z+d*((i>>2)-.5)]);
  for(const ids of [[0,1,3,2],[5,4,6,7],[2,3,7,6],[4,5,1,0],[4,0,2,6],[1,5,7,3]])face(ids.map(i=>pts[i]),c,m);
}
// Plan view of a machined plate, with an optional milled rim.
export function plate(outline,y,h,col,m=0,inset=1) {
  const top=outline.map(([x,z])=>[x,y+h/2,z]);
  const base=top.map(([x,,z])=>[x,y-h/2,z]);
  if(inset!==1){
    const mid=mul(top.reduce((a,b)=>add(a,b)),1/top.length);
    top.forEach((p,i)=>top[i]=lerp(mid,p,inset));
  }
  face(top,col,m);face(base,col,m);
  top.forEach((v,i)=>{const j=(i+1)%top.length;face([v,top[j],base[j],base[i]],col,m);});
}
export function strut(a,b,w,h,col,m=0) { group(look(lerp(a,b,.5),b),()=>box([0,0,0],[w,h,len(sub(a,b))],col,m)); }
export function tube(a,b,r,c,m=0,n=10,r2=r,cap=true) {
  const frame=look(a,b),d=len(sub(b,a));
  const ring=(R,z)=>Array.from({length:n},(_,i)=>point(frame,[R*cos(i*tau/n),R*sin(i*tau/n),z]));
  const p=ring(r,0), q=ring(r2,d);
  const normals=p.map(x=>norm(add(sub(x,a),frame[3],(r-r2)*r/(d||1))));
  if(cap){face(p,c,m);face(q,c,m);}
  for(let i=0;i<n;i++){ const j=(i+1)%n; face([p[i],p[j],q[j],q[i]],c,m,null,[normals[i],normals[j],normals[j],normals[i]]); }
}
export function loop(center,r,rim,c,m=0,n=32,from=0,to=tau) {
  const at=i=>add(center,[r*cos(from+(to-from)*i/n),r*sin(from+(to-from)*i/n),0]);
  for(let i=0;i<n;i++)strut(at(i),at(i+1),rim,rim,c,m);
}
export function oval(center,r,c,m=0,n=14,rows=7) {
  const ring=i=>Array.from({length:n},(_,j)=>{
    const a=j*tau/n,b=(i/rows-.5)*Math.PI;
    const v=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
    return [add(center,v.map((x,l)=>x*r[l])),norm(v.map((x,l)=>x/r[l]))];
  });
  let last=ring(0);
  for(let i=1;i<=rows;i++){
    const next=ring(i);
    for(let j=0;j<n;j++){
      const k=(j+1)%n, q=[last[j],last[k],next[k],next[j]];
      face(q.map(p=>p[0]),c,m,null,q.map(p=>p[1]));
    }
    last=next;
  }
}
// A fuselage lofted through elliptical bulkheads.
export function hull(sections,col,m=0,n=12) {
  let prev;
  for(const [z,w,h,y=0] of sections) {
    const ring=Array.from({length:n},(_,i)=>[w*sin(i*tau/n),y+h*cos(i*tau/n),z]);
    if(prev) for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face([prev[i],prev[j],ring[j],ring[i]],col,m);
    }
    else face(ring,col,m);
    prev=ring;
  }
  face(prev,col,m);
}
