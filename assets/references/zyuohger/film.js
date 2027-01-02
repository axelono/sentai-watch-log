import {PI,tau,cos,sin,sides,rot,look,join,size,point,rand,ease,step,mix,abs,min,lerp,norm,mul,add,sub,path,pulse,bell} from '../jetman/math.js';
import {ink,coal,steel,cream,gold,bronze,red,green,white,ice,rose,block,sparks,home} from './form.js';
import {globe,part,distance,faceAt,warmup} from './island.js';
import {beast,deer} from './wildlife.js';
import {key,core,claw,token,giant,tracks} from './relics.js';
export const duration=148;
export const chapters=[[0,'Crossing'],[6,'The eagle eye'],[13,'The hidden street'],[23,'Six faces'],[33,'One credit'],[43,'High water'],[57,'The street brace'],[70,'Tiger leap'],[79,'The roar'],[88,'Above the seams'],[99,'The core lens'],[109.5,'Through the lens'],[121,'Quarter turn'],[132,'Migration'],[141,'Right of way']];
const O=[0,0,0], origin=[0,600,0];
const on=(p,...a)=>rot(add(origin,p),...a);
function setup(w,t,portrait,light){
  const dusk=ease(t,97,124),game=pulse(t,29,39,42,48)+.32*pulse(t,68,73,81,86);
  const zenith=lerp(lerp([.07,.38,.79],[.13,.048,.33],game),[.24,.09,.38],dusk);
  const horizon=lerp(lerp([.99,.9,.69],[.99,.43,.51],game),[1,.57,.25],dusk);
  const sun=norm([-.54+.94*dusk,.94-.52*dusk,-.45]);
  const f={time:t,light,sun,zenith,horizon,daylight:lerp([1,.84,.53],[1,.58,.27],dusk),density:.0022,ceiling:6000,grade:[0,0,0,0]};
  function begin(p,at,lens=1.48,bank=0,wide=1,span=60){
    // Reframe along the optical axis, preserving the angle in portrait.
    const eye=portrait?lerp(at,p,wide):p;
    f.camera=look(add(origin,eye),add(origin,at),bank);
    f.zoom=lens;
    w.begin(f);
    w.shadowAt(add(origin,at),span,mul(sun,-1));
    distance(w,t,light);
  }
  function through(p,r){
    const q=add(origin,p);
    f.focus=[...q,.68*r];
    const frame=look(q,add(q,sub(q,f.camera[0])));
    core(w,frame,r,t,true);
  }
  return {begin,through,f,portrait,light};
}
function crossing(w,t,h){
  const y=30;
  const walk=ease(t,0,4.1), swivel=ease(t,2.3,6.7),wake=ease(t,10.3,12.6),rise=ease(t,11.8,15.7);
  const pull=ease(t,18.6,31.5),orbit=ease(t,21,33);
  const lens=[0,28+6*rise,0];
  const kpos=[.1,33.62+.16*sin(t*2)+wake*1.53,-.15];
  const camera=path([
    [0,-11,32.3,-3],[3,-5.41,32.4,-4.36],[6,-1.3,33.24,-5.18],[9,.45,33.9,-4],[11,1.38,34,-5.3],
    [13,2.3,34.64,-8.5],[16,.4,33.79,-7.4],[18.8,-1.8,34.77,-8],[21,-4,37,-16],[24,-14,55,-34],
    [27,-37,74,-57],[30,-99,74,-35],[33,-100,49,47]],t);
  const aim=lerp([-6.3+walk*2.4,31.8,0],kpos,swivel);
  const target=lerp(lerp(aim,lens,ease(t,12,15.6)),O,ease(t,22,30));
  h.begin(camera,target,1.56,-.07*sin(t*.45),1.14,mix(18,79,pull));
  const city=on([0,30,0]);
  if(t<22){
    for(let n=0;n<9;n++){
      const x=Math.floor(n/3)-1;
      part(w,join(city,rot([x*1.65*wake,x*1.1*rise*sin(t)*.46,0])),n,0,h.light);
    }
  }else globe(w,home,t,{light:h.light,city:true, gap:1.55*pulse(t,22,24,25,29)});
  const friends=-7.43+4.3*walk;
  deer(w,on([friends,30.14,.18],0,0,0,.91),min(t,4),1.6);
  deer(w,on([friends-1.73,30.14,-.67],0,0,0,.56),min(t,4),2);
  if(t<19){
    const turn=PI*.5*wake-ease(t,12,15)*1.45;
    key(w,on(kpos,turn+.089*cos(t*1.2),-.08,.03*cos(t*.78),.0095*(1-ease(t,14,18)*.98)),t);
    if(t>9)for(const s of sides)for(let j=0;j<22;j++){
      const a=ease(t,10.4+j*.083,11.12+j*.083);
      if(a>0)block(w,city,[s*(j+.5),.13+.42*a*sin(t*4-j*.79)*bell(t,12.4,.87),s*3.47],[a*.95,.21,.34],gold,true);
    }
  }
  if(t>11.5){
    const open=ease(t,11.5,13.42);
    for(const s of sides) {
      const p=on([s*(1.1+open*1.21),30.17,0],0,0,-s*.39*open);
      block(w,p,[0,0,0],[2.16,.17,3.21],coal);
      block(w,p,[0,.11,0],[1.91,.08,2.94],bronze);
      for(let j=-2;j<=2;j++)block(w,p,[0,.19,j*.54],[1.52,.1,.13],gold,true);
    }
    sparks(w,city,t-12,54,gold,3);
    if(t<21){
      const q=[1.18*sin(t*1.73)*pulse(t,15,16.8,18.24,20),lens[1]-.58,0];
      h.through(q,1.57);
      // The crossing on the far side only shows through the glass.
      tracks(w,on([0,33.05,2]),t);
    }else core(w,on([0,33.42,0],.3*cos(t),0,t),1.57,t);
  }
}
function game(w,t,h){
  const a=t-33,u=ease(a,0,4.5),snap=ease(a,5.3,8.2);
  const open=ease(a,0,2.61);
  h.begin(lerp([-100,49,47],[-97*cos(a*.31-.54),53+14*sin(a*.31),-97*sin(a*.31-.54)],open),[0,21*open,0],1.56-.25*open,-.11*sin(a),1.14+.09*open,92);
  const f=on(O,-.08*a,0,.06*sin(a));
  globe(w,f,t,{angle:PI*.5*snap,light:h.light,city:true,gap:2.51*bell(a,6.7,1.04)});
  claw(w,on([0,114-54*u+15*ease(a,8,10),0],a*.73,0,0,2.51),t,ease(a,3,5));
  core(w,join(f,rot([0,35,0],0,-.46,t)),2.3,t);
  for(let i=0;i<13;i++){
    const v=i*2.4+t*.87;
    const p=on([sin(v)*53,95-((a+i*.578)%6)*23,cos(v)*53],v,t,2*v);
    token(w,p,3.2);
  }
  for(let s of sides)sparks(w,on([s*28,10,-18]),a-7.86,41,rose);
}
function river(w,t,h){
  const a=t-43,u=ease(a,0,4),breach=sin(PI*step(a,4.45,10.5)),run=ease(a,2,14);
  const x=mix(-17,21,run),y=32+breach*11,z=.7*cos(t);
  const v=ease(a,3,12);
  h.begin([x+8*cos(a*.47),35+6*v+breach*7,-12-10*v],[x,32.76+breach*9,0],1.48,-.24*sin(a*.97),1.23,28);
  const base=on([0,30,0]);
  for(let n=0;n<9;n++)part(w,base,n,4,h.light);

  for(const s of sides)for(let i=0;i<5;i++){
    const breakaway=ease(a,7.49,8.5);
    const p=[3,30+3.3*i+11*breakaway, s*(1.86+breakaway*(7+i))];
    const m=on(p,0,breakaway*s*i,breakaway*2.3);
    block(w,m,O,[1.76,3.12,3.43],ink);
    block(w,m,[-.93,0,0],[.17,2.56,2.65],rose,true);
  }
  for(let i=0;i<28;i++){
    const p=(a*1.27+i*.536)%2;
    const d=p*2;
    for(const s of sides) {
      const q=on([x-d,30+abs(sin(p*PI))*(1.33+breach*3),z+s*(1+p*1.2)],p,a,i);
      block(w,q,O,[.57,.57,.57],i%2?ice:white);
    }
  }
  beast(w,on([x,y,z],.04,.19*cos(t),.49*cos(a*.64)*breach,1.03),0,t,u,1.62);
  sparks(w,on([x,y,0]),a-7.56,64,ice,9);
  const q=[x+5,32+4*breach,-2];
  core(w,on(q,-.21,0,t),1.28,t);
}
function brace(w,t,h){
  const a=t-57, plant=ease(a,2,4.1), press=ease(a,4,6.4),throwIt=ease(a,7.4,9.1);
  const recoil=bell(a,6.43,.26),x=-9+plant*9,fall=16-13.58*press+throwIt*21;
  const az=a*.17-.85;
  h.begin([x+16*sin(az),38.1+3*cos(a*.59)+.24*recoil,-16-2*cos(az)],[x,36.75,0],1.32,.051*sin(t)+.05*recoil,1.14,38);
  const floor=on([0,30,0]);
  for(let n=0;n<9;n++)part(w,floor,n,1,h.light);
  // The street is a lever. The trunk locks the brass pivot, then releases.
  const deck=on([4,34+fall,0],0,throwIt*.37,-.16-.18*press+1.33*throwIt);
  block(w,deck,O,[22,1.2,8.2],coal);
  for(let i=0;i<9;i++){
    block(w,deck,[i*2.45-9.8,0,-4.19],[1.84,.81,.27],i%2?gold:red,true);
    block(w,deck,[i*2.45-9.8,-.67,0],[1.89,.24,7.9],steel);
  }
  for(let j=0;j<5;j++) {
    const d=ease(a,1.25+j*.45,7+j*.42);
    deer(w,on([-14-j*1.73+32*d,30.12,-2.35-.38*sin(j)],0,0,0,.71),t+j,1.78);
  }
  const q=on([x,33.42-.49*recoil,0],0,0,.09*press-.12*throwIt,1.31);
  beast(w,q,3,t,ease(a,0,2.14),.49);
  claw(w,join(deck,rot([3.2,12,0],a*.4,0,0,.63)),t,press);
  token(w,on([5+17*throwIt,36+fall+3*sin(a)+19*throwIt,-2],a,.2,t),2);
  for(const s of sides)sparks(w,on([s*2.11,30,0]),a-6.34,44,gold,5);
  for(let j=0;j<12;j++){
    const b=ease(a,8.5+j*.19,9.36+j*.19);
    if(b>0)block(w,floor,[7+1.7*j,2*b,0],[1.64,4,4.5],j%2?green:gold);
  }
}
function leap(w,t,h){
  const a=t-70,run=step(a,0,9),x=-24+52*run;
  // The tossed coin cuts across the break. The tiger swats it out of
  // the jump and down into the lion's unfinished ramp.
  const k=step(a,3.2,5.12),kick=ease(a,5.12,7.81);
  const chip=on([3+19*(1-k)+15*kick,45+9*(1-k)-23*kick,-1.75],a*3.1,.12,t*4.1);
  token(w,chip,1.34);
  if(a>5.12)sparks(w,chip,a-5.12,43,gold,4.38);
  // The far bank can only unfold as the tiger reaches it.
  for(let j=-5;j<6;j++) {
    const r=join(home,rot([j*6,10+sin(j)*6,16],0,.18));
    block(w,r,[0,0,0],[5.91,23,6],0x2c6b94,false,true);
    block(w,r,[0,11.6,0],[5.9,1,6],white);
    for(let l=0;l<3;l++)block(w,r,[0,-5*l+9,-3.14],[4.6,.48,.42],ice,true);
  }
  const arc=sin(PI*step(a,2,6.8));
  const y=32.5+arc*12;
  h.begin([x+11*cos(a*.5),y+3+4*cos(a*.84),-13.6],[x,y,0],1.45,-.21*sin(a),1.17,32);
  for(let i=-5;i<6;i++){
    const s=ease(a,1+(i+5)*.41,2.4+(i+5)*.41);
    const drop=abs(i)<3?s: (i>2?1-ease(a,4.26+.24*(i-3),6+.26*(i-3)):0);
    const p=on([i*6,28-17*drop,0],0,1.51*drop,0);
    block(w,p,O,[5.82,4,12],0x317493);
    block(w,p,[0,1.94,0],[5.84,.31,12],white);
    block(w,p,[0,1,-6.03],[4.38,.34,.21],ice,true);
    if(abs(i)<3)sparks(w,p,a-1.73-(i+5)*.41,23,ice,4);
  }
  if(a>6.75)sparks(w,on([17,30.14,0]),a-6.75,42,ice,5.1);
  beast(w,on([x,y,0],.04,.11*cos(a*3),arc*cos(a*.6)*.49,1.06),4,t,ease(a,0,1),1.83-arc*1.51);
  for(let j=0;j<17;j++){
    const d=(j*2.4+t*1.56)%7;
    block(w,on([x-3-d,y-.16*d*d,1.4*sin(t+j)],d,t,j),O,[.28,.3,.26],j%2?gold:white,true);
  }
}
function roar(w,t,h){
  const a=t-79,v=ease(a,1.91,3.22);
  const az=-.88-.18*a;
  h.begin([13*cos(az),34.74+6*ease(a,2,9),13*sin(az)],[0,33,0],1.33+.14*sin(a*.9),0,1.1,38);
  for(let n=0;n<9;n++)part(w,on([0,30,0]),n,5,h.light);
  beast(w,on([0,32.68,0],-.09,.02,.19*v,1.18),1,t,ease(a,0,.94),.58);
  for(let j=0;j<18;j++){
    const b=step(a,2.7+j*.19,4.9+j*.19);
    const r=3+1.26*j;
    const p=on([r,20+b*10+15*sin(PI*b),0],b*PI,0,PI*b);
    block(w,p,O,[1.12,1.71,4.3],j%2?gold:bronze);
    if(b>.91)block(w,p,[0,-.92,0],[1,.12,4],gold,true);
  }
  for(let j=0;j<4;j++){
    const d=step(a,2.6+j*.59,5.41+j*.59);
    if(!d||d===1)continue;
    for(let i=0;i<23;i++){
      const q=i*tau/23;
      const p=on([3+d*17,34+cos(q)*8*d,sin(q)*8*d],0,q,t);
      block(w,p,O,[.35,.31,.55],j%2?gold:cream,true);
    }
  }
  const credit=on([4+ease(a,2.74,4.33)*10,34+11*ease(a,2.74,4.38),-.75],-.7,0,t*4);
  if(a<4.34)token(w,credit,1.26);
  for(let i=0;i<24;i++){
    const d=step(a,4.31,8.96),v=i*2.4;
    if(!d)continue;
    const p=on([14+d*(12*cos(v)-18),45+23*d*(rand(i)+.66)-59*d*d,13*d*sin(v)],t*4+i,t,v);
    token(w,p,.52);
  }
  sparks(w,on([3.4,34,0]),a-2.66,63,gold,5.6);
}
function soar(w,t,h){
  const a=t-88,b=.39*a;
  const radius=51+6*cos(b),p=[cos(b)*radius,38+12*cos(b*2),sin(b)*radius];
  const cam=add(p,[21*sin(b)+17*cos(b),16+10*cos(b),-21*cos(b)+17*sin(b)]);
  h.begin(cam,lerp(p,O,.097),1.39,.25*cos(b),1.22,68);
  globe(w,home,t,{angle:PI/2,gap:.6,light:h.light});
  const bird=on(p,-b-PI/2,.32*cos(b),-.1,1.52);
  beast(w,bird,2,t,ease(a,0,1.61),1.16);
  core(w,join(bird,rot([1,-2.49,0],t*.32)),1.54,t);
  for(let i=0;i<48;i++){
    const d=i*.0107;
    const p=on([(radius+5*sin(i))*cos(b-d),38+12*cos((b-d)*2)+sin(i*2),radius*sin(b-d)],i,t,i);
    block(w,p,O,[.46,.46,.65],i%2?red:gold,true);
  }
}
// The optical view after installation. Separate world-space tracks pass
// through the actual aperture. Only the middle layer needs to move.
function sight(w,t,h){
  const a=t-109.5,u=ease(a,0,9.7);
  const b=.56-u*.84;
  const p=[119*cos(b),51-36*u,-119*sin(b)];
  const at=[6,3,0];
  h.begin(p,at,1.59,.14*(1-u),1.19,79);
  const g=on(O,.04,0,0);
  globe(w,g,t,{light:true,angle:PI/2,gap:1.3,scan:true});
  // The lens is mounted to the camera here. Its well opens to frame
  // the cube, then the optical mask isolates the misplaced segment.
  const k=.67+.56*ease(a,0,1.6)-.36*ease(a,5.3,8.5);
  const q=point(h.f.camera,[0,0,9]);
  const lens=join(h.f.camera,rot([0,0,9],0,0,a*.14));
  const r=6.41*k*(h.portrait?1.34:1);
  h.f.focus=[...q,.69*r];
  core(w,lens,r,a,true);
  for(let j=0;j<4;j++){
    const v=j*PI/2+.35*sin(a*1.64);
    const f=join(lens,rot(O,0,0,v));
    block(w,f,[0,.58*r,0],[.05,.48,.05],ice,true);
  }
  // A mechanical dry run traced inside the lens before the real turn.
  const test=ease(a,3.16,7.9);
  if(a>2.9)for(let i=0;i<9;i++) {
    const r=PI*.5*test*(i+1)/9;
    const p=point(g,[38*sin(r),0,-38*cos(r)]);
    const frame=rot(p,-r,0,0,.8);
    for(const s of sides)block(w,join(frame,rot([0,s*.85,0],0,0,-s*.84)),O,[.51,2.4,.48],test===1?ice:gold,true);
    w.sprite(p,5,5,gold,.47);
  }
}
function solve(w,t,h){
  const a=t-99,release=ease(a,0,4),lock=ease(a,5,9.4),grip=ease(a,9.4,13);
  const snap=ease(a,13.34,16.61);
  const cam=path([[0,17,13,-47],[3,7,8,-38],[6,-3,-1,-29],[9.3,3,-3,-26],[11,9,5,-48],[13,12,11,-76],[16,-11,7,-73],[19,-27,19,-84],[23,-44,13,-94]],a);
  const lens=[15*(1-release),7-11*release,-28+18*lock];
  const target=lerp(lens,[0,2,-19],ease(a,9.47,12));
  h.begin(cam,target,1.39,-.06*sin(a*.68),1.13,65);
  giant(w,home,grip);
  const q=on([lens[0],10.59+release*19,lens[2]+1],-PI*.08,0,.17,1.37);
  if(a<7)beast(w,join(q,rot([a*4.7,0,0])),2,t);
  const r=4.32;
  if(a<7.8){
    h.through(lens,r);
    tracks(w,on([0,-4,-9.6]),t);
  }else core(w,on(lens,0,0,(1-lock)*PI),r,t);
  if(a>=9.3){
    sparks(w,on(lens),a-9.3,87,gold,8);
    w.sprite(point(home,[0,-4,-12]),21,16,gold,.61*bell(a,9.56,.64));
  }
  const cube=on([0,-53+47*ease(a,9.51,13.15),-31],.36-.32*grip,.18,-.04,.365);
  if(a>8.6)globe(w,cube,t,{light:true,angle:(1-snap)*PI/2,lit:snap,gap:1.93*sin(snap*PI),scan:snap<.98});
  if(a>10.49)h.f.focus=[...h.f.camera[0],1000];
  if(a>16.61)for(const s of sides)sparks(w,on([s*10,-6,-31]),a-16.61,61,ice,9);
}
function migration(w,t,h){
  const a=t-122,b=a*.38;
  const approach=ease(a,4.36,8.9);
  const p=lerp([82*cos(b),61+9*cos(b*2),83*sin(b)],[11,37,-17],approach);
  h.begin(p,lerp(O,[7,31,0],approach),1.53,.06*sin(b),1.18,80);
  globe(w,home,t,{lit:1,travel:a+1,light:h.light,city:true});
  for(let i=0;i<4;i++){
    const u=(a*8+i*60)%240,side=Math.floor(u/60);
    const f=join(faceAt(home,side),rot([u%60-30,2.91,-1.37],0,0,0,1.19));
    beast(w,f,[1,3,4,0][i],t+i);
  }
  beast(w,on([42*cos(b+.6),42,42*sin(b+.6)],-b-PI/2-.6,0,.11,1.36),2,t);
}
function ending(w,t,h){
  const a=t-131,v=ease(a,0,6.2);
  h.begin([7+2*v,33.2+2*v,-11-2*v],[2*v,32+2*v,0],1.61,0,1.25,28);
  const f=on([0,30,0]);
  for(let n=0;n<9;n++)part(w,f,n,0,h.light);
  const x=-4+8*v;
  deer(w,on([x,30.18,.47]),t,1.23);
  deer(w,on([x-2.1,30.18,-.53],0,0,0,.66),t,1.52);
  beast(w,on([x-8,32.6,1.51],0,0,0,1.13),3,t);
  // The signal turns green for the little deer. One unlit pixel remains.
  key(w,on([1,34+2*v,1],-.39+.12*cos(t),-.12,.065*sin(t),.009+.006*v),t);
  for(let j=0;j<10;j++)for(const s of sides){
    const x=j*1.34-6;
    block(w,f,[x,.25,2.97*s],[.67,.085,.41],x<9*v-4?green:gold,true);
  }
  for(let s of sides)block(w,f,[0,.22,s*3.69],[60,.16,.24],gold,true);
}
export function film(w,light){
  const prepare=warmup(w,light);
  const cuts=[[33,crossing],[43,game],[57,river],[70,brace],[79,leap],[88,roar],[99,soar],[122,solve],[131,migration],[139,ending]];
  return (t,size)=>{
    prepare();
    const shot=t<109.5?t:t<119.5?109.5:t-10;
    const h=setup(w,shot,size.w<size.h,light);
    if(t>=109.5&&t<119.5)sight(w,t,h);
    else cuts.find(([at])=>shot<at)[1](w,shot,h);
    w.endWorld();
  };
}
