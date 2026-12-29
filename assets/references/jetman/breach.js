// The aperture starts edge thin. It peels away from the water, then hinges
// up over the bridge and spreads into the second sea in the sky shader.
import {sin,cos,PI,tau,sides,rot,join,size,ease,mix,point,abs,bell,pulse,rand,step,add} from './math.js';
import {box,model,group,tube,face,strut,alloy,tiles,loop,lamp} from './mesh.js';
import {leviathan,wakeColumn} from './mirror.js';
import {vessel} from './harbour.js';
import {beam} from './aircraft.js';

const teal=0x62f8fc, lilac=0x8a69ff, amber=0xffb555, deep=0x322447;
const port=model(()=>{
  for(let i=0;i<56;i++){
    const v=j=>[100*cos(tau*j/56),100*sin(tau*j/56),7];
    face([[0,0,7],v(i),v(i+1)],teal,12);
  }
  for(const [z,r,th,c,m] of [[1,101,3,teal,lamp],[0,106,6,deep,alloy],[-3,107,1,amber,lamp],[3,119,1.7,lilac,lamp]])loop([0,0,z],r,th,c,m,64);
});
const vane=model(()=>{
  box([0,112,0],[11,19,6],deep,tiles);
  box([0,112,-3.5],[7,13,2],0x926aa1,alloy);
  box([0,108,-5],[3,6,2],teal,lamp);
  strut([-4,116,-2],[10,128,-5],2.7,3,amber,alloy);
  strut([10,128,-5],[5,133,-6],1,1,teal,lamp);
});
export function breach(w,f) {
  const t=f.time;
  if(t<44||t>67)return;
  if(t<60){
    const opening=ease(t,44,48.4), iris=ease(t,46.5,51.8),hinge=ease(t,53,59.3);
    const span=opening*(522+104*iris+1018*ease(t,56.5,59.8));
    const h=.009+.68*iris+.31*hinge;
    const center=[0,410+110*iris,5020];
    const frame=size(rot(center,0,1.57*hinge,0,span*.01),1,h,.88);
    if(span>2){
      w.put(port,frame);
      for(let i=0;i<32;i++) {
        const a=tau*i/32+(i%2?1:-1)*(.46*(t-46)+.161*sin(t));
        const f1=join(frame,rot([0,0,i%2?0:6],0,0,a,i%2?1:1.08));
        w.put(vane,f1);
        const q=point(f1,[0,110,-5]);
        w.sprite(q,67*opening,58*opening,i%2?amber:teal,.66);
        if(i%2)for(let j=0;j<5;j++) {
          const d=(t*.47+j*.2+rand(i))%1;
          const q=point(f1,[0,106-19*d,-12-d*32]);
          w.sprite(q,18,42,teal,sin(d*PI)*.77);
        }
      }
    }
    w.sprite(center,span*2.8,64,teal,.8*(1-iris));
  }
  if(t>50){
    const u=t-50,b=ease(t,50,55.8);
    const p=[-124+11*u,357+39*cos(u*.68),5050-46*u];
    if(b>.001)leviathan(w,t,rot(p,PI-.25,.12,.19*sin(u),2.36*b),2.36*b);
  }
  for(let i=0;i<8;i++) {
    const pos=[(i%2?1:-1)*(139+rand(i+9)*319),0,4530+rand(i+64)*820];
    const rise=ease(t,47+i*.68,55+i*.71);
    if(rise>0){
      const y=rise*490;
      vessel(w,add(pos,[0,y,0]),.7*i,PI*rise,t,.83);
      if(rise<.98)wakeColumn(w,t,pos,26,y,i);
    }
  }
}

// A submerged, ribbed throat crosses the pilot, including the frame where
// the world switches charts. The ship and canopy stay in front of it.
const throat=model(()=>{
  function at(i,j) {
    const a=tau*i/52+.19*j,r=58+j*2.3+4*sin(a*5+j*.23);
    return [r*cos(a),r*sin(a),j*13];
  }
  for(let j=-4;j<22;j++)for(let i=0;i<52;i++)
    face([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],teal,13);
});
const rib=model(()=>{
  loop([0,0,0],55,1.4,deep,alloy,36);
  for(let i=0;i<12;i++)group(rot([0,0,0],0,0,tau*i/12),()=>{
    box([0,54,0],[9,4,6],deep,tiles);
    box([0,51.8,0],[7,.5,4],teal,lamp);
    box([0,54,-4],[2,3,1],amber,lamp);
  });
});
export function crossing(w,f){
  const t=f.time, dt=t-(t<125?106:146);
  if(abs(dt)>3.45)return;
  const u=pulse(dt,-3.45,-1.18,.54,2.87);
  if(u<.001)return;
  const frame=join(f.camera,rot([0,0,-dt*133],0,0,dt*.7));
  // The end opens from a narrow whirlpool to the entire next skyline.
  const k=1+8*(1-u);
  w.put(throat,size(frame,k,k,1));
  for(let j=0;j<7;j++){
    const q=join(frame,rot([0,0,35*j],0,0,j*.56+dt*.8,k*(.84+.079*j)));
    if(w.range(q[0])<390)w.put(rib,q);
  }
  for(let i=0;i<68;i++){
    const a=i*2.4+dt,r=25+rand(i)*32,z=3+((12+rand(i+20)-dt*.72)%1)*171;
    const p=point(f.camera,[r*cos(a),r*sin(a),z]);
    w.sprite(p,2,11,i%3?0xbcfaff:0x6cbcff,u*.79,3,-a+PI/2);
  }
}
