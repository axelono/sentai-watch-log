import {sin,cos,tau,sides,rand,rot,point,size,add,ease,abs,floor} from './math.js';
import {model,group,box,plate,strut,tube,oval,loop,face,alloy,glass,lamp,stone,windows,tiles} from './mesh.js';

const steel=0x8aa0ae,iron=0x384959,stoneBlue=0x344057,deep=0x172835,gold=0xfcc15d,red=0xbb3520,white=0xe3e9e8,ice=0x82e9ff;
function tower(p,h){
  group(rot(p),()=>{
    tube([0,0,0],[0,h,0],.25,iron,alloy,7,.07);
    for(let j=0;j<3;j++)box([0,h*(.88-j*.13),0],[h*(.26+j*.09),.13,.31],white);
    oval([0,h,0],[.26,.27,.26],0xff4b29,lamp,7,4);
  });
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
  plate([[-2.6,-7],[2.6,-7],[2.81,4],[0,9],[-2.81,4]],.46,2.9,0xe99118);
  plate([[-2.7,-7],[2.7,-7],[2.87,4],[0,9],[-2.87,4]],1.9,.33,white);
  box([0,3.2,-.6],[4.23,2.34,5.2],0xfab722);
  box([0,4.71,-.6],[4.39,1.21,5.36],0x112934,glass);
  box([0,5.5,-.6],[5,.46,5.86],white);
  tower([0,5.65,-.6],6.2);
  strut([0,6,0],[0,9,-7],.22,.22,steel);
  face([[0,11,0],[1.5,10.9,-5.4],[0,9.3,0]],0xff3024,lamp);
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
        const a=[s*((s>0?428:328)+rand(k*8+j)*89),0,700*i+j*221];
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
  if(w.visible([304,84,13394],744))w.put(arch,rot([304,0,13394]));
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
