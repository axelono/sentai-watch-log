// Zyuranger · The Other Side of the Page
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,polar,line,poly,disc,fade,glow,
    light,deep,frac,label,space,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,floor,max,min}=Math;
  const ink='#231627',gold='#ffb633',ivory='#fff1cc',lava='#ff5224',sides=[-1,1];
  const ZY_TEAM = ['#d63a2f', '#2b2b30', '#2f6fd6', '#f2c230', '#ef7fb4'];   // Tyrannosaurus, Mastodon, Triceratops, sabre-tooth, Pteranodon
  const ZY_EDGE = ['#ffb3a0', '#c9c2b4', '#b8d4ff', '#fff0b0', '#ffd0e6'];   // a rim, so the black shows on the dusk and on the rock
  // The five guardian beasts, side on, facing right, feet on 0 0, about 120 long (the Pteranodon is drawn flying,
  // its middle on 0 0). Each is the body in the member's colour with a pale rim; behind it the far legs (and the
  // spines, plates or ear that stick out) a shade darker; inside it, clipped to the body, a darker back, a lighter
  // belly, stripes and patches, and lines for muscles, folds and fur; over it the ivory teeth, horns, fangs and claws,
  // an eye with a brow and a glint.
  const ZY_BEASTS = [
    { // Tyrannosaurus
      body: 'M-70 -36 Q-40 -50 -16 -50 Q4 -58 18 -66 L46 -68 Q60 -66 60 -56 L42 -52 L54 -48 Q38 -38 24 -40 Q18 -30 14 -26 L22 -24 L20 -20 L12 -21 Q8 -14 8 -8 L13 0 L2 0 L-2 -10 L-8 0 L-19 0 Q-16 -16 -24 -26 Q-44 -32 -70 -36 Z',
      far: 'M-58 -40 l4 -5 l3 4 Z M-44 -44 l4 -6 l3 5 Z M-30 -47 l4 -6 l3 5 Z M-16 -50 l4 -6 l3 5 Z M-2 -54 l4 -6 l3 5 Z M10 -60 l4 -6 l3 5 Z',
      back: 'M-70 -37 Q-40 -51 -16 -51 Q4 -59 18 -67 L46 -69 Q60 -67 61 -57',
      belly: 'M24 -40 Q16 -30 10 -14 M8 -10 Q-4 -16 -22 -24 Q-44 -31 -70 -35',
      spots: 'M-48 -45 l3 -2 l2 9 l-3 1 Z M-36 -48 l3 -2 l2 10 l-3 1 Z M-24 -50 l3 -2 l2 10 l-3 1 Z M-12 -51 l3 -2 l2 10 l-3 1 Z M0 -55 l3 -2 l2 9 l-3 1 Z M55.5 -62.5 l2.2 0 l0 1.2 l-2.2 0 Z',
      lines: 'M-22 -24 Q-14 -14 -4 -12 M42 -52.4 L59 -56 M20 -48 q3 4 2 9 M27 -50 q3 4 2 9 M2 -10 l5 -1 M-58 -36 l2 -3 M-48 -33 l2 -3',
      ivory: 'M45 -52.7 l1.2 2.8 l1.2 -3.1 Z M49 -53.6 l1.2 2.8 l1.2 -3.1 Z M53 -54.4 l1.2 2.8 l1.2 -3.1 Z M57 -55.3 l1.1 2.6 l1.1 -2.9 Z M46 -50.6 l1 -2.4 l1 2.7 Z M50 -49.3 l1 -2.4 l1 2.7 Z M22 -24 l2.8 1.4 l-2.9 0.8 Z M13 0 l3.2 -0.3 l-3.2 -2.4 Z M-8 0 l3.2 -0.3 l-3.2 -2.4 Z',
      brow: 'M35 -64 Q40 -68 45 -64', eye: [40, -61], head: [30, -58], len: 130 },
    { // Mastodon
      body: 'M-52 -4 L-52 -30 Q-54 -54 -30 -62 Q-6 -68 14 -60 Q30 -58 36 -46 Q46 -36 44 -20 Q42 -8 48 -2 L42 0 Q35 -8 34 -22 L30 -24 L30 0 L18 0 L17 -20 L-30 -20 L-30 0 L-41 0 L-41 -18 Q-46 -12 -52 -4 Z',
      far: 'M24 -22 L25 -1 L35 -1 L34 -22 Z M-36 -22 L-35 -1 L-25 -1 L-24 -22 Z M-52 -12 q-5 6 -3 12 l3 -1 q-1 -5 2 -8 Z',
      back: 'M-53 -30 Q-54 -55 -30 -63 Q-6 -69 14 -61 Q30 -59 37 -46',
      belly: 'M-41 -19 L17 -20 M-52 -6 L-52 -26',
      spots: 'M6 -56 Q-6 -50 -2 -34 Q8 -28 16 -40 Q15 -51 6 -56 Z',
      lines: 'M-48 -36 l-3 6 M-44 -46 l-3 6 M-36 -54 l-2 7 M-26 -58 l-1 7 M-14 -60 l0 7 M-2 -61 l1 7 M-40 -30 l-2 6 M-30 -38 l-2 7 M-18 -44 l-1 7 M-6 -46 l0 7 M-34 -26 l-1 5 M-22 -30 l-1 6 M-10 -32 l0 6 M2 -26 l1 5 M24 -30 l1 6 M-26 -10 l0 5 M22 -12 l0 5 M37 -30 l6 -1 M38 -22 l6 0 M40 -14 l6 1 M43 -7 l5 1 M4 -50 q3 6 1 12',
      ivory: 'M19 0 q2 -2.6 4 0 Z M24 0 q2 -2.6 4 0 Z M-40 0 q2 -2.6 4 0 Z M-35 0 q2 -2.6 4 0 Z',
      brow: 'M22 -51 Q26 -53.5 30 -50', eye: [26, -48], tusk: 'M34 -30 Q52 -26 58 -42', head: [30, -44], len: 115 },
    { // Triceratops
      body: 'M-64 -22 Q-42 -38 -14 -40 Q6 -42 18 -34 L22 -50 Q26 -64 36 -58 L40 -46 L58 -52 L46 -42 L50 -38 L62 -34 Q54 -24 40 -22 L31 -18 L31 0 L20 0 L18 -16 L-20 -16 L-22 0 L-33 0 L-33 -18 Q-48 -20 -64 -22 Z',
      far: 'M24 -20 L25 -1 L35 -1 L34 -20 Z M-28 -18 L-27 -1 L-17 -1 L-16 -18 Z M-46 -30 l5 -7 l5 4 Z M-34 -35 l5 -7 l5 4 Z M-22 -38 l5 -7 l5 4 Z M-10 -40 l5 -7 l5 4 Z M2 -40 l5 -6 l5 4 Z',
      back: 'M-64 -23 Q-42 -39 -14 -41 Q6 -43 18 -35',
      belly: 'M-33 -17 L18 -15 M31 -19 L40 -22',
      spots: 'M21 -46 Q24 -60 34 -56 Q31 -48 27 -40 Z M-40 -30 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-24 -34 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-8 -35 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z',
      lines: 'M-10 -30 q4 4 0 8 M0 -31 q4 4 0 8 M-26 -24 Q-27 -19 -25 -16 M26 -24 Q29 -20 27 -17 M51 -33 L43 -29 M18 -34 L28 -40',
      ivory: 'M40 -46 L58 -52 L46 -42 Z M52 -37.5 L55 -45 L57.5 -36.5 Z M21 -48 l-4 -2 l4 -2 Z M23 -55 l-3 -4 l4 0 Z M28 -60 l0 -5 l4 3 Z M33 -60 l3 -4 l1 5 Z M21 0 q2 -2.4 4 0 Z M26 0 q2 -2.4 4 0 Z M-32 0 q2 -2.4 4 0 Z M-27 0 q2 -2.4 4 0 Z',
      brow: 'M34 -40 Q38 -42.5 42 -39', eye: [38, -36], marks: 'M24 -48 Q30 -54 34 -46', head: [38, -36], len: 130 },
    { // sabre-toothed tiger
      body: 'M-56 -28 Q-50 -42 -38 -34 Q-20 -38 10 -36 Q22 -46 36 -42 L48 -35 Q50 -28 43 -26 L41 -12 L37 -24 L29 -22 Q24 -16 20 -14 L22 0 L13 0 L12 -12 L-20 -12 L-24 0 L-33 0 L-31 -16 Q-40 -22 -40 -30 Q-46 -34 -56 -28 Z',
      far: 'M16 -16 L18 -1 L26 -1 L24 -16 Z M-28 -14 L-29 -1 L-21 -1 L-20 -14 Z M24 -43 L26 -51 L31 -44 Z',
      back: 'M-38 -35 Q-20 -39 10 -37 Q22 -47 36 -43 L48 -36',
      belly: 'M-31 -13 L12 -13 M20 -15 Q26 -18 30 -22',
      spots: 'M-26 -37 l4 -1 l-1 10 l-2 0 Z M-14 -37.5 l4 -1 l-1 11 l-2 0 Z M-2 -37.5 l4 -1 l-1 11 l-2 0 Z M8 -37 l4 -2 l-1 10 l-2 0 Z M-48 -34 l3 -2 l1 6 l-2 1 Z M-56 -28 Q-54 -33 -50 -34 L-49 -30 Z M46 -36.5 l2 0 l0 1.6 l-2 0 Z',
      lines: 'M43 -31 Q46 -30 48 -33 M37 -24 L43 -26 M14 -30 Q20 -24 18 -16 M-30 -26 Q-26 -20 -28 -14 M30 -40 q2 4 0 8',
      ivory: 'M43 -26 L41 -12 L38.5 -24.5 Z M22 0 l2.6 -0.3 l-2.6 -2.2 Z M-24 0 l2.6 -0.3 l-2.6 -2.2 Z',
      whisk: 'M46 -31 l7 -2 M46 -30 l7 1 M45 -29 l6 3',
      brow: 'M32 -38.5 Q36 -41 40 -38', eye: [36, -35], head: [36, -32], len: 110 },
    { // Pteranodon, flying
      body: 'M-74 6 Q-44 -24 -8 -4 L2 -9 L0 -22 L12 -9 L40 -6 L12 -1 Q44 -24 74 6 Q34 -4 4 7 Q-34 -4 -74 6 Z',
      far: 'M-5 4 l-4 6 l1.6 0.6 l4 -6 Z M-1 5 l-3 6 l1.6 0.6 l3 -6 Z',
      back: 'M-74 5 Q-44 -25 -8 -5 M12 -2 Q44 -25 74 5',
      belly: 'M-74 7 Q-34 -3 4 8 Q34 -3 74 7',
      spots: 'M0 -22 L2 -9 L7 -12 Z M-6 -3 Q2 -8 10 -3 Q2 3 -6 -3 Z',
      lines: 'M-8 -4 Q-30 -12 -60 0 M-10 -2 Q-30 -4 -46 2 M-10 0 Q-24 2 -32 3 M12 -1 Q34 -12 60 0 M12 0 Q30 -4 46 2 M12 2 Q22 2 32 3 M14 -6 L38 -6',
      ivory: 'M-42.5 -11.5 l-2 -3.6 l3.6 1.4 Z M42.5 -11.5 l2 -3.6 l-3.6 1.4 Z',
      eye: [8, -6], head: [10, -6], len: 150, fly: true },
  ];

  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function veil(c,X,Y,q,col=ivory){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  // Reuse the engraved outlines. Bend the legs below the belly in opposing
  // directions, keeping the fur and striping registered to the near side.
  function beast(c,i,x,y,s,t,run=0,angle=0){
    if(!s)return;
    const B=ZY_BEASTS[i],col=ZY_TEAM[i],edge=ZY_EDGE[i],step=sin(t*9+i)*run;
    pose(c,x,y-abs(step)*5*abs(s),abs(s),angle);
    c.scale(Math.sign(s),1);
    const split=B.fly?0:-14;
    for(const far of [true,false]){
      for(const leg of [false,true]){
        c.save();
        c.beginPath();c.rect(-100,leg?split:-100,200,leg?100:100+split+0.3);c.clip();
        if(leg&&!B.fly)c.transform(1,0,step*(far?-0.72:0.72),1,-split*step*(far?-0.72:0.72),0);
        if(B.fly)c.scale(1,1+step*0.44);
        if(far)path(c,B.far,deep(col),edge,1);
        else{
          path(c,B.body,fade(c,0,-57,0,0,light(col,0.29),col,deep(col)),edge,1.35);
          c.save();c.clip(new Path2D(B.body));
          path(c,B.back,null,deep(col),9);path(c,B.belly,null,light(col),7);
          path(c,B.spots,deep(col));path(c,B.lines,null,deep(col),1.2);c.restore();
          if(B.tusk)path(c,B.tusk,null,ivory,4.6);
          if(B.whisk)path(c,B.whisk,null,ivory,0.7);
          if(B.marks)path(c,B.marks,null,edge,2);
          path(c,B.ivory,ivory,ink,0.5);
          if(B.brow)path(c,B.brow,null,deep(col),1.6);
          disc(c,...B.eye,2.9,ivory);disc(c,B.eye[0]+0.7,B.eye[1],1.6,ink);
        }
        c.restore();
      }
    }
    c.restore();
  }
  function burst(c,x,y,t,r,col=gold){
    if(t<=0||t>=1)return;
    const q=1-(1-t)**3;
    c.save();c.globalAlpha*=1-t;
    glow(c,x,y,r*(1-t),col);
    for(let j=0;j<60;j++){
      const a=j*2.4,l=r*(0.26+noise(j)*0.85);
      const [u,v]=polar(x,y,a,l*q);
      pose(c,u,v+q*q*r*0.27,0.4+noise(j+1)*1.3,a+q*5);
      poly(c,[[-18,0],[4,-7],[14,3],[-3,8]],j%3?col:ivory,ink,1);
      c.restore();
    }
    c.restore();
  }
  function fern(c,x,y,s,a,t,col){
    pose(c,x,y,s,a+0.09*sin(t*2+x));
    for(let j=0;j<14;j++){
      const h=j*13,b=h*h/440,w=13+33*sin(j*PI/14);
      for(const d of sides)poly(c,[[b,-h],[b+d*w,-h-25],[b+d*w*0.53,-h],[b,-h+6]],
        d<0?deep(col,0.22):col);
    }
    path(c,'M0 0 Q0 -108 74 -185',null,light(col,0.25),4);c.restore();
  }
  function guards({vector,place}){
    const pair=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([13],{cradle:false}),-27,-50,54,100);
      g.firstElementChild.setAttribute('viewBox',(173+34*d)+' 301 54 100');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(pair[d<0?0:1],...args);
  }

  const {join,move,warp,ball,tube,lathe,block,plate,mats,vec,turn,draw}=M;
  const jade='#43ffc1',blue='#41dcff',rose='#ff62a9',bone='#ffe7ae';
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const once=f=>{let cache;return ()=>cache??=f();};
  const at=(m,x,y,z,a=0,b=0,r=0)=>move(m,{at:[x,y,z],turn:[a,b,r]});
  const ell=(x,y,z,w,h,d,m)=>warp(ball(1,m,10,6),(a,b,c)=>[x+a*w,y+b*h,z+c*d]);
  const brick=(x,y,z,w,h,d,m,b=0)=>at(block(w,h,d,m,{bevel:b}),x,y-h/2,z);
  const spike=(a,b,r,m)=>tube([a,b],u=>r*(1-u)+0.4,7,m);
  const cam=(eye,target,f=800)=>space.aim(eye,target,0,{f,near:5});
  const L=M.lamps({amb:0.48,sky:'#b4e7ff',ground:'#a56a39',rim:'#ffdc7d',
    sun:{dir:[-0.54,0.88,-0.38],col:'#ffe9c4',power:1.54}});
  const moon=M.lamps({amb:0.37,sky:'#6592fa',ground:'#674769',
    sun:{dir:[0.41,0.81,-0.28],col:'#90e0ff',power:1.48}});
  const chalk=mats.matte(bone),bronze=mats.metal('#dd9343'),night=mats.matte('#23182c');
  const pupil=mats.glow('#fff361'),tooth=mats.paint(ivory),ruby=mats.glow('#ff4628');
  function alpha(c,u,f){
    if(u<=0)return;
    c.save();c.globalAlpha*=min(u,1);f();c.restore();
  }
  // One skeleton, two skins. All the poses share the same hips, neck and
  // jaw pivots so the museum fossil never shifts as its flesh grows back.
  const rex=[true,false].map(fossil=>once(()=>{
    const hide=fossil?chalk:mats.paint('#bd342c'),scale=fossil?chalk:mats.paint('#ee7439');
    const spine=tube([[0,124,70],[0,147,20],[0,158,-45],[0,198,-108]],fossil?9:39,10,hide);
    const ribs=many(10,i=>tube([[0,154,53-i*12],[37,134,53-i*12],[41,108,51-i*12],[15,87,44-i*12],
      [-15,87,44-i*12],[-41,108,51-i*12],[-37,134,53-i*12],[0,154,53-i*12]],4,6,chalk));
    const body=join(spine,...(fossil?ribs:[
      ell(0,127,0,59,58,101,hide),ell(0,112,-20,52,48,86,scale),
      ...many(10,i=>spike([0,172,-65+13*i],[0,209-i*3,-47+13*i],11,bronze)),
      ...sides.flatMap(d=>many(6,i=>spike([d*43,161,-37+13*i],[d*61,129,-26+13*i],7,night)))
    ]),...sides.map(d=>tube([[23*d,140,-55],[41*d,104,-70],[36*d,119,-105]],fossil?4:8,7,hide)));
    const skull=join(ell(0,12,-6,44,41,42,hide),ell(0,6,-56,40,31,53,hide),ell(0,-18,-63,34,8,46,night),
      ...sides.flatMap(d=>[ell(d*37,16,-31,9,18,19,night),
        ell(d*41,17,-34,7,8,8,fossil?night:pupil),ell(d*21,14,-98,7,6,7,night),
        tube([[d*35,40,5],[d*44,37,-32],[d*29,24,-68]],7,7,scale),
        ...many(7,i=>spike([d*27,-14,-91+i*10],[d*26,-38+i,-88+i*10],5,tooth))]));
    const jaw=join(ell(0,-6,-44,33,14,51,hide),ell(0,4,-46,28,6,42,night),ell(0,9,-49,18,5,30,fossil?night:mats.paint(rose)),
      ...sides.flatMap(d=>many(6,i=>spike([d*25,2,-85+i*12],[d*27,17,-83+i*12],4,tooth))));
    const leg=join(tube([[0,0,0],[0,-49,-20],[0,-95,8],[0,-119,2]],u=>fossil?6:29-17*u,9,hide),
      ell(0,-119,-13,20,10,31,hide),...many(3,j=>spike([(j-1)*12,-120,-22],[(j-1)*16,-128,-52],7,tooth)));
    return {body,skull,jaw,leg,hide};
  }));
  function tyrant(c,P,xyz,yaw,s,t,fossil,walk,look,roar){
    const {body,skull,jaw,leg,hide}=rex[fossil?0:1](),R=turn(0,yaw,0),parts=[];
    function add(mesh,q,a=0,b=0){
      parts.push(...M.faces(c,P,mesh,{at:vec.add(xyz,vec.app(R,q),s),scale:s,R:vec.mul(R,turn(a,b,0))},fossil?moon:L));
    }
    const lift=walk*5*abs(sin(t*6));
    add(body,[0,lift,0]);
    add(tube(many(13,i=>[i*5*sin(i*0.3+t*2),137-5*i+11*cos(t+i*0.4),48+i*18]),
      u=>(fossil?9:36)*(1-u)+2,8,hide),[0,lift,0]);
    for(const d of sides)add(leg,[d*42,128,16],d*walk*0.42*sin(t*6));
    const q=[0,201+lift+roar*15,-115];
    add(skull,q,0.29*roar,look);
    add(jaw,vec.add(q,vec.app(turn(0,look,0),[0,-22,-6])), -0.77*roar,look);
    M.paint(parts);
  }

  // The same hall columns stand on the temple steps after the roof recedes.
  const column=once(()=>join(
    lathe([[0,0],[66,0],[66,33],[48,49],[39,556],[61,572],[61,611],[0,611]],12,mats.matte('#ceb78d')),
    ...[39,517,561].map(y=>at(lathe([[0,0],[52,0],[52,12],[0,12]],12,bronze),0,y,0)),
    ...many(10,i=>at(brick(0,284,42,9,448,12,chalk,3),0,0,0,0,i*tau/10))));
  const marble=mats.matte('#68577c'),sand=mats.matte('#bb824b');
  const plinth=once(()=>join(brick(0,0,0,790,71,497,marble,13),brick(0,41,0,778,12,489,bronze),
    brick(0,58,0,737,22,461,chalk,4),brick(0,18,-251,216,36,8,bronze,2)));
  const temple=once(()=>join(...many(9,i=>brick(0,i*42,0,1230-i*96,46,936-i*66,i%3?sand:bronze,5)),
    ...many(5,i=>brick((i-2)*80,431,0,62,151,221,chalk,5)),brick(0,530,0,516,68,311,sand),
    brick(0,571,0,389,22,301,bronze),spike([0,572,0],[0,764,0],101,bronze)));
  const cloudPic=once(()=>M.puff(51,{hi:'#fffbd1',mid:'#fab680',lo:'#743c72',from:[0,-1]}));
  function sky(c,X,Y,t,h,sunlight,eclipse=0){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,h-1024,0,h+211,'#0e1337','#423975','#cc697c','#fda875'));
    veil(c,X,Y,sunlight*(1-eclipse),fade(c,0,h-937,0,h+144,'#0f3881','#389ee0','#ffedaa'));
    for(let j=0;j<102;j++){
      const x=(noise(j)*2-1)*X,y=(2*noise(j+87)-1)*Y;
      alpha(c,max(eclipse,1-sunlight)*0.95,()=>disc(c,x,y,1+noise(j+14)*2,ivory));
    }
    const y=max(-Y+145,min(Y*0.21,h-233)),x=195*(1-eclipse);
    glow(c,x,y,371,gold);disc(c,x,y,94,ivory);
    if(eclipse)alpha(c,eclipse,()=>disc(c,x+189*(1-eclipse),y,91,'#180e2b'));
    for(let i=0;i<24;i++){
      const v=frac(noise(i)+t*0.005);
      pose(c,(v*2-1)*(X+360),h-110-311*noise(i+91));c.scale(2,0.58);
      M.billow(c,cloudPic(),0,0,145+53*sin(i),0.59);c.restore();
    }
    for(let j=0;j<3;j++){
      const pts=many(62,i=>{
        const v=i/61;
        return [X*(2*v-1),h-40+91*j-72*noise(i+j*76)-91*sin(9*v+j*4+0.22*t)**2];
      });
      poly(c,[[-X,Y],...pts,[X,Y]],['#715489','#394669','#233942'][j]);
      for(let i=1;i<62;i++)poly(c,[pts[i-1],pts[i],[pts[i][0]-92,h+98*j]],'#ffd1ad1d');
    }
  }
  function hall(c,X,Y,t,reverse,walk,roar){
    const orbit=rise(t,16,35),close=rise(t,37,46);
    const P=cam([-226*sin(PI*orbit)+82*sin(t*0.34)+131*close,222+89*sin(t*0.29)*orbit+11*close,-967+335*close],
      [0,227+49*close,-226*close],812);
    sky(c,X,Y,t,P.horizon,reverse);
    space.face(c,P,[[-6000,0,-1800],[6000,0,-1800],[6000,0,7100],[-6000,0,7100]],'#393452');
    alpha(c,1-reverse,()=>{
      for(let i=-11;i<=11;i++){
        space.seg(c,P,[i*198,0,-1290],[i*198,0,1900],'#9a7f94',2);
        space.seg(c,P,[-5200,0,198*i],[5200,0,198*i],'#9a7f94',2);
      }
      for(let i=-5;i<=5;i++){
        const x=i*437,y=1100*rise(t,23+abs(i)*0.5,32);
        const panel=(a,b,w,h,col)=>space.face(c,P,[[x+a,b+y,995],[x+a+w,b+y,995],[x+a+w,b+y+h,995],[x+a,b+y+h,995]],col);
        panel(-220,0,440,1120,'#161935');panel(-173,168,346,636,'#4066a2');
        for(let j=0;j<7;j++)panel(-174,168+101*j,348,10,'#121934');
        for(let j=0;j<4;j++)panel(-173+j*112,167,11,638,'#151932');
        panel(-212,843,424,64,'#aa8052');
        const p=P.proj([x,772+y,985]);
        if(p)poly(c,[[p[0],p[1]],[p[0]-270,p[1]+604],[p[0]-584,p[1]+604]],'#87d8ff13');
      }
    });
    if(reverse)alpha(c,reverse,()=>draw(c,P,temple(),{at:[0,0,1531]},L));
    for(const d of sides)for(let i=0;i<3;i++){
      draw(c,P,column(),{at:[d*(616+i*72),0,818-i*442]},reverse>0.5?L:moon);
    }
    draw(c,P,plinth(),{at:[0,-79*reverse,0]},moon);
    const yaw=-1.22+0.89*rise(t,32,43),q=[0,69*(1-reverse),-65*walk];
    alpha(c,1-reverse,()=>tyrant(c,P,q,yaw,1.49,t,true,0,0.79*gate(t,14,19,25,30),0.31*gate(t,15,18,20,22)));
    alpha(c,reverse,()=>tyrant(c,P,q,yaw,1.49,t,false,walk,0,roar));
    if(t<20){
      const p=P.proj([0,16,-254]);if(p)label(c,p[0],p[1],'TYRANNOSAURUS',15,ink);
    }
    for(const d of sides)for(let j=0;j<5;j++)fern(c,d*(X-20-83*j),Y+43,reverse*1.54,-d*0.52,t,'#237252');
  }

  function wax(c,pts,col,w){
    line(c,pts,col,w*0.61);
    for(let i=0;i<6;i++)line(c,pts.map(([x,y],j)=>[x+w*(noise(i+j)-0.5),y+w*(noise(i*26+j)-0.5)]),col+'92',max(1,w/6));
  }
  function crayon(c,x,y,a,col){
    pose(c,x,y,1,a);
    path(c,'M0 0 L-19 -52 V-218 H19 V-52Z',col,ink,3);
    box(c,-19,-198,38,131,fade(c,-19,0,19,0,deep(col),col,light(col,0.6),col));
    for(const v of [-198,-80])box(c,-19,v,38,10,ink);
    line(c,[[0,-14],[9,-48]],ivory,4);c.restore();
  }
  function doodle(c,x,y,s,t){
    pose(c,x,y,s);
    const p=many(73,i=>[i*4-144,60*sin(i/13+t)+12*sin(i/4)]);
    wax(c,p,'#168660',31);
    for(let i=4;i<69;i+=6){
      const [a,b]=p[i];
      wax(c,[[a-8,b-13],[a,b-44],[a+10,b-13]],'#f39d26',6);
    }
    path(c,'M120 0 L94 -41 L137 -24 L158 -53 L162 -14 L193 -2 L185 21 L128 22Z','#2bb381',ink,4);
    disc(c,155,-6,7,gold);disc(c,156,-7,4,ink);c.restore();
  }
  function pages(c,t,awake,closing,picture){
    pose(c,0,0,1,-0.06);
    if(closing>0){
      c.save();c.beginPath();c.rect(-459,-353,459+447*max(0,cos(PI*closing)),728);c.clip();
    }
    box(c,-447,-284,885,587,'#441e2b');box(c,-437,-281,875,566,'#ac4a39');
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      path(c,'M0 -231 Q126 -291 413 -257 V260 Q150 233 0 266Z',fade(c,0,0,420,0,'#a77555',ivory,'#fffdf1','#f6c675'),ink,4);
      for(let i=0;i<18;i++)line(c,[[31,-191+23*i],[392,-206+i*23]],'#85413c1c',1.7);
      c.restore();
    }
    if(picture){
      c.save();c.beginPath();c.rect(-398,-220,796,438);c.clip();
      c.drawImage(picture,-398,-220,796,438);c.restore();
    }else{
      for(let i=0;i<5;i++){
        const x=[-237,-286,-97,147,247][i],y=[9,175,176,139,-61][i];
        pose(c,x+awake*18*sin(5*t+i),y,1.51);
        beast(c,i,0,0,1,t,awake);
        path(c,ZY_BEASTS[i].body,null,ink,1.7);c.restore();
      }
      for(let i=0;i<15;i++){
        const a=i*2.4;
        wax(c,[polar(138,-84,a,45),polar(138,-84,a,72)],'#ed9413',6);
      }
      disc(c,138,-84,41,gold);
      wax(c,many(69,i=>[-367+i*11,198+12*sin(i*1.21)]),'#279468',8);
    }
    for(let j=0;j<11;j++)line(c,[[-14,-218+j*43],[13,-215+j*43]],'#754323',7);
    if(closing){
      c.restore();
      // A projected hard cover, hinged exactly on the spine.
      const w=cos(PI*closing);
      if(abs(w)>0.002){
        pose(c,0,0);c.transform(w,-0.24*sin(PI*closing),0,1,0,0);
        box(c,0,-269,431,546,w<0?'#194257':ivory);
        if(w<0){
          c.translate(219,0);c.scale(-1,1);
          box(c,-191,-245,382,494,'#e0b777');box(c,-185,-239,370,482,'#164d55');
          doodle(c,0,0,0.93,0.77);
          label(c,0,-159,'VI',58,ivory);
        }
        c.restore();
      }
    }
    c.restore();
  }
  function casework(c,x,y,s){
    pose(c,x,y,s);
    box(c,-195,-207,390,701,fade(c,-194,0,194,0,'#8c6249','#f8bc5a','#49364d'));
    box(c,-185,-198,370,682,fade(c,-185,-198,185,472,'#233863','#131025','#2d1b42'));
    for(const d of sides)for(const i of [-173,462]){
      disc(c,d*162,i,9,bronzeColour);disc(c,d*162,i,4,ink);
    }
    ring(c,0,0,139,gold,3);glow(c,0,0,166,gold,0.31);
    label(c,0,448,'XIII',25,ivory);c.restore();
  }
  const bronzeColour='#dea15b';
  function glass(c,x,y,s){
    pose(c,x,y,s);
    poly(c,[[-185,71],[75,-198],[185,-198],[-185,189]],'#fffaff22');
    poly(c,[[-185,231],[185,-151],[185,-113],[-185,272]],'#fffaff19');
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('zyuranger','after'),-120,-126,240,545);
    await shoot(48000,(b,c,t)=>{
      const enter=rise(t,0,1.8),open=rise(t,4,9),read=gate(t,5,10,14,18);
      const awake=rise(t,9,12),quake=gate(t,12,13,17,19);
      const turnKey=rise(t,19,22),gone=rise(t,22,25);
      const x=lerp((r.left+r.width/2)/k-X,-286*open*(1-read*0.28),enter);
      const y=lerp((r.top+r.height*126/545)/k-Y,-113+277*open,enter);
      const z=lerp(r.width/240/k,1.12-0.48*open+0.31*gate(t,17,19,22,25),enter);
      const back=rise(t,24,35),roar=gate(t,39,43,46,48);
      alpha(b,enter,()=>{
        hall(b,X,Y,t,back,gate(t,32,35,40,43),roar);
        const light=gate(t,1,2,6,10);
        veil(b,X,Y,0.44*light,'#061329');
        alpha(b,1-gone,()=>{
          casework(b,x,y,z);
          pose(b,lerp(X+486,0,read),116+quake*9*sin(t*41),1);
          pages(b,t,awake,0);crayon(b,271,126,1.16,gold);b.restore();
        });
      });
      place(key,x,y,z,PI/2*turnKey,(1-gone)*(1-read));
      alpha(c,enter*(1-gone)*(1-read),()=>glass(c,x,y,z));
      glow(c,x,y,350,gold,gate(t,19,21.5,22,25));
      burst(c,x,y,(t-22)/2.2,483,gold);
      // Reverse the hour marks as the stonework and bones line up.
      alpha(c,gate(t,22,24,30,34),()=>{
        for(let i=0;i<60;i++){
          const a=i*tau/60-t*1.3;
          line(c,[polar(0,0,a,i%5?393:341),polar(0,0,a,413)],ivory,i%5?3:9);
        }
        label(c,0,284,'− '+Math.round(170*rise(t,23,32))+' MYR',40,ivory);
      });
      if(roar)for(let i=0;i<5;i++){
        const u=phase(t,42+i*0.67,44+i*0.67);
        if(u>0&&u<1)alpha(c,1-u,()=>ring(c,0,-26,96+u*1187,ivory,22*(1-u)));
      }
      veil(c,X,Y,rise(t,46,48));
    }).finished;
  }

  const frond=once(()=>join(
    tube([[0,0,0],[8,94,0],[43,176,0]],u=>14-8*u,7,sand),
    ...many(9,i=>at(plate([[0,0],[62,41],[129,13],[181,-31],[73,3]],4,mats.matte(i%2?'#188969':'#76a731'),{fan:true}),43,174,0,0,i*2.4,0.27*sin(i*4)))));
  const cliff=once(()=>join(...many(6,i=>brick(0,-81-i*132,0,246+17*sin(i),148,269,
    mats.matte(['#4b9560','#815a54','#674050','#b45a45','#6d4953','#423952'][i]),17))));
  const wing=once(()=>plate([[0,0],[122,74],[271,99],[162,20],[83,-62],[0,-46]],7,mats.paint('#da3066')));
  function soar(c,P,x,y,z,t){
    const a=0.68*sin(t*4);
    const pieces=[ell(0,0,0,33,23,85,mats.paint('#bb214c')),spike([0,0,66],[0,0,184],19,bronze)];
    for(const d of sides){
      pieces.push(at(wing(),0,0,0,PI/2,d===1?0:PI,d*a));
      pieces.push(tube([[0,0,-11],[d*108,a*111,54],[d*221,a*229,86]],5,6,chalk));
    }
    draw(c,P,join(...pieces),{at:[x,y,z],turn:[0,0,0.28*sin(t)]},L);
  }
  function valley(c,X,Y,t){
    const lift=rise(t,4,12),pan=gate(t,0,3,4,7),fly=rise(t,18,28);
    const z=-1340+1640*rise(t,0,10)+3260*rise(t,11,29);
    const P=cam([-266*pan+291*sin(t*0.41)*fly,126+1011*lift-768*fly,z],
      [57*pan,84+181*fly,z+923],651);
    sky(c,X,Y,t,P.horizon,1);
    const sea=[[-8500,-688,z-2200],[8500,-688,z-2200],[8500,-688,12500],[-8500,-688,12500]];
    space.face(c,P,sea,fade(c,0,P.horizon,0,Y,'#6bced3','#138fb0','#173969'));
    for(let i=0;i<141;i++){
      const x=(noise(i+761)-0.5)*11000,v=noise(i)*9800;
      space.seg(c,P,[x,-680,v],[x+168,-680,v+8*sin(t*2+i)],'#d2fff58c',2);
    }
    for(const d of sides)for(let i=8;i>=0;i--){
      const x=d*(1761+noise(i+51)*1214),v=i*744;
      const hill=lathe([[468,0],[340,448],[183,766],[0,898]],7,i%2?sand:mats.matte('#266455'));
      draw(c,P,hill,{at:[x,-688,v],scale:1.13+noise(i)*0.66},L);
    }
    draw(c,P,temple(),{at:[0,-154,4912],scale:1.54},L);
    for(let j=23;j>=-5;j--){
      const h=j*245;
      if(h<z-973)continue;
      const gap=j>=3&&j<=7;
      for(const d of sides){
        const x=d*(gap?967:534+106*sin(j));
        const y=83+130*sin(j*0.52+d);
        draw(c,P,cliff(),{at:[x,y,h],scale:1.45},L);
        if(j%2===0)draw(c,P,frond(),{at:[x,y,h]},L);
        if(j>=10&&j<16){
          const a=x-d*213;
          space.face(c,P,[[a,y,h-124],[a,y,h+124],[a-201*d,-688,h+124],[a-201*d,-688,h-124]],'#41d5e4');
          for(let i=0;i<14;i++){
            const v=frac(t*1.13+noise(i)),q=u=>[a-201*d*u,lerp(y,-688,u),h+noise(i+100)*238-119];
            space.seg(c,P,q(v),q(min(1,v+0.13)),i%2?ivory:blue,4);
          }
        }
      }
      if(!gap&&j<10){
        space.face(c,P,[[-469,0,h-123],[469,0,h-123],[469,0,h+123],[-469,0,h+123]],j%2?'#a8754b':'#b98251');
        for(let i=0;i<9;i++)space.seg(c,P,[i*100-409,2,h],[i*100-408,2,h+52],'#fed29b66',4);
      }
    }
    // A crayon replaces the falling planks from the far bank back to us.
    const fix=rise(t,6.6,11.5);
    for(let i=0;i<24;i++){
      const u=phase(t,3+i*0.063,5+i*0.063),h=1810-51*i;
      if(u<1)draw(c,P,brick(0,0,0,520,27,49,sand),{at:[0,-896*u*u,h],turn:[u*7,u*3,u]},L);
      if(i<24*fix){
        const points=many(21,k=>P.proj([k*25-250,3+5*sin(k+i),h+9*sin(k*1.8)])).filter(Boolean);
        if(points.length>1)wax(c,points,i%2?gold:'#fc8833',min(119,38400/points[0][2]));
      }
    }
    if(fix>0&&fix<1){
      const p=P.proj([213*sin(t*19),0,1810-1224*fix]);
      if(p)crayon(c,p[0],p[1],0.63,gold);
    }
    if(t<19)alpha(c,1-rise(t,15.2,18.2),()=>{
      for(let i=4;i>=0;i--){
        const x=(i%2?1:-1)*(107+24*sin(t+i));
        const v=96*min(t,10)+243*max(t-10,0)+i*168-1015;
        tyrant(c,P,[x,0,v],PI,0.94+0.4*noise(i),t+i,false,1,0.2*sin(t+i),0.12);
      }
    });
    if(t>13){
      const u=rise(t,13,18),v=rise(t,23,28);
      soar(c,P,(1-u)*-1654+127*sin(t)+v*1763,166+534*lift-391*fly+81*sin(t),z+670+v*1200,t);
    }
    if(t>20)alpha(c,gate(t,20,21,24,26),()=>{
      for(const d of sides)for(let j=0;j<11;j++){
        const x=d*(X*0.66+j*17);
        wax(c,many(24,k=>[x+19*sin(k/7+t),-106+44*k]),j%3?blue:ivory,4);
      }
    });
  }
  function kingdom(c,X,Y,t,eclipse){
    const h=132+39*sin(t*0.41);
    sky(c,X,Y,t,h,1,eclipse);
    const P=cam([532*cos(t*0.54),468,-1842],[0,268,0],741);
    draw(c,P,temple(),{at:[0,0,0]},L);
    for(const s of sides){
      draw(c,P,column(),{at:[s*730,0,40],scale:0.74},L);
      for(let i=0;i<5;i++)fern(c,s*(312+92*i),Y+42,2.44,-s*0.61,t,'#166548');
    }
    box(c,-X,243,2*X,Y,fade(c,0,243,0,Y,'#276d63','#111734'));
    const u=rise(t,26,34);
    beast(c,1,-370+49*sin(t),193+540*(1-u),4.4,t,0.64);
    beast(c,2,321,278+480*(1-u),-3.6,t,0.84);
    beast(c,3,-633+879*rise(t,28,35),354-247*sin(PI*rise(t,28,35)),2.3,t,1);
    beast(c,4,298*cos(t*1.2),-217+75*sin(t),2.51,t,1);
    beast(c,0,-91,378+581*(1-u),4.91,t,0.86,0.07*sin(t*3));
    for(const s of sides)for(let j=0;j<4;j++)fern(c,s*(197+j*131),Y+15,1.67,-s*0.82,t,'#134234');
  }
  // The witch exists outside the paper. Her fingers grip the edges, so
  // she stays solid even after the kingdom itself has been rubbed away.
  function witch(c,X,Y,t,u,gap){
    alpha(c,u,()=>{
      const y=-Y+247-321*(1-u);
      pose(c,0,y,1.17);
      const velvet=fade(c,0,-246,0,327,'#070520','#2b1144','#641749');
      path(c,'M-324 216 Q-151 40 -155 -107 L-73 -75 L0 -306 L71 -85 L155 -127 Q143 31 338 221 L116 155 L26 240 L-98 166Z',velvet,rose,4);
      path(c,'M-148 -8 Q0 -96 156 -8 L23 139 L-13 145Z','#120924');
      for(const d of sides){
        pose(c,0,0);c.scale(d,1);
        path(c,'M19 29 L104 -9 Q78 62 19 29',rose);
        glow(c,64,19,87,rose);disc(c,63,18,6,ivory);c.restore();
      }
      path(c,'M-49 71 Q-5 94 58 68 Q0 136 -49 71',ivory);
      c.restore();
      for(const d of sides){
        pose(c,d*gap,y+329+46*sin(t*3+d),1,d*0.47);c.scale(d,1);
        path(c,'M-91 -82 L-184 -441 H-26 L97 -16 L58 64 L-54 49Z',velvet,'#b5348e',5);
        for(let j=0;j<4;j++){
          pose(c,j*39-65,-23,1,0.28*(j-2)+0.18*sin(t*3+j));
          path(c,'M-19 0 L-24 76 L29 144 L53 174 L5 78 L17 0',ink,rose,4);
          path(c,'M29 144 L53 174 L21 105Z',ivory);c.restore();
        }
        c.restore();
      }
    });
  }
  // Sample a live landscape in narrow strips. The rip is shared on both
  // edges. Strip displacement and a turned-over paper lip expose the sketch.
  function rip(c,pic,X,Y,t,amount){
    box(c,-X,-Y,2*X,2*Y,'#f8e5b9');
    for(let i=0;i<39;i++)line(c,[[-X,i*63-Y],[X,i*63-Y-13]],'#c4957580',2);
    for(let i=0;i<5;i++){
      pose(c,(i%3-1)*298,134+217*floor(i/3),2.21);
      path(c,ZY_BEASTS[i].body,null,'#683e56',1.8);c.restore();
    }
    const gap=amount*(X+173),n=122,H=2*Y/n;
    for(const d of sides){
      const edge=[];
      for(let i=0;i<n;i++){
        const v=i/n,y=H*i-Y,w=43*sin(13*v)+35*noise(i);
        const curl=gap*(0.95+0.14*cos(7*v+t*0.56));
        const sx=d<0?0:X+w,sw=X-w*d;
        c.drawImage(pic,sx*pic.width/(2*X),i*pic.height/n,sw*pic.width/(2*X),pic.height/n,
          sx-X+d*curl,y,sw,H+1.5);
        edge.push([w+d*curl,y]);
      }
      poly(c,[...edge,...edge.map(([x,y],j)=>[x+d*amount*(44+79*sin(PI*j/n)),y]).reverse()],
        fade(c,0,-Y,0,Y,ivory,'#c99872','#fffbe7'),bone,3);
    }
  }

  function flute(c,x,y,s,a){
    pose(c,x,y,s,a);
    box(c,-169,-17,322,35,fade(c,0,-18,0,18,'#0b372e',jade,'#0b9954','#082d24'));
    for(let i=0;i<6;i++){
      disc(c,i*34-94,0,11,gold);disc(c,i*34-94,0,8,ink);
    }
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      path(c,'M122 -24 L144 -26 L144 26 L122 24Z M154 -19 L193 -41 L187 21 L155 18Z',
        fade(c,0,-25,0,21,ivory,gold,'#82361b'),ink);
      c.restore();
    }
    line(c,[[140,22],[167,63],[157,106]],gold,6);disc(c,157,106,15,jade);
    c.restore();
  }
  const emerald=mats.metal('#0d9973'),forest=mats.paint('#0e504c'),gem=mats.glow(jade);
  const head=once(()=>join(
    ell(0,0,8,106,107,118,forest),ell(0,-21,-111,82,49,94,emerald),
    brick(0,-35,-169,116,41,81,emerald,16),
    ...sides.flatMap(d=>[
      tube([[d*62,48,22],[d*117,123,67],[d*134,214,138],[d*113,259,190]],u=>31*(1-u)+2,8,bronze),
      spike([d*121,132,78],[d*199,187,94],15,chalk),
      spike([d*117,198,128],[d*77,253,140],14,bronze),
      ell(72*d,12,-79,28,25,36,pupil),ell(75*d,12,-103,9,22,16,night),
      tube([[d*16,21,-118],[d*91,51,-86],[d*128,62,-16]],u=>22-11*u,8,bronze),
      ell(d*39,-12,-179,13,11,18,night),
      ...many(7,j=>spike([d*64,-44,-175+j*21],[d*59,-94+j*4,-166+j*21],10,tooth)),
      ...many(6,j=>spike([d*83,54-j*19,12],[d*(192-9*j),115-39*j,85],31,j%2?bronze:emerald))
    ]),at(plate([[-22,0],[0,59],[22,0],[0,-32]],13,gem),0,54,-104),
    ...many(6,i=>spike([0,87,3+i*17],[0,175-i*8,44+i*20],23,emerald))));
  const mandible=once(()=>join(ell(0,-8,-87,69,25,111,emerald),ell(0,4,-92,61,16,91,mats.paint('#e33144')),
    ...sides.flatMap(d=>many(6,j=>spike([d*48,3,-169+j*21],[d*48,36,-166+j*21],9,chalk)))));
  const collar=once(()=>join(ell(0,0,0,110,76,103,forest),ell(0,8,-71,81,54,55,bronze),
    ...sides.map(d=>at(plate([[-45,0],[0,49],[46,0],[0,-69]],12,emerald,{bevel:4}),d*71,6,-87,0,-d*0.38)),
    spike([0,7,69],[0,84,198],39,bronze)));
  function serpent(c,P,t,height,roar,grip=0){
    const spin=0.33*sin(t*1.18),x=94*sin(t*0.74);
    const R=turn(0.17*roar,spin,0.1*sin(t*2));
    const q=[x,height,0],parts=[];
    function add(m,at,R,scale=1){parts.push(...M.faces(c,P,m,{at,R,scale},L));}
    for(let i=0;i<13;i++){
      const v=i/12;
      add(collar(),[x*(1-v)+108*sin(v*tau+t)*v,height-94-i*54,50+v*114],turn(0,spin*(1-v),0.2*sin(v*tau+t)),0.8+v*0.66);
    }
    for(const d of sides){
      const whisker=many(19,i=>[d*(41+19*i),-46-8*i+61*sin(i*0.54+t*3)*i/18,-174+5*i]);
      add(tube(whisker,u=>7-6*u,6,bronze),q,R);
      if(grip>0){
        const reach=d*(235+151*grip);
        const arm=[[d*89,height-301,20],[d*272,height-331,-55],[reach,height-329,-137]];
        add(tube(arm,47*grip,9,emerald),[0,0,0],turn());
        for(let j=-1;j<2;j++)add(tube([[reach+j*39,height-329,-133],[reach+j*46,height-321,-211],
          [reach+j*35,height-398,-249]],u=>(25-21*u)*grip,7,bronze),[0,0,0],turn());
      }
    }
    add(head(),q,R);
    add(mandible(),vec.add(q,vec.app(R,[0,-71,-7])),vec.mul(R,turn(-roar*0.78,0,0)));
    M.paint(parts);
    const eye=P.proj(vec.add(q,vec.app(R,[0,67,-139])));
    if(eye)glow(c,eye[0],eye[1],116,jade,0.6);
  }
  function sea(c,X,Y,t,h,foam){
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,'#56c6c3','#15476d','#071a33'));
    for(let j=0;j<112;j++){
      const u=frac(noise(j)+t*0.059),y=lerp(h,Y,u*u),x=(2*noise(52+j)-1)*X;
      line(c,many(7,k=>[x+k*17*u,y+u*4*sin(k+t*3)]),j%3?'#92d5da84':ivory,1+u*4);
    }
    if(foam)for(let j=0;j<110;j++){
      const u=frac(t*0.58+noise(j)),a=(j%2?1:-1)*(68+u*noise(j+48)*691);
      const v=h-4*u*(1-u)*foam*(104+noise(j+39)*291);
      oval(c,a,v,5+u*8,5+u*23,'#cbfdffcf',0.8*sin(j+t));
    }
  }
  function summon(c,X,Y,t){
    const wake=rise(t,53,65),surge=gate(t,54,60,65,71),roar=gate(t,63,66,69,72);
    const h=24+309*wake;
    sky(c,X,Y,t,22,0,1-wake);
    const P=cam([519*sin(t*0.62)*(1-wake),113+90*wake,-1425+659*wake],[0,308,0],789);
    if(wake)serpent(c,P,t,-338+762*wake,roar);
    sea(c,X,Y,t,h,surge);
    alpha(c,1-wake,()=>{
      oval(c,82*sin(t),h+184,357,56,'#072237a6',-0.14);
      for(let j=0;j<7;j++){
        const x=(j-3)*93,y=h+146+31*sin(t+j);
        poly(c,[[x-61,y],[x+44,y-108*rise(t,49+j*0.4,53+j*0.4)],[x+37,y+12]],'#124451',jade,3);
      }
    });
    for(let i=0;i<7;i++){
      const u=phase(t,46+i*0.91,50+i*0.91);
      if(u>0&&u<1)alpha(c,1-u,()=>{
        pose(c,0,h+136);c.scale(1,0.23);ring(c,0,0,811*u,jade,9);c.restore();
        const x=192*sin(i*1.4)+61*u,y=-129-414*u;
        oval(c,x,y,23,16,jade,-0.36);line(c,[[x+18,y],[x+18,y-97],[x+54,y-73]],jade,9);
      });
    }
    alpha(c,gate(t,44,46,52,55),()=>{
      glow(c,0,-146,293,jade);flute(c,0,-146+17*sin(t*3),1.17,-0.31);
    });
    if(surge)alpha(c,surge,()=>{
      for(let j=0;j<65;j++){
        const x=(j%2?1:-1)*(92+noise(j)*167),v=frac(t*1.83+noise(j+73));
        const y=h-(1-v)*wake*528;
        line(c,[[x,y],[x+5,y+81]],'#a5fffda1',3+noise(j)*8);
      }
      for(const d of sides)line(c,many(21,i=>[d*(281+111*noise(i+floor(t*6))),-Y+i*59]),'#abfff6',5);
    });
    if(roar)for(let j=0;j<4;j++){
      const u=phase(t,65+j,67+j);
      if(u&&u<1)alpha(c,1-u,()=>ring(c,0,-96,915*u,ivory,14));
    }
  }

  function sheet(X,Y){
    const pic=document.createElement('canvas'),s=min(1,1820/(2*max(X,Y)));
    pic.width=Math.ceil(2*X*s);pic.height=Math.ceil(2*Y*s);
    const c=pic.getContext('2d');c.translate(pic.width/2,pic.height/2);c.scale(s,s);
    return {pic,c};
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc),page=sheet(X,Y);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      const eclipse=rise(t,30,36),tear=rise(t,37,44);
      if(t<28)valley(b,X,Y,t);
      else if(t<45){
        kingdom(page.c,X,Y,t,eclipse);
        rip(b,page.pic,X,Y,t,tear);
        witch(c,X,Y,t,gate(t,32,36,41,44),113+tear*X);
        for(let j=0;j<54;j++){
          const u=frac(t*0.56+noise(j)),x=(noise(j+73)-0.5)*2*X;
          pose(c,x,(u*2-1)*Y,u*eclipse,j+t*6);
          poly(c,[[0,0],[28,-31],[51,-18],[6,27]],j%3?bone:ink);c.restore();
        }
      }else summon(b,X,Y,t);
      // The stone tablets lose their outer shells as the page tears.
      for(const d of sides){
        const scale=1.29+rise(t,37,44)*0.48;
        const x=d*(161+177*tear),y=272+51*sin(t*0.89+d);
        guard(d,x,y,scale,d*(0.15+sin(t)*0.16),rise(t,30,34));
        if(t>31&&t<42)alpha(c,gate(t,31,34,37,42),()=>{
          pose(c,x,y,scale,d*(0.15+sin(t)*0.16));
          path(c,'M-18 -45 H18 V44 H-18 L-23 -7Z','#ac7448',gold,3);
          path(c,'M-13 21 L0 -31 L13 21 L0 11 Z',null,gold,4);c.restore();
        });
        burst(c,x,y,(t-39.5)/1.6,201,gold);
      }
      veil(c,X,Y,1-rise(t,0,1.1)+gate(t,27,28,28.1,29)+gate(t,44,45,45.1,46));
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }
  function stitch(c,front,X,Y,t,u){
    const pts=many(81,i=>[31*sin(i*1.61),Y-2*Y*i/80]);
    const n=floor(u*80);
    if(n>0){
      glow(c,0,0,391,gold,0.35);
      wax(c,pts.slice(0,n+1),gold,23);
      for(let j=4;j<=n;j+=4){
        const y=pts[j][1];wax(c,[[-83,y+17],[85,y-14]],gold,10);
      }
    }
    const [x,y]=pts[n];
    alpha(front,gate(t,21,22,30.8,31.3),()=>{
      glow(front,x,y,152,gold);
      crayon(front,x,y,-1.15+0.14*sin(t*13),gold);
      for(let j=0;j<32;j++){
        const v=frac(t*1.17+noise(j)),a=2.4*j;
        const start=polar(x,y,a,24+131*v);
        line(front,[start,polar(...start,a,11*(1-v))],ivory,4*(1-v));
      }
    });
  }
  function ending(c,X,Y,t,page){
    // Keep the final picture alive while it shrinks into the pages.
    const pull=rise(t,40,49),shut=rise(t,50,55);
    const R=max(X/398,Y/219);
    hall(c,X,Y,4,0,0,0);
    const z=lerp(R*1.22,1.01,pull);
    pose(c,64*shut,0,z,0.06*(1-pull));
    pages(c,t,0,shut,page);c.restore();
    if(shut)alpha(c,shut,()=>{
      flute(c,207,62+13*sin(t*1.7),0.74,-1.21);
      glow(c,206,88,173,jade,0.63);
    });
  }
  async function land({robot}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc,m=robot.getScreenCTM();
    if(!m)return;
    const guard=guards(sc),page=sheet(X,Y),picture=sheet(398,219);
    const rig=M.robotRig(12),look=M.robotLook();
    const body=vector(root.SentaiRobot.render(12,{cradle:false}),-200,-351,400,560);
    const key=vector(root.SentaiKeys.renderKey('zyuranger','after'),-120,-126,240,545);
    await shoot(62000,(b,c,t)=>{
      const grip=rise(t,3,13),dock=rise(t,6,12),brace=gate(t,11,14,27,34);
      const repair=rise(t,22,31),lighten=rise(t,30,37),close=rise(t,35,40),out=rise(t,58,62);
      const crack=0.33*grip*(1-repair);
      const theta=0.42*sin(t*0.42)*gate(t,1,6,10,14);
      const P=cam([theta*740,264-116*brace,-1183+435*grip-313*lighten],[0,379,0],692);
      const q={x:0,y:0,z:-74},poseRobot={
        legL:[-brace*0.37,0,brace*0.27],legR:[-brace*0.37,0,-brace*0.27],
        shinL:[brace*0.69,0,0],shinR:[brace*0.69,0,0],
        armL:[0,0,1.28*brace],armR:[0,0,-1.28*brace],
        foreL:[0.35*brace,0,0],foreR:[0.35*brace,0,0]
      };
      const J=rig.solve(q,poseRobot);
      if(t<40){
        const bg=page.c;
        sky(bg,X,Y,t,56,lighten,gate(t,0,8,25,32));
        pose(bg,-X*0.47,-Y*0.48,0.54,-0.23);
        witch(bg,338,263,t,gate(t,7,11,20,25),195);bg.restore();

        sea(bg,X,Y,t,308,0.51*brace);
        if(lighten)alpha(bg,lighten,()=>sky(bg,X,Y,t,239,1));
        if(crack>0)rip(b,page.pic,X,Y,t,crack);
        else b.drawImage(page.pic,-X,-Y,2*X,2*Y);
        // The dragon belongs to the cover. It spans the seam even when
        // the two halves of the ink illustration are pulled far apart.
        const emerge=1-rise(t,28,34);
        if(emerge)alpha(b,emerge,()=>{
          b.save();b.beginPath();b.rect(-X,-Y,2*X,Y+312);b.clip();
          const wide=rise(t,0,6);
          serpent(b,cam([0,203+24*wide,-766-465*wide],[0,308+92*wide,0],789-38*wide),
            72+t,424+445*rise(t,0,12),gate(t,0,3,8,12),grip*(1-repair));
          b.restore();
        });
        // Stone talons grasp the two exposed paper edges.
        if(crack>0)for(const d of sides){
          pose(b,d*crack*(X+173),-158+16*sin(2*t),grip*(1-repair));
          b.scale(d,1);
          for(let j=0;j<3;j++){
            pose(b,17*j,51*j,1,0.29*sin(t));
            path(b,'M189 -49 L47 -51 Q-55 -38 -64 33 Q-26 -7 31 8 L131 0Z',
              fade(b,0,-49,0,23,'#0d7f67',jade,'#11543b'),ink,5);
            path(b,'M0 -45 Q-61 -22 -64 33 Q-26 -7 7 5Z',gold,ink,3);b.restore();
          }
          b.restore();
        }

        if(t>21&&t<34)alpha(b,gate(t,21,22,31,34),()=>stitch(b,c,X,Y,t,repair));
        // The feet bear down on opposite leaves of the book.
        alpha(b,gate(t,0,3,35,40),()=>{
          for(const d of sides){
            const foot=P.proj(J[d<0?'footR':'footL'].at);
            const y=foot[1]+12;
            poly(b,[[0,y+19],[foot[0],y],[d*X,y-58],[d*X,Y],[0,Y]],
              fade(b,0,y-53,0,Y,'#ca9352','#753a36','#351731'));
            for(let j=0;j<14;j++){
              const v=(j+1)/15;
              line(b,[[foot[0],y],[v*d*X,y+185+26*sin(j)]],'#4b282974',4);
            }
            oval(b,foot[0],y,99,13,'#201436bf');
            alpha(b,brace,()=>wax(b,[[foot[0],y],[d*118,y+18],[d*177,y+7],[d*303,y+74],[d*X,y+62]],gold,10));
          }
          // The gold stitching unspools as five wax ribbons. They follow
          // the same paths as the animals rather than pointing at the robot.
          const bloom=gate(t,29.6,31.4,36,39.7);
          if(bloom)alpha(b,bloom,()=>{
            const sweep=rise(t,29.6,35);
            glow(b,0,90,608,gold,0.73);
            for(let j=0;j<5;j++){
              const a=j*tau/5-PI/2;
              const curve=v=>polar(0,28,a+(1-v)*3.9+0.13*sin(t*2+v*5)*(1-v),337*v);
              const linework=many(79,i=>curve(i/78*sweep));
              wax(b,linework,ZY_TEAM[j],27);
              line(b,linework,ZY_EDGE[j],4);
              for(let n=0;n<32;n++){
                const v=frac(noise(n)+t*0.52);
                const [x,y]=curve(v*sweep);
                const p=polar(x,y,n*2.4,92*v);
                disc(b,...p,3+2*sin(n+t),ZY_EDGE[j]);
              }
            }
          });
          rig.draw(b,P,q,poseRobot,L,{look,J});
        });
        for(let i=0;i<5;i++){
          const a=i*tau/5-PI/2;
          const u=rise(t,30,35);
          if(u)alpha(c,u*(1-close),()=>{
            const [x,y]=polar(0,28,a+(1-u)*1.64,170+166*u+44*sin(PI*u));
            beast(c,i,x,y,(i===2||i===4?-1:1)*1.64,t,1);
          });
        }
      }else{
        const pc=picture.c;
        box(pc,-398,-219,796,438,fade(pc,0,-219,0,219,'#ffce86','#ffe4ac','#f9be7a'));
        for(let j=0;j<38;j++)wax(pc,[[-400,-211+j*12],[403,-212+j*12]],'#f7d894',6);
        wax(pc,[[-398,102],[-217,-131],[-126,-35],[-31,-156],[171,56],[294,-83],[398,68]],'#3e9f68',11);
        for(let j=0;j<5;j++){
          const x=[-248,215,271,-252,197][j],y=[52,42,165,173,-94][j];
          beast(pc,j,x,y,j===2||j===1?-1.77:1.77,t,0.42);
        }
        wax(pc,[[-393,185],[10,171],[397,193]],'#308462',14);
        const small=cam([0,196,-1447],[0,217,0],786);
        draw(picture.c,small,complete(),{},L,{look});
        ending(b,X,Y,t,picture.pic);
      }
      for(const d of sides){
        const p=P.proj(rig.point(J,d<0?'legR':'legL',M.robotAt(200+d*34,351,-12)));
        const x=lerp(d*338,p[0],dock),y=lerp(272+51*sin(72*0.89+d),p[1],dock);
        const z=lerp(1.77,P.f/p[2],dock);
        guard(d,x,y,z,d*(0.15+sin(72)*0.16)*(1-dock)+d*0.27*brace,1-close);
        burst(c,x,y,(t-12)/1.3,129);
      }
      if(t>12&&t<24)for(const d of sides)for(let i=0;i<6;i++){
        burst(c,d*(164+i*61),256+31*sin(i),(t-13-1.54*i)/1.7,154);
      }
      const scale=m.a/k,x=(m.e+200*m.a)/k-X,y=(m.f+351*m.d)/k-Y;
      place(body,x,y,scale,0,out);
      if(out)for(const d of sides)guard(d,x+d*34*scale,y,scale,0,out);
      place(key,346,-73,0.58,-0.19,gate(t,54,56,58,61));
      if(t>19&&t<27)for(let j=0;j<76;j++){
        const u=phase(t,19+noise(j)*3,23+noise(j+36)*4);
        if(!u||u===1)continue;
        const x=-0.79*X+u*(1.6*X+77*sin(j)),y=-0.45*Y+123*cos(j)-211*sin(u*PI)+u*u*Y;
        pose(c,x,y,sin(PI*u),t*5+j);
        poly(c,[[-21,-13],[12,-27],[19,15],[0,24]],j%3?rose:ink);c.restore();
      }
      veil(c,X,Y,gate(t,38.6,40,40.1,41.2));
      if(out)b.canvas.style.opacity=String(1-out);
    }).finished;
  }
  const complete=once(()=>M.robot(13));
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:72000,wake:false,trail,land};
  themes.zyuranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
