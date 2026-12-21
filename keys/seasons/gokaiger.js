// Gokaiger — The Thirty-Fifth Salvo. The 34 beacons that light the road
// to the harbor are the same powers the crew borrows to liberate it.
(function(root){
  'use strict';
  const {themes,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {space,rig,theatre,pose,cloud,path,ring,line,box,disc,poly,fade,glow,phase,rise,gate,
    noise,polar,mix,rgba,curve,ribbon,frac,tau,label,soft}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,min,max,abs,hypot,floor,sqrt,atan2}=Math;
  const {aim,seg,face,paint,depthKey}=space;
  const ink='#090f25',blue='#17466a',teal='#28ccb9',gold='#ffbd52',ivory='#fff1c4',
    white='#fffef5',scarlet='#d32b34',rust='#7d3235',violet='#ac78eb';
  const colors=['#458bff','#ffcd38','#ff4246','#38d898','#ff86bd'];
  const two=[-1,1],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const history=['I','II','III','denziman','sunvulcan','goggle-v','dynaman','bioman',
    'changeman','flashman','maskman','liveman','turboranger','fiveman','jetman','zyuranger',
    'dairanger','kakuranger','ohranger','carranger','megaranger','gingaman','gogofive',
    'timeranger','gaoranger','hurricaneger','abaranger','dekaranger','magiranger','boukenger',
    'gekiranger','go-onger','shinkenger','goseiger'];
  const xy=p=>[p[0],p[1]],blend=(a,b,q)=>a.map((v,j)=>lerp(v,b[j],q));
  const lens=(a,r,y,h=169)=>aim([r*sin(a),y,-r*cos(a)],[0,h,0],0,{near:19,f:678});
  function veil(c,q,draw){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(q,1);draw();c.restore();
  }
  function dim(c,X,Y,q){veil(c,q,()=>box(c,-X,-Y,2*X,2*Y,ink));}
  function seam(c,X,Y,t,times){
    for(const at of times)dim(c,X,Y,1-rise(abs(t-at),0,0.51));
  }
  function spark(c,x,y,r,col=gold){
    if(r<=0)return;
    glow(c,x,y,r*2.1,col,0.64);
    poly(c,seq(8,i=>polar(x,y,i*PI/4,i%2?r*0.14:i%4?r:r*0.66)),white);
  }
  function spray(c,x,y,u,col,r=310,seed=0){
    if(u<=0||u>=1)return;
    veil(c,1-u,()=>{
      glow(c,x,y,r*0.55,col);
      for(let i=0;i<90;i++){
        const a=i*2.4+seed,v=r*(0.15+noise(i+seed));
        const at=s=>[x+v*cos(a)*(2-s)*s,y+v*sin(a)*(2-s)*s+r*s*s*0.7];
        line(c,[at(u),at(max(0,u-0.061))],i%3?col:ivory,1+noise(i)*4);
      }
    });
  }
  function anchor(c,x,y,s,a=0){
    pose(c,x,y,s,a);
    path(c,'M-7 -46 H7 V-33 H24 V-24 H7 V35 Q28 31 38 9 L27 5 L55 -10 L53 22 L45 16 Q37 45 0 57 Q-37 45 -45 16 L-53 22 L-55 -10 L-27 5 L-38 9 Q-28 31 -7 35Z',
      fade(c,-57,0,57,0,'#b66228',gold,white,gold,'#953b22'),ink,3);
    ring(c,0,-56,12,ink,12);ring(c,0,-56,12,gold,7);c.restore();
  }
  function heavens(c,X,Y,t,dawn=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,tint('#24194a','#794872',dawn),
      tint('#174567','#ff996c',dawn),ink));
    for(let i=0;i<357;i++){
      const x=(frac(noise(i+91)-t*(0.0007+0.002*noise(i+21)))-0.5)*2*X;
      const y=(noise(i+111)-0.5)*2*Y;
      if(i%17)disc(c,x,y,0.7+noise(i)*1.7,ivory);
      else spark(c,x,y,6+3*sin(t*1.3+i),i%2?teal:gold);
    }
    for(let j=0;j<4;j++){
      const a=t*0.06+j;
      glow(c,0.82*X*sin(a),0.61*Y*cos(a),566,j%2?violet:teal,0.19);
    }
  }
  // A local face queue. Move the whole hull in ship coordinates, but sample
  // different displacements for every point of the fabric and every wave.
  function mesh(c,P,map){
    const queue=[];
    function panel(points,col,edge,w=1,bias=0){
      const v=points.map(map);
      const mid=seq(3,j=>v.reduce((n,p)=>n+p[j],0)/v.length);
      queue.push({d:depthKey(P,mid)+bias,draw:()=>face(c,P,v,col,edge,w)});
    }
    function rope(a,b,col,w,bias=0){
      const A=map(a),B=map(b),m=blend(A,B,0.5);
      const d=depthKey(P,m);
      queue.push({d:d+bias,draw:()=>seg(c,P,A,B,col,max(0.65,w*P.f/d))});
    }
    function spar(a,b,r,col){
      rope(a,b,ink,r+2);rope(a,b,col,r,-0.4);
    }
    return {panel,rope,spar,queue};
  }
  function wave(x,z,t){
    return 10*sin(0.021*x+0.012*z+2.6*t)+7*sin(0.037*z+t*3.6)+5*cos(x*0.052-z*0.026+t*1.6);
  }
  function vessel(c,P,t,{heel=0,heading=0,reef=1,scale=1,origin=[0,0,0],ghost=false}={}){
    const roll=heel+0.059*sin(t*2.3),pitch=0.037*cos(t*1.5);
    const map=([x,y,z])=>{
      const a=x*cos(roll)-y*sin(roll),b=y*cos(roll)+x*sin(roll);
      const h=b*cos(pitch)-z*sin(pitch),v=z*cos(pitch)+b*sin(pitch);
      return [origin[0]+scale*(a*cos(heading)+v*sin(heading)),
        origin[1]+scale*(h+7*sin(t*2)),origin[2]+scale*(v*cos(heading)-a*sin(heading))];
    };
    const {panel,rope,spar,queue}=mesh(c,P,map);
    const red=ghost?'#363359':scarlet,trim=ghost?'#a695cc':gold;
    // Loft the hull through eleven frames. Painted strakes follow the sheer.
    const rail=(i,d,v)=>{
      const u=i/12,z=-195+424*u;
      const w=(1-u**3.8)*(53+36*sin(PI*u));
      return [d*w*(0.51+v*0.49),-32+v*(99+56*(2*u-1)**4),z];
    };
    for(let i=0;i<12;i++){
      panel([rail(i,-1,1),rail(i+1,-1,1),rail(i+1,1,1),rail(i,1,1)],'#9a5b38',ink);
      for(const d of two){
        const at=(j,v)=>rail(j,d,v);
        [0,0.39,0.51,0.86,0.94].forEach((v,j)=>{
          const w=[0.39,0.51,0.86,0.94,1][j];
          const col=[ink,trim,red,trim,rust][j];
          panel([at(i,v),at(i+1,v),at(i+1,w),at(i,w)],tint(col,ink,0.12+0.19*sin(i*0.46)),ink,0.7);
        });
        rope(at(i,1),at(i+1,1),ivory,3,-3);
        if(i>0&&i<10){
          const p=at(i,0.69);
          spar(p,[p[0]+d*20,p[1],p[2]],12,ink);
          rope([p[0]+d*18,p[1],p[2]],[p[0]+d*21,p[1],p[2]],trim,13,-2);
        }
      }
    }
    for(let j=0;j<7;j++){
      const x=-52+j*15;
      panel([[x,46,-196],[x+13,46,-196],[x+13,98,-196],[x,98,-196]],j%2?gold:ivory,ink,3);
    }
    spar([-55,103,-196],[55,103,-196],9,trim);
    spar([0,80,144],[0,161,321],10,trim);
    for(const [z,H,W] of [[-124,298,94],[0,398,154],[125,309,102]]){
      spar([0,64,z],[0,H+22,z],10,'#663942');
      for(const d of two){
        rope([0,H-12,z],[d*66,73,z-22],ivory,1.3);
        rope([0,H-12,z],[0,133,d*219],'#edbe74',1.6);
      }
      for(let level=0;level<2;level++){
        const top=H-level*(H-108)*0.43,w=W*(level?1:0.74),h=(H-108)*(level?0.56:0.417);
        spar([-w,top,z],[w,top,z],6,trim);
        const sail=(u,v)=>[w*u*(1+0.11*v)+8*sin(t+v)*v,
          top-h*v*reef+v*reef*(11*cos(u*PI/2)+5*sin(3*u+3*t)),
          z+5+reef*(44*sin(v*2.56)*(1-u*u*0.58)+v*9*sin(5*u+t*3))];
        for(let i=0;i<10;i++)for(let j=0;j<5;j++){
          const a=i/5-1,b=a+0.2,v=j/5,k=v+0.2;
          const col=ghost?'#48335a':level?red:'#ffe0a2';
          const fill=tint(col,ink,0.08+0.13*v+0.16*a*a+0.044*sin(i*3+t));
          panel([sail(a,v),sail(b,v),sail(b,k),sail(a,k)],fill,fill,1.2);
          if(!j||j===4)rope(sail(a,j?k:v),sail(b,j?k:v),trim,3,-7);
          if(!i||i===9)rope(sail(i?b:a,v),sail(i?b:a,k),trim,4,-7);
        }
        // The compass rose is sewn into the cloth. Its points bow with the sail.
        if(level)for(let i=0;i<16;i++){
          const p=j=>[sin(j*PI/8)*(j%2?0.095:0.32),0.46+cos(j*PI/8)*(j%2?0.12:0.38)];
          const a=p(i),b=p(i+1);
          panel([sail(0,0.46),sail(...a),sail(...b)],i%2?trim:ivory,null,0,-9);
        }
      }
      for(let j=0;j<10;j++){
        const flag=(k,y)=>[6*sin(0.51*k+4*t),H+25-y*27+6*sin(k*0.73+t*4),z-k*9];
        panel([flag(j,0),flag(j,1),flag(j+1,1),flag(j+1,0)],ink,trim,0.6);
      }
    }
    paint(queue);
    return map;
  }

  // The five rays illuminate a moving surface at the breakwater.
  function ocean(c,X,Y,P,t){
    const h=P.horizon;
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,max(-Y+1,h),ink,'#473064','#ff8959','#ffedac'));
    const sun=space.farPoint(P,0.47,0.24);
    if(sun){
      glow(c,sun[0],sun[1],290,gold);
      disc(c,sun[0],sun[1],105,ivory);
    }
    for(let i=0;i<46;i++){
      const p=space.farPoint(P,i*tau/46+0.003*t,0.08+0.34*noise(i));
      if(!p||abs(p[0])>X+225)continue;
      cloud(c,p[0],p[1],0.5+noise(i+19),'#ffac79','#804461',ivory,0.28);
    }
    for(let j=0;j<69;j++){
      const p=space.farPoint(P,j*tau/69,0);
      if(!p||abs(p[0])>X+222)continue;
      const w=80+85*noise(j),v=117*noise(j+31);
      const coast=seq(23,i=>[p[0]+w*(i/11-1),h-v*sin(PI*i/22)*(0.5+noise(i+j)*0.5)]);
      poly(c,coast,j%2?'#51375c':'#91526a');
    }
    // Inverse project scan lines onto the moving surface. There is no
    // near edge to fly past. High crests catch the sunset, troughs carry
    // the sky color, and the reflected path follows the sun's bearing.
    const angle=P.yaw,cp=cos(P.pitch),sp=sin(P.pitch),sy=sin(angle),cy=cos(angle);
    const start=max(-Y,h),height=Y-start;
    if(height<=0)return;
    const count=67,f=P.f;
    const sample=(v,i)=>{
      const y=start+v*v*height,dx=(i/36-1)*X;
      const z=P.pos[1]/max(0.004,y/f*cp-sp);
      const d=z*(cp+sp*y/f),x=z*dx/f;
      const wx=P.pos[0]+x*cy+d*sy,wz=P.pos[2]-x*sy+d*cy;
      const offset=wave(wx,wz,t)*min(1.8,f/z);
      return [dx,y-offset];
    };
    box(c,-X,start,2*X,height,fade(c,0,start,0,Y,
      '#f58869','#288794','#094460',ink));
    for(let j=0;j<count;j++){
      const v=(j+0.5)/count,pts=seq(73,i=>sample(v,i));
      const crest=pts.map((p,i)=>[p[0],p[1]+(1+v*height/count)*(1+0.52*sin(i+j))]);
      poly(c,[...pts,...crest.reverse()],rgba(j%3?teal:ink,0.13+0.12*v));
      for(let k=0;k<5;k++){
        const i=floor(noise(j+417*k)*69);
        line(c,pts.slice(i,i+3),rgba(j%4?ivory:teal,0.15+0.26*noise(i+j)),1+v);
      }
      if(sun){
        const i=floor((1+sun[0]/X)*36+sin(t*2+j)*v*6);
        if(i>1&&i<70)line(c,pts.slice(i-2,i+2),rgba(gold,0.79-0.55*v),2+v*4);
      }

    }

  }
  function wake(c,P,t,map){
    // Hide the submerged keel with a ribbon following the near waterline.
    const side=P.pos[0]>0?1:-1;
    const water=seq(46,i=>{
      const v=i/45,w=(1-v**3.8)*(53+36*sin(PI*v));
      const p=map([side*w*0.78,0,-195+424*v]);
      return [p[0],wave(p[0],p[2],t)*0.3,p[2]];
    });
    for(let i=1;i<water.length;i++){
      const a=water[i-1],b=water[i];
      face(c,P,[a,b,[b[0],-32,b[2]],[a[0],-32,a[2]]],'#206576e8');
      seg(c,P,a,b,rgba(white,0.51+noise(i)*0.44),1+noise(i+34)*4);
    }
    for(const d of two)for(let i=0;i<135;i++){
      const a=frac(noise(i)+t*(0.29+0.13*noise(i+17)));
      const x=d*(35+224*a+49*noise(i+13)),z=205-854*a;
      const pos=map([x,9+sin(PI*a)*(19*noise(i)),z]);
      seg(c,P,pos,map([x+6*d,7+sin(PI*a)*(19*noise(i)),z-21]),rgba(i%4?ivory:teal,1-a),1+i%4);
    }
  }
  // A brass paper bird guides the ship home.
  function bird(c,x,y,s,t){
    pose(c,x,y,s,0.13*sin(t*3));
    const wing=sin(t*9);
    for(const d of two){
      pose(c,0,0);c.scale(d,1);
      poly(c,[[10,2],[106,-59*wing],[67,21-29*wing],[53,17-22*wing],[29,41],[0,13]],gold,ink,4);
      poly(c,[[6,6],[88,-48*wing],[32,13]],teal,ink,2);
      c.restore();
    }
    path(c,'M-20 -10 L22 -10 L7 52 L-6 72 L-14 32Z',scarlet,ink,3);
    disc(c,0,-19,28,gold);disc(c,0,-19,21,ink);
    poly(c,[[-10,-10],[9,-10],[1,8]],ivory);
    for(const d of two)disc(c,d*11,-21,5,teal);
    c.restore();
  }
  function helm(c,x,y,r,a){
    pose(c,x,y,r/270,a);
    for(let j=0;j<12;j++){
      const p=polar(0,0,j*PI/6,262);
      line(c,[[0,0],p],ink,22);line(c,[[0,0],p],gold,12);
      disc(c,...p,17,rust);ring(c,...p,16,gold,4);
    }
    for(const [w,col] of [[49,ink],[41,gold],[33,rust],[21,'#562538']])ring(c,0,0,201,col,w);
    for(let j=0;j<36;j++)disc(c,...polar(0,0,j*tau/36,201),4,ivory);
    disc(c,0,0,97,ink);ring(c,0,0,94,gold,8);
    c.restore();
  }
  function blade(c,x,y,a,len,col){
    pose(c,x,y,len/176,a);
    path(c,'M-22 -9 L151 -7 Q194 -6 217 -59 Q204 6 154 12 L-22 10Z',
      fade(c,0,-9,0,13,col,white,'#7598c1'),ink,3);
    path(c,'M-44 0 Q-43 51 6 23 L10 -28 L-2 -26 L-6 12 Q-25 28 -34 0Z',gold,ink,3);
    line(c,[[-48,0],[-3,0]],rust,10);disc(c,-49,0,9,gold);c.restore();
  }
  const crew=colors.map(col=>rig.figure('ranger',{look:{suit:col,trim:gold,accent:ivory,dark:ink,visor:'#11162a'}}));
  function deck(c,X,Y,t,u,poseAt,receive){
    const a=0.47*sin(u*tau),r=619-102*sin(PI*u);
    const P=lens(a,r,200+116*cos(PI*u),94);
    const horizon=P.horizon;
    if(horizon<Y)box(c,-X,horizon,2*X,Y-horizon,fade(c,0,horizon,0,Y,'#ff9961',rust,ink));
    for(const d of two){
      seg(c,P,[d*397,0,295],[d*397,701,295],rust,25);
      for(let j=0;j<9;j++){
        seg(c,P,[d*397,471,295],[d*(98+j*72),0,315],gold,2);
        const p=P.proj([d*(56+j*61),289+2.5*j*j,268]);
        if(p){
          const [x,y]=p;
          glow(c,x,y,49,gold);
          poly(c,[[x-13,y-28],[x+13,y-28],[x+18,y+7],[x,y+24],[x-18,y+7]],gold,ink,3);
          line(c,[[x-13,y-28],[x+13,y-28]],ink,6);
        }
      }
    }
    for(let j=-20;j<=20;j++){
      const x=j*32;
      face(c,P,[[x,0,-660],[x+32,0,-660],[x+32,0,400],[x,0,400]],j%2?'#753541':'#893c3a',ink,2);
    }
    for(let i=-7;i<=7;i++){
      const x=i*90;
      seg(c,P,[x,0,332],[x,112,332],ink,16);
      seg(c,P,[x,110,332],[x+90,110,332],gold,9);
    }
    const cast=crew.map((fig,i)=>{
      const pl={x:(i-2)*146,y:0,z:abs(i-2)*93,yaw:-0.24*(i-2)+a*0.61};
      return {d:rig.depthOf(P,pl),draw:()=>{
        const p=fig.draw(c,P,pl,poseAt(i),t);
        if(!p)return;
        receive(i,p);
        const hand=p.joints.handR,neck=p.joints.headStart;
        if(hand){
          const hit=59+0.83*i,u=rise(t,hit-0.41,hit+0.4);
          const a=-1.23+sin(3*t+i)*0.27+(u-0.5)*2.32;
          const len=87*P.f/p.depth;
          const pt=polar(hand[0],hand[1],a,len);
          blade(c,...xy(hand),a,len,colors[i]);
          const shot=phase(t,hit-1.71,hit);
          if(shot>0&&shot<1){
            const start=[(i-2)*221,-Y];
            const end=mix(start,pt,shot);
            line(c,[mix(start,pt,max(0,shot-0.11)),end],violet,12);
            spark(c,...end,28,ivory);
          }
          veil(c,gate(t,hit-0.45,hit,hit+0.1,hit+0.7),()=>{
            ribbon(c,seq(21,j=>polar(hand[0],hand[1],a-j*0.09,len)),14,colors[i],1);
          });
          spray(c,...pt,phase(t,hit,hit+1.15),colors[i],141,i);
        }
        if(neck){
          const s=P.f/p.depth;
          pose(c,neck[0],neck[1]-31*s,s);
          path(c,'M-40 -7 Q-18 4 -16 -15 Q0 -34 16 -15 Q18 3 40 -7 L27 9 H-27Z',ink,gold,3);
          anchor(c,0,-5,0.14);c.restore();
        }
      }};
    });
    paint(cast);
  }
  // The eclipse hull breaks into tumbling shards.
  // Two projected triangles per scrap share a hinge, catching different light.
  function foldOut(c,x,y,u,seed){
    if(u<=0||u>=1)return;
    veil(c,1-u*u,()=>{
      for(let i=0;i<86;i++){
        const a=i*2.4+seed,v=98+461*noise(i+seed);
        const r=(7+25*noise(i+14))*(1-u*0.64);
        pose(c,x+v*u*cos(a),y+v*u*sin(a)+393*u*u,r,a+u*7);
        const m=cos(i+u*13);
        poly(c,[[-1,-0.6],[1,0.6],[m,1]],i%3?gold:teal);
        poly(c,[[-1,-0.6],[1,0.6],[-m,-1]],i%3?ivory:violet);
        c.restore();
      }
    });
  }
  function armada(c,X,Y,t,q){
    // The fleet lights up along the same 35 bearings as the anniversary seal.
    veil(c,q,()=>{
      const r=hypot(X,Y);
      for(let j=0;j<35;j++){
        const a=tau*j/35+t*0.097;
        const u=frac(0.15*t+noise(j));
        const at=v=>polar(0,-21,a+v*0.32,214+r*v*v);
        const pts=seq(13,i=>at(max(0,u-i*0.015)));
        ribbon(c,pts,2+6*u,colors[j%5],0.8);
        const [x,y]=pts[0];
        pose(c,x,y,0.14+0.63*u,a+1.88);
        path(c,'M0 -55 L26 24 L0 15 L-26 24Z',ink,ivory,2);
        path(c,'M0 -30 L13 12 L-13 12Z',colors[j%5],gold,1);
        spark(c,0,17,19,colors[j%5]);c.restore();
      }
    });
  }
  function starboard(c,t,q){
    for(const d of two){
      const angle=d*(0.51+0.39*q);
      pose(c,0,0,1,angle);
      for(let i=0;i<9;i++){
        const p=polar(0,0,PI/2+d*(i+1)*0.14,375+215*q);
        const v=gate(t,63+i*0.5,64.7+i*0.5,69,73);
        line(c,[p,[0,0]],rgba(gold,v*0.4),4);
        pose(c,...p,0.35+i*0.052,PI/2+d*(i+1)*0.14);
        path(c,'M-100 -24 L98 -40 L165 0 L98 40 L-100 24Z',ink,gold,4);
        path(c,'M-77 -10 H90 L141 0 L90 10 H-77Z',colors[i%5]);
        spark(c,96,0,41*v,colors[i%5]);c.restore();
      }
      c.restore();
    }
  }
  function pair({vector,place}){
    const halves=two.map(d=>{
      const g=vector(root.SentaiRobot.render([32],{cradle:false}),-21,-22,42,44);
      g.firstElementChild.setAttribute('viewBox',(179+d*39)+' 294 42 44');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(halves[(1+d)/2],...args);
  }

  const names=('Gorenger|JAKQ|Battle Fever J|Denziman|Sun Vulcan|Goggle-V|Dynaman|Bioman|Changeman|'+
    'Flashman|Maskman|Liveman|Turboranger|Fiveman|Jetman|Zyuranger|Dairanger|Kakuranger|Ohranger|'+
    'Carranger|Megaranger|Gingaman|GoGoFive|Timeranger|Gaoranger|Hurricaneger|Abaranger|Dekaranger|'+
    'Magiranger|Boukenger|Gekiranger|Go-onger|Shinkenger|Goseiger').split('|');
  const year=i=>i<2?1975+2*i:1977+i;
  const enamel=i=>root.SentaiKeys.designs?.[history[i]]?.base||colors[i%5];
  const light=i=>tint(enamel(i),white,0.34);
  const orbit=(a,r,y)=>[r*sin(a),y,-r*cos(a)];
  const view=(eye,look,f=657)=>aim(eye,look,0,{near:16,f});
  const rollPoint=([x,y],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
  // All medals and keys move on the same clock as the painted geometry.
  // Reset visibility on every sample, including a seek across a cut.
  function castKeys({place,vector}){
    const entries=history.map((id,i)=>i<3?null:vector(root.SentaiKeys.renderKey(id,'after'),-120,-132,240,545));
    // Unplaced SVG groups default to visible at the page origin.
    const visible=entries.filter(Boolean);
    return c=>{
      for(const k of visible)k.setAttribute('opacity',0);
      visible.length=0;
      return (i,x,y,s,a=0,q=1)=>{
        if(s<=0||q<=0)return;
        if(entries[i]){visible.push(entries[i]);place(entries[i],x,y,s,a,q);}
        else veil(c,q,()=>{
          pose(c,x,y,s,a);
          disc(c,0,0,118,ink);ring(c,0,0,109,gold,11);
          disc(c,0,0,89,fade(c,0,-96,0,90,colors[i],ink));
          for(let j=0;j<16;j++)disc(c,...polar(0,0,j*PI/8,95),5,ivory);
          label(c,0,21,history[i],69,ivory);
          c.restore();
        });
      };
    };
  }
  function plate(c,x,y,txt,s,col=gold){
    if(s<=0)return;
    pose(c,x,y,s);
    const w=txt.length*10.1+69;
    poly(c,[[-w-15,0],[-w+18,-30],[w-18,-30],[w+15,0],[w-18,30],[-w+18,30]],
      fade(c,0,-30,0,30,'#3c354a',ink,'#28132c'),col,3);
    for(const d of two){
      line(c,[[d*w,0],[d*(w-38),0]],col,3);
      disc(c,d*(w-22),0,7,col);
    }
    label(c,0,11,txt,32,ivory);c.restore();
  }
  function fragments(c,X,Y,t,q,col=gold){
    veil(c,q,()=>{
      for(let i=0;i<153;i++){
        const a=i*2.4+0.09*t,u=frac(noise(i)+t*(0.18+noise(i+1)*0.28));
        const r=u*u*hypot(X,Y);
        const [x,y]=polar(0,0,a,r);
        line(c,[[x,y],polar(x,y,a,6+u*u*54)],rgba(i%4?col:ivory,u*0.81),0.8+3*u);
      }
    });
  }
  function ray(c,a,b,w,col,t){
    if(w<=0.1)return;
    const dx=b[0]-a[0],dy=b[1]-a[1],r=hypot(dx,dy);
    if(r<1)return;
    pose(c,a[0],a[1],1,atan2(dy,dx));
    box(c,0,-3*w,r,6*w,fade(c,0,-3*w,0,3*w,rgba(col,0),rgba(col,0.69),rgba(col,0)));
    for(const d of two){
      const pts=seq(32,i=>[r*i/31,d*w*(1.28+0.52*cos(i-t*7))*sin(PI*i/31)]);
      line(c,pts,col,max(1,w*0.14));
    }
    line(c,[[0,0],[r,0]],col,w*1.3);
    line(c,[[0,0],[r,0]],white,w*0.47);
    for(let j=0;j<8;j++)disc(c,r*frac(t*0.86+j/8),0,w*0.46,white);
    c.restore();
  }
  function detonate(c,x,y,u,r,col){
    if(u<=0||u>=1)return;
    const f=1-(1-u)**4;
    veil(c,1-u,()=>{
      soft.bloom(c,x,y,r*0.6*f,col,0.9);
      for(let i=0;i<24;i++){
        const [a,b]=polar(x,y,i*2.4,r*f*noise(77+i)*0.69);
        const v=r*(0.08+0.19*noise(i))*sin(PI*sqrt(u));
        disc(c,a,b,v,fade(c,a,b-v,a,b+v,white,col,tint(col,ink,u)));
      }
      ring(c,x,y,r*f,ivory,4+8*u);ring(c,x,y,r*f*f,col,6);
    });
    spray(c,x,y,u,col,r*1.42);
  }
  // An armored eclipse. Each concentric bank of ribs retracts from the
  // central aperture. The final cut sends the two halves in opposite orbits.
  function eclipse(c,x,y,r,t,aperture,breakup=0){
    if(r<=0)return;
    pose(c,x,y,r/320,t*0.065);
    for(const d of two){
      pose(c,d*breakup*741,breakup*breakup*369,1,breakup*d*1.31);
      c.beginPath();c.rect(d<0?-601:-1,-605,602,1210);c.clip();
      disc(c,0,0,290,ink);
      for(let j=0;j<3;j++){
        const radius=283-j*68;
        ring(c,0,0,radius,j%2?'#953956':'#54456d',46);
        ring(c,0,0,radius+23,'#feae6d',3);
        const count=36-j*8;
        for(let k=0;k<count;k++){
          pose(c,0,0,1,k*tau/count+(j%2?-1:1)*t*0.2);
          const h=radius+(!j&&k%3===0?81:18);
          poly(c,[[-19,radius-20],[-22,radius+9],[2,h],[22,radius+11],[18,radius-19]],
            fade(c,-16,0,19,0,ink,'#685674','#1a1333'),ink,2);
          box(c,-11,radius-8,21,5,k%3?violet:gold);
          if(!j&&k%3===0)disc(c,1,h-18,5,white);
          c.restore();
        }
      }
      for(let i=0;i<12;i++){
        pose(c,0,0,1,i*PI/6-t*0.36);
        pose(c,0,-113,1,aperture*1.02);
        path(c,'M-29 -14 H26 L36 45 L0 122 L-28 55Z',
          fade(c,-28,0,36,0,'#422946','#b95559','#42172f'),ink,3);
        c.restore();c.restore();
      }
      disc(c,0,0,16+aperture*78,'#680b45');
      soft.bloom(c,0,0,16+aperture*163,'#ff356a',0.89);
      if(breakup>0)line(c,[[0,-302],[0,302]],gold,12);
      c.restore();
    }
    c.restore();
  }
  // The harbor occupies real space. A chronological double row of
  // lighthouses leads out to the circular harbor wall and its brass city.
  const stations=history.map((_,i)=>[(i%2?1:-1)*399,0,-9700+floor(i/2)*515]);
  const skyline=seq(164,i=>{
    const a=i*2.4,r=1560+noise(i+42)*1238;
    const [x,,z]=orbit(a,r,0);
    return {x,z,h:97+noise(14+i)**2*446,w:61+75*noise(i+96),i};
  }).filter(p=>abs(p.x)>739||p.z>0);
  function bastion(c,x,y,s,h,w,i,lit,t){
    pose(c,x,y,s);
    // Quays, ramps and reflections give the spires a shared foundation.
    pose(c,0,4);c.scale(1,0.32);
    disc(c,0,0,w*1.76,'#151631');ring(c,0,0,w*1.63,'#ffac66',4);
    ring(c,0,0,w*(1.9+0.23*sin(t*1.6+i)),'#ffb99066',4);
    c.restore();
    for(let j=0;j<13;j++){
      const u=j/13,dx=sin(2*t+i+j)*w*0.21;
      const col=j%3?gold:'#ffa088';
      line(c,[[dx-w*0.48,j*h*0.051+19],[dx+w*0.54,j*h*0.051+19]],rgba(col,0.36*lit*(1-u)),4);
    }
    const lightSide=i%2?1:-1;
    c.scale(lightSide,1);
    poly(c,[[-w,0],[-0.72*w,-h],[w*0.72,-h],[w,0]],fade(c,-w,0,w,0,ink,'#363655',ink),ink,2);
    poly(c,[[-w,0],[-0.72*w,-h],[0,-h],[0,0]],'#595476');
    const yTop=-h-0.56*w;
    poly(c,[[-w,-h],[0,yTop],[w,-h]],'#9a3c47',gold,2);
    line(c,[[0,yTop],[0,yTop-w*0.45]],gold,5);
    for(let j=0;j<6;j++){
      const y0=-h+(j+0.4)*h/6;
      box(c,-w*0.81,y0,1.62*w,7,ink);
      if(lit)for(let k=-2;k<3;k++)box(c,k*w*0.29-4,y0,11,6,rgba((j+k)%3?gold:teal,lit));
    }
    if(lit)glow(c,0,yTop-w*0.45,w*0.58,gold,lit*0.63);
    c.restore();
  }
  function beacon(c,x,y,s,i,t,q){
    pose(c,x,y,s);
    const col=light(i);
    for(let j=0;j<5;j++){
      const w=166-14*j,h=-j*23;
      poly(c,[[-w,h],[-w+18,h-25],[w-18,h-25],[w,h]],fade(c,-w,0,w,0,ink,blue,rust,ink),ink,2);
      line(c,[[-w,h],[w,h]],gold,4);
    }
    for(const d of two){
      pose(c,0,0);c.scale(d,1);
      path(c,'M80 -116 L108 -492 L154 -563 L137 -310 L166 -110 Z',
        fade(c,82,0,164,0,ink,col,ink),gold,4);
      line(c,[[125,-442],[125,-154]],rgba(white,q),7);
      c.restore();
    }
    ring(c,0,-356,128,gold,6);
    ring(c,0,-356,117,col,2);
    disc(c,0,-356,112,ink);
    for(let j=0;j<18;j++){
      const p=polar(0,-356,j*tau/18+t*0.24,109);
      disc(c,...p,4.4,col);
    }
    soft.bloom(c,0,-356,216,col,q*0.62);
    plate(c,0,-104,String(year(i)),1.02,gold);
    c.restore();
  }
  function port(c,X,Y,P,t,lit,lanes=false,bank=0){
    const R=hypot(X,Y)+7;
    pose(c,0,0,1,bank);
    const h=P.horizon;
    box(c,-R,-R,2*R,2*R,fade(c,0,h-1160,0,h+61,ink,'#22245a','#713d77','#ee7362',gold));
    for(let j=0;j<128;j++){
      const x=(noise(j+72)-0.5)*2*R,y=h-231-noise(j)*2*R;
      disc(c,x,y,noise(j)*2,ivory);
    }
    for(let j=0;j<16;j++){
      const x=(frac(noise(71+j)-P.yaw/tau+0.005*t)-0.5)*3*R;
      cloud(c,x,h-66-116*noise(j),1.42,'#d38275','#403051',ivory,0.21);
    }
    const sun=space.farPoint(P,0.16,0.31);
    if(sun){
      glow(c,sun[0],sun[1],423,gold,0.65);
      disc(c,sun[0],sun[1],117,ivory);
      for(let j=0;j<4;j++)ring(c,sun[0],sun[1],134+j*6,'#ffe5a485',2);
    }
    if(h<R)box(c,-R,h,2*R,R-h,fade(c,0,h,0,h+886,'#bc5965','#285776','#133957',ink));
    for(let j=0;j<346;j++){
      const x=R*(2*noise(j+9)-1)+18*sin(t*3+j);
      const y=h+(R-h)*frac(noise(j+61)+t*0.11)**2;
      if(y>h)line(c,[[x,y],[x+13+j%24,y]],j%3?'#7be9ed66':'#ffc7838c',2);
    }
    const list=[];
    for(const {x,z,w,h:height,i} of skyline){
      const p=P.proj([x,0,z]);
      if(!p||p[2]<210||abs(p[0])>R+246)continue;
      const s=P.f/p[2];
      list.push({d:p[2],draw:()=>bastion(c,p[0],p[1],s,height,w,i,lit,t)});
    }
    for(const r of [989,1041,1326,1378,1543]){
      space.ringOn(c,P,0,0,r,'#1d2448',20,7,64);
      space.ringOn(c,P,0,0,r,gold,3,15,64);
    }
    for(let i=0;i<60;i++){
      const a=i*tau/60;
      if(i<5||i>55)continue;
      const p=P.proj(orbit(a,1175,2));
      if(p&&p[2]>230){
        const scale=P.f/p[2];
        list.push({d:p[2],draw:()=>bastion(c,p[0],p[1],scale,43+i%5*14,61,i,lit,t)});
      }
    }
    if(lanes){
      for(const d of two){
        const x=d*399;
        for(let j=-2;j<=2;j++)seg(c,P,[x+j*33,2,-11400],[x+j*33,2,0],j?gold:teal,3);
      }
      stations.forEach(([x,y,z],i)=>{
        const p=P.proj([x,y,z]);
        if(p&&p[2]>135&&abs(p[0])<R+518)list.push({d:p[2],draw:()=>beacon(c,p[0],p[1],P.f/p[2],i,t,lit)});
      });
    }
    paint(list);dim(c,R,R,0.52*(1-lit));c.restore();
  }


  function avenue(b,c,X,Y,t,show){
    const a=0.12*sin(t*0.98),z=-11200+656*t;
    const P=view([96*sin(t*1.09),231+86*cos(t),z],[0,276,z+963]);
    port(b,X,Y,P,t,1,true,a);
    stations.forEach(([x,y,z],i)=>{
      const p=P.proj([x,y,z]);
      if(!p||p[2]<216)return;
      const k=P.f/p[2],q=rise(p[2],216,364)*(1-rise(p[2],4370,6300));
      const [u,v]=rollPoint([p[0],p[1]-356*k],a);
      show(i,u,v,0.59*k,a,q);
      if(p[2]<1144){
        const top=rollPoint([p[0],p[1]-470*k],a);
        ray(c,top,[top[0]+a*Y,-Y*1.4],q*6*gate(p[2],256,483,945,1140),light(i),t);
      }
    });
    veil(c,gate(t,0.5,1.6,13,14.5),()=>{
      const j=min(16,max(0,floor((t-0.5)/0.785)));
      plate(c,0,min(Y-77,561),year(j*2)+'   /   '+year(j*2+1),1);
    });
    fragments(c,X,Y,t,0.56,ivory);
  }
  function annulus(i,t,q){
    const a=tau*i/34+t*0.18;
    return orbit(a,765+53*sin(t*1.74+i),182+92*sin(a*3+t)+303*q);
  }
  function siege(b,c,X,Y,t,show){
    const u=t-15;
    const crane=rise(u,0,8),burn=rise(u,6,13),loss=rise(u,12.3,18);
    const angle=0.38*u;
    const P=view(orbit(angle,1910-755*crane,344+1338*crane-746*burn),[0,371,0]);
    port(b,X,Y,P,t,1-loss);
    const core=P.proj([0,869-354*burn,0]);
    eclipse(b,...xy(core),P.f/core[2]*(265+176*burn),t,burn);
    const points=history.map((_,i)=>P.proj(annulus(i,u,burn)));
    for(let i=0;i<34;i++){
      const p=points[i],next=points[(i+1)%34];
      if(!p||!next)continue;
      const col=light(i),s=P.f/p[2],r=rise(u,i*0.12,2+i*0.12);
      const pillar=P.proj(annulus(i,u,burn).map((v,j)=>j===1?0:v));
      if(pillar){
        line(b,[p,pillar],rgba(col,0.41),13*s);
        soft.pool(b,pillar[0],pillar[1],87*s,23*s,col,0.89);
      }
      line(b,[p,next],rgba(col,0.84*r),6*s);
      const at=u-5.6-i*0.091;
      const hit=gate(at,0,0.5,3.8,5);
      ray(b,xy(p),mix(p,core,rise(at,0,1)),hit*4.1,col,t);
      detonate(c,p[0],p[1],phase(at,4,6.3),91*s,col);
      const a=tau*i/34;
      const [x,y]=mix(p,polar(0,0,a,hypot(X,Y)+440),rise(at,4.3,7.2));
      show(i,x,y,s*(0.44+0.49*loss),loss*(i%2?4:-4),1-rise(at,6.3,7.2));
    }
    const hit=gate(u,8.6,10.8,13,16);
    ray(c,xy(core),[0,Y*1.3],52*hit,'#ff487f',t);
    detonate(c,...xy(core),phase(u,10,14),470,scarlet);
    foldOut(c,...xy(core),phase(u,11.4,17.9),23);
    fragments(c,X,Y,t,hit,'#ff6385');
  }
  function liftoff(b,c,X,Y,t,show){
    const u=t-33,zoom=rise(u,0,8.6),leap=rise(u,6,15);
    const a=1.29+0.266*u;
    const P=lens(a,1130-(X<610?397:484)*zoom+64*sin(u*0.91),419-283*zoom+355*leap);
    port(b,X,Y,P,t,0.36+0.64*zoom);
    veil(b,leap,()=>heavens(b,X,Y,t));
    soft.shafts(b,0,176,{t,angle:-PI/2,spread:2.2,col:gold,a:gate(u,1,5,9,13)});
    const map=vessel(b,P,t,{scale:0.47+0.55*zoom,heel:0.18*sin(u),reef:0.18+0.82*zoom,
      origin:[0,-201*(1-rise(u,0,4)),0]});
    veil(b,1-leap,()=>wake(b,P,t,map));
    for(const d of two)detonate(c,d*174,189,phase(u,1.4,5.5),280,teal);
    // All the loose keys stream into the ship's crow's nest.
    const mast=P.proj(map([0,350,0]));
    if(mast)history.forEach((_,i)=>{
      const v=phase(u,1+i*0.36,5.9+i*0.36);
      if(!v||v>=1)return;
      const angle=i*2.4;
      const at=k=>mix(polar(0,0,angle+2.19*k,hypot(X,Y)*(1.17-0.72*k)),mast,k*k);
      const p=at(v);
      ribbon(b,seq(24,j=>at(max(0,v-0.008*j))),12,light(i),0.83);
      show(i,...p,0.5-0.33*v,angle+v*tau,gate(v,0,0.14,0.93,1));
      spark(c,...p,26*sin(v*PI),light(i));
    });
    fragments(c,X,Y,t,leap,teal);
    if(mast)spark(c,...xy(mast),84*gate(u,13,16,18,20));
    const at=curve([-X-166,231],[0,-187],[X+166,166],phase(u,13,20));
    bird(c,...at,1.1,t);
  }
  function rollCall(b,c,X,Y,t,show){
    const u=t-53;
    heavens(b,X,Y,t,0.72);
    const featured=[3,18,32,14,28];
    deck(b,X,Y,t,u/14,i=>rig.track([[0,'stand'],[1+i*0.32,'point'],[4,'henshin'],
      [5+i*0.32,'leap'],[6+i*0.61,'punch'],[10,'kneel'],[12,'victory']],u),(i,p)=>{
      const hand=p.joints.handL,hip=p.joints.hips;
      if(!hand||!hip)return;
      const v=rise(u,0.37*i,2.6+0.37*i),q=gate(u,0.3*i,1.7+0.3*i,5+i*0.32,6+i*0.32);
      const pt=curve([(i-2)*211,-Y-161],[0,-301],hand,v);
      const id=featured[i];
      show(id,...pt,0.61-0.39*v,(v-1)*tau,q);
      soft.bloom(c,...pt,68,light(id),q);
      const k=gate(u,4.1+i*0.23,5.3+i*0.23,6+i*0.23,7.7+i*0.23);
      ray(b,[hip[0],hip[1]+136],[hip[0],-Y],k*28,colors[i],t);
      if(k)ribbon(c,seq(41,j=>[hip[0]+cos(j*0.4+t*6)*63,hip[1]+126-j*8]),11,colors[i],k);
    });
    fragments(c,X,Y,t,gate(u,7,9,11,14));
  }
  function crown(b,c,X,Y,t,show,turn){
    heavens(b,X,Y,t);
    const u=t-67;
    const a=turn*PI+0.18*sin(u);
    armada(b,X,Y,t,gate(u,0,3,14,18));
    soft.shafts(b,0,0,{angle:a,spread:tau,n:19,col:gold,t,a:0.53+0.39*turn});
    for(let i=0;i<34;i++){
      const at=u-i*0.141;
      const v=rise(at,0,3.4);
      const r=391+721*(1-v)**2;
      const ang=i*tau/34+a+1.24*(1-v);
      const p=polar(0,0,ang,r);
      const col=light(i);
      line(b,[p,polar(0,0,ang,255)],rgba(col,0.61*v),4);
      show(i,...p,0.178+0.27*(1-v),ang-PI/2,v);
      spark(c,...p,23*gate(at,2.64,3.5,3.8,4.9),col);
    }
    helm(b,0,0,316,a);
    for(let i=0;i<5;i++){
      const angle=tau*i/5+a;
      const p=polar(0,0,angle,275);
      ray(b,p,[0,0],gate(u,6+i*0.43,8+i*0.43,13,15)*10,colors[i],t);
      spray(c,...p,phase(u,11+i*0.48,14+i*0.48),colors[i],372,i);
    }
    fragments(c,X,Y,t,turn);
    veil(c,gate(u,12,14,16,18),()=>plate(c,0,246,'35   /   GOKAIGER',1.09));
  }
  async function charge({rotor}){
    const sc=theatre(),{X,Y,k,place,vector,shoot}=sc,cast=castKeys(sc);
    const r=rotor.getBoundingClientRect();
    const from=[(r.left+r.width/2)/k-X,(r.top+r.height*106/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('gokaiger','after'),-120,-106,240,545);
    await shoot(85000,(b,c,t)=>{
      const enter=rise(t,0,1.16),large=rise(t,67,73),turn=rise(t,76,80);
      b.globalAlpha=c.globalAlpha=enter;
      const show=cast(c);
      if(t<15)avenue(b,c,X,Y,t,show);
      else if(t<33)siege(b,c,X,Y,t,show);
      else if(t<53)liftoff(b,c,X,Y,t,show);
      else if(t<67)rollCall(b,c,X,Y,t,show);
      else crown(b,c,X,Y,t,show,turn);
      const center=mix([-X+85,-Y+104],[145*turn,-155*(1-turn)],large);
      place(key,...mix(from,center,enter),lerp(r.width/k/240,0.37+0.67*large,enter),
        PI/2*turn,1-rise(t,82,85),0.21*sin(PI*turn));
      seam(c,X,Y,t,[15,33,53,67]);
      dim(c,X,Y,rise(t,83,85));
    }).finished;
  }


  // Six changes draw on consecutive groups of predecessors. The brass
  // brackets are the actual two halves of part 32, including during combat.
  const changes=[
    {at:0,until:10,first:0,last:4,id:3,col:'#6ce6ff'},
    {at:10,until:20,first:5,last:10,id:6,col:'#ff6a30'},
    {at:20,until:31,first:11,last:16,id:14,col:'#49b9ff'},
    {at:31,until:43,first:17,last:22,id:18,col:'#ffcb42'},
    {at:43,until:56,first:23,last:28,id:28,col:'#c784ff'},
    {at:56,until:64,first:29,last:33,id:32,col:'#ff5440'}
  ];
  function inherit(b,c,X,Y,t,change,show,trim,targets){
    const {at,first,last,id,col}=change,u=t-at;
    const lift=rise(u,0.1,1.51),release=rise(u,2.05,3.8);
    const fly=1-release;
    const cy=-43;
    veil(b,gate(u,0,0.6,1.92,3.6),()=>{
      dim(b,X,Y,0.59);
      for(let j=0;j<30;j++){
        const a=j*tau/30+u*0.29;
        line(b,[polar(0,cy,a,167),polar(0,cy,a,338+39*sin(7*a))],rgba(col,0.42),3);
      }
      helm(b,0,cy,188,u*1.64);
      ring(b,0,cy,296,col,3);
    });
    if(u<4){
      for(let i=first;i<=last;i++){
        const n=i-first;
        const a=n*tau/(last-first+1)+u;
        const q=rise(u,n*0.12,n*0.12+0.87);
        const [x,y]=polar(0,cy,a,(299+(1-q)*684)*(1-lift));
        const main=i===id;
        show(i,x,y,main?0.35+0.36*lift:0.28,main?0:a-PI/2,q*(main?fly:1-lift));
        spark(c,x,y,31*gate(u,0.63,1.1,1.34,1.83),light(i));
      }
      spray(c,0,cy,phase(u,1.42,3.16),col,367,id);
    }
    // Keep the year and the name readable while the change takes effect.
    const tab=gate(u,0.52,1.08,4.1,4.85);
    veil(c,tab,()=>plate(c,0,min(Y-72,532),year(id)+'  /  '+names[id].toUpperCase(),1.05,col));
    for(const d of two){
      const [p,s,r]=targets(d);
      const v=release;
      const here=curve([d*(403-275*lift),cy+64],[d*323,-292],p,v);
      trim(d,...here,lerp(2.75,s,v),d*PI*(1-lift)+v*r,1);
      glow(c,...here,79,col,0.45);
    }
  }
  function current(c,a,b,t,seed,w,col){
    if(w<=0)return;
    const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);
    const pts=seq(41,j=>{
      const u=j/40,p=mix(a,b,u),v=(noise(j+seed)-0.5)*0.131+0.043*cos(t*9+j*0.43);
      return [p[0]-dy*v*sin(u*PI),p[1]+dx*v*sin(u*PI)];
    });
    line(c,pts,rgba(col,0.24),w*6);line(c,pts,col,w*2.24);line(c,pts,white,w);
    for(let j=6;j<39;j+=8){
      const p=pts[j],q=polar(...p,atan2(dy,dx)+sin(j+t*3),len*0.16);
      line(c,[p,polar(...mix(p,q,0.5),j+t,14),q],col,w*0.52);
    }
  }
  function seaChange(b,c,X,Y,t){
    const u=rise(t,2.1,8),a=0.27+2.38*u;
    const P=lens(a,783-(X<610?147:206)*u,136+218*u);
    ocean(b,X,Y,P,t);dim(b,X,Y,0.46*(1-u));
    const map=vessel(b,P,t,{heel:0.16*cos(t*2.4),reef:0.32+0.68*u,scale:1});
    wake(b,P,t,map);
    const p=xy(P.proj(map([0,409,0])));
    const q=gate(t,2.6,4.1,7.6,9.9);
    for(const d of two){
      const to=[d*(296+72*cos(3*t)),114+53*sin(t*4+d)];
      current(c,[d*X,-Y],p,t,d+91,6*q,'#3cc4ff');
      current(c,p,to,t,d+279,4*q,teal);
      for(let i=0;i<6;i++){
        const k=frac(i/6+t*0.78);
        pose(c,...to,1);c.scale(1,0.31);
        ring(c,0,0,278*k,rgba(white,(1-k)*q),5);c.restore();
      }
      detonate(c,...to,phase(t,6.3+d*0.6,8.8+d*0.6),211,teal);
    }
    spark(c,...p,78*q,teal);
    fragments(c,X,Y,t,rise(t,7,10),teal);
    return d=>[[d*240,99+91*sin(t*3+d)],2,0.4*d*sin(t*3)];
  }
  function reactor(b,c,X,Y,t){
    const u=t-10;
    heavens(b,X,Y,t,0.4);
    const P=lens(0.46+u*0.77,853,344+189*cos(t));
    const center=[0,0];
    const radius=327+31*sin(2.63*u)-185*gate(u,5,6.9,7,8.1);
    const burst=phase(u,7,9.6);
    // The electrons pass behind and in front of the hull in world space.
    const ringAt=(j,v)=>{
      const a=PI*j/3+t*0.35,x=radius*cos(v),y=radius*sin(v)*0.293;
      const depth=radius*sin(v)*0.48;
      const offset=x*cos(a)-y*sin(a);
      return [offset*cos(P.yaw)+depth*sin(P.yaw),170+x*sin(a)+y*cos(a),depth*cos(P.yaw)-offset*sin(P.yaw)];
    };
    for(let i=0;i<15;i++){
      const p=polar(...center,i*tau/15+u*0.09,385+103*sin(u*0.8)+804*burst);
      pose(b,...p,0.41,i*0.74+u);
      disc(b,0,0,101,ink);ring(b,0,0,97,violet,6);
      for(let k=0;k<9;k++){
        b.rotate(tau/9);
        path(b,'M-20 81 L-9 128 L24 86 L17 53Z',rust,gold,3);
      }
      soft.bloom(b,0,0,81,'#ff365d',0.87);b.restore();
      const q=gate(u,2.8,4,6.6,7.2);
      if(i%3===0)ray(b,p,mix(p,center,q*0.63),4*q,violet,t);
      detonate(c,...p,phase(u,7.02+i*0.025,8.96),133,gold);
    }
    vessel(b,P,t,{scale:0.71,heel:sin(t*2.4)*0.24});
    const charge=gate(u,1.8,3.9,7.4,9.4);
    for(let j=0;j<3;j++){
      const col=[gold,'#ff6232',teal][j];
      const head=(t*4+j*2.44);
      const track=seq(82,i=>P.proj(ringAt(j,head-i*tau/81)));
      for(let i=1;i<track.length;i++){
        const m=track[i];
        const ctx=m[2]<863?c:b;
        line(ctx,[track[i-1],m],rgba(col,0.41*charge),13);
        line(ctx,[track[i-1],m],rgba(col,charge),i<18?13-i*0.33:5);
        line(ctx,[track[i-1],m],rgba(white,charge*0.9),2);
      }
      spark(c,...xy(track[0]),56*charge,col);
    }
    soft.bloom(c,0,0,radius*0.92,gold,gate(u,4,7,7.3,9));
    detonate(c,0,0,burst,513,'#ff5432');
    fragments(c,X,Y,t,burst);
    return d=>[xy(P.proj(ringAt(0,t*4+(d<0?PI:0)))),1.9,d*t*2];
  }
  // Hand-built flight feathers with a common pivot. The leading edges
  // become the shoulders of the giant when the spell closes.
  function plume(c,x,y,d,s,t,bank){
    pose(c,x,y,s,d*bank);c.scale(d,1);
    for(let j=9;j>=0;j--){
      pose(c,0,0,1,0.069*j-0.62+0.09*sin(t*4+j*0.34));
      const L=369-j*19;
      poly(c,[[0,0],[L*0.41,-33],[L,-47],[L*0.71,-4],[L*0.52,6],[36,26]],
        fade(c,0,0,L,0,blue,'#399ec6','#adfaff',white),ink,3);
      line(c,[[23,0],[L*0.85,-33]],ivory,2);c.restore();
    }
    path(c,'M0 -14 L155 -67 L89 -11 L159 -26 L83 24 L0 17Z',gold,ink,4);
    disc(c,37,-7,16,scarlet);ring(c,37,-7,15,ivory,3);
    c.restore();
  }
  function airChange(b,c,X,Y,t){
    const u=t-20;
    const pitch=rise(u,7.2,11),bank=0.29*sin(1.62*u);
    const z=-11100+u*1006;
    const P=view([166*sin(1.62*u),398+215*cos(u*1.53)+536*pitch,z],
      [58*sin(u),183+486*pitch,z+963]);
    port(b,X,Y,P,t,0.64,true,bank);
    const x=132*sin(u*1.56),y=113*cos(1.64*u)+54;
    const arc=gate(u,1.2,3.1,10,12);
    for(const d of two){
      const points=seq(36,j=>[x+d*(45+12*j)+sin(0.2*j+t*3)*j*2,y+9*j+j*j*0.44]);
      ribbon(b,points,39,d>0?scarlet:teal,0.8*arc);
      plume(b,x,y,d,arc*0.93,t,0.31*d*bank+0.34*sin(t*3.2));
    }
    const cam=lens(-bank,925,381+113*sin(t));
    veil(b,arc,()=>{
      pose(b,x,y,0.84,bank);vessel(b,cam,t,{reef:0.41,heel:bank});b.restore();
    });
    for(let i=0;i<4;i++){
      const a=phase(u,2.1+i*1.71,4.8+i*1.71);
      if(a<=0||a>=1)continue;
      const d=i%2?1:-1;
      const p=curve([d*83,-127],[d*392,-329],[d*X*1.28,226],a);
      eclipse(b,...p,32+110*a,t,0.6);
      ray(c,[x+d*154,y-8],p,gate(a,0.2,0.41,0.47,0.59)*10,gold,t);
      detonate(c,...p,phase(a,0.42,0.97),169,scarlet);
    }
    fragments(c,X,Y,t,0.73);
    return d=>[[x+d*119,y-46+37*sin(t*3.2)],1.94,d*(bank-0.46)];
  }
  function sunChange(b,c,X,Y,t){
    const u=t-31,up=rise(u,2,11),a=u*0.66;
    const P=view(orbit(a,1190-423*up,187+1039*up),[0,214+267*up,0]);
    port(b,X,Y,P,t,up);
    const apex=P.proj([0,549,0]),tip=xy(apex);
    // Stepped mirror pyramid in the harbor. Five solar collectors track
    // the ascending sun, redirecting their light into the airborne ship.
    for(let j=0;j<17;j++){
      const layer=[];
      const at=(i,k)=>orbit(i*PI/2+PI/4,617-(j+k)*35,32*(j+k));
      for(let i=0;i<4;i++){
        const p=[at(i,0),at(i+1,0),at(i+1,1),at(i,1)];
        const mid=blend(p[0],p[2],0.5);
        layer.push({d:depthKey(P,mid),draw:()=>{
          face(b,P,p,fade(b,0,-266,0,423,j%2?gold:ivory,rust,ink),ink,3);
          for(let k=0;k<6;k++)seg(b,P,blend(p[0],p[1],k/6),blend(p[3],p[2],k/6),ink,1.5);
          seg(b,P,p[2],p[3],j%3?gold:teal,3);
        }});
      }
      paint(layer);
    }
    for(let j=0;j<5;j++){
      const p=P.proj(orbit(j*tau/5,502,316));
      if(!p)continue;
      const q=rise(u,1.4+j*0.91,3.1+j*0.91);
      const r=min(64,54*P.f/p[2]);
      soft.bloom(b,...xy(p),r*2,colors[j],q);
      poly(b,seq(10,k=>polar(p[0],p[1],-PI/2+k*PI/5,r*(k%2?0.44:1))),colors[j],ivory,3);
      ray(b,xy(p),tip,q*8,colors[j],t);
    }
    soft.bloom(c,...tip,179,gold,up);
    const launch=rise(u,7,10.4);
    ray(c,tip,[tip[0],tip[1]-(Y+abs(tip[1]))*launch],launch*44,gold,t);
    soft.shafts(c,...tip,{angle:-PI/2,spread:2.6,t,col:gold,a:up});
    const spot=[tip[0],tip[1]-77-launch*Y];
    pose(c,...spot,0.39+launch*0.42);
    vessel(c,lens(0.08+u*0.6,972,316),t,{heel:0.31*sin(t)});
    c.restore();
    fragments(c,X,Y,t,launch,gold);
    return d=>[[spot[0]+d*93,spot[1]],2.14,d*0.19];
  }


  function spell(c,x,y,r,t,col,aspect=1){
    if(r<1)return;
    pose(c,x,y,r/360,t*0.093);
    c.scale(1,aspect);
    for(const radius of [361,350,288,281,194,188])ring(c,0,0,radius,col,3);
    for(let j=0;j<35;j++){
      pose(c,0,0,1,j*tau/35-t*0.34);
      path(c,'M-14 310 L0 339 L14 310 L0 301Z',j%5?null:ivory,col,3);
      if(j%5===0)line(c,[[0,190],[0,280]],ivory,4);
      c.restore();
    }
    for(let j=0;j<7;j++){
      const a=j*tau/7+t*0.31;
      line(c,[polar(0,0,a,280),polar(0,0,a+3*tau/7,280)],col,3);
      spark(c,...polar(0,0,a,280),21,ivory);
    }
    c.restore();
  }
  // Hard-surface overlays use the projected joint axes, so the stripes
  // stay on the moving plates during the crouch and the airborne cut.
  function armor(c,J,k){
    for(const d of two){
      const side=d<0?'R':'L';
      for(const part of ['shin','leg','fore']){
        const a=J[part+side+'Start'],b=J[part+side];
        const h=hypot(b[0]-a[0],b[1]-a[1])/k;
        if(h<19)continue;
        const col=part==='leg'?blue:part==='fore'?colors[d<0?1:3]:colors[d<0?0:4];
        const w=part==='fore'?21:24;
        pose(c,...xy(a),k,atan2(a[0]-b[0],b[1]-a[1]));
        path(c,'M-19 0 L0 -10 L19 0 V15 L0 29 L-19 15Z',ink,gold,3);
        poly(c,[[-w,13],[0,24],[w,13],[w-3,h-9],[0,h-2],[3-w,h-9]],
          fade(c,-w,0,w,0,ink,col,ivory,col,ink),ink,3);
        for(let j=0;j<3;j++){
          const y=lerp(21,h-12,j/3);
          line(c,[[-w+4,y],[0,y+7],[w-4,y]],ink,3);
        }
        disc(c,0,6,9,ink);ring(c,0,6,9,ivory,2);disc(c,0,6,4,teal);
        c.restore();
      }
    }
    const h=J.head,a=J.headStart;
    pose(c,...xy(h),k,atan2(h[0]-a[0],a[1]-h[1]));
    // A split keel crown and a sextant visor, designed for this log.
    path(c,'M-45 5 L-77 -37 L-34 -20 L0 -39 L34 -20 L77 -37 L45 5 L30 37 L-30 37Z',
      fade(c,-58,0,58,0,rust,scarlet,ink,scarlet,rust),gold,5);
    path(c,'M-37 14 L0 24 L37 14 L28 46 L0 59 L-28 46Z',ink,ivory,3);
    path(c,'M-29 24 L0 33 L29 24 L17 39 H-17Z',teal);
    path(c,'M-14 43 H14 L0 57Z',gold);
    anchor(c,0,-8,0.31);
    c.restore();
  }
  const titan=rig.figure('mecha',{look:{suit:'#aa1f33',dark:ink,trim:gold,accent:teal,eye:teal},build:1.12});
  function admiral(c,P,t,form,sweep,wings){
    const pl={x:0,y:0,z:0,yaw:0,scale:2.53};
    const pins=titan.solve(pl,form);
    const waist=P.proj(pins.chest.a);
    if(wings>0)for(const d of two)plume(c,waist[0],waist[1],d,wings*1.16,t,-0.29);
    const {joints:J,depth}=titan.draw(c,P,pl,form,t);
    const k=P.f/depth;
    armor(c,J,k);
    const breast=mix(J.chestStart,J.chest,0.55);
    pose(c,...breast,k,atan2(J.chest[1]-J.chestStart[1],J.chest[0]-J.chestStart[0])+PI/2);
    path(c,'M-81 -53 L0 -20 L81 -53 L60 13 L0 64 L-60 13Z',fade(c,0,-51,0,68,'#2a557c',ink),gold,6);
    anchor(c,0,2,0.7);c.restore();
    for(const d of two){
      const name=d<0?'R':'L';
      const sh=J['pad'+name],fore=J['fore'+name];
      pose(c,...xy(sh),k);c.scale(d,1);
      path(c,'M-27 -16 L-3 -43 L42 -52 L56 -11 L26 17 L-24 12Z',
        fade(c,-17,-27,36,19,scarlet,rust,ink),gold,4);
      for(let j=0;j<3;j++)box(c,-2+j*14,-24,8,14,ivory);
      c.restore();
      const hand=J['hand'+name];
      line(c,[fore,hand],gold,5);
    }
    // The right hand carries the blade all the way through its cut.
    const palm=xy(J.handR),ang=-2.02+sweep*3.22;
    const len=296*k;
    if(sweep>0&&sweep<1){
      const arc=seq(55,j=>polar(...palm,ang-j*0.042,1.15*len));
      ribbon(c,arc,48,scarlet,sin(sweep*PI));
      ribbon(c,arc,16,gold,sin(sweep*PI));
    }
    blade(c,...palm,ang,len,gold);
    return {J,k,tip:polar(...palm,ang,len)};
  }
  function sorcery(b,c,X,Y,t){
    const u=t-43,change=rise(u,4.8,9);
    heavens(b,X,Y,t);
    const P=lens(-1.36+1.56*change,728,306+231*cos(0.53*u),204);
    const r=rise(u,0.4,3.3);
    soft.shafts(b,0,0,{angle:t*0.53,spread:tau,col:violet,t,a:r,n:17});
    spell(b,0,0,411*r,u,violet);
    for(const d of two)spell(b,d*(X-82),-299,214*r,-u,gold,0.45);
    const joints=titan.solve({scale:2.53},'stand');
    const grips=two.map(d=>xy(P.proj(joints[d<0?'foreR':'foreL'].a)));
    // The flying hull comes apart into the five colors. Each one meets
    // a different limb, and the hull's anchor becomes the chest badge.
    veil(b,1-change,()=>{
      pose(b,0,0,1-0.62*change,0.3*u);vessel(b,P,t,{reef:1-change});b.restore();
    });
    const shape=rig.track([[0,'stand'],[8,'stand'],[9.5,'kneel'],[11.7,'ready'],[13,'henshin']],u);
    let actor;
    veil(b,change,()=>{actor=admiral(b,P,t,shape,0,rise(u,9,11));});
    ['armR','shinR','chest','shinL','armL'].forEach((part,i)=>{
      const v=phase(u,3.3+0.33*i,7.9+0.33*i);
      if(!v||v>=1)return;
      const end=xy(P.proj(joints[part].a));
      const at=q=>mix(polar(0,0,tau*i/5+q*8,303*sin(PI*q)),end,q*q);
      ribbon(c,seq(29,j=>at(max(0,v-j*0.007))),18,colors[i],1);
      spark(c,...at(v),46,colors[i]);
    });
    detonate(c,0,0,phase(u,6.1,9.4),404,violet);
    fragments(c,X,Y,t,change,teal);
    return d=>[actor?xy(actor.J[d<0?'foreR':'foreL']):grips[(d+1)/2],1.97,0];
  }
  // A stroke is laid down by a moving brush. Chipped edges, satellite
  // bristles and loose drops stay where the blade put them.
  function inkCut(c,X,Y,u){
    if(u<=0||u>=1)return;
    const v=rise(u,0,0.51);
    veil(c,1-rise(u,0.52,1),()=>{
      const trail=seq(75,i=>{
        const k=v*i/74;
        return [-X*1.15+k*X*2.3,Y*(0.72-1.44*k)+46*sin(k*tau)];
      });
      ribbon(c,trail,132,ink,1);
      for(let j=0;j<23;j++){
        const width=126*(noise(j)-0.5);
        const pts=trail.map(([x,y],i)=>[x,y+width+6*noise(i+j)]);
        line(c,pts,j%5?'#160f1b':scarlet,noise(j+11)*11+2);
        if(v>0.5)disc(c,pts[64][0]+j*7,pts[64][1]+width*1.8,j%9+1,ink);
      }
      line(c,trail,scarlet,27);line(c,trail,ivory,7);
      spark(c,...trail[74],83,ivory);
    });
  }
  function lastStroke(b,c,X,Y,t){
    const u=t-56,cut=rise(u,6.9,7.84),dive=rise(u,3,7);
    const P=lens(-0.54+0.96*dive,722-201*sin(dive*PI),91+283*dive,281);
    heavens(b,X,Y,t,0.62);
    eclipse(b,0,-242,224,t,1);
    for(const d of two)ray(b,[0,-237],[d*X,Y],gate(u,2,4,6,8)*22,scarlet,t);
    const form=rig.track([[0,'henshin'],[3.2,'kneel'],[5.6,'leap'],[6.8,'henshin'],[7.8,'punch'],[9,'ready']],u);
    const actor=admiral(b,P,t,form,cut,1-cut);
    spark(c,...actor.tip,69*gate(u,4,6,7,8.6),gold);
    fragments(c,X,Y,t,dive,scarlet);
    inkCut(c,X,Y,phase(u,7,9.6));
    return d=>[xy(actor.J[d<0?'foreR':'foreL']),1.95*actor.k,cut*d*PI];
  }
  function salvo(b,c,X,Y,t,show,trim){
    const u=t-64,split=rise(u,0.57,4.96),reveal=rise(u,3.6,9.1);
    const P=lens(-0.47+0.19*u,1347-547*reveal,261+512*reveal,321);
    port(b,X,Y,P,t,0.13+0.87*reveal);
    const y=-115+103*split;
    eclipse(b,0,y,354,t,1,split);
    inkCut(c,X,Y,phase(t,63,65.6));
    for(let j=0;j<34;j++){
      const a=tau*j/34+u*0.26;
      const p=polar(0,0,a,396+36*sin(t+j));
      const q=gate(u,0.36+j*0.034,2.13+j*0.034,9.3,11.93);
      const col=light(j);
      show(j,...p,0.194,a-PI/2,q);
      ray(b,p,[0,y],gate(u,1+j*0.038,2+j*0.038,4,6.2)*3.4,col,t);
      spark(c,...p,q*18,col);
    }
    for(const d of two){
      foldOut(c,d*211,-108,phase(u,1,5.7),12+d);
      detonate(c,d*203,y,phase(u,1.6+d*0.5,5.6),273,scarlet);
      const pos=polar(0,0,d*PI/2+t*0.7,179+112*sin(u));
      trim(d,...mix(pos,[d*315,-71],reveal),2.53,d*tau*reveal,1);
    }
    const scale=rise(u,4.6,10);
    if(scale){
      pose(b,0,93-97*scale,scale);
      vessel(b,lens(0.29+u*0.71,752,306),t);b.restore();
    }
    fragments(c,X,Y,t,gate(u,1,4,8,11));
    armada(b,X,Y,t,reveal);
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,trim=pair(sc),cast=castKeys(sc);
    const scenes=[seaChange,reactor,airChange,sunChange,sorcery,lastStroke];
    for(const el of pieces)el.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const show=cast(c);
      if(t<64){
        const i=changes.findIndex(change=>t<change.until);
        const targets=scenes[i](b,c,X,Y,t);
        inherit(b,c,X,Y,t,changes[i],show,trim,targets);
      }else salvo(b,c,X,Y,t,show,trim);
      for(const {at,col} of changes){
        if(!at||abs(t-at)>0.6)continue;
        // The turn of a gold latch shutters the frame at a power change.
        const q=1-rise(abs(t-at),0,0.59);
        const r=hypot(X,Y)+26;
        pose(c,0,0,1,(t-at)*0.89);
        for(const d of two){
          pose(c,0,0,1,d===1?0:PI);
          const x=r*(1-q)-3;
          box(c,x,-r,r+6,2*r,fade(c,x,0,x+280,0,blue,ink));
          box(c,x,-r,9,2*r,gold);
          for(let i=-10;i<=10;i++){
            const y=i*166+t*91%166;
            poly(c,[[x+17,y],[x+43,y-39],[x+43,y+45],[x+17,y+84]],col);
          }
          c.restore();
        }
        c.restore();
      }
      dim(c,X,Y,1-rise(t,0,0.87)+rise(t,74,76));
    },()=>{for(const el of pieces)el.style.visibility='';});
    return job.stop;
  }

  // Each star has a physical place in the final figure. The first three
  // crews have medals because the watch log begins with the fourth.
  function starAtlas({vector,place}){
    const cast=castKeys({vector,place});
    const points=history.map((_,i)=>{
      if(i<8)return polar(0,-253,i*PI/4,67);
      if(i<16)return [0,-152+(i-8)*55];
      if(i<22)return [(i-18.5)*63+(i<19?-24:24),-97];
      return polar(0,12,0.13+PI*0.92*(i-22)/11,279);
    });
    return (b,c,t)=>{
      const show=cast(c);
      if(t>=49)return;
      const group=rise(t,31.9,38),scatter=rise(t,42,49);
      let prev;
      history.forEach((_,i)=>{
        const u=t-i*0.76-5.5,enter=rise(u,0,0.52),settle=rise(u,1.02,1.52);
        const angle=i*tau/34-PI/2+0.36*scatter;
        const ringAt=polar(0,0,angle,406);
        const focal=[0,-91];
        const p=mix(mix(curve([-530,-254],[-377,-67],focal,enter),ringAt,settle),points[i],group*(1-scatter));
        const fly=1+0.73*scatter;
        const [x,y]=p.map(z=>z*fly);
        const q=enter*(1-scatter),s=0.201+0.46*(1-settle)*enter-0.092*group;
        show(i,x,y,s,(-1+enter)*1.6+settle*(angle-PI/2)*(1-group),q);
        if(q){
          const col=light(i);
          glow(b,x,y,271*s,col,0.75*q);
          const beat=gate(u,0.17,0.64,0.98,1.48);
          if(beat){
            for(const d of two){

              const stream=seq(32,j=>{
                const ang=t*1.72+j*0.052+(d<0?PI:0);
                return polar(0,0,ang,156+5*j);
              });
              ribbon(b,stream,15,col,0.72*beat);
            }
          }
          if(prev&&![8,16,22].includes(i))line(b,[prev,[x,y]],rgba(gold,group*q),3);
          prev=[x,y];
        }
      });
    };
  }
  function crest(c,x,y,s,t){
    if(s<=0)return;
    pose(c,x,y,s);
    for(let i=0;i<35;i++){
      const a=i*tau/35-PI/2;
      const p=polar(0,0,a,351+7*sin(2*t+i));
      spark(c,...p,12,colors[i%5]);
      line(c,[polar(0,0,a,302),polar(0,0,a,326)],gold,4);
    }
    for(const r of [288,297,373])ring(c,0,0,r,gold,3);
    for(const d of two){
      pose(c,0,0);c.scale(d,1);
      blade(c,-184,167,-0.79,359,teal);
      path(c,'M-20 199 Q-264 156 -244 -77 Q-202 95 -20 140Z',gold,ink,4);
      c.restore();
    }
    disc(c,0,0,151,ink);ring(c,0,0,149,gold,9);
    anchor(c,0,-69,0.77);
    label(c,0,73,'35',125,gold);
    c.restore();
  }
  // Brass meridians hold the individual keys in a navigable sky.
  function meridians(c,t){
    const q=gate(t,2.4,6,38,45);
    veil(c,q,()=>{
      for(let j=0;j<5;j++){
        pose(c,0,0,1,PI*j/5+t*0.079);
        c.scale(1,0.34+0.21*cos(j+0.36*t));
        ring(c,0,0,461,'#efba7a59',4);
        for(let i=0;i<12;i++)disc(c,...polar(0,0,i*PI/6+t*0.28,461),4,ivory);
        c.restore();
      }
      for(let i=0;i<136;i++){
        const a=i*tau/136-PI/2;
        line(c,[polar(0,0,a,449),polar(0,0,a,i%4?460:477)],i%4?'#ba7457':gold,i%4?2:5);
      }
      ring(c,0,0,445,gold,4);ring(c,0,0,441,rust,3);
      disc(c,0,0,240,'#070c24b5');
      soft.bloom(c,0,0,310,'#284e94',0.49);
    });
    veil(c,gate(t,4,5.5,31.4,33),()=>{
      const i=min(33,max(0,floor((t-5.84)/0.76)));
      plate(c,0,222,year(i)+'   '+names[i].toUpperCase(),0.96);
      label(c,0,-242,String(i+1).padStart(2,'0')+'  /  35',34,ivory);
    });
  }
  function festival(c,X,Y,t,q){
    veil(c,q,()=>{
      for(let i=0;i<320;i++){
        const d=2*noise(53+i)-1,v=frac(noise(i)+t*(0.062+0.12*noise(i+71)));
        const a=(i%2?1:-1)*t*3+i;
        const x=X*d+58*sin(a*0.4),y=Y*(2*v-1);
        if(abs(x)<268&&abs(y)<221)continue;
        pose(c,x,y,0.51+noise(i+29),a);
        box(c,-5,-9,10*cos(a*0.74),18,i%4?colors[i%5]:gold);
        c.restore();
      }
    });
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const frame=vector(root.SentaiRobot.render(31),-200,-316,400,560);
    const trim=pair(sc),atlas=starAtlas(sc);
    const key=vector(root.SentaiKeys.renderKey('gokaiger','after'),-120,-106,240,545);
    await shoot(94000,(b,c,t)=>{
      const restore=rise(t,90,94),alive=1-restore;
      b.globalAlpha=c.globalAlpha=alive;
      heavens(b,X,Y,t,gate(t,49,59,69,84));
      const curtain=gate(t,2,6,42,51);
      const press=gate(t,52,57,65,70),salute=gate(t,69,74,83,89);
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(51+484*curtain-55*press+442*salute,(m.f+316*m.d)/k-Y,restore);
      const s=lerp(1.62-1.04*curtain+2.2*press-1.12*salute,m.a/k,restore);
      const opacity=alive*(1-curtain)*(1-salute);
      meridians(b,t);
      atlas(b,c,t);
      const claim=gate(t,40,44,46,51);
      soft.shafts(b,0,-84,{angle:t*0.25,spread:tau,n:14,col:teal,t,a:claim});
      armada(b,X,Y,t,gate(t,43,48,52,56));
      veil(b,gate(t,60,65,70,74),()=>starboard(b,t,rise(t,66,73)));
      place(key,0,-77,0.63,PI*rise(t,42,48),claim);
      if(t>41&&t<70){
        const P=lens(0.88+rise(t,41,70)*3.9,841,311);
        veil(b,gate(t,41,49,61,70),()=>{
          for(const d of two)vessel(b,P,t,{origin:[d*377,96+76*sin(t+d),0],scale:0.46,heading:d*0.79});
        });
      }
      if(t>=69&&t<89){
        veil(b,salute,()=>{
          const P=lens(0.48-1.31*rise(t,69,89),901,234);
          vessel(b,P,t,{scale:1.32,heel:0.09});
          dim(b,X,Y,0.49);
          armada(b,X,Y,t,1);
          soft.shafts(b,0,0,{angle:t*0.18,spread:tau,n:19,col:gold,t});
          crest(b,0,-23,gate(t,71,76,83,88),t);
        });
        colors.forEach((col,i)=>{
          const u=phase(t,72+1.6*i,76+1.6*i),p=polar(0,0,PI*(1+i/4),353);
          spray(c,...p,u,col,280,i);
        });
        bird(c,333*sin(t*0.64),217+31*cos(3*t),salute,t);
      }
      festival(c,X,Y,t,gate(t,69,74,87,91));
      place(frame,x,y,s,0,opacity);
      for(const d of two){
        const at=61+2*d,q=rise(t,at-5,at);
        const p=curve([d*(315+44*sin(t)),-71+51*cos(t)], [d*412,378],[x+d*39*s,y],q);
        const a=gate(t,0,1.4,3,6)+rise(t,47,52);
        trim(d,...p,lerp(2.53,s,q),d*q*tau,a*opacity);
        veil(c,a*opacity,()=>{
          const target=[x+d*39*s,y];
          if(t<at){
            const pts=seq(36,i=>curve([d*316,-71],[d*412,378],target,phase(q-i*0.008,0,1)));
            ribbon(c,pts,23,gold,0.73);
            ring(c,...target,115-36*q,gold,3);
          }
          spray(c,...target,phase(t,at,at+2.8),gold,310);
          glow(c,...p,118,gold,0.45*(1-q));
        });
      }
      // Five claimed berths, one unclaimed. No hint of an identity.
      veil(c,gate(t,82,85,88,90),()=>{
        for(let i=0;i<6;i++){
          const px=(i-2.5)*112;
          pose(c,px,328);
          path(c,'M0 -31 V13 A17 17 0 1 1 -34 12',null,gold,6);
          if(i<5)spark(c,0,0,34,colors[i]);
          c.restore();
        }
      });
      for(const d of two){
        const at=61+2*d;
        veil(c,gate(t,at-3,at-1,at+0.2,at+1.2),()=>{
          const travel=rise(t,at-2.5,at);
          const tip=x+d*(76*s+183*(1-travel));
          pose(c,tip,y);c.scale(d,1);
          path(c,'M0 -77 L39 -92 H140 L175 -60 H590 V60 H175 L140 92 H39 L0 77Z',
            fade(c,0,-92,0,92,ink,scarlet,rust,ink),gold,4);
          for(let i=0;i<8;i++)box(c,190+i*35,-55,17,110,i%2?gold:ink);
          helm(c,87,0,66,d*travel*PI);c.restore();
        });
      }
      dim(c,X,Y,1-rise(t,0,1));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:76000,wake:false,trail,land};
  themes.gokaiger={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
