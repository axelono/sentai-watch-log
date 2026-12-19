// Dairanger — The River Above Heaven
(function(root){
  'use strict';
  const {themes,svgEl,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,ribbon,space,rig,rgba}=root.SentaiKeyTurnKit.canvas;
  const {aim,seg,ringOn,paint}=space;
  const {sin,cos,PI,abs,hypot,min,max,floor,atan2}=Math;
  const ink='#160f25',white='#fffbe7',gold='#ffcc56',jade='#34dfc3',violet='#c64dff';
  const sides=[-1,1],five=[0,1,2,3,4];
  const px=n=>n.toFixed(2),drLine=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
  // The four companion engravings from the original courtyard.
  const DR_TEAM = ['#d63a2f', '#2f9e4f', '#2f6fd6', '#f2c230', '#ef7fb4'];   // dragon, lion, pegasus, kirin, phoenix
  const DR_EDGE = ['#ffc2b0', '#c8f0c8', '#c4dcff', '#fff2b8', '#ffd6ea'];   // a pale rim for each
  const DR_GLOW = ['#ff9a80', '#8ee6a0', '#9cc4ff', '#ffe68a', '#ffbedc'];   // the colours as light
  const DR_DARK = ['#7a1410', '#17602e', '#173f8a', '#9a7410', '#9a3a68'];   // a shade darker, for far legs and folds
  const DR_JADE = '#277C70', DR_FLAME = '#ff9a3c';
  const DR_GOLD = '#F5C25A', DR_IVORY = '#fff6dc';
  function drCurl(cx, cy, r, turns, a0 = 0, dir = 1) {
    const pts = [], n = Math.max(10, Math.round(turns * 18));
    for (let k = 0; k <= n; k++) { const u = k / n, a = a0 + dir * u * turns * Math.PI * 2, rr = r * (1 - u * 0.82); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return drLine(pts);
  }
  // the ring of a circle as a path, so many can share one path
  const drDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  function drBeast(parent, i, s) {
    const g = svgEl('g', {}, parent), sw = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const P = (d, a) => svgEl('path', Object.assign({ d }, sw, a), inner);
    const body = { fill: DR_TEAM[i], stroke: DR_EDGE[i], 'stroke-width': 2 }, dark = { fill: DR_DARK[i], stroke: DR_EDGE[i], 'stroke-width': 1.5 };
    if (i === 1) { // the lion: a guardian lion with a curly mane, a collar and bell, a curly tail
      P('M26 -18 L27 -1 L36 -1 L35 -18 Z M-30 -18 L-29 -1 L-20 -1 L-19 -18 Z', dark);
      P('M-46 -30 Q-60 -36 -58 -52', { fill: 'none', stroke: DR_TEAM[1], 'stroke-width': 4 });
      P('M-46 -26 Q-50 -42 -34 -44 L4 -44 Q12 -46 18 -50 L40 -52 Q52 -50 54 -40 Q56 -32 50 -28 L46 -22 L38 -22 L34 -16 L34 0 L24 0 L23 -16 L-22 -18 L-24 0 L-34 0 L-35 -18 Q-44 -20 -46 -26 Z', body);
      P('M14 -44 Q8 -58 18 -66 Q24 -76 36 -72 Q48 -76 52 -64 Q60 -58 56 -48 L50 -50 Q44 -58 34 -56 Q24 -54 22 -42 Q18 -34 22 -26 Q12 -30 14 -44 Z', { fill: '#8fd89a', stroke: DR_DARK[1], 'stroke-width': 1.5 });
      P(drDot(-58, -55, 7), { fill: '#8fd89a', stroke: DR_DARK[1], 'stroke-width': 1.5 });
      P([drCurl(20, -60, 5, 1.2, 0, 1), drCurl(32, -66, 5, 1.2, 1, 1), drCurl(46, -64, 5, 1.2, 2, 1), drCurl(16, -46, 4, 1.1, 3, 1), drCurl(-58, -55, 5, 1.2, 0, 1), drCurl(-36, -36, 5, 1, 1, -1), drCurl(28, -12, 4, 1, 2, -1)].join(' '), { fill: 'none', stroke: DR_DARK[1], 'stroke-width': 1.2 });
      P('M20 -44 Q27 -32 22 -22', { fill: 'none', stroke: DR_GOLD, 'stroke-width': 2.5 });
      P(drDot(25, -27, 3.2), { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 });
      P('M46 -32 Q50 -29 54 -32 M44 -50 Q47 -53 51 -50', { fill: 'none', stroke: DR_DARK[1], 'stroke-width': 1.4 });
      P('M52 -41 l3 0 l-1.5 3 Z M47 -31 l1 2 l1 -2 Z M51 -31 l1 2 l1 -2 Z M24 0 l3 0 l-1.5 -2.5 Z M28.5 0 l3 0 l-1.5 -2.5 Z M-34 0 l3 0 l-1.5 -2.5 Z M-29.5 0 l3 0 l-1.5 -2.5 Z', { fill: DR_IVORY });
      svgEl('ellipse', { cx: 46, cy: -46, rx: 2.6, ry: 2, fill: '#ffe58a', stroke: '#12240f', 'stroke-width': 1 }, inner);
    } else if (i === 2) { // the pegasus: a horse with a great feathered wing, a flowing mane and tail
      P('M-30 -48 Q-36 -84 -14 -104 Q-18 -90 -12 -86 Q-20 -76 -10 -72 Q-16 -62 -6 -58 Z', { fill: '#b9cdf2', stroke: DR_DARK[2], 'stroke-width': 1.5 });
      P('M14 -26 L16 -1 L24 -1 L22 -26 Z M-28 -24 L-30 -1 L-22 -1 L-20 -24 Z', dark);
      P('M-42 -40 Q-58 -36 -62 -18 Q-54 -28 -48 -26 Q-58 -14 -56 -4 Q-48 -22 -40 -30', { fill: '#dfe9ff', stroke: DR_DARK[2], 'stroke-width': 1.2 });
      P('M-44 -36 Q-40 -48 -20 -48 L14 -48 Q22 -58 30 -70 Q36 -78 46 -74 L54 -62 L50 -58 L42 -60 Q38 -50 34 -42 Q30 -30 22 -28 L22 0 L14 0 L12 -24 L-22 -24 L-26 0 L-34 0 L-34 -26 Q-44 -28 -44 -36 Z', body);
      P('M26 -66 Q16 -54 18 -46 Q24 -58 30 -62 Q22 -50 26 -42 Q30 -56 36 -70 Z', { fill: '#dfe9ff', stroke: DR_DARK[2], 'stroke-width': 1.2 });
      P('M-12 -48 Q-20 -96 12 -116 Q6 -102 14 -98 Q6 -86 18 -82 Q10 -72 20 -66 Q8 -60 4 -50 Z', { fill: '#eef4ff', stroke: DR_DARK[2], 'stroke-width': 1.5 });
      P('M-6 -56 Q-4 -80 10 -104 M0 -54 Q4 -74 16 -88 M4 -52 Q10 -64 18 -72', { fill: 'none', stroke: '#8fb0e6', 'stroke-width': 1.2 });
      P('M14 0 l8 0 l0 -3 l-8 0 Z M-34 0 l8 0 l0 -3 l-8 0 Z M48 -66 l3 1', { fill: DR_IVORY, stroke: DR_DARK[2], 'stroke-width': 1 });
      svgEl('ellipse', { cx: 43, cy: -68, rx: 2.4, ry: 1.8, fill: '#ffffff', stroke: '#0c1a3a', 'stroke-width': 1 }, inner);
    } else if (i === 3) { // the kirin: a slender hooved beast with one horn, a flame mane, scales and a flame tail
      P('M16 -26 L18 -1 L25 -1 L23 -26 Z M-26 -24 L-28 -1 L-21 -1 L-19 -24 Z', dark);
      P('M-40 -36 Q-52 -44 -54 -58 Q-48 -50 -44 -52 Q-50 -60 -46 -68 Q-40 -54 -36 -42 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1.2 });
      P('M-42 -32 Q-38 -46 -20 -46 L12 -46 Q20 -56 28 -68 Q34 -76 44 -72 L52 -62 L48 -58 L40 -60 Q36 -50 32 -42 Q28 -30 20 -28 L21 0 L14 0 L12 -24 L-22 -24 L-24 0 L-31 0 L-32 -26 Q-42 -26 -42 -32 Z', body);
      P('M24 -64 L14 -70 L22 -58 L10 -60 L20 -50 L8 -50 L18 -44 L8 -38 L22 -36 Q30 -52 34 -66 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1.2 });
      P('M40 -72 Q40 -88 48 -96 Q46 -84 44 -72 Z', { fill: DR_IVORY, stroke: '#7a4c0c', 'stroke-width': 1.2 });
      P(['M-16 -40', 'M-4 -40', 'M8 -40', 'M-10 -32', 'M2 -32', 'M-22 -32'].map(m => `${m} a4 3 0 0 1 8 0`).join(' '), { fill: 'none', stroke: DR_DARK[3], 'stroke-width': 1.2 });
      P('M14 0 l8 0 l0 -3 l-8 0 Z M-31 0 l8 0 l0 -3 l-8 0 Z', { fill: '#3a2a10', stroke: DR_DARK[3], 'stroke-width': 1 });
      P('M50 -64 Q56 -60 60 -54', { fill: 'none', stroke: DR_GOLD, 'stroke-width': 1.4 });
      svgEl('ellipse', { cx: 42, cy: -66, rx: 2.4, ry: 1.8, fill: '#ffffff', stroke: '#2a1a04', 'stroke-width': 1 }, inner);
    } else { // the phoenix: a long-legged bird with its wings up, a crest and long tail plumes with eyes
      P('M-2 -46 Q-40 -70 -48 -104 Q-30 -94 -20 -96 Q-26 -84 -10 -80 Q-16 -70 0 -66 Z', { fill: DR_DARK[4], stroke: DR_EDGE[4], 'stroke-width': 1.5 });
      P('M-14 -34 Q-50 -30 -80 -50 Q-60 -26 -34 -24 M-12 -30 Q-46 -14 -82 -22 Q-56 -6 -30 -18 M-10 -28 Q-36 0 -70 4 Q-40 10 -22 -14', { fill: '#f6a8cc', stroke: DR_DARK[4], 'stroke-width': 1.2 });
      P(`${drDot(-78, -48, 5)} ${drDot(-80, -21, 5)} ${drDot(-68, 4, 5)}`, { fill: DR_GOLD, stroke: DR_DARK[4], 'stroke-width': 1 });
      P(`${drDot(-78, -48, 2.2)} ${drDot(-80, -21, 2.2)} ${drDot(-68, 4, 2.2)}`, { fill: DR_JADE });
      P('M4 -24 L2 0 M10 -24 L12 0 M-2 0 l8 0 M8 0 l8 0', { fill: 'none', stroke: '#e0a030', 'stroke-width': 2.2 });
      P('M-14 -34 Q-6 -50 10 -48 Q20 -58 28 -56 L36 -52 L28 -48 Q24 -42 20 -38 Q16 -24 2 -22 Q-12 -22 -14 -34 Z', body);
      P('M20 -56 Q14 -70 22 -76 Q22 -66 26 -60 Q26 -74 34 -76 Q30 -66 28 -57 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1.2 });
      P('M8 -46 Q-20 -76 -18 -110 Q-4 -96 6 -98 Q2 -84 14 -80 Q8 -68 20 -62 Z', { fill: DR_TEAM[4], stroke: DR_EDGE[4], 'stroke-width': 1.5 });
      P('M6 -52 Q-6 -76 -10 -100 M10 -54 Q4 -72 4 -90 M14 -56 Q12 -66 14 -78', { fill: 'none', stroke: DR_DARK[4], 'stroke-width': 1.1 });
      P('M36 -52 L42 -50 L35 -48 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 });
      svgEl('ellipse', { cx: 27, cy: -52, rx: 2.2, ry: 1.7, fill: '#ffffff', stroke: '#2a0a18', 'stroke-width': 1 }, inner);
    }
    return g;
  }
  function wash(c,X,Y,a,col=white){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  function pearl(c,x,y,r,col=gold){
    if(r<=0)return;
    glow(c,x,y,r*4,col);
    disc(c,x,y,r,fade(c,x-r,y-r,x+r,y+r,white,light(col),col,deep(col)));
    ring(c,x,y,r,white,1+r*0.04);disc(c,x-r*0.32,y-r*0.38,r*0.24,white);
  }
  function impact(c,x,y,u,col,r=305){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u;
    const q=1-(1-u)**3;
    glow(c,x,y,r*1.3,col);
    ring(c,x,y,q*r,white,8*(1-u));ring(c,x,y,q*q*r*0.87,col,5);
    for(let j=0;j<86;j++){
      const a=2.4*j,d=q*r*(0.2+noise(j)*1.2);
      line(c,[polar(x,y,a,d*0.76),polar(x,y,a,d)],j%3?col:white,noise(j+5)*5+1);
    }
    c.restore();
  }
  function star(c,x,y,r,a,col){
    if(r<=0)return;
    const pts=Array.from({length:10},(_,j)=>polar(x,y,a+j*PI/5,r*(j%2?0.44:1)));
    poly(c,pts,fade(c,x-r,y-r,x+r,y+r,white,col,deep(col)),white,2);
    for(let j=0;j<10;j+=2)line(c,[pts[j],[x,y]],white,1.8);
  }
  // A charged brush stroke has a broad ink edge and a hot, broken centre.
  function stroke(c,at,u,col,w,tail=0.42){
    if(u<=0||u>=1+tail)return;
    const pts=Array.from({length:36},(_,j)=>at(lerp(max(0,u-tail),min(1,u),j/35)));
    ribbon(c,pts,w*1.43,ink,0.94);
    ribbon(c,pts,w,col,1);
    ribbon(c,pts,w*0.29,white,1);
    for(let j=1;j<35;j+=3){
      const [x,y]=pts[j],a=j*13+u*2;
      line(c,[polar(x,y,a,w),polar(x,y,a,w*(1+noise(j)))],col,3);
    }
  }
  function petals(c,X,Y,t,strength){
    for(let i=0;i<144;i++){
      const z=0.3+noise(i+1);
      const x=(frac(noise(i)+t*0.049*z+0.048*cos(i+t*2))-0.5)*(2*X+23);
      const y=(frac(noise(i+31)+t*0.088*z)-0.5)*2*Y;
      pose(c,x,y,z,i+t*2);
      c.scale(1,cos(t*4+i));
      c.globalAlpha*=strength;
      path(c,'M-9 0 Q-2 -9 8 -3 L6 0 L10 2 Q0 9 -9 0',i%4?'#ffc6b7':gold);
      c.restore();
    }
  }
  function dragonFace(c,t){
    for(const d of sides){
      pose(c,0,0);c.scale(1,d);
      for(let k=0;k<7;k++){
        const v=k*7+3*sin(t*7+k);
        poly(c,[[4,4],[-34,v],[-96+6*k,v*1.7],[-18,v+10]],k%2?'#fb672c':'#c91f24',ink,2);
      }
      path(c,'M-9 19 L-71 45 L-67 62 L-55 45 L-37 42 L-48 61 L-16 39 L7 36Z',gold,ink,2);
      c.restore();
    }
    path(c,'M-43 0 Q-17 -61 22 -32 L59 -19 Q83 0 59 19 L22 32 Q-17 61 -43 0',
      fade(c,0,-43,0,43,'#ffbd5b','#ea3922','#7a1222'),ink,3);
    for(const d of sides){
      pose(c,0,0);c.scale(1,d);
      path(c,'M-28 42 L-3 18 L29 14 L-2 31Z',gold,ink,2);
      path(c,'M-2 27 L29 16 Q18 42 -2 27',white,ink,2);
      disc(c,14,26,4,ink);
      const pts=Array.from({length:34},(_,i)=>[55-i*4.6,14+sin(i/33*PI)*43+i*sin(i*0.24+t*4)]);
      line(c,pts,ink,5);line(c,pts,gold,3);
      c.restore();
    }
    path(c,'M24 0 Q37 -19 59 -14 L70 0 L59 14 Q37 19 24 0',gold,ink,2);
    for(const d of sides)disc(c,55,d*7,3,ink);
  }
  function plates({vector,place}){
    const pair=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([14],{cradle:false}),-28,-36,56,72);
      g.firstElementChild.setAttribute('viewBox',(172+34*d)+' 418 56 72');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(pair[d<0?0:1],...args);
  }

  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const optics={f:665,near:22},black='#070e20',mist='#b5f8ef',red='#e73529';
  const orbit=(a,r,h)=>[r*sin(a),h,-r*cos(a)];
  function veil(c,a,fn){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);fn();c.restore();
  }
  function cuts(c,X,Y,t,times){
    for(const at of times)if(abs(t-at)<0.34)wash(c,X,Y,1-rise(abs(t-at),0,0.34),black);
  }
  function glint(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*2,col,0.6);
    poly(c,seq(8,i=>polar(x,y,i*PI/4,i%2?r*0.1:i%4?r:r*1.72)),white);
  }
  function pine(c,x,y,s,lean){
    pose(c,x,y,s,lean);
    path(c,'M-7 0 Q8 -39 -6 -82 L2 -119 Q4 -68 12 -53 L6 0Z',black);
    for(let j=0;j<6;j++){
      const d=j%2?1:-1,dx=d*(42-5*j);
      line(c,[[0,-29-j*14],[dx,-46-j*14]],black,4);
      for(let k=0;k<5;k++){
        const a=dx+(k-2)*(9-j),b=-49-j*14+4*sin(k*4);
        disc(c,a,b,13-j,'#0b3037');
        line(c,[[a-7,b-8],[a,b-12],[a+8,b-9]],'#528a6b',3);
      }
    }
    c.restore();
  }
  function shrine(c,x,y,s,t){
    pose(c,x,y,s);
    for(let i=0;i<5;i++){
      pose(c,0,-i*47,1-i*0.105);
      box(c,-51,-55,102,60,'#762633');
      for(let k=-3;k<=3;k++){
        box(c,15*k-5,-31,10,25,ink);
        box(c,15*k-3,-27,6,17,light(gold,0.22*sin(t+k)));
      }
      path(c,'M-116 -49 Q-91 -28 -21 -74 H21 Q84 -28 116 -49 L74 -33 H-75Z',
        fade(c,0,-73,0,-33,'#276d64',black),black,3);
      for(let k=-6;k<=6;k++)line(c,[[3*k,-71],[k*13,-39]],'#43878a',2);
      line(c,[[-111,-46],[-76,-35],[76,-35],[111,-46]],gold,3);
      c.restore();
    }
    line(c,[[0,-222],[0,-304]],black,6);
    for(let j=0;j<5;j++)disc(c,0,-244-j*12,7-j,gold);
    c.restore();
  }
  // Far ridges rotate with the lens. Near karsts and their waterfalls
  // are individual objects so the camera can pass between them.
  function sky(c,R,P,t,dusk){
    const h=P.horizon;
    box(c,-R,-R,2*R,2*R,fade(c,0,h-1510,0,h+278,black,
      tint('#177777','#292055',dusk),tint('#ffe7aa','#b85788',dusk),'#90d7c3'));
    const sun=space.farPoint(P,0.28,0.45);
    if(sun&&abs(sun[0])<R+244){
      glow(c,sun[0],sun[1],640,gold,0.53);
      disc(c,sun[0],sun[1],138,white);
      for(let j=0;j<4;j++)ring(c,sun[0],sun[1],150+j*9,'#fff2c055',2);
    }
    for(let j=0;j<3;j++){
      const pts=seq(160,i=>{
        const x=(i/79-1)*R,a=Math.atan(x/P.f)+P.yaw+0.7*j;
        return [x,h+43*j-148-abs((186-36*j)*sin(a*4)+91*cos(a*9)+44*sin(a*23)+11*sin(a*105))];
      });
      poly(c,[...pts,[R,h+180],[-R,h+180]],tint(['#b28a80','#628080','#2f6066'][j],ink,dusk*0.57));
      line(c,pts,'#fff2c966',3);
    }
    box(c,-R,h+45,2*R,max(0,R-h+1),fade(c,0,h,0,h+688,'#66968a','#103348',black));
  }
  function karst(c,x,y,s,seed,t,up){
    pose(c,x,y,s);
    const r=94+57*noise(seed+2),h=369+247*noise(seed+3);
    const edge=d=>seq(19,j=>[d*r*(1-0.55*j/18+0.1*noise(j+seed+d)), -j*h/18]);
    const l=edge(-1),rgt=edge(1);
    poly(c,[...l,...rgt.slice().reverse()],fade(c,-r,0,r,0,'#06182a','#245161','#658c76','#29515a'));
    for(let i=0;i<20;i++){
      const a=noise(seed+48+i),l0=mix(l[18],rgt[18],a);
      line(c,[l0,[l0[0]*1.11,-h*0.74],[l0[0]*1.5,-h*noise(i+24)*0.73]],i%3?'#12283a66':'#f3deb135',3+noise(i)*9);
    }
    for(let i=0;i<6;i++){
      const p=i<3?mix(l[18],rgt[18],i/2):l[3*i];
      pine(c,...p,0.32+0.34*noise(i+seed),sin(seed+i)*0.41);
    }
    if(seed%4===0)shrine(c,0,-h,0.51,t);
    if(seed%3!==0){
      const x0=r*0.23;
      poly(c,[[x0-22,-h],[x0+14,-h],[x0+52,0],[x0-72,0]],
        fade(c,0,-h,0,0,'#ecffe4','#48cbca','#69cdd333'));
      for(let j=0;j<27;j++){
        const a=frac(noise(j+seed)+t*0.61*(1-2*up));
        const xx=x0+(noise(j+74)-0.5)*(31+69*a);
        line(c,[[xx,-h*(1-a)],[xx,-h*(1-a)+21]],'#d4fff08c',2);
      }
    }
    c.restore();
  }
  function post(c,P,x,z,h,width,t){
    const bot=P.proj([x,0,z]),p=P.proj([x,h,z]);
    if(!p||!bot)return;
    const w=width*P.f/p[2],r=width*P.f/bot[2];
    if(w>295)return;
    ringOn(c,P,x,z,width*1.13,ink,6);
    for(let i=0;i<2;i++){
      const u=frac(t*0.57+i/2+noise(x+z));
      ringOn(c,P,x,z,width*(1.14+u),rgba(mist,0.79*(1-u)),2);
    }
    poly(c,[[p[0]-w,p[1]],[p[0]+w,p[1]],[bot[0]+r,bot[1]],[bot[0]-r,bot[1]]],
      fade(c,p[0]-w,0,p[0]+w,0,black,'#245853','#71ac65','#245a52',ink),ink,2);
    for(let n=0;n<7;n++){
      const u=n/7,[xx,yy]=mix(p,bot,u),l=lerp(w,r,u);
      line(c,[[xx-l,yy],[xx+l,yy]],n?ink:gold,max(1,l*0.18));
      line(c,[[xx-l,yy+l*0.13],[xx+l,yy+l*0.13]],'#9dc481',max(1,l*0.05));
    }
    pose(c,p[0],p[1]);c.scale(1,max(0.08,min(0.76,abs(P.pos[1]-h)/p[2])));
    disc(c,0,0,w,gold);disc(c,0,0,w*0.8,'#664420');
    ring(c,0,0,w*0.6,'#ffe198',2);c.restore();
  }
  function gorge(c,X,Y,P,t,{night=0,up=0,bank=0,poles=false,cast=[]}={}){
    const R=hypot(X,Y)+14,items=cast.slice();
    pose(c,0,0,1,bank);sky(c,R,P,t,night);
    // A continuous water plane keeps the near bank below the lens even
    // during the vertical crane shot. Ripples stay fixed in world space.
    const h=P.horizon;
    if(h<R)box(c,-R,h,2*R,R-h,fade(c,0,h,0,h+975,
      tint('#a9d9c0','#726387',night),'#276b6e','#113e50',black));
    for(const d of sides)for(let i=0;i<23;i++){
      const x=d*(828+669*noise(i+6*d)),z=3390-436*i;
      const p=P.proj([x,0,z]);
      if(!p||p[2]<210||abs(p[0])>R+492)continue;
      const k=P.f/p[2]*(1.4+noise(i+24));
      items.push({d:p[2],draw:()=>{
        pose(c,p[0],p[1],k);
        c.scale(1,min(0.55,abs(P.pos[1])/p[2]));
        disc(c,0,0,168,'#153843ac');
        for(let j=0;j<3;j++)ring(c,0,0,170+13*j+7*sin(t*2+j+i),'#cfffee99',2);
        c.restore();
        karst(c,p[0],p[1],k,83+i+d*26,t,up);
      }});
    }
    for(let i=0;i<245;i++){
      const x=1660*(noise(i+40)-0.5),z=P.pos[2]+2410*sin(1.38*i)+48*sin(t*2+i);
      seg(c,P,[x,2,z],[x+17+38*noise(i),2,z],rgba(i%3?mist:gold,0.48),1+i%3);
    }
    if(poles){
      for(let j=0;j<24;j++){
        const a=j*tau/24,x=531*sin(a),z=531*cos(a);
        if(abs(x)<298)continue;
        const h=88+175*noise(j),p=P.proj([x,h,z]);
        if(p&&p[2]>195)items.push({d:p[2],draw:()=>post(c,P,x,z,h,18,t)});
      }
    }
    paint(items);
    wash(c,R,R,night*0.23,ink);c.restore();
  }
  function spray(c,x,y,t,q,col=mist,r=264){
    if(q<=0)return;
    veil(c,q,()=>{
      for(let j=0;j<87;j++){
        const k=frac(t*(0.57+noise(j+22)*0.7)+noise(j));
        const vx=r*(noise(j+73)*2-1),vy=(0.23+noise(j+4))*r;
        const at=u=>[x+vx*u,y-4*vy*u*(1-u)];
        line(c,[at(k),at(max(0,k-0.03))],rgba(j%3?col:white,0.7*(1-k)),1+j%5);
      }
    });
  }
  // The stolen river hangs overhead in braided currents. The flow splits
  // open around the pearl before the weight of the water finally returns.
  function current(c,X,Y,t,q,h,col=jade){
    if(q<=0)return;
    veil(c,q,()=>{
      const at=(u,v)=>[X*(u*2-1),h+83*sin(6*u+t*0.91)+54*cos(u*11-t*0.46)+v*(71+37*cos(u*5+t))];
      poly(c,[...seq(72,i=>at(i/71,-1)),...seq(72,i=>at(1-i/71,1))],
        fade(c,0,h-150,0,h+178,rgba(col,0.12),rgba(col,0.73),rgba(black,0.42)));
      for(let j=0;j<36;j++){
        const v=2*noise(j)-1;
        const u=frac(noise(j+80)+t*0.27);
        const pts=seq(17,i=>at(max(0,u-i*0.013),v));
        line(c,pts,rgba(j%4?white:col,0.35),1+3*noise(j+5));
        if(j%4===0)glow(c,...pts[0],23,col,0.36);
      }
    });
  }
  // Sample the creature's spine in world space. Sort the overlapping
  // scale plates by depth, putting the nearest loop in front of the SVG.
  function serpent(b,c,P,t,route,q,split){
    if(q<=0)return;
    const parts=[];
    for(let i=0;i<=124;i++){
      const u=t-i*0.024,p=P.proj(route(u)),prev=P.proj(route(u-0.026));
      if(!p||!prev)continue;
      const [x,y,z]=p,s=min(4.9,P.f/z)*q*(1-(i/126)**3);
      const angle=atan2(y-prev[1],x-prev[0]);
      const len=min(142,hypot(x-prev[0],y-prev[1])/s);
      parts.push({d:i?z-i*0.01:0,draw:()=>{
        const ctx=z<split?c:b;
        pose(ctx,x,y,s,angle);
        if(!i){ctx.scale(1.28,1.28);dragonFace(ctx,t);}
        else{
          ctx.scale(max(1,len/21),1);
          const r=25+4*cos(i*0.18);
          poly(ctx,[[-6,0],[-31,-r-19],[12,-r+6]],gold,ink,2);
          disc(ctx,0,0,r,fade(ctx,0,-r,0,r,'#ffbe42',red,'#871422',gold));
          path(ctx,'M-13 -18 Q16 -9 -8 19 M-2 -19 Q23 -7 1 17',null,gold,2);
          if(i===17||i===69){
            const v=34*sin(t*6);
            line(ctx,[[0,0],[-33,47],[v,78]],'#a22024',13);
            for(let j=-1;j<=1;j++)line(ctx,[[v,78],[v+17,84+13*j]],gold,5);
          }
        }
        ctx.restore();
      }});
    }
    paint(parts);
  }


  function seal(c,x,y,s,a){
    if(s<=0)return;
    pose(c,x,y,s,a);
    disc(c,0,0,288,ink);
    path(c,'M0 -250 A250 250 0 0 1 0 250 A125 125 0 0 1 0 0 A125 125 0 0 0 0 -250',mist);
    disc(c,0,-125,33,mist);disc(c,0,125,33,ink);
    for(const r of [250,258,292,307])ring(c,0,0,r,gold,r===258?6:2);
    for(let i=0;i<8;i++){
      pose(c,0,0,1,i*PI/4);
      for(let j=0;j<3;j++){
        const y=265+j*8;
        if(i&(1<<j))box(c,-46,y,92,5,gold);
        else for(const d of sides)box(c,d*27-19,y,38,5,gold);
      }
      c.restore();
    }
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('dairanger','after'),-120,-134,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*134/545)/k-Y];
    const beasts=five.slice(1).map(i=>drBeast(vector(),i,1));
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,1.4),lift=rise(t,10,18),circle=rise(t,19,32);
      const sweep=rise(t,0,9),turn=rise(t,39,42),close=rise(t,44,46);
      const P=t<9?aim([252*sin(sweep*tau),1050-976*sweep,-5250+4560*sweep],
        [0,160,-3820+4530*sweep],0,optics):
        aim(orbit(0.18+circle*4.5,1180-(300-189*phase(690-X,0,190))*sin(PI*circle),132+lift*315+318*sin(circle*tau)),
          [0,225+139*lift,0],0,optics);
      b.globalAlpha=enter;
      gorge(b,X,Y,P,t,{night:gate(t,8,13,30,36),up:lift,bank:0.13*sin(sweep*tau)});
      const h=lerp(307,-332,lift);
      current(b,X,Y,t,gate(t,9,12,31,35),h);
      spray(b,0,317,t,gate(t,8,10,17,20),mist,340+425*lift);
      for(const d of sides){
        const u=(t-10.3)/6.6;
        stroke(b,v=>[d*(78+262*sin(v*5)),340-792*v],u,jade,36);
        stroke(b,v=>[d*(X*(1-v)+135*sin(v*7)),h+93*cos(v*7)],(t-16)/3,violet,60);
      }
      const route=u=>[423*sin(u*1.76),356+216*cos(u*1.17)-615*(1-rise(u,16,20)),428*cos(u*1.76)];
      serpent(b,c,P,t,route,1.49*gate(t,17,19,31,33),0);
      const p=P.proj(route(t+0.35));
      if(p)pearl(b,p[0],p[1],25*gate(t,16,18,31,33));
      impact(c,0,h,phase(t,17.4,19.3),gold,482);
      const open=rise(t,31,34);
      wash(b,X,Y,open*0.78,black);
      const a=1.4*(1-open)+turn*PI/2+0.09*t;
      seal(b,0,0,open*(1+0.11*sin(t*3)),a);
      five.forEach(i=>{
        const q=rise(t,32+i*0.86,33.5+i*0.86),lock=rise(t,41+i*0.31,42.6+i*0.31);
        const angle=-PI/2+i*tau/5+(1-q)*1.9+lock*1.6;
        const [x,y]=polar(0,0,angle,(366+15*sin(t*3+i))*(1-lock));
        const alpha=q*(1-lock)*(1-close);
        veil(b,alpha,()=>{
          glow(b,x,y,160,DR_GLOW[i]);disc(b,x,y,84,black);ring(b,x,y,80,DR_TEAM[i],9);
          ring(b,x,y,88,gold,2);
          if(!i){pose(b,x,y,0.86,-0.28);dragonFace(b,t);b.restore();}
        });
        if(i)place(beasts[i-1],x,y+34,1.34,0,alpha);
        stroke(c,v=>polar(0,0,angle+v*1.6,365*(1-v)),(t-41-i*0.31)/1.55,DR_TEAM[i],22);
      });
      const small=gate(t,2,4,30,34);
      const center=mix([0,-170*(1-turn)],[-X+101,-Y+112],small);
      const [x,y]=mix(start,center,enter);
      place(key,x,y,lerp(r.width/240/k,lerp(0.98,0.38,small),enter),PI/2*turn,1-close);
      petals(c,X,Y,t,0.71*enter*(1-close));
      impact(c,0,0,phase(t,43,45),gold,550);
      star(c,0,0,160*gate(t,42.7,43.6,44,45.6),t,gold);
      cuts(c,X,Y,t,[9]);wash(c,X,Y,close,black);
    }).finished;
  }

  const kick={...rig.poses.ready,root:[0,0,0],hips:[0,0,0],legR:[1.82,0,-0.04],
    shinR:[-0.05,0,0],legL:[0,0,0],shinL:[0,0,0],chest:[-0.34,0,0],armL:[1.3,0,0.85]};
  const crane={...kick,legR:[1.48,0,-0.23],shinR:[-2.12,0,0],chest:[0,0,0],
    armL:[0,0,1.65],armR:[0,0,-1.65],foreL:[0,0,0],foreR:[0,0,0]};
  const forms=[[0,'stand',3],[6,crane],[8,'ready'],[9.5,'leap'],[10.4,'punch'],
    [11,'ready'],[12,'kneel'],[13.5,crane],[14,kick,0.4],[15,'ready'],[16.6,'kneel'],
    [18,'leap'],[20,kick,4],[26,'leap'],[27.3,'kneel'],[30,'ready'],[32.8,'henshin'],
    [34,'leap'],[36,crane],[37.8,kick],[39.1,'ready'],[40.8,crane],[41.6,kick,1.3],
    [44,'leap'],[45,'kneel'],[47,'stand']];
  const shadow=[[0,'roar'],[8,'ready'],[9.6,'leap'],[10.4,'punch'],[11,'ready'],
    [12,kick],[13.5,'punch'],[14.2,'roar'],[16,'kneel'],[18,'leap'],[20,kick,4],
    [26,'leap'],[27.3,'ready'],[29,'roar'],[31,'punch'],[33,'point'],[35,'ready'],
    [36,'punch'],[38,'kneel'],[40,'leap'],[41.5,'punch'],[43,'roar']];
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,plate=plates(sc);
    const hero=rig.figure('ranger',{look:{suit:'#0a816e',trim:gold,accent:jade,visor:ink}});
    const foe=rig.figure('brute',{look:{suit:'#32224c',trim:'#915fae',accent:violet,eye:red}});
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const leap=gate(t,16.6,20,24,27.3),dive=gate(t,27.5,31,32,36),end=rise(t,41.6,44.7);
      const attack=gate(t,35.6,37.8,43,45);
      const spread=226-145*gate(t,8,10.4,14,16)-131*leap-145*attack;
      const y=240+leap*293+120*sin(PI*phase(t,8,10.4))+166*sin(PI*phase(t,14,16))
        +111*sin(PI*phase(t,35.6,37.8))+117*sin(PI*phase(t,43,45));
      const focus=rise(t,4.4,8),solo=rise(t,42,46);
      const cx=-(1-focus+solo)*spread;
      const a=1.15*(1-focus)+0.38*sin(t*0.76)+tau*rise(t,17,27)+1.22*solo;
      const r=204+359*focus-198*leap-285*solo-284*dive;
      const target=y+32+61*focus;
      const P=aim([cx+r*sin(a),target+39+510*dive+76*sin(t*0.53),-r*cos(a)],[cx,target,0],0,optics);
      const cast=[];
      for(const d of sides){
        for(const x of [81,226]){
          const depth=P.view([x*d,240,0])[2];
          if(depth>84)cast.push({d:depth+3,draw:()=>post(b,P,x*d,0,240,32,t)});
        }
        const player=d<0,fig=player?hero:foe,form=rig.track(player?forms:shadow,t);
        const spin=player?tau*rise(t,33,35.6):0;
        const pl={x:spread*d+(player?0:end*664),y:y+(player?193*sin(PI*phase(t,33,35.6)):99*end),
          z:d*leap*14,yaw:d*PI/2+spin};
        const foot=fig.solve(pl,form).footL.a;
        const ground=1-max(leap,gate(t,8,9,9.6,10.4),gate(t,14,15,15,16),gate(t,33,34,35,35.6));
        pl.x+=(pl.x-foot[0])*ground;pl.y+=(pl.y+6-foot[1])*ground;pl.z+=(pl.z-foot[2])*ground;
        cast.push({d:rig.depthOf(P,pl),draw:()=>{
          const neck=P.proj(fig.solve(pl,form).head.a);
          if(neck){
            const pts=seq(28,j=>P.proj([pl.x+d*j*5,pl.y+146-j+11*sin(t*6-j*0.36),pl.z+15*cos(j*0.32+t)]))
              .filter(Boolean).map(p=>p.slice(0,2));
            if(pts.length>1)ribbon(b,[neck.slice(0,2),...pts],14*P.f/neck[2],player?red:violet,1);
          }
          const actor=fig.draw(b,P,pl,form,t);
          if(!actor||!player)return;
          for(const side of sides){
            const name=side<0?'shinL':'shinR',A=actor.joints[name+'Start'],B=actor.joints[name];
            if(!A||!B)continue;
            const p=mix(A,B,0.5),entry=rise(t,0.55+(side+1)*0.68,2.36+(side+1)*0.68);
            const leave=rise(t,45.8,48.6),angle=atan2(B[1]-A[1],B[0]-A[0])-PI/2;
            const spot=mix(mix([side*X,-Y],p,entry),[side*134,-42],leave);
            const size=lerp(3.1,hypot(A[0]-B[0],A[1]-B[1])/62,entry*(1-leave));
            plate(side,...spot,size,angle*entry*(1-leave)+side*tau*(entry+leave),1);
            impact(c,...p,phase(t,2.36+(side+1)*0.68,3.2+(side+1)*0.68),jade,175);
            if(t>40)glow(c,...spot,85,gold,0.49);
          }
        }});
      }
      gorge(b,X,Y,P,t,{night:1-end,up:1,poles:true,cast});
      current(b,X,Y,t,0.57,-Y+42);
      wash(c,X,Y,1-rise(t,0,0.83),black);
      const center=P.proj([0,y+114,0]),[x,h]=center||[0,0];
      for(const at of [10.4,12,14,19.9,37.8,41.6]){
        const sign=at===12?-1:1;
        stroke(c,u=>[x+sign*236*(u-0.7),h+164*cos(u*2.3)],(t-at+0.49)/0.7,sign<0?violet:gold,26);
        impact(c,x,h,phase(t,at,at+1.34),sign<0?violet:gold,at>40?510:228);
      }
      veil(c,leap,()=>{
        for(let i=0;i<84;i++){
          const p=P.proj([246*sin(i*2.4),y+340*noise(i)-53,246*cos(i*2.4)]);
          if(p&&p[2]>89)pearl(c,p[0],p[1],min(13,1420/p[2]),mist);
        }
      });
      const slash=phase(t,30,34);
      stroke(c,u=>[360-780*u,213*sin(u*tau)],slash*1.67,violet,80,0.65);
      for(const d of sides){
        stroke(c,u=>[d*u*X,-u*u*Y],(t-34)/2.9,jade,43);
        stroke(c,u=>[u*X,d*u*u*Y],(t-41.6)/1.8,gold,71);
      }
      spray(c,233,0,t,gate(t,41.6,42,43,45),violet,330);
      petals(c,X,Y,t,0.2+0.64*end);
      wash(c,X,Y,rise(t,48,49),ink);
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }


  function fissures(c,x,y,t){
    veil(c,gate(t,17,17.3,21,24),()=>{
      pose(c,x,y);c.scale(1,0.31);
      for(let j=0;j<25;j++){
        const len=phase(t,17+noise(j)*0.44,18.8+noise(j))*963;
        const pts=seq(18,i=>polar(0,0,j*2.4+0.12*noise(i+j*17),i*len/17));
        line(c,pts,black,19);line(c,pts,gold,7);
      }
      c.restore();
    });
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,shoot,vector}=sc;
    // Mirror crops meet on the robot midline. Both pivots sit on the hip pin.
    const legs=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([3,4,13],{cradle:false}),-50+d*16,-8,100,258);
      g.firstElementChild.setAttribute('viewBox',(d<0?100:200)+' 288 100 258');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    const body=vector(root.SentaiRobot.render([1,2,5,6,7,8,9,10,11,12],{cradle:false}),-200,-454,400,560);
    const plate=plates(sc);
    await shoot(47000,(b,c,t)=>{
      const restore=rise(t,43.6,47),show=1-restore;
      const tilt=gate(t,20,24,31,35),step=gate(t,13,16.2,16.2,17);
      const rain=rise(t,30,35.2),flood=gate(t,33.6,35.2,36,40);
      const P=aim(orbit(0.25+tilt*2.1,1120,236+tilt*270),[0,242+tilt*806,0],0,optics);
      b.globalAlpha=c.globalAlpha=show;
      gorge(b,X,Y,P,t,{up:1-rain,night:1-rain});
      const h=lerp(-375,356,rain)+tilt*236;
      current(b,X,Y,t,1-rise(t,35,40),h);
      const zoom=gate(t,3,7,10,13)+0.66*gate(t,14,16.7,17.6,20);
      const jolt=15*sin(t*38)*gate(t,16.96,17.08,17.08,18.3);
      const x=lerp(-62*step,(m.e+200*m.a)/k-X,restore);
      const y=lerp(207-182*zoom+tilt*(Y+760)+jolt,(m.f+454*m.d)/k-Y,restore);
      const z=lerp(1.39+1.73*zoom,m.a/k,restore),ground=y+80*z;
      const alpha=rise(t,1.3,4.3)*show;
      veil(b,alpha,()=>{
        pose(b,x,ground);b.scale(z,z*0.26);
        disc(b,0,0,280,fade(b,0,-280,0,280,ink,'#35605d',black));
        for(let i=0;i<8;i++)ring(b,0,0,265-i*24,i%2?gold:jade,2);
        b.restore();
      });
      fissures(b,x+34*z,ground,t);
      place(body,x,y,z,0,alpha);
      for(const d of sides){
        const swing=d===1?-0.62*step:0;
        const hip=x+d*34*z,top=y-158*z;
        place(legs[(d+1)/2],hip,top,z,swing,alpha);
        const goal=[hip-sin(swing)*158*z,top+cos(swing)*158*z];
        const at=7.8+d*0.85,fit=rise(t,at-3,at);
        const from=[d*(134+134*sin(min(t,3)*0.58)),-42+78*sin(t*1.4)];
        const point=mix(from,goal,fit);
        plate(d,...point,lerp(3.1,z,fit),d*PI*2*fit+swing,show);
        impact(c,...goal,phase(t,at,at+1.28),gold,272);
        spray(c,...goal,t,gate(t,at,at+0.16,at+0.38,at+1.6),gold,179);
        stroke(c,u=>[x+d*z*(34+51*sin(u*6)),y-z*u*339],(t-9.5)/3.2,jade,24);
        stroke(c,u=>[x+d*(37+u*X),ground-u*u*Y*2],(t-17.2)/3.3,gold,48);
      }
      impact(c,x+34*z,ground,phase(t,17,19.3),gold,593);
      const route=u=>[408*sin(1.54*u),210+rise(u,19,27)*904-1010*rise(u,29,35)+119*sin(u*2),393*cos(1.54*u)];
      serpent(b,c,P,t,route,1.72*gate(t,18,21,34,36),1080);
      const bead=P.proj(route(t+0.36));
      if(bead)pearl(c,bead[0],bead[1],38*gate(t,19,22,27,29));
      seal(c,0,0,gate(t,26,29,29,31)*0.81,t*0.77);
      impact(c,0,0,phase(t,29.6,31.4),jade,524);
      veil(c,gate(t,30,32,36,39),()=>{
        for(let i=0;i<238;i++){
          const px=(noise(i)-0.5)*2*X,py=(frac(noise(i+213)+t*(0.56+noise(i)))-0.5)*2*Y;
          line(c,[[px,py],[px-12,py+53]],'#d4fff990',1+3*noise(i));
        }
      });
      for(const d of sides)spray(c,d*156,ground,t,flood,white,642);
      current(c,X,Y,t,rain,ground+65,mist);
      petals(c,X,Y,t,rise(t,36,40));
      for(const i of five){
        const a=PI*(1.2+i*0.15);
        const q=rise(t,37+i*0.42,40+i*0.42);
        const [sx,sy]=polar(0,0,a,370);
        stroke(c,u=>mix([sx,sy],[0,-163],u),(t-40-i*0.42)/1.7,DR_TEAM[i],17);
        star(c,sx,sy,36*q*(1-rise(t,40+i*0.42,41+i*0.42)),a+t,DR_TEAM[i]);
      }
      glint(c,0,-163,86*gate(t,41,43.4,44,45),gold);
      wash(c,X,Y,1-rise(t,0,0.74),ink);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:49000,wake:false,trail,land};
  themes.dairanger={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
