// Fiveman · The Impossible Lesson. World coordinates in cm inside the class.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,svgEl,pageLayer,lerp,mix:tint}=kit;
  const {space,model:M,rig,tau,theatre,box,ring,disc,glow,rgba,poly,line,noise,frac,rise}=kit.canvas;
  const {mats,block,move,join,ball,lathe,turn}=M,{app,add,mul,mix:mid}=M.vec;
  const {sin,cos,abs,PI,max,min,hypot,floor}=Math,{poses,blend}=rig;
  const lite=kit.canvas.lightSet(),ACT2=60,ACT3=165,END=225;
  const both=[-1,1],five=[0,1,2,3,4],O=[0,0,0],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const cache=new Map(),memo=(id,f)=>{if(!cache.has(id))cache.set(id,f());return cache.get(id);};
  const colors=['#ff4842','#208dff','#343750','#ffce27','#ff74b3'],sun='#ffd48b',ice='#cdfbff';
  const wood=mats.matte('#76372a'),lacquer=mats.paint('#b64829'),gold=mats.metal('#ffbd4e'),
    steel=mats.metal('#e4effb'),iron=mats.metal('#373553'),
    fire=mats.glow('#fff1ac');
  const windowAt=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  const ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a)));
  const at=(m,x=0,y=0,z=0,r=O,s=1)=>move(m,{at:[x,y,z],turn:r,scale:s});
  const bar=(w,h,d,m,x=0,y=0,z=0,r)=>at(block(w,h,d,m,{bevel:0,y:-h/2}),x,y,z,r);
  const cyl=(r,h,m,n=lite?7:12)=>lathe([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],n,m,{hard:true});

  function stage(b,eye,target,f=692,dark=false){
    const P=space.aim(eye,target,0,{f,near:4}),list=[];
    const L=M.lamps({amb:.51,sun:{dir:[-.6,.74,-.38],col:dark?'#aeacff':'#ffe0a5',power:1.25},
      sky:dark?'#a2aaff':'#eaf8ff',ground:dark?'#956ace':'#dd876b',
      haze:[dark?'#3856ac':'#ffdda5',dark?980:835,dark?5100:3500,.86]});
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
    function shade(p,w,d){
      const q=seq(14,i=>P.proj(add(p,[w*cos(i*tau/14),0,d*sin(i*tau/14)])));
      if(q.every(Boolean))poly(b,q,'#27215343');
    }
    return {b,P,L,put,path,flush,light,shade};
  }

  const paperWhite=mats.matte('#fffae0'),oak=mats.matte('#de9452'),pine=mats.matte('#ffca72'),
    navy=mats.paint('#1840ac'),mint=mats.matte('#168779'),ink=mats.matte('#192840'),chalk=mats.glow('#fff6da'),
    tomato=mats.paint('#f32932'),skin=mats.matte('#ffbc85'),hair=mats.matte('#301e2b');
  const slab=(o,w,h,d,m,x,y,z,r=O)=>o.put(memo([w,h,d,JSON.stringify(m)].join(),()=>bar(w,h,d,m)),[x,y,z],r);
  const text=(g,s,x,y,size,col='#fffbe3',font='sans-serif')=>{
    g.fillStyle=col;g.font='bold '+size+'px '+font;g.textAlign='center';g.fillText(s,x,y);
  };
  function sky(b,t,X,Y){
    const u=windowAt(t,57,62,92,101),v=windowAt(t,178,190,212,216);
    const g=b.createLinearGradient(0,-630,0,620);
    [tint('#2e97ef','#101443',u),tint('#aef2ff','#342581',u),tint('#ffeac2','#c667be',u)].forEach((col,i)=>g.addColorStop(i/2,col));
    box(b,-X,-Y,X*2,Y*2,g);
    glow(b,-320,-240,650,sun,.52*(1-u));
    for(let i=0;i<16;i++){
      const x=frac(noise(i)*2+t*.009)*2600-1300,y=noise(i+20)*1000-590;
      b.save();b.translate(x,y);b.scale(1,.63);b.beginPath();
      for(let j=-3;j<=3;j++){
        const k=49*j,h=-26*cos(j+i),r=79-13*abs(j);
        b.moveTo(k+r,h);b.arc(k,h,r,0,tau);
      }
      b.fillStyle=rgba('#fffde9',.68*(1-u));b.fill();b.restore();
    }
    if(u+v>0)for(let i=0;i<290;i++){
      const x=noise(i+8)*2500-1250,y=noise(i+33)*2300-1150;
      disc(b,x,y,1.8+sin(t+i),rgba(ice,u+v*.65));
      if(i%13===0)glow(b,x,y,15,ice,.56*u);
    }
  }
  function motes(c,t,n=45){
    for(let i=0;i<n;i++)disc(c,1150*(frac(noise(i)+.022*t)-.5),1350*(frac(noise(i+99)-.035*t)-.5)+16*sin(i+t),
      1+2*noise(i),rgba('#fffcc6',.34+.29*sin(i+t*2)));
  }
  function shot(t,keys){
    for(let i=1;i<keys.length;i++)if(t<keys[i][0]){
      const [a,p,q,f=680]=keys[i-1],[z,r,s,h=680]=keys[i],v=rise(t,a,z);
      return [mid(p,r,v),mid(q,s,v),lerp(f,h,v)];
    }
    return keys[keys.length-1].slice(1);
  }
  function teacher(o,i,t,p,yaw=0,s=1,pose=poses.stand){
    const model=memo('person'+i,()=>M.figure('person',{look:{jacket:colors[i],lapel:colors[i],tie:'#193063',
      trousers:i===1?'#1245ad':'#232942',hair:i%2?'#231a28':'#533125'},drop:['cap','badge']}));
    const place={x:p[0],y:p[1],z:p[2],yaw,scale:s};
    model.draw(o.b,o.P,place,pose,t,{L:o.L,fine:lite?1000:255});
    return model.solve(place,pose).handL.z;
  }
  const reach=(a,v=0)=>({...poses.point,armL:[a,0,v],foreL:[.16,0,0],head:[.12,v,0]});
  const wear=M.robotLook(),side=d=>d>0?'L':'R';
  function shell(o,d,p,r=O,s=1){
    const pair=memo('pair',()=>M.robotRig([11]));
    o.put(pair.bones['arm'+side(d)],p,r,s,wear);
  }
  function robot(o,x,y,z,scale,pose={},yaw=0){
    const model=memo('hq',()=>M.robotRig(10)),J=model.solve({x,y,z,scale,yaw},pose);
    for(const part of model.parts({},pose,J))o.put(part.M,part.place.at,part.place.R,scale,wear);
    return J;
  }
  function pin(o,x,y,z,w,h,pic){
    M.pin(o.b,o.P,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],pic,{nu:lite?3:6,nv:3});
  }
  function board(){
    return memo('question',()=>M.texture(1200,450,g=>{
      box(g,0,0,1200,450,'#104946');
      for(let i=0;i<700;i++)box(g,noise(i)*1190,noise(i+77)*450,80,2,'#cee3d609');
      text(g,'1 9 9 0    /    ５ 年     ·     SCIENCE',600,67,33,sun);
      text(g,'HOW DO WE BUILD',600,173,78);
      text(g,'A GIANT ROBOT?',600,268,86);
      line(g,[[176,295],[578,302],[1030,286]],sun,5);
      five.forEach(i=>{ring(g,425+i*85,370,26,colors[i],7);text(g,i+1,425+i*85,381,30);});
      for(const d of both)for(let i=0;i<8;i++){
        const a=i*PI/4;line(g,[[600+d*513,233],[600+d*513+37*cos(a),233+37*sin(a)]],sun,3);
      }
    }));
  }
  function schoolhouse(o,t){
    const building=memo('building',()=>join(bar(1840,825,420,paperWhite,0,412,228),
      ...seq(3,i=>join(bar(1870,22,450,mint,0,273*i+268,216),
        ...seq(16,j=>join(bar(99,158,10,ink,j*112-840,160+i*273,10),
          bar(92,99,12,navy,j*112-840,151+i*273,4),bar(5,158,6,paperWhite,j*112-840,160+i*273,-4))))),
      bar(236,110,44,oak,0,869,32),at(cyl(56,14,ink,24),0,866,0,[PI/2,0,0]),at(cyl(49,14,chalk,24),0,866,-5,[PI/2,0,0]),
      bar(5,39,5,ink,0,883,-15),bar(29,6,5,ink,14,866,-15)));
    o.put(building);
    for(let i=0;i<12;i++){
      const x=(i-5.5)*174;
      o.put(memo('tree',()=>join(bar(26,188,26,wood,0,94),at(ball(103,mint,7,4),0,210),
        at(ball(75,mats.matte('#80b644'),6,4),-43,242,-25))),[x,0,-182]);
    }
    o.flush();o.light([-486,980,200],480,sun,.7);
    for(let i=0;i<4;i++)o.path([[-1250,410+i*24,-305],[0,359+i*24,-305],[1250,442+i*24,-305]],'#293259',3);
  }
  function room(o,t){
    const rear=memo('rear',()=>join(bar(908,340,18,paperWhite,0,170,310),bar(904,104,20,oak,0,52,306),
      bar(581,226,12,wood,0,184,290),bar(572,210,8,mint,0,184,283),bar(598,7,30,pine,0,74,278),
      ...both.flatMap(d=>[bar(88,122,7,oak,d*369,188,295),bar(78,110,8,paperWhite,d*369,188,290),
        ...five.map(i=>bar(49-i*3,6,6,i?ink:tomato,d*369,224-15*i,284))]),
      ...seq(10,i=>bar(88,6,1000,i%2?pine:oak,i*90-405,-4,-190)),
      ...seq(10,i=>bar(900,1,2,wood,0,0,270-i*100)),
      ...both.flatMap(d=>[bar(14,75,1000,wood,450*d,37,-190),bar(14,48,1000,oak,450*d,309,-190),
        ...seq(7,i=>bar(14,224,10,wood,450*d,181,289-i*156)),bar(14,6,1000,pine,450*d,184,-190)])));
    o.put(rear);o.flush();
    if(t<170||t>=177)pin(o,0,184,278,564,204,board());
    const fold=windowAt(t,39,52,58,60),up=rise(t,177,181);
    if(t<216){
      for(const d of both){
        const a=d*fold*1.68;
        o.put(memo('ceiling',()=>join(bar(450,12,1000,paperWhite),...seq(6,i=>bar(450,15,14,wood,0,-4,451-168*i)),
          ...seq(3,i=>bar(172,11,39,chalk,0,-17,352-i*335)))),
          [d*(450-225*cos(a)),346+225*abs(sin(a))+up*680,-190],[0,0,-a]);
      }
    }
    for(const d of both)for(let i=0;i<5;i++){
      const z=236-182*i;
      for(let j=0;j<4;j++)slab(o,5,206,14,j%2?paperWhite:chalk,d*(430-9*sin(t+i+j)),186,z+j*12,[0,0,.09*sin(t*2+i+j)]);
    }
    o.flush();
    for(let i=0;i<5;i++)o.path([[-438,2,229-i*190],[245,2,55-i*190]],'#fffac44a',40);
  }
  function desk(i){
    return memo('desk'+i,()=>join(bar(88,5,55,pine,0,68),bar(84,10,50,oak,0,61),
      ...both.flatMap(d=>[bar(4,64,4,iron,d*36,32,17),bar(4,64,4,iron,d*36,32,-17),
        bar(4,77,4,iron,d*18,39,-67),bar(4,40,4,iron,d*18,20,-37)]),
      bar(43,4,36,oak,0,39,-53),bar(44,20,4,pine,0,71,-69),
      bar(45,2,32,paperWhite,0,72,-3),bar(1,1,32,ink,0,73,-3),
      ...five.map(k=>bar(14,.5,1,navy,-10,73.3,k*4-10)),
      bar(15,5,9,mats.paint(colors[i]),29,73,13)));
  }
  function pupil(i){
    return memo('pupil'+i,()=>join(bar(32,39,20,mats.matte(colors[i]),0,63,-50),
      at(block(32,30,31,skin,{bevel:5}),0,83,-44),
      at(block(36,17,35,hair,{bevel:5}),0,105,-45),bar(36,23,10,hair,0,102,-56),
      bar(8,2,1,wood,0,90,-28),bar(11,6,3,hair,7,106,-28,[0,0,.37]),
      bar(15,5,3,chalk,0,81,-39),bar(19,4,5,hair,-7,108,-29,[0,0,-.28]),
      ...both.flatMap(d=>[bar(4,7,5,skin,d*16,95,-42),bar(5,12,21,hair,d*15,104,-46),
        bar(2,2,1,chalk,d*7,99,-26),bar(7,2,2,oak,d*10,94,-28)]),
      ...both.flatMap(d=>[bar(4,6,2,ink,d*7,98,-28),bar(11,40,13,ink,d*10,22,-31)]),
      bar(9,10,36,paperWhite,-16,81,-31)));
  }
  function student(o,t,i,p,r=O,s=1,raise=0){
    o.put(desk(i),p,r,s);
    if(t>219+i*.47)return;
    o.put(pupil(i),p,r,s);
    const swing=sin(11*t+i)*.1,angle=1.35+raise*1.7+swing;
    const h=[17,81,-46],tilt=[-angle,0,.46*raise],end=add(h,app(turn(...tilt),[0,-47,0]));
    const map=q=>add(p,app(turn(...r),q),s);
    o.put(memo('sleeve',()=>bar(10,45,10,paperWhite,0,-22)),map(h),mul(turn(...r),turn(...tilt)),s);
    o.put(memo('pen',()=>join(bar(11,13,11,skin),bar(2,32,2,gold,1,5,2,[.3,0,-.4]))),map(end),r,s);
  }
  function book(o,p,s,open){
    for(const d of both){
      const angle=d*PI*.5*(1-open);
      o.put(memo('folio'+d,()=>join(bar(178,6,135,navy,d*89,-6),bar(172,9,128,paperWhite,d*86,1),
        ...five.map(i=>bar(25,2,12,mats.paint(colors[i]),d*163,-2,49-i*24)),
        ...seq(9,i=>bar(139,1,1,mint,d*87,6,49-12*i)),
        ...both.map(k=>bar(1,1,123,tomato,d*(90+k*67),6,0)))),p,[0,0,angle],s);
    }
  }
  function turnPage(o,p,width,depth,a){
    // All strips share an edge along the gutter. Curl travels from the free edge.
    let x=p[0],y=p[1];
    for(let i=0;i<12;i++){
      const theta=PI*a+.41*sin(a*PI)*sin(i*.31-a*4),l=width/12;
      const dx=cos(theta)*l,dy=sin(theta)*l;
      o.put(memo('leaf'+width,()=>join(bar(l+.4,1,depth,paperWhite),
        ...seq(9,j=>bar(l+.35,1.3,.65,mint,0,0,depth*(j-4)*.1)))),[x+dx/2,y+dy/2,p[2]],[0,0,theta]);
      x+=dx;y+=dy;
    }
  }

  function hall(o,t){
    const pane=memo('window',()=>join(bar(12,302,6,wood,0,151),bar(12,81,137,oak,0,42,68),
      bar(12,9,137,wood,0,186,68),bar(12,32,137,pine,0,289,68),bar(13,190,3,wood,0,182,68)));
    for(let i=-4;i<=9;i++){
      const z=134*i;
      o.put(pane,[137,0,z]);o.put(pane,[-137,0,z]);
      slab(o,280,6,134,i%2?oak:pine,0,-3,z+67);
      slab(o,280,6,134,paperWhite,0,303,z+67);
      slab(o,53,6,96,chalk,0,297,z+67);
      slab(o,12,2,132,fire,-86,2,z+65);
      if(i%2===0)slab(o,268,34,8,wood,0,284,z);
    }
    slab(o,280,300,10,oak,0,150,1100);o.flush();
    pin(o,0,184,1091,264,106,board());
    for(let i=0;i<3;i++)teacher(o,3-i,t,[(i-1)*62,0,561+71*i],PI,.71,rig.cycle('run',t*1.97+i*.27));
  }
  function school(sc,b,c,t,key){
    if(t<4){
      const o=stage(b,...shot(t,[[0,[-972,35,-1290],[0,686,0]],[4,[29,677,-271],[54,703,0]]]));
      schoolhouse(o,t);motes(c,t);return;
    }
    if(t<7.4){
      const z=lerp(-351,319,ramp(t,4,7.4)),o=stage(b,[23,112+3*cos(13*t),z],[0,139,932]);
      hall(o,t);motes(c,t);return;
    }
    const after=t>=165,ending=t>=216;
    const camera=shot(t,[
      [7.4,[245,164,-656],[0,165,229]],[14,[0,173,-238],[0,191,272]],
      [19,[-26,182,-162],[0,191,271]],[25,[-88,183,4],[0,114,146]],
      [32,[32,163,24],[0,139,134]],[39,[-44,166,9],[0,146,137]],
      [49,[-89,249,-397],[0,163,120]],[54,[0,189,-206],[0,143,130]],
      [60,[0,202,36],[0,175,135]],
      [165,[0,196,14],[0,116,132]],[170,[125,165,-71],[0,137,139]],
      [181,[0,144,-495],[0,534,108]],[216,[-42,209,-644],[0,180,148]],
      [225,[-216,225,-666],[0,137,134]]]);
    if(t>=165&&t<166.3)box(c,-sc.X,-sc.Y,2*sc.X,2*sc.Y,rgba("#fff9d7",1-rise(t,165,166.3)));
    const close=t>=170&&t<177;
    const o=stage(b,...(close?shot(t,[[170,[-115,116,84],[0,95,-85]],[177,[49,85,11],[0,114,-65]]]):camera));
    if(!close)room(o,t);
    else {
      room(o,t);
      slab(o,900,330,10,paperWhite,0,165,-689);o.flush();
      for(let i=-2;i<=2;i++){
        slab(o,144,152,10,mint,160*i,182,-683);o.flush();
        for(let j=0;j<4;j++)slab(o,41,55,3,j%2?pine:chalk,160*i+29*(j%2?1:-1),145+69*floor(j/2),-675);
      }
      o.flush();
    }
    const open=rise(t,23,29),pop=rise(t,29,35)*(1-rise(t,47,51));
    if(!close){
      const lift=windowAt(t,39,49,57,60);
      if(ending||t>=177)five.forEach(i=>teacher(o,i,t,[(i-2)*125,0,206],.14*(i-2),1,
        blend(poses.point,poses.stand,rise(t,218+i*.5,221+i*.4))));
      else teacher(o,0,t,[lerp(-208,0,rise(t,17,24))-110*rise(t,28,34),0,205],.1*sin(t),
        1,blend(reach(1.47,.28),{...poses.stand,chest:[-.32,0,0],armL:[.51,0,.19],armR:[.51,0,-.19]},rise(t,18,22)));
      slab(o,236,86,73,oak,0,43,138);slab(o,246,5,84,pine,0,88,138);
      for(let j=-1;j<=1;j++)slab(o,70,62,3,wood,76*j,45,100);
      book(o,[0,99,134],.56+lift*1.54,open);
      o.flush();
      if(pop>.001||after)robot(o,0,103,130,(after?.13:.191*pop),{armL:[.2,0,.4],armR:[.2,0,-.4]},-.42+.45*sin(t));
      if(t>56&&t<60)turnPage(o,[0,116,132],360,298,rise(t,56,60));
      if(t>=177&&t<181){
        const y=330+rise(t,177,181)*680;
        slab(o,978,25,1080,navy,0,y+33,-177);
        for(let j=-3;j<=3;j++)slab(o,940,36,12,wood,0,y+18,j*149-182);
        for(let j=-2;j<=2;j++)slab(o,109,254,138,steel,j*129,y+82,-700,[0,0,.07*j]);
        slab(o,683,176,281,iron,0,y+264,-583);
      }
      o.flush();
    }
    const rows=close?[2,1,0]:[0,1,2,3];
    for(const j of rows)for(let k=-2;k<=2;k++){
      const x=k*153,z=-48-j*148-(t<60&&!k?178:0);
      if(!close&&z<camera[0][2]-50)continue;
      if(!close&&!k&&t<60&&z<camera[0][2]+82)continue;
      if(close&&abs(k)>j+1)continue;
      const i=(j*3+k+6)%5;
      o.shade([x+12,.7,z-10],58,63);
      student(o,t,i,[x,0,z],O,1,!j&&!k?rise(t,170.5,173):0);
      if(ending&&t>=219+i*.47){
        const u=t-219-i*.47;
        if(x+u*365<452){
          const feet=[x+u*365,4+6*abs(sin(16*u)),z-71];
          o.put(pupil(i),feet,[0,1.57,-.17]);
          for(const d of both)o.put(memo('shoe',()=>bar(19,7,11,ink)),
            add(feet,[-27+d*14*sin(16*u),3,d*11]));
        }
      }
    }
    o.flush();
    if(t>=216){
      confetti(b,t,217,225,58);
      const k=windowAt(t,216,216.35,218.6,219);
      if(k){
        c.save();c.translate(0,-276);c.rotate(.09*sin(29*t));c.globalAlpha=k;
        box(c,-102,-67,204,135,'#17283e');ring(c,0,0,58,sun,6);disc(c,0,0,48,'#e44636');disc(c,0,0,14,sun);
        for(let d of both)for(let j=0;j<3;j++)line(c,[[d*114,j*27-27],[d*(142+22*sin(t*29)),(j-1)*54]],sun,8);
        c.restore();
      }
    }
    if(t>=49&&t<59){
      const p=o.P.proj([0,200+365*(1-rise(t,49,53)),103]),u=rise(t,53,56);
      if(p){
        const a=windowAt(t,49,50,56.45,57.5);
        sc.place(key,p[0],p[1],179/p[2],-.22*(1-u),a,0);
        key.setAttribute('transform',key.getAttribute('transform')+' scale('+(.07+.93*abs(cos(PI*u)))+' 1)');
        for(let i=0;i<5;i++){
          const phase=t-53-i*.23;
          if(phase>0&&phase<1.3)ring(b,p[0],p[1],phase*261,rgba(colors[i],1-phase/1.3),7);
        }
        glow(b,p[0],p[1],283,sun,a*(.38+.6*sin(u*PI)));
      }
    }
    if(t<60)box(c,-sc.X,-sc.Y,2*sc.X,2*sc.Y,rgba('#fff7db',rise(t,57.7,59.6)));
    motes(c,t);
  }
  function confetti(b,t,a,z,n){
    const k=windowAt(t,a,a+.55,z-1,z);
    if(!k)return;
    b.save();b.globalAlpha=k;
    for(let i=0;i<n;i++){
      b.save();b.translate(2100*(noise(i)-.5)+94*sin(t+i),2260*(frac(noise(i+85)+(t-a)*.24)-.5));
      b.rotate(t*2+i);b.scale(.17+abs(sin(i+t*4)),1);
      box(b,-16,-22,32,44,'#fff9db');for(let j=-1;j<2;j++)box(b,-12,j*7,21,2,'#759bb5');
      b.restore();
    }
    b.restore();
  }

  // Science. Build a printed, shaded globe once. The terminator stays on
  // the right, while the painted bands move under the atmosphere.
  function globe(o,p,r,id,t){
    const q=o.P.proj(p);if(!q)return;
    const b=o.b,w=min(3500,r*o.P.f/q[2]),col=['#57efff','#ff9856','#ffeb96'][id];
    const pic=memo('planet'+id,()=>M.texture(576,576,g=>{
      g.translate(288,288);
      disc(g,0,0,288,['#157ec9','#e45232','#ffc07a'][id]);
      for(let j=-46;j<46;j++){
        const y=j*6.2;
        for(let k=-48;k<48;k++){
          const x=k*6.2;
          if(x*x+y*y>81000)continue;
          const n=sin(x*.045+sin(y*.077))+cos(y*.044+x*.013)+cos(y*.017-x*.024)+.5*noise(j*120+k);
          const paint=id===0?(n>.92?(n>1.5?'#7bba69':'#f8e597'):'#1daee0'):
            (sin(.09*y+n*.74)>0?'#fff09f':'#a3324a');
          box(g,x-4,y-4,9,9,rgba(paint,id?.37:.84));
        }
      }
      for(let i=0;i<90;i++){
        const x=noise(i)*460-230,y=noise(i+16)*460-230;
        if(hypot(x,y)<246)line(g,[[x-24,y],[x,y+5],[x+27,y+2]],'#fff7db92',3+noise(i)*7);
      }
    }));
    b.save();b.translate(q[0],q[1]);
    glow(b,0,0,w*1.46,col,.66);
    b.save();b.beginPath();b.arc(0,0,w,0,tau);b.clip();
    b.rotate(.14*t+id);b.drawImage(pic,-w,-w,2*w,2*w);b.restore();
    const g=b.createRadialGradient(-w*.38,-w*.4,0,-w*.28,-w*.27,w*1.4);
    g.addColorStop(0,'#fffee877');g.addColorStop(.49,'#36256306');g.addColorStop(.77,'#140f49d9');g.addColorStop(.95,'#184197');
    disc(b,0,0,w,g);ring(b,0,0,w,col,3);b.restore();
  }
  const circle=(o,x,y,z,r,col,w,a=0,h=tau)=>o.path(seq(81,i=>[x+r*sin(a+h*i/80),y+r*cos(a+h*i/80),z]),col,w);
  function orbit(b,c,t){
    if(t<80){
      const grow=rise(t,63,69),a=t-60,loss=rise(t,75,80),spin=a*.71;
      const o=stage(b,...shot(t,[[60,[61,198,-52],[0,146,129]],[64,[-62,192,-130],[0,167,114]],
        [71,[-219,328,-1130],[0,218,88]],[76,[249,128,-850],[0,182,60]],[80,[0,137,-463],[0,159,50]]]),true);
      const pos=[0,151+92*grow,125],s=1+grow*6;
      if(grow<1){
        slab(o,241,85,78,oak,0,43,135);book(o,[0,93,134],.6,1);
        o.put(cyl(6,61,gold),[0,127,125]);o.flush();
        teacher(o,0,t,[-106,0,172],-.87,1,reach(1.24,.48));
      }
      for(let i=0;i<3;i++)circle(o,0,pos[1],125,21*s*(i+1),rgba(sun,.66),2);
      for(const d of both){
        const h=spin*d+.67*d;
        globe(o,[sin(h)*52*s,pos[1]+d*45*s*cos(h),190],s*(d>0?11:7),d>0?1:2,t);
      }
      globe(o,pos,20*s,0,t);
      for(let i=0;i<5;i++){
        const h=a*.33+i*1.257;
        student(o,t,i,[527*sin(h),176+415*cos(h),186*cos(h)], [0,0,-h],grow);
      }
      for(const d of both){
        const r=(26+6*d)*s,h=spin*(d>0?1:-.74)+d;
        const p=mid([sin(h)*r,pos[1]+r*cos(h),-40],[158*d,119,-90],loss);
        shell(o,d,p,[.2*cos(h),h*(1-loss),.19*d],rise(t,67,70)*1.48);
        o.light(p,74,sun,.32);
      }
      for(let i=0;i<18;i++){
        const h=a*.7+i*2.67;
        slab(o,7,65,7,i%2?gold:tomato,361*sin(h),190+328*cos(h),-93+i*8,[h,0,h]);
      }
      o.flush();
      if(t>74){
        const hand=teacher(o,0,t,[-64,-114,-169],0,1.36,reach(2.6,.17));
        const snap=rise(t,77,78.5);
        for(const d of both)slab(o,21,6,6,chalk,hand[0]+d*(11+60*snap),hand[1]+2-110*snap,hand[2],[0,0,d*2.8*snap]);
        o.flush();o.light(hand,130,sun,windowAt(t,77,77.17,77.25,77.66));
      }
      box(c,-1800,-1800,3600,3600,rgba('#fff7db',1-rise(t,60,61.4)));
      return;
    }
    // PE. The runner stays planted on the outer lane, camera banking
    // into the loop late enough to see the world turn upside down.
    const u=ramp(t,80,96),a=u*tau,jump=sin(PI*ramp(t,90,95))*164;
    const r=424,eye=[sin(a)*618,cos(a)*618,-449+92*sin(a)],aim=[sin(a)*(485+jump*.71),cos(a)*(485+jump*.71),0];
    const crash=rise(t,96,98.7);
    b.save();b.rotate(-a+.56*sin(a));
    const o=stage(b,mid(eye,[0,539,-315],crash),mid(aim,[0,526,0],crash),635,true);
    globe(o,[0,0,193],421,0,t);globe(o,[518,358,405],120,1,t);
    if(t>93){
      const z=1436-1400*rise(t,93,98.5);
      slab(o,718,382,16,mint,0,514,z);o.flush();pin(o,0,514,z-10,681,352,board());
    }
    for(let i=0;i<48;i++){
      const h=i*tau/48;

      o.put(memo('track',()=>join(bar(58,9,221,lacquer),...five.map(j=>bar(58,1,3,chalk,0,5,(j-2)*52)),
        bar(3,1,220,paperWhite,0,6,0),bar(55,8,8,gold,0,-5,-109))),[r*sin(h),r*cos(h),0],[0,0,-h]);
    }
    for(const d of both){
      const h=5.05+d*.22,m=rise(t,91+d*.52,92.6+d*.52);
      const start=mid([d*158,480,-90],[sin(h)*690,cos(h)*690,-51],rise(t,80,83));
      const p=mid(start,[sin(a)*(r+98+jump)+d*65,cos(a)*(r+98+jump),-80],m);
      shell(o,d,p,[0,t*(1-m),-a],1.06);
    }
    o.flush();
    // Rotate the complete skeleton around its feet, including the gait.
    const runner=memo('runner',()=>M.figure('person',{look:{jacket:colors[1],trousers:'#253095'},drop:['cap','badge']}));
    const pose=blend(rig.cycle('run',t*2.12),{...poses.henshin,armL:[2.4,0,.8],armR:[2.4,0,-.8]},jump/164);
    const pivot=[sin(a)*(r+5+jump),cos(a)*(r+5+jump),-22+crash*43],R=turn(0,0,-a);
    for(const part of runner.parts({yaw:-1.32+1.32*crash,scale:.83},pose,lite?0:1)){
      const q=part.place;
      o.put(part.M,add(pivot,app(R,q.at)),mul(R,q.R),q.scale,memo('uniform',()=>Object.fromEntries(Object.entries(runner.look).map(([k,col])=>[k,mats.matte(col||colors[1])]))));
    }
    o.flush();
    if(t>94){
      const split=rise(t,96,97.3);
      for(const d of both)o.path([[d*344,526,-97],[d*228,520+split*95,-82],[d*315*split,510-142*split,-112]],'#fff9cf',13);
    }
    b.restore();
    if(t>=98.4){
      const h=rise(t,98.4,99.1);
      for(let i=0;i<14;i++){
        const k=i*2.4,r=300*noise(i);
        line(c,[[0,0],[h*r*sin(k),h*r*cos(k)],[h*r*sin(k+.15),h*r*cos(k+.15)],[h*690*sin(k),h*690*cos(k)]],'#fff9cc',3);
        text(c,'GIANTROBOT?!!?'[i],390*sin(k),1050*rise(t,98.6,101)-210+148*cos(k),54);
      }
      confetti(c,t,98.37,101,46);
    }
  }

  // Japanese. Each written character moves a real fold. Retain the creases
  // for the following lessons so the class can play and measure what it built.
  const strokes=[
    [[[0,-66],[0,45]],[[-58,-26],[-58,48],[55,48]],[[55,-29],[55,59]]],
    [[[-47,-52],[-47,16],[-60,57]],[[0,-44],[0,45]],[[51,-58],[51,58]]],
    [[[-62,-19],[-20,-19]],[[-42,-58],[-42,60]],[[-42,-20],[-65,23]],[[-41,-14],[-21,12]],
      [[46,-57],[-6,-49]],[[-14,-32],[61,-32]],[[16,-49],[6,-24],[-17,-8]],[[29,-31],[57,-8]],
      [[8,-19],[8,-5],[37,-5],[37,-19],[8,-19]],[[-8,63],[-8,5],[55,5],[55,62],[44,60]],
      [[11,20],[11,43],[35,43],[35,20],[11,20]]]
  ];
  function write(c,i,t){
    const ps=strokes[i];
    c.save();c.translate(-286,-329);
    box(c,-102,-99,204,201,'#164646');box(c,-102,97,204,7,sun);
    for(let j=0;j<ps.length;j++){
      const u=ramp(t*ps.length,j,j+1),a=ps[j],k=u*(a.length-1);
      if(u>0){
        const end=k>=a.length-1?a[a.length-1]:mid([...a[floor(k)],0],[...a[floor(k)+1],0],frac(k));
        line(c,[...a.slice(0,1+floor(k)),end],'#ffffde',8);
        if(u<1)disc(c,...end.slice(0,2),7,sun);
      }
    }
    c.restore();
  }
  function peak(i){
    return memo('peak'+i,()=>join(...both.flatMap(d=>[
      M.plate([[0,286],[0,0],[d*236,0]],9,mats.matte(d===1?'#15758c':'#29ac93')),
      at(M.plate([[0,286],[d*175,0],[0,0]],3,d===1?mint:mats.matte('#a7d764')),0,0,-7),
      at(M.plate([[0,286],[d*72,198],[d*32,209]],3,paperWhite),0,0,-12),
      at(M.plate([[0,286],[d*34,209],[0,179]],3,d===1?steel:chalk),0,0,-15),
      ...seq(4,j=>bar(2,116-j*20,4,paperWhite,d*(31+j*28),62-j*9,-13,[0,0,d*.32]))
    ])));
  }
  const beat=t=>t<127?0:Math.pow(1-frac((t-127)*2),3)*windowAt(t,127,128,142,144);
  function landscape(o,t){
    const pump=beat(t),fold=rise(t,147,157);
    slab(o,3200,9,3100,paperWhite,0,-6,155);
    for(let i=0;i<32;i++)slab(o,3150,1,2,steel,0,.2,1130-77*i);
    const river=rise(t,106.6,111);
    for(let i=0;i<29&&i<river*29;i++){
      const z=862-i*81;
      o.put(memo('river',()=>join(bar(218,2,92,navy),bar(140,1,92,mint,14,1.5),
        bar(4,3,53,fire,-58,1),bar(6,3,34,paperWhite,64,1,-16))),[81*sin(z*.004),2,z],[0,.29*cos(z*.004),0]);
    }
    o.flush();
    for(let i=-4;i<=4;i++){
      const k=rise(t,103+abs(i)*.45,105+abs(i)*.45),s=(1.26+.61*cos(i*2))*(1+.15*pump);
      if(k>0)o.put(peak(0),[i*284,3,569+103*cos(i*2)],[-PI/2*(1-k),.18*i,0],(.44+.51*s)*(1-.86*fold));
    }
    o.flush();
    for(let i=-10;i<=10;i++){
      const y=79-i*i*.69+11*pump*cos(i*.3),u=rise(t,110.5+i*.17,112+i*.17);
      o.put(memo('plank',()=>join(bar(33,10,116,lacquer),
        ...both.map(d=>bar(34,5,6,gold,0,42,d*49)),bar(4,45,4,oak,0,21,-49),bar(4,45,4,oak,0,21,49))),
        [32*i,y,111],[0,0,-i*.041],u);
      if(i%3===0&&u>.1)o.put(memo("pier",()=>bar(10,80,83,wood)),[i*32,y/2,111],O,y/80);
    }
    for(let i=0;i<22;i++){
      const d=i%2?1:-1;
      o.put(memo('pine',()=>join(bar(10,31,8,wood,0,13),M.plate([[-36,21],[0,120],[36,21]],6,mint),
        at(M.plate([[-36,21],[0,120],[0,21]],3,mats.matte('#9acc33')),0,0,-6))),
        [d*(262+71*(i%10)),2,248+157*sin(i*1.67)],O,rise(t,105+i*.13,108+i*.13)*(1+pump*.22));
    }
    o.flush();
  }
  function dinosaur(o,t){
    const time=min(t,124)+max(0,t-127),u=rise(t,116,120)*(1-rise(t,146,151)),k=beat(t);
    if(!u)return;
    const x=415-238*rise(time,118,124),y=94+34*k,z=49;
    const red=mats.matte('#fc572e'),shade=mats.matte('#ba2827');
    const body=memo('trex',()=>join(
      M.plate([[-124,176],[47,51],[338,108],[73,-36],[-39,-21]],48,red),
      at(M.plate([[-124,176],[47,51],[-39,-21]],4,pine),0,0,-27),
      at(M.plate([[47,51],[73,-36],[338,108]],4,shade),0,0,-27),
      ...seq(6,i=>at(M.plate([[-14,0],[1,31],[16,0]],18,tomato),i*35+41,49+i*7)),
      ...both.map(d=>bar(61,17,12,shade,-77,49,37*d,[0,0,-.27]))));
    const head=memo('snout',()=>join(M.plate([[-177,0],[-163,58],[-57,86],[13,54],[0,0]],71,red),
      bar(111,9,70,oak,-87,5),...both.flatMap(d=>[bar(28,31,4,chalk,-61,51,37*d,[0,0,.19]),
        bar(13,21,6,ink,-67,49,40*d),bar(11,9,5,ink,-151,29,38*d)]),
      ...seq(7,j=>at(M.plate([[-9,0],[0,-21],[10,0]],58,paperWhite),-162+19*j,1))));
    const step=sin(time*6),jaw=.16+.39*abs(sin(time*3))+.27*k;
    o.shade([x+60,5,z],205*u,57*u);
    o.put(body,[x,y,z],[0,0,-.07*k],u);
    const nose=[x-96*u,y+141*u,z];
    o.put(head,nose,[0,0,.05*step-.13*k],u);
    o.put(memo('jaw',()=>bar(152,26,63,shade,-76,-11)),nose,[0,0,jaw],u);
    for(const d of both){
      const h=x+u*(d*step*37+31);
      o.put(memo('leg',()=>join(bar(51,94,29,lacquer,0,46,0,[0,0,-.25]),bar(82,26,38,red,-21,10))),
        [h,5+35*max(0,step*d)*u,z+d*43*u],O,u);
    }
    o.flush();
  }
  function gear(o,p,r,a,d){
    o.put(memo('wheel',()=>join(cyl(76,12,navy,20),cyl(67,18,steel,18),cyl(56,21,mint,18),cyl(16,29,gold),
      ...seq(16,i=>bar(17,14,21,navy,76*sin(i*PI/8),0,76*cos(i*PI/8),[0,i*PI/8,0])),
      ...seq(6,i=>bar(6,26,54,fire,36*sin(i*PI/3),0,36*cos(i*PI/3),[0,i*PI/3,0])))),p,[PI/2,d*.22,a],r/80);
  }
  function paper(b,c,t){
    const pulse=beat(t),v=rise(t,144,149);
    const camera=shot(t,[[101,[45,132,-431],[0,124,146]],[106,[-211,218,-371],[0,238,413]],
      [111,[194,480,-313],[0,30,147]],[114,[-189,136,-481],[0,108,123]],
      [120,[-91,83,-359],[113,166,56]],[124,[119,127,-423],[-35,135,34]],
      [128,[0,121,-305],[-114,143,-57]],[133,[-348,133,-564],[0,148,80]],
      [139,[329,278,-586],[0,168,131]],[144,[0,201,-836],[0,172,93]],
      [151,[-163,273,-648],[0,186,79]],[157,[0,238,-534],[0,204,-48]],
      [164,[0,513,-418],[0,161,-2]]]);
    const o=stage(b,...camera);
    globe(o,[-316,424,660],121,0,t);
    globe(o,[428,391,605],77,1,t);
    landscape(o,t);
    if(t<114){
      const i=t<106?0:t<109?1:2;
      write(c,i,rise(t,...[[101,103.7],[106,108.45],[109,112]][i]));
      teacher(o,2,t,[-161,2,-58],-.63,.89,reach(1.63+.45*sin(6*t),.48*sin(4*t)));
    }
    if(t>=114&&t<117){
      student(o,t,0,[0,27,-185],O,1.38);o.flush();
      c.save();c.translate(0,183);c.rotate(-.08);
      box(c,-182,-87,364,148,'#fff8d7');
      text(c,'恐竜',0,15,73,colors[0]);text(c,'D I N O S A U R',0,47,18,'#163778');c.restore();
    }
    dinosaur(o,t);
    if(t>117&&t<124)teacher(o,2,t,[-134-68*rise(t,120,124),0,-56],-1.2,1,blend(poses.stand,poses.henshin,rise(t,118,120)));
    if(t>=124&&t<144){
      const tap=sin(PI*ramp(t,124.5,125)) + sin(PI*ramp(t,125.55,126.05));
      const hand=teacher(o,3,t,[-135,0,-74],-.71,.96,reach(1.95+.53*pulse-tap,.33));
      const end=add(hand,[62,39+50*pulse-78*tap-20*sin(6*t),0]);
      o.path([hand,end],'#1b1742',8);o.path([hand,end],ice,4);
      if(tap>.8)circle(o,end[0],end[1],end[2],12+69*(1-tap),sun,4);
      if(tap>.8)o.light(end,78,sun,tap);
      if(t>127){
        for(let i=-4;i<=4;i++){
          const x=i*60,y=84-i*i*2+207*rise(t,127,129)+pulse*29*cos(i);
          o.path([[x,88-i*i*2,61],[x,y,61]],'#fff8bb',2);
        }
        for(let i=0;i<5;i++){
          const pts=seq(66,j=>[-614+j*19,206+i*20+34*sin(j*.17-3*t),-90]);
          o.path(pts,'#3f2577',6);o.path(pts,'#fff8c2',3);
        }
        for(let j=0;j<13;j++){
          const q=o.P.proj([((t*170+99*j)%1200)-600,253+39*sin(t*4+j)+pulse*49,-105]);
          if(q)text(b,j%2?'♪':'♫',q[0],q[1],39+17*pulse,'#192755');
        }
      }
    }
    if(t>=144){
      teacher(o,4,t,[-194,2,-34],-.54,.97,reach(1.8+.4*cos(t*2),.34));
      const p=[0,206,-71],a=rise(t,144,151)*tau;
      for(const d of both){
        gear(o,[d*155,208,8],76*v,t*d,d);
        gear(o,[d*240,278,18],37*v,-t*d*2,d);
      }
      o.flush();
      const point=[143*sin(a),206+143*cos(a),-71];
      if(t<153){
        const pivot=add(mid(p,point,.5),[0,111,-18]);
        for(const j of [p,point]){o.path([pivot,j],'#192755',14);o.path([pivot,j],sun,7);}
        o.light(pivot,28,sun,.84);
      }
      circle(o,0,206,-71,143,'#146ca9',4,0,a);
      for(const d of both){
        o.path([[0,206,-85],[d*143,206,-85],[0,349,-85],[0,206,-85]],'#fff8e2',4);
        for(let j=0;j<15;j++)o.path([[d*j*10,206,-85],[d*j*10,210+(j%5?0:9),-85]],'#165aa5',3);
      }
    }
    for(const d of both){
      const bounce=windowAt(t,127,129,143,147);
      const p=mid([d*297,130+19*sin(t+d),55],[d*137,276+78*abs(sin(PI*t+d)),-125],bounce);
      const lock=rise(t,149,156),pos=mid(p,[d*83,225,-122],lock);
      shell(o,d,pos,[.1,t*(1-lock),d*.28*(1-lock)],1.33);
      o.light(pos,105,sun,windowAt(t,155,156,156.2,157));
    }
    o.flush();
    if(t>=158){
      const a=tau*rise(t,158,160);
      circle(o,0,209,-176,141,'#fd3634',9,.2,a);
      turnPage(o,[-368,11,-119],820,960,rise(t,160,164.85));o.flush();
      box(c,-1600,-1600,3200,3200,rgba('#fff9d7',rise(t,162.5,164.9)));
    }
  }

  // The very same lesson, seen from outside the book. Steer each shell to
  // its moving arm joint, including the joint rotation at the end of travel.
  const lap=[0,148,-138];
  function popSchool(o,t){
    book(o,lap,1.08,1);o.flush();
    const classroom=memo('miniature',()=>join(bar(178,4,123,pine),
      bar(177,51,3,paperWhite,0,24,58),bar(126,37,4,wood,0,24,55),bar(120,32,4,mint,0,24,52),
      ...five.map(i=>bar(58+21*cos(i),1.4,1,chalk,0,34-i*4,49)),
      ...both.flatMap(d=>[bar(4,16,126,oak,87*d,8,0),...seq(5,j=>bar(3,55,3,oak,d*87,26,57-j*29)),
        bar(4,6,124,wood,d*87,53,0)])));
    o.put(classroom,[0,156,-138]);o.flush();
    for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
      const p=[i*31,159,-152-j*24];
      if(!lite||t<185)student(o,t,(i+3+j)%5,p,O,.155);
      else o.put(memo('farDesk',()=>join(bar(16,11,10,oak,0,5),bar(6,8,6,ink,0,13,-7))),p);
    }
    o.flush();
    const u=rise(t,190,194);
    for(const d of both){
      o.put(memo('page'+d,()=>join(bar(83,1,112,paperWhite,d*42),...five.map(i=>bar(76,1.1,1,mint,d*42,0,i*16-35)))),
        [d*89,156,-138],[0,0,d*u*1.24]);
    }
    o.flush();
    for(const i of five){
      const p=[(i-2)*29,159,-113];
      if(!lite||t<186||t>189&&t<195)
        teacher(o,i,t,p,i===2?0:(2-i)*.43,.16,reach(1+1.7*u,.21));
      else {
        slab(o,8,24,6,mats.paint(colors[i]),p[0],171,p[2]);
        slab(o,5,6,6,skin,p[0],185,p[2]);
      }
    }
    o.flush();
  }
  function worksheet(c,t){
    const u=rise(t,207,211.2),y=760*(1-u),s=.21+.79*u;
    c.save();c.translate(427*sin(2*PI*u)*(1-u),y);c.rotate((1-u)*PI*2-.068);c.scale(s,s);
    box(c,-289,-345,611,745,'#26225141');box(c,-303,-355,606,735,'#fff9df');
    for(let j=-9;j<11;j++)box(c,-294,j*33,590,1.5,'#8ac5cd');
    box(c,-239,-340,2,707,'#ef7d6d');
    text(c,'MY GIANT ROBOT',0,-258,41,'#21386a','cursive');
    const pen=(ps,col,w)=>line(c,ps,col,w);
    for(const d of both){
      pen([[d*50,-104],[d*108,-160],[d*124,-105],[d*96,-99]],'#e63a32',32);
      pen([[d*121,-100],[d*162,-12],[d*183,-63]],'#535d75',27);
      pen([[d*43,32],[d*58,150],[d*101,154]],'#233672',38);
      pen([[0,-138],[d*62,-125],[d*71,27],[0,47]],'#1768b2',13);
      pen([[d*15,-165],[d*52,-203]],'#ed9633',12);
      disc(c,d*13,-171,6,'#26437d');
    }
    pen([[-32,-195],[31,-195],[29,-147],[-31,-145],[-32,-195]],'#293559',6);
    pen([[-53,-96],[2,-50],[53,-92]],'#f2bf29',18);
    five.forEach(i=>{
      const x=-161+76*i,h=233+12*sin(i*19);
      ring(c,x,h,15,colors[i],6);
      for(const d of both)pen([[x+d*27,h+14],[x,h+29],[x,h+55],[x+d*17,h+77]],colors[i],6);
    });
    const red='#e52a41',a=rise(t,211.2,213.2);
    let q=[124,46];
    c.save();c.translate(133,61);c.rotate(-.28);
    if(a>0)pen([[2,-23],[2,-23+69*min(1,a*4)]],red,10);
    for(let j=0;j<2;j++){
      const k=ramp(a,.24+j*.37,.61+j*.37);
      if(k)pen(seq(41,i=>[42+51*j+21*sin(i*k*tau/40),11-34*cos(i*k*tau/40)]),red,9);
    }
    for(let j=0;j<2;j++){
      const k=rise(t,213.2+j*.74,213.94+j*.74);
      if(k){
        const ps=seq(83,i=>[45+(108+9*j)*sin(i*tau*k/81),13-(73+7*j)*cos(i*tau*k/81)]);
        pen(ps,red,7);q=ps[82];
      }
    }
    if(t>=211.2&&t<215.25){
      if(a<1)q=a<.24?[2,-23+69*a*4]:[42+51*floor((a-.24)/.38)+21*sin((a-.24)/.38*tau),11-34*cos((a-.24)/.38*tau)];
      c.translate(q[0]+rise(t,214.72,215.25)*780,q[1]);c.rotate(.56);
      poly(c,[[0,0],[-13,-40],[13,-40]],'#484867');box(c,-14,-322,28,282,red);box(c,-13,-305,7,249,'#ffa493');
    }
    c.restore();c.restore();
  }
  function finale(b,c,t){
    const camera=shot(t,[[181,[0,186,-234],[0,260,-65]],[185,[-47,199,-381],[0,211,-52]],
      [190,[-223,225,-465],[0,165,-64]],[194,[-142,223,-446],[0,203,-94]],
      [198,[189,319,-227],[99,283,-24]],[200.5,[81,290,-150],[101,267,-16]],[202,[0,294,-226],[0,268,-21]],
      [206,[0,222,-399],[0,236,0]],[210,[157,220,-513],[0,219,-24]],[216,[283,327,-623],[0,152,0]]]);
    const impact=windowAt(t,202.4,202.48,202.51,203.1);
    camera[0][1]+=impact*4*sin(52*t);
    const o=stage(b,...camera);
    for(let i=-5;i<=5;i++){
      const s=1.37+.52*cos(i*2);
      o.put(peak(0),[i*422,-80,634+150*sin(i)],O,s);
    }
    slab(o,2900,11,2090,mats.matte("#418878"),0,-6,250);o.flush();
    for(let i=-7;i<=7;i++)slab(o,2000,1,3,fire,0,1,i*80);
    o.flush();
    o.shade([31,0,-36],211,172);o.shade([0,0,-72],138,96);
    // Chalk arcs mark the playground around the seated frame.
    for(const w of [228,236,379]){
      for(let j=0;j<60;j++){
        const h=j*tau/60;
        o.path([[w*sin(h),1,w*cos(h)-60],[w*sin(h+.105),1,w*cos(h+.105)-60]],'#fff5c8',2);
      }
    }
    for(let i=-7;i<=7;i++)for(const d of both){
      const x=d*(317+86*abs(sin(i))),z=i*89;
      o.put(memo('goal',()=>join(bar(8,82,8,steel,0,41),M.plate([[0,58],[0,98],[46,81]],3,tomato))),[x,0,z]);
    }
    o.flush();
    const lift=rise(t,181,186),u=rise(t,192,200),lock=rise(t,201,202.46);
    const pose={legL:[1.38,0,.85],legR:[1.38,0,-.85],shinL:[-2.28,0,-1.1],shinR:[-2.28,0,1.1],
      armR:[2.32-1.96*lift,0,-.69+.37*lift],foreR:[.36,0,0],armL:[.34,0,.32],foreL:[.46,0,0],
      head:[-.26+.26*u,.15*sin(t),0]};
    const J=robot(o,0,0,0,1,pose);
    if(lift<1){
      const hand=J.handR.at;
      o.put(memo('roof',()=>join(bar(216,9,164,navy),...seq(7,i=>bar(216,5,5,steel,0,6,i*23-69)))),
        add(hand,[91-lift*680,-9+lift*340,-36]),[0,0,lift*1.4]);
    }
    o.flush();
    popSchool(o,t);
    for(const d of both){
      const arm=J['arm'+side(d)],deploy=rise(t,190,194),p=mid([d*63,173,-128],[d*153,228,-127],deploy);
      const end=add(arm.at,[d*48,5,-6]);
      const pos=mid(mid(p,add(end,[41*d,96,-69]),u),end,u*u);
      const tip=mid(pos,arm.at,lock);
      if(t<202){
        const wheel=deploy*(1-rise(t,199,202));
        gear(o,[d*133,187,-120],33*wheel,d*t,d);
        const rail=seq(27,j=>{
          const h=j/26;
          return mid(mid([d*141,193,-120],add(end,[41*d,96,-69]),h),end,h*h);
        });
        if(wheel>.01)for(let j=-2;j<=2;j++)o.path(rail.map(q=>add(q,[j*3,0,0])),rgba(j?sun:ice,wheel),2);
      }
      if(t>199&&t<202.46)o.path([arm.at,tip],'#ffc749',11);
      shell(o,d,tip,lock>=1?arm.R:[.34*lock,d*tau*sin(PI*deploy),d*(.28+.04*lock+.65*sin(PI*u))],.21+.79*deploy);
      o.flush();
      o.light(tip,107,sun,windowAt(t,201.96,202.46,202.56,203.56));
      const q=o.P.proj(tip),f=rise(t,202.41,204.26);
      if(q&&f>0&&f<1)for(let i=0;i<38;i++){
        const k=i*2.4,r=(164+214*noise(i))*f;
        line(c,[[q[0]+r*sin(k),q[1]+r*cos(k)+96*f*f],[q[0]+r*1.23*sin(k),q[1]+r*1.23*cos(k)+96*f*f]],rgba(sun,1-f),4);
      }
    }
    confetti(c,t,202.4,211.5,88);
    if(t>207)worksheet(c,t);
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
    const key=sc.vector(root.SentaiKeys.renderKey('fiveman','after'),-120,-116,240,545);
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(key,0,0,1,0,0);
      sky(b,t,X,Y);
      if(t<60||t>=165&&t<181||t>=216)school(sc,b,c,t,key);
      else if(t<101)orbit(b,c,t);
      else if(t<165)paper(b,c,t);
      else finale(b,c,t);
      // The snapped chalk leaves a curved path that becomes the white lane.
      const arc=windowAt(t,78,79.95,80,81.1);
      if(arc>0){
        c.save();c.globalAlpha=arc;c.translate(0,340*rise(t,79,81));
        for(const d of both)for(let i=0;i<6;i++){
          const r=178+i*41;
          line(c,seq(54,j=>[d*r*sin(j*.06),r*cos(j*.06)]),i%2?'#ef684a':'#ffeca3',43);
        }
        disc(c,0,0,157,'#1767ab');ring(c,0,0,151,ice,6);
        for(let i=-1;i<=1;i++){
          c.beginPath();c.ellipse(0,0,29+53*abs(i),149,0,0,tau);c.strokeStyle=ice;c.lineWidth=3;c.stroke();
          line(c,[[-133,i*66],[133,i*66]],ice,3);
        }
        c.restore();
      }
      // Notebook tabs identify each change of teacher, even with no audio.
      const lessons=[[60,'SCIENCE'],[80,'P.E.'],[101,'JAPANESE'],[124,'MUSIC'],[144,'MATH']];
      lessons.forEach(([start,label],i)=>{
        const k=windowAt(t,start,start+.6,start+3,start+3.6);
        if(!k)return;
        c.save();c.translate(-X+171*k,Y-94);c.rotate(-.054);c.globalAlpha=k;
        box(c,-171,-41,311,79,'#fffbdd');box(c,-171,-41,78,79,colors[i]);
        text(c,i+1,-129,14,43,i===3?'#231c3b':'#ffffff');
        text(c,label,23,12,32,'#233152');c.restore();
      });
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(windowAt(t,0,1,223.8,225));
      kit.canvas.cover(t>1.1&&t<223.8);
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
  themes.fiveman={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
