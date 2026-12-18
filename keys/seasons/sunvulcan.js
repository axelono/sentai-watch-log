// Sun Vulcan (1981) · The Three Domains. All times below are in seconds except play() durations.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff', aqua = '#8fe2e0', ink = '#04091c';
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
      raf = requestAnimationFrame(frame);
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


  const colours = ['#ff4742', '#37cfff', '#ffd13c'];
  const wrap = n => n - Math.floor(n);
  const both = [-1, 1];
  const spin = (a,x=0,y=0) => ' rotate('+a+' '+x+' '+y+')';
  const set = (g,s) => g.setAttribute('transform',s);

  // Original jointed emblems. Each one faces right, in a roughly 300-unit box.
  // Build the geometry once. Only joints and the shark's flexible skin move.
  function guardian(vector, i) {
    const g = vector();
    const colour = colours[i], rim = ['#ffd5a9','#befaff','#ffef9c'][i];
    const shadow = ['#620f29','#08275e','#59220e'][i];
    const group = parent => svgEl('g',{},parent);
    const path = (parent,d,fill=colour,stroke=rim,width=1.6) =>
      svgEl('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},parent);
    const eye = (parent,x,y) => {
      svgEl('circle',{cx:x,cy:y,r:4.7,fill:ink},parent);
      svgEl('circle',{cx:x+1,cy:y,r:2.5,fill:white},parent);
    };
    const rootArt = group(g);
    rootArt.style.filter='drop-shadow(0 0 5px '+colour+'aa)';
    const motions = [];
    if (i===0) {
      function wing(far) {
        const arm = group(rootArt), fan = group(arm);
        const fill = far ? shadow : colour;
        path(arm,'M15 8 Q-2 -47 -55 -62 L-85 -28 -41 2 Z',fill);
        for (let j=0;j<11;j++) {
          const x = -30-j*3, y = -24-j*2;
          const feather = path(fan,'M'+x+' '+y+' q-45 17 -83 -25 Q-77 -57 '+x+' '+(y-15)+'Z',
            j%2 ? fill : (far?'#a42241':'#ff7952'));
          const angle = -21+j*6.3;
          motions.push(t=>set(feather,spin(angle+5*Math.sin(t*5-j*0.22),x,y)));
        }
        path(arm,'M12 2 Q-2 -55 -73 -52 L-56 -32 -68 -33 -35 -10 -44 -9Z',fill);
        path(arm,'M-60 -45 Q-21 -31 -3 0 L-39 -21Z',shadow,'none');
        motions.push(t=>{
          const phase = t*5+(far?0.45:0);
          set(arm,spin((far?22:0)+11*Math.cos(phase))+' scale('+(far?0.9:1)+' '+(0.32+0.94*Math.sin(phase))+')');
          set(fan,spin(14*Math.sin(phase-0.7),-48,-37));
        });
      }
      wing(true);
      for (let k=-2;k<=2;k++)
        set(path(rootArt,'M-32 3 L-120 5 -103 22 -37 15Z',k%2?colour:shadow),spin(k*6,-32,4));
      for(const x of [-17,11]) {
        path(rootArt,'M'+x+' 12 l-5 22 16 2 -4 9 11 -9 -5 -6 -9 -1 7 -17Z',gold);
      }
      path(rootArt,'M-73 5 Q-37 -22 25 -17 L60 -26 74 -8 Q34 30 -7 23Z');
      path(rootArt,'M-42 12 Q8 15 47 -3 L21 18 -6 23Z',shadow,'none');
      path(rootArt,'M29 -17 Q49 -47 83 -32 L97 -23 80 -8 56 2 58 -8 41 -2 46 -12Z','#fff1cb');
      path(rootArt,'M81 -24 Q109 -26 103 -6 L97 -14 78 -13Z',gold,shadow);
      eye(rootArt,73,-24);
      path(rootArt,'M50 -32 L80 -28 67 -24Z',shadow,'none');
      wing(false);
    } else if (i===1) {
      const tail = path(rootArt,'M-82 1 Q-109 -28 -140 -60 L-128 -8 -116 2 -140 45 Q-107 32 -82 1Z',shadow);
      const skin = path(rootArt,'');
      const belly = path(rootArt,'','#a6edff','none');
      path(rootArt,'M-26 -25 Q-25 -50 -46 -74 Q-5 -65 16 -20Z',shadow);
      path(rootArt,'M75 13 Q103 6 109 9 L88 18Z',ink,'none');
      for(let j=0;j<4;j++) path(rootArt,'M'+(82+j*6)+' 10 l3 4 2 -5Z',white,'none');
      for(let j=0;j<5;j++) path(rootArt,'M'+(21+j*6)+' -11 q-6 10 0 21','none',shadow,2.5);
      const fin = path(rootArt,'M35 12 Q10 51 -48 64 L-5 9Z','#1264ac');
      eye(rootArt,77,-9);
      motions.push(t=>{
        const s=Math.sin(t*6), a=18*s, b=12*Math.sin(t*6-1);
        set(tail,shift(0,a)+spin(21*Math.cos(t*6),-82,0));
        skin.setAttribute('d','M-94 '+a+' Q-29 '+(-41+b)+' 33 -27 Q92 -25 132 3 Q69 42 -16 '+(21+b)+' L-94 '+(a+5)+'Z');
        belly.setAttribute('d','M-88 '+(a+3)+' Q6 '+(13+b)+' 125 4 Q67 39 -16 '+(20+b)+'Z');
        set(fin,spin(14*s,30,10));
      });
    } else {
      const tail=path(rootArt,'','none',gold,8);
      const leg=(fore,far)=>{
        const x=fore?51:-55;
        const thigh=group(rootArt), shin=group(thigh);
        const paint=far?shadow:'#dd8c16';
        path(thigh,'M-14 -9 Q-26 14 -5 37 L7 40 Q19 4 12 -10Z',paint);
        path(shin,'M-6 31 L-9 69 -5 78 21 78 14 71 2 68 7 32Z',paint);
        motions.push(t=>{
          const a=t*8.5+(far?0.9:0)+(fore?0:Math.PI);
          set(thigh,shift(x,0)+spin(57*Math.sin(a)+(fore?-9:13)));
          set(shin,spin((fore?1:-1)*(24+40*Math.cos(a)),0,35));
        });
      };
      leg(false,true); leg(true,true);
      path(rootArt,'M-86 -9 Q-68 -42 -27 -24 Q-6 -12 39 -24 L81 -24 78 5 Q38 37 -1 11 Q-36 0 -67 19Z','#994b13');
      path(rootArt,'M-80 -12 Q-64 -31 -29 -19 Q20 -4 55 -21 L23 -4 -40 -8Z',gold,'none');
      path(rootArt,'M-53 10 Q-28 -1 20 16 L-11 -10Z',shadow,'none');
      leg(false,false); leg(true,false);
      const head=group(rootArt);
      path(head,'M58 -15 L63 -44 76 -34 Q105 -46 111 -21 L128 -17 120 -2 98 3 78 -2 57 8Z',shadow);
      path(head,'M82 -17 L110 -26 104 -12Z',gold,'none');
      path(head,'M98 -6 L126 -16 118 -3 103 4Z',gold,'none');
      eye(head,102,-18);
      motions.push(t=>{
        set(head,spin(7*Math.sin(t*8.5),69,-16));
        tail.setAttribute('d','M-78 -8 C-110 '+(50*Math.sin(t*5))+' -133 '+(-44+21*Math.cos(t*4))+' -151 -31');
      });
    }
    return (x,y,size,angle,t,opacity=1)=>{
      g.setAttribute('opacity',clamp(opacity,0,1));
      if(opacity<=0) return;
      set(g,shift(x,y)+spin(angle)+' scale('+size/300+')');
      for(const update of motions) update(t);
    };
  }

  function sky(c,w,h,t) {
    c.fillStyle=fade(c,0,0,0,h,ink,'#0a1534','#25244e');
    c.fillRect(0,0,w,h);
    for(let k=0;k<320;k++) {
      const x=noise(k)*w, y=noise(k+480)*h;
      disc(c,x,y,0.4+noise(k+7),k%4?'#b5e3ffaf':white);
      if(k%23===0) star(c,x,y,2+Math.sin(t+k),white);
    }
  }

  // Small, repeatable patches of convection rotate at different rates
  // beneath the prominences. No per-frame pixel readback.
  let plasma;
  function sun(c,x,y,r,t,power=0) {
    if(r<1) return;
    if(!plasma) {
      plasma=document.createElement('canvas');
      plasma.width=plasma.height=420;
      const p=plasma.getContext('2d');
      for(let j=0;j<9000;j++) {
        const a=noise(j)*420,b=noise(2*j+91)*420;
        p.fillStyle=j%3?'#ffdf566c':'#ff46079a';
        p.fillRect(a,b+Math.sin(a/16)*6,1+noise(j+7)*6,3);
      }
    }
    c.save(); c.translate(x,y);
    glow(c,0,0,r*2.4,'#ff6008');
    for(let j=0;j<108;j++) {
      const a=t*0.047+j*tau/108, d=r*(1.08+noise(j)*0.41+power*(j%9===0?2.1:0.67));
      poly(c,[polar(0,0,a-0.043,r*0.92),polar(0,0,a,d*(1+0.1*Math.sin(t*3+j))),polar(0,0,a+0.043,r*0.92)],j%9?'#ff7c1835':'#ffcb54ac');
    }
    for(let j=0;j<20;j++) {
      const a=j*2.4+0.063*t;
      const height=1.12+(0.14+power*0.42)*(1+Math.sin(t*1.7+j));
      c.beginPath(); c.moveTo(...polar(0,0,a,r*0.97));
      c.bezierCurveTo(...polar(0,0,a-0.12,r*height),...polar(0,0,a+0.32,r*height),...polar(0,0,a+0.16,r));
      c.strokeStyle='#ff8d21b5'; c.lineWidth=r*0.014; c.stroke();
      c.strokeStyle='#fff2a7'; c.lineWidth=r*0.004; c.stroke();
    }
    const g=c.createRadialGradient(-r*0.24,-r*0.3,0,0,0,r);
    ['#fff8a9','#ffc343','#ff8b09','#ff5311','#fff892'].forEach((s,j)=>g.addColorStop([0,0.4,0.8,0.973,1][j],s));
    disc(c,0,0,r,g); c.clip();
    for(const side of both) {
      c.rotate(side*t*(side>0?0.19:0.08));
      c.drawImage(plasma,-r,-r,r*2,r*2);
    }
    glow(c,0,0,r*1.3,'#fff9b8',power*0.87);
    c.restore();
  }

  function earth(c,x,y,r,t,network=false) {
    c.save(); c.translate(x,y); c.rotate(-0.28);
    glow(c,0,0,r*1.28,'#378bff');
    disc(c,0,0,r,'#177ba5'); c.clip();
    c.scale(r,r);
    for(let i=0;i<56;i++) {
      const a=wrap(noise(i)+t/110)*2-1,b=noise(i+144)*2-1;
      const pts=[];
      for(let k=0;k<26;k++) pts.push(polar(a,b,k*tau/26,(0.03+noise(i+16)*0.16)*(0.4+noise(k+34*i))));
      poly(c,pts,i%2?'#679771':'#96a16a');
    }
    for(let i=0;i<1100;i++) {
      const a=wrap(noise(i)+t/80)*2-1,b=noise(i+870)*2-1+Math.sin(a*8+i%5)*0.07;
      line(c,[[a,b],[a+0.046*noise(i),b+0.009]],'#efffff86',0.006);
    }
    const g=c.createRadialGradient(0.3,-0.63,0,0,0,1);
    ['#d3ffff44','#051a474d','#01081bee','#02325a','#c2ffff'].forEach((s,i)=>g.addColorStop([0,0.35,0.87,0.97,1][i],s));
    disc(c,0,0,1,g);
    for(let j=0;j<210;j++) {
      const a=noise(j+101)*1.6-0.8,b=noise(j+231)*0.9;
      if(Math.sin(14*a)+Math.cos(17*b)>0.37) disc(c,a,b,0.006,gold);
    }
    if(network) for(let j=0;j<17;j++) {
      const a=j*tau/17+t*0.1;
      c.beginPath(); c.ellipse(0,0,0.98,0.48*Math.abs(Math.sin(a))+0.05,a,0,tau);
      c.lineWidth=0.005; c.strokeStyle=colours[j%3]+'98'; c.stroke();
      star(c,...polar(0,0,a,0.85),0.024,colours[j%3]);
    }
    c.restore();
  }

  function eclipse(c,x,y,r,t,open,breakup=0) {
    c.save(); c.translate(x,y); c.rotate(t*0.15);
    for(let i=0;i<18;i++) {
      c.save(); c.rotate(i*tau/18);
      c.translate(r*breakup*(1+noise(i)*3),0); c.rotate(breakup*i);
      c.scale(r,r);
      const a=1-open;
      poly(c,[[a,0],[1,-0.205],[1.07,0],[1,0.205],[a*0.92,0.17*a]],'#101429','#546175',0.01);
      line(c,[[1,-0.13],[0.94,0],[1,0.13]],'#f6333e',0.026);
      if(open>0.48) line(c,[[0.62,0.06],[0.96,0.11]],'#657089',0.014);
      c.restore();
    }
    disc(c,0,0,r*0.15*(1-breakup),ink);
    glow(c,0,0,r*0.12,'#ff2818',1-breakup);
    c.restore();
  }


  function mountains(c,w,h,t,snow=false) {
    const u=Math.min(w,h);
    for(let j=0;j<3;j++) {
      const d=u*(0.28+j*0.074), slide=t*(j+1)*0.84;
      for(let k=-1;k<w/d+2;k++) {
        const n=k+Math.floor(slide)+j*41, x=d*(k-wrap(slide)), y=h*(0.46+j*0.102)-noise(n)*u*0.18;
        const base=h*(0.77+j*0.08);
        const left=[x-d,base], top=[x,y], right=[x+d,base];
        const tint=snow?['#76a6ca','#41658e','#182f53']:['#6c8196','#395467','#16333c'];
        poly(c,[left,top,right],tint[j]);
        poly(c,[top,[x-d*0.1,base],right],'#091d3e66');
        if(snow||j===0) poly(c,[mix(top,left,0.43),top,mix(top,right,0.45),[x+0.12*d,y+0.21*(base-y)],[x,y+0.33*(base-y)],[x-d*0.08,y+0.19*(base-y)]],'#d6f3ffcc');
        for(let l=1;l<10;l++) line(c,[mix(top,left,l/11),[x-0.15*d+l*d/12,base]],'#d6edff2a',1.2);
      }
    }
  }

  // The twelve mirror pivots share the angles and alternating lengths of
  // the actual engraving. Coordinates in this shot are local to its centre.
  function reflector(c, j, t, deploy, shade, focus, burst) {
    const a = j*tau/12, long = j%2===0;
    const reach = (long ? 128 : 98)*deploy;
    const hinge = 139+18*(1-deploy);
    const pitch = (1-deploy)*1.26 + 0.52*Math.sin(1.25*t+a)*(1-focus);
    const glint = Math.cos(2*a-t*1.55+pitch*1.8)**12;
    c.save();
    c.rotate(a);
    c.translate(hinge,0);
    c.rotate((1-deploy)*0.82);
    const d = reach*Math.cos(pitch);
    const half = 3+deploy*(long ? 22 : 17);
    // Telescoping brass rail and articulated mirror with a bevel on both sides.
    line(c,[[-35,0],[d+8,0]],'#080d15',17);
    line(c,[[-34,0],[d+7,0]],'#96663e',9);
    line(c,[[-34,-2],[d+5,-2]],gold,2);
    if (d>1) {
      const hull = [[0,-9],[d*0.33,-half],[d,-half*0.7],[d+9,0],[d,half*0.7],[d*0.33,half],[0,9]];
      const glass = fade(c,0,-half,d,half,'#291b25','#ff8840','#ffecac','#bf5826','#482432');
      poly(c,hull,glass,'#ffcc83',2);
      c.save(); c.clip();
      const gloss = fade(c,0,-half,0,half,'#273e54','#9de6ff','#ffffff','#497988','#1d253d');
      c.fillStyle=gloss; c.fillRect(3,-half,d,2*half);
      for(let n=1;n<=4;n++) {
        const x=d*n/5;
        line(c,[[x,-half],[x+5,half]],'#061424a6',1.6);
        line(c,[[x+1,-half],[x+6,half]],'#ffffffab',0.7);
      }
      const reflected = (0.5+0.52*Math.sin(t*1.6+a))*d;
      poly(c,[[reflected-16,-half],[reflected+1,-half],[reflected+21,half],[reflected,half]],'#fff8e1a5');
      c.fillStyle='rgba(0,5,20,'+shade*0.88+')';
      c.fillRect(-5,-half,d+18,half*2);
      glow(c,d*0.6,0,d,gold,focus);
      c.restore();
      glow(c,d,0,44,gold,glint*(1-shade)+burst*0.7);
      star(c,d,0,glint*12*(1-shade),white);
    }
    disc(c,0,0,10,'#0a0c17'); disc(c,0,0,7,'#ac7953');
    disc(c,0,0,4,shade>0.8?'#b62728':white);
    c.restore();
  }

  function collector(b,t,deploy,shade,focus,burst) {
    // A moving sunlit edge sweeps the grooves like a sundial.
    const sweep = t*0.48-2.7;
    disc(b,0,0,161,fade(b,-93,-132,83,151,'#ffe3a5','#995125','#241925','#bc8154'));
    disc(b,0,0,153,'#131b2a');
    for(let k=0;k<144;k++) {
      const a=k*tau/144;
      line(b,[polar(0,0,a,k%12 ? 141 : 132),polar(0,0,a,150)],
        k%12 ? '#cdab7e' : '#fff5cc',k%12 ? 1 : 3);
    }
    for(let k=0;k<12;k++) {
      const local = rise(t,3.4+k*0.26,5.6+k*0.26)*deploy;
      const shadow = shade*rise(t,12.8+Math.cos(k*tau/12),15.3+Math.cos(k*tau/12));
      reflector(b,k,t,local,shadow,focus,burst);
    }
    disc(b,0,0,124,fade(b,-118,0,118,0,'#263442','#050914','#243044'));
    glow(b,...polar(0,0,sweep,129),118,'#ff9e42',1-shade);
    for(let k=0;k<72;k++) {
      const a=k*tau/72;
      line(b,[polar(0,0,a,90),polar(0,0,a,121)],'#10121e',3);
    }
  }

  // The key sinks behind the lips of the socket. The key remains one SVG
  // throughout the shot, so the ray burst stays registered to the enamel.
  function socket(c,seat) {
    const top=378-258*seat;
    c.save(); c.translate(0,top);
    const metal=fade(c,-100,0,100,0,'#14101d','#ab6943','#ffdd93','#623e36','#1b1828','#b18459','#fff2c5','#392727');
    poly(c,[[-106,19],[-80,-9],[80,-9],[106,19],[90,77],[-90,77]],metal,gold,1.5);
    poly(c,[[-94,22],[-76,4],[76,4],[94,22],[79,63],[-79,63]],'#141b28','#5c4950',2);
    line(c,[[-50,0],[50,0]],ink,10);
    for(const side of both) {
      for(let k=0;k<4;k++) {
        const x=side*(41+k*11);
        line(c,[[x,39],[x+side*7,22]],gold,5);
      }
    }
    for(let j=0;j<3;j++) {
      const x=(j-1)*22;
      disc(c,x,31,9,'#04050c');
      disc(c,x,31,6,colours[j]);
      glow(c,x,31,20,colours[j],seat);
    }
    c.restore();
  }

  function transit(c,t,darkness,release) {
    const r=28+40*rise(t,9,12.8)-40*rise(t,23.1,26.1);
    const pass=rise(t,12.2,17.6);
    const shadow=2.1*r*(pass-1);
    c.save();
    sun(c,0,0,r,t,0.13);
    if (darkness>0) {
      // A single travelling shadow occludes both the enamel and the photosphere.
      c.save();
      c.beginPath(); c.arc(0,0,r+1,0,tau); c.clip();
      disc(c,shadow,0,r*0.99*(1-rise(t,21.7,24.4)),'#050818');
      c.restore();
      const ring=gate(t,15.8,17.6,21.6,24.2);
      for(let k=0;k<108;k++) {
        const a=k*tau/108;
        const f=ring*(0.25+0.75*Math.cos(t*2+4*a)**10);
        glow(c,...polar(0,0,a,r),12,'#fff0b6',f);
      }
      // A thin rim of sunlight persists during totality, then tears open
      // along the three colours reflected from the keyswitch.
      c.globalAlpha*=darkness;
      for(let j=0;j<3;j++) {
        const a=tau*j/3-Math.PI/2;
        const tip=polar(0,0,a,release*r);
        const p=[(j-1)*22,62];
        const point=mix(p,tip,rise(t,18.1,21.9));
        line(c,[p,point],colours[j]+'98',3);
        star(c,...point,6+release*16,colours[j]);
      }
      glow(c,0,0,1.8*r,gold,release);
      star(c,...polar(0,0,-0.37,r),44*gate(t,16,17.1,17.4,18.7),white);
    }
    c.restore();
  }

  async function charge({rotor}) {
    const {w,h,unit:u,vector,play}=stageLayers();
    const box=rotor.getBoundingClientRect();
    const start=[box.left+box.width/2,box.top+146*box.height/545];
    const key=vector(root.SentaiKeys.renderKey('sunvulcan','after'),-120,-146,240,545);
    await play(39000,(b,c,t)=>{
      const inView=gate(t,0,2.1,36.6,39);
      const seat=gate(t,1.3,4.3,35.7,37.5);
      const deploy=gate(t,2.1,4.6,33.4,36.5);
      const shade=gate(t,12.2,16.2,21.8,25.1);
      const release=rise(t,20.8,24.2);
      const focus=gate(t,21.4,26.5,31.6,35.2);
      const burst=gate(t,28.1,29.6,30.1,33.6);
      const centre=mix(start,[w/2,h*(0.264+0.211*seat)],inView);
      const zoom=gate(t,9.3,16.9,21.8,27.1);
      const fitted=lerp(Math.min(w/344,h/645),u/575,deploy);
      const scale=lerp(box.width/240,lerp(fitted,u/244,zoom),inView);
      const angle=3*Math.sin(1.4*t)*gate(t,3,7,10,13);
      // Clip the buried blade at the socket lip rather than masking the background.
      const bladeHeight=146+378-258*seat;
      key.firstElementChild.setAttribute('height',bladeHeight);
      key.firstElementChild.setAttribute('viewBox','0 0 240 '+bladeHeight);
      key.firstElementChild.setAttribute('overflow','hidden');
      set(key,shift(...centre)+spin(angle)+' scale('+scale+')');
      key.setAttribute('opacity',gate(t,0,0.22,38.75,39));
      b.globalAlpha=c.globalAlpha=inView;
      b.fillStyle=fade(b,0,0,w,h,'#050918','#361820','#090f20');
      b.fillRect(0,0,w,h);
      glow(b,...centre,u*0.91,'#c74510',(1-shade)*(0.65+0.35*burst));
      for(let j=0;j<170;j++) {
        const px=noise(j)*w, py=wrap(noise(j+3)-t*(0.016+noise(j)*0.043))*h;
        glow(b,px,py,1+noise(j+27)*5,gold,0.65*(1-shade));
      }
      for(const ctx of [b,c]) {
        ctx.translate(...centre); ctx.rotate(angle*tau/360); ctx.scale(scale,scale);
      }
      collector(b,t,deploy,shade,focus,burst);
      socket(c,seat);
      c.save();
      c.globalAlpha*=shade;
      disc(c,0,0,155,'#010418dc');
      c.restore();
      const sweep=rise(t,5.5,12)*tau;
      for(let j=0;j<12;j++) {
        const a=j*tau/12, r=j%2?46:54;
        const f=rise(sweep,a,a+0.31)*(1-shade);
        const dist=lerp(r,j%2?228:262,deploy);
        const p=polar(0,0,a,dist);
        const rail=polar(0,0,a,r);
        const shine=0.5+0.5*Math.cos(a-sweep);
        if(f>0) {
          c.save(); c.globalAlpha*=f;
          line(c,[polar(0,0,a,35),rail],gold,6);
          line(c,[rail,p],'#ffcd674f',1.5+focus*3);
          star(c,...rail,5+shine**14*20,white);
          const q=mix(p,rail,wrap(t*(0.59+0.34*focus)+j/12));
          glow(c,...q,12+focus*13,gold,0.65);
          c.restore();
        }
        if(burst>0) {
          const radius=dist*(1+burst*(j%2?0.54:1.46));
          const tip=polar(0,0,a,radius);
          const fan=fade(c,0,0,...tip,'#fffbd2','#ffce43','#ff731700');
          poly(c,[polar(0,0,a-0.16,38),tip,polar(0,0,a+0.16,38)],fan);
          line(c,[[0,0],tip],fan,10*burst);
          for(let k=0;k<25;k++) {
            const n=j*25+k, q=wrap(t*(0.4+noise(n))+noise(n+81));
            const pos=polar(0,0,a+0.17*(noise(n+50)-0.5),q*radius);
            star(c,...pos,burst*(2+noise(n+65)*6),gold);
          }
        }
      }
      c.save();
      c.globalAlpha*=gate(t,0.6,2.2,35.7,37.1);
      // The mirrors focus back into the centre before the original twelve rays erupt.
      const flare=gate(t,24.6,27.3,27.38,28.15);
      glow(c,0,0,225,gold,flare*0.86);
      if(t<25) transit(c,t,shade,release);
      else sun(c,0,0,28+burst*66,t,burst);
      c.restore();
      for(let i=0;i<3;i++) {
        const x=(i-1)*22;
        glow(c,x,62,19,colours[i],seat);
        disc(c,x,62,5.5*seat,colours[i]);
      }
    }).finished;
  }

  function clouds(c,w,h,t) {
    const u=Math.min(w,h);
    c.fillStyle=fade(c,0,0,0,h,'#102563','#4ca2d8','#fce6c1');
    c.fillRect(0,0,w,h);
    glow(c,w*0.76,h*0.16,u*0.35,'#fff4c9');
    for(let k=0;k<28;k++) {
      const x=wrap(noise(k+191)-t*(0.025+noise(k)*0.12))*(w+u)-u/2;
      const y=(noise(k+17)*0.6+0.36)*h;
      for(let j=0;j<11;j++) {
        const px=x+u*(j-5)*0.044, py=y+noise(k*17+j)*u*0.08;
        glow(c,px,py,u*(0.08+0.16*noise(j+3*k)),white,0.82);
      }
    }
  }

  function water(c,w,h,t,surface) {
    const u=Math.min(w,h);
    c.save(); c.beginPath();
    for(let k=0;k<=140;k++) {
      const crest=0.009*u*(Math.sin(k/5+t*3)+Math.sin(k/2+t*5)*0.45);
      c.lineTo(w*k/140,surface+crest);
    }
    c.lineTo(w,h); c.lineTo(0,h); c.closePath(); c.clip();
    c.fillStyle=fade(c,0,surface,0,surface+h,'#86f8ec','#067ba4','#062c5b','#010c24');
    c.fillRect(0,surface-0.02*u,w,h*1.5);
    for(let k=0;k<35;k++) {
      const x=noise(k)*w+u*0.14*Math.cos(t+k);
      poly(c,[[x,surface],[x+u*noise(k)*0.09,surface],[x-u*0.42,surface+h*0.82]],'#bfffff10');
    }
    for(let j=0;j<10;j++) {
      const pts=Array.from({length:120},(_,k)=>[w*k/119,surface+u*(0.013*j+0.012*Math.sin(0.3*k+j+t*2))]);
      line(c,pts,'#e6fffa72',1);
    }
    for(let j=0;j<125;j++) {
      const x=wrap(noise(j)-t*0.081)*w, y=surface+wrap(noise(j+27)-t*0.106)*h;
      c.beginPath(); c.arc(x,y,0.7+u*noise(j+35)**6*0.014,0,tau);
      c.strokeStyle='#c5ffff75'; c.lineWidth=1; c.stroke();
    }
    c.restore();
  }

  function spray(c,x,y,u,t,colour) {
    if(t<0||t>3) return;
    c.save(); c.globalAlpha*=1-rise(t,1.1,3);
    for(let j=0;j<230;j++) {
      const a=noise(j)*2-1, v=noise(j+235);
      const dx=x+u*a*0.38*t, dy=y-u*(v*0.82*t-0.4*t*t);
      if(dy>y) continue;
      glow(c,dx,dy,u*0.041*(1-v),colour,0.72);
      line(c,[[dx,dy],[dx-u*a*0.014,dy+u*0.036*(v-t)]],colour,1.7);
    }
    c.restore();
  }

  function forest(c,w,h,t,ground) {
    const u=Math.min(w,h);
    for(let j=0;j<3;j++) {
      const step=u*(0.034+0.023*j), scroll=t*(1.2+j*2.5);
      for(let k=-2;k<w/step+3;k++) {
        const x=step*(k-wrap(scroll)), y=ground+3-u*(2-j)*0.066;
        const d=u*(0.043+0.24*noise(k+Math.floor(scroll)+j*107));
        for(let l=0;l<4;l++) {
          const a=y-d+l*d*0.18,r=step*(0.35+0.19*l);
          poly(c,[[x,a],[x-r,a+d*0.47],[x+r,a+d*0.47]],['#33646a','#103e48','#062428'][j]);
        }
      }
    }
    c.fillStyle=fade(c,0,ground,0,h,'#cba066','#413339',ink);
    c.fillRect(0,ground,w,h-ground);
    for(let k=0;k<85;k++) {
      const x=wrap(noise(k)-t*(0.3+noise(k+7)))*w, y=lerp(ground,h,noise(k+15));
      line(c,[[x,y],[x+u*0.092,y]],'#ffbe624a',2);
    }
  }

  function pursuers(c,w,h,t,sea) {
    const u=Math.min(w,h);
    for(let j=0;j<3;j++) {
      const x=w*(0.12+0.19*Math.sin(t*1.6+j*0.4)), y=h*(0.2+j*0.16+0.051*Math.cos(t*2+j));
      c.save(); c.translate(x,y); c.scale(u/650,u/650);
      if(sea) {
        c.fillStyle='#15203b'; c.beginPath(); c.ellipse(0,0,62,17,0,0,tau); c.fill();
        poly(c,[[-18,0],[-13,-34],[5,-31],[20,0]],ink);
        line(c,[[-46,-6],[33,-6]],'#608da3',3);
      } else {
        poly(c,[[-52,-38],[58,2],[-44,31],[-16,3]],'#384362',ink,3);
        poly(c,[[-37,-9],[68,0],[-37,9]],ink,'#ff6054',2);
        glow(c,-49,0,36,'#ff6836');
      }
      glow(c,31,0,13,'#ff473c'); c.restore();
      const q=wrap(t*(sea?0.43:0.8)+j/3);
      line(c,[[x+w*q,y+u*0.14*q],[x+w*q-u*0.08,y+u*0.14*q]],sea?'#98eafa':'#ff7725',3);
    }
  }

  const plans=new WeakMap();
  function route({stage,start,slot}) {
    plans.set(stage,{start,slot});
    return [slot];
  }

  function trail({stage,pieces,robot,duration}) {
    const {slot,start}=plans.get(stage);
    plans.delete(stage);
    const {w,h,unit:u,vector,play}=stageLayers(), cx=w/2;
    const bounds=stage.getBoundingClientRect(), scale=robot.getScreenCTM().a;
    const screen=p=>[p.x+bounds.left,p.y+bounds.top];
    const [eagle,shark,panther]=colours.map((_,i)=>guardian(vector,i));
    const frame=vector(root.SentaiRobot.render([2],{cradle:false}),-200,-295,400,560);
    for(const p of pieces) p.style.visibility='hidden';
    const job=play(duration,(b,c,t)=>{
      const enter=rise(t,0,2), exit=rise(t,43.8,48), visible=enter*(1-exit);
      const plunge=rise(t,11.2,14.2), deep=gate(t,13.1,16.6,27.8,31.4);
      const coast=rise(t,29.6,32.6), relay=rise(t,39,42.8);
      const ground=h*0.69, wave=lerp(h*0.779,-0.12*h,deep);
      b.globalAlpha=visible;
      clouds(b,w,h,t);
      if(t<11) pursuers(b,w,h,t,false);
      if(t>9.8 && t<33) {
        b.save(); b.globalAlpha*=gate(t,9.8,11.5,30,32.5);
        water(b,w,h,t,wave); b.restore();
      }
      if(deep) {
        b.save(); b.globalAlpha*=deep;
        for(let j=0;j<52;j++) {
          const x=w*wrap(noise(j)*0.39+t/6), y=h*(0.27+0.17*noise(11+j))+u*0.06*Math.cos(t+j);
          poly(b,[[x-6,y-4],[x+11,y],[x-6,y+4],[x-1,y]],'#0119339a');
        }
        pursuers(b,w,h,t,true);
        for(let j=0;j<5;j++) {
          const x=w*wrap(0.33*j-t/5), y=h*(0.25+0.45*noise(j+11))+u*0.063*Math.sin(t*2+j);
          line(b,[[x,h],[x,y]],'#526579',2);
          for(let k=0;k<8;k++) line(b,[[x,y],polar(x,y,k*tau/8,u*0.051)],'#10172c',4);
          disc(b,x,y,u*0.038,ink); glow(b,x,y,u*0.034,'#ff3128');
        }
        b.restore();
      }
      if(coast) {
        b.save(); b.globalAlpha*=coast;
        mountains(b,w,h,t*0.23);
        forest(b,w,h,t,ground);
        if(relay) water(b,w,h,t,h*(1-0.24*relay));
        b.restore();
      }
      const flightX=cx+u*(0.085*Math.sin(t*1.65)+0.024);
      const airY=h*0.425+u*(0.105*Math.cos(1.63*t)+0.085*Math.sin(t*0.7));
      const roll=360*rise(t,5.6,6.9)-360*rise(t,8.1,9.3);
      const pitch=roll-10*Math.sin(t*1.63);
      const birdPos=mix([flightX,airY],[w*1.5,-u*0.34],rise(t,11.2,13.4));
      const inFormation=[cx-u*0.174,h*0.24+u*0.031*Math.sin(t*3)];
      eagle(...mix(birdPos,inFormation,relay),u*(0.72-0.18*relay),pitch,t,visible*(1-gate(t,11.8,13.5,39,42)));
      const swim=[cx+u*0.074*Math.sin(t*1.79),h*0.59+u*0.156*Math.sin(t*1.24)];
      const breach=[cx-u*0.149,h*0.84-u*0.102*Math.abs(Math.sin(t*1.55))];
      const fin=mix(mix([cx-u,h],swim,rise(t,13,16.7)),breach,relay);
      shark(...fin,u*(0.78-0.20*relay),15*Math.cos(t*1.24)-12*relay,t,visible*(gate(t,13,15,28,30)+relay));
      const leap=gate(t,33.2,34.3,34.5,35.4)+gate(t,36.5,37.3,37.4,38.5);
      const stride = 0.136 + 0.018 * Math.cos(t * 17);
      const cat=[cx+u*lerp(0.07*Math.sin(t*1.6)+0.041,0.19,relay),
        ground-u*(stride+0.21*leap)];
      if (coast) {
        b.save(); b.globalAlpha *= coast * (1 - 0.72 * leap);
        b.fillStyle = '#100f22a8';
        b.beginPath(); b.ellipse(cat[0],ground,0.235*u,0.018*u,0,0,tau); b.fill();
        b.restore();
      }
      panther(...cat,u*(0.67-0.087*relay),-16*leap,t,visible*coast);
      const talons=polar(flightX,airY,Math.PI/2+pitch*Math.PI/180,0.093*u);
      const dive=mix(talons,[cx,h*0.7],plunge*plunge);
      const ride=mix(dive,[fin[0]+u*0.076,fin[1]-0.118*u],rise(t,14,17));
      const vent=rise(t,26.6,30.2);
      const airborne=mix(ride,[cx,h*0.16],vent);
      const back=mix(airborne,[cat[0]-u*0.036,cat[1]-u*0.071],rise(t,30.2,32.8));
      const pass=mix(back,[cx,h*0.425],relay);
      // The bay comes into view before the last, accelerating fall.
      const dock=screen(slot);
      const approach=mix(pass,[dock[0],0.14*h],rise(t,43.4,46.35));
      const drop=phase(t,46.35,48)**2;
      const p=mix(mix(screen(start),approach,enter),dock,drop);
      const z=lerp(scale,u/465,visible);
      const tilt=pitch*(1-plunge)+360*rise(t,11.3,15.7)+720*rise(t,27.3,32.5);
      set(frame,shift(...p)+spin(tilt*(1-relay)+1080*relay)+' scale('+z+')');
      c.globalAlpha=visible;
      const idx=t<13?0:t<30?1:2;
      glow(b,...p,u*0.18,colours[idx]);
      for(let i=0;i<3;i++) disc(c,p[0]+(i-1)*z*9,p[1],2.8*z,colours[i]);
      if(t>12 && t<16) spray(c,cx,h*0.72,u,t-13.25,white);
      if(t>25 && t<33) {
        const burst=gate(t,25,27.3,29.5,32.4);
        for(let j=0;j<90;j++) {
          const q=wrap(noise(j)+t*0.55);
          const x=cx+(noise(j+18)-0.5)*q*u*0.79;
          glow(b,x,h-h*q*vent,u*(0.05+q*0.13),q<0.46?'#ff671d':white,burst*0.65);
        }
        spray(c,cx,h*0.78,u,t-28.2,white);
      }
      if(coast && t<40) for(let k=0;k<48;k++) {
        const q=wrap(noise(k)+t*1.3);
        glow(c,cat[0]-u*(0.14+q*0.36),ground-q*noise(k+81)*0.15*u,0.043*u,gold,coast*(1-leap)*(1-q)*0.6);
      }
      if(t>43.5) {
        const power=rise(t,43.5,46.8);
        c.save(); c.globalAlpha=power;
        const length=Math.min(p[1],u*0.62)*drop;
        for(let i=0;i<49;i++) {
          const q=wrap(noise(i)+t*1.2);
          const x=p[0]+(noise(i+81)-0.5)*z*93*(1-q);
          glow(c,x,p[1]-length*q,u*0.058*(1-q),i%3?gold:'#ff4d17',0.65);
        }
        glow(c,...p,u*0.227,gold,0.65+0.35*drop);
        c.restore();
      }
      if(relay) [inFormation,fin,cat].forEach((a,i)=>{
        line(c,[a,p],colours[i]+'73',u*0.015*relay);
        star(c,...mix(a,p,wrap(t*1.7+i/3)),u*0.038*relay,colours[i]);
      });
    },()=>{ for(const p of pieces) p.style.visibility=''; });
    return job.stop;
  }


  function bay(c,w,h,t,thaw) {
    const u=Math.min(w,h), cx=w/2;
    c.fillStyle=fade(c,0,0,0,h,ink,'#163452','#82aabb'); c.fillRect(0,0,w,h);
    for(let j=-5;j<=5;j++) {
      const x=cx+j*u*0.254;
      c.fillStyle=fade(c,x,0,x+u*0.25,0,'#08182a','#32496a','#122235');
      c.fillRect(x,0,u*0.249,h*0.86);
      for(let k=0;k<6;k++) {
        const y=h*0.14*k;
        line(c,[[x,y],[x+u*0.246,y+h*0.14]],'#081628',6);
        line(c,[[x,y],[x+u*0.246,y]],'#536884',2);
      }
      line(c,[[cx+u*j*0.057,h*0.86],[x,h]],'#366288',2);
      glow(c,x,h*0.15,u*0.117,thaw>0.5?gold:aqua,0.52+0.39*thaw);
      line(c,[[x-0.034*u,h*0.15],[x+0.034*u,h*0.15]],white,4);
    }
    if(thaw) {
      c.save(); c.globalAlpha*=thaw;
      c.fillStyle=fade(c,0,0,0,h,'#feefd7','#fca746','#f0793300'); c.fillRect(0,0,w,h);
      for(let j=0;j<13;j++) {
        const x=w*noise(j);
        poly(c,[[x,0],[x+u*0.07,0],[x-u*0.38,h],[x-u*0.69,h]],'#ffeca21c');
      }
      c.restore();
    }
    for(let k=0;k<54;k++) {
      const x=k*w/53, y=(1-thaw)*u*(0.05+noise(k)*0.27);
      poly(c,[[x-w/56,0],[x,y],[x+w/42,0]],'#93deff72','#c3efff96');
      if(thaw>0) {
        const d=wrap(t*0.66+noise(k));
        disc(c,x,y+h*d*d,1+noise(k)*2,'#dbfaffba');
        glow(c,x,h*0.85-d*u*0.26,u*d*0.18,white,0.26*thaw);
      }
    }
  }

  async function land({robot,bbox}) {
    const m=robot.getScreenCTM();
    if(!m) return;
    const {w,h,unit:u,vector,play}=stageLayers();
    const start=[m.e+m.a*(bbox.x+bbox.width/2),m.f+m.d*(bbox.y+bbox.height/2)];
    const body=vector(root.SentaiRobot.render(2),-200,-295,400,560);
    const animals=colours.map((_,i)=>guardian(vector,i));
    const cx=w/2;
    await play(43000,(b,c,t)=>{
      const fadeIn=gate(t,0,1.9,39.5,43), away=gate(t,13.7,16.6,29.7,33.5);
      const impact=1-rise(t,0,1.15);
      const focus=mix(start,[cx+impact*16*Math.sin(t*62),h*0.58],fadeIn);
      const z=lerp(m.a,Math.min(w/372,h/665),fadeIn);
      const thaw=rise(t,32.1,38.2);
      const [x,y]=focus;
      b.globalAlpha=fadeIn;
      bay(b,w,h,t,thaw);
      if(away) {
        b.save(); b.globalAlpha*=away;
        sky(b,w,h,t);
        const globe=gate(t,13.7,16.5,20.6,24.1);
        if(globe) earth(b,cx,h*0.52+u*(1-globe)*0.73,u*0.385,t,true);
        b.restore();
      }
      set(body,shift(x,y)+' scale('+z+')');
      body.setAttribute('opacity',fadeIn*(1-away));
      c.globalAlpha=fadeIn;
      if (impact>0) {
        c.save(); c.globalAlpha=impact;
        glow(c,x,y,u*0.39,gold);
        for(let k=0;k<68;k++) {
          const a=k*2.4;
          const d=u*(0.18+noise(k)*0.48)*(1-impact);
          const tip=polar(x,y,a,d);
          tip[1]+=u*0.29*t*t;
          poly(c,[tip,[tip[0]+8,tip[1]-14],polar(...tip,a+1,17)],'#b3ebffdb',white);
        }
        c.restore();
      }
      if(t<8) {
        const crack=rise(t,0.7,4.5);
        for(let k=0;k<74;k++) {
          const side=k%2?1:-1, q=phase(t,0.6+noise(k+12)*2.75,5.8);
          const dx=x+side*z*(6+noise(k)*24)+side*q*u*(0.16+0.44*noise(k+34));
          const dy=y-z*noise(k+44)*204+u*(q*q*1.2-q*0.52);
          c.save(); c.globalAlpha*=1-q; c.translate(dx,dy); c.rotate(q*k);
          poly(c,[[-15*z,15*z],[0,-34*z],[14*z,12*z]],'#8cddffb2','#dbf8ff');
          c.restore();
        }
        glow(c,x,y,0.48*u,gold,Math.sin(crack*Math.PI));
        spray(c,x,y,u,t-2.8,white);
      }
      const team=gate(t,3.9,6.4,13.8,16.7);
      animals.forEach((show,i)=>{
        const angle=i*tau/3-Math.PI/2;
        const a=polar(x,y,angle,u*0.298);
        a[1]+=Math.sin(t*2+i)*u*0.033;
        const f=gate(t,4+i*1.1,6+i*1.1,13.7,16.5);
        const colour=colours[i];
        show(...a,u*0.474,Math.cos(t+i)*8,t,f);
        if(team && f) {
          const target=[x+(i-1)*z*36,y];
          const link=rise(t,6.4+i*1.74,7.7+i*1.74);
          if(link) {
            line(c,[a,mix(a,target,link)],colour+'8a',7*f);
            for(let j=0;j<9;j++) star(c,...mix(a,target,wrap(t*0.8+j/9)*link),u*0.026*f,colour);
          }
          glow(b,...a,u*0.31,colour,f);
        }
      });
      if(t>12 && t<36.4) {
        const launch=rise(t,14,19.7), burst=gate(t,23.4,26,29,32.8);
        const destroy=rise(t,22.5,25.8), descend=rise(t,29.5,35.9);
        const source=mix([cx,h*0.17],[x,y],descend);
        source[1]+=u*0.33*gate(t,20.6,23,29.5,35.9);
        const r=lerp(u*(0.091+0.155*rise(t,20.5,24.2)),z*12,descend);
        c.save(); c.globalAlpha*=rise(t,13.2,16);
        sun(c,...source,r,t,burst);
        if(destroy<1) {
          c.save(); c.globalAlpha*=1-destroy;
          eclipse(c,...source,r*1.04,t,1,destroy);
          c.restore();
        }
        if(t<24.6) colours.forEach((colour,i)=>{
          const a=[cx+u*(i-1)*0.35,h*0.61];
          const end=mix(a,source,launch);
          line(c,[a,end],colour+'88',u*0.021);
          line(c,[a,end],white,2);
          star(c,...end,u*0.063,colour);
        });
        if(t>22 && t<27) for(let k=0;k<116;k++) {
          const q=rise(t,22+noise(k)*1.8,26.7);
          const p=polar(...source,k*2.4,u*q*(0.42+noise(k+16)));
          star(c,...p,u*0.017*(1-q),gold);
        }
        // Two belts of ejecta curl back towards the photosphere between the rays.
        if(burst) for(let k=0;k<250;k++) {
          const q=wrap(noise(k+131)+t*(0.19+0.12*noise(k)));
          const angle=k*2.4+q*0.48;
          const distance=r*(1+Math.sin(q*Math.PI)*(0.23+noise(k+17)));
          const p=polar(...source,angle,distance);
          const end=polar(...source,angle-0.036,distance-0.04*r*Math.cos(q*Math.PI));
          c.save(); c.globalAlpha*=burst*Math.sin(q*Math.PI);
          line(c,[p,end],k%3?'#ffbc47':'#ff6511',1+noise(k)*1.5);
          glow(c,...p,9,gold,0.65); c.restore();
        }
        if(burst) for(let j=0;j<12;j++) {
          const angle=tau*j/12+0.08*t;
          const a=polar(...source,angle,r*0.87);
          const end=polar(...source,angle,r+burst*u*(j%2?0.48:1.24));
          line(c,[a,end],'#ff973c52',u*0.068*burst);
          line(c,[a,end],'#ffedae',u*0.008*burst);
          star(c,...mix(a,end,wrap(t*0.52+j/4)),u*0.091*burst,white);
        }
        c.restore();
      }
      if(t>33) {
        const online=rise(t,33,36);
        glow(c,x,y,u*0.21,gold,online);
        sun(c,x,y,12*z*online,t,0.15);
        for(let k=0;k<12;k++) {
          const a=rise(t,35+k*0.22,35.5+k*0.22);
          const dy=y-z*(23+16.5*k);
          glow(c,x,dy,z*26,gold,a);
          line(c,[[x-7*z,dy],[x+7*z,dy]],gold+'bf',2*a+0.01);
        }
        for(const side of both) {
          const p=mix([x,y],[x+side*50*z,y],wrap(t*1.2));
          star(c,...p,13*z*online,gold);
        }
      }
    }).finished;
  }

  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:48000,wake:false,easing:'linear',route,trail,land};
  themes.sunvulcan={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
