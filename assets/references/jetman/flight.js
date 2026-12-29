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
  [41,-10,219,-.18,-.34,.09,1.58],[44,0,236,.22,.32,.05,1.76],[47,0,194,.05,0,.016,1.38],
  [50,2,126,.14,0,-.08,1.55],[52,-12,123,-.12,.02,.15,1.5],
  [56,-4,177,-.11,.09,.35,1.36],[61,12,204,-.16,-.13,.24,1.46],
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
  const shake=.0012+.0035*pulse(t,16,20,24,26)+.012*bell(t,56,1.5)+.008*bell(t,83.3,.8)+.022*bell(t,140.5,.82)+.012*bell(t,106,1.3);
  const head=portrait?.84:1;
  const at=[q.x,q.y,q.z];
  const bank=q.bank+shake*sin(t*29);
  const vertical = -.13*pulse(t,51,54,59,62)+.36*pulse(t,91,94,97,100)+.79*bell(t,97.07,1.11)+.135*pulse(t,100,102,103.55,104.9);
  const camera=rot(at,q.yaw*head+shake*sin(t*37),q.pitch+vertical+shake*sin(31*t),bank);
  return {camera,bank,zoom:q.zoom,head:q.yaw*head,tilt:q.pitch};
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
function target(t){
  const a=t-66,z=448+(t-24)*112;
  const approach=position(min(t+.86,83.1));
  return [approach.x+sin(a*.94)*23,approach.y+7+9*cos(2.16*a),z+94+29*cos(1.7*a)];
}
function shoot(w,t,start,from,to,c){
  const u=(t-start)/.28;
  if(u<0||u>1)return;
  const p=lerp(from,to,u);
  beam(w,p,lerp(from,to,min(u+.36,1)),.3,c);
  w.sprite(p,3,3,c,.92);
}
function skirmish(w,f){
  const t=f.time,[x,y,z]=f.camera[0];
  for(let i=0;i<8;i++){
    const start=57+i*.94,a=t-start,s=i%2?1:-1;
    if(a<0||a>5.36)continue;
    const p=[s*(190-34*a)+x,300-16*a+58*sin(i),z+1100-228*a];
    hunter(w,rot(p,PI+.2*s,-.27,a*1.4),1);
    w.sprite(p,69,34,0xff2759,.47);
  }
  if(t>61.5&&t<76) {
    const a=t-61.5,angle=t*1.8;
    const v=[x+37*cos(a*.96),y+14+7*sin(angle),z+145-9*a];
    bird(w,2,rot(v,-.36*sin(a*.96),-.12,-.83*sin(angle)),1.22);
  }
  if(t>63.6&&t<82.1) {
    const q=target(t);
    hunter(w,look(q,target(t+.1),.9*sin(t*2)));
    f.lock=w.project(q);
    for(let j=1;j<=16;j++){
      const p=target(t-j*.036);
      w.sprite(p,1.6+j*.078,1.4+j*.044,0xff428d,.54*(1-j/17),3,0,false);
    }
    for(let i=0;i<34;i++) {
      const a=64.8+i*.48,d=t-a;
      if(d<0||d>.35)continue;
      const s=i%2?1:-1,near=add(f.camera[0],[s*3,-1,5]);
      shoot(w,t,a,near,add(q,[s*7,s*3,1]),0x7ffaff);
    }
    const h=add(q,[66*sin(t*1.63),25,z+143-q[2]]);
    hunter(w,rot(h,.34*sin(t*1.7),.12,-t*1.71));
    if(t>73&&t<79)for(let j=0;j<5;j++){
      const p=[159-j*20,4,z+340-j*58];
      blast(w,t-73.2-j*.6,p,1.64,true);
    }
  }
  if(t>=82.1)blast(w,t-82.1,target(82.1),1.68);
  if(t>85&&t<98)for(let j=0;j<5;j++){
    const age=t-86-j*1.57;
    if(age<0||age>4.5)continue;
    const p=[x+(j%2?1:-1)*(21+8*age),y+97-20*age,z+560-166*age];
    hunter(w,rot(p,3.04,-.34,PI+.9*age));
  }
}
function fold(w,f) {
  const t=f.time;
  if(t<46||t>72)return;
  const a=ease(t,46,56),u=t-54;
  const p=[-218+33*u,558+44*sin(u*.24),5910-31*u];
  const q=rot(p,PI-.28,-.12,.18*sin(t),3.4*a);
  w.sprite(p,1930*a,720*a,0x2ec7ff,.4);
  if(a>.01)leviathan(w,t,q,a*3.4);
  // A jagged seam unzips, with the ray coming through it.
  for(const s of sides){
    let last=[0,571,6090];
    for(let i=1;i<=28;i++){
      const n=i/28,h=15*sin(i*7)+70*n;
      const b=[s*1890*n*a,571+h+240*n*n,6090+166*n];
      if(t<62)beam(w,last,b,6*a,0x76ecff,1-step(t,57,62));
      if(t<58)w.sprite(b,90*a,180*a,0xad68ff,.62*(1-ease(t,54,58)),3,0,false);
      w.sprite(b,334*a,133*a,0x877fff,.71*pulse(t,46,52,57,63));
      last=b;
    }
  }
  for(let i=0;i<11;i++){
    const j=(i%2?1:-1),pos=[j*(177+rand(i+9)*937),0,4700+rand(i+64)*2600];
    const rise=ease(t,48+i*.74,61+i*.69);
    if(rise>0){
      const y=rise*min(f.ceiling,490);
      vessel(w,add(pos,[0,y,0]),.7*i,PI*rise,t,.66);
      if(rise<.96)wakeColumn(w,t,pos,27,y,i);
    }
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
      if(a>2.8)shoot(w,t,132+j*.74,p,[x+8*s,y-5,z+12],0xff347c);
    }
    // Air-brake reversal. Two pursuers overtake on either side and collide.
    for(const s of sides){
      const a=t-138.7;
      if(a>0&&a<3.6){
        const p=[x+s*(36-10*a),y+9+7*sin(a*2.4),z-88+54*a];
        hunter(w,rot(p,-s*.18,.06,-s*.93*a));
      }
    }
    blast(w,t-142.3,[0,236,3820],3.7);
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
  fold(w,f);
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
