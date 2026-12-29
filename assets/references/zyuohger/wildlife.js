// The articulated animals face +X. The gold bearing at each fold stays
// fixed to its parent as the next section opens out of the travel cube.
import {tau,cos,sin,sides,rot,join,size,ease,abs} from '../jetman/math.js';
import {model,group,box,plate,face,strut,tube,lamp,alloy} from '../jetman/mesh.js';
import {ink,coal,gold,bronze,white,cream,red,green,blue,ice,rose,cut,front,ring,block} from './form.js';
const fur=[blue,gold,red,green,white];
const joint=(x,y,z,s,r)=>{
  for(const [i,c] of [ink,gold,coal,ice].entries())
    tube([x,y,z+s*i*.08],[x,y,z+s*(i+1)*.08],r*(1-i*.26),c,i===3?lamp:alloy,10);
};
const heads=fur.map((c,i)=>model(()=>{
  if(i===0){
    cut([.52,0,0],[2.6,1.48,2.1],blue,1);
    cut([1.99,-.12,0],[1.84,.91,1.54],blue,1);
    cut([1.37,-.64,0],[2.33,.35,1.78],white);
    for(const s of sides) {
      box([1.65,-.39,s*.89],[2.04,.32,.15],ink);
      for(let j=0;j<7;j++)front([[.78+j*.27,-.28],[.9+j*.27,-.5],[1.02+j*.27,-.28]],s*.99,.09,white);
    }
  }else{
    cut([0,0,0],[2.05,2.27,2.13],c,1);
    cut([1,-.41,0],[1.3,.85,1.52],i===2?gold:cream,1);
    if(i===2)front([[1,.16],[1.87,-.02],[2.05,-.7],[1.4,-.49]],0,1.23,gold);
    else if(i!==3)cut([1.62,-.2,0],[.31,.36,.54],ink);
    if(i===1)for(let j=0;j<14;j++) group(rot([-.58,0,0],0,j*tau/14,0),()=>{
      cut([0,1.34,0],[1.04,1.2,.72],j%2?bronze:0xe5770b,1);
      box([.55,1.52,0],[.15,.76,.52],gold,1);
    });
  }
  for(const s of sides){
    const z=s*1.11;
    strut([.04,.56,z],[.94,.19,z],.29,.28,ink);
    box([.67,.24,z+s*.044],[.53,.16,.14],i===0?rose:ice,lamp);
    if(i===1||i===4) {
      front([[-1,.81],[-.88,1.64],[-.05,1.04]],s*.81,.37,c);
      cut([1.1,-.86,s*.59],[.22,.68,.23],white,1);
    }
    if(i===4)for(let j=0;j<3;j++)strut([-.93,.84-j*.53,z],[-.26,.62-j*.49,z],.18,.18,ink);
    if(i===3) {
      cut([-.42,0,s*1.53],[.8,2.69,1.3],0x15644a,1);
      cut([0,0,s*1.59],[.3,2.21,1.14],green);
      joint(-.37,.12,s*2.16,s,.61);
      strut([.94,-.68,s*.83],[1.99,-1.13,s*1.14],.34,.34,cream);
      strut([1.99,-1.13,s*1.14],[2.58,-.71,s*1.19],.28,.28,cream);
    }
    if(i===2)for(let j=0;j<3;j++)strut([-.21,.39-j*.41,z],[-1.53,.85-j*.47,z],.24,.22,gold,1);
  }
}));
const trunks=fur.map((c,i)=>model(()=>{
  const h=i===3?2.86:2.12;
  cut([0,0,0],[4.84,h,2.63],coal);
  cut([0,.34,0],[4.58,h*.91,2.72],c,1);
  for(const s of sides){
    const z=s*1.4;
    box([0,-.29,z],[4.37,.32,.16],ink);
    for(let j=0;j<4;j++)strut([.25*j-.49,.86,z],[.25*j-.31,.41,z],.12,.14,i===4?ink:gold);
    for(const x of [-1.54,1.54])joint(x,-.2,z,s,.62);
    if(i===0)plate([[-.41,0],[.34,0],[-1.65,s*3.7],[-2.32,s*3.3]],-.46,.27,c,1);
    if(i===4)for(let j=0;j<3;j++)strut([-1.92+j*.74,1.2,z],[-1.58+j*.74,.38,z],.28,.19,ink);
  }
  if(i===0)front([[-1.04,.61],[.71,.61],[-1.11,2.69]],0,.46,blue,1);
  if(i===2)for(let j=-2;j<=2;j++)box([-2.94,.26,j*.63],[2.34,.32,.61],j%2?cream:red,1);
}));
const limbs=fur.map((c,i)=>model(()=>{
  cut([0,-.69,0],[1.08,1.54,1.01],c);
  box([0,-.67,0],[1.11,.21,1.05],ink);
  cut([.16,-1.44,0],[1.47,.59,1.19],i===3?0x15513b:coal);
  for(const s of [-1,0,1])cut([.84,-1.51,.35*s],[.33,.38,.28],cream);
}));
const wing=model(()=>{
  cut([0,0,1.64],[2.16,.65,3.14],red,1);
  for(let j=0;j<7;j++){
    const z=j*.78;
    const x=-.46*z;
    plate([[x+1,z],[x+1.14,z+.78],[x-1.68,z+1.48],[x-2.32,z+.74]],.1-j*.04,.34,j<4?red:0x911832,1);
    strut([x+.72,.3-j*.04,z+.02],[x-.52,.22-j*.04,z+.91],.22,.18,gold,1);
    strut([x-1.84,.1-j*.04,z+.54],[x-2.28,.1-j*.04,z+.88],.23,.2,cream);
  }
});
const tail=model(()=>{
  for(const s of sides)front([[-1.48,0],[.2,.23*s],[-.26,2.36*s],[-1.27,1.16*s]],0,.31,blue,1);
});
const pod=model(()=>{
  cut([0,0,0],[4.35,4.35,4.35],0xffffff,1);
  for(const s of sides){
    for(const a of [-1,1]){
      box([0,s*1.32,a*2.17],[4,.12,.06],gold,1);
      box([s*2.17,0,a*1.32],[.06,4,.12],ink);
    }
    ring(0,0,2.2*s,1,.23,gold,1,12);
  }
});
export function beast(w,f,i,t,open=1,speed=1) {
  const k=ease(open,0,.8);
  if(k<1)w.put(pod,size(f,1-k*.45,1-k*.5,1-k*.47),[16,8,0].map(a=>((fur[i]>>a)&255)/255));
  if(k<.01)return;
  const run=t*speed,fold=ease(open,.28,1);
  const spin=i===0?.076*sin(run*4):0;
  const a=join(f,rot([0,.133*cos(run*8),0],spin,.03*sin(run*4),.05*sin(run*4),k));
  w.put(trunks[i],a);
  const h=join(a,rot([2.85*fold,.21+.23*fold,0],0,0,.13*sin(run*4)+1.42*(1-fold),.2+.8*fold));
  w.put(heads[i],h);
  if(i===0) {
    let fin=join(a,rot([-2,.07,0]));
    for(let j=0;j<4;j++){
      fin=join(fin,rot([-.66,0,0],.22*sin(run*5+j*.8)));
      block(w,fin,[0,0,0],[1.1,1.63-.3*j,1.78-.33*j],j===2?gold:blue);
    }
    w.put(tail,fin);return;
  }
  if(i===2){
    for(const s of sides) {
      let v=join(size(a,1,1,s),rot([.61,.87,1.15],-1.22*(1-fold),.49*sin(run*4.1),0,.21+.79*fold));
      w.put(wing,v);
      v=join(v,rot([-1.87,0,4.91],-.18,.45*sin(run*4.1-1.17),0,.79));
      w.put(wing,v);
    }
    return;
  }
  if(i===3) {
    let f1=join(h,rot([1.55,-.4,0],0,0,.58+.49*sin(run*2.5)));
    for(let j=0;j<7;j++){
      f1=join(f1,rot([0,-.45,0],0,0,.27+.11*cos(run*2.5-j*.5)));
      block(w,f1,[0,0,0],[.73-j*.038,.65,.75-j*.04],j%2?green:0x19553b);
    }
  }else{
    let f1=join(a,rot([-2.2,.51,0],0,0,-.21));
    for(let j=0;j<8;j++){
      f1=join(f1,rot([-.46,0,0],.18*sin(run*5-j*.49),0,.12*sin(run*3-j*.66)));
      block(w,f1,[0,0,0],[.66,.37,.38],i===1?gold:j%2?white:ink);
    }
  }
  for(const side of sides)for(const end of sides){
    const stride=(i===3?.26:.59)*side*end*sin(run*4.7);
    const frame=join(a,rot([1.5*end,-.59,1.12*side],0,0,stride+1.48*end*(1-fold),.24+.76*fold));
    w.put(limbs[i],frame);
  }
}
const body=model(()=>{
  cut([0,1.2,0],[1.77,.81,.69],0xb65721,5);
  strut([.67,1.27,0],[1,2.01,0],.54,.46,0xc57730,5);
  cut([1.16,2.06,0],[.68,.56,.64],0xdb883f);
  cut([1.53,1.95,0],[.4,.29,.45],cream);
  box([1.75,2,0],[.12,.16,.33],ink);
  for(const s of sides){
    box([1.26,2.12,s*.33],[.12,.16,.06],ink);
    strut([.95,2.24,s*.19],[.84,2.61,s*.41],.19,.16,bronze);
    for(let j=0;j<4;j++)box([-.51+j*.27,1.33+j%2*.1,s*.35],[.13,.1,.04],cream);
  }
  box([-.9,1.4,0],[.39,.24,.28],cream);
});
const leg=model(()=>{
  box([0,-.49,0],[.19,.92,.19],bronze);
  box([.03,-.92,0],[.25,.2,.22],ink);
});
export function deer(w,f,t,pace=1){
  const a=join(f,rot([0,.09*abs(cos(t*5*pace)),0]));
  w.put(body,a);
  for(const s of sides)for(const j of sides)w.put(leg,join(a,rot([s*.59,.96,j*.2],0,0,.48*s*j*sin(t*5*pace))));
}
