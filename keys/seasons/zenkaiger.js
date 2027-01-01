// Zenkaiger — The Day the Sky Turned. One crank, 45 worlds, one launch.
(function (root) {
  'use strict';
  const { themes, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyTurnKit.canvas;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, label, ease, frac, ring,
    rgba, light, deep, curve, ramp, cloud, puffs, ribbon, streaks, space, rig, soft } = K;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, ringOn, solid, blocks, inView } = space;
  const { figure, track, idle, cycle, depthOf, sym, flat, poses } = rig;
  const { bloom, aura, shafts, pool, wash, lightUp, swell, breathe, calm } = soft;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, sqrt, round } = Math;
  const white = '#ffffff', ink = '#07060c', night = '#0a0d1c', GOLD = '#E9B949', goldH = '#fff1b8', goldD = '#8a5e12';
  // The five, in the key's chamber order (Zenkaizer's white at the top, then clockwise). mark: their place on the key.
  const TEAM = [
    { id: 'white', g: '#eef1f8', h: '#ffffff', d: '#6e7891', mark: 2, trim: '#e23b3b' },
    { id: 'red', g: '#e23b3b', h: '#ffb9a8', d: '#62090f', mark: 0 },
    { id: 'yellow', g: '#f2c230', h: '#fff2b0', d: '#7a4e00', mark: 1 },
    { id: 'pink', g: '#f27ab3', h: '#ffd8ea', d: '#781645', mark: 3 },
    { id: 'blue', g: '#2f6fe0', h: '#c4dcff', d: '#0a2468', mark: 4 },
  ];
  const WHEEL = TEAM.map(T => T.g === '#eef1f8' ? '#ffffff' : T.g);
  const CHROME = ['#26303e', '#9cb0c6', '#f2f8ff'], BRASS = ['#4a3010', '#c8963a', '#ffe3a0'];
  const CANDY = [['#4a3a42', '#f2c6b4', '#fff2e6'], ['#304a44', '#a6dcc8', '#f0fff8'], ['#4a4436', '#f0e0b0', '#fffbe8'],
    ['#3c3854', '#c6bcec', '#f6f2ff'], ['#4a2e30', '#f29c8c', '#ffeae2'], ['#2e3c50', '#a4c4ec', '#f0f6ff']];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.restore(); } };
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const { pose: push, box: rect, path: silhouette, polar } = K;
  const series = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const enamel = (c,y,h,col) => fade(c,0,y,0,y+h,light(col,0.65),col,deep(col,0.48));
  const brass = (c,y,h) => fade(c,0,y,0,y+h,'#aa5316','#fff5bb','#edb749','#93471b','#ffcf6a');
  function glint(c,x,y,r,a=1,col=goldH){
    if(a<=0||r<=0)return;
    push(c,x,y,r);c.globalAlpha*=a;
    glow(c,0,0,1.9,col,0.55);
    silhouette(c,'M0 -1Q.04 -.04 1.65 0Q.04 .04 0 1Q-.04 .04 -1.65 0Q-.04 -.04 0 -1',col);
    c.restore();
  }
  function title(c,x,y,words,size,a=1){
    if(a<=0)return;
    c.save();c.globalAlpha*=a;c.translate(x,y);
    c.font='italic 1000 '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=size*0.16;c.strokeStyle=night;
    c.strokeText(words,0,3);c.fillStyle=brass(c,-0.55*size,1.1*size);c.fillText(words,0,0);
    c.restore();
  }
  // Small inset lamps and fasteners on the fixed parts around the moving wheels.
  function rimLights(c,x,y,r,t,a=1){
    c.save();c.globalAlpha*=a;
    for(let i=0;i<60;i++){
      const ang=i*tau/60,p=polar(x,y,ang,r),col=WHEEL[floor(i/12)];
      line(c,[p,polar(x,y,ang,r+(i%3?7:16))],rgba(col,0.78),4);
      if(i%3===0)glow(c,...p,23,col,0.26+0.18*cos(t*1.3-ang));
    }
    c.restore();
  }
  function fittings(c,x,y,w,h,col){
    const edge=9;
    const outline=[[x+edge,y],[x+w-edge,y],[x+w,y+edge],[x+w,y+h-edge],
      [x+w-edge,y+h],[x+edge,y+h],[x,y+h-edge],[x,y+edge]];
    poly(c,outline,enamel(c,y,h,col),night,4);
    line(c,outline.slice(0,3),rgba(white,0.61),2);
    for(const dx of [12,w-12])for(const dy of [12,h-12]){
      disc(c,x+dx,y+dy,4,night);disc(c,x+dx-1,y+dy-1,2.5,'#b7c5cd');
    }
  }
  function sweets(c,X,cy,t){
    const w=min(X*0.76,391);
    for(const d of [-1,1]){
      for(let j=0;j<5;j++){
        const px=d*(w*0.54+42+j*59), y=cy+61+7*cos(j+t);
        disc(c,px,y,23,'#3d1621');disc(c,px,y,20,enamel(c,y-22,43,WHEEL[j]));
        ring(c,px,y,16,'#fff1be98',2);disc(c,px-6,y-9,4,white);
      }
    }
    push(c,0,cy+65,w/340);
    silhouette(c,'M-185 0L-155 -42H155L185 0L155 42H-155Z',enamel(c,-42,84,'#b62448'),goldH,4);
    title(c,0,0,'COLORFUL',42);
    c.restore();
  }
  // The launch shaft slips down past the lens. Beams on the near side
  // break away first to leave an unobstructed sightline to the robot.
  function elevator(c,P,h,u){
    const exit=rise(u,1.3,4.1);
    if(exit>=1)return;
    c.save();c.globalAlpha*=1-exit;
    for(const d of [-1,1]){
      const x=d*793;
      for(let j=-1;j<10;j++){
        const y=j*356;
        const q=(dX,dY,z)=>[x+d*dX,y+dY,z];
        face(c,P,[q(-72,0,474),q(86,0,474),q(86,356,474),q(-72,356,474)],'#15253b','#69859d',4);
        for(const z of [467,-106]){
          seg(c,P,q(-69,0,z),q(-69,356,z),'#5b738e',19);
          seg(c,P,q(-70,0,z),q(-70,323,z),'#96e8ff',3);
          seg(c,P,q(-55,0,z),q(44,339,z),'#394b68',17);
        }
        seg(c,P,q(-79,10,460),q(-79,10,-110),'#de8d49',14);
        const p=P.proj(q(-73,32,453));
        if(p&&p[2]>80)glow(c,p[0],p[1],87,'#3dceff',0.73);
      }
    }
    for(let j=0;j<6;j++){
      const y=206+j*455;
      const col=y<h+550?'#64ffba':'#ffae4c';
      seg(c,P,[-721,y,663],[721,y,663],'#15223d',44);
      for(let i=-4;i<=4;i++)seg(c,P,[i*159-66,y,660],[i*159+66,y,660],col,6);
    }
    c.restore();
  }
  function booster(c,J,t,k){
    if(!J||!k)return;
    for(const name of ['footL','footR']){
      const pt=J[name];if(!pt)continue;
      const [x,y]=pt;
      const len=309*k;
      const pts=series(28,i=>[x+sin(t*7+i*0.29)*i*0.51,y+i*len/27]);
      ribbon(c,pts,34*k,'#31bbff',0.51);
      ribbon(c,pts,12*k,'#e5ffff',0.89);
      for(let j=0;j<5;j++){
        const u=frac(t*1.27+j/5);
        push(c,x,y+len*u,1);c.scale(1,0.24);
        ring(c,0,0,(17+59*u)*k,rgba('#88f6ff',0.51*(1-u)),4);
        c.restore();
      }
    }
  }
  function cloudBreak(c,X,Y,t,u){
    const a=gate(u,3.5,4.7,6.9,8);
    if(!a)return;
    for(const d of [-1,1]){
      for(let i=0;i<15;i++){
        const q=frac(noise(i+d*40)+u*(0.28+noise(i+9)*0.18));
        const x=d*(X*(0.64+noise(i)*0.5)+114*q);
        const y=Y*(q*3-1.5);
        const r=131+116*noise(i+13)+57*q;
        c.save();c.globalAlpha*=a*sin(PI*q);
        const fog=c.createRadialGradient(x,y,1,x,y,r);
        fog.addColorStop(0,'#a3bcf39a');fog.addColorStop(0.6,'#9786d958');fog.addColorStop(1,'#8c9cff00');
        disc(c,x,y,r,fog);c.restore();
      }
    }
    for(let i=0;i<71;i++){
      const v=frac(t*0.57+noise(i)),x=(noise(i+82)-0.5)*2*X;
      if(abs(x)<189)continue;
      const y=Y*(2.5*v-1.2);
      line(c,[[x,y],[x+5,y+32+v*140]],rgba(i%2?'#98ceff':white,0.36*a*sin(PI*v)),1.7);
    }
  }
  function panels(c,X,Y,t){
    const cols=Y>X?7:14,rows=42/cols;
    const step=min(X*1.8/cols,Y*1.32/(rows*1.87),147);
    const height=step*1.87,base=-0.06*Y;
    full(c,X,Y,fade(c,0,-Y,0,Y,'#080d23','#193452','#100e21'));
    shafts(c,-X*0.77,-Y,{t,angle:0.88,length:Y*3,a:0.31,width:310});
    for(const d of [-1,1]){
      shadedGear(c,d*X,Y*0.73,287,36,t*0.11*d,BRASS,{a:0.21,spokes:10});
    }
    const ids=[...LOG,'zenkaiger'];
    for(let i=0;i<42;i++){
      const row=floor(i/cols), x=(i%cols-(cols-1)/2)*step;
      const y=base+(row-(rows-1)/2)*height;
      const on=rise(t,0.06+i*0.043,0.58+i*0.043);
      const w=step*0.94,h=height*0.96;
      fittings(c,x-w/2,y-h/2,w,h,i===41?'#cc8924':'#3e5470');
      rect(c,x-w*0.43,y-h*0.44,w*0.86,h*0.88,fade(c,0,y-h/2,0,y+h/2,night,'#102237',ink));
      keySprite(c,x,y,h*0.83,ids[i],(1-on)*PI/2,on,on*0.4);
      const lamp=i===41?goldH:ERA_LIGHT[eraOf(i)];
      rect(c,x-w*0.26,y+h*0.424,w*0.52,4,on>0.65?lamp:night);
      if(i===41)glint(c,x+w*0.21,y-h*0.29,w*0.38,on);
    }
    const cap=rise(t,1.86,2.59);
    title(c,0,-Y*0.84,'41 PARTS   ·   42 KEYS',min(X*0.073,46),cap);
    title(c,0,Y*0.81,'LOG COMPLETE',min(X*0.103,72),cap);
    glint(c,lerp(-303,303,rise(t,2.5,4.4)),Y*0.81+22,46,cap);
  }
  // Brush lines and staking pins follow the moving wing, including the bank.
  function feathers(c,root,mid,tip,back,w,side){
    const p=xy=>[xy[0],xy[1]];
    const a=p(root),q=p(mid),end=p(tip),tail=p(back);
    for(const v of [0.24,0.48,0.72]){
      const start=curve(a,q,end,v);
      const to=mix(tail,end,v*0.94);
      line(c,[start,to],rgba(ink,0.41),w*0.67);
      line(c,[[start[0]+side*w,start[1]],to],rgba(white,0.41),w*0.31);
      disc(c,...mix(start,to,0.16),w*0.66,goldH);
    }
    line(c,[mix(a,tail,0.17),tail,mix(end,tail,0.21)],'#e2f4ffbd',max(1,w*0.43));
  }

  // A soft dip to dark across a cut (never to white).
  function dips(c, X, Y, t, cuts, col = night) {
    let a = 0;
    for (const k of cuts) a = max(a, gate(t, k - 0.45, k - 0.05, k + 0.05, k + 0.5));
    if (a > 0) full(c, X, Y, rgba(col, 0.94 * a));
  }

  // ================================== light and motion ==================================
  // A colour grade for one shot: a soft-light wash of the act's colour and a vignette, so each act has its own light.
  // a builds in with the shot (u) and then holds; nothing here pulses.
  function grade(c, X, Y, col, a = 0.2, vig = 0.4, mode = 'soft-light') {
    if (a > 0) { c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= min(1, a); c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.restore(); }
    if (vig > 0) {
      const r = hypot(X, Y), g = c.createRadialGradient(0, 0, r * 0.42, 0, 0, r * 1.08);
      g.addColorStop(0, rgba(ink, 0)); g.addColorStop(1, rgba(ink, vig)); c.fillStyle = g; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    }
  }
  function rim(c, x, y, r, col, a = 0.5) { if (r > 1 && a > 0) add(c, () => { glow(c, x, y, r, col, a); glow(c, x, y, r * 0.35, white, a * 0.4); }); }
  // Sparks thrown from (x, y): each one a short hot streak on its own arc under gravity, born at rate per second.
  function sparks(c, x, y, t, rate, n, seed, s = 1, col = '#ffc46a', a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    const up = o.up ?? 1, spread = o.spread ?? 2.2, dir = o.dir ?? -PI / 2;
    add(c, () => {
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const age = frac(t * rate / n + noise(seed + i * 1.7)), life = age * 0.8;
        const an = dir + (noise(seed + i + 50) - 0.5) * spread, sp = (150 + 300 * noise(seed + i + 90)) * s;
        const vx = cos(an) * sp, vy = sin(an) * sp * up, g = 980 * s;
        const px = x + vx * life, py = y + vy * life + 0.5 * g * life * life, dvy = vy + g * life;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * 0.03, py - dvy * 0.03);
        c.lineWidth = max(1, 2.2 * s * (1 - age * 0.5)); c.strokeStyle = rgba(tint(white, col, min(1, age * 1.6)), a * (1 - age)); c.stroke();
      }
    });
  }
  // Steam: soft puffs that rise from (x, y), swell and drift, a few at a time.
  function steam(c, x, y, t, s, n = 5, seed = 0, col = '#dfe8ee', a = 0.35, drift = 0.3) {
    if (a <= 0 || s <= 0) return;
    for (let k = 0; k < n; k++) {
      const ph = frac(t * 0.28 + k / n + noise(seed + k) * 0.3), wob = sin(t * 0.9 + k * 2 + seed);
      glow(c, x + (wob * 14 + drift * ph * 160) * s, y - ph * 240 * s, (30 + 110 * ph) * s, col, a * (1 - ph) * min(1, ph * 5));
    }
  }
  // Dust rolling out along the ground from (x, y): soft overlapping billows, lit on top, that spread and thin out.
  function dust(c, x, y, s, k, seed = 0, col = '#c8b8a8', a = 0.5) {
    if (k <= 0 || k >= 1 || s <= 0) return;
    for (let i = 0; i < 9; i++) {
      const sd = (noise(seed + i) - 0.5) * 2, dx = sd * (60 + 260 * ease(k)) * s, dy = -(10 + 50 * noise(seed + i + 3)) * s * ease(k), rr = (40 + 60 * k + 30 * noise(seed + i + 5)) * s;
      glow(c, x + dx, y + dy, rr, col, a * (1 - k) * 0.8); glow(c, x + dx - rr * 0.2, y + dy - rr * 0.25, rr * 0.55, light(col, 0.4), a * (1 - k) * 0.5);
    }
  }
  // A hanging cable from p to q (screen points) with a sag and a slow sway.
  function cable(c, p, q, sag, t, sway = 0, col = '#0c1014', w = 2, seed = 0) {
    const m = [(p[0] + q[0]) / 2 + sway * sin(t * 0.8 + seed), (p[1] + q[1]) / 2 + sag + sway * 0.3 * sin(t * 1.3 + seed)];
    c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.lineWidth = w; c.strokeStyle = col; c.stroke();
  }
  // ================================== gears ==================================
  // A gear outline (outer radius R, teeth, turned by rot) traced onto the current path, with a hub hole when hole > 0.
  function gearPath(c, x, y, R, teeth, rot, depth = 0.16, hole = 0) {
    const st = tau / teeth, ri = R * (1 - depth);
    for (let i = 0; i < teeth; i++) {
      const a = rot + i * st;
      const p = [[a - st * 0.29, ri], [a - st * 0.17, R], [a + st * 0.17, R], [a + st * 0.29, ri]];
      p.forEach(([an, r], j) => { const px = x + cos(an) * r, py = y + sin(an) * r; if (!i && !j) c.moveTo(px, py); else c.lineTo(px, py); });
    }
    c.closePath();
    if (hole > 0) { c.moveTo(x + R * hole, y); c.arc(x, y, R * hole, 0, tau, true); }
  }
  // A shaded metal gear: three-stop body lit from the upper left, a rim highlight, a dark groove, spoke windows and a
  // hub. col is a palette [deep, base, light] or a single colour. o: { face(c) draws inside the face (clipped), glowA,
  // spokes (count, 0 for a solid face), hub colour, a (alpha), blank (a dull, unturned gear) }.
  function shadedGear(c, x, y, R, teeth, rot, col, o = {}) {
    if (R < 0.8) return;
    const pal = Array.isArray(col) ? col : [deep(col, 0.55), col, light(col, 0.6)];
    const a = o.a ?? 1;
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    if (o.glowA > 0) add(c, () => glow(c, x, y, R * 1.9, o.glowCol || pal[2], o.glowA));
    // a little thickness: the back face, offset down and right
    if (R > 6) { c.beginPath(); gearPath(c, x + R * 0.05, y + R * 0.07, R, teeth, rot); c.fillStyle = deep(pal[0], 0.4); c.fill(); }
    c.beginPath(); gearPath(c, x, y, R, teeth, rot);
    const g = c.createRadialGradient(x - R * 0.42, y - R * 0.48, R * 0.05, x, y, R * 1.08);
    g.addColorStop(0, pal[2]); g.addColorStop(0.5, pal[1]); g.addColorStop(1, pal[0]);
    c.fillStyle = g; c.fill();
    if (R > 10) {
      c.lineWidth = max(0.8, R * 0.025); c.strokeStyle = rgba(deep(pal[0], 0.5), 0.9); c.stroke();
      // lit edge on the upper left teeth
      c.save(); c.clip(); c.lineWidth = max(1, R * 0.06); c.strokeStyle = rgba(white, 0.35);
      c.beginPath(); gearPath(c, x + R * 0.03, y + R * 0.04, R, teeth, rot); c.stroke(); c.restore();
      // the groove inside the teeth and the face
      c.beginPath(); c.arc(x, y, R * 0.74, 0, tau); c.lineWidth = R * 0.05; c.strokeStyle = rgba(pal[0], 0.7); c.stroke();
      c.beginPath(); c.arc(x, y, R * 0.7, PI * 1.05, PI * 1.6); c.lineWidth = R * 0.02; c.strokeStyle = rgba(white, 0.4); c.stroke();
      if (R > 34 && !o.face) {
        // brushed face: faint concentric rings and a sheen that turns with the gear
        c.save(); c.globalAlpha *= 0.35;
        for (let k = 3; k < 7; k++) { c.beginPath(); c.arc(x, y, R * k * 0.1, 0, tau); c.lineWidth = 0.8; c.strokeStyle = rgba(k % 2 ? white : pal[0], 0.5); c.stroke(); }
        c.restore();
        c.save(); c.beginPath(); c.arc(x, y, R * 0.68, 0, tau); c.clip();
        c.fillStyle = fade(c, x + cos(rot) * R, y + sin(rot) * R, x - cos(rot) * R, y - sin(rot) * R, rgba(white, 0), rgba(white, 0.18), rgba(white, 0));
        c.fillRect(x - R, y - R, R * 2, R * 2); c.restore();
      }
    }
    if (o.face) {
      c.save(); c.beginPath(); c.arc(x, y, R * 0.7, 0, tau); c.clip();
      try { o.face(c, R * 0.7); } finally { c.restore(); }
      c.beginPath(); c.arc(x, y, R * 0.7, 0, tau); c.lineWidth = max(1, R * 0.05); c.strokeStyle = fade(c, x, y - R, x, y + R, pal[2], pal[1], pal[0]); c.stroke();
    } else if (R > 8) {
      const sp = o.spokes ?? 5;
      for (let i = 0; i < sp; i++) {
        const an = rot + (i + 0.5) * tau / sp, px = x + cos(an) * R * 0.45, py = y + sin(an) * R * 0.45;
        c.beginPath(); c.ellipse(px, py, R * 0.16, R * 0.11, an, 0, tau);
        c.fillStyle = fade(c, px, py - R * 0.16, px, py + R * 0.16, rgba(ink, 0.85), rgba(pal[0], 0.9)); c.fill();
      }
      const hub = o.hub || GOLD;
      c.beginPath(); c.arc(x, y, R * 0.2, 0, tau); c.fillStyle = fade(c, x - R * 0.2, y - R * 0.2, x + R * 0.2, y + R * 0.2, light(hub, 0.6), hub, deep(hub, 0.5)); c.fill();
      c.beginPath(); c.arc(x, y, R * 0.08, 0, tau); c.fillStyle = deep(hub, 0.6); c.fill();
      if (R > 28) for (let i = 0; i < 6; i++) { const an = rot + i * tau / 6, bx = x + cos(an) * R * 0.28, by = y + sin(an) * R * 0.28; disc(c, bx, by, R * 0.03, fade(c, bx - R * 0.03, by - R * 0.03, bx + R * 0.03, by + R * 0.03, '#ffffff', '#a8a8b0', '#3a3a44')); }
    }
    if (R > 40 && !o.blank) {
      // rivets round the rim, a few worn scratches that turn with the face, and a glint that stays with the light
      const nr = min(24, teeth * 2); c.beginPath();
      for (let i = 0; i < nr; i++) { const an = rot + (i + 0.5) * tau / nr, rx = x + cos(an) * R * 0.79, ry = y + sin(an) * R * 0.79; c.moveTo(rx + R * 0.022, ry); c.arc(rx, ry, R * 0.022, 0, tau); }
      c.fillStyle = rgba(light(pal[1], 0.55), 0.9); c.fill();
      if (!o.face) {
        c.lineWidth = max(0.6, R * 0.008); c.strokeStyle = rgba(white, 0.2);
        for (let i = 0; i < 5; i++) { const an = rot + noise(i * 3.1 + teeth) * tau, r0 = R * (0.34 + 0.3 * noise(i + teeth + 7)); c.beginPath(); c.arc(x, y, r0, an, an + 0.25 + 0.3 * noise(i + 3)); c.stroke(); }
      }
      add(c, () => glow(c, x + cos(-2.3) * R * 0.88, y + sin(-2.3) * R * 0.88, R * 0.2, white, 0.32));
    }
    if (o.blank) { c.beginPath(); gearPath(c, x, y, R, teeth, rot); c.fillStyle = rgba('#20242c', 0.45); c.fill(); }
    c.restore();
  }
  // A train of meshed gears. spec: [{ x, y, R, teeth, col }...] along a chain; each gear touches the one before and
  // turns the other way at the tooth ratio. drive: the first gear's turn (radians). Returns the gears' angles.
  function train(spec, drive) {
    const out = [];
    let a = drive;
    spec.forEach((g, i) => {
      if (i) { const p = spec[i - 1]; a = -out[i - 1] * p.teeth / g.teeth + PI / g.teeth + atan2(g.y - p.y, g.x - p.x) * (1 + p.teeth / g.teeth); }
      out.push(a);
    });
    return out;
  }
  // Lay out a chain of gears from (x, y) heading at angle dir, each touching the last (teeth by size).
  function chain(x, y, dir, sizes, wobble = 0.5, seed = 0) {
    const out = [];
    let px = x, py = y, pr = 0, d = dir;
    sizes.forEach((R, i) => {
      if (i) { d += (noise(seed + i) - 0.5) * wobble; const gap = (pr + R) * 0.9; px += cos(d) * gap; py += sin(d) * gap; }
      out.push({ x: px, y: py, R, teeth: max(8, round(R / 5)) });
      pr = R;
    });
    return out;
  }
  function drawTrain(c, spec, drive, col, o = {}) {
    const an = train(spec, drive);
    spec.forEach((g, i) => { const u = o.reveal != null ? clamp(o.reveal * spec.length - i, 0, 1) : 1; if (u > 0) shadedGear(c, g.x, g.y, g.R * (0.6 + 0.4 * ease(u)), g.teeth, an[i], g.col || col, { a: u * (o.a ?? 1), spokes: g.spokes, glowA: o.glowA, glowCol: g.glow }); });
    return an;
  }
  // A gear standing in the world: centre p, in the plane spanned by unit vectors u and v, radius R, turned by rot,
  // thickness th along u x v. Drawn as a darker back face and a shaded front face. Returns the screen centre and radius.
  function gear3(c, P, p, u, v, R, teeth, rot, col, th = 0, o = {}) {
    const pal = Array.isArray(col) ? col : [deep(col, 0.55), col, light(col, 0.6)];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const ring3 = (off, k) => {
      const pts = [], st = tau / teeth, ri = R * 0.84;
      for (let i = 0; i < teeth; i++) {
        const a = rot + i * st;
        for (const [an, r] of [[a - st * 0.29, ri], [a - st * 0.17, R], [a + st * 0.17, R], [a + st * 0.29, ri]]) {
          const cx = cos(an) * r * k, cy = sin(an) * r * k;
          pts.push([p[0] + u[0] * cx + v[0] * cy + n[0] * off, p[1] + u[1] * cx + v[1] * cy + n[1] * off, p[2] + u[2] * cx + v[2] * cy + n[2] * off]);
        }
      }
      return pts;
    };
    const cq = P.proj(p);
    if (!cq) return null;
    const rs = P.f * R / cq[2];
    if (rs < 0.6) return { q: cq, r: rs };
    const a = o.a ?? 1;
    c.save(); c.globalAlpha *= a;
    if (o.glowA > 0) add(c, () => glow(c, cq[0], cq[1], rs * 2, o.glowCol || pal[2], o.glowA));
    if (th > 0) face(c, P, ring3(-th, 1), deep(pal[0], 0.3));
    face(c, P, ring3(th * 0.5, 1), q => vfade(c, q, pal[0], pal[1], pal[2]), rs > 14 ? rgba(pal[2], 0.55) : null, max(1, rs * 0.03));
    if (rs > 10) {
      face(c, P, ring3(th * 0.5 + 0.5, 0.72), rgba(pal[0], 0.35));
      if (o.face) {
        const ctr = P.proj([p[0] + n[0] * (th * 0.5 + 1), p[1] + n[1] * (th * 0.5 + 1), p[2] + n[2] * (th * 0.5 + 1)]);
        if (ctr) { c.save(); c.beginPath(); c.arc(ctr[0], ctr[1], rs * 0.66, 0, tau); c.clip(); try { o.face(c, ctr[0], ctr[1], rs * 0.66); } finally { c.restore(); } }
      } else {
        const hub = P.proj([p[0] + n[0] * (th * 0.5 + 1), p[1] + n[1] * (th * 0.5 + 1), p[2] + n[2] * (th * 0.5 + 1)]);
        if (hub) { disc(c, hub[0], hub[1], rs * 0.2, fade(c, hub[0] - rs * 0.2, hub[1] - rs * 0.2, hub[0] + rs * 0.2, hub[1] + rs * 0.2, BRASS[2], BRASS[1], BRASS[0])); }
      }
    }
    c.restore();
    return { q: cq, r: rs };
  }

  // ================================== worlds in gears ==================================
  const KEYIMG = {};
  (function loadKeys() {
    if (!root.Image || !root.document || !root.SentaiKeys) return;
    const ids = (root.SentaiKeyTurnKit.SEASONS || Object.keys(root.SentaiKeys.designs || {}));
    for (const id of ids) {
      const svg = root.SentaiKeys.renderKey(id, 'after');
      if (!svg) continue;
      const im = new root.Image();
      im.onload = () => {
        try { const cv = root.document.createElement('canvas'); cv.width = 110; cv.height = 250; cv.getContext('2d').drawImage(im, 0, 0, 110, 250); KEYIMG[id] = cv; } catch { /* keep the drawn emblem */ }
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  })();
  const designOf = id => root.SentaiKeys?.designs?.[id];
  const keyCol = id => { const d = designOf(id); return d ? [d.base || '#8a8e94', d.accent || GOLD] : ['#8a8e94', GOLD]; };
  // A key standing up at (x, y), h tall, turned about its long axis by spin (a stand-in when its art isn't ready).
  function keySprite(c, x, y, h, id, spin = 0, a = 1, halo = 0.5, dim = 0) {
    if (a <= 0 || h < 2) return;
    const [base, acc] = keyCol(id), sx = cos(spin), w = h * 0.44;
    c.save(); c.globalAlpha *= a;
    if (halo > 0) add(c, () => glow(c, x, y - h * 0.22, h * 0.9, acc, halo * (1 - dim)));
    c.translate(x, y); c.scale(abs(sx) < 0.06 ? 0.06 : sx, 1);
    const im = KEYIMG[id];
    if (im) c.drawImage(im, -w / 2, -h / 2, w, h);
    else {
      const bow = h * 0.21;
      c.fillStyle = fade(c, -w / 2, -h / 2, w / 2, 0, '#f4f2ea', '#a8acae', '#6a6e70');
      c.beginPath(); c.ellipse(0, -h * 0.29, bow * 1.05, bow, 0, 0, tau); c.fill();
      disc(c, 0, -h * 0.29, bow * 0.78, fade(c, 0, -h * 0.5, 0, -h * 0.1, light(base, 0.3), base, deep(base, 0.4)));
      disc(c, 0, -h * 0.31, bow * 0.3, acc);
      c.fillStyle = fade(c, -w * 0.08, 0, w * 0.08, 0, '#b98a22', '#f6d26a', '#a8741c');
      c.fillRect(-w * 0.07, -h * 0.1, w * 0.14, h * 0.58);
    }
    if (dim > 0) { c.fillStyle = rgba(ink, 0.7 * dim); c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
  }
  // The inside of a sealed world, drawn in a circle of radius r at the origin of a translated context (or at x, y).
  // A sealed world as a small 3D place: the camera inside the gear's face circles the world slowly, so its mountains,
  // landmark and the five facing a monster turn in real perspective. Small faces keep the painted version.
  function geartlinger(c, x, y, s, spin, load = 1, col = '#ffffff', glowA = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    const OUT = '#1a1d26', k = ease(clamp(load, 0, 1));
    const shape = (pts, fill, lw = 2.2, stroke = OUT) => { c.beginPath(); pts.forEach((p, i) => p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
    // a soft shadow under the whole gun
    c.save(); c.globalAlpha *= 0.35; c.translate(6, 10); shape([[-92, 0], [140, -24], [176, -8], [176, 10], [-60, 26], [-40, 104], [-6, 100], [-14, 26]], rgba(ink, 0.6), 0); c.restore();
    // grip: a rubber back, a red side plate with ridges, a pommel cap
    shape([[-46, 12], [-10, 10], [-4, 58, -8, 96], [-40, 100], [-48, 58, -46, 12]], fade(c, -46, 0, -4, 0, '#2a2e38', '#141820', '#0a0c10'));
    shape([[-38, 22], [-16, 20], [-12, 58, -15, 88], [-34, 90], [-40, 56, -38, 22]], fade(c, -38, 20, -12, 90, '#ff6a5a', '#d23a2e', '#7a1018'), 1.4);
    for (let i = 0; i < 5; i++) line(c, [[-34, 32 + i * 12], [-17, 31 + i * 12]], rgba('#3a0608', 0.55), 2);
    shape([[-44, 96], [-4, 92], [-2, 104], [-42, 108]], fade(c, 0, 92, 0, 108, '#9aa2b0', '#4a5260', '#1a1e26'), 1.6);
    // trigger and guard
    shape([[2, 14], [10, 14], [12, 30, 4, 40], [0, 38], [4, 28, 2, 14]], fade(c, 0, 14, 0, 40, '#c8ccd4', '#6a7080', '#2a2e38'), 1.4);
    c.beginPath(); c.moveTo(-10, 16); c.quadraticCurveTo(-8, 52, 22, 46); c.quadraticCurveTo(34, 40, 30, 16); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#3a404c'; c.stroke();
    // the black lower frame and the white body over it
    shape([[-88, 2], [126, -6], [134, 12], [-64, 24], [-92, 14]], fade(c, 0, -6, 0, 24, '#3a404c', '#1a1e26', '#0a0c10'));
    shape([[-96, -20], [-82, -34], [112, -36], [128, -26, 132, -12], [132, 6], [-70, 14], [-98, 2]], fade(c, 0, -36, 0, 14, '#ffffff', '#e2e8f0', '#8a94a6'), 2.4);
    // the red spine along the top, a lit edge, panel seams and screws
    shape([[-84, -32], [104, -34], [116, -28], [-80, -24]], fade(c, 0, -34, 0, -24, '#ff7a6a', '#d23a2e', '#8a1018'), 1.2);
    line(c, [[-90, -21], [124, -24]], rgba(white, 0.85), 1.6);
    for (const [ax, bx] of [[-60, -58], [56, 58], [96, 98]]) line(c, [[ax, -22], [bx, 10]], rgba('#5a6476', 0.55), 1.2);
    for (const [sx, sy] of [[-80, -10], [-50, 4], [70, -14], [112, -2]]) { disc(c, sx, sy, 2.4, '#8a94a6'); line(c, [[sx - 1.6, sy], [sx + 1.6, sy]], OUT, 1); }
    // Armoured cheek, red return flange and a row of recessed glass lamps.
    shape([[-100,-23],[-81,-43],[-32,-43],[-44,-24],[-89,-19]], enamel(c,-43,24,'#dc1e32'),1.6);
    shape([[-96,-12],[-76,-19],[-23,-19],[-30,8],[-78,8],[-96,1]], enamel(c,-19,27,'#313748'),1.5);
    shape([[-92,-9],[-78,-16],[-36,-16],[-41,-11],[-78,-11],[-92,-5]], brass(c,-16,11),0);
    WHEEL.forEach((wc, i) => {
      const on = clamp(k * 6 - i, 0, 1), lx = -85 + i * 10;
      disc(c,lx,-2,5,ink);
      disc(c,lx,-2,3.9,enamel(c,-6,8,tint(deep(wc,0.78),wc,on)));
      disc(c,lx-1,-3,1.2,white);
      if (on) glow(c,lx,-2,10,wc,0.38*on);
    });
    // the barrel: a chrome shroud with vents, two gear-toothed muzzle rings, and the dark bore
    shape([[112, -24], [176, -24], [180, -18], [180, 2], [176, 8], [112, 8]], fade(c, 0, -24, 0, 8, '#f4f8ff', '#9aa6b8', '#3a4252'));
    for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect ? c.roundRect(122 + i * 11, -16, 6, 14, 3) : c.rect(122 + i * 11, -16, 6, 14); c.fillStyle = '#1a1e26'; c.fill(); }
    line(c, [[114, -21], [176, -21]], rgba(white, 0.8), 1.4);
    for (const mx of [172, 188]) { c.save(); c.translate(mx, -8); c.scale(0.32, 1); c.beginPath(); gearPath(c, 0, 0, 20, 12, spin * 0.5, 0.18); c.restore(); c.fillStyle = fade(c, mx, -28, mx, 12, '#ffffff', '#b8c2d2', '#4a5262'); c.fill(); c.lineWidth = 1.4; c.strokeStyle = OUT; c.stroke(); }
    c.beginPath(); c.ellipse(192, -8, 4, 9, 0, 0, tau); c.fillStyle = '#05060a'; c.fill();
    // Stepped fore-end, polished rails and an insulated collar behind the muzzle.
    shape([[36,-47],[98,-47],[120,-33],[141,-33],[133,-21],[93,-21],[77,5],[42,10]],
      fade(c,0,-47,0,10,white,'#ccd9ee','#788297','#eef5ff'),1.8);
    shape([[58,-41],[95,-41],[116,-28],[91,-28],[74,-2],[58,1]],enamel(c,-41,42,'#cf1428'),1);
    shape([[72,-38],[94,-38],[103,-33],[87,-33],[72,-10]],brass(c,-38,28),0);
    shape([[85,7],[99,-15],[115,-15],[115,11],[100,19],[69,19]],enamel(c,-15,34,'#242837'),1.5);
    for(let j=0;j<3;j++){
      const x=88+j*8;
      line(c,[[x,10],[x+7,-3]],'#96abc4',3);
      line(c,[[x,8],[x+7,-5]],ink,2);
    }
    for(const x of [116,165,179]) {
      rect(c,x,-28,8,40,OUT);
      rect(c,x+1,-27,6,38,brass(c,-27,38));
      rect(c,x+1,-20,6,3,white);
    }
    line(c,[[126,10],[163,10]],'#24293b',5);
    line(c,[[126,9],[163,9]],'#a1edff',1.6);
    // Socket and bearing stay still as the coloured sectors turn.
    c.save(); c.translate(21,-21);
    disc(c,0,3,57,OUT);
    disc(c,0,0,55,fade(c,-35,-45,30,44,'#394051',white,'#788ba4','#24273a','#e0eaff'));
    disc(c,0,0,51,ink);
    shadedGear(c,0,0,49,18,spin,BRASS,{spokes:0});
    disc(c,0,0,39,'#192235');
    for(let j=0;j<5;j++){
      const a=j*tau/5-PI/2;
      disc(c,...polar(0,0,a,29),4,GOLD);
      disc(c,...polar(0,0,a,53),1.6,ink);
    }
    if(load>0){
      c.save();
      c.globalAlpha*=rise(load,0,0.16);
      c.translate(0,-110*(1-k));
      c.rotate(spin-(1-k)*1.3);
      disc(c,0,2,40,ink);
      disc(c,0,0,39,brass(c,-39,78));
      disc(c,0,0,36,OUT);
      for(const wc of WHEEL){
        c.rotate(tau/5);
        shape([[-7,-15],[-17,-28],[0,-39,17,-28],[7,-15]],
          fade(c,-10,-32,7,-13,white,wc,deep(wc,0.65)),0.7,ink);
        line(c,[[-11,-28],[0,-30],[11,-28]],rgba(white,0.67),1.5);
      }
      c.restore();
      // The centre badge rides the cartridge but stays readable during spin.
      c.save(); c.globalAlpha*=rise(load,0,0.16); c.translate(0,-110*(1-k));
      disc(c,0,0,18,brass(c,-18,36));
      disc(c,0,0,15,enamel(c,-15,30,deep(col,0.86)));
      title(c,0,0,'45',17);
      c.restore();
    }
    glint(c,-36,-34,12,glowA*1.6);
    c.restore();
    if (glowA > 0) glow(c,192,-8,40,'#cfe8ff',glowA);
    c.restore();
  }
  const chamberAt = (kp, z, i) => { const a = -PI / 2 + i * tau / 5; return [kp[0] + z * cos(a) * 57, kp[1] + z * (18 + sin(a) * 57)]; };
  const markAt = (kp, z, i) => [kp[0] + z * (i - 2) * 22, kp[1] + z * 102];
  // The five-colour wheel round the key's drum: segments fill as the charge winds up (fill 0 to 5), turning slowly.
  function gauge(c, kp, z, fill, t, a = 1) {
    if (a <= 0 || fill <= 0) return;
    const cx = kp[0], cy = kp[1] + z * 18, r = z * 128;
    add(c, () => {
      for (let i = 0; i < 5; i++) {
        const u = clamp(fill - i, 0, 1); if (u <= 0) continue;
        const a0 = -PI / 2 + i * tau / 5 + 0.05 + t * 0.15, a1 = a0 + (tau / 5 - 0.1) * u;
        c.beginPath(); c.arc(cx, cy, r, a0, a1); c.lineWidth = z * 14; c.strokeStyle = rgba(WHEEL[i], 0.85 * a); c.stroke();
        c.beginPath(); c.arc(cx, cy, r, a0, a1); c.lineWidth = z * 34; c.strokeStyle = rgba(WHEEL[i], 0.16 * a); c.stroke();
      }
    });
  }
  // The key's lights: gears glowing in the chambers (lit, per chamber 0-1) and the marks (marks, per mark 0-1).
  function keyLight(c, kp, z, t, lit, marks, a = 1) {
    if (a <= 0) return;
    add(c, () => glow(c, kp[0], kp[1] + z * 18, 170 * z, GOLD, 0.25 * a * breathe(t, 4, 0.3)));
    TEAM.forEach((T, i) => {
      const l = lit[i] || 0, p = chamberAt(kp, z, i);
      if (l > 0) bloom(c, p[0], p[1], 20 * z + 4, T.id === 'white' ? '#dfeaff' : T.g, 0.6 * l * a);
      const m = marks[T.mark] || 0, q = markAt(kp, z, T.mark);
      if (m > 0) bloom(c, q[0], q[1], 12 * z + 4, T.id === 'white' ? '#dfeaff' : T.g, 0.6 * m * a);
    });
  }
  // Drifting motes over the whole stage: two depths, slow twinkle, one colour per act.
  function ambient(c, X, Y, t, col, n, seed, a = 0.5) {
    if (a <= 0) return;
    add(c, () => {
      for (let i = 0; i < n; i++) {
        const z = 1 + 2 * noise(i + seed), x = ((noise(i + seed + 1) - 0.5) * X * 2.4 + 40 * sin(t * 0.2 / z + i)), y = Y * 1.2 - frac(noise(i + seed + 2) + t * 0.015 / z) * Y * 2.4;
        glow(c, x, y, (5 + 9 * noise(i + seed + 3)) / z, col, a * (0.4 + 0.6 * (0.5 + 0.5 * sin(t * (0.6 + noise(i + seed + 4)) + i))));
      }
    });
  }
  // Tiny gears in the five colours tumbling down after a big beat (from t0).
  function confetti(c, X, Y, t, t0, n = 90, a = 1) {
    const u = t - t0; if (u <= 0 || a <= 0) return;
    for (let i = 0; i < n; i++) {
      const st = noise(i + 2400) * 0.8, k = u - st; if (k <= 0) continue;
      const x = (noise(i + 2401) - 0.5) * X * 2.2 + 60 * sin(k * 1.3 + i), y = -Y * 1.1 + k * (140 + 120 * noise(i + 2402)), r = 5 + 8 * noise(i + 2403);
      if (y > Y * 1.1) continue;
      c.save(); c.globalAlpha *= a * min(1, k * 2); c.translate(x, y); c.scale(1, 0.35 + 0.65 * abs(sin(k * 3 + i))); shadedGear(c, 0, 0, r, 8, k * 5 + i, [deep(WHEEL[i % 5], 0.5), WHEEL[i % 5], light(WHEEL[i % 5], 0.6)], { spokes: 0 }); c.restore();
    }
  }
  // The rolling gear wipe: a dark gear larger than the stage rolls across at each cut (cut at its centre), turning as
  // it rolls. Dark, never light.
  function gearWipe(c, X, Y, t, cuts, dir = 1) {
    for (const k of cuts) {
      const u = phase(t, k - 0.55, k + 0.55);
      if (u <= 0 || u >= 1) continue;
      const R = hypot(X, Y) * 1.12, x = dir * lerp(-X - R * 1.02, X + R * 1.02, ease(u)), rot = x / R;
      c.save();
      c.beginPath(); gearPath(c, x, 0, R, 22, rot, 0.08);
      c.fillStyle = fade(c, x - R, -R, x + R, R, '#2a2230', '#140f18', '#050408'); c.fill();
      c.lineWidth = 6; c.strokeStyle = rgba(GOLD, 0.35); c.stroke();
      c.beginPath(); c.arc(x, 0, R * 0.8, 0, tau); c.lineWidth = 3; c.strokeStyle = rgba(GOLD, 0.2); c.stroke();
      c.restore();
    }
  }

  // ================================== the fused city ==================================
  // One town for all three acts: a main street north (+z) at x = 0, cross streets every five blocks, candy-coloured
  // blocks, and Kikaitopia's chrome towers grown through it, each crowned with a turning brass gear. A tower's height
  // can rise with the wave (o.grow(s) 0 to 1); bridging pipes run between some towers.
  const CITY = (() => {
    const cell = 170;
    const bs = blocks({ x: [-12, 12], z: [-3, 36], cell, skip: (gx, gz) => gx === 0 || gz % 5 === 0 || abs(gx) === 6,
      height: (gx, gz) => 50 + 150 * noise(gx * 7 + gz * 3) + (abs(gx) > 3 ? 80 * noise(gx + gz * 5) : 0), inset: [46, 64], jitter: 6 });
    for (const s of bs) {
      s.tower = noise(s.seed * 1.37 + 4) > 0.82 && abs(s.gx) >= 1 && s.gz > 0;
      if (s.tower) { const h = 340 + 480 * noise(s.seed + 2); s.full = h; s.x0 += 12; s.x1 -= 12; s.z0 += 12; s.z1 -= 12; }
      s.full = s.full || s.h;
      s.pal = s.tower ? CHROME : CANDY[floor(noise(s.seed + 5) * CANDY.length)];
      s.crown = 18 + 10 * noise(s.seed + 9);
    }
    const towers = bs.filter(s => s.tower);
    const pipes = [];
    towers.forEach((a, i) => { const b = towers.find((q, j) => j > i && abs(q.gz - a.gz) <= 2 && abs(q.gx - a.gx) >= 2 && abs(q.gx - a.gx) <= 5); if (b) pipes.push([a, b]); });
    return { bs, towers, pipes, cell };
  })();
  const DAY = { top: '#2a66c8', mid: '#7ab4ec', low: '#e8f4ff', sun: '#fff6d8', ground: ['#8a8478', '#5a5650', '#3a3834'], road: '#4a4a52', haze: '#cfe4f8' };
  const look = (suit, trim, dark, accent, extra) => ({ suit, trim, dark, accent, ...extra });
  const PEOPLE = [
    figure('ranger', { tall: 0.95, look: look('#4a6a9a', '#e8e0d0', '#2a2a34', '#f2c230', { visor: '#e8b896' }) }),
    figure('ranger', { tall: 0.9, build: 0.92, look: look('#c85a4a', '#f4eadc', '#3a2a2a', '#ffffff', { visor: '#d8a07a' }) }),
    figure('ranger', { tall: 1.0, look: look('#3a7a5a', '#f0e8d8', '#22302a', '#e8e0d0', { visor: '#f0c4a0' }) }),
    figure('ranger', { tall: 0.62, build: 0.9, look: look('#f2a23a', '#fff4dc', '#3a2a14', '#2f6fe0', { visor: '#f0c4a0' }) }),
  ];
  const DUSK = { top: '#141a44', mid: '#7a4a7a', low: '#ffb070', sun: '#ffd8a0', ground: ['#6a4a52', '#3a2a36', '#1a1420'], road: '#2a2430', haze: '#e8a088' };
  function skyFill(c, P, X, Y, pal, sunAz = 0.6, sunEl = 0.5, t = 0) {
    const hz = P.horizon;
    c.fillStyle = fade(c, 0, -Y * 1.6, 0, hz + 40, pal.top, pal.mid, pal.low); c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const s = farPoint(P, sunAz, sunEl);
    if (s) { add(c, () => { glow(c, s[0], s[1], 520, pal.sun, 0.5); glow(c, s[0], s[1], 130, white, 0.6); }); }
    return s;
  }
  // ---- the town's facades: windows, shopfronts and roof kit, so a block reads as a building, not a box ----
  // Each wall gets one pattern fill (a 4 x 4 tile of windows drawn once into a small canvas) mapped onto the wall's
  // screen quad, so a street of buildings costs a few calls each. Kinds: day glass, dusk (some windows lit), and the
  // chrome towers' curtain wall.
  const PAT = {}, CELL = [22, 30], PX = 2;
  function patternFor(c, kind) {
    if (kind in PAT) return PAT[kind];
    let cv = null;
    try { cv = root.document?.createElement('canvas'); } catch { cv = null; }
    if (!cv || !cv.getContext || !c.createPattern) return (PAT[kind] = null);
    const W = CELL[0] * 4 * PX, H = CELL[1] * 4 * PX; cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); if (!g) return (PAT[kind] = null);
    g.translate(0, H); g.scale(1, -1);   // drawn world-up: the tile's first row sits on the wall's floor line
    const cw = CELL[0] * PX, ch = CELL[1] * PX;
    if (kind === 'tower') {
      for (let i = 0; i < 8; i++) {
        const x0 = i * W / 8, gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, i % 3 ? 'rgba(40,58,84,0.55)' : 'rgba(60,84,120,0.6)'); gr.addColorStop(1, 'rgba(190,220,250,0.42)');
        g.fillStyle = gr; g.fillRect(x0 + 1.5, 0, W / 8 - 3, H);
      }
      g.fillStyle = 'rgba(230,240,250,0.55)'; for (let r = 0; r < 4; r++) g.fillRect(0, r * ch, W, 3);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(W * 0.3, 0, W * 0.06, H);
    } else {
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        const n = noise(r * 7.1 + k * 3.3 + (kind === 'dusk' ? 40 : 0)), x0 = k * cw, y0 = r * ch;
        const wx = x0 + cw * 0.2, wy = y0 + ch * 0.26, ww = cw * 0.6, wh = ch * 0.56;
        g.fillStyle = 'rgba(20,24,34,0.55)'; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);   // frame
        const lit = kind === 'dusk' && n > 0.55, gr = g.createLinearGradient(0, wy, 0, wy + wh);
        if (lit) { gr.addColorStop(0, 'rgba(255,170,80,0.95)'); gr.addColorStop(1, 'rgba(255,226,150,0.95)'); }
        else if (kind === 'dusk') { gr.addColorStop(0, 'rgba(30,28,54,0.9)'); gr.addColorStop(1, 'rgba(120,90,130,0.85)'); }
        else { gr.addColorStop(0, 'rgba(48,78,120,0.9)'); gr.addColorStop(0.7, 'rgba(140,184,228,0.9)'); gr.addColorStop(1, 'rgba(226,240,252,0.95)'); }
        g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
        if (!lit && n > 0.72) { g.fillStyle = kind === 'dusk' ? 'rgba(90,70,90,0.8)' : 'rgba(240,230,210,0.9)'; g.fillRect(wx, wy + wh * 0.62, ww, wh * 0.38); }   // blinds
        if (!lit) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(wx + ww * 0.15, wy + wh); g.lineTo(wx + ww * 0.45, wy + wh); g.lineTo(wx + ww * 0.1, wy + wh * 0.35); g.closePath(); g.fill(); }
        g.fillRect(wx, wy + wh * 0.48, ww, 1.4);   // transom bar
        g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(wx - 3, wy - 4, ww + 6, 2.5);   // sill
        if (n < 0.18 && r > 0) { g.fillStyle = 'rgba(40,40,48,0.7)'; g.fillRect(wx - 4, wy - 4, ww + 8, 3); for (let j = 0; j < 5; j++) g.fillRect(wx - 4 + j * (ww + 8) / 4 - 1, wy - 4, 2, wh * 0.35); }   // a balcony rail
      }
    }
    return (PAT[kind] = c.createPattern(cv, 'repeat'));
  }
  // The walls of box s that face the camera, as [bl, br, tr, tl] world corners from y0 to y1, with their width.
  function walls(s, y0, y1) {
    const { x0, x1, z0, z1 } = s;
    return [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], x1 - x0], [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], x1 - x0],
      [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], z1 - z0], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], z1 - z0]];
  }
  const shoelace = q => { let A = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; A += p[0] * n[1] - n[0] * p[1]; } return A / 2; };
  // Fill one wall quad (screen points bl, br, tr, tl) with a pattern laid along the wall: wide x tall world units.
  function patternWall(c, q, wide, tall, pat, shift = 0, a = 1) {
    c.save(); c.globalAlpha *= a;
    c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); c.closePath();
    const ux = (q[1][0] - q[0][0]) / wide / PX, uy = (q[1][1] - q[0][1]) / wide / PX, vx = (q[3][0] - q[0][0]) / tall / PX, vy = (q[3][1] - q[0][1]) / tall / PX;
    c.transform(ux, uy, vx, vy, q[0][0], q[0][1]); c.translate(-shift, 0);
    c.fillStyle = pat; c.fill(); c.restore();
  }
  function facade(b, P, s, box, d, t, mode, a = 1) {
    if (d > 2800) return;
    const sd = abs(s.seed);
    const pat = patternFor(b, s.tower ? 'tower' : mode);
    const far = rise(d, 2800, 2000) * a;
    const yb = box.y0 || 0, shop = !s.tower && box.y1 - yb > 60, base = yb + (shop ? 30 : 0), cap = box.y1 - (s.tower ? 0 : 8);
    for (const [bl, br, tr, tl, wide] of walls(box, base, cap)) {
      const q = [bl, br, tr, tl].map(p => P.proj(p));
      if (!q.every(p => p && p[2] > 8) || shoelace(q) >= -20) continue;
      if (pat && cap > base + 10) patternWall(b, q, wide, cap - base, pat, (sd % 4) * CELL[0] * PX, far);
      if (!shop || d > 1900) continue;
      // the shopfront: dark glass, a striped awning in a candy colour, and a lit sign on some
      const g0 = [[bl[0], yb + 2, bl[2]], [br[0], yb + 2, br[2]], [br[0], yb + 22, br[2]], [bl[0], yb + 22, bl[2]]].map(p => P.proj(p));
      if (!g0.every(Boolean)) continue;
      poly(b, g0, mode === 'dusk' ? rgba('#ffcf8a', 0.8 * far) : rgba('#1c2632', 0.75 * far));
      const aw = [[bl[0], yb + 22, bl[2]], [br[0], yb + 22, br[2]], [br[0], yb + 28, br[2]], [bl[0], yb + 28, bl[2]]].map(p => P.proj(p));
      if (aw.every(Boolean)) { const col = CANDY[(sd + 3) % CANDY.length][1]; poly(b, aw, rgba(deep(col, 0.15), far)); line(b, [aw[3], aw[2]], rgba(white, 0.7 * far), max(1, P.f * 1.2 / aw[0][2])); }
      if (sd % 3 === 0) { const m = P.proj([(bl[0] + br[0]) / 2, yb + 25, (bl[2] + br[2]) / 2]); if (m) { const sc = P.f / m[2]; b.fillStyle = rgba(['#ff6a8a', '#5ad2ff', '#ffd25a'][(sd >> 2) % 3], far); b.fillRect(m[0] - 14 * sc, m[1] - 5 * sc, 28 * sc, 7 * sc); } }
    }
    const pl = s.pal || CANDY[sd % CANDY.length], tall = box.y1 - yb;
    if (!s.tower && d < 2400) {
      // a cornice: a slab a little wider than the walls, lit on top, round the roof line
      solid(b, P, { x0: box.x0 - 3, x1: box.x1 + 3, z0: box.z0 - 3, z1: box.z1 + 3, y0: box.y1 - 5, y1: box.y1 + 1, seed: sd + 5, plain: true }, { pal: [deep(pl[1], 0.25), light(pl[1], 0.25), light(pl[2], 0.3)], lit: 0 }, d);
      // ledges every other floor on the bigger blocks, and a setback storey on some of the tall ones
      if (d < 1600 && tall > 90) {
        const vis = walls(box, yb, box.y1).filter(w => { const q = w.slice(0, 4).map(p => P.proj(p)); return q.every(p => p && p[2] > 8) && shoelace(q) < -20; });
        for (let y = yb + 60; y < box.y1 - 20; y += 60) for (const w of vis) seg(b, P, [w[0][0], y, w[0][2]], [w[1][0], y, w[1][2]], rgba(light(pl[2], 0.4), 0.55 * far), max(1, P.f * 1.6 / d));
      }
      if (tall > 150 && sd % 3 === 1) {
        const ix = (box.x1 - box.x0) * 0.2, iz = (box.z1 - box.z0) * 0.2, top = { x0: box.x0 + ix, x1: box.x1 - ix, z0: box.z0 + iz, z1: box.z1 - iz, y0: box.y1, y1: box.y1 + tall * 0.28, seed: sd + 7 };
        solid(b, P, top, { pal: pl, lit: 0 }, d);
        if (pat) for (const [bl2, br2, tr2, tl2, wide2] of walls(top, top.y0 + 4, top.y1 - 4)) { const q = [bl2, br2, tr2, tl2].map(p => P.proj(p)); if (q.every(p => p && p[2] > 8) && shoelace(q) < -20) patternWall(b, q, wide2, top.y1 - top.y0 - 8, pat, 0, far); }
      }
    }
    if (s.tower && d < 2600) {
      // brass fins up the corners and a mast on the crown with a slow red lamp
      for (const [fx, fz] of [[box.x0, box.z0], [box.x1, box.z0]]) seg(b, P, [fx, 0, fz - 2], [fx, box.y1, fz - 2], rgba(BRASS[1], 0.8), max(1, P.f * 3 / d));
      const m0 = [(box.x0 + box.x1) / 2 + 20, box.y1, (box.z0 + box.z1) / 2], m1 = [m0[0], box.y1 + 80, m0[2]];
      seg(b, P, m0, m1, '#5a6070', max(1, P.f * 2.4 / d)); const mq = P.proj(m1); if (mq) add(b, () => glow(b, mq[0], mq[1], P.f * 16 / mq[2], '#ff4a3a', 0.35 + 0.25 * sin(t * 1.2 + sd)));
    }
    // roof kit: a water tank on legs or a pair of air-con boxes, on the near blocks; a billboard or a stair house on some
    if (!s.tower && d < 1500 && sd % 7 === 0) {
      const cx = (box.x0 + box.x1) / 2, cz = box.z0 + 8, y = box.y1;
      for (const lx of [-22, 22]) seg(b, P, [cx + lx, y, cz], [cx + lx, y + 22, cz], '#3a3a40', max(1, P.f * 2 / d));
      const bb = [[cx - 34, y + 20, cz - 1], [cx + 34, y + 20, cz - 1], [cx + 34, y + 52, cz - 1], [cx - 34, y + 52, cz - 1]].map(p => P.proj(p));
      if (bb.every(Boolean)) { poly(b, bb, fade(b, bb[0][0], bb[3][1], bb[0][0], bb[0][1], light(CANDY[(sd + 1) % 6][1], 0.3), CANDY[(sd + 1) % 6][1], deep(CANDY[(sd + 1) % 6][1], 0.3)), rgba(ink, 0.5), 1); const m = [(bb[0][0] + bb[2][0]) / 2, (bb[0][1] + bb[2][1]) / 2]; shadedGear(b, m[0] - (bb[1][0] - bb[0][0]) * 0.28, m[1], abs(bb[2][1] - bb[1][1]) * 0.32, 10, t * 0.5, BRASS, { spokes: 0 }); line(b, [[m[0] - (bb[1][0] - bb[0][0]) * 0.08, m[1]], [m[0] + (bb[1][0] - bb[0][0]) * 0.36, m[1]]], rgba(white, 0.8), max(1, abs(bb[2][1] - bb[1][1]) * 0.18)); }
    } else if (!s.tower && d < 1500 && sd % 4 === 0) {
      const cx = box.x0 + 16, cz = box.z1 - 16, y = box.y1;
      solid(b, P, { x0: cx - 12, x1: cx + 12, z0: cz - 12, z1: cz + 12, y0: y, y1: y + 18, seed: sd + 9, plain: true }, { pal: [deep(pl[1], 0.3), pl[1], pl[2]], lit: 0 }, d);
    }
    if (!s.tower && d < 1500) {
      const cx = (box.x0 + box.x1) / 2 + ((sd % 5) - 2) * 6, cz = (box.z0 + box.z1) / 2, y = box.y1;
      if (sd % 2) {
        for (const [lx, lz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) seg(b, P, [cx + lx, y, cz + lz], [cx + lx, y + 10, cz + lz], '#3a3a40', max(1, P.f * 1.4 / d));
        solid(b, P, { x0: cx - 10, x1: cx + 10, z0: cz - 10, z1: cz + 10, y0: y + 10, y1: y + 30, seed: s.seed, plain: true }, { pal: ['#2e3a46', '#8aa2b8', '#e0ecf4'], lit: 0 }, d);
      } else for (const k of [-1, 1]) solid(b, P, { x0: cx + k * 14 - 7, x1: cx + k * 14 + 7, z0: cz - 5, z1: cz + 5, y0: y, y1: y + 8, seed: s.seed + k, plain: true }, { pal: ['#5a5e66', '#a8aeb8', '#e8ecf0'], lit: 0 }, d);
    }
  }
  // Pedestrians are shot-specific. Keep the invasion to one evacuation,
  // with elapsed time since the alarm instead of a looping city layer.
  function city(b, c, P, X, Y, t, o = {}) {
    const pal = o.pal || DAY, grow = o.grow || (() => 1), extra = o.items || [];
    skyFill(b, P, X, Y, pal, o.sunAz ?? 0.7, o.sunEl ?? 0.45, t);
    // far skyline beyond the grid, lit by the haze
    for (let i = 0; i < 40; i++) {
      const ax = (i - 20) * 260, h = 120 + 260 * noise(i + 77) + (noise(i + 78) > 0.8 ? 500 : 0);
      face(b, P, [[ax, 0, 7200], [ax + 200, 0, 7200], [ax + 200, h, 7200], [ax, h, 7200]], rgba(tint(pal.haze, pal.mid, 0.4), 0.55));
    }
    // two layers of clouds drifting at different speeds, and birds crossing
    if (o.clouds !== false) for (let i = 0; i < 14; i++) {
      const layer = i % 2, az = (noise(i + 1200) - 0.5) * 2.6 + t * (layer ? 0.006 : 0.003), el = 0.12 + 0.3 * noise(i + 1201) + layer * 0.1;
      const q = farPoint(P, az, el); if (!q || abs(q[0]) > X * 1.8 || abs(q[1]) > Y * 1.8) continue;
      cloud(b, q[0], q[1], (layer ? 1.1 : 0.7) + 0.5 * noise(i + 1202), tint(white, pal.low, 0.25), tint(pal.mid, pal.top, 0.2), white, layer ? 0.3 : 0.15);
    }
    if (o.birds !== false) for (let i = 0; i < 10; i++) {
      const az = (noise(i + 1250) - 0.5) * 2 + t * 0.02 * (0.6 + noise(i + 1251)), el = 0.18 + 0.12 * noise(i + 1252) + 0.01 * sin(t * 2 + i);
      const q = farPoint(P, az, el); if (!q) continue; const w = 5 + 4 * noise(i + 1253), fl = sin(t * 9 + i * 2) * w * 0.5;
      line(b, [[q[0] - w, q[1] - fl], [q[0], q[1]], [q[0] + w, q[1] - fl]], rgba(deep(pal.top, 0.5), 0.7), 1.6);
    }
    // the land runs on past the town to the horizon, fading into the haze, so there is no edge to it from up high
    face(b, P, [[-40000, -1, -40000], [40000, -1, -40000], [40000, -1, 40000], [-40000, -1, 40000]], q => vfade(b, q, tint(pal.ground[2], pal.haze, 0.2), tint(pal.ground[1], pal.haze, 0.45), tint(pal.ground[0], pal.haze, 0.7)));
    face(b, P, [[-6000, 0, -800], [6000, 0, -800], [6000, 0, 7400], [-6000, 0, 7400]], q => vfade(b, q, pal.ground[2], pal.ground[1], pal.ground[0]));
    // pavements along the main street
    for (const s2 of [-1, 1]) face(b, P, [[s2 * 70, 0.6, -800], [s2 * 110, 0.6, -800], [s2 * 110, 0.6, 7400], [s2 * 70, 0.6, 7400]], q => vfade(b, q, tint(pal.ground[2], white, 0.15), pal.ground[1], pal.ground[0]));
    face(b, P, [[-70, 0.5, -800], [70, 0.5, -800], [70, 0.5, 7400], [-70, 0.5, 7400]], pal.road);
    for (let z = -700; z < 7000; z += 170) if (floor(z / 170) % 5) {
      const dash = [[-4, 1, z + 30], [4, 1, z + 30], [4, 1, z + 110], [-4, 1, z + 110]];
      face(b, P, dash, rgba('#f4f0e0', 0.8));
    }
    const items = [...extra];
    for (const s of CITY.bs) {
      const v = P.view([s.cx, s.full / 2, s.cz]);
      if (!inView(P, v, hypot(s.x1 - s.x0, s.full) , X, Y, 6400)) continue;
      const g = clamp(grow(s), 0, 1);
      if (s.tower && g <= 0.01) continue;
      const box = { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, y1: max(8, s.full * (s.tower ? g : 1)), seed: s.seed, plain: s.tower };
      const d = hypot(v[0], v[1], v[2]);
      items.push({ d, draw: () => {
        solid(b, P, box, { pal: (o.skin && o.skin(s)) || s.pal, lit: o.lit ?? 0, t }, d);
        if (o.facades !== false) facade(b, P, s, box, d, t, o.mode || (pal === DUSK || (o.lit || 0) > 0.3 ? 'dusk' : 'day'), o.facades ?? 1);
        if (s.tower) {
          // brass bands and the crown gear, turning
          for (let k = 1; k < 4; k++) { const y = box.y1 * k / 4; seg(b, P, [s.x0, y, s.z0 - 1], [s.x1, y, s.z0 - 1], rgba(BRASS[1], 0.9), max(1, P.f * 6 / max(60, d))); }
          if (g > 0.6) {
            const dir = s.seed % 2 ? 1 : -1;
            gear3(b, P, [s.cx, box.y1 + s.crown, s.z0 - 4], [1, 0, 0], [0, 1, 0], s.crown * 1.6, 12, t * 0.6 * dir, BRASS, 6, { a: rise(g, 0.6, 1) });
            if (d < 2600) gear3(b, P, [s.cx + s.crown * 2.3, box.y1 + s.crown * 0.6, s.z0 - 6], [1, 0, 0], [0, 1, 0], s.crown * 0.9, 8, -t * 0.6 * dir * 12 / 8 + 0.2, CHROME, 4, { a: rise(g, 0.6, 1) });
            if (d < 3000 && s.seed % 3 === 0) { const q = P.proj([s.cx - s.crown, box.y1 + 10, s.z0]); if (q) for (let k = 0; k < 4; k++) { const ph = frac(t * 0.25 + k / 4 + noise(s.seed)), sc = P.f / q[2]; glow(b, q[0] - ph * 30 * sc, q[1] - ph * 160 * sc, (24 + 60 * ph) * sc, '#f4f0ec', 0.45 * (1 - ph)); } }
          }
          if (o.lamps) { const q = P.proj([s.cx, box.y1 + s.crown, s.z0 - 8]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 60 / q[2], '#ffd27a', 0.5 * o.lamps)); }
        }
      } });
    }
    // traffic on the main street, both ways, and lamp posts along the pavements
    if (o.traffic !== false) for (let i = 0; i < 18; i++) {
      const dir = i % 2 ? 1 : -1, sp = 90 + 60 * noise(i + 1300), z = -600 + frac(noise(i + 1301) + dir * t * sp / 7600) * 7600, x = dir * (22 + 18 * noise(i + 1302));
      const v = P.view([x, 12, z]); if (v[2] < 30 || v[2] > 4200) continue;
      const col = [...CANDY[i % 6]], d = hypot(...v);
      items.push({ d, draw: () => {
        solid(b, P, { x0: x - 13, x1: x + 13, z0: z - 30, z1: z + 30, y1: 14, seed: i, plain: true }, { pal: col, lit: 0 }, d);
        solid(b, P, { x0: x - 10, x1: x + 10, y0: 14, z0: z - 14, z1: z + 16, y1: 24, seed: i + 1, plain: true }, { pal: ['#141a24', '#5a7aa0', '#dff4ff'], lit: 0 }, d);
        // Trim on the near face gives passing cars a readable silhouette at street level.
        if (d < 800) {
          const end = z + (P.view([x, 12, z + 1])[2] < v[2] ? 30 : -30);
          const scale = P.f / max(30, v[2] - 30);
          const rear = (end - z) * dir < 0;
          seg(b, P, [x-13, 3, end], [x+13, 3, end], '#233243', 3 * scale);
          seg(b, P, [x-11, 24, z-14], [x+11, 24, z-14], col[1], 2 * scale);
          seg(b, P, [x-5, 8, end], [x+5, 8, end], rear ? '#fff1d0' : '#293040', 3 * scale);
          for (const dx of [-9, 9]) {
            const q = P.proj([x + dx, 9, end]);
            if (!q) continue;
            disc(b, q[0], q[1], 3 * scale, '#292431');
            disc(b, q[0], q[1], 2.2 * scale, rear ? '#ff4840' : '#ffefaa');
            glow(b, q[0], q[1], 7 * scale, rear ? '#ff5040' : '#fff4c4', 0.45);
          }
        }
        if (o.lamps) for (const sx of [-8, 8]) { const q = P.proj([x + sx, 9, z - dir * 31]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 14 / q[2], dir > 0 ? '#ff5a4a' : '#fff4d0', 0.7 * o.lamps)); }
      } });
    }
    for (let z = -400; z < 4200; z += 340) for (const sx of [-1, 1]) {
      const p0 = [sx * 96, 0, z], v = P.view([sx * 96, 40, z]); if (v[2] < 20 || v[2] > 3600) continue;
      items.push({ d: hypot(...v), draw: () => { seg(b, P, p0, [sx * 96, 70, z], '#3a3e48', max(1, P.f * 3 / v[2])); seg(b, P, [sx * 96, 70, z], [sx * 80, 74, z], '#3a3e48', max(1, P.f * 2.4 / v[2])); const q = P.proj([sx * 80, 72, z]); if (q) { disc(b, q[0], q[1], max(1, P.f * 4 / q[2]), o.lamps ? '#fff0c8' : '#e8ecf0'); if (o.lamps) add(b, () => glow(b, q[0], q[1], P.f * 40 / q[2], '#ffd88a', 0.55 * o.lamps)); } } });
    }
    for (const [a, bb] of CITY.pipes) {
      const ga = grow(a), gb = grow(bb); if (min(ga, gb) < 0.9) continue;
      const ya = a.full * 0.7, yb = bb.full * 0.7, pa = [a.cx, ya, a.cz], pb = [bb.cx, yb, bb.cz], mid = [(a.cx + bb.cx) / 2, max(ya, yb) + 40, (a.cz + bb.cz) / 2];
      const v = P.view(mid); if (v[2] < 20 || v[2] > 5000) continue;
      items.push({ d: hypot(...v), draw: () => {
        const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, p = [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u) + 40 * sin(u * PI), lerp(pa[2], pb[2], u)]; const q = P.proj(p); if (q) pts.push(q); }
        if (pts.length > 1) {
          // a chrome pipe: dark underside, body, a bright line along its top, collars at intervals and struts at its ends
          const w = P.f * 10 / v[2]; b.lineCap = 'round'; b.lineJoin = 'round';
          line(b, pts.map(p => [p[0], p[1] + w * 0.25]), '#2a3440', w * 1.2); line(b, pts, CHROME[1], w); line(b, pts.map(p => [p[0], p[1] - w * 0.28]), rgba(white, 0.65), w * 0.25);
          for (let k = 2; k < pts.length - 1; k += 2) { const p0 = pts[k - 1], p1 = pts[k + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = hypot(dx, dy) || 1, nx = -dy / m * w * 0.75, ny = dx / m * w * 0.75; line(b, [[pts[k][0] - nx, pts[k][1] - ny], [pts[k][0] + nx, pts[k][1] + ny]], '#3a4656', max(1, w * 0.35)); }
          for (const e of [pts[0], pts[pts.length - 1]]) disc(b, e[0], e[1], w * 0.8, fade(b, e[0] - w, e[1] - w, e[0] + w, e[1] + w, CHROME[2], CHROME[1], CHROME[0]));
        }
      } });
    }
    paint(items);
  }
  function multiverse(b, X, Y, t, cam = [0, 0], hue = '#2a1846') {
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#05040c', '#0c0a1e', '#120c22'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    add(b, () => {
      for (let i = 0; i < 7; i++) glow(b, (noise(i + 300) - 0.5) * X * 2.4 - cam[0] * 0.1, (noise(i + 301) - 0.5) * Y * 2.2 - cam[1] * 0.1, 380 + 300 * noise(i + 302), [hue, '#1a2a5a', '#3a1a3a'][i % 3], 0.5);
      // Two bands of ionised dust behind the travelling worlds.
      for (let i = 0; i < 148; i++) {
        const x = (noise(i + 850) - 0.5) * X * 2.8 - cam[0] * 0.24;
        const y = -0.42 * x + 95 * sin(x * 0.005 + t * 0.07) + (noise(i + 910) - 0.5) * 270 - cam[1] * 0.22;
        glow(b, x, y, 55 + 171 * noise(i + 980), i % 3 ? '#4b62ca' : '#ad467f', 0.072);
        if (i % 6 === 0) glint(b, x, y, 3 + 6 * noise(i), 0.45 + 0.25 * sin(t + i), '#c1eaff');
      }
      for (let i = 0; i < 260; i++) {
        const z = 1 + 4 * noise(i + 310), x = ((noise(i + 311) - 0.5) * X * 3 - cam[0] / z) % (X * 1.6), y = ((noise(i + 312) - 0.5) * Y * 3 - cam[1] / z) % (Y * 1.6);
        disc(b, x, y, 2.2 / z + 0.3, rgba('#e8e0ff', (0.3 + 0.6 * noise(i + 313)) * (0.6 + 0.4 * sin(t * (0.8 + noise(i)) + i))));
      }
    });
  }
  const LANDS = [
    [[70, -165], [71, -140], [72, -95], [68, -80], [60, -64], [52, -56], [45, -62], [42, -70], [35, -76], [30, -81], [25, -80], [30, -85], [29, -95], [22, -98], [18, -95], [15, -88], [9, -79], [8, -83], [15, -93], [20, -105], [30, -114], [34, -120], [40, -124], [48, -125], [55, -132], [60, -146], [62, -166]],
    [[12, -72], [10, -62], [5, -52], [-5, -35], [-10, -37], [-23, -42], [-33, -53], [-40, -62], [-52, -68], [-55, -70], [-50, -75], [-40, -73], [-30, -71], [-18, -70], [-5, -81], [2, -80], [8, -77]],
    [[35, -6], [37, 10], [32, 32], [30, 32], [22, 37], [12, 44], [11, 51], [2, 45], [-10, 40], [-25, 35], [-34, 26], [-34, 18], [-22, 14], [-12, 13], [-5, 12], [4, 8], [6, -5], [5, -10], [10, -15], [15, -17], [21, -17], [28, -13]],
    [[36, -9], [43, -9], [48, -4], [51, 2], [54, 8], [57, 8], [63, 5], [70, 20], [71, 30], [69, 45], [73, 60], [77, 100], [73, 130], [70, 160], [66, 180], [62, 162], [59, 143], [53, 141], [43, 135], [38, 128], [35, 129], [31, 122], [22, 114], [20, 107], [10, 106], [1, 104], [8, 98], [16, 97], [22, 91], [21, 87], [15, 80], [8, 77], [20, 73], [25, 66], [25, 57], [13, 45], [17, 42], [28, 34], [31, 33], [36, 36], [37, 27], [41, 29], [41, 41], [44, 40], [46, 30], [45, 14], [40, 18], [38, 16], [44, 9], [43, 3]],
    [[-11, 131], [-12, 137], [-18, 140], [-11, 142], [-19, 146], [-28, 153], [-38, 149], [-38, 141], [-35, 137], [-32, 133], [-35, 117], [-31, 115], [-22, 114], [-14, 127]],
    [[83, -35], [81, -15], [70, -22], [60, -43], [65, -52], [76, -68], [79, -72]],
    [[58, -5], [53, 0], [51, 1], [50, -5], [54, -4], [55, -6]], [[45, 142], [41, 141], [35, 140], [33, 131], [35, 133], [39, 140], [43, 141]],
    [[-12, 49], [-25, 47], [-22, 43], [-15, 45]], [[-1, 109], [3, 116], [1, 119], [-4, 115], [-3, 110]], [[-6, 106], [-8, 114], [-8, 106]], [[5, 95], [-5, 104], [-6, 106], [2, 101]],
  ];
  const CLOUDS = Array.from({ length: 22 }, (_, i) => ({ la: (noise(i + 3300) - 0.5) * 150, lo: noise(i + 3301) * 360 - 180, w: 8 + 22 * noise(i + 3302), h: 3 + 6 * noise(i + 3303) }));
  function globePoint(la, lo, spin, tilt) {
    const p = la * PI / 180, l = lo * PI / 180 - spin, x0 = cos(p) * sin(l), y0 = sin(p), z0 = cos(p) * cos(l);
    return [x0, y0 * cos(tilt) - z0 * sin(tilt), y0 * sin(tilt) + z0 * cos(tilt)];
  }
  function earthGlobe(c, x, y, r, t, chrome = 0) {
    if (r < 2) return;
    const spin = t * 0.12, tilt = 0.38, L = [-0.55, -0.5];   // the sun up and to the left
    add(c, () => { glow(c, x, y, r * 1.6, '#5aa8ff', 0.4); glow(c, x - r * 0.3, y - r * 0.3, r * 1.25, '#bfe4ff', 0.25); });
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    // the ocean: deep blue, lighter toward the sun
    const oc = c.createRadialGradient(x + L[0] * r * 0.6, y + L[1] * r * 0.6, r * 0.05, x, y, r * 1.05);
    oc.addColorStop(0, '#3a9ae8'); oc.addColorStop(0.45, '#1a5ab0'); oc.addColorStop(1, '#06204e'); c.fillStyle = oc; c.fillRect(x - r, y - r, r * 2, r * 2);
    // land: each coastline projected; points round the back are pulled onto the limb so a continent turns over the edge
    const land = fade(c, x, y - r, x, y + r, '#7aa860', '#4a8a3e', '#2e6a2e');
    for (const poly2 of LANDS) {
      const pts = poly2.map(([la, lo]) => globePoint(la, lo, spin, tilt));
      if (!pts.some(p => p[2] > 0)) continue;
      c.beginPath();
      pts.forEach((p, k) => { let px = p[0], py = p[1]; if (p[2] < 0) { const m = hypot(px, py) || 1; px /= m; py /= m; } const sx = x + px * r, sy = y - py * r; k ? c.lineTo(sx, sy) : c.moveTo(sx, sy); });
      c.closePath(); c.fillStyle = land; c.fill();
      c.lineWidth = max(0.6, r * 0.006); c.strokeStyle = rgba('#d8f0c0', 0.35); c.stroke();
    }
    // deserts and dry belts: tan patches over the subtropics (Sahara, Arabia, Australia's heart, the American west)
    for (const [la, lo, w] of [[22, 10, 22], [24, 45, 10], [-24, 133, 12], [33, -110, 8], [40, 85, 14], [-23, 20, 7]]) {
      const p = globePoint(la, lo, spin, tilt); if (p[2] < 0.15) continue;
      c.save(); c.translate(x + p[0] * r, y - p[1] * r); c.scale(max(0.15, p[2]), 1); c.beginPath(); c.arc(0, 0, w * r / 90, 0, tau); c.restore();
      c.fillStyle = rgba('#d8b878', 0.55 * p[2]); c.fill();
    }
    // polar ice
    for (const sd of [1, -1]) { c.beginPath(); let first = true; for (let lo = -180; lo <= 180; lo += 15) { const p = globePoint(sd * 72, lo, spin, tilt); let px = p[0], py = p[1]; if (p[2] < 0) { const m = hypot(px, py) || 1; px /= m; py /= m; } first ? c.moveTo(x + px * r, y - py * r) : c.lineTo(x + px * r, y - py * r); first = false; } const pole = globePoint(sd * 90, 0, spin, tilt); c.lineTo(x + pole[0] * r, y - pole[1] * r); c.closePath(); c.fillStyle = rgba('#f4faff', 0.9); c.fill(); }
    // clouds: soft white streaks turning a little faster than the ground, flattened toward the limb
    for (const cl of CLOUDS) {
      const p = globePoint(cl.la, cl.lo, spin * 1.25 + 0.3, tilt); if (p[2] < 0.05) continue;
      const cx = x + p[0] * r, cy = y - p[1] * r, ang = atan2(-p[1], p[0]) + PI / 2;
      c.save(); c.translate(cx, cy); c.rotate(ang * (1 - p[2])); c.scale(1, 0.35 + 0.65 * p[2]);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, cl.w * r / 90); g.addColorStop(0, rgba(white, 0.75 * p[2])); g.addColorStop(1, rgba(white, 0));
      c.fillStyle = g; c.scale(1, cl.h / cl.w); c.beginPath(); c.arc(0, 0, cl.w * r / 90, 0, tau); c.fill(); c.restore();
    }
    // Kikaitopia's chrome gears pressing into the ground as the worlds fuse, turning with the globe
    if (chrome > 0) for (let i = 0; i < 26; i++) {
      const p = globePoint((noise(i + 61) - 0.5) * 120, noise(i + 60) * 360 - 180, spin, tilt), k = clamp(chrome * 1.6 - noise(i + 62), 0, 1);
      if (k <= 0 || p[2] < 0.1) continue;
      shadedGear(c, x + p[0] * r, y - p[1] * r, r * (0.04 + 0.06 * noise(i + 63)) * k * (0.5 + 0.5 * p[2]), 8, t * (i % 2 ? 1 : -1), CHROME);
    }
    // the night side, the sun's glint on the sea, and the terminator's warm edge
    const sh = c.createRadialGradient(x + L[0] * r * 0.9, y + L[1] * r * 0.9, r * 0.2, x + L[0] * r * 0.3, y + L[1] * r * 0.3, r * 1.9);
    sh.addColorStop(0, rgba(ink, 0)); sh.addColorStop(0.42, rgba(ink, 0)); sh.addColorStop(0.55, rgba('#3a1a2a', 0.35)); sh.addColorStop(0.72, rgba('#02040c', 0.85)); sh.addColorStop(1, rgba('#02040c', 0.95));
    c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2);
    add(c, () => { glow(c, x + L[0] * r * 0.45, y + L[1] * r * 0.45, r * 0.32, '#ffffff', 0.35); glow(c, x + L[0] * r * 0.45, y + L[1] * r * 0.45, r * 0.08, '#ffffff', 0.5); });
    // a few city lights on the night side of the land
    add(c, () => { for (let i = 0; i < 40; i++) { const p = globePoint(10 + 50 * noise(i + 3400), noise(i + 3401) * 360 - 180, spin, tilt); if (p[2] < 0.2) continue; const sx = p[0] + p[1] * 0.2; if (sx < 0.1) continue; disc(c, x + p[0] * r, y - p[1] * r, max(0.6, r * 0.008), rgba('#ffd890', 0.6 * min(1, sx))); } });
    c.restore();
    // the atmosphere: a thin bright rim on the lit side and a fainter one round the night side
    c.beginPath(); c.arc(x, y, r * 0.985, 0, tau); c.lineWidth = max(1, r * 0.035);
    c.strokeStyle = fade(c, x + L[0] * r, y + L[1] * r, x - L[0] * r, y - L[1] * r, rgba('#cfefff', 0.9), rgba('#5aa8ff', 0.5), rgba('#2a4a9a', 0.15)); c.stroke();
    c.beginPath(); c.arc(x, y, r * 1.02, 0, tau); c.lineWidth = max(1, r * 0.05); c.strokeStyle = rgba('#7ac4ff', 0.18); c.stroke();
  }
  function jar(c, x, y, w, h, col, seed, t) {
    c.save();
    c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.fillStyle = rgba('#e8f4ff', 0.16); c.fill();
    c.clip();
    for (let i = 0; i < 26; i++) { const px = x + (noise(seed + i) - 0.5) * w * 0.9, py = y - h * 0.62 * noise(seed + i + 1) - 4; disc(c, px, py, w * 0.09, [col, light(col, 0.4), WHEEL[i % 5], '#ffffff'][i % 4]); }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = rgba('#ffffff', 0.5); c.strokeRect(x - w / 2, y - h, w, h);
    line(c, [[x - w * 0.32, y - h * 0.9], [x - w * 0.32, y - h * 0.2]], rgba(white, 0.45), 3);
    c.fillStyle = fade(c, x - w / 2, 0, x + w / 2, 0, '#c8963a', '#ffe3a0', '#8a5a1a'); c.fillRect(x - w * 0.55, y - h - 10, w * 1.1, 12);
  }
  function a1Lab(b, c, t, u, S) {
    const { X, Y, f } = S, cu = ease(phase(u, 0, 4.8));
    const P = aim([lerp(0, 90, cu), lerp(350, 150, cu), lerp(-180, 494, cu)], [0, lerp(40, 140, cu), 900], 0, { f });
    b.fillStyle = '#05070c'; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const rows = 7, lit = i => lightUp(u, 0.6 + i * 0.32, 1.0 + i * 0.32), L = 420, Hh = 380, D = 1500;
    const all = rows ? clamp(lit(0) * 0.4 + lit(rows - 1) * 0.6, 0, 1) : 1;
    const wallC = tint('#0a0e16', '#3a4a5a', all), floorC = tint('#06080c', '#2a3440', all);
    face(b, P, [[-L, 0, -300], [L, 0, -300], [L, 0, D], [-L, 0, D]], q => vfade(b, q, floorC, tint(floorC, '#4a5a6a', 0.3 * all), deep(floorC, 0.4)));
    for (let x = -L; x <= L; x += 70) seg(b, P, [x, 0.5, -300], [x, 0.5, D], rgba('#5ff0d4', 0.08 * all), 1);
    face(b, P, [[-L, 0, D], [L, 0, D], [L, Hh, D], [-L, Hh, D]], q => vfade(b, q, deep(wallC, 0.3), wallC, tint(wallC, '#6a7a8a', 0.3)));
    for (const s of [-1, 1]) face(b, P, [[s * L, 0, -300], [s * L, 0, D], [s * L, Hh, D], [s * L, Hh, -300]], q => vfade(b, q, deep(wallC, 0.5), wallC, tint(wallC, '#6a7a8a', 0.2)));
    face(b, P, [[-L, Hh, -300], [L, Hh, -300], [L, Hh, D], [-L, Hh, D]], deep(wallC, 0.5));
    // ceiling light strips, front to back
    for (let i = 0; i < rows; i++) {
      const z = -150 + i * 230, k = lit(i);
      face(b, P, [[-260, Hh - 2, z], [260, Hh - 2, z], [260, Hh - 2, z + 40], [-260, Hh - 2, z + 40]], tint('#1a2230', '#eafcff', k));
      const q = P.proj([0, Hh - 10, z + 20]); if (q && k > 0) add(c, () => glow(c, q[0], q[1], P.f * 260 / q[2], '#bff4ff', 0.35 * k));
      const fq = P.proj([0, 1, z + 20]); if (fq && fq[2] > 220 && k > 0) pool(b, fq[0], fq[1], P.f * 260 / fq[2], P.f * 80 / fq[2], '#bff4ff', 0.25 * k);
    }
    // chalkboards on both side walls with world diagrams: circles linked by lines, little gears, notes
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
      const z0 = 200 + j * 560, z1 = z0 + 440, y0 = 110, y1 = 330, x = s * (L - 2);
      face(b, P, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], q => vfade(b, q, '#0e1c16', tint('#1a3428', '#244a3a', all), '#2a5444'), '#6a4a2a', 4);
      const pts = [];
      for (let k = 0; k < 7; k++) { const cz = lerp(z0 + 50, z1 - 50, noise(k + j * 9 + s * 3)), cy = lerp(y0 + 40, y1 - 40, noise(k + j * 9 + s * 3 + 1)), r = 14 + 22 * noise(k + j * 5); pts.push([x - s, cy, cz]);
        const ring = []; for (let a = 0; a <= 24; a++) { const q = P.proj([x - s, cy + cos(a / 24 * tau) * r, cz + sin(a / 24 * tau) * r]); if (q) ring.push(q); }
        if (ring.length > 2) line(b, ring, rgba('#f4f0e8', 0.7 * all), 1.4);
      }
      for (let k = 1; k < pts.length; k++) seg(b, P, pts[k - 1], pts[k], rgba('#f4f0e8', 0.45 * all), 1);
    }
    // pipes along the ceiling, cables slung between the light strips, swaying a little since the hatch opened
    for (const sd of [-1, 1]) for (const [py, w] of [[Hh - 34, 9], [Hh - 58, 6]]) {
      const a0 = P.proj([sd * 370, py, -300]), a1 = P.proj([sd * 370, py, D]);
      if (a0 && a1) { seg(b, P, [sd * 370, py, -300], [sd * 370, py, D], tint('#141a20', '#5a6a78', all), P.f * w / 700); seg(b, P, [sd * 370, py + w * 0.4, -300], [sd * 370, py + w * 0.4, D], rgba(white, 0.18 * all), P.f * w * 0.25 / 700); }
    }
    for (let i = 0; i < rows - 1; i++) for (const sd of [-1, 1]) {
      const q1 = P.proj([sd * (150 + 60 * noise(i + sd)), Hh - 4, -130 + i * 230]), q2 = P.proj([sd * (220 - 50 * noise(i + 4)), Hh - 4, 100 + i * 230]);
      if (q1 && q2 && q1[2] > 30 && q2[2] > 30) cable(b, q1, q2, P.f * (40 + 30 * noise(i + 9)) / q1[2], t, P.f * 6 / q1[2], '#06080c', max(1, P.f * 2.4 / q1[2]), i * 2 + sd);
    }
    // the workbenches: a monitor scrolling the parents' notes on the left, a welding arm on the right
    const benchL = { x0: -405, x1: -300, z0: 300, z1: 700, y1: 90, seed: 61 }, benchR = { x0: 300, x1: 405, z0: 320, z1: 680, y1: 90, seed: 62 };
    for (const bn of [benchL, benchR]) solid(b, P, bn, { pal: ['#10161c', tint('#2a343e', '#5a6a78', all), '#a8b8c8'], lit: 0 }, 600);
    const mon = [[-330, 100, 420], [-330, 100, 600], [-330, 210, 600], [-330, 210, 420]];
    face(b, P, mon, q => vfade(b, q, '#06221e', tint('#06221e', '#1a6a5a', all), '#2affd4'), '#1a2228', 3);
    for (let k = 0; k < 6; k++) { const yy = 120 + frac(k / 6 + t * 0.08) * 80; seg(b, P, [-331, yy, 440], [-331, yy, 440 + 120 * noise(k + floor(t * 0.08 + k / 6) * 7)], rgba('#bfffe8', 0.6 * all), 1.4); }
    const mq = P.proj([-330, 160, 510]); if (mq) add(c, () => glow(c, mq[0], mq[1], P.f * 140 / mq[2], '#2affd4', 0.25 * all));
    const sw = sin(t * 1.1) * 0.5 + 0.5, base3 = [350, 90, 500], sh = [350, 200, 500], el = [lerp(300, 280, sw), 170, lerp(470, 520, sw)], tip = [lerp(285, 265, sw), 104, lerp(480, 530, sw)];
    for (const [a3, b3, w] of [[base3, sh, 10], [sh, el, 8], [el, tip, 6]]) { seg(b, P, a3, b3, '#e3b23c', P.f * w / 600); seg(b, P, a3, b3, rgba(white, 0.35), P.f * w * 0.25 / 600); }
    const tq = P.proj(tip); if (tq && all > 0.4) { const sc = P.f / tq[2]; rim(c, tq[0], tq[1], 60 * sc, '#bfe8ff', 0.5 * all); sparks(c, tq[0], tq[1], t, 50, 22, 990, sc * 0.6, '#ffd08a', all, { spread: 2.6 }); }
    for (const [vx, vz] of [[-330, 900], [330, 1100], [-330, 1300]]) { const q = P.proj([vx, 0, vz]); if (q) steam(c, q[0], q[1], t, P.f / q[2], 4, vx + vz, '#cfe0ea', 0.3 * all, 0.2); }
    // the case of gears on the back wall: 4 rows of 7, every one turning except one blank slot
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) {
      const blank = r === 1 && k === 5, x = -270 + k * 90, y = 90 + r * 70, col = blank ? ['#2a2e34', '#5a5e66', '#7a7e86'] : [deep(WHEEL[(k + r) % 5], 0.55), WHEEL[(k + r) % 5], light(WHEEL[(k + r) % 5], 0.6)];
      gear3(b, P, [x, y, D - 6], [1, 0, 0], [0, 1, 0], 28, 10, blank ? 0.2 : t * 0.5 * ((k + r) % 2 ? 1 : -1), col, 4, { a: 0.3 + 0.7 * all });
    }
    // the pedestal rises with the Geartlinger
    const up = ease(phase(u, 2.2, 4.2)), ped = { x0: -60, x1: 60, z0: 760, z1: 880, y1: 6 + 120 * up, seed: 9 };
    solid(b, P, ped, { pal: ['#141a22', '#6a7a8a', '#dff4ff'], lit: 0 }, 600);
    const g = P.proj([0, ped.y1 + 60, 820]);
    if (g) { const sc = P.f * 0.6 / g[2]; geartlinger(c, g[0] - 30 * sc, g[1], sc, t * 0.4, 0, '#ffffff', 0.4 * up); bloom(c, g[0], g[1], 120 * sc, '#cfe8ff', 0.4 * up * breathe(t, 3.2, 0.3)); }
    // the hatch overhead, open
    const hq = P.proj([0, Hh + 2, -100]);
    if (hq && u < 1.6) add(c, () => glow(c, hq[0], hq[1], 300, '#ffd8a0', 0.5 * (1 - phase(u, 0.6, 1.6))));
  }
  const LOG = ['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman',
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman',
    'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger', 'magiranger', 'boukenger', 'gekiranger',
    'go-onger', 'shinkenger', 'goseiger', 'gokaiger', 'go-busters', 'kyoryuger', 'toqger', 'ninninger', 'zyuohger', 'kyuranger',
    'lupat', 'ryusoulger', 'kiramager'];
  const ERA_LIGHT = ['#ffb85a', '#7cc4ff', '#5ff0d4'];
  // The finished robot as a full 3D body for the flight and the landing: the rig's mecha in the log robot's colours,
  // with its red and white thruster wings behind the shoulders.
  // Plates use the four projected corners of their own bone. The rivets,
  // vents and visor follow the pose even on the reverse side of the fly-by.
  function robotPaint(c,part){
    const names=part.faces;
    if(!names)return;
    const navy='#071637',cobalt='#174cb9',silver='#dae9f8',red='#e21736',graphite='#273455';
    const u=part.unit,name=part.name;
    const shell=name==='head'||name==='chest'||name.startsWith('fore');
    const plateCol=shell?cobalt:name.startsWith('shin')||name.startsWith('pad')?red:part.col;
    const F=names.front;
    for(const side of ['back','left','right','end','start']){
      const q=names[side];if(!q||abs(space.area(q))<60)continue;
      const p=(x,y)=>mix(mix(q[0],q[1],x),mix(q[3],q[2],x),y);
      const fill=side==='end'&&name==='head'?navy:deep(plateCol,0.36);
      poly(c,q,vfade(c,q,light(fill,0.23),fill,deep(fill,0.55)),ink,max(0.51,u*0.34));
      line(c,[p(0.1,0.91),p(0.1,0.09),p(0.88,0.09)],'#a4c6ef',max(0.61,u*0.36));
      if(abs(space.area(q))<298)continue;
      for(let j=0;j<4;j++){
        const y=0.3+j*0.12;
        line(c,[p(0.22,y),p(0.8,y)],j===3&&shell?aqua:ink,max(0.93,0.89*u));
      }
    }
    if(!F)return;
    const at=(x,y)=>mix(mix(F[0],F[1],x),mix(F[3],F[2],x),y);
    const plate=(pts,col,w=0.54)=>{
      const q=pts.map(p=>at(...p));
      const [lo,hi]=space.span(q);
      poly(c,q,fade(c,0,lo,0,hi,light(col,0.61),col,deep(col,0.46),col),ink,max(0.49,w*u));
    };
    const stripe=(x1,y1,x2,y2,w,col)=>line(c,[at(x1,y1),at(x2,y2)],col,w*u);
    const bevel=(color,top,bottom,border=0)=>{
      const l=border,h=1-border,k=0.15;
      plate([[l+k,top],[h-k,top],[h,top+k],[h,bottom-k],[h-k,bottom],[l+k,bottom],[l,bottom-k],[l,top+k]],color);
      stripe(l+k,top,h-k,top,0.49,white);
    };
    const mirror=(d,pts,col,w)=>plate(pts.map(([x,y])=>[0.5+x*d,y]),col,w);
    const stud=(x,y,r,col)=>jewel(c,...at(x,y),max(0.63,r*u),col);
    if(name==='head'){
      bevel(navy,-0.07,1.15,-0.1);
      for(const d of sides){
        mirror(d,[[0,0.95],[0.27,1.13],[0.53,0.92],[0.62,0.18],[0.41,0.14],[0.34,0.68]],cobalt);
        mirror(d,[[0.32,0.51],[0.65,0.73],[0.61,0.01],[0.29,-0.03]],silver);
        mirror(d,[[0,0.74],[0.53,0.86],[0.51,0.59],[0.13,0.43],[0,0.46]],ink);
        mirror(d,[[0,0.71],[0.43,0.77],[0.38,0.59],[0.08,0.53],[0,0.57]],'#40ffb6',0.24);
        mirror(d,[[0,0.83],[0.83,1.47],[0.71,1.19],[0.11,0.74]],GOLD);
        mirror(d,[[0,0.51],[0.29,0.38],[0.2,0.11],[0,0.02]],silver);
      }
      for(let j=0;j<3;j++)stripe(0.36,0.22+j*0.078,0.64,0.22+j*0.078,0.82,graphite);
      bevel(red,-0.08,0.19,0.38);
      plate([[0.5,1.47],[0.68,0.98],[0.5,0.74],[0.32,0.98]],GOLD);
      stud(0.5,0.95,2.23,red);
      glow(c,...at(0.5,0.6),10*u,'#5fffb4',0.49);
    }else if(name==='chest'){
      bevel(navy,0,1,0);
      bevel(cobalt,0.23,1,-0.05);
      for(const d of sides){
        mirror(d,[[0.08,0.37],[0.52,0.84],[0.59,0.48],[0.41,0.12],[0.15,0.17]],red);
        mirror(d,[[0.03,0.32],[0.52,0.82],[0.68,1.15],[0.44,0.99],[0,0.57]],GOLD);
        mirror(d,[[0.16,0.77],[0.41,0.97],[0.3,1.02],[0.03,0.87]],silver);
        for(let j=0;j<3;j++)stripe(0.5+0.2*d,0.17+j*0.07,0.5+0.34*d,0.22+j*0.07,1,navy);
      }
      for(let j=0;j<4;j++)stripe(0.38,0.031+0.052*j,0.62,0.031+0.052*j,1.22,silver);
      const p=at(0.5,0.54);
      shadedGear(c,...p,10.4*u,12,0,BRASS,{glowA:0.27});
      stud(0.5,0.54,6.42,red);glint(c,...p,6*u,0.91,white);
    }else if(name==='hips'){
      bevel(navy,0,1);bevel(red,0.11,0.89,0.18);bevel(GOLD,0.22,0.75,0.31);
      stud(0.5,0.5,3.1,'#5cff9a');
    }else if(name.startsWith('pad')){
      bevel(red,-0.14,1.21,-0.12);
      stripe(0,0.71,1,0.71,2.74,navy);stripe(0,0.69,1,0.69,1.28,GOLD);
      for(let i=0;i<3;i++)stripe(0.22+i*0.24,0.11,0.15+i*0.24,0.51,1.64,silver);
    }else if(name.startsWith('hand')){
      bevel(navy,-0.1,1.21,-0.08);
      for(let i=0;i<4;i++)stripe(0.12+i*0.24,0.13,0.12+i*0.24,0.87,1.67,CHROME[1]);
    }else{
      bevel(graphite,0,1);
      bevel(plateCol,0.09,0.92,0.015);
      stripe(0.1,0.79,0.9,0.79,1.46,GOLD);
      stripe(0.12,0.74,0.88,0.74,0.96,ink);
      if(name.startsWith('shin')||name.startsWith('fore')){
        bevel(navy,0.18,0.72,0.19);
        for(let j=0;j<3;j++)stripe(0.32,0.32+0.11*j,0.68,0.32+0.11*j,1.72,j===1?aqua:silver);
      }else for(const x of [0.19,0.81])stripe(x,0.19,x,0.61,0.72,navy);
      for(const x of [0.17,0.83])stud(x,0.16,0.71,white);
    }
  }

  const ROBOT = figure('mecha', { tall: 1, build: 1.22, look: { suit: '#cdd7ed', trim: '#d23a2e', dark: '#1e2a52', accent: '#e9b949', visor: '#151b2a', eye: '#7ff4ff', light: [-0.4, 0.8, -0.5], decorate: robotPaint } });
  const HERO = { root: [0, -8, 0], chest: [-0.08, 0.28, 0], head: [-0.12, -0.3, 0], armR: [2.2, 0, -0.55], foreR: [0.5, 0, 0], armL: [0.35, 0, 0.6], foreL: [1.5, 0, 0],
    legL: [0.12, 0, 0.34], shinL: [-0.12, 0, 0], legR: [-0.12, 0, -0.32], shinR: [-0.1, 0, 0], footL: [0.05, 0, 0], footR: [0.05, 0, 0] };
  const FLY = { chest: [0.05, 0, 0], head: [-0.2, 0, 0], armR: [2.95, 0, -0.12], foreR: [0.1, 0, 0], armL: [0.25, 0, 0.3], foreL: [0.5, 0, 0],
    legL: [0.2, 0, 0.05], shinL: [-0.55, 0, 0], legR: [-0.15, 0, -0.05], shinR: [-0.2, 0, 0], footL: [0.5, 0, 0], footR: [0.4, 0, 0] };
  function robotBody(c, P, place, pose, t, o = {}) {
    const s = place.scale || 1, yaw = place.yaw || 0, J = ROBOT.solve(place, pose), top = J.chest.z, ch = J.chest.a;
    const R3 = [cos(yaw), 0, -sin(yaw)], B3 = [sin(yaw), 0, cos(yaw)], at = (o3, x, y, z) => [o3[0] + R3[0] * x * s + B3[0] * z * s, o3[1] + y * s, o3[2] + R3[2] * x * s + B3[2] * z * s];
    const spread = o.wings ?? 1;
    c.save(); c.globalAlpha *= o.a ?? 1;
    // the wings, behind: three shaped blades a side (a long red one, a white one, a short red one) that fan out with
    // spread, each with a gold leading edge, a seam down its middle and a lit edge, from a gold joint at the shoulder
    for (const side of [-1, 1]) {
      const root = at(top, side * 22, -6, 16), jq = P.proj(root);
      const blades = [[60 + 86 * spread, 66 + 34 * spread, 50, ['#6a0a12', '#d23a2e', '#ff9a8a']], [44 + 66 * spread, 30 + 20 * spread, 42, ['#7a8294', '#f0eee6', '#ffffff']], [30 + 44 * spread, -10 + 8 * spread, 34, ['#5a0a10', '#c0302a', '#ff8a7a']]];
      blades.forEach(([reach, rise2, depth, pal]) => {
        const tip = at(top, side * reach, rise2, depth + 12), back = at(top, side * reach * 0.62, rise2 - 70, depth + 6), mid = at(top, side * reach * 0.55, rise2 * 0.6 + 10, depth + 10);
        const q = [root, mid, tip, back].map(p => P.proj(p)); if (!q.every(Boolean)) return;
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.quadraticCurveTo((q[2][0] + q[3][0]) / 2 + (q[2][1] - q[3][1]) * 0.15, (q[2][1] + q[3][1]) / 2, q[3][0], q[3][1]); c.closePath();
        c.fillStyle = fade(c, q[0][0], q[0][1], q[2][0], q[2][1], pal[0], pal[1], pal[2]); c.fill(); c.lineWidth = 1.2; c.strokeStyle = rgba('#1a0808', 0.6); c.stroke();
        const w = max(1, P.f * 3 * s / max(60, q[0][2]));
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.lineWidth = w; c.strokeStyle = '#e9b949'; c.stroke(); c.lineWidth = w * 0.35; c.strokeStyle = rgba('#fff4c0', 0.9); c.stroke();
        feathers(c,...q,w,side);
        line(c, [q[0], [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2]], rgba(ink, 0.25), max(0.6, w * 0.4));
      });
      if (jq) { const jr = max(2, P.f * 9 * s / max(60, jq[2])); disc(c, jq[0], jq[1], jr, fade(c, jq[0] - jr, jq[1] - jr, jq[0] + jr, jq[1] + jr, '#fff1b8', '#e9b949', '#8a5e12')); }
    }
    const r = ROBOT.draw(c, P, place, pose, t, o.look ? { look: o.look } : undefined);
    c.restore();
    void ch;
    return r;
  }
  // Thruster flames under both feet (screen joints), length k.
  function feetThrust(c, J, size, t, k) {
    if (!J || k <= 0) return;
    for (const f of ['footL', 'footR']) {
      const p = J[f]; if (!p) continue;
      bloom(c, p[0], p[1] + size * 0.2, size * 1.4, '#ffd8a0', 0.8 * k);
      const pts = []; for (let i = 0; i <= 10; i++) pts.push([p[0] + size * 0.15 * sin(t * 30 + i), p[1] + size * 0.3 + i * size * 0.9 * k]);
      add(c, () => ribbon(c, pts, size * 1.1, '#ffb070', 0.5 * k));
      add(c, () => ribbon(c, pts.slice(0, 6), size * 0.5, '#fff4e0', 0.75 * k));
    }
  }
  const eraOf = i => i < 9 ? 0 : i < 39 ? 1 : 2;       // Showa to Liveman, Heisei to Lupinranger VS Patranger, then Reiwa
  const RS = 1.6, RW = sy => [0, (548 - sy) * RS, 0];
  // Where each of the 41 parts sits on the robot (robot units), read from the drawn robot when the browser can, or
  // spread up the body otherwise.
  let PARTPOS = null;
  function partPositions(frame) {
    if (PARTPOS) return PARTPOS;
    const out = [];
    try {
      const svg = frame.firstElementChild;
      for (let n = 1; n <= 41; n++) { const g = svg.querySelector(`[data-part-number="${n}"]`), bb = g.getBBox(); out.push([bb.x + bb.width / 2, bb.y + bb.height / 2]); }
      PARTPOS = out;
    } catch {
      for (let n = 1; n <= 41; n++) out.push([200 + (n % 2 ? -1 : 1) * 40 * noise(n + 3), 540 - n * 12]);
    }
    return out;
  }
  // Slow fireworks in the five colours: a burst every so often that opens, droops and fades over three seconds.
  function fireworks(c, X, Y, t, t0, t1, a = 1) {
    if (a <= 0) return;
    for (let i = 0; i < 14; i++) {
      const at = t0 + i * (t1 - t0) / 14, k = phase(t, at, at + 3.2);
      if (k <= 0 || k >= 1) continue;
      const cx = (noise(i + 1400) - 0.5) * X * 1.6, cy = -Y * (0.25 + 0.45 * noise(i + 1401)), col = WHEEL[i % 5], R = 160 + 140 * noise(i + 1402);
      if (k < 0.15) { const rk = k / 0.15; add(c, () => glow(c, cx, cy + (1 - rk) * Y * 0.8, 10, light(col, 0.5), 0.8 * a)); continue; }
      const e = ease((k - 0.15) / 0.85), fadeK = (1 - e) * a;
      add(c, () => {
        for (let j = 0; j < 46; j++) { const an = j / 46 * tau + i, d = R * e * (0.8 + 0.2 * noise(j + i)), x = cx + cos(an) * d, y = cy + sin(an) * d + 120 * e * e;
          const tail=0.16*d*(1-k);
          line(c,[[x-tail*cos(an),y-tail*sin(an)-14*k],[x,y]],rgba(col,fadeK),3.5);
          glow(c,x,y,17,col,0.82*fadeK); if (j % 3 === 0) glow(c, x, y, 2.5, white, 0.8 * fadeK); }
        glow(c, cx, cy, R * 0.6, col, 0.12 * fadeK);
      });
    }
  }
  function bay(b, c, P, X, Y, t, o) {
    const W = 1400, H = 1900, z0 = -1700, z1 = 1300, roof = o.roof || 0;
    b.fillStyle = '#05060a'; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    face(b, P, [[-W, 0, z0], [W, 0, z0], [W, 0, z1], [-W, 0, z1]], q => vfade(b, q, '#1a2228', '#0e1418', '#05080a'));
    for (let x = -W; x <= W; x += 140) seg(b, P, [x, 0.5, z0], [x, 0.5, z1], rgba('#5ff0d4', 0.06), 1);
    face(b, P, [[-W, 0, z1], [W, 0, z1], [W, H, z1], [-W, H, z1]], q => vfade(b, q, '#0a1014', '#16222a', '#22323c'));
    for (const s of [-1, 1]) face(b, P, [[s * W, 0, z0], [s * W, 0, z1], [s * W, H, z1], [s * W, H, z0]], q => vfade(b, q, '#080c10', '#121c22', '#1c2a32'));
    // the roof: two doors that slide apart onto a starry sky
    const gap = 900 * roof;
    if (roof > 0) {
      const sky = [[-gap, H + 2, z0], [gap, H + 2, z0], [gap, H + 2, z1], [-gap, H + 2, z1]];
      face(b, P, sky, q => vfade(b, q, '#1a2048', '#0a0e24', '#04050e'));
      for (let i = 0; i < 80; i++) { const q = P.proj([(noise(i + 1500) - 0.5) * gap * 2, H + 4, lerp(z0, z1, noise(i + 1501))]); if (q) disc(b, q[0], q[1], 1.2, rgba(white, 0.7)); }
    }
    face(b, P, [[-W, H, z0], [-gap, H, z0], [-gap, H, z1], [-W, H, z1]], '#0c1216');
    face(b, P, [[gap, H, z0], [W, H, z0], [W, H, z1], [gap, H, z1]], '#0c1216');
    // ceiling light bars in era order along the bay, coming on one after another
    for (let i = 0; i < 12; i++) {
      const z = z0 + 160 + i * 240, era = i < 4 ? 0 : i < 8 ? 1 : 2, k = (o.lights || (() => 1))(i), col = ERA_LIGHT[era];
      for (const s of [-1, 1]) {
        const x = s * (gap + 200 + 200 * (1 - roof));
        face(b, P, [[x - 140, H - 2, z], [x + 140, H - 2, z], [x + 140, H - 2, z + 40], [x - 140, H - 2, z + 40]], tint('#1a2028', col, k));
        const q = P.proj([x, H - 20, z + 20]); if (q && k > 0) add(c, () => glow(c, q[0], q[1], P.f * 380 / q[2], col, 0.4 * k));
        const fq = P.proj([x * 0.6, 1, z + 20]); if (fq && fq[2] > 300 && k > 0) pool(b, fq[0], fq[1], P.f * 360 / fq[2], P.f * 120 / fq[2], col, 0.22 * k);
      }
    }
    // trusses and catwalk rails on both walls
    for (const s of [-1, 1]) for (let z = z0 + 100; z < z1; z += 300) seg(b, P, [s * (W - 4), 0, z], [s * (W - 4), H, z], '#2a3a44', 3);
    for (const s of [-1, 1]) seg(b, P, [s * (W - 4), 760, z0], [s * (W - 4), 760, z1], '#e3b23c', 4);
    const pq = P.proj([0, 0, 0]); if (pq) { pool(b, pq[0], pq[1], P.f * 700 / pq[2], P.f * 160 / pq[2], o.pad || '#5ff0d4', 0.35); ringOn(b, P, 0, 0, 520, rgba('#5ff0d4', 0.6), 3, 1); }
    // hazard ring and floor markings round the pad
    ringOn(b, P, 0, 0, 600, rgba('#e3b23c', 0.7), 5, 1, 60); ringOn(b, P, 0, 0, 640, rgba('#1a1a1a', 0.8), 5, 1, 60);
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * tau; seg(b, P, [cos(a0) * 600, 1, sin(a0) * 600], [cos(a0) * 640, 1, sin(a0) * 640], i % 2 ? '#e3b23c' : '#141414', 4); }
    const items = [];
    // the gantry towers either side of the robot, their arms holding its shoulders until they swing clear
    const swing = o.gantry || 0;
    for (const sd of [-1, 1]) {
      const gx = sd * 620, tw = { x0: gx - 60, x1: gx + 60, z0: -60, z1: 60, y1: 1150, seed: 40 + sd };
      items.push({ d: depthKey(P, [gx, 500, 0]), draw: () => {
        solid(b, P, tw, { pal: ['#0e1418', '#3a4a54', '#9ab4c0'], lit: 0.4 }, 900);
        for (let y = 80; y < 1150; y += 120) { seg(b, P, [gx - 61, y, -61], [gx + 61, y + 120, -61], '#22303a', 2); seg(b, P, [gx + 61, y, -61], [gx - 61, y + 120, -61], '#22303a', 2); }
        for (const ay of [520, 840]) {
          const reach = lerp(300, 40, swing), end = [gx - sd * reach, ay, lerp(0, -260, swing)];
          solid(b, P, { x0: min(gx, end[0]) - 0, x1: max(gx, end[0]), z0: end[2] - 22, z1: end[2] + 22, y0: ay - 22, y1: ay + 22, seed: ay }, { pal: ['#141a20', '#e3b23c', '#fff0b0'], lit: 0 }, 900);
          const q = P.proj(end); if (q) { bloom(b, q[0], q[1], P.f * 26 / q[2], '#ffb070', 0.4); if (swing < 0.6) sparks(c, q[0], q[1], t, 24, 12, ay + sd * 7, P.f / q[2] * 0.7, '#ffc070', 1 - swing / 0.6, { spread: 2.8 }); }
        }
        const bq = P.proj([gx, 1170, 0]); if (bq) { const k = 0.5 + 0.5 * sin(t * 1.4 + sd); add(c, () => glow(c, bq[0], bq[1], P.f * 70 / bq[2], '#ff7a3a', 0.35 + 0.25 * k));
          // the beacon on top turns once the launch sequence starts: a short soft beam sweeping round
          if (o.roof > 0) { const an = t * 2.2 + sd, len = P.f * 520 / bq[2]; shafts(c, bq[0], bq[1], { angle: an, spread: 0.08, length: len, n: 1, width: P.f * 50 / bq[2], col: '#ff8a3a', a: 0.3 * min(1, o.roof * 3), t, seed: 60 + sd, motes: 0 }); } }
      } });
    }
    // crew on the catwalks, small and dark against the lit walls
    for (let i = 0; i < 10; i++) {
      const sd = i % 2 ? 1 : -1, pl = { x: sd * (W - 60), y: 760, z: -1200 + i * 220, yaw: sd * PI / 2 + 0.3 * sin(t * 0.5 + i), scale: 0.5 };
      items.push({ d: depthOf(P, pl), draw: () => PEOPLE[i % 3].draw(b, P, pl, frac(t * 0.2 + noise(i)) < 0.5 ? cycle('walk', t * 0.8 + i) : idle('stand', t, i), t, { look: { suit: '#e8743a', trim: '#f2f2f2', visor: '#2a2e38' } }) });
    }
    // cables hanging from the roof in long sags
    for (let i = 0; i < 6; i++) {
      const x0 = (i - 2.5) * 380, z0 = -800 + 300 * noise(i + 2200), pts = [];
      for (let k = 0; k <= 16; k++) { const u2 = k / 16, sw = sin(u2 * PI) * 30 * sin(t * 0.7 + i), q = P.proj([x0 + u2 * 260 + sw, H - 30 - sin(u2 * PI) * (260 + 120 * noise(i)), z0 + u2 * 400]); if (q) pts.push(q); }
      items.push({ d: depthKey(P, [x0, H - 200, z0]), draw: () => { if (pts.length > 2) line(b, pts, '#0a0e12', 3); } });
    }
    paint(items);
    // light shafts from the lit bars, dust in them, and steam from the floor vents
    for (let i = 0; i < 12; i += 2) {
      const z = z0 + 160 + i * 240, k = (o.lights || (() => 1))(i), q = P.proj([0, H - 20, z + 20]), fq = P.proj([0, 0, z + 20]);
      if (q && fq && k > 0 && q[2] > 200) shafts(c, q[0], q[1], { angle: atan2(fq[1] - q[1], fq[0] - q[0]), spread: 0.35, length: hypot(fq[0] - q[0], fq[1] - q[1]), n: 4, width: P.f * 500 / q[2], col: ERA_LIGHT[i < 4 ? 0 : i < 8 ? 1 : 2], a: 0.16 * k, t, seed: i * 5, motes: 25 });
    }
    for (let i = 0; i < 8; i++) {
      const vx = (i % 2 ? 1 : -1) * (760 + 160 * noise(i + 2300)), vz = -1200 + i * 300, q = P.proj([vx, 0, vz]); if (!q) continue;
      const sc2 = P.f / q[2];
      for (let k = 0; k < 4; k++) { const ph = frac(t * 0.3 + k / 4 + noise(i)); glow(c, q[0] + 20 * sc2 * sin(t + k), q[1] - ph * 260 * sc2, (40 + 120 * ph) * sc2, '#c8d8e0', 0.35 * (1 - ph)); }
    }
  }
  // the robot as a billboard in a space shot, standing at world (0, lift, 0); returns { at(q), z } for robot units
  function robotIn(P, frame, place, lift = 0, a = 1) {
    const rq = P.proj([0, RW(223)[1] + lift, 0]);
    if (!rq) { place(frame, 0, 0, 0.01, 0, 0); return null; }
    const z = P.f * RS / rq[2];
    place(frame, rq[0], rq[1], z, 0, a);
    return { at: q => [rq[0] + (q[0] - 200) * z, rq[1] + (q[1] - 223) * z], z, x: rq[0], y: rq[1] };
  }
  function thrust(c, rob, t, k, t0 = 0) {
    if (!rob || k <= 0) return;
    for (const fx of [158, 242]) {
      const p = rob.at([fx, 556]), z = rob.z;
      bloom(c, p[0], p[1], 40 * z + 8, '#ffd8a0', 0.8 * k);
      const pts = []; for (let i = 0; i <= 10; i++) pts.push([p[0] + 6 * z * sin(t * 30 + i), p[1] + i * 26 * z * k]);
      add(c, () => ribbon(c, pts, 28 * z + 4, '#ffb070', 0.5 * k));
      add(c, () => ribbon(c, pts.slice(0, 6), 12 * z + 2, '#fff4e0', 0.7 * k));
    }
  }


  const sides=[-1,1], aqua='#6ff5ff', copper='#ff8842';
  const worldColour=i=>i<3?['#ff9b54','#df95ff','#5debe7'][i]:i===44?white:keyCol(LOG[i-3])[1];
  function veil(c,a,draw){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);draw();c.restore();
  }
  function jewel(c,x,y,r,col){
    if(r<=0)return;
    const g=c.createRadialGradient(x-r*0.33,y-r*0.49,0,x,y,r);
    for(const [stop,tone] of [[0,white],[0.26,light(col,0.42)],[0.57,col],[0.86,deep(col,0.68)],[1,col]])
      g.addColorStop(stop,tone);
    disc(c,x,y,r,g);disc(c,x-r*0.35,y-r*0.48,r*0.13,white);
  }
  function shock(c,x,y,r,u,col){
    if(u<=0||u>=1)return;
    const f=1-(1-u)**3;
    veil(c,(1-u)**1.3,()=>{
      ring(c,x,y,r*f,col,5+17*(1-u));ring(c,x,y,r*f*0.91,white,2);
      glow(c,x,y,r*0.81,col,0.57);
      for(let i=0;i<128;i++){
        const a=i*2.4,d=r*(0.27+noise(i+734)*1.13);
        const pt=v=>[x+cos(a)*v*d,y+sin(a)*v*d+u*u*r*0.68];
        line(c,[pt(f*(0.76+0.21*noise(i))),pt(f)],i%3?col:goldH,1+3*noise(i+15));
      }
    });
  }
  function current(c,p,q,col,t,w){
    if(w<0.08)return;
    const dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy);
    push(c,p[0],p[1],1,atan2(dy,dx));
    rect(c,0,-w*3,l,6*w,fade(c,0,-3*w,0,3*w,rgba(col,0),col,rgba(col,0)));
    line(c,[[0,0],[l,0]],white,w*0.32);
    for(let i=0;i<12;i++){
      const x=l*frac(t*0.95+i/12);
      line(c,[[x,-w],[x+4,w]],goldH,w*0.32);
    }
    c.restore();
  }
  // Same counter and the same marble in the first and last shots.
  // The last sweet escapes the empty slot at the top right of a 7 x 6 rack.
  function marble(c,x,y,r,t){
    push(c,x,y,r,t);
    jewel(c,0,0,1,GOLD);
    for(let i=0;i<5;i++){
      c.rotate(tau/5);
      silhouette(c,'M0 0Q-.62 -.38 -.05 -.87Q-.25 -.35 0 0',WHEEL[i]);
    }
    disc(c,0,0,0.24,goldH);c.restore();
    glint(c,x-r*0.41,y-r*0.51,r*0.41,0.94,white);
  }
  function cafe(b,c,X,Y,t,u,closing){
    const turn=closing?0:rise(u,4,11);
    const scale=closing?1.12+0.21*rise(u,0,6):1.34-0.35*rise(u,0,5)+0.68*rise(u,9,13);
    const run=closing?0:rise(u,6,12.7);
    const ceiling=hypot(X,Y)+315;
    const cx=lerp(243,512,run);
    full(b,X,Y,'#35172c');
    push(b,-cx*scale*run-85*run,0,scale,-turn*0.32);
    rect(b,-ceiling,-ceiling,2*ceiling,2*ceiling,fade(b,0,-775,0,300,'#240f28','#aa5342','#421529'));
    // Street-facing bay window and brass mullions.
    for(let i=0;i<4;i++){
      const x=66+i*164;
      rect(b,x,-642,157,702,fade(b,0,-587,0,60,...(closing?['#251951','#ff816c','#ffd683']:['#2756aa','#82d9ff','#fff6d3'])));
      for(let j=0;j<6;j++){
        const h=115+153*noise(i*7+j);
        rect(b,x+j*26,60-h,28,h,closing?'#61355c':'#6298b1');
        if(closing)for(let k=0;k<h/14;k++)rect(b,x+j*26+5,46-k*14,8,6,goldH);
      }
      rect(b,x-7,-642,7,698,GOLD);
    }
    for(const y of [-420,-151,34])rect(b,52,y,682,14,brass(b,y,14));
    for(let j=0;j<3;j++){
      const y=-409+j*200;
      for(let i=0;i<12;i++){
        const x=-67-126*i;
        jar(b,x,y,86,92+noise(j+i)*64,WHEEL[(i+j)%5],i+j*41,t);
      }
      rect(b,-ceiling,y,ceiling+27,27,brass(b,y,27));
    }
    for(let i=-13;i<13;i++){
      const x=i*90;
      const col=i%2?'#b8143a':'#ffe3ac';
      rect(b,x,-ceiling,90,ceiling-467,col);
      disc(b,x+45,-467,45,enamel(b,-474,52,col));
    }
    for(const x of [-376,392]){
      const angle=0.064*sin(t*1.61+x)+turn*0.52;
      push(b,x,-559,1,angle);
      line(b,[[0,0],[0,222]],ink,6);
      jewel(b,0,241,36,goldH);glow(b,0,248,172,GOLD,0.7);
      silhouette(b,'M-76 235 Q-63 138 0 155 Q63 138 76 235 Z',brass(b,152,79),ink,5);
      b.restore();
    }
    shafts(b,552,-520,{angle:2.19,spread:0.72,length:1525,n:7,col:'#ffce77',a:0.27,width:205,t});
    rect(b,-ceiling,185,2*ceiling,ceiling,fade(b,0,185,0,501,'#ffd99b','#b44f1d','#43141b','#150d20'));
    for(let j=0;j<15;j++)rect(b,-ceiling,190+j*j,2*ceiling,2,'#88311555');
    sweets(b,X,290,t);
    // Domed glass cylinder. The pinwheel on the marble is the five-colour clutch.
    const jx=-112;
    push(b,jx,184);
    pool(b,0,0,223,24,ink,0.7);
    silhouette(b,'M-164 -13V-335 Q-164 -367 -127 -371V-397H127V-371 Q164 -367 164 -335 V-13Q164 1 125 1 H-125 Q-164 1 -164 -13',
      fade(b,-164,0,164,0,'#6cabc2c0','#dafff94d','#16214fc7','#31648bac','#faffff80'),goldH,4);
    for(let i=0;i<41;i++){
      const x=(i%7-3)*43,y=-31-floor(i/7)*43;
      jewel(b,x,y,21,WHEEL[i%5]);
      ring(b,x,y,16,'#fff9bd80',2);
    }
    for(const x of [-147,136]){
      rect(b,x,-321,10,256,'#ffffed8a');rect(b,x+13,-307,3,143,white);
    }
    const lid=closing?1-rise(u,2.6,4.1):gate(u,0.7,1.9,4.2,6);
    push(b,0,-394-67*lid,1,0.12*lid);
    fittings(b,-144,-24,288,49,GOLD);jewel(b,0,-38,24,'#ef3649');b.restore();
    b.restore();
    const settle=closing?rise(u,0.22,2.72):1-rise(u,1.7,4.7);
    const p=settle>0.56
      ?mix([jx+98,-413],[jx+129,-62],rise(settle,0.56,1))
      :curve([cx,164],[421,-547],[jx+98,-413],settle/0.56);
    const bounce=closing?0:gate(u,4.7,4.72,5.4,6)*abs(sin((u-4.7)*8))*47;
    pool(b,cx,188,59,9,ink,0.52*(1-settle));
    marble(b,p[0],p[1]-bounce,21,t*1.18+cx/21);
    if(closing)title(b,jx,-132,'42',55,rise(u,3.1,4));
    b.restore();
    ambient(c,X,Y,t,goldH,86,665,0.41);
  }

  // Two renderings share one street grid. Until the counterweight drops,
  // the machine half can only be seen inside the moving window.
  function tiltStreet(b,c,X,Y,t,u){
    const roll=gate(u,5,11,12,17)*PI/2;
    const h=rise(u,9,18), z=-292+u*115+990*h;
    const eye=[41*sin(u*0.64),25+43*rise(u,0,7)+617*h,z];
    const P=aim(eye,[0,49+127*rise(u,0,8)+117*h,z+642],0,{f:651});
    const R=hypot(X,Y);
    push(b,0,0,1,roll);
    const extent=roll===0?[X,Y]:[R,R];
    const wave=s=>rise(u-s.cz/800,2,6);
    city(b,c,P,...extent,t,{grow:wave,lamps:0.5,sunAz:0.19});
    const size=rise(u,0,2.3);
    if(u<6.2){
      const r=lerp(180*size,R*1.34,rise(u,2.7,6.2));
      const x=-110+112*sin(u),y=-44;
      b.save();
      b.beginPath();b.rect(x-r,y-1.41*r,2*r,2.82*r);b.clip();
      city(b,c,P,...extent,t,{pal:DUSK,lit:0.96,lamps:1,grow:()=>1,birds:false});
      b.restore();
      for(const d of sides){
        const dx=x+d*r;
        fittings(b,dx-13,y-1.41*r,26,2.82*r,'#737689');
        line(b,[[dx,y-r*1.41],[dx,y+1.41*r]],aqua,3);
        line(b,[[x-r,y+d*1.41*r],[x+r,y+d*1.41*r]],GOLD,10);
      }
      line(b,[[x-r,y+r],[x+0.36*r,y-r*1.41]],'#f4fdff55',24);
    }
    // Cogs cut into the road. Their teeth move past the near edge of the lens.
    for(let i=9;i>=0;i--){
      const worldZ=340+i*374;
      if(worldZ<z+57||u<3.2+i*0.78)continue;
      const a=rise(u,3.2+i*0.78,5.1+i*0.78);
      gear3(b,P,[0,2,worldZ],[1,0,0],[0,0,1],57*a,18,t*(i%2?1:-1),BRASS,4);
    }
    b.restore();
    const q=gate(u,0,0.75,5.4,7.6);
    if(q>0)marble(c,88*sin(u),236-161*rise(u,1,6),q*42,t*2);
    if(u>11)streaksAlong(c,X,Y,t,gate(u,11,15,16.4,18),aqua);
  }
  function streaksAlong(c,X,Y,t,a,col){
    if(a<=0)return;
    for(let i=0;i<172;i++){
      const v=frac(t*(0.28+noise(i+11)*0.45)+noise(i)),angle=i*2.4;
      const r=(0.11+v*v)*hypot(X,Y);
      line(c,[polar(0,0,angle,r),polar(0,0,angle,r*(1+0.38*a))],rgba(i%3?col:white,a*v*0.78),1+v*2);
    }
  }
  function chamber(c,X,Y,t){
    full(c,X,Y,fade(c,0,-Y,0,Y,'#06081a','#11304a','#181124','#070815'));
    for(const d of sides){
      for(let j=0;j<8;j++){
        const x=d*(485+212*j);
        for(let i=-4;i<=4;i++){
          fittings(c,x-87,i*269-120,174,238,'#22334c');
          shadedGear(c,x,i*269,77,16,d*t*0.33,CHROME,{a:0.55});
          for(let k=-2;k<=2;k++)rect(c,x+k*24-8,i*269+94,16,4,WHEEL[k+2]);
        }
      }
    }
    for(let i=0;i<3;i++)ring(c,0,0,352+i*26,i===1?GOLD:'#47627f',3);
    rimLights(c,0,0,395,t);
    shafts(c,0,-Y,{angle:1.5,spread:1.5,n:12,length:Y*2.2,col:aqua,width:164,a:0.19,t});
  }

  // The transparent cover follows the launcher. All five loads end in
  // the rotating drum's local coordinates, even while the camera moves.
  function crank(b,c,X,Y,t,u){
    chamber(b,X,Y,t);
    const wind=rise(u,10,18),cut=gate(u,6,8,13.8,16.5);
    const aimUp=rise(u,15,20),recoil=gate(u,20,20.24,20.3,21.6);
    const spin=wind*PI*5.2+u*0.18;
    const angle=-0.09-1.27*aimUp-0.17*recoil;
    const s=2.88+cut*1.25-aimUp*0.41;
    const x=-103+aimUp*44,y=23+aimUp*147+recoil*101;
    push(b,x,y,s,angle);
    geartlinger(b,0,0,1,spin,0,white,wind);
    const trainParts=chain(21,-21,-0.12,[13,9,12,8,11,8,7,7],0,0);
    if(cut)veil(b,cut,()=>{
      silhouette(b,'M17 -45H102L123 -27H167V1H22Z','#051c32ea',aqua,1);
      drawTrain(b,trainParts,spin,BRASS,{a:0.98});
      for(let j=0;j<6;j++)rect(b,117+j*8,-18,4,13,j/6<wind?aqua:'#45556a');
    });
    for(let i=0;i<5;i++){
      const a=i*tau/5-PI/2+spin;
      const inPlace=rise(u,1+i*0.82,2.59+i*0.82);
      const p=polar(21,-21,a,27);
      const q=curve(polar(21,-21,a-spin,365),polar(21,-21,a-spin+0.72,166),p,inPlace);
      const col=WHEEL[i];
      disc(b,...p,13,'#020611');
      if(inPlace>0){
        const r=lerp(31,13.2,inPlace);
        shadedGear(b,...q,r,12,-spin*2,col,{glowA:0.52,glowCol:col});
        jewel(b,...q,r*0.47,col);
        shock(b,...p,22,phase(u,2.59+i*0.82,3.32+i*0.82),col);
      }
    }
    const extend=gate(u,6.5,8.8,15,17);
    if(extend>0){
      const a=spin*0.67,lever=polar(21,-21,a,76*extend);
      line(b,[[21,-21],lever],ink,13);
      line(b,[[21,-21],lever],brass(b,-48,64),9);
      line(b,[[21,-21],lever],goldH,1.3);
      jewel(b,...lever,11,'#dc2828');
      if(wind>0)current(b,[21,-21],[192,-8],aqua,t,wind*1.61);
    }
    disc(b,21,-21,16,brass(b,-37,32));disc(b,21,-21,13,night);
    title(b,21,-21,'45',14);
    b.restore();
    const muzzle=turn([192*s,-8*s],angle);
    const p=[x+muzzle[0],y+muzzle[1]];
    const glowA=gate(u,15.9,20,20.2,21.8);
    glow(c,...p,156,white,0.61*glowA);glint(c,...p,61,glowA);
    if(u>20){
      const q=[p[0]+(u-20)*150,p[1]-(u-20)*972];
      current(c,p,q,goldH,t,25*(1-rise(u,20.3,22)));
      shock(c,...p,356,phase(u,20,21.9),goldH);
    }
  }
  // A moving shot up through the lab floors. The fired gear fits the
  // enormous square-ended spindle at the centre of a cloudy sky.
  function hitSky(b,c,X,Y,t,u){
    const climb=rise(u,0,6.8),catchPin=rise(u,6,9.2),spin=rise(u,8.3,13);
    const x=152*sin(u*1.31)*(1-climb),y=172*(1-climb);
    full(b,X,Y,fade(b,0,-Y,0,Y,'#081739','#3065ad','#ffbb77'));
    const R=hypot(X,Y);
    push(b,0,0,1,spin*1.71);
    for(let i=0;i<37;i++){
      const a=tau*i/37;
      const d=147+noise(i+19)*R;
      cloud(b,d*cos(a),d*sin(a),0.69+1.4*noise(i),'#fff7db','#9d77a5',white,0.54);
    }
    shadedGear(b,0,0,125+305*climb,36,spin*PI*1.2,BRASS,{a:climb,spokes:9});
    if(climb)rimLights(b,0,0,391*climb,t,climb);
    b.restore();
    if(u<6.2){
      for(let i=9;i>=0;i--){
        const z=1.7+i-u*1.82;
        if(z<0.07)continue;
        const r=507/z;
        b.save();b.beginPath();b.rect(-X,-Y,2*X,2*Y);gearPath(b,x,y,r,18,0.21*u,0.12);
        b.fillStyle=fade(b,0,-Y,0,Y,'#344868','#17192a','#080616');b.fill('evenodd');
        for(let j=0;j<16;j++){
          const a=j*PI/8+u*0.21;
          const p=polar(x,y,a,r*1.08);
          line(b,[p,polar(x,y,a,r*1.44)],j%2?GOLD:aqua,r*0.013);
        }
        b.restore();
      }
    }
    const r=89+61*catchPin;
    for(let i=0;i<5;i++){
      const pts=series(39,j=>{
        const v=(38-j)/38;
        return polar(x,y+v*Y*1.32*(1-catchPin),i*tau/5+t*3-v*4,r*0.61+v*86);
      });
      ribbon(c,pts,13*(1-catchPin),WHEEL[i],1-catchPin);
    }
    shadedGear(c,x,y,r,18,t+spin*PI*1.2,CHROME,{glowA:0.62,glowCol:aqua});
    disc(c,x,y,r*0.58,night);title(c,x,y,'45',r*0.72);
    shock(c,0,0,528,phase(u,8.6,11.1),GOLD);
    streaksAlong(c,X,Y,t,gate(u,0,1.4,6.4,9.8),aqua);
  }

  async function charge({rotor}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const box=rotor.getBoundingClientRect();
    const start=[(box.left+box.width/2)/k-X,(box.top+box.height*106/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('zenkaiger','after'),-120,-106,240,545);
    const home=[-X+92,-Y+95];
    await shoot(75000,(b,c,t)=>{
      const enter=rise(t,0,1.4),close=gate(t,32,34,39.5,41.8);
      const p=mix(start,mix(home,[0,-137],close),enter);
      const size=lerp(box.width/240/k,0.32+0.92*close,enter);
      const keyAlpha=1-rise(t,39.5,41.5);
      const roll=rise(t,37.1,39.6)*PI/2;
      p[0]+=154*roll/(PI/2);p[1]+=137*roll/(PI/2);
      place(key,...p,size,roll,keyAlpha);
      if(t<13)cafe(b,c,X,Y,t,t,false);
      else if(t<31)tiltStreet(b,c,X,Y,t,t-13);
      else if(t<37){
        a1Lab(b,c,t,(t-31)*0.79,{X,Y,f:684});
        veil(b,rise(t,33,36.8),()=>chamber(b,X,Y,t));
      }else if(t<62)crank(b,c,X,Y,t,t-40);
      else hitSky(b,c,X,Y,t,t-62);
      // Mask the handoff from the key's central pin to the empty cylinder.
      if(t>=33&&t<41){
        const a=gate(t,33,36.6,39.9,41);
        veil(b,a,()=>chamber(b,X,Y,t));
        const lit=TEAM.map((_,i)=>rise(t,34+0.53*i,34.61+0.53*i));
        if(t<37)full(c,X,Y,rgba(night,0.48*a));
        gauge(c,p,size,5*a,t,keyAlpha);
        push(c,...p,1,roll);
        keyLight(c,[0,0],size,t,lit,lit,keyAlpha);
        c.restore();
        shock(c,...p,391,phase(t,39,41),goldH);
      }
      grade(b,X,Y,'#fbc07c',0.12,0.39);
      gearWipe(c,X,Y,t,[13,31]);
      dips(c,X,Y,t,[62]);
      if(t<1.3||t>74)full(c,X,Y,rgba(night,max(1-rise(t,0,1.3),rise(t,74,75))));
    }).finished;
  }


  // ACT II. The 44 captured worlds surround Earth. The three medals before
  // the log begins have no watch data. Earth is the centre of the mechanism.
  function medallion(c,x,y,r,n,t,lit=1){
    const col=worldColour(n);
    shadedGear(c,x,y,r,16,t*0.5*(n%2?1:-1),BRASS,{glowA:0.18*lit,glowCol:col});
    disc(c,x,y,r*0.707,night);
    ring(c,x,y,r*0.64,col,r*0.049);
    if(n<3){
      const pts=series(10,i=>polar(x,y,i*PI/5-PI/2,r*(i%2?0.24:0.51)));
      poly(c,pts,enamel(c,y-r/2,r,col),goldH,r*0.022);
      title(c,x,y,String(n+1),r*0.42);
    }else if(n===44){
      earthGlobe(c,x,y,r*0.62,t);
    }else{
      keySprite(c,x,y,r*1.13,LOG[n-3],0,0.9,lit*0.32);
    }
    c.beginPath();c.arc(x,y,r*0.55,3.47,4.84);
    c.strokeStyle='#fff8e68f';c.lineWidth=r*0.035;c.stroke();
  }
  function link(c,x,y,s,a,edge,heat){
    push(c,x,y,s,a);
    c.scale(1,edge);
    c.beginPath();c.ellipse(0,0,59,33,0,0,tau);
    c.lineWidth=27;c.strokeStyle=ink;c.stroke();
    c.lineWidth=19;c.strokeStyle=enamel(c,-36,72,tint('#8d89a9',copper,heat));c.stroke();
    c.lineWidth=4;c.strokeStyle=rgba(goldH,heat);c.stroke();
    c.restore();
  }
  const worlds=['#179fee','#85e9fa','#e26037'];
  function walker(c,x,y,s,t,fly=false) {
    const stride=sin(t*6);
    push(c,x,y,s,0.07*stride);
    for(const d of sides){
      const knee=[d*37,51+d*13*stride],toe=[d*42+21*stride,98-max(0,stride*d)*23];
      for(const [w,col] of [[27,ink],[17,'#526179'],[7,'#9e9aad']])
        line(c,[[d*17,6],knee,toe],col,w);
      if(fly)glow(c,...toe,62,copper,0.9);
      fittings(c,toe[0]-17,toe[1]-9,37,23,'#454d67');
      const hand=[d*(89+14*stride),-18+35*d*stride];
      line(c,[[d*36,-28],hand],ink,28);
      line(c,[[d*36,-28],hand],CHROME[1],16);
      shadedGear(c,...hand,24,14,d*t*3,BRASS);
      jewel(c,...hand,10,copper);
    }
    silhouette(c,'M-53 -36L-32 -61H32L53 -36L33 22H-33Z',enamel(c,-61,83,'#38314e'),ink,5);
    shadedGear(c,0,-14,32,15,t,'#8d83a8');
    jewel(c,0,-14,11,copper);
    silhouette(c,'M-35 -58L-42 -97L-16 -84L0 -102L16 -84L42 -97L35 -58Z',enamel(c,-100,42,'#706a82'),ink,6);
    line(c,[[-29,-80],[0,-68],[29,-80]],'#ff3d24',8);
    glow(c,0,-72,48,copper,0.71);
    c.restore();
  }
  function iceShard(c,x,y,s,a){
    push(c,x,y,s,a);
    poly(c,[[-24,0],[-35,-93],[0,-182],[41,-76],[24,0]],fade(c,-30,0,36,0,'#4479d9',white,'#56d6ff'),white,2);
    poly(c,[[0,-181],[10,-64],[41,-76]],'#cce9ff');
    line(c,[[-35,-93],[10,-64],[2,0]],white,3);
    c.restore();
  }
  function vista(c,id,t) {
    const col=worlds[id];
    rect(c,-170,-170,340,340,fade(c,0,-144,0,133,deep(col,0.69),light(col,0.51),col));
    disc(c,49,-76,35,goldH);
    if(id===0)for(let j=0;j<7;j++){
      const q=series(41,k=>[k*9-178,17*sin(t*3+k*0.38+j)+j*29-32]);
      poly(c,q.concat([[182,161],[-178,161]]),tint(col,night,j/7),white,3);
    }
    if(id===1)for(let k=-4;k<=4;k++)iceShard(c,k*38,94,0.54+noise(k)*0.71,k*0.08);
    if(id===2) {
      for(let i=-4;i<=4;i++)shadedGear(c,i*56,48*sin(i*3),47,15,i%2?t:-t,CHROME);
      walker(c,0,12,0.88,t,true);
    }
  }
  function doorway(c,x,y,R,id,t,open) {
    if(R<1)return;
    const col=worlds[id];
    push(c,x,y,R/200);
    shadedGear(c,0,0,200,20,t*0.36+id,BRASS,{spokes:6});
    disc(c,0,0,147,ink);
    c.save();c.beginPath();c.arc(0,0,136,0,tau);c.clip();
    if(open>0)vista(c,id,t);
    if(open<1)for(let j=0;j<9;j++){
      push(c,0,0,1,j*tau/9+open*1.1);
      c.translate(-164*open,-113*open);
      poly(c,[[4,6],[-224,11],[-171,-154],[-91,-122]],enamel(c,-152,148,'#434557'),ink,6);
      line(c,[[-38,-10],[-147,-10]],col,6);
      c.restore();
    }
    c.restore();ring(c,0,0,141,col,6);
    for(let i=0;i<12;i++){
      const q=polar(0,0,i*tau/12+t*0.36,158);
      disc(c,...q,6,ink);disc(c,...q,3.9,col);
    }
    glow(c,0,0,230,col,0.24);
    c.restore();
  }

  function flood(c,x,y,width,length,t,alpha=1){
    veil(c,alpha,()=>{
      for(let i=0;i<26;i++){
        const dx=(i/25-0.5)*width;
        const pt=f=>[x+dx*(1+0.45*f)+9*sin(t*4+i+f*9),y+length*f];
        const q=series(19,j=>pt(j/18));
        line(c,q,rgba(i%2?'#80f9ff':'#359cf5',0.72),width*0.074);
        const f=frac(i*0.44+t*0.92);
        line(c,[pt(max(0,f-0.13)),pt(f)],white,4);
        disc(c,...pt(1),8+16*noise(i+floor(t*5)),white);
      }
    });
  }
  function tyrant(c,x,y,s,t,bite){
    push(c,x,y,s,-0.12-0.16*sin(t*4));
    const red=WHEEL[1],paint=enamel(c,-102,151,red);
    for(let i=0;i<12;i++) {
      const p=[-115-33*i,43*sin(i*0.44+t*4)+32];
      const w=66-i*4.6;
      shadedGear(c,...p,w,12,t+i,CHROME);
      poly(c,[[p[0]-w,p[1]],[p[0],p[1]-w*1.72],[p[0]+w,p[1]]],paint,ink,6);
    }
    silhouette(c,'M-177 16L-122 -95L7 -119L121 -169L85 -7L-61 100L-164 65Z',paint,ink,8);
    for(const d of sides){
      const a=t*8+d*PI/2,k=[-36+93*cos(a),101],toe=[k[0]-38,192-65*max(0,sin(a))];
      line(c,[[-98,12],k,toe],ink,53);line(c,[[-98,12],k,toe],CHROME[1],37);
      shadedGear(c,...k,41,12,t,BRASS);
      fittings(c,toe[0]-21,toe[1]-14,110,35,red);
      line(c,[[36,-56],[58+41*d,5],[136,21*d]],ink,21);
      line(c,[[36,-56],[58+41*d,5],[136,21*d]],GOLD,11);
    }
    shadedGear(c,-96,6,82,20,t*1.6,BRASS);jewel(c,-96,6,39,red);
    for(const d of sides) {
      push(c,71,-139,1,d*(0.49-0.44*bite));c.scale(1,d);
      silhouette(c,'M-23 -5L201 -5L260 24L194 74L26 69Z',paint,ink,7);
      for(let i=0;i<6;i++){
        const x=30+32*i;
        poly(c,[[x,1],[x+31,2],[x+14,-29]],goldH,ink,4);
      }
      if(d<0) {
        silhouette(c,'M35 46L125 76L5 119Z',brass(c,39,71),ink,4);
        line(c,[[47,45],[129,28]],ink,24);line(c,[[47,45],[129,28]],aqua,12);
        glint(c,112,29,17);
      }
      c.restore();
    }
    c.restore();
  }

  // Act II is a single moving shot. All positions below share the same
  // street coordinates, including the sky spindle and the café's roof ring.
  // The camera can follow the hook instead of cutting to another machine.
  const hub=[0,-364], drum=[155,184], curb=300;
  // Seconds, focus x/y, magnification, bank. Follow the lead action.
  const chase=[
    [0,0,-364,2.04,0],[4,0,-335,1.21,-0.09],[8,5,-94,0.86,0.03],
    [11,-112,122,1.41,0],[15,-253,-149,1.23,-0.11],[18,-152,115,1.04,0.035],
    [21,208,-86,1.06,0.14],[24,64,90,1.13,0],[28,0,-261,1.34,-0.07],
    [31,-86,12,1.55,-0.02],[33,-112,87,2.38,0],[35,-94,169,1.67,-0.08],
    [39,-35,-53,0.86,0.13],[42,-105,61,1.02,0.05],[45,-80,138,1.35,-0.1],
    [48,-70,-46,1.07,0.11],[50.6,-71,-148,2.07,-0.13],[52,-61,-93,1.46,0],
    [54,-105,57,1.14,0.12],[56,-138,219,1.25,-0.04],[58,-89,84,0.94,-0.08],
    [61,48,-134,1.67,0.13],[64,88,-52,1.31,-0.05],[67,112,104,1.18,-0.1],
    [70,116,195,1.77,0.04],[73,-21,202,1.66,-0.03],[76,141,178,2.15,0.06],
    [79,136,157,1.52,-0.07],[82,52,-58,0.92,0.03],[85,0,-257,1.28,0.11],
    [88,0,-68,0.85,0],[91,0,-50,0.88,-0.07],[94,0,-332,1.42,0.02],
    [97,0,-364,1.02,0],[100,0,-364,0.87,0],[102,0,-299,0.98,0],
    [104,0,140,1.11,0],[106,0,450,1.36,0]
  ];
  function framing(t){
    const i=max(0,min(chase.length-2,chase.findLastIndex(a=>a[0]<=t)));
    const a=chase[i],b=chase[i+1],q=phase(t,a[0],b[0]);
    // Continue moving through intermediate marks. Stop at a change of
    // direction so the frame cannot overshoot a jaw or hook close-up.
    const speed=(j,k)=>{
      if(!j||j===chase.length-1)return 0;
      const [l,m,r]=[chase[j-1],chase[j],chase[j+1]];
      const v=(m[k]-l[k])/(m[0]-l[0]),w=(r[k]-m[k])/(r[0]-m[0]);
      return v*w>0?2*v*w/(v+w):0;
    };
    return a.slice(1).map((v,k)=>lerp(v,b[k+1],q*q*(3-2*q))+
      (b[0]-a[0])*q*(1-q)*((1-q)*speed(i,k+1)-q*speed(i+1,k+1)));
  }

  // The same pinwheel sweet as in the opening. The shop has one conspicuous
  // striped awning, a warm glass front and a brass loop over its sign.
  function candyShop(c,t,lift,snap){
    const crack=rise(t,33.6,36.4)*(1-rise(t,57,59));
    if(crack){
      silhouette(c,'M-149 -3L-113 -36L-81 -17L-24 -45L8 -25L77 -39L105 -22L139 -30L153 0L109 29L26 12L-21 31L-116 14Z',ink,copper,4);
      for(let j=-3;j<=3;j++){
        const x=40*j;
        line(c,[[x,1],[x+24,19],[x+3,44],[x*1.5,71]],night,4);
        steam(c,x,8,t,0.62,5,j+47,'#ffbe7c',0.27*crack);
      }
    }
    push(c,0,-lift,1,0);
    if(crack) {
      silhouette(c,'M-146 -2L-108 32L-78 14L-52 35L-8 14L26 43L66 17L91 31L146 -2Z','#322739',ink,4);
      for(const d of sides){
        cable(c,[d*111,3],[d*36,17],26+14*sin(t*4+d),t,6,'#492415',5);
        sparks(c,75*d,17,t,31,22,51+d,0.58,copper,crack);
      }
    }
    fittings(c,-147,-16,294,25,'#73708a');
    rect(c,-124,-163,248,148,enamel(c,-161,148,'#ba462c'));
    for(const j of [-1,0,1]){
      const x=73*j;
      rect(c,x-35,-119,70,101,'#521926');
      rect(c,x-31,-115,62,93,fade(c,x,-112,x,-22,'#55213c','#f88049','#fff2aa'));
      if(j!==0){
        for(let k=0;k<3;k++){
          const y=-33-22*k;
          rect(c,x-30,y,60,5,'#7e3b26');
          for(let i=0;i<4;i++){
            rect(c,x-27+i*14,y-13,10,12,light(WHEEL[(i+2*k)%5],0.25));
            rect(c,x-26+i*14,y-16,8,3,GOLD);
          }
        }
      }else{
        rect(c,-3,-112,6,94,'#5f2034');
        for(const d of sides)line(c,[[8*d,-70],[8*d,-52]],GOLD,3);
        const note=0.22*sin(t*2)+0.53*sin(t*6)*snap;
        line(c,[[0,-110],[0,-87]],ink,2);
        push(c,0,-81,1,note);rect(c,-20,-8,40,16,'#86172c');
        title(c,0,0,'OPEN',10);c.restore();
      }
      poly(c,[[x-28,-113],[x+3,-113],[x+31,-64],[x+31,-41]],'#fff6d241');
      glow(c,x,-89,82,'#ff843f',0.37);
    }
    rect(c,-130,-165,260,39,'#6b2025');
    for(let i=-5;i<=5;i++){
      const x=i*24, col=i%2?'#d11c30':'#ffe2a1';
      poly(c,[[x*0.91-11,-143],[x*0.91+11,-143],[x+12,-114],[x-12,-114]],
        enamel(c,-143,32,col),deep(col,0.4),1);
      disc(c,x,-114,12,col);
    }
    rect(c,-127,-173,254,12,brass(c,-173,12));
    ring(c,0,-211,20,ink,14);ring(c,0,-211,20,GOLD,9);
    fittings(c,-101,-201,202,53,'#9b1433');
    for(const d of sides)marble(c,79*d,-174,14,t*d);
    title(c,0,-172,'COLORFUL',20);
    for(let i=-6;i<=6;i++)disc(c,i*10,-153,2.2,(i+floor(t*5))%3?goldH:copper);
    for(const d of sides) {
      rect(c,118*d-5,-153,10,137,'#752433');
      for(let i=0;i<6;i++)line(c,[[d*118-5,-33-i*19],[d*118+5,-44-i*19]],goldH,4);
    }
    c.restore();
  }

  // The gold 45 is visible inside the invading collar even when the outer
  // teeth close. On reversal the very same 44 satellite gears light up.
  const spindleAngle=t=>0.62*t-2.33*ramp(t,82,85)+1.75*ramp(t,92,97);
  function captureWheel(c,t,release){
    const grip=rise(t,2.7,8.1)*(1-rise(t,84,88));
    const orbit=rise(t,90,97);
    const angle=t*0.12-0.38*ramp(t,81,84)+1.83;
    push(c,...hub);
    glow(c,0,0,624,grip?copper:GOLD,0.35);
    for(let i=0;i<44;i++){
      const a=tau*i/44+angle*0.37;
      const f=rise(t,i*0.093,2.6+i*0.093);
      const r=lerp(302+noise(i+21)*513,435,orbit)+(1-f)*922;
      // Keep the fleet above the rooftops until it forms the full circle.
      const fleet=[(i%11-5)*142+68*sin(angle+i*3),
        55-162*floor(i/11)-99*noise(i)-719*(1-f)+36*sin(angle+i)];
      const pos=mix(fleet,polar(0,0,a,r),orbit);
      const R=lerp(23+36*noise(i),30,orbit)*f;
      if(R<1)continue;
      const on=rise(t,87+i*0.18,88+i*0.18);
      if(on){
        const col=worldColour(i);
        const start=polar(0,0,atan2(pos[1],pos[0]),161);
        line(c,[start,pos],rgba(col,0.48*on),2.4);
        glint(c,...mix(start,pos,frac(t*0.65+i*0.06)),10,on,col);
        medallion(c,...pos,R,i,t,on);
        shock(c,...pos,107,phase(t,87.3+i*0.18,88.5+i*0.18),col);
      }else shadedGear(c,...pos,R,13,angle*(i%2?2:-2),i%3?CHROME:BRASS,{a:0.86});
    }
    const spin=spindleAngle(t);
    shadedGear(c,0,0,218,36,spin,BRASS,{spokes:9});
    rimLights(c,0,0,192,t);
    if(grip){
      for(let i=0;i<8;i++) {
        const a=tau*i/8-spin*0.32;
        push(c,0,0,1,a);
        c.translate(295*(1-grip),0);
        veil(c,grip,()=>{
          silhouette(c,'M86 -31 L155 -68 L224 -82 L252 -34 L222 42 L126 42 L86 31Z',
            enamel(c,-72,115,'#363654'),ink,6);
          line(c,[[123,-22],[166,-46],[212,-54]],'#f83825',8);
          for(let k=0;k<4;k++)line(c,[[136+k*17,18],[149+k*17,-7]],copper,7);
          shadedGear(c,219,-15,29,13,-t,CHROME);jewel(c,219,-15,13,copper);
          if(release)sparks(c,134,16,t,30,16,i,0.81,copper,release);
        });
        c.restore();
      }
    }
    const unlock=rise(t,84.2,87.7);
    const r=75+unlock*77;
    shadedGear(c,0,0,r,18,spin*2,CHROME,{glowA:0.53,glowCol:aqua});
    disc(c,0,0,r*0.6,night);
    if(unlock)earthGlobe(c,0,0,r*0.57*unlock,t);
    title(c,0,-131*unlock,'45',r*(0.71-0.44*unlock),1-0.24*unlock);
    for(let i=0;i<5;i++){
      const q=rise(t,85.5+0.28*i,90+0.69*i);
      if(!q)continue;
      const a=tau*i/5+spin*0.52;
      const pos=polar(0,0,a,192+118*q);
      shadedGear(c,...pos,78*q,17,-spin*1.7,WHEEL[i],{spokes:6,glowCol:WHEEL[i],glowA:0.45});
      jewel(c,...pos,27*q,WHEEL[i]);
      glint(c,...pos,55,0.68*q,WHEEL[i]);
    }
    shock(c,0,0,757,phase(t,84.7,87),goldH);
    c.restore();
  }

  function streetShadow(c,x,y,w,h,opacity){
    push(c,x,y);c.scale(1,h/w);
    glow(c,0,0,w,ink,opacity);
    c.restore();
  }
  function corner(c,X,Y){
    const span=X+1290;
    rect(c,-span,199,2*span,Y+1770,fade(c,0,199,0,926,'#867488','#3d3847','#1e1b29'));
    for(let j=-17;j<=17;j++){
      line(c,[[j*93,201],[j*712,Y+1460]],'#343143',3);
    }
    for(let i=0;i<14;i++){
      const y=203+14*i+16*i*i;
      rect(c,-span,y,2*span,3,'#333243');
    }
    rect(c,-span,329,span*2,25,enamel(c,329,28,'#9b9298'));
    rect(c,-span,354,2*span,Y+1600,fade(c,0,354,0,Y+428,'#514861','#302a46',ink));
    for(let j=-13;j<=13;j++){
      poly(c,[[j*187,483],[j*187+136,483],[j*187+140,500],[j*187-6,500]],'#e8dec2');
    }
    for(const d of sides){
      const x=d*399;
      line(c,[[x,303],[x,-21],[x+45*d,-62],[x+91*d,-62]],night,10);
      fittings(c,x-12,281,24,33,'#425274');
      rect(c,x+92*d-26,-66,52,15,night);glow(c,x+92*d,-49,64,goldH,0.76);
    }
  }

  // The tide is also the invasion route. Ice advances across that very
  // surface and holds until the returning pulse runs back up the falls.
  function breach(c,t,X,Y){
    const reverse=rise(t,81.5,86.7);
    const flow=t-2.17*ramp(t,81.5,86);
    const drop=gate(t,8.3,13,89,92.1);
    const water=gate(t,13.31,16.6,87,89.5);
    const ice=gate(t,19.2,23,83.2,88.1);
    for(const d of sides) {
      const open=gate(t,d<0?10.4:17.1,d<0?13.1:19.7,86,89);
      const x=d*(363+356*(1-drop)),y=-146-161*(1-drop)+16*sin(flow*0.57);
      doorway(c,x,y,146*drop,d<0?0:1,flow,open);
      if(d<0 && water) {
        flood(c,x,y+50,113,water*(243-y),flow,0.9);
        veil(c,water,()=>{
          for(let i=0;i<32;i++){
            const f=frac(flow*0.63+noise(i));
            const dx=(noise(i+117)-0.5)*454*f;
            disc(c,x+dx,292-146*sin(f*PI)*noise(68+i),13*(1-f),white);
          }
          steam(c,x,303,t,1.7,12,135,aqua,0.47);
        });
      }
      if(d>0 && ice){
        for(let j=0;j<49;j++){
          const f=frac(flow*0.45+noise(j)),dx=sin(j*41)*198*f;
          const dy=lerp(y+55,305,f*ice);
          if(j%6===0)iceShard(c,x+dx,dy,0.25*ice,flow+j);
          else disc(c,x+dx,dy,3+5*noise(j+3),white);
        }
      }
    }
    // Troop carrier in the shadow of the same spindle.
    const entry=gate(t,18.6,22,79.7,84.4);
    if(entry)doorway(c,246+31*sin(t*0.18),-122,105*entry,2,flow,rise(t,20.3,22.4));
    if(!water)return;
    const top=251+126*rise(t,87,89.5)+425*(1-rise(t,13.31,16.6));
    const span=X+1225;
    // The retreating water is drawn into its original opening.
    veil(c,gate(t,15.6,16.6,87.31,89.5),()=>{
      const width=2*span;
      const wave=series(127,i=>[-span+width*i/126,top+(1-ice)*11*sin(i*1.1+flow*4)]);
      poly(c,wave.concat([[span,Y+1770],[-span,Y+1770]]),fade(c,0,top,0,top+729,'#9ae9ff','#1679a3','#122f69',ink));
      line(c,wave,white,6);
      for(let i=0;i<39;i++){
        const q=frac(i/39+0.37*flow);
        const y=top+q*q*(Y+1180);
        const x=(noise(i)-0.5)*width+124*sin(flow*2+i);
        line(c,[[x,y],[x+85+182*q,y-4]],rgba(aqua,0.27+noise(i+74)*0.47),2+7*q);
      }
      if(ice){
        const edge=lerp(582,-span,ice);
        poly(c,[[edge,top],[span,top],[span,Y+1700],[edge+400,Y+1700]],
          fade(c,0,top,0,top+622,'#efffff','#86cded','#493f70','#152754'));
        for(let i=0;i<69;i++){
          const x=(noise(i+447)*2-1)*span,y=top+noise(i+3)**2*(Y+1124);
          if(x<edge+(y-top)*0.26)continue;
          const w=39+noise(i+1)*146;
          poly(c,[[x,y],[x+w*0.47,y+18],[x+w,y+62],[x-44,y+22]],i%2?'#8bd6ff66':'#ffffff38','#f9ffffb3',2);
        }
        for(let j=-7;j<=7;j++){
          const x=j*111;
          if(x<edge || abs(x)<290)continue;
          iceShard(c,x,274,(0.43+1.15*noise(j))*ice,0.3*sin(j*34)+reverse*2);
        }
        sparks(c,edge,top,t,85,42,337,1.31,aqua,1-ice);
      }
    });
  }

  function occupation(c,t){
    if(t<21||t>87)return;
    // The leading squad guards the hook. Those behind are thrown into
    // the air by the bite or carried home when the ice breaks underfoot.
    for(let i=21;i>=0;i--){
      const when=21.2+(i%3)*0.34+floor(i/3)*1.24;
      if(t<when)continue;
      const hit=i<8?42.25+i*0.65:80.62+(i-8)*0.21;
      const leave=phase(t,hit,hit+2.39);
      if(leave===1)continue;
      const fall=rise(t,when,when+2.34),march=rise(t,when+2.21,when+6.37);
      const d=i%2?1:-1;
      const dest=d*(258+39*floor(i/2))+29*sin(t*0.93+i);
      const size=0.16+0.25*fall+0.31*march;
      const x=lerp(lerp(246+31*sin(t*0.18),d*(83+noise(i)*193),fall),dest,march);
      const y=lerp(-109,259-size*101+22*sin(i*14),fall);
      const hx=i<8?x+d*921*leave:lerp(x,199,leave);
      const hy=i<8?y-1442*leave+848*leave*leave:lerp(y,-145,leave)-195*sin(PI*leave);
      streetShadow(c,x,262+22*sin(i*14),81*size,11,0.42*fall*(1-leave));
      push(c,hx,hy,size*(1-leave*0.72),d*leave*9);
      walker(c,0,0,1,i+t,fall<1||leave>0);
      c.restore();
      shock(c,x,y+38,146,phase(t,when+2.21,when+3.11),aqua);
      shock(c,x,y,243,phase(t,hit,hit+1.32),i<8?copper:aqua);
      if(t>30 && t<40 && i%4===0){
        const k=frac(t*0.58+i*0.21);
        const bolt=f=>mix([x,y-39],[-112,89],f);
        current(c,bolt(k),bolt(min(1,k+0.13)),copper,t,6);
      }
    }
  }

  // Negative lift is the elastic overshoot. The jaws, the fractured link
  // and the later catch share one position, including through camera moves.
  const breakAt=50.6,feed=[0,-291];
  function loadPath(t){
    const tear=rise(t,34,41);
    const drop=phase(t,51.1,55.6);
    const sag=gate(t,54.8,55.9,55.9,57.22);
    const lift=(192*tear+9*sin(t*2)*tear)*(1-drop*drop)-41*sag+50*gate(t,56,57.22,57.22,59.2);
    const snap=gate(t,32.2,32.9,33.4,36)+gate(t,50.35,50.6,50.61,51.2);
    const roof=[-112,curb-lift-211];
    const fall=rise(t,26.4,32.88);
    const hook=mix(feed,roof,fall);
    const cut=mix(feed,[-112,curb-211-192-9*sin(breakAt*2)],0.58);
    // Until the bite the link sits on the stretched chain. When it
    // separates the upper length snaps back and swings towards Yellow.
    const rebound=rise(t,breakAt,52.57),swing=rise(t,51.25,60.8);
    const catchAt=[112,-132],pull=rise(t,62.5,69.65);
    const loose=mix([cut[0],cut[1]-86*rebound],catchAt,swing);
    loose[0]+=41*sin((t-breakAt)*1.41)*sin(swing*PI);
    const tip=mix(loose,[drum[0]-104,drum[1]],pull);
    const severed=t>=breakAt;
    return {lift,snap,hook,cut,tip:severed?tip:hook,severed,pull};
  }

  function tow(c,t,load) {
    if(t<25.4||t>=86.75)return;
    const {tip,hook,severed}=load;
    const hot=gate(t,47.64,50.63,50.64,52.4);
    const takeup=gate(t,26.12,31.3,83,86.44);
    const begin=feed;
    const angle=atan2(tip[1]-begin[1],tip[0]-begin[0]);
    const L=hypot(tip[0]-begin[0],tip[1]-begin[1]);
    const power=rise(t,77.6,80.37);
    const consumed=rise(t,83.5,86.66);
    const run=103*ramp(t,76.84,79)+204*ramp(t,79,82);
    const colour=tint('#817f97',aqua,power);
    if(L>4){
      const first=mix(begin,tip,consumed);
      line(c,[first,tip],ink,29);
      line(c,[first,tip],colour,12);
      for(let j=0;j<24;j++){
        const d=29*j+(-run%58+58)%58;
        if(d>L*(1-consumed))break;
        const q=polar(...tip,angle,-d);
        link(c,...q,0.39,angle,j%2?0.44:1,0.69+0.31*hot);
        if(j%2)jewel(c,...q,5,power?aqua:'#ff340d');
      }
      // Show the direction of pull even as the camera tracks the hook.
      const point=frac(t*0.8);
      if(t>33 && t<50.6)glint(c,...mix(tip,begin,point),14,0.92,copper);
      if(power && consumed<1) {
        const q=rise(t,79.7,84.78);
        current(c,tip,mix(tip,first,q),aqua,t,16*power);
        glint(c,...mix(tip,first,q),47,power);
      }
    }
    if(t<53){
      veil(c,gate(t,25.53,26.44,50.63,53),()=>{
        fittings(c,-38,-319,76,43,'#4d4560');
        for(let i=-1;i<=1;i++)rect(c,i*21-6,-310,12,24,enamel(c,-310,24,'#ff4a31'));
      });
    }
    const latch=gate(t,25.5,26.41,51.06,53.5);
    if(latch){
      push(c,...hook,latch,0);
      for(const d of sides){
        push(c,0,-35,1,d*0.91*(1-rise(t,32,32.88)));
        c.scale(d,1);
        silhouette(c,'M-3 -6L38 -12L57 18L45 55L2 67L21 40L25 19L-3 15Z',
          enamel(c,-15,71,'#464660'),ink,5);
        line(c,[[12,1],[27,5],[38,25]],'#ff4f27',5);
        c.restore();
      }
      fittings(c,-27,-58,54,37,'#652444');jewel(c,0,-39,11,'#ff622c');
      c.restore();
      if(severed){
        const age=t-breakAt;
        for(let i=0;i<8;i++){
          const x=lerp(hook[0],load.cut[0],i/7)+106*age*cos(i*2.4);
          const y=hook[1]-49-11*i+293*age*age-166*age;
          link(c,x,y,0.23,age*i+0.75,i%2?1:0.45,1-age/3);
        }
      }
    }
    if(takeup>0)glow(c,...begin,111,power?aqua:copper,0.53*takeup);
    shock(c,...hook,274,phase(t,32.76,34.44),copper);
  }

  function rescue(c,t,load){
    if(t>39 && t<54.8){
      const run=rise(t,39.2,45.34), jump=rise(t,46.35,50.53);
      const exit=phase(t,50.71,54.7);
      const bite=gate(t,50.04,50.61,51.24,52.48);
      const scale=0.74+0.18*run-0.31*jump;
      const jaw=mix([-901+851*run,8-12*abs(sin(t*8))],load.cut,jump);
      jaw[0]+=72*sin(jump*PI)+(exit*exit)*1960;
      jaw[1]-=61*sin(jump*PI)+297*sin(exit*PI)-209*exit;
      const rot=-0.12-0.16*sin(t*4);
      const delta=turn([219*scale,-139*scale],rot);
      // Position by the point between the teeth, not by the belly pivot.
      const x=jaw[0]-delta[0],y=jaw[1]-delta[1];
      streetShadow(c,x,296,268,28,0.31*(1-jump));
      if(run>0.1){
        for(const d of sides){
          const pts=series(29,k=>[x-k*23,y+d*36+sin(k*0.13+t*5)*19+k*10*jump]);
          ribbon(c,pts,22,WHEEL[1],0.64*run);
        }
      }
      tyrant(c,x,y,scale,t,bite);
      sparks(c,x-99,y+88,t,103,66,828,1.23,copper,run*(1-jump));
      if(t>48) {
        const hot=gate(t,48.5,50.51,50.72,51.6);
        glow(c,...load.cut,129,copper,hot*0.81);
        sparks(c,...load.cut,t,136,73,948,1.17,copper,hot);
        shock(c,...load.cut,622,phase(t,50.6,52.23),GOLD);
        glint(c,...load.cut,67,gate(t,50.51,50.61,50.67,50.96));
      }
    }
    // Pink catches the actual shop. The ribbon follows the underside of
    // its broken pavement on the downstroke as well as on the rebound.
    const web=gate(t,51.9,54.5,58.12,60.5);
    if(!web)return;
    const span=265*web;
    const middle=min(358,curb+13-load.lift);
    push(c,-112,0);
    for(const d of sides){
      const x=d*span, height=195-63*web;
      const pts=series(43,i=>{
        const k=i/42;
        return [x*k,lerp(middle,height,k**3)];
      });
      for(let i=-2;i<=2;i++){
        const arc=pts.map(([x,y],j)=>[x,y+9*i*sin(j*0.11+t*3)]);
        line(c,arc,'#f94b9566',14);line(c,arc,i?WHEEL[3]:white,3);
      }
      push(c,x,height,web,d*t*0.91);
      for(let i=0;i<6;i++){
        const q=polar(0,0,tau*i/6,64),v=polar(0,0,tau*(i+2)/6,64);
        line(c,[q,v],WHEEL[3],5);glint(c,...q,12);
      }
      ring(c,0,0,71,WHEEL[3],5);
      shadedGear(c,0,0,33,15,-t,BRASS);jewel(c,0,0,17,WHEEL[3]);
      c.restore();
    }
    shock(c,0,middle,422,phase(t,55.48,57.5),WHEEL[3]);
    c.restore();
  }

  // The lion winch catches the broken end. Its lower jaw is hinged to the
  // blue engine. The moving chain enters on the left tangent of the drum.
  function winch(c,t,load){
    if(t<57.45||t>93)return;
    const reach=rise(t,57.46,60.91), clampJaw=rise(t,60.35,61.01);
    const seat=rise(t,67.1,69.8),away=rise(t,70.06,72.18);
    const wind=ramp(t,75,79)+2*ramp(t,79,83)-3*ramp(t,85,89);
    const redline=gate(t,76,80,85,89);
    const depart=rise(t,88.37,92);
    const x=drum[0]+depart*2446;
    const y=drum[1]+5*redline*sin(t*36);
    const blue=WHEEL[4];
    const park=rise(t,62,68.56);
    if(park>0){
      const dx=x+1492*(1-park);
      streetShadow(c,dx,319,216,22,0.51);
      push(c,dx,y,1,0);
      for(const j of [-117,-53,71,136]) {
        disc(c,j,93,39,ink);ring(c,j,93,28,CHROME[1],7);
        shadedGear(c,j,93,25,12,0.017*dx,BRASS);
      }
      fittings(c,-157,37,330,49,blue);
      silhouette(c,'M65 66L92 -91L181 -91L219 -16L219 66Z',
        enamel(c,-91,157,blue),ink,6);
      poly(c,[[114,-74],[169,-74],[196,-18],[111,-18]],fade(c,112,-74,184,-19,ink,'#44c3ec','#eaffff'),ink,5);
      for(let j=0;j<5;j++)rect(c,129+12*j,13,6,33,CHROME[2]);
      for(const d of sides){
        const q=103+39*(1-seat);
        for(const sign of sides) {
          const a=sign*83;
          line(c,[[a,49],[a,d*q]],ink,24);
          line(c,[[a,49],[a,d*q]],CHROME[1],14);
        }
        fittings(c,-124,d*q-17,249,36,blue);
        for(let k=0;k<8;k++)rect(c,k*30-111,q*d-9,15,18,k%2?GOLD:CHROME[2]);
        steam(c,d*115,-97,t,0.93,5,163+d,aqua,0.69*redline,d);
      }
      const drive=0.05+0.95*seat;
      fittings(c,-114,-86,226,158,'#283c63');
      for(let j=-4;j<=4;j++)rect(c,j*22-5,-62,11,84,ink);
      shadedGear(c,0,0,114*drive,24,-wind*1.1,CHROME,{spokes:6,glowA:redline*0.43,glowCol:aqua});
      shadedGear(c,0,0,82*drive,18,wind*1.47,blue,{spokes:5});
      disc(c,0,0,37*drive,night);
      if(seat)ring(c,0,0,38*drive,aqua,5);
      for(let i=0;i<5;i++){
        const a=i*tau/5-PI/2+wind*1.47;
        const q=polar(0,0,a,58*drive);
        const on=rise(t,76+i*0.57,76.6+i*0.57);
        jewel(c,...q,12*drive,WHEEL[i]);glint(c,...q,26,on);
      }
      if(redline) {
        sparks(c,-104,-14,t,117,68,447,1.13,aqua,redline);
        for(let i=0;i<16;i++){
          const a=PI*(1-redline*frac(i/16+wind/5));
          link(c,106*cos(a),-106*sin(a),0.19,PI/2-a,i%2?1:0.43,redline);
        }
      }
      c.restore();
    }
    if(away<1){
      const jaw=mix([913,106],load.tip,reach);
      jaw[0]+=808*away;
      const elbow=[jaw[0]+162,jaw[1]+72+49*sin(t)];
      for(const [w,col] of [[69,ink],[57,'#69697d'],[25,GOLD],[8,goldH]])
        line(c,[jaw,elbow,[570,254]],col,w);
      shadedGear(c,...elbow,54,17,t,BRASS);
      push(c,...jaw,1,0.08*cos(4*t));
      for(const d of sides){
        push(c,83,0,1,-d*(0.79-0.66*clampJaw));
        c.scale(1,d);
        silhouette(c,'M24 4L-101 6L-138 -6L-120 27L-52 46L-8 58L31 34Z',
          enamel(c,0,58,GOLD),ink,5);
        for(let i=0;i<3;i++)poly(c,[[-90+i*23,8],[-69+i*23,7],[-85+i*23,-9]],goldH,ink,2);
        c.restore();
      }
      for(let j=0;j<8;j++){
        const a=j*0.58-1.98;
        poly(c,[polar(107,0,a-0.34,47),polar(107,0,a,98),polar(107,0,a+0.34,47)],brass(c,-54,108),ink,4);
      }
      shadedGear(c,107,0,61,16,t,BRASS);
      silhouette(c,'M111 -29L32 -48L16 -15L51 14L104 24L133 -9Z',enamel(c,-47,76,GOLD),ink,4);
      line(c,[[49,-23],[96,-11]],ink,17);
      line(c,[[49,-23],[84,-14]],aqua,8);
      c.restore();
    }
    shock(c,112,-132,389,phase(t,60.86,62.47),WHEEL[2]);
    shock(c,51,184,301,phase(t,69.41,70.93),aqua);
    if(t>68 && t<77.4){
      // The last uphill roll takes the sweet from the shop into the winch.
      const deployed=gate(t,68.85,71.29,75.88,77.4);
      const track=series(33,i=>{
        const f=i/32*deployed;
        return [155-267*f,204+74*f+27*sin(PI*f)];
      });
      if(deployed>0){
        line(c,track,ink,13);line(c,track,GOLD,7);
        for(let k=0;k<track.length;k+=4)disc(c,...track[k],5,white);
      }
      if(t<70.5)glint(c,-112,258,43,gate(t,69.9,70.45,70.51,70.6),goldH);
    }
    if(t<70.5)return;
    // One loose sweet rolls out of the café and completes the clutch.
    const q=rise(t,70.5,75.91);
    const pellet=mix([-112,258],[x,y],q);
    pellet[1]+=27*sin(PI*q)-46*abs(sin(PI*q*2.5))*(1-q);
    const r=rise(t,70.48,71.04)*(17+12*q);
    if(r>0)marble(c,...pellet,r,t*4+wind);
    glint(c,...pellet,94,gate(t,75.61,75.96,76.11,77));
    shock(c,x,y,411,phase(t,75.96,77.31),white);
    shock(c,x,y,661,phase(t,78.2,80),aqua);
  }

  // When the clutch catches, each colour follows the chain back to the
  // spindle. The same current comes back down through the street into HQ.
  function backdrive(c,t){
    if(t<76)return;
    for(let i=0;i<5;i++){
      const k=t-i*0.17;
      const out=gate(k,78.4,79.75,85.25,87.1);
      if(out){
        const q=rise(k,79.45,84.53);
        const pts=series(57,j=>{
          const f=q*j/56;
          const pt=mix(drum,hub,f);
          const a=i*tau/5+f*8-k*3;
          const spread=(1-f)*58+116*sin(PI*f);
          return [pt[0]+spread*cos(a),pt[1]+spread*0.42*sin(a)];
        });
        ribbon(c,pts,19*out,WHEEL[i],out);
        glint(c,...pts[56],51,out,WHEEL[i]);
      }
      if(k>97){
        const q=rise(k,99.11,104.57);
        const a=tau*i/5+spindleAngle(t)*0.52;
        const pt=polar(...hub,a,310);
        const end=[0,397];
        const pts=series(55,j=>{
          const f=q*j/54,v=a+f*6;
          const r=(1-f)**4*310+75*sin(f*PI);
          return [r*cos(v),lerp(hub[1],end[1],f)+r*sin(v)];
        });
        const lit=rise(k,97,99.7);
        current(c,pt,hub,WHEEL[i],t,lit*8);
        if(q) {
          ribbon(c,pts,19,WHEEL[i],1);
          glint(c,...pts[54],69,1,WHEEL[i]);
        }
      }
    }
    shock(c,...hub,1141,phase(t,85.92,89.33),aqua);
    shock(c,...hub,731,phase(t,98.76,101.13),goldH);
    if(t>100){
      const k=rise(t,100.1,103.98);
      const pt=[0,397];
      push(c,...pt,1,0);c.scale(1,0.5);
      shadedGear(c,0,0,209*k,31,t*2,BRASS,{spokes:8});
      disc(c,0,0,125*k,night);
      glow(c,0,0,377*k,aqua,0.69);
      c.restore();
      shock(c,...pt,711,phase(t,104.48,106.3),white);
    }
  }

  function siege(b,c,X,Y,t){
    const [x,y,s,roll]=framing(t),load=loadPath(t);
    const shake=load.snap+gate(t,55.41,55.72,55.92,56.82)+gate(t,84.55,84.9,85.3,86.4);
    const dx=shake*9*sin(t*53),dy=shake*8*cos(t*42);
    const retreat=rise(t,90,95)*(1-rise(t,100,104));
    const height=65+128*rise(t,32,38)-114*rise(t,48,54);
    // Settle at the intersection before the grapple hits. Later pushes
    // are shorter than the length of the block so the café stays grounded.
    const z=-167+1031*rise(t,1,11)+88*rise(t,22,32)+57*rise(t,39,54)+81*rise(t,58,90);
    const P=aim([x*0.27,height,z],[x*0.37,height+132-y*0.74,z+842],0,{f:643+51*s});
    const dusk=gate(t,3,9,87.6,92.2);
    push(b,dx,dy,1,roll);
    if(retreat<1){
      const bg={sun:DAY.sun};
      for(const key of ['top','mid','low','haze','road'])bg[key]=tint(DAY[key],DUSK[key],dusk);
      bg.ground=DUSK.ground;
      city(b,b,P,X+Y*0.28,Y+X*0.28,t,{pal:bg,lamps:dusk,lit:dusk*0.83,grow:()=>1,traffic:false,birds:false});
      full(b,X,Y,rgba('#230933',0.28*dusk));
    }
    if(retreat)veil(b,retreat,()=>multiverse(b,X,Y,t,[13*t,-27*t]));
    b.restore();
    // Background and actors share this transform. Pulling up toward the sky
    // sends the street below frame, then the camera rides the return stroke.
    push(c,dx,dy,s,roll);
    c.translate(-x,-y);
    captureWheel(c,t,gate(t,83.6,84.62,85.62,87.3));
    if(retreat<1){
      veil(c,1-retreat,()=>{
        corner(c,X,Y);
        breach(c,t,X,Y);
        occupation(c,t);
        streetShadow(c,-112,curb+7,187,22,0.56-load.lift*0.001);
        push(c,-112,curb);
        candyShop(c,t,load.lift,load.snap);
        c.restore();
        if(t>33 && t<60){
          const debris=gate(t,33.4,34.17,38,42)+gate(t,54.5,55.6,56.8,59);
          for(let i=0;i<74;i++){
            const f=frac(0.65*t+noise(i+14));
            const x=-112+(noise(i+1)-0.5)*(247+486*f);
            const y=curb-load.lift+22+f*f*268;
            if(debris)iceShard(c,x,y,noise(i)*debris*0.23,i+t*5);
          }
        }
        tow(c,t,load);
        winch(c,t,load);
        rescue(c,t,load);
      });
    }
    backdrive(c,t);
    c.restore();
    if(t<92)ambient(c,X,Y,t,dusk?copper:goldH,68,136,0.41);
    streaksAlong(c,X,Y,t,gate(t,81.3,84.69,85.62,88.3),aqua);
  }


  function sonic(b,c,X,Y,t,u) {
    multiverse(b,X,Y,t);
    const P=aim([380*sin(u),564-873*rise(u,0,5.9),-919],[0,42,0]);
    earthGlobe(b,0,1352-332*rise(u,0,6),1135-563*rise(u,0,6),t);
    for(let i=0;i<4;i++){
      const q=phase(u,i*1.44,i*1.44+1.7);
      if(!q||q===1)continue;
      const y=lerp(-255,429,q);
      push(b,0,y,1,0.19*sin(u));
      b.scale(1,0.34);
      for(let j=0;j<10;j++)ring(b,0,0,124+q*(671+j*26),rgba(i%2?aqua:goldH,0.77*(1-q)),9);
      b.restore();
      steam(c,0,y,t,2.55,13,i,white,(1-q)*0.32);
    }
    const frame=robotBody(b,P,{x:0,y:-156,z:0,scale:1.93,yaw:0.56*sin(u)},FLY,t,{wings:1});
    if(frame){booster(b,frame.joints,t,1);feetThrust(b,frame.joints,58,t,1);}
    streaksAlong(c,X,Y,t,0.84,aqua);
  }
  function history(c,X,Y,t,p) {
    if(p<2.53 || p>=43.51)return;
    const i=clamp(round(p)-3,0,40),v=p-(i+3),h=gate(v,-0.49,-0.21,0.16,0.51);
    const col=keyCol(LOG[i])[1];
    veil(c,0.89*h,()=>{
      full(c,X,Y,fade(c,0,-Y,0,Y,deep(col,0.87),deep(col,0.55),night));
      for(let j=0;j<7;j++) {
        const q=polar(0,0,j*tau/7+t*0.58,349+v*116);
        sign(c,i,...q,99+67*v,t,col,0.85);
      }
      // Five visual families give the other worlds depth. The earliest
      // seasons also replay the distinct geometry of their own set pieces.
      const id=signatures[i];
      if(i===13||i===14||i===15){
        disc(c,0,-162,276,goldH);
        for(let k=0;k<6;k++){
          const w=308-k*45,y=226-88*k;
          rect(c,-w*0.68,y-65,w*1.36,79,deep(col,0.68));
          for(let m=-3;m<=3;m++)rect(c,m*w*0.18-7,y-48,14,33,light(col,0.48));
          poly(c,[[-w,y-57],[-w*0.39,y-89],[0,y-142],[w*0.39,y-89],[w,y-57],[0,y-41]],ink,goldH,4);
        }
      }
      if(i===1){
        for(let j=0;j<26;j++){
          const a=j*tau/26+t*0.76;
          line(c,[polar(0,0,a,279),polar(0,0,a,582+105*sin(t*17+j))],goldH,12);
        }
        disc(c,0,0,273,enamel(c,-273,546,copper));glow(c,0,0,776,GOLD,0.69);
      }
      if(i===24||i===38||i===33){
        for(let j=0;j<148;j++){
          const x=X*(2*noise(j)-1),y=Y*(2*frac(noise(77+j)+t*0.37)-1);
          disc(c,x,y,2+11*noise(j+64),white);
        }
      }
      if(i===34){
        for(const d of sides)for(let k=0;k<23;k++) {
          const f=frac(t+k/23);
          line(c,[[d*141,-207],[d*(X+73),Y]],col,8);
          const y=lerp(-207,Y,f*f);
          line(c,[[-X*f,y],[X*f,y]],goldH,2+12*f);
        }
      }
      if(id==='bolt'||id==='scan'||id==='siren'||id==='grid'){
        for(let j=0;j<13;j++){
          const q=polar(0,0,j*tau/13+t,1183);
          K.bolt(c,0,0,...q,j+floor(t*17),0.94,col);
        }
      }else if(id==='dna'||id==='ribbon'||id==='yin'||id==='wave'){
        for(let k=0;k<32;k++){
          const a=k*0.35+t*8,x=sin(a)*316,y=44*k-673;
          line(c,[[-x,y],[x,y]],rgba(col,0.78),9);
          jewel(c,-x,y,17,aqua);jewel(c,x,y,19,col);
        }
      }else if(id==='atom'||id==='orbit'||id==='prism'){
        for(let j=0;j<5;j++){
          push(c,0,0,1,t+j*PI/5);c.scale(1,0.34);
          ring(c,0,0,432,white,7);c.restore();
          const a=j+t*9;
          jewel(c,...turn([432*cos(a),157*sin(a)],t+j*PI/5),34,col);
        }
      }else if(id==='gem'||id==='crystal'||id==='spell'){
        for(let k=-4;k<=4;k++) {
          const x=k*137,y=387+66*cos(k);
          poly(c,[[x-66,y],[x,y-417],[x+66,y]],enamel(c,y-411,412,col),goldH,3);
          current(c,[x,y-417],[0,-340],col,t,13);
        }
      }else {
        for(let k=0;k<38;k++) {
          const a=k*tau/38+t*0.68;
          poly(c,[polar(0,0,a-0.03,1446),polar(0,0,a,107),polar(0,0,a+0.03,1446)],rgba(col,0.54));
        }
        glow(c,0,0,756,col,0.81);
      }
    });
  }

  // Retrace the flight with the same two-digit coordinates used by the
  // inscription on the starter gear. The final shot reveals the number.
  function constellation(b,c,X,Y,t,u){
    multiverse(b,X,Y,t,[113*u,37*u]);
    const pull=rise(u,3.5,9.4);
    const lines=[
      [[-153,-276],[-383,53],[-62,53]],
      [[-136,-226],[-136,272]],
      [[368,-261],[74,-261],[74,-36],[293,-36],[383,21],[383,181],[295,266],[57,266]]
    ];
    const stars=[];
    lines.forEach((path,i)=>{
      const count=[12,9,24][i];
      const total=path.slice(1).reduce((a,q,j)=>a+hypot(q[0]-path[j][0],q[1]-path[j][1]),0);
      for(let j=0;j<count;j++) {
        let d=j*total/(count-1);
        for(let k=1;k<path.length;k++){
          const a=path[k-1],b=path[k],l=hypot(b[0]-a[0],b[1]-a[1]);
          if(d<=l+0.01){stars.push({q:mix(a,b,d/l),i});break;}
          d-=l;
        }
      }
    });
    const v=44*phase(u,0,8.12),n=floor(v),now=stars[n];
    const next=stars[min(44,n+1)];
    const [x,y]=mix(now.q,next.q,frac(v));
    const scale=lerp(3.36,0.97,pull);
    push(b,-x*scale*(1-pull),-y*scale*(1-pull),scale,0.19*(1-pull));
    for(let i=0;i<=n;i++){
      const q=stars[i].q;
      if(i && stars[i-1].i===stars[i].i) {
        line(b,[stars[i-1].q,q],GOLD,28);line(b,[stars[i-1].q,q],white,7);
      }
      medallion(b,...q,26,i,t);
      glint(b,...q,14+13*cos(t*4+i),0.78);
    }
    if(now.i===next.i)line(b,[now.q,[x,y]],goldH,9);
    glint(b,x,y,83);
    b.restore();
    const f=gate(u,0,0.52,7.62,8.61);
    if(f){
      const P=aim([0,280,-951],[0,21,0]);
      push(c,x*pull,y*pull,f*0.87,0);
      const frame=robotBody(c,P,{x:0,y:-147,z:0,scale:1.34,yaw:u},FLY,t,{wings:1});
      if(frame)feetThrust(c,frame.joints,51,t,1);
      c.restore();
    }
    for(let j=0;j<5;j++)shock(c,0,0,681+j*81,phase(u,8.64+j*0.32,10.54+j*0.32),WHEEL[j]);
    title(c,0,392,'PARALLEL WORLDS',45,rise(u,9,10));
  }


  function launchRoom(b,c,X,Y,t){
    const u=t-106;
    const P=aim([0,1640-u*225,-1392],[0,535,0],0,{f:688});
    bay(b,c,P,X,Y,t,{lights:i=>0.16+0.1*sin(i)});
    veil(b,0.6,()=>robotBody(b,P,{x:0,y:0,z:0,scale:4.75},poses.stand,t,{wings:0.3}));
    const q=P.proj([0,763,0]);
    if(q){
      const alive=rise(u,3.4,5);
      glow(c,q[0],q[1],184,aqua,alive);
      glint(c,q[0],q[1],36,alive,aqua);
    }
  }
  const siegeDuration=112000;
  function trail({duration}){
    const {shoot,X,Y}=theatre();
    const play=shoot(duration,(b,c,clock)=>{
      const t=clock*siegeDuration/duration;
      if(t<106){
        siege(b,c,X,Y,t);
        if(t>104.44){
          // Descend through the powered manhole. Its opening starts at the
          // street gear and grows until it has passed all four corners.
          const q=rise(t,104.44,106);
          const [,focus,zoom]=framing(t);
          const y=(397-focus)*zoom*(1-q);
          const r=118*zoom+q*q*hypot(X,Y)*1.3;
          const tilt=0.5+0.5*q;
          push(c,0,y,1,0);
          c.scale(1,tilt);
          shadedGear(c,0,0,r*1.55,31,t*2,BRASS,{spokes:8,a:q});
          ring(c,0,0,r,aqua,9);
          c.restore();
          c.save();c.beginPath();c.ellipse(0,y,r,tilt*r,0,0,tau);c.clip();
          launchRoom(c,c,X,Y,t);
          c.restore();
        }
      }else launchRoom(b,c,X,Y,t);
      grade(b,X,Y,'#9887ff',0.14,0.43);
      full(c,X,Y,rgba(night,1-gate(t,0,0.84,110.9,112)));
    });
    return play.stop;
  }

  // ACT III. Mount the caretaker on a moving catwalk. Repose its front
  // leg about the shoulder, then lower the cap with the paw, on one clock.
  function signal(b,c,t,sc,dogLayer,dog){
    const {X,Y,k}=sc;
    const press=rise(t,6.1,6.64),lit=rise(t,6.47,7.42);
    const walk=rise(t,0,4.6),zoom=rise(t,2.3,5.75);
    const x=lerp(-X-210,-142,walk),y=192+58*zoom,s=1.37+1.59*zoom;
    const run=gate(t,0.18,0.6,3.4,4.55);
    const P=aim([-376+261*walk,248,lerp(-1438,-1150,walk)],[0,408,0],0,{f:661});
    bay(b,c,P,X,Y,t,{lights:i=>0.04+0.85*rise(t,6.6+i*0.14,7.2+i*0.14)});
    veil(b,0.46,()=>robotBody(b,P,{x:0,y:0,z:0,scale:4.75},poses.stand,t,{wings:0.32}));
    full(b,X,Y,rgba(night,0.55*(1-lit)));
    for(let i=-10;i<=10;i++){
      const rx=i*235-50*walk;
      fittings(b,rx,y-151,16,184,'#526984');
      rect(b,rx+3,y-108,10,43,lit?goldH:'#926755');
    }
    rect(b,-X,y-144,X*2,14,brass(b,y-144,14));
    fittings(b,-X-51,y,X*2+102,143,'#2c455e');
    for(let j=-14;j<=14;j++)rect(b,j*112-64,y+28,72,9,j<lit*24-11?aqua:'#141824');
    // The amber safety cap slides open as the dog approaches.
    const px=-142+65*s,py=y-39+press*34;
    fittings(b,px-104,y-7,208,91,'#452719');
    rect(b,px-68,py,136,y-py+8,enamel(b,py,46,'#c82622'));
    rect(b,px-68,py,136,6,lit?goldH:'#ff8c6f');
    title(b,px,y+35,'IGNITION',24);
    const cover=rise(t,2.4,4.5);
    push(b,px+72,y,1,cover*2.06);
    silhouette(b,'M-148 0V-57H-134L-131 -66H-12L-2 -55V0Z','#8be7ff44','#b3f0ff',4);
    jewel(b,0,0,13,CHROME[1]);b.restore();
    const reach=rise(t,4.5,5.68);
    dog((X+x)*k,(Y+y)*k,s*220*k,t,{run,wag:gate(t,3.5,5,6,8.6),look:17*reach-45*lit,bite:lit*0.37});
    // Select the near leg by its shoulder. Avoid depending on an SVG child index.
    if(reach){
      const leg=Array.from(dogLayer.children).find(n=>n.getAttribute('transform')?.startsWith('translate(32 '));
      if(leg){
        const angle=-reach*(59-32*press);
        leg.setAttribute('transform','translate(32 -68) rotate('+angle+')');
        leg.firstElementChild.setAttribute('transform','rotate('+(reach*24)+' 0 30)');
        leg.firstElementChild.firstElementChild.setAttribute('transform','rotate('+(-angle-reach*24)+' 0 59)');
      }
    }
    if(lit){
      glow(c,px,py,241,GOLD,lit*0.76);
      shock(c,px,py,446,phase(t,6.49,8.3),GOLD);
      const end=[X+20,-77];
      current(c,[px,py],mix([px,py],end,rise(t,6.8,8.8)),aqua,t,lit*11);
      sparks(c,px,py,t,58,32,6,0.78,GOLD,lit);
    }
  }
  // A short moving signature for each installment at the relay, repeated
  // on the matching acceleration gate. Geometry stays independent of FPS.
  const signatures=[
    'bolt','sun','ribbon','atom','dna','star','prism','aura','wave',
    'wheel','pages','feather','teeth','yin','blade','gem','flag','grid','leaf',
    'siren','clock','claw','wind','fossil','badge','spell','compass','stripe',
    'piston','ink','cloud','anchor','scan','jaw','rail','shuriken','cube',
    'orbit','split','sword','crystal'
  ];
  function sign(c,n,x,y,r,t,col,q){
    if(q<=0||r<1)return;
    push(c,x,y,r/100);c.globalAlpha*=q;c.lineJoin='round';c.lineCap='round';
    const stroke=(pts,w=5,h=col)=>line(c,pts,h,w);
    const shape=(pts,h=col)=>poly(c,pts,h,white,2);
    const spokes=(count,f)=>{
      for(let j=0;j<count;j++){c.save();c.rotate(j*tau/count);f(j);c.restore();}
    };
    const wave=(a,k)=>series(21,j=>[-96+9.6*j,24*sin(j*0.38+a+t*5)+k]);
    const slice=(a,d,z)=>series(28,j=>polar(0,0,a+d*j/27,z));
    const star=(k,v,angle=0)=>series(2*k,j=>polar(0,0,angle+j*PI/k,j%2?v:87));
    const zig=[[-5,-91],[-60,4],[-8,0],[-34,92],[62,-22],[15,-18],[49,-91]];
    const crystal=[[0,-90],[64,-33],[33,73],[-31,73],[-64,-33]];
    glow(c,0,0,126,col,0.5);
    switch(signatures[n]){
      case 'bolt':shape(zig);break;
      case 'sun':jewel(c,0,0,45,col);spokes(13,()=>stroke([[0,56],[0,92]]));break;
      case 'ribbon':for(let i=0;i<3;i++)stroke(wave(i,i*19-19),9,WHEEL[i+1]);break;
      case 'atom':spokes(3,()=>stroke(series(36,j=>[91*cos(tau*j/35),32*sin(tau*j/35)]),4));jewel(c,0,0,18,col);break;
      case 'dna':for(let i=-4;i<=4;i++)stroke([[-44*sin(i+t),i*20],[44*sin(i+t),i*20]],4,white);
        for(const d of sides)stroke(series(42,j=>[d*44*sin(j/5-4+t),j*4-80]));break;
      case 'star':shape(star(5,31,-PI/2));break;
      case 'prism':stroke([[-76,53],[0,-73],[76,53],[-76,53]]);WHEEL.forEach((h,i)=>stroke([[0,1],[87,i*18]],5,h));break;
      case 'aura':for(let i=0;i<4;i++)ring(c,0,0,87*frac(i/4+t),col,6);break;
      case 'wave':for(let i=0;i<3;i++)stroke(wave(i*0.18,21*i-25));break;
      case 'wheel':ring(c,0,0,79,col,14);spokes(5,()=>stroke([[0,0],[0,76]],13));break;
      case 'pages':for(const d of sides)shape([[0,58],[d*82,31],[d*82,-60],[0,-28]]);break;
      case 'feather':for(let i=0;i<5;i++)shape([[-41,49],[i*17,-87+i*22],[82-i*22,-27+i*22]]);break;
      case 'teeth':case 'jaw':for(const d of sides)for(let i=-2;i<=2;i++)shape([[i*31-16,d*56],[i*31+15,d*56],[i*31,d*(n===12?10:1)]]);break;
      case 'yin':disc(c,0,0,78,col);disc(c,0,-37,38,night);disc(c,0,-37,11,white);disc(c,0,37,11,night);break;
      case 'blade':case 'shuriken':spokes(n===14?4:6,()=>shape([[0,0],[39,11],[0,88],[-13,28]]));break;
      case 'gem':case 'crystal':shape(crystal);for(const p of crystal)stroke([[0,0],p],3,white);break;
      case 'flag':for(let i=0;i<6;i++)for(let j=0;j<4;j++)rect(c,i*27-80,j*27-51+6*sin(i+t),27,27,(i+j)%2?col:white);break;
      case 'grid':case 'scan':for(let i=-3;i<=3;i++){stroke([[22*i,-64],[22*i,64]],4);if(n===17)stroke([[-64,22*i],[64,22*i]],3,white);}break;
      case 'leaf':shape([[-67,71],[-44,-39],[82,-82],[40,42]]);stroke([[-86,96],[51,-57]],6,white);break;
      case 'siren':spokes(2,()=>shape([[0,0],[90,-28],[90,28]]));jewel(c,0,0,31,col);break;
      case 'clock':case 'compass':ring(c,0,0,77,col,8);c.rotate(t*4);shape([[0,-82],[17,8],[0,69],[-17,-8]]);break;
      case 'claw':case 'stripe':case 'ink':for(let i=-1;i<=1;i++)shape([[i*41-35,71],[i*41,9],[i*41+39,-72],[i*41+16,13]]);break;
      case 'wind':case 'cloud':for(let i=1;i<=4;i++)stroke(slice(t+i,4.6,21*i),8);break;
      case 'fossil':stroke(series(60,j=>polar(0,0,j*0.24,j*1.46)),8);break;
      case 'badge':shape([[-69,-67],[69,-67],[59,24],[0,83],[-59,24]]);shape(star(5,15).map(p=>p.map(v=>v*0.42)),white);break;
      case 'spell':ring(c,0,0,86,col,5);stroke(series(7,i=>polar(0,0,i*2*PI/3,79)));break;
      case 'piston':stroke([[-41,-49],[31,59]],22);ring(c,31,59,22,col,8);stroke([[-72,-22],[-9,-76]],27);break;
      case 'anchor':ring(c,0,-61,21,col,9);stroke([[0,-36],[0,65]],12);stroke(slice(0,PI,69),12);break;
      case 'rail':for(const d of sides)stroke([[d*68,86],[d*19,-88]]);for(let i=-2;i<4;i++)stroke([[-46-i*9,i*26],[46+i*9,i*26]]);break;
      case 'cube':stroke(star(3,87,PI/6).concat([[75,44]]));spokes(3,()=>stroke([[0,0],[0,85]]));break;
      case 'orbit':spokes(9,()=>jewel(c,0,73,14,col));jewel(c,0,0,27,white);break;
      case 'split':for(const d of sides)shape([[d*5,74],[d*69,0],[d*69,-63],[d*5,-63]],d<0?'#fc3037':'#3181ff');break;
      case 'sword':shape([[-11,48],[-11,-51],[0,-97],[11,-51],[11,48]]);stroke([[-41,44],[41,44]],14);break;
    }
    c.restore();
  }


  function relay(b,c,X,Y,t,u,sc,frame,groups,key){
    const front=rise(u,0,1.2),finish=rise(u,20.4,24.5);
    const p=clamp((u-1.15)/0.47,0,41),n=min(40,floor(p));
    const era=eraOf(n);
    const atX=lerp(108,0,finish),atY=lerp(-89,-22,finish);
    const z=1.05+0.41*finish;
    const at=v=>[atX+(v[0]-200)*z,atY+(v[1]-223)*z];
    chamber(b,X,Y,t);
    full(b,X,Y,'#070e20b5');
    rimLights(b,atX,atY,276+42*finish,t,front);
    const pp=partPositions(frame);
    sc.place(frame,atX,atY,z,0,front);
    for(let i=0;i<41;i++){
      const energy=rise(p,i,i+0.85);
      groups[i]?.setAttribute('opacity',0.12+0.88*energy);
      const q=at(pp[i]);
      const colour=ERA_LIGHT[eraOf(i)];
      if(energy>0)bloom(c,...q,16+23*(1-energy),colour,0.48*energy);
    }
    const activeX=-289;
    const start=[activeX,307],end=at(pp[n]);
    const span=phase(p,n,n+1);
    const col=keyCol(LOG[n])[1];
    const hot=sin(PI*span);
    const deck=1-finish;
    veil(c,deck,()=>{
      fittings(c,-X-34,233,2*X+68,158,'#1f3d54');
      for(let i=0;i<41;i++){
        const x=activeX+(i-p+0.5)*128;
        if(abs(x)>X+98)continue;
        const a=PI/16*(i%2)+p*(i%2?-1:1)*1.42;
        const on=rise(p,i-0.55,i+0.3);
        shadedGear(c,x,307,69,16,a,on?BRASS:CHROME,{spokes:6});
        keySprite(c,x,307,104,LOG[i],1.41*sin(on*PI),0.44+0.56*on,0.44*on);
        rect(c,x-41,383,82,5,i<=n?ERA_LIGHT[eraOf(i)]:ink);
      }
      title(c,0,-412,['SHOWA','HEISEI','REIWA'][era],44);
      const part=groups[n]?.getAttribute('data-part')||'';
      title(c,0,439,String(n+1).padStart(2,'0')+' / 41    '+part.toUpperCase(),30);
      const badge=[activeX,-88];
      shadedGear(c,...badge,163,27,-p*0.42,BRASS,{glowA:0.4,glowCol:col});
      disc(c,...badge,124,night);
      sign(c,n,...badge,102,t,col,1);
      current(c,start,[activeX,34],col,t,6+hot*3);
      // A half-second of travel from each signature into its actual socket.
      const to=v=>curve([activeX+105,-90],[-115,-376],end,v);
      const pts=series(29,j=>to(max(0,span-(28-j)*0.021)));
      ribbon(c,pts,15,col,hot);glint(c,...to(span),39,hot);
      glow(c,...end,59,col,span);
    });
    if(finish>0){
      const size=0.62;
      const loc=[-302,-39];
      const pin=[loc[0],loc[1]+18*size];
      const dest=at([157,524]);
      const dx=dest[0]-pin[0],dy=dest[1]-pin[1];
      const gears=chain(...pin,atan2(dy,dx),[48,35,51,34,49,39,37,45],0);
      const last=gears[gears.length-1],s=hypot(dx,dy)/hypot(last.x-pin[0],last.y-pin[1]);
      const links=gears.map(g=>({...g,x:pin[0]+s*(g.x-pin[0]),y:pin[1]+s*(g.y-pin[1]),R:g.R*s}));
      const wind=rise(u,23.7,26);
      const angle=-wind*PI;
      sc.place(key,loc[0]+18*size*sin(angle),pin[1]-18*size*cos(angle),size,angle,finish);
      drawTrain(b,links,wind*PI*1.5,BRASS,{reveal:finish,glowA:wind*0.56});
      for(let i=0;i<links.length;i++){
        const g=links[i];
        glint(c,g.x,g.y,39,gate(wind,i/12,i/12+0.1,i/12+0.2,i/12+0.31),aqua);
      }
      glow(c,...dest,164,aqua,wind);
      shock(c,...at([200,173]),481,phase(u,25.2,27.4),goldH);
      title(c,0,-403,'ALL SYSTEMS ZENKAI',46,finish);
    }
  }
  function takeoff(b,c,X,Y,t,u,tell){
    const f=678;

    const lift = 1800 * ramp(u, 0.4, 3) / 3.6, camY = lerp(60, lift * 0.85, rise(u, 2.2, 5)), roll = 0.06 * sin(u * 0.7);
    let robJ = null;
    const climber = { x: 0, y: lift, z: 0, yaw: 0.25 * sin(u * 0.6), scale: 4.7 }, climbPose = rig.blend(idle('stand', t, 3), FLY, rise(u, 0.3, 1.8));
    const drawClimber = () => {
      elevator(b,P,lift,u);
      return robotBody(b,P,climber,climbPose,t,{wings:0.2+0.8*rise(u,1.3,3.9)});
    };
    if (u > 2) tell();
    const P = aim([-490*cos(u*0.71), camY, -1430-277*sin(u*0.84)], [0, max(500, lift + 500), 200], roll, { f });
    b.save(); c.save(); b.rotate(roll); c.rotate(roll);
    if (camY < 2200) {
      // outside the hangar: the fused city at night around it, the open roof
      const nightPal = { top: '#04061a', mid: '#141a44', low: '#3a2a5a', sun: '#c8d8ff', ground: ['#2a2834', '#16141c', '#08080c'], road: '#14141a', haze: '#3a3a6a' };
      city(b, c, P, X, Y, t, { pal: nightPal, sunAz: -0.5, sunEl: 0.5, lit: 0.9, lamps: 1, clouds: false, items: [{ d: -1, draw: () => { robJ = drawClimber(); } }, { d: depthKey(P, [0, 900, 0]) + 400, draw: () => { solid(b, P, { x0: -1400, x1: 1400, z0: -1700, z1: 1300, y1: 1900, seed: 1 }, { pal: ['#0a0e14', '#2a3a44', '#6a8a9a'], lit: 0.3 }, 1500); const q = P.proj([0, 1902, -200]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 1200 / q[2], '#ffd8a0', 0.4)); } }] });
    } else {
      b.fillStyle = fade(b, 0, -Y, 0, Y, '#020410', '#0a1238', '#2a3a7a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      for (let i = 0; i < 160; i++) disc(b, (noise(i + 1600) - 0.5) * X * 2.4, (noise(i + 1601) - 0.5) * Y * 2.4, 1.2, rgba(white, 0.6 * noise(i + 1602)));
    }
    if (camY >= 2200) robJ = drawClimber();
    if (robJ) feetThrust(c, robJ.joints, P.f * 4.7 * 18 / max(200, robJ.depth), t, lightUp(u, 0, 0.6));
    booster(c,robJ?.joints,t,gate(u,0.64,2.38,6.9,8));
    // smoke rolling out from the pad, and cloud layers passing down past the camera
    if (u < 4.5) for (let i = 0; i < 26; i++) { const an = noise(i + 1703) * tau, rr = (200 + 700 * noise(i + 1700)) * (0.3 + u * 0.35), q = P.proj([cos(an) * rr, 40 + 160 * noise(i + 1701) + u * 30, sin(an) * rr * 0.6]); if (q) { const sc2 = P.f / q[2], a2 = 0.5 * (1 - phase(u, 2.5, 4.5)); glow(c, q[0], q[1], (160 + 110 * u) * sc2, i % 3 ? '#d8d0d8' : '#ffd8b0', a2); glow(c, q[0] - 30 * sc2, q[1] - 30 * sc2, (90 + 60 * u) * sc2, white, a2 * 0.4); } }
    if (u > 0.3 && u < 3) { const q = P.proj([0, 20, 0]); if (q) for (const sd of [-1, 1]) sparks(c, q[0] + sd * P.f * 300 / q[2], q[1], u, 40, 16, 2600 + sd, P.f / q[2] * 1.4, '#ffc070', 1 - phase(u, 1.5, 3), { dir: -PI / 2 + sd * 0.9, spread: 1.4 }); }
    cloudBreak(c,X,Y,t,u);
    b.restore(); c.restore();

  }

  // Each accelerator is a hollow 3D ring. Split it at the axle so the
  // camera can move through the central opening and overtake the robot.
  function accelerator(c,P,i,dy,t,p,front){
    const side=front?-1:1;
    const r=322,h=22,n=28;
    const col=worldColour(i);
    const spin=(i%2?1:-1)*(0.4*t+i*0.8);
    const light=gate(p-i,-0.86,0,0.32,1.36);
    const v=(a,R,y)=>[R*cos(a),dy+y,R*sin(a)];
    const base=i===44?GOLD:tint('#4b567e',col,0.58);
    const steel=tint(base,goldH,light*0.47);
    const rail=tint(col,white,light*0.52);
    const z=P.view([0,dy,0])[2];
    if(z<160)return;
    const high=z<1600;
    for(let j=0;j<n;j++){
      const a=j*tau/n+spin,mid=a+PI/n,d=a+tau/n;
      if(side*sin(mid)<0)continue;
      const tooth=r+79+(j%2?20:0);
      const flare=j%3?'#3a4c70':steel;
      const edge=high?ink:undefined;
      const y=P.pos[1]>dy?h:-h;
      face(c,P,[v(a,r,y),v(d,r,y),v(d,tooth,y),v(a,tooth,y)],j%2?steel:deep(steel,0.3),edge,1);
      const rim=front?tooth:r;
      if(high){
        const a0=a+0.014,b0=d-0.014;
        face(c,P,[v(a0,r+9,y),v(b0,r+9,y),v(b0,tooth-9,y),v(a0,tooth-9,y)],
          q=>vfade(c,q,light>0.5?goldH:CHROME[1],deep(steel,0.56),night),ink,1);
        seg(c,P,v(a0,r+16,y),v(b0,r+16,y),rail,3);
        seg(c,P,v(a0,tooth-17,y),v(b0,tooth-17,y),GOLD,2);
      }
      face(c,P,[v(a,rim,-h),v(d,rim,-h),v(d,rim,h),v(a,rim,h)],
        q=>vfade(c,q,light>0.2?goldH:CHROME[2],flare,night),edge,1);
      if(high){
        seg(c,P,v(a,rim,y),v(d,rim,y),GOLD,2);
        seg(c,P,v(a+0.02,rim,0),v(d-0.02,rim,0),rail,4);
        if(j%2===0){
          const q=P.proj(v(mid,rim,0));
          if(q)glint(c,q[0],q[1],min(34,P.f*13/q[2]),0.37+0.52*light,rail);
        }
      }
    }
    if(high){
      const a=spin*0.64;
      for(const d of sides){
        const m=a+(d<0?PI:0);
        if(sin(m)*side<0)continue;
        const q=P.proj(v(m,387,0));
        if(!q||q[2]<109)continue;
        const size=P.f*72/q[2];
        disc(c,q[0],q[1],size,night);ring(c,q[0],q[1],size,brass(c,q[1]-size,2*size),size*0.11);
        if(i>=3&&i<44)sign(c,i-3,q[0],q[1],size*0.77,t,col,1);
        else title(c,q[0],q[1],String(i+1),size*0.81);
      }
    }
  }
  function launchRail(b,c,X,Y,t,u){
    const a=phase(u,0.2,22);
    const p=-1+45*a;
    const colour=worldColour(clamp(round(p),0,44));
    const distance=1042+298*cos(u*0.66)+184*rise(u,18,22);
    const h=541*sin(u*0.48-0.9)+219*rise(u,17,22);
    const side=303*sin(u*0.79);
    const P=aim([side,h,-distance],[0,53,0],0,{f:731});
    const bank=0.44*sin(u*0.79)+0.31*cos(u*0.39);
    multiverse(b,X,Y,t,[t*23,u*122]);
    history(b,X,Y,t,p);
    const jet=0.62+0.34*a;
    for(const ctx of [b,c])push(ctx,0,0,1,bank);
    // Streaking gases in the lanes between the rings.
    for(let i=0;i<228;i++){
      const z=frac(noise(578+i)-p*0.15);
      const angle=i*2.4+t*0.23,rad=246+206*noise(i);
      const q=[cos(angle)*rad,(z-0.5)*3105,sin(angle)*rad];
      seg(b,P,q,[q[0],q[1]-51-a*146,q[2]],rgba(i%3?colour:white,0.18*sin(z*PI)),2.3);
    }
    // A narrow cone of light in the vacuum behind the two nozzles.
    for(let j=0;j<5;j++){
      const pts=series(34,i=>{
        const v=i/33,ang=t*2.2-v*5+j*tau/5;
        return P.proj([v*231*cos(ang),-124-v*1310,221*v*sin(ang)]);
      }).filter(Boolean).map(q=>q.slice(0,2));
      ribbon(b,pts,44,WHEEL[j],0.76);
    }
    const levels=[];
    for(let i=0;i<45;i++){
      const dy=(i-p)*458;
      if(abs(dy)>3650)continue;
      levels.push({i,dy,d:abs(h-dy)});
    }
    levels.sort((l,r)=>r.d-l.d);
    const accent=gate(u,2,5,13,17)*sin(t*1.9);
    for(const v of levels)accelerator(b,P,v.i,v.dy,t,p,false);
    const pose=rig.blend(FLY,HERO,0.19+accent*0.16);
    pose.chest=[0.13*sin(u),0.09*sin(u*2),-0.12*sin(u*1.47)];
    const frame=robotBody(b,P,{x:0,y:-146,z:0,scale:1.6,yaw:0.39*sin(u*1.34)+PI*2*rise(u,9,12.8)},
      pose,t,{wings:0.68+0.31*cos(u*1.24)});
    if(frame){
      booster(b,frame.joints,t,jet);
      feetThrust(b,frame.joints,min(66,P.f*24/frame.depth),t,jet);
    }
    for(const v of levels){
      const y=P.proj([0,v.dy,-381]);
      const window=y?gate(y[1],-291,-195,46,128):0;
      veil(c,1-window*0.87,()=>accelerator(c,P,v.i,v.dy,t,p,true));
    }
    b.restore();c.restore();
    const tick=frac(p);
    // Keep the pulses local to the gear rims. No full-screen flash at speed.
    if(p>=0){
      const col=worldColour(min(44,floor(p)));
      veil(c,(1-tick)*0.52,()=>{
        push(c,0,0,1,bank);
        c.scale(1,0.19+0.15*abs(sin(t)));
        ring(c,0,0,185+tick*611,col,13);c.restore();
      });
    }
    streaksAlong(c,X,Y,t,0.25*a,colour);
    const y=min(Y-69,552);
    if(p>2.5 && p<43.5){
      const name=LOG[round(p)-3].toUpperCase();
      title(c,0,-y,name,47);
    }
    fittings(c,-156,y-34,312,68,'#162843');
    title(c,0,y,'GATE  '+String(clamp(1+round(p),1,45)).padStart(2,'0')+' / 45',36);
    for(let j=0;j<45;j++)rect(c,(j-22)*16-6,y+41,12,6,p+0.04>=j?worldColour(j):'#263655');
    if(u>20){
      const q=rise(u,20,23);
      shafts(c,0,-119,{t,angle:0.51*t,spread:tau,n:27,length:hypot(X,Y),width:182,col:goldH,a:0.39*q});
      glow(c,0,-55,571,GOLD,q*0.57);
    }
  }
  function sunrise(b,c,X,Y,t,u){
    multiverse(b,X,Y,t,[u*75,0]);
    const R=hypot(X,Y),charge=rise(u,0.4,4.7);
    const plunge=rise(u,6.8,10.6);
    const scale=1.1-0.4*charge+plunge*0.65;
    const center=-53;
    // Bring all 45 rings into a single five-blade mechanical sun.
    const spin=u*0.17+rise(u,3,6.6)*PI;
    const radius=356+107*charge;
    const v=(angle,r)=>polar(0,center,angle,r);
    for(let j=0;j<5;j++){
      const angle=j*tau/5+spin;
      const arm=series(46,k=>v(angle+k/42*1.46,34+k/42*radius));
      ribbon(b,arm,117,WHEEL[j],0.6+0.3*charge);
      for(let i=0;i<9;i++){
        const n=j*9+i;
        const point=v(angle+i*0.16,74+i*(radius/9));
        const fire=rise(u,i*0.37,0.68+i*0.37);
        const r=21+i*5;
        shadedGear(b,...point,r,15,t*(i%2?-1:1),i%2?BRASS:WHEEL[j],{glowA:fire*0.36});
        const target=v(angle+1.37,R);
        const pulse=gate(u,2+i*0.26,3.5+i*0.26,6,9.2);
        if(pulse)current(b,point,target,WHEEL[j],t,5*pulse);
        if(n===44)rimLights(b,0,center,radius,t,charge);
      }
    }
    const opening=gate(u,2,4.9,7.4,9.2);
    for(let j=0;j<5;j++){
      const a=spin+tau*j/5;
      shafts(b,0,center,{angle:a,spread:1.15,n:14,length:R*1.32,width:166,col:WHEEL[j],a:0.43*opening,t});
    }
    shock(b,0,center,R,phase(u,4.58,7.1),goldH);
    glow(b,0,center,439,white,opening*0.84);
    const pose=track([[0,FLY],[3.6,HERO,1.7],[7.2,poses.stand],[10.3,FLY]],u);
    const z=scale*2.58;
    const q=robotBody(b,flat(1650,center+95*z+plunge*224),{x:0,y:0,z:0,scale:z,yaw:0.33*sin(u*1.54)},pose,t,
      {wings:0.5+0.5*charge});
    if(q)feetThrust(c,q.joints,34,t,0.41+0.41*plunge);
    streaksAlong(c,X,Y,t,plunge,white);
    cloudBreak(c,X,Y,t,clamp(u-2.63,0,7.3));
  }


  function homecoming(b,c,X,Y,t,u,stage,frame,m,glowLim){
    const {place,k}=stage;
    let rob;
    const horizon=min(Y*0.5,312);

    b.fillStyle = fade(b, 0, -Y, 0, horizon, '#0b1030', '#2a2a64', '#a24f6e'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    b.fillStyle = fade(b, 0, Y * 0.1, 0, horizon+Y*0.05, '#a24f6e', '#ffa45c', '#ffd9a0'); b.fillRect(-X * 1.8, Y * 0.1, X * 3.6, horizon-Y*0.05);
    add(b, () => glow(b, X * 0.45, Y * 0.42, 420, '#ffb070', 0.6));
    for (let i = 0; i < 120; i++) disc(b, (noise(i + 2000) - 0.5) * X * 2.4, -Y + noise(i + 2001) * Y * 0.9, 0.5 + noise(i + 2002), rgba(white, 0.5 * noise(i + 2003)));
    fireworks(b, X, Y, t, 81, 90, 1 - rise(u, 6, 7));
    // skyline with machine towers, then the ground and pad
    // two searchlights from the town, crossing slowly over the pad (they build in, then keep their slow sweep)
    for (const sd of [-1, 1]) shafts(b, sd * X * 0.62, horizon, { angle: -PI / 2 + sd * (0.3 + 0.18 * sin(t * 0.32 + sd)), spread: 0.05, length: Y * 1.7, n: 2, width: X * 0.09, col: sd < 0 ? '#bfe0ff' : '#ffe0b0', a: 0.22 * rise(u, 0.6, 2.6), t, seed: 70 + sd, motes: 0 });
    const sky2 = [];
    for (let i = 0; i < 34; i++) { const bx = -X * 1.2 + i * X * 0.075, hh = horizon*2 * (0.08 + 0.14 * noise(i + 2100)) + (noise(i + 2101) > 0.82 ? Y * 0.22 : 0); sky2.push([bx, hh]); b.fillStyle = fade(b, 0, horizon - hh, 0, horizon, '#3b2f5e', '#6a4a72'); b.fillRect(bx, horizon - hh, X * 0.06, hh); b.fillStyle = rgba('#c8a0c8', 0.5); b.fillRect(bx, horizon - hh, X * 0.06, 2); if (hh > horizon*0.5) shadedGear(b, bx + X * 0.03, horizon - hh - 10, 16, 10, t * 0.3, ['#2a2040', '#4d3f70', '#8a7ab0'], { spokes: 0 }); }
    b.beginPath(); for (const [bx, hh] of sky2) for (let r = 0; r < floor(hh / 14); r++) for (let k = 0; k < 3; k++) if (abs(bx) < 252*(u-2.46) && noise(bx * 0.03 + r * 5 + k * 7) > 0.5) b.rect(bx + 4 + k * X * 0.018, horizon - hh + 6 + r * 14, X * 0.009, 6);
    b.fillStyle = rgba('#ffd890', 0.7); b.fill();
    b.fillStyle = fade(b, 0, horizon, 0, Y, '#3a3350', '#252036', '#110e1a'); b.fillRect(-X * 1.8, horizon, X * 3.6, Y);
    // the pad's markings: spokes out from the centre and a dashed hazard ring
    b.save(); b.translate(0, min(Y * 0.78,478)); b.scale(1, 0.15);
    for (let i = 0; i < 16; i++) { const an = i * tau / 16; line(b, [[cos(an) * 420 * min(1.2, Y / 360), sin(an) * 420 * min(1.2, Y / 360)], [cos(an) * 620 * min(1.2, Y / 360), sin(an) * 620 * min(1.2, Y / 360)]], rgba(i % 2 ? '#e3b23c' : '#4fe0c8', 0.35), 4 / 0.15); }
    b.restore();
    for (const sd of [-1, 1]) steam(b, sd * 520 * min(1.2, Y / 360), Y * 0.8, t, 1.1, 4, 80 + sd, '#d8d0e0', 0.25, sd * 0.2);
    const down = ease(phase(u, 0, 2.2)), z = min(1.2, Y / 360), ry = min(Y * 0.78,478) - (548 - 223) * z;
    const pad = [0, min(Y * 0.78,478)];
    pool(b, pad[0], pad[1], 520 * z, 70 * z, '#4fe0c8', 0.35 + 0.3 * glowLim(down >= 1 ? 1 : 0, t));
    c.save(); c.translate(pad[0], pad[1]); c.scale(1, 0.15); ring(c, 0, 0, 380 * z, rgba('#4fe0c8', 0.6), 6 / 0.15); ring(c, 0, 0, 300 * z, rgba('#ffd27a', 0.45), 4 / 0.15); c.restore();
    const impact=phase(u,2.16,4.9);
    for(const d of sides){
      dust(b,d*191,pad[1],1.43,impact,d+4,'#dec3ad',0.79);
      sparks(b,d*231,pad[1]-24,t,81,55,31+d,1.3,GOLD,gate(u,2.18,2.31,2.68,3.47));
    }
    // a ring gear rises behind the robot once it has landed, turning slowly, and stays
    const halo = ease(phase(u, 3.0, 5.0));
    if (halo > 0) { const hr = 300 * z, hy = ry - 40 * z + 40 * (1 - halo); add(b, () => glow(b, 0, hy, hr * 1.3, GOLD, 0.14 * halo)); b.save(); b.beginPath(); b.arc(0, hy, hr * 1.07, 0, tau); gearPath(b, 0, hy, hr, 40, t * 0.08, 0.05); b.fillStyle = fade(b, 0, hy - hr, 0, hy + hr, rgba(goldH, 0.55 * halo), rgba(GOLD, 0.4 * halo), rgba(goldD, 0.3 * halo)); b.fill('evenodd'); b.restore(); b.beginPath(); b.arc(0, hy, hr * 1.07, 0, tau); b.lineWidth = 2; b.strokeStyle = rgba(goldH, 0.6 * halo); b.stroke(); }
    // the full body comes down, lands on one knee, rises into the hero pose and holds it under the fireworks
    const sc = z * 482 / 185, swap = rise(u, 5.05, 5.96), bodyPose = track([[0, FLY, 1.6], [2.2, poses.kneel, 0.7], [3.4, HERO, 1.9], [5.6, poses.stand]], u);
    if (swap < 1) {
      b.save(); b.globalAlpha *= 1 - swap;
      const fr = robotBody(b, flat(1400, min(Y * 0.78,478)), { x: 0, y: lerp(Y * 2.6, 0, down), z: 0, yaw: lerp(0.5, 0.15, rise(u, 2.2, 3.6)) * (1 - rise(u, 5, 5.6)), scale: sc }, bodyPose, t, { wings: 1-0.79*rise(u,3.68,5.64) });
      if (fr) feetThrust(c, fr.joints, 20 * sc, t, (1 - lightUp(u, 1.8, 2.4)) * (1 - swap));
      if (fr && fr.joints.head && u > 3.4) bloom(c, fr.joints.head[0], fr.joints.head[1], 20 * sc, '#7ff4ff', 0.5 * lightUp(u, 3.4, 4) * (1 - swap));
      b.restore();
    }
    // then the page's own robot takes over, and eases onto the HQ's robot
    const hand = rise(u, 7.12, 8.95);
    let fx = 0, fy = ry, fz = z;
    if (m) { fx = lerp(0, (m.e + 200 * m.a) / k - X, hand); fy = lerp(ry, (m.f + 223 * m.d) / k - Y, hand); fz = lerp(z, m.a / k, hand); }
    place(frame, fx, fy, fz, 0, swap);
    rob = { at: q => [fx + (q[0] - 200) * fz, fy + (q[1] - 223) * fz], z: fz };
    const stomp = phase(u, 2.2, 3.5); if (stomp > 0 && stomp < 1) { c.save(); c.translate(pad[0], pad[1]); c.scale(1, 0.2); ring(c, 0, 0, (200 + 600 * stomp) * z, rgba('#ffe0b0', 0.6 * (1 - stomp)), 8 / 0.2); c.restore(); dust(c, -200 * z, pad[1], z, stomp, 3, '#c8b8c8', 0.55); dust(c, 200 * z, pad[1], z, stomp, 5, '#c8b8c8', 0.55); }
    // the robot's lights settle, breathing slowly
    if (swap > 0 && rob) for (const q of partPositions(frame).slice(-1)) { const p = rob.at(q); bloom(c, p[0], p[1], 18 * fz, '#4fe07a', 0.5 * swap * breathe(t, 4, 0.3)); }
    // the crowd along the bottom edge, heads and raised arms, cheering once it lands
    const cheer = rise(u, 2.4, 3.4);
    c.beginPath();
    for (let i = 0; i < 46; i++) { const hx = -X * 1.15 + i * X * 0.05 + 10 * noise(i + 2900), hop = cheer * abs(sin(t * 4 + i * 1.3)) * 10, hy = Y * (0.9 + 0.05 * noise(i + 2901)) - hop, hr = 17 + 6 * noise(i + 2902);
      c.moveTo(hx + hr, hy); c.arc(hx, hy, hr, 0, tau); c.moveTo(hx - hr * 2, Y * 1.2); c.quadraticCurveTo(hx - hr * 2, hy + hr * 1.2, hx, hy + hr * 1.1); c.quadraticCurveTo(hx + hr * 2, hy + hr * 1.2, hx + hr * 2, Y * 1.2); c.closePath();
      if (cheer > 0.2 && noise(i + 2903) > 0.5) { const sw = sin(t * 3 + i) * 0.3, ax = hx + (noise(i + 2904) > 0.5 ? 1 : -1) * hr * 1.4; c.moveTo(ax - 4, hy + hr); c.lineTo(ax + 30 * sw - 4, hy - hr * 2.4 * cheer); c.lineTo(ax + 30 * sw + 4, hy - hr * 2.4 * cheer); c.lineTo(ax + 4, hy + hr); c.closePath(); } }
    c.fillStyle = '#0c0a12'; c.fill();
    const fadeOut=rise(u,7.1,9);
    for(const ctx of [b,c]){
      ctx.save();ctx.globalCompositeOperation='destination-out';full(ctx,X,Y,rgba(ink,fadeOut));ctx.restore();
    }

  }

  async function land({robot,launched}){
    const sc=theatre(),{X,Y,vector,place,shoot}=sc;
    const frame=vector(root.SentaiRobot.render(41),-200,-223,400,560);
    const key=vector(root.SentaiKeys.renderKey('zenkaiger','after'),-120,-106,240,545);
    const groups=Array.from(frame.firstElementChild.querySelectorAll('[data-part-number]'))
      .sort((a,b)=>Number(a.getAttribute('data-part-number'))-Number(b.getAttribute('data-part-number')));
    const dogLayer=vector(),dog=K.caretaker(()=>dogLayer);
    const glowLim=calm(0.6);
    // onLaunched redraws the bay. Keep the initial matrix as a fallback
    // until the new outside SVG is mounted and measurable.
    const initial=robot?.getScreenCTM?.();
    const outside=()=>root.document?.querySelector?.('#robot [data-robot]')?.getScreenCTM?.()||initial;
    let fired=false,sequence=false;
    function tell(){
      if(fired)return;
      fired=true;
      launched?.();
    }
    await shoot(140000,(b,c,elapsed)=>{
      // Preserve the caretaker and the final DOM handoff on their original clock.
      const t=elapsed>=112?elapsed-40:elapsed;
      dogLayer.setAttribute('opacity',0);
      place(key,0,0,1,0,0);place(frame,0,0,1,0,0);
      if(sequence&&(t<9||t>=36)){
        for(const g of groups)g.removeAttribute('opacity');
        sequence=false;
      }
      if(t>=43)tell();
      if(t<9){
        signal(b,c,t,sc,dogLayer,dog);
      }else if(t<36){
        sequence=true;
        relay(b,c,X,Y,t,t-9,sc,frame,groups,key);
      }else if(t<41){
        const u=t-36,cu=rise(u,0,5),f=683;

        const P = aim([lerp(-200, 0, cu), lerp(140, 80, cu), lerp(-1300, -1000, cu)], [0, lerp(560, 900, cu), 0], 0, { f });
        bay(b, c, P, X, Y, t, { roof: ease(phase(u, 1.2, 4.6)), pad: '#ffb070', gantry: ease(phase(u, 0.2, 2.2)) });
        const rob = robotIn(P, frame, place, 0);
        thrust(c, rob, t, 0.25 * lightUp(u, 3.4, 5));
        // the countdown gear: its rim at the foot of the screen, one tooth (and number) clicking past each half second
        const R = min(592,X*0.86), cx = 0, cy = Y + R * 0.72, tick = min(10, floor(u / 0.45)), ease2 = ease(frac(u / 0.45) < 0.25 ? frac(u / 0.45) / 0.25 : 1);
        const rot = -PI / 2 - (tick - 1 + ease2) * tau / 20;
        shadedGear(c, cx, cy, R, 20, rot - tau / 40, ['#2a1e10', '#8a6a2a', '#ffe0a0'], { spokes: 6, a: 0.92 });
        for (let i = 0; i < 20; i++) { const an = rot + i * tau / 20, num = 10 - i; if (num < 0) continue; const p = [cx + cos(an) * R * 0.86, cy + sin(an) * R * 0.86]; if (p[1] > Y + 20) continue; c.save(); c.translate(p[0], p[1]); c.rotate(an + PI / 2); label(c, 0, 14, String(num), num === 10 - tick ? 52 : 36, num === 10 - tick ? white : rgba(goldH, 0.6)); c.restore(); }

      }else if(t<49){
        takeoff(b,c,X,Y,t,t-41,tell);
      }else if(elapsed<55){
        sonic(b,c,X,Y,t,elapsed-49);
      }else if(elapsed<100){
        launchRail(b,c,X,Y,t,(elapsed-55)*23/45);
      }else if(elapsed<112){
        constellation(b,c,X,Y,t,elapsed-100);
      }else if(t<82){
        sunrise(b,c,X,Y,t,t-72);
      }else if(t<89||t>=98){
        homecoming(b,c,X,Y,t,t<89?t-82:t-91,sc,frame,t>=98?outside():initial,glowLim);
      }else if(t<94){
        cafe(b,c,X,Y,t,t-89,true);
      }else{
        panels(b,X,Y,t-94);
        confetti(c,X,Y,t,95.3,112,0.86);
      }
      if(elapsed<138)grade(b,X,Y,t<41?aqua:goldH,0.095,0.35);
      if(t<1)full(c,X,Y,rgba(night,1-rise(t,0,1)));
      dips(c,X,Y,elapsed,[9,36,41,49,55,100,112,122,129,134,138]);
    }).finished;
    tell();
  }
  const flight={duration:siegeDuration,wake:false,trail,land};
  themes.zenkaiger={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
// scratch
