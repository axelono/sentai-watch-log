// Dairanger — The Court of Five Echoes
(function(root){
  'use strict';
  const {themes,svgEl,pageLayer,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,ramp,cloud,bolt,puffs,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {aim,face,seg,ringOn,paint}=space;
  const {sin,cos,PI,abs,hypot,min,max,floor,atan2}=Math;
  const ink='#160f25',white='#fffbe7',gold='#ffcc56',jade='#34dfc3',violet='#c64dff';
  const sides=[-1,1],five=[0,1,2,3,4];
  const px=n=>n.toFixed(2),drLine=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
  // The four companion engravings from the original courtyard.
  const DR_TEAM = ['#d63a2f', '#2f9e4f', '#2f6fd6', '#f2c230', '#ef7fb4'];   // dragon, lion, pegasus, kirin, phoenix
  const DR_EDGE = ['#ffc2b0', '#c8f0c8', '#c4dcff', '#fff2b8', '#ffd6ea'];   // a pale rim for each
  const DR_GLOW = ['#ff9a80', '#8ee6a0', '#9cc4ff', '#ffe68a', '#ffbedc'];   // the colours as light
  const DR_DARK = ['#7a1410', '#17602e', '#173f8a', '#9a7410', '#9a3a68'];   // a shade darker, for far legs and folds
  const DR_JADE = '#277C70', DR_GOLD = '#F5C25A', DR_IVORY = '#fff6dc';
  const DR_FLAME = '#ff9a3c';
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
  function speed(c,X,Y,t,x,y,f,col){
    if(!f)return;
    c.save();c.globalAlpha*=f;
    for(let j=0;j<127;j++){
      const q=frac(noise(j)+t*(0.7+noise(j+5)));
      const r=195+q*q*hypot(X,Y),a=j*2.4;
      const p=polar(x,y,a,r);
      poly(c,[p,polar(x,y,a-0.006,r+209),polar(x,y,a+0.006,r+209)],
        fade(c,...p,...polar(x,y,a,r+209),col+'00',col+'a2',col+'00'));
    }
    c.restore();
  }
  function peaks(c,X,Y,t,yaw,night){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y*0.6,tint('#205c79',ink,night),
      tint('#f59775','#4d2876',night),tint('#fff8cb','#d05083',night)));
    const sx=298*cos(yaw+0.21),sy=-Y*0.57;
    glow(c,sx,sy,311,gold);disc(c,sx,sy,94,white);
    for(let i=0;i<13;i++){
      const a=i*0.19+0.43+0.07*sin(t*0.43);
      poly(c,[[sx,sy],polar(sx,sy,a,Y*3),polar(sx,sy,a+0.056,Y*3)],'#ffdc9b27');
    }
    for(let l=0;l<3;l++){
      const base=100+l*115;
      for(let j=0;j<12;j++){
        const x=(frac(j/12+yaw*(l+1)*0.042+l*0.37)-0.5)*(2*X+740);
        const h=186+419*noise(j+l*12);
        pose(c,x,base,1);
        const col=tint(['#a77173','#6a5166','#234853'][l],ink,night*0.56);
        poly(c,[[-188,0],[-77,-h*0.49],[-52,-h*0.84],[0,-h],[39,-h*0.91],[83,-h*0.36],[201,0]],
          fade(c,0,-h,0,0,col,light(col,0.52)));
        for(let i=0;i<8;i++){
          const u=i/8;
          line(c,[[u*32,-h*(0.97-u*0.13)],[u*72-12,-h*0.47],[u*141-35,-20]],'#fff5dd44',3);
        }
        c.restore();
      }
      for(let j=0;j<9;j++)cloud(c,(frac(j/9+0.014*t+l*0.31+yaw*0.1)-0.5)*(2*X+440),
        base+26*sin(t*0.33+j),1.67,tint(white,'#ad7cbe',night),tint('#8796ba','#512e79',night));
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
  // A stone disc cut into five independently lifting wedges. The bronze
  // star joins their tips only when the five different elevations agree.
  const ray=(a,r,y)=>[r*cos(a),y,r*sin(a)];
  const spoke=i=>PI/2+tau*i/5;
  function pavement(c,P,lifts,t,lit){
    const order=five.map(i=>({i,d:P.view(ray(spoke(i),350,0))[2]})).sort((a,b)=>b.d-a.d);
    for(const {i} of order){
      const a=spoke(i),y=lifts[i];
      for(let j=0;j<6;j++){
        const u=a+(j-3)*tau/30,v=u+tau/30;
        face(c,P,[ray(u,818,y),ray(v,818,y),ray(v,818,-195),ray(u,818,-195)],'#252136',ink,2);
        for(let k=0;k<7;k++){
          const r=k*114+20;
          const col=(j+k)%2?'#44626a':'#35515a';
          face(c,P,[ray(u,r,y),ray(u,r+114,y),ray(v,r+114,y),ray(v,r,y)],
            tint(col,DR_TEAM[i],0.29*lit),ink,1.8);
        }
      }
      for(const d of sides){
        const b=a+d*PI/5;
        const neighbour=lifts[(i+d+5)%5];
        if(y>neighbour)face(c,P,[ray(b,20,y),ray(b,818,y),ray(b,818,neighbour),ray(b,20,neighbour)],'#292638');
        seg(c,P,ray(b,20,y),ray(b,818,y),gold,3);
      }
      const [x,,z]=ray(a,425,y);
      ringOn(c,P,x,z,88,DR_GLOW[i],4,y+2);
      ringOn(c,P,x,z,74,gold,2,y+2);
    }
    for(const i of five){
      seg(c,P,ray(spoke(i),425,lifts[i]+5),ray(spoke(i+2),425,lifts[(i+2)%5]+5),lit>0.5?gold:'#ad7955',lit*6+2);
    }
    if(lit)ringOn(c,P,0,0,440+28*sin(3*t),jade,4,10+min(...lifts));
  }
  // Lacquered columns, gilded collars and tiled eaves projected in world space.
  function column(c,P,a,y){
    const [x,,z]=ray(a,673,0);
    const at=(d,h,r=0)=>[x+d*sin(a)+r*cos(a),y+h,z-d*cos(a)+r*sin(a)];
    const shaft=(h,k,r,color)=>{
      for(let j=0;j<10;j++){
        const p=u=>[x+cos(u)*r,y+h,z+sin(u)*r];
        const l=p(tau*j/10),m=p(tau*(j+1)/10);
        if((P.pos[0]-x)*(l[0]+m[0]-2*x)+(P.pos[2]-z)*(l[2]+m[2]-2*z)<0)continue;
        face(c,P,[l,m,[m[0],y+k,m[2]],[l[0],y+k,l[2]]],tint(deep(color),light(color,0.28),0.5+0.5*cos(j*0.63+0.5)));
      }
    };
    shaft(0,641,35,'#dc3829');
    for(const h of [0,62,513,556,610])shaft(h,h+(h?12:54),h?44:63,h?gold:'#486673');
    for(const d of sides){
      for(let j=0;j<12;j++){
        const tile=(k,r)=>at(k*15*d,638+0.36*k*k-(r?0:56),r?0:107);
        face(c,P,[tile(j,0),tile(j,1),tile(j+1,1),tile(j+1,0)],j%2?'#23766a':'#164f56',ink,1);
        seg(c,P,tile(j,0),tile(j+1,0),gold,5);
      }
      seg(c,P,at(0,517),at(113*d,604),'#a23c27',12);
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
  // Sample a continuous helix in the same space as the columns. Its near
  // scales pass over the SVG props, its far scales go behind them.
  function dragon(P,queue,t,size,leave,action){
    if(size<=0)return;
    const at=u=>{
      const a=u*1.22+0.47*sin(u*2);
      const r=(398+162*sin(u*2.1))*size;
      const p=P.proj(ray(a,r,314+size*139*sin(2.3*u)+leave*1680));
      if(!p||!action)return p;
      // Each section follows the head a beat later. Blend back into the
      // world projection as the last scales sweep past the lens.
      const [x,y,z,f]=action(u);
      return [lerp(p[0],x,f),lerp(p[1],y,f),lerp(p[2],z,f)];
    };
    for(let j=0;j<107;j++){
      const u=t-j*0.028,p=at(u),prev=at(u-0.03);
      if(!p||!prev)continue;
      const [x,y,z]=p,a=atan2(y-prev[1],x-prev[0]);
      const s=min(4.1,752/z)*size*(1-(j/108)**3);
      // Keep the snout above its trailing scales as the head turns away.
      const closeUp=!j&&action===pursuit&&t>23.5&&t<25.4;
      queue.push({d:closeUp?1:z,draw:c=>{
        pose(c,x,y,s,a);
        if(!j)dragonFace(c,t);
        else{
          const r=23+4*cos(j*0.15);
          const h=hypot(x-prev[0],y-prev[1])/s;
          c.scale(max(1,min(3,h/23)),1);
          poly(c,[[-4,-r],[-28,-r-17],[12,-6]],gold,ink,1);
          disc(c,0,0,r,fade(c,0,-r,0,r,'#ffbe42','#de3022','#790c21',gold));
          path(c,'M-14 -16 Q17 -6 -11 17 M-2 -18 Q24 -4 0 16',null,'#ffc058',2);
          if(j===18||j===70){
            const v=32*sin(t*6);
            line(c,[[0,0],[-29,41],[v,81]],'#a22024',13);
            for(let k=-1;k<=1;k++)line(c,[[v,80],[v+18,80+14*k]],gold,5);
          }
        }
        c.restore();
      }});
    }
  }
  function court(b,c,X,Y,t,{yaw,high,night,lifts,lit,scale,leave=0,distance=1080,roll=0,action}){
    const pos=ray(yaw,distance,high);
    const P=aim(pos,[0,257,0],roll,{f:756,near:40});
    peaks(b,X,Y,t,yaw,night);
    pose(b,0,0,1,roll);pose(c,0,0,1,roll);
    pavement(b,P,lifts,t,lit);
    const queue=[],centre=P.view([0,257,0])[2];
    for(let i=0;i<10;i++){
      const a=spoke(i/2),pt=ray(a,673,267),p=P.proj(pt);
      if(!p)continue;
      // Fly through gaps in the colonnade without eclipsing the key.
      const alpha=1-(1-rise(abs(p[0]),292,443))*(1-rise(p[2],centre-80,centre));
      queue.push({d:p[2],draw:ctx=>{
        ctx.save();ctx.globalAlpha*=alpha;
        column(ctx,P,a,lifts[Math.round(i/2)%5]);ctx.restore();
      }});
    }
    dragon(P,queue,t,scale,leave,action);
    paint(queue.map(it=>({d:it.d,draw:()=>it.draw(it.d<centre-22?c:b)})));
    b.restore();c.restore();
  }
  function gong(c,t,q){
    if(!q)return;
    pose(c,0,-45,q,0.11*sin(t*6));
    for(const d of sides)line(c,[[d*154,-174],[d*241,-851]],gold,14);
    disc(c,0,0,259,fade(c,-242,-242,214,214,'#492035',gold,'#7b431e',white,'#844521'));
    for(let j=0;j<17;j++)ring(c,0,0,249-j*8,j%3?'#ffdb8b8a':'#743c21',3);
    for(let j=0;j<24;j++)disc(c,...polar(0,0,j*tau/24,223),7,ink);
    pearl(c,0,0,94);
    const a=gate(t,6,8.6,8.8,10.2);
    pose(c,421-421*a,65-65*a,1,0.81-a*0.28);
    box(c,-14,0,28,645,'#5a2518');
    disc(c,0,0,62,fade(c,-57,-22,58,0,ink,'#fc5941','#85182b'));
    ring(c,0,0,57,gold,5);c.restore();c.restore();
  }
  const seal=i=>polar(0,-12,-PI/2+i*tau/5,357);
  function pattern(c,t,q){
    for(const i of five){
      const p=seal(i*2),to=seal(i*2+2),u=phase(q,i/5,(i+1)/5);
      if(u){
        line(c,[p,mix(p,to,u)],gold,8);line(c,[p,mix(p,to,u)],white,2);
        star(c,...p,38,t*2,DR_TEAM[(i*2)%5]);
        pearl(c,...mix(p,to,u),19,DR_GLOW[(i*2)%5]);
      }
    }
  }
  // The pearl feints twice, then doubles back down the lens.
  function pearlPath(u){
    const a=(u-19)*2.11;
    return [326*sin(a),211*sin(a*2)-52];
  }
  function pursuit(u){
    const lunge=gate(u,22.7,23.92,24.09,25.62);
    const [x,y]=pearlPath(u-0.29);
    return [lerp(x,-121+120*(u-24),lunge),lerp(y,-106,lunge),
      lerp(792+300*cos(u*2),195,lunge),gate(u,16,19,24.9,27)];
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('dairanger','after'),-120,-134,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*134/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,2.7),open=rise(t,8.6,13.5),wake=rise(t,15,21);
      const turn=rise(t,37.6,41.5),form=gate(t,25,28,37.7,41);
      b.globalAlpha=c.globalAlpha=enter;
      court(b,c,X,Y,t,{yaw:-PI/2+0.35*sin(t*0.45)+0.21*ramp(t,10,16),
        high:798-641*open+390*rise(t,21,29),night:0.32*(1-wake),lifts:five.map(()=>0),
        lit:wake,scale:wake,distance:2010-1011*open,action:pursuit,roll:0.13*sin(t*0.9)*open*(1-gate(t,16,19,25,27))});
      if(open<1){
        for(const d of sides){
          pose(c,d*(open+1-enter)*(X+25),0);c.scale(d,1);
          box(c,0,-Y,X,Y*2,fade(c,0,0,X,0,'#531726','#be3227','#661528'));
          for(let j=0;j<7;j++)for(let i=-4;i<=4;i++)pearl(c,(j+0.48)*X/7,i*Y/4,10);
          box(c,0,-Y,15,2*Y,gold);c.restore();
        }
      }
      // The studs break rank and hammer the rim in five waves.
      if(t<11)for(const i of five){
        const u=(t-2.25-i*1.03)/1.08;
        for(const d of sides){
          const at=v=>mix([d*(X+43),-Y*0.74+i*Y*0.36],polar(0,-45,i*tau/5+d*0.21,223),v);
          stroke(c,at,u,DR_GLOW[i],16);
          if(u>0&&u<1)pearl(c,...at(u),23,DR_GLOW[i]);
          impact(c,...at(1),phase(u,1,1.76),DR_GLOW[i],116);
        }
      }
      gong(c,t,gate(t,2.3,5,9.3,12));
      impact(c,0,-45,phase(t,8.52,11.5),gold,866);
      const [x,y]=mix(start,[0,-107+49*turn],enter);
      const zoom=lerp(r.width/k/240,0.86+0.31*wake,enter);
      place(key,x,y,zoom,PI/2*turn,1-gate(t,0.4,2.3,9.4,12.4));
      const ki=gate(t,10,13,17,21);
      if(ki)for(let i=0;i<105;i++){
        const a=t*2+i,rad=frac(noise(i)+t*-0.51)*786;
        line(c,[polar(x,y,a,rad),polar(x,y,a+0.12,rad+31)],DR_GLOW[i%5],ki*4);
      }
      const lift=gate(t,15,20,35.5,38.7);
      const snap=gate(t,22.6,23.98,24.19,25.4);
      const orb=u=>mix([x,y],mix(meridian(u),[98,-102],snap),lift);
      function meridian(u){
        return mix(pearlPath(u),polar(0,-44,u*1.7,294+50*sin(u*3)),rise(u,24,27));
      }
      speed(c,X,Y,t,0,-90,snap,gold);
      impact(c,98,-102,phase(t,24,25.7),gold,475);
      if(t>24&&t<29)for(const i of five){
        const u=(t-24-i*0.18)/2.31;
        const at=v=>mix([98,-102],seal(i),v);
        stroke(c,at,u,DR_GLOW[i],22);
        if(u>0&&u<1)star(c,...at(u),41,t*5,DR_TEAM[i]);
        impact(c,...seal(i),phase(u,1,1.65),DR_GLOW[i],105);
      }
      if(lift){
        ribbon(c,Array.from({length:40},(_,i)=>orb(t-0.82+i*0.021)),17,gold,0.9);
        pearl(c,...orb(t),35,jade);
      }
      c.save();c.globalAlpha*=form;pattern(c,t,phase(t,26,35));c.restore();
      if(t>34)for(const i of five){
        const u=(t-35-i*0.47)/2;
        stroke(c,v=>polar(x,y,spoke(i)+v*4.8,396*(1-v)),u,DR_GLOW[i],32,0.68);
      }
      speed(c,X,Y,t,x,y,gate(t,39,41,41.6,43.7),jade);
      impact(c,x,y,phase(t,38.5,41),jade);
      impact(c,x,y,phase(t,41.4,44.9),gold,649);
      petals(c,X,Y,t,open);wash(c,X,Y,rise(t,43.2,46));
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const page=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:white},page);
      page.animate([{opacity:1},{opacity:1,offset:0.61},{opacity:0}],{duration:980}).finished
        .then(()=>page.remove(),()=>page.remove());
    }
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
  // The shadow's stance is hinged at the supporting ankle. A short windup,
  // a fast extension and a longer recovery leave a clear beat to parry.
  function shadow(c,t,x,y,z,d,kick,spin,angle=0){
    if(z<=0)return;
    pose(c,x,y,z,spin);c.scale(d,1);
    const edge='#c893ff';
    const joint=(pts,w)=>{
      line(c,pts,edge,w+4);line(c,pts,ink,w);
      line(c,pts,'#43244e',w*0.38);
    };
    glow(c,0,-43,224,violet,0.66);
    const lean=-0.39*kick+0.12*cos(t*3);
    joint([[0,0],[-46,71],[6,158],[31,158]],32);
    pose(c,0,0,1,lean);
    const scarf=Array.from({length:23},(_,i)=>[-i*10,-102+i*1.72*sin(i*0.49-t*6)]);
    ribbon(c,scarf.reverse(),19,violet,1);
    joint([[0,-87],[-64,-39],[-98,-78]],24);
    path(c,'M-42 -108 L37 -105 L31 -42 L52 31 L-55 28 L-25 -45Z',
      fade(c,-41,0,40,0,'#653577',ink,'#34183e'),edge,3);
    path(c,'M-29 -104 L7 -65 L34 -103 L-14 -22Z','#703c89');
    line(c,[[-25,-20],[26,-16]],gold,10);
    disc(c,0,-136,33,ink);disc(c,-21,-163,15,ink);
    path(c,'M-32 -141 Q-4 -124 34 -145 L31 -131 Q2 -116 -34 -134Z',edge);
    joint([[22,-84],[66,-55],[53,-119]],25);
    c.restore();
    const knee=mix([54,64],polar(0,0,angle-0.15,107),kick);
    const foot=mix([36,118],polar(0,0,angle,208),kick);
    joint([[0,0],knee,foot,[foot[0]+11,foot[1]-21]],33);
    line(c,[mix(knee,foot,0.79),mix(knee,foot,0.9)],gold,34);
    c.restore();
  }
  // Afterimages retrace an airborne turn. The last stroke follows the
  // boot into the parry, then the counter travels out to a star point.
  function exchange(b,c,X,Y,t,u,d,tilt,leap,flip,windup,contact,col){
    if(u < -windup-0.65||u>1.55)return;
    const rush=gate(u,-windup,-1.12,0.05,0.73);
    speed(b,X,Y,t,...contact,rush*0.64,violet);
    if(flip&&rush)for(let j=4;j>=1;j--){
      const v=u-j*0.091;
      b.save();b.globalAlpha*=rush*0.13;
      shadow(b,t,0,43-leap*gate(v,-windup,-0.69,-0.32,0.71),1,d,
        gate(v,-1.17,-0.61,-0.54,0.23),flip*tau*rise(v,-windup,-0.81),tilt);
      b.restore();
    }
    const u1=(u+windup)/windup;
    stroke(c,v=>{
      const r=233+63*v;
      return [d*cos(tilt+(v-1)*3.88*(flip||1))*r,43-leap+sin(tilt+(v-1)*3.88*(flip||1))*r];
    },u1,violet,30,0.39);
    if(u>0){
      const k=gate(u,0,0.06,0.14,0.45);
      for(let j=0;j<4;j++)bolt(c,...contact,...polar(...contact,2.4*j,281),j+floor(t*16),k,col);
      for(let j=0;j<28;j++){
        const v=phase(u,0,1.31);
        if(v===1)break;
        const [x,y]=polar(...contact,j*2.4,(0.43+noise(j))*487*v);
        pose(c,x,y+381*v*v,(1-v)*(0.35+noise(j)),j+v*13);
        poly(c,[[-17,-9],[9,-13],[17,4],[-5,12]],j%2?col:'#426471',ink,2);c.restore();
      }
    }
  }
  const hitTimes=[6,12,17,21,24.5];
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,plate=plates(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const top=gate(t,25,32,37,41),storm=gate(t,0,4,40,49);
      const finish=rise(t,37,43);
      const lift=hitTimes.map(h=>rise(t,h+0.95,h+2.25));
      const lifts=lift.map(u=>u*145*(1-finish));
      const yaw=-PI/2+0.32*t+0.8*sin(t*0.83);
      court(b,c,X,Y,t,{yaw,high:295+118*sin(t*1.6)+top*877,night:storm,
        distance:1060-top*924,scale:1-0.41*storm,lit:0.65,lifts,roll:sin(t*1.49)*0.19*storm+hitTimes.reduce((a,h,j)=>a+(j%2?1:-1)*0.24*gate(t,h,h+0.14,h+0.19,h+0.83),0)});
      const i=hitTimes.filter(h=>t>h+1.55).length;
      const u=t-(hitTimes[i]||39),side=i%2?-1:1;
      // High, low, rising, spinning, then a downward heel strike.
      const tilt=[-0.41,0.3,-0.8,-0.1,0.65,0][i];
      const leap=[92,-61,57,162,201,0][i];
      const windup=[2.63,2.18,2.76,1.91,1.78,1][i];
      const kick=gate(u,-1.17,-0.61,-0.54,0.23);
      const stance=gate(t,1,3,25,28);
      const centre=[0,43-leap*gate(u,-windup,-0.69,-0.32,0.71)];
      const flip=[1,0,-1,1,1,0][i];
      const spin=flip*tau*rise(u,-windup,-0.81);
      const foot=polar(0,43-leap,tilt,208);
      foot[0]*=side;
      const contact=[side*293,foot[1]];
      if(i<5)exchange(b,c,X,Y,t,u,side,tilt,leap,flip,windup,contact,DR_GLOW[i]);
      shadow(c,t,...centre,stance,side,kick,spin,tilt);
      const orbit=gate(t,25.5,29,36,41);
      const centreHit=[0,12];
      for(const d of sides){
        const guard=d===side&&i<5;
        const recoil=guard?gate(u,0,0.32,0.38,1.28):0;
        const reach=guard?gate(u,-1.35,-0.67,0.1,1.22):0;
        const at=v=>{
          const ang=v*2.22;
          const rest=[d*(239+49*cos(v*2)),158+47*sin(v*3)];
          const deflect=[contact[0]+d*69*recoil,contact[1]-57*recoil];
          return mix(mix(rest,deflect,reach),[d*312*cos(ang),d*312*sin(ang)],orbit);
        };
        const p=at(t);
        const q=rise(t,0,2.6);
        const [x,y]=mix([d*87,0],p,q);
        const s=1.86+reach*0.66+0.5*sin(t*2.1+d);
        ribbon(b,Array.from({length:23},(_,j)=>at(t-0.72+j*0.032)),23,d<0?jade:gold,0.91);
        glow(b,x,y,133,guard?jade:gold);
        plate(d,x,y,s,d*(tau*q+0.24*sin(4*t)+recoil*1.47+tau*rise(t,37,41)));
        if(guard&&u>-0.61&&u<1.66){
          const from=foot,bounce=contact,to=seal(i*2);
          const pos=v=>v<0?mix(from,bounce,phase(v,-0.59,0)):mix(bounce,to,rise(v,0,1.13));
          const col=u<0?violet:DR_GLOW[i];
          ribbon(c,Array.from({length:26},(_,k)=>pos(u-0.55+0.022*k)),24,col,1);
          pearl(c,...pos(u),28,col);
          impact(c,...bounce,phase(u,0,1.13),col,177);
        }
      }
      for(const j of five){
        const pt=seal(j*2),h=hitTimes[j];
        const f=rise(t,h+0.83,h+1.32);
        const at=mix(pt,centreHit,finish);
        if(f){
          if(j>0)line(c,[mix(seal((j-1)*2),centreHit,finish),at],gold,3);
          glow(c,...at,86,DR_GLOW[j]);
          star(c,...at,34*f*(1-finish),t*1.76,DR_TEAM[j]);
          impact(c,...pt,phase(t,h+1.09,h+2.5),DR_GLOW[j],217);
        }
      }
      if(i===5){
        c.save();c.globalAlpha*=1-finish;
        pattern(c,t,phase(t,27,34));c.restore();
        const q=gate(t,28,32,38,42);
        const catchTime=rise(t,36.7,39.8);
        for(const j of five){
          const pos=seal(j*2),a=atan2(-pos[1],-pos[0]);
          const v=(t-29.1-j*1.43)/1.03;
          const f=gate(v,-0.46,-0.1,0.45,1.16);
          if(f){
            const [x,y]=mix(pos,[0,0],0.45*rise(v,0,0.62));
            shadow(c,t,x,y,f*0.64,1,1,a+tau*rise(v,-0.45,0.1));
            stroke(c,k=>mix(pos,[0,0],k),v,DR_GLOW[j],27);
          }
          impact(c,0,0,phase(v,0.77,1.6),DR_GLOW[j],176);
        }
        shadow(c,t,0,0,q*0.76*(1-catchTime),1,0.46,tau*rise(t,34,38));
        speed(c,X,Y,t,0,0,gate(t,37,39,41,42.7),jade);
        for(const j of five){
          const p=polar(0,0,t*2.3+j*tau/5,231*q);
          pearl(c,...p,21*q,DR_GLOW[j]);
        }
      }
      // The last echo turns the two plates into the halves of a seal.
      const sealTime=gate(t,40,42,46,48);
      if(sealTime){
        for(const d of sides){
          pose(c,0,0,sealTime,t*2+d*PI/2);
          path(c,'M0 -327 A327 327 0 0 1 0 327 C-180 327 -180 0 0 0 C180 0 180 -327 0 -327Z',
            d<0?'#192134b3':'#fff6d9aa',gold,5);
          pearl(c,0,161,41,d<0?gold:jade);c.restore();
        }
      }
      for(const d of sides){
        stroke(c,v=>[d*X*(1.3-2.6*v),Y*(1.2-2.4*v)],(t-42.1-d*0.43)/1.06,d<0?gold:jade,42);
      }
      impact(c,0,0,phase(t,41.6,46.6),jade,787);
      petals(c,X,Y,t,0.92);
      wash(c,X,Y,1-rise(t,0,1.5)+rise(t,46,49));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  // The dragon winds from ankle to crown. Every coil crosses the
  // robot twice, with the depth test deciding which half is in front.
  function coronation(u){
    const a=(u-28.4)*3.42,climb=rise(u,28.4,34.9);
    const breakFree=rise(u,35.1,38.3);
    return [(206+85*climb)*sin(a)*(1-breakFree),
      199-478*climb+cos(a)*64-breakFree*1190,
      1160-498*cos(a)-397*breakFree,gate(u,26,28.5,40.9,43)];
  }
  // Summons, trails and the plates themselves share one flight path.
  function platePath(t,d){
    const a=t*1.91,wind=gate(t,14,18,23,26);
    return [d*(177+34*sin(a)+59*wind),161+65*cos(a)+wind*117*sin(a*1.6)];
  }
  function forge(c,t,x,y,d){
    const u=phase(t,28.32,32.25);
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-rise(u,0.56,1);
    for(let j=0;j<63;j++){
      const v=phase(u,noise(j)*0.24,0.71+noise(j+12)*0.28);
      const at=q=>[x+d*q*(112+noise(j)*421),y-q*(996+noise(j+23)*808)+q*q*1641];
      line(c,[at(max(0,v-0.044)),at(v)],j%3?gold:white,3+noise(j+4)*4);
      disc(c,...at(v),4,white);
    }
    c.restore();
  }
  function awaken(c,i,t,x,y){
    const q=(t-3-i*1.5)/3;
    if(q<0||q>1.74)return;
    for(let j=-1;j<=1;j++){
      const at=v=>[x+(1-v)*231*sin(6*v+j*0.66),y-46-757*(1-v)+j*29];
      stroke(c,at,q,DR_GLOW[i],j?12:34);
    }
    impact(c,x,y-48,phase(q,1,1.64),DR_GLOW[i],183);
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,shoot,vector}=sc;
    const body=vector(root.SentaiRobot.render(13),-200,-454,400,560);
    const plate=plates(sc);
    const beasts=five.slice(1).map(i=>drBeast(vector(),i,1));
    await shoot(47000,(b,c,t)=>{
      const restore=rise(t,43.4,47),show=1-restore;
      const arrive=rise(t,0,6),gather=gate(t,5,12,25,30),release=rise(t,34,42);
      const lock=rise(t,26.6,28.5);
      b.globalAlpha=c.globalAlpha=show;
      const yaw=-PI/2-1.33*(1-arrive)+0.23*sin(t*0.58)+release*PI;
      court(b,c,X,Y,t,{yaw,high:350+360*(1-arrive)+174*sin(t*0.32),night:1-arrive,
        distance:1050+201*(1-gather),scale:1-0.28*gather,leave:release,action:coronation,
        lifts:five.map(i=>92*(1-rise(t,0.5*i,4.7+i*0.5))),lit:1-release});
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(163+(1-arrive)*Y,(m.f+454*m.d)/k-Y,restore);
      const z=lerp(1.29,m.a/k,restore);
      b.save();b.globalAlpha*=arrive;
      pose(b,x,y+61*z,z);b.scale(1,0.17);
      disc(b,0,0,167,'#121828a8');ring(b,0,0,175,gold,4);
      b.restore();b.restore();
      place(body,x,y,z,0,show*arrive);
      for(let i=1;i<=4;i++){
        const [u,v]=seal(i);
        const f=gate(t,3+i*1.5,6+i*1.5,23+i*0.6,27+i*0.58);
        const bx=lerp(Math.sign(u)*(X+187),u+Math.sign(u)*(i===2||i===3?132:36),f);
        const by=v+59+14*sin(t*2+i);
        if(f){
          cloud(b,bx,by,0.73,white,'#7994bd');
          glow(b,bx,v,141,DR_GLOW[i]);
        }
        awaken(c,i,t,bx,by);
        const call=(t-12-(i-1)*2.19)/1.8;
        if(call>0&&call<1.59){
          const d=Math.sign(bx);
          const target=platePath(t,d);
          const arc=v=>{
            const p=mix([bx,by-54],target,v);
            return [p[0]+d*117*sin(v*tau),p[1]-175*sin(v*PI)];
          };
          stroke(c,arc,call,DR_GLOW[i],26);
          if(call<1)pearl(c,...arc(call),23,DR_GLOW[i]);
          impact(c,...target,phase(call,1,1.51),DR_GLOW[i],127);
        }
        place(beasts[i-1],bx,by,1.21,0,show*f);
      }
      if(gather){
        c.save();c.globalAlpha*=gather;
        pattern(c,t,phase(t,12,21));c.restore();
      }
      for(const d of sides){
        const a=t*1.91;
        const wind=gate(t,14,18,23,26);
        const [ax,ay]=platePath(t,d);
        const gx=lerp(ax,x+d*34*z,lock),gy=lerp(ay,y,lock);
        const s=lerp(1.94+0.3*sin(t*2),z,lock);
        plate(d,gx,gy,s,d*(tau*rise(t,2,6)+tau*rise(t,21,27)),show);
        if(t<31){
          for(const i of five){
            const q=rise(t,20+i*0.49,25+i*0.52);
            const p=mix(seal(i),[gx,gy],q);
            const r=139*sin(q*PI);
            star(c,p[0]+r*cos(a+i),p[1]+r*sin(a+i),28*gate(t,19,21,26.7,28),a,DR_TEAM[i]);
          }
        }
        forge(c,t,gx,gy,d);
        if(wind)ribbon(b,Array.from({length:30},(_,j)=>platePath(t-1.45+0.05*j,d)),21,jade,wind);
        impact(c,gx,gy,phase(t,28.34,30.3),gold,218);
        puffs(c,gx,gy+74,196,phase(t,28.45,31),d+3);
      }
      const echo=gate(t,29,32,35,38);
      for(const i of five){
        const q=phase(t,29+i,32+i);
        impact(c,0,138,q,DR_GLOW[i],511);
        if(echo){
          const at=u=>polar(0,-8,u*2.36+i*tau/5,323+43*sin(u*3+i));
          ribbon(c,Array.from({length:37},(_,j)=>at(t-0.7+j*0.019)),13,DR_TEAM[i],echo);
          pearl(c,...at(t),19*echo,DR_GLOW[i]);
        }
      }
      // The five colours return to the sky as one ascending star.
      const riseUp=phase(t,35.6,41.8);
      if(riseUp>0&&riseUp<1){
        for(const i of five){
          const arc=v=>polar(0,137-v*(Y+263),spoke(i)+v*tau,274*sin(v*PI));
          stroke(c,arc,riseUp,DR_GLOW[i],23,0.31);
          star(c,...arc(riseUp),28,t*4,DR_TEAM[i]);
        }
      }
      impact(c,0,-Y*0.65,phase(t,40.45,43.7),gold,526);
      speed(c,X,Y,t,0,-266,gate(t,35,37,39,41),gold);
      petals(c,X,Y,t,0.43+0.53*release);
      wash(c,X,Y,1-rise(t,0,1.4)+0.59*gate(t,28.4,28.61,28.7,29.43));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:49000,wake:false,trail,land};
  themes.dairanger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
