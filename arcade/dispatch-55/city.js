import {flows,facilities,power,station,hospital,airport} from './district.js';
import {sites, bridges, units, eruption, present, needs, route, calls} from './dispatch.js';
import {sheet, box, oval, poly, stroke, rigs, beasts, tints} from './models.js';

const {sin,cos,min,max,floor,PI}=Math;
const noise=i=>{const a=sin(i*432.73+27.52)*1723.92;return a-floor(a);};
const sea='#042447',ice='#68f6ff',gold='#ffce65',hot='#ff463e',navy='#03112b';
const yy=[241,346,491,616], spans=[326,350,384,410];
const project=(col,row)=>[480+(col-2)*spans[row]/2,yy[row]];
const nodes=sites.map((_,i)=>project(i%5,floor(i/5)));
const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
function ramp(g,y,h,...colors){
  const fill=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
}
function light(g,x,y,r,c){
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,c);fill.addColorStop(1,c.slice(0,7)+'00');
  box(g,x-r,y-r,2*r,2*r,fill);
}
function copy(g,img,x,y,w,h){
  g.drawImage(img,Math.round(x-w/2),Math.round(y-h),w,h);
}
function label(g,txt,x,y,c,size,font='LED'){
  g.font=size+'px '+font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y);
}

// The projection is built in passes. Cache the far shore, harbour, and
// buildings; only the lights, traffic and current damage change each frame.
function shore(g,alarm,dawn,pitch){
  box(g,0,0,960,720,ramp(g,0,180,...(alarm?['#220f30','#7d1241','#ff4923','#fba93b']:
    dawn?['#4c6189','#eb7a55','#ffbd67','#fff3ac']:['#050e2b','#13245a','#514377','#ec7b64'])));
  const mx=dawn?320:734,my=dawn?90:59;
  light(g,mx,my,117,dawn?'#fff9a6ee':'#6fbdff7a');
  const radius=(dawn?40:27)/Math.sqrt(pitch);
  oval(g,mx,my,radius,radius*pitch,alarm?'#ff8b6a':dawn?'#fffac9':'#b1ebff');
  for(let i=0;i<115;i++){
    const x=noise(i)*960,y=noise(i+212)*124;
    box(g,x,y,1+i%3,1,i%4?'#a4e4ff92':'#fdf6cab0');
    if(i%7===0){
      const tint=alarm?'#5d123766':dawn?'#fcb5a299':'#676ba74c';
      for(let j=0;j<6;j++)box(g,x+noise(j+i)*65,y+j*2,noise(j*8+i)*120,3,tint);
    }
  }
  for(let i=0;i<960;i+=3){
    const ridge=132+12*sin(i*.017)+6*sin(i*.076)-noise(i)*5;
    box(g,i,ridge,3,70,alarm?'#44142f':dawn?'#9d5463':'#242958');
  }
  // Split caldera, with thin seams of light running down its slopes.
  const ridge=alarm?'#36102b':dawn?'#694960':'#121c42';
  poly(g,ridge,228,178,375,110,445,49,470,56,518,51,572,101,709,182);
  poly(g,alarm?'#971831':dawn?'#a45e5b':'#343465',273,168,386,108,445,49,466,56,429,83,400,119);
  poly(g,alarm?'#ee3820':dawn?'#e18b65':'#7f6d93',410,80,445,49,468,55,454,66,450,61,433,78,437,65);
  for(let i=0;i<7;i++){
    const x=446+i*12;
    stroke(g,alarm?'#ff9044':'#634966',alarm?3:1,x,54,x+(i-3)*7,85,x+(i-3)*5,92,x+(i-3)*22,132);
  }
  light(g,480,57,alarm?121:52,alarm?'#ff4825ee':'#ff702b57');
  box(g,0,155,960,565,ramp(g,155,550,'#246399',sea,'#021121','#064169'));
  for(let i=0;i<145;i++){
    const x=noise(i*3)*970,w=4+floor(noise(i*9)*21),h=7+floor(noise(i+26)*57);
    box(g,x,155-h,w,h,i%2?'#101f44':'#071331');
    box(g,x,155-h,w,2,'#cb7996');
    if(i%5===0){box(g,x+4,135-h,2,22,'#071334');box(g,x+4,133-h,2,2,'#ff655b');}
    for(let k=4;k<h;k+=6)for(let j=2;j<w-1;j+=5){
      if(noise(i+k*j)>.39)box(g,x+j,155-h+k,2,2,j%3?'#69ddee':'#ffd454');
    }
    for(let j=0;j<7;j++)box(g,x+noise(j*i)*18,156+j*j,7+j,1,j%2?'#69ddee8a':'#fcc65863');
  }
  for(const x of [77,880]){
    // Broadcast masts.
    for(const s of [-1,1])stroke(g,'#ee6148',4,x+s*22,151,x+s*6,86,x,30);
    for(let j=0;j<9;j++)stroke(g,'#ffb276',1.6,x-4-2*j,63+j*9,x+4+2*j,68+j*9,x-6-2*j,73+j*9);
    for(const y of [66,97]){box(g,x-11,y,23,6,'#ff7642');box(g,x-9,y+2,18,2,'#fee28a');}
    light(g,x,30,17,'#ff4b32');box(g,x-2,28,4,4,'#ffeddc');
  }
  for(let j=0;j<750;j++)box(g,noise(j)*960,156+noise(j+450)*560,2+noise(j+16)*25,1,j%3?'#60a6d050':'#6cfeff73');
}
function land(g){
  // Two raised acrylic banks with three independently usable spans.
  for(const [top,base,a,b] of [[175,379,389,440],[445,655,448,489]]){
    const shape=(offset,c)=>poly(g,c,480-a,top+offset,480+a,top+offset,480+b,base+offset,480-b,base+offset);
    shape(21,'#021222');shape(14,'#1688bb');shape(12,'#0c3d5d');shape(5,'#60eaff');
    shape(2,ramp(g,top,base-top,'#13456c','#0a2446','#164770'));
    for(let i=0;i<52;i++){
      box(g,486-b+i*(2*b-16)/52,base+7,8,3,i%4?'#1fa7b7':'#81fbff');
    }
    for(let y=top+6;y<base;y+=11){
      const span=a+(b-a)*(y-top)/(base-top);
      box(g,480-span,y,2*span,1,'#62d5f22b');
    }
  }
  for(const [i,[x,y]] of nodes.entries()){
    const x0=x-68,y0=y-58;
    poly(g,'#052338',x0+5,y0,x+63,y0,x+68,y-15,x0,y-15);
    if(i%5!==4)road(g,[x,y],nodes[i+1]);
    if(i<15&&!(i>=5&&i<10&&!bridges.includes(i)))road(g,[x,y],nodes[i+5],bridges.includes(i));
  }
  for(let i=0;i<5;i++){
    const x=85+i*201;
    box(g,x,650,23,24,'#0c2440');box(g,x+2,656,16,16,'#1e6386');
    for(let j=0;j<4;j++)box(g,x+3,656+4*j,14,1,'#8ae4ff');
  }
}
function road(g,a,b,span){
  if(span)stroke(g,'#0b1126',32,...a,...b);
  stroke(g,span?'#9ae7ff':'#257199',span?23:18,...a,...b);
  stroke(g,'#07162c',span?19:15,...a,...b);
  g.setLineDash([5,6]);stroke(g,'#78888a',1.2,...a,...b);g.setLineDash([]);
  if(span){
    for(const f of [.32,.62]){
      const [x,y]=mix(a,b,f);
      for(const s of [-1,1]){
        stroke(g,'#3484b0',4,x+s*13,y+4,x+s*13,y-16);
        box(g,x+s*13-2,y-19,4,4,gold);
      }
      stroke(g,ice,2,x-12,y-13,x+12,y-13);
    }
  }
}
function blockFace(g,x,y,w,h,d,n,lit){
  const tone=['#143759','#234964','#13264b','#194564','#103d54'][n%5];
  const top=y-h;
  box(g,x,top,w,h,tone);
  poly(g,'#061731',x+w,top,x+w+d,top-d,x+w+d,y-d,x+w,y);
  poly(g,lit?'#70d9da':'#427f9b',x,top,x+d,top-d,x+w+d,top-d,x+w,top);
  box(g,x,top,2,h,'#66abcb');box(g,x,top,w,2,'#9be9ff');
  const s=w>28?6:5;
  for(let i=4;i<h-3;i+=6){
    box(g,x+2,top+i,w-3,4,'#071d37');
    for(let j=3;j<w-3;j+=s){
      const v=noise(i*7+n*24+j*3);
      if(v<.32)continue;
      box(g,x+j,top+i,s-2,2.5,lit?'#8bfeff':v>.86?'#ffdc82':v>.68?'#7adffd':'#297c9f');
    }
    stroke(g,i%4?'#255174':'#427190',1,x+w+1,top+i,x+w+d,top+i-d);
  }
  if(w>22){
    box(g,x+d,top-d-4,10,d,'#1b314c');box(g,x+d,top-d-4,10,2,'#75b0c4');
    if(n%3===0){box(g,x+w-2,top-19,1,15,'#82c7db');box(g,x+w-3,top-21,3,3,hot);}
  }
}
// Fixed local landmarks let the player recognize a district even when
// a beacon is dark. Render them at source resolution once per game page.
function district(i,lit){
  return sheet(164,133,g=>{
    const seed=i*113;
    const base=lit?'#137e96':'#285379';
    poly(g,'#051127a8',5,115,56,97,160,99,149,123,31,126);
    poly(g,base,8,112,24,90,142,90,155,111,145,118,20,118);
    for(let j=0;j<6;j++)blockFace(g,18+j*21,95,18,13+noise(j+seed)*30,6,seed+j,lit);
    for(let j=0;j<4;j++)blockFace(g,15+j*34,112,28,15+floor(noise(seed+j*21)*46),8,seed+21+j,lit);
    const h=[52,64,54,59,39,48,45,90,33,47,65,59,36,77,42,34,42,69,41,40][i];
    blockFace(g,62,114,37,h,9,i,lit);
    if(i===8||i===18||i===12){
      oval(g,80,91,51,21,'#082749');oval(g,80,88,51,21,'#498da8');
      oval(g,80,84,45,17,'#b2f7ef');oval(g,80,83,40,15,lit?'#1c80a7':navy);
      for(let j=-3;j<=3;j++)stroke(g,'#4488bb',2,80+j*8,71,80+j*11,94);
    }
    if(i===10||i===6||i===17){
      box(g,69,119-h,24,22,'#0d384c');
      if(i===10){box(g,78,121-h,6,18,'#ff6263');box(g,72,127-h,18,6,'#ff6263');}
      else label(g,i===6?'H':'55',81,130-h,gold,20,'Bay');
    }
    if(i===1||i===4){
      for(let j=0;j<4;j++){
        const y=99-j*14,w=45-j*7;
        poly(g,'#0c1936',80-w,y,70,y-11,92,y-11,80+w,y);
        box(g,80-w,y,w*2,2,gold);box(g,65,y+2,31,3,'#ff8659');
      }
    }
    if(i===9||i===19||i===15){
      for(const x of [32,114]){
        box(g,x,34,10,68,'#1a3b5b');box(g,x,31,10,4,hot);
        for(let j=0;j<4;j++)box(g,x,40+j*12,10,4,'#8eaabc');
      }
    }
    if(lit)box(g,17,116,132,2,ice);
    for(let j=0;j<10;j++)box(g,18+j*14,114,3,3,lit?ice:'#ffcd75');
  });
}

function burning(g,x,y,t,n){
  light(g,x,y-20,69,'#ff4420cb');
  for(let j=0;j<12;j++){
    const f=(j*.31+t*1.4)%1,px=x+sin(j*23+f*2)*24;
    const h=(1-f)*(20+noise(n+j)*51);
    poly(g,'#fb391de0',px-9,y,px+sin(f*5)*12,y-h,px+8,y-6);
    poly(g,'#ffcc37',px-6,y,px+4,y-h*.72,px+6,y);
    box(g,px,y-88*f,3,4,'#fcf594');
    oval(g,x+sin(j*18)*21-24*f,y-48-57*f,6+15*f,8+10*f,'#39223c56');
  }
}
function surge(g,x,y,t){
  for(let j=0;j<9;j++){
    const h=13+7*sin(t*4+j),dx=x-69+j*16;
    poly(g,'#19b5ffac',dx-13,y,dx+5,y-h,dx-1,y-h-6,dx+15,y-9,dx+18,y);
    stroke(g,'#aadeff',2,dx-9,y-4,dx+5,y-h,dx,y-h-6);
  }
}
function funnel(g,x,y,t){
  for(let j=1;j<16;j++){
    const dx=x+sin(j*.35+t)*7,dy=y-j*5,w=j*2.8;
    oval(g,dx,dy,w,7,'#9962d580');
    stroke(g,'#e1b8ff',2,dx+w*sin(t*6+j),dy-6,dx+w*.65,dy-2,dx-w,dy+3);
  }
}
function alarm(g,t,pitch){
  light(g,480,36,160,'#ff24368c');
  const w=min(270,156/pitch),h=w*pitch;
  copy(g,beasts[4][floor(t*2)%2],480,153,w,h);
  // A second lava flow advances across the lower slope.
  for(const side of [-1,1]){
    const x=480+side*w*.34;
    stroke(g,'#dc3819',6,x,94,x+side*12,126,x+side*24,131,x+side*47,152);
    light(g,x+side*15,131,31,'#ff8845bc');
  }
  for(let j=0;j<42;j++){
    const k=(noise(j)+t*.39)%1;
    box(g,480+(noise(j*4)-.5)*320*k,90+144*k*k-155*k,2+j%4,5,j%2?gold:hot);
  }
}
function monster(g,b,t,home,pitch,warning){
  // Travel along the skyline, then dive to the next location. The landing
  // and the alarm use the same schedule, including during fast frames.
  const day=b.time;
  const last=b.next-(b.active.some(c=>c.incoming)?2:1);
  const coming=!!warning;
  const [at,site,e]=home?[0,9,0]:calls[coming?warning.id:last];
  if(!home&&!coming&&day-at>4)return;
  const [x,y]=nodes[site], side=x>480?-1:1;
  const f=coming?1-(at-day)/warning.lead:1;
  const alpha=home?1:coming?min(1,f*5):min(1,(at+4-day)*1.7);
  const size=min(home?235:174,(home?184:118)/Math.sqrt(pitch));
  const offset=min(119,42+size*.5);
  const origin=b.time>=eruption?(x<480?200:760):480;
  const dx=home?782:(x+side*offset)*f+origin*(1-f);
  const dy=home?368:(y-18)*f+max(142,size*pitch+12)*(1-f);
  g.save();g.globalAlpha=alpha;
  const c=tints[e];
  if(!home){
    g.setLineDash([5,6]);stroke(g,c,3,dx,dy-28,x,y);
    g.setLineDash([]);g.strokeStyle=c;g.lineWidth=3;
    g.beginPath();g.ellipse(x,y,42+cos(t*4)*5,17,0,0,2*PI);g.stroke();
  }
  if(coming){
    if(e===0)burning(g,dx+side*29,dy-15,t,site);
    if(e===1){
      for(let j=0;j<8;j++){
        const offset=(t*2+j*.125)%1;
        const px=dx+side*(17+noise(j)*62),py=dy-65*offset;
        poly(g,j%2?'#bc7a47':gold,px,py,px+6,py-5,px+12,py,px+6,py+8);
      }
    }
    if(e===2)surge(g,dx,dy,t);
    if(e===3)funnel(g,dx+side*34,dy,t);
  }
  light(g,dx,dy-size*.55,size*.86,c+'a8');
  copy(g,beasts[e][floor(t*2.4)%2],dx,dy+sin(t*3)*3,size,size*pitch);
  if(!home&&day-at<1.15&&day>=at){
    const v=(day-at)/1.15;
    if(e===0)burning(g,dx+(x-dx)*v,y-38+20*v,t,site);
    if(e===1){
      for(const s of [-1,1])stroke(g,gold,4,x,y,x+21*s,y-13,x+26*s,y-7,x+79*s*v,y-15);
    }
    if(e===2)surge(g,x,y+12,t);
    if(e===3)funnel(g,x,y,t);
    light(g,x,y-15,64,c);
  }
  g.restore();
}

export function point(n,bridge=false){
  if(!bridge)return nodes[n];
  const [x]=mix(nodes[n],nodes[n+5],.5);
  return [x+(n===9?-96:n===5?96:88),406];
}
function vehicle(g,u,b,t,pitch){
  if(!u.call&&!u.air&&u.to===null&&u.node===17)return;
  const [x,y]=nodes[u.node], c=units[u.id][2],flying=u.id===2;
  const start=u.air?mix(project(u.air[0],floor(u.air[1])),project(u.air[0],Math.ceil(u.air[1])),u.air[1]%1):[x,y];
  const dest=u.to===null?start:nodes[u.to];
  const position=mix(start,dest,u.f);
  const path=[position,dest];
  if(u.call&&u.to!==null){
    if(!flying)path.push(...route(u.to,u.call.bridge?u.bank:u.call.site,b.closed,b.hazards).map(n=>nodes[n]));
    g.setLineDash([7,5]);g.lineDashOffset=-t*22;
    stroke(g,c,4,...path.flat());g.setLineDash([]);
  }
  let [px,py]=position;
  if(u.to===null){
    px+=[-39,36,33,-48,46][u.id];py+=[-26,-26,-77,16,16][u.id];
    if(!u.call){px=x+(u.id-2)*21;py=y+14;}
    if(u.call&&u.id===0){
      stroke(g,'#a9ffff',3,px,py-12,px-6,y-67,x,y-35);
    }
    if(u.call?.bridge){
      stroke(g,c,4,px,py-8,...mix(nodes[u.call.site],nodes[u.call.site+5],.5));
    }else if(u.call&&u.id===1){
      for(const d of [-4,4])stroke(g,'#57baff',5,px+d,py,x+12+d,y-64);
    }
    if(u.call&&flying){
      poly(g,'#e8ffb04f',px,py,px-26,y-8,px+22,y-8);
      stroke(g,gold,2,px,py,px,y-14);
      box(g,px-4,py+12+(49-t*24%49),8,8,'#fff9c6');
    }
  }else{
    stroke(g,c+'89',6,...mix(start,dest,max(0,u.f-.4)),px,py);
    if(flying)py-=45;
  }
  const w=(u.call?(flying?65:49):30)/Math.sqrt(pitch);
  light(g,px,py-7,29,c+'99');
  g.save();g.translate(px,py);if(dest[0]<start[0])g.scale(-1,1);
  copy(g,rigs[u.id],0,6,w,w*.58*pitch);
  box(g,-5,-w*.34*pitch,8,3,sin(t*12)>0?ice:hot);
  g.restore();
}

function beacon(g,c,selected,unit,t){
  const [x,y]=nodes[c.site],armed=selected===c||unit!==null&&needs(c,unit);
  const color=armed||c.incoming?gold:'#ff5247';
  light(g,x,y-12,45,color+'be');
  box(g,x-5,y-58,10,58,ramp(g,y-58,58,color+'00',color));
  g.strokeStyle=color;g.lineWidth=3;g.beginPath();g.ellipse(x,y,32+sin(t*5)*3,9,0,0,PI*2);g.stroke();
}
function tableRim(g){
  // Blue projector strip, bolted end pieces and vents.
  poly(g,'#020812',0,658,91,664,168,685,792,685,869,664,960,658,960,720,0,720);
  poly(g,'#415675',0,663,91,670,168,690,792,690,869,670,960,663,960,720,0,720);
  poly(g,'#10223a',0,667,91,674,168,694,792,694,869,674,960,667,960,720,0,720);
  for(let x=210;x<755;x+=20)box(g,x,700,14,11,'#040e1e');
  box(g,405,695,150,25,'#192f49');box(g,419,701,122,6,ice);box(g,430,702,100,3,'#fffcdf');
}
export function projection(canvas){
  const g=canvas.getContext('2d',{alpha:false});
  let pitch=0,horizon,sky=-1;
  const terrain=sheet(960,720,land);
  const places=[false,true].map(lit=>sites.map((_,i)=>district(i,lit)));
  return (b,focus,unit,t,home=false)=>{
    const final=b.time>=eruption&&!b.done;
    g.setTransform(canvas.width/960,0,0,canvas.height/720,0,0);
    g.imageSmoothingEnabled=true;
    // Project the ground more steeply in portrait, but keep the moon,
    // emergency vehicles and creatures in their native proportions.
    const ratio=max(.36,min(2.7,canvas.width*.75/(canvas.height||1)));
    const scene=b.done?2:final?1:0;
    if(ratio!==pitch||scene!==sky){
      pitch=ratio;sky=scene;
      horizon=sheet(960,720,p=>shore(p,final,b.done,pitch));
    }
    g.drawImage(horizon,0,0);
    if(final)alarm(g,t,pitch);
    for(const s of [-1,1]){
      const x=480+s*343;
      poly(g,'#c1f8ff24',x,155,x-34+sin(t*.4+s)*150,0,x+53+sin(t*.4+s)*150,0);
    }
    for(let i=0;i<38;i++){
      const x=(i*93+35*t)%960,y=395+noise(i)*47;
      box(g,x,y,9+noise(i+92)*31,1.6,i%3?'#63c3d689':'#ffdb6a83');
    }
    for(let j=0;j<3;j++){
      const x=(j*320+24*t)%1070-55;
      poly(g,'#09132c',x,408,x+43,408,x+34,417,x+5,417);
      box(g,x+7,401,21,7,'#7cacc5');box(g,x+18,397,6,6,navy);
      box(g,x+20,396,4,3,gold);box(g,x-21,416,32,1,ice);
    }
    g.drawImage(terrain,0,0);
    // Blue light travels along the ground plane and through the glass.
    g.save();g.translate(480,419);g.scale(1,.51);
    for(const r of [132,244,367]){
      g.strokeStyle='#6efffa3d';g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke();
    }
    g.rotate(t*.53);poly(g,'#8ffff619',0,0,380,0,349,-130);stroke(g,'#86faff83',1.8,0,0,380,0);g.restore();
    if(final)box(g,0,157,960,524,'#ff121d32');
    if(b.time>=eruption)lava(g,b.time-eruption,t);
    if(b.surge&&b.time<b.surge.until)tidal(g,b,t);
    if(b.wind>b.time)for(let i=0;i<26;i++){
      const x=(noise(i)*966+t*132)%1080-95,y=251+381*noise(i+80);
      stroke(g,'#bdacff97',1.65,x,y,x+56,y-17,x+75,y-19);
    }
    for(const [i,[x,y]] of nodes.entries()){
      const c=b.active.find(v=>v.site===i),last=b.history.findLast(v=>v.site===i);
      const blue=!!(last&&!last.remaining&&!c);
      const damaged=last&&last.remaining&&!c;
      const size=125+floor(i/5)*10;
      if(c||blue)light(g,x,y-31,88,blue?'#15ffff8b':'#ff151575');
      g.save();g.translate(x,y-4);
      if(c?.tower&&!c.incoming&&!present(b,c,1))g.transform(1,0,-.19,1,0,0);
      g.scale(1,Math.pow(pitch,.42));
      if(damaged){g.scale(1,.55);g.globalAlpha=.67;}
      copy(g,places[+blue][i],0,12,size,size*.82);g.restore();
      if(blue){
        box(g,x-3,y-74,6,74,ramp(g,y-74,74,'#5bffff00',ice));
        oval(g,x,y,11,5,ice);
        if(b.time-last.end<3){
          oval(g,x,y-20,19,19,'#005567');
          stroke(g,ice,4,x-10,y-23,x-2,y-15,x+10,y-28);
        }
      }
      if(damaged){stroke(g,'#ff924e',3,x-6,y-7,x+6,y+5);stroke(g,'#ff924e',3,x+6,y-7,x-6,y+5);}
      if(!home&&facilities.has(i))lamp(g,x,y,i,b.offline.has(i),pitch);
      if(b.burning.has(i)&&!c?.fire)burning(g,x+12,y-23,t,i);
      if(!c||c.incoming)continue;
      if(c.fire&&c.front&&!c.jumped&&!c.break)embers(g,c,b.time,t);
      if(c.element===2&&c.road)surge(g,x,y-13,t);
      if(c.element===3&&b.time<b.wind)funnel(g,x-41,y-12,t);
      if(c.tower)stroke(g,'#ffba51',3,x+3,y-60,x-9,y-34,x+6,y-37,x-6,y-17);
      if(c.fire){
        burning(g,x,y-28,t,i);
        for(let j=0;j<c.spread;j++)burning(g,x+(j?42:-42),y-17,t,j);
      }
      if(c.road)for(let j=0;j<12;j++)box(g,x+j*9-53,y+6,8,5,j%2?navy:gold);
      for(let j=0;j<c.remaining;j++){
        const xx=x-54+(j%6)*8,yy=y-18-12*floor(j/6);
        box(g,xx-1,yy-1,7,10,navy);box(g,xx,yy,5,8,gold);box(g,xx+1,yy-3,3,3,'#fee6b9');
      }
    }
    for(const hit of b.impacts){
      for(const n of [hit.site,...hit.targets]){
        const [x,y]=nodes[n],f=(b.time-hit.time)/2.5;
        g.save();g.globalAlpha=1-f;
        light(g,x,y-30,74,'#ffac34');
        for(let j=0;j<14;j++){
          const a=j*2.4,r=(34+noise(j)*65)*f;
          box(g,x+cos(a)*r,y-40+sin(a)*r-50*f+66*f*f,5,6,j%2?hot:gold);
        }
        g.restore();
      }
    }
    for(const [n] of b.closed){
      const [x,y]=mix(nodes[n],nodes[n+5],.51);
      const job=b.repairs.get(n);
      if(job){
        const f=1-job.left/job.limit;
        stroke(g,'#feb14b',2,x,y,...point(n,true));
        box(g,x-17,y-26,34,52,sea);
        for(let j=0;j<10;j++){
          const dy=y+(j<5?j-5:9-j)*5;
          if(j%5<5*f)box(g,x-14,dy,28,4,ice);
        }
        if(f&&present(b,job,1)&&present(b,job,3)){
          light(g,x,y,40,'#61efff');
          for(let j=0;j<8;j++)box(g,x-16+j*5,y-27*noise(j+floor(t*8)),3,5,gold);
        }
        continue;
      }
      box(g,x-20,y-19,40,38,'#081425');
      for(const s of [-1,1])stroke(g,'#ff634a',8,x-s*13,y-13,x+s*13,y+13);
    }
    monster(g,b,t,home,pitch);
    const warning=b.active.find(c=>c.incoming);
    if(warning&&!home)monster(g,b,t,false,pitch,warning);
    g.imageSmoothingEnabled=false;
    for(const u of b.team)vehicle(g,u,b,t,pitch);
    if(!home)for(const c of b.active)teamwork(g,b,c,t);
    if(home){
      g.fillStyle=ramp(g,0,271,'#01062280','#01032299','#01072100');g.fillRect(0,0,960,271);
      for(const c of b.active){
        const [x,y]=nodes[c.site];
        light(g,x,y,31,'#ff2d14');box(g,x-3,y-103,6,102,ramp(g,y-103,103,'#fe1c3200','#fffbc1'));
        oval(g,x,y,16,6,hot);
      }
    }else for(const c of b.active)beacon(g,c,focus,unit,t);
    // The striped chevrons mean a real travel penalty, even without a call.
    if(!home)for(const n of b.hazards){
      const [x,y]=nodes[n],color=b.lava.has(n)?gold:'#ff795c';
      const xx=b.active.some(c=>c.site===n)?x+(n%5===0?64:-64):x;
      box(g,xx-20,y-16,40,32,navy);
      for(const dx of [-10,6])stroke(g,color,6,xx+dx-5,y-10,xx+dx+4,y,xx+dx-5,y+10);
    }
    tableRim(g);
  };
}

// Moving fronts are clocked by the simulation. The warning line ends
// over the exact building that will catch, even under reduced motion.
function embers(g,c,time,t){
  const [x,y]=nodes[c.site],f=max(0,min(1,1-(c.front.at-time)/c.front.delay));
  for(const n of c.front.sites){
    const [tx,ty]=nodes[n];
    const loc=u=>[x+(tx-x)*u,y-44+(ty-y)*u-sin(u*PI)*51];
    g.setLineDash([6,6]);g.strokeStyle=gold;g.lineWidth=2;
    g.beginPath();for(let j=0;j<=25;j++)g.lineTo(...loc(j/25));
    g.stroke();g.setLineDash([]);
    for(let j=0;j<12;j++){
      const [a,d]=loc(max(0,f-.009*j));
      box(g,a-5+sin(j+t*4)*4,d-3,7,7,j%2?hot:gold);
    }
    const [a,d]=loc(f);light(g,a,d,28,'#ff761b');
    oval(g,a,d,5,5,'#fff5a5');
    stroke(g,hot,3,tx-9,ty-58,tx,ty-44,tx+9,ty-58);
  }
}
function teamwork(g,b,c,t){
  if(c.incoming)return;
  const [x,y]=nodes[c.site];
  if(c.break){
    for(let i=0;i<12;i++)box(g,x-63+i*11,y-29,8,5,i%2?gold:hot);
  }
  if(present(b,c,1)&&present(b,c,0)){
    for(let j=0;j<3;j++)stroke(g,ice,2,x+36,y-35,x+24,y-78-j*5,x-6,y-49);
    light(g,x,y-52,36,'#7ee7ffba');
  }
  if(!c.fire&&!c.road&&!b.offline.has(hospital)&&present(b,c,4)&&present(b,c,2)){
    const u=(t*1.4)%1,px=x+45-11*u,py=y+5-u*66;
    box(g,px-9,py-7,18,14,'#fdf2d9');
    box(g,px-2,py-5,4,10,hot);box(g,px-5,py-2,10,4,hot);
  }
}
function lamp(g,x,y,i,dead,pitch){
  const hue=dead?'#ff774e':'#73fff1';
  g.save();g.translate(x+48,y-54);g.scale(1/Math.sqrt(pitch),Math.sqrt(pitch));
  light(g,0,0,26,hue+'aa');
  box(g,-14,-14,28,28,navy);box(g,-12,-12,24,24,hue);
  if(i===power)poly(g,navy,-2,-10,-9,2,-1,2,-4,10,9,-2,1,-2,5,-10);
  else if(i===hospital){box(g,-3,-9,6,18,navy);box(g,-9,-3,18,6,navy);}
  else if(i===station)poly(g,navy,0,-10,8,1,5,8,-5,8,-8,1,-5,-5,-4,0);
  else if(i===airport)stroke(g,navy,4,-6,-8,-6,8,-6,0,6,0,6,8,6,-8);
  else for(let j=-5;j<=5;j+=5)stroke(g,navy,3,-9,j,-5,j-2,2,j+1,9,j-2);
  if(dead)stroke(g,'#fff4bd',4,-12,-12,12,12);
  g.restore();
}
function tidal(g,b,t){
  const elapsed=b.time-b.surge.start,depth=b.surge.breached?min(1,elapsed/4):0;
  for(let j=0;j<13;j++){
    const x=j*80,y=419+depth*194+sin(j*4+t*3)*5;
    box(g,x,415,81,y-412,'#149eed56');
    for(let k=0;k<5;k++)box(g,x+noise(k+j)*54,419+depth*((k*47+t*37)%192),22,2,'#b9fffdb4');
    if(j%2===0)surge(g,x,y,t);
  }
}
// Irregular glowing fissures join successive evacuation sites. Reuse
// their actual arrival times so no front can outrun a pin's countdown.
function lava(g,elapsed,t){
  const drawn=new Set();
  for(const path of flows){
    let from=[480,100],start=0;
    for(const [site,at] of path){
      if(elapsed<=start)break;
      const end=nodes[site],f=min(1,(elapsed-start)/(at-start));
      if(!drawn.has(site)){
        const points=[];
        for(let j=0;j<=16*f;j++){
          const [x,y]=mix(from,end,j/16);
          points.push(x+sin(j*3.9)*7,y+(noise(j*13)-.5)*11);
        }
        const [x,y]=mix(from,end,f);
        points.push(x,y);
        stroke(g,'#44102f',23,...points);stroke(g,'#dc3422',16,...points);
        stroke(g,'#ff8e21',9,...points);
        g.setLineDash([10,14]);g.lineDashOffset=-t*35;
        stroke(g,'#fff698',4,...points);g.setLineDash([]);
        if(f<1)light(g,x,y,54,'#ff6a0fe0');
        drawn.add(site);
      }
      from=end;start=at;
    }
  }
}
