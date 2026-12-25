// Megaranger · End Task
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,bolt,space,rgba,cover,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
  const ink='#080921',white='#f5fcff',cyan='#39f9ff',pink='#ff278a',acid='#aaff43',amber='#ffca40';
  const team=['#ff3949','#9c99c3','#368fff',amber,'#ff69b9'],sides=[-1,1],five=[0,1,2,3,4];
  const url=root.document?.currentScript?.src;
  let atlas;
  function loadArt(){
    if(!atlas&&url&&root.Image){
      atlas=new root.Image();
      atlas.src=new URL('../../assets/sprites/megaranger/fighters.png',url).href;
    }
  }
  function text(c,x,y,str,size,col=white,align='center'){
    c.font='900 '+size+'px monospace';c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y);
  }
  function wash(c,X,Y,a,col=white){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  function frame(c,x,y,w,h,col,hi=white,lo=ink,d=5){
    box(c,x,y,w,h,col);
    poly(c,[[x,y+h],[x,y],[x+w,y],[x+w-d,y+d],[x+d,y+d],[x+d,y+h-d]],hi);
    poly(c,[[x,y+h],[x+w,y+h],[x+w,y],[x+w-d,y+d],[x+w-d,y+h-d],[x+d,y+h-d]],lo);
  }
  function scan(c,X,Y){
    for(let i=-Y;i<Y;i+=6)box(c,-X,i,X*2,2,'#06081b30');
  }
  function actor(c,id,cell,x,y,s,a=0,flip=false,img=atlas){
    if(s<=0||!atlas?.naturalWidth||!img)return;
    pose(c,x,y,s/128,a);c.imageSmoothingEnabled=false;
    if(flip)c.scale(-1,1);
    c.drawImage(img,cell*128,id*128,128,128,id===5?-72:-56,-121,128,128);c.restore();
  }
  // The same sheet in shadow, for the sides of a fighter that has stepped out of the screen.
  let shade=null;
  function darkSheet(){
    if(!shade&&atlas?.naturalWidth){
      const w=atlas.naturalWidth,h=atlas.naturalHeight;
      shade=M.texture(w,h,g=>{g.drawImage(atlas,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(16,10,44,0.66)';g.fillRect(0,0,w,h);});
    }
    return shade;
  }
  function pointer(c,x,y,s=1,click=0){
    pose(c,x,y,s*(1-click*0.28));
    path(c,'M0 0V63H9V54H18V45H25V59H33V75H49V59H42V43H36V38H57V31H48V24H38V16H26V8H14V0Z',white,ink,5);
    c.restore();
    if(click)ring(c,x,y,47*click,cyan,5);
  }
  function pixels(c,x,y,u,col,r=337){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u;
    const q=1-(1-u)**3;
    glow(c,x,y,r*(1-u),col);
    for(let j=0;j<95;j++){
      const a=j*2.4,l=r*(0.18+noise(j));
      const [px,py]=polar(x,y+u*u*132,a,q*l);
      const w=4+noise(j+7)*21;
      box(c,px,py,w*(1+noise(j)*2),w,j%4?col:white);
      if(j%5===0)line(c,[polar(x,y+u*u*132,a,q*l*0.44),[px,py]],white,3);
    }
    c.restore();
  }
  function disk(c,x,y,s,a=0){
    pose(c,x,y,s,a);
    frame(c,-52,-52,104,104,'#263289','#59619c',ink);
    box(c,-35,-50,65,39,'#c9d9e5');box(c,-19,-46,16,31,ink);
    box(c,-41,1,82,48,white);box(c,-41,1,82,11,pink);
    for(let j=0;j<3;j++)box(c,-34,18+j*10,64,3,'#45528d');
    c.restore();
  }
  const redLED='#ff3955';
  function windowBox(c,x,y,w,h,name,fill=ink){
    frame(c,x,y,w,h,'#b8bdcb',white,'#21233f',4);
    box(c,x+7,y+7,w-14,42,fade(c,x,0,x+w,0,'#161374','#3285cf'));
    text(c,x+18,y+37,name,23,white,'left');
    frame(c,x+w-44,y+12,31,30,'#d3d3dc',white,ink,3);
    text(c,x+w-29,y+34,'×',26,ink);
    box(c,x+8,y+54,w-16,h-63,fill);
  }
  function desktop(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,'#008480');
    for(let i=0;i<5;i++){
      const x=-X+94,y=-Y+93+i*161;
      if(i===4)disk(c,x,y,0.73);
      else{
        frame(c,x-39,y-41,79,61,'#d7d8e2');
        box(c,x-29,y-32,58,39,ink);text(c,x,y-3,['>_','@','01','★'][i],28,cyan);
        box(c,x-25,y+21,50,8,white);
      }
      text(c,x,y+68,['SYSTEM','DIAL-UP','HANGAR','ARCADE','SAVE'][i],22);
    }
    frame(c,-X,Y-65,2*X,65,'#bcbfcf');
    frame(c,-X+8,Y-57,151,48,'#cfd0d3');
    text(c,-X+83,Y-23,'▶ START',25,ink);text(c,X-102,Y-24,'19:57',25,ink);
  }
  function grid(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,'#2b1258','#121342'));
    glow(c,0,66,586,pink);
    disc(c,0,36,173,fade(c,0,-137,0,191,amber,pink));
    for(let j=0;j<12;j++)box(c,-178,6+14*j,356,j+1,'#411347');
    for(let i=-24;i<=24;i++){
      const h=noise(i+14)*172+56,x=i*53+38*sin(t*0.6);
      box(c,x,199-h,53,h,ink);
      for(let j=0;j<7;j++)box(c,x+8,211-h+20*j,18,6,j%3?cyan:pink);
    }
    box(c,-X,189,X*2,Y,ink);
    for(let j=-19;j<=19;j++)line(c,[[j*22,189],[j*201,Y]],'#5152b8',3);
    for(let j=0;j<13;j++)box(c,-X,189+(Y-189)*frac(t*0.4+j/13)**2,2*X,3,cyan);
  }
  function bars(c,t,stolen=false){
    for(const d of sides){
      if(d===1&&stolen)continue;
      frame(c,d*221-206,-411,412,48,ink);
      const p=d<0?1-0.5*rise(t,32,47):1-0.92*rise(t,29,47);
      box(c,d*221-200,-404,400*p,34,d<0?acid:pink);
      text(c,d*244,-426,d<0?'PLAYER 1':'GLITCH',27);
    }
    text(c,0,-337,String(max(0,99-floor(t))),27,amber);
  }
  function fight(c,X,Y,t){
    const turn=max(0,min(4,floor((t-29)/4)));
    const id=[1,2,3,4,0][turn],u=t-29-4*turn;
    const hit=gate(u,0.84,1.09,1.37,1.84),counter=gate(u,1.73,2,2.26,2.64);
    const strike=gate(u,2.6,2.89,3.23,3.83);
    const last=rise(t,48.2,50.6),smash=rise(t,54,55.6);
    const bob=floor(t*4)%2;
    const jump=id===2||id===4?sin(PI*phase(u,0.3,1.87))*167:0;
    const ax=-264+hit*183+strike*164-counter*26-(turn<4?571*rise(u,3.59,4):0)-442*(1-rise(u,0,0.57));
    const bx=233-123*hit-323*counter-110*strike+77*rise(u,2.94,3.51)-183*last;
    const shake=(gate(u,1,1.08,1.11,1.44)+gate(u,2.81,2.95,3,3.28))*sin(t*63)*14;
    grid(c,X,Y,t);bars(c,t,t>=49);
    pose(c,shake,0,1+0.09*strike);
    if(t<49){
      const move=hit>0.49?[9,8,4,3,7][id]:counter>0.41?id%2?6:5:strike>0.5?9:u<0.66?2:bob;
      const spin=id===4?tau*rise(u,0.23,1.07):0;
      const recoil=id%2?-0.47*counter:0;
      for(let n=4;n>0;n--){
        c.save();c.globalAlpha=0.11*(1-rise(u,0.45,0.95)+strike);
        actor(c,id,move,ax-n*42,241-jump,332,spin+recoil);c.restore();
      }
      actor(c,id,move,ax,241-jump,332,spin+recoil);
      if(strike){
        const p=[bx,78-284*rise(u,3.02,3.82)];
        bolt(c,ax+78,92,...p,floor(t*18),strike,team[id]);
        glow(c,...p,169,team[id],strike);
      }
      pixels(c,0,84-jump,phase(u,1.04,1.71),team[id],221);
      pixels(c,-211,88,phase(u,1.99,2.58),pink,165);
      pixels(c,bx,86,phase(u,2.99,3.84),team[id],306);
    }
    const leap=rise(u,3,3.54)*(1-rise(u,3.54,4));
    actor(c,5,t>=49?u<8?7:9:counter>0.36?4:strike>0.51||hit>0.45?6:bob,
      bx,243-leap*187,353+129*smash,leap*1.68);
    c.restore();
    if(t<29)text(c,0,-166,t<27.8?'ROUND 1':'FIGHT!',82,amber);
  }

  function casing(sc){
    const g=sc.vector(root.SentaiRobot.render([18],{cradle:false}),-47,-46,94,92);
    g.firstElementChild.setAttribute('viewBox','153 198 94 92');
    g.firstElementChild.setAttribute('overflow','hidden');
    return (...args)=>sc.place(g,...args);
  }

  const grey='#c0c0c0',navy='#000080',teal='#008480',blue='#0000aa';
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  function alpha(c,a,fn){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(a,1);fn();c.restore();
  }
  function button(c,x,y,w,str,down=false){
    frame(c,x-w/2,y-25,w,50,grey,down?ink:white,down?white:ink,4);
    text(c,x+Number(down)*3,y+9,str,24,ink);
  }
  function loadBar(c,x,y,w,v){
    frame(c,x,y,w,36,grey,ink,white,3);
    for(let i=0;i<floor(24*v);i++)box(c,x+6+i*(w-10)/24,y+6,(w-10)/24-3,24,navy);
  }
  function game(c,X,Y,t){
    if(t<12)pointer(c,lerp(0,-X+94,rise(t,8,10)),lerp(0,-Y+576,rise(t,8,10)),1,gate(t,10,10.2,10.4,10.6)+gate(t,10.7,10.9,11,11.2));
    if(t<11)return;
    pose(c,0,0,0.08+0.92*rise(t,11,12));
    windowBox(c,-446,-391,892,763,'INET Arcade  /  MEGA.EXE');
    c.save();c.beginPath();c.rect(-437,-337,874,697);c.clip();
    pose(c,0,15,0.72);
    fight(c,641,512,26+t-11);
    for(const i of five){
      const active=[1,2,3,4,0][max(0,floor((t-14)/4))]===i;
      frame(c,142*i-343,301,123,57,active?team[i]:navy);
      text(c,142*i-282,340,'P'+(i+1),32);
    }
    c.restore();c.restore();c.restore();
  }
  // ================= The computer club's room, modelled (Claude, 2026-12-25) =================
  // Act 1 opens here at night and the film ends here at sunrise. World units are millimetres: x east, y up, z north,
  // the floor at y = 0. Five workstations stand along one table, their screens facing south (-z) toward the chairs.
  const {beams,faces:facesOf,paint,slab,sheet,texture,drawing,turn:rot,vec}=M;
  const {aim,depthKey}=space;
  const {add,sub,cross,norm,dot,app}=vec;
  const LITE=root.SentaiKeyTurnKit.canvas.lightSet();
  const less=(n,least,k=0.6)=>LITE?max(least,Math.round(n*k)):n,bare=o=>LITE?{...o,bevel:0}:o;
  const blk=(w,h,d,m,o={})=>M.block(w,h,d,m,bare(o)),lath=(p,n,m,o)=>M.lathe(p,less(n,6),m,o);
  const at=(Mesh,p,r)=>M.move(Mesh,{at:p,turn:r||null});
  // The part of the stage that is seen, so faces out of sight cost nothing (keys/key-models.js, faces() lean).
  let seen1={x0:-800,y0:-500,x1:800,y1:500,px:1};
  const lean=(c,P,Mesh,place,L)=>facesOf(c,P,Mesh,place,L,{lean:seen1});
  const DESK={z0:2300,z1:3100,y:750,x0:-3700,x1:3700},STATIONS=[-2800,-1400,0,1400,2800],HERO=2;
  const MON={z:2830,w:396,h:352,d:150};         // the monitor's front bezel, centred on x, standing on the table
  const TOWER={dx:470,w:196,h:440,d:440,z:2690}; // the beige mini tower to the right of each monitor
  const LOCK=[TOWER.dx-38,DESK.y+282,TOWER.z-TOWER.d/2]; // the keylock on the tower's front, as seen from the hero chair
  const ROOM={x0:-4700,x1:4700,z0:-2600,z1:5300,y1:2850,win:[-4100,-600,920,2380]};
  const tex1=new Map(),pic=(name,w,h,f)=>{if(!tex1.has(name))tex1.set(name,texture(w,h,f));return tex1.get(name);};
  const plastic=M.mats.plastic('#d9d1bd'),plasticDk=M.mats.plastic('#b5ab95'),charcoal=M.mats.plastic('#3a3a42'),
    chrome=M.mats.metal('#c9ccd2'),steel=M.mats.metal('#7f858c',{metal:0.5}),wood=M.mats.matte('#c9a77c'),
    fabric=M.mats.cloth('#2c3a78'),seatDk=M.mats.cloth('#1f2850'),glassOff=M.mats.glass('#1a2421',{alpha:1});
  // Faces of the tower's front, painted once: drive bays, the floppy slot, the power and reset buttons, a badge.
  const towerFront=()=>pic('towerFront',196,440,(g,w,h)=>{
    g.fillStyle=fade(g,0,0,w,h,'#e4dcc7','#d4ccb6','#bdb39c');g.fillRect(0,0,w,h);
    for(const y of [34,92]){
      frame(g,14,y,168,46,'#cfc6af','#efe8d6','#8f866f',3);box(g,30,y+20,136,4,'#7d7562');
      box(g,140,y+30,22,8,'#9c937c');
    }
    frame(g,48,160,100,30,'#cfc6af','#efe8d6','#8f866f',2);box(g,58,172,80,5,'#3c3830');box(g,124,181,14,5,'#8e866f');
    for(let j=0;j<9;j++)box(g,22,330+j*10,152,4,'#a59b84');
    frame(g,128,212,48,48,'#cbc2aa','#f2ecdc','#857c66',3);text(g,152,280,'POWER',10,'#5b5546');
    frame(g,134,292,36,18,'#cbc2aa','#f2ecdc','#857c66',2);text(g,152,323,'RESET',9,'#5b5546');
    text(g,48,282,'LOCK',10,'#5b5546');text(g,48,232,'⊙',11,'#5b5546');
    frame(g,62,404,72,22,'#2b2b33','#55555f','#111',2);text(g,98,420,'MX 97',13,'#e9e2cf');
  }),keyboardTop=()=>pic('keys',225,80,(g,w,h)=>{
    g.fillStyle='#cfc7b2';g.fillRect(0,0,w,h);
    for(let r=0;r<5;r++)for(let i=0;i<15;i++){
      const x=6+i*10.4+(r===4&&i>3&&i<9?0:0),y=8+r*13;if(r===4&&i>3&&i<10&&i!==4)continue;
      const kw=r===4&&i===4?62:8.6;frame(g,x,y,kw,10.6,'#ece6d6','#fffaf0','#958c76',1);
    }
    for(let r=0;r<5;r++)for(let i=0;i<4;i++)frame(g,172+i*12,8+r*13,10,10.6,'#ece6d6','#fffaf0','#958c76',1);
  });
  // Every mesh is built once. Light set: no bevels, fewer turns on the round parts.
  const lazy=f=>{let v;return()=>v||(v=f());};
  const monitorMesh=lazy(()=>{
    const bez=M.block(MON.w,MON.h,MON.d,plastic,{bevel:LITE?0:16,sides:{front:{m:plastic}}});
    const hood=at(blk(MON.w-46,MON.h-48,210,plasticDk,{bevel:20}),[0,24,MON.d/2+100]);
    const tail=at(blk(MON.w-150,MON.h-150,130,plasticDk,{bevel:16}),[0,62,MON.d/2+250]);
    const vents=at(blk(MON.w-170,6,90,charcoal,{bevel:0}),[0,MON.h-12,MON.d/2+170]);
    const neck=at(lath([[0,0],[118,0],[112,18],[60,26],[46,52],[0,52]],22,plasticDk),[0,-52,MON.d/2+40]);
    const badge=at(blk(60,10,4,charcoal,{bevel:0}),[-MON.w/2+60,14,-MON.d/2-1]);
    const btn=at(blk(18,10,6,plasticDk,{bevel:0}),[MON.w/2-40,14,-MON.d/2-2]);
    return M.join(bez,hood,tail,vents,neck,badge,btn);
  });
  const towerMesh=lazy(()=>M.join(
    M.block(TOWER.w,TOWER.h,TOWER.d,plastic,{bevel:LITE?0:8,sides:{front:{m:plastic,tex:towerFront()}}}),
    at(blk(TOWER.w+6,10,TOWER.d+6,plasticDk,{bevel:3}),[0,TOWER.h-6,0]),
    ...[-1,1].flatMap(sx=>[-1,1].map(sz=>at(blk(26,10,26,charcoal,{bevel:0}),[sx*(TOWER.w/2-24),-10,sz*(TOWER.d/2-30)])))));
  // The lock: a chrome barrel proud of the front, its slot turned by the key.
  const lockMesh=lazy(()=>M.join(at(lath([[0,0],[17,0],[17,5],[15,9],[0,9]],18,chrome),[0,0,0],[-PI/2,0,0])));
  const keyboardMesh=lazy(()=>M.join(M.block(450,26,160,plastic,{bevel:LITE?0:6,sides:{top:{m:plastic,tex:keyboardTop()}}}),
    at(blk(440,14,40,plasticDk,{bevel:3}),[0,-8,72])));
  const mouseMesh=lazy(()=>M.join(at(M.ball(30,plastic,less(10,6),less(6,4)),[0,10,0]),at(blk(150,4,130,charcoal,{bevel:0}),[30,-14,-10])));
  const deskMesh=lazy(()=>{
    const W=DESK.x1-DESK.x0,D=DESK.z1-DESK.z0;
    const top=at(M.block(W,32,D,wood,{bevel:LITE?0:6}),[0,DESK.y-32,0]);
    const legs=[-1,0,1].flatMap(i=>[-1,1].map(s=>at(blk(44,DESK.y-32,44,steel,{bevel:0}),[i*(W/2-60),0,s*(D/2-60)])));
    const rail=at(blk(W-120,60,18,steel,{bevel:0}),[0,DESK.y-110,D/2-60]);
    return M.join(top,rail,...legs);
  });
  const chairMesh=lazy(()=>{
    const arms=[0,1,2,3,4].map(i=>at(blk(30,26,300,charcoal,{bevel:4}),[sin(i*tau/5)*150,40,cos(i*tau/5)*150],[0,i*tau/5,0]));
    const wheels=[0,1,2,3,4].map(i=>at(M.ball(26,charcoal,less(8,5),less(5,3)),[sin(i*tau/5)*292,26,cos(i*tau/5)*292]));
    const post=at(lath([[0,0],[26,0],[22,360],[0,360]],12,chrome),[0,40,0]);
    const seat=at(blk(450,80,440,fabric,{bevel:30}),[0,420,0]);
    const back=at(blk(420,430,70,fabric,{bevel:28}),[0,600,210],[-0.1,0,0]);
    const spine=at(blk(60,220,26,charcoal,{bevel:4}),[0,470,238]);
    return M.join(...arms,...wheels,post,seat,back,spine);
  });
  const floppyMesh=lazy(()=>M.join(M.block(90,3,94,M.mats.plastic('#2d2f44'),{bevel:0,sides:{top:{tex:pic('floppy',90,94,(g)=>{
    g.fillStyle='#2d2f44';g.fillRect(0,0,90,94);box(g,22,0,46,30,'#c8ccd4');box(g,46,4,14,22,'#2d2f44');box(g,10,40,70,48,'#f2efe6');box(g,10,40,70,9,'#ff5a8c');
    text(g,45,72,'MEGA 1',11,'#283080');})}}})));
  const canMesh=lazy(()=>lath([[0,0],[29,0],[33,8],[33,104],[27,118],[0,118]],16,M.mats.paint('#d8283c')));
  // One station: monitor, tower and keyboard placed relative to x. Chairs are placed by the scene.
  function station(items,c,P,L,x,i){
    const mon={at:[x,DESK.y+52,MON.z]};
    if(inFront(P,[x,DESK.y+200,MON.z]))items.push({d:depthKey(P,mon.at),draw:()=>paint(lean(c,P,monitorMesh(),mon,L))});
    const tw={at:[x+TOWER.dx,DESK.y+10,TOWER.z]};
    items.push({d:depthKey(P,[x+TOWER.dx,DESK.y+220,TOWER.z-TOWER.d/2]),draw:()=>paint(lean(c,P,towerMesh(),tw,L))});
    items.push({d:depthKey(P,[x+TOWER.dx-38,DESK.y+282,TOWER.z-TOWER.d/2-4]),draw:()=>paint(lean(c,P,lockMesh(),{at:[x+LOCK[0],LOCK[1],LOCK[2]]},L))});
    items.push({d:depthKey(P,[x,DESK.y+13,2450]),draw:()=>paint(lean(c,P,keyboardMesh(),{at:[x,DESK.y,2450],turn:[0,0.04*(i-2),0]},L))});
    items.push({d:depthKey(P,[x+300,DESK.y+10,2480]),draw:()=>paint(lean(c,P,mouseMesh(),{at:[x+300,DESK.y+14,2480]},L))});
  }
  const inFront=(P,p)=>P.view(p)[2]>P.near+10;
  // The screen of a monitor: the picture, laid on a glass that bulges like a tube's.
  function screenPoint(x,u,v){
    const w=MON.w-62,h=MON.h-68,z=MON.z-MON.d/2-1,b=(1-(2*u-1)**2)*(1-(2*v-1)**2);
    return [x+(u-0.5)*w,DESK.y+52+MON.h/2+8+(0.5-v)*h,z-14*b];
  }
  const SCR={w:LITE?384:512,h:LITE?288:384};
  let screenPic=null;
  function screenFrame(draw){ // paints the hero screen's picture in screen units, 800 by 600 round the middle
    if(!screenPic)screenPic=texture(SCR.w,SCR.h,()=>{});
    const g=screenPic.getContext('2d');if(!g)return screenPic;
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#05070c';g.fillRect(0,0,SCR.w,SCR.h);
    g.setTransform(SCR.w/800,0,0,SCR.h/600,SCR.w/2,SCR.h/2);g.save();
    try{draw(g);}finally{g.restore();}
    // the tube's own grain: soft scanlines, and the corners a little darker
    g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(0,0,0,0.18)';
    for(let y=0;y<SCR.h;y+=3)g.fillRect(0,y,SCR.w,1);
    const r=g.createRadialGradient(SCR.w/2,SCR.h/2,SCR.h*0.32,SCR.w/2,SCR.h/2,SCR.w*0.62);
    r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,0.55)');g.fillStyle=r;g.fillRect(0,0,SCR.w,SCR.h);
    return screenPic;
  }
  function glassOf(c,P,x,picture,L,glare=0.12){
    const p=(u,v)=>screenPoint(x,u,v);
    if(picture)sheet(c,P,p,picture,{nu:LITE?5:8,nv:LITE?4:6,back:null});
    else{
      const q=[p(0,0),p(1,0),p(1,1),p(0,1)].map(v=>P.proj(v));
      if(q.every(Boolean))poly(c,q.map(v=>v.slice(0,2)),fade(c,q[0][0],q[0][1],q[2][0],q[2][1],'#27322f','#121a19','#0b1010'));
    }
    // a curved window glare across the glass
    const a=P.proj(p(0.06,0.1)),b=P.proj(p(0.6,0.06)),d=P.proj(p(0.08,0.55));
    if(a&&b&&d){c.save();c.globalAlpha*=glare;poly(c,[a,b,d].map(v=>v.slice(0,2)),'#ffffff');c.restore();}
  }
  // The room's shell: floor tiles, walls with a window band, the ceiling and its tubes, posters. Drawn far to near by hand,
  // since every piece of furniture stands in front of it.
  const floorTex=()=>pic('floor',256,256,(g,w,h)=>{
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=(i+j)%2?'rgba(40,30,20,0.10)':'rgba(255,250,235,0.05)';g.fillRect(i*64,j*64,64,64);}
    g.strokeStyle='rgba(0,0,0,0.18)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke();}
    for(let k=0;k<160;k++){g.fillStyle='rgba(60,50,40,0.12)';g.fillRect(noise(k)*w,noise(k+50)*h,2,2);}
  });
  const poster=(name,draw)=>pic(name,300,420,(g,w,h)=>{draw(g,w,h);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);});
  const posters=()=>[
    poster('pArcade',(g,w,h)=>{g.fillStyle=fade(g,0,0,0,h,'#160e3a','#58207a','#ff3d8a');g.fillRect(0,0,w,h);
      for(let i=0;i<9;i++)box(g,0,h*0.6+i*14,w,3,'#ffd0f0');text(g,w/2,96,'ARCADE',52,'#63e5ab');text(g,w/2,150,'NIGHT',52,'#ffca40');text(g,w/2,380,'1997',40,white);
      g.save();g.translate(w/2,250);g.scale(0.9,0.9);path(g,'M0 -60V3H9V-6H18V-15H25V-1H33V15H49V-1H42V-17H36V-22H57V-29H48V-36H38V-44H26V-52H14V-60Z',white,ink,4);g.restore();}),
    poster('pClub',(g,w,h)=>{g.fillStyle='#f3efe2';g.fillRect(0,0,w,h);text(g,w/2,70,'COMPUTER',40,'#283080');text(g,w/2,116,'CLUB',40,'#283080');
      for(let i=0;i<6;i++){box(g,40,170+i*38,220,20,['#ff3949','#9c99c3','#368fff','#ffca40','#ff69b9','#63e5ab'][i]);}
      text(g,w/2,400,'MEETS DAILY · ROOM 3',18,'#283080');}),
    poster('pInet',(g,w,h)=>{g.fillStyle=fade(g,0,0,0,h,'#0b1a3a','#123c6e');g.fillRect(0,0,w,h);ring(g,w/2,170,92,'#63e5ab',8);ring(g,w/2,170,58,'#39f9ff',5);
      for(let i=0;i<12;i++){const a=i*tau/12;line(g,[polar(w/2,170,a,96),polar(w/2,170,a,130)],'#39f9ff',4);}text(g,w/2,330,'I.N.E.T.',44,white);text(g,w/2,374,'DIGITAL FUTURE',18,'#9ad8ff');})];
  function shell(c,P,X,Y,L,B,mood){
    const {x0,x1,z0,z1,y1,win:[wx0,wx1,wy0,wy1]}=ROOM;
    // the outside: the city at night or the sky at sunrise, through the window band
    c.save();
    const sky=mood.dawn;
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,tint('#0b0f2a','#f2a46e',sky),tint('#1b1f4a','#ffd29a',sky),tint('#272552','#ffe8c0',sky)));
    const far=z1+5200;
    for(let i=0;i<26;i++){
      const x=wx0-3600+i*420,h=900+1700*noise(i+11),q=[[x,0,far],[x+380,0,far],[x+380,h,far],[x,h,far]];
      space.face(c,P,q,tint('#141633','#7c5a62',sky));
      if(sky<0.6)for(let j=0;j<6;j++)if(noise(i*7+j)>0.45)space.face(c,P,[[x+40+50*j,h*0.3+90*(j%3),far-1],[x+70+50*j,h*0.3+90*(j%3),far-1],[x+70+50*j,h*0.3+90*(j%3)+40,far-1],[x+40+50*j,h*0.3+90*(j%3)+40,far-1]],rgba('#ffd27a',1-sky));
    }
    if(sky>0){const s=P.proj([wx0+600,wy0+300,far]);if(s)glow(c,s[0],s[1],900*P.f/s[2]*12,'#ffcf7a',sky*0.8);}
    // rain runs down the glass at night
    const wq=[[wx0,wy0,z1],[wx1,wy0,z1],[wx1,wy1,z1],[wx0,wy1,z1]].map(v=>P.proj(v));
    if(wq.every(Boolean)&&mood.rain>0){
      c.save();c.beginPath();wq.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.clip();
      const n=LITE?60:120;
      for(let j=0;j<n;j++){const x=wx0+noise(j)*(wx1-wx0),y=wy1-(wy1-wy0)*frac(mood.t*(0.18+0.2*noise(j+3))+noise(j+9));
        const a=P.proj([x,y,z1-2]),b=P.proj([x-6,y-120,z1-2]);if(a&&b)line(c,[a,b],rgba('#bfd8ff',0.35*mood.rain),1.6);}
      c.restore();
    }
    c.restore();
    // walls round the window, floor, ceiling
    const wall=M.mats.matte(tint('#7d8fa0','#e9dcc4',0.35)),wallLow=M.mats.matte('#5d6f80'),ceil=M.mats.matte('#d9d6cc'),fl=M.mats.matte('#a69d8a',{spec:0.18,gloss:20});
    const n=LITE?4:7;
    slab(c,P,[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],fl,B,{nu:n,nv:n+2,tex:floorTex(),cut:[6,8]});
    slab(c,P,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],ceil,B,{nu:3,nv:3});
    const backs=[[[x0,0,z1],[x1,0,z1],[x1,wy0,z1],[x0,wy0,z1]],[[x0,wy1,z1],[x1,wy1,z1],[x1,y1,z1],[x0,y1,z1]],[[x0,wy0,z1],[wx0,wy0,z1],[wx0,wy1,z1],[x0,wy1,z1]],[[wx1,wy0,z1],[x1,wy0,z1],[x1,wy1,z1],[wx1,wy1,z1]]];
    for(const q of backs)slab(c,P,q,wall,B,{nu:LITE?2:4,nv:2});
    slab(c,P,[[x1,0,z1],[x1,0,z0],[x1,y1,z0],[x1,y1,z1]],wall,B,{nu:LITE?3:5,nv:2});
    slab(c,P,[[x0,0,z0],[x0,0,z1],[x0,y1,z1],[x0,y1,z0]],wall,B,{nu:3,nv:2});
    // a skirting of lower paint, and the window frame and sill
    for(const q of [[[x1,0,z1],[x1,0,z0],[x1,900,z0],[x1,900,z1]],[[x0,0,z1],[x1,0,z1],[x1,900,z1],[x0,900,z1]]])slab(c,P,q,wallLow,B,{nu:LITE?2:4,nv:1});
    const frameCol=tint('#3b4048','#c9b89a',sky);
    for(const [a,b] of [[[wx0,wy0],[wx1,wy0]],[[wx0,wy1],[wx1,wy1]],[[wx0,wy0],[wx0,wy1]],[[wx1,wy0],[wx1,wy1]],[[(wx0+wx1)/2,wy0],[(wx0+wx1)/2,wy1]]])
      space.seg(c,P,[a[0],a[1],z1-4],[b[0],b[1],z1-4],frameCol,10);
    // blinds: slats half open at night, wide open at dawn so the sun comes through in bands
    const open=lerp(0.45,0.85,sky);
    for(let j=0;j<(LITE?12:20);j++){
      const y=wy1-60-j*(wy1-wy0-80)/(LITE?12:20),h=34*(1-open)+6;
      space.face(c,P,[[wx0+20,y,z1-40],[wx1-20,y,z1-40],[wx1-20,y-h,z1-34],[wx0+20,y-h,z1-34]],tint('#59606e','#f6e2c4',sky));
    }
    // three posters on the east wall, the tubes overhead
    posters().forEach((p,i)=>{const z=600+i*1200,q=(u,v)=>[x1-6,1750-420*v*1.2,z+300*1.2*(1-u)];sheet(c,P,q,p,{nu:2,nv:2,L,back:null});});
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const z=600+i*1500,x=-1800+j*3600;
      space.face(c,P,[[x-700,y1-6,z-120],[x+700,y1-6,z-120],[x+700,y1-6,z+120],[x-700,y1-6,z+120]],mood.tubes>0?tint('#c9cfd6','#ffffff',mood.tubes):tint('#4c5168','#b9b4a8',mood.dawn));
    }
    // the dawn light falls through the blinds in bands across the floor and the table
    if(sky>0.05){
      c.save();c.globalCompositeOperation='lighter';
      const dir=norm([0.32,-0.42,-1]);
      for(let j=0;j<(LITE?7:12);j++){
        const y=wy1-120-j*(wy1-wy0-200)/(LITE?7:12),xs=[wx0+100,wx1-100];
        const hit=(x,yy)=>{const k=yy/-dir[1];return [x+dir[0]*k,0,z1+dir[2]*k];};
        const a=hit(xs[0],y),b=hit(xs[1],y),d=hit(xs[1],y-60),e=hit(xs[0],y-60);
        space.face(c,P,[a,b,d,e],rgba('#ffc98a',0.16*sky));
      }
      c.restore();
    }
  }
  // The lamps for a shot. mood: { glow (the hero screen), dawn, city }.
  function lampsOf(mood){
    const s=screenPoint(STATIONS[HERO],0.5,0.5);
    return M.lamps({
      amb:0.14+0.32*mood.dawn,sky:tint('#2a3270','#ffe0bc',mood.dawn),ground:tint('#141428','#5a4636',mood.dawn),rim:tint('#7f9cff','#ffd6a0',mood.dawn),
      sun:mood.dawn>0?{dir:[-0.32,0.42,1],col:'#ffcb92',power:1.15*mood.dawn}:undefined,
      points:[
        {at:[s[0],s[1],s[2]-240],col:'#a8f4ff',power:0.85*mood.glow,reach:650},
        {at:[-3200,2300,-1800],col:'#6b78c8',power:0.55*mood.city,reach:4200},
        {at:[-2400,1700,5000],col:'#6c7cff',power:0.75*mood.city,reach:2600},
        {at:[STATIONS[HERO]+LOCK[0],LOCK[1]+40,LOCK[2]-60],col:'#9cff8a',power:0.25*mood.led,reach:160}
      ]});
  }
  // The season key, modelled: x from its middle, y up from the tip of the blade, front at -z (as Gingaman's).
  const KEYH=545,outline=pts=>pts.map(([x,y])=>[x-120,KEYH-y]);
  const keyArt=lazy(()=>drawing(root.SentaiKeys.renderKey('megaranger','after'),480,1090));
  const keyMesh=lazy(()=>{
    const steel1=M.mats.metal('#c3c8cb',{metal:0.6}),brass=M.mats.metal('#e8b440',{metal:0.55}),dark=M.mats.metal('#6d7478');
    const bow=outline([[88,8],[152,8],[152,24],[184,24],[184,40],[216,40],[216,72],[232,72],[232,168],[216,168],[216,200],[184,200],[184,216],[152,216],[152,244],[88,244],[88,216],[56,216],[56,200],[24,200],[24,168],[8,168],[8,72],[24,72],[24,40],[56,40],[56,24],[88,24]]).reverse();
    const blade=outline([[96,290],[158,290],[158,512],[140,536],[114,536],[114,516],[98,516],[98,500],[114,500],[114,478],[90,478],[90,462],[114,462],[114,440],[98,440],[98,424],[114,424],[114,402],[90,402],[90,386],[114,386],[114,364],[98,364],[98,348],[114,348],[114,326],[96,326]]).reverse();
    return M.join(at(M.plate(bow,26,steel1,{bevel:LITE?0:3.5,fan:true}),[0,0,-13]),at(M.block(40,60,16,dark,{bevel:LITE?0:2}),[0,262,0]),
      at(M.block(56,38,22,steel1,{bevel:LITE?0:3}),[0,253,0]),at(M.plate(blade,14,brass,{bevel:LITE?0:1.6,fan:true}),[0,0,-7]));
  });
  // k: { at (the blade's tip), R, s, cut (key units of blade hidden in the lock) }.
  function drawKey(c,P,k,L,a=1){
    const pl={at:k.at,R:k.R,scale:k.s},pt=v=>add(k.at,app(k.R,v),k.s);
    c.save();
    if(k.cut>0){ // only what is outside the lock: a half plane through the face of the lock
      const p=P.proj(pt([-900,k.cut,0])),q=P.proj(pt([900,k.cut,0])),o=P.proj(pt([0,k.cut+600,0]));
      if(p&&q&&o){
        const d=[q[0]-p[0],q[1]-p[1]],n=[-d[1],d[0]],side=Math.sign(n[0]*(o[0]-p[0])+n[1]*(o[1]-p[1]))||1,F=20000;
        const e=hypot(...d)||1,ux=d[0]/e,uy=d[1]/e,nx=side*n[0]/e,ny=side*n[1]/e;
        c.beginPath();c.moveTo(p[0]-ux*F,p[1]-uy*F);c.lineTo(p[0]+ux*F,p[1]+uy*F);c.lineTo(p[0]+ux*F+nx*F,p[1]+uy*F+ny*F);c.lineTo(p[0]-ux*F+nx*F,p[1]-uy*F+ny*F);c.closePath();c.clip();
      }
    }
    paint(facesOf(c,P,keyMesh(),pl,L,{alpha:a}));
    const n=app(k.R,[0,0,-1]),ahead=dot(n,sub(P.pos,pt([0,400,0])))>0,z=ahead?-13.6:13.6;
    const p=(u,v)=>pt([(ahead?u-0.5:0.5-u)*240,lerp(KEYH,0,v),z]);
    c.globalAlpha*=a;sheet(c,P,p,keyArt(),{nu:3,nv:6,alpha:true,back:null});
    c.restore();
  }
  // A rotation from three axes (where the key's x, y and z go), kept square.
  function frameOf(x,y){const Y1=norm(y),Z1=norm(cross(x,Y1)),X1=cross(Y1,Z1);return [X1[0],Y1[0],Z1[0],X1[1],Y1[1],Z1[1],X1[2],Y1[2],Z1[2]];}
  const KS=0.15; // the key is about 80 mm long: the size of a real tower key, beside a 44 cm tower
  // Chairs left where the club pushed them back.
  const CHAIRS=STATIONS.map((x,i)=>({x:x+70*sin(i*2.1),z:1950-90*noise(i+4),yaw:PI+0.35*(noise(i+8)-0.5)}));
  const props=lazy(()=>[ // a few things on the hero desk: floppies, a can
    {M:floppyMesh(),at:[STATIONS[HERO]-330,DESK.y+2,2520],turn:[0,0.3,0]},{M:floppyMesh(),at:[STATIONS[HERO]-322,DESK.y+5,2516],turn:[0,0.12,0]},
    {M:floppyMesh(),at:[STATIONS[1]+240,DESK.y+2,2560],turn:[0,-0.5,0]},{M:canMesh(),at:[STATIONS[3]-300,DESK.y,2620]}]);
  // The room from camera P under mood; after paints the hero screen's picture (or null for a dark screen), and k is the
  // key if it is in the shot. Everything else is fixed.
  function roomShot(b,c,X,Y,P,mood,screen,k){
    seen1={x0:-X-2,y0:-Y-2,x1:X+2,y1:Y+2,px:b.getTransform().a,grain:LITE?2:1};
    const L=lampsOf(mood),B=beams(L,P.pos);
    shell(b,P,X,Y,L,B,mood);
    const items=[];
    items.push({d:depthKey(P,[0,DESK.y-20,(DESK.z0+DESK.z1)/2])+400,draw:()=>paint(lean(b,P,deskMesh(),{at:[0,0,(DESK.z0+DESK.z1)/2]},L))});
    STATIONS.forEach((x,i)=>station(items,b,P,L,x,i));
    for(const ch of CHAIRS)items.push({d:depthKey(P,[ch.x,420,ch.z]),draw:()=>paint(lean(b,P,chairMesh(),{at:[ch.x,0,ch.z],turn:[0,ch.yaw,0]},L))});
    for(const p of props())items.push({d:depthKey(P,p.at),draw:()=>paint(lean(b,P,p.M,p,L))});
    // screens go on after their monitors (they sit just in front of the bezel)
    STATIONS.forEach((x,i)=>{
      const mid=screenPoint(x,0.5,0.5);
      if(inFront(P,mid))items.push({d:depthKey(P,[x,DESK.y+52+MON.h/2,MON.z-MON.d/2])-30,draw:()=>glassOf(b,P,x,i===HERO?screen:null,L,i===HERO&&screen?0.07:0.1)});
    });
    // the tower's lamps: power (green) and drive (amber)
    const led=(x,dy,col,on)=>{const q=P.proj([x+TOWER.dx+54,DESK.y+10+TOWER.h-dy,TOWER.z-TOWER.d/2-2]);if(q){disc(b,q[0],q[1],max(1.2,7*P.f/q[2]),on>0.3?col:'#4d4a40');if(on>0.3)glow(b,q[0],q[1],60*P.f/q[2],col,0.7*on);}};
    items.push({d:depthKey(P,[STATIONS[HERO]+TOWER.dx,DESK.y+300,TOWER.z-TOWER.d/2])-8,draw:()=>{
      for(const x of STATIONS){const hero=x===STATIONS[HERO];led(x,206,'#7dff6a',hero?mood.led:0);led(x,226,'#ffb347',hero?mood.disk:0);}
    }});
    paint(items);
    // the hero screen's light falls on the desk in a soft pool
    if(mood.glow>0){const q=P.proj([STATIONS[HERO],DESK.y+2,2500]);if(q){b.save();b.globalCompositeOperation='lighter';glow(b,q[0],q[1],1300*P.f/q[2],'#39f9ff',0.16*mood.glow);b.restore();}}
    if(k)drawKey(b,P,k,L);
  }
  // ================= Act 1: the club room at night, the key in the tower's lock, then into the screen =================
  // The story ChatGPT wrote for this act (boot, the arcade bout, INET's authentication) now starts 8 s later, after the room.
  const A1=68,LATE=8;
  const camAt=(P0,P1,u)=>({eye:P0.eye.map((v,i)=>lerp(v,P1.eye[i],u)),at:P0.at.map((v,i)=>lerp(v,P1.at[i],u)),f:lerp(P0.f,P1.f,u)});
  const camera=s=>aim(s.eye,s.at,0,{f:s.f,near:8});
  const ease=u=>u*u*(3-2*u);
  const HX=STATIONS[HERO],LOCKW=[HX+LOCK[0],LOCK[1],LOCK[2]];
  // Into the screen: close enough that the glass fills the window whatever its shape.
  function intoScreen(X,Y,back=1){
    const sc=screenPoint(HX,0.5,0.5),d=min((MON.w-62)*700/(2*X),(MON.h-68)*700/(2*Y))/1.1;
    return {eye:[sc[0],sc[1],sc[2]-d*back],at:sc,f:700};
  }
  const SHOT={
    room:{eye:[-1750,1480,320],at:[260,900,2700],f:640},
    lock:{eye:add(LOCKW,[-165,62,-205]),at:add(LOCKW,[14,-14,40]),f:700},
    desk:{eye:[HX-430,1270,1820],at:[HX+70,950,2790],f:700}
  };
  // Where the key is: from the page into the lock, then turned. The lock's face is at LOCKW; the blade goes in along +z.
  const IN={x:[-0.7071,-0.7071,0],y:[0,0,-1]},REACH=262*KS;
  function keyAt(t,P0,from){
    const go=ease(rise(t,0.4,6.0)),push=ease(rise(t,6.1,7.0)),twist=PI/2*ease(rise(t,7.3,8.2));
    const tipIn=add(LOCKW,[0,0,-46*(1-push)+REACH*push]);
    let tip=tipIn,R;
    if(go<1&&P0){
      const F=[sin(P0.yaw)*cos(P0.pitch),sin(P0.pitch),cos(P0.yaw)*cos(P0.pitch)],Rt=[cos(P0.yaw),0,-sin(P0.yaw)],Up=cross(F,Rt);
      const f=from||{x:0,y:200,w:120},z=240*KS*P0.f/max(20,f.w);
      const mid=add(add(add(P0.pos,F,z),Rt,f.x*z/P0.f),Up,-f.y*z/P0.f),tip0=add(mid,Up,-KEYH/2*KS);
      tip=add(tip0.map((v,i)=>lerp(v,tipIn[i],go)),[0,1,0],260*sin(PI*go));
      R=frameOf(Rt.map((v,i)=>lerp(v,IN.x[i],go)),Up.map((v,i)=>lerp(v,IN.y[i],go)));
    }else R=frameOf(IN.x,IN.y);
    const ca=cos(twist),sa=sin(twist),Rz=[ca,-sa,0,sa,ca,0,0,0,1];
    R=[0,1,2].flatMap(i=>[0,1,2].map(j=>Rz[i*3]*R[j]+Rz[i*3+1]*R[3+j]+Rz[i*3+2]*R[6+j]));
    return {at:tip,R,s:KS,cut:max(0,(tip[2]-LOCKW[2])/KS)};
  }
  // The boot, on the hero screen: the tube warms from a line, the BIOS counts its memory, MegaOS starts.
  function boot(g,t){
    const warm=rise(t,0,0.9),tb=t-0.6;
    if(warm<1){const h=300*warm*warm;box(g,-400,-h-3,800,2*h+6,rgba('#9ffcff',0.5*(1-warm)));box(g,-400,-2,800,4,rgba('#ffffff',0.8*(1-warm)));return;}
    glow(g,0,0,420,cyan,0.18);
    text(g,0,-150,'INET BIOS   4.51',38);
    text(g,0,-80,'MEMORY TEST  '+floor(65536*rise(tb,0.6,2.6))+'K OK',30,acid);
    if(tb>2.2)text(g,0,10,'Starting MegaOS 98...',32);
    if(tb>2.2)loadBar(g,-230,70,460,rise(tb,2.4,5.4));
  }
  function opening(b,c,t,X,Y,o){
    const S0=SHOT.room,u1=ease(rise(t,0.6,6.2)),u2=ease(rise(t,8.8,12.6)),u3=ease(rise(t,13.6,16.6));
    let s=camAt(S0,SHOT.lock,u1);if(u2)s=camAt(s,SHOT.desk,u2);if(u3)s=camAt(s,intoScreen(X,Y),u3);
    const jolt=gate(t,8.15,8.2,8.3,8.5)*6;
    if(jolt)s={...s,eye:add(s.eye,[0,-jolt,0])};
    const P=camera(s),P0=camera(S0);
    const mood={t,dawn:0,rain:1,city:1,tubes:0,led:rise(t,8.2,8.45),disk:t>8.6&&t<15?(noise(floor(t*7))>0.45?1:0.25):0.15,glow:rise(t,9.0,12.4)*0.85+0.15*rise(t,8.6,9)};
    const screen=t<8.6?null:screenFrame(g=>{if(t<14.4)boot(g,t-8.6);else{box(g,-400,-300,800,600,teal);alpha(g,1-rise(t,15.2,15.8),()=>{desktop(g,400,300,t-LATE);game(g,400,300,t-LATE);});}});
    roomShot(b,c,X,Y,P,mood,screen,keyAt(t,P0,o.from));
  }
  function act1(b,c,t,X,Y,o={}){
    if(t<16.9)opening(b,c,t,X,Y,o);
    const tt=t-LATE;
    if(t>15.9)alpha(b,rise(t,15.9,16.8),()=>{
      if(tt<34){desktop(b,X,Y,tt);game(b,X,Y,tt);}
      else runway(b,X,Y,tt-60);
    });
    const auth=gate(tt,47,49,57,59),press=tt>54.7;
    alpha(b,auth,()=>{
      windowBox(b,-398,-298,796,584,'INET  /  Player authentication',grey);
      box(b,-378,-224,193,484,navy);
      text(b,87,-137,'ARCADE TRIAL COMPLETE',35,navy);
      text(b,87,-81,'5 players recruited',28,ink);
      for(let i=0;i<5;i++)actor(b,i,11,-122+104*i,77,111);
      // the Digitizer's code, typed in by itself
      const code='3 3 5'.slice(0,floor(5*rise(tt,50.2,52.6)));
      frame(b,-24,108,222,40,white,ink,white,3);text(b,-14,138,'CODE  '+code+(floor(tt*2)%2?'_':''),24,navy,'left');
      button(b,67,187,204,'ACCEPT',press);
      button(b,266,187,142,'Cancel');
      pointer(b,lerp(346,83,rise(tt,49,54)),lerp(28,193,rise(tt,49,54)),1.21,sin(PI*phase(tt,54,55)));
      // the key in the room is the authentication: its cursor lights in the corner of the window as Accept goes down
      if(press){const g=rise(tt,54.7,55.6);glow(b,-281,-40,170,acid,0.5*g);pose(b,-281,-40,1.15+0.15*g);path(b,'M0 -60V3H9V-6H18V-15H25V-1H33V15H49V-1H42V-17H36V-22H57V-29H48V-36H38V-44H26V-52H14V-60Z',rgba('#63e5ab',g),ink,4);b.restore();}
    });
    if(t>16)alpha(c,rise(t,16,17),()=>scan(c,X,Y));
  }
  // A frame that throws is skipped, not the act; the canvases keep their pixel scale.
  function safe(shoot,ms,frame,end){
    let told=false;
    return shoot(ms,(b,c,t)=>{b.save();c.save();try{frame(b,c,t);}catch(e){for(const x of [b,c]){for(let i=0;i<64;i++)x.restore();x.save();}if(!told){told=true;root.console?.warn?.('Megaranger: skipped a frame',e);}}b.restore();c.restore();},end);
  }
  // Keeps an act's last picture on the page until the next act's stage is up, so the hangar never shows between acts.
  let kept=null;const release=()=>{kept?.();kept=null;};
  function keep(...planes){
    const page=pageLayer();if(!page)return;const host=svgEl('foreignObject',{width:innerWidth,height:innerHeight},page),still=document.createElement('canvas');
    still.width=planes[0].canvas.width;still.height=planes[0].canvas.height;still.style.cssText='width:100%;height:100%;display:block';for(const p of planes)still.getContext('2d')?.drawImage(p.canvas,0,0);
    host.appendChild(still);const drop=()=>page.remove();kept=drop;setTimeout(drop,4000);
  }
  // The picture comes up out of the page.
  function veil(b,c,a,X,Y){if(a<1)for(const g of [b,c]){g.save();g.globalCompositeOperation='destination-in';g.fillStyle=rgba('#000000',a);g.fillRect(-X*1.4-60,-Y*1.4-60,2.8*X+120,2.8*Y+120);g.restore();}}
  async function charge({rotor}){
    loadArt();
    const sc=theatre(),{X,Y,k,shoot}=sc,r=rotor.getBoundingClientRect();
    const from={x:(r.left+r.width/2)/k-X,y:(r.top+r.height/2)/k-Y,w:r.width/k};let last;
    await safe(shoot,A1*1000,(b,c,t)=>{last=[b,c];act1(b,c,t,X,Y,{from});veil(b,c,rise(t,0,1.1),X,Y);cover(t>1.2&&t<A1-0.2);}).finished;
    if(last)keep(...last);
  }
  // Draw the actual window chrome on a hinged plane. Depth and lighting
  // follow the surface through the fold, including the raised edges.
  function pane(c,P,point,w,h,fill=grey){
    const rect=(x,y,a,b,col)=>space.face(c,P,[point(x,y),point(x+a,y),point(x+a,y+b),point(x,y+b)],col);
    rect(0,0,w,h,ink);rect(0,0,w-7,h-7,white);rect(6,6,w-15,h-15,grey);
    rect(13,13,w-34,48,navy);rect(w-64,19,34,35,white);rect(w-60,23,29,30,grey);
    for(const d of sides)space.seg(c,P,point(w-46-10*d,26),point(w-46+10*d,46),ink,4);
    rect(14,71,w-36,h-91,fill);
    for(let j=0;j<6;j++)rect(25,26+j%2*10,53+j*19,7,white);
  }

  // One world clock. Zero is both the end of authentication and the first
  // frame of flight. Distances are in desktop pixels, +Z down the runway.
  const cache=new Map();
  function asset(name,build){
    if(!cache.has(name))cache.set(name,build());
    return cache.get(name);
  }
  const facePaint=['#fffffb','#087a46','#e0e6ec'];
  const apps=['Untitled - Paint','Solitaire','Explorer'];
  function application(id){
    // Half as many pixels on a phone: the decks are seen at a slant, and a sharper picture never shows there.
    return asset('app'+id,()=>M.texture(LITE?540:1080,LITE?500:1000,c=>{
      if(LITE)c.scale(0.5,0.5);
      windowBox(c,0,0,1080,1000,apps[id],grey);
      text(c,27,89,['File    Edit    View    Image    Colors','Game    Options    Help','File    Edit    View    Go    Help'][id],31,ink,'left');
      frame(c,18,114,1042,858,facePaint[id],ink,white,6);
      if(id===0){
        for(let i=0;i<10;i++)button(c,76,180+i*71,74,['+','A','/','O','?','[]','S','*','~','X'][i]);
        for(let i=0;i<15;i++)frame(c,35+i*67,874,62,64,[ink,teal,navy,grey,white,...team,acid,cyan,pink,amber,redLED][i],ink,white);
        for(let j=0;j<18;j++)box(c,144+j*49,124,2,720,'#c5dae0');
        for(let j=0;j<15;j++)box(c,143,124+j*49,899,2,'#c5dae0');
      }else if(id===1){
        for(let i=0;i<7;i++){
          frame(c,52+i*143,156,115,161,i===0?navy:'#076032');
          text(c,111+i*143,267,'♠♥♦♣'[i%4],73,'#66b09a');
        }
        text(c,538,875,'S O L I T A I R E',54,'#54ae88');
      }else{
        frame(c,41,147,992,79,white,ink,white);
        text(c,71,201,'C:\\INET\\SYSTEM32',41,ink,'left');
        for(let i=0;i<6;i++)for(let j=0;j<4;j++){
          const x=83+i*163,y=299+162*j;
          box(c,x,y-12,55,24,'#bf8300');
          frame(c,x,y,104,74,amber);
          text(c,x+51,y+111,'DIR '+(i+6*j),23,ink);
        }
      }
    }));
  }
  function cardFace(i){
    const k=i%4;
    return asset('ace'+k,()=>M.texture(144,208,c=>{
      frame(c,0,0,144,208,white,grey,ink);
      const suit='♣♥♠♦'[k],col=k%2?'#ce1426':ink;
      text(c,26,42,'A',36,col);text(c,72,137,suit,96,col);
      text(c,118,188,'A',36,col);
    }));
  }
  function backdrop(c,X,Y,P,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,navy,teal,'#0cbdb6','#022e68'));
    glow(c,0,P.horizon,1284,cyan,0.23);
    const floorY=-513;
    for(let i=-21;i<=21;i++){
      const x=i*291,z=(i+10)*291;
      space.seg(c,P,[x,floorY,-2600],[x,floorY,12400],'#47eaeb66',3);
      space.seg(c,P,[-9901,floorY,z],[9901,floorY,z],'#58e6ea6b',3);
    }
    // Fixed banks of utility windows and raised taskbar rails give the
    // moving camera landmarks even while the floor is missing.
    for(let j=15;j>=0;j--)for(const d of sides){
      const z=j*576-755,x=d*(1266+noise(j+d)*559);
      const y=268+784*noise(j*4+d+2);
      if(P.view([x,y,z])[2]<412)continue;
      const wall=(u,v)=>[x,y-v,z+u];
      pane(c,P,wall,550,1420,j%2?teal:navy);
      for(let k=0;k<8;k++){
        const h=112+157*k;
        space.face(c,P,[wall(40,h),wall(499,h),wall(499,h+79),wall(40,h+79)],grey);
        for(let i=0;i<6;i++)if(i<3+3*sin(t+j+k))
          space.face(c,P,[wall(53+i*74,h+9),wall(117+i*74,h+9),wall(117+i*74,h+68),wall(53+i*74,h+68)],navy);
      }
      const r=d*612;
      for(const [y,col] of [[-54,white],[-126,grey],[-149,ink]]){
        space.face(c,P,[[r,y,z],[r+188*d,y,z],[r+188*d,y,z+576],[r,y,z+576]],col);
        space.face(c,P,[[r,y,z],[r,y-24,z],[r,y-24,z+576],[r,y,z+576]],col);
      }
      for(let n=0;n<5;n++){
        const a=z+n*115;
        space.face(c,P,[[r+17*d,-51,a],[r+168*d,-51,a],[r+168*d,-51,a+91],[r+17*d,-51,a+91]],navy);
      }
    }
  }
  function deck(c,P,id,z){
    if(P.pos[2]>z+591||z-P.pos[2]>4680)return;
    const top=(u,v)=>[(u-0.5)*1200,0,z+(0.5-v)*1100];
    for(const d of sides){
      const x=d*600,h=z+550*d;
      space.face(c,P,[[x,0,z+550],[x,-59,z+550],[x,-59,z-550],[x,0,z-550]],'#656186',ink,3);
      space.face(c,P,[[-600,0,h],[600,0,h],[600,-59,h],[-600,-59,h]],'#2b3058',white,2);
    }
    // A far deck needs fewer pieces: it is a few hundred pixels across.
    const far=z-P.pos[2]>2400;
    M.sheet(c,P,top,application(id),far?{nu:3,nv:6}:{nu:LITE?4:6,nv:LITE?8:12});
  }
  function ribbonPoint(i,v){
    return [(i-2)*123+67*sin(6*v),21+154*sin(PI*v)+24*sin(3*PI*v+i),489+1177*v];
  }
  function board(t){
    const u=rise(t,16,34);
    return 1410+1450*u;
  }
  function surf(i,t){
    const wave=gate(t,16,21,29,34);
    return [(i-2)*141+wave*169*sin(t*0.86+i*0.23),
      30+wave*(174+141*sin(t*1.29+i)),board(t)+149*cos(i*2+t)*wave];
  }
  function route(i,t){
    if(t<0){
      const leap=phase(t,-16.1+(4-i)*0.21,-14.2+(4-i)*0.21);
      return [(i-2)*126,184*sin(PI*leap),-234];
    }
    if(t<19){
      const u=rise(t,1+i*0.28,6+i*0.22),v=rise(t,7,13);
      const p=ribbonPoint(i,0.78*v);
      const jump=rise(t,15.9-i*0.84,19-i*0.84);
      const card=surf(i,t);
      return [lerp(lerp((i-2)*126,p[0],u),card[0],jump),
        lerp(u*p[1]+213*sin(PI*u),card[1],jump)+247*sin(PI*jump),
        lerp(lerp(-234,p[2],u),card[2],jump)];
    }
    if(t<34)return surf(i,t);
    const v=rise(t,34,45),land=rise(t,34,35);
    return [(i-2)*(141-9*land)+93*sin(PI*v*4),30*(1-land)+149*abs(sin(v*PI*3)),2860+1529*v];
  }
  function bad(t){
    const dash=rise(t,0,6),cross=rise(t,12,17),fly=rise(t,17,26),land=rise(t,27,34);
    if(t<34)return [244-493*cross+fly*(252+209*sin(t)),312*sin(PI*dash)+111*fly+65*land+135*gate(t,10,12,16,18),
      264+805*dash+440*cross+821*fly+738*land];
    const q=t>=46?min(0.5,(t-46)/3):frac((t-34)/3);
    const j=min(4,floor((t-34)/3)),side=j%2?1:-1;
    return [side*(339-169*sin(PI*q)),166-138*sin(PI*q),3070+354*j];
  }
  function sprite(c,P,i,p,h,t,cell,flip=false,thick=1){
    const q=P.proj(p);
    if(!q||q[2]<114)return;
    const s=h*P.f/q[2];
    const shadow=P.proj([p[0],5,p[2]]);
    if(shadow&&!(p[2]>534&&p[2]<1070)){
      c.beginPath();c.ellipse(shadow[0],shadow[1],s*0.33,s*0.082,0,0,tau);
      c.fillStyle='#08163355';c.fill();
    }
    glow(c,q[0],q[1]-s*0.42,s*0.56,i===5?pink:team[i],0.26);
    // Out of the game the pixels have depth: the sprite is a slab, layers of it stacked back along the floor, the back
    // ones in shadow, so its sides show as the camera swings round it (Claude, 2026-12-25).
    const n=thick>0.02?(LITE?4:8):0,D=h*0.16*thick;
    for(let j=n;j>0;j--){
      const o=P.proj([p[0],p[1],p[2]+D*j/n]);
      if(o)actor(c,i,cell,o[0],o[1],h*P.f/o[2],0,flip,darkSheet());
    }
    actor(c,i,cell,q[0],q[1],s,0,flip);
    if(thick>0.02&&thick<0.98)pixels(c,q[0],q[1]-s*0.5,thick,i===5?pink:team[i],s*0.7);
  }
  function drawCard(c,P,i,p,a,tilt,size=1){
    const point=(u,v)=>{
      const x=(u-0.5)*171*size,y=(0.5-v)*244*size;
      return [p[0]+x*cos(a)+y*sin(a)*cos(tilt),p[1]+y*sin(tilt),p[2]-x*sin(a)+y*cos(a)*cos(tilt)];
    };
    M.sheet(c,P,point,cardFace(i),{nu:2,nv:3});
  }
  function paintBattle(c,P,t,queue){
    for(const i of five){
      const tip=rise(t,5+i*0.45,11+i*0.34);
      const hit=16-i*0.85;
      const cut=rise(t,hit,hit+1.33);
      const start=rise(t,hit+0.6,hit+2.5);
      for(let j=0;j<26;j++){
        const u=j/26;
        if(u>=tip||u<start)continue;
        const a=ribbonPoint(i,u),b=ribbonPoint(i,min(tip,u+1/26));
        const drop=cut*max(0,1-abs(0.76-u)*3);
        a[1]-=drop*344;b[1]-=drop*344;
        const edge=(p,d,y)=>[p[0]+d*38,p[1]+y,p[2]];
        for(const d of sides)space.face(c,P,[edge(a,d,-22),edge(b,d,-22),edge(b,d,0),edge(a,d,0)],ink);
        space.face(c,P,[edge(a,-1,0),edge(b,-1,0),edge(b,1,0),edge(a,1,0)],team[i],team[i],2);
        space.seg(c,P,edge(a,-1,2),edge(b,-1,2),white,3);
      }
      if(tip>0&&tip<1){
        const p=ribbonPoint(i,tip);
        queue.push(M.item(c,P,asset('pencil'+i,()=>M.lathe([[0,0],[16,49],[16,191],[0,191]],8,M.mats.paint(team[i]))),{at:p,turn:[0.44,0,-0.29]},lamps));
      }
    }
    const v=gate(t,9,11,16.4,18);
    if(v){
      const x=lerp(338,-348,phase(t,12.2,16.8)),at=[x,116,1391];
      const eraser=asset('eraser',()=>M.join(M.block(166,74,254,M.mats.paint('#f55499')),M.move(M.block(166,48,254,M.mats.paint(white)),{at:[0,74,0]})));
      queue.push(M.item(c,P,eraser,{at,scale:v,turn:[0,0.36,0]},lamps));
      const p=P.proj(at);
      if(p)pixels(c,p[0],p[1],frac(t*1.51),pink,113);
    }
  }


  function avalanche(c,P,t,queue){
    for(let i=0;i<46;i++){
      const u=phase(t,19+i*0.206,24+i*0.206);
      if(!u||u===1)continue;
      const a=i*2.4+t*1.6;
      const p=[(i%2?1:-1)*(261+441*u)+113*sin(a),52+565*sin(u*PI)-423*u,2714-1472*u];
      queue.push({d:space.depthKey(P,p),draw:()=>alpha(c,gate(u,0,0.08,0.71,0.96),()=>drawCard(c,P,i,p,a,2.6*u+0.27*i,0.68))});
    }
    for(const i of five){
      const p=surf(i,t);
      const u=gate(t,12,15,34,36);
      if(u)queue.push({d:space.depthKey(P,p)+1,draw:()=>drawCard(c,P,i,p,0.28*sin(t+i),0.12*sin(t*2+i),u)});
    }
  }
  function directories(c,P,t,queue){
    const yellow=asset('folder',()=>M.mats.paint('#ffd358'));
    const flap=asset('flap',()=>M.block(267,226,16,yellow));
    const back=asset('back',()=>M.join(flap,M.move(M.block(123,68,15,yellow),{at:[-71,196,0]}),
      M.move(M.block(233,196,8,M.mats.paint(white)),{at:[0,33,-19]})));
    for(let j=4;j>=0;j--)for(const d of sides){
      const z=3070+354*j,x=d*458;
      if(z<P.pos[2]+108)continue;
      const a=gate(t,32+j*3,34+j*3,36+j*3,37+j*3);
      const turn=-d*0.34;
      queue.push(M.item(c,P,back,{at:[x,4,z+44],turn:[0,turn,0]},lamps));
      queue.push(M.item(c,P,flap,{at:[x,4,z],turn:[-0.25-1.01*a,turn,0]},lamps));
      if(a){
        const p=P.proj([x,322,z]);
        if(p)queue.push({d:p[2],draw:()=>button(c,p[0],p[1],137,d===(j%2?1:-1)?'Paste':'Cut',a>0.79)});
      }
    }
  }
  function copyStorm(c,P,t,queue){
    const u=rise(t,45,56);
    for(let i=0;i<floor(115*u);i++){
      const a=i*2.4+0.69*t,r=411+noise(i)*889;
      const p=[r*sin(a),168+noise(i+103)*812-277*u,4588+r*cos(a)];
      if(P.view(p)[2]<236)continue;
      queue.push({d:space.depthKey(P,p),draw:()=>{
        const pic=asset('copy'+i%4,()=>M.texture(313,246,g=>{
          windowBox(g,0,0,313,246,'Copy '+i%4,navy);
          actor(g,5,i%4,153,229,172);
        }));
        M.sheet(c,P,(x,y)=>[p[0]+(x-0.5)*313*abs(cos(a)),p[1]-y*246,p[2]-(x-0.5)*313*sin(a)*Math.sign(cos(a))],pic,{nu:2,nv:2});
      }});
    }
  }
  // Raised menu strips are part of the world, anchored at the far
  // edge of each application. Fold them flat before the team passes.
  function header(c,P,id,z,visibility){
    if(!visibility)return;
    const pic=asset('menu'+id,()=>M.texture(708,98,g=>{
      frame(g,0,0,708,98,grey);
      box(g,7,7,694,84,navy);
      text(g,81,66,apps[id],45,white,'left');
      frame(g,23,29,36,37,team[id+2]);
      button(g,641,49,71,'×');
    }));
    const a=visibility*PI/2;
    const height=visibility*346;
    for(const d of sides)space.seg(c,P,[d*321,0,z],[d*321,height,z],grey,10);
    M.sheet(c,P,(u,v)=>[(u-0.5)*708,height+98*(1-v)*sin(a),z+98*(1-v)*cos(a)],pic,{nu:6,nv:2});
  }
  function runway(c,X,Y,t){
    const tilt=rise(t,-26,-17);
    const track=607*rise(t,0,7)+802*rise(t,7,16)+1451*rise(t,16,34)+1529*rise(t,34,45);
    const bank=0.95*sin((t+19)*0.27)*tilt;
    const distance=846+96*sin(0.41*t)+113*gate(t,18,21,30,34);
    const eye=[distance*sin(bank),lerp(0,477+202*cos(t*0.47),tilt),track-lerp(1000,distance*cos(bank),tilt)];
    const P=space.aim(eye,[0,tilt*(112+161*gate(t,17,21,29,33)),track],0,{f:lerp(1000,767,tilt)});
    const queue=[];
    if(tilt<1)desktop(c,X,Y,t+60);
    alpha(c,tilt,()=>backdrop(c,X,Y,P,t));
    for(const [id,z] of [[2,4920],[2,3820],[1,2720],[0,1620]])deck(c,P,id,z);
    if(t<10){
      const pic=asset('arena',()=>M.texture(892,763,g=>{
        windowBox(g,0,0,892,763,'INET Arcade  /  MEGA.EXE');
        g.beginPath();g.rect(9,54,874,697);g.clip();
        pose(g,446,406,0.72);grid(g,641,512,34);bars(g,48,true);
        text(g,0,-152,'K.O.',106,amber);g.restore();
      }));
      const surface=(u,v)=>[lerp(892,1184,tilt)*(u-0.5),(391-763*v)*cos(tilt*PI/2),(0.5-v)*1070*sin(tilt*PI/2)];
      M.sheet(c,P,surface,pic,{nu:8,nv:10});
    }
    header(c,P,0,2098,gate(t,-4,2,13,17));
    header(c,P,1,3218,gate(t,15,18,27,32));
    header(c,P,2,5054,gate(t,30,35,45,50));
    if(t>=4&&t<20)paintBattle(c,P,t,queue);
    if(t>=12&&t<36)avalanche(c,P,t,queue);
    if(t>=20)directories(c,P,t,queue);
    if(t>=45)copyStorm(c,P,t,queue);
    const enemy=bad(t);
    const escape=rise(t,-26,-17);
    if(t<0){
      enemy[0]=lerp(184,244,escape);
      enemy[1]=lerp(-188,0,escape)+224*sin(PI*escape);
      enemy[2]=lerp(0,264,escape)-253*sin(PI*escape);
      if(t<-17){
        const p=P.proj(enemy);
        const q=P.proj([446,32,0]);
        const edge=[p[0]-41,p[1]-129];
        line(c,[q,edge,[edge[0]-62,edge[1]+59]],ink,24*(1-tilt));
        line(c,[q,edge,[edge[0]-62,edge[1]+59]],grey,17*(1-tilt));
        pixels(c,...q.slice(0,2),phase(t,-26,-24),cyan);
      }
    }
    // The glitch throws the torn title bar down the rows of players.
    // The impact travels right to left, the same timing used by route().
    if(t>-17&&t<-12){
      const u=phase(t,-17,-12),p=[lerp(266,-477,u),94+48*sin(u*PI),lerp(261,-672,u)];
      const bar=asset('titleBar',()=>M.texture(801,71,g=>{
        frame(g,0,0,801,71,grey);
        box(g,7,7,787,57,navy);
        text(g,25,48,'MEGA.EXE  -  Not responding',35,white,'left');
        button(g,754,35,62,'×');
      }));
      queue.push({d:space.depthKey(P,p),draw:()=>alpha(c,gate(u,0,0.1,0.84,1),()=>{
        const a=u*4.16;
        M.sheet(c,P,(x,y)=>[p[0]+(x-0.5)*817*cos(a),p[1]-71*y,p[2]+(x-0.5)*817*sin(a)],bar,{nu:9,nv:1});
      })});
    }
    // Cut and Paste carry the attacker between the physical folder flaps.
    const blink=frac((t-34)/3);
    const scale=t>=34&&t<47?gate(blink,0,0.14,0.78,1):1;
    queue.push({d:space.depthKey(P,enemy),draw:()=>{
      sprite(c,P,5,enemy,(248+61*escape)*scale,t,t>33?7:floor(abs(t)*5)%2,false,escape);
      const v=P.proj(enemy);
      if(t>=34&&t<46&&v)pixels(c,v[0],v[1]-128,phase(blink,0,0.23),pink,192);
    }});
    for(const i of five){
      const p=route(i,t);
      const enter=rise(t,-24+0.53*i,-18+0.53*i);
      const beat=t-21-i*1.89;
      const counter=t-34-i*3;
      const attack=gate(beat,0,0.51,0.92,1.5)+gate(counter,1,1.23,1.34,1.82);
      if(counter>0&&counter<2.6){
        const reach=gate(counter,0.11,1.14,1.34,2.54);
        p[0]=lerp(p[0],enemy[0]+(i%2?-116:116),reach);
        p[2]=lerp(p[2],enemy[2]-45,reach);
        p[1]+=97*sin(PI*reach);
      }
      if(t<0){
        p[0]=lerp(-118,p[0],enter);p[1]=lerp(-188,p[1],enter)+173*sin(PI*enter);p[2]*=enter;
      }
      queue.push({d:space.depthKey(P,p),draw:()=>{
        if(attack){
          const a=P.proj(p),b=P.proj(enemy);
          if(a&&b){
            bolt(c,a[0],a[1]-61,b[0],b[1]-106,floor(t*17),attack,team[i]);
            pixels(c,b[0],b[1]-106,frac(t*2),team[i],99);
          }
        }
        sprite(c,P,i,p,(i===0?217:189*enter),t,attack?9:floor(abs(t)*6)%3,enemy[0]<p[0],enter);
      }});
    }
    space.paint(queue);
    const tear=rise(t,53,60);
    if(tear)for(const d of sides){
      const pts=many(49,i=>[d*tear*(X+202+111*sin(i*1.63)),-Y+2*Y*i/48]);
      poly(c,[...pts,[0,Y],[0,-Y]],blue);
      line(c,pts,grey,11);
    }
    const p=P.proj([377*cos(t*0.39),514+42*sin(t*2),track+137]);
    return p;
  }

  const mask=[
    '##           ##',' ##         ## ','  ###     ###  ','  ###########  ',
    ' ### ##### ### ',' ##   ###   ## ','  ###  #  ###  ','   #########   ',
    ' ## ####### ## ','## # # # # # ##','##  #######  ##',' #   #####   # ',
    '  #  ## ##  #  ','    ##   ##    ','   ###   ###   '
  ].flatMap((row,y)=>Array.from(row,(ch,x)=>ch==='#'?[x-7,y-7]:null).filter(Boolean));
  const errorLines=['A fatal exception 0E has occurred in','INET32 at 0028:C0119997.','The current application will terminate.',
    'Press any key to close the program.','Press CTRL+ALT+DEL to restart.','Any unsaved data will be lost.',
    'STACK OVERFLOW   04 1F 9A DD E0','USER.EXE   0000:0882   FAULT','ERROR READING DEVICE  C:','Press any key to continue _'];
  function fault(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,blue);
    const q=rise(t,4,13);
    alpha(c,1-q,()=>{
      box(c,-137,-371,274,52,grey);text(c,0,-332,'MegaOS 98',35,blue);
    });
    let n=0;
    for(let j=0;j<errorLines.length;j++){
      const row=errorLines[j];
      for(let i=0;i<row.length;i++){
        const ch=row[i];
        if(ch===' ')continue;
        const v=rise(t,4+noise(n)*4.7,12+noise(71+n)*5);
        const [u,w]=mask[n%mask.length],a=noise(n+6)*tau;
        const x=lerp(-407+i*21,u*46,v)+cos(a)*sin(PI*v)*412;
        const y=lerp(-234+j*62,w*46,v)+sin(a)*sin(PI*v)*345;
        if(v>0.79)box(c,x-23,y-33,46,46,n%3?ink:navy);
        text(c,x,y,ch,31+v*9,n%7||v<0.72?white:pink);n++;
      }
    }
    if(t>14)for(const d of sides)glow(c,d*154,-103,137,pink,rise(t,14,17));
  }
  // ================= Act 2 (ChatGPT's desktop battle; the fighters now have depth) =================
  function act2(b,c,t,X,Y,part=()=>{}){
    if(t<60){
      const p=runway(b,X,Y,t);
      const drop=gate(t,4,8,44,52);
      if(p&&drop){
        const [x,y,z]=p,size=767/z;
        part(x,y,0.87*size,0,drop);
        alpha(b,drop,()=>{
          pose(b,x,y,size);
          box(b,-49,-49,98,98,'#000080bb');
          box(b,-68,51,136,32,navy);
          text(b,0,74,'CORE.SYS',23);
          b.restore();
        });
        alpha(c,drop,()=>pointer(c,x+27*size,y+21*size,0.86*size));
      }else part(0,0,1,0,0);
    }else fault(b,X,Y,t-60);
    scan(c,X,Y);
  }
  function trail({pieces,duration}){
    loadArt();
    const sc=theatre(),{X,Y,shoot}=sc,part=casing(sc),rate=78000/duration;
    for(const p of pieces)p.style.visibility='hidden';
    let first=true,last;
    const job=safe(shoot,duration,(b,c,t)=>{last=[b,c];if(first){first=false;release();}act2(b,c,t*rate,X,Y,part);cover(true);},()=>{for(const p of pieces)p.style.visibility='';});
    return ()=>{if(last)try{keep(...last);}catch{/* the stage has already gone */}job.stop();};
  }

  // The city's units are windows. A building is several windows deep with
  // a progress-bar railway running across the gap between both banks.
  function city(c,X,Y,t){
    const dive=rise(t,0,10),restore=rise(t,76,87);
    const P=space.aim([363*sin(t*0.24),lerp(1044,289,dive)+122*sin(t*0.29),-2033+1132*dive],
      [0,233,0],0,{f:745});
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,navy,teal,'#60dbc8'));
    for(let i=0;i<12;i++){
      const y=(i-6)*183;
      text(c,lerp(-X-611,X+611,frac(t*0.13+noise(i))),y,'01101   INET    C:\\SYSTEM     01101',42,'#bbffff53');
    }
    for(let j=8;j>=0;j--)for(const d of sides){
      const x=d*(481+noise(j*4+d)*234),z=j*421-266;
      const topple=phase(t,75+j*0.76,77+j*0.76);
      const floors=3+floor(noise(9+j*7+d)*5);
      for(let i=0;i<floors;i++){
        const y=(i+1)*195-168-topple*(floors*196+419);
        const a=x-d*121;
        const fill=(i+j)%3?grey:'#bfdada';
        const side=[a,y,z];
        space.face(c,P,[side,[a,y,z+312],[a,y-194,z+312],[a,y-194,z]],'#555979',ink,3);
        space.face(c,P,[side,[a,y,z+312],[a+341*d,y,z+312],[a+341*d,y,z]],white);
        pane(c,P,(u,v)=>[a+u*d,y-v,z],341,197,fill);
        for(let l=0;l<7;l++)space.seg(c,P,[a,y-32-l*19,z+23],[a,y-32-l*19,z+281],l%3?ink:cyan,5);
      }
    }
    for(let j=0;j<4;j++){
      const z=1890-j*671;
      const p=(x,y)=>[x,-48-y,z];
      space.face(c,P,[p(-3400,0),p(3400,0),p(3400,121),p(-3400,121)],grey,white,8);
      for(let k=-18;k<=18;k++){
        const x=k*163+163*frac(t*(j%2?-1:1));
        space.face(c,P,[p(x,12),p(x+143,12),p(x+143,109),p(x,109)],navy);
      }
    }
    for(const d of sides){
      const x=d*(X-102),y=-Y+183+58*sin(t*1.9+d);
      pose(c,x,y,1.16,PI*rise(frac(t/3),0.69,1));
      path(c,'M-40 -58H40L6 0L40 58H-40L-6 0Z',white,ink,5);
      poly(c,[[-23,44],[23,44],[0,12]],amber);
      for(const e of sides)frame(c,-52,e*58-7,104,16,grey);
      c.restore();
    }
    frame(c,-X,Y-64,X*2,64,grey);
    button(c,-X+94,Y-32,169,'▶ Start');button(c,-X+311,Y-32,249,'INET  /  18',true);
    text(c,X-98,Y-21,'19:57',27,ink);
    for(let j=0;j<176;j++){
      const y=lerp(-Y,Y,frac(noise(j)+t*0.29));
      box(c,X*(noise(j+71)*2-1),y,6,13,'#b2f8ff65');
    }
    alpha(c,restore,()=>desktop(c,X,Y,t));
  }
  function processWindow(c,x,y,w,h,t){
    windowBox(c,x,y,w,h,w>271?'GLITCH.EXE':'ERROR',blue);
    // The original grey caption button turns red only when seized.
    if(t>58){
      frame(c,x+w-46,y+10,36,34,'#b90638');
      text(c,x+w-28,y+37,'×',30);
    }
    const r=min(w-31,h-69)/16;
    for(let i=0;i<mask.length;i++){
      const [a,b]=mask[i];
      const u=x+w/2+a*r+0.13*r*sin(t*12+b),v=y+24+h/2+b*r;
      box(c,u-r/2,v-r/2,r+1,r+1,ink);
      if(r>8)text(c,u,v+r*0.32,'ERR0R01'[i%7],r*0.84,i%3?white:pink);
    }
    for(const d of sides)glow(c,x+w/2+d*3*r,y+h/2-r,2.3*r,pink,0.91);
    for(let j=0;j<3;j++)line(c,[[x+w-14-j*7,y+h-6],[x+w-6,y+h-14-j*7]],ink,3);
  }
  const lamps=M.lamps({amb:0.59,sky:'#b7ffff',rim:'#ff87df',ground:'#434887'});
  function install(c,t){
    windowBox(c,-396,-351,792,239,'Add New Hardware Wizard',grey);
    text(c,0,-252,'Core casing  /  Device 18',34,ink);
    loadBar(c,-369,-218,738,rise(t,12,19));
    text(c,0,-139,t>19?'Installation complete':'Installing device driver...',22,ink);
  }


  function duel(b,c,X,Y,t,rig,look,part){
    const emerge=rise(t,4,11),lock=rise(t,13,19);
    const block=gate(t,21,25,30,33),cut=gate(t,34,37,38,42);
    const reach=gate(t,44,49,57,60),shrink=rise(t,49,57);
    const tug=gate(t,62,66,73,74.6),win=rise(t,69,73);
    const strain=tug*(1-win)*sin(t*7);
    // Move the stance through the struggle. The wrists stay on their bones.
    const lunge=tug*win;
    const x=lerp(-199,215-201*shrink,reach)+45*shrink+168*lunge+23*strain;
    const y=lerp(Y+498,65,emerge)-47*block+138*reach*(1-shrink)+81*gate(t,10,13,18,21)-54*lunge;
    const P=space.aim([83*sin(t*0.34),209+77*cos(t*0.27),-731],[0,223,0],0,{f:813});
    const stance={
      legL:[-0.23,0,0.33],legR:[-0.17,0,-0.38],shinR:[0.46,0,0],
      armL:[0,0,0.27+block*(1.46+0.27*sin(t*5))+reach*(0.41+1.52*shrink)-0.38*tug],
      foreL:[0,0,0.5*block-0.35*tug],armR:[0,0,-0.64+1.06*tug],
      foreR:[0,0,0.56+0.09*tug],head:[0,-0.43,0.05*strain],root:[0,0,0.16*strain+0.18*lunge]
    };
    const J=rig.solve({},stance);
    const wrist=J.handL.at.slice();
    for(const bone of ['armL','foreL','handL']){
      J[bone].at[0]+=184*cut;
      J[bone].at[1]-=213*cut;
    }
    const screen=p=>{const v=P.proj(p);return [v[0]+x,v[1]+y,v[2]];};
    const hand=screen(J.handL.at),p=screen(rig.point(J,'chest',M.robotAt(200,244)));
    const full=rise(t,40,48);
    const w=lerp(381+(min(1001,X*1.66)-381)*full,249,shrink);
    const h=lerp(481+(min(787,Y*1.25)-481)*full,193,shrink);
    const grip=mix(hand,screen(J.handR.at),0.5);
    const wx=lerp(51-18*sin(t)+73*shrink,hand[0]-w,reach);
    const wy=lerp(-281+134*shrink,hand[1]-h,reach);
    const close=[wx+w-28,wy+27];
    wash(b,X,Y,0.43,ink);
    if(t<73){
      processWindow(b,wx,wy,w,h,t);
      alpha(b,gate(t,43,47,55,58),()=>{
        for(let i=0;i<25;i++){
          const a=i*2.4,r=frac(t*1.4+noise(i));
          line(b,[[wx+w,wy+h],polar(wx+w,wy+h,a,129*r)],i%2?pink:white,3);
        }
      });
    }
    glow(b,x,y,320,cyan,0.29);
    pose(b,x,y);
    rig.draw(b,P,{},stance,lamps,{look,J});b.restore();
    part(lerp(0,p[0],lock),lerp(132,p[1],lock),lerp(2.04,813/p[2],lock),0,gate(t,8,12,75,78));
    alpha(c,gate(t,10,12,19.5,21),()=>{
      pose(c,0,-103,1);install(c,t);c.restore();
    });
    pixels(c,p[0],p[1],phase(t,19,20.4),acid,215);
    if(block){
      pose(c,hand[0],hand[1],block,0.19*cos(t*3));
      windowBox(c,-46,-29,213,339,'Shield',grey);
      text(c,61,166,'!',116,navy);c.restore();
      const q=frac((t-23)*0.82);
      const target=[hand[0]+96,hand[1]+96];
      const a=mix([wx+w/2,wy+h/2],target,min(q*1.7,1));
      if(q<0.6)disk(c,...a,0.69,t*6);
      pixels(c,...target,phase(q,0.6,1),amber,188);
    }
    if(t>32&&t<44){
      const a=screen(J.armL.at);
      alpha(c,gate(t,32,33,36,37),()=>{
        button(c,hand[0]+48,hand[1]-73,243,'Delete arm?',t>34);
        pointer(c,hand[0]+81,hand[1]-74);
      });
      pixels(c,...screen(wrist).slice(0,2),phase(t,34,35.3),pink);
      if(t>36)pointer(c,a[0],a[1],1.39,gate(t,37,38,41,42)*0.5);
      pixels(c,a[0],a[1],phase(t,42,43.2),cyan);
    }
    if(reach)alpha(c,reach,()=>{
      line(c,[[wx+w-44,wy+h],[wx+w,wy+h],[wx+w,wy+h-44]],amber,11);
      pointer(c,hand[0],hand[1],1.19);
    });
    if(t>58&&t<76){
      const grab=gate(t,61,63,71,73);
      const u=rise(t,58,61),v=rise(t,61,65);
      const a=mix([X+80,Y*0.39],close,u);
      const cursor=mix(a,mix([grip[0]+114,grip[1]-107],close,win),v);
      const pt=mix(cursor,grip,v);
      if(grab){
        for(const d of sides){
          const path=many(26,i=>{
            const z=i/25;
            return [lerp(wx+w/2,pt[0]+d*19,z)+d*sin(z*PI)*92,lerp(wy+h/2,pt[1],z)+sin(z*7+t*6)*18];
          });
          line(c,path,ink,29);line(c,path,pink,16);
          for(let i=0;i<26;i+=3)box(c,path[i][0]-8,path[i][1]-8,16,16,white);
        }
      }
      if(t<73){
        // Rotate the pointer around its tip. Its stem meets both hands.
        const dx=grip[0]-cursor[0],dy=grip[1]-cursor[1];
        pose(c,...cursor,1,(atan2(dy,dx)-atan2(60,36))*v);
        pointer(c,0,0,lerp(1,hypot(dx,dy)/70,v));c.restore();
        alpha(c,v,()=>{
          for(const side of ['L','R']){
            const [hx,hy]=screen(J['hand'+side].at);
            frame(c,hx-19,hy-17,38,34,grey);
          }
          pixels(c,...grip,frac(t*1.51),amber,62);
        });
      }
      pixels(c,...close,phase(t,72.8,75),cyan,669);
      alpha(c,gate(t,70,72,74,76),()=>button(c,0,329,287,'END TASK',t>72.9));
    }
  }
  // The pipes screensaver: round pipes with ball joints, lit from the upper left. Two stray pipes wander in first, the
  // way the real one starts, and fade back; then the key's outline is laid in one long pipe and its cursor in another.
  function pipeRun(c,pts,u,col,r,a=1){
    if(u<=0||a<=0)return;
    c.save();c.globalAlpha*=a;
    const lengths=pts.slice(1).map(([x,y],i)=>hypot(x-pts[i][0],y-pts[i][1]));
    let left=u*lengths.reduce((s1,b)=>s1+b,0);
    for(let j=0;j<lengths.length&&left>0;j++){
      const p=pts[j],v=mix(p,pts[j+1],min(1,left/lengths[j]));
      const dx=v[0]-p[0],dy=v[1]-p[1];
      pose(c,...p,1,atan2(dy,dx));
      box(c,0,-r,hypot(dx,dy),2*r,fade(c,0,-r,0,r,deepCol(col),col,'#ffffff',col,deepCol(col)));
      c.restore();
      const g=c.createRadialGradient(p[0]-r*0.4,p[1]-r*0.4,1,p[0],p[1],r*1.25);
      g.addColorStop(0,'#ffffff');g.addColorStop(0.35,col);g.addColorStop(1,deepCol(col));
      c.beginPath();c.arc(p[0],p[1],r*1.25,0,tau);c.fillStyle=g;c.fill();
      left-=lengths[j];
    }
    c.restore();
  }
  const deepCol=col=>tint(col,'#000000',0.6);
  function pipes(c,t){
    box(c,-312,-208,624,416,ink);
    const stray=[[[-300,170],[-300,60],[-210,60],[-210,-90],[-270,-90],[-270,-200]],[[300,-180],[240,-180],[240,-20],[290,-20],[290,120],[190,120],[190,200]]];
    const fadeOut=1-rise(t,7,10)*0.65;
    pipeRun(c,stray[0],rise(t,0,6),'#ff4f9a',11,fadeOut);
    pipeRun(c,stray[1],rise(t,1,7),'#7d6bff',11,fadeOut);
    const route=[[-27,188],[-27,143],[-57,143],[-57,125],[-27,125],[-27,95],[-57,95],[-57,77],[-27,77],[-27,31],
      [-57,31],[-57,14],[-91,14],[-91,-21],[-111,-21],[-111,-133],[-91,-133],[-91,-164],[-57,-164],[-57,-181],
      [57,-181],[57,-164],[91,-164],[91,-133],[111,-133],[111,-21],[91,-21],[91,14],[57,14],[57,31],[28,31],[28,188],[-27,188]];
    const arrow=[[-28,-132],[-28,-36],[-6,-56],[8,-26],[26,-34],[12,-64],[40,-64],[-28,-132]];
    pipeRun(c,route,rise(t,2,10),amber,12);
    pipeRun(c,arrow,rise(t,8,11.5),'#63e5ab',10);
  }
  // ================= Act 3: End Task, then the room at sunrise =================
  // The camera comes back out through the hero screen, the screensaver starts, and it pulls back to the doorway.
  // Closing shot: the screen still on, the key still turned in the tower beside it, the sun lying across the desk. The
  // distance is chosen so the screen and the tower both fit whatever the window's shape.
  function lastShot(X,Y){const d=(MON.w-62)*700/(0.42*2*min(X,Y));return {eye:[HX-300,1210,MON.z-MON.d/2-d],at:[HX+190,955,2780],f:700};}
  function dawnShot(b,c,X,Y,t){
    const u1=ease(rise(t,87.5,96)),u2=ease(rise(t,95,103.5));
    let s=camAt(intoScreen(X,Y),{eye:[HX-120,1100,1900],at:[HX+40,965,2790],f:700},u1);if(u2)s=camAt(s,lastShot(X,Y),u2);
    const P=camera(s);
    const mood={t,dawn:1,rain:0,city:0,tubes:0,led:1,disk:0.15,glow:0.2};
    const dim=rise(t,92.6,94);
    const screen=screenFrame(g=>{
      if(t<94){desktop(g,400,300,t);if(dim)box(g,-400,-300,800,600,rgba('#000000',dim));}
      else{pose(g,0,0,1.28);pipes(g,t-94);g.restore();}
    });
    roomShot(b,c,X,Y,P,mood,screen,keyAt(99,null));
  }
  function act3(b,c,t,X,Y,o){
    if(t<89){
      city(b,X,Y,t);
      if(t<78)alpha(b,1-rise(t,75,78),()=>duel(b,c,X,Y,t,o.rig,o.look,o.part));
      alpha(c,1-rise(t,0,5),()=>fault(c,X,Y,18));
      if(t>72)for(let j=0;j<511;j++){
        const u=phase(t,72+noise(j)*6,81+noise(j)*6);
        if(u>0&&u<1)box(c,noise(j+9)*X*2-X,lerp(-Y,Y,u),14,14,team[j%5]);
      }
      if(t<88)alpha(c,1-rise(t,86.5,88),()=>scan(c,X,Y));
    }
    if(t>87)alpha(b,rise(t,87,89),()=>dawnShot(b,c,X,Y,t));
  }
  async function land({robot}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc,part=casing(sc);
    const m=robot.getScreenCTM();
    if(!m){release();return;}
    const rig=M.robotRig(17),look=M.robotLook();
    const body=vector(root.SentaiRobot.render(17),-200,-244,400,560);
    let first=true;
    await safe(shoot,108000,(b,c,t)=>{
      if(first){first=false;release();}
      const out=rise(t,105,108);
      const x=(m.e+200*m.a)/k-X,y=(m.f+244*m.d)/k-Y;
      place(body,x,y,m.a/k,0,out);part(x,y,m.a/k,0,out);
      act3(b,c,t,X,Y,{rig,look,part});
      b.canvas.style.opacity=String(1-out);
      cover(t<104.8);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:78000,wake:false,trail,land};
  /*TEST*/
  themes.megaranger={models:LITE?'light':'full',
    bench:{covers:true,moments:[10,95,123,215,250]},
    get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
