// Cockpit hardware. Project the instruments on to their own panel, then fit
// the milled surrounds, switch guards and ignition in the same local frame.
import {sin,cos,PI,tau,sides,rot,join,size,ease} from './math.js';
import {box,model,group,tube,face,strut,alloy,loop,silk} from './mesh.js';
import {jam} from './controls.js';
const black=0x0d1725, white=0xdce8ea, trim=0x728296, blue=0x2a4052, yellow=0xffbd46;
const mount=model(()=>{
  box([0,-382,53],[639,566,91],black,silk);
  // A rolled leather glare shield with a separate aluminium lip.
  for (const s of sides) {
    const a=[0,4,-2],b=[s*263,-4,-2],d=[s*327,-116,4];
    for(const [p,q] of [[a,b],[b,d]]){
      strut(p,q,17,21,blue,silk);
      tube([p[0],p[1]+4,-15],[q[0],q[1]+4,-15],3.4,trim,alloy,8);
    }
    for(let i=0;i<8;i++)box([s*(140+i*15),-18,-4],[10,6,6],trim,alloy);
  }
  face([[-320,0,0],[320,0,0],[320,-448,0],[-320,-448,0]],white,10,[[0,0],[1,0],[1,.75],[0,.75]]);
  for(const [x,y,r] of [[-210,139,92],[210,139,92],[-223,324,75],[223,324,75],[0,161,48]]) {
    const origin=[x,-y,-6],n=48;
    loop(origin,r*.97,8,black,silk,n);
    loop([x,-y,-11],r*.92,4,trim,alloy,n);
    loop([x,-y,-12],r*.88,3,blue,silk,n);
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4;
      tube([x+r*.96*sin(a),-y+r*.96*cos(a),-6],[x+r*.96*sin(a),-y+r*.96*cos(a),-12],2,trim,alloy,6);
    }
  }
  for(let j=-3;j<=3;j++) {
    const x=j*30;
    box([x,-328,-7],[24,57,13],black);
    group(rot([x,-321,-13],0,j===-1?-.28:.32),()=>{
      box([0,0,0],[17,36,11],j===-1?0xc02c27:trim,silk);
      box([0,10,-6],[15,3,2],white);
    });
  }
  for(const s of sides) {
    box([s*132,-330,-9],[8,197,22],blue,alloy);
    strut([s*136,-258,-10],[s*136,-375,-42],8,10,trim,alloy);
    box([s*102,-114,-7],[6,209,14],black);
    // The pilot's red cowling recedes from the base of the sight.
    face([[0,-10,48],[s*254,-10,48],[s*89,53,296],[0,57,296]],0xb2212a,silk);
    strut([s*250,-10,44],[s*87,52,296],8,7,black);
  }
  box([0,-880,77],[2100,938,109],black,silk);
});
const sidecar=model(()=>{
  box([0,-305,24],[401,571,62],black,silk);
  box([0,-181,-9],[381,300,13],blue,silk);
  for(let j=0;j<14;j++)box([-166+j*25,-88,-22],[15,62,16],black);
  box([0,-151,-21],[359,28,6],yellow);
  for(let j=0;j<13;j++)group(rot([-165+j*27,-151,-27],0,0,-.47),()=>box([0,0,0],[14,30,4],black));
  for(let j=0;j<6;j++){
    const x=-143+57*j;
    box([x,-240,-26],[48,108,23],black);
    tube([x,-232,-27],[x,-232,-48],16,trim,alloy,10,11);
    strut([x,-232,-48],[x,-207,-64],9,9,white,alloy);
    box([x,-275,-39],[25,6,3],j===3?yellow:trim,silk);
  }
  for(let j=0;j<9;j++)box([0,-368-19*j,-16],[284,6,22],trim,alloy);
});
const arcs=model(()=>{
  for(const s of sides) {
    const path=a=>[s*(512*sin(a)+28*sin(2*a)),474*cos(a)-52,163*cos(a)-162];
    for(let i=0;i<23;i++) {
      const a=i*.073,p=path(a),q=path(a+.074);
      tube(p,q,16,black,silk,8);
      strut([p[0],p[1],p[2]-12],[q[0],q[1],q[2]-12],7,7,trim,alloy);
      if(!(i%2))tube(p,[p[0],p[1],p[2]-19],3,trim,alloy,7);
    }
    strut(path(23*.073),[s*502,-592,-231],29,31,black,silk);
    group(rot([s*215,319,-46],-s*.12,.062,-s*.17),()=>{
      box([0,15,13],[36,49,12],black);
      box([0,0,0],[162,72,11],trim,alloy);
      box([0,0,-6],[156,68,8],black);
      const u=s<0?0:.5;
      face([[-74,30,-11],[74,30,-11],[74,-30,-11],[-74,-30,-11]],white,10,
        [[u,.754],[u+.499,.754],[u+.499,.998],[u,.998]]);
      for(const k of sides) box([k*68,-34,-9],[8,4,4],yellow);
    });
  }
});
// Safety glass stars at the impact points. It leaves with the bow on ejection.
const impact=model(()=>{
  for(let i=0;i<8;i++) {
    const a=tau*i/8+cos(i*28)*.16;
    let p=[0,0,0];
    for(let j=1;j<=4;j++){
      const d=(6+5*cos(i*9))*j;
      const q=[d*cos(a+j%2*.19),d*sin(a+j%2*.19),0];
      strut(p,q,.89,.59,0x82a9b1,alloy);
      p=q;
    }
  }
});
const combiner=model(()=>{
  for(const s of sides) {
    strut([s*152,-6,-8],[s*126,84,23],9,11,black);
    tube([s*151,0,0],[s*125,85,16],2,trim,alloy,6);
    box([s*125,84,18],[12,17,11],trim,alloy);
  }
});
const stick=model(()=>{
  tube([0,0,0],[0,270,-16],27,black,silk,12,21);
  for(let j=0;j<9;j++)tube([0,118+j*12,-8],[0,124+j*12,-8],27,blue,silk,12);
  box([0,267,-14],[92,94,63],black,silk);
  box([0,267,-48],[79,78,11],blue,silk);
  for(const [x,y,r,c] of [[-17,287,14,0xcc221e],[14,279,16,trim],[-14,250,10,black],[16,246,6,yellow]]){
    tube([x,y,-54],[x,y,-62],r,black,alloy,12);
    tube([x,y,-62],[x,y,-69],r*.76,c,silk,12);
  }
  for(const s of sides)strut([30*s,239,-16],[59*s,286,-13],15,15,trim,alloy);
});
const footwell=model(()=>{
  for(const s of sides){
    box([s*180,-613,-18],[202,345,36],blue,silk);
    box([s*179,-617,-42],[178,316,21],black,silk);
    for(let j=0;j<8;j++){
      const x=s*(107+j*19);
      strut([x,-474,-58],[x,-696,-69],12,12,j%2?trim:blue,silk);
    }
    for(let j=0;j<2;j++) {
      const line=(i)=>[s*(201+j*18-32*sin(i*.6)),-441-22*i,-83-50*sin(i*.41)];
      for(let i=0;i<11;i++)tube(line(i),line(i+1),6,j?black:0x924439,silk,7);
    }
    for(let j=0;j<4;j++)box([s*209,-509-j*58,-87],[99,12,17],trim,alloy);
  }
});
export function deck(w,f,depth){
  const {time:t,head,bank}=f,{x,y,k,W,H,boot}=f.panel;
  const yaw=head*.32, jolt=f.jolt||0;
  const frame=rot([x,5000-y,depth],yaw,-.07-.09*boot+.024*sin(3*t),bank*.023+jolt*.06,k);
  w.put(mount,frame);
  if(H>640||boot>.04)w.put(footwell,frame);
  const {grip,pull,lever,right,handoff,mirror}=f.state;
  const control=(u,v,roll)=>rot([u,5000-v,depth-95],0,0,roll,1.14);
  if(grip){
    f.column=control(-82,H+449-(434+.81*(H-500))*grip+pull*93,.06-.18*pull);
    w.put(stick,f.column);
  }
  if(lever||handoff){
    const s=lever?1:-1;
    f.lever=control(s*W*.51,H+441-(393+.77*(H-500))*(lever+handoff)+53*right,s*.14);
    w.put(stick,f.lever);
  }
  for(const s of sides)w.put(sidecar,join(frame,rot([s*521,-119,-65],s*.4,-.11,-s*.22)));
  if(!boot)w.put(combiner,frame);
  const open=1-ease(t,4.82,5.85)+ease(t,159.55,160.69);
  if(open<1) {
    const zoom=1+mirror*(f.portrait?2.38:1.56);
    const sx=Math.min(W/573,1.8),sy=Math.min(H/475,1.64);
    const bow=rot([-head*W*.92+mirror*215*sx*zoom,5000+open*H*2.9-mirror*sy*zoom*306,depth],0,-open*.38,.016*bank);
    const canopy=size(bow,sx*zoom,sy*zoom,1);
    w.put(arcs,canopy);
    if(f.state.left)w.put(impact,join(canopy,rot([-289,66,-61],0,0,-1.37,2.36*ease(t,jam,jam+.24))));
  }
  f.lockFrame=join(frame,rot([0,-161,-19]));
  f.socket=[f.lockFrame[0][0],5000-f.lockFrame[0][1],k];
}
