// Maskman (1987) — The Power Within. The last strike lands in silence.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff';
  const tau = Math.PI * 2;
  const phase = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const ease = u => u * u * (3 - 2 * u);
  const rise = (t, a, b) => ease(phase(t, a, b));
  const gate = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const noise = i => {
    const n = Math.sin(i * 52.871 + 37) * 64783.91;
    return n - Math.floor(n);
  };
  const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const shift = (x, y) => 'translate(' + x + ' ' + y + ')';
  const polar = (x, y, a, r) => [x + r * Math.cos(a), y + r * Math.sin(a)];

  // The SVG stage sits between the two canvas planes. A single Web Animation
  // clock controls both planes, including pause, speed changes and cleanup.
  let current;
  function stageLayers() {
    current?.stop();
    const page = pageLayer(), w = innerWidth, h = innerHeight, unit = Math.min(w, h);
    function plane() {
      const host = svgEl('foreignObject', { width: w, height: h }, page);
      const canvas = document.createElement('canvas');
      const dpr = Math.min(root.devicePixelRatio || 1, 1.6, 1850 / Math.max(w, h));
      canvas.width = Math.ceil(w * dpr); canvas.height = Math.ceil(h * dpr);
      canvas.style.cssText = 'width:100%;height:100%;display:block';
      host.appendChild(canvas);
      const c = canvas.getContext('2d');
      if (c) {
        c.scale(canvas.width / w, canvas.height / h);
        c.lineCap = c.lineJoin = 'round';
      }
      return { host, c };
    }
    const { host, c: back } = plane();
    function vector(content, x, y, width, height) {
      const g = svgEl('g', {}, page);
      if (!content) return g;
      g.innerHTML = content;
      for (const [name, value] of Object.entries({ x, y, width, height, overflow: 'visible' }))
        g.firstElementChild.setAttribute(name, value);
      return g;
    }
    function play(duration, draw, release) {
      const { c: front } = plane();
      const clock = host.animate([{ opacity: 1 }, { opacity: 1 }], { duration, fill: 'both' });
      let raf, last = -1, done = false;
      function frame() {
        if (!host.isConnected || clock.playState === 'idle') return stop();
        const t = clock.currentTime || 0;
        if (t !== last && back && front) {
          last = t;
          for (const c of [back, front]) { c.clearRect(0, 0, w, h); c.save(); }
          draw(back, front, t / 1000);
          back.restore(); front.restore();
        }
        if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
      }
      function stop() {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        clock.cancel();
        page.remove();
        release?.();
        if (current === job) current = null;
      }
      const job = { stop, finished: clock.finished.catch(() => {}).finally(stop) };
      current = job;
      frame();
      return job;
    }
    return { w, h, unit, vector, play };
  }

  function line(c, pts, colour, width = 1) {
    c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function poly(c, pts, fill, edge, width = 1) {
    c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.closePath(); c.fillStyle = fill; c.fill();
    if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
  }
  function disc(c, x, y, r, colour) {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = colour; c.fill();
  }
  function fade(c, x, y, a, b, ...colours) {
    const g = c.createLinearGradient(x, y, a, b);
    colours.forEach((v, j) => g.addColorStop(j / (colours.length - 1), v));
    return g;
  }
  const lamps = new Map();
  function glow(c, x, y, r, colour, strength = 1) {
    if (r <= 0 || strength <= 0) return;
    if (!lamps.has(colour)) {
      const pic = document.createElement('canvas');
      pic.width = pic.height = 96;
      const ctx = pic.getContext('2d'), g = ctx.createRadialGradient(48,48,0,48,48,48);
      [colour, colour + '75', colour + '24', colour + '00'].forEach((v,i) => g.addColorStop([0,0.2,0.52,1][i],v));
      ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96); lamps.set(colour,pic);
    }
    const alpha = c.globalAlpha;
    c.globalAlpha *= strength;
    c.drawImage(lamps.get(colour), x-r, y-r, 2*r, 2*r);
    c.globalAlpha = alpha;
  }
  function star(c, x, y, r, colour) {
    glow(c,x,y,r*1.6,colour,0.82);
    poly(c, [[x-r,y],[x-r*0.1,y-r*0.1],[x,y-r*1.4],[x+r*0.1,y-r*0.1],
      [x+r,y],[x+r*0.1,y+r*0.1],[x,y+r*1.4],[x-r*0.1,y+r*0.1]],white);
  }

  const sides = [-1,1], ink='#100f25', jade='#83f5db', rose='#ff89ab';
  const {sin,cos,PI,abs}=Math;
  const frac=n=>n-Math.floor(n);
  const path=(c,d,fill,stroke,width=2)=>{
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  };
  const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  function pose(c,x,y,s=1,a=0) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s);
  }
  // All blocking uses the short side. The camera can pan past either edge.
  function theatre() {
    const {w,h,unit,vector,play}=stageLayers(), k=unit/1000;
    const X=w/2/k,Y=h/2/k;
    function place(el,x,y,z,a=0,opacity=1){
      el.setAttribute('opacity',opacity);
      el.setAttribute('transform',shift(w/2+k*x,h/2+k*y)+' rotate('+a*180/PI+') scale('+z*k+')');
    }
    function shoot(ms,draw,end) {
      return play(ms,(b,c,t)=>{
        for(const ctx of [b,c]){ctx.translate(w/2,h/2);ctx.scale(k,k);}
        draw(b,c,t);
      },end);
    }
    return {X,Y,k,place,vector,shoot};
  }
  function ring(c,x,y,r,col,width=3){
    c.beginPath(); c.arc(x,y,r,0,tau);c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }

  const team=['#ff544e','#b2a0eb','#5ac8ff',gold,rose];
  function oval(c,x,y,w,h,col){
    pose(c,x,y);c.scale(w,h);disc(c,0,0,1,col);c.restore();
  }
  function lotus(c,x,y,r,q,t){
    pose(c,x,y,r);
    for(let i=-2;i<=2;i++){
      pose(c,0,0,1,i*(0.16+q*0.47)+0.035*sin(t+i));
      path(c,'M0 0 Q-44 -39 0 -103 Q43 -35 0 0Z',fade(c,0,-100,0,0,white,rose,'#782149'),gold,1.8);
      path(c,'M0 -5 Q-10 -42 0 -83 Q12 -41 0 -5Z',gold);
      c.restore();
    }
    glow(c,0,-12,67,gold);c.restore();
  }
  function drop(c,x,y,r){
    if(r<=0)return;
    pose(c,x,y,r);
    path(c,'M0 -1.8 C-0.15 -1 -1 -0.35 -1 0 A1 1 0 1 0 1 0 C1 -0.35 0.15 -1 0 -1.8Z',
      fade(c,0,-1.3,0,1,'#defffed9','#4986919a','#162843cf',jade),white,0.04);
    oval(c,-0.42,-0.25,0.13,0.22,white);c.restore();
  }
  function ripple(c,x,y,t,size,col=jade){
    if(t<0||t>4)return;
    pose(c,x,y,size);c.scale(1,0.19);
    for(let i=0;i<4;i++){
      const q=phase(t,i*0.16,3+i*0.17);
      if(q>0&&q<1){
        c.globalAlpha*=1-q;
        ring(c,0,0,428*Math.sqrt(q),col,6-5*q);
      }
    }
    c.restore();
  }
  function spray(c,x,y,t,size,col=jade){
    if(t<0||t>2.5)return;
    pose(c,x,y,size);c.globalAlpha*=1-rise(t,1,2.4);
    for(let i=0;i<62;i++){
      const dx=(noise(i)-0.5)*573,dy=-noise(i+68)*552;
      const h=dy*t+242*t*t;
      if(h<9){
        const p=[dx*t,h];
        line(c,[p,[p[0]-dx*0.043,h-0.043*(dy+484*t)]],col,1+noise(i)*4);
        disc(c,...p,2+noise(i+7)*3,white);
      }
    }
    c.restore();
  }
  // Tapered, broken ink strokes follow the arc of a limb.
  function brush(c,x,y,r,a,sweep,f,col){
    if(!f)return;
    pose(c,x,y,1,a);
    for(let i=0;i<13;i++){
      const pts=[], width=i===0?21:1+noise(i)*3;
      for(let j=0;j<=35;j++){
        const q=j/35, v=sweep*q*f;
        const rad=r+sin(q*PI)*(i===0?0:(noise(i)-0.5)*66);
        pts.push(polar(0,0,v,rad));
      }
      line(c,pts,i===0?col+'78':i%2?col:white,width);
    }
    star(c,...polar(0,0,sweep*f,r),31,col);c.restore();
  }
  // Local coordinates for the two wrists, two ankles and torso lean.
  const guard=[-52,-88,68,-59,-79,126,86,126,0];
  const palm=[-22,-32,164,-88,-110,113,94,113,30];
  const kick=[-98,-63,26,-96,-32,141,163,-51,-33];
  const low=[-99,-20,108,46,-121,73,90,73,26];
  const seat=[-67,8,67,8,52,43,-52,43,0];
  const prayer=[-9,-80,9,-80,-43,143,43,143,0];
  const blend=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f));
  function fighter(c,x,y,s,t,form,col=gold,alpha=1,open=0){
    if(alpha<=0)return;
    pose(c,x,y,s);c.globalAlpha*=alpha;
    const lean=form[8], cloth='#14132a';
    // Analytic elbow and knee bends keep both ends attached during the kata.
    function limb(a,b,length,bend,r){
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy));
      const depth=bend*Math.sqrt(Math.max(0,length*length-d*d/4));
      const joint=[(a[0]+b[0])/2-dy*depth/d,(a[1]+b[1])/2+dx*depth/d];
      for(const [p,q,w] of [[a,joint,r],[joint,b,r*0.77]]){
        pose(c,...p,1,Math.atan2(q[1]-p[1],q[0]-p[0]));
        const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
        poly(c,[[-5,-w],[l*0.7,-w*1.16],[l+3,-w*0.6],[l+3,w*0.59],[l*0.6,w],[-4,w]],cloth,col,2);
        poly(c,[[0,-w],[l*0.64,-w],[l*0.32,-w*0.37],[l*0.79,0]],'#38304a');
        line(c,[[l-9,-w*0.74],[l-9,w*0.65]],col,3);c.restore();
      }
    }
    const crossed=form[4]>0;
    for(const side of sides){
      const i=side<0?4:6,p=[form[i],form[i+1]];
      limb([side*16,0],p,82,crossed?side:-side,24);
      pose(c,...p,1,p[1]<0?-0.92:0);
      path(c,'M-10 -8 L11 -12 L28 2 L26 10 L-12 10Z',ink,col);c.restore();
    }
    for(let j=0;j<2;j++){
      const pts=Array.from({length:16},(_,i)=>[-i*9,i*(0.29+j*1.3)+i*1.13*sin(i*0.43-t*6+j)]);
      line(c,pts,j?col:'#d93656',j?6:12);
    }
    pose(c,lean,-104,1,lean/103);
    path(c,'M-20 7 L-27 -18 Q-26 -47 -1 -45 L18 -36 L22 -18 L29 -9 L21 -8 L18 7 L5 11 L4 33 L-18 28Z',ink,col);
    disc(c,-23,-39,13,ink);line(c,[[-24,-25],[21,-23]],col,6);
    line(c,[[9,-15],[19,-17]],white,2);
    c.restore();
    poly(c,[[lean-36,-82],[lean-5,-93],[lean+35,-78],[27,-14],[40,17],[-42,17],[-29,-12]],cloth,col,3);
    line(c,[[lean-23,-84],[lean+8,-46],[lean+24,-79]],col,4);
    line(c,[[-28,-7],[30,-6]],'#d93656',10);
    for(const side of sides){
      const i=side<0?0:2,p=[form[i],form[i+1]];
      limb([lean+side*26,-71],p,60,side,15);
      disc(c,...p,11,col);
      if(open>0){
        for(let j=0;j<4;j++)line(c,[[p[0]-7+j*5,p[1]],[p[0]+j*5-8,p[1]-open*(24-abs(j-1)*3)]],col,4.4);
        line(c,[p,[p[0]-15*open,p[1]-10*open]],col,5);
      }
    }
    c.restore();
  }
  function temple(c,x,y,s){
    pose(c,x,y,s);
    for(let i=0;i<3;i++){
      pose(c,0,-i*85,1-0.18*i);
      box(c,-108,-83,216,90,ink);
      for(let j=-4;j<=4;j++){
        box(c,j*22-6,-54,12,36,gold);
        box(c,j*22-6,-36,12,4,ink);
      }
      path(c,'M-191 -102 Q-111 -64 0 -152 Q106 -63 191 -102 L142 -62 H-142Z',ink,'#9ee1ce',3);
      for(let j=-6;j<=6;j++)line(c,[[j*12,-118+abs(j)*8],[j*21,-70]],'#61827f',2);
      c.restore();
    }
    line(c,[[0,-247],[0,-339]],gold,4);
    disc(c,0,-319,8,gold);c.restore();
  }
  function court(c,X,Y,t,floor){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,floor,'#070f27','#1c495e','#ff9c81','#ffd89e'));
    glow(c,-115,-139,406,rose,0.77);
    disc(c,-115,-139,188,'#ffedc7');
    for(let i=0;i<18;i++){
      const x=frac(noise(i)+t*0.013)*2*X-X,y=noise(i+1)*461-438;
      poly(c,[[x-329,y],[x,y-17],[x+118,y],[x-38,y+5]],'#f7d3c44f');
    }
    for(let n=0;n<3;n++){
      const pts=[[-X,floor]];
      for(let i=-Math.ceil(X/37);i<=X/37+1;i++){
        const h=167+99*cos(i*0.38+n*4)+61*noise(i+10*n)+0.29*abs(i*37);
        pts.push([i*37,floor-h*(1.12-n*0.21)]);
      }
      poly(c,[...pts,[X,floor]],['#744761','#3d3b55','#16283a'][n]);
    }
    for(const s of sides){
      const x=s*394;
      pose(c,x,floor);c.scale(s,1);
      for(let j=0;j<16;j++){
        const dx=100+j*39,h=103+138*noise(j+9);
        for(let n=0;n<6;n++){
          const spread=13+10*n,y=-h+n*h/7;
          poly(c,[[dx,y],[dx-spread,y+43],[dx+spread,y+43]],ink);
          line(c,[[dx,y],[dx-spread,y+43]],'#406077',1.6);
        }
      }
      path(c,'M-151 0 L-98 -47 H88 L163 -17 L223 0Z',ink,'#426076',2);
      for(let j=0;j<6;j++){
        box(c,-111+j*3,-9-j*8,201-6*j,3,'#56788a');
        box(c,-57-j*5,-42+j*7,66+j*10,4,'#9a8896');
      }
      c.restore();
      temple(c,x,floor-46,0.52);
    }
    box(c,-X,floor,X*2,Y-floor,fade(c,0,floor,0,Y,'#568188','#153049','#080f24'));
    for(let j=0;j<117;j++){
      const y=noise(j)*Math.max(0,Y-floor);
      const x=(noise(j+9)-0.5)*X*2+21*sin(t*2+j);
      line(c,[[x,y+floor],[x+noise(j+17)*116,y+floor]],abs(x+115)<131?'#ffcc9aab':'#b0ffff55',1+noise(j)*3);
    }
    for(const s of sides){
      for(let j=0;j<21;j++){
        const x=394*s+sin(2*t+j)*9;
        const y=floor+10+6*j;
        box(c,x-63+j*2,y,126-j*4,5,'#0f1c3490');
        if(j%5<2)box(c,x-28+sin(j)*8,y,51-j,2,'#ffc57868');
      }
    }
    line(c,[[-X,floor],[X,floor]],jade,2);
  }

  function rocks(c,x,y,t,r){
    if(t<0||t>3)return;
    pose(c,x,y,r);c.globalAlpha*=1-rise(t,1.6,3);
    for(let i=0;i<48;i++){
      const p=polar(0,235*t*t,i*2.4,(80+noise(i)*350)*t);
      pose(c,...p,0.25+noise(i+49),i+t*7);
      poly(c,[[-16,-8],[3,-16],[19,1],[7,13],[-12,8]],'#382637',gold,1.2);
      poly(c,[[-16,-8],[3,-16],[19,1],[-3,2]],'#bb7b62');c.restore();
    }
    c.restore();
  }
  function chains(c,X,Y,t,target){
    for(let i=0;i<5;i++){
      const q=rise(t,18+i*0.94,19.8+i*0.94),snap=t-37.6;
      if(!q||snap>2.8)continue;
      const a=i*2.4+0.8, start=polar(...target,a,87);
      const end=[(i%2?1:-1)*(X+107),Y+71-i*91];
      const len=Math.hypot(end[0]-start[0],end[1]-start[1]);
      for(let j=0;j<len/26;j++){
        const v=j*26/len;
        const p=mix(start,end,v);
        p[1]+=sin(v*PI)*(33+7*sin(t*6+i));
        if(v<1-q)continue;
        const fall=Math.max(0,snap-0.64*v);
        const [x,y]=polar(p[0],p[1]+450*fall*fall,noise(j+i)*tau,fall*(149+noise(i+j)*377));
        pose(c,x,y,1,Math.atan2(end[1]-start[1],end[0]-start[0])+fall*7);
        c.scale(1,j%2?0.43:1);
        for(const [w,col] of [[11,ink],[6,'#938695'],[2,snap>0?gold:'#e4d2c1']]){
          c.beginPath();c.ellipse(0,0,19,10,0,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
        }
        c.restore();
      }
      if(snap>0)star(c,...start,69*(1-rise(snap,0,0.49)),gold);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*132/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('maskman','after'),-120,-132,240,545);
    await shoot(44000,(b,c,t)=>{
      const enter=rise(t,0,2.7), floor=214;
      b.globalAlpha=enter;
      court(b,X,Y,t,floor);
      if(t<3.8)drop(c,0,lerp(-Y-30,floor,phase(t,0.4,3.8)**2),16);
      ripple(c,0,floor,t-3.8,1.8);
      spray(c,0,floor,t-3.8,0.29);
      const appear=rise(t,4,6.6),float=gate(t,23.4,28.6,34.4,37);
      const reach=rise(t,34.5,37.6),exit=rise(t,39,43);
      const [kx,ky]=mix(start,[149-149*exit,-153+13*sin(t*1.6)-28*float],enter);
      const twist=rise(t,37.6,39.2);
      place(key,kx,ky,lerp(rect.width/240/k,0.83,enter)+0.44*exit,twist*PI/2,1-exit);
      glow(b,kx,ky,174,rose,appear);
      chains(c,X,Y,t,[kx,ky]);
      let form=blend(prayer,guard,rise(t,6,8));
      for(const [at,target] of [[9,palm],[12,kick],[15,low],[17.7,palm]]){
        const q=t-at;
        form=blend(form,target,gate(q,-0.43,0,0.36,1.32));
        if(q>-0.35&&q<1.2){
          const f=rise(q,-0.35,0.21);
          c.save();c.globalAlpha*=1-rise(q,0.21,1.2);
          brush(c,-166,72,179,target===low?0.31:1.52,-2.4,f,target===kick?rose:jade);
          c.restore();
        }
        if(target===palm){
          ripple(c,15,floor,q,1.4,gold);
          if(q>0&&q<1.3){
            pose(c,18,0);c.scale(0.25,1);
            c.globalAlpha*=1-rise(q,0.1,1.3);ring(c,q*565,0,213*q,white,4);c.restore();
          }
        }
      }
      spray(c,27,floor,t-12,1.55);ripple(c,27,floor,t-12,2.6);
      spray(c,-44,floor,t-15,1.1);
      if(t>15&&t<17.7){
        const q=rise(t,15,16.7);
        for(let j=0;j<5;j++)box(b,-49,213-43*j,125,40*q,fade(b,-49,0,76,0,'#8e6b74',ink));
      }
      rocks(c,24,18,t-17.7,1.32);
      form=blend(form,seat,gate(t,21,24.7,34,36.4));
      form=blend(form,palm,rise(t,36.96,37.6));
      const x=lerp(-169,kx-164,reach),y=lerp(floor-form[5]-10-166*float,ky+88,reach);
      // Broken reflection below the waterline follows each grounded strike.
      if(appear&&!exit){
        c.save();c.beginPath();c.rect(-X,floor,X*2,Y-floor);c.clip();
        c.translate(0,1.69*floor);c.scale(1,-0.69);
        fighter(c,x,y,1,t,form,gold,0.27*appear,0.9);c.restore();
      }
      if(float){
        lotus(b,x,y+70,1.68*float,1,t);
        for(let i=0;i<37;i++){
          const p=polar(x,y,t*0.52+i*2.4,179+noise(i)*106);
          const h=lerp(floor,p[1],float);
          glow(b,p[0],h,18,team[i%5],float);disc(b,p[0],h,4*float,white);
        }
        for(let i=0;i<5;i++){
          b.save();b.globalAlpha*=float;
          brush(b,x,y,205+i*12,i*tau/5+t*1.2,1.1,1,team[i]);
          b.restore();
        }
      }
      fighter(c,x,y,1,t,form,gold,appear*(1-exit),0.9);
      if(t>37.6){
        const q=t-37.6;
        for(let j=0;j<5;j++){
          const r=phase(q,j*0.11,2.35+j*0.11);
          b.save();b.globalAlpha*=1-r;
          ring(b,kx,ky,1156*r,team[j],21*(1-r)+1);b.restore();
        }
        star(c,kx,ky,274*(1-rise(q,0,1.6)),gold);
        spray(c,121,floor,q,2.32);
        ripple(c,121,floor,q,3.24);
      }
      if(t>40){
        const r=rise(t,40,43.7);
        for(let j=0;j<19;j++)box(c,-X+2*X*j/19,Y,2*X/19+2,-2*Y*Math.min(1,r*(1+noise(j)*0.42)),ink);
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:ink},veil);
      veil.animate([{opacity:1},{opacity:1,offset:0.57},{opacity:0}],{duration:950}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }
  function hands({vector,place}){
    const halves=sides.map(s=>{
      const g=vector(root.SentaiRobot.render([8],{cradle:false}),-25,-25,50,50);
      const svg=g.firstElementChild;
      svg.setAttribute('viewBox',(175+s*88)+' 293 50 50');
      svg.setAttribute('overflow','hidden');
      return g;
    });
    return (s,...args)=>place(halves[s<0?0:1],...args);
  }
  // The depth coordinate moves the aqueducts, bridges and hanging roofs at
  // different speeds. All distances are relative to the two falling hands.
  function abyss(c,X,Y,t,depth){
    box(c,-X,-Y,2*X,2*Y,fade(c,-X,0,X,0,'#060d1d','#135265','#302454','#060d1d'));
    glow(c,0,148,646,jade,0.23);
    for(const s of sides){
      const x=s*315;
      for(let i=0;i<36;i++){
        const px=x+s*(i*8+13*sin(t+i));
        const y=2*Y*(frac(noise(i)+t*0.6-depth/4000)-0.5);
        line(c,[[px,y],[px,y+302]],i%2?'#94ffff47':'#42abbe68',3+i%4);
      }
      for(let j=0;j<4;j++){
        const y=frac(j/4-depth/3880+s*0.21)*(2*Y+1520)-Y-760;
        pose(c,x+64*s,y,0.86);c.scale(s,j%2?-1:1);
        temple(c,0,0,0.96);
        path(c,'M-210 -9 H1100 V852 L73 372 L-21 285 L-73 341 L-119 62Z',ink,'#458283',2);
        for(let i=0;i<11;i++){
          const dx=-143+i*27;
          poly(c,[[dx,0],[dx+24,0],[dx+47,76+noise(i+j)*184]],i%2?'#224259':'#17273b');
        }
        c.restore();
      }
    }
    for(let i=0;i<3;i++){
      const y=frac(i/3-depth/2770)*(2*Y+780)-Y-380;
      for(const rail of [-95,0]){
        const pts=[];
        for(let j=-18;j<=18;j++){
          const x=j*X/18,d=y+rail-111*(j/18)**2;
          pts.push([x,d]);
          if(!rail){
            line(c,[[x,d-95],[x,d]],ink,4);
            box(c,x-29,d-7,57,22,'#472638');
          }
        }
        line(c,pts,rail?gold:ink,rail?3:12);
      }
    }
    for(let i=0;i<78;i++){
      const x=(noise(i)-0.5)*2*X,y=frac(noise(i+8)-depth/1237)*2*Y-Y;
      line(c,[[x,y],[x+1,y+34]],'#e9ffff81',1.5);
    }
  }
  // Segments of the gatekeeper separate along the pressure-point fractures.
  function guardian(c,t,f){
    if(!f)return;
    pose(c,0,0,f);c.globalAlpha*=f;
    const crack=rise(t,38.7,41.6);
    function stone(i,x,y,draw){
      const q=Math.max(0,t-41.5-noise(i)*1.55);
      pose(c,x+q*(noise(i+8)-0.5)*445,y+322*q*q,1,q*(noise(i)-0.5)*4);
      draw();c.restore();
    }
    const basalt=fade(c,-157,-112,134,104,'#557588','#28364a','#151a32','#396370');
    for(const s of sides){
      stone(4+s,0,0,()=>{
        c.scale(s,1);
        path(c,'M0 -128 L117 -143 L215 -83 L147 155 L74 283 H0Z',basalt,jade);
        for(let j=0;j<6;j++){
          const offset=j*37;
          poly(c,[[3,offset],[116,offset-36],[100,offset-6],[13,offset+24]],'#202339','#638290');
        }
      });
      for(let j=0;j<4;j++)stone(10+j*3+s,237*s,-78+j*81,()=>{
        c.scale(s,1);
        path(c,'M-81 -42 L80 -14 L126 70 L-65 42Z',basalt,'#bcbe9e',3);
        path(c,'M-62 -23 L67 -4 L81 19 L-55 1Z','#121c31');
        line(c,[[-43,-11],[50,3]],gold,4);
      });
      stone(25+s,203*s,209,()=>{
        c.scale(s,1);
        for(let j=0;j<4;j++){
          const x=j*35-62;
          box(c,x,-80,32,131,basalt);
          box(c,x+3,-78,27,6,gold);
        }
        path(c,'M-94 -82 L-28 -63 L-6 -8 L-48 54 L-84 45Z',basalt,jade);
      });
    }
    stone(0,0,-229,()=>{
      path(c,'M-96 -53 L-67 -124 L0 -162 L67 -124 L96 -53 L66 71 L0 112 L-66 71Z',basalt,jade,4);
      for(const s of sides){
        pose(c,0,0);c.scale(s,1);
        path(c,'M5 -44 L135 -117 L100 -45 L28 5Z',ink,gold,3);
        line(c,[[23,-24],[83,-52]],rose,7);
        glow(c,46,-36,68,rose,gate(t,28,31,39,42));
        path(c,'M21 5 L82 -16 L65 41 L27 62Z','#537080',ink);
        c.restore();
      }
      lotus(c,0,-53,0.64,1,t);
    });
    if(t>=35.85&&t<41.7){
      const through=gate(t,35.85,36.3,41,41.7);
      glow(c,0,-47,170,rose,through);
      disc(c,0,-47,67*through,ink);
      ring(c,0,-47,68*through,gold,3);
    }
    if(t<42.8){
      const bud=1-rise(t,35.85,36.3);
      if(bud){
        disc(c,0,-47,76*bud,ink);ring(c,0,-47,68*bud,gold,5);
        lotus(c,0,-16,0.71*bud,1,t);
      }
      for(let i=0;i<12;i++){
        const points=[[0,-47]];
        for(let j=1;j<=8;j++)points.push(polar(0,-47,i*2.4+noise(i+j)*0.29,j*41*crack));
        if(crack)line(c,points,i%2?gold:white,crack*4);
      }
      glow(c,0,-47,312,gold,crack);
    }
    c.restore();
  }
  const hits=[7,10.6,13.8,16.7,19.3,21.5,23.35,24.92,26.3];
  function route(t){
    const n=hits.filter(mark=>mark<=t).length;
    const q=phase(t,hits[n-1]||1,hits[n]||29.4);
    const side=n%2?1:-1;
    const x=side*(2*q-1)*176;
    return [x,65-178*sin(q*PI)];
  }
  function travel(t,s){
    const [x,y]=route(t);
    const pull=rise(t,26.3,31),drive=rise(t,34.8,35.85);
    const pass=rise(t,36,39.5),leave=rise(t,43.9,48.7);
    const dx=lerp(x+s*45,s*(224-199*drive+96*pass),pull);
    const dy=lerp(y+s*23,105-152*drive+pass*236,pull);
    return [dx,dy+leave*233+16*sin(t*2.7+s)*(1-pull)];
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,hand=hands(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const descent=rise(t,0,4)*804+phase(t,0,31)*10021+rise(t,43,49)*2047;
      abyss(b,X,Y,t,descent);
      const loom=gate(t,26.8,31,45,47);
      guardian(b,t,loom);
      hits.forEach((mark,i)=>{
        const q=t-mark;
        if(q < -2.7||q>2.4)return;
        const side=i%2?1:-1,attack=i%3===1?kick:palm;
        const wind=gate(q,-0.39,0,0.13,0.69);
        const form=blend(guard,attack,wind);
        const fx=176+0.9*(attack===kick?attack[6]:attack[2]),fy=65-0.9*(attack===kick?attack[7]:attack[3]);
        const arc=1-gate(q,-1.7,-0.45,0.49,1.82);
        pose(c,side*(fx+arc*(X+88)),fy-201*arc);c.scale(-side,1);
        fighter(c,0,0,0.9,t,form,team[i%5],1,wind);
        if(q>-0.41&&q<0.7){
          c.save();c.globalAlpha*=1-rise(q,0.09,0.7);
          brush(c,0,0,162,1.32,-2.14,rise(q,-0.41,0.04),team[i%5]);
          c.restore();
        }
        c.restore();
        // Shadow attacker is knocked back along the incoming diagonal.
        const recoil=rise(q,0,1.3),ambush=rise(q,-1.8,0);
        pose(b,side*(77+(1-ambush)*X-recoil*X),-128+136*ambush-314*recoil,0.86,side*recoil*4);
        b.scale(side,1);
        fighter(b,0,0,1,t,blend(guard,kick,ambush),rose,gate(q,-2,-1.2,0.1,1.32));
        b.restore();
        if(q>0)star(c,side*176,65,125*(1-rise(q,0,0.6)),team[i%5]);
      });
      const touch=gate(t,34.93,35.86,36.06,37.64);
      if(t>29&&t<40){
        const show=gate(t,29.6,32,37.3,39.7);
        fighter(c,-164-304*(1-show),41,1,t,blend(prayer,palm,touch),gold,show,1);
        star(c,0,-47,78*touch,gold);
      }
      for(const s of sides){
        const [x,y]=travel(t,s),col=s<0?jade:gold;
        for(let i=1;i<19;i++){
          const p=travel(t-i*0.014,s);
          glow(b,...p,49-i*2,col,0.28-i*0.011);
        }
        const z=2.57-1.57*gate(t,33.9,35.8,36.3,40.2);
        hand(s,x,y,z,s*((t-33)*3.3*(1-rise(t,27,33))+0.27*sin(3*t)));
      }
      if(t>37&&t<43){
        const q=rise(t,38.7,41.5);
        c.save();c.globalAlpha*=1-rise(t,41.5,43);
        for(let i=0;i<5;i++)brush(c,0,-47,67+1310*q*q,i*tau/5,1.1,q,team[i]);
        c.restore();
      }
      rocks(c,0,-47,t-41.56,1.8);
      const fadeIn=1-rise(t,0,1.85),wash=rise(t,46,49);
      if(fadeIn)box(c,-X,-Y,X*2,Y*2,'rgba(16,15,37,'+fadeIn+')');
      if(wash)box(c,-X,-Y,X*2,Y*2,'rgba(225,255,248,'+wash+')');
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,vector,shoot}=sc;
    const frame=vector(root.SentaiRobot.render(7),-200,-318,400,560);
    // A second, inverted rendering lives inside the suspended bead.
    const reflection=vector(root.SentaiRobot.render(7),-200,-280,400,560);
    const hand=hands(sc);
    await shoot(42000,(b,c,t)=>{
      const restore=rise(t,38.4,42),show=1-restore;
      const still=Math.min(9,t)+Math.max(0,t-26.7);
      const lens=gate(t,10.8,15.6,19.4,23.5);
      const fall=rise(t,0.7,8.9),lock=rise(t,24.4,24.65),blast=rise(t,26.6,27);
      const tremor=gate(t,26.7,26.96,27.52,29.6);
      const shake=tremor*14*sin(t*52);
      const floor=274;
      const z=lerp(1.25,m.a/k,restore);
      const x=lerp(44+shake,(m.e+200*m.a)/k-X,restore);
      const y=lerp(floor-218*z+0.48*shake,(m.f+318*m.d)/k-Y,restore);
      b.globalAlpha=c.globalAlpha=show;
      court(b,X,Y,still,floor);
      for(const s of sides){

        for(let j=0;j<4;j++){
          const px=s*(356+36*j)+shake;
          const broken=rise(t,26.8+0.09*j,29+j*0.32);
          pose(b,px,floor,1,broken*1.63*s);
          box(b,-15,-706,30,706,fade(b,-15,0,15,0,ink,'#693943',ink));
          for(let i=0;i<7;i++)box(b,-19,-104*i-23,38,9,gold);
          b.restore();
        }
      }
      const med=gate(t,2.3,6.4,30,34);
      const fingers=rise(t,23.44,24.34);
      const form=[-9,-80,9,-80,...seat.slice(4)];
      form[2]+=11*fingers;form[3]-=17*fingers;
      fighter(b,-234,148,0.94,still,form,gold,med,0.22+0.78*fingers);
      lotus(b,-234,226,med,1,still);
      place(frame,x,y,z,0,show*(1-0.85*lens));
      for(const s of sides){
        const dist=88*z+(1-fall)*(242+65*sin(t*2))+(1-lock)*12;
        const h=y-14*(1-lock)-(1-fall)*(Y+84);
        const px=x+s*dist;
        hand(s,px,h,z+1.85*(1-fall),s*(t-8.9)*(1-fall),show*(1-lens));
        glow(b,px,h,87*(1-lock),s<0?jade:gold,0.86);
        if(t>24.4&&t<26)star(c,px,h-22,35*gate(t,24.4,24.65,24.72,25.54),white);
      }
      // Freeze every particle on the same simulation tick. Only the optical
      // zoom and, later, the fingers move before the delayed shock releases.
      for(let j=0;j<89;j++){
        const q=frac(noise(j)+still*0.35);
        const px=(noise(j+21)-0.5)*2*X;
        const py=floor-q*(1-q)*4*(noise(j+64)*620);
        const p=[px+blast*(t-26.6)*px*1.62,py+blast*(t-26.6)*(py-92)];
        if(t<31){
          if(j%4)drop(c,...p,(2+noise(j)*6)*gate(t,3,8.4,29,31));
          else{
            pose(c,...p,gate(t,3,8.7,28,30),j+still*2);
            poly(c,[[-12,0],[0,-12],[17,4],[-2,11]],ink,gold);c.restore();
          }
        }
      }
      const bead=gate(t,5.6,8.9,25.8,26.8);
      const dx=lerp(-95,0,lens),dy=lerp(-52,-16,lens)-333*(1-bead);
      const r=bead*(21+lens*192);
      if(lens){
        b.save();b.globalAlpha*=lens;
        box(b,-X,-Y,2*X,2*Y,'#070f21b8');
        b.beginPath();b.arc(dx,dy,r,0,tau);b.clip();
        pose(b,dx,dy,r/487,PI);
        court(b,612,578,9,237);

        b.restore();b.restore();
      }
      if(bead){
        if(!lens)drop(c,dx,dy,r);
        else{
          ring(c,dx,dy,r,white,3);
          oval(c,dx-0.52*r,dy-0.41*r,0.105*r,0.21*r,'#ffffffc4');
          star(c,dx+0.73*r,dy+0.69*r,r*0.26,white);
          for(let i=0;i<5;i++){
            const p=polar(dx,dy,i*tau/5-PI/2,r*1.28);
            glow(c,...p,r*0.39,team[i],lens);disc(c,...p,6*lens,white);
          }
        }
      }
      place(reflection,dx,dy,r/374,PI,lens);
      const q=t-26.7;
      if(q>0){
        for(let j=0;j<5;j++){
          const v=phase(q,j*0.12,j*0.12+1.91);
          if(v&&v<1){
            c.save();c.globalAlpha*=1-v;
            brush(c,x,y,24+1161*v,j*tau/5+v*2,1.22,1,team[j]);
            c.restore();
          }
        }
        for(const s of sides){
          rocks(c,s*339,119,q,1.34);
          spray(c,s*146,floor,q,2.43);
          ripple(c,s*128,floor,q,2.4);
        }
        glow(c,x,y,711,gold,tremor);
      }
      if(t>30){
        const calm=gate(t,30.1,31.4,37,39);
        const u=phase(t,30,34.2);
        drop(c,-161,lerp(-Y,floor,u*u),15*calm*(1-rise(t,34.14,34.27)));
        ripple(c,-161,floor,t-34.2,1.13);
        lotus(c,-161,floor,0.69*rise(t,34.22,35.8),rise(t,34.22,37.1),t);
      }
      if(t<2)box(c,-X,-Y,2*X,2*Y,'rgba(225,255,248,'+(1-rise(t,0,2))+')');
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:49000,wake:false,trail,land};
  themes.maskman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
