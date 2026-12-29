import {PI,tau,cos,sin,rot,join,point,size,lerp,look,len,sub,rand} from '../jetman/math.js';
import {face,model,plate,box,group,lamp,alloy} from '../jetman/mesh.js';
export const ink=0x142135,coal=0x21364d,steel=0x7096a3,cream=0xfff4ce,gold=0xffb026,bronze=0xa75216;
export const red=0xe12927,green=0x12a557,blue=0x1477e2,white=0xf7f5ec,ice=0x56e9f7,rose=0xff3273;
export const home=rot([0,600,0]);
export const front=(path,z,d,c,m=0,inset=.96)=>group(rot([0,0,z],0,PI/2),()=>plate(path,0,d,c,m,inset));
export const ring=(x,y,z,r,th,c,m=alloy,n=24)=>{
  const pt=(a,k,d)=>[x+cos(a)*k,y+sin(a)*k,z+d];
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n;
    face([pt(a,r,0),pt(b,r,0),pt(b,r-th,0),pt(a,r-th,0)],c,m);
    face([pt(a,r,0),pt(b,r,0),pt(b,r,.52*th),pt(a,r,.52*th)],c,m);
    face([pt(a,r-th,0),pt(b,r-th,0),pt(b,r-th,.52*th),pt(a,r-th,.52*th)],bronze,m);
  }
};
export function cut([x,y,z],[w,h,d],c,m=0,b=.12){
  const a=w*.5,t=d*.5,s=Math.min(w,h,d)*b;
  plate([[-a+s,-t],[a-s,-t],[a,-t+s],[a,t-s],[a-s,t],[-a+s,t],[-a,t-s],[-a,-t+s]].map(([u,v])=>[x+u,z+v]),y,h,c,m,.94);
}
export const dot=model(()=>box([0,0,0],[1,1,1],white,lamp));
const bar=model(()=>box([0,0,0],[1,1,1],white,alloy));
const tile=model(()=>box([0,0,0],[1,1,1],white,5));
export const rgb=c=>[16,8,0].map(j=>((c>>j)&255)/255);
export function block(w,f,p,s,c,glow=false,rough=false){
  w.put(glow?dot:rough?tile:bar,size(join(f,rot(p)),...s),rgb(c),glow?.87:1);
}
export function line(w,a,b,r,c,glow=true){
  w.put(glow?dot:bar,size(look(lerp(a,b,.5),b),r,r,len(sub(b,a))),rgb(c));
}
export function sparks(w,f,t,n=54,c=gold,r=10){
  if(t<=0||t>2)return;
  for(let i=0;i<n;i++){
    const a=i*2.4,t1=t*(.6+rand(i)*.7);
    const p=[cos(a)*r*t1,r*(t1*(.5+rand(i)*1.1)-t1*t1*.77),sin(a)*r*t1];
    const u=r*.075*(1-t/2);
    block(w,join(f,rot(p,a+t,t*6,i)),[0,0,0],[u,1.5*u,u],i%3?c:cream,true);
    if(i%4===0)w.sprite(point(f,p),u*4,u*4,c,1-t*.5);
  }
}
