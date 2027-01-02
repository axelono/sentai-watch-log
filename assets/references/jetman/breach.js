// The aperture starts edge thin. It peels away from the water, then hinges
// up over the bridge and spreads into the second sea in the sky shader.
import {sin,cos,PI,tau,sides,rot,join,size,ease,point,abs,pulse,rand,add} from './math.js';
import {box,model,group,face,strut,alloy,tiles,loop,lamp} from './mesh.js';
import {turbine,wakeColumn} from './mirror.js';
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
  if(t<26||t>55)return;
  // Let the bow and its vanes sink into the overhead sea as the pilot
  // looks down again. No cut from a fully visible rotor to clear sky.
  const drawUp=ease(t,50.2,54);
  const centre=[171,435+243*drawUp,12906];
  const tension=pulse(t,28,36.6,41,45);
  if(tension)for(const s of sides){
    const foot=[304+s*152,190,13394];
    for(let j=0;j<19;j++){
      const a=j/19;
      const p=[171+s*545*a,435-29*sin(a*PI),12906];
      const q=foot.map((v,k)=>v+(p[k]-v)*a);
      w.sprite(q,69,44,teal,tension*.41);
      beam(w,q,add(q,[s*19,12,-22]),1.26,teal,tension);
    }
  }
  if(t>=34&&t<54){
    const opening=ease(t,34,38.92),iris=ease(t,37.88,45.84),hinge=ease(t,46,53.16);
    const span=opening*(551+71*iris+1040*hinge);
    const frame=size(rot(centre,0,1.57*hinge,0,span*.01),1,.009+.61*iris+.38*hinge,.88);
    if(span>2){
      w.put(port,frame);
      for(let i=0;i<32;i++) {
        const a=tau*i/32+(i%2?1:-1)*(.46*(t-46)+.161*sin(t));
        const f1=join(frame,rot([0,0,i%2?0:6],0,0,a,i%2?1:1.08));
        w.put(vane,f1);
        const q=point(f1,[0,110,-5]);
        w.sprite(q,67*opening,58*opening,i%2?amber:teal,.66);
      }
    }
    w.sprite(centre,span*2.8,64,teal,.8*(1-iris));
    if(iris>.02)turbine(w,t*1.81,[149,431+287*drawUp,12803],1.19*iris,0,hinge*PI/2);
  }
  if(t>38)for(let i=0;i<6;i++){
    const pos=[182+(i%2?1:-1)*(151+rand(i+9)*190),0,12580+rand(i+64)*367];
    const rise=ease(t,38+i*.66,47+i*.71);
    const y=rise*505+138*ease(t,51.8,55);
    vessel(w,add(pos,[0,y,0]),.7*i,PI*rise,t,.71);
    if(rise>0&&rise<.98)wakeColumn(w,t,pos,26,y,i);
  }
  if(t>43&&t<54){
    const k=ease(t,43,53.9);
    vessel(w,[-220+862*k,494,12484],1.66,PI+.14*sin(t),t,1.21);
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
  const t=f.time, dt=t-(t<125?99:144);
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
