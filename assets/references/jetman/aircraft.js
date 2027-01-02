import {tau,PI,sides,rot,join,point,look,lerp,len,sub,size} from './math.js';
import {model,group,face,box,plate,strut,tube,loop,oval,hull,paint,alloy,glass,lamp,tiles,rgb} from './mesh.js';

const steel=0x91aabd,white=0xe2e5dc,dark=0x18283e,jet=0x0b1224,silver=0xc9e3eb,gold=0xffad32;
export const colours=[0xe52525,0x2265da,0xffb411,0x282435,0xf4f4ee];
export const beacons=[0xff5035,0x31bcff,0xffcc43,0xe496ff,0xffeeee];
export const exhaust=0xa3f2ff;
export const cylinder=model(()=>tube([0,0,0],[0,0,1],1,0xffffff,lamp,6));
export const bar=model(()=>box([0,0,0],[1,1,1],0xffffff));
export const streak=model(()=>box([0,0,0],[1,1,1],0xffffff,lamp));
export function beam(w,a,b,r,c,light=1,mesh=streak) {
  w.put(mesh,size(look(lerp(a,b,.5),b),r,r,len(sub(b,a))),rgb(c),light);
}
function engine(x,y,z,r,col) {
  group(rot([x,y,z],0,0,0,r),()=>{
    tube([0,0,0],[0,0,3.8],1.07,dark,alloy,18,1.33);
    tube([0,0,-.1],[0,0,.21],1.12,steel,alloy,18);
    tube([0,0,-.12],[0,0,-.1],.94,jet,paint,18);
    tube([0,0,-.14],[0,0,-.125],.68,col,lamp,18);
    tube([0,0,-.16],[0,0,-.15],.46,white,lamp,18);
    for(let i=0;i<16;i++)group(rot([0,0,0],0,0,tau*i/16),()=>{
      box([0,1.07,.82],[.28,.105,1.07],steel,alloy);
      box([0,.819,-.126],[.14,.14,.08],col,lamp);
    });
  });
}
// The silhouettes progress from a needle nose through a split tail, an
// armoured delta and a black scythe to swept white wings with upturned tips.
const jets=colours.map((col,i)=>model(()=>{
  const wing=[8,8.6,9.6,9,10.2][i],sweep=[-4,-6,-2.6,-7,-1.5][i],length=[9,8,6.3,10,8][i];
  const trim=i===4?0xed5555:i===3?0xd59fff:white;
  hull([[-6.3,.68,.57],[-4.4,1.36,.94],[1.9,1.59,1.12],[4,.95,.63],[length,.08,.086,-.37]],col,tiles);
  hull([[-5,.88,.46,-.6],[3,1.09,.67,-.56],[length-.83,.16,.14,-.4]],dark);
  // Red is seen only after the seat and canopy have separated.
  if(i===0){
    box([0,1.09,.75],[1.59,.15,3.66],0x0b1020,alloy);
    for(const s of sides){
      strut([s*.82,1.23,-1.14],[s*.68,1.17,2.66],.094,.089,steel,alloy);
      for(let n=0;n<6;n++)box([s*.76,1.28,-.74+n*.56],[.092,.03,.17],gold);
      strut([s*.71,1.11,-.81],[s*.69,1.58,-1.21],.13,.13,dark);
    }
    box([0,1.21,2.35],[1.34,.36,.37],dark);
    for(let n=0;n<5;n++)box([n*.22-.44,1.31,2.14],[.15,.061,.047],n===2?gold:exhaust,lamp);
  }else{
    hull([[-2,.94,.35,.93],[.3,1,1.12,.91],[2,.92,1.14,.85],[4.4,.29,.32,.64]],jet,glass,14);
    for(const [z,k,y] of [[.24,1.02,.94],[2,.93,.91]])group(rot([0,y,z],0,.17),()=>loop([0,0,0],k,.072,steel,alloy,12,0,PI));
  }
  for (const s of sides) group(rot(),()=>{
    const W=wing*s, tip=[W,sweep];
    const wingPlate=(points,y,h,c,m=0,inset=1)=>plate(points.map(([x,z])=>[x*s,z]),y,h,c,m,inset);
    wingPlate([[1,3.3],[wing,sweep],[wing-.45,sweep-1.04],[3,-4.98],[1,-4.55]],.11,.34,col,tiles,.95);
    wingPlate([[1,3.4],[wing,sweep],[wing-.43,sweep-.16],[1.1,2.88]],.18,.28,trim);
    wingPlate([[1.17,1.5],[wing*.78,sweep-.21],[wing*.59,sweep+.12],[1.25,.48]],.295,.05,trim);
    wingPlate([[2.23,-3.1],[wing-.65,sweep-1],[wing-1,sweep-1.5],[2.2,-4.4]],-.06,.19,steel,alloy);
    for(let j=0;j<4;j++) {
      const x=s*(2.49+j*.8);
      strut([x,.294,-3.3],[x+.24*s,.294,-1.45-j*.38],.052,.046,dark);
    }
    const x=s*1.63;
    group(rot([x,-.12,-.8]),()=>{
      hull([[-4.74,.73,.75],[-2,1,1],[2.85,.79,.68],[4,.59,.5]],col,tiles,10);
      tube([0,0,3.99],[0,0,4.12],.48,dark,alloy);
      box([0,.92,-2.04],[.52,.14,1.61],jet);
      for(let k=0;k<6;k++)box([0,1.01,-2.72+k*.25],[.53,.044,.091],steel,alloy);
      group(rot([0,.44,-2.4],0,0,-s*(i===3?.74:.4)),()=>{
        if(i===0){
          // Match the stump in both mirrors. A ragged lip and the exposed
          // spar replace the striped fins removed by the lock tooth.
          box([0,.47,-1.62],[.32,.29,2.46],dark,alloy);
          for(let k=0;k<7;k++){
            const z=-2.74+k*.34, h=.24+((k*5)%7)*.081;
            strut([0,.45,z],[.11*s,.5+h,z-.18],.17,.28,k%3?col:steel);
            box([.11*s,.51+h,z-.18],[.18,.056,.23],k%2?gold:0xfe4811,lamp);
          }
          return;
        }
        const height=[0,2.9,1.46,2.9,2.45][i];
        const fin=(v,c)=>face(v.map(([y,z])=>[0,y,z]),c);
        fin([[0,1.86],[height,-1.66],[height,-2.86],[0,-2.76]],col);
        fin([[height,-1.66],[height+.36,-2.07],[height+.36,-2.82],[height,-2.86]],trim);
        box([0,height+.31,-2.7],[.13,.127,.42],beacons[i],lamp);
        for(const side of sides)face([[.016*side,.71,-.41],[.016*side,height*.83,-1.74],[.016*side,.76,-1.17],[.016*side,.46,-.84]],trim);
      });
    });
    engine(x,-.12,-6.08,.74,exhaust);
    if(i!==0)wingPlate([[.4,-3.28],[4.01,-6.08],[3.88,-6.72],[.68,-5.73]],.16,.21,col);
    if(i!==0)wingPlate([[2.8,-5.14],[4.01,-6.09],[3.92,-6.51],[2.7,-5.61]],.19,.22,trim);
    const tipY=i===4?1.5:.48;
    strut([W-s*.42,.18,sweep-.58],[W,tipY,sweep-1],.18,.43,trim);
    tube([W,tipY,sweep-1.33],[W,tipY,sweep+.48],.112,dark,alloy,7);
    oval([W,tipY,sweep-.42],[.15,.149,.3],beacons[i],lamp,7,4);
    strut([1.07*s,.16,3.33],[.08*s,-.22,length-.8],.124,.13,white);
    const dx=3.8*s;
    tube([dx,-.27,-3.8],[dx,-.27,.74],.17,steel,alloy,10,.26);
    tube([dx,-.27,.74],[dx,-.27,1.52],.26,jet,paint,10,.016);
  });
  tube([0,-.37,length],[0,-.46,length+.81],.069,silver,alloy,6,.02);
}));
export function bird(w,i,f,throttle=1,scale=1) {
  w.put(jets[i],f);
  for(const side of sides){
    const e=join(f,rot([side*1.63,-.12,-6.18],PI));
    const head=e[0];
    w.sprite(head,4.6*scale,4.6*scale,0x63eaff,.87*throttle);
    w.sprite(head,11*scale,.27*scale,0x52caff,.86*throttle);
    for(let j=0;j<9;j++){
      const q=j/9, p=point(e,[0,0,(.21+q*4.2)*throttle]);
      const d=scale*(1.68-.81*q);
      w.sprite(p,d,d,j<2?0xcdffff:0x42bcff,(1-q)*throttle*.85,3,0,true);
      if(j===2)w.sprite(p,5*scale,5*scale,0x28caff,.46*throttle);
    }
  }
}
// The hunters split down the middle like the double image of a reflection.
const sickle=model(()=>{
  hull([[-5,.31,.47],[-2,1.44,1.2],[3,.76,.72],[6,.031,.035]],0x363252,alloy,8);
  for(const s of sides) {
    const panel=(v,y,h,c,m=paint)=>plate(v.map(([x,z])=>[x*s,z]),y,h,c,m,.965);
    panel([[.27,2.6],[6.93,4.41],[8.3,3.48],[3,-2.9],[.6,-3.98]],0,.54,0x36284b,alloy);
    panel([[2.2,1.1],[7.84,5.6],[8.3,3.48],[4,-1.74]],.21,.31,0x91327f,tiles);
    panel([[5,2.51],[9.2,9],[8.35,3.42],[6,-.41]],.01,.32,0xea7296,alloy);
    strut([1*s,.42,1.47],[7.3*s,.42,3.97],.12,.16,0xff528d,lamp);
    strut([1.8*s,.18,-3.18],[3.4*s,2.6,-6.2],.36,.52,0x90275a,alloy);
    for(let j=0;j<4;j++)box([s*(2.1+.62*j),.34,-1.6+.51*j],[.23,.14,1.4],0xff528d,lamp);
  }
  oval([0,.65,1],[1.18,.85,2.2],0xe91852,glass);
});
export function hunter(w,f,k=1) {
  w.put(sickle,f);
  const center=point(f,[0,.1,-4.9]);
  w.sprite(center,9*k,8*k,0xff197d,.92);
  w.sprite(center,21*k,.46*k,0xff2999,.85);
}

// The low ambusher has a split nose, a square jaw and two eyes. It stays
// head-on across both attacks. The swept pursuer is seen from behind.
const fork=model(()=>{
  for(const s of sides){
    const panel=(pts,y,h,col)=>plate(pts.map(([x,z])=>[s*x,z]),y,h,col,alloy,.94);
    panel([[0,2],[4,5],[10,1],[8,-6],[3,-4],[0,-6]],0,1.4,0x281932);
    panel([[2,4],[7,8],[11,5],[12,0],[7,2]],.19,.81,0x94184e);
    strut([s*1,1,0],[s*7,4,-3],1.3,2,0x992961,alloy);
    strut([s*7,4,-3],[s*11,5,2],1.1,1.6,0x5f274c,alloy);
    strut([s*7,4.8,-3],[s*11,5.8,2],.14,.19,0xff8371,lamp);
    tube([s*2,0,-4],[s*2,0,6],1.52,0x424269,alloy,12,1.22);
    tube([s*2,0,6],[s*2,0,6.4],.97,0x200724,paint,12);
    tube([s*2,0,6.4],[s*2,0,6.5],.68,0xff4331,lamp,12);
    for(let j=0;j<4;j++)box([s*(5+j),.9,3.31-j*.42],[.37,.26,1.96],0xff606c,lamp);
  }
});
export function gunship(w,f,charge){
  w.put(fork,f);
  for(const s of sides){
    const muzzle=point(f,[s*2,0,6.6]);
    w.sprite(muzzle,4+5*charge,4+5*charge,0xff4154,.94);
    w.sprite(muzzle,12+19*charge,.35+charge*.26,0xffb570,.55+.4*charge);
  }
}
