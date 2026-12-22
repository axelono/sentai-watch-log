// Changeman · Fault Command. The two halves of the base share one fault line.
(function (root) {
  'use strict';
  const { themes, lerp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff';
  const { tau, phase, rise, gate, noise, mix, space, polar, theatre, model:M, pose, box, label, ring, line, poly, disc, fade, glow } = root.SentaiKeyTurnKit.canvas;
  function star(c, x, y, r, colour) {
    glow(c,x,y,r*1.6,colour,0.82);
    poly(c, [[x-r,y],[x-r*0.1,y-r*0.1],[x,y-r*1.4],[x+r*0.1,y-r*0.1],
      [x+r,y],[x+r*0.1,y+r*0.1],[x,y+r*1.4],[x-r*0.1,y+r*0.1]],white);
  }

  const sides = [-1,1], fire='#ff5426', sun='#ffb548', frost='#7ce2ff', rose='#ff6db0', voidInk='#090e22';
  const {sin,cos,PI,abs}=Math;
  const frac=n=>n-Math.floor(n);
  const path=(c,d,fill,stroke,width=2)=>{
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  };
  function burst(c,x,y,t,size,col=sun){
    if(t<0||t>2.2)return;
    pose(c,x,y,size/100); c.globalAlpha*=1-rise(t,0.88,2.2);
    for(let j=0;j<16;j++){
      const p=polar(0,-38*t,j*2.4,(16+noise(j)*53)*rise(t,0,0.8));
      disc(c,...p,(22+noise(j+5)*27)*rise(t,0,0.32),t<0.24?sun:'#271d30');
      glow(c,...p,66,col,1-rise(t,0.12,1.19));
    }
    for(let j=0;j<44;j++){
      const speed=50+noise(j)*260;
      const p=polar(0,104*t*t,j*2.4,speed*t);
      line(c,[p,polar(...p,j*2.4,18/(1+t*4))],j%3?gold:voidInk,1+noise(j)*6);
    }
    if(t<0.7){
      ring(c,0,0,212*t,col,5*(1-t/0.7));
      star(c,0,0,180*(1-t/0.7),col);
    }
    c.restore();
  }
  function wing(c,t,col,far) {
    const a=sin(t*5+(far?0.66:0));
    pose(c,-12,-12,far?0.85:1,a*0.62+(far?0.4:0));
    for(let k=0;k<2;k++)for(let i=0;i<10;i++){
      pose(c,-i*6,-i*7,1,-0.82+i*0.138+cos(t*5)*0.12);
      const r=(1-k*0.45)*(130+i*7);
      poly(c,[[8,6],[-r*0.56,-29],[-r,-34+cos(t*5+i*0.1)*16],[-r*0.67,-10],[-25,17]],
        fade(c,0,0,-r,0,voidInk,col,far?col:white),voidInk,2);
      line(c,[[-14,1],[-r*0.72,-18]],'#ffffff96',2); c.restore();
    }
    path(c,'M8 3 Q-16 -117 -94 -99 L-51 -67 L-72 -71 L-34 -29 L-50 -35 Z',col,white);
    c.restore();
  }
  function beast(c,id,x,y,s,t,tilt=0) {
    if(s<=0.005)return;
    const horse=id===2, bird=id===4, col=['', '#9d83ca',frost,white,rose][id];
    pose(c,x,y,s,tilt);
    glow(c,0,0,178,col,0.54);
    if(id===3){
      // Sea guardian with split fins, swept hair and a trident.
      pose(c,-4,28,1,sin(t*4)*0.27);
      path(c,'M-23 -10 Q-60 33 -112 24 Q-181 9 -180 86 Q-213 41 -260 69 Q-223 75 -206 110 L-233 162 Q-169 143 -176 96 Q-177 35 -116 68 Q-26 123 22 -9Z',fade(c,0,0,-200,0,white,frost,'#1269ad'),white);
      for(let i=0;i<7;i++)line(c,[[-42-i*14,62+10*cos(i*0.7)],[-27-i*14,35]],'#297fa3',3);
      c.restore();
      path(c,'M6 -112 Q-60 -116 -74 -69 T-178 -47 Q-118 15 -55 -22 L-79 3 L9 -18Z','#307fc2',white);
      path(c,'M-20 30 L-34 -40 L-10 -65 L-16 -93 L10 -113 L33 -95 L24 -68 L10 -60 L39 -36 L19 32Z',voidInk,frost,4);
      path(c,'M-24 -90 L-36 -122 L6 -102 L36 -122 L29 -86 L3 -78Z M-33 -47 L14 -20 L36 -40 L17 7 L-24 -6Z',white,frost);
      line(c,[[-22,-37],[-72,10],[-136,-5]],white,11);
      line(c,[[16,-38],[55,-17],[97,-62]],frost,14);
      pose(c,97,-62,1,0.33+sin(t*3)*0.16);
      line(c,[[0,153],[0,-144]],gold,6);
      line(c,[[-24,-125],[-21,-88],[0,-66],[21,-88],[24,-125]],gold,6);
      star(c,0,-144,27,frost);c.restore();c.restore();return;
    }
    wing(c,t,col,true);
    for(let i=0;i<(bird?8:4);i++){
      const end=[-244-48*cos(i*2),sin(t*5+i*0.46)*57+i*(bird?14:4)];
      poly(c,[[-36,-18],[-158,-24+8*i],end,[-144,4+i*8],[-42,16]],col,white);
    }
    if(!bird)for(let i=0;i<4;i++){
      const front=i>1;
      pose(c,front?36:-56,5,1,horse?0.8*sin(t*9+i*2):0.07*sin(t*6+i));
      path(c,'M-16 0 L-21 45 L-8 82 L-10 102 L20 94 L5 81 L-1 43 L14 0Z',voidInk,col,4);
      path(c,'M-11 80 L14 84 L25 100 L-8 103Z',gold,white);
      c.restore();
    }
    path(c,'M-111 -17 Q-71 -44 29 -35 L69 -85 L96 -53 L61 14 Q24 57 -51 22Z',fade(c,0,-55,0,42,col,voidInk),col,4);
    if(horse){
      path(c,'M83 -89 L56 -125 L58 -93 L-43 -42 L12 -47 L-3 -22 L63 -39Z','#2d6ed6',frost);
      path(c,'M38 -38 L77 -117 L87 -91 L116 -78 L150 -30 L132 -20 L91 -38 L58 8Z',frost,white,4);
      line(c,[[93,-70],[111,-65]],voidInk,6);
    } else {
      path(c,'M42 -16 L14 -57 L52 -51 L15 -103 L85 -78 L60 -112 L119 -74 L129 -47 L82 -19 L51 4Z',bird?rose:white,col,3);
      path(c,'M108 -60 Q161 -63 144 -17 L130 -35 L94 -32Z',gold,voidInk,3);
      path(c,'M75 -69 L108 -58 L99 -49Z',voidInk);
      disc(c,97,-57,4,fire);
    }
    wing(c,t,col,false);c.restore();
  }

  // Sample the same articulated spine around the lock and along the return beam.
  function dragon(c,curve,t,size,roar,layer=0){
    for(let i=64;i>=0;i--){
      const p=i/64, [x,y]=curve(p), [a,b]=curve(p-0.002);
      if(layer && (sin(p*12)>0?1:-1)!==layer)continue;
      pose(c,x,y,size*(1-p*0.77),Math.atan2(b-y,a-x));
      if(i){
        // A continuous backbone underneath the overlapping scales, even at full stretch.
        const next=curve(p-1/64);
        const length=Math.hypot(next[0]-x,next[1]-y)/size/(1-p*0.77);
        box(c,0,-19,length+2,38,'#ae172a');
        line(c,[[0,-12],[length,-12]],gold,4);
        path(c,'M-24 -21 L-52 -69 L11 -25Z',gold,fire,3);
        path(c,'M-31 -40 L18 -31 L33 0 L12 32 L-33 36 L-10 0Z','#ac162d',voidInk,3);
        path(c,'M-24 -36 L18 -30 L-6 -16 L8 -1 L-17 -11Z','#ff6037',gold);
        path(c,'M-19 17 L23 10 L10 32 L-27 33Z',gold,'#79323b');
      } else {
        glow(c,33,0,181,fire);
        for(let j=0;j<5;j++){
          const y0=-96+j*32;
          poly(c,[[-8,-42],[-142-16*sin(t*7+j),y0-36],[-52,y0+20],[11,27]],j%2?fire:gold,voidInk);
        }
        pose(c,7,11,1,roar*0.68);
        path(c,'M-52 2 L109 13 L94 39 L-21 54Z','#ac162d',gold,4);
        path(c,'M48 10 L56 -14 L64 10 L84 -27 L91 15Z',white);c.restore();
        path(c,'M-64 -1 L-78 -70 L3 -40 L56 -45 L64 -28 L118 -28 L131 -5 L101 10 L36 4 L-10 43Z','#db2434',gold,4);
        path(c,'M-4 -36 L-92 -128 L-32 -91 L-41 -121 L34 -35Z',gold,white);
        path(c,'M-32 -42 L54 -22 L41 -5 L12 -9Z',voidInk);
        path(c,'M8 -30 L44 -21 L32 -14Z',white);
        path(c,'M46 4 L56 27 L64 4 L81 6 L86 20 L99 8 L108 35 L116 3Z',white);
        disc(c,109,-17,5,voidInk); glow(c,28,-21,28,sun);
        for(const s of sides){
          const y1=57*sin(t*6+s);
          path(c,'M109 -8 Q63 '+(s*74)+' -44 '+(s*75)+' T-215 '+y1,null,gold,4);
        }
      }
      c.restore();
    }
  }
  function launcher(c,t,open,angle){
    const steel=fade(c,-285,-210,185,203,'#abc3c1','#374955','#131923','#576a74');
    for(const s of sides){
      pose(c,s*open*525,0);c.scale(s,1);
      path(c,'M0 -312 H190 L296 -206 V273 L220 349 H0Z',steel,voidInk,9);
      path(c,'M0 -281 H173 L256 -201 V238 L190 306 H0Z','#101b25','#84928f',4);
      for(let j=0;j<9;j++){
        box(c,266,-162+j*41,52,27,'#161925');
        box(c,272,-160+j*41,42,8,'#84928f');
        if(j%3===0)glow(c,296,-153+j*41,39,fire,0.6+0.38*sin(t*8));
      }
      for(let j=0;j<6;j++)poly(c,[[4+j*30,267],[21+j*30,267],[39+j*30,243],[22+j*30,243]],gold);
      c.restore();
    }
    if(open<1){
      pose(c,0,0,1,angle);c.globalAlpha*=1-open;
      disc(c,0,0,237,steel);disc(c,0,0,205,voidInk);
      ring(c,0,0,195,t<34?fire:frost,4);
      for(let i=0;i<48;i++){
        const a=i*PI/24;
        line(c,[polar(0,0,a,209),polar(0,0,a,231)],i%4?voidInk:gold,7);
      }
      c.restore();
    }
  }
  function payload({vector,place}){
    const hubs=sides.map(s=>{
      const g=vector(root.SentaiRobot.render([6],{cradle:false}),-22,-22,44,44);
      const svg=g.firstElementChild;
      svg.setAttribute('viewBox',(178+s*72)+' 116 44 44');
      svg.setAttribute('overflow','hidden');
      return g;
    });
    return (s,...args)=>place(hubs[s<0?0:1],...args);
  }

  const {mats,block,plate,lathe,join,move,draw,lamps}=M;
  const {max,min}=Math, series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const once=f=>{let cache;return ()=>cache??=f();};
  const mint='#5cffbc', crimson='#ff274b', cyan='#52dfff';
  const spectrum=[fire,'#b793ff',cyan,white,rose];
  const steel=mats.metal('#728aa1'), obsidian=mats.metal('#33253e'), red=mats.paint('#c72d46');
  const brass=mats.metal('#ffad47'), enamel=mats.paint('#ddedec'), glass=mats.metal('#2260a2');
  const hot=mats.glow(crimson), port=mats.glow(mint), dark=mats.paint('#17223b');
  const at=(m,x,y,z,a=0,b=0,r=0)=>move(m,{at:[x,y,z],turn:[a,b,r]});
  const brick=(x,y,z,w,h,d,m,b=0)=>at(block(w,h,d,m,{bevel:b}),x,y,z);
  const cam=(eye,aim,f=801)=>space.aim(eye,aim,0,{f,near:9});
  const light=(power=0)=>lamps({amb:0.48,sun:{dir:[-0.5,0.76,-0.58],col:'#ffebc9',power:1.38},
    sky:'#9dbce7',ground:power>0.1?mint:'#8b5663',points:[{at:[0,172,-100],col:mint,power:power*3,reach:710}]});
  function alpha(c,a,fn){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);fn();c.restore();
  }
  function flash(c,X,Y,u,col=white){alpha(c,u,()=>box(c,-X,-Y,2*X,2*Y,col));}
  function beacon(c,P,q,r,col,a=1){
    const p=P.proj(q);
    if(p)glow(c,p[0],p[1],min(700,r*P.f/p[2]),col,a);
  }
  const fighter=once(()=>join(
    at(lathe([[0,-201],[17,-92],[28,-45],[28,73],[20,111],[0,111]],10,steel),0,0,0,PI/2),
    at(lathe([[0,-74],[19,-25],[18,10],[0,36]],9,glass),0,19,0,PI/2),
    ...sides.flatMap(s=>[
      at(plate([[0,-92],[135*s,60],[134*s,83],[0,64]],9,enamel),0,0,0,PI/2),
      at(plate([[68*s,-9],[86*s,12],[86*s,72],[68*s,71]],3,red),0,6,0,PI/2),
      brick(130*s,0,59,8,11,98,dark),brick(130*s,0,9,9,10,12,hot),
      at(plate([[-40,0],[22,62],[48,63],[27,0]],8,red),24*s,10,73,0,-PI/2,-s*0.27),
      at(lathe([[0,-78],[17,-68],[18,60],[13,81],[0,81]],9,dark),24*s,-3,38,PI/2),
      brick(24*s,-3,120,19,18,5,port)])));
  const tower=once(()=>join(brick(0,87,0,74,174,76,steel,6),brick(0,180,0,156,22,150,dark),
    brick(0,216,0,134,52,132,glass,6),brick(0,246,0,170,13,170,enamel),
    ...series(6,i=>brick(-65+26*i,215,-66,6,54,7,dark)),
    brick(-44,294,0,6,104,6,dark),brick(-44,346,0,9,11,9,hot),
    at(lathe([[0,0],[18,5],[22,17],[16,28],[0,35]],10,enamel),28,253,0)));

  const hangar=once(()=>join(brick(0,63,0,349,126,272,steel,18),
    brick(0,54,-135,290,108,12,dark),brick(0,49,-142,278,94,6,obsidian),
    ...series(5,j=>brick(0,10+j*18,-146,278,3,4,steel)),
    ...sides.map(s=>brick(157*s,65,-137,11,122,6,brass))));
  // Invasion spindle. Two contrary windings turn around a stationary crown.
  const bit=once(()=>join(lathe([[0,0],[122,296],[136,335],[0,335]],16,obsidian),
    ...series(38,j=>{
      const u=j/38,a=u*tau*2.4,r=8+119*u;
      return at(block(18+u*29,13,14+u*47,j%5?steel:hot),r*cos(a),18+u*295,r*sin(a),0.29,-a,-0.3);
    })));
  const citadel=once(()=>join(
    lathe([[0,281],[152,325],[206,368],[159,452],[169,556],[102,693],[0,740]],12,obsidian),
    ...[331,381,518,612].map((y,i)=>at(lathe([[0,0],[i===1?211:178,0],[i===1?209:175,14],[0,14]],12,i%2?hot:brass),0,y,0)),
    ...series(8,i=>{
      const fin=join(at(plate([[147,430],[341,254],[303,609],[183,776],[165,558]],48,dark,{bevel:8}),0,0,0),
        at(plate([[206,463],[311,344],[259,575]],52,red),0,0,0),
        brick(215,596,0,22,118,56,brass),brick(246,497,0,16,67,57,hot));
      return at(fin,0,0,0,0,i*PI/4);
    }),at(M.ball(77,hot),0,710,0)));
  function invasion(c,P,t,y,L,s=1){
    const place={at:[0,y,0],scale:s};
    draw(c,P,bit(),{...place,turn:[0,t*5,0]},L);
    draw(c,P,citadel(),{...place,turn:[0,-t*0.32,0]},L);
    beacon(c,P,[0,y+s*740,0],194*s,crimson);
    beacon(c,P,[0,y+32*s,0],85*s,fire);
  }
  function sortie(c,P,L,q,roll,yaw,pitch,s=1){
    const R=M.turn(pitch,yaw,roll);
    draw(c,P,fighter(),{at:q,R,scale:s},L);
    for(const d of sides){
      const point=z=>M.vec.add(q,M.vec.app(R,[24*d,-3,z]),s);
      space.seg(c,P,point(120),point(431),'#63cdff65',11*s);
      space.seg(c,P,point(120),point(253),white,4*s);
      beacon(c,P,point(128),66*s,frost);
    }
  }

  function sky(c,P,X,Y,t,day){
    const h=max(-Y,min(Y,P.horizon));
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,h+80,'#101638','#403969','#e25b52','#ffcc83'));
    alpha(c,day,()=>box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,h+80,'#081e55','#166cc1','#89e7ff','#fff8c8')));
    const sunX=254+167*sin(P.yaw);
    glow(c,sunX,h-175,359,gold,0.84);disc(c,sunX,h-175,73,'#ffffcd');
    for(let j=0;j<39;j++){
      const u=frac(noise(j)+0.005*t+0.12*P.yaw),x=(2*u-1)*(X+280),y=h-75-510*noise(j+70);
      poly(c,[[x-197,y],[x-38,y-7],[x+16,y-19],[x+48,y-8],[x+229,y]],'#fff2df32');
    }
    for(let j=0;j<3;j++){
      const ridge=series(81,i=>{
        const u=i/80*2-1;
        return [u*X,h+28*j-96+46*sin(u*12+j+P.yaw*7)-54*noise(j*93+i)-21*cos(u*25+j)];
      });
      poly(c,[[X,Y],[-X,Y],...ridge],['#86628b','#423f6d','#212f51'][j]);
      for(let i=1;i<81;i++){
        const a=ridge[i-1],b=ridge[i],foot=[b[0]+53,h+30];
        poly(c,[a,b,foot],a[1]>b[1]?'#ffecce28':'#1d123a33');
        if(j===0)poly(c,[a,b,mix(b,foot,0.21),mix(a,foot,0.12)],'#fbdbec77');
      }
    }
  }
  // A matching pair of broken edges. The markings stay painted on their own half.
  function base(c,P,X,Y,t,gap,day=0){
    sky(c,P,X,Y,t,day);
    const L=light(gap/1550);
    for(const s of sides){
      const pt=(x,z,y=0)=>[s*(gap+x),y,z];
      const rect=(x,z,w,l,col,y=0)=>space.face(c,P,[pt(x,z,y),pt(x+w,z,y),pt(x+w,z+l,y),pt(x,z+l,y)],col);
      const lip=i=>pt(s*(noise(i)*74-37),i*205-4100);
      rect(42,-4200,11000,12000,'#363449');
      alpha(c,day,()=>rect(42,-4200,11000,12000,'#406459'));
      rect(42,-4200,458,12000,'#444757');
      for(let j=0;j<54;j++){
        const z=j*205-4100,p=lip(j),q=lip(j+1);
        space.face(c,P,[p,q,pt(116,z+205),pt(116,z)],'#444757');
        if(gap>0){
          const bottom=v=>[v[0],-760,v[2]];
          space.face(c,P,[p,q,bottom(q),bottom(p)],j%2?'#1c3847':'#1d273f');
          for(let k=0;k<4;k++)space.seg(c,P,[p[0],-k*82,p[2]],[q[0],-k*82,q[2]],k?'#367477':mint,5);
        }
        rect(95,z,8,107,'#fee297');rect(456,z,11,205,white);
        if(j%6===0)for(let k=0;k<5;k++)rect(160+k*50,z,30,99,'#cfd5da');
        rect(480,z,14,21,cyan);beacon(c,P,pt(487,z,5),22,cyan,0.77);
        if(j%2===0)rect(118,z,338,4,'#282939');
      }
      for(let i=4;i>=0;i--){
        const p=pt(i===1?690:938,487*i-310);
        draw(c,P,i===1?tower():hangar(),{at:p},L);
      }
      // The runway lights peel apart with the lips of the fissure.
      if(gap>1)for(let i=0;i<33;i++){
        const q=pt(70,1950-i*121,0);
        beacon(c,P,q,108,mint,min(0.48,gap/420));
      }
    }
    return L;
  }
  // Stone chips have a visible bright fracture and a dark underside.
  function rubble(c,X,Y,t,u,col=mint){
    if(!u)return;
    alpha(c,u,()=>{
      for(let i=0;i<135;i++){
        const v=frac(t*(0.23+0.32*noise(i))+noise(i+86)),r=2+19*noise(i+54)**4;
        const x=(noise(i*4)-0.5)*X*(0.5+2*v),y=Y*(1-2.25*v);
        pose(c,x,y,r,12*v+i);
        poly(c,[[-1,0],[0,-1],[0.7,-0.4],[1,0.8],[-0.7,0.6]],i%4?'#211831':col);
        poly(c,[[-1,0],[0,-1],[0,0.1]],col);c.restore();
      }
    });
  }
  function fracture(c,x,y,r,u,t){
    for(let i=0;i<5;i++){
      const a=i*tau/5-1.68;
      const pts=series(23,k=>polar(x,y,a+0.27*(noise(k+i*25)-0.5),k*r*u/22));
      line(c,pts,voidInk,19*u);line(c,pts,spectrum[i],8*u);
      line(c,pts,white,2*u);glow(c,...pts[22],u*(65+14*sin(t*18)),spectrum[i]);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(), box0=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('changeman','after'),-120,-126,240,545);
    const start=[(box0.left+box0.width/2)/k-X,(box0.top+box0.height*126/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,1.4),lock=rise(t,4,5.2),alarm=rise(t,6,8);
      const quake=gate(t,24.3,24.6,25,26.5)+gate(t,36,40,42,45);
      const shake=quake*11*sin(67*t),open=rise(t,34,44);
      const taxi=rise(t,4,16),bank=gate(t,9,14,15,19),high=rise(t,17,23);
      const eye=[493*bank+shake,129+394*bank+405*high,-3347+1880*taxi-289*high];
      const P=cam(eye,[0,110+392*high,-2520+2520*taxi]);
      const drill=lerp(2850,-155,rise(t,15,26))-530*open;
      alpha(b,enter,()=>{
        const L=base(b,P,X,Y,t,open*440);
        if(t>15)invasion(b,P,t,drill,L);
        if(t<24)for(const s of sides){
          const u=phase(t,4,22),climb=rise(t,10,18),breakAway=rise(t,18,24);
          sortie(b,P,L,[s*(139+climb*270+3010*breakAway),54+climb*1120+2890*breakAway,-2750+u*3660],s*(bank*0.91+breakAway),PI+0.83*s*breakAway,climb*0.82,0.83);
        }
        if(t>18&&t<25)for(let i=0;i<10;i++){
          const u=phase(t,18+i*0.34,19.5+i*0.34);
          if(!u||u===1)continue;
          const pos=v=>[(i%2?1:-1)*1310*(1-v),340+v*564+80*sin(i),-780+v*800];
          space.seg(b,P,pos(max(0,u-0.39)),pos(u),gold,6);beacon(b,P,pos(u),47,fire);
        }
        if(t>19)for(let i=0;i<17;i++){
          const p=P.proj([sin(i*4)*248,i<10?906+80*sin(i):0,0]);
          if(p)burst(b,p[0],p[1],t-(i<10?19.5+i*0.34:24.44+(i-10)*0.12),i<10?72:155);
        }
      });
      // The jammed lock is still in the corner of the pilot's display.
      const dock=gate(t,5.6,8.4,26.3,29.5),out=rise(t,38,42);
      const [x,y]=mix(start,[(121-X)*dock+shake,-115+(Y-68)*dock],enter);
      const scale=lerp(box0.width/240/k,1.02-0.78*dock,enter)*(1-0.86*out);
      const a=lock*0.31+0.05*sin(t*33)*gate(t,5,5.3,6,7)+(PI/2-0.31)*rise(t,33.8,36.6);
      alpha(b,enter*(1-out),()=>{
        pose(b,x,y,scale);launcher(b,t,1-rise(t,1,3.6),a);b.restore();
      });
      place(key,x,y,scale,a,1-out);
      alpha(c,alarm*(1-out),()=>{
        pose(c,x,y,scale);
        fracture(c,0,-14,971,rise(t,30,36.7),t);
        glow(c,0,0,360,mint,rise(t,34,36.5));c.restore();
      });
      alpha(c,dock,()=>{
        const col=t<15?mint:crimson;
        for(const d of sides)for(const j of sides)line(c,[[d*94,j*141],[d*141,j*141],[d*141,j*91]],col,5);
        label(c,0,-Y+98,t<15?'SCRAMBLE   //   06':'IMPACT   //   06',30,white);
        const trace=series(101,i=>[i*4-200,Y-66+(7+32*rise(t,20,25))*sin(i*9+t*17)*sin(i*0.17+t)]);
        line(c,trace,col,4);
      });
      rubble(c,X,Y,t,open);
      flash(c,X,Y,0.84*gate(t,24.34,24.46,24.5,25.1)+rise(t,44,46),mint);
    }).finished;
  }

  // Looking down the shaft. Match every tooth across successive layers so
  // the camera can screw down into the mountain without a repeating seam.
  function mantle(c,X,Y,t,depth,heat){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#090918','#362752','#b93941'));
    const n=32,twist=0.28*sin(t*0.6)+t*0.17;
    const layer=j=>{
      const u=j-depth,scale=1840/(u+1.4),a=twist+0.087*j;
      return series(n,i=>polar(0,0,a+tau*i/n,scale*(0.8+0.41*noise(i+51*j))));
    };
    const start=Math.floor(depth);
    let prev=layer(start+21);
    for(let j=start+20;j>=start;j--){
      const next=layer(j);
      for(let i=0;i<n;i++){
        const k=(i+1)%n,colour=['#402749','#522e4b','#27223d','#201b34','#5a3043'][i%5];
        poly(c,[prev[i],prev[k],next[k],next[i]],colour,'#150f23',2);
        poly(c,[prev[i],next[k],next[i]],j%3?'#10092372':'#fa724535');
        if((i+j)%4===0)line(c,[next[i],prev[i],prev[k]],j%3?fire:mint,1+3*heat);
      }
      prev=next;
    }
    glow(c,0,0,720,heat>0.5?mint:fire,0.7);
  }
  function bearing(c,x,y,r,angle,col){
    pose(c,x,y,r/100,angle);
    const shell=fade(c,-70,-83,67,78,'#fff6c4','#987556','#392840','#df904f');
    for(let j=0;j<18;j++){
      pose(c,0,0,1,j*tau/18);box(c,-10,-111,20,31,shell);box(c,-10,-111,20,5,gold);c.restore();
    }
    disc(c,0,0,95,shell);disc(c,0,0,82,voidInk);
    ring(c,0,0,89,col,4);ring(c,0,0,72,'#644959',5);
    for(let j=0;j<10;j++)disc(c,...polar(0,0,j*tau/10,72),5,col);
    c.restore();
  }
  // Five living seals on a single wheel. The spirits all turn against
  // the spindle together. The two small journals are the actual award.
  function council(c,t,u,reverse,angle){
    pose(c,0,0,u,angle);
    const alloy=fade(c,-300,-300,300,300,'#fff4b3','#cc692c','#362342','#ac733c','#fffab5');
    for(let j=0;j<60;j++){
      pose(c,0,0,1,tau*j/60);box(c,-15,-445,30,48,alloy);box(c,-15,-445,30,5,gold);c.restore();
    }
    disc(c,0,0,418,alloy);disc(c,0,0,405,'#11162d');
    for(let j=0;j<5;j++){
      const a=j*tau/5-PI/2,col=spectrum[j],p=polar(0,0,a,294);
      pose(c,...p,1,-angle);
      const r=107+reverse*21;
      disc(c,0,0,r+9,alloy);
      disc(c,0,0,r,fade(c,-70,-70,70,70,'#0a0c20','#253253',col));
      ring(c,0,0,r-8,col,3);glow(c,0,0,202,col,reverse*0.86);
      alpha(c,0.49+0.51*reverse,()=>{
        if(j)beast(c,j,21,10,0.41+0.12*reverse,t);
        else dragon(c,v=>[63*cos(4*v-1.1),65*sin(4*v-1.1)+12*sin(t*4+9*v)],t,0.42,0.6);
      });
      c.restore();
      pose(c,0,0,1,a+PI/2);
      poly(c,[[0,-211],[29,-142],[0,-60],[-29,-142]],alloy);
      poly(c,[[0,-186],[13,-140],[0,-78],[-13,-140]],col);
      c.restore();
    }
    ring(c,0,0,165,alloy,14);ring(c,0,0,153,mint,3);
    c.restore();
  }
  // Side elevation of the clutch. When the bearings reverse, the screw
  // climbs instead of boring deeper. The rock strata stream down past it.
  function section(c,X,Y,t,drive){
    const compression=rise(t,26,31),kick=rise(t,32,36),surge=rise(t,36,42);
    const grind=gate(t,26,29,34,37),heat=rise(t,30,34);
    const drift=-194*compression+381*kick+2877*surge;
    box(c,-X,-Y,2*X,Y*2,fade(c,0,-Y,0,Y,'#15162f','#542244','#ff6631','#311330'));
    glow(c,0,171,718,mint,heat);
    for(const s of sides){
      for(let j=62;j>=0;j--){
        const y=j*97+drift-4410;
        if(abs(y)>Y+177)continue;
        const x=348+82*noise(j+5)-92*grind;
        pose(c,0,y);c.scale(s,1);
        poly(c,[[x-65,61],[x,-28],[X+100,-71],[X+100,126],[x+18,130]],
          fade(c,x,0,X+140,0,heat>noise(j)?'#337779':'#953447','#381e3b','#151329'));
        line(c,[[x-65,61],[x,-28],[X+70,-71]],heat>0.6?mint:sun,4);
        for(let i=0;i<4;i++)line(c,[[x+18,21+i*16],[x+65+150*noise(i+j),i*16]],'#160e29',5);
        c.restore();
      }
    }
    const y=198-143*compression+159*kick+713*surge;
    const P=cam([181*sin(t*0.53),121,-963],[0,80,0],811);
    invasion(c,P,drive,y-130,light(heat),0.95);
    // Cut steel rack on each side, its teeth run into the two bearings.
    for(const s of sides){
      pose(c,0,0);c.scale(s,1);
      const offset=frac(-drive*1.29)*42;
      box(c,64,-308-699*surge,42,530,fade(c,64,0,106,0,'#a2abcf',voidInk,gold));
      for(let j=-5;j<7;j++){
        const v=j*42+offset-97-699*surge;
        const colour=fade(c,56,0,148,0,'#291d3d',heat>0.55?mint:gold,'#562535');
        poly(c,[[68,v],[142,v+9],[142,v+29],[68,v+40]],colour,voidInk,3);
      }
      c.restore();
    }
    for(let j=0;j<90;j++){
      const u=frac(t*1.6+noise(j)),p=polar((j%2?1:-1)*139,27,j*2.4,312*u);
      alpha(c,(1-u)*grind,()=>line(c,[p,polar(...p,j*2.4,33)],heat>0.53?mint:gold,4));
    }
    rubble(c,X,Y,t,grind);
  }
  function trail({pieces,duration}){
    const scene=theatre(),{X,Y,shoot}=scene,hub=payload(scene);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const dive=rise(t,0,15),wake=rise(t,21,27),reverse=rise(t,28,35);
      const race=rise(t,36,47),exit=rise(t,48,57);
      const scale=0.04+0.96*rise(t,6,19)+0.28*gate(t,20,24,27,31)+0.42*race+4*exit;
      const angle=2.4*(1-dive)+0.49*sin(t*0.51)-tau*rise(t,28,40)-tau*race;
      const shaking=gate(t,17,20,21,23)+gate(t,33,36,38,41);
      const y=129*(1-dive)+shaking*9*sin(t*53)-36*exit;
      const L=light(wake);
      mantle(b,X,Y,t,27*dive+17*(1-race),wake);
      // The camera passes under the cutting tip and banks to face the seal.
      const pass=rise(t,4,13),withdraw=rise(t,33,42);
      const P=cam([430*sin(t*0.56)*(1-pass),420-1270*pass,-1210+921*pass],
        [0,295-295*pass,0],770);
      alpha(b,1-exit,()=>{
        pose(b,0,y);
        alpha(b,1-rise(t,42,46),()=>council(b,t,scale,wake,angle));
        b.restore();
        if(t<42)alpha(b,1-withdraw,()=>{
          const z=281*(1-pass)+123*rise(t,17,23)+1120*withdraw;
          invasion(b,P,t-2*max(0,t-31),z,L,1.32-0.55*pass);
        });
      });
      // Independent tracks converge onto the counter-rotating clutch.
      const lock=rise(t,10,20),throwOut=rise(t,41,48),align=rise(t,46,53);
      const cut=gate(t,25,27,40,42),drive=t-2*max(0,t-31);
      if(cut){
        b.save();b.beginPath();b.arc(0,0,cut*Math.hypot(X,Y),0,tau);b.clip();
        section(b,X,Y,t,drive);b.restore();
        ring(b,0,0,cut*Math.hypot(X,Y),gold,11);
      }
      const theta=(1-lock)*(3.8+2*t)+0.83*gate(t,22,26,32,36)-tau*rise(t,42,51);
      const spread=lerp(lerp(248,106,lock)+46*sin(t*1.5)*(1-lock),311,throwOut);
      for(const s of sides){
        const x=s*lerp(spread*cos(theta),258,cut),h=lerp(y+s*spread*sin(theta)+169*(1-dive),24,cut);
        const z=lerp(lerp(3.84,2.55,lock)+1.16*throwOut,5.46,cut);
        const spin=s*lerp(drive*1.86,3*tau,align);
        alpha(b,rise(t,0,1.4),()=>bearing(b,x,h,z*20,spin,mint));
        hub(s,x,h,z,spin,rise(t,0,1.4));
        if(t>19&&t<43){
          glow(c,x,h,128,mint,gate(t,19,21,36,42)*0.6);
          burst(c,x,h,t-20,65,mint);
        }
      }
      // The clutch bites. Molten splinters now fly against the helix.
      if(t>21)alpha(c,(1-cut)*gate(t,21,26,40,46),()=>{
        for(let j=0;j<138;j++){
          const q=frac(t*0.68+noise(j)),a=j*2.4+q*(1.6-3.2*reverse),r=92+560*q*q;
          line(c,[polar(0,y,a,r),polar(0,y,a-0.1+0.2*reverse,r-29)],spectrum[j%5],1+4*(1-q));
        }
      });
      // As the council frees the two pins the five cracks on the key
      // reappear. Each guardian leaves its jewel on a different fissure.
      if(t>42){
        const u=rise(t,42,49),run=rise(t,47,55);
        alpha(c,gate(t,42,46,51,55),()=>{
          fracture(c,0,y,828,u,t);
          for(let i=0;i<5;i++){
            const a=i*tau/5-1.68;
            const [x,h]=polar(0,y,a+0.26*sin(t*1.44+i)*(1-run),283+run*1240);
            const size=0.57+u*0.29+run;
            glow(c,x,h,195,spectrum[i],0.89);
            if(i)beast(c,i,x,h,size,t,0.27*sin(i+t));
            else dragon(c,v=>[x+124*cos(v*4-1.5+t),h+72*sin(v*5-1+t)],t,0.73,0.86);
          }
        });
      }
      if(t>31)for(let j=0;j<10;j++){
        const p=polar(0,y,j*2.4,116+49*sin(j));
        burst(c,...p,t-34-j*0.44,86,mint);
      }
      rubble(b,X,Y,t,race);
      flash(c,X,Y,1-rise(t,0,1.8)+0.68*gate(t,35,35.2,35.3,36.3),mint);
      flash(b,X,Y,rise(t,54,58),mint);
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  // The runway becomes the two leaves of a colossal trap. The stripes,
  // basalt seams and approach lamps all move in the bearings' local frame.
  const scaffold=once(()=>join(
    brick(0,-38,0,356,80,254,steel,10),brick(0,-98,0,287,48,220,dark),
    ...sides.flatMap(s=>[brick(s*94,-440,0,53,730,100,steel,5),
      brick(s*94,-440,-52,15,731,8,port),brick(s*136,-35,-126,30,26,6,port)]),
    ...series(9,i=>brick(0,-146-78*i,0,261,18,138,brass,4))));
  const banks=sides.map(s=>once(()=>join(
    ...series(7,i=>{
      const x=63+124*i,r=64+noise(i)*116;
      return join(brick(x*s,-141,0,131,260,540,i%2?obsidian:dark,16),
        brick(x*s,-6,0,123,24,541,steel,3),
        brick(x*s,7,0,19,4,167,enamel),
        brick(x*s,-84,-273,131,11,8,port),
        at(plate([[-67,0],[0,r],[67,0]],359,i%2?brass:steel,{bevel:6}),x*s,4,0),
        at(plate([[-31,0],[0,57],[31,0]],13,port),x*s,-206,-277));
    }),
    brick(424*s,10,-249,836,8,19,brass),
    ...series(15,i=>brick(s*(15+57*i),23,-249,24,15,13,port)))));
  function petals(c,X,Y,t,u){
    alpha(c,u,()=>{
      for(let j=0;j<142;j++){
        const v=frac(noise(j)+t*(0.048+0.05*noise(j+61)));
        const x=X*(2*frac(noise(j+37)+v*0.47)-1),y=Y*(2*v-1);
        pose(c,x,y,0.32+noise(57+j),t*2+j);
        c.scale(1,0.69*cos(4*t+j));path(c,'M-15 0 Q-2 -14 17 0 Q6 13 -15 0',j%2?mint:gold);c.restore();
      }
    });
  }
  async function land({robot}){
    const scene=theatre(),{X,Y,k,vector,place,shoot}=scene,m=robot.getScreenCTM();
    if(!m)return;
    const hub=payload(scene),frame=M.robot(5),look=M.robotLook();
    const drawing=vector(root.SentaiRobot.render(5,{cradle:false}),-200,-138,400,560);
    await shoot(50000,(b,c,t)=>{
      const seat=rise(t,3,8),pull=rise(t,8,16),lift=rise(t,14,21);
      const crush=rise(t,23,26.4),release=rise(t,28.5,35.5),heal=rise(t,30,38);
      const close=1.05*lift+0.54*crush-1.59*release;
      const shake=gate(t,25.8,26.4,27.2,30)*sin(t*61)*19;
      const orbit=gate(t,8,17,18,25),back=rise(t,35,43),out=rise(t,44,50);
      const P=cam([orbit*1198+shake,407+696*orbit+197*pull-249*back,-940-1010*pull+765*back],
        [0,365-31*seat+188*lift-236*release,-492+492*pull-492*back]);
      const L=base(b,P,X,Y,t,433*(1-heal),heal);
      const z=-492;
      if(t<27)alpha(b,1-rise(t,26,27),()=>{
        invasion(b,P,21-t,470+63*rise(t,7,17)-35*crush,L,0.94-0.65*crush);
      });
      const height=397;
      alpha(b,1-rise(t,33,38),()=>draw(b,P,scaffold(),{at:[0,-4,z]},L));
      for(const s of sides){
        const a=s*close;
        const h=height*rise(t,9,15)*(1-release);
        const placeAt=[72*s,h,0];
        alpha(b,gate(t,9,12,32,36),()=>{
          draw(b,P,banks[s<0?0:1](),{at:placeAt,turn:[0,0,a]},L);
          const pivot=P.proj(placeAt);
          // Telescoping shafts carry the twist back from each shoulder.
          const reach=gate(t,12,15,29,34);
          if(reach>0){
            const end=[72*s,lerp(h,height,reach),z*reach];
            draw(b,P,M.tube([placeAt,end],()=>21,10,brass),{},L);
          }
          if(pivot)bearing(b,pivot[0],pivot[1],P.f/pivot[2]*64,-a,mint);
        });
      }
      if(t>25){
        const shock=phase(t,26.32,29.5);
        if(shock>0&&shock<1)alpha(b,1-shock,()=>{
          for(let i=0;i<5;i++)space.ringOn(b,P,0,0,shock*(2920-i*216),spectrum[i],13,30);
        });
        for(let j=0;j<41;j++){
          const q=P.proj([sin(j*27)*161,448+noise(j)*749,-289]);
          if(q)burst(b,q[0],q[1],t-26.08-noise(j)*2.36,83+noise(j+49)*145,j%2?fire:mint);
        }
      }
      // Victory pass over the healed fault. Each smoke trail bends with
      // its aircraft, leaving the colours of the five seals across the sky.
      if(t>31&&t<45)for(let j=0;j<5;j++){
        const i=j-2;
        const pos=v=>[i*(164+653*rise(v,37,42)),617+520*rise(v,35,42)+66*cos(i),4810-565*(v-31)+abs(i)*175];
        for(let n=1;n<38;n++){
          const v=t-n*0.064;
          space.seg(b,P,pos(v),pos(v+0.065),spectrum[j]+'ad',9);
        }
        sortie(b,P,L,pos(t),-i*0.42,0.33*-i*rise(t,37,41),0.31,0.65);
      }
      const f=P.proj([0,height,z]),joinPage=rise(t,41.5,43.8);
      const x=lerp(f[0],(m.e+200*m.a)/k-X,out),y=lerp(f[1],(m.f+138*m.d)/k-Y,out);
      const size=lerp(P.f/f[2],m.a/k,out);
      alpha(b,1-joinPage,()=>draw(b,P,frame,{at:[0,0,z]},L,{look}));
      place(drawing,x,y,size,0,joinPage);
      for(const s of sides){
        const p=P.proj([72*s,height,z-6]);
        const xx=lerp(311*s,lerp(p[0],x+72*s*size,joinPage),seat);
        const yy=lerp(-36,lerp(p[1],y,joinPage),seat);
        const scale=lerp(3.71,size,seat);
        const angle=-s*(tau*rise(t,1,8)+close);
        alpha(b,1-rise(t,6,8),()=>bearing(b,xx,yy,scale*20,angle,mint));
        hub(s,xx,yy,scale,angle,1);
        burst(c,xx,yy,t-7.91,97,mint);
        glow(c,xx,yy,101,mint,gate(t,7,9,28,33)*(0.58+0.2*sin(t*7)));
      }
      rubble(c,X,Y,t,gate(t,12,16,24,31));
      petals(c,X,Y,t,gate(t,30,36,43,49));
      flash(c,X,Y,gate(t,26.2,26.45,26.6,27.52),gold);
      flash(b,X,Y,1-rise(t,0,2),mint);
      if(out)b.canvas.style.opacity=String(1-out);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:58000,wake:false,easing:'linear',trail,land};
  themes.changeman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
