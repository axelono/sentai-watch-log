// Kikai Sentai Zenkaiger (2021) — Full Throttle. The launch key, the 42nd and last key of the log (docs/DESIGN.md,
// "The ending"): it installs no part; its acts end with the finished robot launched and left standing outside.
// Premise only (checked against the first episode): the Tozitend Dynasty, rulers of the machine world Kikaitopia, has
// sealed world after world inside Toziru Gears, every earlier Super Sentai team's world among them. Kaito's Earth is
// the one that slips out, and part of Kikaitopia crashes into it, so machine people (Kikainoids) now live in his city.
// A month later Tozitend invades with its Kudak soldiers. Kaito runs a candy cafe with his grandmother; his scientist
// parents vanished while studying parallel worlds. A mechanical bird they built wakes and leads him to their lab under
// the cafe, where he finds the Geartlinger and the Sentai Gears; he changes (white) beside the dinosaur Kikainoid
// Juran (red), who first fires the gun at a Kudak by mistake. The team is five: white, red, yellow, pink and blue.
// Axel asked for it all out, matching Gokaiger as the second anniversary key ("go as hard and far as you can go, spare
// no detail"), and picked all five main images and all 40 act options:
//   A. worlds in gears: each sealed world is a tiny lit world inside a gear's face (`worldGear()`), in all three acts;
//   B. the fused city: a daytime town with chrome Kikaitopia towers grown through its streets (`city()`, 3D camera);
//   C. the gear train: one turn drives the next (`train()`: meshed gears that counter-rotate at their tooth ratio). This
//      is how the key stays apart from Kyoryuger's cylinder spin: nothing here spins on the spot, gears drive gears;
//   D. the five-colour wheel: white, red, yellow, pink and blue wind up into a ZENKAI gauge round the key (`gauge()`);
//   E. the candy cafe: the warm home base with the lab under it; it opens Act 1's home beats and closes Act 3.
// After the launch the HQ shows the robot standing outside at dusk (Axel's pick; robot/hangar-bay.js `outside()`), so
// Act 3 ends on the same pad and calls `launched()` once the robot has left the bay.
// The extra ranger is only hinted, with no colour or identity: one gear in the lab's case stays blank and never turns
// (it glints once at the very end), and a far world's horizon opens for a moment in Act 2 with a figure watching.
// Kept apart from Gokaiger (no keys scattering or coming home, no ship, no map: worlds sealed in gears), Go-onger (no
// glass sheets between worlds, no living vehicles), Kyoryuger (no cylinder spin: meshing trains), Timeranger (no clock
// faces or time tunnel), GoGoFive (the city is by day; the night is the hangar's) and Kiramager (no gems or drawn light).
// No rapid or repeated full-screen flashes: cuts are a rolling dark gear (`gearWipe()`) or a soft dip to dark, and big
// light builds over a second or more through the kit's soft light. Act 2 is set pieces, not a chase.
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
  // Tozitend: gunmetal and crimson. Kikaitopia: chrome and brass. The town: candy colours by day.
  const TZ = { d: '#120d12', m: '#3a2a32', l: '#7a6070', lamp: '#ff3a4a', lampH: '#ffc2c0' };
  const CHROME = ['#26303e', '#9cb0c6', '#f2f8ff'], BRASS = ['#4a3010', '#c8963a', '#ffe3a0'];
  const CANDY = [['#4a3a42', '#f2c6b4', '#fff2e6'], ['#304a44', '#a6dcc8', '#f0fff8'], ['#4a4436', '#f0e0b0', '#fffbe8'],
    ['#3c3854', '#c6bcec', '#f6f2ff'], ['#4a2e30', '#f29c8c', '#ffeae2'], ['#2e3c50', '#a4c4ec', '#f0f6ff']];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.restore(); } };
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const tone = (T, k) => k > 0.7 ? tint(T.g, T.h, min(1, (k - 0.7) * 2.4)) : tint(T.d, T.g, max(0, k) / 0.7);

  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves: the canvas's pixel scale sits under the first save.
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
  // The tower is a shaft of concentric open races. A moving vanishing point
  // and a gap between the near and far rims reveal the thickness of each ring.
  function shaft(c,X,Y,t,u){
    const exit=rise(u,3.9,5.5);
    const centre=[146*sin(u*1.4)*(1-exit),89*cos(u*1.7)*(1-exit)];
    full(c,X,Y,fade(c,0,-Y,0,Y,'#02061c','#102540','#281329'));
    glow(c,...centre,231+276*exit,'#ffcd77',0.88);
    for(let i=0;i<20;i++){
      const a=i*tau/20;
      line(c,[polar(...centre,a,62),polar(0,0,a,hypot(X,Y)*1.5)],i%4?'#61718b':'#ffac55',i%4?2:8);
    }
    const move=u*2.46+u*u*0.34;
    for(let j=15;j>=0;j--){
      const depth=j+1-frac(move);
      const id=j+floor(move),r=1130/(depth+0.36),dir=id%2?1:-1;
      if(r>hypot(X,Y)*1.6)continue;
      const x=centre[0]*(1-r/1230),y=centre[1]*(1-r/1230),a=t*dir*0.43+id;
      c.save();c.globalAlpha*=min(1,(16-depth)*0.46);
      const color=id%3?'#536383':'#a75921';
      // The inner path must be a separate subpath or its closing chord fills the opening.
      for(const layer of [1,0]){
        const R=r*(1-layer*0.082);
        c.beginPath();c.arc(x,y,R*1.22,0,tau);c.closePath();
        gearPath(c,x,y,R,32,a,0.105);
        c.fillStyle=layer?deep(color,0.63):fade(c,x-R,y-R,x+R,y+R,night,color,light(color,0.66),color,night);
        c.fill('evenodd');
      }
      ring(c,x,y,r*1.07,goldH,max(0.6,r*0.004));
      for(let k=0;k<12;k++){
        const p=polar(x,y,a+k*tau/12,r*1.126);
        disc(c,...p,r*0.034,ink);disc(c,...p,r*0.021,k%3?'#7ce8ff':goldH);
      }
      c.restore();
    }
    TEAM.forEach((T,i)=>{
      const arm=v=>polar(...centre,v*1.64+i*tau/5,239+59*sin(v*2+i)-132*exit);
      ribbon(c,series(24,k=>arm(u-0.52+k*0.022)),14,T.g,0.65);
      shadedGear(c,...arm(u),42+13*cos(u*2+i),13,t*2,T.g,{spokes:5,glowA:0.34});
    });
  }
  // A line of brass roots and illuminated panels below the chrome canopy.
  function roots(b,P,T,t){
    const origin=P.proj([T.x,0,T.z]);
    if(!origin||origin[2]<90)return;
    const k=P.f/origin[2];
    push(b,origin[0],origin[1],k);
    b.scale(1,0.38);disc(b,0,0,96,'#19192c');
    shadedGear(b,0,0,82,17,T.x,BRASS,{spokes:6});
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      const pts=series(13,j=>polar(0,0,a+0.28*sin(j*0.46),66+7*j));
      line(b,pts,night,14);line(b,pts,'#a37244',9);
      line(b,pts.slice(3,8),goldH,2);
    }
    b.restore();
    for(let i=0;i<8;i++){
      const p=P.proj([T.x,T.h*(i+0.55)/9,T.z]);
      if(!p)continue;
      rect(b,p[0]-5*k,p[1],10*k,18*k,rgba('#77fbd3',0.49+0.36*sin(i+t*1.3)));
    }
  }
  // The 41 contacts run in watch order. The centre socket and the active
  // gear share a coordinate so the scan stays in step even on a narrow screen.
  function rack(b,c,X,Y,t,u){
    const play=phase(u,0.47,5.5)*40, n=min(40,round(play)),y=-45;
    full(b,X,Y,fade(b,0,-Y,0,Y,'#05091a','#172d45','#0b0d16'));
    shafts(b,0,-Y,{angle:PI/2,spread:1.42,length:Y*2.2,width:219,a:0.18,t});
    for(let i=0;i<13;i++)shadedGear(b,(i-6)*173,-311+65*cos(i),148,20,t*(i%2?0.1:-0.1),CHROME,{a:0.13});
    fittings(b,-X-38,y+143,2*X+76,166,'#263954');
    for(let j=0;j<41;j++){
      const x=(j-play)*136;
      if(abs(x)>X+158)continue;
      const lit=rise(play,j-0.61,j+0.04),color=ERA_LIGHT[eraOf(j)];
      fittings(b,x-62,y-156,124,296,lit?'#485670':'#22293a');
      rect(b,x-49,y-133,98,250,fade(b,0,y-133,0,y+117,'#040819','#182237','#03061a'));
      rect(b,x-31,y-149,62,6,lit?color:ink);
      shadedGear(b,x,y+220,70,16,(j%2?-1:1)*play*0.57+(j%2?PI/16:0),lit?BRASS:CHROME,{spokes:6});
      keySprite(c,x,y,211+23*lit,LOG[j],0.3*sin(j-play),0.35+0.65*lit,0.32*lit,1-lit);
      if(lit)glow(c,x,y+121,49,color,0.55);
    }
    const light=ERA_LIGHT[eraOf(n)];
    for(const d of [-1,1]){
      line(c,[[d*38,y-173],[d*73,y-173],[d*73,y+148],[d*38,y+148]],light,5);
      for(let i=0;i<4;i++)rect(c,d*107-12,-268-6*i,24,3,light);
    }
    title(c,0,-315,['SHOWA','HEISEI','REIWA'][eraOf(n)],58);
    title(c,0,342,String(n+1).padStart(2,'0')+' / 41',61);
    for(let j=0;j<41;j++)rect(c,(j-20)*18-7,394,14,10,j<=n?ERA_LIGHT[eraOf(j)]:'#30465b');
  }
  function ignition(b,c,X,Y,t,rob,progress,groups){
    const n=round(progress);
    const y=rob.at([200,252])[1];
    rimLights(b,0,y,363,t,0.56);
    for(const d of [-1,1]){
      const x=d*min(X*0.83,512);
      fittings(b,x-34,-329,68,682,'#2e455d');
      for(let j=0;j<21;j++){
        const id=2*j+(d<0?1:2);
        if(id>41)continue;
        const color=id<=n?ERA_LIGHT[eraOf(id-1)]:'#192332';
        rect(b,x-18,305-j*30,36,18,enamel(b,305-j*30,18,color));
      }
    }
    for(let i=0;i<groups.length;i++)groups[i].setAttribute('opacity',0.2+0.8*rise(progress-i,-0.3,1));
    const name=n ? groups[n-1]?.getAttribute('data-part')||'' : 'SYSTEM CHECK';
    title(c,0,-min(405,Y*0.81),String(n).padStart(2,'0')+'   '+name.toUpperCase(),36);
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

  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      b.save(); c.save();
      try { draw(b, c, t); } catch (e) {
        if (!told) { told = true; root.console?.warn?.('Zenkaiger: skipped a frame in ' + name, e); }
      }
      for (let i = 0; i < 64; i++) { b.restore(); c.restore(); }
    };
  }
  // The shot running at t: [start, draw] pairs; draw(b, c, t, u, S, len) gets its own clock u.
  function shots(b, c, t, S, list) {
    let i = 0;
    while (i + 1 < list.length && t >= list[i + 1][0]) i++;
    const t0 = list[i][0], len = i + 1 < list.length ? list[i + 1][0] - t0 : 99;
    return list[i][1](b, c, t, t - t0, S, len) || {};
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
  // A shot with its grade: the wash and vignette go on the back canvas after the shot draws, so the key stays true.
  const graded = (fn, col, a = 0.2, vig = 0.4, mode = 'soft-light') => (b, c, t, u, S, len) => {
    const r = fn(b, c, t, u, S, len); grade(b, S.X, S.Y, col, a * (0.55 + 0.45 * rise(u, 0, 1.6)), vig, mode); return r;
  };
  // ---- motion: nothing holds dead still ----
  // alive(): a held pose with weight in it, breathing, a slow shift of the hips, the head looking about, the arms
  // drifting; a stronger, less regular take on the kit's idle(). pop(): an ease that overshoots a little and settles,
  // for pose changes that land with some snap. glide(): a smooth start and stop for camera moves. wob(): a slow
  // hand-held drift added to a camera position.
  function alive(p, t, seed = 0, amt = 1) {
    const o = idle(p, t, seed, 1.5 * amt), s1 = sin(t * 1.1 + seed), s2 = sin(t * 0.7 + seed * 1.3), s3 = sin(t * 2.2 + seed * 0.7);
    const bump = (k, v) => { const r = o[k] || [0, 0, 0]; o[k] = [r[0] + v[0] * amt, r[1] + v[1] * amt, r[2] + v[2] * amt]; };
    bump('root', [0, 1.4 * s3, 0]); bump('hips', [0, 0.07 * s1, 0.02 * s2]); bump('chest', [0.03 * s2, -0.09 * s1, 0.025 * s2]);
    bump('head', [0.04 * s3, 0.14 * s2, 0.02 * s1]); bump('armL', [0.07 * s1, 0, 0.05 * s2]); bump('armR', [-0.07 * s2, 0, -0.05 * s1]);
    bump('foreL', [0.09 * s2, 0, 0]); bump('foreR', [0.09 * s1, 0, 0]);
    return o;
  }
  const pop = u => { if (u <= 0) return 0; if (u >= 1) return 1; const x = u - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
  const glide = (u, len) => { const x = clamp(u / len, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const wob = (p, u, seed = 0, a = 8) => [p[0] + a * (sin(u * 0.9 + seed) + 0.5 * sin(u * 2.1 + seed * 2)), p[1] + a * 0.6 * (sin(u * 1.3 + seed * 3) + 0.4 * sin(u * 2.7 + seed)), p[2] + a * 0.5 * sin(u * 0.6 + seed * 5)];
  // A tucked body mid-jump, and a wound-up punch (the arm drawn back before it fires).
  const TUCK = { root: [0, 24, 0], hips: [-0.35, 0, 0], chest: [0.55, 0, 0], head: [0.2, 0, 0], legL: [1.7, 0, 0.12], shinL: [-2.2, 0, 0], legR: [1.5, 0, -0.12], shinR: [-2.1, 0, 0],
    armL: [1.3, 0, 0.35], foreL: [1.3, 0, 0], armR: [1.2, 0, -0.35], foreR: [1.3, 0, 0], footL: [0.4, 0, 0], footR: [0.4, 0, 0] };
  const WINDUP = { root: [0, -10, 0], hips: [0, -0.4, 0], chest: [0.2, -0.55, 0], head: [0, 0.3, 0], armL: [0.9, 0, 0.5], foreL: [1.7, 0, 0], armR: [-0.6, 0, -0.5], foreR: [2.0, 0, 0],
    legL: [0.45, 0, 0.3], shinL: [-0.55, 0, 0], legR: [-0.35, 0, -0.25], shinR: [-0.35, 0, 0], footL: [0.12, 0, 0], footR: [0.4, 0, 0] };
  // A warm rim behind a silhouette: a soft back light that makes a figure stand off the background.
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
  // A cloth banner hung from its top edge at (x, y): w wide, h long, rippling in a slow wind; gear emblem in its middle.
  function banner(c, x, y, w, h, t, col, emblem = null, seed = 0, wind = 1) {
    const L = [], R = [], n = 9;
    for (let i = 0; i <= n; i++) {
      const v = i / n, sw = wind * v * v * (10 * sin(t * 1.7 + v * 4 + seed) + 6 * sin(t * 2.9 + v * 7 + seed * 2)) * w / 120;
      L.push([x - w / 2 + sw, y + v * h]); R.push([x + w / 2 + sw + wind * v * 4 * sin(t * 2.3 + seed), y + v * h + 3 * v * sin(t * 2 + seed)]);
    }
    const pts = [...L, ...R.reverse()];
    poly(c, pts, fade(c, x - w / 2, y, x + w / 2, y + h * 0.3, deep(col, 0.35), col, light(col, 0.25)), rgba(ink, 0.5), 1);
    // folds: darker bands down the cloth that move with it
    for (let k = 1; k < 4; k++) { const fx = k / 4; line(c, L.map((p, i) => [lerp(p[0], R[n - i] ? R[n - i][0] : p[0], fx), p[1]]), rgba(ink, 0.18), max(1, w * 0.04)); }
    if (emblem) { const m = L[floor(n * 0.45)], mr = R[n - floor(n * 0.45)]; const cx = (m[0] + mr[0]) / 2, cy = m[1]; c.beginPath(); gearPath(c, cx, cy, w * 0.26, 10, seed); c.lineWidth = max(1, w * 0.04); c.strokeStyle = emblem; c.stroke(); }
  }
  // Debris: chunks thrown out from (x, y) at t0, tumbling under gravity, fading as they fall away.
  function debris(c, x, y, t, t0, n, seed, s = 1, col = '#6a6470', a = 1) {
    const k = t - t0; if (k <= 0 || k > 3 || a <= 0) return;
    for (let i = 0; i < n; i++) {
      const an = -PI / 2 + (noise(seed + i) - 0.5) * 2.8, sp = (220 + 420 * noise(seed + i + 20)) * s, sz = (4 + 10 * noise(seed + i + 40)) * s;
      const px = x + cos(an) * sp * k, py = y + sin(an) * sp * k + 700 * s * k * k, rot = k * (4 + 6 * noise(seed + i + 60));
      const q = [0, 1, 2, 3].map(j => [px + cos(rot + j * 1.7) * sz * (0.7 + 0.3 * (j % 2)), py + sin(rot + j * 1.7) * sz * (0.7 + 0.3 * (j % 2))]);
      poly(c, q, rgba(tint(col, ink, 0.2 * (i % 3)), a * (1 - k / 3)));
    }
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
  // The sealed worlds, each a tiny lit place behind a gear's face: a sky, a ground line, a sun or moon, a landmark and
  // five small figures. key: a log key whose art can stand in the sky as the world's emblem (Act 1, option 2).
  const WORLDS = [
    { key: 'zyuranger', sky: ['#2a6a4a', '#7ac08a', '#f4e2a0'], ground: '#2a4a1a', sun: '#ffd27a', mark: 'jungle' },
    { key: 'kiramager', sky: ['#2a0e3a', '#7a2a7a', '#ffb0d8'], ground: '#3a1440', sun: '#9ff0ff', mark: 'spark' },
    { key: 'hurricaneger', sky: ['#1a2a4a', '#4a6a9a', '#c0d8f0'], ground: '#1a2430', sun: '#e8f4ff', mark: 'storm' },
    { key: 'gogofive', sky: ['#0a0e1e', '#2a2048', '#ff7a3a'], ground: '#140c10', sun: '#ffb070', mark: 'city' },
    { key: 'gaoranger', sky: ['#5a8ac8', '#9ec8ec', '#fff2c8'], ground: '#4a6a2a', sun: '#fff4c0', mark: 'isle' },
    { key: 'shinkenger', sky: ['#3a1a14', '#a04a30', '#ffc890'], ground: '#2a1a12', sun: '#fff0c8', mark: 'roof' },
    { key: 'dekaranger', sky: ['#0a1a3a', '#1a4a8a', '#7ad0ff'], ground: '#0a1426', sun: '#d8f4ff', mark: 'city' },
    { key: 'magiranger', sky: ['#1a0e3a', '#4a2a8a', '#ffd8f0'], ground: '#1a1030', sun: '#fff2c0', mark: 'spark' },
    { key: 'flashman', sky: ['#060818', '#1a1a4a', '#7a8aff'], ground: '#0a0a1a', sun: '#ffffff', mark: 'stars' },
    { key: 'goseiger', sky: ['#5aa0d8', '#bce0f4', '#ffffff'], ground: '#8ac0e0', sun: '#fff8e0', mark: 'isle' },
    { key: 'go-onger', sky: ['#2a3a1a', '#8ac04a', '#f4ff9a'], ground: '#2a2a1a', sun: '#fffaa0', mark: 'road' },
    { key: 'toqger', sky: ['#0a2a3a', '#2a8aa0', '#ffe8a0'], ground: '#1a2a2a', sun: '#ffe090', mark: 'road' },
    { key: 'denziman', sky: ['#0a1a3a', '#2a5aa0', '#aee0ff'], ground: '#101a2a', sun: '#e0f4ff', mark: 'stars' },
    { key: 'liveman', sky: ['#2a3a6a', '#7aa0d8', '#ffe8c8'], ground: '#2a3a2a', sun: '#fff0d0', mark: 'jungle' },
    { key: 'ninninger', sky: ['#2a0a14', '#8a2a3a', '#ffb88a'], ground: '#1a0a10', sun: '#ffe0b0', mark: 'roof' },
    { key: 'kyuranger', sky: ['#05061a', '#14205a', '#5a7ad8'], ground: '#0a0a1a', sun: '#ffe8a0', mark: 'stars' },
  ];
  // Key art as sprites (drawn once when this file loads; a plain emblem stands in until then or outside a browser).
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
  const WROT = {};
  function worldScene(c, x, y, r, W, t, o = {}) {
    if (r < 46 || o.flat) return worldPaint(c, x, y, r, W, t, o);
    const S = W.sky, seed = W.key.length * 7 + W.key.charCodeAt(0), big = r > 95, night2 = W.mark === 'stars' || W.mark === 'spark';
    c.save(); c.translate(x, y); c.scale(r / 300, r / 300);
    const a0 = (WROT[W.key] ??= noise(seed) * tau) + t * 0.09, rad = 560 + 60 * sin(t * 0.2 + seed);
    const P = aim([sin(a0) * rad, 150 + 30 * sin(t * 0.25 + seed), -cos(a0) * rad], [0, 80, 0], 0, { f: 330 });
    // sky and sun
    c.fillStyle = fade(c, 0, -300, 0, 120, S[0], S[1], S[2]); c.fillRect(-310, -310, 620, 620);
    const sun = farPoint(P, a0 + 0.6, 0.35);
    if (sun) { add(c, () => { glow(c, sun[0], sun[1], 240, W.sun, 0.6); glow(c, sun[0], sun[1], 50, white, 0.7); }); }
    if (night2) for (let i = 0; i < 40; i++) disc(c, (noise(i + seed) - 0.5) * 600, -300 + noise(i + seed + 3) * 260, 0.9 + noise(i + 9), rgba(white, 0.4 + 0.5 * (0.5 + 0.5 * sin(t * 2 + i))));
    else for (let i = 0; i < 4; i++) { const q = farPoint(P, a0 + (i - 1.5) * 0.7 + t * 0.01, 0.2 + 0.08 * i); if (q) cloud(c, q[0], q[1], 0.9 + 0.3 * noise(i + seed), tint(white, S[2], 0.3), tint(S[1], S[0], 0.3), white, 0.15); }
    // far mountains all round, in haze, and the ground
    const haze = tint(S[1], W.ground, 0.45);
    for (let i = 0; i < 24; i++) {
      const a1 = i / 24 * tau, a2 = (i + 1) / 24 * tau, h1 = 260 + 420 * noise(i + seed), h2 = 260 + 420 * noise(((i + 1) % 24) + seed), R0 = 3200;
      face(c, P, [[sin(a1) * R0, -10, cos(a1) * R0], [sin(a2) * R0, -10, cos(a2) * R0], [sin(a2) * R0, h2, cos(a2) * R0], [sin((a1 + a2) / 2) * R0, max(h1, h2) * 1.15, cos((a1 + a2) / 2) * R0], [sin(a1) * R0, h1, cos(a1) * R0]], q => vfade(c, q, rgba(S[2], 0.9), haze, haze));
    }
    const gr = []; for (let i = 0; i < 20; i++) { const a1 = i / 20 * tau; gr.push([sin(a1) * 3000, 0, cos(a1) * 3000]); }
    face(c, P, gr, q => vfade(c, q, deep(W.ground, 0.4), W.ground, light(W.ground, 0.2)));
    const items = [];
    // tufts and stones scattered on the ground
    for (let i = 0; i < (big ? 40 : 18); i++) {
      const p3 = [(noise(i + seed + 40) - 0.5) * 1400, 0, (noise(i + seed + 41) - 0.5) * 1400];
      items.push({ d: depthKey(P, p3), draw: () => { const q = P.proj(p3); if (!q) return; const h = P.f * (10 + 16 * noise(i + seed)) / q[2]; poly(c, [[q[0] - h * 0.5, q[1]], [q[0] - h * 0.1, q[1] - h], [q[0] + h * 0.15, q[1] - h * 0.4], [q[0] + h * 0.5, q[1]]], deep(W.ground, 0.25 + 0.2 * (i % 2))); } });
    }
    // the landmark, behind the line of figures
    const L = W.mark;
    if (L === 'city' || L === 'road') {
      for (let i = 0; i < 9; i++) {
        const bx = (i - 4) * 120 + 30 * noise(i + seed), bz = 420 + 160 * noise(i + seed + 2), bh = 120 + 260 * noise(i + seed + 4), box = { x0: bx - 45, x1: bx + 45, z0: bz - 45, z1: bz + 45, y1: bh, seed: i + seed };
        items.push({ d: depthKey(P, [bx, bh / 2, bz]), draw: () => solid(c, P, box, { pal: [deep(W.ground, 0.2), tint(W.ground, S[1], 0.5), light(S[2], 0.3)], lit: night2 || S[0] < '#2' ? 0.9 : 0.5, lamp: W.sun, t }, 400) });
      }
      if (L === 'road') {
        face(c, P, [[-60, 0.5, -1500], [60, 0.5, -1500], [60, 0.5, 2500], [-60, 0.5, 2500]], '#2a2a30');
        for (let z = -1400; z < 2400; z += 160) face(c, P, [[-4, 1, z], [4, 1, z], [4, 1, z + 80], [-4, 1, z + 80]], rgba('#fff4c0', 0.8));
        const cz = -1400 + frac(t * 0.12 + noise(seed)) * 3800, car = { x0: -40, x1: -6, z0: cz - 34, z1: cz + 34, y1: 22, seed, plain: true };
        items.push({ d: depthKey(P, [-23, 11, cz]), draw: () => solid(c, P, car, { pal: ['#5a0a10', '#e23b3b', '#ffb0a0'], lit: 0 }, 400) });
      }
    } else if (L === 'jungle' || L === 'isle' || L === 'storm') {
      for (let i = 0; i < 16; i++) {
        const tx = (noise(i + seed + 5) - 0.5) * 1300, tz = 260 + 700 * noise(i + seed + 6), th = 160 + 160 * noise(i + seed + 7);
        if (abs(tx) < 260 && tz < 360) continue;
        items.push({ d: depthKey(P, [tx, th / 2, tz]), draw: () => {
          const a = P.proj([tx, 0, tz]), m = P.proj([tx, th * 0.35, tz]), b2 = P.proj([tx, th, tz]); if (!a || !b2 || !m) return;
          const w = P.f * 12 / a[2]; line(c, [a, m], '#4a3020', max(1, w));
          for (let k = 0; k < 3; k++) { const yy = lerp(m[1], b2[1], k / 3), ww = P.f * (70 - k * 16) / a[2], hh = (m[1] - b2[1]) * 0.55; poly(c, [[a[0] - ww, yy], [a[0], yy - hh], [a[0] + ww, yy]], fade(c, a[0], yy - hh, a[0], yy, light(W.ground, 0.35), tint(W.ground, '#2a6a2a', 0.4), deep(W.ground, 0.35))); }
        } });
      }
      if (L === 'isle') {
        const iy = 420 + 20 * sin(t * 0.5), ic = [-200, iy, 700];
        items.push({ d: depthKey(P, ic), draw: () => { const top = P.proj(ic), tip = P.proj([ic[0], iy - 220, ic[2]]); if (!top || !tip) return; const w = P.f * 160 / top[2]; poly(c, [[top[0] - w, top[1]], [top[0] + w, top[1]], [tip[0], tip[1]]], fade(c, top[0], top[1], tip[0], tip[1], '#8a6a4a', '#5a4030', '#2a1e18')); c.beginPath(); c.ellipse(top[0], top[1], w, w * 0.22, 0, 0, tau); c.fillStyle = fade(c, top[0], top[1] - w * 0.2, top[0], top[1] + w * 0.2, '#b8e08a', '#6aa04a', '#3a6a2a'); c.fill(); } });
      }
      if (L === 'storm') { c.save(); c.globalAlpha *= 0.6; for (let i = 0; i < 3; i++) { const q = farPoint(P, a0 + (i - 1) * 0.6, 0.35); if (q) cloud(c, q[0], q[1], 1.4, S[1], S[0], S[2], 0.1); } c.restore(); }
    } else if (L === 'roof') {
      // a castle keep: a stone base, two storeys each under a sweeping roof, gold ridge ends
      const tiers = [[0, 90, 200], [90, 200, 150], [200, 290, 100]];
      tiers.forEach(([y0, y1, w], k) => {
        items.push({ d: depthKey(P, [0, y0 + 10, 520]) - k * 4, draw: () => {
          solid(c, P, { x0: -w, x1: w, z0: 520 - w * 0.7, z1: 520 + w * 0.7, y0, y1: y1 - 30, seed: k }, { pal: k ? ['#3a2a22', '#f0e8dc', '#ffffff'] : ['#2a2420', '#7a7068', '#b8b0a8'], lit: k ? 0.4 : 0, lamp: '#ffb070', t }, 400);
          const e = w * 1.25, z0r = 520 - w * 0.95, z1r = 520 + w * 0.95, ridge = [[-w * 0.4, y1 + 10, 520], [w * 0.4, y1 + 10, 520]];
          for (const fc of [[[-e, y1 - 34, z0r], [e, y1 - 34, z0r], ridge[1], ridge[0]], [[e, y1 - 34, z0r], [e, y1 - 34, z1r], ridge[1]], [[-e, y1 - 34, z1r], [-e, y1 - 34, z0r], ridge[0]]]) face(c, P, fc, q => vfade(c, q, '#1a1e2a', '#3a4458', '#6a7890'), rgba(ink, 0.5), 1);
          for (const rp of ridge) { const q = P.proj(rp); if (q) disc(c, q[0], q[1], max(1, P.f * 9 / q[2]), GOLD); }
        } });
      });
    } else {
      // the star and spark worlds: glowing crystal spires
      for (let i = 0; i < 9; i++) {
        const sx = (i - 4) * 140 + 40 * noise(i + seed), sz = 420 + 240 * noise(i + seed + 3), sh = 160 + 300 * noise(i + seed + 4), sw = 30 + 20 * noise(i + seed + 5);
        items.push({ d: depthKey(P, [sx, sh / 2, sz]), draw: () => {
          const tip = [sx, sh, sz], base = [[sx - sw, 0, sz - sw], [sx + sw, 0, sz - sw], [sx + sw, 0, sz + sw], [sx - sw, 0, sz + sw]];
          for (let k = 0; k < 4; k++) face(c, P, [base[k], base[(k + 1) % 4], tip], q => vfade(c, q, rgba(S[2], 0.9), rgba(S[1], 0.8), rgba(light(S[2], 0.5), 0.9)), rgba(white, 0.4), 1);
          const q = P.proj(tip); if (q) add(c, () => glow(c, q[0], q[1], P.f * 60 / q[2], S[2], 0.6));
        } });
      }
    }
    // the five and the monster they face, rig bodies in this world's light
    if (r > 70) {
      const fight = o.fight || 0;
      for (let i = 0; i < 5; i++) {
        const pl = { x: -260 + i * 70, y: 0, z: 40 + 30 * abs(i - 2), yaw: PI / 2 - 0.2 * (i - 2), scale: 0.4 };
        const ph = frac(t * 0.9 + i * 0.37), pose = fight > 0.1 ? rig.blend(alive('ready', t, i, 1), ph < 0.4 ? poses.punch : WINDUP, sin(ph * PI) * fight) : alive('stand', t, i, 1);
        items.push({ d: depthOf(P, pl), draw: () => WFIG[i].draw(c, P, pl, pose, t) });
      }
      const mp = { x: 220, y: 0, z: 60, yaw: -PI / 2, scale: 0.55 };
      items.push({ d: depthOf(P, mp), draw: () => WMON.draw(c, P, mp, fight > 0.1 ? alive('roar', t, 9, 1.6) : alive('stand', t, 9, 1), t) });
      if (fight > 0.1) { const q = P.proj([140, 60, 50]); if (q && frac(t * 0.9) < 0.3) sparks(c, q[0], q[1], t, 30, 10, seed, P.f / q[2] * 0.8, '#ffd08a', fight); }
    } else {
      for (let i = 0; i < 6; i++) { const p3 = [-200 + i * 80, 0, 40]; items.push({ d: depthKey(P, p3), draw: () => { const q = P.proj(p3); if (!q) return; const h = P.f * 70 / q[2]; c.fillStyle = i < 5 ? WFIG[i] && ['#d23a2e', '#2f6fe0', '#f2c230', '#2fb45a', '#f27ab3'][i] : '#2a1a22'; c.beginPath(); c.ellipse(q[0], q[1] - h * 0.5, h * 0.18, h * 0.5, 0, 0, tau); c.fill(); disc(c, q[0], q[1] - h * 1.08, h * 0.13, i < 5 ? '#f4f4f4' : TZ.lamp); } }); }
    }
    paint(items);
    // the emblem in its sky, and the haze at the horizon
    c.fillStyle = fade(c, 0, P.horizon - 40, 0, P.horizon + 30, rgba(S[2], 0), rgba(S[2], 0.35), rgba(S[2], 0)); c.fillRect(-310, P.horizon - 40, 620, 70);
    if (o.emblem !== false) keySprite(c, -130, -150, 160, W.key, 0.25 * sin(t * 0.7 + seed), 0.85, 0.4);
    c.restore();
    if (o.dim > 0) { c.fillStyle = rgba(ink, 0.8 * o.dim); c.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  function worldPaint(c, x, y, r, W, t, o = {}) {
    const S = W.sky;
    c.fillStyle = fade(c, x, y - r, x, y + r * 0.4, S[0], S[1], S[2]); c.fillRect(x - r, y - r, r * 2, r * 2);
    add(c, () => glow(c, x + r * 0.35, y - r * 0.25, r * 0.7, W.sun, 0.7));
    disc(c, x + r * 0.35, y - r * 0.25, r * 0.12, light(W.sun, 0.5));
    const big = r > 60, night2 = W.mark === 'stars' || W.mark === 'spark';
    if (big) {
      // a far range of hills in haze, and clouds drifting across (a nebula on the night worlds)
      if (night2) add(c, () => { glow(c, x - r * 0.4, y - r * 0.5, r * 0.7, S[2], 0.28); glow(c, x + r * 0.5, y - r * 0.15, r * 0.45, '#ff9ad0', 0.16); });
      else for (let i = 0; i < 3; i++) { const cx = x - r * 1.2 + frac(noise(i + 31) + t * 0.012 * (1 + i)) * r * 2.4, cy = y - r * (0.58 - 0.14 * i); cloud(c, cx, cy, r * 0.0017 * (1.4 - i * 0.3), tint(white, S[2], 0.3), tint(S[1], S[0], 0.3), white, 0.12); }
      c.beginPath(); c.moveTo(x - r, y + r * 0.16);
      for (let i = 0; i <= 24; i++) c.lineTo(x - r + i * r / 12, y + r * (0.08 - 0.12 * noise(i * 1.7 + W.key.length) - 0.04 * sin(i * 1.3)));
      c.lineTo(x + r, y + r * 0.16); c.closePath(); c.fillStyle = rgba(tint(S[1], W.ground, 0.45), 0.8); c.fill();
      c.fillStyle = fade(c, x, y - r * 0.06, x, y + r * 0.16, rgba(S[2], 0), rgba(S[2], 0.5)); c.fillRect(x - r, y - r * 0.06, r * 2, r * 0.22);
    }
    if (W.mark === 'stars' || W.mark === 'spark') for (let i = 0; i < 18; i++) {
      const sx = x + (noise(i + r) - 0.5) * r * 1.8, sy = y - r + noise(i + r + 3) * r * 0.9;
      disc(c, sx, sy, r * 0.012 + 0.4, rgba(white, 0.4 + 0.5 * (0.5 + 0.5 * sin(t * 2 + i))));
    }
    // landmark against the sky
    c.fillStyle = deep(W.ground, 0.2);
    if (W.mark === 'city') {
      for (let i = 0; i < 9; i++) { const bx = x - r + i * r * 0.24, bh = r * (0.2 + 0.35 * noise(i + 7)); c.fillRect(bx, y + r * 0.15 - bh, r * 0.2, bh); }
      if (big) { c.beginPath(); for (let i = 0; i < 9; i++) { const bx = x - r + i * r * 0.24, bh = r * (0.2 + 0.35 * noise(i + 7)); for (let rr = 0; rr < 7; rr++) for (let k = 0; k < 3; k++) if (noise(i * 13 + rr * 3 + k) > 0.5 && rr * r * 0.045 < bh - r * 0.04) c.rect(bx + r * (0.025 + k * 0.06), y + r * 0.12 - bh + r * 0.03 + rr * r * 0.045, r * 0.03, r * 0.025); }
        c.fillStyle = rgba(W.sun, 0.7); c.fill(); c.fillStyle = deep(W.ground, 0.2); }
    }
    else if (W.mark === 'jungle') for (let i = 0; i < 7; i++) { const bx = x - r + i * r * 0.32; c.beginPath(); c.arc(bx, y + r * 0.1, r * (0.16 + 0.1 * noise(i)), PI, 0); c.fill(); }
    else if (W.mark === 'roof') { c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x, y - r * 0.32); c.lineTo(x + r * 0.5, y); c.fill(); c.fillRect(x - r * 0.36, y, r * 0.72, r * 0.18);
      if (big) for (const sd of [-1, 1]) { const lx = x + sd * r * 0.3, ly = y + r * 0.04 + r * 0.01 * sin(t * 1.5 + sd); line(c, [[lx, y], [lx, ly]], rgba(ink, 0.6), 1); c.beginPath(); c.ellipse(lx, ly + r * 0.03, r * 0.022, r * 0.032, 0, 0, tau); c.fillStyle = '#ff5a3a'; c.fill(); add(c, () => glow(c, lx, ly + r * 0.03, r * 0.1, '#ffb070', 0.5)); c.fillStyle = deep(W.ground, 0.2); } }
    else if (W.mark === 'isle') {
      // a floating island: rocky underside, a grassy top and a little waterfall
      const ix = x - r * 0.3, iy = y - r * 0.18, iw = r * 0.24;
      poly(c, [[ix - iw, iy], [ix + iw, iy], [ix + iw * 0.4, iy + iw * 0.5], [ix, iy + iw * 0.95], [ix - iw * 0.5, iy + iw * 0.45]], fade(c, ix, iy, ix, iy + iw, '#8a6a4a', '#5a4030', '#2a1e18'));
      c.beginPath(); c.ellipse(ix, iy, iw, iw * 0.24, 0, 0, tau); c.fillStyle = fade(c, ix, iy - iw * 0.24, ix, iy + iw * 0.24, '#b8e08a', '#6aa04a', '#3a6a2a'); c.fill();
      line(c, [[ix + iw * 0.5, iy + iw * 0.05], [ix + iw * 0.45, iy + iw * 0.9]], rgba('#e8f8ff', 0.6), max(1, iw * 0.05));
      if (big) { const jx = x + r * 0.6, jy = y - r * 0.42 + r * 0.02 * sin(t * 0.6), jw = r * 0.1; poly(c, [[jx - jw, jy], [jx + jw, jy], [jx, jy + jw * 0.9]], '#4a3628'); c.beginPath(); c.ellipse(jx, jy, jw, jw * 0.24, 0, 0, tau); c.fillStyle = '#7ab05a'; c.fill(); c.fillStyle = deep(W.ground, 0.2); }
    }
    else if (W.mark === 'storm') { for (let i = 0; i < 3; i++) { cloud(c, x - r * 0.5 + i * r * 0.5, y - r * 0.45, r * 0.0018 * 1.6, S[1], S[0]); }
      if (big) { c.beginPath(); for (let i = 0; i < 36; i++) { const px = x - r + frac(noise(i + 60) - t * 0.15) * r * 2.2, py = y - r * 0.4 + frac(noise(i + 61) + t * 0.9) * r * 1.3; c.moveTo(px, py); c.lineTo(px - r * 0.03, py + r * 0.09); } c.lineWidth = max(0.6, r * 0.004); c.strokeStyle = rgba('#d8e8ff', 0.35); c.stroke(); c.fillStyle = deep(W.ground, 0.2); } }
    else if (W.mark === 'road') { c.beginPath(); c.moveTo(x - r * 0.08, y + r * 0.15); c.lineTo(x + r * 0.08, y + r * 0.15); c.lineTo(x + r * 0.5, y + r); c.lineTo(x - r * 0.5, y + r); c.fill();
      if (big) { for (let i = 0; i < 5; i++) { const k = frac(i / 5 + t * 0.25), k2 = min(1, k + 0.06); line(c, [[x, y + r * (0.15 + 0.85 * k * k)], [x, y + r * (0.15 + 0.85 * k2 * k2)]], rgba('#fff4c0', 0.8), max(1, r * 0.012 * (0.3 + k))); }
        const ck = frac(t * 0.12), cy = y + r * (0.15 + 0.85 * ck * ck), cw = r * 0.05 * (0.3 + ck); c.fillStyle = '#e23b3b'; c.fillRect(x - r * 0.2 * ck - cw, cy - cw * 0.6, cw * 2, cw * 0.8); add(c, () => glow(c, x - r * 0.2 * ck, cy, cw * 1.5, '#fff0c0', 0.4)); c.fillStyle = deep(W.ground, 0.2); } }
    // birds over the day worlds
    if (big && !night2) { c.beginPath(); for (let i = 0; i < 5; i++) { const bx = x - r * 0.6 + frac(noise(i + 80) + t * 0.03) * r * 1.4, by = y - r * (0.3 + 0.2 * noise(i + 81)) + r * 0.01 * sin(t * 3 + i), w = r * 0.018, fl = sin(t * 8 + i) * w * 0.6; c.moveTo(bx - w, by - fl); c.lineTo(bx, by); c.lineTo(bx + w, by - fl); } c.lineWidth = max(0.8, r * 0.004); c.strokeStyle = rgba(deep(S[0], 0.4), 0.8); c.stroke(); }
    // ground
    c.fillStyle = fade(c, x, y + r * 0.1, x, y + r, W.ground, deep(W.ground, 0.5)); c.fillRect(x - r, y + r * 0.12, r * 2, r);
    // on a big face: two rolling ridges in front, with small trees along them
    if (r > 120) for (let L = 0; L < 2; L++) {
      const base = y + r * (0.2 + L * 0.14), col = L ? deep(W.ground, 0.35) : light(W.ground, 0.12);
      c.beginPath(); c.moveTo(x - r, y + r);
      for (let i = 0; i <= 40; i++) { const px = x - r + i * r / 20; c.lineTo(px, base - r * 0.05 * (1 + sin(i * 0.7 + L * 2 + r * 0.01)) ); }
      c.lineTo(x + r, y + r); c.closePath(); c.fillStyle = fade(c, x, base - r * 0.1, x, y + r, light(col, 0.15), col, deep(col, 0.5)); c.fill();
      for (let i = 0; i < 26; i++) { const px = x - r + (i + noise(i + L)) * r / 13, py = base - r * 0.05 * (1 + sin((px - x + r) / (r / 20) * 0.7 + L * 2 + r * 0.01)), h = r * (0.04 + 0.03 * noise(i + L * 5)); poly(c, [[px - h * 0.4, py + 2], [px, py - h], [px + h * 0.4, py + 2]], deep(col, 0.3)); }
    }
    // the emblem: that season's own key, standing in its sky
    if (o.emblem !== false && r > 18) keySprite(c, x - r * 0.42, y - r * 0.25, r * 0.62, W.key, 0.25 * sin(t * 0.7 + r), 0.85, 0.4);
    // five small figures in a row, with a monster facing them: rig bodies on the bigger faces, quick shapes on the small
    if (r > 46) {
      const fy = y + r * 0.36, sc = min(r * 0.26, 120) / 185, P = flat(1400, fy), fight = o.fight || 0;
      for (let i = 0; i < 5; i++) {
        const pl = { x: x - r * 0.42 + i * r * 0.15, y: 0, z: 0, yaw: -1.0 + 0.2 * i, scale: sc };
        const pose = fight > 0.1 ? (frac(t * 0.9 + i * 0.37) < 0.5 ? 'ready' : 'punch') : 'stand';
        WFIG[i].draw(c, P, pl, rig.blend('stand' === pose ? poses.stand : poses[pose], poses.stand, 1 - fight), t);
      }
      WMON.draw(c, P, { x: x + r * 0.5, y: 0, z: 0, yaw: 1.2, scale: sc * 1.25 }, fight > 0.1 ? 'roar' : 'stand', t);
    } else if (r > 14) {
      const cols = ['#d23a2e', '#2f6fe0', '#f2c230', '#2fb45a', '#f27ab3'], fy = y + r * 0.34, s = min(r * 0.055, 12);
      for (let i = 0; i < 5; i++) {
        const fx = x - r * 0.25 + i * s * 2.6, bob = (o.fight || 0) * sin(t * 6 + i) * s * 0.4;
        c.fillStyle = cols[i]; c.beginPath(); c.ellipse(fx, fy - s * 1.6 + bob, s * 0.55, s * 1.1, 0, 0, tau); c.fill();
        disc(c, fx, fy - s * 3 + bob, s * 0.5, light(cols[i], 0.4));
      }
      if (r > 30) { c.fillStyle = '#2a1a22'; c.beginPath(); c.ellipse(x + r * 0.55, fy - s * 2.4, s * 1.3, s * 2.4, 0, 0, tau); c.fill(); disc(c, x + r * 0.55, fy - s * 3.6, s * 0.3, TZ.lamp); }
    }
    // the light of that world, shown dimmer as the seal closes
    if (o.dim > 0) { c.fillStyle = rgba(ink, 0.8 * o.dim); c.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  // The bodies in the sealed worlds: five suits in the classic colours and a monster.
  const WFIG = ['#d23a2e', '#2f6fe0', '#f2c230', '#2fb45a', '#f27ab3'].map(col => figure('ranger', { look: { suit: col, trim: '#ffffff', dark: '#1a1c24', accent: '#f2c230', visor: '#141820' } }));
  const WMON = figure('brute', { tall: 1.1, look: { suit: '#5a2a3a', trim: '#e0c8a0', dark: '#1a0a10', accent: TZ.lamp, eye: '#ffd23a' } });
  // A Toziru Gear's lid: eight iris blades that close over the face as u goes 0 to 1, then a crimson lock ring.
  function seal(c, x, y, r, u, t) {
    if (u <= 0) return;
    const n = 8, cl = ease(clamp(u, 0, 1));
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let i = 0; i < n; i++) {
      const a0 = i * tau / n + (1 - cl) * 0.9, reach = lerp(0.05, 1.02, cl);
      const p1 = [x + cos(a0) * r * 1.2, y + sin(a0) * r * 1.2], p2 = [x + cos(a0 + tau / n * 1.25) * r * 1.2, y + sin(a0 + tau / n * 1.25) * r * 1.2];
      const tip = [x + cos(a0 + tau / n * 0.7) * r * (1.05 - reach), y + sin(a0 + tau / n * 0.7) * r * (1.05 - reach)];
      poly(c, [p1, p2, tip], fade(c, p1[0], p1[1], tip[0], tip[1], TZ.l, TZ.m, TZ.d), rgba(ink, 0.8), max(0.6, r * 0.015));
    }
    c.restore();
    if (cl > 0.85) {
      const k = (cl - 0.85) / 0.15;
      add(c, () => { c.beginPath(); c.arc(x, y, r * 0.22, 0, tau); c.lineWidth = max(1, r * 0.06); c.strokeStyle = rgba(TZ.lamp, 0.85 * k); c.stroke(); glow(c, x, y, r * 0.5, TZ.lamp, 0.35 * k * breathe(t, 3, 0.3)); });
    }
  }
  // A sealed world: the gear, its world behind the face, the lid closing by u.
  function worldGear(c, x, y, R, W, rot, t, o = {}) {
    shadedGear(c, x, y, R, max(10, round(R / 4.5)), rot, o.col || BRASS, {
      a: o.a, glowA: o.glowA, glowCol: o.glowCol || W.sun,
      // a fully closed lid hides the world, so it isn't drawn under it
      face: (cc, r) => { if ((o.seal || 0) < 0.999) worldScene(cc, x, y, r, W, t, { dim: o.dim || 0, fight: o.fight, emblem: o.emblem }); else { cc.fillStyle = TZ.d; cc.fillRect(x - r, y - r, r * 2, r * 2); } seal(cc, x, y, r, o.seal || 0, t); }
    });
  }

  // ================================== people, machines and props ==================================
  // Kikainoids are the rig's mecha body in their colours; the people are the ranger body in plain clothes; Kudaks are
  // grey mechas with two-pronged spears; Zenkaizer and Juran change into suits.
  const look = (suit, trim, dark, accent, extra) => ({ suit, trim, dark, accent, ...extra });
  const KIKAI = [
    figure('mecha', { tall: 0.92, look: look('#e23b3b', '#f2f4f8', '#3a1418', '#ffd23a', { visor: '#12141c', eye: '#ffe27a' }) }),
    figure('mecha', { tall: 0.9, build: 1.12, look: look('#f2c230', '#f8f2e0', '#3a2a08', '#e23b3b', { visor: '#1a1408', eye: '#ffffff' }) }),
    figure('mecha', { tall: 0.86, build: 0.9, look: look('#f27ab3', '#fff0f6', '#3a1428', '#8a5aff', { visor: '#1a1020', eye: '#ffe0ff' }) }),
    figure('mecha', { tall: 0.9, look: look('#2f6fe0', '#e8f0ff', '#0c1a3a', '#6ae0ff', { visor: '#08101c', eye: '#8ff4ff' }) }),
  ];
  const PEOPLE = [
    figure('ranger', { tall: 0.95, look: look('#4a6a9a', '#e8e0d0', '#2a2a34', '#f2c230', { visor: '#e8b896' }) }),
    figure('ranger', { tall: 0.9, build: 0.92, look: look('#c85a4a', '#f4eadc', '#3a2a2a', '#ffffff', { visor: '#d8a07a' }) }),
    figure('ranger', { tall: 1.0, look: look('#3a7a5a', '#f0e8d8', '#22302a', '#e8e0d0', { visor: '#f0c4a0' }) }),
    figure('ranger', { tall: 0.62, build: 0.9, look: look('#f2a23a', '#fff4dc', '#3a2a14', '#2f6fe0', { visor: '#f0c4a0' }) }),
  ];
  const KUDAK = figure('mecha', { tall: 0.95, look: look('#5a5660', '#8a7a80', '#1a181e', TZ.lamp, { visor: '#0a0a0e', eye: TZ.lamp }) });
  const ZENKAIZER = figure('ranger', { tall: 1, look: look('#f2f4fa', '#e23b3b', '#2a2e3a', '#2f6fe0', { visor: '#141a2e',
    decorate: (c, part) => {
      // five colour bands across the chest, the wheel he carries
      if (part.name !== 'chest' || !part.faces?.front) return;
      const f = part.faces.front; if (!f || f.length < 4) return;
      WHEEL.forEach((col, i) => { const u0 = 0.2 + i * 0.12, a = mix(f[0], f[3], 0.35), b = mix(f[1], f[2], 0.35); line(c, [mix(a, b, u0), mix(a, b, u0 + 0.1)], col, max(1, part.unit * 6)); });
    } }) });
  const JURAN = figure('ranger', { tall: 1.04, build: 1.08, look: look('#e23b3b', '#f2c230', '#2a0e10', '#ffffff', { visor: '#121418' }) });
  const SUITS = [ZENKAIZER, JURAN,
    figure('ranger', { tall: 1.02, build: 1.1, look: look('#f2c230', '#2a2a2a', '#3a2a08', '#e23b3b', { visor: '#121418' }) }),
    figure('ranger', { tall: 0.96, build: 0.92, look: look('#f27ab3', '#ffffff', '#3a1428', '#8a5aff', { visor: '#141018' }) }),
    figure('ranger', { tall: 1, look: look('#2f6fe0', '#ffffff', '#0c1a3a', '#f2c230', { visor: '#0c1220' }) })];
  // A two-pronged spear held in a Kudak's hand (screen joints from the rig).
  function spear(c, J, sc, col = '#8a8088') {
    if (!J || !J.handR || !J.foreR) return;
    const h = J.handR, f = J.foreR, dx = h[0] - f[0], dy = h[1] - f[1], L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const len = 150 * sc, tip = [h[0] + ux * len * 0.7, h[1] + uy * len * 0.7], butt = [h[0] - ux * len * 0.35, h[1] - uy * len * 0.35];
    line(c, [butt, tip], col, max(1, 4 * sc));
    const nx = -uy, ny = ux, w = 14 * sc;
    line(c, [[tip[0] + nx * w, tip[1] + ny * w], [tip[0] - nx * w, tip[1] - ny * w]], col, max(1, 4 * sc));
    for (const s of [1, -1]) line(c, [[tip[0] + nx * w * s, tip[1] + ny * w * s], [tip[0] + nx * w * s + ux * 34 * sc, tip[1] + ny * w * s + uy * 34 * sc]], light(col, 0.3), max(1, 3.5 * sc));
    add(c, () => glow(c, tip[0] + ux * 20 * sc, tip[1] + uy * 20 * sc, 26 * sc, TZ.lamp, 0.4));
  }
  // The mechanical bird: a round brass body, a gear for a wing, a beak and an eye that lights when it wakes.
  function bird(c, x, y, s, t, o = {}) {
    const flap = o.fly ? sin(t * 9) : 0.15 * sin(t * 1.3), eye = o.eye ?? 1;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    shadedGear(c, -6, -4, 22, 9, t * (o.fly ? 3 : 0.2) + flap, BRASS, { a: 0.9, spokes: 3 });
    // tail
    poly(c, [[-26, 8], [-52, 18 + flap * 6], [-48, 4], [-56, -6 + flap * 4], [-30, 0]], fade(c, -56, 0, -26, 0, '#7a4a20', '#c88a3a', '#f4d090'));
    // body
    c.beginPath(); c.ellipse(0, 0, 30, 24, 0, 0, tau); c.fillStyle = fade(c, -20, -24, 20, 24, '#fff0c8', '#d8a04a', '#7a4a1a'); c.fill();
    c.lineWidth = 2; c.strokeStyle = '#5a3410'; c.stroke();
    line(c, [[-12, -16], [-14, 14]], rgba('#5a3410', 0.6), 1.6);
    // wing gear on top
    shadedGear(c, -4, 2, 15, 8, -t * (o.fly ? 4 : 0.3) - flap, ['#5a6a7a', '#c0d0e0', '#ffffff'], { spokes: 3, hub: '#e23b3b' });
    // head, beak and eye
    disc(c, 22, -16, 14, fade(c, 12, -30, 32, -2, '#fff4d8', '#e0b060', '#8a5a20'));
    poly(c, [[33, -18], [50, -13], [33, -9]], fade(c, 33, -18, 50, -12, '#ffe08a', '#e0901a', '#8a4a0a'));
    disc(c, 26, -19, 4.5, '#1a1410');
    if (eye > 0) { add(c, () => glow(c, 26, -19, 16, '#7ff4ff', 0.8 * eye)); disc(c, 26, -19, 3.2, rgba('#c8fbff', eye)); }
    // feet
    line(c, [[-4, 22], [-6, 32]], '#5a3410', 2.2); line(c, [[8, 22], [10, 32]], '#5a3410', 2.2);
    c.restore();
  }
  // A removable enamel cartridge drops onto a recessed five-contact drum.
  // All appearances share the same pivot, grip and muzzle coordinates.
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
  // A mushroom: a shaded cap on a pale stem (for the world that starts to bleed in at the end of Act 1).
  function mushroom(c, x, y, s, col, a = 1) {
    if (s < 0.5 || a <= 0) return;
    c.save(); c.globalAlpha *= a;
    poly(c, [[x - s * 0.22, y], [x + s * 0.22, y], [x + s * 0.16, y - s * 0.7], [x - s * 0.16, y - s * 0.7]], fade(c, x - s * 0.2, 0, x + s * 0.2, 0, '#fff8ec', '#e8dcc8', '#b0a088'));
    c.beginPath(); c.ellipse(x, y - s * 0.7, s * 0.62, s * 0.42, 0, PI, 0); c.closePath();
    c.fillStyle = fade(c, x - s * 0.4, y - s * 1.1, x + s * 0.4, y - s * 0.6, light(col, 0.5), col, deep(col, 0.5)); c.fill();
    for (let i = 0; i < 4; i++) disc(c, x + (noise(i + s) - 0.5) * s * 0.8, y - s * (0.8 + 0.2 * noise(i + 2 + s)), s * 0.07, rgba(white, 0.85));
    c.restore();
  }

  // ================================== the key and the ZENKAI gauge ==================================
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
  const WALK = Array.from({ length: 46 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (78 + 26 * noise(i + 1600)), z0: -300 + 3600 * noise(i + 1601), sp: 40 + 30 * noise(i + 1602), dir: noise(i + 1603) > 0.5 ? 1 : -1, col: CANDY[i % 6][1], hair: ['#2a1a14', '#5a3a22', '#141418', '#8a6a3a'][i % 4] }));
  function walkers(b, P, t, items, crowd) {
    const elapsed = crowd.evacuation, panic = elapsed == null ? 0 : rise(elapsed, 0, 0.6);
    for (const w of WALK) {
      const speed = w.sp * 0.32;
      const z = elapsed == null ? w.z0 + w.dir * t * speed
        : w.z0 + w.dir * min(0, elapsed) * speed - max(0, elapsed) * w.sp * 1.65;
      const v = P.view([w.x, 8, z]); if (v[2] < 30 || v[2] > 1700) continue;
      const d = hypot(...v);
      items.push({ d, draw: () => {
        const ft = P.proj([w.x, 0, z]), hd = P.proj([w.x, 17, z]); if (!ft || !hd) return;
        const sc = P.f / ft[2], step = sin(t * 4 + max(0, elapsed ?? 0) * 10 + w.z0) * (1.4 + panic * 1.6) * sc, hip = [(ft[0] + hd[0]) / 2, lerp(ft[1], hd[1], 0.45)];
        b.lineCap = 'round';
        line(b, [[hip[0] - step, ft[1]], hip, [hip[0] + step, ft[1]]], '#2a2a34', max(1, 2.2 * sc));
        line(b, [hip, [hd[0], hd[1] + 3 * sc]], w.col, max(1.2, 4.2 * sc));
        const up = panic * 0.5;
        if (up > 0) { line(b, [[hd[0], hd[1] + 4 * sc], [hd[0] - 4 * sc, hd[1] - 5 * sc * up]], w.col, max(1, 1.6 * sc)); line(b, [[hd[0], hd[1] + 4 * sc], [hd[0] + 4 * sc, hd[1] - 5 * sc * up]], w.col, max(1, 1.6 * sc)); }
        disc(b, hd[0], hd[1], max(0.8, 2.3 * sc), '#e8b896'); disc(b, hd[0], hd[1] - 0.8 * sc, max(0.7, 2 * sc), w.hair);
      } });
    }
  }
  // Draws ground, street and blocks for camera P; extra items ({ d, draw }) are painted in depth with the blocks.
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
    if (o.crowd) walkers(b, P, t, items, o.crowd);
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
  // Figures in a space scene: list of { fig, place, pose, t?, prop? } turned into paint items.
  const people = (P, list, t) => list.map(it => ({ d: depthOf(P, it.place), draw: () => { const r = it.fig.draw(it.c, P, it.place, it.pose, t); if (r && it.prop) it.prop(it.c, r.joints, P.f * (it.place.scale || 1) / max(50, r.depth)); } }));

  // ================================== ACT 1: The Worlds Close (68 s) ==================================
  // Every world sealed in a gear but one; Kikaitopia fuses into Kaito's town; a month of ordinary days; the invasion;
  // the cafe, the bird and the lab; the change; and the five team gears drop into the key's chambers.
  const ACT1 = [7, 13, 19, 24.5, 29, 34.5, 40, 44.5, 49.5, 53.5, 58.5, 63, 65.5];
  // The multiverse backdrop: deep space with violet haze and a field of dust, drifting with the camera.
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
  // The field of sealed worlds in Act 1 (and again in Act 3): gears at depth, each with its world.
  const FIELD = Array.from({ length: 30 }, (_, i) => ({ x: (noise(i + 500) - 0.5) * 2600, y: (noise(i + 501) - 0.5) * 1500, z: 1.1 + 3.6 * noise(i + 502),
    R: 120 + 70 * noise(i + 503), W: WORLDS[i % WORLDS.length], spin: (noise(i + 504) - 0.5) * 0.4, at: 0.8 + i * 0.17 }));
  function a1Worlds(b, c, t, u, S) {
    const { X, Y } = S, cam = [lerp(-120, 160, ease(u / 7)), lerp(60, -30, ease(u / 7))], dolly = lerp(1, 0.78, ease(u / 7));
    multiverse(b, X, Y, t, cam);
    const order = FIELD.map((g, i) => i).sort((p, q) => FIELD[q].z - FIELD[p].z);
    for (const i of order) {
      const g = FIELD[i], z = g.z * dolly, x = (g.x - cam[0]) / z, y = (g.y - cam[1]) / z, R = g.R / z;
      if (abs(x) > X + R * 1.3 || abs(y) > Y + R * 1.3) continue;
      const sealU = phase(u, g.at, g.at + 1.3), haze = clamp((z - 1) / 3.5, 0, 0.8);
      worldGear(b, x, y, R, g.W, t * g.spin, t, { seal: sealU, dim: sealU * 0.6, glowA: 0.25 * (1 - sealU), fight: 1 - sealU });
      if (haze > 0) { b.save(); b.globalAlpha = haze * 0.6; disc(b, x, y, R * 1.02, '#0c0a1e'); b.restore(); }
      // the force that seals them: a crimson thread from above
      if (sealU > 0 && sealU < 1) add(c, () => { line(c, [[x + (noise(i) - 0.5) * 300, -Y * 1.2], [x, y]], rgba(TZ.lamp, 0.35 * gate(sealU, 0, 0.2, 0.7, 1)), 2 / z + 0.5); glow(c, x, y, R * 1.3, TZ.lamp, 0.2 * gate(sealU, 0, 0.3, 0.6, 1)); });
    }
    // the hero world in front: five figures fighting, then the lid closes on them
    const hx = X * 0.35, hy = 30, hr = min(X, Y) * 0.42, hs = phase(u, 4.2, 6.2);
    worldGear(c, hx, hy, hr, WORLDS[0], -0.08 * t, t, { seal: hs, dim: hs * 0.5, glowA: 0.35, fight: 1 - hs });
    if (u < 2) label(c, 0, Y - 70, '', 1, white);
  }
  // Kaito's Earth: a small blue world with a town on it.
  // The Earth as a real globe: coastlines in latitude and longitude turned on a tilted axis and drawn in orthographic
  // view, oceans with a sun glint, land shaded from green to desert, ice at the poles, cloud bands turning a little
  // faster than the ground, the night side falling off across the terminator, and a thin blue atmosphere at the limb.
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
  // Kikaitopia: a chrome sphere banded with brass gear rings.
  function kikaitopia(c, x, y, r, t) {
    add(c, () => glow(c, x, y, r * 1.7, '#ffd27a', 0.4));
    for (let i = 0; i < 3; i++) { c.save(); c.translate(x, y); c.rotate(0.4 + i * 0.7); c.scale(1, 0.28); c.beginPath(); c.arc(0, 0, r * (1.35 + i * 0.18), PI, tau); c.lineWidth = r * 0.07; c.strokeStyle = BRASS[1]; c.stroke(); c.restore(); }
    disc(c, x, y, r, fade(c, x - r, y - r, x + r, y + r, CHROME[2], CHROME[1], CHROME[0]));
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let i = 0; i < 12; i++) { const a = noise(i + 80) * tau, d = r * noise(i + 81) * 0.9; shadedGear(c, x + cos(a) * d, y + sin(a) * d, r * (0.12 + 0.14 * noise(i + 82)), 10, t * (i % 2 ? 0.5 : -0.5), BRASS, { spokes: 4 }); }
    c.restore();
    for (let i = 0; i < 3; i++) { c.save(); c.translate(x, y); c.rotate(0.4 + i * 0.7); c.scale(1, 0.28); c.beginPath(); c.arc(0, 0, r * (1.35 + i * 0.18), 0, PI); c.lineWidth = r * 0.07; c.strokeStyle = BRASS[2]; c.stroke(); c.restore(); }
  }
  function a1Escape(b, c, t, u, S) {
    const { X, Y } = S;
    multiverse(b, X, Y, t, [u * 40, 0]);
    // sealed worlds drifting behind
    for (let i = 0; i < 10; i++) { const g = FIELD[i], x = g.x / 3.5 - u * 20, y = g.y / 3.5; worldGear(b, x, y, g.R / 3.5, g.W, t * g.spin, t, { seal: 1, dim: 0.7 }); }
    // the last gear: its lid jams, shudders and the world drops out of it toward us
    const jam = min(phase(u, 0.3, 1.6), 0.62) + 0.03 * sin(u * 30) * gate(u, 1.4, 1.6, 2.4, 2.6);
    const gx = -X * 0.15, gy = -40, gR = min(X, Y) * 0.36;
    const out = ease(phase(u, 2.2, 3.6));
    shadedGear(b, gx, gy, gR, 26, -0.1 * u, BRASS, { face: (cc, r) => { cc.fillStyle = '#05040c'; cc.fillRect(gx - r, gy - r, 2 * r, 2 * r); if (out < 1) earthGlobe(cc, gx, gy, r * 0.8, t); seal(cc, gx, gy, r, jam, t); } });
    if (jam > 0.55 && u < 2.6) add(c, () => { for (let i = 0; i < 10; i++) { const a = noise(i + floor(u * 12)) * tau; glow(c, gx + cos(a) * gR * 0.7, gy + sin(a) * gR * 0.7, 10, TZ.lampH, 0.6); } });
    const ex = lerp(gx, 0, out), ey = lerp(gy, 40, out), er = lerp(gR * 0.55, min(X, Y) * 0.34, out);
    // Kikaitopia comes in from the right and meets it; the light builds, holds and settles (no flash)
    const come = ease(phase(u, 3.2, 4.6)), kx = lerp(X + 300, ex + er * 0.9, come), ky = lerp(-Y * 0.3, ey - er * 0.3, come);
    const fuse = lightUp(u, 4.4, 5.4) * (1 - lightUp(u, 5.6, 6));
    if (out > 0) earthGlobe(c, ex, ey, er, t, phase(u, 4.6, 6));
    if (come > 0) kikaitopia(c, kx, ky, er * 0.62 * (1 - 0.4 * phase(u, 4.6, 6)), t);
    if (fuse > 0) { bloom(c, ex + er * 0.55, ey - er * 0.2, er * 0.8, '#ffe8b0', 0.8 * fuse); wash(c, X, Y, '#ffe8c8', 0.22 * fuse); }
  }
  // the city camera: low on the main street looking north, rising a little
  function a1Wave(b, c, t, u, S) {
    const { X, Y, f } = S, shake = 3 * gate(u, 0.5, 1, 5, 5.8);
    const P = aim([sin(u * 23) * shake, 170 + u * 22, -420 + u * 40], [0, 150 + u * 20, 2400], 0, { f });
    const front = 3800 - 700 * u;               // the wave of towers rolls toward the camera
    const grow = s => !s.tower ? 1 : rise(front - s.cz, 0, 500);
    const rising = [];
    for (const s of CITY.towers) { const g = grow(s); if (g > 0.02 && g < 0.98) rising.push(s); }
    city(b, c, P, X, Y, t, { grow, crowd: {} });
    // dust at the feet of rising towers, debris flung up
    add(c, () => {
    });
    for (const s of rising) { const q = P.proj([s.cx, 10, s.cz]); if (!q) continue; dust(c, q[0], q[1], P.f / q[2] * 0.7, 0.35 + 0.3 * sin(t * 2 + s.seed) * 0.2, s.seed, '#b8ac98', 0.6); }
    for (const s of rising) for (let i = 0; i < 16; i++) {
      const g = grow(s), k = noise(s.seed + i), q = P.proj([s.cx + (k - 0.5) * 120, 20 + g * s.full * (0.4 + 0.6 * noise(s.seed + i + 9)), s.cz + (noise(s.seed + i + 3) - 0.5) * 120]);
      if (q) { const r = P.f * (6 + 6 * k) / q[2]; poly(c, [[q[0] - r, q[1]], [q[0], q[1] - r * 0.7], [q[0] + r * 0.8, q[1] + r * 0.3]], fade(c, q[0], q[1] - r, q[0], q[1] + r, CANDY[i % 6][2], CANDY[i % 6][1], CANDY[i % 6][0])); }
    }
  }
  // Noon, a month later: the crane comes down through the fused city to people and Kikainoids on the street.
  const STREET = [
    { k: 0, x: -40, z: 520, dir: 1, sp: 0.55 }, { p: 0, x: -55, z: 560, dir: 1, sp: 0.5 }, { k: 2, x: 45, z: 610, dir: -1, sp: 0.45 },
    { p: 1, x: 52, z: 580, dir: -1, sp: 0.5 }, { k: 1, x: -20, z: 700, dir: 1, sp: 0.4 }, { p: 2, x: 30, z: 760, dir: 1, sp: 0.55 },
    { k: 3, x: -60, z: 820, dir: -1, sp: 0.5 }, { p: 1, x: 10, z: 880, dir: -1, sp: 0.45 },
  ];
  function a1Month(b, c, t, u, S) {
    const { X, Y, f } = S, cu = ease(phase(u, 0, 4.4));
    const P = aim(wob([lerp(180, 60, cu), lerp(900, 34, cu), lerp(-200, 300, cu)], u, 3, 6), [0, lerp(120, 30, cu), lerp(1600, 620, cu)], 0.015 * sin(u * 0.5), { f });
    const items = people(P, STREET.map((m, i) => ({ c: b, fig: m.k != null ? KIKAI[m.k] : PEOPLE[m.p],
      place: { x: m.x, y: 0, z: m.z + m.dir * m.sp * 40 * u, yaw: m.dir > 0 ? PI : 0, scale: 0.16 }, pose: cycle('walk', u * 1.1 + i * 0.3),
      prop: m.k === 1 ? (cc, J, sc) => { const h = J.handR; if (h) { cc.fillStyle = fade(cc, h[0], h[1], h[0], h[1] + 40 * sc, '#e8c890', '#c08a4a', '#7a4a1a'); cc.fillRect(h[0] - 14 * sc, h[1], 28 * sc, 40 * sc); disc(cc, h[0] - 4 * sc, h[1] - 4 * sc, 7 * sc, '#e8b060'); } } : null })), t);
    // the kid waving up at a gear tower
    const kid = { x: 74, y: 0, z: 470, yaw: PI * 0.8, scale: 0.16 };
    items.push({ d: depthOf(P, kid), draw: () => PEOPLE[3].draw(b, P, kid, { ...alive('stand', t, 7, 1.2), root: [0, 3 * abs(sin(u * 5)), 0], armR: [0.3, 0, -2.6 - 0.35 * sin(u * 8)], foreR: [0.4 + 0.3 * sin(u * 8 + 1), 0, 0] }, t) });
    city(b, c, P, X, Y, t, { items });
    const tag = gate(u, 0.6, 1.4, 4.6, 5.4);
    if (tag > 0) { c.save(); c.globalAlpha = tag; label(c, 0, -Y + 90, 'ONE MONTH LATER', 34, white); c.restore(); }
  }
  // Kaito at the top of a tower in the wind, the cord tied off; two officers haul him back.
  function a1Tower(b, c, t, u, S) {
    const { X, Y, f } = S, cu = ease(phase(u, 0, 4.5));
    // high on a Kikaitopia tower's crown: the camera hangs off the edge and looks down past Kaito to the town
    const P = aim([lerp(200, 120, cu), lerp(830, 790, cu), lerp(1410, 1470, cu)], [0, lerp(610, 690, cu), 1790], 0.025 * sin(u * 0.7), { f });
    const top = { x0: -60, x1: 60, z0: 1640, z1: 1760, y1: 740, seed: 3 };
    const items = [{ d: depthKey(P, [0, 370, 1700]) + 400, draw: () => {
      solid(b, P, top, { pal: CHROME, lit: 0 }, 600);
      const pat = patternFor(b, 'tower');
      if (pat) for (const [bl, br, tr, tl, wide] of walls(top, 0, 740)) { const q = [bl, br, tr, tl].map(p => P.proj(p)); if (q.every(p => p && p[2] > 8) && shoelace(q) < -20) patternWall(b, q, wide, 740, pat, 0, 0.9); }
      for (let k = 1; k < 18; k++) seg(b, P, [-61, 740 - k * 40, 1639], [61, 740 - k * 40, 1639], rgba(BRASS[1], 0.9), max(1, 3 - k * 0.12));
    } }];
    items.push({ d: depthKey(P, [0, 790, 1700]), draw: () => {
      gear3(b, P, [0, 790, 1700], [1, 0, 0], [0, 1, 0], 46, 14, t * 0.5, BRASS, 8);
      gear3(b, P, [52, 760, 1698], [1, 0, 0], [0, 1, 0], 24, 8, -t * 0.5 * 14 / 8 + 0.2, CHROME, 5);
      seg(b, P, [0, 740, 1700], [0, 900, 1700], CHROME[1], 3);
      // the town's flag on the crown's mast, streaming in the wind up here
      const fq = P.proj([0, 896, 1700]);
      if (fq) { const sc = P.f / fq[2]; b.save(); b.translate(fq[0], fq[1]); b.rotate(-PI / 2 + 0.08 * sin(t * 1.3)); banner(b, -22 * sc, 0, 44 * sc, 110 * sc, t * 2.2, '#f4f0e6', '#e9b949', 7, 1.6); b.restore(); }
    } });
    const haul = ease(phase(u, 2.6, 3.6)), lean = gate(u, 0.4, 1.4, 2.6, 3.4);
    const kaito = { x: lerp(40, 0, haul), y: 740, z: lerp(1645, 1700, haul), yaw: lerp(PI * 0.9, 0.2, haul), scale: 0.5 };
    items.push({ d: depthOf(P, kaito), draw: () => {
      const r = KAITO.draw(b, P, kaito, blend3(poses.ready, poses.leap, lean * 0.6, haul), t);
      const cord = P.proj([0, 880, 1700]);
      if (r && cord) { const h = r.joints.hips || r.joints.chest; if (h) cable(b, cord, h, 26, t * 2, 18, '#f2c230', 3, 1); }
    } });
    for (const s of [-1, 1]) { const off = { x: s * 50, y: 740, z: lerp(1760, 1715, haul), yaw: s * 0.6 + PI, scale: 0.5 }; if (u > 2) items.push({ d: depthOf(P, off), draw: () => PEOPLE[0].draw(b, P, off, haul > 0.4 ? poses.ready : cycle('run', u), t, { look: { suit: '#1a2a5a', trim: '#f4f4f4', accent: '#f2c230', visor: '#e8b896' } }) }); }
    // clouds drifting past below the crown, between the camera and the street
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1, p3 = [side * (380 + 700 * noise(i + 905)) + u * 40 * (1 + i % 2), 360 + 160 * noise(i + 906), 2100 + 1400 * noise(i + 907)];
      items.push({ d: depthKey(P, p3), draw: () => { const q = P.proj(p3); if (q) cloud(b, q[0], q[1], P.f * 1.9 / q[2] * (0.8 + 0.5 * noise(i + 908)), '#ffffff', '#c4d8ee', white, 0.25); } });
    }
    city(b, c, P, X, Y, t, { items, sunAz: 0.4, sunEl: 0.6, crowd: {} });
    streaks(c, X, Y, t, 1.4, 0.35, 60, 31, '#e8f4ff');
  }
  const blend3 = (a, bb, ab, back) => rig.blend(rig.blend(a, bb, ab), poses.stand, back);
  // The Tozitend throne room: a long riveted hall in crimson light ending at the wall-shaped emperor.
  function wallEmperor(c, P, t, eye) {
    const W = 520, H = 640, z = 2200;
    face(c, P, [[-W, 0, z], [W, 0, z], [W, H, z], [-W, H, z]], q => vfade(c, q, TZ.d, TZ.m, TZ.l));
    for (let i = -4; i <= 4; i++) for (let j = 0; j < 6; j++) {
      const x0 = i * 116 - 54, y0 = 20 + j * 104, pl = [[x0, y0, z - 4], [x0 + 108, y0, z - 4], [x0 + 108, y0 + 96, z - 4], [x0, y0 + 96, z - 4]];
      face(c, P, pl, q => vfade(c, q, deep(TZ.m, 0.3), tint(TZ.m, TZ.l, noise(i * 7 + j)), TZ.l), rgba(ink, 0.6), 1.2);
      for (const [rx, ry] of [[6, 6], [102, 6], [6, 90], [102, 90]]) { const q = P.proj([x0 + rx, y0 + ry, z - 6]); if (q) disc(c, q[0], q[1], P.f * 2.4 / q[2], '#9a8090'); }
    }
    // the eye: a long slit that opens
    const e = [[-300, 400, z - 10], [300, 400, z - 10], [300, 400 + 70 * eye, z - 10], [-300, 400 + 70 * eye, z - 10]];
    face(c, P, e, rgba('#ff2a3a', 0.9));
    const q = P.proj([0, 430, z - 12]);
    if (q) add(c, () => { glow(c, q[0], q[1], P.f * 500 / q[2], TZ.lamp, 0.5 * eye * breathe(t, 3.5, 0.3)); });
    // crown of gears
    for (let i = -2; i <= 2; i++) gear3(c, P, [i * 200, H + 80 - abs(i) * 30, z - 2], [1, 0, 0], [0, 1, 0], 90 - abs(i) * 14, 14, t * 0.3 * (i % 2 ? 1 : -1), [TZ.d, TZ.l, '#d0a0b0'], 10);
  }
  const LT = [figure('brute', { tall: 1.1, look: { suit: '#4a3040', trim: '#c8a0a8', dark: '#1a0e14', accent: TZ.lamp, eye: '#ffd23a' } }),
    figure('mecha', { tall: 1.2, look: { suit: '#3a3a4a', trim: '#e8c060', dark: '#14141c', accent: '#ff5a3a', eye: '#ff5a3a', visor: '#0a0a10' } }),
    figure('brute', { tall: 0.95, build: 0.8, look: { suit: '#5a2a4a', trim: '#e0c0d0', dark: '#1a0a14', accent: '#b23aff', eye: '#ff3a8a' } })];
  function a1Throne(b, c, t, u, S) {
    const { X, Y, f } = S, cu = ease(phase(u, 0, 5.5));
    const P = aim(wob([lerp(-80, 70, cu), lerp(130, 230, cu), lerp(160, 1130, cu)], u, 1, 7), [0, lerp(380, 340, cu), 2200], 0.02 * sin(u * 0.5), { f });
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#08040a', '#140a10', '#1e0e14'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    face(b, P, [[-700, 0, -400], [700, 0, -400], [700, 0, 2200], [-700, 0, 2200]], q => vfade(b, q, '#2a1418', '#140a0e', '#060304'));
    for (let z = -300; z < 2200; z += 200) { seg(b, P, [-700, 1, z], [700, 1, z], rgba(TZ.lamp, 0.18), 1.5); }
    seg(b, P, [-120, 1, -400], [-120, 1, 2200], rgba(TZ.lamp, 0.5), 2); seg(b, P, [120, 1, -400], [120, 1, 2200], rgba(TZ.lamp, 0.5), 2);
    const items = [];
    for (const s of [-1, 1]) for (let z = 0; z < 2100; z += 300) {
      const col = { x0: s * 560 - 50, x1: s * 560 + 50, z0: z, z1: z + 100, y1: 900, seed: z + s };
      const v = P.view([s * 560, 450, z + 50]);
      items.push({ d: hypot(...v), draw: () => {
        solid(b, P, col, { pal: [TZ.d, TZ.m, '#a07080'], lit: 0 }, 600);
        // rivet rows up the column's inner face, its lamp, and a Tozitend banner hanging off it
        for (let y = 120; y < 900; y += 110) seg(b, P, [s * 509, y, z + 4], [s * 509, y, z + 96], rgba('#c890a0', 0.35), max(1, P.f * 2 / max(60, v[2])));
        const q = P.proj([s * 500, 600, z + 50]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 80 / q[2], TZ.lamp, 0.5));
        const bq = P.proj([s * 507, 860, z + 50]);
        if (bq && bq[2] > 40) { const sc = P.f / bq[2]; banner(b, bq[0], bq[1], 64 * sc, 300 * sc, t + z * 0.01, '#6a0c1c', '#ff9aa8', z + s, 0.35); }
      } });
    }
    items.push({ d: 4000, draw: () => wallEmperor(b, P, t, phase(u, 1.2, 3.2)) });
    // three lieutenants before the wall, and a small blue janitor sweeping
    LT.forEach((fg, i) => { const pl = { x: (i - 1) * 260, y: 0, z: 1700 - abs(i - 1) * 120, yaw: 0, scale: 1.7 }; items.push({ d: depthOf(P, pl), draw: () => {
      const q = P.proj([pl.x, 170, pl.z + 40]); if (q) rim(b, q[0], q[1], P.f * 230 / q[2], i === 2 ? '#b23aff' : TZ.lamp, 0.45);
      fg.draw(b, P, pl, alive(i === 1 ? 'ready' : 'stand', t, i * 3, 1.3), t);
    } }); });
    // the eye's light pooled on the floor in front of the wall, and slits of red light falling from high up
    const fl = P.proj([0, 1, 1900]); if (fl) pool(b, fl[0], fl[1], P.f * 900 / fl[2], P.f * 220 / fl[2], TZ.lamp, 0.35 * phase(u, 1.2, 3.2));
    for (const sd of [-1, 1]) { const q = P.proj([sd * 300, 900, 1500]), g2 = P.proj([sd * 120, 0, 1650]); if (q && g2) shafts(c, q[0], q[1], { angle: atan2(g2[1] - q[1], g2[0] - q[0]), spread: 0.18, length: hypot(g2[0] - q[0], g2[1] - q[1]), n: 3, width: P.f * 140 / q[2], col: TZ.lamp, a: 0.14, t, seed: 40 + sd, motes: 18 }); }
    const jan = { x: 300, y: 0, z: 900 + 30 * sin(u * 2), yaw: -PI / 2, scale: 0.5 };
    items.push({ d: depthOf(P, jan), draw: () => { const r = KIKAI[3].draw(b, P, jan, { ...poses.stand, armR: [0.9 + 0.3 * sin(u * 7), 0, -0.3], foreR: [0.6, 0, 0], armL: [0.9 + 0.3 * sin(u * 7), 0, 0.3], foreL: [0.6, 0, 0], chest: [0.3, 0, 0] }, t); if (r && r.joints.handR) { const h = r.joints.handR, fl = P.proj([jan.x + 40 * sin(u * 7), 2, jan.z - 30]); if (fl) { line(b, [h, fl], '#a07a4a', 3); poly(b, [[fl[0] - 12, fl[1]], [fl[0] + 12, fl[1]], [fl[0] + 8, fl[1] - 12], [fl[0] - 8, fl[1] - 12]], '#e8c870'); } } } });
    paint(items);
    for (let i = 0; i < 90; i++) { const x = (noise(i + 950) - 0.5) * X * 2.2, y = Y - frac(noise(i + 951) + t * 0.05 * (0.5 + noise(i + 952))) * Y * 2.2; add(c, () => glow(c, x, y, 4 + 6 * noise(i + 953), TZ.lamp, 0.5)); }
  }
  // The invasion: a gear-shaped gate opens in the sky over the city and Kudaks drop out; people run.
  function a1Invasion(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim(wob([10, 46, 200], u, 5, 5), [40, 280, 1600], 0.01 * sin(u * 0.8), { f });
    const open = ease(phase(u, 0.2, 1.6)), drop = phase(u, 1.2, 5);
    const gate3 = [0, 900, 2600];
    const items = [{ d: 9000, draw: () => {
      const g = gear3(b, P, gate3, [1, 0, 0], [0, 1, 0], 520 * (0.3 + 0.7 * open), 24, t * 0.3, [TZ.d, TZ.m, '#c08090'], 30, {
        face: (cc, x, y, r) => { cc.fillStyle = fade(cc, x, y - r, x, y + r, '#2a0610', '#0a0206', '#2a0610'); cc.fillRect(x - r, y - r, 2 * r, 2 * r); add(cc, () => glow(cc, x, y, r * 1.1, TZ.lamp, 0.5 * open)); for (let i = 0; i < 40; i++) { const a = i / 40 * tau + t * 0.5; disc(cc, x + cos(a) * r * (0.3 + 0.6 * frac(noise(i) + t * 0.2)), y + sin(a) * r * (0.3 + 0.6 * frac(noise(i) + t * 0.2)), 2, rgba(TZ.lampH, 0.6)); } }
      });
      void g;
    } }];
    // Kudaks falling from the gate to the street
    for (let i = 0; i < 14; i++) {
      const st = noise(i + 960) * 2.2, k = phase(drop * 3.8, st, st + 1.2), gx = (noise(i + 961) - 0.5) * 900, gz = 1200 + 900 * noise(i + 962);
      if (k <= 0) continue;
      const pl = { x: lerp(gate3[0] + (noise(i + 963) - 0.5) * 300, gx, k), y: lerp(gate3[1], 0, ease(k)), z: lerp(gate3[2], gz, k), yaw: PI * (0.9 + 0.2 * noise(i)), scale: 0.3 };
      items.push({ d: depthOf(P, pl), draw: () => {
        const r = KUDAK.draw(b, P, pl, k < 1 ? rig.blend(poses.leap, TUCK, sin(k * PI) * 0.6) : rig.blend(poses.kneel, alive('ready', t, i, 1.2), pop(phase(drop * 3.8, st + 1.2, st + 1.7))), t); if (r) spear(b, r.joints, P.f * 0.3 / max(80, r.depth));
        const land = phase(drop * 3.8, st + 1.2, st + 2.2); if (land > 0 && land < 1) { const q = P.proj([pl.x, 4, pl.z]); if (q) { const sc = P.f / q[2]; for (let j = 0; j < 5; j++) glow(b, q[0] + (j - 2) * 22 * sc * (0.6 + land), q[1] - 8 * sc * land, (20 + 50 * land) * sc, '#c8bcb0', 0.4 * (1 - land)); } }
      } });
    }
    // people run toward the camera; one Kikainoid stands while the people step back from it
    for (let i = 0; i < 6; i++) { const pl = { x: (noise(i + 970) - 0.5) * 120, y: 0, z: 760 - u * 90 * (0.8 + 0.4 * noise(i + 971)), yaw: 0, scale: 0.16 }; items.push({ d: depthOf(P, pl), draw: () => PEOPLE[i % 3].draw(b, P, pl, cycle('run', u * 1.6 + i * 0.3), t) }); }
    const kk = { x: 40, y: 0, z: 560, yaw: -0.3, scale: 0.16 }, pp = { x: -10, y: 0, z: 540 - 20 * phase(u, 2.5, 3.5), yaw: PI * 0.65, scale: 0.16 };
    items.push({ d: depthOf(P, kk), draw: () => KIKAI[1].draw(b, P, kk, idle('stand', t, 3), t) }, { d: depthOf(P, pp), draw: () => PEOPLE[2].draw(b, P, pp, rig.blend(poses.stand, poses.ready, phase(u, 2.5, 3.5)), t) });
    city(b, c, P, X, Y, t, { items, pal: { ...DAY, top: tint(DAY.top, '#3a0a1a', 0.5 * open), mid: tint(DAY.mid, '#a04050', 0.35 * open) }, crowd: { evacuation: u - 0.9 } });
    wash(c, X, Y, '#3a0814', 0.18 * open);
  }
  // The candy cafe: jars on the shelves, warm lamps, grandmother behind the counter, Kaito leaning on it, and the
  // mechanical bird on the top shelf opening its eyes.
  const GRAN = figure('ranger', { tall: 0.86, build: 0.95, look: look('#9a7ab8', '#f4eadc', '#3a2a3a', '#f2c230', { visor: '#e8c0a0' }) });
  const KAITO = figure('ranger', { tall: 1, look: look('#e8743a', '#2f6fe0', '#2a2e3a', '#f2c230', { visor: '#f0c4a0' }) });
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
  function a1Cafe(b, c, t, u, S) {
    const { X, Y } = S, z = lerp(1, 1.1, ease(u / 4.5));
    b.save(); b.scale(z, z); c.save(); c.scale(z, z);
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#5a3424', '#8a5232', '#3a2016'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // striped wallpaper and the window with the noon sun
    for (let x = -X * 1.2; x < X * 1.2; x += 60) { b.fillStyle = rgba('#ffe8c8', 0.05); b.fillRect(x, -Y * 1.2, 30, Y * 2.4); }
    const wx = X * 0.55;
    b.fillStyle = fade(b, wx, -Y * 0.7, wx, Y * 0.1, '#bfe4ff', '#fff4d8', '#ffe0a8'); b.fillRect(wx - 150, -Y * 0.72, 300, Y * 0.78);
    line(b, [[wx, -Y * 0.72], [wx, Y * 0.06]], '#5a3424', 10); line(b, [[wx - 150, -Y * 0.33], [wx + 150, -Y * 0.33]], '#5a3424', 10);
    shafts(c, wx, -Y * 0.5, { angle: PI * 0.75, spread: 0.5, length: X * 1.6, n: 7, width: 260, col: '#fff0c8', a: 0.32, t, seed: 4, motes: 60 });
    // shelves of jars
    for (let row = 0; row < 3; row++) {
      const sy = -Y * 0.62 + row * 170;
      b.fillStyle = fade(b, 0, sy, 0, sy + 16, '#c8884a', '#8a5226', '#4a2a14'); b.fillRect(-X * 1.1, sy, X * 1.45, 16);
      for (let i = 0; i < 11; i++) { const jx = -X * 1.0 + i * X * 0.12; jar(b, jx, sy, 58, 96 + 16 * noise(i + row * 11), WHEEL[(i + row) % 5], i * 13 + row * 7, t); }
    }
    // pendant lamps
    for (const lx of [-X * 0.5, 0, X * 0.35]) { line(b, [[lx, -Y * 1.2], [lx, -Y * 0.78]], '#2a1810', 2); poly(b, [[lx - 40, -Y * 0.72], [lx + 40, -Y * 0.72], [lx + 18, -Y * 0.8], [lx - 18, -Y * 0.8]], fade(b, lx, -Y * 0.8, lx, -Y * 0.72, '#ffe3a0', '#c8963a', '#5a3a10')); add(c, () => glow(c, lx, -Y * 0.68, 220, '#ffd28a', 0.45 * breathe(t, 5, 0.15))); }
    // the bird on the top shelf: wakes, turns its head, hops
    const wake = phase(u, 1.6, 2.4), hop = gate(u, 3, 3.2, 3.4, 3.6);
    bird(c, -X * 0.18, -Y * 0.62 - 34 - hop * 18, 1.3, t, { eye: wake, flip: u > 2.6 });
    if (wake > 0) for (let i = 0; i < 3; i++) { const k = phase(u, 2.4 + i * 0.25, 3.4 + i * 0.25); if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; label(c, -X * 0.1 + i * 20, -Y * 0.62 - 90 - k * 50, '♪', 30, '#ffe8a0'); c.restore(); } }
    // grandmother and Kaito at the counter
    const P = flat(1900, Y * 0.38 + 131);
    GRAN.draw(b, P, { x: X * 0.12, y: 0, z: 120, yaw: 0.25, scale: 2.14 }, idle('stand', t, 2), t);
    KAITO.draw(b, P, { x: -X * 0.42, y: 0, z: -40, yaw: -0.6, scale: 2.36 }, idle({ ...poses.stand, chest: [0.25, -0.3, 0], armR: [1.1, 0, -0.2], foreR: [1.4, 0, 0], head: [0, 0.6 * phase(u, 2.2, 2.8), 0] }, t, 1), t);
    // a Kikainoid customer at the far end of the counter, and two cups steaming on it
    KIKAI[2].draw(b, P, { x: X * 0.62, y: 0, z: 200, yaw: -0.5, scale: 2.12 }, idle({ ...poses.stand, armL: [1.0, 0, 0.3], foreL: [1.2, 0, 0] }, t, 6), t);
    for (const [cx2, sd] of [[-X * 0.2, 1], [X * 0.45, 2]]) {
      const cyp = Y * 0.38 - 14;
      poly(c, [[cx2 - 22, cyp - 40], [cx2 + 22, cyp - 40], [cx2 + 18, cyp], [cx2 - 18, cyp]], fade(c, cx2 - 22, 0, cx2 + 22, 0, '#d8d0c8', '#ffffff', '#b8b0a8'), rgba('#5a4a3a', 0.6), 1.5);
      c.beginPath(); c.arc(cx2 + 26, cyp - 22, 10, -PI / 2, PI / 2); c.lineWidth = 4; c.strokeStyle = '#e8e0d8'; c.stroke();
      for (let k = 0; k < 5; k++) { const ph = frac(t * 0.35 + k / 5 + sd * 0.3); c.save(); c.globalAlpha *= 0.3 * (1 - ph) * ph * 4; line(c, [[cx2, cyp - 44], [cx2 + 10 * sin(t * 2 + k), cyp - 44 - ph * 60], [cx2 - 6 * sin(t * 1.6 + k), cyp - 44 - ph * 120]], '#ffffff', 5); c.restore(); }
    }
    ambient(c, X, Y, t, '#ffe0b0', 40, 2800, 0.4);
    // the counter front
    const cy = Y * 0.38;
    b.save(); c.fillStyle = fade(c, 0, cy, 0, Y * 1.2, '#b8784a', '#7a4422', '#3a1e0e'); c.fillRect(-X * 1.2, cy, X * 2.4, Y);
    c.fillStyle = fade(c, 0, cy - 14, 0, cy + 6, '#f4d8b0', '#c89060', '#7a4a22'); c.fillRect(-X * 1.2, cy - 14, X * 2.4, 20);
    for (let i = 0; i < 14; i++) line(c, [[-X * 1.1 + i * X * 0.17, cy + 20], [-X * 1.1 + i * X * 0.17, Y * 1.2]], rgba('#3a1e0e', 0.4), 2);
    sweets(c,X,cy,t);
    b.restore();
    b.restore(); c.restore();
  }
  // The lab under the cafe: the hatch opens, ceiling lights come on row by row, chalkboards of world diagrams, a case
  // of Sentai Gears (one blank that never turns) and the Geartlinger rising on its pedestal.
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
  // Juran in the street, the gun in hand for the first time: he fires it at a Kudak instead of changing.
  function a1Juran(b, c, t, u, S) {
    const { X, Y, f } = S;
    const fire = phase(u, 1.6, 2.0), hit = phase(u, 2.0, 3.4), kick = u > 1.6 ? 8 * Math.exp(-(u - 1.6) * 6) : 0;
    const P = aim(wob([-40 - kick, 27, 382 - kick], u, 9, 4), [30, 26, 541], 0.01 * sin(u * 0.9), { f });
    const ju = { x: -30, y: 0, z: 470, yaw: -1.1, scale: 0.2 }, kd = { x: 150 + 80 * ease(hit), y: 0, z: 640 + 40 * hit, yaw: 1.6 + hit * 2, scale: 0.2 };
    const items = [];
    const pose = u < 1.4 ? alive({ ...poses.victory, armR: [0.4, 0, -1.9], foreR: [0.6, 0, 0] }, t, 1, 1.4) : rig.blend(rig.blend(poses.victory, poses.point, pop(phase(u, 1.4, 1.7))), { ...poses.point, armL: [1.5 + 0.4 * Math.exp(-max(0, u - 2) * 5), 0, 0.3], chest: [-0.15 * Math.exp(-max(0, u - 2) * 5), 0, 0] }, fire);
    let muzzle;
    items.push({ d: depthOf(P, ju), draw: () => {
      const r = KIKAI[0].draw(b, P, ju, pose, t, { look: { decorate: dinoCrest } });
      if (!r?.joints.handL) return;
      const [hx, hy] = r.joints.handL, scale = P.f * 0.085 / max(60, r.depth);
      // Pin the grip to the animated palm and fire from the drawn barrel.
      const x = hx + 26 * scale, y = hy - 52 * scale;
      geartlinger(b, x, y, scale, t, 1, '#e23b3b');
      muzzle = [x + 192 * scale, y - 8 * scale];
      for (const dy of [-9,0,9]) {
        const finger = [[hx-20*scale, hy+dy*scale], [hx+9*scale, hy+(dy-2)*scale]];
        line(b, finger, '#241923', scale*11);
        line(b, finger, '#953637', scale*7);
      }
    } });
    items.push({ d: depthOf(P, kd), draw: () => { const r = KUDAK.draw(b, P, kd, hit > 0 ? rig.blend(poses.leap, TUCK, sin(hit * PI)) : alive('ready', t, 4, 1.3), t); if (r) spear(b, r.joints, P.f * 0.2 / max(60, r.depth)); } });
    for (let i = 0; i < 4; i++) { const flinch = gate(u, 2.0 + i * 0.08, 2.2 + i * 0.08, 2.6, 3.2), pl = { x: 160 + i * 60 + 20 * flinch, y: 0, z: 760 + i * 40, yaw: 1.4 + 0.3 * flinch, scale: 0.2 }; items.push({ d: depthOf(P, pl), draw: () => { const r = KUDAK.draw(b, P, pl, rig.blend(alive('ready', t, i + 6, 1.2), poses.kneel, flinch * 0.4), t); if (r) spear(b, r.joints, P.f * 0.2 / max(60, r.depth)); } }); }
    city(b, c, P, X, Y, t, { items });
    // the shot: a spinning gear of light, then a little burst and "!?" over Juran
    const a = muzzle, bq = P.proj([kd.x, 30, kd.z]);
    if (a && bq && fire > 0 && hit < 0.3) { const k = clamp((u - 1.6) / 0.5, 0, 1), p = [lerp(a[0], bq[0], k), lerp(a[1], bq[1], k)]; shadedGear(c, p[0], p[1], 16, 8, t * 12, [deep('#e23b3b', 0.5), '#e23b3b', '#ffd0c0'], { glowA: 0.8, spokes: 3 }); }
    if (bq && hit > 0) { const sc = P.f / bq[2]; sparks(c, bq[0], bq[1], u, 40, 26, 960, sc * 1.4, '#ffb070', 1 - phase(u, 2.4, 3.6), { spread: 3 }); debris(c, bq[0], bq[1], u, 2.0, 12, 970, sc * 1.2, '#5a5660'); }
    if (bq && hit > 0 && hit < 0.6) for (let i = 0; i < 16; i++) { const an = i / 16 * tau, d = 60 * hit; add(c, () => glow(c, bq[0] + cos(an) * d, bq[1] + sin(an) * d, 10, '#ffd0a0', 0.7 * (1 - hit / 0.6))); }
    const hq = P.proj([ju.x, 46, ju.z]);
    if (hq && u > 2.3) { const k = gate(u, 2.3, 2.6, 3.6, 4); c.save(); c.globalAlpha = k; label(c, hq[0], hq[1] - 30, '!?', 46, '#ffe27a'); c.restore(); }
  }
  // Juran's dinosaur crest: a ridge of teeth along the head.
  function dinoCrest(c, part) {
    if (part.name !== 'head' || !part.a || !part.b) return;
    const [ax, ay] = part.a, [bx, by] = part.b, n = 5, w = part.unit * 10;
    for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(ax, bx, 0.2 + k * 0.6), y = lerp(ay, by, 0.2 + k * 0.6) - w * 1.6; poly(c, [[x - w * 0.5, y + w], [x, y - w * (0.8 + 0.4 * sin(i))], [x + w * 0.5, y + w]], fade(c, x, y - w, x, y + w, '#ffd0a0', '#e23b3b', '#62090f')); }
  }
  // The change: the gear drops into the Geartlinger, its wheel meshes with a train of gears, and the suits build out
  // of turning gear teeth from the head down.
  function a1Change(b, c, t, u, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, -X, -Y, X, Y, '#0a0e24', '#1a1a4a', '#0a0a18'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // far back: a wall of big dim gears turning slowly, drifting against the camera's push in
    for (let i = 0; i < 9; i++) {
      const R = Y * (0.3 + 0.45 * noise(i + 1700)), gx = (noise(i + 1701) - 0.5) * X * 2.6 - u * 14 * (i % 3), gy = (noise(i + 1702) - 0.5) * Y * 1.8;
      shadedGear(b, gx, gy, R, 18 + i % 3 * 4, t * 0.08 * (i % 2 ? 1 : -1), ['#05060e', '#1a2050', '#4a5aa0'], { a: 0.32, spokes: 6, hub: '#4a5aa0' });
    }
    shafts(b, 0, -Y * 1.05, { angle: PI / 2, spread: 0.7, length: Y * 2, n: 7, width: X * 0.5, col: '#bfd4ff', a: 0.1 + 0.08 * phase(u, 2.4, 4), t, seed: 77, motes: 50 });
    b.fillStyle = fade(b, 0, Y * 0.7, 0, Y * 1.2, '#1a1e3a', '#0a0c18', '#04050a'); b.fillRect(-X * 1.8, Y * 0.7, X * 3.6, Y * 1.2);
    line(b, [[-X * 1.8, Y * 0.7], [X * 1.8, Y * 0.7]], rgba('#9ab0ff', 0.35), 2);
    // the train behind: a chain of gears in the five colours, driven by the gun's wheel
    const spin = ramp(u, 0.9, 1.8) * 6;
    const spec = chain(-X * 0.35, -60, -0.4, [150, 90, 120, 70, 110, 80, 130], 0.9, 12).map((g, i) => ({ ...g, col: [deep(WHEEL[i % 5], 0.6), tint(WHEEL[i % 5], '#2a2e3a', 0.35), light(WHEEL[i % 5], 0.5)] }));
    b.save(); b.globalAlpha = 0.55; drawTrain(b, spec, spin, null, { reveal: phase(u, 0.6, 2.2) }); b.restore();
    const gunA = 1 - rise(u, 2.29, 2.6);
    if (gunA > 0) {
      const zoom = min(X / 182, Y / 175) * (0.91 + 0.09 * rise(u,0,2.5));
      const lock = gate(u,0.81,0.94,1.03,1.32);
      c.save();
      c.globalAlpha *= gunA;
      c.translate(-47 * zoom, 26 * zoom + 10 * lock);
      c.rotate(-0.12 + 0.05 * lock);
      geartlinger(c,0,0,zoom,spin,phase(u,0.2,0.9),white,0.3 * rise(u,0.9,1.6) + lock * 0.32);
      c.restore();
    }
    // the two suits build from the head down, a band of gear teeth at the line
    const P = flat(1400, Y * 0.72), bu = phase(u, 2.6, 4.6);
    if (bu > 0) {
      const top = Y * 0.72 - 567, base = Y * 0.72, ln = lerp(top, base, ease(bu));
      [[ZENKAIZER, -X * 0.22, 0.4, '#ffffff'], [JURAN, X * 0.22, -0.4, '#e23b3b']].forEach(([fg, x, yaw, col]) => {
        const pl = { x, y: 0, z: 0, yaw, scale: 2.4 }, pose = rig.blend(alive('stand', t, x, 1), alive('henshin', t, x, 1.1), pop(phase(u, 2.4, 2.9)));
        fg.draw(b, P, pl, pose, t, { look: { suit: '#12141c', trim: '#1a1c24', accent: '#2a2c34', visor: '#0a0a0e' } });
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, ln + Y * 1.8); c.clip(); fg.draw(c, P, pl, pose, t); c.restore();
        pool(b, x, Y * 0.72, 300, 46, col === '#ffffff' ? '#bfd8ff' : col, 0.45 * bu);
        if (bu < 1) { for (let i = -6; i <= 6; i++) shadedGear(c, x + i * 26, ln, 15, 8, t * 6 * (i % 2 ? 1 : -1), [deep(col, 0.6), col, light(col, 0.7)], { spokes: 0, glowA: 0.5 }); sparks(c, x, ln, t, 36, 18, x > 0 ? 1010 : 1030, 0.9, col === '#ffffff' ? '#cfe4ff' : '#ffb070', 1, { spread: 3.2, up: 0.6 }); }
      });
      const said = gate(u, 3.4, 3.8, 4.6, 5);
      if (said > 0) { c.save(); c.globalAlpha = said; label(c, -X * 0.22, Y * 0.86, 'ZENKAIZER!', 34, white); label(c, X * 0.22, Y * 0.86, 'ZENKAI JURAN!', 34, '#ffb0a0'); c.restore(); }
    }
  }
  // Roll call: the two pose; three more stand up behind them in yellow, pink and blue light. Juran loads a past team's
  // gear (its face shows that key) and the Kudaks are thrown back.
  function a1Roll(b, c, t, u, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a2a5a', '#5a7ac8', '#f4d8b0'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // two searchlights sweeping slowly behind the skyline, crossing over the pair
    for (const sd of [-1, 1]) shafts(b, sd * X * 0.7, Y * 0.5, { angle: -PI / 2 + sd * 0.35 * sin(t * 0.35 + sd), spread: 0.06, length: Y * 1.9, n: 2, width: X * 0.12, col: sd < 0 ? '#ffe8b0' : '#bfe0ff', a: 0.26, t, seed: 50 + sd, motes: 0 });
    for (let i = 0; i < 12; i++) {
      const bx = -X * 1.3 + i * X * 0.23, bw = X * (0.15 + 0.06 * noise(i + 31)), h = Y * (0.4 + 0.6 * noise(i + 30)), y0 = Y * 0.5 - h;
      b.fillStyle = fade(b, 0, y0, 0, Y * 0.5, '#5a6aa8', '#2e3a6a'); b.fillRect(bx, y0, bw, h);
      b.fillStyle = rgba('#8a9ad0', 0.8); b.fillRect(bx, y0, bw, 3);
      b.beginPath();
      for (let r = 0; r < floor(h / 26); r++) for (let k = 0; k < floor(bw / 22); k++) if (noise(i * 31 + r * 7 + k) > 0.45) b.rect(bx + 6 + k * 22, y0 + 10 + r * 26, 10, 13);
      b.fillStyle = rgba('#ffd890', 0.75); b.fill();
    }
    b.fillStyle = fade(b, 0, Y * 0.5, 0, Y, '#4a4a5a', '#1a1a24'); b.fillRect(-X * 1.8, Y * 0.5, X * 3.6, Y);
    for (let i = 0; i < 9; i++) steam(b, (i - 4) * X * 0.26, Y * 0.62, t, 1.3, 3, i * 7, '#c8cce8', 0.22, i % 2 ? 0.4 : -0.4);
    for (const [px, col] of [[-X * 0.2, '#e8f0ff'], [X * 0.2, '#ff8a7a']]) pool(b, px, Y * 0.62, 280, 50, col, 0.4);
    const push = 1 + 0.07 * glide(u, 5);
    b.save(); c.save(); b.scale(push, push); c.scale(push, push);
    const P = flat(1400, Y * 0.62);
    // Kudaks thrown back in the distance
    const blow = phase(u, 2.6, 3.8);
    for (let i = 0; i < 6; i++) { const pl = { x: (i - 2.5) * 230 + (i < 3 ? -1 : 1) * 300 * ease(blow), y: 80 * sin(blow * PI) * (0.6 + 0.4 * noise(i)), z: 1400, yaw: PI, scale: 1 }; const r = KUDAK.draw(b, P, pl, blow > 0 ? rig.blend(poses.leap, TUCK, sin(blow * PI)) : alive('ready', t, i, 1.3), t); if (r) spear(b, r.joints, 0.5); }
    // three behind, standing up in their colours
    [[2, -X * 0.42], [3, 0], [4, X * 0.42]].forEach(([i, x], j) => {
      const k = lightUp(u, 0.6 + j * 0.3, 1.6 + j * 0.3);
      if (k <= 0) return;
      const T = TEAM[i], pl = { x, y: 0, z: 600, yaw: 0, scale: 1.7 };
      bloom(b, x * 0.82, -Y * 0.05, 260, T.g, 0.5 * k);
      shafts(b, x * 0.82, -Y * 0.6, { angle: PI / 2, spread: 0.5, length: Y * 1.4, n: 4, width: 180, col: T.g, a: 0.25 * k, t, seed: i * 3, motes: 20 });
      b.save(); b.globalAlpha = k; SUITS[i].draw(b, P, pl, rig.blend(poses.kneel, alive('ready', t, i * 2, 1.2), pop(phase(u, 0.6 + j * 0.3, 1.4 + j * 0.3))), t, { look: { suit: deep(T.g, 0.7), trim: deep(T.g, 0.6), accent: T.g, visor: '#0a0a0e' } }); b.restore();
    });
    // the two in front
    ZENKAIZER.draw(c, P, { x: -X * 0.2, y: 0, z: 0, yaw: 0.25 - 0.1 * pop(phase(u, 1.2, 1.6)), scale: 2.2 }, rig.blend(alive('ready', t, 1, 1.2), alive('point', t, 1, 0.8), pop(phase(u, 1.2, 1.6))), t);
    const jr = JURAN.draw(c, P, { x: X * 0.2, y: 0, z: 0, yaw: -0.25, scale: 2.2 }, rig.blend(alive('victory', t, 2, 1.2), alive({ ...poses.ready, armL: [2.4, 0, 0.3], foreL: [0.3, 0, 0] }, t, 2, 0.8), pop(phase(u, 1.9, 2.3))), t);
    // the past team's gear held up, its face showing that season's key
    if (jr && jr.joints.handL && u > 1.9) { const h = jr.joints.handL, k = phase(u, 1.9, 2.4); shadedGear(c, h[0], h[1] - 40, 54 * k, 12, t * 2, ['#4a3a10', '#e0b040', '#fff0b0'], { glowA: 0.6 * k, face: (cc, r) => { cc.fillStyle = fade(cc, h[0], h[1] - 40 - r, h[0], h[1] - 40 + r, '#2a0a14', '#8a2a3a', '#ffb88a'); cc.fillRect(h[0] - r, h[1] - 40 - r, r * 2, r * 2); keySprite(cc, h[0], h[1] - 40, r * 1.8, 'ninninger', 0, 1, 0); } }); }
    b.restore(); c.restore();
    confetti(c, X, Y, t, t - u + 0.8, 70, 0.8);
    const said = gate(u, 0.4, 0.8, 3.8, 4.4);
    if (said > 0) { c.save(); c.globalAlpha = said; label(c, 0, -Y * 0.78, 'KIKAI SENTAI', 30, goldH); title(c,0,-Y*0.64,'ZENKAIGER!',min(86,X*0.135)); c.restore(); }
  }
  // Mushrooms sprout along the street toward the camera as another world starts to bleed in.
  function a1Mush(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim([0, 18, 260], [0, 30, 900], 0, { f });
    const items = [];
    for (let i = 0; i < 60; i++) {
      const z = 1600 - i * 22, x = (i % 2 ? 1 : -1) * (90 + 160 * noise(i + 700)), k = phase(u * 900, 1600 - z, 1600 - z + 260);
      if (k <= 0) continue;
      const pl = [x, 0, z];
      items.push({ d: depthKey(P, pl), draw: () => { const q = P.proj(pl); if (q) mushroom(b, q[0], q[1], P.f * (16 + 30 * noise(i + 701)) * ease(k) / q[2], ['#e23b3b', '#f27ab3', '#f2c230', '#8a5aff'][i % 4]); } });
    }
    city(b, c, P, X, Y, t, { items, pal: { ...DAY, top: '#3a5ab8', mid: '#a0a0d8', low: '#f0d0f0' } });
    for (let i = 0; i < 120; i++) { const x = (noise(i + 720) - 0.5) * X * 2.2 + 40 * sin(t * 0.6 + i), y = Y * 0.8 - frac(noise(i + 721) + t * 0.05 * (0.5 + noise(i + 722))) * Y * 1.8; add(c, () => glow(c, x, y, 5 + 8 * noise(i + 723), ['#ffd0f0', '#fff0b0'][i % 2], 0.5 * phase(u, 0.3, 1.2))); }
  }
  // The five team gears fly in from five sides and drop into the key's chambers; the marks light.
  function a1Key(b, c, t, u, S, kp, kz) {
    const { X, Y } = S;
    multiverse(b, X, Y, t, [0, 0], '#3a2a1a');
    add(b, () => glow(b, kp[0], kp[1], 520, GOLD, 0.3));
    // A five-way clutch under the key. The outer train winds down while
    // the five enamel sectors stay aligned with the actual SVG chambers.
    const settle = rise(u, 0, 0.88);
    push(b, ...kp, kz * (1.32 - 0.32 * settle));
    b.globalAlpha *= settle;
    shadedGear(b, 0, 0, 310, 32, 0.8 * settle + 0.12 * u, CHROME);
    disc(b, 0, 0, 249, brass(b, -249, 498));
    disc(b, 0, 0, 238, '#141327');
    rimLights(b, 0, 0, 214, t);
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5 - PI / 2, T = TEAM[i];
      const on = rise(u, 0.92 + i * 0.22, 1.3 + i * 0.22);
      const point = polar(0, 0, a, 190);
      b.beginPath(); b.arc(0, 0, 189, a - 0.57, a + 0.57);
      b.lineWidth = 29; b.strokeStyle = tint(T.d, T.g, on); b.stroke();
      b.lineWidth = 4; b.strokeStyle = rgba(T.h, 0.35 + on * 0.6); b.stroke();
      shadedGear(b, ...point, 32, 10, -2 * settle - u, BRASS);
      disc(b, ...point, 17, T.d);
      disc(b, ...point, 12, tint(T.g, T.h, on));
      glint(b, ...point, 42, on, T.h);
      glow(b, ...point, 114, T.g, 0.6 * on);
    }
    b.restore();
    const lands = TEAM.map((T, i) => {
      const k = phase(u, 0.1 + i * 0.22, 1.1 + i * 0.22), to = chamberAt(kp, kz, i), an = -PI / 2 + i * tau / 5, from = [to[0] + cos(an) * X * 1.3, to[1] + sin(an) * Y * 1.3];
      if (k > 0 && k < 1) { const ctl = [lerp(from[0], to[0], 0.5) + sin(an) * 200, lerp(from[1], to[1], 0.5) - cos(an) * 200], p = curve(from, ctl, to, ease(k)); shadedGear(c, p[0], p[1], lerp(80, 18 * kz, ease(k)), 10, t * 8, [deep(WHEEL[i], 0.55), WHEEL[i], light(WHEEL[i], 0.6)], { glowA: 0.6 }); }
      const ring2 = phase(u, 1.1 + i * 0.22, 1.7 + i * 0.22); if (ring2 > 0 && ring2 < 1) add(c, () => { c.beginPath(); c.arc(to[0], to[1], 18 * kz + 60 * ring2, 0, tau); c.lineWidth = 3; c.strokeStyle = rgba(WHEEL[i], 0.8 * (1 - ring2)); c.stroke(); });
      return rise(u, 1.1 + i * 0.22, 1.5 + i * 0.22);
    });
    return lands;
  }

  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('zenkaiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, S = { X, Y, f: wide ? 680 : 740, wide };
    const kHome = wide ? [-X + 150, -Y + 130] : [-X + 110, -Y + 120], kzHome = wide ? 0.4 : 0.42, kCentre = [0, -60], kzBig = min(1.05, Y / 520);
    // each shot carries its own grade: violet space, warm daylight, the crimson hall, the cafe's amber, the lab's teal
    const list = [[0, graded(a1Worlds, '#4a2a9a', 0.16, 0.45)], [ACT1[0], graded(a1Escape, '#2a3a9a', 0.16, 0.45)], [ACT1[1], graded(a1Wave, '#ffcf90', 0.16, 0.3)],
      [ACT1[2], graded(a1Month, '#ffe0b0', 0.14, 0.3)], [ACT1[3], graded(a1Tower, '#bfe0ff', 0.14, 0.32)], [ACT1[4], graded(a1Throne, '#9a0a2a', 0.32, 0.55)],
      [ACT1[5], graded(a1Invasion, '#b02a3a', 0.2, 0.42)], [ACT1[6], graded(a1Cafe, '#ff9a50', 0.22, 0.45)], [ACT1[7], graded(a1Lab, '#2affd4', 0.14, 0.5)],
      [ACT1[8], graded(a1Juran, '#ffb070', 0.15, 0.35)], [ACT1[9], graded(a1Change, '#5a6aff', 0.16, 0.5)], [ACT1[10], graded(a1Roll, '#ffb08a', 0.16, 0.4)],
      [ACT1[11], graded(a1Mush, '#e08aff', 0.16, 0.35)], [ACT1[12], null]];
    await shoot(68000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), toCentre = rise(t, ACT1[12] - 0.4, ACT1[12] + 0.8);
      const kz = lerp(lerp(rect.width / 240 / k, kzHome, enter), kzBig, toCentre), kp = mix(mix(start, kHome, enter), kCentre, toCentre);
      let lands = [0, 0, 0, 0, 0];
      if (t >= ACT1[12]) lands = a1Key(b, c, t, t - ACT1[12], S, kp, kz);
      else shots(b, c, t, S, list.slice(0, -1));
      const keyA = 1 - rise(t, 67.2, 68);
      gauge(c, kp, kz, t > ACT1[12] ? lands.reduce((s, v) => s + v, 0) * 0.2 : 0, t, keyA);
      keyLight(c, kp, kz, t, lands, lands, keyA * (t > ACT1[12] ? 1 : 0.5));
      place(key, kp[0], kp[1], kz, 0, keyA * (t < ACT1[12] - 0.4 && t > 2.4 ? 0.9 : 1));
      ambient(c, X, Y, t, t < ACT1[1] || t > ACT1[12] ? '#c8c0ff' : '#fff0c8', 70, 2500, 0.35);
      gearWipe(c, X, Y, t, [ACT1[0], ACT1[2], ACT1[4], ACT1[6], ACT1[9], ACT1[12]]);
      dips(c, X, Y, t, [ACT1[1], ACT1[3], ACT1[5], ACT1[7], ACT1[8], ACT1[10], ACT1[11]]);
      if (t > 67.2) full(c, X, Y, rgba(night, 0.92 * rise(t, 67.2, 68)));
      // the first shot opens out of the key's gold pin, as a gear iris
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(20, hypot(X, Y) * 1.3, rv), ep = [kp[0], kp[1] + 18 * kz];
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); gearPath(c, ep[0], ep[1], r, 18, t, 0.07); c.fillStyle = ink; c.fill('evenodd'); c.restore();
      }
    })).finished;
  }

  // ================================== ACT 2: Winding Up (50 s) ==================================
  // No part to carry: the five gears from the key's chambers charge the launch. Set pieces, not a chase; the ZENKAI
  // gauge round the key winds up from one fifth to four fifths.
  const ACT2 = [6, 11, 16, 21.5, 27, 33, 38, 41.5, 45, 48.5];
  const GOLDEN = { top: '#2a5aa8', mid: '#8ab0dc', low: '#ffe2b0', sun: '#ffe0a0', ground: ['#9a8a70', '#6a5a4a', '#3a3230'], road: '#4a4448', haze: '#f0d8b8' };
  const WORLD_SKINS = [['#1a3a1a', '#4a9a3a', '#c8f0a0'], ['#5a4020', '#e0b070', '#fff0c8'], ['#2a4a6a', '#a8d8f4', '#ffffff']];
  // A World monster: the brute body in a sealed world's colours, its chest a Toziru Gear.
  const WORLDO = figure('brute', { tall: 1.15, build: 1.2, look: { suit: '#3a6a2a', trim: '#e0d890', dark: '#142a10', accent: TZ.lamp, horn: '#c8b070', eye: '#ffd23a' } });
  // The five charge gears as small glowing gears in their colours, travelling with the shot (p: five screen points).
  function charges(c, pts, r, t, a = 1) {
    pts.forEach((p, i) => { if (!p) return; shadedGear(c, p[0], p[1], r, 10, t * 3 * (i % 2 ? 1 : -1), [deep(WHEEL[i], 0.55), WHEEL[i], light(WHEEL[i], 0.65)], { glowA: 0.7 * a, a, spokes: 3 }); });
  }
  function a2Morph(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim(wob([lerp(-40, 20, glide(u, 6)), 70, lerp(-40, 60, glide(u, 6))], u, 11, 5), [0, 90, 900], 0, { f });
    const ctr = [0, 0, 820], push = ease(phase(u, 2, 5.6)), R = lerp(700, 120, push);
    const skin = s => { const d = hypot(s.cx - ctr[0], s.cz - ctr[2]); if (d > R) return null; const w = WORLD_SKINS[abs(floor(u * 0.8 + s.seed)) % 3]; return [w[0], w[1], w[2]]; };
    const items = [];
    const mo = { x: 0, y: 0, z: ctr[2], yaw: PI, scale: 0.55 * (1 - 0.3 * push) };
    items.push({ d: depthOf(P, mo), draw: () => { const r = WORLDO.draw(b, P, mo, rig.blend(alive('roar', t, 2, 1.5), poses.kneel, pop(phase(push, 0.75, 0.95))), t); if (r && r.joints.chest) worldGear(b, r.joints.chest[0], r.joints.chest[1] + 10, P.f * 22 / max(50, r.depth), WORLDS[0], t, t, { seal: 1 }); } });
    // the patch of the other world on the ground: plants and stones inside the radius
    for (let i = 0; i < 70; i++) {
      const an = noise(i + 600) * tau, d = R * sqrt(noise(i + 601)), p3 = [ctr[0] + cos(an) * d, 0, ctr[2] + sin(an) * d];
      items.push({ d: depthKey(P, p3), draw: () => { const q = P.proj(p3); if (!q) return; const h = P.f * (14 + 30 * noise(i + 602)) / q[2], col = ['#3aa04a', '#5ac85a', '#2a7a3a'][i % 3]; poly(b, [[q[0] - h * 0.3, q[1]], [q[0], q[1] - h], [q[0] + h * 0.3, q[1]]], fade(b, q[0], q[1] - h, q[0], q[1], light(col, 0.4), col, deep(col, 0.5))); } });
    }
    // the five pushing it back up the street, one step at a time
    SUITS.forEach((fg, i) => { const pl = { x: (i - 2) * 46, y: 0, z: lerp(240, 600, push) + abs(i - 2) * 16, yaw: PI, scale: 0.22 }; items.push({ d: depthOf(P, pl), draw: () => { const ph = frac(u * 1.2 + i * 0.13), hit2 = ph < 0.35 ? pop(ph / 0.35) : 1 - ease((ph - 0.35) / 0.65); fg.draw(b, P, pl, push < 1 ? rig.blend(rig.blend(alive('ready', t, i, 1), WINDUP, 0.5 * (1 - hit2)), poses.punch, hit2) : alive('ready', t, i), t); } }); });
    city(b, c, P, X, Y, t, { items, skin, pal: GOLDEN, sunAz: 0.9, sunEl: 0.3 });
    const g = P.proj([0, 2, ctr[2]]); if (g) { const rr = P.f * R / g[2]; add(c, () => { c.save(); c.translate(g[0], g[1]); c.scale(1, 0.18); c.beginPath(); c.arc(0, 0, rr, 0, tau); c.lineWidth = 6 / 0.18; c.strokeStyle = rgba('#a8ff7a', 0.35); c.stroke(); c.restore(); }); }
  }
  function a2Dive(b, c, t, u, S) {
    const { X, Y } = S, W = WORLDS[4], zoom = ease(phase(u, 0, 2.6));
    multiverse(b, X, Y, t);
    const R = lerp(286, min(1360,hypot(X,Y)*1.29),zoom);
    worldGear(b, 0, 0, R, W, t * 0.05, t, { seal: lerp(0.85, 0.2, zoom), emblem: false });
    // inside: the light pulled up out of the world's sun by the five gears
    const pull = phase(u, 2.4, 4.8);
    if (pull > 0) {
      const sun = [R * 0.7 * 0.35, -R * 0.7 * 0.25], top = [0, -Y * 1.2];
      const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30 * ease(pull); pts.push([lerp(sun[0], top[0], k) + 30 * sin(k * 8 + t * 3), lerp(sun[1], top[1], k)]); }
      add(c, () => ribbon(c, pts, 36, '#ffe0a0', 0.6));
      const ends = TEAM.map((T, i) => { const k = clamp(ease(pull) - i * 0.04, 0, 1); return [lerp(sun[0], top[0], k) + (i - 2) * 40, lerp(sun[1], top[1], k)]; });
      charges(c, ends, 22, t);
    }
  }
  function a2Bridge(b, c, t, u, S) {
    const { X, Y, f } = S, cu = u / 5;
    // hanging in the gorge itself, looking along it: rock walls either side, the town on both rims, the gears lock
    // across in front of the camera and the five run over them from the old town to the chrome one
    const P = aim([lerp(-470, S.wide ? -254 : -385, ease(cu)), lerp(247, 82, ease(cu)), 1000 - 74 * sin(cu * PI)], [0, lerp(-60, 22, ease(cu)), 1000 + 54 * sin(cu * tau - PI / 2)], 0.02 * sin(u * 0.5), { f });
    skyFill(b, P, X, Y, GOLDEN, 0.15, 0.18, t);
    face(b, P, [[-3000, -900, 760], [4000, -900, 760], [4000, -900, 1240], [-3000, -900, 1240]], q => vfade(b, q, '#2a160c', '#120a06', '#060302'));
    const bot = P.proj([1400, -900, 1000]); if (bot) { pool(b, bot[0], bot[1], P.f * 2600 / bot[2], P.f * 500 / bot[2], '#ff9a50', 0.45); add(b, () => glow(b, bot[0], bot[1], P.f * 1600 / bot[2], '#ffb070', 0.25)); }
    for (const [z, rock] of [[760, ['#1a120e', '#4a3a2e', '#8a725a']], [1240, ['#140e0c', '#3a2e26', '#7a6450']]]) {
      face(b, P, [[-3000, -900, z], [4000, -900, z], [4000, 0, z], [-3000, 0, z]], q => vfade(b, q, rock[0], rock[1], rock[2]));
      for (let k = 1; k < 10; k++) seg(b, P, [-3000, -k * 88 - 20 * noise(k + z), z], [4000, -k * 88 - 20 * noise(k + z + 1), z], rgba(k % 2 ? '#000000' : '#e0c0a0', 0.22), 2);
    }
    face(b, P, [[-3000, 0, -500], [4000, 0, -500], [4000, 0, 760], [-3000, 0, 760]], q => vfade(b, q, '#7a6a58', '#5a4c40', '#3a3028'));
    face(b, P, [[-3000, 0, 1240], [4000, 0, 1240], [4000, 0, 4000], [-3000, 0, 4000]], q => vfade(b, q, '#8a8ca0', '#5a5e70', '#3a3e4a'));
    for (const z of [760, 1240]) seg(b, P, [-3000, 0.5, z], [4000, 0.5, z], rgba('#ffe0b0', 0.45), 2);
    const items = [];
    for (let i = 0; i < 12; i++) {
      const bx = -300 + i * 230 + 40 * noise(i + 20), nb = { x0: bx, x1: bx + 150, z0: 480 + 60 * noise(i + 21), z1: 700, y1: 90 + 160 * noise(i + 30), seed: i + 300 }, nd = hypot(...P.view([bx + 75, 100, 600]));
      items.push({ d: nd, draw: () => { solid(b, P, nb, { pal: CANDY[i % 6], lit: 0 }, 800); facade(b, P, { seed: nb.seed, tower: false }, nb, nd, t, 'day'); } });
    }
    for (let i = 0; i < 12; i++) {
      const bx = -300 + i * 240, hh = 300 + 380 * noise(i + 40), fb = { x0: bx, x1: bx + 130, z0: 1300, z1: 1430 + 120 * noise(i + 41), y1: hh, seed: i + 50, plain: true }, fd = hypot(...P.view([bx + 65, 200, 1360]));
      items.push({ d: fd, draw: () => { solid(b, P, fb, { pal: CHROME, lit: 0 }, 900); facade(b, P, { seed: fb.seed, tower: true }, fb, 1200, t, 'day'); gear3(b, P, [bx + 65, hh + 30, fb.z0 - 5], [1, 0, 0], [0, 1, 0], 40, 12, t * 0.5, BRASS, 6); } });
    }
    // broken pipes out of both walls, breathing steam; cables slung from rim to rim further down the gorge
    for (let i = 0; i < 10; i++) { const px = -200 + i * 260 + 60 * noise(i + 70), py = -60 - 320 * noise(i + 71), zz = i % 2 ? 760 : 1240, dz = zz === 760 ? 70 : -70;
      items.push({ d: hypot(...P.view([px, py, zz + dz])), draw: () => { seg(b, P, [px, py, zz], [px, py, zz + dz], '#3a4048', P.f * 16 / 900); seg(b, P, [px, py + 5, zz], [px, py + 5, zz + dz], rgba(white, 0.25), P.f * 4 / 900); const q = P.proj([px, py, zz + dz]); if (q) steam(b, q[0], q[1], t, P.f / q[2] * 0.6, 3, i * 5, '#e8d8c8', 0.3, 0.3); } }); }
    for (let i = 0; i < 4; i++) { const cx = 500 + i * 420, q1 = P.proj([cx, -6, 760]), q2 = P.proj([cx + 60, -20, 1240]); if (q1 && q2) items.push({ d: hypot(...P.view([cx, -60, 1000])), draw: () => cable(b, q1, q2, P.f * 120 / q1[2], t, P.f * 6 / q1[2], '#1a1410', max(1, P.f * 3 / q1[2]), i) }); }
    // the gear bridge: flat gears lock in across the gorge, one after the next, each turning against its neighbour
    const n = 5, lay = phase(u, 0.2, 2.4);
    for (let i = 0; i < n; i++) {
      const k = clamp(lay * n - i, 0, 1), z = 760 + 40 + i * 100, p = [0, lerp(-500, -6, ease(k)), z];
      if (k <= 0) continue;
      items.push({ d: depthKey(P, p) - 50, draw: () => {
        gear3(b, P, p, [1, 0, 0], [0, 0, 1], 58, 14, t * (i % 2 ? 1.2 : -1.2), BRASS, 12, { glowA: k < 1 ? 0.4 : 0 });
        // the moment it locks: sparks off the mesh with the gear before, and grit falling into the gorge
        const lockT = 0.2 + (i + 1) * 2.2 / n, mq = P.proj([0, -4, z - 50]);
        if (mq && u > lockT - 0.1 && u < lockT + 1.2) { const sc = P.f / mq[2]; sparks(c, mq[0], mq[1], u, 30, 18, 1100 + i * 30, sc * 0.9, '#ffd08a', 1 - phase(u, lockT + 0.4, lockT + 1.2), { spread: 2.6 }); steam(b, mq[0], mq[1] + 40 * sc, -u, sc, 3, i, '#c8b090', 0.25 * (1 - phase(u, lockT, lockT + 1.2)), 0); }
      } });
    }
    // the five cross it
    SUITS.forEach((fg, i) => { const k = phase(u, 2.2 + i * 0.12, 4.8 + i * 0.12), pl = { x: (i - 2) * 12, y: 6, z: lerp(620, 1400, k) - i * 30, yaw: PI, scale: 0.42 }; if (k > 0) items.push({ d: depthOf(P, pl), draw: () => fg.draw(b, P, pl, k < 1 ? cycle('run', u * 1.6 + i * 0.2) : 'stand', t) }); });
    paint(items);
  }
  // Inside a giant gear tower: ring gears with inward teeth turn round the camera as it climbs toward the light.
  function a2Tower(b, c, t, u, S) {
    shaft(b,S.X,S.Y,t,u);
  }
  // The machine forest of Kikaitopia: chrome trunks, a canopy of turning gear leaves, light through the teeth.
  const TREES = Array.from({ length: 46 }, (_, i) => ({ x: (noise(i + 1100) - 0.5) * 2200, z: 200 + 2600 * noise(i + 1101), h: 520 + 420 * noise(i + 1102), r: 16 + 14 * noise(i + 1103) }));
  function a2Forest(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim(wob([lerp(-60, 60, glide(u, 5.5)), 90, lerp(-200, 250, glide(u, 5.5))], u, 13, 6), [0, 220, 1600], 0.03 * sin(u * 0.8), { f });
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a2a1e', '#3a5a3a', '#8aa070'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    face(b, P, [[-3000, 0, -400], [3000, 0, -400], [3000, 0, 4000], [-3000, 0, 4000]], q => vfade(b, q, '#c8963a', '#6a4a1a', '#2a1a08'));
    const items = [];
    for (const T of TREES) {
      items.push({ d: depthKey(P, [T.x, T.h / 2, T.z]), draw: () => {
        const a = P.proj([T.x, 0, T.z]), bq = P.proj([T.x, T.h, T.z]); if (!a || !bq) return;
        const w = P.f * T.r / a[2];
        poly(b, [[a[0] - w, a[1]], [a[0] + w, a[1]], [bq[0] + w * 0.6, bq[1]], [bq[0] - w * 0.6, bq[1]]], fade(b, a[0] - w, 0, a[0] + w, 0, CHROME[0], CHROME[1], CHROME[2]));
        roots(b,P,T,t);
        for (let k = 1; k < 5; k++) { const y = T.h * k / 5, q = P.proj([T.x, y, T.z]); if (q) line(b, [[q[0] - w, q[1]], [q[0] + w, q[1]]], rgba(BRASS[1], 0.8), max(1, w * 0.2)); }
        for (let k = 0; k < 5; k++) { const an = k * tau / 5 + T.x, p = [T.x + cos(an) * 90, T.h - 40 + 40 * noise(k + T.z), T.z + sin(an) * 90]; gear3(b, P, p, [1, 0, 0], [0, 0, 1], 70 + 30 * noise(k + T.x), 12, t * (k % 2 ? 0.4 : -0.4), [['#1a3a1a', '#5a8a3a', '#c8f0a0'], ['#3a3010', '#a08a3a', '#f0e0a0']][k % 2], 4); }
      } });
    }
    paint(items);
    shafts(c, 0, -Y * 1.1, { angle: PI / 2 + 0.15, spread: 1.0, length: Y * 2.4, n: 11, width: 200, col: '#fff0c0', a: 0.35, t, seed: 8, motes: 120 });
    const pts = TEAM.map((T, i) => { const p = P.proj([(i - 2) * 70 + 40 * sin(u + i), 120 + 30 * sin(u * 1.4 + i), 700 + 60 * cos(u * 0.8 + i)]); return p ? [p[0], p[1]] : null; });
    for(const [i,p] of pts.entries())if(p){
      const tail=series(19,k=>[p[0]+(i-2)*k*3,p[1]+k*10+13*sin(t*3+i+k*0.2)]);
      ribbon(c,tail,13,WHEEL[i],0.6);
    }
    charges(c, pts, 34, t);
  }
  // Three short set pieces: the lion leaps the rooftops, a magic circle of gears, and the street swept clear.
  function a2Members(b, c, t, u, S) {
    const { X, Y } = S, part = u < 2 ? 0 : u < 4 ? 1 : 2, v = u - part * 2;
    const P = flat(1400, Y * 0.6);
    if (part === 0) {
      b.fillStyle = fade(b, 0, -Y, 0, Y, '#2a3a7a', '#e07a5a', '#ffd8a0'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      add(b, () => glow(b, X * 0.4, Y * 0.1, 400, '#ffe0a0', 0.6));
      // far skyline in haze with its windows coming on, then the near rooftops sliding past faster
      b.beginPath(); const far = [];
      for (let i = 0; i < 16; i++) { const fx = -X * 1.5 + i * X * 0.2 - v * 24, fh = Y * (0.3 + 0.4 * noise(i + 14)), fw = X * 0.15; far.push([fx, fh, fw]); b.rect(fx, Y * 0.42 - fh, fw, fh + Y); }
      b.fillStyle = rgba('#5a3a5a', 0.75); b.fill();
      b.beginPath(); for (const [fx, fh, fw] of far) for (let r = 0; r < floor(fh / 22); r++) for (let k = 0; k < floor(fw / 18); k++) if (noise(fx * 0.01 + r * 7 + k * 3) > 0.55) b.rect(fx + 5 + k * 18, Y * 0.42 - fh + 8 + r * 22, 7, 9);
      b.fillStyle = rgba('#ffd890', 0.55); b.fill();
      for (let i = 0; i < 6; i++) {
        const rx = -X * 1.1 + i * X * 0.45 - v * 80, h = Y * (0.3 + 0.2 * noise(i + 10)), top = Y * 0.6 - h * 0.4, w = X * 0.32;
        b.fillStyle = fade(b, 0, top, 0, Y, '#3a2a4a', '#1a1424'); b.fillRect(rx, top, w, Y);
        b.fillStyle = rgba('#ffb88a', 0.55); b.fillRect(rx, top, w, 3);
        if (i % 2) { b.fillStyle = '#241a2e'; b.fillRect(rx + w * 0.2, top - 46, 44, 30); for (const lx of [4, 36]) b.fillRect(rx + w * 0.2 + lx, top - 16, 4, 16); }
        else { b.fillStyle = '#241a2e'; b.fillRect(rx + w * 0.55, top - 14, 30, 14); b.fillRect(rx + w * 0.55 + 36, top - 14, 30, 14); line(b, [[rx + w * 0.8, top], [rx + w * 0.8, top - 70]], '#241a2e', 3); line(b, [[rx + w * 0.8 - 14, top - 56], [rx + w * 0.8 + 14, top - 56]], '#241a2e', 2); }
        b.beginPath(); for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) if (noise(i * 17 + r * 5 + k) > 0.6) b.rect(rx + 12 + k * w / 6.4, top + 24 + r * 34, w / 14, 16); b.fillStyle = rgba('#ffcf8a', 0.7); b.fill();
      }
      const k = v / 2, x = lerp(-X * 0.7, X * 0.7, k), y = -Y * 0.6 * sin(k * PI);
      const jp = track([[0, poses.kneel], [0.14, poses.leap], [0.32, TUCK], [0.62, TUCK], [0.8, poses.leap], [0.96, poses.kneel]], k);
      const piv = Y * 0.6 + y * 1.6 - 90; c.save(); c.translate(x, piv); c.rotate(-0.7 * sin(k * PI)); c.translate(-x, -piv);
      SUITS[2].draw(c, P, { x, y: -y * 1.6, z: 0, yaw: -PI / 2, scale: 1.3 }, jp, t);
      c.restore();
      for (let i = 0; i < 12; i++) { const kk = max(0, k - i * 0.02); add(c, () => glow(c, lerp(-X * 0.7, X * 0.7, kk) * 0.92, Y * 0.2 - Y * 0.6 * sin(kk * PI) * 1.2, 30, '#ffd23a', 0.3)); }
    } else if (part === 1) {
      b.fillStyle = fade(b, 0, -Y, 0, Y, '#140a24', '#3a1a4a', '#1a0e20'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      for (let i = 0; i < 7; i++) shadedGear(b, (i - 3) * X * 0.36, -Y * 0.2 + 60 * sin(i), Y * (0.25 + 0.2 * noise(i + 90)), 16, t * 0.06 * (i % 2 ? 1 : -1), ['#0a0612', '#3a1a4a', '#8a4a9a'], { a: 0.3, spokes: 6, hub: '#8a4a9a' });
      b.fillStyle = fade(b, 0, Y * 0.5, 0, Y, '#2a1438', '#0a0612'); b.fillRect(-X * 1.8, Y * 0.5, X * 3.6, Y * 1.3);
      pool(b, 0, Y * 0.62, 560, 120, '#ff9ad0', 0.35);
      c.save(); c.translate(0, Y * 0.62); c.scale(1, 0.32);
      for (let i = 0; i < 10; i++) { const a = i * tau / 10 + v * 0.8; shadedGear(c, cos(a) * 420, sin(a) * 420, 60, 12, -v * 3 * (i % 2 ? 1 : -1), [deep('#f27ab3', 0.6), '#f27ab3', '#ffe0f0'], { glowA: 0.5 }); }
      add(c, () => { c.beginPath(); c.arc(0, 0, 420, 0, tau); c.lineWidth = 10; c.strokeStyle = rgba('#ff9ad0', 0.7); c.stroke(); c.beginPath(); c.arc(0, 0, 300, 0, tau); c.lineWidth = 4; c.strokeStyle = rgba('#ffd0f0', 0.6); c.stroke(); });
      c.restore();
      shafts(c, 0, Y * 0.62, { angle: -PI / 2, spread: 0.5, length: Y * 1.6, n: 6, width: 300, col: '#ff9ad0', a: 0.35, t, seed: 6, motes: 60 });
      SUITS[3].draw(c, P, { x: 0, y: 0, z: 0, yaw: 0, scale: 1.7 }, idle('henshin', t, 3), t);
    } else {
      b.fillStyle = fade(b, 0, -Y, 0, Y, '#5a8ac8', '#bcd8f0', '#e8e4dc'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      for (let i = 0; i < 7; i++) {
        const bx = -X * 1.2 + i * X * 0.38, top = -Y * 0.3 - 80 * noise(i), w = X * 0.3;
        b.fillStyle = fade(b, 0, -Y * 0.4, 0, Y * 0.6, CANDY[i % 6][2], CANDY[i % 6][1]); b.fillRect(bx, top, w, Y);
        b.beginPath(); for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) b.rect(bx + w * (0.08 + k * 0.23), top + 30 + r * 62, w * 0.14, 38);
        b.fillStyle = fade(b, 0, top, 0, Y * 0.4, '#4a6a90', '#a8ccec'); b.fill();
        b.fillStyle = deep(CANDY[(i + 2) % 6][1], 0.15); b.fillRect(bx, Y * 0.6 - 76, w, 14); b.fillStyle = rgba('#1c2632', 0.75); b.fillRect(bx + 8, Y * 0.6 - 62, w - 16, 62);
      }
      b.fillStyle = fade(b, 0, Y * 0.6, 0, Y, '#6a6a72', '#3a3a42'); b.fillRect(-X * 1.8, Y * 0.6, X * 3.6, Y);
      const sweep = phase(v, 0.2, 1.9);
      for (let i = 0; i < 40; i++) { const k = clamp(sweep * 1.4 - noise(i + 30) * 0.4, 0, 1), x = X * 0.1 + (noise(i + 31) - 0.3) * X * 0.8 + k * X * 1.2, y = Y * 0.6 - 10 - 60 * noise(i + 32) * (1 - k); poly(c, [[x - 14, y], [x, y - 18], [x + 16, y - 4]], fade(c, x, y - 18, x, y, '#c8c0b0', '#8a8070', '#4a4440')); }
      const sw = sin(v * 9);
      const r = SUITS[4].draw(c, P, { x: -X * 0.1 + sweep * X * 0.3, y: 0, z: 0, yaw: -1.2, scale: 1.6 }, { ...poses.ready, armR: [0.9 + 0.4 * sw, 0, -0.2], armL: [0.9 + 0.4 * sw, 0, 0.2], foreR: [0.6, 0, 0], foreL: [0.6, 0, 0] }, t);
      if (r && r.joints.handR) { const h = r.joints.handR, e = [h[0] + 120, Y * 0.6]; line(c, [h, e], '#a07a4a', 6); poly(c, [[e[0] - 30, e[1]], [e[0] + 40, e[1]], [e[0] + 20, e[1] - 30], [e[0] - 18, e[1] - 30]], '#e8c870'); }
    }
  }
  // Juran giant against a giant Kudak machine in the street at sunset.
  function a2Giant(b, c, t, u, S) {
    const { X, Y, f } = S;
    const hit = phase(u, 2.4, 3.2), quake = u > 2.4 ? 14 * Math.exp(-(u - 2.4) * 4) * sin(u * 47) : 0;
    const P = aim(wob([lerp(-30, 30, glide(u, 5)) + quake, 50 + quake * 0.5, lerp(265, 465, glide(u, 5))], u, 15, 6), [0, 300, 1200], 0.01 * sin(u * 0.7) + quake * 0.001, { f });
    const items = [];
    const ju = { x: -90, y: 0, z: 1100, yaw: -1.3, scale: 2.6 }, kd = { x: 95 + 190 * ease(hit), y: 0, z: 1200, yaw: 1.4 + 0.6 * hit, scale: 2.8 };
    items.push({ d: depthOf(P, ju), draw: () => KIKAI[0].draw(b, P, ju, track([[0, alive('ready', t, 5, 1.6)], [1.6, alive('ready', t, 5, 1.6)], [2.15, WINDUP], [2.4, poses.punch, 0.5], [3.6, alive('ready', t, 5, 1.2)]], u), t, { look: { decorate: dinoCrest, haze: ['#ffb070', 600, 3000, 0.35] } }) });
    items.push({ d: depthOf(P, kd), draw: () => { const r = KUDAK.draw(b, P, kd, hit > 0 ? rig.blend(rig.blend(poses.ready, poses.leap, pop(hit)), TUCK, 0.4 * sin(hit * PI)) : alive('ready', t, 6, 1.6), t, { look: { haze: ['#ffb070', 600, 3000, 0.35] } }); if (r) spear(b, r.joints, P.f * 2.8 / max(100, r.depth)); } });
    city(b, c, P, X, Y, t, { items, pal: DUSK, sunAz: 0.2, sunEl: 0.06, lamps: 0.6 });
    for (const [fx, fz, st] of [[ju.x, ju.z, 2.2], [kd.x, kd.z, 2.6]]) { const q2 = P.proj([fx, 4, fz]); if (q2) { const sc = P.f / q2[2], k = phase(u, st, st + 1.6); if (k > 0 && k < 1) for (let j = 0; j < 7; j++) glow(c, q2[0] + (j - 3) * 60 * sc * (0.5 + k), q2[1] - 30 * sc * k, (60 + 140 * k) * sc, '#d8b8a0', 0.4 * (1 - k)); } }
    const q = P.proj([60, 320, 1150]);
    if (q && hit > 0) { sparks(c, q[0], q[1], u, 50, 30, 1200, 1.6, '#ffc070', 1 - phase(u, 3, 4.5), { spread: 3.4 }); debris(c, q[0], q[1], u, 2.4, 16, 1220, 1.4, '#6a6070'); }
    if (q && hit > 0 && hit < 1) { bloom(c, q[0], q[1], 90, '#ffd0a0', 0.8 * (1 - hit)); for (let i = 0; i < 24; i++) { const an = i / 24 * tau, d = 200 * hit; add(c, () => glow(c, q[0] + cos(an) * d, q[1] + sin(an) * d, 12, '#ffb070', 0.6 * (1 - hit))); } }
  }
  // The Geartlinger fires gears that ricochet between glowing bumpers through the monster.
  function a2Pinball(b, c, t, u, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a0e2a', '#3a1a3a', '#120a1a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // the playfield tilting away: lanes converging to the top, arrow lights chasing up them, chrome rails at the sides
    const vp = [0, -Y * 1.4], laneX = k => lerp(-X * 1.3, X * 1.3, k);
    for (let i = 0; i <= 8; i++) line(b, [[laneX(i / 8), Y * 1.1], [lerp(vp[0], laneX(i / 8), 0.12), lerp(vp[1], Y * 1.1, 0.12)]], rgba('#b07aff', 0.2), 2);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
      const k = (j + 0.5) / 6, cx = lerp(laneX((i + 0.5) / 8), vp[0], k * 0.85), cy = lerp(Y * 1.1, vp[1], k * 0.85), on = 0.25 + 0.75 * max(0, 1 - abs(frac(u * 0.8 + i * 0.13) * 6 - j)), sz = 16 * (1 - k * 0.8);
      poly(b, [[cx - sz, cy + sz * 0.4], [cx, cy - sz * 0.5], [cx + sz, cy + sz * 0.4]], rgba(WHEEL[i % 5], 0.18 + 0.5 * on));
    }
    for (const sd of [-1, 1]) { line(b, [[sd * X * 1.05, Y * 1.1], [sd * X * 0.28, -Y * 0.95]], '#5a6070', 10); line(b, [[sd * X * 1.05, Y * 1.1 - 3], [sd * X * 0.28, -Y * 0.95 - 3]], rgba(white, 0.45), 3); }
    const bumpers = [[-X * 0.5, -Y * 0.4], [X * 0.4, -Y * 0.5], [X * 0.6, Y * 0.1], [-X * 0.6, Y * 0.2], [X * 0.1, -Y * 0.1], [-X * 0.15, Y * 0.45]];
    for(const d of [-1,1]){
      const x=d*X*0.82;
      fittings(b,x-36,-Y*0.78,72,Y*1.56,'#462457');
      for(let j=0;j<14;j++){
        const y=Y*(j*0.1-0.65),col=WHEEL[j%5];
        ring(b,x,y,14,goldH,2);disc(b,x,y,10,col);
        glow(b,x,y,42,col,0.46+0.27*cos(j+u*2));
      }
    }
    bumpers.forEach((p, i) => {
      const col=WHEEL[i%5];
      disc(b,...p,78,night);ring(b,...p,75,col,5);
      ring(b,...p,58,goldH,2);
      const hitK = gate(frac(u * 1.6 + i * 0.37), 0, 0.05, 0.1, 0.4);
      // a ring of small lamps round each bumper, the lit one running round
      for (let j = 0; j < 10; j++) { const a = j * tau / 10, on = max(0, 1 - abs(((j - u * 6 - i) % 10 + 10) % 10 - 0) / 2); disc(b, p[0] + cos(a) * 66, p[1] + sin(a) * 66, 4, rgba(light(WHEEL[i % 5], 0.5), 0.3 + 0.7 * on)); }
      shadedGear(b, p[0], p[1], 50, 12, t * (i % 2 ? 1 : -1), [deep(WHEEL[i % 5], 0.6), WHEEL[i % 5], light(WHEEL[i % 5], 0.6)], { glowA: 0.3 + 0.6 * hitK });
      if (hitK > 0.5) sparks(c, p[0], p[1] - 40, u, 40, 10, 1300 + i * 20, 0.6, light(WHEEL[i % 5], 0.4), hitK);
    });
    const P = flat(1400, Y * 0.5);
    WORLDO.draw(b, P, { x: 0, y: 0, z: 400, yaw: PI, scale: 1.3 + 0.1 * sin(u * 8) }, u > 2.6 ? poses.kneel : 'roar', t);
    geartlinger(c, -X * 0.75, Y * 0.62, 0.8, t * 2, 1, '#2f6fe0', 0.3);
    // three gears bounce bumper to bumper and through the monster, leaving trails
    for (let g = 0; g < 3; g++) {
      const pathPts = [[-X * 0.6, Y * 0.55], ...[0, 4, 1, 2, 5, 3, 4].map(i => bumpers[(i + g) % 6]), [0, 0]];
      const k = clamp(u / 3.2 - g * 0.08, 0, 1) * (pathPts.length - 1), i0 = floor(min(k, pathPts.length - 1.001)), fr = k - i0;
      if (k <= 0) continue;
      const a = pathPts[i0], bb = pathPts[i0 + 1], p = [lerp(a[0], bb[0], fr), lerp(a[1], bb[1], fr)];
      const trail = pathPts.slice(max(0, i0 - 1), i0 + 1).concat([p]);
      add(c, () => line(c, trail, rgba(WHEEL[g + 1], 0.5), 6));
      shadedGear(c, p[0], p[1], 22, 9, t * 10, [deep(WHEEL[g + 1], 0.5), WHEEL[g + 1], light(WHEEL[g + 1], 0.6)], { glowA: 0.8, spokes: 3 });
    }
    if (u > 2.6) { const k = gate(u, 2.6, 2.8, 3.2, 3.5); c.save(); c.globalAlpha = k; label(c, 0, -Y * 0.7, 'FULL TILT!', 48, goldH); c.restore(); }
  }
  // The stand-off on a rail viaduct: a still beat, then the turn.
  function a2Viaduct(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim(wob([lerp(-40, 40, glide(u, 3.5)), 90, 400], u, 17, 4), [0, 40, 800], 0, { f });
    skyFill(b, P, X, Y, DUSK, 0, 0.05, t);
    face(b, P, [[-4000, -200, -800], [4000, -200, -800], [4000, -200, 5000], [-4000, -200, 5000]], q => vfade(b, q, '#4a3040', '#2a1a28', '#120a14'));
    const items = [];
    // the town below and beyond, its windows lit at dusk, a river of street lamps between the blocks
    for (let i = 0; i < 26; i++) {
      const bx = (i - 13) * 260 + 80 * noise(i + 1400), bz = 2300 + 1800 * noise(i + 1401), bh = 80 + 300 * noise(i + 1402), tw = noise(i + 1403) > 0.78;
      const box = { x0: bx - 70, x1: bx + 70, z0: bz - 70, z1: bz + 70, y0: -200, y1: -200 + bh * (tw ? 2 : 1), seed: i + 900, plain: tw };
      items.push({ d: depthKey(P, [bx, -100, bz]), draw: () => { solid(b, P, box, { pal: tw ? CHROME : CANDY[i % 6].map(cc => tint(cc, '#4a2a4a', 0.45)), lit: 0 }, 2000); facade(b, P, { seed: box.seed, tower: tw }, box, 1700, t, 'dusk', 0.9); } });
    }
    for (let i = 0; i < 40; i++) { const q = P.proj([(noise(i + 1450) - 0.5) * 6000, -196, 1500 + 3000 * noise(i + 1451)]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 40 / q[2], '#ffd27a', 0.5)); }
    for (let i = -6; i <= 6; i++) { const x = i * 220 + 110; items.push({ d: depthKey(P, [x, 60, 860]) - 2, draw: () => { seg(b, P, [x, 0, 856], [x, 120, 856], '#2a2028', max(1, P.f * 4 / 900)); seg(b, P, [x, 112, 856], [x, 112, 780], '#2a2028', max(1, P.f * 3 / 900)); } }); }
    items.push({ d: 1150, draw: () => { const pts = []; for (let x = -1500; x <= 1500; x += 55) { const q = P.proj([x, 108 - 8 * sin(((x + 1650) % 220) / 220 * PI), 790]); if (q) pts.push(q); } if (pts.length > 1) line(b, pts, rgba('#1a1418', 0.9), 1.5); } });
    const sunq = farPoint(P, 0, 0.05); if (sunq) rim(b, sunq[0], sunq[1] + 60, 520, '#ff9a6a', 0.35);
    for (let i = -6; i <= 6; i++) { const x = i * 220; items.push({ d: depthKey(P, [x, -100, 800]), draw: () => { solid(b, P, { x0: x - 30, x1: x + 30, y0: -200, z0: 760, z1: 840, y1: 0, seed: i }, { pal: ['#1a1418', '#6a5a60', '#e0b0a0'], lit: 0 }, 900); } }); }
    items.push({ d: 1200, draw: () => { solid(b, P, { x0: -1500, x1: 1500, y0: -20, z0: 740, z1: 860, y1: 0, seed: 1 }, { pal: ['#1a1418', '#8a7a80', '#ffd0b0'], lit: 0 }, 900); seg(b, P, [-1500, 2, 780], [1500, 2, 780], '#c0c0c8', 2); seg(b, P, [-1500, 2, 820], [1500, 2, 820], '#c0c0c8', 2); } });
    const turned = ease(phase(u, 1.8, 2.6));
    SUITS.forEach((fg, i) => { const pl = { x: -100 - i * 50, y: 0, z: 800 + (i - 2) * 10, yaw: lerp(-PI / 2, 0.4, turned), scale: 0.55 }; items.push({ d: depthOf(P, pl) - 1, draw: () => { const q = P.proj([pl.x, 50, pl.z + 20]); if (q) rim(b, q[0], q[1], P.f * 80 / q[2], '#ffb07a', 0.35); fg.draw(b, P, pl, rig.blend(alive('stand', t, i * 2, 0.7), alive('ready', t, i * 2, 1), pop(phase(u, 1.8 + i * 0.06, 2.3 + i * 0.06))), t); } }); });
    for (let i = 0; i < 5; i++) { const pl = { x: 110 + i * 55 + 80 * turned * phase(u, 2.6, 3.4), y: 0, z: 800 + (i - 2) * 10, yaw: PI / 2, scale: 0.55 }; items.push({ d: depthOf(P, pl) - 1, draw: () => { const r = KUDAK.draw(b, P, pl, phase(u, 2.6, 3.4) > 0 ? rig.blend(poses.leap, TUCK, sin(phase(u, 2.6, 3.4) * PI) * 0.5) : alive('ready', t, i + 20, 0.9), t); if (r) spear(b, r.joints, P.f * 0.55 / max(60, r.depth)); } }); }
    paint(items);
    if (u > 0.4 && u < 1.8) { c.save(); c.globalAlpha = gate(u, 0.4, 0.7, 1.5, 1.8) * 0.6; for (let i = 0; i < 40; i++) { const x = (noise(i + 1300) - 0.5) * X * 2, y = (noise(i + 1301) - 0.5) * Y * 2; line(c, [[x, y], [x - 60, y]], rgba('#ffd8c0', 0.5), 1); } c.restore(); }
  }
  // The bird's flight over the fused city, banking; a far horizon opens for a moment with a figure watching.
  function a2Flight(b, c, t, u, S) {
    const { X, Y, f } = S, roll = 0.25 * sin(u * 0.9);
    const P = aim([lerp(-300, 300, u / 3.5), 760, lerp(-300, 1400, u / 3.5)], [lerp(-100, 200, u / 3.5), 300, lerp(900, 2900, u / 3.5)], roll, { f });
    b.save(); c.save(); b.rotate(roll); c.rotate(roll);
    city(b, c, P, X, Y, t, { pal: GOLDEN, sunAz: 0.7, sunEl: 0.25, lamps: 0.3 });
    // the far horizon: a thin vertical slit of another sky, a figure standing in it (no colour)
    const open = gate(u, 1.0, 1.5, 2.4, 2.9), hz = farPoint(P, 0.25, 0.04);
    if (open > 0 && hz) {
      const w = 60 * open, h = 260;
      c.save(); c.beginPath(); c.rect(hz[0] - w, hz[1] - h, w * 2, h); c.clip();
      c.fillStyle = fade(c, hz[0], hz[1] - h, hz[0], hz[1], '#0a0a18', '#3a2a5a', '#8a6a9a'); c.fillRect(hz[0] - w, hz[1] - h, w * 2, h);
      c.fillStyle = '#05050a'; c.beginPath(); c.ellipse(hz[0], hz[1] - 34, 6, 18, 0, 0, tau); c.fill(); disc(c, hz[0], hz[1] - 56, 5, '#05050a');
      c.restore();
      aura(c, [[hz[0] - w, hz[1] - h], [hz[0] + w, hz[1] - h], [hz[0] + w, hz[1]], [hz[0] - w, hz[1]]], '#c8b0ff', 0.6 * open, 10);
    }
    b.restore(); c.restore();
    // the bird's own wing and beak at the edge of the frame
    bird(c, -X * 0.72, Y * 0.62, 3.2, t, { fly: true });
    streaks(c, X, Y, t, 1.2, 0.25, 50, 41, '#fff4e0');
  }
  // The five gears climb away over the city at dusk toward the hangar.
  function a2Away(b, c, t, u, S) {
    const { X, Y, f } = S;
    const P = aim([0, 120, -200], [0, 420, 1600], 0, { f });
    city(b, c, P, X, Y, t, { pal: DUSK, sunAz: 0.05, sunEl: 0.03, lamps: 1 });
    const k = ease(phase(u, 0, 1.5)), pts = TEAM.map((T, i) => [lerp((i - 2) * 140, (i - 2) * 30, k), lerp(Y * 0.5, -Y * 0.9, k)]);
    pts.forEach((p, i) => { const tl = []; for (let j = 0; j < 10; j++) { const kk = max(0, k - j * 0.04); tl.push([lerp((i - 2) * 140, (i - 2) * 30, kk), lerp(Y * 0.5, -Y * 0.9, kk)]); } add(c, () => ribbon(c, tl, 18, WHEEL[i], 0.5)); });
    charges(c, pts, 26, t);
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, vector, shoot } = sc;
    for (const p of pieces || []) p.style.visibility = 'hidden';
    const key = vector(root.SentaiKeys.renderKey('zenkaiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide }, kp = wide ? [-X + 150, -Y + 130] : [-X + 110, -Y + 120], kz = wide ? 0.4 : 0.42;
    const list = [[0, graded(a2Morph, '#ffd8a0', 0.14, 0.3)], [ACT2[0], graded(a2Dive, '#c8a0ff', 0.14, 0.45)], [ACT2[1], graded(a2Bridge, '#ffc070', 0.18, 0.36)],
      [ACT2[2], graded(a2Tower, '#ffd890', 0.14, 0.5)], [ACT2[3], graded(a2Forest, '#a8ff9a', 0.12, 0.45)], [ACT2[4], graded(a2Members, '#ff9a7a', 0.14, 0.4)],
      [ACT2[5], graded(a2Giant, '#ff8a50', 0.2, 0.4)], [ACT2[6], graded(a2Pinball, '#b07aff', 0.16, 0.5)], [ACT2[7], graded(a2Viaduct, '#ff7a6a', 0.2, 0.45)],
      [ACT2[8], graded(a2Flight, '#ffd8a0', 0.14, 0.3)], [ACT2[9], graded(a2Away, '#ff9a7a', 0.16, 0.4)]];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const t = ts * 50000 / duration;
      shots(b, c, t, S, list);
      const ka = rise(t, 0.4, 1.4) * (1 - rise(t, 49.2, 50));
      gauge(c, kp, kz, 1 + 3 * rise(t, 1, 48), t, ka);
      keyLight(c, kp, kz, t, [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], ka * 0.6);
      place(key, kp[0], kp[1], kz, 0, ka * 0.92);
      ambient(c, X, Y, t, '#ffe8b0', 80, 2600, 0.35);
      gearWipe(c, X, Y, t, [ACT2[1], ACT2[3], ACT2[5], ACT2[8]], -1);
      dips(c, X, Y, t, [ACT2[0], ACT2[2], ACT2[4], ACT2[6], ACT2[7], ACT2[9]]);
      if (t < 1.0) full(c, X, Y, rgba(night, 0.92 * (1 - rise(t, 0, 1.0))));
      if (t > 49.2) full(c, X, Y, rgba(night, rise(t, 49.2, 50)));
    }), () => { for (const p of pieces || []) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================== ACT 3: Launch (64 s) ==================================
  // The hangar at night, the key turning a gear train to the robot, the whole log's keys turning one train, every part
  // lighting in install order, a countdown in gear teeth, the launch through the roof and the clouds, a gear gate into
  // the sky of worlds, the five saluting, fireworks, the cafe, the closing card, and the robot landing on the pad
  // outside at dusk, where the HQ leaves it.
  const ACT3 = [7, 12, 18, 23.5, 28.5, 36.5, 43.5, 48, 52.5, 57];
  const LOG = ['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman',
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman',
    'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger', 'magiranger', 'boukenger', 'gekiranger',
    'go-onger', 'shinkenger', 'goseiger', 'gokaiger', 'go-busters', 'kyoryuger', 'toqger', 'ninninger', 'zyuohger', 'kyuranger',
    'lupat', 'ryusoulger', 'kiramager'];
  const ERA_LIGHT = ['#ffb85a', '#7cc4ff', '#5ff0d4'];
  // The finished robot as a full 3D body for the flight and the landing: the rig's mecha in the log robot's colours,
  // with its red and white thruster wings behind the shoulders.
  // The log robot's own markings painted onto the box parts: cobalt chest with a gold V and a red jewel, red shoulder
  // pads and shin plates, cobalt forearm bands.
  function robotPaint(c, part) {
    const F = part.faces && part.faces.front; if (!F || F.length < 4) return;
    const at = (u, v) => mix(mix(F[0], F[1], u), mix(F[3], F[2], u), v), u = part.unit || 1;
    const quad = (u0, u1, v0, v1, col) => { const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; poly(c, q, fade(c, q[0][0], q[3][1], q[0][0], q[0][1], light(col, 0.35), col, deep(col, 0.45)), rgba(ink, 0.5), max(0.5, u * 0.6)); };
    // panel seams, a rivet in each corner and a bright top edge on every plate
    if (u > 0.3) {
      line(c, [at(0.06, 0.5), at(0.94, 0.5)], rgba(ink, 0.22), max(0.5, u * 0.45));
      if (part.name !== 'head' && part.name !== 'chest') line(c, [at(0.5, 0.08), at(0.5, 0.42)], rgba(ink, 0.18), max(0.5, u * 0.45));
      c.beginPath(); for (const [a0, b0] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.88], [0.9, 0.88]]) { const p = at(a0, b0), r0 = max(0.6, u * 0.8); c.moveTo(p[0] + r0, p[1]); c.arc(p[0], p[1], r0, 0, tau); }
      c.fillStyle = rgba('#4a4c58', 0.75); c.fill();
      line(c, [at(0.03, 0.97), at(0.97, 0.97)], rgba(white, 0.5), max(0.5, u * 0.7));
    }
    if (part.name === 'chest') {
      quad(0.14, 0.86, 0.38, 0.92, '#2a4ab8');
      const v = [at(0.12, 0.95), at(0.5, 0.48), at(0.88, 0.95)];
      line(c, v, '#e9b949', max(1.5, u * 5)); line(c, v, rgba('#fff4c0', 0.8), max(0.8, u * 1.6));
      const j = at(0.5, 0.62); bloom(c, j[0], j[1], u * 10 + 2, '#ff3a3a', 0.7); disc(c, j[0], j[1], u * 5 + 1, '#d23a2e');
    } else if (part.name === 'padL' || part.name === 'padR') quad(0.05, 0.95, 0.05, 0.95, '#d23a2e');
    else if (part.name === 'shinL' || part.name === 'shinR') { quad(0.15, 0.85, 0.55, 0.92, '#d23a2e'); quad(0.3, 0.7, 0.2, 0.45, '#e9b949'); }
    else if (part.name === 'foreL' || part.name === 'foreR') quad(0.05, 0.95, 0.15, 0.4, '#2a4ab8');
    else if (part.name === 'hips') quad(0.3, 0.7, 0.2, 0.9, '#d23a2e');
    else if (part.name === 'head') {
      // the gold V crest swept up from the brow, with a red jewel at its root
      const v = [at(-0.25, 1.65), at(0.5, 0.92), at(1.25, 1.65)], v2 = [at(-0.05, 1.45), at(0.5, 0.98), at(1.05, 1.45)];
      poly(c, [v[0], v[1], v[2], v2[2], v2[1], v2[0]], fade(c, v[0][0], v[0][1], v[1][0], v[1][1], '#fff1b8', '#e9b949', '#8a5e12'), rgba(ink, 0.5), max(0.5, u * 0.5));
      const j2 = at(0.5, 0.95); disc(c, j2[0], j2[1], max(1, u * 3), '#d23a2e');
    }
  }
  const ROBOT = figure('mecha', { tall: 1, build: 1.12, look: { suit: '#ece6da', trim: '#d23a2e', dark: '#1e2a52', accent: '#e9b949', visor: '#151b2a', eye: '#7ff4ff', light: [-0.4, 0.8, -0.5], decorate: robotPaint } });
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
          glow(c, x, y, 7, col, 0.75 * fadeK); if (j % 3 === 0) glow(c, x, y, 2.5, white, 0.8 * fadeK); }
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

  async function land({ robot, launched }) {
    const m = robot && robot.getScreenCTM ? robot.getScreenCTM() : null;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(41), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('zenkaiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, f = wide ? 640 : 700, S = { X, Y, f, wide };
    let told = false;
    const tell = () => { if (!told) { told = true; try { launched && launched(); } catch { /* the page carries on */ } } };
    const glowLim = calm(0.6);
    const groups=Array.from(frame.firstElementChild.querySelectorAll('[data-part-number]'))
      .sort((a,b)=>Number(a.getAttribute('data-part-number'))-Number(b.getAttribute('data-part-number')));
    const dogLayer=vector();
    const dog=K.caretaker(()=>dogLayer);
    dogLayer.setAttribute('opacity',0);
    let inspecting=false;
    await shoot(64000, safe('Act 3', (b, c, t) => {
      dogLayer.setAttribute('opacity',0);
      if(inspecting && (t<ACT3[2]||t>=ACT3[3])){
        groups.forEach(g=>g.removeAttribute('opacity')); inspecting=false;
      }
      let rob = null, keyShow = 0, keyAt = [0, 0], keyZ = 0.5, keyRot = 0;
      // ---- the hangar at night: bay lights come on in era order ----
      if (t < ACT3[0]) {
        const u = t, cu = ease(phase(u, 0, 7));
        const P = aim([lerp(-700, -360, cu), lerp(200, 320, cu), lerp(-1500, -1350, cu)], [0, lerp(640, 520, cu), 0], 0, { f });
        bay(b, c, P, X, Y, t, { lights: i => lightUp(u, 0.6 + i * 0.4, 1.2 + i * 0.4) });
        rob = robotIn(P, frame, place, 0, rise(u, 0.2, 1.4));
        // The first signal comes back to the caretaker on the foreground catwalk.
        const floor=Y*0.7,walk=rise(u,0.55,3.85),x=lerp(-X-128,-min(X*0.58,397),walk);
        fittings(b,-X-42,floor,2*X+84,79,'#293e57');
        for(let j=-12;j<=12;j++)rect(b,j*119-23,floor+13,46,5,'#87faff');
        const signal=dog((X+x)*k,(floor+Y)*k,241*k,u,{run:gate(u,0.5,1.1,3.37,3.97),
          sit:rise(u,3.85,4.46),wag:rise(u,3.67,5.25),look:-21*rise(u,3,4),alpha:gate(u,0.6,1.2,6.4,7)});
        const ax=signal.antenna[0]/k-X,ay=signal.antenna[1]/k-Y;
        glint(c,ax,ay,37,gate(u,4.48,5.14,5.48,6.5),'#76e8ff');
        if(u>4.6)for(let j=0;j<3;j++){
          const q=phase(u,4.63+j*0.3,6.4+j*0.2);
          if(q>0)ring(c,ax,ay,149*q,rgba('#84edff',0.63*(1-q)),3);
        }
      }
      // ---- the key turns; a train of gears runs from it across to the robot's feet ----
      else if (t < ACT3[1]) {
        const u = t - ACT3[0];
        b.fillStyle = fade(b, -X, 0, X, 0, '#0a0e14', '#121a22', '#0a0e14'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        for (let i = 0; i < 8; i++) shadedGear(b, -X * 1.1 + i * X * 0.33 - u * 12, -Y * 0.35 + 90 * sin(i * 1.7), Y * (0.2 + 0.18 * noise(i + 2400)), 16, t * 0.05 * (i % 2 ? 1 : -1), ['#05070a', '#1a242e', '#3a4a5a'], { a: 0.5, spokes: 6, hub: '#3a4a5a' });
        shafts(b, X * 0.2, -Y * 1.05, { angle: PI / 2 + 0.2, spread: 0.6, length: Y * 2.2, n: 5, width: 220, col: '#bff4ff', a: 0.1, t, seed: 21, motes: 40 });
        b.fillStyle = fade(b, 0, Y * 0.55, 0, Y, '#1a232c', '#0c1218', '#05070a'); b.fillRect(-X * 1.8, Y * 0.55, X * 3.6, Y * 1.3);
        line(b, [[-X * 1.8, Y * 0.55], [X * 1.8, Y * 0.55]], rgba('#5ff0d4', 0.25), 2);
        keyShow = 1; keyAt = [-X * 0.62, -Y * 0.12]; keyZ = min(0.9, Y / 560); keyRot = 0.25 * ease(phase(u, 0.2, 1));
        // Fit the same train between the pin and the near boot at any aspect ratio.
        const z = min(1.38, Y / 390, X / 405), rx = X * 0.51, ry = min(Y * 0.49 - 333 * z, 0);
        place(frame, rx, ry, z, 0, 1);
        rob = { at: q => [rx + (q[0] - 200) * z, ry + (q[1] - 223) * z], z };
        const boot = rob.at([158, 556]), spin = ramp(u, 0.8, 1.6) * 3;
        const start = [keyAt[0] + 116 * keyZ, keyAt[1] + 57 * keyZ];
        const dx = boot[0] - start[0], dy = boot[1] - start[1];
        const raw = chain(0, 0, 0, [90, 60, 80, 54, 90, 64, 84, 58, 100], 0.34, 77);
        const end = raw[raw.length - 1], scale = hypot(dx, dy) / hypot(end.x, end.y);
        const angle = atan2(dy, dx) - atan2(end.y, end.x);
        const spec = raw.map((g, i) => {
          const [x, y] = turn([g.x, g.y], angle);
          return { ...g, x: start[0] + scale * x, y: start[1] + scale * y, R: g.R * scale, col: i % 2 ? BRASS : CHROME };
        });
        pool(b, rx, boot[1], 184 * z, 22 * z, '#61efec', 0.5);
        drawTrain(b, spec, spin, null, { reveal: phase(u, 0.6, 3.4), glowA: 0.15 });
        spec.forEach((g, i) => { if (i === 0) return; const at = 0.6 + 2.8 * i / spec.length, pv = spec[i - 1], mx = (g.x * pv.R + pv.x * g.R) / (g.R + pv.R), my = (g.y * pv.R + pv.y * g.R) / (g.R + pv.R); if (u > at && u < at + 1) sparks(c, mx, my, u, 30, 12, 2500 + i * 17, 0.8, '#ffd08a', 1 - phase(u, at + 0.3, at + 1), { spread: 3 }); });
        const reach = lightUp(u, 3.2, 4.2);
        if (reach > 0) bloom(c, ...boot, 160, '#5ff0d4', 0.5 * reach);
      }
      // ---- the whole log: 41 keys on the rack light in order, each turning its own gear in one train ----
      else if (t < ACT3[2]) {
        place(frame,0,0,1,0,0);
        rack(b,c,X,Y,t,t-ACT3[1]);
      }
      // ---- every part lights in install order, the ignition lights last ----
      else if (t < ACT3[3]) {
        const u = t - ACT3[2];
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#05080c', '#0c1420', '#06080c'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        shafts(b, 0, -Y * 1.05, { angle: PI / 2, spread: 0.5, length: Y * 2.2, n: 7, width: 260, col: '#bff4ff', a: 0.2, t, seed: 31, motes: 80 });
        const z = min(1.45, Y / 330), y = -Y * 0.02 + 30 * (1 - ease(phase(u, 0, 5.5)));
        place(frame, 0, y, z, 0, 1);
        rob = { at: q => [(q[0] - 200) * z, y + (q[1] - 223) * z], z };
        const pp = partPositions(frame);
        pp.forEach((q, i) => {
          const on = lightUp(u, 0.3 + i * 0.1, 0.7 + i * 0.1), p = rob.at(q), col = i === 40 ? '#4fe07a' : ERA_LIGHT[eraOf(i)];
          if (on <= 0) return;
          const flare = gate(u, 0.3 + i * 0.1, 0.5 + i * 0.1, 0.9 + i * 0.1, 1.6 + i * 0.1);
          bloom(c, p[0], p[1], (14 + 20 * flare) * z, col, (0.25 + 0.5 * flare) * on);
        });
        const n = 41 * phase(u, 0.3, 4.4);
        inspecting=true; ignition(b,c,X,Y,t,rob,n,groups);
      }
      // ---- the countdown in gear teeth; the roof opens ----
      else if (t < ACT3[4]) {
        const u = t - ACT3[3], cu = ease(phase(u, 0, 5));
        const P = aim([lerp(-200, 0, cu), lerp(140, 80, cu), lerp(-1300, -1000, cu)], [0, lerp(560, 900, cu), 0], 0, { f });
        bay(b, c, P, X, Y, t, { roof: ease(phase(u, 1.2, 4.6)), pad: '#ffb070', gantry: ease(phase(u, 0.2, 2.2)) });
        rob = robotIn(P, frame, place, 0);
        thrust(c, rob, t, 0.25 * lightUp(u, 3.4, 5));
        // the countdown gear: its rim at the foot of the screen, one tooth (and number) clicking past each half second
        const R = X * 0.9, cx = 0, cy = Y + R * 0.72, tick = min(10, floor(u / 0.45)), ease2 = ease(frac(u / 0.45) < 0.25 ? frac(u / 0.45) / 0.25 : 1);
        const rot = -PI / 2 - (tick - 1 + ease2) * tau / 20;
        shadedGear(c, cx, cy, R, 20, rot - tau / 40, ['#2a1e10', '#8a6a2a', '#ffe0a0'], { spokes: 6, a: 0.92 });
        for (let i = 0; i < 20; i++) { const an = rot + i * tau / 20, num = 10 - i; if (num < 0) continue; const p = [cx + cos(an) * R * 0.86, cy + sin(an) * R * 0.86]; if (p[1] > Y + 20) continue; c.save(); c.translate(p[0], p[1]); c.rotate(an + PI / 2); label(c, 0, 14, String(num), num === 10 - tick ? 52 : 36, num === 10 - tick ? white : rgba(goldH, 0.6)); c.restore(); }
      }
      // ---- the launch: out through the roof, past the towers and up through the clouds ----
      else if (t < ACT3[5]) {
        const u = t - ACT3[4], lift = 1800 * ramp(u, 0.4, 3) / 3.6, camY = lerp(60, lift * 0.85, rise(u, 2.2, 5)), roll = 0.06 * sin(u * 0.7);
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
        place(frame, 0, 0, 0.01, 0, 0);
        if (camY >= 2200) robJ = drawClimber();
        if (robJ) feetThrust(c, robJ.joints, P.f * 4.7 * 18 / max(200, robJ.depth), t, lightUp(u, 0, 0.6));
        booster(c,robJ?.joints,t,gate(u,0.64,2.38,6.9,8));
        // smoke rolling out from the pad, and cloud layers passing down past the camera
        if (u < 4.5) for (let i = 0; i < 26; i++) { const an = noise(i + 1703) * tau, rr = (200 + 700 * noise(i + 1700)) * (0.3 + u * 0.35), q = P.proj([cos(an) * rr, 40 + 160 * noise(i + 1701) + u * 30, sin(an) * rr * 0.6]); if (q) { const sc2 = P.f / q[2], a2 = 0.5 * (1 - phase(u, 2.5, 4.5)); glow(c, q[0], q[1], (160 + 110 * u) * sc2, i % 3 ? '#d8d0d8' : '#ffd8b0', a2); glow(c, q[0] - 30 * sc2, q[1] - 30 * sc2, (90 + 60 * u) * sc2, white, a2 * 0.4); } }
        if (u > 0.3 && u < 3) { const q = P.proj([0, 20, 0]); if (q) for (const sd of [-1, 1]) sparks(c, q[0] + sd * P.f * 300 / q[2], q[1], u, 40, 16, 2600 + sd, P.f / q[2] * 1.4, '#ffc070', 1 - phase(u, 1.5, 3), { dir: -PI / 2 + sd * 0.9, spread: 1.4 }); }
        cloudBreak(c,X,Y,t,u);
        b.restore(); c.restore();
      }
      // ---- through a gear gate into the sky of worlds ----
      else if (t < ACT3[6]) {
        const u = t - ACT3[5], fly = ease(phase(u, 0, 7));
        multiverse(b, X, Y, t, [u * 30, -u * 10], '#2a2a5a');
        // the sealed worlds drift past, nearer and nearer
        const order = FIELD.map((g, i) => i).sort((p, q) => FIELD[q].z - FIELD[p].z);
        for (const i of order) {
          const g = FIELD[i], z = g.z - fly * 3.2 + (g.z < fly * 3.2 + 0.3 ? 4 : 0);
          if (z < 0.25) continue;
          const x = g.x / z, y = g.y / z, R = g.R / z;
          if (abs(x) > X + R || abs(y) > Y + R) continue;
          worldGear(b, x, y, R, g.W, t * g.spin, t, { seal: 1, dim: 0.35, glowA: 0.2 });
        }
        // the gate itself: a ring gear the robot flies through
        const gz = lerp(2.6, 0.25, ease(phase(u, 0, 2.6)));
        if (gz > 0.26) { const R = 420 / gz; c.save(); c.beginPath(); c.rect(-X * 2, -Y * 2, X * 4, Y * 4); gearPath(c, 0, 0, R * 0.8, 30, t * 0.4, 0.1); c.clip('evenodd'); shadedGear(c, 0, 0, R, 36, -t * 0.3, BRASS, { spokes: 0, glowA: 0.3 }); c.restore(); }
        const pass=gate(u,2.1,4.8,5.35,7);
        const rz=lerp(0.91,0.44,fly)+0.44*pass,ry=73*cos(u*1.46);
        const bankX=min(X*0.43,245)*sin(u*1.33)*sin(fly*PI);
        for(let j=0;j<5;j++){
          const tail=series(29,i=>[bankX+(j-2)*(23+4*i)+sin(i*0.25+t*2)*i*2,ry+117+i*19]);
          ribbon(b,tail,16,WHEEL[j],0.57*pass);
        }
        place(frame, 0, 0, 0.01, 0, 0);
        const sc = rz * 528 / 185, bank = 0.12 * sin(u * 0.9);
        c.save(); c.translate(bankX,0); c.rotate(bank*2.85);
        const fr = robotBody(c, flat(1400, ry + 92 * sc), { x: 0, y: 0, z: 0, yaw: 0.3 * sin(u * 0.5), scale: sc }, idle(FLY, t, 5, 0.6), t);
        if (fr) feetThrust(c, fr.joints, 20 * sc, t, 0.85);
        c.restore();
        add(c, () => { for (let i = 0; i < 60; i++) { const a = noise(i + 1900) * tau, d = frac(noise(i + 1901) + t * 0.4) * hypot(X, Y); line(c, [[cos(a) * d, sin(a) * d], [cos(a) * d * 1.08, sin(a) * d * 1.08]], rgba('#c8d8ff', 0.5 * d / hypot(X, Y)), 2); } });
      }
      // ---- the five below salute, ZENKAI! in their colours ----
      else if (t < ACT3[7]) {
        const u = t - ACT3[6];
        place(frame, 0, 0, 0.01, 0, 0);
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a2a6a', '#e08a7a', '#ffe0b0'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        add(b, () => { const pts = []; for (let i = 0; i <= 20; i++) pts.push([lerp(-X * 0.2, X * 0.5, i / 20), lerp(Y * 0.2, -Y * 1.1, i / 20) + 30 * sin(i * 0.6)]); ribbon(b, pts, 30, '#fff4e0', 0.5); });
        // the town at dusk below the trail: a far band in haze, then nearer blocks and gear towers, windows coming on
        for (const [L, n, top, col, wcol] of [[0, 18, 0.38, '#7a5a7a', 0.35], [1, 10, 0.58, '#4a3a56', 0.7]]) {
          const blds = []; b.beginPath();
          for (let i = 0; i < n; i++) { const bw = X * (L ? 0.2 : 0.12), bx = -X * 1.3 + i * X * (L ? 0.28 : 0.15) + 30 * noise(i + L * 50), h = Y * (L ? 0.15 + 0.25 * noise(i + 50) : 0.1 + 0.2 * noise(i + 60)); blds.push([bx, h, bw]); b.rect(bx, Y * top - h, bw, h + Y); }
          b.fillStyle = col; b.fill();
          b.beginPath(); for (const [bx, h, bw] of blds) for (let r = 0; r < floor(h / 20); r++) for (let k = 0; k < floor(bw / 16); k++) if (noise(bx * 0.02 + r * 5 + k * 3 + L) > 0.5) b.rect(bx + 5 + k * 16, Y * top - h + 8 + r * 20, L ? 8 : 5, L ? 10 : 6);
          b.fillStyle = rgba('#ffd890', lightUp(u, 0.2 + L * 0.4, 1.6 + L * 0.4) * wcol); b.fill();
          if (L) for (const [bx, h, bw] of blds.filter((_, i) => i % 3 === 1)) { b.fillStyle = '#3a2e48'; b.fillRect(bx + bw * 0.25, Y * top - h - Y * 0.18, bw * 0.5, Y * 0.18); shadedGear(b, bx + bw * 0.5, Y * top - h - Y * 0.18 - 14, 22, 10, t * 0.4, ['#2a2040', '#7a6a9a', '#c8b8e8'], { spokes: 0 }); }
        }
        // the cafe's own roof: its floor, a low wall at the edge with a rail, a water tank, air-con boxes and an aerial
        b.fillStyle = fade(b, 0, Y * 0.6, 0, Y, '#4a3a48', '#2a2030', '#120e16'); b.fillRect(-X * 1.8, Y * 0.6, X * 3.6, Y);
        b.fillStyle = fade(b, 0, Y * 0.56, 0, Y * 0.62, '#8a6a78', '#4a3a48'); b.fillRect(-X * 1.8, Y * 0.56, X * 3.6, Y * 0.06);
        b.fillStyle = rgba('#ffd0b0', 0.6); b.fillRect(-X * 1.8, Y * 0.56, X * 3.6, 2);
        line(b, [[-X * 1.8, Y * 0.5], [X * 1.8, Y * 0.5]], '#2a2030', 3); for (let x = -X * 1.4; x < X * 1.4; x += 70) line(b, [[x, Y * 0.5], [x, Y * 0.56]], '#2a2030', 2);
        b.fillStyle = '#2a2232'; b.fillRect(-X * 0.95, Y * 0.36, 120, 110); b.fillStyle = rgba('#8a7a98', 0.6); b.fillRect(-X * 0.95, Y * 0.36, 120, 6); for (const lx of [10, 100]) b.fillRect(-X * 0.95 + lx, Y * 0.46, 10, 40);
        for (const ax of [X * 0.72, X * 0.86]) { b.fillStyle = '#2e2636'; b.fillRect(ax, Y * 0.5, 90, 56); disc(b, ax + 45, Y * 0.5 + 28, 20, '#1e1826'); line(b, [[ax + 45 + 18 * cos(t * 8), Y * 0.5 + 28 + 18 * sin(t * 8)], [ax + 45 - 18 * cos(t * 8), Y * 0.5 + 28 - 18 * sin(t * 8)]], '#4a3e58', 4); }
        line(b, [[X * 0.6, Y * 0.56], [X * 0.6, Y * 0.05]], '#2a2030', 4); for (const ay of [0.12, 0.2, 0.28]) line(b, [[X * 0.6 - 40, Y * ay], [X * 0.6 + 40, Y * ay]], '#2a2030', 3);
        add(b, () => glow(b, X * 0.6, Y * 0.05, 14, '#ff5a4a', 0.5 + 0.3 * sin(t * 1.5)));
        for (let i = 0; i < 6; i++) { const bx = -X + frac(noise(i + 2700) + u * 0.06) * X * 2, by = -Y * (0.2 + 0.3 * noise(i + 2701)), w = 9, fl = sin(t * 7 + i) * 5; line(b, [[bx - w, by - fl], [bx, by], [bx + w, by - fl]], rgba('#2a2040', 0.8), 2); }
        const P = flat(1400, Y * 0.66);
        TEAM.forEach((T, i) => rim(b, (i - 2) * X * 0.26, Y * 0.36, 220, light(T.g, 0.3), 0.3));
        SUITS.forEach((fg, i) => { const sal = pop(phase(u, 0.4 + i * 0.12, 0.85 + i * 0.12)); fg.draw(c, P, { x: (i - 2) * X * 0.26, y: 0, z: 0, yaw: PI * 0.95, scale: 1.7 }, rig.blend(alive({ ...poses.stand, head: [-0.5, 0, 0] }, t, i * 4, 1), alive({ ...poses.stand, head: [-0.55, 0, 0], armR: [2.2, 0, -0.9], foreR: [2.2, 0, 0] }, t, i * 4, 0.6), sal), t); });
        const said = lightUp(u, 1.4, 2.2);
        if (said > 0) { const word = 'ZENKAI!'; c.save(); c.globalAlpha = said; for (let i = 0; i < word.length; i++) label(c, (i - 3) * 74, -Y * 0.52, word[i], 96, i < 5 ? (i === 0 ? '#ffffff' : WHEEL[i]) : '#ffffff'); c.restore(); }
      }
      // ---- the cafe: a jar of 42 sweets, the bird singing, and the blank gear's one glint ----
      else if (t < ACT3[8]) {
        const u = t - ACT3[7];
        place(frame, 0, 0, 0.01, 0, 0);
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#4a2a1a', '#8a5232', '#2a160c'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        for (let x = -X * 1.2; x < X * 1.2; x += 60) { b.fillStyle = rgba('#ffe8c8', 0.05); b.fillRect(x, -Y * 1.2, 30, Y * 2.4); }
        const wx = X * 0.78;
        b.fillStyle = fade(b, wx, -Y * 0.95, wx, -Y * 0.45, '#3a3a7a', '#c87a6a', '#ffb070'); b.fillRect(wx - 130, -Y * 0.95, 260, Y * 0.5);
        line(b, [[wx, -Y * 0.95], [wx, -Y * 0.45]], '#4a2a1a', 9); line(b, [[wx - 130, -Y * 0.7], [wx + 130, -Y * 0.7]], '#4a2a1a', 9);
        shafts(c, wx, -Y * 0.7, { angle: PI * 0.72, spread: 0.45, length: X * 1.6, n: 6, width: 220, col: '#ffc890', a: 0.22, t, seed: 14, motes: 50 });
        b.save(); b.globalAlpha *= 0.7;
        for (let row = 0; row < 3; row++) { const sy = -Y * 0.72 + row * 150; b.fillStyle = fade(b, 0, sy, 0, sy + 14, '#c8884a', '#8a5226', '#4a2a14'); b.fillRect(-X * 1.2, sy, X * 1.55, 14); for (let i = 0; i < 12; i++) jar(b, -X * 1.12 + i * X * 0.125, sy, 50, 80 + 14 * noise(i + row * 11), WHEEL[(i + row) % 5], i * 13 + row * 7 + 500, t); }
        b.restore();
        full(b, X, Y, rgba('#4a2a1a', 0.35));
        b.fillStyle = fade(b, 0, -Y * 0.3 + 46, 0, -Y * 0.3 + 60, '#c8884a', '#8a5226', '#4a2a14'); b.fillRect(X * 0.45, -Y * 0.3 + 46, X * 0.35, 14);
        for (const lx of [-X * 0.55, X * 0.15]) { line(b, [[lx, -Y * 1.2], [lx, -Y * 0.84]], '#2a1810', 2); poly(b, [[lx - 36, -Y * 0.78], [lx + 36, -Y * 0.78], [lx + 16, -Y * 0.86], [lx - 16, -Y * 0.86]], fade(b, lx, -Y * 0.86, lx, -Y * 0.78, '#ffe3a0', '#c8963a', '#5a3a10')); add(c, () => glow(c, lx, -Y * 0.74, 200, '#ffd28a', 0.4)); }
        add(b, () => glow(b, X * 0.4, -Y * 0.5, 600, '#ffb070', 0.4));
        const cy = Y * 0.42;
        b.fillStyle = '#f4ece0'; b.beginPath(); b.ellipse(X * 0.55, cy - 4, 34, 8, 0, 0, tau); b.fill(); b.fillRect(X * 0.55 - 24, cy - 44, 48, 40); b.beginPath(); b.arc(X * 0.55 + 28, cy - 26, 12, -PI / 2, PI / 2); b.lineWidth = 5; b.strokeStyle = '#f4ece0'; b.stroke();
        steam(c, X * 0.55, cy - 48, t, 0.5, 4, 77, '#fff4ea', 0.4, 0.1);
        b.fillStyle = fade(b, 0, cy, 0, Y, '#c88a5a', '#7a4422', '#3a1e0e'); b.fillRect(-X * 1.8, cy, X * 3.6, Y);
        // the jar, its 42 sweets in the five colours and gold
        const jw = 300, jh = 380, jx = -X * 0.1;
        c.save(); c.beginPath(); c.rect(jx - jw / 2, cy - jh, jw, jh); c.clip();
        c.fillStyle = rgba('#e8f4ff', 0.12); c.fillRect(jx - jw / 2, cy - jh, jw, jh);
        for (let i = 0; i < 42; i++) { const col = i === 41 ? GOLD : WHEEL[i % 5], row = floor(i / 7), px = jx - jw / 2 + 30 + (i % 7) * 40 + (row % 2) * 18, py = cy - 26 - row * 40; disc(c, px, py, 18, fade(c, px - 18, py - 18, px + 18, py + 18, light(col, 0.6), col, deep(col, 0.5))); disc(c, px - 6, py - 6, 5, rgba(white, 0.7)); }
        c.restore();
        c.lineWidth = 3; c.strokeStyle = rgba(white, 0.55); c.strokeRect(jx - jw / 2, cy - jh, jw, jh);
        line(c, [[jx - jw * 0.35, cy - jh * 0.92], [jx - jw * 0.35, cy - jh * 0.15]], rgba(white, 0.4), 6);
        c.fillStyle = fade(c, jx - jw / 2, 0, jx + jw / 2, 0, '#c8963a', '#ffe3a0', '#8a5a1a'); c.fillRect(jx - jw * 0.56, cy - jh - 24, jw * 1.12, 28);
        title(c,jx,cy-jh-63,'42',65);
        sweets(c,X,cy,t);
        for(const d of [-1,1])rect(c,jx+d*141,cy-jh+7,4,jh-17,'#ffffff77');
        bird(c, X * 0.32, cy - 40 - 20 * abs(sin(u * 3)) * gate(u, 0.6, 0.8, 2.6, 3), 1.8, t, { eye: 1, flip: true });
        for (let i = 0; i < 5; i++) { const k = phase(u, 0.8 + i * 0.5, 2.4 + i * 0.5); if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; label(c, X * 0.25 - k * 80, cy - 150 - k * 140, i % 2 ? '♪' : '♫', 40, WHEEL[i]); c.restore(); } }
        // the blank gear on the shelf behind: one glint, then nothing
        shadedGear(b, X * 0.62, -Y * 0.3, 46, 10, 0.2, ['#1a1c20', '#5a5e66', '#8a8e94'], { blank: true });
        const gl = gate(u, 2.6, 2.9, 3.0, 3.5);
        if (gl > 0) { add(c, () => { glow(c, X * 0.62 - 20, -Y * 0.3 - 24, 40, white, 0.8 * gl); line(c, [[X * 0.62 - 50, -Y * 0.3 - 24], [X * 0.62 + 10, -Y * 0.3 - 24]], rgba(white, gl), 2); line(c, [[X * 0.62 - 20, -Y * 0.3 - 54], [X * 0.62 - 20, -Y * 0.3 + 6]], rgba(white, gl), 2); }); }
      }
      // ---- the closing card: all 42 keys lit, LOG COMPLETE ----
      else if (t < ACT3[9]) {
        const u = t - ACT3[8];
        place(frame, 0, 0, 0.01, 0, 0);
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#0a0c14', '#14182a', '#0a0c14'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        add(b, () => glow(b, 0, 0, hypot(X, Y), GOLD, 0.18 * lightUp(u, 0.2, 2)));
        panels(c,X,Y,u);
      }
      // ---- the landing on the pad outside at dusk, fireworks behind; then the page's own robot takes over ----
      else {
        const u = t - ACT3[9];
        tell();
        b.fillStyle = fade(b, 0, -Y, 0, Y * 0.5, '#0b1030', '#2a2a64', '#a24f6e'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.fillStyle = fade(b, 0, Y * 0.1, 0, Y * 0.55, '#a24f6e', '#ffa45c', '#ffd9a0'); b.fillRect(-X * 1.8, Y * 0.1, X * 3.6, Y * 0.45);
        add(b, () => glow(b, X * 0.45, Y * 0.42, 420, '#ffb070', 0.6));
        for (let i = 0; i < 120; i++) disc(b, (noise(i + 2000) - 0.5) * X * 2.4, -Y + noise(i + 2001) * Y * 0.9, 0.5 + noise(i + 2002), rgba(white, 0.5 * noise(i + 2003)));
        fireworks(c, X, Y, t, ACT3[9] - 1, 64, 1 - rise(t, 61.5, 64));
        // skyline with machine towers, then the ground and pad
        // two searchlights from the town, crossing slowly over the pad (they build in, then keep their slow sweep)
        for (const sd of [-1, 1]) shafts(b, sd * X * 0.62, Y * 0.5, { angle: -PI / 2 + sd * (0.3 + 0.18 * sin(t * 0.32 + sd)), spread: 0.05, length: Y * 1.7, n: 2, width: X * 0.09, col: sd < 0 ? '#bfe0ff' : '#ffe0b0', a: 0.22 * rise(u, 0.6, 2.6), t, seed: 70 + sd, motes: 0 });
        const sky2 = [];
        for (let i = 0; i < 34; i++) { const bx = -X * 1.2 + i * X * 0.075, hh = Y * (0.08 + 0.14 * noise(i + 2100)) + (noise(i + 2101) > 0.82 ? Y * 0.22 : 0); sky2.push([bx, hh]); b.fillStyle = fade(b, 0, Y * 0.5 - hh, 0, Y * 0.5, '#3b2f5e', '#6a4a72'); b.fillRect(bx, Y * 0.5 - hh, X * 0.06, hh); b.fillStyle = rgba('#c8a0c8', 0.5); b.fillRect(bx, Y * 0.5 - hh, X * 0.06, 2); if (hh > Y * 0.25) shadedGear(b, bx + X * 0.03, Y * 0.5 - hh - 10, 16, 10, t * 0.3, ['#2a2040', '#4d3f70', '#8a7ab0'], { spokes: 0 }); }
        b.beginPath(); for (const [bx, hh] of sky2) for (let r = 0; r < floor(hh / 14); r++) for (let k = 0; k < 3; k++) if (noise(bx * 0.03 + r * 5 + k * 7) > 0.5) b.rect(bx + 4 + k * X * 0.018, Y * 0.5 - hh + 6 + r * 14, X * 0.009, 6);
        b.fillStyle = rgba('#ffd890', 0.7); b.fill();
        b.fillStyle = fade(b, 0, Y * 0.5, 0, Y, '#3a3350', '#252036', '#110e1a'); b.fillRect(-X * 1.8, Y * 0.5, X * 3.6, Y);
        // the pad's markings: spokes out from the centre and a dashed hazard ring
        b.save(); b.translate(0, Y * 0.78); b.scale(1, 0.15);
        for (let i = 0; i < 16; i++) { const an = i * tau / 16; line(b, [[cos(an) * 420 * min(1.2, Y / 360), sin(an) * 420 * min(1.2, Y / 360)], [cos(an) * 620 * min(1.2, Y / 360), sin(an) * 620 * min(1.2, Y / 360)]], rgba(i % 2 ? '#e3b23c' : '#4fe0c8', 0.35), 4 / 0.15); }
        b.restore();
        for (const sd of [-1, 1]) steam(b, sd * 520 * min(1.2, Y / 360), Y * 0.8, t, 1.1, 4, 80 + sd, '#d8d0e0', 0.25, sd * 0.2);
        const down = ease(phase(u, 0, 2.2)), z = min(1.2, Y / 360), gy = 0, ry = Y * 0.78 - (548 - 223) * z;
        const pad = [0, Y * 0.78];
        pool(b, pad[0], pad[1], 520 * z, 70 * z, '#4fe0c8', 0.35 + 0.3 * glowLim(down >= 1 ? 1 : 0, t));
        c.save(); c.translate(pad[0], pad[1]); c.scale(1, 0.15); ring(c, 0, 0, 380 * z, rgba('#4fe0c8', 0.6), 6 / 0.15); ring(c, 0, 0, 300 * z, rgba('#ffd27a', 0.45), 4 / 0.15); c.restore();
        void gy;
        // a ring gear rises behind the robot once it has landed, turning slowly, and stays
        const halo = ease(phase(u, 3.0, 5.0));
        if (halo > 0) { const hr = 300 * z, hy = ry - 40 * z + 40 * (1 - halo); add(b, () => glow(b, 0, hy, hr * 1.3, GOLD, 0.14 * halo)); b.save(); b.beginPath(); b.arc(0, hy, hr * 1.07, 0, tau); gearPath(b, 0, hy, hr, 40, t * 0.08, 0.05); b.fillStyle = fade(b, 0, hy - hr, 0, hy + hr, rgba(goldH, 0.55 * halo), rgba(GOLD, 0.4 * halo), rgba(goldD, 0.3 * halo)); b.fill('evenodd'); b.restore(); b.beginPath(); b.arc(0, hy, hr * 1.07, 0, tau); b.lineWidth = 2; b.strokeStyle = rgba(goldH, 0.6 * halo); b.stroke(); }
        // the full body comes down, lands on one knee, rises into the hero pose and holds it under the fireworks
        const sc = z * 482 / 185, swap = rise(t, 62.05, 62.96), bodyPose = track([[0, FLY, 1.6], [2.2, poses.kneel, 0.7], [3.4, HERO, 1.9], [5.6, poses.stand]], u);
        if (swap < 1) {
          b.save(); b.globalAlpha *= 1 - swap;
          const fr = robotBody(b, flat(1400, Y * 0.78), { x: 0, y: lerp(Y * 2.6, 0, down), z: 0, yaw: lerp(0.5, 0.15, rise(u, 2.2, 3.6)) * (1 - rise(u, 5, 5.6)), scale: sc }, bodyPose, t, { wings: 1-0.79*rise(u,3.68,5.64) });
          if (fr) feetThrust(c, fr.joints, 20 * sc, t, (1 - lightUp(u, 1.8, 2.4)) * (1 - swap));
          if (fr && fr.joints.head && u > 3.4) bloom(c, fr.joints.head[0], fr.joints.head[1], 20 * sc, '#7ff4ff', 0.5 * lightUp(u, 3.4, 4) * (1 - swap));
          b.restore();
        }
        // then the page's own robot takes over, and eases onto the HQ's robot
        const hand = rise(t, 62.9, 63.8);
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
        keyShow = rise(t, 58.6, 59.6) * (1 - rise(t, 62.5, 64)); keyAt = wide ? [-X + 180, -Y + 150] : [-X + 120, -Y + 130]; keyZ = 0.42;
        const fadeOut=rise(t,63.1,64);
        for(const ctx of [b,c]){
          ctx.save();ctx.globalCompositeOperation='destination-out';full(ctx,X,Y,rgba(ink,fadeOut));ctx.restore();
        }
      }
      // each part of the act keeps its own light: teal bay, gold rack, cool parts, amber countdown, night launch, violet
      // worlds, sunset roof, warm cafe, gold card, dusk landing
      const G3 = [['#5ff0d4', 0.1, 0.5], ['#e9b949', 0.1, 0.5], ['#ffe0a0', 0.1, 0.5], ['#bff4ff', 0.1, 0.5], ['#ffb070', 0.12, 0.45], ['#8a9aff', 0.14, 0.4],
        ['#c8a0ff', 0.14, 0.45], ['#ff9a7a', 0.16, 0.4], ['#ff9a50', 0.2, 0.45], ['#e9b949', 0.1, 0.45], ['#ff8a6a', 0.16, 0.4]];
      const gi = ACT3.filter(v => t >= v).length, g3 = G3[gi];
      grade(b, X, Y, g3[0], g3[1], g3[2]);
      // the key, where a shot shows it: the ZENKAI gauge full once the robot has launched
      place(key, keyAt[0], keyAt[1], keyZ, keyRot, keyShow);
      if (keyShow > 0) { gauge(c, keyAt, keyZ, t < ACT3[4] ? 4 : 4 + rise(t, ACT3[4], ACT3[4] + 2), t, keyShow); keyLight(c, keyAt, keyZ, t, [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], keyShow); }
      ambient(c, X, Y, t, t < ACT3[4] ? '#cfe8ff' : '#ffe8c8', 80, 2700, 0.35);
      if (t > ACT3[6] && t < ACT3[7]) confetti(c, X, Y, t, ACT3[6] + 1.6, 110);
      if (t > ACT3[8] && t < ACT3[9]) confetti(c, X, Y, t, ACT3[8] + 1.8, 90, 0.8);
      gearWipe(c, X, Y, t, [ACT3[1], ACT3[3], ACT3[5], ACT3[8]]);
      dips(c, X, Y, t, [ACT3[0], ACT3[2], ACT3[4], ACT3[6], ACT3[7], ACT3[9]]);
      if (t < 1.2) full(c, X, Y, rgba(night, 1 - rise(t, 0, 1.2)));
      void rob;
    })).finished;
    tell();
  }

  const flight = { duration: 50000, wake: false, trail, land };
  themes.zenkaiger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
