// Goggle-V (1982) · The Glass Arena. Five recovered jewels, five gymnasts,
// one stained-glass window. The scored paths in act II are its actual panes.
(function (root) {
  'use strict';
  const { themes, clamp, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { theatre, pose, line, poly, disc, glow, box, label, fade, light, deep, rgba, tau, polar,
    rise, gate, noise, phase, space, model } = root.SentaiKeyTurnKit.canvas;
  const { mats, block, move, join, lathe, plate, tube, draw, lamps, turn, vec } = model;
  const { sin, cos, PI, abs, min, max, hypot, floor } = Math;
  const gold = '#ffc969', ice = '#8efaff', white = '#fff8ea', ink = '#06091c', rose = '#ff58ae';
  const gems = ['#ff284c','#22ffb1','#3989ff','#ffd66b','#ffbaff'];
  const team = ['#ff3549','#b4cedf','#2985ff','#ffd334',rose];
  const sites = ['ATLANTIS','ANGKOR','EGYPT','MU','MAYA / INCA'];
  const stones = ['RUBY','EMERALD','SAPPHIRE','OPAL','DIAMOND'];
  const events = ['ROPE','CLUBS','HOOP','BALL','RIBBON'];
  const sides = [-1, 1], each = (n,f) => Array.from({length:n},(_,i)=>f(i));
  const mix = (a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
  const lazy = f=>{let v; return ()=>v ||= f();};
  const put = (mesh,x,y,z,rx=0,ry=0,rz=0,scale=1)=>move(mesh,{at:[x,y,z],turn:[rx,ry,rz],scale});
  const gilt = mats.metal('#f8b34e',{metal:0.54}), gun = mats.metal('#394563'), enamel = mats.paint('#204054');
  const lamp = (at,col,power,reach)=>({at,col,power,reach});
  const studio = (points=[],power=1)=>lamps({sun:{dir:[-0.6,0.85,-0.65],power},amb:0.46,
    sky:'#b1cbff',ground:'#b97788',rim:'#b0ddff',points});
  const camera = (x,y,z,at,f=960)=>space.aim([x,y,z],at,0,{f,near:7});
  function alpha(c,a,fn) {
    if(a<=0) return;
    c.save(); c.globalAlpha*=min(a,1); fn(); c.restore();
  }
  function sky(c,X,Y,top,bottom,t) {
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,top,bottom,ink));
    for(let i=0;i<132;i++) {
      const x=(noise(i+873)*2-1)*X,y=Y*(1-2*((noise(i+119)+t*0.016)%1));
      disc(c,x+7*sin(i+t),y,0.7+noise(i+86)*2,'#c4eaff55');
    }
  }
  function gleam(c,x,y,r,col) {
    if(r<0.1) return;
    glow(c,x,y,2.1*r,col,0.84);
    poly(c,each(8,i=>polar(x,y,i*PI/4,r*(i%2?0.13:i%4?1:0.82))),white);
  }
  function ray(c,p,q,col,width=7,a=1) {
    if(!p||!q||a<0.01)return;
    alpha(c,a,()=>{
      for(const [w,v] of [[5,0.08],[2.5,0.19],[1,0.94],[0.32,1]])
        line(c,[p,q],w<1?white:rgba(col,v),width*w);
    });
  }
  function shower(c,p,col,r,t,n=52) {
    if(t<=0||t>2) return;
    for(let j=0;j<n;j++) {
      const k=phase(t,0,0.45+noise(j+422)*1.55);
      if(k===1)continue;
      const q=polar(...p,j*2.4,r*(k*(2-k))*(0.15+noise(j+74)));
      q[1]+=r*0.56*k*k;
      const v=mix(q,p,0.21*(1-k));
      line(c,[v,q],j%3?col:white,5*(1-k));
    }
  }
  function band(c,Y,value,col,a) {
    alpha(c,a,()=>{
      const y=min(0.81*Y,650), r=47+value.length*10;
      poly(c,[[-r-25,y-31],[r+25,y-31],[r,y+31],[-r,y+31]],'#070e26e6',col,2);
      label(c,0,y+11,value,31,white);
      for(const d of sides) line(c,[[d*(r+26),y],[d*(r+70),y]],gold,4);
    });
  }

  // Triangular facets alternate around the girdle. Each stone has its own cut,
  // with a dark pavilion and opposing highlights as the camera goes around it.
  function stone(j) {
    const n=[8,6,10,12,8][j], col=gems[j];
    const rings=[[0.01,-86],[92,-9],[98,6],[60,55],[0.01,57]];
    const V=rings.flatMap(([r,y],k)=>each(n,i=>{
      const a=tau*(i+(k===3?0.5:0))/n;
      return [r*cos(a)*(j===1?0.77:1),y,r*sin(a)];
    })),F=[];
    function facet(a,b,d,k) {
      const normal=vec.norm(vec.cross(vec.sub(V[b],V[a]),vec.sub(V[d],V[a])));
      const q=noise(a*15+b*177);
      const colour=k===0?deep(col,0.62-q*0.37):tint(deep(col,0.25),white,q**3*0.71);
      F.push({v:[a,b,d],n:normal,m:mats.paint(colour,{emit:0.26+q*0.12,spec:1.7,gloss:27,rim:0.48})});
    }
    for(let k=0;k<4;k++)for(let i=0;i<n;i++){
      const a=k*n+i,b=k*n+(i+1)%n;
      facet(a,a+n,b,k);facet(b,a+n,b+n,k);
    }
    return {V,F};
  }
  const jewels=lazy(()=>each(5,stone));
  function cut(c,x,y,r,j,t) {
    if(r<0.4)return;
    pose(c,x,y,r/100);
    glow(c,0,0,236,gems[j],0.57);
    draw(c,camera(0,0,-620,[0,0,0],590),jewels()[j],{turn:[0.39*sin(t*1.7+j)+0.2,t*1.22,j*0.18+0.23*sin(t)]},
      studio([lamp([175*sin(t),90,-135],gems[j],1,190)]));
    gleam(c,54*cos(1.22*t),-40,9+16*sin(t*2+j)**4,white);
    c.restore();
  }

  function silk(back, front, sample, width, t, colour, steps = 136) {
    let last, edge;
    for (let j=0; j<=steps; j++) {
      const u = j/steps, p = sample(u), next = sample(u+0.001);
      const dx = next[0]-p[0], dy = next[1]-p[1], length = Math.hypot(dx,dy)||1;
      const twist = Math.cos(15*u-3*t), spread = (0.16+0.84*Math.abs(twist))*width*Math.sin(Math.PI*u)**0.42;
      const e = [p[0]-dy*spread/length,p[1]+dx*spread/length];
      if (last) {
        const c = p[2]<0 ? back : front;
        poly(c,[last,edge,e,p],colour,colour,0.8);
        poly(c,[last,edge,e,p],twist<0 ? '#36063465' : '#ffffff35');
        line(c,[edge,e],twist<0 ? '#fff7b8c9' : white, Math.max(0.65,width*0.085));
      }
      last = [p[0],p[1]]; edge = e;
    }
  }

  // Act I. The monitors are the judges too. Their glass stays live while the
  // archive is being reconstructed and shows the corresponding cut at the end.
  const monitor=lazy(()=>join(
    put(block(180,136,94,mats.paint('#c8bcab'),{bevel:12}),0,-63,0),
    put(block(158,108,14,gun),0,-43,-47),put(block(148,98,10,enamel),0,-38,-56),
    put(block(152,15,80,gun),0,-78,0),
    ...each(7,i=>put(block(6,10,5,gun),-66+i*9,-58,-47)),
    ...each(3,i=>put(block(12,8,6,i?gilt:mats.glow(ice)),37+i*16,-57,-47))
  ));
  function consoleRow(c,t,y,score) {
    const P=camera(0,0,-1800,[0,0,0],1700);
    for(let j=0;j<5;j++) {
      const age=t-j*0.43, col=gems[j], on=rise(age,0,0.86);
      pose(c,(j-2)*193,y+(1-rise(age,-0.7,0.2))*72,1);
      draw(c,P,monitor(),{},studio([lamp([0,40,-100],col,on,100)]));
      box(c,-69,-51,138,87,'#030917');
      if(on) {
        glow(c,0,0,143,col,on*0.42);
        alpha(c,on,()=>{
          if(score)label(c,0,7,age<0.7?'—.—':'10.0',49,light(col,0.52));
          else if(age>2.9)cut(c,0,-8,43,j,t);
          else {
            for(let k=0;k<7;k++)line(c,[[-56,-37+k*10],[-56+noise(k+j)*107*rise(age,k/11,1+k/11),-37+k*10]],col,4);
            label(c,0,4,'0'+(j+1),48,white);
          }
        });
        for(let k=0;k<16;k++)box(c,-68,-49+5*k,136,1,'#00111f42');
      }
      c.restore();
    }
  }
  // Stone architecture built on the same base plane as the light well.
  const ruins=lazy(()=>each(5,j=>{
    const rows=[],m=mats.matte(['#5794ac','#818f71','#e0a85e','#b8a399','#958675'][j]),lit=mats.glow(gems[j]);
    const brick=(x,y,z,w,h,d,f=m)=>rows.push(put(block(w,h,d,f,{bevel:0}),x,y,z));
    function column(x,y,z,h,r){
      rows.push(put(lathe([[r*1.45,0],[r*1.45,14],[r,19],[r*0.86,h-24],[r*1.44,h-16],[r*1.44,h],[0,h]],8,m,{hard:true}),x,y,z));
      brick(x,y+h-12,z-r*1.46,r*1.2,4,2,lit);
    }
    if(j===0) {
      for(let k=-3;k<=3;k++){
        column(k*100,24,85,171,22);
        if(k)column(k*92,0,370,300-abs(k)*13,28);
      }
      for(let k=0;k<4;k++)brick(0,k*8,80,860-k*48,9,390-k*56);
      brick(0,195,85,718,24,85);
      rows.push(put(plate([[-380,0],[380,0],[0,124]],100,m,{bevel:6}),0,219,30));
      rows.push(put(plate([[-270,0],[270,0],[0,78]],12,enamel),0,229,18));
    } else if(j===1){
      for(let i=-2;i<=2;i++){
        const x=i*176,z=abs(i)*86;
        brick(x,0,z,170,95,163);
        for(let k=0;k<9;k++) {
          const size=153-13*k, h=34-5*abs(i);
          brick(x,95+k*h,z,size,h,size);
          brick(x,95+k*h,z,size+17,6,size+17,k===1?gilt:m);
          if(k<6)for(const d of sides)brick(x+d*size*0.37,100+k*h,z-size/2,15,h+6,23);
        }
        brick(x,0,z-84,62,74,8,gun);
      }
    } else if(j===2) {
      for(const [x,z,r] of [[-442,386,355],[369,224,250],[0,40,285]]) {
        rows.push(put(lathe([[1.414*r,0],[1,1.36*r]],4,m,{hard:true}),x,0,z,0,PI/4));
        rows.push(put(lathe([[0.103*r,1.27*r],[1,1.37*r]],4,gilt),x,0,z,0,PI/4));
        for(let k=1;k<18;k++)brick(x,r*1.36*k/18,z-r*(1-k/18),2*r*(1-k/18),1.7,5,gilt);
      }
      for(const d of sides)rows.push(put(lathe([[55,0],[32,278],[0,338]],4,m,{hard:true}),d*279,0,-260,0,PI/4));
    } else if(j===3) {
      for(let k=-2;k<=2;k++){
        const x=k*187,z=abs(k)*78,h=230-50*abs(k);
        rows.push(put(lathe([[115,0],[69,h-30],[112,h],[83,h+14],[33,h+24],[23,h+151],[0,h+213]],10,m,{hard:true}),x,0,z));
        for(let n=0;n<4;n++)rows.push(put(lathe([[37,h+32+n*28],[37,h+36+n*28]],10,lit),x,0,z));
      }
      rows.push(put(tube(each(48,i=>[265*cos(tau*i/48),220+265*sin(tau*i/48),130]),10,5,gilt,{closed:true}),0,0,0));
    } else {
      for(let k=0;k<9;k++){
        brick(0,k*31,106,712-k*60,32,528-k*44);
        brick(0,k*31+25,106,725-k*60,7,541-k*44,gilt);
      }
      for(let k=0;k<30;k++)brick(0,k*9,-303+k*8,104,9,25);
      for(const d of sides)brick(d*66,280,40,48,86,109);
      brick(0,366,53,210,24,140);
    }
    return join(...rows);
  }));
  function archive(c,X,Y,t,j,s) {
    const col=gems[j], swim=j===0||j===3, a=phase(s,0,4.3);
    const turnBy=lerp([-0.63,0.51,0.11,0.89,-0.2][j],[0.26,-0.2,-0.53,0.17,0.18][j],a);
    const r=lerp([1170,1270,1320,1410,1110][j],765,a);
    const P=camera(r*sin(turnBy),lerp([97,596,190,548,634][j],[259,105,346,83,128][j],a),-r*cos(turnBy),[0,155,0],955);
    const pos=[0,160,-327], focus=P.proj(pos), scan=rise(s,0.1,2.4);
    const L=studio([lamp(pos,col,1.04*scan,224)],j===0?0.52:0.82);
    const palette=['#056087','#648077','#ed9849','#6368ac','#ac6152'];
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,ink,palette[j],deep(palette[j],0.62)));
    glow(c,-208,-220,510,light(palette[j],0.7),0.88);
    for(let k=0;k<3;k++)poly(c,[[-X,Y],...each(51,i=>[X*(i/25-1),44+k*54-156*noise(77*k+i)]),[X,Y]],rgba(ink,0.25));
    const y0=91-13*a;
    box(c,-X,y0,X*2,Y,fade(c,0,y0,0,Y,deep(palette[j]),ink));
    for(let i=0;i<116;i++) {
      const v=noise(i+4),x=(noise(i+88)*2-1)*X;
      if(swim)line(c,[[x,y0+v*Y],[x+34*v,y0+v*Y]],'#9cdde650',2);
      else line(c,[[x,y0+v*Y],[x+34*v,y0+v*Y-6]],'#fbc58f35',2);
    }
    for(let i=0;i<33;i++){
      const z=735-i*46;
      space.face(c,P,[[-1800,0,z],[1800,0,z],[1800,0,z-47],[-1800,0,z-47]],tint(palette[j],ink,0.48+0.39*i/33));
      for(let k=-5;k<=5;k++){
        const x=k*124+62*(i%2);
        space.face(c,P,[[x,1,z],[x+122,1,z],[x+122,1,z-44],[x,1,z-44]],rgba(palette[j],noise(k+17*i)*0.21));
      }
    }
    space.face(c,P,[[-108,2,-620],[108,2,-620],[108,2,8],[-108,2,8]],'#1d203d');
    for(const d of sides)ray(c,P.proj([d*108,3,-510]),P.proj([d*108,3,-82]),col,3,0.58);
    model.shadow(c,P,ruins()[j],{},L,{rays:1,a:0.32});
    draw(c,P,ruins()[j],{},L);
    for(const d of sides)for(let i=0;i<4;i++) {
      const at=[d*(301+i*58),0,-422+145*i],q=P.proj(at);
      if(!q||abs(q[0])>X+250)continue;
      draw(c,P,obelisk(),{at,scale:0.7+0.24*i},L);
    }
    for(let k=0;k<70;k++){
      const x=X*(noise(k+189)*2-1)+31*sin(k+t),y=Y*(1-2*((noise(k+97)+0.08*t)%1));
      disc(c,x,y,1+noise(k)*5,'#dcffff66');
    }
    // The receiver sees a different medium in each archive.
    if(j===0 || j===3) {
      for(let i=0;i<11;i++) {
        const x=(noise(i)*2-1)*X+27*sin(i+t);
        poly(c,[[x,-Y],[x+48,-Y],[x-316,298]],'#90ffec14');
      }
      for(let i=0;i<22;i++) {
        const x=(2*((noise(i+18)+0.16*s)%1)-1)*(X+180),y=-112-200*noise(i+39)+18*sin(t*4+i);
        pose(c,x,y,0.57+noise(i+611),0.12*sin(t*2+i));
        poly(c,[[-31,-9],[-11,-2],[3,-7],[20,0],[0,7],[-11,3],[-31,10],[-24,0]],'#143547bd');c.restore();
      }
    } else if(j===1||j===4){
      for(const d of sides)for(let i=0;i<27;i++) {
        const x=d*(X-noise(234+i)*X*0.57),y=Y*(0.46+0.54*noise(527+i));
        pose(c,x,y,1+noise(77+i),d*(noise(i)-0.6)+sin(t+i)*0.04);
        for(let n=0;n<9;n++){
          c.rotate(0.4);
          poly(c,[[0,0],[38,35],[0,126],[-18,57]],n%2?'#112930':'#163637','#335352',1.6);
          line(c,[[0,0],[0,112]],'#43776e',2);
        }
        c.restore();
      }
    } else {
      for(let i=0;i<57;i++){
        const x=(2*((noise(i+83)+0.29*s)%1)-1)*(X+130),y=Y*noise(i+215);
        line(c,[[x,y],[x+49,y-9]],'#ffd38f69',2);
      }
    }
    const y=lerp(371,-425,scan);
    ray(c,[-X,y],[X,y],col,3,1-scan);
    box(c,-X,y,2*X,104,fade(c,0,y,0,y+104,rgba(col,(1-scan)*0.41),rgba(col,0)));
    const tLock=rise(s,3.18,4.18),p=mix(mix(focus,[0,-30],rise(s,1.4,3.1)),[(j-2)*94,-min(0.8*Y,668)],tLock);
    ray(c,P.proj([0,0,-330]),p,col,9,gate(s,1,2,3,4.1));
    cut(c,...p,rise(s,1,3.19)*lerp(176,25,tLock),j,t);
    shower(c,p,col,270,s-2.65);
    band(c,Y,sites[j]+'   /   '+stones[j],col,gate(s,0.1,0.5,3.72,4.2));
  }
  const obelisk=lazy(()=>join(block(56,140,56,enamel),put(block(68,14,68,gilt),0,140,0),
    put(lathe([[33,0],[0,67]],4,gilt),0,154,0,0,PI/4)));


  const goggles=lazy(()=>{
    const wing=[[14,77],[408,123],[383,-40],[236,-113],[77,-84],[14,4]];
    const rim=plate(wing,63,gilt,{bevel:11,side:gun});
    const glass=plate(wing.map(([x,y])=>[x*0.89+23,y*0.88]),18,mats.paint('#034259',{rim:0.7}),{bevel:8});
    const lens=join(rim,put(glass,0,0,-14),put(tube([[74,45,0],[348,80,0]],5,6,mats.glow(ice)),0,0,-20),
      ...each(4,i=>put(block(10,42,6,gilt),270+i*24,-43,-20,0,0,-0.26)));
    return join(lens,model.mirror(lens),put(block(84,79,62,gun),0,0,-6),
      put(plate([[-33,7],[33,7],[0,-27]],9,gilt),0,39,-44));
  });
  async function charge({rotor}) {
    const {X,Y,k,vector,place,shoot}=theatre();
    const key=vector(root.SentaiKeys.renderKey('goggle-v','after'),-120,-110,240,545);
    const seat=rotor.getBoundingClientRect(),target=[(seat.left+seat.width/2)/k-X,(seat.top+110*seat.height/545)/k-Y];
    await shoot(46000,(b,c,t)=>{
      const depart=rise(t,44,46),show=rise(t,0,0.75)*(1-depart);
      const p=mix([0,-min(Y*0.31,261)],target,depart),z=lerp(min(2.65,Y/375),seat.width/240/k,depart);
      const reveal=rise(t,34,36.4),spread=rise(t,27.4,29.3);
      place(key,...p,z*(0.7+0.3*reveal),0,reveal*(1-depart));
      b.globalAlpha=c.globalAlpha=show;
      sky(b,X,Y,'#070c22','#183546',t);
      if(t<6.5) {
        const depth=rise(t,3.9,6.5);
        pose(b,0,0,1+depth*2.8);
        for(let i=0;i<29;i++) {
          const v=i/29;
          line(b,[[0,10],[X*(4*v-2),Y]],'#3f88a560',1.7);
          line(b,[[-X,Y*v*v],[X,Y*v*v]],'#3f88a563',1.5);
        }
        for(let i=0;i<4;i++) {
          b.save();b.rotate(t*(i%2?-1:1)*0.24);
          for(let j=0;j<24;j++) {
            const a=j*tau/24;
            line(b,each(8,n=>polar(0,0,a+0.027*n,258+i*39)),i===2?gold:'#84eee25c',i===1?8:3);
          }
          b.restore();
        }
        consoleRow(b,t-0.55,0,false);b.restore();
        band(c,Y,'CIVILIZATION   /   ARCHIVE',ice,gate(t,0.5,1.1,4,5.5));
      }
      if(t>=5.5&&t<28) {
        const j=min(4,floor((t-5.5)/4.3)),s=t-5.5-j*4.3;
        alpha(b,gate(s,0,0.43,3.93,4.3),()=>archive(b,X,Y,t,j,s));
        const y=-min(0.8*Y,668);
        for(let i=0;i<5;i++) {
          const x=(i-2)*94;
          disc(c,x,y,29,'#081628dc');
          if(i<j||i===j&&s>4.04)cut(c,x,y,25,i,t);
          else disc(c,x,y,7,i===j?gold:'#5e8095');
        }
      }
      if(t<26.9)return;
      const vis=gate(t,27,29.9,33.5,35.8), lock=rise(t,30,34.8);
      const y=lerp(96,p[1],lock);
      if(vis) {
        const P=camera(0,0,-1180,[0,0,0],1100);
        pose(b,0,y,vis*(1-0.38*lock));
        draw(b,P,goggles(),{turn:[0.06,-1.5*(1-vis),0]},studio([lamp([413*sin(t*2),51,-168],ice,1.65,300)]));
        b.restore();
        for(const d of sides)gleam(b,d*(1-0.38*lock)*208,y,vis*(34+27*lock),ice);
      }
      const V=[[-308,-252],[-156,-71],[0,110],[156,-71],[308,-252]];
      for(let i=0;i<5;i++) {
        const gather=rise(t,28.8+i*0.25,32.4+i*0.19),set=rise(t,35+i*0.81,36.4+i*0.81);
        const a=t*1.87+tau*i/5,col=gems[i];
        const q=mix(mix([356*cos(a),262*sin(a)-26],V[i],gather),
          [p[0]+(i-2)*22*z,p[1]+70*z],set);
        if(t<35)ray(b,q,[Math.sign(i-2)*187*(1-0.38*lock),y],col,8,gate(t,29.5,31.5,33.2,35));
        if(t>30&&t<35&&i)ray(b,V[i-1],V[i],ice,13,gate(t,31.6,33.4,33.7,35));
        cut(c,...q,spread*lerp(73,8*z,set)*(1-depart),i,t);
        shower(c,q,col,168,t-36.3-i*0.81);
      }
      if(t>37) {
        const wind=rise(t,37,42);
        silk(b,c,u=>{
          const a=t*2.8+u*tau*2.5;
          return [p[0]+cos(a)*lerp(399,80*z,wind),p[1]+lerp(173*sin(2*a),z*(u*337+14),wind),sin(a)];
        },50*gate(t,37,38.3,42.6,45),t,rose);
        gleam(c,...p,177*gate(t,40,42,42.4,44),ice);
      }
    }).finished;
  }


  // The same five panels start on separate mats, lock together flat and
  // pivot upright. The leading and the glass share all their vertices.
  function windowGlass(c,P,centre,r,tilt,spin,score,only=-1,illum=0.78) {
    const rot=turn(tilt,0,spin);
    const map=(x,y)=>P.proj(vec.add(centre,vec.app(rot,[x*r,y*r,0])));
    const at=(a,k)=>map(k*cos(a),k*sin(a));
    const q=P.proj(centre);
    if(!q||abs(q[0])>2600)return;
    const weight=clamp(r*P.f/q[2]/120,0.8,5);
    const pane=(pts,col,edge='#111c38',w=1)=>{
      if(pts.every(Boolean))poly(c,pts,col,edge,weight*w);
    };
    const arc=(a,b,k,col,w)=>{
      const pts=each(25,n=>at(lerp(a,b,n/24),k));
      if(pts.every(Boolean))line(c,pts,col,w*weight);
    };
    for(let j=0;j<5;j++){
      if(only!==-1&&only!==j)continue;
      const a=PI/2+tau*j/5,D=PI/5,f=illum*clamp(score-j,0,1);
      const col=tint('#162241',gems[j],f);
      const paint=(pts,u)=>pane(pts,tint('#15203d',light(col,u),f*(0.71+0.29*u)));
      for(const d of sides){
        const l=a+d*D,A=at(a,0.21),B=at(a,0.91),H=at(a,0.61),C=at(a+d*0.305,0.53),J=at(l,0.82);
        pane([A,B,J,at(l,0.26)],deep(col,0.75));
        paint([A,H,C],0.08);
        paint([B,H,C],0.5);
        paint([A,C,at(l,0.33)],0.18);
        paint([C,J,at(l,0.33)],0.02);
        paint([C,at(a+d*0.31,0.84),J],0.64);
        paint([C,B,at(a+d*0.31,0.84)],0.27);
        for(let k=0;k<4;k++){
          const t=a+d*k*D/4,u=t+d*D/4;
          paint([at(t,0.92),at(u,0.92),at((t+u)/2,0.99)],k%2?0.66:0.04);
        }
        pane([q,at(a,0.21),at(l,0.26)],tint('#1f2c4d',gold,f));
        if(f>0.02)alpha(c,f,()=>arc(a,lerp(a,l,f),0.87,light(col,0.55),1.1));
      }
      for(const k of [0.89,1])arc(a-D,a+D,k,tint('#5e6381',gold,f),1.4);
      if(f>0.01){
        for(let n=0;n<6;n++) {
          const t=a+(n-2.5)*0.096;
          pane([at(t,0.625),at(t+0.027,0.674),at(t,0.768),at(t-0.027,0.674)],tint('#091938',light(col,0.69),f),ink,0.64);
        }
        for(const d of sides){
          pane([at(a,0.29),at(a+d*0.189,0.54),at(a,0.573)],tint(ink,col,0.68*f),gold,0.58);
          pane([at(a,0.37),at(a+d*0.1,0.535),at(a,0.52)],tint(ink,white,0.85*f),ink,0.25);
        }
        const p=at(a,0.61);
        if(p)glow(c,p[0],p[1],weight*60,gems[j],f*0.61);
      }
    }
  }
  const arch=lazy(()=>join(
    ...sides.map(d=>join(put(block(50,652,75,gun),d*252,0,0),
      put(block(22,690,20,gilt),d*252,0,-44),
      put(block(8,660,9,mats.glow(ice)),d*252,0,-57),
      ...[0,63,621,662].map(y=>put(block(88,27,101,gilt),d*252,y,0)),
      put(tube(each(13,i=>[d*(252-252*(i/12)**2),663+266*i/12,0]),17,5,gilt),0,0,0)))
  ));
  function gallery(c,X,Y,P,L,t,focus,up,risk=0) {
    const far=[-8000,8000];
    sky(c,X,Y,'#060625',tint('#1c2856','#6a0b36',risk),t);

    for(let j=-6;j<=6;j++){
      const x=j*590;
      if(abs(x-focus)>2440)continue;
      const d=rise(up,0,1),col=gems[(j+7)%5],z=670,y=lerp(-467,0,d);
      const p=(dx,dy,dz=0)=>[x+dx,y+dy,z+dz];
      space.face(c,P,[p(-285,10),p(-285,1040),p(285,1040),p(285,10)],tint('#0b1132',col,0.13*d),'#03051d',10);
      for(let k=-2;k<=2;k++){
        const h=759-abs(k)*68,l=k*84;
        space.face(c,P,[p(l-35,55),p(l-35,h-64),p(l,h),p(l+35,h-64),p(l+35,55)],
          tint('#132448',col,(k%2?0.29:0.52)*d),'#010e26',5);
        for(let n=0;n<5;n++){
          const b=128+n*98;
          space.face(c,P,[p(l-35,b),p(l,b+62),p(l+35,b),p(l,b-62)],rgba(col,0.12+0.28*d),'#050c28',3);
        }
      }
      draw(c,P,arch(),{at:[x,y,z-50]},L);
      const q=P.proj(p(0,685));
      if(q){
        glow(c,q[0],q[1],167,col,0.45);
        const u=P.proj([x,0,5]);
        if(u) poly(c,[q,[u[0]-187,u[1]],[u[0]+145,u[1]]],rgba(col,0.065+d*0.08));
      }
      for(let i=0;i<8;i++){
        const n=[x-255+70*i,12,450];
        const pt=P.proj(n);if(pt)disc(c,pt[0],pt[1],4,col);
      }
    }
    space.face(c,P,[[far[0],0,-4200],[far[1],0,-4200],[far[1],0,610],[far[0],0,610]],'#101732');
    for(let j=-6;j<=6;j++) {
      const x=j*590;
      for(const v of [-285,285])space.face(c,P,[[x+v-2,1,-870],[x+v+2,1,-870],[x+v+2,1,600],[x+v-2,1,600]],'#6582b387');
    }
    for(let a=-3;a<5;a++){
      const z=a*125;
      space.face(c,P,[[far[0],1,z],[far[1],1,z],[far[1],1,z+1],[far[0],1,z+1]],'#7da2d156');
    }
    for(let i=0;i<62;i++){
      const u=P.proj([focus+noise(i+18)*2000-1000,(noise(i)+t*0.032)%1*925,498*noise(7+i)]);
      if(u)disc(c,u[0],u[1],1+i%3,'#ffeba068');
    }
  }
  // A mechanical iris locks the two rails together. Its pawls break off in
  // the same order as the five scores arrive.
  const tooth=lazy(()=>join(
    plate([[-64,79],[-130,156],[-108,265],[32,308],[91,221],[32,107]],55,gun,{bevel:9}),
    put(plate([[-52,94],[-105,171],[-81,246],[20,273],[67,204],[19,130]],9,mats.paint('#5a2055'),{bevel:3}),0,0,-8),
    put(plate([[-31,116],[-78,185],[6,247],[29,199]],8,mats.glow('#ff285c')),0,0,-17),
    put(block(26,34,19,gilt),-57,207,-20)));
  function trap(c,x,y,r,t,release,legs=true) {
    if(r<1)return;
    pose(c,x,y,r/300);
    const P=camera(0,65*sin(t),-1020,[0,0,0],928);
    const L=studio([lamp([0,0,-108],'#ff2659',1.8,194)]);
    alpha(c,1-rise(release,0.6,1),()=>{
      disc(c,0,0,220,ink);
      for(let i=0;i<10;i++){
        const a=i*tau/10+t*0.32,fall=rise(release,i*0.028,0.66+i*0.033);
        draw(c,P,tooth(),{at:[-sin(a)*fall*528,cos(a)*fall*528-369*fall*fall,-fall*150],
          turn:[fall*2,fall*3,a+0.15+fall*3]},L);
      }
      glow(c,0,0,298,'#fa225c',0.65);
    });
    if(legs)draw(c,P,hardware().pair,{at:[0,0,-110],turn:[0,t*0.83,0],scale:1.4},L,{look:hardware().look});
    c.restore();
  }
  // Split the log's mesh at the actual hip and knee pivots, keeping hubs
  // attached to the corresponding rails throughout the landing.
  const hardware=lazy(()=>{
    const legs=model.robot([3]);
    function segment(d,lower){
      const at=[d*(lower?35:31),lower?123:235,0];
      const F=legs.F.filter(f=>{
        const c=f.v.reduce((s,i)=>vec.add(s,legs.V[i],1/f.v.length),[0,0,0]);
        return c[0]*d>0&&(c[1]<134)===lower;
      });
      return put({V:legs.V,F},-at[0],-at[1],0);
    }
    return {look:model.robotLook(),pair:put(legs,0,-130,0),body:put(model.robot(2),0,-235,0),
      rails:sides.map(d=>[segment(d,false),segment(d,true)])};
  });


  // The acrobats are gold clockwork mannequins with polished, coloured limbs.
  const dancers=lazy(()=>each(5,j=>model.figure('ranger',{
    build:0.88,drop:['vee','badge','belt','crest'],
    look:{suit:j===1?'#303049':team[j],trim:'#ffcf75',boot:'#252440',glove:'#ffdf81',mouth:'#d7ad5b',visor:'#322142'},
    add:{chest:put(plate([[0,-11],[7,0],[0,11],[-7,0]],3,mats.glow(gems[j])),0,24,-12),
      head:put(tube(each(16,k=>[17*cos(k*tau/16),17*sin(k*tau/16),7]),1.25,5,gilt,{closed:true}),0,14,0)}
  })));
  const apparatus=lazy(()=>({
    clubs:join(lathe([[1,-57],[6,-51],[3,-42],[4,-5],[12,17],[11,38],[4,48],[0,48]],10,mats.metal('#b2d6ff')),
      lathe([[12.4,20],[12.4,31]],10,gilt),lathe([[5,-31],[5,-17]],10,mats.glow(ice))),
    ball:join(model.ball(44,mats.paint('#ffa20a')),lathe([[44.3,-4],[44.3,4]],22,gilt)),
    hoop:tube(each(52,i=>[110*cos(tau*i/52),110*sin(tau*i/52),0]),5,7,mats.paint('#449fff',{emit:0.47}),{closed:true})
  }));
  const station=i=>(i-2)*590;
  function dance(c,P,L,j,s,t,together) {
    const x=station(j),beat=gate(s,0,0.6,5.6,6.5),col=gems[j];
    const a=s*PI, wind=rise(s,0,5.8),jump=sin(PI*phase(s,1.45,4.4));
    const split=jump**2, height=jump*[123,54,90,96,129][j];
    const lift=(j===1?0.95:0.61)*sin(a)*beat, flip=(j===0||j===3)?-tau*rise(s,1.6,4.3):0;
    const yaw=(j===2||j===4)?tau*rise(s,1.55,4.4):0.33*lift;
    const hands=2.39*together, left=1.15+[0.85,0.42,0.57,0.28,1.06][j]*beat;
    const pos={x:x+beat*96*sin((wind-0.5)*PI),y:height,z:-371*together,yaw,scale:1.23+together*0.51};
    const stance={hips:[0,0,flip],chest:[-0.12*beat,0,0.21*lift],head:[-0.18*beat,0.28*lift,0],
      armL:[0.21,0,lerp(left+lift,hands,together)],foreL:[0.12+0.42*abs(lift),0,0.18],
      armR:[0.23,0,-lerp(left-lift,hands,together)],foreR:[0.15+0.32*abs(lift),0,-0.18],
      legL:[0.26*split,0,0.12+split*(j%2?1.32:0.6)],shinL:[-0.36*split,0,0],
      legR:[-0.12*split,0,-0.11-split*(j%2?1.15:0.45)],shinR:[-1.01*split,0,0]};
    const F=dancers()[j],rig=F.solve(pos,stance),A=rig.handR.z,B=rig.handL.z;
    const hands2=[P.proj(A),P.proj(B)],centre=P.proj([x,1,pos.z]);
    const peak=P.proj([x,317,0]);
    if(!centre||!peak||!hands2.every(Boolean))return;
    const scale=P.f/centre[2];
    const floorP=centre.slice(0,2);
    const path=(coords,w,hue)=>line(c,coords.map(q=>P.proj(q)).filter(Boolean),hue,w*scale);
    model.spill(c,P,[x,0,pos.z],183,col,0.31+0.2*beat);
    F.shadow(c,P,pos,stance,L,{from:[x-126,800,-125],rays:2,size:31,a:0.35});
    const prop=apparatus();
    const on=gate(s,0,0.6,5.7,6.6)*(1-together)+together;
    if(on<0.01){F.draw(c,P,pos,stance,t,{L});return hands2;}
    const ribbon=u=>{
      const v=u*tau*1.36,theta=t*4+v;
      return [hands2[1][0]+scale*u*(223*cos(theta)-85),hands2[1][1]+scale*u*(131*sin(theta*2)-32),sin(theta)];
    };
    if(j===0) {
      // The two ends never leave the hands, even in the somersault.
      const swing=(s-2.88)*4.65+PI/2;
      const cord=each(50,i=>{
        const u=i/49,r=sin(PI*u)*on;
        return vec.add(vec.mix(A,B,u),[(2*u-1)*r*120,243*r*sin(swing),217*r*cos(swing)]);
      });
      if(cos(swing)>0){path(cord,7,col);path(cord,2,white);}
      F.draw(c,P,pos,stance,t,{L});
      if(cos(swing)<=0){path(cord,7,col);path(cord,2,white);}
    } else {
      if(j===4)silk(c,c,ribbon,19*scale*on,t,rose);
      if(j===2) {
        const at=vec.mix(A,[x,147+height,-15],beat);
        const spin=[s*1.7*beat,s*2.5*beat,0];
        const hoop=vec.add(at,[-110*(1-beat),0,0]);
        const items=model.faces(c,P,prop.hoop,{at:hoop,turn:spin,scale:on},L);
        model.paint(items.filter(i=>i.d>=centre[2]));
        F.draw(c,P,pos,stance,t,{L});
        model.paint(items.filter(i=>i.d<centre[2]));
        const rim=P.proj(vec.add(hoop,vec.app(turn(...spin),[110*on,0,0])));
        if(rim)gleam(c,rim[0],rim[1],25*scale,ice);
      } else F.draw(c,P,pos,stance,t,{L});
      if(j===1){
        for(const d of sides){
          const u=phase(s,0.4,5.5)*4,a=abs(1-(u%2)),v=u%1;
          const q=vec.mix(A,B,d>0?a:1-a);
          q[1]+=4*v*(1-v)*(d>0?152:181)+36;
          q[2]-=40;
          draw(c,P,prop.clubs,{at:q,turn:[0,0,d*tau*u],scale:on},L);
          const p=P.proj(q);if(p)glow(c,p[0],p[1],45*scale,ice,0.52);
        }
      }
      if(j===3){
        const u=phase(s,0.25,5.65)*3,bounce=abs(1-u%2),hit=(u%1-0.5)**2*4;
        const q=vec.mix(A,B,bounce);q[2]-=49;
        q[1]=lerp(44,q[1]+41,hit);
        draw(c,P,prop.ball,{at:q,turn:[u,t*3,u*3],scale:on},L);
        if(hit<0.15)gleam(c,...floorP,(1-hit/0.15)*74,col);
      }
    }
    const mark=rise(s,3.7,5.4);
    if(mark>0&&mark<1){
      const q=mix(hands2[1],floorP,mark);
      ray(c,hands2[1],q,col,6,1-mark**5);gleam(c,...q,43,col);
    }
    shower(c,floorP,col,169*scale,s-5.1);
    return hands2;
  }

  // Slide alongside the performers, pulling up into a floor plan once the
  // fifth has drawn the last pane. The iris then tries to close on the glass.
  function runway(c,X,Y,t) {
    const risk=gate(t,39,43,49,52),together=rise(t,42,47);
    const moveBy=each(4,i=>rise(t,10.35+7*i,12.35+7*i)).reduce((a,b)=>a+b,0);
    const j=clamp(floor((t-4.5)/7),0,4),s=t-4.5-7*j;
    const far=rise(t,38,42.8),lift=gate(t,38,42.9,45,48.5);
    const focus=station(moveBy)*(1-far),col=gems[j],sweep=gate(t,3.2,5,38,40);
    const side=118*sin(t*1.27)*sweep;
    const toss=gate(t,11.15,12.1,17.1,17.9);
    const P=camera(focus+side,lerp(301+137*cos(t*1.66),787,far)+2700*lift,
      -lerp(621+63*sin(t*1.1)+84*toss,2870,far)+2206*lift,[focus,lerp(172+64*toss,568,far)-493*lift,0]);
    const L=studio([lamp([focus,178,-195],col,0.96,310),lamp([focus-320,501,-50],risk?'#fa2451':ice,0.86,366)]);
    gallery(c,X,Y,P,L,t,focus,0.31,risk);
    const weld=rise(t,41,45);
    for(let i=0;i<5;i++){
      const u=t-4.5-7*i,x=station(i);
      if(abs(x-focus)>940&&!far)continue;
      const q=P.proj([x,1,0]);
      if(!q||abs(q[0])>X+520)continue;
      const C=[x*(1-weld),3+weld*459,weld*197];
      windowGlass(c,P,C,lerp(260,475,weld),lerp(PI/2,0,weld),0,i+rise(u,3.5,5.3),i);
    }
    const pairs=[];
    for(let i=0;i<5;i++){
      const x=station(i),p=P.proj([x,106,0]);
      if(!p||abs(p[0])>X+240)continue;
      const hands=dance(c,P,L,i,clamp(t-4.5-7*i,0,7),t,together);
      if(hands)pairs.push({i,hands});
    }
    if(t<40) {
      band(c,Y,'0'+(j+1)+'   /   '+events[j],col,gate(s,0,0.55,4.9,5.65));
      // Cross the intervening air on the same clock as the travelling camera.
      if((j<4&&s>5)||(j>0&&s<1)) {
        const id=s<1?j-1:j,q=phase(t,9.85+7*id,12.18+7*id);
        const x=station(id+q),p=P.proj([x,14+sin(q*PI)*311+q*118,0]);
        if(p)cut(c,p[0],p[1],36*sin(PI*q),id,t);
      }
    }
    if(t>41.4){
      const enter=rise(t,41.4,45.9),release=rise(t,50.4,53.7);
      const q=[0,lerp(-Y-340,-209,enter)],r=lerp(216,287,release);
      for(let i=0;i<12;i++) {
        const a=-PI+PI*i/11,angle=a+0.19*sin(i+t*2);
        const end=polar(...q,angle,226+154*risk);
        const dst=polar(...q,a,691);
        ray(c,end,dst,'#fa2b58',7,0.56*risk*enter);
      }
      trap(c,...q,r,t,release);
      for(const {i,hands} of pairs) {
        const power=rise(t,45.3+i*0.76,46.48+i*0.76);
        const aim=polar(...q,0.18+PI*(1-i/4)*0.89,r*0.87);
        const h=hands[i%2],tip=mix(h,aim,power);
        ray(c,h,tip,gems[i],9,power*(1-release));
        if(power)cut(c,...tip,35*power*(1-release),i,t);
        shower(c,aim,gems[i],291,t-50.58-i*0.18);
      }
      if(t>49)for(let i=0;i<5;i++){
        const a=t*0.75+tau*i/5,f=gate(t,49,51.5,52.5,54.8);
        ray(c,q,polar(...q,a,1480*f),gems[i],12,f*0.8);
      }
    }
  }


  const launchPoints=new WeakMap();
  function route({stage,start,slot}) {
    launchPoints.set(stage,{start,slot});
    return [slot];
  }
  function trail({stage,robot,pieces,duration}) {
    const {X,Y,k,shoot,place,vector}=theatre(),b=stage.getBoundingClientRect();
    const {start,slot}=launchPoints.get(stage);
    launchPoints.delete(stage);
    const toScreen=q=>[(b.left+q.x)/k-X,(b.top+q.y)/k-Y];
    const from=toScreen(start),end=toScreen(slot),size=robot.getScreenCTM().a/k;
    const pair=vector(root.SentaiRobot.render([3],{cradle:false}),-200,-405,400,560);
    const nodes=Array.from(pair.querySelectorAll('[data-part-number="3"] > path'),node=>({node,d:node.getBBox().x<200?-1:1}));
    for(const v of pieces)v.style.visibility='hidden';
    const clock=shoot(duration,(c,_front,t)=>{
      const visible=gate(t,0,1.25,58.5,62),depart=rise(t,58.5,62);
      const iris=rise(t,0.2,2),fadeOut=rise(t,3,4.6),exit=rise(t,52.6,54.4);
      alpha(c,visible,()=>{
        if(t<4.6) {
          sky(c,X,Y,ink,'#3b132f',t);
          trap(c,0,0,iris*358,t,0,false);
          for(const d of sides)ray(c,[d*296,-72],[0,0],'#ff254c',9,iris);
        }
        if(t>=3)alpha(c,fadeOut,()=>runway(c,X,Y,t));
        if(t>52.6)alpha(c,exit,()=>{
          sky(c,X,Y,'#17184e','#063b56',t);
          const a=rise(t,54,58);
          for(let j=0;j<5;j++){
            const angle=t*1.52+j*tau/5;
            const p=polar(0,0,angle,290+104*cos(t+j));
            ray(c,p,polar(0,0,angle,1400),gems[j],7,0.61);
            cut(c,...p,42*(1-a*0.5),j,t);
          }
          for(const d of sides) {
            const p=[d*(291-291*a),0];
            glow(c,...p,280,d<0?ice:rose,0.75);
            shower(c,p,gold,446,t-58);
          }
        });
      });
      const loc=t<5?mix(from,[0,0],iris):mix([0,-187*(1-rise(t,53,55))],end,depart);
      const sc=t<5?lerp(0.26,1.7,iris):lerp(1.59+rise(t,53,56)*0.75,size,depart);
      place(pair,...loc,sc,0,1-fadeOut+exit);
      const spread=gate(t,53.2,55,56.6,58.3);
      for(const {node,d} of nodes) {
        node.setAttribute('transform','translate('+d*spread*89+' 0) rotate('+d*360*rise(t,54,57.8)+' '+(200+d*35)+' 405)');
      }
    },()=>{for(const v of pieces)v.style.visibility='';});
    return clock.stop;
  }


  // Act III. Only the first three parts exist. The braces belong to the
  // stage. The knee angles are solved from the planted ankle pins so a bow
  // or a landing can put weight through the actual leg frame.
  const support=lazy(()=>join(
    put(block(83,49,77,gun),0,-27,0),put(block(54,25,84,gilt),0,-13,0),
    put(block(37,12,91,enamel),0,-7,0),put(block(246,33,55,gun),143,-15,0),
    ...each(6,i=>put(block(12,33,5,i%2?gilt:mats.glow(ice)),i*19+49,-15,-29)),
    put(block(46,511,49,gun),215,-257,0),put(block(7,483,13,mats.glow(ice)),216,-233,-26)
  ));
  function mechanics(c,P,L,t) {
    const H=hardware(),stretch=gate(t,4,6,8,9),free=rise(t,8,10.1);
    const danger=gate(t,9,12.4,15.6,19.8);
    const rock=sin(t*2.32)*stretch*14+danger*43;
    const push=gate(t,31.6,33.3,33.4,34.9),hit=gate(t,40.2,41,41.05,42.8);
    const air=phase(t,34.1,40.95),lift=4*air*(1-air);
    const roll=0.46*danger+0.061*sin(t*3.5)*stretch-0.13*push-0.18*hit;
    const h=211-9*stretch-21*danger-62*push+211*lift-49*hit;
    const hub=[rock,h,0],B=turn(0,0,-roll);
    const entries=[{M:H.body,place:{at:hub,R:B}}],feet=[];
    for(let i=0;i<2;i++){
      const d=sides[i],hip=vec.add(hub,vec.app(B,[31*d,0,0]));
      const pivot=vec.add(hip,[4*d,0,0]),lower=94;
      const leg=lift*(1.22*d),distance=clamp((hip[1]-7-212*lift)*(1-0.24*lift),88,206);
      const theta=Math.acos(clamp((112**2+distance**2-lower**2)/(224*distance),-1,1));
      const phi=Math.asin(clamp(112*sin(theta)/lower,-1,1));
      const R=turn(theta,0,leg),S=turn(-phi,0,leg);
      const knee=vec.add(hip,vec.app(R,[4*d,-112,0]));
      const foot=vec.add(knee,vec.app(S,[3*d,-94,0]));
      feet.push(P.proj(foot));
      entries.push({M:H.rails[i][0],place:{at:hip,R}},{M:H.rails[i][1],place:{at:knee,R:S}});
      if(free<1)draw(c,P,support(),{at:[d*(84+385*free),210,25],turn:[0,i?0:PI,0]},L);
      const q=P.proj(pivot);
      if(q)shower(c,q,gold,134,t-1.85-i*0.67);
    }
    model.shadow(c,P,entries,null,L,{from:[-280,1020,-263],size:65,rays:3,a:0.44});
    model.paint(entries.flatMap(e=>model.faces(c,P,e.M,e.place,L,{look:H.look})));
    return {feet,hub:P.proj(hub),top:P.proj(vec.add(hub,vec.app(B,[0,209,0])))};
  }
  function vault(c,P,t,open,L) {
    // The rose lifts out of its own reflection. Two layers of tracery
    // counter-rotate before the five panes come into register.
    const angle=PI/2*(1-open),mid=[0,7+open*530,open*401];
    const w=rise(t,20,27);
    const R=turn(angle,0,0);
    const map=(a,d,z=0)=>P.proj(vec.add(mid,vec.app(R,[d*cos(a),d*sin(a),z])));
    const col=rise(t,21.5,27);
    const u=gate(t,22,27,43,48);
    for(let i=0;i<40;i++){
      const a=tau*i/40+t*0.1,rad=lerp(580,866+183*cos(i*PI),u);
      const p=map(a,507),q=map(a,rad),v=map(a+0.032,522);
      if(p&&q&&v)poly(c,[p,q,v],rgba(gems[floor(i/8)],u*0.29));
    }
    const hush=gate(t,30,33.6,40.9,42.6)+0.45*rise(t,46,49);
    windowGlass(c,P,mid,503,angle,tau*w,5,-1,0.6+0.4*col-0.76*hush);
    for(const d of sides){
      for(let j=0;j<30;j++){
        const a=tau*j/30+d*tau*(1-w),r=518+24*(d+1);
        const edge=each(5,i=>map(a+tau*i/120,r));
        if(edge.every(Boolean)){
          line(c,edge,'#180e31',11);
          line(c,edge,j%3===0?ice:gold,4);
          const q=map(a+PI/30,r+19);
          if(q)poly(c,[edge[0],q,edge[4]],j%2?gold:'#926342',ink,2);
        }
      }
    }
    const lit=[];
    for(let i=0;i<5;i++){
      const a=PI/2+tau*i/5+tau*w;
      const pos=vec.add(mid,vec.app(R,[355*cos(a),355*sin(a),-25]));
      const p=P.proj(pos);
      lit.push(p);
      if(!p)continue;
      const scale=58*P.f/p[2];
      draw(c,P,jewels()[i],{at:pos,turn:[angle+0.31,t*1.7,i*0.7],scale:0.62},L);
      glow(c,p[0],p[1],scale*2.2,gems[i],0.65);
      const v=gate(t,26.8+i*0.69,27.6+i*0.69,31,32.7);
      if(v)gleam(c,p[0],p[1],v*scale*1.55,gems[i]);
      const prev=lit[i>0?i-1:0];
      if(i&&prev)ray(c,prev,p,gems[i],10,gate(t,26+i*0.83,26.7+i*0.83,31,33));
    }
    return lit;
  }
  function landing(c,X,Y,t) {
    const crane=gate(t,13,20.4,21.2,26.5),riseUp=rise(t,20.9,26.8);
    const open=rise(t,17.2,24),running=gate(t,26,29.4,44,48);
    const close=gate(t,0,2.1,3.5,6.3);
    const orbit=gate(t,4,8,17,20),jump=gate(t,32.6,35.4,39.6,41);
    const quake=sin(t*13)*gate(t,40.85,41,41.1,41.9)*9;
    const angle=orbit*0.64*sin(0.6*t-1.7)+0.66*jump*sin((t-34)*1.21);
    const finishZoom=rise(t,46,49),r=774-416*close+357*open+342*running-561*crane-699*jump-264*finishZoom;
    const P=camera(r*sin(angle),lerp(247+61*cos(t*0.81)-176*jump,1523,crane),-r*cos(angle),
      [0,lerp(219+close*14+132*open+77*running-53*finishZoom,0,crane)+quake,122*crane],1030);
    const L=studio([lamp([-318,432,-245],ice,0.83,344),
      lamp([296,203,-60],rose,0.89,344),lamp([0,593,98],gold,1.45*open,341)]);
    gallery(c,X,Y,P,L,t,0,open,gate(t,10,12.8,13.5,16.2));
    const jewelsAt=vault(c,P,t,riseUp,L);
    const centre=P.proj([0,0,0]);
    if(!centre)return;
    for(let i=0;i<5;i++) {
      const a=tau*i/5+PI/2;
      const q=P.proj([534*cos(a),5,534*sin(a)]);
      if(!q)continue;
      const v=gate(t,12.4+i*0.68,13.35+i*0.68,19,21);
      if(v) {
        ray(c,q,centre,gems[i],9,v);
        cut(c,q[0],q[1],45*v,i,t);
      }
      model.spill(c,P,[320*cos(a),1,320*sin(a)],186,gems[i],0.36*open);
    }
    const cord=[];
    const spin=rise(t,30.5,33.6)*tau+rise(t,33.6,41.1)*tau;
    const bow=gate(t,30.5,32,40.8,42.2);
    if(bow) {
      for(let i=0;i<81;i++){
        const a=i*PI/80;
        const q=P.proj([-503*cos(a),298+sin(a)*278*cos(spin),sin(a)*310*sin(spin)]);
        if(q)cord.push(q);
      }
      if(sin(spin)>0)alpha(c,bow,()=>{line(c,cord,rose,15);line(c,cord,white,5);});
    }
    const {feet,hub,top}=mechanics(c,P,L,t);
    if(!hub||!top)return;
    if(bow&&sin(spin)<=0)alpha(c,bow,()=>{line(c,cord,rose,15);line(c,cord,white,5);});
    for(const d of sides) {
      const p=P.proj([d*503,298,0]);
      if(p)gleam(c,p[0],p[1],bow*56,rose);
    }
    for(let i=0;i<5;i++) {
      const q=jewelsAt[i];
      if(!q)continue;
      const v=gate(t,12.4+i*0.67,13.32+i*0.67,18.3,20.5);
      if(v) {
        const h=mix(q,top,v);
        ray(c,q,h,gems[i],6,v);
        gleam(c,...h,32*v,gems[i]);
      }
      const fire=gate(t,32+i*0.32,33.4+i*0.32,39.8,41.4);
      if(fire) {
        const aim=mix(q,hub,fire);
        ray(c,q,aim,gems[i],6+5*fire,fire);
        glow(c,aim[0],aim[1],117,gems[i],fire*0.44);
      }
    }
    // The airborne split draws a fan of ribbons from the two ankle pins.
    if(jump)for(let i=0;i<5;i++){
      const d=i%2?1:-1,p=feet[i%2];
      if(!p)continue;
      silk(c,c,f=>[p[0]+d*(f*(372+i*74)+f*93*sin(f*8+t*2.6)),p[1]+f*(211-103*i)+f*80*cos(9*f+t*3),1],
        jump*19,t+0.55*i,gems[i],60);
    }
    for(const p of feet)if(p)shower(c,p.slice(0,2),gold,376,t-40.9,76);
    // The key's visor reappears across the whole window on contact.
    const finish=gate(t,40.85,42.3,46.5,49.1);
    if(finish) {
      const pair=[[-397,-252],[0,180],[397,-252]];
      for(let j=0;j<5;j++){
        const v=gate(t,40.9+j*0.28,41.8+j*0.28,46.5,48.8);
        for(const d of sides) {
          const q=[d*397,-252-j*22],y=[0,180-j*22];
          ray(c,q,mix(q,y,v),gems[j],12,v);
          if(j===4)gleam(c,...q,52*v,ice);
        }
      }
      for(const p of pair)shower(c,p,ice,385,t-42.27);
    }
    if(t>45){
      const down=gate(t,45,46.4,51.6,53);
      alpha(c,down,()=>consoleRow(c,t-46,-min(0.68*Y,500)-(1-down)*219,true));
      for(let i=0;i<290;i++){
        const f=phase(t,45+noise(i)*3,51+noise(i+71)*4);
        if(f<=0||f>=1)continue;
        pose(c,X*(2*noise(i+368)-1)+66*sin(t+i),Y*(2*f-1),1,t+i);
        box(c,-6,-4,13,9*sin(t*4+i),i%2?team[i%5]:gold);
        c.restore();
      }
    }
  }
  async function land({robot}) {
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,shoot,vector}=theatre();
    const body=vector(root.SentaiRobot.render(3),-200,-300,400,560);
    const home=[(m.e+200*m.a)/k-X,(m.f+300*m.d)/k-Y];
    await shoot(54000,(b,_front,t)=>{
      const enter=rise(t,0,1.45),leave=rise(t,51,54),v=enter*(1-leave);
      const handoff=gate(t,0.55,1.6,51,52.7);
      const q=mix(home,[0,0],v);
      place(body,...q,lerp(m.a/k,1.82,v),0,(1-handoff)*gate(t,0,0.31,53.7,54));
      alpha(b,v,()=>landing(b,X,Y,t));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:62000,wake:false,easing:'linear',route,trail,land};
  themes['goggle-v']={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
