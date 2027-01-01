import {names as programNames,sectorLayout} from './programs.js';
import {block,blit,stamp,pointer,icons,glitch,avatar,sin,cos,ramp} from './pixels.js';
import {clamp,inside} from './kernel.js';

const {PI,round,min,max,floor}=Math;
const tau=PI*2,ink='#100d31',cream='#ffffed',pink='#ff3487',gold='#ffcf41',aqua='#68fff0';
const signal=['#ff5376',gold,'#67f972',aqua,'#9a8fff','#f778ff'];
const names={pc:'My Computer',net:'Network',cd:'CD Player',disk:'Save',folder:'INET',paint:'Paint',bin:'Recycle Bin'};
function text(g,s,x,y,size=14,color=ink,face='Terminal',align='center'){
  g.font=(face==='Arial'?'bold ':'')+size+'px '+face;
  g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,round(x),round(y));
}
function ring(g,x,y,r,color,width=1,start=0,end=tau){
  g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function rect(g,x,y,w,h,color,l=2){
  g.strokeStyle=color;g.lineWidth=l;g.strokeRect(round(x),round(y),w,h);
}
function segment(g,x,y,u,v,color,width){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function bevel(g,x,y,w,h,bg){
  block(g,x,y,w,h,ink);block(g,x,y,w-2,h-2,'#757283');
  block(g,x,y,w-4,h-4,cream);block(g,x+2,y+2,w-6,h-6,bg);
}
function bar(g,w,h,title,hot=false){
  block(g,5,6,w,h,'#04132665');
  bevel(g,0,0,w,h,'#c8c9ce');
  const gradient=g.createLinearGradient(0,0,w,0);
  gradient.addColorStop(0,hot?'#730334':'#090878');gradient.addColorStop(1,hot?'#c21157':'#2187bc');
  block(g,4,4,w-10,24,gradient);
  text(g,title,9,17,14,'#fff','Arial','left');
  for(const x of [w-30,w-55])bevel(g,x,6,22,21,'#d1d3da');
  block(g,w-51,20,11,2,ink);
  for(let j=0;j<10;j++){
    block(g,w-25+j,10+j,2,2,ink);
    block(g,w-25+j,19-j,2,2,ink);
  }
}
function pop(g,x,y,w,h,id,selected,corrupt=0){
  const left=round(x-w/2),top=round(y-h/2);
  g.save();g.translate(left,top);
  if(selected)rect(g,-2,-2,w+3,h+3,gold,3);
  bar(g,w,h,'Error '+String(id%100).padStart(2,'0'),selected);
  const cy=(h+28)/2;
  block(g,12,cy-9,23,17,'#6c1531');block(g,15,cy-12,17,23,'#be1125');
  block(g,12,cy-6,22,14,'#f33237');
  for(let i=0;i<12;i++){
    block(g,16+i,cy-7+i,3,3,cream);block(g,16+i,cy+4-i,3,3,cream);
  }
  text(g,['Bad sector','No signal','Disk full','Read only'][id%4],42,cy,14,ink,'Terminal','left');
  for(let i=0;i<min(corrupt,6);i++){
    const row=(i*17+id*7)%26;
    block(g,w-14-row,31+row,10+row,3,i%2?'#563298':'#127978');
    block(g,w-10-row,31+row,5,2,i%2?pink:aqua);
  }
  g.restore();
}
function app(g,x,y,name,t){
  g.save();g.translate(x,y);
  bar(g,196,123,name);
  block(g,9,34,176,78,ink);
  if(name==='CD Player'){
    for(let j=0;j<16;j++){
      const n=3+floor(5*(sin(j*2.7+t*2)+1)/2);
      for(let i=0;i<n;i++)block(g,17+j*10,98-8*i,7,6,i<4?'#5ded8a':i>5?pink:gold);
    }
  }else{
    block(g,10,36,174,75,cream);
    for(let i=0;i<144;i++){
      const x=13+(i%18)*9,y=39+floor(i/18)*8;
      block(g,x,y,8,7,i<floor(t*12)%144?'#17ba89':['#252f98','#2897ce','#dadde1','#dc3565'][i*i%5%4]);
    }
  }
  g.restore();
}
function shortcut(g,type,x,y,k=1){
  blit(g,icons[type],x,y,k*1.73);
  text(g,names[type],x+1,y+29*k,13*k,ink,'Arial');
  text(g,names[type],x,y+28*k,13*k,cream,'Arial');
}
function backdrop(g,w,h,d){
  block(g,0,0,w,h,ramp(g,0,h,d>2?'#190e42':'#0b586a','#007e80','#007675',d>1?'#172249':'#014652'));
  const u=w/2,v=h*.56;
  // INET wire globe over the same cyan circuit board as the key turn.
  g.save();g.translate(u,v);g.globalAlpha=.12;
  const r=min(w,h)*.32;
  g.strokeStyle='#93fff7';g.lineWidth=2;
  for(let i=1;i<=4;i++){
    g.beginPath();g.ellipse(0,0,i*r/4,r,-.3,0,tau);g.stroke();
    for(const s of [-1,1]){
      const y=i*r*s/5,x=Math.sqrt(r*r-y*y);
      g.save();g.rotate(-.3);segment(g,-x,y,x,y,'#93fff7',2);g.restore();
    }
  }
  g.beginPath();g.ellipse(0,0,r*1.4,r*.22,-.41,0,tau);g.stroke();
  g.rotate(-.1);text(g,'I N E T',0,0,r*.48,'#87fff9','Arial');
  g.restore();
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      const x=u+s*(w*.5-10),y=i*h/8+25;
      const a=w*(.11+.1*((i*7)%4)),z=x-s*a;
      segment(g,x,y,z,y,'#65ffef20',1);
      segment(g,z,y,z-s*31,y+31,'#65ffef20',1);
      ring(g,z-s*31,y+31,3,'#65ffef40');
    }
  }
}
export function desktop(g,w,h,t){
  backdrop(g,w,h,0);
  const wide=w/h>1.08,k=clamp(w/610,.74,1.12);
  if(wide){
    for(const [j,type] of ['pc','net','folder','paint'].entries()){
      if(j*h/5+51<h-120)shortcut(g,type,60,50+j*h/5,k);
    }
    shortcut(g,'bin',w-56,h-58,k);
    app(g,w-226,30,'CD Player',t);
    app(g,18,h-140,'Defrag C:',t);
    pop(g,w-117,h*.61,172,81,4,false);
  }else{
    for(const [j,type] of ['pc','net','folder','disk'].entries())shortcut(g,type,(j+.5)*w/4,49,k);
    for(const [j,type] of ['paint','cd','bin'].entries())shortcut(g,type,(j+.5)*w/3,h-51,k);
    app(g,w-200,max(97,h*.13),'CD Player',t);
    app(g,17,h*.87-124,'Defrag C:',t);
    pop(g,w-96,h*.77,153,79,4,false);
  }
}
export function controlAt(b,x,y){
  // The full title-bar corners are targets. A drag starting on one still moves.
  for(const w of [...b.windows].reverse()){
    if(w.sleep)continue;
    const dx=w.x+w.w/2-x,dy=y-(w.y-w.h/2);
    if(dy>=-4&&dy<=33&&dx>=-3&&dx<=60)return [dx<31?'close':'min',w];
  }
}
function looming(g,w){
  const x=w.x-w.w/2,y=w.y-w.h/2;
  block(g,x,y,w.w,w.h,'#051833a6');
  g.setLineDash([7,4]);rect(g,x,y,w.w,w.h,w.sleep<=1?gold:aqua);g.setLineDash([]);
  text(g,(w.job?programNames[w.job.app]:'Error')+' '+w.sleep.toFixed(1),w.x,w.y,16,cream);
  block(g,x,y+w.h-3,round(w.w*(1-min(1,w.sleep/1.2))),4,gold);
}
function infected(g,i,t){
  const p=1-i.fuse/1.32;
  ring(g,i.x,i.y,40,'#5d162fcf',6);
  ring(g,i.x,i.y,40,gold,4,-1.57,tau*p-1.57);
  for(let j=0;j<8;j++){
    const x=i.x+cos(j*.785+t)*29,y=i.y+sin(j*.785+t)*29;
    block(g,x,y,5,5,j%2?pink:gold);
  }
  text(g,'!',i.x,i.y,32,ink,'Arial');
  text(g,'!',i.x-1,i.y-2,32,gold,'Arial');
}
function showCursor(g,b){
  const c=b.cursor;
  if(!c)return;
  const {x,y}=c;
  if(c.mode==='drag'){
    segment(g,x,y,b.bin.x,b.bin.y,pink,4);
    const a=Math.atan2(y-b.bin.y,x-b.bin.x);
    const dir=cos(a)>0?1:-1;
    const at=clamp(x+dir*80,80,b.w-80),Y=clamp(y-74,36,b.h-62);
    block(g,at-71,Y-15,142,33,ink);text(g,'PULL AWAY!',at,Y,21,gold);
    block(g,at-71,Y+15,round(142*c.resist/.46),4,aqua);
    ring(g,x,y,25,gold,3);
  }else{
    const red=c.mode==='dive'||c.age>=.94;
    const s=32+max(0,.94-c.age)*30;
    const col=red?pink:gold;
    const u=c.target.x,v=c.target.y;
    g.setLineDash([5,4]);segment(g,x,y,u,v,col,2);g.setLineDash([]);
    for(const sign of [-1,1])for(const d of [-1,1]){
      block(g,u+s*sign,v+s*d,-sign*15,3,col);
      block(g,u+s*sign,v+s*d,3,-d*15,col);
    }
    ring(g,u,v,32,col,2);
  }
  g.save();g.translate(x,y);
  g.scale(x>b.w-62?-1:1,y>b.h-72?-1:1);
  g.drawImage(pointer,0,0,51,57);g.restore();
}
// The same four suits appear in the program, then on the physical cards.
const suits=['♠','♥','♣','♦'];
const cards=suits.map((mark,i)=>stamp(27,35,g=>{
  const color=i%2?'#ce0d30':'#121435';
  block(g,0,0,27,35,ink);block(g,2,2,23,31,cream);
  text(g,'A',7,8,10,color,'Arial');
  text(g,mark,13,18,18,color,'Arial');
  g.translate(27,35);g.rotate(PI);text(g,'A',7,8,10,color,'Arial');
}));
function takeoverWindow(g,host,selected,t){
  const {x,y,w,h,job}=host,cy=(h+27)/2;
  const f=1-job.left/job.duration;
  g.save();g.translate(round(x-w/2),round(y-h/2));
  if(selected)rect(g,-3,-3,w+5,h+5,gold,4);
  // The running process is distinct from the target outline of the nearest window.
  const compact={cd:'CD.exe',mines:'Mines',cards:'Cards',disk:'Defrag'};
  bar(g,w,h,w<141?compact[job.app]:programNames[job.app],true);
  block(g,6,30,w-14,h-36,ink);
  if(job.app==='cd'){
    g.save();g.translate(28,cy-1);g.rotate(3*t);
    blit(g,icons.cd,0,0,1.57);g.restore();
    for(let j=0;j<12;j++){
      const n=2+floor(2.45*(1+sin(t*8+j*2)));
      for(let a=0;a<n;a++)block(g,50+j*(w-61)/12,h-15-a*4,4,3,a<4?aqua:a===4?gold:pink);
    }
  }else if(job.app==='mines'){
    const cols=floor((w-48)/15);
    for(let i=0;i<cols*2;i++){
      const x=9+i%cols*15,y=cy-16+floor(i/cols)*15;
      if(i/cols<2*f){
        block(g,x,y,14,14,'#a2a6b5');
        text(g,i%2?'2':'1',x+7,y+7,12,i%2?'#014f31':'#001492','Arial');
      }else bevel(g,x,y,16,16,'#d4d7dd');
    }
    const dx=w-24;
    block(g,dx,cy-11,2,22,cream);block(g,dx-7,cy+9,15,3,cream);
    for(let i=0;i<9;i++)block(g,dx-i-2,cy-10+floor(i/2),1,10-i,'#ff3454');
  }else if(job.app==='disk'){
    for(let j=0;j<60;j++){
      const u=j/60<f;
      block(g,9+j%15*(w-19)/15,cy-16+floor(j/15)*8,(w-35)/15,6,u?'#8352fa':j%4===1?gold:'#4165dd');
    }
  }else{
    for(let j=0;j<4;j++){
      g.save();g.translate(w/2+(j-1.5)*22,cy);g.rotate((j-1.5)*.21);
      blit(g,cards[j],0,-2,.86);g.restore();
    }
  }
  block(g,4,h-7,w-9,5,ink);
  block(g,4,h-7,(w-9)*f,5,job.left<.6?'#ff4269':gold);
  g.restore();
}

// A preview along the actual incoming edge, with brackets around the gap.
function warning(g,b,w,t){
  const {job}=w;
  const progress=1-job.left/job.duration;
  g.save();
  g.setLineDash([6,6]);g.lineDashOffset=-t*40;
  segment(g,b.boss.x,b.boss.y,w.x,w.y,'#ff79c6a6',2.5);
  g.setLineDash([]);
  for(let i=0;i<4;i++){
    const f=(progress*1.8+i/4)%1;
    block(g,b.boss.x+(w.x-b.boss.x)*f-3,b.boss.y+(w.y-b.boss.y)*f-3,6,6,'#ffcff3');
  }
  if(job.app==='disk'){
    const {vertical,inset,pitch,count,center}=sectorLayout(b,job);
    if(vertical)g.transform(0,1,1,0,0,0);
    const d=job.reverse?-1:1;
    const begin=(center-2)*pitch,end=(center+2)*pitch;
    for(let i=0;i<count;i++){
      if(i>=center-2&&i<center+2)continue;
      const y=(i+.5)*pitch;
      block(g,inset-8,y-8,16,16,'#51259a');
      for(const n of [-1,1])segment(g,inset-4*d,y+n*5,inset+3*d,y,gold,2);
    }
    for(const y of [begin,end]){
      segment(g,inset,y,inset+d*37,y,aqua,3);
      g.setLineDash([4,7]);
      segment(g,inset+d*37,y,inset+d*156,y,'#9afee697',2);
      g.setLineDash([]);
    }
  }
  g.restore();
}
function programHazard(g,s,t,still){
  const {x,y,vx,vy}=s;
  const trail=s.age-(s.bouncedAt||0);
  if(s.recycled){
    block(g,x-4,y-4,9,9,ink);block(g,x-3,y-3,7,7,aqua);return;
  }
  if(s.type==='mine'){
    const f=s.age/s.fuse;
    ring(g,x,y,27,'#471232',2);ring(g,x,y,27,gold,3,-PI/2,tau*f-PI/2);
    for(let a=0;a<4;a++){
      const d=a*PI/2;
      segment(g,x+30*cos(d),y+30*sin(d),x+46*cos(d),y+46*sin(d),'#ffb882',2);
    }
    bevel(g,x-13,y-13,27,27,'#babac6');
    if(s.fuse-s.age>.38){
      block(g,x,y-9,2,17,ink);block(g,x-6,y+6,14,3,ink);
      for(let j=0;j<11;j++)block(g,x-1-j,y-9+floor(j/2),1,11-j,'#e20637');
    }else{
      for(let j=0;j<4;j++){
        const d=j*PI/4;
        segment(g,x-10*cos(d),y-10*sin(d),x+10*cos(d),y+10*sin(d),ink,2);
      }
      ring(g,x,y,4,ink,7);block(g,x-3,y-3,3,3,cream);
    }
    return;
  }
  if(s.type==='sector'){
    block(g,x-10,y-10,20,20,ink);
    block(g,x-9,y-9,18,18,s.index%3?'#a676ff':'#5976ff');
    block(g,x-7,y-7,14,3,cream);
    block(g,x-7,y-2,14,8,'#4c2896');
    block(g,x-5,y,3,3,gold);block(g,x,y,4,3,pink);
    return;
  }
  if(s.type==='cd'){
    g.save();
    if(!still){
      for(let j=3;j>0;j--){
        if(j*.038>trail)continue;
        g.globalAlpha=.15*(4-j);ring(g,x-j*.038*vx,y-j*.038*vy,12,pink,3);
      }
      g.globalAlpha=1;
    }
    g.translate(x,y);g.rotate(t*7);blit(g,icons.cd,0,0,1.56);
    ring(g,0,0,14,cream,1);
    g.restore();return;
  }
  if(s.type==='card'){
    g.save();
    // Only the bright lead card can touch the player.
    if(!still){
      for(let j=6;j>0;j--){
        g.globalAlpha=.07*(7-j);
        const dt=j*.043;
        if(dt>trail)continue;
        blit(g,cards[s.suit],x-vx*dt,y-vy*dt+230*dt*dt,.84);
      }
      g.globalAlpha=1;
    }
    blit(g,cards[s.suit],x,y);
    g.restore();
  }
}

function packet(g,p){
  const color=p.recycled?aqua:p.type==='pink'?pink:gold;
  block(g,p.x-6,p.y-6,13,13,ink);
  block(g,p.x-5,p.y-5,11,11,color);
  block(g,p.x-3,p.y-3,6,6,cream);
  block(g,p.x-2,p.y+6,5,2,color);
}
// The teal desktop peels away in broken video scanlines. Draw the
// exposed circuit board underneath the hazards, never over the hit area.
function takeover(g,b,t){
  const {w,h,phase}=b;
  const depth=min(6,phase-1);
  const edge=floor(h*(.058+.047*depth));
  const offset=floor(t*3);
  g.save();
  g.beginPath();
  for(let x=0;x<w;x+=24){
    const j=x/24;
    const cut=round(edge*(.76+.2*sin(j*7)+.12*sin(j*4.8))+(j*73+offset)%13);
    g.rect(x,0,24,cut);
    if(depth>1)g.rect(x,h-cut*.63,24,cut);
  }
  g.clip();
  block(g,0,0,w,h,ramp(g,0,h,'#17092d','#3c1260','#101433','#180839'));
  for(let j=0;j<44;j++){
    const y=(j*47)%h,x=(j*371)%w;
    const color=j%3?'#3a4582':'#982058';
    segment(g,x,y,x+101,y,color,1);
    segment(g,x+101,y,x+127,y+26,color,1);
    segment(g,x+127,y+26,x+260,y+26,color,1);
    ring(g,x,y,3,color);
    block(g,x+(offset+j*19)%98,y-1,6,2,j%3?'#467ba8':'#c52977');
  }
  for(let j=0;j<16;j++){
    const x=(j*91)%w,y=(j*31)%h;
    text(g,'0x'+((j*259+offset)%4096).toString(16).padStart(3,'0'),x,y,14,'#986abb80');
  }
  g.restore();
  for(let j=0;j<depth*9;j++){
    const x=(j*211+offset)%w;
    const y=j%2||depth===1?edge:h-edge*.6;
    block(g,x,y+sin(j*13)*19,3+(j*71)%46,2+j%3,j%2?'#bf1a7982':'#401a886e');
  }
  // A fork travels from the compromised program to the shortcut it infects.
  for(const i of b.icons)if(i.fuse){
    const dx=i.x-b.boss.x,dy=i.y-b.boss.y;
    for(let j=0;j<26;j++){
      const k=(j+t*12)%26/26;
      block(g,b.boss.x+k*dx,b.boss.y+k*dy,6,2,'#ef599da6');
    }
  }
}
export function board(g,b,fx,still){
  const {w,h,time,player:p,boss,phase}=b,t=still?0:time;
  backdrop(g,w,h,phase-1);
  if(phase>1)takeover(g,b,t);
  for(let i=0;i<min(90,10*(phase-1));i++){
    const size=(i*41+floor(t*4)*7)%87;
    block(g,i%2?0:w-size,(i*91)%h,size,i%5+1,i%3?'#c813784d':'#6104a44d');
  }
  for(const i of b.icons){
    if(!i.broken)shortcut(g,i.type,i.x,i.y,.92);
    else text(g,'???',i.x,i.y,18,pink);
    if(i.fuse)infected(g,i,t);
  }
  if(b.vacuum){
    for(let i=0;i<3;i++)ring(g,b.bin.x,b.bin.y,20+((i*32+90-t*97%90)%90),aqua,2);
  }
  shortcut(g,'bin',b.bin.x,b.bin.y);
  for(const w of b.windows)if(w.sleep&&w.sleep<=1.2)looming(g,w);
  const selected=b.nearest();
  for(const w of b.windows)if(w.job&&!w.sleep)warning(g,b,w,t);
  for(const w of b.windows){
    if(w.sleep)continue;
    if(w.job)takeoverWindow(g,w,w===selected,t);
    else pop(g,w.x,w.y,w.w,w.h,w.id,w===selected,phase-1);
  }
  for(const [j,i] of b.ink.entries()){
    const k=min(1,i.life*3);
    block(g,i.x-6*k,i.y-6*k,12*k,12*k,signal[floor(i.order/3)%6]);
    if(j%3===1)block(g,i.x-2,i.y-2,4,4,cream);
  }
  // Keep a partly obscured fuse visible, right up until the shield smothers it.
  for(const i of b.icons)if(i.fuse&&b.windows.some(w=>inside(i,w,35))&&!b.windows.some(w=>inside(i,w))){
    ring(g,i.x,i.y,34,gold,3,-PI/2,tau*(1-i.fuse/1.7)-PI/2);
  }
  const charge=clamp(1-(b.next.shot-time)/.6,0,1);
  if(charge>0){
    ring(g,boss.x,boss.y,48,ink,4);ring(g,boss.x,boss.y,48,gold,4,-1.57,charge*tau-1.57);
  }
  if(!still&&time<.9){
    // The first pop-up is the one the Glitch gets out of.
    const k=clamp(1-(time-.4)*2,0,1);
    g.save();g.globalAlpha=k;
    g.translate(boss.x-98,boss.y-48+50*(1-k));
    bar(g,196,103,'Glitch.exe',true);
    block(g,7,31,179,62,ink);
    g.restore();
  }
  if(b.echo)ring(g,b.echo.x,b.echo.y,16+(b.echo.at-time)*42,pink,3);
  glitch(g,boss.x,boss.y,1.52,t,charge>.5);
  for(const s of b.pixels){
    if(s.r)programHazard(g,s,t,still);
    else packet(g,s);
  }
  for(const e of fx){
    const u=(time-e.born)/e.life;
    const x=e.x+e.vx*u,y=e.y+e.vy*u+27*u*u;
    block(g,x,y,6-4*u,6-4*u,e.color);
  }
  if(b.immune){
    ring(g,p.x,p.y,24,ink,3);ring(g,p.x,p.y,24,aqua,3,-PI/2,tau*b.immune/1.8-PI/2);
  }
  avatar(g,p.x,p.y,1.75,t,p.face,p.moving);
  if(b.painting)blit(g,icons.paint,p.x+22,p.y-16);
  showCursor(g,b);
  // This light is the actual vulnerable core of the courier.
  ring(g,p.x,p.y,5,ink,3);block(g,p.x-3,p.y-3,7,7,aqua);
}
