// EX 02 · Special Delivery. A folktale gets the wrong address and breaks into the festival.
export const badge={selector:'#shades',anchor:236,gems:10,target:-205,scale:0.51,glint:-205};
export const duration=105;
export const acts=[[0,'Down the river'],[29,'Wrong address'],[69,'The festival']];
export const description='A peach sails through a woodblock seascape, puts on sunglasses and becomes a delivery key. A parcel bounces through a maze of impossible doors to a lantern parade, where the HQ robot tries on the shades.';

const {sin,cos,PI,min,max,abs,floor}=Math;
const ink='#171126', paper='#fff0cf', red='#de1438', pink='#ff3883', cyan='#39f3ee', gold='#ffd348';
const cols=['#427cff','#ffdb23','#f82344','#40325a','#ff6cb5'];
const signs=[-1,1];

export function frame(S,t) {
  const {c,X,Y,at,alpha,sky,fade,rect,ellipse,disc,ring,poly,line,text,glow,glint,motes,burst,
    p,r,n,frac,lerp,mix,gate,rgba,deep,light,tau,polar,key,jewel,robot,space}=S;
  function path(d,fill,stroke,w=3){
    const shape=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(shape);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(shape);}
  }
  function impact(u,word,x,y,s,col,tilt=-0.13) {
    if(u<0 || u>1.7) return;
    const size=s*(r(u,0,0.15)*1.21-r(u,0.15,0.28)*0.21)*(1-r(u,1.42,1.7));
    at(x,y,size,tilt,()=>{
      const points=Array.from({length:38},(_,i)=>{
        const [x,y]=polar(0,0,i*tau/38,i%2?152+n(i)*79:129);
        return [x,y*0.56];
      });
      at(9,13,1,0,()=>poly(points,ink,ink,12));
      poly(points,col,ink,9);
      text(word,0,1,word.length>7?69:84,ink);
      text(word,-3,-5,word.length>7?69:84,paper,'Plate',ink);
    });
  }

  function rays(x,y,u,col,inner=150) {
    for(let i=0;i<67;i++) {
      const a=tau*i/67+0.05*sin(u),size=inner+220*frac(n(i)+u*1.5);
      poly([polar(x,y,a-0.019,2800),polar(x,y,a,size),polar(x,y,a+0.019,2800)],rgba(col,0.08+0.17*n(i+12)));
    }
  }
  function screen(col) {
    for(let i=-8;i<29;i++) {
      const x=i*130;
      if(x>X || x<-X-140) continue;
      rect(x,-Y,130,2*Y,fade(x,0,x+130,0,rgba(col,i%2?0.18:0),rgba(col,i%2?0:0.18)));
    }
    for(let i=0;i<760;i++){
      const x=(2*n(i)-1)*X,y=(2*n(i+43)-1)*Y;
      rect(x,y,4+6*n(i+1),2,rgba(col,0.13));
    }
  }

  function peach(x,y,s,a,shades=0) {
    at(x,y,s,a,()=>{
      for(const j of signs)at(0,0,j,0,()=>{
        path('M-12 82 Q80 7 196 41 Q130 147 0 120Z','#0f8261',ink,7);
        path('M11 109 Q57 74 168 49 Q76 59 28 87Z','#7ad759');
      },1);
      path('M0 -160 C24 -77 150 -91 129 39 Q103 133 0 104 Q-101 146 -133 29 C-153 -87 -33 -64 0 -160Z',
        fade(-91,-125,115,80,'#ffe7ab','#ff6784','#fa2454','#9c1648'),ink,8);
      path('M-4 102 Q-52 21 0 -128',null,'#ab1643',5);
      path('M-99 -19 Q-80 -68 -34 -73 Q-57 -44 -70 -21Z',paper);
      ellipse(-97,3,9,14,paper);
      if(shades>0)jewel(0,-3,1.5*shades);
    });
  }

  function surf(y,u,level) {
    const col=['#639ca5','#206491','#143c64','#152548'][level];
    const step=256+level*24;
    for(let i=-12;i<=12;i++){
      const x=i*step+u%step;
      if(abs(x)>X+450) continue;
      at(x,y+16*sin(t*2.6+i),step/266,0,()=>{
        path('M-180 36 Q-65 15 -38 -47 C-9 -106 74 -108 75 -54 C74 -16 28 -21 24 -42 Q-3 -19 17 1 Q77 43 175 22 L175 1600 L-180 1600Z',col);
        path('M-178 40 Q-69 19 -38 -47 C-8 -107 81 -106 75 -50 Q66 -65 56 -42 Q46 -65 31 -46 Q21 -67 -8 -43 Q-62 40 -178 40Z',paper);
        for(let k=0;k<5;k++) {
          at(k*10,k*12,1,0,()=>{
            path('M-182 45 Q-76 31 -39 -14 Q-18 -47 4 -34',null,rgba(paper,0.64),3);
            disc(32+23*k,-68-13*sin(t*5+k),4+n(k)*7,paper);
          });
        }
      });
    }
  }

  function river(u) {
    sky('#ecb85f',paper,'#fceaba');
    disc(0,-176,247,'#ed393c');
    for(let i=0;i<14;i++){
      const x=frac(n(i)+u*0.017)*(2*X+640)-X-320,y=-Y+n(i+201)*Y;
      for(let j=0;j<3;j++) {
        const w=72+n(i+j)*216;
        rect(x-w,y+j*10,w*2,8,paper);
      }
    }
    for(let j=0;j<2;j++){
      const pts=[[-X,150]];
      for(let i=-14;i<16;i++)pts.push([i*160-60*u%160,-149*n(i+35*j)+j*91]);
      poly(pts.concat([[X,150]]),j?'#2e455e':'#6a848a',paper,5);
    }
    surf(66,u*87,0);surf(148,u*133,1);
    const lift=r(u,5.1,8.6),x=(-X-200)*(1-r(u,0,4.6)),y=120+32*sin(u*2.5)-203*lift;
    const fit=u>=8.4?1:0;
    glow(x,y,443,gold,lift*0.83);
    if(lift>0.4)rays(x,y,u,red,230);
    peach(x,y,(0.77+lift*1.03)*(1+0.066*sin(u*5)),0.12*cos(3*u)*(1-lift),fit);
    if(u>6.3 && u<8.4)jewel(0,lerp(-Y-150,y-4,r(u,6.3,8.4)),2.84,(1-r(u,6.4,8.4))*tau);
    surf(235+lift*107,u*224,2);surf(365+lift*136,u*334,3);
    screen(ink);
    burst(0,y,u-8.6,gold);
    impact(u-8.56,'YO!',228,134,0.9,gold);
    for(let k=0;k<56;k++){
      const q=r(u,10.1+n(k),11.6+n(k));
      rect(-X,Y*(2*k/56-1),2*X*q,Y/28+2,ink);
    }
  }

  function unlock(u) {
    const zoom=r(u,11,16.4);
    sky('#1e0a31','#580f4f',ink);
    rays(0,0,u,pink,220);
    at(0,zoom*360,1+zoom*3.65,0,()=>{
      for(let i=0;i<9;i++) {
        const w=325+110*i;
        const a=i%2?pink:cyan;
        const off=14*cos(u*4+i);
        line([[-w,540],[-w,-450-91*i+off],[w,-450-91*i+off],[w,540]],a,6);
      }
      for(const sign of signs) {
        const w=300, offset=r(u,9.2,11.4)*w;
        at(sign*offset,0,sign,0,()=>{
          rect(-2,-426,w,852,fade(0,0,w,0,'#ab0937','#ff3346','#8c1437'));
          for(let j=0;j<4;j++) for(let i=0;i<2;i++) {
            const x=15+138*i,y=-405+203*j;
            rect(x,y,124,190,ink);rect(x+6,y+6,112,178,'#d72b44');
            for(const k of [23,97])disc(x+k,y+26,9,gold);
          }
        },1);
      }
      const seat=r(u,1.1,4.2);
      at(0,127,1,0,()=>ellipse(0,0,212,55,ink,gold,8));
      const open=r(u,7.8,9.2);
      const y=lerp(-Y-435,-102,seat);
      c.save();c.beginPath();c.rect(-500,-2500,1000,2632);c.clip();
      alpha(1-r(u,10.05,11.48),()=>key(0,y,1.12,0,r(u,4.5,6.5)*tau,open,p(u,3,5)));
      c.restore();
      ellipse(0,137,212,46,fade(0,100,0,184,'#692248',ink),gold,5);
      rect(-136,133,272,12,cyan);
      burst(0,123,u-4.08,cyan);
      for(let i=0;i<5;i++) {
        const a=gate(u,4+i*0.48,4.5+i*0.48,8.7,9.3);
        const q=polar(0,0,0.63*t+tau*i/5,370);
        if(a) at(...q,a,-0.5+sin(u*2+i)*0.21,()=>{
          rect(-40,-40,80,80,cols[i]);rect(-28,-28,56,56,ink);
          text('0'+(i+1),0,0,38,paper,'Dial');
        });
      }
      if(open) {
        const q=r(u,9.5,11);
        alpha(1-q,()=>jewel(0,y-96-open*30,1.12+open*3.4,-0.16*open));
      }
      if(u>9.6)box(0,-131,1.24*r(u,9.6,11),sin(u*4)*0.08);
    });
    impact(u-6.28,'CLICK!',183,187,1.14,gold);
    pixelate(u-11.6);
  }
  function pixelate(u) {
    if(u<0 || u>6) return;
    for(let i=0;i<215;i++) {
      const x=(n(i)*2-1)*X, y=(n(i+51)*2-1)*Y;
      const size=11+29*n(i+71), a=n(i+12)*3.3;
      alpha(gate(u,a,a+0.18,4.3,5),()=>rect(x,y,size,size,i%2?pink:cyan));
    }
  }
  function box(x,y,s,a,opened=0) {
    at(x,y,s,a,()=>{
      const w=104;
      rect(-w-6,-77,w*2+12,168,ink);
      rect(-w,-73,2*w,158,fade(0,-73,0,85,'#ffdb8b','#e4904d'));
      rect(-16,-73,32,158,'#b76b34');rect(-14,-73,4,158,'#ffc273');
      rect(-77,-46,92,58,paper);
      for(let i=0;i<13;i++)rect(-69+5*i,-35,1+3*n(i),27,ink);
      text('HQ',64,41,48,ink,'Plate');
      line([[-80,54],[-60,32],[-40,54]],red,8);
      for(const j of signs)at(j*w,-74,j,-j*opened*2.36,()=>{
        poly([[-w,0],[0,0],[-24,-37],[-w,-37]],'#f9c472',ink,5);
      },1);
    });
  }

  // The five impossible doors. Project the streets and the grid with the same rolling camera.
  function run(u) {
    sky('#1b0d38','#371847','#070715');
    const bank=sin(u*1.3)*0.32;
    const dist=420*u+16*u*u;
    const path=z=>[133*sin(z/532),142+88*cos(z/641),z];
    const P=space.aim(path(dist),path(dist+780),0,{f:620});
    const face=(pts,col,edge,w=2)=>space.face(c,P,pts,col,edge,w);
    const start=floor(dist/1640);
    at(0,0,1,bank,()=>{
      for(let i=start+4;i>=start;i--){
        const z=(i+1)*1640,col=cols[i%5];
        for(let k=7;k>=0;k--){
          const q=z-205*k;
          if(q<dist-10) continue;
          const [x,y]=path(q);
          for(const j of signs) {
            const depth=255+n(k+i*7)*400;
            const f=path(q-205);
            face([[x,y-205,q],[x+j*388,y-205,q],[f[0]+j*388,f[1]-205,q-205],[f[0],f[1]-205,q-205]],
              k%2?'#281a45':'#16102d',k%2?cyan:pink,2);
            const xx=x+j*411;
            face([[xx,y-243,q],[xx,y+depth,q],[xx,y+depth,q-178],[xx,y-243,q-178]],'#1d1332',col,3);
            for(let h=0;h<6;h++){
              const a=y-110+h*76;
              face([[xx,a,q],[xx,a+27,q],[xx,a+27,q-126],[xx,a,q-126]],k%2?pink:cyan);
            }
          }
        }
        const [x,y]=path(z);
        const delta=z-dist;
        if(delta<8) continue;
        const open=r(980-delta,0,735);
        for(const side of signs){
          const end=x+side*248*open;
          const tx=x+side*248;
          face([[tx,y-224,z],[tx,y+254,z],[end,y+254,z],[end,y-224,z]],deep(col,0.28),gold,4);
          for(let j=0;j<6;j++)space.seg(c,P,[tx,y-184+66*j,z],[end,y-184+66*j,z],col,3);
          face([[tx,y-226,z],[tx,y+294,z],[tx+side*42,y+294,z],[tx+side*42,y-226,z]],red,cyan,3);
        }
        face([[x-330,y+250,z],[x+330,y+250,z],[x+350,y+308,z],[x-350,y+308,z]],pink,gold,4);
        const label=P.proj([x,y+256,z]);
        if(label && delta>300) text('0'+(1+i%5),label[0],label[1],41600/label[2],paper,'Dial',ink);
      }
    });
    const x=128*sin(u*2.52),y=116+62*cos(u*3.1);
    for(const j of signs) {
      const pts=Array.from({length:25},(_,k)=>{
        const q=u-(24-k)*0.019;
        return [128*sin(q*2.52)+j*(59+k*0.93),116+62*cos(q*3.1)+(24-k)*25];
      });
      S.ribbon(c,pts,34,j===1?pink:cyan,1);
    }
    box(x,y,0.92+0.21*sin(u*5),-bank*1.45);
    rays(0,0,u,cyan,409);
    // A stray address sticker re-routes the delivery at the last second.
    if(u>9.4) {
      const q=r(u,9.5,11.42);
      at(x*q,lerp(-Y-170,y,q),3.4-2.07*q,(1-q)*tau-0.18,()=>{
        rect(-81,-39,162,78,paper);
        text('???',0,0,73,red);
      });
    }
    impact(u-11.43,'HUH?!',-151,-128,1.36,cyan);
  }

  // Three escalating comic panels. The same box survives a noodle bowl, a cab and a giant stamp.
  function detour(which,u) {
    const col=[gold,cyan,pink][which];
    sky(col,light(col,0.56),col);
    for(let j=0;j<17;j++)for(let i=0;i<33;i++) {
      const x=(i/16-1)*X, y=(j/8-1)*Y;
      disc(x,y,(4+5*n(j))*r(abs(x)+abs(y),320,900),rgba(ink,0.2));
    }
    const bounce=r(u,0,2.14),send=r(u,4,6.75);
    const y=lerp(-Y-230,0,bounce)-(Y+350)*send;
    rays(0,0,u,ink,301);
    at(0,0,1,0.085*which-0.08,()=>{
      const tilt=-0.38+0.38*bounce+send*7.1;
      const z=1+0.07*sin(3*u);
      if(which===0){
        for(let i=0;i<6;i++){
          const pts=Array.from({length:26},(_,j)=>[i*73-192+19*sin(j*0.34+t*3),108-j*19]);
          line(pts,rgba(paper,0.54),11);
        }
        ellipse(0,100,382,112,ink);
        ellipse(0,97,370,96,'#fc9145',paper,9);
        for(let i=0;i<44;i++){
          const x=305*sin(i*18),y=68+59*sin(i*7);
          ellipse(x,y,45,11,null,'#ffe58c',6);
        }
        box(0,y+109,z,tilt);
        const snatch=gate(u,2.4,3.9,5.3,6.8);
        for(const j of signs) {
          line([[j*370,-Y-260],[j*(308-223*snatch),y+132]],ink,31);
          line([[j*370,-Y-260],[j*(308-223*snatch),y+132]],red,17);
        }
        path('M-380 96 Q-242 184 0 184 Q244 184 380 96 Q320 405 0 364 Q-320 405 -380 96Z',paper,ink,11);
        path('M-338 202 Q0 329 338 202',null,red,20);
        rect(-128,353,256,42,ink);
      } else if(which===1) {
        const x=-X*(1-r(u,0,2))*1.5+X*(r(u,4,6))*1.6;
        at(x,62+12*sin(t*19),1,-0.27*r(u,3,4),()=>{
          poly([[-380,110],[-354,13],[-222,-5],[-148,-140],[121,-140],[243,-4],[363,12],[391,130],[-347,132]],gold,ink,10);
          poly([[-180,-18],[-124,-118],[107,-118],[200,-18]],ink);
          line([[-3,-122],[-3,-9]],gold,12);
          for(let i=-5;i<=5;i++)rect(i*54-16,26+14*(i%2),32,24,ink);
          for(const j of signs)at(j*231,125,1,t*15,()=>{
            disc(0,0,77,ink);disc(0,0,51,paper);ring(0,0,35,ink,8);
            for(let k=0;k<5;k++)line([[0,0],polar(0,0,tau*k/5,32)],ink,8);
          });
          rect(-95,-182,182,43,ink); text('TAXI',0,-160,44,gold);
        });
        const tyre=62+12*sin(t*19);
        box(-116*sin(send*PI),y+tyre-182-85*z,z,tilt);
        for(let i=0;i<4;i++){
          const f=frac(u*1.7+i/4);
          ellipse(x-355-f*229,tyre+126-49*f,67*f,41*f,rgba(paper,1-f),ink,2);
        }
      } else {
        const down=r(u,1.67,2.54),up=r(u,3,4);
        const sy=lerp(-Y-345,-50,down-up);
        rect(-427,112,854,194,ink);
        for(let i=-4;i<5;i++) at(i*91,213,1,u*2,()=>{
          disc(0,0,43,'#b387ba');ring(0,0,27,ink,6);
          rect(-18,-4,36,8,ink);
        });
        const squash=1-0.55*(down-up);
        at(0,y+111,1.61-0.33*squash,tilt,()=>box(0,-85,1,0),squash);
        at(0,sy+83,1,0,()=>{
          rect(-163,-81,326,81,red);rect(-163,-81,326,18,ink);
          rect(-38,-356,76,275,ink);ellipse(0,-370,115,90,red,ink,11);
          text('HQ',0,-377,93,paper);
        });
        if(up>0) at(0,y,up,tilt,()=>{
          rect(-93,-42,186,98,ink);
          rect(-85,-35,170,82,paper);
          text('HQ',0,9,86,red);
        });
      }
    });
    burst(0,0,u-2.26,paper,392,50);
    impact(u-2.31,['SLURP!','BEEP!','BONK!'][which],69,-262,1.48,[pink,red,cyan][which]);
    text('0'+(which+1)+'   /   '+['LUNCH BREAK','METER RUNNING','RETURN TO SENDER'][which],0,min(Y-55,456),35,paper,'Dial',ink);
  }

  function returnTrip(u) {
    sky('#190c35','#642369',ink);
    const hit=r(u,0,1.74),pop=r(u,2.28,3.4);
    rays(0,0,t,pink,201);
    for(let k=0;k<62;k++){
      const q=frac(n(k)+t*0.22),col=k%2?pink:cyan;
      const x=X*(n(k+17)*2-1);
      rect(x,Y*(2*q-1),11,51+110*q,col);
    }
    const y=lerp(Y+201,80,hit);
    box(0,y,1.92,(1-hit)*tau,pop);
    if(pop) {
      glow(0,-80,520,gold,pop);
      for(let i=0;i<4;i++) burst(0,-150,u-2.27-i*0.33,cols[i],555);
      jewel(0,lerp(-101,-175,pop),pop*(4+18*r(u,4,6)),0.14*sin(t*3));
    }
  }

  function lantern(x,y,s,col,angle=0) {
    at(x,y,s,angle,()=>{
      glow(0,0,166,col,0.49);
      ellipse(0,0,53,76,fade(-59,0,59,0,deep(col,0.57),light(col,0.59),col,deep(col,0.55)),ink,5);
      for(let i=-5;i<=5;i++){
        const w=52*Math.sqrt(1-(i/6)**2);
        line([[-w,i*12],[w,i*12]],rgba(ink,0.35),2);
      }
      rect(-25,-77,50,12,ink);rect(-25,65,50,12,ink);
      disc(0,0,28,ink);disc(0,0,21,col);
      for(let i=0;i<3;i++)disc(...polar(0,0,i*tau/3,9),8,paper);
    });
  }
  function fan(x,y,s,a,u,col) {
    at(x,y,s,a,()=>{
      for(let j=-5;j<=5;j++) {
        const a=(j-0.52)*u*0.188,b=(j+0.52)*u*0.188;
        poly([polar(0,0,a,52),polar(0,0,a,202),polar(0,0,b,202),polar(0,0,b,52)],j%2?col:light(col,0.36),gold,2);
        line([[0,0],polar(0,0,a,191)],ink,3);
        line([polar(0,0,a,169),polar(0,0,b,169)],paper,7);
        disc(...polar(0,0,(a+b)/2,130),6,gold);
      }
      disc(0,0,15,ink);disc(0,0,7,gold);
    });
  }
  function drum(x,y,s,beat,col){
    at(x,y,s,0,()=>{
      rect(-82,10,164,92,red);
      ellipse(0,104,82,45,ink);
      for(let i=-3;i<4;i++)line([[i*25,58],[i*25,103]],ink,7);
      disc(0,0,99,ink);disc(0,0,88,col);
      disc(0,0,74,paper);ring(0,0,59,ink,4);
      for(let i=0;i<18;i++)disc(...polar(0,0,i*tau/18,81),4,ink);
      for(let i=0;i<3;i++)at(0,0,1,i*tau/3+beat*0.2,()=>{
        path('M-16 -20 Q-30 -52 11 -49 Q34 -43 42 -20 Q21 -37 11 -20 Q-1 -3 -16 -20Z',ink);
      });
      for(const j of signs){
        const end=[j*36,-18-70*(1+sin(beat+j*PI/2))];
        line([[j*110,-175],end],ink,18);
        line([[j*110,-175],end],gold,10);
        glint(...end,34*max(0,-sin(beat+j*PI/2))**8);
      }
    });
  }
  function parade(u) {
    const beat=u*tau*1.125, walk=r(u,0,7.7), snap=r(u,10.9,12.1), dance=r(u,12,15);
    const close=gate(u,6.9,10.3,13.1,16.3);
    const punch=sin(beat), bob=abs(punch);
    sky('#0b112d','#431553','#ba2249',ink);
    const sun=lerp(-Y*0.65,-162,walk);
    glow(0,sun,622,pink,0.8);
    disc(0,sun,220,'#fc515c');
    for(let i=0;i<16;i++)rect(-212,sun-15+14*i,424,2+i*0.71,'#682144');
    for(let k=0;k<26;k++) {
      const x=(k%2?1:-1)*(122+0.8*n(k)*X);
      const y=-Y*0.95+n(k+5)*Y*0.68;
      burst(x,y,u-1-k*1.32,cols[k%5],192+94*n(k),94,101);
    }
    const room=1+0.12*sin(t*2);
    for(let i=-14;i<=14;i++) {
      const x=i*142, h=126+n(i)*210;
      rect(x-69,140-h,138,h,ink);
      for(let k=0;k<5;k++) for(let j=0;j<4;j++) {
        if(n(i*75+k*11+j)>0.34)rect(x-48+k*22,150-h+j*26,11,16,j%2?gold:pink);
      }
      poly([[x-103,144-h],[x,76-h],[x+103,144-h]],'#190c32',pink,4);
    }
    rect(-X,140,2*X,Y,fade(0,140,0,Y,'#430d37',ink));
    for(let k=-12;k<13;k++)line([[k*15,140],[k*258,Y]],'#993261',3);
    for(let i=0;i<11;i++){
      const y=140+frac(u*0.43+i/11)**2*(Y-140);
      rect(-X,y,2*X,2,'#ee598a');
    }
    for(const j of signs) {
      for(let k=0;k<11;k++){
        const q=frac(k/11+0.12*t),h=385+q*330;
        const x=j*(201+0.81*X*q),y=(-170-q*Y*0.39);
        line([[x,y],[x,y-h]],ink,5);
        lantern(x,y,0.31+0.92*q,cols[k%5],sin(beat*0.5+k)*0.17);
      }
    }
    if(dance) {
      rays(0,0,u,gold,316);
      for(const j of signs) {
        const rotation=0.48*sin(beat*0.5)+0.3;
        at(j*118,134,j*2.43*dance,0,()=>fan(0,0,room,-0.67+rotation,0.97,red),2.43*dance);
      }
    }
    const height=1.17*walk+0.1+3.72*close, center=lerp(122,-13,walk)+989*close;
    const tilt=0.14*punch*dance,head=(-0.22*punch-0.22)*dance;
    const bounce=14*bob*dance;
    const arms=signs.map(j=>0.22+(1.44+0.96*j*sin(beat*0.5))*dance);
    at(0,center,height,0,()=>{
      for(const j of signs) at(0,0,j,0,()=>{
        for(let i=0;i<7;i++){
          const dx=54*sin(beat*0.5+i*0.4);
          const x0=117+dx+i*11;
          poly([[35,-127],[72,-59],[x0+12,215],[x0,226]],i%2?red:pink,gold);
        }
      },1);
      robot(0,0,1,{bob:bounce,tilt,head,arms,item:snap===1?1:0,shine:max(0,1-abs(u-12.2)*2.5)});
    });
    if(snap<1) {
      const y=lerp(-Y-86,-198,r(u,0,4.2));
      const start=lerp(y-44*close,center-205*height,snap);
      const s=lerp(2+1.25*close,height*0.51,snap);
      const wobble=(1-snap)*0.14*sin(u*5);
      glow(0,start,290,pink,0.52);
      jewel(0,start,s,wobble);
      if(u>4 && u<7) {
        burst(0,y,u-4.1,gold,221);
        impact(u-4.65,'HQ?!',192,113,1.1,gold);
      }
    }
    burst(0,0,u-12,cyan,625,120);
    if(u>13.72) {
      const scale=(1+0.04*bob)*r(u,13.72,14.7);
      for(const j of signs) {
        drum(j*349,243+7*punch,scale,beat,j===1?red:cyan);
        fan(j*355,-75,0.82*scale,j===1?(-1+punch*0.4):PI+1+punch*0.4,0.87,pink);
      }
    }
    for(let i=-14;i<15;i++) {
      const x=i*82, y=Y-17-dance*(110+49*cos(beat+i/3));
      const a=0.53*sin(t*3+i);
      line([[x,y+40],[x,Y+26]],ink,46);
      disc(x,y+25,41,ink);
      for(const j of signs) {
        const end=polar(x,y+66,-PI/2+j*0.49+a,122);
        line([[x,y+72],end],ink,19);
        line([end,polar(...end,-PI/2+j*0.49+a,47)],cols[abs(i)%5],9);
        glow(...end,44,cols[abs(i)%5],0.47);
      }
    }
    for(let i=0;i<103;i++){
      const x=(2*n(i)-1)*X+46*sin(3*t+i),y=Y*(frac(n(i+64)+t*0.21)*2-1);
      at(x,y,0.8+n(i),t*4+i,()=>rect(-5,-9,10*cos(i+t*6),18,i%2?gold:cyan));
    }
    impact(u-16.92,'DON!',-232,-201,1.12,pink);
    impact(u-19.52,'DON!',207,-237,1.11,cyan,0.21);
    impact(u-22.13,'DON!',-227,-214,1.22,gold);
    // The delivery is signed for. Hold on the stamp and the last dance pose.
    if(u>26.8) {
      const tilt=-0.097+0.16*(1-r(u,26.8,27.54));
      at(0,315+727*(1-r(u,26.8,27.54)),1,tilt,()=>{
        rect(-345,-66,690,154,ink);
        rect(-350,-76,690,154,gold);
        rect(-343,-69,676,140,red);
        text('DONBROTHERS',0,-10,104,paper,'Plate',ink);
        text('EX 02    /    SPECIAL DELIVERY',0,49,27,paper,'Dial');
      });
      burst(0,320,u-27.48,gold,360);
      alpha(r(u,29,29.32),()=>at(243,-166,0.82,0.22,()=>{
        rect(-181,-55,362,110,ink);rect(-174,-48,348,96,cyan);
        text('DELIVERED',0,3,79,ink);
      }));
    }
  }
  if(t<12.6)river(t);
  else if(t<29)unlock(t-12.6);
  else if(t<42)run(t-29);
  else if(t<63)detour(floor((t-42)/7),(t-42)%7);
  else if(t<69)returnTrip(t-63);
  else parade(t-69);
  for(const cut of [12.6,29,42,49,56,63,69]){
    const a=gate(t,cut-0.16,cut,cut,cut+0.25);
    if(a>0)sky(rgba(cut===12.6?ink:paper,a));
  }
}
