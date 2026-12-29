import {sin,cos,tau,PI,sides,rand,rot,join,point,size,look,add,mul,sub,lerp,step,ease,pulse,mix,abs,min,max,exp,floor} from './math.js';
import {model,group,box,plate,strut,tube,oval,loop,face,paint,alloy,glass,lamp,stone,windows,deck,tiles,rgb} from './mesh.js';
import {beam,bar,streak} from './aircraft.js';

const steel=0x8aa0ae,iron=0x384959,stoneBlue=0x344057,deep=0x172835,gold=0xfcc15d,red=0xbb3520,white=0xe3e9e8,ice=0x82e9ff;
function tower(p,h){
  group(rot(p),()=>{
    tube([0,0,0],[0,h,0],.25,iron,alloy,7,.07);
    for(let j=0;j<3;j++)box([0,h*(.88-j*.13),0],[h*(.26+j*.09),.13,.31],white);
    oval([0,h,0],[.26,.27,.26],0xff4b29,lamp,7,4);
  });
}

const hangar=model(()=>{
  box([0,-3,154],[58,1,395],0x485263,deck);
  for(const s of sides){
    for(const x of [2.1,11.7,24.1]) box([s*x,-2.46,154],[.17,.05,390],x===2.1?gold:white);
    box([s*1.48,-2.428,154],[.24,.071,390],deep);
    box([s*28,6,8],[1,20,72],deep,tiles);
    box([s*19,14,8],[19,1,72],deep);
    box([s*12,9,9],[.42,.44,72],steel);
    for(let i=0;i<10;i++){
      const z=i*6-9;
      box([s*23,2,z],[.58,19,.74],iron,alloy);
      strut([s*23,7,z],[s*14,13,z],.74,.83,iron);
      box([s*17,10.1,z],[4,.1,.57],ice,lamp);
      box([s*24,2,z],[.76,.32,4.4],0x62ecff,lamp);
      box([s*26,1,z],[.21,4.4,5.1],0x415878,tiles);
      for(let k=0;k<4;k++)box([s*25.85,4,z+k-1.5],[.14,1,.87],0xd2efff,lamp);
    }
    for(let j=0;j<37;j++){
      const z=j*9.3;
      box([s*5,-2.4,z],[.46,.08,5.9],white);
      box([s*7.4,-2.32,z],[.35,.12,1.6],ice,lamp);
      box([s*27,-1.82,z],[.42,1.4,6.6],iron,alloy);
      box([s*27,-.86,z],[.5,.31,1.84],gold,lamp);
      strut([s*13,-2.39,z],[s*22,-2.39,z-4],.63,.08,0xbabcb3);
      if(j%3===0) strut([s*.48,-2.35,z],[s*3.35,-2.35,z-3.8],.46,.11,gold);
    }
    for(let i=0;i<7;i++){
      box([s*24,0,83+i*33],[7,4,16],iron,tiles);
      box([s*24,2.2,83+i*33],[7.3,.49,16.4],deep);
      box([s*24,2.48,83+i*33],[4,.14,11],0x5d87a7,glass);
    }
  }
  box([0,14,8],[58,1.2,70],0x212d3c,deck);
  for(let i=0;i<9;i++){
    box([0,12.3,5*i],[34,.7,.48],iron);
    for(const s of sides)box([s*7,11.85,5*i],[7,.23,.27],0xcfeeff,lamp);
  }
  box([-31,9,113],[12,21,33],0x8a9599,tiles);
  box([-31,21,113],[17,6,37],0x304058,glass);
  box([-31,24.3,113],[19,1,39],white);
  tower([-31,25,105],22);tower([-31,25,117],28);
  oval([-31,28,125],[3,3,3],white,paint,10);
});

const shutter=model(()=>{
  box([0,5,0],[25,17,1],0x485875,tiles);
  for(const s of sides)box([s*12.1,5,-.62],[.48,16,.31],gold,lamp);
  for(let j=0;j<6;j++){
    box([0,-1+2.46*j,-.64],[23,.34,.45],iron,alloy);
    for(const s of sides)strut([0,-1+2.46*j,-.91],[s*9,1.42+2.46*j,-.91],.44,.26,steel,alloy);
  }
  for(let i=0;i<9;i++)strut([-11+i*2.6,1.8,-1.2],[-9.9+i*2.6,3.6,-1.2],.77,.16,gold);
});
export function runway(w,t) {
  const s=rot([0,86,0]);
  w.put(hangar,s);
  for(const k of sides){
    w.put(shutter,rot([k*(12.5+26*ease(t,7,12)),86,39]));
    for(let i=0;i<19;i++){
      const b=[k*7.4,83.7,19*i];
      w.sprite(b,3,2,ice,.75);
      if(i<7)w.sprite([k*7,97.5,i*5],9,4,0x70bfff,.55);
    }
  }
}

const ridge=Array.from({length:5},(_,id)=>model(()=>{
  const rows=15,N=32;
  let prev;
  for(let i=0;i<=rows;i++){
    const s=i/rows,a=[];
    for(let j=0;j<N;j++){
      const t=tau*j/N,k=id*137+37*j;
      const r=(1.1-.94*s)*(1+.18*cos(5*t+id)+.37*rand(k)+.06*rand(k+i*31));
      const h=(-.05+1.03*s)*(.65+.24*rand(k)+.25*sin(3*t+id)+.06*rand(788*i+k));
      a.push([cos(t)*r+.35*s,h,sin(t)*r*.88]);
    }
    if(prev)for(let j=0;j<N;j++){
      const k=(j+1)%N;
      const col=[0x6f8c92,0x6d7e89,0x87a0ab,0x557f88][j%4];
      face([prev[j],a[j],prev[k]],col,stone);
      face([a[j],a[k],prev[k]],col,stone);
    }
    prev=a;
  }
  face(prev,0x8c9aa6,stone);
}));

const blocks=far=>Array.from({length:6},(_,k)=>model(()=>{
  const cols=[0x6e8199,0xadbbb7,0x737b7f,0x626984,0x956b58,0xa4aab5];
  box([0,-3,0],[184,10,204],iron,tiles);
  for(let i=0;i<12;i++){
    const x=43*(i%4-1.5),z=62*(floor(i/4)-1),j=k*600+i*13;
    const h=18+pow2(rand(j+5))*169,l=24+rand(j)*14,d=30+rand(j+2)*21,col=cols[floor(rand(j+4)*6)];
    box([x,h/2,z],[l,h,d],col,windows);
    box([x,h,z],[l+1,2.7,d+1],white);
    box([x,h+4,z],[l*.57,7,d*.46],steel,tiles);
    if(far)continue;
    for(const s of sides)box([x+s*(l*.5-2),h*.5,z],[3.4,h,d+.76],col);
    if(h>115)tower([x,h+7,z],24);
    if(i%3===0)box([x,h-7,z],[l+.1,1.7,d+.1],gold,lamp);
  }
}));
const skyline=blocks(false),district=blocks(true);
function pow2(x){return x*x;}

const arch=model(()=>{
  for(const s of sides){
    const x=s*152;
    for(const j of sides){
      const z=j*12;
      box([x,99,z],[11,210,9],red,tiles);
      box([x,196,z],[11.4,3.5,10],white);
      box([x,206,z],[2.5,2,2.5],0xff6a35,lamp);
      box([x,0,z],[26,20,23],iron);
      for(let m=0;m<16;m++){
        const h=t=>74+121*pow2(t/16);
        strut([s*m*9.5,h(m),z],[s*(m+1)*9.5,h(m+1),z],2.2,2.2,red);
        strut([s*m*9.5,46,z],[s*m*9.5,h(m),z],.49,.49,white);
      }
      strut([x,194,z],[s*460,42,z],2.6,2.6,red);
    }
    for(let i=0;i<6;i++)strut([x,60+i*23,-12],[x,83+i*23,12],3.8,4.6,red);
    for(let j=0;j<7;j++)box([x,60+j*23,0],[8,4,24],red);
  }
  box([0,43,0],[1400,6,27],iron,tiles);
  for(const s of sides){
    box([0,41,s*13],[1400,3,2],red);
    for(let i=-20;i<=20;i++){
      box([i*28,49,s*12],[.35,7,.52],iron);
      box([i*28,52,s*12],[2,.8,1],gold,lamp);
    }
  }
});

const freighter=far=>model(()=>{
  // 243 metres from stern to bow, keel at the waterline.
  plate([[-21,-121],[21,-121],[21,76],[15,102],[0,122],[-15,102],[-21,76]],4,22,0x173858,tiles,.96);
  plate([[-21,-121],[21,-121],[21,76],[15,102],[0,122],[-15,102],[-21,76]],.9,6.1,0xb93a23);
  box([0,14.76,-19],[43,1.3,201],0x747c83);
  const crates=[0xc43728,0xbe813c,0x15697f,0xa9231c,0x10374e,0x95a4a2];
  if(far)for(let j=0;j<12;j++) {
    const z=-72+13*j;
    box([0,21,z],[38,11+rand(j+63)*4,12],crates[(j*7)%6],tiles);
  }
  else for(let j=0;j<12;j++)for(let k=0;k<7;k++){
    const i=13*j+3*k,h=5+3*floor(rand(i)*4),z=-72+j*13,x=(k-3)*5.47;
    box([x,15+h*.5,z],[5.26,h,12.1],crates[floor(6*rand(i+86))],tiles);
    box([x,15+h*.5,z+6.15],[4.9,.24,.15],white);
  }
  box([0,29,-94],[36,31,29],white,tiles);
  box([0,45,-94],[44,6,30],deep,glass);
  box([0,48,-94],[45,2,31],white);
  box([8,42,-114],[9,24,11],red);
  box([8,54,-114],[9,4,11],iron);
  if(far)return;
  tower([0,49,-94],26);tower([0,15,88],16);
  for(const s of sides) for(let j=0;j<10;j++)box([s*21.12,11,j*20-105],[.4,1,2],white,lamp);
});
const cargo=freighter(false),offshore=freighter(true);
const boat=model(()=>{
  plate([[-2.6,-7],[2.6,-7],[2.81,4],[0,9],[-2.81,4]],.46,2.9,0x9a241b);
  plate([[-2.7,-7],[2.7,-7],[2.87,4],[0,9],[-2.87,4]],1.9,.33,white);
  box([0,3.2,-.6],[4.23,2.34,5.2],0xfab722);
  box([0,4.71,-.6],[4.39,1.21,5.36],0x112934,glass);
  box([0,5.5,-.6],[5,.46,5.86],white);
  tower([0,5.65,-.6],6.2);
  strut([0,6,0],[0,9,-7],.22,.22,steel);
  face([[0,11,0],[0,10.9,-5.4],[0,9.8,0]],0xff4024);
  for(const s of sides){
    loop([s*1.4,3,-3.26],.56,.21,0xff5844,0,12);
    for(let i=0;i<6;i++)oval([s*2.7,1.46,i*1.64-5],[.39,.45,.55],deep,0,6,4);
  }
});

function wake(w,frame,k,t) {
  for(const s of sides)for(let i=0;i<28;i++){
    const j=(i+t*7)%28;
    const pos=point(frame,[s*(1.4+j*.47+1.6*rand(i)),.73,-j*2.9+1]);
    w.sprite(pos,k*(2.9+j*.21),k*(1.4+j*.045),0xdafcff,.68*(1-j/28),3,0,false);
  }
}
export function vessel(w,p,yaw,angle,t,k=1,small=false) {
  const f=rot(p,yaw,0,angle,k);
  if(!w.visible(p,k*(small?18:157)))return;
  w.put(small?boat:w.range(p)>k*780?offshore:cargo,f);
  if(small)wake(w,f,k,t);
}
export function port(w,f,light) {
  const eye=f.camera[0],z=eye[2],t=f.time;
  const after=ease(t,48,62)*(1-ease(t,172,188));
  const density=light?3:5;
  for(const s of sides){
    for(let i=floor(z/700)-5;i<floor(z/700)+9;i++){
      const k=i+52*s,x=1350+rand(k)*1240;
      const p=[x*s,-12,i*700+rand(k+5)*250];
      if(w.visible(p,1280))w.put(ridge[(i+1000)%5],size(rot(p,k),800,490+rand(k+11)*780,1010));
      if(i>=6 && i<20)for(let j=0;j<3;j++){
        const a=[s*(328+rand(k*8+j)*89),0,700*i+j*221];
        if(w.visible(a,251))w.put((abs(a[2]-z)>1200?district:skyline)[(i+j)%6],rot(a));
        if(!light){
          const b=add(a,[s*217,0,18]);
          if(w.visible(b,255))w.put(district[(i+j+2)%6],size(rot(b),1,1.46,1));
        }
      }
      if(i%3===1 && (i<6 || i>19)) {
        const a=[s*(371+rand(i*4)*210),-3,i*700+443];
        if(w.visible(a,500))w.put(ridge[(i+1000)%5],size(rot(a,i),143,180,238));
      }
    }
  }
  for(const zz of [3510,7090,8840,11800]) if(w.visible([0,80,zz],720))w.put(arch,rot([0,0,zz]));
  for(let j=0;j<48;j++){
    const k=j*7,i=floor(z/525)-23+j;
    const a=[(i%2?1:-1)*(610+rand(i)*530),0,i*525+rand(i+128)*310];
    if((i<6||i>=20) && w.visible(a,149))vessel(w,a,i*.5,0,t);
  }
  // Coastal cloud banks. A clear central corridor keeps close subjects legible.
  for(let i=floor(z/460)-6;i<floor(z/460)+11;i++)for(let j=0;j<density;j++){
    const k=43*i+j*497;
    const p=[(j%2?1:-1)*(960+rand(k)*3560)+t*1.3,380+rand(k+1)*940,i*460+rand(k+2)*250];
    const r=850+rand(k+3)*1720;
    if(w.visible(p,r))w.sprite(p,r,r*(.24+rand(k+4)*.38),0xffffff,(.42+.33*rand(k+15))*(1-after*.4),Math.abs(i+j)%2,-f.bank);
  }
}
