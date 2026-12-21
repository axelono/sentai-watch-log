// EX 02 · Special Delivery. Even the exit gets an invitation.
export const badge={selector:'#shades',anchor:236,gems:10,target:-205,scale:0.51,glint:-205};
export const duration=187;
export const acts=[[0,'Down the river'],[29,'Nobody gets to leave'],[107,'An encore for the exit']];
export const description='A peach with shades conducts a festival that spills out of its own comic. The only escape door swallows the delivery. Five performers combine to drum it back out again.';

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
    const close=r(u,6.4,11.61);
    shrine(-x*0.64,-124+26*hop,0.33+0.47*close,bank,2);
    gatecrasher(x,y,0.62+0.14*sin(u*5),-bank*1.45,0.35+0.46*hop,0);
    rays(0,0,u,cyan,409);
    if(u>4.04 && u<7.7)placard(0,387,-0.03,718,'NOBODY GETS TO LEAVE.',gold,68);
    const wall=r(u,9.37,12.35);
    if(wall) {
      for(const j of signs) {
        const a=lerp(X+230,0,wall);
        at(j*a,0,j,0,()=>{
          rect(0,-Y,X+21,Y*2,red);
          for(let k=0;k<10;k++)rect(13+85*k,-Y,53,2*Y,'#941640');
          line([[0,-Y],[0,Y]],gold,13);
          fan(0,0,1.92,0,0.99,red);
        },1);
      }
      burst(0,0,u-12.24,gold,531);
    }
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
    const sun=lerp(-Y*0.65,-162,walk)-dance*183;
    glow(0,sun,622,pink,0.8);
    disc(0,sun,220,'#fc515c');
    for(let i=0;i<16;i++)rect(-212,sun-15+14*i,424,2+i*0.71,'#682144');
    if(dance)jewel(0,sun,1.84*dance,0.15*punch);
    for(let k=0;k<26;k++) {
      const x=(k%2?1:-1)*(122+0.8*n(k)*X);
      const y=-Y*0.95+n(k+5)*Y*0.68;
      burst(x,y,u-1-k*1.32,cols[k%5],192+94*n(k),94,101);
    }
    const room=1+0.12*sin(t*2);
    for(let i=-14;i<=14;i++) {
      const x=i*142, h=126+n(i)*210+dance*57*sin(beat+i*0.66);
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
    curtainCall(u);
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
  // One 135 bpm pulse runs through the procession, ink panels and
  // combination. The quick dog takes two steps for every heavy footfall.
  const beat=(t-29)*tau*1.125;
  const hop=abs(sin(beat));
  const brass=()=>fade(-85,0,93,0,'#ba5716',paper,gold,'#f48520');
  function rod(points,col,w) {
    line(points,ink,w+10);line(points,col,w);
    line(points,rgba(paper,0.49),max(2,w*0.18));
  }
  function hinge(x,y,s,col=gold) {
    disc(x,y,s+4,ink);disc(x,y,s,col);disc(x,y,s*0.52,ink);
    disc(x-s*0.1,y-s*0.1,s*0.29,paper);
  }
  function glove(x,y,s,a,col) {
    at(x,y,s,a,()=>{
      poly([[-42,-29],[-29,-54],[35,-47],[52,7],[36,48],[-29,45]],col,ink,7);
      for(let i=0;i<4;i++) {
        rect(-41,-36+i*19,65,19,ink);rect(-39,-34+i*19,59,13,col);
        rect(-37,-32+i*19,24,4,paper);
      }
      rect(16,-38,32,56,ink);rect(21,-32,23,44,col);
    });
  }
  // The peach from the woodcut conducts the whole street from a gilded litter.
  function conductor(x,y,s,a,call,fold=0) {
    at(x,y,s,a,()=>{
      for(const d of signs)at(0,0,d,0,()=>{
        for(let j=0;j<4;j++){
          const end=polar(28,80,0.7+j*0.19+0.19*sin(beat+j),161);
          poly([[0,-5],[87,29],end,[end[0]-29,end[1]+9]],j%2?red:'#9e155c',gold,3);
        }
        const cue=d>0?call:1-call;
        const hand=[191-52*fold,56-154*cue*(1-fold)];
        rod([[76,21],[125,69],hand],red,36);
        hinge(127,65,21);
        glove(...hand,0.71,0,gold);
        if(!fold)fan(...hand,0.75,-1.65+cue,0.56+0.43*cue,red);
      },1);
      poly([[-105,-7],[105,-7],[84,137],[0,165],[-84,137]],red,ink,8);
      for(let k=0;k<4;k++)line([[-79,59+k*19],[0,94+15*k],[79,59+k*19]],gold,6);
      peach(0,-40,0.84,-0.08+0.14*call,1);
    });
  }
  // A rolling blue taiko with enormous, independently articulated lifting arms.
  function carrier(x,y,s,a,load,fold=0) {
    at(x,y,s,a,()=>{
      for(const d of signs) {
        const q=d*sin(beat);
        if(fold<1)at(0,0,1-fold,0,()=>{
          const foot=[d*(47+35*q),151-38*max(q,0)];
          rod([[d*33,69],foot],cols[0],41);
          rect(foot[0]-46,foot[1]-18,92,33,ink);
          rect(foot[0]-40,foot[1]-12,80,19,cols[0]);
        });
        const end=[d*(176-146*fold),lerp(54+52*q,-143,load)*(1-fold)+199*fold];
        rod([[d*61,-28],[d*144,30-49*load],end],cols[0],68);
        hinge(d*144,30-49*load,31);
        glove(...end,1.41,d*(0.2-load),cols[0]);
      }
      ellipse(0,0,115,104,fade(-100,0,104,0,'#142f94','#59d8ff','#2246aa'),ink,9);
      for(const j of signs)disc(j*66,-45,24,gold);
      ellipse(0,-23,68,47,ink);
      for(const j of signs)line([[49*j,-41],[16*j,-29]],cyan,12);
      ellipse(0,15,57,39,brass(),ink,5);
      line([[-31,17],[31,17]],ink,7);
    });
  }
  function brush(x,y,s,a,fold=0) {
    at(x,y,s,a,()=>{
      const point=[141+37*cos(beat),-31-71*sin(beat)];
      for(const d of signs){
        rod([[d*32,10],d>0?point:[-83,46]],gold,23);
        if(fold<1)rod([[d*27,36],[d*42,122-33*max(0,d*cos(beat))]],ink,23);
      }
      poly([[-69,-59],[57,-72],[81,72],[-62,96]],gold,ink,8);
      poly([[-63,-41],[44,-56],[59,49],[-52,69]],paper,ink,4);
      for(let i=0;i<4;i++)line([[-37,8+i*12],[24,3+i*12]],ink,3);
      poly([[-62,-65],[-24,-117],[0,-202],[22,-118],[77,-69],[49,-7],[-44,-5]],gold,ink,8);
      line([[-45,-69],[-5,-52],[52,-68]],ink,14);
      disc(20,-64,7,pink);
      at(...point,1,0.7*sin(beat),()=>{
        rod([[0,54],[0,-129]],red,17);
        path('M-8 -111 Q-47 -148 3 -212 Q7 -165 13 -156 Q32 -138 9 -111Z',ink);
        hinge(0,0,17);
      });
    });
  }
  function pup(x,y,s,a,fold=0) {
    at(x,y,s,a,()=>{
      const wag=sin(beat*3);
      rod([[-45,0],[-89,-29],[-99+13*wag,-53]],ink,12);
      if(fold<1)for(const d of signs)for(const j of signs){
        const q=sin(beat*2.1+j+d*3);
        rod([[d*28,19],[d*31+j*q*31,59-19*max(q,0)]],ink,17);
      }
      ellipse(0,0,63,41,'#353044',ink,6);hinge(-16,-8,14);
      at(38,-29+wag*3,1,0.08*wag,()=>{
        poly([[-52,-21],[-57,-75],[-21,-45],[19,-51],[43,-87],[56,-4],[89,6],[74,36],[-29,27]],'#29263a',ink,9);
        line([[-41,-41],[-49,-63],[-29,-48]],pink,6);
        ellipse(54,15,28,18,paper);disc(79,4,11,ink);
        disc(21,-17,14,paper);disc(26,-16,9,ink);
        line([[-38,32],[36,39]],red,11);disc(8,45,9,gold);
      });
    });
  }
  function bird(x,y,s,a,fold=0) {
    at(x,y,s,a,()=>{
      for(const d of signs){
        const q=sin(beat*0.5)*d;
        const knee=[56*d+54*q,166-80*fold],foot=[43*d,348-111*max(0,q)-202*fold];
        rod([[33*d,9],knee,foot],pink,17);hinge(...knee,14);
        line([[foot[0]-10,foot[1]],[foot[0]+44,foot[1]]],gold,15);
      }
      ellipse(0,8,69,99,pink,ink,8);
      for(const j of signs)fan(43*j,-12,0.71,j>0?-0.87:PI+0.87,0.63,pink);
      const head=[84*sin(beat*0.5),-316-45*cos(beat*0.5)+211*fold];
      rod([[0,-43],[-31,-122],head],pink,28);
      at(...head,1,0.18*sin(beat),()=>{
        for(let i=0;i<3;i++)poly([[-15,-12],[-122,-104+28*i],[8,-67+i*22]],red,ink,4);
        ellipse(0,0,62,47,pink,ink,7);
        poly([[31,0],[141,6+21*sin(beat)],[38,27]],gold,ink,5);
        line([[-39,-17],[29,-6]],ink,16);disc(19,-7,6,cyan);
      });
    });
  }

  function shrine(x,y,s,a,u) {
    at(x,y,s,a,()=>{
      for(const j of signs){
        rect(-308,96+24*j,616,21,ink);
        rect(-304,99+24*j,608,12,brass());
        rect(161*j-10,-179,22,271,red);
        rect(161*j-5,-179,7,271,gold);
        lantern(213*j,-68,0.69,red,0.28*sin(beat));
        fan(169*j,-136,0.86,j===1?-1:PI+1,0.73,gold);
      }
      path('M-270 -244 Q-147 -195 0 -359 Q141 -196 270 -244 L209 -154 L-209 -154Z',ink,gold,11);
      path('M-209 -213 Q-93 -209 0 -326 Q102 -214 209 -213 L0 -183Z',red,gold,6);
      peach(0,-334,0.35,0);
      rect(-214,23,428,84,ink);
      rect(-205,31,410,61,red);
      for(let j=-4;j<=4;j++)hinge(43*j,62,14);
      conductor(0,-46+11*hop,0.72,0.09*cos(beat),0.5+0.5*sin(beat));
      carrier(0,246,0.82,0,1);
      if(u>1) {
        bird(263,84,0.78,0.11*sin(beat*0.5));
        brush(-246,199,0.69,0.11*cos(beat));
        pup(-220+178*sin(beat*0.23),315-136*hop,0.55,0.24*sin(beat*2));
      }
    });
  }
  function ticker(t,count=102) {
    for(let j=0;j<count;j++){
      const v=frac(n(j+3)+t*(0.23+0.09*n(j+6)));
      const x=X*(n(j)*2-1)+73*sin(7*v+j);
      at(x,Y*(v*2-1),n(j)+0.48,j+t*4,()=>rect(0,0,11*cos(t*7+j),28,cols[j%5]));
    }
  }

  // The delivery label unfolds into an invitation. The street has a second
  // exposure visible through the glasses. Both versions share a vanishing point.
  function street(u,digital=false) {
    const wall=digital?'#1c1644':'#631335', edge=digital?cyan:gold;
    sky(...(digital?['#10082d','#7923ae',ink]:['#4c1047','#fa3954','#ffad73']));
    const h=-87;
    disc(0,h-148,182,digital?pink:paper);
    for(let j=0;j<10;j++)rect(-180,h-140+j*16,360,3+j*0.64,digital?wall:'#ff8e67');
    rect(-X,h,2*X,Y-h,fade(0,h,0,Y,wall,ink));
    for(let j=-13;j<=13;j++) line([[0,h],[j*Y*0.27,Y]],rgba(edge,0.41),3);
    for(let i=0;i<20;i++){
      const v=frac(i/20+u*0.19)**2;
      rect(-X,h+v*(Y-h),2*X,1+5*v,rgba(edge,0.5));
    }
    for(const d of signs) at(0,h,d,0,()=>{
      for(let k=0;k<13;k++){
        const q=(k+frac(u*2.4))/13, z=0.09+q*q*max(1.87,X/340);
        const x=349*z,y=181*z;
        at(x,y,z,0,()=>{
          const height=390+n(k-floor(u*2.4))*310;
          poly([[0,0],[0,-height],[126,-height-81],[126,64]],wall,edge,4);
          for(let i=0;i<5;i++)line([[17,-45-i*65],[108,-26-i*72]],digital?pink:ink,24);
          poly([[-21,-height],[0,-height-60],[126,-height-143],[142,-height-87]],ink,edge,5);
          if(digital) {
            rect(-79,-407,72,164,ink);
            for(let j=0;j<5;j++)rect(-71,-394+j*29,15+n(j)*42,17,j%2?edge:pink);
          } else {
            line([[0,-343],[-69,-343],[-69,-285]],ink,10);
            lantern(-69,-219,0.81,k%2?red:gold,0.16*sin(beat));
          }
        });
      }
    },1);
  }
  function placard(x,y,angle,width,word,col=gold,size=63) {
    at(x,y,1,angle,()=>{
      rect(-width/2-7,-51,width+14,108,ink);
      rect(-width/2,-44,width,88,col);
      text(word,0,4,size,ink);
    });
  }
  function invitation(u) {
    street(u);
    const q=r(u,0,1.28), open=r(u,1.1,1.7), off=r(u,4.44,5.33);
    rays(0,0,t,paper,288);
    shrine(0,25-hop*40,(0.28+0.92*off)*open,0.1*sin(beat),0);
    if(off<1) {
      box(0,-248+555*q+1120*off,7.4-6.05*q,-0.08*q,open);
      at(0,168*(1-open)-116-1500*off,open,-0.097+0.03*cos(beat),()=>{
        rect(-379,-187,758,400,ink);
        rect(-366,-178,732,377,paper);
        text('EVERYBODY IS INVITED',0,-103,74,ink);
        text('TO THE FESTIVAL.',0,-6,97,red);
        if(u>2.67)at(0,113,1.81-0.81*r(u,2.67,2.94),0.15,()=>{
          placard(0,0,0,818,'NOBODY GETS TO LEAVE.',pink,77);
        });
      });
      burst(0,130,u-2.88,red,544);
    }
    ticker(t);
    impact(u-5.08,'GO!',213,139,1.15,cyan);
  }
  function procession(u) {
    const wide=r(u,0,3), lens=r(u,4,6.6), through=r(u,7.8,10.92);
    street(u,through===1);
    if(lens>0 && through<1) {
      // Track through one lens so that the bridge never fills the camera.
      const zoom=lens*(1+10*through);
      const offset=213*zoom*r(through,0,0.54);
      at(-offset,(1-lens)*(Y+320),zoom,-0.08*(1-through),()=>{
        for(const j of signs)at(0,0,j,0,()=>{
          const pts=[[9,-90],[425,-184],[359,135],[134,168],[17,9]];
          poly(pts,ink,gold,28);
          c.clip(new Path2D('M9 -90 L425 -184 359 135 134 168 17 9Z'));
          at(j*offset/zoom,0,j/zoom,0,()=>street(u,true),1/zoom);
          line([[145,-181],[316,170]],rgba(paper,0.18),56);
        },1);
        rect(-27,-103,54,66,gold);
      });
    }
    const dip=gate(u,3.75,5.88,7.97,10.54);
    at(0,dip*281,1-0.5*dip,0,()=>{
      const slide=sin(u*1.44)*97;
      for(const j of signs){
        const x=j*(270-wide*14)+slide;
        drum(x,158-45*hop,wide*0.84,beat+j,j===1?gold:cyan);
      }
      shrine(slide,19-31*hop,1.2-0.46*wide+0.15*through,0.08*sin(beat),0);
      if(u>1.25){
        pup(lerp(-X-140,300,r(u,1.25,3.15))+78*sin(beat/3),263-137*hop,0.64,0.38*cos(beat));
        brush(-296+66*cos(beat/3),lerp(Y+250,272,r(u,2.5,4.15))-61*hop,0.88,-0.18);
        bird(lerp(X+260,300,r(u,3.64,5.5)),6-21*hop,1.09,0.12*sin(beat));
      }
    });
    ticker(t);
    const lunge=r(u,10.6,12.6);
    if(lunge)conductor(0,lerp(Y+370,83,lunge),1.47*lunge,-0.12,lunge);
    impact(u-11.58,'YOU!',221,211,0.99,gold);
  }

  // Yellow inks a gutter. Blue beats it like a drum. The smallest member
  // gets catapulted up the tallest one and out through the top of the page.
  function breakFrame(u) {
    const page=r(u,0.3,2.85);
    street(u,true);
    const track=r(u,7.72,10.43), fall=r(u,13,15.2);
    const top=-Y*page;
    rect(-X,top,2*X,2*Y*page,paper);
    if(page===1) {
      screen(ink);
      // Screen-tone gradients and offset printing stay visible in the gutters.
      for(const d of signs)for(let i=0;i<8;i++)for(let k=-15;k<=15;k++){
        const x=k*74+37*(i%2),y=d*(Y-6-i*29);
        disc(x,y,13-i*1.48,d>0?red:ink);
      }
      const trail=gate(u,4.6,7.74,13.96,15.31);
      alpha(trail,()=>rays(21,-69,u,pink,213));
      for(const d of signs) {
        const edge=min(X-31,656);
        line([[d*(edge-106),-Y],[d*(edge+19),Y]],ink,19);
        line([[d*(edge-77),-Y],[d*(edge+48),Y]],pink,9);
      }
    }
    at(0,0,1,-0.07,()=>{
      const j=24*sin(beat);
      for(let k=0;k<3;k++) {
        const y=128+(k-1)*298;
        line([[-X-150,y],[-X+(2*X+300)*r(u,1.15+k*0.77,2.32+k*0.77)-150,y+j]],ink,22);
      }
      const draw=p(u,1,3.42);
      if(u<4.5) {
        brush(-267+445*draw,185-71*hop+(1-r(u,0,0.8))*(Y+260),1.37,-0.28+0.41*draw);
        const pts=Array.from({length:51},(_,i)=>[i*11*draw-326,17-i*3*draw+112*sin(i*draw/5)]);
        line(pts,ink,20);line(pts,gold,8);
        impact(u-2.72,'INK!',-226,-245,1.24,pink);
      }
    });
    if(u<4.2)return;
    if(u<5.31)burst(-170,71,u-4.16,cyan,500);
    const kick=r(u,7.42,8.24), pan=track-fall;
    const leave=r(u,14.74,16.22);
    at(-leave*(X+414),936*pan,1,0,()=>{
      const size=0.95+0.11*hop;
      carrier(-132,179-34*hop,1.27,0.12*sin(beat),kick);
      drum(-141,89-18*hop,size,beat,cyan);
      bird(lerp(X+270,237,r(u,5,6.78)), -315+72*sin(beat/2),1.87,0.03*cos(beat));
      const angle=beat*0.5;
      for(let j=0;j<3;j++)burst(-141,45,u-5.38-j*1.31,gold,280);
      const arc=r(u,7.72,10.43);
      const x=lerp(-135,265,arc)-430*fall, y=lerp(-64,-1172,arc)-96*hop+1269*fall;
      for(let i=0;i<12;i++) {
        const q=frac(i/12+u);
        line([[x+60*cos(i*19),y+34+246*q],[x+60*cos(i*19),y+145+246*q]],pink,7);
      }
      pup(x,y,0.88+0.39*pan,0.19*sin(angle)+tau*(arc+fall));
      impact(u-7.59,'BOING!',-81,-269,1.36,gold);
      impact(u-10.62,'?!',-141,-1030,1.34,cyan);
      // Little paws punch straight through the printed frame.
      if(u>9.7 && u<13.6) for(let i=0;i<55;i++){
        const q=p(u,9.7+n(i),12.7+n(i)),a=tau*n(i+27);
        const [px,py]=polar(204,-822,a,695*q);
        if(q>0 && q<1)at(px,py+317*q*q,1.4*(1-q),a+q*6,()=>{
          poly([[-33,0],[0,-13],[24,35]],i%2?gold:paper,ink,4);
        });
      }
    });
    const smash=r(u,14.7,15.35);
    if(smash) {
      rays(0,0,u,ink,330);
      const z=smash*(1+0.04*sin(beat));
      box(0,167,1.33*z,0.07*sin(beat));
      pup(0,16-81*hop,1.25*z,0.13*sin(beat));
      burst(0,120,u-15.25,pink,411);
      impact(u-15.39,'HQ?!',-218,-231,1.16,gold);
      const exit=r(u,16.68,19.74);
      for(const j of signs)at(0,0,j,0,()=>{
        line([[X+100,295],[X+79-342*exit,258-510*exit],[X+174-759*exit,107-134*exit]],ink,31);
      },1);
      brush(-267,lerp(Y+347,214-47*hop,exit),0.85,-0.12);
      conductor(273,lerp(Y+345,104,exit),0.73,0.12,hop);
    }
  }

  function panel(x,y,w,h,a,col,paint) {
    at(x,y,1,a,()=>{
      rect(-w/2-10,-h/2-10,w+20,h+20,ink);
      rect(-w/2,-h/2,w,h,col);
      c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();
      paint();
    });
  }
  function funnyPages(u) {
    sky(paper);
    screen(ink);
    const shift=r(u,9.1,11.6);
    for(const j of signs) {
      const y=j*(Y-36);
      rect(-X,y-33,2*X,66,ink);
      for(let i=-6;i<7;i++) {
        const x=i*319+j*319*frac(t*0.45);
        text(j<0?'SPECIAL DELIVERY':'TO THE FESTIVAL!',x,y,37,i%2?cyan:gold);
      }
    }
    const w=min(650,X*0.87), h=min(Y*0.61,438);
    for(let i=0;i<3;i++){
      const v=u-i*1.68;
      const x=(1-r(v,-2.1,0.42))*(X+595)*(i%2?-1:1);
      panel(x-w*0.26,(i-1)*h*1.063,w*1.37,h,0.038*sin(i*4+u),cols[i],()=>{
        at(0,0,min(w/655,h/755),0,()=>detour(i,max(0,v)%7));
      });
    }
    for(const j of signs){
      panel(w*0.72,j*h*0.72,w*0.55,h*1.39,0.059*j,j>0?pink:cyan,()=>{
        rays(0,0,u,ink,105);
        if(j<0) conductor(0,66-31*hop,0.91,0.16*sin(beat),hop);
        else brush(-53,61-44*hop,0.97,-0.21);
      });
    }
    const x=lerp(-X-250,X+167,p(u,4.6,8.9));
    pup(x,108-267*hop,0.74,0.51*sin(beat));
    if(shift) {
      at(0,0,shift,0.24-0.24*shift,()=>{
        rect(-X,-Y,2*X,2*Y,ink);
        gatecrasher(0,-66,1.67,0.08*sin(beat),1,0);
        box(0,101,1,0.06*sin(beat));
      });
    }
  }

  // An escape door that thinks it can eat the delivery and leave the story.
  function gatecrasher(x,y,s,a,bite,dance) {
    at(x,y,s,a,()=>{
      const gap=56*bite;
      for(const j of signs) {
        const knee=[j*(91+41*sin(beat)),163+gap];
        rod([[j*76,88+gap],knee,[j*132+51*sin(beat),218+gap-58*max(0,j*cos(beat))]],'#592e99',31);
        const fist=[j*(211-52*bite),45-84*hop-105*dance];
        rod([[94*j,-5],[161*j,19],fist],cyan,21);
        glove(...fist,0.83,j*0.25,pink);
      }
      rect(-126,-143-gap,252,286+2*gap,ink);
      for(const j of signs){
        const y=j<0?-136-gap:44+gap;
        rect(-118,y,236,92,'#7139b9');
        rect(-112,y+6,224,80,ink);
        for(let k=0;k<7;k++){
          const x=33*k-113;
          poly([[x,j*(42+gap)],[x+30,j*(42+gap)],[x+15,j*(9+gap)]],paper);
        }
        line([[j*86,-105-gap+31*dance],[j*37,-77-gap-26*dance]],dance?gold:pink,17);
      }
      for(let i=0;i<8;i++) {
        const x=213*(n(i+floor(9*t))-0.5);
        rect(x,215*n(i)-105,32,6,i%2?cyan:pink);
      }
      placard(0,-178-gap,-0.06,227,dance?'ENCORE':'EXIT',dance?gold:cyan,57);
      if(dance)jewel(0,-95-gap,1.14);
    });
  }
  function escape(u) {
    street(u,true);
    const gulp=r(u,0.21,1.02), recoil=r(u,1.1,3.37), bluff=r(u,4.13,6);
    const cue=r(u,6,7.54), reverse=r(u,8.5,11.2);
    const lead=-185*recoil+346*reverse;
    const x=lead+21*sin(beat);
    gatecrasher(x,-66-56*hop*recoil,1.67-0.72*recoil,0.08*sin(beat)+bluff*0.21,1-gulp+0.35*hop*gulp,0);
    if(gulp<1)box(0,101-156*gulp,1-gulp,0.06*sin(beat));
    burst(0,0,u-0.94,cyan,320);
    impact(u-0.97,'GULP!',164,213,1.17,gold);
    const zoom=bluff*(1-r(u,8.57,9.8));
    shrine(lerp(X+391,203-429*reverse,recoil)+zoom*X,66-30*hop,0.76,-0.09+reverse*0.21,2);
    if(u>3.61 && u<7.14)placard(0,-358,0.05,642,'FESTIVAL CANCELLED',cyan);
    if(bluff && u<9.8) {
      const z=zoom;
      conductor(56,lerp(Y+284,94,z),1.78*z,-0.12,1-cue);
      if(cue) {
        rays(0,43,u,pink,285);
        impact(u-7.06,'NO.',-224,-166,1.24,gold);
        burst(0,0,u-7.26,gold,603);
      }
    }
    ticker(t,80);
    if(reverse)placard(0,371,0,626,'WRONG WAY!',paper,76);
  }

  // The parade becomes its own machine. Each player moves from their seat
  // on the circle into a socket and keeps playing even while combined.
  function festivalMachine(u,strike=0,release=0) {
    const lock=r(u,4.1,11.5)*(1-release);
    const lean=sin(beat/2)*lock;
    const joints=[
      [-203-61*strike,-79+51*lean-137*strike,0.72,0.18+strike*1.79],
      [198+62*strike,-89-51*lean-137*strike,0.81,-0.24-strike*1.67],
      [22*lean,-126-14*hop,0.93,lean*0.15],
      [-114+30*lean,256-59*max(lean,0),0.96,0.05+0.23*lean],
      [112+30*lean,208+62*min(lean,0),0.61,-0.09+0.14*lean]
    ];
    if(lock)at(0,0,lock,0,()=>{
      for(const j of signs) {
        const end=j<0?joints[3]:joints[4];
        const shoulder=joints[j<0?0:1];
        rod([[j*42,-111],[j*127,-93],shoulder.slice(0,2)],gold,69);
        rod([[j*39,39],[j*83,125],end.slice(0,2)],'#61143b',81);
        hinge(j*83,123,45);
        const footY=end[1]+(j<0?23:85);
        rect(end[0]-66,footY,154,43,ink);
        rect(end[0]-59,footY+7,140,16,red);
        at(j*65,-14,j,0,()=>{
          fan(0,0,1.58,-1.19+0.16*hop,0.91,red);
          lantern(218,3,0.74,gold,-0.23*lean);
        },1);
      }
      path('M-144 -147 L-53 -173 L0 -241 L57 -173 L144 -147 L89 76 L0 135 L-86 76Z',ink,gold,10);
      for(let i=0;i<3;i++)line([[-89,15+i*24],[0,57+i*24],[89,15+i*24]],red,14);
      for(let j=-2;j<=2;j++)hinge(j*36,39,14,cols[j+2]);
    });
    const call=[6.7,8.1,9.74,3.47,5];
    for(const i of [4,3,0,1,2]) {
      const [ex,ey,es,ea]=joints[i];
      const v=u-call[i], q=r(v,0,1.33)*(1-release);
      const radius=298+37*hop-110*sin(PI*q)+552*release;
      const angle=tau*(i/5-0.25+0.037*u+0.46*r(u,0,3.7)+release);
      const x=lerp(cos(angle)*radius,ex,q),y=lerp(sin(angle)*radius,ey,q);
      if(q<1) {
        glow(x,y,194,cols[i],0.59);
        for(let j=1;j<=5;j++)disc(...polar(0,0,angle-0.042*j,radius),13-j*2,cols[i]);
        if(v>0 && !release)line([[x,y],[ex,ey]],gold,9);
      }
      const a=lerp(0.16*sin(beat),ea,q)+tau*q;
      const s=lerp([0.74,0.68,0.61,1.04,0.48][i],es,q)+0.37*sin(q*PI);
      if(i===0)carrier(x,y,s,a,hop,q);
      if(i===1)brush(x,y,s,a,q);
      if(i===2)conductor(x,y,s,a,0.5+0.5*lean,q);
      if(i===3)pup(x,y,s,a,q);
      if(i===4)bird(x,y,s,a,q);
      burst(ex,ey,v-1.26,cols[i],231);
      glint(ex,ey,106*gate(v,1.18,1.3,1.39,1.67),paper,a);
    }
    if(u>11.16 && release<1){
      const z=r(u,11.16,11.83)*(1-release);
      at(22*lean,-239-hop*14,z,lean*0.15,()=>{
        for(const j of signs)poly([[j*6,0],[j*164,-111],[j*117,-12],[j*20,33]],gold,ink,6);
        peach(0,-32,0.34,0);
      });
      drum(0,38,0.70*z,beat,red);
    }
  }
  function unite(u) {
    sky('#1e0a31','#aa074d',ink);
    const radius=304+31*hop;
    rays(0,0,u,gold,radius);
    glow(0,0,566,red,0.87);
    for(let k=0;k<3;k++)ring(0,0,radius+48*k,k%2?pink:gold,5+6*k);
    for(let i=0;i<24;i++){
      const a=i*tau/24-u*0.42;
      const [x,y]=polar(0,0,a,radius+63);
      if(i%2)lantern(x,y,0.54,cols[i%5],a+PI/2);
      else hinge(x,y,24);
    }
    const hit=r(u,11.2,12.08);
    const crash=gate(u,12.54,14.3,14.84,16.52);
    at(0,hit*13+201*crash,1+0.94*crash,0.041*cos(beat),()=>festivalMachine(u));
    if(u<3.5)placard(0,414,-0.054,659,'ALL TOGETHER!',gold,79);
    burst(0,-91,u-11.73,paper,608,104);
    impact(u-12,'DON!',-249,172,1.12,cyan);
    ticker(t,111);
    if(u>15)gatecrasher(335,lerp(Y+221,268,r(u,15,16.41))-46*hop,0.56,0.19,0.41,0);
  }
  // Taiko drum worlds roll past the camera. The nearer rim occludes the
  // back rim as the camera flies over it toward the next suspended drum.
  function drumRoad(u) {
    sky('#070931','#830960','#fc5457',ink);
    const dist=1284*u,bank=0.37*sin(1.56*u);
    for(let k=0;k<55;k++){
      const a=tau*n(k),q=frac(u*0.75+n(k+1));
      line([polar(0,-141,a,305+q*710),polar(0,-141,a,389+q*810)],rgba(gold,q*0.7),3);
    }
    const track=z=>[312*sin(z/880),245+118*sin(z/410),z];
    const here=track(dist),ahead=track(dist+811);
    const P=space.aim([here[0]+294*sin(u*2.6),here[1]+485,dist],ahead,0,{f:508});
    at(0,0,1,bank,()=>{
      for(let k=9;k>=-1;k--) {
        const i=k+floor(dist/764)+1;
        const z=i*764,[cx,cy]=track(z);
        const pts=(j,y,rad=269)=>[cx+rad*cos(j*tau/24),cy+y,z+rad*sin(j*tau/24)];
        const face=(pts,col,edge,w=3)=>space.face(c,P,pts,col,edge,w);
        for(let j=12;j<24;j++){
          face([pts(j,0),pts(j+1,0),pts(j+1,-232),pts(j,-232)],j%2?red:'#8d1231',ink);
          space.seg(c,P,pts(j,0),pts(j+1,-232),gold,5);
        }
        face(Array.from({length:24},(_,j)=>pts(j,0)),paper,gold,10);
        for(let j=0;j<24;j++) {
          space.seg(c,P,pts(j,0,221),pts(j+1,0,221),ink,6);
          if(j%4===0)face([pts(j,0,60),pts(j+3,0,124),[cx,cy,z]],red);
        }
        for(const j of signs) {
          const [x,y]=[cx+j*502,cy+396];
          const lamp=P.proj([x,y+123,z]);
          if(lamp && lamp[2]>180)lantern(lamp[0],lamp[1],620/lamp[2],i%2?gold:pink,bank);
          face([[x-46,y+76,z],[x+46,y+76,z],[x+46,y-77,z],[x-46,y-77,z]],pink,gold);
          space.seg(c,P,[x,y-87,z],[x,cy-300,z],cyan,4);
          space.seg(c,P,[x,cy-284,z],[track(z+764)[0]+j*395,track(z+764)[1]-284,z+764],gold,6);
        }
      }
    });
  }

  // Every downbeat knocks the EXIT through a different drawing convention.
  // Downsample only the arcade round, and keep its canvas local to this player.
  function arcade() {
    if(!c.canvas?.width)return;
    const target=S.arcade ||= document.createElement('canvas');
    const w=Math.round(X*0.32),h=Math.round(Y*0.32);
    if(target.width!==w || target.height!==h){target.width=w;target.height=h;}
    target.getContext('2d').drawImage(c.canvas,0,0,w,h);
    c.save();c.resetTransform();c.imageSmoothingEnabled=false;
    c.drawImage(target,0,0,c.canvas.width,c.canvas.height);c.restore();
  }
  function encore(u) {
    const round=min(3,floor(u/4)),v=u-round*4;
    const strike=gate(v,0.49,1,1.12,1.67);
    const hit=r(v,0.96,1.36);
    const kick=abs(sin(PI*p(v,1,3.94)));
    if(round===0) {
      sky(paper,'#ffbc66',red);screen(ink);
      disc(177,-200,216,red);
      surf(-54,u,2);surf(99,u,1);
    } else if(round===1){
      sky(paper);screen(ink);rays(81,-81,u,ink,202);
      for(let i=-10;i<11;i++)at(i*177,12,1,-0.46,()=>rect(-32,-1600,44,3200,rgba(pink,0.35)));
    } else if(round===2){
      street(u,true);
      for(let k=0;k<53;k++) {
        const y=Y*(2*frac(u*0.36+n(k))-1);
        rect((2*n(k+12)-1)*X,y,19,14,gold);
      }
    } else drumRoad(u);
    const smash=gate(v,0.8,0.99,1.03,1.81);
    const arc=round%2?-1:1;
    if(round===2) {
      placard(0,390,0,798,'COMBO   x   '+(18+floor(v*3)),cyan,62);
    }
    if(round===3) {
      // Scatter energy from both sides of the procession into the final beat.
      for(let i=0;i<5;i++){
        const a=tau*i/5+u*2;
        const pts=Array.from({length:29},(_,j)=>{
          const q=j/28;
          return polar(118,149,a+q*1.3,1100*q*(1-0.29*strike));
        });
        S.ribbon(c,pts,18+16*strike,cols[i],0.83);
        glint(...pts[3],86*strike);
      }
    }
    const scale=[0.89,1.02,0.93,0.91][round]-kick*(round===3?0.48:0.21);
    const sway=round===3?235*sin(v*2.1)*kick:0;
    at(arc*(128-100*hit)+sway+14*smash*sin(v*64),-63+44*hop,scale,-arc*(0.17+0.32*strike),()=>{
      festivalMachine(18+u,strike);
    });
    const s=1.53+0.25*smash-(round===3?0.6*kick:0);
    drum(-arc*118,191+35*smash,s,beat,round%2?pink:red);
    if(v<1.42) for(const j of signs){
      const x=-arc*118;
      rod([[arc*99+j*105,-151],[x+j*41,167-314*(1-strike)]],gold,23);
    }
    const x=-arc*83+arc*169*sin(kick*PI*1.56);
    const y=39-271*kick-79*hop*(1-hit)-(round===3?1450*r(v,2.51,4.05):0);
    if(round===3) {
      const z=gate(v,0.96,1.38,2.88,3.83);
      glow(x,y,413,gold,z*0.78);
      for(let i=0;i<8;i++){
        const a=tau*i/8+v;
        line([[x,y],polar(x,y,a,891*z)],rgba(gold,0.36*z),18*max(z,0.01));
      }
    }
    gatecrasher(x,y,0.54+0.31*kick,arc*tau*r(v,1,3.89),strike+0.23,0);
    burst(-arc*118,81,v-0.94,round===1?cyan:gold,497,108);
    impact(v-1.06,['DON!','BAM!','+999','DON!!'][round],arc*252,98,1.08,[gold,pink,cyan,red][round]);
    if(round===2)arcade();
    if(round===3 && v>2.78)rays(0,-Y,t,paper,308);
  }

  function bloom(u) {
    sky('#190c35','#431553',ink);
    const lift=r(u,0,1.33);
    for(let j=0;j<5;j++){
      const q=r(u,0.15*j,1.26+0.09*j);
      const z=(j-2)*117;
      line([[z*0.31,Y],[z,lerp(Y,-93,q)]],cols[j],9);
      burst(z,-93,u-1.28-0.062*j,cols[j],490,101);
    }
    const petals=r(u,1.12,2.51);
    if(petals)at(0,-52,petals,0,()=>{
      const q=1-r(u,3.37,4.41);
      alpha(q,()=>{
        glow(0,-74,508,red,0.75);
        path('M0 -371 C39 -237 324 -234 330 -25 Q334 213 9 202 Q-283 253 -330 13 C-369 -227 -42 -223 0 -371Z',
          rgba(red,0.35),gold,8);
        path('M0 202 Q-203 260 -436 117 Q-264 332 0 264 Q260 332 436 117 Q203 260 0 202Z',cyan,gold,7);
      });
    });
    for(let i=0;i<144;i++){
      const a=tau*i/144;
      const x=325*sin(a), y=-237*cos(a)-109*max(0,cos(a))**24;
      const q=petals*(0.9+0.1*n(i));
      const fall=179*r(u,3.28,5.7)*n(i);
      if(q) {
        line([[x*q,y*q-73+fall],[x*q*0.87,y*q*0.87-73+fall]],i%2?pink:gold,4);
        glint(x*q,y*q-73+fall,10+9*sin(i+beat));
      }
    }
    gatecrasher(0,lerp(Y+171,-96,lift),0.67+0.21*hop,0.11*cos(beat),hop,r(u,1.43,2.17));
    at(0,324,0.54,0,()=>festivalMachine(34+u,0,r(u,1.33,4.8)));
    if(u>2.94) {
      const out=r(u,2.94,4.51);
      box(0,-96+out*(Y+295),0.95*out,tau*out);
      ticker(t);
    }
  }

  function curtainCall(u) {
    const bow=gate(u,14.6,16,25.8,27.1);
    if(bow) {
      const swing=sin(beat*0.5);
      gatecrasher(282,204-81*hop,0.49*bow,0.24*swing,hop,1);
      bird(-352,71-61*hop,0.73*bow,0.17*swing);
      carrier(-172,318-39*hop,0.55*bow,0.22*swing,hop);
      brush(114,326-hop*54,0.61*bow,-0.22*swing);
      pup(-275+245*swing,373-154*hop,0.53*bow,0.33*swing);
      conductor(0,198-hop*31,0.64*bow,0.14*swing,hop);
    }
    if(u>30.4) {
      const pop=r(u,30.4,31.24);
      const y=lerp(Y+182,138,pop);
      box(-296,y,0.91,-0.12,r(u,32.17,32.36));
      if(u>32.1) {
        pup(-315,y-123*r(u,32.1,32.49)-15*hop,0.54,0.07*sin(beat));
        impact(u-32.37,'DON!',-289,-107,0.63,gold);
      }
    }
  }

  if(t<12.6)river(t);
  else if(t<29)unlock(t-12.6);
  else if(t<36)invitation(t-29);
  else if(t<49)procession(t-36);
  else if(t<69)breakFrame(t-49);
  else if(t<81)funnyPages(t-69);
  else if(t<94)escape(t-81);
  else if(t<107)run(t-94);
  else if(t<124)unite(t-107);
  else if(t<140)encore(t-124);
  else if(t<145)bloom(t-140);
  else if(t<151)returnTrip(t-145);
  else parade(t-151);
}
