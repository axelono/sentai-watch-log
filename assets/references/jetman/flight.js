import {breach} from './breach.js';
import {sin,cos,exp,rand,PI,min,step,ease,lerp,mix,bell,pulse,path,rot,look,point,add} from './math.js';
import {bird,beam,hunter,gunship} from './aircraft.js';
import {port,vessel} from './harbour.js';
import {reversePort} from './mirror.js';
import {pose,colossus} from './giant.js';
import {controls,crossingIn} from './controls.js';
import {escapement,axleFace,axleStrike} from './lock.js';

// The keeper faces down the channel, with one hand on the near pier. Launch
// south, come around over the moorings, return north under the left cable.
// Time / east / altitude / channel / bank / heading / pitch / lens
const course=[
 [0,-58,138,13213,0,PI,0,1.58],[7,-58,138,13213,0,PI,0,1.58],
 [13,-58,138,13213,0,PI,0,1.5],[14,-58,138,13207,.03,PI,.012,1.47],
 [16,-51,144,13097,.18,3.02,.01,1.39],[18,-29,110,12906,.21,3,-.2,1.57],
 [21,-16,43,12670,-.12,3.12,-.175,1.53],[24,-23,13,12480,-.03,3.22,-.037,1.7],
 [26,-43,18,12340,.19,3.26,.012,1.58],[29,-71,74,12103,-.22,3.12,.17,1.39],
 [32,-39,128,11832,-.72,2.83,.06,1.45],[35,71,159,11711,-1.04,1.43,-.07,1.47],
 [38,189,152,11836,-.62,.48,.12,1.52],[41,222,142,11935,.1,.03,.25,1.65],
 [44,214,148,12058,.14,-.05,.36,1.49],[48,202,191,12203,-.22,.03,.57,1.35],
 [51,210,218,12328,-.11,.08,.93,1.18],[53,222,198,12413,.06,.02,.38,1.36],
 [56,239,182,12534,.23,-.06,.13,1.55],[59,211,151,12664,.47,-.23,-.17,1.56],
 [62,204,129,12765,-.25,.12,-.07,1.68],[64,244,104,12810,-.48,.22,-.17,1.56],
 [66,259,83,12880,.08,0,-.087,1.5],[69,255,73,12978,.1,0,-.073,1.5],
 [72,251,64,13080,.13,.04,-.093,1.64],[74,250,57,13146,.02,.15,-.18,1.51],
 [77,253,34,13237,-.15,.19,-.07,1.39],[79.7,262,18,13316,.1,.06,.04,1.31],
 [82,250,16,13402,.16,-.2,.12,1.36],[84,211,52,13530,.29,-.31,.19,1.59],
 [87,152,98,13724,-.26,-.24,.13,1.47],[89,149,101,13841,.05,-.12,.29,1.43],
 [91,119,179,13968,-.21,-.12,.61,1.39],[93,94,290,14098,-1.31,-.07,.39,1.49],
 [95,66,397,14265,-2.89,-.01,.24,1.35],[96.7,67,461,14416,-PI,-.44,.27,1.62],
 [98,71,492,14537,-PI,.04,.12,1.46],[99,71,520,14625,-PI,0,.15,1.31]];
const yard=[
 [99,0,4,-185,0,0,.12,1.32],[101,1,38,0,.12,.03,.21,1.52],
 [104,-17,112,290,-.21,-.12,.32,1.45],[106,-31,192,476,-.41,.13,.76,1.26],
 [108,5,238,649,-.44,.31,.18,1.36],[111,78,211,919,.18,.02,-.09,1.57],
 [114,99,184,1134,.32,-.08,.02,1.53],[117,98,185,1331,-.14,.05,.09,1.47],
 [120,89,204,1577,.11,.05,.06,1.28],[122,63,231,1769,-.23,.26,.25,1.36],
 [124,14,255,1964,-.34,.17,.36,1.35],[126,-24,243,2147,.31,-.09,.04,1.34],
 [129,-36,205,2328,.34,-.04,-.07,1.4],[132,-16,209,2530,-.23,.03,.024,1.62],
 [135,0,208,2631,.04,0,.04,1.91],[137,6,211,2690,-.09,-.02,.03,1.86],
 [139,5,212,2751,.08,-.036,.02,1.46],[142,-5,200,2891,-.24,.065,.09,1.32],
 [144,0,197,3062,0,0,.02,1.3]];

export function position(t,options){
  let [x,y,z,bank,yaw,pitch,zoom]=path(t<crossingIn?course:yard,t);
  const state=controls(t,options);
  const {left,right,match}=state;
  // Displacement survives the first roll. Matching the drag stops the turn,
  // then the pilot still has to steer out of the tower's collision corridor.
  if(t>=66 && t<crossingIn) {
    x-=left*(101*ease(t,66,72.65)-match*101*ease(t,72.8,78.4));
    const drift=left-right;
    yaw+=-.15*drift+.23*match*(1-ease(t,75,78));
    bank+=.52*drift-.46*match*(1-ease(t,75,78.6));
    y+=19*drift*ease(t,74,78);
  }
  if(t>=117&&t<132){
    const slip=left*(1-right);
    const distance=left*ease(t,117.7,120.58)*(1-ease(t,121.3,126.6));
    x-=181*distance;
    bank+=slip*(.8*pulse(t,117,119.38,119.8,122)-.29*pulse(t,121,122.8,123,125.3));
    yaw-=.73*slip*pulse(t,117,119,119.7,121.11);
  }
  return {x,y,z,bank,yaw,pitch,zoom,state};
}
export function flightCamera(t,portrait) {
  const q=position(t),jolt=q.state.shock;
  const glance=pulse(t,7.37,9.64,11.83,13.89);
  const boat=pulse(t,22,24.45,25.1,26.75);
  const shake=.049*jolt+.001+.006*bell(t,15.32,1.22)+.008*bell(t,79.7,.77)+.013*bell(t,99,1.6)+.018*bell(t,138.7,1.57);
  const at=[q.x,q.y,q.z],bank=q.bank+shake*sin(t*29);
  const head=glance*2.69-.66*boat;
  const pitch=q.pitch+glance*(.51-.59*ease(t,9.58,11.65))-.163*boat;
  const camera=rot(at,q.yaw-head+shake*sin(t*37),pitch+shake*sin(31*t),bank);
  return {camera,bank,jolt,zoom:q.zoom-.46*glance,head:-head,tilt:pitch,state:q.state};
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

// Both attacks use the same manoeuvre. The swept hunter cuts in from high
// left. The fork fires from below on the right. On the return run Blue
// climbs away, and we drop out of the lane directly in front of the axle.
function pincer(w,f,second) {
  const t=f.time,u=t-(second?124:53);
  if(u< -3||u>14.8)return;
  const eye=f.camera;
  const a=ease(u,.35,7.8),shoot=ease(u,7.2,10.51);
  const approach=ease(u,-3,.71);
  const miss=ease(u,7.62,10.56),fall=ease(u,9.6,12.6);
  const steer=f.portrait?.74:1;
  const player=(x,y,z)=>point(eye,[x*steer,y,z]);
  const blue=player(-33+38*a+(second?26*miss:77*fall)-173*(1-approach),
    17-20*a+(second?74*miss:-13*fall),88-46*a-16*fall);
  const pullAway=ease(u,12.63,14.73);
  const fork=player(80+129*(1-approach)-47*a+(second?119*fall:-12*shoot+93*pullAway),
    -11+15*shoot+26*pullAway,87-26*a-21*shoot-16*pullAway);

  // Let the swept wing overtake on the left, bank across our nose, then
  // tumble into the axle. The fork fires at the bait, not at the axle.
  const cut=ease(u,7.8,8.87),cross=ease(u,8.82,10.61);
  const high=second ? player(-48+28*a-159*(1-approach)+10*cut+12*cross,
    33-23*a-6*cut-2*cross,97-46*a-30*cut+44*cross):
    player(-48+28*a-159*(1-approach)-52*shoot,33-23*a+28*shoot,97-46*a-97*shoot);
  if(u<10.61||!second) {
    const h=rot(high,.15+.21*shoot-.31*cross,-.18+.15*a,-.63+.86*a-1.38*cut+1.68*cross,1.42);
    hunter(w,h,1.42);
    if(u<10.61)f.lock=w.project(high);
    for(const start of [2.01,2.42,2.98,3.63]){
      const impact=add(blue,[5,8,0]);
      bolt(w,u,start,high,impact,0xff296f,.54,.43);
      burst(w,u,start+.54,impact,1,.25);
    }
  }
  if(!second||u<11.4) {
    const q=rot(blue,.16+fall,.02+miss*.32,-.38+.8*sin(u*1.02)-shoot*.4);
    bird(w,1,q,1.24);
    if(second||u>=9.54){
      for(let j=0;j<19;j++){
        const k=j/19, p=point(q,[-4-k*9,.84+k*3,-4-k*31]);
        w.sprite(p,1+6*k,2+4*k,0x3b3557,(1-k)*.62,0,0,false);
      }
    }
  }
  const loaded=bell(u,8.84,.64)+(!second?bell(u,12.1,.33):0);
  // The fork sidesteps to fire a second burst, keeping the dangerous side
  // on screen until after the pilot banks across Blue's smoking wing.
  gunship(w,look(fork,eye[0],.19*cos(t*1.24),.84),loaded);
  if(second) {
    const start=8.87,hit=10.61,crash=axleStrike-124;
    const muzzle=player(33,4,40);
    const intercept=player(2,2,65);
    // Fix the shot in the lane even as the fork breaks away.
    bolt(w,u,start,muzzle,intercept,0xff3079,hit-start,.76);
    if(u>=hit&&u<crash){
      const d=u-hit;
      const k=step(u,hit,crash);
      const fall=a=>add(lerp(intercept,axleFace,a),[-24*sin(PI*a),28*sin(PI*a),0]);
      const p=fall(k);
      hunter(w,rot(p,.05+4*d,-.03-d*1.52,.53+d*6.2,1.42),1.42);
      blast(w,d,intercept,.5);
      for(let i=0;i<37;i++){
        const b=i/37;
        if(k<b*.63)break;
        const puff=fall(k-b*.63),size=9+23*b;
        w.sprite(puff,size,size*.85,0x26192d,.74*(1-b),0,0,false);
        w.sprite(puff,size*1.39,size,0xff6827,.87*(1-b)**2);
      }
    }
  }else{
    const hit=add(blue,[-4,0,0]);
    bolt(w,u,8.72,fork,hit,0xff3163,.82,.71);
    burst(w,u,9.54,hit,-1,1.26);
    for(const start of [11.52,11.91,12.34])
      bolt(w,u,start,fork,player(-2.8,.79,3.5),0xff306f,.66,.22);
    burst(w,u,13,player(-2.04,.73,3.6),-1,.21);
  }
}

function wakeFlight(w,f) {
  const t=f.time,C=f.camera;
  const u=ease(t,73.42,77.96),climb=ease(t,87.31,92.61);
  const p=point(C,[mix(154,-9,u)+17*sin(.93*t),5+4*sin(t)+climb*86,62+14*cos(t)]);
  if(t<81.3)p[1]=Math.min(p[1],28);
  if(t<93){
    bird(w,1,rot(p,-.22,.14+climb,.55*sin(t*2.1)),1.31);
    for(let i=0;i<19;i++) {
      const k=i/19;
      w.sprite(add(p,[-4+k*9,-k*climb*61,-3-k*38]),1+k*8,1+k*6,0x454357,.65*(1-k),0,0,false);
    }
  }
  if(t>82 && t<93){
    const a=ease(t,82,86.4),b=ease(t,88.7,92.5);
    const hi=point(C,[-141+119*a-96*b,38-21*a-50*b,84-33*a]);
    const lo=point(C,[125-95*a+106*b,-15+9*a-42*b,91-18*a]);
    hunter(w,rot(hi,.37,-.18,.7-a));
    gunship(w,look(lo,C[0],.26),bell(t,87.42,.66));
    for(const start of [85.17,85.68,86.18])bolt(w,t,start,hi,add(p,[6,8,0]),0xff417b,.52,.49);
    for(const start of [87.62,88.22])bolt(w,t,start,lo,point(C,[-7,-2,14]),0xff285b,.71,.25);
  }
}
function lowPass(w,f) {
  const {time:t,camera:C}=f;
  for(let i=1;i<=4;i++){
    const launch=13.4+(i-1)*1.36, s=i%2?-1:1;
    const a=ease(t,launch,launch+4.1);
    if(!a)continue;
    const leave=ease(t,22+i,27+i);
    const p=point(C,[s*(18+8*i-a*6+163*leave),7+3*i+173*leave,-19+85*a+46*leave]);
    const q=rot(p,PI+.15*sin(t),-.17+.49*leave,.62*sin(t*.9+i));
    bird(w,i,q,.46+1.04*a);
  }
  vessel(w,[-51,.41+sin(t*2)*.37,12412+6*(t-24)],.29,.041*cos(t),t,1.5,true);
}
export function flight(w,f) {
  const {time:t}=f;
  if(t>=crossingIn){
    reversePort(w,f,f.light);
    escapement(w,f);
    if(t>=121)pincer(w,f,true);
    return;
  }
  port(w,f,f.light);
  if(t<=84)colossus(w,t,pose(t));
  if(t<32)lowPass(w,f);
  breach(w,f);
  if(t>=50&&t<67.81)pincer(w,f,false);
  if(t>73&&t<93)wakeFlight(w,f);
  if(t>51){
    for(let j=0;j<9;j++){
      const p=[(j%2?1:-1)*(163+rand(64+j)*237),f.ceiling+123*(1-ease(t,51,56)),12531+j*260];
      vessel(w,p,1.3*j,PI,t,.86);
    }
    vessel(w,[-23,f.ceiling,14391-(t-95)*7],.07,PI,t,.9);
    vessel(w,[51,f.ceiling-1,14549+(t-97)*11],.21,PI+.04*sin(t),t,1.42,true);
  }
}
