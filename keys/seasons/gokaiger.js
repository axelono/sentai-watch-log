// Gokaiger — The Sea That Stole the Stars
// A paper chart, a ship in relief, and a sky that remembers 34 crews.
(function(root){
  'use strict';
  const {themes,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {space,rig,theatre,pose,cloud,path,ring,line,box,disc,poly,fade,glow,phase,rise,gate,
    noise,polar,mix,rgba,curve,ribbon,frac,tau,label,soft}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,min,max,abs,hypot,floor,ceil}=Math;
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


  // The chart and the water share a grid. Raising the paper pulls up
  // coastlines while the engraved lines become luminous wave crests.
  function ocean(c,X,Y,P,t,flat=0){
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
    // the chart's ink, and the reflected path follows the sun's bearing.
    const angle=P.yaw,cp=cos(P.pitch),sp=sin(P.pitch),sy=sin(angle),cy=cos(angle);
    const start=max(-Y,h),height=Y-start;
    if(height<=0)return;
    const count=67,f=P.f;
    const sample=(v,i)=>{
      const y=start+v*v*height,dx=(i/36-1)*X;
      const z=P.pos[1]/max(0.004,y/f*cp-sp);
      const d=z*(cp+sp*y/f),x=z*dx/f;
      const wx=P.pos[0]+x*cy+d*sy,wz=P.pos[2]-x*sy+d*cy;
      const offset=wave(wx,wz,t)*(1-flat)*min(1.8,f/z);
      return [dx,y-offset];
    };
    box(c,-X,start,2*X,height,fade(c,0,start,0,Y,
      tint('#f58869','#fce7a4',flat),tint('#288794','#ffe5a5',flat),
      tint('#094460','#f6c980',flat),tint(ink,'#bd7853',flat)));
    for(let j=0;j<count;j++){
      const v=(j+0.5)/count,pts=seq(73,i=>sample(v,i));
      const crest=pts.map((p,i)=>[p[0],p[1]+(1+v*height/count)*(1+0.52*sin(i+j))]);
      poly(c,[...pts,...crest.reverse()],rgba(flat>0.6?rust:j%3?teal:ink,0.13+0.12*v));
      for(let k=0;k<5;k++){
        const i=floor(noise(j+417*k)*69);
        line(c,pts.slice(i,i+3),rgba(flat>0.6?rust:j%4?ivory:teal,0.15+0.26*noise(i+j)),1+v);
      }
      if(sun){
        const i=floor((1+sun[0]/X)*36+sin(t*2+j)*v*6);
        if(i>1&&i<70)line(c,pts.slice(i-2,i+2),rgba(gold,0.79-0.55*v),2+v*4);
      }
      if(flat>0&&j%4===0)line(c,pts,rgba(rust,flat*0.51),1);
    }
    if(flat>0)for(let i=0;i<73;i+=4)
      line(c,seq(20,j=>sample(j/19,i)),rgba(rust,flat*0.45),1.4);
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
  function chart(c,X,Y,t,fold){
    const W=max(X,610),H=max(Y,556);
    pose(c,0,0,1+0.16*fold,0.13*(1-fold));
    box(c,-W*1.3,-H*1.3,W*2.6,H*2.6,fade(c,-W,-H,W,H,'#a24f32','#f9da91','#ecc182','#844123'));
    for(let i=-23;i<24;i++){
      line(c,[[i*63,-H*2],[i*63,H*2]],'#753d284a',1);
      line(c,[[-W*2,63*i],[W*2,63*i]],'#753d284a',1);
    }
    for(let j=0;j<23;j++){
      const x=sin(j*2.4)*(268+567*noise(j)),y=cos(j*2.4)*(280+652*noise(62+j));
      const coast=seq(46,i=>polar(x,y,i*tau/46,77+27*sin(j+i*tau*3/46)+21*cos(i*tau*5/46)+13*noise(i+j*173)));
      poly(c,coast,'#a0814e',rust,4);
      for(let n=0;n<5;n++)line(c,coast.map(p=>mix(p,[x,y],-0.04*n)),'#63332577',1);
    }
    for(let i=0;i<7;i++)ring(c,0,0,143+i*29,rust,i===6?4:1);
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      poly(c,[[0,0],polar(0,0,a-0.18,89),polar(0,0,a,j%2?148:289),polar(0,0,a+0.18,89)],j%2?rust:blue,gold,2);
    }
    for(let j=0;j<84;j++){
      const u=j/83;
      if(u>phase(t,2,10))break;
      disc(c,(u-0.5)*828,131*sin(u*9),5,scarlet);
    }
    for(let j=-7;j<=7;j++){
      const x=j*205;
      box(c,x,-H*2,205,H*4,fade(c,x,0,x+205,0,'#fff8d32f','#68262432'));
    }
    c.restore();
  }
  // A brass paper bird navigates using the chart folds.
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
  function deck(c,X,Y,t,u,poseAt){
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
        const hand=p.joints.handR,neck=p.joints.headStart;
        if(hand){
          const hit=55+0.83*i,u=rise(t,hit-0.41,hit+0.4);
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
  // The enemy vessels fold back into scraps of the navigational chart.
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
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('gokaiger','after'),-120,-106,240,545);
    const from=[(rect.left+rect.width/2)/k-X,(rect.top+106*rect.height/545)/k-Y];
    await shoot(85000,(b,c,t)=>{
      const enter=rise(t,0,1.9),fold=rise(t,10,17),far=gate(t,3,8,64,70);
      b.globalAlpha=enter;
      if(t<17)chart(b,X,Y,t,fold);
      if(t>=10&&t<43){
        const u=rise(t,13,43),launch=rise(t,17,25),lift=rise(t,31,41);
        const P=lens(1.44+u*5.65,735-(X<610?128:215)*sin(u*PI),912-648*rise(t,13,24)+131*sin(t*0.4),130);
        veil(b,fold,()=>{
          ocean(b,X,Y,P,t,1-fold);
          veil(b,lift,()=>heavens(b,X,Y,t));
          const map=vessel(b,P,t,{reef:0.08+0.92*launch,scale:0.64+launch*0.46,heel:-0.24*sin(PI*u)});
          veil(b,launch*(1-lift),()=>wake(b,P,t,map));
          for(let j=0;j<66;j++){
            const p=P.proj([sin(j)*463,420*noise(j),frac(noise(j)+t*0.32)*1100-550]);
            if(p&&p[2]>151)line(b,[xy(p),[p[0]*1.13,p[1]*1.13]],rgba(ivory,lift*0.6),2);
          }
        });
      }
      if(t>=43){
        heavens(b,X,Y,t,0.75);
        if(t<65){
          const u=phase(t,43,65);
          deck(b,X,Y,t,u,i=>rig.track([[0,'stand'],[2+i*0.6,'point'],[6,'henshin'],
            [8+i*0.32,'leap'],[11,'ready'],[14,'punch'],[17,'kneel'],[20,'victory']],t-43));
          colors.forEach((col,i)=>{
            const at=49+i*0.42;
            const x=(i-2)*162;
            const pts=seq(22,j=>[x+67*sin(j*0.26+4*t),465-j*43]);
            veil(c,gate(t,at,at+1.4,at+2,at+4),()=>ribbon(c,pts,26,col,0.76));
            spray(c,x,0,phase(t,at+2,at+4.4),col,223,i);
          });
        }else{
          const spin=rise(t,73,79);
          armada(b,X,Y,t,gate(t,65,70,81,85));
          soft.shafts(b,0,0,{angle:t*0.2,spread:tau,n:16,col:gold,a:spin,t});
          helm(b,0,0,392,PI*(1.3*spin+0.18*sin(t)));
          for(let i=0;i<5;i++){
            const a=i*tau/5+spin*PI;
            const p=polar(0,0,a,378*(1-rise(t,77,81)));
            spark(c,...p,34*gate(t,68+i,70+i,79,82),colors[i]);
            spray(c,...p,phase(t,78+0.55*i,80+0.55*i),colors[i],380,i);
          }
        }
      }
      const birdAt=curve([-X-127,-66],[172,-577],[X+150,58],phase(t,0,16));
      if(t<16)bird(c,...birdAt,1.12,t);
      if(t>64)bird(c,-298,176+35*sin(t*2),gate(t,65,68,73,76),t);
      const turn=rise(t,73,79);
      const to=mix([142*turn,-151*(1-turn)],[-X+91,-Y+116],far);
      place(key,...mix(from,to,enter),lerp(rect.width/k/240,1.12-0.77*far,enter),PI/2*turn,1-rise(t,82,85));
      seam(c,X,Y,t,[43,65]);dim(c,X,Y,rise(t,83,85));
    }).finished;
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
  // Offset links alternate their planes. The parted chain falls from its
  // centre outwards, leaving the end links attached to the gate towers.
  function chain(c,X,breakup){
    const links=ceil((X+100)/36);
    for(let j=-links;j<=links;j++){
      const u=j/links,x=u*(X+100),q=rise(breakup,abs(u)*0.38,1);
      const y=79-173*u*u+q*(1-u*u)*(2*X+1610);
      pose(c,x+Math.sign(u)*q*112,y,1,-0.32*u-q*u*2);
      c.scale(1,j%2?0.39:1);
      const shape='M-14 -14 H14 A14 14 0 1 1 14 14 H-14 A14 14 0 1 1 -14 -14Z';
      path(c,shape,null,ink,17);path(c,shape,null,'#74718a',11);path(c,shape,null,ivory,2);
      c.restore();
    }
  }
  function bastion(c,x,y,s,t,charge){
    pose(c,x,y,s);
    for(let i=0;i<8;i++){
      const w=153-i*8;
      box(c,-w,-i*78,2*w,81,fade(c,-w,0,w,0,ink,'#53416b','#2b284c',ink));
      box(c,-w-8,-78*i,2*w+16,12,'#685879');
      for(let j=-2;j<=2;j++){
        const a=j*w*0.32;
        box(c,a-7,29-78*i,14,24,ink);
        box(c,a-4,30-78*i,8,21,tint(violet,gold,charge));
      }
    }
    for(let j=-2;j<=2;j++)box(c,j*42-18,-599,34,66,'#48365d');
    disc(c,0,-445,95,ink);ring(c,0,-445,87,gold,6);
    helm(c,0,-445,76,charge*PI);
    spark(c,0,-445,22+charge*37,charge>0.8?teal:violet);
    c.restore();
  }
  function gun(c,x,y,a,recoil,t){
    pose(c,x,y,1,a);
    helm(c,-61,46,108,0.4*recoil);
    pose(c,-73*recoil,0);
    path(c,'M-128 -77 Q-191 0 -128 77 L230 46 L230 -46Z',fade(c,0,-75,0,77,
      ink,'#859cb9','#35314d',ink,'#7c6690'),ink,7);
    for(const i of [-116,-71,175,221]){
      const h=84-0.092*(i+116);
      box(c,i,-h,21,2*h,fade(c,0,-h,0,h,rust,gold,ivory,gold,rust));
    }
    anchor(c,0,0,0.71);
    c.restore();c.restore();
  }
  function lock(c,x,y,t,d,q){
    pose(c,x,y,1,d*PI*q);
    disc(c,0,0,162,ink);
    for(let i=0;i<24;i++){
      pose(c,0,0,1,i*tau/24);
      box(c,-9,138,18,36,i%2?gold:rust);c.restore();
    }
    for(const r of [61,114,142])ring(c,0,0,r,gold,8);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      const p=polar(0,0,a,90);
      disc(c,...p,13,'#392943');
      if(q>j/12)spark(c,...p,16,teal);
    }
    c.restore();
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,trim=pair(sc);
    for(const el of pieces)el.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const release=rise(t,55,61);
      if(t<18||t>=56){
        const a=t<18?rise(t,0,18):rise(t,56,76);
        const P=lens(t<18?-0.82+1.1*a:0.28-2.19*a,748-160*sin(a*PI),263+180*sin(a*PI));
        ocean(b,X,Y,P,t);
        for(const d of two){
          const x=d*(304+release*X);
          bastion(b,x,174,0.33+a*0.48,t,release);
        }
        const map=vessel(b,P,t,{scale:0.74,heel:0.13*sin(t),reef:1-0.54*gate(t,8,16,56,63)});
        wake(b,P,t,map);
        chain(c,X,release);
        if(t>56){
          spray(c,0,76,phase(t,56,60),gold,490);
          two.forEach(d=>spray(c,d*341,208,phase(t,58,61),teal,303));
        }
      }else if(t<34){
        heavens(b,X,Y,t);
        const P=lens(-1.1+0.51*sin((t-18)*0.4),864,340);
        for(let j=-1;j<=1;j++){
          const hit=28.96+j*1.12;
          const origin=[j*403,113+sin(j+t)*27,j*83];
          const p=P.proj(origin);
          const u=rise(t,hit,hit+2.33);
          if(u<1)vessel(b,P,t+j,{origin,heading:2.84,scale:0.57*(1-u),heel:j*u*2.42,ghost:true});
          if(p)foldOut(c,p[0],p[1],phase(t,hit,hit+3.6),15+j);
        }
        for(let j=0;j<16;j++){
          const v=phase(t,18+j*0.31,20.6+j*0.31);
          if(!v||v>=1)continue;
          const p=curve([(j%3-1)*307,-42],[j*23-166,-464],[(noise(j)-0.5)*2*X,Y],v);
          glow(b,...p,39,violet);disc(b,...p,8+v*16,ink);ring(b,...p,9+v*16,violet,3);
        }
        for(const d of two){
          const at=27+1.12*d,q=phase(t,at,at+1.96);
          pose(b,d*319,292,0.87);b.scale(-d,1);
          gun(b,0,0,-0.56,gate(t,at,at+0.3,at+0.3,at+1.4),t);b.restore();
          const pts=seq(22,j=>curve([d*148,177],[d*33,-220],[d*277,-72],max(0,q-j*0.018)));
          if(q>0&&q<1)ribbon(c,pts,25,gold,1);
          soft.bloom(c,d*148,177,142,gold,gate(t,at-0.91,at,at+0.13,at+1.1));
          spray(c,d*277,-72,phase(t,at+1.96,at+5.2),gold,291);
        }
      }else{
        heavens(b,X,Y,t);
        const spread=rise(t,50,56);
        for(const d of two){
          const x=d*(225+spread*X);
          bastion(b,x,467,1.48,t,rise(t,41,49));
          lock(b,x,-52,t,d,rise(t,41+d,46+d));
        }
        chain(b,X,0);
        bird(c,352*sin(t*0.74),-292+61*cos(t*2),0.81,t);
        for(const d of two){
          const q=rise(t,45+d,51+d);
          const pts=seq(29,i=>curve([d*225,-52],[d*361,271],[0,80],q*i/28));
          veil(c,gate(t,44,46,53,56),()=>ribbon(c,pts,14,teal,1));
          spray(c,d*225,-52,phase(t,46+d,49+d),teal,230);
        }
      }
      for(const d of two){
        const a=rise(t,4,11),load=rise(t,18,24),fire=phase(t,27+1.12*d,28.96+1.12*d);
        const seat=rise(t,34,40+d),twist=rise(t,41+d,46+d),free=rise(t,49,55);
        let p=mix([d*(X+114),-Y],[d*289,165],a);
        p=mix(p,[d*148,177],load);
        if(fire>0)p=curve([d*148,177],[d*33,-220],[d*277,-72],fire);
        p=mix(p,[d*225,-52],seat);
        p=mix(p,[d*(132+71*sin(t)),210+49*cos(t*1.8)],free);
        const s=1.92+0.87*seat-0.76*free;
        trim(d,...p,s,d*(a*tau+fire*tau+twist*PI+free*PI),1);
        glow(c,...p,96,gold,0.37);
        if(t>=61)line(c,[p,[d*46,68]],rgba(gold,0.74*gate(t,61,64,71,75)),3);
      }
      seam(c,X,Y,t,[18,34,56]);dim(c,X,Y,1-rise(t,0,1)+rise(t,74,76));
    },()=>{for(const el of pieces)el.style.visibility='';});
    return job.stop;
  }


  // Each star has a physical place in the final figure. The first three
  // crews have medals because the watch log begins with the fourth.
  function starAtlas({vector,place}){
    const keys=history.map((id,i)=>i<3?null:vector(root.SentaiKeys.renderKey(id,'after'),-120,-132,240,545));
    const points=history.map((_,i)=>{
      if(i<8)return polar(0,-253,i*PI/4,67);
      if(i<16)return [0,-152+(i-8)*55];
      if(i<22)return [(i-18.5)*63+(i<19?-24:24),-97];
      return polar(0,12,0.13+PI*0.92*(i-22)/11,279);
    });
    return (b,c,t)=>{
      const group=rise(t,31,38),scatter=rise(t,42,49);
      let prev;
      history.forEach((name,i)=>{
        const u=t-i*0.76-5.5,enter=rise(u,0,0.66),settle=rise(u,0.97,1.63);
        const angle=i*tau/34-PI/2+0.36*scatter;
        const ringAt=polar(0,0,angle,406);
        const focal=[0,-76];
        const p=mix(mix(curve([-530,-254],[-377,-67],focal,enter),ringAt,settle),points[i],group*(1-scatter));
        const fly=1+0.73*scatter;
        const [x,y]=p.map(z=>z*fly);
        const q=enter*(1-scatter),s=0.201+0.46*(1-settle)*enter-0.092*group;
        if(keys[i])place(keys[i],x,y,s,(-1+enter)*1.6+settle*(angle-PI/2)*(1-group),q);
        if(q){
          const col=colors[i%5];
          glow(b,x,y,182*s,col,0.53*q);
          if(!keys[i])veil(c,q,()=>{
            disc(c,x,y,111*s,rust);ring(c,x,y,104*s,gold,9*s);
            label(c,x,y+21*s,name,68*s,ivory);
          });
          if(prev&&![8,16,22].includes(i))line(b,[prev,[x,y]],rgba(gold,group*q),3);
          prev=[x,y];
          if(u<1.63)veil(c,gate(u,0.38,0.55,1.01,1.14),()=>{
            label(c,0,302,String(i+1).padStart(2,'0')+'   /   35',32,ivory);
          });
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
      atlas(b,c,min(t,49));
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
