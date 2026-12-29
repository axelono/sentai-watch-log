// The installed machine at season twelve. Local XY units follow the vector
// robot drawing, measured upwards from the soles. All limbs are mechanical.
import {sin,cos,rand,abs,PI,tau,min,max,sides,rot,join,point,look,size,add,sub,len,lerp,mul,step,ease,mix,pulse,bell} from './math.js';
import {model,group,box,plate,strut,tube,loop,face,oval,paint,alloy,glass,lamp,tiles,rgb} from './mesh.js';
import {beam,bar} from './aircraft.js';
const dark=0x172237,black=0x08121d,steel=0x697f92,silver=0xc4d3de,white=0xf4efdb;
const red=0xcb2720,blue=0x284ea9,gold=0xff9a29,aqua=0x76eaff;
export const base=[0,0,13330],ratio=.65;
export const root=rot(base,0,0,0,ratio);
export const metres=p=>point(root,p);
const front=(shape,z,d,c,m=0,k=.91)=>group(rot([0,0,z],0,PI/2),()=>plate(shape,0,d,c,m,k));
const round=(x,y,z,r,c,m=alloy)=>tube([x,y,z],[x,y,z+.72],r,c,m,12);
function vents(x,y,z,n,width){
  for(let j=0;j<n;j++)box([x,y-2.5*j,z],[width,1.3,.71],black);
}
function bearing(x,y,z,r){
  for(const [j,c] of [dark,steel,black,silver,dark,gold].entries())round(x,y,z-j*.84,r*(1-j*.151),c,j===5?lamp:alloy);
  for(let i=0;i<8;i++)round(x+r*.76*sin(i*PI/4),y+r*.76*cos(i*PI/4),z-2.12,r*.063,white);
}
const shoe=model(()=>{
  const foot=[[-34,-31],[-21,-55],[23,-55],[32,-30],[29,30],[-29,30]];
  plate(foot,4,7,dark,tiles,.96);
  plate(foot,10,7,steel,alloy,.93);
  plate(foot,14,3,black);
  for(const s of sides){
    strut([s*24,10,-38],[s*14,31,-5],7,6,steel,alloy);
    strut([s*24,9,28],[s*14,31,-5],7,6,dark);
    box([s*14,9,-54],[16,3,2],gold,lamp);
  }
  box([0,25,-2],[34,16,36],dark);
  bearing(0,25,-21,10);
});
const pelvis=model(()=>{
  box([0,236,0],[102,21,42],dark,tiles);
  box([0,248,0],[92,8,46],steel,alloy);
  for(const s of sides) {
    box([s*35,222,-3],[28,22,35],steel);
    bearing(s*35,222,-22,12);
    for(let j=0;j<4;j++)box([s*(17+7*j),237,-21],[4,10,3],gold,lamp);
  }
  front([[-20,249],[20,249],[16,224],[0,211],[-16,224]],-24,13,steel,alloy);
  front([[-15,244],[15,244],[10,228],[0,223],[-10,228]],-32,3,black);
  front([[-11,240],[11,240],[0,231]],-35,3,aqua,lamp);
});
const torso=model(()=>{
  // Spinal rack is visible through the gap below the cobalt breastplate.
  for(let j=0;j<7;j++){
    box([0,258+j*12,0],[32+j*2.6,10,30],dark,tiles);
    box([0,258+j*12,-16],[21,6,4],steel,alloy);
  }
  box([0,365,0],[109,65,39],dark,tiles);
  box([0,395,0],[158,19,29],steel,alloy);
  for(const s of sides){
    strut([s*25,256,6],[s*48,365,6],7,9,steel,alloy);
    for(let i=0;i<4;i++){
      strut([s*31,284+7*i,-3],[s*12,305+7*i,-19],4,4,steel);
      box([s*45,346+i*13,-19],[14,11,11],steel,alloy);
      box([s*45,346+i*13,-26],[11,6,5],black);
    }
    bearing(s*51,396,-16,17);
    const shape=[[52,414],[87,420],[96,395],[90,365],[57,370],[48,391]];
    const shell=(v,z,d,col,m)=>front(v.map(([x,y])=>[s*x,y]),z,d,col,m);
    shell(shape,0,41,red,tiles);
    shell([[55,411],[85,416],[90,408],[55,405]],-21,3,0xff5447);
    shell([[54,379],[88,374],[88,370],[57,372]],-19,6,silver,alloy);
    shell([[59,403],[87,407],[84,401],[65,396]],-21,3,dark);
    for(let j=0;j<3;j++)box([s*(61+8*j),385,-21],[5,1.8,1.1],gold,lamp);
    strut([s*20,390,3],[s*28,424,2],7,7,dark);
  }
  front([[-29,411],[29,411],[41,384],[27,326],[0,315],[-27,326],[-41,384]],-19,33,blue,tiles);
  for(const s of sides){
    face([[0,410,-37],[s*32,400,-37],[s*23,338,-37],[0,326,-49]],s===1?0x2b46a3:0x3967ce,tiles);
    strut([s*33,399,-36],[0,382,-49],2.1,3.7,silver,alloy);
    strut([s*31,394,-37],[0,378,-49],1.16,2.15,aqua,lamp);
    strut([s*23,339,-37],[0,326,-49],3,4,steel,alloy);
  }
  for(let j=0;j<4;j++)box([0,315+j*4,0],[54+6*j,3,44],steel,alloy);
  // The helmet isn't installed yet. Open face cage with a tracking optic.
  tube([0,406,0],[0,449,0],12,dark,alloy,14);
  for(const y of [421,430,439])tube([0,y,0],[0,y+4,0],15,silver,alloy);
  box([0,461,0],[29,37,24],black,tiles);
  for(const s of sides){
    box([s*17,468,-1],[6,40,24],steel,alloy);
    box([s*18,467,-10],[9,9,9],silver);
    strut([s*18,486,-14],[s*12,454,-20],3,5,silver,alloy);
    strut([s*12,454,-20],[s*6,446,-11],3,5,steel);
    for(let j=0;j<4;j++)box([s*12,449+9*j,3],[13,3,33],steel);
  }
  box([0,483,0],[38,6,32],steel,alloy);
  box([0,466,-14],[27,11,6],dark);
  box([0,466,-17],[25,4,2],aqua,lamp);
  round(0,466,-19,4,white,lamp);
  vents(0,457,-14,4,11);
});

// Part 12. The same riveted pentagon serves as a jet brake, flies folded,
// then extends in five nested sections from the two hip sockets.
export const guard=model(()=>{
  const plate12=[[-16,20],[16,18],[14,-24],[-12,-20],[-20,4]];
  front(plate12,0,8,dark,tiles);
  front(plate12.map(([x,y])=>[x*.97,y*.97]),-3.8,5.5,silver,alloy);
  front([[-12,16],[12,14],[10,-18],[-9,-15],[-15,3]],-6.7,1.4,steel,tiles);
  front([[-13,14],[11,12],[11,8],[-15,9]],-7.7,1.2,white,alloy);
  front([[-15,7],[11,6],[10,3],[-12,4]],-7.6,1,red);
  for(const s of sides) {
    round(s*12,15,-8,1.1,dark);
    round(s*8,-15,-8,.9,white);
  }
  vents(0,0,-7.9,4,16);
  for(const s of sides){
    for(let j=0;j<5;j++)round(s*9,1-j*2.54,-8,.47,white);
    strut([s*10,6.5,-8.42],[0,4.5,-8.42],.54,.6,gold,lamp);
    strut([0,-16,-8],[6*s,-14,-8],.84,.82,white);
  }
  box([0,-11,-8],[15,1.7,.97],aqua,lamp);
  for(const j of [-1,0,1])box([j*8,1,4],[3,27,4],black,tiles);
});
const palm=model(()=>{
  box([0,0,0],[46,12,45],dark,tiles);
  box([0,6,0],[41,3,41],steel,tiles);
  for(const s of sides) {
    box([s*21,5,0],[4,5,41],silver,alloy);
    box([s*14,8,0],[2,.61,34],gold,lamp);
    for(let i=0;i<7;i++)box([s*18,8,-16+i*5],[3,.4,1.6],black);
  }
  for(let i=0;i<5;i++){
    const z=i*6-12;
    box([0,8,z],[23,.52,4.9],dark,tiles);
    for(const s of sides) {
      tube([s*10,8,z],[s*10,8.4,z],.44,silver,alloy,6);
      box([s*7,8.25,z],[1.3,.12,2],black);
      strut([0,8.29,z+1.5],[s*3,8.29,z-.3],.42,.14,steel,alloy);
    }
  }
  for(let i=0;i<8;i++)for(const s of sides){
    box([12.5*s,7.84,i*4-14],[.61,.58,1.61],aqua,lamp);
    strut([15*s,8.15,i*4-15],[16*s,8.15,i*4-14],.44,.19,black);
  }
  tube([0,0,16],[0,0,33],10,steel,alloy,16);
});
const knuckle=model(()=>{
  box([0,0,-6],[9,10,13],steel,tiles);
  box([0,5,-6],[8,1.5,9],dark);
  box([0,6,-6],[5,.45,1.3],silver);
  tube([-5.2,0,-11],[5.2,0,-11],4.2,dark,alloy,10);
  tube([-5.49,0,-11],[5.49,0,-11],2.2,gold,alloy,10);
});
function fingers(w,base,curl,s) {
  w.put(palm,base);
  for(let i=0;i<5;i++) {
    const thumb=i===4;
    let q=join(base,rot(thumb?[21*s,0,8]:[(i-1.5)*11,0,-21],thumb?-s*.97:(1.5-i)*.082,-.09));
    for(let j=0;j<3;j++){
      const h=thumb?1.07:i===3?.76:i===1?1:.91;
      q=join(q,rot([0,0,0],0,-curl*(j?1.02:.54),0));
      w.put(knuckle,size(q,1,1,h));
      q=join(q,rot([0,0,-11*h]));
    }
  }
}
const joint=model(()=>{
  tube([-10,0,0],[10,0,0],10,steel,alloy,14);
  for(const s of sides){
    tube([s*10,0,0],[s*11,0,0],8,dark,alloy);
    tube([s*11,0,0],[s*12,0,0],4.8,steel,alloy);
  }
});
const rod=model(()=>tube([0,0,0],[0,0,1],1,steel,alloy,8));
function limb(w,a,b,r,k=1){
  const p=look(a,b),d=len(sub(b,a));
  w.put(bar,size(look(lerp(a,b,.48),b),r*1.53,r*1.17,d*.83),rgb(dark));
  for(const s of sides){
    const q=join(p,rot([r*s,0,0]));
    w.put(rod,size(q,r*.26,r*.26,d));
    w.put(rod,size(q,r*.39,r*.39,d*.46));
  }
  for(const z of [.11,.39,.72,.87]){
    const v=join(p,rot([0,0,z*d]));
    w.put(bar,size(v,r*2.75,r*1.69,r*.51),rgb(z>.5?steel:dark));
    w.put(bar,size(join(v,rot([0,0,1.4])),r*2.52,r*1.59,r*.23),rgb(silver));
  }
  w.put(joint,rot(a,0,0,0,k));w.put(joint,rot(b,0,0,0,k));
}
export function pose(t){
  const take=ease(t,160,167), lower=ease(t,168,181), brace=ease(t,190,200), recovery=ease(t,207,217);
  const h=-26*bell(t,167.8,1.36)-48*brace+41*recovery;
  const hand=[-112+50*take-37*brace,304+80*take-181*lower+56*recovery+h,-44-112*take-41*lower];
  const twist=-.32*pulse(t,184,194,197,208)+.12*bell(t,201,2);
  const core=join(root,rot([0,h,0],twist));
  const seat=join(root,rot(hand,-.93*ease(t,164,173),-.07-.14*bell(t,167,1.35),.28*(1-take)));
  return {core,seat,brace,recovery,twist,h};
}
export function colossus(w,t,pose){
  const {core,seat,brace,recovery,h}=pose;
  w.put(torso,core);w.put(pelvis,core);
  w.sprite(point(core,[0,466,-20]),37,10,aqua,.92);
  w.sprite(point(core,[0,466,-20]),62,1.2,white,.67);
  for(const s of sides) {
    const hip=point(core,[s*35,218,0]),knee=metres([s*(47-h*.39),122+h*.56,-18+h*.91]);
    const foot=join(root,rot([s*(64+brace*25),0,s*31],-s*.26));
    w.put(shoe,foot);
    limb(w,hip,knee,6,.82);
    limb(w,knee,point(foot,[0,26,0]),6.6,.96);
    const shoulder=point(core,[s*75,374,0]);
    const wrist=s===-1 ? seat : join(core,rot([124+brace*36,219+brace*108-recovery*74,-39-brace*80],-.44,-1.32,1.37));
    const mid=lerp(shoulder,wrist[0],.47);
    const elbow=add(mid,[s*(s<0?42:24),-29,11]);
    limb(w,shoulder,elbow,6.4,.86);
    limb(w,elbow,point(wrist,[0,0,26]),6,.82);
    fingers(w,wrist,s===-1?.22+.37*bell(t,168,2)-.45*ease(t,209,214):.3+brace*.79,-s);
  }
}
