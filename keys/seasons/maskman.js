// Maskman · The Sixth Reflection. One clock, two sides of the water.
// The surface is y=0. A second camera below it has its own cast and clock.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,svgEl,pageLayer,lerp,mix:tint}=kit;
  const {space,model:M,rig,tau,theatre,box,ring,disc,glow,rgba,poly,line,fade,noise,frac,rise}=kit.canvas;
  const {mats,block,move,join,tube,ball,lathe,turn}=M,{app,add,mul,mix:mid}=M.vec;
  const {sin,cos,abs,PI,max,min,hypot,floor}=Math,{poses,track,blend}=rig;
  const lite=kit.canvas.lightSet(),ACT2=60,ACT3=148,END=222;
  const both=[-1,1],five=[0,1,2,3,4],O=[0,0,0],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const cache=new Map(),memo=(id,f)=>{if(!cache.has(id))cache.set(id,f());return cache.get(id);};
  const colors=['#ff4842','#90affe','#16caff','#ffce27','#ff74b3'],sun='#ffd48b',ice='#cdfbff',iris='#cf89ff';
  const wood=mats.matte('#76372a'),lacquer=mats.paint('#b64829'),gold=mats.metal('#ffbd4e'),
    steel=mats.metal('#e4effb'),iron=mats.metal('#373553'),rock=mats.matte('#383052'),
    fire=mats.glow('#fff1ac'),crystal=mats.glow('#da9dff');
  const windowAt=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  const ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a)));
  const at=(m,x=0,y=0,z=0,r=O,s=1)=>move(m,{at:[x,y,z],turn:r,scale:s});
  const bar=(w,h,d,m,x=0,y=0,z=0,r)=>at(block(w,h,d,m,{bevel:0,y:-h/2}),x,y,z,r);
  const cyl=(r,h,m,n=lite?7:12)=>lathe([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],n,m,{hard:true});
  const rod=(a,b,w,m)=>tube([a,b],w,lite?4:7,m);
  const radial=(a,r,y)=>[r*cos(a),y,r*sin(a)];
  function stage(b,eye,target,f=692,dark=false){
    const P=space.aim(eye,target,0,{f,near:4}),list=[];
    const L=M.lamps({amb:.51,sun:{dir:[-.6,.74,-.38],col:dark?'#aeacff':'#ffe0a5',power:1.25},
      sky:dark?'#a2aaff':'#eaf8ff',ground:dark?'#956ace':'#dd876b',
      haze:[dark?'#7564af':'#ffcc98',dark?980:835,dark?5100:3500,.86]});
    const opts={beams:M.beams(L,eye)};
    if(lite){
      // The camera rolls through a full turn. A signed cosine would invert the culling box.
      const matrix=b.getTransform(),px=hypot(matrix.a,matrix.b),edge=hypot(b.canvas.width,b.canvas.height)/(2*px)+38;
      opts.lean={x0:-edge,x1:edge,y0:-edge,y1:edge,px};
    }
    function put(m,p=O,r=O,s=1,look){
      if(s<=.001)return;
      for(const face of M.faces(b,P,m,{at:p,R:r.length===9?r:turn(...r),scale:s},null,look?{...opts,look}:opts))list.push(face);
    }
    function flush(){M.paint(list);list.length=0;}
    function path(ps,col,w){
      const q=ps.map(P.proj);if(q.every(Boolean))line(b,q,col,w);
    }
    function light(p,r,col,a){
      const q=P.proj(p);if(q&&a>0)glow(b,q[0],q[1],min(1320,r*f/q[2]),col,a);
    }
    function ripple(p,r,col,v){
      const q=P.proj(p),edge=P.proj(add(p,[0,0,r]));
      if(!q||!edge||v<=0)return;
      b.save();b.translate(q[0],q[1]);b.scale(1,max(.04,min(1,abs(edge[1]-q[1])*q[2]/(f*r+.01))));
      ring(b,0,0,f*r/q[2],rgba(col,v),3);b.restore();
    }
    return {b,P,L,put,path,flush,light,ripple};
  }
  // Stepped silhouettes, wind-combed pines, and a low sun. Each ridge has
  // its own parallax. The light front clears the valley from the middle out.
  function valley(b,t,h,offset=0,wave=0){
    box(b,-2000,-2100,4000,4200,fade(b,0,h-1200,0,h+50,'#182453','#ad627f','#ffbe72','#ffefb1'));
    const x=202+offset*.08;
    glow(b,x,h-316,494,sun,.97);disc(b,x,h-316,85,'#fff8c2');
    for(let j=0;j<4;j++){
      const col=['#bb7780','#805277','#494060','#26233f'][j];
      const pts=[];
      for(let i=-100;i<=100;i++){
        const X=i*20+offset*(.19+j*.17),y=h+67*j-78-abs(sin(i*.087+j))**3*178-40*noise(i+340*j+200);
        pts.push([X,y]);
        if(j>1)for(let k=0;k<3;k++){
          const u=X+8*k,r=12+41*noise(i+201+k*89);
          poly(b,[[u-10,y+15],[u+wave*15*Math.sign(u),y-r],[u+9,y+16]],col);
        }
      }
      poly(b,[...pts,[2300,1800],[-2300,1800]],col);
    }
    for(let i=0;i<28;i++){
      const x=(noise(i+41)*2-1)*1480;
      glow(b,x+wave*850*Math.sign(x),h+38*sin(i*21+t*.32)-102,212,'#ffdebe',.15);
    }
  }
  // Painted in cliff coordinates once. Irregular ledges, veins and the
  // receding trees share a horizon with the lip of the falls.
  function escarpment(){
    return memo('bluff',()=>{
      const picture=document.createElement('canvas');
      picture.width=1800;picture.height=880;
      const g=picture.getContext('2d');
      g.save();
      // Slope down to the shore without exposing the edge of the painting.
      g.beginPath();g.moveTo(0,880);
      for(let i=0;i<=90;i++){
        const v=abs(i-45)/45;
        g.lineTo(i*20,180-139*sin(v*PI)+684*v**4-35*noise(i+289));
      }
      g.lineTo(1800,880);g.closePath();g.clip();
      box(g,0,0,1800,880,fade(g,0,184,0,880,'#172131','#26203a','#53314a'));
      for(const d of both)for(let i=0;i<69;i++){
        const x=900+d*(213+i*11),y=190-68*noise(i+23)-36*sin(i*.36)+678*(i/68)**3;
        const W=24+47*noise(i+450),H=180+539*noise(i+21);
        const col=['#392838','#532e3d','#35283b','#5e4345','#733d42'][i%5];
        poly(g,[[x-W,y+34],[x,y],[x+W,y+16],[x+W*.45,y+H],[x-W,y+H+57]],col);
        poly(g,[[x-W,y+34],[x,y],[x-W*.33,y+H*.76]],'#f8b16b4b');
        for(let j=0;j<14;j++){
          const X=x+W*(noise(j+i*11)-.53),Y=y+H*noise(j+43*i);
          line(g,[[X,Y],[X-5,Y+29],[X-8,Y+95]],'#1f183345',1+noise(j)*5);
        }
        for(const level of [y,y+185+112*noise(i),y+416]){
          for(let k=0;k<9;k++){
            const X=x+W*(noise(22*i+k)-.5),Y=level+noise(k*7)*11;
            disc(g,X,Y,8+noise(i+k)*17,k%2?'#283539':'#3b413b');
            disc(g,X-3,Y-11,6+noise(i+k)*12,i%2?'#695234':'#ac5837');
          }
        }
        if(i%3===1){
          const high=y-33-83*noise(i+261);
          line(g,[[x,y],[x+5,high]],'#291f2c',5);
          for(let k=0;k<5;k++){
            const X=x+sin(k+i)*11,Y=high+k*11;
            poly(g,[[X-13-k*4,Y+8],[X+5,Y-25],[X+22+k*4,Y+8]],'#292436');
            line(g,[[X-13-k*4,Y+8],[X+5,Y-25]],'#d48b53',2);
          }
        }
      }
      g.restore();
      for(const d of both)for(let j=0;j<127;j++){
        const v=.22+.76*j/127,x=900+d*v*900;
        const y=196-139*sin(v*PI)+684*v**4-18*noise(j+700);
        const r=27+83*noise(j+341);
        line(g,[[x,y+27],[x,y-r]],'#1e1a2a',3);
        for(let k=0;k<4;k++){
          const h=y-r+k*r*.22;
          poly(g,[[x-7-k*6,h+16],[x+4,h-17],[x+6+k*6,h+20]],k%2?'#4e2f34':'#392434');
          line(g,[[x-7-k*6,h+16],[x+4,h-17]],'#cc7740',2);
        }
      }
      for(let j=0;j<80;j++){
        const x=900+(noise(j+11)-.5)*437;
        disc(g,x,173+noise(j)*18,6+noise(j+3)*16,j%3?'#262139':'#432d41');
        line(g,[[x-7,196+noise(j)*9],[x+9,201+noise(j)*9]],'#ddd6d2',4);
      }
      return picture;
    });
  }
  function falls(b,t,x,top,end,w,split=0,color=ice){
    const h=end-top;
    if(h<1)return;
    const night=color!==ice;
    for(const d of both){
      const edge=y=>x+d*split*(.63+.37*y*y);
      const total=night?12:lite?38:66;
      for(let i=0;i<total;i++){
        const q=i/total,u=q*w,phase=frac(noise(i+89)+t*(.48+.22*noise(i)));
        const pt=v=>[edge(v)+d*(u*(1+.18*v*v)+min(w*.02,5)*sin(i+v*6+t)),top+h*v];
        const col=night?color:['#729db2','#b3dae2','#fff7e1','#7596b6','#d9f1f5'][floor(noise(i+31)*4.99)];
        const wide=w/total;
        line(b,seq(8,k=>pt(k/7)),rgba(col,night?.21:.64),wide*1.7);
        line(b,[pt(phase),pt(min(1,phase+.07+noise(i)*.18))],rgba('#ffffff',.21+.44*noise(i)),1+wide*.39);
        if(!night&&i%3===0){
          const [a,v]=pt(1),r=min(106,w*.28);
          glow(b,a,v-r*.51*abs(sin(t*3+i)),r,color,.59);
        }
      }
    }
  }
  function ravine(b,t,x,top,base,w,split=0){
    const h=base-top;
    b.drawImage(escarpment(),x-w*4.5,top-h*.30,9*w,h*1.3);
    falls(b,t,x,top,base,w*(1-.26*split),w*.79*split);
    if(split)glow(b,x,top+h*.59,w*.86,'#50204a',.66*split);
    for(const d of both)for(const u of [1.47,2.18]){
      falls(b,t*.78,x+d*u*w,top+h*.23,base,w*(u<2?.065:.033));
    }
    glow(b,x,base,w*1.4,ice,.23);
  }
  function burst(c,x,y,t,col,size=1){
    if(t<0||t>=1.72)return;
    const a=1-rise(t,.13,1.72),r=size*(1-Math.exp(-3*t));
    glow(c,x,y,492*size,col,.8*a);ring(c,x,y,r*579,rgba(col,a),10*a);
    for(let i=0;i<(lite?48:103);i++){
      const p=i*2.4,u=r*(116+noise(i+7)*599),X=x+u*cos(p),Y=y+u*sin(p)+171*t*t;
      line(c,[[X,Y],[X-44*cos(p)*a,Y-44*sin(p)*a]],rgba(i%3?col:'#ffffff',a),1+noise(i)*4);
    }
  }
  const locations=[[0,0,0],[-306,0,112],[307,0,112],[-157,0,61],[157,0,61]];
  // Cloth is built around the kit skeleton. Wide sleeves, split lapels,
  // belt knot and trouser cuffs stay attached as the elbows and knees flex.
  function artist(i){
    return memo('student'+i,()=>{
      const dark=i===5,band=mats.matte(['#bb1735','#121525','#075fc1','#f7a412','#ce2979','#361f54'][i]);
      const cloth=mats.matte(dark?'#221637':'#fff1d8'),seam=mats.matte(dark?'#623793':'#ceac94');
      const hair=mats.matte('#231722'),skin=mats.matte(dark?'#180e29':'#df9266');
      const cut=(profile,m,w=1)=>at(lathe(profile,lite?7:10,m,{hard:true}),0,0,0,O,[w,1,1]);
      const left=bar(6,42,2,seam,1,20,-13,[0,0,-.49]);
      const suit={
        chest:join(cut([[0,-8],[13,-7],[11,4],[14,32],[11,41],[0,41]],cloth,1.55),left,
          bar(6,23,2,seam,-7,30,-13,[0,0,.56]),bar(3,40,2,cloth,2,21,-14,[0,0,-.49]),
          at(cyl(7,13,skin),0,41),at(cyl(5,3,band),12,29,-12,[PI/2,0,0])),
        hips:join(cut([[0,-6],[15,-6],[13,20],[0,20]],cloth,1.51),
          at(cut([[15,-5],[15,5]],band,1.45),0,13),bar(10,10,7,band,0,12,-15),
          ...both.map(d=>bar(6,25,3,band,d*6,1,-17,[0,0,.31*d]))),
        head:join(cut([[0,0],[7,0],[11,8],[11,18],[7,24],[0,24]],skin),
          at(ball(12.6,hair,9,5),0,19,2,O,[1,.86,1]),
          at(cyl(12.8,4,band),0,16),
          ...(dark?[bar(6,6,2,crystal,0,18,-13,[0,0,.785]),
            ...both.map(d=>bar(3,19,6,gold,d*12,20,0,[0,0,-d*.4]))]:[]),bar(3,4,3,skin,0,8,-10),
          ...both.map(d=>bar(5,1.7,2,dark?crystal:hair,d*4.8,11,-10,[0,0,.19*d])),
          ...(i===4||i===3?[at(ball(8,hair,6,4),0,23,13)]:[])),
        arm:cut([[0,-31],[10,-31],[10,-14],[11,-5],[7,6],[0,6]],cloth),
        fore:join(cut([[0,-28],[5,-28],[6,3],[0,3]],skin),cut([[0,-17],[10,-17],[9,4],[0,4]],cloth),at(cyl(6,6,band),0,-24)),
        hand:at(block(10,12,11,skin,{bevel:2}),0,-10),
        leg:cut([[0,-47],[10,-47],[12,-34],[11,7],[0,7]],cloth),
        shin:cut([[0,-44],[7,-44],[8,-30],[10,-21],[10,4],[0,4]],cloth),
        foot:at(block(12,10,22,hair,{bevel:2}),0,-5,-5)
      };
      const model=M.figure('person');
      function draw(o,spot,form,grounded=false){
        const J=model.solve(spot,form);
        const low=min(...['footL','footR'].map(name=>{
          const j=J[name];
          return min(...suit.foot.V.map(v=>add(j.a,app(j.WY,v))[1]));
        }));
        const dy=grounded?-low:0;
        for(const [name,j] of Object.entries(J)){
          const m=suit[name.replace(/[LR]$/,'')];
          if(m)o.put(m,add(j.a,[0,dy,0]),j.WY);
        }
        o.flush();
        return J;
      }
      return {draw,solve:model.solve};
    });
  }
  const lotus={root:[0,-67,0],legL:[1.48,0,1.04],legR:[1.48,0,-1.04],shinL:[-2.24,0,0],shinR:[-2.24,0,0],
    armL:[.3,0,.39],armR:[.3,0,-.39],foreL:[1.1,0,-.67],foreR:[1.1,0,.67]};
  const bow={...poses.stand,chest:[-1.05,0,0],head:[-.31,0,0],armL:[.87,0,.15],armR:[.87,0,-.15]};
  const beats=[7,12,17,22,27];
  function kata(i,t,mirror){
    if(t>=206){
      if(i!==0)return poses.stand;
      const when=mirror?209:213;
      return track([[207,'stand'],[when,'stand'],[when+2,bow,2],[when+5,'stand']],t);
    }
    if(t>=51.7&&t<60)return blend(poses.roar,
      {...poses.kneel,root:[0,-52,0],hips:O,chest:[-1.19,0,0],armR:[1.33,0,0],foreR:[.25,0,0],armL:[1.07,0,.32],head:[.76,0,0]},
      rise(t,52.3,54));
    if(i===5)return track([[38,'stand'],[46,'ready',5],[54,{...poses.kneel,chest:[.94,0,0],armR:[-.9,0,0]}]],t);
    if((t>=30&&t<49)||t>=148)return blend(poses.ready,lotus,rise(t,30,34));
    if(t>=49&&i!==0)return lotus;
    if(t>=49)return track([[49,lotus],[51,'ready'],[52,'roar'],[54,{...poses.kneel,chest:[.88,0,0],armR:[-.9,0,0],foreR:[.15,0,0]}]],t);
    const s=t-beats[i];
    if(i===3&&mirror&&s>1.02&&s<2)return blend(poses.ready,poses.punch,sin((s-1.02)*PI/.98));
    const form=[poses.punch,{...poses.ready,armL:[1.5,0,0],foreL:[1.63,0,0]},
      {...poses.leap,legL:[1.72,0,.16],shinL:[0,0,0]},poses.punch,
      {...poses.ready,armL:[.5,0,1.8+sin(s*3)],armR:[.8,0,-1.77+cos(s*3)]}][i];
    return track([[-3,'ready'],[-1.5,'kneel'],[0,form,.55],[1.11,'ready']],s);
  }
  function cast(o,t,mirror){
    const {b,P}=o;
    for(const i of [1,2,3,4,0]){
      const p=locations[i],q=P.proj(add(p,[0,93,0]));
      if(!q||abs(q[0])>b.canvas.width/(2*b.getTransform().a)+68000/q[2])continue;
      if(i!==0&&((t>=51.7&&t<60)||t>=206))continue;
      const s=t-(mirror&&i===2?.46*windowAt(t,15,16,19,20):0);
      const jump=i===2?windowAt(s,15.47,16.96,17.1,18.62):0;
      const lift=windowAt(t,34,39,49,51)+windowAt(t,148,150,155,159);
      const spot={x:p[0],y:jump*109+lift*(75+8*sin(t*2+i)),z:p[2],yaw:.18*sin(t+i)*(1-windowAt(t,51,52,56,58))+tau*rise(s,15.52,17.36)*(i===2)};
      if(!mirror){
        const f=P.proj(p);
        if(f){
          b.save();b.translate(f[0],f[1]);b.scale(1,.22);
          glow(b,0,0,46500/f[2],'#261325',.78-.46*lift);b.restore();
        }
      }
      artist(i).draw(o,spot,kata(i,s,mirror),t<29.6&&jump===0||t>=206);
      const age=t-beats[i]-(mirror?.38:0);
      if(age>=0&&age<2)o.ripple(p,8+age*139,colors[i],1-age*.5);
      if(lift)o.ripple(p,48+9*cos(t*3+i),colors[i],lift);
    }
    if(mirror&&t>=39&&t<60){
      const x=86-86*rise(t,48.7,51.7),y=224*(1-rise(t,39,42));
      o.light([x,137+y,-81],128,iris,.65);
      artist(5).draw(o,{x,y,z:-88*(1-rise(t,48.7,51.7))},kata(5,t,true));
      o.light([x,80+y,-88],112,iris,.35);
    }
  }
  const column=()=>memo('col',()=>join(bar(33,413,34,wood,0,200),bar(21,381,38,lacquer,0,210),
    ...[14,44,308,351].map(y=>bar(43,10,48,gold,0,y)),bar(105,22,65,wood,0,332),
    ...both.map(d=>bar(15,113,23,wood,43*d,298,0,[0,0,-.76*d]))));
  function hall(o,t,ref){
    const {b,P,put}=o;
    for(let j=-6;j<=6;j++){
      const q=P.proj([228*j,120,246]);
      if(q&&abs(q[0])>1350+151000/q[2])continue;
      if(abs(j)>=2)put(column(),[j*228,0,246],[0,0,.02*sin(t*23)*windowAt(t,7,7.1,7.3,8)]);
      put(memo('rail',()=>join(bar(231,9,11,wood,0,51),bar(231,6,12,lacquer,0,16),
        ...seq(5,i=>bar(5,51,6,wood,i*46-94,26)))),[j*228,0,297]);
      if(!ref)put(memo('lintel',()=>join(bar(233,14,841,wood,0,417,-92),bar(233,24,82,wood,0,365),bar(232,5,86,gold,0,349),
        ...seq(4,k=>bar(19,31,810,wood,k*58-90,393,-98)))),[j*228,0,246]);
    }
    // Suspended paper lanterns under the outer bays. A strike rocks them
    // a fraction of a second after the disturbance reaches the rail.
    const sway=beats.reduce((v,k)=>v+sin((t-k)*7)*windowAt(t,k+.28,k+.58,k+.7,k+2.4),0);
    for(const d of both)for(let j=0;j<3;j++){
      const x=d*(202+99*j);
      const pendulum=memo('lantern',()=>join(bar(3,62,3,wood,0,-31),
        at(ball(26,mats.glow('#ff9553'),9,6),0,-92,0,O,[.85,1.3,.85]),
        ...[-122,-109,-79,-61].map(y=>at(cyl(y===-122||y===-61?13:21,4,wood),0,y)),
        bar(4,29,4,gold,0,-136)));
      put(pendulum,[x,348,237],[0,0,.04*sin(t+j)+.25*d*sway]);
      o.light([x,252,222],71,sun,.32);
    }
    o.flush();
  }
  function planks(o,eye){
    const {b,P}=o;
    // World-space seams stay put under both cameras.
    for(let i=-26;i<=26;i++){
      const x=i*41,z=eye[2]-2400;
      const q=space.clipNear([[x,0,310],[x+41,0,310],[x+41,0,z],[x,0,z]].map(P.view),P.near).map(P.screen);
      if(q.length>=3)poly(b,q,rgba(i%2?'#ffab65':'#3c1a2b',.09+noise(i+123)*.19));
      if(q.length>=3)line(b,[q[0],q.at(-1)],'#271732aa',2);

      for(let k=0;k<3;k++){
        const a=274-293*k-123*noise(i+27);
        o.path([[x,0,a],[x+41,0,a]],'#23132988',2);
      }
    }
  }
  function dojo(sc,b,c,t,key){
    const {X,Y}=sc,end=t>=206,returning=t>=148&&!end;
    const index=min(4,max(0,floor((t-4.6)/5))),focus=t>4.6&&t<29.6;
    const dive=rise(t,39,45),back=rise(t,47,50),under=dive-back;
    let eye=mid([109,175,-911],[0,142,-618],rise(t,0,5));
    let target=[0,65,0];
    if(focus){
      const p=locations[index],u=rise(t,beats[index]-2.4,beats[index]+2.35);
      eye=add(p,[119-238*u,100+26*sin(u*PI),-222-132*(index===2)]);
      target=add(p,[0,(index===2?147:106)-39*u,0]);
    }else if(end){
      const u=rise(t,217.7,219.5);
      target=[0,2-11*u,-23];eye=mid([207,52,-240],[0,26,-142],u);
    }else if(t>=30){
      const high=returning?windowAt(t,148,152,155,160):0;
      eye=[236*cos(t*.55)*(1-under)*(1-high),149+201*high-68*under,-614+285*under+208*back+105*high];
      target=[68*under,72-201*under-57*back,0];
    }
    if(t>=45.5&&t<48.7){
      // The guardian looks up into the lens from the reflected side.
      const u=rise(t,45.5,48.7);
      eye=[109,22,-341+121*u];target=[86,-113-29*u,-88];
    }
    if(t>=51.7&&t<60){
      const hit=rise(t,52.3,54);
      eye=[-145+61*hit,28-16*hit,-203+63*hit];target=[-18,69*(1-hit),-53];
    }
    const o=stage(b,eye,target),P=o.P,h=P.horizon;
    valley(b,t,max(-112,h+142),-eye[0]);
    const crest=P.proj([0,415,880])||[0,h-210];
    const w=177000/(crest[2]||880);
    ravine(b,t,crest[0],crest[1],h+152,w);
    box(b,-X,-Y,2*X,2*Y,'#351c393d');
    hall(o,t,false);
    const floorY=P.proj([0,0,305])?.[1]??h;
    b.save();b.beginPath();b.rect(-X,floorY,2*X,max(0,Y-floorY));b.clip();
    box(b,-X,floorY,2*X,2*Y+2000,fade(b,0,floorY,0,Y,'#cba58b','#37203a','#131734'));
    planks(o,eye);
    glow(b,208,floorY,497,sun,.44);
    b.save();b.scale(1,-1);
    const inv=stage(b,[eye[0],-eye[1],eye[2]],[target[0],-target[1],target[2]]);
    b.globalAlpha=.45;hall(inv,t,true);b.globalAlpha=1;cast(inv,t,true);b.restore();
    box(b,-X,floorY,2*X,2*Y+2000,fade(b,0,floorY,0,Y,'#3c324327','#2e154330','#18102185'));
    for(let i=0;i<157;i++){
      const y=lerp(floorY,Y,noise(i+337)),x=(2*noise(i+33)-1)*X;
      line(b,[[x,y],[x+56+27*sin(t*4+i),y]],'#ffdfb42b',1.6);
    }
    b.restore();cast(o,t,false);
    if((t>=29&&t<45.5)||(t>=48.7&&t<50)||returning){
      const a=returning?1-rise(t,156,159):rise(t,29,32)*(1-rise(t,49,50));
      const q=P.proj([0,returning?95:368-270*a,-89]);
      if(q)sc.place(key,q[0],q[1],.42*a,0,a,0);
      o.light([0,88,-89],146,sun,.59*a);
    }
    if(t<30){
      // Water kicked up by each stance. The high droplets hang in the air
      // while Blue is aloft and his double is still on the boards.
      for(const i of five){
        const a=t-beats[i];
        if(a<-.25||a>=2)continue;
        for(let j=0;j<(lite?38:85);j++){
          const v=ramp(a+.25,0,1.4+noise(j)*.85),y=sin(PI*v)*noise(j+15)*126;
          const point=add(locations[i],radial(j*2.4,v*142,y));
          const q=P.proj(point);
          if(q)disc(c,q[0],q[1],1+2.4*noise(j+2),rgba(ice,sin(PI*v)));
        }
      }
    }
    if(focus){
      const age=t-beats[index],q=P.proj(locations[index]);
      if(q&&age>=0&&age<2)o.light(locations[index],73,colors[index],.52*(1-age/2));
    }
    if(returning)for(const i of five){
      const a=rise(t,148,155),p=locations[i];
      for(let j=0;j<49;j++){
        const u=a*j/48;
        o.light([p[0]*(1-u)+84*sin(u*tau*2+i*1.26)*(1-u),9+70*u,p[2]*(1-u)-89*u],15,
          tint(colors[i],sun,u),.54*(1-rise(t,155,160)));
      }
    }
    if(end&&t>216&&t<218)disc(c,0,-561+561*rise(t,216,218),11,ice);
    if(end)o.ripple([0,0,-18],126*rise(t,218,221),sun,windowAt(t,218,218.1,220,221));
    // The descending fist and its counterpart close on the lotus pin.
    if(t>50&&t<54.6){
      const a=rise(t,51.7,52.3)*(1-rise(t,54,54.6));
      sc.place(key,241,-92,.31,0,a,.94*abs(sin(PI*rise(t,53,54))));
    }
    if(t>51&&t<54){
      const v=rise(t,51.8,54);
      glow(c,0,0,276*v,sun,.67*v);
    }
    if(t>=54&&t<57){
      const a=rise(t,54,56.7);
      burst(c,0,0,t-54,sun);
      // Each torn board retains its lit upper edge as the floor falls away.
      for(let i=0;i<52;i++){
        const angle=2.4*i,u=ramp(t,54.12+noise(i)*.73,56.81),r=u*(660+1201*noise(29+i));
        if(!u)continue;
        c.save();c.translate(cos(angle)*r,sin(angle)*r*.61+325*u*u);
        c.rotate(angle+u*(i%7-3));c.scale(1.3*sin(PI*u),1.3*sin(PI*u));
        const w=44+161*noise(i+21);
        poly(c,[[0,-17],[w,-13],[w+22,14],[19,11]],i%2?'#372335':'#563439');
        line(c,[[0,-17],[w,-13],[w+22,14]],sun,4);c.restore();
      }
      for(let i=0;i<21;i++){
        const pts=seq(23,j=>{const v=(j+1)*a*91,r=i*2.4+.17*noise(j+17*i);return [v*cos(r),.56*v*sin(r)];});
        line(c,pts,iris,2+9*a);line(c,pts,'#261d3b',2+5*a);
      }
    }
  }

  // Palm coordinates: the wrist socket is the origin, fingers grow along
  // +Y and fold towards -Z. The same hinges make a fist, a fan and a mudra.
  function hand(o,p,R,s,d,stone,curl,sign=0){
    const metal=stone?memo('basalt',()=>mats.metal('#513b72')):steel,rim=stone?crystal:gold;
    const local=v=>add(p,app(R,v),s);
    const palm=memo('p'+stone,()=>join(at(cyl(25,23,iron),0,-8),at(cyl(28,8,rim),0,2),
      at(cyl(26,4,rim),0,-17),at(block(74,64,34,metal,{bevel:7,y:-32}),0,37,0),
      bar(57,46,4,iron,0,37,17),bar(32,32,6,rim,0,37,20,[0,0,.785]),
      bar(21,21,7,iron,0,37,21,[0,0,.785]),bar(10,10,8,rim,0,37,22,[0,0,.785]),
      ...both.map(q=>bar(6,45,5,rim,q*32,36,16))));
    o.put(palm,p,R,s);
    const knuckle=memo('hinge',()=>at(cyl(8,17,iron),0,0,0,[0,0,PI/2]));
    const link=memo('phalanx'+stone,()=>join(at(block(15,20,18,metal,{bevel:2,y:-10}),0,12),
      bar(11,6,2,rim,0,14,9),bar(16,3,19,iron,0,18,0)));
    for(let i=0;i<5;i++){
      const thumb=i===4;
      let q=local(thumb?[d*33,21,-6]:[d*(i-1.5)*18,65,0]);
      let T=mul(R,turn(0,thumb?-.32*d:0,thumb?-.89*d:.023*d*(1.5-i)));
      const k=thumb?.69:1-.12*abs(1-i);
      for(let j=0;j<(thumb?2:3);j++){
        const a=sign&&i>1?sign*.51:curl*(thumb?1.02:[1.23,1.54,1.05][j]);
        T=mul(T,turn(-a,0,thumb?.37*d:0));
        o.put(knuckle,q,T,s*k);o.put(link,q,T,s*k);
        q=add(q,app(T,[0,23,0]),s*k);
      }
    }
  }
  function shrine(near=true){
    return memo('pagoda'+near,()=>join(...seq(3,j=>{
      const y=113*j,w=290-48*j;
      return join(bar(w,106,w,rock,0,y+51),bar(w+5,46,w+5,crystal,0,y+53),
        ...(near||!lite?seq(near?8:4,k=>bar(12,71,15,iron,w*((k+.5)/(near?8:4)-.5),y+56,-w/2-4)):[]),
        ...(near?both.flatMap(d=>[
          ...seq(7,k=>bar(15,69,11,iron,d*(w/2+4),y+55,w*((k+.5)/7-.5))),
          bar(w+21,7,9,gold,0,y+66,d*(w/2+4)),
          ...both.map(e=>bar(66,8,17,gold,d*(w*.5+44),y+110,e*(w*.5+29),[0,0,d*.45]))
        ]):[]),
        bar(w+85,10,w+85,gold,0,y+97),
        bar(w+39,6,w+39,gold,0,y+17),
        ...(lite&&!near?[]:both).flatMap(d=>[bar(13,102,14,wood,d*w*.46,y+53,-w*.52),
          bar(46,8,18,gold,d*(w*.5+45),y+107,-w*.6,[0,0,d*.55]),
          at(cyl(8,28,fire,5),d*w*.53,y+68,-w*.55)]),
        at(lathe([[w*.86,-3],[w*.64,23],[w*.49,58],[0,60]],4,iron,{hard:true,from:.785,to:tau+.785}),0,y+101));
    }),at(cyl(8,138,gold),0,442),at(ball(14,fire,6,4),0,501)));
  }
  const spire=()=>memo('spire',()=>join(lathe([[0,-731],[63,-392],[146,-228],[206,0],[0,0]],7,rock,{hard:true}),
    ...seq(6,k=>at(lathe([[0,-329],[45,0],[0,0]],5,k%3?iron:crystal,{hard:true}),...radial(k*1.047,139,-44)))));
  // Fly down a shaft lined with alternating rows of hanging shrines.
  // The roll belongs to the whole set including the falling water.
  function cavern(o,t,travel,day){
    const {b,put,P}=o;
    box(b,-2100,-2100,4200,4200,fade(b,0,-1370,0,1250,'#130e28','#6b4d9b','#261537','#080b23'));
    glow(b,-216,-211,1101,day?sun:'#9c8bff',.78);
    // A fault of luminous quartz in the upper vault. Light shafts catch
    // suspended grit, with a second tier of lights across the ravine.
    for(let j=-6;j<=6;j++){
      const x=j*190+41*sin(t*.25+j);
      poly(b,[[x,-1531],[x+75,-1531],[x-337,1370],[x-543,1370]],'#c48aea17');
    }
    for(let i=0;i<14;i++){
      const x=(i-7)*213;
      poly(b,[[x-187,-1720],[x+86,-1533],[x+92*sin(i),-120+292*cos(i*13)],[x-132,-614]],'#15193770');
      if(i%3===1)falls(b,-t*.68,x,-1440,1310,29,0,'#987bda');
    }
    for(let i=-4;i<=4;i++){
      const x=i*553,z=1606+313*cos(i*66),y=603+226*sin(i*51)+travel;
      const depth=P.view([x,0,z]);
      if(lite&&(depth[2]<-360||abs(depth[0])>568+max(0,depth[2])*.95))continue;
      if(abs(P.view([x,y,z])[0])>3100)continue;
      for(let j=0;j<=(travel>0?2:0);j++){
        const h=y-j*1132;
        if(abs(h)>1720)continue;
        put(spire(),[x,h+230,z],O,1.21);
        put(shrine(false),[x,h-174,z],[0,.34*i,PI],.87);
        put(memo('span',()=>join(bar(611,31,79,rock),bar(606,7,88,gold,0,17),...seq(7,k=>bar(14,54,14,iron,k*88-263,31,-33)))),
          [x+260,h-231,z-145],[0,0,-.13]);
      }
      if(i%2)put(spire(),[x,-938,z-307],[0,.42,PI],1.37);
    }
    o.flush();
    box(b,-2100,-2100,4200,4200,'#160e3180');
    for(let j=-4;j<=4;j++){
      const q=P.proj([j*553,155+177*sin(j*51)+travel,1611]);
      if(!q)continue;
      glow(b,q[0],q[1],166,iris,.32);
      for(let i=-8;i<=8;i++)disc(b,q[0]+i*6,q[1]+11*sin(i*.28),1.6,sun);
    }
    glow(b,0,83,528,'#8768bb',.35);
    for(let j=0;j<(lite?69:133);j++){
      const x=noise(j+2)*3000-1500,y=frac(noise(j+34)-t*.035)*2600-1300;
      disc(b,x+26*sin(t+j),y,1+noise(j)*2,rgba(iris,.7));
    }
    if(day){
      for(let j=-6;j<=6;j++)poly(b,[[j*80,-1500],[j*324+210,1370],[j*324-92,1370]],rgba(sun,.2*day));
      glow(b,0,-461,1711,sun,day);
    }
  }
  const impacts=[79,81,83,94,105,110,111,112,113,114];
  // Weight compresses the wrists before they recover. Slabs and palms
  // share the same displacement from the instant they touch.
  const catchHeight=t=>-36*windowAt(t,94,94.36,94.36,95.5)+85*rise(t,95,98);
  function ruins(o,t){
    const {put}=o;
    if(t<87){
      // Lintels break in turn, with two leaves of a gate falling away.
      for(let j=0;j<3;j++){
        const x=0,u=ramp(t,79+2*j,82+2*j);
        for(const d of both){
          put(memo('gate',()=>join(bar(79,604,81,rock),bar(99,32,99,gold,0,219),
            bar(65,44,137,iron,0,253,55),bar(83,6,131,crystal,0,276,55))),
            [x,-26-u*u*731,d*(143+j*52+u*312)+221],[u*d*1.6,0,.24*u]);
        }
      }
    }else if(t<99){
      const v=ramp(t,88,94)**2,catching=catchHeight(t);
      for(let j=-5;j<=5;j++){
        const x=93*j;
        put(memo('stone',()=>join(bar(91,41,179,rock),bar(92,7,185,gold,0,21),bar(16,59,14,iron,0,51,-78),
          bar(93,7,7,gold,0,81,-78),bar(85,5,5,crystal,0,0,-91),
          ...both.map(d=>bar(28,9,164,iron,32*d,-20,0)))),
          [x,708-607*v+catching+min(0,2-abs(j))*62*v,0],[0,0,Math.sign(x)*min(0,2-abs(j))*.31*v]);
      }
    }else if(t>=107&&t<118){
      for(const j of five){
        const v=ramp(t,110+j,112+j);
        for(let k=0;k<4;k++)put(memo('brick',()=>join(at(cyl(49,136,rock)),at(cyl(52,8,crystal),0,56))),
          [(j-2)*194+(k-2)*156*v,138*k-164-v*v*485,66+221*v],[v*k,0,k*v]);
      }
    }else if(t>=118&&t<130)put(shrine(),[0,-205,0],[0,t*.22,0],.91);

    if(t<118)o.flush();
  }
  function guardian(){
    return memo('sentinel',()=>join(at(ball(158,rock,9,6),0,-17,0,O,[1,1.31,.7]),
      bar(36,129,71,iron,0,-35,-102),bar(94,13,11,gold,0,-115,-95),
      ...both.flatMap(d=>[bar(102,32,25,iron,71*d,34,-91,[0,0,d*.35]),
        bar(68,9,28,crystal,d*68,6,-96,[0,0,d*.23]),
        bar(39,167,53,gold,139*d,64,-19,[0,0,-d*.34]),
        bar(56,85,31,rock,73*d,-64,-86,[0,0,-d*.35])]),
      bar(49,49,17,crystal,0,102,-105,[0,0,.785])));
  }
  // Cut on the wind-up. The next shot finishes the gesture at temple scale.
  function impulse(b,t,i,u){
    const a=rise(u,0,1);
    const o=t>=135?stage(b,[81,157,-244],[0,142,-38],716):
      stage(b,[94*cos(u*2),137,-184+54*a],[0,116+17*a,0],733);
    box(b,-1500,-1500,3000,3000,'#141129');
    const col=colors[i];
    glow(b,0,74,788,col,.87);
    for(let k=0;k<9;k++){
      const r=83+frac(.37*t+k/9)*743;
      ring(b,0,54,r,rgba(col,.33),2);
      for(let j=0;j<5;j++){
        const v=j*tau/5+t*.32;
        const pt=(angle,r)=>[sin(angle)*r,54+cos(angle)*r];
        line(b,[pt(v-.21,r*.68),pt(v,r),pt(v+.21,r*.68)],rgba(col,.42),3);
      }
    }
    const unclench=t>=135;
    const pose=unclench?blend(poses.ready,poses.point,a):kata(i,beats[i]-1.27+1.31*a,false);
    const angle=unclench?.29:sin(u*4)*.59;
    const actor=artist(i),spot={x:0,y:0,z:0,yaw:angle};
    actor.draw(o,spot,pose);
    const J=actor.solve(spot,pose),p=J[unclench?'handL':'handR'].z;
    o.light(p,56,col,.75);
    if(unclench&&a>.01){
      for(let j=0;j<5;j++){
        const q=add(p,[(j-2)*2.5,10*a,(-1-abs(j-2))*a]);
        o.put(rod(p,q,1.14,memo("fingers",()=>mats.matte("#f7ac86"))));
      }
      o.flush();
    }
  }
  function abyss(sc,b,c,t){
    const cues=[75,87,99,107,118,135];
    for(const [i,start] of cues.entries()){
      const u=(t-start)/(i===5?2.3:1.48);
      if(u>=0&&u<1)return impulse(b,t,min(4,i),u);
    }
    const entry=rise(t,55,62),arrival=rise(t,62,74),meet=rise(t,131,141),release=rise(t,159,166);
    const open=rise(t,136.8,140.4),align=rise(t,141,144);
    const roll=PI*(1-entry)+tau*rise(t,100.48,106);
    let eye=[172*sin(t*.61),54+107*cos(t*.43),-694],target=O;
    if(t<75)eye=mid([0,94,-1063],[81,-53,-411],arrival);
    else if(t<87){eye=[104*cos(t*.83),58,-496+81*cos(t*PI)];target=[0,0,0];}
    else if(t<99){
      const push=rise(t,90,94);
      eye=mid([277,-196,-713],[56,-63,-306],push);target=[0,91+catchHeight(t),0];
    }
    else if(t<107)eye=[59,41,-568];
    else if(t<118){const x=(t-112)*194;eye=[x+83,46,-473];target=[x,0,0];}
    else if(t<130){
      const a=(t-118)*1.11-.69,u=rise(t,119,122)*(1-rise(t,127,130));
      eye=mid([109,331,-732],radial(a,696,182+207*sin(a)),u);
      target=radial(a+.69,u*298,u*68);
    }
    else if(t<148)eye=mid([0,-41,-865],[42,37,-226],meet);
    else if(t>=199)eye=mid([92,-117,-721],[-80,35,-419],rise(t,199,205));
    else eye=[98*cos(t),37,-364-706*release];
    const shake=impacts.reduce((a,h)=>a+windowAt(t,h,h+.05,h+.06,h+.48),0);
    b.save();b.rotate(roll);b.translate(15*shake*sin(66*t),16*shake*cos(52*t));
    if(t<57){
      b.beginPath();
      for(let i=0;i<46;i++){
        const r=rise(t,55,57)*(1610+771*noise(i));
        b.lineTo(r*cos(tau*i/46),r*sin(tau*i/46));
      }
      b.clip();
    }
    const o=stage(b,eye,target,t>=99&&t<107?674:720,true);
    cavern(o,t,2120*(1-arrival),rise(t,199,203));
    if(t>=199){
      const dawn=rise(t,199,205);
      o.put(shrine(),[0,553,147],[0,0,PI]);
      o.put(guardian(),[0,42,0]);o.flush();
      for(const d of both)o.light([d*70,46,-98],65,sun,dawn);
      glow(b,0,-327,869,sun,rise(t,200,205));
      b.restore();return;
    }
    if(t<75){
      o.put(shrine(),[0,633+1080*(1-rise(t,60,68)),606],[0,0,PI]);
      o.put(guardian(),[0,135+1080*(1-rise(t,60,68)),489]);
      for(const d of both)o.light([d*72,132,379],101,iris,rise(t,66,70));
    }
    if(t>=75&&t<130)ruins(o,t);
    if(t>=99&&t<107){
      const bend=rise(t,100,104);
      for(let i=0;i<21;i++){
        const stream=seq(72,j=>radial(j*.23*bend+i*.047+t*3,142+3*i,10*j-360));
        o.path(stream,rgba(i%2?ice:colors[2],.45),3);
        for(let k=0;k<5;k++){
          const q=o.P.proj(stream[floor(frac(t*.8+i*.14+k*.21)*72)]);
          if(q)disc(b,q[0],q[1],2+i%4,ice);
        }
      }
    }
    // A repeated motif becomes cooperation. The opposing hands share one
    // pose parameter, so opening the first necessarily opens the second.
    if(t>=118&&t<130){
      for(const d of both)for(let j=0;j<12;j++){
        const a=(t-118)*1.11+(d>0?PI:0)-j*.13;
        const q=o.P.proj(radial(a,368,129*sin(a)));
        if(q)glow(b,q[0],q[1],81*(1-j/14),d>0?iris:colors[4],.6-j*.046);
      }
    }
    if(t>=61)for(const d of both){
      const descent=rise(t,61,69),side=d*186;
      let p=[side,773*(1-descent)-43,0],curl=rise(t,68,73),pitch=0,yaw=d*PI/2,spin=0;
      if(t>=75&&t<87){
        const impact=windowAt(t,77,79,79.3,80)+windowAt(t,80,81,81.3,82)+windowAt(t,82,83,83.6,86);
        p=[d*(245-150*impact),12*sin(t*5),-94];pitch=-1.25;
      }else if(t>=87&&t<99){
        p=[d*95,63+catchHeight(t),0];curl=0;pitch=PI/2;
      }else if(t>=99&&t<107){
        const a=(t-99)*2.4;
        p=radial(a+(d>0?PI:0),183,d*98*sin(a));spin=a;
      }else if(t>=107&&t<118){
        p=[(t-112)*194+d*(185-61*cos(t*tau)),0,-105];pitch=-1.2;curl=.91+.09*cos(t*tau);
      }else if(t>=118&&t<130){
        const a=(t-118)*1.11;
        p=radial(a+(d>0?PI:0),368,129*sin(a));yaw=-a+PI/2*d;spin=a*.5;
      }else if(t>=130){
        p=[d*(403-324*meet-60*align+290*release),-61+725*rise(t,164,168),0];
        pitch=-1.27*(1-open);curl=1-open;
      }
      const dark=d>0&&t<161.5;
      const aura=colors[t<87?0:t<99?1:t<107?2:t<118?3:4];
      if(t>70&&t<142){
        const col=d>0?iris:aura;
        o.light(p,123,col,.54);
        for(let k=0;k<13;k++){
          const a=t*5+k*2.4,r=54+noise(k)*17;
          o.path(seq(8,j=>add(p,[-d*j*16,r*cos(a+j*.16),r*sin(a+j*.16)])),rgba(col,.54),1.7);
        }
      }
      const swivel=t>=130?windowAt(t,130,135,141,143)*d*.61:0;
      const sweep=windowAt(t,100.48,101,106.5,107);
      hand(o,p,turn(pitch,yaw+swivel,spin),1+.32*sweep,d,dark,curl);
      if(dark&&t>68)o.light(add(p,[0,51,0]),132,iris,.5);
      if(d>0&&t>=159){
        for(let j=0;j<29;j++){
          const v=rise(t,159+j*.064,163+j*.083);
          if(v<1)o.put(memo('chip',()=>block(27,33,28,rock)),add(p,[36*cos(j*2.4)*(1+v*14),4*j-v*v*521,39*sin(j*2.4)*(1+v*9)]),[v*6,j,v*4],1-v);
        }
      }
    }
    o.flush();
    for(const h of impacts){
      const age=t-h;
      if(age<0||age>1.36)continue;
      const x=h>=110&&h<=114?(h-112)*194:0;
      for(let i=0;i<(lite?12:27);i++){
        const v=age*(.5+noise(i+13)),a=i*2.4;
        o.put(memo('shard',()=>bar(15,24,18,rock)),[x+299*v*cos(a),345*v*sin(a)-168*v*v,-45+93*cos(i)*v],[i,7*v,a],1-age/1.36);
      }
    }
    o.flush();b.restore();
    for(const h of [79,81,83])burst(c,0,0,t-h,colors[0],.25+.07*(h-79));
    if(t>=94&&t<96){
      const a=rise(t,94,96);
      c.save();c.scale(1,.19);
      ring(c,0,0,1033*a,rgba(ice,1-a),13);c.restore();
    }
    if(t>=110&&t<115){
      const v=frac(t),d=floor(t)%2?1:-1;
      line(c,[[-332*d,214],[-32*d,-66],[253*d,-287]],rgba(sun,1-rise(v,0,.35)),10);
    }
    if(t>=143&&t<148){
      ring(c,0,0,498*rise(t,143,147),rgba(sun,1-rise(t,144,147)),3);
      glow(c,0,0,129,sun,rise(t,142,144));
    }
  }

  // Each joint is solved from the wrist back to the existing #7 forearm.
  // Preserve the cross-section while extending only the telescoping axis.
  function between(a,b,len){
    const {sub,norm,cross}=M.vec;
    const y=norm(sub(a,b)),x=norm(cross(y,[0,0,1])),z=cross(x,y);
    const k=hypot(...sub(a,b))/len;
    return [x[0],y[0]*k,z[0],x[1],y[1]*k,z[1],x[2],y[2]*k,z[2]];
  }
  function mountain(sc,b,c,t){
    const lock=rise(t,179,184),gesture=windowAt(t,186,188,191,193);
    const pull=rise(t,173,181),wide=rise(t,190,198);
    const dock=windowAt(t,180,182.3,184.4,186);
    const target=[0,182-46*pull+61*gesture+42*dock,-103+103*pull-95*(gesture+dock)];
    const eye=mid([26*sin(t*.52),173,-336+134*rise(t,168,174)],[134-103*gesture,131+48*gesture,-436+199*gesture+115*dock],pull);
    const o=stage(b,mid(eye,[0,388,-1460],wide),target,710+431*gesture+423*dock);
    const h=o.P.horizon,split=windowAt(t,173.4,178.9,196,199);
    const wave=rise(t,190,197);
    valley(b,t,h+185,eye[0],wave);
    const ground=o.P.proj([0,-18,0]);
    const floorY=ground?ground[1]:430;
    box(b,-1800,floorY,3600,1700,fade(b,0,floorY,0,1200,'#e59876','#634661','#252844'));
    const lip=o.P.proj([0,505,407]),foot=o.P.proj([0,-20,407]);
    const width=236*o.P.f/(foot?.[2]||558);
    if(lip&&foot)ravine(b,t*.61,lip[0],lip[1],foot[1],width,split);
    const shore=min(1000,floorY);
    // Reflection broken into ripples, sampled before painting the near bank.
    if(shore<sc.Y&&wide>.05){
      b.save();b.globalAlpha=wide*.36;
      const px=b.getTransform().a;
      for(let k=0;k<36;k++){
        const y=shore+k*8,sy=(sc.Y+shore-8*(k+1))*px;
        if(sy>=0)b.drawImage(b.canvas,0,sy,b.canvas.width,8*px,
          -sc.X+9*sin(k*13+t*4),y,2*sc.X,8);
      }
      b.restore();
    }
    for(let j=0;j<(lite?71:143);j++){
      const x=(noise(j+201)-.5)*2320,y=shore+noise(j+22)*820;
      const w=56+36*sin(t*1.4+j);
      line(b,[[x-w,y],[x+w,y+1]],j%3?'#ffeed561':'#54284263',2.2);
    }
    for(const d of both){
      for(let j=0;j<9;j++){
        const x=d*(247+89*j);
        o.put(memo('bank'+j%3,()=>join(at(ball(109,rock,7,4),0,-44,0,O,[1,.65,1]),
          ...seq(3,k=>at(ball(43,wood,6,4),k*28-32,11-7*k,16)))),[x,-4,110+55*sin(j)],[0,j,0]);
      }
    }
    o.flush();
    // The ledge gives the seated frame a contact shadow in the spray.
    o.put(memo('dais',()=>join(at(cyl(171,42,rock,11),0,-17,0,O,[1,1,.97]),
      at(cyl(172,4,gold,11),0,-11,0),at(cyl(132,3,iron,11),0,6,0))),[0,-7,-26]);
    o.flush();
    const robot=memo('frame',()=>M.robotRig(7)),wear=memo('look',()=>M.robotLook());
    const pose={legL:[1.38,0,.85],legR:[1.38,0,-.85],shinL:[-2.28,0,-1.1],shinR:[-2.28,0,1.1]};
    const J=robot.solve({},pose),center=J.chest.at[1]+62;
    for(const part of robot.parts({},pose,J)){
      if(!/arm|fore/.test(part.b))o.put(part.M,part.place.at,part.place.R,1,wear);
    }
    const palms=[];
    for(const d of both){
      const side=d>0?'L':'R',shoulder=J['arm'+side].at;
      const elbow=[d*(103+10*lock),center-46,-32];
      const close=rise(t,168,174);
      const wrist=[d*(8+81*(1-close)+12*gesture),center+11-39*(1-close),-93];
      const end=mid([d*126,center-101,-56],wrist,lock);
      for(const [name,a,z,len] of [['arm',shoulder,elbow,92],['fore',elbow,end,69]]){
        o.put(robot.bones[name+side],a,between(a,z,len),1,wear);
        o.put(rod(a,z,5,iron));
        const guide=[0,0,-7];
        o.put(rod(add(a,guide),add(z,guide),2.5,gold));
        o.put(rod(add(a,guide),add(mid(a,z,.55),guide),4,steel));
        o.put(memo('socket',()=>ball(11,gold,9,6)),z);
      }
      for(let j=0;j<3;j++)o.put(memo('cuff'+j,()=>cyl(9-j,3,j%2?steel:iron)),add(end,[0,-j*3,0]));
      palms.push(()=>hand(o,wrist,turn(0,d*PI/2,0),.39,d,false,0,gesture));
      if(lock)o.light(end,69,sun,lock*(1-rise(t,184,185.4)));
    }
    o.flush();
    if(t<181||t>196){
      // Only this curtain is in front of the torso. Its two edges
      // accelerate outwards from the point where the palms meet.
      const v=o.P.proj([0,center+42,-85]);
      const scale=o.P.f/(v?.[2]||1000);
      const base=o.P.proj([0,0,-85]),top=o.P.proj([0,459,-85]);
      b.save();b.globalAlpha=1-rise(split,.75,1);
      if(base&&top){
        const crest=t<181?min(-sc.Y-80,max(-1530,top[1])):top[1];
        const foot=min(sc.Y+241,base[1]);
        falls(b,t*.83,v[0],crest,foot,174*scale,196*scale*split);
        // Roiling spray conceals the waterline even in the tallest crop.
        for(const d of both)for(let j=0;j<23;j++){
          const x=v[0]+d*scale*(188*split+noise(j+47)*196);
          const y=foot+scale*(13*cos(t*3+j)-12);
          glow(b,x,y,min(226,scale*(23+29*noise(j))),ice,.47);
        }
      }
      b.restore();
    }
    palms.forEach(draw=>draw());o.flush();
    for(let i=0;i<(lite?66:158);i++){
      const x=(noise(i+77)*2-1)*1101,y=frac(noise(i)+.18*t)*2400-1200;
      const push=(x>0?1:-1)*split*363;
      disc(b,x+push,y,1+4*noise(i+186),rgba(ice,.4));
    }
    for(const d of both){
      const q=o.P.proj([8*d,center+11,-93]);
      if(q)burst(c,q[0],q[1],t-184,sun,.34);
    }
    for(let j=0;j<19;j++){
      const age=t-190-j*.15;
      if(age>0&&age<4)o.ripple(O,age*292,sun,.8*(1-age/4));
    }
    if(wave){
      const q=o.P.proj([0,center+65,-93]);
      if(q)glow(c,q[0],q[1],420,sun,windowAt(t,190,190.8,191.1,192.6));
      // Amber pressure front rolls outward in perspective from the ledge.
      for(let i=0;i<6;i++){
        const a=rise(t,190+i*.28,195+i*.51);
        if(a>0&&a<1){
          const y=floorY-175*a;
          b.save();b.translate(0,y);b.scale(1,.27);
          ring(b,0,0,1531*a,rgba(sun,(1-a)*.85),11-i);
          b.restore();
        }
      }
      glow(c,0,0,938,sun,.48*sin(wave*PI));
      for(let i=0;i<148;i++){
        const a=2.4*i,r=wave*(360+1214*noise(i)),x=cos(a)*r,y=sin(a)*r;
        line(c,[[x,y],[x+13*cos(a+t*3),y+7*sin(a+t*4)]],i%3?sun:'#ad4522',4);
      }
    }
  }

  // Match the last ripple to the paired solids the log actually installs.
  function installed(b,t){
    const r=memo('complete',()=>M.robotRig(8)),look=memo('look',()=>M.robotLook());
    const o=stage(b,[36-19*(t-219.5),206,-224],[0,231,0],804);
    valley(b,t,207,0);
    const pose={armL:[.24,0,.11],armR:[.24,0,-.11],foreL:[.23,0,-.57],foreR:[.23,0,.57]};
    const J=r.solve({},pose);
    for(const d of ['L','R'])o.light(J['hand'+d].at,91,sun,.8);
    for(const part of r.parts({},pose,J))o.put(part.M,part.place.at,part.place.R,1,look);
    o.flush();
    ring(b,0,0,160+231*(t-219.5),rgba(sun,.71*(1-rise(t,219.5,221))),3);
  }

  // Hold the last photograph until the next theatre owns the window.
  let removeStill;
  function bridge(b,c){
    const page=pageLayer();
    if(!page)return;
    const host=svgEl('foreignObject',{width:innerWidth,height:innerHeight},page);
    const pic=document.createElement('canvas');
    pic.width=b.canvas.width;pic.height=b.canvas.height;
    pic.style.cssText='width:100%;height:100%;display:block';
    for(const plane of [b,c])pic.getContext('2d').drawImage(plane.canvas,0,0);
    host.appendChild(pic);removeStill=()=>page.remove();setTimeout(removeStill,4000);
  }
  function play(start,ms,pieces=[]){
    const sc=theatre(),{X,Y}=sc;
    const key=sc.vector(root.SentaiKeys.renderKey('maskman','after'),-120,-116,240,545);
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(key,0,0,1,0,0);
      if(t<57||(t>=148&&t<159)||(t>=206&&t<219.5))dojo(sc,b,c,t,key);
      if(t>=219.5)installed(b,t);
      if((t>=55&&t<148)||(t>=159&&t<168)||(t>=199&&t<206))abyss(sc,b,c,t);
      if(t>=168&&t<199)mountain(sc,b,c,t);
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(windowAt(t,0,1,220.7,222));
      kit.canvas.cover(t>1.1&&t<220.7);
    },()=>{for(const p of pieces)p.style.visibility='';});
    const hold=()=>{if(last)bridge(...last);};
    return {finished:job.finished,stop:()=>{hold();job.stop();},hold};
  }
  async function charge(){
    const job=play(0,ACT2*1000);await job.finished;job.hold();
  }
  const flight={duration:(ACT3-ACT2)*1000,wake:false,trail:({duration,pieces})=>play(ACT2,duration,pieces).stop,
    land:()=>play(ACT3,(END-ACT3)*1000).finished};
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  themes.maskman={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
