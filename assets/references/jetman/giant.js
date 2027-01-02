import {controls} from './controls.js';
// The installed machine at season twelve. Local XY units follow the vector
// robot drawing, measured upwards from the soles. All limbs are mechanical.
import {sin,cos,PI,sides,rot,join,point,look,size,add,sub,len,lerp,ease,pulse,bell} from './math.js';
import {model,group,box,plate,strut,tube,face,alloy,lamp,tiles,rgb} from './mesh.js';
import {bar} from './aircraft.js';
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
  vents(0,0,-7.9,3,16);
  for(const s of sides){
    for(let j=0;j<5;j++)round(s*9,1-j*2.54,-8,.47,white);
    strut([s*10,6.5,-8.42],[0,4.5,-8.42],.54,.6,gold,lamp);
    strut([0,-16,-8],[6*s,-14,-8],.84,.82,white);
  }
  box([0,-11,-8],[15,1.7,.97],aqua,lamp);
  for(const j of [-1,0,1])box([j*8,1,4],[3,27,4],black,tiles);
});
// Serrated break in the upper louvre. The same mesh follows the left
// assembly off the aircraft, under Gold and onto the hip.
const torn=model(()=>{
  front([[-18,11],[-13,6],[-9,10],[-5,3],[0,2],[-5,-3],[-15,-1]],-9.14,.64,black);
  for(const [a,b] of [[[-17,10],[-13,6]],[[-13,6],[-9,9]],[[-9,9],[-5,3]],[[-5,3],[0,2]],[[0,2],[-6,-3]]]){
    strut([...a,-9.63],[...b,-9.63],.87,.62,0xff8830,lamp);
  }
  for(let i=0;i<4;i++)strut([-11+i*2.52,0,-9.62],[-12+i*3,-2,-11+i*.34],.94,.6,steel,alloy);
});
export function blade(w,frame,s,damaged=true){
  const facing=size(frame,-s,1,1);
  w.put(guard,facing);
  if(s<0 && damaged)w.put(torn,facing);
}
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
// One continuous rig at the east pier. The launch cradle and the catch
// share a wrist transform. The opposite hand stays on the suspension tower.
export function pose(t){
  const {asymmetric}=controls(t);
  const outbound=1-ease(t,17,27), reach=ease(t,144,156), scoop=ease(t,158,170);
  const brace=ease(t,182.6,186.5),recovery=ease(t,202,213);
  const lower=ease(t,171,176),stop=bell(t,171.46,.89);
  const h=-13*stop-48*brace+41*recovery;
  // Counter the torque with the loaded palm. As the second blade
  // catches, the wrist swings back across the protected channel.
  const balance=pulse(t,189.6,194.8,199,212);
  const hand=[-123+34*outbound+53*scoop-28*brace+85*balance,
    167+31*outbound+49*reach+159*scoop-182*lower+48*recovery+h+19*balance,
    -59-120*outbound-64*reach-52*scoop-22*lower-84*balance];
  const twist=-.24*asymmetric+.064*bell(t,194,1.51);
  const core=join(root,rot([-19*asymmetric,h,0],twist,0,.083*asymmetric));
  const seat=join(root,rot(hand,-.27*ease(t,168,176)-.89*balance,-.056-.14*stop-.21*ease(t,180,188),.06*asymmetric));
  const grip=ease(t,26,35)*(1-ease(t,206,215));
  const anchor=join(root,rot(lerp([129,212,-50],[231,261,74],grip),0,-1.37,1.44));
  const fingers=outbound*(.54-.3*pulse(t,5,6,7,8)-.68*ease(t,12.5,14.6))+
    (1-outbound)*(.32-.49*reach+.39*scoop+.41*stop-.39*recovery);
  return {core,seat,brace,balance,recovery,twist,h,anchor,grip,curl:fingers};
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
    const wrist=s===-1 ? seat : pose.anchor;
    const mid=lerp(shoulder,wrist[0],.47);
    const elbow=add(mid,[s*(s<0?42+31*pose.balance:24),-29,11]);
    limb(w,shoulder,elbow,6.4,.86);
    limb(w,elbow,point(wrist,[0,0,26]),6,.82);
    fingers(w,wrist,s===-1?pose.curl:.29+.61*pose.grip,-s);
  }
}
