import {life, light, centre, trace, samples, program, decoded, residue, totalBefore, totalEyes, floors, clamp, smooth} from './tower.js';

const {PI,cos,sin,min,max,abs}=Math, tau=PI*2;
const steel=['#f8f9df','#9fafbd','#50677d','#273242','#131b2a'];
const brass=['#fff4b6','#edb657','#c27a32','#63341b','#24191a'];
const ink='#070e19',mint='#68ffcd',gold='#ffd482';
const hash=i=>abs(sin(i*54.235+2.143)*4096)%1;
const font='"Saira Condensed",sans-serif',mono='"Share Tech Mono",monospace';

function grad(g,col){
  col.forEach((c,i)=>g.addColorStop(i/(col.length-1),c));return g;
}
function linear(c,x,y,w,h,...col){return grad(c.createLinearGradient(x,y,x+w,y+h),col);}
function radial(c,x,y,r,...col){return grad(c.createRadialGradient(x,y,0,x,y,r),col);}
function fill(c,b,s,l=1){
  if(b){c.fillStyle=b;c.fill();}
  if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke();}
}
function box(c,x,y,w,h,r,b,s,l){
  c.beginPath();c.roundRect(x,y,w,h,r);fill(c,b,s,l);
}
function ball(c,x,y,r,b,s,l){
  c.beginPath();c.arc(x,y,r,0,tau);fill(c,b,s,l);
}
function oval(c,x,y,w,h,b,s,l){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(c,b,s,l);
}
function path(c,points,b,s,l=1){
  c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(b)c.closePath();fill(c,b,s,l);
}
function arc(c,x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);fill(c,null,col,w);
}
function halo(c,x,y,r,col,amount=1){
  c.save();c.globalAlpha*=amount;
  ball(c,x,y,r,radial(c,x,y,r,col,col+'00'));c.restore();
}
function txt(c,str,x,y,k,col,f=mono){
  c.fillStyle=col;c.font=(f===font?'800 ':'')+k+'px '+f;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
}
function at(c,x,y,k=1,a=0){
  c.save();c.translate(x,y);c.scale(k,k);if(a)c.rotate(a);
}
function metal(c,r,col=steel){
  return linear(c,-r*.27,-r,r*.54,r*2,...col);
}
function surface(w,h,draw,ratio=2){
  const b=document.createElement('canvas');b.width=w*ratio;b.height=h*ratio;
  const c=b.getContext('2d');c.scale(ratio,ratio);c.lineJoin=c.lineCap='round';
  draw(c);return b;
}
function screw(c,x,y,r=2){
  ball(c,x,y+.8,r+.8,ink);ball(c,x,y,r,linear(c,x,y-r,1,2*r,...steel));
  path(c,[[x-.6*r,y+.3*r],[x+.6*r,y-.3*r]],null,'#263344',1);
}
function point(i){return centre(i).map(a=>30+60*a);}
function flower(c,x,y,r,hue,open=1){
  at(c,x,y,r/23);
  for(let j=0;j<11;j++){
    c.rotate(tau/11);
    const h=4+open*14;
    c.beginPath();c.moveTo(0,-4);
    c.bezierCurveTo(-13,-h*.8,-4,-h-7,0,-h-7);
    c.bezierCurveTo(7,-h-7,8,-h*.72,0,-4);
    fill(c,linear(c,0,-h-8,0,h+3,'#fff6ce',hue,hue,'#762542'),'#1e203766',.7);
    path(c,[[0,-5],[0,-h-4]],null,'#ffffff60',.9);
  }
  ball(c,0,0,7.5,radial(c,-2,-3,11,'#fffee1','#ffd664','#c65800'),'#581c1b',1);
  for(let i=0;i<15;i++)ball(c,cos(i*2.4)*i*.4,sin(i*2.4)*i*.4,.8,'#975516');
  c.restore();
}

function gearSprite(warm){
  return surface(72,72,c=>{
    c.translate(36,36);
    const teeth=[];
    for(let i=0;i<16;i++)for(const [t,r] of [[0,26],[.13,32],[.55,32],[.68,26]]){
      const a=(i+t)*tau/16;teeth.push([r*cos(a),r*sin(a)]);
    }
    const coat=warm?brass:steel;
    path(c,teeth,metal(c,32,coat),ink,1.3);
    ball(c,0,0,24,linear(c,0,-23,0,45,...coat.slice().reverse()),'#121c2b',1.7);
    ball(c,0,0,21,metal(c,21,coat),'#f0f8fc80');
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      ball(c,0,-15.5,3.9,ink,'#cedbdf99',1.1);
      ball(c,0,-15,2.7,'#0e1e30');
    }
    ball(c,0,0,10,metal(c,10,brass),ink,1.5);screw(c,0,0,5);
  });
}
function blockSprite(){
  return surface(60,60,c=>{
    box(c,0,2,60,58,6,ink);
    box(c,1,0,58,55,5,linear(c,0,0,9,55,'#829bb1','#485d72','#1b2939','#4d5c69'),ink,2);
    box(c,4,3,52,48,4,linear(c,4,4,5,48,'#435772','#24354a'),'#607489',1);
    box(c,9,10,42,34,3,'#0b1423','#7b8b92',1);
    for(let i=0;i<5;i++){
      const y=12+i*6;
      box(c,11,y,38,4.5,1,linear(c,11,y,0,4.5,'#768498','#243247','#141c29'));
    }
    for(const x of [7,53])for(const y of [6,48])screw(c,x,y,2);
    for(let i=0;i<16;i++)box(c,5+hash(i)*44,2+hash(i+21)*2,3,.7,0,'#cff3ff3a');
    for(let x=13;x<50;x+=12)box(c,x,53,6,2,1,'#090c14');
  });
}
function shaft(c,b){
  box(c,0,0,540,540,0,radial(c,270,240,440,'#1d3850','#112538','#07101e','#030815'));
  // The wall of the clock, visible through the walking surface.
  for(let i=0;i<4;i++){
    const x=[30,510,114,407][i], y=i<2?410:56;
    for(let j=0;j<5;j++){
      const a=x+j*9-18;
      box(c,a,0,8,540,1,linear(c,a,0,8,0,'#050a15','#365163','#061222'),ink);
      for(let k=y%98;k<540;k+=98)box(c,a-1,k,10,5,0,'#233643',ink);
    }
  }
  for(const r of [112,121,129,196,206,213,259,283,324]){
    ball(c,270,270,r,null,'#030918',4);ball(c,270,268,r,null,'#53698077',1.5);
  }
  at(c,270,270);
  for(let i=0;i<96;i++){
    c.rotate(PI/48);
    box(c,-1,-195,2,i%4?6:14,0,i%4?'#5d72845a':'#eeb65968');
    if(i%4===0)screw(c,0,-226,3.5);
  }
  c.restore();
  for(let j=0;j<81;j++){
    const [x,y]=point(j);
    box(c,x-30,y-30,60,60,4,'#06112072','#020912',1.7);
    box(c,x-29,y-29,58,58,3,linear(c,x,y-30,0,60,'#7fbed813','#0a1b2e24'),'#6988a540');
    ball(c,x,y,1.45,'#92a9bd70');
    path(c,[[x-25,y-20],[x-25,y-25],[x-20,y-25]],null,'#71819665',1.5);
  }
  for(let j=0;j<14500;j++)box(c,540*hash(j),540*hash(j+345),1.3,1.3,0,j%2?'#d7efff0c':'#00020319');
  if(b.floor.rail){
    const y=b.floor.rail[2]*60+30;
    for(const dy of [-15,15]){
      box(c,72,y+dy-2,396,5,2,linear(c,0,y+dy-2,0,5,...steel),ink);
      for(let x=76;x<470;x+=7)box(c,x,y+dy-2,2,4,0,'#1e293a');
    }
  }
  for(const e of b.eyes){
    const [x,y]=point(e.pos),[a,d]=point(e.port);
    path(c,[[a,d],[x,y]],null,'#070d19',13);
    path(c,[[a,d],[x,y]],null,'#6f8192',8);
    path(c,[[a,d],[x,y]],null,'#212835',5);
    if(e.name==='M')continue;
    for(let j=0;j<5;j++)ball(c,x+(a-x)*j/6,y+(d-y)*j/6,3,'#bc975a');
  }
}

function leaf(c,x,y,a,k){
  at(c,x,y,k,a);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-12,-14,1,-29);c.quadraticCurveTo(14,-9,0,0);
  fill(c,linear(c,-7,0,13,0,'#146658','#83da69','#1b8069'),'#0e453b');
  path(c,[[0,0],[1,-25]],null,'#d8ff9590',1);c.restore();
}
function vine(c,x,y,u,v,seed,growth){
  const dx=u-x,dy=v-y;
  const n=Math.max(15,Math.floor(Math.hypot(dx,dy)/4));
  const points=[];
  for(let i=0;i<=n*growth;i++){
    const f=i/n,w=sin(f*PI)*sin(f*7+seed)*.14;
    points.push([x+f*dx+w*dy,y+f*dy-w*dx]);
  }
  path(c,points,null,'#093138',6);path(c,points,null,'#51ae7b',3);path(c,points,null,'#b4ed8299',1);
  for(let i=4;i<points.length;i+=6)leaf(c,...points[i],seed+i,.55+.21*hash(i+seed));
}

function iris(c,r,a,hue,t,alive,open,master=false){
  at(c,0,0,r/26);
  ball(c,0,3,28,'#020506aa');
  ball(c,0,0,27,metal(c,27),ink,1.8);
  ball(c,0,0,24,radial(c,-10,-14,41,'#6d8192','#24354b','#101523'),ink);
  for(let j=0;j<6;j++)screw(c,23*cos(j*PI/3),23*sin(j*PI/3),1.1);
  ball(c,0,0,21,metal(c,21,brass),'#0d121c');
  ball(c,0,0,18.5,'#0c131a','#382a17',1);
  c.save();c.beginPath();c.ellipse(0,0,17.8,Math.max(.3,17.8*open),0,0,tau);c.clip();
  ball(c,0,0,18,radial(c,-6,-7,26,'#ffffff',alive?'#aef2ca':'#546782',ink));
  at(c,(master?4:6)*cos(a),5*sin(a));
  ball(c,0,0,13.6,'#061827');
  ball(c,0,0,12.6,radial(c,-3,-4,17,'#dcfff1',hue,'#072337'));
  for(let j=0;j<(master?80:34);j++){
    const d=j*2.4;const r=7+hash(j)*5;
    path(c,[[6*cos(d),6*sin(d)],[r*cos(d+.09),r*sin(d+.09)]],null,
      alive?(master?life[j%5]:j%2?'#fff2b9':'#0a705b'):'#15182988',master ? .44 : .77);
  }
  ball(c,0,0,6.9,ink,alive?'#ffdc8d':hue,1);
  if(!alive){
    ball(c,0,0,3.2,hue);
    halo(c,0,0,11,hue,.65);
    ball(c,0,0,1.7,'#ffffff');
  }
  ball(c,-4,-5,2.3,'#ffffff');ball(c,4,3,1,'#f0ffedcc');
  c.restore();
  oval(c,-6,-10,7,3,'#ffffff45');
  c.restore();
  for(const s of [-1,1]){
    c.save();c.beginPath();c.arc(0,0,18.3,0,tau);c.clip();
    const d=18*open*s;
    box(c,-18.5,d-(s===1?0:19),37,19,.1,metal(c,18,alive?brass:steel),ink,.8);c.restore();
  }
  if(!alive)arc(c,0,0,25,a-.53,a+.53,hue,2);
  c.restore();
}
function cone(c,b,e,t){
  const {angle,width,closed,range,exposed,code}=e.scan;
  if(closed||e.ally)return;
  const [x,y]=point(e.pos),col=exposed?'#ff5641':light[code];
  const pts=[[x,y]];
  for(let j=0;j<=84;j++){
    const a=angle-width+j*2*width/84;
    const d=60*trace(e,a,range,b.solid,b.rail);
    pts.push([x+cos(a)*d,y+sin(a)*d]);
  }
  pts.push([x,y]);
  path(c,pts,radial(c,x,y,range*60,col+'91',col+'43',col+'21'),col+'af',1.6);
  c.save();c.clip();
  for(let i=0;i<5;i++)ball(c,x,y,48+((t*.28+i*.2)%1)*range*60,null,col+'44',1.2);
  c.restore();
}

// The entrance has a permanent glass shield. Its lit rim coincides
// with the tile where a beam stops in play and in a forecast.
function refuge(c,i){
  at(c,...point(i));
  box(c,-29,-29,58,58,9,metal(c,29),ink,2);
  box(c,-26,-26,52,52,7,radial(c,0,0,34,'#0b3245','#071b2a','#136b79'),mint,2);
  for(const dx of [-24,24])for(const dy of [-24,24])screw(c,dx,dy,2.2);
  path(c,[[0,-18],[16,-12],[14,6],[0,19],[-14,6],[-16,-12]],'#145961',mint,2);
  path(c,[[-7,1],[-1,7],[9,-5]],null,mint,3);
  c.restore();
}

function badge(c,x,y,w,label,col){
  box(c,x-w/2,y-11,w,22,5,'#070f1c',col,1.4);
  txt(c,label,x,y+1,17,col,font);
}
// A receding beam leaves a trail on the tiles it really reached. The letter and
// shrinking arc are the owner and remaining lifetime, even without colour cues.
function trails(c,b){
  const marks=new Map();
  for(const e of b.eyes){
    if(e.ally||decoded(e))continue;
    for(const tile of e.lane){
      const f=residue(e,tile,b.time);
      if(!f||b.solid.has(tile.at))continue;
      if(!marks.has(tile.at))marks.set(tile.at,[]);
      marks.get(tile.at).push({e,f});
    }
  }
  for(const [i,items] of marks){
    const [x,y]=point(i);
    const level=max(...items.map(v=>v.f));
    const focused=items.some(v=>v.e===b.focus);
    c.save();c.globalAlpha=(focused?1:.6)*(.42+.58*level);
    box(c,x-26,y-26,52,52,7,'#3ceab528','#7fffd480',1.3);
    if(focused)for(const s of [-1,1]){
      path(c,[[x+s*15,y-24],[x+s*24,y-24],[x+s*24,y-15]],null,mint,2.6);
    }
    c.restore();
    items.forEach(({e,f},j)=>{
      const r=items.length===1?15:11;
      const a=x+(j-(items.length-1)*.5)*23,d=items.length===3?y+(j%2?7:-7):y;
      c.save();c.globalAlpha=.52+.48*f;
      ball(c,a,d,r,'#05222a','#193436',2);
      arc(c,a,d,r,-PI/2,tau*f-PI/2,mint,2.8);
      txt(c,e.name,a,d+1,r*1.28,'#c4ffe9',font);c.restore();
    });
  }
}
function relay(c,b,e,motion){
  const r=e.intercept;
  if(!r)return;
  const u=(b.time-r.time)/1.1;
  if(u>=1)return;
  const [x,y]=point(e.pos),[a,d]=point(r.at);
  c.save();c.globalAlpha=motion?min(1,3-3*u):1;
  const t=motion?clamp(u*1.7):1;
  path(c,[[x,y],[a,d]],null,'#51ffbf60',6);
  c.setLineDash([3,7]);path(c,[[x,y],[a,d]],null,mint,2);
  c.setLineDash([]);
  const px=x+(a-x)*t,py=y+(d-y)*t;
  halo(c,px,py,24,mint,.9);ball(c,px,py,4,'#fff');
  badge(c,max(42,min(498,a)),d>60?d-32:d+32,70,e.name+' > '+r.source,mint);
  c.restore();
}
function socket(c,x,y,code,r,lit){
  ball(c,x,y,r+4,metal(c,r,steel),ink,2);
  ball(c,x,y,r,radial(c,x,y,r,'#10383f','#041018'),lit?gold:'#687e85',lit?3:1);
  if(code==null)txt(c,'?',x,y+1,r*1.45,gold,font);
  else glyph(c,x,y,code,r*.65);
}

// A glass face swings over the paused board. Read clockwise from the captured
// pair, then switch to the actual floor to choose where the replacement lands.
function splice(c,b,t){
  const q=b.puzzle,e=q.eye,n=e.pattern.length;
  box(c,0,0,540,540,0,'#020c15b5');
  at(c,270,270);
  ball(c,0,0,240,metal(c,240,brass),ink,6);
  ball(c,0,0,231,metal(c,230,steel),ink,4);
  ball(c,0,0,211,radial(c,0,-22,260,'#15454a','#05242b','#020b18'),ink,4);
  for(let i=0;i<60;i++){
    c.rotate(tau/60);
    if(i%5===0)screw(c,0,-221,4);
    path(c,[[0,-205],[0,i%5?-200:-194]],null,i%5?'#72c3ab80':gold,2);
  }
  for(const r of [113,122,158,183])ball(c,0,0,r,null,'#4ed1b65c',1.4);
  for(let i=0;i<n;i++){
    const a=tau*i/n-PI/2;
    const selected=q.trace&&q.pair.includes(i);
    const x=157*cos(a),y=157*sin(a);
    if(selected)halo(c,x,y,51,gold,.7);
    socket(c,x,y,+e.pattern[i],28,selected);
    at(c,0,0,1,a+PI/n);
    path(c,[[151,-8],[159,0],[151,8]],null,mint,4);c.restore();
  }
  txt(c,'EYE '+e.name,0,-78,20,mint);
  txt(c,'STOLEN PAIR',0,-49,17,'#defff5');
  for(let j=0;j<3;j++)socket(c,(j-1)*65,0,j===2?null:+e.pattern[q.pair[j]],24,j===2);
  txt(c,'WHAT COMES',0,56,19,'#defff5');
  txt(c,'NEXT?',0,81,23,gold,font);
  c.restore();
}

function pad(c,e,t){
  const [x,y]=point(e.port),d=18+1.8*sin(t*3);
  box(c,x-22,y-22,44,44,9,'#462d12ad','#806138',1.4);
  for(let i=0;i<4;i++){
    at(c,x,y,1,i*PI/2);
    path(c,[[-d,-d+8],[-d,-d],[-d+8,-d]],null,gold,3.6);c.restore();
  }
  txt(c,e.name,x,y+1,29,decoded(e)?mint:gold,font);
  if(decoded(e))box(c,x-22,y-22,44,44,9,null,mint,2.4);
}
function seal(c,x,y,ch){
  at(c,x,y);
  box(c,-30,-29,60,57,4,'#31251d',ink,2);
  for(let i=-21;i<=21;i+=14){
    box(c,i-5,-27,10,54,2,linear(c,i-5,0,10,0,...brass),ink,1.4);
  }
  badge(c,0,0,49,'▣ '+ch.toUpperCase(),gold);
  c.restore();
}
function lift(c,x,y,ready){
  at(c,x,y);
  const col=ready?mint:'#8896aa';
  box(c,-27,-27,54,54,9,linear(c,0,-27,0,54,'#2e4055','#071326'),ink,2);
  box(c,-24,-24,48,48,7,'#0f2030',col,1.7);
  if(ready)halo(c,0,0,43,mint,.48);
  for(const d of [-7,0])path(c,[[-10,d+2],[0,d-5],[10,d+2]],null,col,3);
  txt(c,'LIFT',0,13,16,col,font);c.restore();
}
function piston(c,x,y,h,open){
  at(c,x,y);
  box(c,-29,-27,58,54,4,'#171b24',ink,2);
  // The lit ticks run out as the teeth are about to close.
  for(let i=0;i<5;i++)box(c,-21+i*9,-3,6,6,1,open>i/5?mint:'#384752');
  for(const side of [-1,1]){
    at(c,0,0,1,side<0?PI:0);
    for(let j=-19;j<=20;j+=12)
      box(c,j-3,-26,7,2+19*h,1,metal(c,27),ink);
    box(c,-27,-26+18*h,54,9,2,'#111824','#faad47');
    for(let i=-24;i<21;i+=11)path(c,[[i,-19+18*h],[i+5,-24+18*h]],null,'#ffc050',4);
    c.restore();
  }
  c.restore();
}
function cell(c,b,t,trail){
  const x=b.x*60+30,y=b.y*60+30;
  // Offset the two strands along the local normal of the swimming path.
  // The rungs grow in number on each floor and taper off toward the tail.
  if(b.count&&trail.length>1){
    const left=[],right=[];
    for(let i=0;i<trail.length;i++){
      const [u,v]=trail[i],f=i/trail.length;
      const [a,d]=trail[Math.max(0,i-1)],[m,n]=trail[Math.min(i+1,trail.length-1)];
      const angle=Math.atan2(n-d,m-a)+PI/2;
      const offset=cos(t*3+.49*i)*11*(1-f*f);
      const dx=cos(angle)*offset,dy=sin(angle)*offset;
      left.push([u-dx,v-dy]);right.push([u+dx,v+dy]);
      if(i%2===0)path(c,[left[i],right[i]],null,life[i%5],2);
    }
    path(c,left,null,'#060f24',5);path(c,right,null,'#060f24',5);
    path(c,left,null,mint,3);path(c,right,null,'#ff91b9',3);
  }
  at(c,x,y,1+.075*sin(t*5));
  const col=b.stun?'#ff6044':mint;
  halo(c,0,0,39,col,.56);
  ball(c,0,0,16,radial(c,-6,-10,25,'#e4ffe5','#39d69c','#096358','#0fba93'),'#bcffe0',2);
  ball(c,0,0,11,'#085954','#76ffbf',1);
  ball(c,0,0,7.3,radial(c,-3,-4,11,'#ffffff','#eaff6b','#00db78'));
  ball(c,-8,-9,3.1,'#ffffff');ball(c,8,6,1.6,'#d6fff0');
  if(b.alarm>0)arc(c,0,0,22,-PI/2,-PI/2+tau*b.alarm,'#ff635b',4);
  c.restore();
}

// A separate raster for the static enamel and clock face. No game state is kept in it.
export function painter(canvas) {
  const c=canvas.getContext('2d');
  const wheels=[gearSprite(false),gearSprite(true)],block=blockSprite();
  let bg,model,trail=[],last=-10;
  function cog(x,y,k,a,warm=false){
    at(c,x,y,k,a);c.drawImage(wheels[Number(warm)],-36,-36,72,72);c.restore();
  }
  function garden(b){
    const depth=b.level+b.alive/b.eyes.length;
    for(let i=0;i<depth*2;i++){
      const side=i%2, x=side?540:0, y=54+((i*191)%422);
      const u=clamp(depth*2-i);
      vine(c,x,y,(side?524:16),y+(i%3===0?66:-56),i,u);
      if(i>2)flower(c,side?530:10,y,14*u,life[i%5]);
    }
    for(const [j,e] of b.eyes.entries()){
      if(!e.ally)continue;
      const [x,y]=point(e.pos),u=b.preview?1:smooth((b.time-e.born)/.9);
      const [a,d]=point(e.port);
      ball(c,a,d,21*u,'#0d5747ac','#47ce99',1.6);
      for(let k=0;k<8;k++)leaf(c,a+15*cos(k*PI/4),d+15*sin(k*PI/4),k*PI/4+1,.5*u);
      for(const i of e.gates){
        const [gx,gy]=point(i);
        vine(c,x,y,gx,gy,j+8,u);
        if(!b.blocked(i))box(c,gx-27,gy-27,54,54,7,'#37eb9220',mint,2);
      }
      if(b.fires(e)&&e.action==='bloom'){
        for(const i of e.buds){
          const [gx,gy]=point(i);
          halo(c,gx,gy,34,mint,.32);
          for(let k=0;k<5;k++)leaf(c,gx,gy,k*1.256,1);
          flower(c,gx,gy,16,life[(j+b.level)%5],1);
        }
      }
    }
  }
  return (b,time,motion,ending=0)=>{
    if(model!==b.floor||time<last&&!b.preview){model=b.floor;bg=surface(540,540,g=>shaft(g,b));trail=[];last=-10;}
    const t=motion?time:0;
    c.setTransform(canvas.width/540,0,0,canvas.width/540,0,0);
    c.lineCap=c.lineJoin='round';
    c.drawImage(bg,0,0,540,540);
    const zooming=b.puzzle?.grip&&motion&&!b.puzzle.reverse&&b.puzzle.age<.4;
    if((b.done&&b.level===floorsLast)||(b.puzzle?.grip&&!zooming)){
      crown(c,b,motion,ending);return;
    }
    c.save();c.globalAlpha=.19;
    for(const [x,y,k,d] of [[31,87,3.2,1],[179,24,2.1,-1],[496,404,3.8,-1],[382,521,1.82,1]]){
      cog(x,y,k,t*.21*d/k);
    }
    c.restore();
    garden(b);
    const ready=b.alive===b.eyes.length;
    const shaftTurn=b.beat+smooth(b.fraction/.38);
    for(let i=0;i<81;i++){
      const [x,y]=point(i),ch=b.tiles[i];
      if(ch==='#')c.drawImage(block,x-30,y-30,60,60);
      if(ch==='o'){
        const growth=clamp((b.level+b.eyes.filter(e=>e.ally).reduce((n,e)=>n+smooth((b.time-e.born)/1.2),0)/b.eyes.length)*.35-hash(i));
        cog(x,y,.91,motion?shaftTurn*tau/b.period:0,i%2===0);
        if(growth){
          for(let j=0;j<5;j++)leaf(c,x,y,1.257*j,1.03*growth);
          flower(c,x,y,27*growth,life[i%5],growth);
        }
      }
      if(ch==='^')lift(c,x,y,ready);
      if(ch==='='){
        const open=!b.blocked(i),u=b.fraction;
        const closing=!b.pistonOpen(i,(b.beat+1)%b.period);
        piston(c,x,y,open?0:1,open?(closing?1-u:1):0);
      }
      if(/[abcd]/.test(ch)){
        const e=b.eyes.find(eye=>eye.name===ch.toUpperCase());
        if(b.blocked(i))seal(c,x,y,ch);
        if(e.root===i){
          const lit=b.gateOpen(e);
          ball(c,x,y,23,ink,lit?mint:gold,2);
          if(e.anchored)flower(c,x,y,19,mint);
          else{
            const slots=[...e.window].flatMap((bit,j)=>bit==='1'?[j+1]:[]);
            txt(c,lit?'GO':slots.join('/'),x,y+1,22,lit?mint:gold,font);
          }
        }else if(e.ally&&b.alive!==b.eyes.length){
          const lit=!b.blocked(i);
          badge(c,x,y,42,e.name+(e.slot+1),lit?mint:gold);
        }
      }
    }
    if(b.rail){
      const {x,y}=b.rail;
      at(c,30+x*60,30+y*60);
      ball(c,0,0,46,'#082727cf','#62d2c5',1.5);
      for(let j=0;j<2;j++){
        arc(c,0,0,43,j*PI+.08,j*PI+3.05,metal(c,44,brass),6);
        cog(j?39:-39,0,.36,x);
      }
      c.restore();
    }
    if(!b.preview)trails(c,b);
    for(const e of b.eyes)cone(c,b,e,t);
    refuge(c,b.start);
    if(b.takeover){
      // Opposing banks of the crown feed the two sockets. The contacts
      // become a solid living circuit when the player steps on each root.
      for(const e of b.eyes){
        if(e.root==null)continue;
        const [rx,ry]=point(e.root),sign=Math.sign(rx-270);
        const on=b.gateOpen(e),hue=on?mint:'#ffa04a';
        const wire=[[270+sign*68,181],[270+sign*88,181],[rx-sign*20,ry-9]];
        path(c,wire,null,ink,9);path(c,wire,null,hue,3);
        if(e.anchored)flower(c,270+sign*79,181,11,mint);
        else if(motion){
          const u=on?1-b.fraction:b.fraction;
          halo(c,rx-sign*(20+u*33),ry-9-u*20,16,hue,.92);
        }
      }
    }
    if(b.path.length){
      for(const i of b.path)ball(c,...point(i),3.6,mint,ink,1.4);
      ball(c,...point(b.path.at(-1)),11,null,mint,1.7);
    }
    for(const e of b.eyes){
      const {angle,closed,code}=e.scan;
      const [x,y]=point(e.pos),boss=e.name==='M';
      if(!e.ally)pad(c,e,t);
      at(c,x,y);
      const hue=e.ally?mint:light[code];
      const gaze=e.ally?Math.atan2(b.y-e.y,b.x-e.x):angle;
      if(boss){
        cog(0,0,2.98,motion?(b.takeover?-1:1)*shaftTurn*tau/b.period:0,true);
        const ring=totalBefore(b.level);
        // Half of the lower tower answers each root. The active bank
        // presses against the eyelids on its programmed beat.
        ball(c,0,0,78,null,'#ffc476',2);
        for(let i=0;i<ring;i++){
          const a=(i+.5)*tau/ring-PI/2;
          const root=b.eyes[cos(a)<0?0:1];
          const active=root.anchored&&b.fires(root);
          const pull=active?1:root.anchored ? .32:0;
          const r=78-7*pull;
          if(pull){
            halo(c,cos(a)*r,sin(a)*r,26,mint,.64);
            path(c,[[cos(a)*r,sin(a)*r],[cos(a)*(r-23*pull),sin(a)*(r-23*pull)]],null,mint,3);
          }
          pupil(c,cos(a)*r,sin(a)*r,i,.88,!root.anchored);
        }
      }
      if(e===b.focus&&!e.ally){
        ball(c,0,0,boss?68:29,null,gold,1.8);
      }
      halo(c,0,0,boss?99:37,hue,.27);
      iris(c,boss?60:23.7,gaze,hue,t,e.ally,e.ally?1:closed ? .03 : 1,boss);
      if(!e.ally){
        badge(c,boss?-50:-21,boss?-47:-19,20,e.name,e===b.focus?gold:'#d5e1fe');
        for(let i=0;i<e.need;i++)ball(c,(i-(e.need-1)/2)*14,boss?63:25,5.4,i<samples(e)?mint:ink,i<samples(e)?ink:steel[1],1.7);
      }
      if(e.ally){
        const age=b.time-e.born;
        if(e.slot>=0){
          const on=b.active(e);
          if(on)arc(c,0,0,28,-PI/2,tau*(1-b.fraction)-PI/2,mint,3);
          badge(c,0,-22,32,e.name+(e.slot+1),on?mint:gold);
        }
        if(motion&&age<1){
          c.globalAlpha=1-age;ball(c,0,0,28+55*age,null,mint,2.4);
          for(let j=0;j<24;j++)ball(c,cos(j*2.4)*60*age,sin(j*2.4)*60*age,2,life[j%5]);
        }
        leaf(c,-16,18,-1.7,.62);leaf(c,16,18,1.7,.62);
      }
      c.restore();
    }
    if(b.preview){
      for(const r of b.contacts.values()){
        const eye=b.eyes.find(e=>e.name===r.eye);
        relay(c,b,{...eye,intercept:{...r,time:b.time}},false);
      }
    }else for(const e of b.eyes)relay(c,b,e,motion);
    for(const e of b.eyes){
      if(!b.fires(e))continue;
      if(motion&&b.fraction<.63){
        c.save();c.globalAlpha=1-b.fraction/.63;
        ball(c,...point(e.pos),32+b.fraction*122,null,mint,3);c.restore();
      }
      if(e.action==='lure'){
        const target=b.lureTarget(e);
        if(target)badge(c,point(target.pos)[0],point(target.pos)[1]+24,52,'LURE',mint);
      }
    }
    if(!b.preview&&time-last>.03){
      const x=30+b.x*60,y=30+b.y*60;
      const [px,py]=trail[0]||[x,y];
      const samples=Math.max(1,Math.ceil(Math.hypot(px-x,py-y)/6));
      for(let j=1;j<=samples;j++)trail.unshift([px+(x-px)*j/samples,py+(y-py)*j/samples]);
      trail.length=min(trail.length,5+b.count);
      last=time;
    }
    if(b.stun)trail=[];
    cell(c,b,t,trail);
    if(b.stun||b.seen){
      box(c,2,2,536,536,10,'#ff34151c','#ff654f',5);
      if(b.failure){
        const {eye,cost,lost}=b.failure;
        const title=eye?'WRONG CODE':'DETECTED';
        const detail=lost?lost+' SAMPLE'+(lost===1?'':'S')+' LOST':'RETURNING TO COVER';
        box(c,134,231,272,78,9,'#110f1afa','#ff7652',2);
        txt(c,title+'   −'+cost,270,256,27,'#ff9c72',font);
        txt(c,detail,270,287,18,'#ffe3b0');
      }
    }
    if(zooming)crown(c,b,motion,ending);
    else if(b.puzzle)splice(c,b,t);
  };
}

const floorsLast=floors.length-1;
// The two roots grip opposite jaws of the same escapement. Keep the lens,
// rim and twenty allies in register as the lock opens into the final bloom.
const allies=totalEyes-1;
function pupil(c,x,y,i,k,dormant=false){
  at(c,x,y,k);
  ball(c,0,1,14,metal(c,14,dormant?steel:brass),ink,1.6);
  ball(c,0,0,11,radial(c,-3,-4,15,'#fffed7',dormant?'#54687b':life[i%5],'#10333e'),ink);
  if(dormant)path(c,[[-9,0],[9,0]],null,ink,3);
  else{
    ball(c,-x*.011,-y*.011,6,ink,'#ffefbc',1);
    ball(c,-4,-4,2,'#fff');
  }
  c.restore();
}
function crown(c,b,motion,ending){
  const q=b.puzzle,free=b.done;
  const reverse=free||q.reverse,age=motion?(free?ending:q.age):8;
  const zoom=reverse?1:smooth(age/.4),turn=reverse&&!free?1-smooth(age/.46):0;
  const open=free?smooth((age-.28)/1.46):0;
  const strike=free?smooth(age/.27):0;
  const wake=free?smooth((age-1.2)/.72):0;
  const y=150+90*zoom-(free?91*smooth((age-1.4)/1.7):0);
  const driver=b.eyes.find(e=>e.anchored&&b.fires(e));
  const side=driver.name==='A'?-1:1;
  const hue=reverse?'#ff795e':gold;
  box(c,0,0,540,540,0,'rgba(2,10,21,'+.92*zoom+')');
  if(free)gardenRise(c,age,y);
  at(c,270,y,.44+.56*zoom);
  halo(c,0,0,350,wake?mint:hue,.27);
  if(open<1){
    // Two separate pieces of the case slide off their runners under load.
    for(const s of [-1,1]){
      const seized=s===side?(reverse?1-turn:0):strike;
      at(c,s*(10*seized+495*open),open*133,1,-s*open*.47);
      c.beginPath();c.rect(s>0?1:-236,-240,235,480);c.clip();
      ball(c,0,0,204,metal(c,204,brass),ink,6);
      ball(c,0,0,191,metal(c,191),ink,4);
      ball(c,0,0,173,radial(c,0,-60,270,'#174452','#092235','#020915'),ink,5);
      for(const r of [104,141,166,180,200])ball(c,0,0,r,null,r<170?'#488a93':'#291b19',1.4);
      for(let i=0;i<28;i++){
        const a=PI*(i+.5)/28-PI/2;
        at(c,0,0,1,a+(s<0?PI:0));
        path(c,[[174,0],[181,0]],null,ink,3);
        c.restore();
      }
      if(seized){
        for(const d of [-1,1]){
          const a=d*seized*1.52;
          at(c,0,0,1,s>0?0:PI);
          arc(c,0,0,190,min(0,a),max(0,a),'#134936',17);
          arc(c,0,0,190,min(0,a),max(0,a),mint,4);
          for(let j=0;j<9*seized;j++){
            const theta=d*j*.16;
            leaf(c,192*cos(theta),192*sin(theta),theta+1.95,1.12);
          }
          c.restore();
        }
      }
      c.restore();
    }
  }
  // The allies on the crown travel to their own flowers on the tower.
  for(let i=0;i<allies;i++){
    const a=tau*(i+.5)/allies-PI/2,s=cos(a)>0?1:-1;
    const j=s>0?i:allies-i-1;
    const release=free?smooth((age-.56-.07*j)/1.56):0;
    const held=s===side&&reverse?1-turn:strike;
    const x=189*cos(a)+s*(10*held+sin(PI*release)*52);
    const tx=s*(194+31*sin(j*1.86)),ty=38+51*j-y;
    const px=x+(tx-x)*release,py=189*sin(a)*(1-release)+ty*release;
    if(release){
      halo(c,px,py,37,life[i%5],.55);
      flower(c,px,py,release*26,life[i%5],release);
    }
    pupil(c,px,py,i,1-.26*release);
  }
  // The commands fold into the shutter before the jaws separate.
  if(strike<1){
    const pattern=b.focus.pattern,n=pattern.length,dir=reverse?-1:1;
    at(c,0,0,1-.56*strike);
    if(q?.trace){
      const start=tau*q.pair[0]/n-PI/2+turn*.78;
      const end=start+dir*tau/n;
      arc(c,0,0,139,min(start,end),max(start,end),'#281b0a',25);
      arc(c,0,0,139,min(start,end),max(start,end),gold,5);
    }
    for(let i=0;i<n;i++){
      const a=tau*i/n-PI/2+turn*.78;
      const selected=q?.trace&&q.pair.includes(i);
      const x=139*cos(a),y=139*sin(a);
      if(selected){
        halo(c,x,y,45,gold,.86);
        ball(c,x,y,32,null,gold,4);
      }
      socket(c,x,y,+pattern[i],25,selected);
      at(c,0,0,1,a+PI/n);
      for(const d of [-6,5]){
        path(c,[[131,d-4*dir],[139,d+3*dir],[147,d-4*dir]],null,hue,4);
      }
      c.restore();
    }
    c.restore();
  }
  const shut=free?1-smooth(age/.31)+wake:zoom-.83*sin(turn*PI);
  const scale=93+13*sin(PI*strike)+9*sin(PI*wake);
  if(wake){
    for(let i=0;i<15;i++){
      const d=i*tau/15;
      leaf(c,78*cos(d),78*sin(d),d+1.27,2.45*wake);
    }
    halo(c,0,0,200,mint,.52);
  }
  const gaze=free?PI/2:motion?(reverse?PI:0)+.4*sin(age*2.8):0;
  iris(c,scale,gaze,wake?mint:hue,age,!!wake,shut,true);
  if(!free){
    for(const s of [-1,1]){
      const locked=reverse&&side===s,active=side===(reverse?-s:s);
      at(c,s*233,0);
      box(c,-24,-43,48,86,10,metal(c,44,locked?brass:steel),ink,3);
      box(c,-19,-35,38,70,7,ink,locked?mint:steel[1],2);
      txt(c,s<0?'A':'B',0,-11,28,locked?mint:active?gold:steel[1],font);
      if(locked)path(c,[[-9,14],[-3,21],[10,8]],null,mint,4);
      else if(active)path(c,[[s*5,9],[-s*4,15],[s*5,21]],null,hue,4);
      else path(c,[[-8,15],[8,15]],null,steel[2],3);
      c.restore();
    }
    txt(c,'MASTER EYE   /   '+(reverse?'02':'01')+' OF 02',0,-220,22,hue,font);
    box(c,-232,205,464,81,12,'#0b1728',hue,2);
    txt(c,'ROOT '+q.grip.name,-139,230,22,hue,font);
    txt(c,reverse?'COUNTERCLOCKWISE':'CLOCKWISE',-139,259,18,'#e6faf5',font);
    for(let j=0;j<3;j++){
      const x=-12+99*j;
      socket(c,x,245,j===2?null:+q.eye.pattern[q.pair[j]],28,j===2);
      if(j<2)path(c,[[x+44,237],[x+53,245],[x+44,253]],null,hue,3);
    }
  }
  c.restore();
  if(free&&motion){
    // A single pulse, timed to the lid reopening.
    const wave=clamp((age-1.23)/1.17);
    if(wave>0&&wave<1){
      c.save();c.globalAlpha=1-wave;
      for(let j=0;j<3;j++)ball(c,270,y,88+(520-30*j)*wave,null,j===0?mint:'#fff8bd',9-j*3);
      c.restore();
    }
  }
}

// The cell climbs the central shaft, unspooling its two strands as it goes.
function gardenRise(c,t,y){
  const grow=smooth((t-1.24)/2.65);
  if(!grow)return;
  c.save();c.globalAlpha=smooth((t-1.24)/.64);
  box(c,0,0,540,540,0,radial(c,270,y,485,'#418059','#063938','#061020'));
  c.restore();
  for(let i=0;i<7;i++){
    const row=i*76+33;
    const f=smooth((grow*8-i)/1.45);
    if(!f)continue;
    const x=174+17*sin(i*7);
    for(const s of [-1,1]){
      vine(c,270+s*231,row-49,270+s*x,row+47,i,f);
      vine(c,270+s*x,row-47,270+s*231,row+47,i+6,f);
    }
  }
  for(let i=0;i<68;i++){
    const x=hash(i)*540,h=(hash(42-i)*540-t*(9+i%12)+1080)%540;
    ball(c,x,h,grow*(1+i%3),i%2?'#f6ee964a':'#90ffbd8c');
  }
  const rise=smooth((t-2.32)/1.85),tip=561-rise*334;
  for(let j=0;j<=35*rise;j++){
    const a=j*.33+t*2.1,d=cos(a)*73,h=550-j*9;
    if(j%2===0){
      path(c,[[270-d,h],[270+d,h]],null,'#cc9a51',4);
      for(let i=0;i<4;i++)ball(c,270+(i-1.5)*d*.49,h,3.4,life[i]);
    }
    for(const s of [-1,1]){
      const r=9+s*3*sin(a),x=270+d*s;
      ball(c,x,h,r,radial(c,x-1,h-4,r*1.45,'#fff',s>0?mint:'#fe82ac','#223762'));
    }
  }
  halo(c,270,tip,58,mint,.85);
  ball(c,270,tip,16,radial(c,264,tip-6,21,'#fff',mint,'#075644'),mint,2);
  if(t>4.1){
    c.save();c.globalAlpha=smooth((t-4.1)/.48);
    box(c,112,381,316,84,10,'#031727f5',mint,2);
    txt(c,'THE TOWER LIVES',270,412,35,mint,font);
    txt(c,totalEyes+' EYES  /  '+floors.length+' FLOORS',270,443,20,gold);
    c.restore();
  }
}

// The scope is a physical instrument. The large channel is the current signal.
// The sockets are the stolen program. A full cycle of waiting never fills a socket.
export function glyph(c,x,y,code,r){
  at(c,x,y,r/14);
  const col=light[code];
  if(code===0){
    ball(c,0,0,7,col);
    for(let j=0;j<8;j++){c.rotate(PI/4);box(c,-1.5,-14,3,5,1,col);}
  }else if(code===1){
    path(c,[[0,-14],[13,0],[0,14],[-13,0]],col);
    path(c,[[0,-6],[5,0],[0,6],[-5,0]],'#0c2631');
  }else if(code===2)path(c,[[0,-14],[14,11],[-14,11]],col);
  else if(code===3){box(c,-4,-13,8,26,1,col);box(c,-13,-4,26,8,1,col);}
  else{
    arc(c,0,-10,16,.66,2.48,col,3);
    for(let i=-1;i<2;i++)path(c,[[i*8,5-abs(i)*2],[i*11,11-abs(i)*3]],null,col,3);
  }
  c.restore();
}

export function scope(canvas,b,t){
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/540,0,0,canvas.height/111,0,0);c.lineCap=c.lineJoin='round';
  const e=b.focus,q=b.puzzle,n=e.pattern.length;
  const s=e.scan;
  const complete=b.eyes.every(a=>a.ally);
  const col=complete?mint:light[s.code];
  box(c,0,0,540,111,0,linear(c,0,0,0,111,'#1d3545','#0b1526','#2b4052'));
  for(const x of [9,531]){
    for(let y=21;y<94;y+=8)box(c,x-5,y,10,4,2,ink,'#5c7083',.6);
    for(const y of [9,102])screw(c,x,y,3.6);
  }
  box(c,20,4,500,103,14,'#030a11','#627786',1.7);
  box(c,24,8,492,94,13,radial(c,210,50,352,'#104543','#082825','#011416'));
  for(let i=0;i<35;i++)box(c,29+i*14,13,1,82,0,'#3fd3a318');
  for(let y=19;y<98;y+=14)box(c,28,y,482,.8,0,'#3fd3a319');
  if(b.preview)scorecard(c,b);
  else if(complete){
    const pts=Array.from({length:220},(_,i)=>[46+2*i,56+sin(i*.1+t*4)*6-22*sin(i*.39+t*3)**9]);
    path(c,pts,null,mint,2);
    badge(c,270,54,206,b.level===floorsLast?'HEARTBEAT':'LIFT ONLINE',mint);
  }else{
    txt(c,q?'LINK':'BEAT',77,24,16,'#b3edcf');
    halo(c,80,62,41,col,.21);
    if(q)txt(c,e.name,80,63,36,gold,font);
    else{
      arc(c,79,63,26,0,tau,'#274f4c',5);
      arc(c,79,63,26,-PI/2,tau*s.u-PI/2,gold,4);
      txt(c,(b.beat+1)+'/'+b.period,79,64,24,gold,font);
    }
    box(c,126,19,1,72,0,'#8afbc86e');
    const phase=q?.grip?(q.reverse?'REVERSE':'FIRST GRIP'):q?'PREDICT':b.blinking?'FORCED BLINK':s.diverted?'DIVERTED':decoded(e)?'CAPTURED':('SAMPLES '+samples(e)+'/'+e.need);
    txt(c,(e.name==='M'?'MASTER':'EYE '+e.name)+'  /  '+phase,314,26,18,'#9efacc');
    const gap=min(54,351/n),w=gap-6;
    for(const [i,code] of program(e).entries()){
      const x=317+(i-(n-1)/2)*gap;
      const active=q?q.trace&&q.pair.includes(i):i===s.step;
      box(c,x-w/2,43,w,40,6,active?'#1f5151':'#04171b',active?gold:'#398177',active?2.4:1.3);
      if(active&&!q)glyph(c,x,63,s.closed?4:s.code,13);
      else if(code==null)txt(c,'?',x,65,26,gold,font);
      else glyph(c,x,63,code,13);
      if(active&&!q)box(c,x-w/2,87,w*s.u,3,1,gold);
    }

  }
  for(let y=12;y<100;y+=3)box(c,28,y,482,1,0,'#0009173a');
  path(c,[[37,11],[176,11],[125,99],[35,99]],'#c6fff709');
}

// Projected timetable. Each column is the settled part of one beat.
// The lower track carries the actual shield position and piston contacts.
function scorecard(c,b){
  const x=137,dx=360/b.period;
  const gears=b.rail||b.shutters.size;
  const h=(gears?62:79)/b.eyes.length;
  txt(c,'PLAN',70,25,18,mint);
  txt(c,(b.beat+1)+'/'+b.period,70,56,34,gold,font);
  txt(c,'HELD',70,85,16,'#93dad6');
  for(const [j,e] of b.eyes.entries())txt(c,e.name,x-15,15+h*(j+.5),18,e.ally?mint:gold,font);
  for(const [i,v] of b.rows.entries()){
    const a=x+i*dx,u=a+dx/2;
    box(c,a+2,13,dx-4,83,5,i===b.beat?'#155455':'#010f18',i===b.beat?mint:'#24504b',1.4);
    if(i===b.liveBeat)box(c,a+7,12,dx-14,3,1,gold);
    for(const [j,e] of v.eyes.entries()){
      const y=15+h*(j+.5),s=e.scan;
      if(e.ally){
        if(v.gateOpen(e))box(c,u-11,y-4,22,8,2,mint);
        else if(e.window?.[i]==='1')ball(c,u,y,4,null,mint,2);
        else path(c,[[u-4,y],[u+4,y]],null,'#7ab2aa',1.6);
      }else if(s.diverted)txt(c,'L',u,y,18,mint,font);
      else glyph(c,u,y,s.closed?4:s.code,min(13,h*.42));
    }
    if(v.shutters.size){
      const w=(dx-17)/v.shutters.size;let j=0;
      for(const at of v.shutters.keys()){
        const left=a+9+w*j++;
        if(v.pistonOpen(at))box(c,left,79,w-2,5,1,mint);
        else for(let k=0;k<3;k++)box(c,left+(w-2)*k/3,79,2,5,0,'#ff8760');
      }
    }
    if(v.rail){
      path(c,[[a+7,90],[a+dx-7,90]],null,'#568dad',2);
      ball(c,a+7+(dx-14)*v.rail.x/8,90,3.8,'#ffc767');
    }
  }
}
