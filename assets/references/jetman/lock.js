// The tide lock is a working piece of the port. Its two balanced halves
// carry cargo on trunnions. One distinctive safety tooth comes away.
import {sin,cos,rand,PI,tau,sides,rot,add,join,size,point,lerp,ease,min} from './math.js';
import {model,group,box,strut,tube,alloy,lamp,tiles} from './mesh.js';
import {bird,beam} from './aircraft.js';
import {turbine,wakeColumn} from './mirror.js';
import {vessel} from './harbour.js';

// The axle projects 44 m out of the drum. A hit at the drum centre
// buries both the attacker and the detonation inside solid bronze.
export const axleFace=[0,217,2954], axleStrike=136.94;
const dark=0x25162c,red=0xb32421, yellow=0xffc030, bronze=0xa8624c;
export const tooth=model(()=>{
  box([0,0,0],[31,5.7,5.5],dark,tiles);
  box([0,.4,0],[29.5,5.1,5.9],red,tiles);
  for(const s of sides){
    for(let j=-1;j<=1;j++){
      strut([j*2.56-1.3,-2.42,s*3],[j*2.56+1.3,2.81,s*3],1.4,.34,yellow,lamp);
      box([j*2.56,2.88,0],[1.42,.28,6],yellow,lamp);
    }
    for(let j=0;j<3;j++)box([s*(6+j*3.7),0,0],[.6,6,6.18],dark,alloy);
    tube([s*11,0,-3.41],[s*11,0,3.41],1.61,bronze,alloy,12);
    tube([s*11,0,-3.5],[s*11,0,3.5],.9,dark,alloy,8);
    box([s*15,0,0],[1,6,6],bronze);
  }
});
const half=model(()=>{
  for(let i=0;i<22;i++){
    const a=PI*i/22;
    const v=(r,j,z)=>[r*cos(a+PI*j/22),r*sin(a+PI*j/22),z];
    for(const [r,w,col] of [[140,22,dark],[133,8,bronze],[124,2,0x59cced],[156,3,yellow],[179,6,bronze],[41,14,bronze],[27,2,0xff7050]]){
      strut(v(r,0,-8),v(r,1,-8),w,w,col,w===2?lamp:alloy);
    }
    group(rot([0,0,0],0,0,a+PI/44),()=>{
      box([166,0,0],[58,11,15],dark,tiles);
      box([179,0,-8],[25,9,4],bronze,alloy);
      box([143,0,-20],[12,6,3],0x71dcff,lamp);
      if(i%4===2) {
        strut([32,0,0],[144,0,-2],13,14,dark,tiles);
        strut([45,5,-9],[131,0,-15],4,4,bronze,alloy);
        strut([81,0,1],[125,33,1],4,4,yellow);
        for(let j=0;j<5;j++)box([62+j*9,0,-11],[2,9,2],0xd3e5dd,alloy);
      }
    });
  }
});
const hub=model(()=>{
  tube([0,0,-31],[0,0,66],31,dark,tiles,24);
  for(const [z,r,c] of [[-34,29,bronze],[-37,26,red],[-39,21,dark],[-41,13,yellow],[-43,11,0xcc2b24],[-44,6,0xfda98c]])
    tube([0,0,z],[0,0,z+4],r,c,c===yellow?lamp:alloy,20);
  for(let i=0;i<12;i++)group(rot([0,0,0],0,0,i*tau/12),()=>box([0,25,-38],[4,3,3],yellow,lamp));
});
function boom(w,t,p) {
  if(t<0||t>4)return;
  for(let j=0;j<34;j++){
    const v=[cos(j*2.4),sin(j*2.4),-.85+rand(841+j)],d=t*(22+94*rand(j+191));
    const a=add(p,v,d); a[1]-=12*t*t;
    const size=11+rand(j+87)*24;
    w.sprite(a,size*3,size*2,0x361b31,.6*(1-t/4),1);
    w.sprite(a,size*2,size*2,0xff6621,1-ease(t,.71,2.79));
    beam(w,a,add(a,v,7),.89,0xffb63a,1-t/4);
  }
  w.sprite(p,164,133,0xffebbc,1-ease(t,.04,.69));
  w.sprite(p,560,380,0xff7733,1-ease(t,.02,1.85));
  w.sprite(p,790,18,0xffed89,1-ease(t,0,.7));
}
// This side of the lock, through the surf, and forward into the mirror insert.
export function looseTooth(w,f) {
  const t=f.time;
  if(t>=149.9)return;
  const pass=ease(t,148.29,149.94), arc=ease(t,144,148.55);
  const p=point(f.camera,[-64+63*arc,39-31*arc+9*pass,214-128*arc-89*pass]);
  w.put(tooth,rot(p,.23+.78*pass,2.8*arc,1.02+5.2*arc-.33*pass));
  for(let j=0;j<9;j++)w.sprite(add(p,[rand(j)*12,0,rand(j+34)*38]),4,3,0xff9a3d,.42);
}
function rotatingLock(w,f){
  const t=f.time,p=[0,217,3000];
  const spin=1.59+(min(t,137.7)-137.7)*.32;
  const tear=ease(t,137.55,141.8);
  for(const s of sides) {
    const frame=rot(add(p,[s*420*tear,39*tear,150*tear*s]),.31*s*tear,-.56*tear,spin+(s===1?PI:0)+s*tear*1.23,1.21);
    w.put(half,frame);
    for(const a of [.41,1.77,2.35]){
      const q=point(frame,[202*cos(a),202*sin(a),0]);
      vessel(w,q,1.49,PI+s*tear*1.37,t,.43);
      if(w.visible(q,40))w.sprite(q,38,8,yellow,.5);
    }
  }
  const rig=rot(p,0,0,spin);
  if(t<137.65)w.put(hub,rig);
  boom(w,t-axleStrike,axleFace);
  if(t<137.7) {
    const pin=join(rig,rot([0,56,-38],0,0,PI/2,2.3));
    w.put(tooth,pin);
  }else {
    const k=ease(t,137.7,143.88),z=point(f.camera,[-64,39,214]);
    const q=lerp([-56,216,2962],z,k);
    q[1]+=61*sin(PI*k);
    w.put(tooth,rot(q,.23*k,4.2*sin(PI*k),PI+3.14+7.3*k,2.3-1.3*k));
  }
  if(tear>0)for(const side of sides) {
    for(let i=0;i<6;i++){
      const q=[side*(66+i*28),0,3021+i*15];
      wakeColumn(w,t,q,53*tear,630*tear,i);
      w.sprite(add(q,[0,193,0]),271,602,0x94deff,.31*tear,1,0,false);
    }
  }
}
export function escapement(w,f) {
  const t=f.time;
  rotatingLock(w,f);
  if(t>=125)return;
  // The near turnstile closes the right lane and leaves a left opening.
  for(const s of sides) {
    const q=[s*95,207,1626];
    turbine(w,(t-114)*s*1.45,q,.55);
  }
  const cut=ease(t,110,115.92),bank=ease(t,114.04,118.11);
  vessel(w,[464-369*cut,195+39*(1-cut),1561],1.48,PI+.24*(1-cut),t,.84);
  if(t<=119){
    const p=point(f.camera,[-18+43*cut-166*bank,7-3*cut+46*bank,143-82*cut-113*bank]);
    bird(w,1,rot(p,.14-bank*1.21,.29*bank,-.26+1.52*bank),1.22);
    for(let j=0;j<16;j++)w.sprite(add(p,[-5+j*.19,1+j*.21,-5-j]),1+j*.31,1+j*.21,0x453447,.46-j*.022,0,0,false);
  }
  if(t<110)vessel(w,[166-49*(t-101),357,623],1.61,PI+.21*sin(t),t,1.38);
}
