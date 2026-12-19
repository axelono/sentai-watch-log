// Ohranger — The Sun Vault
(function(root){
  'use strict';
  const {themes,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    deep,frac,puffs,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot}=Math;
  const ink='#090e20',brass='#bd6323',gold='#ffc641',sun='#fffad3',ice='#67eaff',alarm='#ff284b';
  const colors=['#42eb95','#5ca8ff','#ff91cf','#ffdd3d','#ff4039'];
  const sides=[-1,1],five=[0,1,2,3,4];
  const metal=(c,x,y,w,h)=>fade(c,x,y,x+w,y+h,'#182944','#7890a6','#ebffff','#4b6180','#11172a');
  const gilt=(c,x,y,w,h)=>fade(c,x,y,x+w,y+h,'#762915',gold,sun,'#ea8a23','#6e2b18');
  function wash(c,X,Y,q,col=sun){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  function crest(c,i,x,y,s,a=0,col=colors[i]){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const paint=fade(c,-28,-43,37,41,sun,col,deep(col,0.5));
    if(i===2){ring(c,0,0,33,ink,20);ring(c,0,0,33,paint,14);}
    else if(i===3){
      for(const d of sides){
        box(c,d*20-13,-40,26,80,ink);box(c,d*20-10,-37,20,74,paint);
      }
    }else{
      const n=i===4?10:i===1?3:4;
      const pts=Array.from({length:n},(_,j)=>polar(0,0,j*tau/n-(i?PI/2:PI/4),i===4&&j%2?22:49));
      poly(c,pts,paint,ink,4);
      poly(c,pts.map(([x,y])=>[x*0.53,y*0.53]),ink,sun,1.4);
    }
    c.restore();
  }
  function burst(c,x,y,u,col,r=411){
    if(u<=0||u>=1)return;
    const q=1-(1-u)**3;
    c.save();c.globalAlpha*=1-u;
    glow(c,x,y,r,col);ring(c,x,y,r*q,col,8);ring(c,x,y,r*q*q,sun,3);
    for(let j=0;j<98;j++){
      const a=2.4*j,l=r*(0.16+noise(j));
      const at=v=>polar(x,y+u*u*97,a,l*v);
      line(c,[at(q*0.71),at(q)],j%3?col:sun,1+noise(j+5)*5);
      if(j%4===0){
        pose(c,...at(q),0.7+noise(j),a+u*7);
        poly(c,[[-12,-9],[7,-6],[15,2],[-5,7]],j%8?col:ink,sun,1);c.restore();
      }
    }
    c.restore();
  }
  function laser(c,a,b,w,col,t){
    if(w<=0)return;
    line(c,[a,b],col+'30',w*3.8);line(c,[a,b],col,w*1.35);line(c,[a,b],sun,w*0.65);
    for(let j=0;j<13;j++)glow(c,...mix(a,b,frac(t*1.7+j/13)),w*(2+sin(j+t*9)),col);
    glow(c,...b,w*5,col);
  }
  function dust(c,X,Y,t,col,force=1){
    c.save();c.globalAlpha*=force;
    for(let j=0;j<171;j++){
      const z=0.33+noise(j+35);
      const x=(frac(noise(j)+0.032*t*z+sin(t+j)*0.014)-0.5)*2*X;
      const y=(0.5-frac(noise(j+18)+t*0.13*z))*2*Y;
      line(c,[[x,y],[x+z*4,y-z*z*8]],col,1.7*z);
      if(j%7===0)glow(c,x,y,z*14,col);
    }
    c.restore();
  }
  // The foundry’s iris and the gears cast off when its hull breaks.
  function wheel(c,x,y,r,a,heat=0){
    if(r<=0)return;
    pose(c,x,y,r/100,a);
    const col=tint(alarm,gold,heat);
    const pts=Array.from({length:96},(_,i)=>polar(0,0,i*tau/96,i%4<2?103:94));
    poly(c,pts,metal(c,-86,-39,145,111),ink,2);
    disc(c,0,0,84,ink);ring(c,0,0,79,col,2);
    for(let i=0;i<12;i++){
      pose(c,0,0,1,i*PI/6);
      path(c,'M-16 -73 L14 -73 L29 -43 L2 -23Z',metal(c,-13,-74,31,42),ink,1.5);
      box(c,-8,-69,15,3,col);disc(c,3,-55,3,ink);
      c.restore();
    }
    disc(c,0,0,36,ink);ring(c,0,0,37,metal(c,-36,-36,72,72),6);
    glow(c,0,0,42,col);ring(c,0,0,22,col,3);
    c.restore();
  }
  // Each guard is a separately posed crop of the actual paired SVG part.
  function split(sc,parts,cx,cy,w,h){
    const pair=sides.map(d=>{
      const g=sc.vector(root.SentaiRobot.render(parts,{cradle:false}),-w/2,-h/2,w,h);
      g.firstElementChild.setAttribute('viewBox',[200+d*(200-cx)-w/2,cy-h/2,w,h].join(' '));
      g.firstElementChild.setAttribute('overflow','hidden');return g;
    });
    return (d,...pose)=>sc.place(pair[d<0?0:1],...pose);
  }
  const guards=sc=>split(sc,[16],113,266,56,72);
  function rig(sc){
    const body=sc.vector(root.SentaiRobot.render([1,2,3,4,5,6,9,10,11,12,13,14,15]),-200,-266,400,560);
    const upper=split(sc,[7],118,185,46,90);
    const fore=split(sc,[7,8],112,279,51,104);
    const guard=guards(sc);
    return (x,y,s,q,dock,t,show)=>{
      sc.place(body,x,y,s,0,show);
      const contact=[];
      for(const d of sides){
        const shoulder=[x+d*72*s,y-128*s];
        const a=d*q*0.34,b=d*q*2.39;
        const swing=(p,dx,dy,r)=>[p[0]+s*(dx*cos(r)-dy*sin(r)),p[1]+s*(dx*sin(r)+dy*cos(r))];
        upper(d,...swing(shoulder,d*10,47,a),s,a,show);
        const elbow=swing(shoulder,d*16,92,a);
        fore(d,...swing(elbow,0,49,b),s,b,show);
        const spot=swing(elbow,-d,36,b);
        contact.push(spot);
        const orbit=[x+d*(266+83*cos(t*2)),y+183*sin(t*1.7+d)];
        guard(d,...mix(orbit,spot,dock),lerp(2.17,s,dock),b+d*tau*rise(t,0,6.7),show);
      }
      return mix(contact[0],contact[1],0.5);
    };
  }

  const {aim,face,seg,ringOn,paint,vfade}=space;
  const {rgba}=root.SentaiKeyTurnKit.canvas;
  const lapis='#163f72',turquoise='#39f5df',sand='#d47e42';
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const orbit=(a,r,y,z=0)=>[sin(a)*r,y,z-cos(a)*r];
  const along=(p,q,u)=>p.map((x,i)=>lerp(x,q[i],u));
  const opacity=(c,a,draw)=>{
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);draw();c.restore();
  };
  function spark(c,x,y,r,col){
    glow(c,x,y,r*2,col,0.56);
    poly(c,seq(8,j=>polar(x,y,j*PI/4,j%2?r*0.09:j%4?r:r*1.64)),sun);
  }
  // A wing is made of individually hinged cloisonné feathers. The guards
  // carry the same ornament as the great lock under the pyramid.
  function wing(c,x,y,d,s,fold,t,col){
    pose(c,x,y,s,d*(-0.13+fold*0.91));c.scale(d,1);
    for(let k=8;k>=0;k--){
      const len=230-k*15;
      pose(c,12*k/3,0,1,-0.36+k*0.116+0.07*sin(t*4-k*0.42));
      poly(c,[[0,-19],[len-28,-16],[len+16,-29],[len-5,3],[len-33,15],[0,18]],
        gilt(c,0,-18,8,38),ink,2.4);
      poly(c,[[28,-12],[len-9,-10],[len-35,5],[28,11]],fade(c,0,0,len,0,ink,lapis,col));
      line(c,[[len*0.67,-9],[len*0.6,6]],gold,4);
      c.restore();
    }
    c.restore();
  }
  function dial(c,x,y,r,t,lit){
    pose(c,x,y,r/300,t*0.12);
    disc(c,0,0,307,ink);disc(c,0,0,301,gilt(c,-214,-226,506,420));
    disc(c,0,0,286,lapis);disc(c,0,0,251,ink);
    for(let j=0;j<60;j++){
      const a=j*tau/60;
      line(c,[polar(0,0,a,257),polar(0,0,a,j%3?272:283)],j%3?gold:sun,j%3?3:6);
    }
    for(const j of five){
      const a=j*tau/5-PI/2, q=rise(lit,j,j+1),p=polar(0,0,a,207);
      c.beginPath();c.arc(0,0,241,a-0.53,a+0.53);
      c.lineWidth=6;c.strokeStyle=tint(brass,colors[j],q);c.stroke();
      glow(c,...p,89,colors[j],q*0.68);
      crest(c,j,...p,0.63,-t*0.12,tint(brass,colors[j],q));
    }
    ring(c,0,0,158,gold,6);ring(c,0,0,143,turquoise,2);
    c.restore();
  }
  // The invader is a floating foundry with a split hull and a camera iris.
  function foundry(c,x,y,r,t,open,broken=0){
    if(r<=0||broken>=1)return;
    pose(c,x,y,r/260);
    c.globalAlpha*=1-broken;
    for(const d of sides){
      pose(c,d*(90*open+380*broken),broken*330,1,d*broken);c.scale(d,1);
      for(let i=5;i>=0;i--){
        const w=453-i*36,h=40+i*28;
        poly(c,[[22,-109],[w,-h],[w-16,26],[w-136,82],[0,97]],fade(c,0,-h,0,83,'#94b3cb','#262e48',ink,'#4c5267'),ink,5);
        line(c,[[w-18,-h+20],[w-38,10],[w-105,42]],alarm,4);
        for(let j=0;j<4;j++)box(c,w-63,-87+j*19,17,6,j===1?sun:alarm);
      }
      c.restore();
    }
    wheel(c,0,0,190,t*0.26);
    wheel(c,0,0,131,-t*0.73);
    disc(c,0,0,58,ink);ring(c,0,0,51,alarm,5);
    glow(c,0,0,165,alarm,0.6+0.35*open);
    disc(c,0,0,10+24*open,sun);
    c.restore();
  }

  // A single valley, looking north along the canal. The royal pyramid
  // sits at the origin. All the long exterior moves revisit this space.
  function sky(c,P,R,t,night){
    const h=P.horizon, top=tint('#36549a','#06091a',night);
    box(c,-R,-R,2*R,2*R,fade(c,0,h-1440,0,h+60,ink,top,tint('#ff9061','#3f2654',night),tint(sun,'#ba3a61',night)));
    for(let i=0;i<140;i++){
      const x=(frac(noise(i)-P.yaw/tau)*2-1)*R,y=h-150-noise(i+8)*2*R;
      disc(c,x,y,1.5,rgba(sun,night*0.75));
    }
    const sunX=-P.yaw*P.f*0.86,sy=h-289;
    opacity(c,1-night*0.93,()=>{
      glow(c,sunX,sy,750,gold);disc(c,sunX,sy,125,sun);
      for(let i=0;i<7;i++)ring(c,sunX,sy,142+14*i,rgba(gold,0.3-i*0.035),2);
    });
    for(let j=0;j<3;j++){
      const ridge=seq(93,i=>{
        const x=(i/46-1)*R,a=Math.atan(x/P.f)+P.yaw;
        return [x,h+25*j-30-abs(125*sin(a*6+j)+48*cos(a*17+j)+22*sin(a*57))];
      });
      poly(c,[...ridge,[R,h+160],[-R,h+160]],tint(['#df865f','#b65b54','#723852'][j],ink,night*0.73));
      line(c,ridge,rgba(gold,0.3),2);
    }
    box(c,-R,h,2*R,max(0,R-h),fade(c,0,h,0,h+980,tint('#f7b16c','#542845',night),tint(sand,'#1d1e39',night),ink));
    for(let i=0;i<48;i++){
      const y=h+8+i*i*0.54;
      line(c,seq(41,j=>[(j/20-1)*R,y+sin(j*0.44+i*0.19+P.yaw*9)*i*0.65]),rgba(i%5?'#572333':sun,0.13),1+i*0.055);
    }
  }
  // Four bevelled faces per tier. Cull hidden sides before drawing the
  // masonry joints, fluting and enamel inserts in each face's own plane.
  function tier(c,P,x,z,y,h,r,s,pal,style=0){
    const corner=(i,a,b)=>[x+(i===0||i===3?-a:a),b,z+(i<2?-a:a)];
    const cap=seq(4,i=>corner(i,s,y+h));
    for(let i=0;i<4;i++){
      const j=(i+1)%4,A=corner(i,r,y),B=corner(j,r,y),C=cap[j],D=cap[i];
      const eye=[z-P.pos[2],P.pos[0]-x,P.pos[2]-z,x-P.pos[0]][i];
      if(eye<r-(P.pos[1]-y)*(r-s)/h)continue;
      const q=face(c,P,[A,B,C,D],v=>vfade(c,v,pal[0],pal[i%2?0:1],pal[i%2?1:2]),ink,1);
      if(!q||!style||abs(q[0][0]-q[1][0])<18)continue;
      const uv=(a,b)=>along(along(A,B,a),along(D,C,a),b);
      if(style===1){
        for(let k=1;k<10;k++)seg(c,P,uv(k/10,0),uv(k/10,1),'#28183366',1.6);
        seg(c,P,uv(0,0.75),uv(1,0.75),gold,2);
        face(c,P,[uv(0.435,0),uv(0.565,0),uv(0.565,1),uv(0.435,1)],lapis,gold,1);
      }else{
        face(c,P,[uv(0.21,0.08),uv(0.79,0.08),uv(0.79,0.94),uv(0.21,0.94)],ink,brass,1);
        for(let k=1;k<10;k++){
          const w=k%3?0.16:0.06;
          seg(c,P,uv(0.5-w,k/11),uv(0.5+w,k/11),k%3?gold:turquoise,2);
        }
      }
    }
    if(P.pos[1]>y+h&&s)face(c,P,cap,pal[2],pal[0],1);
  }
  const rock=['#421e32','#b85a31','#ffcc78'],blue=[ink,lapis,'#54b8d1'],foil=[brass,gold,sun];
  function monument(c,P,x,z,size,power){
    for(let i=0;i<9;i++){
      const r=(478-i*48)*size;
      tier(c,P,x,z,i*50*size,50*size,r,r-19*size,i%3===2?blue:rock,1);
    }
    tier(c,P,x,z,450*size,80*size,53*size,0,foil);
    const p=P.proj([x,517*size,z]);
    if(p)glow(c,p[0],p[1],min(600,260*size*P.f/p[2]),gold,power);
  }
  function needle(c,P,x,z,h,lit){
    const r=h*0.108;
    tier(c,P,x,z,0,h*0.14,r*1.5,r*1.36,blue);
    tier(c,P,x,z,h*0.14,h*0.71,r,r*0.66,rock,2);
    tier(c,P,x,z,h*0.85,h*0.06,r*0.88,r*0.88,foil);
    tier(c,P,x,z,h*0.91,h*0.09,r*0.75,0,blue);
    const p=P.proj([x,h,z]);
    if(p&&lit>0)glow(c,p[0],p[1],min(300,h*P.f*0.38/p[2]),turquoise,lit);
  }
  // Ripple strips are anchored to the canal, including their highlights.
  // Project both banks so the glints stay on water even at grazing angles.
  function water(c,P,t,night){
    const height=max(180,P.pos[1]);
    const color=fade(c,0,P.horizon,0,P.horizon+980,
      tint('#ffdb93','#816080',night),tint('#30c5c4','#0d7385',night),lapis,ink);
    face(c,P,[[-218,0,-10400],[218,0,-10400],[218,0,-426],[-218,0,-426]],color);
    const base=24*floor(P.pos[2]/24);
    for(let j=-64;j<126;j++){
      const z=base+24*j;
      if(z < -10360||z > -464)continue;
      const p=P.proj([0,0,z]);
      if(!p||p[2]<0.41*height)continue;
      const id=floor(z/24),u=noise(id*2+302);
      const x=104*sin(id*2.17+t*0.51)+46*sin(t*2+id);
      const size=12+46*u;
      const w=min(17,6*P.f/p[2]);
      seg(c,P,[x-size,0,z],[x+size,0,z],rgba(u>0.61?sun:turquoise,0.18+0.5*u),w);
      for(const d of sides){
        const x=d*(155+noise(id+82)*39),off=sin(id+t*3)*9;
        seg(c,P,[x-20,0,z+off],[x+20,0,z+off],rgba(d>0?ink:ice,0.34),w*1.8);
      }
    }
  }
  function shadow(c,P,x,z,h,w){
    const p=[x-w,0,z-w],q=[x+w,0,z-w];
    face(c,P,[p,q,[x+w+h*0.58,0,z-h*0.85],[x-w+h*0.58,0,z-h]],'#2b143863');
  }
  // A pair of monumental gatekeepers every fourth station. Carved ears,
  // striped collars and a gold snout project out from the square plinth.
  function sentinel(c,P,x,z,lit){
    const d=Math.sign(x);
    tier(c,P,x,z,0,98,119,102,rock,1);
    tier(c,P,x,z,98,142,89,56,blue,2);
    for(let j=0;j<4;j++)tier(c,P,x,z,240+j*14,14,89-j*7,79-j*7,j%2?blue:foil);
    tier(c,P,x,z,302,108,69,51,blue);
    for(const e of sides){
      tier(c,P,x+e*42,z,396,113,21,2,blue);
      tier(c,P,x+e*42,z,486,27,7,0,foil);
      const a=P.proj([x+e*34,362,z-67]);
      if(a&&P.pos[2]<z-69)glow(c,a[0],a[1],min(113,36*P.f/a[2]),turquoise,lit);
    }
    tier(c,P,x,z-83,301,41,39,28,foil);
    tier(c,P,x,z-106,338,16,19,10,blue);
    seg(c,P,[x-d*79,237,z-88],[x+d*79,237,z-88],gold,3);
  }
  function valley(c,X,Y,P,t,night,power,roll=0){
    const R=hypot(X,Y)+20,items=[];
    pose(c,0,0,1,roll);
    sky(c,P,R,t,night);
    const queue=(x,y,z,r,draw)=>{
      const [a,b,d]=P.view([x,y,z]);
      if(d+r<0||max(abs(a),abs(b))-r>R*(d+r)/P.f)return;
      items.push({d:hypot(a,b,d),draw});
    };
    const quad=(x,w,z,len,col)=>face(c,P,[[x,0,z],[x+w,0,z],[x+w,0,z+len],[x,0,z+len]],col);
    water(c,P,t,night);
    for(const d of sides){
      quad(215*d-12,24,-10400,10000,gold);
      quad(266*d-34,68,-10400,10000,brass);
      for(let j=0;j<24;j++){
        const x=d*370,z=-620-j*392,h=215+99*(j%4===0);
        // Leave a clear turning circle at the head of the canal.
        if(j===0)continue;
        shadow(c,P,x,z,h,45);
        queue(x,h/2,z,200,()=>needle(c,P,x,z,h,power));
        if(j%4===2){
          const sx=d*584;
          shadow(c,P,sx,z,501,116);
          queue(sx,254,z,310,()=>sentinel(c,P,sx,z,power));
        }
      }
      for(let j=0;j<48;j++){
        const x=d*(780+noise(j)*1400),z=1420-j*232,h=64+noise(j+3)*220;
        if(hypot(x,z)<1330)continue;
        shadow(c,P,x,z,h,100);
        queue(x,h/2,z,h,()=>tier(c,P,x,z,0,h,105,80,j%3?rock:blue,2));
      }
      for(let j=0;j<4;j++){
        const x=d*(1670+j*413),z=500-2400*j;
        queue(x,250,z,580,()=>monument(c,P,x,z,0.88,0.3));
      }
    }
    queue(0,250,0,690,()=>monument(c,P,0,0,1,power));
    paint(items);
    wash(c,R,R,0.42*night,'#060932');
    c.restore();
  }


  // Receding courses of dressed stone. Build them in camera space so the
  // same shaft can be traversed in either direction without a hard reset.
  function shaft(c,X,Y,t,travel,bank,lit){
    box(c,-X,-Y,2*X,2*Y,ink);
    const R=hypot(X,Y),x=X*0.24*sin(t),y=Y*0.21*cos(0.9*t);
    glow(c,x,y,410,lit);
    const edge=(i,z)=>polar(x,y,i*tau/12+bank+0.09*sin(z*0.3+t),R*2.1/(z+0.55));
    for(let j=19;j>=0;j--){
      const z=j+1-frac(travel);
      for(let i=0;i<12;i++){
        const a=edge(i,z),b=edge(i+1,z),p=edge(i,z+1),q=edge(i+1,z+1);
        const bright=(j+Math.ceil(travel))%4===0;
        poly(c,[a,b,q,p],fade(c,...a,...p,ink,bright?lapis:'#542842',ink),ink,2);
        line(c,[a,p],i%3?brass:gold,2);
        line(c,[p,q],bright?lit:brass,bright?6:2);
        if(j<9){
          const at=(u,v)=>mix(mix(a,b,u),mix(p,q,u),v);
          poly(c,[at(0.26,0.19),at(0.74,0.19),at(0.64,0.69),at(0.36,0.69)],ink,brass,2);
          line(c,[at(0.38,0.43),at(0.62,0.43)],bright?sun:gold,4);
        }
      }
    }
  }
  function cut(c,X,Y,t,times){
    for(const at of times){
      const v=abs(t-at);
      if(v<0.42)wash(c,X,Y,1-rise(v,0,0.42),ink);
    }
  }
  const lens={f:675,near:23};
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*228/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('ohranger','after'),-120,-228,240,545);
    await shoot(47000,(b,c,t)=>{
      const enter=rise(t,0,1.8),shrink=rise(t,1.9,4.4),returning=rise(t,22,26);
      const small=shrink*(1-returning),turn=rise(t,39,41.4);
      const [x,y]=mix(start,mix([0,36-85*turn],[-X+116,-Y+152],small),enter);
      const z=lerp(r.width/240/k,lerp(1.09,0.4,small),enter);
      place(key,x,y,z,turn*PI/2,1,0.19*sin(turn*PI));
      b.globalAlpha=enter;
      if(t<9){
        // Skim the water, then crane up past the last two pylons.
        const u=t/9,h=rise(t,4.2,9);
        const P=aim([210*sin(t*0.86)*(1-h),64+604*h,-9100+7900*u],
          [0,104+212*h,-7530+7570*u],0,lens);
        valley(b,X,Y,P,t,0,1,0.11*cos(t*0.86)*(1-h));
        dust(c,X,Y,t,gold,0.46*enter);
      }else if(t<19){
        // The foundry drops over the city. Its harpoons drain the capstone.
        const u=t-9,q=rise(u,0,5),drain=rise(u,4,8.4);
        const P=aim(orbit(-0.82+0.17*u,1440-320*q,530-326*q),[0,489,0],0,lens);
        valley(b,X,Y,P,t,drain,1-drain);
        const apex=P.proj([0,530,0]),eye=P.proj([0,1290-390*q,0]);
        const rad=260*P.f/eye[2];
        foundry(b,eye[0],eye[1],rad*1.44,t,q);
        for(const d of sides){
          const a=[eye[0]+d*rad*1.54,eye[1]],p=mix(a,apex,rise(u,3,4.35));
          laser(b,a,p,gate(u,3,4.4,8.5,9.9)*13,alarm,t);
          for(let j=0;j<8;j++){
            const f=frac(t*0.92+j/8);
            glow(b,...mix(apex,a,f),22,gold,gate(u,4.3,5.1,7.7,8.8));
          }
        }
        burst(c,apex[0],apex[1],phase(u,4.3,6),alarm,200);
        dust(c,X,Y,t,alarm,drain*0.67);
      }else if(t<26){
        const u=t-19;
        shaft(b,X,Y,t,u*2.7+u*u*0.34,u*0.61,turquoise);
        for(const j of five){
          const q=phase(u,0.73*j,0.73*j+3.1),a=j*tau/5+u;
          const p=polar(0,0,a,q*q*hypot(X,Y)*1.4);
          crest(b,j,...p,2.8*q,a);
        }
      }else{
        // Ancient lock. The five different seals slot into the rotating
        // dial. Its enamel wings unfold in two stages before the turn.
        const u=t-26,power=rise(u,1,11),spread=rise(u,7,13);
        box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,ink,'#173765',ink));
        const scale=1-0.22*spread+0.2*turn;
        pose(b,0,-38,scale);
        for(let i=0;i<48;i++){
          const a=i*tau/48-u*0.04;
          const l=1500+200*cos(i*4);
          poly(b,[polar(0,0,a,260),polar(0,0,a,l),polar(0,0,a+0.074,l),polar(0,0,a+0.042,260)],
            i%3?'#183768':'#295583',ink,3);
          for(let j=0;j<6;j++){
            const r=420+j*113;
            line(b,[polar(0,0,a,r),polar(0,0,a+0.062,r)],j%2?brass:gold,4);
          }
        }
        glow(b,0,0,800,gold,power*0.56);
        for(const d of sides)wing(b,d*215,0,d,1.64,1-spread,t,turquoise);
        dial(b,0,0,327,u,(u-1)*0.57);
        for(const j of five){
          const v=rise(u,j*1.75,j*1.75+2.8);
          const a=j*tau/5-PI/2+u*0.12+(1-v)**2*PI;
          const p=polar(0,0,a,225+630*(1-v)**2);
          opacity(b,gate(v,0,0.15,0.88,1),()=>crest(b,j,...p,0.7+2.3*(1-v),-u*0.12+(1-v)*PI,colors[j]));
          glow(b,...p,116,colors[j],gate(v,0.25,0.85,0.93,1));
          spark(b,...polar(0,0,a,313),40*gate(u,10+j*0.4,11+j*0.4,14,16),colors[j]);
        }
        b.restore();
        const open=rise(u,15,20);
        for(const d of sides){
          const target=[d*open*X,-Y];
          laser(b,[0,0],target,open*30,gold,t);
        }
        dust(c,X,Y,t,gold,0.4+0.35*power);
        burst(c,x,y,phase(u,15.3,18),turquoise,370);
        glow(c,x,y,880,gold,open*0.67);
        wash(c,X,Y,rise(u,19.5,21),ink);
      }
      cut(c,X,Y,t,[9,19,26]);
    }).finished;
  }
  // Two SVG guards bank independently. Sample positions in the same
  // clock domain as the shot so seeking never leaves a stale trail.
  function pair(b,c,guard,u,route,col,scale,bank,wingSize=0){
    for(const d of sides){
      const pts=seq(29,j=>route(d,max(0,u-(28-j)*0.022)));
      const [x,y]=pts[28],a=bank(d);
      ribbon(b,pts,33,col,0.92);ribbon(b,pts,9,sun,0.95);
      glow(b,x,y,124,col,0.64);
      if(wingSize>0)wing(b,x,y,d,wingSize,0,u,col);
      pose(c,x,y,scale,a);
      const foil=gilt(c,-18,-32,36,60);
      path(c,'M-19 -30H19L23 30H-23Z',null,foil,2);
      for(const side of sides){
        line(c,[[side*15,-24],[side*17,13],[side*8,23]],turquoise,1);
        disc(c,side*14,-24,1.6,sun);
      }
      path(c,'M0 -20L12 6H-12Z',foil,ink,1);
      path(c,'M0 -12L6 2H-6Z',lapis);
      line(c,[[-9,12],[0,18],[9,12]],gold,2.4);
      spark(c,d*19,-28,4+3*sin(u*4+d),gold);
      c.restore();
      guard(d,x,y,scale,a);
    }
  }
  // Axial view through the enemy engine. Counter-rotating blade
  // assemblies advance past the lens on a fixed helical pitch.
  function turbine(c,X,Y,u){
    box(c,-X,-Y,2*X,2*Y,'#080917');
    glow(c,0,0,490,alarm,0.8);
    const R=hypot(X,Y);
    for(let i=0;i<18;i++){
      const a=i*tau/18;
      const rail=(offset,r)=>polar(0,0,a+offset,r);
      poly(c,[rail(0,72),rail(0.1,R),rail(0.27,R),rail(0.14,72)],
        fade(c,0,0,...rail(0,R),alarm,'#202134','#536884',ink),ink,4);
      line(c,[rail(0,72),rail(0.1,R)],'#bc2348',5);
    }
    for(let i=6;i>=0;i--){
      const z=i+1-frac(u*1.48),num=i+floor(u*1.48);
      const r=491/(z+0.12);
      if(r>R*1.8)continue;
      pose(c,0,0,r/310,(num%2?1:-1)*u*0.76+num);
      ring(c,0,0,302,ink,81);
      ring(c,0,0,277,metal(c,-300,-200,611,435),16);
      for(let j=0;j<20;j++){
        c.rotate(tau/20);
        poly(c,[[-42,-351],[46,-351],[22,-279],[-72,-218],[-24,-297]],
          fade(c,-39,-329,35,-211,ink,'#526782','#889bb1','#35405e',ink),ink,3);
        box(c,-25,-341,47,7,j%4?alarm:sun);
        disc(c,0,-310,8,ink);
        disc(c,0,-310,4,j%4?brass:alarm);
      }
      c.restore();
    }
    spark(c,0,0,56+18*sin(3*u),alarm);
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      if(t<7){
        const q=rise(t,0,5.2);
        shaft(b,X,Y,t,-5*t,-t*0.53,gold);
        pair(b,c,guard,t,(d,v)=>polar(0,0,(d+1)*PI/2+v*1.44,142+100*sin(v*2)),gold,
          2.7-q,d=>d*t*2,0.49*q);
        wash(c,X,Y,1-rise(t,0,1),ink);
      }else if(t<21){
        // A weaving pursuit along the causeway, with alternating intercepts.
        const u=t-7,bank=0.22*sin(u*1.29),z=-9600+u*588;
        const P=aim([164*cos(u*1.29),142+80*sin(1.9*u),z],[0,173,z+1100],0,lens);
        valley(b,X,Y,P,t,0.84,rise(u,2,11),bank);
        const route=(d,v)=>[d*(204+95*sin(v*1.6))+80*sin(v*2.7),108+125*sin(2.2*v+d)];
        for(let j=0;j<4;j++){
          const v=u-3*j,d=j%2?1:-1;
          if(v<0||v>4)continue;
          const p=[d*210*cos(v*2),-149+93*sin(v*3)];
          foundry(b,...p,65*gate(v,0,1,3,4),v,1,rise(v,2.34,3.7));
          const hand=route(d,u),hit=gate(v,0.86,1.42,2.49,2.85);
          laser(b,p,mix(p,hand,rise(v,0.86,1.42)),9*hit,v<1.85?alarm:turquoise,t);
          burst(c,...hand,phase(v,1.42,2.1),ice,122);
          burst(c,...p,phase(v,2.35,3.57),gold,238);
        }
        pair(b,c,guard,u,route,turquoise,2.16,d=>d*0.31+bank*2,0.52);
      }else if(t<32){
        // Spiral from the foot of the pyramid to a bird's-eye view.
        const u=t-21,q=rise(u,0,11),a=u*0.63;
        const P=aim(orbit(a,889-510*q,356+1084*q),[0,233+280*q,0],0,lens);
        valley(b,X,Y,P,t,0.88-0.6*q,1);
        for(const j of five){
          const v=rise(u,j*1.36,j*1.36+1.4),col=colors[j];
          if(!v)continue;
          const y=88+j*87;
          ringOn(b,P,0,0,536-j*84,col,4*v,y);
          const p=P.proj(orbit(a+0.67*sin(u*1.7+j),457-j*76,y));
          if(p){glow(b,p[0],p[1],106,col,v);crest(b,j,p[0],p[1],v*0.97);}
        }
        const launch=rise(u,7,10);
        const apex=P.proj([0,530,0]);
        laser(b,apex,[apex[0],-Y],54*launch,gold,t);
        pair(b,c,guard,u,(d,v)=>[d*(264+61*cos(v*2)),159+139*sin(v*2+d)-rise(v,8,11)*Y],
          gold,2,d=>d*0.39,0.47);
      }else if(t<42){
        const u=t-32,q=rise(u,0,10);
        // Racing the moving shutters inside the foundry. Each gap is
        // aligned with the guards' roll as it passes the lens.
        turbine(b,X,Y,u);
        const route=(d,v)=>polar(0,0,(d+1)*PI/2+v*0.95,235);
        for(let j=4;j>=0;j--){
          const v=phase(u,1.6*j,1.6*j+3.5);
          if(!v||v===1)continue;
          const r=84/(1.04-v);
          pose(b,0,0,r/300,u*0.95+1.2*(1-rise(v,0.1,0.64)));
          for(const d of sides){
            pose(b,0,0,1,d*PI/2);
            for(let i=-2;i<=2;i++){
              pose(b,0,0,1,i*0.29);
              poly(b,[[-39,309],[39,309],[24,95],[-8,68],[-25,128]],fade(b,-39,94,20,294,ink,'#763449','#99a6bd','#34445e',ink),ink,4);
              line(b,[[-15,177],[0,102],[15,178]],alarm,8);b.restore();
            }
            b.restore();
          }
          ring(b,0,0,308,colors[j],14);b.restore();
        }
        pair(b,c,guard,u,route,ice,2.54,d=>u*0.95+d*PI/2);
        glow(c,0,0,800,gold,q*0.45);
      }else{
        const u=t-42;
        // Dive out of the machine's shadow. Wings peel away into sparks.
        const P=aim([0,1650-u*176,1840+u*335],[0,160,0],0,lens);
        valley(b,X,Y,P,t,0.66,1,0.35*(1-rise(u,0,6)));
        const route=(d,v)=>[d*(201+122*cos(v*1.53)),lerp(-294,63,rise(v,0,5))+sin(v*2)*59];
        pair(b,c,guard,u,route,gold,1.4+rise(u,1,5),d=>d*(0.27+tau*rise(u,1,4)),0.74*(1-rise(u,5,7)));
        for(const d of sides)burst(c,...route(d,5.8),phase(u,5.8,7.7),gold,235);
        wash(c,X,Y,rise(u,7.2,8),ink);
      }
      dust(c,X,Y,t,gold,0.38);
      cut(c,X,Y,t,[7,21,32,42]);
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }


  function dais(c,X,Y,y,t,charge){
    box(c,-X,y,2*X,Y,fade(c,0,y,0,y+341,brass,ink));
    for(let j=-14;j<=14;j++)line(c,[[j*76,y],[j*301,y+Y]],gold,2);
    pose(c,0,y);c.scale(1,0.22);
    disc(c,0,0,377,ink);ring(c,0,0,375,gold,6);
    dial(c,0,0,340,t,charge*5);
    c.restore();
  }
  // Follow the reflected charge down the avenue and past the crown.
  function relay(b,c,X,Y,t){
    const u=t-24;
    if(u<8){
      const z=-6892+u*735,roll=0.14*sin(u*2.1);
      const P=aim([190*sin(u*2.1),403+112*cos(u*1.9),z-550],[0,240,z+446],0,lens);
      valley(b,X,Y,P,t,0.88-u*0.04,1,roll);
      pose(b,0,0,1,roll);
      // The beam touches each pylon tip in turn.
      const point=i=>[i%2?370:-370,215+99*(i%4===0),-620-i*392];
      for(let i=16;i>=2;i--){
        const progress=phase(z,point(i)[2],point(i-1)[2]);
        if(!progress)continue;
        const a=point(i),p=along(a,point(i-1),progress);
        seg(b,P,a,p,gold,15);seg(b,P,a,p,sun,5);
        const head=P.proj(p);
        if(head&&progress<1){
          glow(b,head[0],head[1],188,gold);
          spark(b,head[0],head[1],62,gold);
        }
        const tip=P.proj(a);
        if(tip&&tip[2]>100)burst(b,tip[0],tip[1],progress,ice,130);
      }
      b.restore();
    }else{
      const v=u-8,up=rise(v,0,5),fire=rise(v,3.6,7),breakup=rise(v,7.4,11);
      const P=aim(orbit(-1.85+up*1.85,912-188*up+332*fire,332+287*up),
        [0,318+434*up,0],0,lens);
      valley(b,X,Y,P,t,0.72*(1-breakup),1);
      const apex=P.proj([0,530,0]),target=P.proj([0,1100,0]);
      for(let j=0;j<5;j++){
        const q=rise(v,j*0.34,j*0.34+2.4);
        const start=P.proj(orbit(j*tau/5,491,95));
        if(start)laser(b,start,mix(start,apex,q),10*q*(1-fire),colors[j],t);
      }
      if(target){
        foundry(b,target[0],target[1],196,t,1,breakup);
        const tip=mix(apex,target,fire);
        laser(c,apex,tip,64*fire*(1-breakup),gold,t);
        for(const d of sides){
          const path=seq(42,i=>{
            const f=i/41,p=mix(apex,tip,f);
            return [p[0]+d*74*sin(f*13-t*7)*sin(f*PI),p[1]];
          });
          ribbon(c,path,12,d<0?ice:gold,fire*(1-breakup));
        }
        burst(c,target[0],target[1],phase(v,7,10),gold,641);
        for(let j=0;j<26;j++){
          const q=rise(v,7+noise(j),10+noise(j+1)*2);
          if(q<=0||q>=1)continue;
          const p=polar(target[0],target[1]+q*q*Y*1.7,tau*j/26,q*(412+noise(j)*X));
          wheel(b,...p,57*(1-q),j+t*3,q);
        }
      }
      burst(c,apex[0],apex[1],phase(v,3.4,5.6),gold,323);
      glow(c,apex[0],apex[1],374,gold,up*0.65);
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,shoot}=sc,draw=rig(sc);
    await shoot(56000,(b,c,t)=>{
      if(t>=24&&t<44){
        draw(0,0,1,0,1,t,0);
        relay(b,c,X,Y,t);
      }else{
        const victory=t>=44,arrive=rise(t,0,4.8),dock=rise(t,4.7,7.3);
        const lift=gate(t,9.3,12.1,21.5,24),hit=gate(t,13.1,14.1,18,20);
        const back=rise(t,51.5,56),a=1-back;
        const y=lerp(92+Y*(1-arrive)+42*hit,(m.f+266*m.d)/k-Y,back);
        const x=lerp(hit*4*sin(t*32),(m.e+200*m.a)/k-X,back);
        const s=lerp(1.1+0.15*hit+0.15*rise(t,44,48),m.a/k,back);
        const base=y+s*269;
        b.globalAlpha=c.globalAlpha=a;
        const P=aim(orbit(0.33*sin(t*0.32),1390,425+389*(1-arrive)),[0,505,0],0,lens);
        valley(b,X,Y,P,t,victory?0:0.72,1);
        dais(b,X,Y,base,t,victory?1:hit);
        const eye=[0,lerp(-Y-236,-min(353,Y*0.67),rise(t,5,11))];
        if(!victory)foundry(b,...eye,147,t,lift);
        const target=draw(x,y,s,lift,dock,t,a);
        for(const d of sides){
          burst(c,x+d*97,y,phase(t,7.1,8.8),turquoise,160);
          puffs(c,d*113,base,195,phase(t,13.6,16.2),3+d);
        }
        if(!victory){
          const fire=gate(t,11.6,13.3,17.8,19.8),reverse=gate(t,18,19.8,23,24);
          const end=mix(eye,target,rise(t,11.6,13.3));
          laser(c,eye,end,fire*39,alarm,t);
          if(hit){
            for(const j of five){
              const p=polar(...target,j*tau/5+t,126);
              crest(c,j,...p,hit*0.52,-t);
            }
            ring(c,...target,181*hit,turquoise,6);
            glow(c,...target,237,turquoise,0.73*hit);
          }
          for(const d of sides){
            const edge=[d*X*1.14,Y*0.68];
            laser(c,target,mix(target,edge,rise(t,18.4,21.3)),34*reverse,gold,t);
          }
          burst(c,...target,phase(t,13.25,15.3),ice,324);
          burst(c,...target,phase(t,18.45,21.1),gold,387);
        }else{
          // The wings outlast the machine by a few seconds, then resolve
          // into the five marks above the unmodified HQ robot.
          const fan=gate(t,44,46.7,49.5,52.7);
          opacity(b,fan*3,()=>{for(const d of sides)wing(b,d*87,y-123,d,1.42,1-fan,t,turquoise);});
          glow(b,0,y-112,562,gold,fan*0.69);
          for(const j of five){
            const q=gate(t,45+j*0.52,46+j*0.52,51,53);
            const p=polar(0,y-48,-PI/2+(j-2)*0.58,342);
            glow(b,...p,97,colors[j],q);
            crest(c,j,...p,q,0,colors[j]);
          }
        }
      }
      dust(c,X,Y,t,gold,0.43);
      cut(c,X,Y,t,[0,24,32,44]);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:50000,wake:false,trail,land};
  themes.ohranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
