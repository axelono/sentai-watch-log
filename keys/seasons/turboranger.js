// Turboranger (1989) · Detention. The circuit is the missing seal.
(function (root) {
  'use strict';
  const { themes, clamp, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { theatre, space, model: M, tau, phase, rise, gate, glow, rgba, noise,
    box, disc, poly, line, polar, label, pose, fade, light, deep } = root.SentaiKeyTurnKit.canvas;
  const { turn, vec, mats, lathe, ball, block, plate, tube, move, join, lamps, draw, spill } = M;
  const { sin, cos, PI, atan2, hypot, abs, min, max, floor } = Math;
  const ink='#04091c', night='#172041', white='#fffaed', gold='#ffbc5e', coral='#fc4955', mint='#60ffe0';
  const colours=['#ff3b2f','#39405c','#39b6ff','#ffd23a','#ff65b5'];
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

  // Sizes are drawing-board units. The classroom is lit only from the west.
  const cedar=mats.matte('#ad5733'),jade=mats.matte('#175050'),paper=mats.matte('#ffedb9');
  const sign=mats.glow('#fc4237'),black=mats.paint('#16132a');
  const board=later(()=>join(
    brick(0,0,0,1890,680,61,cedar,13),brick(0,24,-46,1832,632,41,jade),
    brick(0,19,-111,1870,26,150,metal),brick(591,45,-111,134,53,71,brass,6),
    ...list(5,j=>brick(j*85-500,46,-110,61,18,21,ivory,4))));
  const pencil=later(()=>join(lathe([[0,0],[5,17],[21,62],[21,584],[22,604],[21,645],[0,645]],6,
    j=>[dark,paper,brass,metal,red,red][j],{hard:true}),brick(0,112,-18,8,346,7,red)));
  const books=later(()=>join(...list(4,i=>at(join(
    brick(0,3,0,310,48,281,paper),brick(0,49,0,325,7,287,[red,jade,violet,blueGlass][i]),
    brick(0,0,-144,326,54,12,[red,jade,violet,blueGlass][i],3),
    ...both.map(d=>brick(129*d,0,-151,6,54,4,brass))),0,i*56,0,0,i*0.08))));
  const wing=later(()=>plate([[0,0],[18,38],[57,54],[49,7],[22,-11],[45,-33],[15,-37]],3,mats.glow('#78ffd9'),{fan:true}));
  function fairy(c,P,L,q,t,s=1) {
    if(s<=0)return;
    for(const d of both)draw(c,P,wing(),{at:q,turn:[0,d*(0.75+0.62*cos(15*t))+(d<0?PI:0),0],scale:s},L);
    pin(c,P,q,126*s,mint,0.84);
    const p=P.proj(q);if(p&&p[2]>70)star(c,p[0],p[1],15*s*P.f/p[2],gold);
  }
  function room(c,X,Y,P,t,L,dusk=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,tint('#432451','#13112f',dusk),'#ed815d','#632f50'));
    const face=(a,b,d,e,col)=>space.face(c,P,[a,b,d,e],col);
    face([-3650,-720,2100],[3650,-720,2100],[3650,1900,2100],[-3650,1900,2100],'#8d5048');
    for(let i=-4;i<=4;i++){
      const x=i*684;
      face([x-305,40,2090],[x+305,40,2090],[x+305,1610,2090],[x-305,1610,2090],tint('#ffcb82','#80476c',dusk));
      for(let k=1;k<5;k++)space.seg(c,P,[x-306,k*330,2080],[x+306,k*330,2080],'#623644',11);
    }
    draw(c,P,board(),{at:[0,188,1590]},L);
    // Chalk equations and the clock over the board.
    for(let k=0;k<45;k++){
      const x=-796+k%9*118,y=733-floor(k/9)*92;
      const pts=list(7,i=>P.proj([x+i*13,y+31*noise(i+k*11),1518]));
      if(pts.every(Boolean))line(c,pts,'#cdefd3af',2);
    }
    const clock=P.proj([0,1096,1580]);
    if(clock){
      const r=149*P.f/clock[2];
      pose(c,clock[0],clock[1],r/100);
      disc(c,0,0,109,night);disc(c,0,0,96,white);
      for(let j=0;j<12;j++)line(c,[polar(0,0,j*PI/6,78),polar(0,0,j*PI/6,91)],ink,5);
      line(c,[[0,-74],[0,0],[58,0]],ink,7);line(c,[[0,0],polar(0,0,t*PI/30,83)],coral,3);c.restore();
    }
    face([-3340,-8,-2880],[3340,-8,-2880],[3340,-8,1420],[-3340,-8,1420],'#894739');
    for(let k=-6;k<4;k++){
      const z=371*k;
      for(let j=-6;j<6;j++){
        const x=j*530;
        face([x,-6,z],[x+526,-6,z],[x+526,-6,z+367],[x,-6,z+367],j%2?'#c57d50':'#bc6a45');
      }
    }
    for(const d of both)draw(c,P,books(),{at:[1131*d,0,667]},L);
    space.face(c,P,[[-930,0,-692],[930,0,-692],[930,0,692],[-930,0,692]],tint('#ffe6ae','#a18088',dusk));
    for(let j=-14;j<=14;j++)space.seg(c,P,[-930,1,46*j],[930,1,j*46],'#5d657770',1.8);
    space.seg(c,P,[-821,1,-685],[-821,1,685],'#cc5856',4);
    for(let i=0;i<18;i++)space.seg(c,P,[-943,4,i*74-628],[-882,4,i*74-628],night,6);
    for(let i=0;i<71;i++){
      const q=P.proj([(noise(i+42)*2-1)*1150,frac(noise(i)+t*0.029)*813,-612+noise(i+53)*1810]);
      if(q&&q[2]>120)disc(c,q[0],q[1],1.7,'#ffedbd9e');
    }
  }
  // The pencil draws these same outlines that rise out of the paper.
  const mask=[[-143,69],[-212,191],[-196,36],[-137,-66],[-59,-121],[0,-147],[59,-121],[137,-66],[196,36],[212,191],[143,69],[70,110],[0,68],[-70,110],[-143,69]];
  const eyes=d=>[[17*d,8],[112*d,54],[96*d,4],[54*d,-19]];
  const teeth=list(9,i=>[(i-4)*22,-51-29*(i%2)]);
  function sketch(c,P,a,scale=1,offset=[0,3,0]){
    let count=32*a;
    for(const shape of [mask,eyes(-1),eyes(1),teeth]){
      for(let i=1;i<shape.length;i++){
        const loc=p=>vec.add(offset,[p[0]*scale,0,p[1]*scale]);
        const q=loc(shape[i-1]),v=vec.mix(q,loc(shape[i]),unit(count));
        if(count>0)space.seg(c,P,q,v,'#291937',7*scale);
        if(count<=1)return v;
        count--;
      }
    }
    return offset;
  }
  const demon=later(()=>join(
    at(ball(117,black,12,8),0,0,11,0,0,0,[1.33,1.11,0.89]),
    ...both.flatMap(d=>[
      at(plate([[0,61],[78,104],[157,63],[131,-56],[0,-139]].map(([x,y])=>[d*x,y]),77,violet,{bevel:9}),0,0,-99),
      at(plate(eyes(d),14,sign,{bevel:3}),0,0,-112),
      at(plate([[0,16],[73,79],[148,71],[36,1]].map(([x,y])=>[d*x,y]),19,brass,{bevel:4}),0,0,-124),
      tube([[d*110,1,0],[d*177,43,3],[d*203,126,0],[d*211,202,-16]],u=>max(1,54*(1-u)),9,brass)
    ]),...list(7,j=>at(plate([[-11,0],[11,0],[0,-34]],13,ivory),30*(j-3),-38-abs(j-3)*3,-112))
  ));
  function monster(c,P,L,t,h,s,angle=0,lean=0,offset=[0,0,0]){
    if(s<=0.01)return;
    const q=vec.add(offset,[0,h,0]),R=turn(lean,angle,0.12*sin(2*t));
    for(let k=0;k<7;k++){
      const a=k*tau/7+t*0.62;
      const points=list(10,i=>{
        const u=i/9,r=s*u*(338+62*sin(t*3+k));
        return vec.add(offset,[cos(a+u)*r,lerp(h,4,u)+92*s*sin(PI*u),sin(a+u)*r]);
      });
      draw(c,P,tube(points,u=>s*(34-32*u),6,black),{},L);
    }
    draw(c,P,demon(),{at:q,R,scale:s},L);
    for(const d of both)pin(c,P,vec.add(q,vec.app(R,[d*65,17,-131]),s),76*s,coral,0.79);
  }
  const tyres=later(()=>join(at(lathe([[0,0],[21,0],[25,3],[25,16],[22,19],[0,19]],14,dark),-9,0,0,0,0,-PI/2),
    ...both.map(d=>at(loop(16,2.4,metal,12),d*10,0,0,0,PI/2)),
    ...list(5,i=>at(block(23,14,3,brass),0,0,0,i*tau/5))));
  // Negative z is the nose. Five different rooflines, lamps and spoilers.
  const bodies=later(()=>colours.map((col,i)=>{
    const paint=mats.paint(col),h=[28,47,32,43,26][i];
    return join(brick(0,13,0,108,31,194,paint,8),brick(0,10,0,111,9,196,dark,3),
      brick(0,36,1,104,15,184,paint,6),brick(0,47,11,94,h,99,blueGlass,12),
      brick(0,h+43,13,87,9,79,paint,4),brick(0,52,-66,15,2,46,ivory),
      brick(0,h+53,14,13,2,77,ivory),
      brick(0,20,-98,49,16,6,black),...both.flatMap(d=>[
        brick(d*37,29,-98,24,12,8,windowLit,2),brick(d*37,24,97,27,12,5,sign),
        brick(d*52,26,0,7,14,49,ivory),brick(d*32,45,78,6,23,8,dark),
        brick(d*46,49,8,4,h,9,paint)]),
      brick(0,66,79,i===1?93:119,8,27,paint,3),
      ...list(i+1,j=>brick(0,26+j*4,-102,33,2,2,metal)));
  }));
  function car(c,P,L,i,q,yaw,t,s=1,pitch=0,roll=0){
    const R=turn(pitch,yaw,roll),loc=v=>vec.add(q,vec.app(R,v),s);
    const v=P.proj(q);if(!v||v[2]<64)return;
    const items=M.faces(c,P,bodies()[i],{at:q,R,scale:s},L);
    for(const d of both)for(const e of both)items.push(...M.faces(c,P,tyres(),{at:loc([d*52,25,e*61]),R:vec.mul(R,turn(-t*11,0,0)),scale:s},L));
    spill(c,P,[q[0],4,q[2]],122*s,ink,0.52,'source-over');
    M.paint(items);
    for(const d of both){
      const p=loc([d*36,34,-102]);
      if(P.view(p)[2]<v[2])pin(c,P,p,47*s,gold,0.77);
      else pin(c,P,loc([d*36,28,99]),23*s,coral);
    }
  }


  function blot(c,P,t,r){
    for(let i=0;i<33;i++){
      const a=i*2.4,k=i?noise(i+444):0;
      const x=r*k*cos(a),z=r*k*sin(a),b=r*(i?0.11+0.13*noise(i+62):0.7);
      space.face(c,P,list(15,j=>[x+b*cos(j*tau/15),3,z+b*sin(j*tau/15)]),i%3?'#20142e':'#281733');
    }
    for(let k=0;k<34;k++){
      const a=t+k*2.4,u=frac(0.59*t+noise(11+k));
      const q=P.proj([r*u*cos(a),r*sin(PI*u)*noise(k),r*u*sin(a)]);
      if(q)disc(c,q[0],q[1],7*(1-u),ink);
    }
  }
  const lit=()=>lighting([lamp([-490,309,-286],gold,1.14,545),lamp([0,219,-218],coral,0.77,318)],0.59,0.5);
  async function charge({rotor}) {
    const {X,Y,k,place,vector,shoot}=theatre(),b=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('turboranger','after'),-120,-112,240,545);
    await shoot(42000,(c,f,t)=>{
      const L=lit(),exit=rise(t,40,42),cut=rise(t,33,35);
      const s=lerp(min(Y/377,2.78),b.width/240/k,exit);
      const x=exit*((b.left+b.width/2)/k-X),y=lerp(-148*s*rise(t,34,38),(b.top+b.height*112/545)/k-Y,exit);
      place(key,x,y,s,0,cut*(1-exit));
      c.globalAlpha=f.globalAlpha=gate(t,0,0.74,40,42);
      const travel=rise(t,0,5),u=rise(t,9,15.7),rush=rise(t,16,21),zoom=rise(t,26.2,32.8);
      if(t<33.3){
        let P=cam([603*(1-travel),lerp(442,1181,travel)-856*u,-1476+1226*travel-630*u],
          [0,540*(1-travel)+167*u,315*(1-travel)]);
        const bug=[315*cos(t*1.7),153+54*sin(4*t),-387-35*sin(t)];
        if(t>=18.9){
          const pan=rise(t,19,26);
          P=cam([-771+639*pan+184*zoom,224-148*zoom,-982+324*zoom],
            [-387+355*pan+77*zoom,64-38*zoom,-412-60*zoom]);
        }
        room(c,X,Y,P,t,L,rise(t,8,14));
        if(t<13){
          const point=sketch(c,P,rise(t,2.8,9.4)*0.88,1.46);
          const q=vec.add(point,[121*rise(t,9,12),796*rise(t,9.2,11.5),0]);
          layer(c,1-rise(t,10.65,12.5),()=>draw(c,P,pencil(),{at:q,turn:[0.36,0.11,-0.41+t*0.012]},L));
          if(t<4)layer(f,gate(t,0.48,1,2.99,3.97),()=>title(f,Y,'15 : 00',gold));
        }
        if(t>9){
          blot(c,P,t,344*rise(t,9,14));
          monster(c,P,L,t,u*(267+46*sin(t*2.8)),u*1.3,0.4*sin(t),-1.57*(1-u));
        }
        if(t>=13.8){
          for(let i=0;i<5;i++){
            const j=[1,3,0,2,4][i],go=rise(t,19+i*0.61,21.26+i*0.61);
            const q=[(i-2)*185,5,-399-1073*(1-rise(t,13.8+i*0.26,17.4+i*0.26))];
            car(c,P,L,j,q,0.12*(2-i)-0.45*zoom,t*go,0.76+0.17*go);
            pin(c,P,[q[0],102,q[2]-19],139,colours[j],gate(t,19+i*0.61,20+i*0.61,21+i*0.61,23+i*0.61));
          }
          const path=[lerp(bug[0],lerp(-410,396,rise(t,19.5,23.7)),rush),bug[1]+71*rise(t,24,26),bug[2]];
          fairy(c,P,L,path,t,gate(t,14,16,25,26.6));
        }
      }
      if(t>31){
        const v=rise(t,31,33.2);
        layer(c,v,()=>{
          box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,night,'#8f3b26',ink));
          pose(c,x,y,1,-1.3*t);
          for(let i=0;i<64;i++){
            const a=i*tau/64;
            line(c,[polar(0,0,a,242),polar(0,0,a+0.04,i%4?325:451)],i%4?gold:coral,12);
          }
          c.restore();
        });
        const P=cam([0,0,-660],[0,0,0]);
        layer(f,v*(1-cut),()=>draw(f,P,tyres(),{R:vec.mul(turn(0,PI/2,0),turn(t*4,0,0)),scale:6},L));
        if(t>35)fairy(f,P,L,[184*cos(t*2),-y*0.7+105*sin(t*2),0],t,gate(t,35,36,39,40));
      }
    }).finished;
  }

  // One continuous lap in board coordinates. A ruler pivots across the
  // gutter. The cars use the moving end as a springboard, then the ink
  // forces them into a sideways slide. Only the overhead view shows why.
  const ruler=later(()=>join(brick(0,0,0,326,14,673,brass,3),
    ...list(33,i=>brick(-119,14,20*i-320,i%5?24:55,2,4,dark))));
  const eraser=later(()=>join(brick(0,0,0,149,89,199,ivory,9),brick(0,1,0,155,91,111,blueGlass,5),
    ...list(3,i=>brick(0,92,-34+i*27,133,2,12,paper))));
  // A common bend centre keeps the lanes concentric. The ruler is
  // hinged at its low end, so wheels and ramp use the same rotation.
  const slope=t=>0.21*gate(t,16,23.5,27.8,32);
  const bearing=i=>tau*i/5+0.35;
  function stunt(t,i){
    const lane=(i-2)*134, radius=355+lane;
    if(t<11){
      const u=t/11,w=156*sin(tau*u)**2;
      return {x:235+lane-w,z:608-1020*u,y:4,yaw:atan2(156*tau*sin(2*tau*u),1020),pitch:0,roll:0};
    }
    if(t<16){
      const a=PI*rise(t,11,16);
      return {x:-120+radius*cos(a),z:-412-radius*sin(a),y:4+16*rise(t,15,16),yaw:a,pitch:0,roll:0};
    }
    const start=24+0.29*i,land=start+3,angle=slope(t);
    if(t<start){
      const l=673*phase(t,16,start);
      return {x:-475-lane,z:-412+l*cos(angle),y:20+l*sin(angle),yaw:PI,pitch:angle,roll:0};
    }
    if(t<land){
      const u=(t-start)/3;
      return {x:-475-lane+174*u*u,z:-412+673*cos(0.21)+333*u,
        y:lerp(20+673*sin(0.21),4,u)+898*u*(1-u),
        yaw:PI+0.61*u*u,pitch:lerp(0.21,-0.35,u)*(1-rise(u,0.89,1)),roll:tau*rise(u,0.06,0.91)};
    }
    if(t<34){
      const u=rise(t,land,34);
      return {x:-301-lerp(lane,164*(i-2),rise(t,27,30))+687*u,z:lerp(-79+673*cos(0.21),344,u)+76*sin(PI*u),
        y:4,yaw:lerp(PI+0.61,1.5*PI,u)+0.48*sin(PI*u),pitch:0,roll:0};
    }
    // Fan out along concentric arcs before spreading around the page.
    const u=rise(t,34,43.6),a=lerp(0.72+lane/750,bearing(i),u),x=386-164*(i-2);
    const r=lerp(hypot(x,344),556,u);
    const b=lerp(atan2(344,x),a,u);
    return {x:r*cos(b),z:r*sin(b),y:4,yaw:lerp(-PI/2,-b-0.68,u),pitch:0,roll:0};
  }
  function track(i,t) {
    const u=phase(t,43.6,52.3),v=rise(t,52.3,57.6);
    const theta=bearing(i)+tau*2*u/5;
    const r=556-355*sin(PI*u)**2;
    return [lerp(r*cos(theta),954*cos(theta+0.21),v),4,lerp(r*sin(theta),922*sin(theta+0.21),v)];
  }
  function rubber(c,P,i,t){
    const n=60*phase(t,43.6,52.3);
    for(let k=0;k<n;k++) {
      const p=track(i,43.6+k*8.7/60),q=track(i,43.6+min(k+1,n)*8.7/60);
      const a=P.proj(p),b=P.proj(q);if(!a||!b)continue;
      const w=min(72,45*P.f/a[2]);
      line(c,[a,b],ink,w);line(c,[a,b],colours[i],w*0.53);
      line(c,[a,b],white,w*0.12);
    }
  }
  function race(c,X,Y,t){
    const L=lit(),focus=stunt(t,0),a=t*0.48;
    const {x,y,z}=focus;
    let P;
    if(t<11)P=cam([x+178+164*cos(a),235+68*sin(a),z-666],[x+205,y+68,z],868);
    else if(t<16)P=cam([-115,1399,-1370],[-120,3,-610]);
    else if(t<27){
      const u=rise(t,20,25);
      P=cam([178+77*u,265+205*u,z+260-534*u],[x-165,y+39,z],810);
    }else if(t<35)P=cam([x+192*cos(a),296,z-805],[x-255,76,z],817);
    else if(t<43.6){
      const u=rise(t,35,43.6);
      P=cam([1327*cos(a)*(1-u),566+852*u,-1160],[0,108,0]);
    }else{
      const u=rise(t,43.6,49.5),v=rise(t,53,60);
      P=cam([0,1418+215*u-1103*v,-1160+1152*u-1079*v],[0,172*v,0]);
    }
    room(c,X,Y,P,t,L,0.58);
    blot(c,P,t,128+170*gate(t,0,8,35,42)+89*sin(t*0.81));
    const tilt=slope(t);
    for(const d of both)draw(c,P,ruler(),{at:[-475+163*d,3+336.5*sin(tilt),-412+336.5*cos(tilt)],turn:[-tilt,0,0]},L);
    // Inky skids and the short lines of a speed drawing stay on the page.
    if(t<43)for(let i=0;i<5;i++)for(let j=0;j<18;j++){
      const p=stunt(t-j*0.08,i),q=stunt(t-(j+1)*0.08,i);
      if(p.y>15||q.y>15)continue;
      for(const d of both) {
        const wheel=v=>[v.x+d*38*cos(v.yaw),7,v.z-d*38*sin(v.yaw)];
        space.seg(c,P,wheel(p),wheel(q),rgba(ink,0.49-j*0.026),4.5);
      }
    }
    const queue=[];
    for(let i=4;i>=0;i--){
      const q=stunt(t,i),w=rise(t,43.6,44);
      const h=t>=43.6?track(i,t):[q.x,q.y,q.z];
      if(t>=43.6){
        rubber(c,P,i,t);
        const time=min(t,57.6),a=track(i,time-0.03),b=track(i,time+0.03);
        const delta=atan2(a[0]-b[0],a[2]-b[2])-0.68-q.yaw;
        q.yaw+=atan2(sin(delta),cos(delta))*w;
      }
      const d=P.view(h)[2];
      if(d>0)queue.push({d,draw(){
        car(c,P,L,i,h,q.yaw,t,0.67,q.pitch,q.roll);
        const p=P.proj(h);
        if(p&&t>25) {
          sparks(c,p,t-27-0.29*i,gold,164,34);
          if(t>=43.6&&t<52.3)glow(c,p[0],p[1],76,colours[i],0.51);
        }
      }});
    }
    for(let j=0;j<7;j++){
      const v=phase(t,3+j*1.1,4.8+j*1.1),u=rise(t,8+j,10+j);
      if(!v||u===1)continue;
      const h=[(j%2?1:-1)*(393+u*476),422*(1-v)+132*sin(u*PI),424-137*j];
      if(P.view(h)[2]<100)continue;
      queue.push({d:P.view(h)[2],draw(){
        layer(c,gate(P.view(h)[2],100,300,5000,6000)*gate(v,0,0.23,1.1,1.2)*(1-rise(u,0.53,1)),()=>draw(c,P,eraser(),{at:h,turn:[v*tau,u*4,j*0.2+u*3]},L));
        sparks(c,P.proj(h),t-4.8-j*1.1,white,127,20);
      }});
    }
    if(t>42) {
      const u=rise(t,42,47);
      for(let i=0;i<85*u;i++){
        const v=k=>[560*cos(k*tau/85),5,560*sin(k*tau/85)];
        space.seg(c,P,v(i),v(i+1),ink,8);
      }
    }
    // Keep the pursuing mask behind the racers during the low tracking
    // shots. It lunges across the paper once the camera clears the desk.
    const follow=1-rise(t,34,38),side=gate(t,11,15,25,27);
    const offset=[(x-209-side*613)*follow,0,(z+507-434*side)*follow];
    const height=251+72*cos(t*2.7);
    const size=0.81+0.52*rise(t,32,37)-0.69*gate(t,39,47,53,58);
    const depth=P.view(vec.add(offset,[0,height,0]))[2];
    if(depth>0)queue.push({d:depth,draw(){
      monster(c,P,L,t,height,size,0.45*sin(t*0.63)-side,-1.43*gate(t,43,49,53,59),offset);
    }});
    space.paint(queue);
    const action=gate(t,3,6,9,11)+gate(t,21,24,27,29)+gate(t,30,31,34,35);
    if(action)hatching(c,X,Y,t,action,white);
    // A tide of ink follows the drift across the paper.
    if(t<40)for(let j=0;j<13;j++){
      const h=stunt(t-4-j*0.17,4);
      const q=P.proj([h.x+84*sin(j*4),max(16,h.y),h.z]);
      if(q&&q[2]>225)disc(c,q[0],q[1],min(68,39*P.f/q[2]),rgba(ink,0.42*rise(q[2],225,411)*(1-rise(t,36,40))));
    }
    fairy(c,P,L,[x,145+y+46*sin(t*3),z-136],t,0.54*gate(t,0,0.8,32,36));
  }


  function trail({pieces,duration,robot}){
    const {X,Y,k,vector,place,shoot}=theatre(),m=robot.getScreenCTM();
    const stamp=vector(root.SentaiRobot.render([10],{cradle:false}),-200,-164,400,560);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(c,f,t)=>{
      const end=rise(t,60,64),v=rise(t,55,59.8);
      c.globalAlpha=gate(t,0,0.75,60,64);
      race(c,X,Y,t);
      const x=lerp(0,(m.e+m.a*200)/k-X,end),y=lerp(-Y-261+(Y+261)*v,(m.f+m.d*164)/k-Y,end);
      const s=lerp(5.81,m.a/k,end);
      place(stamp,x,y,s,0,v);
      if(v>0&&v<1)glow(f,x,y,330,gold,0.41*sin(PI*v));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  const robotParts=later(()=>({body:M.robot([1,2,3,4,5,6,9]),die:M.robot([10]),look:M.robotLook(),
    arms:both.map(d=>{
      const mesh=M.robot([7,8]);
      const F=mesh.F.filter(f=>mesh.V[f.v[0]][0]*d>0);
      return at({V:mesh.V,F},-72*d,-397,0);
    })}));
  function hatching(c,X,Y,t,power,col){
    for(let j=0;j<74;j++){
      const a=j*2.399,r=0.62+frac(t*1.26+noise(j))*0.62;
      const mark=u=>[1.29*X*cos(a)*u,1.26*Y*sin(a)*u];
      line(c,[mark(r),mark(r+0.44)],rgba(col,power*0.41),1+3*noise(j+54));
    }
  }
  function seal(c,P,t,paint){
    const col=paint?'#c32335':ink;
    const f=paint?0.81+0.19*rise(t,0,0.85):1;
    for(let k=0;k<5;k++){
      const p=u=>track(k,43.6+8.7*u).map(x=>x*f);
      for(let i=0;i<52;i++){
        space.seg(c,P,p(i/52),p((i+1)/52),col,16);
        space.seg(c,P,p(i/52),p((i+1)/52),paint?'#ff9470':colours[k],5);
      }
    }
    for(const r of [560,578])for(let k=0;k<80;k++){
      const pt=j=>[f*r*cos(j*tau/80),6,f*r*sin(j*tau/80)];
      space.seg(c,P,pt(k),pt(k+1),col,6);
    }
    if(t>0)sketch(c,P,rise(t,0,0.68),0.96,[0,8,0]);
  }
  function verdict(c,X,Y,t){
    const L=lit(),{body,die,look}=robotParts();
    const u=rise(t,0,5.5),jump=gate(t,10,17,19,21.75);
    const tilt=rise(t,14,21.75),hit=rise(t,21.2,21.75),away=rise(t,26,31.3);
    const lift=rise(t,6,13),high=gate(t,8,15,18,21.7),read=rise(t,27,33);
    const a=0.67*sin(t*0.63)*u*(1-read);
    const quake=gate(t,21.55,21.8,21.95,22.68);
    const dist=915+733*u+63*high+408*read;
    const P=cam([dist*sin(a),469+957*high+1508*read+quake*41*sin(40*t),-dist*cos(a)*(1-0.99*read)],
      [0,403*(1-u)+308*u+574*jump+307*gate(t,12.8,15,16.65,18.2)-303*read,551*(1-u)+513*(1-tilt)*u],1003);
    room(c,X,Y,P,t,L,0.64*(1-hit));
    seal(c,P,t-22,hit>0.5);
    // Enter along the last five tyre paths. Keep clear of the feet,
    // then turn away before the downstroke. Split the pass at the robot
    // so the rear cars can't paint over the front of the chest.
    const racers=list(5,j=>{
      const v=rise(t,0,6),out=rise(t,16,20.8);
      const a=bearing(j)+tau*2/5+0.21+t*0.64;
      const radius=lerp(945,774,v)+1450*out;
      const h=[radius*cos(a),7,radius*sin(a)];
      return {j,h,a,depth:P.view(h)[2]};
    });
    const cars=front=>{
      for(const {j,h,a,depth} of racers){
        if((depth<P.view([0,0,548*(1-tilt)])[2])!==front||depth<130)continue;
        layer(c,rise(depth,130,355)*(1-rise(t,18,20.7)),()=>car(c,P,L,j,h,-a, t,0.67));
      }
    };
    cars(false);
    const size=(1-rise(t,20.3,21.72))*(0.94+0.56*sin(PI*lift));
    const drawInk=()=>{if(size>0){
      blot(c,P,t,247*size);
      monster(c,P,L,t,149*size,size*0.82,sin(t)*0.37,-1.17*high);
    }};
    if(t>=13)drawInk();
    // Pivot about the centre of the installed chest. On the downstroke
    // the front of the blue die is parallel to the paper.
    const tuck=gate(t,7.7,9.93,10.15,12.07),spin=rise(t,12.2,18.9);
    const rot=turn(-PI/2*tilt-0.17*tuck,0.58*sin(tau*spin),tau*spin+sin(t*0.72)*0.08*jump);
    const scale=1+0.57*rise(t,1,10);
    const mid=[102*sin(spin*tau)+2816*away,371*scale+481*jump+97*sin(spin*PI)-(371*scale-48)*hit+764*away,548*(1-tilt)];
    const pos=vec.sub(mid,vec.app(rot,[0,371*scale,0]));
    const stampAt=vec.add(pos,vec.app(rot,[0,0,-267*(1-rise(t,0.7,3.7))]));
    if(away<1)layer(c,1-rise(away,0.51,0.92),()=>{
      spill(c,P,[0,9,mid[2]],344,ink,0.39,'source-over');
      const parts=[...M.faces(c,P,body,{at:pos,R:rot,scale},L,{look}),...M.faces(c,P,die,{at:stampAt,R:rot,scale},L,{look})];
      for(let i=0;i<2;i++){
        const d=both[i],stretch=gate(t,5.3,9.7,16,20.6);
        const R=vec.mul(rot,turn(-0.44*tuck,0,d*(2.27*stretch+0.56*tilt)));
        const joint=vec.add(pos,vec.app(rot,[72*d,397,0]),scale);
        parts.push(...M.faces(c,P,robotParts().arms[i],{at:joint,R,scale},L,{look}));
        if(jump>0&&spin<1){
          const tip=P.proj(vec.add(joint,vec.app(R,[15*d,-183,0]),scale));
          if(tip)glow(c,tip[0],tip[1],83,gold,jump*0.74*(1-rise(spin,0.8,1)));
        }
      }
      M.paint(parts);
      sparks(c,P.proj(mid),t-3.6,gold,216);
    });
    if(t<13)drawInk();
    cars(true);
    const slam=gate(t,18.1,21.5,21.93,23.1);
    if(slam)hatching(c,X,Y,t,slam,gold);
    if(t>21.7){
      const origin=P.proj([0,10,0]);
      const impact=gate(t,21.7,22.05,22.2,24.6);
      if(impact&&origin) {
        for(let i=0;i<33;i++) {
          const theta=tau*i/33;
          const r=impact*(205+451*noise(270+i));
          const map=(a,d)=>[origin[0]+d*cos(a),origin[1]+d*0.48*sin(a)];
          poly(c,[map(theta-0.16,38),map(theta,r),map(theta+0.18,38)],rgba(i%2?gold:coral,impact*0.67));
        }
        glow(c,origin[0],origin[1],379,gold,0.61*impact);
      }
      for(let j=0;j<76;j++){
        const a=j*2.4,v=phase(t,21.7+noise(j)*0.74,24+3.6*noise(j+374));
        if(v===1||!v)continue;
        const p=[v*1236*cos(a),674*sin(PI*v)*noise(j+24),v*1244*sin(a)];
        const q=P.proj(p);
        if(!q||q[2]<120)continue;
        pose(c,q[0],q[1],min(4,P.f/q[2]),a+t*4);
        box(c,-22,-16,44,32*cos(a+t*2),j%2?white:colours[j%5]);c.restore();
      }
      for(let j=0;j<3;j++){
        const u=phase(t,21.7+j*0.27,24.9+j*0.66);
        const ring=list(91,k=>P.proj([u*1238*cos(k*tau/90),12,u*1238*sin(k*tau/90)])).filter(Boolean);
        if(u>0&&u<1)line(c,ring,rgba(coral,1-u),33*(1-u));
      }
      sparks(c,P.proj([0,16,0]),t-21.7,gold,628,136);
    }
    if(t>30.4){
      const v=rise(t,30.4,31.48);
      pose(c,0,308,1+1.2*(1-v),-0.14);
      layer(c,v,()=>{
        c.strokeStyle='#b9322e';c.lineWidth=8;c.strokeRect(-256,-67,512,118);
        label(c,0,17,'DETENTION',76,'#b9322e');
      });
      c.restore();
    }
  }
  function margin(c,X,Y,t){
    const pan=rise(t,0,10.8);
    const P=cam([-586+1285*pan,380+323*pan,-873],[lerp(-532,620,pan),97,-445]);
    const L=lit();
    room(c,X,Y,P,t,L);
    seal(c,P,1,true);
    const x=-727+139*t;
    car(c,P,L,0,[x,4,-528],-PI/2,t,0.72);
    for(let i=0;i<22;i++){
      const a=x-90-i*41;
      space.seg(c,P,[a,5,-535],[a-19,5,-535],ink,5);
    }
    fairy(c,P,L,[x+26,131+49*sin(t*2.7),-556+44*sin(t)],t,0.52);
    draw(c,P,pencil(),{at:[698,25,-141],turn:[0,0,PI/2]},L);
  }
  async function land(){
    const {X,Y,shoot}=theatre();
    await shoot(46000,(c,_front,t)=>{
      c.globalAlpha=gate(t,0,0.8,43.8,46);
      if(t<34)verdict(c,X,Y,t);
      else margin(c,X,Y,t-34);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:64000,wake:false,trail,land};
  themes.turboranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
