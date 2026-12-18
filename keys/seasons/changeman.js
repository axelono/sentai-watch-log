// Changeman (1985) — Earth Force. The two shoulders travel independently.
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

  const sides = [-1,1], fire='#ff5426', sun='#ffb548', frost='#7ce2ff', rose='#ff6db0', voidInk='#090e22';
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
  function label(c,x,y,text,size,col=gold) {
    c.fillStyle=col;c.font='900 '+size+'px monospace';c.textAlign='center';c.fillText(text,x,y);
  }
  function burst(c,x,y,t,size,col=sun){
    if(t<0||t>2.2)return;
    pose(c,x,y,size/100); c.globalAlpha*=1-rise(t,0.88,2.2);
    for(let j=0;j<16;j++){
      const p=polar(0,-38*t,j*2.4,(16+noise(j)*53)*rise(t,0,0.8));
      disc(c,...p,(22+noise(j+5)*27)*rise(t,0,0.32),t<0.24?sun:'#271d30');
      glow(c,...p,66,col,1-rise(t,0.12,1.19));
    }
    for(let j=0;j<44;j++){
      const speed=50+noise(j)*260;
      const p=polar(0,104*t*t,j*2.4,speed*t);
      line(c,[p,polar(...p,j*2.4,18/(1+t*4))],j%3?gold:voidInk,1+noise(j)*6);
    }
    if(t<0.7){
      ring(c,0,0,212*t,col,5*(1-t/0.7));
      star(c,0,0,180*(1-t/0.7),col);
    }
    c.restore();
  }
  function missile(c,from,to,q,col=fire) {
    if(q<=0||q>=1)return;
    const [x,y]=mix(from,to,q);
    pose(c,x,y,1,Math.atan2(to[1]-from[1],to[0]-from[0]));
    poly(c,[[-398,0],[-24,-10],[-24,10]],fade(c,-390,0,-21,0,col+'00',col,white));
    glow(c,-28,0,57,col);
    poly(c,[[-32,-10],[-18,-6],[0,-6],[13,0],[0,6],[-18,6],[-32,10]],voidInk,white);
    line(c,[[-15,-2],[2,-2]],col,4);c.restore();
  }
  // Three depths of basalt, anti-aircraft emplacements and passing tracers.
  function front(c,X,Y,t,d,heat=0) {
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#05091e','#352445','#d74343','#ffa85b','#362341','#05091e'));
    glow(c,144,-112,452,fire,0.7+0.3*heat);
    disc(c,144,-112,74,'#ffeeb6');
    for(let i=0;i<60;i++){
      const x=(frac(noise(i)-t*0.014-d*0.000023)-0.5)*(X*2+650), y=-Y+noise(i+81)*(Y+104);
      poly(c,[[x-300,y],[x,y-8-noise(i)*21],[x+88,y],[x-145,y+3]],'#1b183674');
    }
    for(let j=0;j<3;j++) {
      const step=163-j*26, off=d*[0.09,0.33,0.88][j], base=124+j*142;
      const point=i=>[i*step-off,base-noise(i+j*47)*126-80*sin(i*0.79+j)];
      for(let i=Math.floor((off-X)/step);i*step-off<X;i++){
        const a=point(i),b=point(i+1);
        poly(c,[a,b,[b[0]+1,Y],[a[0]-1,Y]],['#62334c','#321e37','#101226'][j]);
        const foot=[a[0]+24,Math.max(a[1],b[1])+71];
        poly(c,[a,b,foot],'#ffa05232');
        for(let n=0;n<6;n++){
          const p=mix(a,b,noise(i*6+n));
          line(c,[p,mix(p,foot,0.16+0.61*noise(n+i))],'#25142958',2+n);
        }
        if(j===2){
          box(c,a[0],a[1]+82,step+1,Y,'#0a0c1b');
          for(let n=0;n<6;n++){
            const h=54+noise(i*12+n)*72;
            box(c,a[0]+n*step/6,a[1]+83-h,step/6+1,h,'#0a0c1b');
            box(c,a[0]+n*step/6+4,a[1]+98-h,10,4,'#d96335');
          }
        }
        if(j===1&&i%3===0){
          pose(c,...a,0.82);
          box(c,-39,-43,78,59,'#19172b');
          for(let n=0;n<5;n++)box(c,-32+n*14,-36,8,5,sun);
          line(c,[[0,-43],[0,-105]],voidInk,6);
          line(c,[[0,-45],[42,-80]],voidInk,12);
          glow(c,0,-105,21,fire,0.6+0.4*sin(7*t+i));c.restore();
        }
      }
    }
    for(let i=0;i<75;i++){
      const x=(frac(noise(i)+t*0.05-d/2300)-0.5)*2*X, y=Y*(1-2*frac(noise(i+70)+t*0.096));
      line(c,[[x,y],[x+9,y-6]],i%3?'#ffa54496':'#ffecab',2);
    }
  }

  // Articulated feather fans. The wrist lags the shoulder on the downstroke.
  function wing(c,t,col,far) {
    const a=sin(t*5+(far?0.66:0));
    pose(c,-12,-12,far?0.85:1,a*0.62+(far?0.4:0));
    for(let k=0;k<2;k++)for(let i=0;i<10;i++){
      pose(c,-i*6,-i*7,1,-0.82+i*0.138+cos(t*5)*0.12);
      const r=(1-k*0.45)*(130+i*7);
      poly(c,[[8,6],[-r*0.56,-29],[-r,-34+cos(t*5+i*0.1)*16],[-r*0.67,-10],[-25,17]],
        fade(c,0,0,-r,0,voidInk,col,far?col:white),voidInk,2);
      line(c,[[-14,1],[-r*0.72,-18]],'#ffffff96',2); c.restore();
    }
    path(c,'M8 3 Q-16 -117 -94 -99 L-51 -67 L-72 -71 L-34 -29 L-50 -35 Z',col,white);
    c.restore();
  }
  function beast(c,id,x,y,s,t,tilt=0) {
    if(s<=0.005)return;
    const horse=id===2, bird=id===4, col=['', '#9d83ca',frost,white,rose][id];
    pose(c,x,y,s,tilt);
    glow(c,0,0,178,col,0.54);
    if(id===3){
      // Sea guardian with split fins, swept hair and a trident.
      pose(c,-4,28,1,sin(t*4)*0.27);
      path(c,'M-23 -10 Q-60 33 -112 24 Q-181 9 -180 86 Q-213 41 -260 69 Q-223 75 -206 110 L-233 162 Q-169 143 -176 96 Q-177 35 -116 68 Q-26 123 22 -9Z',fade(c,0,0,-200,0,white,frost,'#1269ad'),white);
      for(let i=0;i<7;i++)line(c,[[-42-i*14,62+10*cos(i*0.7)],[-27-i*14,35]],'#297fa3',3);
      c.restore();
      path(c,'M6 -112 Q-60 -116 -74 -69 T-178 -47 Q-118 15 -55 -22 L-79 3 L9 -18Z','#307fc2',white);
      path(c,'M-20 30 L-34 -40 L-10 -65 L-16 -93 L10 -113 L33 -95 L24 -68 L10 -60 L39 -36 L19 32Z',voidInk,frost,4);
      path(c,'M-24 -90 L-36 -122 L6 -102 L36 -122 L29 -86 L3 -78Z M-33 -47 L14 -20 L36 -40 L17 7 L-24 -6Z',white,frost);
      line(c,[[-22,-37],[-72,10],[-136,-5]],white,11);
      line(c,[[16,-38],[55,-17],[97,-62]],frost,14);
      pose(c,97,-62,1,0.33+sin(t*3)*0.16);
      line(c,[[0,153],[0,-144]],gold,6);
      line(c,[[-24,-125],[-21,-88],[0,-66],[21,-88],[24,-125]],gold,6);
      star(c,0,-144,27,frost);c.restore();c.restore();return;
    }
    wing(c,t,col,true);
    for(let i=0;i<(bird?8:4);i++){
      const end=[-244-48*cos(i*2),sin(t*5+i*0.46)*57+i*(bird?14:4)];
      poly(c,[[-36,-18],[-158,-24+8*i],end,[-144,4+i*8],[-42,16]],col,white);
    }
    if(!bird)for(let i=0;i<4;i++){
      const front=i>1;
      pose(c,front?36:-56,5,1,horse?0.8*sin(t*9+i*2):0.07*sin(t*6+i));
      path(c,'M-16 0 L-21 45 L-8 82 L-10 102 L20 94 L5 81 L-1 43 L14 0Z',voidInk,col,4);
      path(c,'M-11 80 L14 84 L25 100 L-8 103Z',gold,white);
      c.restore();
    }
    path(c,'M-111 -17 Q-71 -44 29 -35 L69 -85 L96 -53 L61 14 Q24 57 -51 22Z',fade(c,0,-55,0,42,col,voidInk),col,4);
    if(horse){
      path(c,'M83 -89 L56 -125 L58 -93 L-43 -42 L12 -47 L-3 -22 L63 -39Z','#2d6ed6',frost);
      path(c,'M38 -38 L77 -117 L87 -91 L116 -78 L150 -30 L132 -20 L91 -38 L58 8Z',frost,white,4);
      line(c,[[93,-70],[111,-65]],voidInk,6);
    } else {
      path(c,'M42 -16 L14 -57 L52 -51 L15 -103 L85 -78 L60 -112 L119 -74 L129 -47 L82 -19 L51 4Z',bird?rose:white,col,3);
      path(c,'M108 -60 Q161 -63 144 -17 L130 -35 L94 -32Z',gold,voidInk,3);
      path(c,'M75 -69 L108 -58 L99 -49Z',voidInk);
      disc(c,97,-57,4,fire);
    }
    wing(c,t,col,false);c.restore();
  }

  // Sample the same articulated spine around the lock and along the return beam.
  function dragon(c,curve,t,size,roar,layer=0){
    for(let i=64;i>=0;i--){
      const p=i/64, [x,y]=curve(p), [a,b]=curve(p-0.002);
      if(layer && (sin(p*12)>0?1:-1)!==layer)continue;
      pose(c,x,y,size*(1-p*0.77),Math.atan2(b-y,a-x));
      if(i){
        // A continuous backbone underneath the overlapping scales, even at full stretch.
        const next=curve(p-1/64);
        const length=Math.hypot(next[0]-x,next[1]-y)/size/(1-p*0.77);
        box(c,0,-19,length+2,38,'#ae172a');
        line(c,[[0,-12],[length,-12]],gold,4);
        path(c,'M-24 -21 L-52 -69 L11 -25Z',gold,fire,3);
        path(c,'M-31 -40 L18 -31 L33 0 L12 32 L-33 36 L-10 0Z','#ac162d',voidInk,3);
        path(c,'M-24 -36 L18 -30 L-6 -16 L8 -1 L-17 -11Z','#ff6037',gold);
        path(c,'M-19 17 L23 10 L10 32 L-27 33Z',gold,'#79323b');
      } else {
        glow(c,33,0,181,fire);
        for(let j=0;j<5;j++){
          const y0=-96+j*32;
          poly(c,[[-8,-42],[-142-16*sin(t*7+j),y0-36],[-52,y0+20],[11,27]],j%2?fire:gold,voidInk);
        }
        pose(c,7,11,1,roar*0.68);
        path(c,'M-52 2 L109 13 L94 39 L-21 54Z','#ac162d',gold,4);
        path(c,'M48 10 L56 -14 L64 10 L84 -27 L91 15Z',white);c.restore();
        path(c,'M-64 -1 L-78 -70 L3 -40 L56 -45 L64 -28 L118 -28 L131 -5 L101 10 L36 4 L-10 43Z','#db2434',gold,4);
        path(c,'M-4 -36 L-92 -128 L-32 -91 L-41 -121 L34 -35Z',gold,white);
        path(c,'M-32 -42 L54 -22 L41 -5 L12 -9Z',voidInk);
        path(c,'M8 -30 L44 -21 L32 -14Z',white);
        path(c,'M46 4 L56 27 L64 4 L81 6 L86 20 L99 8 L108 35 L116 3Z',white);
        disc(c,109,-17,5,voidInk); glow(c,28,-21,28,sun);
        for(const s of sides){
          const y1=57*sin(t*6+s);
          path(c,'M109 -8 Q63 '+(s*74)+' -44 '+(s*75)+' T-215 '+y1,null,gold,4);
        }
      }
      c.restore();
    }
  }
  function launcher(c,t,open,angle){
    const steel=fade(c,-285,-210,185,203,'#abc3c1','#374955','#131923','#576a74');
    for(const s of sides){
      pose(c,s*open*525,0);c.scale(s,1);
      path(c,'M0 -312 H190 L296 -206 V273 L220 349 H0Z',steel,voidInk,9);
      path(c,'M0 -281 H173 L256 -201 V238 L190 306 H0Z','#101b25','#84928f',4);
      for(let j=0;j<9;j++){
        box(c,266,-162+j*41,52,27,'#161925');
        box(c,272,-160+j*41,42,8,'#84928f');
        if(j%3===0)glow(c,296,-153+j*41,39,fire,0.6+0.38*sin(t*8));
      }
      for(let j=0;j<6;j++)poly(c,[[4+j*30,267],[21+j*30,267],[39+j*30,243],[22+j*30,243]],gold);
      c.restore();
    }
    if(open<1){
      pose(c,0,0,1,angle);c.globalAlpha*=1-open;
      disc(c,0,0,237,steel);disc(c,0,0,205,voidInk);
      ring(c,0,0,195,t<34?fire:frost,4);
      for(let i=0;i<48;i++){
        const a=i*PI/24;
        line(c,[polar(0,0,a,209),polar(0,0,a,231)],i%4?voidInk:gold,7);
      }
      c.restore();
    }
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(), box0=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('changeman','after'),-120,-126,240,545);
    const start=[(box0.left+box0.width/2)/k-X,(box0.top+box0.height*126/545)/k-Y];
    await shoot(44000,(b,c,t)=>{
      const enter=rise(t,0,2.4), quake=gate(t,8,11,16,18);
      b.globalAlpha=enter;
      front(b,X,Y,t,115*t+quake*55*sin(t*32));
      const open=1-rise(t,0.1,2.6), turn=rise(t,34.8,38.2);
      const jam=gate(t,3,4,4.4,4.62)+gate(t,5,5.7,6,6.18)+gate(t,7,7.6,8,8.2);
      const a=jam*0.33+turn*PI/2;
      const [x,y]=mix(start,[0,-42],enter);
      const shake=(jam*3+quake*9)*sin(58*t);
      pose(b,shake,-42); launcher(b,t,open,a); b.restore();
      place(key,x+shake,y,lerp(box0.width/240/k,1.16,enter),a,1-rise(t,40.8,42));
      // Attack impacts jam the ratchet. Earth Force breaks through the concrete.
      for(let i=0;i<15;i++){
        const hit=3.9+i*0.74, end=[(i%2?1:-1)*(257+noise(i)*122),noise(i+7)*480-224];
        missile(c,[end[0]*-1,-Y-30],end,phase(t,hit-0.96,hit));
        burst(c,...end,t-hit,65+noise(i)*63);
      }
      if(t>2&&t<12){
        box(c,-214,-448,428,62,voidInk);
        label(c,0,-405,t<4?'EARTH FORCE   //   06':'//   DRIVE JAMMED   //',30,t<4?gold:'#ff7758');
      }
      if(t>9&&t<32){
        const f=gate(t,9,13,28,32);
        for(let i=0;i<9;i++){
          const start=[0,323], end=polar(0,323,-PI+i*PI/8,1150);
          const pts=Array.from({length:25},(_,j)=>{
            const p=mix(start,end,phase(t,9+i*0.18,13+i*0.18)*j/24);
            return [p[0]+noise(i*51+j)*29,p[1]+noise(i*27+j)*37];
          });
          if(f){line(b,pts,voidInk,28*f);line(b,pts,fire,10*f);line(b,pts,gold,3*f);}
        }
        for(let i=0;i<104;i++){
          const q=frac(t*0.63+noise(i)), r=(7+noise(i+28)*19)*f;
          pose(c,(noise(i+8)-0.5)*(240+q*830),347-(720+noise(i)*570)*q*(1.58-q),1,q*11);
          poly(c,[[-r,0],[0,-r],[r,-r*0.46],[r*0.76,r]],'#321a2a',sun,1);c.restore();
        }
        glow(c,0,334,420,sun,f);
      }
      for(let id=1;id<=4;id++){
        const q=t-12-(id-1)*3.26, side=id%2?1:-1;
        if(q<0||q>5)continue;
        const x0=side*(244*rise(q,0,2)+X*1.8*rise(q,3,5));
        const y0=336-460*rise(q,0,2.3)-230*rise(q,3,5)+20*sin(t*4);
        const col=[null,'#aa92ff',frost,white,rose][id];
        burst(c,0,310,q,101,col);
        if(id===3)wave(c,x0,y0+132,t,gate(q,0,1.5,3,4.8));
        pose(c,x0,y0,1);c.scale(side,1);
        beast(c,id,0,0,1.06*rise(q,0,1.2),t,-0.4+0.27*sin(q));c.restore();
        if(id===4)for(let j=0;j<22;j++)glow(c,x0+j*11,y0+j*7+28*cos(t*8+j),45,rose);
      }
      if(t>25){
        const coil=rise(t,25,32), pull=rise(t,32,35), release=rise(t,38,41.6);
        const curve=p=>{
          const v=PI*1.42+turn*1.58-p*8.1;
          const r=343-133*pull+45*p;
          const point=[r*cos(v),-42+r*sin(v)];
          return mix([X+370+390*p,314+62*cos(t*5+p*18)],
            [point[0]+release*release*(X+840),point[1]-release*480],rise(coil,p*0.42,0.54+p*0.43));
        };
        for(const l of sides)dragon(l>0?c:b,curve,t,1.1,0.3+0.64*sin(4*t)**2,l);
        const grip=gate(t,31.2,34.6,38.2,39.5);
        if(grip)for(const s of sides){
          pose(c,0,-42,1,a);c.scale(s,1);
          pose(c,221+92*(1-grip),0,grip);
          path(c,'M13 -29 L-58 -51 L-108 -33 L-95 25 L-42 36 L15 17Z','#c02433',gold,4);
          for(let j=-1;j<=1;j++){
            pose(c,-97,20*j,1,j*0.26);
            path(c,'M8 -11 Q-28 -13 -36 15 L0 6 L15 0Z',white,'#92202b');c.restore();
          }
          c.restore();c.restore();
        }
        for(let j=0;j<9;j++){
          const v=PI*j/4+a;
          burst(c,...polar(0,-42,v,208),t-34.6-j*0.43,56);
        }
      }
      if(t>38){
        const q=rise(t,39,42.7);
        for(const s of sides)line(c,[[s*178,370],[s*178,370-q*(Y+420)]],gold,11);
        glow(c,0,-42,620,sun,q);
        box(c,-X,-Y,2*X,2*Y,'rgba(255,229,164,'+q+')');
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:'#ffe5a4'},veil);
      veil.animate([{opacity:1},{opacity:1,offset:0.55},{opacity:0}],{duration:950}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }

  function wave(c,x,y,t,f){
    if(!f)return;
    pose(c,x,y,f);
    for(let j=0;j<4;j++){
      pose(c,35*j,53*j+18*sin(t*3+j),1-j*0.064);
      path(c,'M-890 508 Q-298 460 -201 32 C-112 -370 320 -396 329 -92 C246 -242 52 -132 137 40 Q225 242 533 465 L900 3900 H-1300Z',
        fade(c,0,-295,0,350,white,'#62e6ff','#147fbc','#123471'),frost,4);
      for(let i=0;i<11;i++) {
        pose(c,i*15,i*4+sin(i+t*6)*12);
        path(c,'M-461 359 Q-215 217 -182 11 Q-119 -262 122 -246',null,'#d3ffff78',3);
        c.restore();
      }
      c.restore();
    }
    for(let i=0;i<156;i++){
      const q=frac(noise(i)+t*0.91);
      const x0=100+q*(noise(i+5)*720-279);
      const y0=-227+q*320-316*sin(PI*q)*noise(i+2);
      disc(c,x0,y0,2+noise(i+33)*8,white);
    }
    c.restore();
  }
  // Isolate each original SVG hub in its own viewport. Its pivot is the axle.
  function payload({vector,place}){
    const hubs=sides.map(s=>{
      const g=vector(root.SentaiRobot.render([6],{cradle:false}),-22,-22,44,44);
      const svg=g.firstElementChild;
      svg.setAttribute('viewBox',(178+s*72)+' 116 44 44');
      svg.setAttribute('overflow','hidden');
      return g;
    });
    return (s,...args)=>place(hubs[s<0?0:1],...args);
  }
  function escort(c,x,y,t,s){
    pose(c,x,y,s);
    path(c,'M-181 -42 L-47 -19 L-117 -112 L56 -28 L146 -17 L201 9 L44 36 L-93 24 L-70 9Z',fade(c,0,-62,0,35,'#d78aaa','#26142e','#0f132b'),voidInk,5);
    path(c,'M-84 5 L-187 49 L-47 40 L72 1Z','#541d48',rose);
    line(c,[[67,-18],[116,-9]],rose,6);
    glow(c,-117,-9,68+14*sin(22*t),rose);
    c.restore();
  }
  function trail({pieces,duration}){
    const scene=theatre(), {X,Y,shoot}=scene, hub=payload(scene);
    for(const pc of pieces)pc.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const lift=rise(t,0.2,4.3), catchUp=gate(t,3,6,16,19), dive=gate(t,16,20,30,34);
      const distance=t*393+rise(t,11,16)*2020+rise(t,32,45)*5400;
      front(b,X,Y,t,distance);
      const x=-86+82*sin(t*0.82)+rise(t,43,47)*124;
      const y=lerp(320,-8,lift)+66*sin(t*1.47)+197*dive;
      for(let i=0;i<30;i++){
        const x0=X+250-frac(noise(i)+t*0.82)*(2*X+500),y0=Y*(noise(i+10)*2-1);
        line(b,[[x0,y0],[x0+137,y0+4]],'#ffc48652',2);
      }
      if(t<6){
        for(const s of sides){
          const off=lift*(Y+320);
          box(b,s*157-22,off-97,44,Y+120,'#233049');
          box(b,s*157-7,off-97,14,Y+120,gold);
          burst(c,s*150,328,t-0.6,118);
        }
      }
      if(t<21){
        beast(b,1,x+(1-catchUp)*X*1.74,y-103-376*(1-catchUp),1.04,t,-0.06);
        for(let j=0;j<4;j++){
          const q=t-6-j*2.9;
          if(q<0||q>5)continue;
          escort(b,lerp(X+204,-X-202,phase(q,0,4)), -255+74*sin(q*3+j),t,0.62);
          const end=[x+177,y-52];
          missile(c,[X+100,251-130*j],end,phase(q,0.35,1.9));
          burst(c,...end,q-1.9,78,frost);
        }
        if(t>6){
          const q=t-6;
          const kick=sin((q-1.175)*tau/2.9);
          const hx=x+109+41*cos(2.1*t),hy=y+89-132*kick;
          beast(c,2,hx,hy,0.83*gate(t,6,7.6,17.5,20.9),t,-0.59*cos(q*2.17));
          for(let j=0;j<4;j++)burst(c,hx+80,hy+45,q-1.84-2.9*j,50,frost);
        }
      }
      const flood=gate(t,18,22,28,33);
      if(flood){
        for(let i=0;i<14;i++){
          const hit=21.3+i*0.54;
          missile(b,[X+40,-Y*0.86+noise(i)*Y],[202,-77+107*sin(i)],phase(t,hit-1.28,hit));
          burst(c,212,-81+107*sin(i),t-hit,79,frost);
        }
        wave(b,87,64,t,flood);
        beast(b,3,145,63+42*cos(t*3),1.14*flood,t,-0.12);
        for(let i=0;i<48;i++){
          const q=frac(i*0.12+t*0.85);
          disc(c,X-q*2*X,331+76*sin(t*3+i),noise(i)*9*flood,white);
        }
      }
      // The hubs bank around the interceptors, then cross through a burning net.
      const split=gate(t,15.9,19.5,22,24)*0.74+gate(t,29,32,36,39);
      if(t>28&&t<40){
        for(let j=0;j<3;j++){
          const q=t-29-j*2.45;
          if(q<0||q>3.7)continue;
          escort(b,lerp(X+240,-X-240,phase(q,0,3.7)),y+47*sin(q*7),t,1.04);
          burst(c,0,y,q-2,98);
        }
      }
      if(t>34){
        const wall=214+(1-rise(t,34,38))*X;
        for(let j=-9;j<=9;j++){
          const gone=rise(t,38.4+0.22*abs(j),39.2+0.22*abs(j));
          const yp=j*78;
          const gap=gone*(Y+311)*Math.sign(j||1);
          if(gone<1){
            line(b,[[wall-68,yp+gap-78],[wall+68,yp+gap+78]],rose,7);
            line(b,[[wall+68,yp+gap-78],[wall-68,yp+gap+78]],gold,5);
            glow(b,wall,yp+gap,69,fire);
          }
          burst(c,wall,yp,t-38.5-0.22*abs(j),79,rose);
        }
        const px=lerp(-X-320,120,rise(t,35,38.5))+rise(t,40,44)*(X+290), py=-53+146*sin(t*2);
        for(let i=0;i<70;i++)glow(b,px-i*11,py+sin(i*0.12+t*3)*i*2,28+noise(i)*59,i%2?fire:rose);
        beast(c,4,px,py,1.1,t,0.32*cos(t*2));
      }
      for(const s of sides){
        const dx=56+split*115, dy=split*195*sin((t-29)*1.46);
        const px=x+s*dx-110*flood,py=y+s*dy;
        for(let j=0;j<24;j++)glow(b,px-j*13,py+26*(sin(t*3-j*0.14)-sin(t*3)),51-j*1.5,s>0?sun:frost,0.73-j*0.024);
        hub(s,px,py,2.72+split*0.45,(1-catchUp)*s*3*(t<10?t:t-16));
        ring(c,px,py,38,s>0?gold:frost,2);
      }
      if(t<1.5)box(c,-X,-Y,X*2,Y*2,'rgba(255,229,164,'+(1-rise(t,0,1.5))+')');
      if(t>42){
        for(let i=0;i<16;i++)burst(c,(i%2?1:-1)*(234+noise(i)*164),noise(i+10)*718-332,t-42-i*0.28,110);
        shutters(c,X,Y,rise(t,45.7,48));
      }
    },()=>{for(const pc of pieces)pc.style.visibility='';});
    return job.stop;
  }
  function shutters(c,X,Y,q){
    if(!q)return;
    for(const s of sides){
      pose(c,s*(1-q)*(X+65),0);c.scale(s,1);
      box(c,0,-Y,X+1,2*Y,fade(c,0,0,X,0,'#475366','#162135','#07091b'));
      for(let j=-Math.ceil(Y/100);j<=Y/100;j++){
        line(c,[[0,j*100],[X,j*100]],voidInk,8);
        poly(c,[[0,j*100],[39,j*100+39],[39,j*100+85],[0,j*100+46]],gold);
      }
      c.restore();
    }
  }

  function cannon(c,x,y,t,charge){
    pose(c,x,y,1+0.04*sin(t*2));
    for(const s of sides){
      pose(c,0,0);c.scale(s,1);
      const alloy=fade(c,0,-106,0,110,'#b27a9f','#472d50','#161328','#682a58');
      path(c,'M0 -122 L116 -91 L215 -128 L175 -71 L374 -126 L311 -32 L139 33 L112 96 L34 78 L0 103Z',alloy,voidInk,6);
      path(c,'M87 -65 L172 -106 L144 -47 L325 -99 L276 -52 L119 7Z',voidInk,rose,3);
      for(let j=0;j<6;j++){
        const dx=155+j*19;
        line(c,[[dx,-37-j*5],[dx+12,-58-j*5]],j<charge*6?white:rose,6);
      }
      pose(c,93,-46,1,-0.42*charge);
      path(c,'M-26 0 L43 17 L68 125 L-5 206 L16 116 L-16 59Z',alloy,rose,3);
      glow(c,4,185,68,rose,charge);c.restore();c.restore();
    }
    disc(c,0,0,102,voidInk);
    for(let i=0;i<12;i++){
      pose(c,0,0,1,t*1.7+i*tau/12);
      path(c,'M0 -100 L42 -90 L15 -53 L-23 -54Z','#65355e',rose);c.restore();
    }
    disc(c,0,0,46,rose);glow(c,0,0,98+86*charge,rose);
    star(c,0,0,78*charge,white);c.restore();
  }
  function beam(c,x,y,end,t,q,col){
    if(!q)return;
    const r=q*(39+5*sin(t*48));
    poly(c,[[x-r,y],[x+r,y],[r*2,end],[-r*2,end]],col);
    line(c,[[x,y],[0,end]],white,r);
    for(let j=0;j<19;j++){
      const f=frac(noise(j)+t*(col===rose?1.35:-1.35)), px=x*(1-f)+r*4*sin(f*7+j);
      line(c,[[px,lerp(y,end,f)],[px,lerp(y,end,f)+33]],col,3);
    }
    glow(c,0,end,r*6,col);
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const scene=theatre(), {X,Y,k,place,vector,shoot}=scene;
    const body=vector(root.SentaiRobot.render(5),-200,-138,400,560);
    const hub=payload(scene);
    await shoot(46000,(b,c,t)=>{
      const fadeOut=rise(t,42.2,46), visible=1-fadeOut;
      const charge=gate(t,4,11,31,36), shootDown=gate(t,11,12.8,31,36);
      const counter=rise(t,26,35.6), hit=gate(t,12.3,13.1,17,19);
      const shake=hit*9*sin(51*t)+gate(t,35,36,37,39)*12*sin(34*t);
      const center=140*rise(t,36,41);
      const x=lerp(shake,(m.e+200*m.a)/k-X,fadeOut);
      const y=lerp(92-center+8*hit*sin(23*t),(m.f+138*m.d)/k-Y,fadeOut);
      const z=lerp(0.84+0.29*rise(t,36,41),m.a/k,fadeOut);
      const gunX=287*(1-rise(t,1,6))+shake, gunY=-267-366*(1-rise(t,0,5))+13*sin(t*2.2);
      const lock=rise(t,8.6,12.4);
      b.globalAlpha=c.globalAlpha=visible;
      front(b,X,Y,t,366*rise(t,0,6));
      // The hangar roof peels back, leaving a clear line of fire.
      for(const s of sides){
        pose(b,s*(292+shake),0);b.scale(s,1);
        box(b,0,-Y,X,2*Y,fade(b,0,0,205,0,'#425370','#141c33','#080b1a'));
        for(let i=-Math.ceil(Y/116);i<=Y/116;i++){
          line(b,[[0,i*116],[98,i*116+58],[0,i*116+116]],'#080d1a',23);
          box(b,112,i*116,23,69,t<36?fire:frost);
          glow(b,122,i*116+38,78,t<36?fire:frost,0.55+0.38*sin(6*t+i));
        }
        box(b,-9,-Y,13,2*Y,'#a4b1bc');
        pose(b,0,-148-543*rise(t,0,4));
        box(b,-296,-Y,298,Y,'#142035');
        for(let i=0;i<10;i++)poly(b,[[-30*i,0],[-30*i-17,0],[-30*i-30,-27],[-30*i-13,-27]],gold);
        b.restore();b.restore();
      }
      const floor=y+z*398;
      box(b,-X,floor,X*2,Y,fade(b,0,floor,0,floor+160,'#505366','#0e1122'));
      for(let i=-15;i<=15;i++)line(b,[[i*53,floor],[i*188,Y]],'#161927',3);
      if(t<36.25){
        pose(b,gunX,gunY,1-rise(t,35.5,36.25));
        cannon(b,0,0,t,charge);b.restore();
      }
      if(charge)for(let j=0;j<48;j++){
        const p=polar(gunX,gunY,j*2.4+t,frac(noise(j)-t*0.8)*335);
        glow(b,...p,18,rose,charge);
      }
      place(body,x,y,z,0,visible);
      for(const s of sides){
        const px=x+s*(72*z+(1-lock)*(178+44*sin(3*t)));
        const py=y+(1-lock)*(220*sin(t*1.53)+68);
        const hue=s<0?frost:gold;
        if(lock<1){
          glow(b,px,py,99,hue);
          line(b,[[px,py],[x+s*72*z,y]],hue,2);
        }
        hub(s,px,py,lerp(3.74,z,lock),s*3*(t-12.4)*(1-lock),visible);
        burst(c,px,py,t-12.22,77,hue);
        if(t>12.3&&t<36){
          const q=gate(t,12.3,12.65,34,36);
          line(c,[[px,py],[0,y-68]],hue,q*11);
          glow(c,px,py,q*66,hue);
        }
      }
      const contact=y-68;
      const end=lerp(gunY,contact,rise(t,11,12.56)*(1-counter));
      beam(c,gunX,gunY,end,t,shootDown,rose);
      if(t>12.3&&t<36){
        const q=gate(t,12.3,12.7,33,36);
        pose(c,0,contact,1);
        c.scale(1,0.31);
        for(let j=0;j<5;j++){
          const r=frac(t*1.31+j/5);
          ring(c,0,0,238*r*q,[fire,'#bb99ff',frost,white,rose][j],9*(1-r));
        }
        c.restore();
      }
      for(let id=1;id<=4;id++){
        const q=t-14.4-(id-1)*2.46, s=id%2?1:-1;
        if(q<=0||q>9)continue;
        const f=gate(q,0,1.3,5,8.8), col=['', '#af90ff',frost,white,rose][id];
        const px=s*(75+193*f),py=y-38-95*f+37*sin(q*4);
        pose(c,px,py,1);c.scale(-s,1);
        beast(c,id,0,0,0.73*f,t,-0.43);c.restore();
        line(c,[[px,py],[s*72*z,y]],col,4*f);
        burst(c,s*72*z,y,q,51,col);
      }
      if(t>24&&t<36.4){
        beam(c,0,end,contact,t,gate(t,24,27,35.4,36.4),sun);
        const surge=rise(t,24,27);
        const curve=p=>{
          const v=p*10-t*3;
          const width=154*(1-counter)+63;
          return [width*sin(v)*p*p+gunX*(1-p),lerp(end,contact+187,p)+48*p*p*cos(v)];
        };
        const size=surge*gate(t,24,26,35.5,36.4);
        if(size>0.02)dragon(c,curve,t,size,0.9);
        star(c,gunX,end,46+22*cos(t*21),sun);
      }
      for(let j=0;j<14;j++){
        const dx=(noise(j)-0.5)*524;
        burst(c,dx,gunY+106*sin(j),t-35.44-j*0.13,100+noise(j)*88);
      }
      if(t>35){
        for(let j=0;j<171;j++){
          const q=frac(noise(j)+t*(0.07+noise(j+23)*0.16));
          const x0=(noise(j+4)-0.5)*2*X+31*sin(t*2+j);
          const y0=lerp(-Y,Y,q);
          pose(c,x0,y0,1,t*2+7*j);
          box(c,-5,-2,9,4,j%4?'#c4bec4':gold);c.restore();
        }
        for(const s of sides)star(c,x+s*z*72,y,29*gate(t,38.4,39.4,39.9,41.7),s<0?frost:gold);
      }
      shutters(c,X,Y,1-rise(t,0,2.5));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:48000,wake:false,easing:'linear',trail,land};
  themes.changeman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
