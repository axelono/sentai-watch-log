// Liveman · What Is a Life Worth?
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow}=root.SentaiKeyTurnKit.canvas;
  const {PI,sin,cos,abs,floor}=Math;
  const lilac='#b490ff',white='#fffceb',ink='#101932',red='#ff5344',blue='#64e1ff',gold='#ffc35e',volt='#ff529f';
  const frac=n=>n-floor(n), sides=[-1,1];
  function oval(c,x,y,w,h,col,a=0,stroke,width=1){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);if(col){c.fillStyle=col;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function spark(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*2,col);
    poly(c,Array.from({length:8},(_,i)=>polar(x,y,i*PI/4,i%2?r*0.11:r)),white);
  }
  function coast(c,X,Y,t,level,pan){
    box(c,-X,-Y,2*X,Y+level,fade(c,0,-Y,0,level,'#325693','#8bdaf4','#ffcf98'));
    glow(c,208,-249,322,white,0.73);
    disc(c,208,-249,76,'#fff6d5');
    for(let j=0;j<26;j++){
      const x=(frac(noise(j)-pan/6400-0.007*t)-0.5)*(X*2+510);
      const y=level-noise(j+18)*(level+Y);
      oval(c,x,y,68+113*noise(j+41),7+noise(j)*23,'#fff4e481');
      oval(c,x+59,y-12,58,19,'#fff4e47c');
    }
    for(let j=0;j<2;j++){
      const pts=[[-X,level]];
      for(let x=-X;x<X+45;x+=42){
        const v=x+pan*(0.08+j*0.11);
        pts.push([x,level-95+j*41-49*sin(v/163+j)-18*cos(v/44)-13*sin(v/23)]);
      }
      poly(c,[...pts,[X,level]],j?'#33647a':'#72899c');
    }
    box(c,-X,level,X*2,Y-level+1,fade(c,0,level,0,Y,'#348893','#123461','#080e2b'));
    for(let i=0;i<106;i++){
      const y=level+(Y-level)*noise(i+9),x=X*(2*frac(noise(i+2)-pan/2104)-1);
      line(c,[[x,y],[x+19+54*noise(i)+13*cos(t*2+i),y]],i%4?'#9deaff65':'#fff2c895',1.8);
    }
  }
  // Three independent rhythms. The falcon banks, the dolphin flexes vertically,
  // and the lion's fore and hind paws reach the ground on different beats.
  function beast(c,id,x,y,s,t,a=0){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const col=[red,gold,blue][id];
    glow(c,0,0,179,col,0.45);
    if(id===0){
      for(const d of sides){
        const beat=sin(5*t+0.47*d);
        pose(c,-11,0,1,0.34*d+0.32*beat);
        c.scale(1,d*(0.62+0.26*beat*d));
        for(let j=0;j<12;j++){
          const h=199-6*j+16*sin(t*5-j*0.19);
          const w=-113+10*j;
          poly(c,[[15,0],[w-22,90],[w-48,h],[w-15,h-31],[w+16,85]],
            fade(c,0,0,0,h,'#671b33',red,white),ink,2);
        }
        path(c,'M42 0 Q24 113 -128 130 L-75 97 L-106 89 L-38 70 L-56 62Z',red,white);
        c.restore();
      }
      path(c,'M-39 -14 L-145 -42 L-116 -3 L-149 25 L-32 10Z','#85223c',white);
      path(c,'M-67 0 Q20 -59 62 -32 L108 -9 L63 27 Q12 43 -67 0Z',red,ink,3);
      path(c,'M25 -24 Q81 -62 95 -10 L74 22 L11 19 L46 2Z',white);
      path(c,'M82 -10 Q128 -13 105 20 L96 6 L77 7Z',gold,ink);
      path(c,'M47 -23 L82 -13 L69 -6Z',ink);
    }else if(id===1){
      path(c,'M-79 -13 Q-162 -18 -157 -72 Q-150 -121 -196 -81',null,gold,8);
      oval(c,-195,-78,11,22,'#ab4928',0.6);
      for(let j=0;j<4;j++){
        const v=t*8.5+j*2.41;
        pose(c,j<2?-61:56,2,1,sin(v)*0.99);
        path(c,'M-22 0 Q-17 36 3 47 L-8 89 L12 91 L24 41 L16 -9Z',j%2?gold:'#b46537',ink,3);
        oval(c,11,88,20,9,gold);c.restore();
      }
      oval(c,-8,0,93,39,fade(c,0,-37,0,41,gold,'#cb6131'));
      pose(c,76,-16+7*sin(8.5*t));
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        poly(c,[[0,0],polar(0,0,a,57),polar(0,0,a+0.37,79+12*sin(t*7+i)),polar(0,0,a+0.62,49)],i%2?'#893630':'#b7461d',ink);
      }
      oval(c,16,0,37,41,gold);
      oval(c,2,-31,13,11,'#dc8431');
      path(c,'M11 -16 L37 -8 L29 -1Z',ink);
      path(c,'M36 -6 L61 12 L52 33 L17 26Z',white);
      oval(c,53,12,10,6,ink);c.restore();
    }else{
      const flap=sin(t*6)*49;
      path(c,'M-31 -30 Q-63 -81 -24 -70 L27 -30Z','#217ab2',white);
      pose(c,-108,0,1,flap/76);
      path(c,'M26 3 Q-36 -41 -86 -33 L-56 -1 L-91 26 Q-39 43 26 3Z','#348bca',blue,3);
      c.restore();
      path(c,'M-132 0 Q25 -85 86 -24 L102 -4 L147 1 Q158 24 77 25 Q-7 55 -132 0Z',fade(c,0,-41,0,42,'#104c88',blue,white),ink,3);
      path(c,'M-83 12 Q32 31 117 15 Q51 57 -83 12Z',white);
      path(c,'M28 8 Q-6 69 -49 65 L-8 5Z','#2378ac',blue);
      disc(c,68,-7,6,ink);disc(c,70,-9,2,white);
    }
    c.restore();
  }

  function head(vector){
    return vector(root.SentaiRobot.render([9],{cradle:false}),-200,-74,400,560);
  }
  function cortex(c,x,y,t,r){
    if(r<=0)return;
    pose(c,x,y,r);
    for(const side of sides){
      pose(c,0,0);c.scale(side,1);
      const points=[];
      for(let i=0;i<74;i++){
        const a=i*2.4;
        const p=[82+cos(a)*73*Math.sqrt(i/74),sin(a)*124*Math.sqrt(i/74)-11];
        points.push(p);
        for(const j of [i-5,i-8,i-13])if(j>=0){
          line(c,[points[j],p],'#f569aea9',2);
          const q=frac(t*1.35+i*0.067);
          disc(c,...mix(points[j],p,q),2.5,white);
        }
        glow(c,...p,18,volt,0.5+0.45*cos(i+t*8));
        disc(c,...p,3.6,white);
      }
      path(c,'M9 -100 Q24 -163 94 -134 Q135 -141 147 -79 Q192 -28 149 20 Q158 85 82 102 Q8 151 9 69Z',null,volt,4);
      c.restore();
    }
    c.restore();
  }

  const {space,model:M}=root.SentaiKeyTurnKit.canvas;
  const {join,move,lathe,block,mats,draw}=M;
  const {min,max}=Math;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const once=f=>{let v;return ()=>v??=f();};
  const mint='#71ffda',amber='#ffad58',dark='#090f28';
  const L=M.lamps({amb:0.53,sky:'#b4edff',ground:'#615386',rim:'#ffcc9e'});
  const metal=mats.metal('#536483'),ceramic=mats.paint('#ebebdc'),glass=mats.metal('#186193');
  const bulb=mats.glow(mint),danger=mats.glow(volt);
  const cam=(eye,aim,f=750)=>space.aim(eye,aim,0,{f,near:10});
  const at=(m,x,y,z,a=0,b=0,r=0)=>move(m,{at:[x,y,z],turn:[a,b,r]});
  const brick=(x,y,z,w,h,d,m)=>at(block(w,h,d,m,{bevel:min(w,h,d)*0.09}),x,y-h/2,z);
  function alpha(c,v,f){
    if(v<=0)return;
    c.save();c.globalAlpha*=min(1,v);f();c.restore();
  }
  const wash=(c,X,Y,v,col=dark)=>alpha(c,v,()=>box(c,-X,-Y,2*X,2*Y,col));
  const vane=once(()=>join(brick(0,178,0,53,113,49,metal),brick(0,166,-27,31,68,6,danger),
    brick(0,196,0,68,17,68,ceramic),brick(0,227,0,12,41,12,metal)));
  function engine(c,x,y,t,r,open){
    if(r<=0)return;
    pose(c,x,y,r);
    glow(c,0,0,387,volt,0.48);
    disc(c,0,0,152,dark);
    const P=cam([152*sin(t),99*cos(t),-780],[0,0,0]);
    for(let i=0;i<21;i++){
      const a=t*0.41+i*tau/21;
      draw(c,P,vane(),{turn:[0,0,a],at:[-sin(a)*open*89,cos(a)*open*89,0]},L);
    }
    cortex(c,0,0,t,0.81);
    ring(c,0,0,147,volt,4);c.restore();
  }
  const lab=once(()=>join(lathe([[229,0],[229,38],[171,42],[171,99],[183,106],[145,143],[0,143]],20,ceramic),
    lathe([[173,57],[173,94]],20,glass),lathe([[117,143],[104,187],[78,214],[0,225]],18,glass),
    ...many(14,i=>at(brick(0,102,-172,8,61,13,metal),0,0,0,0,i*tau/14)),
    brick(0,318,0,9,102,9,metal),brick(0,321,0,11,12,11,bulb)));
  function foam(c,x,y,t,s){
    for(let j=0;j<64;j++){
      const u=frac(t+noise(j)),r=noise(j+161);
      disc(c,x+(r-0.5)*s*(0.4+u),y-s*u*(1-u)*noise(j+66),s*0.041*(1-u),j%2?white:blue);
    }
  }
  const frame=once(()=>M.robot(8)),look=once(()=>M.robotLook());

  const accents=[red,amber,gold,mint,blue,lilac,'#ff8aa9','#aded64'];
  const hair=['#322134','#783839','#212342','#371b2e','#533045','#14203c','#903341','#503523'];
  const all=[0,1,2,3,4,5,6,7],five=all.slice(0,5),three=[0,2,4];
  // The same faces, badges and seating order persist in the recordings,
  // the three chambers, both photographs and the run to the pad.
  function student(c,i,x,y,s,t,o={}){
    const {run=0,wave=0,sleep=0,soot=0,changed=0,smile=false,lean=0}=o;
    pose(c,x,y,s,lean);
    const skin=['#ffd0a0','#d28a64','#f2b384'][i%3],col=accents[i];
    const step=sin(t*12+i)*run,coat=changed>0.8?ink:'#42618a';
    c.lineCap='round';c.lineJoin='round';
    for(const d of sides){
      const px=d*(19+33*step),py=139-31*max(0,step*d);
      const leg=[[d*14,49],[d*18+step*23*d,96],[px,py]];
      line(c,leg,ink,27);line(c,leg,'#39416a',19);
      line(c,[[px,py],[px+d*13,py+4]],ink,17);
      const hand=[d*(43+20*wave+step*21),48-137*wave+28*step*d];
      const arm=[[d*27,-16],[d*(43+26*wave),17-48*wave],hand];
      line(c,arm,ink,26);line(c,arm,coat,20);disc(c,...hand,11,skin);
    }
    path(c,'M-39 -19L-9 -35H9L39 -19L31 61H-31Z',fade(c,-39,0,37,0,coat,'#7191ad',coat),ink,3);
    path(c,'M-26 -23L0 14L27 -23L0 -34Z',white);
    path(c,'M-8 -25L8 -25L4 -8L9 12L0 24L-9 12L-4 -8Z',col);
    box(c,13,5,17,12,col);line(c,[[-27,44],[28,44]],ink,6);
    pose(c,0,-61+sleep*56+3*sin(t*3+i),1,sleep*0.9+0.06*sin(t*3+i));
    if(i===3||i===6)oval(c,28,12,18,47,hair[i],-0.43);
    oval(c,0,-6,39,43,hair[i]);oval(c,0,1,34,38,skin);
    path(c,i%2?'M-36 9Q-45 -44 2 -47Q44 -45 36 6L17 -22L8 -6L9 -21L-21 -5L-17 -18Z':
      'M-36 7L-45 -24L-31 -22L-29 -43L-15 -39L-6 -57L4 -42Q43 -49 35 9L22 -21L-8 -6L-2 -19Z',hair[i]);
    for(const d of sides){
      if(sleep||smile)line(c,[[d*10,5],[d*16,smile?-1:7],[d*22,4]],ink,3);
      else oval(c,d*14,3,4,7,ink);
      if(i===1||i===5)ring(c,d*15,4,13,ink,2);
    }
    path(c,smile?'M-12 16Q0 36 12 16Z':'M-7 21H7',ink,ink,2);
    alpha(c,soot,()=>{for(let j=0;j<37;j++)disc(c,52*noise(j)-26,noise(j+3)*47-22,noise(j+19)*11,'#25243a9c');});
    alpha(c,changed,()=>{
      path(c,'M-36 -17L0 -6L36 -17L31 13L0 22L-31 13Z',ink,col,3);
      line(c,[[-25,0],[0,10],[25,0]],volt,5);
    });
    c.restore();c.restore();
  }
  function drone(c,x,y,s,t,repaired=false){
    pose(c,x,y,s,0.085*sin(t*4));
    for(const d of sides){
      line(c,[[d*19,0],[d*82,-26]],ink,18);
      box(c,d*81-14,-48,28,31,gold);
      oval(c,d*81,-49,64,10,'#defbff8c');
      oval(c,d*81,-49,59*abs(cos(t*39)),4,white);
      line(c,[[d*32,14],[d*55,52],[d*67,52]],ink,8);
    }
    path(c,'M-62 -24L-34 -49H35L62 -24L48 27L0 42L-48 27Z',fade(c,0,-48,0,40,white,amber,'#be4425'),ink,5);
    disc(c,0,0,36,ink);ring(c,0,0,29,blue,4);
    disc(c,0,0,21,'#183e71');disc(c,-7,-8,7,white);disc(c,42,-16,5,red);
    if(repaired)for(let j=0;j<3;j++)line(c,[[-55+j*8,-29],[-43+j*8,-12]],mint,5);
    c.restore();
  }
  function finder(c,X,Y,t,mode='REC'){
    for(const d of sides)for(const e of sides){
      const x=(X-44)*d,y=(Y-53)*e;
      line(c,[[x-57*d,y],[x,y],[x,y-58*e]],'#faffffbf',4);
    }
    box(c,-X+71,-Y+67,269,44,'#080f2bc4');
    disc(c,-X+93,-Y+89,9,mode==='REC'?red:mint);
    label(c,-X+218,-Y+98,mode+'   00:'+String(floor(t)%60).padStart(2,'0'),23,white);
  }
  function island(c,X,Y,t,a=0){
    const P=cam([764*sin(a),389,-1312+235*cos(a)],[0,92,0]);
    coast(c,X,Y,t,P.horizon,823*a);
    for(let j=4;j>=0;j--){
      const p=[(j%2?1:-1)*j*224,-29,j*183];
      draw(c,P,lab(),{at:p,scale:1-j*0.095},L);
    }
  }
  function room(c,X,Y,t,future=false){
    coast(c,X,Y,t,-85,t*12);
    for(let j=-14;j<=14;j++)box(c,j*233-11,-Y,22,Y+105,ink);
    box(c,-X,64,2*X,Y,fade(c,0,64,0,Y,'#516392',dark));
    for(let j=-23;j<=23;j++)line(c,[[j*74,64],[j*334,Y]],'#bce2ff65',3);
    if(future)for(const d of sides){
      for(let i=0;i<5;i++){
        const x=d*(197+i*101);
        box(c,x-24,-Y,48,Y-138,metalColor);
        box(c,x-9,-Y,18,Y-138,mint);
        line(c,[[x,-139],[x-d*77,-62],[x-d*69,33]],ink,24);
        disc(c,x-d*77,-62,17,gold);
      }
    }
  }
  const metalColor='#40577b';
  function terrace(c,X,Y,t){
    coast(c,X,Y,t,-17,0);
    box(c,-X,143,2*X,Y,fade(c,0,143,0,Y,'#d9966a','#452138'));
    for(let i=-12;i<=12;i++)box(c,i*156,-27,8,177,ink);
    box(c,-X,-34,2*X,14,ink);
    for(let i=0;i<14;i++)line(c,[[-X,152+i*i*6],[X,152+i*i*6]],'#793f45',4);
  }
  function lineup(c,t,late=false){
    for(const i of late?three:[5,6,7,...five]){
      const j=i<5?i-2:i-6,d=i%2?1:-1,u=rise(t,0,3+i*0.26);
      student(c,i,j*151+d*(1-u)*891,(i<5?104:-95)+8*sin(t*12)* (1-u),1.21,t,
        {run:1-u,wave:late?0:u*(i===0||i===7?1:0),smile:!late,lean:j*-0.042});
    }
  }
  // Recordings are redrawn by the same functions when extracted and replayed.
  function recording(c,X,Y,id,t){
    if(id<2)room(c,X,Y,t);
    else terrace(c,X,Y,t);
    if(id===0){
      const blast=rise(t,2.7,3.4);
      for(const i of [5,6,7,...five])student(c,i,(i<5?i-2:i-6)*165,i<5?35:-154,1.22,t,
        {wave:blast,soot:blast,smile:t>4.2,lean:0.12*sin(t*8+i)*blast});
      box(c,-X,134,X*2,Y,'#4b3143');
      path(c,'M-26 54H26V102L78 182H-78L-26 102Z','#64e1ff88',white,5);
      path(c,'M-46 143H46L68 176H-68Z',mint);
      for(let i=0;i<99;i++){
        const v=phase(t,2.71+noise(i)*0.45,4.6+noise(i)*0.93);
        if(v>0&&v<1)alpha(c,1-v,()=>disc(c,(noise(i+34)-0.5)*1164*v,111-716*v*noise(i+3),19+91*v,i%3?'#49344a':gold));
      }
    }else if(id===1){
      student(c,1,-91,-18,2.19,t,{sleep:1});
      const v=rise(t,0,3.4);
      student(c,6,lerp(659,191,v),-61,1.62,t,{lean:-0.24*v});
      box(c,-X,119,2*X,Y,'#653f48');
      for(let i=0;i<4;i++)box(c,-225,117+i*11,252,9,i%2?white:gold);
      pose(c,lerp(463,-91,v),lerp(-174,52,v),1,0.22*(1-v));
      path(c,'M-121 91L-101 -39Q0 -81 101 -39L128 85L79 103L56 34L64 126H-64L-56 22L-82 103Z','#273569',blue,4);
      path(c,'M-71 -46L0 0L71 -46',null,white,9);c.restore();
    }else if(id===2){
      oval(c,0,176,419,148,ink);oval(c,0,147,409,129,blue);
      student(c,3,-281,9,1.47,t,{lean:0.31,smile:true});
      student(c,5,244,0,1.4,t,{lean:-0.24,wave:0.71});
      box(c,-33,-44,66,219,metalColor);oval(c,0,-46,108,26,white);
      for(let i=0;i<29;i++)line(c,many(27,j=>[j*(noise(i)-0.5)*26,-42-j*21+j*j*1.1]),'#c8faff98',5);
      beast(c,2,24,62+9*sin(14*t),1.17,t,0.92+0.1*sin(t*14));foam(c,61,187,t,291);
    }else if(id===3){
      wash(c,X,Y,0.24,'#ff7535');
      for(const i of all){
        const x=(i-3.5)*114;
        student(c,i,x,45,0.88,t,{smile:true,lean:0.12*sin(t*3+i)});
        box(c,x-47,101,94,44,ink);box(c,x-41,102,82,19,white);
        disc(c,x,101,11,red);
        line(c,[[x+41,111],[x+8,83+25*sin(t*3+i)]],gold,4);
      }
    }else lineup(c,t,id===5);
  }
  function print(c,id,x,y,s,a=0){
    pose(c,x,y,s,a);
    box(c,-476,-295,952,632,white);
    c.beginPath();c.rect(-451,-272,902,544);c.clip();
    recording(c,451,272,id,5.6);
    c.restore();
  }


  function timer(c,t){
    const v=phase(t,0,5);
    if(v<1){
      disc(c,0,-312,53,dark);ring(c,0,-312,54,gold,5);
      label(c,0,-294,String(5-floor(v*5)),53,white);
    }else glow(c,0,0,519,white,1-rise(t,5,5.86));
  }
  function chambers(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#152034','#abcfed',white,'#8499b5'));
    const z=rise(t,48,53);
    pose(c,0,0,0.42+0.58*z);
    for(let j=-16;j<=16;j++){
      line(c,[[j*111,-87],[j*443,Y*3]],'#5d75aa',4);
      box(c,j*184-9,-Y*3,18,Y*3-87,'#ffffff8c');
    }
    for(let i=0;i<3;i++){
      const x=(i-1)*306,v=rise(t,51,56),q=rise(t,56,75);
      const sh=rise(t,73,76);
      oval(c,x,242,143,46,ink);oval(c,x,228,136,43,blue);
      box(c,x-131,-217,262,443,fade(c,x-131,0,x+131,0,'#2f436a','#0b1730','#366079'));
      oval(c,x,-218,136,34,metalColor);
      student(c,i+5,x,lerp(381,34,v),1.3+(1-v),t,{run:1-v,changed:sh});
      alpha(c,v,()=>{
        box(c,x-127,-217,254,437,'#77eeff23');
        for(const d of sides)box(c,x+118*d,-226,7,454,white);
        oval(c,x,-206+415*q,131,24,null,0,volt,6);
        label(c,x,317,'IQ  '+floor(141+858*q),31,ink);
      });
    }
    c.restore();
    for(let i=0;i<5;i++){
      const v=phase(t,55+i*1.7,62+i*1.7);
      if(!v||v>=1)continue;
      const x=(i%3-1)*281+78*sin(v*5),y=27-v*(Y+306),s=sin(PI*v);
      glow(c,x,y,233,gold,s);print(c,[0,3,2,1,4][i],x,y,s*0.33,0.24*cos(v*6));
      for(let j=0;j<23;j++)spark(c,x+181*(noise(j)-0.5),y+164*frac(t+noise(j+23)),6*s,white);
    }
    // Let the reach hang open. The fingers fold before the photo disappears.
    alpha(c,gate(t,65,67,73,75),()=>{
      wash(c,X,Y,0.87);
      const shut=rise(t,70,71.4),reach=rise(t,66,68.5);
      const y=-115-184*shut;
      glow(c,0,y,391,gold,1-shut);
      alpha(c,1-rise(t,71,73),()=>print(c,4,0,y,0.64-0.38*shut,-0.13));
      pose(c,-21,420-247*reach+90*shut,1.25,0.13);
      const skin=fade(c,-96,0,91,0,'#994750','#ef9875','#ffcea5');
      path(c,'M-88 57L-83 -14Q0 -69 82 -25L78 65L48 121L65 930H-72L-54 108Z',skin,ink,6);
      for(let j=0;j<4;j++){
        const x=j*42-62;
        const h=(144-abs(j-1)*23)*(1-shut);
        const pts=[[x,3],[x+(j-2)*14*(1-shut),-44-h*0.46],[x+(j-2)*27*(1-shut),-51-h+92*shut]];
        line(c,pts,ink,44);line(c,pts,skin,37);
      }
      line(c,[[-54,82],[-114+52*shut,1],[lerp(-147,31,shut),-51+78*shut]],skin,43);
      box(c,-69,117,134,352,metalColor);box(c,-71,112,138,21,lilac);c.restore();
    });
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('liveman','after'),-120,-126,240,545);
    await shoot(82000,(b,c,t)=>{
      b.globalAlpha=rise(t,0,1.2);
      if(t<7){

        const q=rise(t,0,6.8);
        const launch=rise(t,3,7);
        if(t<4)room(b,X,Y,t);
        alpha(b,rise(t,2.9,4),()=>island(b,X,Y,t,t*0.21));
        drone(b,291*sin(t)*(1-q)*launch,37*cos(t*3)*launch,1.38-0.77*launch+q**7*12,t);
        if(t<4)for(const i of all){
          const a=i*tau/8;
          const u=rise(t,1.2+noise(i),4),r=206+711*u;
          const start=polar(0,0,a,r);
          pose(b,...polar(0,0,a,r+134),1.03,a-PI/2);
          student(b,i,0,0,1,0,{smile:true});b.restore();
          line(b,[polar(0,0,a,r+127),start],accents[i],27);
          disc(b,...start,19,'#f2b384');
          line(b,[start,polar(0,0,a,r-88)],white,8);
          spark(b,...polar(0,0,a,r-88),13*(1-u),gold);
        }
      }else if(t<41){
        const cuts=[7,13,19,25,30],id=cuts.filter(v=>v<=t).length-1,u=t-cuts[id];
        pose(b,14*sin(t),8*sin(3*t),1.09,0.022*sin(t));
        recording(b,X,Y,id,u);b.restore();
        finder(c,X,Y,t);
        if(id===4){
          timer(c,u);
          alpha(c,rise(t,35.7,37),()=>{wash(c,X,Y,0.86);print(c,4,0,0,0.88,-0.05);});
        }
      }else if(t<48){
        room(b,X,Y,t);wash(b,X,Y,0.81);
        engine(b,0,-172,t,0.78,0.44);
        label(b,0,86,'INVITATION  /  LIMITLESS INTELLECT',34,white);
        for(let i=0;i<3;i++){
          student(b,i+5,246*(i-1),277,1.12,t);
          const u=rise(t,43+i,44+i);
          box(b,(i-1)*246-96,368,192,56,u===1?mint:volt);
          label(b,(i-1)*246,406,u===1?'ACCEPTED':'JOIN',29,dark);
        }
      }else chambers(b,X,Y,t);
      const v=rise(t,0,2),turn=rise(t,76,78.4)*PI/2;
      const size=lerp(rect.width/240/k,1.08,v),inset=rise(t,74,76);
      place(key,lerp((rect.left+rect.width/2)/k-X,-136,v)+347*size*sin(turn),
        lerp((rect.top+rect.height*126/545)/k-Y,191+102*inset-347*size*cos(turn),v),
        size,turn,1-rise(t,0.15,0.93)+rise(t,73,75));
      alpha(b,rise(t,73,75),()=>{
        disc(b,-136,294,82,ink);ring(b,-136,294,76,mint,6);
        box(b,-195,285,118,18,metalColor);
      });
      wash(c,X,Y,rise(t,79,82));
    }).finished;
  }
  const craft=once(()=>join(lathe([[0,0],[182,0],[283,39],[204,84],[99,121],[0,139]],24,metal),
    lathe([[281,33],[292,39],[284,50]],24,danger),
    ...many(12,i=>at(brick(0,88,-172,38,46,66,glass),0,0,0,0,i*PI/6))));
  function crack(c,X,Y,v){
    if(!v)return;
    for(let i=0;i<16;i++){
      const p=many(15,j=>polar(0,0,i*2.4+0.09*noise(j+i*43),(126+j*j*8)*v));
      line(c,p,dark,4);line(c,p,'#eaffffaf',1);
      for(let j=2;j<9;j+=3)line(c,[p[j],[p[j][0]+88*v,p[j][1]-19*v]],white,2);
    }
    for(let j=0;j<38;j++)box(c,-X,noise(j)*Y*2-Y,noise(j+16)*2*X,noise(j)*11,'#64e1ff4a');
  }
  // Two takes of the same shot. The origin of the shot, protected row,
  // impact point and angle of the interposition stay in screen space.
  function shield(c,X,Y,t,robot=false){
    const u=rise(t,0.3,2.14),hit=rise(t,1.8,2.19);
    terrace(c,X,Y,t);wash(c,X,Y,0.54,robot?'#402750':'#2d335d');
    if(robot){
      for(let j=-4;j<=4;j++){
        box(c,j*163-71,-119,142,359,ink);
        for(let i=0;i<8;i++)box(c,j*163-54,i*39-94,99,17,i%3?amber:gold);
      }
    }
    const remain=robot?1:1-rise(t,3.65,5.92);
    for(const i of three)student(c,robot?5+i/2:i,(i-2)*146,174,robot?0.83:1.04,t,{lean:(i-2)*0.12});
    if(robot)label(c,0,354,'ACADEMY SHELTER',32,amber);
    if(!robot){
      for(const d of sides)student(c,d<0?1:3,d*lerp(146,64,u),lerp(174,61,u)+(Y+143)*(1-remain),1.09+0.48*u,t,
        {wave:0.74*u,lean:d*(0.06+0.69*u),run:u});
    }else{
      const x=lerp(X+341,0,u);
      pose(c,x,lerp(8,31,u),1.23,-0.57*(1-u));
      const P=cam([0,219,-798],[0,219,0]);
      draw(c,P,frame(),{},L,{look:look()});c.restore();
    }
    if(t<4){
      const p=mix([-X,-Y],[0,-52],hit);
      line(c,[[-X,-Y],p],volt,57);line(c,[[-X,-Y],p],white,19);
      glow(c,...p,261,volt,hit);
      for(let j=0;j<74;j++){
        const v=phase(t,2,4);
        line(c,[polar(...p,j*2.4,622*v*noise(j)),polar(...p,j*2.4,726*v*noise(j))],gold,6);
      }
    }
  }


  function labBench(c,X,Y,t,later){
    room(c,X,Y,t,later);
    if(later)wash(c,X,Y,0.25,ink);
    for(const i of five){
      const x=(i-2)*177;
      if(i%2===0||!later)student(c,i,x,-34,1.08,t,{lean:0.1*sin(t*3+i)});
      box(c,x-86,24,172,193,metalColor);
      box(c,x-80,36,160,43,ink);
      label(c,x,67,'0'+(i+1),27,accents[i]);
      box(c,x-72,91,144,109,dark);
      for(let k=0;k<3;k++)box(c,x-59,118+k*25,112,6,i%2?accents[i]:blue);
      if(i===1){
        box(c,x-42,-33,82,56,'#314272');
        path(c,'M-218 -28L-177 1L-136 -28',null,white,5);
      }
      if(i===3)beast(c,2,x,0,0.44,0);
    }
    if(later){
      for(const d of sides){
        const h=rise(t,41,46);
        line(c,[[d*551,489],[d*lerp(24,488,h),lerp(159,315,h)]],ink,41);
        disc(c,d*lerp(24,488,h),lerp(159,315,h),14,mint);
      }
      label(c,0,313,'CAM 08    /    RESTORED',28,mint);
    }
  }
  function pad(c,X,Y,t){
    const rush=rise(t,5,12),approach=rise(t,15,21),lift=rise(t,30,35);
    terrace(c,X,Y,t);wash(c,X,Y,0.58,'#161538');
    const P=cam([0,302,-910],[0,112,0]);
    draw(c,P,craft(),{at:[0,229+1792*lift,0],turn:[0,t*0.47,0],scale:1.54},L);
    for(const d of sides)line(c,[[d*128,-152],[d*491,Y]],'#ffd39e',6);
    if(t<23){
      for(let i=0;i<3;i++){
        const x=(i-1)*168*(1+approach),aim=rise(t,15,18);
        pose(c,x,-93+approach*93,0.94+2.37*approach);
        student(c,5+i,0,0,1,t,{changed:1});
        if(i===1){
          pose(c,22,12,1,-1.34*(1-aim));
          box(c,-16,-9,86-51*aim,34,metalColor);
          disc(c,68-51*aim,8,22,ink);ring(c,68-51*aim,8,17,volt,4);
          glow(c,68-51*aim,8,114,volt,rise(t,19,22));
          c.restore();
        }
        c.restore();
      }
    }
    if(t<18)for(const i of five){
      student(c,i,lerp((i-2)*286,(i-2)*153,rush),lerp(Y+177,188,rush)+approach*Y*3,
        1.22,t,{run:1-rush});
    }
    if(t>=14&&t<18){
      const approach=rise(t,14,18);
      drone(c,lerp(-258,0,approach),lerp(92,-68,approach),1.09-0.77*approach,t);
    }
    if(t>16&&t<22.7){
      ring(c,0,0,169,mint,3);label(c,0,308,'BUILDER 07  /  MATCH',31,mint);
      const q=rise(t,21,22.6);
      glow(c,194*(1-q),67*(1-q),62+q*378,volt,q);
      disc(c,194*(1-q),67*(1-q),q**5*84,white);
    }
  }
  function damaged(c,X,Y,t){
    const u=rise(t,22.6,23.8),v=rise(t,24,25.2);
    const a=PI*(u+v)+0.11*sin(t*14)*(1-v);
    pose(c,0,0,1,a);
    const R=Math.hypot(X,Y);
    if(t<23.8){
      pad(c,R,R,t);
      const q=rise(t,22.6,23.8);
      drone(c,0,0,1.51,t);
      line(c,[[-X,-Y],[q*X,q*Y]],volt,26);
      burst(c,0,0,t-22.6,241);
    }
    else if(t<30)shield(c,R,R,t-23.8);
    else{
      pad(c,R,R,t);
      for(const i of three)student(c,i,(i-2)*146,174,1.04,t);
    }
    c.restore();
    wash(c,X,Y,0.37*(1-v),'#727987');
    alpha(c,1-0.59*v,()=>crack(c,X,Y,1));
    const off=rise(t,33.6,35.3);
    for(const d of sides)box(c,-X,d<0?-Y:Y-Y*off,2*X,Y*off,dark);
  }
  function burst(c,x,y,t,r){
    if(t<=0||t>=2.4)return;
    const v=t/2.4;
    alpha(c,1-v,()=>{
      glow(c,x,y,r,gold);
      for(let i=0;i<92;i++){
        const a=i*2.4,p=polar(x,y+211*v*v,a,r*Math.sqrt(v)*noise(i));
        disc(c,...p,(1-v)*r*(0.013+0.126*noise(i+17)),i%3?amber:white);
        line(c,[p,polar(...p,a,r*0.08)],white,3);
      }
    });
  }
  function fleet(c,X,Y,t){
    const P=cam([327*sin(t*0.47),231,-981],[0,250,0]);
    for(let j=16;j>=0;j--){
      const q=frac(t*0.11+noise(j+114));
      const at=[(noise(j+67)-0.5)*2218,319+noise(j)*709,2014-2623*q];
      draw(c,P,craft(),{at,turn:[0,t,0.42*sin(t+j)],scale:0.23+0.59*q},L);
    }
  }
  const pathAt=(i,t)=>[397*sin(t*1.35+i*0.74),[-173,65,282][i]+74*sin(t*2+i)];
  function animal(c,i,p,t,s=1){
    pose(c,...p,s);
    c.scale(cos(t*1.35+i*0.74)<0?-1:1,1);
    beast(c,i,0,0,0.89,t,0.13*sin(t*2+i));
    // Segmented cowling and the same academy badge on all three machines.
    box(c,-48,-17,54,32,ink);box(c,-42,-13,41,24,metalColor);
    ring(c,-19,0,11,white,3);disc(c,-19,0,7,[red,gold,blue][i]);
    c.restore();
  }
  function raid(c,X,Y,t){
    island(c,X,Y,t,1.6*sin(t*0.33));
    wash(c,X,Y,0.39,ink);fleet(c,X,Y,t);
    for(let j=0;j<8;j++){
      const x=361*sin(j*4.7),u=t-j*2.2,y=56+38*cos(j);
      if(u>0&&u<1)line(c,[[x-212,-Y],[x,lerp(-Y,y,u)]],volt,12);
      burst(c,x,y,u-1,212);
    }
    if(t<9)return;
    const lane=min(2,floor((t-9)/5));
    if(lane===1){
      poly(c,[[-X,117],[X,117],[X,Y],[-X,Y]],metalColor);
      for(let i=0;i<13;i++)box(c,(frac(i/13-t*0.52)*2-1)*X,226,71,12,white);
    }
    if(lane===2)foam(c,0,302,t,734);
    for(let i=0;i<3;i++){
      const u=rise(t,9+i*5,11+i*5);
      if(!u)continue;
      const p=pathAt(i,t);
      animal(c,i,p,t,u*(1+0.42*gate(t,9+i*5,11+i*5,12+i*5,14+i*5)));
      if(i===lane){
        const q=phase(t,11+5*i,12+5*i);
        if(q>0&&q<1)line(c,[p,mix(p,[0,-191],q)],gold,13);
        burst(c,0,-191,t-12-i*5,214);
      }
    }
  }
  function trail({pieces,duration}){
    const {X,Y,vector,place,shoot}=theatre(),part=head(vector);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      const damagedView=t>=22.6&&t<36;
      if(t<5){
        labBench(b,X,Y,t,false);
        label(c,0,343,'06    07    08    /    OFFLINE',33,volt);
      }else if(t<22.6)pad(b,X,Y,t);
      else if(damagedView)damaged(b,X,Y,t);
      else if(t<41){
        wash(b,X,Y,1);label(c,0,0,'TWO YEARS LATER',46,white);
      }else if(t<55){
        labBench(b,X,Y,t,true);
        alpha(c,1-rise(t,41,45),()=>crack(c,X,Y,1));
        if(t>48)drone(c,288*sin(t),-211+31*sin(t*3),0.97,t,true);
      }else raid(b,X,Y,t-55);
      if(t<34||t>=41&&t<48)finder(c,X,Y,t,t>=41?'BOOT':'REC');
      if(b.canvas.style)b.canvas.style.filter=damagedView?'grayscale('+rise(t,22.7,24.1)+')':
        t>=41&&t<45?'blur('+(1-rise(t,41,45))*7+'px)':'';
      const v=rise(t,45,48);
      place(part,0,lerp(54,129,v)-252*rise(t,77,83),1.96,0,gate(t,44,48,53,55)+rise(t,77,83));
      wash(c,X,Y,1-rise(t,0,1)+gate(t,34,35,36,37)+gate(t,39,41,41.2,43)+rise(t,82,84));
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }


  function forecast(c,X,Y,t){
    island(c,X,Y,t,0.23*t);wash(c,X,Y,0.69);
    engine(c,0,-197,t,0.89,0.41);
    const P=cam([0,231,-1150],[0,231,0]);
    draw(c,P,frame(),{at:[-339,0,0]},L,{look:look()});
    for(let i=0;i<3;i++){
      const p=pathAt(i,t);
      const next=5.5+4*i;
      const target=pathAt(i,next);
      if(t<next)line(c,many(36,j=>pathAt(i,lerp(t,min(t+2.2,next),j/35))),mint,4);
      animal(c,i,p,t,0.79);
      alpha(c,gate(t,next-3,next-2,next,next+0.7),()=>{
        ring(c,...target,83,volt,5);
        for(const d of sides)line(c,[[target[0]+d*64,target[1]],[target[0]+d*108,target[1]]],white,4);
        label(c,target[0]*0.86,target[1]-91,'+'+max(0,next-t).toFixed(2)+' s',22,mint);
        if(t>next-0.41)line(c,[[0,-197],mix([0,-197],target,rise(t,next-0.41,next))],volt,17);
      });
      burst(c,...target,t-next,164);
    }
    if(t>15){
      const q=rise(t,15,18);
      box(c,142,-38,293,201,ink);
      label(c,287,1,'SHELTER',31,amber);
      for(let j=0;j<6;j++)student(c,j,188+j*41,67,0.29,t);
      ring(c,287,61,183*q,volt,6);
      line(c,[[-221,-99],[-132,-213],[0,-213]],mint,6);
      label(c,-225,-354,'STRIKE WINDOW',26,mint);
    }
  }
  const rig=once(()=>M.robotRig(8));
  function awakening(b,c,X,Y,t,part,place){
    const upload=rise(t,31,35),seat=rise(t,49,54),spring=rise(t,54,60);
    const impact=rise(t,60,64),clear=rise(t,65,75);
    const P=cam([478*sin(t*0.39)*spring,301-229*spring,-856+198*upload-176*spring],[0,233,0],774);
    island(b,X,Y,t,t*0.27);
    wash(b,X,Y,0.71*(1-clear),'#11112a');
    const cx=319-319*spring,cy=-243+185*spring;
    if(t<65)engine(b,cx,cy,t,0.62+0.64*spring,0.29+0.28*spring);
    // The camera docks in the bare neck. The head is still off to the side.
    const wind=gate(t,54,59,60,63);
    const poseBot={armL:[0,0,0.31+1.61*wind+2.46*impact],
      armR:[0,0,-0.31-1.31*spring],legL:[0,0,0.24],legR:[0,0,-0.24],
      shinR:[0.63*wind,0,0],root:[0,-0.52*wind,0.24*wind],lift:173*sin(PI*rise(t,59,69))};
    const model=rig(),J=model.solve({},poseBot);
    model.draw(b,P,{},poseBot,L,{look:look(),J});
    const p=P.proj(model.point(J,'head',M.robotAt(200,74)));
    place(part,lerp(-329,p[0],seat),lerp(37,p[1],seat)-145*sin(PI*seat),
      lerp(1.96,774/p[2],seat),-0.27*(1-seat),1-rise(t,76,78));
    if(t<54){
      const q=rise(t,47,51);
      drone(c,lerp(X+211,p[0],upload)-q*(X+288),lerp(-382,p[1],upload)-118*sin(PI*q),0.53,t,true);
      if(t>35&&t<49){
        for(let i=0;i<6;i++){
          const v=phase(t,35+i*1.85,39+i*1.85);
          if(v<=0||v>=1)continue;
          const a=sin(PI*v),x=lerp(-X-403,p[0],rise(v,0,0.41)),y=lerp(54,p[1],rise(v,0.68,1));
          glow(c,x,y,414,amber,a);
          if(i<5)print(c,i,x,y,a*0.68,0.11*cos(v*PI));
          else{
            pose(c,x,y,a*0.61);
            box(c,-466,-285,932,570,white);
            c.beginPath();c.rect(-450,-270,900,540);c.clip();shield(c,450,270,2.5);c.restore();
          }
        }
        label(c,0,392,'CAM 08   /   MEMORY TRANSFER',26,mint);
      }
    }
    if(t>53&&t<56)spark(c,p[0],p[1],104*sin(PI*phase(t,53,56)),gold);
    // The machines prise the predictive shell apart. Its vanes keep their
    // tangential velocity as they fall past the camera.
    if(t>53){
      const fist=P.proj(J.handL.at);
      if(t>60&&t<66){
        const v=gate(t,60,63,64,66);
        glow(c,fist[0],fist[1],211,gold,v);
        for(let i=0;i<29;i++){
          const a=i*2.4;
          line(c,many(7,j=>polar(fist[0],fist[1],a+noise(i+j)*0.36,v*j*62)),i%2?mint:gold,4);
        }
      }
      const q=rise(t,54,65);
      for(let i=0;i<3;i++){
        const a=i*tau/3+0.43*t;
        const r=lerp(X+Y,108,q)+clear*(X+Y);
        animal(c,i,[cx+cos(a)*r,cy+sin(a)*r],t,1.22);
        const trail=many(44,j=>polar(cx,cy,a-j*0.009,r+j*4));
        line(c,trail,[red,gold,blue][i],8);
      }
      if(t>=65&&t<75){
        const v=phase(t,65,75);
        for(let i=0;i<21;i++){
          const a=65*0.41+i*tau/21+v*1.41,r=314+v*(X+533);
          const u=[-r*sin(a),r*cos(a)-152+v*v*1499,163-v*483];
          draw(c,cam([0,0,-774],[0,0,0]),vane(),{at:u,turn:[v*i,v*9,a],scale:1.32},L);
        }
        for(let i=0;i<21;i++)burst(c,332*cos(i*2.4),-138+216*sin(i*2.4),t-65-i*0.19,225);
        for(let i=0;i<293;i++){
          const a=i*2.4,r=1440*noise(i)*Math.sqrt(v);
          spark(c,r*cos(a),-164+r*sin(a)+v*v*781,11*(1-v),gold);
        }
      }
      if(t>69)for(const d of sides)foam(c,d*237,257,t,549*(1-rise(t,72,77)));
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,vector,shoot}=theatre(),part=head(vector);
    const body=vector(root.SentaiRobot.render(8),-200,-74,400,560);
    place(body,0,0,1,0,0);
    await shoot(101000,(b,c,t)=>{
      place(part,-329,37,1.96,-0.27,0);
      if(t<20){
        forecast(b,X,Y,t);
        place(part,-339,-256,1.65,-0.27,1-rise(t,15,19));
      }
      else if(t<30){
        shield(b,X,Y,t-20,true);
        alpha(c,1-rise(t,24,29),()=>{
          const f=rise(t,22,24);
          label(c,0,-331,f?'FORECAST ERROR':'PREDICTED  /  STRIKE',39,f?volt:mint);
          crack(c,X,Y,f);
        });
      }else if(t<78)awakening(b,c,X,Y,t,part,place);
      else if(t<87){
        terrace(b,X,Y,t);lineup(b,t-78,true);
        finder(c,X,Y,t-78);timer(c,t-79);
      }else if(t<94){
        const stack=X<Y;
        box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#8a4939','#3b1d32'));
        for(let j=-17;j<=17;j++)line(b,[[-X,j*111],[X,j*111+75]],'#00000047',5);
        for(const d of sides){
          const q=d<0?1:rise(t,87,89);
          print(b,d<0?4:5,stack?0:d*X*0.49,lerp(-Y-414,stack?d*309:0,q),
            stack?0.84:min(0.94,X/1038),d*0.073);
        }
      }else{
        coast(b,X,Y,t,-72,(t-94)*74);
        const v=rise(t,94,100);
        drone(b,203*sin(v*6)*(1-v),lerp(143,-138,v)+24*sin(t*4),lerp(1.31,0.043,v),t,true);
      }
      const out=rise(t,98,101);
      wash(c,X,Y,1-rise(t,0,1.4)+gate(t,28,30,30.1,31.4)+gate(t,76,78,78.1,79));
      if(out){
        b.canvas.style.opacity=String(1-out);
        const x=(m.e+200*m.a)/k-X,y=(m.f+74*m.d)/k-Y;
        place(body,x,y,m.a/k,0,out);place(part,x,y,m.a/k,0,out);
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:84000,wake:false,trail,land};
  themes.liveman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
