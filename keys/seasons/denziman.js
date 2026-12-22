// Denziman — The Lights Come Back
(function (root) {
  'use strict';
  const { themes, lerp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff', aqua = '#8fe2e0';
  const { tau, phase, rise, gate, noise, mix, pose, polar, theatre, line, poly, disc, fade, glow } = root.SentaiKeyTurnKit.canvas;
  function star(c, x, y, r, colour) {
    glow(c,x,y,r*1.6,colour,0.82);
    poly(c, [[x-r,y],[x-r*0.1,y-r*0.1],[x,y-r*1.4],[x+r*0.1,y-r*0.1],
      [x+r,y],[x+r*0.1,y+r*0.1],[x,y+r*1.4],[x-r*0.1,y+r*0.1]],white);
  }

  const blue = '#52bcff', copper = '#e78648', night = '#020711';
  const sides = [-1,1];
  const wrap = a => a-Math.floor(a);

  const { caretaker } = root.SentaiKeyTurnKit.canvas;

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

  // Lightning from the canvas test (PR 110): a stepped leader that feels its way from a to b in short jagged
  // steps, with branches that split off, wander and die out. While it searches it reforms at a quick, uneven
  // beat; once connected it fires as separate random strikes (see strikeAt). All flicker stays on the bolt,
  // never the whole screen.
  function seeded(n){
    let s=(Math.floor(n)%2147483646+2147483646)%2147483646+1;
    return ()=>(s=s*16807%2147483647)/2147483647;
  }
  function leaderTree(a,b,seed,forks,rough=0.55){
    const r=seeded(seed),R=(x,y)=>x+r()*(y-x);
    const dist=hypot(b[0]-a[0],b[1]-a[1])||1,step=max(6,dist/22);
    const main=[[a[0],a[1],0]],branches=[];
    let x=a[0],y=a[1],n=0;
    while(hypot(b[0]-x,b[1]-y)>step*1.2&&n<200){
      n++;
      const aim=Math.atan2(b[1]-y,b[0]-x)+R(-rough,rough);
      x+=cos(aim)*step*R(0.6,1.25);y+=sin(aim)*step*R(0.6,1.25);
      main.push([x,y,n]);
      if(n>1&&r()<forks){
        const grow=(sx,sy,heading,born,life,deep)=>{
          const br=[[sx,sy,born]];let bx=sx,by=sy,h=heading;
          for(let k=1;k<=life;k++){
            h+=R(-0.6,0.6);bx+=cos(h)*step*R(0.5,1);by+=sin(h)*step*R(0.5,1);
            br.push([bx,by,born+k]);
            if(deep<1&&r()<0.18)grow(bx,by,h+R(-1,1),born+k,floor(life*0.5),deep+1);
          }
          branches.push(br);
        };
        grow(x,y,Math.atan2(b[1]-y,b[0]-x)+(r()<0.5?-1:1)*R(0.45,1.1),n,floor(R(3,9)),0);
      }
    }
    main.push([b[0],b[1],++n]);
    return {main,branches,steps:n};
  }
  const upTo=(pts,s)=>{const out=[];for(const p of pts){if(p[2]>s)break;out.push(p);}return out;};
  function channel(c,pts,width,alpha,colour){
    if(pts.length<2||alpha<=0)return;
    c.save();c.globalCompositeOperation='lighter';c.lineCap=c.lineJoin='round';
    c.globalAlpha=alpha*0.16;line(c,pts,colour,width*9);
    c.globalAlpha=alpha*0.38;line(c,pts,colour,width*4);
    c.globalAlpha=alpha*0.85;line(c,pts,colour,width*1.9);
    c.globalAlpha=alpha;line(c,pts,white,width*0.8);
    c.restore();
  }
  // Each connected bolt fires as separate strikes, like the test's first bolt into the key. In every slot of
  // about two thirds of a second a leader snaps down in a few frames, the return stroke burns white and fades,
  // sometimes a second stroke follows down the same path, then a dark gap. Every strike gets a new shape and lands
  // a little off the aim point. Slots come from the act clock, so pausing and seeking hold.
  const slotLen=seed=>0.55+noise(seed*3+1)*0.45,slotShift=seed=>noise(seed*5+2)*slotLen(seed);
  function strikeTimes(seed,slot){
    const n=seed*389+slot*7919,len=slotLen(seed);
    const wait=0.05+noise(n+1)*0.3,grow=0.035+noise(n+2)*0.05,burn=0.1+noise(n+3)*0.12;
    const again=noise(n+4)<0.4,gap=0.035+noise(n+5)*0.04;
    const start=slot*len-slotShift(seed)+wait,end=start+grow+burn+(again?gap+burn:0);
    return {n,start,grow,burn,again,gap,end};
  }
  function strikeAt(t,seed){
    const slot=floor((t+slotShift(seed))/slotLen(seed)),T=strikeTimes(seed,slot),local=t-T.start;
    let phase=-1,heat=0;
    if(local>=0&&local<T.grow){phase=0;heat=local/T.grow;}
    else if(local>=T.grow&&local<T.grow+T.burn){phase=1;heat=1-(local-T.grow)/T.burn;}
    else if(T.again&&local>=T.grow+T.burn+T.gap&&local<T.end-T.start){phase=1;heat=0.8*(1-(local-T.grow-T.burn-T.gap)/T.burn);}
    return {phase,heat,n:T.n,slot,start:T.start};
  }
  // where a strike lands: a little off the aim point, never the same spot twice
  const landing=(a,b,n,length)=>{
    const off=min(48,length*0.14)*noise(n+9),ang=noise(n+10)*tau;
    return [b[0]+cos(ang)*off,b[1]+sin(ang)*off*0.7];
  };
  // a bolt remembers when it first connected, so scorch marks only show strikes it has really made
  const connected=new Map();
  // Strikes light the real models: bolts listed in LIGHTS report their heat here, and each act passes its key, robot or
  // dog to shine(), which brightens them and throws a short shadow away from the bolt, easing off over a quarter second.
  const flash={v:0,dx:1},LIGHTS=new Set([47,48,49,50,51,14,90,91,92,93,94,95,34,36,78]);
  let shineV=0,shineT=0;
  function shine(els,t){
    const dt=max(0,min(0.1,t-shineT));shineT=t;
    shineV=max(flash.v,shineV-dt*3.5);
    const v=shineV,d=flash.dx;
    for(const el of els)if(el)el.style.filter=v>0.02?`brightness(${(1+0.75*v).toFixed(2)}) drop-shadow(${(-d*16*v).toFixed(1)}px ${(11*v).toFixed(1)}px 3px rgba(2,4,22,${(0.8*v).toFixed(2)}))`:'';
    flash.v=0;
  }
  // The jolt is kept for one or two chosen strikes per act (the first hit of each bolt listed here).
  const JOLTS=new Set([14,92,21]);
  // In the harbour the rain stops in the air while a strike burns (harbor() reads stillRain on the next frame).
  let frozen=false,stillRain=-1,nextStill=-1;
  // the thunder jolt: one clear shake of the stage, only on the chosen strikes
  let lastJolt='';
  function jolt(c,id,power){
    const page=c.canvas?.parentElement?.parentNode;
    if(!page||lastJolt===id||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    lastJolt=id;
    const d=7*power,a=noise(id.length+power*7)*tau;
    page.animate([{transform:`translate(${(cos(a)*d).toFixed(1)}px,${(sin(a)*d).toFixed(1)}px)`},
      {transform:`translate(${(-cos(a)*d*0.5).toFixed(1)}px,${(-sin(a)*d*0.5).toFixed(1)}px)`},{transform:'translate(0,0)'}],
      {duration:320,easing:'ease-out'});
  }
  function bolt(c,t,a,b,seed,size,progress=1,colour=blue,depth=2) {
    const length=hypot(b[0]-a[0],b[1]-a[1]);
    if(progress<=0||size<0.035||length<1)return;
    const grown=progress<1,aim=b;
    let alpha,main,tree,s,hit=null;
    if(grown){
      connected.delete(seed);
      // still searching: the leader reforms at an uneven beat
      const beat=floor(t*11+1.3*sin(t*5.3+seed));
      const flick=0.55+0.45*noise(seed*13+beat);
      tree=leaderTree(a,b,seed*7919+beat*104729,depth?(depth>1?0.26:0.15):0,0.6);
      s=progress*tree.steps;alpha=flick*0.75;main=upTo(tree.main,s);
    }else{
      if(!connected.has(seed)||connected.get(seed)>t)connected.set(seed,t);
      const since=connected.get(seed);
      hit=strikeAt(t,seed);
      if(depth){
        // scorch marks: where the last strikes landed a spot burns white, cools through gold to copper over 4.5 s,
        // and a thin curl of smoke rises off it
        for(let k=0;k<=8;k++){
          const T=strikeTimes(seed,hit.slot-k),age=t-T.start-T.grow;
          if(age<0||age>4.5||T.start<since)continue;
          const p=landing(a,b,T.n,length),q=age/4.5,r=size*(3.6-1.8*q);
          glow(c,...p,size*10*(1-q),q<0.2?white:copper,0.55*(1-q));
          disc(c,...p,r,rgba(q<0.15?white:q<0.45?gold:copper,0.9*(1-q)));
          for(let m=0;m<3;m++){
            const up=age*(26+m*9),sway=sin(age*2.3+m*2+T.n)*(6+age*7);
            disc(c,p[0]+sway+(m-1)*size*2,p[1]-up-size*2,size*(1.2+age*1.3),rgba('#9aa3bd',0.32*(1-q)*min(1,age*3)));
          }
        }
        // afterimage: each spent channel hangs on for 0.8 s, thick and violet, drifting upward as it fades
        for(let k=0;k<=1;k++){
          const T=strikeTimes(seed,hit.slot-k),age=t-T.end;
          if(age<0||age>0.8||T.start<since)continue;
          const g=leaderTree(a,landing(a,b,T.n,length),T.n,depth>1?0.28:0.15,0.64),q=1-age/0.8;
          c.save();c.translate(0,-age*18);
          veil(c,0.6*q*q,()=>{
            channel(c,g.main,size*1.5,1,'#a08cff');
            for(const br of g.branches)channel(c,br,size*0.6,0.7,'#a08cff');
          });
          c.restore();
        }
      }
      // sheet lightning: rarely, in the dark between strikes, a patch glows behind the bolt's source
      if(hit.phase<0){
        const sheet=floor(t*2.2+seed),n=seed*53+sheet,u=wrap(t*2.2+seed);
        if(noise(n)<0.18&&u<0.2){
          const x=a[0]+(noise(n+1)-0.5)*length*0.8,y=a[1]+(noise(n+2)-0.3)*length*0.25;
          c.save();c.globalCompositeOperation='destination-over';
          glow(c,x,y,min(180,length*0.5)*(0.7+noise(n+3)*0.5),colour,0.32*sin(PI*u/0.2));
          c.restore();
        }
        glow(c,aim[0],aim[1],size*8,colour,0.25);
        return {phase:-1,heat:0};
      }
      const end=landing(a,b,hit.n,length);
      // a second stroke reuses the first stroke's channel, as real restrikes do
      tree=leaderTree(a,end,hit.n,depth?(depth>1?0.28:0.15):0,0.64);
      if(hit.phase===0){s=hit.heat*tree.steps;main=upTo(tree.main,s);alpha=0.8;}
      else{s=Infinity;main=tree.main;alpha=0.35+0.65*hit.heat;}
      b=end;
    }
    const width=size*(main===tree.main?1:0.6);
    channel(c,main,width,alpha,colour);
    for(const br of tree.branches)channel(c,s===Infinity?br:upTo(br,s),width*0.45,alpha*0.7,colour);
    const tip=main[main.length-1];
    if(!tip)return;
    const searching=main!==tree.main;
    glow(c,tip[0],tip[1],size*(searching?11:14),colour,(searching?0.75:0.9)*alpha);
    if(!searching&&hit){
      // 1. light on the scene: the strike lights what is round its landing, a local glow, never the whole frame
      const reach=min(190,length*0.55);
      glow(c,tip[0],tip[1],reach,colour,0.3*hit.heat);
      glow(c,a[0],a[1],reach*0.5,colour,0.12*hit.heat);
      if(LIGHTS.has(seed)&&hit.phase===1){flash.v=max(flash.v,hit.heat*min(1,size/3));flash.dx=Math.sign(a[0]-tip[0])||1;}
      if(JOLTS.has(seed)&&hit.heat>0.85)jolt(c,seed+':'+connected.get(seed).toFixed(2),1);
      if(frozen&&hit.phase===1&&hit.heat>0.4){nextStill=hit.start;frozenRain(c,tip,hit.n,hit.heat,colour);}
    }
    // Sparks: chips off the channel, a spray at the searching tip, a fountain where it lands.
    const k=depth?1:0.35,count=main.length-1,scale=(min(1,length/220)+0.35)*1.4;
    veil(c,min(1,size/1.5)*min(1,progress*4)*min(1,alpha*1.3),()=>{
      const flyer=(n,from,dirBase,spread,reach,rate,heavy)=>{
        const u=wrap(t*rate*(0.8+noise(n)*0.9)+noise(n+29));
        const dir=dirBase+(noise(n+13)-0.5)*spread,far=reach*(0.35+noise(n+19)*0.65);
        const at=v=>[from[0]+cos(dir)*v*far,from[1]+sin(dir)*v*far+heavy*v*v];
        const e=at(u),hot=1-u*u;
        line(c,[at(max(0,u-0.16)),e],rgba(n%3?colour:(n%2?gold:white),hot),(heavy>30?3:2.1)*(1-u)+0.3);
        if(n%2===0)disc(c,...e,2*hot+0.35,white);
        if(n%7===0)glow(c,...e,8*hot,colour,0.45);
      };
      for(let j=0;j<floor(48*k);j++){
        const n=seed*131+j,i=floor(noise(n+7)*count),p0=main[i],p1=main[min(count,i+1)];
        const along=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
        flyer(n,p0,along+PI/2*(j%2?1:-1),1.6,scale*(24+36*noise(n+41)),1.6,30);
      }
      if(searching)for(let j=0;j<floor(26*k);j++)flyer(seed*173+j,tip,noise(seed*173+j+3)*tau,0.6,scale*(28+44*noise(j+seed)),2.2,22);
      else for(let j=0;j<floor(70*k);j++)flyer(seed*197+j,tip,-PI/2+(noise(seed*197+j+5)-0.5)*PI*1.7,0.5,scale*(46+96*noise(j*3+seed)),1.2,70);
    });
    return hit?{phase:hit.phase,heat:hit.heat,tip}:{phase:0,heat:alpha,tip};
  }
  // Rain frozen in the strike: drops near the hit hang lit in the air while it burns.
  function frozenRain(c,tip,n,heat,colour){
    for(let j=0;j<150;j++){
      const ang=noise(n+j*7)*tau,dist=30+noise(n*2+j*3)*330;
      const x=tip[0]+cos(ang)*dist,y=tip[1]+sin(ang)*dist*0.9+50,fall=1-dist/360;
      line(c,[[x,y],[x-3,y+11]],rgba(j%4?white:colour,0.9*heat*fall),1.7);
      if(j%5===0)disc(c,x,y,1.6,rgba(white,heat*fall));
    }
  }
  // Upward streamers: just before a leader connects, short sparks of channel climb off the target to meet it.
  function streamer(c,t,from,to,seed,q,col){
    if(q<=0)return;
    const beat=floor(t*14+seed),dist=hypot(to[0]-from[0],to[1]-from[1]),head=Math.atan2(to[1]-from[1],to[0]-from[0]);
    for(let s=0;s<3;s++){
      const reach=(0.1+0.17*noise(seed*7+beat+s*3))*q*dist,ang=head+(noise(beat*3+s+seed)-0.5)*0.9;
      const tr=leaderTree(from,[from[0]+cos(ang)*reach,from[1]+sin(ang)*reach],seed*977+beat*31+s,0.14,0.7);
      channel(c,tr.main,1.5,0.9*q,col);
      for(const br of tr.branches)channel(c,br,0.7,0.55*q,col);
    }
    glow(c,...from,46,col,0.4*q);
  }
  // Corona: violet arcs crawl over the key's metal while it charges, on the bow ring and down both edges of the blade.
  function corona(c,center,scale,ang,t,q){
    if(q<=0)return;
    const cs=cos(ang),sn=sin(ang),at=([x,y])=>[center[0]+(x*cs-y*sn)*scale,center[1]+(x*sn+y*cs)*scale];
    for(let j=0;j<18;j++){
      const beat=floor(t*7+noise(j)*7),n=j*97+beat*13,u=wrap(noise(n)+t*0.35*(j%2?1:-1));
      const pts=[];
      for(let i=0;i<6;i++){
        const v=u+i*0.012,jit=(noise(n+i*5)-0.5)*10;
        if(j<11){const a=v*tau;pts.push(at([cos(a)*(CORONA.r+jit),CORONA.y+sin(a)*(CORONA.r+jit)]));}
        else{const side=j%2?1:-1;pts.push(at([side*(CORONA.w+jit),CORONA.top+wrap(v)*CORONA.len]));}
      }
      channel(c,pts,1.2,q*(0.55+0.45*noise(n+1)),'#b9a6ff');
    }
  }
  const CORONA={r:112,y:0,w:30,top:150,len:250};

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


  const {space,ring,path,box,rgba,label}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,max,min,abs,hypot,floor}=Math;
  const band=['#fa4742','#439eff','#ffda3a','#3af19c','#ff6bac'];
  const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  function veil(c,q,draw){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);draw();c.restore();
  }
  function dark(c,X,Y,q){veil(c,q,()=>box(c,-X,-Y,X*2,Y*2,night));}
  function ripple(c,x,y,t,col,r){
    if(t<0||t>1)return;
    veil(c,1-t,()=>{
      ring(c,x,y,r*t,col,7);ring(c,x,y,r*t*0.86,white,1.7);
      glow(c,x,y,130,col);
    });
  }
  const city=space.blocks({x:[-9,9],z:[0,13],skip:x=>abs(x)<2,
    height:(x,z)=>45+noise(x*46+z)**2*377});
  // where the rooftop lights are this frame (screen points), so the storm can strike them
  let masts=[],harborP=null;
  function harbor(c,X,Y,t,u,power,events=true){
    masts=[];
    const P=harborP=space.aim([126*sin(6*u),63+412*u*u,-1470+3300*u],[0,149,172+3280*u],0,{f:640});
    const h=P.horizon;
    box(c,-X,-Y,2*X,2*Y,fade(c,0,h-774,0,h+12,night,'#202451',root.SentaiKeyTurnKit.mix('#795675','#d57362',power)));
    const moon=space.farPoint(P,0.24,0.41);
    glow(c,moon[0],moon[1],281,gold,0.6);disc(c,moon[0],moon[1],69,'#ffe3b5');
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,'#6e7389','#133859',night));
    const blocks=[];
    for(const s of city){
      const v=P.view([s.cx,s.h/2,s.cz]);
      if(!space.inView(P,v,s.r,X,Y))continue;
      const depth=hypot(...v),lit=rise(power,s.gz*0.05,s.gz*0.05+0.24);
      blocks.push({d:depth,draw:()=>{
        space.solid(c,P,s,{t,lit,lamp:band[abs(s.seed)%5]},depth);
        const p=P.proj([s.cx,s.h,s.cz]);
        if(p&&s.seed%3===0){
          space.seg(c,P,[s.cx,s.h,s.cz],[s.cx,s.h+61,s.cz],night,3);
          const pt=P.proj([s.cx,s.h+61,s.cz]);
          if(pt)star(c,pt[0],pt[1],3+lit*14,gold);
        }
      }});
      if(s.seed%3===0){
        const pt=P.proj([s.cx,s.h+61,s.cz]);
        if(pt&&abs(pt[0])<X*0.92&&pt[1]>-Y*0.6&&pt[1]<Y)masts.push({id:s.seed,p:pt,d:depth,foot:P.proj([s.cx,0,s.cz])});
      }
    }
    for(let j=0;j<345;j++){
      const x=(noise(j)-0.5)*480,z=P.pos[2]+55+noise(40+j)*2730;
      space.seg(c,P,[x,1,z],[x+15+9*sin(t*3+j),1,z],rgba(j%5?aqua:gold,0.36),2);
    }
    for(let i=0;i<98;i++){
      const u=wrap(t*0.14+noise(i)),x=0.24*640+sin(t+i)*u*132;
      const y=h+u*u*(Y-h);
      line(c,[[x,y],[x+32*u,y]],rgba(gold,0.45*(1-u)),1+3*u);
    }
    if(events&&t>20&&t<32){
      const swell=gate(t,20.2,23,29,32);
      for(let i=0;i<5;i++){
        const u=wrap(0.21*t-i/5);
        space.ringOn(c,P,0,731,78+u*1870,rgba(band[i],swell*(1-u)),6,5,96);
      }
      const centre=P.proj([0,4,1117]);
      if(centre)plume(c,centre[0],centre[1],t,swell);
    }
    space.paint(blocks);
    const rt=stillRain>=0?stillRain:t;
    for(let i=0;i<103;i++){
      const x=X*(2*noise(i)-1),y=2*Y*(wrap(rt*(0.6+noise(i))+noise(13+i))-0.5);
      line(c,[[x,y],[x-11,y+39]],'#c2e4ff57',1.6);
    }
  }
  // The grime: dark oily smog that rolls in off the sea and smothers the city's lights. q 0..1 is how far it has
  // come. Faceless and shapeless on purpose: a dirt that hates light, drawn our own way.
  function grime(c,X,Y,t,q){
    if(q<=0)return;
    for(let i=0;i<70;i++){
      const x=X*(2*noise(i)-1)*1.2+60*sin(t*0.3+i),lift=noise(i+5);
      const y=Y*1.15-q*(Y*2.1)*lift+28*cos(t*0.4+i*1.7),r=150+noise(i+9)*230;
      glow(c,x,y,r,i%5?'#07060a':'#1b1a10',0.8*min(1,q*1.6)*(0.55+0.45*lift));
    }
    for(let i=0;i<40;i++){
      const x=X*(2*noise(i+70)-1),y=Y*(1-2*q*noise(i+90))+10*sin(t+i);
      disc(c,x,y,1.4,rgba('#8c8a52',0.35*q*(0.5+0.5*sin(t*2+i))));
    }
  }
  // The hidden base asleep under the city: rings of circuit cut into dark stone that wake from the centre out.
  function vault(c,X,Y,t,wake){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#0b1220','#070b15','#03050a'));
    for(let i=0;i<8;i++){
      const r=70+i*72,on=rise(wake,i/9,i/9+0.22),col=i%3?aqua:gold;
      ring(c,0,-40,r,'#16243a',10);
      for(let j=0;j<24+i*6;j++){
        const a=j*tau/(24+i*6)+i*0.4,len=0.06+0.08*noise(i*40+j);
        const arc=seq(5,v=>polar(0,-40,a+len*v,r));
        line(c,arc,rgba(col,0.15+0.75*on*(0.6+0.4*sin(t*3+j))),3);
      }
      for(let j=0;j<10;j++){
        const a=j*tau/10+i*0.7,p=polar(0,-40,a,r),q=polar(0,-40,a,r+36),bend=polar(0,-40,a+0.08,r+36);
        line(c,[p,q,bend],rgba(col,0.12+0.6*on),2);
        const pulse=wrap(t*0.6+noise(i*10+j));
        if(on>0.5)disc(c,...mix(p,q,pulse),3,rgba(white,on*(1-pulse)));
      }
      if(on>0)glow(c,0,-40,r*0.5,col,0.12*on);
    }
    for(let i=0;i<60;i++){
      const x=X*(2*noise(i+3)-1),y=Y*(2*wrap(noise(i)-t*0.02)-1);
      disc(c,x,y,1.3,rgba(gold,0.25+0.35*wake));
    }
  }
  // In the last act the grime gathers into one churning mass over the bay; the lit city burns it apart.
  function grimeMass(c,t,cx,cy,R,q,torn){
    if(q<=0)return;
    for(let i=0;i<46;i++){
      const a=noise(i)*tau+t*(0.25+noise(i+3)*0.3)*(i%2?1:-1),d=R*(0.15+0.75*noise(i+7))*(1+torn*2.6*noise(i+11));
      const x=cx+cos(a)*d,y=cy+sin(a)*d*0.6-torn*120*noise(i+13),r=R*(0.35+0.4*noise(i+17))*(1-torn*0.6);
      glow(c,x,y,r,i%6?'#06050a':'#22201a',0.85*q*(1-torn));
    }
  }
  function deep(c,X,Y,t,depth,panic=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#118695','#12365b',night,'#02040e'));
    for(let j=0;j<10;j++){
      const x=X*(2*noise(j)-1)+122*sin(t*0.3+j);
      poly(c,[[x,-Y],[x+65,-Y],[x-144,Y],[x-688,Y]],fade(c,0,-Y,0,Y,'#9dfdfd29','#71ccff00'));
    }
    // Swarms bank as a group, with a little lag at the back of each shoal.
    for(let i=0;i<53;i++){
      const x=2*(X+129)*(wrap(t*0.058+0.34*noise(i)+floor(i/19)*0.33)-0.5);
      const y=2*Y*(wrap(0.35*floor(i/19)+noise(i+74)*0.14+depth*0.4)-0.5)+39*sin(t+0.003*x);
      pose(c,x,y,0.37+noise(i+113)*0.6,0.24*cos(t+x*0.003));
      path(c,'M-16 0 Q0 -12 19 0 Q0 12 -16 0','#051f36');
      poly(c,[[-11,0],[-23,-7*sin(8*t+i)],[-23,7*sin(8*t+i)]],'#051f36');
      disc(c,10,-1,1.5,aqua);c.restore();
    }
    for(let j=0;j<113;j++){
      const r=2+noise(j)**6*19,x=(noise(j+42)*2-1)*X+18*cos(j+t);
      const y=(wrap(noise(j+3)-depth*2-t*(0.06+r*0.006))-0.5)*2*(Y+36);
      ring(c,x,y,r,'#9af5ff55',1.3);disc(c,x-r*0.35,y-r*0.48,r*0.19,white);
    }
    veil(c,panic*0.32,()=>box(c,-X,-Y,X*2,Y*2,'#9c2038'));
  }
  function windowFrame(c,X,Y,t,live){
    const r=439;
    ring(c,0,0,r+Y+X,night,2*(Y+X)+1);
    for(const [rad,w,col] of [[465,56,'#36455d'],[444,9,copper],[486,4,gold],[433,6,aqua]])ring(c,0,0,rad,col,w);
    for(let j=0;j<36;j++){
      const p=polar(0,0,j*tau/36,465);
      disc(c,...p,10,night);disc(c,...p,6,j%3?'#718398':gold);
      if(j%3===0)glow(c,...p,26,blue,live);
    }
    for(const d of sides){
      wheel(c,d*443,327,106,d*t*0.36);
      plate(c,d*406-37,295,74,Y-290);
    }
    if(Y>518){
      for(const d of sides){
        for(const offset of [0,189]){
          const y=d*(574+offset);
          plate(c,-349,y-74,698,148);
          box(c,-319,y-58,638,116,night);
          for(const side of sides)wheel(c,side*245,y,54,side*t*(0.25+live));
          line(c,seq(122,i=>[3*i-182,y+sin(t*8+i*0.37)*(4+live*35*sin(i*0.18))]),aqua,3);
        }
      }
    }
    plate(c,-X,330,2*X,42);
    for(let j=-13;j<14;j++)box(c,32*j,343,19,7,live>0.5?aqua:copper);
  }
  // Five answers on the phosphor scope, picked up by the mast on the dog.
  function scope(c,x,y,r,t,live){
    pose(c,x,y,r/250);
    disc(c,0,0,251,night);ring(c,0,0,249,copper,8);
    for(let i=1;i<=6;i++)ring(c,0,0,40*i,'#58dad479',1.8);
    for(let i=0;i<32;i++)line(c,[polar(0,0,i*tau/32,i%4?220:0),polar(0,0,i*tau/32,240)],'#65adbe73',2);
    for(let i=0;i<40;i++)line(c,[[0,0],polar(0,0,t*2-i*0.022,240)],rgba(aqua,0.36-i*0.009),5);
    band.forEach((col,i)=>{
      const p=polar(0,0,i*tau/5-PI/2,167),q=rise(live,i,i+1);
      star(c,...p,24*q,col);disc(c,...p,11*q,col);
      ripple(c,...p,wrap(t*0.73+i),col,79*q);
    });
    c.restore();
  }
  function bell(c,x,y,s,open,t){
    pose(c,x,y,s);
    for(const d of sides){
      pose(c,open*d*125,0);c.scale(d,1);
      path(c,'M0 -296 C290 -300 147 23 320 145 L321 182 H0 Z',
        fade(c,0,0,288,0,'#9e4828','#ffd578','#b86c36','#562832',gold),night,7);
      for(let j=0;j<13;j++){
        const a=j/13;
        line(c,[[0,-223+350*a],[127+120*a*a,-223+350*a]],j%2?'#53261a66':'#ffe38c88',4);
      }
      path(c,'M12 -273 Q159 -268 169 -86 Q183 39 257 131 L206 131 Q133 66 125 -86 Q113 -208 12 -226Z','#51243b',gold,4);
      for(let j=0;j<8;j++)disc(c,144+78*(j/8)**2,-137+j*35,7,aqua);
      box(c,0,144,321,19,gold);
      c.restore();
    }
    wheel(c,0,-307,57,t);c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const dog=caretaker(vector),key=vector(root.SentaiKeys.renderKey('denziman','after'),-120,-134,240,545);
    const from=[(r.left+r.width/2)/k-X,(r.top+134*r.height/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const fadeIn=rise(t,0,1.6),dive=rise(t,6,10),wake=rise(t,12,14),ping=rise(t,15,18);
      const volts=rise(t,26,33),turn=rise(t,38,42),end=rise(t,44,46);
      b.globalAlpha=fadeIn;
      if(dive<1){harbor(b,X,Y,t,rise(t,0,9),1-rise(t,1.5,7.5));grime(b,X,Y,t,rise(t,0.8,7));}
      veil(b,dive,()=>vault(b,X,Y,t,rise(t,12,20)+0.6*volts));
      const enter=rise(t,9,12);
      veil(b,enter,()=>windowFrame(b,X,Y,t,volts));
      const q=gate(t,14,18,26,32);
      if(q)scope(b,93,-89,253*q,t,(t-18)*0.72);
      const p=dog((X-219)*k,(Y+330)*k,k*417,t,{sleep:1-wake,sit:1-volts,look:-28*ping,
        alpha:enter,wag:volts,shake:gate(t,12,12.3,13,13.6)});
      const mast=[p.antenna[0]/k-X,p.antenna[1]/k-Y];
      for(let i=0;i<5;i++)ripple(c,...mast,(t-13-i*1.6)/4,band[i],563);
      const center=mix(from,mix([X-105,-Y+125],[86,-151],rise(t,26,31)),fadeIn);
      const keyScale=lerp(r.width/k/240,0.44+volts*0.63,fadeIn);
      place(key,...center,keyScale,PI/2*turn,1-end);
      corona(c,center,keyScale,PI/2*turn,t,gate(t,29,31.5,42,44.5));
      band.forEach((col,i)=>{
        const a=i*tau/5-PI/2,v=phase(t,26+i*0.92,28+i*0.92);
        const pt=mix(polar(93,-89,a,167),center,v);
        veil(c,gate(t,26+i*0.92,26.6+i*0.92,28+i*0.92,29+i*0.92),()=>star(c,...pt,36,col));
        sparks(c,center,t-28-i*0.92,150,21+i);
        const source=polar(0,0,a,436);
        streamer(c,t,center,source,47+i,gate(t,33,34.2,35.7,36),col);
        bolt(c,t,source,center,47+i,3*gate(t,32,35,39,42),phase(t,32,36),col);
      });
      streamer(c,t,center,mast,14,gate(t,36.3,36.8,37.7,38),white);
      bolt(c,t,mast,center,14,4*gate(t,36,38,42,44),phase(t,36,38));
      ripple(c,...center,(t-41)/4,gold,971);
      sparks(c,center,t-41.5,472,9);
      shine([key],t);
      dark(c,X,Y,end);
    }).finished;
  }

  // Looking through the lift. The three depths drift at different speeds,
  // with articulated impellers just outside the pressure glass.
  function intake(c,t,sink,alarm){
    const travel=sink*2040;
    for(const d of sides){
      const x=d*337;
      plate(c,x-38,-550,76,1100);
      for(let i=0;i<13;i++){
        const y=535+172*i-travel;
        if(abs(y)>520)continue;
        plate(c,x-69,y,138,25);
        line(c,[[x,y],[x-d*72,y-147]],'#51758b',12);
        disc(c,x,y+11,7,alarm>0.4?copper:aqua);
      }
      for(let i=0;i<3;i++){
        const y=524+813*i-travel;
        if(abs(y)>696)continue;
        pose(c,257*d,y,1.14,t*d*2);
        disc(c,0,0,192,'#0c192a');
        for(let j=0;j<10;j++){
          c.rotate(tau/10);
          path(c,'M0 20 Q92 42 87 148 L11 175 Q42 91 -7 31Z',
            fade(c,0,14,64,158,'#489da1','#20394e','#577490'),night,4);
          line(c,[[11,175],[87,148]],aqua,3);
        }
        ring(c,0,0,189,'#24425a',18);ring(c,0,0,174,aqua,4);
        wheel(c,0,0,63,-t*d*4);c.restore();
      }
    }
  }
  function risingWater(c,X,Y,t,q){
    if(q<=0)return;
    const level=lerp(Y+66,235,q);
    const crest=(x,j)=>level+22*sin(t*4+x*0.009+j)+11*cos(t*5+x*0.027);
    for(let j=0;j<2;j++){
      const points=seq(130,i=>{
        const x=(i/129*2-1)*X;
        return [x,crest(x,j)];
      });
      poly(c,[...points,[X,Y],[-X,Y]],fade(c,0,level-20,0,Y+104,'#7bf2ff47','#166eba94','#041a38'));
      line(c,points,j?mistBlue:'#71ddf1',3);
    }
    for(let i=0;i<96;i++){
      const x=X*(2*noise(i)-1)+16*sin(t*3+i),v=wrap(noise(i+41)+t*0.7);
      const y=crest(x,0)+v*v*272;
      ring(c,x,y,2+v*7,'#d9ffff96',1.5);
    }
  }
  function emergency(c,X,Y,t,q){
    if(q<=0)return;
    veil(c,q,()=>{
      for(const d of sides){
        const x=d*339;
        pose(c,x,-298,0.79);
        disc(c,0,0,95,night);ring(c,0,0,92,copper,7);
        for(let i=0;i<=20;i++){
          const a=2.33+4.77*i/20;
          line(c,[polar(0,0,a,61),polar(0,0,a,78)],i<14?aqua:'#ff543b',5);
        }
        const a=2.33+4.77*gate(t,11,22,26,30)+0.072*sin(t*21);
        line(c,[[0,0],polar(0,0,a,74)],gold,6);disc(c,0,0,12,copper);
        c.restore();
        glow(c,d*X,0,448,'#ff4c24',0.45);
      }
    });
  }
  // The bronze carries the impact into the water. Light ripples run through
  // the projected circles before the water column vents above the harbor.
  function resonance(c,X,Y,t){
    const u=phase(t,7.4,22.7);
    if(!u||u>=1)return;
    const climb=rise(t,10,21);
    const a=climb*PI*1.2;
    const P=space.aim([788*sin(a),116+climb*1682,-788*cos(a)],[0,316+climb*1007,0],0,{f:651});
    veil(c,gate(t,7.4,10,19,22.7),()=>{
      for(let i=0;i<17;i++){
        const v=wrap(u*1.64-i/17);
        const r=76+637*v;
        space.ringOn(c,P,0,0,r,rgba(i%4?mistBlue:gold,0.91*(1-v)),6-4*v,2010*v,64);
      }
      for(let j=0;j<5;j++){
        const pts=[];
        for(let i=0;i<73;i++){
          const v=i*u/72,angle=v*11+j*tau/5;
          const p=P.proj([(55+396*v)*sin(angle),v*1983,(55+396*v)*cos(angle)]);
          if(p)pts.push(p.slice(0,2));
        }
        if(pts.length>1){
          line(c,pts,rgba(band[j],0.33),15);
          line(c,pts,band[j],4);
          star(c,...pts[pts.length-1],26,band[j]);
        }
      }
    });
  }
  function plume(c,x,y,t,q){
    veil(c,q,()=>{
      for(let i=0;i<181;i++){
        const v=wrap(noise(i)+t*(0.46+noise(i+18)*0.33)),h=105+421*noise(i+73);
        const speed=(noise(i+13)-0.5)*728;
        const at=u=>[x+u*speed,y-4*u*(1-u)*h*q];
        line(c,[at(v),at(max(0,v-0.035))],rgba(i%7?mistBlue:white,(1-v)*0.81),2+i%6);
      }
      glow(c,x,y,197,aqua);
    });
  }
  function relay(c,t,center){
    for(let i=0;i<40;i++){
      const a=i*tau/40-PI/2,at=38+i*0.19;
      const contact=polar(0,-50,a,367);
      const next=polar(0,-50,a+tau/40,367);
      const q=gate(t,at-0.25,at+0.1,at+0.4,at+1.99);
      if(!q)continue;
      const col=band[i%5];
      line(c,[contact,next],rgba(col,q),6);
      if(i%4===0)bolt(c,t,center,contact,31+i,2*q,rise(t,at-0.48,at+0.04),col,1);
      star(c,...contact,22*q,col);
    }
  }

  // caretaker() builds the dog in the first group it asks for, so keep that group to light it
  function withDog(vector){
    const made=[],dog=caretaker((...a)=>{const g=vector(...a);made.push(g);return g;});
    return [dog,made[0]];
  }
  // Act 2: the part carries the charge back. It rides each strike down onto a dark rooftop, the block under it
  // lights, and the next strike carries it on, until the whole city is lit again and the grime has thinned away.
  const HOP=[5,10,15,20,25,30],LANE=[-0.55,0.35,-0.15,0.65,-0.45,0.15];
  function trail({pieces,duration}){
    const {X,Y,k,place,vector,shoot}=theatre();
    const spine=vector(root.SentaiRobot.render([1],{cradle:false}),-200,-188,400,560);
    for(const p of pieces)p.style.visibility='hidden';
    const hops=[];
    const job=shoot(duration,(b,c,t)=>{
      let power=0;
      for(const h of HOP)power+=rise(t,h+0.5,h+2.6)/HOP.length;
      frozen=true;nextStill=-1;
      harbor(b,X,Y,t,0.45+0.45*rise(t,0,46),power,false);
      grime(b,X,Y,t,0.85*(1-power));
      const pts=[];
      HOP.forEach((h,i)=>{
        let p=[LANE[i]*X,Y*0.05];
        let m=masts.find(q=>q.id===hops[i]);
        if(!m||t<h){
          const taken=new Set(hops.filter((_,j)=>j!==i));
          m=masts.filter(q=>!taken.has(q.id)).sort((u,v)=>abs(u.p[0]-LANE[i]*X)+u.d*0.05-abs(v.p[0]-LANE[i]*X)-v.d*0.05)[0];
          if(m)hops[i]=m.id;
        }
        if(m)p=m.p;
        pts.push(p);
        if(t<h-0.5||t>h+6)return;
        const hit=bolt(c,t,[p[0]*0.7+(noise(i)-0.5)*240,-Y],p,90+i,4.2*gate(t,h,h+0.6,h+3,h+4.5),rise(t,h,h+0.6),band[i%5]);
        if(m&&m.foot&&hit&&hit.phase===1)reflect(c,m.foot,hit.tip,hit.heat,band[i%5],t,Y);
        ripple(c,...p,(t-h-0.6)/3,band[i%5],320);
      });
      stillRain=nextStill;
      // the part: down the first bolt, then an arc of light from roof to roof, then up and away
      let at;
      if(t<HOP[0]+0.6)at=mix([pts[0][0]*0.7,-Y-260],pts[0],rise(t,HOP[0]-1,HOP[0]+0.6));
      else{
        const i=min(HOP.length-1,floor((t-HOP[0]-0.6)/5)),from=pts[i];
        if(i===HOP.length-1)at=mix(from,[from[0]*0.3,-Y-320],rise(t,36,44));
        else{
          const e=rise(t,HOP[i]+2.6,HOP[i+1]+0.6);
          at=mix(from,pts[i+1],e);at[1]-=sin(PI*e)*190;
          if(e>0&&e<1)glow(c,...at,60,band[(i+1)%5],0.5);
        }
      }
      // a halo behind the part so it reads against the dark city, brighter while it rides a strike
      glow(b,...at,150,gold,0.35+0.4*flash.v);
      place(spine,...at,1.15,0.35*sin(t*1.3),1);
      shine([spine],t);
      dark(c,X,Y,1-rise(t,0,1)+rise(t,47,49));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  const mistBlue='#aceeff';
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,vector,shoot}=theatre(),[dog,dogEl]=withDog(vector);
    const cradle=vector(root.SentaiRobot.render([]),-200,-188,400,560);
    const spine=vector(root.SentaiRobot.render([1],{cradle:false}),-200,-188,400,560);
    const targets=[];
    await shoot(52000,(b,c,t)=>{
      const wind=rise(t,1,6),hit=rise(t,6,7.4),recover=rise(t,7.4,12);
      const open=rise(t,10,16),ascend=rise(t,15,23),sky=rise(t,20,24);
      const home=rise(t,29,34),lock=rise(t,34,38),restore=rise(t,49,52);
      const alpha=1-restore;
      b.globalAlpha=c.globalAlpha=alpha;
      const swing=0,torn=rise(t,7.6,13);
      const z=lerp(1.35-0.35*ascend+0.31*home,m.a/k,restore);
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(-260+260*rise(t,11,17)-112*ascend-7*home,(m.f+188*m.d)/k-Y,restore);
      frozen=t>20&&t<33;nextStill=-1;
      harbor(b,X,Y,t,t<20?0.92-0.08*rise(t,0,20):1-rise(t,21,32),1);
      grimeMass(b,t,0,-260,300,rise(t,0,3),torn);
      // every lit roof answers at once: thin bolts climb from the rooftop lights into the mass and tear it open
      masts.slice(0,9).forEach((q,i)=>{
        bolt(c,t,q.p,[(i-4)*40,-250],60+i,1.6*gate(t,5.6+i*0.12,6.4+i*0.12,9.5,11),rise(t,5.6+i*0.12,6.6+i*0.12),band[i%5],1);
      });
      if(t<17)for(const d of sides)bolt(c,t,[x,y],[x+d*260,y+300],35+d,4*gate(t,11,11.8,14,16),rise(t,11,12),gold);
      sparks(c,[0,-260],t-7.6,520,36);
      for(let j=0;j<5;j++)ripple(c,0,-260,(t-7.6-j*0.9)/4.5,band[j],900);
      const zoom=gate(t,20,23,29,34);
      place(cradle,x,y+514*(1-home),z,0,home*alpha);
      place(spine,x,y,z,swing,alpha*(1-zoom)*rise(t,8.5,10.5));
      for(let j=0;j<5;j++){
        let p=[(j-2)*183,59*sin(j*4)];
        // strike the rooftop light nearest this bolt's lane, nearer towers first; keep it while it is in view
        if(sky>0&&masts.length){
          let m=masts.find(q=>q.id===targets[j]);
          if(!m||t<22+j){
            const taken=new Set(targets.filter((_,i)=>i!==j));
            m=masts.filter(q=>!taken.has(q.id)).sort((a,b)=>abs(a.p[0]-p[0])+a.d*0.08-abs(b.p[0]-p[0])-b.d*0.08)[0];
            if(m)targets[j]=m.id;
          }
          if(m)p=m.p;
        }
        const m=sky>0?masts.find(q=>q.id===targets[j]):null;
        const hit=bolt(c,t,[p[0]*1.4,-Y],p,j+19,4*gate(t,22+j,23+j,25+j,27+j),rise(t,22+j,23+j),band[j]);
        if(m&&m.foot&&hit&&hit.phase===1)reflect(c,m.foot,hit.tip,hit.heat,band[j],t,Y);
        ripple(c,...p,(t-23-j)/3.3,band[j],270);
      }
      // two strikes come down in the open water in front of the camera; the glow spreads across the surface in rings
      if(sky>0&&harborP)for(const [t0,x0,col,seed] of [[28.6,-120,aqua,61],[30.8,130,gold,62]]){
        if(t<t0||t>t0+4.5)continue;
        const z=harborP.pos[2]+420,tip=harborP.proj([x0,1,z]);  // the camera races back, so the strike rides along with it
        if(!tip)continue;
        const hit=bolt(c,t,[tip[0]*1.3+40,-Y],tip.slice(0,2),seed,4.5*gate(t,t0,t0+0.6,t0+2.3,t0+3),rise(t,t0,t0+0.6),col);
        if(hit&&hit.phase===1)reflect(c,tip,hit.tip,hit.heat,col,t,Y);
        const age=t-t0-0.6;
        if(age>0)for(let i=0;i<3;i++){
          const a=age-i*0.35;
          if(a<0||a>3.6)continue;
          space.ringOn(c,harborP,x0,z,30+a*230,rgba(i?col:white,0.85*(1-a/3.6)),6-a,2,72);
        }
        if(age>0&&age<3.9){c.save();c.translate(tip[0],tip[1]);c.scale(1,0.3);glow(c,0,0,110+age*170,col,0.6*(1-age/3.9));c.restore();}
      }
      stillRain=frozen?nextStill:-1;
      veil(b,home,()=>{
        plate(b,-X,339,X*2,Y-336);
        for(let j=0;j<6;j++){
          plate(b,-317,484+j*87,634,74);
          for(let i=0;i<21;i++)box(b,-280+27*i,505+87*j,12,29,i===floor(t*4+j)%21?gold:night);
        }
        for(let j=0;j<40;j++){
          const a=tau*j/40-PI/2,p=polar(0,-50,a,367);
          line(b,[p,polar(0,-50,a,337)],'#9faeba',5);
          ring(b,...p,15,night,11);ring(b,...p,15,'#ffcc72',3);
          glow(b,...p,35,band[j%5],gate(t,38+j*0.19,38.3+j*0.19,39+j*0.19,40+j*0.19));
        }
      });
      relay(c,t,[x,y]);
      veil(b,gate(t,31,34,37,40),()=>{
        for(let j=0;j<12;j++){
          const q=rise(t,32+j*0.28,33.6+j*0.28);
          const d=j%2?1:-1;
          const yy=y+(j-5.5)*24;
          const xx=x+d*(514-466*q);
          plate(b,xx+(d<0?-240:0),yy,240,16);
          disc(b,xx,yy+8,7,band[j%5]);
          bolt(b,t,[xx,yy+8],[x,yy+8],15+j,1.7*q,1,band[j%5],0);
        }
      });
      const friend=dog((X-226)*k,(Y+339)*k,324*k,t,{alpha:home*alpha,sit:rise(t,41,45),
        wag:lock,look:-24*home+17*rise(t,45,48)});
      for(const d of sides){
        const tip=[x+d*47*z,y-34*z];
        plateOn(c,tip,d,lock,gate(t,32,35,38,40));
        sparks(c,tip,t-37.9,218,21+d);
      }
      const mast=[friend.antenna[0]/k-X,friend.antenna[1]/k-Y];
      ball(c,t,polar(0,-50,2.3,367),mast);
      bolt(c,t,[x,y],mast,78,3*gate(t,45,46,47,48),rise(t,45,46));
      star(c,...mast,29*gate(t,46,47,48,50),gold);
      veil(c,lock,()=>label(c,0,419,'01 / 41',48,aqua));
      shine([spine,cradle,dogEl],t);
      dark(c,X,Y,1-rise(t,0,1));
    }).finished;
  }
  // A reflection of a strike: a shimmering column of its colour down the wet street or water below the hit.
  function reflect(c,foot,tip,heat,col,t,Y){
    const top=foot[1];
    if(!(top>-Y&&top<Y)||!(abs(foot[0])<4000))return;  // a foot right at the camera projects far off; skip it
    const depth=min(Y-top,Y*0.8,max(120,(top-tip[1])*0.9));
    if(depth<=0)return;
    c.save();c.globalCompositeOperation='lighter';
    for(let y=0;y<depth;y+=9){
      const v=y/depth,x=foot[0]+sin(y*0.07+t*9)*(3+y*0.05),w=(5+v*16)*(0.6+0.4*noise(floor(y/9)+floor(t*20)));
      line(c,[[x-w,top+y],[x+w,top+y]],rgba(y%18?col:white,0.75*heat*(1-v)),3);
    }
    glow(c,foot[0],top,70,col,0.5*heat);
    c.restore();
  }
  // Ball lightning, once: it drops off the relay ring, wanders down to the dog's mast and bursts there,
  // and the robot's answering bolt follows.
  function ball(c,t,from,to){
    const show=gate(t,40.6,41.2,44.9,45.05);
    if(show<=0)return;
    const e=rise(t,41.2,45),p=mix(from,to,e);
    p[0]+=sin(t*3.1)*28*(1-e);p[1]+=cos(t*2.3)*20*(1-e);
    for(let i=1;i<6;i++){const q=rise(t-i*0.06,41.2,45);disc(c,lerp(from[0],to[0],q),lerp(from[1],to[1],q),5-i*0.7,rgba('#c9b8ff',0.5*show*(1-i/6)));}
    glow(c,...p,78,'#a08cff',0.7*show);glow(c,...p,30,white,0.9*show);disc(c,...p,10,rgba(white,show));
    for(let j=0;j<6;j++){
      const n=j*31+floor(t*12),a0=noise(n)*tau,pts=[];
      for(let i=0;i<5;i++)pts.push(polar(...p,a0+i*0.28+(noise(n+i)-0.5)*0.3,11+i*4+noise(n+i*3)*5));
      channel(c,pts,1.1,show,'#c9b8ff');
    }
    flash.v=max(flash.v,0.45*show);flash.dx=Math.sign(p[0]-to[0])||1;
    sparks(c,to,t-45,190,88);
  }
  function plateOn(c,p,d,q,opacity){
    veil(c,opacity,()=>{
      const x=p[0]+d*433*(1-q);
      plate(c,x+(d<0?-494:0),p[1]-25,494,50);
      wheel(c,x,p[1],49,d*q*PI);
    });
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:49000,wake:false,trail,land};
  themes.denziman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
