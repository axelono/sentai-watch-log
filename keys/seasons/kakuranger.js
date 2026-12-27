// Kakuranger · The Night of a Hundred Demons. Centimetres in the shop and street.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,svgEl,pageLayer,lerp,mix:tint}=kit;
  const {space,model:M,tau,theatre,box,ring,disc,glow,rgba,poly,line,noise,frac,rise}=kit.canvas;
  const {mats,block,move,join,ball,lathe,turn}=M,{app,add,mul}=M.vec;
  const {sin,cos,abs,PI,max,min,hypot,floor}=Math;
  const lite=kit.canvas.lightSet(),ACT2=75,ACT3=226,END=351;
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
  // Three painted distances. The skyline moves with the lens, not the train.
  function skyline(layer){
    return tex('ward'+layer,1800,776,g=>{
      const back=['#564391','#252859','#131534'][layer];
      for(let i=0;i<63;i++){
        const x=i*30,w=26+floor(52*noise(i+133)),r=noise(i+layer*201);
        const y=453-floor(r*r*(layer===1?292:189));
        box(g,x,y,w,780-y,wash(g,y,630,[back,'#131131']));
        box(g,x,y,w,3,'#c597ca8c');box(g,x+2,y-9,w*.5,11,back);
        box(g,x+w*.8,y-38,2,42,back);disc(g,x+w*.8,y-39,1.8,'#ff7f7b');
        for(let k=0;k<31;k++)for(let j=4;j<w-5;j+=7){
          const n=noise(k*137+j*12+i);
          if(n>.43)box(g,x+j,y+k*9+6,4,4,n>.89?cream:n>.71?'#a997fa':'#5eb1db7a');
        }
        if(i%5===0){
          const c=neon[floor(r*5)];
          box(g,x+2,y+26,3,90,c);glow(g,x+2,y+69,55,c,.41);
        }
      }
      if(layer===1){
        local(g,488,516);
        for(const d of both){
          for(let j=0;j<21;j++){
            const x=10+j*j*.21,v=16+j*20;
            line(g,[[d*x,v],[d*(x+.42*j+1),v+21]],j%8<4?red:cream,8);
            line(g,[[d*x,v],[-d*x,v+20]],sun,2);
          }
        }
        for(const v of [91,257]){box(g,-39,v,78,24,ink);box(g,-36,v+6,72,10,sun);}
        line(g,[[0,-103],[0,60]],cream,5);disc(g,0,-106,5,red);
        glow(g,0,-103,71,red,.88);g.restore();
      }
      box(g,0,550,1800,226,wash(g,550,776,['#10133200','#101332']));
    });
  }
  function sky(b,t,day=false,pan=0,h=185){
    box(b,-2300,-2100,4600,4200,wash(b,h-860,h+350,day?
      ['#50629d','#ffad77','#ffe8a0','#a783ab']:['#050c28','#182254','#70478a','#ee7b84','#402451']));
    const x=gradeX(t)-pan*.1,y=h-422+13*cos(t*.23);
    glow(b,x,y,576,day?sun:'#ffc6c1',.65);
    const moon=tex('harvest',344,344,g=>{
      disc(g,172,172,164,wash(g,8,334,['#fffce6','#ffe6ad','#ffac85']));
      g.clip();
      for(let j=0;j<480;j++){
        const a=j*2.4,r=noise(j+2)*161;
        disc(g,172+r*sin(a),172+r*cos(a),noise(j)*18,'#c381791a');
      }
      for(let i=0;i<46;i++)box(g,0,i*8,344,2,'#fff9d536');
    });
    b.drawImage(moon,x-144,y-144,288,288);
    const mist=tex('mist',1700,485,g=>{
      for(let i=0;i<128;i++){
        const u=noise(i)*1700,v=noise(i+943)*465;
        local(g,u,v);g.scale(3,.52);
        glow(g,0,0,36+noise(i+27)*62,'#b8a3e3',.18);
        g.restore();box(g,u,v,21+139*noise(i+8),2,'#ffddd238');
      }
    });
    for(let j=-2;j<=1;j++)b.drawImage(mist,j*1700+(t*8)%1700-600-pan*.26,h-693);
    for(let j=0;j<3;j++){
      const z=1+j*.48,off=1800*frac(.47+pan*z/1800);
      b.save();b.globalAlpha=[.53,.86,1][j];
      for(let k=-1;k<=1;k++)b.drawImage(skyline(j),k*1800-off,h-434+j*98);
      b.restore();
    }
    box(b,-2350,h+523,4700,1900,'#101332');
  }
  const gradeX=t=>139+99*sin(t*.06);

  // Rails, roof tanks and station windows establish the scale. Reuse this
  // train at three sizes so the last pullback has a yardstick.
  function commuter(o,x,y,z,s=1){
    const body=memo('express',()=>join(bar(324,78,87,steel),
      bar(326,16,94,vermilion,0,-18),bar(297,7,74,iron,0,41),bar(320,8,90,navy,0,-36),
      ...seq(9,i=>join(bar(26,26,90,i%3?fire:tile,34*i-136,10),bar(3,27,92,iron,i*34-136,10))),
      ...both.map(d=>bar(24,13,64,black,123*d,-43))));
    for(let i=0;i<6;i++)o.put(body,[x-s*i*330,y,z],O,s);
    o.flush();
    const doors=tex('windows',661,144,g=>{
      box(g,0,0,661,144,wash(g,0,144,['#e7eef6','#a0aaca','#565488']));
      box(g,0,94,661,24,'#db242a');box(g,0,116,661,4,sun);
      for(let j=0;j<10;j++){
        const u=7+65*j;
        if(j%4===0){box(g,u,7,58,136,'#454466');box(g,u+2,9,54,130,'#747594');}
        box(g,u,19,57,65,ink);box(g,u+5,25,47,51,wash(g,28,77,[cream,'#c28564']));
        if(j%4===0)box(g,u+25,7,5,136,ink);
        else{
          disc(g,u+36,55,9,ink);box(g,u+24,63,22,14,ink);
          box(g,u+5,25,47,5,'#fffcea');
        }
      }
    });
    for(let i=0;i<6;i++)poster(o,x-s*i*330,y,z-47*s,323*s,76*s,doors);
    o.light([x+s*154,y,z-46*s],96*s,sun,.73);
  }
  function rail(o,y,z,s=1){
    const span=memo('overpass',()=>join(bar(449,31,133,iron,0,-15),bar(452,5,138,steel),
      bar(451,5,140,cyan,0,-8),bar(59,570,76,tile,0,-311),bar(143,26,100,navy,0,-47),
      ...both.map(d=>bar(99,13,105,iron,51*d,-64,0,[0,0,.61*d]))));
    for(let j=-7;j<=7;j++)o.put(span,[(j+.5)*445*s,y,z],O,s);
    o.flush();
  }
  function blocks(o){
    const {P,b,L}=o;
    const lots=memo('blocks',()=>space.blocks({x:[-7,7],z:[-4,9],cell:326,
      skip:(x,z)=>!x||z===0||abs(x)<3&&z<1,
      height:(x,z)=>98+noise(x*75+z)*min(844,abs(x)*205),inset:[78,141]}));
    const B=M.beams(L,P.pos);
    const seen=lots.filter(q=>space.inView(P,P.view([q.cx,q.h/2,q.cz]),q.r,900,1026,lite?2900:3970));
    seen.sort((p,q)=>space.depthKey(P,[q.cx,q.h/2,q.cz])-space.depthKey(P,[p.cx,p.h/2,p.cz]));
    for(const q of seen){
      const far=P.view([q.cx,0,q.cz])[2]>1230;
      M.highrise(b,P,q,{B,lean:true,lit:.94,col:'#282854',lamp:noise(q.seed)>.55?cream:aqua,detail:far?0:1});
      if(!far&&q.gx%2===0){
        o.put(memo('tank',()=>join(at(cyl(53,83,tile),0,71),at(cyl(56,7,steel),0,113),
          ...both.map(d=>bar(7,41,67,iron,d*31,18)),bar(8,132,8,iron,50,66))),[q.cx,q.h,q.cz]);o.flush();
        o.light([q.cx+50,q.h+132,q.cz],26,red,.83);
      }
    }
  }
  function district(b,c,t){
    const u=rise(t,0,9),cam=camera(t,[[0,[-831,1121,-1547],[85,221,1087]],
      [5,[210,613,-932],[85,283,615]],[9,[0,304,-302],[6,270,366]]]);
    const o=world(b,cam);
    sky(b,t,false,cam[0][0]*.4,111+o.P.horizon*.42);

    carpet(o,0,-1920);
    blocks(o);yard(o,t);
    for(const d of both){
      o.path([[d*128,1,-920],[d*128,1,2570]],sun,3);
      for(let i=0;i<29;i++){
        const z=93*i-824;
        o.light([d*127,12,z],36,d<0?red:cream,.74);
      }
    }
    rail(o,224,0);commuter(o,-1940+397*t,276,0);
    rain(c,t,.28+.66*u);
    c.save();c.globalAlpha=windowAt(t,1,2,5.6,7);
    text(c,'一 九 九 四',0,290,42,cream);
    text(c,'1 9 9 4    /    2 3 : 5 9',0,335,24,ice,'monospace');c.restore();
  }
  // The crossing pictogram unpins one foot, looks around, then runs off.
  function crossing(b,c,t){
    const u=rise(t,63.4,66),run=rise(t,67,74),drop=rise(t,66,68.4);
    const p=[-54+96*u+214*run,191-178*drop+abs(sin(t*8))*11*run,-249*run];
    const cam=camera(t,[[61,[87,67,-473],[-74,75,0]],[64,[41,203,-206],[-55,216,3]],
      [66,[63,195,-246],[0,215,-4]],[68.8,[76,44,-367],[52,50,-72]],[73,[196,26,-591],[204,61,-241]]]);
    const o=world(b,cam);city(o,t,{begin:-2,rows:11});
    const pole=memo('crossing',()=>join(bar(9,173,9,iron,-54,86),bar(87,161,28,soot,-54,235),
      bar(76,71,4,black,-54,199,-16),bar(76,71,4,black,-54,274,-16),bar(92,6,52,iron,-54,317,-9),
      bar(92,6,48,iron,-54,241,-9)));
    o.put(pole);o.flush();
    const trace=rise(t,61,63.6);
    for(let i=0;i<55*trace;i++){
      const q=i/55;
      const v=o.P.proj([-54+17*sin(14*q)*(1-q),q<.55?2:182*(q-.55)/.45,-220*max(0,1-q/.55)-23]);
      if(v)disc(b,v[0],v[1],min(42,6430/v[2]),ink);
    }
    for(const d of both)o.path([[-54+d*19,284,-18],[-54-d*19,262,-18]],'#663847',4);
    const xy=(x,y)=>add(p,[x,y,-24]);
    const q=o.P.proj(xy(0,24+7*u));
    if(q){
      const col='#52ffbf',pace=(1-u)*.7+sin(t*12)*u;
      const seg=(x,y,a,v,w)=>o.path([xy(x,y),xy(a,v)],col,w*o.P.f/q[2]);
      seg(0,17,0,-2,10);
      for(const d of both){
        seg(0,-1,d*pace*11,-13,6);seg(0,12,-14*d*pace,2+14*u*(1-drop),6);
      }
      disc(b,q[0],q[1],o.P.f*7/q[2],col);o.light(p,68,col,.47);
      shade(o,p[0],0,p[2]-21,41,31,'#52ffbf44');
    }
    rain(c,t);box(c,-1900,-1540,3800,3080,rgba('#05071a',rise(t,72,74)));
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
  function city(o,t,{fold=0,begin=0,rows=8,wet=true,stamp=0,wallRun=false}={}){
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
        if(z-z0<2010&&z+211>z0+12){
          const a=max(-211,z0+10-z),h=d<0?a:211,k=d<0?211:a;
          const corners=[map(-6,0,h),map(-6,0,k),map(-6,549,k),map(-6,549,h)];
          M.pin(o.b,o.P,corners,facade(i),{nu:z-z0>950?2:lite?5:8,nv:2,steady:true,
            part:[d<0?(a+211)*480/422:0,0,(211-a)*480/422,620]});
          o.light(map(-50,219,0),173,neon[i],.34);
        }
        if(wallRun){
          // The soles run on the projecting fascia at x = ±348.
          o.put(memo('ledge'+d,()=>join(bar(87,72,440,tile),
            bar(5,7,439,d<0?ruby:cyan,-41*d,-31),
            bar(6,5,439,steel,-41*d,32))),[391*d,258,z]);o.flush();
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
        // Clear the apex of the wall jump. In the inverted street
        // the same cables must hang short of the train's running board.
        const x=(wallRun?476:351)*(j%4===0?1:-1);
        const wire=wallRun?989:wet?545:411;
        o.put(memo('pole'+wire,()=>join(bar(12,wire+75,12,iron,0,(wire+75)/2),
          bar(175,6,11,iron,0,wire),bar(128,5,9,iron,0,361),bar(63,9,21,cyan,33,358))),[x,0,z]);o.flush();
        for(let k=-1;k<=1;k++)o.path(seq(16,l=>[x*(1-2*l/15)+k*66,wire-108*sin(PI*l/15),z+880*l/15]),ink,3);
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
    if(t<9)return district(b,c,t);
    sky(b,t);
    if(t<17){
      const cam=camera(t,[[0,[-129,417,-740],[0,201,611]],[9,[128,108,48],[-116,88,482]],
        [13,[-91,34,199],[-201,59,511]],[17,[-214,21,362],[-241,37,527]]]);
      const o=world(b,cam);
      city(o,t);bicycle(o,288,774);vending(o,t,[-296,3,707]);
      const z=442+41*rise(t,10,17),x=112-366*rise(t,7,16);
      shade(o,x,2,z,49,28);kitty(o,t,[x,1,z],1.47,1.22);
      if(t>12)shutters(o,t);
      rain(c,t);
      return;
    }
    if(t>=61)return crossing(b,c,t);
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
      const u=rise(t,57,61),z=1444-2260*u,o=world(b,[[161*sin(u*4),126+143*u,z-449],[0,73,z+126]]);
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
  // Small painted blocks around the tracks. The warm pools of light
  // continue across the water later as broken ribbons.
  function grid(){
    return tex('grid',1152,1152,g=>{
      box(g,0,0,1152,1152,'#100e29');
      for(let i=0;i<12;i++){
        for(const d of both){
          box(g,0,i*96+46+7*d,1152,2,d<0?'#bb6e78':'#2b6992');
          box(g,i*96+46+7*d,0,2,1152,d<0?'#77405b':'#213652');
        }
        for(let j=0;j<12;j++){
          local(g,96*i,96*j);
          box(g,-36,-36,73,73,'#2a254f');
          for(let k=0;k<9;k++){
            const x=k%3*23-30,y=floor(k/3)*23-30;
            box(g,x+2,y+4,17,16,ink);box(g,x,y,17,16,k%3?'#42355d':'#595077');
            box(g,x,y,15,1,aqua);box(g,x+3,y+3,9,7,'#151635');
          }
          for(let k=0;k<8;k++){
            const x=-32+k*12,lit=noise(i*7+j+k)>.4;
            box(g,x,43,4,2,lit?sun:red);box(g,47,x,2,5,lit?ice:violet);
          }
          glow(g,-46,46,32,i%2?red:aqua,.49);
          g.restore();
        }
      }
    });
  }
  function carpet(o,y,z=-2000){
    const y0=min(0,o.P.horizon);
    box(o.b,-1950,o.P.horizon+121,3900,2290-y0,'#121636');
    // Only subdivide cells that actually cross the near plane. From an
    // oblique angle the ground can also enter the frame from one side.
    const P=o.P,pic=grid();
    function floorCell(l,r,a,b,n){
      const quad=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],v=quad.map(P.view);
      if(v.every(p=>p[2]<5))return;
      if(v.every(p=>p[0]>1.88*p[2])||v.every(p=>p[0]<-1.88*p[2]))return;
      if(v.every(p=>p[1]<-1.91*p[2])||v.every(p=>p[1]>1.91*p[2]))return;
      if(n>0&&v.some(p=>p[2]<=20||p[2]<(r-l)*1.72)){
        const x=(l+r)*.5,m=(a+b)*.5;
        floorCell(l,x,a,m,n-1);floorCell(x,r,a,m,n-1);
        floorCell(l,x,m,b,n-1);floorCell(x,r,m,b,n-1);return;
      }
      const f=1152/9800;
      M.pin(o.b,P,quad,pic,{nu:1,nv:1,steady:true,part:[(l+4900)*f,(z+9800-b)*f,(r-l)*f,(b-a)*f]});
    }
    const n=lite?14:22;
    for(let j=0;j<n;j++)for(let k=0;k<n;k++){
      const a=z+j*9800/n,l=k*9800/n-4900;
      floorCell(l,l+9800/n,a,a+9800/n,4);
    }
  }
  function mural(){
    return tex('waves',1024,384,g=>{
      box(g,0,0,1024,384,wash(g,0,384,['#160f2b','#203262','#0d142e']));
      for(let j=0;j<6;j++)for(let i=0;i<10;i++){
        const x=i*120-60*(j%2),y=j*53+75;
        disc(g,x,y,77,'#182144');
        for(let k=1;k<7;k++)ring(g,x,y,k*11,k===6?'#fcaa5e':'#439db2',2);
      }
      for(const v of [6,376]){
        box(g,0,v,1024,7,leaf);
        for(let j=0;j<39;j++)disc(g,j*27,v<10?22:363,4,sun);
      }
    });
  }
  function yard(o,t){
    const p=o.P;
    for(let j=2;j>=0;j--){
      const z=j*609-270;
      for(const d of both){
        const x=d*633;
        if(!p.proj([x,0,z]))continue;
        o.put(memo('yardRoof',()=>join(bar(560,117,540,wood,0,57),bar(598,16,578,iron,0,119),
          ...seq(14,k=>bar(601,9,8,tile,0,129,k*42-278)),
          bar(589,4,8,fire,0,115,-288),bar(36,190,43,iron,224,89,219))),[x,0,z]);
      }
    }
    o.flush();
    for(let i=0;i<13;i++){
      const z=347*frac(i*.47+t*.11)*11-1086,d=i%2?1:-1;
      o.put(memo('cab',()=>join(bar(47,21,76,navy,0,12),bar(41,13,44,tile,0,28),
        ...both.map(k=>bar(11,6,5,fire,k*16,12,-38)))),[d*84,0,z]);
    }
    o.flush();
  }
  function shutters(o,t){
    const panel=memo('shutter',()=>join(...seq(18,i=>bar(228,9,9,tile,0,i*9,0)),
      ...seq(12,i=>bar(228,1,11,steel,0,i*13+4,0)),bar(230,6,15,wood)));
    const y=218-94*rise(t,12,16);
    o.put(panel,[-236,y,551]);o.flush();
    poster(o,-236,y+72,545,167,61,mural());
  }
  // A grid of windows wakes up one floor at a time.
  function tenement(o,t,x,y,z,awake){
    const high=memo('tenement',()=>join(bar(454,751,289,tile,0,367),
      ...seq(10,j=>bar(479,9,339,iron,0,j*75+5)),bar(475,23,324,steel,0,750),
      bar(284,83,140,navy,0,792),bar(5,195,5,steel,68,854)));
    o.put(high,[x,y,z]);o.flush();
    const front=tex('balconies',483,800,g=>{
      box(g,0,0,483,800,wash(g,0,800,['#413867','#23142e']));
      for(let j=0;j<10;j++)for(let k=0;k<6;k++){
        const a=k*80,v=j*80;
        box(g,a,v,75,67,ink);box(g,a+4,v+4,66,57,noise(k+j*19)>.5?'#e29b64':'#2e4376');
        box(g,a+37,v,5,66,ink);box(g,a,v+55,75,3,ink);
        for(let i=0;i<7;i++)box(g,a+i*11,v+52,2,23,ink);
        box(g,a,v+77,80,3,'#99799d');
      }
    });
    poster(o,x,y+367,z-171,452,747,front);
    for(let i=0;i<60;i++){
      const v=rise(awake,.009*i,.009*i+.19);
      if(v>0)iris(o,[x+75*(i%6-2.5),y+34+74*floor(i/6),z-173],29,.99*(1-v)+.98*max(0,cos(i+t*4))**47);
    }
  }
  function overpass(b,c,t){
    const u=rise(t,90,95),a=rise(t,94,101),v=t-90;
    const o=world(b,camera(t,[[90,[-103,57,-670],[25,360,301]],[96,[301,464,-868],[18,551,419]],
      [102,[-53,211,-829],[0,216,176]]]));
    sky(b,t,false,-213*sin(t*.32),o.P.horizon);carpet(o,0);
    tenement(o,t,-651,0,912,u);tenement(o,t,619,0,876,u);
    const lift=118*sin(a*PI),y=348+lift;
    rail(o,y,527,.73);commuter(o,-1475+v*305,y+38,527,.73);
    const p=[-42+45*sin(t),-284+541*u+lift,217];

    const gate=o.P.proj([0,7,217]);
    if(gate){
      shade(o,0,4,217,243,174,'#050620');
      for(let j=0;j<3;j++)o.path(seq(33,k=>[(237+j*8)*sin(k*tau/32),9,(163+j*7)*cos(k*tau/32)+217]),violet,4-j);
    }
    b.save();
    const root=o.P.proj([0,0,217]);
    if(root){
      const edge=seq(24,j=>o.P.proj([222*cos(j*PI/23),4,217-153*sin(j*PI/23)]));
      b.beginPath();b.moveTo(-1900,-1490);b.lineTo(1900,-1490);b.lineTo(1900,root[1]);
      for(const q of edge)if(q)b.lineTo(q[0],q[1]);
      b.lineTo(-1900,root[1]);b.closePath();b.clip();
    }
    claw(o,p,t,1,1.46);o.flush();b.restore();
    for(const d of both){
      const snake=seq(55,i=>[d*(443+126*sin(2*t+.17*i))-d*a*377*i/54,
        y+79*sin(t*2+i*.31)+sin(a*PI)*143-203*i/54,628-15*i]);
      o.put(M.tube(snake,13,6,soot));
      o.put(memo('snakeHead',()=>join(oval(0,0,0,43,33,49,iron),...both.map(k=>oval(k*22,9,-37,10,6,8,ruby)))),snake[54]);
      o.flush();
      for(let i=0;i<54;i+=5)o.light(snake[i],27,aqua,.22+.22*sin(t*5+i*.2));
    }
    spray(c,o.P.proj([0,y,464]),ramp(t,94.4,96),426,sun);
    if(t>99)smoke(c,[0,115],ramp(t,99,102),767,violet);
  }
  function lanternRise(b,c,t){
    const u=rise(t,102,112),y=-113+908*u;
    const o=world(b,[[205*cos(t*.64),152+477*u,-853-195*u],[0,169+581*u,122]]);
    sky(b,t,false,198*u,o.P.horizon);carpet(o,0);
    for(const d of both)tenement(o,t,582*d,0,378,.9);
    for(let j=9;j>=0;j--){
      const z=j*137-(t-104)*58+190,x=265*sin(4*j+.9*t);
      if(j%3===0)vending(o,t,[x,92+15*cos(t*13),z],1);
      else if(j%3===1)umbrella(o,t,[x,81+116*abs(sin(t*5+j)),z],1.33);
      else lantern(o,t,[x,239+99*sin(j+t*3),z],1.4);
    }
    for(let i=0;i<34;i++){
      const p=[sin(i*2.41+t*.82)*(316+noise(i)*429),y-767*noise(i+54),193+421*cos(i*7)];
      if(p[1]>0)o.light(p,36,red,.84);
    }
    const p=[103*sin(t*1.6),y,0];lantern(o,t,p,1.3+5*u);
    if(u>.44)for(const d of both){
      const q=seq(16,i=>add(p,[d*(74+39*sin(i*.41+t)),-191-i*21,47]));
      o.path(q,red,6);
    }
  }

  function parade(b,c,t){
    if(t>=90){
      if(t<102)overpass(b,c,t);else lanternRise(b,c,t);
      rain(c,t);return;
    }
    const cam=camera(t,[[65,[-94,69,-705],[0,131,611]],[70,[173,153,0],[0,116,571]],
      [77,[-91,64,-356],[-66,134,195]],[82,[-123,217,-619],[32,211,166]],
      [88,[82,212,26],[39,206,525]],[91,[176,43,-244],[0,486,803]]]);
    const o=world(b,cam);
    city(o,t,{begin:-1,rows:10});
    if(t<79){
      const walk=rise(t,67,70),z=693-61*(t-66);
      shade(o,-87,0,z,94,66);
      vending(o,t,[-92+26*sin(t*5)*walk,walk*(89+16*abs(sin(10*t))),z],walk);
      for(const d of both)runner(o,1,t,[99+d*69,1,z-194+d*55],.81,.17*d);
      o.flush();
      if(t>71)umbrella(o,t,[232,60+143*abs(sin(3*t)),z+161],.94);
    }else{
      for(let j=7;j>=0;j--){
        const z=260+127*j,x=211*sin(t*1.16+j*2.61);
        if(j%2)umbrella(o,t,[x,70+151*abs(sin(t*3+j)),z],1.3);
        else lantern(o,t,[x,238+88*cos(j+t*2),z],j?1.32:1.88);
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
    o.put(top,[x,y,z]);o.flush();
    const store=tex('storefront',800,294,g=>{
      box(g,0,0,800,294,wash(g,0,294,['#38324b','#141532']));
      for(let j=0;j<3;j++)box(g,0,7+j*15,800,13,[aqua,cream,red][j]);
      box(g,231,0,338,57,ink);
      text(g,'NIGHT  MART',400,41,36,cream,'monospace');
      for(let i=0;i<8;i++){
        const v=i*98+10;
        box(g,v,69,89,217,wash(g,69,285,['#ffebb8','#a2b6db','#314077']));
        if(i===3||i===4){box(g,v+32,164,22,8,ink);continue;}
        for(let j=0;j<4;j++){
          for(let k=0;k<7;k++)box(g,v+3+k*12,150+j*35,9,17+8*noise(j+k),neon[(k+j+i)%5]);
          box(g,v,174+j*35,89,6,ink);
        }
        poly(g,[[v,72],[v+24,72],[v+88,232],[v+88,281]],'#fffee53b');
      }
    });
    poster(o,x,y-116,z-236,w,206,store);
    o.light([x,y-53,z-237],173,aqua,.38);
  }
  function chase(b,c,t){
    if(t<120){
      const u=rise(t,112,120),o=world(b,[[285-370*u,194-119*u,-785+355*u],[0,89,0]]);
      sky(b,t,false,120*u,63);carpet(o,-222);
      for(const d of both)tenement(o,t,d*746,-481,912,1);
      roof(o,0,0,36,1030);o.flush();
      five.forEach(i=>{
        const h=rise(t,112.2+i*.58,113.5+i*.58),p=[(i-2)*108,665*(1-h),35+57*abs(i-2)];
        shade(o,p[0],2,p[2],55,39);
        runner(o,i,t,p,1.13,(i-2)*.2,0,'ready');
        smoke(c,o.P.proj(p),ramp(t,113.48+i*.58,114.3+i*.58),86,colors[i]);
      });o.flush();
    }else if(t<131){
      const u=ramp(t,120,131),z=u*2750,arc=PI*rise(t,122,127),narrow=b.canvas.height>b.canvas.width;
      const o=world(b,[[87*sin(5*u),325+85*sin(u*8),z-(narrow?764:629)],
        [(narrow?-31:92)*cos(arc),259+401*sin(arc),z]]);
      city(o,t,{begin:-2,rows:14,wallRun:true});
      // Offset each shadow in time as well as depth so the copies
      // fan out into two arcs as the runners switch walls.
      const clones=windowAt(t,120.8,122.4,127.1,129.3);
      for(let j=clones?(lite?1:3):0;j>=0;j--){
        const clock=t-.31*j,cross=rise(clock,122,127);
        b.save();
        if(j)b.globalAlpha=clones*.64/j;
        for(const d of both){
          const wall=d*(348-696*cross);
          runner(o,d>0?2:0,clock,[wall,258+(342-66*d)*sin(PI*cross),z+91*d+131*j],1.19,PI,d*PI*(.5-cross));
        }
        o.flush();b.restore();
      }
      for(let j=0;j<3;j++){
        const h=ramp(t,125+j*.33,127.6+j*.33);
        if(h>0&&h<1)star(o,[-305+650*h,343+72*j-144*h,z+110-336*h],t,1.23);
      }
      o.flush();smoke(c,[0,0],ramp(t,127,128),575);
    }else if(t<140){
      const u=rise(t,134,136),o=world(b,[[186*cos(t*.88),95+27*u,-570-297*u],[239*rise(t,135,140),49+36*u,0]]);
      sky(b,t,false,168*u,111);carpet(o,-329);
      for(const d of both)tenement(o,t,d*727,-430,907,1);
      const x=421*rise(t,135,140),y=231*u+31*abs(sin(t*6))*u;
      for(const d of both){
        const a=.79*sin(t*6)*d*u;
        o.put(memo('houseLeg',()=>join(bar(64,309,62,white,0,-153),bar(143,38,228,wood,0,-302,-18),bar(148,8,232,lacquer,0,-286,-18),...both.map(k=>bar(116,36,28,oak,0,-335,-16+61*k)))),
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
      // The scarf stays on a decoy. The machine spits out a can
      // with feet, and a very familiar pair of eyes.
      const sink=rise(t,140,143),out=rise(t,144,146.5);
      const decoy=rise(t,141.75,142.7),tip=rise(t,145.7,146.65);
      if(decoy){
        const log=memo('decoy',()=>join(at(cyl(29,136,wood),0,68),
          at(cyl(27,3,oak),0,137),at(cyl(19,3,wood),0,138),at(cyl(15,3,oak),0,139),
          ...seq(9,i=>bar(2,124,2,i%2?black:oak,29*cos(i*.7),68,29*sin(i*.7))),
          at(cyl(32,19,mats.paint(colors[4])),0,110),bar(46,11,8,ink,0,109,-28),
          ...both.map(d=>bar(9,3,4,fire,11*d,110,-32,[0,0,d*.23]))));
        o.put(log,[-117,30*tip+24*sin(PI*decoy),8],[0,0,1.57*tip],decoy);o.flush();
      }
      const p=t<144?[-117,-211*sink,8]:[103,24*(1-out)+42*sin(out*PI),81-138*out];
      if(sink<1||out>0){
        const edge=o.P.proj([-117,0,8]);b.save();
        if(t<144&&edge){b.beginPath();b.rect(-1700,-1500,3400,1500+edge[1]);b.clip();}
        runner(o,4,t,p,t<144?1:out,.36,0,'henshin');
        if(out){
          const can=memo('soda',()=>join(cyl(42,91,vermilion,14),
            ...both.flatMap(d=>[at(cyl(43,6,steel,14),0,45*d),at(cyl(42.6,4,fire,14),0,34*d)])));
          const label=tex('sodaLabel',188,190,g=>{
            disc(g,93,96,92,cream);disc(g,93,96,83,red);disc(g,95,97,76,ink);
            text(g,'NIN',94,92,63,cream,'monospace');text(g,'POP',94,146,64,aqua,'monospace');
          });
          const [x,y,z]=add(p,[0,94*out,-6*out]);
          o.put(can,[x,y,z],O,out);o.flush();
          poster(o,x,y,z-43*out,64*out,64*out,label,true);
        }else o.flush();
        b.restore();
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
      bar(177,24,449,iron,0,96),...both.map(d=>bar(5,2,448,gold,83*d,108))));
    for(let j=3;j>=0;j--)o.put(car,[0,0,z+648*j]);o.flush();
  }
  // The monster wears a whole ward. Its "eyebrows" are the tiled eaves
  // of the station, its whiskers are power lines and its eyes are lanterns.
  const teal='#41d5c5',ochre='#ec9c50',jade=mats.paint('#146578');
  function lacquerFace(){
    return tex('lion',1000,660,g=>{
      local(g,500,0);
      const path=kit.canvas.path;
      path(g,'M-494 14 Q0 54 494 14 L445 348 Q406 535 193 620 Q0 688 -193 620 Q-406 535 -445 348Z',
        wash(g,0,664,['#07172c','#173758','#16647a','#1c335f','#0e102c']),leaf,11);
      for(let j=0;j<72;j++){
        const x=448*sin(j*4.64),y=152+noise(j)*269;
        for(let n=1;n<5;n++)ring(g,x,y,n*8,'#65b5cf44',2);
      }
      for(const d of both){
        g.save();g.scale(d,1);
        path(g,'M12 211 Q55 42 307 67 Q442 80 490 2 Q458 162 370 192 Q205 305 12 211',
          wash(g,40,216,['#ffdb6b','#e99136','#c53925','#651834']),ink,13);
        for(let j=0;j<4;j++)path(g,'M'+(51+j*17)+' 161 Q143 '+(65+j*18)+' 298 '+(99+j*18)+' Q410 '+(100+j*18)+' 451 '+(68+j*13),
          'transparent',j%2?'#f59a3e':cream,6);
        disc(g,212,268,153,ink);ring(g,212,268,158,ochre,12);
        path(g,'M430 219 Q523 470 252 527 Q404 443 223 421 Q420 412 430 219',
          wash(g,228,485,[leaf,red,'#a40f35']),cream,5);
        for(let k=0;k<3;k++)line(g,[[439-k*12,271],[367-k*13,367],[267-k*6,398]],ice,5);
        const curl=seq(49,i=>[373+cos(i*.14)*(58-i),375+sin(i*.14)*(58-i)]);
        line(g,curl,ink,14);line(g,curl,leaf,6);
        g.restore();
      }
      path(g,'M-312 417 Q-91 493 0 430 Q115 488 312 417 Q238 631 0 634 Q-238 631 -312 417',ink,red,23);
      for(let j=-4;j<=4;j++){
        const x=j*49,y=478-abs(j)*5;
        poly(g,[[x-23,y],[x+23,y],[x+16,519],[x-17,524]],cream,ochre,4);
        poly(g,[[x-20,589-j*j*2],[x+18,589-j*j*2],[x+14,550-j*j],[x-14,549-j*j]],'#f1af66',ink,2);
      }
      for(const d of both){
        g.save();g.scale(d,1);
        path(g,'M202 462 L296 417 Q289 515 178 597 Q217 522 202 462',cream,ink,7);
        path(g,'M207 466 L245 451 L200 559Z','#f9a749');
        g.restore();
      }
      path(g,'M0 219 L51 321 Q173 341 109 413 L0 447 L-109 413 Q-173 341 -51 321Z',
        wash(g,228,459,[leaf,'#d96a23','#ab1c20']),ink,9);
      for(const d of both)disc(g,d*73,380,25,ink);
      poly(g,[[0,56],[63,109],[0,203],[-63,109]],ink,cream,6);
      poly(g,[[0,71],[42,113],[0,179],[-42,113]],teal);
      for(let j=0;j<5700;j++)box(g,noise(j)*786-393,95+412*noise(j+4),2+5*noise(j+19),1,'#ffedb331');
      g.restore();
    });
  }
  function lanternEye(o,p,time,wake,s){
    const {P,b}=o,q=P.proj(p);
    if(!q)return;
    const r=s*P.f/q[2],blink=1-.91*max(0,sin(time*1.63))**73;
    local(b,q[0],q[1],r);
    const bulb=tex('bulb',256,256,g=>{
      local(g,128,128);
      disc(g,0,0,124,wash(g,-124,124,['#84102a','#fa5229','#ff9c41','#e01a2b','#680a33']));
      for(let j=-6;j<=6;j++){
        const v=j*18,k=Math.sqrt(124**2-v*v);
        line(g,[[-k,v],[0,v+10],[k,v]],'#5a0d2d99',4);
      }
      ring(g,0,0,120,leaf,5);ring(g,0,0,99,'#7c121c',7);
      g.restore();
    });
    b.drawImage(bulb,-111,-111,222,222);
    b.scale(1,max(.025,wake*blink));
    glow(b,0,0,212,sun,.86*wake);disc(b,0,0,77,cream);disc(b,0,0,61,leaf);
    const dx=18*sin(time*.87);
    disc(b,dx,4,47,ink);disc(b,dx-17,-12,13,'#ffffed');
    disc(b,dx+20,20,6,aqua);b.restore();
  }
  function keep(o,t,x,y,z,open,s=1){
    if(open<=0)return;
    for(let j=4;j>=0;j--){
      const h=rise(open,j*.124,.504+j*.124);
      if(h<.01)continue;
      const w=657-j*96;
      const level=memo('keep'+j,()=>join(bar(w,114,w*.74,white,0,57),
        bar(w+22,13,w*.79,lacquer),bar(w+36,8,w*.8,gold,0,13),
        ...seq(5,i=>bar(w+158-53*i,16,w*.76+144-45*i,i===0?gold:i===1?jade:tile,0,117+i*15)),
        ...both.flatMap(d=>[bar(121,13,96,gold,d*(w/2+62),140,-w*.4,[0,0,d*.31]),
          bar(97,27,99,tile,d*(w/2+62),156,-w*.4,[0,0,d*.31]),
          ...seq(6,k=>bar(9,66,16,wood,d*(w/2+4),64,(k-2.5)*.11*w))])));
      const p=[x,y+j*156*s,z];
      o.put(level,p,[1,0,0,0,h,0,0,0,1],s);o.flush();
      const windows=tex('keep front',704,127,g=>{
        box(g,0,0,704,127,wash(g,0,127,['#491e31','#f59748','#ffefaf','#a74233']));
        for(let i=0;i<24;i++)box(g,i*30,0,5,127,'#33102d');
        for(let i=0;i<5;i++)box(g,0,i*31,704,4,'#5d2934');
        for(let i=0;i<=6;i++)box(g,i*116,0,14,127,ink);
      });
      poster(o,x,p[1]+61*h*s,z-w*.378*s,w*.98*s,82*h*s,windows);
      o.light([x,p[1]+71*h*s,z-w*.41*s],263*s,leaf,.25);
    }
    if(open>.69){
      const r=rise(open,.69,1)*s;
      o.put(memo('spire',()=>join(at(cyl(9,219,gold),0,61),...seq(6,j=>at(cyl(54-j*6,8,gold),0,j*22)),
        oval(0,166,0,17,22,17,fire))),[x,y+749*s,z],O,r);o.flush();
    }
  }
  // Units for the long shot are metres. Stride is shared between the
  // footfall, cables, lanterns, crown and the little station on its brow.
  function streetGod(o,t,atZ,growth,castle,detail=true){
    const {b,P,put}=o,phase=(t-192)*2.24,step=sin(phase);
    const h=537-286*(1-growth)+growth*31*abs(step),x=42*step*growth;
    const base=[x,h,atZ],pt=(u,v,w)=>[x+u,h+v,atZ+w];
    for(const d of both){
      const lift=max(0,d*step)*173*growth,dx=d*413;
      const foot=[dx,lift+49,atZ-142+198*d*cos(phase)];
      const knee=pt(dx*1.24,-173+lift*.59,-174+97*d*cos(phase));
      put(beam(pt(dx*.68,21,0),knee,102,tile));
      put(beam(foot,knee,77,iron));
      put(memo('knees',()=>join(oval(0,0,0,121,99,102,jade),bar(146,12,66,gold,0,0,-68))),knee);
      put(memo('stomper',()=>join(bar(286,76,413,wood),bar(309,23,438,lacquer,0,-30),
        ...seq(4,i=>bar(45,48,121,steel,(i-1.5)*68,14,-179,[.18,0,0])))),foot);
      const elbow=pt(d*(729+55*step),27,-21-152*step*d);
      const palm=add(elbow,[d*74,-179+81*cos(phase),-243]);
      for(const [a,z] of [[pt(d*402,98,12),elbow],[elbow,palm]]){
        put(beam(a,z,61,iron));
        for(const k of both)put(beam(add(a,[0,k*39,-51]),add(z,[0,k*39,-51]),4,leafMat));
        if(detail)for(let j=1;j<7;j++)put(memo('stripe',()=>bar(13,27,11,fire)),add(mid(a,z,j/7),[0,0,-59]));
      }
      put(memo('fist',()=>join(oval(0,0,0,81,69,102,tile),
        ...seq(4,j=>bar(27,108,36,gold,(j-1.5)*35,-55,-36,[.47,0,0])))),palm,[.3,0,d*.51]);
      if(detail&&growth>.86){
        const q=P.proj([dx,7,foot[2]]);
        smoke(b,q,frac(phase/tau+(d===1?.5:0)) * 2.4,164,ice);
      }
    }
    put(memo('ward',()=>join(oval(0,0,0,545,331,412,tile,14),bar(1120,77,827,iron,0,226),
      bar(1142,11,834,gold,0,248),bar(1169,33,856,jade,0,287),
      ...both.flatMap(d=>[bar(133,342,327,tile,481*d,41,-153,[0,0,.26*d]),
        bar(302,28,513,vermilion,d*482,155,-115,[0,0,.32*d])]))),base);
    o.flush();
    // Repeated facades of the very same shops ride the back.
    for(const d of both)for(let j=2;j>=0;j--){
      const a=d*(439-116*j),l=(1-castle)*21*sin(j+phase),v=399+l;
      const rear=j===0?-212:136+71*j;
      put(memo('block'+j,()=>join(bar(152,195,161,iron),bar(182,31,177,navy,0,100),
        bar(187,7,187,gold,0,85),bar(9,104,8,iron,46,151))),
        pt(a,v,rear),O,1-.43*castle);
      o.flush();poster(o,x+a,h+v,atZ+rear-83,148*(1-.43*castle),171*(1-.43*castle),facade((j+2+d)%5));
    }
    keep(o,t,x,h+286,atZ+92,castle,.84);
    const head=pt(0,-17,-432),chin=34*(.5+.5*cos(phase));
    put(memo('skull',()=>join(oval(0,0,55,397,263,157,black,12),
      ...both.flatMap(d=>[at(lathe([[66,0],[42,106],[0,261]],8,gold),d*277,189,0,[0,0,-d*.44]),
        bar(301,19,159,gold,d*281,206,-66,[0,0,d*.24]),
        bar(323,29,172,tile,d*281,229,-66,[0,0,d*.24])]))),head);
    put(memo('jaw',()=>join(bar(427,44,174,lacquer),bar(391,13,183,gold,0,-21),
      ...seq(8,j=>bar(26,36,34,white,(j-3.5)*46,36,-67)))),add(head,[0,-241-chin,-36]));
    o.flush();
    const mask=(u,v)=>add(head,[u*377,v*242,-147+93*u*u]);
    const n=lite?6:10;
    for(let j=0;j<n;j++){
      const a=2*j/n-1,k=2*(j+1)/n-1;
      const corners=[mask(a,-1),mask(k,-1),mask(k,1),mask(a,1)];
      M.pin(b,P,corners,lacquerFace(),{part:[j*1000/n,0,1000/n,660],nu:1,nv:2,steady:true});
    }
    for(const d of both){
      const bulb=mask(d*.421,.18);
      lanternEye(o,add(bulb,[0,0,-28]),t,rise(t,182.8,186.5),.97);
      for(let k=0;k<3;k++){
        const wire=seq(18,j=>add(head,[d*(231+29*j),-96-19*k+(.5*j*j-7*j)+23*sin(j*.31+t*2)*j/14,-130+j*7]));
        o.path(wire,ink,6-k);o.path(wire,ochre,2);
      }
      const knot=mask(d*.91,-.31);
      for(let j=1;j<=5;j++){
        const p=add(knot,[d*32*sin(.23*j+phase)*j/5,-j*33,-24]);
        put(memo('cord',()=>oval(0,0,0,19,22,19,gold,6)),p);
      }
      put(memo('tassel',()=>lathe([[41,0],[25,81],[12,105]],9,vermilion)),
        add(knot,[d*31*sin(1.15+phase),-267,-24]),[0,0,d*step*.18]);
      o.flush();
    }
    if(detail){
      const yy=h+238;
      // A narrow viaduct keeps the near rail below the lens as
      // we pull off the train. The sleepers become a gilt brow.
      put(memo('track',()=>join(bar(1103,22,48,tile),bar(1137,5,53,gold,0,-11),
        ...both.map(k=>bar(1100,2,2,steel,0,13,k*7)),
        ...seq(18,j=>bar(44,6,3,j%2?ruby:fire,j*59-501,2,-25)))),
        [x,yy-12,atZ-480]);
      if(t<182){
        const tie=memo('sleeper',()=>join(bar(4,1,35,wood),
          ...both.map(k=>bar(2,2,2,gold,0,.4,k*11))));
        for(let i=-51;i<=51;i++)put(tie,[x+10*i,yy-.5,atZ-480]);
      }
      o.flush();commuter(o,x-127+557*rise(t,178,190),yy+11,atZ-480,.21);
    }
  }
  const leafMat=mats.glow('#ffac42');
  function wardBlocks(o,t,front=false){
    const blocks=memo('alley',()=>space.blocks({x:[-9,9],z:[-8,10],cell:287,
      skip:(x,z)=>abs(x)<(z<=3?4:1)||abs(x)>6&&z<-3,
      inset:[74,119],height:(x,z)=>88+noise(x*69+z)*(z<0?189:520)}));
    const {P,b}=o;
    const road=blocks.filter(q=>(q.gz<-2)===front&&space.inView(P,P.view([q.cx,q.h/2,q.cz]),q.r,941,1062,lite?3310:4700));
    road.sort((a,b)=>space.depthKey(P,[b.cx,0,b.cz])-space.depthKey(P,[a.cx,0,a.cz]));
    for(const q of road){
      const depth=space.depthKey(P,[q.cx,0,q.cz]);
      space.solid(b,P,q,{pal:['#10132d','#292954','#5e659c'],t,lit:1,lamp:q.gx%2?cream:aqua},depth*.53);
      if(q.gz%2===0)o.light([q.cx,q.h,q.cz],25,red,.87);
    }
  }
  function procession(o,t){
    const bead=tex('parade lantern',112,155,g=>{
      box(g,45,112,17,38,red);box(g,28,6,56,121,ink);
      disc(g,56,65,52,red);ring(g,56,65,51,sun,4);
      for(let j=0;j<8;j++)box(g,15,24+j*12,82,3,ink);
      disc(g,56,65,31,cream);disc(g,56,65,20,ink);disc(g,62,56,7,ice);
    });
    for(const d of both)for(let j=lite?29:53;j>=0;j--){
      const v=j+frac(t*.91),p=[d*(820+110*sin(v*.34)+375*max(0,1-v/14)),85+45*cos(v*1.07),v*84-1064];
      const q=o.P.proj(p);if(!q)continue;
      const s=39*o.P.f/q[2];
      if(s>173)continue;
      glow(o.b,q[0],q[1],s*2,red,.54);
      o.b.drawImage(bead,q[0]-s,q[1]-s*1.4,s*2,s*2.8);
    }
  }

  function reveal(b,c,t){
    const up=rise(t,185,192),castle=rise(t,202,211),drift=rise(t,189,207);
    const cam=camera(t,[
      [179,[-257,494,-565],[-258,494,-480],670],
      [182,[-66,399,-1131],[-125,359,-443],677],
      [186,[114,201,-1346],[0,275,-380],662],
      [193,[954,293,-1924],[0,509,0],610],
      [198,[-171,985,-2223],[0,553,0],831],
      [202,[-841,405,-2119],[0,512,0],697],
      [208,[737,567,-2234],[0,684,0],692],
      [212,[349,1312,-1541],[0,881,0],799],
      [216,[0,1050,-793],[0,1056,-161],702]]);
    const o=world(b,cam);
    sky(b,t,false,cam[0][0]*.51,o.P.horizon+43);
    carpet(o,0,-2900);
    wardBlocks(o,t);procession(o,t);
    for(const d of both){
      for(let i=0;i<5;i++){
        const z=310+i*489;
        const x=d*(1242+187*sin(i*33));
        o.put(memo('flank'+i,()=>join(bar(209,296+72*i,167,navy,0,0),
          bar(212,12,199,iron,0,144+36*i))),[x,132+i*36,z]);o.flush();
        poster(o,x,132+i*36,z-87,203,289+72*i,facade((i+1)%5));
      }
    }
    shade(o,0,1,0,643,672,'#020719ba');
    streetGod(o,t,0,up,castle);
    wardBlocks(o,t,true);
    for(let i=0;i<2;i++){
      const v=windowAt(t,182,184,186,191);
      if(v>0){
        c.save();c.globalAlpha=.32;
        smoke(c,[527*(i*2-1),389],v*.64,459,'#df87b5');c.restore();
      }
    }
    if(t>=205)for(const d of both){
      const p=[d*201+42*sin((t-192)*2.24),1057+31*abs(sin((t-192)*2.24)), -327],a=rise(t,205,210);
      o.put(memo('reliquary',()=>join(bar(199,18,151,wood),bar(208,7,162,gold,0,13),
        ...both.map(k=>bar(11,217,11,lacquer,k*91,111,61)),
        bar(224,21,157,tile,0,213),bar(231,7,159,gold,0,199))),[p[0],p[1]-91,p[2]+26],O,a);
      shell(o,d,p,turn(.18,d*(t-205)*1.11,0),1.69*a);o.flush();
      o.light(p,169,red,.34*a);
    }
    rain(c,t,.28*(1-drift));
  }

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
      for(let j=-1;j<=1;j++){
        const x=j*58,along=z+68*j+215*v;
        shade(o,x,108.5,along,24,39);
        runner(o,j+2,t,[x,108,along],.96,.12*j);
      }
      o.flush();b.restore();
    }else reveal(b,c,t);
  }

  // Part 15 stays a solid mesh in every shot. Its origin is the ankle
  // hinge, so the exact same local geometry seats on either foot.
  function shell(o,d,p,r,s){
    const boots=memo('pair',()=>M.robotRig([15]));
    o.put(boots.bones[d>0?'footL':'footR'],p,r,s,memo('finish',()=>M.robotLook()));
  }
  // Choreography clocks begin at 65 for the parade and 195 for the castle.
  // The signal escape and the giant reveal extend the preceding acts.
  function journey(b,c,t){
    sky(b,t);
    if(t<112){
      parade(b,c,t);
      if(t<67)box(c,-1900,-1600,3800,3200,rgba('#05071a',1-rise(t,65,66.5)));
    }
    else if(t<148)chase(b,c,t);
    else foldCity(b,c,t);
  }

  // Painted folding screens. The mountains become a traversable cutout
  // when the party jumps through the gilded paper.
  function hills(layer){
    return tex('ridge'+layer,1640,768,g=>{
      const col=['#bc7257','#424c6c','#152648'][layer];
      for(let k=0;k<18;k++){
        const x=k*97-36,y=71+103*layer+noise(k+layer*51)*242;
        const foot=x+191;
        const ridge=seq(25,j=>[x-167+j*14,y+abs(j-12)*26+11*sin(j*32+k)]);
        poly(g,[...ridge,[foot,800],[x-197,800]],wash(g,y,700,[col,layer?'#263357':'#f8cd84']));
        line(g,ridge,'#ffe5a17c',3);
        for(let j=0;j<38;j++){
          const v=j*3.9,h=37+noise(k+j*11)*193;
          line(g,[[x-v,y+v*1.96],[x-v-h*.29,y+v*1.96+h*.46],[x-v-h*.31,y+v*1.96+h]],
            j%2?'#25153638':'#fff6cb38',2);
        }
        if(layer===2)for(let j=0;j<8;j++){
          const u=x+j*17,v=y+29*j+26,len=34+57*noise(k+j);
          line(g,[[u,v],[u-9,v-len]],ink,5);
          for(let l=1;l<5;l++)poly(g,[[u-9-l*5,v-len+l*19],[u-8,v-len-17+l*12],[u+l*7,v-len+l*17]],ink);
        }
      }
    });
  }
  function silk(){
    return tex('silk',1056,779,g=>{
      box(g,0,0,1056,779,wash(g,0,779,['#6d273e','#f18b49','#ffe4a1','#cb7e51']));
      disc(g,548,282,188,cream);
      for(let j=0;j<3;j++)g.drawImage(hills(j),-291+j*62,4,1640,777);
      for(let i=0;i<14;i++){
        const x=478+193*sin(i*44),y=164+119*cos(i*33);
        line(g,[[x-21,y-11],[x,y],[x+11,y-14]],ink,4);
      }
      for(let i=0;i<33;i++)box(g,0,780*noise(i),1056,2,'#fcecb52e');
      for(let j=0;j<6500;j++)box(g,1056*noise(j),779*noise(j+39),5,2,'#fff5b32b');
    });
  }
  function galleryWall(b,t){
    const inside=tex('inner',1596,1080,g=>{
      box(g,0,0,1596,1080,wash(g,0,1080,['#08102f','#763454','#140c24']));
      for(let j=0;j<19;j++){
        const v=66*j;
        box(g,0,v,1596,14,'#441223');box(g,0,v,1596,3,ochre);
        for(let k=0;k<35;k++){
          const x=k*47;
          box(g,x,v,7,68,'#330f1d');
          if(noise(k+j*54)>.66){
            box(g,x+9,v+16,36,42,wash(g,v+16,v+58,[red,leaf,'#aa3735']));
            for(let l=1;l<4;l++)box(g,x+8,v+8+11*l,38,2,'#411020');
            box(g,x+26,v+16,2,45,'#411020');
          }
        }
      }
      for(let j=0;j<6;j++){
        local(g,123+j*291,430+102*sin(13*j),1,.47*(j%2?1:-1));
        for(let i=-10;i<=10;i++){
          box(g,-54,i*41,124,21,'#15122c');box(g,-54,i*41,124,4,sun);
          box(g,-54,i*41,6,40,ink);
        }
        g.restore();
      }
    });
    for(let d=-1;d<=1;d++)b.drawImage(inside,d*1595-798+102*cos(t*.5),-1377,1596,2760);
    glow(b,0,0,756,ink,.8);
  }
  function throughScreen(b,c,t){
    const enter=rise(t,210,213.6),leave=rise(t,217.4,219),run=rise(t,213,218);
    const zoom=.76+enter*.97+leave*1.86;
    local(b,0,0,zoom);
    box(b,-1910,-1910,3820,3820,wash(b,-669,416,['#5c102f','#e97646','#ffe49b','#f9cf71']));
    disc(b,21,-124,152,cream);glow(b,21,-124,277,ice,.44);
    for(let j=0;j<3;j++){
      const x=90+run*(j+1)*136;
      for(const k of [-1,0,1])b.drawImage(hills(j),k*1639-612-x,-253+j*26,1640,660);
    }
    box(b,-2200,451,4400,1629,'#162748');
    for(let j=-13;j<=13;j++){
      const v=173*j+33*run;
      box(b,v,-660,7,1320,rgba(ink,1-enter));box(b,v+7,-660,2,1320,rgba(sun,1-enter));
    }
    const o=world(b,[[74*cos(t),183,-601],[0,119,91]]);
    for(let j=-4;j<=4;j++){
      const x=291*j-291*(run*2%1);
      o.put(memo('pineStep',()=>join(bar(321,17,162,tile),bar(324,5,171,gold,0,9),
        bar(19,254,26,wood,0,-132))),[x,-6,50]);
    }
    o.flush();
    for(const i of five){
      const jump=rise(t,210.1+i*.33,211.8+i*.33),v=rise(t,215.2+i*.24,217.2+i*.24);
      const x=(i-2)*(85-42*v)+65*sin(PI*run);
      const y=86*sin(PI*jump)+113*sin(PI*v)+17*abs(sin(t*4+i));
      runner(o,i,t,[x,y,167*jump+187*v],1-.42*jump,-PI/2,PI*2*v);
      if(jump>0&&jump<1)smoke(c,o.P.proj([x,63,0]),jump,99,cream);
    }
    o.flush();b.restore();
    for(let j=0;j<48;j++){
      const u=frac(noise(j)+t*.45);
      local(c,1320-2640*u,535*sin(j*4+4*u),.2+noise(j),j+u*11);
      poly(c,[[-21,0],[0,-7],[8,0],[0,6]],j%3?red:cream);c.restore();
    }
    box(c,-1900,-1900,3800,3800,rgba(cream,leave));
  }
  function shrine(o,t){
    const {b}=o;
    for(let j=-2;j<=2;j++){
      const x=j*772;
      poster(o,x,287,901,774,811,silk());
      for(let k=-2;k<=2;k++){
        const p=[x+k*154,293,881];
        o.put(memo('beamPost',()=>join(bar(18,835,20,lacquer),bar(27,73,29,gold,0,241),
          bar(31,9,33,black,0,203))),p);
      }
    }
    o.flush();
    for(const d of both){
      const p=o.P.proj([d*516,416,370]);
      if(p)glow(b,p[0],p[1],321,sun,.39);
    }
  }
  function sparrows(o,t){
    for(let i=0;i<55;i++){
      const v=frac(i*.43+t*.21),p=[734*sin(i*1.71+v),693*(1-v),212+350*cos(i+t*.31)];
      const q=o.P.proj(p);
      if(q&&q[2]>130){
        local(o.b,q[0],q[1],min(1.4,431/q[2]),t*3.2+i);
        poly(o.b,[[-15,0],[0,6],[13,-3],[0,-4]],i%3?red:sun);o.b.restore();
      }
    }
  }

  function corridor(b,c,t){
    const u=ramp(t,195,210),roll=PI*2*rise(t,199,207);
    b.save();b.rotate(roll);galleryWall(b,t);
    const z=u*2260-417,eye=[37*sin(12*u),139+58*sin(9*u),z];
    const o=world(b,[eye,[0,156,z+530]]);
    const panel=memo('door',()=>join(bar(192,343,12,fire),...seq(6,i=>bar(7,345,17,wood,38*i-95,0)),
      ...seq(8,j=>bar(194,6,18,wood,0,j*48-168)),bar(190,33,13,wood,0,-151)));
    for(let j=6;j>=-1;j--){
      const plane=j*471;
      if(plane<z-484)continue;
      const v=rise(z,plane-893,plane-556);
      for(const d of both){
        if(plane>z)o.put(panel,[d*(98+266*v),171,plane],[0,0,d*(1-v)*.034]);
        if(plane>z)o.put(memo('post',()=>join(bar(29,463,29,vermilion,0,182),bar(65,21,81,gold,0,361))),[d*226,0,plane]);
      }
      o.put(memo('walk',()=>join(bar(474,23,478,wood,0,-12),
        ...seq(10,l=>bar(451,4,35,oak,0,1,l*47-213)))),[0,0,plane+237]);
      o.put(memo('gate',()=>join(bar(584,39,56,vermilion),bar(549,8,68,gold,0,22))),[0,360,plane]);
      for(let k=0;k<10;k++){
        const angle=k*PI*.16+j;
        o.put(memo('stair',()=>bar(151,13,62,white)),[(k%2?1:-1)*(341+74*cos(angle)),42*k-29,plane+153+152*sin(angle)],[0,-angle,0]);
      }
      o.flush();
      if(plane-z>96)for(const d of both){
        const x=d*(98+266*v);
        poster(o,x,167,plane-10,173,281,silk());
        poster(o,x,39,plane-11,182,39,mural());
        o.light([x,231,plane-22],146,sun,.28);
      }
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*71;
      runner(o,j,t,[x,3+abs(sin(t*3+j))*19,z+342+80*abs(j-2)],.82,PI);
    }
    o.flush();b.restore();
    smoke(c,[0,11],ramp(t,209,210),1002,cream);
  }
  function vault(b,c,t){
    const u=rise(t,211,215),release=rise(t,217,220);
    const o=world(b,camera(t,[[210,[-374,140,-241],[-161,136,62]],
      [214,[61,169,-572],[0,114,71]],[218,[173,51,-480],[0,169,65]],[220,[0,131,-483],[0,264,66]]]));
    galleryWall(b,t);shrine(o,t);
    for(let i=0;i<3;i++){
      o.put(memo('lintels',()=>join(bar(1151,29,46,wood,0,331),bar(1118,9,51,gold,0,319),
        ...seq(7,j=>bar(24,418,24,vermilion,167*(j-3),155)))),[0,0,229+221*i]);
    }
    o.put(memo('bridge',()=>join(bar(1153,21,868,tile,0,-12),...seq(18,i=>bar(1042,2,4,gold,0,2,i*44-361)))),[0,0,102]);o.flush();
    for(const d of both){
      const p=[d*(161-24*release),136+131*release,32];
      o.put(memo('altar',()=>join(at(cyl(98,56,iron,8),0,29),at(cyl(104,6,gold,8),0,56))),[d*161,0,34]);
      shell(o,d,p,turn(.17,d*(t-211)*1.27,0),2.03-release*.66);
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
    sparrows(o,t);
    box(c,-1600,-1500,3200,3000,rgba(cream,1-rise(t,210,210.7)));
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
    const u=rise(t,220,229),joinAt=rise(t,228.5,232);
    const cameraPath=camera(t,[
      [220,[68,131,-494],[0,218,15]],[223,[-64,37,-591],[0,222,0]],
      [227,[-253,83,-402],[-94,81,-70]],[230,[-103,41,-231],[-55,69,0]],
      [232,[0,43,-179],[0,66,0]],[236,[126,229,-594],[0,244,0]]]);
    const o=world(b,cameraPath);
    const f=1-rise(t,220,227);
    shrine(o,t);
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
    for(const d of both)poster(o,d*377,294,194,141,305,mural());
    for(const d of both)lantern(o,t,[d*301,327+22*sin(t+d),216],.92,false);
    // The fortress hinges outward into the ground under the frame.
    for(const d of both){
      o.put(memo('courtyard',()=>join(bar(712,17,867,tile,356,-10,0),
        ...seq(8,j=>bar(691,2,5,irisMat,357,0,j*99-351)),
        ...seq(5,j=>bar(3,3,854,gold,83+j*97,0)))),[d*153,0,0],[0,d===1?0:PI,f*1.17]);
    }
    o.put(memo('deck',()=>join(bar(314,7,898,iron,0,-5),...seq(10,j=>bar(310,2,4,gold,0,0,j*79-366)))),O);
    o.flush();
    const hq=memo('robot',()=>M.robotRig(14)),finish=memo('finish',()=>M.robotLook());
    const pose={lift:52*(1-joinAt),armL:[.16,0,.43],armR:[.36,0,-.43],
      foreL:[.62,0,0],foreR:[.86,0,0],legL:[0,0,.16],shinL:[0,0,-.09],
      legR:[0,0,-.14]};
    const J=hq.solve({},pose);
    for(const q of hq.parts({},pose,J))o.put(q.M,q.place.at,q.place.R,1,finish);
    o.flush();
    for(const d of both){
      const bone=J[d===1?'footL':'footR'];
      const start=mid([d*137,267,32],[d*123,97,-112],rise(t,220,223));
      const pos=mid(start,add(bone.at,[d*17,-39,0]),u);
      const p=mid(pos,bone.at,joinAt);
      const R=mul(bone.R,turn(.18*(1-u),d*(PI*2*u+9*1.27*(1-rise(t,220,224))),0));
      shade(o,p[0],2,p[2],61,43);
      shell(o,d,p,R,1.37-.37*u);o.flush();
      o.light(p,101,aqua,windowAt(t,231.5,231.96,232.1,232.82));
      spray(c,o.P.proj(p),ramp(t,231.96,233.34),256,sun,51);
    }
    sparrows(o,t);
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
      // The same station roof, mask and two lantern eyes survive in print.
      local(h,750,303,.47);
      for(let j=0;j<3;j++){
        const w=384-86*j,v=-221-j*121;
        box(h,-w+43,v,2*w-86,132,blue);
        for(let i=-4;i<=4;i++)box(h,i*w*.18-14,v+29,28,72,cream);
        poly(h,[[-w-42,v-31],[-w,v+45],[w,v+45],[w+42,v-31],[w-88,v-19],[0,v-101],[-w+88,v-19]],blue,ochre,9);
      }
      poly(h,[[-493,-142],[493,-142],[361,261],[0,405],[-361,261]],blue,ochre,18);
      for(const d of both){
        disc(h,186*d,49,163,red);ring(h,d*186,49,158,ochre,16);
        disc(h,186*d,49,103,cream);disc(h,d*186,49,74,blue);
        disc(h,186*d-19,24,20,cream);
        for(let j=0;j<4;j++)line(h,[[d*212,181+j*18],[d*531,121+j*49]],blue,11);
      }
      poly(h,[[-337,196],[0,258],[337,196],[162,332],[-162,332]],cream,red,14);
      for(let j=-4;j<=4;j++)line(h,[[j*59,238],[j*37,328]],blue,11);
      h.restore();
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
    local(c,289*u,193*u,.1+u*.31,-.12);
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
  // Enamel-blue water carries the same signs as the shopping street.
  // Draw the reflections on the water plane so they narrow to the horizon.
  function water(){
    return tex('tide',1440,1050,g=>{
      box(g,0,0,1440,1050,wash(g,0,1050,['#514084','#113264','#052c51','#08213e']));
      for(let i=0;i<59;i++){
        const x=1440*noise(i+682),h=81+843*noise(i+122),col=[red,leaf,aqua,violet,ice][i%5];
        for(let j=0;j<201;j++){
          const v=j/201,a=x+(noise(i*91+j)-.5)*(26+v*64)+7*sin(45*v);
          box(g,a,h*v,1+noise(j+497)*26,1+noise(i+j)*3,rgba(col,(1-v)*.63));
        }
      }
      for(let j=0;j<19000;j++){
        const x=1440*noise(32+j),y=1050*noise(j+53);
        box(g,x,y,1+36*noise(j+213),.6+noise(j+11)*1.6,j%4?'#06133759':'#76cfec61');
      }
    });
  }
  function harbor(o,t){
    const {P,b}=o;
    const h=P.horizon;
    sky(b,t,false,P.yaw*477,min(166,h+42));
    if(h>1400)return;
    const v=max(-1460,h+51);
    b.drawImage(water(),-1660,v,3320,1930-v);
    for(let j=0;j<136;j++){
      const a=noise(j+6),x=136*sin(51*j)*(.3+a)+88*sin(P.yaw*2)+17*cos(j+t*2);
      const z=v+1420*a*a;
      box(b,x,z,3+noise(j)*93,.7+4*a,rgba(ice,.07+.31*abs(sin(t+j))));
    }
    if(v<-696)return;
    // The far suspension bridge, its ferries and strings of lamps.
    local(b,0,v);
    for(const d of both){
      const x=d*548-111*P.yaw;
      for(const k of both){
        box(b,x+k*14,-201,8,207,ink);box(b,x+k*14,-201,2,207,ice);
        disc(b,x+k*14,-204,4,red);glow(b,x+k*14,-204,27,red,.87);
      }
      for(let j=0;j<7;j++)box(b,x-14,-182+j*26,34,5,ink);
      for(let i=-36;i<36;i++){
        const u=i/36,a=x+u*548,r=-197+158*(2*abs(u)-u*u);
        line(b,[[a,r],[a,-19]],'#ffb3949c',1.2);disc(b,a,r,2.5,cream);
      }
      const u=2100*frac(t*.018+d*.23)-1050;
      box(b,u,35+17*d,90,9,ink);box(b,u+15,27+17*d,37,10,sun);
      glow(b,u+5,31+17*d,22,red,.9);
    }
    box(b,-1800,-27,3600,14,ink);
    box(b,-1800,-27,3600,2,cream);
    b.restore();
  }
  const discSide=(x,z,r,a,y=0)=>[x+r*sin(a),y,z+r*cos(a)];
  // Five mirrors catch the same moon. Their pools agree on one shadow.
  function lookingGlass(o,t,i,p,tilt,size){
    const a=turn(-.18,.24*sin(t*.91+i)+1.36*(1-tilt),.13*sin(i+t));
    const point=(x,y,z=0)=>add(p,app(a,[x,y,z]),size);
    const ringMesh=memo('rim',()=>join(
      ...[0,1].map(j=>M.tube(seq(28,k=>[sin(k*tau/28)*(152-j*17),cos(k*tau/28)*(152-j*17),0]),j?6:13,lite?4:7,j?gold:lacquer,{closed:true})),
      ...seq(16,k=>oval(sin(k*PI/8)*154,cos(k*PI/8)*154,-6,8,8,8,fire,5))));
    o.put(ringMesh,p,a,size);o.flush();
    const glass=tex('mirror',368,368,g=>{
      disc(g,184,184,166,wash(g,21,363,['#261d62','#46bdd7','#cefafa','#363080']));
      g.clip();
      for(let j=0;j<21;j++)line(g,[[-113+j*37,4],[177+j*37,362]],'#fffeee3d',j%5?4:21);
      ring(g,184,184,147,cream,5);
      for(let k=0;k<42;k++)disc(g,184+152*cos(k*tau/42),184+152*sin(k*tau/42),3,ink);
    });
    pin(o,[point(-147,-147),point(147,-147),point(147,147),point(-147,147)],glass,true,5);
    const q=o.P.proj(point((1-tilt)*114,21+27*sin(PI*tilt),-8));
    if(q&&tilt>.04){
      const r=o.P.f*82*size*tilt/q[2];
      disc(o.b,q[0],q[1],r,cream);glow(o.b,q[0],q[1],r*2.7,ice,1);
    }
  }
  function clouds(b,t,altitude){
    if(altitude<=0)return;
    const deck=tex('sea of cloud',1690,648,g=>{
      for(let i=0;i<201;i++){
        const v=179+noise(i+73)*491,x=noise(i*73)*1690,w=54+noise(i+91)*157;
        const col=tint('#8394ec','#24296a',v/648);
        g.beginPath();g.ellipse(x,v,w,w*.51,-.11,0,tau);
        g.fillStyle=wash(g,v-w*.56,v+w*.39,[i%2?'#cee1ff':'#b09ad8',col,'#25265d']);g.fill();
      }
      box(g,0,218,1690,430,wash(g,218,648,['#25346a00','#172146']));
    });
    b.save();b.globalAlpha=altitude;
    box(b,-2080,-1599,4160,3198,wash(b,-1077,117,['#05071d','#1e255c','#695793']));
    for(let i=0;i<143;i++){
      const x=2230*noise(i*23)-1115,y=1190*noise(i+128)-1145;
      disc(b,x,y,noise(i)*2.1,ice);
    }
    glow(b,33,-87,671,cream,.87);disc(b,33,-87,311,'#ffdec2');
    for(let j=1;j>=0;j--){
      const w=j?2100:1791;
      for(let i=-1;i<=1;i++){
        const x=(i-.5)*w+163*sin(t*.41+j);
        b.drawImage(deck,x,1+189*(1-j)+48*cos(t*.81+j),w,798);
      }
    }
    box(b,-2100,845,4200,900,'#172146');
    b.restore();
  }

  // When the camera is a few centimetres off the water, the near edge
  // of a large picture can land behind it. Split the wet print into
  // strips up to the lens rather than dropping a whole triangle.
  function wetPrint(o,texture,w,z0,z1,y){
    const dz=z1-z0,start=max(z0,o.P.pos[2]-206),hi=o.P.pos[1]>600;
    if(hi){
      pin(o,[[-w,y,z0],[w,y,z0],[w,y,z1],[-w,y,z1]],texture,true,9);return;
    }
    const cuts=[start,o.P.pos[2]+5,o.P.pos[2]+31,o.P.pos[2]+113,o.P.pos[2]+303,z1];
    for(let i=0;i<cuts.length-1;i++){
      const a=max(start,cuts[i]),b=min(z1,cuts[i+1]);
      if(a>=b)continue;
      M.pin(o.b,o.P,[[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]],texture,{
        nu:8,nv:i===4?12:5,alpha:true,steady:true,
        part:[0,texture.height*(z1-b)/dz,texture.width,texture.height*(b-a)/dz]});
    }
  }
  function reflected(o,t,i,pos,s){
    const q=o.P.proj(pos);
    if(!q)return;
    const [x,y,z]=q,r=o.P.f*s/z;
    for(let k=0;k<25;k++){
      const w=23+33*noise(i*5+k);
      box(o.b,x+r*(-w*.5+19*sin(t*4+k*31)),y+r*(8+k*6),r*w,2,rgba(neon[i%5],.67-k*.023));
    }
  }
  function jetty(o,p){
    const {put,flush}=o;
    const m=memo('pierhouse',()=>join(bar(791,359,391,iron,0,-283),bar(863,19,516,gold,0,-93),
      ...both.flatMap(d=>[bar(54,461,61,lacquer,330*d,-291,-224),
        bar(103,25,111,gold,330*d,-188,-224),bar(97,14,103,gold,330*d,-337,-224)])));
    put(m,p);flush();poster(o,p[0],p[1]-243,p[2]-208,597,208,mural());
  }
  function bayLamps(o,t){
    for(const d of both)for(let j=0;j<7;j++){
      const x=d*(816+306*sin(j+1)),z=900-j*240;
      const p=[x,59+27*sin(t*3+j),z];
      const q=o.P.proj(p);
      if(!q||q[2]<181||abs(q[0])>1039)continue;
      o.light(p,143,j%2?leaf:red,.81);
      const r=44*o.P.f/q[2];
      disc(o.b,q[0],q[1],r,red);disc(o.b,q[0],q[1],.71*r,cream);
      disc(o.b,q[0],q[1],.43*r,ink);reflected(o,t,j,[x,0,z],1);
    }
  }

  function moonRaid(b,c,t){
    const a=rise(t,245,249),i=min(4,floor((t-245)/1.77));
    const o=world(b,[[358*cos(t*.73),157+121*a,-794],[0,232,61],690]);
    harbor(o,t);bayLamps(o,t);
    const p=[0,264,91],turning=rise(t,245+i*1.77,246.36+i*1.77);
    const stage=memo('dormer',()=>join(bar(831,116,602,wood,0,-72),
      ...seq(14,k=>bar(836,13,26,tile,0,-7,k*39-265)),
      ...both.flatMap(d=>[bar(32,434,42,lacquer,d*202,188,101),bar(46,57,51,gold,d*202,347,101),
        bar(127,19,127,iron,d*204,4,94),bar(60,29,21,gold,d*177,268,100)])));
    jetty(o,[0,0,0]);o.put(stage);o.flush();
    poster(o,0,-68,-302,813,87,mural());
    for(const d of both)lantern(o,t,[d*286,111,42],1.1,false);
    lookingGlass(o,t,i,p,turning,1);
    const side=i%2?1:-1;
    const q=[side*(234-106*turning),187*sin(PI*turning),-93];
    runner(o,i,t,q,1.03,side*1.37,side*tau*turning,'henshin');o.flush();
    const at=o.P.proj(p);
    spray(c,at,ramp(turning,.71,1),396,colors[i]);
    if(at)glow(c,at[0],at[1],456,colors[i],sin(turning*PI)*.49);
    if(t>=253)box(c,-1800,-1510,3600,3020,rgba(ice,rise(t,253,253.85)));
  }
  // The silhouette has the creature's castle, horns and four road limbs.
  // Project it onto the bay from the two planted feet, never onto the sky.
  function shadowPrint(){
    return tex('shadow',800,1056,g=>{
      const dark='#050622';
      local(g,400,0);
      for(const d of both){
        g.save();g.scale(d,1);
        poly(g,[[62,0],[154,4],[161,135],[244,211],[179,376],[75,367],[119,233],[78,169]],dark);
        poly(g,[[116,270],[295,136],[345,286],[387,322],[366,394],[302,369],[257,279],[237,241],[197,359]],dark);
        poly(g,[[86,443],[232,629],[192,398]],dark);
        g.restore();
      }
      disc(g,0,352,221,dark);
      for(let k=0;k<5;k++){
        const y=519+k*93,w=254-36*k;
        box(g,-w+42,y,2*w-84,84,dark);
        poly(g,[[-w,y+53],[-w-17,y+89],[-w+54,y+72],[0,y+136],[w-54,y+72],[w+17,y+89],[w,y+53]],dark);
      }
      box(g,-9,927,18,119,dark);
      for(const d of both){disc(g,d*91,344,43,'#d8453d');disc(g,d*91,344,23,dark);}
      g.restore();
    });
  }
  function stitching(b,c,t){
    const tide=rise(t,255,259);
    const o=world(b,camera(t,[[254,[356,1069,-2510],[0,506,974],681],
      [257,[-210,1883,-2371],[0,288,478],788],[261,[0,2271,-438],[0,0,40],793]]));
    harbor(o,t);
    const q=o.P.proj([0,31,1298]);
    if(q){
      const length=2470*tide;
      if(length>4)pin(o,[[-771,0,1297-length],[771,0,1297-length],[771,0,1297],[-771,0,1297]],shadowPrint(),true,8);
      for(const i of five){
        const angle=tau*i/5+PI-.25,at=discSide(0,0,1264,angle,291);
        const below=discSide(0,0,1264,angle,0);
        const k=rise(t,254+i*.3,255.4+i*.3);
        o.put(memo('pier',()=>join(bar(182,144,182,wood,0,59),bar(231,34,227,gold,0,128),
          bar(139,111,136,iron,0,191))),below);o.flush();
        lookingGlass(o,t,i,at,k,.75);
        const dst=mid(at,[0,3,-114],k);
        const m=o.P.proj(at),n=o.P.proj(dst);
        if(m&&n){
          poly(b,[[m[0]-9,m[1]],[m[0]+9,m[1]],[n[0]+94*k,n[1]],[n[0]-94*k,n[1]]],rgba(ice,.19*k));
          line(b,[m,n],rgba(cream,k*.65),3);
          glow(b,n[0],n[1],82,colors[i],.7*k);
        }
      }
      streetGod(o,t+11,1439,1,1,false);bayLamps(o,t);
    }
    box(c,-1600,-1500,3200,3000,rgba(ice,1-rise(t,254,254.6)));
  }
  // The same left sole leads the tuck, the extension and the impact.
  // At contact the other knee is still in the air for the follow-through.
  function jumper(t,lift){
    const load=windowAt(t,261,263,263,264),up=rise(t,263,266);
    const tuck=windowAt(t,265,269,270,274),drive=rise(t,269,275.7);
    const recoil=windowAt(t,275.85,276.24,276.3,277.77),rest=rise(t,276.23,278.42);
    const feet=up*(1-rest);
    return {lift,legL:[.77*load+1.83*tuck+.41*recoil,0,.15+.09*tuck],
      shinL:[-1.49*load-1.77*tuck-.76*recoil,0,-.11],
      footL:[.72*load-.15*tuck+.35*recoil,0,-.04],
      legR:[.74*load+.31*feet+.52*drive*(1-rest)+.41*recoil,0,-.16-.08*feet],
      shinR:[-1.41*load-1.51*feet-.78*recoil,0,.11],
      footR:[.64*load+.42*feet+.37*recoil,0,.05],
      armL:[.36-.82*load+2.02*feet-2.84*drive*(1-rest),-.33*tuck,.36+.44*feet],
      armR:[.29-.81*load-.88*feet+2.19*drive*(1-rest),.15*tuck,-.52-.31*feet],
      foreL:[.54+.7*load-.31*feet,0,.08],foreR:[.69+.89*feet,0,-.09],
      chest:[-.49*load+.18*feet-.65*recoil,.53*tuck-.42*drive*(1-rest),-.13*feet],
      head:[.27*load+.11*tuck-.36*feet,.16*tuck,0]};
  }
  function inkBreak(c,t){
    // A sweep of fresh ink covers the cut from the bay to street level.
    const phase=rise(t,281.1,282.87);
    if(!phase||phase>=1)return;
    const a=phase*2-1,r=2590*(1-abs(a))**2;
    for(let i=0;i<18;i++){
      const y=1770*a+179*sin(i*2.47),x=(i-8.5)*221;
      disc(c,x,y,r*(.56+.21*noise(i)),ink);
      disc(c,x+120,y+r*.74,42*noise(i),ink);
    }
  }

  function leap(b,c,t){
    const prep=rise(t,261,263),jump=rise(t,263,267.3),air=rise(t,266,270);
    const cam=camera(t,[[261,[0,204,-611],[0,250,63],747],
      [263,[302,53,-606],[10,133,-46],649],
      [266,[-175,1249,-654],[0,1671,0],729],
      [270,[-196,2241,-537],[0,1812,27],690]]);
    const lift=1641*jump,body=memo('armed',()=>M.robotRig(15));
    cam[1][1]=lift+231-48*prep;
    cam[0][1]=lift+lerp(186-138*prep,530,air);
    const o=world(b,cam);
    harbor(o,t);clouds(b,t,rise(t,264.6,266.4));
    const pose=jumper(t,lift);
    if(t<266.4){
      jetty(o,[0,0,0]);
      o.put(memo('edge',()=>join(bar(1199,74,715,tile,0,-42),bar(1220,16,736,gold,0,-15),
        ...seq(13,i=>bar(1190,3,5,iron,0,0,i*53-297)))));o.flush();
      umbrella(o,t,[29-171*prep,19+17*abs(sin(PI*3*prep)),-141],.33);
    }
    if(t>263){
      for(let j=0;j<70;j++){
        const v=frac(noise(j)+t*.85),x=(j%2?1:-1)*(204+648*noise(j+9));
        if(j<14)glow(b,x,1426*v-513,332,ice,.44*jump);
        line(b,[[x,1721*v-671],[x,1721*v-391]],rgba(ice,.33*jump),2);
      }
      const r=rise(t,263,266);

      glow(b,0,-43,618,ice,sin(r*PI)*.83);
    }
    body.draw(b,o.P,{},pose,o.L,{look:memo('finish',()=>M.robotLook())});
    spray(c,o.P.proj(O),ramp(t,263,264.2),672,sun);
  }

  function descent(b,c,t){
    const u=rise(t,270,274.8),slam=rise(t,274.7,276);
    const lift=1412*(1-u)+229*(1-slam);
    const cam=camera(t,[[270,[-196,2171,-537],[0,1824,27],690],
      [273,[-499,1171,-503],[0,690,0],667],
      [275,[77,78,-459],[0,418,-70],647],
      [276,[47,25,-292],[41,78,-71],733],
      [277.6,[-306,267,-707],[0,144,0],672],
      [282,[98,2400,-1549],[0,0,186],778]]);
    const shake=sin(51*t)*21*windowAt(t,275.9,276.06,276.11,277.57);
    cam[0][1]+=shake;
    // Aim at the foot on its way down, in particular through the
    // switch from looking down over the shoulders to looking up.
    const take=rise(t,274.7,276);
    cam[1][1]=lerp(lift+183,cam[1][1],take);
    cam[0][1]=lerp(lift+lerp(530,-147,u),cam[0][1],take);
    const o=world(b,cam);
    harbor(o,t);
    wetPrint(o,shadowPrint(),750,-1141,1297,0);
    clouds(b,t,1-rise(t,270,272.1));
    if(t>271.6)bayLamps(o,t);
    if(t<274.9){
      for(let i=0;i<82;i++){
        const a=i*2.399,r=312+549*noise(i+62),z=frac(t*1.34+noise(i));
        const v=(.91+z*.25)*r;
        line(c,[[r*sin(a),r*cos(a)],[v*sin(a),v*cos(a)]],rgba(ice,.27*sin(z*PI)),1+4*noise(i));
        if(i<19)glow(c,502*sin(a),2170*z-1212,389,ice,.63*(1-u));
      }
    }
    const body=memo('armed',()=>M.robotRig(15));
    const pose=jumper(t,lift);
    const J=body.solve({},pose),p=J.footL.at;
    if(t>=276){
      const w=119+1051*rise(t,276,281);
      wetPrint(o,seal(),w,-w,w,1);
      for(let i=0;i<4;i++){
        const r=rise(t,276+.18*i,281+.23*i);
        if(!r)continue;
        const path=seq(67,j=>discSide(38,0,85+1397*r,j*tau/66,3+11*sin(j*14+t*9)*(1-r)));
        for(let k=0;k<66;k++)space.seg(b,o.P,path[k],path[k+1],rgba(i%2?cream:red,1-r*r),max(1,13-9*r));
      }
      for(let i=0;i<92;i++){
        const a=i*2.4,r=ramp(t,276,277.5+noise(i)*1.1);
        if(r>=1)continue;
        const m=discSide(38,0,(77+207*noise(i))*r+46,a,437*noise(i+7)*4*r*(1-r));
        const q=o.P.proj(m);
        if(q&&q[2]>127)disc(b,q[0],q[1],min(33,o.P.f*4/q[2]),i%4?ice:red);
      }
    }
    if(t>276.05){
      b.save();b.globalAlpha=rise(t,276.05,276.85);
      streetGod(o,t,1439,1,1,false);b.restore();
    }
    body.draw(b,o.P,{},pose,o.L,{J,look:memo('finish',()=>M.robotLook())});
    if(t>=276){
      const v=rise(t,276,277.1);
      // Brushes race out from under the sole. Break the square into ink
      // drops during the transition back to street scale.
      const front=rise(t,279.25,282.5);
      for(let i=0;i<66;i++){
        const a=i*2.4,r=1540*front*noise(31+i);
        if(r>1)disc(c,r*cos(a),r*sin(a),front*(3+13*noise(i)),i%4?ink:red);
      }
      o.light(p,357,red,1-v);spray(c,o.P.proj(p),v,801,cream,140);
    }
  }
  function afterword(b,c,t){
    const u=rise(t,312,319),o=world(b,[[22,44,-494],[0,132,0]],true);
    sky(b,t,true);city(o,t,{begin:-1,rows:6});
    box(b,-1780,-1440,3560,2880,'#ffb65d55');
    const x=lerp(-542,608,u);
    shade(o,x,0,41,87,67);vending(o,t,[x,96+11*abs(sin(t*10)),41],1);
    bicycle(o,251,316);
  }

  function closing(b,c,t){
    sky(b,t);
    if(t<210)corridor(b,c,t);
    else if(t<219)throughScreen(b,c,t);
    else if(t<229)vault(b,c,t-9);
    else if(t<245)assembly(b,c,t-9);
    else if(t<254)moonRaid(b,c,t);
    else if(t<261)stitching(b,c,t);
    else if(t<270)leap(b,c,t);
    else if(t<282)descent(b,c,t);
    else if(t<295)printed(b,c,t-29);
    else if(t<312)morning(b,c,t-29);
    else afterword(b,c,t);
    inkBreak(c,t);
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
    function frame(b,c,s){
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(key,0,0,1,0,0);
      if(t<ACT2)opening(sc,b,c,t,key);
      else if(t<ACT3)journey(b,c,t-10);
      else closing(b,c,t-31);
      grain(c,X,Y);
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(windowAt(t,0,1,END-1.2,END));
      kit.canvas.cover(t>1.1&&t<END-1.2);
    }
    let reported=false;
    const job=sc.shoot(ms,(b,c,s)=>{
      // Let the theatre restore its planes and advance the clock even
      // if a single projection fails during a camera move.
      try{frame(b,c,s);}
      catch(error){
        if(!reported)console.error('Kakuranger frame',start+s,error);
        reported=true;
      }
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
