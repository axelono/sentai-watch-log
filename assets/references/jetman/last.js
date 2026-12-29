import {sin,cos,exp,PI,tau,abs,sides,rand,lerp,step,ease,pulse,bell,min,max,mix,rot,point,join,look,size,path,add,sub,mul} from './math.js';
import {model,box,tube,oval,plate,strut,alloy,tiles,lamp} from './mesh.js';
import {beam,bird,hunter} from './aircraft.js';
import {port,vessel} from './harbour.js';
import {turbine,leviathan,wakeColumn} from './mirror.js';
import {guard,pose,colossus,base,metres,root} from './giant.js';

const jumpSeat=model(()=>{
  box([0,0,0],[.69,1.62,.34],0x141a28,tiles);
  box([0,-.54,-.23],[.67,.22,.57],0x303f55);
  for(const s of sides) {
    box([s*.31,.04,.04],[.107,1.92,.14],0xffb14c,alloy);
    tube([s*.22,-.56,.17],[s*.22,.18,.17],.13,0x657f94,alloy);
    strut([s*.16,-.37,-.34],[s*.18,-.42,-.81],.16,.16,0x2c3749);
    strut([s*.18,-.42,-.81],[s*.19,-.93,-.9],.18,.19,0x22263e);
  }
  oval([0,.036,-.32],[.29,.44,.24],0xd62428);
  oval([0,.566,-.31],[.21,.24,.205],0xf2f4f6);
  oval([0,.583,-.42],[.198,.138,.136],0x151722,2);
});

const bailout=[
  [146,0,236,11000,0,.09,0,1.26],[149,27,246,11344,.14,.02,.49,1.43],
  [151,65,238,11584,.18,.01,-.42,1.51],[153,102,269,11820,.09,.39,-.47,1.26],
  [155,104,334,12044,-.12,.13,-.4,1.45],[157,48,400,12230,-.37,-.08,-.71,1.38],
  [159,-14,431,12444,-.17,-.16,-1.64,1.27],[161,-36,410,12660,.02,-.23,-2.91,1.28],
  [163,-78,357,12843,.19,-.36,-5.1,1.42],[165,-58,290,13045,.19,-.26,-6.1,1.28],
  [167,-40,256,13232,.13,-.45,-tau,1.33]];
const head=[
  [166,.07,-.38,1.31],[167.44,-.12,-1.03,1.24],[169,.12,.29,1.28],
  [171,.28,.53,1.67],[173,.43,.62,1.52],[176,.08,.23,1.48],
  [180,.05,.042,2.38],[183,.13,.079,2.87],[185,.63,.1,1.99],
  [188,.55,.053,2.56],[191,.33,.084,1.53],[195,.41,.13,1.37],
  [198,.42,.26,1.18],[201,.14,.97,1.13],[203,-.14,1.13,1.32],
  [206,-.48,.7,1.36],[209,-.93,.43,1.71],[212,-1.77,.094,1.51],
  [216,-2.94,.038,1.51],[218,-3.11,.3,1.47],[221,-3.13,.23,1.78],[227,-3.09,.14,1.81],[236,-3.1,.05,1.84]];
function escape(t){return path(bailout,t);}
export function rescueCamera(t,portrait) {
  const rig=pose(t);
  const q=escape(t);
  let [x,y,z,yaw,pitch,bank,zoom]=q;
  let at=[x,y,z];
  if(t>=153.1 && t<156.5) {
    // Only external cut. The ejection seat drifts towards the lens while
    // the pilot's aircraft continues along its old trajectory.
    const a=t-153.1;
    const seat=add(at,[-3,1,2]);
    const cp=add(seat,[-7*cos(a*1.42),-1+2.3*sin(a*2),3+sin(a*.92)*5]);
    return {rig,camera:look(cp,add(seat,[0,-a*.15,0]),.29-a*.21),bank:.29-a*.21,zoom:1.42,head:0,tilt:0};
  }
  if(t>165){
    const k=ease(t,165,167.33), arm=point(rig.seat,[0,19+6*bell(t,168,.5)+8*ease(t,169,174),-4]);
    at=lerp(at,arm,k);
    at[1]+=31*bell(t,166.18,.61);  // clear the raised fingertips before settling
    const [turn,ang,lens]=path(head,t);
    const impact=bell(t,167.55,.54);
    yaw=mix(yaw,turn,k);
    pitch=mix(pitch,ang,k)+.042*impact*sin(t*27);
    zoom=mix(zoom,lens*(portrait?.91:1),k);
    bank=mix(bank,-tau+.08*sin(t*1.6)*pulse(t,167,170,210,214),k);
    bank+=.061*impact*sin(t*28)+.076*bell(t,200,.65)*sin(t*21);
  }
  return {rig,camera:rot(at,yaw,pitch,bank),bank,zoom,head:.11*sin(t),tilt:pitch};
}

// The first, small deployment is a rehearsal for the lock. Both pilots carry
// one folded guard out of the well on an independent intercept course.
export function brakes(w,f) {
  const t=f.time, demo=pulse(t,31.1,32.37,33.3,34.65);
  if(!demo && (t<137||t>152.25))return;
  const deploy=demo||ease(t,137.3,139.9), lost=ease(t,140.35,141.83);
  const carry=ease(t,141.74,144.6), release=ease(t,148,151.43);
  const camera=f.camera;
  for(const s of sides){
    const scale=.033+.032*lost;
    const x1=(f.portrait?2.08:3.96)*s;
    const attached=[x1*(1.43-.43*deploy),-.94-(1-deploy)*1.75,4.8];
    const lifted=[s*(5.1+5.7*carry+26*release),2.51+7.3*carry+23*release,17+18*carry+86*release];
    const p=lerp(attached,lifted,lost);
    const r=join(camera,rot(p,s*.55*(1-lost),-.21-(1-deploy)*.88,s*(.24+tau*lost),scale));
    w.put(guard,size(r,-s,1,1));
    if(!lost) {
      beam(w,point(camera,[s*5,-2.9,3.75]),r[0],.16,0x849eb1,.52);
      w.sprite(point(r,[0,-7,-9]),1.9,.43,0x7afaff,.45);
    }
    if(t>140.63) {
      const u=ease(t,140.63,141.88);
      const mount=add(lifted,[s*42*(1-u),2.05,-24*(1-u)]);
      const flat=1-ease(t,141.7,142.9);
      const jet=join(camera,rot(mount,-s*.26*flat,.09*flat,-s*(.66*flat+release*1.42),.51));
      bird(w,s===1?1:2,jet,1.21,.51);
      if(u===1)beam(w,jet[0],r[0],.072,0xc6ffff);
    }
  }
}
function lock(w,t,rig,s) {
  const end=s===-1?181.6:187.6;
  const u=t-end,travel=ease(u,-8,0);
  const socket=point(rig.core,[s*38,221,-30]);
  const start=add(socket,[s*170,60,-124]);
  const pos=lerp(start,socket,travel);
  pos[1]+=32*sin(travel*PI);
  const q=ease(u,-3,-.18);
  const deploy=ease(t,192.3,196.6)-.9*ease(t,205,212);
  const angle=s*(-.71*(1-q)+.22*deploy);
  const hinge=join(rig.core,rot([s*47,222,-30],0,0,-s*deploy*.31));
  if(u>=-10&&u<5) {
    const d=ease(u,-2.7,5);
    const jet=add(pos,[s*147*d,4+55*d,-6+181*d]);
    bird(w,s<0?2:1,rot(jet,s*.85*(1-2*travel),.48*d,-s*(.37+.5*sin(u)),1.23),1.17,1.23);
    if(u<-2.6)beam(w,jet,pos,.42,0xbaffff);
  }
  if(u>=-9) {
    const frame=rot(pos,rig.twist+angle,0,-s*.19*(1-q),mix(.084,.65,q));
    w.put(guard,size(frame,-s,1,1));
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
    const u=t-215.3-i*1.21;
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
export function rescue(w,f){
  const t=f.time;
  port(w,f,f.light);
  if(t<169) {
    if(t>153.1&&t<156.5){
      const [x,y,z]=escape(t);
      const p=[x-3,y+1,z+2];
      w.put(jumpSeat,rot(p,1.65*(t-153.1),-.45,t*2.6));
      w.sprite(add(p,[0,-.43,-.3]),3,2,0xff8632,.85);
      const a=t-153.1;
      bird(w,0,rot([x+3*a,y-2-5*a,z+12*a],.16,-.18,-a*1.17),.23);
    }
    for(const s of sides){
      const u=t-156-s*.39;
      if(u<0||u>9)continue;
      const p=[s*(25+8*sin(u*1.8))-32,398-13*u,12151+u*155];
      bird(w,s===1?3:4,rot(p,.1,-.086,s*u*1.44),1.54);
    }
  }
  for(const s of sides) {
    const p=add(base,[s*65,0,-11]);
    wakeColumn(w,t,p,40,19+85*bell(t,199,1)+26*bell(t,167.7,1.1),s);
  }
  colossus(w,t,f.rig);
  if(t<154)brakes(w,f);
  for(const s of sides)lock(w,t,f.rig,s);
  // The spindle above the robot spins up with an orbit of ships. When the
  // vanes come out, the rotor brakes but the ray carries on past it.
  const wheel=add(base,[0,468,-91]);
  if(t<211){
    const spin=t<194?t:194+2.3*(1-exp(-(t-194)/2.3));
    const rise=ease(t,201,210);
    turbine(w,spin*1.7,add(wheel,[0,1940*rise,0]),1.6,0,PI/2);
    for(let j=0;j<8;j++){
      const a=spin*.31+j*tau/8;
      const p=add(wheel,[287*cos(a),-45+41*cos(a*.76)+41*rise,264*sin(a)]);
      vessel(w,p,-a,PI*(1-rise),t,.58);
    }
    const q=t-199;
    const p=add(base,[-135-81*q,384-72*bell(t,198,2)+6*q,-201+88*sin(t*.57)]);
    leviathan(w,t,rot(p,-PI/2,.21+.51*ease(t,198,205),.5*cos(t*1.42)+q*.55*ease(t,198,204),1.62),1.62);
  }
  const rain=pulse(t,200.1,202,207,214);
  if(rain>0) {
    for(let i=0;i<18;i++){
      const a=5.22*i,r=226+rand(i+671)*290;
      const q=add(base,[cos(a)*r,0,sin(a)*r-69]);
      if(w.visible(add(q,[0,245,0]),272))wakeColumn(w,-t*1.7,q,55*rain,510*rain,i);
    }
    for(let j=0;j<85;j++){
      const p=add(f.camera[0],[(rand(j+68)-.5)*200,127*((rand(j+91)+500-t*1.14)%1-.5),-115+rand(49*j)*292]);
      if(w.visible(p,13))beam(w,p,add(p,[.74,9,0]),.074*rain,0xc6eeff);
    }
  }
  returnFleet(w,t);
}
