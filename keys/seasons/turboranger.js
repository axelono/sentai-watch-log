// Turboranger (1989) — The Last Fairy. Five lanes, four handoffs, one living road.
(function(root){
  'use strict';
  const {themes,lerp,svgEl,pageLayer}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow}=root.SentaiKeyTurnKit.canvas;
  const {PI,sin,cos,abs,floor}=Math;
  const frac=n=>n-floor(n), sides=[-1,1];
  const ink='#0a1025',white='#fff9dd',gold='#ffca45',red='#ff4324',mint='#94ffaf',ice='#66edff';
  const team=['#ff3952','#495371','#1f8cff','#ffce22','#ff66b6'];
  const steel=(c,x,w)=>fade(c,x,0,x+w,0,'#222947','#b3d0da','#e3ffff','#65758e','#1d243f');
  function flare(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*1.65,col);
    poly(c,[[x-r,y],[x-r/9,y-r/9],[x,y-r*0.7],[x+r/9,y-r/9],[x+r,y],[x+r/9,y+r/9],[x,y+r*0.7],[x-r/9,y+r/9]],white);
  }
  function spray(c,x,y,t,r,col=gold){
    if(t<0||t>1.7)return;
    pose(c,x,y,r);c.globalAlpha*=1-rise(t,0.48,1.7);
    for(let j=0;j<56;j++){
      const a=j*2.4,p=polar(0,158*t*t,a,t*(70+noise(j)*335));
      line(c,[p,polar(...p,a,29/(1+3*t))],j%2?col:white,1+noise(j)*4);
    }
    flare(c,0,0,156*(1-rise(t,0,0.49)),col);c.restore();
  }
  function leaf(c,x,y,r,a){
    pose(c,x,y,r,a);
    path(c,'M0 0 Q16 -38 79 -8 Q43 31 0 0Z',fade(c,0,-22,0,8,'#c2ff6a','#29a960','#075846'),mint,1.3);
    line(c,[[0,0],[63,-6]],'#b2f692',2);c.restore();
  }
  function fairy(c,x,y,t,s,rest=0){
    if(s<=0)return;
    pose(c,x,y,s,0.16*sin(t*5)*(1-rest));
    glow(c,0,0,89,mint,0.66);
    for(const d of sides){
      pose(c,0,0);c.scale(d*(0.65+0.34*sin(t*32)*(1-rest)),1);
      path(c,'M3 4 Q20 -67 77 -63 Q73 -10 3 4 Q61 -15 53 32 Q23 32 3 4Z','#bcffecbc',white,2.4);
      path(c,'M0 4 L60 -47 L24 -10 M0 4 L44 22',null,'#56cfa4',2);
      disc(c,53,-44,6,gold);
      line(c,[[5,-14],[17,-37]],gold,2);disc(c,17,-37,3,white);
      c.restore();
    }
    path(c,'M0 35 Q-18 17 -6 -4 H6 Q19 13 0 35Z','#167958',mint);
    disc(c,0,-9,14,ink);ring(c,0,-9,14,gold,2);
    for(const d of sides)disc(c,d*5,-9,3,white);
    flare(c,0,16,13,gold);c.restore();
  }
  function city(c,X,Y,t,day=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,day?'#0379bb':'#0d1134',day?'#b5f7ed':'#a83976',day?'#fff6ad':'#ff9363',ink));
    glow(c,206,-196,310,gold,0.5);
    disc(c,206,-196,113,white);
    for(let j=0;j<19;j++){
      const x=(frac(noise(j)-t*0.009)-0.5)*(2*X+420),y=-Y+noise(j+34)*Y;
      poly(c,[[x-209,y],[x-20,y-16],[x+47,y-8],[x+165,y]],day?'#fffffdb2':'#462c5d74');
    }
    for(let j=0;j<3;j++){
      const w=64+39*j;
      for(let i=-Math.ceil(X/w)-1;i<X/w+2;i++){
        const x=i*w-((t*(j+1)*12)%w),y=70+j*110-271*noise(i+17*j);
        const wall=day?['#508891','#265c66','#164554']:['#553662','#29224c','#161736'];
        box(c,x,y,w-3,Y-y,wall[j]);
        box(c,x,y,6,Y-y,'#ffdbab66');
        box(c,x+18,y-17,w*0.42,18,wall[j]);
        if(i%3===0){
          line(c,[[x+31,y],[x+31,y-61]],ink,4);
          glow(c,x+31,y-61,14,red);
        }
        for(let k=0;k<8;k++)for(let m=0;m<3;m++){
          if(noise(i*71+k*3+m)>0.46)box(c,x+12+m*w*0.27,y+11+k*24,w*0.17,5,(i+k)%3?'#ffb86995':'#88eaff95');
        }
      }
    }
  }
  function rooftop(c,X,Y,t){
    city(c,X,Y,0.19*t);
    box(c,-X,159,X*2,Y,fade(c,0,159,0,Y,'#996779','#25182d'));
    for(let i=-16;i<=16;i++){
      line(c,[[i*105,161],[i*425,Y]],ink,3);
      line(c,[[i*131,-123],[i*131,159]],ink,9);
    }
    for(const y of [-123,-92,108])box(c,-X,y,X*2,8,ink);
    box(c,-X,-125,X*2,3,gold);
    pose(c,-279,-126,0.81);
    path(c,'M-111 5 V-210 L0 -281 L111 -210 V4Z','#c57d68',ink,8);
    box(c,-76,-184,152,165,ink);
    pose(c,0,-183,1,0.38*sin(t*4));
    path(c,'M-59 107 Q-38 100 -38 43 Q0 -12 38 43 Q39 97 59 107Z',steel(c,-59,118),gold,3);
    disc(c,0,116,16,gold);c.restore();c.restore();
    for(let i=0;i<14;i++){
      const q=frac(noise(i)+t*0.147);
      leaf(c,X*(2*q-1),-284+q*618+81*sin(q*10+i),0.22+noise(i)*0.38,t*5+i);
    }
  }
  function seal(c,t,q){
    pose(c,0,0,1,0.13*sin(t));c.globalAlpha*=q;
    disc(c,0,0,344,ink);
    for(let i=0;i<12;i++){
      const a=i*PI/6,d=rise(t,10+i*0.16,15);
      pose(c,0,0,1,a);c.translate(0,-177*d*d);
      poly(c,[[-28,-123],[-74,-304],[71,-304],[26,-123]],fade(c,0,-314,0,-124,'#8b7366','#302536'),gold,3);
      path(c,'M-32 -254 L0 -287 L32 -254 L0 -212Z M0 -205 L0 -156',null,red,6);
      line(c,[[0,-318],[17,-256],[-24,-237],[11,-195],[0,-127]],'#f93965',d*10+0.1);
      glow(c,0,-201,108,red,d);c.restore();
    }
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      path(c,'M15 12 L116 -39 L76 29Z',red);glow(c,54,3,67,red);
      c.restore();
    }
    c.restore();
  }
  // The five connecting rods share a crankshaft. Derive the piston heights
  // from the crank pins, preserving rod length even during a failed start.
  function engine(c,t,angle,rpm,Y){
    const build=rise(t,18,23), rev=rise(t,34,41);
    pose(c,0,0);c.globalAlpha*=build;
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      const x=394+(1-rise(t,22,27))*714;
      for(const [w,col] of [[42,ink],[29,'#708298'],[7,white]]){
        line(c,[[225,-249],[x,-249],[x,184],[x-61,265]],col,w);
      }
      for(let i=0;i<18;i++)box(c,x-24,-148+i*13,48,5,ink);
      glow(c,x-63,265,106,red,rev);c.restore();
    }
    box(c,-355,164,710,51,steel(c,-355,710));
    for(let i=0;i<5;i++){
      const x=(i-2)*137,y=-(Y+334)*(1-rise(t,18+i*0.92,21+i*0.92));
      pose(c,x,y);
      const a=angle+i*tau/5,dx=42*cos(a),pin=180+42*sin(a);
      const top=pin-Math.sqrt(176**2-dx**2)-96;
      box(c,-66,-265,132,348,steel(c,-66,132));
      box(c,-53,-248,106,347,ink);
      disc(c,0,180,61,ink);ring(c,0,180,57,'#98adbb',7);
      line(c,[[0,180],[dx,pin]],'#637381',38);
      line(c,[[dx,pin],[0,top+55]],'#a8b4c4',25);
      for(const p of [[dx,pin],[0,top+55]]){
        disc(c,...p,17,ink);disc(c,...p,9,gold);
      }
      const flame=rise(t,34+i*0.93,34.33+i*0.93)*(0.58-0.38*sin(a));
      if(flame){
        c.save();c.globalAlpha*=flame;
        box(c,-51,-244,102,top+244,fade(c,0,-244,0,top,white,gold,red));
        glow(c,0,-219,119,gold);c.restore();
      }
      box(c,-50,top,100,66,steel(c,-50,100));
      for(let j=0;j<3;j++)box(c,-50,top+7+j*10,100,5,ink);
      const plug=-249-2*Y*(1-rise(t,23+i*0.48,26+i*0.48));
      box(c,-16,plug-47,32,61,white);
      for(let j=0;j<5;j++)box(c,-20,plug-38+j*8,40,5,team[i]);
      if(t>27)flare(c,0,-228,43*Math.max(0,cos(a+1.5))*rpm,gold);
      c.restore();
    }
    pose(c,0,42);
    disc(c,0,0,161,ink);ring(c,0,0,153,white,4);
    for(let i=0;i<41;i++){
      const a=PI*(0.78+1.43*i/40);
      line(c,[polar(0,0,a,i%5?129:119),polar(0,0,a,146)],i>31?red:white,4);
    }
    const tip=polar(0,0,PI*(0.78+1.43*rpm),132);
    line(c,[[0,0],tip],red,7);flare(c,...tip,21,red);
    c.restore();
    box(c,-178,309,356,69,ink);
    label(c,0,356,String(Math.round(rpm*10000)).padStart(4,'0')+' RPM',40,rpm>0.79?red:ice);
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('turboranger','after'),-120,-132,240,545);
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*132/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,2.5),smog=rise(t,4,10),crack=gate(t,8,10,14,17);
      b.globalAlpha=enter;
      rooftop(b,X,Y,t);
      if(smog){
        b.save();b.globalAlpha*=smog;
        box(b,-X,-Y,2*X,2*Y,'#101325d9');
        for(let j=0;j<31;j++){
          const x=(frac(noise(j)-t*0.051)-0.5)*(2*X+620);
          glow(b,x,Y*(2*noise(j+33)-1),356,'#75616a',0.48);
        }
        b.restore();
      }
      if(crack)seal(b,t,crack);
      const crank=gate(t,27.5,28.1,28.4,29.7)+gate(t,30.3,30.86,31.34,32.7);
      const spin=rise(t,33.7,41.9),rpm=0.26*crank+spin*(0.94+0.03*sin(31*t));
      const angle=5*rise(t,27,28.6)+9*rise(t,30,31.6)+0.89*Math.max(0,t-33.7)**2;
      if(t>18)engine(b,t,angle,rpm,Y);
      const join=rise(t,14,18),seat=rise(t,18,25);
      const [x,y]=mix(start,[174*(1-join)+rpm*4*cos(t*44),-117+159*join],enter);
      const dim=gate(t,7.6,9,14.3,16.3);
      place(key,x,y,lerp(rect.width/240/k,0.96-0.37*seat,enter),-0.39*(1-seat)+crank*0.43+PI/2*rise(t,33,34.4),1-dim);
      const perch=rise(t,12,17);
      const fx=lerp(-X-65,0,rise(t,1.7,7.7))+(1-perch)*(169*sin(t*1.27));
      const fy=lerp(-214+213*smog+65*sin(t*3.1),y-89,perch);
      fairy(c,fx,fy,t,rise(t,1,3)*(1-rise(t,17.5,20.6)),perch);
      flare(c,x,y,166*gate(t,17.4,18.6,19,20.7),mint);
      spray(c,-277,-233,t-28.4,0.73);spray(c,141,-237,t-31.25,0.98);
      for(let i=0;i<5;i++)spray(c,(i-2)*137,-216,t-34-i*0.93,0.51,team[i]);
      if(t>40){
        const q=rise(t,40,45.6);
        for(let i=0;i<127;i++){
          const a=i*2.4;
          line(c,[polar(0,42,a,134+noise(i)*440),polar(0,42,a,139+q*1270)],i%2?'#ff963882':'#ffecbd64',q*6+0.1);
        }
        glow(c,0,42,813,gold,q);
        box(c,-X,-Y,2*X,2*Y,'rgba(255,226,153,'+rise(t,43,46)+')');
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const layer=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:'#ffe299'},layer);
      layer.animate([{opacity:1},{opacity:1,offset:0.52},{opacity:0}],{duration:990}).finished.then(()=>layer.remove(),()=>layer.remove());
    }
  }

  // The lane centre bends with distance. Paint from the horizon back to the
  // camera, sharing the same projection for kerbs, lamps and the five cars.
  function lane(q,bend,climb){
    return [bend*(1-q)**2,-128+q*506-climb*276*(1-q)**3,48+q*638];
  }
  function track(c,t,travel,bend,climb,fracture){
    const project=(q,u)=>{
      const [x,y,w]=lane(q,bend,climb);
      return [x+w*u,y];
    };
    const offset=frac(travel);
    for(let i=0;i<54;i++){
      const a=((i+offset)/28)**2,b=((i+1+offset)/28)**2;
      if(b>3.55)break;
      const n=i-floor(travel);
      const strip=(l,r,col)=>poly(c,[project(a,l),project(a,r),project(b,r),project(b,l)],col);
      strip(-1,1,n%2?'#34324a':'#39364c');
      for(const s of sides){
        strip(s*0.94,s,n%2?white:red);
        strip(s*0.89,s*0.905,white);
        if(n%3===0)strip(s*0.33,s*0.35,'#f9d5ac');
        if(n%4===0){
          const [x,y]=project(a,s*1.04);
          const h=(a+0.08)*318;
          line(c,[[x,y],[x,y-h],[x-s*h*0.31,y-h]],ink,4+9*a);
          glow(c,x-s*h*0.31,y-h,41*a+4,ice);
        }
        if(fracture&&n%5===0){
          const [x,y]=project(b,s*0.86);
          pose(c,x,y,fracture*b,s*0.41*sin(t*4+i));
          path(c,'M-67 0 L-104 -206 L-41 -141 L-16 -322 L31 -157 L83 -216 L64 0Z',ink,'#ed5b75',6);
          path(c,'M-48 -125 L-4 -99 L-26 -77Z M48 -125 L4 -99 L26 -77Z',red);
          glow(c,0,-88,87,red);c.restore();
        }
      }
      if(n%6===0&&fracture>0.1){
        line(c,[-0.95,-0.44,-0.19,0.25,0.41,0.94].map((u,j)=>project(j%2?a:b,u)),ink,13*a+1);
      }
    }
  }
  function racer(c,x,y,s,id,t,yaw,speed,boost){
    pose(c,x,y,s);
    const paint=team[id],drift=sin(yaw),h=[33,46,28,42,31][id];
    const bounce=3*sin(t*33+id)*speed;
    // Local axes are width, height and wheelbase. Turn before projecting so
    // the visible flank changes sides at the drift apex.
    const point=(u,v,w)=>[u*cos(yaw)+w*drift,0.46*(u*drift-w*cos(yaw))-v+bounce];
    const face=(vertices,col,edge=ink)=>poly(c,vertices.map(p=>point(...p)),col,edge,2);
    const rect=(l,r,lo,hi,w,col)=>face([[l,lo,w],[r,lo,w],[r,hi,w],[l,hi,w]],col);
    c.beginPath();c.ellipse(0,9,107,66,0,0,tau);c.fillStyle='#09092099';c.fill();
    for(const d of sides){
      for(const w of [-59,61]){
        const [a,b]=point(d*68,9,w);
        pose(c,a,b,1,-drift*0.26);
        box(c,-18,-22,36,47,ink);
        for(let j=0;j<5;j++)box(c,-16,-22+frac(j/5+t*speed*2.7)*39,31,4,'#364157');
        if(d*drift>0){
          c.scale(0.72,1);
          disc(c,d*19,0,22,ink);ring(c,d*19,0,16,white,2);
          for(let j=0;j<5;j++)line(c,[[d*19,0],polar(d*19,0,t*speed*27+j*tau/5,14)],'#adc3db',4);
        }
        c.restore();
      }
    }
    face([[-72,26,-91],[-79,25,71],[-61,21,108],[61,21,108],[79,25,71],[72,26,-91]],paint);
    for(const d of sides){
      if(d*drift>0){
        face([[d*72,0,-91],[d*79,0,71],[d*79,26,71],[d*72,26,-91]],paint);
        face([[d*72,26,-51],[d*53,h+26,-15],[d*50,h+26,42],[d*68,26,80]],'#14233e');
      }
      line(c,[point(d*64,27,50),point(d*49,23,103)],white,7);
    }
    face([[-67,26,-56],[67,26,-56],[55,h+26,-14],[-55,h+26,-14]],'#193454');
    face([[-55,h+26,-14],[55,h+26,-14],[51,h+26,43],[-51,h+26,43]],paint);
    face([[-38,h+27,-14],[-16,h+27,-14],[-16,h+27,43],[-38,h+27,43]],white);
    rect(-72,72,-9,26,-91,paint);
    rect(-69,69,-8,0,-92,ink);rect(-21,21,2,19,-92,white);
    const plate=point(0,5,-92);label(c,...plate,'0'+(id+1),15,ink);
    for(const d of sides){
      const exhaust=point(d*46,-9,-98);
      const len=(34+noise(floor(t*28)+id)*61)*speed*(1+boost*1.8);
      pose(c,...exhaust,1,yaw);
      poly(c,[[-12,0],[4,len],[13,0]],boost?gold:ice);
      glow(c,0,5,29+len/4,boost?red:ice);c.restore();
      rect(d*24,d*66,6,21,-93,red);
      line(c,[point(d*29,14,-94),point(d*61,14,-94)],white,4);
      glow(c,...point(d*44,14,-94),29,red,0.66);
      line(c,[point(d*42,26,-73),point(d*42,48,-73)],ink,6);
    }
    face([[-90,49,-87],[90,49,-87],[88,49,-65],[-88,49,-65]],paint);
    c.restore();
  }
  const cargo=vector=>vector(root.SentaiRobot.render([10],{cradle:false}),-200,-164,400,560);
  function trail({pieces,duration}){
    const {X,Y,shoot,place,vector}=theatre(),plate=cargo(vector);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const start=rise(t,4.7,9),climb=gate(t,18,23,28,32);
      const loop=rise(t,31,39),drift=gate(t,31,34,37,40);
      const turbo=rise(t,41,47),launch=rise(t,48,53.8);
      const speed=start*(0.69+0.28*turbo);
      const travel=10*Math.max(t-5,0)*start+19*Math.max(t-42,0)*turbo;
      const bend=219*sin(t*0.89)*start+drift*244;
      const roll=0.13*sin(t*1.3)*start*(1-launch)+climb*1.31+loop*tau;
      const extent=Math.hypot(X,Y)+32;
      pose(b,0,0,1,roll);
      city(b,extent,extent,t*4);
      track(b,t,travel,bend,climb,gate(t,9.5,12,27,31));
      if(t<7){
        for(let j=0;j<5;j++){
          const dx=(j-2)*91,dy=-219-rise(t,4.8,7)*extent;
          box(b,dx-43,dy-51,86,102,ink);
          const col=t>4.7?mint:t>j*0.69+0.5?red:'#343243';
          disc(b,dx,dy,27,col);glow(b,dx,dy,50,col);
        }
      }
      if(drift){
        // Crane above the cloverleaf. The camera follows the outside lane
        // while the rear tyres slide across the dashed inner lane.
        b.save();b.globalAlpha*=drift;
        disc(b,0,0,493,ink);
        ring(b,0,0,306,'#393852',348);
        disc(b,0,0,121,'#31354d');
        for(let i=0;i<72;i++){
          const a=i*tau/72;
          for(const radius of [138,477]){
            line(b,[polar(0,0,a,radius),polar(0,0,a+tau/72,radius)],i%2?white:red,11);
          }
          const dash=a+loop*tau*2;
          line(b,[polar(0,0,dash,303),polar(0,0,dash+0.052,303)],white,4);
        }
        for(let j=0;j<15;j++){
          const a=j*tau/15+t*0.39;
          const [x,y]=polar(0,0,a,421);
          pose(b,x,y,drift,a);
          path(b,'M-21 -18 L0 6 L21 -18 V0 L0 27 L-21 0Z',gold);b.restore();
        }
        b.restore();
      }
      const swaps=[10.8,17.3,25.6,36.7];
      const positions=Array.from({length:5},(_,i)=>{
        const focus=gate(t,i?swaps[i-1]-3:0,i?swaps[i-1]:0.9,i===4?54:swaps[i]+1,i===4?56:swaps[i]+3.2);
        const q=0.43+0.11*cos(t*0.8+i*2.1)+0.27*focus;
        const [x,y,w]=lane(q,bend,climb);
        const side=i%2?1:-1;
        const laneX=lerp([0,-211,211,-125,125][i],x+side*w*(0.39+0.23*sin(t*0.84+i)*start),start);
        const laneY=lerp([223,284,284,81,81][i],y,start);
        const gone=i===4?launch:rise(t,swaps[i]+1.7,swaps[i]+4.5);
        const wait=i<2?0:start*(1-rise(t,swaps[i-1]-6.1,swaps[i-1]-2.31));
        const bendPoint=polar(0,0,1.41+side*0.49+0.29*sin(t*2+i),i%2?371:228);
        return {x:lerp(laneX,bendPoint[0],drift),y:lerp(laneY,bendPoint[1],drift)+(gone-wait)*(extent+517),s:0.58+q*0.54,i};
      });
      const holder=swaps.filter(mark=>t>mark+1.52).length;
      const from=positions[holder],to=positions[Math.min(4,holder+1)];
      const f=holder<4?phase(t,swaps[holder],swaps[holder]+1.52):0;
      for(const p of [...positions].sort((a,b)=>a.y-b.y)){
        const yaw=0.19*sin(t*1.35+p.i)*start+drift*0.96;
        racer(b,p.x,p.y,p.s,p.i,t,yaw,speed,p.i===4?turbo:0);
        if(drift||turbo)for(let j=0;j<16;j++){
          const v=frac(t*1.41+noise(j));
          glow(b,p.x+sin(j)*91-v*drift*175,p.y+v*202,41+64*v,white,0.16*(1-v)*(drift+turbo));
        }
      }
      // Each handoff is an actual arc between the two moving roof racks.
      const x=lerp(lerp(from.x,to.x,f),0,launch);
      const carY=lerp(from.y,to.y,f)-91-launch*(extent+517);
      const y=lerp(carY,-154,launch)-sin(PI*f)*219-396*launch*(1-launch);
      const px=x*cos(roll)-y*sin(roll),py=x*sin(roll)+y*cos(roll);
      place(plate,px,py,1.17+sin(f*PI)*0.68+launch*1.02,roll+f*tau+launch*tau);
      glow(b,x,y,108,gold,0.91);
      for(const d of sides){
        const w=54+sin(f*PI)*24+launch*43;
        line(b,[[x+d*w,y-23],[x+d*(w+10),y],[x+d*w,y+23]],white,4);
      }
      // The tarmac ends beneath the overdriven car.
      if(launch){
        const edge=lerp(-176,extent*1.5,launch);
        b.save();b.beginPath();b.rect(-extent,-extent,extent*2,extent+edge);b.clip();
        city(b,extent,extent,t);b.restore();
        line(b,[[-extent,edge],[extent,edge]],gold,7);
      }
      for(let j=0;j<4;j++)spray(b,positions[j].x,positions[j].y-64,t-swaps[j],0.63);
      if(t>44)for(let j=0;j<6;j++)spray(b,from.x,from.y+48,t-45-j*0.74,0.76,red);
      b.restore();
      if(start)for(let j=0;j<58;j++){
        const a=j*2.4,q=frac(noise(j)-travel*0.18);
        line(c,[polar(0,0,a,388+q*extent),polar(0,0,a,388+q*extent+198*speed)],'#ffffff71',1+j%3);
      }
      if(t<1.6)box(c,-X,-Y,2*X,2*Y,'rgba(255,226,153,'+(1-rise(t,0,1.6))+')');
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  // The same curve grows from the broken asphalt and carries the plate.
  function roadPoint(q,t){
    return [-529+q*1058,212-96*sin(PI*q)-76*sin(2*PI*q+t*0.44)];
  }
  function roots(c,t,q){
    for(let j=0;j<9;j++){
      const pts=[];
      for(let i=0;i<=68;i++){
        const u=q*i/68,[x,y]=roadPoint(u,t);
        pts.push([x,y+42+28*sin(j+u*13)+i*0.49*cos(j*2+u*19)]);
      }
      line(c,pts,'#08252c',27);
      line(c,pts,j%2?'#5e482b':'#a06e35',20);
      line(c,pts,'#88bd53',5);
      if(j%2===0)for(let i=0;i<68;i+=6)leaf(c,...pts[i],q*0.64,0.41*j+i+0.16*cos(t*4+i));
      glow(c,...pts[68],43,mint,1-q*0.79);
    }
    const top=Array.from({length:91},(_,i)=>roadPoint(q*i/90,t));
    line(c,top,'#164438',27);line(c,top,'#95cc56',15);
    for(let j=1;j<90;j+=4)line(c,[top[j],top[j+1]],white,4);
  }
  function forest(c,X,Y,t,growth){
    if(!growth)return;
    for(const side of sides)for(let j=0;j<7;j++){
      const x=side*(369+j*114+27*sin(j*9)),y=372+noise(j+3)*207;
      const q=rise(growth,0.05*j,0.61+0.06*j);
      if(!q)continue;
      pose(c,x,y,q,side*0.13);
      const h=619+noise(j+7)*679;
      const wood=fade(c,-74,0,78,0,'#092e31','#447546','#122f32');
      poly(c,[[-75,0],[-16,-h],[17,-h],[73,0]],wood);
      for(let k=0;k<9;k++){
        const d=k%2?1:-1,dy=-h*(0.44+k*0.07);
        const ex=d*(90+noise(k)*124);
        line(c,[[0,dy],[ex*0.6,dy-47],[ex,dy-139]],'#204a36',17);
        for(let i=0;i<12;i++){
          const p=polar(ex,dy-126,i*2.4+t*0.018,noise(i)*77);
          disc(c,...p,33+noise(i+k)*35,['#0e6150','#319753','#5fb94d','#a9d953'][i%4]);
          if(i%3===0)leaf(c,...p,0.88,i+t*0.09);
        }
      }
      c.restore();
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,vector,shoot}=theatre();
    const plate=cargo(vector),body=vector(root.SentaiRobot.render(9),-200,-164,400,560);
    await shoot(48000,(b,c,t)=>{
      const fadeOut=rise(t,44,48),show=1-fadeOut;
      b.globalAlpha=c.globalAlpha=show;
      const growth=rise(t,28.4,38.3),run=phase(t,16.8,27.6);
      const arrive=rise(t,25.1,30.1),snap=rise(t,31.8,32.64);
      city(b,X,Y,t,0);
      if(growth){
        b.save();b.globalAlpha*=growth;city(b,X,Y,t,1);b.restore();
      }
      forest(b,X,Y,t,growth);
      for(const d of sides){
        pose(b,d*(367+growth*X),0);b.scale(d,1);
        path(b,'M-52 -86 H1800 V818 L86 677 L40 96 L-18 23 L61 -22Z','#18182d','#87879c',4);
        box(b,-53,-106,1668,24,'#696189');
        for(let j=0;j<9;j++)box(b,-36+j*47,-101,27,11,gold);
        for(let i=0;i<6;i++){
          const q=frac(noise(i)+t*0.23);
          box(b,-51-149*q,-57+q*q*911,13+i*3,25,'#242138');
        }
        b.restore();
      }
      const extend=rise(t,10,17.8);
      const race=gate(t,16.2,19.1,24.3,27.5);
      if(race){
        for(let j=0;j<84;j++){
          const x0=2*X*(frac(noise(j)-t*0.83)-0.5);
          const y0=Y*(noise(j+19)*2-1);
          line(b,[[x0,y0],[x0+164*race,y0]],'#b7ffcf9c',2);
        }
      }
      if(extend)roots(b,t,extend);
      if(t>6)for(let j=0;j<139;j++){
        const q=frac(t*0.37+noise(j)),x=(noise(j+52)-0.5)*X*2;
        glow(c,x,Y*(1-2*q),8+noise(j+5)*18,mint,gate(t,6,11,36,42));
      }
      const z=lerp(1.14,m.a/k,fadeOut);
      const targetX=lerp(49,(m.e+200*m.a)/k-X,fadeOut);
      const targetY=lerp(-146,(m.f+164*m.d)/k-Y,fadeOut);
      if(arrive){
        b.save();b.globalAlpha*=arrive;
        const deck=targetY+z*372;
        box(b,-X,deck,X*2,Y,fade(b,0,deck,0,deck+221,'#329644','#134f39','#092335'));
        for(let j=0;j<41;j++)leaf(b,noise(j)*2*X-X,deck+11,0.75,PI+0.47*sin(t+j));
        b.restore();
      }
      place(body,targetX+(X+369)*(1-arrive),targetY,z,0,show*arrive);
      const catchUp=rise(t,9.2,15.8);
      const [rx,ry]=roadPoint(0.26+0.57*run,t);
      const align=rise(t,26,30.7);
      const stall=rise(t,0,3.8);
      const px=lerp(lerp(93*sin(t*0.81)-164*stall,rx,catchUp),targetX,align);
      const py=lerp(lerp(-154+342*stall+18*sin(t*2),ry-69,catchUp),targetY-147*(1-snap),align)-142*sin(align*PI);
      const angle=lerp(1.64*stall+0.12*sin(3*t),-0.29*cos(2*PI*(0.26+run*0.57)+t*0.44),catchUp)*(1-align)+align*tau;
      place(plate,px,py,lerp(2.19-catchUp*0.72,z,snap),angle,show);
      glow(b,px,py,166,mint,gate(t,8,12,32,34));
      if(t<4)for(let j=0;j<3;j++)spray(c,px,py+51,t-0.31-j*0.86,0.49,red);
      const free=rise(t,10,14);
      const fx=lerp(X+87,px+25*sin(t*3),rise(t,2.2,5.7));
      const fy=py+74+12*cos(t*4);
      const perch=rise(t,39.3,43.7);
      const scoutX=lerp(fx,lerp(202+73*cos(t*1.8),237,perch),free);
      const scoutY=lerp(fy,lerp(-27+131*sin(t*2.04),126,perch),free);
      if(run>0&&run<1){
        for(let j=0;j<38;j++){
          const q=frac(t*1.72+noise(j));
          leaf(c,px-319*q,py+37-167*sin(q*PI)*noise(j+41),0.41*(1-q),q*8);
        }
      }
      for(let i=0;i<5;i++){
        const q=phase(t,32.5+i*0.23,35.4+i*0.23);
        if(q>0&&q<1){
          pose(c,px,py);c.scale(1,1-0.67*q);
          c.globalAlpha*=1-q;ring(c,0,0,q*1246,team[i],12);c.restore();
        }
        spray(c,px+(i-2)*24,py,t-32.6-i*0.107,0.87,team[i]);
      }
      if(t>33){
        const f=rise(t,33,39);
        for(let i=0;i<4;i++){
          const side=i%2?1:-1;
          const p=Array.from({length:32},(_,j)=>[
            side*(155+f*(j*(i<2?10:4)+21*sin(j*0.45))),267-j*21*f
          ]);
          line(b,p,'#328c54',16);
          for(let j=7;j<31;j+=3)leaf(b,...p[j],f,j+side);
        }
        const stem=rise(t,36.7,41.8);
        line(b,[[315,303],[301,266-66*stem],[198,261-102*stem]],'#305b32',9*stem+0.1);
        leaf(b,198,261-102*stem,1.65*stem,-0.14);
      }
      fairy(c,scoutX,scoutY,t,0.72+0.17*sin(t*3)*(1-perch),perch);
      // Two distant, unmarked tracks beyond the five-car finish.
      if(t>34&&t<40)for(const d of sides){
        const q=phase(t,34.4+d*0.21,39.7);
        const x0=lerp(-X-88,X+88,q);
        flare(c,x0,-313+d*21,13*sin(PI*q),white);
      }
      if(t>36)for(let j=0;j<13;j++){
        const x=lerp(-X-50,X+50,phase(t,35+j*0.29,42+j*0.29));
        const y=-298+59*sin(j*5)+28*sin(t*2+j);
        line(c,[[x-17,y-13*sin(t*8+j)],[x,y],[x+17,y-13*sin(t*8+j)]],ink,4);
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:54000,wake:false,trail,land};
  themes.turboranger={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
