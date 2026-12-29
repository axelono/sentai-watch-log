// Optical layer: painted cockpit and visor. Large-scale units are
// relative to a 1000-unit short edge. The fascia is baked at display scale;
// the moving glove and key are drawn over it in the 3D pass.
import {tau,PI,sin,cos,abs,min,max,mix,sat,ease,step,pulse,rand,bell,exp,sides} from './math.js';
const brass='#ffbc58', mint='#77ffe0', ice='#a9eaff', steel='#607789', ink='#07101b', edge='#0a131c';
const links=['#ef3634','#39afff','#ffcd42','#ac86ff','#eeffff'];
let g;
function move(x,y,a=0,k=1){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);}
function finish(){g.restore();}
function fade(...args){g.globalAlpha*=pulse(...args);}
function gradient(x,y,u,v,...colors){
  const d=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>d.addColorStop(i/(colors.length-1),c));return d;
}
function coat(fill,stroke,w=1) {
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function poly(p,col,r,w=1){
  g.beginPath();for(const [x,y] of p)g.lineTo(x,y);if(col)g.closePath();coat(col,r,w);
}
function line(x,y,u,v,c,w=1){poly([[x,y],[u,v]],null,c,w);}
function box(x,y,w,h,c,r=0,outline,width){
  g.beginPath();g.roundRect(x,y,w,h,r);coat(c,outline,width);
}
function disc(x,y,r,c,stroke,w=1){
  if(r<=0)return;
  g.beginPath();g.arc(x,y,r,0,tau);coat(c,stroke,w);
}
function arc(x,y,r,a,b,c,w=1){
  g.beginPath();g.arc(x,y,r,a,b);coat(null,c,w);
}
function text(v,x,y,h,c,align='center'){
  g.font='700 '+h+'px ui-monospace,monospace';g.fillStyle=c;g.textAlign=align;g.fillText(v,x,y);
}
function halo(x,y,r,c,a=1) {
  const d=g.createRadialGradient(x,y,0,x,y,r);
  d.addColorStop(0,c+'ec');d.addColorStop(.3,c+'62');d.addColorStop(1,c+'00');
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=sat(a);disc(x,y,r,d);g.restore();
}
function bolt(x,y,r=4) {
  disc(x,y,r+1,ink);disc(x,y,r,gradient(x,y-r,x,y+r,'#afbac0','#364154','#7891a5'));
  move(x,y,(x+y)*.39);line(-r*.75,0,r*.75,0,'#0a1523',1.65);finish();
}
function trim(x,y,w,h) {
  box(x,y,w,h,gradient(x,y,x+w,y+h,'#7793a3','#283643','#101820','#455a73'),8,'#02060d',3);
  box(x+3,y+3,w-6,h-6,'#182635',6,'#435870');
  for(const i of [8,w-8])for(const j of [8,h-8])bolt(x+i,y+j,3.4);
}
function dial(x,y,r,kind) {
  move(x,y,0,r/90);
  trim(-94,-94,188,188);
  disc(0,0,90,gradient(-60,-74,70,89,'#8c9dac','#39495a','#0a111c','#9caeba'),ink,3);
  disc(0,0,84,'#081219','#516073',1.3);
  disc(0,0,79,gradient(-19,-76,8,72,'#213443','#0a141d','#06101d'));
  if(kind===0){
    for(let j=1;j<=4;j++)disc(0,0,j*18,null,'#227661',1.2);
    for(let j=0;j<12;j++){move(0,0,tau*j/12);line(0,0,0,71,'#22695e',1);finish();}
    disc(0,0,72,null,'#53d499',2);
    for(let j=0;j<60;j++){move(0,0,tau*j/60);line(0,-78,0,-74,'#73b895');finish();}
    poly([[0,-10],[6,7],[0,5],[-6,7]],'#c0ffeb');
  }else{
    arc(0,0,69,3.78,4.77,'#52e0d6',5);
    arc(0,0,69,6,6.97,'#ff5c3e',5);
    for(let i=0;i<=50;i++){
      const a=-2.26+4.52*i/50;
      move(0,0,a);
      line(0,-71,0,i%5?-65:-58,i>39?'#ffaf72':'#efede7',i%5?1:2.7);
      if(i%5===0){move(0,-49,-a);text(i/5,0,4,13,'#e0ebec');finish();}
      finish();
    }
    text(kind,0,32,12,'#d6dde1');
    for(const s of sides)bolt(s*36,51,2.5);
  }
  arc(0,0,80,3.69,5.18,'#bae2ff65',2.2);
  finish();
}
function panel(){
  poly([[-1300,338],[-716,281],[-462,137],[-338,99],[-276,6],[-188,-7],[188,-7],[276,6],[338,99],[462,137],[716,281],[1300,338],[1300,1180],[-1300,1180]],gradient(0,0,0,502,'#465468','#162633','#050e18','#04070f'),ink,8);
  for(const s of sides){
    move(0,0);g.scale(s,1);
    poly([[274,8],[337,103],[460,139],[704,279],[870,301]],null,'#a2b0be',3);
    poly([[360,128],[458,161],[693,289],[517,275],[330,216]],'#0c1623');
    for(let i=0;i<13;i++)line(378+i*18,151+i*8.5,367+i*18,186+i*7.5,steel,5);
    trim(347,247,184,242);
    for(let i=0;i<11;i++)box(367,263+i*14,144,6,ink,2,'#425565');
    box(351,207,180,21,'#ebbb59',1,ink);
    for(let j=0;j<9;j++)poly([[353+j*20,208],[363+j*20,208],[374+j*20,227],[364+j*20,227]],ink);
    trim(544,301,261,302);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      box(562+i*43,335+j*75,36,59,ink,4,steel);
      box(567+i*43,339+j*75,26,28,gradient(0,332+j*75,0,373+j*75,'#9babb4','#252932','#080d17'),3);
    }
    finish();
  }
  dial(-210,139,92,0);
  dial(210,139,92,'KNOTS');
  dial(-223,324,75,'ALT');dial(223,324,75,'G');
  trim(-101,9,202,214);
  box(-84,22,168,50,'#071726',5,'#526780');
  text('BIRD    /    LINK',0,38,10,'#9caebd');
  box(-76,83,152,32,ink,2,steel);
  for(let j=0;j<5;j++)box(-77+j*32,46,26,16,'#364151',3,'#020507',2);
  for(const s of sides){
    for(let j=0;j<6;j++)box(s*65-8,132+j*12,16,7,'#344550',1,ink);
    text(s===1?'R':'L',s*65,213,9,'#cde0ed');
  }
  for(const [r,c] of [[48,ink],[44,'#94a7ae'],[40,'#233849'],[37,ink],[29,'#6e8a95'],[24,'#162634']])disc(0,161,r,c);
  arc(0,161,34,-1.47,.1,brass,3);
  for(const i of [-1,1])bolt(0,161+i*40,2.8);
  box(-6,142,12,38,'#05080c',4);
  trim(-123,237,246,181);
  text('SKY FORCE    /    12',0,277,15,'#b4c0c2');
  for(let i=0;i<7;i++){
    const x=-90+i*30;
    box(x-12,297,24,61,ink,4,steel);
    box(x-9,304,18,31,i===2?'#ce3624':'#63707a',3);
    line(x-7,309,x+7,309,'#dbdbcf',2);
    text('0'+(i+1),x,383,10,whiteInk);
  }
  // Directional scuffs and powdercoat.
  for(let i=0;i<3400;i++){
    const x=rand(i)*780-390,y=rand(i+5511)*468+10;
    if(y>abs(x)*.45||abs(x)<268)line(x,y,x+rand(i+719)*4,y-.5,i%2?'#ffffff19':'#0209162e',.7);
  }
}
const whiteInk='#edf3ff';
let cache;
function fascia() {
  if(cache)return cache;
  cache=document.createElement('canvas');cache.width=3060;cache.height=1160;
  const old=g;g=cache.getContext('2d');g.translate(1530,28);g.scale(1.2,1.2);
  panel();g=old;return cache;
}
function needle(x,y,r,v) {
  move(x,y,-2.26+4.52*sat(v),r/90);
  poly([[-4,18],[-2,-64],[2,-64],[4,18]],'#ff873e',ink,1.4);
  line(0,-63,0,-34,'#fff3c7',2.5);
  disc(0,0,9,steel,ink,3);bolt(0,0);
  finish();
}
function avionics(t,power,brake) {
  g.drawImage(fascia(),-1275,-23.33,2550,966.67);
  const speed=ease(t,16,26)-.52*bell(t,33,2.1)-.55*bell(t,140,1.3);
  const test=pulse(t,4.3,5.2,5.4,6.7);
  needle(210,139,92,power*(.035+.91*test+speed*(.7+.077*cos(t))));
  needle(223,324,75,power*(.37+.55*test+.24*sin(t*1.43)*speed));
  needle(-223,324,75,power*(.09+.7*test+.71*speed*(.67+.33*sin(t*.32))));
  move(-210,139);g.globalAlpha*=power;
  disc(0,0,71,'#0f8b6333');
  move(0,0,t*2.1);
  for(let i=0;i<14;i++)arc(0,0,69,-1.46+i*.1,-1.45+i*.1,'rgba(73,255,185,'+i*.028+')',6);
  line(0,0,71,0,mint,1.5);finish();
  for(let j=0;j<(t>52?9:4);j++){
    const a=t*.4+j*1.7,r=42+17*sin(j+t*.49);
    disc(sin(a)*r,cos(a)*r,3.2,j<4?mint:'#ff5234');
  }
  finish();
  for(let i=0;i<5;i++){
    const x=(i-2)*32,b=ease(t,4.4+i*.52,4.8+i*.52)*power;
    if(b>0){move(x,54);g.globalAlpha*=b;box(-12,-6,24,12,links[i],2);halo(0,0,21,links[i],.56);finish();}
  }
  move(0,0);g.globalAlpha*=power;
  for(const s of sides)for(let i=0;i<6;i++)if(5-i<1+speed*4+test*4)box(s*65-8,132+i*12,16,7,i<2?brass:mint);
  text(t<7?'SELF TEST':t<16?'LAUNCH':brake>.27?'AIR BRAKE':t>137?'OVERSPEED':t>106?'NO SIGNAL':t>53?'INTERCEPT':'FIVE LINK',0,105,17,t>137?'#ff7249':mint);
  halo(0,161,87,'#33daff',.41);
  finish();
}
function canopy(t,wide,head,bank,light) {
  const W=wide;
  const lift=410*(1-ease(t,7,10.8));
  for(const s of sides) {
    move(-head*186,-lift);g.scale(s,1);
    const trim=(offset,col,r)=>{
      g.beginPath();g.moveTo(W+56+offset,450);
      g.bezierCurveTo(W-24+offset,-371,W*.79,-415+offset*.18,-1,-435-offset);
      coat(null,col,r);
    };
    trim(0,'#060b14',46);trim(0,'#293548',35);
    trim(7,'#596177',3);trim(-16,light,2.6);trim(-11,ink,6);
    for(let i=0;i<12;i++){
      const a=i/12,b=1-a;
      const x=(W+56)*b*b*b+3*(W-24)*a*b*b+3*W*.79*b*a*a;
      const y=450*b*b*b-371*3*a*b*b-415*3*b*a*a-435*a*a*a;
      bolt(x,y,4.8);
    }
    move(W*.52,-373,.14);
    box(-81,-33,162,67,'#263042',9,ink,5);
    box(-72,-26,144,51,gradient(0,-26,0,27,'#1a3354',light,'#0f4260'),6,'#050914',4);
    box(-67,11,135,12,'#0c1b288e');
    if(t>62&&t<86 || t>130&&t<142){
      move(8*sin(3*t),0,-.15+sin(t)*.25,.53+bell(t,138,3)*.71);
      poly([[-38,-9],[0,5],[38,-9],[11,11],[-11,11]],'#281836','#ec4d71',1.8);
      halo(0,5,13,'#ff1e48',1);finish();
    }
    finish();finish();
  }
  if(!lift){
    move(0,0);g.globalAlpha=.22;
    for(let j=0;j<17;j++){
      const x=rand(j+182)*2*W-W,y=-395+rand(100+j)*638;
      line(x,y,x+rand(j)*46,y-21,'#fcfdff55',.85);
    }
    finish();
  }
}
function reticle(t,bank,alpha){
  move(0,0);
  g.globalAlpha*=alpha;
  const m='#83ffda';
  poly([[-128,69],[-125,-63],[-91,-95],[91,-95],[125,-63],[128,69]],'#58f2f310','#a1eeed51',2);
  for(const s of sides){
    line(s*126,65,s*146,184,edge,10);
    line(s*126,65,s*146,184,steel,2);
    for(let j=-2;j<=2;j++)line(s*80,j*24,s*(j?96:106),j*24,m,1.6);
  }
  move(0,0,bank*.45);
  arc(0,0,32,.16,2.95,m,1.9);arc(0,0,32,3.31,6.12,m,1.9);
  for(const s of sides)line(s*24,0,s*51,0,m,1.8);
  line(0,-27,0,-44,m,1.8);
  disc(0,0,2.61,m);
  finish();
  text(('000'+Math.floor(498+61*cos(t*.7))).slice(-3),-85,-52,12,m);
  text(t>137?'PULL':'A / A',86,-52,12,t>137?brass:m);
  finish();
}
export function overlay(c,f,size) {
  const {w,h,k}=size,t=f.time;
  g=c;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);
  const u=min(w,h)/1000,W=w/(2*u),H=h/(2*u);
  g.translate(w/2,h/2);g.scale(u,u);g.lineJoin='round';g.lineCap='round';
  const shake=.88*sin(t*52)+8*bell(t,140.6,.48)*sin(t*46);
  const power=ease(t,4.2,4.51)*(1-ease(t,149.9,151.7));
  if(t<153.1) {
    move(shake*.5,shake+1800*ease(t,152.2,153.1));
    const boot=1-ease(t,5.65,10.4),view=1-ease(abs(f.tilt),.4,1.08);
    const brake=bell(t,33.1,1.2)+bell(t,140,1.12);
    const p=mix(H*.57,145,.72)+boot*-289+(1-view)*H+max(0,f.tilt)*118;
    const zoom=mix(1,1.6,boot)*(f.portrait?.89:1);
    move(0,0);
    g.scale(1,f.portrait?1.44:1);
    canopy(t,W*.95,f.head,f.bank,t>105&&t<146?'#ff9890':'#bce5fa');
    finish();
    if(f.lock && f.lock[2]>0) {
      const x=f.lock[0]*W,y=-f.lock[1]*H,r=33+5*cos(t*7);
      move(x,y,.12*cos(t*4));
      const tint=t>80?'#ffa754':mint;
      for(const s of sides)for(const q of sides) {
        line(r*s,r*q,(r-12)*s,r*q,tint,2.1);line(r*s,r*q,r*s,(r-12)*q,tint,2.1);
      }
      text(Math.round(f.lock[2])+' M',0,-r-6,12,tint);
      finish();
    }
    move(-f.head*335,p,0,zoom);
    // The red nose and the edge of the optical combining glass.
    poly([[-229,13],[-104,-41],[-54,-49],[54,-49],[104,-41],[229,13]],gradient(-143,0,157,0,'#501123','#ce2c34','#fa7566','#aa1c28','#460c21'),ink,4);
    if(!boot) {
      move(0,-146);reticle(t,f.bank,power*.81);finish();
    }
    avionics(t,power,brake);
    f.socket=[shake*.5-f.head*335,p+shake+161*zoom,zoom];
    finish();
    if(t>138&&t<152.5) {
      g.save();g.globalAlpha=pulse(t,138,139,152,152.5);
      const warning=t>148?'EJECT':t>141?'BRAKE   /   LOST':'AIR BRAKE';
      text(warning,0,-161,24,brass);line(-90,-147,90,-147,brass,2);
      g.restore();
    }
    finish();
  }
  // Foam wipes the windscreen at each passage through the sea.
  for(const a of [106,146]){
    const x=t-a;
    if(abs(x)>1.85)continue;
    g.save();g.globalAlpha=bell(x,0,.76);
    box(-W,-H,W*2,H*2,gradient(-W,-H,W,H,'#06213f','#205475','#80cfe4','#05567c'));
    for(let i=0;i<200;i++){
      const d=(rand(i+612)+x*.58+2)%1,a=i*2.399;
      const u=cos(a)*W*d*1.35,v=sin(a)*H*d*1.35;
      line(u,v,u*(1.08+rand(i)*.28),v*1.26,'#e6ffff62',1+d*5);
      disc(u,v,d*8,'#96e7ff54','#e8ffffac',1.25);
    }g.restore();
  }
}
