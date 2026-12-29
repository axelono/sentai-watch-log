// The reverse side of the ocean. A drydock is built around every cog, and
// the hunters launch from the teeth. The large gills drive the tides.
import {sin,cos,abs,exp,tau,PI,sides,rand,rot,join,point,look,size,add,mul,lerp,min,max,mix,ease,step,pulse} from './math.js';
import {model,group,box,plate,strut,tube,oval,loop,face,hull,alloy,glass,lamp,tiles,rgb} from './mesh.js';
import {beam,hunter} from './aircraft.js';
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
const abyssWing=model(()=>{
  plate([[0,15],[74,22],[93,-3],[52,-26],[0,-21]],0,9,night,tiles,.89);
  plate([[0,19],[72,27],[99,6],[37,8],[0,12]],1,7,brass,alloy,.91);
  for(let j=0;j<9;j++) {
    const x=j*9.3,y=4-j*.14;
    const z=-76+3*j+13*cos(j*.68);
    plate([[x,12],[x+8,11],[x+27,z],[x+11,z+12]],y,4.4,shell,alloy,.9);
    for(const k of sides)strut([x+2,y+k*2.38,5],[x+20,y+k*2.38,z+14],1.2,.48,j%3?rose:amber,lamp);
    face([[x,2,12],[x+1,0,12],[x+18,1,z-14]],ice,lamp);
  }
});
const abyssBody=model(()=>{
  hull([[-69,3,3],[-28,19,9],[4,31,13],[21,24,9],[39,2,1]],night,tiles,18);
  for(const s of sides){
    strut([s*26,0,18],[s*11,0,39],6,5,brass,alloy);
    strut([s*24,-2,23],[s*9,-2,38],1.7,2,rose,lamp);
    for(let j=0;j<6;j++){
      const x=s*(18-j*2.2);
      strut([x,-4,16-j*7],[x*1.54,-17,9-j*9],2.36,3.2,brass,alloy);
    }
  }
  oval([0,-5,21],[14,9,12],rose,glass,16,10);
  loop([0,-5,31],7.8,1.4,rose,lamp,26);
  oval([0,-5,33],[4.5,5.4,2.7],amber,lamp);
});
export function leviathan(w,t,f,k=1,flare=1) {
  w.put(abyssBody,f);
  for(const s of sides){
    const open=sin(t*1.28)*.3+.13;
    w.put(abyssWing,join(f,size(rot([s*17,1,-1],0,.07,open*s),s,1,1)));
    let last=point(f,[s*3,0,-38]);
    for(let j=1;j<=16;j++){
      const p=point(f,[s*(3+j*.68)+sin(j*.6-t*3)*j*.5,cos(j*.44-t*2)*j*.43,-38-j*7]);
      beam(w,last,p,(3-j*.15)*k,s===1?rose:ice,.8);
      last=p;
    }
  }
  const eye=point(f,[0,-5,37]);
  w.sprite(eye,k*59,k*59,rose,.94*flare);
  w.sprite(eye,k*139,k*2,amber,flare*.8);
}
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
    const p=[494*cos(a),720+i*51,2140+488*sin(a)];
    vessel(w,p,-a,PI+.16*sin(t+i),t,.89);
  }
  for(let i=0;i<3;i++)turbine(w,t*(i%2?1:-1),[0,730+i*224,2140],3.6-i*.35,0,PI/2);
  for(let i=0;i<3;i++)turbine(w,t*(i%2?-1:1),[0,228,920+310*i],1.23,0,.18*sin(i+t));
  turbine(w,-t,[0,294,4110],1.45);
  for(let i=0;i<54;i++){
    const p=[(rand(i+37)-.5)*5400,1050+rand(i+86)*780,rand(115+i)*5600];
    w.sprite(p,1610,1180,0xee84bf,.45,1);
  }
  for(let i=0;i<210;i++){
    const p=[(rand(i)*2-1)*1700,630+rand(i+6)*1500,rand(600+i)*6000];
    w.sprite(p,10+rand(i+10)*40,8,0xf5edff,.74);
  }
  // The last dock opens out into a well of daylight.
  const dist=4110-z;
  if(dist>0&&dist<2100){
    w.sprite([0,294,4116],1800,1800,0x5d9fff,.28);
    w.sprite([0,294,4116],316,316,0xd4ecff,.16+.84*ease(t,142,146),3);
  }
}
