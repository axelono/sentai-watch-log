// Gingaman · The Forest Remembers
(function(root){
  'use strict';
  const {themes,lerp}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    frac,bolt,space,model:M}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,max,min,floor,hypot,atan2}=Math;
  const dark='#051526',sea='#42e5d9',gold='#ffcf72',pearl='#fffee3',rust='#ee5341';
  const five=[0,1,2,3,4],sides=[-1,1],col=['#ff6645','#66ff99','#51baff','#ffdb52','#ff8dcc'];
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function wash(c,X,Y,a,color=dark){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);box(c,-X,-Y,2*X,2*Y,color);c.restore();
  }
  function leaf(c,x,y,s,a,color){
    pose(c,x,y,s,a);
    path(c,'M0 0Q-18 -22 0 -45Q19 -22 0 0',color);
    path(c,'M0 0L0 -41Q15 -22 0 0','#ffffff47');c.restore();
  }
  function motes(c,X,Y,t,water=false){
    for(let i=0;i<111;i++){
      const x=X*(noise(i)*2-1)+34*sin(i+t),y=Y*(1-2*frac(noise(i+44)+t*(0.035+noise(i)*0.09)));
      const r=1+noise(i+8)*5;
      if(water){
        ring(c,x,y,r*1.7,'#acefff69',1.6);disc(c,x-r/2,y-r,r/3,pearl);
      }else if(i%5===0)leaf(c,x,y,r/13,t+i,i%2?gold:sea);
      else{
        glow(c,x,y,6*r,gold,0.34+0.29*sin(t*3+i));disc(c,x,y,r/2,pearl);
      }
    }
  }
  function burst(c,x,y,u,color,size=510){
    if(u<=0||u>=1)return;
    c.save();c.globalAlpha*=1-u*u;
    for(let i=0;i<73;i++){
      const r=size*(0.3+noise(i))*u*(2-u),p=polar(x,y,i*2.4,r);
      leaf(c,p[0],p[1]+u*u*140,0.27+noise(i+7),i+9*u,i%4?color:pearl);
    }
    ring(c,x,y,u*size,color,12*(1-u));c.restore();
  }
  function mask(c,i,x,y,s,t,a=0){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const hue=col[i],open=0.87+0.13*sin(t*3+i);
    glow(c,0,0,183,hue,0.74);
    for(const d of sides){
      c.save();c.scale(d,1);
      if(i===0||i===1){
        for(let j=0;j<(i?9:7);j++){
          pose(c,0,0,1,0.47*j-0.28);
          const len=(i?155:122)+13*sin(j+t*4);
          poly(c,[[3,-41],[27,-len],[51,-75],[39,-31]],j%2?hue:dark,gold,3);
          c.restore();
        }
      }
      if(i===1){
        pose(c,44,-23,1,0.5*sin(t*4));
        for(let j=0;j<6;j++)poly(c,[[0,0],[174-j*13,-111+j*31],[88,14+j*6],[0,33]],j%2?hue:dark,pearl,2);
        c.restore();
      }
      if(i===3||i===4)path(c,'M19 -42L85 -116L64 -11Z',dark,hue,7);
      if(i===2)disc(c,62,-9,32,gold);
      path(c,'M0 -77L40 -67L72 -28L49 35L0 65Z',dark,hue,5);
      path(c,'M0 -76L39 -65L72 -28L28 -41L0 -12Z',hue);
      path(c,'M64 -20L50 27L12 51L39 9Z',hue);
      for(let k=0;k<3;k++)line(c,[[38+k*5,13-k*13],[61,10-k*13]],dark,4);
      pose(c,27,-14,1,-0.42);c.scale(1,0.58+open);
      path(c,'M-17 0Q-3 -11 21 0Q-7 12 -17 0',pearl);c.restore();
      glow(c,29,-13,32,hue);
      c.restore();
    }
    if(i===1)path(c,'M-18 -4L0 -14L18 -4L0 56Z',gold);
    else{
      pose(c,0,28,i===2?1.49:i===3?0.78:1);
      path(c,'M-24 -13L0 -29L24 -13L29 14L0 27L-29 14Z',hue);
      path(c,'M-13 -12H13L0 0Z',dark);
      path(c,'M-18 6L0 10L18 6L14 24L0 32L-14 24Z',dark);
      path(c,'M-19 5L-9 9L-15 24ZM19 5L9 9L15 24Z',pearl);c.restore();
    }
    c.restore();
  }
  function chain(c,p,q,t,bow=0){
    const n=max(1,floor(hypot(q[0]-p[0],q[1]-p[1])/31));
    for(let i=0;i<=n;i++){
      const u=i/n,[x,y]=mix(p,q,u);
      pose(c,x,y,1,atan2(q[1]-p[1],q[0]-p[0]));
      c.translate(0,bow*sin(u*PI));
      c.scale(1,0.66+0.34*cos(i*PI+t*4));
      for(const [clr,w] of [[dark,15],['#965068',9],[rust,3]]){
        c.beginPath();c.ellipse(0,0,23,11,0,0,tau);c.lineWidth=w;c.strokeStyle=clr;c.stroke();
      }
      c.restore();
    }
  }
  function anchor(c,x,y,s,a){
    pose(c,x,y,s,a);
    ring(c,0,-173,31,dark,25);ring(c,0,-173,31,rust,5);
    path(c,'M-14 -145H14V-101H80V-79H14V96Q74 89 98 32L68 43L127 -40L146 61L123 41Q95 122 0 154Q-95 122 -123 41L-146 61L-127 -40L-68 43L-98 32Q-74 89 -14 96V-79H-80V-101H-14Z',dark,rust,7);
    path(c,'M0 -143L12 91L0 142L-12 91Z','#963657');
    path(c,'M-39 37L0 12L39 37L0 64Z',rust,gold,4);
    glow(c,0,37,65,rust);disc(c,0,37,11,pearl);c.restore();
  }
  function collar(sc){
    const g=sc.vector(root.SentaiRobot.render([19],{cradle:false}),-46,-19,92,38);
    g.firstElementChild.setAttribute('viewBox','154 93 92 38');
    g.firstElementChild.setAttribute('overflow','hidden');
    return (...args)=>sc.place(g,...args);
  }

  const {join,lathe,tube,move,plate,mats,draw}=M;
  const lazy=f=>{let value;return ()=>value??=f();};
  const L=M.lamps({amb:0.51,sky:'#fff1ad',ground:'#568985',rim:'#fff6cc',
    sun:{dir:[-0.63,0.76,-0.32],col:'#fff0cf',power:1.05}});
  const cam=(eye,at,f=790)=>space.aim(eye,at,0,{f,near:18});
  const moss='#93d550',bark='#56312e',bronze='#98562b',night='#12132b';
  function alpha(c,a,f){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);f();c.restore();
  }
  function oval(c,x,y,w,h,fill,a=0,edge=null,l=1){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke();}
  }
  function halo(c,x,y,r,hue,t){
    glow(c,x,y,r*2,hue,0.5);disc(c,x,y,r*0.1,pearl);
    pose(c,x,y,1,t);
    for(const d of sides)poly(c,[[0,-r*d],[r*0.062,0],[r*d*0.76,0],[0,r*0.075]],pearl);
    c.restore();
  }
  function fly(c,x,y,t,s=1){
    pose(c,x,y,s,0.28*sin(t*8));glow(c,0,4,115,gold,0.58);
    for(const d of sides)oval(c,d*12,-8,17,6,'#fffed49f',d*(0.4+0.76*sin(t*28)),pearl);
    oval(c,0,-4,6,12,dark);disc(c,0,6,7,pearl);glow(c,0,7,38,gold);c.restore();
  }
  // Individual blades use the same hilt proportions at every scale.
  // The centre of rotation is the guard, with the tip towards +Y.
  function sword(c,i,x,y,s,a,old=false){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const tint=old?'#a5794a':col[i],rim=old?'#48383a':dark;
    const w=[21,13,28,16,19][i];
    if(!old)glow(c,0,71,137,tint,0.33);
    poly(c,[[-w,2],[-w*0.79,149],[0,201],[w*0.8,149],[w,2]],old?'#83735e':pearl,rim,3);
    poly(c,[[0,4],[w,4],[w*0.79,148],[0,200]],old?'#524f4b':'#41728e');
    poly(c,[[0,161],[-6,33],[0,12],[6,33]],tint);
    if(s>0.21){
      for(let j=0;j<5;j++){
        const h=38+j*16;
        line(c,[[-6,h],[0,h+6],[6,h]],old?'#493838':pearl,2);
        if(old)disc(c,9*sin(j*21),h+18,4+j,bronze);
      }
    }
    box(c,-8,-76,16,78,rim);
    for(let j=0;j<6;j++)line(c,[[-8,-62+j*9],[8,-67+j*9]],tint,4);
    for(const d of sides){
      const h=[-17,21,0,-28,13][i];
      poly(c,[[0,-13],[d*39,-9],[d*61,h],[d*49,h+18],[d*29,6],[0,13]],old?bronze:gold,rim,3);
      line(c,[[0,0],[d*35,-2],[d*53,h+6]],old?bark:pearl,3);
    }
    disc(c,0,-77,11,gold);disc(c,0,0,17,rim);disc(c,0,0,12,tint);
    if(!old)disc(c,-4,-4,4,pearl);
    c.restore();
  }
  // The clusters are painted once. The camera, not a scrolling backdrop,
  // separates their layers from the cliffs, roots and sword clearings.
  const crowns=[['#062731','#135348','#348b4d','#95c959'],['#073a42','#187557','#64a64e','#e0ea7a'],
    ['#134857','#408777','#6eb788','#e2f58f']].map(colors=>lazy(()=>M.texture(514,312,c=>{
      for(let j=0;j<103;j++){
        const x=62+391*noise(j+90),y=66+127*noise(j+11)+0.0011*(x-245)**2;
        oval(c,x,y,37+21*noise(j),38,colors[0]);
      }
      for(let j=0;j<760;j++){
        const x=47+418*noise(j+147),y=40+154*noise(j+491)+0.001*(x-247)**2;
        const k=floor(3.8*noise(j+77)*(1.3-y/294));
        leaf(c,x,y,0.21+0.46*noise(j+31),1.17*sin(j),colors[min(3,k)]);
      }
    })));
  function crown(c,x,y,s,i=0){
    c.drawImage(crowns[i](),x-257*s,y-156*s,514*s,312*s);
  }
  function fern(c,x,y,s,t){
    pose(c,x,y,s);
    for(let j=-4;j<=4;j++){
      pose(c,0,0,1,j*0.34+0.085*sin(j+t*1.6));
      const h=87+23*cos(j*4);
      line(c,[[0,0],[0,-h]],moss,2);
      for(let n=0;n<7;n++)for(const d of sides)
        leaf(c,0,-h*n/7,(9-n)/11,d*(1.34-n*0.13),n<4?'#14784b':moss);
      c.restore();
    }
    c.restore();
  }
  function falls(c,x,y,w,h,t){
    box(c,x,y,w,h,fade(c,x,y,x+w,y,'#407984','#acebe0','#397088','#95c8ba'));
    for(let j=0;j<48;j++){
      const u=frac(noise(j)+t*(0.36+0.4*noise(j+240))),a=x+w*noise(j+41);
      line(c,[[a,y+h*u*u],[a+4*sin(j),y+h*min(1,u*u+0.21)]],j%3?'#effffeb5':'#78eff6',w/29);
      const q=frac(t*0.8+noise(j+117));
      disc(c,a+w*q*sin(j),y+h-w*0.5*q,3+w*0.32*q,'#d6ffff25');
    }
  }
  function sky(c,X,Y,t,h,dusk=0){
    box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,'#264e75','#92d8c3','#ffda98','#25666f'));
    glow(c,169,h-316,474,gold,0.82);disc(c,169,h-316,59,pearl);
    for(let j=0;j<4;j++){
      const pts=seq(113,k=>{
        const x=X*(k/56-1),u=x*0.005+j*14;
        return [x,h-281+j*113+91*sin(u)+49*sin(2.7*u)+36*noise(j*99+k)];
      });
      poly(c,[...pts,[X,Y],[-X,Y]],['#7da69f','#497f7c','#215a5b','#093c41'][j]);
    }
    wash(c,X,Y,dusk*0.64,'#281235');
  }
  function rays(c,X,Y,t){
    for(let j=0;j<11;j++){
      const x=(noise(j)*2-1)*X+43*sin(j+t*0.45),w=11+84*noise(j+39);
      poly(c,[[x,-Y],[x+w,-Y],[x-Y*0.7+w*3,Y],[x-Y*0.7,Y]],fade(c,0,-Y,0,Y,'#fff9b832','#ffec9801'));
    }
  }
  function grove(c,X,Y,t,z,end=false){
    const eye=[126*sin(z/462),112+39*sin(z/344)+214*rise(z,1471,3673),z];
    const P=cam(eye,[107*sin(z/595),118+248*rise(z,1100,3641),z+1151],724);
    sky(c,X,Y,t,26);
    const h=P.horizon;
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,'#86c994','#325741','#061c2f'));
    for(let j=26;j>=0;j--){
      const depth=j*217+137;
      if(depth<z+24||depth>z+3219)continue;
      const fog=rise(depth-z,42,193)*(1-rise(depth-z,1633,3219));
      alpha(c,fog,()=>{
        for(const d of sides){
          const off=j*41+d*12;
          const pos=(v,h=0)=>P.proj([d*v,h,depth]);
          const p=pos(519+noise(off)*624);
          if(!p)continue;
          const [x,y,r]=p,s=724/r;
          if(abs(x)<X+342*s){
            pose(c,x,y,s);
            const w=99+92*noise(off+2);
            box(c,-w,-2721,2*w,2721,fade(c,-w,0,w,0,'#072b31','#4e4b37','#815d3e','#164136'));
            for(let k=-4;k<=4;k++){
              const u=k*w/5;
              line(c,seq(19,i=>[u+13*sin(i+k),-114*i]),k%2?'#251d2b77':'#e6b96843',11);
            }
            for(let k=0;k<3;k++){
              const h=349+k*212;
              const x1=-d*(253+177*noise(k+off));
              line(c,[[0,-h],[x1*0.58,-h-47],[x1,-h-213]],'#24332a',52);
              crown(c,x1,-h-242,1.75,(j+k)%3);
              line(c,seq(26,i=>[x1+59+sin(i/4+t)*17,-h-144+i*19]),'#154631',8);
            }
            for(let k=-1;k<=1;k++)line(c,[[k*w,-189],[k*w*1.6,-24],[k*447,13]],'#243b30',56);
            crown(c,0,-36,1.15,j%2);c.restore();
          }
          for(let k=0;k<5;k++){
            const a=pos(183+496*noise(off+k*71));
            if(!a||abs(a[0])>X+364)continue;
            const scale=724/a[2];
            const size=(0.47+0.66*noise(off+k+631))*scale;
            sword(c,(j+k)%5,a[0],a[1]-size*146,size,0.52*sin(k*7+off),true);
            oval(c,a[0],a[1],97*scale,19*scale,'#071b2a88');
            if(k===0&&scale>0.35)fern(c,a[0],a[1],scale,t);
          }
        }
      });
    }
    if(!end)rays(c,X,Y,t);
  }


  // The key's two paths, expressed relative to the foot of each fork.
  const forks=[[[0,0],[14,-27],[30,-48],[40,-68],[40,-92]],
    [[26,-42],[44,-46],[56,-62]],[[34,-64],[48,-72],[50,-88]],[[38,-78],[24,-98]]];
  function horn(c,x,y,d,s,a=0,wood=false){
    if(s<=0)return;
    pose(c,x,y,s,a);c.scale(d,1);c.lineCap='round';
    for(const pts of forks){
      line(c,pts,wood?'#182e28':'#672e18',12);
      line(c,pts,wood?'#644933':bronze,9);
      line(c,pts,wood?'#797246':gold,6);
      line(c,pts.map(([u,v])=>[u-1,v-2]),wood?'#91ac46':pearl,1.7);
    }
    c.restore();
  }
  function seed(c,x,y,s,a=0){
    pose(c,x,y,s,a);
    glow(c,0,0,83,gold,0.68);
    path(c,'M0 -32Q20 -4 0 32Q-20 -4 0 -32Z',gold,bronze,2);
    path(c,'M0 -32Q20 -4 0 32Z',pearl);
    line(c,[[0,-27],[0,28]],bronze,2);c.restore();
  }
  function badge(sc){
    const g=sc.vector(root.SentaiKeys.renderKey('gingaman','after'),-120,-126,240,545);
    const detail=g.querySelector('[id$="-emblem"]');
    return (x,y,s,a,opacity,finish,stone=0)=>{
      sc.place(g,x,y,s,a,opacity);
      if(detail)detail.setAttribute('opacity',finish);
      g.style.filter=stone?'grayscale('+stone+')':'';
    };
  }
  const tree=lazy(()=>{
    const oak=mats.matte('#704431'),lichen=mats.matte('#386135');
    const chunks=[lathe([[232,-42],[195,33],[101,194],[84,356],[32,483],[0,498]],13,oak)];
    for(let i=0;i<15;i++){
      const a=i*2.4;
      const spline=seq(13,j=>{
        const u=j/12,r=99+666*u*u;
        return [cos(a+0.24*sin(4*u))*r,339*(1-u)**4+45*sin(u*7+i),sin(a+0.2*sin(u*4))*r];
      });
      chunks.push(tube(spline,u=>62-52*u,7,i%4?oak:lichen));
    }
    for(let i=0;i<13;i++){
      const a=i*2.4;
      chunks.push(tube(seq(9,j=>[cos(a+0.09*j)*(114-j*5),33+j*48,sin(a+0.09*j)*(114-j*5)]),u=>31-14*u,5,oak));
    }
    return join(...chunks);
  });
  function lake(c,X,Y,t,h,stone=0){
    sky(c,X,Y,t,h,stone);
    for(const d of sides){
      for(let i=0;i<10;i++){
        const x=d*(387+i*212);
        const y=h-137-119*sin(i*5+d);
        crown(c,x,y,0.93+0.42*noise(i+17*d),i%3);
        box(c,x-73,y+22,143,h-y,fade(c,x-73,y,x+71,y,'#093745','#46746a','#1c4b43'));
        if(i%3!==1)falls(c,x-56,y+21,109,h-y-14,t);
        crown(c,x,y+18,0.58,1);
      }
    }
    box(c,-X,h-426,2*X,426,fade(c,0,h-426,0,h,'#0c596500','#4aaba849','#a4e4cf8c'));
    for(let j=0;j<9;j++){
      const x=542*sin(t*0.16+j*3.6);
      oval(c,x,h-12-j*15,463,21,'#c8f8e717');
    }
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,'#48b8aa','#0c6072','#061830'));
    for(let j=0;j<188;j++){
      const q=noise(j),x=X*(noise(j+331)*2-1)+27*sin(t*1.3+j),y=h+(Y-h)*q*q;
      line(c,[[x,y],[x+14+q*64,y+2*sin(t+j)]],j%4?'#adffe875':'#efffcdac',1+3*q);
    }
  }
  function shrine(c,X,Y,t,q,stone=0){
    const P=cam([722*cos(0.31*t)*(1-q),199+211*q,-1581+122*q],[0,354,0]);
    lake(c,X,Y,t,138,stone);
    draw(c,P,tree(),{},L);
    for(const d of sides)for(let j=0;j<6;j++){
      const p=P.proj([d*(132+j*119),28+31*sin(j),-83+j*32]);
      if(p)crown(c,p[0],p[1],0.47,j%2);
    }
    const v=P.proj([0,417,-77]);
    return v.slice(0,2);
  }
  // Painted guardian faces from the key's previous treatment, on separate
  // articulated bodies. Paws plant on alternate diagonals. Wings fold in two.
  function beast(c,i,x,y,s,t,d=1,motion=1,tilt=0){
    if(s<=0)return;
    pose(c,x,y,s,tilt);c.scale(d,1);
    const hue=col[i],fur=fade(c,0,-64,0,71,hue,'#204060',night);
    const beat=t*8.8,step=motion*sin(beat);
    glow(c,0,0,198,hue,0.47);
    if(i===1){
      for(const side of sides){
        pose(c,0,0,1,0.45*step*side);c.scale(side,1);
        poly(c,[[0,14],[86,-76],[133,-81],[111,6],[37,66]],fur,gold,4);
        pose(c,104,-39,1,step*0.51);
        for(let j=0;j<9;j++){
          const u=147-j*12;
          poly(c,[[-18,0],[u,-89+j*19],[u-31,-54+j*18],[0,83]],j%2?hue:'#237673',dark,3);
          line(c,[[0,25],[u-18,-70+j*19]],pearl,2);
        }
        c.restore();c.restore();
      }
      mask(c,1,0,-7,0.52,t);
    }else{
      const ape=i===2;
      if(!ape){
        const tail=seq(25,j=>[-77-j*5,14+34*sin(j/4+t*4)-2.6*j]);
        line(c,tail,dark,17);line(c,tail,hue,9);
        oval(c,...tail[24],i===3?38:17,12,hue,0.23);
      }
      for(let j=0;j<4;j++){
        const front=j%2,near=j>=2;
        if(j===2){
          oval(c,-13,0,117,ape?78:52,fur,-0.12,dark,5);
          for(let k=0;k<5;k++)path(c,'M'+(-84+23*k)+' -37l31 -9l-4 33l-27 19Z',k%2?hue:night,gold,2);
          if(ape)oval(c,54,-37,87,92,fur,-0.33,gold,4);
        }
        const a=beat+PI*(front+Number(near));
        const dx=motion*sin(a),dy=motion*max(0,cos(a));
        const rootX=front?64:-85;
        const paw=[rootX+61*dx+(front&&ape?84:0),94-51*dy];
        const joint=[rootX+29*dx+(front?29:-38),42-22*dy];
        const limb=[[rootX,0],joint,paw];
        const w=ape&&front?49:25;
        c.lineCap='round';line(c,limb,dark,w+9);line(c,limb,near?hue:'#255469',w);
        oval(c,...joint,w*0.64,w*0.63,night,0,gold,3);
        oval(c,...paw,w*0.93,w*0.47,fur,0,hue,3);
        for(let k=0;k<3;k++)line(c,[[paw[0]+k*7,paw[1]+5],[paw[0]+7+k*7,paw[1]+14]],pearl,4);
      }
      mask(c,i,92,-38+7*step,i===0?0.74:0.79,t,0.09*step);
    }
    c.restore();
  }
  function magic(c,i,x,y,t,r){
    if(i===3){
      for(const d of sides)bolt(c,x,y,x+d*r,y-r*0.49,floor(t*11),0.87,col[i]);
    }else for(let j=0;j<26;j++){
      const u=frac(t*0.93+noise(j)),a=j*2.4+3*u;
      const p=polar(x,y-u*r,a,r*0.48*u);
      if(i===4)leaf(c,...p,0.72,a,col[i]);
      else if(i===2)ring(c,...p,12*(1-u),pearl,2);
      else if(i===1)line(c,[p,polar(x,y-u*r,a+0.49,r*0.48*u)],pearl,3);
      else glow(c,...p,44*(1-u),j%2?rust:gold,0.9);
    }
  }
  function fiveSwords(b,X,Y,t){
    const up=rise(t,25,35),reflect=gate(t,31,38,43,46),awake=rise(t,47,53);
    for(const i of five){
      const j=[0,-2,-1,1,2][i],x=j*175;
      const v=rise(t,24+i,31+i);
      const y=lerp(194-23*abs(j),48-27*abs(j),up)+11*sin(t*2+i);
      alpha(b,reflect,()=>{
        pose(b,x,220);b.scale(1,-1.3);
        beast(b,i,0,-72,0.67,t*0.46,j>0?-1:1,0.25);b.restore();
        for(let n=0;n<9;n++)line(b,[[x-72+11*sin(t*5+n),271+n*12],[x+74,271+n*12]],'#62c6c89f',4);
      });
      if(v)magic(b,i,x,y,t,118*v);
      sword(b,i,x,y,0.69+0.21*v,0.05*sin(t*2+i),v<0.11);
      alpha(b,awake,()=>beast(b,i,x,151-36*abs(j),0.54,t*0.7,j>0?-1:1,0.28));
    }
  }
  async function charge({rotor}){
    const sc=theatre(),{X,Y,k,shoot}=sc,show=badge(sc),r=rotor.getBoundingClientRect();
    await shoot(76000,(b,c,t)=>{
      const arrive=rise(t,16,22),gather=rise(t,54,65),turn=rise(t,67,70)*1.42;
      b.globalAlpha=rise(t,0,2);
      if(t<22){
        grove(b,X,Y,t,3924*phase(t,0,22));
        fly(b,211*sin(t*0.81),78*sin(t*1.28)-63,t,0.98);
      }
      let point=[0,-91];
      if(t>16)alpha(b,arrive,()=>{
        point=shrine(b,X,Y,t,rise(t,22,29));
        wash(b,X,Y,0.41*gate(t,34,39,53,57));
        alpha(b,gate(t,21,24,53,58),()=>fiveSwords(b,X,Y,t));
        const eyes=gate(t,43,46,48,51);
        alpha(b,eyes,()=>{
          for(const i of five)for(const d of sides){
            const x=[0,-344,-174,177,344][i]+d*29,y=86+22*cos(i);
            glow(b,x,y,63,col[i]);oval(b,x,y,19,6,pearl,-d*0.24);
          }
        });
        rays(b,X,Y,t);
      });
      const pos=mix(point,[-127,49],gather),v=lerp(3.08,1.16,gather);
      const intro=rise(t,0,3),slot=rise(t,63,67);
      const x=-127+389*sin(turn),y=234-389*cos(turn)-52*(1-slot);
      show(lerp((r.left+r.width*0.5)/k-X,x,intro),lerp((r.top+r.height*0.23)/k-Y,y,intro),
        lerp(r.width/240/k,1.16,intro),turn,1-rise(t,0.4,2.5)+rise(t,54,60),rise(t,64,65));
      if(t>16)alpha(c,arrive*(1-rise(t,64,65)),()=>{
        for(const d of sides){
          const hx=lerp(point[0]+d*63,x+d*7,gather),hy=lerp(point[1],y+49,gather);
          horn(c,hx,hy,d,v,0,true);
          alpha(c,rise(t,49,56),()=>horn(c,hx,hy,d,v));
          burst(c,hx,hy-101,phase(t,52,55),moss,218);
        }
        seed(c,lerp(pos[0],x,gather),lerp(pos[1]-158,y-40,gather),v,0);
      });
      if(t>57)alpha(b,rise(t,57,61),()=>{
        oval(b,-127,234,109,43,dark,0,gold,7);
        oval(b,-127,234,71,18,bronze);
      });
      motes(c,X,Y,t);
      wash(c,X,Y,gate(t,72,76,77,78),night);
    }).finished;
  }


  // Port and starboard halves are complete meshes, so the cut opens the
  // hull itself. Sails, deck guns and rigging move with the broken keel.
  const shipHalves=sides.map(d=>lazy(()=>{
    const timber=mats.matte('#612b38'),iron=mats.metal('#26304c'),trim=mats.metal('#d28b42');
    const sail=mats.matte('#902759'),lamp=mats.glow('#ffb854');
    const at=(mesh,x,y,z,a=0,b=0,r=0)=>move(mesh,{at:[x,y,z],turn:[a,b,r]});
    const hull=plate([[0,0],[d*189,0],[d*391,134],[d*317,114],[d*243,104],[0,104]],143,timber);
    const chunks=[hull];
    for(const z of [-74,74]){
      for(let j=0;j<3;j++)chunks.push(tube([[0,11+j*39,z],[d*(189+j*31),11+j*39,z],[d*(226+j*67),38+j*43,z]],5,5,trim));
      for(let j=0;j<6;j++){
        const x=d*(23+42*j);
        chunks.push(at(lathe([[16,0],[17,18],[13,41],[17,42],[17,51]],7,iron),x,65,z,Math.sign(z)*PI/2));
        chunks.push(at(M.block(14,12,4,lamp),x,24,z*1.025));
      }
    }
    for(const j of [0,1]){
      const x=d*(85+164*j),h=391-107*j;
      chunks.push(tube([[x,101,0],[x,h+53,0]],8,6,trim));
      for(let k=0;k<2;k++){
        const y=h-104*k+19,w=75-11*j;
        chunks.push(tube([[x-w-9,y,0],[x+w+9,y,0]],6,5,iron));
        chunks.push(at(plate([[-w,0],[w,0],[w-9,-93],[31,-79],[12,-96],[-39,-79],[-w+7,-95]],8,sail),x,y,-9));
        for(const e of sides){
          chunks.push(tube([[x+e*w,y,0],[x+e*83,104,68]],2,4,iron));
          chunks.push(tube([[x-e*28,y-69,-15],[x+e*28,y-24,-15]],4,4,trim));
        }
        chunks.push(at(lathe([[8,0],[18,9],[19,22],[10,33]],8,mats.paint('#fae6ae')),x,y-58,-19));
        for(const e of sides)chunks.push(at(M.block(7,9,7,iron),x+e*8,y-39,-35));
      }
      chunks.push(at(plate([[0,0],[d*84,-12],[d*54,-22],[d*87,-38],[0,-32]],4,iron),x,h+53,0));
    }
    return join(...chunks);
  }));
  function ship(c,x,y,s,t,split=0){
    if(s<=0)return;
    pose(c,x,y,s,0.045*sin(t*1.2));
    const P=cam([397*sin(t*0.52),113+153*cos(t*0.29),-969],[0,121,0],894);
    for(const d of sides)draw(c,P,shipHalves[d<0?0:1](),{
      at:[d*562*split,-731*split*split,0],turn:[0,d*split,0.63*d*split]},L);
    if(!split)glow(c,0,116,194,rust,0.47);
    c.restore();
  }
  function impact(c,x,y,u,r){
    if(u<=0||u>=1)return;
    alpha(c,1-u,()=>{
      for(let j=0;j<88;j++){
        const a=j*2.4,p=polar(x,y+u*u*211,a,r*Math.sqrt(u)*noise(j));
        disc(c,...p,(0.012+noise(j+77)*0.121)*r*(1-u),j%3?rust:gold);
        line(c,[p,polar(...p,a,r*0.09)],pearl,4);
      }
      glow(c,x,y,r*0.71,gold);
    });
  }
  function debris(c,x,y,u){
    if(!u||u===1)return;
    alpha(c,1-u*u,()=>{
      for(let j=0;j<86;j++){
        const d=j%2?1:-1;
        pose(c,x+d*771*u*noise(j+36),y-4*u*(1-u)*noise(j)*534+147*u,0.31+noise(j+111),u*13+j);
        poly(c,[[-18,14],[-9,-11],[6,-22],[19,6],[9,14]],j%3?'#604337':'#818786',night,2);
        line(c,[[-18,14],[-9,-11],[6,-22]],gold,2);c.restore();
      }
    });
  }
  function battle(c,X,Y,t){
    const plunge=rise(t,8,13),tug=rise(t,30,36),release=rise(t,43,47);
    const shake=gate(t,12.8,13,13.1,14.5)+gate(t,35.8,36,36.1,37.6);
    pose(c,17*shake*sin(t*33),16*shake*cos(t*44),1+0.049*shake);
    lake(c,X,Y,t,245,0.81);
    // Two moving treelines below the ship. The first impact leaves a
    // visible channel for the anchor to plough across the canopy.
    const wind=gate(t,13,17,25,30);
    const gash=rise(t,12.8,14);
    for(let i=0;i<20;i++){
      const x=(i-10)*165+169*sin(t*0.77)*wind;
      const hit=1-rise(abs(x-204+458*rise(t,13,17)),50,317);
      crown(c,x,344+52*sin(i+t*0.4)+233*gash*hit,0.94+0.19*sin(i),i%2);
    }
    wash(c,X,Y,0.22,night);
    const sx=127*sin(t*0.36)+116*tug-207*release;
    const sy=lerp(-Y-343,-151,rise(t,0,7))+34*sin(t*0.67)+224*tug-209*release;
    const zoom=0.86+0.15*cos(t*0.7)+0.67*gate(t,2,5,6,10);
    ship(c,sx,sy,zoom,t);
    if(t<31){
      for(let j=0;j<4;j++){
        const u=rise(t,10+2.3*j,18+2.3*j);
        const x=lerp(-X-225,241-141*j,u),y=51+76*sin(j+t);
        const hit=rise(t,19+j*2.5,20+j*2.5);
        ship(c,x,y,0.28*(1-hit),t+j);
        impact(c,x,y,phase(t,19+j*2.5,20.8+j*2.5),201);
      }
    }
    if(t>=6&&t<47){
      const a=[sx,sy+89],b=[lerp(204,-169,rise(t,13,17)),lerp(-Y-311,183,plunge)-82*tug];
      const bow=44*(1-tug);
      alpha(c,gate(t,6,8,43,47),()=>{
        chain(c,a,b,t,bow);
        anchor(c,b[0],b[1]+111,0.76,-0.29);
        impact(c,b[0],302,phase(t,12.9,14.5),363);
        debris(c,b[0],273,phase(t,12.93,15.76));
        burst(c,b[0],311,phase(t,13,16),moss,416);
        if(t>26){
          const g=rise(t,26,30);
          beast(c,2,lerp(-X-341,b[0]-104,g),b[1]+41-47*tug,1.28,t,1,1-g,-0.42*tug);
          magic(c,2,b[0],b[1],t,129);
        }
        if(t>34){
          const u=rise(t,34,42),p=mix(b,a,u);
          beast(c,3,p[0],p[1]-72-87*sin(u*PI),0.82,t,1,1,atan2(a[1]-b[1],a[0]-b[0]));
          for(let j=0;j<3;j++)bolt(c,...p,...b,floor(t*10)+j,0.88,gold);
          impact(c,...a,phase(t,41.5,44),337);
        }
      });
    }
    if(t>14&&t<30){
      const target=[[-X-366,-288],[241,62],[100,90],[-41,51],[-182,-19],[X+543,-179]];
      const k=max(0,min(4,floor((t-19)/2.5)+1));
      const f=k===0?phase(t,14,19):k===4?phase(t,26.5,30):phase(t,16.5+k*2.5,19+k*2.5);
      const dir=k===0||k===4?1:-1;
      const [x,base]=mix(target[k],target[k+1],rise(f,0,1));
      const y=base-241*sin(f*PI);
      for(const d of sides){
        const arc=seq(22,j=>[x+d*(62+j*9),y+47*sin(j*0.2)-j*3]);
        line(c,arc,'#9affdc8a',4);
      }
      beast(c,1,x,y,0.57+0.58*sin(f*PI),t,dir,1,0.46*cos(f*PI));
      magic(c,1,x,y,t,162);
    }
    if(t>=43&&t<58){
      const u=rise(t,43,53),q=rise(t,53,58);
      for(const d of sides){
        const x=d*(342-121*u),y=-21+543*q;
        ship(c,x,y,0.42,t);
        for(let j=0;j<3;j++){
          const pts=seq(63,k=>{
            const v=k/62*u;
            return [x+(113+34*sin(j))*sin(v*15+j),lerp(502,y-172,v)];
          });
          line(c,pts,dark,21);line(c,pts,'#297143',16);line(c,pts,moss,6);
          for(let k=2;k<62;k+=4){
            leaf(c,...pts[k],u*1.16,1.17*sin(k),moss);
            if(k%3===0)for(let m=0;m<5;m++)leaf(c,...pts[k],u*0.46,m*tau/5,col[4]);
          }
        }
      }
      const x=387*sin(8*u-2),y=151-237*abs(sin(3*PI*u));
      alpha(c,gate(t,43,44,53,55),()=>{beast(c,4,x,y,0.94,t,cos(8*u-2)>0?1:-1);magic(c,4,x,y,t,193);});
    }
    if(t>53){
      const u=rise(t,53,64);
      for(let j=0;j<118;j++){
        const d=j%2?1:-1,v=frac(t*0.67+noise(j));
        const x=d*(X*noise(j+439)+238*u),y=366-v*473*u;
        glow(c,x,y,144*(1-v),j%3?rust:gold,0.91);
        leaf(c,x,y,1.83*(1-v),0.26*sin(j+t),gold);
      }
      for(const d of sides)for(let j=0;j<4;j++){
        const v=phase(t,55+j*0.67,61+j*0.67),x=d*(109+v*(X+105)),y=204+58*sin(j*4)+18*sin(t*12);
        oval(c,x,y,33,16,dark);disc(c,x+26*d,y-15,12,dark);
        for(const a of sides)line(c,[[x+a*21,y],[x+a*24+9*sin(t*14),y+32]],dark,6);
      }
      beast(c,0,lerp(-X-416,-63,u),133,1.61,t,1,1-rise(t,61,65));
    }
    if(t>59){
      const curse=rise(t,59,66);
      const tear=[sx,sy+92];
      glow(c,...tear,311*curse,'#ac7afd');
      for(let i=0;i<19;i++){
        const end=polar(...tear,i*2.4,(X+Y)*curse*curse);
        const path=seq(14,j=>[lerp(sx,end[0],j/13)+23*sin(j+i),lerp(tear[1],end[1],j/13)]);
        line(c,path,'#461643',9*curse);line(c,path,'#edcdff',3*curse);
      }
    }
    // The same blades leave an elemental wake before the bodies take form.
    for(const i of five){
      const begin=[53,14,24,32,42][i],u=phase(t,begin,begin+3.3);
      if(u&&u<1){
        const x=lerp(-X-221,X+221,u),y=233-346*sin(PI*u);
        magic(c,i,x,y,t,155);sword(c,i,x,y,1.13,4*PI*u);
      }
    }
    c.restore();
  }
  function deep(c,X,Y,t,h){
    box(c,-X,h,2*X,Y-h,fade(c,0,h,0,Y,'#249fa1','#12517a','#051735','#02091a'));
    for(let j=0;j<19;j++){
      const x=(2*noise(j)-1)*X+51*sin(t*0.7+j);
      poly(c,[[x,h],[x+81,h],[x-342,Y],[x-559,Y]],fade(c,0,h,0,Y,'#91fcec3f','#0b234000'));
    }
    for(let j=0;j<11;j++){
      const v=frac(noise(j)+0.15*t);
      line(c,seq(83,i=>[X*(i/41-1),h+v*119+13*sin(i*0.57+t+j)+7*cos(i+t)]),'#acfffa5c',2);
    }
    motes(c,X,Y,t,true);
  }
  function drift(t){
    const q=rise(t,84,102);
    return [121*sin((t-84)*1.36)*(1-q)+108*q,-178+q*381];
  }
  function trail({duration,pieces}){
    const sc=theatre(),{X,Y,shoot}=sc,show=badge(sc),part=collar(sc);
    for(const p of pieces)p.style.visibility='hidden';
    return shoot(duration,(b,c,t)=>{
      show(0,0,1,0,0,1);part(0,0,1,0,0);
      if(t<67)battle(b,X,Y,t);
      const stone=rise(t,65,76),sink=rise(t,76,91),snap=rise(t,76,81);
      if(t>63)alpha(b,rise(t,63,67),()=>{
        const p=shrine(b,X,Y,66+min(4,t-63),0.89,stone);
        for(const d of sides)horn(b,p[0]+d*64,p[1],d,2.78,0,true);
        for(const i of five){
          const x=[0,-344,-181,170,361][i],v=rise(t,66+i,70+i);
          beast(b,i,x,143,0.55*(1-v),t*(1-v*0.03));
          sword(b,i,x,144,0.74*v,0,v>0.85);
        }
        for(let i=0;i<71;i++){
          const u=min(1,phase(t,64+noise(i)*4,72+noise(i)*5));
          leaf(b,(noise(i+221)*2-1)*X,-366+u*noise(i+116)*671,0.55+noise(i),i+u*12,moss);
        }
        if(sink){
          const h=lerp(Y+39,-Y-187,sink);
          alpha(b,0.85*sink,()=>deep(b,X,Y,t,h));
          for(let j=0;j<5;j++)line(b,seq(71,k=>[X*(k/35-1),h+27*j+17*sin(k+t*4+j)]),pearl,5);
        }
      });
      b.canvas.style.filter=stone?'grayscale('+stone*(1-sink)+')':'';
      if(t>=68&&t<=87){
        const visible=gate(t,68,71,82,87),s=1.93;
        show(0,-129,s,0,visible,1-rise(t,75,76),stone);
        alpha(c,visible*snap,()=>{
          for(const d of sides){
            horn(c,d*(12+293*snap),-48+snap*snap*487,d,s,d*2.4*snap);
            line(c,[[d*166,-183],[d*77,-117],[d*98,-54],[d*11,3]],dark,6);
          }
        });
      }
      if(t>=75){
        const [x,y]=drift(t);
        alpha(c,rise(t,75,76),()=>seed(c,x*rise(t,82,85),lerp(-195,y,rise(t,82,85)),1.92-0.94*sink,0.71*sin(t*2)));
      }
      if(t>88){
        alpha(b,rise(t,88,94),()=>deep(b,X,Y,t,-Y));
        part(-221+73*sin(t*0.61),lerp(-Y-114,122,rise(t,88,101)),1.4,0.27*sin(t),rise(t,89,93));
      }
      wash(c,X,Y,1-rise(t,0,2),night);
    },()=>{for(const p of pieces)p.style.visibility='';}).stop;
  }


  // A single continuous trajectory for each blade, from lakebed to branch
  // to the spine of one of the five great swords.
  function constellation(i,t){
    const a=-PI/2+i*tau/5+1.17*sin(PI*rise(t,53,65));
    return [257*cos(a),-17+197*sin(a)];
  }
  function ancestral(c,X,Y,t,root,scale){
    const light=gate(t,32,44,53,62);
    const [x,y]=root;
    // Grow the fine boughs behind the metal. Branch and blade positions
    // share this fan, leaving the original four forks readable on top.
    const node=(d,r,v)=>[x+d*(35+scale*(12+94*r)),y-scale*(75+45*v-47*r*r)];
    alpha(c,light,()=>{
      const aura=fade(c,0,y-436,0,y,'#82ffdc00','#51ffbb31','#ffa64400');
      for(let j=0;j<31;j++){
        const a=j*0.103-1.55;
        const tip=polar(x,y,a-PI/2,657+139*sin(t+j));
        poly(c,[[x,y],[tip[0]-18,tip[1]],[tip[0]+17,tip[1]]],aura);
      }
      for(const d of sides){
        for(let j=0;j<13;j++){
          const v=j/12;
          const r=0.12+0.84*sin(v*1.65);
          const start=[x+d*35,y],end=node(d,r,0.94-0.5*v);
          const bough=seq(29,k=>{
            const q=k/28;
            return [lerp(start[0],end[0],q*q)+d*29*sin(q*6+j)*q,
              lerp(start[1],end[1],1-(1-q)**2)+q*17*sin(q*14+j)];
          });
          line(c,bough,'#803b28',9);line(c,bough,gold,5);line(c,bough,pearl,1.7);
          glow(c,...end,84,sea,0.42);
          for(let k=11;k<28;k+=2){
            const u=bough[k];
            const p=polar(...u,-PI/2+1.21*sin(j*3+k),17+34*noise(j*44+k));
            line(c,[u,p],gold,2);leaf(c,...p,0.51+noise(k+j)*0.47,sin(t+k+j),k%3?sea:gold);
            if(k%5===1)halo(c,...p,14+8*sin(t*3+k+j),gold,t);
          }
        }
      }
    });
    for(const d of sides)horn(c,x+d*35,y,d,scale);
    for(let j=0;j<264;j++){
      const d=j%2?1:-1,i=j%5;
      const start=23+noise(j+9)*14;
      const u=rise(t,start,start+10),v=rise(t,53+noise(j)*4,61+noise(j)*3);
      if(!u||v===1)continue;
      const r=0.079+noise(j+301)*0.913;
      const branch=node(d,r,noise(j+631)*0.82);
      const a=t*0.63+j*2.4;
      const xy=mix([X*1.4*r*cos(a),Y+239-185*sin(a)],branch,u);
      const tip=constellation(i,t);
      const px=lerp(xy[0],tip[0],v)+sin(v*PI)*213*cos(a);
      const py=lerp(xy[1],tip[1],v)-sin(v*PI)*236;
      const s=lerp(0.5+0.32*sin(a),0.127+0.19*noise(j+64),u);
      const rot=lerp(PI+0.81*sin(a),PI+d*(r-0.19)*1.67+0.31*sin(j*4),u)+v*PI*2;
      if(u<0.91){
        line(c,[[px,py],[px+24*sin(a),py+214*s]],'#f8d9856e',3);
        if(j%4===0)ring(c,px,py+55,13,sea,2);
      }
      sword(c,i,px,py,s*(1-v),rot);
      if(j%4===0)halo(c,px,py,11+6*cos(a),gold,a);
    }
  }
  function spray(c,X,t,h,v){
    alpha(c,v,()=>{
      for(const d of sides){
        for(let j=0;j<121;j++){
          const u=frac(t*0.59+noise(j+82)),a=noise(j)*529;
          const x=d*(126+u*a*1.4),y=h-4*u*(1-u)*a;
          line(c,[[x,y],[x+d*21,y+21*(2*u-1)]],j%4?sea:pearl,4);
          disc(c,x,y,8*(1-u),pearl);
        }
      }
      for(let j=0;j<9;j++){
        const u=frac(t*0.34+j/9);
        oval(c,0,h+16,u*X*1.37,u*96,null,0,'#bbffff9b',4);
      }
    });
  }
  function sprout(c,x,y,t){
    const u=rise(t,3,10);
    seed(c,x,y,0.98*(1-u),lerp(0.71*sin(204),t*0.21,rise(t,0,3)));
    const v=seq(24,j=>[x-14*sin(j/7)*u,y-4*j*u]);
    line(c,v,moss,7*u+0.1);
    for(const d of sides)leaf(c,...v[22],1.63*u,0.78*d+0.1*sin(t),d<0?moss:sea);
    glow(c,x,y-84*u,144,gold,0.56);
  }
  function finale(b,c,X,Y,t,rig,look,part){
    const enter=rise(t,0,6),protect=gate(t,1,7,11,19),dock=rise(t,12,19);
    const lift=rise(t,29,43),grow=rise(t,18,32),call=gate(t,40,47,61,66);
    const drawBlade=rise(t,63,67),slash=rise(t,69,71.7),after=rise(t,73,81);
    const back=rise(t,78,87);
    const turn=sin(t*0.29)*gate(t,0,7,28,44)+0.63*gate(t,54,62,67,72);
    const close=gate(t,1,7,10,16);
    const P=cam([239*turn,196+167*protect-167*lift,-843-162*lift-221*drawBlade+276*close],[0,239,0],811);
    const stance={
      legL:[-0.72*protect,0,0.28],legR:[-0.38*protect,0,-0.26],shinL:[1.3*protect,0,0],
      armL:[-0.32*protect,0,0.32+0.18*protect+1.19*drawBlade-2.26*slash],
      foreL:[0.13,0,-0.19+0.41*drawBlade-0.91*protect],armR:[0,0,-0.41-0.83*lift+0.92*after],
      head:[0.38*protect,-0.45*drawBlade,0],root:[0,0.29*drawBlade-0.62*slash,-0.08*protect]
    };
    const J=rig.solve({},stance);
    const base=lerp(71,153,lift)-30*close;
    const screen=p=>{const q=P.proj(p);return [q[0],q[1]+base,q[2]];};
    const hand=screen(J.handL.at),neck=screen(rig.point(J,'chest',M.robotAt(200,112)));
    if(t<44){
      deep(b,X,Y,t,-Y);
      for(let i=0;i<19;i++){
        const x=(i-9)*116;
        const y=249+47*sin(i);
        oval(b,x,y+163,134,169,'#061e34');
        sword(b,i%5,x,y,0.44+noise(i+33)*0.61,0.52*sin(i*11),true);
      }
      for(let j=0;j<4;j++){
        const x=(j-1.5)*384;
        oval(b,x,516,342,242,'#072133');
        for(let k=0;k<14;k++){
          const y=277+noise(k+32)*31;
          line(b,[[x-154+21*k,y],[x-136+21*k,y-56+17*sin(k+t)]],'#144258',7);
        }
      }
      // The palm hovers directly above the leaf, even in the dolly-in.
      const bedX=lerp(108,hand[0],close),bedY=lerp(203+38*rise(t,0,2),hand[1]+157,close);
      alpha(b,gate(t,0,2,21,36),()=>{
        oval(b,bedX,bedY+31,129,52,'#174348');
        oval(b,bedX,bedY+19,97,36,'#347d76');
      });
      alpha(b,1-rise(t,21,36),()=>sprout(b,bedX,bedY,t));
    }
    alpha(b,lift,()=>{
      lake(b,X,Y,t,298,gate(t,51,61,76,82));
    });
    const spread=3.28*grow-0.7*drawBlade;
    if(lift){
      alpha(b,lift,()=>{
        wash(b,X,Y,0.54,'#062445');
        if(t>54&&t<78){
          ship(b,lerp(0,89,drawBlade),lerp(-Y-313,-119,rise(t,54,66)),0.96,t,rise(t,72,78));
        }
        for(const d of sides){
          falls(b,d*378-49,-127,93,427,t);
          crown(b,d*392,-132,0.55,1);
        }
        for(let i=0;i<142;i++){
          const x=X*(noise(i+43)*2-1),y=lerp(-Y,166,noise(i+81));
          disc(b,x,y,1.3+sin(i+t*2),pearl);
        }
      });
    }
    if(t>18&&t<87)alpha(b,1-back,()=>{
      ancestral(b,X,Y,t,neck,spread);
      burst(b,neck[0],neck[1],phase(t,19,21),gold,248);
    });
    alpha(b,enter,()=>{
      glow(b,0,base,277,sea,0.29);
      pose(b,0,base);
      rig.draw(b,P,{},stance,L,{look,J});b.restore();
      if(lift){
        box(b,-X,302,2*X,Y-302,fade(b,0,302,0,Y,'#197682','#052237'));
        for(let i=0;i<66;i++)oval(b,X*sin(i*5.2),327+117*noise(i),19+43*noise(i+13),2,'#66cdc8aa');
      }
    });
    part(lerp(-221+73*sin(102*0.61),neck[0],dock),lerp(122,neck[1],dock)-171*sin(dock*PI),
      lerp(1.4,811/neck[2],dock),lerp(0.27*sin(102),0,dock),1-rise(t,79,82));
    if(t<22){
      if(t>5){
        const at=screen(J.handL.at);
        glow(c,at[0],at[1],92,gold,protect*0.64);
      }
      halo(c,neck[0],neck[1],113*sin(PI*phase(t,18.8,21)),gold,t);
    }
    spray(c,X,t,305,gate(t,32,37,41,46)+gate(t,70,72,75,79));
    alpha(c,call,()=>{
      const stations=[[-243,163],[0,-209],[209,176],[-318,-9],[313,-31]];
      for(const i of [1,3,4,2,0]){
        const [x,y]=stations[i];
        beast(c,i,x+(1-call)*(x>0?X:-X),y+23*sin(t*1.7+i),0.67,t,x>0?-1:1,0.44);
      }
    });
    if(t>55)for(const i of [1,2,3,4,0]){
      const v=rise(t,56,64),pos=constellation(i,t);
      // The four off-hand swords plant in sequence. Each splash takes
      // root before the shot dissolves into the restored sanctuary.
      const grip=i===0?drawBlade:0;
      const start=72.5+i*0.65,plant=i?rise(t,start,start+2.7):0;
      const site=[0,309,148,-148,-309][i],rootY=310+22*(i%2);
      const x=lerp(lerp(pos[0],hand[0],grip),site,plant);
      const y=lerp(lerp(pos[1],hand[1],grip),rootY-126,plant)-99*sin(PI*plant);
      const s=lerp(1.12*v,2.31,grip)*(1-0.48*plant);
      const a=i?lerp(PI+i*tau/5,tau,plant):PI+drawBlade*1.08-slash*2.61;
      alpha(c,i?1-rise(t,start+2.7,start+4.1):1-after,()=>{
        sword(c,i,x,y,s,a);
        magic(c,i,x,y,t,122*v);
      });
      if(plant===1){
        const u=rise(t,start+2.7,start+5.5);
        alpha(c,1-u,()=>{
          glow(c,site,rootY,171,col[i],0.77);
          oval(c,site,rootY,226*u,44*u,null,0,col[i],6);
          for(let j=0;j<34;j++){
            const k=noise(j+31),r=site+u*336*(k-0.5);
            const h=rootY-4*u*(1-u)*(91+229*noise(j+84));
            leaf(c,r,h,0.23+0.6*k,t+j,j%3?col[i]:pearl);
          }
        });
        alpha(c,1-rise(t,79,82),()=>sprout(c,site,rootY,3+7*u));
      }
    }
    if(t>69){
      const u=phase(t,69,72);
      alpha(c,gate(t,71,72,76,79),()=>{
        for(const d of sides){
          const offset=rise(t,71.4,76.4)*X*0.89;
          for(let j=0;j<19;j++){
            const q=frac(t*0.31+noise(j));
            const start=[d*(offset+q*98),310+12*j];
            const pts=seq(16,k=>[start[0]+d*k*19,start[1]-sin(k*PI/15)*(33+135*q)]);
            line(c,pts,j%3?sea:pearl,6);
          }
        }
      });
      const p=seq(88,i=>[lerp(-X,X,i/87),-55-55*sin(i/27)-31*cos(t*1.4+i/27)]);
      alpha(c,gate(t,69,71,72,74),()=>{
        const arc=p.slice(0,2+floor(86*u));
        line(c,arc,rust,71);line(c,arc,gold,43);line(c,arc,pearl,12);
      });
      for(let j=0;j<11;j++)impact(c,307*sin(j*2.4),-154+91*sin(j),phase(t,71.6+j*0.29,73.2+j*0.29),167);
    }
    alpha(c,1-rise(t,79,82),()=>motes(c,X,Y,t,t<37));
  }
  function restored(c,X,Y,t){
    const v=rise(t,81,91),p=shrine(c,X,Y,66+v*4,0.89,1-v);
    for(const d of sides){
      horn(c,lerp(d*35,p[0]+d*63,v),lerp(27,p[1],v)-sin(v*PI)*151,d,2.58+0.2*v,0,v>0.95);
      for(let i=0;i<9;i++){
        const u=rise(t,80+i*0.66,84+i*0.66);
        crown(c,d*(91+i*98),lerp(356,-163-76*cos(i),u),u*0.71,i%3);
      }
    }
    seed(c,p[0],p[1]-174,2.39*v,0);
    for(let i=0;i<96;i++){
      const u=frac(t*0.15+noise(i));
      leaf(c,X*(noise(i+88)*2-1),lerp(-Y,Y,u),0.7+noise(i),t+i,i%2?moss:gold);
    }
  }
  function epilogue(c,X,Y,t){
    const v=rise(t,94,104),s=1.34;
    grove(c,X,Y,t,lerp(313,1311,v),true);
    const y=lerp(Y+278,87,v);
    for(const i of five){
      const u=phase(t,99,113);
      alpha(c,0.61*sin(PI*u),()=>beast(c,i,(i-2)*193+293*u,-146-76*u,0.69-0.48*u,t*0.47,1,0.62));
    }
    wash(c,X,Y,0.21,'#b2ffdf');
    oval(c,0,y+227,289,63,'#122835');
    for(let j=0;j<19;j++)crown(c,324*sin(j*2.41),y+297+noise(j)*83,0.56,j%2);
    sword(c,0,0,y,s,0);
    for(const d of sides)horn(c,d*11,y,d,1.76);
    path(c,'M-38 '+y+'l38 37l38 -37l-38 15Z',gold,dark,3);
    leaf(c,0,y-109,1.42,-0.22+0.07*sin(t*2),moss);
    for(const d of sides)fern(c,d*146,y+243,1.23,t);
    const land=rise(t,102,109);
    fly(c,lerp(221*sin(t*1.27),-14,land),lerp(116*cos(t*1.33),y-169,land),t,0.91);
    motes(c,X,Y,t);
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc,part=collar(sc);
    const body=vector(root.SentaiRobot.render(18,{cradle:false}),-200,-112,400,560);
    const rig=M.robotRig(18),look=M.robotLook();
    await shoot(114000,(b,c,t)=>{
      const out=rise(t,110,114);
      const x=(m.e+200*m.a)/k-X,y=(m.f+112*m.d)/k-Y;
      place(body,x,y,m.a/k,0,out);part(x,y,m.a/k,0,out);
      if(t<82)finale(b,c,X,Y,t,rig,look,part);
      if(t>78&&t<96)alpha(b,gate(t,78,82,94,96),()=>restored(b,X,Y,t));
      if(t>92)alpha(b,rise(t,92,94),()=>epilogue(b,X,Y,t));
      b.canvas.style.opacity=String(1-out);
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:102000,wake:false,trail,land};
  themes.gingaman={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
