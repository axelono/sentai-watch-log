// Cockpit props in a separate near-camera depth range. Dimensions in mm.
// The second light is the reflection off the sea below the cockpit.
import {PI,sin,cos,sides,abs,rand,rot,join,size,point,mix,lerp,ease,pulse,bell,min} from './math.js';
import {model,face,group,plate,strut,tube,box,oval,alloy,lamp,tiles,silk} from './mesh.js';
const leather=0x8997a1, trim=0x927263, seam=0xd7b989, ink=0x111926, pad=0x536376;
const crimson=0xbb2823, steel=0xbcced4, ivory=0xf8f4df, brass=0xd99835;

const wrist=model(()=>{
  // Long pressure suit sleeve, compression ribs and cuff.
  const station=[[-1740,113],[-730,87],[-380,65],[-227,55],[-186,50],[-141,49],[-120,45],[-113,47],[-103,41],[-78,39]];
  for(let j=1;j<station.length;j++){
    const [a,r]=station[j-1],[b,q]=station[j];
    tube([0,a,0],[0,b,0],r,crimson,silk,22,q);
  }
  for(let j=0;j<4;j++)tube([0,-180+j*14,0],[0,-175+j*14,0],52-j,0x8f2322,silk,22,50-j);
  for(const s of sides) {
    strut([s*32,-124,-31],[s*38,-384,-52],3,3,ivory,silk);
    strut([s*36,-124,-26],[s*42,-384,-49],2,2,ink,silk);
  }
  for(const [y,r,c] of [[-104,49,ink],[-96,48,leather],[-88,50,ivory],[-80,50,ivory],[-72,47,pad],[-64,47,leather],[-56,43,ink],[-48,39,pad]]){
    tube([0,y,0],[0,y+8,0],r,c,silk,24);
  }
  box([0,-79,-49],[34,27,8],ink,tiles);
  box([0,-79,-54],[27,19,4],steel,alloy);
  box([0,-79,-57],[22,14,2],pad,silk);
  for(const s of sides)strut([s*9,-76,-58],[0,-82,-58],1.8,2.6,ivory);
});
const palm=model(()=>{
  oval([0,-4,0],[48,61,21],pad,silk,20,12);
  oval([1,15,1],[51,42,21.3],leather,silk,22,12);
  oval([-25,-16,-5.1],[24,35,18],leather,silk);
  oval([28,-8,-5.2],[21,41,17.3],leather,silk);
  for(let i=0;i<4;i++) {
    const x=i*23.6-36;
    oval([x,33-3*abs(i-1),-3],[15,22,16],pad,silk);
    for(let j=0;j<4;j++) {
      const k=x-6+j*3.3;
      strut([k,26,-19],[k+2,25,-19],.78,.78,seam,silk);
    }
  }
  for(const s of sides) {
    for(let i=0;i<10;i++) {
      const a=i*.17-.76;
      strut([s*(31+7*cos(a)),28*sin(a)-8,-20],[s*(31+7.4*cos(a+.12)),28*sin(a+.12)-8,-20],.89,.78,trim,silk);
    }
    for(let j=0;j<5;j++) {
      const y=-28+6*j;
      strut([s*25,y,-22.87],[s*34,y+3,-21.46],1.15,1.3,ink,silk);
    }
  }
  for(let i=0;i<3;i++)strut([-17,-11+i*8,-20.5],[17,i*8,-21.35],1,1,ink,silk);
});
const digit=[0,1,2].map(i=>model(()=>{
  const l=[29,24,21][i],r=[11.7,10.9,10.1][i];
  oval([0,0,0],[r,r*.89,r],ink,silk,12,7);
  tube([0,1,0],[0,l-3,0],r*.98,leather,silk,14,r*.88);
  oval([0,.53*l,-r*.52],[r*.88,l*.51,r*.59],i===2?0xb49882:pad,silk,14,8);
  oval([0,l-4,0],[r*.89,r*.88,r*.91],leather,silk,14,7);
  for(const s of sides)strut([s*.83*r,3,-.61*r],[s*.72*r,l-3,-.63*r],.75,.82,trim,silk);
  for(const h of [2,5])tube([0,h,0],[0,h+1.8,0],r*1.04,ink,silk,14);
  if(i===2)for(let j=0;j<3;j++)strut([-6,10+j*3,-9],[6,10+j*3,-9],1.2,1,ink,silk);
}));
function hand(w,f,curl,thumb,side=1,bend=0) {
  const frame=size(f,side,1,1);
  const forearm=bend?join(join(frame,rot([0,-46,0],0,bend)),rot([0,46,0])):frame;
  w.put(wrist,forearm);w.put(palm,frame);
  for(let i=0;i<4;i++) {
    const k=[1.03,1.12,1,.82][i];
    let m=join(frame,rot([(i-1.5)*23.3,[43,48,44,34][i],-.34],0,0,(1.4-i)*(.105-.07*curl),k));
    for(let j=0;j<3;j++) {
      const a=([.39,1.17,.83][j]*curl+.071)*(1+i*.083);
      m=join(m,rot([0,0,0],0,a));
      w.put(digit[j],m);
      m=join(m,rot([0,[29,24,21][j],0]));
    }
  }
  let m=join(frame,rot([-33,-17,-3],-.1,.35+.5*thumb,1.06-.89*thumb,1.21));
  for(let i=0;i<3;i++){
    m=join(m,rot([0,0,0],0,[.31,.17,-.34][i]*thumb,-[.07,.47,.27][i]-(i?thumb*.31:0)));
    w.put(digit[i],m);m=join(m,rot([0,[22,24,19][i],0]));
  }
}
const pennant=model(()=>{
  // A bent rachis, two vanes of unequal width, raised barbs with a few splits.
  const shaft=u=>[-6*sin(u*PI)+11*u*u,144*u,4*sin(PI*u)-11*u*u];
  for(let i=0;i<36;i++)tube(shaft(i/36),shaft((i+1)/36),1.24-i*.026,0xffd795,silk,6);
  for(const s of sides) {
    // Adjacent barbs interlock until a break in the vane. Each row also
    // has a fine ridge that catches the sunset as the feather banks.
    const section=i=>{
      const r=i/88,u=.18+.82*r, a=shaft(u);
      const spread=sin(PI*(r**.79))**.72;
      const part=i===12||i===23||i===57||(s>0&&i===64);
      const k=(s===1?18.3:23.1)*spread*(part?.68:.97-.04*rand(i+22));
      return [a,[a[0]+s*k*.66,a[1]+9*spread,a[2]+1.79*spread],
        [a[0]+s*k,a[1]+18*spread,a[2]+4.9*spread+3.1*sin(4*u+s)]];
    };
    let [a,b,c]=section(0);
    for(let i=1;i<=88;i++){
      const [d,e,f]=section(i), hot=i%8===0;
      const col=hot?0xff7141:(s===1?0xd91b22:0xff3430);
      if(i>1) {
        face([a,d,e,b],col,silk);
        face([b,e,f,c],hot?0xff8a48:col,silk);
        const h=[b[0],b[1],b[2]-.32];
        face([a,h,[h[0],h[1]+.29,h[2]]],0xffb466,silk);
      } else face([a,d,e,f],col,silk);
      a=d;b=e;c=f;
    }
  }
});
const crest=model(()=>{
  const relief=(shape,z,h,col,m,k=.94)=>group(rot([0,0,z],0,PI/2),()=>plate(shape,0,h,col,m,k));
  const shape=[[0,39],[43,24],[33,17],[23,-21],[0,-46],[-23,-21],[-33,17],[-43,24]];
  relief(shape,0,12,steel,alloy);
  relief(shape.map(([x,y])=>[x*.88,y*.88]),-6,3,0x962337,tiles);
  relief([[0,20],[6,1],[28,-2],[5,-6],[0,-14],[-5,-6],[-28,-2],[-6,1]],-8,2.3,0x9fe7ff,alloy);
  for(const s of sides)for(let j=0;j<2;j++)strut([s*(25-j*2),8-17*j,-8],[s*(14-j*2),5-17*j,-8],.84,.83,brass,alloy);
  for(let i=0;i<5;i++)oval([(i-2)*6,-19,-8],[2.57,2.57,1.8],[0xff3939,0x34bbff,0xffbd36,0xa374c1,0xffffff][i],lamp,9,5);
  oval([0,-28,-8],[4,4,2],brass,alloy,12);
});
const blade=model(()=>{
  box([0,-32,0],[13,69,5],brass,alloy);
  for(let i=0;i<4;i++)box([-7,-14-i*12,0],[6,6.7,5],brass,alloy);
  box([2,-32,-3],[2,60,1.6],0xffd26c,alloy);
});
const handle=model(()=>{
  for(let i=0;i<20;i++){
    const p=j=>[100*cos(j*PI/20),97*sin(j*PI/20),0];
    tube(p(i),p(i+1),13.6,i%2?ink:brass,silk,9);
  }
  for(const s of sides)tube([s*100,0,0],[s*105,-271,0],12,ink,alloy);
});
export function pilot(w,f,{w:width,h:height},depth){
  const t=f.time, edge=Math.min(width,height),W=500*width/edge,H=500*height/edge;
  const place=(x,y,z=0,yaw=0,pitch=0,roll=0,k=1)=>rot([x,5000-y,depth+z],yaw,pitch,roll,k);
  if(t<157.56) {
    const [sx,sy,zoom]=f.socket,a=ease(t,.66,3.18),slide=ease(t,2.38,3.91),turn=ease(t,4,4.68);
    const x=sx+mix(f.portrait?149:252,0,a),y=sy+mix(-197,0,slide),scale=zoom*mix(1.73,.78,slide);
    if(t<7)w.shadowAt(place(x,y)[0],330);
    const dock=join(f.lockFrame,rot([0,0,-12],0,0,-turn*1.41,.78));
    const m=slide<1?place(x,y,-82-70*(1-a),-.41*(1-a),-.22*(1-a),-.33*(1-a)-turn*1.41,scale).map((v,i)=>lerp(v,dock[i],slide)):dock;
    if(slide<1)w.put(blade,join(m,rot([0,-36,0],0,slide*1.42,0,1-slide)));
    w.put(crest,m);
    const leave=ease(t,4.72,6.84);
    if(leave<1) {
      const p=place(x+scale*20+48+leave*W,y+64+leave*(H+90),-98,.12,.17,.86-.52*turn,.92+.36*(1-a));
      hand(w,p,.54-.38*leave,.78,1,-.61);
    }
    for(const control of [f.column,f.lever])if(control){
      const side=control[0][0]<0&&control===f.lever?-1:1;
      const cuff=join(control,rot([25*side,207,-48],side*.3,.24,.4*side,.94));
      hand(w,cuff,.84,.76,side,-.53);
    }
  } else if(t<162) {
    w.put(crest,join(f.lockFrame,rot([0,0,-12],0,0,-1.41,.78)));
    const j=ease(t,157.56,159.06),y=H+335-(480+.68*(H-500))*j-167*ease(t,159.31,159.95)+1600*ease(t,160.73,161.95);
    w.shadowAt(place(0,y)[0],391);
    w.put(handle,place(0,y,-92));
    for(const s of sides)hand(w,place(s*100,y+12,-136,0,.18,s*.46,.93),j*.84,.83,s,-.61);
  } else if(t<173.3) {
    for(const s of sides){
      const u=pulse(t,166,166.74,171.42,173.3);
      hand(w,place(s*(W*.65+53*cos(t*2.4)),H+287-(H*.63+197)*u+34*sin(t*4+s),-41,s*.44,.3,s*.36,1.13),
        .18+.45*bell(t,170.5,1.42),.15,s);
    }
  } else {
    // Raise the glove towards the visor to catch the final glide.
    const settle=ease(t,231.68,233.46),hit=bell(t,231.86,.31);
    const reach=ease(t,225.4,232.2), k=1.57+1.03*reach;
    const y=214+(H+413)*(1-ease(t,216.3,221.1))+15*hit+3*sin(t)-110*reach;
    const held=place(-2+62*reach,y,0,-.14,.11+.061*settle,.045+sin(t*.72)*.035,k);
    w.shadowAt(held[0],240+110*reach);
    hand(w,held,.045+.088*settle,.09+.65*settle);
    if(t<220)return;
    // The loose feather rocks edge on, catches the air, then slides down
    // the palm. Once it touches the leather, both use the same coordinates.
    const drift=1-ease(t,220.5,231.86), lift=1-ease(t,228.76,231.82);
    const xy=point(held,[-28,-22,-24.7]);
    const p=[xy[0]+drift*(237*sin(t*1.68)+86*cos(t*.67))+lift*104*cos(t*2.3)-64*lift,
      xy[1]+(H+502)*drift+lift*(39*sin(t*2.17)+91),
      xy[2]-116*drift-126*lift];
    const angle=-.56-.034*settle+drift*(1.21*sin(t*2.37)+.64*cos(t*3.27));
    const twist=4.2*PI*drift+lift*.86*sin(t*3.51)-.16;
    const glide=rot(p,twist,.25+.44*lift*cos(t*2.7),angle,.9*k);
    const land=join(held,rot([-28,-22,-24.7],-.08,.15+.16*hit,-.61-.063*settle,.9));
    w.put(pennant,glide.map((v,i)=>lerp(v,land[i],ease(t,230.86,231.82))));
  }
}
