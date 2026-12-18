// Jetman — The Sky Is Falling. Five broken flight paths learn to draw one V.
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,curve,ramp,cloud,bolt,puffs,ribbon}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,floor,max,min,hypot}=Math;
  const white='#fffdf5',ink='#091027',ice='#78edff',gold='#ffc649',tear='#e655ff';
  const team=['#ff384f','#373956','#ffbf24','#f2fcff','#2289ff'];
  const sides=[-1,1],order=[0,-1,1,-2,2];
  const metal=(c,x,w)=>fade(c,x,0,x+w,0,'#162949','#95abbf','#ecffff','#455778','#10172f');
  function flash(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*1.7,col);
    poly(c,Array.from({length:8},(_,i)=>polar(x,y,i*PI/4,r*(i%2?0.074:i%4?0.54:1))),white);
  }
  function mist(c,X,Y,q){
    if(q>0)box(c,-X,-Y,2*X,2*Y,'rgba(234,250,255,'+q+')');
  }
  function ellipse(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function sky(c,X,Y,t,night=0){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,tint('#103989',ink,night),tint('#56caff','#65349d',night),tint('#fff8db','#ff8fa1',night)));
    const sx=195+77*sin(t*0.23),sy=-Y*0.54;
    for(let j=0;j<9;j++){
      const a=j*0.19+0.96+sin(t*0.14)*0.13;
      poly(c,[[sx,sy],polar(sx,sy,a,3*Y),polar(sx,sy,a+0.088,3*Y)],'#fff9c012');
    }
    glow(c,sx,sy,362,night>0.6?tear:white,0.72);
    disc(c,sx,sy,68,night>0.6?'#ffd0de':white);
    for(let i=0;i<14;i++){
      const r=0.4+noise(i)*1.35;
      cloud(c,(frac(noise(i+7)-t*0.027*r)-0.5)*(X*2+688),Y*(1.53*noise(i+42)-0.69),r,
        tint(white,'#d58bff',night),tint('#8ea9d7','#352857',night));
    }
  }
  // Long exposure of points moving towards the lens. Roll around the
  // vanishing point instead of the screen centre.
  function wind(c,X,Y,vx,vy,d,force,col=white){
    const reach=hypot(X,Y)*1.26;
    for(let i=0;i<176;i++){
      const q=frac(noise(i)+d*(0.42+noise(i+107)));
      const r=42+reach*q*q,a=i*2.4+0.17*sin(d*0.29);
      line(c,[polar(vx,vy,a,r),polar(vx,vy,a,r+2+force*274*q*q)],col+'72',0.6+q*1.7);
    }
  }
  function wing(c,t,id,size,side,beat){
    const col=team[id],lo=deep(col),hi=light(col,0.64);
    pose(c,0,0,size,side*beat*0.21);
    c.scale(side,1);
    const span=[1,1.14,0.84,1.07,0.93][id];
    c.scale(span,1);
    for(let i=0;i<9;i++){
      const flex=sin(t*6-i*0.37)*5;
      const x=22+i*9,y=8+i*2.4+flex;
      const tip=[x+18+i*4,87-i*5+flex+beat*12];
      poly(c,[[x-17,y],[x+7,y-8],tip,[x-3,tip[1]-13]],
        fade(c,x,y,...tip,lo,col,hi),ink,1.8);
      line(c,[[x,y+6],mix([x,y],tip,0.8)],'#ffffffa6',1.6);
    }
    path(c,'M0 5 Q38 -29 81 -13 L145 16 L95 14 L63 25 L14 39Z',fade(c,0,-19,0,43,white,col,lo),ink,3);
    path(c,'M11 2 Q54 -23 80 -9 L133 12',null,white,3);
    path(c,'M29 8 L60 0 L95 10 L69 9 L41 23Z',lo);
    c.restore();
  }
  // Original wing suits viewed from above. On a roll the nearer wing
  // crosses the fuselage as the other one turns edge-on.
  function flyer(c,i,x,y,s,t,a,roll=0){
    if(s<=0.001)return;
    const col=team[i],lit=light(col),shadow=deep(col);
    pose(c,x,y,s,a);
    const bank=cos(roll),flap=sin(t*6);
    for(const side of sides){
      pose(c,0,0);c.scale(bank,1);
      wing(c,t,i,0.98,side,0.43*flap);
      c.restore();
      pose(c,side*9,20,1,-side*(0.14+0.12*sin(t*4+i)));
      path(c,'M-11 -7 L10 1 L7 49 L12 77 L-3 80 L-12 44Z',fade(c,-10,0,10,0,shadow,col,lit),ink,3);
      line(c,[[-9,43],[7,47]],white,5);
      glow(c,1,77,26,ice);c.restore();
    }
    path(c,'M-31 -22 L0 -40 L31 -22 L19 29 L-17 29Z',fade(c,-28,0,29,0,shadow,col,lit),ink,4);
    path(c,'M-24 -17 L0 1 L24 -17 L0 18Z',white);
    line(c,[[-18,23],[18,23]],gold,5);
    pose(c,10*sin(roll),-43);
    disc(c,0,0,24,ink);disc(c,0,-2,21,fade(c,-13,-18,8,13,white,col,shadow));
    path(c,'M-18 -10 Q0 -20 18 -10 L9 0 L-11 0Z',ink,ice,1.6);c.restore();
    c.restore();
  }
  function flightLine(c,id,at,t,duration,width){
    const pts=Array.from({length:30},(_,j)=>at(t-duration*(1-j/29)));
    ribbon(c,pts,width+2,white,0.68);ribbon(c,pts,width,team[id],0.95);
  }
  function brokenGlass(c,X,Y,t,q){
    if(q<=0)return;
    for(let i=0;i<139;i++){
      const f=frac(noise(i)+t*(0.26+noise(i+24)*0.39));
      const r=(1-f)**2*hypot(X,Y),a=i*2.4;
      pose(c,...polar(0,-151,a,r),q*(1-f),a+t*(2+i%4));
      if(i%3)poly(c,[[0,0],[32,-19],[6,31]],'#adcffa99',white,2);
      else{
        box(c,-15,-28,30,56,metal(c,-15,30));
        box(c,-13,-24,26,14,ink);box(c,-7,3,14,6,ice);
      }
      c.restore();
    }
  }
  function station(c,X,Y,t){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#030719','#1b1a49','#1f81c7'));
    for(let j=0;j<171;j++){
      const x=(frac(noise(j)+0.007*t)-0.5)*X*2;
      disc(c,x,Y*(2*noise(j+71)-1),noise(j+7)*2.7,white);
    }
    const breach=rise(t,11,17);
    for(let ringNo=0;ringNo<3;ringNo++){
      const r=284+ringNo*206-27*sin(t*0.46);
      pose(c,0,-151,1,t*(ringNo%2?0.26:-0.14));
      ring(c,0,0,r,ink,52);ring(c,0,0,r,'#4a5774',27);
      for(let j=0;j<36;j++){
        pose(c,0,0,1,j*tau/36);
        box(c,-18,r-31,36,62,metal(c,-18,36));
        box(c,-14,r-13,28,25,ink);
        box(c,-11,r-7,22,6,breach?team[0]:ice);
        c.restore();
      }
      c.restore();
    }
    box(c,-X,107,2*X,Y,fade(c,0,107,0,Y,'#8294b1','#23294c',ink));
    for(let i=-11;i<=11;i++)line(c,[[i*51,107],[i*405,Y]],ink,5);
    for(let i=0;i<5;i++){
      const x=(i-2)*169;
      pose(c,x,132,1);
      box(c,-70,-117,140,304,metal(c,-70,140));
      box(c,-59,-92,118,234,fade(c,-59,0,59,0,'#203452',ink,'#485886'));
      const id=[3,1,0,2,4][i],col=team[id];
      const f=rise(t,id===0?3:12+id*0.48,id===0?5:14+id*0.48);
      for(let j=0;j<13;j++){
        const y=127-frac(j/13+t*(0.26+f))*197;
        line(c,[[-47,y],[0,y-13],[47,y]],f?light(col):'#586388',3);
      }
      glow(c,0,11,124,col,f);
      label(c,0,176,'0'+(i+1),21,ink);c.restore();
    }
  }
  // Four civilian locations, all caught in the same interrupted experiment.
  function district(c,i,t){
    const col=team[i];
    pose(c,((i-1)%2-0.5)*446,(floor((i-1)/2)-0.5)*382,0.98);
    box(c,-220,-187,440,374,ink);
    c.beginPath();c.rect(-211,-178,422,356);c.clip();
    box(c,-215,-182,430,364,fade(c,0,-182,0,182,'#1252ab','#ffe5bb','#ce835d'));
    disc(c,102,-78,39,white);
    for(let j=-6;j<=6;j++){
      const y=14-91*noise(j+i*41);
      box(c,j*44,y,42,210,'#565172');
      for(let k=0;k<6;k++)box(c,j*44+7,y+7+k*15,12,6,'#f8ca92');
    }
    if(i===1){
      poly(c,[[-47,-14],[47,-14],[195,182],[-195,182]],ink);
      for(let j=0;j<4;j++)box(c,-3,11+j*45,7,27,white);
      for(let j=0;j<8;j++)box(c,-149+j*39,98,26,11,white);
    }else if(i===2){
      for(let j=-6;j<=6;j++){
        const v=frac(t*0.5+j);
        poly(c,[[j*14,3],[j*77,192],[(j+1)*77,192]],j%2?'#517b38':'#987348');
        for(let k=0;k<5;k++)disc(c,j*(16+9*k),11+33*k+v,6+k*2,'#c7db65');
      }
      line(c,[[-132,-98],[-132,17]],ink,7);
      for(let j=0;j<3;j++)line(c,[[-132,-97],polar(-132,-97,j*tau/3+t,65)],white,9);
    }else if(i===3){
      box(c,-147,-49,294,186,white);
      poly(c,[[-178,-43],[0,-123],[178,-43]],'#6e364c',ink,5);
      for(let j=-2;j<=2;j++){
        box(c,j*56-17,-19,34,117,ink);
        box(c,j*56-27,-42,9,161,'#d3b899');
      }
    }else{
      for(let j=0;j<5;j++){
        const y=-84+j*56;
        line(c,[[-204,y],[176,y]],'#94412f',12);
        line(c,[[-126,y],[-44,y+56],[38,y]],gold,5);
      }
      box(c,81,-179,19,367,'#a73524');
      line(c,[[-82,-182],[-82,-132],[-143,-96],[-23,-96],[-82,-132]],ink,3);
    }
    const hit=rise(t,22+i*1.32,23.6+i*1.32);
    const y=-216+287*hit;
    line(c,[[114,-240],[0,y]],col,16);line(c,[[114,-240],[0,y]],white,3);
    flash(c,0,y,hit*(79+41*sin(t*8)),light(col));
    if(hit)ring(c,0,71,hit*157,white,4);
    c.restore();
  }
  // Folded facets alternately pass in front of and behind the tear.
  function intruder(c,x,y,t,s,open,cut=0){
    if(s<=0)return;
    pose(c,x,y,s);
    for(const side of sides){
      pose(c,0,side*cut*790,1,side*cut*0.54);
      c.scale(1,side);
      for(let j=0;j<13;j++){
        const a=PI*(j+0.5)/13;
        const r=127+open*(166+74*cos(j*8+t*2));
        const tip=polar(0,0,a+0.22*sin(t*2+j),r);
        const left=polar(0,0,a-0.38,134),right=polar(0,0,a+0.22,143);
        poly(c,[[0,0],left,tip,right],fade(c,0,0,...tip,ink,'#3e1861',tear),ink,5);
        poly(c,[left,tip,polar(0,0,a,122)],'#942ba3',light(tear),1);
      }
      path(c,'M-168 0 Q-97 118 0 88 Q97 118 168 0Z',ink,tear,4);
      path(c,'M-108 0 Q0 114 108 0Z',fade(c,-104,0,112,0,'#722bd8',white,tear));
      path(c,'M-19 0 Q0 99 19 0Z',ink);
      c.restore();
    }
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*116/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('jetman','after'),-120,-116,240,545);
    await shoot(49000,(b,c,t)=>{
      const enter=rise(t,0,2.5),breach=gate(t,8,14,18,22),scatter=rise(t,17,22);
      const skies=rise(t,29,33),sync=rise(t,35,41),turn=rise(t,42,45.8);
      b.globalAlpha=enter;
      if(t<22){
        station(b,X,Y,t);
        intruder(b,0,-151,t,breach*0.87,breach);
        for(let i=0;i<6;i++){
          const p=polar(0,-151,i*tau/6,335);
          bolt(c,0,-151,...p,21*i+floor(t*10),breach*0.78,tear);
        }
        brokenGlass(c,X,Y,t,gate(t,12,15,19.2,22));
        glow(b,0,122,261,team[0],gate(t,3,5,8,11));
      }
      if(scatter){
        b.save();b.globalAlpha*=scatter;
        sky(b,X,Y,t,1-skies);
        if(skies<1){
          b.save();b.globalAlpha*=1-skies;
          for(let j=1;j<5;j++)district(b,j,t);
          b.restore();
        }
        b.restore();
      }
      const [x,y]=mix(start,[0,78-224*rise(t,4.7,8.6)],enter);
      const show=1-gate(t,13.7,17,29.8,33);
      const z=lerp(r.width/240/k,0.58+0.59*skies,enter);
      place(key,x,y,z,turn*PI/2,show);
      for(let i=1;i<=4;i++){
        const q=rise(t,14.6+i*0.42,21+i*0.38);
        const pts=Array.from({length:31},(_,j)=>curve([order[i]*169,134],
          [order[i]*262,-771],[((i-1)%2-0.5)*446+111,(floor((i-1)/2)-0.5)*382-173],q*j/30));
        if(q>0&&q<1){
          ribbon(c,pts,13,team[i],1);ribbon(c,pts,3,white,1);flash(c,...pts[30],49,light(team[i]));
        }
      }
      if(t>30){
        const scale=rise(t,30,36);
        for(const d of sides){
          pose(b,0,y,scale*2.98,turn*PI/2);
          wing(b,t,0,1,d,sin(t*4));b.restore();
        }
        for(let i=0;i<5;i++){
          const n=order[i],f=rise(t,30+i*0.43,35+i*0.41);
          const xx=n*158+(1-sync)*77*sin(t*3+i*5);
          const yy=124+abs(n)*95+(1-sync)*102*cos(t*2+i*9)+(1-f)*(Y+400);
          const beat=lerp(t*(0.73+i*0.11)+i,t,sync);
          flyer(c,i,xx,yy,0.57,beat,(1-sync)*sin(t*3+i),0.3*sin(beat*6));
          glow(c,xx,yy,102,team[i],sync*0.49);
        }
        flash(c,0,y,372*gate(t,42,45.6,46.1,48),ice);
        wind(c,X,Y,0,y,ramp(t,41,46),turn);
        mist(c,X,Y,rise(t,46.3,49));
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:'#eafaff'},veil);
      veil.animate([{opacity:1},{opacity:1,offset:0.61},{opacity:0}],{duration:980}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }
  function guards({place,vector}){
    const pair=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([12],{cradle:false}),-28,-29,56,58);
      g.firstElementChild.setAttribute('viewBox',(172+d*40)+' 283 56 58');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(pair[d<0?0:1],...args);
  }
  // The world is a hinged street canyon. Project both ends of each block
  // separately, including the window panels and the elevated roads.
  function avenue(c,X,Y,t,distance,night,fold,bank,side){
    const vx=96*sin(t*0.74+side),vy=91*cos(t*0.61+side);
    const far=hypot(X,Y)*1.5;
    sky(c,X,Y,t,night);
    pose(c,vx,vy,1,bank);
    const project=(x,y,q)=>[x*q,y*q];
    function slab(x,y,u,v,a,b,col,edge){
      poly(c,[project(x,y,a),project(u,v,a),project(u,v,b),project(x,y,b)],col,edge,1.4);
    }
    for(const d of sides){
      pose(c,0,0,1,d*fold*PI*0.5);
      c.scale(d,1);
      for(let j=0;j<17;j++){
        const l=(j+frac(distance))/17;
        const q=0.04+l*l*far/198;
        const z=0.04+(l+0.055)**2*far/198;
        const id=j-floor(distance)+d*29;
        const x=156+noise(id)*59,h=181-145-noise(id+101)*427;
        const lit=tint('#9edfff','#ee95ff',night),mid=tint('#3365a0','#562471',night);
        slab(x,h,x,202,q,z,fade(c,0,h*z,0,202*z,lit,mid,ink),ink);
        slab(x,h,x+202,h,q,z,light(mid),ink);
        box(c,x*z,h*z,204*z,(203-h)*z,fade(c,x*z,h*z,(x+204)*z,h*z,mid,deep(mid),ink));
        line(c,[[x*z,201*z],[x*z,h*z],[(x+204)*z,h*z]],lit,1.9);
        for(let i=0;i<9;i++){
          const y=h+14+i*34;
          if(y>=168)break;
          slab(x,y,x,y+16,q,z,i%3?ink:lit);
          for(let k=0;k<4;k++)box(c,(x+13+46*k)*z,y*z,31*z,15*z,noise(id+i+k)>0.62?lit:ink);
        }
        if(id%3===0){
          line(c,[[x*z,h*z],[(x+19)*z,(h-73)*z]],ink,4);
          glow(c,(x+19)*z,(h-73)*z,10*z,night>0.4?tear:ice);
        }
        slab(0,204,x+11,204,q,z,'#323552');
        slab(76,204,80,204,q,z,gold);
        slab(139,204,156,204,q,z,mid,ice);
      }
      c.restore();
    }
    c.restore();
    wind(c,X,Y,vx,vy,distance*0.18,0.54);
  }
  // The same V is attempted three times. Forward motion is independent of
  // the roll so each trainee can overshoot and recover on a different beat.
  function school(i,t){
    const n=order[i],error=i?1-rise(t,12+i,21+i):0;
    const loop=rise(t,9+i*1.6,12.4+i*1.6);
    const y=abs(n)*82-88+68*sin(t*1.35);
    const collision=gate(t,3.1,4.45,4.62,6.15);
    const x=n*145+error*92*sin(t*2.9+i);
    return [abs(n)===1?lerp(x,n*27,collision):x,
      y+error*133*cos(t*2+i)*(abs(n)===1?1-collision:1)-103*sin(loop*PI)+(1-rise(t,0.8+i*0.51,3+i*0.5))*764];
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const vertical=Y>X;
    const job=shoot(duration,(b,c,t)=>{
      const dive=rise(t,12.8,19),fold=gate(t,19,29,42,51);
      const split=gate(t,26.5,32.8,45.7,51.8);
      const distance=1.7*t+ramp(t,14,23)*2.9+ramp(t,44,49)*4;
      const bank=0.32*sin(t*0.83)+PI*rise(t,21.3,28.8)+PI*rise(t,45.6,51.6);
      sky(b,X,Y,t);
      if(dive<1){
        for(let j=0;j<14;j++){
          const q=frac(t*0.37+noise(j));
          cloud(b,(noise(j+8)-0.5)*X*2,Y+208-q*(2*Y+416),q*2.1,white,'#a4bae1');
        }
        wind(b,X,Y,0,37,t*0.5,0.72);
      }
      if(dive){
        b.save();b.globalAlpha*=dive;
        avenue(b,X,Y,t,distance,0,fold,bank,0);
        if(split){
          const edge=lerp(vertical?Y:X,0,split);
          b.save();b.beginPath();
          if(vertical)b.rect(-X,edge,2*X,Y-edge);
          else b.rect(edge,-Y,X-edge,2*Y);
          b.clip();
          avenue(b,X,Y,t,distance*1.27,1,1-fold*0.78,-bank+PI,1);
          b.restore();
          const a=vertical?[-X,edge]:[edge,-Y],z=vertical?[X,edge]:[edge,Y];
          line(c,[a,z],tear,12*split);line(c,[a,z],white,3*split);
          for(let j=0;j<13;j++)glow(c,...mix(a,z,frac(j/13+t*0.31)),42*split,tear);
        }
        b.restore();
      }
      for(const d of sides){
        const angle=t*1.74+d;
        const rest=[d*(91+59*sin(angle)),209+42*cos(angle)];
        const point=vertical?[98*cos(angle),d*(Y*0.44+45*sin(angle))]:[d*(X*0.46+51*sin(angle)),71*sin(angle)];
        const [x,y]=mix(rest,point,split);
        const s=1.77+0.51*sin(2*t+d);
        guard(d,x,y,s,d*(0.14*sin(angle)+tau*rise(t,0,10)+tau*rise(t,25,38)));
        glow(b,x,y,97,ice,0.72);
        for(let i=0;i<7;i++){
          const a=i*tau/7+t*2.5;
          const p=polar(x,y,a,81);
          if(split)glow(sin(a)<0?b:c,...p,23*split,d<0?ice:tear);
        }
      }
      for(let i=0;i<5;i++){
        const d=i===0||i===1||i===3?-1:1;
        const at=u=>{
          const n=i===0?0:i<3?1:-1;
          const p=vertical?[n*173+41*cos(u+i),d*Y*0.52-146+42*sin(u+i)]:
            [d*X*0.51+n*108+26*sin(u*2),-134+58*cos(u+i)+n*74];
          return mix(school(i,u),p,split);
        };
        const move=rise(t,9+i*1.6,12.4+i*1.6);
        const wobble=i?(1-rise(t,9,19))*sin(t*3.2+i*5):0;
        const s=0.46+0.12*cos(t*1.42+i);
        flightLine(c,i,at,t,0.53,5);
        flyer(c,i,...at(t),s,t,0.67*wobble+0.29*sin(t*1.8)+move*tau,move*tau+wobble);
      }
      if(split){
        const q=gate(t,30,34,42,45);
        for(const d of sides){
          const center=vertical?[0,d*Y*0.5]:[d*X*0.5,0];
          pose(c,...center,1,t*d);c.globalAlpha*=q;
          const r=211+36*sin(2*t);
          for(let j=0;j<6;j++){
            c.rotate(PI/3);
            line(c,[[r,-61],[r+12,0],[r,61]],d>0?tear:ice,5);
          }
          c.restore();
        }
      }
      flash(c,0,0,333*gate(t,49,51.3,51.6,53.5),ice);
      mist(c,X,Y,1-rise(t,0,1.8)+rise(t,51.4,54));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  // The skyline unthreads from the foundations up. Keep each roof's
  // antenna and windows in local space as the whole block tips inward.
  function skyline(c,X,Y,t){
    for(let layer=0;layer<3;layer++){
      const w=65+layer*39;
      for(let i=-Math.ceil(X/w)-2;i<=Math.ceil(X/w)+2;i++){
        const seed=i+47*layer;
        const x=i*w+sin(t*0.36)*(layer+1)*23;
        const y=Y*(0.32+layer*0.21)+97-246*noise(seed+7);
        const pull=gate(t,3+noise(seed)*5,13+noise(seed)*9,31,34+noise(seed)*2);
        const q=pull*(0.34+0.64*noise(seed+19));
        pose(c,x*(1-q),y*(1-q)-158*q,1-q,-x*q*0.002);
        box(c,0,0,w-3,4*Y,fade(c,0,0,w,0,'#ffcf8d','#be6284','#4b467c','#192651',ink));
        box(c,0,0,w*0.7,4*Y,['#565386','#303970',ink][layer]);
        for(let j=0;j<13;j++){
          box(c,5,9+j*18,w*0.6,6,(j+i)%4?'#778ab4':gold);
          box(c,w*0.77,9+j*18,w*0.16,6,'#ffcf9a');
        }
        box(c,5,-12,w*0.4,12,ink);
        line(c,[[15,0],[15,-47]],ink,3);
        disc(c,15,-47,3,white);
        c.restore();
      }
    }
  }
  function finale(i,t,X,Y){
    const n=order[i],a=t*1.83+i*tau/5;
    const form=rise(t,21,25.8),edge=rise(t,27.2,30.5);
    const r=304+95*sin(t*3+i);
    const x=lerp(r*cos(a),n*151,form);
    const y=lerp(r*sin(a),-231+abs(n)*119+34*sin(t*3-abs(n)),form);
    return [x+X*2.29*rise(t,30.45,32.1)-X*1.54*edge,
      lerp(y+Y*1.43*(1-rise(t,16.4+i*0.4,19.4+i*0.39)),-80,edge)];
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,shoot,vector}=sc;
    const body=vector(root.SentaiRobot.render(11),-200,-312,400,560);
    const guard=guards(sc);
    await shoot(53000,(b,c,t)=>{
      const restore=rise(t,49.4,53),show=1-restore;
      const slice=rise(t,30.5,31.95),cut=rise(t,31.41,34.7);
      const arrival=rise(t,33.4,36.9),dock=rise(t,37.8,39.4);
      b.globalAlpha=c.globalAlpha=show;
      sky(b,X,Y,t,gate(t,1,8,31.5,36));
      skyline(b,X,Y,t);
      if(t<35){
        const open=rise(t,0.5,7);
        intruder(b,0,-80,t,(0.4+open*0.8)*(1-0.8*gate(t,17,22,27,30))*(1-rise(t,33.4,34.9)),open,cut);
        brokenGlass(b,X,Y,t,gate(t,3,7,13,19)*0.42+gate(t,31.45,31.9,33,35));
        wind(b,X,Y,0,-80,t*0.46,0.16+0.73*gate(t,7,10,15,18));
      }
      // Each pass briefly punches a cone of condensation through the sky.
      for(let i=0;i<5;i++){
        const u=(t-7-i*1.88)/2.54;
        if(u<0||u>1)continue;
        const d=i%2?1:-1,a=d*0.45;
        const at=v=>[d*(v-0.5)*1.55*X+order[i]*62,(0.5-v)*3.6*Y];
        const [x,y]=at(u),shock=gate(u,0.29,0.51,0.58,0.82);
        flightLine(c,i,at,u,0.62,40);
        pose(c,x,y,0.38+u*1.2,a);
        if(shock){
          const r=shock*231;
          poly(c,[[0,-44],[-r,121],[r,121]],fade(c,0,-44,0,121,'#ffffff00','#ffffff96',white));
          ellipse(c,0,121,r,38*shock,'#eaffffcc');
          for(let j=0;j<32;j++){
            const v=j*tau/32;
            disc(c,r*cos(v),121+38*shock*sin(v),shock*(8+noise(j)*27),'#ffffff87');
          }
        }
        flyer(c,i,0,0,1,t,0,tau*rise(u,0.25,0.82));
        c.restore();
      }
      if(t>16&&t<33){
        const span=gate(t,23,25.9,27.5,30);
        if(span){
          pose(c,0,-156,span*2.86);
          for(const d of sides)wing(c,t,0,1,d,-cos(t*3));
          // The five coloured paths share a single luminous keel.
          path(c,'M-32 7 L0 -39 L32 7 L14 26 L29 83 L0 64 L-29 83 L-14 26Z',
            fade(c,0,-39,0,83,white,gold,team[0],ink),white,2);
          for(const d of sides)line(c,[[0,-19],[d*14,5],[d*78,-6]],white,3);
          c.restore();
        }
        for(let i=4;i>=0;i--){
          const at=u=>finale(i,u,X,Y);
          const [x,y]=at(t),[px,py]=at(t-0.02);
          const a=lerp(Math.atan2(x-px,py-y),0,rise(t,21,24.9))+PI/2*rise(t,27.3,29.6);
          flightLine(c,i,at,t,1.32,20);
          flyer(c,i,x,y,(0.46+0.14*cos(t*2+i)*(1-span))*(1-rise(t,28.9,30.5)),t,a,tau*rise(t,20+i*0.31,22+i*0.31));
        }
        if(slice){
          const x=X*(slice*2-1);
          c.save(); c.globalAlpha*=1-rise(t,32,33);
          line(c,[[-X,-80],[x,-80]],ice,38*(1-cut));
          line(c,[[-X,-80],[x,-80]],white,11);
          flash(c,x,-80,203,ice);
          c.restore();
        }
      }
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(94+(1-arrival)*Y,(m.f+312*m.d)/k-Y,restore);
      const z=lerp(1.16,m.a/k,restore);
      if(arrival){
        const floorY=y+226*z;
        box(b,-X,floorY,2*X,2*Y,fade(b,0,floorY,0,Y,'#506181',ink));
        for(let j=-6;j<=6;j++)line(b,[[j*87,floorY],[j*320,floorY+Y]],j%3?'#809cd1':gold,4);
        ellipse(b,x,floorY,232*z,24*z,ink);
      }
      place(body,x,y,z,0,arrival*show);
      for(const d of sides){
        const launch=rise(t,33,37.8);
        const gx=lerp(d*(338+31*sin(t*1.7)),x+d*40*z,dock);
        const gy=lerp(218+48*cos(t*2+d),y,launch);
        const size=lerp(2.25+1.2*launch,z,dock);
        const visible=1-gate(t,2,7,31.7,34.4);
        guard(d,gx,gy,size,d*tau*launch,show*visible);
        flash(c,gx,gy,145*gate(t,39.16,39.45,39.56,40.55),gold);
      }
      // One last lapse of discipline on the victory pass.
      if(t>40&&t<51.2){
        for(let i=4;i>=0;i--){
          const n=order[i],roll=i===1?rise(t,43,46.4):0;
          const at=u=>{
            const a=i===1?tau*rise(u,43,46.4):0;
            // Reserve room above the outer wing at the top of the roll.
            const centre=-Y*0.58+22*sin(u*1.3);
            return [X*lerp(-1.9,1.93,phase(u,40,49.6))-abs(n)*106+sin(a)*48+90*(1-cos(a)),
              centre+n*53-33*(1-cos(a))];
          };
          flightLine(c,i,at,t,1.55,15);
          flyer(c,i,...at(t),0.32,t,PI/2,roll*tau);
        }
      }
      mist(c,X,Y,1-rise(t,0,1.8)+0.79*gate(t,31.36,31.6,31.68,32.3));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:54000,wake:false,trail,land};
  themes.jetman={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
