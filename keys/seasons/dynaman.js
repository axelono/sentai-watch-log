// Dynaman — The Impossible Atom. Five inventors, one moving experiment.
(function(root){
  'use strict';
  const {themes,lerp,mix:tint}=root.SentaiKeyTurnKit;
  const {theatre,space,soft,pose,box,ring,line,poly,path,disc,glow,fade,label,rgba,frac,curve,
    ribbon,noise,rise,gate,phase,polar,mix,tau,cloud}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,min,max,abs,sqrt,hypot,atan2}=Math;
  const team=['#ff4333','#bbcee9','#369dff','#ffd52e','#ff65b1'];
  const navy='#061021',brass='#ffb431',ice='#9deaff',white='#fff8da',ember='#ff591e',jade='#46ebcc';
  const sides=[-1,1],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const projects = ['HYDROGEN ENGINE', 'DEEP SPACE RADIO', 'ARTIFICIAL GILLS', 'HARVEST ROBOT', 'ANIMAL TRANSLATOR'];
  function plate(c, x, y, w, h, colour = '#546277') {
    c.fillStyle = '#090f1e'; c.fillRect(x - 1, y - 1, w + 2, h + 2);
    c.fillStyle = colour; c.fillRect(x, y, w, h);
    c.fillStyle = '#ffffff59'; c.fillRect(x, y, w, 0.1 * h);
    c.fillStyle = '#00000066'; c.fillRect(x, y + 0.76 * h, w, h * 0.24);
  }
  // Five working bench models, reused as the fault-correction readouts.
  function model(c, i, t) {
    const colour = team[i], wave = Math.sin(t * 6);
    c.save();
    if (i === 0) {
      for (let k = -1; k <= 1; k++) {
        const x = k * 43, y = 17 * Math.sin(t * 8 + k * 2);
        plate(c, x - 19, -49, 38, 85);
        plate(c, x - 15, -44, 30, 72, navy);
        glow(c, x, -32, 26, '#fe6924', (1 - y / 17) / 2);
        line(c, [[x, y], [x + Math.cos(t * 8) * 12, 42]], ice, 5);
        plate(c, x - 14, y - 11, 28, 16, '#acb9ba');
        disc(c, x, 42, 9, brass);
      }
    } else if (i === 1) {
      for (let j = 0; j < 45; j++) disc(c, noise(j) * 170 - 85, noise(j + 41) * 85 - 60, 0.8, ice);
      line(c, [[-24, 50], [0, 6], [24, 50]], colour, 6);
      c.rotate(0.46 + 0.28 * Math.sin(t * 2));
      c.fillStyle = '#768faa'; c.beginPath(); c.arc(0, -33, 51, 0, Math.PI); c.fill();
      line(c, [[-50, -33], [0, -55], [50, -33]], ice, 2);
      for (let j = 0; j < 6; j++) line(c, [[-49 + 19 * j, -33], [0, 17]], navy, 1);
      glow(c, 0, -55, 14 + 6 * wave, brass);
    } else if (i === 2) {
      for (let j = 0; j < 46; j++) {
        const y = ((noise(j) + 40 - t * 0.42) % 1) * 112 - 56;
        disc(c, 158 * noise(j + 41) - 79, y, 1 + noise(j) * 3, '#73caff92');
      }
      for (const side of sides) for (let j = 0; j < 9; j++) {
        const y = j * 10 - 43;
        line(c, [[0, y + 10], [side * 33, y], [side * (54 + wave * 8), y - 9]], j % 2 ? ice : colour, 4);
      }
      plate(c, -7, -49, 14, 107, '#a3aaba');
    } else if (i === 3) {
      for (let k = -4; k <= 4; k++) {
        const x = k * 19;
        line(c, [[x, 55], [x, 26], [x - 7, 19]], '#83cd76', 2);
        disc(c, x, 23, 5, '#ed6345');
      }
      const x = 55 * Math.sin(t * 2), y = -4 + wave * 19;
      line(c, [[-65, 10], [-27, -47], [x, y]], '#70899c', 13);
      disc(c, -27, -47, 9, colour);
      for (const side of sides) line(c, [[x, y], [x + side * 9, y + 12], [x + side * 5, y + 21]], colour, 3);
    } else {
      // Birdsong into an audio transducer.
      c.fillStyle = colour; c.beginPath();
      c.moveTo(-82, 9); c.quadraticCurveTo(-25, 28, -29, -20); c.lineTo(-43, -14); c.fill();
      disc(c, -31, -14, 13, colour); disc(c, -26, -17, 3, navy);
      line(c, [[-19, -14], [-9, -12 + wave * 3]], brass, 4);
      line(c, [[-80, 26], [-7, 26]], ice, 2);
      for (let j = 0; j < 21; j++) {
        const a = 4 + 26 * Math.sin(j * 0.43 + t * 7) ** 2;
        line(c, [[3 + j * 4, -a], [3 + j * 4, a]], j % 2 ? ice : colour, 2);
      }
    }
    c.restore();
  }

  function jet(c, x, y, size, age, colour, i) {
    if (age <= 0 || age >= 2.5) return;
    const strength = gate(age, 0, 0.18, 0.93, 2.5);
    c.save();
    c.translate(x, y); c.scale(size, size);
    c.globalAlpha *= strength;
    const height = (1 - Math.exp(-5 * age)) * (i === 2 ? 0.74 : 0.51 + 0.09 * (i % 2));
    for (let k = 0; k < 42; k++) {
      const u = (noise(k * 31 + i) + age * (0.82 + noise(k))) % 1;
      const dx = (noise(k + 17) - 0.5) * 0.15 * u + 0.026 * (i - 2) * u;
      const dy = -height * u * (0.68 + noise(k + 45) * 0.32);
      glow(c, dx, dy, 0.105 - u * 0.042, colour, 0.92 * (1 - u * 0.55));
      if (u < 0.55) glow(c, dx, dy, 0.053, '#fff0a6', (0.55 - u) * 1.45);
    }
    for (let k = 0; k < 54; k++) {
      const u = (age * 0.83 + noise(k + 74)) % 1;
      const dx = u * (noise(k + 15) - 0.5) * 0.31;
      const dy = -height * u * (1.62 - u * 0.55) * (0.64 + noise(k + 27) * 0.52);
      line(c, [[dx, dy],[dx * 0.96, dy * 0.96]], k % 3 ? colour : '#fff6cc', 0.0027);
    }
    c.restore();
  }


  function veil(c,q,draw){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);draw();c.restore();
  }
  function dim(c,X,Y,q){veil(c,q,()=>box(c,-X,-Y,2*X,2*Y,navy));}
  function glint(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,2.4*r,col,0.73);
    poly(c,seq(8,i=>polar(x,y,i*PI/4,r*(i%2?0.11:i%4?1:0.72))),white);
  }
  function bead(c,x,y,r,col){
    if(r<=0)return;
    const g=c.createRadialGradient(x-r*0.38,y-r*0.44,r*0.06,x,y,r);
    g.addColorStop(0,white);g.addColorStop(0.29,tint(col,white,0.36));
    g.addColorStop(0.56,col);g.addColorStop(0.92,tint(col,navy,0.77));g.addColorStop(1,col);
    disc(c,x,y,r,g);disc(c,x-0.38*r,y-0.45*r,r*0.14,white);
  }
  // The same projected point drives the light, its wake, the workbench
  // connection and the two foot frames. At full lock this reproduces the
  // key's three engraved ellipses (50 x 16, rotated by 0, 60, 120 degrees).
  function orbit(i,a,t,r,lock,roll){
    const angle=roll+lerp(i*PI/5+0.48*sin(0.89*t+i),[0,1,2,1,2][i]*PI/3,lock);
    const tilt=lerp(0.41+0.32*cos(t*0.81+i*1.46),0.32,lock);
    const x=r*cos(a),y=r*sin(a)*tilt,z=sin(a)*sqrt(1-tilt*tilt);
    const k=1/(1-0.21*z*(1-lock));
    return [k*(x*cos(angle)-y*sin(angle)),k*(y*cos(angle)+x*sin(angle)),z,k];
  }
  function nucleus(c,r,t,power){
    soft.bloom(c,0,0,2.6*r,ember,0.63);
    const core=seq(31,i=>{
      const h=i/15-1,u=sqrt(1-h*h),a=t*1.82+i*2.39996;
      const x=u*cos(a),y=h*cos(t)-u*sin(a)*sin(t),z=h*sin(t)+u*sin(a)*cos(t);
      return {x,y,z,i};
    });
    core.sort((a,b)=>a.z-b.z);
    for(const {x,y,z,i} of core){
      const col=i%2?ember:'#468dce';
      bead(c,x*r,y*r,(0.35+z*0.07)*r,tint(col,brass,power*0.72));
    }
    glow(c,0,0,2.6*r,brass,0.65*power);
  }
  function atom(back,front,x,y,r,t,{lock=0,roll=0,power=0,awake=5,core=1,alpha=1}={}){
    const points=[];
    if(r<=0.01||alpha<=0)return points;
    const layers=back===front?[back]:[back,front];
    for(const c of layers){pose(c,x,y);c.globalAlpha*=alpha;}
    const tracks=team.map((colour,i)=>{
      const on=rise(awake,i,i+1);
      const col=tint(colour,'#ffa651',lock*0.96);
      const at=a=>orbit(i,a,t,r,lock,roll);
      // Opposite beads on shared paths stay half a revolution apart.
      const angle=t*(2.24+[0,1,2,1,2][i]*0.29)+[0,0.81,1.76,0.81+PI,1.76+PI][i];
      const p=at(angle);
      points.push([x+p[0],y+p[1]]);
      return {i,on,col,at,angle,p};
    });
    for(const d of sides){
      const c=d<0?back:front;
      if(d>0&&core)nucleus(front,r*0.178*core,t,power);
      for(const {i,on,col,at,angle,p} of tracks){
        const strength=0.16+0.84*on;
        const path=seq(53,j=>at(d*PI*j/52));
        const w=max(0.86,r*(0.008+0.013*lock));
        line(c,path,rgba(col,0.16*strength),w*5.2);
        line(c,path,rgba(col,(d<0?0.64:0.96)*strength),w*1.62);
        line(c,path,rgba(white,0.66*strength),w*0.39);
        if(!on)continue;
        for(let j=0;j<16;j++){
          const q=frac(t*0.39+noise(j+41*i));
          const [sx,sy]=at(d*q*PI);
          disc(c,sx,sy,w*(0.43+noise(j)),rgba(white,0.74*on));
        }
        if(p[2]*d<0||(p[2]===0&&d<0))continue;
        const tail=seq(26,j=>at(angle-0.035*(25-j)).slice(0,2));
        const size=r*0.063*p[3]*on;
        ribbon(c,tail,0.74*size,col,0.95);
        soft.bloom(c,p[0],p[1],size*3.8,col,0.88);
        bead(c,p[0],p[1],size,col);
        glint(c,p[0]-size*0.22,p[1]-size*0.39,0.65*size,white);
      }
    }
    for(const c of layers)c.restore();
    return points;
  }
  function flare(c,x,y,u,r,col){
    if(u<=0||u>=1)return;
    const q=1-(1-u)**3;
    veil(c,1-u,()=>{
      ring(c,x,y,q*r,col,7);ring(c,x,y,q*q*r,white,2);
      for(let i=0;i<97;i++){
        const a=i*2.4,d=r*(noise(i)+0.36);
        const p=v=>[x+d*v*cos(a),y+d*v*sin(a)+u*u*r*0.6];
        line(c,[p(q*0.82),p(q)],i%3?col:white,1+noise(71+i)*4);
      }
    });
  }
  function burst(c,x,y,u,size,col,ground=false){
    if(u<=0||u>=1)return;
    pose(c,x,y,size);
    const f=1-Math.exp(-7*u);
    for(let i=0;i<45;i++){
      const a=i*2.4,r=noise(i+41)*f;
      const xx=cos(a)*r,yy=(ground?-abs(sin(a)):sin(a))*r-u*(0.52+noise(i));
      const h=(0.12+noise(i+78)*0.41)*f;
      const cool=rise(u,0.12,0.63+noise(i)*0.23);
      const body=tint(i%2?col:brass,'#383346',cool);
      veil(c,1-rise(u,0.5,1),()=>{
        disc(c,xx,yy,h,fade(c,xx,yy-h,xx,yy+h,tint(white,'#817281',cool),body,tint(body,navy,0.6)));
        glow(c,xx,yy,h*1.7,ember,(1-cool)*0.66);
      });
    }
    c.restore();
    if(u<0.7)flare(c,x,y,u/0.7,size*1.48,col);
  }
  function beam(c,a,b,w,col,t){
    if(w<0.1)return;
    const d=hypot(b[0]-a[0],b[1]-a[1]);
    pose(c,a[0],a[1],1,atan2(b[1]-a[1],b[0]-a[0]));
    box(c,0,-3*w,d,6*w,fade(c,0,-3*w,0,3*w,rgba(col,0),col,rgba(col,0)));
    line(c,[[0,0],[d,0]],white,0.43*w);
    for(let i=0;i<9;i++){
      const x=d*frac(i/9+t*0.81);
      line(c,[[x,-w],[x,w]],white,1.7);
    }
    c.restore();
  }
  function dust(c,X,Y,t,speed,col=brass){
    for(let j=0;j<185;j++){
      const f=frac(t*(0.1+noise(j+31)*0.21)+noise(j));
      const a=j*2.4+0.07*t;
      const r=hypot(X,Y)*f;
      line(c,[polar(0,0,a,r),polar(0,0,a,r+(4+speed*84)*f)],rgba(j%2?col:ice,f*0.71),1+noise(j+133)*2);
    }
  }
  function dial(c,x,y,r,t,lit){
    pose(c,x,y,r/360,t*0.21);
    for(let i=0;i<48;i++){
      pose(c,0,0,1,i*tau/48);
      const active=rise(lit,i/48,(i+1)/48);
      const col=tint('#425267',i%4?ice:brass,active);
      box(c,-20,304,40,53,fade(c,0,304,0,360,navy,col,navy));
      box(c,-13,314,26,7,col);line(c,[[0,359],[0,i%4?369:393]],col,4);
      if(i%4===0)disc(c,0,334,7,navy);
      c.restore();
    }
    for(const radius of [285,293,359,375])ring(c,0,0,radius,brass,2);
    c.restore();
  }
  function cell(c,x,y,s,i,t,charged){
    pose(c,x,y,s);
    const col=team[i];
    const outline='M-119 -88 H119 L144 -63 V77 L115 106 H-115 L-144 77 V-63Z';
    path(c,outline,fade(c,0,-88,0,106,'#e7dcb8','#6a808d',navy),navy,6);
    box(c,-123,-66,246,144,navy);box(c,-121,-64,242,139,'#0a293c');
    for(let j=-5;j<=5;j++)line(c,[[21*j,-64],[21*j,72]],'#489bbb44',1);
    model(c,i,t);
    for(let j=0;j<13;j++)box(c,-103+16*j,85,11,9,j<charged*13?col:navy);
    disc(c,111,-77,7,col);glow(c,111,-77,29,col);
    c.restore();
  }
  function lab(c,X,Y,t,power){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#110e21','#203553',navy,'#0d1021'));
    const R=hypot(X,Y);
    for(let i=0;i<24;i++){
      pose(c,0,0,1,i*PI/12);
      const h=383+18*sin(t+i);
      poly(c,[[-39,h],[-96,R],[96,R],[39,h]],fade(c,0,h,0,R,navy,'#38455d',navy),navy,4);
      for(let j=0;j<11;j++){
        const y=h+77*j;
        plate(c,-43,y,86,29);
        box(c,-29,y+8,58,6,j/11<power?ice:navy);
      }
      c.restore();
    }
    dial(c,0,0,362,t,power);
    soft.shafts(c,0,0,{angle:t*0.26,spread:tau,length:R,n:16,col:ice,a:power*0.47,t});
  }


  // The roof of the inventor's workshop is also the launch table.
  // Its radial seams open as the attack comes up from below.
  const eye=(a,r,h,y)=>space.aim([r*sin(a),h,-r*cos(a)],[0,y,0],0,{f:650,near:19});
  const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  // The lamp is mounted on a camera-facing mast. Target its drawn tip,
  // including the depth scale at the base, even on high-angle shots.
  function antenna(P,i,gap){
    const p=P.proj(radial(i*tau/5,693+gap*89,0));
    if(!p||p[2]<238)return null;
    const s=P.f/p[2];
    return {p,s,lamp:[p[0],p[1]-356*s]};
  }
  function hill(c,X,Y,P,t,gap,lit){
    const h=P.horizon;
    box(c,-X,-Y,2*X,2*Y,fade(c,0,h-961,0,h+91,navy,'#1f5076','#ec835b','#ffde83'));
    const sun=space.farPoint(P,0.23,0.36);
    if(sun){
      glow(c,sun[0],sun[1],411,brass);
      disc(c,sun[0],sun[1],105,white);
    }
    for(let j=0;j<31;j++){
      const v=space.farPoint(P,j*tau/31+0.008*t,0.16*noise(j)+0.12);
      if(v&&abs(v[0])<X+318)cloud(c,v[0],v[1],0.61+noise(j+17),'#fcc794','#824b5d');
    }
    for(let i=0;i<3;i++){
      const pts=seq(130,j=>{
        const x=X*(j/64-1),a=P.yaw+Math.atan(x/650)+i*0.65;
        return [x,h+54*i-abs(92*sin(a*4.3)+62*cos(a*13)+43*cos(a*22)+11*sin(a*137))];
      });
      poly(c,[...pts,[X,Y],[-X,Y]],['#81546b','#413d64','#1f3546'][i]);
      line(c,pts,'#ffb29077',3);
    }
    // Roads and concentric service tracks ground the laboratory on the hill.
    if(P.pos[1]>0){
      for(let i=0;i<40;i++){
        const a=i*tau/40,b=(i+1)*tau/40;
        space.face(c,P,[radial(a,40,0),radial(b,40,0),radial(b,949,0),radial(a,949,0)],
          i%2?'#202f38':'#253540');
        if(i%8===0){
          space.face(c,P,[radial(a-0.09,460,1),radial(a+0.09,460,1),
            radial(a+0.09,909,1),radial(a-0.09,909,1)],'#485061',navy,3);
          space.seg(c,P,radial(a,527,2),radial(a,907,2),brass,2);
        }
      }
      for(const r of [614,629,824,843,902])space.ringOn(c,P,0,0,r,'#607184',2,1);
    }
    const draw=[];
    for(let i=0;i<45;i++){
      const a=i*tau/45,r=971+714*noise(i);
      const p=P.proj(radial(a,r,0));
      if(!p||p[2]<281||abs(p[0])>X+318)continue;
      const s=P.f/p[2];
      draw.push({d:p[2],draw:()=>{
        pose(c,p[0],p[1],s);
        for(let j=0;j<15;j++){
          const x=(noise(i*73+j)-0.5)*443,h=45+181*noise(i*29+j);
          const y=noise(i+j)*75;
          poly(c,[[x-38,y],[x,-h],[x+39,y]],j%2?'#0d2430':'#182f35');
          line(c,[[x,-h],[x+39,y]],'#65a38266',2);
        }
        c.restore();
      }});
    }
    // Sector walls are painter-sorted along with the outer towers.
    for(let i=0;i<36;i++){
      const a=tau*i/36,b=tau*(i+1)/36;
      const lo=161+gap*184,hi=539+gap*184;
      const v=(angle,r,y)=>radial(angle,r,y);
      const d=space.depthKey(P,v((a+b)/2,hi,80));
      draw.push({d,draw:()=>{
        for(const [y,h,col] of [[0,66,'#3f4854'],[66,112,navy],[112,139,'#d8c9ae']]){
          space.face(c,P,[v(a,hi,y),v(b,hi,y),v(b,hi,h),v(a,hi,h)],col,navy,2);
        }
        for(let j=0;j<3;j++){
          const m=lerp(a,b,j/3);
          space.seg(c,P,v(m,hi,86),v(m+0.041,hi,86),i%5?ice:brass,max(1,11*P.f/d));
        }
        space.face(c,P,[v(a,hi,139),v(b,hi,139),v(b,lo,139),v(a,lo,139)],i%2?'#596c7a':'#415468',navy,2);
        space.seg(c,P,v(a,lo,141),v(a,hi,141),i%3?navy:brass,4);
        space.seg(c,P,v(a,lo,143),v(b,lo,143),ice,4);
      }});
    }
    for(let i=0;i<5;i++){
      const mast=antenna(P,i,gap);
      if(!mast)continue;
      const {p,s}=mast;
      draw.push({d:p[2],draw:()=>{
        pose(c,p[0],p[1],s);
        pose(c,0,0);c.scale(1,0.28);
        disc(c,0,0,99,navy);ring(c,0,0,88,'#a2998a',7);
        c.restore();
        plate(c,-72,-32,144,36);
        for(const d of sides)line(c,[[d*56,0],[d*9,-341]],'#86a0a7',9);
        for(let j=0;j<10;j++){
          const w=55-j*4.4;
          line(c,[[-w,-j*33],[w,-j*33-33],[w,-j*33]],'#c68c54',5);
        }
        plate(c,-39,-329,78,49);
        bead(c,0,-356,27,team[i]);glow(c,0,-356,98,team[i],lit);
        c.restore();
      }});
    }
    space.paint(draw);
    if(P.pos[1]>142){
      space.face(c,P,seq(60,j=>radial(j*tau/60,161+gap*183,140)),navy);
      for(let j=0;j<6;j++)space.ringOn(c,P,0,0,155+gap*184-j*19,j%2?ember:ice,3,140);
    }
  }
  function iris(c,X,Y,t,times){
    for(const at of times){
      const q=rise(abs(t-at),0,0.65);
      if(q>=1)continue;
      const R=hypot(X,Y)+40;
      for(let j=0;j<12;j++){
        pose(c,0,0,1,j*PI/6+q*0.78);
        const r=R*q-5;
        poly(c,[[r,-0.29*r],[R,-0.29*R],[R,0.29*R],[r,0.29*r]],
          fade(c,0,-0.25*R,0,0.25*R,navy,'#293f52',navy),navy,3);
        line(c,[[r,-0.27*r],[r,0.27*r]],brass,4);
        c.restore();
      }
    }
  }
  function starburst(c,x,y,r,t,q){
    if(!q)return;
    pose(c,x,y,1,t);c.globalAlpha*=q;
    const edge=f=>seq(24,i=>polar(0,0,i*tau/24,f*r*(i%2?0.71:1)));
    const a=edge(1),b=edge(0.73);
    poly(c,a,fade(c,-r,-r,r,r,'#f8633c','#931b29','#480f20','#b62226'),navy,12);
    for(let j=0;j<12;j++){
      const i=j*2;
      poly(c,[a[i],a[i+1],b[i+1],b[i]],'#a02226',navy,2);
      poly(c,[a[i],a[(i+23)%24],b[(i+23)%24],b[i]],'#fc663b',navy,2);
      disc(c,...b[i],5,brass);
    }
    line(c,[...a,a[0]],brass,4);
    line(c,[...b,b[0]],'#ffb178',3);
    ring(c,0,0,r*0.49,'#821c2c',8);
    ring(c,0,0,r*0.47,brass,2);
    disc(c,0,0,r*0.46,fade(c,0,-r*0.4,0,r*0.4,'#431a29','#210e23'));
    c.restore();
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('dynaman','after'),-120,-116,240,545);
    const from=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*116/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const enter=rise(t,0,1.4),turn=rise(t,39,42),end=rise(t,44,46);
      const pull=rise(t,1.9,5.2),focus=gate(t,3.3,6,33,38);
      const loc=mix(from,mix([156*turn,-144*(1-turn)],[-X+101,-Y+109],focus),enter);
      const scale=lerp(rect.width/240/k,1.17-0.77*focus,enter);
      place(key,...loc,scale,turn*PI/2,1-end,0.16*sin(turn*PI));
      b.globalAlpha=enter;
      if(t<24){
        const charge=rise(t,6,22);
        lab(b,X,Y,t,charge);
        const p=mix(loc,[0,-128],pull);
        const r=lerp(50*scale,237+39*charge,pull);
        const live=(t-7.6)/2.52;
        const points=atom(b,c,...p,r,t,{awake:lerp(5,live,rise(t,2.5,5)),lock:1-pull,power:charge,
          alpha:enter,roll:0.38*sin(t*0.49)*pull});
        for(let i=0;i<5;i++){
          const u=t-5.3-i*2.52;
          if(u<0)continue;
          const j=gate(u,0,0.64,2.62,3.28);
          const x=lerp((i-2)*177,0,j),y=lerp(374,234,j);
          const s=(0.53+0.81*j)*rise(u,0,0.54);
          const v=rise(u,1.1,3.3),src=[x,y-63*s];
          if(v>0&&v<1){
            const trail=seq(24,n=>curve(src,[x+243*cos(i),-221],points[i],max(0,v-n*0.016)));
            ribbon(c,trail.reverse(),17,team[i],1);glint(c,...trail[trail.length-1],26,team[i]);
          }
          cell(b,x,y,s,i,t,v);
          if(j>0)veil(c,j,()=>label(c,0,435,projects[i],28,team[i]));
          flare(c,...points[i],phase(u,3.1,4.1),121,team[i]);
        }
        dust(b,X,Y,t,0.14);
      }else if(t<34){
        const u=t-24,v=rise(u,0,10);
        const P=eye(-1.16+u*0.59,1327-485*v,246+861*v,385);
        const gap=rise(u,6.5,10);
        hill(b,X,Y,P,t,gap,1);
        const p=P.proj([0,468,0]);
        const a=atom(b,c,p[0],p[1],min(330,451*P.f/p[2]),t,{power:v});
        for(let j=0;j<5;j++){
          const mast=antenna(P,j,gap);
          if(mast)beam(b,mast.lamp,a[j],gate(u,0.35,2.8,6.4,8.6)*6,team[j],t);
        }
        if(u>6.5)for(const d of sides){
          const p=P.proj([d*316,156,0]);
          if(p)burst(c,p[0],p[1],phase(u,7+d*0.54,9.9+d*0.54),149,ember,true);
        }
      }else{
        lab(b,X,Y,t,1);
        const seat=rise(t,35,39),x=loc[0]*seat,y=loc[1]*seat;
        const r=lerp(376,50*scale,seat);
        const spin=turn*PI/2;
        starburst(b,0,0,438,spin+0.7*(1-seat),rise(t,34,35));
        const ends=atom(b,c,x,y,r,t,{power:1,lock:seat,roll:spin});
        for(let j=0;j<5;j++){
          const p=polar(0,0,j*tau/5+spin,338);
          beam(b,p,ends[j],gate(t,37,39,41,43)*7,team[j],t);
        }
        flare(c,x,y,phase(t,41.5,44.3),498,brass);
        for(const d of sides)burst(b,d*266,279,phase(t,42,45.5),174,ember,true);
        dust(c,X,Y,t,turn);
      }
      iris(c,X,Y,t,[24,34]);dim(c,X,Y,end);
    }).finished;
  }


  // Crop the two original SVG cages separately. Each still fits its own
  // 80-unit window when the pair are brought back to their installed pitch.
  function feet({vector,place},particles){
    const rails=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([4],{cradle:false}),-40,-16,80,32);
      g.firstElementChild.setAttribute('viewBox',(160+40*d)+' 505 80 32');
      g.firstElementChild.setAttribute('overflow','hidden');
      if(d===-1&&particles)sampleRails(g,particles);
      return g;
    });
    return (d,x,y,z,a,q)=>place(rails[(d+1)/2],x,y,z,a,q);
  }
  function recorder(c,t,amp){
    pose(c,0,302,1);
    plate(c,-391,-104,782,214);
    box(c,-368,-88,736,176,'#072022');
    for(let i=-18;i<=18;i++)box(c,i*20,-88,1,176,'#23524a');
    for(let j=-4;j<=4;j++)box(c,-368,j*20,736,1,'#23524a');
    const trace=seq(248,i=>{
      const v=t-(247-i)/68;
      const a=rise(v,1.3,4.9);
      const y=(5+a*64)*(sin(38*v)*cos(v*13)+0.15*sin(v*69));
      return [i*2.63-365,y];
    });
    line(c,trace,jade,4);
    const tip=trace[trace.length-1];
    line(c,[[355,-62],tip],navy,26);line(c,[[355,-62],tip],brass,14);
    bead(c,355,-62,20,brass);glint(c,...tip,17+amp*25,white);
    c.restore();
  }
  function splitFloor(c,X,Y,t){
    const breakAt=rise(t,3.8,5.6),gap=rise(t,5.1,9.2);
    for(const d of sides){
      const edge=seq(64,i=>{
        const y=(i/32-1)*(Y+96);
        const x=(noise(i)*86-43)+d*(gap*(X+160)+breakAt*14)*rise(i/63+breakAt,0.88,1.11);
        return [x,y];
      });
      if(gap>=1)continue;
      poly(c,[...edge,[d*(X+224),Y+96],[d*(X+224),-Y-96]],'#182639');
      c.save();c.clip();
      const x=d*(gap*(X+160)+breakAt*14);
      for(let j=-5;j<=5;j++){
        plate(c,x+(d<0?-X-60:0),j*273+131,X+60,266,'#344254');
        for(let i=0;i<8;i++)line(c,[[x+d*94,j*273+161+i*23],[x+d*269,j*273+161+i*23]],navy,12);
      }
      dial(c,x,-96,387,t,1-breakAt);
      c.restore();
      veil(c,breakAt,()=>{
        line(c,edge,rgba(ember,0.4),27);line(c,edge,brass,9);line(c,edge,white,3);
      });
    }
  }

  // Descend along a fault in the rock. Each band is built from matching
  // angular samples so that the light wells stay still in the moving strata.
  function fault(c,X,Y,t,heat){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#140d25','#460f31','#ca3922'));
    const angle=t*0.26+0.07*sin(t);
    const P=eye(angle,524,146*cos(t*0.44),0);
    const rocks=[];
    for(let i=0;i<38;i++){
      const a=i*tau/38,b=(i+1)*tau/38;
      const distance=j=>946+211*noise(j%38);
      const d=space.depthKey(P,radial((a+b)/2,distance(i),0));
      if(d<55||P.view(radial((a+b)/2,distance(i),0))[2]<-120)continue;
      const seam=i%5===0;
      rocks.push({d,draw:()=>{
        const v=(k,y)=>radial(k?b:a,distance(i+k),y);
        space.face(c,P,[v(0,-5400),v(1,-5400),v(1,5400),v(0,5400)],seam?'#9b2933':'#281627');
        for(let j=0;j<18;j++){
          const y=485*(j-9+frac(t*0.54));
          const h=93*cos(a*6);
          const bright=0.19+0.45*noise(i+3);
          const col=tint('#231931','#914151',bright);
          space.face(c,P,[v(0,y+h),v(1,y+h+74),v(1,y+h+476),v(0,y+h+414)],seam?'#562237':col,navy,2);
          space.seg(c,P,v(0,y+h),v(1,y+h+74),seam?brass:'#bb5452',3);
        }
        if(seam)space.seg(c,P,v(0,-5400),v(0,5400),ember,9);
      }});
    }
    space.paint(rocks);
    glow(c,0,311,900,ember,0.43+heat*0.4);
    glow(c,0,-96,652,navy,0.8);
    // Passing lava vents illuminate only the nearby faces of the shaft.
    for(let j=0;j<16;j++){
      const v=frac(j*0.618+t*0.42);
      const p=P.proj(radial(j*tau/16,843,2632*(v-0.5)));
      if(!p||p[2]<162)continue;
      const z=min(1.6,650/p[2]);
      const x=p[0],y=p[1];
      glow(c,x,y,z*221,ember,0.67);
      for(let k=0;k<7;k++){
        const a=noise(j+k*41)*tau,w=z*noise(k+1)*107;
        line(c,[polar(x,y,a,w),polar(x,y,a,w*0.45)],k%3?brass:ember,z*3);
      }
    }
    for(let j=0;j<154;j++){
      const u=frac(t*(0.11+0.34*noise(j))+noise(61+j));
      const x=X*(2*noise(j+125)-1)+61*sin(j+t*3),y=Y*(1-2*u);
      const s=1+noise(j+89)*4;
      line(c,[[x,y],[x+2,y+s*4]],j%4?brass:ember,s);
    }
  }

  // The drill is a stack of interlocking, counter-rotating shell sections.
  // The racks of teeth accelerate, then leave along their own trajectories.
  function drill(c,x,y,t,loss,charge,extent){
    pose(c,x,y,1);
    const steel=['#43344e','#998da0','#352340','#1b1428','#7f4869','#262137'];
    const count=Math.ceil(extent/82)+4;
    for(let i=count;i>=0;i--){
      const delay=min(0.316,0.026*i);
      const u=phase(loss,delay,0.68+delay);
      if(u>=1)continue;
      const w=i<4?28+i*32:147+22*cos(i*0.94);
      const d=i%2?1:-1;
      const sway=35*sin(t*1.94-i*0.45)*i/12;
      const xx=sway+d*(560+336*noise(i))*u;
      const yy=i*82-452*u+938*u*u;
      pose(c,xx,yy,1,d*(0.055*sin(t+i)+4*u));
      c.globalAlpha*=1-rise(u,0.6,1);
      const z=i===0?0:i<4?w-32:w-17;
      const v=i?0:-58;
      const band=(f,g,h,col)=>box(c,-f,g,f*2,h,fade(c,-f,g,f,g,...col));
      band(w*0.82,53,56,steel);
      band(w*0.84,74,10,[ember,white,brass,ember]);
      poly(c,[[-w,68],[-z,v],[z,v],[w,68]],fade(c,-w,0,w,0,...steel),navy,5);
      // The helical highlight vanishes around the back of each segment.
      for(let j=0;j<12;j++){
        const a=frac(j/12+t*0.59*d+i*0.061)*tau-PI;
        if(abs(a)>1.55)continue;
        const m=sin(a),n=sin(a+0.23);
        const col=i<4?brass:'#e9ada5';
        poly(c,[[m*z,v+3],[n*z,v+5],[n*w,46],[m*w,66]],tint('#2a203b',col,0.91*cos(a)),navy,2);
        if(i>3)disc(c,(m+n)*w/2,33,6,charge>0.5?jade:ember);
      }
      band(w,57,11,steel);
      line(c,[[-w,57],[w,57]],i===3?white:brass,3);
      if(i===0){
        poly(c,[[0,-58],[-w,57],[0,44],[w,57]],fade(c,-w,0,w,0,'#631634',white,'#89406b'),navy,3);
        line(c,[[0,-58],[0,44]],brass,3);
      }
      c.restore();
    }
    if(!loss)glint(c,0,-54,12+48*charge,ember);
    c.restore();
  }


  // The current runs between the two open metal frames. When they are
  // pulled apart each half carries a nucleus, with the drill between them.
  function induction(c,x,y,t,power,d){
    if(power<=0)return;
    pose(c,x,y,d);
    for(let i=0;i<6;i++){
      const v=frac(t*0.66+i/6);
      const a=PI*(v-0.5);
      const pts=seq(35,j=>{
        const b=tau*j/34;
        return [57*cos(b)*cos(a)+25*sin(b),105*sin(b)+24*sin(a)];
      });
      line(c,pts,rgba(d===1?ice:brass,power*sin(v*PI)),6);
    }
    c.restore();
  }
  const flightMs=49000;
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,rail=feet(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const start=rise(t,0,1.14);
      const grab=rise(t,15.4,19.1),breakUp=rise(t,19.1,23.7);
      const split=gate(t,19,24,34,37.7),slam=rise(t,34,37.7);
      const release=rise(t,40,46),lift=rise(t,46,49);
      const loss=phase(t,36.7,41.7);
      // As the plates part the same cavern continues moving underneath.
      if(t>=3.8)fault(b,X,Y,t,split);
      else box(b,-X,-Y,2*X,2*Y,navy);
      if(t<9.2)splitFloor(b,X,Y,t);
      if(t<6.5)veil(c,1-rise(t,4.6,6.5),()=>recorder(c,t,rise(t,2,5)));
      const fall=rise(t,5,10);
      // A matching camera bank and push-in on both canvas planes and the
      // original metal pieces keeps their contact with the electrons exact.
      const bank=0.61*gate(t,9.6,14,16,19)-0.5*gate(t,18,21,24,29)
        +0.29*sin(t*1.31)*gate(t,24,28,34,37);
      const zoom=1+0.44*gate(t,14.4,17.5,19,22)-0.16*gate(t,21,25,32,35);
      pose(b,0,0,zoom,bank);pose(c,0,0,zoom,bank);
      const at=-96-55*rise(t,11,16)+127*breakUp+20*sin(t*1.18)*fall-336*lift;
      const r=lerp(179,336,rise(t,2,9))-101*grab+134*slam-149*release;
      const lock=1-gate(t,1,6,38,42);
      const roll=gate(t,3,9,15,20)*0.72*sin(t*0.8);
      const hit=phase(t,15.6,17.2);
      const tip=lerp(Y+199,at+55,rise(t,9.6,15.6))-169*rise(t,23,31);
      const tremor=17*sin(46*t)*sin(hit*PI)+5*sin(33*t)*split;
      if(t>9.6&&loss<1)drill(b,tremor,tip,t,loss,grab,hypot(X,Y)/zoom-tip);
      const dt=t+1.9*rise(t,7,14)+4.6*rise(t,25,36);
      const half=gate(t,19,22.5,35,37);
      if(half<1)atom(b,c,0,at,r,dt,{lock,roll,power:grab,alpha:1-half});
      if(t>14&&t<23){
        beam(c,[tremor,tip-55],[0,at],11*gate(t,14,15.6,20,23),ember,t);
        flare(c,0,at,hit,256,ember);
      }
      const pulse=gate(t,23.2,28,36.3,37.1);
      const fire=phase(t,36.5,40.1);
      const dock=rise(t,0.6,5),capture=rise(t,7,10);
      for(const d of sides){
        const side=d*(264+52*sin(t*1.39)*pulse);
        const alt=at+d*151*sin(t*1.06)*pulse;
        if(half>0){
          const col=d<0?brass:ice;
          const p=[side*split,alt];
          const ends=atom(b,c,...p,149+34*pulse,dt*d,{roll:t*d*0.46,alpha:half,power:pulse});
          for(let j=0;j<5;j++){
            const q=[tremor+108*d,tip+44+62*j];
            beam(b,ends[j],q,pulse*(3+2.5*cos(t*3+j)),col,t);
            glint(b,...q,19*pulse,col);
          }
          beam(b,p,[tremor,0],pulse*14,col,t);
          const u=phase(t,28+d*1.3,30.5+d*1.3);
          burst(c,121*d,19+d*49,u,127,col);
        }
        const a=dt*2.24+(d<0?PI:0);
        const [ox,oy,z]=orbit(0,a,dt,r,lock,roll);
        const initial=[d*(X+260-(X+157)*dock),-56+139*dock];
        let [x,y]=mix(initial,[ox,at+oy],capture);
        [x,y]=mix([x,y],[side,alt],breakUp);
        [x,y]=mix([x,y],[d*92,at],slam);
        const s=lerp(2.31+capture*(0.7*z-0.59),2.21,breakUp);
        const angle=d*(1-dock)*2.6+capture*(1-breakUp)*0.63*sin(a)+d*PI/2*(breakUp-slam);
        glow(b,x,y,s*76,d<0?brass:ice,0.56);
        induction(c,x,y,t,pulse,d);
        const px=zoom*(x*cos(bank)-y*sin(bank)),py=zoom*(y*cos(bank)+x*sin(bank));
        rail(d,px,py,s*zoom,angle+bank,1);
      }
      if(t>36){
        burst(c,0,-16,fire,284,brass);
        for(let i=1;i<=6;i++){
          const x=sin(i*2.4)*269;
          burst(b,x,i*52-118,phase(t,36.8+i*0.42,39+i*0.5),154+i*9,team[i%5]);
        }
        dust(c,X,Y,t,release);
        soft.shafts(b,0,at,{angle:-t*0.41,spread:tau,length:X+Y,n:22,col:brass,a:release*0.57,t});
        for(const d of sides){
          const x=d*92;
          beam(b,[x,at+22],[x,Y+54],21*rise(t,43,46),ice,t);
          pose(b,x,at+21,1,PI);
          jet(b,0,0,476,t-43.3,brass,2);
          b.restore();
        }
      }
      b.restore();c.restore();
      dim(c,X,Y,1-start+rise(t,47.8,49));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }


  // Sample both sides of the actual SVG outline, including the open middle.
  // The same coordinates are used when the metal cools and returns to SVG.
  function sampleRails(g,particles){
    for(const path of g.querySelectorAll('[data-part-number="4"] > path[fill-rule="evenodd"]')){
      const length=path.getTotalLength();
      for(let l=0;l<length;l+=1.28){
        const p=path.getPointAtLength(l),i=particles.length;
        particles.push({x:p.x-200,y:p.y-521,angle:noise(i)*tau,band:i%5,jitter:noise(i+62)});
      }
    }
  }
  function rebuild(b,c,particles,t,center,scale){
    if(t<9||t>26.1)return;
    const lock=rise(t,15,21);
    for(const {x,y,angle,band,jitter} of particles){
      const u=rise(t,9+jitter*2,13+jitter*2);
      const v=rise(t,17+abs(x)*0.065,19.6+abs(x)*0.065);
      const f=u*(1-v);
      const a=angle+t*(1.64+band*0.17);
      const [dx,dy,z]=orbit(band,a,t,246+108*jitter,lock,0.26*sin(t));
      const xx=lerp(x*scale,dx,f);
      const yy=lerp(center+y*scale,-64+dy,f);
      const colour=team[band],r=lerp(4.6,2+1.41*z,f);
      const ctx=z<0?b:c;
      const q=gate(t,9,10,24.6,26.1);
      const cool=rise(t,22+jitter,25.8);
      ctx.save();ctx.globalAlpha*=q;
      if(!v&&u>0.18){
        const [a1,b1]=orbit(band,a-0.09,t,246+108*jitter,lock,0.26*sin(t));
        line(ctx,[[xx,yy],[xx+(a1-dx)*u,yy+(b1-dy)*u]],rgba(colour,0.71),r);
      }
      if(v>0&&v<1)glow(ctx,xx,yy,22,brass,0.68);
      disc(ctx,xx,yy,r,tint(tint(white,colour,f),ice,cool));
      ctx.restore();
    }
  }
  // Five moving probes take readings, then lock to the two rails in a
  // travelling wave. Each carries the corresponding model from the opening.
  function bench(c,X,Y,t,center,scale,ends){
    const close=gate(t,7,9.7,25.6,27);
    if(!close)return;
    for(const d of sides){
      pose(c,d*lerp(X+268,79*scale,close),center);
      c.scale(d,1);
      plate(c,33,-34,X,68);
      for(let j=0;j<X;j+=29)poly(c,[[42+j,-22],[57+j,-22],[76+j,22],[61+j,22]],j%2?brass:navy);
      path(c,'M0 -48 L22 -74 H54 V74 H22 L0 48 L28 30 V-30 Z',
        fade(c,0,-74,0,74,white,'#3f5977','#152340','#a6bece'),navy,5);
      disc(c,31,0,13,navy);bead(c,31,0,7,jade);
      c.restore();
    }
    for(let i=0;i<5;i++){
      const col=team[i];
      const u=t-12.4-i*1.16;
      const q=gate(u,0,0.8,23.6-1.16*i,25.4-1.16*i);
      if(q<=0)continue;
      const a=(i-2)*0.536+0.16*sin(t*1.5+i)*(1-rise(u,0,2.1));
      const x=429*sin(a),y=-402*cos(a);
      cell(c,x,y,0.58*q,i,t,rise(u,0,2.6));
      const at=[(i-2)*scale*33+(i===2?11:0)*scale,center-13*scale];
      const p=mix(ends[i],at,rise(t,17.4+i*0.83,18.7+i*0.83));
      beam(c,[x,y+48*q],p,4.5*q,team[i],t);
      glint(c,...p,19*q,col);
      flare(c,...at,phase(t,18.7+i*0.83,19.6+i*0.83),88,col);
    }
  }
  function stompRig(body){
    // Only the unmirrored left leg telescopes. Its hip stays fixed.
    const left=Array.from(body.querySelectorAll('[data-part-number="3"] > *'))
      .filter(n=>!n.hasAttribute('transform')&&n.getBBox().x<200);
    return lift=>{
      for(const n of left){
        if(lift)n.setAttribute('transform','translate(0 300) scale(1 '+(1-lift/208)+') translate(0 -300)');
        else n.removeAttribute('transform');
      }
    };
  }
  function pad(c,X,Y,x,y,t,heat){
    const w=y;
    box(c,-X,w,2*X,Y-w,fade(c,0,w,0,Y,'#152434','#2c3f57','#0a111e'));
    for(let j=-15;j<=15;j++){
      const a=j*95+x,b=j*301+x;
      line(c,[[a,w],[b,Y]],'#0a1222',13);
      line(c,[[a+8,w],[b+8,Y]],'#8196a6',2);
    }
    for(let i=0;i<14;i++){
      const s=frac(i/14+0.1*t);
      const v=lerp(w,Y,s*s);
      line(c,[[-X,v],[X,v]],rgba(ice,0.43*s),4);
    }
    pose(c,x,w);c.scale(1,0.17);
    disc(c,0,0,374,'#0c1224');
    dial(c,0,0,347,t*0.56,heat);
    for(let i=0;i<4;i++)ring(c,0,0,214+i*15,i%2?ice:brass,5);
    c.restore();
  }
  function detonate(b,c,X,Y,t,x,y){
    if(t<0)return;
    // A pressure front travels along the ground from the striking foot.
    const wave=phase(t,0,3.6);
    if(wave<1){
      pose(c,x,y);c.scale(1,0.32);
      for(let i=0;i<4;i++){
        const r=wave*(X+Y)*(1+i*0.28);
        ring(c,0,0,r,rgba(i%2?white:brass,1-wave),21-i*4);
      }
      c.restore();
    }
    flare(c,x,y,phase(t,0,1.9),456,brass);
    for(const d of sides){
      for(let i=0;i<6;i++){
        const a=t-0.27*i;
        const q=phase(a,0,3.3);
        burst(i<2?c:b,x+d*(41+i*129),y-i*19,q,109+31*i,ember,true);
        if(q>0&&q<1)for(let j=0;j<16;j++){
          const u=a*0.59;
          const z=x+d*(i*129+u*414*noise(i+j)),v=y-u*(585+431*noise(j))+u*u*844;
          if(v>y)continue;
          pose(c,z,v,5+8*noise(j),a*j);
          poly(c,[[-1,-1],[0.5,-1],[1,0],[0,1]],'#361e26',brass,0.14);
          c.restore();
        }
      }
    }
  }


  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,shoot,place}=sc;
    const body=vector(root.SentaiRobot.render(3),-200,-521,400,560);
    const left=stompRig(body),particles=[],rail=feet(sc,particles);
    const home=[(m.e+200*m.a)/k-X,(m.f+521*m.d)/k-Y];
    await shoot(55000,(b,c,t)=>{
      const restore=rise(t,50.6,55),alpha=1-restore;
      b.globalAlpha=c.globalAlpha=alpha;
      if(t<7){
        const u=rise(t,0.6,5.7);
        const P=eye(2.75-t*0.49,1046-235*u,1301-976*u,189+317*u);
        hill(b,X,Y,P,t,1,1);
        const p=P.proj([0,138+146*u,0]);
        const r=rise(t,0.1,2.1);
        glow(b,p[0],p[1],473,ice,r*0.74);
        const s=(1.41+r)*P.f/p[2];
        // The waiting three-piece skeleton rises above the open roof.
        // The rails pass under its empty ankles on the way into the press.
        const ready=rise(t,0.1,3.8);
        const bodyScale=min(0.73+ready*0.43,(p[1]+Y-77-68*ready)/436);
        place(body,0,p[1]-51-68*ready,bodyScale,0,ready);
        atom(b,c,p[0],p[1],135*s,t,{lock:1-u,power:1});
        for(const d of sides){
          const x=p[0]+d*43*s;
          beam(b,[x,p[1]],[x,Y],12*(1-u),ice,t);
          rail(d,x,p[1],s,0,r);
          burst(b,d*262,211,phase(t,1.8+d*0.35,4.9),125,brass,true);
        }
        dim(c,X,Y,1-rise(t,0,1.2));
      }else if(t<27){
        place(body,0,0,1,0,0);
        const center=137+31*cos(t)*gate(t,7,10,11,17);
        const scale=4.64;
        lab(b,X,Y,t,0.81);
        const focus=gate(t,8,14,21.3,26.8);
        const ends=atom(b,c,0,-64,lerp(124,321,focus),t,{power:focus,lock:1-focus,roll:0.26*sin(t)});
        for(const d of sides){
          const x=d*40*scale;
          rail(d,x,center,scale,0,1-gate(t,9.6,12.3,23.3,25.6));
          const hit=phase(t,9.2,11.3);
          flare(c,d*331,center,hit,198,ice);
          glow(b,x,center,181,brass,gate(t,19.4,22.6,24,26));
        }
        rebuild(b,c,particles,t,center,scale);
        bench(b,X,Y,t,center,scale,ends);
        flare(c,0,center,phase(t,24.3,26.4),362,brass);
      }else{
        // Body, light and both rails share one contact point as the camera
        // cranes out and the scene returns to the live bay.
        const snap=rise(t,28,30.9),out=rise(t,30.6,35.7);
        const up=gate(t,35.2,38.9,39.1,39.64);
        const impact=t-39.64;
        const kick=impact<0?0:Math.exp(-3*impact);
        const pull=gate(t,42,46,47,51);
        const scale=lerp(lerp(4.56,1.72,out)-pull*0.55,m.a/k,restore);
        const [x,y]=mix([15*kick*sin(impact*39),168+out*194-138*pull+kick*25*cos(impact*58)],home,restore);
        const lift=up*74;
        const P=eye(-0.19-0.13*t-2.15*pull,1081+604*pull,396+825*pull,470+134*pull);
        hill(b,X,Y,P,t,1-out,1);
        pad(b,X,Y,x,y+scale*13,t,snap);
        const targetY=y-221*scale;
        const burstAt=rise(t,43.4,47);
        const radius=lerp(298,419,out)-336*rise(t,36.9,39.64)+318*burstAt;
        const centre=lerp(y-92*scale,targetY,out);
        const p=mix([x,centre],[x-40*scale,y+(13-lift)*scale],rise(t,36.4,39.64));
        const pos=mix(p,[0,-64],rise(t,42,47.3));
        const lock=rise(t,44,49);
        const q=1-gate(t,39.3,39.68,41.7,44);
        if(lock>0)starburst(b,0,-64,446,t*0.14,lock*(1-restore));
        const dots=atom(b,c,...pos,radius,t,{lock,power:1,alpha:q,roll:0.37*sin(t*0.7)*(1-lock)});
        left(lift);
        place(body,x,y-(1-snap)*286,scale,0,alpha);
        for(const d of sides){
          const xx=x+d*scale*40,yy=y-(d<0?lift*scale:0);
          rail(d,xx,yy,scale,0,alpha);
          glow(b,xx,yy,166,ice,gate(t,28,30,31.5,34));
          flare(c,xx,yy,phase(t,30.74,32.9),258,ice);
          if(t<39)for(let j=0;j<dots.length;j++)
            beam(b,dots[j],[xx,yy],gate(t,32,35,37,39)*4,team[j],t);
        }
        detonate(b,c,X,Y,impact,x-40*scale,y+13*scale);
        // Individual ignition delays give the five columns a rolling crest.
        for(let i=0;i<5;i++){
          const delay=[0,0.31,1.22,0.88,0.61][i];
          const a=impact-1.42-delay;
          const v=(i-2)*191;
          jet(b,v,y,911,a,team[i],i);
          burst(b,v,y,phase(a,0.5,4.7),201,team[i],true);
          if(t>44&&dots.length){
            const u=rise(t,44+delay,46.1+delay);
            const trail=seq(27,j=>curve([v,y],[v*1.48,-374],dots[i],max(0,u-j*0.016)));
            veil(c,sin(u*PI),()=>{
              ribbon(c,trail.reverse(),16,team[i],1);
              glint(c,...trail[trail.length-1],41,white);
            });
          }
        }
        if(t>47){
          const settle=rise(t,48.4,53.6);
          dust(b,X,Y,t,1-settle);
          // Leave the frame visible as the emblem sinks into its sockets.
          for(let j=0;j<5;j++){
            const end=[x+(j%2?40:-40)*scale,y];
            const a=curve(dots[j],[0,-391],end,settle);
            glint(c,...a,33*settle,team[j]);
          }
        }
      }
      iris(c,X,Y,t,[7,27]);
    }).finished;
  }

  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:flightMs,wake:false,trail,land};
  themes.dynaman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
