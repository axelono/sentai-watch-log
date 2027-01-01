// Ohranger · The Palace of the Sun
// The ceremony is a small working demonstration of the weapon. Both runs
// use the same five optical centres and the sundial's fixed survey point.
(function(root){
  'use strict';
  const kit=root.SentaiKeyTurnKit,{themes,lerp,clamp,mix:tint,pageLayer,svgEl}=kit;
  const {theatre,space,model:M,tau,noise,rise,frac,pose,fade,box,glow,disc,ring,line,poly,rgba}=kit.canvas;
  const {join,move,lathe,block,tube,plate,ball,mats,lamps,turn,vec,faces,paint}=M;
  const {add,mix:mid,app}=vec;
  const {sin,cos,PI,hypot,abs,min,max,floor}=Math;
  // Select before filling the mesh cache. Keep the optical centres,
  // contact points and shot timings identical on both model sets.
  const lite=kit.canvas.lightSet();
  const countFor=(full,small)=>lite?small:full;
  const ACT2=74,ACT3=158,END=274;
  const five=[0,1,2,3,4],sides=[-1,1],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  // Five complete handoffs between the two orbital shots, on the film clock.
  const groundStart=87,groundEnd=152,shot=(groundEnd-groundStart)/five.length;
  const groundCuts=five.map(i=>groundStart+i*shot);
  const gold='#ffbc43',ivory='#fff4bc',blue='#53f6ff',red='#ff4935';
  const colors=['#60acff','#57ffc0','#ff87cb','#ffdf32','#ff5249'];
  const G=mats.metal('#ffb938'),A=mats.metal('#b46932'),S=mats.matte('#edbc7f'),D=mats.matte('#985136');
  const E=mats.paint('#08787a'),N=mats.paint('#11274c'),I=mats.metal('#42516a'),K=mats.metal('#19182b');
  const H=mats.glow('#ffdb80'),R=mats.glow('#ff4426'),C=mats.glow(blue),W=mats.paint('#fff4cf');
  const origin=[0,0,0],arc=(r,a,y=0)=>[r*sin(a),y,r*cos(a)];
  const span=(t,a,b)=>clamp((t-a)/(b-a),0,1),windowed=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  const cache=new Map();
  function memo(k,make){if(!cache.has(k))cache.set(k,make());return cache.get(k);}
  const at=(m,x,y,z,r)=>move(m,{at:[x,y,z],turn:r});
  const brick=(w,h,d,m,x=0,y=0,z=0,r)=>at(block(w,h,d,m,{bevel:0}),x,y,z,r);
  const rod=(a,b,r,m)=>tube([a,b],r,countFor(6,4),m);
  const drum=(r,h,m,n=countFor(16,8))=>lathe([[0,0],[r,0],[r,h],[0,h]],n,m,{hard:true});
  function band(r,w,h,m,n=countFor(32,16)){
    return lathe([[r-w,0],[r,0],[r,h],[r-w,h],[r-w,0]],n,m,{hard:true});
  }
  function gear(r,n,m=G){
    if(lite)n=min(20,Math.ceil(n*.58));
    return memo('gear'+r+'-'+n,()=>join(band(r,r*.14,r*.08,m,n*countFor(2,1)),
      ...seq(n,i=>brick(r*3/n,r*.12,r*.12,m,...arc(r,i*tau/n,r*.04),[0,i*tau/n,0])),
      ...seq(lite?0:n,i=>brick(r*.8/n,r*.031,r*.09,H,...arc(r*.925,i*tau/n,r*.08),[0,i*tau/n,0]))));
  }
  function marks(i,r){
    const n=[3,4,24,4,10][i];
    return seq(n,j=>{
      const a=tau*j/n+(i===1?PI/4:0),q=r*(i===4&&j%2?.46:1);
      return [q*sin(a),q*cos(a)];
    });
  }
  function jewel(i){
    return memo('j'+i,()=>{
      const m=mats.paint(colors[i],{emit:.48}),p=marks(i,52);
      if(i===3)return join(...sides.map(d=>at(block(24,93,32,m),d*20,-46.5,0)));
      return join(plate(p,23,G,{fan:true}),...p.map(([x,y],j)=>{
        const [u,v]=p[(j+1)%p.length];
        return at(plate([[0,0],[x*.87,y*.87],[u*.87,v*.87]],8,j%2?m:mats.glow(colors[i])),0,0,-15);
      }));
    });
  }
  // All actors submit to one depth-sorted paint list. The projected glints
  // and the lights on the surrounding masonry share their world positions.
  function stage(b,c,X,Y,t,eye,target,f=725,night=0,pts=[]){
    const P=space.aim(eye,target,0,{f,near:4}),items=[];
    const L=lamps({sun:{dir:[-.52,.76,-.4],power:1.14-.66*night,col:tint('#ffe0ab','#a1b5ff',night)},
      amb:.44-.18*night,sky:tint('#a6deff','#504487',night),ground:'#ba7750',
      haze:[tint('#ffcb89','#544674',night),2200,7500,.85],points:pts});
    const opts={beams:M.beams(L,eye),lean:{x0:-X-6,x1:X+6,y0:-Y-6,y1:Y+6,px:b.getTransform().a}};
    // Reject entire groups (including their children, sparks and highlights)
    // before the engine visits their individual meshes.
    function visible(at,r){
      const [x,y,z]=P.view(at);
      return z+r>P.near&&abs(x)<r+X*(z+r)/f&&abs(y)<r+Y*(z+r)/f;
    }
    function put(m,a=origin,r=origin,s=1){
      if(s<=.001)return;
      for(const face of faces(b,P,m,{at:a,R:r.length===9?r:turn(...r),scale:s},null,opts))items.push(face);
    }
    function sprite(a,draw,bias=0){
      const p=P.proj(a);
      if(p&&abs(p[0])<X+400&&abs(p[1])<Y+400)items.push({d:p[2]-bias,draw:()=>draw(p[0],p[1],f/p[2])});
    }
    function flare(a,r,col,k=1){
      if(k>0)sprite(a,(x,y,z)=>{glow(b,x,y,min(2200,r*z),col,k);disc(b,x,y,r*z*.08,rgba(ivory,k));},r*.21);
    }
    function ray(a,q,width,col,amount=1){
      if(amount<=0)return;
      const end=mid(a,q,amount);
      for(let j=0;j<22;j++){
        const p=P.proj(mid(a,end,j/22)),v=P.proj(mid(a,end,(j+1)/22));
        if(!p||!v)continue;
        items.push({d:(p[2]+v[2])/2-width,draw:()=>{
          const w=min(201,width*f/p[2]);
          for(const [s,h] of [[4,rgba(col,.13)],[1.8,rgba(col,.44)],[1,col],[.35,ivory]])line(b,[p,v],h,max(.6,w*s));
        }});
      }
    }
    function sparks(a,u,r,col=gold,n=60){
      if(u<=0||u>=1)return;
      for(let j=0;j<n;j++){
        const v=noise(j+3)*r*u;
        sprite(add(a,[v*sin(j*4),r*u*(1.52*noise(j+5)-u),v*cos(j*4)]),(x,y,z)=>{
          const w=min(39,z*r*.022*(1-u));
          line(b,[[x,y],[x+w*2*sin(j*4),y+w*(1-2*u)]],j%4?col:ivory,w+.2);
        });
      }
    }
    return {b,c,X,Y,t,P,L,items,opts,visible,put,sprite,flare,ray,sparks,end:()=>paint(items)};
  }
  // A continuous panorama. The edges share the same height and the same
  // direction of light, so the camera can pan through north without a seam.
  function ridge(k){
    return memo('ridge'+k,()=>M.texture(2048,384,(c,w,h)=>{
      const crest=x=>{
        const a=x*tau/w;
        return 219+38*sin(a*3+k*4)+32*cos(a*7+k)+22*sin(a*13)
          -73*max(0,sin(a*9+k*3))**.32+6*cos(66*a)+3*cos(159*a);
      };
      const pts=seq(w/2+1,i=>[i*2,crest(i*2)]);
      c.save();c.beginPath();c.moveTo(0,h);
      for(const p of pts)c.lineTo(...p);
      c.lineTo(w,h);c.closePath();c.clip();
      box(c,0,0,w,h,fade(c,0,45,0,h,...(k?['#ffb86a','#b15946','#502944']:['#ffe2a8','#c17877','#875877'])));
      // Broken planes of rock and the shadows in the gullies between them.
      for(let x=0;x<w;x+=8){
        const y=crest(x),r=2+noise(x)*11,dx=(x/w-.5)*56;
        const lit=crest(x-6)>y;
        poly(c,[[x,y],[x+r+4,y-18],[x+r+dx,y+65],[x+dx*2+19,343],[x+dx*1.4,370]],
          lit?'#ffe6a542':'#3c1b4259');
      }
      for(let i=0;i<2450;i++){
        const x=noise(i)*w,y=crest(x)+noise(i+82)*197;
        line(c,[[x,y],[x+3+noise(i+7)*39,y+2+sin(x*.012)*7]],i%3?'#55204042':'#ffd29f75',.8+noise(i+4)*3);
      }
      c.restore();line(c,pts,'#ffe1a3b5',1.9);
      // The far city is one painted row of roofs, spires and tiny lights.
      if(k)for(let i=0;i<390;i++){
        const x=noise(i)*w,y=340-47*noise(i+8)-19*sin(x*.017),r=5+19*noise(i+27);
        box(c,x,y,r,h-y,'#613849');box(c,x,y,r,1.8,'#ef995e');
        if(i%5===0){
          poly(c,[[x,y],[x+r*.5,y-r*2.3],[x+r,y]],'#693740');
          line(c,[[x,y],[x+r*.5,y-r*2.3]],'#e79259',1.6);
        }
        for(let j=0;j<3;j++)box(c,x+3+j*4,y+5,1.7,4,'#ffcb70');
      }
    }));
  }
  const vapour=()=>memo('clouds',()=>M.texture(1800,385,c=>{
    for(let i=0;i<350;i++){
      const x=noise(i)*1800,y=113+66*sin(x*.009)+noise(i+79)*83;
      const r=10+noise(i+31)*125;
      poly(c,[[x-r,y],[x-r*.44,y-7],[x,y-12],[x+r,y+6],[x+r*.38,y+8]],i%3?'#fff3cc21':'#ef9c871f');
    }
  }));
  function sky(o,n,dust=0,eclipse=false){
    const {b,X,Y,t,P}=o,h=P.horizon;
    if(h>-Y-72){
      box(b,-X,-Y,2*X,2*Y,fade(b,0,min(-Y,h-704),0,h,
        tint('#103e78','#0f1139',n),tint('#439bb4','#513776',n),
        tint('#ffc579','#b85964',n),tint('#ff995c','#e98045',n)));
      const tile=(pic,offset,y,w,height,opacity)=>{
        b.save();b.globalAlpha=opacity;
        for(let x=w*frac((offset+X)/w)-X-w;x<X;x+=w)b.drawImage(pic,x,y,w+.5,height);
        b.restore();
      };
      tile(vapour(),t*6-P.yaw*180,h-575,1740,507,.93);
      if(!eclipse){
        const sx=.43*X,sy=h-285-84*sin(t*.08);
        glow(b,sx,sy,446,'#ffae46',.84);glow(b,sx,sy,209,ivory,.95);disc(b,sx,sy,63,ivory);
        ring(b,sx,sy,69,'#fff1bb99',2);
        for(let i=0;i<13;i++){
          const y=sy+(noise(i)-.5)*155;
          line(b,[[sx-185+64*cos(i),y],[sx+98+63*sin(i),y-4]],'#ffffe038',noise(i+4)*4);
        }
      }
      for(let k=0;k<2;k++){
        const w=1792+k*648;
        tile(ridge(k),-P.yaw*w*2/tau-P.pos[0]*(.026+k*.039)+200*k,h-354+117*k,w,388-88*k,(.61+.35*k)*(1-dust*.71));
      }
      box(b,-X,h-241,2*X,306,fade(b,0,h-241,0,h+65,'#f5965000','#ef9e6728',tint('#ffb16b','#ad5a59',n)));
    }
    const edge=h+49;
    box(b,-X,edge,2*X,2*Y+abs(h),fade(b,0,edge,0,max(edge+855,Y),
      tint('#ffb16b','#ad5a59',n),tint('#e58248','#71374b',n),tint('#953c36','#281b41',n)));
    for(let j=0;j<12;j++){
      const x=X*(2*frac(noise(j)+t*.009)-1)*1.33;
      glow(b,x,h+52+50*sin(j),180+84*noise(j+15),'#ffda8e',.21);
    }
  }

  // Pigment and engraved marks are cached canvases on real stone faces.
  const sandstone=()=>memo('sandstone',()=>M.texture(512,512,c=>{
    box(c,0,0,512,512,'#d7a46d');
    for(let i=0;i<15000;i++){
      const x=noise(i)*512,y=noise(i+130)*512;
      box(c,x,y,1+noise(i+3)*10,1,i%3?'#ffebba36':'#5d382b38');
    }
    for(let j=0;j<12;j++){
      const y=j*43;line(c,[[0,y],[512,y]],'#76533e9b',2);
      for(let i=0;i<8;i++){
        const x=i*67+(j%2)*33;line(c,[[x,y],[x,y+42]],'#76533e8f',2);
        if((i+j)%3===0){ring(c,x+27,y+20,9,'#267479a0',2);line(c,[[x+17,y+20],[x+27,y+11],[x+37,y+20],[x+27,y+29],[x+17,y+20]],'#bd804aa0',2);}
      }
    }
  }));
  function stoneBlock(w,h,d){
    const face={m:S,tex:sandstone(),cut:lite?[1,1]:[2,2]};
    return block(w,h,d,S,{bevel:0,y:-h/2,sides:{front:face,left:face,right:face}});
  }
  // Cobalt faience, rows of gold lotus petals and worn stone joints.
  // A single shared strip is wrapped round the four sides of each terrace.
  const frieze=()=>memo('frieze',()=>M.texture(768,160,(c,w,h)=>{
    box(c,0,0,w,h,fade(c,0,0,0,h,'#965132','#ffdd97','#d98944','#763632'));
    box(c,0,22,w,112,'#123456');
    for(let i=0;i<16;i++){
      const x=i*48;
      box(c,x+1,28,46,102,i%2?'#0a6c77':'#105466');
      for(const d of sides)poly(c,[[x+24,125],[x+21+d*20,61],[x+24,90]],'#64cbc1','#e5a53d',2);
      poly(c,[[x+24,105],[x+14,64],[x+24,35],[x+34,64]],'#ee9a33','#ffda77',3);
      disc(c,x+24,60,5,'#802c29');
      box(c,x,143,1,17,'#2c102987');
    }
    for(const y of [10,24,135,150])box(c,0,y,w,3,'#ffe5a0');
    for(let i=0;i<3500;i++)box(c,w*noise(i+66),h*noise(i),1+noise(i+81)*6,1.4,i%3?'#240e162d':'#fffdb132');
  }));
  const edging=(w,h,d)=>memo('edging'+[w,h,d],()=>{
    const f={m:G,tex:frieze(),cut:[countFor(3,2),1]};
    return block(w,h,d,G,{bevel:0,sides:{front:f,back:f,left:f,right:f}});
  });
  const ripples=()=>memo('ripples',()=>M.texture(512,512,c=>{
    box(c,0,0,512,512,fade(c,0,0,512,0,'#093854','#008d98','#7bd6c2','#11a7ae','#114664'));
    for(let i=0;i<1850;i++){
      const x=noise(i)*512,y=noise(i+113)*512,w=5+noise(i+18)*68;
      const v=1+5*noise(i+17),lit=abs(x-275+44*sin(y*.056))<56+noise(i+42)*51;
      poly(c,[[x-w*.57,y],[x-4,y-v],[x+w*.29,y-v*.48],[x+w*.71,y],[x+2,y+v]],
        lit&&i%3?'#ffefa473':i%2?'#14445947':'#a3fff947');
    }
  }));
  // The staircase rises with the tiers when the palace comes back to life.
  const steps=()=>memo('procession',()=>join(...seq(countFor(32,16),j=>{
    const z=-487+j*countFor(13,26),y=40+j*countFor(16,32);
    return join(brick(123,countFor(17,33),72,S,0,y,z),
      brick(127,4,21,j%4===0?G:D,0,y+countFor(13,29),z-27));
  }),...sides.flatMap(d=>[rod([d*68,57,-524],[d*68,554,-117],11,G),
    rod([d*83,48,-527],[d*83,540,-120],16,E)])));
  const papyrus=()=>memo('fronds',()=>M.texture(428,156,c=>{
    for(let i=0;i<110;i++){
      const x=4+noise(i)*420,y=58+noise(i+2)*46;
      const r=16+noise(i+58)*43;
      for(let j=-2;j<=2;j++){
        const u=j*.43+.16*sin(i);
        poly(c,[[x,y],[x+r*sin(u-.26)*.63,y-r*cos(u)*.7],[x+r*sin(u),y-r*cos(u)],[x+r*sin(u+.26)*.61,y-r*cos(u)*.39]],
          ['#15343c','#075957','#338965','#43a765','#95bf58'][(i+j+2)%5]);
      }
      if(i%3===0){
        const len=noise(i+15)*60;
        for(let j=0;j<len;j+=5)disc(c,x+5*sin(j*.16),y+j,4,j%2?'#16534b':'#638f4a');
      }
      if(i%4===0)disc(c,x,y-12,4,i%8?'#ff9185':'#ffda63');
    }
  }));
  // The city. The circular causeway turns on five buried bearings.
  const hub=[0,598,0],stations=five.map(i=>arc(1390,(i-2)*tau/5,540));
  const seat=(i,t)=>add(stations[i],[0,-276*windowed(t,39+i,48+i,179+i,191+i),0]);
  const pyramidTier=i=>memo('tier'+i,()=>{
    const w=858-94*i;
    return join(stoneBlock(w,58,w),brick(w+8,8,w+8,A,0,30),at(edging(w+3,19,w+3),0,9,0),
      ...seq(4,j=>at(brick(w*.8,4,5,H),...arc(w/2,PI*j/2,18),[0,PI*j/2,0])));
  });
  const pylon=()=>memo('pylon',()=>join(
    ...seq(4,j=>brick(285-31*j,32,285-31*j,j%2?S:A,0,j*30)),
    ...sides.flatMap(d=>[brick(41,258,54,E,86*d,207),brick(47,19,59,G,86*d,289),
      brick(12,146,9,H,d*86,201,-28),brick(62,13,64,A,d*86,130)]),
    at(drum(65,191,I,10),0,86,0),at(drum(71,24,G),0,244,0),brick(231,37,103,G,0,316)));
  // The painted stone is applied to actual faces and follows the architecture.
  const carving=()=>memo('carving',()=>M.texture(384,384,c=>{
    box(c,0,0,384,384,'#c68d59');
    for(let j=0;j<5200;j++)box(c,noise(j)*384,noise(j+22)*384,2+noise(j+4)*8,1,j%2?'#ffe5ac30':'#412a2627');
    for(let j=0;j<8;j++){
      line(c,[[0,48*j],[384,48*j]],'#5b3b3266',3);
      for(let i=0;i<8;i++){
        const x=24+i*48+(j%2)*24,y=24+j*48;
        ring(c,x,y,11,'#385c6299',2);
        line(c,[[x-8,y],[x,y-7],[x+8,y],[x,y+7],[x-8,y]],'#dfe0a0ae',2);
      }
    }
  }));
  const engraved=()=>memo('engraved',()=>block(123,136,106,S,{bevel:0,y:-68,sides:{front:{m:S,tex:carving(),cut:[2,2]},right:{m:S,tex:carving(),cut:[2,2]}}}));
  const skyline=i=>memo('palace'+i,()=>lite?join(
    brick(123,136,106,i%2?S:D,0,68),brick(142,22,128,E,0,135),
    brick(88,51,7,N,0,78,-53),at(drum(41,49,i%2?A:E,5),0,145,0)):join(at(engraved(),0,68,0),brick(142,18,128,E,0,134),
    brick(137,6,122,G,0,145),...seq(4,j=>brick(16,58,9,N,j*28-42,79,-53)),
    i%2?at(drum(38,57,A,8),0,145,0):at(ball(42,E,8,4),0,144,0)));
  const palm=()=>memo('palm',()=>join(rod([0,0,0],[7,110,0],6,D),...seq(countFor(9,4),i=>
    at(plate([[0,0],[42,29],[77,-9],[39,11]],7,i%2?E:mats.matte('#5a9942')),7,110,0,[0,i*countFor(2.4,PI/2),0]))));
  const prism=i=>memo('window'+i,()=>{
    const path=marks(i,149),col=mats.paint(colors[i],{emit:.25});
    if(i===3)return join(...sides.flatMap(d=>[brick(43,278,39,G,d*66,-139),brick(24,237,12,col,d*66,-118.5,-11)]));
    return join(...path.flatMap(([x,y],j)=>{
      const [u,v]=path[(j+1)%path.length];
      return [rod([x,y,0],[u,v,0],15,G),rod([x,y,-13],[u,v,-13],7,col)];
    }));
  });
  const wheel=()=>memo('waterwheel',()=>join(band(76,8,19,A),...seq(countFor(12,6),i=>
    brick(15,45,71,i%2?E:G,...arc(49,i*PI/countFor(6,3),7),[0,i*PI/countFor(6,3),0]))));
  const canal=()=>memo('canal',()=>join(
    ...sides.flatMap(d=>[at(stoneBlock(62,45,191),d*162,18,0),brick(68,6,191,G,d*162,38),
      brick(52,4,191,E,d*162,44),brick(5,4,191,G,d*155,48),
      at(edging(10,34,190),d*131,4,0)])));
  function district(o,relay){
    const {put,t,sprite,b}=o,age=windowed(t,35,53,180,202),rev=rise(t,171,185);
    avenues(o,rev,age);
    const optics=t>=197&&t<221;
    const distant=lite&&(!!relay||t>=177&&t<188);
    if(!optics||o.P.view(origin)[2]>1100)for(let i=0;i<8;i++)put(pyramidTier(i),[0,41+64*i,0],[0,rev*PI/2+.18*rise(t,226,237)*i,0]);
    if(!optics||o.P.view(origin)[2]>1100){
      const close=1-windowed(t,223,227,257,259);
      if(close)put(steps(),origin,origin,close);
    }
    const open=rise(t,226,236);
    if(!optics||o.P.view(origin)[2]>1100)for(const d of sides)put(memo('peak'+d,()=>plate([[0,0],[d*109,0],[0,117]],136,G)),[d*open*258,522,0],[0,0,-d*open*.89]);
    for(let j=0;j<75;j++){
      const a=j*2.4,r=756+noise(j)*1791,s=1+noise(j+8)*1.28;
      const p=arc(r,a,0);
      if(abs(p[0])<362&&p[2]<0||abs(r-1390)<210)continue;
      if(!o.visible(p,249*s)||optics&&o.P.view(p)[2]<1150)continue;
      shade(o,p,61*s*(relay ? .48 : 1),s*(177-131*age));
      put(skyline(j%2),p,[0,a+rev*PI*.5,age*.32*sin(j)],s*(1-age*(.55+.44*noise(j+4))));
      if(!distant&&j%3===1)put(palm(),add(p,[98,0,-93]),[0,a,0],1.33*(1-age));
    }
    // The channel runs beyond even the high crane shot, ending at a
    // stepped reservoir. Continue the causeway past the low lock shot.
    for(let j=0;j<25;j++){
      const z=-602-190*j;
      if(!o.visible([0,96,z],410))continue;
      const y=-38*age;
      // Clip the water in narrow rows where the tracking shot crosses
      // a tile. A single mesh face would lose its texture at the near plane.
      M.pin(b,o.P,[[-142,y,z-96],[142,y,z-96],[142,y,z+96],[-142,y,z+96]],ripples(),
        {nu:1,nv:o.P.view([0,0,z])[2]<420?12:3,steady:true});
      if(!((t<59||t>=259)&&abs(z-plaza[2])<281))put(canal(),[0,y,z]);
      for(let k=0;k<(distant?0:countFor(10,5));k++){
        const p=[103*sin(k*4.6+j+t*.29),3-38*age,z+178*(frac(k*.71+t*.24)-.5)];
        sprite(p,(x,y,s)=>{
          const w=min(110,(9+4*sin(k+t*2))*s);
          line(b,[[x-w,y],[x,y-w*.12],[x+w,y]],rgba(ivory,.41+.29*cos(j+k+t*2)),max(1,w*.14));
        });
      }
      if(j%3===0&&j!==3&&j!==6&&j!==12&&j!==15&&!optics)for(const d of sides){
        put(pylon(),[d*275,-113*age,z],origin,.63);
        const spin=d*(min(36,t)+max(0,t-198));
        put(wheel(),[d*137,58-age*73,z],[spin,0,PI/2],.83);
        put(gear(73,16),[d*119,58-age*73,z],[spin,0,PI/2],.83);
      }
    }
    if(o.visible([0,0,-5510],500)){
      put(memo('basin',()=>join(drum(431,38,D,24),at(band(419,51,28,G,24),0,37,0),
        at(drum(379,14,mats.paint('#0f9eb0'),24),0,37,0))),[0,-51,-5510]);
    }
    // Approach ruins flank the lock and give the descending press scale.
    if(relay||t>=177&&t<242){
      for(const d of sides)for(let j=0;j<9;j++){
        const x=d*(434+363*noise(j)),z=-2765-j*219;
        const p=[x,0,z];
        if(!o.visible(p,239))continue;
        shade(o,p,104,161);
        put(skyline(j%2),p,[.27*sin(j),j,.6*cos(j)],.71+.52*noise(j+32));
      }
    }
    // The instrument frames open in the order of the light path.
    for(const i of five){
      const p=relay?relay.centres[i]:seat(i,t),q=rise(t,19+i,25+i)+rise(t,193+i*4.8,197+i*4.8);
      const hero=optics&&i===floor((t-197)/4.8);
      if(!o.visible([p[0],350,p[2]],relay?780:493)||optics&&!hero&&o.P.view(p)[2]<1150)continue;
      if(relay){
        sunTemple(o,i,relay);
        continue;
      }
      if(distant){
        put(memo('distantBase',()=>join(brick(275,97,275,S,0,48),brick(173,221,97,E,0,204),
          brick(207,26,116,G,0,311))),[p[0],0,p[2]]);
        put(gear(198,24),p,[PI/2,0,0]);
        put(jewel(i),p,origin,1.63);
        continue;
      }
      const a=sin(t*.66+i)*.19*(1-age);
      // Rotate the dial in its own plane, never tumble its axle into
      // the aperture. The crystal and both rings share one lens frame.
      const frame=hero?turn(-o.P.pitch,o.P.yaw,0):turn(0,a,0);
      const rotor=angle=>vec.mul(frame,vec.mul(turn(0,0,angle),turn(PI/2,0,0)));
      const local=xyz=>add(p,app(frame,xyz));
      put(pylon(),[p[0],0,p[2]]);
      put(memo('hoist',()=>join(drum(45,257,I),...seq(6,j=>at(drum(51,9,A),0,35*j,0)))),add(p,[0,-310,0]));
      put(gear(198,24),p,rotor(q*PI/2));
      // The yoke is mounted to the hoist. Enamel pins indicate the
      // channel even when the crystal itself has turned edge-on.
      for(const d of sides){
        put(memo('yoke',()=>join(brick(24,236,35,G),brick(11,193,39,N),
          at(drum(29,62,A,8),0,102,-31,[PI/2,0,0]))),local([d*211,-99,0]),frame);
        put(memo('pin'+i,()=>ball(14,mats.glow(colors[i]),8,4)),local([d*211,3,-33]));
      }
      put(memo('bridge',()=>join(brick(456,24,46,A),brick(393,9,51,G))),local([0,-222,0]),frame);
      const encounter=windowed(t,193+i*4.8,196+i*4.8,202+i*4.8,204+i*4.8);
      if(encounter){
        // Counter-rotating irises and individually hinged crystal vanes.
        const blade=memo('optic'+i,()=>join(plate([[-9,0],[0,56],[11,0]],11,G),
          at(plate([[-5,3],[0,43],[6,3]],8,mats.glow(colors[i])),0,0,-5)));
        const count=[12,8,21,16,10][i];
        for(let j=0;j<count;j++){
          const v=j*tau/count+(i%2?1:-1)*t*.46;
          put(blade,local([157*sin(v),157*cos(v),-29]),vec.mul(frame,turn(0,v,PI-v)),encounter);
        }
        put(gear(216,43),local([0,0,15]),rotor(-t*.32),encounter);
      }
      put(prism(i),p,hero?frame:turn(0,a+.8*sin(q*PI),-q*PI*2));
      put(jewel(i),p,hero?frame:turn(0,-a,q*PI*2),.85);
      o.flare(p,173,colors[i],.33*(1-age)+.6*sin(q*PI)**2);
      if(t>175)o.sparks([p[0],44,p[2]],span(t,180+i,188+i),382);
    }
  }
  // Both passes cross precisely the same lenses. The return shot earns
  // a close pass at each one and a wide view of the accumulated route.
  function circuit(o,start,first,step){
    const {t,ray,flare,sparks}=o,small=t<74;
    const points=[start,...five.map(i=>seat(i,t)),hub];
    for(let i=0;i<6;i++){
      const q=first+i*step,u=span(t,q,q+step*.81),a=points[i],v=points[i+1],col=colors[min(i,4)];
      if(!u)continue;
      ray(a,v,small?12:43,col,u);
      flare(mid(a,v,u),small?123:263,col,.88);
      sparks(v,span(t,q+.81*step,q+1.34*step),small?108:273,col);
      if(u===1)for(const d of sides){
        const k=frac(t*1.5+d*.23);
        flare(mid(a,v,k),58,ivory);
      }
    }
  }
  // The same engraved sun is set into the plaza, the lock and the vault.
  // Paint its concentric grooves as one surface, so they never sort through
  // one another or the canal as the camera tilts straight down.
  const intaglio=()=>memo('intaglio',()=>M.texture(896,896,c=>{
    c.translate(448,448);
    const enamel=c.createRadialGradient(-80,-130,10,0,0,451);
    ['#269490','#11435c','#141c39','#082337'].forEach((col,i)=>enamel.addColorStop(i/3,col));
    disc(c,0,0,445,enamel);
    for(let j=0;j<120;j++){
      const a=tau*j/120;c.save();c.rotate(a);
      if(j%2===0){
        poly(c,[[-11,-188],[0,-299],[11,-188]],j%4?'#148581':'#dda355','#ffe59d',1.8);
        poly(c,[[-14,-399],[0,-355],[14,-399]],j%4?'#e69532':'#158183','#ffcd68',2);
      }
      box(c,-1.6,-426,3.2,j%5?13:23,ivory);
      if(j%4===0)disc(c,0,-332,5,'#eab352');
      if(j%6===0){
        poly(c,[[0,-48],[-15,-147],[0,-177],[15,-147]],'#126c74','#ffc053',3);
        line(c,[[0,-59],[0,-137]],'#ffc053',2);
      }
      c.restore();
    }
    for(const r of [42,89,177,186,296,302,345,354,400,432,440]){
      ring(c,0,0,r,'#69301d',r===440?13:6);
      ring(c,0,0,r-1,'#ffc965',r===440?10:3);
      ring(c,0,0,r-3,'#fff9ad',1);
    }
    for(let j=0;j<5000;j++){
      const r=445*noise(j),a=j*2.4;
      box(c,r*sin(a),r*cos(a),noise(j+6)*6,1,j%2?'#ffffff2d':'#20032647');
    }
  }));
  const plaza=[0,30,-1360];
  function sundial(o,finish){
    const {put,t,b,P}=o;
    const base=memo('altar',()=>join(drum(328,37,N,52),
      at(band(335,15,13,G,52),0,12,0),at(band(333,15,6,H,52),0,29,0)));
    put(base,plaza);
    // All of the rites happen on the painted surface. Flush the city and
    // the drum first to keep their far faces behind the flat mosaic.
    o.end();o.items.length=0;
    const focus=[0,69,plaza[2]],v=P.proj(focus);
    if(v){
      const a=finish?0:rise(t,49,53.5)*tau/5;
      const corners=seq(4,j=>add(focus,arc(478,a-(1.5-j)*PI/2)));
      M.pin(b,P,corners,intaglio(),{nu:countFor(7,5),nv:countFor(10,7),steady:true});
    }
    if(t>=36)for(const i of five)put(jewel(i),add(plaza,arc(233,(i-2)*.67,53)),[PI/2,0,0],.69);
    const unlock=finish?0:rise(t,51,53.4);
    put(jewel(4),add(plaza,[0,61+23*unlock,0]),[PI/2,tau*unlock,0],1.69*(1-unlock));
    if(finish){
      for(const i of five){
        const u=rise(t,265.2+i*.86,265.7+i*.86);
        o.flare(add(plaza,arc(233,(i-2)*.67,62)),91,colors[i],.9*u);
      }
      o.flare(add(plaza,[0,64,0]),128,gold,rise(t,268,270));
    }
  }
  function ceremony(o){
    const {put,t,flare}=o;
    const robe=memo('robe',()=>join(lathe([[30,0],[14,70],[23,80],[12,89]],10,W),
      at(drum(20,12,G),0,66,0),at(ball(14,A,10,6),0,99,0),at(drum(16,11,E),0,108,0),
      ...sides.map(d=>rod([d*18,77,0],[d*12,94,-24],5,G))));
    for(const i of five){
      const a=(i-2)*.67,u=rise(t,12+i*.48,18+i*.48),seatAt=add(plaza,arc(233,a,54));
      const p=add(plaza,arc(482-u*186,a,43));
      put(robe,p,[0,a,0]);
      put(memo('sash'+i,()=>join(brick(14,71,6,mats.paint(colors[i]),0,48,-24),
        brick(41,7,47,G,0,81),brick(26,3,31,G,0,121))),p,[0,a,0]);
      const g=mid(add(p,arc(-26,a,105)),seatAt,rise(t,19+i*.48,21+i*.48));
      put(jewel(i),g,[PI/2*rise(t,19+i*.48,21+i*.48),a,0],.7);
      flare(g,89,colors[i],.7);
      o.sparks(g,span(t,21+i*.48,23+i*.48),132,colors[i]);
    }
    const crowd=lite?memo('crowd',()=>join(at(drum(21,77,W,5),0,0,0),at(drum(15,27,G,5),0,83,0))):robe;
    for(let j=0;j<64;j++){
      const a=j*2.399;
      if(abs(sin(a))<.46||cos(a)<-.54)continue;
      put(crowd,add(plaza,arc(389+(j%2)*38,a,0)),[0,a,0],.36);
    }
  }
  function excavator(o,x,z){
    const {put,t}=o,u=sin(t*1.2);
    const rig=memo('digger',()=>join(brick(159,40,114,K),brick(134,39,92,G,0,38),
      brick(61,51,72,N,26,81),brick(70,8,79,G,26,111),...seq(5,i=>at(drum(17,126,I,8),i*31-62,0,-61,[PI/2,0,0]))));
    put(rig,[x,39,z]);
    const a=[x,109,z],b=[x+82,184+33*u,z],c=[x+166,51+27*u,z];
    put(rod(a,b,14,G));put(rod(b,c,12,G));put(rod([x+31,56,z],b,5,I));
    put(memo('bucket',()=>block(49,39,64,I)),c,[0,0,u*.4]);
    o.sparks(c,frac(t*.38),78);
  }
  // A warm veil for the dust, narrow glints on polished surfaces and
  // cooler shadows in the corners. No full-screen strobe on impact.
  function lens(c,X,Y,t){
    const a=c.createRadialGradient(0,0,241,0,0,hypot(X,Y));
    a.addColorStop(0,'#05091e00');a.addColorStop(.66,'#10072b14');a.addColorStop(1,'#04041b99');
    box(c,-X,-Y,2*X,2*Y,a);
    const cuts=[74,...groundCuts,groundEnd,158,177,188,197,201.8,206.6,211.4,216.2,221,229,242,259];
    for(const q of cuts){
      const u=1-rise(abs(t-q),0,.35);
      if(u)box(c,-X,-Y,2*X,2*Y,rgba('#151533',.52*u));
    }
  }
  function weather(o){
    const {c,X,Y,t}=o;
    const storm=windowed(t,36,46,49,55);
    for(let j=0;j<171;j++){
      const x=X*(2*frac(noise(j)+t*(.04+storm*.52))-1),y=Y*(noise(j+45)*2-1)+21*sin(t+j);
      line(c,[[x,y],[x+4+storm*148,y-2-storm*18]],rgba(ivory,.24+storm*.31),2+storm*4);
    }
    box(c,-X,-Y,2*X,2*Y,rgba('#ffbf6a',storm*.47));
  }
  const survey=[0,517,-2172],focus=[0,164,-1122];
  // A sun barge and stepped hanging gardens along the canal. The
  // small figures and waterfalls give the machinery a scale reference.
  function gardens(o){
    const {t,put,sprite,b}=o,life=1-windowed(t,34,43,254,262);
    if(life<=0)return;
    const barge=memo('barge',()=>join(
      at(plate([[-76,0],[-31,131],[0,175],[31,131],[76,0],[0,-91]],21,A,{fan:true}),0,0,0,[PI/2,0,0]),
      brick(101,11,144,E),brick(108,12,158,G,0,79),
      ...sides.flatMap(d=>sides.map(e=>brick(8,71,7,G,d*41,41,e*63))),
      at(ball(37,E,12,6),0,82,0),at(drum(13,52,G),0,92,0)));
    const p=[-2584+178*(t>259?t-247:t),363+24*cos(t),-391];
    put(barge,p,[0,1.46,.06*sin(t)],1.17);
    for(let j=0;j<3;j++)o.flare(add(p,[-131-j*46,0,0]),48,gold);
    const wall=memo('gardens',()=>join(...seq(4,k=>join(
      at(stoneBlock(246,60,236),0,25+48*k,57*k),at(edging(254,21,240),0,34+48*k,57*k),
      brick(259,5,245,G,0,55+48*k,57*k)))));
    for(const d of sides)for(let j=0;j<4;j++){
      const a=[477*d,0,-2894+531*j];
      if(!o.visible(a,326))continue;
      const yaw=d*PI/2;
      put(wall,a,[0,yaw,0],life);
      for(let k=0;k<4;k++){
        const p=add(a,[d*(57*k-77)*life,(67+48*k)*life,0]);
        sprite(p,(x,y,z)=>{
          const r=min(9,z)*life;
          b.drawImage(papyrus(),x-138*r,y-56*r,276*r,99*r);
        },48*life);
      }
      for(const e of sides)put(palm(),add(a,[130*d,201,68*e],life),[0,j,0],life*1.27);
      // Cascades run down the front, breaking out into spray at the foot.
      for(let k=0;k<countFor(75,38);k++){
        const u=frac(noise(k)+t*.69),v=sin(PI*frac(4*u));
        const pos=add(a,[d*(96-228*u-v*27),223*(1-u),42*sin(k*7)],life);
        sprite(pos,(x,y,z)=>{
          const w=z*life;
          line(b,[[x,y],[x-12*d*w,y+22*w]],k%4?'#62eaff97':'#fffde1cd',min(27,6*w));
        });
      }
    }
  }
  const diveHeight=t=>660-548*rise(t,53.4,55.3);
  function ancient(b,c,X,Y,t){
    const up=rise(t,0,13),wide=windowed(t,20,27,31,35),dig=rise(t,49,53.35);
    const eye=mid(mid(mid([0,111,-3620],survey,up),[913*sin(t*.29),2749,-2367],wide),[0,diveHeight(t),plaza[2]],dig);
    const target=mid(mid(mid([0,112,-1778],focus,up),[0,260,0],wide),[0,69,plaza[2]],dig);
    const show=windowed(t,11,15,20,24);
    eye.splice(0,3,...mid(eye,[131*sin(t*.61),472,-1839],show));
    target.splice(0,3,...mid(target,[0,116,-1274],show));
    const night=windowed(t,34,41,49,56)*(.46+.38*sin(t*2.6));
    const o=stage(b,c,X,Y,t,eye,target,704,night,[{at:plaza,power:2,reach:233,col:gold}]);
    sky(o,night,rise(t,34,51));district(o);gardens(o);sundial(o,false);
    if(t<36)ceremony(o);
    if(t>22&&t<33)circuit(o,add(plaza,[0,59,0]),22,1.42);
    if(t>47)excavator(o,-512-940*(1-rise(t,47,51)),-1429);
    if(t>35&&t<55){
      for(let i=0;i<42;i++){
        const p=arc(585+noise(i)*1060,i*2.4);
        o.sparks(p,span(t,35+i*.35,39+i*.35),270,'#ffbd76',28);
      }
    }
    o.end();weather(o);
  }

  // Match the camera to the normal of the dial before its centre opens.
  // The moving aperture then reveals the lock down the actual shaft.
  function descend(b,c,X,Y,t,key,sc){
    b.save();
    if(t<55.3){
      const radius=140*rise(t,53.35,54.26)*704/(diveHeight(t)-69);
      ring(b,0,0,radius+5,gold,9);ring(b,0,0,radius+14,ivory,2);
      b.beginPath();b.arc(0,0,radius,0,tau);b.clip();
    }
    const twist=rise(t,66,69),depart=rise(t,70,74),drop=rise(t,53.4,59.7);
    const distance=3720-2789*drop+1150*depart;
    const o=stage(b,c,X,Y,t,[0,0,-distance],origin,721,.74,
      [{at:[0,0,-290],col:gold,power:3,reach:402}]);
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#04071c','#0c3655','#070f2e'));
    glow(b,0,0,610,'#23979a',.46);
    const face=(a)=>vec.mul(turn(0,0,a),turn(-PI/2,0,0));
    // Gilded ribs recede through the bore. Traces of the five colours run
    // down them in the same order in which the jewels enter the lock.
    if(t<59){
      const collar=memo('shaft collar',()=>join(band(532,89,57,N,40),at(band(469,15,6,G,40),0,56,0),
        at(band(511,6,8,H,40),0,54,0),...seq(30,j=>brick(12,18,41,j%3?A:H,...arc(488,j*tau/30,49),[0,j*tau/30,0]))));
      for(let i=0;i<6;i++){
        const z=-3230+i*422;
        if(distance+z<90)continue;
        const a=t*.155+i*.29;
        o.put(collar,[0,0,z],face(a));
        for(const j of five){
          const r=j*tau/5+a,p=[471*sin(r),471*cos(r),z-73];
          o.put(jewel(j),p,[0,0,-r],.71);
          o.flare(p,108,colors[j],.65);
        }
      }
      const rail=memo('shaft rail',()=>join(brick(51,78,2260,E,0,487,-2250),
        brick(16,7,2260,H,0,480,-2250)));
      for(let j=0;j<15;j++)o.put(rail,origin,[0,0,j*tau/15]);
    }
    const hubZ=306;
    M.pin(b,o.P,[[-925,-925,hubZ],[925,-925,hubZ],[925,925,hubZ],[-925,925,hubZ]],intaglio());
    // Leave a quiet pool of blue behind the key's enamel.
    const dark=721*520/(distance+hubZ);
    disc(b,0,0,dark,'#061431');ring(b,0,0,dark,ivory,1.8);
    glow(b,0,0,dark*.66,'#216597',.6);
    for(let j=0;j<4;j++){
      const r=196+j*102,a=(j%2?1:-1)*(.06*t+twist*PI*.5);
      o.put(gear(r,20+j*8),[0,0,j*42],face(a));
      o.put(memo('rim'+r,()=>band(r+43,27,31,j%2?N:E)),[0,0,j*42],face(0));
    }
    for(let j=0;j<15;j++){
      const a=j*tau/15+twist;
      o.put(gear(114,17),[682*sin(a),682*cos(a),155],face(-t*.63));
    }
    for(const i of five){
      const a=i*tau/5+twist*PI/2,u=rise(t,59+i*.81,62+i*.81);
      const r=806-482*u,p=[r*sin(a),r*cos(a),-86];
      o.put(jewel(i),p,[0,(1-u)*PI*2,0],1.31);
      o.flare(p,174,colors[i]);o.sparks(p,span(t,62+i*.81,63+i*.81),128,colors[i]);
    }
    o.end();b.restore();
    const emerge=rise(t,56.4,59.7),s=(1.01-.53*depart)*emerge;
    sc.place(key,104*sin(twist*PI/2)*s,98*cos(twist*PI/2)*s,s,
      twist*PI/2-(1-emerge)*PI*1.5,emerge*(1-depart),.32*sin(twist*PI));
    glow(c,0,0,561,gold,.31*twist);
    for(let j=0;j<87;j++){
      const a=j*2.4,r=frac(noise(j)+t*.43)*675;
      disc(c,r*sin(a),r*cos(a),3,rgba(ivory,twist*.87));
    }
  }
  // Prepare a few rows per frame while still above ground. A timeline
  // seek straight into orbit completes the remaining rows synchronously.
  const earthMap=M.raster.slow(768,384,(u,v,q)=>{
      const h=M.fbm(8*u,5*v,6,8,712),cloud=M.fbm(12*u,12*v+4*h,5,12,247);
      const land=h>.53?(h>.59?[.31,.55,.32]:[.72,.56,.28]):[.035,.16+h*.51,.71];
      for(let i=0;i<3;i++)q[i]=lerp(land[i],1,max(rise(cloud,.44,.67),rise(abs(v-.5),.37,.46)));
  },96);
  const carrier=()=>memo('carrier',()=>join(
    brick(362,91,773,K),brick(321,52,742,I,0,61),brick(229,32,679,K,0,-54),
    ...sides.flatMap(d=>[brick(317,11,14,R,0,11,387*d),brick(28,79,821,I,153*d,41),
      brick(15,8,794,R,d*164,81),...seq(4,j=>at(drum(44,53,I,8),d*94,54,j*138-212))]),
    ...seq(12,i=>brick(150,11,15,i%3?A:R,0,93,309-i*56)),
    ...seq(8,i=>brick(42,31,58,I,181,-34,i*94-340))));
  const scout=()=>memo('scout',()=>join(
    at(plate([[-83,-31],[0,98],[83,-31],[0,4]],32,I,{fan:true}),0,0,0,[PI/2,0,0]),
    at(ball(24,K,8,4),0,11,21),brick(46,7,12,R,0,10,-16),
    ...sides.map(d=>brick(23,21,82,A,d*41,0,-8))));
  function fleet(o,breakup=0){
    const {put,t,flare,sparks}=o;
    for(const d of sides){
      const pos=[d*(257+1131*breakup),266+644*breakup*breakup,0];
      put(carrier(),pos,[.17*breakup,d*.6*breakup,d*breakup]);
      if(breakup<.1)for(let j=0;j<5;j++){
        const q=frac(t*.17+j*.2),go=rise(q,.71,1);
        const p=add(pos,[d*388*go,117+go*169,355-779*q-239*go]);
        put(scout(),p,[0,PI-d*.61*go,go*d],.55);
        flare(add(p,[0,0,31]),39,red);
      }
      for(let j=0;j<11;j++){
        const p=add(pos,[d*105,-63,318-j*62]);
        flare(p,51,red,.72);
        sparks(p,span(t,250+j*.44,253+j*.44),433,j%2?red:gold);
      }
    }
    for(let j=0;j<3;j++)put(gear(318-53*j,27,I),[0,175-35*j,0],[breakup*2,t*(j%2?.4:-.33),0],1-breakup);
    for(let j=0;j<countFor(12,5);j++){
      const p=arc(745+264*noise(j),j*2.4+t*.076,76+noise(j+4)*210+breakup*632*sin(j));
      put(scout(),p,[breakup*j,j*2.4+t*.076,breakup*7],1.1);
      flare(p,58,red);
    }
  }
  function orbit(b,c,X,Y,t,last){
    const far=last?rise(t,242,249):1-rise(t,74,86);
    const eye=mid([596,603,-812],[364,678,-2460],far);
    const o=stage(b,c,X,Y,t,eye,[0,180-379*far,0],725,1,[{at:[0,0,-263],col:last?gold:red,power:4}]);
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#03031a','#141240','#102445'));
    const stars=memo('starlight',()=>M.texture(1450,1000,g=>{
      for(let i=0;i<132;i++){
        const x=noise(i)*1540,y=701-x*.39+(noise(i+1)-.5)*334;
        glow(g,x,y,82+205*noise(i+47),i%2?'#913979':'#375adb',.083);
      }
      for(let i=0;i<1120;i++){
        const x=1450*noise(i),y=1000*noise(i+87),r=.4+1.6*noise(i+18)**4;
        disc(g,x,y,r,rgba(ivory,.29+noise(i+6)*.71));
        if(i%23===0)glow(g,x,y,13,'#83caff',.63);
      }
    }));
    b.drawImage(stars,-X-48+31*far,-Y-48,2*X+96,2*Y+96);
    glow(b,-X*.49,Y*.36,612,'#204084',.47);
    const globeAt=[0,-1230,0],surface=[0,-334,0];
    M.globe(b,o.P,globeAt,900,earthMap(),{turn:[.41,.001*t,0],L:o.L,air:'#46caff',airy:1.6,emit:.18,res:520});
    const hit=rise(t,249,256);
    fleet(o,hit);
    // In the high orbit shot, the temple lights trace the key on the surface.
    if(!last&&t>=152){
      const u=rise(t,152,156),center=surface;
      const outline=[[-110,135],[-145,185],[-90,225],[0,245],[90,225],[145,185],[110,135],[48,105],[48,-130],[75,-130],[75,-166],[48,-166],[48,-205],[0,-252],[-48,-205],[-48,105],[-110,135]];
      for(let j=0;j<outline.length-1;j++){
        const a=add(center,[outline[j][0],outline[j][1],-18]);
        const b=add(center,[outline[j+1][0],outline[j+1][1],-18]);
        o.ray(a,b,8,gold,u);
      }
      for(let i=0;i<5;i++)o.flare(add(center,arc(95,tau*i/5,155)),30,colors[i],u);
    }
    if(last){
      const u=rise(t,245,249);
      for(let i=0;i<5;i++){
        const a=add(surface,arc(182,tau*i/5,-23)),v=add(surface,arc(182,tau*(i+1)/5,-23));
        o.ray(a,v,13,colors[i],u);o.flare(a,97,colors[i],u);
      }
      o.ray(surface,[0,1833,0],86,gold,rise(t,248,251));
      o.flare([0,182,0],762,gold,windowed(t,248,251,254,259));
      o.sparks([0,177,0],span(t,249,258),1530,gold,312);
      for(let j=0;j<48;j++)if(hit)o.ray(arc(hit*2184,tau*j/48,145),arc(hit*2184,tau*(j+1)/48,145),16,ivory);
    }else{
      for(let j=0;j<7;j++)o.put(press(),arc(186,j*2.4,119-544*rise(t,80+j*.81,84+j*.81)),origin,.19);
    }
    o.end();
  }
  const press=()=>memo('press',()=>join(drum(323,112,K,20),at(drum(281,32,I),0,-31,0),
    at(band(301,25,18,R),0,-23,0),at(drum(88,705,I),0,96,0),
    ...seq(18,i=>at(join(brick(61,179,65,I),brick(56,143,8,K,0,4,33),
      brick(48,15,14,A,0,72,34),brick(57,24,71,A,0,-77),
      ...seq(countFor(6,2),j=>brick(34,8,8,lite||j%3===0?R:I,0,46-j*countFor(16,48),38)),
      ...sides.map(d=>brick(5,132,6,G,d*26,2,37))),...arc(313,i*tau/18,36),[0,i*tau/18,0])),
    at(band(241,14,11,R),0,-34,0),at(band(121,11,15,R),0,-44,0),
    ...seq(24,j=>brick(18,11,111,I,...arc(180,tau*j/24,-32),[0,tau*j/24,0])),
    ...seq(6,j=>at(drum(109,37,K),0,156+j*94,0))));
  const furnace=()=>memo('mill',()=>join(brick(279,285,234,K,0,141),brick(296,26,261,I,0,269),
    brick(183,166,17,R,0,103,-118),brick(196,31,31,A,0,197,-126),
    ...sides.flatMap(d=>[brick(22,168,19,I,d*91,88,-131),at(drum(44,224,I,10),d*81,233,0),
      at(drum(46,14,R),d*81,421,0),...seq(countFor(7,3),j=>brick(14,91,20,I,125*d,104,99-j*countFor(32,96)))])));
  const belt=()=>memo('belt',()=>join(brick(93,28,62,I),brick(91,5,9,A,0,15,26)));
  const chunk=()=>memo('stone',()=>block(69,62,51,S));
  function mill(o,base,start,d){
    const {t,put,sparks,flare}=o,u=rise(t,start,start+2.5),cut=rise(t,173,182);
    const p=add(base,[d*cut*854,2581*(1-u)-257*cut*cut,0]);
    if(cut===1||!o.visible(add(p,[0,161,-433]),911))return;
    put(furnace(),p,[0,0,-d*cut*1.8]);
    if(u>.94)shade(o,base,143,255);
    flare(add(p,[0,97,-158]),227,red,.9);
    sparks(base,span(t,start+2.3,start+5),518);
    if(u<.92)return;
    if(t>=140&&t<158)return; // dormant production lines under the press
    if(lite&&cut>0)return; // once sheared off, the housing is what reads from above
    const build=rise(t,start+2,start+6);
    const conveyor=lite&&t<95;
    if(conveyor)for(let k=0;k<5;k++)
      put(memo('bed',()=>brick(217,31,192,I)),add(p,[0,51,-227-k*190]),origin,build);
    for(let j=conveyor?1:0;j<15;j+=conveyor?3:1)for(const e of sides){
      const q=frac(t*.26+j/15),dist=(e>0?q:1-q)*951*build;
      const pt=add(p,[e*58+sin(q*6)*cut*165,51+cut*803*sin(q*PI+j*.7),-133-dist]);
      if(!conveyor)put(belt(),pt,[cut*j,0,cut*j],build);
      if(j%3===1&&build===1){
        put(e<0?chunk():scout(),add(pt,[0,56,0]),[cut*j,PI,cut*j],e<0?.92:.54);
        if(e>0)flare(add(pt,[0,61,-17]),51,red);
      }
    }
    const arm=add(p,[0,63,-1052*build]),a=t*2.3;
    put(gear(132,19,I),arm,[PI/2,0,a],build);
    for(const d of sides){
      const pivot=add(arm,[d*128,59,0]);
      const end=add(pivot,[-d*(71+29*cos(a)),43*sin(a)-16,0]);
      put(rod(pivot,end,12,G));
      put(chunk(),end,[0,0,a],.47);
    }
    sparks(arm,frac(t*.71),148);
    for(let j=0;j<14;j++){
      const q=frac(j/14+t*.53);
      o.sprite(add(p,[81+64*sin(4*q),450+q*334,q*91]),(x,y,z)=>glow(o.b,x,y,128*z,'#282031',1-q));
    }
  }
  // Ground decals are clipped in camera space, so the canal, road and
  // shadows may pass under the camera without folding behind the horizon.
  function floorPatch(o,points,color){
    const v=space.clipNear(points.map(o.P.view),o.P.near);
    if(v.length>2)poly(o.b,v.map(o.P.screen),color);
  }
  function shade(o,p,r,h){
    const [x,,z]=p;
    floorPatch(o,[[x-r,0,z-r],[x+r,0,z-r],[x+r+h,0,z+h*.8-r],
      [x+r+h,0,z+h*.8+r],[x-r+h,0,z+h*.8+r],[x-r,0,z+r]],'#37153163');
    floorPatch(o,seq(16,i=>add([x,0,z],arc(1.39*r,tau*i/16))),'#40192935');
  }
  function avenues(o,rev,age){
    for(let j=0;j<62;j++){
      const p=arc(810+noise(71+j)*2562,j*2.4),w=128+noise(j)*292;
      floorPatch(o,seq(12,k=>add(p,arc(w*(.8+noise(k+j)*.29),k*tau/12))),j%2?'#ffda8438':'#942a281c');
    }
    for(const r of [612,893,1318,1491,1860]){
      for(let i=0;i<52;i++){
        const a=i*tau/52+rev*PI/2,b=a+.117;
        floorPatch(o,[arc(r,a),arc(r,b),arc(r+76,b),arc(r+76,a)],rgba(i%4?'#8b4b42':'#412c43',.73-.55*age));
        floorPatch(o,[arc(r,a),arc(r,b),arc(r+8,b),arc(r+8,a)],rgba(ivory,1-age*.71));
      }
    }
    for(const p of stations)shade(o,p,146,360-180*age);
    shade(o,origin,430,385);shade(o,plaza,291,31);
    for(let j=0;j<13;j+=3)if(j!==3&&j!==6)for(const d of sides)shade(o,[d*274,0,-602-190*j],92,158);
  }

  // The sunken city lifts its five hoists in turn. The hoist, the crystal
  // and both ends of every span of light all use the same moving seat.
  function relayAt(t){
    const current=min(4,floor((t-groundStart)/shot));
    const phase=groundCuts.map(start=>span(t,start,start+shot));
    const centres=phase.map((q,i)=>mid(seat(i,t),stations[i],rise(q,.07,.46)));
    return {current,phase,centres};
  }
  const bearing=i=>(i-2)*tau/5;
  const pedestal=()=>memo('solar pedestal',()=>join(
    at(stoneBlock(322,78,238),0,39,0),brick(334,11,252,G,0,73),
    brick(262,38,170,E,0,84),brick(279,10,182,A,0,122)));
  const strut=()=>memo('solar piston',()=>join(
    at(drum(59,254,N),0,-254,0),...seq(5,j=>at(drum(65,11,G),0,-28-j*48,0))));
  const cradle=()=>memo('solar cradle',()=>join(
    brick(462,29,73,A,0,-244),brick(481,11,84,G,0,-224),
    ...sides.flatMap(d=>[brick(31,223,55,E,d*219,-221),
      brick(9,176,9,H,d*219,-196,-31),at(drum(32,76,G,10),d*219,0,-38,[PI/2,0,0]),
      at(drum(17,9,N,8),d*219,0,-46,[PI/2,0,0])])));
  function sunTemple(o,i,relay){
    const {put,flare,t}=o,p=relay.centres[i],q=relay.phase[i];
    const front=bearing(i)+PI,frame=turn(0,front,0);
    const ground=[p[0],0,p[2]],base=(x,y,z)=>add(ground,app(frame,[x,y,z]));
    const local=(x,y,z)=>base(x,p[1]+y,z);
    const charge=rise(q,.04,.55),near=i===relay.current;
    put(pedestal(),ground,frame);
    // The brass socket telescopes into the stone. Never draw the buried
    // stem below the plinth, even from the low angles on the outer ring.
    const stem=p[1]-244-125;
    if(stem>0)put(strut(),local(0,-244,0),vec.mul(frame,[1,0,0,0,stem/254,0,0,0,1]));
    put(cradle(),p,frame);
    const rotor=spin=>vec.mul(frame,vec.mul(turn(0,0,spin),turn(PI/2,0,0)));
    put(gear(199,24),p,rotor(PI*charge+i));
    put(prism(i),p,frame);
    put(jewel(i),local(0,0,-16),frame,1.06);
    flare(local(0,0,-30),156,colors[i],.22+.54*charge);

    if(i===0){
      // Five gilded tips stand in an open fan behind the blue triangle.
      const tower=memo('sun needle',()=>join(at(stoneBlock(70,283,70),0,141.5,0),
        brick(76,16,76,E,0,267),brick(79,7,79,G,0,282),
        brick(14,211,6,E,0,30,-36),brick(5,174,8,H,0,49,-36),
        at(lathe([[55,0],[0,98]],4,G),0,289,0,[0,PI/4,0])));
      for(const j of five){
        const v=j-2,x=183*v,z=446-v*v*95,u=rise(q,.06+abs(v)*.055,.45+abs(v)*.055);
        const h=(2.12-.54*abs(v))*u,foot=base(x,0,z);
        if(h)shade(o,foot,51*h,108*h);
        put(tower,foot,frame,h);
        const tip=base(x,387*h,z);
        flare(tip,90,gold,u);
        if(near)o.ray(tip,p,6,gold,rise(q,.41+.043*abs(v),.6+.043*abs(v)));
      }
    }else if(i===1){
      const pool=memo('sun pool',()=>join(drum(137,42,D),at(band(141,14,12,G),0,39,0),
        at(drum(128,6,E),0,40,0),at(band(92,6,3,C),0,46,0)));
      for(const d of sides){
        const foot=base(352*d,0,6);
        put(pool,foot);
        if(!charge)continue;
        // Streams rise from the two basins, arch over the yoke and
        // pour through the square. Each ribbon shares a continuous path.
        const stream=v=>base(d*(352*(1-v)+139*sin(PI*v)),48+(p[1]-48)*v+351*sin(PI*v),6+64*sin(PI*v));
        const fill=rise(q,.14,.65),n=near?countFor(23,15):9;
        for(let j=0;j<n;j++){
          const a=stream(fill*j/n),b=stream(fill*(j+1)/n);
          const A=o.P.proj(a),B=o.P.proj(b);
          if(!A||!B)continue;
          o.items.push({d:(A[2]+B[2])/2,draw:()=>{
            const w=21*o.P.f/A[2];
            line(o.b,[A,B],'#24deff69',w*1.65);line(o.b,[A,B],'#b8ffffbf',w*.47);
          }});
        }
        for(let j=0;j<(near?countFor(90,40):8);j++){
          const v=frac(noise(j)+t*(.5+.12*noise(j+33)));
          if(v>fill)continue;
          const a=add(stream(v),[32*sin(j*15),33*cos(j),29*sin(j)]);
          o.sprite(a,(x,y,z)=>disc(o.b,x,y,max(1,z*(2+noise(j)*6)),j%3?blue:ivory));
        }
      }
    }else if(i===2){
      // The shards settle outside the pink circle. None crosses its face.
      const mirror=memo('solar mirror',()=>join(plate([[-41,-28],[41,-28],[0,57]],10,G),
        at(plate([[-30,-21],[30,-21],[0,43]],5,mats.metal('#ffcde9',{emit:.36})),0,0,-3)));
      const n=countFor(24,16);
      for(let j=0;j<n;j++){
        const a=j*tau/n,swirl=rise(q,.04,.71),u=rise(q,.06+.14*noise(j),.54+.16*noise(j));
        const v=a+tau*swirl,r=306+22*sin(t*2+j)*u;
        const pt=mid(base(460*sin(a),46,312+240*cos(a)),local(r*sin(v),r*cos(v),54),u);
        put(mirror,pt,vec.mul(frame,turn(0,PI*4*u,-v)),.15+.85*u);
        flare(pt,56,colors[i],.64*u);
      }
    }else if(i===3){
      const kiln=memo('sun kiln',()=>join(at(stoneBlock(128,328,136),0,164,0),
        brick(84,264,8,N,0,38,-70),brick(36,236,9,R,0,52,-75),
        brick(155,32,161,A,0,322),brick(166,12,168,G,0,350),
        at(band(64,22,78,I),0,362,0),at(drum(53,16,R),0,431,0)));
      for(const d of sides){
        const x=d*(311+92*charge),foot=base(x,0,28),tip=base(x,447,28);
        shade(o,foot,79,174);put(kiln,foot,frame);
        flare(tip,231,red,charge*.81);
        if(near&&charge){
          for(let j=0;j<4;j++)o.sparks(tip,frac(t*.66+j*.25),charge*122,gold,countFor(15,8));
          o.ray(tip,p,13,gold,rise(q,.42,.64));
        }
      }
    }else{
      for(let j=0;j<3;j++){
        const r=277+j*59,spin=(j%2?-1:1)*rise(q,.04+j*.06,.62+j*.06)*PI;
        const hoop=memo('orbit hoop'+j,()=>join(band(r,14,16,j===1?E:G,countFor(44,24)),
          at(band(r-12,5,5,H,countFor(44,24)),0,14,0),
          ...seq(10,k=>brick(19,29,31,k%2?G:R,...arc(r-7,k*tau/10),[0,k*tau/10,0]))));
        const u=rise(q,.06+j*.07,.48+j*.06),v=sin(PI*u);
        const hinge=turn(.31*v,(j-1)*.39*v,0);
        const rotation=vec.mul(frame,vec.mul(hinge,turn(0,0,spin)));
        put(hoop,local(0,0,56),vec.mul(rotation,turn(-PI/2,0,0)),u);
      }
    }
  }
  // The eclipsing gear and the source of the first ray share the sun's
  // projection, including during the pull up above the last temple.
  function eclipseDisk(o,sun,cover){
    const {P,t,b,put}=o;
    const facing=turn(-P.pitch,P.yaw,0),depth=1990;
    const point=(x,y)=>add(P.pos,app(facing,[x*depth/P.f,-y*depth/P.f,depth]));
    const body=memo('eclipse body',()=>join(drum(318,24,K,48),at(band(322,12,30,H,48),0,0,0),
      at(band(284,9,32,A,40),0,0,0),...seq(18,j=>brick(39,22,45,A,...arc(326,tau*j/18),[0,tau*j/18,0]))));
    const [x,y]=sun;
    glow(b,x,y,334,ivory,.77);glow(b,x,y,143,gold,.9);
    for(let j=0;j<54;j++){
      const a=t*.06+j*tau/54,r=86+94*noise(j);
      line(b,[[x+52*sin(a),y+52*cos(a)],[x+r*sin(a),y+r*cos(a)]],rgba(ivory,.11*cover),1.7);
    }
    disc(b,x,y,62,ivory);
    const axle=vec.mul(turn(0,0,t*.12),turn(-PI/2,0,0));
    put(body,point(x+166*(1-cover),y),vec.mul(facing,axle),depth/3200);
    // Paint the sky layer before the architecture. The gear is always
    // at infinity relative to the city, even on the high crane shot.
    paint(o.items);o.items.length=0;
    return point(x,y);
  }
  function solarMission(b,c,X,Y,t){
    const relay=relayAt(t),{current:i,centres}=relay,p=centres[i],q=relay.phase[i];
    // Look inward from outside the pentagon. Adjacent spans always
    // recede from this camera, including on the narrow phone stage.
    const wide=i===4?rise(q,.54,.95):0;
    const a=bearing(i)+(q-.5)*.94,near=sin(PI*q);
    const eye=mid(add(p,arc(1196-397*near,a,104+104*sin(PI*(q-.21)))),[368,3080,-2150],wide);
    const target=mid(add(p,[0,48-60*near,0]),[0,326,0],wide);
    const cover=rise(t,groundStart,groundEnd-6),night=.14+.55*cover;
    const o=stage(b,c,X,Y,t,eye,target,692,night,[{at:p,col:colors[i],power:1.47,reach:374}]);
    const h=o.P.horizon;
    const sun=[min(X*.39,479)-57*(q-.5),min(h-212,max(122-Y,h-337+83*near))];
    sky(o,night,0,true);
    const source=eclipseDisk(o,sun,cover);
    if(i===0&&q<.99)o.ray(source,p,16*(1-rise(q,.78,.99)),gold);
    district(o,relay);
    for(let j=0;j<=i;j++){
      const from=centres[j],to=centres[(j+1)%5],u=rise(relay.phase[j],.60,.87);
      if(!u)continue;
      o.ray(from,to,14,colors[j],u);
      o.flare(mid(from,to,u),124,colors[j],.76);
      const k=frac(t*.72+j*.13);
      o.flare(mid(from,to,k*u),58,ivory);
      o.sparks(to,span(relay.phase[j],.87,.99),117,colors[j],34);
    }
    if(wide){
      const close=rise(q,.87,.96);
      for(const j of five)o.flare(centres[j],330,colors[j],close);
    }
    o.end();weather(o);
  }
  // The robot and the levers have one set of contact points. A lever tip
  // follows its fist both when it takes the weight and when it turns.
  const rig=n=>memo('robot'+n,()=>M.robotRig(n));
  const look=()=>memo('look',()=>M.robotLook());
  function pilot(o,place){
    const {t,b,P,L,opts,items,put,flare}=o;
    const dock=rise(t,159,165),pull=windowed(t,166,175,181,186);
    const catchRay=windowed(t,187,194,225,231),aim=rise(t,230,237);
    const r=rig(t<165?15:16);
    const pose1={root:[0,-.37*pull,.06*sin(t)*pull],
      legL:[-.51*pull,0,.23],shinL:[.81*pull,0,0],legR:[-.25*pull,0,-.26],
      head:[-.27*catchRay,0,0]};
    for(const d of sides){
      const s=d<0?'R':'L';
      pose1['arm'+s]=[.31+pull*.68+.85*catchRay+1.96*aim,0,d*(.58-.36*pull-.32*catchRay)];
      pose1['fore'+s]=[.27+.51*pull+.24*catchRay,0,d*(-.38-.78*catchRay)];
    }
    const J=r.solve(place,pose1);
    for(const item of r.faces(b,P,place,pose1,L,{...opts,look:look(),J}))items.push(item);
    const elbows=[];
    for(const d of sides){
      const s=d<0?'R':'L';
      const a=r.point(J,'fore'+s,[87*d,266,-29]),hand=J['hand'+s].at;
      elbows.push(a);
      if(t<165){
        // The loose guards are already in bone space. Interpolate to
        // the elbow hinge itself, including orientation, to seat them.
        const hinge=J['fore'+s],left=1-dock;
        const p=add(hinge.at,[d*left*(116+37*sin(t)),left*224-106*sin(PI*dock),-91*left]);
        const R=vec.mul(hinge.R,turn(-.44*left,0,d*left*tau));
        const guard=memo('guards',()=>M.robotRig([16])).bones['fore'+s];
        for(const f of faces(b,P,guard,{at:p,R,scale:1+1.4*left},null,{...opts,look:look()}))items.push(f);
        flare(p,89,blue,.39*left);
      }
      o.sparks(a,span(t,164.8,166.6),141);
      flare(a,92,blue,windowed(t,164,165,166,168));
      if(t<181){
        const joint=[d*284,54,-132];
        const tip=mid([d*288,372,-135],hand,windowed(t,164,168,176,180));
        put(rod(joint,tip,13,A));put(rod(mid(joint,tip,.5),tip,8,H));
        put(gear(61,12),joint,[PI/2,d*pull*PI,0]);put(memo('handle',()=>ball(23,G,8,6)),tip);
      }
    }
    return mid(...elbows,.5);
  }
  // The guard sockets sit on the same blue-and-gold floor as the five
  // sun stones. Keep the wheel behind them on its axle throughout the pull.
  function vault(o){
    const {b,t,X,Y,P,put,flare}=o;
    const pull=rise(t,168,176),seat=rise(t,161,165);
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#04051e','#074059','#080d25'));
    const corona=P.proj([0,403,588]);
    glow(b,...corona.slice(0,2),690,'#15aaab',.65);
    // A continuous gallery supports the columns and frames the open sky.
    // Leave the camera side open for the close-up of the latches.
    const gallery=memo('vault gallery',()=>{
      const ledge=(r,w,y,h,m)=>lathe([[r-w,y],[r,y],[r,y+h],[r-w,y+h],[r-w,y]],
        countFor(32,16),m,{hard:true,from:PI/2-2.08,to:PI/2+2.08});
      return join(ledge(967,231,-231,253,N),ledge(975,269,-8,23,G),ledge(944,239,-94,37,E),
        ledge(968,274,845,177,N),ledge(979,287,825,21,G),ledge(979,287,1016,22,G));
    });
    put(gallery);
    const column=memo('vault column',()=>join(
      at(stoneBlock(125,726,118),0,390,0),brick(87,700,132,N,0,34),
      brick(38,677,138,E,0,52),brick(6,658,142,H,0,59),
      ...seq(4,j=>at(edging(147,46,150),0,j*215+25,0)),
      brick(167,55,170,A,0,733),brick(189,17,193,G,0,782),
      brick(181,225,180,N,0,799),brick(207,27,212,G,0,1011)));
    for(const d of sides)for(let j=0;j<4;j++){
      const a=d*(.78+j*.36),p=arc(856,a);
      put(column,p,[0,a,0]);
      flare(add(p,arc(-95,a,682)),167,gold,.43);
    }
    // Two filigree rings, a dark centre for the head and no rear axle
    // passing through the figure as the camera circles the dais.
    for(let j=0;j<2;j++){
      const a=(j?1:-1)*(.094*t+pull*1.19);
      const frame=vec.mul(turn(0,0,a),turn(-PI/2,0,0));
      const halo=memo('nimbus'+j,()=>{
        const r=336+61*j;
        return join(band(r,33,17,j?N:E,48),band(r+3,6,21,G,48),band(r-30,5,23,G,48),
          ...seq(32,k=>brick(8,5,k%4?12:27,k%4?G:H,...arc(r-17,k*tau/32,18),[0,k*tau/32,0])));
      });
      put(halo,[0,417,589+26*j],frame);
    }
    for(let j=0;j<5;j++){
      const a=j*tau/5+pull*PI,p=arc(332,a,21);
      put(jewel(j),p,[PI/2,a,0]);
      flare(add(p,[0,24,0]),126,colors[j],.25+.66*pull);
    }
    // The deck and its bevel stay under the soles, even at the lowest
    // angle. Paint from the bottom up to avoid slicing a tilted surface.
    const ground=P.horizon+334;
    box(b,-X,ground-149,2*X,Y-ground+149,fade(b,0,ground-149,0,ground+79,'#050e2500','#050e25ef','#050e25'));
    M.pin(b,P,[[-410,0,-410],[410,0,-410],[410,0,410],[-410,0,410]],intaglio(),
      {nu:2,nv:countFor(16,10),steady:true});
    for(const r of [174,146,122])floorPatch(o,seq(20,j=>arc(r,tau*j/20)),'#020c272e');
    put(memo('rim of dais',()=>join(band(446,35,21,E,56),at(band(450,7,21,G,56),0,2,0))),[0,-20,0]);
    // Top light falls through openings in the cornice. The five blue
    // shafts are painted in depth behind the armour.
    for(const j of five){
      const p=P.proj([(j-2)*235,849,651]),q=P.proj([(j-2)*289,0,244]);
      const w=44+seat*18;
      poly(b,[[p[0]-12,p[1]],[p[0]+12,p[1]],[q[0]+w,q[1]],[q[0]-w,q[1]]],
        fade(b,p[0],p[1],q[0],q[1],'#fffada65','#50fff624','#1bc6ff00'));
    }
    pilot(o,{});
    for(let i=0;i<countFor(145,75);i++){
      const v=frac(t*(.08+noise(i)*.14)+noise(i+3));
      const p=arc(210+noise(i+9)*325,i*2.4+t*.23,601*v);
      o.sprite(p,(x,y,z)=>disc(b,x,y,min(4,1.55*z),rgba(ivory,.71*sin(PI*v))));
    }
  }
  function worldCamera(t){
    if(t<177){
      const closer=windowed(t,161,165,170,176);
      return [[188*sin(.42*t),323+85*cos(.53*t),-805+262*closer],[0,267,0],654];
    }
    if(t<188){
      const a=rise(t,177,188);
      return [[2874*cos(a*2),493+990*a,-3956],[0,217+472*sin(PI*a),-536],676];
    }
    if(t<197){
      const a=rise(t,188,196);
      return [[-642+995*a,432+325*(1-a),-1934],[0,517,-1012],679];
    }
    if(t<221){
      const j=min(4,floor((t-197)/4.8)),q=frac((t-197)/4.8);
      const p=seat(j,t);
      // Stay outside the pentagon. Both neighbouring beams recede
      // from the eye, so neither can pass through the near plane.
      const azimuth=(j-2)*tau/5+(q-.5)*.66;
      const offset=arc(827-406*sin(PI*q),azimuth,124+63*sin(t*.9));
      return [add(p,offset),p,617];
    }
    if(t<229){
      const q=rise(t,221,229);
      return [[1267*sin(q*PI),3616,-1267*cos(q*PI)],[0,276,0],659];
    }
    const q=rise(t,229,242);
    return [[2164*sin(q*PI*1.3),411+605*q,-3300+1610*sin(PI*q)],[0,704+271*q,0],709];
  }
  const core=M.raster.slow(384,192,(u,v,q)=>{
    const h=M.fbm(9*u,9*v,6,9,675);
    q[0]=1;q[1]=.15+h*1.33;q[2]=rise(h,.33,.77);
  },32);
  function weapon(b,c,X,Y,t){
    const [eye,target,f]=worldCamera(t);
    const slam=windowed(t,191,192,192.2,194);
    eye[0]+=slam*22*sin(t*33);
    const a=rise(t,226,236),sun=[0,603+a*516,0];
    const o=stage(b,c,X,Y,t,eye,target,f,(t<177?.55:.8)-.56*a,[
      ...(t<177?[{at:[-203,522,-310],col:'#ffdb97',power:1.48,reach:330},
        {at:[165,320,-198],col:'#7ccaff',power:1.25,reach:231}]:[]),
      {at:[0,442,-1120],power:.42+slam*.81,reach:391,col:blue},
      {at:sun,power:6*a,reach:1133,col:gold},
      {at:seat(clamp(floor((t-197)/4.8),0,4),t),col:ivory,power:2,reach:400}]);
    if(t<177)vault(o);
    else{
      sky(o,.74-.56*a);district(o);
      const crank=rise(t,177,186),pressY=246+3011*crank;
      if(t<197){
        for(const i of [0,1,3,4])mill(o,[-857+i*718,0,-841+i*309],87,i%2?1:-1);
        if(t<188)for(let k=0;k<3;k++)o.put(gear(663+k*486,62),[0,-28+k*8,0],[0,crank*(k%2?-1:1)*PI/2,0],1-rise(t,185,188));
        o.put(press(),[0,pressY,-1046],[0,t*.17,0],5.25);
        for(let j=0;j<15;j++)o.sparks(arc(961,j*2.4),span(t,177+j*.36,181+j*.36),682);
      }
      const recoil=rise(t,191,195);
      const place={z:-957+84*recoil,y:29-811*(1-rise(t,178,185)),scale:1.46};
      o.put(memo('deck',()=>join(drum(231,78,E,24),at(band(236,24,16,G),0,67,0))),
        [0,place.y-78,place.z]);
      const source=pilot(o,place);
      const outlet=[0,pressY-144,-1046];
      if(t>188&&t<227){
        o.ray(outlet,source,60,red,rise(t,188,191.5));
        o.flare(source,195,blue,.62*windowed(t,191,192,195,198));
        o.sparks(source,span(t,191.3,194.6),381);
        for(const d of sides)o.sparks([d*92,36,-911],span(t,191,196),346,blue);
      }
      if(t>=193&&t<231)circuit(o,source,193,4.8);
      if(t>190&&t<199){
        for(const d of sides){
          const amount=rise(t,191,192),v=add(source,[d*144,-21,18]);
          o.ray(v,source,23,blue,amount);
          o.flare(v,99,blue,.59*amount);
        }
      }
      if(a){
        const p=o.P.proj(sun);
        if(p)o.items.push({d:p[2],draw:()=>{
          glow(b,p[0],p[1],822*a*f/p[2],gold,.86);
          M.globe(b,o.P,sun,281*a,core(),{turn:[t*.29,t*.64,0],emit:1.36,air:gold,airy:1.3});
        }});
        for(let j=0;j<3;j++){
          o.put(gear(337+j*57,41),sun,[1.41*sin(t*.91+j)* (1-rise(t,235,240)),t*.91+j,.55*cos(t+j)],a);
        }
        o.ray(hub,sun,129,gold,a);
        o.ray(sun,[0,5167,0],192,gold,rise(t,238,241));
        o.sparks(sun,span(t,237,242),1361,ivory,346);
      }
    }
    o.end();weather(o);
  }
  function home(b,c,X,Y,t){
    const u=rise(t,259,264),near=windowed(t,264,267,270,272);
    const eye=mid(mid([0,1805,-3724],survey,u),[0,681,-1594],near);
    const target=mid(mid([0,353,0],focus,u),plaza,near);
    const o=stage(b,c,X,Y,t,eye,target,704);
    sky(o,0);district(o);gardens(o);sundial(o,true);
    excavator(o,-472,-1429);
    o.end();weather(o);
    if(t>265.3)scarab(o);
  }
  // Enamel wing cases lift first, then the thin flight feathers fan
  // out underneath. The jewel on its back is the sun on the dial.
  function scarab(o){
    const {t,c,P,X,Y}=o;
    const p=P.proj(add(plaza,[0,97,0]));
    if(!p)return;
    const lift=rise(t,267,270),leave=rise(t,270,273.7),open=rise(t,266.4,268.8);
    const wingbeat=sin(t*14)*(.14+.34*leave)*open;
    const x=p[0]+115*sin(PI*lift)-.38*X*sin(PI*leave);
    const y=p[1]+lift*(-93+17*sin(t*3))-leave*(Y+42);
    const s=rise(t,265.3,267)*(.48+.69*lift)*(1-.84*leave);
    if(!s)return;
    const shell=fade(c,-38,-40,47,36,'#0f294f','#17d8cc','#046893','#102b50');
    const brass=fade(c,-68,-77,45,72,'#ef9227','#ffffb3','#ffb339','#a7501a','#fff083');
    glow(c,x,y,s*304,gold,.49);
    pose(c,x,y,s,.46*sin(PI*lift*2)-.45*sin(PI*leave*2));
    for(const d of sides){
      c.save();c.scale(d,1);
      for(let j=0;j<3;j++){
        const a=-52+j*43;
        line(c,[[17,a*.5],[46,a],[55+6*sin(t*5+j),a*1.26]],'#5b2315',8);
        line(c,[[17,a*.5],[46,a],[55+6*sin(t*5+j),a*1.26]],gold,3);
      }
      c.save();c.translate(20,-27);c.rotate((1-open)*1.23+wingbeat*.38);
      c.scale(.2+.8*open,1+wingbeat);
      for(let j=0;j<9;j++){
        const a=j*.099-1.01,l=201-11*j;
        c.save();c.rotate(a);
        const ink=fade(c,0,0,l,0,'#0e294d',j%2?'#169fbb':'#33c7ac','#0a477b');
        c.beginPath();c.moveTo(2,-8);c.quadraticCurveTo(l*.65,12,l,44);
        c.quadraticCurveTo(l*.81,62,l*.51,40);c.lineTo(0,11);
        c.closePath();c.fillStyle=ink;c.fill();c.strokeStyle=gold;c.lineWidth=3;c.stroke();
        line(c,[[l*.39,20],[l*.8,39]],'#fff8adad',2);
        c.restore();
      }
      c.beginPath();c.moveTo(-6,1);c.bezierCurveTo(41,-33,79,-6,95,-42);
      c.bezierCurveTo(69,61,0,54,-6,1);c.fillStyle=shell;c.fill();c.strokeStyle=brass;c.lineWidth=5;c.stroke();
      for(let j=0;j<5;j++)disc(c,22+j*12,16-j*j*1.6,3.4,ivory);
      c.restore();c.restore();
    }
    const oval=(y,w,h,col)=>{
      c.beginPath();c.ellipse(0,y,w,h,0,0,tau);c.fillStyle=col;c.fill();c.strokeStyle=brass;c.lineWidth=4;c.stroke();
    };
    oval(9,36,53,shell);oval(-36,26,22,'#102c57');
    line(c,[[0,-18],[0,57]],brass,4);
    for(const d of sides){
      line(c,[[d*12,-48],[d*25,-69],[d*17,-83]],gold,5);
      disc(c,d*17,-40,3,ivory);
    }
    disc(c,0,-81,17,'#f68a19');ring(c,0,-81,17,brass,3);
    disc(c,-5,-86,7,ivory);ring(c,0,1,21,brass,4);
    poly(c,marks(4,18),'#ed4041',ivory,1.6);
    glow(c,0,-81,65,gold,.64);
    c.restore();
  }
  let held;
  function bridge(b,c){
    const page=pageLayer();
    if(!page)return;
    const host=svgEl('foreignObject',{width:innerWidth,height:innerHeight},page);
    const pic=document.createElement('canvas');
    pic.width=b.canvas.width;pic.height=b.canvas.height;
    pic.style.cssText='width:100%;height:100%;display:block';
    for(const plane of [b,c])pic.getContext('2d').drawImage(plane.canvas,0,0);
    host.appendChild(pic);held=()=>page.remove();setTimeout(held,4000);
  }
  function play(start,ms,pieces,rotor){
    const sc=theatre(),{X,Y}=sc;
    const key=rotor&&sc.vector(root.SentaiKeys.renderKey('ohranger','after'),-120,-228,240,545);
    for(const p of pieces)p.style.visibility='hidden';
    let last;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(held){held();held=null;}
      const t=start+s*(start===ACT2?(ACT3-ACT2)*1000/ms:1);
      last=[b,c];
      if(t>3&&t<74)earthMap.steps.pop()?.();
      if(t>159&&t<225)core.steps.pop()?.();
      if(key)sc.place(key,0,0,1,0,0);

      if(t<74){
        if(t<55.3)ancient(b,c,X,Y,t);
        if(t>53.35)descend(b,c,X,Y,t,key,sc);
      }
      else if(t<groundStart)orbit(b,c,X,Y,t,false);
      else if(t<groundEnd)solarMission(b,c,X,Y,t);
      else if(t<158)orbit(b,c,X,Y,t,false);
      else if(t<242)weapon(b,c,X,Y,t);
      else if(t<259)orbit(b,c,X,Y,t,true);
      else home(b,c,X,Y,t);
      lens(c,X,Y,t);
      const opacity=windowed(t,0,1,271,274);
      b.canvas.style.opacity=c.canvas.style.opacity=String(opacity);
      kit.canvas.cover(t>1.1&&t<270.9);
    },()=>{for(const p of pieces)p.style.visibility='';});
    const hold=()=>{if(last)bridge(...last);};
    return {finished:job.finished,stop:()=>{hold();job.stop();},hold};
  }
  async function charge({rotor}){
    const job=play(0,ACT2*1000,[],rotor);await job.finished;job.hold();
  }
  const flight={duration:(ACT3-ACT2)*1000,wake:false,trail:({duration,pieces})=>play(ACT2,duration,pieces).stop,
    land:()=>play(ACT3,(END-ACT3)*1000,[]).finished};
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  themes.ohranger={models:lite?'light':'full',get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
// scratch
