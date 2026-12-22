// Liveman · Two Taps
(function(root){
  'use strict';
  const {themes,lerp,pageLayer,svgEl}=root.SentaiKeyTurnKit;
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
  function portrait(c,x,y,r,t,erase){
    pose(c,x,y,r,-0.09);
    box(c,-231,-145,474,316,'#36233088');box(c,-238,-154,476,316,white);
    box(c,-220,-136,440,244,fade(c,0,-135,0,102,'#65bbdb','#ffe9b6','#4f9381'));
    for(let i=0;i<8;i++){
      const missing=i<3?rise(erase,i/4,i/4+0.5):0;
      const dx=(i%4-1.5)*99,dy=i<4?-61:32;
      pose(c,dx,dy,0.98);
      c.globalAlpha*=1-missing;
      path(c,'M-43 70 L-36 32 L-8 18 H8 L36 32 L43 70Z','#233356');
      path(c,'M-19 26 L0 57 L17 26 L0 20Z',white);
      const hair=['#46232d',ink,'#694333',ink,'#282340',ink,'#442537','#241526'][i];
      oval(c,0,i%3?0:8,25+i%4,31+(i%3?0:12),hair);
      oval(c,0,5,20,22,['#ecb483','#bf795d','#ffcc99'][i%3]);
      path(c,'M-23 4 Q-27 -31 6 -29 Q27 -25 23 8 L13 -12 L-6 1 L-4 -9Z',hair);
      if(i===1||i===5)for(const d of sides)ring(c,d*9,6,8,ink,1.5);
      disc(c,-8,5,2,ink);disc(c,8,5,2,ink);path(c,'M-6 15 Q1 20 7 14',null,ink);
      c.restore();
      if(missing>0)for(let j=0;j<18;j++){
        const w=53+32*sin(j+t*24);
        box(c,dx-w/2,dy-26+5*j,w,3,missing===1?'#37365496':volt);
      }
    }
    label(c,0,145,'ACADEMIA  •  ISLAND',22,ink);
    c.restore();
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

  function depths(c,X,Y,t){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#32d0c9','#0a5780','#0c1640','#040925'));
    for(let j=0;j<10;j++){
      const x=noise(j)*X*2-X+51*cos(j+t);
      poly(c,[[x,-Y],[x+45,-Y],[x-358,Y],[x-637,Y]],fade(c,0,-Y,0,Y,'#bdffff3b','#13638100'));
    }
    for(let j=0;j<23;j++){
      const x=2*X*(frac(noise(j)-0.067*t)-0.5),y=Y-110-noise(j+19)*225;
      box(c,x,y,69,Y-y,'#091532');
      box(c,x-9,y,87,22,'#18506a');
      for(let n=0;n<4;n++)box(c,x+n*16,y+28,4,Y-y,'#103656');
      for(let n=0;n<5;n++)line(c,[[x+22,y],[x+n*12,y-22],[x+17*sin(t+n)+14*n,y-51-noise(j+n)*51]],'#105055',7);
    }
    for(let j=0;j<95;j++){
      const x=noise(j)*2*X-X+27*sin(t*1.7+j);
      ring(c,x,Y*(1-2*frac(noise(j+17)+t*0.22)),2+noise(j+9)*6,'#cefaff83',1);
    }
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
  // A frayed orange cuff and a jade watch distinguish the two keepers,
  // even when the only light left is from the emergency panel.
  function palm(c,x,y,d,s,reach,print=false){
    pose(c,x,y,s,d*0.13);c.scale(-d,1);
    const skin=print?'#ceffff85':fade(c,-94,0,76,0,'#823b4f','#c97256','#ffbc87','#ffd8a4');
    const outline=print?mint:'#673248';
    path(c,'M-54 121 Q-86 78 -76 6 L-68 -96 Q-56 -124 -42 -98 L-41 -25 L-31 -147 Q-18 -171 -5 -143 L-7 -31 L6 -163 Q20 -188 33 -161 L25 -32 L47 -131 Q64 -153 73 -124 L60 5 Q93 -52 122 -28 Q133 -15 112 0 L74 67 Q59 88 45 121Z',skin,outline,4);
    for(const [u,v] of [[-56,-85],[-18,-133],[19,-149],[59,-116],[106,-16],[0,32]]){
      for(let i=0;i<5;i++)oval(c,u,v,2+i*(v>0?8:1.9),3+i*(v>0?10:2.6),null,0.19,print?white:'#8f483c75');
    }
    if(!print){
      const col=d<0?amber:mint;
      path(c,'M-54 96 L46 96 L74 295 H-84Z',skin);
      path(c,'M-71 155 L59 146 L165 1740 H-272Z',fade(c,-77,0,81,0,'#131a39','#344978','#7788a2'),ink,4);
      box(c,-72,130,135,38,col);
      for(let i=0;i<8;i++)box(c,-68+i*16,130,3,38,'#ffffff75');
      if(d>0){disc(c,0,150,34,white);disc(c,0,150,28,ink);line(c,[[-13,137],[0,150],[19,145]],mint,4);}
      else path(c,'M-68 141 Q-115 186 -79 233 L-67 204 L-48 219Z',amber,ink,3);
      glow(c,19,-149,68,col,reach);
    }
    c.restore();
  }
  function echo(c,x,y,t,col){
    for(const delay of [0,0.55]){
      const v=phase(t-delay,0,1.9);
      alpha(c,1-v,()=>{
        if(v){ring(c,x,y,224*v,col,9-7*v);glow(c,x,y,82,col,1-v);}
      });
    }
  }
  function aquarium(c,X,Y,t,final=false){
    depths(c,X,Y,t);
    for(let i=0;i<49;i++){
      const u=frac(noise(i)+t*0.071);
      pose(c,lerp(-X-70,X+70,u),-293+72*sin(7*u+i)+noise(i)*112,0.4+noise(i));
      oval(c,0,0,19,7,'#9ffbff8c');poly(c,[[-14,0],[-31,-11],[-31,11]],'#82e6ff95');c.restore();
    }
    const stop=rise(t,0,5),reply=t-(final?6:10);
    const bob=10*sin(t*2)+26*(sin(PI*phase(reply,0,0.45))+sin(PI*phase(reply,0.55,1)));
    beast(c,2,lerp(-X-410,-184,stop),-128+bob,1.27,t*0.55,-0.09);
    for(const d of sides){
      const x=409*d;
      box(c,x-39,-Y,78,Y*2,fade(c,x-39,0,x+39,0,ink,'#97bccc','#142943'));
      for(let j=-11;j<=11;j++)disc(c,x,j*101,8,ink);
      poly(c,[[x-31,-Y],[x+52,-Y],[x-299,Y],[x-377,Y]],'#a0eeff19');
      const q=final?1:rise(t,2+d*0.37,5.8);
      const v=t-6.1-0.9*d,contact=sin(PI*phase(v,0,0.4))+sin(PI*phase(v,0.55,0.95));
      if(final)alpha(c,rise(t,2,5)*0.63,()=>palm(c,d*161,104,d,0.86,0,true));
      else{
        palm(c,d*161,lerp(Y+242,104,q)-18*contact,d,0.86,contact);
        echo(c,d*161,-45,v,d<0?amber:mint);
      }
    }
    echo(c,0,-110,reply,white);
  }
  // A segmented neural shell. Each volunteer gives up a handprint in
  // exchange for one sector of the machine.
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
  function exchange(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#171238','#4b1a4a',dark));
    const u=rise(t,23,31);
    for(let j=0;j<37;j++){
      const y=lerp(-Y,Y,frac(j/37+t*0.09));
      line(c,[[-X,y],[X,y]],'#ffa6e522',2);
    }
    engine(c,0,-183,t,0.31+0.73*u,u*0.42);
    for(let i=-1;i<=1;i++){
      const x=i*271,y=156+78*abs(i),v=rise(t,22+i,26+i);
      const q=rise(t,26+i,32+i);
      pose(c,x*(1-q),lerp(y,-183,q),1-0.98*q);
      ring(c,0,0,126,volt,3);
      alpha(c,1-v,()=>palm(c,0,19,1,0.63,0,true));
      for(let j=0;j<17;j++){
        const a=(j-8)*10,h=92-abs(a)*0.49;
        alpha(c,v,()=>line(c,[[a,-h],[a,-14],[a-11,0],[a-11,h]],j%2?volt:white,4));
      }
      glow(c,0,119-238*v,92,volt,sin(PI*v));c.restore();
    }
  }


  const lab=once(()=>join(lathe([[229,0],[229,38],[171,42],[171,99],[183,106],[145,143],[0,143]],20,ceramic),
    lathe([[173,57],[173,94]],20,glass),lathe([[117,143],[104,187],[78,214],[0,225]],18,glass),
    ...many(14,i=>at(brick(0,102,-172,8,61,13,metal),0,0,0,0,i*tau/14)),
    brick(0,318,0,9,102,9,metal),brick(0,321,0,11,12,11,bulb)));
  const door=once(()=>join(brick(0,0,0,291,352,41,metal),
    ...many(7,i=>brick(0,-143+i*55,-25,269,18,19,glass)),
    ...sides.map(d=>brick(d*125,0,-33,13,318,9,bulb))));
  const pier=once(()=>join(brick(0,-58,0,121,116,101,metal),brick(0,101,0,78,205,75,ceramic),
    brick(0,211,0,91,33,99,glass),brick(0,246,0,69,39,66,metal),brick(0,278,0,19,21,19,danger)));
  const ferry=once(()=>join(brick(0,0,0,104,32,229,mats.paint(red)),
    brick(0,32,0,109,17,209,ceramic),brick(0,60,29,83,39,99,glass),
    brick(0,107,29,96,11,115,ceramic),brick(0,122,29,11,20,11,bulb),
    ...many(6,i=>brick(i%2?37:-37,57,-26-27*floor(i/2),15,19,15,mats.paint(gold)))));
  function foam(c,x,y,t,s){
    for(let j=0;j<64;j++){
      const u=frac(t+noise(j)),r=noise(j+161);
      disc(c,x+(r-0.5)*s*(0.4+u),y-s*u*(1-u)*noise(j+66),s*0.041*(1-u),j%2?white:blue);
    }
  }
  // The sanctuary opens onto a channel between two lock towers.
  const slip=t=>gate(t,28.2,29.85,30,31.8);
  function harbour(c,X,Y,t){
    const approach=rise(t,-16,6),gateOpen=rise(t,20,27)-0.65*slip(t),tide=rise(t,27,46);
    const eye=[578*sin(0.19*t)*(1-approach)+151*sin(t*0.39),lerp(698,153,approach),lerp(-1934,-763,approach)];
    const P=cam(eye,[0,126,0]);
    coast(c,X,Y,t,P.horizon,-eye[0]*0.8);
    wash(c,X,Y,0.52*rise(t,-12,-2),'#361343');
    const h=lerp(-Y-401,-262,rise(t,-15,-7))+31*sin(t);
    engine(c,0,h,t,0.77+0.33*tide,0.45+0.49*sin(t*0.71));
    // The inverse tide rolls down from the machine, lifting the whole bay.
    if(tide){
      for(let j=0;j<4;j++){
        const y=lerp(165,-284,tide)+j*69;
        const pts=many(106,i=>[X*(i/52-1),y+33*sin(i*0.21+t*2+j)+16*cos(i+t*4)+21*noise(i+j)]);
        poly(c,[...pts,[X,369],[-X,369]],fade(c,0,y-27,0,y+98,'#adfff6','#268ab5','#15396f'));
        line(c,pts,white,4);
        for(let i=0;i<105;i+=6)foam(c,...pts[i],t+i,56);
      }
    }
    for(const d of sides){
      draw(c,P,lab(),{at:[d*486,-24-298*tide,562],turn:[0,0,d*tide*0.48]},L);
      for(let j=3;j>=0;j--)draw(c,P,pier(),{at:[d*319,0,231*j]},L);
    }
    draw(c,P,lab(),{at:[0,-23-183*tide,988]},L);
    for(const d of sides){
      draw(c,P,door(),{at:[d*(146+271*gateOpen),0,0]},L);
      if(gateOpen<1&&t>19){
        const p=P.proj([d*(11+271*gateOpen),0,0]);
        foam(c,p[0],p[1],t,181);
      }
    }
    // Each launch turns clear of the next one before it passes the camera.
    for(let j=3;j>=0;j--){
      const v=phase(t,24+j*3.3,33+j*3.3);
      if(!v||v===1)continue;
      const d=j%2?-1:1;
      const point=[d*(24+781*v**5),11+9*sin(t*4+j),348-948*v];
      const p=P.proj(point);
      foam(c,p[0],p[1],t,291*v);
      draw(c,P,ferry(),{at:point,turn:[0,-d*v**3,0.08*sin(t*4)]},L);
    }
    for(let i=0;i<98;i++){
      const v=frac(noise(i)+t*0.28),x=lerp(-X,X,noise(i+61)),y=lerp(-Y,Y,v);
      line(c,[[x,y],[x+22,y-63]],'#c6eeff62',2);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('liveman','after'),-120,-126,240,545);
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*126/545)/k-Y];
    await shoot(50000,(b,c,t)=>{
      b.globalAlpha=rise(t,0,1.5);
      if(t<19)aquarium(b,X,Y,t);
      if(t>15&&t<36)alpha(b,gate(t,15,19,33,36),()=>exchange(b,X,Y,t));
      if(t>32)alpha(b,rise(t,32,36),()=>harbour(b,X,Y,t-50));
      const photo=gate(t,11.5,15,18,22);
      alpha(c,photo,()=>portrait(c,0,lerp(Y+308,0,photo),1.64,t,rise(t,15,19)));
      const u=rise(t,0,3),q=rise(t,34,39),lock=rise(t,40,43),go=rise(t,44,49);
      // Hold the blade tip in the recessed slot throughout the quarter turn.
      const turn=1.54*lock,size=lerp(rect.width/240/k,1.14,u)*(1-0.6*go);
      const pivot=lerp(-118,87,rise(t,37,40));
      place(key,lerp(start[0],-108,u)+364*size*sin(turn),
        lerp(start[1],pivot-364*size*cos(turn),u),size,turn,1-rise(t,3,6)+q-go);
      alpha(b,gate(t,34,38,44,48),()=>{
        disc(b,-108,87,86,metalColor);ring(b,-108,87,74,gold,9);
        box(b,-160,78,104,18,ink);
      });
      if(t>42)for(let i=0;i<3;i++){
        const v=rise(t,42+i*0.45,49+i*0.45);
        beast(c,i,lerp(0,[X+301,-X-302,X+299][i],v),-62+[-376,214,372][i]*v,v*1.3,t);
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:dark},veil);
      veil.animate([{opacity:0},{opacity:1,offset:0.31},{opacity:1}],{duration:540}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }
  const metalColor='#404869';


  function overrides(c,X,Y,t){
    const pressure=rise(t,28,43);
    for(const d of sides){
      const x=d*252,y=196+336*(1-rise(t,9,13))+11*sin(t*13)*pressure;
      const v=rise(t,14+d,18+d)-(d>0?0.11*slip(t):0);
      pose(c,x,y,1);
      poly(c,[[-196,611],[-168,-124],[-134,-160],[129,-160],[164,-110],[191,611]],fade(c,-165,0,165,0,ink,'#587495',ink),blue,3);
      box(c,-137,-124,274,328,dark);
      const col=v>0.94?mint:red;
      label(c,0,-83,v>0.94?'HOLD OPEN':'MANUAL',26,col);
      ring(c,0,41,94,col,6);
      glow(c,0,41,118,col,0.5);
      palm(c,0,49+(1-rise(t,14+d,18+d))*(Y+132)+(d>0?112*slip(t):0),d,0.59,1);
      if(pressure)for(let j=0;j<9;j++){
        const a=j*2.4;
        line(c,many(7,i=>polar(0,41,a+0.11*sin(i+j),102+i*33*pressure)),white,2);
      }
      c.restore();
    }
    if(t<23)alpha(c,1-rise(t,20,23),()=>label(c,0,401,'RELEASE TO CLOSE',23,white));
  }
  function trail({pieces,duration}){
    const {X,Y,place,vector,shoot}=theatre(),part=head(vector);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      if(t<48)harbour(b,X,Y,t);
      const dive=rise(t,43,48);
      alpha(b,dive,()=>depths(b,X,Y,t));
      const open=rise(t,20,31),out=rise(t,34,44);
      const x=lerp(-X-184,-18,rise(t,0,8))+97*sin(t*0.67)*(1-out);
      const y=-54-98*cos(t*0.68)*(1-open)+363*out-448*rise(t,46,58);
      const pass=rise(t,6,12);
      alpha(b,1-pass,()=>beast(b,0,x-67,y-48,1.14,t,0.16*sin(t)));
      alpha(b,gate(t,6,9,19,24),()=>beast(b,1,lerp(-X-290,189,pass)+open*X,74,1.07,t));
      const swim=rise(t,32,43);
      alpha(b,rise(t,30,35),()=>beast(b,2,lerp(-X-235,x-66,swim),y+61,1.09,t,-0.14));
      place(part,x,y,2.5-0.45*open,0.33*sin(t*1.5)*(1-out),rise(t,0,2));
      alpha(c,gate(t,8,11,43,47),()=>overrides(c,X,Y,t));
      if(t>41&&t<49){
        const h=lerp(Y+190,-Y-326,rise(t,41,47));
        for(let j=0;j<6;j++){
          const pts=many(64,i=>[X*(i/31-1),h+j*82+42*sin(t*3+i*0.36+j)+noise(i)*39+27*sin(i+t+j)]);
          alpha(c,1-rise(t,46,49),()=>poly(c,[...pts,[X,Y],[-X,Y]],fade(c,0,h+j*82,0,h+j*82+144,'#ddffff','#28b2be','#104077')));
        }
      }
      // The watch goes dark. The loose ribbon sinks past the intact frame.
      if(t>46)for(const d of sides){
        const u=rise(t,46,58);
        pose(c,221*d+31*sin(t),lerp(-Y-164,Y+254,u),1,t*0.71*d);
        if(d>0){
          box(c,-22,-84,44,175,mint);disc(c,0,0,44,white);disc(c,0,0,37,ink);
          line(c,[[-19,-16],[0,0],[24,-8]],mint,3);
        }else line(c,many(33,i=>[17*sin(i/5+t*4),i*6-93]),amber,25);
        c.restore();
      }
      wash(c,X,Y,1-rise(t,0,1.5)+rise(t,56,58));
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }


  const frame=once(()=>M.robot(8)),look=once(()=>M.robotLook());
  function returnSignal(c,X,Y,t){
    const riseOut=rise(t,27,39);
    depths(c,X,Y,t);
    alpha(c,riseOut,()=>coast(c,X,Y,t,265,t*62));
    const down=rise(t,5,16),split=rise(t,23,32);
    const h=lerp(-Y-221,-213,down);
    engine(c,0,h,t,down*(1-split),split*4);
    // The same two knocks that the calf learned now fracture the shell.
    if(t>21&&t<30)for(const d of sides){
      const hit=t-22.4-d*0.46,u=rise(hit,0,1.13);
      if(!u)continue;
      const root=[d*67,h+56];
      echo(c,...root,hit,d<0?amber:mint);
      for(let i=0;i<7;i++){
        const a=i*0.92+d*0.37;
        const pts=many(12,j=>polar(...root,a+0.43*noise(j+i*51),j*12*u));
        alpha(c,1-split,()=>{
          line(c,pts,dark,10);line(c,pts,i%2?white:mint,4);
        });
      }
    }
    if(split&&split<1)for(let i=0;i<21;i++){
      const a=i*tau/21+t*0.41,r=144+split*(X+Y);
      pose(c,cos(a)*r,h+sin(a)*r,sin(PI*split),t*2+a);
      box(c,-19,-58,38,116,metalColor);box(c,-11,-43,22,82,volt);c.restore();
    }
    for(let j=0;j<8;j++){
      const v=phase(t,13+j,22+j);
      if(v>0&&v<1){
        const r=lerp(X+Y,116,v);
        oval(c,0,187,r,r*0.39,null,0,volt,6);
      }
    }
    // The living school scatters, then comes back as a single breaching wave.
    const swarm=rise(t,17,27);
    for(let j=0;j<318;j++){
      const a=t*0.93+noise(j)*tau,r=219+noise(j+19)*252;
      const q=frac(noise(j+539)+t*0.17);
      const x=lerp(-X+q*2*X,cos(a)*r,swarm);
      const y=lerp(416-178*noise(j),129+sin(a)*r*0.7,swarm)-riseOut*(Y+701);
      pose(c,x,y,0.39+noise(j+5),swarm*(a+PI/2));
      poly(c,[[17,0],[0,-6],[-11,0],[-21,-6],[-21,6],[-11,0],[0,5]],j%4?mint:gold);c.restore();
    }
    // Two curtains of water lift into a breaking arch around the frame.
    const arch=gate(t,24,30,32,40);
    if(arch)for(const d of sides){
      const crest=rise(t,26,33);
      const curl=(v,r)=>[d*(187+r+190*sin(v*PI)-241*crest*v**4),
        338-v*arch*741+79*crest*v**7+r*0.46];
      for(let i=0;i<13;i++){
        const pts=many(43,j=>curl(j/42,i*9+7*sin(j*0.45+i+t*5)));
        alpha(c,arch*0.62,()=>line(c,pts,i%3?'#2bc6ee':white,5+i%4));
      }
      for(let i=0;i<158;i++){
        const v=frac(noise(i)+t*0.48),r=135*noise(i+81);
        const a=curl(v,r),p=curl(min(1,v+0.038),r);
        alpha(c,arch,()=>line(c,[a,p],i%4?mint:white,2+noise(i)*6));
      }
      foam(c,...curl(1,44),t,241*arch);
    }
    if(riseOut)for(const d of sides){
      foam(c,d*201,308,t,613);
      for(let j=0;j<7;j++){
        const a=phase(t,31+j*0.44,38+j*0.44);
        if(!a||a===1)continue;
        pose(c,d*(98+594*a),346-419*sin(PI*a)+39*j,0.72-j*0.049);
        c.scale(d,1);beast(c,2,0,0,1,t+j,(a-0.5)*2.4);c.restore();
      }
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,vector,shoot}=theatre(),part=head(vector);
    const body=vector(root.SentaiRobot.render(8),-200,-74,400,560);
    place(body,0,0,1,0,0);
    await shoot(62000,(b,c,t)=>{
      const dock=rise(t,9,16),breach=rise(t,26,37),glassView=rise(t,40,44),end=rise(t,58,62);
      const P=cam([426*sin(t*0.32)*(1-breach),432-291*breach,-973+261*dock],[0,243,0],818);
      if(t<44){
        returnSignal(b,X,Y,t);
        const level=338*(1-rise(t,0,6))+47*sin(t*0.85)*(1-breach)+133*gate(t,10,16,24,34);
        pose(b,0,level);
        draw(b,P,frame(),{},L,{look:look()});b.restore();
        const p=P.proj(M.robotAt(200,74));
        const x=lerp(-18+104*sin(t*1.3),p[0],dock);
        const y=lerp(-139-199*sin(PI*phase(t,0,12)),p[1]+level,dock);
        place(part,x,y,lerp(2.05,818/p[2],dock),0.46*sin(t)*(1-dock),1-glassView);
        if(t>15&&t<19)spark(c,x,y,93*sin(PI*phase(t,15,19)),gold);
        const swim=rise(t,0,7);
        beast(c,2,lerp(-84,X+273,swim),-78-145*sin(swim*PI),1.09,t);
        for(const d of sides){
          const v=gate(t,17,21,24,29);
          alpha(c,v,()=>palm(c,d*161,104,d,0.86,0,true));
          echo(c,d*161,-45,t-20-d*0.91,d<0?amber:mint);
        }
        echo(c,0,0,t-23.3,white);
        if(t>34)alpha(c,gate(t,34,37,39,41),()=>{
          beast(c,0,-187,-205+19*sin(t*4),0.96,t);
          beast(c,1,204,237,0.97,t);
        });
      }
      if(glassView){
        if(t>=44)place(part,0,0,1,0,0);
        alpha(b,glassView,()=>aquarium(b,X,Y,t-41,true));
        alpha(c,gate(t,50,54,57,60),()=>portrait(c,0,293,0.89,t,0));
      }
      wash(c,X,Y,1-rise(t,0,2));
      if(end){
        b.canvas.style.opacity=String(1-end);
        const x=(m.e+200*m.a)/k-X,y=(m.f+74*m.d)/k-Y;
        place(body,x,y,m.a/k,0,end);
        place(part,x,y,m.a/k,0,end);
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:58000,wake:false,trail,land};
  themes.liveman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
