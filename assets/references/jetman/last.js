import {sin,cos,PI,tau,sides,rand,lerp,step,ease,pulse,bell,min,max,mix,rot,point,join,look,size,path,add,sub,len} from './math.js';
import {model,box,tube,oval,strut,alloy,tiles} from './mesh.js';
import {beam,bird} from './aircraft.js';
import {port,vessel} from './harbour.js';
import {wakeColumn} from './mirror.js';
import {guard,blade,pose,colossus,base,metres} from './giant.js';
import {controls,pickup,docking,outside,backInSeat} from './controls.js';
import {looseTooth} from './lock.js';
import {blast} from './flight.js';

const jumpSeat=model(()=>{
  box([0,0,0],[.69,1.62,.34],0x141a28,tiles);
  box([0,-.54,-.23],[.67,.22,.57],0x303f55);
  for(const s of sides) {
    box([s*.31,.04,.04],[.107,1.92,.14],0xffb14c,alloy);
    tube([s*.22,-.56,.17],[s*.22,.18,.17],.13,0x657f94,alloy);
    strut([s*.26,.31,-.34],[s*.31,-.07,-.47],.167,.14,0xd62428);
    strut([s*.31,-.07,-.47],[s*.07,-.27,-.59],.139,.14,0xf2f4f6);
    tube([s*.21,-.37,-.56],[s*.21,.28,-.46],.042,0x1d2936,alloy,6);
    strut([s*.16,-.37,-.34],[s*.18,-.42,-.81],.16,.16,0x2c3749);
    strut([s*.18,-.42,-.81],[s*.19,-.93,-.9],.18,.19,0x22263e);
  }
  oval([0,.036,-.32],[.29,.44,.24],0xd62428);
  oval([0,.566,-.31],[.21,.24,.205],0xf2f4f6);
  oval([0,.583,-.42],[.198,.138,.136],0x151722,2);
});

// The seat clears the doomed descent line just after the pilot pulls.
// Both points remain in the same harbour coordinates through the cut.
const approach=[
 [144,-44,197,11460,.03,.01,.025,1.31],
 [146,-40,191,11639,.12,.02,.04,1.72],
 [148,-32,188,11823,-.14,-.02,.06,1.98],
 [150,-46,181,11996,.03,-.04,.014,1.66],
 [151.7,-50,167,12139,.21,-.08,-.084,1.56],
 [154,-72,126,12331,.15,-.01,-.14,1.42],
 [156,-87,96,12500,-.17,.017,-.106,1.46],
 [158,-94,71,12669,-.1,.053,.016,1.49],
 [160,-101,50,12838,.14,.052,.16,1.56],
 [161.6,-105,41,12959,.13,.11,.2,1.41],
 [162,-106,43,12982,-.21,.15,.47,1.29],
 [162.42,-106,62,13006,-.31,.12,.52,1.32],
 [164,-85,212,13069,-.66,.07,.07,1.36],
 [166,-64,352,13106,-1.22,-.08,-.17,1.17],
 [167.7,-42,346,13141,-.66,.11,-.57,1.22],
 [169,-38,310,13174,.21,.17,-.71,1.24],
 [171,-47,251,13210,.04,.17,-.85,1.26]];
const eyes=[
 [169,.17,-.71,1.24],[170.85,.14,-.98,1.22],[171.6,.11,-1.19,1.22],
 [173,.22,-.37,1.36],[175,.22,-.22,1.83],[177.56,.266,-.074,2.47],
 [179,.83,.04,2.14],[181.64,.686,-.073,2.51],[183,.49,-.115,1.73],
 [186,.41,-.22,1.26],[188.9,.67,-.91,1.55],[191,.49,-.46,1.08],
 [194.9,.073,-.39,1.14],[198.4,.08,.06,1.19],[200,.34,.32,1.15],
 [202,.26,1.18,1.26],[204,-.45,1.05,1.18],[207,-1.19,.49,1.17],
 [211,-2.03,.12,1.41],[215,-2.94,.038,1.47],[218,-3.11,.035,1.47],
 [221,-3.14,-.06,1.46],[225,-3.11,.012,1.59],[236,-3.1,.05,1.84]];
const flightAt=t=>path(approach,t);
// A single speed ramp for both bodies, the exhaust and the camera. Give
// the eye time to separate the helmet from the red fuselage, then spend
// the back half of the shot on the distance opening up between them.
function separation(t) {
  const u=step(t,outside,backInSeat);
  return outside+(backInSeat-outside)*(.0625*u+.9375*u*u*u);
}
const splash=164.36;
function chute(t){
  return flightAt(t).slice(0,3);
}
function wreck(t){
  const d=t-outside;
  return [-106-6*d,38-9*d-3*d*d,12986+77*d];
}
export function rescueCamera(t,portrait){
  const rig=pose(t),state=controls(t);
  const [x,y,z,roll,heading,view,lens]=flightAt(t);
  const impact=bell(t,171.48,.37),wave=bell(t,194.55,.69);
  const jolt=state.shock+impact*.49+wave*.31;
  let at=[x,y,z],yaw=heading,pitch=view,zoom=lens,bank=roll;
  if(t>=outside&&t<backInSeat){
    const clock=separation(t),u=t-outside;
    const q=chute(clock),jet=wreck(min(clock,splash));
    const wide=ease(u,.35,3.65);
    const track=lerp(q,jet,.28+.19*wide);
    const dist=3.46+len(sub(q,jet))*(portrait?.99:.86);
    const swing=.25+1.5*wide;
    const cp=add(track,[cos(swing)*dist,(.07+.41*wide)*dist,-sin(swing)*dist]);
    const roll=.09-u*.083;
    return {rig,state,camera:look(cp,track,roll),bank:roll,zoom:1.34,head:0,tilt:0};
  }
  if(t>=169){
    const settle=ease(t,169,171.55);
    const rider=point(rig.seat,[0,20+18*ease(t,171.36,174),-3+17*ease(t,172,175)]);
    at=lerp(at,rider,settle);
    const [pan,tilt,k]=path(eyes,t);
    yaw=pan;pitch=tilt;zoom=k*(portrait?.89:1);
    bank=roll*(1-settle)+.37*state.asymmetric+.034*sin(t*1.63)*pulse(t,170,173,210,215);
  }
  const tremor=.044*jolt;
  const camera=rot(at,yaw+tremor*sin(t*27),pitch+tremor*sin(t*32),bank+tremor*sin(t*19));
  return {rig,state,camera,bank,jolt,zoom,head:.05*sin(t),tilt:pitch};
}

// Departure from the mirrors and the flight to the sockets use the same
// colour, hinge, hook and missing vent. The carriers peel up after release.
function handoff(w,f) {
  const {camera:C,time:t,state}=f;
  for(const s of sides){
    const lift=state.release(s);
    const meet=pulse(t,144.6,146.1,149.63,152.4);
    if(meet>0) {
      const k=ease(t,144.4,152.2);
      const p=lerp(metres([s*42,217,-64]),point(C,[s*52,24,-205]),k);
      bird(w,s===1?4:2,rot(p,PI+.14*s,.16,.7*s*sin(k*4),1.4),1,1.4);
    }
    if(lift<=0)continue;
    const age=t-pickup(s);
    const fly=ease(age,2.35,4.83);
    const offset=f.portrait?10.6:15.8;
    const p=point(C,[s*(10+(offset-10)*lift+72*fly),4+2*lift+105*fly,-12+(f.portrait?52:41)*lift+109*fly]);
    const carrier=rot(p,s*.15,.1+.7*fly,-s*(.16+.7*fly),.89);
    const hook=point(carrier,[0,-4.29,0]);
    blade(w,rot(hook,-s*.26,.46*(1-lift),-s*.13,.092),s);
    w.sprite(hook,4.22,1.27,s<0?0xffb742:0x87eeff,.47+bell(age,1.31,.28));
    beam(w,point(carrier,[0,-.38,0]),hook,.15,0xfbb132,.82);
    bird(w,s<0?2:4,carrier,1.08,.89);
  }
}
function lock(w,t,rig,s) {
  const u=t-docking(s),travel=ease(u,-5.5,0);
  const socket=point(rig.core,[s*38,221,-30]);
  const start=add(socket,[s*182,48,-43]);
  const pos=lerp(start,socket,travel);
  pos[1]+=25*sin(travel*PI);
  const q=ease(u,-2.88,-.13);
  const deploy=controls(t).flaps(s);
  const angle=s*(-.69*(1-q)+.24*deploy);
  const hinge=join(rig.core,rot([s*47,222,-30],0,0,-s*deploy*.31));
  if(u>=-6&&u<4.11) {
    const d=ease(u,-.13,4.06);
    const jet=add(pos,[s*151*d,5+17*q+134*d,-4-86*d]);
    const m=rot(jet,s*.92*(1-2*travel),.14+.85*d,-s*(.27+.4*sin(u)),1.14);
    bird(w,s<0?2:4,m,1.26,1.14);
    if(u<.62)beam(w,point(m,[0,-1,0]),lerp(pos,jet,ease(u,.04,.62)),.32,0xdda54b,.72);
  }
  if(u>=-6) {
    const frame=join(rig.core,rot([0,0,0],angle,0,-s*.2*(1-q),mix(.13,1,q)));
    frame[0]=pos;
    blade(w,frame,s);
    if(u>-.5&&u<1.7) {
      const k=bell(u,.09,.36);
      w.sprite(add(socket,[0,0,-7]),89,36,0xffb551,.84*k);
      for(let i=0;i<24;i++){
        const a=tau*rand(i+81),d=max(0,u);
        const v=[cos(a),sin(a)-d*.81,-.4],m=add(socket,v,7+25*d);
        beam(w,m,add(m,v,3.7),.36,0xffad42,1-step(d,.18,1.52));
      }
    }
    if(u>-.5&&u<1.37)for(let j=0;j<36;j++){
      const a=tau*rand(j),d=max(.03,u+.07);
      const p=add(socket,[cos(a)*(7+d*23),sin(a)*(7+d*23)-d*d*11,-9-d*10]);
      w.sprite(p,5,1.9,j%2?0xffad42:0xffde8a,.88*(1-ease(u,.035,1.4)),3,a,true);
    }
    // Nested leaves translate on the real hip hinge. A row of five fine
    // locking lights follows each leaf out from the bearing.
    if(deploy>0) for(let i=0;i<5;i++) {
      const k=ease(deploy,.06*i,.63+i*.09);
      const p=[s*(i+1)*29*k,-i*5*k,10+i*6];
      const leaf=join(hinge,rot(p,s*.44*k,-.21*k,s*k*(i*.29-.52)));
      const anchor=point(hinge,[0,0,6+i*6]);
      beam(w,anchor,leaf[0],1.36,0x839aaa,.48);
      w.sprite(point(leaf,[0,-11,-8]),21,3,0x84f9ff,k);
      w.put(guard,size(leaf,-s*(1-.07*i),1+.67*k,1));
      const pin=point(leaf,[0,-12,-9]);
      w.sprite(pin,46,14,0x4bddff,k*.85);
    }
  }
}
function returnFleet(w,t) {
  if(t<205)return;
  // Split the falling wall of water and regroup into a missing-centre V.
  for(const s of sides)for(let i=0;i<2;i++){
    const u=t-216.9-i*1.21;
    const d=step(u,0,13),z=13210-69*u;
    const p=[-68+s*(23+25*i+u*(4.2+i*4.1)),198+18*i+76*sin(d*1.43),z+19*i];
    const frame=rot(p,PI-s*.058,.086,s*(.46-.43*d));
    bird(w,i*2+(s===1?1:2),frame,1.5);
    const trail=point(frame,[0,0,-5]);
    if(u>0){
      for(let j=0;j<48;j++){
        const a=add(trail,[-s*j*(.38+.33*i),-j*.59,j*6]);
        const c=i?(s===1?0xffeffc:0xd8aafe):(s===1?0xffbd52:0x46b8ff);
        w.sprite(a,5+j*.31,4+j*.29,c,.72*(1-j/48)*ease(u,j*.095,j*.095+.3),3,0,false);
      }
    }
  }
}

// The water falls against the open leaves and shears sideways. Each blade
// redirects its half of the flow, leaving a still channel around the boat.
function spill(w,f) {
  const {time:t,rig,state}=f;
  if(t<179||t>=214)return;
  const intensity=pulse(t,179,185,203,213);
  const fall=ease(t,179,184);
  const shelter=ease(t,191,195);
  for(const s of sides) {
    const flap=state.flaps(s);
    const joint=point(rig.core,[s*53,225,-32]);
    const n=f.light?6:10;
    for(let j=0;j<n;j++){
      const a=j/n;
      const side=s*(13+79*a);
      const end=add(joint,[side*flap,-17*flap,a*17-9]);
      const bottom=mix(510,end[1],fall);
      if(j%2===0)wakeColumn(w,t,[end[0],bottom,end[2]+13],13,529-bottom,j);
      if(!flap)continue;
      function stream(k) {
        return add(end,[s*flap*(133+27*a)*k,68*flap*k*(1-k)-end[1]*k*k,-57*k+11*sin(k*3.9+j)]);
      }
      for(let i=0;i<12;i++) {
        const k=(i+(t*2.23+rand(j))%1)/12;
        const p=stream(k);
        if(!w.visible(p,42))continue;
        const col=j%3?0x77eaff:0xecffff;
        w.sprite(p,57,32,col,.39*flap,3,.37*s,false);
        if(j%2===0)beam(w,p,stream(k+.08),1.53,col,flap*.77);
        const mist=add(p,[0,rand(i*17+j)*41*k,0]);
        w.sprite(mist,8,6,col,flap*.72);
      }
    }
    for(let j=0;j<5;j++) {
      const q=add(base,[s*(128+j*36+39*shelter),0,-86+j*9]);
      const surge=bell(t,s<0?186:194.3,1.29);
      wakeColumn(w,t,q,34,(48+89*surge)*intensity,j);
      if(flap)for(let i=0;i<18;i++){
        const d=i/18;
        const foam=add(q,[s*d*83,4+d*12*sin(PI*d),-d*(109+j*12)]);
        w.sprite(foam,31,17,0xccf5ff,flap*(1-d)*.61,3,.18*s,false);
      }
    }
  }
  const rain=pulse(t,199,202,207,214);
  if(rain) {
    for(let i=0;i<18;i++){
      const a=5.22*i,r=226+rand(i+671)*290;
      const q=add(base,[cos(a)*r,0,sin(a)*r-69]);
      if(w.visible(add(q,[0,245,0]),272))wakeColumn(w,t*1.7,q,55*rain,510*rain,i);
    }
    for(let j=0;j<85;j++){
      const p=add(f.camera[0],[(rand(j+68)-.5)*200,127*((rand(j+91)+500-t*1.14)%1-.5),-115+rand(49*j)*292]);
      if(w.visible(p,13))beam(w,p,add(p,[.74,9,0]),.074*rain,0xc6eeff);
    }
  }
}
export function rescue(w,f){
  const t=f.time;
  port(w,f,f.light);
  if(t<outside) {
    looseTooth(w,f);
    handoff(w,f);
    if(t>152) {
      const k=ease(t,152,155.5),climb=ease(t,155.4,160.25);
      const p=point(f.camera,[-128+119*k+19*climb,11+6*k+66*climb,69+31*k+21*climb]);
      bird(w,1,rot(p,.37,.5,-.74+.85*k),1.37);
      for(let j=0;j<32;j++){
        const a=j/32;
        w.sprite(add(p,[-93*a,-52*a,-75*a]),3+6*a,2+6*a,0x65dfff,(1-a)*.68,3,0,false);
      }
    }
  }
  if(t>=outside&&t<backInSeat){
    const clock=separation(t),a=clock-outside;
    const p=chute(clock);
    const chair=rot(p,-2.21-.41*a,.07-.34*ease(a,.12,.79),-.21+a*1.26,1.12);
    w.put(jumpSeat,chair);
    const plume=1-ease(a,1.37,3.54);
    for(let j=1;j<=40;j++){
      const d=j/40;
      const smoke=chute(clock-min(.74,a)*d);
      const p=add(smoke,[sin(j*2.36)*d*.76,-1-4.3*d,-.72*d]);
      const size=.72+4.2*d+2*a;
      w.sprite(p,size,size*1.8,0xfcedda,plume*(1-d)*.45,3,0,false);
    }
    for(const side of sides){
      const tip=point(chair,[.24*side,-.82,.12]);
      w.sprite(tip,2+3*a,3+5*a,0xff9a29,plume);
      w.sprite(tip,1+2*a,1.5+2*a,0xffefc6,plume);
    }
    if(clock<splash) {
      const q=wreck(clock);
      const jet=rot(q,-.09,-.29,-.38-a*1.7);
      bird(w,0,jet,.29);
      for(const s of sides){
        const fire=point(jet,[s*1.89,1.35,-4.21]);
        w.sprite(fire,2.41,1.12,0xff771b,.77);
        for(let j=0;j<9;j++){
          const k=(a*1.7+rand(j+24))%1;
          const spark=add(fire,[s*rand(j),2*rand(j+95),-11],k);
          beam(w,spark,add(spark,[0,.04,-.55]),.028,0xffb450,1-k);
        }
      }
      for(let i=0;i<42;i++) {
        const along=i*.025;
        const v=add(wreck(clock-along),[0,.45,-6]);
        w.sprite(v,1+i*.27,2+i*.29,0x453647,.64,0,0,false);
        if(i<9)w.sprite(v,6,3,0xff5725,.83-i*.09);
      }
    } else {
      blast(w,clock-splash,wreck(splash),1.38,true);
      wakeColumn(w,clock,wreck(splash),27,95*ease(clock,splash,splash+.55));
    }
  }
  if(t>=166&&t<=171.8)for(const s of sides){
    const k=t-166-s*.27;
    const p=point(f.camera,[s*(23+k*11),22-7*k,127-41*k]);
    bird(w,s===1?3:1,rot(p,.13,-.37,s*k*1.4),1.48);
  }
  for(const s of sides) {
    const p=add(base,[s*64,0,-11]);
    wakeColumn(w,t,p,38,12+86*bell(t,194,2)+26*bell(t,171.6,1.1),s);
  }
  colossus(w,t,f.rig);
  for(const s of sides)lock(w,t,f.rig,s);
  spill(w,f);
  const e=ease(t,192,216);
  const skiff=[-5-56*e,1+.54*sin(t*2.2)+5*bell(t,187,1.2),13290-573*e];
  vessel(w,skiff,PI+.15*sin(t*.47),.23*bell(t,186.7,2)+.05*sin(t),t,2.04,true);
  returnFleet(w,t);
}
