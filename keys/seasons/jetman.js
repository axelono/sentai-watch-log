// Jetman · Catch Me. The only exterior camera is the fall at sunset.
(function(root){
  'use strict';
  function guards({place,vector}){
    const pair=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([12],{cradle:false}),-28,-29,56,58);
      g.firstElementChild.setAttribute('viewBox',(172+d*40)+' 283 56 58');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(pair[d<0?0:1],...args);
  }

  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,polar,line,poly,disc,fade,glow,
    space,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,floor,max,min,hypot}=Math;
  const {mats,join,move,lathe,plate,block,vec,draw}=M;
  const white='#fffbe9',ink='#0b1022',ice='#65efff',gold='#ffbd4c',red='#ff2449',mint='#72ffaf';
  const team=[red,'#434461','#ffb924','#faf9ff','#167cff'],sides=[-1,1];
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const memo=f=>{let value;return ()=>value??=f();};
  const frac=v=>v-floor(v);
  function alpha(c,a,draw){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);draw();c.restore();
  }
  const wash=(c,X,Y,u,col=white)=>alpha(c,u,()=>box(c,-X,-Y,2*X,2*Y,col));
  function sparks(c,x,y,t,r,col){
    if(t<0||t>1.8)return;
    alpha(c,1-rise(t,0.6,1.8),()=>{
      glow(c,x,y,r*2,col,1-rise(t,0,0.7));
      for(let i=0;i<51;i++){
        const a=i*2.4,v=r*(0.2+1.9*noise(i)),p=polar(x,y+t*t*r*0.66,a,v*t);
        line(c,[p,polar(...p,a,v*0.11)],i%2?white:col,1+4*noise(i+98));
      }
    });
  }
  // Each airframe is built in local space, with the nose along +Z.
  const at=(m,x,y,z,a=0,b=0,r=0)=>move(m,{at:[x,y,z],turn:[a,b,r]});
  const brick=(x,y,z,w,h,d,m,b=0)=>at(block(w,h,d,m,{bevel:b}),x,y-h/2,z);
  const steel=mats.metal('#8098b7'),night=mats.metal('#28304a'),ivory=mats.paint('#dce8f4');
  const nozzle=mats.glow(ice),heat=mats.glow(red),glass=mats.metal('#1684ab',{gloss:48});
  const engine=at(lathe([[0,-85],[15,-85],[19,-63],[17,6],[6,54],[0,57]],10,night),0,0,0,PI/2);
  const foil=(pts,y,m,d=5)=>at(plate(pts,d,m,{bevel:1}),0,y,0,PI/2);
  const jets=team.map(col=>memo(()=>{
    const stripe=mats.paint(col);
    return join(
      at(lathe([[0,-98],[18,-83],[22,6],[13,78],[0,144]],12,stripe),0,0,0,PI/2),
      at(lathe([[0,-42],[15,-12],[11,21],[0,41]],10,glass),0,16,32,PI/2),
      ...sides.flatMap(s=>[
        at(engine,21*s,0,-15),brick(s*21,0,-101,20,16,4,nozzle,2),
        foil([[s*11,70],[s*132,-52],[s*126,-67],[s*19,-48]],4,ivory),
        foil([[s*31,41],[s*124,-50],[s*103,-43],[s*47,-7]],6,stripe,2),
        foil([[s*38,-8],[s*90,-50],[s*29,-28]],6,stripe,2),
        foil([[s*12,-33],[s*68,-105],[s*22,-94]],8,stripe),
        at(plate([[-54,0],[0,51],[19,52],[14,0]],6,stripe),s*22,6,-69,0,PI/2,-s*0.4),
        brick(128*s,0,-47,7,8,57,night),brick(128*s,0,-16,7,7,8,nozzle)
      ]));
  }));
  const predator=memo(()=>join(
    at(lathe([[0,-88],[33,-38],[35,17],[0,111]],8,night),0,0,0,PI/2),
    ...sides.flatMap(s=>[
      foil([[s*5,-52],[s*122,7],[s*163,122],[s*66,30],[s*4,49]],8,night,16),
      foil([[s*12,-43],[s*116,7],[s*32,7]],10,heat,3),
      at(plate([[-74,0],[18,57],[53,37],[18,0]],9,steel),s*48,4,-25,0,PI/2,-s*0.55),
      brick(30*s,0,-47,21,19,30,heat)])));
  const light=M.lamps({amb:0.54,sky:'#adceff',ground:'#835763',sun:{dir:[0.54,0.81,-0.49],power:1.43,col:'#ffedcd'}});
  const flightCam=space.camera([0,0,0],0,0,0,{f:665,near:10});
  function plane(c,i,pos,bank=0,yaw=0,pitch=0,s=1,fire=true){
    const P=flightCam,R=M.turn(pitch,yaw,bank);
    const atPoint=v=>vec.add(pos,vec.app(R,v),s);
    const col=i<0?red:ice;
    if(fire)for(const d of sides){
      const point=z=>atPoint([d*(i<0?30:21),0,z]);
      const end=i<0?-56:-101,p=P.proj(point(end));
      space.seg(c,P,point(end),point(end-148),col+'72',11*s);
      space.seg(c,P,point(end),point(end-53),white,5*s);
      if(p)glow(c,p[0],p[1],min(127,25750*s/p[2]),col,0.97);
    }
    draw(c,P,i<0?predator():jets[i](),{at:pos,R,scale:s},light);
  }
  // Clouds have a sunlit lip and violet underside. Cache the billows once.
  const weather=[['#fffffa','#d3e7ff','#6077b2'],['#94acd9','#4d5b8a','#1c1a39'],
    ['#fff1bd','#ffab84','#683f72'],['#ff9645','#4a2c4b','#20172a']].map(([hi,mid,lo],i)=>
      memo(()=>M.puff(i*31,{hi,mid,lo,from:[-0.36,-0.88],size:256,lobes:61})));
  function cloud(c,i,x,y,r,a=1){
    pose(c,x,y);c.scale(1.36,0.75);M.billow(c,weather[i](),0,0,r,a);c.restore();
  }
  function heavens(c,R,t,h,storm,dusk){
    const sky=(a,b,d,e)=>box(c,-R,-R,2*R,2*R,fade(c,0,h-1150,0,h+366,a,b,d,e));
    sky('#051639','#1665ba','#8cd9ff','#f7e6db');
    alpha(c,storm,()=>sky('#020722','#172554','#665785','#313457'));
    alpha(c,dusk,()=>sky('#141335','#914772','#ff9767','#ffc791'));
    const sx=221+105*sin(t*0.14),sy=h-240;
    alpha(c,1-storm,()=>{
      glow(c,sx,sy,447,gold,0.82);disc(c,sx,sy,49+46*dusk,white);
      glow(c,sx,sy,160,white);
    });
    for(let j=0;j<43;j++){
      const u=frac(noise(j)+t*(0.001+noise(j+84)*0.004)),x=(2*u-1)*(R+271);
      const y=h-82-689*noise(j+11),r=66+189*noise(j+58);
      poly(c,[[x-r,y],[x,y-11],[x+1.6*r,y]],'#fff7ed17');
      cloud(c,0,x,y,r,0.61*(1-storm)*(1-dusk));
      cloud(c,1,x,y,r,storm);
      cloud(c,2,x,y,r,dusk*0.82);
    }
  }
  function vapour(c,X,Y,t,index,a,speed=0.27){
    if(a<=0)return;
    alpha(c,a,()=>{
      for(let i=0;i<33;i++){
        const u=frac(t*speed+noise(i)),r=(175+490*u)*max(X,Y)/735;
        const p=polar(0,0,i*2.4,70+u*u*(X+Y));
        cloud(c,index,...p,r,gate(u,0,0.24,0.76,1));
      }
    });
  }
  function wind(c,X,Y,t,u){
    if(!u)return;
    alpha(c,u,()=>{
      for(let j=0;j<82;j++){
        const a=j*2.4,r=frac(t*(0.65+noise(j))+noise(11+j));
        line(c,[polar(0,0,a,176+r*(X+Y)),polar(0,0,a,217+r*(X+Y)+192*r)],'#fffaf561',noise(j)*3);
      }
    });
  }

  // The runway and the city share world coordinates. Project the buildings
  // even in the spin so the tops become visible as the nose pitches over.
  function terrain(c,height,distance,pitch,city){
    const P=space.camera([0,height,distance],0,pitch,0,{f:665,near:25});
    const face=(p,col)=>space.face(c,P,p,col);
    const rect=(x,z,w,d,col)=>face([[x,0,z],[x+w,0,z],[x+w,0,z+d],[x,0,z+d]],col);
    rect(-48000,distance-18000,96000,64000,city?'#253053':'#465768');
    if(!city){
      // Coastal apron, taxiways and dispersal pads beyond the active strip.
      for(const d of sides){
        rect(d*2600-1350,distance-1000,2700,23200,'#194677');
        for(let i=0;i<19;i++){
          const z=(floor(distance/990)+i)*990;
          rect(d*890-650,z+126,1300,154,'#2a344c');
          rect(d*890-650,z+201,1300,7,gold);
          rect(d*1450-125,z+178,250,410,'#718193');
        }
      }
      rect(-175,distance-1000,350,17400,'#23293e');
      for(const d of sides)for(let j=0;j<7;j++){
        const x=d*(37+j*4);
        rect(x,distance-150,2,12000,j%2?'#151d34':'#1b243d');
      }
      for(const s of sides)rect(s*160-4,distance-1000,8,17400,white);
      for(let j=0;j<42;j++){
        const z=340*(floor(distance/340)+j);
        rect(-2,z+131,4,98,white);
        for(const s of sides){
          rect(s*154-4,z,8,18,gold);
          const p=P.proj([s*170,3,z]);
          if(p)glow(c,p[0],p[1],min(56,4100/p[2]),ice);
          if(z%1700===0)for(let l=0;l<5;l++)rect((36+22*l)*s-6,z+278,12,37,white);
        }
      }
    }
    const cell=city?476:875,base=floor(distance/cell);
    const first=city?-4:0;
    if(city){
      // Pools of street lighting beneath the turn. The dotted lines grow
      // into individual lanes as the aircraft descends into the canyon.
      for(let i=-4;i<19;i++){
        const z=(base+i)*cell;
        rect(-4210,z-120,8420,71,'#101b34');
        rect(-4210,z-87,8420,4,'#cd9265');
        rect(-139,z,278,cell,'#121935');
        for(const d of sides){
          rect(d*115,z,5,cell,'#ffb155');
          for(let j=0;j<6;j++)rect(d*37,z+j*79,5,36,white);
          const v=P.proj([d*133,12,z]);
          if(v)glow(c,v[0],v[1],min(61,12700/v[2]),gold,0.74);
        }
      }
    }
    for(let i=21;i>=first;i--)for(let j=city?6:2;j>=1;j--)for(const d of sides){
      const id=abs((base+i)*17+j*7+d*2),z=(i+base)*cell;
      const x=d*((city?308:420)+(j-1)*cell);
      const w=cell*(0.42+noise(id+30)*0.34),l=cell*0.62;
      const h=city?150+noise(id+71)**2*1380:(id%6===0?186:71);
      const p=P.proj([x,h,z]);
      if(i<1&&!p&&!P.proj([x,0,z+l]))continue;
      const vis=1-rise(z/cell-distance/cell,12,20);
      alpha(c,vis,()=>{
        const edge=x+d*w;
        const top=[[x,h,z],[edge,h,z],[edge,h,z+l],[x,h,z+l]];
        face([[x,0,z],[edge,0,z],top[1],top[0]],id%2?'#32466c':'#516284');
        face([[x,0,z+l],[x,0,z],top[0],top[3]],d===1?'#182645':'#6d829c');
        face(top,'#8c9caf');
        if(!city){
          face([[x,0,z],[edge,0,z],[edge,h*0.74,z],[x,h*0.74,z]],'#142037');
          space.seg(c,P,top[0],top[1],red,5);
        }else{
          const rows=i<6?18:6;
          for(let k=1;k<=rows;k++){
            const y=h*k/(rows+1);
            const col=(id+k)%5?'#b6edff85':'#ffd38e';
            space.seg(c,P,[x,y,z],[x,y,z+l*0.9],col,3);
            if(i>=0)space.seg(c,P,[x,y,z],[edge,y,z],'#111c37a8',3);
          }
          space.seg(c,P,top[0],top[3],ice,3);
          if(id%3===0){
            space.seg(c,P,top[0],[x,h+110,z],ink,3);
            const q=P.proj([x,h+110,z]);if(q)glow(c,q[0],q[1],17,red);
          }
        }
      });
    }
  }
  // Curved canopy and the three instrument planes. The pilot leans toward
  // the ignition and then looks up, leaving the key in its socket.
  function dial(c,x,y,r,u,title,power){
    pose(c,x,y,r/75);
    disc(c,0,0,77,fade(c,-60,-71,49,70,'#e4e0bc','#334560',ink,'#77849e'));
    disc(c,0,0,69,'#070c17');
    alpha(c,0.16+power*0.84,()=>{
      for(let i=0;i<=32;i++){
        const a=2.32+i*4.8/32;
        line(c,[polar(0,0,a,i%4?53:44),polar(0,0,a,61)],i>26?red:white,i%4?2:4);
        if(!(i%8))label(c,...polar(0,0,a,34),String(i/4),12,white);
      }
      label(c,0,32,title,12,ice);
      const a=2.32+4.8*u*power;
      line(c,[polar(0,0,a,-12),polar(0,0,a,54)],'#ff663d',6);
      disc(c,0,0,8,white);glow(c,0,0,61,ice,0.18*power);
    });c.restore();
  }
  function radar(c,x,y,t,power,alert){
    pose(c,x,y);
    box(c,-97,-92,194,184,'#536576');box(c,-91,-86,182,172,ink);
    alpha(c,power,()=>{
      disc(c,0,0,81,'#002d31');
      for(let i=1;i<=4;i++)ring(c,0,0,i*20,'#3eca906e',2);
      for(let i=0;i<8;i++)line(c,[[0,0],polar(0,0,i*PI/4,80)],'#68ffcd57',1);
      for(let i=0;i<29;i++)line(c,[[0,0],polar(0,0,t*2.5-i*0.024,78)],'#6cfba831',3);
      for(let j=0;j<6;j++){
        const p=polar(0,0,j*2.4+t*0.17,33+26*cos(j+t));
        disc(c,...p,4,j<4?mint:red);glow(c,...p,19,j<4?mint:red);
      }
      if(alert)label(c,0,61,'BREAK',18,red);
    });c.restore();
  }
  function canopy(c,X,Y,t,open,damage){
    const y=-Y+92-open*Y*2.3;
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      const frame=fade(c,X-99,0,X,0,'#687e91','#1c2942',ink,'#43536d');
      const pts=many(42,i=>{
        const a=i/41*PI/2;
        return [(X-30)*sin(a),y+(2*Y-167)*(1-cos(a))];
      });
      poly(c,[...pts,[X+65,pts[41][1]],[X+65,y-256],[0,y-256]],'#111b2e');
      line(c,pts,ink,83);line(c,pts,frame,68);line(c,pts,'#8093a5',3);
      for(let j=1;j<41;j+=3){
        disc(c,...pts[j],9,ink);disc(c,...pts[j],5,'#9298a4');
      }
      line(c,pts.map(([x,h])=>[x*0.91,h+65]),'#ffffff37',13);
      line(c,pts.map(([x,h])=>[x*0.81,h+107]),'#d0f4ff1f',5);
      for(let i=0;i<6;i++){
        const x=(X-109)*sin(i*0.12+0.45);
        line(c,[[x-21,y+129+i*18],[x+56,y+96+i*18]],'#f0fcff37',6);
      }
      if(damage)alpha(c,damage*(1-rise(open,0,1)),()=>{
        for(let j=0;j<11;j++){
          const a=j*2.4,p=many(12,i=>polar(d*X*0.49,-Y*0.4,a+0.21*noise(i+j),i*(14+27*noise(j))));
          line(c,p,'#19284c9e',5);line(c,p,'#d7faffc4',2);
          line(c,[p[4],polar(...p[4],a+0.7,86)],'#ddffff9c',2);
        }
      });
      c.restore();
    }
    box(c,-122,y-44,244,89,ink);
    label(c,0,y,'J - 1 2   /   R E D',18,white);
  }
  function consoleDeck(c,X,Y,t,up,roll,speed,power,alert,fail){
    const s=min(1.06,X/530),w=max(X/s,646);
    const y=Y-211*s;
    const zoom=s*(1+1.22*(1-up));
    pose(c,-241*zoom*(1-up),lerp(-156*zoom,y,up),zoom);
    const shell=fade(c,0,-127,0,253,'#abc2cf','#39485f','#071020','#1d2641');
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      poly(c,[[0,-134],[232,-134],[306,-88],[w+19,-172],[w+62,Y*2],[0,Y*2]],shell,ink,11);
      poly(c,[[308,-67],[w,-137],[w,335],[321,291]],'#101e35','#617086',4);
      for(let j=0;j<7;j++){
        box(c,342+j*22,-48,15,54,ink);
        box(c,344+j*22,-40,11,32,power>0.5?(alert?red:j%3?mint:gold):'#3a4454');
      }
      for(let j=0;j<6;j++){
        disc(c,319+j*32,37,11,ink);box(c,316+j*32,26,6,19,'#91a6b4');
      }
      c.restore();
    }
    box(c,-284,-103,568,329,ink);
    // Lower fascia and throttle gates are visible when leaning over the ignition.
    box(c,-w,221,2*w,Y*2,fade(c,-w,0,w,0,'#0b101b','#314057','#131629'));
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      const side=fade(c,290,0,w,0,'#121c36','#364257','#0d162d');
      poly(c,[[478,-74],[w,-134],[w,224],[484,224]],side,ink,6);
      for(let i=0;i<5;i++){
        const x=514+i*46;
        box(c,x,-63,27,148,ink);box(c,x+6,-51,13,124,'#4a5160');
        box(c,x-3,22-61*speed+8*sin(i),33,30,steelGradient(c));
        box(c,x-3,21-61*speed+8*sin(i),33,6,i%2?gold:red);
        box(c,x,109,29,12,ink);box(c,x,138,29,12,power>0.4?mint:ink);
      }
      box(c,302,335,205,152,ink);
      for(let j=0;j<5;j++){
        box(c,317,348+j*26,177,15,'#45536b');
        box(c,319,349+j*26,141*power,11,j<3?mint:gold);
      }
      poly(c,[[0,514],[w,514],[w,611],[68,557]],side,ink,7);
      c.restore();
    }
    for(const d of sides){
      for(let j=0;j<11;j++){
        const x=d*(72+j*38);
        box(c,x-14,249,28,48,ink);box(c,x-11,252,22,21,j%3?'#52687c':'#9e2f3b');
        box(c,x-11,252,22,5,'#a9b5c9');
        box(c,x-12,318,24,5,'#aec3dc');
      }
      for(let j=0;j<8;j++)box(c,d*174-86,359+j*16,172,11,ink);
      for(let j=0;j<5;j++)disc(c,d*277,-74+64*j,5,'#95a4be');
    }
    label(c,0,189,'AIR   /   MASTER',16,'#99aebb');
    radar(c,0,0,t,power*(1-rise(fail,0,0.34)),alert);
    for(const d of sides){
      dial(c,d*190,-8,74,d<0?speed:0.56+0.34*sin(roll+t*0.3),d<0?'KTS':'ALT',power*(1-rise(fail,d<0?0.31:0.68,d<0?0.65:1)));
      dial(c,d*386,119,61,0.7*speed,'RPM',power*(1-fail));
      for(let j=0;j<6;j++){
        const x=d*(119+25*j);disc(c,x,97,9,ink);
        const col=alert?red:j%2?mint:gold;
        alpha(c,power*(1-fail),()=>{disc(c,x,97,6,col);glow(c,x,97,24,col,0.68);});
      }
    }
    box(c,-104,104,208,49,'#1d2b3e');
    label(c,0,130,fail>0.88?'EJECT':alert?'MISSILE':power>0.6?'ARMED':'IGNITION',25,alert?red:gold);
    // Barrel sits to the right of the radar. Blade slides beneath a separate lip.
    pose(c,241,156);disc(c,0,0,55,steelGradient(c));disc(c,0,0,42,ink);
    ring(c,0,0,39,power>0.5?mint:gold,3);box(c,-6,-26,12,52,'#354961');c.restore();
    c.restore();
  }
  function steelGradient(c){return fade(c,-65,-73,79,67,'#f3e8ca','#67829e','#172443','#899cb3');}
  function sight(c,t,u,roll,warning){
    alpha(c,u,()=>{
      pose(c,0,-76,1,0.19*sin(roll));
      const col=warning?'#ff5144':mint;
      const lens=fade(c,0,-152,0,157,'#02243936','#03333a09','#053c553c');
      poly(c,[[-194,-159],[194,-159],[216,-117],[216,134],[-216,134],[-216,-117]],lens,'#b4fbff73',3);
      c.shadowColor='#081633';c.shadowBlur=4;
      for(const d of sides){
        line(c,[[53*d,0],[184*d,0],[184*d,13]],col,3);
        for(let j=-2;j<=2;j++)if(j)line(c,[[88*d,44*j],[147*d,44*j]],col+'ba',2);
      }
      ring(c,0,0,31,col,3);disc(c,0,0,5,col);c.restore();
      label(c,0,-220,warning?'▲  BREAK  ▲':'V  /  05',21,col);
      for(let i=-9;i<=9;i++)box(c,24*i-1,-192,2,i%3?7:14,col);
    });
  }

  function socket(X,Y,up){
    const s=min(1.06,X/530),zoom=s*(1+1.22*(1-up));
    return [241*zoom*up,up*(Y-211*s+156*zoom),zoom];
  }
  const wingKey=vector=>vector(root.SentaiKeys.renderKey('jetman','after'),-120,-126,240,545);
  // The airfield falls away beneath a fixed cockpit. The pilot's sweeping
  // glance takes us from the right-hand ignition to the centre of the HUD.
  async function charge({rotor}){
    const {place,vector,shoot,X,Y,k}=theatre(),key=wingKey(vector),r=rotor.getBoundingClientRect();
    const R=hypot(X,Y)+55;
    await shoot(43000,(b,c,t)=>{
      const enter=rise(t,0,1.5),seat=rise(t,2,5.8),turn=rise(t,6,7.8);
      const up=rise(t,8,12),thrust=rise(t,14,24),fly=rise(t,22,32);
      const roll=0.54*gate(t,25,31,33,40),pitch=0.21*fly;
      const v=max(0,t-13),distance=24*min(12,v)**2+576*max(0,v-12);
      const altitude=46+1637*fly+74*max(0,t-32);
      alpha(b,enter,()=>{
        pose(b,0,0,1,roll);
        heavens(b,R,t,665*Math.tan(pitch),0,0);
        terrain(b,altitude,distance,pitch,false);
        b.restore();
        for(let j=3;j>=0;j--){
          const d=j%2?1:-1,far=j>1?1:0;
          const spread=lerp(98+far*89,182+far*284,fly);
          const z=426+far*356+93*sin(t*0.47+j)*thrust;
          plane(b,j+1,[d*spread,7+fly*(55+far*121+31*sin(t+j)),z],-roll*d,0,-0.12*fly,0.51, t>11+j*0.49);
        }
        vapour(b,X,Y,t,0,gate(t,26,30,31,35));
        wind(b,X,Y,t,gate(t,17,23,25,31));
        canopy(b,X,Y,t,1-rise(t,9,13),0);
        consoleDeck(b,X,Y,t,up,roll,thrust,turn,false,0);
        sight(b,t,rise(t,12,15),roll,false);
      });
      const [x,y,z]=socket(X,Y,up),size=lerp(0.81,0.25*z,seat);
      const cx=lerp((r.left+r.width/2)/k-X,x,enter);
      const cy=lerp((r.top+r.height*126/545)/k-Y,y-387*(1-seat),enter);
      place(key,cx,cy,lerp(r.width/240/k,size,enter),turn*PI/2);
      key.firstElementChild.style.clipPath='inset(0 0 '+(52*rise(t,2.8,5.7))+'% 0)';
      // The blade disappears into the lock. The enamel stays above the rim.
      alpha(c,gate(t,2.2,3.1,5.2,5.8),()=>{
        pose(c,x,y,z);path(c,'M-39 0 H39 V19 L22 34 H-22 L-39 19Z',steelGradient(c),ink,3);box(c,-23,0,46,5,gold);c.restore();
      });
      glow(c,x,y,114,ice,gate(t,6,7.6,8,9));
      sparks(c,x,y,t-7.7,67,ice);
      wash(c,X,Y,rise(t,41.1,43),'#c1e6ff');
    }).finished;
  }
  function blast(c,x,y,u,r){
    if(u<0||u>2.8)return;
    const a=1-rise(u,1,2.8);
    for(let j=0;j<9;j++){
      const p=polar(x,y,j*2.4,r*rise(u,0,2)*(0.49+0.4*noise(j)));
      M.billow(c,weather[3](),...p,r*(0.3+rise(u,0,1)),a,j+u);
    }
    glow(c,x,y,r*2,gold,1-rise(u,0.2,1.6));sparks(c,x,y,u,r,red);
  }
  function projectile(c,t,start,x,y,tx,ty){
    const u=phase(t,start,start+2.1);
    if(!u)return;
    const point=v=>[lerp(x,tx,v*v)+111*sin(PI*v),lerp(y,ty,v*v)-74*sin(tau*v)];
    if(u<1){
      for(let i=0;i<22;i++){
        const p=point(u-i*0.009);
        alpha(c,1-i/22,()=>line(c,[p,point(u-i*0.009-0.012)],i<5?gold:'#d0c0dd',4+9*u));
      }
      glow(c,...point(u),32+69*u,red);disc(c,...point(u),4+11*u,white);
    }
    blast(c,tx,ty,t-start-2.1,113);
  }
  function dogfight(c,X,Y,t){
    const R=hypot(X,Y)+68,storm=gate(t,21,28,34,39);
    const damage=rise(t,45.9,46.23),spin=rise(t,47,62);
    const roll=0.5*sin(t*0.85)+tau*rise(t,8,12)-1.43*gate(t,13,16,18,22)
      +0.72*gate(t,24,28,31,35)-tau*2.7*spin;
    const nose=0.22-0.53*gate(t,1,5,8,12)+0.46*gate(t,20,25,31,38)-1.49*rise(t,47,59);
    const altitude=2580-2240*gate(t,1,10,18,27)+1190*rise(t,27,39)-2260*rise(t,48,65);
    pose(c,0,0,1,roll);
    heavens(c,R,t,665*Math.tan(nose),storm,0.61*damage);
    terrain(c,altitude,578*t,nose,true);
    c.restore();
    vapour(c,X,Y,t,1,storm);
    if(storm){
      for(let i=0;i<5;i++){
        const u=gate(t,24+i*2,24.3+i*2,24.44+i*2,25+i*2);
        if(!u)continue;
        const pts=many(19,j=>[(i%2?1:-1)*(258+noise(i*93+j)*140-11*j),-Y+72*j]);
        alpha(c,u,()=>{line(c,pts,'#999fff88',21);line(c,pts,white,5);});
        wash(c,X,Y,u*0.26,ice);
      }
    }
    // The outside formation breaks to let a hostile pass belly-first overhead.
    for(let j=3;j>=0;j--){
      const d=j%2?1:-1,far=j>1?1:0;
      const scatter=rise(t,2+j*0.44,6+j*0.44),returning=gate(t,12,17,20,24);
      const z=516+far*374+85*sin(t+j);
      const x=d*(186+far*241+scatter*3000-returning*2998);
      if(t<25&&abs(x)<2760)plane(c,j+1,[x,71+far*104+106*sin(t*0.64+j),z],0.7*sin(j+t),d*0.24,0,0.58);
    }
    // A hostile locks on through the storm. The HUD and actual missile
    // vectors share the same moving point of origin on the canopy.
    if(t>23&&t<36){
      const lock=gate(t,23,26,33,35);
      alpha(c,lock,()=>{
        const x=287*sin(t*0.91),y=84*cos(1.52*t)+115;
        plane(c,-1,[x,y,762],sin(t),PI,0,0.63);
        glow(c,x*0.87,-y*0.87,66,red);
      });
      for(let j=0;j<4;j++){
        const start=25+j*1.73;
        projectile(c,t,start,249*sin(start*0.91),-73*cos(start*1.52)-100,(j%2?1:-1)*(X+40),-48+126*sin(j));
      }
    }
    if(t<15){
      const rush=rise(t,3,10),z=lerp(1860,-210,rush);
      if(z>10){
        const x=164*sin(t*1.63),y=135+36*cos(t);
        plane(c,-1,[x,y,z],sin(t*0.74),PI,0,1.08);
        const p=flightCam.proj([x,y,z]);
        if(p)glow(c,p[0],p[1],min(106,57000/z),red,0.62);
      }
      projectile(c,t,4.4,-32,-93,362,178);
      projectile(c,t,6.3,74,-69,-405,131);
    }
    if(t>10&&t<28){
      const evasion=sin(0.82*t);
      for(const s of sides){
        const q=[s*123+281*evasion,115+88*cos(t+s),719+184*sin(t+s)];
        const p=flightCam.proj(q);
        alpha(c,gate(t,10,12,20,23),()=>plane(c,-1,q,evasion,0,0,0.59));
        if(t>14&&t<20)for(let i=0;i<6;i++){
          const u=frac(t*2.1+i/6);
          const aim=v=>[lerp(s*X,p[0],v),lerp(Y,p[1],v)];
          line(c,[aim(u),aim(u+0.076)],gold,5);glow(c,...aim(u),28,gold);
        }
        blast(c,...p,t-20.25,121);
      }
    }
    const clear=gate(t,33,36,37,40);
    wash(c,X,Y,clear*0.77);
    if(t>34&&t<50){
      const flyby=rise(t,36,45);
      plane(c,-1,[lerp(1290,-1789,flyby),113+47*sin(t),478],-0.61,-PI/2,0.11,1.35);
      projectile(c,t,40.92,92,-132,-X,77);
      // A second attacker comes through the glare and fires before veering off.
      const split=rise(t,43.87,45.88);
      alpha(c,gate(t,41,42.5,45,46),()=>plane(c,-1,
        [329+965*split,216+206*split,916-357*split],-0.41-split,PI-split,0,0.91));
      projectile(c,t,43.91,239,-157,0,-69);
    }
    wind(c,X,Y,t,0.86*gate(t,5,8,10,13)+0.64*storm+spin);
    return roll;
  }
  function trail({duration,pieces}){
    const {X,Y,shoot,vector,place}=theatre(),key=wingKey(vector);
    for(const piece of pieces)piece.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      const damage=rise(t,45.94,46.12),fail=rise(t,48,58),eject=rise(t,60.4,62.1);
      const roll=dogfight(b,X,Y,t);
      const hit=gate(t,45.9,46.1,46.6,49);
      const dy=hit*19*sin(t*49)+2.6*damage*sin(t*15)+2.6*Y*eject;
      pose(b,0,dy);
      canopy(b,X,Y,t,2*rise(t,59,60.5),damage);
      consoleDeck(b,X,Y,t,1,roll,1-fail*0.73,1,gate(t,2,3,9,10)+gate(t,39,41,58,60),fail);
      sight(b,t,1-rise(fail,0,0.35),roll,t>40);
      b.restore();
      key.firstElementChild.style.clipPath='inset(0 0 52% 0)';
      const [x,y,z]=socket(X,Y,1);
      place(key,x,y+dy,z*0.25,PI/2);
      if(damage){
        sparks(c,0,-82,t-46,244,gold);
        for(let i=0;i<5;i++)sparks(c,(i%2?1:-1)*282,Y-165,t-47-1.7*i,108,gold);
        alpha(c,gate(t,56,58,59.7,60.4),()=>{
          box(c,-159,-117,318,79,'#a30b29');label(c,0,-77,'▲ EJECT ▲',43,white);
        });
      }
      wash(c,X,Y,1-rise(t,0,1.56)+0.75*hit+rise(t,63,65),'#c1e6ff');
    },()=>{for(const piece of pieces)piece.style.visibility='';}).stop;
  }

  // The pilot is only seen from outside here. Keep the horizon, wreckage
  // and the tiny silhouette on different depths during the pull-back.
  function distant(c,X,Y,t){
    const u=rise(t,8,15.9),R=hypot(X,Y)+40;
    heavens(c,R,t,161-153*u,0,1);
    const x=210-169*u,y=-82+169*u;
    for(let j=0;j<48;j++){
      const p=frac(0.065*t+noise(j));
      cloud(c,2,(noise(j+90)*2-1)*X,Y-2.6*Y*p,134+noise(j+20)*410,0.31*gate(p,0,0.2,0.84,1));
    }
    glow(c,x,y,434,gold);disc(c,x,y,132-42*u,white);
    // Only scraps of the fighter follow him down.
    for(let j=0;j<30;j++){
      const v=frac(noise(j)+t*0.127),h=Y*(1-2*v),w=(noise(j+9)*2-1)*X;
      pose(c,w,h,1.6-u,j+4*t);
      poly(c,[[-9,-7],[6,-4],[5,12],[-4,8]],ink);
      glow(c,-6,-5,20,red,0.6);c.restore();
    }
    pose(c,x,y,1.21-1.032*u,0.14+0.76*sin(0.76*t));
    const shadow='#171426';
    disc(c,0,-49,14,shadow);box(c,-14,-40,28,53,shadow);
    for(const d of sides){
      const knee=[20*d,41+11*d];
      line(c,[[9*d,5],knee,[d*34+9,52+15*d]],shadow,13);
      line(c,[[10*d,-31],[d*38,-23+6*d],[d*55,-45+14*sin(t+d)]],shadow,9);
      disc(c,d*54,-45+14*sin(t+d),5,shadow);
      line(c,[[d*30+9,52+15*d],[d*39+9,55+15*d]],shadow,10);
    }
    line(c,[[0,-35],[-21,-63],[-18,-81],[-40,-106+15*sin(t*4)]],red,7);
    c.restore();
    vapour(c,X,Y,t,2,rise(t,13,16),0.21);
  }
  // A pilot's glove at arm's length. Articulate the fingers from the palm,
  // first reaching for the wreck, then opening to catch a feather.
  function glove(c,x,y,s,r,open){
    pose(c,x,y,s,r);
    const leather=fade(c,-96,-56,87,68,'#8195ae','#303750','#111326','#484762');
    for(let i=0;i<4;i++){
      pose(c,-57+i*38,-39+6*abs(1.4-i),1,(i-1.5)*(0.14+0.17*open));
      const l=[91,119,106,78][i]*(0.61+0.39*open);
      line(c,[[0,6],[0,-l]],ink,40);line(c,[[0,6],[0,-l]],leather,33);
      for(let j=1;j<=2;j++)line(c,[[-15,-l*j/3],[15,-l*j/3]],'#080f20',6);
      line(c,[[-11,-l+5],[-11,-l-5],[0,-l-12]],'#ecba98',4);
      c.restore();
    }
    path(c,'M-77 -36 Q-80 -63 -49 -59 L57 -57 Q82 -55 77 -11 L62 121 L-61 128Z',leather,ink,6);
    path(c,'M-53 -24 L42 -26 L61 15 L21 55 L-37 43Z','#151d30','#526280',4);
    path(c,'M-56 86 L-102 25 Q-139 -60 -104 -51 L-63 -3 L-18 15 L-18 92Z',leather,ink,5);
    path(c,'M-78 96 L66 103 L132 2170 L-149 2170Z',fade(c,-85,0,82,0,'#701638',red,'#470e26'),ink,6);
    box(c,-82,93,157,42,leather);box(c,-57,100,58,28,steelGradient(c));
    line(c,[[-61,157],[0,196],[63,157]],white,12);c.restore();
  }
  function feather(c,x,y,s,a,t){
    pose(c,x,y,s,a);
    const vane=fade(c,-34,-57,30,51,'#ffac70','#f83142','#a40430');
    for(const d of sides)for(let j=0;j<42;j++){
      const v=j/42,w=sin(PI*v)**0.63*38,h=89-v*194;
      const bend=17*sin(v*3+t);
      poly(c,[[bend,h],[bend+w*d,h-32+sin(j*2.4)*4],[bend+w*d*0.96,h-22],[bend,h+9]],
        j%6?vane:'#fa4a54');
    }
    line(c,many(41,i=>[17*sin(3*i/40+t),111-214*i/40]),'#ffd5a6',3);
    c.restore();
  }
  // A close-up of the existing hand frame. Fingers bend away from the
  // palm as the pilot lands. The hinge is the real left wrist of the rig.
  const fingertip=memo(()=>join(brick(0,0,-5,8,6,10,steel,1.3),
    brick(0,3,-5,5,1,7,ivory),at(lathe([[0,-4],[3,-4],[3,4],[0,4]],10,night),0,0,-10,0,0,PI/2)));
  const palm=memo(()=>join(brick(0,0,-13,44,7,31,steel,1.7),brick(-23,2,-11,12,9,17,steel,2)));
  const inset=memo(()=>join(brick(0,4,-14,29,2,19,night,0.6),
    ...sides.flatMap(d=>[brick(d*18,4,-13,4,2,22,ivory),brick(d*11,5,-13,1,1,15,nozzle)]),
    ...many(6,j=>brick(0,5.1,-8-j*2.4,17,0.6,1.8,steel,0.25)),
    ...sides.flatMap(d=>[-24,-4].map(z=>at(lathe([[0,0],[1.4,0],[1.15,1],[0,1]],8,night),d*18,4.5,z)))));
  function catchHand(c,P,wrist,t,L){
    const parts=M.faces(c,P,palm(),{at:wrist},L);
    for(let i=0;i<5;i++){
      const thumb=i===4,s=thumb?1.16:1-0.08*abs(1-i);
      let q=vec.add(wrist,thumb?[-24,2,-12]:[(i-1.5)*10.5,0,-28]);
      for(let j=0;j<(thumb?2:3);j++){
        const angle=0.12+j*0.28+(0.64+0.16*j)*gate(t,28+i*0.12,30,32,36);
        const R=M.turn(angle,thumb?0.63:(1.5-i)*0.12,0);
        parts.push(...M.faces(c,P,fingertip(),{at:q,R,scale:s},L));
        q=vec.add(q,vec.app(R,[0,0,-10]),s);
      }
    }
    M.paint(parts);
    draw(c,P,inset(),{at:wrist},L);
  }
  function falling(c,X,Y,t){
    if(t>=8&&t<16){distant(c,X,Y,t);return;}
    const R=hypot(X,Y)+23;
    pose(c,0,0,1,1.3*sin(t*0.68));
    heavens(c,R,t,-217,0,0.74);
    terrain(c,1920-93*t,360*t,-0.86,true);
    c.restore();
    const z=366+120*t;
    for(let j=16;j>=0;j--){
      const u=j/16;
      M.billow(c,weather[3](),145*sin(t*0.78)-192*u,145-748*u,63+97*u,0.84*(1-u),t+u);
    }
    plane(c,0,[z*0.22*sin(t*0.78),-z*0.21,z],t*2.1,t*0.82,t*1.6,0.73,false);
    wind(c,X,Y,t,0.93);
    const reach=gate(t,0.4,2.6,5.7,7.8);
    glove(c,212,Y+238-reach*(Y+62),0.84,-0.53,reach);
    vapour(c,X,Y,t,2,rise(t,6,8));
  }
  function relief(c,X,Y,t){
    // Two pairs overtake the pilot. A coloured wake curls out of the cloud
    // before the aircraft emerges, then narrows as it banks away.
    if(t<16||t>31)return;
    for(let j=3;j>=0;j--){
      const d=j%2?1:-1,high=j>1;
      const u=phase(t,16.5+j*0.63,26.8+j*0.64);
      if(!u||u===1)continue;
      const route=v=>{
        const dive=rise(v,0,0.59),peel=rise(v,0.64,1);
        return [d*(100+471*(1-dive)+166*peel),689*(1-dive)+(high?131:-23)-440*peel,516-274*dive+721*peel];
      };
      alpha(c,gate(u,0,0.19,0.84,1),()=>{
        for(let k=1;k<24;k++){
          const a=flightCam.proj(route(u-k*0.012)),b=flightCam.proj(route(u-(k-1)*0.012));
          line(c,[a,b],team[j+1]+'99',10+0.9*k);
        }
        plane(c,j+1,route(u),d*(0.5+u*1.4),0,0.66,0.38);
      });
    }
  }

  async function land({robot}){
    const scene=theatre(),{X,Y,k,place,vector,shoot}=scene,guard=guards(scene);
    const m=robot.getScreenCTM();if(!m)return;
    const rig=M.robotRig(11),look=M.robotLook();
    const body=vector(root.SentaiRobot.render(11,{cradle:false}),-200,-312,400,560);
    const L=M.lamps({amb:0.49,sky:'#ffd09c',ground:'#664488',rim:'#ffdc99',
      sun:{dir:[0.64,0.75,-0.35],power:1.52,col:'#ffe0b3'}});
    await shoot(63000,(b,c,t)=>{
      const R=hypot(X,Y)+55;
      for(const d of sides)guard(d,0,0,1,0,0);
      place(body,0,0,1,0,0);
      if(t<16){
        falling(b,X,Y,t);
        wash(c,X,Y,1-rise(t,0,1.3),'#c1e6ff');
        wash(c,X,Y,gate(t,7.62,7.99,8.05,8.55)+rise(t,15.2,16),'#ffdfbc');
        return;
      }
      const reach=rise(t,21,29),catching=gate(t,28.55,29.18,29.24,31);
      const glance=rise(t,30,35),lift=rise(t,42,50),lookUp=rise(t,42,47);
      const horizon=rise(t,47,52),sunset=rise(t,52,59),out=rise(t,59,63);
      const J=rig.solve({},{
        armL:[0.41+0.77*lift,0,0.09],foreL:[1.04+0.46*lift,0,0],
        armR:[0.23,0,-0.27],head:[-0.29+0.32*lift,-0.26,0]
      });
      const wrist=J.handL.at;
      // Descend onto the palm, compress with the catch and lift the gaze
      // from its knuckles to the hip frame, chest and open head cage.
      const eye=vec.add(wrist,[0,39+795*(1-reach)-8*catching,-17]);
      const target=[lerp(wrist[0],0,glance),lerp(wrist[1],224+267*lookUp,glance),lerp(wrist[2]-16,0,glance)];
      const P=space.aim(eye,target,0,{f:426+113*glance+93*lookUp});
      const h=lerp(-340,84,glance)+168*lookUp-103*horizon;
      heavens(b,R,t,h,0,1);
      for(let j=0;j<53;j++){
        const u=frac(noise(j)+t*0.009);
        cloud(b,2,(2*u-1)*(X+319),h+90+noise(j+41)*Y,127+183*noise(j+61),0.58);
      }
      const show=gate(t,21,25,47,52);
      if(show)alpha(b,show,()=>{
        // The hand close-up replaces the small left mitten on this rig.
        const faces=[];
        for(const p of rig.parts({}, {},J)){
          if(p.b!=='handL')faces.push(...M.faces(b,P,p.M,p.place,L,{look}));
        }
        M.paint(faces);
        catchHand(b,P,wrist,t,L);
      });
      vapour(b,X,Y,t,2,0.58*(1-rise(t,18,25))+gate(t,47,49,50,52));
      wind(b,X,Y,t,1-rise(t,27,29.3));
      relief(b,X,Y,t);
      wash(c,X,Y,1-rise(t,16,17.5),'#ffdfbc');
      wash(c,X,Y,catching*0.44,gold);
      if(t<31.5)for(const d of sides){
        const grip=gate(t,22,27.8,29.75,31.45);
        pose(c,0,0);c.scale(d,1);
        glove(c,294,Y+275-grip*(Y*0.65+243),0.81,-0.32,1-catching);
        c.restore();
      }
      // Two escorts carry the actual SVG hip guards into the pilot's sight.
      if(t>33&&t<52)for(const d of sides){
        const p=P.proj(rig.point(J,'hips',M.robotAt(40*d+200,312,-7)));
        if(!p)continue;
        const v=rise(t,33,40),away=rise(t,39.4,43);
        const x=lerp(d*(X+171),p[0],v),y=lerp(-Y-116,p[1],v)+149*sin(v*PI);
        const s=lerp(3.2,P.f/p[2],v);
        const jx=x+d*away*(X+616),jy=y-119-695*away;
        if(away<1){
          const z=412+529*away;
          line(b,[[jx,jy],[jx+d*67,jy-328]],d<0?ice:gold,12);
          plane(b,d<0?4:2,[jx*z/665,-jy*z/665,z],d*(0.25+away),d*away,0.27,0.37);
        }
        guard(d,x,y,s,d*0.72*(1-v),1-rise(t,47,50));
        sparks(c,p[0],p[1],t-40,97,gold);
      }
      // Above the cloud deck. The last red flight path is a single feather.
      if(t>49){
        const a=gate(t,49,52,59.5,62);
        alpha(c,a,()=>{
          const x=96-64*sunset,y=Y+206-(Y+24)*rise(t,49,53);
          glove(c,x,y,1.24,0.13,1);
          const u=rise(t,50.2,56.3),flutter=(1-u)*sin(2.1*t);
          feather(c,x+226*flutter,lerp(-Y-146,y+3,u),0.93,1.18+0.82*flutter,t);
          glow(c,x,y,189,gold,0.29*sunset);
        });
      }
      if(t>59){
        const s=m.a/k;
        const x=(m.e+m.a*200)/k-X,y=(m.f+m.d*312)/k-Y;
        const opacity=out;
        place(body,x,y,s,0,opacity);
        for(const d of sides)guard(d,x+d*40*s,y,s,0,opacity);
        b.canvas.style.opacity=String(1-out);
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:65000,wake:false,easing:'linear',trail,land};
  themes.jetman={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
