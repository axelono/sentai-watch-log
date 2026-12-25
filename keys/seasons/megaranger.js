// Megaranger · End Task
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,bolt,space,rgba,cover,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
  const ink='#080921',white='#f5fcff',cyan='#39f9ff',pink='#ff278a',acid='#aaff43',amber='#ffca40';
  const team=['#ff3949','#9c99c3','#368fff',amber,'#ff69b9'],sides=[-1,1],five=[0,1,2,3,4];
  const cache=new Map();
  function asset(name,build){
    if(!cache.has(name))cache.set(name,build());
    return cache.get(name);
  }
  const texture=M.texture;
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
  let scanPath=null,scanKey='';
  function scan(c,X,Y){ // the tube's lines, one path for the whole window
    if(scanKey!==X+' '+Y){scanKey=X+' '+Y;scanPath=new Path2D();for(let i=-Y;i<Y;i+=6)scanPath.rect(-X,i,X*2,2);}
    c.fillStyle='#06081b30';c.fill(scanPath);
  }
  // One pose cut from the sheet, kept: far cheaper to stamp than a piece of the whole sheet each time.
  const cutOut=new Map();
  function cellOf(img,id,cell){
    let m=cutOut.get(img);if(!m)cutOut.set(img,m=[]);const k=id*12+cell;
    return m[k]||(m[k]=texture(128,128,g=>g.drawImage(img,cell*128,id*128,128,128,0,0,128,128)));
  }
  function actor(c,id,cell,x,y,s,a=0,flip=false,img=atlas){
    if(s<=0||!atlas?.naturalWidth||!img)return;
    pose(c,x,y,s/128,a);c.imageSmoothingEnabled=false;
    if(flip)c.scale(-1,1);
    c.drawImage(cellOf(img,id,cell),id===5?-72:-56,-121);c.restore();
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
  // One arcade stage per player, from what each one's helmet stands for: the robot works, a hill of satellite dishes, a wall
  // of televisions, a photo studio, a city of phone masts. Painted small and scaled up without smoothing, as the game would.
  const stagePic=id=>asset('stage'+id,()=>texture(640,350,(g,w,h)=>{
    const sky=[['#2a0a3c','#a82848','#ff8a3c'],['#050a24','#1d2c66','#5a6ab0'],['#04162e','#0b4a72','#1fa0b0'],['#3a1a06','#a85a12','#ffd15a'],['#260838','#8c2a7c','#ff9ab0']][id];
    box(g,0,0,w,h,fade(g,0,0,0,h,...sky));const dk=['#1c0a2c','#070b20','#041226','#2a1204','#1c0630'][id],R=(i,k=0)=>noise(id*97+i*3.1+k);
    for(let i=0;i<60;i++)if(id!==3)box(g,floor(R(i)*320)*2,floor(R(i,1)*90)*2,2,2,'#ffffff88');
    if(id===0){disc(g,320,190,96,'#ffca40');for(let j=0;j<7;j++)box(g,210,170+j*17,220,2+j*1.6,'#c8402c');
      for(const d of sides){const x=320+d*196;box(g,x-46,96,92,150,dk);box(g,x-62,66,124,74,dk);for(const e of sides){box(g,x+e*24-9,92,18,10,'#ff5a4a');box(g,x+e*76-14,110,28,110,dk);}box(g,x-3,34,6,34,dk);box(g,x-20,128,40,4,'#ff8a3c');} // two robots in their docks
      for(let i=0;i<9;i++){box(g,i*80-20,250-R(i)*50,60,130,'#2c1038');for(let j=0;j<4;j++)box(g,i*80-10+j*13,262-R(i)*40,6,8,R(i,j)>.4?'#ffca40':'#5a2a4c');}}
    if(id===1){disc(g,486,76,34,'#f2f4ff');disc(g,474,68,30,'#26346e');
      for(let i=0;i<5;i++){const x=70+i*128,y=226-46*R(i),s=0.8+0.6*R(i,2);g.save();g.translate(x,y);g.scale(s,s);box(g,-5,0,10,90,'#38467e');poly(g,[[-24,90],[24,90],[0,20]],'#2a3668');g.rotate(-0.7);g.beginPath();g.ellipse(0,-8,52,18,0,0,PI);g.fillStyle='#a8b4dc';g.fill();g.beginPath();g.ellipse(0,-8,52,9,0,0,tau);g.fillStyle='#dfe6fb';g.fill();line(g,[[0,-8],[0,-44]],'#dfe6fb',4);disc(g,0,-46,6,'#ff5a5a');g.restore();}
      poly(g,[[0,350],[0,280],[90,250],[230,272],[380,240],[520,268],[640,246],[640,350]],dk);}
    if(id===2){for(let j=0;j<4;j++)for(let i=0;i<9;i++){const x=6+i*71,y=8+j*66,k=floor(R(i+j*9)*5);frame(g,x,y,64,58,'#3a4660','#7f90b4',dk,3);const X0=x+7,Y0=y+7;box(g,X0,Y0,50,38,'#06202c');
        if(k===0)['#f4f4f4','#ffe04a','#3fd8e0','#4ad06a','#e04ad0','#e0383a','#3a50e0'].forEach((q,n)=>box(g,X0+n*7.1,Y0,7.2,38,q));if(k===1)line(g,[[X0,Y0+20],[X0+14,Y0+20],[X0+20,Y0+6],[X0+27,Y0+33],[X0+33,Y0+20],[X0+50,Y0+20]],'#5affe0',3);
        if(k===2)for(let n=0;n<40;n++)box(g,X0+noise(n+i)*47,Y0+noise(n+j+50)*35,3,3,'#cfe0ea');if(k===3){box(g,X0,Y0,50,38,'#2f7ad8');disc(g,X0+25,Y0+20,10,'#ffd25a');}if(k===4){box(g,X0,Y0+24,50,14,'#2a8a5a');disc(g,X0+36,Y0+12,6,'#fff');}box(g,x+8,y+50,10,3,acid);}}
    if(id===3){for(let i=0;i<8;i++){pose(g,320,150,1,i*tau/8+0.2);poly(g,[[34,-20],[132,-60],[132,34],[52,24]],i%2?'#5a2c08':'#6f380c');g.restore();}ring(g,320,150,134,dk,16);disc(g,320,150,44,'#fff3c0');disc(g,306,136,12,'#ffffff');
      for(const y of [16,300]){box(g,0,y,w,38,dk);for(let i=0;i<30;i++)box(g,6+i*22,y+(y<99?28:4),10,6,'#ffd98a');}for(const d of sides){const x=320+d*240;box(g,x-4,120,8,180,dk);poly(g,[[x-44,70],[x+44,70],[x+26,124],[x-26,124]],'#3c1c08');box(g,x-36,64,72,9,'#fff3c0');}}
    if(id===4){disc(g,150,120,46,'#ffe0c0');for(let i=0;i<13;i++){const H=90+R(i)*120;box(g,i*52-14,350-H,46,H,i%2?'#3a1250':dk);for(let j=0;j<7;j++)for(let n=0;n<3;n++)if(R(i*9+j,n)>.45)box(g,i*52-6+n*12,362-H+j*14,6,7,n%2?'#ff9ad0':'#8ae6ff');}
      for(const x of [190,452]){poly(g,[[x-26,350],[x-3,90],[x+3,90],[x+26,350]],'#5a2070');for(let j=0;j<8;j++)line(g,[[x-5-j*2.4,120+j*24],[x+7+j*2.4,140+j*24]],'#c050b0',3);disc(g,x,88,6,'#ffffff');for(let k=1;k<4;k++)for(const d of [0,PI]){g.beginPath();g.arc(x,88,16+k*17,d-0.6,d+0.6);g.strokeStyle='#ffc0e8';g.lineWidth=5;g.stroke();}}}
  }));
  function grid(c,X,Y,t,id=0,next=null,turnU=0){
    c.save();c.imageSmoothingEnabled=false;const w=2*X+90,h=720,x=-w/2+30*sin(t*0.5),y=-Y;
    c.drawImage(stagePic(id),x,y,w,h);
    if(next!==null&&turnU>0){const p=stagePic(next),n=16;for(let i=0;i<n;i++){const k=clampA(turnU*2-i/n),hh=720*k;if(k>0)c.drawImage(p,i*640/n,0,640/n,350*k,x+i*w/n,y,w/n+1,hh);}}
    c.restore();
    const [a,b,ln]=[['#3a1030','#14041c','#ff8a5a'],['#101a44','#060a20','#7f9cff'],['#06303c','#03141e','#39f9ff'],['#4a2408','#1c0c02','#ffca40'],['#34104a','#14041e','#ff7fc8']][turnU>0.5&&next!==null?next:id];
    box(c,-X,189,2*X,Y,fade(c,0,189,0,Y,a,b));
    // the crowd along the back of the floor
    for(let i=0;i<26;i++){const q=-X+i*2*X/25+10*noise(i),j=9*abs(sin(t*(3+noise(i+4))+i)),s=1+0.35*noise(i+9);box(c,q-19*s,150-j,38*s,60+j,'#05060f');box(c,q-13*s,122-j,26*s,30,'#05060f');box(c,q-13*s,122-j,26*s,4,ln);if(noise(i+2)>0.5)box(c,q+17*s,112-j*2,9,50,'#05060f');}
    box(c,-X,186,2*X,6,ln);
    for(let j=-19;j<=19;j++)line(c,[[j*32,189],[j*201,Y]],ln+'66',3);
    for(let j=0;j<11;j++)box(c,-X,189+(Y-189)*frac(t*0.4+j/11)**2,2*X,3,ln+'aa');
  }
  const clampA=v=>max(0,min(1,v));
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
    grid(c,X,Y,t,id,t<45&&t>29?[1,2,3,4,0][turn+1]??0:null,t<45?rise(u,3.35,4):0);bars(c,t,t>=49);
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

  // The hangar's own drawing of the part: only for the last fade, when the film gives way to the bay's flat robot.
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
  function game(c,X,Y,t,o={}){
    if(t<12)pointer(c,lerp(0,o.x??-X+94,rise(t,8,10)),lerp(0,o.y??-Y+576,rise(t,8,10)),1,gate(t,10,10.2,10.4,10.6)+gate(t,10.7,10.9,11,11.2));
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
  const {beams,faces:facesOf,paint,slab,sheet,drawing,turn:rot,vec}=M;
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
  const ROOM={x0:-4700,x1:4700,z0:-2600,z1:5300,y1:2850,win:[-3300,520,960,2380]};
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
  // Boxes for clutter: no bevel, and no faces on the sides nobody sees.
  const hide={m:null},crateOf=(w,h,d,m,p=[0,0,0],r,front)=>at(M.block(w,h,d,m,{bevel:0,sides:{bottom:hide,back:hide,...(front?{front}:{})}}),p,r);
  // The hero keyboard has real caps; the others, and the light set, wear the painted picture.
  const keyBase=lazy(()=>M.block(450,26,160,plastic,{bevel:0}));
  const keyboardMesh=lazy(()=>M.join(M.block(450,26,160,plastic,{bevel:LITE?0:6,sides:{top:{m:plastic,tex:keyboardTop()}}}),
    at(blk(440,14,40,plasticDk,{bevel:3}),[0,-8,72])));
  const heroKeys=lazy(()=>{
    const cap=M.mats.plastic('#f1ebdc'),mod=M.mats.plastic('#b9b09b'),out=[];
    const key=(x,z,w,m)=>{const k=crateOf(w,10,15.5,m,[0,0,0]);out.push(at(M.warp(k,(a,y,c)=>[a*(1-y*0.018),y,c*(1-y*0.018)]),[x,18,z]));};
    for(let r=0;r<5;r++){
      const row=r===0?[1,1,1,1,1,1,1,1,1,1,1,1,1,2]:r===1?[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5]:r===2?[1.8,1,1,1,1,1,1,1,1,1,1,1,2.2]:r===3?[2.3,1,1,1,1,1,1,1,1,1,1,2.7]:[1.5,1.5,1.5,6,1.5,1.5,1.5];
      let x=-214;for(const [i,w] of row.entries()){const px=w*19.4;key(x+px/2,44-r*22,px-2.6,(i===0||i===row.length-1||(r===4&&i!==3))?mod:cap);x+=px;}
    }
    for(let r=0;r<5;r++)for(let i=0;i<4;i++)key(104+42+i*20,44-r*22,16.8,i===3?mod:cap);
    return M.join(M.block(456,20,176,plastic,{bevel:7}),M.over(M.join(at(M.block(436,4,26,plasticDk,{bevel:0}),[0,18,74]),...out),260));
  });
  // A two-button ball mouse of the time: a humped beige shell, the seam between its buttons, its cable running off north.
  const mouseMesh=lazy(()=>{
    const shell=(lift)=>(u,v)=>{const a=PI*u,t=2*v-1,w=(33+lift)*(1-abs(t)**3.4)**0.42,h=(38+lift)*(1-abs(t)**2.8)**0.5*(0.9-0.22*t),q=k=>Math.sign(k)*abs(k)**0.72;return [-w*q(cos(a)),h*q(sin(a)),t*58];};
    const seamM=M.mats.matte('#6d6553'),btn=M.mats.plastic('#e6dfcd'),nu=less(16,8),nv=less(18,8);
    const skin=M.surface(shell(0),nu,nv,(u,v)=>v>0.56&&v<0.62?seamM:v>0.6&&abs(u-0.5)<0.55/nu+0.02?seamM:v>0.6?btn:plastic);
    const foot=M.move(M.block(62,6,110,charcoal,{bevel:0}),{at:[0,-3,0]});
    return M.join(foot,skin);
  });
  const mousePad=lazy(()=>M.block(230,4,200,M.mats.cloth('#2b3f8f'),{bevel:0,sides:{top:{tex:pic('pad',230,200,(g,w,h)=>{
    g.fillStyle=fade(g,0,0,w,h,'#1d2f7a','#3a57c8','#58207a');g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=['#39f9ff44','#ff278a44','#ffca4044'][i%3];g.fillRect(12+i*24,20+noise(i)*120,34,34);}
    g.strokeStyle='#0c143c';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);})}}}));
  const cable=(pts,r,m,n=5)=>M.tube(pts,r,LITE?3:n,m);
  const curve3=(a,b,sag,n=8,side=0)=>Array.from({length:n+1},(_,i)=>{const u=i/n,k=4*u*(1-u);return [lerp(a[0],b[0],u)+side*k,lerp(a[1],b[1],u)-sag*k,lerp(a[2],b[2],u)];});
  const cord=M.mats.plastic('#c4bba6'),cordDk=M.mats.plastic('#2b2b33');
  const deskMesh=lazy(()=>{
    const W=DESK.x1-DESK.x0,D=DESK.z1-DESK.z0;
    const top=at(M.block(W,32,D,wood,{bevel:LITE?0:6}),[0,DESK.y-32,0]);
    const legs=[-1,0,1].flatMap(i=>[-1,1].map(s=>at(blk(44,DESK.y-32,44,steel,{bevel:0}),[i*(W/2-60),0,s*(D/2-60)])));
    const rail=at(blk(W-120,60,18,steel,{bevel:0}),[0,DESK.y-110,D/2-60]);
    // the cable run: a tray under the back edge, loops hanging from it, and a drop to the floor at every station
    const n=LITE?5:9,loops=STATIONS.flatMap((x,i)=>[cable(curve3([x-520,DESK.y-70,-140],[x+430,DESK.y-70,-140],130+50*noise(i),n),9,i%2?cord:cordDk),
      cable(curve3([x-200,DESK.y-60,-120],[x+640,DESK.y-60,-150],70+60*noise(i+5),n),7,i%2?cordDk:cord),
      cable([[x+470,DESK.y-40,120],[x+490,DESK.y-300,60],[x+450,240,20],[x+520,30,-60]],8,cordDk)]);
    const strips=STATIONS.map((x,i)=>M.join(crateOf(420,42,70,M.mats.plastic('#ddd6c4'),[x+560,0,-90]),...[0,1,2,3].slice(0,2+i%3).map(j=>crateOf(46,50,46,j%2?charcoal:cord,[x+420+j*88,42,-90])),crateOf(20,12,20,M.mats.glow('#ff5a3c'),[x+745,42,-90])));
    return {top,under:M.join(rail,...legs,...loops,...strips)};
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
  // What the club leaves lying about. Each is built once and stands on y = 0.
  const jacketMesh=lazy(()=>[['#b3263a','#f3ead6'],['#24407e','#ffca40']].map(([body,cuff])=>{
    const cl=M.mats.cloth(body),cf=M.mats.cloth(cuff),n=less(12,7),out=[at(blk(470,470,120,cl,{bevel:44}),[0,560,205],[-0.1,0,0]),at(blk(250,70,130,cf,{bevel:26}),[0,1000,170],[-0.25,0,0])];
    for(const d of sides){
      out.push(M.tube([[d*215,985,200],[d*262,860,222],[d*272,690,214],[d*258,520,190],[d*262,430,176]],u=>62-14*u,n,cl),M.tube([[d*260,440,178],[d*262,380,170]],50,n,cf));
      out.push(at(blk(26,430,8,cf,{bevel:0}),[d*70,575,272],[-0.1,0,0]));
    }
    return M.join(...out);
  }));
  const bagMesh=lazy(()=>{const c1=M.mats.cloth('#2f7f6f'),c2=M.mats.cloth('#1c4f48'),st=M.mats.cloth('#ffca40');
    return M.join(blk(330,430,190,c1,{bevel:70}),at(blk(250,190,70,c2,{bevel:30}),[0,50,-110]),at(blk(262,16,76,st,{bevel:0}),[0,200,-112]),
      M.tube([[-70,430,-10],[-60,480,-10],[0,500,-10],[60,480,-10],[70,430,-10]],13,less(7,4),c2),at(blk(40,40,8,st,{bevel:0}),[0,120,-148]));});
  const binMesh=lazy(()=>{const p=M.mats.paint('#5b6f86'),w=M.mats.matte('#efe9da',{two:true});
    return M.join(lath([[0,0],[120,0],[150,300],[142,300],[130,200],[0,200]],16,p),...[0,1,2,3,4].map(i=>at(M.ball(44+12*noise(i),w,less(7,5),less(5,4)),[90*cos(i*1.9),285+22*noise(i+3),70*sin(i*1.9)])),at(M.ball(46,w,less(7,5),less(5,4)),[260,44,-120]));});
  const mugMesh=lazy(()=>{const m=M.mats.paint('#f4f1e8'),k=M.mats.paint('#2b6fd6');
    return M.join(lath([[0,0],[36,0],[39,6],[39,92],[34,92],[33,70],[0,70]],16,m),lath([[40,30],[40.5,31],[40.5,52],[40,53]],16,k),M.tube([[37,76,0],[62,72,0],[66,46,0],[56,26,0],[38,22,0]],6,less(6,4),m));});
  const penPot=lazy(()=>M.join(lath([[0,0],[34,0],[34,84],[30,84],[30,50],[0,50]],12,M.mats.paint('#3a3a42')),...['#ff3949','#ffca40','#368fff','#63e5ab'].map((c,i)=>at(lath([[0,0],[4,0],[4,128],[0,142]],5,M.mats.paint(c)),[12*cos(i*1.6),20,12*sin(i*1.6)],[0.16*sin(i*2),0,0.2*cos(i*2)]))));
  const speakerMesh=lazy(()=>M.join(blk(92,190,100,plastic,{bevel:10}),M.over(at(blk(74,130,6,plasticDk,{bevel:0}),[0,46,-52]),40),M.over(M.join(at(lath([[0,0],[30,0],[30,5],[22,9],[0,3]],14,charcoal),[0,86,-55],[-PI/2,0,0]),at(lath([[0,0],[17,0],[17,4],[0,7]],12,charcoal),[0,146,-55],[-PI/2,0,0]),at(blk(10,10,4,M.mats.glow('#7dff6a'),{bevel:0}),[28,22,-52])),90)));
  const stickMesh=lazy(()=>M.join(blk(170,46,180,charcoal,{bevel:14}),at(lath([[0,0],[40,0],[30,16],[18,30],[14,130],[0,130]],12,M.mats.plastic('#22222a')),[0,44,0]),at(blk(38,110,46,charcoal,{bevel:14}),[0,150,0],[-0.12,0,0]),
    at(lath([[0,0],[12,0],[10,9],[0,11]],10,M.mats.plastic('#e0283c')),[0,256,-18]),at(lath([[0,0],[15,0],[13,9],[0,11]],10,M.mats.plastic('#e0283c')),[-58,46,-60])));
  const phonesMesh=lazy(()=>M.join(M.tube(many9.map(i=>[92*cos(PI*i/8),86*sin(PI*i/8),0]),8,less(7,4),charcoal),...sides.flatMap(d=>[at(blk(30,82,78,charcoal,{bevel:12}),[d*92,-62,0]),at(blk(20,70,66,M.mats.cloth('#5a5a66'),{bevel:9}),[d*74,-56,0])])));
  const many9=[0,1,2,3,4,5,6,7,8];
  const booksOf=(n,seed,m,wide=1)=>{ // a leaning pile of magazines and manuals
    const c1=['#c8373f','#e8e0cc','#2f5fb8','#ffca40','#3c7f68','#7d6bd0'];
    return M.join(...Array.from({length:n},(_,i)=>at(M.block(210*wide,14+16*noise(seed+i),270,M.mats.matte(c1[floor(noise(seed+i+3)*6)]),{bevel:0}),[12*(noise(i+seed)-0.5),many9.slice(0,i).reduce((s,j)=>s+14+16*noise(seed+j),0),10*(noise(i+seed+7)-0.5)],[0,0.5*(noise(i+seed+9)-0.5),0])));
  };
  const pileA=lazy(()=>booksOf(5,3)),pileB=lazy(()=>booksOf(7,21));
  const modemMesh=lazy(()=>M.join(blk(170,34,130,plasticDk,{bevel:4}),at(blk(150,20,3,charcoal,{bevel:0}),[0,7,-66])));
  const casesMesh=lazy(()=>M.join(...Array.from({length:LITE?5:9},(_,i)=>at(M.block(142,10,125,M.mats.plastic(['#e8ecf2','#c84a8c','#2c3a78','#63b8c8','#f0c35a'][i%5],{spec:0.6}),{bevel:0}),[5*sin(i*2.3),i*10.5,4*cos(i*1.7)],[0,0.09*sin(i*3),0]))));
  // The dot-matrix printer on its cabinet, fan-fold paper climbing out of a box and folding down in front.
  const paperTex=()=>pic('fanfold',240,300,(g,w,h)=>{g.fillStyle='#fbf8ee';g.fillRect(0,0,w,h);for(let j=0;j<10;j+=2)box(g,0,j*30,w,30,'#cfe6d2');
    for(const x of [7,w-7])for(let j=0;j<20;j++)disc(g,x,8+j*15,3,'#8f8a7c');g.fillStyle='#6a6a78';for(let j=0;j<18;j++)if(j%5)g.fillRect(24,12+j*16,60+110*noise(j),5);});
  const cabinetMesh=lazy(()=>{const g1=M.mats.paint('#8d98a6'),g2=M.mats.paint('#7a8593');
    return M.join(blk(900,720,480,g1,{bevel:6}),...[0,1].flatMap(i=>[0,1].map(j=>M.join(at(blk(410,320,12,g2,{bevel:3}),[(i-0.5)*436,30+j*345,-246]),at(blk(120,16,18,chrome,{bevel:0}),[(i-0.5)*436,250+j*345,-262])))),
      at(blk(560,150,330,plastic,{bevel:14}),[-60,720,20]),at(blk(520,26,150,charcoal,{bevel:4}),[-60,868,10]),at(blk(100,40,6,charcoal,{bevel:0}),[140,790,-150]),at(blk(26,8,8,M.mats.glow('#7dff6a'),{bevel:0}),[120,806,-154]),
      at(M.block(300,210,250,M.mats.matte('#b98d5a'),{bevel:0}),[300,720,60]));});
  function paperRun(c,P,L){
    const x0=2990-270,z=4990,y=1600,cut={nu:LITE?1:4,L,m:M.mats.matte('#ffffff',{two:true}),back:paperTex()};
    sheet(c,P,(u,v)=>[x0+u*440,y+190*sin(PI*min(1,v*1.2))*(1-v*0.2)-40*v,z+90-250*v],paperTex(),{...cut,nv:LITE?4:9});
    for(let i=0;i<(LITE?2:6);i++)sheet(c,P,(u,v)=>[x0+u*440,1590-i*58-24*v-14*sin(PI*v),z-262-(i%2?1-v:v)*70-i*7],paperTex(),{...cut,nv:LITE?1:2});
  }
  // The shelf against the north wall: manuals, ring binders, big software boxes, a box of floppies, a cup from some contest.
  const shelfMesh=lazy(()=>{
    const wd=M.mats.matte('#8a6440'),bk=M.mats.matte('#5a4230'),W=1500,D=320,out=[at(M.block(W,1900,16,bk,{bevel:0}),[0,0,D/2]),...[-1,1].map(d=>at(blk(34,1930,D,wd,{bevel:0}),[d*W/2,0,0])),...[0,380,760,1140,1520,1900].map(y=>at(blk(W,30,D,wd,{bevel:0}),[0,y,0]))];
    const cols=['#c8373f','#e8e0cc','#2f5fb8','#ffca40','#3c7f68','#7d6bd0','#d88a3c','#4a5668','#f1ede2','#b04a86'];
    for(let s1=0;s1<5;s1++){
      let x=-W/2+36,i=0;const y=30+s1*380;
      while(x<W/2-90){
        const k=s1*31+i++,n=noise(k),big=noise(k+400)>0.72,w=(big?120+60*n:(LITE?52:26)+44*n),h=big?250+50*n:200+110*noise(k+60);
        if(noise(k+800)>0.9){x+=70+60*n;continue;}
        const col=cols[floor(noise(k+9)*cols.length)],m1=M.mats.matte(col,{spec:0.12}),tip=!big&&noise(k+77)>0.9?0.16:0;
        out.push(crateOf(w-3,h,big?230:210,m1,[x+w/2,y,-20+10*n],tip?[0,0,-tip]:undefined));
        if(big)out.push(crateOf(w*0.7,h*0.34,3,M.mats.matte(cols[floor(noise(k+19)*cols.length)]),[x+w/2,y+h*0.45,-138+10*n]));
        else if(!LITE)out.push(crateOf(w*0.72,16,3,M.mats.matte(n>0.5?'#f4efdf':'#23232b'),[x+w/2,y+h*0.72,-128+10*n]));
        x+=w+tip*180;
      }
    }
    const gold=M.mats.metal('#e8b440',{metal:0.6});
    out.push(at(M.join(blk(110,50,110,M.mats.matte('#3a2a20'),{bevel:0}),at(lath([[0,0],[40,0],[12,20],[12,70],[60,120],[78,220],[70,220],[0,130]],14,gold),[0,50,0])),[-520,1930,-10]),
      crateOf(520,250,280,M.mats.matte('#b98d5a'),[60,1930,0]),crateOf(90,254,284,M.mats.matte('#e3d2a8'),[60,1930,0]),crateOf(300,180,240,M.mats.matte('#8f98a4'),[520,1930,0]));
    return M.join(...out);
  });
  const SHELF=[1560,0,5120],CAB=[3050,0,4990];
  const acMesh=lazy(()=>M.join(blk(1100,300,240,M.mats.plastic('#e6e0d0'),{bevel:24}),...[0,1,2,3].map(j=>at(blk(980,14,6,plasticDk,{bevel:0}),[0,46+j*34,-122])),at(blk(16,16,4,M.mats.glow('#7dff6a'),{bevel:0}),[470,220,-122])));
  const NOTES=['#ffe66b','#ff9fc4','#a9f0c4','#9fd8ff'];
  // One station: monitor, tower and keyboard placed relative to x. Chairs are placed by the scene.
  function station(items,c,P,L,x,i){
    const mon={at:[x,DESK.y+52,MON.z]},hero=i===HERO;
    if(inFront(P,[x,DESK.y+200,MON.z]))items.push({d:depthKey(P,mon.at),draw:()=>{
      paint(lean(c,P,monitorMesh(),mon,L));
      // sticky notes along the bezel, a lamp that says the tube is asleep
      if(i!==HERO)for(let j=0;j<1+i%3;j++){const nx=x-MON.w/2+40+j*62+20*noise(i+j),q=(u,v)=>[nx+u*52+5*v,DESK.y+52+MON.h+(i%2?26:16)-v*52,MON.z-MON.d/2-3-7*sin(PI*v)];
        space.face(c,P,[q(0,0),q(1,0),q(1,1),q(0,1)],tint(NOTES[(i+j)%4],'#20264a',L.dark));}
      const s=P.proj([x+MON.w/2-40,DESK.y+72,MON.z-MON.d/2-4]);if(s){disc(c,s[0],s[1],max(1,5*P.f/s[2]),hero&&L.on?'#7dff6a':'#ffb347');glow(c,s[0],s[1],34*P.f/s[2],hero&&L.on?'#7dff6a':'#ffb347',0.5);}
    }});
    const tw={at:[x+TOWER.dx,DESK.y+10,TOWER.z]};
    items.push({d:depthKey(P,[x+TOWER.dx,DESK.y+220,TOWER.z-TOWER.d/2]),draw:()=>paint(lean(c,P,towerMesh(),tw,L))});
    items.push({d:depthKey(P,[x+TOWER.dx-38,DESK.y+282,TOWER.z-TOWER.d/2-4]),draw:()=>paint(lean(c,P,lockMesh(),{at:[x+LOCK[0],LOCK[1],LOCK[2]]},L))});
    items.push({d:depthKey(P,[x,DESK.y+13,2450]),draw:()=>{
      const at=[x,DESK.y,2450],yaw=0.04*(i-2),R=[cos(yaw),sin(yaw)],top=(u,v)=>{const a=(u-0.5)*450,b=(0.5-v)*160;return [x+a*R[0]+b*R[1],DESK.y+26.5,2450-a*R[1]+b*R[0]];};
      // With a corner of it behind the lens the kit drops a painted face whole, so close up the light keyboard is cut finer.
      if(LITE&&[[0,0],[1,0],[0,1],[1,1]].some(q=>P.view(top(...q))[2]<700)){paint(M.faces(c,P,keyBase(),{at,turn:[0,yaw,0]},L));sheet(c,P,top,keyboardTop(),{nu:15,nv:4,L,back:null});return;}
      paint(lean(c,P,hero&&!LITE?heroKeys():keyboardMesh(),{at,turn:[0,yaw,0]},L));}});
    items.push({d:depthKey(P,[x+320,DESK.y+2,2470])+900,draw:()=>paint(lean(c,P,mousePad(),{at:[x+320,DESK.y,2470],turn:[0,-0.08+0.05*i,0]},L))});
    items.push({d:depthKey(P,[x+312,DESK.y+20,2470])-20,draw:()=>{
      paint(lean(c,P,mouseWire(),{at:[x+312,DESK.y+4,2470]},L));paint(lean(c,P,mouseMesh(),{at:[x+312,DESK.y+4,2470],turn:[0,-0.16+0.1*(i%3),0]},L));}});
  }
  const mouseWire=lazy(()=>cable([[0,10,54],[4,8,90],[26,5,140],[8,5,200],[-30,5,250],[-34,6,330],[-20,10,420]],4.5,cord));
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
  const poster=(name,draw,w1=300,h1=420)=>pic(name,w1,h1,(g,w,h)=>{draw(g,w,h);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);
    g.globalAlpha=0.5;for(const [x,y] of [[0,0],[w-46,0]]){box(g,x,y,46,20,'#e9dfb8');}g.globalAlpha=1;});
  const CURSOR='M0 -60V3H9V-6H18V-15H25V-1H33V15H49V-1H42V-17H36V-22H57V-29H48V-36H38V-44H26V-52H14V-60Z';
  const posters=lazy(()=>({
    arcade:poster('pArcade',(g,w,h)=>{g.fillStyle=fade(g,0,0,0,h,'#160e3a','#58207a','#ff3d8a');g.fillRect(0,0,w,h);disc(g,w/2,230,92,fade(g,0,138,0,322,'#ffca40','#ff3d8a'));
      for(let i=0;i<6;i++)box(g,0,220+i*18,w,4+i*1.6,'#5a1f78');for(let i=-8;i<=8;i++)line(g,[[w/2+i*14,322],[w/2+i*62,h]],'#63e5ff',3);for(let j=0;j<5;j++)box(g,0,322+j*j*6,w,3,'#63e5ff');
      text(g,w/2,92,'PLAY',84,'#fff3c0');}),
    club:poster('pClub',(g,w,h)=>{g.fillStyle='#f3efe2';g.fillRect(0,0,w,h);box(g,0,0,w,96,'#283080');text(g,w/2,70,'CLUB',72,'#f3efe2'); // a happy computer
      frame(g,60,130,180,150,'#d9d1bd','#fffaf0','#8f866f',5);box(g,80,150,140,104,'#173a3a');for(const d of sides){box(g,w/2+d*30-8,176,16,24,'#63e5ab');}box(g,w/2-34,222,68,8,'#63e5ab');box(g,w/2-42,214,10,10,'#63e5ab');box(g,w/2+32,214,10,10,'#63e5ab');
      frame(g,40,296,220,34,'#d9d1bd','#fffaf0','#8f866f',4);team.forEach((k,i)=>box(g,40+i*46,356,36,36,k));}),
    net:poster('pInet',(g,w,h)=>{g.fillStyle=fade(g,0,0,0,h,'#0b1a3a','#123c6e','#0b8f8a');g.fillRect(0,0,w,h);ring(g,w/2,190,100,'#63e5ab',8);for(const k of [0.35,0.75]){g.beginPath();g.ellipse(w/2,190,100*k,100,0,0,tau);g.stroke();}
      for(const d of [-50,0,50])line(g,[[w/2-Math.sqrt(1e4-d*d),190+d],[w/2+Math.sqrt(1e4-d*d),190+d]],'#63e5ab',6);for(let i=0;i<7;i++){const a=i*tau/7,p=polar(w/2,190,a,134);disc(g,...p,13,team[i%5]);}text(g,w/2,384,'WWW',84,white);}),
    keys:poster('pKeys',(g,w,h)=>{g.fillStyle='#fff6d8';g.fillRect(0,0,w,h);const c1=['#ff8f8f','#ffd36e','#9be8a0','#8fc8ff','#c9a5ff'];for(let r=0;r<4;r++)for(let i=0;i<11;i++){box(g,16+i*37+r*7,54+r*46,31,38,c1[min(4,i<5?i:9-min(i,9))]);}box(g,120,240,200,36,'#d7d0ba');},440,300),
    board:pic('cork',560,360,(g,w,h)=>{g.fillStyle='#b98a55';g.fillRect(0,0,w,h);for(let k=0;k<900;k++){g.fillStyle=k%2?'#a0733f':'#cda06c';g.fillRect(noise(k)*w,noise(k+900)*h,3,3);}
      const pin=(x,y,a,ww,hh,col,f)=>{pose(g,x,y,1,a);box(g,-ww/2+4,-hh/2+5,ww,hh,'rgba(40,20,0,.35)');box(g,-ww/2,-hh/2,ww,hh,col);f&&f();disc(g,0,-hh/2+8,6,'#e0283c');g.restore();};
      pin(90,96,-0.06,130,100,'#f7f3e6',()=>{box(g,-56,-38,112,66,'#7db6e8');box(g,-56,6,112,22,'#5d9c58');for(let i=0;i<5;i++){disc(g,-40+i*20,0,8,'#e9b68c');box(g,-48+i*20,8,16,20,team[i]);}});
      pin(240,90,0.05,110,130,'#ffe66b',()=>{for(let j=0;j<6;j++)box(g,-42,-34+j*15,60+30*noise(j),5,'#7a6a30');});pin(370,110,-0.04,120,90,'#a9f0c4',()=>{for(let j=0;j<4;j++)box(g,-48,-18+j*14,70+20*noise(j+4),5,'#3c7a58');});
      pin(490,96,0.09,96,120,'#f7f3e6',()=>{ring(g,0,4,30,'#c8373f',7);box(g,-4,-30,8,68,'#c8373f');});pin(110,250,0.05,140,120,'#cfe6ff',()=>{for(let i=0;i<7;i++)for(let j=0;j<4;j++)box(g,-60+i*18,-28+j*19,13,13,(i+j*3)%11?'#ffffff':'#ff8f8f');});
      pin(290,260,-0.07,150,110,'#f7f3e6',()=>{path(g,CURSOR,'#63e5ab',ink,4);});pin(440,256,0.03,130,96,'#ff9fc4',()=>{for(let j=0;j<4;j++)box(g,-50,-20+j*15,60+34*noise(j+9),5,'#8a3a5c');});
      g.strokeStyle='#6d4a2a';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);})
  }));
  // One picture hung flat on the north wall (z just inside it) or the east wall, lit by the room.
  function hang(c,P,L,p,wall,a,y,w,h,tilt=0){
    const s=sin(tilt),k=cos(tilt),q=(u,v)=>{const dx=(u-0.5)*w,dy=(0.5-v)*h,e=dx*k-dy*s,f=dx*s+dy*k;return wall==='n'?[a+e,y+f,ROOM.z1-8]:[ROOM.x1-8,y+f,a-e];};
    sheet(c,P,q,p,{nu:LITE?wall==='n'?1:2:3,nv:LITE?1:3,L,back:null});
  }
  // A band of light through one gap in the blinds, where it lands on a level surface.
  function bandsOn(c,P,mood,level,clip){
    const {z1,win:[wx0,wx1,wy0,wy1]}=ROOM,col=tint('#7f96ff','#ff9f62',mood.dawn),a=(mood.dawn>0.05?0.2*mood.dawn:0.13)*(level?1.25:0.9),dir=mood.dawn>0.05?[0.42,-0.5,-1]:[0.46,-0.62,-1],n=LITE?8:14;
    c.save();c.globalCompositeOperation='lighter';
    for(const [ax,bx] of [[wx0+60,(wx0+wx1)/2-40],[(wx0+wx1)/2+40,wx1-60]])for(let j=0;j<n;j++){
      const top=wy1-70-j*(wy1-wy0-90)/n,h=(wy1-wy0-90)/n*0.6,at1=y=>{const k=(y-level)/-dir[1];return [k*dir[0],z1+dir[2]*k];},[dx,za]=at1(top),[,zb]=at1(top-h);
      const x0=max(clip[0],ax+dx),x1=min(clip[1],bx+dx),q0=min(clip[3],max(za,zb)),q1=max(clip[2],min(za,zb));
      if(x1-x0>4&&q0-q1>2)space.face(c,P,[[x0,level+1,q0],[x1,level+1,q0],[x1,level+1,q1],[x0,level+1,q1]],rgba(col,a));
    }
    c.restore();
  }
  function shell(c,P,X,Y,L,B,mood){
    P={...P,near:140}; // the walls and the ceiling are cut well in front of the lens: a corner almost at it lands too far off the canvas to be drawn
    const {x0,x1,z0,z1,y1,win:[wx0,wx1,wy0,wy1]}=ROOM,sky=mood.dawn;
    // the outside: a town at night or the sky at sunrise, through the window
    const wq=[[wx0,wy0,z1],[wx1,wy0,z1],[wx1,wy1,z1],[wx0,wy1,z1]].map(v=>P.proj(v));
    if(wq.every(Boolean)){
      c.save();c.beginPath();wq.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.clip();
      const hz=P.horizon??0;
      box(c,-X,-Y,2*X,2*Y,fade(c,0,hz-420,0,hz+60,tint('#070b24','#5c86c4',sky),tint('#1b1f52','#ffb98a',sky),tint('#4a3a6e','#ffe6a8',sky)));
      const far=z1+9000;
      if(sky>0){const s=P.proj([-2600,1500,far]);if(s){glow(c,s[0],s[1],520,'#ffd58a',sky);disc(c,s[0],s[1],46,rgba('#fff6d8',sky));}
        for(let i=0;i<9;i++){const s1=P.proj([-9000+i*2300,3300+1500*noise(i+2),far]);if(s1){c.beginPath();c.ellipse(s1[0],s1[1],150,9+8*noise(i),0,0,tau);c.fillStyle=rgba('#ffd9b0',0.55*sky);c.fill();}}}
      else for(let i=0;i<40;i++){const s=P.proj([-14000+noise(i)*26000,2600+noise(i+40)*5000,far]);if(s)box(c,s[0],s[1],2.2,2.2,'#cfd8ff');}
      for(let r=0;r<2;r++){const zz=far-r*4200,col=r?tint('#0b0e28','#6b4a58',sky):tint('#1c2150','#b57a72',sky),win1=new Path2D();let any=false;
        for(let i=0;i<(LITE?22:34);i++){
          const w=420+260*noise(i+r*50),x=-13000+i*760+200*noise(i+9+r*31),h=(r?700:1100)+1900*noise(i+11+r*17),a=P.proj([x,0,zz]),b=P.proj([x+w,h,zz]);if(!a||!b||b[0]<-X||a[0]>X)continue;
          box(c,a[0],b[1],b[0]-a[0],a[1]-b[1],col);
          if(noise(i+r*7)>0.8){box(c,(a[0]+b[0])/2,b[1]-22,2,22,col);if(sky<0.5)disc(c,(a[0]+b[0])/2,b[1]-22,2.6,'#ff4a5c');}
          const cw=(b[0]-a[0])/6,ch=cw*1.5;for(let u=0;u<5;u++)for(let v=0;v<8;v++)if(noise(i*41+u*7+v*3+r)>(sky>0.5?0.9:0.55)&&b[1]+(v+0.7)*ch*1.4<a[1]){win1.rect(a[0]+(u+0.6)*cw,b[1]+(v+0.6)*ch*1.4,cw*0.6,ch*0.7);any=true;}
        }
        if(any){c.fillStyle=tint('#ffc86a','#fff2c8',sky);const was=c.globalAlpha;c.globalAlpha=was*(r?0.9:0.6);c.fill(win1);c.globalAlpha=was;}
      }
      // rain runs down the glass at night, drops hang on it at sunrise
      if(mood.rain>0)for(let j=0;j<(LITE?60:120);j++){const x=wx0+noise(j)*(wx1-wx0),y=wy1-(wy1-wy0)*frac(mood.t*(0.18+0.2*noise(j+3))+noise(j+9)),a=P.proj([x,y,z1-2]),b=P.proj([x-6,y-120,z1-2]);if(a&&b)line(c,[a,b],rgba('#cfe0ff',0.42*mood.rain),1.6);}
      else for(let j=0;j<70;j++){const a=P.proj([wx0+noise(j)*(wx1-wx0),wy0+noise(j+70)*(wy1-wy0),z1-2]);if(a)disc(c,a[0],a[1],1.6+1.6*noise(j+5),'rgba(255,250,235,.6)');}
      c.restore();
    }
    // walls round the window, a painted dado, floor and ceiling
    const wall=M.mats.matte('#c9d3cf'),wallLow=M.mats.matte('#6f8f94'),ceil=M.mats.matte('#e4e0d4'),fl=M.mats.matte('#b3a78f',{spec:0.2,gloss:20}),n=LITE?4:7;
    slab(c,P,[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],fl,B,{nu:n,nv:n+2});
    { // tiles: drawn as lines and quads, since a picture's straight lines bend on so steep a floor
      const q=LITE?940:590,dk=new Path2D(),hs=X+4,vs=Y+4;let any=false;
      for(let x=x0,i=0;x<x1-1;x+=q,i++)for(let z=z0,j=0;z<z1-1;z+=q,j++)if((i+j)%2){const v=[[x,0,z],[x+q,0,z],[x+q,0,z+q],[x,0,z+q]].map(p=>P.view(p));const w=v.every(p=>p[2]>P.near)?v:space.clipNear(v,P.near);if(w.length<3)continue;
        const s=w.map(P.screen);if(s.every(p=>p[0]<-hs)||s.every(p=>p[0]>hs)||s.every(p=>p[1]>vs))continue;s.forEach((p,k)=>k?dk.lineTo(p[0],p[1]):dk.moveTo(p[0],p[1]));dk.closePath();any=true;}
      if(any){c.fillStyle=tint('#141a3a','#6a4c34',sky)+'55';c.fill(dk);}
    }
    slab(c,P,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],ceil,B,{nu:3,nv:3});
    const backs=[[[x0,0,z1],[x1,0,z1],[x1,wy0,z1],[x0,wy0,z1]],[[x0,wy1,z1],[x1,wy1,z1],[x1,y1,z1],[x0,y1,z1]],[[x0,wy0,z1],[wx0,wy0,z1],[wx0,wy1,z1],[x0,wy1,z1]],[[wx1,wy0,z1],[x1,wy0,z1],[x1,wy1,z1],[wx1,wy1,z1]]];
    for(const q of backs)slab(c,P,q,wall,B,{nu:LITE?2:4,nv:2});
    slab(c,P,[[x1,0,z1],[x1,0,z0],[x1,y1,z0],[x1,y1,z1]],wall,B,{nu:LITE?3:5,nv:2});
    slab(c,P,[[x0,0,z0],[x0,0,z1],[x0,y1,z1],[x0,y1,z0]],wall,B,{nu:3,nv:2});
    for(const q of [[[x1,0,z1],[x1,0,z0],[x1,860,z0],[x1,860,z1]],[[x0,0,z1],[x1,0,z1],[x1,860,z1],[x0,860,z1]]])slab(c,P,q,wallLow,B,{nu:LITE?2:4,nv:1});
    const trimCol=tint('#39435e','#efe4cd',max(sky,0.12)),ln=(a,b,col,w)=>space.seg(c,P,a,b,col,w);
    ln([x0,872,z1-6],[x1,872,z1-6],trimCol,26);ln([x1-6,872,z1],[x1-6,872,z0],trimCol,26);ln([x0,50,z1-6],[x1,50,z1-6],tint('#141830','#5c4a3c',sky),60);ln([x1-6,50,z1],[x1-6,50,z0],tint('#141830','#5c4a3c',sky),60);
    // the ceiling: tiles, the lamp fittings hung under it, a cable trunk along the wall
    const seamC=tint('#1b2148','#a99c84',sky);
    for(let x=-3600;x<=4200;x+=1200)ln([x,y1-3,z0],[x,y1-3,z1],seamC,6);for(let z=-1800;z<z1;z+=1200)ln([x0,y1-3,z],[x1,y1-3,z],seamC,6);
    ln([x0,y1-160,z1-30],[x1,y1-160,z1-30],tint('#2a3358','#cfc6b0',sky),46);ln([x1-30,y1-160,z1],[x1-30,y1-160,z0],tint('#2a3358','#cfc6b0',sky),46);
    for(const [x,y] of [[620,300],[2380,300],[3700,300]]){space.face(c,P,[[x,y,z1-9],[x+150,y,z1-9],[x+150,y+110,z1-9],[x,y+110,z1-9]],tint('#4a5478','#f3ecdb',sky));for(const d of [45,105])space.face(c,P,[[x+d-13,y+38,z1-11],[x+d+13,y+38,z1-11],[x+d+13,y+76,z1-11],[x+d-13,y+76,z1-11]],tint('#161a34','#5c5348',sky));ln([x+75,y+110,z1-12],[x+75,y1-180,z1-12],tint('#2a3358','#cfc6b0',sky),14);}
    // window frame, sill, and blinds: the left one down and half shut, the right one pulled up crooked
    const mid=(wx0+wx1)/2,frameCol=tint('#2f3852','#e6d6b8',sky);
    for(const [ax,bx,k] of [[wx0,mid,1],[mid,wx1,0.46]]){
      const m1=LITE?11:20,ph=(wy1-wy0-70)/m1,open=lerp(0.42,0.6,sky);
      for(let j=0;j<floor(m1*k);j++){const y=wy1-60-j*ph,dy=k<1?46*(j/m1):0,h=ph*(1-open);space.face(c,P,[[ax+24,y,z1-46],[bx-24,y-dy,z1-46],[bx-24,y-dy-h,z1-38],[ax+24,y-h,z1-38]],tint(j%2?'#5b678c':'#4f5a7e',j%2?'#fbe6c6':'#f0d5ac',sky));}
      ln([ax+24,wy1-34,z1-50],[bx-24,wy1-34,z1-50],tint('#6b7799','#fff0d6',sky),40);ln([bx-90,wy1-40,z1-54],[bx-90,wy0+160,z1-54],tint('#7f8ab0','#fff6e2',sky),5);
      for(const u of [0.2,0.8]){const x=lerp(ax,bx,u);ln([x,wy1-50,z1-50],[x,wy1-60-(floor(m1*k)-0.6)*ph,z1-50],tint('#6b7799','#d8c19a',sky),4);}
    }
    for(const [a,b] of [[[wx0,wy0],[wx1,wy0]],[[wx0,wy1],[wx1,wy1]],[[wx0,wy0],[wx0,wy1]],[[wx1,wy0],[wx1,wy1]],[[mid,wy0],[mid,wy1]]])ln([...a,z1-6],[...b,z1-6],frameCol,34);
    space.face(c,P,[[wx0-60,wy0,z1],[wx1+60,wy0,z1],[wx1+60,wy0,z1-190],[wx0-60,wy0,z1-190]],tint('#46527c','#fff0d2',sky));space.face(c,P,[[wx0-60,wy0,z1-190],[wx1+60,wy0,z1-190],[wx1+60,wy0-40,z1-190],[wx0-60,wy0-40,z1-190]],tint('#2a3358','#c9ad84',sky));
    bandsOn(c,P,mood,0,[x0,x1,z0,z1]);
    // pictures
    const p=posters();hang(c,P,L,p.arcade,'n',4170,1560,760,1060);hang(c,P,L,p.board,'n',3050,2060,1150,740);
    hang(c,P,L,p.club,'e',4300,1620,760,1060,0.02);hang(c,P,L,p.net,'e',3150,1600,760,1060,-0.03);hang(c,P,L,p.keys,'e',1700,1680,1300,890);
    // the back row: shelf, cabinet and printer, the cooler over the shelf, plants on the sill
    const items=[],put=(Mesh,place)=>items.push({d:depthKey(P,place.at),draw:()=>paint(lean(c,P,Mesh,place,L))});
    put(shelfMesh(),{at:SHELF});put(cabinetMesh(),{at:CAB});put(acMesh(),{at:[1500,2480,z1-130]});put(binMesh(),{at:[2540,0,4850]});
    put(plantMesh(),{at:[-300,wy0,z1-100]});put(plantMesh(),{at:[250,wy0,z1-100],turn:[0,2,0],scale:0.8});put(pileB(),{at:[-1100,wy0,z1-110],turn:[0,0.3,0],scale:0.8});
    paint(items);paperRun(c,P,L);
    // the lamp fittings
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const z=600+i*1500,x=-2700+j*2700,yy=y1-110;
      space.face(c,P,[[x-700,yy,z-130],[x+700,yy,z-130],[x+700,yy,z+130],[x-700,yy,z+130]],tint('#39426a','#d8ccb2',sky));space.face(c,P,[[x-700,yy,z-130],[x+700,yy,z-130],[x+700,yy+70,z-90],[x-700,yy+70,z-90]],tint('#2a3156','#b5a88e',sky));
      for(const d of sides)ln([x-660,yy-16,z+d*62],[x+660,yy-16,z+d*62],tint('#8f9ac0','#fffaf0',sky),30);
    }
  }
  const plantMesh=lazy(()=>{const g=M.mats.matte('#4f9a55',{two:true}),g2=M.mats.matte('#2f7a4a',{two:true});
    return M.join(lath([[0,0],[56,0],[74,110],[64,110],[60,96],[0,96]],14,M.mats.matte('#c46a44')),...Array.from({length:LITE?7:12},(_,i)=>{const a=i*2.4,r=90+70*noise(i),h=170+150*noise(i+4);
      return M.surface((u,v)=>{const k=sin(PI*v)**0.7*26*(1-v*0.5),q=r*v*v+8;return [cos(a)*q-sin(a)*(u-0.5)*2*k,96+h*sin(v*2)*1.05-60*v*v,sin(a)*q+cos(a)*(u-0.5)*2*k];},1,LITE?3:5,i%2?g:g2);}));});
  // The lamps for a shot. mood: { glow (the hero screen), dawn, city }.
  function lampsOf(mood){
    const s=screenPoint(STATIONS[HERO],0.5,0.5),L=M.lamps({
      amb:0.2+0.17*mood.dawn,sky:tint('#3a4aa0','#e6dcf0',mood.dawn),ground:tint('#1a1836','#7a5a40',mood.dawn),rim:tint('#8fa6ff','#ffdcae',mood.dawn),
      sun:{dir:mood.dawn>0?[-0.42,0.5,1]:[-0.46,0.62,1],col:tint('#8398ff','#ffb98a',mood.dawn),power:lerp(0.42*mood.city,0.72,mood.dawn)},
      points:[
        {at:[s[0],s[1],s[2]-240],col:'#a8f4ff',power:0.85*mood.glow,reach:650},
        {at:[-3400,2300,-1600],col:'#6f80dc',power:0.6*mood.city,reach:4200},
        {at:[3900,1500,3900],col:'#ffb26a',power:0.55*mood.city,reach:1500},   // a street lamp's light, let in by the door's glass
        {at:[1500,2300,1200],col:'#fff0d8',power:0.55*mood.dawn,reach:3800},
        {at:[STATIONS[HERO]+LOCK[0],LOCK[1]+40,LOCK[2]-60],col:'#9cff8a',power:0.25*mood.led,reach:160}
      ]});
    L.dark=0.62*(1-mood.dawn);L.on=mood.glow>0.05;return L;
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
    c.globalAlpha*=a;const wide=240*k.s*P.f/max(60,P.view(k.at)[2]);sheet(c,P,p,keyArt(),{nu:wide<90?1:3,nv:wide<90?2:6,alpha:true,back:null});
    c.restore();
  }
  // A rotation from three axes (where the key's x, y and z go), kept square.
  function frameOf(x,y){const Y1=norm(y),Z1=norm(cross(x,Y1)),X1=cross(Y1,Z1);return [X1[0],Y1[0],Z1[0],X1[1],Y1[1],Z1[1],X1[2],Y1[2],Z1[2]];}
  const KS=0.15; // the key is about 80 mm long: the size of a real tower key, beside a 44 cm tower
  // Chairs left where the club pushed them back.
  const CHAIRS=STATIONS.map((x,i)=>i===HERO?{x:x+560,z:1330,yaw:PI-0.9}:{x:x+70*sin(i*2.1),z:1950-90*noise(i+4),yaw:PI+0.35*(noise(i+8)-0.5)});
  // A box of spare parts on the floor: old keyboards on end, a coil of cable, a dead monitor beside it.
  const sparesMesh=lazy(()=>{const cb=M.mats.matte('#c0935c',{two:true}),in1=M.mats.matte('#6e5230',{two:true});
    const flap=(w,d,p,r)=>at(M.block(w,5,d,cb,{bevel:0}),p,r);
    return M.join(M.block(560,8,420,in1,{bevel:0}),...[-1,1].map(d=>at(M.block(560,330,8,cb,{bevel:0}),[0,0,d*210])),...[-1,1].map(d=>at(M.block(8,330,420,cb,{bevel:0}),[d*280,0,0])),
      flap(560,170,[0,322,-290],[0.5,0,0]),flap(150,420,[350,322,0],[0,0,-0.55]),flap(150,420,[-340,300,0],[0,0,0.8]),
      at(M.block(450,160,30,plastic,{bevel:0,sides:{front:{m:plastic,tex:keyboardTop()}}}),[-20,250,60],[-0.25,0,0.12]),at(M.block(450,160,30,plasticDk,{bevel:0}),[40,220,120],[-0.2,0,-0.1]),
      M.tube(Array.from({length:LITE?14:30},(_,i)=>[150+86*cos(i*0.62),330+i*2.2,-80+86*sin(i*0.62)]),9,LITE?3:5,cordDk));});
  const plainMon=lazy(()=>M.block(MON.w,MON.h,MON.d+260,plastic,{bevel:0})),plainTow=lazy(()=>M.block(TOWER.w,TOWER.h,TOWER.d,plastic,{bevel:0}));
  const HXX=STATIONS[HERO],D0=DESK.y;
  const props=lazy(()=>[ // what lies about on the long table and the floor
    {M:floppyMesh(),at:[HXX-330,D0+2,2520],turn:[0,0.3,0]},{M:floppyMesh(),at:[HXX-322,D0+5,2516],turn:[0,0.12,0]},{M:floppyMesh(),at:[HXX-296,D0+2,2400],turn:[0,-0.5,0]},
    {M:floppyMesh(),at:[STATIONS[1]+240,D0+2,2560],turn:[0,-0.5,0]},{M:canMesh(),at:[HXX-470,D0,2640]},{M:mugMesh(),at:[HXX+250,D0,2650],turn:[0,-2.2,0]},{M:penPot(),at:[HXX+300,D0,2790]},
    {M:speakerMesh(),at:[HXX-292,D0,2760],turn:[0,0.18,0]},{M:speakerMesh(),at:[HXX+262,D0,2890],turn:[0,-0.1,0]},{M:pileA(),at:[HXX-560,D0,2620],turn:[0,0.24,0]},{M:casesMesh(),at:[HXX-560,D0+128,2620],turn:[0,-0.1,0]},
    {M:phonesMesh(),at:[HXX+470,D0+TOWER.h+116,2690],turn:[0.1,0.6,0]},{M:stickMesh(),at:[HXX-700,D0,2440],turn:[0,0.35,0]},{M:modemMesh(),at:[HXX-790,D0,2800],turn:[0,0.1,0]},
    {M:pileB(),at:[STATIONS[3]-420,D0,2620],turn:[0,-0.3,0]},{M:mugMesh(),at:[STATIONS[1]-300,D0,2560],turn:[0,1,0]},{M:canMesh(),at:[STATIONS[3]-280,D0,2520]},{M:speakerMesh(),at:[STATIONS[1]-300,D0,2800]},{M:casesMesh(),at:[STATIONS[4]-330,D0,2600]},
    {M:stickMesh(),at:[STATIONS[1]+620,D0,2380],turn:[0,-0.4,0]},{M:pileA(),at:[STATIONS[0]-330,D0,2600],turn:[0,0.5,0]},
    {M:sparesMesh(),at:[HXX-640,0,1010],turn:[0,0.5,0]},{M:pileA(),at:[HXX+60,0,840],turn:[0,-0.6,0]},
    {M:bagMesh(),at:[HXX+980,0,2050],turn:[0.14,0.5,0]},{M:pileB(),at:[STATIONS[1]-620,0,2150],turn:[0,0.7,0]}]);
  // The room from camera P under mood; after paints the hero screen's picture (or null for a dark screen), and k is the
  // key if it is in the shot. Everything else is fixed.
  function roomShot(b,c,X,Y,P,mood,screen,k){
    seen1={x0:-X-2,y0:-Y-2,x1:X+2,y1:Y+2,px:b.getTransform().a,grain:LITE?2:1};
    const L=lampsOf(mood),B=beams(L,P.pos);
    shell(b,P,X,Y,L,B,mood);
    // dark under the table and the chairs
    // (each fades as its near rim comes up to the lens, where the kit can no longer place it and it used to jump)
    const clear=([x,y,z],r)=>rise(min(P.view([x+r,y,z])[2],P.view([x-r,y,z])[2],P.view([x,y,z+r])[2],P.view([x,y,z-r])[2]),10,60+r*0.5);
    const under=(x,z,r,a)=>M.spill(b,P,[x,2,z],r,'#05060f',a*clear([x,2,z],r),'source-over');
    for(const x of STATIONS)under(x+200,2700,1100,0.42);for(const ch of CHAIRS)under(ch.x,ch.z,460,0.5);
    for(const part of ['under','top'])paint(lean(b,P,deskMesh()[part],{at:[0,0,(DESK.z0+DESK.z1)/2]},L));
    bandsOn(b,P,mood,DESK.y,[DESK.x0,DESK.x1,DESK.z0,DESK.z1]);
    // what stands on the table keeps the light off it
    for(const x of STATIONS){for(const [dx,z,r,a] of [[0,2890,330,0.5],[TOWER.dx,TOWER.z,260,0.6],[0,2450,300,0.3],[312,2470,75,0.45]]){const at=[x+dx,DESK.y+1.5,z];M.spill(b,P,at,r,mood.dawn>0.5?'#3a1c08':'#04050e',a*clear(at,r),'source-over');}}
    if(mood.dawn>0.3){const hx=STATIONS[HERO];for(const [Mesh,at] of [[plainMon(),[hx,DESK.y+40,MON.z]],[plainTow(),[hx+TOWER.dx,DESK.y,TOWER.z]]])M.shadow(b,P,Mesh,{at},L,{level:DESK.y+1,a:0.42*mood.dawn,col:'#3a1c08',rays:1,reach:900});}
    const items=[];
    STATIONS.forEach((x,i)=>station(items,b,P,L,x,i));
    CHAIRS.forEach((ch,i)=>items.push({d:depthKey(P,[ch.x,420,ch.z]),draw:()=>{const pl={at:[ch.x,0,ch.z],turn:[0,ch.yaw,0]};paint(lean(b,P,chairMesh(),pl,L));if(i===1||i===3)paint(lean(b,P,jacketMesh()[i===1?0:1],pl,L));}}));
    for(const p of props())items.push({d:depthKey(P,p.at),draw:()=>paint(lean(b,P,p.M,p,L))});
    // the modem's row of red lamps
    items.push({d:depthKey(P,[HXX-790,D0+20,2700])-20,draw:()=>{for(let j=0;j<6;j++){const on=mood.glow>0.05?(j<3||noise(j+floor(mood.t*3))>0.5):j===0,q=P.proj([HXX-790-55+j*22,D0+17,2734]);if(q&&on){disc(b,q[0],q[1],max(1.2,5*P.f/q[2]),'#ff4a4a');glow(b,q[0],q[1],40*P.f/q[2],'#ff4a4a',0.5);}}}});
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
  // ================= What runs on the desktop: windows as thick slabs with something going on in each =================
  // Everything modelled inside the computer is drawn the lean way: only what the window shows, each face painted once.
  let seen2={x0:-800,y0:-1100,x1:800,y1:1100,px:1};
  const look2=(c,X,Y)=>{seen2={x0:-X-4,y0:-Y-4,x1:X+4,y1:Y+4,px:c.getTransform().a,grain:LITE?2:1};};
  const mdraw=(c,P,Mesh,place,L,o)=>M.draw(c,P,Mesh,place,L,{...o,lean:seen2}),mitem=(c,P,Mesh,place,L,o)=>M.item(c,P,Mesh,place,L,{...o,lean:seen2});
  // live(): a picture repainted a few times a second at most, so a dozen busy windows cost a dozen drawImage calls.
  const liveAt=new Map();
  function live(name,w,h,t,rate,draw){
    const k=floor(t*rate);let p=liveAt.get(name);
    if(!p){p={pic:texture(LITE?w*0.6:w,LITE?h*0.6:h,()=>{}),k:null};liveAt.set(name,p);}
    if(p.k!==k){p.k=k;const g=p.pic.getContext('2d');if(g){g.save();if(LITE)g.scale(0.6,0.6);draw(g,w,h,k/rate);g.restore();}}
    return p.pic;
  }
  const chrome2=(g,w,h,name,fill=white)=>{windowBox(g,0,0,w,h,name,fill);g.save();g.beginPath();g.rect(8,54,w-16,h-63);g.clip();};
  const face11=(g,id,x,y,s)=>{if(atlas?.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(atlas,11*128,id*128,128,128,x,y,s,s);}};
  const APPS={
    defrag:(t,o)=>live('defrag',420,330,t,LITE?2:5,(g,w,h,k)=>{chrome2(g,w,h,'Defrag C:','#ffffff');
      const n=15*22,done=n*frac(k/26);for(let i=0;i<n;i++){const col=i<done?teal:noise(i*3)>0.35?['#0000aa','#c8283c','#0000aa','#ffca40'][floor(noise(i)*4)]:'#e6e6ee';box(g,16+(i%22)*17.7,62+floor(i/22)*15.4,16,13.6,col);}
      for(let j=0;j<3;j++){const i=floor(done)+floor(noise(j+floor(k*6))*6);frame(g,16+(i%22)*17.7,62+floor(i/22)*15.4,16,13.6,acid,white,ink,2);}
      loadBar(g,16,h-34,w-34,frac(k/26));g.restore();}),
    chat:(t,o)=>live('chat',430,520,t,5,(g,w,h,k)=>{chrome2(g,w,h,'Club chat','#fffdf2');
      const who=o.who??0;for(const i of five){const y=66+i*88,on=who===i,j=on?4*abs(sin(k*5)):0;box(g,14,y,w-28,82,on?team[i]:i%2?'#eef2f8':'#ffffff');frame(g,20,y+4-j,74,74,tint(team[i],'#ffffff',0.55),white,ink,3);face11(g,i,22,y+5-j,70);
        frame(g,108,y+12,on?w-140:140+110*noise(i+floor(k*0.3)),58,white,white,'#8a93ad',2);if(on)text(g,128,y+55,['GO GO!','NICE!','YEAH!','HA!!','ALL IN!'][(i+floor(k/4))%5],40,ink,'left');else for(let q=0;q<2;q++)box(g,120,y+27+q*17,90+90*noise(i*3+q+floor(k*0.3)),8,'#9aa2b8');}
      g.restore();}),
    sound:(t)=>live('sound',420,240,t,8,(g,w,h,k)=>{chrome2(g,w,h,'CD Player',ink);for(let i=0;i<18;i++){const v=0.18+0.8*abs(sin(k*(2.1+noise(i)*2.4)+i))*(0.5+0.5*noise(i+3)),m1=floor(v*10);for(let j=0;j<m1;j++)box(g,18+i*21.4,h-58-j*13,17,10,j>7?redLED:j>5?amber:acid);}
      for(let i=0;i<5;i++)button(g,46+i*52,h-28,46,['|<','>','||','[]','>|'][i],i===1);box(g,300,h-48,104,36,'#0a2a1a');text(g,352,h-20,'0'+floor(k/60)+':'+String(floor(k%60)).padStart(2,'0'),28,acid);g.restore();}),
    dial:(t)=>live('dial',420,250,t,6,(g,w,h,k)=>{chrome2(g,w,h,'Dial-up',grey);for(const x of [70,w-70]){frame(g,x-44,84,88,72,'#d9d1bd');box(g,x-32,95,64,48,x<200?navy:teal);box(g,x-22,156,44,8,'#8f866f');frame(g,x-52,164,104,20,'#d9d1bd');box(g,x-14,112,28,14,cyan);}
      line(g,[[122,122],[w-122,122]],ink,6);for(let i=0;i<5;i++)box(g,126+(w-262)*frac(k*0.5+i/5),114,12,16,i%2?amber:pink);text(g,w/2,214,'33600 bps',34,navy);loadBar(g,60,220,w-120,0.4+0.6*frac(k/9));g.restore();}),
    mines:(t)=>live('mines',360,400,t,3,(g,w,h,k)=>{chrome2(g,w,h,'Mines',grey);box(g,24,66,82,46,ink);text(g,65,102,'010',36,redLED);box(g,w-106,66,82,46,ink);text(g,w-65,102,String(floor(k)%999).padStart(3,'0'),36,redLED);
      frame(g,w/2-24,64,48,48,grey);disc(g,w/2,88,17,'#ffde3a');disc(g,w/2-6,84,2.6,ink);disc(g,w/2+6,84,2.6,ink);g.beginPath();g.arc(w/2,89,8,0.3,PI-0.3);g.strokeStyle=ink;g.lineWidth=2.5;g.stroke();
      const open=(k*1.4)%60;for(let j=0;j<8;j++)for(let i=0;i<9;i++){const n=noise(i*7+j*13),x=20+i*35.4,y=122+j*33,q=i+j*9;if(noise(q+3)*60<open+14){box(g,x,y,34,32,'#b0b0b0');if(n>0.5)text(g,x+17,y+26,String(1+floor(n*6)-2),26,['#0000ff','#008000','#ff0000','#000080','#800000'][floor(n*5)]);}
        else{frame(g,x,y,34,32,grey,white,'#6a6a72',4);if(n<0.16){poly(g,[[x+17,y+6],[x+17,y+18],[x+7,y+12]],'#e01830');box(g,x+16,y+6,3,20,ink);}}}g.restore();}),
    stars:(t)=>live('stars',400,300,t,10,(g,w,h,k)=>{chrome2(g,w,h,'Stars',ink);for(let i=0;i<70;i++){const z=1-frac(k*0.22+noise(i)),a=noise(i+90)*tau,r=26/(z+0.06);const s=1+4*(1-z);box(g,w/2+cos(a)*r*(0.5+noise(i+7)),h/2+24+sin(a)*r*0.7*(0.5+noise(i+7)),s,s,i%6?white:cyan);}g.restore();}),
    note:(t)=>live('note',380,280,t,4,(g,w,h,k)=>{chrome2(g,w,h,'To do.txt');const n=floor((k*3)%80);let m1=n;['save the world','homework','feed the cat','beat level 9'].forEach((s,i)=>{const q=s.slice(0,max(0,m1));m1-=s.length;text(g,22,98+i*46,'- '+q,30,ink,'left');});g.restore();})
  };
  // A window standing in the world: a grey slab, its picture on the front. o: { at (its middle), w, h, yaw, tilt, pic, deep }.
  const win3=(c,P,o)=>{
    const {at:p,w,h,yaw=0,tilt=0,roll=0,pic,deep=26,nu=2,nv=2,a=1}=o,R=rot(tilt,yaw,roll),pt=(x,y,z)=>add(p,app(R,[x,y,z])),L2=worldLight;
    const f=(q,n)=>{const m=dot(app(R,n),sub(P.pos,add(p,app(R,q[0]))));if(m>0)space.face(c,P,q.map(v=>pt(...v)),tint('#c9cbd8','#2b3058',clamp1(0.55-0.5*dot(app(R,n),L2))),'#1a1c3a',2);};
    c.save();c.globalAlpha*=a;const x=w/2,y=h/2,z=deep;
    f([[-x,-y,0],[-x,y,0],[-x,y,z],[-x,-y,z]],[-1,0,0]);f([[x,-y,0],[x,y,0],[x,y,z],[x,-y,z]],[1,0,0]);f([[-x,y,0],[x,y,0],[x,y,z],[-x,y,z]],[0,1,0]);f([[-x,-y,0],[x,-y,0],[x,-y,z],[-x,-y,z]],[0,-1,0]);f([[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[0,0,1]);
    if(dot(app(R,[0,0,-1]),sub(P.pos,p))>0)sheet(c,P,(u,v)=>pt((u-0.5)*w,(0.5-v)*h,-0.5),pic,{nu,nv,back:null});
    c.restore();
  };
  const clamp1=v=>max(0,min(1,v)),worldLight=norm([-0.45,0.8,-0.5]);
  // The light inside the computer: a white desktop sun from the upper left, a pink rim from the arcade's side.
  const lamps=M.lamps({amb:0.42,sky:'#f2fbff',ground:'#6a6fc0',rim:'#ff9fe0',sun:{dir:worldLight,col:'#fff4e2',power:0.78}});
  // The five programs on the desktop, as things: they stand on the taskbar. And Bit, the desktop's little helper
  // (the smiling computer from the club's poster), who watches, cheers, hides and waves.
  const iconMesh=lazy(()=>{
    const bg=M.mats.plastic('#e2dac6'),dk=M.mats.plastic('#b5ab95'),gl=M.mats.paint('#12303a'),yl=M.mats.paint('#ffd358'),rd=M.mats.paint('#e0283c'),bl=M.mats.paint('#2f5fd8'),blk1=M.mats.paint('#23232f'),gn=M.mats.paint('#3fbf7a');
    const pc=M.join(blk(84,18,60,bg,{bevel:4}),at(blk(74,60,44,bg,{bevel:7}),[0,22,0]),M.over(at(blk(56,42,3,gl,{bevel:0}),[0,32,-23]),20),M.over(at(blk(20,5,3,M.mats.glow('#63e5ab'),{bevel:0}),[-12,56,-25]),30));
    const net=M.join(at(M.ball(38,bl,less(14,8),less(8,5)),[0,46,0]),...[0,1].map(i=>M.over(at(M.tube(Array.from({length:LITE?9:17},(_,k)=>[40*cos(k*tau/(LITE?8:16)),0,40*sin(k*tau/(LITE?8:16))]),2.6,4,gn),[0,46,0],i?[PI/2,0.5,0]:[0.1,0,0]),3)),blk(60,10,60,dk,{bevel:3}));
    const crane=M.join(blk(86,70,60,yl,{bevel:5}),M.over(at(blk(70,16,3,blk1,{bevel:0}),[0,30,-31]),20),at(blk(14,30,14,dk,{bevel:2}),[-26,70,0]),at(blk(70,12,14,dk,{bevel:2}),[6,98,0]));
    const stick=M.join(blk(84,28,64,rd,{bevel:8}),at(lath([[0,0],[8,0],[7,44],[0,44]],10,blk1),[-12,26,0]),at(M.ball(17,rd,less(12,7),less(8,5)),[-12,78,0]),at(lath([[0,0],[9,0],[8,8],[0,9]],10,yl),[24,27,-12]),at(lath([[0,0],[9,0],[8,8],[0,9]],10,gn),[24,27,14]));
    const disk1=at(M.block(80,84,12,M.mats.plastic('#283080'),{bevel:0,sides:{front:{tex:pic('floppyUp',90,94,g=>{g.fillStyle='#283080';g.fillRect(0,0,90,94);box(g,22,0,46,30,'#c8ccd4');box(g,46,4,14,22,'#283080');box(g,10,40,70,48,'#f2efe6');box(g,10,40,70,9,'#ff5a8c');})}}}),[0,4,0],[0.12,0,0]);
    return [pc,net,crane,stick,disk1];
  });
  const bitFace=mood=>pic('bit'+mood,120,96,(g,w,h)=>{g.fillStyle='#123036';g.fillRect(0,0,w,h);const e='#7dffb4',w1=mood==='oops';
    for(const d of sides){if(mood==='yay'){line(g,[[60+d*26-10,42],[60+d*26,30],[60+d*26+10,42]],e,7);}else box(g,60+d*26-7,w1?26:28,14,w1?24:20,e);}
    if(w1){ring(g,60,70,8,e,6);}else{g.beginPath();g.arc(60,mood==='yay'?56:58,mood==='yay'?20:16,0.25,PI-0.25);g.strokeStyle=e;g.lineWidth=7;g.stroke();}});
  const bitParts=lazy(()=>{const bg=M.mats.plastic('#e8e0cc'),dk=M.mats.plastic('#b5ab95'),ft=M.mats.paint('#2f5fd8'),mk1=m=>M.join(blk(130,106,90,bg,{bevel:16}),at(blk(90,80,40,dk,{bevel:10}),[0,12,58]),M.over(at(M.block(100,78,4,bg,{bevel:0,sides:{front:{tex:bitFace(m)}}}),[0,16,-46]),60));
    return {happy:mk1('happy'),yay:mk1('yay'),oops:mk1('oops'),foot:blk(38,22,54,ft,{bevel:9}),hand:M.ball(17,ft,less(10,6),less(7,4))};});
  // Bit at p, s times life size (about 150 units tall). hop 0-1, wave 0-1 (raises the hands), mood happy | yay | oops.
  function bit(c,P,p,t,{s=1,yaw=0,mood='happy',hop=0,wave=0,tilt=0}={}){
    const B1=bitParts(),y=hop*abs(sin(t*5.2))*46,R=rot(0,yaw,0),q=v=>add(p,app(R,v),s),sq=1-0.08*hop*max(0,1-y/9),br=sin(t*2.1)*2;
    M.spill(c,P,[p[0],p[1]+1,p[2]],78*s,'#020618',0.5,'source-over');
    for(const d of sides)mdraw(c,P,B1.foot,{at:q([d*34,y*0.9+(hop?0:0),-4]),turn:[0,yaw,0],scale:s},lamps);
    const hands=sides.map(d=>q([d*(84+6*wave),lerp(52+br,128+16*sin(t*9+d),wave)+y,-18]));
    mdraw(c,P,B1[mood],{at:q([0,20+y+br,0]),turn:[tilt,yaw,0.05*sin(t*2.6)*(1+2*hop)],scale:s*sq},lamps);
    for(const h of hands)mdraw(c,P,B1.hand,{at:h,scale:s},lamps);
  }
  // The core casing (part 18), from the kit's modelled robot, closed with a second shell so that it is a whole barrel
  // from every side. core() gives its faces with its middle at p, for one paint() with whatever stands round it.
  const coreM=lazy(()=>{
    const rg=M.robotRig([18]),bone=Object.keys(rg.bones)[0],one=rg.bones[bone],Mesh=M.join(one,M.move(one,{turn:[0,PI,0]}));
    const mid=[0,1,2].map(i=>{const q=Mesh.V.map(v=>v[i]);return (min(...q)+max(...q))/2;});return {bone,Mesh,mid,look:M.robotLook({steel:M.mats.metal('#9aa7b8',{metal:0.28,spec:1.1,gloss:30}),dark:M.mats.plastic('#43526a',{spec:0.5}),seam:M.mats.matte('#1a2030')})};});
  const mul3=(a,b)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]));
  function core(c,P,p,R,s,a=1,box=seen2){const m1=coreM();return a>0?facesOf(c,P,m1.Mesh,{at:sub(p,app(R,m1.mid).map(v=>v*s)),R,scale:s},lamps,{look:m1.look,alpha:a,lean:box}):[];}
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
    const screen=t<8.6?null:screenFrame(g=>{if(t<14.4)boot(g,t-8.6);else{box(g,-400,-300,800,600,teal);showStill(g,false);pointer(g,60*sin(t),40,1);}});
    roomShot(b,c,X,Y,P,mood,screen,keyAt(t,P0,o.from));
  }
  // The desktop as a place. Seen straight on it lines up with the flat one on the monitor; then the windows part in depth,
  // the board shows below and the programs stand on the taskbar as things. tt runs on the arcade's own clock.
  const tall=(X,Y)=>Y>X;
  const spotsOf=(X,Y)=>tall(X,Y)?[ // name, x, y, z, w, h, yaw, tilt
    ['chat',-262,690,260,430,520,0.14,-0.05],['defrag',262,810,420,440,346,-0.2,-0.06],['stars',250,1010,900,400,300,-0.1,0],['sound',290,560,150,330,190,-0.12,-0.03],
    ['mines',-300,-560,170,330,366,0.2,0.05],['dial',240,-540,260,420,250,-0.16,0.05]]
   :[['chat',-X*0.79,80,240,400,484,0.3,0],['mines',-X*0.98,-190,620,360,400,0.3,0.04],['defrag',X*0.82,215,330,440,346,-0.3,-0.04],['sound',X*0.76,-40,120,340,196,-0.28,0],['dial',X*0.98,-250,560,420,250,-0.3,0.05],['stars',-X*0.9,420,1100,400,300,0.2,0],['note',X*0.72,560,1300,380,280,-0.1,0]];
  const HITS=[1.05,1.99,2.99];
  function jolt(tt){ // how hard the desktop is still shaking from the last blow in the arcade
    let v=0;for(let n=0;n<5;n++)for(const [i,h] of HITS.entries()){const u=tt-14-4*n-h;if(u>0&&u<0.9)v+=(i===2?1:0.5)*Math.exp(-5*u)*sin(u*26);}return v;}
  const strikeOf=tt=>{const u=(tt-14)%4;return tt>14&&tt<34?gate(u,2.7,2.95,3.3,3.8):0;},fighterOf=tt=>[1,2,3,4,0][max(0,min(4,floor((tt-14)/4)))];
  function deskWindows(c,X,Y,P,tt,topple=0){
    const J=jolt(tt),spots=spotsOf(X,Y),tb=-(Y-66);
    const list=spots.map((s,i)=>({s,i})).sort((a,b)=>b.s[3]-a.s[3]);
    for(const {s:[name,x,y,z,w,h,yaw,tilt],i} of list){
      const open=ease(rise(tt,8.6+i*0.3,9.6+i*0.3)),turn1=max(0,min(4,(tt-14)/4)),fall=ease(rise(topple,i*0.09,0.55+i*0.09));
      if(open<=0||fall>=1)continue;
      const roll=J*0.05*(i%2?1:-1)+0.035*floor(turn1)*sin(i*2.1+1)+fall*(i%2?1.1:-0.9);
      win3(c,P,{at:[x*lerp(0.7,1,open)+12*J*sin(i),y+26*J*cos(i*2)+8*sin(tt*0.7+i)-fall*fall*1500,z+fall*300],w:w*lerp(0.2,1,open),h:h*lerp(0.2,1,open),yaw,tilt:tilt-fall*1.4,roll,a:rise(open,0,0.4),nu:LITE?1:2,nv:LITE?2:3,pic:APPS[name](tt,{who:tt>14&&tt<34?fighterOf(tt):floor(tt/3)%5})});
    }
    // the taskbar, with the programs standing on it
    const low=topple*900,L=X+420,y0=tb-low,f=(q,col)=>space.face(c,P,q,col);if(topple>=1)return;
    f([[-L,y0,0],[L,y0,0],[L,y0,190],[-L,y0,190]],'#cdd2e0');f([[-L,y0,0],[L,y0,0],[L,y0-90,0],[-L,y0-90,0]],grey);space.seg(c,P,[-L,y0,0],[L,y0,0],white,5);
    plane(c,P,()=>{const y1=-y0;frame(c,-X+8,y1+9,151,48,'#cfd0d3');text(c,-X+83,y1+43,'▶ START',25,ink);frame(c,-X+172,y1+9,min(360,X*0.7),48,'#b4b8c6',ink,white,3);text(c,-X+186,y1+42,'INET Arcade',24,ink,'left');frame(c,X-150,y1+9,142,48,'#cfd0d3',ink,white,3);text(c,X-79,y1+43,'19:57',25,ink);});
    const step=tall(X,Y)?128:150,x0=-X+92,pick=gate(tt,10,10.2,11.4,12);
    iconMesh().forEach((Mesh,i)=>{const hop=(i===3?pick*46:0)+max(0,J*(i%2?20:26)),x=x0+i*step;M.spill(c,P,[x,y0+1,92],60,'#0a1030',0.5,'source-over');mdraw(c,P,Mesh,{at:[x,y0+hop,92],turn:[0,0.35*sin(tt*0.8+i)-0.15,J*0.1],scale:tall(X,Y)?1.02:1.1},lamps);if(i===3&&pick){const q=P.proj([x,y0+60,92]);if(q)ring(c,q[0],q[1],78+18*pick,rgba('#ffffff',pick),5);}});
    const st=strikeOf(tt),mood=tt<14?'happy':tt>33.9?'oops':st>0.2?'yay':tt>14&&((tt-14)%4)>1.7&&((tt-14)%4)<2.6?'oops':'happy',bx=tall(X,Y)?X-160:X-300;
    if(tt<12||mood!=='oops'||true)bit(c,P,[bx,y0,96],tt,{s:tall(X,Y)?1.25:1.05,yaw:-0.35+0.2*sin(tt*0.6),mood,hop:st>0.2?1:0,wave:max(st,gate(tt,8.8,9.6,12,13)*(bx>0?1:0)),tilt:mood==='oops'?0.16:0});
  }
  // Draws on the plane z = 0 in stage units, wherever the (level) camera has moved to.
  function plane(c,P,draw){const o=P.proj([0,0,0]);if(!o)return;c.save();c.translate(o[0],o[1]);c.scale(P.f/o[2],P.f/o[2]);draw();c.restore();}
  function deskWorld(b,c,X,Y,tt){
    look2(b,X,Y);
    const env=gate(tt,9.5,13,30.5,33.8),st=strikeOf(tt),J=jolt(tt),dz=lerp(-30,0,rise(tt,31,33.8))+env*(20*sin(tt*0.31)-50)+60*st*env;
    const P=space.camera([env*70*sin((tt-9)*0.36)+J*9,env*34*sin((tt-9)*0.27)+J*7,-1000+dz],0,0,0,{f:1000});
    backdrop(b,X,Y,P,tt-60);deskWindows(b,X,Y,P,tt);
    const w=0.08+0.92*rise(tt,11,12);
    if(tt>11)for(const [q,n] of [[[[-1,-1],[-1,1]],0],[[[1,-1],[1,1]],0],[[[-1,1],[1,1]],1],[[[-1,-1],[1,-1]],1]]){const v=(p,z)=>[p[0]*446*w,(p[1]>0?391:-372)*w,z];space.face(b,P,[v(q[0],0),v(q[1],0),v(q[1],70),v(q[0],70)],n?'#eef0f6':'#6c7490','#1a1c3a',2);}
    const step=tall(X,Y)?128:150;
    plane(b,P,()=>game(b,X,Y,tt,{x:-X+92+3*step-6,y:Y-66-70}));
    // the hard blows come out of the arcade's window
    if(tt>14&&tt<34){const u=(tt-14)%4,id=fighterOf(tt);plane(c,P,()=>pixels(c,190,64,phase(u,2.95,3.95),team[id],470));}
  }
  // The same desktop as a picture, for the monitor in the room: painted once.
  const deskStill=calm=>asset('deskStill'+calm,()=>texture(LITE?512:800,LITE?384:600,(g,w)=>{const k=w/1000;g.translate(w/2,w*0.375);g.scale(k,k);const P=space.camera([0,0,-1000],0,0,0,{f:1000});backdrop(g,500,375,P,-52);deskWindows(g,560,376,P,calm?12.6:8.2);}));
  // Pictures and models for later scenes, made one at a time while the room is on screen, so none of them stalls a cut.
  const warm=[...many(5,i=>()=>stagePic(i)),...many(4,i=>()=>towerPic(i)),...many(3,i=>()=>cloudPic(i)),...many(3,i=>()=>stormPic(i)),...many(3,i=>()=>application(i)),...many(8,i=>()=>floorPic(i)),()=>iconMesh(),()=>bitParts(),()=>propMesh(),()=>capMesh(),()=>boardPlan(),()=>darkSheet(),
    ...many(4,i=>()=>cardFace(i)),...many(6,j=>()=>Array.from(new Set(errorLines.join('')+'0E1F4C9ARO')).slice(j*12,j*12+12).forEach(ch=>{glyph(ch,white);glyph(ch,pink);})),()=>deskStill(false),()=>deskStill(true)];
  let warmed=0;const warmUp=t=>{const due=floor((t-1.2)*3.2);if(warmed<warm.length&&warmed<due){warm[warmed++]();}};
  const showStill=(g,calm)=>g.drawImage(deskStill(calm),-400,-300,800,600);
  function act1(b,c,t,X,Y,o={}){
    if(t<16.9){warmUp(t);opening(b,c,t,X,Y,o);}
    const tt=t-LATE;
    if(t>15.9)alpha(b,rise(t,15.9,16.8),()=>{
      if(tt<34)deskWorld(b,c,X,Y,tt);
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
        box(c,143,124,899,740,'#ffffff');
        // somebody's drawing: hills, a sun, a house, and a robot that stands taller than both
        box(c,143,124,899,420,'#aee4ff');disc(c,900,240,74,'#ffd23a');for(let i=0;i<12;i++)line(c,[polar(900,240,i*tau/12,92),polar(900,240,i*tau/12,126)],'#ffb02a',9);
        for(const [x,y,r] of [[300,210,44],[356,196,56],[416,214,40],[640,300,34],[686,290,44]])disc(c,x,y,r,white);
        c.beginPath();c.ellipse(380,760,420,260,0,PI,tau);c.fillStyle='#7ed06a';c.fill();c.beginPath();c.ellipse(860,780,360,230,0,PI,tau);c.fillStyle='#58b45a';c.fill();box(c,143,740,899,124,'#58b45a');
        box(c,770,560,170,150,'#ffe9b8');poly(c,[[748,562],[962,562],[855,470]],'#e0483a');box(c,830,630,52,80,'#8a5a32');box(c,786,588,40,36,'#7ec8ff');
        for(const [x,y,w,h,k] of [[410,430,170,150,'#e0383a'],[440,340,110,84,'#368fff'],[340,440,62,140,'#ffca40'],[588,440,62,140,'#ffca40'],[420,584,66,150,'#46507a'],[504,584,66,150,'#46507a'],[400,730,96,34,'#e0383a'],[494,730,96,34,'#e0383a']])frame(c,x,y,w,h,k,'#ffffff88',ink,7);
        box(c,458,366,74,22,ink);box(c,466,370,22,14,cyan);box(c,502,370,22,14,cyan);poly(c,[[495,340],[470,306],[520,306]],'#ffca40');poly(c,[[456,470],[534,470],[495,540]],white);
        for(let j=0;j<18;j++)box(c,144+j*49,124,1.5,740,'#5a7a9044');for(let j=0;j<15;j++)box(c,143,124+j*49,899,1.5,'#5a7a9044');
      }else if(id===1){
        for(let i=0;i<7;i++){
          frame(c,52+i*143,156,115,161,i===0?navy:'#076032');
          text(c,111+i*143,267,'♠♥♦♣'[i%4],73,'#66b09a');
        }
        for(let i=0;i<7;i++)for(let j=0;j<=i;j++){const x=52+i*143,y=360+j*42,up=j===i;frame(c,x,y,115,161,up?white:'#2c3aa8',up?'#d8d8e0':'#7f8cf0',ink,4);
          if(up){const k=(i*3)%4;text(c,x+24,y+40,'A2579JQ'[i],34,k%2?'#ce1426':ink);text(c,x+58,y+118,'♣♥♠♦'[k],72,k%2?'#ce1426':ink);}else for(let n=0;n<4;n++)box(c,x+14+n*24,y+14,12,133,'#5a68d8');}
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
  // The ground of this world is the computer's own board: chips, capacitors, and copper that carries small lights about.
  const BOARD=-513;
  const boardPlan=lazy(()=>{
    const chips=[],traces=[],caps=[];
    for(let i=0;i<34;i++){const side=i%2?1:-1,z=-900+i*330,x=side*(260+noise(i*3)*2600),big=noise(i+60)>0.75,w=big?620:250+260*noise(i+5),d=big?620:180+200*noise(i+8);chips.push({x,z,w,d,h:big?120:60+40*noise(i+2),big,legs:floor(w/46)});
      const n=3+floor(noise(i+21)*4),dir=noise(i+33)>0.5?1:-1;
      for(let k=0;k<n;k++){const x0=x+(k-n/2)*46,z0=z+d/2,l1=140+k*44,j1=260+300*noise(i+71),l2=500+700*noise(i+81);traces.push([[x0,z0],[x0,z0+l1],[x0+dir*j1,z0+l1+j1],[x0+dir*j1,z0+l1+j1+l2]]);}
      for(let k=0;k<n-1;k++){const z0=z+(k-n/2)*46,x0=x-side*w/2,l1=120+k*46;traces.push([[x0,z0],[x0-side*l1,z0],[x0-side*(l1+200),z0-200],[x0-side*(l1+200),z0-200-500*noise(i+k)]]);}}
    for(let i=0;i<22;i++)caps.push({x:(i%2?1:-1)*(380+noise(i+300)*2300),z:-600+i*500,r:44+46*noise(i+310),h:170+160*noise(i+320),k:i%3});
    return {chips:LITE?chips.filter((q,i)=>q.big||i%3):chips,traces:LITE?traces.filter((q,i)=>i%2):traces,caps:LITE?caps.filter((q,i)=>i%2):caps};
  });
  const chipM=lazy(()=>({chip:M.mats.plastic('#1d2433',{spec:0.5}),big:M.mats.metal('#aab4c4',{metal:0.5}),slot:M.mats.plastic('#e8e0cc')}));
  const capMesh=lazy(()=>['#2f5fd8','#23232f','#c8743a'].map(k=>M.join(lath([[0,0],[1,0],[1,1.9],[0.9,2],[0,2]],12,M.mats.paint(k)),lath([[0,2],[0.84,2.02],[0,2.03]],12,M.mats.metal('#d4dae4')))));
  const cloudPic=i=>asset('cloud'+i,()=>texture(120,48,(g,w,h)=>{ // clouds in whole pixels
    for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){let v=0;for(let k=0;k<7;k++){const a=(x-14-k*15)/(13+9*noise(i*9+k)),b=(y-h*0.72+13*sin(k*0.55))/(9+10*noise(i*9+k+4));v=max(v,1-a*a-b*b);}if(y>h*0.74)v=0;if(v>0.02)box(g,x,y,4,4,v>0.42&&y<h*0.52?'#ffffff':(v>0.24||(x+y)%8)?'#c8f4f8':'#8adfe6');}}));
  // A chrome ball mirrors the sky above and the board below, bent round its middle.
  function chromeBall(c,P,at1,r,hue){
    const v=P.view(at1);if(v[2]<r+120)return;const [x,y]=P.screen(v),q=r*P.f/v[2];if(q<3)return;
    c.save();c.beginPath();c.arc(x,y,q,0,tau);c.clip();const g=c.createLinearGradient(x,y-q,x,y+q),k=u=>hue?tint(u,hue,0.42):u;
    for(const [o,col] of [[0,'#0c2a86'],[0.3,'#2f9fd0'],[0.47,'#eafffb'],[0.5,'#ffffff'],[0.515,'#04343c'],[0.7,'#0c7c7a'],[1,'#8ff0dc']])g.addColorStop(o,k(col));
    c.fillStyle=g;c.fillRect(x-q,y-q,2*q,2*q);c.lineWidth=max(1,q*0.03);c.strokeStyle='#7ff0c8aa';for(const u of [-0.6,-0.25,0.25,0.6]){c.beginPath();c.moveTo(x+u*q*0.25,y+q*0.03);c.quadraticCurveTo(x+u*q,y+q*0.4,x+u*q*1.15,y+q);c.stroke();}
    c.beginPath();c.ellipse(x,y+q*0.03,q*1.1,q*0.09,0,0,PI);c.fillStyle=k('#04343c');c.fill();
    const h=c.createRadialGradient(x-q*0.36,y-q*0.46,0,x-q*0.36,y-q*0.46,q*0.34);h.addColorStop(0,'#ffffff');h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.fillRect(x-q,y-q,2*q,2*q);
    const e=c.createRadialGradient(x,y,q*0.72,x,y,q);e.addColorStop(0,'rgba(4,10,50,0)');e.addColorStop(1,'rgba(4,10,50,.5)');c.fillStyle=e;c.fillRect(x-q,y-q,2*q,2*q);c.restore();
  }
  const towerPic=j=>asset('tower'+j,()=>texture(275,710,(g,w,h)=>{
    const col=['#0f2f7a','#0b6a72','#3a2378','#123c50'][j];frame(g,0,0,w,h,grey,white,ink,5);box(g,8,8,w-16,30,navy);text(g,18,31,['REPORT','PHOTOS','C:\\','STATS'][j],22,white,'left');for(let i=0;i<3;i++)frame(g,w-34-i*26,12,21,21,grey,white,ink,2);
    box(g,10,44,w-20,h-56,j===2?'#0a0f24':'#f6f8fb');
    for(let k=0;k<7;k++){const y=54+k*92;
      if(j===0){for(let i=0;i<4;i++)box(g,20,y+i*19,150+80*noise(k*4+i),10,i?'#9aa6c0':col);}
      if(j===1){for(let i=0;i<2;i++){const x=20+i*120;frame(g,x,y,112,80,['#7ec8ff','#ffb36a','#8ae0a0','#c9a5ff'][(k+i*2)%4],white,ink,3);disc(g,x+80,y+26,11,'#fff6c0');poly(g,[[x+4,y+76],[x+40,y+36],[x+70,y+60],[x+90,y+46],[x+108,y+76]],['#2f7a4a','#7a3a5a'][(k+i)%2]);}}
      if(j===2){for(let i=0;i<5;i++)box(g,20+12*(i%3),y+i*17,40+150*noise(k*5+i),7,i%4?'#63e5ab':amber);}
      if(j===3){for(let i=0;i<8;i++){const v=16+58*noise(k*8+i);box(g,20+i*29,y+78-v,21,v,[...team,cyan][(k+i)%6]);}box(g,18,y+79,236,3,ink);}
    }}));
  function boardGround(c,X,Y,P,t){
    const pl=boardPlan(),Q=(x,z)=>P.view([x,BOARD,z]),hz=clampY(P.horizon,Y);
    space.face(c,P,[[-14000,BOARD,P.pos[2]-900],[14000,BOARD,P.pos[2]-900],[14000,BOARD,P.pos[2]+15000],[-14000,BOARD,P.pos[2]+15000]],()=>fade(c,0,hz,0,Y,'#0fb0a6','#0a6f72','#063f4e'));
    const lines=[new Path2D(),new Path2D(),new Path2D()],pads=new Path2D();
    for(const tr of pl.traces){let q=null;for(const [x,z] of tr){const v=Q(x,z),s=v[2]>40&&v[2]<7000?P.screen(v):null;if(s&&q&&abs(s[0])<X*3){const l=lines[v[2]<1100?0:v[2]<2600?1:2];l.moveTo(q[0],q[1]);l.lineTo(s[0],s[1]);}q=s;}
      const e=tr[3],v=Q(...e);if(v[2]>60&&v[2]<4200){const s=P.screen(v),r=26*P.f/v[2];if(abs(s[0])<X+40){pads.moveTo(s[0]+r,s[1]);pads.ellipse(s[0],s[1],r,r*0.45,0,0,tau);}}}
    c.lineCap='butt';['#7ff0c8','#5fe6c4','#4fd8c0'].forEach((k,i)=>{c.strokeStyle=k+['cc','aa','77'][i];c.lineWidth=[9,4.5,2][i];c.stroke(lines[i]);});c.fillStyle='#ffd98acc';c.fill(pads);
    // small lights on their way through the copper
    for(let i=0;i<(LITE?18:34);i++){const tr=pl.traces[floor(noise(i+500)*pl.traces.length)],u=frac(t*(0.12+0.1*noise(i+510))+noise(i+520))*3,k=min(2,floor(u)),x=lerp(tr[k][0],tr[k+1][0],u-k),z=lerp(tr[k][1],tr[k+1][1],u-k),v=Q(x,z);if(v[2]<90||v[2]>5200)continue;const s=P.screen(v),r=P.f/v[2];glow(c,s[0],s[1],120*r,i%3?'#d6fff0':amber,0.85);disc(c,s[0],s[1],max(1.5,13*r),'#ffffff');}
  }
  const clampY=(v,Y)=>max(-Y*3,min(Y*3-1,v||0));
  function boardParts(c,X,P,t,B){ // what stands on the board, far to near
    const pl=boardPlan(),m1=chipM(),items=[];
    for(const q of pl.chips){const v=P.view([q.x,BOARD,q.z]);if(v[2]<q.d||v[2]>6200||abs(v[0])*P.f/v[2]>X+q.w*P.f/v[2])continue;items.push({d:v[2],draw:()=>{
      const legs=new Path2D();if(v[2]<3000){for(let i=0;i<q.legs;i++)for(const d of sides){const x=q.x+(i-(q.legs-1)/2)*46,a=P.proj([x,BOARD+q.h*0.6,q.z+d*q.d/2]),b=P.proj([x,BOARD,q.z+d*(q.d/2+34)]);if(a&&b){legs.moveTo(a[0],a[1]);legs.lineTo(b[0],b[1]);}}c.strokeStyle='#dfe8f0';c.lineWidth=max(1,16*P.f/v[2]);c.stroke(legs);}
      M.crate(c,P,{x0:q.x-q.w/2,x1:q.x+q.w/2,z0:q.z-q.d/2,z1:q.z+q.d/2,y0:BOARD+14,y1:BOARD+q.h},q.big?m1.big:m1.chip,B);
      if(q.big&&v[2]<4000)for(let i=1;i<9;i++)space.seg(c,P,[q.x-q.w/2+i*q.w/9,BOARD+q.h+1,q.z-q.d/2],[q.x-q.w/2+i*q.w/9,BOARD+q.h+1,q.z+q.d/2],'#5a6478',5);
      else if(v[2]<2600){const o=P.proj([q.x-q.w*0.36,BOARD+q.h+1,q.z-q.d*0.3]);if(o){c.beginPath();c.ellipse(o[0],o[1],14*P.f/o[2],7*P.f/o[2],0,0,tau);c.fillStyle='#8a96ac';c.fill();}space.face(c,P,[[q.x-q.w*0.24,BOARD+q.h+1,q.z-q.d*0.08],[q.x+q.w*0.3,BOARD+q.h+1,q.z-q.d*0.08],[q.x+q.w*0.3,BOARD+q.h+1,q.z+q.d*0.1],[q.x-q.w*0.24,BOARD+q.h+1,q.z+q.d*0.1]],'#76829a');}
    }});}
    for(const q of pl.caps){const v=P.view([q.x,BOARD,q.z]);if(v[2]<140||v[2]>4600||abs(v[0])*P.f/v[2]>X+80)continue;items.push({d:v[2],draw:()=>mdraw(c,P,M.warp(capMesh()[q.k],(x,y,z)=>[x*q.r,y*q.h/2,z*q.r]),{at:[q.x,BOARD,q.z]},lamps,{beams:B})});}
    paint(items);
  }
  function skyOf(c,X,Y,P,t){
    const hz=clampY(P.horizon,Y);box(c,-X,-Y,2*X,2*Y,fade(c,0,min(-Y,hz-900),0,hz+4,'#0a1560','#0a5aa0','#14a8b4','#8ff0e6'));
    glow(c,0,hz,1284,'#c8fff4',0.35);
    c.save();c.imageSmoothingEnabled=false;
    for(let i=0;i<9;i++){const s=space.farPoint(P,(i-4)*0.36+0.012*t+0.1*noise(i),0.07+0.4*noise(i+3));if(!s)continue;const w=(240+260*noise(i+6))*P.f/767;c.globalAlpha=0.5+0.4*noise(i);c.drawImage(cloudPic(i%3),s[0]-w/2,s[1]-w*0.2,w,w*0.4);}
    c.restore();
  }
  function backdrop(c,X,Y,P,t){
    const B=beams(lamps,P.pos);
    skyOf(c,X,Y,P,t);boardGround(c,X,Y,P,t);boardParts(c,X,P,t,B);
    // chrome balls, as every demo of the time had to have
    for(const [i,x,y,z,r] of [[0,-620,640,3300,150],[1,760,520,2100,96],[0,540,900,5200,210],[1,-900,760,6400,190]])chromeBall(c,P,[x,y+40*sin(t*0.5+z),z],r,i?'#ff5fb8':null);
    // Banks of windows stand along both sides, and the raised taskbar rails give the moving camera landmarks even while
    // the floor is missing. Small files ride the rails.
    for(let j=15;j>=0;j--)for(const d of sides){
      const z=j*576-755,x=d*(1266+noise(j+d)*559),y=268+784*noise(j*4+d+2);
      if(P.view([x,y,z])[2]>=412){
        const far=P.view([x,y,z])[2]>3000,q=[x,y-1420,z],e=(a,b,z1)=>[x+a,y-b,z1];
        space.face(c,P,[e(0,0,z),e(70*d,0,z),e(70*d,1420,z),e(0,1420,z)],'#d8dbe6','#1a1c3a',2);
        for(let k=0;k<(far?0:9);k++)space.face(c,P,[e(14*d,90+k*140,z-1),e(56*d,90+k*140,z-1),e(56*d,170+k*140,z-1),e(14*d,170+k*140,z-1)],(floor(t*0.7+k*3+j)%4)?navy:cyan);
        space.face(c,P,[e(0,0,z),e(0,0,z+550),e(70*d,0,z+550),e(70*d,0,z)],white);
        sheet(c,P,(u,v)=>[x,y-1420*v,z+550*(d>0?1-u:u)],towerPic((j+(d>0?2:0))%4),{nu:far?LITE?1:2:LITE?3:5,nv:1,back:null});
      }
      const r=d*612;
      for(const [y,col] of [[-54,white],[-126,grey],[-149,ink]]){
        space.face(c,P,[[r,y,z],[r+188*d,y,z],[r+188*d,y,z+576],[r,y,z+576]],col);
        space.face(c,P,[[r,y,z],[r,y-24,z],[r,y-24,z+576],[r,y,z+576]],col);
      }
      if(z-P.pos[2]<3600)for(let n=0;n<5;n++){
        const a=z+n*115;
        space.face(c,P,[[r+17*d,-51,a],[r+168*d,-51,a],[r+168*d,-51,a+91],[r+17*d,-51,a+91]],(n+j)%4?navy:'#2a50c0');
      }
      const tz=z+576*frac(t*0.16*(d>0?1:-1)+noise(j+d*3)),v=P.view([r+90*d,0,tz]);
      if(v[2]>200&&v[2]<4200&&noise(j*5+d)>0.25)M.crate(c,P,{x0:r+90*d-52,x1:r+90*d+52,z0:tz-66,z1:tz+66,y0:-50,y1:26},fileM(j),B);
    }
  }
  const fileM=j=>asset('fileM'+j%5,()=>M.mats.paint(['#ffd358','#f4f6fb','#ff7fc8','#63e5ab','#ffb04a'][j%5]));
  // Nothing under the team goes away by itself. Once the last of them has left a program, the glitch hits the × of its
  // window: the window breaks up from that corner, swings down on its far edge and drops off the desktop with everything
  // that stood on it. SHUT: the middle of the window, the hinge, the moment, where its × stands (Claude, 2026-12-25).
  const SHUT={0:[535,8.5,150],1620:[2170,27.2,230],2720:[3270,38.3,170]};
  function shutOf(z,t){
    const s=SHUT[z];if(!s)return null;
    const [hinge,at]=s,u=t-at;
    if(u<=0)return {at,hinge,rot:0,gone:false,mess:0,put:p=>p};
    const rot=1.45*rise(u,0.55,1.5)+0.1*sin(u*9)*gate(u,1.3,1.5,1.7,2.1),drop=u>1.15?1150*(u-1.15)**2+1300*(u-1.15)**3:0,cs=cos(rot),sn=sin(rot),J=9*sin(u*34)*gate(u,0,0.1,0.35,0.7);
    return {at,hinge,rot,gone:drop>26000,mess:rise(u,0,1.1),put:p=>{const d=p[2]-hinge;return [p[0]+J,p[1]*cs+d*sn-drop,hinge+d*cs-p[1]*sn];}};
  }
  // Broken picture: blocks of the wrong colour that spread over a window from the point (u0, v0) of it. They stay where they
  // are and only grow, so nothing flickers.
  function mess(c,P,on,amt,u0,v0,n=46,reach=1.2){
    if(amt<=0)return;
    for(let i=0;i<n;i++){
      const u=noise(i*3.7+1),v=noise(i*5.1+2),k=rise(amt*reach*1.25-Math.hypot(u-u0,v-v0),0,0.2);if(k<=0)continue;
      const w=(0.05+0.13*noise(i+40))*k,h=(0.012+0.026*noise(i+80))*k,a=max(0.01,u-w/2),b=min(0.99,u+w/2),d=max(0.07,v-h),e=min(0.99,v+h);
      space.face(c,P,[on(a,d),on(b,d),on(b,e),on(a,e)],[pink,'#1a0630',cyan,'#7a1b6c',pink,'#2b0b4a'][i%6]);
    }
  }
  // A window lying under the camera. The kit leaves out every square of a sheet with a corner behind the camera, which took
  // bites out of the near edge, so those squares are drawn again four times as fine.
  function floorSheet(c,P,top,pic,nu,nv){
    M.sheet(c,P,top,pic,{nu,nv});
    const ahead=many((nu+1)*(nv+1),i=>P.view(top((i%(nu+1))/nu,floor(i/(nu+1))/nv))[2]>P.near),at=(i,j)=>ahead[j*(nu+1)+i];
    if(ahead.every(Boolean)||!ahead.some(Boolean))return;
    const k=4,bad=(i,j)=>i>=0&&j>=0&&i<nu&&j<nv&&!(at(i,j)&&at(i+1,j)&&at(i,j+1)&&at(i+1,j+1)),behind=[P.pos[0],P.pos[1],P.pos[2]-1e4];
    M.sheet(c,P,(u,v)=>{
      const a=Math.round(u*nu*k)/k,b=Math.round(v*nv*k)/k,i=floor(a),j=floor(b);
      return bad(i,j)||a===i&&bad(i-1,j)||b===j&&bad(i,j-1)||a===i&&b===j&&bad(i-1,j-1)?top(u,v):behind;
    },pic,{nu:nu*k,nv:nv*k});
  }
  function deck(c,P,id,z,t){
    const shut=shutOf(z,t),put=shut?shut.put:p=>p;
    if(shut?.gone||P.pos[2]>z+591+(shut?.rot?900:0))return;
    const top=(u,v)=>put([(u-0.5)*1200,0,z+(0.5-v)*1100]);
    for(const d of sides){
      const x=d*600,h=z+550*d;
      space.face(c,P,[[x,0,z+550],[x,-59,z+550],[x,-59,z-550],[x,0,z-550]].map(put),'#656186',ink,3);
      space.face(c,P,[[-600,0,h],[600,0,h],[600,-59,h],[-600,-59,h]].map(put),'#2b3058',white,2);
    }
    // A far deck needs fewer pieces: it is a few hundred pixels across.
    const far=shut?.rot?Math.hypot(...top(0.5,0.5).map((v,i)=>v-P.pos[i])):z-P.pos[2];
    if(far>2400)M.sheet(c,P,top,application(id),far>4200?{nu:2,nv:4}:{nu:3,nv:6});else floorSheet(c,P,top,application(id),LITE?4:8,LITE?10:20);
    if(shut&&far<6000)mess(c,P,top,shut.mess,0.97,0.03);
  }
  // The shot that shuts a window: its × stands up in the corner, the glitch's bolt pushes it in.
  function shots(c,P,t,enemy,queue){
    for(const z of [0,1620,2720]){
      const [hinge,at,x]=SHUT[z],u=t-at,k=gate(u,-1.6,-1.1,0.7,1);if(k<=0)continue;
      const p=shutOf(z,t).put([x,70,hinge-40]),q=P.proj(p);if(!q||q[2]<120)continue;
      const s=k*min(2.4,2.6*P.f/q[2]),down=u>0;
      queue.push({d:space.depthKey(P,p),draw:()=>{
        pose(c,q[0],q[1],s);frame(c,-34,-30,68,60,down?'#ff4f9a':grey,down?ink:white,down?white:ink,5);text(c,down?3:0,17,'×',58,down?white:ink);c.restore();
        pixels(c,q[0],q[1],phase(u,0,0.9),pink,150*s);
      }});
      const reach=gate(u,-0.65,0,0.3,0.75);
      if(reach)queue.push({d:space.depthKey(P,p)-1,draw:()=>cableTo(c,P,[enemy[0],enemy[1]+150,enemy[2]],p,reach,-120,1.5)});
    }
  }
  // Things of the trade on each application: a joystick and buttons on the arcade's deck, paint pots and brushes on Paint,
  // decks of cards on Solitaire, a bin and stacked trays on Explorer.
  const propMesh=lazy(()=>{
    const red=M.mats.paint('#e0283c'),blk1=M.mats.paint('#262633'),ch=M.mats.metal('#dfe5ee'),wd=M.mats.paint('#d89a4a'),n=less(18,9);
    const pot=k=>M.join(lath([[0,0],[78,0],[84,8],[84,150],[90,158],[84,164],[76,160],[76,140],[0,140]],n,q=>q>=6?M.mats.paint(k,{spec:1}):q>3?ch:ch),...[0,1,2,3,4].map(i=>M.move(M.ball(14,M.mats.paint(k),less(9,6),less(8,5)),{at:[82*cos(i*1.3),146-14*noise(i),82*sin(i*1.3)],scale:[1,1.9+1.6*noise(i),1]})));
    const brush=k=>M.join(lath([[0,0],[10,8],[14,120],[22,210],[20,250]],10,wd),at(lath([[20,0],[26,6],[26,64],[20,70]],12,ch),[0,248,0]),at(lath([[24,0],[34,40],[24,96],[0,128]],12,M.mats.paint(k)),[0,314,0]));
    const stick=M.join(lath([[0,0],[64,0],[64,16],[44,30],[0,30]],n,blk1,{hard:true}),at(lath([[0,0],[13,0],[12,130],[0,130]],10,ch),[0,20,0]),at(M.ball(46,red,n,less(12,6)),[0,180,0]));
    const btn=k=>M.join(lath([[0,0],[58,0],[58,14],[48,20],[0,20]],n,blk1),lath([[44,18],[44,36],[34,46],[0,48]],n,M.mats.paint(k)));
    const back=pic('cardBack',171,244,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);box(g,10,10,w-20,h-20,'#2c3aa8');for(let j=0;j<14;j++)for(let i=0;i<9;i++)poly(g,[[19+i*17,16+j*16],[26+i*17,24+j*16],[19+i*17,32+j*16],[12+i*17,24+j*16]],(i+j)%2?'#7f8cf0':'#ff7fc8');});
    const cards=h=>M.block(171,h,244,M.mats.matte('#f2efe6'),{bevel:0,sides:{top:{tex:back}}});
    const bin=M.join(lath([[0,0],[86,0],[118,230],[126,236],[118,240],[108,232],[80,12],[0,12]],n,M.mats.paint('#7fc8d8')),...[0,1,2,3,4,5].map(i=>at(M.ball(44,M.mats.matte('#fbf8ee'),less(7,5),less(5,4)),[52*cos(i*2.4),206+18*noise(i),52*sin(i*2.4)])));
    const tray=M.join(...[0,1,2].flatMap(i=>[at(blk(250,10,190,blk1,{bevel:0}),[0,i*74,0]),at(blk(10,60,190,blk1,{bevel:0}),[-125,i*74,0]),at(blk(10,60,190,blk1,{bevel:0}),[125,i*74,0]),at(M.block(220,24+20*noise(i),170,M.mats.matte(['#fbf8ee','#ffe9a0','#d8ecff'][i]),{bevel:0}),[4,i*74+10,-8])]));
    return {pots:['#ff3949','#368fff','#ffca40','#ff69b9'].map(pot),brush:['#ff3949','#63e5ab'].map(brush),stick,btns:['#ffca40','#368fff','#63e5ab'].map(btn),cards:[cards(60),cards(130)],bin,tray};
  });
  function deckProps(c,X,P,t,queue){
    const m1=propMesh(),B=beams(lamps,P.pos),put=(Mesh,at,turn,scale=1)=>{
      // Each thing rides on the window it stands on, also when that window drops; it grows into sight far off.
      const w=at[2]<535?0:at[2]<2170?1620:at[2]<3270?2720:null,shut=w===null?null:shutOf(w,t);if(shut?.gone)return;
      if(shut?.rot){at=shut.put(at);turn=[(turn?.[0]||0)-shut.rot,turn?.[1]||0,turn?.[2]||0];}
      const v=P.view(at);scale*=min(1,(3700-v[2])/400);if(v[2]<130||scale<0.02||abs(v[0])*P.f/v[2]>X+260*P.f/v[2])return;
      queue.push(mitem(c,P,Mesh,{at,turn,scale},lamps,{beams:B,alpha:min(1,(v[2]-130)/90)}));
    };
    const k=rise(t,-18.6,-16.6);
    if(k>0){for(const d of sides){put(m1.stick,[d*500,0,-400],[0.16*sin(t*1.7+d),0,0.2*sin(t*2.3)],k*0.8);[0,1,2].forEach(i=>put(m1.btns[i],[d*(470+(i%2?40:-40)),0,-240+i*130],null,k));}}
    const up=rise(t,-17,-14);
    if(up>0){put(m1.pots[0],[-508,0,1330],null,up);put(m1.pots[1],[512,0,1440],null,up);put(m1.pots[2],[-512,0,1760],null,up);put(m1.pots[3],[506,0,1900],null,up);put(m1.brush[0],[-470,24,1540],[PI/2-0.05,0.5,0]);put(m1.brush[1],[470,24,1620],[PI/2-0.05,2.6,0]);}
    if(t>-14){put(m1.cards[1],[-490,0,2440],[0,0.2,0]);put(m1.cards[0],[500,0,2380],[0,-0.3,0]);put(m1.cards[0],[-500,0,2800],[0,-0.1,0]);put(m1.cards[1],[492,0,2860],[0,0.15,0]);put(m1.cards[0],[470,0,3140],[0,0.5,0]);}
    if(t>-14){put(m1.bin,[-500,0,4600]);put(m1.tray,[510,0,4640],[0,-0.2,0]);put(m1.tray,[-505,0,5060],[0,0.3,0]);put(m1.bin,[505,0,5100]);}
    // Bit follows from the edge of the fight
    if(t>-12&&t<60){const spot=t<5?[-300,0,330]:t<17?[400,0,1300]:t<34?[-330,0,2960]:[320,0,4760],near=P.view(spot),mood=t<5?'happy':gate(t,45,46,60,61)?'oops':(sin(t*0.9)>0.1?'yay':'happy');
      const a=t<5?rise(t,-12,-11)*(1-rise(t,4,4.8)):t<17?rise(t,5.4,6.2)*(1-rise(t,16,16.8)):t<34?rise(t,20,20.8)*(1-rise(t,33,33.8)):rise(t,34.4,35.2);
      if(near[2]>150&&a>0.02)queue.push({d:space.depthKey(P,spot),draw:()=>bit(c,P,spot,t,{s:0.82*a,yaw:(P.pos[0]-spot[0])/900,mood,hop:mood==='yay'?1:0,wave:mood==='yay'?1:mood==='oops'?0.6:0})});}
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
  function sprite(c,P,i,p,h,t,cell,flip=false,thick=1,spin=0){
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
    const n=thick>0.02?(LITE?4:8):0,D=h*0.16*thick,body=(o,s,img)=>spin?(pose(c,o[0],o[1]-s*0.45,1,spin),actor(c,i,cell,0,s*0.45,s,0,flip,img),c.restore()):actor(c,i,cell,o[0],o[1],s,0,flip,img);
    for(let j=n;j>0;j--){
      const o=P.proj([p[0],p[1],p[2]+D*j/n]);
      if(o)body(o,h*P.f/o[2],darkSheet());
    }
    body(q,s);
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
        queue.push(mitem(c,P,asset('pencil'+i,()=>M.lathe([[0,0],[16,49],[16,191],[0,191]],8,M.mats.paint(team[i]))),{at:p,turn:[0.44,0,-0.29]},lamps));
      }
    }
    const v=gate(t,9,11,16.4,18);
    if(v){
      const x=lerp(338,-348,phase(t,12.2,16.8)),at=[x,116,1391];
      const eraser=asset('eraser',()=>M.join(M.block(166,74,254,M.mats.paint('#f55499')),M.move(M.block(166,48,254,M.mats.paint(white)),{at:[0,74,0]})));
      queue.push(mitem(c,P,eraser,{at,scale:v,turn:[0,0.36,0]},lamps));
      const p=P.proj(at);
      if(p)pixels(c,p[0],p[1],frac(t*1.51),pink,113);
    }
  }


  // What flies past the camera swerves to its own side (d) of it, so nothing is cut open by the lens or blinks out in front of it.
  function swerve(P,p,d){
    const v=P.view(p),k=1-rise(v[2],330,1050);if(k<=0)return p;
    const m=d*max(0,760*k-d*v[0]);return [p[0]+m*cos(P.yaw),p[1],p[2]-m*sin(P.yaw)];
  }
  function avalanche(c,P,t,queue){
    for(let i=0;i<46;i++){
      const u=phase(t,19+i*0.206,24+i*0.206);
      if(!u||u===1)continue;
      const a=i*2.4+t*1.6;
      const p=swerve(P,[(i%2?1:-1)*(261+441*u)+113*sin(a),52+565*sin(u*PI)-423*u,2714-1472*u],i%2?1:-1);if(P.view(p)[2]<90)continue;
      queue.push({d:space.depthKey(P,p),draw:()=>alpha(c,gate(u,0,0.08,0.71,0.96),()=>drawCard(c,P,i,p,a,2.6*u+0.27*i,0.68))});
    }
    for(const i of five){
      const p=surf(i,t);
      const u=gate(t,12,15,34,36);
      if(u)queue.push({d:space.depthKey(P,p)+1,draw:()=>drawCard(c,P,i,p,0.28*sin(t+i),0.12*sin(t*2+i),u)});
    }
  }
  function directories(c,P,t,queue){
    const yellow=asset('folder',()=>M.mats.matte('#ffcf4a',{spec:0.2}));
    const flap=asset('flap',()=>M.block(267,226,16,yellow));
    const back=asset('back',()=>M.join(flap,M.move(M.block(123,68,15,yellow),{at:[-71,196,0]}),
      M.move(M.block(233,196,8,M.mats.paint(white)),{at:[0,33,-19]})));
    for(let j=4;j>=0;j--)for(const d of sides){
      const z=3070+354*j,x=d*458;
      const shut=j?null:shutOf(2720,t);if(shut?.gone)continue;
      const a=gate(t,32+j*3,34+j*3,36+j*3,37+j*3);
      const turn=-d*0.34;
      const near=P.view([x,100,z])[2],al=max(0,min(1,(near-130)/90)),grow=min(1,(3700-near)/400);if(!al||grow<0.02)continue;
      // As the attacker leaves a pair of folders it knocks them off the sides of the window, out of the camera's way.
      const off=j&&j<4?phase(t,35.9+j*3,37.1+j*3):0;if(off>=1)continue;
      const lean=1.1*off-(shut?.rot||0),at=p=>{p=[p[0]+d*760*off**1.6,p[1]+90*sin(PI*min(1,off*2))-1900*max(0,off-0.35)**2,p[2]];return shut?shut.put(p):p;};
      queue.push(mitem(c,P,back,{at:at([x,4,z+44]),turn:[lean,turn,-d*2.2*off],scale:grow},lamps,{alpha:al}));
      queue.push(mitem(c,P,flap,{at:at([x,4,z]),turn:[-0.25-1.01*a+lean,turn,-d*2.2*off],scale:grow},lamps,{alpha:al}));
      if(a&&!off){
        const p=P.proj([x,322,z]);
        if(p)queue.push({d:p[2],draw:()=>button(c,p[0],p[1],137,d===(j%2?1:-1)?'Paste':'Cut',a>0.79)});
      }
    }
  }
  function copyStorm(c,X,P,t,queue){
    const u=rise(t,45,56),gap=rise(t,53,60)*(X+90); // copies wholly behind the tear are never seen
    const all=(LITE?62:115)*u;
    for(let i=0;i<floor(all);i++){
      const k=min(1,(all-i)/4),a=i*2.4+0.69*t,r=411+noise(i)*889;
      const p=swerve(P,[r*sin(a),168+noise(i+103)*812-277*u,4588+r*cos(a)],i%2?1:-1);
      const away=P.view(p),q0=away[2]>0?abs(away[0])*P.f/away[2]:0;if(away[2]<120||q0>1500+210*P.f/away[2]||q0+210*P.f/away[2]<gap)continue;const cells=away[2]>1500?1:LITE?2:3;
      queue.push({d:space.depthKey(P,p),draw:()=>{
        const pic=asset('copy'+i%4,()=>M.texture(313,246,g=>{
          windowBox(g,0,0,313,246,'Copy '+i%4,navy);
          actor(g,5,i%4,153,229,172);
        }));
        M.sheet(c,P,(x,y)=>[p[0]+(x-0.5)*313*k*abs(cos(a)),p[1]-123+(0.5-y)*246*k,p[2]-(x-0.5)*313*k*sin(a)*Math.sign(cos(a))],pic,{nu:cells,nv:1});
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
  // The blue screen as it stands at first, painted once for this window: drawn letter by letter under the torn edge it
  // was the dearest thing in the film.
  let blue1=null,blueKey='';
  function blueStill(cv,m,X,Y){
    const k=[cv.width,cv.height,m.a].join();if(k!==blueKey){blueKey=k;blue1=texture(cv.width,cv.height,g=>{g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);fault(g,X,Y,0);});}
    return blue1;
  }
  // The end of the fighting game is the glitch's doing (Axel, 2026-12-25). Beaten, it swings the health bar it stole at the
  // window, pushes the picture out from inside until it tears, climbs out through the hole and goes over the top, and its
  // cables haul the window down flat and drag the five out of their player buttons after it.
  const HOLE=[0.75,0.54],yank=i=>[-21.4+0.6*i,-19.3+0.62*i];
  function arenaOn(t,tilt){
    const swell=170*rise(t,-25.05,-24.35)*(1-0.75*rise(t,-24.1,-22.6)),hit=t>-25.3?Math.exp(-3.4*(t+25.3))*sin((t+25.3)*24):0,cs=cos(tilt*PI/2),sn=sin(tilt*PI/2),w=lerp(892,1184,tilt),shut=shutOf(0,t);
    return (u,v,deep=0)=>{
      const b=swell*Math.exp(-((u-HOLE[0])**2)/0.035-((v-HOLE[1])**2)/0.07);
      return shut.put([w*(u-0.5)+hit*16,(391-763*v)*cs-deep*sn+hit*8*(u-0.3),(0.5-v)*1070*sn+deep*cs-b*cs+b*0.2*sn]);
    };
  }
  const chipAt=i=>i?[(446+0.72*(142*i-282))/892,(406+0.72*329)/763]:[0.368,0.759]; // the P2 to P5 buttons; P1 is on stage
  function glitchOut(t){
    const step=rise(t,-26,-25.4),out=rise(t,-24.5,-22.7),over=rise(t,-21.5,-17.6);
    return [lerp(lerp(184,214,step),lerp(150,244,over),out),lerp(lerp(-188,-285,out),0,over)+90*sin(PI*out)+470*sin(PI*over),lerp(lerp(0,-390,out),264,over)];
  }
  const cellOut=t=>t<-25.45?6:t<-24.4?9:t<-22.6?7:t<-16?6:t<-12?9:t>33&&t<47?7:floor(abs(t)*5)%2;
  function cableTo(c,P,a,b,k,sag,w=1){ // a cable of the glitch's from a, k of the way to b
    const pts=[];for(let j=0;j<=12;j++){const u=k*j/12,p=P.proj([lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sag*sin(PI*u)*k,lerp(a[2],b[2],u)]);if(p)pts.push(p);}
    if(pts.length<2)return;
    const s=w*P.f/pts[0][2];line(c,pts,ink,22*s);line(c,pts,'#d12f86',14*s);line(c,pts,'#ffb0d8',4*s);
    const e=pts[pts.length-1];disc(c,e[0],e[1],15*s,'#ffb0d8');
  }
  function breakout(c,P,t,tilt,queue){
    const shut=shutOf(0,t);if(shut.gone||P.pos[2]>600+(shut.rot?900:0))return;
    const S=arenaOn(t,tilt),quad=(a,b,d,e)=>[S(...a),S(...b),S(...d),S(...e)];
    const pic=asset('arena',()=>M.texture(892,763,g=>{
      windowBox(g,0,0,892,763,'INET Arcade  /  MEGA.EXE');
      g.beginPath();g.rect(9,54,874,697);g.clip();
      pose(g,446,406,0.72);grid(g,641,512,34,0);bars(g,48,true);
      text(g,0,-152,'K.O.',106,amber);
      for(const i of five){frame(g,142*i-343,301,123,57,i?navy:team[0]);text(g,142*i-282,340,'P'+(i+1),32);}g.restore();
    }));
    for(const [a,b,k] of [[[0,0],[0,1],0],[[1,0],[1,1],0],[[0,1],[1,1],1],[[0,0],[1,0],1]])space.face(c,P,quad([...a],[...b],[...b,70],[...a,70]),k?'#eef0f6':'#6c7490','#1a1c3a',2);
    if(tilt<1)M.sheet(c,P,S,pic,LITE?{nu:6,nv:8}:{nu:12,nv:12});else floorSheet(c,P,S,pic,LITE?5:8,LITE?8:10);
    // each player's button goes dark as its player is pulled out of it
    for(const i of five)if(i&&t>yank(i)[0]){const [u,v]=chipAt(i),a=0.05,b=0.027;space.face(c,P,quad([u-a,v-b],[u+a,v-b],[u+a,v+b],[u-a,v+b]),'#0b0616',pink,2);}
    mess(c,P,S,max(rise(t,-25.4,-20.5)*0.6,shut.mess),shut.mess?0.95:HOLE[0],shut.mess?0.04:HOLE[1],60);
    const open=rise(t,-24.6,-23.5);
    if(open>0){
      const shrink=rise(t,-21,-17),hu=lerp(HOLE[0],0.79,shrink),hv=lerp(HOLE[1],0.42,shrink),ru=lerp(0.2,0.08,shrink)*open,rv=lerp(0.33,0.09,shrink)*open,n=16;
      const rim=many(n,i=>{const a=i*tau/n,k=0.78+0.34*noise(i*7.3+3);return [hu+min(0.99-hu,ru*k*cos(a)),hv+rv*k*sin(a)];});
      space.face(c,P,rim.map(q=>S(...q)),'#12041f',pink,7);
      space.face(c,P,rim.map(q=>S(lerp(hu,q[0],0.66),lerp(hv,q[1],0.66),30)),'#4b0d63');
      // the torn pieces of the picture stand out toward us, bent from inside
      rim.forEach((q,i)=>{const r=rim[(i+1)%n],m=[(q[0]+r[0])/2,(q[1]+r[1])/2],k=(0.32+0.3*noise(i+20))*(1-0.4*shrink);
        space.face(c,P,[S(...q),S(...r),S(m[0]+(m[0]-hu)*k,m[1]+(m[1]-hv)*k,(-95-60*noise(i+60))*(1-0.6*shrink))],['#7c2a3f','#ff8a3c','#3a1238','#a82848'][i%4],ink,3);});
      // its claws on the torn rim until it is out
      const grip=gate(t,-24.6,-24.2,-21.8,-21.3);
      if(grip)for(const d of sides){const claw=asset('claw',()=>{const dk=M.mats.paint('#7a4596'),tip=M.mats.glow('#ff5fa8');return M.join(...many(4,i=>M.join(M.move(M.block(24,74,30,dk,{bevel:3}),{at:[(i-1.5)*31,-60+8*abs(i-1.5),0]}),M.move(M.block(18,34,22,tip,{bevel:2}),{at:[(i-1.5)*31,-92+8*abs(i-1.5),0]}))),M.move(M.block(132,46,44,dk,{bevel:4}),{at:[0,8,6]}));});
        const p=S(hu+d*max(0.13,ru*0.96),hv-0.03,-60);queue.push(mitem(c,P,claw,{at:p,turn:[0.25,0,d*1.35],scale:1.05*grip},lamps));}
    }
    if(t>-15.5)return;
    const e=glitchOut(t),big=309,hand=d=>[e[0]+d*big*0.24,e[1]+big*0.62,e[2]-20];
    if(t<-24.6){ // the stolen health bar, swung like a bat
      const a=lerp(-2.3,-0.12,rise(t,-25.85,-25.3)),q=P.proj([e[0]+22,e[1]+138,-20]),k=1-rise(t,-24.95,-24.6);
      if(q)queue.push({d:1,draw:()=>alpha(c,k,()=>{pose(c,q[0],q[1],P.f/q[2],a);frame(c,-26,-19,300,38,ink,'#ffd3e8',ink,4);box(c,-20,-13,288,26,'#4a4f63');box(c,-20,-13,60,26,pink);c.restore();})});
      const h=P.proj(S(0.985,0.5));if(h&&t>-25.3){for(let i=0;i<7;i++){const an=PI*(0.62+0.76*i/6),l=150*rise(t,-25.3,-25)*(0.6+0.6*noise(i));const m=[h[0]+l*0.5*cos(an+0.2),h[1]+l*0.5*sin(an+0.2)];line(c,[h,m,[h[0]+l*cos(an),h[1]+l*sin(an)]],ink,9);line(c,[h,m,[h[0]+l*cos(an),h[1]+l*sin(an)]],'#ffd3e8',3);}pixels(c,h[0],h[1],phase(t,-25.3,-24.2),pink,260);}
    }
    // cables: two on the window's top edge to pull it over, one for each of the five
    const haul=gate(t,-22.5,-21.7,-17.6,-17);
    if(haul>0&&t>-22.5)for(const d of sides)queue.push({d:space.depthKey(P,e)+3,draw:()=>cableTo(c,P,hand(d),S(0.5+d*0.36,0.03),haul,60,0.8)});
    for(const i of five){
      const [from,to]=yank(i),k=gate(t,from-0.75,from-0.12,to-0.15,to+0.35);if(!k)continue;
      const u=rise(t,from,to),s=S(...chipAt(i)),r=route(i,t),p=[lerp(s[0],r[0],u),lerp(s[1],r[1],u)+230*sin(PI*u)+90,lerp(s[2],r[2],u)-240*sin(PI*u)];
      queue.push({d:space.depthKey(P,p)+2,draw:()=>cableTo(c,P,hand(i%2?-1:1),p,k,110*(1-u))});
    }
  }
  function runway(c,X,Y,t){
    const tilt=rise(t,-21.6,-16.8);
    const track=607*rise(t,0,7)+802*rise(t,7,16)+1451*rise(t,16,34)+1529*rise(t,34,45);
    const bank=0.95*sin((t+19)*0.27)*tilt;
    const distance=846+96*sin(0.41*t)+113*gate(t,18,21,30,34);
    const eye=[distance*sin(bank),lerp(0,477+202*cos(t*0.47),tilt),track-lerp(1000,distance*cos(bank),tilt)];
    const P=space.aim(eye,[0,tilt*(112+161*gate(t,17,21,29,33)),track],0,{f:lerp(1000,767,tilt)});
    if(rise(t,53,60)*(X+91)>X+20){c.save();const m=c.getTransform();c.setTransform(1,0,0,1,0,0);c.drawImage(blueStill(c.canvas,m,X,Y),0,0);c.restore();return null;} // nothing of the desktop is left to see
    const queue=[];look2(c,X,Y);
    backdrop(c,X,Y,P,t);
    if(tilt<1)deskWindows(c,X,Y,P,t+60,rise(t,-25.3,-20.2));
    for(const [id,z] of [[2,4920],[2,3820],[1,2720],[0,1620]])deck(c,P,id,z,t);
    breakout(c,P,t,tilt,queue);
    if(tilt>0.02)deckProps(c,X,P,t,queue);
    header(c,P,0,2098,gate(t,-4,2,13,17));
    header(c,P,1,3218,gate(t,15,18,27,32));
    header(c,P,2,5054,gate(t,30,35,45,50));
    if(t>=4&&t<20)paintBattle(c,P,t,queue);
    if(t>=12&&t<36)avalanche(c,P,t,queue);
    if(t>=20)directories(c,P,t,queue);
    if(t>=45)copyStorm(c,X,P,t,queue);
    const enemy=bad(t);
    const escape=rise(t,-25,-21.6);
    if(t<0)glitchOut(t).forEach((v,i)=>{enemy[i]=v;});
    if(t>5&&t<41)shots(c,P,t,enemy,queue);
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
      sprite(c,P,5,enemy,(248+61*escape)*scale,t,cellOut(t),false,escape,t<-16?0.5*sin(PI*rise(t,-21.2,-18)):0);
      const v=P.proj(enemy);
      if(t>=34&&t<46&&v)pixels(c,v[0],v[1]-128,phase(blink,0,0.23),pink,192);
    }});
    for(const i of five){
      const p=route(i,t);
      const [from,to]=yank(i),enter=rise(t,from,to);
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
        const s=arenaOn(t,tilt)(...chipAt(i));if(t<from-0.05&&i)continue;
        p[0]=lerp(s[0],p[0],enter);p[1]=lerp(s[1],p[1],enter)+230*sin(PI*enter);p[2]=lerp(s[2],p[2],enter)-240*sin(PI*enter);
      }
      queue.push({d:space.depthKey(P,p),draw:()=>{
        if(attack){
          const a=P.proj(p),b=P.proj(enemy);
          if(a&&b){
            bolt(c,a[0],a[1]-61,b[0],b[1]-106,floor(t*17),attack,team[i]);
            pixels(c,b[0],b[1]-106,frac(t*2),team[i],99);
          }
        }
        const air=t<0&&enter>0.02&&enter<0.97;sprite(c,P,i,p,i===0?lerp(217,189,enter):189*min(1,enter*4),t,attack?9:air?7:floor(abs(t)*6)%3,enemy[0]<p[0],t<0?enter:1,air?(i%2?-1:1)*tau*rise(enter,0.05,0.95):0);
      }});
    }
    space.paint(queue);
    const tear=rise(t,53,60);
    if(t>50&&t<51)blueStill(c.canvas,c.getTransform(),X,Y);
    if(tear){ // the blue screen is already behind the desktop, message and all, when the desktop tears
      const edges=sides.map(d=>many(49,i=>[d*tear*(X+202+111*sin(i*1.63)),-Y+2*Y*i/48]));
      c.save();c.beginPath();for(const pts of edges){[...pts,[0,Y],[0,-Y]].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}c.clip();const px=c.getTransform();c.setTransform(1,0,0,1,0,0);c.drawImage(blueStill(c.canvas,px,X,Y),0,0);c.restore();
      for(const pts of edges){line(c,pts,ink,20);line(c,pts,grey,11);}
    }
    const at1=[377*cos(t*0.39),514+42*sin(t*2),track+137],p=P.proj(at1);if(p)p.world={P,at:at1};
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
  // Letters are drawn once each and stamped, since a few hundred of them change size every frame.
  const glyph=(ch,col)=>asset('g'+ch+col,()=>texture(44,56,g=>{g.font='900 46px monospace';g.textAlign='center';g.fillStyle=col;g.fillText(ch,22,43);}));
  function stamp(c,ch,col,x,y,size){const h=size*1.22,w=h*44/56;c.drawImage(glyph(ch,col),x-w/2,y-h*0.6,w,h);}
  // The glitch's face, built of blocks: each cell of the mask is a cube standing out of the plane z = 0 toward the camera,
  // brow and cheeks furthest. at is its middle, r a cell's size; up lifts the cells out (0 to 1); burst throws them.
  // Each colour of block: front, left, right, top, bottom.
  const maskTone=lazy(()=>[['#262b66','#454ea6','#171a48','#7f8af0','#10123a'],['#3d46b4','#626de0','#272d80','#a4adff','#1a1f5c'],['#8a2476','#c03aa4','#5a144c','#ff8ade','#3a0c32']]);
  function face3(c,P,p,r,t,{up=1,burst=0,anger=0}={}){
    const cells=mask.map(([a,b],i)=>{
      const deep=r*(0.8+4.2*max(0,1-hypot(a/7.5,(b+1)/8.5))**0.8)*up*(1+0.22*sin(t*2.4+a*0.7+b*0.5)),fly=burst*(300+700*noise(i));
      const j=(b<-3?-anger*r*0.8*(1-abs(a)/8):0);
      return {i,x:p[0]+a*r*(1+0.02*sin(t*2+b))+fly*sin(i*2.4),y:p[1]-b*r+j+fly*cos(i*2.4)*0.8-burst*burst*900,z:p[2]-deep/2-fly*0.6*noise(i+3),deep};});
    // Blocks stand up from one plane toward a level camera, so an inner one covers an outer one: outermost first.
    const [ex,ey]=P.pos;for(const q of cells)q.k=burst>0?q.z:hypot(q.x-ex,q.y-ey);cells.sort((a,b)=>b.k-a.k);
    const tone=maskTone();
    for(const q of cells){const h=r*0.48*(1-burst*0.4),k=q.i%9===4?2:q.i%4===1?1:0,near=P.proj([q.x-h,q.y+h,q.z-q.deep/2]),far1=P.proj([q.x-h,q.y+h,q.z+q.deep/2]);if(!near||!far1)continue;
      const w=2*h*P.f/near[2],v=2*h*P.f/far1[2],[nx,ny]=near,[fx,fy]=far1;
      if(fx<nx)poly(c,[[fx,fy],[nx,ny],[nx,ny+w],[fx,fy+v]],tone[k][1]);if(fx+v>nx+w)poly(c,[[nx+w,ny],[fx+v,fy],[fx+v,fy+v],[nx+w,ny+w]],tone[k][2]);
      if(fy<ny)poly(c,[[fx,fy],[fx+v,fy],[nx+w,ny],[nx,ny]],tone[k][3]);if(fy+v>ny+w)poly(c,[[nx,ny+w],[nx+w,ny+w],[fx+v,fy+v],[fx,fy+v]],tone[k][4]);
      box(c,nx,ny,w,w,tone[k][0]);if(w>9){box(c,nx,ny,w,max(1,w*0.07),tone[k][3]);stamp(c,'ERR0R01'[q.i%7],q.i%3?white:pink,nx+w/2,ny+w/2,w*0.86);}}
    if(burst<0.5)for(const d of sides){const s=P.proj([p[0]+d*3*r,p[1]+1.6*r,p[2]-r*3]);if(s){const q=P.f/s[2];poly(c,[[s[0]-1.7*r*q,s[1]-(0.5-d*0.35)*r*q-anger*d*4],[s[0]+1.7*r*q,s[1]-(0.5+d*0.35)*r*q],[s[0]+1.2*r*q,s[1]+0.75*r*q],[s[0]-1.2*r*q,s[1]+0.75*r*q]],'#ff4aa8');box(c,s[0]-0.55*r*q,s[1]-0.3*r*q,1.1*r*q,0.7*r*q,'#ffe0f2');glow(c,s[0],s[1],3.4*r*q,pink,0.8);}}
  }
  // The blue screen has a depth: the message hangs in front of a dark blue well, loses its letters, and they come together
  // as a face. Pieces of the torn desktop sink through it at first, and columns of codes hang far behind.
  function fault(c,X,Y,t){
    const q=rise(t,4,13),P=space.camera([70*sin(t*0.45)*rise(t,1,5)*(1-rise(t,15,18)),40*sin(t*0.37)*rise(t,1,5)*(1-rise(t,15,18)),-1000],0,0,0,{f:1000});
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#0000c4',blue,'#00006a'));
    const well=c.createRadialGradient(0,0,60,0,0,max(X,Y)*1.15);well.addColorStop(0,'rgba(0,0,60,.72)');well.addColorStop(0.55,'rgba(0,0,90,.25)');well.addColorStop(1,'rgba(60,70,255,.28)');c.fillStyle=well;c.save();c.globalAlpha*=rise(t,0.4,4);c.fillRect(-X,-Y,2*X,2*Y);c.restore();
    for(let i=0;i<(LITE?46:90);i++){ // codes sinking far behind
      const z=1200+2600*noise(i),x=(noise(i+200)-0.5)*7000,y=2600-frac(noise(i+300)+t*(0.02+0.03*noise(i+400)))*5200,s=P.proj([x,y,z]);if(!s)continue;
      c.save();c.globalAlpha*=0.16+0.3*(1-z/3800);for(let j=0;j<5;j++)stamp(c,'0E1F4C9A'[(i*3+j+floor(t*0.8+i))%8],white,s[0],s[1]+j*70*P.f/s[2],64*P.f/s[2]);c.restore();}
    if(t<11)for(let i=0;i<7;i++){ // big pieces of the desktop
      const u=phase(t,0.2+i*0.7,5.4+i*0.8);if(u<=0||u>=1)continue;const a=i*2.4,x=(i%2?1:-1)*(X*0.42+300*noise(i)),y=Y+300-u*(2*Y+900);
      win3(c,P,{at:[x,y,260+500*noise(i+5)],w:420,h:330,yaw:0.9*sin(t*0.6+a),tilt:0.8*sin(t*0.5+a*2),roll:0.5*sin(t*0.4+a),pic:application(i%3),a:gate(u,0,0.12,0.86,1),nu:2,nv:2});}
    alpha(c,1-q,()=>{const s=P.proj([0,345,0]);box(c,s[0]-137,s[1]-26,274,52,grey);text(c,s[0],s[1]+13,'MegaOS 98',35,blue);});
    const list=[];let n=0;const form=rise(t,12.4,15.4);
    for(let j=0;j<errorLines.length;j++){
      const row=errorLines[j];
      for(let i=0;i<row.length;i++){
        const ch=row[i];
        if(ch===' ')continue;
        const v=rise(t,4+noise(n)*4.7,12+noise(71+n)*5),[u,w]=mask[n%mask.length],a=noise(n+6)*tau+v*2.2,sw=sin(PI*v);
        list.push({ch,col:n%7||v<0.72?white:pink,p:[lerp(-407+i*21,u*46,v)+cos(a)*sw*430,-(lerp(-234+j*62,w*46,v)+sin(a)*sw*365),sw*(noise(n+40)-0.62)*1100-v*60],s:31+v*9,a:1-form});n++;
      }
    }
    if(form<1){list.sort((a,b)=>b.p[2]-a.p[2]);for(const g of list){const s=P.proj(g.p);if(!s||s[2]<90)continue;c.save();c.globalAlpha*=g.a;stamp(c,g.ch,g.col,s[0],s[1],g.s*P.f/s[2]);c.restore();}}
    if(form>0){glow(c,0,0,560,pink,0.3*form);alpha(c,form,()=>face3(c,P,[0,0,0],46,t,{up:rise(t,12.8,16.6)}));}
    if(t>16.6)alpha(c,1,()=>{});
  }
  // ================= Act 2 (ChatGPT's desktop battle; the fighters now have depth) =================
  function act2(b,c,t,X,Y){
    if(t<60){
      const p=runway(b,X,Y,t);
      const drop=gate(t,4,8,44,52);
      if(p&&drop){
        const [x,y,z]=p,size=767/z,{P,at:at1}=p.world;
        glow(b,x,y,150*size,'#ffffff',0.75*drop);glow(b,x,y,210*size,cyan,0.5*drop);
        paint(core(b,P,at1,rot(0.22+0.12*sin(t*0.7),1.05*sin(t*0.62),0.06*sin(t)),1.5,drop));
        alpha(b,drop,()=>{pose(b,x,y,size);frame(b,-70,74,140,36,navy,'#8f9cf0',ink,3);text(b,0,100,'CORE.SYS',24);b.restore();});
        alpha(c,drop,()=>pointer(c,x+44*size,y+30*size,0.86*size));
      }
    }else fault(b,X,Y,t-60);
    scan(c,X,Y);
  }
  function trail({pieces,duration}){
    loadArt();
    const sc=theatre(),{X,Y,shoot}=sc,rate=78000/duration;
    for(const p of pieces)p.style.visibility='hidden';
    let first=true,last;
    const job=safe(shoot,duration,(b,c,t)=>{last=[b,c];if(first){first=false;release();}act2(b,c,t*rate,X,Y);cover(true);},()=>{for(const p of pieces)p.style.visibility='';});
    return ()=>{if(last)try{keep(...last);}catch{/* the stage has already gone */}job.stop();};
  }

  // The city's units are windows. A building is several windows deep with
  // a progress-bar railway running across the gap between both banks.
  // While the glitch runs, the sky is bruised and error boxes hang crooked in the air; END TASK clears it all away.
  const floorPic=j=>asset('floor'+j,()=>texture(LITE?171:342,LITE?99:198,(g)=>{
    if(LITE)g.scale(0.5,0.5);const w=342,h=198;frame(g,0,0,w,h,grey,white,ink,5);box(g,8,8,w-16,34,j===5?'#8a1440':navy);text(g,18,34,['MAIL','MAP','NOTES','PLAYER','CHART','ERROR','FILES','CALC'][j],25,white,'left');for(let i=0;i<3;i++)frame(g,w-36-i*30,13,25,24,grey,white,ink,2);
    const cw=w-20,x=10,y=48,ch=h-58;box(g,x,y,cw,ch,['#ffffff','#bfe6c8','#fff3b0','#101628','#ffffff','#0000aa','#eef2f8','#c9ccd8'][j]);
    if(j===0)for(let i=0;i<6;i++){box(g,x+8,y+9+i*22,16,13,i%2?amber:'#8fc8ff');box(g,x+34,y+11+i*22,150+100*noise(i),9,'#5a6a94');}
    if(j===1){line(g,[[x,y+90],[x+90,y+60],[x+180,y+100],[x+322,y+40]],'#5ab0e8',18);line(g,[[x+60,y],[x+90,y+60],[x+70,y+ch]],'#ffffff',9);line(g,[[x+220,y],[x+180,y+100],[x+240,y+ch]],'#ffffff',9);disc(g,x+186,y+92,11,redLED);}
    if(j===2)for(let i=0;i<5;i++)box(g,x+16,y+18+i*24,120+150*noise(i+3),8,'#a08a30');
    if(j===3){for(let i=0;i<16;i++){const v=20+90*abs(sin(i*1.3));box(g,x+12+i*19,y+ch-12-v,14,v,i%3?acid:cyan);}}
    if(j===4){for(let i=0;i<7;i++){const v=24+90*noise(i+8);box(g,x+18+i*42,y+ch-8-v,32,v,team[i%5]);}}
    if(j===5){disc(g,x+66,y+70,40,'#e01830');text(g,x+66,y+92,'×',72,white);for(let i=0;i<3;i++)box(g,x+130,y+34+i*30,140-30*i,13,white);}
    if(j===6)for(let i=0;i<8;i++){const a=x+22+(i%4)*76,b=y+14+floor(i/4)*68;box(g,a,b-6,26,12,'#bf8300');frame(g,a,b,52,38,amber,white,'#8a6010',2);}
    if(j===7){box(g,x+12,y+10,cw-24,30,'#d8f0c8');text(g,x+cw-20,y+35,'19 97',26,ink,'right');for(let i=0;i<15;i++)frame(g,x+12+(i%5)*61,y+48+floor(i/5)*30,54,26,'#dfe2ea',white,ink,2);}
  }));
  const carM=lazy(()=>[M.mats.paint('#2f5fd8'),M.mats.paint('#e8ecf4')]);
  function city(c,X,Y,t){
    look2(c,X,Y);
    const dive=rise(t,0,10),restore=rise(t,75,84),P=space.aim([363*sin(t*0.24),lerp(1044,289,dive)+122*sin(t*0.29),-2033+1132*dive],[0,233,0],0,{f:745}),B=beams(lamps,P.pos),hz=clampY(P.horizon,Y),bad1=1-restore;
    if(bad1<1)skyOf(c,X,Y,P,t);
    if(bad1>0)alpha(c,bad1,()=>{box(c,-X,-Y,2*X,2*Y,fade(c,0,min(-Y,hz-900),0,hz+4,'#0c0838','#3a1468','#a0287c','#ff7a9a'));
      c.save();c.imageSmoothingEnabled=false;for(let i=0;i<10;i++){const s=space.farPoint(P,(i-4.5)*0.3-0.01*t,0.1+0.42*noise(i+3));if(!s)continue;const w=(330+320*noise(i+6))*P.f/767;c.globalAlpha=bad1*0.55;c.drawImage(stormPic(i%3),s[0]-w/2,s[1]-w*0.2,w,w*0.4);}c.restore();});
    boardGround(c,X,Y,P,t);if(bad1>0){c.save();c.globalAlpha*=bad1*0.5;box(c,-X,hz,2*X,2*Y,'#1c0a52');c.restore();}
    boardParts(c,X,P,t,B);
    // buildings of windows, several deep: a picture on the front, a lit side, a white roof
    for(let j=8;j>=0;j--)for(const d of sides){
      const x=d*(481+noise(j*4+d)*234),z=j*421-266,floors=3+floor(noise(9+j*7+d)*5),a=x-d*121,v=P.view([a,0,z]),panes=[new Path2D(),new Path2D(),new Path2D()];
      for(let i=0;i<floors;i++){
        const y=(i+1)*195-168,k=floor(noise(i*5+j*3+d)*8),off=9*sin(i*2.3+j)*bad1*(1+0.4*sin(t*1.7+i+j)),xa=a+off,pid=k===5&&restore>0.4?6:k;
        if(v[2]+312<P.near)continue;
        space.face(c,P,[[xa,y,z],[xa,y,z+312],[xa,y-194,z+312],[xa,y-194,z]],tint('#6a6fae','#8a96c0',restore),ink,3);
        if(v[2]<3000&&v[2]>-60)for(let l=0;l<3;l++)for(let k1=0;k1<4;k1++){const y1=y-30-l*52,z1=z+22+k1*70,q=[[xa-d,y1,z1],[xa-d,y1,z1+48],[xa-d,y1-34,z1+48],[xa-d,y1-34,z1]].map(p=>P.proj(p));if(!q.every(Boolean))continue;
          const w1=panes[noise(i*17+l*5+k1*3+j*11+(d>0?50:0))>0.62?(k1+l+i)%2?1:2:0];q.forEach((p,n)=>n?w1.lineTo(p[0],p[1]):w1.moveTo(p[0],p[1]));w1.closePath();}
        if(i===floors-1){['#1a2050','#ffd98a','#8ff0ff'].forEach((k1,n)=>{c.fillStyle=k1;c.fill(panes[n]);});}
        if(i===floors-1)space.face(c,P,[[xa,y,z],[xa,y,z+312],[xa+341*d,y,z+312],[xa+341*d,y,z]],tint('#c8a8d8','#ffffff',restore));
        sheet(c,P,(u,w)=>[xa+(d>0?u:u-1)*341,y-197*w,z],floorPic(pid),{nu:1,nv:v[2]<900?2:1,back:null});
      }
      // something on every roof: an aerial, a dish, a flag of the five colours
      const top=[a+170*d,floors*195-168,z+150],q=P.proj(top),e=P.proj([top[0],top[1]+150,top[2]]);
      if(q&&e&&v[2]>200){line(c,[q,e],ink,max(1.5,9*P.f/q[2]));const r=P.f/q[2];if(j%3===0){poly(c,[e,[e[0]+80*r,e[1]+18*r],[e[0],e[1]+42*r]],team[(j+(d>0?2:0))%5]);}else{disc(c,e[0],e[1],13*r,redLED);glow(c,e[0],e[1],70*r,redLED,0.4+0.3*sin(t*1.6+j));}}
    }
    // the railway: trains cross between the banks
    for(let j=0;j<4;j++){
      const z=1890-j*671;if(P.view([0,-48,z])[2]<120)continue;
      for(const [y0,y1,col] of [[-169,-150,'#6a7090'],[-62,-48,'#e8ecf4']])space.face(c,P,[[-3400,y0,z],[3400,y0,z],[3400,y1,z],[-3400,y1,z]],col,ink,2);
      space.face(c,P,[[-3400,-48,z],[3400,-48,z],[3400,-48,z+110],[-3400,-48,z+110]],'#b8bdd0');
      for(let k=-11;k<=11;k++){const x=k*300;if(abs(P.view([x,0,z])[0])*P.f/P.view([x,0,z])[2]<X+80)space.face(c,P,[[x-12,-169,z],[x+12,-169,z],[x+12,BOARD,z],[x-12,BOARD,z]],'#8a90ac');}
      const dir=j%2?-1:1,head=dir*(frac(t*0.055+j*0.31)*7600-3800);
      for(let k=0;k<7;k++){const x=head-dir*k*236,v=P.view([x,0,z]);if(abs(v[0])*P.f/v[2]>X+260||abs(x)>3300)continue;
        M.crate(c,P,{x0:x-110,x1:x+110,z0:z+6,z1:z+100,y0:-46,y1:76},carM()[k%2],B);
        for(let n=0;n<4;n++)space.face(c,P,[[x-92+n*48,46,z+4],[x-54+n*48,46,z+4],[x-54+n*48,-2,z+4],[x-92+n*48,-2,z+4]],k===0&&n===(dir>0?3:0)?amber:navy);}
    }
    // error boxes hang in the air until the glitch is gone
    for(let i=0;i<9;i++){const u=rise(t,2+i*0.9,4+i*0.9)*(1-rise(t,74+i*0.3,76.4+i*0.3));if(u<=0)continue;const a=i*2.4,x=(i%2?1:-1)*(260+640*noise(i+30)),y=520+620*noise(i+40),z=200+1500*noise(i+50),f=rise(t,74+i*0.3,76.4+i*0.3);
      win3(c,P,{at:[x,y+14*sin(t*0.9+a)-f*900,z],w:342*0.9*lerp(0.5,1,u),h:198*0.9*lerp(0.5,1,u),yaw:0.4*sin(a)+0.1*sin(t*0.5+a),tilt:f*2,roll:0.3*sin(a*3)+f*2*(i%2?1:-1),pic:floorPic(5),deep:30,nu:1,nv:1,a:min(1,u*2)});}
    for(const d of sides)hourglass(c,d*(X-96),-Y+178+16*sin(t*0.9+d),1.1,t,restore);
  }
  function frontBar(c,X,Y){
    frame(c,-X,Y-64,X*2,64,grey);
    button(c,-X+94,Y-32,169,'▶ Start');button(c,-X+311,Y-32,249,'INET  /  18',true);
    text(c,X-98,Y-21,'19:57',27,ink);
  }
  const stormPic=i=>asset('storm'+i,()=>texture(120,48,(g,w,h)=>{g.drawImage(cloudPic(i),0,0);g.globalCompositeOperation='source-atop';g.fillStyle=fade(g,0,0,0,h,'#e85a9a','#5a1a78','#2a0a52');g.fillRect(0,0,w,h);}));
  // The waiting hourglass, turned from solids: two wooden plates, glass that catches the light, sand that really runs down.
  function hourglass(c,x,y,s,t,off){
    if(off>=1)return;const u=frac(t/5),flip=PI*ease(rise(u,0.86,1)),run=min(1,u/0.84);
    c.save();c.globalAlpha*=1-off;pose(c,x,y,s,flip);
    const bulb=new Path2D('M-34 -52C-34 -20 -8 -12 -6 0C-8 12 -34 20 -34 52H34C34 20 8 12 6 0C8 -12 34 -20 34 -52Z');
    c.fillStyle=fade(c,-34,0,34,0,'#8fe8f0cc','#ffffff66','#e8ffff88','#5ab0c8cc');c.fill(bulb);c.save();c.clip(bulb);
    const top=lerp(-34,-4,run);box(c,-40,top,80,-2-top,fade(c,-34,0,34,0,'#d8901a','#ffd36a','#b86a10'));poly(c,[[-40,52],[40,52],[30*run+4,52-34*run],[0,48-46*run],[-30*run-4,52-34*run]],fade(c,-34,0,34,0,'#d8901a','#ffd36a','#b86a10'));if(run<1)box(c,-1.8,-4,3.6,54-40*run,'#ffd36a');c.restore();
    c.strokeStyle='#0a1040';c.lineWidth=4;c.stroke(bulb);c.beginPath();c.moveTo(-26,-46);c.quadraticCurveTo(-26,-24,-10,-10);c.strokeStyle='#ffffffcc';c.lineWidth=5;c.stroke();
    for(const e of sides){frame(c,-50,e*60-9,100,18,'#b0733a','#f0b878','#5a3414',4);}c.restore();c.restore();
  }
  // GLITCH.EXE: a hung window. It is a slab with the face standing out of it in blocks, and dragging or stretching it
  // leaves copies of its frame behind, the way a hung window does.
  const flatP=(sx,sy)=>space.camera([sx,sy,-1000],0,0,0,{f:1000});
  function processWindow(c,x,y,w,h,t,ghosts=[],o={}){
    const P=flatP(0,0),mid=[x+w/2,-(y+h/2)],r=min(w-31,h-69)/16.5;
    for(const [i,g] of ghosts.entries()){c.save();c.globalAlpha*=0.9;windowBox(c,g[0],g[1],g[2],g[3],g[2]>271?'GLITCH.EXE':'ERROR',tint('#1a1080','#0000aa',i/6));c.restore();}
    const v=(a,b,z)=>[a,-b,z],dk='#4a3a7a';
    for(const [q,n] of [[[[x,y],[x,y+h]],[x>0]],[[[x+w,y],[x+w,y+h]],[x+w<0]],[[[x,y],[x+w,y]],[y>0]],[[[x,y+h],[x+w,y+h]],[y+h<0]]])if(n[0])space.face(c,P,[v(...q[0],0),v(...q[1],0),v(...q[1],90),v(...q[0],90)],q[0][1]===q[1][1]?'#d8dbe6':dk,ink,3);
    windowBox(c,x,y,w,h,w>271?'GLITCH.EXE':'ERROR',blue);
    c.save();c.beginPath();c.rect(x+8,y+54,w-16,h-63);c.clip();c.fillStyle=(()=>{const g=c.createRadialGradient(mid[0],-mid[1],10,mid[0],-mid[1],w*0.7);g.addColorStop(0,'#5a1ac0');g.addColorStop(1,'#00005a');return g;})();c.fillRect(x,y,w,h);
    for(let i=0;i<16;i++){const gx=x+w*noise(i+3),gy=y+h*frac(noise(i+9)+t*0.05);stamp(c,'0E1F'[i%4],'#6a7aff',gx,gy,r*0.8);}c.restore();
    // The original grey caption button turns red only when seized.
    if(t>58){frame(c,x+w-46,y+10,36,34,'#b90638');text(c,x+w-28,y+37,'×',30);}
    face3(c,P,[mid[0],mid[1]-12,0],r,t,{anger:o.anger||0});
    for(let j=0;j<3;j++)line(c,[[x+w-14-j*7,y+h-6],[x+w-6,y+h-14-j*7]],ink,3);
  }
  function install(c,t){
    windowBox(c,-396,-351,792,239,'Add New Hardware Wizard',grey);
    text(c,0,-252,'Core casing  /  Device 18',34,ink);
    loadBar(c,-369,-218,738,rise(t,12,19));
    text(c,0,-139,t>19?'Installation complete':'Installing device driver...',22,ink);
  }


  // The lift that brings the robot up: a steel platform on a finned column, a heat sink the size of a building.
  function lift(c,P,X,Y,x,y){
    const pt=(a,b1,d)=>{const q=P.proj([a,b1,d]);return q&&[q[0]+x,q[1]+y];},f=(q,col,e)=>{const v=q.map(p=>pt(...p));if(v.every(Boolean)){poly(c,v,typeof col==='function'?col(v):col);if(e){c.beginPath();v.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.strokeStyle=e;c.lineWidth=2;c.stroke();}}},W=430;
    for(let i=0;i<11;i++){const a=-250+i*50;f([[a-19,-70,-30],[a+19,-70,-30],[a+19,-1500,-30],[a-19,-1500,-30]],v=>fade(c,v[0][0],0,v[1][0],0,'#cfd6ea','#7f88b0','#3a3f74'));f([[a+19,-70,-30],[a+31,-70,60],[a+31,-1500,60],[a+19,-1500,-30]],'#20244e');}
    for(let k=0;k<7;k++)f([[-262,-150-k*170,-34],[272,-150-k*170,-34],[272,-172-k*170,-34],[-262,-172-k*170,-34]],k%2?'#ffca40':'#4a5288');
    f([[-W,0,-150],[W,0,-150],[W,0,250],[-W,0,250]],v=>fade(c,0,v[3][1],0,v[0][1],'#6a74a8','#c4cce2'),ink);
    for(let i=-4;i<=4;i++){const a=pt(i*95,0.5,-150),e=pt(i*95,0.5,250);if(a&&e)line(c,[a,e],'#5a639466',3);}
    for(const z of [-60,60,170]){const a=pt(-W,0.5,z),e=pt(W,0.5,z);if(a&&e)line(c,[a,e],'#5a639466',3);}
    const o=pt(0,1,20),o2=pt(150,1,20);if(o&&o2){c.beginPath();c.ellipse(o[0],o[1],abs(o2[0]-o[0]),abs(o2[0]-o[0])*0.27,0,0,tau);c.strokeStyle='#ffca40';c.lineWidth=7;c.stroke();}
    f([[-W,0,-150],[W,0,-150],[W,-64,-150],[-W,-64,-150]],v=>fade(c,0,v[0][1],0,v[2][1],'#eef1f8','#8f98bc'),ink);
    for(let i=-9;i<9;i++)f([[i*48+6,-14,-151],[i*48+30,-14,-151],[i*48+16,-50,-151],[i*48-8,-50,-151]],i%2?'#23233a':'#ffca40');
  }
  function duel(b,c,X,Y,t,rig,look){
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
      foreL:[0,0,0.5*block-0.35*tug],armR:[0,0,-0.64+1.06*tug-1.95*rise(t,76,78)],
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
    lift(b,P,X,Y,lerp(0,-20,emerge),lerp(Y+498,65,emerge));
    if(t<72.95){
      const ghosts=[];for(let i=5;i>0;i--){const go=gate(t,40,43,57,59);if(go>0.02)ghosts.push([wx-i*15*go*lerp(0.4,1.2,shrink),wy-i*17*go,w,h]);}
      processWindow(b,wx,wy,w,h,t,ghosts,{anger:max(block,gate(t,44,47,55,58),tug)});
      alpha(b,gate(t,43,47,55,58),()=>{
        for(let i=0;i<25;i++){
          const a=i*2.4,r=frac(t*1.4+noise(i));
          line(b,[[wx+w,wy+h],polar(wx+w,wy+h,a,129*r)],i%2?pink:white,3);
        }
      });
    }
    glow(b,x,y,320,cyan,0.29);
    pose(b,x,y);
    { // the casing: a solid piece turning in the air beside the robot, then slid round its waist and turned home
      const box1={x0:-X-x-60,x1:X-x+60,y0:-Y-y-200,y1:Y-y+20,px:b.getTransform().a,grain:LITE?3:1},m1=coreM(),B1=J[m1.bone],home=add(B1.at,app(B1.R,m1.mid),B1.scale),float=add(home,[225,-70+16*sin(t*1.3),-190]),away=1-lock,arc=sin(PI*lock);
      const where=home.map((v,i)=>lerp(float[i],v,lock)+(i===2?-150*arc:i===1?60*arc:0)),turn1=mul3(B1.R,rot(0.24*away*sin(t*0.9),(0.9*sin(t*0.8)+0.5)*away+tau*lock*away,0.1*away));
      paint([...rig.faces(b,P,{},stance,lamps,{look,J,lean:box1}),...core(b,P,where,turn1,lerp(1.55,B1.scale,lock),rise(t,8,10),box1)]);
    }
    b.restore();
    alpha(c,gate(t,10,12,19.5,21),()=>{
      const S=staging(X,Y);pose(c,-S.x/S.k,-103,min(1,(X-10)/400));install(c,t);c.restore();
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
            const z=i/25*grab;
            return [lerp(wx+w/2,pt[0]+d*19,z)+d*sin(z*PI)*92,lerp(wy+h/2,pt[1],z)+sin(z*7+t*6)*18];
          });
          line(c,path,ink,29);line(c,path,pink,16);
          for(let i=0;i<26;i+=max(3,Math.ceil(3/grab)))box(c,path[i][0]-8,path[i][1]-8,16,16,white);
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
      pixels(c,...close,phase(t,72.8,75.4),cyan,669);
      alpha(c,gate(t,70,72,74,76),()=>button(c,0,329,287,'END TASK',t>72.9));
    }
    if(t>72.9&&t<78){ // the window breaks into a few big pieces, its face comes apart block by block
      const u=(t-72.9)/5.1,Q=flatP(0,0),mid=[wx+w/2,-(wy+h/2)];
      for(let i=0;i<8;i++){const a=i*2.4+0.4,r1=u*(420+260*noise(i));win3(c,Q,{at:[mid[0]+w*((i%4)-1.5)/4+r1*cos(a),mid[1]+h*(i<4?0.25:-0.25)+r1*sin(a)-900*u*u,-260*u*noise(i+4)],w:w*lerp(0.25,0.45,rise(u,0,0.12)),h:h*0.5,yaw:u*7*(noise(i)-0.5),tilt:u*8*(noise(i+2)-0.5),roll:u*(4+a%3),pic:floorPic(5),nu:1,nv:1,a:1-rise(u,0.7,1)});}
      if(u<0.95)alpha(c,1-rise(u,0.6,0.95),()=>face3(c,Q,[mid[0],mid[1],0],min(w-31,h-69)/16.5,t,{burst:0.02+u}));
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
      if(t<94){showStill(g,true);if(dim)box(g,-400,-300,800,600,rgba('#000000',dim));}
      else{pose(g,0,0,1.28);pipes(g,t-94);g.restore();}
    });
    roomShot(b,c,X,Y,P,mood,screen,keyAt(99,null));
  }
  // The duel is staged round (0, 0) at one size; a tall window has it closer and lower, a wide one a little closer.
  const staging=(X,Y)=>tall(X,Y)?{k:1.24,x:-52,y:150}:{k:1.12,x:-30,y:36};
  // After END TASK the five and Bit come out along the taskbar, under a fall of paper in their colours.
  function party(b,c,X,Y,t){
    for(let j=0;j<(LITE?110:210);j++){
      const u=phase(t,72.6+noise(j)*6,80+noise(j)*7);if(u<=0||u>=1)continue;
      const z=noise(j+31),s=9+20*z,x=(noise(j+9)*2.2-1.1)*X+40*sin(t*1.4+j),y=lerp(-Y-40,Y,u),k=cos(t*(2+2*noise(j+5))+j),col=team[j%5];
      pose(z>0.5?c:b,x,y,1,j+t*(noise(j+2)-0.5)*3);box(z>0.5?c:b,-s/2,-s*abs(k)/2,s,max(2,s*abs(k)),k>0?col:tint(col,'#1a1040',0.35));(z>0.5?c:b).restore();
    }
    const on=rise(t,77,79);if(on<=0)return;const size=tall(X,Y)?285:225,step=tall(X,Y)?168:190,x0=tall(X,Y)?-X+92:-2.6*step;
    five.forEach(i=>{const v=ease(rise(t,77+i*0.35,78.4+i*0.35)),hop=abs(sin(t*3.6+i*0.9))*34*rise(t,79,80);if(v<=0)return;const x=x0+i*step,y=Y-64+size*1.1*(1-v)-hop-sin(PI*v)*90;
      b.save();b.beginPath();b.rect(-X,-Y,2*X,2*Y-62);b.clip();b.save();b.globalAlpha*=0.35*v;b.beginPath();b.ellipse(x,Y-66,size*0.3,9,0,0,tau);b.fillStyle='#06102e';b.fill();b.restore();glow(b,x,y-size*0.42,size*0.75,team[i],0.7);for(let j=LITE?3:6;j>0;j--)actor(b,i,hop>8?7:10,x+j*2.4,y-j*0.8,size,0,false,darkSheet());actor(b,i,hop>8?7:10,x,y,size);b.restore();});
    const P=space.camera([0,0,-1000],0,0,0,{f:1000}),bv=ease(rise(t,79,80.4));if(bv>0)bit(b,P,[tall(X,Y)?X-88:x0+5.1*step,-(Y-64)-260*(1-bv),0],t,{s:tall(X,Y)?0.86:1,yaw:-0.3,mood:'yay',hop:1,wave:1});
  }
  function act3(b,c,t,X,Y,o){
    if(t<89){
      const S=staging(X,Y);
      city(b,X,Y,t);wash(b,X,Y,0.16*rise(t,3,9)*(1-rise(t,73,77)),ink);
      if(t<88.5){pose(b,S.x,S.y,S.k);pose(c,S.x,S.y,S.k);try{duel(b,c,X/S.k,Y/S.k,t,o.rig,o.look);}finally{b.restore();c.restore();}}
      frontBar(b,X,Y);
      alpha(c,1-rise(t,0,5),()=>fault(c,X,Y,18));
      if(t>72)party(b,c,X,Y,t);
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
      act3(b,c,t,X,Y,{rig,look});
      b.canvas.style.opacity=String(1-out);
      cover(t<104.8);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:78000,wake:false,trail,land};
  /*TEST*/
  themes.megaranger={models:LITE?'light':'full',
    bench:{covers:true,moments:[4,40,96,122,180,252]},
    get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
