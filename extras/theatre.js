// Standalone bonus player. Nothing here reads the log, installs a part or writes to storage.
const $ = selector => document.querySelector(selector);
const params=new URLSearchParams(location.search);
const links=[...document.querySelectorAll('nav a')];
const link=links.find(a=>a.search==='?key='+params.get('key')) || links[0];
// Import only a film listed in the navigation, never a path from the URL.
const id=new URL(link.href).searchParams.get('key');
const speed=[0.25,0.5,1,1.5,2,4].includes(Number(params.get('speed'))) ? Number(params.get('speed')) : 1;
const canvas = $('canvas'), play = $('#play'), scrub = $('input'), chapter = $('#chapter');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
link.setAttribute('aria-current', 'page');
document.body.style.setProperty('--accent',link.dataset.accent);
document.title = link.textContent + ' · EX Theatre';

function parse(text) {
  const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  if (svg.tagName !== 'svg') throw Error('Invalid artwork');
  return svg;
}

async function image(svg, width, height) {
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await img.decode();
  return img;
}

// Lift the actual ornament off the key. Keep its original coordinates in the empty socket shot.
async function art(badge) {
  const response = await fetch(id + '.svg');
  if (!response.ok) throw Error(response.status);
  const source = parse(await response.text());
  const item = source.querySelector(badge.selector);
  const loose = source.cloneNode(false);
  loose.append(item);
  const h = source.viewBox.baseVal.height;
  const [key, ornament] = await Promise.all([image(source,1140,h*3), image(loose,1140,h*3)]);

  // Split the HQ drawing at its joints so the arms, head and upper body can take separate cues.
  const original = parse(SentaiRobot.render(41));
  const groups = {
    head:[9,17,26,27,28,36,40], arms:[6,7,8,11,16,25,29,31,35,38],
    feet:[2,3,4,12,13,14,15,20,24,32,33,34]
  };
  const parts = {};
  await Promise.all(['body',...Object.keys(groups)].map(async name=>{
    const layer = original.cloneNode(true);
    for (const part of layer.querySelectorAll('[data-part-number]')) {
      const n = Number(part.getAttribute('data-part-number'));
      const owner = Object.keys(groups).find(k=>groups[k].includes(n)) || 'body';
      if (n === 41) {
        // The ignition lights share one part but belong to three moving assemblies.
        const cut = { head:[0,110], body:[110,300], feet:[300,560] }[name];
        if (cut) {
          const mask = document.createElementNS(layer.namespaceURI,'clipPath');
          mask.id='lights-'+name;
          const rect=document.createElementNS(layer.namespaceURI,'rect');
          for(const [attr,v] of Object.entries({x:0,y:cut[0],width:400,height:cut[1]-cut[0]}))
            rect.setAttribute(attr,v);
          mask.append(rect);
          layer.querySelector('defs').append(mask);
          part.setAttribute('clip-path','url(#'+mask.id+')');
          continue;
        }
      }
      if (name !== owner) part.remove();
    }
    parts[name] = await image(layer,1200,1680);
  }));
  return {key,ornament,h,parts,badge};
}

async function start() {
  const film=await import('./'+id+'.js');
  const [assets]=await Promise.all([art(film.badge),
    document.fonts.load('32px Plate'),document.fonts.load('18px Dial')]);
  const { duration, acts, frame } = film;
  canvas.setAttribute('aria-label',film.description);
  const scene = project(canvas.getContext('2d',{alpha:false}),assets);
  let time = 0, last, request, index, playing = false;
  const stamp = t=> Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function render() {
    scene.draw(frame,time);
    const active = acts.findLastIndex(([start])=>start<=time);
    if(index!==active) {
      index=active;
      chapter.textContent=['I','II','III'][index]+' · '+acts[index][1]+' ›';
      chapter.setAttribute('aria-label',acts[index][1]+'. Jump to '+acts[(index+1)%acts.length][1]);
    }
    scrub.value=time;
    const clock=stamp(time)+' / '+stamp(duration);
    if ($('time').textContent!==clock) {
      $('time').textContent=clock;
      scrub.setAttribute('aria-valuetext',clock);
    }
  }
  function tick(now) {
    time=Math.min(duration,time+Math.max(0,now-last)*speed/1000);
    last=now;
    render();
    if(time===duration) run(false);
    else request=requestAnimationFrame(tick);
  }
  function run(go) {
    cancelAnimationFrame(request);
    playing=go;
    if(go && time===duration) time=0;
    play.textContent=go?'Pause':time===duration?'Replay':'Play';
    if(go && !document.hidden) {
      last=performance.now();
      request=requestAnimationFrame(tick);
    }
  }
  function seek(t) {
    time=t;
    render();
    run(playing && t<duration);
  }
  scrub.max=duration;
  play.disabled=scrub.disabled=chapter.disabled=false;
  play.onclick=()=>run(!playing);
  scrub.oninput=()=>seek(Number(scrub.value));
  chapter.onclick=()=>seek(acts[(index+1)%acts.length][0]);
  document.addEventListener('visibilitychange',()=>run(playing));
  motion.addEventListener('change',()=>{ if(motion.matches) run(false); });
  document.addEventListener('keydown',e=>{
    if(e.code==='Space' && e.target===document.body) {
      e.preventDefault();
      run(!playing);
    }
  });
  $('p').hidden=true;
  function size() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w || !h) return;
    const d=Math.min(devicePixelRatio,2,Math.sqrt(2800000/(w*h)));
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    render();
  }
  new ResizeObserver(size).observe(canvas);
  size();
  run(!motion.matches);
}

start().catch(error=>{
  $('p').textContent='The film could not load. Reload to try again.';
  console.error(error);
});

// Stage coordinates use a 1000-unit short edge. Every effect can be sampled at an arbitrary time.
function project(c, assets) {
  const K=SentaiKeyTurnKit.canvas;
  const {sin,cos,min,max,abs,PI}=Math;
  const {noise:n,frac,phase:p,rise:r,gate,rgba,tau}=K;
  const stage={c,...K,n,p,r,lerp:SentaiKeyTurnKit.lerp,mix:SentaiKeyTurnKit.mix};
  const {line,poly,disc,glow,ring,fade}=Object.fromEntries(
    ['line','poly','disc','glow','ring','fade'].map(k=>[k,K[k].bind(null,c)]));
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  function ellipse(x,y,w,h,col,edge,weight=2) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,tau);
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke();}
  }
  function at(x,y,s,a,draw,sy=s) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(s,sy); draw(); c.restore();
  }
  function alpha(a,draw) {
    if(a<=0) return;
    c.save(); c.globalAlpha*=min(1,a); draw(); c.restore();
  }
  function text(str,x,y,size,col,face='Plate',outline) {
    c.font=size+'px '+face;
    c.textAlign='center';c.textBaseline='middle';
    if(outline){c.lineWidth=size*0.11;c.strokeStyle=outline;c.strokeText(str,x,y);}
    c.fillStyle=col;c.fillText(str,x,y);
  }
  function sky(...cols) {
    const {X,Y}=stage;
    rect(-X,-Y,X*2,Y*2,cols.length===1?cols[0]:fade(0,-Y,0,Y,...cols));
  }
  function glint(x,y,s,col='#fff9d2',a=0) {
    if(s<0.2) return;
    glow(x,y,s*2.4,col,0.45);
    at(x,y,s/10,a,()=>poly([[0,-12],[1,-1],[8,0],[1,1],[0,12],[-1,1],[-8,0],[-1,-1]],'#ffffff'));
  }
  function burst(x,y,t,col,size=380,count=60,gravity=80) {
    if(t<0 || t>=1.6) return;
    glow(x,y,size*1.3,col,max(0,1-t*3));
    ring(x,y,size*(1-(1-min(1,t*1.7))**3),rgba(col,1-t*1.9),6);
    for(let i=0;i<count;i++) {
      const u=p(t,0,0.55+n(i)*1.05), a=tau*n(100+i), speed=size*(0.4+n(i+20));
      if(u===1) continue;
      const point=q=>[x+cos(a)*q*(2-q)*speed,y+sin(a)*q*(2-q)*speed+q*q*gravity];
      line([point(max(0,u-0.1)),point(u)],rgba(i%3?col:'#fff7dc',1-u*u),1+5*n(80+i));
    }
  }
  function motes(t,col,count=95,drift=1) {
    const {X,Y}=stage;
    for(let i=0;i<count;i++){
      const x=X*(n(i)*2-1)+sin(t*0.8+i)*36,y=Y*(1-2*frac(n(i+501)+t*drift*(0.022+0.042*n(i+3))));
      const s=(1.5+sin(i+t*3))*n(15+i)*2;
      disc(x,y,s,rgba(col,0.75));
      if(i%6===0) glow(x,y,s*6,col,0.36);
    }
  }
  function key(x,y,s,angle,turn,lift=0,flash=0) {
    at(x,y,s,angle,()=>{
      const h=assets.h, z=30*sin(turn), scale=cos(turn);
      const paint=img=>c.drawImage(img,-190,-h/2,380,h);
      if(abs(z)>1) {
        c.save(); c.globalAlpha*=0.55;
        for(let i=10;i>0;i--) at(-z*i/10,0,max(0.05,abs(scale)),0,()=>paint(assets.key),1);
        c.restore();
        rect(-z/2-abs(z)/2-14*abs(scale),h/2-242,abs(z)+28*abs(scale),182,
          fade(-abs(z),0,abs(z),0,'#814323','#ffe076','#bb6a17'));
      }
      at(0,0,max(0.025,abs(scale)),0,()=>{
        paint(assets.key);
        if(lift<1) alpha(1-lift,()=>at(0,-lift*80,1,0,()=>paint(assets.ornament)));
        if(flash>0) {
          const y=assets.badge.gems;
          for(let i=-2;i<=2;i++) {
            const u=max(0,1-abs(flash*6-(i+3)));
            glint(32*i,y,65*u);
          }
        }
      },1);
    });
  }
  function jewel(x,y,s,a=0) {
    at(x,y,s,a,()=>c.drawImage(assets.ornament,-190,-assets.badge.anchor,380,assets.h));
  }
  function robot(x,y,s,{tilt=0,head=0,bob=0,arms=[0,0],item=0,shine=0,fold=0}={}) {
    const draw=name=>c.drawImage(assets.parts[name],-200,-280,400,560);
    at(x,y,s,0,()=>{
      if(!fold)draw('feet');
      else {
        // Shorten the projected thigh as it points towards the lens.
        // The far boot tucks back while the other foot bears the load.
        for(const side of [-1,1]){
          const knee=55-70*fold, toe=255-fold*(side===1?149:89);
          at(0,0,side,0,()=>{
            const x=35+24*fold;
            poly([[9,19],[50,16],[x+24,knee+12],[x-23,knee+12]],fade(8,0,89,0,'#19192c','#eff8ff','#45588a'),'#11101f',4);
            rect(x-21,knee,42,toe-knee-5,fade(0,knee,0,toe,'#354687','#9dade0','#16234c'));
            rect(x-6,knee+19,12,toe-knee-55,'#edbe44');
            poly([[x-23,knee],[x,knee-14],[x+26,knee],[x+21,knee+21],[x-18,knee+21]],'#c92c44','#230c26',4);
            poly([[x-22,toe-40],[x+21,toe-40],[x+56,toe-16],[x+53,toe],[x-29,toe]],'#b31930','#211624',5);
            rect(x-26,toe-9,76,6,'#ffd262');
          });
        }
      }
      at(0,bob,1,tilt,()=>{
        draw('body');
        for(const sign of [-1,1]) {
          const pivot=sign*83;
          at(pivot,-135,1,-sign*arms[+(sign>0)],()=>{
            c.translate(-pivot,135);
            c.beginPath();c.rect(sign===1?0:-200,-280,200,560);c.clip();
            draw('arms');
          });
        }
        at(0,-203,1,head,()=>{
          c.translate(0,203);
          draw('head');
          line([[-10,-206],[10,-206]],'#9affe1',4);
          glow(0,-206,29,'#3dffa1',0.44);
          if(item) jewel(0,assets.badge.target,assets.badge.scale*item);
          if(shine) glint(0,assets.badge.glint,55*shine);
        });
        glow(0,-36,48,'#ffe473',0.36);
      });
    });
  }
  Object.assign(stage,{line,poly,disc,glow,ring,fade,rect,ellipse,at,alpha,text,sky,glint,burst,motes,key,jewel,robot});
  stage.draw=(frame,t)=>{
    const {width:w,height:h}=canvas, unit=min(w,h)/1000;
    stage.X=w/(2*unit);stage.Y=h/(2*unit);
    c.setTransform(unit,0,0,unit,w/2,h/2);
    c.lineCap='round';c.lineJoin='round';
    c.save();
    try { frame(stage,t); } finally { c.restore(); }
    const vignette=c.createRadialGradient(0,0,360,0,0,Math.hypot(stage.X,stage.Y));
    vignette.addColorStop(0,'#06041400');vignette.addColorStop(1,'#06041480');
    sky(vignette);
  };
  return stage;
}
