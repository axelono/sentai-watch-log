import {breach} from './breach.js';
// Flight plan. The pilot only leaves the seat after the air brakes separate.
// The upper sea's crossing and the exit from the lock hide two changes of frame.
import {sin,cos,exp,rand,sides,PI,tau,abs,min,max,hypot,step,ease,lerp,mix,bell,pulse,path,rot,look,point,join,sub,add,mul,norm} from './math.js';
import {bird,beam,hunter,bar} from './aircraft.js';
import {port,vessel,runway} from './harbour.js';
import {leviathan,reversePort,wakeColumn} from './mirror.js';

export const passage=106,returnTime=146;
const course=[
  // T, cross-track, altitude, bank, head yaw, pitch, lens
  [0,0,86,0,0,0,1.58],[14,0,86,0,0,0,1.58],[20,0,86,0,0,0,1.43],[22,0,86,0,0,.012,1.42],
  [24,-1,99,.1,0,.064,1.49],[26,-13,104,.34,-.11,-.09,1.47],[29,-40,40,-.17,.08,-.165,1.46],
  [31,-28,19,-.19,.16,-.08,1.55],[32.6,-15,10,.05,.32,-.04,1.68],[33.45,-13,10,.22,.85,-.13,1.7],
  [35,-19,28,.41,.19,.16,1.43],[38,-37,149,-.24,-.11,.21,1.61],
  [41,-10,219,-.18,-.34,.09,1.58],[44,0,236,.22,.32,.05,1.76],[47,0,194,.05,0,.11,1.38],
  [50,2,126,.14,0,.19,1.55],[52,-12,123,-.12,.02,.18,1.5],
  [56,-4,177,-.11,.09,.47,1.36],[58,3,169,.05,.08,.59,1.24],[61,12,204,-.16,-.13,.24,1.46],
  [64,31,181,-.19,-.13,.08,1.48],[67,23,171,.44,-.06,-.12,1.64],
  [70,-26,130,.42,-.29,-.12,1.6],[72,-72,89,-.23,-.06,-.04,1.58],
  [75,-26,68,-.61,.38,-.09,1.55],[78,74,72,-.32,.17,-.06,1.57],
  [81,84,31,.48,-.29,-.135,1.34],[83.3,12,19,.21,-.085,.005,1.36],[85,-20,37,-.1,.14,.29,1.43],
  [88,14,181,-.37,.11,.45,1.46],[90,32,289,-1.04,.16,.31,1.49],[92,38,336,-2.46,.04,.15,1.45],
  [94,17,376,-PI,-.05,.09,1.53],[96.6,0,407,-PI-.14,-.17,.04,1.39],[99,-11,442,-PI+.22,.21,.165,1.5],
  [101,0,487,-PI,.21,.08,1.51],[102.6,12,506,-PI,.34,.038,1.78],[104,20,509,-PI,0,.073,1.53],
  [106,0,525,-PI,.06,.16,1.34]];
const other=[
  [106,0,9,0,0,.12,1.32],[108,1,19,.06,0,.17,1.34],[111,-8,71,.14,-.13,.28,1.54],
  [114,-26,176,-.36,.17,.22,1.36],[116,0,226,-.12,.07,.02,1.25],[119,14,222,.63,-.09,0,1.22],
  [122,-13,226,-.53,.02,.09,1.29],[124.6,11,249,0,.14,.44,1.48],
  [126.5,9,267,.33,.13,1.02,1.26],[127.8,0,276,.34,.12,1.38,1.28],[129,-8,287,.25,-.08,.91,1.34],
  [131,-35,274,.12,-.19,.18,1.52],[134,-44,217,-.68,.11,-.12,1.42],[137,31,168,-.29,.29,.023,1.58],
  [139,63,173,.22,-.08,.06,1.58],[140.5,54,188,.58,-.23,.1,1.44],
  [142,14,214,.27,-.075,.18,1.38],[144,-4,271,-.13,.04,.15,1.32],[146,0,294,.02,0,0,1.24]];
export function position(t) {
  let [x,y,bank,yaw,pitch,zoom]=path(t<passage?course:other,t);
  const z=t<16?0:t<24?7*(t-16)**2:t<passage?448+(t-24)*112:(t-108)*108;
  if(t<22)y=86;
  return {x,y,z,bank,yaw,pitch,zoom};
}
export function flightCamera(t,portrait) {
  const q=position(t);
  const jolt=bell(t,73.52,.21)+.76*bell(t,135.13,.24);
  const shake=.052*jolt+.0012+.0035*pulse(t,16,20,24,26)+.012*bell(t,56,1.5)+.008*bell(t,83.3,.8)+.022*bell(t,140.5,.82)+.012*bell(t,106,1.3);
  const head=portrait?.84:1;
  const at=[q.x,q.y,q.z];
  const bank=q.bank+shake*sin(t*29);
  const vertical = -.13*pulse(t,51,54,59,62)+.36*pulse(t,91,94,97,100)+.79*bell(t,97.07,1.11)+.135*pulse(t,100,102,103.55,104.9);
  const camera=rot(at,q.yaw*head+shake*sin(t*37),q.pitch+vertical+shake*sin(31*t),bank);
  return {camera,bank,jolt,zoom:q.zoom,head:q.yaw*head,tilt:q.pitch};
}

export function blast(w,t,p,k=1,water=false){
  if(t<0||t>2.9)return;
  const heat=exp(-t*3.7);
  w.sprite(p,91*k,94*k,water?0x9defff:0xff6b1b,.92*heat);
  w.sprite(p,174*k,3*k,0xffcc64,.87*heat);
  for(let i=0;i<18;i++){
    const a=i*2.4,d=k*(1-exp(-t*3)),q=add(p,[cos(a)*27*d,(rand(i+99)-.43)*34*d-k*7*t*t,sin(a)*23*d]);
    beam(w,q,add(q,[cos(a)*6,rand(i+99)*4-4*t,sin(a)*6],k),k*.43,water?0xb7ffff:0xffbe52,1-step(t,.25,1.85));
    const size=(5+11*t)*k;
    if(i%2)w.sprite(q,size*2,size,water?0x9fdce9:0x483945,1-step(t,.17,2.9),i%2);
    if(!water)w.sprite(q,size*1.8,size*1.8,0xff5307,exp(-t*1.72));
  }
}
function leader(t,i) {
  const {x,y,z,bank}=position(t),s=i%2?1:-1;
  const v=i<=2?0:1, launch=[0,11.76,12.53,13.53,14.4][i];
  const progress=step(t,launch,launch+7);
  const a=ease(t,23,38), formation=pulse(t,32,38,46,51);
  const u=t-launch,alt=max(0,u-5);
  const altitude=86+154*ease(alt,0,11);
  const px=s*(11.8+.82*v), pz=13+19*(1-v)+8*min(5.8,max(0,u))**2+92.8*max(0,u-5.8);

  const pos=[x+s*(18+23*v+5*sin(t*.6+i)),y+6+6*v+sin(t*1.3+i)*3,z+86+18*v-48*formation+v*10];
  return rot(lerp([px+max(0,alt-.95)*5*s,altitude,pz],pos,a),a*.1*s,.26*progress*(1-a)+a*.058*cos(t*1.1+i),s*progress*.7*(1-a)+.4*sin(t*1.34+i)*a+bank*.24);
}
function wingPass(w,t,start,end,s,i,y=5){
  const q=position(t),a=step(t,start,end);
  if(!a||a===1)return;
  const d=mix(-36,472,a),b=sin(a*PI);
  const f=rot([q.x+s*(14+48*a),q.y+y+21*b,q.z+d],s*.08,.21*cos(a*PI),-s*a*3.9);
  bird(w,i,f,1.37);
}
// One blue wingman, one pursuer. The attacker stays in the pilot's
// field of view when banking. Its two gun ports cue the return fire.
function target(t) {
  const c=flightCamera(t,false).camera;
  const close=bell(t,73,2.1),final=ease(t,76.4,80.5);
  return point(c,[15*sin((t-62)*1.05)*(1-.65*final)-19*bell(t,68.38,1.15)+86*(1-ease(t,61.2,64)),
    6+4*cos(t*1.34)+2*close+4*final,76+6*sin(t*1.94)-31*close-28*final-29*bell(t,68.33,1.1)]);
}
function blue(t) {
  const a=ease(t,64.6,69.4),fall=ease(t,68.7,71.7);
  return join(flightCamera(t,false).camera,rot([-27+49*a+49*fall,
    9+6*sin(t*1.76)-9*a-25*fall,111-47*a-82*fall],.2*a,.1-.52*fall,.46*cos(t*2)+3*fall));
}
function bolt(w,t,start,from,to,c,duration=.39,r=.39) {
  const u=(t-start)/duration;
  if(u<0||u>=1)return;
  const p=lerp(from,to,u);
  beam(w,p,lerp(from,to,min(u+.24,1)),r,c);
  w.sprite(p,r*13,r*13,c,.9);
}
function burst(w,t,start,p,s,k=1) {
  const d=t-start;
  if(d<0||d>1.02)return;
  w.sprite(p,15*k,14*k,0xff801b,1-ease(d,0,.29));
  for(let i=0;i<19;i++){
    const q=add(p,[(rand(i)-.46)*16*s,rand(i+41)*11-4,-6-54*rand(i+52)],d*k);
    if(w.range(q)<1.8)continue;
    beam(w,q,add(q,[s*.45,rand(i)-.45,-1.4],k),.11*k,0xffad3e,1-d);
    w.sprite(q,1.1*k,1.5*k,0xff6327,1-d);
  }
}
function skirmish(w,f) {
  const t=f.time,[x,y,z]=f.camera[0];
  if(t<58||t>99)return;
  for(let i=0;i<4;i++){
    const a=t-58.3-i*.88,s=i%2?1:-1;
    if(a<0||a>5.36)continue;
    const p=[s*(240-41*a)+x,462-49*a+37*sin(i),z+839-181*a];
    hunter(w,rot(p,PI-.2*s,-.27,PI+.29*a,1.8),1.65);
    w.sprite(p,69,34,0xff2759,.47);
  }
  if(t>58&&t<72.4) {
    const ship=blue(t), hit=point(ship,[-3,0,-3]);
    ship[0][0]-=240*(1-ease(t,58,62.7));
    bird(w,1,ship,1.35);
    if(t>=68.68) {
      burst(w,t,68.68,hit,-1,1.34);
      for(let i=0;i<30;i++) {
        const a=i*.033;
        if(t-a<68.68)continue;
        const p=point(blue(t-a),[-3+1.2*sin(i+t*11),.4+a*9,-5]);
        w.sprite(p,3+9*a,4+9*a,i<5?0xff6416:0x504350,.91-a*.8,i<5?2:0,i,false);
      }
    }
  }
  if(t>=61.2&&t<82.1){
    const q=target(t), turn=pulse(t,69.6,71.7,74.2,76.2);
    const adversary=join(f.camera,rot([0,0,0],turn*PI,.06*cos(t*2),.45*sin(t*2)+turn*tau,1.33));
    adversary[0]=q;
    hunter(w,adversary,1.36);
    f.lock=w.project(q);
    const cyan=0x7ffaff,red=0xff2356;
    const charge=bell(t,68.01,.4)+bell(t,72.88,.56);
    for(const s of sides) {
      const muzzle=point(adversary,[s*8,.5,7]);
      w.sprite(muzzle,11,10,red,charge);
      for(let j=0;j<3;j++) {
        const h=68.68-(2-j)*.31;
        bolt(w,t,h-.44,muzzle,point(blue(t),[s*3+4*(2-j),8*(2-j),-2]),red,.44,.97);
      }
      for(let j=0;j<4;j++){
        const h=71.85+j*.41;
        bolt(w,t,h,muzzle,point(f.camera,[s*(j===3?1.56:5),j===3?.42:2.36-j,2.2]),red,.44,.119);
      }
    }
    if(t>73.51&&t<73.97)burst(w,t,73.51,point(f.camera,[-2,.39,4.9]),-1,.104);
    // First pass glances off the rotating wings. The blue pilot returns
    // after the break, firing into the open flank on our second pass.
    for(const start of [65.1,65.44,65.78,69.42,69.76,70.1,76.52,76.84,77.16,79.7,80.1,80.5,81.72]) {
      if(t<start||t>start+.91)continue;
      for(const s of sides) {
        const p=point(adversary,[s*(start<81?5:.6),0,1.5]);
        bolt(w,t,start,point(f.camera,[s*3,-.66,4.7]),p,cyan,.38,.26);
        if(s>0&&start<81)burst(w,t,start+.38,p,s,.64);
      }
    }
  }
  if(t>79&&t<84.7) {
      const a=ease(t,79,82.1);
      const climb=ease(t,82,84.7);
      const p=point(f.camera,[-103+88*a-66*climb,6+7*a+53*climb,41-6*a+8*climb]);
      bird(w,1,join(rot(p),rot([0,0,0],.52,.2,-.7+1.53*a)),1.5);
      bolt(w,t,81.53,p,target(t),0x7ffaff,.57,.44);
  }
  if(t>=82.1&&t<84.9) {
    const p=target(82.1),u=t-82.1;
    blast(w,u,add(p,[0,18*u,61*u]),1.22);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      const d=add(p,[cos(a)*(5+u*37),sin(a)*(3+u*31)-23*u*u,u*54]);
      beam(w,d,add(d,[3*cos(a+u*11),3*sin(a+u*11),1]),.61,0xff8534);
      w.sprite(d,7,8,0xff7137,1-u);
    }
  }
  if(t>85&&t<98)for(let j=0;j<5;j++){
    const age=t-86-j*1.57;
    if(age<0||age>4.5)continue;
    const p=[x+(j%2?1:-1)*(21+8*age),y+97-20*age,z+560-166*age];
    hunter(w,rot(p,3.04,-.34,PI+.9*age));
  }
}
function otherSide(w,f){
  const {time:t}=f,[x,y,z]=f.camera[0];
  reversePort(w,f,f.light);
  if(t<122) {
    for(let j=0;j<4;j++){
      const a=t-111-j*2.1,s=j%2?1:-1;
      if(a<0)continue;
      const k=ease(a,0,3);
      const p=[s*(117-92*k),224+64*cos(a*1.5)*(1-k),905+j*311+3*max(0,a-2)**3];
      hunter(w,rot(p,-s*(1-k)*1.15,0,.5*sin(a*2)));
    }
  }
  if(t>113&&t<132) {
    vessel(w,[22,237+min(470,max(0,t-119)**2*8),1590+51*(t-120)],.21,t*.2,t,1.31,true);
    for(let j=0;j<2;j++)wingPass(w,t,116+2*j,125+3*j,j===0?-1:1,1+j);
  }
  if(t>121) {
    const q=[97*sin(t*.35),671-16*(t-126),2970+69*(t-126)];
    leviathan(w,t,rot(q,.3,.07,.31*sin(t*.57),2.1),2.1);
  }
  if(t>129){
    for(let j=0;j<6;j++) {
      const a=t-129-j*.74,s=j%2?1:-1;
      if(a<=0||a>8)continue;
      const p=[s*(348-43*a),220+28*sin(t*1.64+j),z+681-a*107];
      hunter(w,rot(p,PI+s*.47,-.13,a*2.3));
      if(a>2.8)bolt(w,t,132+j*.74,p,[x+8*s,y-5,z+12],0xff347c,.38,.32);
    }
    // An incoming salvo scorches the canopy and forces the brake turn.
    if(t>130&&t<138.9){
      const u=ease(t,130,134.1);
      const p=point(f.camera,[145*(1-u)-9*sin(2*t),7+4*sin(t*3),94-47*u+79*ease(t,135,138)]);
      const h=rot(p,PI,-.28,-t*.75,1.63);
      if(t<136.79){hunter(w,h,1.5);f.lock=w.project(p);}
      for(const s of sides)for(const start of [133.3,134,134.72,135.65]){
        bolt(w,t,start,point(h,[s*5,0,4]),point(f.camera,[s*1.4,.31,2.1]),0xff2679,.41,.13);
      }
      if(t>135&&t<135.61)burst(w,t,135.13,point(f.camera,[2,.39,4.9]),1,.1);
      if(t>136.2) {
        for(const s of sides)bolt(w,t,136.3,point(f.camera,[s*3,-1,6]),p,0x60fff7,.49,.44);
        if(t>136.79)blast(w,t-136.79,p,.91);
      }
    }
    // Air-brake reversal. Two pursuers overtake on either side and collide.
    for(const s of sides){
      const a=t-138.7;
      if(a>0&&a<3.6){
        const p=[x+s*(36-10*a),y+9+7*sin(a*2.4),z-88+54*a];
        hunter(w,rot(p,-s*.18,.06,-s*.93*a));
      }
    }
    blast(w,t-142.3,[8,204,3811],2.68);
  }
}

export function flight(w,f) {
  const t=f.time;
  if(t>=passage){otherSide(w,f);return;}
  if(t<25)runway(w,t);
  port(w,f,f.light);
  if(t<57.1)for(let i=1;i<=4;i++) {
    const u=ease(t,45+i,53+i);
    const frame=leader(t,i);
    frame[0]=add(frame[0],[(i%2?1:-1)*230*u,303*u,110*u]);
    bird(w,i,frame,.17+1.02*ease(t,9+i,12+i));
    const a=pulse(t,25,28,47,49);
    if(a>0)for(const s of sides){
      const wing=[8,8.6,9.6,9,10.2][i];
      for(let j=0;j<12;j++){
        const p=point(leader(t-j*.027,i),[s*wing,.2,-5]);
        w.sprite(p,.8+j*.16,.74+j*.085,0xdafcff,(1-j/12)*a*.47,3,0,false);
      }
    }
  }
  if(t<46)vessel(w,[7,.67+sin(t*2)*.42,1532+(t-33)*9],-.1,.068*cos(t*2),t,1.18,true);
  if(t>51&&t<67) {
    for(let j=0;j<92;j++){
      const a=(t+rand(7*j)*7)%4;
      const p=[(rand(j*7+22)-.5)*692,12+a*a*24,f.camera[0][2]+rand(19*j)*450];
      w.sprite(p,4,16,0x8ffaff,.61,3,0,true);
    }
  }
  breach(w,f);
  skirmish(w,f);
  if(t>61&&t<106){
    // A keel line of freighters on the wrong side of the sky.
    wingPass(w,t,69,74,-1,3);
    wingPass(w,t,76,82,1,1);
    wingPass(w,t,86,93,-1,4);
    for(let j=0;j<8;j++){
      const p=[(j%2?1:-1)*(151+rand(64+j)*237),f.ceiling,6730+j*392];
      vessel(w,p,1.3*j,PI,t,.86);
    }
    vessel(w,[6,f.ceiling,8632-(t-95)*9],.07,PI,t,1.05);
    vessel(w,[41,f.ceiling-1,9335+(t-102)*11],.21,PI+.04*sin(t),t,1.52,true);
  }
}
