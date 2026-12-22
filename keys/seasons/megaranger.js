// Megaranger · End Task
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,bolt,space,model:M}=root.SentaiKeyTurnKit.canvas;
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
  function actor(c,id,cell,x,y,s,a=0,flip=false){
    if(s<=0||!atlas?.naturalWidth)return;
    pose(c,x,y,s/128,a);c.imageSmoothingEnabled=false;
    if(flip)c.scale(-1,1);
    c.drawImage(atlas,cell*128,id*128,128,128,id===5?-72:-56,-121,128,128);c.restore();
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
  // The glass is centred on the theatre origin so the camera can enter
  // the desktop, then pull back through the very same monitor at save.
  function room(c,X,Y,t,zoom,power){
    box(c,-X,-Y,X*2,Y*2,t<100?fade(c,0,-Y,0,Y,'#100d2c','#69477e','#191030'):fade(c,0,-Y,0,Y,'#ffcb88','#db9062','#392351'));
    pose(c,0,0,1+zoom*0.36);
    const wx=-475;
    frame(c,wx-193,-Y,462,Y+104,'#28265f','#705b8b',ink,15);
    disc(c,wx+96,-Y*0.68,65,'#ffdcbb');
    for(let i=0;i<11;i++){
      const x=wx-177+i*39,y=-76-noise(i+30)*237;
      box(c,x,y,38,128-y,ink);
      for(let j=0;j<11;j++)box(c,x+7,y+22*j+8,10,9,j%3?amber:'#45579b');
    }
    for(let j=0;j<100&&t<100;j++){
      const x=wx-174+noise(j)*414,y=(Y+58)*frac(t*0.82+noise(3*j))-Y;
      line(c,[[x,y],[x-7,y+26]],'#77e4ff82',2);
    }
    box(c,wx+29,-Y,13,Y+141,ink);
    for(let i=0;i<3;i++){
      pose(c,373+97*i,-Y*0.49+i*61,0.76,0.1*i-0.1);
      frame(c,-108,-176,216,309,ink);
      actor(c,i,11,0,47,204);
      text(c,0,101,['ARCADE','NIGHT','1997'][i],32,team[i]);c.restore();
    }
    c.restore();
    box(c,-X,288,2*X,Y,fade(c,0,288,0,Y,'#b8644b','#512758',ink));
    pose(c,0,0,1+zoom*(max(X/305,Y/203)+0.12));
    const plastic=fade(c,-414,-271,293,322,'#fff4ce','#bdb0ab','#78698c');
    frame(c,-213,255,426,99,'#938a95');
    frame(c,-401,-316,802,631,plastic,white,'#39304f',17);
    frame(c,-351,-248,702,495,'#1b1632','#655378','#ecdfd4',15);
    frame(c,-327,-225,654,450,ink,'#120e26','#36234e',8);
    for(let i=0;i<17;i++)box(c,-327+i*15,267,7,24,'#302937');
    text(c,0,286,'MX • 97',23,ink);
    frame(c,231,257,92,43,'#7c7585');
    disc(c,206,278,9,power?acid:redLED);glow(c,206,278,49,power?acid:pink);
    if(power){
      glow(c,0,0,564,cyan,0.45);
      box(c,-312,-208,624,416,fade(c,0,-208,0,208,'#120e32','#156599','#0b1336'));
      for(let j=0;j<130;j++)box(c,612*frac(noise(j)+t*0.012)-306,403*noise(j+74)-201,3,3,cyan);
      text(c,0,-44,'MEGA',89,cyan);text(c,0,14,'ARCADE NETWORK',29);
      text(c,0,117,power===2?'GAME SAVED':'PRESS START',26,amber);
      for(let j=-208;j<209;j+=6)box(c,-312,j,624,2,'#100a2444');
    }
    for(const d of sides){
      frame(c,d*494-80,-129,161,420,plastic);
      for(const y of [-44,132]){
        disc(c,d*494,y,67,ink);ring(c,d*494,y,47,'#45425c',15);disc(c,d*494,y,23,'#7d7393');
      }
    }
    for(let j=0;j<5;j++){
      const w=537+j*29;
      frame(c,-w/2,357+j*28,w,33,'#a99b9d');
      for(let k=0;k<15;k++)frame(c,-w/2+5+k*w/15,358+j*28,w/15-5,23,'#e7dfce',white,ink,3);
    }
    disk(c,-381,407,1.11,-0.31);disk(c,357,443,0.86,0.18);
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
  function crt(c,X,Y,t){
    const z=rise(t,4,8);
    room(c,X,Y,t,z,t>1);
    pose(c,0,0,1+z*(max(X/305,Y/203)+0.12));
    const h=208*rise(t,0.7,1.6);
    if(h){
      box(c,-311,-h,622,h*2,ink);
      glow(c,0,0,272,cyan,0.26);
      if(t>1.5){
        text(c,0,-97,'INET BIOS   4.51',29);
        text(c,0,-37,'MEMORY TEST  '+floor(65536*rise(t,1.5,3))+'K',22,acid);
        text(c,0,37,'Starting MegaOS 98...',24);
        loadBar(c,-176,89,352,rise(t,2,6));
      }
      path(c,'M-305 -195Q0 -231 287 -192L109 -158Q-101 -188 -305 -76Z','#ffffff20');
    }
    c.restore();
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
  async function charge({rotor}){
    loadArt();
    const {X,Y,vector,place,k,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('megaranger','after'),-120,-126,240,545);
    await shoot(60000,(b,c,t)=>{
      b.globalAlpha=rise(t,0,0.86);
      if(t<8)crt(b,X,Y,t);
      if(t>7)alpha(b,rise(t,7,8),()=>{
        if(t<34){desktop(b,X,Y,t);game(b,X,Y,t);}
        else runway(b,X,Y,t-60);
      });
      const intro=rise(t,0,2),auth=gate(t,47,49,57,59),turn=1.54*rise(t,54.7,56.3);
      alpha(b,auth,()=>{
        windowBox(b,-398,-298,796,584,'INET  /  Player authentication',grey);
        box(b,-378,-224,193,484,navy);
        text(b,87,-137,'ARCADE TRIAL COMPLETE',35,navy);
        text(b,87,-81,'5 players recruited',28,ink);
        for(let i=0;i<5;i++)actor(b,i,11,-122+104*i,77,111);
        button(b,67,187,204,'ACCEPT',turn>0);
        button(b,266,187,142,'Cancel');
        pointer(b,lerp(346,83,rise(t,49,54)),lerp(28,193,rise(t,49,54)),1.21,sin(PI*phase(t,54,55)));
      });
      place(key,lerp((r.left+r.width/2)/k-X,-281,intro)+334*sin(turn),
        lerp((r.top+r.height*0.23)/k-Y,182-334*cos(turn),intro),lerp(r.width/(240*k),0.89,intro),
        turn,1-rise(t,0.21,1.5)+auth*(1-rise(t,56,59)));
      scan(c,X,Y);
    }).finished;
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
    return asset('app'+id,()=>M.texture(1080,1000,c=>{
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
    M.sheet(c,P,top,application(id),{nu:6,nv:12});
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
  function sprite(c,P,i,p,h,t,cell,flip=false){
    const q=P.proj(p);
    if(!q||q[2]<114)return;
    const s=h*P.f/q[2];
    const shadow=P.proj([p[0],5,p[2]]);
    if(shadow&&!(p[2]>534&&p[2]<1070)){
      c.beginPath();c.ellipse(shadow[0],shadow[1],s*0.33,s*0.082,0,0,tau);
      c.fillStyle='#08163355';c.fill();
    }
    glow(c,q[0],q[1]-s*0.42,s*0.56,i===5?pink:team[i],0.26);
    actor(c,i,cell,q[0],q[1],s,0,flip);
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
      sprite(c,P,5,enemy,(248+61*escape)*scale,t,t>33?7:floor(abs(t)*5)%2);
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
        sprite(c,P,i,p,(i===0?217:189*enter),t,attack?9:floor(abs(t)*6)%3,enemy[0]<p[0]);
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
  function trail({pieces,duration}){
    loadArt();
    const sc=theatre(),{X,Y,shoot}=sc,part=casing(sc);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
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
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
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
  function pipes(c,t){
    box(c,-312,-208,624,416,ink);
    const route=[[-27,188],[-27,143],[-57,143],[-57,125],[-27,125],[-27,95],[-57,95],[-57,77],[-27,77],[-27,31],
      [-57,31],[-57,14],[-91,14],[-91,-21],[-111,-21],[-111,-133],[-91,-133],[-91,-164],[-57,-164],[-57,-181],
      [57,-181],[57,-164],[91,-164],[91,-133],[111,-133],[111,-21],[91,-21],[91,14],[57,14],[57,31],[28,31],[28,188],[-27,188]];
    const arrow=[[-28,-132],[-28,-36],[-6,-56],[8,-26],[26,-34],[12,-64],[40,-64],[-28,-132]];
    for(const [pts,u,col] of [[route,rise(t,0,8),amber],[arrow,rise(t,5,9),cyan]]){
      const lengths=pts.slice(1).map(([x,y],i)=>hypot(x-pts[i][0],y-pts[i][1]));
      let left=u*lengths.reduce((a,b)=>a+b,0);
      for(let j=0;j<lengths.length&&left>0;j++){
        const p=pts[j],v=mix(p,pts[j+1],min(1,left/lengths[j]));
        const dx=v[0]-p[0],dy=v[1]-p[1];
        pose(c,...p,1,atan2(dy,dx));
        box(c,0,-8,hypot(dx,dy),16,fade(c,0,-8,0,8,ink,col,white,col,ink));
        c.restore();disc(c,...p,8,col);disc(c,p[0]-3,p[1]-3,3,white);
        left-=lengths[j];
      }
    }
  }
  function afternoon(c,X,Y,t){
    const z=rise(t,88,94);
    pose(c,0,-159*z,lerp(max(X/310,Y/207),min(0.71,X/758),z));
    room(c,max(1891,X/0.62),max(1951,Y/0.62),144,0,0);
    glow(c,-713,-526,643,amber,0.39);
    box(c,-X*2,807,4*X,Y*2,fade(c,0,807,0,1533,'#292238','#754450'));
    for(let i=-11;i<=11;i++)line(c,[[i*153,807],[i*591,3111]],ink,5);
    for(let i=0;i<12;i++){
      const y=i*44-571;
      poly(c,[[-1194,y],[1177,y+413],[1177,y+434],[-1194,y+21]],'#ffdb7f39');
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*295;
      frame(c,x-61,319,52,105,team[j]);
      box(c,x-58,339,47,55,white);text(c,x-35,377,'M',29,navy);
      frame(c,x-114,476,228,248,'#45435a','#8b829a',ink,17);
      frame(c,x-135,718,270,69,'#5f5272');
      for(const d of sides)box(c,x+93*d-16,787,32,142,ink);
    }
    pipes(c,t-94);
    box(c,-312,-208,624,416,'#eefcff0a');
    path(c,'M-303 -192Q-197 -211 -29 -192L-293 -126Z','#ffffff20');
    c.restore();
  }
  async function land({robot}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc,part=casing(sc);
    const m=robot.getScreenCTM();
    if(!m)return;
    const rig=M.robotRig(17),look=M.robotLook();
    const body=vector(root.SentaiRobot.render(17),-200,-244,400,560);
    await shoot(108000,(b,c,t)=>{
      const out=rise(t,105,108);
      const x=(m.e+200*m.a)/k-X,y=(m.f+244*m.d)/k-Y;
      place(body,x,y,m.a/k,0,out);part(x,y,m.a/k,0,out);
      if(t<89){
        city(b,X,Y,t);
        if(t<78)alpha(b,1-rise(t,75,78),()=>duel(b,c,X,Y,t,rig,look,part));
        alpha(c,1-rise(t,0,5),()=>fault(c,X,Y,18));
        if(t>72)for(let j=0;j<511;j++){
          const u=phase(t,72+noise(j)*6,81+noise(j)*6);
          if(u>0&&u<1)box(c,noise(j+9)*X*2-X,lerp(-Y,Y,u),14,14,team[j%5]);
        }
        scan(c,X,Y);
      }
      if(t>87)alpha(b,rise(t,87,89),()=>afternoon(b,X,Y,t));
      b.canvas.style.opacity=String(1-out);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:78000,wake:false,trail,land};
  themes.megaranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
