// Carranger · A Very Serious Traffic Violation
// From the first parking sign to the last ticket. Centimetres on the street,
// miniature buildings for the giant unit. The camera always looks along +Z at rest.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,lerp,clamp,mix:tint,pageLayer,svgEl}=kit;
  const {tau,rise,noise,frac,space,rig,model:M,theatre,box,ring,line,poly,disc,glow,fade,pose,rgba}=kit.canvas;
  const {mats,block,plate,lathe,ball,tube,move,join,turn,vec,texture}=M;
  const {add,app,mul,mix:mid}=vec,{track,blend,cycle,poses}=rig;
  const {sin,cos,PI,min,max,abs,hypot,floor}=Math;
  const lite=kit.canvas.lightSet(),ACT2=66,ACT3=168,END=272;
  const zero=[0,0,0],both=[-1,1],five=[0,1,2,3,4],seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  const paint=['#ee243c','#165bea','#00a873','#ffbd13','#f04f99'],ink='#111833',cream='#fff1d0',lemon='#ffcc2d',mint='#64fff1';
  const tyre=mats.matte('#161927'),steel=mats.metal('#90a2b7'),chrome=mats.metal('#ecf6ff'),navy=mats.paint(ink);
  const glass=mats.paint('#224461'),yellow=mats.paint(lemon),white=mats.paint('#fffdf2'),red=mats.paint(paint[0]);
  const hot=mats.glow('#ff5137'),lamp=mats.glow('#fff8c1'),cool=mats.glow(mint),body=paint.map(h=>mats.paint(h));
  const saved=new Map(),memo=(id,make)=>{if(!saved.has(id))saved.set(id,make());return saved.get(id);};
  const at=(m,x=0,y=0,z=0,r=zero,s=1)=>move(m,{at:[x,y,z],turn:r,scale:s});
  const bar=(w,h,d,m,x,y,z,r)=>at(block(w,h,d,m,{bevel:0}),x,y,z,r);
  const pole=(a,b,r,m)=>tube([a,b],r,lite?4:7,m);
  const cyl=(r,h,m,n=lite?9:16)=>lathe([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],n,m,{hard:true});
  const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const during=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  const points=(x,y,z,w,h)=>[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]];
  const place=(p,s=1,yaw=0)=>({x:p[0],y:p[1],z:p[2],scale:s,yaw});
  const rot=(a,b)=>mul(turn(...a),turn(...b));
  function type(c,s,x,y,size,col,italic=false){
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font=(italic?'italic ':'')+'900 '+size+'px "Arial",sans-serif';c.fillText(s,x,y);
  }
  function check(c,x,y,w,h,n){
    const k=w/n;
    for(let j=0;j<2;j++)for(let i=0;i<n;i++)box(c,x+k*i,y+h*j/2,k+.6,h/2+.6,(i+j)%2?ink:cream);
  }
  function view(sc,b,c,t,eye,look,f=680,warm=0,lights=[]){
    const {X,Y}=sc,P=space.aim(eye,look,0,{f,near:3}),items=[];
    const L=M.lamps({sun:{dir:[-.63,.87,-.4],col:tint('#fff2da','#ffbb81',warm),power:1.1},
      amb:.5,sky:'#a1cdff',ground:'#7d7272',points:lights,haze:[tint('#aadaff','#ffa983',warm),1540,5400,.87]});
    const opts={beams:M.beams(L,eye),lean:{x0:-X-3,x1:X+3,y0:-Y-3,y1:Y+3,px:b.getTransform().a}};
    const seen=(p,r)=>{const [x,y,z]=P.view(p);return z+r>4&&abs(x)<r+(z+r)*X/f&&abs(y)<r+(z+r)*Y/f;};
    function put(m,p=zero,r=zero,s=1,wear=null){
      if(s<.001)return;
      const pl={at:p,scale:s,R:r.length===9?r:turn(...r)};
      for(const face of M.faces(b,P,m,pl,null,wear?{...opts,look:wear}:opts))items.push(face);
    }
    function sprite(p,fn,offset=0){
      const q=P.proj(p);
      if(q)items.push({d:q[2]-offset,draw:()=>fn(q[0],q[1],f/q[2])});
    }
    function sign(pic,p,w,h){
      sprite(p,()=>M.pin(b,P,points(...p,w,h),pic,{nu:4,nv:4}),2);
    }
    function floorShape(pts,col){
      const q=space.clipNear(pts.map(P.view),P.near);
      if(q.length>2)poly(b,q.map(P.screen),col);
    }
    function road(x,z,w,d,col){
      floorShape([[x-w/2,0,z-d/2],[x+w/2,0,z-d/2],[x+w/2,0,z+d/2],[x-w/2,0,z+d/2]],col);
    }
    function shade(p,w,d=w){
      const [x,,z]=p;
      floorShape(seq(16,j=>[x+w*(.23+cos(j*PI/8)),0,z+d*(.11+sin(j*PI/8))]),'#12112d64');
      floorShape(seq(12,j=>[x+w*.77*cos(j*PI/6),0,z+d*.73*sin(j*PI/6)]),'#15102c47');
    }
    function flash(p,r,hue,k=1){
      if(k>0)sprite(p,(x,y,s)=>glow(b,x,y,min(s*r,1300),hue,k),r*.19);
    }
    // Practical charges behind the performers. The smoke expands and
    // drifts after the sparks fall. No whole-screen flash.
    function boom(p,age,r,col){
      if(age<0||age>=3.6)return;
      const u=rise(age,0,.49),v=1-rise(age,.77,3.6);
      sprite(p,(x,y,k)=>{
        const size=k*r*u;
        glow(b,x,y-size*.46,size*1.36,col,.86*v);
        for(let j=0;j<(lite?18:33);j++){
          const a=noise(j+3),w=size*(.13+.32*a);
          const xx=x+(noise(j+57)-.5)*size*(1+age*.32)+age*size*.1;
          const yy=y-size*(.13+a*(1+age*.43));
          const g=b.createRadialGradient(xx,yy,0,xx,yy,max(1,w));
          g.addColorStop(0,rgba(tint(cream,col,rise(age,.1,.9)),v));
          g.addColorStop(.65,rgba(col,.84*v));g.addColorStop(1,rgba(col,0));disc(b,xx,yy,w,g);
        }
        for(let j=0;j<60;j++){
          const dx=(noise(j+12)-.5)*size*2,dy=-size*(.4+noise(j))*1.8;
          const x1=x+dx*age,y1=y+dy*age+age*age*size;
          if(y1<y)line(b,[[x1,y1],[x1-dx*.06,y1-(dy+2*age*size)*.06]],rgba(cream,v),2.5);
        }
      });
    }
    return {sc,X,Y,b,c,t,P,L,opts,items,put,sprite,seen,sign,shade,road,flash,boom,floorShape,finish:()=>M.paint(items)};
  }

  // Storefronts are drawn once at sign-painter scale and pinned to the
  // actual buildings. The same corner is seen again from the robot's ankle.
  const names=['KUMA MART','PIT 96','SUN VIDEO','LUNA CAFÉ','HI-FI','RAMEN','AUTO CLUB'];
  function shop(i){
    return memo('shop'+i,()=>texture(480,660,g=>{
      const color=[paint[2],paint[0],paint[1],'#b84161','#7132b1','#e34417','#117686'][i];
      box(g,0,0,480,660,fade(g,0,0,0,660,'#fff2ce','#d6bfa8','#897878'));
      for(let y=0;y<660;y+=17)box(g,0,y,480,1,'#35213426');
      for(let j=0;j<6;j++){
        const x=22+j%3*151,y=26+floor(j/3)*117;
        box(g,x-4,y-4,139,97,'#eee6d9');box(g,x,y,131,89,fade(g,x,y,x+121,y+81,'#173457','#668da5'));
        for(let k=1;k<4;k++)box(g,x+32*k,y,3,89,'#c0c6cc');
        box(g,x-6,y+86,143,12,ink);
        if(j%2)box(g,x+6,y+7,52,51,'#ffd69d99');
      }
      box(g,0,255,480,104,color);type(g,names[i],240,307,66,'white',true);
      box(g,0,353,480,16,lemon);box(g,0,372,480,288,ink);
      for(let j=0;j<5;j++){
        const x=9+j*94;
        box(g,x,387,84,257,fade(g,x,400,x,644,'#8ad7ef','#223352','#191638'));
        box(g,x+6,396,72,6,cream);
        for(let k=0;k<3;k++){
          box(g,x+6,470+43*k,71,37,paint[(j+k+i)%5]);box(g,x+12,477+k*43,41,5,cream);
          box(g,x+14,487+k*43,29,4,cream);
        }
        if(j===2){box(g,x,395,84,249,'#153554');box(g,x+11,434,62,67,cream);type(g,'OPEN',x+42,469,18,color);}
      }
      for(let k=0;k<14;k++)box(g,k*35,371,35,37,k%2?color:cream);
    }));
  }
  function machine(){
    return memo('soda',()=>texture(144,276,g=>{
      box(g,0,0,144,276,'#bf182b');box(g,8,9,128,139,cream);
      for(let j=0;j<21;j++){
        const x=12+17.5*(j%7),y=17+45*floor(j/7);
        box(g,x,y,11,26,paint[(j*2)%5]);box(g,x,y+6,11,5,cream);
        disc(g,x+5,y+31,3,ink);
      }
      type(g,'SODA',55,184,28,'white',true);box(g,107,159,28,40,ink);
      box(g,22,229,100,27,ink);box(g,28,230,85,5,'#788795');
    }));
  }
  function district(o,s=1,sunset=0){
    const {b,X,Y,P,put,seen,road,floorShape}=o,h=P.horizon;
    box(b,-X,-Y,2*X,2*Y,fade(b,0,min(-Y,h-650),0,h,tint('#107bd9','#8a4188',sunset),tint('#abe4ff','#ff9b60',sunset),'#ffebc7'));
    if(sunset){glow(b,X*.45,h-240,422,lemon,.94);disc(b,X*.45,h-240,100,cream);}
    for(let i=0;i<55;i++){
      const x=(noise(i)*2-1)*X,y=h-48-183*noise(i+29);
      box(b,x,y,54+i%5*21,h-y+32,rgba(sunset?'#652e60':'#457da5',.42));
      for(let j=0;j<4;j++)box(b,x+8,y+j*21+9,22,5,'#fff3b851');
    }
    box(b,-X,h,2*X,2*Y+abs(h),fade(b,0,h,0,max(h+551,Y),'#93939f','#4e5060','#313849'));
    for(let i=-19;i<=19;i++){
      road(i*260,184,129,8,'#f6e8c3');road(i*260,-184,129,8,'#f6e8c3');
    }
    for(let i=-6;i<=6;i++)road(i*53,0,31,698,'#f8f0db');
    for(const d of both)road(0,d*344,12000,7,'#ffce52');
    const z=s<1?884:550;
    road(0,z-94,13000,192,'#afa09a');
    for(let i=-18;i<=18;i++){
      const x=i*473*s,j=(i+21)%7;
      if(!seen([x,317*s,z],512*s))continue;
      const height=660+157*(i*i%4);
      put(memo('store'+height,()=>join(bar(469,height,330,white,0,height/2,171),
        ...(height>660?seq(5,j=>bar(74,96,14,glass,j*88-176,734,-3)):[]),bar(478,18,352,navy,0,height,171),bar(134,71,104,steel,103,height+41,154),bar(120,41,6,glass,103,height+42,98),
        bar(469,21,71,navy,0,264,-24))),[x,0,z],zero,s);
      o.sign(shop(j),[x,330*s,z-4*s],464*s,660*s);
      if(i%2===0)put(memo('pole',()=>join(bar(12,676,12,tyre,0,338),bar(106,8,9,steel,0,577),
        bar(14,59,12,steel,0,474,-39),bar(59,13,97,chrome,0,497,-41))),[x-189*s,0,z-99*s],zero,s);
    }
    for(let j=0;j<3;j++){
      const path=seq(54,k=>P.proj([(k-27)*157.67*s-189*s,(572+22*j-41*abs(sin(k*PI/6)))*s,z-99*s]));
      for(let k=1;k<path.length;k++)if(path[k]&&path[k-1])line(b,[path[k-1],path[k]],ink,2);
    }
    if(s===1){
      put(memo('vendor',()=>block(117,209,74,red)),[277,104,447]);
      o.sign(machine(),[277,104,408],110,202);
      for(const x of [-870,483,719,1210]){
        floorShape([[x,0,371],[x+211,0,371],[x+325,0,484],[x,0,484]],'#20143677');
        put(memo('planter',()=>join(bar(127,51,61,white,0,25),...seq(3,k=>at(ball(39,body[2],6,4),k*39-40,62,0)))),[x,0,409]);
      }
    }
    if(o.t>=66&&o.t<143){
      o.finish();o.items.length=0;
      box(b,-X,-Y,2*X,2*Y,rgba(ink,.45));
    }
  }

  // Original pit crew in padded boiler suits and lift-up welding visors.
  // The three riders have bug eyes, antennae and different paint jobs.
  const crew=[1,2,0,3,4];
  function costume(i){
    return memo('cast'+i,()=>{
      const rider=i>=5&&i<8,official=i===8,local=i===9;
      const hue=rider?['#8842af','#b4315b','#30988f'][i-5]:official?'#22416d':local?'#cb873f':paint[i];
      const color=mats.paint(hue);
      const extra=official||local?{}:rider?{
        head:join(at(ball(16,color,10,6),0,13,0),
          ...both.flatMap(d=>[at(ball(7,lamp,7,5),d*7,15,-13,zero,[.87,1.16,.72]),
            pole([d*6,22,0],[d*(14+i),40,1],1.7,steel),at(ball(3.6,hot,6,4),d*(14+i),40,1)]),
          bar(16,4,4,tyre,0,4,-15)),
        chest:join(...both.map(d=>at(block(17,12,20,navy),d*20,41,0,[0,0,.42*d])))}
        :{head:join(at(ball(15,color,10,7),0,12,0),at(block(30,15,15,tyre),0,14,-8),
          at(block(27,9,7,glass),0,14,-14),bar(17,1.8,1,cool,-3,16,-18),bar(15,6,9,chrome,0,4,-12),
          ...both.map(d=>at(cyl(6,4,chrome),d*15,13,0,[0,0,PI/2]))),
          chest:join(bar(36,9,22,white,0,30),...seq(6,k=>bar(5,4,2,tyre,k*5-13,28+4*(k%2),-12)))};
      const actor=M.figure('person',{add:extra,drop:local||official?[]:['face','cap']});
      const look={};
      for(const [k,col] of Object.entries({...actor.look,jacket:hue,trousers:official||rider||local?ink:hue,
        lapel:hue,shirt:cream,tie:ink,cap:official?ink:lemon,shoe:ink,suit:hue}))
        look[k]=mats.paint(col||hue);
      return {actor,look};
    });
  }
  function person(o,i,p,stance=poses.stand,yaw=0,s=1){
    const {actor,look}=costume(i),spot=place(p,s,yaw);
    const J=actor.solve(spot,stance);
    if(o.seen(add(p,[0,94*s,0]),152*s)){
      const fine=!lite&&o.P.view(p)[2]<495*s?1:0;
      for(const a of actor.parts(spot,stance,fine))o.put(a.M,a.j.a,a.j.WY,a.j.s,look);
      o.shade(p,49*s,24*s);
    }
    return J;
  }
  function wheel(simple){
    return memo('tyre'+simple,()=>join(cyl(36,26,tyre,simple?9:16),cyl(23,28,chrome,simple?8:14),
      cyl(17,29,navy,9),cyl(7,32,yellow,6),...(simple?[]:seq(5,k=>bar(4,31,31,steel,0,0,0,[0,k*PI/5,0])))));
  }
  const motor=i=>memo('car'+i,()=>{
    const m=body[i]||chrome;
    return join(at(block(163,53,312,m,{bevel:13}),0,56,0),at(block(149,35,176,glass,{bevel:12}),0,96,19),
      at(block(144,12,166,m),0,117,23),bar(159,13,22,tyre,0,40,-151),
      bar(71,27,8,navy,0,58,-157),bar(49,13,5,white,0,41,-165),bar(21,3,77,white,0,83,-112),
      bar(145,13,34,glass,0,92,-74,[.6,0,0]),bar(148,8,13,hot,0,61,154),
      ...both.flatMap(d=>[bar(32,16,9,lamp,57*d,65,-153),bar(12,11,22,m,85*d,89,-47),
        bar(6,44,8,m,73*d,99,23),bar(6,13,111,white,d*81,62,0),
        ...seq(5,k=>bar(4,6,10,navy,d*85,59+6*(k%2),k*10-29))]));
  });
  // Wheels use their own pivots, including while the chassis folds.
  function car(o,i,p,rotation=zero,s=1,spin=0,cheap=false,fold=0){
    const R=turn(...rotation),local=(v)=>add(p,app(R,v),s);
    const base=cheap?memo('taxi'+i,()=>join(bar(161,54,319,body[i]||white,0,54),
      bar(137,52,153,glass,0,96),bar(142,9,163,white,0,121),bar(134,13,4,hot,0,49,161))):motor(i);
    o.shade(p,161*s,149*s);
    o.put(base,p,R,s);
    for(const d of both)for(const e of both){
      const w=local([d*(76+fold*41),36+fold*44,e*99]);
      o.put(wheel(cheap||lite),w,mul(R,turn(spin,0,d*PI/2-fold*.9)),s);
      if(fold>.01)o.put(pole(local([d*45,44,e*99]),w,8*s,steel));
    }
  }
  function cycleBike(o,p,a,i,pedal=false){
    const q=turn(0,a,0),loc=v=>add(p,app(q,v)),m=pedal?yellow:body[i-5];
    for(const d of both){
      const wheelAt=loc([0,34,63*d]);
      if(pedal){
        o.put(memo('bikeWheel',()=>join(lathe([[29,-2],[34,-2],[34,2],[29,2],[29,-2]],18,tyre),
          ...seq(5,j=>bar(1,2,62,steel,0,0,0,[0,j*PI/5,0])))),wheelAt,[o.t*9,0,PI/2]);
      }else o.put(wheel(false),wheelAt,mul(q,turn(o.t*8,0,PI/2)));
      o.put(pole(wheelAt,loc([0,78,d*26]),pedal?3:8,m));
    }
    o.put(pole(loc([0,75,32]),loc([0,80,-56]),pedal?4:14,m));
    o.put(pole(loc([0,36,-63]),loc([0,115,-48]),4,steel));
    o.put(pole(loc([-29,115,-48]),loc([29,115,-48]),3,tyre));
    if(!pedal)o.put(memo('bikeLamp',()=>ball(14,lamp)),loc([0,95,-69]));
    const pump=pedal?.5*sin(o.t*7):0;
    person(o,i,loc([0,-14,11]),{chest:[.27,0,0],armL:[.96,0,.17],armR:[.96,0,-.17],
      foreL:[.43,0,0],foreR:[.43,0,0],legL:[1.16+pump,0,.33],legR:[1.16-pump,0,-.33],
      shinL:[-1.22,0,0],shinR:[-1.22,0,0]},a);
  }
  function noParking(o,p){
    o.put(memo('post',()=>join(bar(9,253,9,steel,0,126),
      at(cyl(58,9,red,26),0,239,0,[PI/2,0,0]),at(cyl(48,11,navy,26),0,239,0,[PI/2,0,0]),
      bar(13,109,6,red,0,239,-8,[0,0,.77]))),p);
    o.sign(memo('no',()=>texture(384,92,g=>{box(g,0,0,384,92,cream);type(g,'NO PARKING',192,47,53,ink);})),add(p,[0,148,-6]),135,33);
  }
  const slip=()=>memo('slip',()=>texture(246,318,g=>{
    box(g,0,0,246,318,'#ffdb47');box(g,9,9,228,300,'#fa6942');box(g,14,14,218,290,'#ffdf56');
    check(g,17,21,212,22,19);type(g,'PARKING',123,76,39,ink);type(g,'TICKET',123,117,43,ink);
    for(let j=0;j<6;j++)box(g,33,155+j*15,177-13*(j%3),4,ink);
    type(g,'No.  0096',120,270,25,ink);
  }));
  function ticket(o,p,s,tilt=0){
    const w=34*s;
    o.sprite(p,()=>M.pin(o.b,o.P,points(0,0,0,w,1.3*w).map(v=>add(p,app(turn(0,0,tilt),v))),slip()),w*.65);
  }
  // The parking offence gets a feature-film entrance.
  function offence(sc,b,c,t){
    const swoop=rise(t,0,9);
    const eye=mid([677,496,-1324],[-261,98,-799],swoop);
    const o=view(sc,b,c,t,eye,[0,186+157*sin(PI*swoop),0],690);
    district(o);
    const saucer=memo('ship',()=>join(lathe([[0,0],[263,27],[310,54],[218,81],[124,101],[0,131]],22,steel),
      at(cyl(288,9,navy,24),0,58,0),at(ball(92,glass),0,78,0),
      ...seq(24,j=>bar(28,14,27,j%2?hot:cool,289*sin(tau*j/24),51,289*cos(tau*j/24),[0,tau*j/24,0]))));
    for(const d of [-1,0,1]){
      const p=[d*462+182*sin(t*.43),1274-746*swoop-32*cos(t),129+126*d];
      o.put(saucer,p,[.19,t*.56,d*.23],.8);
      o.flash(add(p,[0,-33,0]),216,mint);
      if(t>=6){
        const u=rise(t,6+d,12+d),x=lerp(d*457+381*sin(t+d),d*184-221,rise(t,9,12));
        const pos=[x,408*(1-u)+124*sin(PI*u),lerp(77,94*d,u)];
        cycleBike(o,pos,-PI/2+2.1*(1-u)*sin(t*1.5+d),6+d);
        if(u<1)o.flash(add(pos,[0,-48,0]),80,lemon);
      }
    }
    noParking(o,[0,0,-115]);o.finish();
  }
  function garage(sc,b,c,t,key){
    const launch=rise(t,44,50);
    const eye=t>=33&&t<36?[152,66,-318]:[451*cos(t*.38),188+117*sin(t*.91)+312*rise(t,43,47),-1081+381*rise(t,32,40)-1850*launch];
    const o=view(sc,b,c,t,eye,[0,116,-1987*launch],680,0,[{at:[0,323,-41],power:2,col:t<36?'#ff321b':mint}]);
    const {X,Y,put}=o;
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#09112d','#1f3852','#69738d'));
    for(let j=-9;j<=9;j++){
      o.road(j*221,0,209,2164,'#546782');
      o.road(j*221+99,0,5,1937,lemon);
    }
    for(let j=-6;j<=6;j++){
      put(memo('bay',()=>join(bar(221,567,14,glass,0,238,494),
        bar(23,537,57,red,0,241,415),bar(26,66,66,yellow,0,34,413),bar(51,9,441,lamp,0,426,152),
        ...seq(9,k=>bar(197,9,14,steel,94,45*k,469)))),[j*221,0,0]);
    }
    const alarm=1-rise(t,43,46);
    o.sign(memo('alarm',()=>texture(624,115,g=>{
      box(g,0,0,624,115,ink);check(g,0,0,624,16,39);type(g,'PIT  96   /   DISPATCH',312,67,50,cream,true);
    })),[0,316,371],558,101);
    for(const d of both)o.flash([d*321,334,353],155,paint[0],alarm*(.67+.27*sin(5*t)));
    for(const j of five){
      const i=crew[j],x=(j-2)*213;
      const lift=rise(t,31+j*.42,35+j*.42),z=301-318*lift-1987*launch;
      const p=[x,19+97*sin(PI*lift),z];
      put(memo('lift',()=>join(bar(195,26,390,tyre),bar(179,5,373,steel,0,14))),[x,p[1]-17,z+1987*launch]);
      car(o,i,p,zero,1,t*launch*4);
      const clean=during(t,35,37,40,42);
      const tip=[x,p[1]+196-69*clean,61+117*sin(t*2.51+j)];
      put(pole([x,461,390],tip,9,steel));
      put(memo('polish',()=>join(cyl(53,24,navy),at(cyl(54,13,white),0,-12))),tip,[0,8*t,0]);
      o.boom([x,41,226],t-43.7-j*.14,357,paint[i]);
    }
    o.finish();
    const a=rise(t,36,39),spin=rise(t,41,43),v=1-rise(t,43,44.7);
    if(a*v){
      const y=-52-823*(1-a);
      b.save();b.globalAlpha=v;
      disc(b,0,111,126,ink);ring(b,0,111,102,lemon,9);ring(b,0,111,87,cream,4);
      check(b,-64,97,128,28,10);b.restore();
      sc.place(key,124*sin(spin*PI/2),y+163-124*cos(spin*PI/2),.87,spin*PI/2,v,.23*sin(PI*spin));
    }
  }
  // Surveillance footage is the incident itself, replayed on three
  // increasingly tight feeds. Each camera stops on the same tyre.
  function evidence(sc,b,c,t){
    const replay=t>=22, shot=replay?floor((t-22)/1.25):0;
    const close=shot===2||(!replay&&t<16);
    const u=replay?1:rise(t,12,15.2),zoom=rise(t,16,18.1);
    const eye=close?[54,24,-97+27*u]:shot===1?[338,241,-315]:mid([44,177,-641],[0,215,-326],zoom);
    const o=view(sc,b,c,t,eye,close?[49,31,0]:mid([0,125,61],[0,194,-115],zoom),625);
    district(o);
    o.road(35,0,7,770,lemon);
    for(const d of [-1,0,1]){
      const x=184*d-221*(1-u);
      o.shade([x,0,d*94],109,27);
      cycleBike(o,[x,0,d*94],-PI/2,6+d);
    }
    if(!close)noParking(o,[0,0,-115]);
    o.finish();
    if(!replay)return;
    const {X,Y}=o;
    box(c,-X,-Y,X*2,Y*2,'#071b39aa');
    box(c,-431,-299,862,598,'#79eaff27');
    for(let i=-300;i<300;i+=7)box(c,-431,i,862,2,'#00173162');
    for(const d of both)for(const e of both)
      line(c,[[d*360,e*300],[d*431,e*300],[d*431,e*236]],mint,6);
    type(c,'CAM 0'+(shot+1)+'    /    SECTOR 96',0,-366,46,cream);
    ring(c,0,0,144,paint[0],8);
    for(const d of both)line(c,[[d*102,0],[d*203,0]],paint[0],6);
    box(c,-416,334,832,111,'#b20c24');type(c,'PARKING VIOLATION',0,392,64,'white',true);
  }
  const wrench=()=>memo('tool',()=>join(bar(6,45,4,chrome),at(cyl(7,5,steel),0,-21,0,front),
    bar(18,6,5,steel,0,22),...both.map(d=>bar(5,12,5,chrome,d*7,29,0))));
  function emergency(sc,b,c,t){
    const bell=t<22,drop=t>=28&&t<29.6,slam=t>=29.6;
    const shock=rise(t,26,26.5),down=rise(t,30.12,30.35);
    const recoil=sin((t-30.35)*47)*during(t,30.34,30.38,30.4,30.74);
    const eye=bell?[55,168,-152+47*rise(t,19,22)]:drop?[7,16,-115]:
      slam?[19,129+5*recoil,-120]:[75-64*shock,139,-201+116*shock];
    const o=view(sc,b,c,t,eye,bell?[0,177,0]:drop?[0,29,0]:slam?[0,129,-22]:[0,151+9*shock,0],626,0,
      [{at:[-52,178,-61],power:2,reach:400,col:'#ff2612'}]);
    const {X,Y}=o;
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,ink,'#7c0b1c',ink));
    for(let j=-4;j<=4;j++){
      const x=128*j;
      o.put(memo('shutter',()=>join(bar(123,347,13,glass),bar(9,360,26,tyre,63,0),
        ...seq(12,k=>bar(119,5,8,steel,0,159-28*k,-8)),bar(92,12,9,hot,0,123,-11))),[x,153+130*(1-rise(t,19,21)),153]);
      o.road(x,0,123,680,'#403b4f');
    }
    if(bell){
      o.put(memo('siren',()=>join(at(cyl(48,18,tyre),0,141),at(cyl(44,6,chrome),0,152),
        at(cyl(38,43,red),0,177),at(ball(38,red),0,198,0,zero,[1,.42,1]),
        ...seq(12,j=>bar(11,12,4,yellow,47*sin(j*PI/6),141,47*cos(j*PI/6),[0,j*PI/6,.34])))));
      const a=t*5;
      o.put(memo('reflector',()=>bar(28,35,7,lamp,0,177,-38)),zero,[0,a,0]);
      o.flash([-41*sin(a),177,-41*cos(a)],124,'#ff300a',.64+.32*cos(a));
    }else if(drop){
      const q=rise(t,28,28.78),bounce=seg(t,28.78,29.5);
      o.put(wrench(),[0,95*(1-q)+5+13*abs(sin(bounce*tau))*(1-bounce),0],[0,0,PI/2+PI*(1-q)+.26*sin(tau*bounce)]);
      o.shade(zero,42,13);
    }else if(slam){
      o.put(memo('desk',()=>join(bar(181,11,54,navy,0,103,-50),bar(183,4,54,steel,0,110,-50),
        ...seq(11,j=>bar(8,3,8,j===5?hot:glass,j*11-55,113,-64)))));
      person(o,0,zero,{chest:[.06+.32*down,0,0],head:[-.23+.6*down,0,0],
        armL:[1.51-1.33*down,0,.33],armR:[1.51-1.33*down,0,-.33],foreL:[.93,0,0],foreR:[.93,0,0]});
      for(const d of both)o.flash([d*32,114,-49],47,lemon,.78*down*(1-rise(t,30.36,30.67)));
    }else{
      for(const j of five){
        const k=j-2,a=rise(t,25.75+abs(k)*.17,26.53+abs(k)*.17);
        const J=person(o,crew[j],[k*65,0,abs(k)*23],{head:[.66-.84*a,.6*(1-a),.09*a],
          chest:[.21*(1-a),0,0],armR:[.61*(1-a),0,-.18],foreR:[1.15*(1-a),0,0]},.13*k);
        if(!k)o.put(wrench(),J.handR.z,[0,0,-.61]);
      }
    }
    o.finish();
    glow(c,-X,0,1.62*X,'#ff1317',.42+.19*sin(5*t));
    if(bell){box(c,-390,284,780,118,'#820010');type(c,'RED ALERT',0,345,92,cream,true);}
  }
  // Two entirely independent instruments. One races, one never moves.
  function clockFace(c,t,y){
    const n=Math.ceil(max(0,65-t)*100);
    const digits=String(floor(n/100)).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
    box(c,-206,y-64,412,128,ink);box(c,-198,y-56,396,112,'#430d1a');
    [...digits].forEach((v,i)=>type(c,v,(i-2)*70,y,91,'#ff6649'));
  }
  function jam(sc,b,c,t,shell){
    const {X,Y}=sc;
    if(t<52||t>=62){
      const u=rise(t,62,66);
      const o=view(sc,b,c,t,t<53?[0,214,-656]:[687,497+1021*u,-721-453*u],
        t<53?[0,96,-117]:[266,44,-93],632);
      district(o);
      if(t<53)signal(o,false);
      for(let j=-6;j<9;j++)for(const d of [-1,0,1]){
        // A space opens. The crew yield it to a commuter.
        const hero=d===-1&&j>=0&&j<=5;
        if(d===-1&&j===1)continue;
        const merge=d===0&&j===1?rise(t,62,65):0;
        const p=[j*377+46*sin(PI*merge),0,(d-merge)*199];
        if(!o.seen(p,239))continue;
        car(o,hero?crew[j>1?j-1:j]:5,p,[0,PI/2-.28*sin(PI*merge),0],1,0,!hero);
        if(hero&&j===3)mount(sc,shell,o,add(p,[0,153,0]),624);
      }
      o.finish();
    }else if(t>=52&&t<53||t>=60&&t<61){
      const o=view(sc,b,c,t,[0,270,-64],[0,288,89],648);
      district(o);signal(o,false);o.finish();
    }else if(t<55||t>=61){
      box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#140e22','#38445a',ink));
      for(const r of [365,351,331])disc(b,0,0,r,r===351?'#8291a3':ink);
      for(let j=0;j<=50;j++){
        const a=-2.23+4.46*j/50;
        const p=r=>[sin(a)*r,-cos(a)*r];
        line(b,[p(311),p(j%5?294:275)],j>39?paint[0]:cream,6);
        if(!(j%5))type(b,String(j*4),...p(225),42,cream);
      }
      line(b,[[0,0],[-221,171]],paint[0],14);disc(b,0,0,34,'#77869c');
      type(b,'km/h',0,95,41,cream);type(b,'0',0,207,109,lemon);
    }else{
      const o=view(sc,b,c,t,[6,165,-65+14*rise(t,56,60)],[0,162,0],662);
      box(b,-X,-Y,2*X,2*Y,ink);
      const nod=sin(PI*rise(t,57.5,58.8));
      person(o,0,zero,{head:[.22*nod,.42*sin(PI*rise(t,56,59)),0],armL:[1,0,.25],armR:[1,0,-.25]});
      o.finish();
      // The driver waits with both hands on the wheel.
      ring(c,0,669,478,ink,92);ring(c,0,669,471,'#41516b',13);
      for(const d of both){
        disc(c,d*362,349,86,'#94112e');disc(c,d*365,332,80,paint[0]);
        for(let j=0;j<3;j++)line(c,[[d*324,304+j*29],[d*427,329+j*29]],'#9e182f',7);
      }
      glow(c,-X,-300,669,paint[0],.42);
    }
    clockFace(c,t,417);
  }
  // Roll call gets exactly five slots, including the cutaways. The fifth
  // rider reaction is deliberately longer than the last pose.
  const stunts=['point','henshin','leap','victory','roar'];
  function impatient(o,j,u){
    const a=rise(u,0,.7);
    if(j===0||j===3){
      const J=person(o,5,[0,0,0],{...poses.stand,head:[.41*a,0,0],armL:[.5,0,.62],foreL:[.77,0,-1.83]});
      const h=J.handL.a;
      o.put(memo('watch',()=>join(at(cyl(10,7,yellow),0,0,0,[PI/2,0,0]),
        bar(2,7,2,tyre,0,3,-4),bar(6,2,2,tyre,2,0,-4))),add(h,[0,4,-7]));
    }else if(j===1){
      const J=person(o,6,[174,0,377],track([[0,'point'],[.52,'kneel'],[1.36,'stand']],u),-1.1);
      o.put(memo('drink',()=>join(cyl(6,17,red),cyl(5,18,steel),cyl(6.3,5,cream))),mid([277,36,394],J.handL.z,a));
    }else{
      const rest={...poses.stand,root:[0,-72,0],legL:[1.55,0,.3],legR:[1.42,0,-.47],armL:[-.51,0,.25],armR:[-.56,0,-.37]};
      person(o,7,[0,0,0],rig.idle(rest,o.t));
      if(j===4)person(o,6,[-83,0,57],rig.idle('stand',o.t));
    }
  }
  function investigate(sc,b,c,t){
    const measure=t<71.8,u=rise(t,69.4,71),v=rise(t,71.8,73.74);
    const o=view(sc,b,c,t,measure?[58,18,-117+43*u]:[131,133,-221+119*v],
      measure?[44,16,-20]:[101,117,0],632);
    district(o);
    cycleBike(o,zero,-PI/2,6);
    o.road(35,0,7,770,lemon);
    const J=person(o,1,[117,0,-34],{...poses.kneel,head:[.63-.51*v,.56*sin(v*tau),0],chest:[.33,0,0]},.73);
    const a=[93-58*u,7,-42];
    o.put(memo('rule',()=>join(bar(63,5,10,yellow),...seq(16,j=>bar(1,j%4?2:5,1,ink,4*j-30,1,-6)))),add(a,[31,0,0]));
    o.put(memo('tape',()=>join(at(block(17,16,14,tyre)),at(cyl(6,3,yellow),0,0,-7,front))),add(a,[64,4,0]));
    o.put(pole(J.handL.z,add(a,[64,7,0]),3,steel));
    o.put(memo('marker',()=>bar(20,23,10,yellow)),[19,12,-29]);
    o.sign(memo('number',()=>texture(96,96,g=>{box(g,0,0,96,96,lemon);type(g,'1',48,49,82,ink);})),[19,13,-35],18,19);
    o.finish();
  }
  function freezeCut(sc,b,c,t){
    const light=t<114.65||t>=120.15;
    const o=view(sc,b,c,t,light?[0,270,-64]:[88,158,-93],light?[0,288,89]:[88,158,0],648);
    district(o);
    if(light)signal(o,t>=121);
    else{
      const flinch=rise(t,114.65,115.37);
      person(o,5,[104,0,0],{head:[-.11,.24,0],chest:[-.22*flinch,0,0],
        armR:[.63,0,-.32],foreR:[1.3,0,0]},1.05);
      person(o,0,[-51,28,0],kickPose,-1.49);
    }
    o.finish();
  }
  const kickPose={...poses.leap,legL:[1.85,0,.03],shinL:[0,0,0],armL:[-.61,0,.9],head:[.33,0,0]};
  function roll(sc,b,c,t){
    if(t>=69.25&&t<74)return investigate(sc,b,c,t);
    if(t<74){
      const o=view(sc,b,c,t,[56,89,-579],[0,103,0]);
      district(o);
      for(let j=0;j<5;j++){
        const a=rise(t,66+j*.12,68.4+j*.13);
        person(o,crew[j],[-1040*(1-a)+(j-2)*121,0,abs(j-2)*83],blend(cycle('run',t*2.1),poses.ready,a**6),-1.43*(1-a));
      }
      o.finish();return;
    }
    if(t<99){
      const j=floor((t-74)/5),u=t-74-j*5,i=crew[j];
      if(u>=3.4){
        const soda=j===1,y=j===0||j===3?132:75;
        const o=view(sc,b,c,t,soda?[166,117,109]:[-64,y,-183],soda?[214,92,367]:[0,y,0],653);
        district(o);impatient(o,j,u-3.4);o.finish();return;
      }
      const v=rise(u,.4,1.81),a=rise(u,0,2.08),freeze=rise(u,1.52,1.91);
      const o=view(sc,b,c,t,[(-1)**j*191*(1-a),68+56*sin(PI*a),-478+160*a],[0,113+61*sin(v*PI),0],711);
      district(o);
      const {X,Y}=o;
      if(freeze>0){
        b.save();b.globalAlpha=freeze;
        box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,ink,paint[i],ink));
        for(let n=0;n<49;n++){
          const r=hypot(X,Y),a=n*tau/49;
          poly(b,[[0,0],[r*sin(a),r*cos(a)],[r*sin(a+.04),r*cos(a+.04)]],'#fff7c935');
        }
        pose(b,0,175,1,-.17);check(b,-X*1.6,0,X*3.2,109,Math.ceil(X/17));b.restore();b.restore();
      }
      person(o,i,[0,86*sin(v*PI),0],track([[0,'ready'],[.88,'leap'],[1.77,stunts[j]]],u),tau*v*(j%2?1:-1));
      o.finish();
      if(freeze>0){
        pose(c,0,309,freeze,-.12);
        const role=['DIAGNOSTICS','TYRES','SERVICE','BODYWORK','PAINT'][j];
        box(c,-312,-42,624,90,ink);type(c,role,0,4,67,cream,true);c.restore();
      }
      return;
    }
    const lift=seg(t,101.8,106.3),tilt=sin(lift*PI),o=view(sc,b,c,t,[109,95,-625-187*tilt],[0,99+557*tilt,0],642);
    district(o);
    for(const j of five){
      const stance={...track([[99,'ready'],[100.7,stunts[j],1.5],[103,'stand']],t)};
      stance.head=[-.82*tilt,.57*sin(t)*tilt,0];
      person(o,crew[j],[(j-2)*124,0,abs(j-2)*69],stance);
      o.boom([(j-2)*154,0,179],(t-100.9-j*.12)*1.6,268,paint[crew[j]]);
    }
    car(o,5,[-320+733*lift,777*tilt+41*sin(seg(t,106.3,107.2)*PI),306],[tau*lift,PI/2,0],1);
    o.finish();
  }
  function signal(o,green){
    const p=[0,288,89];
    o.put(memo('lights',()=>join(bar(8,289,8,steel,0,-145),at(block(111,56,28,tyre)),
      ...both.map(d=>at(cyl(19,8,glass),d*27,0,-15,[PI/2,0,0])))),p);
    const q=add(p,[green?27:-27,0,-22]);
    o.put(memo('bulb'+green,()=>cyl(17,6,green?cool:hot)),q,[PI/2,0,0]);
    o.flash(q,105,green?mint:paint[0]);
  }
  const carton=()=>memo('box',()=>join(bar(61,57,59,mats.matte('#ba7941')),bar(11,59,61,mats.matte('#f5c488')),
    bar(16,12,1,white,-15,-4,-30)));
  function fight(sc,b,c,t){
    if(t>=113.59&&t<115.86||t>=120.15&&t<121.31)return freezeCut(sc,b,c,t);
    if(t<128){
      const launch=rise(t,111,113.5),resume=rise(t,121,122.5),kick=launch*.53+resume*.47;
      const lunge=sin(PI*kick),hit=rise(t,121.22,124.25);
      const o=view(sc,b,c,t,[147*(1-launch),105,-528+110*launch],[0,147,0],683);
      district(o);signal(o,t<113.25||t>=121);

      const action=track([[109,'ready'],[110,'punch'],[111,'kneel'],[113.3,kickPose,7.7],[122.7,'ready'],[124,'point']],t);
      person(o,0,[-166+215*kick-65*resume,28*lunge,0],action,-1.49);
      person(o,5,[93+522*hit,103*sin(PI*hit),0],track([[109,'punch'],[111,'ready'],[113.3,'stand',7.7],[122,'roar'],[124,'leap']],t),1.39+hit*5);
      if(t>114&&t<121)cycleBike(o,[-592+1184*seg(t,114,121),0,-122],-PI/2,9,true);
      o.boom([86,109,14],t-121.28,116,lemon);
      return o.finish();
    }
    const o=view(sc,b,c,t,[674,117,-531],[666,103,0],697);
    district(o);
    const u=rise(t,128,129.5);
    const J=person(o,5,[439+132*u,51*sin(u*PI),0],track([[128,'leap'],[129.5,'kneel'],[131,'stand'],
      [132,'kneel'],[134,'point'],[135,'kneel'],[137,'point'],[138,'kneel'],[140,'point'],[142,'victory']],t),-1.32);
    for(let j=0;j<3;j++){
      const pos=[697,29+j*58,0],q=seg(t,129,131),at=132+3*j;
      const fall=mid(pos,[538+j*69,29,-82],q);
      fall[1]+=(87+j*53)*sin(PI*q);
      const grip=mid(fall,J.handL.z,rise(t,at-.7,at+.2));
      const p=mid(grip,pos,rise(t,at+.3,at+1.94));
      o.put(carton(),p,[tau*q,j*.27*(1-rise(t,at,at+2)),.3*sin(tau*q)]);
      o.shade(p,44,36);
    }
    o.finish();
  }
  // The monster has a V8 for a jaw, a headlight grin, a spoiler for eyebrows
  // and one conspicuously accessible front wheel.
  const axle=[0,107,-126];
  const engine=()=>memo('engine',()=>join(
    at(block(329,173,191,navy),0,194,0),at(block(326,78,209,red),0,262,0),
    bar(194,82,21,tyre,0,252,-108),...seq(7,j=>bar(12,67,14,chrome,(j-3)*26,251,-118)),
    at(ball(91,body[1],12,7),0,361,0,zero,[1.29,1,.83]),bar(243,27,79,tyre,0,378,-46),
    bar(262,14,65,red,0,419,0),...both.flatMap(d=>[
      at(cyl(23,24,lamp),d*64,375,-88,[PI/2,0,0]),bar(97,14,41,red,d*63,401,-83,[0,0,d*.25]),
      at(cyl(19,241,chrome),d*151,343,38),at(cyl(26,63,steel),d*151,458,38),
      bar(78,97,182,yellow,d*191,237,0,[0,0,-.25*d]),bar(53,71,128,tyre,d*132,91,43),
      at(wheel(false),d*137,64,41,[PI/2,0,0],1.8)])));
  function monster(o,p,r,s=1,spin=0){
    const R=turn(...r),local=v=>add(p,app(R,v),s);
    o.shade(p,254*s,159*s);o.put(engine(),p,R,s);
    o.put(wheel(false),local(axle),mul(R,turn(PI/2,spin,0)),s*3);
    for(const d of both){
      o.flash(local([d*64,375,-99]),47*s,lemon,.71);
      const a=local([d*209,251,0]),h=local([d*(256+31*sin(min(o.t,240)*3)),131+44*cos(min(o.t,240)*3),-54]);
      o.put(pole(a,h,24*s,steel));o.put(wheel(true),h,R,1.06*s);
    }
    return local([0,107,-171]);
  }
  function offender(sc,b,c,t){
    const u=rise(t,143,150),push=rise(t,153,159),p=[0,704*(1-u),0];
    const o=view(sc,b,c,t,mid([429,62,-937],[0,86,-413],push),mid([0,360,0],[0,97,-146],push),645,0);
    district(o,.26);
    monster(o,p,[0,.39*(1-u),0],1,t*2*(1-u));
    for(const d of both)o.boom([199*d,7,121],t-149.4,257,'#b99779');
    const v=rise(t,155,162),J=person(o,8,[345-315*v,0,-222],track([[155,cycle('walk',t*2)], [161,cycle('walk',t*2)],[162,'stand'],[163,'point',1],[166,'stand']],t),PI,.44);
    if(t>160)ticket(o,mid(J.handL.z,[20,83,-173],rise(t,162,164)),.83,-.13);
    o.finish();
  }

  // Assemble against the real pivots so the last millimetre of travel
  // lands in the same pose as the articulated rig.
  function unit(o,stance={},yaw=0,build=212){
    const r=memo(build<202?'bare':'helmet',()=>M.robotRig(build<202?16:17));
    const pl=place(zero,1,yaw),J=r.solve(pl,stance),wear=memo('wear',()=>M.robotLook());
    o.shade(zero,152,92);
    for(const part of r.parts(pl,stance,J)){
      const d=part.b.endsWith('L')?1:part.b.endsWith('R')?-1:0;
      const leg=/leg|shin|foot/.test(part.b),lock=d?(leg?183:191):187;
      const v=rise(build,lock-3,lock),delta=1-v;
      if(!v)continue;
      const q=add(part.place.at,[d*(leg?126:231),leg?0:103,0],delta);
      o.put(part.M,q,part.place.R,.24+.76*v,wear);
    }
    return J;
  }
  function mount(sc,shell,o,p,k){
    const q=o.P.proj(p);
    if(q)sc.place(shell,q[0],q[1],k/q[2],0,1);
  }
  function assemble(sc,b,c,t,shell){
    if(t<176){
      const u=seg(t,168,176);
      const o=view(sc,b,c,t,[361*cos(PI*u),95+431*u,-1021+816*u],[0,41,-384+732*u],597);
      district(o,.44);
      for(const j of five){
        const p=[(j-2)*157,0,-671+1331*u+112*abs(j-2)];
        car(o,crew[j],p,[0,PI,0],.87,t*7);
        if(j===2)mount(sc,shell,o,add(p,[0,141,0]),487);
      }
      return o.finish();
    }
    const close=during(t,191,196,202.3,206),swing=rise(t,203,207),poseUp=rise(t,206,208);
    const eye=t>=180&&t<183.6?[133,70,-324]:t>=188&&t<191.4?[242,308,-361]:mid([221*cos(t*.39),279-189*swing,-738+183*swing],[0,472,-226],close);
    const o=view(sc,b,c,t,eye,t>=180&&t<183.6?[73,109,0]:t>=188&&t<191.4?[135,369,0]:[0,234+250*close+43*swing,0],664);
    district(o,.26);
    const J=unit(o,{armL:[.43*poseUp,0,.19+.61*poseUp],armR:[.14,0,-.19-.23*poseUp],
      foreL:[1.17*poseUp,0,0],foreR:[.48*poseUp,0,0],head:[-.31*during(t,201,202,203,204),-.25*poseUp,0]},0,t);
    for(const j of five){
      const d=Math.sign(j-2),leg=abs(j-2)===2,lock=d?(leg?183:191):187;
      const u=rise(t,176,lock-3),v=rise(t,lock-3,lock);
      const p=mid([(j-2)*203,0,385],[d*(leg?158:312),d?(leg?17:377):319,0],u);
      p[1]+=103*sin(PI*u);
      if(v<1)car(o,crew[j],p,[u*PI*.5,0,0],.8*(1-v),t*5,false,u);
      const socket=[d*(leg?36:72),d?(leg?109:394):261,-31];
      if(d&&v>0&&v<1){
        const a=add(socket,[d*(leg?126:231),leg?0:103,0],1-v);
        o.put(pole(socket,a,12,chrome));
        o.put(pole(a,mid(a,socket,.43),19,yellow));
      }
      o.boom(socket,t-lock,123,paint[crew[j]]);
      if(t>207)o.boom([(j-2)*155,0,308],t-207-.21*abs(j-2),375,paint[crew[j]]);
    }
    const lock=rise(t,196,201.95);
    if(t>=185&&t<202)mount(sc,shell,o,[0,471+(1-lock)*(177-206*(1-rise(t,185,191))),-43],669*rise(t,185,186));
    if(t>=202)for(const d of both)o.boom(add(J.head.at,[d*35,35,-36]),t-202,63,lemon);
    o.finish();
  }
  const front=[PI/2,0,0];
  function boot(o,p,s,open,extend,locked){
    const hub=memo('clamp',()=>join(at(cyl(61,32,tyre),0,0,0,front),at(cyl(54,14,yellow),0,0,-21,front),
      at(cyl(29,8,navy),0,0,-31,front),bar(36,9,4,hot,0,0,-37),
      ...seq(8,i=>at(cyl(4,6,chrome,6),42*cos(i*PI/4),42*sin(i*PI/4),-31,front))));
    const jaw=memo('jaw',()=>join(bar(79,43,28,yellow,34,0,0),bar(22,47,81,yellow,66,0,28),
      bar(27,40,17,tyre,60,0,63),...seq(3,i=>bar(10,42,3,navy,9+i*19,0,-15,[0,0,-.32]))));
    for(let i=0;i<3;i++){
      const a=i*tau/3+PI/2+open*PI*.8,dir=[cos(a),sin(a),0];
      const h=add(p,dir,s*(18+extend*(81-48*locked)));
      o.put(memo('ram',()=>bar(103,24,21,chrome)),add(p,dir,38*s),[0,0,a],s);
      o.put(jaw,h,[0,0,a],s);
    }
    o.put(hub,p,zero,s);
    o.flash(add(p,[0,0,-40*s]),64*s,locked?paint[0]:lemon,.5+.25*sin(o.t*11));
  }
  function penalty(sc,b,c,t){
    if(t<225){
      const up=rise(t,212,216),push=rise(t,220,224);
      const o=view(sc,b,c,t,mid([227,86,-750],[136,313,-521],up),[113*up,254+103*up,-62*up],611);
      district(o,.26);
      const J=unit(o,{armL:[1.2*up,0,.25],foreL:[.91*up-.61*push,0,0],head:[-.31,0,0]});
      boot(o,add(J.handL.at,[0,0,-84-178*push]),.64*rise(t,212,214),up,rise(t,216,220),0);
      return o.finish();
    }
    const lock=rise(t,230,231),spin=rise(t,234,239),fall=rise(t,239,241),tow=rise(t,245,250);
    const wide=rise(t,231,234);
    const o=view(sc,b,c,t,t>=229&&t<231.6?[32,108,-388]:mid([137,94,-558],[-106,121,-672-310*tow-211*sin(PI*spin)],wide),[0,101+164*wide-52*fall+85*sin(PI*spin),0],637,.23);
    district(o,.26);
    const roll=-tau*2*spin-fall*PI/2+.17*sin(t*11)*during(t,240,241,242,244);
    // Rotate around the mass of the engine. Use its projected support
    // points so even the exhaust stacks clear the asphalt on the flip.
    const height=max(...[[303,145],[232,194],[250,284],[178,489],[100,0]].map(([x,y])=>
      x*abs(sin(roll))-y*cos(roll)));
    const p=[-208*fall+194*sin(roll)+741*rise(t,250,254),height+47*abs(sin(PI*spin*4)),0];
    const q=monster(o,p,[0,0,roll],1,min(t,231)*9);
    const z=rise(t,225,229);
    if(t<229)ticket(o,add(q,[20,-24,-2]),.83,-.13);
    boot(o,add(q,[59*(1-z),74*(1-z),-33-286*(1-z)]),1,z,1,lock);
    for(const d of both){
      o.boom(add(q,[d*96,0,-31]),t-230.8,107,lemon);
      o.boom([d*182,0,43],t-240.8,204,'#deaa89');
    }
    if(t>=245){
      const x=1124-716*tow+741*rise(t,250,254);
      car(o,3,[x,0,0],[0,-PI/2,0],1.04,t*3);
      o.put(memo('tow',()=>join(bar(163,29,130,yellow,-127,97,0),
        pole([-73,114,0],[-232,247,0],18,yellow),pole([-151,113,0],[-215,221,0],9,chrome),
        bar(71,17,39,hot,43,142,0))),[x,0,0]);
      o.flash([x+43,158,0],117,lemon,.61+.39*sin(t*12));
      o.sign(memo('towplate',()=>texture(216,84,g=>{box(g,0,0,216,84,lemon);type(g,'TOW',108,43,65,ink,true);})),[x,72,-95],113,44);
      if(t>=249)o.put(pole([x-232,247,0],mid([x-232,230,0],add(p,[412,4,0]),rise(t,249,250)),4,tyre));
    }
    o.finish();
  }
  function ending(sc,b,c,t){
    const pan=rise(t,253,260),look=rise(t,265,266.45),fine=during(t,262.48,263.34,264.56,265);
    const o=view(sc,b,c,t,mid(mid([211,255,-569],[36,37,-146],pan),[115,251,-337],look),mid(mid([0,263,0],[38,29,-28],pan),[0,393+58*look,-22],look),656+981*fine+1070*look,1);
    district(o,.26,1);
    unit(o,{head:[-.87*rise(t,266.4,267.7),-.09,0],armL:[0,0,.43-.28*look],armR:[0,0,-.43+.28*look]});
    const walk=rise(t,257,261)-rise(t,264,269);
    const J=person(o,8,[158-105*walk,0,-68],track([[257,cycle('walk',t*2)],[260,cycle('walk',t*2)],
      [261,'stand'],[262,'point',1],[264,'stand'],[265,cycle('walk',t*2)]],t),1.51+1.65*walk,.26);
    if(t>259)ticket(o,mid(J.handL.z,[40,26,-43],rise(t,261,262.5)),.49,.13);
    o.finish();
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
    const key=start===0&&sc.vector(root.SentaiKeys.renderKey('carranger','after'),-120,-116,240,545);
    const shell=sc.vector(root.SentaiRobot.render([17],{cradle:false}),-34,-30,68,60);
    shell.firstElementChild.setAttribute('viewBox','166 42 68 60');
    shell.firstElementChild.setAttribute('overflow','hidden');
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(shell,0,0,1,0,0);
      if(key)sc.place(key,0,0,1,0,0);
      if(t<12)offence(sc,b,c,t);
      else if(t<19||t>=22&&t<25.75)evidence(sc,b,c,t);
      else if(t<31)emergency(sc,b,c,t);
      else if(t<50)garage(sc,b,c,t,key);
      else if(t<66)jam(sc,b,c,t,shell);
      else if(t<109)roll(sc,b,c,t);
      else if(t<143)fight(sc,b,c,t);
      else if(t<168)offender(sc,b,c,t);
      else if(t<212)assemble(sc,b,c,t,shell);
      else if(t<253)penalty(sc,b,c,t);
      else ending(sc,b,c,t);
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(during(t,0,1,269,272));
      kit.canvas.cover(t>1.1&&t<269);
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
  themes.carranger={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
