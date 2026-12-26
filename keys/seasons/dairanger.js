// Dairanger · The Dragon Painter. One clock across the three sheets.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,svgEl,pageLayer,lerp,mix:tint}=kit;
  const {space,model:M,tau,theatre,box,ring,disc,glow,rgba,poly,line,noise,frac,rise}=kit.canvas;
  const {mats,block,move,join,ball,lathe,turn}=M,{app,add,mul}=M.vec;
  const {sin,cos,abs,PI,max,min,hypot,floor}=Math;
  const lite=kit.canvas.lightSet(),ACT2=62,ACT3=194,END=265;
  const both=[-1,1],five=[0,1,2,3,4],O=[0,0,0],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const cache=new Map(),memo=(id,f)=>{if(!cache.has(id))cache.set(id,f());return cache.get(id);};
  const colors=['#ce3025','#008a73','#2997cf','#eda62a','#e74b84'],sun='#ffd48b',ice='#cdfbff';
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
    const L=M.lamps({amb:.51,sun:{dir:[-.6,.74,-.38],col:dark?'#aeacff':'#ffe0a5',power:1.25},
      sky:dark?'#a2aaff':'#eaf8ff',ground:dark?'#956ace':'#dd876b',
      haze:[dark?'#3856ac':'#ffdda5',dark?980:835,dark?5100:3500,.86]});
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

  const ink='#192331',red='#c93824',leaf='#ffce62',cream='#fff0c8',jade='#11645e';
  const tex=(id,w,h,f)=>memo(id,()=>M.texture(w,h,f));
  function path(g,str,fill,edge,w=1){
    const p=memo(str,()=>new Path2D(str));
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p);}
  }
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
    c.save();c.globalAlpha=.46;c.scale(1.38,1.38);
    c.fillStyle=c.createPattern(rice,'repeat');c.fillRect(-X,-Y,2*X,2*Y);c.restore();
  }
  // Width and dry hairs follow the brush, with no simulation state to lose on seek.
  function stroke(g,pts,r,col,dry=0){
    const l=[],h=[];
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i],a=pts[max(i-1,0)],b=pts[min(i+1,pts.length-1)];
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0]),v=i/(pts.length-1);
      const w=r*(.06+.94*Math.pow(max(0,sin(v*PI)),.63))*(.82+.25*noise(i));
      l.push([x+w*sin(theta),y-w*cos(theta)]);h.push([x-w*sin(theta),y+w*cos(theta)]);
    }
    poly(g,l.concat(h.reverse()),col);
    for(let j=0;j<dry;j++){
      g.save();g.translate(3*j,1.6*j);g.globalAlpha*=.5;
      line(g,j%2?l:h,col,.6+noise(j)*1.7);g.restore();
    }
  }
  function spray(g,x,y,t,r,col,n=52){
    if(t<=0||t>=1)return;
    g.save();g.globalAlpha*=1-t*t;
    for(let i=0;i<n;i++){
      const a=2.4*i,w=r*(.12+noise(i+54))*Math.sqrt(t),u=x+w*cos(a),v=y+w*sin(a)+t*t*r*.34;
      line(g,[[u,v],[u+r*.08*cos(a)*(1-t),v+r*.08*sin(a)*(1-t)]],col,1+noise(i)*8);
    }
    g.restore();
  }
  function pine(g,x,y,s,col){
    local(g,x,y,s);
    stroke(g,[[0,0],[1,-23],[-9,-34],[2,-57],[-1,-79],[11,-95]],4,col);
    for(let j=0;j<6;j++){
      const d=j%2?1:-1,h=-32-10*j,w=d*(46-4*j);
      line(g,[[0,h],[w*.68,h-5],[w,h-15]],col,2);
      for(let i=0;i<27;i++){
        const u=26*(noise(i+j*14)-.5);
        line(g,[[w,h-10],[w+u*2,h-31+abs(u)+noise(i+38)*8]],col,1.6);
      }
    }
    g.restore();
  }
  function crag(i){
    return tex('karst'+i,420,730,g=>{
      const a=['#103637','#486058','#20464d'][i],s=['#80997c','#9cbdad','#456d74'][i];
      const ridge=seq(106,j=>{
        const x=j*4,q=abs(x-208)/208;
        return [x,57+q*q*466+75*sin(x*.024+i)+28*sin(x*.061)+noise(j+i)*32];
      });
      g.save();g.beginPath();g.moveTo(0,730);
      for(const p of ridge)g.lineTo(...p);
      g.lineTo(420,730);g.closePath();g.clip();
      box(g,0,0,420,730,wash(g,0,695,[s,a,a,'#80ab9f00']));
      for(let j=0;j<360;j++){
        const [x,y]=ridge[floor(noise(j)*105)],z=100+405*noise(j+9);
        const col=j%5===0?'#f0d89e':j%2?s:ink;
        g.globalAlpha=.08+noise(j+4)*.27;
        stroke(g,seq(11,k=>[x+(x-210)*k*.035+10*sin(k*.94+x*.054)+4*noise(j+k),y+k*z*.09]),1+noise(j+8)*14,col,1);
      }
      g.restore();line(g,ridge,s,2);
      for(let j=0;j<40;j++){
        const [x,y]=ridge[5+floor(noise(j)*95)];
        if(j%3===0)pine(g,x,y+9,noise(j+3)*.61,a);
        for(let k=0;k<14;k++)disc(g,x+27*noise(j+k),y+40*noise(j*k)-3,1+noise(k)*5,k%3?s:a);
      }
    });
  }
  function temple(g,x,y,s,col){
    local(g,x,y,s);
    for(let i=0;i<5;i++){
      box(g,-35,-38,70,40,col);
      for(let k=-2;k<=2;k++)box(g,k*13-3,-29,5,15,leaf);
      path(g,'M-68 -51 Q-55 -34 -12 -63 L0 -72 Q37 -38 68 -51 L51 -32 H-51Z',col);
      path(g,'M-68 -51 Q-55 -34 -12 -63 L0 -72 Q37 -38 68 -51',null,sun,2);
      g.translate(0,-52);g.scale(.82,.83);
    }
    box(g,-4,-127,8,80,col);g.restore();
  }
  function vista(b,t,x=0,y=0,night=0){
    const sky=wash(b,-760,409,night?['#0c152e','#544069','#fd9073','#234753']:['#277677','#bbd1b5','#ffe4b6','#fff7cf','#8ab9ab']);
    box(b,-1900,-1600,3800,3200,sky);
    glow(b,199-x*.07,-222+y*.3,440,'#ffb944',.77);
    disc(b,199-x*.07,-222+y*.3,113,night?'#fd654b':'#fff5c9');
    for(let i=0;i<3;i++){
      b.save();b.globalAlpha=[.29,.59,.96][i];
      for(let j=-5;j<=5;j++){
        const h=478+311*noise(j+16*i+15),u=j*336-x*(.16+i*.31)+106*sin(j*4+i);
        const v=-286+194*sin(j*7.7+i*3)+i*118+y*(.3+i*.25);
        b.drawImage(crag((i+1)%3),u-228,v,482,h);
        if(i===1&&j%2===1)temple(b,u,v+92,.61,ink);
      }
      b.restore();
      const cloud=tex('vapour',650,130,g=>{
        const grad=g.createRadialGradient(322,66,0,322,66,327);
        grad.addColorStop(0,'#fff6dbd9');grad.addColorStop(1,'#fff8df00');
        g.scale(1,.2);box(g,0,0,650,650,grad);
      });
      for(let j=0;j<6;j++)b.drawImage(cloud,j*432-1600+110*sin(t*.18+i+j),i*142-79+81*sin(j*5+i)+y*.63,990,120);
    }
    box(b,-1900,345,3800,1450,wash(b,345,760,['#7eb3ac00','#508e87','#123644']));
    for(let i=0;i<93;i++)box(b,noise(i+5)*2100-1050+32*sin(t+i),407+noise(i)*718,17+noise(i+69)*143,2,'#e5ffd956');
  }
  // The eyes are separate wet layers. The same carved face can be painted on
  // paper, foreshortened along a spatial spline or reduced to India ink.
  function mask(g,t,left,right,dark=false,jaw=0){
    const base=dark?ink:red,hue=dark?'#947da1':leaf,trim=dark?'#47304d':'#85271e';
    const face=tex('mask'+dark,600,490,c=>{
      local(c,300,278,1.75);
      for(const d of both){
        c.save();c.scale(d,1);
        path(c,'M32 -28 Q43 -84 78 -120 L71 -82 L101 -101 L82 -68 L122 -73 Q66 -39 48 6Z',hue,ink,3);
        path(c,'M58 -31 Q73 -65 151 -48 Q93 -38 123 -1 L85 -14 L125 22 Q82 19 72 42 L110 67 L45 52 L8 99 L0 -32Z',base,ink,3);
        for(let j=0;j<12;j++){
          c.save();c.rotate(.105*j-.38);
          path(c,'M33 -21 Q79 -33 96 -17 L128 -26 Q87 4 29 -7Z',j%3?trim:hue,ink,1);c.restore();
        }
        c.restore();
      }
      path(c,'M0 -89 L27 -51 L68 -43 L54 11 L30 55 L0 74 L-30 55 L-54 11 L-68 -43 L-27 -51Z',base,ink,4);
      for(const d of both){
        c.save();c.scale(d,1);
        path(c,'M8 2 Q37 -30 69 -14 Q53 17 20 18Z',cream,ink,5);
        path(c,'M3 -7 Q17 -58 71 -43 L90 -52 Q84 -23 55 -29 Q32 -29 3 -7Z',hue,ink,3);
        path(c,'M17 13 Q41 22 62 6 L37 40 L62 33 L33 60Z',hue,ink,2);
        for(let i=0;i<5;i++)line(c,[[41+i*7,-39],[28+i*6,-28]],cream,1.5);
        c.restore();
      }
      path(c,'M-39 46 Q-51 18 -18 23 L0 15 L18 23 Q51 18 39 46 Q0 67 -39 46Z',trim,ink,3);
      for(const d of both){disc(c,d*22,35,8,ink);disc(c,d*21,32,3,hue);}
      path(c,'M0 -67 L12 -48 L0 -19 L-12 -48Z',hue,ink,3);c.restore();
    });
    local(g,0,45+jaw*17,1);
    path(g,'M-40 -11 L0 16 L40 -11 L30 35 L0 63 L-30 35Z',trim,ink,3);
    path(g,'M-28 19 Q0 4 28 19 L0 33Z',base);g.restore();
    g.drawImage(face,-300/1.75,-278/1.75,600/1.75,490/1.75);
    for(const d of both){
      g.save();g.scale(d,1);
      path(g,'M23 52 L26 78 L39 47Z',cream,ink,2);
      const u=d<0?left:right;
      if(u>0){disc(g,36,1,12*u,leaf);disc(g,36,1,8*u,ink);disc(g,33,-2,3*u,cream);glow(g,36,1,31,leaf,u*.54);}
      if(u<0){
        path(g,'M6 1 Q35 -28 71 -16 L64 21 L18 19Z',base);
        path(g,'M9 2 Q30 30 69 -15 L61 -19 L20 -12Z',base,ink,3);
      }
      stroke(g,seq(34,j=>[29+j*5,43+28*sin(j*.17+t*2)*j/33+23*sin(j*.25)]),3.8,hue);
      g.restore();
    }
  }
  function coil(g,t,pts,r,dark=false,eyes=[1,1],angle=0){
    const n=pts.length,stem=dark?'#251d34':red,scale=dark?'#976fa2':leaf;
    for(let i=n-1;i>0;i--){
      const a=pts[i],b=pts[i-1],w=r*(1-i/n*.91)*(a[2]||1),l=hypot(a[0]-b[0],a[1]-b[1]);
      local(g,a[0],a[1],w/40,Math.atan2(b[1]-a[1],b[0]-a[0]));
      const h=40*l/w+2;
      poly(g,[[-14,-23],[-42,-75-9*sin(t*5+i*.6)],[h,-27]],scale,ink,2);
      box(g,-3,-40,h+6,80,ink);
      box(g,-5,-36,h+7,72,stem);box(g,-5,16,h+7,17,scale);
      disc(g,0,0,36,stem);
      path(g,'M-26 -25 Q7 -13 -23 1 Q6 13 -23 26 M-9 -31 Q18 -17 0 0 Q18 12 -3 25',null,scale,2.8);
      path(g,'M-13 28 Q2 23 15 30',null,cream,3);
      g.restore();
    }
    local(g,pts[0][0],pts[0][1],r*.019*(pts[0][2]||1),angle);
    mask(g,t,eyes[0],eyes[1],dark,.5+.5*sin(4*t));g.restore();
  }

  function paper(g){
    const sheet=tex('scroll',720,940,c=>{
      box(c,0,0,720,940,wash(c,0,930,['#a77841','#ffeec4','#f5d899','#fff2c8','#b5884d']));
      for(let i=0;i<28000;i++)box(c,720*noise(i),940*noise(i+41),1+noise(i+3)*7,1,i%2?'#fffbe53d':'#7f47221b');
      for(const d of both){
        const x=d>0?681:0;
        box(c,x,0,39,940,jade);box(c,x+18,0,3,940,leaf);
        for(let i=0;i<29;i++)ring(c,x+19,i*33,15,sun,1.3);
      }
      c.globalAlpha=.37;
      for(const d of both)c.drawImage(crag(0),d>0?384:40,407,296,514);
      c.globalAlpha=1;pine(c,106,878,1.18,ink);temple(c,525,822,.81,ink);
      box(c,75,101,49,54,red);
      for(let i=0;i<5;i++)line(c,[[81+i*8,110],[81+i*8,128+i*3],[87+i*8,141]],cream,2);
      for(let i=0;i<6;i++)stroke(c,seq(22,j=>[93+17*sin(j*.54+i),198+46*i+j*1.8]),3,ink,1);
    });
    g.drawImage(sheet,-360,-470);
    for(const d of both){
      box(g,-391,d*463-13,782,26,wash(g,d*463-13,d*463+13,[ink,'#ad6232',ink]));
      for(const s of both)box(g,s*386-9,d*463-15,18,30,leaf);
    }
  }
  function painted(g,t,eyes,leave=0){
    paper(g);g.save();g.beginPath();g.rect(-321,-459,642,918);g.clip();
    disc(g,101,-248,131,'#d9502d');
    const route=seq(85,i=>{
      const k=i/84-leave*2.53;
      if(k<0)return [-k*1620,-112-114*sin(k*9.3)];
      return [202*sin(k*PI*3.42),-112+362*k-240*sin(k*PI*2)];
    });
    // Release the clip before the first scale crosses the silk border.
    g.restore();
    coil(g,t,route,56,false,eyes,.77*rise(leave,0,.17));
  }
  function brush(g,x,y,a,bend,wet=true){
    local(g,x,y,1,a);
    const shaft=g.createLinearGradient(-24,0,24,0);
    ['#31141b','#b54c26','#f19941','#621c15','#230e16'].forEach((c,i)=>shaft.addColorStop(i*.25,c));
    box(g,-19,-1180,38,1055,shaft);
    box(g,-22,-211,44,86,ink);
    for(let j=0;j<5;j++)box(g,-23,-208+16*j,46,j===2?19:4,leaf);
    for(let i=0;i<43;i++){
      const h=i-21;
      const strand=seq(14,j=>{
        const u=j/13;
        return [h*(1-u+sin(PI*u)*.54)+bend*sin(PI*u)*u+noise(i*13+j)*2,-128+128*u];
      });
      line(g,strand,wash(g,-128,0,['#ffe6bc',i%3?'#b97434':'#f9cb78',wet?leaf:ink]),2.45);
    }
    // Folded cuff and thumb enter with the brush.
    path(g,'M17 -589 Q-98 -574 -76 -518 L-42 -447 Q-61 -402 12 -373 L86 -403 L198 -476 L168 -633Z','#b36a43',ink,4);
    for(let i=0;i<3;i++){
      local(g,-31,-501+i*41,1,-.24);
      path(g,'M0 -20 Q-33 -20 -29 8 Q-19 29 47 15 L76 -15Z','#f3ad69','#673525',3);g.restore();
    }
    path(g,'M129 -565 Q87 -586 -7 -538 Q-38 -514 -1 -502 L62 -507 L88 -471Z','#ffc488','#64321c',4);
    path(g,'M108 -671 L793 -1107 L758 -550 L187 -322Z',jade,ink,7);
    line(g,[[126,-671],[204,-338]],leaf,14);
    for(let i=0;i<5;i++)ring(g,176+i*16,-637+i*66,31,leaf,2);
    g.restore();
  }
  function pavilion(b,t,travel){
    const o=stage(b,[73*sin(t*.2),181,travel],[0,190,709],622);
    const columns=memo('porch',()=>join(
      cyl(23,613,lacquer),...[-281,-246,215,242,278].map(y=>at(cyl(29,12,gold),0,y)),
      bar(155,33,84,wood,0,247),bar(98,26,52,gold,0,222),bar(56,62,55,iron,0,-271)));
    const floorboard=tex('wood',520,520,g=>{
      box(g,0,0,520,520,'#86372b');
      for(let j=0;j<720;j++){
        const x=noise(j)*520;
        line(g,seq(22,k=>[x+1.6*sin(k*.31+x*.14)+noise(j+k),k*25]),j%3?'#29151b24':'#ffa66c47',1+noise(j+7)*2);
      }
      for(let i=0;i<=8;i++)box(g,i*65,0,4,520,ink);
    });
    if(travel<680)M.pin(b,o.P,[[-737,0,travel+15],[737,0,travel+15],[737,0,705],[-737,0,705]],floorboard,{nu:5,nv:10});
    for(let j=0;j<4;j++){
      const z=601-j*351;
      if(z<travel+12)continue;
      for(const d of both){
        o.put(columns,[d*326,298,z]);
        o.put(memo('lamp',()=>join(at(ball(40,lacquer,10,6),0,0,0,O,[1,1.35,1]),cyl(18,112,gold),
          bar(5,91,5,gold,0,-92),bar(3,127,3,ink,0,104))),[d*221,355,z],[0,0,.08*sin(t*2+j)]);
      }
      o.put(memo('lintel',()=>join(bar(1302,54,72,lacquer),bar(1200,7,75,gold,0,-26),
        ...seq(21,i=>bar(28,28,36,iron,i*48-480,-44,0,[0,0,PI/4])))),[0,495,z]);
    }
    o.flush();
    for(const d of both)o.light([d*221,353,601],131,'#ff7519',.65);
  }
  function opening(sc,b,c,t,key){
    vista(b,t,t*7);
    if(t<12){
      pavilion(b,t,lerp(-692,28,rise(t,0,12)));
      const z=.13+.63*rise(t,1,12);
      local(b,0,0,z);painted(b,0,[0,0]);
      if(t>5){
        const p=rise(t,6,10);
        const tail=seq(30,j=>[-186+j*11*p,381-49*sin(j*p*.11)]);
        stroke(b,tail,7,ink,4);
        brush(b,tail[29][0],tail[29][1]+1680*(1-windowAt(t,5,6,10,11.8)),.67,35*p,false);
      }
      b.restore();
    }else if(t<24){
      const u=rise(t,12,24);
      local(b,-154+344*u,0,1.2+.19*sin(t*.7),-.14);
      box(b,-1840,-1300,3680,2600,'#562324');
      for(let i=0;i<240;i++)stroke(b,seq(15,j=>[-1030+j*157,noise(i)*2124-1121+12*sin(j+i)]),5,'#bd754440');
      local(b,-520,83,.86);painted(b,0,[0,0]);b.restore();
      local(b,148,103,1);b.scale(1,.69);
      for(let i=5;i>=0;i--)disc(b,0,i*9,166,i?ink:'#48515b');
      ring(b,0,0,144,leaf,3);disc(b,0,0,114,'#bb701b');
      for(let j=0;j<3;j++)ring(b,0,0,16+frac(t*.46+.33*j)*92,sun,4);
      b.restore();
      const dip=windowAt(t,13,16,19,23);
      brush(b,149,99-656*(1-dip),.43,48*dip,t>16);
      b.restore();
      const k=windowAt(t,12,13,21.4,23.6);
      sc.place(key,-278+97*u,-144,1.04,-.17,k);
      five.forEach(i=>glow(c,-278+97*u+95*sin(i*tau/5),-144-95*cos(i*tau/5),51,leaf,windowAt(t,13+i,14+i,20,22)));
    }else if(t<45){
      const left=rise(t,27,28),right=rise(t,38,39),side=rise(t,30,36);
      const s=1.12+2.08*windowAt(t,24,26,39,44);
      local(b,(1-2*side)*37*s,112*s,s);painted(b,t,[left,right]);b.restore();
      const x=(side*2-1)*s;
      const touch=windowAt(t,24,27,28,31)+windowAt(t,35,38,39,43);
      brush(b,x,8-1040*(1-touch),.47,55*touch);
      for(let i=0;i<2;i++){
        const a=t-27-11*i;
        if(a>=0&&a<2.6){ring(c,0,0,220*a,rgba(leaf,1-a/2.6),6);spray(c,0,0,a/2.6,184,leaf);}
      }
      if(t>29){
        const k=windowAt(t,29,31,36,38);
        for(let j=0;j<6;j++)glow(c,379*sin(t*.8+j),269+87*cos(t+j),287,cream,k*.64);
      }
    }else{
      const u=rise(t,45,56),z=rise(t,57,62);
      const track=seq(90,i=>[-1190+u*1408-i*16,284-u*375+152*sin(i*.13+t*.71)]);
      coil(b,t,track,106+z*160,false,[1,1],.46);
      for(const d of both){
        const x=d*(160+1024*rise(t,45,50));
        b.drawImage(crag(0),x-400,-167,800,1138);
      }
      if(t<53)pavilion(b,t,61+664*rise(t,45,53));
      const show=windowAt(t,48,51,58,60),a=rise(t,53,56);
      sc.place(key,-280*show,-141+785*(1-show),1.16,-.17+1.74*a,show);
      key.setAttribute('transform',key.getAttribute('transform')+' scale('+(.05+.95*abs(cos(a*PI)))+' 1)');
      glow(b,-280,-141,326,leaf,show*.69);
      spray(c,-280,-142,ramp(t,55.5,58),620,leaf,88);
      box(c,-sc.X,-sc.Y,2*sc.X,2*sc.Y,rgba(cream,z));
    }
  }

  // Jointed silhouettes. Flight feathers open from one shoulder, the hooves
  // travel on offset ellipses, and the lion braces before its roar.
  function wing(g,t,col,dir){
    local(g,0,0,1,-.34+.56*sin(t));g.scale(dir,1);
    for(let j=0;j<14;j++){
      local(g,0,0,1-j*.028,-.12+j*.097+.11*sin(t-j*.21));
      path(g,'M0 0 Q-104 31 -220 -147 Q-141 -105 -67 -85 Q-28 -74 0 0Z',j%2?col:cream,ink,2.7);
      path(g,'M-13 -19 Q-103 -57 -207 -136 L-66 -61Z',j%2?leaf:col);
      g.restore();
    }
    g.restore();
  }
  function beast(g,t,i,x,y,s,a=0){
    local(g,x,y,s,a);
    const col=colors[i],lion=i===1,bird=i===4,horse=i===2,phase=t*(lion?5:8),k=sin(phase);
    const shade=wash(g,-58,44,[cream,col,col,tint(col,ink,.63)]);
    if(bird){
      for(let j=0;j<11;j++){
        const tail=seq(48,l=>[-26-8*l,16+sin(l*.13+t*2+j*.19)*l*1.7+(j-5)*l*.81]);
        stroke(g,tail,11,[col,red,leaf,cream][j%4],1);
        const p=tail[47];disc(g,...p,8,leaf);disc(g,...p,5,jade);
      }
      wing(g,t*4+.61,tint(col,red,.51),-1);
    }else{
      for(let j=0;j<6;j++)stroke(g,seq(28,l=>[-64-5*l,4-47*sin(l*.14+t*3+j*.18)-l*j*.32]),8,j%2?col:leaf);
      for(const d of both)for(const q of both){
        const h=phase+q*1.34+d*.75,ext=lion?.32:.94;
        local(g,d*56,3,1,ext*sin(h)-.31*d);
        path(g,'M-23 0 Q-30 21 -9 52 L9 52 Q29 29 21 -2Z',q===1?col:tint(col,ink,.46),ink,3);
        local(g,0,48,1,.33+.59*sin(h-1.65));
        path(g,'M-9 0 L-7 47 L13 52 L6 -3Z',cream,ink,3);
        path(g,'M-9 42 L14 44 L25 60 L-8 60Z',lion?leaf:ink,ink,2);
        g.restore();g.restore();
      }
      if(horse)wing(g,t*4+.9,'#437c94',-1);
    }
    path(g,'M-91 10 C-98 -45 -31 -37 46 -49 Q98 -79 93 -7 C81 48 -65 66 -91 10Z',shade,ink,4);
    path(g,'M-77 5 Q-25 47 40 7',null,leaf,3);
    if(lion){
      local(g,76,-29,1.08,k*.09);
      for(let j=0;j<22;j++){
        local(g,0,0,1,j*tau/22+.11*k);
        path(g,'M0 -37 Q-12 -79 -52 -105 Q-10 -113 20 -81 Q45 -42 0 -37Z',j%2?jade:col,ink,2);
        path(g,'M3 -57 Q22 -93 -37 -99',null,leaf,3);g.restore();
      }
      disc(g,0,2,61,ink);
      for(const d of both){
        disc(g,d*32,-17,28,leaf);disc(g,d*32,-16,22,cream);disc(g,d*32+6,-16,14,ink);
        disc(g,d*32+3,-21,5,'#ffffff');disc(g,d*23,11,19,col);
        local(g,0,19);g.scale(d,1);path(g,'M12 -3 L22 28 L28 0Z',cream);g.restore();
      }
      local(g,0,46+13*k);path(g,'M-40 -16 Q0 22 44 -20 L28 12 L0 22 L-32 12Z',red,leaf,4);g.restore();
      disc(g,0,2,12,red);g.restore();
    }else{
      local(g,53,-20,1,.11*k);
      path(g,'M-36 -3 Q-6 -81 36 -110 L62 -71 L52 21 L28 41Z',shade,ink,4);
      for(let j=0;j<7;j++)stroke(g,seq(24,l=>[41-j*4-l*5,-104+j*9+18*sin(l*.24+j*.32+t*5)]),7,j%2?leaf:col);
      local(g,36,-94,1,.11*sin(phase-1));
      if(bird){
        path(g,'M10 -12 Q59 -19 84 17 L39 4 L17 16Z',leaf,ink,3);
        disc(g,0,0,30,col);
      }else{
        path(g,'M-28 9 L-23 -46 L0 -26 L24 -42 L20 -20 L74 28 L66 49 L38 49 L2 27 L-19 30Z',horse?cream:col,ink,4);
        path(g,'M35 42 L53 12 L68 22 L49 48Z',leaf,ink,2);
        disc(g,62,32,4,ink);
        if(!horse){
          path(g,'M-10 -21 L-61 -96 L-25 -76 L-18 -103 L-10 -62 L4 -73 L-4 -33Z',leaf,ink,3);
          path(g,'M-1 24 Q21 84 -26 86 L-13 53Z',red,ink,2);
        }
      }
      path(g,'M-6 -6 L25 0 L9 13Z',ink);disc(g,11,4,3,cream);
      g.restore();g.restore();
      if(bird||horse)wing(g,t*4,col,1);
      else for(let j=-3;j<=2;j++)for(let k=0;k<3;k++)ring(g,j*17+k*4,k*14-17,8,red,2);
    }
    g.restore();
  }
  function stain(g,x,y,t,k){
    if(k<=0)return;
    local(g,x,y,k,t*.08);
    for(let j=0;j<24;j++){
      const h=j*2.4;
      stroke(g,seq(30,l=>[l*(8+noise(j)*9)*sin(h+.23*sin(l*.19+t)),l*13*cos(h+.2*sin(l*.14+t))]),28+noise(j)*47,ink,3);
    }
    disc(g,0,0,173,ink);g.restore();
  }
  function leaves(g,t){
    for(let j=0;j<46;j++){
      const x=2320*frac(noise(j)+.13*t)-1160,y=1270*frac(noise(j+45)+.12*t)-635+53*sin(t+j);
      local(g,x,y,.33+noise(j+15),j+4*t);
      path(g,'M-23 0 Q-4 -16 16 1 Q3 16 -23 0Z',j%2?red:leaf);g.restore();
    }
  }
  function powers(b,c,t){
    const i=t<78?0:t<91?1:t<105?2:t<118?3:4;
    const u=ramp(t,[62,78,91,105,118][i],[78,91,105,118,132][i]);
    const k=windowAt(u,0,.14,.75,1);
    vista(b,t,535*u,31*sin(t*.42),i===1);
    const spill=windowAt(u,0,.22,.49,.89);
    if(i===0)stain(b,431-101*spill,-49,t,spill*1.42);
    if(i===1)for(const d of both)stain(b,d*(870-432*spill),92,t,.96*spill);
    if(i===2)for(let j=0;j<16;j++){
      const x=591-j*57;
      stroke(b,seq(18,n=>[x+47*sin(t+n*.3+j),557-n*(28+14*sin(j))*spill]),49*spill,ink,3);
    }
    if(i===3)stain(b,7,-670+263*spill,t,1.13*spill);
    if(i===4)for(let j=0;j<12;j++){
      const x=810-j*126;
      stroke(b,seq(24,n=>[x+39*cos(n*.23+t),490-n*(11+4*sin(j*7))*spill]),46,ink,2);
    }
    if(i===0){
      for(const d of both){
        const q=seq(38,j=>[d*(137+j*7+111*noise(j+floor(t*9))),-798+j*29]);
        line(b,q,'#a12920',9);line(b,q,leaf,3);
      }
      coil(b,t,seq(85,j=>[1200*(u-.51)-j*9+249*sin(j*.122+t),143*cos(j*.13+t*.88)-76+3*j]),66+38*k,false,[1,1],.42);
      box(c,-1900,-1700,3800,3400,rgba(cream,1-rise(u,0,.16)));
    }else if(i===1){
      const x=-241+208*rise(u,0,.48),y=102-88*rise(u,.32,.5)+7*sin(t*5);
      b.drawImage(crag(0),-604,108,841,1142);
      for(let j=0;j<22;j++){
        const m=frac(j*.175+t*.7),h=sin(j*7)*224;
        stroke(b,seq(22,l=>[x+h+l*sin(l*.25+t*6+j)*2,145-421*m-l*5]),14,m>.5?'#26e6a7':jade,2);
      }
      beast(b,t,1,x,y,1.12+k);
      for(let j=0;j<4;j++){
        const a=ramp(u,.42+j*.067,.78+j*.067);
        if(a>0&&a<1)ring(c,x+158,y,a*650,rgba('#d4ffae',1-a),18*(1-a));
      }
      spray(c,x+167,y,ramp(u,.48,.99),670,'#95ffd2',132);
    }else if(i===2){
      const x=1120*(u-.53),y=82+83*cos(u*6);
      for(let j=0;j<24;j++){
        const stream=seq(74,l=>[x-l*27,y+109+118*sin(l*.1)+j*9+11*cos(t*6-l*.15+j)]);
        line(b,stream,j%4?['#135489','#196d99','#37afbc'][j%3]:ice,11);
      }
      beast(b,t,2,x,y-44+19*sin(t*8),1.39,-.19);
      for(let j=0;j<7;j++)spray(c,x-j*41,y+63,frac(t*2+j*.14),146,ice,18);
    }else if(i===3){
      for(let j=-8;j<=8;j++){
        const s=rise(u,.04+abs(j)*.035,.39+abs(j)*.039);
        local(b,104*j,510,s*(1+.46*sin(j*8)),.1*j);
        path(b,'M-56 0 L-43 -355 L0 -497 L52 -363 L67 0Z','#e89126',cream,4);
        path(b,'M0 -497 L3 -263 L-33 0 L-43 -355Z',leaf);
        path(b,'M0 -497 L52 -363 L3 -263Z',cream);b.restore();
      }
      beast(b,t,3,192*sin(t*.83),98-148*sin(PI*u),1.52,.25*cos(t*1.4));
      for(let j=0;j<72;j++)disc(c,1770*noise(j)-885,1130*frac(noise(j*8)+t*.41)-565,4+3*cos(t+j),leaf);
    }else{
      const x=1367*(u-.48);
      for(let j=0;j<15;j++){
        const p=895-j*132-267*u,z=(.8+.63*noise(j))*(.55+.45*rise(x,p-112,p+103));
        b.drawImage(tex('forest'+(j%2),290,360,g=>{
          pine(g,147,352,3.2,j%2?ink:red);
          for(let l=0;l<380;l++){
            const a=l*2.4,r=129*noise(l);
            disc(g,145+r*sin(a),149+.82*r*cos(a),4+7*noise(l+1),[red,'#973322',leaf,'#e35c2c'][l%4]);
          }
        }),p,360-116*z+21*sin(j),240*z,345*z);
      }
      beast(b,t,4,x,-43+78*sin(t*.85),1.24+.32*k,-.23);
      leaves(c,t);
    }
    if(i>0)spray(c,234,-45,ramp(u,.54,.85),416,colors[i],85);
    if((i<4&&u>.91)||(i>0&&u<.09)){
      const phase=u>.91?(u-.91)/.18:.5+u/.18;
      stroke(c,seq(60,l=>[-1870+61*l,3550*(phase-.5)+93*sin(l*.25)]),810,ink,5);
    }
  }
  function sunken(o,t){
    const shrine=memo('pagoda',()=>join(bar(169,158,162,iron,0,77),
      ...seq(4,i=>at(join(bar(144,96,140,wood,0,48),
        ...seq(6,j=>bar(210-j*22,10,209-j*22,j===0?gold:iron,0,92+j*10)),
        ...seq(6,j=>bar(11,55,12,fire,22*j-55,51,-68))),0,125+118*i,0,O,1-i*.13)),
      at(cyl(8,146,gold),0,521,0)));
    const statue=memo('sentinel',()=>join(at(cyl(110,121,iron),0,61),at(ball(86,steel,9,7),0,209,0,O,[1,1.52,.82]),
      at(ball(64,steel,10,7),0,342),at(cyl(61,36,iron),0,384),at(cyl(26,42,gold),0,411),
      ...both.flatMap(d=>[bar(30,6,9,inkMat,d*25,343,-54,[0,0,d*.14]),bar(18,38,15,gold,d*61,324),
        at(cyl(25,161,iron),d*59,213,-42,[.69,0,d*.4]),bar(23,61,29,steel,d*12,274,-98)])));
    for(let j=0;j<8;j++)for(const d of both){
      const z=1190+j*481;
      if(z<o.P.pos[2]+42)continue;
      o.put(j%2?shrine:statue,[d*(277+61*cos(j)),0,z],[0,d*.54,0],j%2?.82:1.17);
    }
    o.flush();
  }
  const inkMat=mats.matte(ink);
  function depth(b,c,t){
    const u=ramp(t,132,155),z=lerp(0,3600,u);
    box(b,-1800,-1500,3600,3000,wash(b,-680,714,['#baf7de','#1d7f91','#104c6e','#091d3c']));
    const eye=[96*sin(u*10),296+85*sin(u*7),z];
    const o=stage(b,eye,[0,287+u**6*1537,z+523],635,true);
    sunken(o,t);
    box(b,-1800,-1600,3600,3200,'#005c7561');
    for(let i=0;i<16;i++){
      const x=-1290+i*166+115*sin(t*.46+i);
      poly(b,[[x,-1250],[x+120,-1250],[x-491,770]],'#a9fff014');
    }
    const plunge=rise(t,132,136);
    const spline=seq(76,i=>{
      // Follow the upward camera turn in view space. Moving an already
      // projected point can't stop it from crossing the near plane.
      const [x,y,depth]=o.P.view([224*sin(t*.92-i*.12),290+99*sin(t-i*.115),z+429+18*i]);
      const climb=rise(t,150+i*.018,154.6+i*.004);
      const distance=lerp(depth,370+10*i,climb);
      const q=o.P.screen([x,lerp(y,1010-i*5,climb),distance]);
      return [q[0],q[1]-1350*(1-plunge),581/distance];
    });
    coil(b,t,spline,61,false,[1,1],.27*sin(t*1.1));
    for(let j=0;j<27;j++){
      const h=frac(.15*t+j*.27);
      local(c,2160*h-1080,246*sin(t*.46+j*.4)+99*cos(t*2+j),.42+.55*noise(j),.23*sin(t+j));
      path(c,'M-33 0 Q-3 -29 45 -1 Q9 25 -33 0Z',leaf,red,2);
      local(c,-29,0,cos(t*7+j)*.32+.7);path(c,'M0 0 L-32 -28 L-26 0 L-32 26Z',red);c.restore();
      disc(c,26,-3,3,ink);c.restore();
    }
    for(let j=0;j<64;j++)ring(c,noise(j)*1640-820+19*sin(j+t),1390*(1-frac(.28*t+j*.187))-695,3+noise(j)*9,'#cafcfa99',2);
    glow(c,20,-410,870,ice,rise(t,151,155));
    for(let i=0;i<3;i++){
      const v=ramp(t,132+.36*i,135+.36*i);
      if(v<1)stroke(c,seq(80,j=>[j*42-1690,1800*(1-v)-1010+i*141+116*sin(j*.27+t)]),167,ice,4);
    }
  }
  function falls(b,c,t){
    const u=rise(t,155,174);
    vista(b,t,312*u,662*u);
    const w=254+50*sin(u*PI);
    box(b,-w,-1700,w*2,3400,wash(b,-500,511,[cream,'#99dfdf','#20677a']));
    for(let i=0;i<135;i++){
      const x=w*(2*noise(i)-1),y=2760*(frac(noise(i+51)+t*(.49+.3*noise(i)))-.5);
      line(b,[[x,y],[x+7*cos(i+t),y+276]],i%4?'#f9ffff66':'#18518655',2+noise(i)*8);
    }
    for(const d of both){
      box(b,d*w-8,-1590,16,3200,leaf);
      for(let j=0;j<12;j++)ring(b,d*w,2460*frac(t*.22+j/12)-1230,18,cream,3);
    }
    const a=t*1.7;
    const body=seq(119,i=>{
      const k=a-i*.14;
      return [(w+81)*sin(k),-175+i*11+804*(1-rise(t,155,160)),.86+.34*cos(k)];
    });
    // Break the coil at the edges of the scroll, hiding its back half.
    for(let i=118;i>0;i--){
      const [x,y,z]=body[i];
      if(z<.86&&abs(x)<w)continue;
      line(b,[[x,y],body[i-1].slice(0,2)],red,79*z);
      local(b,x,y,z,Math.atan2(body[i-1][1]-y,body[i-1][0]-x));
      path(b,'M-17 -31 L-37 -68 L21 -31Z',leaf,ink,2);
      path(b,'M-26 -36 Q8 -20 -14 0 Q9 22 -14 36 M-2 -36 Q25 -14 7 0 Q28 22 2 35',null,leaf,3);
      b.restore();
    }
    local(b,body[0][0],body[0][1],1.05+.3*cos(a),cos(a)*.42);mask(b,t,1,1,false,1);b.restore();
    for(let j=1;j<5;j++)beast(b,t,j,(j%2?1:-1)*(112+35*sin(t+j)),574-223*j+60*sin(t+j)+768*(1-rise(t,156,163)),.52,-.81);
    stain(c,0,-591,t,1.52*rise(t,167,173));
    if(t>169)coil(c,t,seq(51,j=>[192*sin(t*.86-j*.11),-204-j*16-688*(1-rise(t,169,173))]),86,true);
    spray(c,0,-129,ramp(t,172.45,174),876,cream,137);
  }
  function fight(b,c,t){
    box(b,-1800,-1600,3600,3200,wash(b,-690,832,['#ae8254','#ffefbd','#e0bd86']));
    const elapsed=t-174;
    // Reconstruct every stroke up to this instant, even after scrubbing backwards.
    for(const d of both){
      const col=d<0?ink:red;
      for(let j=0;j<7;j++){
        const u=ramp(elapsed,j*2.48,j*2.48+1.52);
        if(!u)continue;
        const a=d*.91+j*1.77;
        b.save();b.globalAlpha=.19+.45*j/7;
        stroke(b,seq(72,l=>{
          const h=l/71*u,r=157+j*46+95*sin(h*PI*2);
          return [r*cos(a+h*4),r*sin(a+h*4)];
        }),24+j*2,col,5);
        b.restore();
      }
      const theta=(d===1?PI:0)+elapsed*.98;
      const close=abs(cos(elapsed*1.24))*(1-rise(t,189,193));
      const p=seq(71,j=>{
        const a=theta-j*.048,r=343*close+j*6;
        return [r*sin(a),r*cos(a)*.8];
      });
      stroke(b,p,74,col,7);
      for(let j=0;j<5;j++)stroke(b,p.map(([x,y],k)=>[x+27*sin(.23*k+j),y+23*cos(.23*k+j)]),3,j%2?cream:leaf,1);
      local(b,...p[0],.74+.25*close,-theta);mask(b,t,1,1,d<0,1);b.restore();
      spray(c,0,0,frac((elapsed+1.26)/2.53),435,col,69);
    }
    stain(c,0,0,t,10*rise(t,190,193.9));
  }
  function journey(b,c,t){
    if(t<132)powers(b,c,t);
    else if(t<155)depth(b,c,t);
    else if(t<174)falls(b,c,t);
    else fight(b,c,t);
  }

  // Cobalt porcelain. The five animals and cloud band are fired into the
  // glaze once. Each shard retains the exact crop it had before the break.
  function porcelain(){
    return tex('china',1280,1280,g=>{
      const blue='#174578';
      local(g,640,640);
      disc(g,0,0,626,wash(g,-612,600,[cream,'#edfffa','#9fc0c1']));
      for(const r of [422,431,534,548,587,618])ring(g,0,0,r,blue,r===534?17:4);
      for(let j=0;j<60;j++){
        local(g,0,0,1,j*tau/60);
        path(g,'M-30 -582 Q0 -535 30 -582 L0 -560Z',blue);
        path(g,'M-24 -551 Q-4 -462 0 -470 Q39 -500 24 -551 L0 -527Z',j%2?blue:jade);
        path(g,'M0 -607 L11 -596 L0 -585 L-11 -596Z',leaf,ink,2);
        g.restore();
      }
      for(const i of five){
        local(g,0,0,1,i*tau/5);
        if(i===0){local(g,0,-305,.88);mask(g,0,1,1);g.restore();}
        else beast(g,i,i,11,-312,.69);
        g.restore();
      }
      ring(g,0,0,184,blue,6);
      for(let j=0;j<13;j++){
        local(g,0,0,1,j*tau/13);
        path(g,'M-38 -174 Q12 -76 41 -174 Q2 -118 -38 -174Z',blue);g.restore();
      }
      g.restore();
    });
  }
  function shatter(b,t){
    const plate=porcelain(),f=rise(t,240,246);
    if(f===0){
      local(b,0,-33,.71*rise(t,225,234),.11*(t-236));
      b.drawImage(plate,-640,-640);b.restore();
      return;
    }
    if(f>=1)return;
    local(b,0,-33,.71,.44);
    const n=lite?14:23;
    function corner(i,j){
      const a=tau*j/n,r=i===0?0:i===3?718:i*192+101*noise(i*n+j%n);
      return [r*cos(a),r*sin(a)];
    }
    for(let i=0;i<3;i++)for(let j=0;j<n;j++){
      const h=tau*(j+.5)/n,r=74+i*198,x=r*cos(h),y=r*sin(h);
      const fly=f*(1270+noise(i+j)*1650);
      const p=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)];
      local(b,x+fly*cos(h),y+fly*sin(h)+f*f*428,1-f*.27,f*(j%2?-1:1)*6);
      b.scale(cos(12*f+i*f*9),1);b.translate(-x,-y);
      b.beginPath();for(const q of p)b.lineTo(...q);
      b.closePath();b.clip();b.drawImage(plate,-640,-640);b.restore();
    }
    b.restore();
  }
  function reveal(b,c,t){
    const flat=1-rise(t,212,220),u=rise(t,217,228);
    const wide=rise(t,227,234),stand=rise(t,235,240);
    const impact=windowAt(t,227.55,227.8,227.88,228.46);
    vista(b,t,130*sin(t*.27),193-193*stand);
    if(flat>0){
      box(b,-2000,-1500,4000,3000,rgba('#ecd5a1',flat));
      b.save();b.globalAlpha=flat;
      for(let i=0;i<6;i++){
        const a=.8*i;
        stroke(b,seq(80,j=>[384*cos(a+j*.042),397*sin(a+j*.042)]),9,i%2?red:ink,3);
      }
      b.restore();
    }
    const zoom=windowAt(t,199,205,226,234);
    const eye=[217*sin((t-212)*.38)*windowAt(t,212,218,221,227)+138*sin(t*.35)*wide,
      255-141*zoom+4*sin(t*49)*impact,-lz(t)];
    function lz(t){return 462-249*zoom+111*wide+52*rise(t,241,247);}
    const target=[0,231-150*zoom,0],o=stage(b,eye,target,685);
    if(t>225){
      shatter(b,t);
      if(t>240){
        const dawn=rise(t,240,244);
        const sunY=237-442*dawn;
        glow(b,0,sunY,1165,leaf,windowAt(t,240,241.5,243,246));
        disc(b,0,sunY,167,cream);
        for(let i=0;i<30;i++){
          const a=i*tau/30+.04*t;
          poly(b,[[136*sin(a),sunY+136*cos(a)],[1580*sin(a+.061),sunY+1580*cos(a+.061)],
            [1580*sin(a-.061),sunY+1580*cos(a-.061)]],rgba(cream,.44*dawn));
        }
        for(let j=0;j<188;j++){
          const a=2.4*j,r=(181+1217*noise(j))*rise(t,240,245);
          const p=[r*sin(a),r*cos(a)];
          line(b,[p,[p[0]*1.12,p[1]*1.12]],j%2?leaf:cream,3);
        }
      }
    }
    const rig=memo('skeleton',()=>M.robotRig(13)),armor=memo('shins',()=>M.robotRig([14]));
    const normal=memo('enamel',()=>M.robotLook());
    const drawing=memo('dry',()=>Object.fromEntries(Object.keys(normal).map((key,i)=>
      [key,mats.matte([ink,'#776048','#423532','#953a22'][i%4])])));
    const pose={armL:[.21+stand*.52,0,.21+stand*.57],armR:[.21+stand*.72,0,-.21-stand*.57],
      foreL:[stand*.51,0,0],foreR:[stand*.62,0,0],chest:[-.07*stand,.09*stand,0],
      legL:[.1*stand,0,.12*stand],legR:[-.04*stand,0,-.12*stand]};
    const J=rig.solve({},pose);
    if(t>212){
      const stone=tex('dais',720,720,g=>{
        local(g,360,360);
        disc(g,0,0,356,ink);
        for(const r of [127,132,304,310,331,349])ring(g,0,0,r,leaf,2);
        for(let i=0;i<40;i++){
          local(g,0,0,1,tau*i/40);
          path(g,'M0 -138 Q-44 -219 0 -302 Q44 -218 0 -138Z',i%2?'#25494b':'#275752','#80b5a0',2);
          path(g,'M0 -318 L13 -339 L0 -331 L-13 -339Z',leaf);
          g.restore();
        }
        g.restore();
      });
      const y=-7*(1-rise(t,214,220)),w=min(282,lz(t)-38);
      b.save();b.globalAlpha=rise(t,212,215);
      M.pin(b,o.P,[[-w,y,-w],[w,y,-w],[w,y,w],[-w,y,w]],stone,{nu:6,nv:8,alpha:true});b.restore();
    }
    for(const part of rig.parts({},pose,J)){
      o.put(part.M,part.place.at,part.place.R,1,t<214?drawing:normal);
    }
    o.flush();
    for(const d of both){
      const name=d>0?'shinL':'shinR',bone=J[name];
      const fill=rise(t,205+(d+1)*1.84,207.7+(d+1)*1.84);
      const fly=sin(u*PI),rot=tau*u;
      const p=add(bone.at,[d*66*fly,24*fly,-54*fly]);
      const R=mul(bone.R,turn(0,d*rot,0));
      // Part 14 spans y=424…484 in the drawing. Relative to the knee
      // hinge that is -12…-72, with a five-unit bevel on the front.
      const corners=[[-16,-66,-13],[16,-66,-13],[15,-18,-13],[-15,-18,-13]]
        .map(([x,y,z])=>add(p,app(R,[x-d,y,z])));
      const ps=corners.map(o.P.proj);
      if(t<214&&ps.every(Boolean)){
        poly(b,ps,cream,ink,4);b.save();b.clip();
        const [x,y]=ps[0],w=ps[1][0]-x,h=y-ps[3][1];
        box(b,x,y-h,w,h*fill,leaf);
        for(let i=0;i<23;i++)box(b,x+i*w/23,y-h,w/36,h*fill*noise(i),'#b05e1f88');
        b.restore();
        const k=windowAt(t,203.8+(d+1)*1.84,204.8+(d+1)*1.84,207.7+(d+1)*1.84,208.5+(d+1)*1.84);
        if(k>0)brush(c,x+w*.5,y-h+h*fill-1320*(1-k),.55,47*sin(fill*PI));
      }else{
        o.put(armor.bones[name],p,R,1,normal);o.flush();
        o.light(p,108,leaf,impact);
        const q=o.P.proj(add(p,[0,-42,-14]));
        if(q)spray(c,q[0],q[1],ramp(t,227.68,229.11),244,leaf,43);
      }
      if(t>=214){
        const sigil=tex('sigil',126,180,g=>{
          g.clearRect(0,0,126,180);
          for(const k of [5,12]){g.strokeStyle=leaf;g.lineWidth=3;g.strokeRect(k,k,126-2*k,180-2*k);}
          local(g,63,96,.32);mask(g,1,1,1);g.restore();
        });
        if(M.vec.dot(app(R,[0,0,-1]),M.vec.sub(eye,p))>0)M.pin(b,o.P,corners,sigil,{nu:2,nv:3,alpha:true});
      }
    }
    if(t<199)stain(c,0,0,t,10*(1-rise(t,194,198.4)));
    if(t>240)leaves(c,t);
    if(t>244)box(c,-2000,-1500,4000,3000,rgba(cream,rise(t,244,247)));
  }
  function closing(b,c,t){
    if(t<247){reveal(b,c,t);return;}
    vista(b,t,t*2);
    pavilion(b,t,-134);
    const leave=rise(t,257,263);
    const blink=windowAt(t,253.2,253.36,253.65,253.83);
    local(b,0,0,.83-.27*leave,-.022*sin(t*1.6));
    painted(b,t,[blink>.3?-1:1,1],leave);b.restore();

    if(t<252){
      local(c,-144-1340*rise(t,248,252),336,.84,.58);brush(c,0,0,0,0,false);c.restore();
    }
    if(t<249)box(c,-2000,-1500,4000,3000,rgba(cream,1-rise(t,247,249)));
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
    const key=sc.vector(root.SentaiKeys.renderKey('dairanger','after'),-120,-116,240,545);
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(removeStill){removeStill();removeStill=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      sc.place(key,0,0,1,0,0);
      if(t<62)opening(sc,b,c,t,key);
      else if(t<194)journey(b,c,t);
      else closing(b,c,t);
      grain(c,X,Y);
      const v=c.createRadialGradient(0,0,260,0,0,hypot(X,Y));
      v.addColorStop(0,'#11112b00');v.addColorStop(.7,'#13122e15');v.addColorStop(1,'#090617ae');
      box(c,-X,-Y,2*X,2*Y,v);
      b.canvas.style.opacity=c.canvas.style.opacity=String(windowAt(t,0,1,263.8,265));
      kit.canvas.cover(t>1.1&&t<263.8);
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
  themes.dairanger={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
