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
    const exit=rise(t,34,39),drag=rise(t,39,44),escape=rise(t,44,47);
    const x=drag*(-X+143),y=drag*182;
    if(t<12)pointer(c,lerp(0,-X+94,rise(t,8,10)),lerp(0,-Y+576,rise(t,8,10)),1,gate(t,10,10.2,10.4,10.6)+gate(t,10.7,10.9,11,11.2));
    if(t<11)return;
    pose(c,x,y,0.08+0.92*rise(t,11,12));
    windowBox(c,-446,-391,892,763,'INET Arcade  /  MEGA.EXE');
    c.save();c.beginPath();c.rect(-437,-337,874,697);c.clip();
    pose(c,0,15,0.72);
    if(t<34){
      fight(c,641,512,26+t-11);
      for(const i of five){
        const active=[1,2,3,4,0][max(0,floor((t-14)/4))]===i;
        frame(c,142*i-343,301,123,57,active?team[i]:navy);
        text(c,142*i-282,340,'P'+(i+1),32);
      }
    }
    else{
      grid(c,641,512,t);bars(c,48,true);
      actor(c,0,6,-164,241,321);
      text(c,0,-152,'K.O.',106,amber);
    }
    c.restore();c.restore();c.restore();
    if(t>=34){
      const a=lerp(184,283,exit)-213*escape,h=188+179*exit-135*escape;
      actor(c,5,exit<0.22?6:floor(t*7)%2,a,h,247+168*exit);
      if(t<45){
        line(c,[[a-49,h-144],[x+442,y+19],[x+441,y+362]],grey,16);
        pixels(c,x+440,y+20,phase(t,35,36),cyan);
        pointer(c,x+5,y-354,1,drag*(1-drag)*4);
      }
      if(t>42)for(const i of five)actor(c,i,2,lerp(-X-121,151*(i-2),rise(t,42+i*0.3,47)),414,133);
    }
  }
  async function charge({rotor}){
    loadArt();
    const {X,Y,vector,place,k,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('megaranger','after'),-120,-126,240,545);
    await shoot(60000,(b,c,t)=>{
      b.globalAlpha=rise(t,0,0.86);
      if(t<8)crt(b,X,Y,t);
      if(t>7)alpha(b,rise(t,7,8),()=>{
        desktop(b,X,Y,t);game(b,X,Y,t);
      });
      const intro=rise(t,0,2),auth=rise(t,47,49),turn=1.54*rise(t,54.7,56.3);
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
      scan(c,X,Y);wash(c,X,Y,rise(t,58,60),teal);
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
  function fold(c,X,Y,t){
    desktop(c,X,Y,t);
    const v=rise(t,0,7),u=rise(t,2,8);
    const P=space.aim([496*u,31+484*u,-978],[0,0,-157*u],0,{f:834});
    const point=(x,y)=>[x-430,316-y*cos(1.49*v),-y*sin(1.49*v)];
    const pos=(x,y)=>P.proj(point(x,y));
    for(const d of sides)pane(c,P,(x,y)=>[d*(542+x*cos(v*1.45)),471-y,x*sin(v*1.45)],884,850,teal);
    pane(c,P,point,860,584,white);
    for(const i of five){
      const p=pos(102+i*139,473);
      actor(c,i,2,p[0],p[1],119*834/p[2]);
    }
    const p=pos(635,324);
    actor(c,5,7,p[0],p[1],229*834/p[2]);
  }
  function paint(c,X,Y,t){
    desktop(c,X,Y,t);windowBox(c,-469,-429,938,831,'Untitled - Paint',grey);
    text(c,-430,-341,'File  Edit  View  Image  Colors',25,ink,'left');
    box(c,-346,-319,793,608,white);
    for(let j=0;j<10;j++)button(c,-402,j*59-289,77,['✎','A','/','O','+','[]','S','*','~','?'][j]);
    for(let j=0;j<14;j++)frame(c,-412+j*60,319,54,53,[ink,teal,navy,grey,white,...team,acid,cyan,pink,amber][j],ink,white,3);
    const erase=rise(t,7,12);
    for(const i of five){
      const ramp=phase(t,i*0.58,i*0.58+4.1);
      const p=u=>[-316+u*721,218-i*74-82*sin(PI*u)+16*sin(u*13+i)];
      const pts=many(65,j=>p(ramp*j/64)).filter(([x])=>x<389-697*erase);
      if(pts.length>1)line(c,pts,team[i],14);
      const a=p(max(0,ramp-0.13-0.075*i));
      actor(c,i,i%2?8:2,a[0]+24,a[1]+(Y+258)*rise(t,7.6+i*0.53,10+i*0.53)+31*sin(t*5+i),122);
      if(ramp<1&&ramp>0)pointer(c,...p(ramp),0.71);
    }
    const x=389-697*erase;
    actor(c,5,erase?7:1,x-32,51,242);
    frame(c,x-66,-37,92,79,'#ff87b1');box(c,x-61,-29,82,26,white);
    pixels(c,x,0,frac(t*1.61),pink,116);
  }
  function cards(c,X,Y,t){
    desktop(c,X,Y,t);windowBox(c,-446,-391,892,768,'Solitaire','#00772d');
    for(let i=0;i<7;i++)frame(c,-412+i*120,-306,99,139,i<3?navy:grey);
    for(let j=0;j<138;j++){
      const u=phase(t,j*0.056,j*0.056+5.4);
      if(!u||u===1)continue;
      const x=lerp(-327+(j%7)*117,(noise(j+235)*2-1)*(X+246),u);
      const y=lerp(-223,Y+249,u)-254*abs(sin(u*PI*3))*(1-u);
      pose(c,x,y,0.77+u*0.91,sin(j+t)*u*0.63);
      frame(c,-54,-76,108,152,white,grey,ink,3);
      const col=j%2?'#be1529':ink;
      text(c,-31,-35,'A23456789TJQK'[j%13],27,col);
      text(c,0,30,'♣♥♠♦'[j%4],54,col);c.restore();
      if(j%22===0)actor(c,j/22%6,8,x,y-57,141,-u);
    }
  }
  function folders(c,X,Y,t){
    desktop(c,X,Y,t);
    const P=space.aim([355*sin(t*0.77),162,-811],[0,0,0],0,{f:811});
    for(let j=11;j>=0;j--){
      const z=451*((j+12-0.84*t)%12)-535,d=j%2?1:-1;
      const a=1.29*rise(t,j*0.71,j*0.71+1.5);
      const p=(x,y)=>[d*(291+x*cos(a)),361-y,z+x*sin(a)];
      pane(c,P,p,577,677,'#ffe893');
      space.face(c,P,[p(0,86),p(126,86),p(209,188),p(561,188),p(561,644),p(0,644)],amber,ink,3);
    }
    windowBox(c,-388,-420,776,121,'Explorer   /   C:\\INET\\ARCADE',white);
    text(c,0,-324,'Edit   Cut    Copy    Paste    Delete',27,ink);
    const jump=frac(t*0.38),side=floor(t*0.38)%2?1:-1;
    actor(c,5,7,side*237,105,273*(1-rise(jump,0.79,1)));
    pixels(c,-side*237,0,phase(jump,0,0.36),pink);
    button(c,side*206,-183,178,jump<0.52?'Paste':'Cut',jump>0.78);
    pointer(c,side*195,-165,1);
    for(const i of five)actor(c,i,2,138*(i-2),329+32*sin(8*t+i),179);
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
  function overflow(c,X,Y,t){
    desktop(c,X,Y,t);
    const count=min(156,1+floor(0.99*t*t));
    for(let i=0;i<count;i++){
      const x=i?lerp(-X-57,X-204,noise(i+41)):-201;
      const y=i?lerp(-Y-81,Y-183,noise(i+82)):-149;
      windowBox(c,x,y,318,237,'Copy '+i,navy);
      actor(c,5,floor(t*4+i)%2,x+152,y+207,146);
    }
    for(let j=0;j<min(count,14);j++)button(c,-X+239+j*142,Y-31,139,'Copy '+j,true);
    const tear=rise(t,8,14);
    if(!tear)return;
    for(const d of sides){
      const pts=many(56,i=>[d*tear*(X+388+124*sin(i*1.3))-d*136*tear,-Y+2*Y*i/55]);
      poly(c,[...pts,[0,Y],[0,-Y]],blue);
      line(c,pts,grey,11);
    }
  }
  function trail({pieces,duration}){
    loadArt();
    const sc=theatre(),{X,Y,shoot}=sc,part=casing(sc);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      if(t<9)fold(b,X,Y,t);
      else if(t<22)paint(b,X,Y,t-9);
      else if(t<34)cards(b,X,Y,t-22);
      else if(t<46)folders(b,X,Y,t-34);
      else if(t<60)overflow(b,X,Y,t-46);
      else fault(b,X,Y,t-60);
      const drop=gate(t,4,8,44,52);
      // A selected file follows the cursor, then gets swallowed by the
      // copied processes. The wizard picks it back up after the crash.
      const x=307*cos(t*0.49),y=-201+51*sin(t*1.8);
      part(x,y,0.87,0,drop);
      alpha(b,drop,()=>{
        box(b,x-49,y-49,98,98,'#000080bb');
        box(b,x-68,y+51,136,32,navy);
        text(b,x,y+74,'CORE.SYS',23);
      });
      alpha(c,drop,()=>pointer(c,x+27,y+21,0.86));
      scan(c,X,Y);
      wash(c,X,Y,1-rise(t,0,1),teal);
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
