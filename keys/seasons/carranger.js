// Carranger — Just Another Tuesday
(function(root){
  'use strict';
  const {themes,svgEl,pageLayer,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,cloud,puffs,ribbon,space,label}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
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
  function cat(c,x,y,s,t,awake=0){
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
    if(!awake)for(let j=0;j<3;j++){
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
  function blast(c,X,Y,u){
    if(u<=0||u>=1)return;
    const q=1-(1-u)**4;
    for(let j=0;j<54;j++){
      const a=j*2.4,d=hypot(X,Y)*(0.13+noise(j)*0.69)*q;
      const [x,y]=polar(0,0,a,d);
      const r=(53+noise(j+3)*156)*gate(u,0,0.21,0.61,1);
      disc(c,x,y,r,fade(c,x,y-r,x,y+r,cream,yellow,orange,red,ink));
      glow(c,x,y,r*1.4,orange);
    }
    for(let j=0;j<27;j++){
      const [x,y]=polar(0,0,j*2.4,u*hypot(X,Y)*1.7);
      if(j%3)tire(c,x,y,21+j%6*9,u*18);
      else wrench(c,x,y,0.86,u*16);
    }
    wash(c,X,Y,gate(u,0,0.05,0.07,0.19));
  }
  async function charge({rotor}){
    const {X,Y,k,place,shoot,vector}=theatre(),r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*116/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('carranger','after'),-120,-116,240,545);
    await shoot(48000,(b,c,t)=>{
      const open=rise(t,1,4.1),startUp=gate(t,21.8,22.3,26,30);
      const turn=rise(t,41.6,45.4),crew=gate(t,4,6,29,32);
      let power=startUp;
      const attempts=[7,11.2,15.6];
      for(const [i,h] of attempts.entries())power+=gate(t,h,h+1.03,h+1.19,h+1.51)*(0.24+i*0.26);
      const jolt=power*sin(t*56)*8+gate(t,34,34.14,34.28,35)*sin(t*44)*21;
      b.globalAlpha=rise(t,0,1.7);
      garage(b,X,Y,t,open,0.65*sin(t*0.61),jolt,startUp);
      const enter=rise(t,0,2.3),arrival=gate(t,30,34,40,42);
      const [x,y]=mix(start,[jolt,-154-61*arrival+64*turn],enter);
      place(key,x,y,lerp(r.width/240/k,0.66+0.38*turn,enter),
        power*0.19+turn*PI/2+0.12*sin(t*39)*power);
      const engine=gate(t,3.2,5,28,31);
      if(engine){
        pose(c,0,311*(1-engine),engine);motor(c,t,power);c.restore();
      }
      for(const [i,h] of attempts.entries()){
        const u=t-h;
        sparks(c,0,77,phase(u,1.14,2.44),team[i],132+i*66);
        pop(c,i%2?218:-209,-91,phase(u,1.2,2.89),['tik','KOFF','PFFT!'][i],cream);
        if(i===2&&u>1&&u<3.81){
          const f=phase(u,1,3.8);
          tire(c,215*sin(f*PI),167-416*sin(f*PI),64,f*tau*3);
        }
      }
      if(t>18.6&&t<22.33){
        const u=phase(t,18.6,21.8);
        wrench(c,-126+148*u,-Y-120+u*u*(Y+205),0.42,u*9);
      }
      pop(c,131,24,phase(t,21.76,22.53),'tink',mint);
      if(t>22&&t<28){
        for(const d of sides){
          const u=phase(t,22,26);
          const p=[d*153,26];
          for(let j=0;j<6;j++){
            const q=frac(t*2.2+j/6);
            const end=mix(p,[d*(X+219),-Y],q*u);
            glow(c,...end,113*(1-q),orange);
            disc(c,...end,53*(1-q),j%2?yellow:orange);
          }
        }
        sparks(c,0,117,phase(t,22,24.51),yellow,671);
      }
      // The tools land back on their pegs one beat behind the crew.
      if(startUp)for(let j=0;j<27;j++){
        const u=phase(t,22.1+noise(j)*0.62,25.6+noise(j)*1.7);
        const d=j%2?1:-1;
        const p=[d*(114+u*X*0.63),180-(Y+152)*4*u*(1-u)+u*110];
        if(u>0&&u<1){
          if(j%3)wrench(c,...p,0.59*sin(PI*u),d*14*u);
          else tire(c,...p,54*sin(PI*u),d*21*u);
        }
      }
      pop(c,0,-152,phase(t,22.68,25.06),'VROOM!');
      for(let i=0;i<5;i++){
        const f=gate(t,23,24,25,27);
        const x=(i-2)*139+49*sin(t*4+i)*f;
        if(crew)worker(c,x,323-127*f*abs(sin(t*4+i)),crew,i,t,'fix');
        if(f)wrench(c,x,238-412*f*abs(cos(t*3+i)),0.63,t*7+i);
      }
      if(arrival){
        const u=rise(t,30,34);
        const px=lerp(-X-325,0,u)+26*gate(t,33.9,34.21,34.3,34.96);
        car(c,px,221,1.41*arrival,t,1);
        sparks(c,px+167,204,phase(t,33.8,35.4),orange);
        pop(c,91,-191,phase(t,34.3,36.3),'HELP!',mint);
        tire(c,px+143+rise(t,34.4,38.6)*(X+60),225-123*abs(sin(t*4))*(1-rise(t,34,38)),53,t*6);
        pop(c,-127,-98,phase(t,37.5,40.3),'...?',cream);
      }
      if(t>40)for(let j=0;j<5;j++){
        const q=phase(t,40+j*0.66,42.2+j*0.66);
        if(q>0&&q<1){
          const pts=Array.from({length:31},(_,i)=>polar(x,y,q*7+i*0.06+j*tau/5,(1-q)*(489-i*4)));
          ribbon(c,pts,22,team[j],1);wrench(c,...pts[30],0.68,q*13);
        }
      }
      cat(c,-293,Y-63,0.98*open,t);
      sparks(c,x,y,phase(t,45,47),mint,496);
      check(c,X,Y,rise(t,46.51,48));
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const page=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:cream},page);
      page.animate([{opacity:1},{opacity:1,offset:0.62},{opacity:0}],{duration:920}).finished.then(()=>page.remove(),()=>page.remove());
    }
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
  // Two links with a swivelling tool head. The wrist coordinate doubles
  // as the contact point for the polisher, paint nozzle and air hose.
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
  // Five ballistic hops, each with a different target and hang time.
  const hits=[30,32.4,35.7,38.4,41.3,44.6];
  const stops=[[0,-94],[263,91],[-304,-117],[226,-155],[-172,97],[0,190]];
  function bounce(t){
    const i=max(0,min(stops.length-2,hits.filter(h=>h<=t).length-1));
    const q=phase(t,hits[i],hits[i+1]),p=mix(stops[i],stops[i+1],q);
    p[1]-=q*(1-q)*[768,1216,684,1011,847][i];
    return p;
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,shell=helmet(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const chaos=gate(t,28,31,45,49);
      const launch=rise(t,45.6,50);
      const crush=gate(t,15.3,17.5,23.2,25.6);
      const balloon=gate(t,23,27.6,28.8,30);
      const belt=1-rise(t,27,30);
      garage(b,X,Y,t,1,0.85*sin(t*0.69)+chaos*cos(t*2),9*sin(t*57)*gate(t,17.4,17.6,17.9,18.6));
      if(belt){
        const h=123+(1-belt)*Y;
        panel(b,0,h,2*X+32,157,ink);
        for(let j=-12;j<=12;j++)tire(b,j*118,h,57,t*3);
        warning(b,0,h+82,2*X);
        box(b,-X,h-89,2*X,24,steel(b,0,h-89,0,24));
      }
      const polish=gate(t,4.3,6.1,9,10.2),paint=gate(t,9.8,11,14,15);
      let x=lerp(-X-145,0,rise(t,0,4.6));
      let y=-61+crush*70-137*balloon;
      x+=polish*7*cos(t*48)+balloon*14*sin(t*29);
      const spin=tau*rise(t,5,9);
      if(t>=30){
        [x,y]=bounce(t);y-=launch*(Y+481);
      }else y=lerp(y,-94,rise(t,28.8,30));
      const size=lerp(3.66+3.3*balloon,2.06,rise(t,28.7,30));
      const spinAir=rise(t,30,44.6)*tau*4+launch*tau*2;
      if(crush)glow(b,x,12,216,mint,crush);
      shell(x,y,size,spin+spinAir,1,0.81*crush);
      for(const d of sides){
        arm(c,X,d,d*213,-61+47*sin(t*5),polish,t,'brush');
        if(polish)sparks(c,d*116,-60,frac(t*2.2),cream,146);
        const nozzle=-147+175*phase(t,11,13.4);
        arm(c,X,d,d*269,nozzle,paint,t,'paint');
        if(paint){
          for(let j=0;j<47;j++){
            const q=frac(noise(j)+t*3);
            disc(c,d*(193-102*q),nozzle+(noise(j+5)-0.5)*q*69,2+q*4,d>0?mint:red);
          }
        }
        if(t>11&&t<18.6){
          const h=173*phase(t,11,13.4)*(1-crush*0.91);
          box(c,d*65-11,y-h/2,22,h,d>0?mint:red);
          box(c,d*65+14,y-h/2,4,h,cream);
        }
      }
      const press=gate(t,14.4,17.51,18.83,20.7);
      const bottom=lerp(-Y-49,-9,press);
      box(c,-64,-Y,128,Y+bottom,steel(c,-64,0,128,0));
      panel(c,0,bottom-46,416,96,red);
      warning(c,0,bottom-23,403);
      sparks(c,0,16,phase(t,17.48,18.51),yellow,434);
      pop(c,0,-213,phase(t,17.58,19.47),'CLANG!');
      pop(c,137,-162,phase(t,20.01,22.13),'oops',cream);
      const pump=gate(t,21,23,27,28.5);
      arm(c,X,1,272+balloon*71,y,pump,t,'air');
      if(pump){
        for(let j=0;j<6;j++){
          const q=frac(t*2.85+j/6);
          disc(c,196+balloon*71-q*92,y+5*sin(q*tau),8,cream);
        }
      }
      pop(c,-137,179,phase(t,26.3,28.6),'STOP!',yellow);
      sparks(c,0,-105,phase(t,28.73,30.21),mint,561);
      if(chaos){
        const off=(1-chaos)*(Y+411);
        barrel(b,275,282+off,1.51*rise(t,32.4,33.02));
        signal(b,-312,209+off,-1.35*rise(t,35.7,36.22),t);
        for(let j=0;j<4;j++){
          const fall=rise(t,38.4+j*0.17,40.8+j*0.21);
          tire(b,229-676*fall,222-j*94+off+fall*(j*91)-abs(sin(fall*7))*184,51,t*3+j);
        }
        for(let j=0;j<3;j++)barrel(b,-171-j*134,284+off,-1.46*rise(t,41.3+j*0.28,41.8+j*0.28));
        const h=251+off-launch*Y*1.6;
        box(b,-37,h,74,Y*2,steel(b,-37,0,74,0));
        panel(b,0,h,212,44,red);warning(b,0,h,187);
        for(let i=1;i<hits.length;i++){
          const u=phase(t,hits[i],hits[i]+1.18);
          sparks(c,...stops[i],u,team[i-1],206);
          pop(c,-Math.sign(stops[i][0])*149,-129,u,['','DONK','BZZT','BOING','BONK','UP!'][i],i%2?yellow:mint);
        }
        ribbon(b,Array.from({length:24},(_,j)=>bounce(t-0.46+j*0.02)),22,mint,1-launch);
      }
      cat(c,-303,Y-52,1,t);
      check(c,X,Y,1-rise(t,0,1.41)+rise(t,48.6,50));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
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
  function washBay(b,c,X,Y,t,q){
    const u=rise(t,24,27),go=rise(t,36.7,40.5);
    const carX=lerp(-X-267,0,u)+go*(X+367),py=227;
    const rollers=gate(t,28,30,34.3,36.6);
    b.save();b.globalAlpha*=q;
    panel(b,0,26,877,618,'#1b5172');
    panel(b,0,-243,814,83,ink);
    label(b,0,-228,'★  FREE WASH  ★',45,mint);
    for(let j=0;j<9;j++)tire(b,-344+j*86,273,47,t*4);
    car(b,carX,py,1.26-0.73*rise(t,31.4,33),t,1-rise(t,31,32.4));
    for(const d of sides)scrub(b,d*(351-266*rollers),42,t,d);
    b.restore();
    for(let j=0;j<174;j++){
      const f=frac(noise(j+8)+t*(0.23+noise(j)*0.35));
      const x=(noise(j)-0.5)*732,y=-177+f*463;
      const r=rollers*(8+noise(j+48)*36);
      if(r>0){
        disc(c,x,y,r,'#eaffffe0');ring(c,x,y,r,mint,2);
        disc(c,x-r*0.3,y-r*0.4,r*0.29,cream);
      }
    }
    pop(c,0,-93,phase(t,35.67,37.89),'...?!',cream);
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const body=vector(root.SentaiRobot.render(16),-200,-72,400,560);
    const shell=helmet(sc);
    await shoot(57000,(b,c,t)=>{
      const restore=rise(t,54,57),show=1-restore;
      const room=gate(t,22.3,24.51,39.6,41.32);
      const close=gate(t,5,9.7,17,21.3);
      const explosion=phase(t,41.83,46.17);
      const wreck=rise(t,42.41,43.4);
      const pause=gate(t,9.4,10.2,12.95,13.5);
      const now=t-pause*(t-10.2);
      const shake=gate(t,41.79,42,43,46)*14*sin(t*51);
      b.globalAlpha=c.globalAlpha=show;
      if(wreck<1)garage(b,X,Y,now,1,0.56*sin(now*0.48),shake);
      else street(b,X,Y,t);
      const headX=lerp(0,(m.e+200*m.a)/k-X,restore);
      const headY=lerp(-232+201*close+room*(Y+551)+156*gate(t,50,53,53.4,56),(m.f+72*m.d)/k-Y,restore);
      const z=lerp(1.13+2.76*close,m.a/k,restore);
      const deck=headY+467*z;
      panel(b,headX,deck+28,z*381,51,red);warning(b,headX,deck+24,z*355);
      box(b,headX-49,deck+49,98,2*Y,steel(b,headX-49,0,98,0));
      const see=(1-room)*show;
      place(body,headX,headY,z,0,see);
      const drop=rise(t,1.4,8.34),fix=gate(t,13.5,14.6,16,17.17),rotate=rise(t,14.7,16);
      const hx=headX+(1-drop)*177*sin(t*2.06);
      const hy=headY-(1-drop)*(Y+182)-191*fix;
      const squeeze=sin(rotate*PI);
      shell(hx,hy,z,0,see,0,1-0.95*squeeze);
      // The original part is symmetrical. Cover the shell with a labelled
      // rear panel, then turn it edge-on and expose the actual front.
      if(rotate<0.5){
        pose(c,hx,hy,z);
        c.scale(1-squeeze*0.95,1);
        panel(c,0,0,54,41,'#273649',6);
        panel(c,0,0,48,24,yellow,2);
        label(c,0,4,'BACK',14,ink);
        for(const d of sides)disc(c,d*18,-16,2,cream);
        c.restore();
      }
      if(t>15.35&&t<17.44){
        const u=phase(t,15.35,17.44);
        pose(c,hx-321*u,hy+450*u-166*sin(u*PI),1-u*u,-u*9);
        panel(c,0,0,151,74,yellow);label(c,0,12,'BACK',37,ink);c.restore();
      }
      const hook=gate(t,0,0.46,8.67,9.52);
      if(hook){
        const y=hy-47*z-(1-hook)*Y;
        line(c,[[0,-Y],[hx,y]],ink,16);
        panel(c,hx,y,114,61,yellow);warning(c,hx,y,109);
        for(const d of sides)line(c,[[hx+d*38,y],[hx+d*36*z,y+39*z],[hx+d*29*z,y+39*z]],ink,12);
      }
      const correct=gate(t,12.8,13.64,17.24,18.28);
      for(const d of sides)arm(c,X,d,hx+d*(119+z*28),hy,correct,t,'claw');
      sparks(c,0,headY,phase(t,8.32,9.26),yellow,186);
      if(pause){
        for(let j=0;j<3;j++)if(t>10+j*0.51)disc(c,176+j*46,-193,14,cream);
      }
      pop(c,-229,-212,phase(t,11.63,13.17),'?',cream);
      pop(c,231,-143,phase(t,17.42,19.53),'OK!',mint);
      sparks(c,0,headY,phase(t,17.21,18.51),mint,297);
      if(t<25)for(let i=0;i<5;i++){
        const x=(i-2)*154;
        const start=rise(t,0,2.5);
        worker(c,x,354+(1-start)*220,1.11*(1-room),i,now,'fix');
        if(t>8.8&&t<10.8)label(c,x,193,'!',37,yellow);
      }
      if(t>19.5&&t<25){
        const u=phase(t,19.5,22.37);
        pose(c,241,-13-80*sin(u*PI),gate(t,19.5,20.27,22.33,23.55),-0.17);
        panel(c,0,0,208,251,cream);
        label(c,0,-76,'INVOICE',31,ink);
        for(let j=0;j<4;j++)line(c,[[-77,-42+j*24],[71,-42+j*24]],'#889ab4',5);
        label(c,0,91,'¥ 99999',37,red);c.restore();
      }
      if(room)washBay(b,c,X,Y,t,room);
      if(wreck){
        for(let j=0;j<13;j++){
          const x=(noise(j)-0.5)*X*2;
          const y=326+55*sin(j);
          if(j%2)tire(b,x,y,65+noise(j)*29,j);
          else wrench(b,x,y,1.57,j);
          puffs(c,x,y-157,151,frac(t*0.37+j/13),j,'#9d8ca3');
        }
        panel(b,-306,72,240,91,red);
        label(b,-306,86,'CLOSED',41,cream);
        const sweep=gate(t,44,46,50,52);
        for(let j=0;j<5;j++){
          const x=(j-2)*151+47*cos(t*3+j);
          worker(c,x,382-21*cos(j),1.13*sweep,j,t,'sweep');
          puffs(c,x+71,366,49*sweep,frac(t*1.22+j),j);
        }
      }
      const wake=rise(t,51.24,51.52),zoom=gate(t,49.7,51.5,53.6,55.2);
      const cx=lerp(-304,0,zoom),cy=lerp(Y-58,95,zoom);
      if(zoom)wash(c,X,Y,0.71*zoom,ink);
      cat(c,cx,cy,1+2.89*zoom,t,wake);
      pop(c,185,-248,phase(t,51.57,53.59),'mrrp?',cream);
      blast(c,X,Y,explosion);
      pop(c,0,-70,phase(t,42.23,44.71),'KABOOM!',yellow);
      check(c,X,Y,1-rise(t,0,1.6));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:50000,wake:false,trail,land};
  themes.carranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
