// Flashman (1986) · The Children Who Came Back.
// Twice through the same crossing. The collector takes five children on its
// first pass. Twenty years later it has to get past the five it took.
(function (root) {
  'use strict';
  const { themes, clamp, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { theatre, space, model: M, rig, tau, phase, rise, gate, glow, cloud, rgba, noise,
    box, disc, poly, line, polar, label, pose, fade, light, deep } = root.SentaiKeyTurnKit.canvas;
  const { turn, vec, mats, lathe, ball, block, plate, tube, move, join, lamps, draw, spill } = M;
  const { sin, cos, PI, atan2, hypot, abs, min, max, floor, sqrt } = Math;
  const ink='#04091c', night='#172041', white='#fffaed', gold='#ffbc5e', coral='#fc4955', mint='#60ffe0';
  const colours=['#ff3b2f','#2cf683','#39b6ff','#ffd23a','#ff65b5'];
  const metal=mats.metal('#8a9bb4',{metal:0.47}), brass=mats.metal('#ffa74a',{metal:0.52});
  const dark=mats.paint('#1e2034'), ivory=mats.paint('#efe1be'), red=mats.paint('#d82031');
  const windowLit=mats.glow('#ffcf76'), blueGlass=mats.paint('#145471'), violet=mats.metal('#643e8a',{metal:0.46});
  const both=[-1,1], list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const later=make=>{let mesh;return ()=>mesh ||= make();};
  const unit=x=>clamp(x,0,1), frac=x=>x-floor(x);
  const at=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>move(m,{at:[x,y,z],turn:[rx,ry,rz],scale:s});
  const brick=(x,y,z,w,h,d,m,b=0)=>at(block(w,h,d,m,{bevel:b}),x,y,z);
  const loop=(r,w,m,n=32)=>tube(list(n,i=>[r*cos(i*tau/n),r*sin(i*tau/n),0]),w,5,m,{closed:true});
  const cam=(eye,focus,f=965)=>space.aim(eye,focus,0,{f,near:4});
  const lamp=(at,col,power,reach)=>({at,col,power,reach});
  function lighting(points=[],power=0.94,ambient=0.44) {
    return lamps({sun:{dir:[-0.54,0.79,-0.5],col:'#ffe4be',power},amb:ambient,sky:'#c8daff',
      ground:'#a16389',rim:'#79cfff',points});
  }
  function layer(c,a,fn) {
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);fn();c.restore();
  }
  function star(c,x,y,r,col,n=4) {
    if(r<=0)return;
    glow(c,x,y,r*2.2,col,0.72);
    poly(c,list(n*2,i=>polar(x,y,PI*i/n,r*(i%2?0.19:1))),light(col,0.7));
  }
  function pin(c,P,point,r,col,a=1) {
    const q=P.proj(point);
    if(q)glow(c,q[0],q[1],min(550,r*P.f/q[2]),col,a);
  }
  function title(c,Y,txt,col=white) {
    const y=min(Y*0.78,693);
    const r=txt.length*13+26;
    box(c,-r,y-38,2*r,68,'#040b21cb');
    for(const d of both)box(c,d*r-3,y-38,6,68,col);
    label(c,0,y+9,txt,38,col);
  }
  function sparks(c,p,t,col,r,count=62) {
    if(!p||t<=0||t>2.3)return;
    for(let i=0;i<count;i++) {
      const k=unit(t/(0.36+noise(i+441)*1.94));
      if(k>=1)continue;
      const a=i*2.399,v=r*(0.3+noise(i+270));
      const path=u=>[p[0]+v*u*cos(a),p[1]+v*u*sin(a)+r*u*u*0.84];
      line(c,[path(max(0,k-0.13*(1-k))),path(k)],i%4?col:white,5*(1-k));
    }
  }
  function stars(c,X,Y,t,speed=0) {
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#010314','#19153b','#063654'));
    for(let i=0;i<305;i++) {
      const k=frac(noise(i+1)+t*0.036),a=i*2.39,r=k*k*hypot(X,Y);
      const x=r*cos(a),y=r*sin(a);
      if(abs(x)>X||abs(y)>Y)continue;
      line(c,[[x,y],[x*(1+speed*k),y*(1+speed*k)+0.8]],i%4?'#bbd6f4':'#ffcf8a',0.6+k*2.7);
    }
  }
  function sky(c,X,Y,P,t,sun,alarm=0) {
    const h=P.horizon;
    box(c,-X,-Y,2*X,2*Y,fade(c,0,min(-Y,h-820),0,h,
      tint('#030723','#173e7c',sun),tint('#202659','#599ccb',sun),tint('#b9557d','#ffd798',sun)));
    if(alarm)glow(c,0,h-140,984,'#b53368',alarm*0.63);
    for(let i=0;i<89;i++){
      const x=(noise(i+726)*2-1)*X,y=h-110-noise(i+75)*(Y+max(h,0));
      disc(c,x,y,1+noise(i+19)*1.9,rgba(white,0.68*(1-sun)));
    }
    for(let i=0;i<14;i++){
      const x=(frac(i*0.618+t*0.003)-0.5)*(X*2+620),y=h-67-noise(i+445)*460;
      cloud(c,x,y,0.45+noise(i+52)*1.7,tint('#5b4579','#ffeaba',sun),tint('#251c51','#709cc5',sun),gold,0.1);
    }
    if(h<Y){
      box(c,-X,h,X*2,Y-h,fade(c,0,h,0,Y,tint('#53355b','#4894b1',sun),'#071431'));
      for(let i=0;i<145;i++){
        const x=(noise(i+234)*2-1)*X+18*sin(i+t*1.55),p=noise(i+24),y=h+p*p*(Y-h);
        line(c,[[x,y],[x+p*87+14,y]],i%3?'#90d3ff42':'#ffce876b',1+p*2);
      }
      for(let j=0;j<2;j++)poly(c,[[-X,h],...list(32,i=>[X*(i/15.5-1),h-33-j*29-56*noise(11*i+j)]),[X,h]],
        tint(j?'#1d2043':'#4f4161',j?'#435785':'#717fab',sun));
    }
  }

  // The coast road runs east (+x). A distinctive alternating band on the
  // lighthouse and a bent crossing sign identify it from the air later on.
  const beacon=later(()=>join(
    lathe([[101,0],[94,21],[65,41],[42,306],[68,316],[68,332],[43,335],[43,395],[65,399],[1,446]],14,
      i=>[dark,metal,ivory,dark,red,dark,windowLit,dark,red][i],{hard:true}),
    ...[80,191].map((y,i)=>lathe([[65-i*10,y],[60-i*10,y+46]],14,red)),
    ...list(10,i=>brick(44*cos(i*PI/5),330,44*sin(i*PI/5),5,72,5,dark))
  ));
  function lighthouse(c,P,L,x,z,t,on,s=1) {
    draw(c,P,beacon(),{at:[x,0,z],scale:s},L);
    const p=P.proj([x,366*s,z]);if(!p||!on)return;
    const a=cos(t*1.4);
    poly(c,[p,[p[0]+a*2000,p[1]-90],[p[0]+a*2000,p[1]+103]],rgba('#ffeeb1',on*0.16));
    glow(c,p[0],p[1],min(326,P.f*s*148/p[2]),gold,on);
  }
  const signal=later(()=>join(
    brick(0,0,0,11,247,12,dark),
    ...list(6,i=>brick(0,10+i*24,0,12,11,13,brass)),
    ...both.map(d=>at(block(16,133,11,brass),d*46,155,-8,0,0,d*0.79)),
    ...both.map(d=>at(lathe([[21,0],[21,26],[0,26]],10,dark),d*25,144,0,-PI/2))
  ));
  const pole=later(()=>join(brick(0,0,0,10,382,10,dark),
    ...[295,333,363].map(y=>brick(0,y,0,101,9,10,metal)),brick(-34,244,0,43,65,32,blueGlass)));
  const houses=later(()=>list(4,j=>{
    const active=j%2,city=j>=2,h=city?385:138;
    const wall=mats.matte(city?'#716f8e':'#af8073');
    const roof=city?brick(0,h,0,199,10,166,dark):at(plate([[-117,0],[0,56],[117,0]],171,dark),0,h,-86);
    return join(brick(0,0,0,192,h,150,wall),roof,brick(-42,0,-79,51,80,9,dark),
      ...list(city?5:1,k=>list(4,i=>brick(-65+i*42,52+k*69,-81,31,44,7,active&&((k+i)%4!==1)?windowLit:blueGlass)).flat()).flat(),
      ...list(city?6:2,i=>brick(0,i*(city?67:112),-83,194,10,14,metal)),
      brick(54,h-6,26,26,61,33,dark));
  }));
  function street(c,X,Y,P,t,x,on,city,sun) {
    const L=lighting([lamp([x+117,165,-119],gold,1.3*on,185)],0.33+0.66*sun,0.38+sun*0.3);
    sky(c,X,Y,P,t,sun,1-on);
    const left=x-3800,right=x+3800;
    space.face(c,P,[[left,0,-2300],[right,0,-2300],[right,0,414],[left,0,414]],tint('#17162e','#584857',sun));
    for(const z of [-178,96,134])space.face(c,P,[[left,1,z],[right,1,z],[right,1,z+6],[left,1,z+6]],'#af8873');
    for(let j=-12;j<=8;j++){
      const a=j*245;
      if(abs(a-x)>2110||j===0||j===1||j===-1||(!city&&j%5===0))continue;
      draw(c,P,houses()[(city&&j%3!==0?2:0)+(on>noise(j+944)?1:0)],{at:[a,0,268]},L);
    }
    lighthouse(c,P,L,41,475,t,on,1.07);
    for(let i=-6;i<=4;i++){
      const a=570*i+360;if(abs(a-x)>1830)continue;
      draw(c,P,pole(),{at:[a,0,144]},L);
      for(const y of [304,343,376])for(let j=0;j<10;j++){
        const point=k=>[a+57*k,y-42*sin(PI*k/10),144];
        space.seg(c,P,point(j),point(j+1),'#0e142e',2.1);
      }
      spill(c,P,[a,1,7],142,gold,0.23*on);
    }
    for(let i=-12;i<=10;i++){
      const a=190*i;
      space.seg(c,P,[a,1,-81],[a+95,1,-81],'#ffdfa09c',4);
      if(abs(a)>127)space.seg(c,P,[a,28,101],[a+155,28,101],metalColour,3);
    }
    draw(c,P,signal(),{at:[116,0,34]},L);
    for(const d of both)pin(c,P,[116+d*25,144,9],64,coral,on*(0.64+0.29*d*sin(t*2.6)));
    return L;
  }
  const metalColour='#738da2';
  const cycle=later(()=>{
    const frame=join(...[[[-57,39,0],[7,35,0],[42,83,0],[-12,85,0],[-57,39,0]],[[-15,99,0],[7,35,0]],[[34,103,0],[63,39,0]]].map(q=>tube(q,4,7,red)),
      brick(-16,96,0,36,9,15,dark,3),tube([[34,96,0],[24,126,0],[24,126,-17]],3,6,metal),
      brick(55,89,0,27,21,25,brass,4),at(ball(5,windowLit,8,4),57,112,0));
    const wheel=join(loop(37,3,dark),loop(33,1.1,metal),...list(7,j=>{
      const a=PI*j/7;return tube([[-33*cos(a),-33*sin(a),0],[33*cos(a),33*sin(a),0]],0.68,3,metal);
    }),ball(4,brass,6,4));
    return {frame,wheel};
  });
  const kid=later(()=>M.figure('person',{look:{jacket:'#cd5043',trousers:'#173767',hair:'#281828',cap:'#e0a542'}}));
  function bicycle(c,P,L,x,t,fall,rider) {
    const {frame,wheel}=cycle(),angle=-1.45*fall;
    const point=(dx,h)=>[x+dx,h*cos(angle)+10*fall,h*sin(angle)];
    M.shadow(c,P,frame,{at:point(0,0),turn:[angle,0,0]},L,{a:0.74,rays:2});
    const items=M.faces(c,P,frame,{at:point(0,0),turn:[angle,0,0]},L);
    for(const dx of [-57,63])items.push(...M.faces(c,P,wheel,
      {at:point(dx,39),R:vec.mul(turn(angle,0,0),turn(0,0,-t*(dx>0?4.5:4.54)))},L));
    M.paint(items);pin(c,P,point(57,112),49,gold);
    if(rider) {
      const f=sin(t*4.5);
      kid().draw(c,P,{x:x-16,y:46,z:0,yaw:-1.37,scale:0.556},
        {chest:[-0.21,0,0],legL:[0.98+f*0.46,0,0.23],legR:[0.98-f*0.46,0,-0.23],
          shinL:[-1.12,0,0],shinR:[-1.12,0,0],armL:[1.56,0,0.1],armR:[1.56,0,-0.1]},t,{L});
    }
  }


  // The collector has eight overlapping shells, five specimen sockets and
  // twin cable drums. The same model is seen from the street, sea and orbit.
  const shell=later(()=>{
    const back=mats.metal('#352340'),copper=mats.metal('#d86143'),seam=mats.glow('#fe453f');
    const keel=lathe([[0,-137],[72,-128],[106,-91],[118,-78],[284,-57],[332,-18],
      [291,12],[183,48],[120,115],[104,121],[52,150],[0,161]],28,
      k=>[seam,copper,back,violet,dark,copper,violet,back,seam,violet,metal][k],{hard:true});
    const leaf=join(
      at(plate([[-60,130],[0,65],[60,130],[128,302],[0,477],[-128,302]],38,violet,{bevel:12,side:copper}),0,5,0,PI/2),
      at(plate([[-35,158],[35,158],[85,297],[0,453],[-85,297]],18,back,{bevel:7}),0,16,0,PI/2),
      at(plate([[-12,163],[12,163],[26,320],[0,416],[-26,320]],9,brass),0,21,0,PI/2),
      at(plate([[-48,144],[48,144],[103,291],[0,453],[-103,291]],13,dark,{bevel:4}),0,-31,0,PI/2),
      at(plate([[-13,173],[13,173],[30,311],[0,413],[-30,311]],6,seam),0,-44,0,PI/2),
      ...list(4,i=>brick(0,-55,207+i*28,112-11*i,7,10,copper))
    );
    return join(keel,...list(8,i=>at(leaf,0,0,0,0,i*PI/4)),
      ...list(2,k=>at(lathe([[0,0],[64,3],[64,20],[46,27],[46,41],[28,51],[0,51]],12,
        i=>[back,metal,dark,brass,back,seam][i],{hard:true}),k?161:-161,-61,0,PI)));
  });
  const pod=later(()=>join(lathe([[0,-60],[21,-48],[32,-21],[32,29],[18,52],[0,60]],10,
    i=>[dark,metal,blueGlass,ivory,brass][i],{hard:true}),
    ...both.map(d=>brick(31*d,-36,0,7,68,18,brass,2)),brick(0,-27,-32,33,6,6,windowLit)));
  function vessel(c,P,centre,s,t,bank=0,yaw=0,lit=1) {
    const R=turn(0,yaw,bank),point=v=>vec.add(centre,vec.app(R,v),s);
    const L=lighting([lamp(point([0,-310,-105]),'#fc4468',1.6*lit,s*320),
      lamp(point([-220,141,-221]),'#52bcff',1.31,s*336)],0.81);
    draw(c,P,shell(),{at:centre,R,scale:s},L);
    pin(c,P,point([0,-135,0]),185*s,'#ff465b',lit*0.84);
    for(let i=0;i<8;i++) {
      const a=i*PI/4;
      pin(c,P,point([427*sin(a),-42,427*cos(a)]),62*s,coral,lit*(0.49+0.26*sin(t*2+i)));
    }
    return point;
  }
  const hook=later(()=>join(...both.map(d=>at(plate([[-14,0],[18,0],[61,-62],[55,-129],[5,-173],[26,-110],[23,-73]],33,
    violet,{side:brass,bevel:6}),d*14,0,0,0,d===1?0:PI,0)),
    at(ball(32,dark,9,6),0,0,0),at(ball(14,mats.glow(coral),7,5),0,0,-27)));
  function claw(c,P,L,anchor,pos,s=1,roll=0) {
    for(const d of both)space.seg(c,P,vec.add(anchor,[11*d*s,0,0]),vec.add(pos,[9*d*s,0,0]),d<0?'#1e1737':'#d0876c',6*s);
    draw(c,P,hook(),{at:pos,turn:[0,0,roll],scale:s},L);
    pin(c,P,vec.add(pos,[0,0,-38*s]),45*s,coral);
  }
  function road(c,X,Y,t,city=false,home=false) {
    const stop=rise(t,4.7,8),arrival=home?0:rise(t,6.3,12),power=home?1:1-rise(t,7.6,9.1);
    const x=home?-727+t*154:-1030+165*(min(t,4.7)+3.3*(phase(t,4.7,8)-0.5*phase(t,4.7,8)**2));
    const pull=rise(t,0,5.8),angle=sin(t*0.68),wide=home?rise(t,4,9.7):0;
    const P=cam([x-42+94*angle,53+pull*89+wide*187,-207-pull*327-arrival*654-wide*834],
      [x+30+wide*20,48+pull*53+arrival*228+wide*53,0]);
    const L=street(c,X,Y,P,t,x,power,city,home?1:0);
    if(home||!city)bicycle(c,P,L,x,home?t:lerp(t,6.8,stop),0,true);
    if(!home&&t>5){
      const ship=[-985+1015*arrival,1190-487*arrival,125];
      vessel(c,P,ship,1.49,t,0.11*(1-arrival),t*0.066);
      for(let i=0;i<71;i++){
        const h=rise(t,7+noise(7+i)*3,13.4+noise(i+2)*1.8);
        const q=P.proj([x+lerp((noise(i+638)-0.5)*978,0,h),497*h*h,116*noise(i+38)]);
        if(q&&h>0){
          pose(c,q[0],q[1],1,t*2+i);
          box(c,-6,-9,12,19,i%2?'#f5ce9c':'#ab497c');c.restore();
        }
      }
    }
    if(!home)layer(c,gate(t,0.35,1.3,3.2,4.5),()=>title(c,Y,city?'1 9 8 6':'1 9 6 6',gold));
  }
  function taking(c,X,Y,t) {
    const climb=rise(t,2,7),tilt=rise(t,0,5);
    const P=cam([410*cos(t*0.5),212+climb*90,-1428+tilt*420],[0,228+climb*283,0]);
    const L=street(c,X,Y,P,t,0,0,false,0);
    const sockets=vessel(c,P,[0,730,0],1.45,t,0.035*cos(t),t*0.08);
    for(let i=0;i<5;i++){
      const off=(i-2)*179,alpha=gate(t,0.23*i,1.23+0.23*i,6.3,7.4);
      const riseBy=rise(t,1.6+0.16*i,5.6+0.16*i),sx=off*(1-0.44*riseBy);
      const p=[off,1,-70],top=sockets([(i-2)*64,-97,-69]),a=P.proj(p),b=P.proj(top);
      if(!a||!b)continue;
      layer(c,alpha,()=>{
        poly(c,[[a[0]-69,a[1]],[b[0]-26,b[1]],[b[0]+26,b[1]],[a[0]+69,a[1]]],
          fade(c,0,b[1],0,a[1],'#ffe482c4','#f5668766','#ff816740'));
        glow(c,b[0],b[1],108,gold,0.76);
        spill(c,P,p,105,coral,0.8);
        for(let j=0;j<31;j++){
          const u=frac(j*0.26+t*0.41);
          disc(c,lerp(a[0],b[0],u)+44*sin(i+j*6+t*2),lerp(a[1],b[1],u),2,gold);
        }
      });
      if(riseBy<0.977)kid().draw(c,P,{x:sx,y:riseBy*507,z:-70,yaw:0.8*sin(t+i),scale:0.49},
        {armL:[0,0,1.28*riseBy],armR:[0,0,-riseBy],legL:[0.33,0,0.11],legR:[-0.2,0,-0.17]},t,{L});
    }
  }
  function empty(c,X,Y,t) {
    const fall=rise(t,0.1,1.36),zoom=rise(t,1.6,4.5);
    const P=cam([-148+74*zoom,120-21*zoom,-301+219*zoom],[-14-44*zoom,57-44*fall,-35*fall]);
    const L=street(c,X,Y,P,t,0,0,false,0);
    bicycle(c,P,L,0,t*0.74,fall,false);
  }
  // A textured, rotating atmosphere seen through a round mask. The land,
  // cloud belts and the polar arc all slide beneath the same terminator.
  function planet(c,x,y,r,t,col,earth=false,aurora=0) {
    if(r<=0)return;
    pose(c,x,y,r/500);
    glow(c,0,0,847,col,0.68);
    disc(c,0,0,511,light(col,0.41));disc(c,0,0,504,col);
    c.save();c.beginPath();c.arc(0,0,500,0,tau);c.clip();
    box(c,-500,-500,1000,1000,fade(c,-401,-442,136,367,light(col,0.25),deep(col,0.26),deep(col,0.88)));
    for(let i=0;i<53;i++){
      const u=frac(i*0.618+t*(i%3?0.009:0.016)),lat=(noise(i+618)-0.5)*933;
      const dx=sin((u-0.5)*PI)*sqrt(250000-lat*lat);
      const w=(i%3?79:194)*sin(PI*u);
      poly(c,list(15,k=>{
        const a=k*tau/15,p=0.48+noise(i*61+k);
        return [dx+w*cos(a)*p,lat+(earth&&i%3?71:15)*p*sin(a)+cos(a)*w*lat*0.00052];
      }),i%3?(earth?'#70bc9975':rgba(col,0.66)):'#fffaf36b');
    }
    const g=c.createRadialGradient(-190,-236,65,27,96,611);
    g.addColorStop(0,'#03081a00');g.addColorStop(0.6,'#02021b37');g.addColorStop(1,'#000215f9');
    box(c,-500,-500,1000,1000,g);
    if(aurora)for(let j=0;j<92;j++){
      const a=j/92*PI+PI,x=476*cos(a),y=405*sin(a)+27*sin(a*13+t);
      line(c,[[x,y],[x*1.07,y-48-19*sin(a*17+t*2)]],rgba(colours[floor(j/19)],0.57*aurora),14);
    }
    c.restore();c.restore();
  }
  function orbit(c,X,Y,t) {
    stars(c,X,Y,t,0.076*rise(t,5,8));
    const leave=rise(t,3.3,7.7),swoop=phase(t,1.4,4.55);
    planet(c,95,Y+484+722*leave,816,t,'#298ee3',true);
    const P=cam([311*sin(t*0.64),-422+527*rise(t,0,5),-1528],[0,0,0]);
    const lock=vessel(c,P,[0,131+834*leave,0],1.15,t,0.25+leave,t*0.27);
    const L=lighting([lamp([0,-80,-136],mint,1,361)]);
    const x=-1180+swoop*2360;
    const skiff=at(plate([[-127,0],[59,59],[189,0],[59,14],[-57,-32]],29,ivory,{bevel:5,side:brass}),x,-171,-160);
    if(swoop>0&&swoop<1){
      draw(c,P,skiff,{},L);
      pin(c,P,[x-87,-175,-166],188,mint);
    }
    for(let i=0;i<5;i++){
      const d=i-2,u=rise(t,2.19+i*0.32,6.8+i*0.25);
      const a=tau*i/5-PI/2+0.8*(1-u);
      const end=[482*cos(a),407*sin(a),-434];
      const q=vec.mix([d*119,-278,0],end,u);
      if(!u)space.seg(c,P,lock([d*90,-71,0]),q,gold,5);
      draw(c,P,pod(),{at:q,turn:[0,t,u*(PI/2+a)]},L);
      pin(c,P,q,89,colours[i],0.53);
      sparks(c,P.proj([d*119,-194,0]),t-2.19-i*0.32,mint,140,23);
    }
  }


  // Original pressure suits. Colour-coded visors and life-support packs
  // keep the rescue crew readable without a team lineup.
  const crew=later(()=>colours.map(col=>M.figure('ranger',{drop:['badge','vee','crest','belt'],
    look:{suit:deep(col,0.28),trim:'#323852',visor:light(col,0.2),glove:'#ece4d8',boot:'#292844',mouth:'#272638'},
    add:{chest:join(brick(0,4,14,32,35,13,metal,3),brick(0,8,-13,8,28,5,ivory,2),
      ...both.map(d=>brick(d*15,19,14,9,32,12,mats.glow(col),2))),
      head:at(loop(14,2,brass,12),0,10,1,PI/2)}
  })));
  const rock=later(()=>list(5,i=>lathe([[104,0],[93,76],[49,143],[29,263],[0,335]],5,
    mats.paint(deep(colours[i],0.45)),{hard:true})));
  function worlds(c,X,Y,t) {
    const i=min(4,floor(t/3.1)),col=colours[i],u=t/3.1-i;
    const turnBy=0.55*sin(t*0.95),age=unit(t/15.5);
    const P=cam([438*sin(turnBy),113+80*cos(t),-481*cos(turnBy)],[0,89,0]);
    const L=lighting([lamp([-95,166,-121],col,1.2,227)]);
    stars(c,X,Y,t);
    planet(c,244*cos(t*0.65),-312,273+125*u,t,col);
    const h=135;
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,deep(col,0.47),ink));
    for(let k=0;k<17;k++){
      const j=(k%2?-1:1)*(floor(k/2)+1),x=142*j-174*u;
      const s=0.41+noise(i*26+k)*1.33;
      const y=i===1?191+198*sin(t*2+k):i===4?427+117*sin(t*2+k):0;
      draw(c,P,rock()[i],{at:[x,y,620-24*k],turn:[0,k,i===4?PI-0.23:0.22*sin(k)],scale:s},L);
    }
    for(let k=0;k<24;k++){
      const z=274-k*23;
      space.seg(c,P,[-610,0,z],[610,0,z],rgba(col,0.23),2.4);
    }
    spill(c,P,[0,1,0],164,col,0.52);
    // Different worlds leave different weather at the boots.
    for(let j=0;j<8;j++){
      const x=(j-4)*131-85*u;
      if(i===0){
        space.seg(c,P,[x,1,150],[x+68,1,-228],coral,5);
        pin(c,P,[x,0,11],91,coral,0.56);
      }else if(i===3)draw(c,P,rock()[2],{at:[x,0,109+44*cos(j)],turn:[0,j,0.38*sin(j)],scale:0.13+0.28*noise(j+31)},L);
      else if(i===2)cloud(c,x,201+42*sin(t+j),1.06,'#477fa9','#122450',mint,0.08);
    }
    const scale=0.48+0.72*age,place={x:0,y:i===4?27*u:0,z:0,scale,yaw:0.65*sin(t)};
    const stance=rig.blend('stand','victory',rise(t,12,15));
    if(i<2)kid().draw(c,P,place,stance,t,{L});else crew()[i].draw(c,P,place,stance,t,{L});
    for(let k=0;k<123;k++) {
      const x=X*(2*noise(84+k)-1),y=Y*(2*frac(noise(k)+t*0.45)-1);
      if(i===2||i===3)line(c,[[x,y],[x+(i===2?61:7),y+13]],'#defaff99',3);
      else disc(c,x,-y,2+noise(k)*5,rgba(light(col,0.51),0.72));
    }
    title(c,Y,''+(1966+floor(age*20)),light(col,0.66));
  }
  function crest(c,r,t,power) {
    const p=list(16,j=>polar(0,0,j*PI/8,r*(j%2?0.305:1)));
    glow(c,0,0,r*1.94,gold,power*0.79);
    for(let j=0;j<16;j++)poly(c,[[0,0],p[j],p[(j+1)%16]],j%2?'#e9842f':gold,white,1.4);
    for(let i=0;i<5;i++) {
      const a=tau*i/5-PI/2+t;
      const q=polar(0,0,a,r*1.208);
      line(c,list(26,k=>polar(0,0,a+k*tau/125,r*1.208)),gold,max(2,r*0.032));
      star(c,...q,r*0.193,colours[i],5);
      glow(c,...q,r*0.34,colours[i],0.94);
    }
    disc(c,0,0,r*0.167,white);
  }
  async function charge({rotor}) {
    const {X,Y,k,shoot,place,vector}=theatre(),b=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('flashman','after'),-120,-106,240,545);
    const dest=[(b.left+b.width/2)/k-X,(b.top+106*b.height/545)/k-Y];
    await shoot(55000,(c,f,t)=>{
      const exit=rise(t,53,55),reveal=rise(t,49,51.6);
      const z=lerp(min(Y/364,2.85),b.width/240/k,exit);
      const y=lerp(-z*144,dest[1],exit);
      place(key,dest[0]*exit,y,z,0,reveal*(1-exit));
      c.globalAlpha=f.globalAlpha=rise(t,0,0.63)*(1-exit);
      if(t<11.3)road(c,X,Y,t);
      else if(t<18.7)taking(c,X,Y,t-11.3);
      else if(t<23)empty(c,X,Y,t-18.7);
      else if(t<31)orbit(c,X,Y,t-23);
      else if(t<46.5)worlds(c,X,Y,t-31);
      else {
        stars(c,X,Y,t,0.26*(1-reveal));
        const s=rise(t,46.5,50.85),r=lerp(406,48*z,s);
        pose(f,0,y*s,1);
        layer(f,1-rise(t,50.7,52.2),()=>crest(f,r,(1-s)*2.4,1));
        f.restore();
        for(let i=0;i<5;i++){
          const a=i*tau/5-PI/2+(1-s)*2.4;
          const q=polar(0,y*s,a,r*1.208);
          if(s<1)planet(c,...q,(1-s)*105,t,colours[i]);
          sparks(f,q,t-50.8-i*0.21,colours[i],150,27);
        }
      }
    }).finished;
  }


  // The train and the rescue share a single coordinate system. Everything
  // that touches a carriage uses its local transform, including the runners.
  const coach=later(()=>join(
    brick(0,16,0,318,75,85,ivory,7),brick(0,18,0,319,26,87,red,3),
    brick(0,88,0,306,9,81,metal,4),brick(0,7,0,332,11,59,dark),
    ...both.flatMap(d=>[
      brick(0,42,43*d,316,5,3,brass),
      ...list(11,j=>brick(27*(j-5),53,44*d,22,26,3,j%3?windowLit:blueGlass,1)),
      ...[-4,4].flatMap(n=>[brick(n*27,20,44*d,24,61,3,metal,1),brick(n*27,47,46*d,15,26,2,blueGlass)]),
      ...[-2,0,2].map(n=>brick(159*d,49,12*n,5,28,21,blueGlass,2)),
      ...both.map(e=>at(ball(6,windowLit,6,4),d*158,34,e*28)),
      ...both.map(e=>at(lathe([[0,0],[11,1],[11,62],[0,62]],8,dark),109*d+e*13,10,-31,PI/2))
    ]),...[-1,0,1].map(j=>brick(83*j,95,0,41,7,46,dark,2))
  ));
  const trestle=later(()=>join(
    brick(0,-280,0,66,260,85,metal),brick(0,-63,0,127,35,113,dark),
    brick(0,-32,0,331,25,119,ivory),...both.flatMap(d=>[
      brick(0,-8,30*d,332,7,8,dark),brick(0,-28,d*62,334,14,6,red),
      ...both.map(e=>at(block(13,179,12,red),0,-157,d*56,0,0,e*0.95))])
  ));
  const ice=later(()=>join(...list(12,i=>{
    const a=i*tau/12;
    return at(lathe([[25,0],[24,145],[8,184],[0,235]],5,mats.paint(i%2?'#c9ffff':'#48a6ff',{emit:0.28}),{hard:true}),
      66*cos(a),0,66*sin(a),0,i,cos(a)*0.2,0.59+0.56*noise(i+42));
  })));
  const cars=[-2,-1,0,1,2];
  function carriage(j,t) {
    // Walk outward from the captured coach by half a carriage on each
    // side of a coupling. The tail becomes a separate train after the cut.
    const leave=rise(t,21.9,26),pull=rise(t,10,22),set=rise(t,40.3,49);
    const lift=pull*(1-set),drop=gate(t,37.4,42.2,42.3,49),run=max(0,t-48.7);
    const gain=214*lift-92*drop;
    const bend=[0,0,(-0.03+0.07*sin(t*1.6))*lift+0.22*drop,-0.24*lift+0.12*drop,-0.16*lift];
    bend[1]=Math.asin((gain-166*sin(bend[2]))/498);
    bend[0]=bend[1];
    const bank=bend[j+2]*(j<0?1-leave:1);
    let x=-1290*(1-rise(t,1,12))+run*run*58,y=254+gain;
    const d=Math.sign(j);
    for(let k=0;k!==j;k+=d){
      const a=bend[k+2],b=bend[k+d+2];
      x+=166*d*(cos(a)+cos(b));y+=166*d*(sin(a)+sin(b));
    }
    if(j<0){x-=177*leave;y=lerp(y,254,leave);}
    const centre=[x,y,0],R=turn(0,0,bank);
    return {at:centre,R,point:(dx,v,z)=>vec.add(centre,vec.app(R,[dx,v,z]))};
  }
  function railway(c,X,Y,P,t,L,home=false) {
    sky(c,X,Y,P,t,home?1:0,home?0:0.81);
    const h=P.horizon;
    if(h<Y)for(let j=0;j<175;j++){
      const y=lerp(h,Y,noise(12+j)**1.7),x=(noise(j+549)*2-1)*X;
      line(c,[[x,y],[x+10+50*noise(j),y]],j%3?'#55b5f26e':'#fdbe7e99',1.9);
    }
    lighthouse(c,P,L,-771,748,t,1,1.23);
    for(let j=-6;j<=6;j++){
      const x=j*332,q=P.proj([x,254,0]);if(!q||abs(q[0])>X+756)continue;
      const buckle=j===-1&&!home?gate(t,17,27,29,32):0;
      draw(c,P,trestle(),{at:[x,254-buckle*22,0],turn:[0,0,buckle*0.116]},L);
      if(!home&&j>=-1&&j<=1){
        const freeze=rise(t,27.3+j,31.7+j);
        if(freeze>0)draw(c,P,ice(),{at:[x,-1,0],scale:freeze},L);
        if(buckle)for(let k=0;k<9;k++) {
          const u=frac(k*0.273+t*0.75);
          const v=P.proj([x+100*sin(k+u),213-u*u*231,-68]);if(v)disc(c,v[0],v[1],6*noise(k),gold);
        }
      }
    }
    if(!home)for(let i=0;i<4;i++){
      const p=P.proj([i*359-534,0,0]);
      if(p)cloud(c,p[0],p[1],0.8,'#a8baeb','#273456',white,0.16);
    }
  }
  function train(c,P,t,L) {
    for(const i of cars) {
      const cart=carriage(i,t),q=P.proj(cart.at);
      if(q&&abs(q[0])<2600)draw(c,P,coach(),cart,L);
    }
    for(let i=-1;i<=1;i++){
      const a=carriage(i-1,t).point(161,21,-15),b=carriage(i,t).point(-161,21,-15);
      if(i!==0||t<21.9)space.seg(c,P,a,b,metalColour,9);
    }
    for(const d of both)pin(c,P,carriage(2,t).point(161,36,d*27),84,gold);
  }
  function contrails(c,X,Y,t,arrive) {
    for(let i=0;i<5;i++){
      const u=phase(t,0.27*i,3.2+i*0.25);
      if(!u||u===1)continue;
      const point=k=>[(i-2)*lerp(X*0.49,89,k)+sin(PI*k)*142,-Y-83+(Y+207)*k];
      const q=point(u);
      for(let j=0;j<24;j++){
        const a=max(0,u-j*0.014);
        line(c,[point(a),point(max(0,a-0.017))],rgba(colours[i],1-j/24),16*(1-j/24));
      }
      star(c,...q,52*sin(PI*u),colours[i]);
      if(arrive)glow(c,...q,133,colours[i],0.65);
    }
  }
  function rescueCamera(t) {
    const age=t-8;
    if(t<16){
      const u=rise(age,0,8);
      return cam([-1059+1092*u,601+1046*sin(u*PI),-2027+688*u],[0,468+238*sin(PI*u),0],822);
    }
    if(t<25){
      const u=rise(t,16,23),close=gate(t,17,21.3,22.1,24.8),x=201-386*u;
      return cam([x+312*cos(u*PI),796-184*u,-748+307*close],[x,552-13*u,0]);
    }
    if(t<32.6){
      const q=rise(t,25,32.6);
      return cam([-650+470*q,189+202*q,-681+144*sin(PI*q)],[-471,253,0]);
    }
    if(t<40.5){
      const u=rise(t,32.6,40.5);
      return cam([231*cos(u*PI),598+136*sin(u*PI),-546-296*u],[49,547-126*u,0]);
    }
    if(t<49){
      const u=rise(t,40.5,49),push=gate(t,40.5,42.8,44.9,48);
      return cam([578-941*u,514+179*cos(t*0.9),-1266+647*push],[132,334+112*push,0]);
    }
    const u=rise(t,49,52);
    return cam([-234+317*u,522+136*u,-1247+887*u],[0,393+416*u,0]);
  }
  function rescuer(c,P,L,i,pos,stance,t,yaw=0,scale=0.7) {
    const place={x:pos[0],y:pos[1],z:pos[2],scale,yaw};
    const a=crew()[i].draw(c,P,place,stance,t,{L});
    return a?.joints;
  }
  function rescue(c,X,Y,t) {
    const P=rescueCamera(t),fall=rise(t,37.8,41.2);
    const focus=t<25?2:t<32.6?3:t<40.5?1:t<49?4:0;
    const L=lighting([lamp([0,653,-119],coral,1.39,425),
      lamp([focus===3?-345:33,351,-195],colours[focus],1.19,341)]);
    railway(c,X,Y,P,t,L);
    const lock=vessel(c,P,[0,928-72*fall,74],1.16,t,0.05*sin(t),sin(t*0.26)*0.22);
    const car=carriage(0,t),end=carriage(-1,t);
    const jaws=[];
    for(const d of both){
      const u=rise(t,8.5,12.1),v=rise(t,35.9,39.9);
      const socket=lock([161*d,-93,0]),q=car.point(d*96,204,-10);
      const target=vec.mix(socket,vec.add(q,[d*247*v,312*v,0]),u);
      jaws.push(target);
      if(u>0.03)claw(c,P,L,socket,target,0.72,d*(0.17+1.56*v));
    }
    train(c,P,t,L);
    if(t<17)contrails(c,X,Y,t-12.44,true);
    if(t>15.4&&t<25){
      const u=rise(t,16,21.88),cut=gate(t,19.4,21.87,22.48,24.7);
      const pos=vec.add(car.point(141-288*u,103,-4),[0,151*(1-rise(t,15.5,17.5))-cut*43,cut*-61]);
      const stance=rig.blend(rig.cycle('run',t*1.96),{root:[0,-12,0],chest:[0.75,0,0],
        legL:[1.1,0,0.26],shinL:[-1.77,0,0],armL:[0.6,0,0],armR:[0.2,0,-0.34]},cut);
      const j=rescuer(c,P,L,2,pos,stance,t,1.34);
      const coupling=P.proj(car.point(-166,22,-33));
      if(j&&coupling&&cut){
        const q=j.handL;
        line(c,[q,coupling],metalColour,9);line(c,[q,coupling],mint,3);
        sparks(c,coupling,t-21.79,colours[2],226);
      }
    }
    if(t>=25&&t<32.6) {
      const press=gate(t,25.5,27.4,30,32);
      const q=end.point(103-106*press,99,-8),j=rescuer(c,P,L,3,q,rig.blend('stand',{chest:[0.65,0,0],
        armL:[0.15,0,0.15],armR:[0.13,0,-0.25],legL:[1.16,0,0.21],shinL:[-1.58,0,0],root:[0,-21,0]},press),t,0.72);
      if(j){
        const h=j.handR;
        glow(c,...h,94,gold,press);
        sparks(c,h,t-27.43,'#89faff',195);
      }
      for(let i=0;i<110;i++){
        const a=frac(i*0.386+t*0.46),p=P.proj([-362+129*sin(i*2.4+a),a*376,-75+51*sin(i*42)]);
        if(p)disc(c,p[0],p[1],1+noise(i)*4,'#c5ffffce');
      }
    }
    if(t>=32.6&&t<40.5){
      const strain=gate(t,32.7,35.1,36.1,38.8),shove=rise(t,36,37.6);
      const pos=car.point(18,98,-16),j=rescuer(c,P,L,1,pos,{root:[0,-17*strain,0],legL:[0.6,0,0.5],
        shinL:[-0.8*strain,0,0],legR:[0,0,-0.49],chest:[0.34*strain,0,0],
        armL:[0,0,1.29+1.32*shove],armR:[0,0,-1.29-1.32*shove]},t,0,0.86);
      if(j)for(let n=0;n<2;n++){
        const q=P.proj(jaws[n]);
        if(!q)continue;
        const hand=n?j.handL:j.handR;
        if(!shove)line(c,[hand,q],metalColour,9);
        glow(c,...hand,85,colours[1],0.56+0.26*strain);
        sparks(c,q,t-36.35,gold,166);
      }
    }
    if(t>=40.5&&t<49){
      const u=rise(t,40.5,48.9);
      const float=sin(PI*u),q=car.point(118+93*cos(u*PI),110+39*float,-78);
      const hands=rescuer(c,P,L,4,q,rig.blend('victory',{chest:[0.36,0,0],armL:[0.44,0,0.94],
        armR:[0.44,0,-0.94],legL:[1.1,0,0.49],shinL:[-1.37,0,0]},u),t,0.47*sin(t*1.47),0.89);
      if(hands)for(const h of [hands.handL,hands.handR])glow(c,...h,67,colours[4],0.71);
      // Spray climbs off the sea as gravity inverts. It falls back when
      // the carriage wheels touch down.
      for(let i=0;i<94;i++){
        const a=i*2.4+t*1.16,radius=148+139*noise(i+72);
        const p=P.proj([143+radius*cos(a),float*(125+448*noise(i+421)),radius*sin(a)]);
        if(p)disc(c,p[0],p[1],(1+noise(i+313)*4)*float,'#fbb6e7ca');
      }
      // Local gravity turns the spray and loose sleepers around the cars.
      for(let n=0;n<3;n++){
        const centre=carriage(n,t).at;
        for(let j=0;j<32;j++){
          const a=t*1.9+j*tau/32;
          const pt=v=>P.proj(vec.add(centre,[192*cos(v),46+sin(v)*(117-62*u),61*sin(v*2.15)]));
          const p=pt(a),b=pt(a+0.14);
          if(p&&b)line(c,[p,b],rgba(j%2?'#ff78c3':white,(1-u)*0.76),4+2*sin(a));
        }
      }
      if(t>47.2)for(let n=0;n<3;n++)sparks(c,P.proj(carriage(n,t).point(-104,0,-31)),t-47.96-n*0.14,gold,146);
    }
    if(t>=49) {
      const u=rise(t,49,52);
      const q=vec.mix([0,353,-57],lock([0,-98,0]),u);
      rescuer(c,P,L,0,q,rig.blend('stand','victory',u),t,t*2,0.93);
      pin(c,P,q,113,coral,0.63);
    }
  }


  // The laboratory runs down the collector's keel. Fly between the specimen
  // vats, then bank out to reveal the entire drum and its release handle.
  const vat=later(()=>join(
    lathe([[0,0],[59,0],[63,21],[47,36],[47,187],[63,198],[63,214],[0,217]],12,
      k=>[dark,metal,brass,mats.glass('#33e0ce',{alpha:0.25}),brass,violet,dark][k],{hard:true}),
    ...both.map(d=>brick(51*d,17,0,11,183,13,metal,2)),
    ...[27,183].map(y=>at(loop(54,3,mats.glow(mint),14),0,y,0,PI/2))
  ));
  const specimen=later(()=>join(ball(22,mats.paint('#eb546b'),10,6),
    ...list(6,j=>at(tube([[0,0,0],[17,-16,0],[27,-38,7],[13,-49,11]],k=>5-4*k,5,brass),0,-7,0,0,j*PI/3))));
  const drum=later(()=>join(
    lathe([[0,0],[104,0],[101,31],[34,52],[35,390],[93,421],[98,441],[0,446]],16,
      k=>[dark,brass,metal,mats.glow('#e64866'),metal,brass,dark][k],{hard:true}),
    ...list(6,i=>at(loop(116,7,i%2?metal:brass,24),0,54+i*66,0,PI/2)),
    ...list(8,i=>at(brick(109,34,0,16,373,31,dark,4),0,0,0,0,PI*i/4))
  ));
  function lab(c,X,Y,t) {
    const travel=rise(t,0,9.6),swivel=rise(t,8.9,14.6),breaks=rise(t,13.4,17);
    const x=94*sin(t*1.9)*(1-swivel);
    const P=cam([x+476*swivel,109+49*sin(t*1.3)+156*swivel,-2020+1460*travel+390*swivel],
      [0,117+57*travel,-1485+1458*travel],812);
    const L=lighting([lamp([0,152,P.pos[2]+109],mint,0.72*(1-breaks),281),
      lamp([0,171,-45],coral,2.1,397)],0.56,0.28);
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,'#321739',ink));
    const floorZ=-2566;
    for(const y of [0,459])space.face(c,P,[[-1200,y,floorZ],[1200,y,floorZ],[1200,y,513],[-1200,y,513]],y?night:'#160e23');
    // Ribbed bays and a copper service track recede behind the tanks.
    for(const d of both){
      space.face(c,P,[[d*370,0,floorZ],[d*370,440,floorZ],[d*370,440,390],[d*370,0,390]],'#251938');
      for(let i=0;i<6;i++){
        space.seg(c,P,[d*356,68+i*41,floorZ],[d*356,68+i*41,294],i%2?'#503553':'#945577',9);
      }
    }
    for(let i=0;i<11;i++){
      const a=tau*i/11;
      const v=k=>[283*cos(a+k),208+195*sin(a+k),364];
      space.seg(c,P,v(0),v(tau/11),'#803b71',17);
      space.seg(c,P,v(0),v(tau/11),coral,4);
    }
    for(let j=0;j<17;j++){
      const z=-j*153;
      for(let k=0;k<5;k++)space.seg(c,P,[-238,1,z-k*29],[238,1,z-k*29],'#3c2740',3);
      for(const d of both){
        space.seg(c,P,[d*103,2,z],[d*103,2,z-147],breaks?coral:mint,4);
        space.seg(c,P,[d*88,345,z],[d*88,345,z-123],gold,7);
        space.seg(c,P,[d*331,0,z],[d*331,439,z],'#574269',20);
        space.seg(c,P,[d*331,433,z],[0,372,z],metalColour,10);
      }
    }
    const R=t*1.44+5.6*breaks;
    draw(c,P,drum(),{turn:[0,R,0]},L);
    for(let j=0;j<17;j++) {
      const a=j*0.46+R,y=55+21*j;
      const pts=both.map(d=>[d*76*cos(a),y,d*76*sin(a)]);
      space.seg(c,P,...pts,'#e297aa',3);
      for(const p of pts)pin(c,P,p,24,mint,0.9);
    }
    if(t<9.8) {
      for(let j=1;j<=8;j++)for(const d of both){
        const q=[d*198,0,-138-j*257],v=P.view(q);
        if(v[2]<71||v[2]>1310)continue;
        const p=vec.add(q,[0,106+18*sin(j+t*2),0]);
        draw(c,P,specimen(),{at:p,turn:[0,d*t,j]},L);
        draw(c,P,vat(),{at:q},L);
        pin(c,P,p,131,mint,0.44);
      }
    }
    const lever=rise(t,11.4,13.63),pos=[54,-2,-169-(1-travel)*1540];
    const j=rescuer(c,P,L,0,pos,rig.blend(rig.cycle('run',t*1.93),{
      armL:[1.91-1.32*lever,0,0.28],armR:[1.78-1.36*lever,0,-0.31],
      chest:[0.47-0.88*lever,0,0],legL:[0.55,0,0],shinL:[-1,0,0],root:[0,-9,0]
    },rise(t,8.2,10.5)),t,PI-0.17);
    if(j&&travel>0.89) {
      const q=P.proj([24,101,-104]);
      if(q){
        const h=j.handL;
        line(c,[q,h],'#432741',18);line(c,[q,h],gold,9);
        disc(c,h[0],h[1],15,coral);
        sparks(c,q,t-13.5,gold,320);
      }
    }
    if(breaks)for(let i=0;i<8;i++){
      const a=i*PI/4+R,r=123+breaks*268;
      draw(c,P,blade(),{at:[r*cos(a),173+breaks*148*sin(i),r*sin(a)],turn:[i*breaks,-a,breaks*i]},L);
      sparks(c,P.proj([90*cos(a),104+i*27,90*sin(a)]),t-13.68-i*0.26,i%2?coral:gold,391);
    }
  }
  const blade=later(()=>block(36,116,22,brass,{bevel:6}));
  function falling(c,X,Y,t) {
    const u=rise(t,0,6.8),P=cam([624*cos(t*0.4),134+338*u,-1621],[0,588,0]);
    railway(c,X,Y,P,t,lighting());
    train(c,P,49+t*0.45,lighting());
    const p=vessel(c,P,[0,1136-442*u,73],1.34,t,0.43*u,t*0.28);
    for(let i=0;i<11;i++){
      const q=P.proj(p([172*sin(i*6.92),81,121*cos(i*6.92)]));
      if(!q)continue;
      const k=frac(t*0.57+i*0.449);
      cloud(c,q[0]+142*k,q[1]-390*k,0.28+0.69*k,'#4b2b52','#19162e',coral);
      sparks(c,q,k,coral,131,16);
    }
  }
  function trail({pieces,duration,robot}) {
    const {X,Y,k,shoot,place,vector}=theatre(),m=robot.getScreenCTM();
    const halves=both.map(d=>{
      const g=vector(root.SentaiRobot.render([7],{cradle:false}),-27,-87,54,174);
      g.firstElementChild.setAttribute('viewBox',(173+80*d)+' 136 54 174');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    for(const v of pieces)v.style.visibility='hidden';
    const job=shoot(duration,(c,_front,t)=>{
      const exit=rise(t,76.4,80),launch=rise(t,73.4,76.6);
      c.globalAlpha=gate(t,0,0.5,76,80);
      if(t<8)road(c,X,Y,t,true);
      else if(t<52)rescue(c,X,Y,t);
      else if(t<69)lab(c,X,Y,t-52);
      else falling(c,X,Y,t-69);
      for(let i=0;i<2;i++) {
        const d=both[i],x=lerp(d*(491-238*launch), (m.e+(200+d*80)*m.a)/k-X,exit);
        const y=lerp(lerp(Y+288,16,launch),(m.f+223*m.d)/k-Y,exit);
        const z=lerp(2.98,m.a/k,exit);
        place(halves[i],x,y,z,d*(1-launch)*1.27,launch);
        if(launch&&!exit)glow(c,x,y,199,colours[1+i],0.62);
      }
    },()=>{for(const v of pieces)v.style.visibility='';});
    return job.stop;
  }


  // Act III. Parts one through six braced at their actual knee pins.
  // Part seven stops at the wrists. Capture happens at the exposed rail ends.
  const chassis=later(()=>{
    function split(id,pivot,accept) {
      const m=M.robot([id]);
      const F=m.F.filter(f=>accept(...f.v.reduce((v,k)=>vec.add(v,m.V[k],1/f.v.length),[0,0,0])));
      return move({V:m.V,F},{at:pivot.map(x=>-x)});
    }
    return {
      centre:move(M.robot([1,2,5,6]),{at:[0,-235,0]}),feet:M.robot([4]),look:M.robotLook(),
      sides:both.map(d=>({
        thigh:split(3,[31*d,235,0],(x,y)=>x*d>0&&y>=134),
        shin:split(3,[35*d,123,0],(x,y)=>x*d>0&&y<134),
        upper:split(7,[72*d,397,0],(x,y)=>x*d>0&&y>314),
        fore:split(7,[88*d,305,0],(x,y)=>x*d>0&&y<=314)
      }))
    };
  });
  function posture(t) {
    const lock=rise(t,0.7,3.89),raise=rise(t,6,12.76),caught=rise(t,13.95,14.72);
    const strain=gate(t,13.91,16.6,32,38.5),power=rise(t,31.7,38.6);
    const shake=sin(10*t)*gate(t,13.92,14.27,14.32,16.32);
    const base=[0,0,395*rise(t,14,20.8)];
    const bend=strain*0.62+0.12*shake;
    const H=chassis(),Y=235-206*(1-cos(bend));
    const core=vec.add(base,[0,Y,0]),B=turn(0.38*strain+0.06*shake,0,0);
    const here=q=>vec.add(core,vec.app(B,q));
    const items=[{M:H.centre,place:{at:core,R:B}},{M:H.feet,place:{at:base}}];
    const wrists=both.map((d,i)=>{
      const q=H.sides[i],socket=here([72*d,162,0]);
      const shoulder=vec.add(socket,[d*188*(1-lock),-40*(1-lock),0]);
      const up=d*(2.49*raise-1.51*strain+0.16*power-0.17*shake+0.97*(1-lock));
      const fore=d*(2.92*raise-0.43*strain-0.12*power);
      const A=turn(-0.33*strain,0,up),E=turn(0.19*strain,0,fore);
      const elbow=vec.add(shoulder,vec.app(A,[16*d,-92,0]));
      const wrist=vec.add(elbow,vec.app(E,[-2*d,-67,0]));
      items.push({M:q.upper,place:{at:shoulder,R:A}},{M:q.fore,place:{at:elbow,R:E}},
        {M:q.thigh,place:{at:vec.add(core,[31*d,0,0]),turn:[bend,0,0]}},
        {M:q.shin,place:{at:vec.add(core,[35*d,-112*cos(bend),-112*sin(bend)]),turn:[-Math.asin(112*sin(bend)/94),0,0]}});
      return {wrist,socket,elbow};
    });
    return {items,wrists,base,caught,strain,here};
  }
  const gantry=later(()=>join(...both.map(d=>join(
    brick(d*407,0,0,71,827,74,dark,8),brick(d*405,0,-42,26,826,12,metal),
    ...list(9,i=>join(brick(d*404,12+i*89,-49,86,21,18,brass,3),
      brick(d*404,46+i*89,-58,9,41,8,mats.glow(mint)))),
    at(block(54,247,78,metal),d*404,657,0,0,0,d*0.82))),brick(0,806,0,512,64,68,dark)));
  const shutter=later(()=>join(brick(0,0,0,491,806,38,dark),
    ...list(14,j=>brick(0,58*j,-27,476,43,18,j%2?metal:violet,4)),
    ...both.map(d=>brick(d*220,0,-33,16,807,19,brass))));
  function deck(c,X,Y,P,L,t,state) {
    const open=rise(t,4.2,10.3);
    sky(c,X,Y,P,t,0,0.48);
    space.face(c,P,[[-1906,0,-1860],[1906,0,-1860],[1906,0,1649],[-1906,0,1649]],'#172137');
    for(let j=0;j<19;j++){
      const z=-796+120*j;
      space.seg(c,P,[-1908,1,z],[1908,1,z],'#4a5576',3);
    }
    for(const d of both) {
      for(const x of [54,113,263,401,592,940]){
        const v=d*x;
        space.face(c,P,[[v,1,-1240],[v+12,1,-1240],[v+12,1,1510],[v,1,1510]],x===263?gold:'#657a9a');
      }
      for(let j=0;j<17;j++){
        const z=j*89-578;
        space.seg(c,P,[d*195,2,z],[d*240,2,z+36],gold,6);
      }
      if(open<1)draw(c,P,shutter(),{at:[d*(244+914*open),0,470]},L);
    }
    for(const z of [1161,631])draw(c,P,gantry(),{at:[0,0,z]},L);
    spill(c,P,state.base,429,open>0.88?coral:mint,0.28);
    if(t>14)for(const d of both){
      const skid=state.base[2];
      for(let j=0;j<13;j++){
        const p=[d*38,1,j*29];
        if(j*29>skid)continue;
        const q=vec.add(p,[d*(14+58*noise(j+11)),0,34]);
        space.seg(c,P,p,q,'#030411',5);
        space.seg(c,P,p,vec.add(p,[0,0,36]),'#fc6b32',7);
        sparks(c,P.proj(q),t-14.42-j*0.46,gold,145,15);
      }
    }
  }
  function catchCamera(t,base,wrist) {
    if(t<6.2) {
      const angle=0.39*sin(t*0.94),z=812-398*gate(t,0,3.6,4.3,6.2);
      return cam([sin(angle)*z,331,-z*cos(angle)],[0,254+116*gate(t,0,3.6,4.3,6.2),0]);
    }
    const orbit=gate(t,15,19.6,28.8,33.6);
    const az=0.24*sin(t*0.56)+orbit*0.89;
    const wide=rise(t,6,10)+0.71*rise(t,31,38.5);
    const dive=gate(t,11.7,13.88,14.73,16.6);
    const high=gate(t,19.5,24,30.8,34.7);
    const r=819+543*wide-846*dive-527*high-382*gate(t,32.6,34.5,37.2,39.5);
    const shake=gate(t,13.94,14.15,14.25,15.7);
    const y=75+113*sin(t*0.7)+1440*high+334*dive+10*sin(t*23)*shake;
    const target=vec.mix([0,239+187*wide+202*high+420*rise(t,38,41),base[2]],wrist,dive);
    return cam([r*sin(az),max(44,y),base[2]-r*cos(az)],target);
  }
  // Independent capture jaws follow the same joint coordinates as the
  // arm meshes. The returning pods seat in the specimen sockets, spin the
  // drums backwards and take the entire collector up with them.
  function intercept(c,X,Y,t) {
    const state=posture(t),{wrists,base,items,strain}=state;
    const P=catchCamera(t,base,wrists[1].wrist);
    const drop=rise(t,7.1,14.4),fire=rise(t,31.5,37.7),gone=rise(t,37.3,42.8);
    const L=lighting([lamp([0,497,base[2]-210],mint,0.79,340),
      lamp([219,497,base[2]],tint(coral,gold,fire),1.34,223)]);
    deck(c,X,Y,P,L,t,state);
    const y=lerp(2447,736,drop)-157*strain+1806*gone;
    const ship=[0,y,base[2]+141*(1-drop)],bank=0.43*(1-drop)+sin(t*1.7)*strain*0.055;
    const overhead=P.pos[1]>y+23;
    const chassisPass=()=>M.paint(items.flatMap(e=>M.faces(c,P,e.M,e.place,L,{look:chassis().look})));
    M.shadow(c,P,items,null,L,{from:[-226,1016,base[2]-355],rays:2,a:0.61,size:47});
    if(overhead)chassisPass();
    const socket=vessel(c,P,ship,1.18,t,bank,0.37*(1-drop),1-fire*0.65);
    if(!overhead)chassisPass();
    for(let j=0;j<2;j++){
      const d=both[j],{wrist,socket:joint,elbow}=wrists[j];
      const p=P.proj(joint);
      sparks(c,p,t-3.66,gold,228);
      pin(c,P,joint,42,mint,gate(t,3.19,4.2,5.5,6.5));
      const hookAt=socket([161*d,-108,0]);
      if(t>7.4&&!overhead){
        const catchAt=vec.add(wrist,[0,54,-19]),letGo=rise(t,37.03,38.63);
        const q=vec.mix(hookAt,catchAt,rise(t,9.1,13.99)*(1-letGo));
        claw(c,P,L,hookAt,q,0.51,0.18*d*(1-fire));
        sparks(c,P.proj(wrist),t-13.95,gold,259,100);
        sparks(c,P.proj(wrist),t-37.19,mint,170);
        pin(c,P,wrist,72,gold,strain*0.55);
        if(strain)pin(c,P,elbow,54,coral,0.64*strain);
        const wheel=P.proj(hookAt);
        if(wheel&&wheel[2]>75){
          pose(c,wheel[0],wheel[1],min(3,46*P.f/wheel[2]),t-2*max(0,t-30));
          disc(c,0,0,1,night);
          for(let i=0;i<8;i++)line(c,[polar(0,0,i*PI/4,0.42),polar(0,0,i*PI/4,0.88)],i%2?gold:metalColour,0.18);
          disc(c,0,0,0.31,fire>0.15?mint:coral);c.restore();
        }
      }
    }
    if(t<6.6||t>40.9)return;
    if(t>14&&t<22)for(let i=0;i<18;i++){
      const u=unit((t-14-noise(i)*1.87)*0.23);
      const p=P.proj([575*sin(i*2.4)*u,46+u*82,base[2]-120*u]);
      if(p)layer(c,4*u*(1-u)*0.78,()=>cloud(c,p[0],p[1],1.5*u,'#edc1aa','#403247',gold,0.09));
    }
    if(t<20.4)return;
    for(let i=0;i<5;i++){
      const u=rise(t,20.4+i*1.12,25.7+i*1.36);
      if(u<=0)continue;
      const a=tau*i/5-PI/2,v=a+2.95*(1-u);
      const dest=socket([186*cos(a),76,186*sin(a)]);
      const q=vec.add(dest,[(1-u)*1170*cos(v),510*(1-u),(1-u)*992*sin(v)]);
      if(u===1&&!overhead&&sin(a)>0)continue;
      const light=L.points[0];
      draw(c,P,pod(),{at:q,turn:[1.52*(1-u),v,tau*u],scale:1.18},lighting([light,lamp(vec.add(q,[50,77,-46]),colours[i],1.51,139)]));
      pin(c,P,q,197,colours[i],0.61+fire*0.33);
      const p=P.proj(q);
      sparks(c,p,t-25.7-i*1.36,colours[i],127,37);
    }
    if(fire)for(let i=0;i<8;i++){
      // Vents point away from the cradle so the wrists stay visible.
      const a=i*PI/4;
      if(abs(cos(a))<0.33)continue;
      const start=socket([387*cos(a),-52,387*sin(a)]);
      const col=colours[i%5],p=P.proj(start);
      if(!p)continue;
      pin(c,P,start,119,col,fire);
      const point=(k,b)=>P.proj(vec.add(start,[cos(a)*k*296+b,-k*346,81*k*sin(a)]));
      for(let j=0;j<5;j++){
        const k=fire*(0.64+noise(19+j)*0.45),w=fire*(31-j*4);
        const fan=[point(0,-w),point(0,w),point(k,0)];
        if(fan.every(Boolean))poly(c,fan,rgba(j>2?white:col,fire*0.25));
      }
      for(let j=0;j<3;j++){
        const v=frac(t*0.95+j/3),q=point(0.71+v*0.68,0);
        if(q)layer(c,fire*0.41*sin(PI*v),()=>cloud(c,q[0],q[1],0.47+v*0.51,light(col,0.67),night,gold));
      }
    }
  }

  // The eight shells shear away on the axes of the key engraving. The
  // five capsules draw the ring as they peel off.
  function ascension(c,X,Y,t) {
    const altitude=rise(t,0,6.8),escape=rise(t,5.3,9.3),burst=rise(t,8,10.7),drift=rise(t,10.9,16);
    const y=-94-69*escape;
    stars(c,X,Y,t,0.23*(1-altitude));
    planet(c,91,lerp(1821,872,altitude),lerp(1780,666,altitude),t,'#1664bd',true,drift);
    const P=cam([0,lerp(-330,1598,altitude),-1254],[0,0,0],1011);
    const ship=[0,lerp(-307,101,altitude),0],s=1.34-0.34*escape;
    layer(c,1-burst,()=>vessel(c,P,ship,s,t,0.15,0.53*t));
    if(!altitude||t<5)for(let j=0;j<32;j++){
      const v=frac(noise(j)+t*0.46),d=j%2?1:-1;
      const x=d*(103+433*noise(35+j)+639*altitude);
      cloud(c,x,lerp(-Y-335,Y+263,v),1+1.91*v,'#dfc9f1','#8b6899',white,0.3);
    }
    for(let j=0;j<5;j++){
      const angle=tau*j/5-PI/2;
      const path=u=>{
        const a=angle+4*PI*(u*0.112+escape*0.67)*(1-burst);
        const r=lerp(101+34*u,393,escape);
        return [r*cos(a),y+r*sin(a)*(0.35+0.65*altitude)+u*756*(1-altitude)];
      };
      const h=path(0);
      layer(c,1-drift,()=>{
        for(let n=0;n<31;n++)line(c,[path(n/31),path((n+1)/31)],rgba(colours[j],1-n/32),14-n*0.36);
        pin(c,P,[142*cos(angle),0,142*sin(angle)],77,colours[j],0.42*(1-escape));
        glow(c,...h,104,colours[j],0.9);
        star(c,...h,35,colours[j],5);
      });
    }
    if(t>7.4){
      const push=rise(t,7.4,10.8),flare=gate(t,7.4,9.95,11.2,15.3);
      pose(c,0,y,1);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        const radius=(i%2?735:1040)*push;
        layer(c,flare,()=>{
          poly(c,[[0,0],polar(0,0,a-0.14,radius*0.35),polar(0,0,a,radius),polar(0,0,a+0.14,radius*0.35)],
            fade(c,0,0,...polar(0,0,a,max(2,radius)),white,gold,'#ff601400'));
          for(let k=0;k<34;k++) {
            const v=phase(t,8+noise(i*18+k)*1.4,11.4+noise(i*42+k)*4);
            const angle=a+0.57*(noise(i*315+k)-0.5);
            line(c,[polar(0,0,angle,v*989),polar(0,0,angle,v*1056)],k%3?gold:white,3*(1-v));
          }
        });
      }
      layer(c,flare,()=>crest(c,324*max(0.001,push),0,0.84));
      for(let i=0;i<3;i++) {
        const v=phase(t,9.2+i*0.5,14.9+i*0.5);
        if(!v||v===1)continue;
        const r=1174*v;
        line(c,list(105,j=>[r*cos(tau*j/104),0.37*r*sin(tau*j/104)+318*v]),
          rgba(i===1?gold:mint,sin(PI*v)*0.71),13*(1-v));
      }
      c.restore();
    }
  }
  function morning(c,X,Y,t) {
    if(t<4){
      const P=cam([-716+181*t,294+51*t,-1279],[0,269,0]);
      railway(c,X,Y,P,t,lighting(),true);
      train(c,P,3.2+t*2.4,lighting());
    }else road(c,X,Y,t-4,true,true);
  }
  async function land({robot}) {
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,vector,place,shoot}=theatre();
    const body=vector(root.SentaiRobot.render(7),-200,-286,400,560);
    const home=[(m.e+200*m.a)/k-X,(m.f+286*m.d)/k-Y];
    await shoot(70000,(c,_front,t)=>{
      const fadeOut=rise(t,67.7,70);
      c.globalAlpha=rise(t,0,0.87)*(1-fadeOut);
      if(t<40)intercept(c,X,Y,t);
      else if(t<56)ascension(c,X,Y,t-40);
      else morning(c,X,Y,t-56);
      place(body,...home,m.a/k,0,gate(t,67.9,69.8,69.8,70));
    }).finished;
  }
  const flight={duration:80000,wake:false,trail,land};
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  themes.flashman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
