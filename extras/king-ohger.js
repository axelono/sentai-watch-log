// EX 01 · The Crown of Six. A royal procession on a circular stained-glass stage.
export const badge={selector:'#crown',anchor:190,gems:-15,target:-224,scale:0.6,glint:-262};
export const duration=116;
export const acts=[[0,'The vacant throne'],[31,'Five oaths'],[78,'Coronation']];
export const description='Beetle horns open a vaulted hall. Five insect crests fly over their kingdoms. A sixth weaves a fractured sky together and the HQ robot receives a crown.';

const {sin,cos,abs,min,max,PI,floor}=Math;
const gold='#f6c758',ivory='#fff4c9',wine='#8f142f',ink='#110d21';
const flags=['#298aff','#ffc42e','#b782ff','#f69530','#ef284c','#dcf9ff'];
const names=['NKOSOPA','ISHABANA','GOKKAN','TOFU','SHUGODDOM'];
const turn=[0.8,-0.7,0.4,-0.65,0.75];

export function frame(S,t) {
  const {X,Y,c,tau,n,p,r,frac,gate,lerp,mix,at,alpha,space,sky,poly,rect,line,ring,ellipse,disc,glow,fade,
    text,glint,burst,motes,jewel,key,robot,rgba,deep,light,polar}=S;
  const sides=[-1,1];
  const G=()=>fade(-120,60,100,-80,'#6e3214',gold,ivory,'#d07b1b','#ffe99a');

  // Segments of coloured glass with an inset metal border.
  function rose(x,y,R,a,lit=6) {
    at(x,y,R/300,a,()=>{
      disc(0,0,306,ink);
      ring(0,0,303,gold,5);
      ring(0,0,288,'#995d2a',4);
      for(let i=0;i<36;i++) {
        const col=flags[floor(i/6)], on=floor(i/6)<lit;
        at(0,0,1,i*tau/36,()=>{
          const h=i%2?164:204;
          poly([[0,-54],[-17,-h],[0,-273],[17,-h]],fade(0,-270,0,-60,
            on?col:deep(col,0.82),deep(col,0.7),on?col:'#291b31'),on?gold:'#704330',1.8);
          line([[-9,-h],[0,-h-21],[9,-h],[0,-h+21],[-9,-h]],on?ivory:'#6b4240',1.5);
          disc(0,-282,4,on?ivory:'#592932');
          if(i%6===3 && on) glint(0,-h,15+6*sin(t*3+i),ivory,-a);
        });
      }
      for(const R of [55,66,98,280]) ring(0,0,R,gold,2);
      disc(0,0,47,G());
      disc(0,0,39,wine);
      glow(0,0,210,gold,0.27);
    });
  }

  function banner(x,y,s,col,clock) {
    at(x,y,s,0,()=>{
      const f=i=>sin(clock*3+i*0.45)*i*0.9;
      for(let i=0;i<14;i++){
        const a=i*13,b=a+14;
        const q=(u,v)=>[u+f(v),v*13+abs(u)*0.014*v];
        poly([q(-41,i),q(41,i),q(41,i+1),q(-41,i+1)],mix(deep(col,0.65),col,0.62+0.35*sin(i*0.52+clock*3)));
        for(const j of sides) line([q(j*36,i),q(j*36,i+1)],gold,2);
      }
      poly([[-40+f(14),189],[f(14),215],[40+f(14),189]],deep(col,0.3),gold,2);
      at(f(5),74,1,0,()=>{
        poly([[-23,-23],[-9,-10],[0,-34],[9,-10],[23,-23],[17,9],[-17,9]],G());
        rect(-16,14,32,4,gold);
      });
      rect(-51,-5,102,10,G());
    });
  }

  // Advance through arches in world space. The same throne stays fixed at the end of the aisle.
  function hall(u) {
    sky('#110e2e','#652043','#1c0b1d');
    const drive=r(u,0,9), zoom=r(u,8,13);
    const P=space.aim([140*sin(u*0.55)*(1-drive),110+230*(1-drive),-2400+1800*drive+270*zoom],
      [0,180+60*zoom,0],0,{f:670});
    const face=(pts,col,edge,w)=>space.face(c,P,pts,col,edge,w);
    const floorZ=P.pos[2]+7;
    at(0,0,1,(1-drive)*(-0.32+0.04*u),()=>{
      const [x,y,d]=P.proj([0,260,35]),s=P.f/d;
      glow(x,y,s*720,wine,1);
      rose(x,y,s*251,0.04*u,1+u*0.6);
      face([[-1500,0,floorZ],[1500,0,floorZ],[1500,0,60],[-1500,0,60]],'#1c172a');
      face([[-105,1,floorZ],[105,1,floorZ],[105,1,0],[-105,1,0]],'#821732');
      for(const side of sides) for(const v of [91,100,205,245]) {
        const x=v*side;
        face([[x,2,floorZ],[x+3,2,floorZ],[x+3,2,0],[x,2,0]],gold);
      }
      for(let z=0;z>floorZ;z-=85) for(const j of sides)
        space.seg(c,P,[j*106,2,z],[j*1450,2,z],'#786156',1.5);
      const seat=P.proj([0,0,0]);
      at(seat[0],seat[1],P.f/seat[2],0,()=>{
        for(let i=0;i<5;i++) {
          const w=206-i*22;
          rect(-w,-i*12,w*2,12,fade(0,-i*12,0,12-i*12,gold,'#713637','#120b18'));
        }
        poly([[-86,-60],[-112,-320],[-68,-295],[0,-380],[68,-295],[112,-320],[86,-60]],G(),gold,5);
        poly([[-66,-76],[-90,-288],[-57,-272],[0,-338],[57,-272],[90,-288],[66,-76]],fade(0,-320,0,-70,'#580e24','#df2144','#420923'),ink,5);
        for(const j of sides) {
          rect(j*78-16,-150,32,90,G());disc(j*78,-150,19,G());
          for(let k=0;k<6;k++)disc(j*(61+k*3),-159-k*21,3,ivory);
        }
        for(let i=0;i<8;i++) {
          const q=polar(0,-197,i*PI/4,48);
          disc(...q,5,gold);
        }
        ring(0,-197,44,gold,5);disc(0,-197,36,ink);rect(-6,-220,12,47,gold);
      });
      for(let z=-160;z>floorZ;z-=290) {
        const i=Math.round((-160-z)/290);
        for(const j of sides) {
          const a=P.proj([j*295,0,z]);
          if(!a || a[2]<50) continue;
          const s=P.f/a[2];
          at(a[0],a[1],s*j,0,()=>{
            rect(-38,-1500,90,1500,fade(-38,0,52,0,'#ffe9a7','#915027','#321b2e','#1b152c','#68402d'));
            for(const h of [0,35,338,373,440,701])rect(-47,-h-14,104,14,G());
            poly([[-32,-351],[-126,-492],[-298,-595],[-298,-660],[-80,-546],[23,-445]],'#3b2434',gold,4);
            line([[-16,-381],[-108,-501],[-298,-615]],gold,4);
            banner(-85,-364,0.96,flags[i%5],u+i);
            rect(-40,-150,12,110,G());
            for(let k=0;k<5;k++)ellipse(-34+sin(u*6+k)*4,-167,k+1,13+n(floor(u*12)+k)*16,k%2?gold:ivory);
            glow(-34,-169,144,'#ff9632',0.72);
          },s);
        }
      }
    });
    motes(t,gold);
    const descend=r(u,8.7,13.8);
    if(u>8.7) {
      const y=lerp(-Y-420,-72,descend)+7*sin(u*3);
      glow(0,y,495,gold,descend*0.6);
      const seat=P.proj([0,197,0]);
      const [x,h,d]=seat,w=P.f/d;
      ellipse(x,h,37*w,10*w,ink,gold,5);
      c.save();c.beginPath();c.rect(-X*2,-2*Y,X*4,2*Y+h);c.clip();
      key(0,y,1.24,(1-descend)*0.65,r(u,13.9,16)*tau,0,p(u,12,14));
      c.restore();
      poly([[x-37*w,h],[x+37*w,h],[x+28*w,h+17*w],[x,h+30*w],[x-28*w,h+17*w]],G(),gold,3);
      line([[x-30*w,h+4],[x+30*w,h+4]],ink,5);
      burst(x,h,u-12.88,gold);
      glow(x,h,169,gold,gate(u,12.8,13.6,15.76,16));
    }
  }

  // Brass articulated automata. The five heralds have different bodies, wing joints and silhouettes.
  function bug(x,y,s,id,a,beat) {
    const col=flags[id], hi=light(col,0.73),dim=deep(col,0.64);
    at(x,y,s,a,()=>{
      const gem=(x,y,w,h,color=col)=>{
        poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],deep(color,0.5),gold,2.6);
        poly([[x-w+3,y],[x,y-h+4],[x,y+h-4]],color);
        poly([[x-w+5,y],[x,y-h+5],[x,y-h*0.57]],light(color,0.7));
      };
      glow(0,0,198,col,0.53);
      if(id===0 || id===3) {
        for(let i=0;i<(id===0?9:5);i++) gem(0,30+i*17,18-i,15,id===3 && i%2?'#453147':col);
        if(id===3) poly([[-10,104],[0,149],[10,104]],ivory,gold);
      }
      for(const j of sides) at(0,0,j,0,()=>{
        const pulse=sin(beat*9);
        for(let i=0;i<(id===5?4:3);i++) {
          const a=0.46+i*0.7+0.17*sin(beat*5+i);
          const q=[20+56*sin(a),9-69*cos(a)],w=[q[0]+28,q[1]+34-77*cos(a)];
          line([[5,0],q,w,[w[0]-12,w[1]+12]],ink,9);
          line([[5,0],q,w],gold,4);disc(...q,6,col);
        }
        if(id!==5) for(let m=0;m<2;m++) at(11,m*14-14,1,-0.38+0.67*m+0.08*pulse,()=>{
          const length=[187,136,164,116,147][id];
          const width=[22,31,62,35,35][id];
          at(0,0,0.73+0.26*cos(beat*(id===2?4:16)+m*0.45),0,()=>{
            const L=length*(m?0.76:1),H=width;
            const points=[[0,0],[L*0.57,-H],[L*1.06,-H*(id===2?1.36:0.55)],[L,0],[L*0.82,H*0.59],[L*0.44,H*0.58]];
            poly(points,fade(0,0,L,0,dim,rgba(col,0.84),rgba(hi,0.77)),gold,3);
            for(let k=1;k<=5;k++) line([[0,0],[L*0.52,-H*0.19],points[k]],rgba(ivory,0.77),1.3);
            if(id===2) {disc(L*0.79,-14,15,ink);ring(L*0.79,-14,13,gold,3);disc(L*0.79,-14,6,hi);}
          },1);
        },1);
        if(id===1) at(24,-15,1,0.42+0.56*pulse,()=>{
          poly([[-5,0],[4,-91],[34,-129],[22,-80],[16,-42],[6,-65]],G(),gold);
          line([[5,-13],[9,-79],[24,-106]],ivory,3);
        });
        if(id===4) at(15,-36,1,0.19+0.18*pulse,()=>{
          poly([[0,0],[11,-34],[-1,-50],[18,-49],[24,-91],[37,-64],[30,-27],[15,0]],fade(0,0,34,-81,col,dim,col),gold,3);
          line([[13,-9],[25,-48],[25,-71]],ivory,2);
        });
        if(id===2 || id===5) {line([[0,-25],[18,-63],[43,-80]],gold,3);glint(43,-80,9);}
      },1);
      if(id===5) {ellipse(0,35,42,55,fade(-32,0,45,0,dim,hi,col,dim),gold,3);gem(0,40,24,34,wine);}
      gem(0,-4,34,55);
      gem(0,-32,29,21,'#1b2046');
      for(const j of sides) line([[j*4,-31],[j*20,-37]],ivory,5);
      if(id===4) for(const j of sides) at(0,2,j,-j*(0.13+0.28*sin(beat*9)),()=>{
        poly([[0,0],[31,-9],[43,44],[8,87]],fade(0,0,43,0,wine,col,'#77162b'),gold,3);
        line([[7,8],[23,9],[30,47],[14,68]],gold,2);
      },1);
      glint(-10,-10,9+6*sin(beat*4));
    });
  }

  function seal(u) {
    sky(ink,'#4e112b','#09091b');
    rose(0,0,435+24*cos(u),u*0.24);
    disc(0,0,435+24*cos(u),rgba(ink,0.59+0.22*r(u,3,7)));
    const open=r(u,3.3,7);
    glow(0,0,570,gold,0.25);
    alpha(1-open,()=>{
      at(0,170*open,1.22+open,0,()=>{
        key(0,0,1,0,0,open,p(u,0,1.8));
        for(let i=0;i<5;i++) {
          const a=p(u,1+i*0.4,2+i*0.4), q=polar(0,0,-PI/2+tau*i/5,389);
          const x=lerp((i-2)*32,q[0],a), y=lerp(-14,q[1],a);
          alpha(a,()=>{glow(x,y,100,flags[i],0.78);disc(x,y,19,flags[i]);ring(x,y,21,gold,4);glint(x-6,y-5,10);});
        }
      });
    });
    if(u>3.3) {
      for(let i=0;i<5;i++) {
        const a=tau*i/5-PI/2+u*0.47, R=310+sin(u*2)*38;
        const q=polar(0,0,a,R*open);
        bug(...q,0.6*open,i,a+PI/2,t);
      }
      bug(0,0,open*(1.2+3*r(u,9,11)),4,-0.14*sin(u*1.3),t);
      burst(0,0,u-5.6,gold,510,90);
    }
    const shadow=r(u,9.7,13.1);
    if(shadow>0) {
      const y=lerp(-Y-500,0,shadow);
      glow(0,y,900,'#ed313f',0.9);disc(0,y,487,ink);
      ring(0,y,489,'#ff6751',5);
      for(let i=0;i<12;i++) {
        const a=tau*i/12, q=polar(0,y,a,482);
        line([q,polar(...q,a+0.15,160*r(u,12.3,14))],gold,2);
      }
      glint(0,y,350*r(u,12.7,15));
    }
    motes(u,ivory,120);
  }

  function tower(x,y,s,col=wine,variant=4) {
    at(x,y,s,0,()=>{
      const stone=light(col,0.47),dark=deep(col,0.75);
      rect(-30,-175,60,178,fade(-30,0,30,0,dark,stone,deep(col,0.46),dark));
      for(let j=0;j<5;j++) {
        for(let k=-1;k<=1;k++) rect(k*17-3,-160+j*32,6,18,j%3===0?col:ivory);
        rect(-30,-139+j*32,60,3,dark);
      }
      for(const j of sides)rect(30*j-5,-180,10,180,dark);
      if(variant===0) {
        rect(-32,-188,64,14,'#5aefff');rect(-6,-258,8,74,stone);
        ring(0,-230,25,'#64efff',3);glint(0,-260,16);
      } else if(variant===3) {
        for(let i=0;i<3;i++) {
          const w=54-i*11,h=-162-29*i;
          poly([[-w,h-10],[-16,h-18],[0,h-40],[16,h-18],[w,h-10],[0,h]],dark,gold,2);
        }
      } else {
        if(variant===1)ellipse(0,-182,38,48,G(),gold);
        else poly([[-44,-167],[0,-280],[44,-167]],fade(-43,0,43,0,dark,col,dark),gold,2);
        rect(-42,-173,84,9,G());
        if(variant===4) {
          rect(-2,-321,4,46,gold);
          poly([[0,-318],[44,-308+6*sin(t*4+x)],[0,-295]],wine,gold);
        }
      }
    });
  }

  function realm(id,u) {
    const col=flags[id], dusk=['#156392','#ed9361','#7756a8','#da5a34','#84324c'][id];
    const rolled=turn[id]*sin(u*0.9)*0.28, speed=u*(id===0?235:132);
    const events=r(u,2,3.6), wake=r(u,3.4,5.6);
    sky(ink,dusk,light(col,0.45),deep(dusk,0.66));
    at(0,0,1,rolled,()=>{
      const sun=sin(id+1)*207-u*15;
      glow(sun,-174,520,col,0.75);
      disc(sun,-174,113,ivory);ring(sun,-174,132,ivory,2);
      for(let layer=0;layer<3;layer++) {
        const points=[[-X*2,Y*2]];
        for(let i=-19;i<23;i++)points.push([i*155-speed*(0.08+layer*0.09),
          -94+layer*99-n(i+40*layer)*((id===2?442:207)-layer*40)]);
        poly([...points,[2*X,2*Y]],mix(dusk,ink,layer*0.23+0.27));
      }
      for(let i=-15;i<22;i++) {
        const x=i*118-speed*0.45;
        if(abs(x)>X+360) continue;
        const h=0.44+0.87*n(i+32);
        if(id===2) {
          poly([[x-90,125],[x+24,80-h*310],[x+92,125]],fade(x-40,0,x+88,0,'#392772','#e6dcfb','#574092'));
          line([[x,49],[x+24,80-h*310],[x+92,125]],'#eaddff',3);
        } else tower(x,122,h,col,id);
      }
      rect(-2*X,119,4*X,2*Y,fade(0,119,0,Y,deep(dusk,0.58),ink));
      for(let i=0;i<56;i++){
        const z=frac(n(i)+u*0.1),x=(frac(n(i+92)-u*(0.04+z*0.35))*2-1)*X*1.36;
        const y=120+z*z*Y;
        line([[x,y],[x+125*z,y]],rgba(col,0.37),z*4+1);
      }
      // Each kingdom answers in its own language.
      for(let i=-12;i<24;i++) {
        const x=i*156-speed;
        if(abs(x)>X+380) continue;
        if(id===0) {
          const H=178+n(i)*170;
          line([[x,550],[x,155-H],[x+32,135-H],[x+90,135-H]],'#16213a',16);
          line([[x,550],[x,155-H],[x+32,135-H],[x+90,135-H]],'#68edff',events*6+1);
          glint(x+90,135-H,events*13);
        } else if(id===1) {
          const q=0.3+0.67*r(u,1.7+i*0.26,2.9+i*0.26);
          at(x,151+n(i)*107,q,u*0.32,()=>{
            for(let k=0;k<10;k++)at(0,0,1,tau*k/10,()=>ellipse(0,-46,19,57,fade(0,-92,0,0,ivory,'#f89048'),gold));
            disc(0,0,29,G());glint(0,0,18);
          });
        } else if(id===2) {
          const drop=r(u,2+i*0.18,3.3+i*0.18);
          at(x,90-drop*440,0.55+n(i)*0.65,drop*0.5,()=>{
            poly([[-65,65],[20,-261],[66,65],[0,123]],fade(-57,0,61,0,'#6053a8','#d5faff','#824dba'),ivory);
            line([[20,-261],[0,123],[66,65]],ivory,3);
          });
        } else if(id===3) {
          const h=134+43*cos(i*0.51);
          for(let j=0;j<9;j++) {
            const bend=65*sin(u*3+i+j)*0.17-55*events;
            line([[x+j*17,305],[x+j*17+bend,300-h]],gold,3);
            ellipse(x+j*17+bend,300-h,6,25,G());
          }
          if(i%3===0)at(x,40,1,0,()=>{
            rect(-7,0,14,270,ink);disc(0,0,25,gold);
            for(let k=0;k<4;k++)at(0,0,1,k*PI/2+u+events*5,()=>poly([[0,0],[-6,-108],[38,-98],[13,-42]],wine,gold,3));
          });
        } else {
          tower(x,205,1.4+sin(i)*0.64,col);
          banner(x+57,-197,0.7,wine,u+i);
        }
      }
      for(let i=0;i<62;i++){
        const x=(frac(n(i+52)-u*0.19)*2-1)*X*1.5,y=(frac(n(i+81)+u*0.13)*2-1)*Y*1.5;
        at(x,y,n(i)*1.4,t+i,()=>ellipse(0,0,3,10,id===1?'#ffa6ab':ivory));
      }
    });
    // The shadow passes over the realm before each crest bursts into colour.
    sky(rgba(ink,0.51-0.27*wake));
    const angle=q=>PI/2+0.6*sin(q*2+id)-wake*1.64;
    const flight=q=>[lerp(-X-154,0,r(q,0,1.6))+sin(q*1.7)*133+(X+420)*r(q,5.6,7),
      sin(q*2+id)*103-101*events+116*sin(q*3)*events];
    for(const j of sides) {
      const pts=Array.from({length:22},(_,i)=>{
        const q=u-1.54+i*0.072,[x,y]=flight(q);
        return [x+cos(angle(q))*j*43,y+sin(angle(q))*j*43];
      });
      S.ribbon(c,pts,22,col,0.8);
    }
    bug(...flight(u),0.78+events*0.98+0.4*wake,id,angle(u),u);
    burst(...flight(3.3),u-3.3,col,405,61);
    alpha(gate(u,0,0.6,5,6),()=>{
      const y=min(375,Y*0.72);
      rect(-230,y-42,460,83,fade(-230,0,230,0,'#0b081600',ink,ink,'#0b081600'));
      text(names[id],0,y,51,ivory);
      for(const j of sides)line([[151*j,y],[220*j,y]],gold,2);
    });
    if(u>6.3)at(lerp(-X*2,0,r(u,6.3,7)),0,1,0,()=>{
      poly([[-X,-Y],[X*1.1,-Y],[X*0.7,Y],[-X,Y]],fade(0,0,0,Y,col,deep(col,0.62)),gold,9);
    });
  }

  function silk(u) {
    const bind=r(u,2,7.5), restore=r(u,7,11.4);
    sky('#0a061a','#2c153e',ink);
    glow(0,0,900,'#a55aff',0.7);
    disc(0,0,303,ink);ring(0,0,304,'#ff516c',5);
    for(let j=0;j<6;j++) {
      const a=j*tau/6-PI/2+u*0.24;
      const R=329+(1-bind)*116;
      const q=polar(0,0,a,R);
      for(let k=1;k<9;k++){
        const d=R*k/9, v=polar(0,0,a,d);
        const points=[v,polar(0,0,a+PI/6,d*0.76),polar(0,0,a+PI/3,d)];
        alpha(r(bind*10,k-1,k),()=>line(points,'#fffbe6',2));
      }
      const [x,y]=q;
      line([[x,y],[x*(1-bind),y*(1-bind)]],gold,3);
      if(j!==5) bug(x,y,0.73,j,a-PI/2,t);
    }
    bug(0,lerp(-Y-100,0,r(u,0,3.2)),1.41,5,0,t);
    for(let i=0;i<6;i++) burst(...polar(0,0,i*tau/6,188),u-6-i*0.25,flags[i],366);
    if(restore)rose(0,0,restore*(295+1245*r(u,9,12)),u*0.19);
    motes(u,ivory);
  }

  function coronation(u) {
    const ignite=r(u,4,11), dawn=r(u,18,25), seat=r(u,17.3,19.2);
    const zoom=gate(u,8,15,20,26);
    const y=43, z=lerp(1.43,4.7,zoom);
    const center=y+zoom*970;
    const crownY=center-z*224;
    const sunY=lerp(55,-210,dawn);
    sky(mix('#090720','#4e3161',dawn),mix('#491d4a','#ffa34c',dawn),mix('#180c23','#ffe8b3',dawn));
    glow(0,sunY,860,gold,dawn);
    for(let i=0;i<42;i++)at(0,sunY,1,i*tau/42+u*0.037,()=>{
      poly([[0,0],[-41,-1530],[61,-1530]],rgba(ivory,0.17*dawn));
    });
    rose(0,sunY,415+65*dawn,u*0.048,ignite*6);
    // Towers on both sides send their oaths into the centre.
    for(const j of sides) {
      for(let k=0;k<8;k++) {
        const x=j*(293+k*139-90*zoom);
        tower(x,Y,2.1+0.46*cos(k*3),flags[(k+2)%5]);
      }
      for(let i=0;i<3;i++){
        const x=j*(266+i*86),y=260-i*127,index=i+(j===1?3:0);
        const col=flags[index],a=r(u,2+index*0.95,3+index*0.95);
        tower(x,y+336,1.2,col);
        if(a) {
          const q=[x*(1-a),lerp(y,-224,a)];
          const path=[[x,y],[lerp(x,q[0],0.5),lerp(y,q[1],0.5)-102],q];
          S.ribbon(c,path,34,col,1-zoom*0.86);
          glint(...q,44*a,col,u);
          burst(0,-224,u-3-index*0.95,col,360);
        }
      }
    }
    const g=416;
    rect(-X,g,X*2,Y,fade(0,g,0,Y,'#8e422f','#180f27',ink));
    for(let j=0;j<6;j++){
      const w=252+j*65;
      rect(-w,g+j*36,2*w,36,fade(0,g+j*36,0,g+j*36+36,gold,'#7d2935','#200c24'));
    }
    for(const j of sides) banner(j*(389+zoom*800),-Y-8,1.64+Y/860,wine,t);
    glow(0,0,690,ivory,ignite*0.65);
    at(0,center,z,0,()=>{
      // A split velvet mantle billows out from underneath the shoulders.
      for(const j of sides) at(0,-130,j,0,()=>{
        for(let k=0;k<16;k++) {
          const q=(m,h)=>[33+m*(3+h*6)+h*h*(29*sin(t*2+m*0.4)+dawn*60),h*(378+sin(m*0.29+t*2)*11)];
          const pts=Array.from({length:12},(_,i)=>q(k,i/11));
          const back=Array.from({length:12},(_,i)=>q(k+1,1-i/11));
          poly(pts.concat(back),mix('#4a0a21','#ce1635',0.56+0.43*sin(k*1.44+t*1.8)));
          line([pts[11],back[0]],gold,5);
        }
      },1);
    });
    robot(0,center,z,{arms:[0.18+0.82*dawn,0.18+2*dawn]});
    if(u<11)bug(0,-132+sin(u*2)*16,(0.87+ignite*0.31)*(1-r(u,8,11)),4,0,t);
    const forge=r(u,8.4,11.9);
    if(forge) {
      const s=lerp(3.22,z*0.6,seat)*forge;
      const y=lerp(-190,crownY,seat);
      glow(0,y-80,370,gold,0.62);
      for(let i=0;i<6;i++){
        const a=i*PI/3+t*0.86, q=polar(0,y-85,a,(321+74*zoom)*(1-seat));
        if(seat<1 && q[1]<y+67) {
          bug(...q,0.54*(1-seat)*(1-r(q[1],y-88,y+67)),i,a,t);
          glint(...q,28*(1-seat)*(1-r(q[1],y-88,y+67)),flags[i]);
        }
      }
      jewel(0,y,s);
      at(0,y,s,0,()=>{
        for(let j=-2;j<=2;j++){
          const col=flags[j+2];
          disc(j*18,-9,4.2,deep(col,0.63));
          disc(j*18,-9,3.3,col);disc(j*18-1,-10,1,ivory);
          glint(j*18,-9,14*max(0,sin(u*4+j*0.8))**11,col);
        }
      });
      glint(-20*s,y-84*s,48+27*sin(4*t));
      burst(0,crownY,u-19.1,gold,680,153,160);
      glow(0,crownY,700,ivory,gate(u,19,19.3,19.38,20.2)*0.85);
    }
    if(u>20) {
      for(let i=0;i<6;i++) {
        const a=i*PI/3+u*0.22;
        const q=polar(0,sunY*0.36,a,366);
        const [hx,hy]=q;
        const col=flags[i],v=u-22-i*0.49;
        alpha(gate(v,0,0.39,1.1,1.8),()=>{
          const dest=[hx*r(v,0,0.5),lerp(crownY-55,hy,r(v,0,0.5))];
          line([[0,crownY-55],dest],col,16);
          line([[0,crownY-55],dest],ivory,5);
          glint(...dest,54,col,a);
        });
        const orbit=gate(u,25.4,27.1,30,31.8);
        if(orbit) {
          const path=Array.from({length:23},(_,k)=>polar(0,sunY*0.36,a-(23-k)*0.023,367));
          S.ribbon(c,path,18*orbit,col,orbit);
          bug(...polar(0,sunY*0.36,a,367),0.53*orbit,i,a+PI,t);
        }
      }
      for(let i=0;i<21;i++){
        const x=(i%2?1:-1)*(154+0.56*X*n(i)), y=-Y*0.91+n(i+7)*0.55*Y;
        burst(x,y,u-20-i*0.76,flags[i%6],180+n(i)*95,52);
      }
      for(let i=0;i<150;i++){
        const x=(n(i)*2-1)*X+65*sin(u*1.8+i),y=(frac(n(i+100)+u*(0.09+n(i)*0.06))*2-1)*Y;
        at(x,y,0.45+n(i),t+i,()=>rect(-5,-7,10*abs(sin(i+t*4)),19,i%3?gold:'#fa3145'));
      }
    }
    motes(t,gold);
    alpha(r(u,31,33),()=>{
      const y=min(Y-102,399);
      rect(-X,y-100,2*X,Y,fade(0,y-100,0,y+68,'#10071f00',ink));
      text('KING-OHGER',0,y-8,100,ivory,'Plate',ink);
      text('E X   0 1    /    T H E   C R O W N   O F   S I X',0,y+58,21,gold,'Dial');
    });
  }

  if(t<16) hall(t);
  else if(t<31) seal(t-16);
  else if(t<66) realm(floor((t-31)/7),(t-31)%7);
  else if(t<78) silk(t-66);
  else coronation(t-78);
  for(const cut of [16,31,38,45,52,59,66,78])
    if(abs(t-cut)<0.38) sky(rgba(ivory,gate(t,cut-0.24,cut,cut,cut+0.38)*0.9));
}
