// Kakuranger — The Night Parade
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,svgEl,randomId,pageLayer}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,ramp,cloud,puffs,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {aim,face,seg}=space;
  const {sin,cos,PI,abs,floor,min,max,hypot}=Math;
  const ink='#171327',paper='#f6e3bb',moon='#fff7d7',red='#dd312b',gold='#ffbe58',blue='#76d8ff';
  const sides=[-1,1],five=[0,1,2,3,4],kinds=['oni','umbrella','fox','lantern'];
  // Retain the original cut-paper silhouettes, kite and woodblock mark.
  const KK_TEAM = ['#d8322a', '#f3f0e8', '#f0c02c', '#2f6fd6', '#2b2933'];   // red, white, yellow, blue, black
  const KK_RIM = ['#ffd0c4', '#3a3446', '#7a5a08', '#cfe0ff', '#b9a8e6'];    // an edge for each, to read on paper and on ink
  const KK_GLOW = ['#ff8a70', '#ffffff', '#ffe27a', '#8fb8ff', '#b49cff'];   // the colours as light
  const KK_INK = '#1d1a26', KK_PAPER = '#efe4cb', KK_SEAL = '#c42a22', KK_SEAL_DK = '#7a1410', KK_ACCENT = '#69BAFF';
  const KK_MOON = '#fff6dc', KK_SMOKE = '#e8e4ee', KK_NIGHT = '#2c2752', KK_LINE = '#5b4a7e';
  const KK_ROW = [3, 1, 0, 2, 4];

  function kkGlow(defs, colour, stops) {
    const id = randomId('kk-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function kkLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('kk-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  const kkPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const kkDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  // a four-pointed star round cx cy, its first point straight up (the key's shuriken has r = 0.29 R)
  function kkStar4(cx, cy, R, r) {
    const pts = [];
    for (let k = 0; k < 8; k++) { const a = (-90 + k * 45) * Math.PI / 180, rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return pts;
  }
  function kkYokai(parent, defs, kind, s, shadow) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const line = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const body = shadow ? { fill: '#3a2a30' } : Object.assign({ fill: KK_INK, stroke: KK_LINE, 'stroke-width': 2.5 }, line);
    const P = (d, a) => svgEl('path', Object.assign({ d }, a), inner);
    let eyes = [];
    if (kind === 'oni') {
      P('M-56 0 Q-68 -46 -46 -78 L-60 -126 L-30 -92 Q0 -104 30 -92 L60 -126 L46 -78 Q68 -46 56 0 Z', body);
      if (!shadow) {
        P('M-36 -78 L-8 -68 M36 -78 L8 -68', Object.assign({ fill: 'none', stroke: KK_LINE, 'stroke-width': 3 }, line));
        P('M-30 -32 Q0 -18 30 -32 Q0 -40 -30 -32 Z', { fill: KK_SEAL_DK });
        P('M-26 -33 L-20 -16 L-14 -32 Z M14 -32 L20 -16 L26 -33 Z', { fill: KK_PAPER });
      }
      eyes = [[-20, -60, 8], [20, -60, 8]];
    } else if (kind === 'umbrella') {
      P('M-5 -40 V-4 H5 V-40 Z M-16 -4 H16 V4 H-16 Z', body);
      P('M0 -142 Q-42 -84 -46 -42 Q0 -32 46 -42 Q42 -84 0 -142 Z', body);
      if (!shadow) {
        P('M0 -142 L-24 -40 M0 -142 L0 -36 M0 -142 L24 -40', Object.assign({ fill: 'none', stroke: KK_LINE, 'stroke-width': 2 }, line));
        P('M-7 -62 Q-4 -20 16 -28 Q8 -46 9 -62 Z', { fill: KK_SEAL });
      }
      eyes = [[0, -92, 13]];
    } else if (kind === 'fox') {
      P('M22 -16 Q76 -54 66 -132 Q94 -70 32 -6 Z M14 -22 Q44 -92 14 -156 Q62 -96 30 -14 Z M-22 -16 Q-76 -54 -66 -132 Q-94 -70 -32 -6 Z M-14 -22 Q-44 -92 -14 -156 Q-62 -96 -30 -14 Z', body);
      P('M-32 0 Q-42 -44 -26 -64 L-38 -110 L-12 -78 Q0 -82 12 -78 L38 -110 L26 -64 Q42 -44 32 0 Z', body);
      if (!shadow) P('M-14 -40 L0 -22 L14 -40 Q0 -34 -14 -40 Z', { fill: KK_LINE });
      eyes = [[-13, -56, 6], [13, -56, 6]];
    } else {
      P('M0 -200 V-120', Object.assign({ fill: 'none', stroke: shadow ? '#3a2a30' : KK_LINE, 'stroke-width': 2 }, line));
      P('M0 -118 C50 -118 54 -12 0 -10 C-54 -12 -50 -118 0 -118 Z', shadow ? body : Object.assign({ fill: '#c79a5c', stroke: KK_INK, 'stroke-width': 2.5 }, line));
      if (!shadow) {
        let ribs = '';
        for (let y = -100; y < -20; y += 14) { const w = 44 * Math.sqrt(1 - Math.pow((y + 64) / 58, 2)); ribs += `M${px(-w)} ${y} Q0 ${y + 6} ${px(w)} ${y} `; }
        P(ribs, Object.assign({ fill: 'none', stroke: '#7a5428', 'stroke-width': 1.4 }, line));
        P('M-28 -46 Q0 -16 26 -48 Q0 -34 -28 -46 Z', { fill: KK_SEAL });
      }
      P('M-26 -124 H26 V-112 H-26 Z M-26 -16 H26 V-4 H-26 Z', body);
      eyes = [[-10, -76, 11]];
    }
    const eyeG = svgEl('g', { opacity: shadow ? 0.7 : 1 }, inner);
    eyes.forEach(([x, y, r]) => {
      if (!shadow) svgEl('circle', { cx: x, cy: y, r: r * 2.8, fill: kkGlow(defs, '#ffd84a', [[0, 0.7], [0.5, 0.25], [1, 0]]) }, eyeG);
      svgEl('circle', { cx: x, cy: y, r, fill: shadow ? '#f2c45a' : '#ffe27a' }, eyeG);
      svgEl('circle', { cx: x, cy: y, r: r * 0.36, fill: KK_INK }, eyeG);
    });
    return { g, eyes: eyeG };
  }
  function kkNinja(parent, i, s, pose, shadow) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const line = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const suit = shadow ? { fill: '#3a2a26' } : Object.assign({ fill: KK_TEAM[i], stroke: KK_RIM[i], 'stroke-width': 2 }, line);
    const P = (d, a) => svgEl('path', Object.assign({ d }, a), inner);
    const sword = shadow ? suit : Object.assign({ fill: 'none', stroke: KK_INK, 'stroke-width': 3.5 }, line);
    if (pose === 'crouch') {
      P(shadow ? 'M-16 -28 L4 -74 L7 -73 L-13 -27 Z' : 'M-15 -28 L5 -74', sword);
      P('M4 -62 Q-12 -74 -26 -66 Q-12 -63 2 -56 Z M3 -59 Q-14 -54 -22 -45 Q-10 -53 2 -53 Z', suit);
      P('M-16 -44 C-8 -54 6 -52 10 -44 L14 -26 L22 -12 L24 0 H14 L10 -12 L0 -18 L-10 -2 L-22 -2 L-14 -20 Z', suit);
      P('M8 -42 L22 -22 L25 0 H19 L16 -18 L2 -34 Z M-10 -42 L-22 -30 L-18 -26 L-6 -36 Z', suit);
      P(kkDot(12, -56, 11), suit);
      if (!shadow) { P('M8 -60 H23 V-53 H8 Z', { fill: KK_PAPER }); P(kkDot(17, -56.5, 1.8), { fill: KK_INK }); P('M-14 -28 H12 V-23 H-14 Z', { fill: KK_INK, opacity: 0.55 }); }
    } else {
      P(shadow ? 'M-12 -49 L10 -93 L13 -91 L-9 -47 Z' : 'M-10 -50 L12 -92 M3 -79 L11 -75', sword);
      P('M-8 -78 Q-22 -88 -34 -80 Q-22 -79 -10 -73 Z M-9 -75 Q-22 -70 -30 -61 Q-19 -70 -10 -70 Z', suit);
      P('M-11 -60 C-14 -46 -12 -36 -11 -30 L-15 0 H-5 L0 -24 L5 0 H15 L11 -30 C12 -38 14 -48 11 -60 Z', suit);
      P('M-11 -58 L-20 -36 L-15 -33 L-7 -50 Z M11 -58 L21 -40 L16 -36 L7 -50 Z', suit);
      P(kkDot(0, -72, 12), suit);
      if (!shadow) { P('M-3 -77 H12 V-70 H-3 Z', { fill: KK_PAPER }); P(kkDot(6, -73.5, 1.8), { fill: KK_INK }); P('M-12 -35 H12 V-30 H-12 Z', { fill: KK_INK, opacity: 0.55 }); }
    }
    return g;
  }
  // the key's shuriken, radius 1: four blades in violet with the darker half of each, a blue edge and the ring
  function kkShuriken(parent) {
    const g = svgEl('g', {}, parent), pts = kkStar4(0, 0, 1, 0.29);
    svgEl('path', { d: kkPoly(pts), fill: '#7d68a6', stroke: KK_ACCENT, 'stroke-width': 2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
    let d = '';
    for (let k = 0; k < 4; k++) d += kkPoly([[0, 0], pts[k * 2], pts[k * 2 + 1]]) + ' ';
    svgEl('path', { d, fill: '#4a3a68' }, g);
    svgEl('circle', { r: 0.13, fill: KK_INK, stroke: '#cfe6ff', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' }, g);
    return g;
  }
  function kkSealMark(parent, S, rnd) {
    const g = svgEl('g', {}, parent), h = S / 2, b = S * 0.08;
    svgEl('path', { d: `M${px(-h)} ${px(-h)} H${px(h)} V${px(h)} H${px(-h)} Z M${px(-h + b)} ${px(-h + b)} V${px(h - b)} H${px(h - b)} V${px(-h + b)} Z`, fill: KK_SEAL, 'fill-rule': 'evenodd' }, g);
    svgEl('path', { d: kkPoly(kkStar4(0, 0, S * 0.3, S * 0.09)), fill: KK_SEAL }, g);
    let hooks = '';
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const x = sx * h * 0.62, y = sy * h * 0.62, l = S * 0.13; hooks += `M${px(x)} ${px(y - sy * l)} V${px(y)} H${px(x - sx * l)} `; });
    svgEl('path', { d: hooks, fill: 'none', stroke: KK_SEAL, 'stroke-width': px(S * 0.055), 'stroke-linecap': 'square' }, g);
    let fl = '';
    for (let k = 0; k < 9; k++) fl += kkDot((rnd() - 0.5) * S * 0.95, (rnd() - 0.5) * S * 0.95, S * (0.01 + rnd() * 0.02)) + ' ';
    svgEl('path', { d: fl, fill: KK_PAPER, opacity: 0.8 }, g);
    return g;
  }
  function kkKite(parent, defs, W) {
    const g = svgEl('g', {}, parent), H = W * 1.3, w = W / 2, h = H / 2;
    svgEl('rect', { x: px(-w), y: px(-h), width: px(W), height: px(H), fill: kkLinear(defs, [[0, '#f6ecd4'], [1, '#e2d1ac']], 0, 0, 1, 1), stroke: KK_INK, 'stroke-width': 2.5 }, g);
    svgEl('circle', { cx: 0, cy: px(-H * 0.06), r: px(W * 0.34), fill: KK_SEAL }, g);
    svgEl('path', { d: `M${px(-w)} ${px(-H * 0.12)} Q0 ${px(-H * 0.2)} ${px(w)} ${px(-H * 0.12)} V${px(H * 0.06)} Q0 ${px(-H * 0.02)} ${px(-w)} ${px(H * 0.06)} Z`, fill: KK_INK }, g);
    svgEl('path', { d: `M${px(-W * 0.3)} ${px(-H * 0.06)} Q${px(-W * 0.17)} ${px(-H * 0.12)} ${px(-W * 0.06)} ${px(-H * 0.05)} Q${px(-W * 0.18)} ${px(-H * 0.02)} ${px(-W * 0.3)} ${px(-H * 0.06)} Z M${px(W * 0.3)} ${px(-H * 0.06)} Q${px(W * 0.17)} ${px(-H * 0.12)} ${px(W * 0.06)} ${px(-H * 0.05)} Q${px(W * 0.18)} ${px(-H * 0.02)} ${px(W * 0.3)} ${px(-H * 0.06)} Z`, fill: '#fff6dc' }, g);
    svgEl('path', { d: `M${px(-w)} ${px(h * 0.55)} Q0 ${px(h * 0.4)} ${px(w)} ${px(h * 0.55)}`, fill: 'none', stroke: KK_INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: `M${px(-w)} ${px(-h)} L${px(w)} ${px(h)} M${px(w)} ${px(-h)} L${px(-w)} ${px(h)} M0 ${px(-h)} V${px(h)}`, fill: 'none', stroke: '#8a6a3a', 'stroke-width': 1.6, opacity: 0.5 }, g);
    return { g, H };
  }
  const px=n=>n.toFixed(2);
  function wash(c,X,Y,a,col=paper){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  function splat(c,x,y,u,col,r=233){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u;
    const q=1-(1-u)**3;
    for(let i=0;i<66;i++){
      const a=i*2.4,l=r*q*(0.16+noise(i));
      const p=polar(x,y,a,l);
      line(c,[polar(x,y,a,l*(i%3?0.72:0.95)),p],col,1+8*noise(i+5));
      disc(c,...p,noise(i+4)*12,col);
    }
    c.restore();
  }
  function slash(c,a,b,u,col,w=26){
    if(u<=0||u>=1)return;
    const pts=Array.from({length:21},(_,i)=>mix(a,b,lerp(rise(u,0.3,1),rise(u,0,0.54),i/20)));
    ribbon(c,pts,w*1.42,ink,1);ribbon(c,pts,w,col,1);ribbon(c,pts,4,moon,1);
    splat(c,...pts[20],u,col,128);
  }
  function rollers(c,X,Y,q){
    for(const d of sides){
      const x=d*(X+86)*q;
      pose(c,x,0);c.scale(d,1);
      box(c,-37,-Y,74,2*Y,fade(c,-37,0,37,0,'#77472d',paper,moon,'#b88753','#573026'));
      for(const e of sides){
        const y=e*(Y-68);
        box(c,-43,y-35,86,70,fade(c,-43,0,43,0,ink,'#ad322d','#411321'));
        for(const h of [-34,18])box(c,-44,y+h,88,10,gold);
      }
      c.restore();
    }
  }
  function scrollClip(c,X,Y,q){
    c.save();c.beginPath();c.rect(-X*q,-Y,2*X*q,2*Y);c.clip();
  }
  function keep(c,x,y,s,paint){
    pose(c,x,y,s);
    const roof=paint?ink:'#292953';
    for(let j=0;j<5;j++){
      const w=211-j*32,h=-j*74;
      box(c,-w,h-72,2*w,77,paint?'#ceb58f':'#907ca4');
      for(let k=-w+16;k<w-12;k+=32){
        box(c,k,h-56,21,34,ink);
        box(c,k+3,h-53,13,26,paint?ink:gold);
        box(c,k+9,h-53,2,26,ink);
      }
      pose(c,0,h-69,w/194);
      path(c,'M-257 -37 Q-140 9 0 -98 Q140 9 257 -37 Q197 14 0 16 Q-197 14 -257 -37Z',roof,ink,5);
      path(c,'M-242 -27 Q-104 12 0 -90 Q104 12 242 -27',null,paint?paper:blue,4);
      for(let i=-10;i<=10;i++)line(c,[[i*16,-61+abs(i)*4],[i*21,7-abs(i)*2]],'#9589a7',2);
      c.restore();
    }
    line(c,[[0,-407],[0,-461]],ink,7);
    c.restore();
  }
  // Paper wards flutter edge-on. The depth of each sheet controls both
  // its speed and its projected size as it comes towards the viewer.
  function wards(c,X,Y,t,q){
    if(!q)return;
    c.save();c.globalAlpha*=q;
    for(let i=0;i<51;i++){
      const f=frac(noise(i)+t*(0.11+0.11*noise(i+9)));
      const r=180+f*f*hypot(X,Y),a=i*2.4+t*0.27+sin(i+t)*0.23;
      pose(c,...polar(0,0,a,r),0.14+1.18*f*f,a+t*1.51);
      c.scale(cos(t*4+i),1);
      box(c,-10,-23,20,46,paper);
      box(c,-7,-19,14,13,red);
      path(c,'M-6 -1 L5 3 L-5 9 L6 14 M0 0 V19',null,ink,2);
      c.restore();
    }
    c.restore();
  }
  function mist(c,X,Y,t){
    for(let j=0;j<77;j++){
      const z=noise(j+25),x=X*(frac(noise(j)+t*(0.011+z*0.078))*2-1);
      const y=Y*(noise(j+14)*2-1)+47*sin(t*2+j);
      disc(c,x,y,0.8+z*2,moon);
      if(j%4===0)glow(c,x,y,21,blue);
    }
  }
  function sky(c,X,Y,t,paint=false){
    box(c,-X,-Y,2*X,2*Y,paint?paper:fade(c,0,-Y,0,Y,ink,'#38245c','#8d67a1','#dda38e'));
    const mx=174+39*sin(t*0.23),my=-0.56*Y;
    glow(c,mx,my,321,paint?gold:'#ffc2eb',0.68);disc(c,mx,my,134,paint?red:moon);
    for(let l=0;l<3;l++){
      const off=46*sin(t*(0.13+l*0.09));
      const col=paint?['#b89d88','#958073','#574654'][l]:['#71507d','#44345d','#242345'][l];
      for(let i=-7;i<=7;i++){
        const x=i*X/5+off,base=74+l*130,h=125+noise(i+17*l)*374;
        poly(c,[[x-305,base],[x-65,base-h*0.77],[x,base-h],[x+44,base-h*0.88],[x+244,base]],col);
        for(let j=0;j<6;j++)line(c,[[x+j*7,base-h+j*12],[x+12+j*23,base-h*0.46],[x+j*39,base]],'#fff4e332',4);
      }
      for(let i=0;i<7;i++){
        const x=(frac(i/7+t*0.015+l*0.43)-0.5)*(2*X+384);
        pose(c,x,l*130+16*sin(i+t),1.55);c.scale(1,0.22);
        cloud(c,0,0,1,paint?paper:'#bb89ab',col);c.restore();
      }
    }
    keep(c,-126+52*cos(t*0.42),107,0.87,paint);
    if(!paint)mist(c,X,Y,t);
    if(paint){
      for(let i=0;i<720;i++){
        const x=X*(noise(i)*2-1),y=Y*(noise(i+308)*2-1);
        line(c,[[x,y],[x+13,y+1]],'#53281821',2);
      }
      for(let i=-6;i<=6;i++){
        const x=i*X/5,h=205+noise(i+37)*110;
        box(c,x-130,h,260,Y,ink);
        poly(c,[[x-169,h],[x,h-116],[x+169,h]],ink);
        for(let k=-4;k<5;k++)box(c,x+k*21,h+13,11,41,paper);
      }
    }
  }
  // Hinges run along each gutter. Turning the street up on both sides
  // folds the houses, windows and roof ridges together as one sheet.
  function town(c,X,Y,t,travel,roll,fold,alt,collapse=0){
    sky(c,X,Y,t);
    const P=aim([(1-fold)*74*sin(t*0.78),241+alt,-240],[0,158+alt*0.33,609],0,{f:567});
    pose(c,0,23,1,roll);
    const far=hypot(X,Y);
    // Beyond the lifted eaves the world falls away into low cloud.
    for(const d of sides)face(c,P,[[d*177,-73,-222],[d*3000,-73,-222],[d*3000,-73,4010],[d*177,-73,4010]],'#29213f');
    face(c,P,[[-177,0,-225],[177,0,-225],[177,0,4010],[-177,0,4010]],'#352743');
    for(let j=12;j>=0;j--){
      const z=(j-frac(travel))*293,id=j+floor(travel);
      seg(c,P,[-177,1,z],[177,1,z],'#965c76',3);
      for(const d of sides){
        const angle=fold*PI*0.41;
        const pt=(x,y,dz)=>[d*(177+x*cos(angle)-y*sin(angle)),x*sin(angle)+y*cos(angle),z+dz];
        const h=(83+noise(id+d*77)*119)*(1-collapse)*(1-0.53*fold);
        const tile=(pts,col,edge=ink)=>face(c,P,pts.map(v=>pt(...v)),col,edge,1.8);
        tile([[0,0,0],[0,h,0],[380,h,0],[380,0,0]],'#352343');
        tile([[0,0,0],[0,h,0],[0,h,282],[0,0,282]],j%2?'#674469':'#513b59');
        for(let i=0;i<7;i++){
          const a=14+i*36;
          tile([[-1,0.27*h,a],[-1,0.83*h,a],[-1,0.83*h,a+29],[-1,0.27*h,a+29]],i%3?gold:'#ec815b');
          seg(c,P,pt(-2,h*0.57,a),pt(-2,h*0.57,a+29),ink,2);
        }
        const ridge=h+81*(1-collapse)*(1-0.55*fold);
        tile([[-29,h,0],[142,ridge,0],[381,h,0]],'#cea2a0');
        tile([[142,ridge,-13],[-33,h,-13],[-33,h,295],[142,ridge,295]],'#303459');
        for(let k=0;k<=15;k++)seg(c,P,pt(-33,h+3,k*19),pt(142,ridge+3,k*19),'#707aa1',2);
        seg(c,P,pt(-33,h,-13),pt(-33,h,295),blue,3);
        if(j<6){
          for(let k=1;k<5;k++)seg(c,P,pt(-33+35*k,h+(ridge-h)*k/5,-13),pt(-33+35*k,h+(ridge-h)*k/5,295),ink,2);
          // Shop curtains, each with a cut-paper family crest.
          tile([[-5,h,15],[-5,h,110],[-5,h*0.61,110],[-5,h*0.61,15]],id%2?'#943444':'#524487');
          seg(c,P,pt(-6,h*0.65,17),pt(-6,h*0.65,108),paper,2);
          for(let k=0;k<3;k++)seg(c,P,pt(-6,h*0.71,30+k*26),pt(-6,h*0.93,30+k*26),gold,3);
        }
        if(j%2===0){
          const lamp=P.proj(pt(-21,h*0.8,28));
          if(lamp&&abs(lamp[0])<far){
            const [x,y,z]=lamp,r=7450/z;
            glow(c,x,y,4*r,red);disc(c,x,y,r,red);disc(c,x,y,0.49*r,paper);
          }
        }
      }
    }
    c.restore();
  }
  function cast(sc,amount=4){
    const g=sc.vector(),defs=svgEl('defs',{},g);
    const monsters=Array.from({length:amount},(_,i)=>kkYokai(g,defs,kinds[i%4],1,false));
    return {monsters,defs};
  }
  function seal(sc){
    let n=1;
    return kkSealMark(sc.vector(),142,()=>noise(n++));
  }
  function log(c,x,y,a){
    pose(c,x,y,1,a);
    box(c,-32,-81,64,152,fade(c,-32,0,32,0,'#552f29','#c39255','#6d3627'));
    for(let j=-2;j<=2;j++)line(c,[[j*12,-74],[j*12+3,63]],'#563525',2);
    for(let j=-1;j<=1;j++)box(c,-34,21*j-9,68,10,paper);
    c.scale(1,0.42);disc(c,0,-183,32,gold);ring(c,0,-183,21,ink,3);c.restore();
  }
  function claw(c,X,Y,d,q,t){
    pose(c,d*(X-(X-225)*q),-Y*0.14,1);c.scale(d,1);
    path(c,'M-16 -178 L1100 -313 L1100 202 L-30 146Z',ink,'#ad71cf',6);
    for(let j=0;j<4;j++){
      pose(c,21,j*78-122,1,0.33-j*0.22+sin(t*6+j)*0.09);
      path(c,'M101 -33 L-48 -34 Q-135 -24 -88 90 L-51 39 L102 26Z',fade(c,-75,-37,-75,43,'#a56baf','#5f285c',ink),ink,6);
      path(c,'M-91 30 L-53 36 L-87 96Z',moon,ink,3);c.restore();
    }
    c.restore();
  }
  async function charge({rotor}){
    const sc=theatre(),{X,Y,k,place,vector,shoot}=sc,r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*124/545)/k-Y];
    const {monsters}=cast(sc);
    const key=vector(root.SentaiKeys.renderKey('kakuranger','after'),-120,-124,240,545);
    const shadows=five.map(i=>kkNinja(vector(),i,1,'crouch',true));
    const team=five.map(i=>kkNinja(vector(),i,1,'stand',false));
    const blade=kkShuriken(vector()),stamp=seal(sc);
    await shoot(48000,(b,c,t)=>{
      const open=rise(t,0.6,5.3),enter=rise(t,0,3),depth=rise(t,5.8,10.2);
      scrollClip(b,X,Y,open);
      sky(b,X,Y,t,true);
      if(depth){
        b.save();b.globalAlpha*=depth;
        town(b,X,Y,t,ramp(t,6,11)*0.77,0.1*sin(t),0,56);
        b.restore();
      }
      b.restore();
      if(open>0&&open<1)rollers(b,X,Y,open);
      const screen=gate(t,10,12.4,21.5,24);
      if(screen)for(const d of sides){
        pose(b,d*(1-screen)*X,0);b.scale(d,1);
        box(b,0,-Y,X,2*Y,fade(b,0,-Y,0,Y,'#975151',moon,'#e5ad65'));
        for(let j=0;j<=6;j++)box(b,j*X/6,-Y,j?6:16,2*Y,'#673828');
        for(let j=-7;j<8;j++)box(b,0,j*Y/7,X,6,'#673828');
        b.restore();
      }
      puffs(c,0,0,530,phase(t,9.4,12.6),16);
      const grab=gate(t,26,31,36.5,39),turn=rise(t,41,44.4);
      for(const i of five){
        const d=i%2?-1:1,u=t-11-i*1.77;
        const run=phase(u,0,3.2),hop=sin(run*PI);
        const x=d*lerp(-X-141,X+141,run),y=217-275*hop;
        const dash=gate(u,0.26,0.72,2.3,3.1);
        if(dash){
          glow(b,x,y-75,313,gold,dash);
          for(let k=0;k<17;k++){
            const yy=y-166+noise(k)*173;
            line(b,[[x,yy],[x-d*noise(k+13)*323,yy+21]],'#4f1b2748',1+noise(k)*5);
          }
        }
        const fake=gate(u,1.28,1.47,2,2.24);
        place(shadows[i],x,y,3.47,tau*rise(run,0.12,0.46),screen*(1-fake));
        if(fake){
          c.save();c.globalAlpha*=fake;log(c,0,-96+337*phase(u,1.47,2.37),u*6);c.restore();
        }
        puffs(c,-d*81,-151,149,phase(u,1.3,2.07),i);
        slash(c,[-d*451,-362],[d*403,157],phase(u,1.43,2.13),KK_GLOW[i]);
        const j=KK_ROW.indexOf(i)-2,v=phase(t,21+i*0.54,23.3+i*0.54);
        const f=gate(t,21+i*0.54,22+i*0.54,30+i*0.3,31+i*0.3);
        const end=[j*166,357-abs(j)*31];
        slash(c,[0,-101],end,phase(t,21+i*0.54,24+i*0.54),KK_TEAM[i],58);
        place(team[i],end[0]*v,lerp(-78,end[1],v)-162*sin(v*PI),1.79,v*tau,f);
        puffs(c,...end,132,phase(t,30+i*0.3,31.6+i*0.3),i);
      }
      monsters.forEach(({g},i)=>{
        const d=i%2?1:-1;
        const edge=gate(t,12+i*1.7,14+i*1.7,24.5+i,26+i);
        const big=i===0?grab:0;
        const dodge=gate(t,13+i*1.77,13.28+i*1.77,13.53+i*1.77,14+i*1.77);
        place(g,d*(329+54*dodge)*(1-big),lerp((i<2?44:312)+27*sin(t*6+i)-135*dodge,106,big),1.76+3.67*big,0.14*sin(t*3+i)+dodge*d*0.71,max(edge,big));
      });
      const [x,y]=mix(start,[0,-74+128*grab],enter);
      const z=lerp(r.width/240/k,0.83+0.27*turn,enter);
      place(key,x,y,z,turn*PI/2,1-gate(t,9.8,11,21,23));
      if(grab)for(const d of sides){
        claw(c,X,Y,d,grab,t);
        const pts=Array.from({length:25},(_,j)=>[d*(X-(X-237)*grab+noise(j)*46),Y*(j/12-1)]);
        line(c,pts,paper,17*grab);line(c,pts,ink,9*grab);
      }
      wards(c,X,Y,t,gate(t,24,29,36,39));
      const attack=gate(t,31,32.6,37,39.8);
      const at=u=>[386*sin((u-31)*2.9)*attack,y+245*sin((u-31)*5.8)*attack];
      if(attack)ribbon(c,Array.from({length:29},(_,j)=>at(t-0.35+j/80)),18,blue,1);
      place(blade,...at(t),attack*108,t*14,attack);
      for(const d of sides){
        const u=phase(t,34.3+d*0.72,35.3+d*0.72);
        slash(c,[d*432,-381],[d*64,284],u,blue,41);
        splat(c,d*225,-95,u,ink,405);
      }
      for(const d of sides){
        const u=phase(t,36.1,38.6);
        if(u>0&&u<1)for(let j=0;j<25;j++){
          const x=d*(181+u*782*noise(j)),y=Y*(noise(j+8)*2-1)+u*u*356;
          pose(c,x,y,1-u,j+u*11);
          poly(c,[[-26,-47],[37,-15],[29,27],[-51,42]],j%3?paper:ink,red,2);c.restore();
        }
      }
      const mark=gate(t,39,40,41,42);
      place(stamp,0,-74,0.72+3*(1-rise(t,39,40.4)),0.14,mark);
      splat(c,0,-74,phase(t,40.3,42),red,358);
      for(let j=0;j<8;j++)puffs(c,...polar(0,-65,j*PI/4,196),416,phase(t,44+j*0.14,47.8),j,'#cab9e7');
      wash(c,X,Y,rise(t,46,48));
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const p=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:paper},p);
      p.animate([{opacity:1},{opacity:1,offset:0.6},{opacity:0}],{duration:980}).finished.then(()=>p.remove(),()=>p.remove());
    }
  }
  function boots(sc){
    const pair=sides.map(d=>{
      const g=sc.vector(root.SentaiRobot.render([15],{cradle:false}),-41,-30,82,60);
      g.firstElementChild.setAttribute('viewBox',(159+42*d)+' 479 82 60');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>sc.place(pair[d<0?0:1],...args);
  }
  function umbrella(c,x,y,s,a){
    pose(c,x,y,s,a);
    for(let j=0;j<12;j++){
      const v=j*PI/6;
      poly(c,[[0,0],polar(0,0,v,61),polar(0,0,v+PI/6,61)],j%2?red:'#992154',ink,2);
    }
    ring(c,0,0,48,paper,3);disc(c,0,0,22,moon);disc(c,7,0,12,ink);disc(c,12,-4,4,moon);
    c.restore();
  }
  function brush(c,x,y,a){
    pose(c,x,y,1,a);
    box(c,-23,-1292,46,1195,fade(c,-23,0,23,0,ink,'#dc6d45','#8e231e',ink));
    for(let i=0;i<3;i++)box(c,-25,-142+i*16,50,8,gold);
    path(c,'M-22 -98 Q-57 -48 0 0 Q13 -42 27 -62 L22 -98Z',fade(c,0,-95,0,-15,paper,'#503b42',ink),ink,4);
    c.restore();
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot,place,vector}=sc;
    for(const p of pieces)p.style.visibility='hidden';
    const blade=kkShuriken(vector()),kite=kkKite(vector(),svgEl('defs',{},vector()),380);
    const boot=boots(sc);
    const job=shoot(duration,(b,c,t)=>{
      const fold=gate(t,8,15,19,24),swarm=gate(t,19,23,32,36);
      const roll=PI*rise(t,9.4,14.7)+PI*rise(t,16.6,20.4)+0.16*sin(t*1.7);
      const flight=gate(t,29,33,40,44);
      const travel=1.35*t+2*ramp(t,5,9)-2.87*ramp(t,16,21);
      town(b,X,Y,t,travel,roll,fold,55+flight*557,rise(t,41,49));
      wards(c,X,Y,t,gate(t,6,10,17,22)+gate(t,35,40,48,51));
      const step=t*2.36,run=1-rise(t,9,12);
      const ride=gate(t,9,12,18.5,22.8);
      const mid=[212*sin(t*1.71),-64+137*cos(t*1.9)];
      place(blade,mid[0],mid[1]+91,218*ride,t*9,ride);
      for(let j=0;j<7&&run;j++){
        const v=(j+frac(step))/7,d=(floor(step)-j)%2?1:-1;
        pose(b,d*(155+v*212),118+v*366,1+v,d*0.2);b.globalAlpha*=run*(1-v);
        box(b,-21,-29,42,36,blue);box(b,-17,13,34,18,blue);b.restore();
      }
      if(swarm){
        for(let i=0;i<202;i++){
          const q=frac(noise(i)+t*(0.12+noise(i+42)*0.11));
          const a=i*2.4+t*(0.5+q),r=97+q*q*hypot(X,Y);
          const [x,y]=polar(0,0,a,r);
          if(abs(x)>X+113||abs(y)>Y+113)continue;
          umbrella(q>0.87?c:b,x,y,(0.11+q*q*1.32)*swarm,a+t*4);
        }
      }
      const kx=223*sin(t*1.74),ky=78*cos(t*2)-53,bank=0.61*sin(t*1.74);
      if(flight){
        for(const d of sides){
          const tail=Array.from({length:38},(_,j)=>[kx+d*125+78*sin(j*0.24-t*5),ky+172+j*15]);
          ribbon(b,tail,21,d>0?red:paper,flight);
        }
      }
      place(kite.g,kx,ky,flight,bank,flight);
      const route=v=>[sin(v*PI*3)*328,(1-2*v)*Y];
      const escape=rise(t,40,43),u=phase(t,41,51.4);
      if(escape){
        const pts=Array.from({length:91},(_,j)=>route(j/90*u));
        ribbon(b,pts,104,ink,escape);ribbon(b,pts,9,paper,escape);
        brush(c,...route(u),0.63*cos(u*PI*3));
        splat(c,...route(u),frac(t*2),ink,144);
      }
      for(const d of sides){
        const stride=sin(step*PI)*d;
        let p=[d*(147+55*sin(t*4)),93-194*max(0,stride)+53*sin(t*3)];
        p=mix(p,[mid[0]+d*84,mid[1]],ride);
        p=mix(p,polar(0,0,t*3+(d<0?PI:0),175),swarm);
        p=mix(p,[kx+d*81*cos(bank),ky+d*81*sin(bank)],flight);
        p=mix(p,mix([d*81,0],route(max(0,u-0.081)),rise(t,42,44)),escape);
        p[0]+=d*86*escape;
        const q=frac(step/2+(d<0?0:0.5));
        if(t<10)puffs(c,p[0],118,112,q,d+2);
        glow(b,...p,147,blue,0.84);
        if(t>21&&t<31){
          const pts=Array.from({length:28},(_,j)=>polar(0,0,t*3+(d<0?PI:0)+(j-27)*0.06,175));
          ribbon(b,pts,16,d>0?red:blue,swarm);
        }
        boot(d,...p,1.76+0.31*cos(t*2+d),bank*flight+d*tau*(rise(t,7,10)+rise(t,23,26)+rise(t,38,41)));
      }
      wash(c,X,Y,1-rise(t,0,1.4)+rise(t,50,52));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  function roof(c,X,Y,y){
    box(c,-X,y,2*X,Y,fade(c,0,y,0,Y,'#766695','#352d59',ink));
    for(let j=0;j<12;j++){
      const h=y+(Y-y)*(j/12)**1.4;
      line(c,[[-X,h],[X,h]],ink,5);
      line(c,[[-X,h+4],[X,h+4]],'#ba9cbd',2);
    }
    for(let i=-22;i<=22;i++){
      const a=[i*52,y],b=[i*155,Y];
      line(c,[a,b],ink,16);line(c,[a,b],'#746d95',8);
    }
    box(c,-X,y-12,2*X,21,ink);box(c,-X,y-9,2*X,4,blue);
  }
  function trap(c,t,q){
    if(!q)return;
    pose(c,0,107,q,t*0.31);
    for(const d of sides){
      ring(c,0,0,343+d*12,red,9);
      ring(c,0,0,343+d*23,paper,3);
    }
    for(let i=0;i<32;i++){
      pose(c,0,0,1,i*tau/32);
      path(c,'M-16 -319 H15 L-14 -299 H11 L0 -276',null,i%2?paper:gold,5);
      c.restore();
    }
    poly(c,kkStar4(0,0,268,78),'#d8222544',red,9);
    c.restore();
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const body=vector(root.SentaiRobot.render(14),-200,-509,400,560);
    const {monsters}=cast(sc,40);
    const team=five.map(i=>kkNinja(vector(),i,1,'crouch',false));
    const boot=boots(sc),stamp=seal(sc);
    const print=five.map(i=>kkNinja(vector(),i,1,'crouch',true));
    const signature=seal(sc);
    await shoot(49000,(b,c,t)=>{
      const end=1-rise(t,46,49),flat=rise(t,37.8,41.6);
      const arrival=rise(t,0,5),shut=rise(t,43,48.6),restore=rise(t,41,46.5);
      const trapTime=gate(t,17,22,27,30),lock=rise(t,26.8,28.15);
      const shake=sin(t*78)*gate(t,28,28.15,28.22,29.4)*23;
      b.globalAlpha=c.globalAlpha=end;
      scrollClip(b,X,Y,1-shut);
      if(flat<1){
        town(b,X,Y,t,0.44*t,0.08*sin(t),0,164);
        roof(b,X,Y,249+Y*(1-arrival)+shake);
      }
      // Reveal the original ink landscape behind the irregular brush edge.
      const edge=lerp(-X-126,X+126,flat);
      if(flat){
        b.save();b.beginPath();b.moveTo(-X,-Y);
        for(let i=0;i<=86;i++)b.lineTo(edge+noise(i)*71,Y*(i/43-1));
        b.lineTo(-X,Y);b.closePath();b.clip();sky(b,X,Y,0,true);b.restore();
      }
      b.restore();
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(201+(1-arrival)*Y+shake,(m.f+509*m.d)/k-Y,restore);
      const z=lerp(1.22,m.a/k,restore);
      const visible=1-rise(t,37.2,37.66);
      // One last substitution before the ink reaches the centre.
      for(let j=0;j<6;j++){
        const u=phase(t,36.7+j*0.081,38.66+j*0.093);
        puffs(c,45*sin(j*3),201-j*93,212,u,j+18,'#d2c8df');
      }
      if(t>37.4&&t<39){
        pose(c,0,114+41*sin(t*6),1.47);
        c.globalAlpha*=gate(t,37.4,37.74,38.43,38.95);
        log(c,0,0,0.22*sin(t*8));c.restore();
      }
      place(body,x,y,z,0,arrival*visible);
      wards(c,X,Y,t,gate(t,13,18,26,28));
      const capture=rise(t,20,26);
      monsters.forEach(({g,eyes},i)=>{
        const row=floor(i/10),d=row%2?1:-1;
        const u=frac((i%10)/10+t*(0.052+row*0.014));
        const size=0.58+row*0.25;
        const px=d*(2*u-1)*(X+177);
        const py=8+row*118-43*abs(sin(t*5+i))+121*gate(t,6,10,16,20);
        const coil=polar(0,107,i*2.4+t*3,296*(1-capture));
        const p=mix([px,py],coil,rise(t,17+row,21+row));
        const f=gate(t,1+row,3.1+row,24.2,26);
        place(g,...p,size*(1-0.85*capture),0.18*sin(t*5+i)+capture*tau,f);
        eyes.setAttribute('opacity',sin(t*3+i)>0.93?0.1:1);
      });
      trap(c,t,trapTime);
      for(const i of five){
        const d=KK_ROW.indexOf(i)-2;
        const u=t-6-1.78*i;
        const down=rise(u,0,1.2);
        const a=rise(t,15.7,17.4),f=gate(u,0,0.35,12-i*1.78,13.6-i*1.78);
        const p=mix([d*177,lerp(-Y-91,241,down)],polar(0,107,-PI/2+i*tau/5,318),a);
        place(team[i],...p,1.92,down*tau,f);
        puffs(c,...p,165,phase(u,1.12,2.16),i);
        slash(c,[p[0]-199,142],[p[0]+183,271],phase(u,1.27,2),KK_GLOW[i]);
        if(t>17&&t<21){
          const v=phase(t,17.8,21);
          pose(c,...p,1);c.globalAlpha*=gate(t,17.8,18.6,19.6,21);
          log(c,0,0,t*4);c.restore();puffs(c,...p,176,v,i);
        }
        if(t>29&&t<38){
          const at=v=>polar(0,51,v*1.8+i*tau/5,327+63*cos(v*4));
          const q=gate(t,29,31,35.7,38);
          ribbon(c,Array.from({length:31},(_,j)=>at(t-0.73+j*0.024)),24,KK_GLOW[i],q);
          const pt=at(t);
          poly(c,kkStar4(...pt,51*q,16*q),KK_TEAM[i],moon,2);
        }
      }
      for(const d of sides){
        const gx=lerp(d*(203+76*cos(t*1.48)),x+d*42*z,lock);
        const gy=lerp(125+66*sin(t*2+d)-262*sin(PI*rise(t,24.1,28.1)),y,lock);
        const size=lerp(1.96,z,lock);
        glow(b,gx,gy,111,blue,visible);
        boot(d,gx,gy,size,d*(0.17*sin(t*3)*(1-lock)+tau*rise(t,24,27)),visible);
        splat(c,gx,gy,phase(t,28.1,29.8),red,377);
        puffs(c,gx,gy+29,287,phase(t,28.08,30.3),d+3);
        if(t>28&&t<34)for(let j=0;j<5;j++){
          const u=phase(t,28+j*0.52,31+j*0.52);
          line(c,[[gx,gy+31],[gx+d*114*u,gy+69*u],[gx+d*90*u,gy+105*u],
            [gx+d*(183+j*108)*u,gy+(123+j*80)*u]],j%2?ink:red,11*sin(PI*u)+0.1);
        }
      }
      place(stamp,0,107,0.85+4*(1-rise(t,24,25.8)),0.15,gate(t,24,24.6,26.2,27.1));
      splat(c,0,107,phase(t,25.7,27.4),red,443);
      if(flat>0&&flat<1){
        brush(c,edge+42,Y-28,0.03);
        for(let j=0;j<32;j++)disc(c,edge+88*noise(j),Y*(2*noise(j+7)-1),3+noise(j)*13,ink);
      }
      // Each ninja remains on the page as a tiny printed silhouette.
      for(const i of five){
        const u=(i-2)*153;
        const a=rise(edge,u-51,u+41)*(1-rise(shut,0,0.41));
        place(print[i],u,136+24*sin(i*7),1.33,0,a);
      }
      place(signature,-318,-319,0.96+1.77*(1-rise(t,41.2,41.71)),-0.13,gate(t,41,41.5,42.45,43.37));
      splat(c,-318,-319,phase(t,41.64,42.29),red,108);
      if(shut)rollers(c,X,Y,1-shut);
      wash(c,X,Y,1-rise(t,0,1.42));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:52000,wake:false,trail,land};
  themes.kakuranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
