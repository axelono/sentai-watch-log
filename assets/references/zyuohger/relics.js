import {PI,tau,cos,sin,sides,rot,join,size,point,ease,max} from '../jetman/math.js';
import {model,group,face,box,strut,oval,tube,lamp,alloy} from '../jetman/mesh.js';
import {ink,coal,steel,cream,gold,bronze,red,green,blue,white,ice,rose,cut,front,ring,block,line} from './form.js';

const squares=[[62,118],[78,118],[62,134],[78,134],[94,134],[62,150],[78,150],[146,118],[162,118],[162,134],[178,118],[178,134],[146,150],[178,150]];
const plate=model(()=>{
  const rim=[[0,114],[106,60],[106,-58],[30,-94],[12,-118],[0,-132],[-12,-118],[-30,-94],[-106,-58],[-106,60]];
  for(const [z,k,c,m] of [[0,1,bronze,1],[-4,.986,gold,1],[-9,.91,ink,0],[-13,.864,0x087542,1]])front(rim.map(([x,y])=>[x*k,y*k]),z,8,c,m);
  const head=[[35,59],[17,66],[-5,67],[-22,58],[-33,48],[-40,30],[-20,36],[-19,24],[-16,10],[0,22],[21,18],[38,24],[43,42]];
  front(head,-22,9,gold,alloy);
  front([[-22,58],[-46,48],[-36,36]],-22,9,0xffb223,alloy);
  front([[-13,55],[17,44],[-12,39]],-27,2,ink);
  for(const s of sides){
    strut([s*98,58,-10],[s*68,38,-18],6,5,gold,alloy);
    for(let j=0;j<3;j++)strut([s*64,24-j*10,-18],[s*75,30-j*10,-18],4,4,gold,alloy);
  }
  for(const [x,y] of squares)box([x-113.5,113.5-y,-18],[14,14,5],ink);
  for(let j=-2;j<=2;j++){
    ring(j*23,-64,-21,10,2,gold);
    oval([23*j,-64,-20],[8.6,8.6,4.7],[blue,gold,red,green,white][j+2],1);
  }
  ring(0,-92,-23,12,5,gold);
  box([0,-178,0],[24,153,14],gold,alloy);
  box([3,-181,-8],[5,145,2],cream,1);
  for(const y of [-133,-159,-195,-232])box([-15,y,0],[18,14,13],gold,alloy);
  box([0,-119,0],[41,24,21],steel,1);
});
export function key(w,f,t){
  w.put(plate,f);
  for(const [i,[x,y]] of squares.entries()){
    const k=i===13?.08:ease(t,6.22+i*.21,6.61+i*.21);
    block(w,f,[x-113.5,113.5-y,-21],[11,11,2],k>.49?gold:0x106b49,k>.49);
  }
  const wake=ease(t,8.66,9.62)*(1-.99*Math.exp(-(((t-10.15)/.12)**2)));
  block(w,f,[-2,48,-28],[12,9*max(.04,wake),4],ice,true);
  const pos=point(f,[-2,48,-31]);
  w.sprite(pos,1.38,1.38,ice,wake);
  w.sprite(pos,4.1,.08,ice,wake*.89);
}
const rim=model(()=>{
  for(const [r,h,z,c] of [[1,.15,.05,bronze],[1,.1,-.02,gold],[.88,.16,-.05,ink],[.82,.106,-.09,gold],[.73,.056,-.12,cream]])ring(0,0,z,r,h,c,alloy,48);
  for(let j=0;j<24;j++)group(rot([0,0,0],0,0,tau*j/24),()=>{
    box([0,.87,-.09],[.059,.126,.047],j%4?bronze:cream,1);
    if(j%4===0)box([0,.75,-.14],[.069,.065,.028],ice,lamp);
  });
});
const optic=model(()=>{
  const at=a=>[.7*cos(a),.7*sin(a),-.08],st=a=>[.5+.5*cos(a),.5+.5*sin(a)];
  for(let j=0;j<48;j++){
    const a=tau*j/48,b=tau*(j+1)/48;
    face([[0,0,-.21],at(a),at(b)],gold,12,[[.5,.5],st(a),st(b)]);
  }
});
export function core(w,f,k,t,open=false){
  const g=size(f,k,k,k);
  w.put(rim,g);
  w.put(optic,g,[1,1,1],open?0:.81);
  for(let j=0;j<3;j++){
    const a=j*tau/3+t*.81;
    w.sprite(point(g,[.92*cos(a),.92*sin(a),-.16]),.34*k,.34*k,gold,.76);
  }
  if(!open)w.sprite(point(g,[0,0,-.3]),k*2.4,k*2,0xff7814,.37);
}
const trail=model(()=>{
  for(const s of sides){
    const x=s*.16;
    box([x,0,0],[.25,.41,.12],gold,14);
    box([x,.32,.14],[.19,.26,.09],cream,14);
  }
});
export function tracks(w,f,t,n=28) {
  for(let j=0;j<n;j++){
    const x=(t*2.67+j*1.69)%(n*1.69)-n*.845;
    w.put(trail,join(f,rot([x,(j%2?1:-1)*.37,0],0,0,-.48,1.35)));
  }
}
const coin=model(()=>{
  tube([0,0,-.12],[0,0,.12],1,0xe78211,alloy,18);
  for(const s of sides){
    ring(0,0,.14*s,.91,.117,gold,alloy,18);
    box([0,0,s*.15],[1.04,.96,.12],ink);
    for(const k of sides)box([k*.23,.06,s*.23],[.13,.39,.06],rose,lamp);
    for(let j=-1;j<=1;j++)box([.27*j,-.48,s*.18],[.19,.32,.08],ink);
  }
});
export function token(w,f,k){w.put(coin,size(f,k,k,k));}
const palm=model(()=>{
  for(let i=0;i<4;i++){
    cut([0,2*i,0],[16-i*2,2,16-i*2],i%2?0x592676:ink,1);
    box([0,2*i-.64,0],[16.2-i*2,.28,16.2-i*2],rose,3);
  }
  box([0,11,0],[3,9,3],ink);
  for(let i=0;i<3;i++)box([0,9+i*2.2,0],[5,.78,5],gold,1);
});
const finger=model(()=>{
  strut([6,0,0],[13,-6,0],3,3,coal,1);
  strut([6,1,0],[13,-5,0],.8,2.5,rose,3);
  tube([13,-6,-2],[13,-6,2],2.2,gold,alloy,9);
  strut([13,-6,0],[13,-14,0],3,2.6,0x55226c,1);
  strut([13,-14,0],[10,-18,0],1.45,2.2,rose,3);
});
export function claw(w,f,t,close){
  w.put(palm,f);
  token(w,join(f,rot([0,2,-8.5])),4.1);
  for(let j=0;j<4;j++){
    const a=join(f,rot([0,0,0],j*PI/2));
    const b=join(a,rot([6,0,0],0,0,.57-.86*close));
    w.put(finger,join(b,rot([-6,0,0])));
  }
  const p=point(f,[0,11,0]);
  line(w,p,[p[0],p[1]+310,p[2]],2,ink,false);
}

// The gold core sits below the chest chevron on the season-37 chassis.
const torso=model(()=>{
  cut([0,0,0],[21,24,13],0x204596,1);
  cut([0,9,0],[32,11,14],0x1c4eb1,1);
  cut([0,-14,0],[23,6,13],steel);
  box([0,-14,-7],[9,5,2],red,1);
  for(const s of sides){
    strut([0,4,-8],[s*14,13,-8],3,2,gold,alloy);
    strut([0,6,-9],[s*10,12,-9],1.18,1.87,red);
    cut([s*19,9,0],[9,11,17],red,1);
    box([s*19,14.4,0],[10,1,17],gold,1);
    cut([s*14,11,9],[6,16,7],white,1);
    strut([s*14,14,8],[s*25,25,12],5,7,red,1);
    for(let j=0;j<4;j++)box([s*8,6-j*1.1,-7],[3,.55,1],ink);
    cut([s*11,-18,0],[8,12,12],white);
    box([s*11,-15,-6],[9,1,1.3],gold,1);
    cut([s*7,-24,0],[8,13,10],coal,1);
    cut([s*7,-32,0],[8.5,6,10],red,1);
    cut([s*7,-41,0],[8,15,11],0x1a45a3,1);
    cut([s*7,-50,-2],[10,6,17],steel,1);
    box([s*7,-52,-2],[10.5,2,18],gold,1);
  }
  tube([0,-4,-7],[0,-4,-9],6,ink,alloy);
  ring(0,-4,-9.1,5.3,1,steel);
  cut([0,20,0],[12,12,11],0x1c4898,1);
  cut([0,18,-4],[9,7,5],cream,1);
  box([0,21,-6],[10,3,2],ink);
  for(const s of sides){
    box([s*2.31,21,-7.2],[3.57,.95,.54],ice,lamp);
    strut([0,23,-6],[s*11,29,-3],1.84,2,gold,alloy);
    box([s*6.5,21,0],[2,5,5],steel,1);
    box([s*3.8,26,0],[.4,7,.4],ink,1);
  }
});
function arm(w,f,s,p,close){
  const a=point(f,[s*18,7,0]),elbow=point(f,[s*24,-8,-5]);
  line(w,a,elbow,6,coal,false);
  line(w,elbow,p,6,steel,false);
  const glove=rot(p,.45*s,-.18,-.21*s);
  block(w,glove,[0,0,0],[6.8,7.6,7.9],coal);
  block(w,glove,[0,-3,0],[7.2,1.3,8],gold);
  for(let j=-1;j<3;j++) {
    const knuckle=join(glove,rot([s*2,3,j*1.9-1],0,0,s*close));
    block(w,knuckle,[0,1.7,0],[1.55,4,1.57],steel);
  }
}
export function giant(w,f,grip){
  w.put(torso,f);
  for(const s of sides)arm(w,f,s,point(f,[s*(23-7*grip),-12+6*grip,-22-6*grip]),grip);
}
