// Kakuranger · The Midnight Procession. Centimetres in the shop and street.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,svgEl,pageLayer,lerp,mix:tint}=kit;
  const {space,model:M,tau,theatre,box,ring,disc,glow,rgba,poly,line,noise,frac,rise}=kit.canvas;
  const {mats,block,move,join,ball,lathe,turn}=M,{app,add,mul}=M.vec;
  const {sin,cos,abs,PI,max,min,hypot,floor}=Math;
  const lite=kit.canvas.lightSet(),ACT2=65,ACT3=195,END=283;
  const both=[-1,1],five=[0,1,2,3,4],O=[0,0,0],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const cache=new Map(),memo=(id,f)=>{if(!cache.has(id))cache.set(id,f());return cache.get(id);};
  const colors=['#ff394a','#effaff','#2c99ff','#ffc92f','#5e4c83'],sun='#ffd48b',ice='#cdfbff';
  const wood=mats.matte('#76372a'),lacquer=mats.paint('#b64829'),gold=mats.metal('#ffbd4e'),
    steel=mats.metal('#e4effb'),iron=mats.metal('#373553'),
    fire=mats.glow('#fff1ac');
  const windowAt=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  const ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a)));
  const at=(m,x=0,y=0,z=0,r=O,s=1)=>move(m,{at:[x,y,z],turn:r,scale:s});
  const bar=(w,h,d,m,x=0,y=0,z=0,r)=>at(block(w,h,d,m,{bevel:0,y:-h/2}),x,y,z,r);
  const cyl=(r,h,m,n=lite?7:12)=>lathe([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],n,m,{hard:true});

  function stage(b,eye,target,f=692,dark=false){
    const P=space.aim(eye,target,0,{f,near:4}),list=[];
    const L=M.lamps({amb:dark?.37:.53,sun:{dir:[-.6,.74,-.38],col:dark?'#a4baff':'#ffe0a5',power:1.25},
      sky:dark?'#a2aaff':'#eaf8ff',ground:dark?'#956ace':'#dd876b',
      haze:[dark?'#413472':'#ffdda5',dark?620:835,dark?4300:3500,.86]});
    const opts={beams:M.beams(L,eye)};
    if(lite){
      // The camera rolls through a full turn. A signed cosine would invert the culling box.
      const matrix=b.getTransform(),px=hypot(matrix.a,matrix.b),edge=hypot(b.canvas.width,b.canvas.height)/(2*px)+38;
      opts.lean={x0:-edge,x1:edge,y0:-edge,y1:edge,px};
    }
    function put(m,p=O,r=O,s=1,look){
      if(s<=.001)return;
      for(const face of M.faces(b,P,m,{at:p,R:r.length===9?r:turn(...r),scale:s},null,look?{...opts,look}:opts))list.push(face);
    }
    function flush(){M.paint(list);list.length=0;}
    function path(ps,col,w){
      const q=ps.map(P.proj);if(q.every(Boolean))line(b,q,col,w);
    }
    function light(p,r,col,a){
      const q=P.proj(p);if(q&&a>0)glow(b,q[0],q[1],min(1320,r*f/q[2]),col,a);
    }
    return {b,P,L,put,flush,path,light};
  }

  const tex=(id,w,h,f)=>memo(id,()=>M.texture(w,h,f));
  function local(g,x,y,z=1,a=0){
    g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);g.lineJoin='round';g.lineCap='round';
  }
  function wash(g,a,b,cols){
    const grad=g.createLinearGradient(0,a,0,b);
    cols.forEach((c,i)=>grad.addColorStop(i/(cols.length-1),c));return grad;
  }
  function grain(c,X,Y){
    const rice=tex('fibre',384,384,g=>{
      for(let i=0;i<19000;i++){
        const x=384*noise(i),y=384*noise(i+119);
        box(g,x,y,i%12===0?9:2,1,i%2?'#56361926':'#fff6d746');
      }
    });
    c.save();c.globalAlpha=.21;c.scale(1.38,1.38);
    c.fillStyle=c.createPattern(rice,'repeat');c.fillRect(-X,-Y,2*X,2*Y);c.restore();
  }

  const {mix:mid}=M.vec;
  const ink='#100f25',cream='#ffe5ad',red='#ff4938',aqua='#58ebff',violet='#ad78ff';
  const soot=mats.matte(ink),tile=mats.paint('#22385d'),white=mats.matte('#fff4db'),
    vermilion=mats.paint('#ec3431'),cyan=mats.glow(aqua),ruby=mats.glow('#ff5035'),black=mats.matte('#241c36');
  const neon=[red,aqua,sun,'#e579ff','#68ffd4'];
  const beam=(a,b,r,m)=>M.tube([a,b],r,lite?4:7,m);
  const oval=(x,y,z,w,h,d,m,n=9)=>at(ball(1,m,n,lite?4:6),x,y,z,O,[w,h,d]);
  const text=(g,v,x,y,size,col,font='serif')=>{
    g.font='900 '+size+'px '+font;g.textAlign='center';g.fillStyle=col;g.fillText(v,x,y);
  };
  function camera(t,keys){
    for(let i=1;i<keys.length;i++)if(t<keys[i][0]){
      const [a,p,q,f=638]=keys[i-1],[z,r,s,h=638]=keys[i],v=rise(t,a,z);
      return [mid(p,r,v),mid(q,s,v),lerp(f,h,v)];
    }
    return keys[keys.length-1].slice(1);
  }
  function world(b,cam,day=false){return stage(b,cam[0],cam[1],cam[2]||638,!day);}
  function pin(o,points,pic,alpha=false,n=4){
    if(points.some(p=>o.P.view(p)[2]<6))return;
    M.pin(o.b,o.P,points,pic,{nu:n,nv:n,alpha,steady:true});
  }
  function poster(o,x,y,z,w,h,pic,alpha=false){
    pin(o,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+w*i/2,y+h*j/2,z]),pic,alpha,2);
  }
  function shade(o,x,y,z,w,d,col='#07051a9f'){
    const p=seq(22,j=>o.P.proj([x+w*sin(j*tau/22),y,z+d*cos(j*tau/22)]));
    if(p.every(Boolean))poly(o.b,p,col);
  }
  function spray(g,p,t,r,col,n=58){
    if(!p||t<=0||t>=1)return;
    g.save();g.globalAlpha*=1-t*t;
    for(let i=0;i<n;i++){
      const h=i*2.4,s=r*(.13+noise(i))*(1-(1-t)**3);
      const x=p[0]+s*cos(h),y=p[1]+s*sin(h)+t*t*r*.36;
      line(g,[[x,y],[x+cos(h)*r*.12*(1-t),y+sin(h)*r*.12*(1-t)]],col,1+5*noise(i+17));
    }
    g.restore();
  }
  function smoke(g,p,t,r,col=ice){
    if(!p||t<0||t>1)return;
    for(let j=0;j<24;j++){
      const x=p[0]+r*noise(j)*sin(j*9)*t,y=p[1]+r*t*(cos(j*4)-.6);
      glow(g,x,y,r*(.12+.45*t),col,.84*sin(t*PI));
    }
  }
  function sky(b,t,day=false){
    box(b,-2000,-1700,4000,3400,wash(b,-706,533,day?['#5974ab','#ffb677','#ffeca7','#9b80a5']:['#06071a','#15164c','#684492','#cb6285']));
    const x=116+107*sin(t*.06),y=-239+23*cos(t*.23);
    glow(b,x,y,458,day?sun:ice,.62);
    disc(b,x,y,129,day?'#fff9bd':'#ffe7bf');
    for(let j=0;j<37;j++){
      const a=j*2.4,r=noise(j+2)*100;
      disc(b,x+r*sin(a),y+r*cos(a),noise(j)*22,'#b8716c18');
    }
    for(let j=0;j<21;j++){
      const u=2420*frac(noise(j)+t*.013)-1210,v=886*noise(j+26)-640;
      for(let k=0;k<3;k++)line(b,[[u-k*23,v+13*k],[u+61+88*noise(j+k),v+13*k]],day?'#fff3cb9c':'#746dba77',6+k);
    }
    const skyline=tex('sky',1700,590,g=>{
      for(let j=0;j<60;j++){
        const x=j*30,h=69+385*noise(j),y=588-h;
        box(g,x,y,62,h,'#171533');box(g,x+6,y-24,32,27,ink);
        box(g,x+12,y-58,2,60,ink);disc(g,x+13,y-58,2,red);
        for(let k=0;k<32;k++)for(let i=0;i<3;i++)
          if(noise(400*i+91*j+k)>.53)box(g,x+4+i*9,y+8+k*14,5,6,noise(i+2*j)>.4?'#6561a0':sun);
      }
    });
    for(let j=-1;j<=1;j++)b.drawImage(skyline,j*1700-848,28);
    box(b,-1900,612,3800,1111,ink);
  }
  function rain(g,t,k=1){
    if(k<=0)return;
    g.save();g.globalAlpha=k;
    for(let i=0;i<(lite?99:175);i++){
      const y=2260*(frac(noise(i)+t*(.93+noise(i+53)*.77))-.5),x=2280*(frac(noise(i+37)-t*.12)-.5);
      line(g,[[x,y],[x-3,y+13+noise(i)*35]],i%3?'#a1e7ff52':'#fbd1ff70',i%5?1:2);
    }
    g.restore();
  }
  // Flat artwork is confined to shop signs, wet pavement and the scroll.
  // All four corners ride the same hinge as their building.
  function facade(i){
    return tex('store'+i,480,620,g=>{
      const col=neon[i];
      box(g,0,0,480,620,wash(g,0,618,['#282440','#483957','#17213f']));
      for(let j=0;j<90;j++)box(g,0,j*8,480,2,'#070b233a');
      for(let x=22;x<467;x+=111){
        box(g,x,32,94,183,ink);
        for(let j=0;j<2;j++)for(let k=0;k<2;k++){
          const u=x+6+j*42,y=38+k*86,warm=noise(x+k+i)>.57;
          box(g,u,y,38,81,warm?wash(g,y,y+81,[cream,'#bc6261']):'#29436c');
          for(let l=0;l<6;l++)box(g,u+5*l,y,2,80,'#201d4036');
        }
        box(g,x,191,100,7,'#777990');
        for(let j=0;j<9;j++)box(g,x+j*12,161,3,54,ink);
      }
      box(g,6,244,468,118,ink);box(g,17,254,446,97,col);
      box(g,23,261,434,83,i%2?'#15163f':'#ffecbf');
      text(g,['骨 董','ゲーム','食  堂','写  真','東 京'][i],236,322,61,i%2?col:ink);
      text(g,['ANTIQUES','ARCADE','RAMEN','CAMERA','24 HOURS'][i],240,339,14,i%2?cream:ink,'monospace');
      for(let x=16;x<460;x+=150){
        box(g,x,367,144,250,ink);box(g,x+6,375,130,226,wash(g,370,605,['#343471',col,ink]));
        if(i%2===0)for(let j=0;j<33;j++)box(g,x+7,376+j*7,128,5,'#373857dc');
        for(let j=0;j<6;j++)box(g,x+17+j*21,382,4,225,'#070b267a');
        box(g,x+9,477,125,6,ink);
      }
      for(let j=0;j<3300;j++)box(g,480*noise(j),620*noise(j+351),3,2,'#ffe0af1e');
    });
  }
  function road(){
    return tex('wet',768,1024,g=>{
      box(g,0,0,768,1024,wash(g,0,1024,['#181630','#25203b','#111029','#211d3b']));
      for(let i=0;i<13000;i++){
        const x=noise(i)*768,y=noise(i+151)*1024;
        box(g,x,y,1+25*noise(i+29),noise(i+14)*4,i%4?'#75729f21':'#00001445');
      }
      for(const d of both){
        box(g,384+d*239,0,5,1024,'#a994a5');
        for(let j=0;j<10;j++)box(g,384+d*302,106*j,66*d,5,ink);
      }
      for(let j=0;j<4;j++)box(g,381,j*256,6,84,'#dec5a4');
      for(let j=-3;j<=3;j++)box(g,365+j*68,858,41,119,'#b2a8b7');
      for(let i=0;i<13;i++)ring(g,478,471,i*3,'#111634',2);
    });
  }
  function city(o,t,{fold=0,begin=0,rows=8,wet=true,stamp=0}={}){
    const z0=o.P.pos[2],f=fold*PI*.5;
    if(wet){
      const y=o.P.horizon;
      box(o.b,-1940,y,3880,2300,wash(o.b,y,y+770,['#422f55','#231e39','#100f25']));
      // The two shop rows share a fixed street grid. Clip individual
      // texture cells at the near plane when the camera crosses a tile.
      for(let j=4;j>=0;j--){
        const a=900*(floor(z0/900)+j),z=a+900;
        M.pin(o.b,o.P,[[-470,0,a],[470,0,a],[470,0,z],[-470,0,z]],road(),
          {nu:j<2?(lite?3:5):1,nv:j<2?(lite?6:12):2,steady:true});
      }
    }
    for(let j=begin+rows-1;j>=begin;j--){
      const z=440*j+220;
      if(z+248<z0||z-z0>(lite?2750:3900))continue;
      for(const d of both){
        const i=(j+(d===1?2:0)+50)%5,h=531+86*cos(j*5+d);
        const angle=d*f,rot=turn(0,0,angle);
        const map=(x,y,u)=>add([d*432,0,z],app(rot,[d*x,y,u]));
        const building=memo('storeMesh'+d+i,()=>join(
          bar(450,553,432,tile,d*230,276,0),...seq(lite?2:5,l=>bar(276,49,7,l%2?iron:navy,d*212,82+l*84,-218)),...seq(lite?0:5,k=>bar(3,61,132,iron,d*4,74+98*k,0)),bar(473,21,438,iron,d*221,555),
          bar(60,21,436,wood,-d*20,220),bar(17,6,420,mats.glow(neon[i]),-d*48,211),
          bar(14,583,15,iron,-d*3,291,211),bar(110,73,117,iron,d*85,594,-63),
          bar(18,176,65,tile,-d*25,346,150),bar(20,152,54,mats.glow(neon[i]),-d*26,346,150)));
        if(z-z0>(lite?765:1050))o.put(memo('farBlock'+i,()=>join(bar(412,556,416,tile,0,278),bar(421,33,410,mats.glow(neon[i]),0,220))),map(214,0,0),rot);
        else o.put(building,map(0,0,0),rot);
        o.flush();
        if(z-z0<2010&&z-215>z0+12){
          pin(o,[map(-6,0,-211*d),map(-6,0,211*d),map(-6,549,211*d),map(-6,549,-211*d)],facade(i),false,z-z0>950?2:lite?3:5);
          o.light(map(-50,219,0),173,neon[i],.34);
        }
        if(wet&&z-z0>67&&z-z0<1500){
          const p=o.P.proj(map(-112,1,0));
          if(p){
            local(o.b,p[0],p[1]);o.b.scale(1,2.6);glow(o.b,0,0,min(204,69090/p[2]),neon[i],.36);o.b.restore();
            for(let k=0;k<19;k++){
              const x=d*(231+139*noise(k)+19*sin(t*5+k)),y=z+336*(k/19-.5);
              o.path([[x,2,y],[x-d*(16+87*noise(k+9)),2,y]],rgba(neon[i],.31),2);
            }
          }
        }
        if(stamp>0&&z<stamp){
          const p=map(-19,h*.5,0);o.light(p,562,red,.87);
        }
      }
      if(j%2===0&&!fold){
        const x=351*(j%4===0?1:-1);
        o.put(memo('pole',()=>join(bar(12,620,12,iron,0,310),bar(175,6,11,iron,0,545),
          bar(128,5,9,iron,0,361),bar(63,9,21,cyan,33,358))),[x,0,z]);o.flush();
        for(let k=-1;k<=1;k++)o.path(seq(16,l=>[x*(1-2*l/15)+k*66,545-108*sin(PI*l/15),z+880*l/15]),ink,3);
      }
    }
  }
  function iris(o,p,r,blink=0){
    const q=o.P.proj(p);if(!q)return;
    const g=o.b,s=r*o.P.f/q[2];
    local(g,q[0],q[1],s);g.scale(1,max(.045,1-blink));
    disc(g,0,0,1,ink);disc(g,0,0,.89,'#fff5cb');disc(g,0,0,.62,red);
    for(let j=0;j<18;j++)line(g,[[.38*sin(j*.35),.38*cos(j*.35)],[.57*sin(j*.35),.57*cos(j*.35)]],leaf,.035);
    disc(g,0,0,.39,ink);disc(g,-.16,-.17,.147,'#ffffff');g.restore();
  }
  const leaf='#ffc74e';
  function lantern(o,t,p,s=1,alive=true){
    const shell=memo('lamp',()=>join(lathe([[14,-41],[26,-32],[33,-18],[36,0],[33,18],[26,32],[14,41]],lite?9:16,vermilion),
      ...both.map(d=>at(cyl(19,9,soot),0,d*41)),
      ...seq(9,j=>at(cyl(37-12*((j-4)/4)**2,1.7,wood),0,(j-4)*8))));
    o.put(shell,p,O,s);o.flush();
    o.light(p,89*s,red,.36);
    if(!alive)return;
    iris(o,add(p,[0,7,-35],s),18*s,.96*Math.pow(max(0,cos(t*3)),54));
    const g=o.b,lip=o.P.proj(add(p,[0,-15,-37],s));
    if(!lip)return;
    local(g,lip[0],lip[1],s*o.P.f/lip[2]);
    const pts=seq(18,i=>[i*.94*sin(t*5+i*.21),i*2.47]);
    line(g,[[-16,0],[0,5],[16,-2]],ink,6);line(g,pts,'#ff4472',10);line(g,pts,'#bd2448',1);
    g.restore();
  }
  function umbrella(o,t,p,s=1,open=1,look=true){
    const hood=memo('brolly',()=>join(...seq(12,i=>{
      const a=i*tau/12,b=a+tau/12,u=[62*sin(a),0,62*cos(a)],v=[62*sin(b),0,62*cos(b)];
      return join(beam([0,86,0],u,1.4,gold),beam(u,v,1.7,gold));
    }),at(cyl(5,22,iron),0,91)));
    const cover=memo('shade',()=>lathe([[62,0],[44,39],[3,86]],12,vermilion,{hard:true}));
    const shape=[.17+.83*open,1, .17+.83*open];
    const r=turn(0,0,.13*sin(5*t));
    const q=mul(r,[shape[0],0,0,0,1,0,0,0,shape[2]]);
    o.put(cover,p,q,s);o.put(hood,p,q,s);
    o.put(memo('geta',()=>join(at(cyl(5,47,oak),0,-22),bar(22,7,39,wood,0,-45,-9),
      ...both.map(d=>bar(16,7,5,wood,0,-52,-8+10*d)))),p,[.25*sin(t*6),0,0],s);
    o.flush();
    if(look&&open>.4)iris(o,add(p,[0,26,-48],s),18*s,1-rise(open,.4,1));
  }
  const oak=mats.matte('#b66a38');
  function kitty(o,t,p,yaw,s,swat=0,sleep=0){
    const orange=mats.matte('#f79135'),fur=mats.matte('#ffe9c0');
    const R=turn(0,yaw,0),pos=q=>add(p,app(R,q),s);
    const put=(m,x,y,z,r=O)=>o.put(m,pos([x,y,z]),mul(R,turn(...r)),s);
    const nod=.06*sin(t*3);
    put(memo('cat',()=>join(oval(0,0,0,15,16,29,orange),oval(0,-5,-6,15,11,20,fur),
      ...seq(3,j=>bar(23,5,4,wood,0,11,j*8)))),0,21-6*sleep,0);
    for(const d of both)for(const k of both){
      const swipe=d===1&&k===-1?swat:0;
      put(memo('catPaw',()=>join(at(cyl(4,16,orange),0,-7),oval(0,-15,-2,5,4,7,fur))),
        9*d+14*swipe,18+10*swipe,17*k-6*swipe,[.32*sin(t*9+d*2+k)+swipe*2.47,0,swipe*.08]);
    }
    const head=memo('catFace'+sleep,()=>join(oval(0,0,0,18,15,16,orange,12),oval(0,-5,-7,16,10,12,fur),
      ...both.flatMap(d=>[at(M.plate([[-8,8],[8,8],[d*6,24]],6,orange),d*10,0,-1),
        at(M.plate([[-5,10],[5,10],[d*4,20]],3,wood),d*10,0,-5),
        oval(8*d,0,-15,3,sleep?.65:4,1.9,soot),oval(d*9,1,-16,1,sleep?.1:1,1,fire),
        ...seq(3,j=>beam([d*7,-6,-19],[d*23,-8+j*3,-16],.29,soot))]),
      oval(0,-5,-19,2,1.6,1.8,wood),at(cyl(11,3,vermilion),0,-10),oval(0,-12,-12,3,3,3,gold)));
    put(head,0,34-15*sleep,-22,[nod+swat*.44,.26*cos(t*2),.11*sin(t)]);
    const tail=seq(11,i=>pos([12*sin(t*2+i*.36),21+i*2.5,22+22*sin(i*.23)]));
    o.put(M.tube(tail,3*s,5,orange));o.flush();
  }

  function bicycle(o,x,z){
    o.put(memo('bike',()=>join(...both.flatMap(d=>[
      M.tube(seq(lite?12:20,i=>[0,34+32*cos(i*tau/(lite?12:20)),d*52+32*sin(i*tau/(lite?12:20))]),3,lite?3:5,soot,{closed:true}),
      ...seq(lite?3:6,j=>beam([0,34,d*52],[0,34+31*cos(j*PI/3),d*52+31*sin(j*PI/3)],.68,steel))]),
      M.tube([[0,34,-52],[0,75,-35],[0,28,0],[0,71,25],[0,34,52],[0,28,0]],3,5,cyan),
      beam([0,34,-52],[0,105,-38],3,steel),bar(50,4,4,iron,0,105,-38),bar(18,7,24,soot,0,76,25))),[x,0,z],[0,.44,-.08]);o.flush();
  }
  function vending(o,t,p,step=0){
    const m=memo('pop',()=>join(bar(97,171,73,vermilion,0,85),bar(87,89,6,cyan,0,119,-36),
      bar(80,21,7,soot,0,23,-36),bar(34,20,6,iron,18,54,-36),bar(22,3,6,fire,18,58,-40),
      ...seq(3,j=>join(bar(87,6,6,white,0,81+27*j,-39),...seq(7,i=>bar(8,16,6,[lacquer,navy,vermilion,white,gold][(j+i)%5],(i-3)*11,95+j*27,-41))))));
    for(const d of both)if(step){
      const a=sin(t*10)*d;
      const hip=add(p,[d*29,0,0]),knee=add(hip,[d*14,-46*step,-38*step*a]),foot=add(knee,[0,-42*step,27*step*(1-a)]);
      o.put(M.tube([hip,knee,foot],7,6,steel));o.put(memo('shoe',()=>bar(31,14,52,soot)),foot);
    }
    o.put(m,p,[0,0,.12*step*sin(t*10)]);o.flush();o.light(add(p,[0,122,-39]),98,aqua,.32);
    if(step>.4)iris(o,add(p,[0,51,-42]),16);
  }
  const navy=mats.paint('#314bb1');
  function scrollArt(){
    return tex('ghosts',504,640,g=>{
      box(g,0,0,504,640,wash(g,0,641,['#a67a56','#fbe8b8','#d79960']));
      disc(g,251,255,140,'#b62b27');
      for(let j=0;j<1700;j++)box(g,noise(j)*504,noise(j+42)*640,8,1,'#64253525');
      for(let i=0;i<8;i++){
        local(g,56+(i%4)*128,i<4?105:534,.79,.22*sin(i));
        poly(g,[[-60,48],[-44,-90],[0,-43],[44,-90],[60,48],[0,92]],i%2?ink:'#42304c');
        for(const d of both){disc(g,24*d,0,17,cream);disc(g,24*d,0,8,red);poly(g,[[21*d,27],[39*d,24],[27*d,65]],cream);}
        g.restore();
      }
      ring(g,251,255,128,sun,4);
      for(let j=0;j<5;j++){
        local(g,251,255,1,j*tau/5);
        poly(g,[[0,-111],[21,-35],[0,0],[-13,-31]],ink);g.restore();
      }
      for(const d of both)for(let j=0;j<3;j++)box(g,250+d*(232+j*7),0,3,640,ink);
    });
  }
  function shop(o,t,awake){
    box(o.b,-1960,-1590,3920,3100,wash(o.b,-562,630,['#140d28','#803727','#2a1322']));
    const cabinet=memo('antiques',()=>join(bar(1450,960,26,wood,0,341,268),
      ...seq(17,j=>bar(4,433,5,oak,54*(j-8),218,251)),
      ...both.flatMap(d=>[bar(42,520,44,wood,d*378,224,72),
        ...seq(4,i=>join(bar(217,11,94,oak,d*265,71+i*98,198),
          ...seq(3,j=>at(lathe([[22,0],[25,11],[26,32],[11,49],[14,62]],lite?6:10,[white,tile,gold][(i+j)%3]),
            d*(198+j*68),78+i*98,191))))]),
      bar(938,13,920,wood,0,-8,-150),bar(439,89,119,wood,0,44,59),bar(465,7,140,oak,0,92,59),
      bar(235,310,14,soot,0,240,205),...both.map(d=>at(cyl(10,255,gold),0,240+d*153,182,[0,0,PI/2]))));
    o.put(cabinet);o.flush();
    poster(o,0,240,189,219,291,scrollArt());
    const pulse=rise(t,31,42)*(1-rise(t,53,56))*awake;
    if(pulse>.001){
      const center=[0,265,188-72*pulse];
      o.put(memo('bulge',()=>oval(0,0,0,71,72,47,white)),center,O,pulse);
      o.flush();iris(o,add(center,[0,3,-47*pulse]),48*pulse,Math.pow(max(0,sin(t*3)),29));
      for(let i=0;i<4;i++){
        const u=rise(t,35+i*1.9,39+i*1.9)*pulse;
        if(u>0)iris(o,[i%2?78:-78,i<2?322:202,174],20*u);
      }
    }
    for(const d of both)lantern(o,t,[d*165,315+6*cos(t*3+d),129],1.14,false);
    const clock=o.P.proj([0,441,186]);
    if(clock){
      local(o.b,clock[0],clock[1],o.P.f/clock[2]);
      disc(o.b,0,0,41,ink);disc(o.b,0,0,36,cream);
      for(let i=0;i<12;i++)disc(o.b,31*cos(i*PI/6),31*sin(i*PI/6),2,ink);
      const a=-.43*(1-rise(t,25,31));
      line(o.b,[[0,-21],[0,0],[30*sin(a),-30*cos(a)]],ink,4);disc(o.b,0,0,4,red);o.b.restore();
    }
  }
  function ribbon(o,t,z,w){
    const map=(i,d)=>[w*d+67*sin(t*3+i*.32),62+74*sin(i*.51+t*4),z+i*61];
    for(let i=18;i>=0;i--){
      const p=[map(i,-1),map(i,1),map(i+1,1),map(i+1,-1)].map(o.P.proj);
      if(p.every(Boolean)){
        poly(o.b,p,i%2?cream:'#edd29e',sun,1);
        line(o.b,[p[0],p[3]],red,5);line(o.b,[p[1],p[2]],red,5);
        if(i%4===1)pin(o,[map(i,-1),map(i,1),map(i+1,1),map(i+1,-1)],scrollArt(),false,2);
      }
    }
    o.put(memo('roll',()=>at(cyl(44,314,gold),0,0,0,[0,0,PI/2])),map(0,0),[t*4,0,0]);o.flush();
  }
  function opening(sc,b,c,t,key){
    sky(b,t);
    if(t<17){
      const cam=camera(t,[[0,[-129,417,-740],[0,201,611]],[9,[128,108,48],[-116,88,482]],
        [13,[-91,34,199],[-201,59,511]],[17,[-214,21,362],[-241,37,527]]]);
      const o=world(b,cam);
      city(o,t);bicycle(o,288,774);vending(o,t,[-296,3,707]);
      const z=442+41*rise(t,10,17),x=112-366*rise(t,7,16);
      shade(o,x,2,z,49,28);kitty(o,t,[x,1,z],1.47,1.22);
      if(t>12){
        const u=rise(t,12,16);
        o.put(memo('shutter',()=>join(...seq(18,i=>bar(228,9,9,tile,0,i*9,0)),bar(230,6,15,steel))),[-236,254-204*u,530]);o.flush();
      }
      rain(c,t);
      if(t<7){
        c.save();c.globalAlpha=windowAt(t,1,2,5,7);text(c,'一 九 九 四',0,301,42,cream);
        text(c,'1 9 9 4    /    2 3 : 5 9',0,344,24,ice,'monospace');c.restore();
      }
      return;
    }
    if(t<57){
      const cam=camera(t,[[17,[47,130,-414],[0,175,127]],[24,[-88,197,-160],[0,244,173]],
        [28,[0,386,28],[0,426,185]],[31,[0,402,51],[0,432,185]],
        [36,[0,224,-17],[0,248,159]],[42,[57,194,-42],[0,253,149]],
        [46,[-134,137,-96],[-54,141,63]],[52,[-58,129,-56],[0,146,94]],
        [56.99,[0,181,-305],[0,209,156]]]);
      const o=world(b,cam,true);shop(o,t,1);
      const tap=windowAt(t,48,50,50.4,51.5),leap=rise(t,17,22);
      const x=lerp(-218,-54,leap)+tap*12,y=94-89*(1-leap)+sin(PI*leap)*149;
      if(t<26||t>41){
        shade(o,x,95,51,58,34);kitty(o,t,[x,y,56],-1.86,1.28,tap);
      }
      const click=rise(t,50,52),u=windowAt(t,17,18,54,56);
      const q=o.P.proj([0,146+tap*5,96]);
      if(q&&q[2]>49&&abs(q[1])<1280){
        sc.place(key,q[0],q[1],o.P.f/q[2]*.18,click*1.69+.044*sin(t*35)*rise(t,37,47),u);
        glow(b,q[0],q[1],140,colors[2],.51*tap);
        spray(c,q,ramp(t,50,52),367,sun);
      }
      if(t>52){
        const v=rise(t,52,57);
        for(let j=0;j<5;j++){
          const r=126+1350*v-99*j;
          if(r>1)ring(c,0,-64,r,rgba(j%2?red:cream,.94-v*.8),12);
        }
        box(c,-sc.X,-sc.Y,2*sc.X,2*sc.Y,rgba(cream,v*v));
      }
    }else{
      const u=rise(t,57,65),z=1444-2260*u,o=world(b,[[161*sin(u*4),126+143*u,z-449],[0,73,z+126]]);
      city(o,t,{begin:-3,rows:13});ribbon(o,t,z,139);rain(c,t);
      spray(c,[0,66],ramp(t,57,60),679,cream,93);
      box(c,-sc.X,-sc.Y,2*sc.X,2*sc.Y,rgba(cream,1-rise(t,57,58)));
    }
  }

  // Original masked acrobats. The rig poses drive the bones, including
  // during the wall run when the local floor is a vertical shop front.
  function runner(o,i,t,p,s=1,yaw=0,roll=0,action='run'){
    const rig=kit.canvas.rig,body=memo('acrobat'+i,()=>M.figure('person',{drop:['cap','badge']}));
    const cloth=memo('cloth'+i,()=>Object.fromEntries(Object.keys(body.look).map(k=>[k,
      mats.matte(['jacket','lapel','tie'].includes(k)?colors[i]:['buckle'].includes(k)?leaf:ink)])));
    const R=turn(0,0,roll),pose=action==='run'?rig.cycle('run',t*2.2+i*.11):rig.poses[action];
    const joints=body.parts({yaw,scale:s},pose,0);
    for(const part of joints){
      const q=part.place,m=mul(R,q.R),pt=add(p,app(R,q.at));
      if(part.b==='head'){
        o.put(memo('hood'+i,()=>join(oval(0,13,0,14,17,15,soot),
          bar(21,6,6,oak,0,15,-12),bar(25,6,26,mats.paint(colors[i]),0,21),
          ...both.map(d=>bar(5,2,2,soot,5*d,15,-15,[0,0,d*.17])))),pt,m,q.scale);
        const clothLine=seq(12,j=>add(pt,app(m,[5*sin(j*.46+t*7),19+j*1.4+5*sin(t*12+j*.46),11+j*6]),s));
        o.put(M.tube(clothLine,3*s,4,mats.matte(colors[i])));
      }else o.put(part.M,pt,m,q.scale,cloth);
    }
  }
  function claw(o,p,t,d,s=1){
    const r=turn(.12*sin(t*2),d*.39,d*.18);
    o.put(memo('palm',()=>join(at(cyl(41,340,steel,8),0,-202),
      oval(0,0,0,105,91,41,white),bar(165,54,80,steel,0,-49))),p,r,s);
    for(let j=-2;j<=2;j++){
      const angle=.34+.47*sin(t*2+j*.41);
      let a=[j*39,41,0];
      for(let k=0;k<3;k++){
        const length=66-abs(j)*7;
        const axis=turn(-k*angle,0,-.14*j);
        const v=app(axis,[0,length,0]);
        o.put(memo('knuckle'+j,()=>join(at(cyl(11,length,white,7),0,length/2),
          oval(0,0,0,16,15,15,steel,7))),add(p,app(r,a),s),mul(r,axis),s);
        a=add(a,v);
      }
    }
  }
  function wave(o,t){
    const a=rise(t,96,102);
    if(!a)return;
    for(let j=0;j<13;j++){
      const line3=seq(36,i=>[-462+27*i,21+j*6+63*sin(t*5+i*.19+j*.21)*a,439+51*j-913*a+59*cos(i*.39+t)]);
      o.path(line3,j%4?'#176297':ice,j%4?30:8);
    }
    for(let j=0;j<28;j++){
      const q=o.P.proj([-361+722*noise(j),68+74*abs(sin(t*3+j)),474-860*a]);
      if(q)disc(o.b,q[0],q[1],4+6*noise(j+24),ice);
    }
  }
  function parade(b,c,t){
    const cam=camera(t,[[65,[-94,69,-705],[0,131,611]],[70,[173,153,0],[0,116,571]],
      [77,[-91,64,-356],[-66,134,195]],[82,[-123,217,-619],[32,211,166]],
      [88,[82,212,26],[39,206,525]],[91,[176,43,-244],[0,486,803]],
      [95,[-157,129,-562],[0,526,707]],[101,[42,122,-831],[0,174,54]],
      [107,[-184,477,-614],[0,175,504]],[112,[97,220,-460],[0,164,478]]]);
    const o=world(b,cam);
    city(o,t,{begin:-1,rows:10});
    if(t<79){
      const walk=rise(t,67,70),z=693-71*(t-66);
      shade(o,-87,0,z,94,66);
      vending(o,t,[-92+26*sin(t*5)*walk,walk*(89+16*abs(sin(10*t))),z],walk);
      for(const d of both)runner(o,1,t,[99+d*69,1,z-194+d*55],.81,.17*d);
      o.flush();
      if(t>71)umbrella(o,t,[232,60+143*abs(sin(3*t)),z+161],.94);
    }else if(t<90){
      for(let j=7;j>=0;j--){
        const z=260+127*j,x=211*sin(t*1.16+j*2.61);
        if(j%2)umbrella(o,t,[x,70+151*abs(sin(t*3+j)),z],1.3);
        else lantern(o,t,[x,238+88*cos(j+t*2),z],j?1.32:1.88);
      }
    }else if(t<102){
      claw(o,[147*sin(t),117+446*rise(t,90,93)-375*rise(t,96,99),788],t,1,2.06);o.flush();
      const snake=seq(62,i=>[312*sin(t*1.73+i*.139),356+143*sin(t*1.6+i*.27)-184*rise(t,94,98),-28+i*32]);
      o.put(M.tube(snake,13,7,soot));
      o.put(memo('snakeHead',()=>join(oval(0,0,0,43,33,49,iron),...both.map(d=>oval(d*22,9,-37,10,6,8,ruby)))),snake[0]);
      o.flush();wave(o,t);
    }else{
      for(let j=lite?8:14;j>=0;j--){
        const z=j*119-(t-104)*78+144;
        if(z<cam[0][2]+171)continue;
        const x=228*sin(4*j+.9*t);
        if(j%3===0)vending(o,t,[x,92+15*cos(t*13),z],1);
        else if(j%3===1)umbrella(o,t,[x,81+116*abs(sin(t*5+j)),z],1.33);
        else lantern(o,t,[x,239+99*sin(j+t*3),z],1.4);
      }
    }
    rain(c,t);
  }
  function star(o,p,t,s=1){
    o.put(memo('blade',()=>join(...five.map(i=>at(M.plate([[-7,0],[0,46],[13,9]],5,steel),0,0,0,[0,0,i*tau/5])),
      at(cyl(9,9,gold),0,0,0,[PI/2,0,0]))),p,[.26,t*.86,t*18],s);
  }
  function roof(o,x,y,z,w){
    const top=memo('roof'+w,()=>join(bar(w,220,456,tile,0,-117),
      bar(w+11,16,468,iron,0,-7),bar(w,4,4,cyan,0,-8,-235),
      ...seq(11,j=>bar(w,4,4,steel,0,1,217-j*42)),
      ...seq(7,j=>bar(w/11,114,4,j%2?fire:navy,-w*.43+j*w*.139,-112,-230))));
    o.put(top,[x,y,z]);
  }
  function chase(b,c,t){
    if(t<120){
      const u=rise(t,112,120),o=world(b,[[285-370*u,194-119*u,-785+355*u],[0,89,0]]);
      roof(o,0,0,36,1030);o.flush();
      five.forEach(i=>{
        const h=rise(t,112.2+i*.58,113.5+i*.58),p=[(i-2)*108,665*(1-h),35+57*abs(i-2)];
        shade(o,p[0],2,p[2],55,39);
        runner(o,i,t,p,1.13,(i-2)*.2,0,'ready');
        smoke(c,o.P.proj(p),ramp(t,113.48+i*.58,114.3+i*.58),86,colors[i]);
      });o.flush();
    }else if(t<131){
      const u=ramp(t,120,131),z=u*2750,heightAim=v=>235*sin(PI*rise(v,2/11,7/11));
      const o=world(b,[[99*sin(5*u),325+85*sin(u*8),z-534],[216*cos(PI*rise(t,122,127)),269+heightAim(u),z+84]]);
      city(o,t,{rows:12});
      const cross=rise(t,122,127),height=342*sin(PI*cross);
      for(const d of both){
        const wall=d*(348-696*cross);
        runner(o,d>0?2:0,t,[wall,258+height,z+91*d],1.19,PI,d*PI*(.5-cross));
      }
      o.flush();
      for(let j=0;j<3;j++){
        const h=ramp(t,125+j*.33,127.6+j*.33);
        if(h>0&&h<1)star(o,[-305+650*h,343+72*j-144*h,z+110-336*h],t,1.23);
      }
      o.flush();smoke(c,[0,0],ramp(t,127,128),575);
    }else if(t<140){
      const u=rise(t,134,136),o=world(b,[[186*cos(t*.88),95+27*u,-570-297*u],[239*rise(t,135,140),49+36*u,0]]);
      const x=421*rise(t,135,140),y=231*u+31*abs(sin(t*6))*u;
      for(const d of both){
        const a=.68*sin(t*6)*d*u;
        o.put(memo('houseLeg',()=>join(bar(64,309,62,white,0,-153),bar(93,54,145,vermilion,0,-311,-18))),
          [x+d*156,y-185,-98],[a,0,0],rise(t,134,135.9));
      }
      roof(o,x,y,0,534);o.flush();
      if(t>134)spray(c,o.P.proj([x,-184,0]),ramp(t,134,135.4),439,sun);
      const p=[x,y+651*(1-rise(t,131,133)),0];
      runner(o,3,t,p,1.04,.25,.23*sin(t*5)*u,t<134?'ready':'henshin');o.flush();
      if(u>.1)for(const d of both)iris(o,[x+d*83,y-99,-238],37*u);
    }else{
      const o=world(b,[[128,94,-437],[0,91,56]]);
      city(o,t);vending(o,t,[103,0,126]);
      shade(o,-117,1,8,95,64,'#39c8ff96');
      const sink=rise(t,140,143),out=rise(t,144,147);
      const p=t<144?[-117,-211*sink,8]:[103,74*(1-out),86-132*out];
      if(sink<1||out>0){
        const edge=o.P.proj([-117,0,8]);b.save();
        if(t<144&&edge){b.beginPath();b.rect(-1700,-1500,3400,1500+edge[1]);b.clip();}
        runner(o,4,t,p,t<144?1:out,.36,0,'henshin');o.flush();b.restore();
      }
      smoke(c,o.P.proj(t<144?[-117,0,8]:[103,109,69]),t<144?ramp(t,141,143.7):ramp(t,144,147),166,aqua);
      spray(c,o.P.proj([103,109,69]),ramp(t,144.3,146.7),327,ice);
    }
    rain(c,t);
  }
  function train(o,z){
    const car=memo('car',()=>join(bar(279,167,622,steel),
      ...both.flatMap(d=>[bar(278,32,7,vermilion,0,32,d*315),bar(251,51,11,soot,0,-18,d*316),
        ...both.map(k=>bar(38,15,6,fire,88*k,58,d*321))]),
      ...both.flatMap(d=>[bar(7,24,621,vermilion,d*140,32),
        ...seq(8,j=>bar(8,59,52,navy,d*140,-21,j*77-272))]),
      ...both.flatMap(d=>[bar(18,25,583,iron,d*107,94),
        ...seq(5,j=>at(cyl(21,23,soot,7),d*109,101,j*128-258,[0,0,PI/2]))]),
      bar(115,24,449,iron,0,96)));
    for(let j=3;j>=0;j--)o.put(car,[0,0,z+648*j]);o.flush();
  }
  function fortress(o,t,y,s){
    const tower=memo('keep',()=>join(...seq(5,j=>{
      const w=681-j*96;
      return at(join(bar(w,130,w,white,0,65),...both.map(d=>bar(9,63,w*.8,wood,d*(w/2+7),77)),bar(w+46,18,w+46,wood,0,2),
        ...seq(9,i=>bar(w/19,63,11,i%2?fire:inkMat,(i-4)*w*.103,77,-w/2-7)),
        ...seq(6,i=>bar(w+129-i*42,15,w+129-i*42,i?tile:gold,0,128+14*i)),
        ...both.map(d=>bar(123,14,91,gold,d*(w/2+29),148,-w/2,[0,0,d*.27]))),0,j*179,0);
    }),at(cyl(12,166,gold),0,1000)));
    o.put(tower,[0,y,465],[0,.56*cos((t-180)*.24),0],s);o.flush();
  }
  const inkMat=mats.matte(ink);
  function foldCity(b,c,t){
    const a=rise(t,150,162);
    if(t<163){
      const o=world(b,camera(t,[[148,[0,91,-103],[0,180,755]],[154,[-38,133,112],[0,326,743]],
        [162,[0,57,306],[0,310,998]]]));
      for(const d of both)claw(o,[d*(791-361*a),194+407*a,1099],t,d,2.65);
      o.flush();city(o,t,{fold:a*.56,begin:-1,rows:8});
      spray(c,[0,342],ramp(t,151,155),642,sun);
    }else if(t<179){
      const u=rise(t,163,179),v=ramp(t,163,179),z=314+v*1241;
      b.save();b.rotate(PI*(1-u));
      const o=world(b,[[295*cos(4.7*v),337+44*cos(7*v),z-498],[0,181,z+82]]);
      // A second city hangs from the ceiling. Its windows follow the roll.
      b.save();b.rotate(PI);
      const top=world(b,[[-o.P.pos[0],815-o.P.pos[1],z-498],[0,634,z+82]]);
      city(top,t,{wet:false,rows:10});b.restore();
      train(o,z-58+260*v);
      for(let j=-1;j<=1;j++)runner(o,j+2,t,[j*64,118,z+68*j+215*v],.96,.12*j);
      o.flush();b.restore();
    }else{
      const u=rise(t,179,190),o=world(b,[[904*cos(t*.32),774,-1670+963*u],[0,407-102*u,468]]);
      for(let j=0;j<10;j++){
        const a=j*tau/10+t*.37,r=906*(1-u);
        o.put(memo('leaf'+j,()=>join(bar(476,21,757,j%2?tile:wood),
          ...seq(4,k=>bar(73,66+k*31,395,iron,k*113-170,52)),
          bar(466,12,11,gold,0,0,-375))),[r*cos(a),197+176*sin(3*a),465+r*sin(a)],[u*PI/2,-a,.5+u],1-u);
      }
      o.flush();fortress(o,t,0,u);
      if(t>=187)for(const d of both){
        const p=[d*238,260,42];
        o.put(memo('vault',()=>join(bar(214,154,68,soot),bar(242,15,176,gold,0,-75,-36))),p);
        shell(o,d,add(p,[0,6,-74]),turn(.18,d*(t-187)*1.11,0),1.9*rise(t,187,190));o.flush();
        o.light(p,187,red,.42);
      }
    }
  }
  // Part 15 stays a solid mesh in every shot. Its origin is the ankle
  // hinge, so the exact same local geometry seats on either foot.
  function shell(o,d,p,r,s){
    const boots=memo('pair',()=>M.robotRig([15]));
    o.put(boots.bones[d>0?'footL':'footR'],p,r,s,memo('finish',()=>M.robotLook()));
  }
  function journey(b,c,t){
    sky(b,t);
    if(t<112)parade(b,c,t);
    else if(t<148)chase(b,c,t);
    else foldCity(b,c,t);
  }

  function corridor(b,c,t){
    const u=ramp(t,195,210),roll=PI*2*rise(t,199,207);
    b.save();b.rotate(roll);
    const z=u*2260-417,eye=[37*sin(12*u),139+58*sin(9*u),z];
    const o=world(b,[eye,[0,156,z+530]]);
    const panel=memo('door',()=>join(bar(192,343,12,fire),...seq(6,i=>bar(7,345,17,wood,38*i-95,0)),
      ...seq(8,j=>bar(194,6,18,wood,0,j*48-168)),bar(190,33,13,wood,0,-151)));
    for(let j=5;j>=0;j--){
      const plane=j*471;
      if(plane<z-64)continue;
      const v=rise(z,plane-483,plane-199);
      for(const d of both){
        o.put(panel,[d*(98+266*v),171,plane],[0,0,d*(1-v)*.034]);
        o.put(memo('post',()=>join(bar(29,463,29,vermilion,0,182),bar(65,21,81,gold,0,361))),[d*226,0,plane]);
      }
      o.put(memo('walk',()=>join(bar(474,23,478,wood,0,-12),
        ...seq(10,l=>bar(451,4,35,oak,0,1,l*47-213)))),[0,0,plane+237]);
      o.put(memo('gate',()=>join(bar(584,39,56,vermilion),bar(549,8,68,gold,0,22))),[0,360,plane]);
      for(let k=0;k<10;k++){
        const angle=k*PI*.16+j;
        o.put(memo('stair',()=>bar(151,13,62,white)),[345*cos(angle),42*k-29,plane+153+152*sin(angle)],[0,-angle,0]);
      }
      o.flush();
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*75;
      runner(o,j,t,[x,3+abs(sin(t*3+j))*19,z+342+80*abs(j-2)],.82,PI);
    }
    o.flush();b.restore();
    smoke(c,[0,11],ramp(t,209,210),1002,cream);
  }
  function vault(b,c,t){
    const u=rise(t,211,215),release=rise(t,217,220);
    const o=world(b,camera(t,[[210,[-374,140,-241],[-161,136,62]],
      [214,[61,169,-572],[0,114,71]],[218,[173,51,-480],[0,169,65]],[220,[0,131,-483],[0,264,66]]]));
    for(let i=0;i<3;i++){
      o.put(memo('lintels',()=>join(bar(1151,29,46,wood,0,331),bar(1118,9,51,gold,0,319),
        ...seq(7,j=>bar(24,418,24,vermilion,167*(j-3),155)))),[0,0,229+221*i]);
    }
    o.put(memo('bridge',()=>join(bar(1153,21,868,tile,0,-12),...seq(18,i=>bar(1042,2,4,gold,0,2,i*44-361)))),[0,0,102]);o.flush();
    for(const d of both){
      const p=[d*(161-64*release),136+131*release,32];
      o.put(memo('altar',()=>join(at(cyl(98,56,iron,8),0,29),at(cyl(104,6,gold,8),0,56))),[d*161,0,34]);
      shell(o,d,p,turn(.17,d*(t-211)*1.27,0),2.03-release*.45);
      o.flush();
      for(let j=0;j<2;j++){
        const h=(j?1:-1)*d;
        if(t<217){
          const pts=seq(11,k=>[p[0]+h*(k-5)*21,p[1]+(k-5)*20-(k%2)*3,-54]);
          o.path(pts,ink,16);o.path(pts,leaf,7);
        }
      }
      const q=o.P.proj(p);
      spray(c,q,ramp(t,217,218.6),415,leaf);
      o.light(p,157,red,.31+.58*sin(PI*release));
      for(let j=0;j<2;j++)runner(o,(j?2:0)+(d===1?1:0),t,[d*(336-63*u),0,12-121*j],.81,d*1.27,0,t<215?'ready':'henshin');
    }
    runner(o,4,t,[0,0,-57],.77,PI,0,'henshin');o.flush();
    for(let i=0;i<5;i++){
      const k=rise(t,214.6+i*.15,217);
      if(k>0&&t<217.6)star(o,[317*sin(i*tau/5)*(1-k)+122*k*(i%2?1:-1),179+144*cos(i*tau/5)*(1-k),-180+122*k],t,.82);
    }
    o.flush();
    box(c,-1600,-1500,3200,3000,rgba(cream,windowAt(t,216.84,217,217.06,217.41)*.68));
  }
  function seal(){
    return tex('stamp',768,768,g=>{
      local(g,384,384);
      for(const s of [706,656]){g.strokeStyle=red;g.lineWidth=15;g.strokeRect(-s/2,-s/2,s,s);}
      for(let i=0;i<4;i++){
        local(g,0,0,1,i*PI/2);
        poly(g,[[0,-302],[136,-122],[68,-57],[0,-93],[-57,-27]],red);
        line(g,[[-293,-166],[-293,-292],[-167,-292]],red,21);
        g.restore();
      }
      disc(g,0,0,86,red);text(g,'封',0,49,131,cream);
      g.globalCompositeOperation='destination-out';
      for(let j=0;j<3800;j++)box(g,720*noise(j)-360,720*noise(j+29)-360,1+5*noise(j*2),2,ink);
      g.restore();
    });
  }
  function assembly(b,c,t){
    const u=rise(t,220,229),joinAt=rise(t,228.5,232),step=rise(t,237,243)*(1-rise(t,249.2,250));
    const shake=windowAt(t,249.98,250.06,250.12,251.37);
    const cameraPath=camera(t,[
      [220,[68,131,-494],[0,218,15]],[223,[-64,37,-591],[0,222,0]],
      [227,[-253,83,-402],[-94,81,-70]],[230,[-103,41,-231],[-55,69,0]],
      [232,[0,43,-179],[0,66,0]],[236,[126,229,-594],[0,244,0]],
      [243,[-81,28,-368],[1,188,-6]],[249,[53,29,-252],[36,131,-19]],
      [250,[0,26,-219],[29,43,0]],[253,[212,320,-613],[0,166,0]]]);
    cameraPath[0][0]+=shake*8*sin(t*47);
    const o=world(b,cameraPath);
    const f=1-rise(t,220,227);
    // The outer galleries stay behind the ankle joints throughout the stamp.
    for(const d of both){
      const frame=memo('gallery',()=>join(
        ...seq(4,j=>join(bar(28,497,28,wood,0,236,117*j),
          bar(37,28,37,gold,0,451,117*j),bar(41,47,41,iron,0,22,117*j))),
        ...seq(6,j=>bar(239-27*j,19,507-19*j,j===0?gold:tile,0,481+19*j,171)),
        ...seq(3,j=>bar(28,10,413,vermilion,0,56+44*j,176))));
      o.put(frame,[d*377,0,211],[0,-d*.85,0]);
    }
    o.flush();
    if(t<241)for(const d of both)lantern(o,t,[d*301,327+22*sin(t+d),216],.92,false);
    // The fortress hinges outward into the ground under the frame.
    for(const d of both){
      o.put(memo('courtyard',()=>join(bar(712,17,867,tile,356,-10,0),
        ...seq(8,j=>bar(691,2,5,irisMat,357,0,j*99-351)),
        ...seq(5,j=>bar(3,3,854,gold,83+j*97,0)))),[d*153,0,0],[0,d===1?0:PI,f*1.17]);
    }
    o.put(memo('deck',()=>join(bar(314,7,898,iron,0,-5),...seq(10,j=>bar(310,2,4,gold,0,0,j*79-366)))),O);
    o.flush();
    const hq=memo('robot',()=>M.robotRig(14)),finish=memo('finish',()=>M.robotLook());
    const pose={lift:52*(1-joinAt),armL:[.16+step*.66,0,.43+step*.77],armR:[.36,0,-.43-.96*step],
      foreL:[.62+step*.58,0,0],foreR:[.86,0,0],legL:[step*1.37,0,.16],shinL:[-step*1.29,0,-.09],
      legR:[0,0,-.14],chest:[-.19*step,.18*step,0],head:[-.21*step,0,0]};
    const J=hq.solve({},pose);
    if(t>=250){
      const w=75+351*rise(t,250,253);
      M.pin(b,o.P,[[-w,2,-w],[w,2,-w],[w,2,w],[-w,2,w]],seal(),{nu:8,nv:10,alpha:true,steady:true});
    }
    for(const q of hq.parts({},pose,J))o.put(q.M,q.place.at,q.place.R,1,finish);
    o.flush();
    for(const d of both){
      const bone=J[d===1?'footL':'footR'];
      const start=mid([d*97,267,32],[d*161,97,-112],rise(t,220,223));
      const pos=mid(start,add(bone.at,[d*17,-39,0]),u);
      const p=mid(pos,bone.at,joinAt);
      const R=mul(bone.R,turn(.18*(1-u),d*(PI*2*u+9*1.27*(1-rise(t,220,224))),0));
      shade(o,p[0],2,p[2],61,43);
      shell(o,d,p,R,1.37-.37*u);o.flush();
      o.light(p,101,aqua,windowAt(t,231.5,231.96,232.1,232.82));
      spray(c,o.P.proj(p),ramp(t,231.96,233.34),256,sun,51);
    }
    if(t>241&&t<249){
      const h=rise(t,245.3,249);
      umbrella(o,t,[46-213*h,16+12*abs(sin(h*20)), -124+14*h],.29);
    }
    if(t>=250){
      const u=rise(t,250,253);

      const p=J.footL.at;
      o.light(p,438,red,1-u);
      spray(c,o.P.proj(p),ramp(t,250,251.8),716,cream,102);

    }
  }
  const irisMat=mats.metal('#506cac');
  // The stamp flattens the parade into a two-colour print. Draw the
  // original creatures in profile so their shapes survive the loss of depth.
  function woodcut(g,t,print){
    if(!print)return;
    const sheet=tex('woodcut',1500,1200,h=>{
      const blue='#182748',ochre='#e8b66f';
      box(h,0,0,1500,1200,wash(h,0,1200,[ochre,'#fff5cc','#ebca8c']));
      disc(h,750,315,220,'#ef502e');
      for(let j=0;j<22;j++){
        const y=396+j*21;
        line(h,seq(85,i=>[i*18,y-145*sin(.077*i+j*.035)-96*cos(.16*i)]),j%3?blue:ochre,j%3?8:16);
      }
      for(let j=0;j<73;j++)line(h,[[750,407],[j*54-1100,1200]],blue,2);
      for(const d of both){
        local(h,750,0);h.scale(d,1);
        for(let j=0;j<9;j++){
          local(h,59+j*82,451+j*71,.26+j*.112);
          box(h,-64,-264,200,259,blue);
          for(let k=0;k<8;k++)box(h,-53+k*23,-135,17,112,cream);
          box(h,-57,-212,185,35,red);
          poly(h,[[-98,-236],[29,-363],[177,-240]],blue,cream,5);
          for(let k=0;k<5;k++)line(h,[[-91+16*k,-249-k*16],[155-17*k,-249-k*16]],ochre,4);
          disc(h,-58,-159,24,red);ring(h,-58,-159,26,cream,3);
          h.restore();
        }
        h.restore();
      }
      for(let j=0;j<8;j++){
        local(h,750+(j%2?1:-1)*(141+54*floor(j/2)),513+floor(j/2)*161,.53+.11*floor(j/2),.19*sin(j));
        if(j%2){
          line(h,[[0,0],[0,119],[-38,132]],blue,15);
          poly(h,[[-93,39],[0,-104],[93,39]],red,blue,8);
          for(let i=-2;i<=2;i++)line(h,[[0,-104],[32*i,37]],blue,3);
        }else{
          disc(h,0,0,72,red);ring(h,0,0,73,blue,8);
          for(let k=-3;k<=3;k++)line(h,[[-53,k*15],[53,k*15]],blue,4);
          line(h,[[0,44],[0,82],[35,92]],red,18);
        }
        disc(h,0,0,33,cream);disc(h,0,0,22,blue);disc(h,-6,-6,7,cream);h.restore();
      }
      for(let i=0;i<25000;i++)box(h,1500*noise(i),1200*noise(i+92),9,1,i%2?'#ffedb438':'#4d210b26');
    });
    g.save();g.globalAlpha=print;
    box(g,-1900,-1700,3800,3400,'#dcb97b');
    local(g,0,-33,.92-.23*rise(t,258,262));
    g.drawImage(sheet,-750,-600);g.restore();g.restore();
  }
  function printed(b,c,t){
    const u=rise(t,253,259),roll=rise(t,259,266);
    const o=world(b,[[198*sin(u*4),161+912*u,-442-488*u],[0,0,511]]);
    city(o,t,{stamp:u*3560});
    for(let j=7;j>=0;j--){
      const p=[(j%2?1:-1)*(133+74*sin(j)),91+68*abs(sin(t*4+j)),135+j*197];
      if(j%2)lantern(o,t,p,.96);else umbrella(o,t,p,.96);
    }
    // Pull pigment out of the 3D street, leaving the seal on fibrous paper.
    const print=rise(t,254,258);
    b.save();b.globalCompositeOperation='color';box(b,-1800,-1800,3600,3600,rgba('#b56b43',print));b.restore();
    for(let j=0;j<31;j++){
      const z=j*90;
      if(z>u*2810)break;
      for(const d of both){
        const x=d*(297+69*cos(j));
        o.path([[0,2,z],[x,2,z],[d*439,4,z],[d*435,428,z]],red,3+4*print);
      }
    }
    woodcut(c,t,rise(t,256,258.8));
    local(c,0,-83,.1+u*.48,-.12);
    c.globalAlpha=windowAt(t,253,255,260,262);
    c.drawImage(seal(),-384,-384);c.restore();
    if(roll>0){
      for(const d of both){
        const x=d*1120*(1-roll);
        box(c,d>0?x:-1900,-1640,d>0?1900:1900+x,3280,ink);
        box(c,x-32,-1600,64,3200,leaf);
        box(c,x-18,-1600,36,3200,'#9e3624');
      }
    }
  }
  function morning(b,c,t){
    const awake=rise(t,277,280),u=rise(t,270,273.8);
    sky(b,t,true);
    if(t<274){
      const o=world(b,[[46,154,-168+40*windowAt(t,266,269,270,273)],[1+91*u,139,78]],true);
      shop(o,t,0);
      shade(o,-22,95,41,56,30);kitty(o,t,[-22,94,41],.31,1.23,0,1);

      if(t>268){
        const keeper=memo('keeper',()=>M.figure('person',{drop:['cap','badge'],look:{jacket:'#657285'}}));
        const spot={x:343-204*rise(t,268,271.6),y:0,z:138,yaw:.4};
        const pose={...kit.canvas.rig.poses.point,armR:[1.1+.61*u,0,-.32],foreR:[.33,0,0],armL:[.13,0,.2],foreL:[.1,0,0]};
        const edge=o.P.proj([0,94,104]);
        b.save();
        if(edge){b.beginPath();b.rect(-1800,-1600,3600,1600+edge[1]);b.clip();}
        keeper.draw(b,o.P,spot,pose,t,{L:o.L});b.restore();
        const hand=keeper.solve(spot,pose).handR.z;
        const picked=rise(t,271,272.3);
        umbrella(o,t,mid([92,137,38],add(hand,[0,24,-4]),picked),.75,0,false);
      }else umbrella(o,t,[92,137,38],.75,0,false);
      box(c,-1770,-1600,3540,3200,rgba(ink,1-rise(t,266,268)));
    }else{
      const o=world(b,[[74-74*awake,129,-292+90*awake],[0,158+31*awake,0]],true);
      city(o,t,{rows:5});box(b,-1500,-1300,3000,2600,'#ffae6144');
      const keeper=memo('outside',()=>M.figure('person',{drop:['cap','badge'],look:{jacket:'#657285'}}));
      keeper.draw(b,o.P,{x:11,y:0,z:73},kit.canvas.rig.poses.point,t,{L:o.L});
      umbrella(o,t,[0,135,0],1.45,awake,false);
      if(t>279)iris(o,[0,171,-59],29,1-rise(t,279,280)+windowAt(t,280.85,281.01,281.2,281.42));
    }
  }
  function closing(b,c,t){
    sky(b,t);
    if(t<210)corridor(b,c,t);
    else if(t<220)vault(b,c,t);
    else if(t<253)assembly(b,c,t);
    else if(t<266)printed(b,c,t);
    else morning(b,c,t);
  }

  // Hold the last photograph until the next theatre owns the window.
  let removeStill;
  function bridge(b,c){
    const page=pageLayer();
    if(!page)return;
    const host=svgEl('foreignObject',{width:innerWidth,height:innerHeight},page);
    const pic=document.createElement('canvas');
    pic.width=b.canvas.width;pic.height=b.canvas.height;
    pic.style.cssText='width:100%;height:100%;display:block';
    for(const plane of [b,c])pic.getContext('2d').drawImage(plane.canvas,0,0);
    host.appendChild(pic);removeStill=()=>page.remove();setTimeout(removeStill,4000);
  }
  function play(start,ms,pieces=[]){
    const sc=theatre(),{X,Y}=sc;
    const key=sc.vector(root.SentaiKeys.renderKey('kakuranger','after'),-120,-116,240,545);
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(key,0,0,1,0,0);
      if(t<65)opening(sc,b,c,t,key);
      else if(t<195)journey(b,c,t);
      else closing(b,c,t);
      grain(c,X,Y);
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(windowAt(t,0,1,281.8,283));
      kit.canvas.cover(t>1.1&&t<281.8);
    },()=>{for(const p of pieces)p.style.visibility='';});
    const hold=()=>{if(last)bridge(...last);};
    return {finished:job.finished,stop:()=>{hold();job.stop();},hold};
  }
  async function charge(){
    const job=play(0,ACT2*1000);await job.finished;job.hold();
  }
  const flight={duration:(ACT3-ACT2)*1000,wake:false,trail:({duration,pieces})=>play(ACT2,duration,pieces).stop,
    land:()=>play(ACT3,(END-ACT3)*1000).finished};
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  themes.kakuranger={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
