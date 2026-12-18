// Denziman (1980) — The Last Signal. One facility, one current, one caretaker.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff', aqua = '#8fe2e0';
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

  const blue = '#52bcff', copper = '#e78648', night = '#020711';
  const sides = [-1,1];
  const spin = (a,x=0,y=0) => ' rotate('+a+' '+x+' '+y+')';
  const set = (node,s) => node.setAttribute('transform',s);
  const wrap = a => a-Math.floor(a);

  // A ceramic rescue dog with sprung hocks and a hinged grabber in its jaw.
  // Foot coordinates are relative to the floor. The contacts returned here
  // drive the free end of the cable and the final spark at the antenna.
  function caretaker(vector) {
    const dog=vector(), group=p=>svgEl('g',{},p);
    const shell='#dce7df', alloy='#425673', graphite='#102337', trim='#e38535';
    const shape=(p,d,fill=shell,stroke=graphite,width=2)=>
      svgEl('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},p);
    const pin=(p,x,y,r,fill)=>svgEl('circle',{cx:x,cy:y,r,fill},p);
    function joint(p,x,y,r) {
      pin(p,x,y,r,graphite); pin(p,x,y,r*0.73,alloy);
      pin(p,x,y,r*0.42,trim); pin(p,x-1,y-1,r*0.18,white);
    }
    const body=group(dog), tail=group(body);
    shape(tail,'M-43 -66 Q-84 -58 -91 -98 L-81 -101 Q-76 -74 -42 -80Z',trim);
    shape(tail,'M-87 -85 Q-99 -96 -88 -113 L-77 -102 -78 -91Z');
    const legs=[];
    function leg(front,far) {
      const thigh=group(dog), shin=group(thigh), paw=group(shin);
      const enamel=far?'#748398':shell;
      shape(thigh,'M-12 -4 Q0 -18 12 -4 L7 31 -7 31Z',enamel);
      shape(thigh,'M-7 2H7L3 20H-4Z',alloy);
      shape(shin,'M-7 29 L-5 58 H6 L7 29Z',graphite);
      shape(shin,'M-9 40 H9 L7 61 H-7Z',enamel);
      shape(paw,'M-8 55 L9 55 18 63 16 68 H-10Z',enamel);
      shape(paw,'M-10 64 H17 V69 H-10Z',graphite);
      joint(shin,0,30,8); joint(thigh,0,0,11);
      legs.push({front,far,thigh,shin,paw});
    }
    leg(true,true); leg(false,true);
    shape(body,'M-56 -78 Q-44 -102 -5 -87 L38 -95 54 -73 35 -48 -33 -47 -57 -62Z',alloy);
    shape(body,'M-57 -74 L-43 -94 -4 -92 20 -99 38 -82 25 -63 -36 -60Z');
    shape(body,'M-35 -84 H15 L9 -68 H-30Z',graphite);
    for(let i=0;i<5;i++) shape(body,'M'+(-29+i*8)+' -80 l-2 9 h5 l2 -9Z',i<3?aqua:trim,'none');
    shape(body,'M13 -89 L31 -112 56 -99 43 -67Z',graphite);
    shape(body,'M18 -98 L25 -108 53 -88 48 -77Z',trim);
    leg(false,false); leg(true,false);
    const head=group(body), ear=group(head), jaw=group(head), mast=group(head);
    shape(head,'M64 -119 L76 -148 87 -140 83 -113Z',alloy);
    shape(mast,'M38 -113 L23 -151', 'none',shell,3);
    pin(mast,23,-151,5,gold);
    shape(jaw,'M68 -88 L108 -87 101 -75 71 -76Z',trim);
    shape(head,'M27 -100 L33 -124 55 -135 80 -128 94 -110 87 -86 61 -80 39 -87Z');
    shape(head,'M46 -113 Q69 -128 89 -116 L97 -101 80 -92 54 -96Z',graphite);
    const eyes=group(head);
    for(const x of [63,83]) {
      pin(eyes,x,-106,6,'#16758b'); pin(eyes,x,-106,4,aqua); pin(eyes,x+1,-108,1.8,white);
    }
    shape(head,'M66 -96 L104 -99 111 -88 97 -82 75 -85Z');
    shape(head,'M96 -100 L112 -101 114 -92 102 -89Z',graphite);
    shape(ear,'M40 -110 L17 -134 10 -123 21 -86 34 -91Z',trim);
    shape(ear,'M30 -111 L17 -124 23 -98Z',graphite);
    joint(head,38,-105,12);
    return (x,y,size,t,{run=0,sit=0,sleep=0,look=0,bite=0,wag=0,alpha=1,shake=0}={})=>{
      const a=t*10, z=size/220;
      const bob=run*4*Math.sin(2*a)+shake*3*Math.cos(t*38)+sleep*31+sit*9;
      const tilt=look+shake*12*Math.sin(t*31);
      set(dog,shift(x,y)+' scale('+z+')');
      dog.setAttribute('opacity',clamp(alpha,0,1));
      set(body,shift(0,bob)+spin(-sit*18,31,-70));
      set(head,spin(tilt,44,-91));
      set(jaw,spin(bite*19,73,-85));
      set(ear,spin(12*Math.cos(t*3)-sleep*64+run*17*Math.sin(a),35,-104));
      set(mast,spin(7*Math.sin(t*3.5),38,-113));
      set(tail,spin(-sleep*33+Math.sin(t*(4+wag*9))*(5+wag*36),-47,-69));
      set(eyes,'translate(0 -106) scale(1 '+(0.18+0.82*Math.min(1,Math.abs(Math.cos(t*1.21))*14))+') translate(0 106)');
      eyes.setAttribute('opacity',1-sleep);
      for(const {front,far,thigh,shin,paw} of legs) {
        const q=a+(front?0:Math.PI)+(far?Math.PI:0);
        const fold=sleep*50+sit*(front?18:55);
        const bend=run*31*Math.cos(q)+fold*(front?1:-1);
        const hip=run*38*Math.sin(q)+bend;
        const knee=-1.86*bend;
        set(thigh,shift((front?32:-37)+(far?9:0),-68+bob+(front?0:sit*18))+spin(hip));
        set(shin,spin(knee,0,30));
        set(paw,spin(-hip-knee,0,59));
      }
      const rotate=(p,a,x,y)=>polar(x,y,Math.atan2(p[1]-y,p[0]-x)+a*tau/360,Math.hypot(p[0]-x,p[1]-y));
      const world=p=>{
        const q=rotate(rotate(p,tilt,44,-91),-sit*18,31,-70);
        return [x+q[0]*z,y+(q[1]+bob)*z];
      };
      return {jaw:world([106,-84]), antenna:world(rotate([23,-151],7*Math.sin(t*3.5),38,-113))};
    };
  }

  function plate(c,x,y,w,h,paint='#3d5063') {
    c.fillStyle=night; c.fillRect(x-1,y-1,w+2,h+2);
    c.fillStyle=fade(c,x,y,x,y+h,'#768491',paint,'#152436');
    c.fillRect(x,y,w,h);
    c.fillStyle='#bac8cd7f'; c.fillRect(x,y,w,1.4);
    if(w>28&&h>10) for(const dx of [6,w-6]) disc(c,x+dx,y+h/2,2.3,night);
  }

  function wheel(c,x,y,r,a) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(r,r);
    for(let j=0;j<20;j++) {
      c.rotate(tau/20); c.fillStyle='#48586b'; c.fillRect(-0.075,0.81,0.15,0.19);
    }
    disc(c,0,0,0.88,'#607189'); disc(c,0,0,0.79,'#233448');
    disc(c,0,0,0.69,night);
    for(let j=0;j<6;j++) line(c,[[0,0],polar(0,0,j*tau/6,0.78)],'#53637a',0.14);
    disc(c,0,0,0.32,'#a36239'); disc(c,0,0,0.2,night);
    c.restore();
  }

  // Midpoint displacement with repeatable forks. Return strokes reuse the
  // exact path of the leaders instead of changing shape at the join.
  function bolt(c,a,b,seed,size,progress=1,colour=blue,depth=2) {
    if(progress<=0||size<=0) return;
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length<1) return;
    let pts=[a,b];
    for(let level=0;level<(depth?5:3);level++) {
      const next=[];
      for(let i=0;i<pts.length-1;i++) {
        const p=pts[i],q=pts[i+1],v=(noise(seed+51*level+i)-0.5)*0.64;
        next.push(p,[(p[0]+q[0])/2+v*(p[1]-q[1]),(p[1]+q[1])/2+v*(q[0]-p[0])]);
      }
      next.push(b); pts=next;
    }
    const path=pts.slice(0,1+Math.floor((pts.length-1)*progress));
    if(path.length<2) return;
    line(c,path,colour+'30',size*8); line(c,path,colour+'b5',size*2.7); line(c,path,white,size);
    if(depth) for(let k=4;k<path.length-1;k+=8) {
      const dir=Math.atan2(b[1]-a[1],b[0]-a[0])+(noise(seed+k)>0.5?1:-1)*(0.46+noise(seed+113*k));
      bolt(c,pts[k],polar(...pts[k],dir,length*0.26),seed*2+k,size*0.46,
        Math.min(1,(path.length-k)/8),colour,depth-1);
    }
  }

  function sparks(c,p,t,r,seed) {
    if(t<0||t>1.4) return;
    const u=t/1.4;
    glow(c,...p,r*(1-u)**4,blue);
    for(let k=0;k<62;k++) {
      const a=noise(k+seed)*tau, v=noise(k*7+seed)*r;
      const at=f=>[p[0]+v*Math.cos(a)*f,p[1]+v*Math.sin(a)*f+r*1.1*f*f];
      line(c,[at(u),at(u+0.067*(1-u))],k%3?gold:white,1.8*(1-u)+0.1);
    }
  }

  function cable(c,a,b,sag,width,colour='#2b4259') {
    const pts=Array.from({length:35},(_,k)=>{
      const q=k/34, p=mix(a,b,q);
      p[1]+=4*q*(1-q)*sag; return p;
    });
    line(c,pts,night,width+3); line(c,pts,colour,width);
    line(c,pts.map(([x,y])=>[x,y-width*0.27]),'#96afc56e',width*0.12);
  }

  // Layered service gallery. Distant bays, conduit racks, cable loops,
  // suspended chains and machinery share one travelling camera.
  function gallery(c,w,h,t,travel,power,corrupt=0) {
    const u=Math.min(w,h), floor=h*0.79;
    c.fillStyle=fade(c,0,0,0,h,night,'#14283a','#071322',night);
    c.fillRect(0,0,w,h);
    const step=u*0.43, pan=travel*0.64;
    for(let k=-1;k<w/step+2;k++) {
      const x=(k-wrap(pan))*step,n=k+Math.floor(pan);
      const live=clamp(power*1.7-0.67*noise(n+58),0,1);
      const colour=corrupt>0.4?'#ff3859':blue;
      c.fillStyle=fade(c,x,0,x+step,0,'#050b19','#263f56','#0c1d2a');
      c.fillRect(x,0,step-1,floor);
      for(let j=0;j<6;j++) {
        const y=floor*j/6;
        line(c,[[x,y],[x+step,y+floor/6]],'#08141f',8);
        plate(c,x,y,step,6);
        for(let l=0;l<6;l++) disc(c,x+step*0.5+9*l,y+16,1.6,l<live*7?colour:'#121a26');
      }
      wheel(c,x+step*0.49,h*0.395,u*0.144,t*live*0.83+n);
      for(let j=0;j<4;j++) {
        const dx=x+j*7;
        line(c,[[dx,0],[dx,floor]],j%2?'#2f4557':'#102539',6);
        for(let l=0;l<4;l++) plate(c,dx-4,l*h*0.22+34,9,8);
      }
      const light=[x+step*0.55,h*0.155];
      glow(c,...light,u*0.27,colour,live);
      if(live>0.1) {
        poly(c,[light,[light[0]-u*0.24,floor],[light[0]+u*0.24,floor]],fade(c,0,light[1],0,floor,colour+'47',colour+'00'));
        line(c,[[light[0]-22,light[1]],[light[0]+22,light[1]]],white,3);
      }
    }
    for(let j=0;j<3;j++) plate(c,0,h*(0.035+j*0.026),w,10,j===1?'#965738':'#46536b');
    for(let j=-1;j<w/step+2;j++) {
      const x=(j-wrap(travel))*step;
      const n=j+Math.floor(travel);
      cable(c,[x,h*0.08],[x+step,h*0.08],u*(0.045+0.18*noise(n+7)),5);
      const end=h*(0.14+noise(n+32)*0.19);
      for(let k=0;k<end;k+=11) {
        const swing=0.09*Math.sin(t*1.5+n)*k*(1+power*1.5);
        c.beginPath(); c.ellipse(x+swing,k,k%2?2:4,7,0,0,tau);
        c.strokeStyle='#627285'; c.lineWidth=2; c.stroke();
      }
    }
    c.fillStyle=fade(c,0,floor,0,h,'#273e50','#050d18'); c.fillRect(0,floor,w,h-floor);
    for(let k=-15;k<=15;k++) {
      const dx=k-wrap(travel);
      line(c,[[w/2+dx*u*0.115,floor],[w/2+dx*u*0.28,h]],'#071424',2);
    }
    plate(c,0,floor,w,9);
    for(let k=0;k<110;k++) {
      const x=wrap(noise(k)-travel*0.42+t*0.01)*w;
      const y=wrap(noise(k+54)+t*(0.018+noise(k)*0.025))*h;
      disc(c,x,y,0.4+noise(2*k)*1.3,'#d0eaff6c');
    }
    c.fillStyle='rgba(0,4,14,'+(0.57-0.39*power)+')'; c.fillRect(0,0,w,h);
  }


  // Orient each filing with the field of two opposing poles. The tiny
  // transverse drift lets the direction remain legible during reversal.
  function field(c,x,y,r,t,strength,flip=0) {
    if(strength<=0) return;
    c.save(); c.globalAlpha*=strength;
    c.translate(x,y);
    for(let j=0;j<1600;j++) {
      const a=noise(j+99)*tau,d=Math.sqrt(noise(5*j+6));
      const px=d*Math.cos(a)*1.12, py=d*Math.sin(a)*0.84+0.028*Math.sin(t*2+j);
      let dx=0,dy=0;
      for(const sign of sides) {
        const rx=px-sign*0.6, ry=py-sign*flip*0.23;
        const s=sign/(0.006+rx*rx+ry*ry)**1.5;
        dx+=rx*s; dy+=ry*s;
      }
      const dir=Math.atan2(dy,dx), pos=[px*r,py*r];
      const lit=wrap(d-t*0.48)<0.095;
      line(c,[pos,polar(...pos,dir,r*(0.011+noise(j+7)*0.03))],lit?white:(j%2?blue:'#b1dcff9e'),lit?1.6:0.9);
    }
    c.restore();
  }

  // Draw the current along the actual enamel traces, in key coordinates.
  const traces=[
    [[44,70],[60,70],[72,82],[72,118]], [[46,140],[66,140],[78,152]],
    [[196,64],[196,96],[184,108]], [[200,128],[200,160],[188,172]],
    [[58,100],[70,100]], [[170,40],[170,60]]
  ];
  const flash=[[140,40],[82,122],[114,122],[92,176],[164,96],[130,96],[158,40],[140,40]];
  function trace(c,pts,u,colour,width) {
    const travel=clamp(u,0,1)*(pts.length-1);
    const j=Math.min(pts.length-2,Math.floor(travel));
    const p=mix(pts[j],pts[j+1],travel-j);
    const path=[...pts.slice(0,j+1),p];
    line(c,path,colour+'49',width*5);
    line(c,path,colour,width*2);
    line(c,path,white,width);
    return p;
  }

  function consoleEdges(w,h) {
    return Array.from(document.querySelectorAll?.('#hq .frame, #robot, .bench')||[])
      .map(n=>n.getBoundingClientRect())
      .filter(r=>r.width>0&&r.top<h&&r.bottom>0)
      .map(r=>[Math.max(2,r.left),Math.max(2,r.top),Math.min(w-2,r.right),Math.min(h-2,r.bottom)]);
  }

  function blackout(c,w,h,start,boxes,t) {
    const power=rise(t,0,2.4);
    c.fillStyle='rgba(0,3,9,'+power*0.91+')'; c.fillRect(0,0,w,h);
    boxes.forEach(([x,y,r,b],i)=>{
      const dim=rise(t,0.13+i*0.27,0.69+i*0.27);
      c.fillStyle='rgba(0,4,12,'+dim*0.72+')'; c.fillRect(x,y,r-x,b-y);
      if(dim>0&&dim<1) line(c,[[x,lerp(y,b,dim)],[r,lerp(y,b,dim)]],aqua,2);
    });
    const [l,top,r,bottom]=boxes.at(-1)||[8,8,w-8,h-8];
    const points=[start,[start[0],bottom],[r,bottom],[r,top],[l,top],[l,bottom],[w/2,bottom],[w/2,h/2]];
    const p=trace(c,points,rise(t,1.7,6.55),blue,1.3);
    star(c,...p,14+4*Math.sin(t*14),aqua);
    if(t>5.6) {
      const d=rise(t,6,9.2)*w/2;
      for(const side of sides) {
        const x=w/2+side*d;
        plate(c,side<0?x-w/2:x,0,w/2,h,'#091021');
        plate(c,x-11,0,22,h);
        for(let j=0;j<h;j+=42) line(c,[[x-7,j],[x+7,j+18]],gold,6);
        for(let j=0;j<10;j++) {
          const y=(j+0.5)*h/10;
          line(c,[[x+side*20,y],[x+side*w*0.44,y]],'#030b17',3);
          disc(c,x+side*28,y-10,4,copper);
        }
      }
      glow(c,w/2,h/2,130,blue,1-rise(t,6,8.6));
    }
  }

  async function charge({rotor}) {
    const {w,h,unit:u,vector,play}=stageLayers();
    const box=rotor.getBoundingClientRect(), boxes=consoleEdges(w,h);
    const start=[box.left+box.width/2,box.top+box.height*110/545];
    const dog=caretaker(vector);
    const key=vector(root.SentaiKeys.renderKey('denziman','after'),-120,-110,240,545);
    const cx=w/2, ground=h*0.79;
    await play(42000,(b,c,t)=>{
      const open=rise(t,5.4,6.2), power=rise(t,23.9,27.4);
      const pan=rise(t,7,14)*1.2+rise(t,18,24)*0.63+rise(t,26,32)*1.1;
      if(open) gallery(b,w,h,t,pan,0.12+power*0.76);
      if(t<9.3) {
        c.save(); c.globalAlpha=1-rise(t,8.7,9.3);
        blackout(c,w,h,start,boxes,t); c.restore();
      }
      const keyShow=rise(t,28,32), keyOut=rise(t,39.6,42);
      const centre=mix([cx,h*0.355],[cx,h*0.64],keyOut);
      const z=Math.min(w/364,h/782)*(0.28+0.72*keyShow)*(1-keyOut*0.92);
      set(key,shift(...centre)+' scale('+z+')');
      key.setAttribute('opacity',keyShow*(1-keyOut));
      const awake=rise(t,12.2,15.1);
      const follow=rise(t,16.2,19.7), carry=rise(t,21.2,24.3);
      const jump=Math.sin(Math.PI*phase(t,17.5,18.8));
      const dogX=cx+u*(-0.31+0.17*follow+0.26*carry-0.44*rise(t,25,31));
      const dogSize=u*(0.43+0.18*gate(t,10,13,15,18)-0.15*power);
      const dogY=ground-u*0.14*jump;
      const run=gate(t,16,16.7,19,19.9)+gate(t,21,21.6,23.6,24.4);
      const pose=dog(dogX,dogY,dogSize,t,{
        sleep:1-awake,run,alpha:gate(t,10,13,37,41),
        bite:gate(t,19,19.9,20.4,21)+gate(t,24.1,24.35,24.7,25),
        look:23*gate(t,18.8,20,20.9,22)-22*power,
        shake:gate(t,14.3,14.7,15.5,16.1),wag:power*0.42
      });
      if(t>7&&t<18) {
        const p=mix([cx,h*0.52],[dogX+dogSize*0.32,dogY-dogSize*0.33],rise(t,7,12.3));
        glow(c,...p,u*0.2,blue,gate(t,7,8,12.5,15.1));
        if(t<12.4) star(c,...p,13,aqua);
        if(t>11) glow(b,dogX,dogY-dogSize/3,u*0.52,blue,0.42*gate(t,11,13,16,18));
        sparks(c,[dogX,dogY-dogSize/3],t-14.6,u*0.28,34);
      }
      // Lock the cable to the jaw between pickup and release. The far socket
      // tracks the camera until the connector seats.
      if(t>9&&t<30) {
        const fadeIn=gate(t,9,12,26,30);
        b.save(); b.globalAlpha*=fadeIn;
        const socket=[cx+u*0.32,ground-u*0.145];
        const loose=[cx+u*0.034,ground-u*0.027];
        const plug=mix(mix(loose,pose.jaw,rise(t,19.6,20.55)),socket,rise(t,23.65,24.18));
        plate(b,socket[0]-7,socket[1]-u*0.066,u*0.104,u*0.212);
        disc(b,...socket,u*0.041,night);
        cable(b,[cx-u*0.46,ground-6],plug,carry*u*0.057,u*0.027);
        plate(b,plug[0]-u*0.05,plug[1]-u*0.021,u*0.079,u*0.042,copper);
        glow(b,...plug,u*0.2,blue,0.4+power*0.59);
        b.restore();
        sparks(c,socket,t-24.12,u*0.43,11);
        if(t>24.2) for(const side of sides) {
          const end=[cx+side*u*0.4,h*0.36];
          bolt(c,socket,end,Math.floor(t*9)+side,1.8*gate(t,24.2,24.8,26,27.4),rise(t,24.2,25.15),blue,1);
        }
      }
      const fieldOn=gate(t,24.5,27.4,34.5,39);
      field(b,cx,h*0.445,u*0.416,t,fieldOn,0.34*Math.cos(t*1.7));
      for(const side of sides) {
        const dx=cx+side*u*(0.84-0.475*fieldOn), dy=h*0.44;
        plate(b,dx-u*0.048,dy-u*0.263,u*0.096,u*0.526);
        for(let k=-10;k<=10;k++) plate(b,dx-u*0.062,dy+k*u*0.019,u*0.124,u*0.016,copper);
        glow(b,dx,dy-u*0.246,u*0.11,blue,fieldOn);
        if(t>28&&t<38) bolt(c,[dx,dy-u*0.246],[centre[0]+side*76*z,centre[1]],
          Math.floor(t*11)+side,1.4*gate(t,28,30.8,35,38),1,blue,1);
      }
      if(keyShow) {
        c.save(); c.translate(...centre); c.scale(z,z); c.translate(-120,-110);
        c.globalAlpha=keyShow*(1-keyOut);
        traces.forEach((pts,i)=>{
          const q=rise(t,30.9+0.22*i,33.7+0.23*i);
          const contact=trace(c,pts,q,aqua,1.9);
          glow(c,...contact,24,blue);
          if(q>0.7) bolt(c,contact,[120,110],i+Math.floor(t*11),1.1,rise(q,0.7,1),blue,1);
        });
        const strike=rise(t,34.2,36.3);
        const tip=trace(c,flash,strike,gold,3);
        star(c,...tip,24,white);
        for(let i=0;i<5;i++) glow(c,76+i*22,196,21,blue,rise(t,34+i*0.39,35+i*0.39));
        c.restore();
        const surge=gate(t,35.7,36.56,37,39.8);
        for(let k=0;k<7;k++) {
          const a=polar(...centre,k*tau/7,Math.max(w,h)*0.63);
          bolt(c,a,centre,k+Math.floor(t*7),1.9*surge,1,blue,1);
        }
        glow(c,...centre,u*0.62,blue,surge);
        sparks(c,centre,t-36.6,u*0.71,77);
      }
      // Return the current to the actual workbench before the shared key glint.
      if(t>39.6) {
        const q=rise(t,39.6,42);
        c.fillStyle='rgba(0,5,13,'+q+')'; c.fillRect(0,0,w,h);
        star(c,...mix(centre,start,q),17,white);
      }
    }).finished;
    // Keep the facility dark through the shared workbench-to-flight handoff.
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', {width:'100%', height:'100%', fill:'#00050d'}, veil);
      const fade = veil.animate([{opacity:1}, {opacity:1,offset:0.55}, {opacity:0}],
        {duration:950, fill:'both'});
      fade.finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // Different masses lag the pole switch. Use the same seeds through lift,
  // avalanche and reversal so each washer, spring and screw can be followed.
  function scrap(c,w,h,t,foreground) {
    const u=Math.min(w,h), floor=h*0.79;
    const avalanche=gate(t,19.5,22.5,35,40);
    const flow=rise(t,31.2,37.5);
    c.save(); c.globalAlpha*=1-rise(t,39.4,43);
    for(let k=foreground?0:1;k<530;k+=2) {
      const m=noise(k+32), size=(0.0028+m*0.008)*u*(foreground?1:0.63);
      const spread=noise(3*k+7);
      const lift=rise(t,1+m*3,5+m*3)*(1-rise(t,10,15));
      const drop=phase(t,20.7+spread*1.2,23.3+m);
      const fall=drop*drop;
      const bounce=Math.abs(Math.sin((t-24)*5))*Math.exp(-2*Math.max(0,t-24))*rise(t,24,24.2);
      const initial=floor-u*(0.026+0.15*noise(k+4)*(1-Math.abs(spread-0.5)));
      const y0=lerp(initial,0.08*h+h*noise(k+112)*0.49,lift);
      const y1=lerp(h*noise(k+206)*0.27,initial,fall)-bounce*u*0.062;
      const riseTime=phase(t,30.8+m*1.9,37.5+m);
      const y2=initial-h*wrap(riseTime*riseTime*(1.8+2*m)+Math.max(0,t-37.5-m)*0.52);
      const y=lerp(lerp(y0,y1,avalanche),y2,flow);
      const offset=0.07*lift*Math.sin(t*1.1+k)+flow*0.14*Math.sin(t*1.5+k*3);
      const x=w*wrap(spread+offset-rise(t,8,20)*2.6);
      if(y < -size*3) continue;
      c.save(); c.translate(x,y);
      c.rotate(k+t*(lift+flow+avalanche*(1-fall))*(0.43+2*m));
      c.scale(size,size);
      const colour=k%5===0?copper:(foreground?'#91a6ba':'#415673');
      if(k%3===0) {
        c.strokeStyle=colour; c.lineWidth=0.53;
        c.beginPath(); c.arc(0,0,0.9,0,tau); c.stroke();
        line(c,[[-0.63,-0.64],[0,-0.9]],white,0.13);
      } else if(k%3===1) {
        line(c,[[-1,0],[1,0]],colour,0.44);
        line(c,[[-1,-0.51],[-1,0.51]],colour,0.51);
      } else {
        line(c,Array.from({length:10},(_,j)=>[-1.2+j*0.28,j%2?0.42:-0.42]),colour,0.23);
      }
      c.restore();
    }
    c.restore();
  }

  function coil(b,c,x,y,r,t,power,warp) {
    for(const side of sides) {
      const ctx=side===1?c:b;
      for(let j=-3;j<=3;j++) {
        const pts=Array.from({length:42},(_,k)=>{
          const a=side*Math.PI*k/41, d=r*(1+warp*0.22*Math.sin(7*a+t*4));
          return [x+j*r*0.077+d*0.28*Math.sin(a)+warp*0.29*r*Math.cos(3*a), y+d*Math.cos(a)];
        });
        line(ctx,pts,night,r*0.089);
        line(ctx,pts,warp>0.52?'#8d3459':'#a95a32',r*0.069);
        line(ctx,pts,j%2?'#ffb268':'#e68e51',r*0.019);
        if(warp && j===3) for(let k=3;k<40;k+=5) {
          const a=pts[k];
          poly(ctx,[a,[a[0]+warp*r*0.41,a[1]-r*0.22],pts[k+2]],'#441730','#ff6094',1.2);
        }
      }
      for(let j=0;j<4;j++) {
        const a=wrap(t*0.84+j*0.25)*Math.PI*side;
        glow(ctx,x+0.28*r*Math.sin(a),y+r*Math.cos(a),r*0.28,warp>0.5?'#ff3768':aqua,power);
      }
    }
  }

  function door(c,w,h,t,open) {
    const u=Math.min(w,h), cx=w/2, cy=h*0.46;
    for(const side of sides) {
      c.save(); c.translate(cx+side*open*w*0.55,cy); c.scale(side,1);
      c.beginPath(); c.rect(0,-h,w,h*2); c.clip();
      c.fillStyle=fade(c,0,0,w*0.55,0,'#243246','#0b1524','#4b4c53','#101626');
      c.fillRect(0,-h,w,h*2);
      for(let j=-5;j<=5;j++) {
        const y=j*u*0.15;
        plate(c,0,y,w/2,8);
        for(let k=0;k<8;k++) disc(c,u*(0.08+0.05*k),y+0.043*u,2.5,'#87909a');
      }
      for(let j=-3;j<=3;j++) {
        const x=u*0.326,y=j*u*0.15;
        wheel(c,x,y,u*0.083,(j%2?1:-1)*t*1.7);
        wheel(c,x+u*0.13,y,u*0.059,(j%2?-1:1)*t*2.3);
      }
      wheel(c,0,0,u*0.267,-t*0.48);
      disc(c,0,0,u*0.183,night);
      disc(c,0,0,u*0.163,'#25354d');
      for(let j=0;j<20;j++) {
        const a=j*tau/20;
        line(c,[polar(0,0,a,u*0.188),polar(0,0,a,u*0.228)],j/20<t*0.28?blue:'#334459',3);
      }
      // The two leaves each carry half of the same lightning engraving.
      c.scale(side*u/600,u/600); c.translate(-120,-108);
      poly(c,flash,t>1?gold:'#866245',white,1);
      c.restore();
    }
  }

  const plans=new WeakMap();
  function route({stage,start,slot}) {
    plans.set(stage,{start,slot});
    return [slot];
  }
  function trail({stage,pieces,duration}) {
    const {start}=plans.get(stage);
    plans.delete(stage);
    const {w,h,unit:u,vector,play}=stageLayers();
    const rect=stage.getBoundingClientRect(), from=[rect.left+start.x,rect.top+start.y];
    const cx=w/2, floor=h*0.79;
    const spine=vector(root.SentaiRobot.render([1],{cradle:false}),-200,-188,400,560);
    const dog=caretaker(vector);
    for(const piece of pieces) piece.style.visibility='hidden';
    const job=play(duration,(b,c,t)=>{
      const warp=gate(t,15.6,20,30,33.1);
      const speed=rise(t,8,18)*8+rise(t,35.5,44.9)*14;
      const travel=2.93+speed+rise(t,23.6,29)*1.4;
      const doorIn=rise(t,43,47.8);
      gallery(b,w,h,42+t,travel,0.7-0.54*warp,warp);
      if(t<2) {
        c.fillStyle='rgba(0,5,13,'+(1-rise(t,0,1.6))+')'; c.fillRect(0,0,w,h);
        const light=mix(from,[cx,floor-u*0.06],rise(t,0,2));
        star(c,...light,19,white);
      }
      const lift=rise(t,2.4,7.6), swing=gate(t,4,7,17,22);
      const fall=phase(t,20.8,23.8)**2;
      const rescue=rise(t,30.7,36);
      const zoom=gate(t,21,24,30,33);
      const x=cx+u*(swing*0.14*Math.sin(t*1.75)-0.24*zoom+0.07*rescue*Math.sin(t*2.2)*(1-doorIn));
      const y=lerp(lerp(floor-u*0.05,h*0.421,lift*(1-fall+rescue)),h*0.47,doorIn)+
        u*(0.11*swing*Math.sin(t*2.1)-0.052*Math.sin(Math.PI*rescue));
      const angle=90-90*gate(t,3,6,8,10)+swing*29*Math.cos(t*2)+360*rise(t,19.5,23.7)-360*rise(t,31,35);
      const s=u*(0.00153+lift*0.00057-zoom*0.00109-doorIn*0.00116);
      set(spine,shift(x,y)+spin(angle)+' scale('+s+')');
      spine.setAttribute('opacity',rise(t,1.4,3)*(1-gate(t,23.8,25,29,31)*0.55));
      field(b,x,y,u*0.39,t,gate(t,1,4,9,12)+gate(t,30,33,37,40),Math.sin(t*1.55));
      scrap(b,w,h,t,false);
      if(t<11) for(const side of sides) {
        const dx=cx+side*u*(0.39+rise(t,8,11)*1.4);
        plate(b,dx-u*0.054,h*0.219,u*0.108,h*0.55);
        for(let k=-6;k<=6;k++) plate(b,dx-u*0.071,h*0.43+k*u*0.029,u*0.142,u*0.026,copper);
        const end=[x,y+side*74*s];
        bolt(c,[dx,h*0.45],end,Math.floor(t*7)+side,1.6*gate(t,2,4,7.7,9.3),1,blue,1);
      }
      const bridge=gate(t,7.8,10,20.7,22.4)+gate(t,33,36,43,46);
      if(bridge>0) {
        b.save(); c.save(); b.globalAlpha=c.globalAlpha=bridge;
        for(const side of sides) {
          const rail=Array.from({length:91},(_,j)=>[w*j/90,h*0.42+side*u*0.211+warp*u*0.104*Math.sin(j*0.27-t*4)]);
          line(b,rail,night,17); line(b,rail,warp>0.5?'#ff396b':blue,6);
          line(b,rail,white,1.7);
        }
        const offset=speed*0.88;
        for(let k=-1;k<=w/(u*0.61)+1;k++) {
          const dx=(k-wrap(offset))*u*0.61;
          const dist=Math.abs(dx-x)/u;
          coil(b,c,dx,h*0.42,u*0.206,t,1-dist,warp);
          if(dist<0.36) for(const side of sides)
            bolt(c,[dx,h*0.42+side*u*0.19],[x,y],k+Math.floor(t*9),1.4,1,warp>0.5?'#ff397f':blue,1);
        }
        b.restore(); c.restore();
      }
      if(warp) {
        b.save(); b.globalAlpha=warp*0.56;
        for(let k=0;k<26;k++) {
          const x=w*k/25, y=u*(0.1+noise(k)*0.25);
          poly(b,[[x-28,0],[x+32,0],[x+u*0.1*Math.sin(t+k),y]],'#190d24','#ff4282',1.4);
        }
        b.restore();
      }
      if(t>20.4&&t<24.5) sparks(c,[x,y],t-20.6,u*0.59,32);
      scrap(c,w,h,t,true);
      // The caretaker crosses three falling service platforms and depresses
      // the polarity switch with its forepaw before the last platform drops.
      const rescueRun=gate(t,21.7,23,28.8,29.7);
      const run=rise(t,22,29);
      const jumps=run*3;
      const lever=rise(t,29.2,30.46);
      const dogSize=u*(0.28+zoom*0.118);
      const dogX=cx+u*(-0.34+0.477*run-0.39*rise(t,31.5,36.4));
      const dogY=floor-u*(0.128*run+Math.abs(Math.sin(jumps*Math.PI))*0.188)*(1-rise(t,30.7,32.9));
      if(t>21&&t<34) {
        b.save(); b.globalAlpha=gate(t,21,22.4,31.1,34);
        for(let k=0;k<=3;k++) {
          const dx=cx+u*(-0.34+0.159*k);
          const dy=floor-u*0.128*k/3+rise(jumps,k+0.28,k+1.1)*u*0.43;
          plate(b,dx-u*0.078,dy,u*0.155,u*0.035);
          wheel(b,dx,dy+0.056*u,0.042*u,t*2);
        }
        const sx=cx+u*0.253, sy=floor-0.089*u;
        plate(b,sx-u*0.078,sy,0.156*u,0.1*u);
        const end=polar(sx,sy,Math.PI*(1.4+0.52*lever),0.102*u);
        line(b,[[sx,sy],end],white,6);
        disc(b,...end,0.025*u,lever>0.5?aqua:'#ff5148');
        glow(b,...end,0.066*u,lever>0.5?aqua:'#ff5148');
        b.restore();
        sparks(c,end,t-30.2,0.33*u,18);
      }
      dog(dogX,dogY,dogSize,t,{run:rescueRun+gate(t,34,37,45,47),
        look:-16+37*gate(t,28,29,30,30.7),alpha:1-gate(t,5,9,20,22)});
      if(t>30) {
        const power=gate(t,30.6,32,43.6,46.9);
        glow(b,x,y,u*0.43,blue,power);
        for(const side of sides) bolt(b,[x-0.62*u,y+side*u*0.12],[x,y],Math.floor(t*9)+side,2*power);
      }
      if(doorIn) {
        b.save(); b.globalAlpha=doorIn;
        door(b,w,h,0,0);
        b.restore();
      }
    },()=>{for(const piece of pieces) piece.style.visibility='';});
    return job.stop;
  }


  function arm(c,x,y,side,r,t) {
    const hinge=[x-side*0.18*r,y-0.14*r];
    const end=[hinge[0]-side*r*(0.04+0.21*t),hinge[1]+r*(0.4-0.25*t)];
    for(const [p,q] of [[[x,y],hinge],[hinge,end]]) {
      line(c,[p,q],night,0.053*r);
      line(c,[p,q],'#738699',0.041*r);
      line(c,[p,q],copper,0.016*r);
      disc(c,...p,0.038*r,night); disc(c,...p,0.024*r,gold);
    }
    for(const dir of sides) line(c,[end,[end[0]-side*r*0.036,end[1]+dir*r*0.03],
      [end[0]-side*r*0.067,end[1]+dir*r*0.024]],'#92afc4',0.013*r);
  }

  function storm(c,w,h,top,u,t) {
    const hit=gate(t,27.44,27.66,27.87,29.4);
    const flow=gate(t,21,25.4,28.9,31);
    if(!flow) return;
    c.save(); c.globalAlpha*=flow;
    const contact=[top[0]-0.052*u,top[1]*0.56];
    for(let k=0;k<11;k++) {
      const p=[w*(k+0.5)/11,-12];
      const a=rise(t,21+k*0.21,26.4+0.08*k);
      bolt(c,p,contact,301+k*17,(0.8+1.95*hit)*Math.min(1,a*2),a,blue,2);
    }
    const leader=rise(t,24.2,27.5);
    bolt(c,top,contact,230,1.9+hit*5,leader,aqua,2);
    glow(c,...mix(top,contact,leader),u*0.084,white);
    if(hit) {
      glow(c,...contact,u*0.98,blue,hit);
      glow(c,...top,u*0.47,white,hit);
      for(const side of sides) {
        const a=[w*(0.5+side*0.48),h*0.1];
        bolt(c,top,a,526+side,hit*3.5,rise(t,27.48,27.81),blue,2);
      }
    }
    c.restore();
  }

  function monitor(c,w,h,t) {
    const z=Math.min(w/372,h/698);
    const on=gate(t,40.6,41.8,46.8,48.3);
    if(!on) return;
    c.save(); c.globalAlpha*=on; c.translate(w*0.5,h*0.135); c.scale(z,z);
    plate(c,-154,-63,308,126);
    c.fillStyle='#011920'; c.fillRect(-143,-54,286,108);
    const labels=['DENZI SYSTEM ONLINE','PROJECT INITIALIZED','01 / 41','AWAITING NEXT SIGNAL'];
    labels.forEach((s,i)=>{
      const letters=Math.floor(phase(t,41.2+i*0.74,41.85+i*0.74)*s.length);
      c.font='bold '+(i===2?27:15)+'px monospace';
      c.textAlign='center'; c.fillStyle=i===2?gold:aqua;
      c.fillText(s.slice(0,letters),0,[-33,-13,17,41][i]);
    });
    for(let j=-52;j<54;j+=4) line(c,[[-142,j],[142,j]],'#00112047');
    c.restore();
  }

  async function land({robot,bbox}) {
    const m=robot.getScreenCTM();
    if(!m) return;
    const {w,h,unit:u,vector,play}=stageLayers();
    const destination=[m.e+(bbox.x+bbox.width/2)*m.a,m.f+188*m.d];
    const cx=w/2, floor=h*0.79;
    const cradle=vector(root.SentaiRobot.render([]),-200,-188,400,560);
    const spine=vector(root.SentaiRobot.render([1],{cradle:false}),-200,-188,400,560);
    const ribs=Array.from(spine.querySelectorAll('[data-part-number="1"] > path'),node=>{
      const rect=node.getBBox();
      return {node,y:rect.y+rect.height/2,small:rect.height<22};
    });
    const dog=caretaker(vector), edges=consoleEdges(w,h);
    await play(50000,(b,c,t)=>{
      const open=rise(t,3.2,7.6), lift=rise(t,8.3,13.8);
      const zoom=gate(t,6,12.5,33,40.2), restore=rise(t,46.4,50);
      const power=rise(t,27.5,34.3), visible=1-restore;
      const size=Math.min(w/396,h/778)*(0.79+zoom*0.21);
      const z=lerp(size,m.a,restore);
      const goal=mix([cx,floor-size*348],destination,restore);
      const position=mix([cx,h*0.47],goal,rise(t,6,16));
      const angle=90*(1-rise(t,11.4,16.6));
      const s=lerp(0.00094*u,z,rise(t,5,11.7));
      const [x,y]=position, top=[x,y-100*z];
      b.globalAlpha=c.globalAlpha=visible;
      gallery(b,w,h,t+90,26.33+rise(t,5.6,10)*0.77,0.065+0.935*power);
      if(open<1) {
        door(b,w,h,t,open);
        glow(b,cx,h*0.46,u*0.32,blue,gate(t,0,2,3.7,7));
        if(t<4.5) for(const side of sides)
          bolt(c,[cx+side*s*88,y],[cx+side*u*0.19,h*0.46],Math.floor(t*7)+side,
            gate(t,0,0.7,3,4.5)*1.7,1,blue,1);
      }
      if(open>0) {
        for(let j=0;j<4;j++) {
          const q=rise(t,6+j*0.4,9.1+j*0.4);
          b.beginPath(); b.ellipse(cx,floor,u*(0.13+j*0.083)*q,u*(0.042+j*0.018)*q,0,0,tau);
          b.strokeStyle=j%2?copper:'#6d8ca2'; b.lineWidth=3; b.stroke();
        }
        glow(b,cx,floor,u*0.37,blue,gate(t,6.8,10,13,18));
      }
      set(cradle,shift(goal[0],goal[1]+(1-lift)*z*421)+' scale('+z+')');
      cradle.setAttribute('opacity',visible*lift);
      set(spine,shift(x,y)+spin(angle)+' scale('+s+')');
      spine.setAttribute('opacity',visible);
      for(const {node,y:cy,small} of ribs) if(small) {
        const local=gate(t,12+cy/106,14+cy/106,15+cy/106,17+cy/106);
        set(node,spin(90*local,200,cy));
      }
      const magnetic=gate(t,15,18,24,27.9);
      field(b,x,y,u*0.4,t,magnetic,Math.sin(t*2.2));
      if(magnetic) for(let k=0;k<60;k++) {
        const a=k+t*(0.8+noise(k)), r=u*(0.12+noise(k+30)*0.29);
        const p=[x+Math.cos(a)*r,y+r*Math.sin(a)*0.64+(floor-y)*(1-magnetic)];
        const ctx=Math.sin(a)>0?c:b;
        ctx.save(); ctx.globalAlpha*=magnetic; ctx.translate(...p); ctx.rotate(a*3);
        if(k%4===0) wheel(ctx,0,0,u*0.019,a);
        else plate(ctx,-7,-2,14,4);
        ctx.restore();
      }
      for(const side of sides) {
        const clamp=gate(t,13.6,16.7,18.8,21);
        if(clamp) {
          const dx=x+side*(w*(1-clamp)*0.57+z*19);
          plate(c,side<0?dx-w:dx,y-z*9,w,z*18);
          plate(c,dx-z*8,y-z*29,16*z,58*z,copper);
          sparks(c,[dx,y],t-16.57,u*0.26,side+7);
        }
        if(open) arm(b,cx+side*u*0.52,h*0.51,side,u,0.23+0.61*power+magnetic*0.14*Math.sin(t*3));
      }
      // Five physical grounding leads, then a return stroke up the mast.
      for(let k=0;k<5;k++) {
        const q=rise(t,18+k*0.75,20.8+k*0.75)*(1-rise(t,32+k*0.3,36+k*0.3));
        if(!q) continue;
        const side=k%2?1:-1;
        const a=[w/2+side*w*0.56,h*(0.2+0.105*k)];
        const end=[x+side*9*z,y+z*(k-2)*34];
        const p=mix(a,end,q);
        const sag=u*(0.16+0.035*Math.sin(3*t+k));
        cable(b,a,p,sag,u*0.016,k%2?'#653b31':'#224261');
        plate(c,p[0]-9,p[1]-6,18,12,copper);
        glow(c,...p,24,blue);
        if(q>0.95) for(let j=0;j<3;j++) {
          const v=wrap(t*0.82+j/3);
          const spark=mix(a,p,v);
          spark[1]+=4*v*(1-v)*sag;
          glow(c,...spark,u*0.03,blue);
        }
      }
      storm(c,w,h,top,u,t);
      for(let k=0;k<12;k++) {
        const at=[x,y+z*(84-k*16.5)];
        const lit=gate(t,27.5+k*0.05,27.65+k*0.05,30+k*0.19,33+k*0.23);
        glow(c,...at,z*46,blue,lit);
        if(lit) line(c,[[x-z*9,at[1]],[x+z*9,at[1]]],white,2*lit);
      }
      if(power) for(const side of sides) {
        const q=phase(t,29.6,34);
        const a=[cx+side*u*0.12,floor];
        const p=trace(c,[top,[cx,floor],a,[cx+side*w*0.46,floor],[cx+side*w*0.46,0]],q,blue,2.2*(1-q)+0.01);
        star(c,...p,36*(1-q),white);
      }
      // Forty empty contact sockets, with no outline of unearned armour.
      if(t>33&&t<41) for(let i=0;i<40;i++) {
        const side=i<20?-1:1, j=i%20;
        const a=cx+side*u*(0.255+0.048*(j%2)), d=h*0.215+Math.floor(j/2)*u*0.047;
        const q=gate(t,33.3+j*0.13,33.8+j*0.13,38+j*0.067,39.6+j*0.067);
        disc(c,a,d,8*q,'#627b92'); disc(c,a,d,6*q,night);
        glow(c,a,d,u*0.043,blue,q*gate(t,33.3+j*0.13,34+j*0.13,34.2+j*0.13,35+j*0.13));
      }
      const approach=rise(t,35,40.7);
      const dogSize=u*(0.28+0.044*approach);
      const dogPos=cx-u*0.254-u*0.51*gate(t,4,9,34,40.3);
      const pose=dog(dogPos,floor,dogSize,138+t,{
        run:gate(t,3,5,8,10)+gate(t,34,35,39.5,40.8),
        sit:rise(t,39.8,41.1),wag:gate(t,40.7,42,46.2,48.2),
        look:-19*approach,alpha:visible*(1-gate(t,6,9,34,37))
      });
      monitor(c,w,h,t);
      const wink=gate(t,43.9,44.38,44.49,44.9);
      if(wink) {
        bolt(c,[x,y+90*z],pose.antenna,57,1.65*wink,rise(t,43.9,44.38),blue,1);
        star(c,...pose.antenna,u*0.071*wink,white);
      }
      if(t>46.4) edges.forEach(([l,a,r,d],i)=>{
        const q=phase(t,46.4+i*0.26,48.68+i*0.26);
        const p=trace(c,[[l,d],[l,a],[r,a],[r,d],[l,d]],q,aqua,1.1);
        star(c,...p,14,white);
      });
    }).finished;
  }

  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:48000,wake:false,easing:'linear',route,trail,land};
  themes.denziman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
