// Gingaman — The Drowned Forest
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,bolt,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
  const dark='#051526',sea='#42e5d9',gold='#ffcf72',pearl='#fffee3',rust='#ee5341';
  const five=[0,1,2,3,4],sides=[-1,1],col=['#ff6645','#66ff99','#51baff','#ffdb52','#ff8dcc'];
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function wash(c,X,Y,a,color=dark){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,color);c.restore();
  }
  function leaf(c,x,y,s,a,color){
    pose(c,x,y,s,a);
    path(c,'M0 0Q-18 -22 0 -45Q19 -22 0 0',color);
    path(c,'M0 0L0 -41Q15 -22 0 0','#ffffff47');c.restore();
  }
  function motes(c,X,Y,t,water=false){
    for(let i=0;i<111;i++){
      const x=X*(noise(i)*2-1)+34*sin(i+t),y=Y*(1-2*frac(noise(i+44)+t*(0.035+noise(i)*0.09)));
      const r=1+noise(i+8)*5;
      if(water){
        ring(c,x,y,r*1.7,'#acefff69',1.6);disc(c,x-r/2,y-r,r/3,pearl);
      }else if(i%5===0)leaf(c,x,y,r/13,t+i,i%2?gold:sea);
      else{
        glow(c,x,y,6*r,gold,0.34+0.29*sin(t*3+i));disc(c,x,y,r/2,pearl);
      }
    }
  }
  function burst(c,x,y,u,color,size=510){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u*u;
    for(let i=0;i<73;i++){
      const r=size*(0.3+noise(i))*u*(2-u),p=polar(x,y,i*2.4,r);
      leaf(c,p[0],p[1]+u*u*140,0.27+noise(i+7),i+9*u,i%4?color:pearl);
    }
    ring(c,x,y,u*size,color,12*(1-u));c.restore();
  }
  // Forks use the same growth clock on both antlers. New leaves unfurl only at the tips.
  function branch(c,x,y,a,len,depth,q,t){
    if(q<=0)return;
    const end=polar(x,y,a,len*min(1,q));
    line(c,[[x,y],end],'#593432',depth*6+6);
    line(c,[[x-2,y-2],[end[0]-2,end[1]-2]],gold,depth*3+3);
    if(depth){
      branch(c,...end,a+0.36,len*0.78,depth-1,q-0.7,t);
      branch(c,...end,a-0.56,len*0.67,depth-1,q-0.96,t);
    }else{
      for(const d of sides)leaf(c,...end,min(1,q),a+1.52+d*0.64+0.26*sin(t*3+x),d<0?sea:'#a7ef7f');
      glow(c,...end,24,gold,0.6);
    }
  }
  function hut(c,x,y,s,lit){
    pose(c,x,y,s);
    box(c,-61,-74,122,74,'#102533');
    for(const d of sides){
      box(c,51*d-4,-76,8,104,'#091528');
      for(let i=0;i<3;i++)box(c,d*29-13+9*i,-56,6,28,lit?gold:'#346778');
    }
    path(c,'M-89 -60 Q-39 -75 0 -143 Q45 -75 89 -60 L65 -55 L0 -80 L-65 -55Z','#144552',sea,3);
    for(const d of sides)line(c,[[d*42,-69],[0,-140],[0,-160]],gold,2);
    if(lit)glow(c,0,-43,81,gold,0.52);
    c.restore();
  }
  function lake(c,X,Y,t,dawn=0){
    box(c,-X,-Y,2*X,Y+150,fade(c,0,-Y,0,150,'#080d29','#175069','#ffb377'));
    wash(c,X,Y,dawn*0.74,'#fa9984');
    const moon= -234+65*sin(t*0.24);
    glow(c,193,moon,309,gold,0.62);disc(c,193,moon,83,pearl);
    for(let j=0;j<3;j++){
      const ridge=seq(101,i=>{
        const x=X*(i/50-1);
        return [x,34+j*44-abs(155*sin(x/201+j+t*0.035))-noise(i+23*j)*43];
      });
      poly(c,[[-X,151],...ridge,[X,151]],['#386578','#183951','#0a2434'][j]);
    }
    for(let i=-9;i<=9;i++)hut(c,i*157,132,0.69+noise(i)*0.39,true);
    box(c,-X,135,X*2,Y,fade(c,0,135,0,Y,'#357b83','#0c3342',dark));
    for(let i=0;i<295;i++){
      const y=frac(noise(i)+0.06*t),x=i%3?X*(2*noise(i+5)-1):193+(noise(i+4)-0.5)*(124+y*245);
      box(c,x+13*sin(t*3+i),136+y*y*(Y-136),13+y*61,1+y*4,i%3?'#72e7d844':'#ffdb919c');
    }
    for(const d of sides){
      pose(c,d*X,0,1);c.scale(-d,1);
      for(let j=0;j<4;j++){
        const x=j*X*0.066;
        line(c,[[x,-Y],[x+34,-234],[x,163]],'#061828',81-j*15);
        for(let i=0;i<13;i++)disc(c,x+noise(i+j)*88,-Y+noise(i)*Y*0.51,75,'#09252b');
      }
      c.restore();
    }
  }
  // Carved spirit masks. The eye slits and individual crests hinge independently.
  function mask(c,i,x,y,s,t,a=0){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const hue=col[i],open=0.54+0.46*sin(t*3+i);
    glow(c,0,0,183,hue,0.74);
    for(const d of sides){
      c.save();c.scale(d,1);
      if(i===0||i===1){
        for(let j=0;j<(i?9:7);j++){
          pose(c,0,0,1,0.47*j-0.28);
          const len=(i?155:122)+13*sin(j+t*4);
          poly(c,[[3,-41],[27,-len],[51,-75],[39,-31]],j%2?hue:dark,gold,3);
          c.restore();
        }
      }
      if(i===1){
        pose(c,44,-23,1,0.5*sin(t*4));
        for(let j=0;j<6;j++)poly(c,[[0,0],[174-j*13,-111+j*31],[88,14+j*6],[0,33]],j%2?hue:dark,pearl,2);
        c.restore();
      }
      if(i===3||i===4)path(c,'M19 -42L85 -116L64 -11Z',dark,hue,7);
      if(i===2)disc(c,62,-9,32,gold);
      path(c,'M0 -77L40 -67L72 -28L49 35L0 65Z',dark,hue,5);
      path(c,'M0 -76L39 -65L72 -28L28 -41L0 -12Z',hue);
      path(c,'M64 -20L50 27L12 51L39 9Z',hue);
      for(let k=0;k<3;k++)line(c,[[38+k*5,13-k*13],[61,10-k*13]],dark,4);
      pose(c,27,-14,1,-0.42);c.scale(1,0.58+open);
      path(c,'M-17 0Q-3 -11 21 0Q-7 12 -17 0',pearl);c.restore();
      glow(c,29,-13,32,hue);
      c.restore();
    }
    if(i===1)path(c,'M-18 -4L0 -14L18 -4L0 56Z',gold);
    else{
      pose(c,0,28,i===2?1.49:i===3?0.78:1);
      path(c,'M-24 -13L0 -29L24 -13L29 14L0 27L-29 14Z',hue);
      path(c,'M-13 -12H13L0 0Z',dark);
      path(c,'M-18 6L0 10L18 6L14 24L0 32L-14 24Z',dark);
      path(c,'M-19 5L-9 9L-15 24ZM19 5L9 9L15 24Z',pearl);c.restore();
    }
    c.restore();
  }
  function chain(c,p,q,t,bow=0){
    const n=max(1,floor(hypot(q[0]-p[0],q[1]-p[1])/31));
    for(let i=0;i<=n;i++){
      const u=i/n,[x,y]=mix(p,q,u);
      pose(c,x,y,1,atan2(q[1]-p[1],q[0]-p[0]));
      c.translate(0,bow*sin(u*PI));
      c.scale(1,0.66+0.34*cos(i*PI+t*4));
      for(const [clr,w] of [[dark,15],['#965068',9],[rust,3]]){
        c.beginPath();c.ellipse(0,0,23,11,0,0,tau);c.lineWidth=w;c.strokeStyle=clr;c.stroke();
      }
      c.restore();
    }
  }
  function anchor(c,x,y,s,a){
    pose(c,x,y,s,a);
    ring(c,0,-173,31,dark,25);ring(c,0,-173,31,rust,5);
    path(c,'M-14 -145H14V-101H80V-79H14V96Q74 89 98 32L68 43L127 -40L146 61L123 41Q95 122 0 154Q-95 122 -123 41L-146 61L-127 -40L-68 43L-98 32Q-74 89 -14 96V-79H-80V-101H-14Z',dark,rust,7);
    path(c,'M0 -143L12 91L0 142L-12 91Z','#963657');
    path(c,'M-39 37L0 12L39 37L0 64Z',rust,gold,4);
    glow(c,0,37,65,rust);disc(c,0,37,11,pearl);c.restore();
  }
  // A different element traces each guardian's call.
  function call(c,i,t,f){
    c.save();c.globalAlpha*=f;
    for(let j=0;j<32;j++){
      const u=frac(j/32+t*0.61),a=j*2.4+t;
      const [x,y]=polar(0,-41,a,272+98*u);
      if(i===0){
        const pts=seq(8,k=>[x+19*sin(k+t*7+j),y-22*k*u]);
        ribbon(c,pts,32*(1-u),j%2?gold:rust,0.82);
      }else if(i===1){
        const pts=seq(16,k=>polar(0,-41,a-k*0.04,292+76*u+k*2));
        ribbon(c,pts,(1-u)*11,sea,0.78);
      }else if(i===2){
        ring(c,x,y,u*61,'#88edff9a',5*(1-u));
        disc(c,x,y,13*(1-u),pearl);
      }else if(i===3){
        if(j%5===0)bolt(c,x,y,x*1.91,y*1.91,floor(t*9)+j,1-u,gold);
      }else{
        for(const m of five)leaf(c,x,y,0.68*sin(PI*u),m*tau/5+t,col[i]);
        disc(c,x,y,5,gold);
      }
    }
    c.restore();
  }
  function pool(c,X,Y,t){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#68e4cf','#146379','#073452','#030e28'));
    for(let i=0;i<12;i++){
      const x=X*(noise(i)*3-1.5)+98*sin(t*0.7+i);
      poly(c,[[x,-Y],[x+56,-Y],[x-Y*0.82+190,Y],[x-Y*0.82,Y]],'#bafee911');
    }
  }
  async function charge({rotor}){
    const {X,Y,k,vector,shoot,place}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('gingaman','after'),-120,-123,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*123/545)/k-Y];
    await shoot(54000,(b,c,t)=>{
      const arrive=rise(t,0,3),sink=rise(t,11,15),turn=rise(t,27,30),grow=rise(t,16,23);
      const p=mix(start,[0,-133+265*sink-262*rise(t,14,18)],arrive);
      const s=lerp(r.width/k/240,1.15-0.64*sink+0.47*grow,arrive);
      place(key,...p,s,turn*PI/2,1-rise(t,30,31));
      if(t<14){
        b.globalAlpha=arrive;lake(b,X,Y,t);
        const y=lerp(-Y-225,243,rise(t,5,8)),x=272-117*rise(t,5,8);
        chain(b,[263,-Y],[x,y-175],t);anchor(b,x,y,1,0.17*sin(t*2));
        for(let j=0;j<8;j++){
          const q=phase(t,7.34+j*0.36,11+j*0.36);
          pose(c,153,133,1);c.scale(1,0.21);
          ring(c,0,0,q*1069,sea,18*(1-q));c.restore();
        }
        burst(c,153,146,phase(t,7.6,9.4),sea,788);
        if(t>8){
          const h=rise(t,8,14);
          box(c,-X,135-h*(Y+135),2*X,2*Y,fade(c,0,135-h*(Y+135),0,Y,sea,'#07516e',dark));
        }
      }else{
        pool(b,X,Y,t);
        for(let i=-7;i<=7;i++)hut(b,i*197,342+32*sin(i),1.24,t<20);
        if(t<31){
          for(const d of sides){
            pose(c,...p,s,turn*PI/2);c.scale(d,1);
            branch(c,44,-41,-0.93,132,4,6*grow*(1-rise(t,26,28)),t);
            c.restore();
          }
          for(const i of five){
            const q=rise(t,20+i,21.2+i),a=i*tau/5-PI/2+turn*tau;
            const pt=polar(...p,a,293*(1-turn));
            glow(b,...pt,101,col[i],q);
            if(q)ribbon(b,seq(25,j=>mix(p,pt,j/24)),8,col[i],q);
            mask(c,i,...pt,q*0.58*(1-turn),t);
          }
        }else{
          // Each face emerges from its own moving constellation.
          for(const i of five){
            const u=t-31-3.65*i,f=gate(u,-0.5,0.68,2.68,3.65);
            if(!f)continue;
            const pts=seq(11,j=>polar(0,-41,j*2.4+t*0.4,317+53*sin(j+t)));
            for(const pt of pts)glow(c,...pt,34,col[i],f);
            line(c,pts,col[i],f*2);
            call(c,i,t,f);
            mask(c,i,0,-41,f*(1.64+0.16*u),t,0.1*sin(u*3));
            burst(c,0,-41,phase(u,1.85,3.62),col[i],785);
          }
          const drop=rise(t,49,53.66);
          for(const i of five){
            const pt=polar(0,0,t+i*tau/5,324*(1-drop));
            glow(c,...pt,128,col[i],rise(t,48,50));
          }
          if(t>49)anchor(b,0,-Y-299+drop*(Y+329),1.68,0.25*cos(t));
        }
        burst(c,0,-126,phase(t,29.9,32),gold,805);
      }
      motes(c,X,Y,t,t>=8);
      wash(c,X,Y,gate(t,12.5,14,14,15.4)+rise(t,53,54));
    }).finished;
  }

  // The submerged road curves between the houses. Both the camera and its
  // target follow it, then separate as we spiral up the guardian tree.
  const bend=z=>225*sin(z/684);
  function street(c,X,Y,t){
    const z=266*t-628,x=bend(z),h=167+109*cos(t*0.69);
    const P=space.aim([x,h,z],[bend(z+512),145+63*cos(t),z+512],0,{f:566});
    pose(c,0,0,1,0.19*sin(t*0.78));
    for(let j=floor(z/245)+15;j>=floor(z/245);j--){
      const a=j*245,b=a+245;
      const at=(dx,y,v)=>[bend(v)+dx,y,v];
      const quad=(l,r,y)=>[at(l,y,a),at(r,y,a),at(r,y,b),at(l,y,b)];
      space.face(c,P,quad(-2400,2400,0),j%2?'#0a3344':'#0e3e4c');
      space.face(c,P,quad(-168,168,2),'#285566','#448690',2);
      for(let row=0;row<4;row++){
        for(let m=-2;m<2;m++){
          const start=a+row*61,l=m*55+(row%2)*13;
          space.face(c,P,[at(l,3,start),at(l+52,3,start),at(l+52,3,start+57),at(l,3,start+57)],
            noise(j*16+row*4+m)>0.52?'#234557':'#224f5e');
        }
      }
      for(const d of sides){
        for(let m=0;m<5;m++){
          const f=P.proj(at(d*(161+29*noise(j+m)),0,a+m*48));
          if(f&&f[2]>65)leaf(c,f[0],f[1],P.f/f[2]*(0.5+noise(j-m)),sin(t*2+m),m%2?'#30977e':'#143b40');
        }
        space.face(c,P,quad(d*119,d*124,4),gold);
        const p=P.proj(at(d*327,0,a));
        if(!p||p[2]<52||abs(p[0])>X+1830)continue;
        const k=P.f/p[2];
        c.save();c.globalAlpha*=min(1,1.3-0.00029*p[2]);
        if(j%3===0){
          pose(c,p[0],p[1],k);
          box(c,-46,-12000,92,12000,'#072234');
          for(let m=-2;m<=2;m++)line(c,[[m*16,-12000],[m*19,-328],[m*13,-83],[m*53,0]],'#22505c',6);
          for(let m=0;m<9;m++)leaf(c,0,-m*97,3,1.12*sin(m+t*0.3),'#228275');
          c.restore();
        }else hut(c,p[0],p[1],k*1.56,z>a-661);
        c.restore();
      }
      if(j%5===0){
        for(const d of sides)space.face(c,P,[at(d*179,0,a),at(d*206,0,a),at(d*206,542,a),at(d*179,542,a)],dark,sea,2);
        for(const y of [384,478])space.face(c,P,[at(-251,y,a),at(251,y,a),at(268,y+29,a),at(-268,y+29,a)],dark,gold,2);
      }
    }
    c.restore();
    for(let i=0;i<27;i++){
      const u=frac(t*0.19+noise(i)),y=sin(t*3+i)*41+244*noise(i+4)-129;
      const dx=(u*2-1)*(X+120);
      pose(c,dx,y,0.29+noise(i)*0.63);
      path(c,'M-31 0Q0 -24 42 0Q0 24 -31 0L-48 12V-12Z',dark);disc(c,21,-3,2,gold);
      c.restore();
    }
  }
  function tower(c,X,Y,t){
    const a=t*0.61,h=153*t,r=885+293*cos(t*0.68);
    const P=space.aim([r*sin(a),h,r*cos(a)],[0,h+185+137*sin(t*0.64),0],0,{f:585});
    const pt=(u,v,w)=>[w*sin(u),v,w*cos(u)];
    pose(c,0,0,1,0.23*sin(t*0.83));
    // Only the near half of each ring is visible through the trunk.
    for(let j=0;j<22;j++){
      const u=floor((a-PI/2)*22/PI)*PI/22+j*PI/22,v=u+PI/22;
      const at=(q,y)=>pt(q,y,214+24*cos(q*13));
      space.face(c,P,[at(u,-1700),at(v,-1700),at(v,3260),at(u,3260)],['#281f32','#463143','#654045'][abs(Math.round(u*22/PI))%3],'#302638',2);
    }
    for(let i=0;i<58;i++){
      const u=i*0.57,y=i*56,front=cos(u-a);
      if(front<0)continue;
      const b=P.proj(pt(u,y,259));
      if(!b||abs(b[1])>Y+401)continue;
      const k=P.f/b[2];
      pose(c,b[0],b[1],k,0.34*sin(u-a));
      for(let j=-3;j<=3;j++)leaf(c,j*27,0,2.71,j*0.47+0.16*cos(t*3+i),'#267657');
      if(i%4===0)hut(c,0,0,0.73,true);
      else glow(c,0,0,65,col[i%5]);
      c.restore();
    }
    for(const d of sides){
      let prev;
      for(let j=0;j<=140;j++){
        const y=h-880+j*14,u=y/131+d*PI/2;
        const p=P.proj(pt(u,y,287));
        if(p&&prev&&cos(u-a)>0){
          line(c,[prev,p],dark,22);
          line(c,[prev,p],d>0?rust:gold,8);
        }
        prev=p;
      }
    }
    c.restore();
  }
  function collar(sc){
    const g=sc.vector(root.SentaiRobot.render([19],{cradle:false}),-46,-19,92,38);
    g.firstElementChild.setAttribute('viewBox','154 93 92 38');
    g.firstElementChild.setAttribute('overflow','hidden');
    return (...args)=>sc.place(g,...args);
  }
  // A long trail winds through the village behind each runner. At a handoff
  // the outgoing beast stays in sight until the new one catches the collar.
  function runner(i,u){
    const x=213*sin(u*0.89+i*4),y=132*sin(1.53*u+i)+86*cos(u*0.71);
    return [x,y];
  }
  function trail({duration,pieces}){
    const sc=theatre(),{X,Y,shoot}=sc,part=collar(sc);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      const surface=rise(t,38,42);
      pool(b,X,Y,t);
      if(t<22)street(b,X,Y,t);
      else if(t<43){
        wash(b,X,Y,surface,'#ffd199');tower(b,X,Y,t-22);
      }else{
        lake(b,X,Y,t,0.46);
        const fall=rise(t,43,49);
        for(let j=0;j<7;j++){
          const dx=(j-3)*246;
          chain(b,[dx,-Y],[dx+63*sin(j+t),-Y+fall*(Y+126)],t,54);
        }
        anchor(b,0,lerp(-Y-245,74,fall),1.24,0.23*sin(t));
      }
      if(t<43){
        const n=min(4,floor(t/8.6)),next=min(4,n+1),u=t-n*8.6;
        const pass=rise(u,6.69,8.6);
        const pos=mix(runner(n,t),runner(next,t),pass);
        pos[1]-=203*sin(pass*PI);
        for(const i of five){
          const z=t-i*8.6,show=gate(z,-2,-0.36,8.21,9.48);
          if(!show)continue;
          const pts=seq(32,j=>runner(i,t-1.55+j*0.05));
          ribbon(b,pts,49,col[i],show*0.74);
          const p=runner(i,t);
          mask(b,i,...p,show*(0.77+0.12*sin(z*3)),t,0.2*cos(t));
          burst(c,...p,phase(z,0,1.17),col[i],313);
        }
        const carried=[pos[0],pos[1]+132];
        const source=runner(pass<0.5?n:next,t);
        ribbon(b,seq(18,j=>mix(source,carried,j/17)),10,gold,0.86);
        glow(b,...carried,127,gold);
        part(...carried,1.89+0.62*sin(PI*pass),pass*tau+0.15*sin(t*2));
        if(t>18&&t<22){
          const q=rise(t,18,22);
          chain(c,[-X,-Y],[pos[0]-507*(1-q),pos[1]],t);
          burst(c,...pos,phase(t,21,22),gold);
        }
      }else{
        const circle=rise(t,43,46),tight=rise(t,50,54);
        for(const i of five){
          const a=i*tau/5+(t-43)*(0.49+tight);
          const p=polar(0,0,a,337*(1-tight));
          ribbon(c,seq(26,j=>polar(0,0,a-1.25+j*0.05,337*(1-tight))),26,col[i],circle);
          mask(c,i,...p,0.71*circle*(1-tight),t);
          if(t>49)bolt(c,...p,0,89,floor(t*11)+i,1-tight,col[i]);
        }
        const p=mix(runner(4,43),[0,215],circle);
        const y=p[1]+132*(1-circle)-231*tight;
        glow(c,p[0],y,183,gold);
        part(p[0],y,1.48+1.59*tight,tau*tight);
        burst(c,0,0,phase(t,53.44,56),gold,932);
      }
      motes(c,X,Y,t,!surface);
      wash(c,X,Y,1-rise(t,0,1.3)+rise(t,55,56));
      for(const v of [22,43])wash(c,X,Y,gate(t,v-0.62,v,v,v+0.71),pearl);
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }
  function tree(c,X,Y,t,q){
    if(!q)return;
    pose(c,0,318,q);
    for(const d of sides){
      c.save();c.scale(d,1);
      path(c,'M-4 0V-617L318 -745Q58 -607 84 -331Q87 -112 454 0Q175 -68 -4 0','#382539',gold,4);
      for(let j=0;j<10;j++){
        const p=seq(25,k=>{
          const u=k/24;
          return [j*9+sin(u*10+t+j*0.39)*9+j*31*(u**6+(1-u)**6),-615+599*u];
        });
        line(c,p,j%3?'#825043':'#e6a363',4);
      }
      for(let j=0;j<6;j++){
        pose(c,0,-329-81*j,1);
        branch(c,0,0,-0.21-j*0.11,193,4,6*q,t);c.restore();
      }
      for(let j=0;j<94;j++){
        const x=noise(j)*min(1121,X+220),y=-686+noise(j+22)*188-0.15*x+17*sin(t+j);
        disc(c,x,y,87+noise(j+9)*58,['#0a4642','#187461','#226d56'][j%3]);
        for(let k=0;k<6;k++)leaf(c,x+k*22,y+85+34*sin(k+j),1.44,PI+0.62*sin(k+t),k%2?sea:'#90cf64');
      }
      c.restore();
    }
    c.restore();
  }
  function breakChain(c,X,Y,t){
    for(let j=0;j<3;j++){
      const q=rise(t,21+j*3,22.56+j*3),pull=rise(t,3+2*j,5+2*j);
      const y=-55+114*j;
      for(const d of sides){
        const end=[d*X,y-d*215];
        const p=mix(end,[0,y],pull*(1-q));
        if(t>20+j*3&&q<1)bolt(c,0,-50,...p,floor(t*12),1-q,gold);
        chain(c,end,p,t,42*sin(t*2+j));
        if(pull<1)anchor(c,...p,0.45,d*1.29);
      }
      burst(c,0,y,phase(t,21+j*3,23+j*3),rust,720);
    }
  }
  async function land(){
    const sc=theatre(),{X,Y,shoot,place,vector}=sc,part=collar(sc);
    const robot=vector(root.SentaiRobot.render(seq(18,i=>i+1),{cradle:false}),-200,-270,400,560);
    await shoot(59000,(b,c,t)=>{
      const dawn=rise(t,33,42),dock=rise(t,15,20.94);
      const zoom=gate(t,10,16,21,30),s=1.21+1.44*zoom-0.52*dawn;
      const y=473*(1-rise(t,0,5))+361*zoom+139*dawn;
      const show=rise(t,0,2)*(1-rise(t,46,49));
      lake(b,X,Y,t,dawn);
      tree(b,X,Y,t,rise(t,28,39));
      place(robot,0,y,s,0,show);
      const neck=y-158*s;
      const pos=mix([254*sin(t*1.47),-204*cos(t*1.33)],[0,neck],dock);
      part(...pos,lerp(1.78,s,dock),tau*dock,show*rise(t,9,12));
      if(t<30)breakChain(c,X,Y,t);
      for(const i of five){
        const a=i*tau/5-PI/2;
        const f=gate(t,7+i,8.5+i,17,20),returning=gate(t,28+i*0.76,31+i*0.76,42,47);
        const q=f+returning;
        if(!q)continue;
        const p=polar(0,-12,a+(t-7)*0.7*f,335);
        const spot=mix(p,[(i-2)*171,-203-91*cos((i-2)*1.2)],returning);
        mask(c,i,...spot,0.66*q,t);
        if(f)ribbon(c,seq(21,j=>mix(spot,pos,j/20)),14,col[i],f);
        if(returning)burst(c,...spot,phase(t,30+i*0.76,32+i*0.76),col[i]);
      }
      glow(c,...pos,149,gold,gate(t,12,15,21,22));
      for(const i of five){
        const u=phase(t,20.88+1.5*i,23.83+1.5*i);
        if(u>0&&u<1){
          const r=u*1209;
          ring(c,0,neck,r,col[i],29*(1-u));
          ring(c,0,neck,r+21,pearl,6*(1-u));
          glow(c,0,neck,310,col[i],1-u);
        }
      }
      if(t>36){
        for(let i=-4;i<=4;i++){
          const h=rise(t,36+abs(i)*1.18,40+abs(i)*1.18);
          if(h){
            pose(c,i*176,334,1);c.scale(1,0.23);
            ring(c,0,0,159*h,sea,5*(1-h));c.restore();
            hut(c,i*176,480-147*h,0.91*h,true);
          }
        }
      }
      if(t>43){
        const q=rise(t,43,49);
        for(const i of five){
          const u=phase(t,43+i*0.46,49+i*0.46);
          const pos=polar(0,-185,i*tau/5+u*tau,251*(1-u));
          if(u>0&&u<1)ribbon(c,seq(29,j=>polar(0,-185,i*tau/5+u*tau-j*0.031,251*(1-u)+j*2)),15,col[i],sin(u*PI));
          glow(c,...pos,113,col[i],sin(PI*u));
        }
        for(let i=0;i<81;i++){
          const u=frac(i*0.127+t*0.082);
          const p=mix([0,29],[(noise(i)-0.5)*X*2,-Y],u);
          glow(c,...p,52,gold,q*(1-u));
          leaf(c,...p,q*0.39,i+t,pearl);
        }
        // One leaf carries the reflected gold of the canopy back to the lake.
        const x=204*sin(t*2)*sin(phase(t,47,55)*PI);
        const y=lerp(-Y-68,226,rise(t,47,55));
        if(t<55.5)leaf(c,x,y,2*(1-rise(t,55,55.5)),t*2,gold);
        for(const i of five){
          const u=phase(t,55+i*0.3,58+i*0.3);
          pose(c,0,226,1);c.scale(1,0.23);
          ring(c,0,0,u*809,col[i],11*(1-u));c.restore();
        }
      }
      motes(c,X,Y,t);
      wash(c,X,Y,1-rise(t,0,1.45));
      wash(c,X,Y,gate(t,20.63,21,21,21.84),pearl);
      if(t>57)for(const ctx of [b,c]){ctx.globalCompositeOperation="destination-out";wash(ctx,X,Y,rise(t,57,59));}
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:56000,wake:false,trail,land};
  themes.gingaman={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
