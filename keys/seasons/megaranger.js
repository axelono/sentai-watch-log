// Megaranger — Beyond the Screen
(function(root){
  'use strict';
  const {themes,svgEl,pageLayer,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,ramp,bolt,ribbon,space}=root.SentaiKeyTurnKit.canvas;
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
  function flash(c,X,Y,t,times){
    for(const h of times)wash(c,X,Y,gate(t,h-0.23,h,h+0.022,h+0.42));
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
  function glitch(c,X,Y,t,q){
    if(!q)return;
    c.save();c.globalAlpha*=q;
    for(let i=0;i<83;i++){
      const n=floor(t*23)*29+i;
      const x=(noise(n)*2-1)*X,y=(noise(n+29)*2-1)*Y;
      box(c,x,y,noise(n+82)*238,noise(n+53)*21,[pink,cyan,ink,white][i%4]);
      box(c,x-36,y+22,124,3,acid);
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
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#100d2c','#69477e','#191030'));
    pose(c,0,0,1+zoom*0.36);
    const wx=-475;
    frame(c,wx-193,-Y,462,Y+104,'#28265f','#705b8b',ink,15);
    disc(c,wx+96,-Y*0.68,65,'#ffdcbb');
    for(let i=0;i<11;i++){
      const x=wx-177+i*39,y=-76-noise(i+30)*237;
      box(c,x,y,38,128-y,ink);
      for(let j=0;j<11;j++)box(c,x+7,y+22*j+8,10,9,j%3?amber:'#45579b');
    }
    for(let j=0;j<100;j++){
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
    box(c,-X,-Y,2*X,2*Y,fade(c,-X,-Y,X,Y,'#051553','#168b99','#124482'));
    for(let j=0;j<12;j++)ring(c,173,0,75+52*j,'#48ffff25',4);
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
  function fracture(c,X,Y,t){
    for(let j=0;j<16;j++){
      const a=j*2.4,q=rise(t,0.11*j,0.11*j+0.62);
      const pts=Array.from({length:11},(_,k)=>polar(85,-46,a+noise(j*22+k)*0.18,k*q*hypot(X,Y)/10));
      line(c,pts,ink,8);line(c,pts,white,2);
      for(let k=2;k<8;k+=3)line(c,[pts[k],polar(...pts[k],a+0.91,85*q)],cyan,2);
    }
  }
  function versus(c,X,Y,t){
    const next=rise(t,18.5,20.8),sel=min(4,floor(max(0,t-18)*0.72));
    windowBox(c,-438,-367,876,725,'SELECT.EXE');
    for(const d of sides){
      const id=d<0?sel:5,x=d*(192+(1-next)*627);
      pose(c,x,0,1);
      poly(c,[[-144,-220],[188,-220],[144,68],[-188,68]],d<0?team[sel]:pink,white,5);
      actor(c,id,11,0,49,276);
      text(c,0,122,d<0?'PLAYER 1':'GLITCH',36);
      c.restore();
    }
    for(const i of five){
      const x=(i-2)*133;
      frame(c,x-57,163,114,122,i===sel?white:'#353e67');
      actor(c,i,11,x,267,90);
    }
    text(c,0,-67,'VS',97,amber);
    pixels(c,(sel-2)*133,210,frac(max(0,t-18)*0.72),team[sel],104);
    const lock=gate(t,24,25,26,27);
    if(lock){
      box(c,-X,-89,2*X,148,ink);
      text(c,0,19,'5P LINKED',76*lock,cyan);
    }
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
    if(t>=49){
      // The opponent prises its own health bar out of the HUD.
      const gather=rise(t,49,51.1);
      const launch=rise(t,54.8,55.96);
      actor(c,0,t<54.8?5:6,ax+142*launch,241+818*launch,332+874*launch,-launch*1.24);
      const a=lerp(0,-1.19,gather)+tau*rise(t,51.25,53.19)+1.72*smash;
      const h=mix([427,-387],[55,-23],gather);
      pose(c,...h,1+smash*0.56,a);
      frame(c,-411,-23,412,48,ink);
      box(c,-405,-16,396*rise(t,49,51),34,pink);
      for(let j=0;j<11;j++)box(c,-393+j*35,-15,4,30,white);
      c.restore();
      if(t>51)ribbon(c,Array.from({length:25},(_,j)=>polar(...h,a+PI-1.55+j*0.064,392)),28,pink,gather);
      pixels(c,85,-46,phase(t,55,56.5),white,661);
      if(t>55)fracture(c,X,Y,t-55);
      glitch(c,X,Y,t,rise(t,55.4,59.7));
    }
  }
  async function charge({rotor}){
    loadArt();
    const {X,Y,k,place,shoot,vector}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('megaranger','after'),-120,-224,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*224/545)/k-Y];
    await shoot(60000,(b,c,t)=>{
      const enter=rise(t,0,2.76),plug=rise(t,3,6.28),turn=rise(t,6.5,8.1);
      const p=mix(start,mix([0,83],[265,275],plug),enter);
      b.globalAlpha=enter;
      place(key,...p,lerp(r.width/k/240,1.21-0.74*plug,enter),turn*PI/2,1-rise(t,8.2,9.42));
      if(t<11){
        room(b,X,Y,t,rise(t,9,11),turn>0.8);
        pixels(c,265,275,phase(t,8,9.5),cyan,248);
      }else if(t<27){
        desktop(b,X,Y,t);
        if(t<18){
          windowBox(b,-295,-273,654,466,'LINK.EXE');
          for(const [i,s] of ['MEGA OS  4.0','> MODEM 56K','> NETWORK FOUND','> ARCADE.EXE'].entries()){
            if(t>11+i*0.78)text(b,-253,-141+i*62,s,35,acid,'left');
          }
          for(let j=0;j<25*phase(t,12.2,16.5);j++)box(b,-248+j*22,91,17,57,cyan);
          pixels(c,-X+94,-Y+576,phase(t,16.64,17.92),cyan,271);
        }else versus(b,X,Y,t);
      }else fight(b,X,Y,t);
      const mouse=mix([265,275],[-X+94,-Y+576],rise(t,8.3,16.7));
      if(t<26){
        const pt=mix(mouse,[min(4,floor(max(0,t-18)*0.72))*133-249,232],rise(t,17,19));
        pointer(c,...pt,gate(t,7,8,24,26),gate(t,16.5,16.69,16.78,17.12));
      }
      if(t>11)scan(c,X,Y);
      flash(c,X,Y,t,[11,18,27,55.1]);wash(c,X,Y,rise(t,59,60),ink);
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const p=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:ink},p);
      p.animate([{opacity:1},{opacity:1,offset:0.58},{opacity:0}],{duration:970}).finished.then(()=>p.remove(),()=>p.remove());
    }
  }
  function casing(sc){
    const g=sc.vector(root.SentaiRobot.render([18],{cradle:false}),-47,-46,94,92);
    g.firstElementChild.setAttribute('viewBox','153 198 94 92');
    g.firstElementChild.setAttribute('overflow','hidden');
    return (...args)=>sc.place(g,...args);
  }
  function rush(c,X,Y,t,q,col=cyan){
    if(!q)return;
    c.save();c.globalAlpha*=q;
    for(let j=0;j<164;j++){
      const u=frac(noise(j)+t*(0.46+noise(j+53)*0.91)),r=102+u*u*hypot(X,Y);
      line(c,[polar(0,0,j,r),polar(0,0,j,r+207*u*u)],j%4?col:'#d667fd',u*3+0.2);
    }
    c.restore();
  }
  // The target of each jump is also the title bar of the next window.
  const pads=[[-238,153],[183,-94],[-174,-207],[222,131],[-229,223],[96,-117],[-201,74],[201,-176],[0,0]];
  function jump(t){
    const u=min(8,max(0,(t-1.5)/2.2)),i=min(7,floor(u));
    const q=rise(u-i,0.18,0.94),[x,y]=mix(pads[i],pads[i+1],q);
    return [x,y-142*sin(q*PI)];
  }
  function desktopRaid(b,c,X,Y,t){
    desktop(b,X,Y,t);
    const flip=PI*rise(t,7,8.4)+PI*rise(t,12.8,14.3);
    pose(b,0,0,1,flip);
    for(let i=0;i<pads.length;i++){
      const [x,y]=pads[i],u=t-1.5-i*2.2;
      const open=gate(u,-4,-1,1.8,2.77);
      if(open){
        pose(b,x,y+58,open,rise(u,1.8,2.77)*1.29);
        windowBox(b,-171,0,342,153,['HANGAR','CACHE','ARCADE','MODEM','DATA','CORE','SYS','SAVE','???'][i]);
        for(let j=0;j<14;j++)box(b,-147+j*21,75,16,44,noise(j+i)>0.33?cyan:pink);
        b.restore();
      }
      pixels(b,x,y+87,phase(u,1.98,3.19),pink,202);
    }
    const [ex,ey]=jump(t-1.98);
    actor(b,5,frac(t/2.2)<0.4?4:9,ex,ey+128,250,0.19*sin(t*4),sin(t*1.44)>0);
    b.restore();
    const [x,y]=jump(t);
    const p=[x*cos(flip)-y*sin(flip),x*sin(flip)+y*cos(flip)];
    const delay=phase(t,18.9,21);
    glitch(c,X,Y,t,0.18+delay*0.82);
    if(delay){
      pose(c,0,0,1+9*delay,delay*PI/2);
      windowBox(c,-223,-155,446,310,'FATAL ERROR');
      text(c,0,27,'STACK OVERFLOW',32,pink);c.restore();
    }
    return [...p,1.37+delay*1.16,flip+tau*rise(frac((t-1.5)/2.2),0.18,0.94)];
  }
  // Chips and cylindrical capacitors occupy actual board coordinates.
  // A clear data bus runs along z, with a fan spanning its far end.
  const parts=space.blocks({x:[-9,9],z:[-5,31],cell:213,skip:(x,z)=>abs(x)<2||z%7===0,
    height:(x,z)=>96+noise(x*11+z)*435,inset:[52,88]});
  function component(c,P,s,t){
    const {cx,cz,h,gx,gz}=s;
    if((gx+gz)%3){
      space.solid(c,P,s,{pal:['#253651','#192238','#4df0bb'],lit:0.86,lamp:cyan},h);
      for(const d of sides)for(let j=-2;j<=2;j++){
        const x=d<0?s.x0:s.x1,z=cz+j*21;
        space.seg(c,P,[x,36,z],[x+d*26,8,z],amber,4);
      }
      space.seg(c,P,[s.x0,h+1,cz],[s.x1,h+1,cz],mintLight,4);
    }else{
      const at=(j,y)=>[cx+69*cos(j*PI/6),y,cz+69*sin(j*PI/6)];
      for(let j=0;j<12;j++){
        const a=at(j+0.5,0);
        if((a[0]-cx)*(P.pos[0]-cx)+(a[2]-cz)*(P.pos[2]-cz)<0)continue;
        space.face(c,P,[at(j,0),at(j,h),at(j+1,h),at(j+1,0)],['#133883','#347adb','#8cfafa','#1f5dcb'][j%4]);
      }
      if(P.pos[1]>h){
        space.face(c,P,Array.from({length:12},(_,j)=>at(j,h)),'#bcdce6');
        for(let j=0;j<2;j++)space.seg(c,P,at(j*3,h),at(j*3+6,h),ink,3);
      }
      space.ringOn(c,P,cx,cz,70,cyan,3,h-26,16);
    }
  }
  const mintLight='#45ffcf';
  function fan(c,P,t){
    const at=(a,r,z=5110)=>[cos(a)*r,289+sin(a)*r,z];
    for(let j=0;j<42;j++){
      const a=j*tau/42,b=(j+1)*tau/42;
      space.face(c,P,[at(a,313),at(b,313),at(b,379),at(a,379)],j%2?'#68788d':'#39536c',ink,2);
      space.seg(c,P,at(a,321),at(b,321),pink,5);
    }
    for(let j=0;j<7;j++){
      const a=j*tau/7+t*2.61;
      space.face(c,P,[at(a,55),at(a+0.63,59),at(a+1.04,246),at(a+0.78,310),at(a+0.34,304)],
        '#2b3a58',cyan,3);
    }
    space.face(c,P,Array.from({length:20},(_,j)=>at(j*PI/10,66)),ink,pink,7);
  }
  function board(c,X,Y,t){
    const reverse=t>=10&&t<15;
    const dive=rise(t,0,5),pass=rise(t,19,23);
    const z= -590+229*t+124*ramp(t,16,21);
    const x=146*sin(t*0.92)-129*pass;
    const y=lerp(1631,171,dive)+67*sin(t*2)+126*pass;
    const pos=[x,y,z],focus=reverse?[0,167,z-843]:[0,183+151*pass,z+735];
    const bank=0.34*sin(t*1.31)+tau*rise(t,20.8,24.45);
    const P=space.aim(pos,focus,bank,{f:655,near:24});
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,'#0a666f',ink));
    pose(c,0,0,1,bank);
    space.face(c,P,[[-3000,0,-1660],[3000,0,-1660],[3000,0,8390],[-3000,0,8390]],'#083333');
    for(let j=-25;j<=25;j++){
      const dx=j*36;
      for(let k=-2;k<12;k++){
        const v=k*720;
        const a=[dx,2,v],b=[dx+61,2,v+61],e=[dx+61,2,v+648];
        const color=j%3?'#248e7a':amber;
        space.seg(c,P,a,b,color,3);space.seg(c,P,b,e,color,3);
        space.seg(c,P,e,[dx,2,v+720],color,3);
        const pulse=v+61+468*frac(t*1.68+j*0.37);
        space.seg(c,P,[dx+61,4,pulse],[dx+61,4,pulse+85],cyan,5);
      }
    }
    const items=[];
    for(const s of parts){
      const p=[s.cx,s.h/2,s.cz];
      if(space.inView(P,P.view(p),s.r,X,Y,3310))items.push({d:space.depthKey(P,p),draw:()=>component(c,P,s,t)});
    }
    if(!reverse&&z<5090)items.push({d:5110-z,draw:()=>fan(c,P,t)});
    space.paint(items);c.restore();
    if(reverse){
      const size=rise(t,10,14.9);
      actor(c,5,9,-123+211*sin(t*3),15+size*142,159+size*381,0.25*sin(t*3));
      for(const d of sides)bolt(c,0,-124,d*X,Y*sin(t*5),floor(t*21)+d,size,pink);
    }
    rush(c,X,Y,t,0.17+0.51*gate(t,20,23,24,26));
  }
  // The low-poly opponent is built as rotating, shaded facets.
  function boss(c,x,y,s,t){
    if(s<=0)return;
    pose(c,x,y,s);
    const P=space.aim([442*sin(t),112,-442*cos(t)],[0,0,0],0,{f:530});
    const items=[];
    const v=(i,h,r)=>[cos(i*PI/4)*r,h,sin(i*PI/4)*r];
    for(let j=0;j<8;j++)for(const d of sides){
      const a=v(j,0,136),b=v(j+1,0,136),tip=v(j+0.5,d*(163+21*cos(t*4)),36);
      items.push({d:space.depthKey(P,a),draw:()=>space.face(c,P,[a,b,tip],j%2?'#782567':'#2a174c',pink,4)});
    }
    space.paint(items);
    path(c,'M-103 -49 L0 -14 L103 -49 L61 9 L0 34 L-61 9Z',ink,pink,5);
    disc(c,0,-8,17,white);glow(c,0,-8,94,pink);c.restore();
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,core=casing(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      let x,y,s,a;
      if(t<21){
        [x,y,s,a]=desktopRaid(b,c,X,Y,t);
      }else if(t<48){
        const u=t-21;
        board(b,X,Y,u);
        const dodge=gate(u,9.58,10.6,15,16.2),dive=gate(u,20,22,23,24.54);
        x=223*sin(1.52*u)*(1-dive)+141*dive;
        y=54+128*cos(u*2.18)+104*dodge;
        s=1.52+0.39*sin(u*2)-dive*0.71;
        a=0.43*sin(u*3)+tau*rise(u,20.8,24.45);
        flash(c,X,Y,u,[10,15]);
      }else{
        const u=t-48;
        grid(b,X,Y,u);rush(b,X,Y,t,0.5,pink);
        const smash=rise(u,9.6,11.1);
        boss(b,0,-139,1.31*(1-smash),u);
        x=291*sin(u*2.81)*(1-smash);y=151+71*cos(t*4)-285*smash;
        s=1.56+0.36*cos(u*2);a=tau*rise(u,6.6,10.9);
        for(const d of sides)for(let j=0;j<4;j++){
          const q=frac(u*0.67+j/4);
          const p=[d*434*q,-139+q*598];
          line(b,[mix([0,-139],p,0.71),p],pink,14);glow(c,...p,44,pink);
        }
        pixels(c,0,-139,phase(u,10.45,12.8),pink,661);
        glitch(c,X,Y,t,rise(u,11,13));
      }
      glow(b,x,y,148,cyan);core(x,y,s,a);
      pointer(c,x+27,y+34,1.13,0.15);
      flash(c,X,Y,t,[21,48]);wash(c,X,Y,1-rise(t,0,1.4)+rise(t,60,61),ink);
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  function split(sc,parts,cx,cy,w,h){
    const pair=sides.map(d=>{
      const g=sc.vector(root.SentaiRobot.render(parts,{cradle:false}),-w/2,-h/2,w,h);
      g.firstElementChild.setAttribute('viewBox',[200+d*(200-cx)-w/2,cy-h/2,w,h].join(' '));
      g.firstElementChild.setAttribute('overflow','hidden');return g;
    });
    return (d,...pose)=>sc.place(pair[d<0?0:1],...pose);
  }
  function puppet(sc){
    const body=sc.vector(root.SentaiRobot.render([1,2,3,4,5,6,9,10,11,12,13,14,15,17]),-200,-244,400,560);
    const upper=split(sc,[7],118,185,46,90);
    const fore=split(sc,[7,8,16],112,279,56,104);
    const core=casing(sc);
    return (x,y,s,t,show)=>{
      const virus=gate(t,2,7,22,26),wind=gate(t,27,33,34,34.42);
      const punch=gate(t,34,34.44,36.63,38);
      sc.place(body,x,y,s,0,show);
      const hands=[];
      for(const d of sides){
        const a=d*((0.55+0.87*sin(t*5+d))*virus+0.36*wind)-(d>0?1.74*punch:0);
        const b=d*((1.61+0.97*sin(t*6+d))*virus+1.91*wind)-(d>0?1.57*punch:0);
        const at=(p,u,v,r)=>[p[0]+s*(u*cos(r)-v*sin(r)),p[1]+s*(v*cos(r)+u*sin(r))];
        const shoulder=[x+d*72*s,y-106*s];
        upper(d,...at(shoulder,d*10,47,a),s,a,show);
        const elbow=at(shoulder,d*16,92,a);
        fore(d,...at(elbow,0,49,b),s,b,show);
        hands.push(at(elbow,0,87,b));
      }
      const dock=rise(t,19,24);
      const p=mix([x+219*sin(t*1.74),y+164*cos(t*2.17)],[x,y],dock);
      core(...p,lerp(1.5,s,dock),tau*dock,show*rise(t,16,19));
      return {hands,p};
    };
  }
  function prison(c,X,Y,t,x,y){
    const q=gate(t,1,5,22,25);
    if(!q)return;
    glow(c,x,y,266,pink,q);
    for(let i=0;i<18;i++){
      const v=t*2+i*tau/18;
      const p=polar(x,y,v,127+43*sin(t*4+i));
      line(c,[[x,y],p],pink,4*q);
      box(c,p[0]-14,p[1]-13,29*q,27*q,ink);
      box(c,p[0]-9,p[1]-8,17*q,14*q,pink);
    }
    boss(c,x,y,q*0.47,t);glitch(c,X,Y,t,q*0.15);
  }
  function comeback(b,c,X,Y,t,robot){
    const wake=rise(t,0,3),punch=gate(t,34,34.46,36,38);
    const ready=rise(t,26,31);
    const x=-169*ready+57*punch,y=-1+23*sin(t*4)*gate(t,3,6,20,25);
    const s=1.33-0.15*ready;
    grid(b,X,Y,t);
    for(let j=0;j<11;j++){
      const q=frac(j/11+t*0.41);
      pose(b,0,0,q*2.46,t*0.17);
      ring(b,0,0,382,cyan,3);b.restore();
    }
    const {hands,p}=robot(x,y,s,t,wake*(1-rise(t,36,37.9)));
    prison(c,X,Y,t,x,y);
    for(const i of five){
      const d=i%2?1:-1;
      const f=gate(t,6+i*1.92,7.2+i*1.92,25.3,28);
      if(!f)continue;
      const px=d*(i===4?0:329),py=i===4?407:i<2?64:323;
      const anchor=i===4?[x,y]:hands[i%2];
      windowBox(b,px-111,py-217,222,236,'P'+(i+1)+'.EXE');
      actor(c,i,f>0.87?9:2,px,py,180*f,0,d>0);
      const grip=[px-d*53,py-92];
      const end=mix(grip,anchor,f);
      line(c,[grip,end],team[i],12*f);
      line(c,[grip,end],white,3*f);
      glow(c,...end,59,team[i]);
      pixels(c,...end,phase(t,7.2+i*1.92,8.13+i*1.92),team[i],136);
    }
    if(t>15&&t<25)pointer(c,...p,1.22,gate(t,23,24,24.16,25));
    pixels(c,x,y,phase(t,23.88,26.86),cyan,507);
    const enemy=[x+365*ready,y-106*ready];
    if(t>24){
      boss(c,...enemy,rise(t,24.2,26.8)*(1-rise(t,34.5,35.6)),t);
      const hand=hands[1];
      for(const i of five){
        const q=gate(t,26+i*0.65,28+i*0.65,34,34.6);
        if(!q)continue;
        const at=u=>polar(...hand,i*tau/5+u*5,177*(1-rise(t,30,33.82))+32);
        ribbon(c,Array.from({length:24},(_,j)=>at(t-0.29+j*0.013)),14,team[i],q);
        glow(c,...hand,130,team[i],q);
      }
      if(punch){
        const beam=mix(hand,enemy,punch);
        line(c,[hand,beam],cyan,104*punch);
        line(c,[hand,beam],white,51*punch);
        glow(c,...beam,203,cyan);
        for(const i of five){
          const shock=phase(t,34.42+i*0.12,35.36+i*0.12);
          if(shock>0&&shock<1)ring(c,...enemy,718*shock,team[i],19*(1-shock));
        }
      }
      pixels(c,...enemy,phase(t,34.39,37.14),white,712);
      rush(c,X,Y,t,punch,cyan);
    }
  }
  // On the way out the same hit punches through the polygon model,
  // the operating system, then the original sprite arena.
  function rewind(b,c,X,Y,t){
    const u=t-37;
    if(u<4)board(b,X,Y,21-u*2.38);
    else if(u<8){
      desktop(b,X,Y,t);
      for(let j=0;j<7;j++){
        const q=frac(0.14*j+u*0.64);
        pose(b,53*sin(t+j),0,q*2.78,(q-0.5)*0.57);
        windowBox(b,-267,-189,534,378,'HANGAR / '+j);
        text(b,0,-76,'SYSTEM ERROR',39,pink);b.restore();
      }
    }else grid(b,X,Y,t);
    const q=phase(u,7.1,10.4);
    const x=lerp(116*sin(t*2),288,q),y=lerp(103+97*sin(t*4),264,q);
    const size=394+108*cos(t*3);
    if(u<4)boss(c,x,y-111,1.18,t*3);
    else {
      const burst=rise(u,10,10.68);
      actor(c,5,6,x,y,size*(1-burst),tau*(rise(u,4,10)*3+burst));
    }
    if(u>7.9){
      actor(c,6,u<10.27?3:10,-251,266,366);
      bars(c,47);
    }
    if(u<10){
      rush(c,X,Y,t,0.93,pink);
      fracture(c,X,Y,frac(u/4)*3);
    }
    if(u>=10){
      pixels(c,269,109,phase(u,10,11.24),pink,562);
      const a=gate(u,10.1,10.53,12,12.81);
      pose(c,0,-52,a,-0.13);
      text(c,9,14,'K.O.',187,ink);text(c,0,0,'K.O.',187,amber);c.restore();
    }
    flash(c,X,Y,u,[4,8,10.1]);
  }
  async function land({robot}){
    loadArt();
    const sc=theatre(),{X,Y,shoot}=sc,rig=puppet(sc);
    await shoot(65000,(b,c,t)=>{
      if(t<37)comeback(b,c,X,Y,t,rig);
      else if(t<50)rewind(b,c,X,Y,t);
      else if(t<56.5){
        desktop(b,X,Y,t);
        windowBox(b,-386,-276,772,555,'SAVE GAME');
        const q=rise(t,51.3,54.7);
        disk(b,0,-88,1.74,tau*q);
        text(b,0,86,q<1?'WRITING...':'GAME SAVED',49,acid);
        for(let j=0;j<floor(q*25);j++)box(b,-311+j*25,147,20,64,cyan);
        const mx=lerp(215,43,rise(t,50,51.34));
        pointer(c,mx,-31,1.38,gate(t,51,51.36,51.56,51.9));
        pixels(c,0,-95,phase(t,54.7,56.4),acid,251);
      }else{
        const zoom=1-rise(t,56.5,60.1);
        b.globalAlpha=1-rise(t,63.6,65);
        room(b,X,Y,t,zoom,t<62.6?2:0);
        if(t<62.65){
          const s=gate(t,59.66,60.37,62,62.65);
          pose(c,136,65,s*1.26,-0.23);
          path(c,'M-55 47V-16H-25V-33H-14V-51H-5V-77H14V-67H22V-22H58V-12H68V32H55V49Z',white,ink,6);
          box(c,-57,-20,22,69,cyan);c.restore();
        }
        const off=phase(t,62.6,63.6);
        if(off>0&&off<1)box(c,-313*(1-off),-3,626*(1-off),6,white);

      }
      if(t<56.5)scan(c,X,Y);
      flash(c,X,Y,t,[24,34.48,37,50,56.5]);
      wash(c,X,Y,1-rise(t,0,1.2),ink);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:61000,wake:false,trail,land};
  themes.megaranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
