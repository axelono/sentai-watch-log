// Fiveman (1990) — The Lesson That Never Ended.
// A family field journal opens into a continuous, folded-paper machine.
(function(root){
  'use strict';
  const {themes,lerp,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow}=root.SentaiKeyTurnKit.canvas;
  const {PI,sin,cos,abs,floor}=Math;
  const frac=n=>n-floor(n), sides=[-1,1];
  const ink='#212037',cream='#fff1cd',paper='#fff9e5',bronze='#965d37',gold='#f5b73b',leaf='#27815d';
  const paints=['#de3543','#237acd','#302942','#ffb91d','#db4789'];
  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function script(c,x,y,s,size,col=ink){
    c.textAlign='center';c.font='italic bold '+size+'px Georgia,serif';c.fillStyle=col;c.fillText(s,x,y);
  }
  function writing(c,x,y,width,rows){
    for(let i=0;i<rows;i++){
      const pts=[];
      for(let j=0;j<49;j++)pts.push([x+j*width/49,y+i*16+noise(j+i*8)*9]);
      line(c,pts,'#76573e8a',1.8);
    }
  }
  function specks(c,X,Y,t,colour){
    for(let j=0;j<83;j++){
      const x=(frac(noise(j)+t*0.021)-0.5)*2*X,y=(frac(noise(j+10)-t*0.043)-0.5)*2*Y;
      oval(c,x,y,noise(j)*5,2,colour,t+j);
    }
  }
  function desk(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,-X,-Y,X,Y,'#371a28','#a05638','#602933','#231d30'));
    for(let i=-13;i<14;i++){
      box(c,-X,i*134,X*2,4,'#2b122780');
      for(let j=0;j<8;j++){
        const x=(noise(i*8+j)-0.5)*2*X,y=i*134+11+j*14;
        line(c,[[x-224,y],[x,y+8],[x+177,y]],'#34193546',1.6);
      }
    }
    for(let j=0;j<3;j++){
      pose(c,-411+j*289,-598+131*j,1,-0.45);
      box(c,0,-Y,113,Y*4,'#ffe59616');c.restore();
    }
    specks(c,X,Y,t,'#ffdd8a80');
  }
  function bloom(c,x,y,r,t,parents=0){
    if(r<=0)return;
    pose(c,x,y,r,0.05*sin(t*2));
    for(let j=0;j<7;j++){
      const a=j<5?j*tau/5:(j===5?-0.63:0.63);
      const k=j<5?1:parents;
      if(k<=0)continue;
      pose(c,0,0,k,a);
      if(j>4)c.scale(0.64,0.88);
      const col=paints[j]||paper;
      path(c,'M0 2 C-90 -81 -29 -128 0 -111 C29 -128 90 -81 0 2Z',col,ink,2.6);
      path(c,'M0 0 Q-29 -64 0 -108 Q29 -64 0 0Z','#ffe7c53b');
      for(let i=-1;i<=1;i++)line(c,[[0,-15],[i*21,-77]],'#ffefb87a',2);
      c.restore();
    }
    disc(c,0,0,26,ink);disc(c,0,0,22,gold);
    for(let j=0;j<12;j++)disc(c,...polar(0,0,j*2.4,j+2),3,bronze);
    c.restore();
  }
  function sprig(c,x,y,s,a){
    pose(c,x,y,s,a);
    path(c,'M0 0 Q17 -46 92 -13 Q44 32 0 0Z',leaf,ink,2);
    line(c,[[0,0],[78,-12]],cream,2);
    for(let i=1;i<5;i++)line(c,[[13*i,-2*i],[13*i+16,-22]],'#b7cf8d',1.6);
    c.restore();
  }
  function cover(c){
    box(c,-226,-320,452,640,'#132635');
    box(c,-217,-312,434,624,fade(c,-220,-20,215,70,'#10223a','#285353','#193249'));
    box(c,-195,-310,7,620,'#0d1d32');
    for(const d of sides){
      box(c,-175,d*277,364,4,gold);box(c,d*182,-277,3,554,gold);
      for(const s of sides)poly(c,[[d*208,s*304],[d*147,s*304],[d*208,s*243]],gold);
    }
    ring(c,0,-61,115,gold,2);ring(c,0,-61,127,gold,5);
    bloom(c,0,-61,0.81,0,1);
    script(c,0,126,'Field Journal',47,cream);
    label(c,0,179,'SIDON   /   BOTANY',21,gold);
  }
  function spread(c){
    box(c,-456,-321,912,660,'#190f2277');
    box(c,-452,-330,904,657,'#152d39');
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      for(let j=6;j>0;j--)box(c,0,-291+j*2,431+j*2,594,j%2?cream:'#c99865');
      path(c,'M0 -291 Q94 -340 431 -298 V294 Q136 260 0 305Z',
        fade(c,0,0,431,0,'#b6906d','#f6ddb0',paper,cream),'#b49065',2);
      for(let i=0;i<27;i++)line(c,[[12,-260+i*20],[148,-278+i*20],[416,-261+i*20]],'#80623e1f',1.3);
      box(c,390,-248,2,496,'#c45a5744');c.restore();
    }
    for(let j=-4;j<=4;j++){
      disc(c,-14,58*j,5,bronze);disc(c,14,58*j,5,bronze);
      line(c,[[-14,58*j],[0,58*j-4],[14,58*j]],ink,3);
    }
  }
  // The hinge stays on x=0. Project the entire face (including its ink)
  // through one transform so no strip seams open up at grazing angles.
  function half(c,side,draw){
    c.save();c.beginPath();c.rect(side<0?-456:0,-330,456,672);c.clip();
    draw();c.restore();
  }
  function hinge(c,q,openCover,front,back){
    const width=cos(PI*q),lift=sin(PI*q),side=width>0?1:-1;
    const edge=side*(openCover?452:431);
    if(abs(width)<0.003)return;
    c.save();
    c.transform(width,-0.14*lift,0,1,0,0);
    if(openCover&&width>0){
      c.translate(226,0);cover(c);
    }else{
      const w=abs(edge);
      if(width<0)c.scale(-1,1);
      half(c,side,()=>{
        spread(c);
        (width>0?front:back)();
      });
      const shade=fade(c,0,0,edge,0,'#42231662','#fff4be3d','#6830166b');
      c.globalAlpha*=lift;
      box(c,Math.min(0,edge),-296,w,592,shade);
    }
    c.restore();
  }
  function journal(c,q,contents){
    if(q===0){cover(c);return;}
    if(q===1){
      spread(c);
      c.save();
      c.beginPath();c.rect(-430,-294,860,584);c.clip();
      contents();c.restore();return;
    }
    // Centre the changing footprint. The right leaf stays on the desk.
    c.save();
    c.translate(-226*(1+Math.min(0,cos(PI*q))),0);
    half(c,1,()=>{spread(c);contents();});
    hinge(c,q,true,null,contents);
    c.restore();
  }
  function turnPage(c,q,previous,next){
    if(q<=0||q>=1){(q<=0?previous:next)();return;}
    half(c,-1,previous);
    half(c,1,next);
    hinge(c,q,false,previous,next);
  }
  // Little paper figures move about the fold at their hips.
  function figure(c,x,y,s,t,id,walk){
    pose(c,x,y,s);
    for(const d of sides){
      pose(c,d*9,-44,1,d*0.67*walk*sin(t*9));
      path(c,'M-8 0 H8 V38 L18 44 H-8Z',ink,paper,2);c.restore();
      pose(c,d*17,-91,1,-d*(0.34+0.76*walk*cos(t*9)));
      line(c,[[0,0],[0,42]],ink,15);disc(c,0,43,8,'#d69969');c.restore();
    }
    path(c,'M-17 -99 L18 -99 L27 -40 H-24Z',paints[id]||paper,ink,3);
    path(c,'M-15 -98 L0 -74 L15 -98Z',cream);
    disc(c,0,-119,25,ink);disc(c,0,-115,20,'#edb783');
    path(c,'M-23 -113 Q-21 -154 10 -140 L27 -116 L4 -126 L-7 -118 L-4 -127Z',ink);
    disc(c,9,-113,3,ink);c.restore();
  }
  function stain(c,x,y,r,t){
    if(r<=0)return;
    pose(c,x,y,r);
    for(let j=0;j<27;j++){
      const a=j*2.4,dist=70+noise(j)*55+13*cos(t*4+j);
      disc(c,...polar(0,0,a,dist),32+16*sin(t*3+j),ink);
      disc(c,...polar(0,0,a,dist*1.57),noise(j+13)*12,ink);
    }
    disc(c,0,0,102,ink);
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      path(c,'M14 -21 L84 -56 Q63 15 14 -21Z','#ffca51');c.restore();
    }
    c.restore();
  }
  function sidon(c,t){
    script(c,-219,-222,'Planet Sidon',37);writing(c,-357,-186,269,3);
    ring(c,231,-159,77,bronze,2);
    for(let j=0;j<3;j++){
      pose(c,231,-159,1,j*0.54);
      c.beginPath();c.ellipse(0,0,147,39,0,0,tau);c.strokeStyle=bronze;c.lineWidth=2;c.stroke();
      disc(c,147*cos(t+j),39*sin(t+j),7,paints[j]);c.restore();
    }
    for(let j=0;j<3;j++){
      const pts=Array.from({length:26},(_,i)=>[-404+i*32,99+j*51-noise(i+j*3)*91]);
      poly(c,[...pts,[396,242],[-404,242]],['#e3b880','#c78354','#8a493b'][j]);
    }
    const open=rise(t,8.2,13.8),run=rise(t,20.1,25.7);
    for(const d of sides)figure(c,d*132,143,1.16,t,5,0);
    line(c,[[0,152],[19,152-open*104],[0,152-open*205]],leaf,9);
    sprig(c,14,78,open,-0.7);bloom(c,0,152-open*205,open*0.68,t);
    if(t>15){
      const r=rise(t,15,22);
      stain(c,-427+354*r,-276+264*r,2.48*r,t);
      for(let j=0;j<24;j++){
        const a=j*2.4;
        const p=polar(-82,-12,a,(112+noise(j)*362)*r);
        line(c,[[-82,-12],mix([-82,-12],p,0.57),p],ink,r*17+0.01);
      }
    }
    for(let i=0;i<5;i++){
      figure(c,[-218,-133,-48,80,165][i]+run*739,244-26*abs(sin(t*9+i))*run,0.68,t+i,i,run);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('fiveman','after'),-120,-120,240,545);
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*120/545)/k-Y];
    await shoot(50000,(b,c,t)=>{
      const enter=rise(t,0,2.1),opening=rise(t,2.6,5.2),close=rise(t,43,47.2);
      b.globalAlpha=enter;desk(b,X,Y,t);
      const z=1+0.075*gate(t,6,12,19,24);
      pose(b,0,-(Y+510)*(1-enter),z,-0.32*(1-enter));
      // Each sheet carries a snapshot of both ages. No mid-turn swap.
      function siblings(age){
        script(b,-211,-206,'Five siblings',35);script(b,211,-206,'Five paths',35);
        for(let i=0;i<5;i++){
          const x=[-338,-211,-83,119,295][i];
          const grown=i<age;
          figure(b,x,97,grown?1.57:0.63,t+i,i,grown?0:1);
          writing(b,x-58,146,116,4);
          if(grown)box(b,x-55,116,110,7,paints[i]);
          if(t>35&&t<44.8){
            b.save();b.globalAlpha*=1-rise(t,42.8,44.8);
            const q=rise(t,35+i*0.95,38+i*0.95),pts=[];
            for(let j=0;j<=48;j++){
              const v=j*q/48;
              pts.push([x*(1-v)+43*sin(v*PI*2)*sin(i+t),116-229*v+114*sin(PI*v)]);
            }
            line(b,pts,paints[i],9);b.restore();
          }
        }
      }
      journal(b,opening*(1-close),()=>{
        if(t<24)sidon(b,t);
        else if(t<34.14){
          const n=floor((t-24)/1.69);
          turnPage(b,rise(t,24+n*1.69,25.4+n*1.69),
            ()=>n?siblings(n-1):sidon(b,t),()=>siblings(n));
        }else siblings(5);
      });
      b.restore();
      const out=rise(t,34.3,37.9),twist=rise(t,43.6,47.7);
      const [x,y]=mix(start,[0,-113+89*twist],out);
      place(key,x,y,lerp(rect.width/240/k,1.06,out),twist*PI/2,1-enter+out);
      if(t>36)for(let j=0;j<5;j++){
        const a=tau*j/5+t*0.94,q=gate(t,36+j,38+j,42,45);
        const p=polar(x,y,a,263*(1-rise(t,41,45)));
        glow(c,...p,53*q,paints[j]);disc(c,...p,11*q,paints[j]);
      }
      if(t>46){
        const f=rise(t,46.8,50);
        c.save();c.globalAlpha*=f;box(c,-X,-Y,X*2,Y*2,cream);c.restore();
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const layer=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:cream},layer);
      layer.animate([{opacity:1},{opacity:1,offset:0.6},{opacity:0}],{duration:940}).finished.then(()=>layer.remove(),()=>layer.remove());
    }
  }

  function shells({vector,place}){
    const parts=sides.map(s=>{
      const g=vector(root.SentaiRobot.render([11],{cradle:false}),-33,-33,66,66);
      g.firstElementChild.setAttribute('viewBox',(167+s*72)+' 107 66 66');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (s,...args)=>place(parts[s<0?0:1],...args);
  }
  function pencil(c,x,y,a,col){
    pose(c,x,y,1,a);
    path(c,'M0 0 L-14 -38 V-193 H14 V-38Z',col,ink,2);
    path(c,'M0 0 L-14 -38 H14Z','#e3b374',ink);
    path(c,'M0 0 L-5 -13 H5Z',ink);
    box(c,-9,-189,5,148,'#ffffff7a');box(c,-15,-188,30,16,'#acb7b1');
    c.restore();
  }
  function bubble(c,x,y,r){
    if(r<=0)return;
    disc(c,x,y,r,fade(c,x-r,y-r,x+r,y+r,'#79cfffaa','#fffaff38','#ff99bd9c'));
    ring(c,x,y,r,'#438cac',2);oval(c,x-0.43*r,y-0.47*r,0.22*r,0.09*r,paper,-0.67);
  }
  function note(c,x,y,a,col,s=1){
    pose(c,x,y,s,a);oval(c,0,0,17,11,col,-0.38);
    path(c,'M14 0 V-78 Q50 -51 34 -34 Q34 -55 14 -55',null,col,5);c.restore();
  }
  function fold(c,x,y,w,h,col){
    poly(c,[[x,y],[x+w,y],[x+w+19,y+13],[x+18,y+13]],paper,ink,2);
    box(c,x,y-h,w,h,col);
    poly(c,[[x+w,y-h],[x+w+19,y-h+13],[x+w+19,y+13],[x+w,y]],'#553743',ink);
    line(c,[[x,y],[x,y-h],[x+w,y-h],[x+w,y]],ink,3);
  }
  function lab(c,t){
    for(let i=0;i<3;i++){
      pose(c,-308+i*184,157,1,0.13*cos(t*3+i));
      path(c,'M-22 -215 H22 V-124 L79 -12 L68 0 H-68 L-79 -12 L-22 -124Z','#caeaf3',ink,4);
      path(c,'M-49 -61 Q0 -47 49 -61 L72 -12 L64 -5 H-64 L-72 -12Z',paints[i]);
      for(let j=0;j<18;j++){
        const f=frac(t*0.63+noise(j));
        bubble(c,13*cos(j*5),-38-193*f,4+noise(j)*9);
      }
      box(c,-31,-224,62,13,paper);c.restore();
    }
    fold(c,-413,218,648,53,'#af5346');
    for(let i=0;i<3;i++){
      const x=i*151-250;
      const pts=Array.from({length:6},(_,j)=>polar(x,-177,t*0.47+j*tau/6,48));
      line(c,[...pts,pts[0]],ink,3);
      pts.forEach((p,j)=>disc(c,...p,j%2?7:13,paints[(j+i)%5]));
    }
  }
  function gym(c,t){
    for(let j=0;j<3;j++){
      const x=630+j*278,y=159-j*41;
      const beat=t-10.5-j*2.78;
      const kick=gate(beat,-0.12,0,0.06,0.34)+gate(beat,0.83,0.95,1.01,1.29);
      for(const d of sides){
        const pts=Array.from({length:12},(_,i)=>[x+63*d+(i%2?12:-12),y+31*kick+i*5]);
        line(c,pts,ink,4);
      }
      fold(c,x-101,y+24+31*kick,202,24,'#317fb7');
      fold(c,x-96,y+93,193,16,bronze);
      pose(c,x+141,-53-j*42,1,t*2+j);
      for(let i=0;i<4;i++){
        c.rotate(PI/2);
        box(c,0,-7,81,14,ink);disc(c,81,0,15,paints[1]);
      }
      disc(c,0,0,17,gold);c.restore();
    }
  }
  // The four brush strokes of 木 become the beams of the bridge.
  function bridge(c,t){
    const strokes=[
      [[-203,-103],[218,-103]],[[0,-229],[0,206]],
      [[-6,-97],[-83,18],[-249,158]],[[9,-96],[103,43],[236,162]]
    ];
    const flat=rise(t,22.7,25.1);
    pose(c,1820,0);
    for(let i=0;i<4;i++){
      const q=rise(t,17.9+i*1.16,19+i*1.16);
      if(!q)continue;
      const pts=strokes[i].map((p,j)=>mix(p,[-420+210*i+210*j/(strokes[i].length-1),113],flat));
      const u=q*(pts.length-1),k=Math.min(pts.length-2,floor(u));
      const tip=mix(pts[k],pts[k+1],u-k);
      const trace=[...pts.slice(0,k+1),tip];
      line(c,trace,ink,26);
      for(let j=0;j<5;j++)line(c,trace.map(([x,y])=>[x+2*j,y+17-3*j]),'#3b3144a8',2);
      if(q<1){
        pose(c,...tip,1,0.53);
        path(c,'M0 0 Q-34 -22 -16 -76 H15 Q27 -30 0 0Z',ink);
        box(c,-12,-237,24,165,bronze);box(c,-16,-92,32,21,gold);c.restore();
      }
    }
    c.restore();
  }
  function geometry(c,t){
    for(let i=0;i<5;i++){
      const x=2360+182*i,y=114-i*16;
      const q=rise(t,25.8+i*1.29,27.6+i*1.29);
      pose(c,x,y,1,(1-q)*(i%2?-1:1)*PI/2);
      poly(c,[[-93,0],[91,0],[0,126]],'#ffc639',ink,4);
      poly(c,[[-49,18],[49,18],[0,82]],cream,ink,2);
      ring(c,0,0,16,ink);disc(c,0,0,10,paper);c.restore();
      pose(c,x,-144,1,t*(i%2?1:-1));
      ring(c,0,0,73,bronze,2);
      for(let j=0;j<20;j++)line(c,[polar(0,0,j*PI/10,66),polar(0,0,j*PI/10,77)],ink,2);
      line(c,[[0,0],[0,-67],[45,-50],[0,0]],paints[3],6);c.restore();
    }
  }
  function music(c,t){
    for(let j=0;j<5;j++){
      const pts=Array.from({length:71},(_,i)=>[3192+i*14,80-j*27+11*sin(t*6+i*0.43)]);
      line(c,pts,ink,3);
    }
    for(let i=0;i<10;i++){
      const beat=t-33-i*10/9;
      const q=gate(beat,-0.26,0,0.09,0.61);
      const x=3168+i*107;
      fold(c,x,235,94,99+q*94,i%2?paper:'#e8b9b6');
      note(c,x+31,63-i%5*25-118*q,sin(t*5+i)*0.23,paints[i%5]);
    }
  }
  // Keep both shells on the same continuous track. The second one follows
  // half a beat later and takes the opposite side of the final mechanism.
  function ride(t){
    if(t<10.5){
      const f=rise(t,0,9.2),pop=phase(t,8,10.5);
      return [lerp(-170,630,f),64-259*rise(t,0,6)+308*pop*pop];
    }
    if(t<18.84){
      const u=(t-10.5)/2.78;
      return [630+278*u,113-41*u-265*4*frac(u)*(1-frac(u))];
    }
    if(t<26)return [1464+806*rise(t,19.4,26),-10+68*rise(t,22.9,25.5)-63*sin(PI*phase(t,18.84,26))];
    if(t<33){
      const q=(t-26)/7;
      return [2270+930*q,58-80*q-136*abs(sin(q*5*PI))];
    }
    const f=phase(t,33,43);
    return [3200+962*f,-22-171*abs(sin(PI*f*9))];
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,shell=shells(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const cam=ride(t)[0]+rise(t,42,46)*389;
      box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#d6aa75',cream,paper,'#cd9d68'));
      pose(b,-cam,0);
      for(let i=-3;i<=9;i++){
        const x=i*870-447;
        box(b,x,-Y,870,2*Y,fade(b,x,0,x+870,0,'#94633952','#fffae444','#80553742'));
        for(let y=-1000;y<=1100;y+=43)line(b,[[x,y],[x+870,y]],'#80664627',1);
        if(i>=0&&i<5){
          box(b,x+44,-398,516,64,paints[i]);
          label(b,x+302,-354,'0'+(i+1)+'  /  '+['SCIENCE','PHYSICAL EDUCATION','JAPANESE','MATHEMATICS','MUSIC'][i],31,i===3?ink:paper);
          writing(b,x+68,323,582,5);
          // Fold-out side notes and punched binding holes in the margins.
          for(const side of sides){
            for(let j=0;j<9;j++){
              disc(b,x+48+j*91,side*449,12,'#a27a58');
              disc(b,x+49+j*91,side*449-3,9,ink);
            }
            for(let j=0;j<3;j++){
              pose(b,x+136+272*j,side*647,1,0.04*sin(i+j));
              box(b,-111,-124,229,263,'#74472642');
              box(b,-117,-132,229,263,paper);
              box(b,-56,-149,101,36,'#deb974a0');
              ring(b,0,-42,49,paints[i],3);
              for(let k=0;k<=4;k++)line(b,[polar(0,-42,k*tau/5,43),polar(0,-42,(k+2)*tau/5,43)],paints[(i+j)%5],2);
              writing(b,-87,29,177,5);b.restore();
            }
          }
        }
      }
      if(cam-X<480)lab(b,t);
      if(cam+X>462&&cam-X<1515)gym(b,t);
      if(cam+X>1380&&cam-X<2270)bridge(b,t);
      if(cam+X>2210&&cam-X<3260)geometry(b,t);
      if(cam+X>3150)music(b,t);
      b.restore();
      const threat=gate(t,40,45.6,52,55.1);
      if(threat){
        stain(b,4767-cam,-23,1.72*threat,t);
        for(let i=0;i<7;i++){
          const pts=Array.from({length:32},(_,j)=>[4767-cam-19*j*threat,(i-3)*j*3+45*sin(t*4+j*0.43+i)]);
          line(b,pts,ink,13*threat);
        }
      }
      for(const d of sides){
        const age=Math.max(0,t-(d>0?0.95:0));
        const [rx,ry]=ride(age);
        const q=rise(t,42.7,46.6),finish=rise(t,52,57.4);
        const a=PI+t*2.53+d*0.94;
        const spacing=1-gate(age,6,8,17.5,19)+gate(age,22,25,29,33)*-1;
        const x=lerp(lerp(rx-cam-d*63*spacing,117+291*cos(a),q),d*259,finish);
        const recoil=gate(frac((age-10.5)/2.78),0,0.014,0.031,0.12)*gate(age,10.4,10.5,17,18);
        const y=lerp(lerp(ry+30*recoil,237*sin(a),q),141,finish);
        const f=gate(age,0.21,1.9,7.9,8.37);
        bubble(b,x,y,95*f);
        if(age>8&&age<9)for(let j=0;j<14;j++)bubble(c,...polar(x,y,j*2.4,93+(age-8)*154),12*(9-age));
        shell(d,x,y,1.68,0.23*sin(age*3)+PI*2*rise(age,8.2,10.5)+tau*rise(t,52,57.4));
        if(t>42)glow(b,x,y,101,paints[d<0?1:4],q*(1-finish));
      }
      // The rebound strikes the brush. Its beam tips the triangle into a
      // sounding key, trapping the ink inside a lab bubble.
      if(t>43){
        for(let i=0;i<5;i++){
          const q=rise(t,44+i*1.41,45.5+i*1.41);
          const [x,y]=polar(-54,0,PI/2+i*PI*0.4,303);
          if(!q)continue;
          pose(c,x,y,q);
          if(i===0)bubble(c,0,0,49);
          if(i===1)line(c,[[-40,20],[-24,-11],[0,20],[18,-11],[40,20]],paints[1],9);
          if(i===2)pencil(c,0,26,0.4,ink);
          if(i===3)poly(c,[[-45,39],[0,-42],[45,39]],gold,ink,4);
          if(i===4)note(c,0,30,0,paints[4],1.46);
          c.restore();
          line(b,[[x,y],mix([x,y],[216,0],q)],paints[i],7);
        }
        // The five impacts pass a drop of ink from one tool to the next.
        const progress=phase(t,44.7,51.8)*5;
        const stops=Array.from({length:5},(_,i)=>polar(-54,0,PI/2+i*PI*0.4,303));
        stops.push([216,0]);
        const j=Math.min(4,floor(progress));
        if(progress<5){
          const end=mix(stops[j],stops[j+1],progress-j);
          end[1]-=78*sin((progress-j)*PI);
          disc(c,...end,18,paints[j]);ring(c,...end,20,ink,3);
        }
        const pop=phase(t,53.6,55.4);
        bubble(c,216,0,257*rise(t,50.8,52.8)*(1-pop));
        if(pop>0&&pop<1)for(let i=0;i<76;i++){
          const p=polar(216,0,i*2.4,pop*(276+noise(i)*518));
          oval(c,...p,(1-pop)*22,4,paints[i%5],i-t*5);
        }
        // Turn the entire fold-out over the shells before the blank spread.
        const wipe=rise(t,55,57.8);
        if(wipe){
          const edge=lerp(X+70,-X-70,wipe);
          box(c,edge,-Y,X-edge+70,Y*2,cream);
          box(c,edge,-Y,61,Y*2,fade(c,edge,0,edge+61,0,bronze,paper,cream));
        }
      }
      specks(c,X,Y,t,'#a254313f');
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  function bay(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#131629','#274151','#14172e'));
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      for(let j=0;j<7;j++){
        const x=269+j*142;
        box(c,x,-Y,114,2*Y,'#141a2c');
        for(let i=-9;i<=9;i++){
          const y=i*149;
          line(c,[[x,y],[x+104,y+149],[x+104,y]],'#334455',11);
          box(c,x+7,y,86,8,'#cbecf0');
          glow(c,x+45,y,95,'#89d5ff',0.5);
        }
      }
      c.restore();
    }
    box(c,-X,353,2*X,Y,fade(c,0,353,0,Y,'#68828b','#151a2c'));
    for(let i=-13;i<=13;i++)line(c,[[i*73,353],[i*269,Y]],ink,2);
    specks(c,X,Y,t,'#fff9e551');
  }
  function stem(u,d,t){
    return [d*(142*sin(PI*u)+211*u+31*sin(12*u+t)*sin(PI*u)),351-607*u];
  }
  function vine(c,d,u,t){
    const pts=Array.from({length:64},(_,j)=>stem(j*u/63,d,t));
    line(c,pts,ink,29);line(c,pts,leaf,22);
    line(c,pts.map(([x,y])=>[x+5,y]),'#94ce73',4);
    for(let j=4;j<63;j+=5){
      const a=j%2?0.25:PI-0.25;
      sprig(c,...pts[j],u*(0.48+noise(j)*0.49),a+0.21*sin(t+j));
    }
  }
  function seed(c,x,y,z,a){
    pose(c,x,y,z,a);
    glow(c,0,0,79,gold,0.49);
    path(c,'M0 -28 C39 16 4 38 -14 19 Q-30 5 0 -28Z',gold,bronze,3);
    path(c,'M0 -21 Q-20 5 -4 18',null,cream,4);c.restore();
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,shoot,vector}=sc,shell=shells(sc);
    const body=vector(root.SentaiRobot.render(10),-200,-140,400,560);
    await shoot(52000,(b,c,t)=>{
      const unveil=rise(t,14,19),press=rise(t,39.8,43.7),restore=rise(t,49.6,52);
      const show=1-restore,book=1-unveil+press;
      b.globalAlpha=c.globalAlpha=show;
      if(unveil>0)bay(b,X,Y,t);
      if(book){
        b.save();b.globalAlpha*=book;
        desk(b,X,Y,t);
        journal(b,1-rise(t,44.4,46.4),()=>{
          if(t<19){
            script(b,-219,-222,'Last experiment',37);
            writing(b,-370,-167,290,7);
            line(b,[[-366,-21],[-292,-37],[-219,8],[-178,-3]],bronze,3);
            const solved=rise(t,10.4,14.5);
            script(b,196,-224,'Specimen  05',31);
            for(let i=0;i<5;i++){
              const q=rise(t,2.2+i*1.44,5.6+i*1.44);
              if(!q)continue;
              const a=i*tau/5-PI/2;
              const pts=Array.from({length:45},(_,j)=>{
                const v=q*j/44;
                return polar(195,1,a+(v-0.5)*1.07,143*sin(PI*v));
              });
              line(b,pts,paints[i],6);
              if(q<1)pencil(b,...pts[44],0.58+0.22*sin(t*3+i),paints[i]);
              else pencil(b,-330+i*57,247-13*sin(t+i),-0.22,paints[i]);
            }
            if(solved){
              bloom(b,195,1,0.83*solved,t);
              label(b,-211,93,'GERMINATION',23,leaf);
              box(b,-345,116,263*solved,8,leaf);
            }
          }else if(t<46.4){
            writing(b,-382,-161,268,9);script(b,-223,-205,'Field notes',37);
            script(b,205,218,'Specimen  05',31);
            if(t>=44.4){
              pose(b,204,-18,1.28,0.18);b.scale(1,0.75);
              bloom(b,0,0,1,45,1);b.restore();
            }
          }
        });
        b.restore();
      }
      const plant=rise(t,19.1,29.3),snap=rise(t,29.6,32.4);
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(-151,(m.f+140*m.d)/k-Y,restore);
      const z=lerp(1.28,m.a/k,restore);
      const visibility=show*unveil*(1-press);
      place(body,x,y,z,0,visibility);
      const flatten=rise(t,41.1,44.4);
      for(const d of sides){
        const [a,h]=stem(plant,d,t);
        if(plant&&press<1){
          b.save();b.globalAlpha*=1-press;vine(b,d,plant,t);b.restore();
        }
        const dx=lerp(d*259,a,rise(t,18.6,21.5));
        const dy=lerp(141,282,unveil);
        const u=lerp(dy,h-54,rise(t,18.6,21.5));
        const px=lerp(dx,x+d*72*z,snap),py=lerp(u,y,snap);
        shell(d,px,py,lerp(1.68,z,snap),d*0.31*sin(2*t)*plant*(1-snap),show*(1-press));
        if(t>=32){
          const q=phase(t,32.2,34);
          c.save();c.globalAlpha*=1-q;
          for(let j=0;j<27;j++){
            const pt=polar(px,py,j*2.4,q*(92+noise(j)*206));
            oval(c,...pt,16,5,paints[j%5],t*5+j);
          }
          c.restore();
        }
      }
      if(t>10&&t<20){
        const q=rise(t,12.9,16.2),fall=phase(t,15.3,19.1);
        seed(c,195*(1-q),-113*q+464*fall*fall,gate(t,10,12,19,20)*(1+sin(q*PI)),t*4);
      }
      if(t>31&&t<44.4){
        // Press the living flower back between the very same journal leaves.
        const size=rise(t,31.9,35.4);
        const bx=lerp(0,204,flatten),by=lerp(148,-18,flatten);
        pose(c,bx,by,lerp(1.62,1.28,flatten),0.18*flatten);
        c.scale(1,1-0.25*flatten);
        if(t<43)glow(c,0,0,size*165,gold,0.38*size);
        bloom(c,0,0,size,lerp(t,45,flatten),rise(t,36.2,39));
        c.restore();
      }
      if(t>=46.4){
        const text='To be continued.';
        box(c,-153,201,306,56,'#183548');
        script(c,0,241,text.slice(0,floor(phase(t,46.4,48.8)*text.length)),33,cream);
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:58000,wake:false,trail,land};
  themes.fiveman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
