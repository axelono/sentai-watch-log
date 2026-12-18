// Flashman (1986) — Twenty Years Away. A print in glass survives the crossing.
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

  const sides = [-1,1], red='#ff604d', green='#57ffb9', frost='#7ce2ff', rose='#ff6db0', voidInk='#090e22';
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
    function place(el,x,y,z,a=0,opacity=1,ratio=0){
      el.setAttribute('opacity',opacity);
      el.setAttribute('transform',shift(w/2+k*x,h/2+k*y)+' rotate('+a*180/PI+') scale('+z*k*(1+ratio*0.45)+' '+z*k*(1-ratio)+')');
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

  const colours=[red,green,frost,gold,rose], lilac='#be9bff';
  const angle=i=>i*tau/5-PI/2;
  function mask(c,points){
    c.beginPath();
    for(const p of points)c.lineTo(...p);
    c.closePath();c.clip();
  }
  function nova(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*1.9,col);
    poly(c,Array.from({length:16},(_,i)=>polar(x,y,i*PI/8,r*(i%2?0.115:i%4?0.68:1))),white,col,r*0.032);
  }
  function space(c,X,Y,t,v=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#06051a','#201751','#090925','#020419'));
    for(let j=0;j<13;j++){
      const x=X*sin(0.03*t+j*4);
      glow(c,x,Y*sin(j*4.1+t*0.045),650,j%2?'#4c25b4':'#1078ab',0.24);
    }
    for(let i=0;i<293;i++){
      const x=X*(2*frac(noise(i)+t*0.006*(1+i%3))-1),y=Y*(2*noise(711+i)-1);
      const s=0.7+noise(521+i)*2;
      line(c,[[x,y],[x*(1+v*0.24),y*(1+v*0.24)]],i%3?'#cde7ffb5':lilac,s);
      if(!(i%23))star(c,x,y,6+4*sin(t*3+i),frost);
    }
  }
  function gem(c,x,y,r,a,col,light=0.65){
    if(r<=0.01)return;
    pose(c,x,y,r,a);
    const tip=[0,-1],foot=[-0.1,1],l=[-0.47,-0.18],h=[0.38,0.12],p=[0.09,-0.29];
    poly(c,[tip,h,foot,l],fade(c,-0.5,0,0.45,0,white,col,'#36238b',col),white,0.023);
    poly(c,[tip,p,l],'#ffffff88');poly(c,[p,foot,h],'#140a6877');
    line(c,[tip,p,foot],white,0.018);
    glow(c,0,-0.83,0.71,col,light);
    c.restore();
  }
  function print(c,x,y,r,col,alpha){
    if(alpha<=0)return;
    pose(c,x,y,r,-0.14);c.globalAlpha*=alpha;
    path(c,'M-42 -11 Q-12 -36 35 -19 Q46 24 26 59 Q18 72 -15 66 Q-45 42 -42 -11Z',col);
    for(let i=0;i<5;i++){
      pose(c,[-39,-32,-10,13,33][i],[-1,-24,-30,-27,-19][i],1,[-0.94,-0.26,-0.055,0.12,0.32][i]);
      const length=[49,64,81,75,51][i];
      line(c,[[0,-7],[0,-length*0.47]],col,14);
      line(c,[[0,-length*0.47-14],[0,-length]],col,12);
      c.restore();
    }
    for(let j=0;j<5;j++)path(c,'M-31 '+(2+j*5)+' Q0 '+(5+j*5)+' 24 '+(38+j*3),null,'#14275962',1.8);
    c.restore();
  }
  function memory(c,x,y,r,a=0){
    pose(c,x,y,r,a);
    glow(c,0,0,149,rose,0.44);
    poly(c,[[-70,-41],[-3,-109],[72,-57],[54,62],[-31,94],[-68,34]],
      fade(c,-62,-80,42,88,'#fff6ff','#773ea8','#251968','#fa88c3'),white,2);
    line(c,[[-70,-41],[-43,-36],[-31,94],[34,46],[72,-57],[-43,-36],[-3,-109]],'#fffaff8c',2);
    print(c,0,8,0.57,white,0.87);
    star(c,39,-66,19,rose);c.restore();
  }
  // Five moving landscapes. They are also rendered inside the armour facets.
  function planet(c,x,y,r,col,t){
    pose(c,x,y,1,-0.32);
    glow(c,0,0,r*1.79,col,0.5);
    disc(c,0,0,r,fade(c,-r,-r,r,r,white,col,'#2d1e67',voidInk));
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    for(let j=0;j<28;j++){
      const h=r*(noise(j)*2-1),drift=sin(t*0.36+j)*r;
      line(c,[[drift-r,h],[drift+r*0.74,h]],j%3?'#ecebff22':'#10093642',r*noise(j+2)*0.063);
    }
    c.restore();
    ring(c,0,0,r,col,2);
    c.scale(1,0.19);
    for(let i=0;i<7;i++){
      c.beginPath();c.arc(0,0,r*(1.24+i*0.088),-0.82,PI+0.82);
      c.strokeStyle=i%2?col:white;c.lineWidth=i%3?2:6;c.stroke();
    }
    c.restore();
  }
  function fork(c,x,y,ex,ey,t,col){
    const pts=[[x,y]];
    for(let j=1;j<=19;j++){
      const [a,b]=mix([x,y],[ex,ey],j/20);
      pts.push([a+(noise(j+Math.floor(t*13))-0.5)*57,b+14*sin(j*43+t*23)]);
    }
    pts.push([ex,ey]);line(c,pts,col+'61',13);line(c,pts,white,2.6);
    glow(c,ex,ey,62,col);
  }
  function world(c,id,t){
    const col=colours[id];
    box(c,-1200,-1200,2400,2400,fade(c,0,-520,0,360,'#080c33','#32246b',col,'#0b112e'));
    planet(c,185+85*sin(t*0.52),-204+72*cos(t*0.6),id===1?182:109,col,t);
    for(let i=0;i<67;i++)disc(c,noise(i+23)*1220-610,noise(i+62)*453-528,noise(i)*2.5,white);
    for(let j=0;j<3;j++){
      const base=120+j*102;
      for(let i=-6;i<6;i++){
        const x=i*123+37*j+sin(t*0.48)*14*j;
        const top=[x+31,base-54-noise(i+21*j)*180];
        const feet=[[x-199,base+40],[x+195,base+40]];
        poly(c,[feet[0],top,feet[1]],['#604c97','#2a2259','#100e39'][j]);
        poly(c,[feet[0],top,[x-19,base+40]],col+'54');
        poly(c,[mix(top,feet[0],0.38),top,mix(top,feet[1],0.32),[x+33,top[1]+39]],id===2?white:'#fff2fd56');
      }
      box(c,-1200,base+39,2400,1100,['#604c97','#2a2259','#100e39'][j]);
    }
    if(id===0){
      path(c,'M-710 431 L-322 58 L-178 52 L208 428Z','#431636',red,6);
      for(let j=0;j<7;j++){
        const pts=Array.from({length:18},(_,i)=>[-250+(j-3)*(17+i*4.2)+13*sin(j*4+i+t*3),56+i*30]);
        line(c,pts,red,10);line(c,pts,gold,3);
      }
      for(let i=0;i<88;i++){
        const q=frac(t*0.67+noise(i));
        const x=-245+q*544*(noise(i+34)-0.5),y=51-1240*q*(1-q)*noise(i+17);
        line(c,[[x,y],[x-3,y+13]],gold,3);glow(c,x,y,23,red);
      }
      glow(c,-250,61,171,red);
    }else if(id===1){
      // The gravity well pulls rock strata up, then crushes them flat.
      for(let i=0;i<44;i++){
        const q=frac(t*0.26+noise(i)),x=noise(i+25)*980-490;
        const y=383-736*(1-q*q),r=11+noise(i+4)*38;
        pose(c,x,y,1,q*3+i);c.scale(1,1-0.78*q*q);
        poly(c,[[-r,0],[-r/2,-r],[r,-r*0.3],[r*0.81,r],[0,r]],'#192342',green,2);
        poly(c,[[-r,0],[-r/2,-r],[r,-r*0.3],[0,0]],'#64d3ae');c.restore();
      }
    }else if(id===2){
      for(let j=0;j<20;j++)gem(c,j*57-554,319,93+noise(j)*166,sin(j)*0.32,frost);
      for(let j=0;j<150;j++){
        const x=frac(noise(j)-t*0.48)*1400-700,y=frac(noise(j+71)+t*0.19)*1100-550;
        line(c,[[x,y],[x-37,y+13]],white,1+noise(j)*3);
      }
    }else if(id===3){
      for(let j=0;j<4;j++){
        const x=j*211-320;
        path(c,'M'+(x-70)+' 447 l70 -572 l70 572Z','#201939',gold);
        fork(c,x,-125,x+60*sin(j+t),-567,t+j,col);
      }
    }else{
      for(let j=0;j<28;j++){
        const x=j*44-600;
        gem(c,x,266+67*cos(j+t),100+noise(j)*269,0.33*sin(j+t*0.65),j%2?rose:lilac);
      }
    }
  }

  function shatter(c,t,r,seed){
    if(t<0||t>=3.4)return;
    c.save();c.globalAlpha*=1-rise(t,1.7,3.4);
    for(let j=0;j<88;j++){
      const q=Math.max(0,t-0.38*noise(j+seed)),a=j*2.4;
      const [x,y]=polar(0,0,a,r*(0.25+noise(j)*0.79)+q*(146+noise(j+seed)*505));
      gem(c,x,y+49*q*q,9+noise(j+15)*46,a+t*(j%8),colours[j%5]);
    }
    c.restore();
  }
  function crest(c,x,y,r,turn,t){
    for(let j=0;j<5;j++){
      const a=angle(j)+turn,p=polar(x,y,a,r);
      nova(c,...p,10+3*sin(t*4+j),colours[j]);
    }
  }
  function impact(c,id,t,f,x,y,z){
    if(!f)return;
    pose(c,x,y,z);c.globalAlpha*=f;
    if(id===0){
      for(let j=0;j<26;j++){
        const q=frac(noise(j)+t*1.03),a=polar(0,0,j*2.4,93+q*68);
        glow(c,a[0],a[1]-113*q,29,red,1-q);
        line(c,[a,[a[0],a[1]-14*q]],gold,2);
      }
    }else if(id===1){
      for(const s of sides)for(let j=0;j<6;j++){
        const d=s*(178+117*frac(t+j/6));
        line(c,[[-181,d-s*31],[0,d],[181,d-s*31]],green,2);
      }
    }else if(id===2){
      for(let j=0;j<22;j++){
        const a=j*tau/22;
        gem(c,...polar(0,0,a,103),f*(23+noise(j)*62),a+PI/2,frost);
      }
      for(let j=0;j<14;j++)gem(c,15*sin(j*4),132+j*16,f*31,sin(j),frost);
    }else if(id===3){
      for(let j=0;j<5;j++){
        const a=angle(j);
        fork(c,...polar(0,0,a,312),...polar(0,0,a,58),t+j,gold);
      }
    }else{
      for(let j=0;j<10;j++){
        const a=t*0.94+j*PI/5;
        gem(c,...polar(0,0,a,146),58+28*sin(t+j),a+PI/2,colours[j%5]);
      }
    }
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*106/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('flashman','after'),-120,-106,240,545);
    const glass=[[0,-385],[338,-177],[307,259],[0,387],[-307,259],[-338,-177]];
    await shoot(49000,(b,c,t)=>{
      const enter=rise(t,0,2.3), years=phase(t,6,36)*20;
      const id=Math.min(4,Math.floor(years/4)),local=t-6-id*6;
      const active=gate(local,0,1.1,4.8,6);
      const multi=gate(t,35,37.7,42.9,44.1), turn=rise(t,40.5,44.4)*PI/2;
      const [x,y]=mix(start,[0,-106+12*sin(t*1.77)],enter);
      b.globalAlpha=enter;
      space(b,X,Y,t,gate(t,42,45,47,49));
      for(let i=0;i<5;i++) {
        const a=angle(i)+0.13*t+years*0.49;
        const r=427+39*sin(t+i);
        const p=polar(0,0,a,r), tail=polar(0,0,a-0.06,r);
        line(b,[tail,p],colours[i],2);
        nova(b,...p,13+7*sin(i+t*2),colours[i]);
      }
      const size=rise(t,1.8,5)*(1-rise(t,43.8,44.54));
      if(size>0){
        pose(b,0,0,size,turn*0.28);
        poly(b,glass,'#322775bd',lilac,7);
        if(t>5&&t<37){
          b.save();mask(b,glass);
          b.globalAlpha*=gate(local,-0.1,0.45,5.53,6);
          b.rotate(0.11*sin(t*0.69));
          world(b,id,t);
          b.restore();
        }
        if(multi){
          for(let i=0;i<5;i++){
            const a=angle(i)+0.32*t;
            b.save();mask(b,glass);
            mask(b,[[0,0],polar(0,0,a-PI/5,600),polar(0,0,a+PI/5,600)]);
            b.globalAlpha*=multi;
            b.rotate(a+PI/2);b.translate(0,-193);b.scale(0.47,0.47);
            world(b,i,t);b.restore();
          }
        }
        b.restore();
        pose(c,0,0,size,turn*0.28);
        for(let j=0;j<6;j++){
          const p=glass[j],n=glass[(j+1)%6],inner=p.map(v=>v*0.81);
          poly(c,[p,n,n.map(v=>v*0.81),inner],j%2?'#bdedff48':'#e5c4ff28','#e6faffaa',2);
          star(c,...p,13+8*sin(t*3+j),white);
        }
        c.restore();
      }
      // The embossed print stays on the same loose facet through all three acts.
      const near=gate(t,0.4,2.3,4.1,6.3);
      const mx=lerp(218,-39,near)+rise(t,44,48)*149,my=lerp(174,69,near)-rise(t,44,48)*247;
      memory(c,mx,my,(0.64+1.42*near)*rise(t,0.4,2.4),0.22*cos(t*1.6));
      const z=lerp(rect.width/240/k,1.02,enter)*(1-0.42*near);
      const squeeze=id===1?active*(0.34+0.12*sin(t*4)):0;
      const a=turn+active*(id===3?0.041*sin(51*t):0.08*sin(t*2));
      place(key,x,y,z,a,1-rise(t,44,45.4),squeeze);
      impact(c,id,t,active,x,y,z);
      if(t>4.4&&t<41.5){
        c.save();c.globalAlpha=gate(t,4.4,5.8,39,41.5);
        box(c,-202,386,404,82,'#0b092de0');
        label(c,0,424,String(Math.floor(years)).padStart(2,'0')+' YEARS AWAY',31,white);
        for(let i=0;i<20;i++)box(c,-178+i*18,442,13,7,years>=i+1?colours[Math.floor(i/4)]:'#514874');
        c.restore();
      }
      if(t>36)crest(c,x,y,58*z+rise(t,37,43)*217,turn*2,t);
      shatter(c,t-44,308,45);
      nova(c,x,y,gate(t,41.6,44.5,44.6,46.8)*471,gold);
      if(t>46)box(c,-X,-Y,2*X,2*Y,'rgba(12,9,43,'+rise(t,46,48.9)+')');
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:'#0c092b'},veil);
      veil.animate([{opacity:1},{opacity:1,offset:0.6},{opacity:0}],{duration:900}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }

  function arms({place,vector}){
    const halves=sides.map(s=>{
      const g=vector(root.SentaiRobot.render([7],{cradle:false}),-27,-87,54,174);
      const svg=g.firstElementChild;
      svg.setAttribute('viewBox',(173+80*s)+' 136 54 174');
      svg.setAttribute('overflow','hidden');
      return g;
    });
    return (s,...args)=>place(halves[s<0?0:1],...args);
  }
  function shell(c,x,y,z,a,t,opacity,id){
    if(opacity<=0)return;
    pose(c,x,y,z,a);c.globalAlpha*=opacity;
    const pts=[[1,-109],[34,-69],[26,78],[0,108],[-31,71],[-33,-64]];
    poly(c,pts,fade(c,-34,0,34,0,white,'#8759fa61','#1ccaff4d',lilac),white,1.5);
    if(id!==undefined){
      c.save();mask(c,pts);
      c.scale(0.236,0.236);c.translate(147*sin(t),0);
      world(c,id,t);c.restore();
    }
    for(let j=0;j<6;j++)line(c,[pts[j],[-8,1]],'#f6edff99',1);
    poly(c,[pts[0],pts[1],[-8,1]],'#c1f8ff65');
    star(c,16,48*sin(t*3),12,frost);
    c.restore();
  }
  // Perspective mirror vault. Each strip has its own vanishing point as the
  // camera banks. The faint extra frames live only in the reflecting panels.
  function vault(c,X,Y,t,bank,speed,alpha){
    if(!alpha)return;
    pose(c,0,0,1,bank);c.globalAlpha*=alpha;
    const radius=Math.hypot(X,Y)*1.24;
    const center=[sin(t*0.78)*121,cos(t*0.61)*132];
    function corner(i,q){
      const r=86+q*q*radius;
      return polar(center[0]*(1-q),center[1]*(1-q),i*PI/4+0.21*sin(q*3+t),r);
    }
    for(let j=0;j<8;j++){
      const a=(j+frac(speed))/8,d=a+1/8;
      for(let i=0;i<8;i++){
        const p=corner(i,a),m=corner(i+1,a),n=corner(i+1,d),r=corner(i,d);
        const col=[frost,lilac,rose,green][i%4];
        poly(c,[p,m,n,r],fade(c,...p,...n,'#0d1138dd',col+'42','#261e5999'),col+'a0',1.7);
        poly(c,[p,n,r],'#dbfaff13');
        if(j===4||j===5) {
          const [x,y]=mix(p,n,0.5);
          pose(c,x,y,0.6,i*PI/4+t);
          c.globalAlpha*=sin(PI*(j-4+frac(speed))/2)*0.68;
          for(const s of sides){
            line(c,[[39*s,-76],[54*s,0],[50*s,65]],col,10);
            ring(c,54*s,0,9,white,3);
          }
          c.restore();
        }
      }
    }
    glow(c,...center,159,lilac,0.84);c.restore();
  }
  function hunter(c,x,y,s,a,t){
    if(s<=0)return;
    pose(c,x,y,s,a);
    for(const side of sides){
      c.save();c.scale(1,side);
      pose(c,-29,0,1,-0.23+sin(3*t)*0.25);
      path(c,'M-70 0 L-121 -119 L-32 -62 Q60 -102 155 -62 L30 -40 L1 -12Z',
        fade(c,0,0,0,-107,'#160e39','#513683','#e598ff'),lilac,3);
      path(c,'M-85 -84 L-30 -41 L97 -63 L-28 -26Z',voidInk,rose);
      glow(c,-73,-48,42,rose);c.restore();
      for(let i=0;i<4;i++){
        const len=228+56*sin(11*t+i);
        poly(c,[[-53,-14-i*4],[-len,-22-3*i],[-63,-39-i*3]],fade(c,-len,0,-53,0,'#6516bf00',rose,white));
      }
      c.restore();
    }
    path(c,'M-80 0 L-48 -32 L42 -25 L128 0 L42 25 L-48 32Z',fade(c,0,-34,0,34,white,'#603193',voidInk),lilac);
    path(c,'M-45 0 L4 -17 L89 0 L4 17Z',voidInk,rose,3);
    nova(c,12,0,31+sin(t*7)*9,rose);c.restore();
  }
  function lens(c,x,y,t,r){
    if(r<=0)return;
    pose(c,x,y,r/240,-0.32);
    glow(c,0,0,476,rose,0.64);
    for(let j=0;j<2;j++){
      if(j===1){
        disc(c,0,0,144,voidInk);
        ring(c,0,0,144,white,5);
        ring(c,0,0,153,gold,3);
      }
      c.save();c.scale(1,0.24);
      for(let i=0;i<105;i++){
        const a=frac(noise(i)+t*(0.24+noise(i+55)*0.4))*PI;
        c.beginPath();c.arc(0,0,152+noise(i+54)*294,a+(1-j)*PI,a+(1-j)*PI+0.42);
        c.strokeStyle=[rose,lilac,gold,white][i%4];c.lineWidth=3+13*noise(i+9);c.stroke();
      }
      c.restore();
    }
    star(c,144,0,55,gold);c.restore();
  }
  function cloud(c,x,y,r,col){
    pose(c,x,y,r);c.scale(1,0.57);
    for(let j=0;j<14;j++){
      const rr=(25+noise(j+5)*84)*(0.54+0.51*sin(j*PI/14));
      const x=-153+j*23, y=-rr*0.8+15*sin(j);
      disc(c,x,y,rr,fade(c,x,y-rr,x,y+rr,white,col,'#badcf8'));
      disc(c,x+16,y-rr*0.13,rr*0.62,'#ffffff6b');
    }
    for(let j=0;j<8;j++){
      const x=-202+noise(j+4)*318, y=14+j*8;
      line(c,[[x,y],[x+noise(j)*123,y]],'#f6ffff91',2+j%4);
    }
    c.restore();
  }
  function sky(c,X,Y,t,light){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#0f418e','#419de4','#a9e3ff','#fff6da'));
    glow(c,236,-266,475,white,0.86);
    disc(c,236,-266,54,'#fff9db');
    for(let j=0;j<13;j++){
      const x=(frac(noise(j)+t*0.008)-0.5)*(2*X+640);
      cloud(c,x,noise(j+22)*Y*1.56-Y*0.74,0.45+noise(j)*0.94,'#f4fdff');
    }
    if(light<1){
      c.save();c.globalAlpha*=1-light;
      box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#201943','#ba4062','#ff924a'));c.restore();
    }
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,arm=arms(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const dive=rise(t,33.3,36.8),out=rise(t,37.7,40.7),entry=rise(t,40,43.6);
      const bank=PI/2*(rise(t,3,4.6)-2*rise(t,7,9)+3*rise(t,11,13)-2*rise(t,15,17));
      const pursuit=gate(t,16.8,21,33,38);
      space(b,X,Y,t+49,gate(t,0,3,42,43));
      vault(b,X,Y,t,bank,t*1.42+rise(t,15,25)*12,1-rise(t,26,32));
      const hole=gate(t,26.3,33,37,39);
      const focus=[110*(1-dive),-65*(1-dive)];
      lens(b,...focus,t,hole*(218+810*rise(t,35.4,38)));
      const bounce=gate(t,3,5,15,18);
      const a=t*2.2;
      const side=2/PI*Math.asin(sin(a));
      const orbit=t*2.34;
      let x=side*(85+180*bounce)+pursuit*144;
      let y=cos(1.68*t)*(129+62*bounce);
      const bend=rise(t,27,31),radius=222*(1-dive);
      x=lerp(x,focus[0]+radius*cos(orbit),bend);
      y=lerp(y,focus[1]+radius*sin(orbit),bend);
      // Preserve the shared pivot and both tips when the short axis is narrow.
      const px=lerp(x,94*sin(t*1.72),out)*Math.min(1,(X-189)/337);
      const py=lerp(y,86*cos(t*1.54),out)*Math.min(1,(Y-189)/290);
      const scale=(0.57+0.54*rise(t,0,3.6))*(1-dive)+out*1.18;
      if(bounce){
        const strength=rise(abs(side),0.7,1)*bounce;
        nova(b,Math.sign(side)*356,y,131*strength,frost);
        for(let j=0;j<6;j++)gem(b,Math.sign(side)*(379+32*sin(j)),y+j*41-101,strength*53,t+j,lilac);
      }
      if(t>16&&t<39){
        const chase=rise(t,31,37.9);
        const hx=lerp(-X-246+(X+26)*pursuit,focus[0]+(1-chase)*279*cos(orbit-1.16),chase);
        const hy=lerp(-204*sin(t*1.45),focus[1]+(1-chase)*279*sin(orbit-1.16),chase);
        hunter(b,hx,hy,0.9*(1-chase),Math.atan2(py-hy,px-hx),t);
        for(let j=0;j<6;j++){
          const q=phase(t,20+j*1.97,21.6+j*1.97);
          if(!q||q>=1)continue;
          const m=mix([hx,hy],[px,py],q*1.58);
          m[1]+=sin(PI*q)*(j%2?125:-125);
          line(b,[mix(m,[hx,hy],0.21),m],rose,5);nova(b,...m,23,rose);
        }
      }
      if(entry){
        b.save();b.globalAlpha=entry;sky(b,X,Y,t,rise(t,45,51));b.restore();
      }
      for(const s of sides){
        const tilt=0.78*sin(t*2)+bank+6*dive*PI;
        const spread=73+74*bounce+76*rise(t,43,47);
        const [ax,ay]=polar(px,py,tilt,s*spread*scale);
        const rot=tilt+s*0.28*cos(t*2.8);
        arm(s,ax,ay,scale,rot);
        shell(c,ax,ay,scale,rot,t,0.81);
        if(t>38){
          const thrust=gate(t,38,42,47.5,51);
          for(let i=0;i<58;i++){
            const q=frac(noise(i)+t*1.46);
            const dx=ax+q*(noise(i+26)-0.5)*230;
            const dy=ay-679*q;
            glow(b,dx,dy,thrust*(79-39*q),i%2?red:gold,0.81*(1-q));
            if(i%3)line(b,[[dx,dy],[dx+8,dy-53]],'#ffdf98a9',thrust*4+0.01);
          }
        }
      }
      if(scale>0)memory(c,px,py,scale*0.43,0.35*sin(t*3));
      if(t<1.3)box(c,-X,-Y,2*X,2*Y,'rgba(12,9,43,'+(1-rise(t,0,1.3))+')');
      if(t>35&&t<41)nova(c,0,0,gate(t,35,37.7,38,40.6)*798,lilac);
      if(t>46)for(let i=0;i<17;i++){
        cloud(c,sin(i*7)*X,lerp(Y+470+noise(i)*460,cos(i*4)*Y,rise(t,46+noise(i)*2,51)),2.2,'#f4fdff');
      }
      if(t>49)box(c,-X,-Y,2*X,2*Y,'rgba(244,253,255,'+rise(t,49,51)+')');
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  function observatory(c,X,Y,t,open){
    const steel=fade(c,-451,-199,379,316,'#10102c','#807ab2','#34316a','#101333');
    // Five overlapping leaves pull back to uncover the sky.
    for(let i=0;i<5;i++){
      pose(c,0,-37,1,angle(i)+open*0.73);
      c.translate(1430*open+14,0);
      path(c,'M0 -7 L1970 -1470 V1470Z',steel,lilac,5);
      for(let j=0;j<6;j++){
        const d=109+j*112;
        line(c,[[d,-d*0.65],[d+17,0],[d,d*0.65]],'#181733',10);
        line(c,[[d,-d*0.65],[d+17,0],[d,d*0.65]],'#989ada',2);
        box(c,d+30,-31,7,57,colours[i]);
      }
      c.restore();
    }
    for(const s of sides){
      pose(c,s*(346+open*X),0);c.scale(s,1);
      box(c,0,-Y,X,2*Y,steel);
      line(c,[[0,-Y],[0,Y]],frost,7);
      for(let i=-14;i<=14;i++){
        const y=i*106;
        poly(c,[[8,y],[97,y-71],[169,y-63],[56,y+20]],voidInk,lilac,2);
        for(let j=0;j<4;j++)box(c,26+j*15,y-j*10,6,9,frost);
      }
      c.restore();
    }
    const deck=341+open*Y;
    box(c,-X,deck,X*2,Y,fade(c,0,deck,0,deck+167,'#878cc9','#171b49',voidInk));
    pose(c,0,deck,1);c.scale(1,0.21);
    for(let j=0;j<4;j++)ring(c,0,0,144+53*j,frost,5);
    c.restore();
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,vector,shoot}=sc,arm=arms(sc);
    const frame=vector(root.SentaiRobot.render(6),-200,-223,400,560);
    await shoot(46000,(b,c,t)=>{
      const open=rise(t,25,30.8),fadeOut=rise(t,41.6,46),show=1-fadeOut;
      b.globalAlpha=c.globalAlpha=show;
      sky(b,X,Y,t+51,1);
      if(open<1){
        b.save();b.globalAlpha*=1-rise(open,0.78,1);
        observatory(b,X,Y,t,open);b.restore();
      }
      if(open){
        // A rooftop anchors the frame while the clouds and birds pass behind.
        b.save();b.globalAlpha*=open;
        const horizon=441;
        box(b,-X,horizon,X*2,Y,fade(b,0,horizon,0,horizon+183,'#d8efff','#7793bc','#324372'));
        for(let j=-14;j<=14;j++){
          line(b,[[j*57,horizon],[j*361,Y+500]],'#47669b',2);
        }
        for(let j=0;j<9;j++)box(b,-X,horizon+j*j*11,X*2,2,'#e9f8ff');
        pose(b,0,horizon,1);b.scale(1,0.11);disc(b,0,0,162,'#20356266');b.restore();
        b.restore();
      }
      const close=gate(t,10,14,24,28);
      const meet=gate(t,31.3,33.6,37.2,39.4);
      const land=rise(t,24.7,27.1),dock=rise(t,2,6.2);
      const z=lerp(1.14+close*0.32,m.a/k,fadeOut);
      const x=lerp(0,(m.e+200*m.a)/k-X,fadeOut);
      const y=lerp(-16+open*101,(m.f+223*m.d)/k-Y,fadeOut);
      place(frame,x,y,z,0,show*(1-0.82*close-0.66*meet));
      for(const s of sides){
        const dx=lerp(272-70*dock-42*close,80*z,land);
        const reject=gate(t,7,7.8,9,10.8);
        const ax=x+s*(dx+reject*61);
        const ay=y-(1-dock)*(Y+180)+sin(t*3)*12*(1-land);
        const size=lerp(1.55+close*1.29,z,land);
        const a=s*(0.52*(1-dock)+0.07*sin(t*3.6)*(1-land));
        arm(s,ax,ay,size,a,show*(1-0.66*meet));
        const id=Math.min(4,Math.floor(phase(t,12.2,23.2)*5));
        const skin=1-rise(t,23.2,25.6);
        shell(c,ax,ay,size,a,t,skin,t>=12.2&&t<23.2?id:undefined);
        if(t>4&&t<12){
          const scan=gate(t,4,5,10,12),col=t<7?frost:red;
          const sy=ay+142*sin((t-4)*2.3);
          line(c,[[ax-94,sy],[ax+94,sy]],col,5*scan+0.001);glow(c,ax,sy,102*scan,col);
          pose(c,ax,ay);c.globalAlpha*=scan;
          for(const side of sides)for(const d of sides){
            line(c,[[side*94,d*141],[side*94,d*194],[side*49,d*194]],col,5);
          }
          c.restore();
        }
        if(t>20.6&&t<25.7){
          pose(c,ax,ay,size,a);
          for(let j=0;j<7;j++){
            const f=rise(t,20.6+j*0.49,22+j*0.49);
            line(c,[[0,0],[sin(j*4)*19*f,(j-3)*14*f],[j%2?26*f:-26*f,(j-3)*27*f]],white,1.8);
          }
          c.restore();
        }
        if(t>23&&t<27.5){
          pose(c,ax,ay,0.59);
          shatter(c,t-23.75,124,s*13);c.restore();
        }
        if(t>26&&t<30){
          nova(c,ax,y-74*z,93*gate(t,26.6,27.1,27.3,29),gold);
          glow(c,ax,y-74*z+158*rise(t,27,28.7),62,frost,gate(t,26.8,27.3,28.4,29.1));
        }
      }
      if(t>5.4&&t<11.9){
        c.save();c.globalAlpha*=gate(t,5.4,6.3,10.3,11.9);
        box(c,-212,-456,424,66,voidInk);
        label(c,0,-413,t<7?'SCANNING':'MATERIAL UNKNOWN',32,t<7?frost:'#ff928a');c.restore();
      }
      if(t>=12.2&&t<23.2) {
        const i=Math.floor((t-12.2)/2.2);
        for(let j=0;j<5;j++)nova(c,(j-2)*54,-377,j===i?28:10,colours[j]);
      }
      // A grown palm meets the old impression. Only the glass travels back
      // down to the arm. The second silhouette stays in the light.
      const near=gate(t,29.6,33,37,40.2);
      const descend=rise(t,37.3,40.5);
      const mx=lerp(-136*near*(1-rise(t,34.3,36.3)),x+101*z,descend);
      const my=lerp(-286,-188,near)*(1-descend)+descend*(y+64*z);
      const r=(0.59+1.84*near)*(1-0.71*descend);
      if(t>28){
        for(let j=0;j<7;j++){
          const bx=lerp(-X-200,X+190,phase(t-j*0.29,28,40));
          const by=-309+74*sin(j*2)+41*sin(0.55*t+j);
          for(const s of sides)line(c,[[bx,by],[bx+s*13,by-11*sin(6*t+j)],[bx+s*23,by-7*sin(6*t+j)]],'#203b65',2.6);
        }
      }
      memory(c,mx,my,r,0.18*cos(t*2)*(1-near));
      const reach=1-rise(t,34.3,36.3);
      if(meet){
        const handX=150*reach;
        glow(c,handX,-149,287,'#413886',0.59*meet);
        print(c,handX,-143,2.27,'#403277',0.31*meet);
        print(c,handX,-149,2.27,white,0.74*meet);
        nova(c,0,-139,44*gate(t,36,36.42,36.5,37.32),rose);
      }
      if(t>33&&t<41){
        c.save();c.globalAlpha*=gate(t,33,35.8,38,41);
        box(c,-108,123,216,70,'#244681ca');
        label(c,0,171,'HOME',38,white);c.restore();
      }
      if(t<2.5)box(c,-X,-Y,2*X,2*Y,'rgba(244,253,255,'+(1-rise(t,0,2.5))+')');
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:51000,wake:false,trail,land};
  themes.flashman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
