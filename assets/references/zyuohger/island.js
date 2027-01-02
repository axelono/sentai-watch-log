import {sin,cos,PI,abs,sides,rand,point,join,rot} from '../jetman/math.js';
import {box,face,model,strut,alloy,tiles,lamp,stone,deck,windows} from '../jetman/mesh.js';
import {ink,coal,steel,white,cream,gold,ice,cut,block} from './form.js';
import {deer} from './wildlife.js';
export const orientations=[rot(),rot([0,0,0],0,0,-PI/2),rot([0,0,0],0,0,PI),rot([0,0,0],0,0,PI/2),rot([0,0,0],0,PI/2),rot([0,0,0],0,-PI/2)];
const soil=[0x58af65,0xd68c42,0x00785b,0xade0ed,0x0884b6,0x6e476f];
const turf=[0x1c8c4d,0xf1b849,0x329e4a,0xe3fcfd,0x54d6d9,0xfa8860];
const palette=[0x16445a,0xb65425,0x0c5147,0x3d6793,0x075285,0x612f61];
function plant(x,y,z,k,i,j){
  const leaf=i===1?0xaba83e:i===3?0x19898a:j%2?0x257651:0x138452;
  box([x,y+1.7*k,z],[.63*k,3.6*k,.65*k],0x774138,stone);
  for(let n=0;n<4;n++){
    const p=[x+k*sin(n*2.3),y+(3+n*.48)*k,z+k*cos(n*2.3)];
    box(p,[2.32*k,1.78*k,2.36*k],n===3?turf[i]:n?leaf:0x155245,stone);
  }
}
function building(x,z,k,j) {
  const h=3.5+k*12,w=3.75;
  box([x,h/2,z],[w,h,w],j%2?0x308ca1:0x475787,windows);
  for(const s of sides) for(const q of sides)box([x+1.87*s,h/2,z+1.87*q],[.22,h,.22],cream);
  box([x,h,z],[4.28,.64,4.28],white);
  box([x-.67,h+.64,z],[1.83,1.42,2.4],steel,alloy);
  box([x,h*.7,z],[4.04,.28,4.04],j%2?0x59ecde:gold,lamp);
  if(j%3===0)box([x,h+1.8,z],[.11,3,.11],ink);
}
function landmark(i,x,z,m) {
  if(i===0)return building(x,z,rand(m),m);
  if(i===2||i===3)return plant(x,0,z,.72+rand(m),i,m);
  if(i===4){
    for(let j=0;j<6;j++){
      const h=1+rand(m*12+j)*3;
      box([x+sin(j),h*.5,z+cos(j)],[.5,h,.48],j%2?0xff705b:0xefbd77);
    }
    return;
  }
  const h=1.2+rand(m)*3.9;
  for(let j=0;j<4;j++){
    const u=4.3-j*.72;
    box([x,h*j*.53+.41,z],[u,h*.54,u],j===3?turf[i]:j%2?soil[i]:palette[i],stone);
  }
}
// Every block has genuine relief, even when the adjacent face turns away.
// The centre strip is road or river, so the migration can round a corner.
function terrain(i,n,low,stage){
  const row=n%3-1, col=Math.floor(n/3)-1, water=i===4;
  return model(()=>{
    cut([0,-.86,0],[19.84,1.54,19.84],soil[i],water?deck:stone,.23);
    for(const s of sides){
      box([s*9.84,-1.52,0],[.11,.24,19.6],gold,alloy);
      box([0,-1.52,s*9.84],[19.6,.24,.11],gold,alloy);
    }
    if(!row){
      if(!water)box([0,-.056,0],[19.79,.12,8.2],i===0?0x414a63:turf[i],stone);
      for(const s of sides){
        box([0,.017,s*4.01],[19.79,.12,.16],water?ice:cream);
        if(i===0){
          box([0,.11,s*6.85],[19.9,.35,5.26],0x9ea6a4,stone);
          for(let j=0;j<4;j++)box([j*5-7.5,.04,.12*s],[2.4,.036,.083],gold);
          if(!stage||s>0)for(const x of [-8,7]){
            box([x,2.34,5.1*s],[.153,4.73,.154],coal,alloy);
            box([x,4.74,4.39*s],[.24,.15,1.72],ink);
            box([x,4.57,3.91*s],[.34,.18,.95],cream,lamp);
          }
        }
        for(let j=0;j<4;j++){
          const x=-7.6+j*5;
          if(stage&&s<0) {
            box([x,.32,-7.86],[2.3,.32,1.23],coal,stone);
            box([x,.67,-7.86],[2.04,.56,.94],0x198441,stone);
            for(let l=-2;l<3;l++)box([x+l*.37,.98,-7.8],[.25,.19,.26],(j+l)%2?gold:cream);
          }else if(i===0)plant(x,.26,s*8,.56+rand(n*15+j)*.37,0,j);
          else if(i===4 || j%2)landmark(i,x,s*8.2,23*j+n);
          else plant(x,0,s*7.2,.7,i,j);
        }
      }
      if(i===0&&!col)for(let j=0;j<8;j++)box([j*.89-3.11,.067,0],[.51,.055,7.78],white);
    }else {
      if(stage&&row<0) {
        // Public gardens and a reflecting pool on the camera side.
        for(let h=0;h<3;h++){
          box([0,.052,h*6-6],[18,.29,4.6],i===0?0x388c8d:soil[i],i===0?6:stone);
          box([0,.23,h*6-3.7],[19,.34,.45],cream);
          for(let j=0;j<6;j++)box([j*3-7,.26,h*6-6],[1.2,.25,.8],turf[i],stone);
        }
      }else for(let j=0;j<(low?6:11);j++){
        const seed=i*163+n*13+j;
        const x=low?(j%3-1)*5.7:(j%4-1.5)*4.54,z=low?(Math.floor(j/3)-.5)*10:(Math.floor(j/4)-1)*6*row;
        landmark(i,x,z,seed);
        if(j%3===2)plant(x-1,0,z+2.57,.52,i,j);
      }
    }
    if(!low)for(let j=0;j<36;j++){
      const x=rand(n*79+j)*19-9.5,z=rand(n*842+j)*19-9.5;
      if(!row&&abs(z)<4.35)continue;
      box([x,.05,z],[.3+rand(68*j)*.56,.2+rand(298+j)*.58,.56],j%3?turf[i]:palette[i],stone);
    }
  });
}
const surfaces=new Map();
function getTile(i,n,low,stage){
  const id=i*20+n+(low?10:0)+(stage?150:0);
  if(!surfaces.has(id))surfaces.set(id,terrain(i,n,low,stage));
  return surfaces.get(id);
}
// Warm one mesh per frame during the street shots. Direct chapter jumps
// can still ask for any tile immediately.
export function warmup(w,light){
  const queue=[];
  const face=(i,low,stage)=>{for(let j=0;j<9;j++)queue.push([i,j,low,stage]);};
  for(let i=1;i<6;i++)face(i,light,false);
  face(0,light,false);
  for(let i of [4,1,5])face(i,light,true);
  if(!light)for(let i=0;i<6;i++)face(i,true,false);
  return ()=>{if(queue.length)w.prepare?.(getTile(...queue.shift()));};
}
export function patch(w,f,i,n,low=false,stage=false){
  w.put(getTile(i,n,low,stage),f);
}
const marker=model(()=>{
  for(const s of sides) {
    box([0,.13,s*2.76],[19.96,.61,.91],0xffb024,14);
    for(let i=0;i<4;i++)strut([-8+5*i,.24,s*1.62],[-6+5*i,.24,0],.61,.76,cream,14);
  }
});
const cell=model(()=>{
  cut([0,0,0],[19.65,19.65,19.65],0x17384b,tiles,.047);
  for(const s of sides)for(const q of sides){
    box([s*8.95,q*8.95,0],[1.25,1.25,19.55],gold,alloy);
    box([0,s*8.95,q*8.95],[19.55,1.25,1.25],gold,alloy);
  }
});
export function faceAt(base,i){
  return join(join(base,orientations[i]),rot([0,30,0]));
}
export function part(w,f,n,i,lite=false) {
  const x=Math.floor(n/3)-1,z=n%3-1;
  patch(w,join(f,rot([20*x,0,20*z ])),i,n,lite,true);
}
export function globe(w,f,t,{angle=0,gap=0,lit=0,light=false,travel=0,city=false,scan=false}={}){
  const layers=[-1,0,1].map(j=>join(f,rot([0,j*gap,0],!j?angle:0)));
  for(const x of [-1,0,1])for(const y of [-1,0,1])for(const z of [-1,0,1])
    w.put(cell,join(layers[1+y],rot([x*(20+gap),y*20,z*(20+gap)])));
  for(let i=0;i<6;i++){
    const d=orientations[i];
    for(let n=0;n<9;n++){
      const x=Math.floor(n/3)-1,z=n%3-1;
      const y=Math.round(d[1][1]*x+d[2][1]+d[3][1]*z);
      const p=join(faceAt(layers[y+1],i),rot([x*(20+gap)+d[2][0]*gap,0,z*(20+gap)+d[2][2]*gap]));
      if(!w.visible(p[0],24))continue;
      patch(w,p,i,n,light||w.range(p[0])>162,city&&i===0);
      if(scan&&!z&&i<4)w.put(marker,join(p,rot([0,.38,0])));
      if(scan&&!x&&i>=4)w.put(marker,join(p,rot([0,.38,0],PI/2)));
      if(lit>0&&!z)for(const s of sides){
        block(w,p,[0,.27,s*3.64],[19.8,.21,.49],gold,true);
        const q=point(p,[(t*11)%20-10,.41,s*3.64]);
        w.sprite(q,3.1,3.1,0xffdf63,lit);
      }
    }
  }
  if(travel>0)for(let i=0;i<36;i++){
    const u=(i*6.667+travel*6)%240, side=Math.floor(u/60);
    const x=u%60-30,sideFrame=faceAt(f,side);
    // Walk around the arris rather than teleport between gravity fields.
    let root=sideFrame;
    let offset=x;
    if(x>28||x<-28){
      const corner=x>0?side:(side+3)%4;
      const d=x>0?x-28:x+32;
      root=join(faceAt(f,corner),rot([30,0,0],0,0,-d*PI/8));
      offset=.32*(d-2);
    }
    const p=join(root,rot([offset,.16,1.43*sin(18*i)],0,0,0,.94+rand(i)*.51));
    deer(w,p,t+i,1.64);
    if(i%2===1) {
      const j=i%4===1?4:5;
      deer(w,join(faceAt(f,j),rot([x,.12,1.16*sin(i)],0,0,0,1.31)),t-i,1.5);
    }
  }
}
const island=model(()=>{
  cut([0,-1,0],[10,1.85,10],0x43af62,stone);
  for(let i=0;i<4;i++)box([0,-2-i*1.55,0],[10-i*2,1.65,10-i*2],i%2?ink:0x205c69,stone);
  plant(0,0,0,1.12,2,3);plant(-2.84,0,2.6,.67,2,1);
  box([0,-8.47,0],[2,.41,2],gold,lamp);
});
export function distance(w,t,low){
  for(let i=0;i<(low?45:77);i++){
    const a=i*2.4,r=218+rand(8*i)*264;
    const p=[r*sin(a),554+173*rand(i+29)+6*sin(t*.49+i),r*cos(a)];
    if(w.visible(p,44))w.put(island,rot(p,a+t*.032,0,.055*sin(i+t),.67+2.52*rand(i+25)));
    if(i%2===0)w.sprite([p[0],p[1]-71,p[2]],220,97,0xfff4fe,.64,i%4?0:1,0,false);
  }
  for(let j=0;j<(low?64:138);j++){
    const a=j*2.41+t*.12,r=25+rand(j*7)*104;
    const p=[cos(a)*r,543+((rand(j*51)*125+t*2)%125),sin(a)*r];
    w.sprite(p,1.34,1.34,0xffe77f,.81);
  }
}
