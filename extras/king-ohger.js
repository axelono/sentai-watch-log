// EX 01 · The Crown of Six. A royal procession on a circular stained-glass stage.
export const badge={selector:'#crown',anchor:190,gems:-15,target:-224,scale:0.6,glint:-262};
export const duration=228;
export const acts=[[0,'The vacant throne'],[31,'Five oaths'],[146,'Coronation']];
export const description='Five battles reveal one monster beneath the planet. The underground kingdom binds it in a web. Six allies crown the robot, which cuts the eclipse apart and returns to the throne.';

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
  function hall(u,occupied=false) {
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
        if(occupied){
          for(const d of sides)poly([[0,-276],[d*64,-205],[d*164,-8],[d*22,-13]],wine,gold,3);
          robot(0,-151,0.68,{fold:1,item:1,arms:[0.21,0.21],shine:0.29});
          for(const d of sides)banner(136*d,-296,0.6,wine,t);
        }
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
    if(u>8.7 && !occupied) {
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
      const emerge=r(u,12.24,14.97);
      if(emerge)borer(0,y-142+emerge*117,emerge*2.04,-PI/2,0.55+0.4*sin(u*6),0,0.57);
      glint(0,y-28,74*emerge,venom);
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

  // The same tunnelling machine crosses all five borders. The yellow blades
  // shear its outer shell away and expose the acid-green power line beneath.
  const venom='#95ff69', shell='#292640', rim='#a59abb';
  function borer(x,y,s,angle,bite,exposed,curl=0,segments=12,clock=t) {
    at(x,y,s,angle,()=>{
      const joint=k=>[k*62-2*k*curl,27*sin(k*0.65-clock*4)+curl*k*k*3];
      // Far to near, with a separate pivot for each pair of limbs.
      for(let k=segments;k>0;k--) {
        const [x,y]=joint(k);
        const z=1.04-k*0.048;
        at(x,y,z,0.22*cos(k*0.65-clock*4)+curl*k*0.075,()=>{
          for(const side of sides)at(0,0,1,0,()=>{
            const step=sin(clock*9+k*1.32);
            const tip=83+23*step;
            poly([[-21,-22],[2,-68],[tip,-103],[tip-44,-63],[16,-52],[13,-17]],
              ink,rim,3);
            line([[14,-65],[tip-20,-92]],venom,3);
          },side);
          ellipse(0,0,61,57,ink,rim,3);
          ring(0,0,39,'#574c75',7);
          line([[-52,0],[55,0]],venom,11);
          if(exposed<1 || k>6){
            const lift=k<=6?exposed:0;
            for(const d of sides)at(0,d*lift*(Y+370),1,d*lift*4,()=>{
              poly([[-46,0],[-31,-48],[-2,-74],[58,-64],[31,-27],[43,0]],
                fade(-11,-73,0,0,rim,shell,ink),ink,4);
              line([[-27,-36],[5,-55],[29,-51]],rim,3);
              line([[-9,-32],[8,-26]],venom,4);
            },d);
          }
        });
      }
      // Hinged mandibles bracket the eye. All weapons converge at (0,0).
      for(const d of sides)at(0,0,1,0,()=>{
        at(-20,-46,1,bite*0.59,()=>{
          poly([[37,-24],[-78,-40],[-143,4],[-175,57],[-96,11],[-85,31],[-47,10],[-52,27],[18,31]],
            fade(0,-42,0,24,rim,shell,ink),ink,6);
          line([[-143,7],[-76,-30],[-21,-19]],venom,4);
          poly([[-143,4],[-175,57],[-114,18]],'#e4ffb7');
        });
        poly([[0,0],[-67,-52],[-8,-100],[91,-106],[52,-62],[87,-11]],
          fade(0,-110,0,0,'#817197',shell,ink),ink,6);
        line([[-42,-57],[-9,-81],[59,-91]],rim,5);
        for(let i=0;i<3;i++)line([[15+i*12,-59],[9+i*12,-45]],venom,4);
      },d);
      disc(0,0,56,ink);ring(0,0,52,rim,5);
      for(let i=0;i<8;i++)at(0,0,1,i*PI/4-clock,()=>poly([[-7,-46],[7,-46],[0,-32]],venom));
      disc(0,0,33,venom);glow(0,0,122,venom,0.66);
      ellipse(-7,0,7,29,ink);glint(-16,-13,12);
    });
  }
  // A line of progressively shorter strokes sells the direction of a hit
  // even when a slow display drops the instant of contact.
  function cut(x,y,a,age,col,length=450) {
    if(age<0 || age>0.81)return;
    const f=p(age,0,0.81), end=length*(2*r(age,0,0.19)-1);
    at(x,y,1,a,()=>{
      for(let k=-2;k<=2;k++){
        const width=(k?7:28)*(1-f);
        const start=-length+length*1.62*f*f;
        poly([[start,18*k],[(start+end)/2,k*13-width],[end,k*8],[(start+end)/2,k*13+width]],
          rgba(k?col:ivory,1-f));
      }
    });
    glint(x,y,125*(1-f),col,a);
  }
  function fragments(x,y,age,col,count=27) {
    if(age<0 || age>1.85)return;
    for(let j=0;j<count;j++) {
      const a=n(30+j)*tau, v=143+383*n(77+j);
      const d=age*v, q=p(age,0.78,1.85);
      at(x+cos(a)*d,y+sin(a)*d+age*age*226,(1-q)*(0.28+n(99+j)),j+age*9,()=>{
        poly([[-22,2],[10,-16],[37,1],[14,9]],col,ivory,1.4);
        poly([[-22,2],[37,1],[14,9]],deep(col,0.7));
      });
    }
  }

  // Positions are keyed in seconds, in the same space for both actors,
  // their trails and the contact effects. Angles are in quarter turns.
  function pose(q,keys) {
    const i=keys.findLastIndex(k=>q>=k[0]);
    if(i<0)return keys[0].slice(1);
    const a=keys[i],b=keys[i+1];
    if(!b)return a.slice(1);
    const f=r(q,a[0],b[0]);
    return a.slice(1).map((v,j)=>lerp(v,b[j+1],f));
  }
  function duel(id,u) {
    const col=flags[id];
    const edge=X+243;
    // Each hero attacks with its own moving anatomy. Turn the wasp
    // tail-first and point the stag's horns directly into the jaws.
    const paths=[
      [[0,-edge,60,1,1],[1.3,-178,42,1,1],[1.89,-89,-231,1.1,0.68],[2.7,-221,-69,1.28,1.09],
        [3.42,-185,-3,1.56,1],[4.47,-245,-76,1,1],[5.7,-52,106,1.3,0.8],[7,edge,-238,1,1]],
      [[0,-edge,-70,1,1],[1.38,-204,91,1.3,1.08],[1.91,-244,133,1.57,0.74],[2.46,83,-174,1,0.46],
        [3.18,201,169,1.28,-0.6],[3.73,-133,-130,1.32,-0.5],[4.37,-192,-164,1.5,0.2],[5.33,-193,-93,1.3,0.8],[7,edge,-168,1,1]],
      [[0,-edge,69,1,1],[1.5,-176,-107,1.17,0.7],[2.04,-20,-246,1.32,0],[3.55,0,-206,1.76,0],
        [4.6,0,-244,1.41,0],[5.47,0,72,1.69,2],[6.9,0,Y+292,1.35,2]],
      [[0,223,-Y-248,1,2],[1.19,192,-133,1.21,2.11],[2.1,-182,74,1,-1.11],[2.81,-242,-66,1.26,-0.85],
        [3.7,-182,-133,1.33,-0.56],[4.43,76,-144,1.18,0.53],[5.04,225,-44,1.33,0.78],[6.99,edge,-281,1,1]],
      [[0,-edge,92,1.05,1],[1.29,-224,60,1.43,1],[2.08,-107,10,1.21,1],[2.43,-184,28,1.21,1],
        [3.58,-143,39,1.31,1],[4.3,3,104,1.51,0.35],[4.74,12,106,1.38,0],[5.36,0,-111,1.26,0],[7,0,-Y-200,0.55,0]]
    ];
    const enemies=[
      [[0,edge,28,1,0],[1.09,179,39,1,0],[1.97,41,40,1.13,0],[2.78,124,-24,0.95,0.06],
        [3.8,137,7,1,0],[4.45,170,18,1.16,0.11],[5.29,327,-151,1.08,-0.3],[6.8,edge,-50,1,-0.54]],
      [[0,edge,-270,1,-0.41],[1.53,120,-35,1,-0.11],[2.3,8,-52,1.12,0],[2.8,5,25,1.14,0.16],
        [3.51,18,4,1.18,0.05],[4.22,149,1,0.93,-0.22],[5.65,265,249,0.89,-0.65],[7,428,Y+300,0.76,-1]],
      [[0,edge,252,0.8,0.35],[1.66,147,79,0.94,0.34],[2.78,0,51,1.13,0.71],[4.82,0,51,1.13,0.71],
        [5.6,105,398,1.1,0.32],[6.56,edge,267,0.7,0]],
      [[0,edge,-273,1,-0.2],[1.7,99,23,1.05,0],[2.87,176,23,1.08,0.16],[3.42,96,125,1.05,-0.15],
        [4.17,-188,75,1.06,-1.68],[4.92,-129,-24,1.08,-2.24],[5.38,-73,174,1,-1.92],[6.88,-edge,320,0.78,-2]],
      [[0,edge,99,1,0],[1.33,166,38,1.03,0],[2.08,96,10,1.14,0],[2.43,30,28,1.14,0],
        [3.58,73,39,1.14,0],[4.3,128,-77,1.09,-0.73],[4.74,12,-100,1,-1],[5.4,0,-Y-400,0.86,-1]]
    ];
    const [x,y,s,a]=pose(u,paths[id]);
    const [hx,hy,z,b]=pose(u,enemies[id]);
    const hit=[4.41,3.48,5.06,5.36,2.05][id];
    const recoil=gate(u,hit-0.05,hit+0.02,hit+0.09,hit+0.46);
    at(11*recoil*cos(u*69),13*recoil*sin(u*45),1+0.08*recoil,0,()=>{
      for(const side of sides) {
        const trail=Array.from({length:21},(_,i)=>{
          const [x,y,s,a]=pose(u+(i-20)*0.033,paths[id]);
          return [x+cos(a*PI/2)*s*side*44,y+sin(a*PI/2)*s*side*44];
        });
        S.ribbon(c,trail,18,col,0.9);
      }
      const plates=id===0?0:id===1?r(u,3.5,4.49):1;
      const frozen=id===2?min(2.14,max(0,u-2.78)):0;
      const clock=t-frozen;
      const bite=id===4?1-r(u,1.67,2.08):0.5+0.44*sin(clock*4);
      borer(hx,hy,z,b*PI/2,bite,plates,0.68*sin(clock*1.25),12,clock);

      if(id===0) {
        // Dodge a green lance, then arc the signal back through the carapace.
        const fire=gate(u,1.45,1.77,2.18,2.44);
        alpha(fire,()=>{
          const q=[hx-(X+530)*r(u,1.55,1.93),hy];
          line([[hx,hy],q],venom,40*fire);
          line([[hx,hy],q],ivory,14*fire);
          glint(hx,hy,116*fire,venom);
        });
        const charge=gate(u,2.6,3.3,4.5,4.94);
        alpha(charge,()=>{
          for(const side of sides) {
            const target=[hx,hy];
            const point=[x-77*s,y+side*121*s];
            S.bolt(c,...point,...target,floor(t*20)+side*27,charge,'#55dbff');
            glint(...point,37,ivory);
          }
          for(let i=0;i<6;i++) {
            const k=r(u,3+i*0.19,3.45+i*0.19);
            ring(hx+i*54,hy,88*k,'#95efff',6);
            glint(hx+i*54,hy,40*k,'#92f7ff');
          }
        });
      } else if(id===1) {
        // Two intersecting scythe strokes, with the armour peeling away on the return pass.
        cut(-10,-46,-0.79,u-2.12,gold);
        cut(21,1,-0.81,u-3.31,ivory);
        cut(21,1,0.84,u-3.43,gold);
        fragments(25,7,u-3.51,shell);
        for(let i=0;i<40;i++) {
          const v=p(u,2.2+n(i)*1.22,6.45);
          if(v>0)at((n(i+77)-0.5)*1172*v,1020*v*v-650*v*n(i+81),sin(v*PI),v*10+i,()=>{
            ellipse(0,0,9,23,'#ffbfae',ivory);
          });
        }
      } else if(id===2) {
        // The ice grows from the feet towards the eye. The butterfly
        // folds into a dive and smashes the suspended block.
        const ice=gate(u,2.01,3.79,4.95,5.2);
        for(let i=0;i<12;i++){
          const rad=125+54*n(i),angle=i*tau/12;
          const q=polar(0,51,angle,rad);
          const k=r(ice,0.075*i,0.075*i+0.16);
          if(!k)continue;
          at(...q,k,angle+PI/2,()=>{
            poly([[-63,23],[0,-78],[63,25],[0,138]],fade(0,-78,0,138,'#e8feff','#8672d192','#99eaff60'),ivory,2);
            line([[0,-78],[0,132]],'#b9edff',3);
            glint(0,-68,15);
          });
        }
        if(u<5)glow(0,51,292,ivory,ice*0.35);
        cut(0,51,PI/2,u-4.96,ivory,793);
        fragments(0,51,u-5.07,'#99caff',54);
      } else if(id===3) {
        // A tether from the sting to the eye. Bank around the anchor and
        // sling the machine into the field, throwing up a wake of grain.
        const cable=gate(u,2.2,2.48,5.24,5.44);
        const tail=polar(x,y,(a+1)*PI/2,117*s);
        alpha(cable,()=>{
          const end=[lerp(tail[0],hx,cable),lerp(tail[1],hy,cable)];
          line([tail,end],ink,18);
          line([tail,end],gold,10);
          for(let j=0;j<13;j++) {
            const f=frac(j/13+t*1.4);
            disc(lerp(tail[0],end[0],f),lerp(tail[1],end[1],f),5,ivory);
          }
          for(let i=0;i<3;i++){
            const a=i*PI/3+t*2;
            const pts=Array.from({length:7},(_,k)=>polar(hx,hy,a+k*PI/3,49+i*16));
            line(pts,gold,4);
          }
        });
        burst(109,2,u-2.47,gold,191);
        fragments(-78,174,u-5.36,'#aa602b',40);
      } else {
        const grind=gate(u,1.89,2.09,3.76,4.37);
        alpha(grind,()=>{
          for(let i=0;i<35;i++){
            const d=frac(u*2.97+n(i)),a=i*2.4;
            const point=k=>[x+154+k*171*cos(a),y+k*325*sin(a)+k*k*48];
            line([point(d),point(d*0.68)],rgba(gold,1-d),5);
          }
          glint(x+152,y,80+29*sin(t*30),gold);
        });
        const lift=gate(u,4.55,4.94,5.54,6.49);
        alpha(lift,()=>{
          for(let i=0;i<41;i++){
            const x=(n(i)-0.5)*967,y=Y*(2*frac(i*0.1+t*1.3)-1);
            line([[x,y],[x,y-240]],rgba(i%2?gold:'#ff6880',0.46),2+n(i)*5);
          }
          cut(0,-50,PI/2,u-4.81,'#ff2244',Y*1.65);
        });
        burst(0,-133,u-4.92,gold,506);
      }
      bug(x,y,s,id,a*PI/2,u);
      const contact=pose(hit,enemies[id]);
      burst(contact[0]-(id===4?73:0),contact[1],u-hit,col,413,78);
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
    duel(id,u);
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

  // The rose window, the relief on the map table and the planetary web
  // share the same six spokes. The missing sixth capital is below ground.
  function stars(u) {
    sky('#06051a','#201141','#050822');
    for(let i=0;i<213;i++){
      const x=(frac(n(i)+u*0.004)*2-1)*X,y=(n(i+213)*2-1)*Y;
      if(i%21===0)glint(x,y,3+4*n(i+44)+2*sin(i+u*2));
      else disc(x,y,0.6+1.6*n(i+501),rgba(ivory,0.61+0.3*sin(t*2+i)));
    }
  }
  function wheel(x,y,s,a) {
    at(x,y,s,a,()=>{
      for(let i=0;i<6;i++)at(0,0,1,i*PI/3,()=>{
        poly([[-6,0],[4,-104],[45,-94],[18,-18]],i%2?wine:'#bd5b22',gold,3);
        for(let j=1;j<=4;j++)line([[0,-20*j],[11+j*6,-20*j]],gold,2);
      });
      ring(0,0,109,gold,4);disc(0,0,16,G());
    });
  }
  function bloom(x,y,s,angle) {
    if(s<=0)return;
    at(x,y,s,angle,()=>{
      for(let i=0;i<12;i++)at(0,0,1,i*PI/6,()=>{
        poly([[0,0],[-20,-52],[0,-81],[20,-52]],fade(0,-81,0,0,ivory,'#ff8f89','#c1295b'),gold,2);
        line([[0,-4],[0,-63]],'#fff2ac',2);
      });
      disc(0,0,16,G());
    });
  }
  function glacier(x,y,s,a) {
    at(x,y,s,a,()=>{
      poly([[-63,0],[-50,-160],[0,-288],[58,-153],[46,0]],fade(-60,0,60,0,'#42429b','#afe6ff','#864bc8'),ivory,2);
      poly([[-50,-160],[0,-288],[11,-101]],'#effcff');
      line([[-50,-160],[11,-101],[58,-153]],ivory,3);
      line([[0,-288],[11,-101],[-21,0]],ivory,2);
    });
  }
  function bastion(x,y,s,stride) {
    at(x,y,s,0,()=>{
      for(const d of sides)for(let i=0;i<2;i++){
        const a=stride+i*PI+(d>0?PI:0);
        const knee=[d*(172+i*95),32+22*cos(a)],foot=[d*(210+i*85)+48*sin(a),152-41*max(0,cos(a))];
        for(const [w,col] of [[43,ink],[31,'#8c5062'],[8,gold]])line([[d*87,0],knee,foot],col,w);
        disc(...knee,25,G());disc(...knee,13,wine);
        rect(foot[0]-49,foot[1]-23,98,28,ink);
        rect(foot[0]-43,foot[1]-21,86,9,gold);
      }
      for(let i=-2;i<=2;i++)tower(95*i,-5,1.3-abs(i)*0.29,wine);
      rect(-213,-92,426,120,fade(0,-92,0,26,gold,wine,ink));
      for(let i=-4;i<=4;i++)rect(i*45-12,-59,24,54,ink);
      for(const j of sides)banner(153*j,-145,0.88,wine,t);
    });
  }
  function capital(i,x,y,s,a,war) {
    at(x,y,s,a,()=>{
      const col=flags[i];
      for(let j=0;j<4;j++)ellipse(0,8-j*6,115-7*j,26,deep(col,0.64),gold,2);
      if(i===4)bastion(0,-58,0.33,war?t*6:0);
      else for(let k=-2;k<=2;k++){
        const h=0.47-0.08*abs(k);
        if(i===2)glacier(k*36,0,h,-0.16*k);
        else tower(k*37,-7,h,col,i);
        if(i===1)bloom(k*38,-23,0.26,t*0.46);
        if(i===3)wheel(k*42,-32,0.22,t*2);
      }
      if(war){
        const f=frac(t*0.63+0.28*i);
        const end=[67*sin(t*3+i),-118+29*cos(4*t+i)];
        line([[0,-43],end],col,5);glint(...end,12+8*sin(t*3+i));
        bug(...end,0.26,i,sin(t*3)*0.6,t);
        burst(52*sin(i+floor(t*0.63+0.28*i)), -53,1.6*f,col,64,13);
      }
    });
  }
  function relief(u) {
    hall(8.7);
    const open=r(u,0,2.4),dive=r(u,4.2,6);
    at(0,800*(1-open)+120+362*dive,0.56+open*0.44+dive*3,0,()=>{
      at(0,0,1,0,()=>rose(0,0,443,u*0.29),0.53);
      for(let j=0;j<5;j++) {
        const a=j*tau/5-PI/2-1.41*(1-r(u,0.6,4));
        const x=327*cos(a),y=180*sin(a);
        const active=r(u,0.7+j*0.38,1.5+j*0.38);
        line([[0,0],[x,y]],flags[j],active*8+1);
        if(active)capital(j,x,y,0.92*active,0,false);
      }
      glint(0,-180,dive*138,flags[0]);
    });
  }

  // Enter each battlefield at ground level. The camera crosses the
  // infrastructure the herald will use, then swings round to the impact.
  function siege(id,u) {
    const col=flags[id],run=r(u,0,4.8),impact=r(u,3.1,5.48);
    const dusk=['#193eb0','#ffb56d','#7666c2','#ee742a','#8f1e37'][id];
    sky(ink,dusk,light(col,0.83),ink);
    glow(0,-128,509,col,0.68);
    const sway=turn[id]*sin(u*1.4+id);
    const arc=[0,-112,478,201,41][id]*sin(u*PI/7);
    const P=space.aim([113*sway+arc,123+158*run+62*sin(u)+abs(arc),-2110+1640*run],[0,210+93*impact,51],0,{f:645});
    const draw=(pt,fn)=>{
      const q=P.proj(pt);
      if(q && q[2]>55)at(q[0],q[1],P.f/q[2],0,fn);
    };
    const shocks=gate(u,4.55,4.72,4.86,5.66);
    at(11*shocks*sin(68*u),10*shocks*cos(u*52),1,sway*0.21,()=>{
      const face=(pts,color,border)=>space.face(c,P,pts,color,border,2);
      face([[-5400,0,-2800],[5400,0,-2800],[5400,0,2100],[-5400,0,2100]],deep(col,0.8));
      for(let i=-10;i<=10;i++){
        const x=155*i;
        rect(x-78,-40,158,Y+340,fade(0,-40,0,260,deep(col,0.6),ink));
        tower(x,-40,0.7+1.4*n(i),col,id);
      }
      for(let z=900;z>=-2340;z-=135){
        for(const side of sides) {
          const h=id===3?18*(1+cos(z*0.008)):0;
          const pts=[[104,h,z],[1830,h,z],[1830,h,z-126],[104,h,z-126]];
          face(pts.map(([x,y,z])=>[side*x,y,z]),deep(col,0.52+0.17*sin(z)),rgba(col,0.74));
        }
      }
      if(id===4)draw([0,162+12*sin(6*t),80],()=>bastion(0,0,1,t*5));
      else draw([0,212,0],()=>borer(23*sin(u*4),84*(1-impact),1.25,PI/2,0.5+0.46*cos(t*3),id>1?1:0,1.1,7));
      const anchors=[];
      for(let j=0;j<10;j++)for(const d of sides){
        const z=210-270*j,x=d*(271+48*sin(j));
        const lift=184+128*n(443+j);
        const q=P.proj([x,lift,z]);
        if(q && q[2]>130)anchors.push(q.slice(0,2));
        draw([x,0,z],()=>{
          tower(0,0,lift/262,col,id);
          if(id===1)for(let i=0;i<4;i++)bloom(44*i-63,-67-i*26,1.37*r(u,1.8-j*0.19,3.34-j*0.18),u+i);
          if(id===2)glacier(0,0,1.62,-d*impact*1.2);
          if(id===3)wheel(0,-lift,1.24,d*(u*1.5+impact*10));
          if(id===4)banner(0,-lift,0.69,wine,t);
        });
      }
      const target=P.proj([0,214,0]).slice(0,2);
      for(const [i,q] of anchors.entries()){
        const lit=r(u,1.7+i*0.14,2.4+i*0.14);
        if(id===0 && lit){
          S.bolt(c,...q,...(anchors[i^1]||target),floor(17*t)+i,lit,'#4ceeff');
          if(impact)S.bolt(c,...q,...target,6*i+floor(t*19),impact,col);
        }
        if(id===3 && lit){
          const end=[target[0],target[1]-470*r(u,4.13,5.91)];
          line([q,[q[0]+(end[0]-q[0])*lit,q[1]+(end[1]-q[1])*lit]],gold,6);
        }
        if(id===2)cut(...q,1.3,u-2.44-0.24*i,ivory,372);
      }
      if(id===4){
        const f=r(u,0.6,3.05);
        const end=[0,135+700*cos(f*PI/2),-85-672*sin(f*PI/2)];
        for(let i=-3;i<4;i++)face([[i*24,132,-85],[i*24+22,132,-85],[i*24+22,end[1],end[2]],[i*24,end[1],end[2]]],i%2?wine:ink,gold);
      }
      if(id===3 && u>4.24)borer(0,152-1101*r(u,4.24,6.7),0.89+0.51*impact,PI/2,0.8,1,1.4,8);
      if(id===1)for(const d of sides)cut(0,-42,d*0.81,u-4.43-(d+1)*0.12,gold,854);
      burst(...target,u-4.67,col,541,95);
      if(id===2)fragments(0,0,u-4.48,'#d8eaff',75);
      const a=u*2.2;
      const fly=pose(u,[
        [0,-275,214,0.78,0.64],[1.6,100*sin(id+1),27,1.12,0.12],
        [3.4,-210*turn[id],-139,0.9,turn[id]],[4.72,0,13,1.23,-0.12],
        [6.96,turn[id]*175,id===2?239:-158,2.56,1.2*turn[id]]
      ]);
      bug(fly[0],fly[1],fly[2],id,fly[3],u);
    });
    if(id===1||id===2)for(let j=0;j<132;j++) {
      const x=X*(2*frac(n(j+31)+0.19*t)-1),y=Y*(2*frac(n(j+37)+0.36*t)-1);
      at(x,y,0.5+n(j)*impact,t*4+j,()=>ellipse(0,0,5,16,id===1?'#ffd8d8':ivory));
    }
    motes(t,ivory,85);
  }

  function rockGlobe(spin) {
    // The relief uses orthographic longitude and latitude. Cull the far
    // side before cutting the shell open, leaving a moving marble rim.
    const water=c.createRadialGradient(-89,-127,11,0,0,303);
    ['#94fff0','#2472ba','#241944'].forEach((v,i)=>water.addColorStop(i/2,v));
    disc(0,0,300,water);
    c.save();c.beginPath();c.arc(0,0,299,0,tau);c.clip();
    // Irregular coastlines in longitude and latitude, projected onto
    // the near hemisphere. Back-facing coastline points hug the limb.
    for(let i=0;i<21;i++){
      const lon=Math.atan2(sin(i*2.4+spin),cos(i*2.4+spin)),lat=(n(i+16)-0.5)*2.32;
      const w=0.17+n(i*65)*0.67,h=0.13+0.43*n(i+9);
      if(cos(lon)<-sin(w))continue;
      const project=(a,b)=>{
        const q=min(1.55,max(-1.55,b));
        return [300*(cos(a)<0?Math.sign(a):sin(a))*cos(q),300*sin(q)];
      };
      for(let k=0;k<3;k++){
        const coast=Array.from({length:63},(_,j)=>{
          const a=j*tau/63;
          const size=(0.83+0.14*sin(3*a+i)+0.12*cos(a*7)+0.1*n(j+i*70))*(1-0.23*k);
          return project(lon+w*size*cos(a),lat+h*size*sin(a));
        });
        poly(coast,['#227b77','#329878','#6cad76'][k],k===0?'#ace3bd':null,1.6);
      }
      if(cos(lon)>0.17)for(let k=-2;k<=2;k++){
        const [x,y]=project(lon+k*0.077,lat+0.01*k*k);
        const H=7+12*n(i*8+k);
        poly([[x-13,y],[x,y-H],[x+18,y]],'#548c78');
        poly([[x-5,y-H*0.55],[x,y-H],[x+7,y-H*0.55]],ivory);
      }
    }
    const depth=c.createRadialGradient(-73,-98,84,0,0,302);
    depth.addColorStop(0,'#92fffd18');depth.addColorStop(0.76,'#0d26303b');depth.addColorStop(1,'#0c1051ad');
    disc(0,0,300,depth);
    for(let i=0;i<43;i++){
      const a=spin*1.5+i*1.7;
      if(cos(a)>0)ellipse(295*cos(i)*sin(a),268*sin(i),16+48*n(i),2+8*n(31+i),'#fffaff55');
    }
    c.restore();ring(0,0,303,'#92fffa',6);
  }

  function underworld(u) {
    sky('#270c29','#db7329','#140821');
    const dive=r(u,0,7);
    const P=space.aim([180*sin(u*0.76),298+120*sin(u),-2458+1930*dive],[0,163,40]);
    const put=(point,draw)=>{
      const q=P.proj(point);
      if(q && q[2]>51)at(q[0],q[1],P.f/q[2],0,draw);
    };
    for(const d of sides)for(let i=-19;i<20;i++){
      const x=i*103;
      const y=Y*(0.33+n(i+115)*0.36);
      poly([[x-118,d*Y],[x,d*y],[x+153,d*Y]],'#311733','#ed963d',3);
    }
    for(let i=-6;i<=6;i++)put([95*i,0,420],()=>tower(0,0,0.8+n(22+i),'#b56123',1));
    for(let i=0;i<26;i++) {
      const z=638-i*125,x=317*sin(i*0.31+t*0.77);
      put([x,148+100*sin(i/3+t*2),z],()=>{
        disc(0,0,98,ink);ring(0,0,91,rim,9);ring(0,0,68,venom,4);
        for(const d of sides)line([[40*d,-23],[143*d,-99],[187*d,77]],ink,24);
      });
    }
    for(let i=0;i<14;i++)for(const d of sides) {
      const z=210-i*260;
      put([d*(243+70*n(i)),6,z],()=>{
        tower(0,0,1.04+n(i+37)*0.62,'#c4702b',1);
        for(const j of sides)at(j*68,-69,0.65,0,()=>glacier(0,0,0.58,j*0.14));
      });
      put([d*268,562,z],()=>poly([[-79,0],[0,233],[100,-91]],fade(0,0,0,232,ink,'#dc6020'),gold,3));
    }
    const trap=r(u,3.12,8.7);
    for(let i=0;i<12;i++){
      const a=i*tau/12+0.18*t;
      const end=polar(0,0,a,1910*r(trap,i*0.05,i*0.05+0.45));
      if(trap>0)line([[0,0],end],ivory,3);
    }
    for(let k=0;k<6;k++){
      const R=(52+64*k)*trap;
      if(R)line(Array.from({length:25},(_,i)=>polar(0,0,i*tau/24+0.18*t,R*(i%2?0.71:1))),ivory,2);
    }
    if(u>3)bug(0,lerp(Y+210,-42,r(u,3,6.9)),1.54,5,sin(t)*0.25,t);
    alpha(gate(u,0.2,1.2,6,7.2),()=>text('BUGNARAK',0,min(366,Y*0.73),63,ivory,'Plate',ink));
    motes(t,gold,152);
    glow(0,0,820,gold,r(u,8,11));
  }

  function planet(u) {
    stars(t);
    const pull=r(u,0,6.6),drill=r(u,8.6,11),extract=r(u,31.1,36.9);
    const open=gate(u,21.99,24.3,32.7,36.11);
    const R=1+3.2*(1-pull)+4.2*drill*(1-r(u,11,11.8))-0.52*extract;
    const spin=0.53*pull+t*0.099;
    const bank=0.58*sin(u*0.25);
    const center=R*257*(1-pull)+209*extract;
    const marker=j=>j*tau/5-PI/2+bank;
    at(0,center,R,0,()=>{
      glow(0,0,534,'#4dbbff',0.78);
      rockGlobe(spin);
      if(open){
        const rad=260*open;
        disc(0,0,rad,'#210f2e');ring(0,0,rad,gold,9);
        for(let k=0;k<48;k++) {
          const a=tau*k/48;
          at(...polar(0,0,a,rad),open,a-PI/2,()=>{
            poly([[-18,0],[0,-33-n(k)*36],[15,0]],k%2?'#663333':'#ad4a2a',gold,1);
            if(k%3===0)tower(0,-14,0.19,'#c4702b',1);
          });
        }
        at(0,0,open,0,()=>{
          for(let k=0;k<39;k++){
            const a=k*0.37+t*0.67;
            const d=42+3.6*k;
            const q=polar(0,0,a,d);
            line([q,polar(0,0,a+0.38,d+2)],ink,45);
            disc(...q,27,shell);ring(...q,25,rim,3);disc(...q,12,venom);
          }
          glow(0,0,236,'#fe9462',0.67);
          bug(0,0,0.64,5,0,t);
        });
      }
      for(let i=0;i<5;i++){
        const a=marker(i),q=polar(0,0,a,282);
        if(!extract) {
          const protrude=0.34+0.08*sin(i+t);
          borer(...polar(0,0,a+0.26,298),protrude,a+PI,0.64,1,2.32,6);
        }
        capital(i,...q,0.78,a+PI/2,!extract);
      }
      if(open)for(let j=0;j<5;j++) {
        const f=r(u,24.2+j*0.72,25.38+j*0.72);
        const q=polar(0,0,marker(j),272);
        const hit=[q[0]*(1-f),q[1]*(1-f)];
        line([q,hit],flags[j],17);
        line([q,hit],ivory,4);
        glint(...hit,29*f,flags[j]);
        const web=r(u,25.88+j*0.42,29.64);
        const target=polar(0,0,marker((j+2)%5),258*web);
        if(web) {
          const path=Array.from({length:26},(_,i)=>{
            const h=i/25;
            return [target[0]*h,target[1]*h+54*sin(h*PI)*(1-web)];
          });
          S.ribbon(c,path,21,flags[j],1);line(path,ivory,3);
          line([q,target],rgba(flags[j],web),6);
        }
      }
    });
    if(u>29.3) {
      const lift=r(u,29.35,35.8);
      for(let i=0;i<6;i++){
        const a=i*PI/3+t*0.33;
        const q=polar(0,center,a,R*259);
        const to=polar(0,-170*lift,a,396*lift);
        line([q,to],flags[i],6);
        if(lift)bug(...to,0.54*lift,i,a+PI/2,t);
      }
      const yank=r(u,31.2,36.7);
      if(yank) {
        const y=center-450*yank;
        for(let k=0;k<33;k++) {
          const f=k/32,a=f*PI*2.4+t*0.27;
          const w=yank*(36+331*f);
          const q=[cos(a)*w,y+sin(a)*w*0.69];
          const next=f+1/32,aa=next*PI*2.4+t*0.27;
          const end=[cos(aa)*yank*(36+331*next),y+sin(aa)*yank*(36+331*next)*0.69];
          line([q,end],ink,102*yank);
          disc(...q,57*yank,ink);ring(...q,50*yank,rim,6*yank);
          disc(...q,20*yank,venom);
        }
        borer(0,y,1.98*yank,-PI/2,0.8,1,1.6,8);
        fragments(0,center,u-32.2,wine,54);
      }
      burst(0,center,u-31.6,gold,588,98);
    }
    if(u<11)glow(0,0,1551,ivory,0.53*drill);
  }

  // The camera finds the same carpet a second time, now between the
  // standards of the six allies. Lead the procession down from orbit.
  function procession(u) {
    const zoom=r(u,0,5);
    if(u<5) {
      stars(t);
      at(0,185,0.62+5*zoom,0,()=>rockGlobe(t*0.15));
      for(let i=0;i<6;i++) {
        const q=polar(0,78,PI*i/3-u,265-143*zoom);
        S.ribbon(c,Array.from({length:24},(_,k)=>[q[0]+sin(k/13+i)*2*k,q[1]-k*32]),27,flags[i],1);
        bug(...q,0.63+0.4*zoom,i,PI,u);
      }
      glow(0,0,1650,ivory,zoom*0.9);
    } else {
      hall((u-5)*1.21);
      for(let k=0;k<74;k++) {
        const v=frac(n(k+74)+u*0.29),side=k%2?1:-1;
        const x=side*(136+v*v*X*1.08),y=sin(k+u)*110-v*Y*0.55;
        if(v>0.06 && abs(x)<X+155)bug(x,y,0.09+v*v*0.54,k%6,-side*0.87,t+k);
      }
      sky(rgba(ivory,1-r(u,5,5.76)));
    }
  }
  function breach(u) {
    const launch=r(u,4.1,8.5),ascent=r(u,8,15.3);
    stars(t);
    at(0,1000-628*ascent,2.26-1.57*ascent,0,()=>rockGlobe(u*0.34));
    const shatter=r(u,1.3,5.2);
    if(shatter<1) {
      for(let j=0;j<12;j++)at(0,0,1,j*PI/6,()=>{
        const d=shatter*(Y+X);
        at(0,-d-37,1,shatter*(j%2?-1:1)*1.8,()=>{
          poly([[0,0],[-632,-2300],[632,-2300]],'#280e24',gold,8);
          for(let k=1;k<10;k++){
            const y=-123*k;
            poly([[0,y-112],[-19*k,y],[0,y+67],[19*k,y]],deep(flags[j%6],0.34),gold,3);
          }
        });
      });
    }
    if(u<6.4)borer(0,-536+279*sin(u*0.73),1.71,-PI/2,0.7,1,1.22);
    for(let i=0;i<6;i++)fragments(0,0,u-1.47-i*0.32,flags[i],34);
    for(let i=0;i<132;i++){
      const x=(2*n(i)-1)*X,y=(2*frac(n(i+241)+u*0.76)-1)*Y;
      line([[x,y],[x,y+134*launch]],rgba(ivory,launch*0.52),2);
    }
    const s=1.11-0.48*launch+0.36*ascent,y=163-340*launch+182*ascent;
    for(const j of sides) {
      const x=j*57*s;
      S.ribbon(c,[[x,y+230*s],[x*1.52,y+330*s],[x*3,Y+490]],51,gold,launch);
      glow(x,y+239*s,158,gold,launch);
    }
    robot(0,y,s,{arms:[0.18+launch*0.62,0.34+launch*2.64],item:1,shine:0.49});
    burst(0,280,u-4.2,gold,552);
    for(let j=0;j<6;j++) {
      const q=polar(0,y,j*PI/3+u*1.49,302+66*sin(u));
      if(launch)bug(...q,launch*0.53,j,0,t);
    }
  }
  function throne(u){
    // Return to the original vanishing point and occupy the vacant seat.
    hall(11.6-2.9*r(u,6,12),true);
    alpha(r(u,5.1,7.3),()=>{
      const y=min(Y-99,396);
      rect(-X,y-101,2*X,Y,fade(0,y-101,0,y+70,'#10071f00',ink));
      text('KING-OHGER',0,y-8,96,ivory,'Plate',ink);
      text('E X   0 1    /    T H E   C R O W N   O F   S I X',0,y+58,21,gold,'Dial');
    });
  }


  // Last strike. The sword and all six afterimages are pivoted at the
  // wrist of the same HQ arm, even through the overhead swing.
  function lastStrike(u) {
    const hit=7.1,split=r(u,7.52,9.17),recover=r(u,9.3,11.7);
    const surge=gate(u,5.4,6.92,7.43,8.73);
    const arm=0.49+1.57*r(u,1.9,5.2)+0.13*surge-1.61*recover;
    const hand=[83+3*cos(arm)+165*sin(arm),-135-3*sin(arm)+165*cos(arm)];
    const rotation=q=>0.22+0.22*r(q,2,5.4)-1.51*r(q,6.49,hit)
      -0.30*r(q,7.37,7.82)+1.05*r(q,8.2,10.1);
    const blade=gate(u,1.25,4.47,9.23,11.55);
    // On wider frames the blade tips into depth as it passes overhead.
    // Keep the point and its wake in the shot on the same projection.
    const reach=q=>1-0.23*(1-r(Y,500,637))*(1-r(abs(rotation(q)),0.38,0.93));
    const camera=1+surge*0.14+0.5*recover;
    const kick=gate(u,7.08,7.16,7.23,7.88);
    const bottom=171-recover*138;
    const ground=(bottom+255)*camera+10*kick*cos(u*79);
    sky('#0f0a22',mix('#39214b','#f57e50',split),mix('#581b3b',ivory,split));
    const y=-205;
    const fly=r(u,0.1,2.7), strain=r(u,1.14,6.63);
    const dissolve=r(u,4.7,6.55);
    // The eclipse forces its way out of the six-sided seal above the city.
    const radius=249+132*fly;
    glow(0,y,797,split?gold:'#7738b4',0.74);
    for(let i=0;i<60;i++){
      const a=i*tau/60+0.12*u;
      poly([polar(0,y,a-0.014,2300),polar(0,y,a,154),polar(0,y,a+0.014,2300)],rgba(gold,0.06+split*0.21));
    }
    rose(0,y,radius,0.09*t);
    disc(0,y,radius*0.89,rgba(ink,1-split));
    at(0,ground+87,0.59,0,()=>{
      rockGlobe(t*0.24);
      for(let i=0;i<5;i++)capital(i,...polar(0,0,i*tau/5-PI/2,291),0.56,i*tau/5,false);
    });
    for(let i=0;i<6;i++){
      const q=polar(0,y,i*PI/3+u*0.54,332);
      if(u<6)bug(...q,0.64*(1-dissolve),i,t,t);
    }
    if(split)for(const j of sides)at(j*split*X*1.1,y+split*52,1,j*split*0.58,()=>{
      c.beginPath();c.rect(0,-501,j*475,1002);c.clip();
      disc(0,0,327,rgba(ink,1-split));ring(0,0,326,gold,7);
    });
    // The two halves follow the actual angle of the blade through the eye.
    const plane=rotation(hit);
    const foeY=y-(1-fly)*(Y+107)+31*sin(u*3)*(1-strain);
    const size=fly*(1+0.37*strain);
    if(fly>0 && split<1)for(const side of sides){
      const dx=cos(plane)*side*(X+339)*split,dy=sin(plane)*side*459*split;
      at(dx,foeY+dy,1,plane+side*split*0.52,()=>{
        c.beginPath();c.rect(0,-2500,side*2500,5000);c.clip();
        c.rotate(-plane);
        borer(0,0,size,-PI/2,0.19+0.39*sin(5*u)+0.41*strain,1,1.61,7);
        if(u>hit) {
          c.rotate(plane);
          rect(-8,-1186,16,1357,ivory);
        }
      });
    }
    // Each strand of spider silk transfers its colour to the weapon.
    const h=[hand[0]*camera,(bottom+hand[1])*camera];
    for(let i=0;i<6;i++) {
      const a=i*PI/3+t*0.23;
      const v=polar(0,y,a,217+38*sin(u*1.8));
      const f=r(u,1.16+i*0.48,2.76+i*0.48);
      const point=[lerp(v[0],h[0],f),lerp(v[1],h[1],f)-229*sin(f*PI)];
      alpha(1-dissolve,()=>{
        if(f<1) {
          const q=polar(0,y,a+PI/3,217+38*sin(u*1.8));
          line([v,[0,y],q,v],rgba(flags[i],0.8*(1-f)),4);
          glint(...point,27,flags[i]);
        }
        if(f>0){
          const pts=Array.from({length:19},(_,k)=>{
            const v=k/18;
            return [lerp(point[0],h[0],v)+78*sin(v*PI)*sin(i+t*3),lerp(point[1],h[1],v)];
          });
          S.ribbon(c,pts,17,flags[i],1);
        }
      });
      burst(...h,u-2.76-i*0.48,flags[i],111,16);
    }
    at(12*kick*sin(u*119),10*kick*cos(u*79),camera,0,()=>{
      at(0,bottom,1,0,()=>{
        for(const side of sides)at(0,0,side,0,()=>{
          for(let i=0;i<12;i++){
            const hem=j=>[98+j*12+36*sin(u*4+j*0.15),236-16*cos(t*5+j*0.55)];
            poly([[16,-136],[74,-133],hem(i+1),hem(i)],mix(wine,'#fc284c',0.5+0.46*sin(i*1.5+t*3)));
            line([hem(i),hem(i+1)],gold,4);
          }
        },1);
        robot(0,0,1,{arms:[0.37+0.69*surge,arm],item:1,shine:surge});
        if(!blade)return;
        glow(...hand,187,gold,blade);
        const trail=gate(u,6.53,6.93,7.44,8.24);
        if(trail)for(let i=0;i<6;i++) {
          const pts=Array.from({length:36},(_,k)=>{
            const q=u-(35-k)*0.024;
            return polar(...hand,rotation(q)-PI/2,(189+i*39)*reach(q));
          });
          S.ribbon(c,pts,26,flags[i],trail);
        }
        at(...hand,blade,rotation(u),()=>{
          // Double bevel, glass centre and the six gems in the guard.
          poly([[0,-457],[-37,-331],[-25,-99],[0,-57],[25,-99],[37,-331]],G(),ink,7);
          poly([[0,-444],[-29,-333],[-17,-111],[0,-84]],ivory);
          poly([[0,-444],[29,-333],[17,-111],[0,-84]],'#d36824');
          poly([[0,-402],[-14,-313],[0,-101],[14,-313]],wine,gold,3);
          rect(-8,-72,16,108,ink);disc(0,32,12,gold);
          for(const d of sides)at(0,-58,d,0,()=>{
            poly([[0,-21],[62,-40],[102,-93],[85,-21],[0,14]],G(),ink,4);
            for(let j=0;j<3;j++) {
              const q=[25+j*22,-14-j*8];
              disc(...q,10,ink);disc(...q,7,flags[j+(d===1?3:0)]);
            }
          },1);
          glint(0,-417,31+surge*30);
          glint(0,-74,29);
        },blade*reach(u));
      });
    });
    // Hold contact briefly. The fractures and sunlight follow the same cut.
    cut(0,y,plane-PI/2,u-6.99,ivory,Y+X);
    if(u>=hit) {
      glow(0,y,672,ivory,0.91*(1-r(u,7.17,7.72)));
      fragments(0,y,u-7.51,shell,62);
      for(let i=0;i<6;i++){
        const q=polar(0,y,i*PI/3,111);
        burst(...q,u-7.6-i*0.12,flags[i],496,46);
      }
    }
    motes(t,gold,123);
  }


  function coronation(u) {
    const ignite=r(u,4,11), dawn=r(u,18,25), seat=r(u,17.3,19.2);
    const zoom=gate(u,8,15,20,26);
    const y=43, z=lerp(1.43,4.7,zoom);
    const kneel=1-r(u,19.46,25.18);
    const center=y+zoom*970+kneel*(1-zoom)*107;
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
        tower(x,424,2.1+0.46*cos(k*3),flags[(k+2)%5]);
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
    robot(0,center,z,{fold:kneel,arms:[0.18+0.82*dawn,0.18+2*dawn]});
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
    if(u>19)for(let i=0;i<6;i++){
      const q=polar(0,crownY,i*PI/3+u*0.36,2031);
      const light=gate(u,19.55+0.4*i,20.2+0.4*i,24.6,25.94);
      alpha(light,()=>{
        line([[0,crownY-56],q],flags[i],32);
        line([[0,crownY-56],q],ivory,6);
      });
    }
    motes(t,gold);
  }

  if(t<16) hall(t);
  else if(t<31) seal(t-16);
  else if(t<37) relief(t-31);
  else if(t<107){
    const i=floor((t-37)/14), u=(t-37)%14;
    if(u<7)siege(i,u);
    else realm(i,u-7);
  }
  else if(t<118)planet(t-107);
  else if(t<129)underworld(t-118);
  else if(t<146)planet(t-107);
  else if(t<158)procession(t-146);
  else if(t<184)coronation(t-158);
  else if(t<200)breach(t-184);
  else if(t<216)lastStrike((t-200)*0.75);
  else throne(t-216);
  for(const cut of [16,31,37,44,51,58,65,72,79,86,93,100,107,118,129,146,158,184,200,216])
    if(abs(t-cut)<0.38) sky(rgba(ivory,gate(t,cut-0.24,cut,cut,cut+0.38)*0.84));
}
