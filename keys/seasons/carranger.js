// Carranger — We Close at Six
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,cloud,puffs,ribbon,space,label}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot}=Math;
  const ink='#121731',cream='#fff8de',mint='#48f8d0',red='#ff374a',yellow='#ffcc32',orange='#fa7626';
  const sides=[-1,1],team=[red,'#2788ff','#18bb74',yellow,'#ff75ba'];
  const steel=(c,x,y,w,h)=>fade(c,x,y,x+w,y+h,ink,'#6588a8',cream,'#92afbd','#27334f');
  function wash(c,X,Y,a,col=cream){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function panel(c,x,y,w,h,col,r=8){
    const a=x-w/2,b=y-h/2;
    poly(c,[[a+r,b],[a+w-r,b],[a+w,b+r],[a+w,b+h-r],[a+w-r,b+h],[a+r,b+h],[a,b+h-r],[a,b+r]],col,ink,4);
  }
  function warning(c,x,y,w){
    box(c,x-w/2,y-11,w,22,ink);
    for(let j=0;j<floor(w/36);j++){
      const a=x-w/2+j*36;
      poly(c,[[a,y+11],[a+14,y-11],[a+31,y-11],[a+17,y+11]],yellow);
    }
  }
  function check(c,X,Y,q){
    if(!q)return;
    const cell=86;
    for(let j=-Math.ceil(Y/cell);j<=Y/cell;j++){
      const x=(1-q)*(X*2+cell)*(j%2?1:-1);
      for(let i=-Math.ceil(X/cell);i<=X/cell;i++)
        box(c,x+i*cell,j*cell,cell+1,cell+1,(i+j)%2?ink:cream);
    }
  }
  function pop(c,x,y,q,word,col=yellow,a=-0.14){
    if(q<=0||q>=1)return;
    const f=gate(q,0,0.11,0.79,1)*(1+0.28*sin(q*PI*3)*(1-q));
    pose(c,x,y,f,a);
    const w=64+word.length*23;
    const points=Array.from({length:30},(_,j)=>{
      const v=j*tau/30,r=j%2?0.71:0.93+noise(j)*0.32;
      return [w*cos(v)*r,104*sin(v)*r];
    });
    poly(c,points.map(([x,y])=>[x+11,y+12]),ink);
    poly(c,points,col,ink,6);
    label(c,4,22,word,54,cream);label(c,0,17,word,54,ink);
    c.restore();
  }
  function sparks(c,x,y,u,col=yellow,r=299){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u;
    glow(c,x,y,r*(1-u),col);
    for(let j=0;j<76;j++){
      const a=2.4*j,d=r*(0.4+noise(j));
      const at=v=>polar(x,y+v*v*196,a,d*(1-(1-v)**3));
      line(c,[at(u*0.64),at(u)],j%2?col:cream,1+noise(j+6)*5);
    }
    c.restore();
  }
  function tire(c,x,y,r,a){
    pose(c,x,y,r/68,a);
    disc(c,0,0,68,ink);ring(c,0,0,53,'#384159',13);
    for(let j=0;j<24;j++)line(c,[polar(0,0,j*PI/12,61),polar(0,0,j*PI/12+0.08,66)],'#69718b',4);
    disc(c,0,0,39,steel(c,-32,0,66,0));disc(c,0,0,28,ink);
    for(let j=0;j<5;j++)line(c,[[0,0],polar(0,0,j*tau/5,29)],cream,8);
    disc(c,0,0,11,red);c.restore();
  }
  function wrench(c,x,y,s,a){
    pose(c,x,y,s,a);
    path(c,'M-11 73 L-12 -37 Q-55 -51 -20 -98 L-16 -65 L10 -61 L23 -95 Q51 -56 13 -37 L11 73 Q0 99 -11 73Z',
      steel(c,-26,0,53,0),ink,4);
    line(c,[[0,-25],[0,43]],'#425372',6);disc(c,0,66,7,ink);c.restore();
  }
  function cat(c,x,y,s,t,awake=0,quiet=false){
    pose(c,x,y,s);
    oval(c,0,17,95,17,ink);
    pose(c,0,0,1);c.scale(1,1+0.05*sin(t*3));
    oval(c,8,-10,73,36,orange);
    for(let j=0;j<3;j++)poly(c,[[j*18,-42],[j*18+8,-20],[j*18+12,-43]],'#a43821');
    pose(c,60,-6,1,0.18*sin(t*3));
    c.translate(-60,6);
    path(c,'M60 -6 Q106 -44 94 -72',null,ink,19);
    path(c,'M60 -6 Q106 -44 94 -72',null,orange,12);
    disc(c,94,-72,8,cream);c.restore();
    pose(c,-37,-21-awake*25,1,-0.12+awake*0.18);
    path(c,'M-39 6 L-36 -44 L-15 -27 Q0 -31 16 -27 L36 -44 L39 8 Q36 37 0 33 Q-35 37 -39 6',orange,ink,4);
    oval(c,0,14,29,16,cream);
    for(const d of sides){
      if(awake>0.4){disc(c,d*17,-2,13,cream);disc(c,d*17,-2,7,ink);}
      else line(c,[[d*8,-1],[d*17,3],[d*26,-2]],ink,4);
      for(let j=0;j<2;j++)line(c,[[d*22,10+j*6],[d*54,5+j*15]],ink,2);
    }
    poly(c,[[-6,8],[6,8],[0,14]],ink);c.restore();c.restore();
    if(!awake&&!quiet)for(let j=0;j<3;j++){
      const u=frac(t*0.52+j/3);
      label(c,-63+32*u,-65-u*81,'z',19+19*u,cream);
    }
    c.restore();
  }
  function worker(c,x,y,s,i,t,job){
    const col=team[i],beat=sin(t*7+i);
    pose(c,x,y,s);
    for(const d of sides){
      const dx=d*18+beat*6;
      line(c,[[d*13,-39],[dx,-9],[dx+d*9,-7]],ink,16);
      line(c,[[d*13,-39],[dx,-15]],col,10);
    }
    pose(c,0,-34,1,beat*0.09);
    panel(c,0,-20,52,51,col);
    box(c,-23,-23,46,7,cream);box(c,-8,-28,15,16,ink);
    disc(c,0,-65,32,ink);
    panel(c,0,-63,54,27,'#354361',9);
    for(const d of sides)disc(c,d*11,-61,4,mint);
    path(c,'M-36 -75 Q-29 -119 9 -103 Q33 -99 34 -74 L46 -71 L43 -65 L-36 -68Z',col,ink,4);
    line(c,[[-18,-89],[2,-94]],cream,4);
    const hand=[36+beat*13,-24+beat*15];
    line(c,[[-22,-32],[-29,-11],hand],ink,13);
    if(job==='sweep'){
      line(c,[[6,-65],hand,[68+beat*26,25]],'#e08a43',7);
      panel(c,66+beat*26,28,58,17,yellow,3);
    }else wrench(c,...hand,0.46,beat*0.54);
    disc(c,...hand,10,cream);c.restore();c.restore();
  }
  // A little service street with the shop open to the evening sky.
  function street(c,X,Y,t){
    box(c,-X,-Y,2*X,Y*2,fade(c,0,-Y,0,150,'#283f91','#fd7894','#ffdf79'));
    glow(c,235,-305,298,yellow);disc(c,235,-305,99,cream);
    for(let i=0;i<8;i++)cloud(c,(frac(noise(i)+t*0.027)-0.5)*(2*X+431),-Y*noise(i+3),1.2,'#ffdcbf','#c46992');
    for(let j=-9;j<=9;j++){
      const x=j*137,h=83+noise(j+4)*279;
      box(c,x,-h,136,h+300,j%2?'#43386a':'#2c3564');
      for(let i=0;i<24;i++)box(c,x+9+i%4*32,-h+13+floor(i/4)*41,19,21,i%3?'#ffca74':'#56487b');
    }
    box(c,-X,113,2*X,Y,fade(c,0,113,0,Y,'#594565',ink));
    for(let j=-12;j<=12;j++)line(c,[[j*94,114],[j*282,Y]],'#977494',3);
    for(let j=-7;j<=7;j++)box(c,j*181,258,95,12,cream);
  }
  function rack(c,x,y,d,t,jump){
    pose(c,x,y);c.scale(d,1);
    panel(c,0,0,198,377,'#16425a');
    for(let i=0;i<13;i++)for(let j=0;j<8;j++)disc(c,-83+j*24,i*28-172,3,ink);
    for(let i=0;i<3;i++){
      const lift=jump*abs(sin(t*5+i))*164;
      wrench(c,(i-1)*56,-112-lift,0.58,jump*t*2);
      panel(c,-52+i*52,17-lift,41,69,team[i+1],3);
      box(c,-60+i*52,0-lift,16,32,cream);
    }
    warning(c,0,65,193);
    for(let i=0;i<3;i++){
      panel(c,0,92+i*34,187,33,red,2);
      box(c,-45,87+i*34,90,5,cream);
    }
    c.restore();
  }
  function garage(c,X,Y,t,open,pan=0,shake=0,jump=0){
    street(c,X,Y,t);
    const P=space.aim([pan*212,91,-794],[0,0,146],0,{f:740});
    pose(c,shake,0,1,shake*0.003);
    const face=(pts,col)=>space.face(c,P,pts,col,ink,3);
    const seg=(a,b,col,w)=>space.seg(c,P,a,b,col,w);
    for(let j=8;j>=0;j--){
      const z=202*j-585;
      face([[-682,-306,z],[682,-306,z],[682,-306,z+202],[-682,-306,z+202]],j%2?'#35516b':'#344361');
      face([[-682,475,z],[682,475,z],[682,475,z+202],[-682,475,z+202]],'#182943');
      for(let i=-4;i<=4;i++)seg([i*148,-304,z],[i*148,-304,z+202],i%2?yellow:ink,4);
      for(const d of sides){
        const x=d*651;
        face([[x,-306,z],[x,475,z],[x,475,z+202],[x,-306,z+202]],j%2?'#196279':'#1b445f');
        seg([x,-300,z],[x,472,z],red,24);
        seg([x,208,z],[x,208,z+202],cream,9);
        seg([d*210,462,z+21],[d*210,462,z+164],mint,15);
        seg([x,280,z],[d*408,466,z],yellow,14);
      }
    }
    for(const d of sides){
      const x=d*403;
      panel(c,x,0,56,706,'#ad2035');
      box(c,x-11,-308,20,587,steel(c,x-10,0,20,0));
      for(let j=-5;j<=5;j++)disc(c,x,55*j,6,ink);
      warning(c,x,308,74);
      panel(c,x,344,122,61,red);
    }
    for(const d of sides){
      const side=rise(X,535,689);
      if(side)rack(c,d*(X-107),69,d,t,jump);
      else if(Y>672){
        pose(c,d*324,lerp(511,Y-157,0.69),0.78);
        rack(c,0,0,d,t,jump);c.restore();
      }
    }
    const bottom=lerp(371,-329,open);
    box(c,-443,-Y,886,Y+bottom,fade(c,-443,0,886,0,'#30526c','#91b4c4','#25425c'));
    for(let y=bottom;y>-Y;y-=37)line(c,[[-441,y],[441,y]],ink,5);
    warning(c,0,bottom,878);
    panel(c,0,-391,898,116,red);
    panel(c,0,-391,514,91,ink);
    label(c,0,-377,'PIT STOP',56,cream);
    for(const d of sides)for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      box(c,d*346-67+i*27,-431+j*27,27,27,(i+j)%2?cream:ink);
    }
    if(Y>552){
      // Keep the skyline above the shop on portrait screens.
      const h=Y-448;
      box(c,-X,-Y,X*2,h,fade(c,0,-Y,0,-448,'#232454','#fe7087','#ffb377'));
      for(let i=-5;i<6;i++){
        const ht=h*(0.19+0.55*noise(i+11));
        box(c,i*110,-448-ht,109,ht,'#283660');
        for(let k=0;k<floor(ht/37);k++)for(let l=0;l<4;l++)
          box(c,i*110+9+l*24,-478-k*37,14,18,(i+l+k)%3?yellow:'#55669c');
      }
      pose(c,0,-448-h*0.46,min(1.36,h/331),0.09*sin(t*2));
      for(const d of sides)line(c,[[d*128,0],[d*128,158]],ink,14);
      tire(c,0,0,141,t*0.74);
      panel(c,0,0,389,103,ink);
      for(const d of sides)for(let j=0;j<11;j++)disc(c,(j-5)*34,d*43,4,j%3===floor(t*6)%3?red:cream);
      label(c,0,22,open>0.56?'OPEN':'CLOSED',65,open>0.56?mint:red);
      c.restore();
    }
    if(open>0.6){
      glow(c,0,-391,251,mint,0.35+0.2*sin(t*7));
      for(const d of sides)line(c,[[d*188,-407],[d*220,-407]],mint,11);
    }
    c.restore();
  }
  function car(c,x,y,s,t,wreck,roll=0){
    pose(c,x,y,s,roll);
    oval(c,0,6,208,24,'#151027aa');
    for(const d of sides){
      pose(c,d*133,-121,1,d*0.26);
      panel(c,0,0,34,146,steel(c,-17,0,34,0));
      if(wreck)puffs(c,0,-72-116*frac(t),65,frac(t),d+8,'#645e74');
      c.restore();
    }
    pose(c,0,-53,1,wreck*0.11);
    path(c,'M-118 -58 Q-114 -193 -18 -179 Q83 -183 100 -47Z',
      fade(c,0,-181,0,-59,mint,'#3783a8',ink),ink,6);
    // The three customers share one dangerously overcrowded bubble roof.
    for(let j=-1;j<=1;j++){
      const y=-91-26*cos(t*5+j);
      pose(c,j*57-9,y,1,j*0.16);
      line(c,[[0,-17],[7,-49]],ink,4);disc(c,7,-49,7,yellow);
      oval(c,0,0,29,33,j?mint:yellow);
      disc(c,0,-4,18,cream);disc(c,6*sin(t*4+j),-3,10,ink);
      line(c,[[-8,19],[9,19]],ink,4);c.restore();
    }
    path(c,'M-217 -88 L-109 -93 L-68 -65 L151 -63 L207 -32 L201 27 L-185 27Z',
      fade(c,0,-81,0,31,'#ffadec','#ae34d2','#551f91'),ink,7);
    path(c,'M-110 -49 L42 -16 L8 -36 L159 -20 L-31 5 L-10 -11Z',yellow);
    for(let j=0;j<6;j++)box(c,-49+j*17,-64,11,19,ink);
    panel(c,186,-19,54,26,cream);
    panel(c,24,23,410,21,steel(c,0,10,0,22));
    if(wreck)path(c,'M61 -63 L90 -44 L65 -28 L94 -2 L95 31',null,ink,7);
    c.restore();
    tire(c,-121,-48,58,t*7);
    tire(c,131+17*wreck,-48+33*wreck,58,t*8);
    c.restore();
  }
  function motor(c,t,power){
    pose(c,0,141+power*9*sin(t*54));
    for(const d of sides){
      pose(c,d*148,-66,1,d*0.57);
      for(let j=0;j<3;j++){
        const x=j*49-50,y=power*29*sin(t*27+j*2);
        panel(c,x,y-24,41,97,steel(c,x-21,0,41,0));
        panel(c,x,y-62,48,29,red);
        box(c,x-14,y-83,28,11,yellow);
      }
      c.restore();
      for(let j=0;j<5;j++){
        const u=frac(t*1.14+j*0.2);
        if(power)puffs(c,d*(247+u*116),-126-u*163,68*power,u,j,power>0.86?'#ffbf4e':'#aab2c9');
      }
    }
    panel(c,0,31,342,163,steel(c,-160,0,331,0));
    panel(c,0,31,301,130,ink);
    for(const d of sides)tire(c,d*94,35,51,t*16*power);
    disc(c,0,6,77,ink);ring(c,0,6,69,cream,6);
    for(let j=0;j<=16;j++){
      const a=PI*(0.83+j*0.08);
      line(c,[polar(0,6,a,45),polar(0,6,a,60)],j>12?red:mint,6);
    }
    line(c,[[0,6],polar(0,6,PI*(0.83+power*1.23),55)],red,7);
    disc(c,0,6,9,cream);label(c,0,38,'RPM',18,cream);c.restore();
  }
  function helmet(sc){
    const g=sc.vector(root.SentaiRobot.render([17],{cradle:false}),-34,-30,68,60);
    g.firstElementChild.setAttribute('viewBox','166 42 68 60');
    g.firstElementChild.setAttribute('overflow','hidden');
    return (x,y,s,a,opacity,flatten,turn=1)=>{
      sc.place(g,x,y,s,a,opacity,flatten);
      g.firstElementChild.setAttribute('transform','scale('+turn+' 1)');
    };
  }
  // The wrist coordinate is also the contact point for either tool.
  function arm(c,X,d,x,y,q,t,tool){
    if(q<=0)return;
    const end=mix([d*(X+213),-306],[x,y],q);
    const elbow=[d*lerp(X+135,X*0.67+53*cos(t*2),q),-236+81*sin(t*1.77)];
    for(const p of [[[d*(X+94),126],elbow],[elbow,end]]){
      line(c,p,ink,84);line(c,p,yellow,66);line(c,p,ink,33);line(c,p,'#98b6c9',18);
    }
    tire(c,...elbow,59,t);
    pose(c,...end,1);c.scale(d,1);
    panel(c,0,0,73,78,red);disc(c,0,0,23,ink);disc(c,0,0,12,mint);
    if(tool==='brush'){
      for(let j=0;j<12;j++){
        const a=t*16+j*tau/12;
        line(c,[[-34,0],polar(-34,0,a,75)],j%2?mint:cream,19);
      }
      disc(c,-34,0,22,ink);
    }else{
      panel(c,-54,0,43,31,steel(c,0,-15,0,30),4);
      if(tool==='claw')for(const e of sides)line(c,[[-61,0],[-83,e*37],[-122,e*37]],ink,18);
    }
    c.restore();
  }
  function barrel(c,x,y,a){
    pose(c,x,y,1,a);
    panel(c,0,-89,122,179,fade(c,-63,0,126,0,'#751735',red,'#ff9282',red,'#5f172a'));
    for(let j=0;j<3;j++)panel(c,0,-26-j*65,132,13,ink,3);
    warning(c,0,-67,113);label(c,0,-110,'OIL',26,cream);
    oval(c,0,-176,60,12,ink);oval(c,0,-178,56,9,'#b44444');c.restore();
  }
  function signal(c,x,y,a,t){
    pose(c,x,y,1,a);box(c,-12,-203,24,215,steel(c,-12,0,24,0));
    panel(c,0,-255,93,230,yellow);panel(c,0,-255,78,215,ink);
    for(let j=0;j<3;j++){
      const col=[red,yellow,mint][j],lit=floor(t*5)%3===j;
      disc(c,0,-322+j*67,27,lit?col:deep(col,0.81));
      if(lit)glow(c,0,-322+j*67,79,col);
    }
    c.restore();
  }
  function scrub(c,x,y,t,d){
    pose(c,x,y);
    panel(c,0,0,68,512,steel(c,-34,0,68,0));
    for(let j=0;j<36;j++){
      const f=sin(t*22*d+j*0.26);
      line(c,[-1,1].map(n=>[n*(88+27*f),j*12-213+n*8*f]),j%2?'#38d9e3':'#2863bf',16);
    }
    c.restore();
  }

  const {aim,face,seg,solid,paint,farPoint}=space;
  const {rgba,ramp}=root.SentaiKeyTurnKit.canvas;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const optics={f:632,near:14},pink='#ff609e',navy='#080d25';
  function alpha(c,q,draw){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);draw();c.restore();
  }
  function cuts(c,X,Y,t,list){
    for(const at of list)if(abs(t-at)<0.29)wash(c,X,Y,1-rise(abs(t-at),0,0.29),ink);
  }
  function shine(c,x,y,r,col){
    glow(c,x,y,r*2,col,0.57);
    poly(c,seq(8,i=>polar(x,y,i*PI/4,i%2?r*0.12:i%4?r:r*1.7)),cream);
  }
  function neon(c,x,y,w,h,text,col,size){
    panel(c,x,y,w+12,h+12,ink);
    panel(c,x,y,w,h,col);
    panel(c,x,y,w-14,h-14,navy);
    label(c,x,y+size*0.32,text,size,col);
    for(const d of sides)disc(c,x+d*(w/2-19),y,4,cream);
  }
  function sign(c,x,y,s,q,t){
    pose(c,x,y,s,0.06*sin(t*3));
    for(const d of sides)line(c,[[0,-156],[d*167,0]],ink,9);
    disc(c,0,-156,13,steel(c,-10,-166,18,21));
    c.scale(1,max(0.045,abs(cos(q*PI))));
    neon(c,0,0,423,132,q>0.5?'CLOSED':'OPEN',q>0.5?red:mint,78);
    c.restore();
  }
  // The road grid has two continuous axes. The camera can start a block
  // away, bank through an intersection and look back down the same street.
  const block=1500;
  const blocks=[];
  for(let i=-2;i<=4;i++)for(let j=-4;j<=3;j++){
    for(let k=0;k<8;k++){
      const seed=800+i*132+j*13+k;
      const x=i*block+385+365*(k%3),z=j*block+385+365*floor(k/3);
      const h=95+noise(seed)*440+(k===4?327:0);
      blocks.push({x,z,h,seed,col:['#6267a5','#a44b73','#346ea0','#58568a'][floor(noise(seed+1)*4)]});
    }
  }
  function sky(c,P,R,t){
    const h=P.horizon;
    box(c,-R,-R,2*R,2*R,fade(c,0,h-1390,0,h+120,navy,'#2f276c','#994582','#ff8367','#ffe3ac'));
    const sun=farPoint(P,0.25,0.31);
    if(sun&&sun[2]>20000){
      const [x,y]=sun;
      glow(c,x,y,519,orange,0.83);
      disc(c,x,y,129,fade(c,0,y-123,0,y+126,cream,yellow,pink));
      for(let j=0;j<6;j++){
        const w=Math.sqrt(129**2-(j*19)**2);
        box(c,x-w,y+j*19,2*w,j+2,'#d55772');
      }
    }
    for(let i=0;i<74;i++){
      const p=farPoint(P,i*2.4,0.13+noise(i+9)*0.84);
      if(p)disc(c,p[0],p[1],1.6,cream);
    }
    for(let i=0;i<52;i++){
      const x=((i/52-P.yaw/tau+1)%1*2-1)*R;
      const top=h-30-185*noise(i+70);
      box(c,x,top,R*0.048,h-top+4,'#492f60');
      if(i%3===1)line(c,[[x,top],[x,top-47]],pink,2);
    }
    box(c,-R,h,2*R,max(0,R-h),fade(c,0,h,0,h+744,'#633758','#272345',navy));
  }
  function road(c,P,across,k,center){
    const pt=(a,b,y=0)=>across?[b,y,k*block+a]:[k*block+a,y,b];
    const strip=(a,b,z,end,col)=>face(c,P,[pt(a,z),pt(b,z),pt(b,end),pt(a,end)],col);
    strip(-211,211,center-4400,center+4400,'#302e4c');
    for(const d of sides){
      const at=d*193;
      strip(at-4,at+4,center-4200,center+4200,yellow);
      strip(at+12*d,at+48*d,center-4200,center+4200,'#8a7792');
      for(let i=-19;i<=19;i++){
        const z=floor(center/150)*150+i*150;
        strip(d*88-3,d*88+3,z,z+78,cream);
        strip(d*178-4,d*178+4,z,z+111,d>0?pink:mint);
      }
    }
  }
  function city(c,X,Y,P,t,bank=0,extras=[],plaza=0){
    const R=hypot(X,Y)+8;
    pose(c,0,0,1,bank);sky(c,P,R,t);
    const items=extras.slice();
    const [cx,,cz]=P.pos;
    for(const across of [false,true]){
      const k=Math.round((across?cz:cx)/block);
      for(let i=k-1;i<=k+1;i++)road(c,P,across,i,across?cx:cz);
    }
    for(const {x,z,h,seed,col} of blocks){
      if(plaza&&hypot(x,z)<plaza)continue;
      const [sx,sy,d]=P.view([x,h/2,z]);
      if(d < -240||d>3840||abs(sx)>max(0,d)*R/P.f+320||abs(sy)>max(0,d)*R/P.f+h)continue;
      const distance=hypot(x-cx,z-cz),accent=team[seed%5];
      const building={x0:x-137,x1:x+137,z0:z-137,z1:z+137,y1:h,seed};
      items.push({d:distance,draw:()=>{
        solid(c,P,building,{pal:[ink,col,light(col,0.45)],lit:0.85,lamp:'#ffe4ac',heat:0.41},distance);
        if(distance>2100)return;
        solid(c,P,{x0:x-68,x1:x+68,z0:z-68,z1:z+68,y0:h,y1:h+39,seed,plain:true},
          {pal:[ink,'#505c88','#92a4ce']},distance);
        for(const d of sides){
          const xFace=abs(x-cx)>abs(z-cz),side=xFace?Math.sign(cx-x):Math.sign(cz-z);
          const pt=(u,v)=>xFace?[x+138*side,v,z+u]:[x+u,v,z+138*side];
          seg(c,P,pt(-137,45+d*5),pt(137,45+d*5),d>0?cream:accent,3);
          seg(c,P,pt(131*d,0),pt(131*d,h),accent,2);
          if(d<0||seed%3||h<155)continue;
          const q=P.proj(pt(0,103));
          if(!q||q[2]<100)continue;
          pose(c,q[0],q[1],P.f/q[2]);
          neon(c,0,0,186,59,['GAS','24 H','RAMEN','PIT','PARTS'][seed%5],accent,30);
          c.restore();
        }
      }});
    }
    paint(items);
    c.restore();
  }
  function van(c,P,x,z,col,t){
    const view=P.view([x,32,z]);
    if(view[2]<65)return;
    const body=(w,y0,y1,r,pal)=>solid(c,P,{x0:x-w,x1:x+w,z0:z-r,z1:z+r,y0,y1,seed:1,plain:true},{pal},view[2]);
    body(42,7,41,80,[deep(col,0.75),col,cream]);
    body(38,41,69,49,[ink,'#366493',iceBlue]);
    body(40,69,73,52,[ink,col,cream]);
    for(const dx of [-35,35])seg(c,P,[x+dx,40,z-49],[x+dx,70,z-49],ink,2);
    const end=z+81*Math.sign(P.pos[2]-z);
    const plate=P.proj([x,22,end]);
    if(plate){
      pose(c,plate[0],plate[1],P.f/plate[2]);
      box(c,-12,-5,24,10,cream);box(c,-8,-2,16,4,ink);
      c.restore();
    }
    seg(c,P,[x-41,13,end],[x+41,13,end],ink,6);
    for(const d of sides){
      const p=P.proj([x+28*d,28,end]);
      if(!p)continue;
      const s=P.f/p[2];
      disc(c,p[0],p[1],7*s,red);glow(c,p[0],p[1],26*s,red);
      const q=P.proj([x+40*d,10,end]);
      if(q)tire(c,q[0],q[1],11*s,t*7);
    }
  }
  const iceBlue='#83dafa';
  // An alien hot rod with fold-out thrusters. The dented car remains
  // once the flight hardware has come off in the roof.
  function saucer(c,x,y,s,t,angle,fold){
    pose(c,x,y,s,angle);
    for(const d of sides){
      pose(c,d*97,-63,1,d*(0.09+fold*1.12));c.scale(d,1);
      path(c,'M0 -51 L177 -92 L281 -184 L256 -22 L67 13Z',steel(c,0,-170,37,190),ink,7);
      path(c,'M46 -48 L177 -78 L258 -141 L214 -28 L93 -19Z','#872ac7',ink,4);
      for(let i=0;i<3;i++)line(c,[[102+29*i,-37],[127+29*i,-65]],mint,9);
      panel(c,172,-23,119,82,steel(c,0,-61,0,82));
      panel(c,172,12,99,21,ink);
      const len=98+22*sin(t*21+d);
      poly(c,[[128,19],[172,19+len],[215,19]],fade(c,0,19,0,len,cream,mint,'#1279da00'));
      glow(c,172,18,96,mint);c.restore();
    }
    car(c,0,0,1,t,0);
    c.restore();
  }
  function clock(c,x,y,s,t){
    pose(c,x,y,s);
    disc(c,0,0,143,ink);disc(c,0,0,136,steel(c,-90,-102,180,213));
    disc(c,0,0,119,cream);
    for(let i=0;i<60;i++){
      const a=i*tau/60;
      line(c,[polar(0,0,a,109),polar(0,0,a,i%5?103:92)],ink,i%5?2:6);
    }
    line(c,[[0,0],[0,66]],ink,14);line(c,[[0,0],[0,-86]],ink,9);
    line(c,[[0,0],polar(0,0,-PI/2+min(t-5,0)*tau/60,100)],red,4);
    disc(c,0,0,10,red);
    c.restore();
  }
  function card(c,x,y,s,i,q){
    pose(c,x,y,s);
    panel(c,0,0,159,227,cream);
    box(c,-71,-99,142,42,team[i]);label(c,0,-69,'0'+(i+1),33,ink);
    for(let j=0;j<6;j++)line(c,[[-63,-39+j*24],[63,-39+j*24]],'#94899a',2);
    if(q>0.5){
      pose(c,0,27,1,-0.2);panel(c,0,0,121,49,red);
      label(c,0,10,'18:01',30,cream);c.restore();
    }
    c.restore();
  }
  // The five time cards stamp in sequence as the crew clocks back in.
  function timeClock(b,c,X,Y,t,u){
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,navy,'#305366',ink));
    for(let i=-8;i<=8;i++)box(b,i*147,-Y,8,Y*2,'#14283f');
    panel(b,0,-32,817,615,steel(b,-390,0,780,0));
    panel(b,0,-32,774,571,'#28435a');
    neon(b,0,-232,540,96,'OVERTIME',yellow,55);
    for(let i=0;i<5;i++){
      const q=phase(u,1.4+i*1.05,2.36+i*1.05);
      const x=(i-2)*145,h=gate(q,0,0.41,0.53,1);
      card(b,x,-46+h*129,0.81,i,q);
      worker(c,x+13,375+31*h,0.95,i,t-h*0.11);
      sparks(c,x,51,phase(q,0.38,0.93),team[i],89);
    }
    panel(b,0,150,747,189,ink);warning(b,0,66,737);
    for(let i=0;i<5;i++){
      const on=u>1.87+i*1.05;
      disc(b,(i-2)*145,149,29,on?mint:'#423d60');
      if(on)glow(b,(i-2)*145,149,71,mint);
    }
  }


  async function charge({rotor}){
    const {X,Y,k,place,shoot,vector}=theatre(),r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*116/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('carranger','after'),-120,-116,240,545);
    await shoot(48000,(b,c,t)=>{
      const enter=rise(t,0,2.2),seat=rise(t,34,38.3),turn=rise(t,40,41.2);
      const p=mix(start,mix([-X+91,-Y+102],[0,-148],seat),enter);
      place(key,...p,lerp(r.width/240/k,0.37+0.77*seat,enter),turn*PI/2,1);
      b.globalAlpha=c.globalAlpha=enter;
      if(t<10){
        const close=rise(t,5,6.1);
        garage(b,X,Y,t,1-rise(t,5.8,9.1),0.35*sin(t*0.47));
        clock(b,0,-155,1,t);
        for(let j=0;j<5;j++){
          const go=rise(t,5.4+j*0.31,8.1+j*0.31);
          const x=(j-2)*142+go*(X+477);
          worker(b,x,162-abs(sin(t*11))*19*go,1.12,j,t);
        }
        sign(c,0,238,0.88,close,t);
        cat(c,-280,363,1.21,t);
      }else if(t<19){
        // Follow the falling car from roof level down to the street.
        const u=t-10,q=rise(u,0,9),z=lerp(-4290,-400,q);
        const P=aim([371*sin(u*0.72),1040-888*q,z],[0,688-583*q,z+970],0,optics);
        city(b,X,Y,P,t,0.19*sin(u*1.18));
        const x=sin(u*1.57)*236,y=sin(u*2.13)*119-123+rise(u,6.4,9)*473;
        for(const d of sides)ribbon(b,seq(24,j=>[x+d*70+86*sin(j*0.08),y-80-j*33]),24,mint,0.42);
        saucer(c,x,y,0.35+0.65*q,t,0.37*cos(u*1.57)+tau*rise(u,3.6,5.9),rise(u,5.5,8));
        pop(c,118,-264,phase(u,5.6,7.5),'BRAKE!',cream);
      }else if(t<27){
        const u=t-19,hit=rise(u,0,1.4),shock=gate(u,1.22,1.45,1.66,2.66);
        garage(b,X,Y,t,rise(u,2.6,5),0,shock*17*cos(t*38),shock);
        // A torn opening in the corrugated shutter, with the night sky behind it.
        pose(b,0,-244,hit);
        poly(b,seq(34,i=>{
          const [x,y]=polar(0,0,i*tau/34,(i%2?244:309)+31*noise(i));
          return [x,y*0.46];
        }),navy,cream,7);
        for(let j=0;j<16;j++)disc(b,418*noise(j)-209,142*noise(j+2)-71,2,cream);
        b.restore();
        const y=lerp(-Y-250,257,hit)-129*abs(sin((u-1.4)*5))*gate(u,1.4,1.55,1.95,3.6);
        car(b,0,y,1.49,t,hit,0.1*sin(u*3)*(1-hit));
        for(let j=0;j<19;j++){
          const v=phase(u,1.34,3.66+noise(j));
          if(v===0||v===1)continue;
          const d=j%2?1:-1;
          pose(c,d*(135+v*(X*0.85+noise(j)*300)), -240-203*sin(v*PI)+v*v*(Y+411),1,v*12);
          panel(c,0,0,36+67*noise(j),22,steel(c,0,-11,0,22));c.restore();
        }
        sparks(c,0,213,phase(u,1.4,2.8),yellow,482);
        pop(c,0,-147,phase(u,1.45,3.1),'CRUNCH!',yellow);
        for(let i=0;i<5;i++)worker(c,(i-2)*154+(1-rise(u,4+i*0.23,5.1+i*0.23))*(X+420),422,1.09,i,t);
        pop(c,0,-101,phase(u,5.7,7.9),'...OPEN?',cream);
        cat(c,-296,280,1,t);
      }else if(t<34){
        timeClock(b,c,X,Y,t,t-27);
      }else{
        const power=rise(t,40,42),rev=gate(t,41,42,45,47);
        garage(b,X,Y,t,1,0.18*sin(t),rev*sin(t*42)*6,rev*0.52);
        for(let j=0;j<5;j++){
          const a=-PI*0.5+(j-2)*0.71;
          const [x,y]=polar(0,-117,a,226);
          disc(b,x,y,23,ink);disc(b,x,y,16,team[j]);
          glow(b,x,y,98,team[j],power);
        }
        motor(b,t,power);
        for(const d of sides){
          arm(b,X,d,251*d,-56,gate(t,35,37,40.5,42),t,'claw');
          sparks(c,d*244,116,phase(t,41.1,43),orange,268);
          tire(c,d*(273+rise(t,43,47)*X),311-512*rise(t,42,46),89,t*7);
        }
        pop(c,0,355,phase(t,42.1,44.4),'VROOM!',mint);
        check(c,X,Y,rise(t,47.1,48));
      }
      cuts(c,X,Y,t,[10,19,27,34]);
    }).finished;
  }
  // The shop's service lane, the car wash and the underside of the
  // transporter are built around the same moving, low-mounted camera.
  function lane(c,X,Y,t,u,mode){
    const washMode=mode==='wash',truck=mode==='truck';
    const R=hypot(X,Y),z=u*(truck?537:304);
    const h=truck?39+15*cos(u*2):100+38*sin(u*1.4);
    const P=aim([sin(u*1.67)*(truck?17:54),h,z],[0,truck?46:139,z+741],0,optics);
    const col=truck?orange:washMode?mint:yellow;
    pose(c,0,0,1,0.087*sin(u*2));
    sky(c,P,R,t);
    const w=truck?137:267,H=truck?116:427;
    const flat=(pts,color)=>face(c,P,pts,color,ink,1.4);
    const segment=truck?164:248;
    for(let i=27;i>=-1;i--){
      const v=segment*i,end=v+segment;
      if(end<z)break;
      flat([[-w,0,v],[w,0,v],[w,0,end],[-w,0,end]],i%2?'#344263':'#2c3855');
      flat([[-w,H,v],[w,H,v],[w,H,end],[-w,H,end]],truck?'#131428':'#283754');
      for(const d of sides){
        const x=w*d;
        seg(c,P,[x*0.56,0,v],[x*0.56,0,end],col,4);
        seg(c,P,[x*0.67,H,v+15],[x*0.67,H,end-15],truck?'#67708a':cream,6);
        if(truck){
          // Passing axles, exhaust pipe, springs and paired giant tires.
          if(i%4<2){
            flat([[x,0,v],[x,134,v],[x,134,v+93],[x,0,v+93]],navy);
            for(let j=0;j<8;j++)seg(c,P,[x,0,v+j*12],[x,132,v+j*12+10],'#49526a',5);
          }
          seg(c,P,[x*0.34,H-18,v],[x*0.34,H-18,end],ink,24);
          seg(c,P,[x*0.34,H-18,v],[x*0.34,H-18,end],'#8295ad',9);
          if(i%3===1){
            flat([[0,85,v],[x,85,v],[x,H,v],[0,H,v]],'#26364a');
            seg(c,P,[0,86,v],[x,86,v],'#ac785e',4);
            for(let j=0;j<4;j++){
              const p=P.proj([d*(17+33*j),96,v]);
              if(p)disc(c,p[0],p[1],min(42,3*P.f/p[2]),yellow);
            }
          }
          seg(c,P,[x*0.68,106,v],[x*0.68,106,end],orange,4);
          seg(c,P,[x*0.79,104,v],[x*0.79,104,end],iceBlue,3);
        }else{
          flat([[x,0,v],[x,H,v],[x,H,end],[x,0,end]],i%2?'#233559':'#255577');
          seg(c,P,[x,0,v],[x,H,v],red,16);
          seg(c,P,[x,271,v],[x,271,end],col,7);
          const p=P.proj([x*0.82,134,v]);
          if(!p||p[2]<103)continue;
          pose(c,p[0],p[1],P.f/p[2]*0.59);
          if(washMode)scrub(c,0,0,t+i,d);
          else{
            barrel(c,0,223,0);
            for(let j=0;j<3;j++)tire(c,0,-j*101,59,t*0.43);
          }
          c.restore();
        }
      }
      if(i%2===0)seg(c,P,[-w,H,v],[w,H,v],truck?ink:col,8);
    }
    c.restore();
  }
  // Small pieces of chrome follow the same SVG crop during the chase.
  function flying(shell,c,x,y,s,a,t,flatten=0){
    shell(x,y,s,a,1,flatten);
    pose(c,x,y,s,a);c.scale(1+flatten*0.45,1-flatten);
    path(c,'M-22 -26H22L30 0L24 26H-24L-30 0Z',null,ink,1.8);
    path(c,'M-21 -21H20L24 -8H-25Z',red,ink,1.5);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(c,i*5-20,-20+j*5,5,5,(i+j)%2?ink:cream);
    line(c,[[-21,7],[-10,16],[14,16],[22,7]],cream,2);
    for(const d of sides)disc(c,d*19,1,2,ink);
    shine(c,22,-16,4+sin(t*6),iceBlue);
    c.restore();
  }
  function bubbles(c,X,Y,u){
    for(let j=0;j<125;j++){
      const f=frac(noise(j)+u*(0.24+noise(j+74)*0.33));
      const x=(noise(j+8)-0.5)*2*X,y=(0.5-f)*2*Y,r=12+noise(j+34)*49;
      disc(c,x,y,r,'#c7f8ff42');ring(c,x,y,r,'#f2ffffc7',2);
      disc(c,x-r*0.29,y-r*0.53,r*0.16,cream);
    }
  }
  // Quarter-turn into the cross street with matching entry and exit velocities.
  function bend(u){
    const r=420,speed=447;
    if(u<5)return [0,-r+(u-5)*speed,0];
    const a=min(PI/2,(u-5)*speed/r);
    return [r*(1-cos(a))+max(0,(u-5)*speed-r*PI/2),-r+r*sin(a),a];
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,shell=helmet(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      let x=0,y=0,s=3.4,a=0,squash=0;
      if(t<7){
        garage(b,X,Y,t,1,0.38*sin(t));
        const jam=gate(t,1,2.6,3.4,4.1),go=rise(t,3.8,6.8);
        x=go*(302*sin(t*3.35));y=-231*abs(sin(go*2*PI))+53;
        squash=0.52*jam;a=go*PI*5;
        for(const d of sides)arm(b,X,d,d*207,65,gate(t,0,1.6,3.5,4.5),t,'brush');
        for(const d of sides)sparks(c,d*104,41,phase(t,3.54,4.8));
        pop(c,0,-192,phase(t,2.32,3.59),'STUCK',pink);
        check(c,X,Y,1-rise(t,0,0.95));
      }else if(t<12){
        const u=t-7;
        lane(b,X,Y,t,u,'bay');
        x=211*sin(u*2.68);y=217-337*abs(sin(u*2.68));a=-x/73;
        s=2.85;
        for(const d of sides)if(abs(x-d*210)<21)glow(b,x,y,215,orange,0.75);
      }else if(t<19){
        const u=t-12;
        lane(b,X,Y,t,u,'wash');
        alpha(c,gate(u,0,1.5,5.7,7),()=>bubbles(c,X,Y,u));
        x=163*sin(2*u);y=62*cos(u*3);a=sin(u*3)*0.32+tau*rise(u,1,4);
        s=3.5-2.3*rise(u,2,4.7);
        pop(c,0,-226,phase(u,4.8,6.8),'HOT WASH',yellow);
      }else if(t<24){
        const u=t-19;
        const P=aim([128*sin(u),134-u*21,-800+u*139],[0,78,370],0,optics);
        city(b,X,Y,P,t,-0.11*sin(u));
        // A moving transporter fills the frame as the tiny helmet ducks under.
        const z=417-u*53;
        const q=P.proj([0,0,z]),k=P.f/q[2];
        pose(b,q[0],q[1],k);
        for(const d of sides){
          panel(b,d*133,-74,79,162,ink);
          for(let i=0;i<7;i++)box(b,d*133-37,-143+frac(i/7+t*2)*135,74,9,'#3b4560');
        }
        panel(b,0,-239,346,282,steel(b,-177,0,354,0));
        panel(b,0,-241,320,247,'#22699c');
        for(let i=-4;i<=4;i++)line(b,[[i*32,-348],[i*32,-128]],'#18456f',5);
        neon(b,0,-255,284,85,'WIDE LOAD',yellow,41);
        warning(b,0,-108,332);b.restore();
        x=69*sin(u*1.63);y=119-u*31;s=1.34;a=2*t;
      }else if(t<31){
        const u=t-24;
        lane(b,X,Y,t,u,'truck');
        x=172*sin(u*1.91);y=114+79*sin(u*4.1);s=1.54+rise(u,4,6.7);a=t*5;
        sparks(c,x,y+45,frac(u*1.27),yellow,109);
      }else if(t<43){
        const u=t-31;
        // Integrate the braking and acceleration curves. Both camera and
        // wheel come to a dead stop before the lights change.
        const travel=u-ramp(u,1.73,2.63)+ramp(u,3.89,4.57);
        const [cx,cz,yaw]=bend(travel+2.05*rise(u,4.6,9));
        const climb=rise(u,7,12),bank=-0.34*gate(u,5.55,6.62,7.14,7.93);
        const P=aim([cx,94+899*climb,cz],[cx+881*sin(yaw),118+215*climb,cz+881*cos(yaw)],0,optics);
        const traffic=[];
        for(let j=0;j<16;j++){
          // Keep the inside of the turn clear for the banking camera.
          const vx=j%2?-125:134,vz=-2360+j*322+travel*144;
          if(j===4||j===6)continue;
          traffic.push({d:hypot(vx-cx,vz-cz),draw:()=>van(b,P,vx,vz,team[j%5],t)});
        }
        city(b,X,Y,P,t,bank,traffic);
        const wait=gate(u,2.1,2.69,4.03,4.51);
        if(wait){
          pose(c,264,-91,wait);
          signal(c,0,174,0,0.49*rise(u,3.55,3.86));c.restore();
          // While everyone waits, the alien customers roll straight
          // across the intersection in the newly patched car.
          const go=rise(u,2.66,3.87);
          car(b,lerp(-X-166,X+166,go),98,0.52,t,0);
        }
        x=152*sin(u*2)*(1-wait)-131*wait;
        y=129-211*abs(sin(u*1.71))*(1-wait)-182*climb;
        s=2.42+0.54*climb;a=tau*(rise(u,0,2.6)+rise(u,4.1,6.7)+rise(u,8,11))-bank;
        for(const d of sides)ribbon(b,seq(22,j=>[x+d*54+sin(j*0.24)*27,y+29*j]),16,orange,climb);
      }else{
        const u=t-43,drop=rise(u,2,6.5);
        const P=aim([2920+98*u,1003-735*drop,108+u*114],[3040,83,1491],0,optics);
        city(b,X,Y,P,t,0.17*cos(u));
        const p=[0,173];
        for(const d of sides)box(b,d*265-23,p[1],46,Y,steel(b,d*265,0,45,0));
        neon(b,...p,705,211,'PIT STOP',red,109);
        x=233*sin(u*1.45)*(1-drop);y=-231+731*drop;s=2.54+2*drop;a=u*3;
        const hole=rise(u,4.16,4.49);
        if(hole){
          poly(c,seq(28,i=>polar(0,173,i*tau/28,(i%2?96:177)*hole)),ink,yellow,6);
          sparks(c,0,173,phase(u,4.24,5.64),orange,428);
        }
        check(c,X,Y,rise(u,6.1,7));
      }
      flying(shell,c,x,y,s,a,t,squash);
      if(t>=7&&t<43){
        const speed=1-gate(t,32.9,33.63,34.98,35.6);
        for(let j=0;j<41;j++){
          const f=frac(t*(0.72+noise(j))+noise(j+9));
          const d=j%2?1:-1,ax=d*(0.5+0.7*f)*X,ay=(noise(j+3)-0.5)*2*Y*f;
          line(c,[[ax,ay],[ax*(1+0.21*f),ay*(1+0.21*f)]],rgba(j%3?cream:mint,0.38*speed*f),1+4*f);
        }
      }
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }


  // The counter shot is deliberately much closer than the hero shot.
  // Only the tip of the enormous gauntlet will fit through the door.
  function gauntlet(c,x,y,s,t){
    pose(c,x,y,s,-0.24);
    panel(c,246,-178,289,232,steel(c,0,-295,0,227));
    panel(c,176,-145,211,221,ink);
    for(let j=0;j<3;j++){
      pose(c,91+j*56,-119+j*19,1,-0.15);
      panel(c,0,0,62,161,steel(c,-30,0,60,0));
      panel(c,0,34,64,64,'#d73246');
      disc(c,0,31,11,ink);disc(c,0,31,5,yellow);c.restore();
    }
    panel(c,27,-91,92,174,steel(c,-21,0,90,0));
    panel(c,28,-13,87,65,iceBlue);
    for(let j=0;j<3;j++)box(c,4+j*16,-23,8,20,ink);
    tire(c,27,-71,36,t*0.46);
    c.restore();
  }
  function counter(b,c,X,Y,u,t){
    // The sign uses the same pivot for the robot and the cat.
    const close=rise(u,3.1,3.84),undo=rise(u,10.5,11.03);
    const tap=gate(u,1.3,3.27,3.64,5.71);
    const paw=gate(u,9.7,10.62,10.87,11.57);
    street(b,X,Y,t);
    box(b,-X,-Y,2*X,2*Y,'#08173866');
    for(let j=-8;j<=8;j++){
      panel(b,j*243,0,244,2*Y,'#294257');
      for(let i=0;i<4;i++)box(b,j*243-108+i*58,-Y,9,Y*2,'#193246');
    }
    panel(b,0,-24,794,657,steel(b,-398,0,796,0));
    box(b,-363,-311,726,573,fade(b,0,-311,0,263,'#19375b','#c36480','#fcb16f'));
    for(let j=-4;j<=4;j++){
      const h=114+147*noise(j+7);
      box(b,j*80-39,262-h,77,h,ink);
      for(let k=0;k<6;k++)box(b,j*80-23,275-h+k*24,17,10,k%2?yellow:mint);
    }
    panel(b,0,257,974,92,red);warning(b,0,291,942);
    const sway=sin((u-3.2)*9)*gate(u,3.24,3.49,3.84,5.9)*0.23+
      sin((u-10.6)*10)*gate(u,10.55,10.84,11.43,13.4)*0.27;
    pose(b,0,-190,1,sway);
    sign(b,0,165,1.04,close-undo,t*0.42);b.restore();
    if(tap)gauntlet(c,-143+(1-tap)*218,-85-(1-tap)*(Y+144),1.3,t);
    cat(c,207,177,1.74,t,gate(u,6.3,6.8,12.1,12.7),true);
    // The paw rests behind the sill until the second flip.
    if(paw){
      const end=mix([167,166],[151,28],paw);
      line(c,[[211,158],end],ink,48);line(c,[[211,158],end],orange,39);
      oval(c,...end,28,21,cream);
      for(const d of sides)disc(c,end[0]+d*11,end[1]+5,4,orange);
    }
    sparks(c,-113,-86,phase(u,3.23,3.89),cream,78);
    if(u>11.2)shine(c,211,-77,22*gate(u,11.2,11.52,11.83,12.4),mint);
  }
  function ignition(c,X,Y,t){
    const R=hypot(X,Y);
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,navy,'#433785',navy));
    for(let j=0;j<48;j++){
      const a=t*0.49+j*tau/48,inner=181+64*cos(3*t+j);
      poly(c,[polar(0,0,a,inner),polar(0,0,a,R),polar(0,0,a+0.073,R)],rgba(team[j%5],0.38));
    }
    for(let i=0;i<5;i++){
      const a=t*1.6+i*tau/5;
      const u=rise(t,i*0.67,3.9+i*0.49);
      const p=polar(0,0,a,413-271*u);
      tire(c,...p,80,t*5);
      glow(c,...p,124,team[i]);
      wrench(c,...p,0.62,-t*2);
      ribbon(c,seq(32,j=>polar(0,0,a-j*0.038,413-271*u+j*2)),26,team[i],0.87);
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const body=vector(root.SentaiRobot.render(16),-200,-72,400,560);
    const shell=helmet(sc);
    await shoot(57000,(b,c,t)=>{
      const back=rise(t,53.2,57),show=1-back;
      const inside=t>=34&&t<48;
      b.globalAlpha=c.globalAlpha=show;
      if(inside){
        place(body,0,0,1,0,0);shell(0,0,1,0,0,0);
        counter(b,c,X,Y,t-34,t);
      }else{
        const zoom=gate(t,5,9,17.2,21.9);
        const shake=gate(t,14.38,14.66,14.87,16.45)*sin(46*t);
        const z=lerp(1.34+2.96*zoom+0.37*gate(t,22,25,28.6,33),m.a/k,back);
        const x=lerp(8*shake,(m.e+200*m.a)/k-X,back);
        const y=lerp(-266+249*zoom-81*gate(t,22,25,28.6,33)+Y*(1-rise(t,0,4.3))+9*shake,
          (m.f+72*m.d)/k-Y,back);
        const deck=y+467*z;
        if(t<7||t>=48){
          garage(b,X,Y,t,1,0.3*sin(t));
          panel(b,x,deck+36,386*z,76,red);warning(b,x,deck+16,356*z);
          for(let j=0;j<5;j++){
            const u=max(0,t-48);
            worker(b,(j-2)*168,401-12*sin(j+u*6),0.91,j,t,t>48?'sweep':null);
          }
          if(t>48){
            cat(c,287,371,1.28,t);
            pop(c,0,-51,phase(t,49,52.8),'...AGAIN?',cream);
          }
        }else if(t<19){
          ignition(b,X,Y,t-7);
          const clamp=gate(t,8.3,10,14.3,15.4);
          for(const d of sides)arm(b,X,d,211*d,y,clamp,t,'claw');
        }else{
          const a=(t-19)*0.38,h=rise(t,19,26);
          const P=aim([843*sin(a),924-847*h,-843*cos(a)],[0,458,0],0,optics);
          city(b,X,Y,P,t,0.14*sin(a*1.7),[],1260);
          // A hydraulic platform and receding stripes under the boots
          // keep the robot grounded through the low-angle finish.
          const ground=deck+8;
          box(b,-X,ground,2*X,max(0,Y-ground),fade(b,0,ground,0,ground+310,'#747a99',navy));
          for(let i=-6;i<=6;i++)line(b,[[115*i,ground],[398*i,ground+720]],'#ae8b93',4);
          pose(b,0,ground);b.scale(1,0.18);
          disc(b,0,0,342,ink);ring(b,0,0,326,yellow,11);
          ring(b,0,0,238,iceBlue,5);b.restore();
          for(const d of sides){
            const px=d*329;
            seg(b,P,[d*497,0,0],[d*497,285,0],'#191c33',6);
            const lamp=P.proj([d*497,285,0]);
            if(lamp){
              line(b,[[lamp[0],lamp[1]],[px,-Y]],'#fffcd927',56);
              shine(b,lamp[0],lamp[1],32,yellow);
            }
          }
          // Backlit hero pose with five delayed exhaust plumes.
          for(let i=0;i<5;i++){
            const v=phase(t,20.7+i*0.41,24.6+i*0.41);
            const p=polar(0,137,-PI/2+(i-2)*0.71,400*v);
            if(v>0&&v<1){
              glow(b,...p,421,team[i],sin(PI*v));
              for(let j=0;j<11;j++)puffs(b,p[0]+112*sin(j*7),p[1]+76*cos(j*7),164,v,j+140,team[i]);
              sparks(b,...p,v,cream,311);
            }
          }
          const fan=gate(t,25,27,30,32.5);
          for(let i=0;i<5;i++){
            const a=-PI/2+(i-2)*0.64;
            const p=polar(0,5,a,392);
            alpha(b,fan,()=>{
              line(b,[[0,94],p],team[i],68);
              tire(b,...p,93,t*1.6);glow(b,...p,137,team[i],0.85);
            });
          }
          if(t>27)alpha(c,gate(t,27,27.47,31.6,32.1),()=>{
            pose(c,0,236,1,-0.09);
            neon(c,0,0,727,133,'FINAL SERVICE',yellow,76);c.restore();
          });
        }
        place(body,x,y,z,0,show);
        const seat=rise(t,12,14.6),spin=rise(t,8,13.8);
        const hx=x+(1-seat)*(154*sin(t*1.48)),hy=y-(1-seat)*(229+166*cos(t*1.2));
        const roll=(1-seat)*0.18+tau*spin;
        shell(hx,hy,lerp(3.14,z,seat),roll,show,0);
        if(t<14.6){
          for(const d of sides)ribbon(b,seq(22,j=>[hx+d*49+sin(j*0.21)*35,hy-j*14]),20,red,0.7);
        }
        sparks(c,x,y,phase(t,14.44,16.54),yellow,447);
        if(t>14.5&&t<18.5){
          const u=gate(t,14.5,15.3,17.2,18.5);
          line(c,[[x-113*u,y],[x+113*u,y]],mint,8*u);
          glow(c,x,y,184,mint,u*0.53);shine(c,x+90*sin(t*4),y,57*u,cream);
        }
        check(c,X,Y,1-rise(t,0,1.16));
      }
      cuts(c,X,Y,t,[7,19,34,48]);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:50000,wake:false,trail,land};
  themes.carranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
