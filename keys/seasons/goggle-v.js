// Goggle-V (1982) · The Five Jewels. The same five channels run from
// the archive through the apparatus relay to the judges' monitors.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp } = root.SentaiKeyTurnKit;
  const team = ['#ff4258', '#c1c9df', '#449dff', '#ffdb42', '#ff76ba'];
  const gems = ['#ff2355', '#21efac', '#3489ff', '#ffe99e', '#f9cdff'];
  const sites = ['ATLANTIS', 'ANGKOR', 'EGYPT', 'MU', 'MAYA / INCA'];
  const stones = ['RUBY', 'EMERALD', 'SAPPHIRE', 'OPAL', 'DIAMOND'];
  const events = ['ROPE', 'CLUBS', 'HOOP', 'BALL', 'RIBBON'];
  const trials = ['BALANCE', 'FLEXIBILITY', 'STRENGTH', 'COORDINATION', 'STABILITY'];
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
  function caption(c, x, y, value, size, colour = white) {
    c.textAlign = 'center'; c.font = 'bold ' + size + 'px monospace';
    c.fillStyle = colour; c.fillText(value, x, y);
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

  // Two rotating polygon rings form the crown, girdle and pavilion of each
  // cut. Sort the facets by depth, then move the highlights across the faces.
  function jewel(c, x, y, r, i, t) {
    if (r < 0.1) return;
    const n = [6,8,5,12,8][i], colour = gems[i], faces = [];
    c.save(); c.translate(x,y); c.scale(r,r); c.rotate(0.11 * Math.sin(t+i));
    glow(c,0,0,2.1,colour,0.68);
    const ring = (j, top) => {
      const a = (j + (top ? 0.5 : 0)) * tau / n + t * 0.83;
      const d = top ? 0.59 : 1;
      const z = Math.sin(a) * d;
      return [Math.cos(a) * d, (top ? -0.65 : -0.23) + z * 0.32, z];
    };
    const crown = [];
    for (let k=0; k<n; k++) {
      const p = ring(k,false), q = ring(k+1,false), a = ring(k,true), b = ring(k+1,true);
      crown.push(a);
      faces.push([p,q,[0,i===1 ? 0.74 : 1,0]], [p,q,a], [a,b,q]);
    }
    const depth = f => f[0][2]+f[1][2]+f[2][2];
    for (const f of faces.sort((a,b)=>depth(a)-depth(b))) {
      const light = Math.cos(3*f[0][0]+t*1.6+depth(f));
      const pts = f.map(p=>p.slice(0,2));
      poly(c,pts,colour);
      poly(c,pts,light < 0 ? 'rgba(2,4,47,'+(-light*0.76)+')' : 'rgba(255,255,255,'+light*0.82+')','#ffffffa0',0.014);
    }
    poly(c,crown.map(p=>p.slice(0,2)),colour+'9c',white,0.02);
    star(c,...ring(0,true).slice(0,2),0.14+0.27*Math.cos(t*2)**8,white);
    c.restore();
  }

  // A continuous strip with a moving surface normal. Keep a separate edge
  // highlight on the folded side and put alternate loops behind the SVG.
  function silk(back, front, sample, width, t, colour, steps = 136) {
    let last, edge;
    for (let j=0; j<=steps; j++) {
      const u = j/steps, p = sample(u), next = sample(u+0.001);
      const dx = next[0]-p[0], dy = next[1]-p[1], length = Math.hypot(dx,dy)||1;
      const twist = Math.cos(15*u-3*t), spread = (0.16+0.84*Math.abs(twist))*width*Math.sin(Math.PI*u)**0.42;
      const e = [p[0]-dy*spread/length,p[1]+dx*spread/length];
      if (last) {
        const c = p[2]<0 ? back : front;
        poly(c,[last,edge,e,p],colour,colour,0.8);
        poly(c,[last,edge,e,p],twist<0 ? '#36063465' : '#ffffff35');
        line(c,[edge,e],twist<0 ? '#fff7b8c9' : white, Math.max(0.65,width*0.085));
      }
      last = [p[0],p[1]]; edge = e;
    }
  }

  function terminal(c, x, y, size, i, t, score) {
    c.save(); c.translate(x,y); c.scale(size/100,size/100);
    c.fillStyle = fade(c,0,-48,0,51,'#ebdcc5','#48546b','#131b36');
    c.beginPath(); c.roundRect(-49,-46,98,92,7); c.fill();
    c.fillStyle = '#0a1125'; c.fillRect(-46,-43,92,84);
    c.fillStyle = fade(c,0,-26,0,26,'#0d494a','#041426');
    c.beginPath(); c.roundRect(-40,-30,80,56,9); c.fill();
    const boot = rise(t,0.15*i,0.6+0.15*i);
    if (score) caption(c,0,9,t>i*0.32+0.65?'10.0':'--.-',25,gold);
    else {
      c.save(); c.scale(1,boot);
      line(c,Array.from({length:70},(_,k)=>[k-35,Math.sin(t*8+k/4)*Math.sin(k/22)*15]),aqua,1);
      jewel(c,0,-1,18*boot,i,t);
      c.restore();
    }
    for(let k=-28;k<27;k+=3) line(c,[[-36,k],[36,k]],'#04071258',0.8);
    for(const side of [-1,1]) {
      const a = 30*side;
      disc(c,a,34,6,'#8394a6');
      for(let j=0;j<3;j++) disc(c,...polar(a,34,t*3*side+j*tau/3,3.5),1.6,ink);
    }
    caption(c,0,-33,'CPU 0'+(i+1),8,team[i]);
    for(let k=0;k<6;k++) disc(c,k*6-15,34,1.7,k <= boot*6 ? team[i]:ink);
    c.restore();
  }

  function ruins(c, w, h, i, t, scan) {
    const u = Math.min(w,h), horizon = h*0.71, colour = gems[i];
    c.fillStyle = fade(c,0,0,0,h,ink,'#102350','#422748',ink);
    c.fillRect(0,0,w,h);
    glow(c,w*0.5,horizon,u*0.83,colour,0.75);
    for(let k=0;k<140;k++) {
      const x = ((noise(k)+t*0.004)%1)*w;
      disc(c,x,noise(k+38)*horizon,noise(k+227)*1.5,'#cde9ff8d');
    }
    for(let j=0;j<3;j++) {
      const edge = Array.from({length:100},(_,k)=>[w*k/99,horizon-u*(0.32-j*0.087+0.046*Math.sin(k*0.22+j)+0.035*noise(k+j*17))]);
      poly(c,[...edge,[w,horizon],[0,horizon]],['#182349a0','#1c1c3f','#0c112a'][j]);
      line(c,edge,colour+'5e');
    }
    c.save();
    c.translate(w/2,horizon); c.scale(u/510,u/510);
    // The scanner fills in the masonry as it descends through the wireframe.
    const stone = (x,y,width,height) => {
      c.fillStyle = fade(c,x,0,x+width,0,'#657799','#292e52','#090f27');
      if (scan > 1+y/290) c.fillRect(x,y,width,height);
      c.strokeStyle = colour+'a5'; c.lineWidth = 0.78; c.strokeRect(x,y,width,height);
      for(let j=9;j<height;j+=10) line(c,[[x,y+j],[x+width,y+j]],'#b9efff47',0.75);
    };
    for(let k=-12;k<=12;k++) {
      const x = k*23, height = 16+noise(k+101)*40;
      stone(x,-height,21,height);
    }
    if(i===0) {
      for(let j=-4;j<=4;j++) {
        stone(j*34-9,-137,18,137); stone(j*34-13,-142,26,11);
        for(let k=-1;k<=1;k++) line(c,[[j*34+k*5,-130],[j*34+k*5,0]],'#a6b4ce99');
      }
      stone(-165,-153,330,12);
      poly(c,[[-172,-153],[0,-217],[172,-153]],'#273453',colour,2);
      poly(c,[[-126,-161],[0,-206],[126,-161]],ink,gold);
    } else if(i===1) {
      for(let j=-2;j<=2;j++) {
        const y = -103+Math.abs(j)*24, x = j*76;
        stone(x-36,y,72,-y);
        for(let k=0;k<13;k++) stone(x-37+k*2.7,y-10*k,74-k*5.4,10);
        stone(x-6,y-136,12,25);
      }
    } else if(i===2 || i===4) {
      const steps = i===2 ? 37 : 10;
      for(let k=0;k<steps;k++) {
        const width = 175-k*(i===2?4.6:14);
        stone(-width,-(k+1)*202/steps,width*2,202/steps);
      }
      if(i===4) stone(-44,-244,88,42);
      poly(c,[[0,-202],[178,0],[56,0]],'#060a23a6');
      for(let k=0;k<27;k++) line(c,[[-32+k*0.87,-k*7],[32-k*0.87,-k*7]],'#b9ced7af',2);
    } else {
      for(const side of [-1,1]) {
        stone(113*side-18,-216,36,216);
        stone(113*side-31,-196,62,19);
        stone(151*side-10,-155,20,155);
      }
      stone(-182,-224,364,17); stone(-143,-165,286,12);
      poly(c,[[-210,-255],[0,-226],[210,-255],[185,-221],[-185,-221]],ink,gold,2);
    }
    for(let k=0;k<6;k++) stone(-190-k*6,-25+5*k,380+k*12,5);
    c.restore();
    c.fillStyle = fade(c,0,horizon,0,h,'#123650',ink,ink);
    c.fillRect(0,horizon,w,h-horizon);
    for(let j=0;j<115;j++) {
      const y = horizon+u*0.23*noise(j);
      const x = w/2+(noise(j+398)-0.5)*w+Math.sin(t*2+j)*17;
      line(c,[[x,y],[x+u*0.1*noise(j+7),y]],colour+'4a');
    }
    if(scan<1) {
      const sy = horizon-u*0.57*(1-scan);
      line(c,[[0,sy],[w,sy]],aqua,2);
      glow(c,w/2,sy,u*0.14,white);
    }
  }

  function lenses(c,w,h,t,open,readout) {
    const r = Math.min(w*0.222,h*0.27);
    for(const side of [-1,1]) {
      c.save();
      c.translate(w/2+side*(r*1.02+(1-open)*w),h*0.45);
      c.scale(side*r/100,r/100);
      const rim = [[-97,-78],[59,-78],[95,-55],[90,32],[57,68],[-40,68],[-98,8]];
      const metal = fade(c,0,-80,0,80,white,'#727590','#202143','#f7c16d','#9d6685');
      poly(c,rim,'#036a9342',ink,20);
      poly(c,rim,'#13e0ff0b',metal,13); poly(c,rim,'#33d8ff0a',aqua,2);
      c.clip();
      if(readout) readout(side,r);
      for(let j=-90;j<100;j+=5) line(c,[[j,-59],[j,j%20?-55:-49]],aqua,1);
      const x = ((t*88)%285)-150;
      poly(c,[[x,-85],[x+28,-85],[x-28,80],[x-56,80]],'#d6fffd32');
      line(c,[[-20,0],[20,0]],aqua); line(c,[[0,-20],[0,20]],aqua);
      c.restore();
    }
  }

  async function charge({ rotor }) {
    const { w,h,unit:u,vector,play } = stageLayers();
    const key = vector(root.SentaiKeys.renderKey('goggle-v','after'),-120,-103,240,545);
    const box = rotor.getBoundingClientRect();
    const target = [box.left+box.width/2,box.top+103*box.height/545];
    await play(38000,(b,c,t)=>{
      const cx=w/2, cy=h*0.45, show=rise(t,0,0.5), leave=rise(t,36,38);
      const focus=mix([cx,cy],target,leave), z=lerp(Math.min(w/368,h/825),box.width/240,leave);
      const reveal=rise(t,28.5,31.7);
      key.setAttribute('transform',shift(...focus)+' scale('+z*(0.74+0.26*reveal)+')');
      key.setAttribute('opacity',reveal*(1-leave));
      b.globalAlpha=show*(1-leave);
      b.fillStyle=ink; b.fillRect(0,0,w,h);
      const index=Math.min(4,Math.max(0,Math.floor((t-4)/3.8)));
      const local=t-4-index*3.8, scan=rise(local,0,1.65);
      const spread=Math.min(w*0.19,h*0.2);
      if(t>=4) {
        b.save();
        b.globalAlpha*=gate(t,4,4.6,24,27)*(1-0.78*gate(local,3.55,3.8,3.81,4.05));
        ruins(b,w,h,index,t,scan);
        b.restore();
      }
      if(t<4.9) {
        b.save(); b.globalAlpha*=1-rise(t,3.7,4.9);
        for(let k=0;k<35;k++) {
          const y=h*0.55+k*k*h/2600;
          line(b,[[0,y],[w,y]],'#338ba650');
          line(b,[[cx,h*0.55],[w*(k/12-1),h]],'#338ba650');
        }
        caption(b,cx,h*0.25,'FUTURE SCIENCE LAB',u*0.053,aqua);
        caption(b,cx,h*0.32,'CIVILIZATION ARCHIVE',u*0.027,gold);
        for(let k=0;k<50;k++) {
          b.fillStyle=k<50*rise(t,0,3.9)?aqua:'#1c2b45';
          b.fillRect(cx+(k-25)*u*0.014,h*0.69,u*0.012,6);
        }
        b.restore();
      }
      if(t>4 && t<23) {
        caption(b,cx,h*0.102,'0'+(index+1)+'   /   '+sites[index],u*0.052,white);
        caption(b,cx,h*0.161,stones[index],u*0.032,gems[index]);
        const extract=rise(local,1,2.4), store=rise(local,2.7,3.79);
        const p=mix([cx,h*0.58-extract*h*0.21],[cx+spread*(index-2),h*0.875],store);
        jewel(c,...p,u*0.158*extract*(1-store*0.88),index,t);
        for(let j=0;j<60;j++) {
          const q=(noise(j)+t*0.6)%1;
          star(b,cx+(noise(j+40)-0.5)*u*0.5,h*0.6-u*0.36*q,3.8*Math.sin(Math.PI*q),gems[index]);
        }
      }
      const boot=rise(t,3,4.5);
      const join=rise(t,22.7,25.3);
      for(let j=0;j<5;j++) {
        const x=cx+spread*(j-2);
        if(join<1) terminal(b,x,h*(0.48+boot*0.39+join*0.3),spread*0.95,j,t,false);
        if(join>0) {
          const p=mix([x,h*0.87],[cx+(j-2)*spread*0.88,h*0.22],join);
          const aim=[focus[0]+(j-2)*22*z,focus[1]+77*z];
          const q=rise(t,31.3+j*0.48,32.5+j*0.48);
          const v=mix(p,aim,q);
          jewel(c,...v,u*0.076*join*(1-q),j,t);
          const beam=rise(t,27+j*0.2,29+j*0.2);
          if(beam && !leave) {
            const end=mix(v,aim,beam);
            line(c,[v,end],gems[j]+'50',7);
            line(c,[v,end],gems[j],1.8);
            star(c,...end,u*0.039*(1-q)+z*12,team[j]);
          }
        }
      }
      if(t>23.6 && t<31.7) {
        lenses(b,w,h,t,gate(t,23.6,26.1,29.2,31.7),side=>{
          b.save(); b.globalAlpha*=0.75*(1-rise(t,27,29.8));
          b.scale(side,1); b.translate(-118,-113);
          ruins(b,236,218,side<0?1:4,t,1);
          b.restore();
        });
      }
      if(t>30) {
        const width=u*0.047*gate(t,30,31,36.5,38);
        silk(b,c,f=>{
          const a=t*2+f*tau*2.4, loop=rise(t,31,35);
          const y=lerp(0.16*h*Math.sin(2*a),z*(f*338+48),loop);
          return [focus[0]+Math.cos(a)*lerp(u*0.38,62*z,loop),focus[1]+y,Math.sin(a)];
        },width,t,team[4]);
        if(t>34) star(c,...focus,u*0.27*gate(t,34,35.5,35.56,36.7),aqua);
      }
    }).finished;
  }


  function arena(c,w,h,t,crisis,prism=0) {
    const u=Math.min(w,h), cx=w/2, cy=h*0.74;
    c.fillStyle=fade(c,0,0,0,h,ink,'#14224a','#321741','#111738',ink);
    c.fillRect(0,0,w,h);
    glow(c,cx,cy,u*0.82,crisis>0.5?'#c60c53':'#385bdf',0.64);
    for(let j=0;j<7;j++) {
      const x=w*(j+0.5)/7, a=x+Math.sin(t*0.73+j)*0.36*w;
      const colour=team[j%5];
      poly(c,[[x,0],[a-u*0.2,cy],[a+u*0.2,cy]],fade(c,x,0,a,cy,colour+'64',colour+'00'));
      star(c,x,h*0.03,5,colour);
    }
    // Refracting lancets rise individually. Mirrored facets converge on a rose window.
    if(prism>0) {
      c.save(); c.globalAlpha*=prism;
      for(let j=-6;j<=6;j++) {
        const x=cx+j*u*0.12, q=u*0.058;
        const y=cy-prism*(0.61*h-0.027*h*Math.abs(j));
        const colour=gems[(j+10)%5];
        const a=[x,y], left=[x-q,y+q*1.7], right=[x+q,y+q*1.7], base=[x,cy];
        poly(c,[left,a,right,[x+q,cy],[x-q,cy]],fade(c,x,y,x,cy,colour+'a9','#0d224e99'),gold,1.2);
        poly(c,[left,a,base],'#e0faff27','#f7fdea80');
        poly(c,[right,a,base],'#26122d71','#f7fdea80');
        for(let k=0;k<4;k++) {
          const p=mix(base,a,0.13+k*0.17);
          poly(c,[[x-q,p[1]],[x,p[1]-q],[x+q,p[1]],[x,p[1]+q]],colour+'41',white+'99');
        }
        glow(c,x,y,u*0.135,colour,0.8);
      }
      const y=h*0.34;
      for(let j=0;j<30;j++) {
        const a=j*tau/30+t*0.075, r=u*0.305, colour=gems[j%5];
        poly(c,[[cx,y],polar(cx,y,a-0.11,r*0.79),polar(cx,y,a,r),polar(cx,y,a+0.11,r*0.79)],
          fade(c,cx,y,...polar(cx,y,a,r),ink,colour+'bd'),gold,1);
        star(c,...polar(cx,y,a,r),3,white);
      }
      c.restore();
    }
    for(let j=0;j<4;j++) {
      const y=cy-h*0.12+j*h*0.038;
      const pts=[];
      for(let k=0;k<=96;k++) {
        const x=k/96, a=y-h*(x-0.5)**2*0.34;
        pts.push([w*x,a]);
        for(let l=0;l<3;l++) {
          const n=j*370+k*3+l;
          c.fillStyle=noise(n)>0.54 ? team[n%5]+'a3':'#3c527a';
          c.fillRect(w*x,a-6-l*5,1.5+noise(n)*2,2);
        }
      }
      line(c,pts,'#182542',6); line(c,pts,j===3?aqua:'#6881ab',1);
    }
    for(let k=-15;k<=15;k++) {
      line(c,[[cx+k*u*0.042,cy],[cx+k*u*0.195,h]],'#68a7ea36');
      if(k>=0) line(c,[[0,cy+k*k*h/770],[w,cy+k*k*h/770]],'#68a7ea36');
    }
    for(let k=1;k<=5;k++) {
      c.beginPath(); c.ellipse(cx,h*0.805,k*u*0.112,k*h*0.026,0,0,tau);
      c.strokeStyle=k===4?gold:'#9cdfff67'; c.lineWidth=k===4?2:1; c.stroke();
    }
  }

  function club(c,x,y,r,a) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(r,r);
    const chrome=fade(c,-0.16,0,0.16,0,'#111224','#697592',white,'#22273c','#05081a');
    poly(c,[[-0.04,0.7],[-0.065,-0.23],[-0.17,-0.55],[-0.12,-0.92],[0,-1],[0.12,-0.92],
      [0.17,-0.55],[0.065,-0.23],[0.04,0.7]],chrome,white,0.016);
    for(const y of [-0.76,-0.67,-0.32]) line(c,[[-0.12,y],[0.12,y]],gold,0.045);
    disc(c,0,0.7,0.085,white); c.restore();
  }

  function ball(c,x,y,r,squash) {
    c.save(); c.translate(x,y); c.scale(r*(1+squash),r/(1+squash));
    const fill=c.createRadialGradient(-0.39,-0.51,0,0,0,1);
    [white,'#ffeb65','#ffbe00','#ae4704'].forEach((v,j)=>fill.addColorStop(j/3,v));
    disc(c,0,0,1,fill); disc(c,-0.39,-0.5,0.15,white); c.restore();
  }

  function hoop(b,c,x,y,r,a,tilt) {
    for(const side of [-1,1]) {
      const ctx=side<0?b:c;
      ctx.save(); ctx.translate(x,y); ctx.rotate(a);
      const pts=Array.from({length:55},(_,k)=>[r*Math.cos(k*Math.PI/54),side*tilt*r*Math.sin(k*Math.PI/54)]);
      line(ctx,pts,'#2678ff44',r*0.16);
      line(ctx,pts,team[2],r*0.055); line(ctx,pts,'#d3fbff',r*0.015);
      ctx.restore();
    }
  }

  const plans=new WeakMap();
  function route({stage,start,slot}) {
    plans.set(stage,{start,slot});
    return [slot];
  }

  // Each apparatus hands off at the same centre mark. Preserve the entering
  // and exiting angular phase, even during the two mirrored dismounts.
  function routine(t) {
    const sin=Math.sin, cos=Math.cos;
    if(t<4) return [0,0,0];
    if(t<9) {
      const f=phase(t,4,9), a=tau*ease(f);
      return [0.32*sin(a),0.3*(cos(a)-1)*0.5,a];
    }
    if(t<14) {
      const f=phase(t,9,14), a=f*tau;
      return [0.205*sin(a),-0.19*Math.abs(sin(a*2)),tau+tau*ease(f)];
    }
    if(t<19) {
      const f=phase(t,14,19), a=tau*f;
      return [-0.20*sin(a),0.2*sin(2*a),2*tau+a];
    }
    if(t<24) {
      const f=phase(t,19,24), q=(f*3)%1;
      return [0.21*sin(tau*f),0.175*sin(Math.PI*f)-1.25*q*(1-q),3*tau+tau*f];
    }
    if(t<30) {
      const f=phase(t,24,30), a=f*2*tau;
      return [0.27*sin(a),0.19*sin(2*a),4*tau+a];
    }
    if(t<35) {
      const f=phase(t,30,35);
      return [0.055*sin(28*f)*sin(Math.PI*f),0.26*sin(Math.PI*f),6*tau-1.1*sin(Math.PI*f)];
    }
    const f=phase(t,35,41), a=f*tau*2;
    return [0.19*sin(a),0.18*sin(1.5*a),6*tau+a];
  }

  function trail({stage,pieces,robot,duration}) {
    const {start,slot}=plans.get(stage);
    plans.delete(stage);
    const {w,h,unit:u,vector,play}=stageLayers();
    const bounds=stage.getBoundingClientRect(), scale=robot.getScreenCTM().a;
    const screen=p=>[bounds.left+p.x,bounds.top+p.y];
    const from=screen(start), dest=screen(slot), cx=w/2, cy=h*0.49;
    const frame=vector(root.SentaiRobot.render([3],{cradle:false}),-200,-402,400,560);
    const legs=Array.from(frame.querySelectorAll('[data-part-number="3"] > path'),node=>{
      const side=node.getBBox().x<200?-1:1;
      return {node,side};
    });
    const at=t=>{
      const [x,y]=routine(t);
      return mix(mix(from,[cx+x*u,cy+y*u],rise(t,0,3.7)),dest,rise(t,40.8,43));
    };
    for(const p of pieces) p.style.visibility='hidden';
    const clock=play(duration,(b,c,t)=>{
      const active=gate(t,0,1.6,40.1,43), final=gate(t,33.4,35,40,41.6);
      const fail=gate(t,29.7,31.3,32.9,34.9);
      b.globalAlpha=active;
      arena(b,w,h,t,fail);
      if(t<4.5) lenses(c,w,h,t,gate(t,0,1.2,2.6,4.5));
      const [x,y]=at(t), spin=routine(t)[2];
      const z=lerp(scale,u/850,gate(t,0,3,40.6,43));
      frame.setAttribute('transform',shift(x,y)+' rotate('+spin*360/tau+') scale('+z+')');
      const dismount=rise(t,39.6,42.85);
      for(const {node,side} of legs) {
        const f=Math.sin(dismount*Math.PI);
        node.setAttribute('transform',shift(side*154*f,0)+' rotate('+side*dismount*360+' '+(200+side*36)+' 402)');
      }
      const i=t<9?0:t<14?1:t<19?2:t<24?3:4;
      if(t<30) caption(c,cx,h*0.122,t<4?'OPTICAL ARENA':'0'+(i+1)+'   /   '+events[i],u*0.038,team[i]);
      for(let j=0;j<5;j++) {
        const px=cx+(j-2)*u*0.172;
        jewel(b,px,h*0.91,u*(j===i?0.05:0.03),j,t);
        if(final) line(b,[[px,h*0.91],[x,y]],team[j]+'67',1.6);
      }
      for(let j=1;j<=56;j++) {
        const q=at(Math.max(0,t-j*0.014));
        glow(b,...q,u*0.034,team[i],(1-j/57)*0.45);
        if(j%7===0) star(b,...q,5,team[i]);
      }
      b.globalAlpha=c.globalAlpha=active;
      const rope=Math.max(final,gate(t,3.2,4.2,8.8,9.5));
      if(rope) {
        const length=0.39*u*rope;
        for(const side of [-1,1]) {
          const pts=Array.from({length:50},(_,k)=>{
            const q=k/49;
            return [x+(cx-x+side*length*0.41)*q+side*length*0.09*Math.sin(t*7+q*tau)*Math.sin(q*Math.PI),
              y*(1-q)+(cy-length)*q];
          });
          line(b,pts,'#71072c',u*0.014); line(b,pts,team[0],u*0.009); line(b,pts,'#ffb9a3',1);
        }
        silk(b,c,f=>[x+u*0.071*Math.sin(f*12+t),y+(f-0.5)*0.19*u,Math.cos(f*12+t)],u*0.012,t,team[0],64);
      }
      const clubs=Math.max(final,gate(t,8.5,9.3,13.9,14.6));
      if(clubs) for(const side of [-1,1]) {
        const f=((t-9)/2.5+(side===1?0.25:0.75))%1;
        const hit=Math.sin(Math.PI*f)**8;
        const a=x+side*u*(0.168-0.105*hit), d=y+u*0.11*Math.cos(t*3.3);
        club(c,a,d,u*0.124*clubs,t*side*6.1);
        star(c,lerp(x,a,0.58),y,u*0.1*hit,gold);
      }
      const loops=Math.max(final,gate(t,13.6,14.3,18.7,19.5));
      if(loops) for(let k=-1;k<=1;k++) {
        const f=Math.sin(k*1.85+t*2.35), r=(0.163+0.049*f)*u*loops;
        hoop(b,c,x+k*u*0.072,y+u*0.058*f,r,t*1.1+k,0.58+0.37*f);
      }
      const bounce=Math.max(final,gate(t,18.6,19.3,23.9,24.6));
      if(bounce) {
        const q=phase(t,19,24)*3%1, hit=Math.abs(q-0.5)*2;
        for(let k=-1;k<=1;k++) {
          const by=k===0 ? y+u*(0.236-0.105*hit) : cy+u*(0.24-0.17*Math.abs(Math.cos(t*4+k)));
          ball(c,x+k*u*0.154,by,u*bounce*(k===0?0.078:0.042),k===0?0.76*hit**9:0);
        }
      }
      const ribbon=Math.max(final,gate(t,23.1,24.4,30.5,31.8));
      if(ribbon) {
        silk(b,c,f=>{
          const a=18*f-3.1*t, p=at(Math.max(0,t-1.85*f));
          // Narrow the tail on a fast turn. The free end sags behind the catch.
          const sag = 0.073*f*f;
          return [p[0]+u*(0.085+0.065*f)*Math.cos(a),p[1]+u*(0.146*Math.sin(a)*(0.6+0.38*f)+sag),Math.sin(a)];
        },u*0.046*ribbon,t,team[4]);
      }
      if(fail) {
        caption(c,cx,h*0.14,'DEATHDARK   /   SIGNAL LOST',u*0.033,'#ff657e');
        for(let k=0;k<28;k++) {
          const side=k%2?1:-1, py=h*(k/28);
          const edge=cx+side*(cx-u*fail*(0.26+0.16*noise(k+Math.floor(t*8))));
          poly(c,[[cx+side*cx,py],[edge,py+h*0.052],[cx+side*cx,py+h*0.16]],ink,'#c14685',2);
          line(c,[[edge,py],[edge+side*noise(k+16)*150,py]],'#ff135dc2',3);
        }
        for(let j=0;j<5;j++) {
          const amount=rise(t,31.4+j*0.32,32.3+j*0.32);
          const p=[cx+(j-2)*u*0.172,h*0.91];
          const q=mix(p,[x,y],amount);
          line(c,[p,q],team[j],3);
          star(c,...q,u*0.048,team[j]);
        }
      }
      if(final) caption(c,cx,h*0.13,'FIVE   /   IN SYNC',u*0.034,gold);
    },()=>{ for(const p of pieces) p.style.visibility=''; });
    return clock.stop;
  }


  function landingRoutine(b,c,x,hip,floor,u,t,hold,jump) {
    const size=floor-hip;
    const arms=0.34*u;
    for(const side of [-1,1]) {
      const outer=[x+side*arms,hip-size*0.28];
      const target=[x+side*0.048*u,hip];
      const a=mix(outer,target,hold);
      const apparatus=side<0?team[0]:team[1];
      line(b,[outer,a],apparatus+'77',4);
      if(side===1) {
        club(c,...a,0.105*u,t*3*(1-hold)+0.52);
        club(c,...outer,0.105*u,Math.sin(t*6)-0.9);
      } else {
        const pts=Array.from({length:70},(_,k)=>{
          const f=k/69, p=mix(outer,a,f);
          return [p[0],p[1]+Math.sin(f*Math.PI)*u*0.15*(1-hold)];
        });
        line(c,pts,team[0],4);
      }
    }
    hoop(b,c,x,hip+size*(0.44+0.31*Math.cos(t*2)),0.203*u,0.4*Math.sin(t*2),0.24+0.16*Math.cos(t*3));
    ball(c,x+0.22*u*Math.cos(t*2),floor-0.045*u-u*0.145*Math.abs(Math.sin(t*2)),u*0.044,0.34*Math.cos(t*2)**16);
    silk(b,c,f=>{
      const a=15*f+t*3, d=u*(0.27-hold*0.17);
      return [x+d*Math.cos(a),lerp(hip-0.16*u,floor,f)+0.063*u*Math.sin(a),Math.sin(a)];
    },u*0.028,t,team[4]);
    if(jump) {
      const a=phase(t,23.9,26.2)*tau;
      const pts=Array.from({length:85},(_,j)=>{
        const f=j/84;
        return [x+(f-0.5)*u*0.69,hip-Math.cos(a)*Math.sin(Math.PI*f)*size*1.36];
      });
      line(Math.sin(a)<0?c:b,pts,team[0],5);
    }
  }

  async function land({robot,bbox}) {
    const m=robot.getScreenCTM();
    if(!m) return;
    const {w,h,unit:u,vector,play}=stageLayers(), cx=w/2;
    const origin=[m.e+(bbox.x+bbox.width/2)*m.a,m.f+(bbox.y+bbox.height/2)*m.d];
    const body=vector(root.SentaiRobot.render(3),-200,-402,400,560);
    const legs=Array.from(body.querySelectorAll('[data-part-number="3"] > path'),node=>{
      const box=node.getBBox();
      return {node,side:box.x<200?-1:1,lower:box.y>406};
    });
    const s=Math.min(w/480,h/680);
    await play(39000,(b,c,t)=>{
      const focus=gate(t,0,2.1,36,39), z=lerp(m.a,s,focus);
      const [x,y]=mix(origin,[cx,h*0.787-108*s],focus);
      const floor=y+108*z;
      const prism=gate(t,15.4,21.7,33.9,37.4);
      b.globalAlpha=focus;
      arena(b,w,h,t,0,prism);
      const test=gate(t,2,3.5,11.5,13);
      const lean=gate(t,10.5,13.8,14.4,17.9);
      const steady=gate(t,13,14.5,16.2,18.3);
      const crouch=gate(t,23,23.9,24,24.34)+0.7*gate(t,25.84,26.1,26.2,26.9);
      const vault=phase(t,24.15,26.05);
      const lift=4*vault*(1-vault)*u*0.238;
      const tip=lean*18+test*4.8*Math.sin(t*2.1);
      const strain=crouch*0.23+0.14*gate(t,4.4,5,7.3,8.2)*Math.sin(t*3)**2;
      const joint=gate(t,2,2.9,10,11.7)*Math.sin(t*3.4)*14;
      body.setAttribute('opacity',focus);
      body.setAttribute('transform',shift(x,floor-lift)+' rotate('+tip+') scale('+z+' '+(z*(1-strain))+') translate(0 -108)');
      for(const {node,side,lower} of legs) {
        const px=side<0?165:235;
        const pivot=joint*side;
        node.setAttribute('transform','rotate('+pivot+' '+px+' 300)'+(lower?' rotate('+(-2*pivot)+' '+px+' 412)':''));
      }
      c.globalAlpha=focus;
      const hip=floor-lift-210*z*(1-strain);
      const pivot=x+Math.sin(tip*Math.PI/180)*210*z;
      glow(b,x,floor,u*0.21,aqua,0.38+0.42*Math.sin(t*2)**2);
      if(t<18.5) {
        const j=Math.floor(clamp((t-1)/2,0,4));
        const scan=phase(t,1+2*j,3+2*j);
        const brace=1-rise(t,9.7,11.8);
        for(const side of [-1,1]) {
          const edge=x+side*(z*61+(1-brace)*w*0.57);
          line(c,[[edge+side*w,hip],[edge,hip]],'#43516e',18);
          line(c,[[edge+side*w,hip-4],[edge,hip-4]],'#c1e5fb',3);
          line(c,[[edge,hip-17],[edge,hip+17]],gold,8);
        }
        for(let k=0;k<5;k++) {
          const a=[cx+(k-2)*u*0.166,h*0.128];
          jewel(c,...a,u*(k===j?0.068:0.042),k,t);
          if(k===j && t<11.2) {
            const end=mix(a,[pivot,hip],scan);
            line(c,[a,end],gems[j]+'88',2);
            star(c,...end,u*0.049,team[j]);
          }
        }
        caption(c,cx,h*0.063,t<11?'0'+(j+1)+'   /   '+trials[j]:t<15?'SUPPORT RELEASED':'BALANCE RESTORED',u*0.034,lean>0.6?team[0]:aqua);
      }
      if(t>11 && t<28) {
        b.save(); c.save();
        b.globalAlpha=c.globalAlpha=gate(t,11,13.4,26.2,28);
        landingRoutine(b,c,pivot,hip,floor,u,t,steady,t>23.9 && t<26.2);
        b.restore(); c.restore();
      }
      if(t>18 && t<24) {
        for(let i=0;i<5;i++) {
          const a=t*1.6+i*tau/5;
          const p=[cx+u*0.348*Math.cos(a),h*0.414+u*0.213*Math.sin(a)];
          const ctx=Math.sin(a)<0?b:c;
          jewel(ctx,...p,u*0.066*gate(t,18,19,23,24),i,t);
          line(ctx,[p,[cx,h*0.34]],gems[i]+'95',2);
        }
      }
      if(t>25.92 && t<28.2) {
        const f=phase(t,25.92,28.2);
        for(let k=0;k<190;k++) {
          const a=noise(k+62)-0.5;
          const px=x+u*a*(0.2+1.2*f), py=floor-u*(0.25+0.68*noise(k))*f*(1-f);
          glow(c,px,py,8+noise(k+21)*8,team[k%5],1-f);
        }
      }
      // Five paths trace the key's chevron. The jump resolves before the
      // scoring monitors arrive, leaving the unaided pose legible.
      if(t>26.2 && t<34) {
        const brightness=gate(t,26.2,27,31.4,34);
        for(let i=0;i<5;i++) {
          const travel=rise(t,26.2+0.32*i,29.2+0.32*i);
          const pts=[];
          for(let j=0;j<=100*travel;j++) {
            const q=j/50-1;
            pts.push([cx+u*0.424*q,h*0.605-u*Math.abs(q)*0.37+(i-2)*u*0.024]);
          }
          const ctx=i%2?b:c;
          ctx.save(); ctx.globalAlpha*=brightness;
          line(ctx,pts,team[i]+'42',u*0.054);
          line(ctx,pts,team[i],u*0.018); line(ctx,pts,white,1.3);
          star(ctx,...pts[pts.length-1],u*0.068,team[i]); ctx.restore();
        }
      }
      if(t>30) {
        const down=gate(t,30,31.5,35.9,38.4);
        for(let j=0;j<5;j++) terminal(c,cx+(j-2)*u*0.19,h*(0.14-(1-down)*0.34),u*0.18,j,t-31,true);
        for(let j=0;j<360;j++) {
          const f=phase(t,31.4+noise(j)*2,35.9+noise(j+519)*2.6);
          if(!f||f===1) continue;
          c.save(); c.translate(w*noise(j+42)+u*0.1*Math.sin(t*3+j),h*f**1.36);
          c.rotate(j+t*3); c.fillStyle=team[j%5]; c.fillRect(-3,-4,6*Math.sin(j+t*4),9); c.restore();
        }
      }
    }).finished;
  }

  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:43000,wake:false,easing:'linear',route,trail,land};
  themes['goggle-v']={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
