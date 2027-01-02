// The reverse side of the ocean. A drydock is built around every cog, and
// the hunters launch from the teeth. The large gills drive the tides.
import {sin,cos,abs,tau,PI,sides,rand,rot,point,add,min} from './math.js';
import {model,group,box,strut,tube,loop,alloy,lamp,tiles} from './mesh.js';
import {beam} from './aircraft.js';
import {vessel} from './harbour.js';
const amber=0xffc461, rose=0xff3679, night=0x211941, shell=0x713858, brass=0xd5894b, ice=0x6effff;

const makeWheel=far=>model(()=>{
  // The wheel normal is +Z. Long-range silhouettes need gaps in the spokes.
  if(far){
    loop([0,0,0],121,14,shell,alloy,32);
    loop([0,0,-8],118,2,amber,lamp,32);
    loop([0,0,4],148,5,brass,alloy,32);
    for(let i=0;i<24;i++) group(rot([0,0,0],0,0,i*tau/24),()=>{
      box([0,137,0],[11,48,14],night,tiles);
      box([0,111,-9],[10,9,8],ice,lamp);
      if(i%2===0) box([0,165,-5],[19,26,24],shell,tiles);
    });
    return;
  }
  loop([0,0,0],121,14,shell,alloy,80);
  loop([0,0,-8],118,2,amber,lamp,80);
  loop([0,0,4],148,5,brass,alloy,80);
  loop([0,0,-4],146,.89,ice,lamp,80);
  for(let i=0;i<24;i++) group(rot([0,0,0],0,0,i*tau/24),()=>{
    box([0,138,0],[11,42,14],night,tiles);
    box([0,135,-9],[5,31,3.5],brass,alloy);
    box([0,111,-2],[10,14,18],brass,alloy);
    box([0,108,-12],[6,3,1.4],ice,lamp);
    strut([2,149,0],[24,121,0],3,3,brass,alloy);
    if(i%2===0) {
      box([0,161,-5],[19,26,24],shell,tiles);
      box([0,172,-11],[13,4,20],amber,lamp);
      box([0,175,-6],[22,4,26],night);
      tube([0,175,0],[0,195,0],6,brass,alloy,6,.2);
    }
  });
});
const wheel=makeWheel(false),farWheel=makeWheel(true);
const makeCrown=far=>model(()=>{
  tube([0,-120,0],[0,46,0],8,night,tiles,10,31);
  for(const [y,r,h,col] of [[-30,23,5,brass],[14,32,8,shell],[24,43,5,brass],[32,49,11,night],[39,46,2,ice],[48,54,9,shell],[59,38,14,brass],[76,30,28,night],[92,37,8,brass]]){
    tube([0,y-h/2,0],[0,y+h/2,0],r,col,col===ice?lamp:tiles,12,r*.93);
  }
  tube([0,82,0],[0,215,0],22,shell,alloy,10,.15);
  if(far)return;
  for(let j=0;j<10;j++)group(rot([0,0,0],j*tau/10),()=>{
    box([0,68,31],[6,31,8],shell);
    box([0,69,36],[3,17,1.6],amber,lamp);
    strut([0,22,40],[0,-62,12],4.6,4.6,brass);
    tube([0,49,45],[0,111,45],5,brass,alloy,6,.12);
    box([0,45,53],[11,3,1],rose,lamp);
  });
});
const crown=makeCrown(false),farCrown=makeCrown(true);
export function turbine(w,t,p,r,a=0,tilt=0) {
  if(!w.visible(p,r*210))return;
  const f=rot(p,a,tilt,.2*t,r);
  w.put(w.range(p)>r*1680?farWheel:wheel,f);
  for(let i=0;i<6;i++) {
    const q=i*tau/6;
    w.sprite(point(f,[116*cos(q),116*sin(q),-14]),55*r,55*r,ice,.32);
  }
}
export function wakeColumn(w,t,p,r,h,phase=0) {
  for(let j=0;j<18;j++){
    const a=j*1.91+phase+t*.37,q=r*(.51+.46*rand(j+23));
    const k=(rand(j+158)+t*.34)%1;
    const x=cos(a)*q,z=sin(a)*q;
    const u=add(p,[x,k*h,z]),v=add(p,[x*.89,min(1,k+.19)*h,z*.89]);
    beam(w,u,v,r*.033,j%3?0x42acde:0xc2ffff,.54);
    w.sprite(u,r*1.44,Math.abs(h)*.43,0x56c9ff,.14);
    w.sprite(add(p,[x,3,z]),r*1.84,r*.8,0x94ebff,.21,3,0,false);
  }
}
export function reversePort(w,f,light) {
  const t=f.time,z=f.camera[0][2],stride=440;
  for(let i=-1;i<=13;i++)for(const s of sides){
    const n=i*421+s*341,x=s*(367+300*rand(n)),j=i*stride;
    const p=[x,131+rand(n+1)*246,j];
    if(!w.visible(p,430))continue;
    const k=.6+rand(n+17)*1.6;
    w.put(w.range(p)>k*1270?farCrown:crown,rot(p,t*.08,0,s*.1,k));
    if(i%2===0)turbine(w,t*s,p,k,.6*s,PI/2-.16*sin(i));
    if(i%3===1)wakeColumn(w,t,p,46*k,-p[1],i);
    w.sprite(add(p,[0,81*k,-65*k]),246*k,151*k,rose,.29);
    for(let l=0;l<(light?2:4);l++){
      const q=[s*(705+rand(n+l+8)*1350),120+rand(n+l+5)*720,j+250*rand(n+l)];
      if(w.visible(q,520))w.put(farCrown,rot(q,l,.05,l%2?PI:.13,2.1));
      w.sprite(q,1400,610,0x8654bd,.44,l%2);
    }
  }
  // The queue of suspended freighters goes up through the lock.
  for(let i=0;i<10;i++){
    const a=i*tau/10+t*.24;
    const p=[494*cos(a),670+i*51,1110+488*sin(a)];
    vessel(w,p,-a,PI+.16*sin(t+i),t,.89);
  }
  for(let i=0;i<3;i++)turbine(w,t*(i%2?1:-1),[0,720+i*224,1110],3.6-i*.35,0,PI/2);
  for(let i=0;i<54;i++){
    const p=[(rand(i+37)-.5)*5400,1050+rand(i+86)*780,rand(115+i)*5600];
    w.sprite(p,1610,1180,0xee84bf,.45,1);
  }
  for(let i=0;i<210;i++){
    const p=[(rand(i)*2-1)*1700,630+rand(i+6)*1500,rand(600+i)*6000];
    w.sprite(p,10+rand(i+10)*40,8,0xf5edff,.74);
  }
}
