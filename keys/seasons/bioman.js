// Bioman — A Lake Remembers. Five lights, five centuries, one shore.
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,canvas:K}=root.SentaiKeyTurnKit;
  const {tau,phase,rise,gate,frac,noise,polar,mix,pose,box,disc,line,poly,ring,path,
    fade,rgba,glow,ribbon,theatre,deep,space}=K;
  const {cos,sin,PI,min,max,abs,floor,atan2}=Math;
  const ink='#030916',blue='#0c3154',mint='#66ffdc',lime='#ceef76',sun='#fff4c3',white='#f1ffff';
  const five=['#ff5659','#59f79a','#50a5ff','#ffdf51','#ff7dcc'];
  const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  const sides=[-1,1];
  function dim(c,a,fn){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);fn();c.restore();
  }
  function veil(c,X,Y,a,col=ink){
    if(a>0)box(c,-X,-Y,2*X,2*Y,rgba(col,a));
  }
  function cut(c,X,Y,t,times){
    for(const v of times)if(abs(t-v)<0.6)veil(c,X,Y,1-rise(abs(t-v),0,0.58));
  }
  function glint(c,x,y,r,col=sun){
    if(r<0.1)return;
    glow(c,x,y,r*1.8,col,0.59);
    poly(c,seq(8,j=>polar(x,y,j*PI/4,j%2?0.09*r:j%4?r:1.61*r)),white);
  }
  function seed(c,x,y,r,col,t){
    if(r<0.2)return;
    glow(c,x,y,r*4,col,0.52);
    pose(c,x,y,r/30,t*0.74);
    disc(c,0,0,30,fade(c,-15,-26,15,26,white,col,deep(col,0.74)));
    ring(c,0,0,32,rgba(col,0.78),2);
    for(let i=0;i<3;i++){
      c.rotate(tau/3);
      path(c,'M0 0 Q-31 -4 -4 -27 Q14 -15 0 0',rgba(ink,0.41),white,1.1);
    }
    disc(c,0,0,9,white);c.restore();
  }
  function pollen(c,X,Y,t,count,col,drift=0){
    for(let i=0;i<count;i++){
      const a=noise(i+130),r=0.7+3*a*a;
      const x=X*(2*frac(noise(i)+drift*t*0.036)-1)+32*cos(t*0.63+i);
      const y=Y*(1-2*frac(noise(i+47)+t*(0.027+0.023*a)));
      const f=0.58+0.36*sin(t*1.7+i);
      if(i%6===0)glow(c,x,y,r*7,col,f*0.69);
      disc(c,x,y,r,rgba(col,f));
    }
  }
  function caption(c,y,text,size,a,col=sun){
    dim(c,a,()=>{
      c.font='600 '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=6;c.lineJoin='round';c.strokeStyle=ink;c.strokeText(text,0,y);
      c.fillStyle=col;c.fillText(text,0,y);
    });
  }
  // Build the helix as a strip in depth. Far rails and bonds go behind
  // the SVG, the close rail goes on the front glass. No screen-space spin.
  function dna(b,c,n,axis,width,spin,turns,amount,alpha=1){
    if(amount<=0||alpha<=0)return;
    const verts=seq(n*4+1,i=>{
      const u=i/(4*n),a=u*turns*tau+spin;
      const p=axis(u),q=axis(u+0.001),angle=atan2(q[1]-p[1],q[0]-p[0])+PI/2;
      const r=width(u)*cos(a);
      return {p:polar(...p,angle,r),q:polar(...p,angle,-r),z:sin(a),u};
    });
    for(let i=0;i<verts.length;i+=4){
      const {p,q,u}=verts[i],on=alpha*rise(amount-u,-0.04,0.025);
      if(on<=0)continue;
      const color=five[(i/4)%5];
      line(b,[p,q],rgba(color,0.23*on),12);
      line(b,[p,q],rgba(white,0.8*on),2.2);
      for(let j=1;j<=4;j++)disc(b,...mix(p,q,j/5),3.6,rgba(color,on));
    }
    for(let i=1;i<verts.length;i++){
      const {p,q,z,u}=verts[i],on=alpha*rise(amount-u,-0.04,0.025);
      if(on<=0)continue;
      for(const d of sides){
        const layer=z*d>0?c:b,col=d>0?mint:lime;
        const pts=d>0?[verts[i-1].p,p]:[verts[i-1].q,q],k=1+0.43*z*d;
        line(layer,pts,rgba(col,0.15*on),21*k);
        line(layer,pts,rgba(col,on*0.84),8*k);
        line(layer,pts,rgba(white,on*0.92),2*k);
        if(i%4===0)dim(layer,on,()=>seed(layer,...pts[1],6.6*k,col,u*17+spin));
      }
    }
  }
  // Five translucent petals, each with a different vein and seed.
  function bloom(c,x,y,r,t,q){
    if(q<=0)return;
    pose(c,x,y,r/206,0.13*sin(t*0.43));
    for(let j=0;j<5;j++){
      const col=five[j],open=rise(q,j*0.07,0.7+j*0.07);
      if(!open)continue;
      pose(c,0,0,open,tau*j/5);
      c.scale(0.32+0.68*open,1);
      path(c,'M0 0 Q-117 -73 0 -214 Q119 -67 0 0',fade(c,0,-214,0,0,rgba(col,0.88),rgba(col,0.24),ink),col,3);
      for(const d of sides)for(let i=1;i<=9;i++){
        const a=i/10;
        const p=seq(12,k=>{
          const u=k/11;
          return [d*sin(PI*a)*45*u,-164*a-u*38-18*sin(PI*u)];
        });
        line(c,p,rgba(white,0.58),1.5);
      }
      line(c,[[0,0],[0,-199]],sun,2);
      seed(c,0,-106,16,col,t);
      c.restore();
    }
    glow(c,0,0,171,mint,q*0.7);
    glint(c,0,0,64*q);c.restore();
  }
  // A drowned observatory. Its reflecting basin holds the dying sky.
  function observatory(c,X,Y,t){
    const death=rise(t,2,10);
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,'#112552','#72436f',ink));
    pollen(c,X,Y,t*0.12,230,white);
    const r=301+99*death,x=92-0.18*r,y=-123+44*death;
    glow(c,x,y,r*1.96,mint,0.66);
    pose(c,x,y,r/320);
    disc(c,0,0,320,fade(c,-200,-228,160,231,'#91f7e4','#226a89','#1b2252',ink));
    c.save();c.beginPath();c.arc(0,0,320,0,tau);c.clip();
    for(let j=0;j<54;j++){
      const a=j*2.4-t*0.04,z=90+230*noise(j);
      const [cx,cy]=polar(0,0,a,z);
      poly(c,seq(19,i=>polar(cx,cy,i*tau/19,34+43*noise(i+j*13))),rgba(j%3?'#30808d':'#68caba',0.32));
    }
    disc(c,128,113,350,'#040d2c98');
    for(let j=0;j<13;j++){
      const angle=j*2.4;
      const pts=seq(24,i=>polar(0,-27,angle+noise(j*24+i)*0.22,18*i*death));
      line(c,pts,rgba('#ff4f48',death*0.49),15);
      line(c,pts,rgba(sun,death*0.93),3);
    }
    c.restore();
    ring(c,0,0,320,mint,3);c.restore();
    for(const d of sides)for(let j=0;j<7;j++){
      const sx=d*(173+154*j+death*j*29),h=270+noise(j+d)*529;
      pose(c,sx,320,1,d*(0.04+death*0.16));
      path(c,'M-55 0L-55 -216L-30 -251L-27 -300L0 -356L42 -232L53 0Z',navy,blue,3);
      box(c,-18,-h,34,h,ink);
      for(let i=1;i<h/26;i++)box(c,-13,-i*26,9,11,i%5?blue:'#eb7958');
      c.restore();
    }
    box(c,-X,280,2*X,Y,fade(c,0,280,0,Y,blue,ink));
    for(let j=0;j<95;j++){
      const x=(noise(j+60)-0.5)*X*2,y=281+noise(j)*Y*0.6;
      line(c,[[x,y],[x+66+50*sin(t+j),y]],rgba(j%2?mint:sun,0.18),3);
    }
  }
  const navy='#08162c';
  // The shore is drawn in three distances. Low buildings survive at
  // the waterline as new towers replace the fields behind them.
  function town(c,X,Y,t,age,night,pan,water){
    const sky=tint('#ffad7c','#193263',night);
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,water,ink,tint('#415d9e','#102245',night),sky,tint(sun,'#bd7495',night)));
    const sx=X*0.49-pan*0.11,sy=water-376-67*cos(t*0.36);
    glow(c,sx,sy,418,sun,0.35);disc(c,sx,sy,98,sun);
    for(let i=0;i<90;i++){
      const x=(noise(i)-0.5)*2*X;
      disc(c,x,-Y+noise(i+17)*Y,1.6,rgba(white,night*0.71));
    }
    for(let i=0;i<3;i++){
      const ridge=seq(141,j=>{
        const x=(j/70-1)*X,u=x*0.005+pan*0.001+i;
        return [x,water-91+32*i-(190-45*i)*abs(cos(u*0.73)+0.19*sin(u*5)+0.06*cos(u*13))];
      });
      poly(c,[...ridge,[X,water],[-X,water]],tint(['#735485','#443e73','#163959'][i],ink,night*0.45));
      line(c,ridge,rgba(sun,0.27),2);
    }
    const modern=rise(age,0.76,0.99);
    // The town changes twice before the glass towers arrive.
    for(const d of sides){
      const x=d*330-pan*0.42;
      for(let j=0;j<5;j++){
        const h=rise(age,0.17+0.047*j,0.32+0.047*j);
        if(!h)continue;
        pose(c,x,water-44-j*51,1-j*0.11);
        c.scale(1,h);
        box(c,-51,-74,102,74,'#472a41');
        for(let w=-2;w<=2;w++)box(c,w*17-5,-52,10,44,'#ffa96f');
        path(c,'M-112 -39 Q-52 -31 -18 -85 H18 Q52 -31 112 -39 L71 -23 H-71Z',navy,'#d38269',2);
        for(let k=-5;k<=5;k++)line(c,[[4*k,-79],[14*k,-34]],'#4c6380',2);
        if(j===4){
          line(c,[[0,-82],[0,-200]],ink,7);
          for(let k=0;k<6;k++)disc(c,0,-94-k*16,11-k,sun);
        }
        c.restore();
      }
    }
    for(let j=-28;j<=28;j++){
      const x=j*66-pan*0.35,h=(110+357*noise(j+103))*rise(age,0.68+noise(j)*0.19,0.98);
      if(abs(x)>X+120||h<2)continue;
      box(c,x,water-h,65,h,fade(c,x,0,x+64,0,navy,blue,ink));
      if(j%4===0)line(c,[[x+32,water-h],[x+32,water-h-44]],ink,4);
      for(let k=1;k<h/21;k++)for(let a=0;a<4;a++){
        if(noise(k*4+a+j*431)>0.52)box(c,x+7+a*14,water-21*k,8,9,rgba(k%3?sun:mint,0.33+night*0.64));
      }
    }
    for(let j=-16;j<=16;j++){
      const x=j*122-pan*0.67,h=56+37*noise(j+21);
      if(abs(x)>X+175)continue;
      pose(c,x,water,0.85+age*0.24);
      box(c,-61,-h,122,h,navy);
      for(let k=-2;k<=2;k++){
        box(c,k*21-7,-h+15,14,28,k%3?rgba('#ffd477',0.86):ink);
        line(c,[[k*21,-h+14],[k*21,-h+42]],ink,2);
      }
      if(!modern||j%3){
        const floors=j%9===1?4:1;
        for(let k=0;k<floors;k++){
          pose(c,0,-h-50*k,1-0.13*k);
          box(c,-28,-35,56,43,blue);
          path(c,'M-85 3 Q-47 3 -19 -36 H19 Q47 3 85 3 L52 14 H-52Z',ink,'#bf7962',2);
          for(let n=-4;n<=4;n++)line(c,[[n*5,-34],[n*15,5]],'#475176',1.7);
          c.restore();
        }
      }
      c.restore();
    }
    if(age>0.53){
      const h=rise(age,0.53,0.71);
      for(let j=-6;j<=6;j++){
        const x=j*296-pan*0.83,y=water-221*h;
        line(c,[[x,water],[x,y]],navy,8);
        line(c,[[x-30,y+6],[x+30,y+6]],ink,6);
        for(let k=0;k<2;k++)line(c,seq(21,i=>[x+14.8*i,y+10+16*k+41*sin(i*PI/20)]),ink,2);
      }
    }
    box(c,-X,water,X*2,Y-water,fade(c,0,water,0,Y,blue,'#102b46',ink));
    for(let j=0;j<315;j++){
      const x=(noise(j+153)-0.5)*2*X,y=water+noise(j+39)**2*(Y-water);
      const a=sin(t*2.2+j),l=4+noise(j+76)*41;
      const warm=abs(x-sx)<82+53*a||j%7===1;
      line(c,[[x-l,y+a*3],[x+l,y+a*3]],rgba(warm?sun:mint,warm?0.51:0.14),1+3*noise(j));
    }
  }
  function ripple(c,x,y,r,col,a){
    if(a<=0)return;
    pose(c,x,y);c.scale(1,0.21);
    ring(c,0,0,r,rgba(col,a),5);ring(c,0,0,r*0.84,rgba(col,a*0.54),3);
    c.restore();
  }
  function person(c,x,y,s,col,t,modern){
    pose(c,x,y,s);
    const cloth=tint(col,ink,0.62);
    for(const d of sides){
      line(c,[[d*7,-53],[d*11,-6],[d*18,-4]],ink,13);
      line(c,[[d*7,-53],[d*11,-10]],cloth,9);
    }
    path(c,modern?'M-18 -90L17 -90L23 -41L-22 -41Z':'M-18 -90L17 -90L28 -17L-28 -17Z',cloth,ink,3);
    line(c,[[-15,-86],[13,-60]],col,4);
    box(c,-19,-61,38,8,modern?white:ink);
    disc(c,0,-103,15,'#e4a984');
    path(c,'M-16 -101Q-19 -126 7 -119Q21 -113 14 -92L7 -108L-8 -102L-11 -91Z',ink);
    if(!modern)disc(c,-7,-119,8,ink);
    const hand=[27,-77+5*sin(t*2)];
    line(c,[[13,-83],[21,-66],hand],ink,14);
    line(c,[[13,-83],[21,-66],hand],col,8);
    disc(c,...hand,5,sun);
    seed(c,hand[0],hand[1]-17,9,col,t);c.restore();
  }


  // A drop becomes a lens on the five Bio Particles. Use a slow change
  // in magnification rather than cutting between two planet shots.
  function lens(c,x,y,r,t){
    if(r<1)return;
    pose(c,x,y,r/200);
    disc(c,0,0,200,fade(c,-130,-161,143,140,'#2b898f',ink,blue,'#88ffc6'));
    ring(c,0,0,199,mint,4);
    ring(c,0,0,184,'#b7f6ee64',3);
    for(let j=0;j<90;j++){
      const a=j*2.4+t*0.17;
      const p=polar(0,0,a,110+51*cos(j+t*0.28));
      disc(c,...p,2+noise(j)*5,rgba(mint,0.32));
    }
    for(let j=0;j<5;j++){
      const p=polar(0,0,j*tau/5+t*0.9,88+32*sin(j+t));
      seed(c,...p,20,five[j],t);
    }
    path(c,'M-157 -62Q-119 -180 10 -171Q-76 -144 -157 -62','#efffffaf');
    glint(c,-114,-147,24);c.restore();
  }
  // A spit of rock across the shallows anchors the silhouettes. Keep
  // the reflections broken into short streaks instead of mirroring the sky.
  function shoal(c,x,y,w,t){
    pose(c,x,y);
    const edge=seq(43,i=>[w*(i/21-1),-9-18*noise(i)*sin(i*PI/42)]);
    poly(c,[...edge,[w*0.84,8],[-w*0.9,8]],navy);
    line(c,edge,rgba(mint,0.39),2);
    for(let j=0;j<16;j++){
      const u=noise(j+7)*w*1.8-w*0.9;
      line(c,[[u,9+2*j],[u+31+15*cos(j+t),9+2*j]],rgba(white,0.27),2);
    }
    c.restore();
  }
  function landingParty(c,t,y,modern,arrive){
    for(let j=0;j<5;j++){
      const x=(j-2)*154,s=1.15+0.37*cos((j-2)*0.77);
      const foot=y+63+35*cos(j*1.9);
      shoal(c,x,foot+9,94,t);
      ripple(c,x,foot,64+30*sin(t+j),five[j],0.55);
      pose(c,x,foot);c.scale(1,-0.55);
      dim(c,0.21,()=>person(c,0,0,s,five[j],t+j,modern));c.restore();
      person(c,x,foot,s,five[j],t+j,modern);
      const k=rise(arrive,j*0.13,0.47+j*0.13);
      const at=v=>[x+27*s+(1-v)*169*sin(6*v+j),foot-94*s-(1-v)*667];
      ribbon(c,seq(28,i=>at(max(0,k-0.27+0.01*i))),13,five[j],1-k**9);
      seed(c,...at(k),17-6*k,five[j],t);
      glow(c,x,foot-76,166,five[j],0.36*k);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,place,shoot,vector}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('bioman','after'),-120,-112,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*112/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,2.1),leave=rise(t,2,5),returning=rise(t,27,31);
      const small=leave*(1-returning),turn=rise(t,40,42.6);
      const p=mix(start,mix([0,-73],[-X+94,-Y+99],small),enter);
      const scale=lerp(r.width/240/k,lerp(1.13,0.36,small),enter);
      place(key,...p,scale,turn*PI/2,1);
      b.globalAlpha=c.globalAlpha=enter;
      if(t<11){
        observatory(b,X,Y,t);
        const birth=rise(t,3.2,9.7);
        for(let j=0;j<5;j++){
          const a=j*tau/5+0.36*t;
          const at=u=>polar(0,190-292*u,a+u*2,32+u*211);
          const u=rise(t,2.8+j*0.49,8.2+j*0.5);
          seed(c,...at(u),23*birth,five[j],t);
          ribbon(b,seq(25,i=>at(max(0,u-0.48+0.02*i))),14,five[j],birth);
        }
        caption(c,min(391,Y*0.8),'B I O',30,gate(t,1.6,3,6.3,8));
      }else if(t<20){
        const u=t-11,reach=rise(u,4,9);
        box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,ink,'#0e2741',ink));
        pollen(b,X,Y,t,162,white,1.1);
        const y=-72+reach*(Y+178);
        lens(b,0,y,74+219*rise(u,0,3.9)-279*reach,t);
        for(const d of sides){
          const at=v=>[d*(225+142*cos(5*v))*(1-reach),y-822*v];
          ribbon(b,seq(32,j=>at(j/31)),21,d>0?mint:lime,reach*(1-reach)*3);
        }
        dna(b,c,18,v=>[0,y+(v-0.5)*850],v=>306*sin(v*PI),t*2,1.65,rise(u,0,3),gate(u,0,1,4.1,7));
      }else if(t<30){
        const u=t-20;
        town(b,X,Y,t,0,0.85,78*sin(u*0.46),45);
        for(let j=0;j<9;j++){
          const q=phase(u,j*0.25,3.9+j*0.25);
          ripple(b,0,168,9+942*q,mint,1-q);
        }
        landingParty(b,t,135,false,phase(u,0.7,7.5));
        caption(c,-min(391,Y*0.81),'J A P A N    /    1 4 8 4',32,gate(u,0.3,1.5,5.8,7.2));
        pollen(c,X,Y,t,75,mint);
      }else{
        const u=t-30;
        veil(b,X,Y,1);
        glow(b,0,-73,618,blue);
        bloom(b,0,-73,414,t,rise(u,0,5.6));
        const wind=rise(u,5,10.3);
        // Nine luminous bonds contract to the etched rungs on the key.
        dna(b,c,9,v=>[(v-0.5)*lerp(864,168,wind),-73],
          ()=>lerp(196,25,wind),t*1.6*(1-wind)-PI/2,1.5,rise(u,1.6,5.7),gate(u,1,2,10,11.5));
        for(let j=0;j<5;j++){
          const a=j*tau/5-PI/2,lock=rise(u,5+j*0.61,7.8+j*0.53);
          const target=[(j-2)*24.8,4];
          const q=mix(polar(0,-73,a+2*(1-lock),329),target,lock);
          seed(c,...q,(21-13*lock)*gate(u,0.3,2.7,10,10.6),five[j],t);
        }
        for(let j=0;j<8;j++){
          const q=phase(u,10+j*0.34,13.2+j*0.34);
          ripple(c,0,93,q*1150,five[j%5],sin(q*PI));
        }
        pollen(c,X,Y,t,105,mint);
        veil(c,X,Y,rise(u,14.4,16));
      }
      cut(c,X,Y,t,[11,20,30]);
    }).finished;
  }

  // The old willow is the fixed point in the time lapse. A branch has
  // its own birth time so the tree grows from the trunk to the tips.
  const branches=[];
  function branch(x,y,angle,len,level,id){
    const q=polar(x,y,angle,len);
    branches.push({x,y,q,level,id});
    if(level<6)for(const d of sides){
      const turn=0.23+0.52*noise(id*11+d);
      branch(...q,angle*0.82-0.18*PI/2+d*turn,len*(0.65+0.24*noise(id+d)),level+1,id*2+(d+1)/2);
    }
  }
  for(const d of sides)branch(0,0,-PI/2+d*0.31,143,0,d<0?2:3);
  function willow(c,x,y,s,age,t,season){
    pose(c,x,y,s);
    const leaf=tint('#62c496','#ff966c',rise(season,0.38,0.66));
    for(const d of sides)for(let j=0;j<4;j++){
      line(c,[[d*7,-41],[d*(26+j*9),-7],[d*(64+j*18),4]],ink,11-j*2);
    }
    for(const a of branches){
      const f=rise(age,a.level*0.104,a.level*0.104+0.26);
      if(!f)continue;
      const [xx,yy]=mix([a.x,a.y],a.q,f);
      const q=[xx+(a.level>3?5*sin(t*1.7+a.id):0),yy];
      line(c,[[a.x,a.y],q],ink,4+4*(6-a.level));
      line(c,[[a.x-4,a.y],q],'#846575',1.1+(6-a.level)*0.81);
      if(a.level<5)continue;
      const snow=gate(season,0.69,0.83,0.9,1);
      disc(c,...q,f*(13+19*noise(a.id)),rgba(leaf,0.47*(1-snow)));
      for(let k=0;k<4;k++){
        const p=polar(...q,k*1.56+a.id,22*f);
        disc(c,...p,(4+noise(k+a.id)*7)*f,tint(tint('#ffabc6',leaf,rise(season,0.16,0.27)),white,snow));
      }
    }
    c.restore();
  }
  function rail(c,X,y,t,q){
    if(!q)return;
    pose(c,0,y+395*(1-q));
    for(let x=-X;x<X;x+=302){
      box(c,x,0,36,560,navy);line(c,[[x,91],[x+143,0]],blue,18);
    }
    box(c,-X,0,2*X,32,ink);
    line(c,[[-X,2],[X,2]],mint,2);
    const run=phase(t,28,36);
    for(let j=0;j<7;j++){
      const x=lerp(-X-365,X+2470,run)-338*j;
      if(abs(x)>X+211)continue;
      pose(c,x,-10);
      path(c,'M-162 0V-130Q-162 -154 -130 -154H132L162 -119V0Z',fade(c,0,-154,0,0,white,'#6d879b',blue),ink,3);
      box(c,-161,-56,321,19,'#ca3440');
      for(let k=-3;k<=3;k++){
        box(c,k*42-17,-121,34,56,ink);
        box(c,k*42-14,-118,28,48,sun);
        disc(c,k*42,-84,9,ink);box(c,k*42-11,-76,22,7,ink);
      }
      if(!j)glow(c,151,-35,110,sun);
      c.restore();
    }
    c.restore();
  }
  // Successive hands meet at the same five points under the frame.
  // One adult and one child occupy each lane. The child grows into the
  // next adult without losing its light at the generation boundary.
  function succession(c,t,age){
    const q=gate(t,6,8.5,26,28);
    if(!q)return;
    dim(c,q,()=>{
      for(let j=0;j<5;j++){
        const x=(j-2)*163,y=310+23*cos(j*3);
        const phase=frac((t-6)/6+j*0.089),pass=rise(phase,0.24,0.61);
        const grow=rise(phase,0.64,1);
        const small=0.51+0.47*grow;
        const left=x-46-70*grow,right=x+46-92*grow;
        shoal(c,x,y+10,89,t);
        dim(c,1-grow,()=>person(c,left,y,0.98,five[j],t+j,age>0.63));
        dim(c,rise(phase,0,0.19),()=>person(c,right,y,small,five[j],t+2+j,age>0.59));
        const point=mix([left+26,y-94],[right+27*small,y-94*small],pass);
        point[1]-=sin(pass*PI)*38;
        seed(c,...point,11+7*sin(pass*PI),five[j],t);
      }
    });
  }
  // In 1984 a cold machine signal erases the reflection first. Five
  // independent beams perforate its advancing grid, restoring the colour.
  function blackout(c,X,Y,t){
    const attack=gate(t,32.8,35.4,37,41.7);
    if(!attack)return;
    const y=lerp(Y+18,-Y,attack);
    c.save();c.beginPath();c.rect(-X,y,2*X,Y-y);c.clip();
    veil(c,X,Y,0.67*attack,ink);
    for(let j=-14;j<15;j++){
      const x=j*137;
      line(c,[[x,y],[x,Y]],'#8491ad66',1.6);
    }
    for(let j=0;j<(Y-y)/77;j++)line(c,[[-X,y+77*j],[X,y+77*j]],'#8b9cc84d',2);
    line(c,[[-X,y],[X,y]],'#ef426f',3);
    for(let j=0;j<5;j++){
      const x=(j-2)*154,q=rise(t,36.6+0.39*j,38.75+0.39*j);
      const len=Y*q*1.6;
      const col=five[j];
      const pts=seq(26,i=>[x+28*sin(i*0.23+t*2),161-len*i/25]);
      ribbon(c,pts,24,col,q);
      glow(c,x,127,142,col,q*0.66);
      glint(c,...pts[25],35*q,col);
    }
    c.restore();
  }
  // A matched close-up across generations. The coloured edge of the
  // receiving sleeve is the same colour as the light leaving the palm.
  function palm(c,x,y,s,d,angle,col){
    pose(c,x,y,s,angle);c.scale(d,1);
    const skin=fade(c,0,-47,0,114,'#ffe8bb','#c58167','#693d4c','#321f3a');
    // Fingertips curve upward, with the far fingers tucked behind.
    for(let i=2;i>=0;i--){
      pose(c,-22,18-13*i,1-i*0.09,-0.11*i);
      path(c,'M-54 -11 Q1 -31 48 -21 L105 -42 Q136 -51 125 -29 L74 4 Q40 35 -34 48Z',skin,ink,3);
      c.restore();
    }
    path(c,'M-249 43 L-132 15 Q-100 -4 -70 -8 L-16 -49 Q14 -68 21 -48 Q25 -38 -2 -19 L-18 -2 Q22 8 53 3 L121 -27 Q141 -34 138 -17 Q133 -1 71 34 Q26 70 -78 75 L-235 132Z',skin,ink,4);
    path(c,'M-77 1 Q-34 -21 -18 30 Q-56 3 -77 1','#7d454b');
    line(c,[[-97,19],[-67,1],[-12,19],[49,16]],'#ffcca2',3);
    path(c,'M-980 84 L-172 2 L-139 127 L-960 426Z',fade(c,-158,-6,-145,130,col,blue,ink),ink,5);
    for(let i=0;i<3;i++)line(c,[[-183-i*18,9+i],[-152-i*18,123+i*3]],i===1?mint:sun,6);
    c.restore();
  }
  function handover(c,X,Y,t){
    const u=t-9,pass=rise(u,1.6,5.2);
    const left=gate(u,-0.5,1.6,2.5,6.3),right=rise(u,0.1,4.9);
    const lx=-317+151*left,rx=327-153*right;
    veil(c,X,Y,0.85);
    glow(c,0,11,559,blue);
    pollen(c,X,Y,t,99,mint,0.21);
    palm(c,lx,46+73*(1-left),1,1,-0.06*left,'#c25064');
    palm(c,rx,86-25*right,0.74,-1,0.15*right,'#56b3c9');
    for(let j=0;j<5;j++){
      const v=rise(u,1.29+j*0.38,3.66+j*0.38);
      const at=f=>[lerp(lx+24,rx-11,f)+(j-2)*21,
        lerp(-57,-19,f)-(125+32*j)*sin(PI*f)+14*sin(u*2+j)];
      const p=at(v);
      ribbon(c,seq(24,k=>at(max(0,v-(23-k)*0.014))),9,five[j],sin(PI*v));
      seed(c,...p,13+7*sin(PI*v),five[j],u);
    }
    glow(c,lx,0,161,sun,0.39*(1-pass));
    glow(c,rx,0,161,mint,0.45*pass);
  }
  function chest(sc){
    const g=sc.vector(root.SentaiRobot.render([5],{cradle:false}),-200,-165,400,560);
    return (...args)=>sc.place(g,...args);
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,frame=chest(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const age=rise(t,4,34),season=frac(t/9.5+0.13);
      const night=0.5+0.39*cos(t*0.54),pan=211*sin(t*0.16);
      const end=rise(t,39,48),y=-61+21*sin(t*0.92)-114*end;
      const z=2.91+0.44*cos(t*0.58)+1.22*end;
      town(b,X,Y,t,age,night,pan,129);
      shoal(b,-313-pan,242,175,t);
      shoal(b,415-pan,221,146,t);
      willow(b,-313-pan,236,1.2,0.19+age,t,season);
      willow(b,415-pan,213,0.87,0.11+age,t,season);
      succession(b,t,age);
      rail(b,X,318,t,rise(t,24,28));
      blackout(b,X,Y,t);
      for(let i=0;i<93;i++){
        const k=frac(noise(i)+0.11*t),x=(2*noise(i+9)-1)*X+103*sin(k*4+i),py=-Y+2*k*Y;
        const col=season<0.22?'#ffb0d2':season<0.47?mint:season<0.73?'#ff9953':white;
        if(season>0.72)disc(b,x,py,3+noise(i)*4,col);
        else{
          pose(b,x,py,0.43+noise(i),t+i);
          path(b,'M-9 0Q0 -9 12 0Q0 8 -9 0',col);b.restore();
        }
      }
      // The frame remains suspended above the same rock. Families pass
      // their light across the rails, one generation at a time.
      const grow=rise(t,0,3.3);
      const close=gate(t,8.9,9.8,15.4,16.3);
      frame(0,y,z,0,grow*(1-close),0.09*sin(t*0.75));
      glow(b,0,y,415,ink,0.92);
      for(let j=0;j<5;j++){
        const x=(j-2)*20*z,wave=sin(t*2.1+j);
        const v=rise(t,4+j*1.68,7+j*1.68);
        const at=u=>[x+71*sin(u*5+j+t*0.8)*(1-u),lerp(246,y,u)];
        const pts=seq(41,k=>at(k/40*v));
        line(b,pts,rgba(five[j],0.21),13);
        line(b,pts,five[j],3);
        seed(c,x,y+7*wave,15*grow*(1-gate(t,33.7,35.8,36.6+j*0.39,38.75+j*0.39)),five[j],t);
        for(let k=0;k<4;k++){
          const f=frac(k/4+t*0.34+j/5);
          glow(b,...at(f*v),18,five[j],v);
        }
        ripple(b,at(0)[0],246,66+38*wave,five[j],0.39);
      }
      dna(b,c,28,u=>[0,y+(u-0.5)*784],u=>(216+36*sin(t+4*u))*sin(u*PI),
        -t*1.4,2.7,rise(t,15.3,20.6),gate(t,15.5,16.4,21,24));
      if(t>35)dim(c,rise(t,35,39)*(1-end),()=>landingParty(c,t,128,true,1));
      dim(c,close,()=>handover(c,X,Y,t));
      const year=1484+Math.round(500*age);
      pose(c,0,-min(623,Y*0.84));
      dim(c,gate(t,0.6,2,40,42),()=>{
        box(c,-154,-37,308,74,'#061429ec');
        for(const d of sides)line(c,[[-139,32*d],[139,32*d]],mint,1.5);
        caption(c,0,String(year).split('').join(' '),46,1);
      });
      c.restore();
      // Release the suspension in place. Ripples contract toward the keel.
      for(let j=0;j<5;j++){
        const u=phase(t,39.8+j,43.5+j);
        if(u<=0||u>=1)continue;
        const r=(1-u)*487;
        ripple(c,0,y,r,five[j],sin(PI*u));
        for(const d of sides)glint(c,d*r,y,33*sin(PI*u),five[j]);
      }
      veil(c,X,Y,1-grow+rise(t,46,48));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }


  // Under the lake, layers of suspended plankton and the ribs of a
  // submerged dock move in parallax as the camera cranes down and round.
  const particles=seq(350,i=>[2380*noise(i+570)-1190,2090*noise(i+713),2280*noise(i+77)-1140]);
  function deepLake(c,X,Y,t,energy){
    const {aim,face,seg,ringOn,paint}=space;
    const angle=0.41*t,depth=rise(t,0,11);
    const P=aim([960*sin(angle),1880-1524*depth,-960*cos(angle)],[0,1560-1180*depth,0],0,{f:651,near:64});
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,tint('#165f81','#229d99',energy),blue,ink,'#01050d'));
    for(let j=-5;j<6;j++){
      const x=242*j+177*sin(t*0.44+j);
      poly(c,[[x,-Y],[x+110,-Y],[x-520,Y],[x-873,Y]],
        fade(c,0,-Y,0,Y,'#b4f9f925','#21708712','#03172400'));
    }
    const items=[];
    for(let j=0;j<24;j++){
      const a=j*tau/24,r=1230+193*cos(3*a),h=352+noise(j)*580;
      const at=(da,y,dr=0)=>[(r+dr)*sin(a+da),y,(r+dr)*cos(a+da)];
      const d=P.view(at(0,h/2))[2];
      if(d<52)continue;
      items.push({d,draw:()=>{
        face(c,P,[at(-0.049,0),at(0.05,0),at(0.035,h,-103),at(-0.037,h,-103)],
          pts=>space.vfade(c,pts,ink,navy,'#156777'),ink,2);
        for(let n=0;n<6;n++){
          const q=(n+1)/7;
          seg(c,P,at(-0.036,q*h,-100*q),at(0.036,q*h,-100*q),n%2?blue:mint,2);
        }
        const p=P.proj(at(0,h,-103));
        if(p)glow(c,p[0],p[1],min(190,94000/p[2]),five[j%5],energy);
      }});
    }
    paint(items);
    for(let j=0;j<6;j++)ringOn(c,P,0,0,216+j*83,rgba(j%2?mint:lime,0.18+energy*0.43),3,15+j*4,72);
    particles.forEach(([x,y,z],j)=>{
      const p=P.proj([x,(y+t*39)%2090,z]);
      if(!p||abs(p[0])>X||abs(p[1])>Y)return;
      const r=min(8,1854/p[2]);
      disc(c,p[0],p[1],r,rgba(j%2?mint:lime,0.45));
      if(j%6===0)glow(c,p[0],p[1],r*8,mint,0.29);
    });
  }
  // A ray has a flexible leading edge, trailing ribs and two sensory
  // filaments. Centre to tip phase lag gives each wing a travelling wave.
  function ray(c,x,y,s,angle,t,col){
    pose(c,x,y,s,angle);
    const tail=seq(48,j=>[22*sin(j*0.15+t*3)*j/47,18+4.6*j]);
    ribbon(c,tail,5,col,0.94);
    for(const d of sides){
      const edge=(v,back)=>{
        const flap=sin(t*2.48-v*2.4)*v;
        return [d*v*177,-49+v*26+flap*87+back*121*(1-v)**1.9];
      };
      const points=seq(25,i=>edge(i/24,0)).concat(seq(25,i=>edge(1-i/24,1)));
      poly(c,points,fade(c,0,0,d*170,0,navy,rgba(col,0.51),white),mint,2);
      for(let j=1;j<16;j++){
        const v=j/16;
        line(c,[edge(v*0.62,1),edge(v,0)],rgba(white,0.52),1.6);
        disc(c,...edge(v,0),2.8,white);
      }
      line(c,[[d*13,-38],[d*25,-72],[d*15,-91+8*sin(t*4)]],col,4);
      glint(c,d*21,-31,8,col);
    }
    seed(c,0,0,13,col,t);
    c.restore();
  }
  // Generate a short, local pressure wave for each beat. The signal
  // reaches the foot frames after it leaves the centre of the chest.
  const beats=[12.4,15.1,17.2,19.1,20.8,22.3,23.7,25,26.3,27.6,28.9,30.2,31.5,32.8,34.1,35.4,36.7,38];
  function beat(t){
    let v=0;
    for(const b of beats)v+=gate(t,b,b+0.16,b+0.21,b+0.45)+0.54*gate(t,b+0.34,b+0.51,b+0.57,b+0.83);
    return min(1,v);
  }
  function trace(c,X,y,t,a){
    const points=seq(421,i=>{
      const time=t-3.4*(0.82-i/420);
      let v=0;
      for(const b of beats){
        const u=time-b;
        if(u<0||u>0.56)continue;
        v+=gate(u,0,0.055,0.06,0.106)*16-gate(u,0.08,0.135,0.15,0.22)*66+
          gate(u,0.16,0.23,0.24,0.32)*30-gate(u,0.31,0.41,0.46,0.56)*13;
      }
      return [X*1.7*(i/420-0.5),y+v];
    });
    line(c,points,rgba(mint,0.25*a),11);line(c,points,rgba(mint,a),3);
  }
  function nerves(c,x,y,s,t,energy){
    pose(c,x,y,s);
    for(const d of sides){
      const pts=[[0,0],[d*47,-4],[d*36,35],[0,38],[0,132],[d*32,153],[d*32,234],[d*44,316],[d*44,353],[d*70,360]];
      const at=v=>{
        const i=min(8,floor(v*9));
        return mix(pts[i],pts[i+1],v*9-i);
      };
      const q=rise(t,12.4,19.6);
      const path=seq(87,i=>at(q*i/86));
      line(c,path,rgba(mint,energy*0.24),8);
      line(c,path,rgba(mint,energy),1.9);
      for(let j=0;j<9;j++){
        const a=beat(t-j*0.163);
        glow(c,...pts[j],17+29*a,mint,a*energy);
        disc(c,...pts[j],2+2*a,rgba(white,a*energy));
      }
    }
    c.restore();
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,vector,shoot}=sc;
    const body=vector(root.SentaiRobot.render(4),-200,-165,400,560);
    const frame=chest(sc);
    const dest=[(m.e+200*m.a)/k-X,(m.f+165*m.d)/k-Y];
    await shoot(54000,(b,c,t)=>{
      const dock=rise(t,2,8.2),pulse=beat(t),wake=rise(t,12,21),returning=rise(t,49,54);
      const surface=rise(t,36,41),a=1-returning;
      const widen=rise(t,14,22);
      const z=lerp(3.51-2.11*widen+0.17*surface,m.a/k,returning);
      const [x,y]=mix([0,lerp(-43,-184,widen)+0.12*(1-dock)*Y],dest,returning);
      const scale=lerp(4.6,z,dock);
      b.globalAlpha=c.globalAlpha=a;
      if(surface<1)deepLake(b,X,Y,t,wake);
      dim(b,surface,()=>town(b,X,Y,t,1,1-rise(t,40,49),61*sin(t*0.34),177));
      veil(b,X,Y,gate(t,7.9,9.6,12.4,14.6)*0.72);
      if(t<12){
        for(const d of sides){
          const width=238+rise(t,7.8,12)*(X+200);
          line(b,[[d*X,0],[d*width,y]],'#14314b',67);
          line(b,[[d*X,0],[d*width,y]],'#487089',32);
          ring(b,d*width,y,32,mint,3);
        }
      }
      place(body,x,y+(1-dock)*476,z,0,a*rise(t,0.9,4.2));
      frame(x,y-215*(1-dock),scale,(1-dock)*0.28*sin(t*2),a);
      const fuel=gate(t,2,5.5,8,10);
      for(let j=0;j<5;j++){
        const q=polar(x,y,t*1.5+j*tau/5,lerp(312,0,rise(t,5,8.2)));
        seed(c,...q,fuel*17,five[j],t);
        glint(c,...q,34*gate(t,7.7,8.1,8.23,8.89),five[j]);
      }
      if(t<27)trace(c,X,min(Y*0.79,382),t,gate(t,8.1,9.7,21.4,26));
      // A small pulse at each contact, then the frame goes quiet until
      // the delayed heartbeat. No full-field flash on contact.
      for(const d of sides){
        const lock=gate(t,7.85,8.24,8.46,9.23);
        glint(c,x+d*51*z,y-10*z,51*lock,mint);
      }
      const lit=gate(t,12.3,14.1,46,51);
      if(lit){
        glow(c,x,y,132+137*pulse,mint,lit*(0.45+pulse*0.4));
        seed(c,x,y,(21+14*pulse)*lit,mint,t);
        nerves(c,x,y,z,t,lit);
      }
      for(const b0 of beats){
        const v=phase(t,b0,b0+2.3);
        if(v>0&&v<1){
          ring(b,x,y,814*v,rgba(mint,0.41*(1-v)),4);
          ripple(b,x,y+361*z,v*771,mint,1-v);
        }
      }
      if(t>18&&t<41){
        // The water answers. Five rays circle the dock, then climb.
        const lift=rise(t,32,41);
        for(let j=0;j<5;j++){
          const col=five[j],v=(t-20)*0.54+j*tau/5;
          const r=min(0.7*X,557);
          const size=0.79+0.33*cos(v);
          const scale=size*gate(t,18+j,21+j,37+j*0.2,40+j*0.2);
          const px=r*sin(v),py=246*cos(v*2+j)-lift*(Y+287);
          if(scale>0)ray(cos(v)>0?c:b,px,py,scale,0.67*cos(v),t+j,col);
        }
        dna(b,c,42,u=>[117*sin(u*6+t*0.63),Y-u*2*Y],u=>241+53*cos(u*11+t),
          t*1.4,3.4,rise(t,25,33),gate(t,25,27,35,39)*0.84);
      }
      if(surface>0){
        ripple(b,0,393,332+62*cos(t*2),mint,surface);
        // Golden rain returns to the same shoreline as the opening drop.
        for(let i=0;i<84;i++){
          const k=frac(t*0.46+noise(i+11)),px=(noise(i)-0.5)*2*X,py=lerp(-Y,226+133*noise(i+4),k);
          line(b,[[px+8,py-41],[px,py]],rgba(sun,0.34*surface),2);
          if(k>0.88)ripple(b,px,226+133*noise(i+4),380*(k-0.88),sun,(1-k)*4*surface);
        }
        dim(b,gate(t,38,42,46.8,51),()=>bloom(b,0,-73,421,t,rise(t,38,45)));
        for(let j=0;j<5;j++){
          const q=rise(t,43+j*0.6,47+j*0.58);
          const p=mix(polar(0,-73,j*tau/5-PI/2,278),[x,y],q);
          glint(c,...p,51*gate(t,41,44,48,50),five[j]);
        }
      }
      pollen(c,X,Y,t,94,mint,0.16);
      veil(c,X,Y,1-rise(t,0,1.64));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:48000,wake:false,trail,land};
  themes.bioman={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
