// Zyuranger · The Other Side of the Page
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,polar,line,poly,disc,fade,glow,
    light,deep,frac,label,space,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,floor,max,min}=Math;
  const ink='#231627',gold='#ffb633',ivory='#fff1cc',sides=[-1,1];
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
  function beast(c,i,x,y,s,t,run=0,angle=0,cardstock=false){
    if(!s)return;
    const B=ZY_BEASTS[i],col=ZY_TEAM[i],edge=ZY_EDGE[i],step=sin(t*9+i)*run;
    pose(c,x,y-abs(step)*5*abs(s),abs(s),angle);
    c.scale(Math.sign(s),1);
    const split=B.fly?0:-14;
    const bent=(leg,far)=>{if(leg&&!B.fly)c.transform(1,0,step*(far?-0.72:0.72),1,-split*step*(far?-0.72:0.72),0);if(B.fly)c.scale(1,1+step*0.44);};
    // Cut from the page: a rim of white card all round, and the shadow it throws.
    if(cardstock)for(const [dx,dy,col] of [[4,5,'#2a121840'],[0,0,'#fffaf0']])for(const far of [true,false])for(const leg of [false,true]){
      c.save();c.translate(dx,dy);c.beginPath();c.rect(-120,leg?split-0.5:-120,240,leg?120:120+split+0.8);c.clip();bent(leg,far);
      path(c,far?B.far:B.body,col,col,9);if(!far&&B.tusk)path(c,B.tusk,null,col,12);if(!far)path(c,B.ivory,col,col,7);c.restore();
    }
    for(const far of [true,false]){
      for(const leg of [false,true]){
        c.save();
        c.beginPath();c.rect(-100,leg?split:-100,200,leg?100:100+split+0.3);c.clip();
        bent(leg,far);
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
  // ---- The child's crayons ----
  // Wax skips the hollows of the paper, so a finished crayon layer is punched with the paper's tooth.
  const grit=once(()=>M.raster(256,256,(u,v,o)=>{
    const n=M.fbm(u*72,v*72,2,72);o[0]=o[1]=o[2]=0;o[3]=n>0.63?0.86:n>0.56?0.3:0;
  }));
  // A picture w by h units with the origin in its middle, painted once.
  function layer(w,h,res,paint,rough){
    return M.texture(Math.ceil(w*res),Math.ceil(h*res),c=>{
      c.save();c.scale(res,res);c.translate(w/2,h/2);paint(c);c.restore();
      if(rough){
        c.save();c.globalCompositeOperation='destination-out';c.scale(res*0.62,res*0.62);
        c.fillStyle=c.createPattern(grit(),'repeat');c.fillRect(0,0,w*2,h*2);c.restore();
      }
    });
  }
  // A child's line, gone over twice. The hand never finds the same place again.
  function wob(c,pts,col,w=7,seed=1){
    for(let k=0;k<2;k++)line(c,pts.map(([x,y],i)=>[x+(noise(i*3.1+seed+k*7)-0.5)*w*0.8,y+(noise(i*5.3+seed+k*11)-0.5)*w*0.8]),col,k?w*0.6:w);
  }
  // Filling in: one long zigzag inside a shape, never quite reaching the edge.
  function scrib(c,shape,x,y,r,col,{gap=8,w=7,a=-0.7,seed=0}={}){
    c.save();c.clip(shape instanceof Path2D?shape:shapeOf(shape));c.translate(x,y);c.rotate(a);
    const pts=[];
    for(let i=0,v=-r;v<=r;v+=gap,i++)pts.push([(i%2?1:-1)*r*(0.93+0.12*noise(i+seed)),v+gap*0.7*(noise(i*2.7+seed)-0.5)]);
    line(c,pts,col,w);c.restore();
  }
  const shapeOf=pts=>new Path2D('M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z');
  const between=(a,b,n)=>many(n+1,i=>[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)]);
  const outline=(pts,n=4)=>pts.flatMap((p,i)=>between(p,pts[(i+1)%pts.length],n).slice(0,n)).concat([pts[0]]);
  // The gold crayon's own line: a dark waxy edge, a full body and a dry streak along the top.
  function goldline(c,pts,w=12){
    if(pts.length<2)return;
    line(c,pts,'#8a4210',w+5);line(c,pts,'#f6a21c',w);
    line(c,pts.map(([x,y])=>[x-w*0.16,y-w*0.2]),'#ffd75e',w*0.46);
    line(c,pts.map(([x,y],i)=>[x+w*0.24*sin(i*2.3),y+w*0.22]),'#d97a0f88',w*0.18);
  }
  // Each guardian as the child drew it, 200 by 130, feet at [100, 100].
  const doodles=many(5,i=>once(()=>layer(200,130,2.4,c=>{
    c.translate(0,35);
    const B=ZY_BEASTS[i],body=new Path2D(B.body),col=ZY_TEAM[i],dark=mixInk(col);
    if(B.fly)c.translate(0,-28);
    if(!B.fly)path(c,B.far,null,dark,3);
    scrib(c,body,0,-32,88,col,{gap:5.4,w:5.4,seed:i});
    scrib(c,body,0,-32,88,col+'b0',{gap:8,w:4.4,a:0.5,seed:i+9});
    path(c,B.body,null,dark,4.2);
    c.save();c.rotate(0.014);c.translate(1.5,-1);path(c,B.body,null,dark+'aa',2.6);c.restore();
    if(B.tusk)path(c,B.tusk,null,'#7a5a3c',6);
    if(B.tusk)path(c,B.tusk,null,'#fff6da',3);
    disc(c,B.eye[0],B.eye[1],4.6,'#fffaf0');ring(c,B.eye[0],B.eye[1],4.6,dark,1.6);disc(c,B.eye[0]+1,B.eye[1]+0.4,2,ink);
  },true)));
  function mixInk(col){return col==='#2b2b30'?'#0f0f16':deep(col,0.45);}
  function doodle(c,i,x,y,s,a=0){
    pose(c,x,y,abs(s),a);if(s<0)c.scale(-1,1);
    c.drawImage(doodles[i](),-100,-100,200,130);c.restore();
  }
  // The robot, the way a seven-year-old builds one. 160 by 250, feet at the bottom middle.
  const toybot=once(()=>layer(160,250,2.4,c=>{
    c.translate(0,115);
    const part=(x,y,w,h,col,seed)=>{
      const q=[[x,y],[x+w,y+2],[x+w-2,y+h],[x+2,y+h-1]];
      if(col)scrib(c,q,x+w/2,y+h/2,max(w,h),col,{gap:6,w:6,seed});
      wob(c,outline(q,5),'#33303e',4.4,seed);
    };
    part(-26,-228,52,44,'#c9c6cf',1);part(-36,-180,72,66,'#2f6fd6',2);
    part(-66,-182,28,30,'#d63a2f',3);part(38,-182,28,30,'#d63a2f',4);
    part(-60,-150,16,56,'#c9c6cf',5);part(44,-150,16,56,'#c9c6cf',6);
    part(-32,-110,26,86,'#fff3d2',7);part(7,-110,26,86,'#fff3d2',8);
    part(-44,-24,38,20,'#c9c6cf',9);part(6,-24,38,20,'#c9c6cf',10);
    disc(c,-11,-210,4.5,ink);disc(c,12,-210,4.5,ink);
    wob(c,[[-13,-197],[-5,-192],[6,-192],[14,-198]],'#33303e',3.4,11);
  },true));
  function sunny(c,x,y,r,u=1,t=0){
    const disk=new Path2D();disk.arc(x,y,r*rise(u,0,0.4),0,tau);
    scrib(c,disk,x,y,r*1.1,'#ffb92e',{gap:7,w:7});scrib(c,disk,x,y,r*1.1,'#ffa414',{gap:10,w:5,a:0.6,seed:4});
    wob(c,many(floor(30*rise(u,0,0.4))+1,i=>polar(x,y,i*tau/29,r)),'#e0790b',5,3);
    for(let i=0;i<13;i++){
      const v=phase(u,0.4+i*0.045,0.46+i*0.045);
      if(v)wob(c,between(polar(x,y,i*tau/13,r*1.28),polar(x,y,i*tau/13,r*(1.28+v*(0.4+0.16*(i%2)))),4),'#f59a12',7,i);
    }
    if(u>0.95){disc(c,x-r*0.3,y-r*0.12,r*0.09,ink);disc(c,x+r*0.32,y-r*0.12,r*0.09,ink);wob(c,[[x-r*0.38,y+r*0.2],[x-r*0.12,y+r*0.42],[x+r*0.18,y+r*0.42],[x+r*0.42,y+r*0.17]],'#7c3c0c',4,8);}
  }
  function palm(c,x,y,s){
    pose(c,x,y,s);
    scrib(c,[[-8,0],[-3,-84],[7,-84],[11,0]],0,-42,60,'#9a6232',{gap:7,w:6,a:0.1});
    for(let i=0;i<6;i++){
      const a=-PI*0.02-i*PI*0.19,q=many(7,k=>[2+k*12*cos(a),-86+k*12*sin(a)*0.8+k*k*1.5]);
      wob(c,q,'#2c9a4b',7,i);wob(c,q.map(([u,v])=>[u,v+7]),'#1f7a3d',4,i+5);
    }
    c.restore();
  }
  // The kingdom in crayon. o places its pieces, so the same drawing can lie behind the torn world or across two pages.
  function kidworld(c,W,o){
    const {sun,temple:[tx,ty,ts],hills,grass,sea}=o;
    const peaks=many(o.peaks||9,i=>[-W+i*2*W/((o.peaks||9)-1),hills-(i%2?46+92*noise(i+3):0)]);
    scrib(c,[...peaks,[W,hills+20],[-W,hills+20]],0,hills-40,W*1.05,'#a58ac9',{gap:15,w:8,a:1.1});
    wob(c,peaks.flatMap((p,i)=>i?between(peaks[i-1],p,7).slice(1):[p]),'#6b4d9a',7,4);
    if(sun)sunny(c,...sun);
    for(const [x,y,s] of o.clouds||[])wob(c,many(27,i=>{const a=i/26*tau;return [x+s*(74*cos(a)+13*cos(a*6)),y+s*(25*sin(a)+11*sin(a*6))];}),'#5aa7e6',6,x);
    pose(c,tx,ty,ts);
    for(let i=0;i<4;i++){
      const w=112-i*22,y=-i*24,q=[[-w,y],[-w+8,y-24],[w-8,y-24],[w,y]];
      scrib(c,q,0,y-12,w*1.1,i%2?'#e9a13e':'#d97f2e',{gap:7,w:6,a:0.25,seed:i});wob(c,outline(q,6),'#7a3f16',4,i);
    }
    const roof=[[-48,-122],[0,-176],[48,-122]];
    scrib(c,roof,0,-146,60,'#c9502b',{gap:7,w:6});wob(c,outline(roof,5),'#7a3f16',4.4,7);
    wob(c,outline([[-13,-96],[-13,-122],[13,-122],[13,-96]],3),'#7a3f16',4,9);c.restore();
    const band=[[-W,grass],[W,grass+4],[W,sea],[-W,sea+3]];
    scrib(c,band,0,(grass+sea)/2,W*1.05,'#4fb45a',{gap:13,w:10,a:1.35});
    scrib(c,band,0,(grass+sea)/2,W*1.05,'#2f9447',{gap:24,w:6,a:1.8,seed:3});
    wob(c,many(60,i=>[-W+i*2*W/59,grass-4-9*(i%2)]),'#267c3b',5,2);
    for(const p of o.palms||[])palm(c,...p);
    for(let j=0;j<(o.waves||3);j++)wob(c,many(76,i=>[-W+i*2*W/75,sea+20+j*26+7*sin(i*1.3+j)]),j%2?'#5aa7e6':'#2f7fd0',6,j+20);
    for(const [x,y,col] of o.flowers||[]){
      wob(c,[[x,y],[x+2,y-24]],'#267c3b',4,x);
      for(let i=0;i<5;i++)disc(c,x+2+8*cos(i*tau/5),y-28+8*sin(i*tau/5),5.4,col);
      disc(c,x+2,y-28,4,'#ffcf3a');
    }
  }
  function paper(c,W,H,gap=27){
    box(c,-W,-H,2*W,2*H,fade(c,-W,-H,W,H,'#fff6dc','#fbeac4','#f3dcae'));
    for(let y=-H+gap;y<H;y+=gap)line(c,[[-W,y],[W,y+3]],'#6b9ac94a',1.7);
    for(let i=0;i<150;i++)disc(c,(noise(i+5)*2-1)*W,(noise(i+91)*2-1)*H,0.8+noise(i)*1.4,'#b98a4a40');
  }
  // What lies behind the painted kingdom: its first drawing, piece for piece in the same place.
  const under=new Map();
  function original(X,Y){
    const id=Math.round(X)+'x'+Math.round(Y);
    if(!under.has(id)){
      const res=min(1.3,1700/(2*max(X,Y)));
      const wax=layer(2*X,2*Y,res,c=>kidworld(c,X,{sun:[-min(210,X*0.34),-Y*0.36,56],temple:[0,96,1.75],hills:24,grass:86,sea:196,waves:9,peaks:floor(X/62)*2+1,
        clouds:[[190,-Y*0.52,1.1],[-150,-Y*0.66,0.8],[236,-Y*0.2,0.8]],palms:[[-236,190,1.1],[246,186,1]],
        flowers:[[-150,188,'#ef5b8d'],[118,192,'#d63a2f'],[52,194,'#8a5bd0'],[-70,193,'#f28c28']]}),true);
      under.set(id,layer(2*X,2*Y,res,c=>{paper(c,X,Y,34);c.drawImage(wax,-X,-Y,2*X,2*Y);}));
    }
    return under.get(id);
  }

  // ---- The sketchbook ----
  // Two halves that hinge on the spine, each a cover board, a block of pages and one curved leaf. Only one half ever
  // swings, so the still half is painted first and nothing can cut through anything else.
  const LEAF=[398,438],THICK=26;
  const hidebound=mats.plastic('#a63d33'),edges=mats.matte('#f1dfb4');
  const halfBook=once(()=>({board:at(block(LEAF[0]+18,LEAF[1]+34,9,hidebound,{bevel:4}),0,-LEAF[1]/2-17,0),block:at(block(LEAF[0]-4,LEAF[1]-2,THICK,edges,{bevel:2}),0,1-LEAF[1]/2,0)}));
  const pageArt=once(()=>layer(796,438,2.2,c=>kidworld(c,398,{temple:[186,62,0.92],hills:-26,grass:34,sea:152,waves:2,peaks:13,
    clouds:[[-150,-168,0.8],[70,-174,0.7],[318,-92,0.7]],palms:[[-372,84,0.72],[366,84,0.78]],
    flowers:[[-196,176,'#ef5b8d'],[36,182,'#d63a2f'],[-30,178,'#8a5bd0'],[224,120,'#f28c28']]}),true));
  const SPOTS=[[-282,80,1.3],[-236,190,1.24],[292,190,-1.22],[120,196,1.2],[214,-122,1.06]];
  // o: sun (how much of it is drawn), awake (the drawings stir), bot, mend (the gold down the gutter).
  function spread(c,t,o){
    paper(c,398,219);
    c.drawImage(pageArt(),-398,-219,796,438);
    if(o.sun)sunny(c,-288,-138,36,o.sun);
    for(let i=0;i<5;i++){
      const [x,y,s]=SPOTS[i],w=o.awake||0;
      doodle(c,i,x+w*9*sin(t*2.1+i*2),y-w*7*abs(sin(t*3+i)),s,w*0.07*sin(t*3+i*1.7));
    }
    if(o.bot)c.drawImage(toybot(),-178,-66,160,250);
  }
  // The tear ran down the fold, so the gold binds the book again.
  function gutter(c,u){
    for(let i=0;i<13;i++){
      const v=phase(u,i/13,(i+1)/13);if(!v)break;
      const y=206-i*34,a=[-25-5*noise(i),y+7],b=[25+6*noise(i+4),y-13];
      disc(c,...a,4,'#6b3b16');goldline(c,between(a,[lerp(a[0],b[0],v),lerp(a[1],b[1],v)],3),8.5);if(v===1)disc(c,...b,4,'#6b3b16');
    }
    const n=max(2,floor(u*40));goldline(c,many(n,i=>[4*sin(i*1.4),216-i*10.8]),5);
  }
  const leaves=once(()=>[0,1].map(()=>M.texture(LEAF[0]*2.2,LEAF[1]*2.2,()=>{})));
  function printLeaves(t,o){
    leaves().forEach((pic,i)=>{
      const c=pic.getContext('2d');c.save();c.scale(2.2,2.2);c.translate(i?0:398,219);
      spread(c,t,o);
      box(c,i?0:-90,-219,90,438,fade(c,0,0,i?90:-90,0,'#6b3d1e88','#6b3d1e00'));
      if(o.mend)gutter(c,o.mend);
      c.restore();
    });
    return leaves();
  }
  const covers=once(()=>[
    // The front: a footprint and nothing else, pressed hard.
    layer(416,472,1.6,c=>{
      box(c,-208,-236,416,472,fade(c,-208,-236,208,236,'#b9493c','#a03a31','#7d2a28'));
      path(c,'M-186 -214 H186 V214 H-186Z',null,'#e8b25a',5);
      const wax=layer(416,472,1.6,k=>{
        for(const d of [-1,0,1]){
          const toe=[[d*42-17,16],[d*92-9,-92+abs(d)*36],[d*108,-138+abs(d)*48],[d*92+11,-88+abs(d)*36],[d*42+17,16]];
          scrib(k,toe,d*66,-58,110,'#ffcf4a',{gap:8,w:8,seed:d});wob(k,outline(toe,5),'#fff1cc',6,d+3);
        }
        const heel=many(20,i=>polar(0,58,i*tau/20,52));scrib(k,heel,0,58,60,'#ffcf4a',{gap:8,w:8});wob(k,[...heel,heel[0]],'#fff1cc',6,8);
      },true);
      c.drawImage(wax,-208,-236,416,472);
    }),
    // The back: the sixth, whom nobody finds unless they turn the book over.
    layer(416,472,1.6,c=>{
      box(c,-208,-236,416,472,fade(c,-208,-236,208,236,'#1d5963','#164d55','#0d343d'));
      path(c,'M-186 -214 H186 V214 H-186Z',null,'#e8b25a',5);
      const wax=layer(416,472,1.6,k=>{
        const s=many(60,i=>{const v=i/59;return [-168+v*250+22*sin(v*13),130-v*150+48*sin(v*9.4)];});
        for(let i=5;i<56;i+=5){const [a,b]=s[i];wob(k,[[a-9,b-14],[a-2,b-44],[a+10,b-15]],'#ffb633',6,i);}
        wob(k,s,'#2fc98d',33,2);wob(k,s.map(([a,b])=>[a,b+7]),'#1c8f66',10,5);
        const [hx,hy]=s[59],skull=[[hx-30,hy-14],[hx-6,hy-42],[hx+36,hy-32],[hx+78,hy-12],[hx+74,hy+14],[hx+26,hy+26],[hx-22,hy+20]];
        scrib(k,skull,hx+20,hy,70,'#2fc98d',{gap:7,w:8});wob(k,outline(skull,4),'#0d5a40',6,3);
        for(const d of [0,1])wob(k,[[hx-4+d*20,hy-36],[hx-20+d*22,hy-74],[hx-2+d*24,hy-98]],'#ffcf4a',8,d);
        disc(k,hx+30,hy-14,8,'#fff6da');disc(k,hx+33,hy-13,4,ink);
        wob(k,[[hx+76,hy+4],[hx+96,hy-14],[hx+104,hy+8]],'#ffcf4a',4,6);
        for(let j=0;j<3;j++)wob(k,many(30,i=>[-160+i*11,172+j*17+6*sin(i*1.2+j)]),'#8fd6ea',6,j);
      },true);
      c.drawImage(wax,-208,-236,416,472);label(c,0,-154,'VI',54,ivory);
    })]);
  // at, R and s place it; left and right are how far each half has swung over the other (0 open, 1 shut).
  function book(c,P,{at,R=turn(),s=1,left=0,right=0,pages:pics},lamp){
    const [W,H]=LEAF,centre=vec.add(at,vec.app(R,[0,0,-THICK]),s);
    const spin=d=>vec.mul(R,turn(0,d*PI*(d<0?left:right),0));
    const spot=(d,u,y,w)=>vec.add(centre,vec.app(spin(d),[d*u,y,THICK-w]),s);
    const half=d=>{
      const shut=d<0?left:right,Q=spin(d),{board,block:leafs}=halfBook(),place=(u,w)=>({at:spot(d,u,0,w),R:Q,scale:s});
      const out=vec.app(Q,[0,0,-1]),eye=vec.sub(P.pos,spot(d,W/2,0,THICK)),inside=vec.dot(out,eye)>0;
      if(inside)draw(c,P,board,place(W/2+9,-5),lamp);
      draw(c,P,leafs,place(W/2,THICK/2),lamp);
      if(!inside){
        draw(c,P,board,place(W/2+9,-5),lamp);
        M.sheet(c,P,(u,v)=>spot(d,d<0?(W+14)*u:(W+14)*(1-u),(H+30)*(0.5-v),-10.4),covers()[d<0?0:1],{nu:5,nv:5,L:lamp});
      }else M.sheet(c,P,(u,v)=>{
        const w=d<0?1-u:u;
        return spot(d,W*w,H*(0.5-v),THICK+0.6+(1-shut)*(15*sin(PI*w**0.55)-9*(1-w)**9));
      },pics[d<0?0:1],{nu:12,nv:7,L:lamp});
    };
    const spine=[[-1,H/2+16],[1,H/2+16],[1,-H/2-16],[-1,-H/2-16]].map(([d,y])=>spot(d,0,y,-9));
    const moving=left>0?-1:1;
    space.face(c,P,spine,'#7d2a28','#4b1b1c',2);
    half(-moving);half(moving);
  }

  // ---- The crayon itself, turned on a lathe. Its tip is at the origin and its butt points up. ----
  function waxstick(rest,peel,broken){
    const len=34+168*rest,sleeve=mats.matte('#f0a93a'),dark=mats.matte('#3a1c22'),wax=mats.plastic('#ffb21f',{rim:0.3}),r=16;
    const nose=broken?[[0,3],[7,0],[13,5],[r,2]]:[[0,0],[4,1],[r,30]],from=broken?14:46;
    const out=[lathe([...nose,[r,len-4],[r-3,len],[0,len]],14,wax,{hard:false})];
    if(len-from>14){
      const a=from,b=len-9;
      out.push(M.over(lathe([[r+1.6,a],[r+1.6,b]],14,sleeve),2));
      for(const y of [a+3,b-9])if(b-a>34)out.push(M.over(lathe([[r+2.2,y],[r+2.2,y+6]],14,dark),4));
    }
    if(peel>0)out.push(M.surface((u,v)=>{
      // The wrapper lets go at the nib and coils away, still caught at one corner.
      const a=u*tau*1.7*peel,rr=(r+3)*(1+u*1.5*peel);
      return [rr*sin(a)+u*20*peel,from+8+v*(26-8*u)+u*34*peel*sin(u*3),-rr*cos(a)];
    },22,3,mats.matte('#ffc65a',{two:true})));
    return join(...out);
  }
  const sleeving=['#ef8a2c','#3a1c22'];
  const torn=once(()=>join(...[[0,0.14,0],[0.14,0.27,1],[0.27,0.78,0],[0.78,0.9,1],[0.9,1,0]].map(([a,b,k])=>M.surface((u,v)=>{
    // What is left of the sleeve: a loose curl with a ragged end, its two printed bands still on it.
    const an=0.3+u*tau*0.98,r=13+u*17,w=lerp(a,b,v),end=u>0.93?5*sin(w*31):0;
    return [(w-0.5)*58,r*(1-cos(an))-u*3+end*0.4,-r*sin(an)-u*10+end];
  },20,2,mats.matte(sleeving[k],{two:true})))));

  // ---- The page itself ----
  // A tear with one shared edge. mid(y) is the line it follows and gap(y) how far each side has moved from it, both in
  // stage units, so a page can open from the top while its foot still holds.
  const tearLine=y=>38*sin(y*0.0076+0.6)+19*sin(y*0.021+2)+7*sin(y*0.067)+9*(noise(floor(y/13))-0.5);
  // Anything cut to a ragged shape is painted whole on a spare plane first and cut once, which is far cheaper than
  // cutting every stroke of it.
  const spares=[];
  function cutout(c,X,Y,shape,paint,i=0){
    const q=spares[i]&&spares[i].X===X&&spares[i].Y===Y?spares[i]:spares[i]={...sheet(X,Y),X,Y};
    q.c.clearRect(-X,-Y,2*X,2*Y);q.c.save();paint(q.c);q.c.restore();
    c.save();c.clip(shape);c.drawImage(q.pic,-X,-Y,2*X,2*Y);c.restore();
  }
  function rip(c,pic,behind,X,Y,gap){
    const n=64,H=2*Y/n,ys=many(n+1,i=>i*H-Y);
    if(gap(-Y)<=0.5){c.drawImage(pic,-X,-Y,2*X,2*Y);return;}
    c.drawImage(behind,-X,-Y,2*X,2*Y);
    for(const d of sides){
      const edge=ys.map(y=>[tearLine(y)+d*gap(y),y]);
      const lip=ys.map((y,i)=>[edge[i][0]-d*min(1,gap(y)/24)*(17+13*sin(y*0.013+d)+11*noise(i*1.7+d)),y]);
      // the torn sheet stands off the drawing and shades it
      for(let k=3;k>0;k--)poly(c,[...lip.map(([x,y])=>[x-d*k*9,y+k*5]),[d*X*1.1,Y+20],[d*X*1.1,-Y]],'#5a2c1c22');
      poly(c,[...lip,[d*X*1.02,Y],[d*X*1.02,-Y]],fade(c,0,-Y,0,Y,'#fffdf2','#f1dcb6','#fff6dd'));
      cutout(c,X,Y,shapeOf([...edge,[d*X*1.02,Y+2],[d*X*1.02,-Y-2]]),q=>{
        for(let i=0;i<n;i++){
          const off=d*(gap(ys[i])+gap(ys[i+1]))/2;
          q.drawImage(pic,0,i*pic.height/n,pic.width,pic.height/n,off-X,ys[i],2*X,H+1.4);
        }
      });
      line(c,edge,'#ffffffb8',2.4);line(c,lip,'#b98a5a80',1.6);
    }
  }
  // One scene leaves as a page being turned over the next. Nothing goes white.
  function turnover(c,snap,X,Y,u){
    if(u<=0||u>=1)return;
    const span=2*X+520,x=X+60-span*u*u*(3-2*u),fold=min(430,120+X*0.6)*sin(PI*min(1,u*1.15+0.05))+40,lean=70*sin(PI*u);
    const at=(w,y)=>[x+w+lean*(y/Y),y];
    c.save();c.clip(shapeOf([[-X-9,-Y-9],at(0,-Y-9),at(0,Y+9),[-X-9,Y+9]]));c.drawImage(snap,-X,-Y,2*X,2*Y);c.restore();
    for(let k=1;k<6;k++)poly(c,[at(0,-Y),at(k*17,-Y),at(k*17,Y),at(0,Y)],'#2a12181c');
    const a=at(-fold,-Y),b=at(0,-Y);
    poly(c,[a,b,at(0,Y),at(-fold*0.92,Y)],fade(c,x-fold,0,x,0,'#fff8e2','#f6e3ba','#c39a63'));
    c.save();c.globalAlpha*=0.5;for(let y=-Y;y<Y;y+=34)line(c,[at(-fold*0.96,y),at(-6,y)],'#6b9ac955',1.6);c.restore();
    line(c,[a,at(-fold*0.92,Y)],'#ffffff',3);
  }
  // One skeleton, two skins. All the poses share the same hips, neck and
  // jaw pivots so the museum fossil never shifts as its flesh grows back.
  // Cross sections measured along the animal, from the pelvis to the nose.
  // Local Y on each loft becomes forward (-Z), local Z becomes height.
  function anatomy(rows,mat,count=14){
    const form=M.loft(rows.map(([y,z,rx,rz,e=2])=>({y,z,rx,rz,e})));
    return at(form.mesh(count,rows.length*2,mat),0,0,0,-PI/2);
  }
  const HIDES=[['#ac392b','#6f2430','#f39a50'],['#5f7f3c','#33502f','#d8c27a'],['#c08a35','#7a4a22','#f3d9a0'],['#6a5590','#3b2c5c','#d9b7c9'],['#8f5a3a','#4d2c24','#e0b483']];
  const rex=[null,...HIDES].map(skin=>once(()=>{
    const fossil=!skin,hide=fossil?chalk:mats.matte(skin[0]),ridge=fossil?chalk:mats.matte(skin[1]);
    const belly=fossil?chalk:mats.matte(skin[2]),gum=mats.matte('#661632');
    const spine=tube([[0,141,81],[0,156,19],[0,154,-57],[0,184,-99],[0,187,-116]],9,8,chalk);
    const ribs=many(11,i=>{
      const w=29+15*sin(i*0.3),z=58-i*12;
      return tube([[0,154,z],[w,131,z],[w,106,z],[13,92,z-6],[-13,92,z-6],[-w,106,z],[-w,131,z],[0,154,z]],3,6,chalk);
    });
    const body=join(...(fossil?[spine,...ribs]:[
      anatomy([[-92,134,18,24],[-52,136,46,42],[0,126,51,52],[52,125,45,45],[81,148,34,39],[103,172,31,35],[127,183,30,30]],hide),
      anatomy([[-62,109,20,13],[-6,98,42,27],[53,100,36,25],[82,128,29,24],[123,169,20,23]],belly),
      ...many(11,i=>at(plate([[-10,0],[0,12],[13,0]],7,ridge),0,172+max(0,i-7)*9,62-i*16,0,PI/2)),
      ...sides.flatMap(d=>many(6,i=>tube([[d*15,174,54-19*i],[d*36,159,49-19*i],[d*47,125+11*sin(i),43-19*i]],u=>7*(1-u)+1,6,ridge)))
    ]),...sides.flatMap(d=>[
      tube([[d*27,126,-56],[d*43,95,-61],[d*38,103,-88]],fossil?4:7,7,hide),
      ...sides.map(k=>spike([d*38+k*3,103,-88],[d*35+k*4,97,-101],3,chalk))
    ]));
    const skull=join(
      anatomy([[-32,16,19,24],[-12,23,45,40,2.5],[21,16,47,40,2.6],[59,10,33,29,3],[95,8,35,24,3],[119,6,26,19],[124,1,12,12]],hide,20),
      anatomy([[6,-14,32,7],[64,-16,35,7],[108,-13,28,5],[120,-10,18,4]],fossil?night:gum),
      ...sides.flatMap(d=>[
        ell(44*d,22,-19,8,18,17,night),
        ell(49*d,21,-23,6,9,9,fossil?night:pupil),
        ell(54*d,21,-24,2,7,2,night),
        tube([[d*32,47,12],[d*48,43,-17],[d*37,30,-48],[d*31,29,-85]],u=>10-7*u,7,ridge),
        ell(d*32,9,-95,5,5,10,night),
        ell(d*35,4,-58,4,10,18,fossil?night:ridge),
        tube([[d*37,-1,8],[d*46,-8,-28],[d*31,-12,-84]],5,6,belly),
        ...many(10,i=>spike([d*(i<2?22+i*5:31),-13,-113+10*i],[d*(i<2?21+i*5:29),-29-9*sin(i*0.44),-109+10*i],5.2,tooth))
      ]),...many(4,i=>spike([i*10-15,-10,-118],[i*10-15,-31,-116],5,tooth)));
    const jaw=join(
      anatomy([[-9,0,26,14],[19,-4,36,15],[69,-9,29,10],[104,-6,23,10],[114,-5,9,7]],belly),
      ell(0,2,-54,26,7,55,night),
      ...(fossil?[]:[anatomy([[7,3,16,7],[41,10,19,7],[76,5,16,6],[95,4,9,3]],mats.paint('#ed5062'))]),
      ...sides.flatMap(d=>many(8,i=>spike([d*(i?25:18),0,-103+i*11],[d*(i?24:19),14+4*sin(i),-100+i*11],4,tooth))));
    const foot=join(...[-1,0,1].flatMap(i=>[
      tube([[0,13,0],[i*9,9,-19],[i*14,7,-34+abs(i)*6]],fossil?4:7,7,hide),
      spike([i*14,7,-34+abs(i)*6],[i*17,2,-50+abs(i)*7],5,chalk)]));
    return {body,skull,jaw,foot,hide};
  }));
  function tyrant(c,P,xyz,yaw,s,t,fossil,walk,look,roar,herd=0){
    const {body,skull,jaw,foot,hide}=rex[fossil?0:1+herd](),R=turn(0,yaw,0),parts=[];
    function add(mesh,q,a=0,b=0){
      parts.push(...M.faces(c,P,mesh,{at:vec.add(xyz,vec.app(R,q),s),scale:s,R:vec.mul(R,turn(a,b,0))},fossil?moon:L));
    }
    const beat=t*5.5,lift=walk*6*abs(sin(beat))+1.4*sin(3*t);
    add(body,[0,lift,0]);
    add(tube(many(16,i=>[i*3.9*sin(i*0.21+t*2),139-3*i+15*cos(t+i*0.27),49+i*15]),
      u=>(fossil?9:34)*(1-u)+2,9,hide),[0,lift,0]);
    for(const d of sides){
      // Only the forward swing lifts a foot. The knee and hock fold above it.
      const dz=d*walk*36*sin(beat),up=walk*max(0,d*cos(beat))*22;
      const hip=[d*36,131+lift,16],knee=[d*41,78+up*0.66,-17+dz*0.56];
      const hock=[d*38,47+up,26+dz],ankle=[d*39,up,7+dz];
      add(tube([hip,knee,hock,[ankle[0],up+11,ankle[2]]],u=>fossil?5:26-19*u,9,hide),[0,0,0]);
      if(!fossil)add(ell(d*36,118+lift,7+dz*0.24,28,45,37,hide),[0,0,0]);
      add(foot,ankle);
    }
    const pivot=[0,183+lift+roar*11,-118],tilt=0.19*roar+0.04*sin(t*4);
    add(skull,pivot,tilt,look);
    add(jaw,vec.add(pivot,vec.app(turn(tilt,look,0),[0,-30,-4])),tilt-0.12-0.76*roar,look);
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
  function hall(c,X,Y,t,reverse,walk,roar,view){
    const orbit=rise(t,16,35),close=rise(t,37,46);
    const P=view||cam([-226*sin(PI*orbit)+82*sin(t*0.34)+131*close,222+89*sin(t*0.29)*orbit+11*close,-967+335*close],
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
    const yaw=-1.22+0.77*rise(t,32,43),q=[0,69*(1-reverse),-65*walk];
    // The gold crayon colours the bones in, tail to snout. One skeleton, so the line is all that moves.
    const fill=phase(t,25,33.6),look=0.79*gate(t,14,19,22.5,25),gape=0.31*gate(t,15,18,20,22);
    const bones=(k=c)=>tyrant(k,P,q,yaw,1.49,t,true,0,look,gape),flesh=(k=c)=>tyrant(k,P,q,yaw,1.49,t,false,walk,look,max(gape,roar));
    if(fill<=0)bones();else if(fill>=1)flesh();
    else{
      const x0=lerp(-430,440,fill),rim=many(45,i=>{const y=-480+i*24;return [x0-y*0.16+23*sin(i*1.9+floor(t*3))*(i%2?1:-1),y];});
      cutout(c,X,Y,shapeOf([[X+99,-480],...rim,[X+99,Y+20]]),bones);
      cutout(c,X,Y,shapeOf([[-X-99,-480],...rim,[-X-99,Y+20]]),flesh);
      const show=gate(fill,0,0.05,0.95,1),band=rim.slice(8,31);
      alpha(c,show,()=>{
        goldline(c,band,9);
        const g=0.5+0.5*sin(t*5.2),n=lerp(2,band.length-3,g),a=band[floor(n)],e=band[floor(n)+1],f=n-floor(n),tip=[lerp(a[0],e[0],f),lerp(a[1],e[1],f)];
        const F=cam([0,0,-1000],[0,0,0],1000);
        draw(c,F,waxstick(0.95),{at:[tip[0],-tip[1],0],R:turn(0.4,0.3,-0.7+0.12*cos(t*5.2)),scale:0.95},booklight);
        for(let i=0;i<22;i++){const u=frac(t*0.9+noise(i)),p=band[floor(noise(i+3)*22)];alpha(c,1-u,()=>disc(c,p[0]-30*u,p[1]+110*u*u,2+3*noise(i+7),i%2?gold:'#ffe08a'));}
      });
    }
    if(t<20){
      const p=P.proj([0,16,-254]);if(p)label(c,p[0],p[1],'TYRANNOSAURUS',15,ink);
    }
    for(const d of sides)for(let j=0;j<5;j++)fern(c,d*(X-20-83*j),Y+43,reverse*1.54,-d*0.52,t,'#237252');
  }

  function wax(c,pts,col,w){
    line(c,pts,col,w*0.61);
    for(let i=0;i<6;i++)line(c,pts.map(([x,y],j)=>[x+w*(noise(i+j)-0.5),y+w*(noise(i*26+j)-0.5)]),col+'92',max(1,w/6));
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
  const booklight=M.lamps({amb:0.62,sky:'#a9c2ff',ground:'#7a4a52',rim:'#ffdca0',sun:{dir:[-0.36,0.6,-0.8],col:'#fff0cf',power:1.3}});
  // The book floats up beside the case, opens itself, and the gold crayon finishes its sun.
  function opened(c,X,Y,t,quake){
    const come=rise(t,4.6,7.6),go=rise(t,15.4,18.2),open=rise(t,7.4,10.2),sun=phase(t,10.6,13.8);
    if(come<=0||go>=1)return;
    const P=cam([0,0,-1000],[0,0,0],1000);
    const x=lerp(X+560,-205+205*open,come)+(X+620)*go,y=-14+13*sin(t*1.1)-7*quake*abs(sin(t*3));
    const s=min(1,X/520)*1.02,R=turn(0.05*sin(t*0.9),-0.32*(1-open)+0.09*sin(t*0.7)-0.5*go,0.05-0.02*quake*sin(t*3));
    const at3=[x,y,0],pics=printLeaves(t,{sun:sun,awake:rise(t,12.6,14)});
    book(c,P,{at:at3,R,s,left:1-open,pages:pics},booklight);
    const u=gate(t,9.4,10.6,14.2,15.4);
    if(u>0){
      const a=sun*tau*2.4,r=sun<0.42?22+16*sin(sun*60)*0.5:56,spot=[-288+r*cos(a)*(sun<1?1:0.4),138+r*sin(a),-THICK-8];
      const p=vec.add(at3,vec.app(R,spot),s),far=[X+160,-Y*0.6,-200];
      draw(c,P,waxstick(0.95),{at:vec.mix(far,p,u),R:turn(0.5,0.3,-0.62+0.09*sin(t*9)*(sun>0&&sun<1?1:0)),scale:0.82},booklight);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('zyuranger','after'),-120,-126,240,545);
    covers();pageArt();doodles.forEach(d=>d());
    await shoot(48000,(b,c,t)=>{
      fresh(c,X,Y);
      const enter=rise(t,0,1.8),open=rise(t,4,9),read=gate(t,5,9,15.4,18);
      const quake=gate(t,12,13,17,19);
      const turnKey=rise(t,19,22),gone=rise(t,22.4,25);
      const x=lerp((r.left+r.width/2)/k-X,-286*open*(1-read*0.28),enter);
      const y=lerp((r.top+r.height*126/545)/k-Y,-113+277*open,enter);
      const z=lerp(r.width/240/k,1.12-0.48*open+0.31*gate(t,17,19,22,25),enter);
      const back=rise(t,24,35),roar=gate(t,39,43,46,48);
      alpha(b,enter,()=>{
        hall(b,X,Y,t,back,gate(t,32,35,40,43),roar);
        const light=gate(t,1,2,6,10);
        veil(b,X,Y,0.44*light,'#061329');
        alpha(b,(1-gone)*(1-read),()=>casework(b,x,y,z));
        opened(b,X,Y,t,quake);
      });
      place(key,x,y,z,PI/2*turnKey,(1-gone)*(1-read));
      alpha(c,enter*(1-gone)*(1-read),()=>glass(c,x,y,z));
      glow(c,x,y,350,gold,gate(t,19,21.5,22,25));
      burst(c,x,y,(t-22)/2.2,483,gold);
      // Reverse the hour marks as the stonework and bones line up.
      alpha(c,gate(t,22,24,32,34.5),()=>{
        for(let i=0;i<60;i++){
          const a=i*tau/60-t*0.5;
          line(c,[polar(0,0,a,i%5?393:341),polar(0,0,a,413)],ivory,i%5?3:9);
        }
        label(c,0,284,'− '+Math.round(170*rise(t,23,33))+' MYR',40,ivory);
      });
      if(roar)for(let i=0;i<5;i++){
        const u=phase(t,42+i*0.67,44+i*0.67);
        if(u>0&&u<1)alpha(c,1-u,()=>ring(c,0,-26,96+u*1187,ivory,22*(1-u)));
      }
      veil(c,X,Y,rise(t,46.2,48),'#1a1020');
    }).finished;
  }

  const frond=once(()=>join(
    tube([[0,0,0],[8,94,0],[43,176,0]],u=>14-8*u,7,sand),
    ...many(9,i=>at(plate([[0,0],[62,41],[129,13],[181,-31],[73,3]],4,mats.matte(i%2?'#188969':'#76a731'),{fan:true}),43,174,0,0,i*2.4,0.27*sin(i*4)))));
  const cliff=once(()=>join(...many(6,i=>brick(0,-81-i*132,0,246+17*sin(i),148,269,
    mats.matte(['#4b9560','#815a54','#674050','#b45a45','#6d4953','#423952'][i]),17))));
  const wing=once(()=>plate([[0,0],[122,74],[271,99],[162,20],[83,-62],[0,-46]],7,mats.paint('#da3066')));
  function soar(c,P,x,y,z,t){
    const a=0.68*sin(t*4),hide=mats.paint('#bb214c');
    const pieces=[ell(0,0,0,33,23,85,hide),tube([[0,4,60],[0,20,96],[0,24,122]],u=>17-4*u,8,hide),ell(0,26,132,15,16,30,hide),
      spike([0,24,150],[0,12,246],12,bronze),spike([0,34,128],[0,78,58],11,mats.paint('#ffb633')),
      ...sides.map(d=>ell(d*13,31,142,4,5,6,pupil)),...sides.map(d=>tube([[d*14,-10,-60],[d*18,-20,-112],[d*20,-15,-150]],u=>6-3*u,6,hide))];
    for(const d of sides){
      pieces.push(at(wing(),0,0,0,PI/2,d===1?0:PI,d*a));
      pieces.push(tube([[0,0,-11],[d*108,a*111,54],[d*221,a*229,86]],5,6,chalk));
    }
    draw(c,P,join(...pieces),{at:[x,y,z],turn:[0,0,0.28*sin(t)]},L);
  }
  function valley(c,X,Y,t){
    const lift=rise(t,3,10),pan=gate(t,0,3,4,7),fly=rise(t,18,28);
    const z=-1340+1640*rise(t,1.9,10)+3260*rise(t,11,29);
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
    // The plain the temple stands on, wide enough to run right round it.
    space.face(c,P,[[-3300,-4,3930],[3300,-4,3930],[3300,-4,8200],[-3300,-4,8200]],q=>space.vfade(c,q,'#5f9c58','#6fae5c','#8cc06a'));
    space.face(c,P,[[-3300,-4,3930],[3300,-4,3930],[3300,-688,3930],[-3300,-688,3930]],q=>space.vfade(c,q,'#4a2f45','#7c4540','#a5623d'));
    for(const d of sides)for(let i=5;i>=0;i--)draw(c,P,frond(),{at:[d*(1720+noise(i+3)*900),0,4300+i*420],scale:1.5+noise(i)},L);
    const herd=many(5,i=>{
      // Each keeps its own line down the road, then the five part round the steps and thunder on.
      const v=96*min(t,10)+243*max(t-10,0)+i*168-1015,d=i%2?1:-1,part=rise(v,3900,4800);
      const x=d*lerp(107+24*sin(t+i),1270+i*60,part),ahead=d*(rise(v+60,3900,4800)-part)*1160;
      return {i,v,x,yaw:Math.atan2(-ahead,-60)};
    });
    const runner=h=>{
      const p=P.view([h.x,90,h.v]);if(p[2]<150)return;
      tyrant(c,P,[h.x,0,h.v],h.yaw,0.94+0.4*noise(h.i),t+h.i,false,1,0.2*sin(t+h.i),0.12,h.i);
      const dust=P.proj([h.x,4,h.v-60]);
      if(dust)for(let j=0;j<11;j++){const u=frac(t*1.4+noise(j+h.i*20)),k=P.f/dust[2];alpha(c,0.42*(1-u),()=>disc(c,dust[0]+(noise(j+3)-0.5)*170*k,dust[1]-70*u*k,(12+44*u)*k,'#e2b98a'));}
    };
    for(const h of herd.filter(h=>h.v>5480).sort((a,b)=>b.v-a.v))runner(h);
    draw(c,P,temple(),{at:[0,-154,5480],scale:1.54},L);
    for(let j=16;j>=-5;j--){
      const h=j*245;
      if(h<z-973)continue;
      const gap=j>=3&&j<=7,road=j>=10;
      for(const d of sides){
        const x=d*(gap||road?967:534+106*sin(j));
        const y=83+130*sin(j*0.52+d);
        draw(c,P,cliff(),{at:[x,y,h],scale:1.45},L);
        if(j%2===0)draw(c,P,frond(),{at:[x,y,h]},L);
        if(j>=10&&j<17){
          const a=x-d*213;
          space.face(c,P,[[a,y,h-124],[a,y,h+124],[a-201*d,-688,h+124],[a-201*d,-688,h-124]],'#41d5e4');
          for(let i=0;i<14;i++){
            const v=frac(t*1.13+noise(i)),q=u=>[a-201*d*u,lerp(y,-688,u),h+noise(i+100)*238-119];
            space.seg(c,P,q(v),q(min(1,v+0.13)),i%2?ivory:blue,4);
          }
        }
      }
      if(road){
        // A stone causeway carries the road over the falls to the temple steps.
        if(j%2===0)draw(c,P,brick(0,-380,0,330,640,96,mats.matte('#8a5a40')),{at:[0,0,h]},L);
        draw(c,P,brick(0,-32,0,610,62,247,j%2?sand:mats.matte('#c99555')),{at:[0,0,h]},L);
        for(const d of sides)draw(c,P,brick(d*282,16,0,42,36,120,chalk,3),{at:[0,0,h]},L);
      }
      if(!gap&&j<10){
        space.face(c,P,[[-469,0,h-123],[469,0,h-123],[469,0,h+123],[-469,0,h+123]],j%2?'#a8754b':'#b98251');
        for(let i=0;i<9;i++)space.seg(c,P,[i*100-409,2,h],[i*100-408,2,h+52],'#fed29b66',4);
      }
    }
    // A crayon replaces the falling planks from the far bank back to us.
    const fix=rise(t,6.3,9.65);
    for(let i=0;i<24;i++){
      const u=phase(t,3+i*0.063,5+i*0.063),h=1810-51*i;
      if(u<1)draw(c,P,brick(0,0,0,520,27,49,sand),{at:[0,-896*u*u,h],turn:[u*7,u*3,u]},L);
      if(i<24*fix){
        const points=many(21,k=>P.proj([k*25-250,3+5*sin(k+i),h+9*sin(k*1.8)])).filter(Boolean);
        if(points.length>1){const w=min(130,41000/points[0][2]);wax(c,points,i%2?gold:'#fc8833',w);line(c,points.map(([x,y])=>[x,y-w*0.16]),'#ffe39a99',w*0.12);}
      }
    }
    if(fix>0&&fix<1){
      const p=P.proj([213*sin(t*19),0,1810-1224*fix]);
      if(p)draw(c,P,waxstick(1-fix*0.05),{at:[213*sin(t*19),6,1810-1224*fix],R:turn(-0.5,0,-0.5+0.2*sin(t*19)),scale:2.1},L);
    }
    for(const h of herd.filter(h=>h.v<=5480).sort((a,b)=>b.v-a.v))runner(h);
    if(t>13){
      const u=rise(t,13,18),v=rise(t,23,28);
      soar(c,P,(1-u)*-1654+127*sin(t)+v*1763,166+534*lift-391*fly+81*sin(t),z+670+v*1200,t);
    }
  }
  // The kingdom as a pop-up page. The guardians are cut from the same book and stand on the same ground that will split.
  const YARD=[[2,-630,34,2.5,1],[1,-318,60,2.7,0],[3,520,42,2.35,3],[0,20,-40,3,2]];
  function kingdom(c,X,Y,t,eclipse){
    sky(c,X,Y,t,120,1,eclipse);
    const P=cam([210*sin(t*0.3),468,-1842],[0,300,0],741);
    box(c,-X,150,2*X,Y,fade(c,0,150,0,Y*0.7,'#2f7a63','#1b4a4c','#111734'));
    draw(c,P,temple(),{at:[0,-20,0]},L);
    for(const s of sides){
      draw(c,P,column(),{at:[s*730,0,40],scale:0.74},L);
      for(let i=0;i<7;i++)fern(c,s*(150+112*i),238+30*noise(i),1.5+0.6*noise(i+4),-s*0.24+0.5*(noise(i+9)-0.5),t,i%2?'#1c6e50':'#2a8a5f');
    }
  }
  function tearing(b,c,X,Y,t,page,guard){
    const eclipse=rise(t,30,36),torn=phase(t,37.2,42.6),gap=112*rise(t,38,43.4),tall=Y>X;
    kingdom(page.c,X,Y,t,eclipse);
    const P=cam([60*sin(t*0.3),262,-1010],[0,240+(tall?70:0),0],850),ground=P.proj([0,0,-60])[1];
    const pageGap=y=>{const v=(y+Y)/(2*Y),q=min(1,max(0,torn*1.8-v)),e=q*q*(3-2*q);return e*(gap*(tall?1.62-0.4*v:2.35-0.62*v)+26*rise(t,37.2,38.4));};
    rip(b,page.pic,original(X,Y),X,Y,pageGap);
    if(gap>1){
      poly(b,[[-X,ground-30],[X,ground-30],[X,Y],[-X,Y]],fade(b,0,ground-30,0,min(Y,ground+430),'#3d1c2c00','#4a1f2ccc','#1c0c1cf2'));
      // What the tear uncovers: every guardian, still only wax.
      b.save();const e=many(23,j=>-Y+j*2*Y/22);
      b.clip(shapeOf([...e.map(v=>[tearLine(v)-pageGap(v),v]),...e.reverse().map(v=>[tearLine(v)+pageGap(v),v])]));
      [[-0.52,-60],[0.5,-176],[-0.5,96],[0.5,84],[0.12,-Y*0.47]].forEach(([q,y],i)=>doodle(b,i,tearLine(y)+q*pageGap(y)*1.24,y+40,(i%2?-1:1)*(i===4?0.9:0.8)));
      b.restore();
    }
    ledges(b,P,gap,0,L,Y);spillage(b,P,gap,0,t,min(1,gap/40),min(1,gap/50));
    const shy=rise(t,37,40),slide=gap*1.1+70*shy;
    const stand=([i,x,z,s,n])=>{
      // Up on its hinge like a pop-up, with one small overshoot.
      const u=phase(t,28.5+n*0.9,30+n*0.9);if(!u)return;
      const up=1-(1-u)**3*cos(u*5),k=tall?0.62:1,x1=x*k+Math.sign(x||-1)*slide,p=P.proj([x1,0,z]);if(!p)return;
      pose(b,p[0],p[1]);b.scale(1,max(0.02,up));b.translate(-p[0],-p[1]);
      oval(b,p[0],p[1]+3,s*52*k*P.f/p[2],9,'#1c2f2a66');
      card(b,P,i,[x1,0,z],(x>0?-1:1)*s*(tall?0.74:1)*(i===0&&x>=0?-1:1),t,0.16+0.3*shy,-0.05*shy*Math.sign(x||-1));b.restore();
    };
    for(const y of [...YARD].sort((a,z)=>z[2]-a[2]))stand(y);
    const fly=rise(t,28.4,30.4);
    card(b,P,4,back(P,[tall?-90+150*sin(t*0.8):-X*0.42+190*sin(t*0.6),lerp(-Y-120,-Y*(tall?0.42:0.56)+22*sin(t*1.7),fly)],1000),2.1,t,1);
    // Down she comes, takes the page by its edges, and pulls.
    const come=rise(t,32,35.4),leave=rise(t,42.4,45),wy=-Y*0.24,strain=gate(t,36,37.4,42,43);
    if(come>0)alpha(c,min(1,come*1.8),()=>{
      witchFace(c,0,-Y+(tall?300:150)-480*(1-come)-40*leave,tall?1.15:0.9,t,sin(t*0.7));
      for(const d of sides)witchHand(c,tearLine(wy)+d*(pageGap(wy)+12),wy-460*(1-rise(t,33.6,36.4)),d,tall?1.05:0.95,t,strain);
    });
    for(let j=0;j<40;j++){
      const u=frac(t*0.3+noise(j)),x=tearLine(0)+(noise(j+73)-0.5)*(300+3*gap);
      const q=gate(t,37.4,38.6,43,45)*sin(PI*u);if(q<=0)continue;
      pose(c,x,(u*2-1)*Y,q*(0.5+0.6*noise(j+2)),j+t*2);poly(c,[[0,0],[28,-31],[51,-18],[6,27]],j%3?'#fff3d4':'#e9c48c');c.restore();
    }
  }

  // A plane that is only wiped can keep showing its last picture in some browsers. One faint speck makes it new.
  function fresh(c,X,Y){box(c,-X,-Y,1,1,'#00000003');}
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc),page=sheet(X,Y),left=sheet(X,Y);
    for(const p of pieces)p.style.visibility='hidden';
    original(X,Y);
    let held=0;
    // Scenes change the way a book does: the last picture is turned over the next.
    const keep=(id,paint)=>{if(held!==id){held=id;left.c.clearRect(-X,-Y,2*X,2*Y);paint(left.c);}return left.pic;};
    const none=()=>{};
    return shoot(duration,(b,c,t)=>{
      fresh(c,X,Y);
      if(t<27.4)valley(b,X,Y,t);
      else if(t<45){
        tearing(b,c,X,Y,t,page,guard);
        if(t<29.2)turnover(c,keep(1,k=>valley(k,X,Y,27.4)),X,Y,phase(t,27.4,29.2));
      }else{
        summon(b,X,Y,t);
        if(t<47)turnover(c,keep(2,k=>tearing(k,k,X,Y,45,page,none)),X,Y,phase(t,45,47));
      }
      // The stone tablets lose their outer shells as the page tears.
      const tear=rise(t,37,44);
      for(const d of sides){
        const scale=1.29+tear*0.48;
        const x=d*(161+177*tear),y=272+51*sin(t*0.89+d);
        guard(d,x,y,scale,d*(0.15+sin(t)*0.16),rise(t,31,34));
        if(t>31&&t<42)alpha(c,gate(t,31,34,37,42),()=>{
          pose(c,x,y,scale,d*(0.15+sin(t)*0.16));
          path(c,'M-18 -45 H18 V44 H-18 L-23 -7Z','#ac7448',gold,3);
          path(c,'M-13 21 L0 -31 L13 21 L0 11 Z',null,gold,4);c.restore();
        });
        crumbs(c,x,y,t,(t-39.5)/1.6,40,170);
      }
      veil(c,X,Y,1-rise(t,0,1.6),'#1a1020');
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }
  // ---- The land, split along the same line as the page ----
  // Six beds of rock a side with a grass cap. The two broken faces are one shape, so they close without a seam.
  const BEDS=[[92,'#4f9a5c'],[104,'#a5623d'],[128,'#7c3f42'],[146,'#5c3550'],[178,'#8a4b3a'],[260,'#3d2744']];
  const shelf=[-1,1].map(d=>once(()=>{
    let y=0;
    return BEDS.map(([h,col],j)=>{
      const out=[],top=y;
      const bite=30*sin(j*2.1+0.5),mat=mats.matte(col);
      for(let i=0;i<7;i++){
        const a=i?90+i*150+24*noise(i+j*9):0,b=i===6?2100:90+(i+1)*150+24*noise(i+1+j*9);
        const z0=-150-34*noise(i*3+j*7+d)-(j?0:26),x0=i?a:d>0?bite:-bite,w=b-x0;
        out.push(at(block(w,h+3,430,mat,{bevel:j?6:7}),d*(x0+w/2),y-h,z0+215));
      }
      y-=h;
      if(!j)for(let i=0;i<26;i++){
      const x=d*(38+i*41),z=-168-22*noise(i*3+d)+(i%4?0:120+90*noise(i));
      for(const k of [-1,0,1])out.push(spike([x+k*7,-6,z],[x+k*22,24+17*noise(i+k),z-5],5.4,mats.matte(i%2?'#69b35c':'#3e8750')));
      }
      return {top,rock:join(...out)};
    });
  }));
  function ledges(c,P,gap,y,lamp,Y){
    // Deepest bed first, and none that lies below the picture.
    for(const d of sides)for(const {top,rock} of [...shelf[d<0?0:1]()].reverse()){
      const p=P.proj([0,y+top,-190]);
      if(p&&p[1]<Y+12)draw(c,P,rock,{at:[d*gap,y,0]},lamp);
    }
  }
  // Water off the broken edge, and what the break shakes loose.
  function spillage(c,P,gap,y,t,flow,stones){
    if(flow>0)for(const d of sides)for(let i=0;i<26;i++){
      const u=frac(t*0.8+noise(i+d*30)),z=-60+150*noise(i+7),x=d*(gap-6-54*min(1,u*3)+10*noise(i));
      const q=v=>[x-d*20*v,y+4-560*v*v,z];
      alpha(c,flow*(1-u*0.6),()=>space.seg(c,P,q(u),q(min(1,u+0.13)),i%3?'#63d6ea':ivory,5));
    }
    if(stones>0)for(let j=0;j<34;j++){
      const v=frac(t*0.42+noise(j+6)),d=j%2?1:-1,s=(7+17*noise(j+9))*stones;
      const p=P.proj([d*(gap-8-46*v*noise(j)),y-20-60*noise(j+2)-620*v*v,-150+40*noise(j)]);
      if(!p)continue;
      pose(c,p[0],p[1],s*P.f/p[2]/24,j+t*2.1*d);
      poly(c,[[-23,0],[-6,-23],[31,-16],[39,12],[2,26]],'#6d3a33','#2c1520',2.5);poly(c,[[-23,0],[-6,-23],[31,-16],[4,2]],'#c57a4d');c.restore();
    }
  }
  // Turn a point of the stage back into the world, a given distance in.
  function back(P,[sx,sy],d){
    const v=[sx*d/P.f,-sy*d/P.f],cp=cos(P.pitch),sp=sin(P.pitch),cy=cos(P.yaw),sy1=sin(P.yaw);
    const dy=v[1]*cp+d*sp,z=d*cp-v[1]*sp;
    return [P.pos[0]+v[0]*cy+z*sy1,P.pos[1]+dy,P.pos[2]+z*cy-v[0]*sy1];
  }
  // A guardian cut out of the page: thick white card, a shadow, and the painted figure on it.
  function card(c,P,i,p3,s,t,run=0,angle=0,dim=1){
    const p=P.proj(p3);if(!p)return null;
    const k=P.f/p[2];
    alpha(c,dim,()=>beast(c,i,p[0],p[1],s*k,t,run,angle,true));
    const B=ZY_BEASTS[i],z=abs(s)*k,h=[B.head[0]*Math.sign(s)*z,B.head[1]*z];
    return [p[0]+h[0]*cos(angle)-h[1]*sin(angle),p[1]+h[0]*sin(angle)+h[1]*cos(angle)];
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
  function serpent(c,P,t,height,roar,{hands,grip=0,calm=1,x0=0}={}){
    const spin=0.33*sin(t*1.18)*calm,x=x0+94*sin(t*0.74)*calm;
    const R=turn(0.17*roar,spin,0.1*sin(t*2));
    const q=[x,height,0],parts=[];
    function add(m,at,R,scale=1){parts.push(...M.faces(c,P,m,{at,R,scale},L));}
    for(let i=0;i<13;i++){
      const v=i/12;
      add(collar(),[x0*0.35*v+x*(1-v)+108*sin(v*tau+t)*v*(0.4+0.6*calm),height-94-i*54,50+v*114],turn(0,spin*(1-v),0.2*sin(v*tau+t)),0.8+v*0.66);
    }
    for(const d of sides){
      const whisker=many(19,i=>[d*(41+19*i),-46-8*i+61*sin(i*0.54+t*3)*i/18,-174+5*i]);
      add(tube(whisker,u=>7-6*u,6,bronze),q,R);
      if(hands&&grip>0){
        // Shoulder, elbow, wrist, then three gold claws hooked over the torn edge towards us.
        const palm=hands[d<0?0:1],from=[d*84+x*0.6,height-196,60],hand=vec.mix([from[0]+d*60,from[1]-120,from[2]],palm,grip);
        const elbow=vec.add(vec.mix(from,hand,0.52),[d*6,-74,70]);
        add(tube(many(9,i=>{const u=i/8;return many(3,k=>(1-u)**2*from[k]+2*u*(1-u)*elbow[k]+u*u*hand[k]);}),u=>44-17*u,9,emerald),[0,0,0],turn());
        add(ell(0,0,0,38,34,24,emerald),hand,turn());
        for(let j=0;j<5;j++)add(spike([0,8,0],[d*-8,46,20],11,bronze),vec.mix(from,hand,0.2+j*0.15),turn());
        for(let j=-1;j<2;j++){
          const a=[hand[0]+d*6,hand[1]+j*27,hand[2]-10],b=[hand[0]-d*34,hand[1]+j*33+9,hand[2]-44],e=[hand[0]-d*20,hand[1]+j*36-20,hand[2]-86];
          add(tube([a,b],u=>14-3*u,8,emerald),[0,0,0],turn());add(tube([b,vec.add(vec.mix(b,e,0.5),[-d*12,2,0]),e],u=>11*(1-u)+0.6,8,mats.metal('#ffc24a')),[0,0,0],turn());
        }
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
  // ---- Act 3: the binding ----
  // One stage for the whole fight. The page tears behind it, the land splits under it, and the drawing shows through
  // both. Everything that stands in it is placed in the same world, so feet, hands and stitches agree.
  function witchFace(c,x,y,s,t,look){
    pose(c,x,y,s,0.05*sin(t*0.9));
    const velvet=fade(c,0,-246,0,327,'#0b0726','#2b1144','#641749');
    path(c,'M-324 216 Q-151 40 -155 -107 L-73 -75 L0 -306 L71 -85 L155 -127 Q143 31 338 221 L116 155 L26 240 L-98 166Z',velvet,rose,4);
    for(const d of sides)path(c,'M'+d*150+' -92 Q'+d*132+' 40 '+d*262+' 172',null,'#b5348e66',5);
    path(c,'M-148 -8 Q0 -96 156 -8 L23 139 L-13 145Z',fade(c,0,-60,0,140,'#241040','#0e0719'));
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      glow(c,64,19,87,rose);path(c,'M19 29 L104 -9 Q78 62 19 29',fade(c,0,-9,0,46,'#ff9cc6',rose,'#b01e63'));
      disc(c,62+d*look*9,19,7,ivory);disc(c,62+d*look*9,19,3,ink);path(c,'M12 14 L112 -26',null,'#0e0719',9);c.restore();
    }
    path(c,'M-49 71 Q-5 94 58 68 Q0 136 -49 71',ivory);
    for(let i=0;i<5;i++)line(c,[[-29+i*15,80+(i%2)],[-26+i*13,104-abs(i-2)*5]],'#3a1b46',2.4);
    c.restore();
  }
  // Her fingers come round the edge of the paper from the front, sleeve and all.
  function witchHand(c,x,y,d,s,t,strain){
    pose(c,x,y,s,d*(0.1+0.05*sin(t*1.3)));c.scale(d,1);
    const velvet=fade(c,0,-300,0,60,'#0b0726','#2b1144','#641749');
    path(c,'M26 -48 Q120 -190 330 -330 L1100 -900 L1180 -640 L470 -190 Q250 -90 92 64 Q30 60 26 -48Z',velvet,'#b5348e',4);for(const [q,z] of [[210,330],[330,470]])path(c,'M'+q+' '+(-q*0.92)+' Q'+(q+50)+' '+(-q*0.6)+' '+z+' '+(-z*0.42),null,'#b5348e55',4);
    path(c,'M20 -44 Q70 -70 104 -20 Q112 40 70 66 Q22 60 20 -44Z',fade(c,10,0,110,0,'#6a3a8a','#2b1144'),'#b5348e',3);
    for(let j=0;j<4;j++){
      const y0=-40+j*30,bend=9*strain*sin(t*7+j)+j*3;
      path(c,'M44 '+(y0-9)+' Q-4 '+(y0-24)+' -34 '+(y0+4+bend)+' L-62 '+(y0+30+bend)+' L-26 '+(y0+21+bend)+' Q2 '+(y0+4)+' 46 '+(y0+13)+'Z',
        fade(c,-60,0,40,0,ivory,'#7c4a9c','#3a1b5a'),'#170a26',2.6);
    }
    c.restore();
  }
  const FIGHT={snap:20,peel:22,snip:27,grab:30,lace:34,step:36,pull:44,shut:51.5,still:59};
  // How far apart the ledges are. Every loss opens it a little more, and only the last pull closes it.
  function split(t){
    const F=FIGHT;
    return (132*rise(t,5.4,10)+30*rise(t,F.snap,F.snap+1.4)+30*rise(t,F.snip+0.6,F.snip+2.2)
      -30*rise(t,F.lace+3,F.lace+7))*(1-0.42*rise(t,F.pull,F.pull+3))*(1-rise(t,F.pull+3.4,F.shut));
  }
  function stance(gap,t){
    // The hips drop until both soles reach their ledge.
    const F=FIGHT,a=Math.asin(min(0.92,max(0,gap-16)/214)),k=min(1,gap/90);
    const hold=k*0.05*sin(t*2.6),reach=gate(t,F.snip+0.8,F.grab-0.3,F.lace,F.lace+1),arc=phase(t,F.lace,F.lace+7);
    const sweep=t>F.lace?rise(t,F.lace,F.lace+0.6)*(1-rise(t,F.shut+1.5,F.shut+3.4)):0;
    const up=rise(t,F.shut+2.6,F.shut+4.6);
    return {
      hips:[0,0,0.06*reach],chest:[0,0.12*sin(t*0.8)*k,-0.16*reach+0.1*sweep*sin(arc*PI)],head:[0,-0.35*reach-0.2*sweep*(1-arc),0.05*sin(t*1.1)],
      legL:[-0.1*k,0,a+hold],legR:[-0.1*k,0,-a+hold],shinL:[0.1*k,0,0],shinR:[0.1*k,0,0],footL:[0,0,-a-hold],footR:[0,0,a-hold],
      armR:[0,0,-0.18-k*(1.05+0.06*sin(t*3))*(1-0.5*up)],foreR:[0,0,-0.2-0.35*k],
      armL:[0,0,0.18+k*(1.05+0.06*sin(t*3.2))*(1-reach)*(1-sweep)+reach*(1.12-sweep*1.12)+sweep*(1.12+1.42*rise(arc,0,1)-0.75*sin(min(1,arc*2.4)*PI)*(arc<0.42?1:0))+up*2.5],
      foreL:[0,0,0.2+0.3*k*(1-sweep)+0.24*sweep-0.2*up]
    };
  }
  // The lacing holes, up both torn edges from the ground to the top of the page.
  function holes(X,Y,gapAt,foot){
    const top=-Y+66,HOLES=Y>X?7:5;
    return many(HOLES*2,i=>{
      const d=i%2?1:-1,y=lerp(foot,top,(i+0.35)/(HOLES*2));
      return [tearLine(y)+d*(gapAt(y)+25+9*noise(i)),y];
    });
  }
  function lacing(c,pts,u,w,sag,seed=0){
    // Follows the holes in order. sag lets the slack crossings hang until the guardians pull.
    const n=pts.length-1,run=u*n,out=[];
    for(let i=0;i<=min(n-1,floor(run));i++){
      const [a,b]=[pts[i],pts[i+1]],v=min(1,run-i);
      for(let j=i?1:0;j<=8;j++){
        const q=j/8*v;out.push([lerp(a[0],b[0],q)+2.4*sin(i*3+j*2.1+seed),lerp(a[1],b[1],q)+sag*sin(PI*q)*(1+0.3*sin(i*2.2))]);
      }
    }
    goldline(c,out,w);
    for(let i=0;i<=run;i++){disc(c,...pts[i],w*0.62,'#5d2f14');disc(c,pts[i][0]-1,pts[i][1]-1.5,w*0.36,'#ffd75e');}
    return out[out.length-1]||pts[0];
  }
  function snapped(c,pts,from,to,q,Y){
    // A crossing that gives: both ends whip back and drop out of the picture.
    if(q<=0||q>=1)return;
    for(let i=from;i<to;i++){
      const v=phase(q,(i-from)*0.05,0.62+(i-from)*0.05);
      if(v>=1)continue;
      const [a,b]=[pts[i],pts[i+1]];
      for(const [p,s] of [[a,1],[b,-1]]){
        const swing=s*(0.2+1.5*v),l=Math.hypot(b[0]-a[0],b[1]-a[1])/2,fall=v*v*Y*0.9;
        const dir=[(b[0]-a[0])*s/l/2,(b[1]-a[1])*s/l/2];
        goldline(c,many(7,j=>{const m=j/6*l,co=cos(swing*j/6*s*2),si=sin(swing*j/6*s*2);
          return [p[0]+m*(dir[0]*co-dir[1]*si*s),p[1]+fall+m*(dir[1]*co+abs(si)*0.8)];}),12*(1-v*0.4));
      }
    }
  }
  function crumbs(c,x,y,t,q,n=46,r=190){
    if(q<=0||q>=1)return;
    for(let i=0;i<n;i++){
      const a=noise(i)*tau,l=r*(0.25+noise(i+9))*(1-(1-q)**2);
      pose(c,x+l*cos(a),y+l*sin(a)*0.8+q*q*r*1.3,(1-q)*(0.5+noise(i+3)),i+q*6);
      poly(c,[[-11,-3],[2,-8],[12,1],[1,7]],i%4?'#f6a21c':'#ffe59a','#8a4210',1.6);c.restore();
    }
  }
  const STAND=[[-262,-46,-1],[262,-46,1],[-556,24,-1],[540,24,1]];   // where each guardian plants its feet, off the torn edge
  function struggle(b,c,X,Y,t,rig,guard,page){
    const F=FIGHT,tall=Y>X,gap=split(t),land=rise(t,0.6,5),still=rise(t,F.shut,F.shut+3);
    const torn=phase(t,3.6,9.4),yank=gate(t,F.snap-0.5,F.snap+0.3,F.snap+1,F.snap+2.4)+gate(t,F.snip,F.snip+0.8,F.snip+1.6,F.snip+3)+0.6*gate(t,F.pull+0.6,F.pull+2,F.pull+3,F.pull+5);
    const close=rise(t,F.snip+1.6,F.grab+0.4)*(1-rise(t,F.lace+0.5,F.lace+4)),wide=rise(t,F.step-1,F.pull);
    const jolt=gate(t,F.snap,F.snap+0.12,F.snap+0.2,F.snap+0.9)+gate(t,F.shut-0.1,F.shut,F.shut+0.1,F.shut+0.8);
    const zoom=1+0.34*close-0.08*wide,sx=(150*close+7*jolt*sin(t*41)),sy=(tall?70:0)-20*close+6*jolt*cos(t*37);
    const P=cam([sx+46*sin(t*0.23)*(1-close),252+34*sin(t*0.19)+60*close-sy*0.2,-1010/zoom],[sx*0.9,238+86*close+sy,0],850);
    const ground=P.proj([0,0,-60])?.[1]||240;
    // Behind it all, the painted kingdom, torn from the top.
    const bg=page.c,calm=rise(t,F.shut-3,F.shut+3);
    sky(bg,X,Y,72+t,lerp(22,46,land),calm,gate(t,0,6,F.shut-5,F.shut+1.5));
    const tide=lerp(333,110,land);
    sea(bg,X,Y,72+t,tide,0.4*(1-land)*rise(t,0,1.4));
    alpha(bg,rise(t,1,6),()=>{
      const T=cam([0,300,-2150],[0,430,0],741);
      draw(bg,T,temple(),{at:[0,-10,600]},L);
      for(const d of sides)draw(bg,T,column(),{at:[d*900,0,500],scale:0.8},L);
      for(const d of sides)for(let j=0;j<7;j++)fern(bg,d*(170+j*121),196+22*noise(j),1.05+0.4*noise(j+3),-d*0.3+0.5*(noise(j+8)-0.5),t,j%2?'#1f7a55':'#2f9160');
    });
    alpha(bg,rise(t,3,5),()=>box(bg,-X,ground+10,2*X,Y,'#2a1424'));
    // The page gives from the top down. Its foot follows the ledges.
    const pageGap=y=>{
      const v=(y+Y)/(2*Y),lead=ease(min(1,max(0,torn*1.7-v)));
      return lead*(gap*(tall?1.62-0.4*v:2.35-0.62*v)+13*yank*(1-v))*P.f/1010*zoom;
    };
    const ease=u=>u*u*(3-2*u);
    rip(b,page.pic,original(X,Y),X,Y,pageGap);
    // Down in the split the paper is in the land's own shadow.
    if(gap>1)poly(b,[[-X,ground-30],[X,ground-30],[X,Y],[-X,Y]],fade(b,0,ground-30,0,min(Y,ground+430),'#3d1c2c00','#4a1f2ccc','#1c0c1cf2'));
    const pts=holes(X,Y,pageGap,ground-8);
    // The guardians wait in the drawing until the gold reaches them, then climb out of it.
    const out=i=>rise(t,F.step+i*0.7,F.step+2.6+i*0.7),WAIT=[[-0.52,-60,0.8],[0.5,-176,0.8],[-0.5,96,0.8],[0.5,84,0.8],[0.12,-Y*0.47,0.9]];
    if(gap>8&&t<F.step+8)for(let i=0;i<5;i++){
      const [q,y,s]=WAIT[i],w=pageGap(y),x=tearLine(y)+q*w*1.24,near=rise(t,F.lace+0.6,F.step+i*0.7);
      alpha(b,min(1,w/60)*(1-out(i)),()=>{
        b.save();b.beginPath();const e=many(23,j=>-Y+j*2*Y/22);
        b.clip(shapeOf([...e.map(v=>[tearLine(v)-pageGap(v),v]),...e.reverse().map(v=>[tearLine(v)+pageGap(v),v])]));
        doodle(b,i,x,y+40-9*near*abs(sin(t*5+i)),(i%2?-1:1)*s*(1+0.12*near),0.05*near*sin(t*4+i));b.restore();
      });
    }
    // She leans in over the top of the page.
    const come=rise(t,3.2,5.6),lost=rise(t,F.shut-2.4,F.shut+0.2);
    if(come&&lost<1)witchFace(b,tearLine(-Y+90),-Y+(tall?150:52)-460*(1-come)-560*lost+10*yank,tall?1.02:0.86,t,sin(t*0.6));
    // The dragon stands in the split, behind the robot, a claw over each torn edge.
    const hide=rise(t,F.shut-2.6,F.shut+0.6),DZ=430,lean=9*sin(t*0.8);
    if(hide<1){
      // It is still where the sea left it, and the camera draws back from there.
      const off=rise(t,0,5.4);
      const DP=cam(vec.mix([0,203,-766],[P.pos[0],P.pos[1],P.pos[2]-DZ],off),vec.mix([0,308,0],[sx*0.9,238+86*close+sy,-DZ],off),lerp(789,850,off)),grip=rise(t,7,10.4)*(1-rise(t,F.shut-3.4,F.shut-2));
      const height=lerp(424,tall?640:520,rise(t,0,6))-1200*hide,yh=tall?-190:-64;
      const hands=sides.map(d=>{const y=yh+16*sin(t*0.9+d);return back(DP,[tearLine(y)+d*(pageGap(y)+6),y],1010/zoom+150);});
      b.save();b.beginPath();b.rect(-X,-Y,2*X,Y+(land<1?lerp(333,Y,land):Y));b.clip();
      serpent(b,DP,72+t,height+lean*off,gate(t,F.snap+0.5,F.snap+1.4,F.snap+2.4,F.snap+3.4)+gate(t,F.pull,F.pull+1.4,F.pull+4,F.pull+5.4),{hands,grip,calm:1-0.75*rise(t,2,7),x0:-(tall?70:150)*rise(t,2,8)});b.restore();
    }
    // Two repairs that fail, and the one that holds.
    const one=rise(t,13.4,19.4),two=rise(t,F.peel+0.4,F.snip-0.2),lace=phase(t,F.lace,F.lace+7.4);
    const taut=rise(t,F.pull,F.pull+2.6),tremble=3*sin(t*31)*gate(t,F.snap-1.4,F.snap-0.3,F.snap,F.snap+0.2);
    let nib=null;
    if(t<F.snap&&one>0)nib=lacing(b,pts.slice(0,7),one,15,26-14*one+tremble);
    snapped(b,pts,0,6,phase(t,F.snap,F.snap+2.2),Y);
    if(t>=F.peel&&t<F.snip+0.5&&two>0)nib=lacing(b,pts.slice(0,9),two,15,24-9*two);
    snapped(b,pts,0,8,phase(t,F.snip+0.5,F.snip+2.8),Y);
    const settle=rise(t,F.shut+0.2,F.shut+1.8);
    if(t>=F.lace&&settle<1)alpha(b,1-settle,()=>{nib=lacing(b,pts,lace,16,30*(1-taut)*(1-still));});
    if(gap<5&&t>F.pull)seamline(b,ground,Y,rise(t,F.shut-0.2,F.shut+2.6));
    // The land, then the robot across it.
    const y0=-820*(1-land);
    ledges(b,P,gap,y0,L,Y);
    if(t>F.pull)seamfront(b,P,rise(t,F.shut-0.2,F.shut+2),y0);
    spillage(b,P,gap,y0,t,min(1,gap/50)*land,min(1,gap/70)*(1-still));
    const pb=stance(gap,t),place={x:0,y:y0,z:-24},J=rig.solve(place,pb);
    const cards=i=>{
      const u=out(i);if(!u||u===0)return null;
      const [q,wy]=WAIT[i],w=pageGap(wy),pull=gate(t,F.pull,F.pull+1.6,F.shut,F.shut+1);
      if(i===4){
        const from=[tearLine(wy)+q*w*1.24,wy+40],to=[-X*(tall?0.6:0.52),-Y*(tall?0.16:0.2)],hop=[lerp(from[0],to[0],u),lerp(from[1],to[1],u)-60*sin(PI*u)-26*pull+9*sin(t*2.2)];
        return {i,s:lerp(0.9,tall?1.7:2,u),at:back(P,hop,1000/zoom),run:1,a:-0.1*pull,u};
      }
      const [ox,z,face]=STAND[i],d=face,x=d*(gap+(tall?abs(ox)*0.56:abs(ox))+44*pull),land0=back(P,[tearLine(wy)+q*w*1.24,wy+40],1150/zoom);
      return {i,s:-face*lerp(0.86,tall?1.55:2.15,u),at:[lerp(land0[0],x,u),lerp(land0[1],y0+(z>0?4:0),u)+190*sin(PI*u),lerp(land0[2],z,u)],run:(u<1?0.5:0.16+0.4*pull),a:face*0.13*pull,u};
    };
    const crew=t>F.step?many(5,cards).filter(Boolean):[],hooks=[pts[3],pts[2],pts[1],pts[0],pts[pts.length-3]];
    const team=set=>{for(const k of set){
      const m=card(b,P,k.i,k.at,k.s,t+k.i,k.run,k.a,0);
      const hold=rise(t,F.step+3+k.i*0.7,F.step+5+k.i*0.7)*(1-rise(t,F.shut+1.4,F.shut+2.6));
      if(m&&hold>0){
        const h=hooks[k.i],slack=80*(1-taut);
        alpha(b,min(1,hold*3),()=>goldline(b,many(15,j=>{const v=j/14*hold;return [lerp(h[0],m[0],v),lerp(h[1],m[1],v)+slack*sin(PI*v)+2*sin(j*2)];}),6.5));
      }
      card(b,P,k.i,k.at,k.s,t+k.i,k.run,k.a);
      crumbs(b,...(P.proj(k.at)||[0,0]),t,phase(t,F.step+k.i*0.7,F.step+1.5+k.i*0.7),26,150);
    }};
    team(crew.filter(k=>k.at[2]>-24));
    if(land>0.02){
      M.shadow(b,P,rig.parts(place,pb,J),{},L,{level:y0+1,a:0.34,reach:260});
      // Soles that skid: scored earth behind each boot, and the dust it throws.
      const skid=yank*min(1,gap/60);
      for(const d of sides){
        const f=J[d<0?'footR':'footL'].at,p=P.proj([f[0],y0+3,f[2]-20]);if(!p)continue;
        if(skid>0)for(let j=0;j<22;j++){
          const v=frac(t*1.5+noise(j)),k=skid*(1-v);
          alpha(b,0.75*k,()=>disc(b,p[0]-d*v*120*(0.4+noise(j+5)),p[1]-60*v*noise(j+2),6+18*v,j%3?'#c98f5e':'#8a5a40'));
        }
      }
      rig.draw(b,P,place,pb,L,{look:M.robotLook(),J});
    }
    team(crew.filter(k=>k.at[2]<=-24));
    // The two thigh guards, out of the water and onto the legs.
    const dock=rise(t,10,13.2);
    for(const d of sides){
      const v=P.proj(rig.point(J,d<0?'legR':'legL',M.robotAt(200+d*34,351,-12)))||[0,0,1000],tilt=pb[d<0?'legR':'legL'][2],home=P.f/v[2];
      const x=lerp(d*338,v[0],dock),y=lerp(272+51*sin((72+t)*0.89+d),v[1],dock)-150*sin(PI*dock);
      guard(d,x,y,lerp(1.77,home,dock),lerp(d*(0.15+0.16*sin(72+t)),-tilt,dock),1-rise(t,F.still-0.5,F.still+0.5));
      crumbs(c,v[0],v[1],t,phase(t,13.1,14.6),24,96);
    }
    // The crayon. It works alone until it breaks, then the robot finishes the job by hand.
    const left=0.95-0.3*one-0.26*two-0.3*lace,tip=t>F.snip+0.3;
    if(t>10.6&&t<F.still+3){
      const depth=900/zoom,palm=J.handL.at,hold=rise(t,F.grab-0.5,F.grab);
      const free=(()=>{
        const start=[X*0.7,-Y-240],lead=pts[0];
        if(t<13.4){const u=rise(t,10.6,13.4);return [lerp(start[0],lead[0],u),lerp(start[1],lead[1],u)-60*sin(PI*u)];}
        if(t<F.snap)return nib||lead;
        const reset=rise(t,F.snap,F.peel+0.4),a=pts[6];
        if(t<F.peel+0.4)return [lerp(a[0],pts[0][0],reset)+90*sin(PI*reset),lerp(a[1],pts[0][1],reset)-150*sin(PI*reset)];
        if(t<F.snip)return nib||pts[0];
        const v=phase(t,F.snip,F.grab-0.1),g=P.proj(vec.add(palm,[6,34,-20]))||[0,0];
        return [lerp(pts[8][0],g[0],v),lerp(pts[8][1],g[1],v*v)-190*sin(PI*min(1,v*1.25))*(v<0.8?1:0)];
      })();
      const spin=t<F.snip?0.5+0.2*sin(t*6)*(one>0&&one<1||two>0&&two<1?1:0.2):0.5+8.2*phase(t,F.snip,F.grab-0.1);
      const loose=back(P,free,depth),fist=vec.add(palm,vec.app(J.handL.R,[-2,-30,-16])),at3=hold?vec.mix(loose,fist,hold):loose;
      const Rf=turn(0,0.25*sin(t*1.7),-spin),Rh=vec.mul(J.handL.R,turn(0.35,0,PI*0.5-0.35));
      draw(b,P,waxstick(max(0.05,left),gate(t,F.peel+1,F.snip,F.grab+3,F.grab+4)+0.45*rise(t,F.grab+3,F.grab+4),tip),{at:at3,R:hold>0.5?Rh:Rf,scale:hold?1:1.1},L);
      if(hold>0.5)draw(b,P,knuckles(),{at:palm,R:J.handL.R},L);
      // The broken nib, end over end into the split.
      const v=phase(t,F.snip,F.snip+3);
      if(v>0&&v<1){const q=[pts[8][0]-120*v,pts[8][1]-120*sin(PI*v)+v*v*(Y+500)];pose(b,...q,1.25,v*13);poly(b,[[0,14],[-15,-12],[-9,-17],[2,-12],[15,-15]],'#ffb21f','#8a4210',2.4);b.restore();}
      if(nib&&lace<1&&t>F.lace&&hold){
        // one long line from the stub to the needlepoint of the lacing
        const tipAt=P.proj(vec.add(at3,vec.app(Rh,[0,2,0])));
        if(tipAt&&lace<0.72)goldline(b,many(12,j=>{const u=j/11;return [lerp(tipAt[0],nib[0],u),lerp(tipAt[1],nib[1],u)+34*sin(PI*u)];}),8);
        glow(b,...nib,90,gold,0.55);
      }
      if(t<F.snip)for(let i=0;i<14;i++){const u=frac(t*1.2+noise(i)),k=nib?1:0;if(k)alpha(b,k*(1-u),()=>disc(b,free[0]+(noise(i+4)-0.5)*70*u,free[1]+90*u*u,2.4+2*noise(i),i%2?'#ffd75e':'#e08a14'));}
    }
    crumbs(c,...pts[4],t,phase(t,F.snap,F.snap+1.7),60,260);crumbs(c,...pts[7],t,phase(t,F.snip,F.snip+1.6),50,210);
    // She works from outside the page. Her hands are what tears it.
    const wy=-Y*0.52;
    if(come&&lost<1)alpha(c,min(1,come*1.6),()=>{
      for(const d of sides)witchHand(c,tearLine(wy)+d*(pageGap(wy)+8*yank),wy-420*(1-come)-(900+140*d)*lost*lost,d,tall?0.95:0.8,t,yank+0.3);
    });
    // Morning again, and the gold stays warm.
    if(still>0)for(let j=0;j<60;j++){
      const a=frac(noise(j)+0.07*t),x=(2*noise(j+344)-1)*X,y=Y*(1-2*a);
      alpha(c,still*sin(PI*a),()=>{glow(c,x,y,15,gold);disc(c,x,y,1.8,ivory);});
    }
  }
  const knuckles=once(()=>join(...many(3,i=>at(block(9,11,10,mats.metal('#b9bcc6'),{bevel:2}),-9+i*9,-31,-34))));
  // The seam once it is shut: stitched down the page and down the rock face.
  function seamline(c,foot,Y,u){
    if(!u)return;
    const n=60,m=floor(u*n),q=many(m+1,i=>{const y=lerp(-Y-10,foot,i/n);return [tearLine(y),y];});
    if(q.length>1)goldline(c,q,8);
    for(let i=3;i<m;i+=4){const [x,y]=q[i],v=1+0.4*noise(i);goldline(c,between([x-31*v,y+10],[x+32*v,y-9],3),11);}
  }
  function seamfront(c,P,u,y0){
    if(!u)return;
    const q=many(27,i=>P.proj([15*sin(i*0.9)+9*sin(i*2.3),y0+2-max(0,i-4)*36,i<5?90-i*68:-186])).filter(Boolean),n=max(2,floor(u*27));
    goldline(c,q.slice(0,n),10);
    for(let i=1;i<9;i++)if(u>0.2+i*0.08){const p=q[3+i*2];if(p)goldline(c,between([p[0]-30-7*noise(i),p[1]+9],[p[0]+31+6*noise(i+5),p[1]-10],3),8);}
  }
  // ---- The last page ----
  // Everything on the desk is really on it: the book on its stand, and in front of it the flute, the spent crayon and
  // the torn wrapper. T runs from the moment the kingdom has gone back to being a drawing.
  const DESK=96,BOOKAT=[0,DESK+37+131,-560],BS=0.5,TILT=turn(0.13,0,0);
  const desk=once(()=>join(at(block(1500,16,620,mats.matte('#7a4a2e',{spec:0.12,gloss:24}),{bevel:5}),0,-8,-170),...many(6,i=>at(block(1500,1,3,mats.matte('#4e2c1c')),0,8,-420+i*104))));
  const stand=once(()=>join(brick(0,0,20,250,30,70,mats.metal('#a8743a'),6),brick(0,8,-16,266,16,10,mats.metal('#d6a253'),3)));
  const reed=once(()=>join(
    at(lathe([[0,0],[7,0],[7,150],[0,150]],16,mats.paint('#12a070')),0,0,0,0,0,0),
    ...[8,132].map(y=>at(lathe([[8.6,0],[8.6,12],[7,12]],16,mats.metal('#ffc24a')),0,y,0)),
    lathe([[0,-10],[9,-8],[7,2]],16,mats.metal('#ffc24a')),at(lathe([[7,0],[11,12],[4,13]],16,mats.metal('#ffc24a')),0,150,0),
    ...many(6,i=>M.over(at(ball(3.1,mats.matte('#0a2b22'),8,5),0,34+i*16,-6.2),9))));
  const plinthlight=M.lamps({amb:0.5,sky:'#8fb0ff',ground:'#7a4a52',rim:'#ffdca0',sun:{dir:[-0.42,0.72,-0.62],col:'#ffe2b0',power:1.36}});
  const keypic=once(()=>M.drawing(root.SentaiKeys.renderKey('zyuranger','after'),480,1090));
  function ending(c,X,Y,T){
    const tall=Y>X,pull=rise(T,1.2,8.4),shut=rise(T,9.6,14.6),near=rise(T,15.4,20.5);
    const bookAt=[BOOKAT[0]+(tall?74:58)*shut,BOOKAT[1],BOOKAT[2]];
    const middle=vec.add(bookAt,vec.app(TILT,[0,0,-THICK*BS]));
    const fill=850*BS*min(219/Y,398/X)*0.7;
    const e0=vec.add(middle,vec.app(TILT,[0,0,-fill])),e1=tall?[24,284,-1010]:[46,270,-1080],e2=tall?[26,236,-930]:[64,206,-930];
    const a1=[tall?6:20,tall?212:232,-560],a2=tall?[28,176,-560]:[42,190,-560];
    const eye=vec.mix(vec.mix(e0,e1,pull),e2,near),look=vec.mix(vec.mix(middle,a1,pull),a2,near);
    const P=space.aim(eye,look,0,{f:850,near:4});
    const pics=printLeaves(T,{sun:1,bot:true,mend:1,awake:0.32*(1-rise(T,6,9))});
    if(pull>0.02)hall(c,X,Y,4,0,0,0,P);else box(c,-X,-Y,2*X,2*Y,'#f6e3ba');
    const lamp=plinthlight;
    draw(c,P,desk(),{at:[0,DESK-8,-560]},lamp);
    // the key keeps its place at the back, upright in its own small stand
    const kx=tall?162:236,kz=-500;
    M.shadow(c,P,halfBook().board,{at:vec.add(bookAt,[-LEAF[0]*BS/2,0,0]),scale:BS,R:TILT},lamp,{level:DESK+1,a:0.4});
    draw(c,P,at(brick(0,0,0,46,14,30,mats.metal('#d6a253'),4),0,0,0),{at:[kx,DESK+14,kz]},lamp);
    M.sheet(c,P,(u,v)=>[kx+(u-0.5)*62,DESK+152-v*141,kz+(u-0.5)*16],keypic(),{nu:2,nv:3,alpha:true});
    draw(c,P,stand(),{at:[bookAt[0],DESK+30,bookAt[2]+2]},lamp);
    const props=()=>{
      const fx=tall?-6:76,cx=tall?-50:-34,cz=-700;
      M.shadow(c,P,reed(),{at:[fx+(tall?98:112),DESK+8,-652],turn:[0,0.16,PI/2]},lamp,{level:DESK+1,a:0.45});
      draw(c,P,reed(),{at:[fx+(tall?98:112),DESK+8,-652],turn:[0,0.16,PI/2]},lamp);
      const stub={at:[cx+60,DESK+15,cz-12],R:vec.mul(turn(0,-0.42,0),turn(0,0,PI/2)),scale:0.92};
      const mesh=spent();
      M.shadow(c,P,mesh,stub,lamp,{level:DESK+1,a:0.5});draw(c,P,mesh,stub,lamp);
      const curl={at:[cx-40,DESK+2,cz+14],R:turn(0,0.62,0),scale:0.82};
      M.shadow(c,P,torn(),curl,lamp,{level:DESK+1,a:0.4});draw(c,P,torn(),curl,lamp);
      for(let i=0;i<17;i++){
        const p=P.proj([cx+48+noise(i)*76,DESK+1.5,cz-34+noise(i+41)*40]);
        if(p)oval(c,p[0],p[1],(1.4+2.4*noise(i))*P.f/p[2]*0.8,(0.8+noise(i))*P.f/p[2]*0.8,i%3?'#f6a21c':'#ffe08a',noise(i)*3);
      }
    };
    const early=shut<0.82;
    if(early&&pull>0.3)props();
    book(c,P,{at:bookAt,R:TILT,s:BS,right:shut,pages:pics},lamp);
    if(!early)props();
  }
  // What the job cost: the butt of the crayon, blunt, in the last rag of its sleeve.
  const spent=once(()=>join(lathe([[0,1],[7,0],[13,3],[16,9],[16,66],[13,71],[0,71]],18,mats.plastic('#ffbe2e',{rim:0.35})),
    M.over(M.surface((u,v)=>{const a=u*tau,h=33+6*sin(u*tau*3)+5*sin(u*tau*7+1);return [17.3*sin(a),lerp(66-h,66,v),-17.3*cos(a)];},28,3,mats.matte(sleeving[0])),2),
    M.over(lathe([[18,56],[18,62]],18,mats.matte(sleeving[1])),4),
    M.surface((u,v)=>{const a=0.9+u*1.3,r=17.6+u*u*15;return [r*sin(a),lerp(35-u*16,52-u*7,v),-r*cos(a)];},9,3,mats.matte(sleeving[0],{two:true}))));
  async function land({robot}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc,m=robot.getScreenCTM();
    if(!m)return;
    const guard=guards(sc),page=sheet(X,Y),last=sheet(X,Y),rig=M.robotRig(12),body=vector(root.SentaiRobot.render(12,{cradle:false}),-200,-351,400,560);
    keypic();original(X,Y);covers();pageArt();toybot();
    const none=()=>{},OPEN=FIGHT.still,END=OPEN+27;let kept=false;
    await shoot(END*1000,(b,c,t)=>{
      fresh(c,X,Y);
      const out=rise(t,END-3.4,END);
      for(const d of sides)guard(d,0,0,1,0,0);
      place(body,0,0,1,0,0);
      if(t<OPEN)struggle(b,c,X,Y,t,rig,guard,page);
      else{
        // The painted morning settles back into wax, line for line, and then we find it is a page.
        const u=rise(t,OPEN,OPEN+2.4);
        ending(b,X,Y,t-OPEN);
        if(u<1){
          if(!kept){kept=true;last.c.clearRect(-X,-Y,2*X,2*Y);struggle(last.c,last.c,X,Y,OPEN,rig,none,page);}
          alpha(b,1-u,()=>b.drawImage(last.pic,-X,-Y,2*X,2*Y));
        }
      }
      if(out){
        const scale=m.a/k,x=(m.e+200*m.a)/k-X,y=(m.f+351*m.d)/k-Y;
        place(body,x,y,scale,0,out);
        for(const d of sides)guard(d,x+d*34*scale,y,scale,0,out);
      }
      b.canvas.style.opacity=String(1-out);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:72000,wake:false,trail,land};
  themes.zyuranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
