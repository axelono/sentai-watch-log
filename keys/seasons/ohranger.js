// Ohranger — The Sleeping Sun
(function(root){
  'use strict';
  const {themes,svgEl,pageLayer,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,ramp,cloud,bolt,puffs,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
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
  // The toothed press returns as an iris covering the sun.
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
  function slab(c,x,y,w,h,heat,id=0){
    pose(c,x,y);
    const p=[[-w/2+14,-h/2],[w/2-14,-h/2],[w/2,14-h/2],[w/2,h/2-14],
      [w/2-14,h/2],[14-w/2,h/2],[-w/2,h/2-14],[-w/2,14-h/2]];
    poly(c,p,heat?gilt(c,-w/2,-h/2,w,h):metal(c,-w/2,-h/2,w,h),ink,4);
    box(c,-w/2+9,-h/2+9,w-18,h-18,heat?'#9e481a':'#243552');
    for(const d of sides)for(const e of sides){
      disc(c,d*(w/2-19),e*(h/2-19),6,ink);disc(c,d*(w/2-19),e*(h/2-19)-2,3,heat?gold:ice);
    }
    if(heat)crest(c,abs(id)%5,0,0,min(w,h)/108,0,gold);
    else for(let j=-2;j<=2;j++)line(c,[[j*17-9,16],[j*17+9,-16]],ink,9);
    c.restore();
  }
  function press(c,X,Y,t,q,heat){
    for(const d of sides){
      const x=d*lerp(X+286,136,q);
      const joint=[x+d*185,-196+274*q];
      const base=[d*(X+50),Y*0.48];
      for(const p of [[base,joint],[joint,[x,0]]]){
        line(c,p,ink,119);line(c,p,'#647b93',102);line(c,p,'#1c3047',75);line(c,p,'#9eafbe',31);
        for(let j=0;j<7;j++)disc(c,...mix(...p,j/7),9,ink);
      }
      wheel(c,...joint,101,d*t*1.4,heat);
      pose(c,x,0);c.scale(d,1);
      path(c,'M8 -175 H95 L143 -97 V97 L95 175 H8 L-28 124 H24 V-124 H-28Z',metal(c,0,-158,0,325),ink,6);
      for(let j=-4;j<=4;j++)line(c,[[44,j*24+8],[98,j*24-15]],j%2?gold:ink,14);
      box(c,12,-118,10,236,heat?gold:alarm);c.restore();
    }
  }
  function desert(c,X,Y,t,night,sy,sx=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,tint('#0b697d',ink,night),
      tint('#ff923a','#2f2551',night),tint('#ffed98','#9a2843',night)));
    for(let j=0;j<32;j++){
      const a=j*tau/32+t*0.087;
      poly(c,[[sx,sy],polar(sx,sy,a,3*Y),polar(sx,sy,a+0.047,3*Y)],'#ffedaf20');
    }
    glow(c,sx,sy,472,gold);disc(c,sx,sy,139,sun);
    for(let j=0;j<13;j++)cloud(c,(frac(noise(j)+t*0.018)-0.5)*(2*X+446),
      -Y*noise(j+12)*0.83,0.69+noise(j),tint('#ffdb9b','#55436d',night),tint('#be5f43','#23182e',night));
    for(let j=0;j<5;j++){
      const pts=[];
      for(let i=-21;i<=21;i++)pts.push([i*X/20,87+78*j+62*sin(i*0.32+j+t*0.14)+noise(i+4*j)*14]);
      poly(c,[...pts,[X+100,Y],[-X-100,Y]],tint(['#b25237','#ac4721','#8f3318','#d3782c','#753323'][j],ink,night*0.83),gold,1);
    }
  }
  // A stepped observatory. Each tier rises separately and can rotate
  // independently as the five chambers engage their common axis.
  function pyramid(c,X,Y,t,yaw,height,lit,spin=0){
    const P=space.aim([1360*sin(yaw),434+142*sin(t*0.43),-1360*cos(yaw)],[0,0,0],0,{f:902});
    for(let j=0;j<10;j++){
      const y=-322+60*j-(1-rise(height,j*0.044,0.59+j*0.044))*(Y*2+367);
      const r=563-j*52,a=spin*(j%2?1:-1);
      const point=(u,v,w)=>[u*cos(a)-w*sin(a),y+v,w*cos(a)+u*sin(a)];
      const stairs=rise(lit,0.069*(9-j),0.34+0.069*(9-j));
      const top=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,z])=>point(x,58,z));
      space.face(c,P,top,tint('#835039','#ffe489',stairs),ink,2);
      for(let f=0;f<4;f++){
        const a=f*PI/2;
        const at=(x,h)=>point(x*cos(a)+r*sin(a),h,x*sin(a)-r*cos(a));
        const mid=at(0,25);
        if(mid[0]*P.pos[0]+mid[2]*P.pos[2]<r*r)continue;
        const base=tint(f%2?'#472837':'#87503a',f%2?'#cc641e':'#ffc452',stairs);
        space.face(c,P,[at(-r,0),at(r,0),at(r,58),at(-r,58)],base,ink,2);
        for(let k=-r;k<r;k+=64){
          const x=k+29;
          if(x+19>r)break;
          space.seg(c,P,at(k,0),at(k,58),ink,1);
          for(const d of sides)space.seg(c,P,at(x+d*16,38),at(x,14),'#582b13',3);
          space.seg(c,P,at(x-13,42),at(x+13,42),stairs>0.4?sun:gold,2);
        }
        space.seg(c,P,at(-r,55),at(r,55),gold,4);
        if(stairs)for(const d of sides){
          const p=P.proj(at(d*r*0.66,56)),b=P.proj(at(d*r*0.66,0));
          if(p&&b)laser(c,p.slice(0,2),b.slice(0,2),stairs*8,gold,t);
        }
      }
    }
    const peak=P.proj([0,290,0]);
    if(peak&&height>=1){
      const [x,y]=peak;
      poly(c,[[x-68,y+15],[x,y-79],[x+68,y+15]],gilt(c,x-63,y,124,0),ink,3);
      glow(c,x,y-20,163,gold,lit);crest(c,4,x,y-17,0.57,t*0.39,gold);
    }
    return peak;
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*228/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('ohranger','after'),-120,-228,240,545);
    await shoot(47000,(b,c,t)=>{
      const enter=rise(t,0,2.5),fracture=rise(t,17,24),wake=rise(t,19,29),turn=rise(t,39,43);
      const squeeze=gate(t,5.6,10,16,20);
      const shake=sin(t*55)*gate(t,10,13,17,22)*10;
      const [x,y]=mix(start,[shake,71-107*turn],enter);
      place(key,x,y,lerp(r.width/240/k,0.88+0.27*turn,enter),PI/2*turn,1,0.32*gate(t,9,15,16,17.6));
      b.globalAlpha=enter;
      desert(b,X,Y,t,1-wake,-Y*0.58);
      const peak=pyramid(b,X,Y,t,0.32+1.41*rise(t,20,36),wake,rise(t,26,33));
      if(fracture<1){
        for(let i=-Math.ceil(X/160);i<=Math.ceil(X/160);i++){
          for(let j=-Math.ceil(Y/130);j<=Math.ceil(Y/130);j++){
            const seed=13*i+j,a=atan2(j,i)+0.31*sin(seed);
            const u=1-rise(t,0.12*hypot(i,j),1.5+0.26*hypot(i,j));
            const q=rise(t,16.8+noise(seed)*3,22+noise(seed)*2);
            const p=polar(i*159,j*129,a,(u+q)*hypot(X,Y)*1.42);
            pose(b,...p,1-q*0.68,q*7);
            slab(b,0,0,158,128,t>13+hypot(i,j)*0.81,seed);
            b.restore();
          }
        }
        for(const d of sides){
          wheel(b,d*(X*0.73+fracture*X),-Y*0.54,218,d*t*1.25);
          wheel(b,d*(X*0.66+fracture*X),Y*0.69,279,-d*t*0.81);
          const angle=d*(t*2.3);
          poly(b,[[0,0],polar(0,0,angle,2*Y),polar(0,0,angle+0.39,2*Y)],'#ff244539');
        }
        press(b,X,Y,t,squeeze,t>15);
        const scan=gate(t,1.8,3,6.9,8.8);
        if(scan){
          const y=267*sin(t*3);
          laser(c,[-287,y],[287,y],5*scan,alarm,t);
          for(const d of sides)for(const e of sides){
            pose(c,d*267,e*283,scan);c.scale(d,e);
            path(c,'M-83 0 H0 V-83',null,alarm,12);
            for(let j=1;j<8;j++)box(c,-j*17,16,9,10,ice);
            c.restore();
          }
        }
        for(let j=0;j<4;j++){
          const v=phase(t,9.7+j*1.98,11.57+j*1.98);
          for(const d of sides){
            burst(c,d*97,0,v,j<2?alarm:gold,233);
            bolt(c,d*114,0,d*X,-Y*0.58*sin(t*3),floor(t*14)+d,gate(v,0,0.1,0.51,1),j<2?ice:gold);
          }
          if(v>0&&v<1)ring(c,0,0,v*hypot(X,Y),gold,9*(1-v));
        }
      }
      burst(c,0,0,phase(t,16.4,21.7),gold,807);
      if(t>22){
        const at=(i,u)=>polar(0,0,-PI/2+i*tau/5+u*1.7,314+43*cos(t*2));
        for(const i of five){
          const p=at(i,t);
          const f=gate(t,23+i*1.63,24.5+i*1.63,34+i*1.1,35.2+i*1.1);
          const q=rise(t,33.6+i*1.1,35.1+i*1.1);
          const pos=mix(p,[x,y],q);
          if(f){
            const pts=Array.from({length:24},(_,j)=>mix(at(i,t-0.51+j*0.022),[x,y],q));
            ribbon(c,pts,21,colors[i],f);glow(c,...pos,143,colors[i],f);
            crest(c,i,...pos,1.33*f,t*2);
          }
          burst(c,x,y,phase(t,35+i*1.1,36.3+i*1.1),colors[i],252);
        }
        const q=gate(t,30,33,42,45);
        laser(b,peak.slice(0,2),[0,-Y],42*q,gold,t);
        laser(c,[0,peak[1]],[x,y],18*gate(t,39,40,41,43),gold,t);
      }
      dust(c,X,Y,t,gold,gate(t,12,17,43,47));
      burst(c,x,y,phase(t,43,46.7),gold,722);
      wash(c,X,Y,rise(t,45,47));
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const p=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:sun},p);
      p.animate([{opacity:1},{opacity:1,offset:0.6},{opacity:0}],{duration:980}).finished.then(()=>p.remove(),()=>p.remove());
    }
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
  function corridor(c,X,Y,t,i){
    const col=colors[i];
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,deep(col,0.82),ink));
    const P=space.aim([65*sin(t*1.3),49*cos(t),-228],[0,0,590],0,{f:561});
    const move=t*1.46;
    const walls=[['#462d32','#382431'],['#123a68','#14244f'],['#3c143d','#302448'],
      ['#784519','#352527'],['#632232','#420e28']][i];
    for(let j=11;j>=0;j--){
      const z=272*(j-frac(move));
      for(let k=0;k<4;k++){
        const at=(x,d)=>[x*cos(k*PI/2)-334*sin(k*PI/2),x*sin(k*PI/2)+334*cos(k*PI/2),z+d];
        space.face(c,P,[at(-334,0),at(334,0),at(334,270),at(-334,270)],walls[j%2],ink,3);
        for(let h=-3;h<=3;h++){
          const x=h*98;
          space.seg(c,P,at(x,0),at(x,270),h%2?gold:ink,3);
          space.seg(c,P,at(x+13,31),at(x+43,161),brass,5);
          space.seg(c,P,at(x+43,161),at(x+66,31),brass,5);
        }
        space.seg(c,P,at(-334,12),at(334,12),col,4);
      }
    }
    glow(c,0,0,253,col,0.52);
    crest(c,i,0,0,1.81+0.18*sin(t*4),0.19*sin(t));
  }
  function monolith(c,x,y,w,h,i){
    pose(c,x,y);
    box(c,-w/2,-h/2,w,h,gilt(c,-w/2,0,w,0));
    box(c,-w/2+12,-h/2+4,w-24,h-8,fade(c,-w/2,0,w/2,0,'#452032','#935336','#28152c'));
    for(let j=-5;j<=5;j++){
      const v=j*h/11;
      line(c,[[-w*0.43,v-49],[w*0.43,v-49]],gold,3);
      crest(c,(i+5+j)%5,0,v,0.81,0,j%2?gold:colors[i]);
    }
    c.restore();
  }
  // Position is sampled for both the armour and the trailing light so
  // every deflection follows the real piece through the five trials.
  function route(d,i,u){
    const p=[d*134,0],q=gate(u,0,1.45,8.48,10);
    const a=u*1.85;
    let target;
    if(i===0)target=[d*(176+92*cos(a)),d*132*sin(a)];
    if(i===1)target=polar(0,0,u*1.33+d*PI/2,218+64*sin(u*3));
    if(i===2)target=polar(0,0,d*PI/2+PI*rise(u,1,3)+PI*rise(u,4,5.4)+tau*rise(u,6,8.9),278+64*cos(u*2));
    if(i===3)target=[d*(82+216*abs(cos(u*1.24))),d*211*sin(u*2.48)];
    if(i===4)target=polar(0,0,d*PI/2+a,247+77*sin(a*2));
    return mix(p,target,q);
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const i=min(4,floor(t/10)),u=t-i*10,col=colors[i];
      const roll=i===2?PI*rise(u,1,3)+PI*rise(u,4,5.4)+tau*rise(u,6,8.9):0.13*sin(t*1.2);
      pose(b,0,0,1,roll);
      corridor(b,X,Y,t,i);b.restore();
      const q=gate(u,0,1.5,8.56,10);
      if(i===0)for(const d of sides){
        const wall=lerp(X+210,392+92*cos(u*1.85),q);
        monolith(b,d*wall,0,322,2*Y,0);
        for(let j=0;j<3;j++)burst(c,d*149,0,phase(u,1.65+j*3.39,2.65+j*3.39),col,172);
      }
      if(i===1)for(let j=0;j<4;j++){
        const r=138+frac(j/4+u*0.43)*hypot(X,Y);
        const at=k=>polar(0,0,k*tau/3+u*1.33,r);
        for(let k=0;k<3;k++)laser(j%2?b:c,at(k),at(k+1),5*q,col,t);
      }
      if(i===2){
        wash(b,X,Y,q*0.79,ink);
        glow(b,0,0,445,col);
        crest(b,2,0,0,1.85);
        // The room seems to turn inside out around a suspended stone dial.
        for(let j=0;j<5;j++){
          pose(b,0,0,1,roll+j*PI/5);
          b.scale(1,0.25+0.73*abs(cos(t*1.32+j)));
          ring(b,0,0,322+27*j,j%2?col:gold,4);
          for(let k=0;k<24;k++)line(b,[polar(0,0,k*PI/12,322+27*j),
            polar(0,0,k*PI/12,338+27*j)],sun,2);
          b.restore();
        }
      }
      if(i===2)for(let j=0;j<69;j++){
        const a=j*2.4+roll+u*0.43,r=350+noise(j)*hypot(X,Y)*0.65;
        const [x,y]=polar(0,0,a,r-86*sin(u*3+j));
        pose(b,x,y,q*(0.35+noise(j)),a+t);
        slab(b,0,0,103,94,true,j);b.restore();
      }
      if(i===3)for(const d of sides){
        const slide=cos(u*1.24);
        monolith(b,d*lerp(X+121,198+199*abs(slide),q),d*456*slide,174,1231,3);
        const power=gate(abs(slide),0,0.18,0.52,0.92)*q;
        const [gx,gy]=route(d,i,u);
        for(let j=-1;j<=1;j++)bolt(c,d*(198+199*abs(slide)),d*456*slide+j*94,
          gx,gy,floor(t*19)+j,power,ice);
        laser(b,[d*191,-Y],[d*191,Y],7*q*abs(slide),gold,t);
        if(d>0)laser(b,[gx,gy],[-gx,-gy],14*power,gold,t);
      }
      if(i===4){
        const open=rise(u,3,9);
        b.save();b.globalAlpha*=open;
        desert(b,X,Y,t,0.33,-Y*0.59);
        pyramid(b,X,Y,t,t*0.49,1,1,(1-open)*t*0.96);b.restore();
        for(const j of five){
          const p=polar(0,0,-PI/2+j*tau/5+t*0.85*(1-open),324);
          const to=polar(0,0,-PI/2+(j+2)*tau/5+t*0.85*(1-open),324);
          laser(b,p,to,6*q,colors[j],t);
          crest(c,j,...p,1.14*q);
        }
      }
      for(const d of sides){
        const at=v=>route(d,i,v),[x,y]=at(u);
        ribbon(b,Array.from({length:34},(_,j)=>at(u-0.56+0.017*j)),29,col,1);
        glow(b,x,y,125,col);guard(d,x,y,1.85+0.43*sin(u*3)*q,d*(0.41*sin(t*2)+tau*rise(u,3,6.6))+roll);
      }
      dust(c,X,Y,t,col,0.68);
      burst(c,0,0,phase(u,8.44,10),col,548);
      wash(c,X,Y,1-rise(u,0,0.77)+rise(u,9.52,10));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  function eclipse(c,X,Y,t,sx,sy,q,breakup){
    if(q<=0||breakup>=1)return;
    const travel=1-q;
    const x=sx+travel*(X+484);
    pose(c,x,sy,(0.67+q*0.33)*min(1,(Y+sy-12)/296));
    for(let j=0;j<16;j++){
      const a=j*PI/8+t*0.22;
      const r=143+141*travel+breakup*(Y+692)*(1+noise(j));
      pose(c,...polar(0,0,a,r),1-breakup,a+breakup*(j%2?5:-5));
      path(c,'M-63 -22 L5 -34 L112 -25 L149 0 L112 25 L5 34 L-63 22Z',metal(c,0,-37,0,76),ink,5);
      path(c,'M0 -21 L108 0 L0 21Z',ink,alarm,3);
      box(c,25,-3,63,6,alarm);disc(c,3,0,8,sun);
      c.restore();
    }
    wheel(c,0,0,151*(1-breakup),-t*0.76,breakup);
    glow(c,0,0,162,alarm,gate(t,17,20,31,35));
    c.restore();
  }
  // Separate the arm at the elbow in the preview only. The same two
  // guard vectors travel from the trial to the sockets and rotate with
  // the hands. The rest of the installed robot stays in its own layer.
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
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,shoot}=sc,draw=rig(sc);
    await shoot(56000,(b,c,t)=>{
      const cover=rise(t,7,15),night=gate(t,9,16,39,46);
      const lift=gate(t,15.5,18.85,42,47),hit=gate(t,20.6,21.3,28,30);
      const release=gate(t,29.4,32,37,40),shatter=rise(t,38.5,42);
      const restore=rise(t,51,56),show=1-restore;
      const shake=hit*7*sin(t*57);
      // The countershot tracks sideways to reveal the capstone beside
      // the iris, including in a short landscape viewport.
      const counter=gate(t,29.6,33.7,41,46.4);
      const sy=-Y*0.59,sx=-201*counter;
      b.globalAlpha=c.globalAlpha=show;
      desert(b,X,Y,t,night,sy,sx);
      pose(b,counter*204,counter*39);
      const peak=pyramid(b,X,Y,t,0.54+0.21*sin(t*0.49)+shatter*PI/2,1,0.51+0.49*release);
      b.restore();
      peak[0]+=counter*204;peak[1]+=counter*39;
      eclipse(b,X,Y,t,sx,sy,cover,shatter);
      const arrive=rise(t,0,4.5),dock=rise(t,5.1,7.31);
      const x=lerp(shake,(m.e+200*m.a)/k-X,restore);
      const y=lerp(112+Y*(1-arrive)+hit*27,(m.f+266*m.d)/k-Y,restore);
      const z=lerp(1.12+0.14*hit,m.a/k,restore);
      const base=y+269*z;
      box(b,-X,base,2*X,Y,fade(b,0,base,0,base+378,'#9d5223',ink));
      for(let j=-9;j<=9;j++)line(b,[[j*98,base],[j*413,base+Y]],gold,3);
      pose(b,x,base,1);b.scale(1,0.18);
      disc(b,0,0,253,ink);ring(b,0,0,265,gold,6);b.restore();
      const target=draw(x,y,z,lift,dock,t,show);
      for(const d of sides){
        burst(c,x+d*97,y,phase(t,7.13,9.04),ice,155);
        puffs(c,d*128,base,183,phase(t,20.9,23.5),3+d);
      }
      const beam=gate(t,19.2,20.84,28.6,30.2);
      const end=mix([0,sy],target,rise(t,19.2,20.85));
      if(beam){
        laser(c,[0,sy],end,beam*(39+9*cos(t*25)),alarm,t);
        for(let j=0;j<4;j++)bolt(c,0,sy,...end,j+floor(t*16),beam,alarm);
        for(let j=0;j<17;j++){
          const a=frac(j/17+t*1.37);
          ring(c,...mix([0,sy],end,a),a*43,alarm,4);
        }
      }
      if(hit)for(let j=0;j<5;j++){
        const q=frac(t*0.75+j/5);
        pose(c,...target,1);c.scale(1,0.39);
        ring(c,0,0,231*q,colors[j],hit*(1-q)*11);c.restore();
      }
      burst(c,...target,phase(t,20.8,22.7),ice,341);
      const bank=gate(t,21,23,31,36);
      for(const j of five){
        const a=j*tau/5+t*1.72;
        const p=polar(...target,a,198+26*sin(4*t));
        const f=gate(t,21+j*1.25,22+j*1.25,29+j*0.64,31+j*0.64);
        const pos=mix(p,target,rise(t,28+j*0.64,31+j*0.64));
        if(f){
          glow(c,...pos,133,colors[j],f);
          crest(c,j,...pos,f);
        }
      }
      glow(c,...target,123,ice,bank);
      // The two rays bounce off the gauntlets, bank at the obelisks,
      // and meet in the capstone. Only the pyramid can pierce the iris.
      for(const d of sides){
        const relay=[d*373,-121+13*sin(t*4)];
        const charge=gate(t,29.2,31,37.6,40.4);
        if(charge){
          pose(b,...relay,charge);monolith(b,0,556,107,1112,d<0?0:1);
          poly(b,[[-54,0],[0,-97],[54,0]],gilt(b,-52,0,102,0),ink,4);b.restore();
          laser(c,target,mix(target,relay,rise(t,29.2,30.9)),29*release,ice,t);
          laser(b,relay,mix(relay,peak,rise(t,31,33.5)),34*gate(t,31,33,37.9,40),gold,t);
          burst(c,...relay,phase(t,30.84,32.5),gold,191);
        }
      }
      const beamTop=[sx,sy];
      const apex=[peak[0],peak[1]-24];
      const fire=gate(t,34.6,36,39,42);
      if(fire){
        const p=mix(apex,beamTop,rise(t,34.6,36.3));
        laser(c,apex,p,fire*64,gold,t);
        for(let i=0;i<6;i++)bolt(c,...apex,...p,floor(t*11)+i,fire,gold);
      }
      burst(c,...apex,phase(t,33.24,35.6),gold);
      burst(c,sx,sy,phase(t,38.54,43.87),gold,912);
      // The iris breaks into gilded toothed wheels and sinks into the sand.
      if(shatter)for(let j=0;j<16;j++){
        const v=rise(t,38.6+noise(j),43.6+noise(j+5)*4);
        const d=j%2?1:-1;
        const px=lerp(-201,d*(238+noise(j+4)*(X-184)),v);
        const py=lerp(sy,base+31+noise(j)*97,v)-329*sin(PI*v);
        const r=54+noise(j+1)*64;
        pose(b,px,py,shatter,d*v*8.35);
        disc(b,0,0,r,gilt(b,-r,-r,r*2,r*2));
        for(let n=0;n<16;n++){
          b.rotate(tau/16);box(b,-8,r-3,16,14,gold);
        }
        disc(b,0,0,r*0.73,ink);crest(b,j%5,0,0,r/76,0,gold);b.restore();
        puffs(c,px,py,122,phase(v,0.89,1),j);
      }
      wash(c,X,Y,0.81*gate(t,38.4,38.88,39.16,40.17));
      const crown=gate(t,42,46,50,53);
      for(const j of five){
        const p=polar(0,20,-PI/2+(j-2)*0.67,347);
        glow(b,...p,148,colors[j],crown);
        crest(c,j,...p,crown*1.13,0,gold);
      }
      dust(c,X,Y,t,gold,0.39+0.61*shatter);
      wash(c,X,Y,1-rise(t,0,1.6));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:50000,wake:false,trail,land};
  themes.ohranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
