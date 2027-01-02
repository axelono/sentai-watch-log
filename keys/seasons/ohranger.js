// Ohranger · The Palace of the Sun
// A city older than the sand keeps a weapon asleep under it. The pyramid key wakes its five temples in one go, and the enemy's own
// fire is caught, bent from lens to lens round the city and sent up through the fleet. One pentagon of five lenses carries the
// whole film: the pyramid's summit is its fifth corner and the canal its axis.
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
  // The film clock, in seconds. The first shots keep an older clock of their own: old(T).
  const SPACE1=44,DIG=52,ACT2=69,ACT3=87,STAND=101,RIDE=111,SPACE2=137,END=153;
  const old=T=>T<SPACE1?T*1.1:T-3;
  // A carved wall a few pixels high is drawn in the plain colour of its carving: pictures are the dear part of a frame.
  const PLAIN=countFor(46,165),plainOf=new WeakMap(),hueOf=new WeakMap();
  function farOff(m,a,s,P,f){
    let k=plainOf.get(m);
    if(k===undefined){k=null;if(m.F.some(q=>q.tex)){let r=0;for(const v of m.V)r=Math.max(r,hypot(v[0],v[1],v[2]));k={r,M:{V:m.V,F:m.F.map(q=>{if(!q.tex)return q;if(!hueOf.has(q.tex))hueOf.set(q.tex,hueMat(q.tex));return {...q,tex:undefined,m:hueOf.get(q.tex)||q.m};})}};}plainOf.set(m,k);}
    if(!k)return m;const v=P.view(a);
    // Right at the eye a picture loses the pieces that cross the near plane: the plain wall stands behind it.
    if(v[2]<k.r*s+60)return k.N||=join({V:k.M.V,F:k.M.F.filter((q,i)=>m.F[i].tex).map(q=>({...q,bias:(q.bias||0)-5}))},m);
    return v[2]>k.r*s&&k.r*s*f/v[2]<PLAIN?k.M:m;
  }
  const hueMat=t=>t===cache.get('sandstone')?mats.matte('#d09c66'):t===cache.get('carving')?mats.matte('#c0895a'):t===cache.get('frieze')?mats.matte('#7d6248'):null;
  const five=[0,1,2,3,4],sides=[-1,1],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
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
  function stage(b,c,X,Y,t,eye,target,f=725,night=0,pts=[],front=null){
    const P=space.aim(eye,target,0,{f,near:4}),items=[];
    const L=lamps({sun:{dir:[-.52,.76,-.4],power:1.14-.66*night,col:tint('#ffe0ab','#a1b5ff',night)},
      amb:.44-.18*night,sky:tint('#a6deff','#504487',night),ground:'#ba7750',
      haze:[tint('#ffcb89','#544674',night),2200,7500,.85],points:pts});
    const dusk=front===null?null:M.beams(lamps({sun:{dir:[-.52,.76,-.4],power:.2,col:'#8f9dff'},amb:.3,sky:'#55509a',ground:'#6d4058',
      haze:[tint('#8a5a78','#40365f',night),1700,6500,.8],points:pts}),eye);
    const opts={beams:M.beams(L,eye),lean:{x0:-X-6,x1:X+6,y0:-Y-6,y1:Y+6,px:b.getTransform().a}};
    // Reject entire groups (including their children, sparks and highlights)
    // before the engine visits their individual meshes.
    function visible(at,r){
      const [x,y,z]=P.view(at);
      return z+r>P.near&&abs(x)<r+X*(z+r)/f&&abs(y)<r+Y*(z+r)/f;
    }
    function put(m,a=origin,r=origin,s=1){
      if(s<=.001)return;
      m=farOff(m,a,s,P,f);
      const own=dusk&&a[2]<front?{...opts,beams:dusk}:opts;
      for(const face of faces(b,P,m,{at:a,R:r.length===9?r:turn(...r),scale:s},null,own))items.push(face);
    }
    function sprite(a,draw,bias=0){
      const p=P.proj(a);
      if(p&&abs(p[0])<X+400&&abs(p[1])<Y+400)items.push({d:p[2]-bias,draw:()=>draw(p[0],p[1],f/p[2])});
    }
    function flare(a,r,col,k=1){
      if(k>0)sprite(a,(x,y,z)=>{k*=clamp((f/z/r-.3)/1.5,0,1);glow(b,x,y,min(2200,r*z),col,k);disc(b,x,y,r*z*.08,rgba(ivory,k));},r*.21);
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
    // A thing on its way up out of the sand: only the part above it.
    const up=(m,a,r,s=1)=>{const k=emerged(m,a,r.length===9?r:turn(...r),s);if(k)put(k,a,r,s);};
    return {b,c,X,Y,t,P,L,items,opts,visible,put,up,sprite,flare,ray,sparks,end:()=>paint(items)};
  }
  // The piece of a placed mesh that stands above the ground (y = 0), cut along it.
  function emerged(m,a,r,s){
    const h=m.V.map(v=>a[1]+s*(r[3]*v[0]+r[4]*v[1]+r[5]*v[2]));
    let low=Infinity,high=-Infinity;
    for(const y of h){if(y<low)low=y;if(y>high)high=y;}
    if(low>=0)return m;
    if(high<=0)return null;
    const V=[...m.V],F=[];
    for(const f of m.F){
      const n=f.v.length;let up=0;
      for(const i of f.v)if(h[i]>=0)up++;
      if(!up)continue;
      if(up===n){F.push(f);continue;}
      const v=[],N=f.N&&[];
      for(let k=0;k<n;k++){
        const i=f.v[k],j=f.v[(k+1)%n];
        if(h[i]>=0){v.push(i);N?.push(f.N[k]);}
        if((h[i]>=0)!==(h[j]>=0)){V.push(mid(V[i],V[j],h[i]/(h[i]-h[j])));v.push(V.length-1);N?.push(f.N[k]);}
      }
      if(v.length>2)F.push({...f,v,...(N?{N}:{})});
    }
    return {V,F};
  }
  const norm=vec.norm,sub=vec.sub,cross=vec.cross;
  // A matrix whose own y and z axes point where they are told.
  function frameOf(y,z){const x=norm(cross(y,z)),v=cross(z,x);return [x[0],v[0],z[0],x[1],v[1],z[1],x[2],v[2],z[2]];}
  const spun=(R,a)=>vec.mul(R,turn(0,0,a));
  const flat=turn(PI/2,0,0); // lays a ring made round y into the plane that faces z
  // Smooth keyframes: [[time, x, y, z], ...], eased through each one without a stop.
  function track(keys,t){
    const n=keys.length;if(t<=keys[0][0])return keys[0].slice(1);if(t>=keys[n-1][0])return keys[n-1].slice(1);
    let i=0;while(t>keys[i+1][0])i++;
    const a=keys[i],b=keys[i+1],w=b[0]-a[0],u=(t-a[0])/w,p=keys[i-1],q=keys[i+2],u2=u*u,u3=u2*u;
    return a.slice(1).map((_,k)=>{
      const x=a[k+1],y=b[k+1],m=p?(y-p[k+1])/(b[0]-p[0])*w:0,v=q?(q[k+1]-x)/(q[0]-a[0])*w:0;
      return (2*u3-3*u2+1)*x+(u3-2*u2+u)*m+(3*u2-2*u3)*y+(u3-u2)*v;
    });
  }
  // A straight run of light between two points, true in perspective: its width follows the depth, in pieces that take their place
  // among the walls.
  function shaft(o,a,q,w,col,k=1,parts=countFor(9,6),lift=w){
    const {P,b,items}=o;let u=P.view(a),v=P.view(q);
    if(k<=.01||u[2]<=P.near&&v[2]<=P.near)return;
    const cut=(s,e)=>mid(s,e,(P.near+4-s[2])/(e[2]-s[2]));
    if(u[2]<P.near+4)u=cut(u,v);if(v[2]<P.near+4)v=cut(v,u);
    const A=P.screen(u),B=P.screen(v),wa=P.f/u[2],wb=P.f/v[2],dx=B[0]-A[0],dy=B[1]-A[1],l=hypot(dx,dy);
    if(l<1)return;
    const nx=-dy/l,ny=dx/l,at=s=>[A[0]+dx*s,A[1]+dy*s,wa+(wb-wa)*s];
    for(let j=0;j<parts;j++){
      const p=at(j/parts),r=at((j+1)/parts+.001);
      const X=o.X+700,Y=o.Y+700;
      if(min(p[0],r[0])>X||max(p[0],r[0])<-X||min(p[1],r[1])>Y||max(p[1],r[1])<-Y)continue;
      items.push({d:P.f/((p[2]+r[2])/2)-lift,draw:()=>{
        b.save();
        for(const [s,c,add1] of [[3.6,rgba(col,.16*k),1],[2,rgba(col,.34*k),1],[1,rgba(col,.95*k)],[.52,rgba('#fffbe2',k)]]){
          b.globalCompositeOperation=add1?'lighter':'source-over';
          const e=max(.35,w*p[2]*s/2),g=max(.35,w*r[2]*s/2);
          b.beginPath();b.moveTo(p[0]+nx*e,p[1]+ny*e);b.lineTo(r[0]+nx*g,r[1]+ny*g);b.lineTo(r[0]-nx*g,r[1]-ny*g);b.lineTo(p[0]-nx*e,p[1]-ny*e);
          b.closePath();b.fillStyle=c;b.fill();
        }
        b.restore();
      }});
    }
  }
  // Coloured threads wound round a run of light, and rings of light running along it.
  function braid(o,a,q,r,cols,T,from=0,rings=true,span1=3000){
    const {P,b,items}=o,d=sub(q,a),L=hypot(...d);if(L<2)return;
    const z=norm(d),x=norm(cross(abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x);
    const near=P.view(a),far=P.view(q);if(near[2]<0&&far[2]<0)return;
    const n=near[2]>2400||r>60?84:countFor(64,44),put=s=>add(a,z,s);
    // Steps grow with the distance from the eye, so the near turns stay round.
    const e=sub(P.pos,a),s0=clamp(e[0]*z[0]+e[1]*z[1]+e[2]*z[2],0,L),step=j=>{const u=j/n*2-1;return s0+Math.sign(u)*abs(u)**1.8*span1;};
    cols.forEach((col,i)=>{
      let last=null;
      for(let j=0;j<=n;j++){
        const s=step(j),k2=1-rise(abs(j/n*2-1),.72,1);if(s<0||s>L){last=null;continue;}
        const g=(s+from)*.0078-T*5+i*tau/cols.length,c=put(s),p=P.proj(add(add(c,x,r*cos(g)),y,r*sin(g)));
        if(p&&last){const m=last;items.push({d:(p[2]+m[2])/2+(sin(g+.4)>0?-r:r)*.2-r,draw:()=>{line(b,[m,p],rgba(col,.4*k2),min(60,r*.5*P.f/p[2]));line(b,[m,p],rgba(col,k2),min(26,r*.2*P.f/p[2]));}});}
        last=p;
      }
    });
    if(rings)for(let j=0;j<countFor(9,6);j++){
      const s=(frac((j*330+T*2100-from)/2970)*2970)+max(0,s0-300);if(s>L||s<0)continue;
      const c=put(s),pts=seq(17,k=>P.proj(add(add(c,x,r*2.1*cos(k*tau/16)),y,r*2.1*sin(k*tau/16))));
      if(pts.some(p=>!p))continue;
      items.push({d:pts[0][2],draw:()=>line(b,pts,rgba(cols[j%cols.length],.75),max(1,min(16,r*.16*P.f/pts[0][2])))});
    }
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
      if(!eclipse&&dust<2){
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
  // Five corners of one pentagon, in the order of the light: left by the plaza, far left, far right, right, and the summit.
  // The canal runs up its middle.
  const BIG=2.05,LENS=385;
  const spots=[[-1180,-1330],[-650,-3050],[650,-3050],[1180,-1330],[0,0]],summit=[0,1250,0];
  const lensAt=i=>i===4?summit:[spots[i][0],BIG*LENS,spots[i][1]];
  const hub=[0,598,0];
  // The small shrines of the old city stand on the same five places and sink into the sand.
  const stations=five.map(i=>i===4?[0,860,0]:[spots[i][0],540,spots[i][1]]);
  const seat=(i,t)=>add(stations[i],[0,-276*(i===4?0:rise(t,39+i,48+i)),0]);
  const plaza=[0,30,-1360];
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
  // ---- The ground: a street plan seen from above, laid row by row in true perspective. ----
  // Roofs, lanes, courts, palms and awnings of one quarter, painted once; the city repeats it under the modelled houses.
  const QUARTER=1900,plan=()=>memo('plan',()=>{
    const N=1024,top=M.texture(N,N,c=>{
      box(c,0,0,N,N,'#d79a5e');
      for(let i=0;i<9000;i++)box(c,noise(i)*N,noise(i+77)*N,2+noise(i+5)*9,1.4,i%3?'#ffdf9a30':'#7a3b2430');
      const roofs=['#e6b77c','#c98852','#b0623f','#efdcb0','#d3a065','#a9553a','#e0ab72'];
      const house=(x,y,w,h,k)=>{
        box(c,x+7,y+8,w+5,h+6,'#4a1d2e66');box(c,x,y,w,h,roofs[k%7]);
        box(c,x,y,w,3,'#ffeab8aa');box(c,x,y,3,h,'#ffeab866');box(c,x,y+h-3,w,3,'#5a2a2a66');box(c,x+w-3,y,3,h,'#5a2a2a55');
        const q=noise(k+9);
        if(q<.24){box(c,x+w*.26,y+h*.26,w*.48,h*.48,'#7d4030');box(c,x+w*.34,y+h*.36,w*.34,h*.34,q<.12?'#16a0a4':'#4f8b46');}
        else if(q<.42){box(c,x+w*.18,y+h*.2,w*.3,h*.34,'#0c6f78');box(c,x+w*.18,y+h*.2,w*.3,3,gold);}
        else if(q<.6)for(let j=0;j<4;j++)box(c,x+w*(.12+j*.2),y+h*.6,w*.1,h*.3,j%2?'#f4ecd0':'#1b7f86');
        else if(q<.72){disc(c,x+w*.5,y+h*.5,min(w,h)*.26,'#0f7680');disc(c,x+w*.47,y+h*.46,min(w,h)*.12,'#6fd0c0');}
      };
      // Blocks are split again and again into plots, with a lane left round every block.
      let k=0;const cut=(x,y,w,h,n)=>{
        if(n&&max(w,h)>74){const g=n>3?17:n>2?9:3,u=.38+.24*noise(k++);
          if(w>h){cut(x,y,w*u-g,h,n-1);cut(x+w*u+g,y,w*(1-u)-g,h,n-1);}else{cut(x,y,w,h*u-g,n-1);cut(x,y+h*u+g,w,h*(1-u)-g,n-1);}return;}
        if(noise(k+31)<.11){for(let j=0;j<5;j++)palm1(x+w*noise(k+j),y+h*noise(k+j+8));k++;return;}
        house(x+3,y+3,w-6,h-6,k++);
      },palm1=(x,y)=>{disc(c,x+8,y+9,11,'#4a1d2e55');for(let j=0;j<7;j++){const a=j*.9+x;poly(c,[[x,y],[x+14*cos(a-.25),y+14*sin(a-.25)],[x+21*cos(a),y+21*sin(a)],[x+14*cos(a+.25),y+14*sin(a+.25)]],j%2?'#2f7d4a':'#58a04c');}};
      cut(12,12,N-24,N-24,8);
      for(let i=0;i<170;i++)disc(c,noise(i+400)*N,noise(i+700)*N,2.6,i%3?'#fff1cf':'#12585f');
    });
    const small=p=>M.texture(p.width/2,p.height/2,c=>c.drawImage(p,0,0,p.width/2,p.height/2)),all=[top];
    for(let i=0;i<4;i++)all.push(small(all[i]));
    return all;
  });
  // lay(o, pictures, size, far, alpha): a repeating picture on the flat ground at y = 0, row by row. alpha(depth) thins it out.
  const quilt=new Map();
  function lay(o,pics,size,FAR,alpha,off=[0,0]){
    const {b,X,Y,P}=o,f=P.f,cp=cos(P.pitch),sp=sin(P.pitch),cy=cos(P.yaw),sy=sin(P.yaw),h=P.pos[1],T=b.getTransform(),px=hypot(T.a,T.b);
    if(cp<.02)return;
    const depth=y=>h/max(1e-5,y/f*cp-sp),row=s=>f*(h/s+sp)/cp;
    let y=max(-Y,row(FAR));if(y>=Y)return;
    const ratio=countFor(1.014,1.03),base=(y,s)=>{const z=s*(y/f*sp+cp);return [P.pos[0]+off[0]+z*sy,P.pos[2]+off[1]+z*cy];};
    while(y<Y){
      const s0=depth(y),y1=min(Y,max(y+1.6,min(y+150,row(s0/ratio)))),s1=depth(y1),s=(s0+s1)/2,a0=base(y,s0),a1=base(y1,s1),a2=alpha(s);
      const lv=clamp(Math.round(Math.log2(s/f*pics[0].width/size/px)+.1),0,pics.length-1),pic=pics[lv],k=pic.width/size;
      const ax=s/f*cy*k,ay=-s/f*sy*k,cx=(a1[0]-a0[0])/(y1-y)*k,cz=(a1[1]-a0[1])/(y1-y)*k,ex=a0[0]*k-cx*y,ez=a0[1]*k-cz*y,det=ax*cz-cx*ay;
      if(abs(det)>1e-9&&a2>.01){
        if(!quilt.has(pic))quilt.set(pic,b.createPattern(pic,'repeat'));
        b.save();b.globalAlpha*=a2;b.beginPath();b.rect(-X-2,y-.35,2*X+4,y1-y+.7);
        b.transform(cz/det,-ay/det,-cx/det,ax/det,(cx*ez-cz*ex)/det,(ay*ex-ax*ez)/det);
        b.fillStyle=quilt.get(pic);b.fill();b.restore();
      }
      y=y1;
    }
  }
  function streets(o,dust,night,wide=0){
    const {b,X,Y,P}=o,f=P.f;
    lay(o,plan(),QUARTER,7600,s=>wide?lerp(1-.9*rise(s,2400,7600),1-rise(s,4300,6600),wide):1-.9*rise(s,2400,7600));
    const top=max(-Y,P.horizon);
    if(dust>0)box(b,-X,top,2*X,Y-top,rgba('#cf8c50',.62*dust));
    if(night>0)box(b,-X,top,2*X,Y-top,rgba('#2b1646',.5*night));
    // From high up the city ends in open desert.
    if(wide>0){
      const p=P.proj([0,0,-1500]);
      if(p){const r=f/p[2],g=b.createRadialGradient(p[0],p[1],2500*r,p[0],p[1],4300*r),c=tint('#c8743f','#4a2740',night);
        g.addColorStop(0,rgba(c,0));g.addColorStop(.5,rgba(c,.8*wide));g.addColorStop(1,rgba(c,wide));box(b,-X,-Y,2*X,2*Y,g);}
    }
  }
  // The modelled houses stand on a loose grid and leave room for the canal, the plaza, the pyramid and the temples.
  const dwelling=i=>memo('dwelling'+i,()=>[
    ()=>join(brick(190,150,170,S,0,75),brick(204,14,184,A,0,150),brick(84,70,84,W,-40,185),brick(92,8,92,E,-40,222),brick(40,62,6,N,20,40,-86),brick(40,62,6,N,-50,40,-86)),
    ()=>join(brick(150,230,150,D,0,115),brick(164,16,164,G,0,230),brick(110,60,110,S,0,262),at(drum(52,46,E,6),0,290,0),brick(30,54,6,H,-30,150,-76),brick(30,54,6,H,30,150,-76)),
    ()=>join(brick(240,104,150,W,0,52),brick(250,10,160,E,0,104),brick(90,86,120,S,70,147),brick(98,8,128,A,70,190),brick(120,6,70,mats.paint('#c8493a'),-60,126,-60,[.3,0,0])),
    ()=>join(brick(160,320,160,S,0,160),brick(172,14,172,E,0,214),brick(174,18,174,G,0,320),at(lathe([[70,0],[0,80]],4,A),0,329,0,[0,PI/4,0]),brick(26,70,6,N,-34,270,-81),brick(26,70,6,N,34,270,-81)),
    ()=>join(brick(200,120,200,D,0,60),brick(160,80,160,S,0,160),brick(172,10,172,E,0,200),brick(100,70,100,W,0,235),brick(110,8,110,G,0,270))
  ][i]());
  // From far off a house is its walls and its roof.
  const block1=i=>memo('dwelling far'+i,()=>[
    ()=>join(brick(190,150,170,S,0,75),brick(204,10,184,A,0,152),brick(84,76,84,W,-40,194)),
    ()=>join(brick(150,230,150,D,0,115),brick(164,14,164,G,0,232),brick(104,70,104,E,0,274)),
    ()=>join(brick(240,104,150,W,0,52),brick(250,8,160,E,0,105),brick(90,86,120,S,70,147)),
    ()=>join(brick(160,320,160,S,0,160),brick(172,14,172,E,0,214),at(lathe([[78,0],[0,84]],4,A),0,321,0,[0,PI/4,0])),
    ()=>join(brick(200,120,200,D,0,60),brick(160,80,160,S,0,160),brick(104,76,104,W,0,238))
  ][i]());
  const ruin=i=>memo('ruin'+i,()=>[
    ()=>join(brick(180,86,160,S,0,43),brick(70,150,60,S,-52,75,46),brick(52,112,44,D,62,56,-44)),
    ()=>join(brick(140,120,140,D,0,60),brick(50,214,54,D,40,107,38),at(drum(34,150,S,7),-46,0,-40)),
    ()=>join(brick(220,54,140,S,0,27),at(drum(26,170,W,7),80,0,-40),at(drum(26,120,W,7),-80,0,-40),brick(190,22,40,A,6,128,-40,[0,0,.28]))
  ][i]());
  const lots=(()=>{
    const all=[];
    for(let i=0;i<20;i++)for(let j=0;j<26;j++){
      const k=i*31+j*7,x=(i-9.5)*268+(noise(k)-.5)*84,z=-5350+j*268+(noise(k+5)-.5)*84;
      if(abs(x)<292&&z<-500||hypot(x,z)<690||hypot(x,z-plaza[2])<430||noise(k+3)<.06)continue;
      if(hypot(x,(z+1500)*.8)>2750)continue;
      if(spots.some(([a,c],n)=>n<4&&hypot(x-a,z-c)<(z<c?560:600)||n===4&&hypot(abs(x)-700,z)<210))continue;
      all.push({x,z,k:floor(noise(k+9)*5),r:floor(noise(k+13)*4)*PI/2+(noise(k+2)-.5)*.16,s:1+.45*noise(k+21),n:noise(k+17)});
    }
    return all;
  })();
  // age 0 is the living city, 1 the buried one; alive(lot) can bring single houses back.
  function houses(o,age,alive,open=false){
    for(const h of lots){
      if(open&&abs(h.x)<760&&h.z<-2300&&h.z>-4750||open&&lite&&abs(h.x)>1500)continue;
      const p=[h.x,0,h.z];
      if(!o.visible(p,420*h.s))continue;
      const z=o.P.view(p)[2];if(z>6200)continue;
      const a=alive?age*(1-alive(h)):age,whole=1-rise(a,.25+.4*h.n,.55+.4*h.n),left=1-whole;
      if(z<3000)shade(o,p,104*h.s,(150-50*a)*h.s);
      if(whole>0){const q=h.s*whole;o.put(lite&&z>2100?block1(h.k):dwelling(h.k),[h.x,-90*left,h.z],whole<1?vec.mul(turn(.1*left*sin(h.k*3+h.x),h.r,.12*left),[1,0,0,0,whole,0,0,0,1]):[0,h.r,0],h.s);if(h.n>.72&&z<countFor(3600,2300))o.put(palm(),[h.x+150*cos(h.r),0,h.z-150],[0,h.n*9,0],1.5*q);}
      if(left>0)o.put(ruin(h.k%3),[h.x,-130*whole,h.z],[.05*sin(h.x),h.r,.07*sin(h.z)],h.s*(1-.22*h.n));
    }
  }
  // Channels cut into the pavement from the plaza to the five places, in each one's colour when the lock has turned.
  function channels(o,u,T){
    for(const i of five){
      const a=[plaza[0],3,plaza[2]],q=i===4?[0,3,-420]:[spots[i][0],3,spots[i][1]],e=mid(a,q,u),d=norm(sub(q,a)),n=[d[2]*16,0,-d[0]*16];
      floorPatch(o,[add(a,n,1.6),add(q,n,1.6),add(q,n,-1.6),add(a,n,-1.6)],'#2b163a8c');
      if(u<=0)continue;
      floorPatch(o,[add(a,n,3.2),add(e,n,3.2),add(e,n,-3.2),add(a,n,-3.2)],rgba(colors[i],.28));
      floorPatch(o,[add(a,n),add(e,n),add(e,n,-1),add(a,n,-1)],colors[i]);
      floorPatch(o,[add(a,n,.35),add(e,n,.35),add(e,n,-.35),add(a,n,-.35)],'#fffbe2');
      if(u<1)o.flare(add(e,[0,30,0]),260,colors[i]);
    }
  }
  function waterway(o,age,t,calm=1){
    const {b,P,put,sprite}=o;
    for(let j=0;j<25;j++){
      const z=-602-190*j;
      if(!o.visible([0,96,z],410))continue;
      const y=-38*age,n=P.view([0,0,z])[2];
      M.pin(b,P,[[-142,y,z-96],[142,y,z-96],[142,y,z+96],[-142,y,z+96]],ripples(),{nu:1,nv:n<800?12:3,steady:true});
      if(!(calm&&abs(z-plaza[2])<281))put(canal(),[0,y,z]);
      for(let k=0;k<(n>3000?0:countFor(10,5));k++){
        const p=[103*sin(k*4.6+j+t*.29),3-38*age,z+178*(frac(k*.71+t*.24)-.5)];
        sprite(p,(x,y,s)=>{const w=min(110,(9+4*sin(k+t*2))*s);line(b,[[x-w,y],[x,y-w*.12],[x+w,y]],rgba(ivory,.41+.29*cos(j+k+t*2)),max(1,w*.14));});
      }
      if(j%3===0&&j!==3&&j!==6&&j!==12&&(calm||j<16))for(const d of sides){
        put(pylon(),[d*275,-113*age*calm,z],origin,.63);
        put(wheel(),[d*137,58-age*73,z],[d*t,0,PI/2],.83);put(gear(73,16),[d*119,58-age*73,z],[d*t,0,PI/2],.83);
      }
    }
    if(o.visible([0,0,-5510],500))put(memo('basin',()=>join(drum(431,38,D,24),at(band(419,51,28,G,24),0,37,0),at(drum(379,14,mats.paint('#0f9eb0'),24),0,37,0))),[0,-51,-5510]);
  }
  function pyramid(o){
    const {put}=o;shade(o,origin,430,385);
    for(let i=0;i<8;i++)put(pyramidTier(i),[0,41+64*i,0]);
    put(steps());
    for(const d of sides)put(memo('peak'+d,()=>plate([[0,0],[d*109,0],[0,117]],136,G)),[0,522,0]);
  }
  // The old city with its five small shrines, for the first shots.
  function district(o,age){
    const {put,t}=o,night=0;
    streets(o,rise(t,36,47),night,rise(o.P.pos[1],1100,2300));
    for(const i of five)if(i<4)shade(o,[spots[i][0],0,spots[i][1]],190,300*(1-age));
    shade(o,plaza,291,31);
    houses(o,age);pyramid(o);waterway(o,age,t);
    for(const i of five){
      const p=seat(i,t),q=rise(t,19+i,25+i),top=i===4;
      if(!o.visible([p[0],350,p[2]],top?900:493))continue;
      const a=sin(t*.66+i)*.19*(1-age),frame=turn(0,a,0),local=xyz=>add(p,app(frame,xyz));
      if(!top){put(memo('court',()=>join(drum(330,12,S,countFor(28,16)),at(band(330,20,8,E,countFor(28,16)),0,12,0))),[p[0],0,p[2]]);put(pylon(),[p[0],0,p[2]]);
        put(memo('hoist',()=>join(drum(45,257,I),...seq(6,j=>at(drum(51,9,A),0,35*j,0)))),add(p,[0,-310,0]));}
      else put(memo('crest',()=>join(...sides.map(d=>rod([d*60,-262,0],[d*205,-60,0],15,G)))),p);
      put(gear(198,24),p,vec.mul(frame,vec.mul(turn(0,0,q*PI/2),flat)));
      for(const d of sides){
        put(memo('yoke',()=>join(brick(24,236,35,G),brick(11,193,39,N),at(drum(29,62,A,8),0,102,-31,flatTurn))),local([d*211,-99,0]),frame);
        put(memo('pin'+i,()=>ball(14,mats.glow(colors[i]),8,4)),local([d*211,3,-33]));
      }
      put(memo('bridge',()=>join(brick(456,24,46,A),brick(393,9,51,G))),local([0,-222,0]),frame);
      put(prism(i),p,turn(0,a+.8*sin(q*PI),-q*PI*2));put(jewel(i),p,turn(0,-a,q*PI*2),.85);
      o.flare(p,173,colors[i],.33*(1-age)+.6*sin(q*PI)**2);
    }
  }
  const flatTurn=[PI/2,0,0];
  // A first, small trial of the light, as the old city used it.
  function circuit(o,start,first,step){
    const {t,flare,sparks}=o,points=[start,...five.map(i=>seat(i,t))];
    for(let i=0;i<5;i++){
      const q=first+i*step,u=span(t,q,q+step*.81),a=points[i],v=points[i+1];
      if(!u)continue;
      shaft(o,a,mid(a,v,u),15,colors[i]);flare(mid(a,v,u),150,colors[i],.88);sparks(v,span(t,q+.81*step,q+1.34*step),150,colors[i]);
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
  function sundial(o){
    const {put,t,b,P}=o;
    const base=memo('altar',()=>join(drum(328,37,N,52),
      at(band(335,15,13,G,52),0,12,0),at(band(333,15,6,H,52),0,29,0)));
    put(base,plaza);
    // All of the rites happen on the painted surface. Flush the city and
    // the drum first to keep their far faces behind the flat mosaic.
    o.end();o.items.length=0;
    const focus=[0,69,plaza[2]],v=P.proj(focus);
    if(v){
      const a=rise(t,49,53.5)*tau/5;
      const corners=seq(4,j=>add(focus,arc(478,a-(1.5-j)*PI/2)));
      M.pin(b,P,corners,intaglio(),{nu:countFor(7,5),nv:countFor(10,7),steady:true});
    }
    if(t>=36)for(const i of five)put(jewel(i),add(plaza,arc(233,(i-2)*.67,53)),[PI/2,0,0],.69);
    const unlock=rise(t,51,53.4);
    put(jewel(4),add(plaza,[0,61+23*unlock,0]),[PI/2,tau*unlock,0],1.69*(1-unlock));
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
  function lens(c,X,Y,T){
    const a=c.createRadialGradient(0,0,241,0,0,hypot(X,Y));
    a.addColorStop(0,'#05091e00');a.addColorStop(.66,'#10072b14');a.addColorStop(1,'#04041b99');
    box(c,-X,-Y,2*X,2*Y,a);
    for(const q of [SPACE1,DIG,ACT2,ACT3,STAND,RIDE]){
      const u=1-rise(abs(T-q),0,.3);
      if(u)box(c,-X,-Y,2*X,2*Y,rgba('#151533',.5*u));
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
    const {t,put,sprite,b}=o,life=1-rise(t,34,43);
    if(life<=0)return;
    const barge=memo('barge',()=>join(
      at(plate([[-76,0],[-31,131],[0,175],[31,131],[76,0],[0,-91]],21,A,{fan:true}),0,0,0,[PI/2,0,0]),
      brick(101,11,144,E),brick(108,12,158,G,0,79),
      ...sides.flatMap(d=>sides.map(e=>brick(8,71,7,G,d*41,41,e*63))),
      at(ball(37,E,12,6),0,82,0),at(drum(13,52,G),0,92,0)));
    const p=[-2584+178*(t),363+24*cos(t),-391];
    put(barge,p,[0,1.46,.06*sin(t)],1.17);
    for(let j=0;j<3;j++)o.flare(add(p,[-131-j*46,0,0]),48,gold);
    const wall=memo('gardens',()=>join(...seq(4,k=>join(
      at(stoneBlock(246,60,236),0,25+48*k,57*k),at(edging(254,21,240),0,34+48*k,57*k),
      brick(259,5,245,G,0,55+48*k,57*k)))));
    for(const d of sides)for(let j=0;j<4;j++){
      const a=[477*d,0,-2560+300*j];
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
  // ---- Act 1: the living city, the sand, the fleet, and the lock under the sundial. ----
  function ancient(b,c,X,Y,t){
    const up=rise(t,0,13),wide=windowed(t,20,27,31,35),dig=rise(t,49,53.35);
    const eye=mid(mid(mid([0,111,-3620],survey,up),[700*sin(t*.29),2350,-4150],wide),[0,diveHeight(t),plaza[2]],dig);
    const target=mid(mid(mid([0,112,-1778],focus,up),[0,0,-1950],wide),[0,69,plaza[2]],dig);
    const show=windowed(t,11,15,20,24);
    eye.splice(0,3,...mid(eye,[131*sin(t*.61),472,-1839],show));
    target.splice(0,3,...mid(target,[0,116,-1274],show));
    const night=windowed(t,34,41,49,56)*(.46+.38*sin(t*2.6))+(t>=49?.42:0),age=rise(t,35,48.4);
    const o=stage(b,c,X,Y,t,eye,target,704,min(.8,night),[{at:plaza,power:2,reach:233,col:gold}]);
    sky(o,min(.8,night),rise(t,34,51));district(o,age);gardens(o);sundial(o);
    if(t<36)ceremony(o);
    if(t>22&&t<34)circuit(o,add(plaza,[0,59,0]),22,1.42);
    if(t>35&&t<55)for(let i=0;i<42;i++)o.sparks(arc(585+noise(i)*1060,i*2.4),span(t,35+i*.35,39+i*.35),270,'#ffbd76',28);
    o.end();weather(o);
  }
  // The pyramid key as a solid thing: blue enamel and gold tiers on a gold frame, both faces, and the blade under it.
  const solarKey=()=>memo('solar key',()=>{
    const pts=(s,l)=>l.map(([x,y])=>[(x-120)*s,(228-y)*s]),k=1.5;
    const face1=z=>{
      const rim=pts(k,[[112,12],[128,12],[234,228],[222,250],[18,250],[6,228]]),inn=pts(k,[[118,34],[122,34],[216,226],[209,238],[31,238],[24,226]]);
      const tier=(y0,y1,a,b)=>plate(pts(k,[[120-a,y0],[120+a,y0],[120+b,y1],[120-b,y1]]),10,G,{bevel:countFor(3,0)});
      const body=join(at(plate(rim,22,G,{bevel:countFor(7,3)}),0,0,0),at(plate(inn,8,mats.paint('#325697')),0,0,-7));
      return join(body,...[[92,112,2,20],[118,132,24,32],[138,152,36,44],[158,172,48,56]].map(a=>at(tier(...a),0,0,-16)),
        ...[[120,80,120,58],[104,84,92,66],[136,84,148,66],[92,94,74,84],[148,94,166,84]].map(([x,y,u,v])=>{const p=pts(k,[[x,y],[u,v]]);return rod([...p[0],-10],[...p[1],-10],5,H);}),
        ...seq(5,i=>at(ball(9,H,6,4),(i-2)*44,45,-9)));
    };
    const half=at(face1(0),0,0,-22);
    return join(half,move(half,{turn:[0,PI,0]}),at(drum(46,26,A,14),0,-56,0),at(drum(33,300,G,12),0,-340,0),at(drum(42,18,E,12),0,-96,0),at(drum(42,18,E,12),0,-336,0),
      ...[[-180,76],[-226,54],[-272,88]].map(([y,w])=>join(brick(w,30,24,G,20+w/2,y),brick(10,34,28,E,24+w,y))));
  });
  const KEY1=60.9,TURN1=62.2; // old clock: the blade goes in, the key turns
  const turnOf=t=>.1*rise(t,TURN1,TURN1+.7)+.9*rise(t,TURN1+1,TURN1+1.9)**1.5;
  // Match the camera to the normal of the dial before its centre opens.
  // The moving aperture then reveals the lock down the actual shaft.
  function descend(b,c,X,Y,t){
    b.save();
    if(t<55.3){
      const radius=140*rise(t,53.35,54.26)*704/(diveHeight(t)-69);
      ring(b,0,0,radius+5,gold,9);ring(b,0,0,radius+14,ivory,2);
      b.beginPath();b.arc(0,0,radius,0,tau);b.clip();
    }
    const twist=turnOf(t),drop=rise(t,53.4,59.7),side=rise(t,59,61.6),fling=rise(t,TURN1+2.4,66.2);
    const distance=3720-2420*drop-470*side,a1=.86*side-.3*fling,thump=t>TURN1+1.9?Math.exp((TURN1+1.9-t)*5)*sin(t*50)*14:0;
    const eye=[distance*sin(a1)*.9+thump,distance*.36*side,-distance*cos(a1)-1700*fling*fling];
    const P0=[-40*side,-20*side,-400*side*(1-fling)];
    const o=stage(b,c,X,Y,t,eye,P0,721,.74,[{at:[0,0,-290],col:gold,power:3,reach:402},{at:[520,420,-900],col:'#bfe6ff',power:1.6*side,reach:700}]);
    box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#04071c','#0c3655','#070f2e'));
    glow(b,0,0,610,'#23979a',.46);
    const face=a=>vec.mul(turn(0,0,a),turn(-PI/2,0,0));
    const collar=memo('shaft collar',()=>join(band(532,89,57,N,40),at(band(469,15,6,G,40),0,56,0),
      at(band(511,6,8,H,40),0,54,0),...seq(30,j=>brick(12,18,41,j%3?A:H,...arc(488,j*tau/30,49),[0,j*tau/30,0]))));
    for(let i=0;i<7;i++){
      const z=-3230+i*422-2600*side*side,near=o.P.view([0,0,z])[2];
      if(near<(side?-500:90)||z<-3300&&side>.5)continue;
      o.put(collar,[0,0,z],face(t*.155+i*.29));
      if(t<60)for(const j of five){const r=j*tau/5+t*.155+i*.29,p=[471*sin(r),471*cos(r),z-73];o.put(jewel(j),p,[0,0,-r],.71);o.flare(p,108,colors[j],.65);}
    }
    if(t<60.5){
      const rail=memo('shaft rail',()=>join(brick(51,78,2260,E,0,487,-2250),brick(16,7,2260,H,0,480,-2250)));
      for(let j=0;j<15;j++)o.put(rail,origin,[0,0,j*tau/15]);
    }
    // The lock's face, with its slot.
    const hubZ=306,w1=1250;
    M.pin(b,o.P,side>0?[[-1000,-2200,330],[2600,-2200,330],[2600,2200,330],[-1000,2200,330]]:[[-2600,-2600,330],[2600,-2600,330],[2600,2600,330],[-2600,2600,330]],frieze(),{nu:countFor(12,8),nv:countFor(8,6),steady:true});
    box(b,-X,-Y,2*X,2*Y,'#071a3c88');glow(b,...(o.P.proj([0,0,300])||[0,0]).slice(0,2),900,'#1c8f9c',.5);
    M.pin(b,o.P,[[-w1,-w1,hubZ],[w1,-w1,hubZ],[w1,w1,hubZ],[-w1,w1,hubZ]],intaglio(),{nu:countFor(9,6),nv:countFor(9,6),steady:true});
    if(side>0)for(const [x,y,r1,n] of [[-980,640,430,36],[-800,-690,330,28],[1700,900,480,38]])o.put(gear(r1,n,A),[x,y,250],face((x+y>0?1:-1)*(t*.2+twist*1.6)));
    if(side>0)for(const x of [-1330])o.put(memo('bore pillar',()=>join(brick(150,4600,130,N),brick(170,90,160,G,0,900),brick(170,90,160,G,0,-900),brick(18,4600,20,H,0,0,-70))),[x,0,290]);
    // The train of wheels under the lock, which the key sets going.
    if(side>0)for(const [x,y,z,r1,n,d] of [[-250,-560,-250,400,36,1],[-800,-610,-330,250,24,-1],[-330,-690,-860,330,30,-1],[330,-640,-780,300,28,1],[-880,-760,-900,300,26,1],[-700,760,-260,360,30,1]])
      for(const q of [0,1])o.put(q?memo('boss'+r1,()=>join(band(r1*.62,r1*.14,34,E),drum(r1*.2,60,A),...seq(6,j=>brick(22,20,r1*1.2,A,0,6,0,[0,j*PI/6,0])))):gear(r1,n,d>0?G:A),[x,y+(y>0?1500:-1500)*(1-side)**2,z],[0,d*(t*.12+twist*2.6)*400/r1,0]);
    for(let j=0;j<4;j++){
      const r=196+j*102,a=(j%2?1:-1)*(.06*t+twist*PI*.5);
      o.put(gear(r,20+j*8),[0,0,j*42],face(a));
      o.put(memo('rim'+r,()=>band(r+43,27,31,j%2?N:E)),[0,0,j*42],face(0));
    }
    for(let j=0;j<15;j++){const a=j*tau/15+twist;o.put(gear(114,17),[682*sin(a),682*cos(a),155],face(-t*.63-twist*5));}
    const barrel=vec.mul(turn(0,0,-twist*PI/2),turn(-PI/2,0,0));
    o.put(memo('barrel',()=>join(band(150,62,70,G,countFor(28,16)),at(band(148,22,8,H,countFor(28,16)),0,70,0),at(drum(90,8,K,countFor(28,16)),0,4,0),
      ...seq(8,j=>brick(24,76,30,E,...arc(132,j*tau/8,37),[0,j*tau/8,0])),brick(20,12,150,K,0,10,-60))),[0,0,-60],barrel);
    for(const i of five){
      const a=i*tau/5+twist*PI/2,u=rise(t,56.6+i*.5,58.4+i*.5),r=806-466*u,p=[r*sin(a),r*cos(a),-86];
      o.put(jewel(i),p,[0,(1-u)*PI*2,0],1.31);
      o.flare(p,174+120*twist,colors[i]);o.sparks(p,span(t,58.4+i*.5,59.4+i*.5),128,colors[i]);
    }
    // The key falls down the shaft ahead of us, blade first, seats itself and turns against a stiff lock.
    const sink=rise(t,KEY1,KEY1+1.3),kz=lerp(min(-760,-distance+950),-300,sink**1.6),roll=(1-rise(t,55,60))*4.2-twist*PI/2;
    o.put(solarKey(),[0,0,kz],frameOf([0,0,-1],[sin(roll),-cos(roll),0]),1.3);
    o.sparks([0,0,-130],span(t,KEY1+1.25,KEY1+2.1),330,gold,70);
    o.sparks([0,0,-130],span(t,TURN1+1.6,TURN1+3.2),620,ivory,countFor(150,90));
    // What the turn lets loose: five runs of light out of the lock and up the shaft.
    for(const i of five){
      const u=rise(t,TURN1+1.7+i*.09,TURN1+2.7+i*.09),v=rise(t,TURN1+2.4+i*.09,TURN1+3.5+i*.09);if(!u)continue;
      const a=i*tau/5+twist*PI/2,p=r=>[r*sin(a),r*cos(a),-40],edge=p(560);
      shaft(o,p(340),p(340+220*u),26,colors[i]);
      if(v)shaft(o,edge,[edge[0],edge[1],-40-4200*v],30,colors[i]);
      o.flare(v?[edge[0],edge[1],-40-4200*v]:p(340+220*u),240,colors[i]);
    }
    o.end();b.restore();
    for(let j=0;j<87;j++){const a=j*2.4,r=frac(noise(j)+t*.43)*675;disc(c,r*sin(a),r*cos(a),3,rgba(ivory,twist*.6));}
  }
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
  const press=()=>memo('press',()=>join(drum(323,112,K,20),at(drum(281,32,I),0,-31,0),
    at(band(301,25,18,R),0,-23,0),at(drum(88,705,I),0,96,0),
    ...seq(18,i=>at(join(brick(61,179,65,I),brick(56,143,8,K,0,4,33),
      brick(48,15,14,A,0,72,34),brick(57,24,71,A,0,-77),
      ...seq(countFor(6,2),j=>brick(34,8,8,lite||j%3===0?R:I,0,46-j*countFor(16,48),38)),
      ...sides.map(d=>brick(5,132,6,G,d*26,2,37))),...arc(313,i*tau/18,36),[0,i*tau/18,0])),
    at(band(241,14,11,R),0,-34,0),at(band(121,11,15,R),0,-44,0),
    ...seq(24,j=>brick(18,11,111,I,...arc(180,tau*j/24,-32),[0,tau*j/24,0])),
    ...seq(6,j=>at(drum(109,37,K),0,156+j*94,0))));
  // ---- The five temples. Every one rises whole out of the sand, 1.8 times the size of its shrine. ----
  const pedestal=()=>memo('solar pedestal',()=>join(
    at(stoneBlock(322,78,238),0,39,0),brick(334,11,252,G,0,73),brick(262,38,170,E,0,84),brick(279,10,182,A,0,122),
    at(stoneBlock(470,34,360),0,17,0),brick(478,8,368,E,0,34)));
  const cradle=()=>memo('solar cradle',()=>join(at(drum(59,52,N),0,-262,0),at(drum(66,12,G),0,-256,0),
    brick(462,29,73,A,0,-244),brick(481,11,84,G,0,-224),
    ...sides.flatMap(d=>[brick(31,223,55,E,d*219,-221),brick(9,176,9,H,d*219,-196,-31),at(drum(32,76,G,10),d*219,0,-38,flatTurn),at(drum(17,9,N,8),d*219,0,-46,flatTurn)])));
  // The light comes in and goes out at equal angles, so each lens stands across the middle of its bend.
  const SOURCE=[0,470,-1010],way=[SOURCE,...five.map(lensAt),[0,9000,0]];
  const facing=five.map(i=>{const n=norm(add(norm(sub(way[i+1],way[i])),norm(sub(way[i+2],way[i+1]))));return n[2]>0?n.map(x=>-x):n;});
  const lensFrame=i=>i===4?frameOf([0,cos(.62),-sin(.62)],[0,sin(.62),cos(.62)]):frameOf([0,1,0],[-facing[i][0],0,-facing[i][2]]);
  const TOP=[600,590,590,540,1300]; // how far each one has to come up, in its own units
  // e: { up 0..1, q (its own machinery) 0..1, lit 0..1 }
  function temple(o,i,e){
    const {flare}=o,T=o.t,K1=i===4?1.6:BIG,sunk=(1-e.up)*TOP[i]*K1*1.1,q=e.q,frame=lensFrame(i),spot=spots[i];
    if(e.up<=0)return;
    const g=[spot[0],-sunk,spot[1]],L=i===4?[0,1250/K1,0]:[0,LENS,0];
    const base=i===4?(x,y,z)=>add(g,[x*K1,y*K1,z*K1]):(x,y,z)=>add(g,app(frame,[x*K1,y*K1,z*K1]));
    const P=base(...L),local=(x,y,z)=>add(P,app(frame,[x*K1,y*K1,z*K1])),put=(m,a,r,s=1)=>o.up(m,a,r,s*K1);
    const charge=rise(q,.04,.55),rotor=a=>vec.mul(frame,vec.mul(turn(0,0,a),flat)),above=p=>p[1]>0;
    if(i<4){
      for(const [r,col] of [[560,'#8a4a3a'],[540,'#e0b27a'],[500,'#c48a58'],[380,'#e9c795'],[300,'#b9774c']])floorPatch(o,seq(24,k=>add([spot[0],0,spot[1]],arc(r,k*tau/24))),col);
      shade(o,[spot[0],0,spot[1]],330,420*e.up);put(pedestal(),g,frame);put(cradle(),P,frame);
    }else{
      // Two obelisks carry the rings over the pyramid's point.
      for(const d of sides){
        const f=[d*700,-sunk,0];shade(o,[d*700,0,0],150,500*e.up);
        o.up(memo('carrier pylon',()=>join(...seq(5,j=>at(stoneBlock(230,212,230),0,106+212*j,0)),M.over(join(brick(290,60,290,E,0,30),brick(300,14,300,G,0,62),...seq(4,j=>at(edging(240,46,240),0,210+j*230,0)),brick(36,900,8,N,0,520,-116),brick(14,860,10,H,0,520,-118),
          brick(262,40,262,A,0,1060),brick(270,16,270,G,0,1086),at(stoneBlock(170,280,170),0,1210,0),brick(190,30,190,G,0,1355),at(lathe([[130,0],[0,210]],4,G),0,1370,0,[0,PI/4,0])),30))),f,[0,0,0]);
        o.up(memo('axle'+d,()=>at(drum(52,118,G,10),-d*46,0,0,[0,0,d*PI/2])),[d*(700-60),P[1],0],[0,0,0]);
      }
    }
    put(gear(199,24),P,rotor(PI*charge+i));put(i===3?memo('open bars',()=>join(...sides.flatMap(d=>[brick(40,278,39,G,d*118,0),brick(22,237,12,mats.paint(colors[3],{emit:.25}),d*118,0,-25)]))):prism(i),P,frame);put(jewel(i),local(0,0,-16),frame,.72);
    if(above(P)){flare(local(0,0,-30),300,colors[i],.2+.5*charge+.3*e.lit);}
    if(i===1||i===2){
      // A gateway of two sloped towers stands behind the lens; the light passes between them.
      const wing=memo('temple wing',()=>join(...seq(4,j=>at(stoneBlock(176-j*12,124,150-j*10),0,62+124*j,0)),M.over(join(...seq(3,j=>brick(182-j*12,10,156-j*10,j%2?G:E,0,124+124*j)),
        brick(160,22,134,E,0,505),brick(172,12,146,G,0,521),brick(22,330,8,N,-38,230,-74),brick(22,330,8,N,38,230,-74),brick(8,300,8,H,-38,230,-77),brick(8,300,8,H,38,230,-77),at(ball(34,G,10,6),0,556,0)),26)));
      for(const d of sides){const f=base(d*338,0,190);shade(o,[f[0],0,f[2]],170,380*e.up);put(wing,f,frame);}
    }
    if(i===0){
      const tower=memo('sun needle',()=>join(at(stoneBlock(70,283,70),0,141.5,0),brick(76,16,76,E,0,267),brick(79,7,79,G,0,282),
        brick(14,211,6,E,0,30,-36),brick(5,174,8,H,0,49,-36),at(lathe([[55,0],[0,98]],4,G),0,289,0,[0,PI/4,0])));
      for(const j of five){
        const v=j-2,x=183*v,z=446-v*v*95,h=2.12-.54*abs(v),foot=base(x,0,z);shade(o,[foot[0],0,foot[2]],120*h,260*h*e.up);
        put(tower,foot,frame,h);const tip=base(x,387*h,z);if(above(tip))flare(tip,170,gold,e.up*charge);
      }
    }else if(i===1){
      const pool=memo('sun pool',()=>join(drum(137,42,D),at(band(141,14,12,G),0,39,0),at(drum(128,6,E),0,40,0),at(band(92,6,3,C),0,46,0)));
      for(const d of sides){
        put(pool,base(270*d,0,6),frame,.7);if(!charge||e.calm===0)continue;
        const stream=v=>base(d*(270*(1-v)+175*sin(PI*v)),34+(L[1]-34)*v+351*sin(PI*v),6+64*sin(PI*v)),fill=rise(q,.1,.6)*(e.calm??1),n=countFor(23,14);
        for(let j=0;j<n;j++){
          const a=stream(fill*j/n),e1=stream(fill*(j+1)/n),p=o.P.proj(a),r=o.P.proj(e1);if(!p||!r||a[1]<0)continue;
          o.items.push({d:(p[2]+r[2])/2,draw:()=>{const w=min(38,21*BIG*o.P.f/p[2]);line(o.b,[p,r],'#24deff69',w*1.65);line(o.b,[p,r],'#b8ffffbf',w*.47);}});
        }
        for(let j=0;j<countFor(70,34);j++){const v=frac(noise(j)+T*(.5+.12*noise(j+33)));if(v>fill)continue;const a=add(stream(v),[50*sin(j*15),55*cos(j),50*sin(j)]);if(above(a))o.sprite(a,(x,y,z)=>disc(o.b,x,y,max(1,min(30,z*(4+noise(j)*10))),j%3?blue:ivory));}
      }
    }else if(i===2){
      const mirror=memo('solar mirror',()=>join(plate([[-41,-28],[41,-28],[0,57]],10,G),at(plate([[-30,-21],[30,-21],[0,43]],5,mats.metal('#ffcde9',{emit:.36})),0,0,-3)));
      const n=countFor(24,16);
      for(let j=0;j<n;j++){
        const a=j*tau/n,swirl=rise(q,.04,.71),u=rise(q,.06+.14*noise(j),.54+.16*noise(j)),v=a+tau*swirl,r=306+22*sin(T*2+j)*u;
        const pt=mid(base(460*sin(a),46,112+240*cos(a)),local(r*sin(v),r*cos(v),54),u);if(!above(pt))continue;
        o.put(mirror,pt,vec.mul(frame,turn(0,PI*4*u,-v)),(.15+.85*u)*BIG);flare(pt,80,colors[i],.5*u);
      }
    }else if(i===3){
      const kiln=memo('sun kiln',()=>join(at(stoneBlock(128,328,136),0,164,0),brick(84,264,8,N,0,38,-70),brick(36,236,9,R,0,52,-75),brick(155,32,161,A,0,322),brick(166,12,168,G,0,350),at(band(64,22,78,I),0,362,0),at(drum(53,16,R),0,431,0)));
      for(const d of sides){
        const x=d*392,foot=base(x,0,28),tip=base(x,447,28);shade(o,[foot[0],0,foot[2]],150,330*e.up);put(kiln,foot,frame);if(!above(tip))continue;
        flare(tip,420,red,charge*.8);
        if(charge)for(let j=0;j<3;j++)o.sparks(tip,frac(T*.66+j*.33),charge*330,gold,countFor(20,12));
      }
    }else for(let j=0;j<3;j++){
      const r=277+j*59,spin=(j%2?-1:1)*(rise(q,0,.9)*PI+T*.5),hoop=memo('orbit hoop'+j,()=>join(band(r,22,26,j===1?E:G,countFor(44,24)),at(band(r-20,6,7,H,countFor(44,24)),0,24,0),
        ...seq(10,k=>brick(26,38,42,k%2?G:R,...arc(r-9,k*tau/10,13),[0,k*tau/10,0]))));
      // All three hang on the one axle between the obelisks.
      put(hoop,P,vec.mul(turn(spin*(.5+.2*j)+j*.9,0,0),flat));
    }
    // Sand comes off it as long as it climbs, and a little after.
    const pour=e.pour||0;
    if(pour>0){
      const wide=i===4?440:300,high=i===4?860:TOP[i]*.92;
      for(let j=0;j<countFor(110,54);j++){
        const u=frac(noise(j*3)+T*(.55+.3*noise(j))),x=(noise(j+50)*2-1)*wide,z=(noise(j+90)-.5)*240,y0=high*(.35+.65*noise(j+7));
        const a=base(x,y0*(1-u*u),z),e1=base(x,y0*(1-u*u)+60+110*u,z);if(!above(a))continue;
        const p=o.P.proj(a),r=o.P.proj(e1);if(!p||!r)continue;
        o.items.push({d:p[2]-60,draw:()=>{const w=min(70,(7+15*noise(j+4))*o.P.f/p[2]);line(o.b,[p,r],rgba(j%3?'#e6a25e':'#ffd794',.55*pour),w);line(o.b,[p,r],rgba('#ffe9bd',.5*pour),w*.3);}});
      }
      for(let j=0;j<countFor(16,5);j++){
        const a=j*tau/countFor(11,5)+T*.2,r=(i===4?900:520)*(.7+.5*noise(j)),p=[spot[0]+r*sin(a),60+110*frac(noise(j)+T*.3),spot[1]+r*cos(a)*.8];
        o.sprite(p,(x,y,z)=>glow(o.b,x,y,min(900,(countFor(300,250)+170*noise(j+3))*z),j%2?'#e9a768':'#c47c52',.5*pour),120);
      }
      for(let j=0;j<countFor(14,8);j++){const u=frac(noise(j)+T*.5),a=j*2.4,r=520+560*u;const p=[spot[0]+r*sin(a),420*u*(1-u)*(1+2*noise(j)),spot[1]+r*cos(a)];if(o.P.view(p)[2]>620)o.put(rubble(j%3),p,[T*3+j,j,T*2],(.7+noise(j+6))*pour);}
    }
  }
  const rubble=i=>memo('rubble'+i,()=>[block(80,62,58,S,{bevel:0}),block(54,90,60,D,{bevel:0}),block(110,40,70,A,{bevel:0})][i]);
  // The eclipsing gear hangs before a sun that keeps its place over the far end of the canal.
  const SUNWAY=norm([.13,.52,.84]);
  function eclipseDisk(o,cover,size=1){
    const {P,t,b,put}=o,v=P.view(add(P.pos,SUNWAY,1e4));
    if(v[2]<1500)return;
    const [x,y]=P.screen(v);if(abs(x)>o.X+520||abs(y)>o.Y+520)return;
    const facing=turn(-P.pitch,P.yaw,0),depth=1990,point=(x,y)=>add(P.pos,app(facing,[x*depth/P.f,-y*depth/P.f,depth]));
    const body=memo('eclipse body',()=>join(drum(318,24,K,countFor(48,26)),at(band(322,12,30,H,countFor(48,26)),0,0,0),
      at(band(284,9,32,A,countFor(40,20)),0,0,0),...seq(18,j=>brick(39,22,45,A,...arc(326,tau*j/18),[0,tau*j/18,0]))));
    glow(b,x,y,520*size,ivory,.77);glow(b,x,y,240*size,gold,.9);
    for(let j=0;j<54;j++){const a=t*.06+j*tau/54,r=(150+190*noise(j))*size;line(b,[[x+92*size*sin(a),y+92*size*cos(a)],[x+r*sin(a),y+r*cos(a)]],rgba(ivory,.16+.14*cover),2.4);}
    disc(b,x,y,104*size,ivory);
    const axle=vec.mul(turn(0,0,t*.12),turn(-PI/2,0,0));
    put(body,point(x+380*(1-cover),y-170*(1-cover)),vec.mul(facing,axle),depth/P.f*size*.345);
    paint(o.items);o.items.length=0;
  }
  // The shadow of that gear on the city: everything south of its toothed edge lies in the dark.
  function umbra(o,z0){
    const R1=5200,n=72,turn1=o.t*.05,edge=(x)=>z0-R1+Math.sqrt(max(0,R1*R1-x*x));
    for(const [d,a] of [[0,.2],[-50,.22],[-110,.3]]){
      const pts=seq(n,i=>{const x=-3600+7200*i/(n-1);return [x,1,edge(x)+d+(floor(i/2+turn1)%2?130:0)];});
      floorPatch(o,[...pts,[3600,1,-9000],[-3600,1,-9000]],rgba('#1a1038',a));
    }
  }
  // ---- Act 2: one flight down the canal. The key has turned, and all five come up at once. ----
  const gate=()=>memo('gateway',()=>join(...sides.flatMap(d=>[at(stoneBlock(92,330,120),d*232,165,0),brick(104,24,132,E,d*232,40),brick(106,9,134,G,d*232,54),brick(40,210,8,N,d*232,180,-62),brick(14,190,10,H,d*232,180,-64),at(edging(100,30,128),d*232,300,0)]),
    brick(590,54,136,S,0,356),brick(604,18,150,E,0,386),brick(612,10,158,G,0,400),brick(150,86,60,A,0,440),at(ball(40,G,10,6),0,442,-34)));
  const GATES=[-2240];
  const riseOf=(i,t)=>{const a=[.1,-.7,-.5,.2,.3][i],u=span(t,a,a+[8.6,6.8,7.2,9,10.5][i]);return u*(2-u)*.75+u*u*(3-2*u)*.25+.006*sin(u*40)*(1-u)*(u>0?1:0);};
  function temples(o,t){for(const i of five){const up=clamp(riseOf(i,t),0,1);temple(o,i,{up,q:span(t,4.2+i*.4,13+i*.3),lit:0,pour:windowed(t,-.8+i*.1,.3+i*.1,8+i*.5,15)});}}
  function canalFlight(b,c,X,Y,T){
    const t=T-ACT2;
    const eye=track([[0,0,190,-5060],[2.6,-14,140,-4860],[5.4,34,112,-4360],[8.5,-34,112,-3330],[10.8,30,122,-2420],[13,-10,150,-1900],[15.5,0,310,-1560],[18.2,0,470,-1240]],t);
    const target=track([[0,0,520,-3700],[3,0,620,-3200],[7,40,620,-1900],[10.6,-30,560,-700],[13.4,0,700,0],[18.2,0,1240,0]],t);
    const shake=(t<9?7:7*(1-rise(t,9,12)))*rise(t,.5,1.3);eye[1]+=shake*sin(t*31);eye[0]+=shake*.8*sin(t*27+1);
    const a=track([[0,0],[3,.05],[6,-.1],[9.2,.11],[12,-.07],[14.5,0]],t)[0],X1=X*cos(a)+Y*abs(sin(a)),Y1=Y*cos(a)+X*abs(sin(a));
    const cover=rise(t,.5,16.5),z0=track([[0,-7600],[2.6,-5300],[4.6,-3560],[7,-2950],[9.4,-2560],[11.6,-2220],[13,-1650],[15.4,-300],[17,2600]],t)[0];
    b.save();b.rotate(a);
    const o=stage(b,c,X1,Y1,t,eye,target,540,.1+.62*rise(t,11,16.5),[{at:add(eye,[0,160,500]),col:'#9fd0ff',power:.25,reach:420}],z0);
    sky(o,.1+.7*rise(t,6,16.5),0,true);eclipseDisk(o,cover);
    streets(o,.42*(1-rise(t,6,16)),.12);umbra(o,z0);channels(o,span(t,-.2,1.5),t);
    houses(o,.9,null,true);pyramid(o);temples(o,t);waterway(o,.25*(1-rise(t,2,8)),t,0);
    floorPatch(o,[[-142,2,-5450],[142,2,-5450],[142,2,min(z0,-610)],[-142,2,min(z0,-610)]],rgba('#1a1038',z0>-5450?.36:0));
    for(const z of GATES)if(o.visible([0,200,z],420))o.up(gate(),[0,-430*(1-rise(t,.4+(z+4800)*.0009,2.6+(z+4800)*.0012)),z],origin);
    // The five colours run out of the lock along the banks to their temples, past us.
    const run=-1360-4300*rise(t,-.3,1.3);
    for(const [i,x,y] of [[0,-158,60],[1,-140,34],[2,140,34],[3,158,60]]){shaft(o,[x,y,-1100],[x,y,run],11,colors[i],.95,countFor(14,10),170);if(run>-5600)o.flare([x,y,run],260,colors[i]);}
    // Rings where the grit falls in, and the lights broken up on the water.
    for(let j=0;j<countFor(26,16);j++){
      const u=frac(noise(j)+t*.8),z=eye[2]+150+frac(noise(j+3)-eye[2]/1300)*1300,x=(noise(j+5)*2-1)*112,r=8+46*u,q=seq(13,k=>o.P.proj([x+r*cos(k*tau/12),4,z+r*sin(k*tau/12)]));
      if(!q.some(p=>!p))o.items.push({d:q[0][2]+60,draw:()=>line(b,q,rgba(ivory,.6*(1-u)),max(1,1.9*o.P.f/q[0][2]))});
    }
    for(let j=0;j<countFor(110,64);j++){
      const z=eye[2]+120+frac(noise(j+2)-eye[2]/2200)*2200,i=j%4,d=i<2?-1:1,x=d*(132-104*noise(j+8)**1.6)+5*sin(t*4+j),w=7+15*noise(j+4),p=o.P.proj([x-w,4,z]),q=o.P.proj([x+w,4,z]);
      if(p&&q)o.items.push({d:p[2]+50,draw:()=>line(b,[p,q],rgba(colors[i],.5+.3*sin(t*6+j)),max(1.2,min(13,3.4*o.P.f/p[2])))});
    }
    // Spray and grit that the climbing stones throw over the water.
    for(let j=0;j<countFor(150,90);j++){
      const z=eye[2]+60+frac(noise(j)-eye[2]/1500)*1500,u=frac(noise(j+3)+t*.8),p=[(noise(j+9)*2-1)*420,430*(1-u)*noise(j+5)+8,z];
      const q=o.P.proj(p),r=o.P.proj(add(p,[0,34,0]));
      if(q&&r)o.items.push({d:q[2],draw:()=>line(b,[q,r],rgba(j%3?'#ffd28a':'#c9fbff',.7),min(12,3*o.P.f/q[2]))});
    }
    o.end();b.restore();weather(o);
  }
  // The robot and the levers have one set of contact points. A lever tip
  // follows its fist both when it takes the weight and when it turns.
  const rig=n=>memo('robot'+n,()=>M.robotRig(n));
  const look=()=>memo('look',()=>M.robotLook());
  function pilot(o,place){
    const {t,b,P,L,opts,items,put,flare}=o;
    const dock=rise(t,159,165),reach=rise(t,164,166)*(1-rise(t,166.8,174)),pull=rise(t,166.6,174)*(1-rise(t,181,186));
    const catchRay=windowed(t,187,194,225,231),aim=0;
    const r=rig(t<165?15:16);
    const poseOf=(reach,pull,catchRay)=>{const pose1={root:[0,-.37*pull,.06*sin(t)*pull],
      legL:[-.51*pull,0,.23],shinL:[.81*pull,0,0],legR:[-.25*pull,0,-.26],
      head:[-.27*catchRay,0,0]};
    for(const d of sides){
      const s=d<0?'R':'L';
      pose1['arm'+s]=[.31+reach*.95+CATCH[0]*catchRay,0,d*(.58-.3*reach-CATCH[1]*catchRay)];
      pose1['fore'+s]=[.27+.55*reach+.2*pull+CATCH[2]*catchRay,0,d*(-.38-CATCH[3]*catchRay)];
    }
    return pose1;};const pose1=poseOf(reach,pull,catchRay),J=r.solve(place,pose1);
    // The lever waits where the open hand will find it, and moves only once it is held.
    const rest=t<166?r.solve(place,poseOf(1,0,0)):null;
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
        const tip=rest?rest['hand'+s].at:hand;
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
  const CATCH=[1.5,.9,1.2,.6];
  // ---- Act 3, under the pyramid: the guards close on the robot's arms and it hauls the two levers down. ----
  function vaultShot(b,c,X,Y,T){
    const t=159+(T-ACT3)*1.15,pull=rise(t,166,174.6),load=windowed(t,165.2,166.4,173,175);
    const eye=track([[159,-330,350,-330],[161.5,-330,320,-360],[164.6,-290,290,-400],[167,-120,190,-500],[171,60,170,-455],[175.2,110,150,-400]],t);
    const target=track([[159,-150,300,0],[161.5,-170,290,-20],[164.6,-120,285,-20],[167,0,215,0],[171,0,200,0],[175.2,0,185,0]],t);
    eye[1]+=load*5*sin(t*33);eye[0]+=load*4*sin(t*29);
    const o=stage(b,c,X,Y,t,eye,target,lerp(640,880,rise(t,164.6,167.4)),.5,[{at:[-203,522,-310],col:'#ffdb97',power:1.6,reach:330},{at:[165,320,-198],col:'#7ccaff',power:1.3,reach:231},{at:[0,40,-260],col:gold,power:.4+2*pull,reach:300}]);
    vault(o);
    // Dust shaken out of the vault by the weight on the levers.
    for(let j=0;j<countFor(70,40);j++){const u=frac(noise(j)+t*.5),p=[(noise(j+4)*2-1)*560,820*(1-u),(noise(j+8)*2-1)*420];o.sprite(p,(x,y,z)=>line(b,[[x,y],[x,y-26*z]],rgba('#ffdca0',.6*load),max(1,3*z)));}
    o.end();weather(o);
  }
  // The city over our heads while the eclipse is whole, with every temple up.
  function standing(o,T,o2={}){
    const t=T-ACT2;sky(o,o2.night??.8,0,true);eclipseDisk(o,1);
    streets(o,.3*(1-(o2.life||0)),.45*(1-.8*(o2.life||0)),o2.wide||0);channels(o,1,T);
    houses(o,.9,o2.alive);pyramid(o);waterway(o,0,t,0);
    for(const i of five)temple(o,i,{up:1,q:1,lit:o2.lit?o2.lit(i):0,pour:0,calm:o2.calm??1});
  }
  const PRESS=2.5;
  function pressAt(o,y,T,scatter=0){
    if(!scatter){o.put(press(),[0,y,-957],[0,T*.17,0],PRESS);return;}
    const seg=memo('press block',()=>join(brick(120,180,90,I),brick(112,24,96,R,0,-40),brick(128,20,100,A,0,70))),core1=memo('press core',()=>join(drum(150,120,K,12),at(drum(88,420,I,10),0,110,0),at(band(140,20,18,R,12),0,-20,0)));
    for(let j=0;j<18;j++){const a=j*tau/18+T*.17,r=313*PRESS*(1+2.9*scatter*(.7+.6*noise(j)));o.put(seg,[r*1.5*sin(a),y+scatter*(900*noise(j+3)-200)-2300*scatter*scatter,-957+r*1.5*cos(a)],[scatter*5*noise(j),a,scatter*7*(noise(j+9)-.5)],PRESS);}
    o.put(core1,[scatter*3600,y+300*scatter-900*scatter*scatter,-957-300*scatter],[scatter*2,T,scatter*1.4],PRESS);
  }
  // It rises onto the steps under the enemy's press and catches the red beam on its crossed guards.
  function standShot(b,c,X,Y,T){
    const q=T-STAND,t=179.6+q*1.42,eye=track([[0,120,96,-1980],[3.6,60,110,-1800],[7,-40,170,-1660],[10,190,330,-1600]],q),target=track([[0,0,560,-957],[3.6,0,640,-957],[6.2,0,620,-957],[10,-60,560,-957]],q);
    const hitT=windowed(t,190.6,191.6,192.4,194.4);eye[0]+=hitT*13*sin(t*33);eye[1]+=hitT*9*sin(t*41);
    const o=stage(b,c,X,Y,t,eye,target,600,.72,[{at:[0,520,-1240],power:.6+2.4*rise(t,189.6,191.5),reach:420,col:red},{at:[160,420,-1300],power:1.3,reach:460,col:'#9fd6ff'}]);
    standing(o,T);
    const y=lerp(3300,1950,rise(q,0,6.4)),outlet=[0,y-120,-957];pressAt(o,y,T);
    const recoil=rise(t,191,195),place={z:-957+50*recoil,y:96-811*(1-rise(t,179.6,185)),scale:1.46};
    o.put(memo('deck',()=>join(drum(231,78,E,24),at(band(236,24,16,G),0,67,0),at(stoneBlock(620,96,420),0,-46,0),brick(632,12,432,G,0,2))),[0,place.y-78,place.z]);
    const source=pilot(o,place),u=rise(t,188,190.8);
    if(u){const e=mid(outlet,source,u);shaft(o,outlet,e,64,red);o.flare(e,250,red);}
    if(t>190.6){o.sparks(source,frac((t-190.6)*.55),520,ivory,countFor(110,70));o.sparks(source,frac((t-190.3)*.55+.5),460,red,60);o.flare(source,230,blue,rise(t,190.6,192));}
    const go=rise(t,192.2,193.8);if(go)shaft(o,source,mid(source,way[1],go),44,blue);
    o.end();weather(o);
  }
  // ---- The ride: one run with the light, from the guards through five lenses, up off the summit and out of the sky. ----
  const mile=(()=>{let s=0;const all=[0];for(let i=1;i<way.length;i++)all.push(s+=hypot(...sub(way[i],way[i-1])));return all;})();
  function lightAt(s){let i=0;while(i<mile.length-2&&s>mile[i+1])i++;return mid(way[i],way[i+1],(s-mile[i])/(mile[i+1]-mile[i]));}
  // The eye takes each corner as a curve; the light itself goes sharp through the middle of the lens.
  function railAt(s){
    for(let i=1;i<way.length-1;i++){const c=i===5?200:430,d=s-mile[i];if(abs(d)<c){const a=lightAt(mile[i]-c),e=lightAt(mile[i]+c),u=(d+c)/(2*c);return mid(mid(a,way[i],u),mid(way[i],e,u),u);}}
    return lightAt(s);
  }
  // It lingers a little on the way into each lens and makes the time up between them.
  const linger=s=>{for(let i=1;i<5;i++)if(s>=mile[i]&&s<mile[i+1]){const l=mile[i+1]-mile[i];return s-.085*l*sin(tau*(s-mile[i])/l);}return s<mile[1]?s-.06*mile[1]*sin(tau*s/mile[1]):s;};
  const milesOf=r=>linger(track([[0,230],[2.6,1020],[5.2,2500],[8,4150],[10.8,5950],[13.4,7480],[15.4,8010],[17,8060]].map(([q,s])=>[q,s*mile[5]/8122]),r)[0]);
  // When the light passes a house, the house comes back. Worked out once.
  const callOf=(()=>{let all;return ()=>{if(all)return all;all=new Map();const rs=seq(160,j=>{const r=j*.11,s=milesOf(r)+700;return [r,lightAt(min(s,mile[5]))];});
    for(const h of lots){let best=1e9,at1=0;for(const [r,p] of rs){const d=hypot(p[0]-h.x,p[2]-h.z);if(d<best){best=d;at1=r;}}all.set(h,at1+min(best,1500)*.0012);}return all;};})();
  const hueAt=s=>{let c=colors[0];for(let i=1;i<5;i++)c=tint(c,colors[i],rise(s,mile[i+1]-500,mile[i+1]+300));return c;};
  const MAP=[0,2950,-2750],LAST_EYE=[260,5200,-900];
  function lightRun(o,T,head,fat=1,cap=1e5){
    for(let i=0;i<way.length-1;i++){
      const a=mile[i],e=mile[i+1];if(head<=a)break;
      const A=way[i],Q=lightAt(min(head,e)),n=i+1,col=i===0?blue:i===5?gold:colors[i-1];
      const top=i===5?[0,min(Q[1]>8900?1e6:Q[1],cap),0]:Q;
      shaft(o,A,top,(i===5?92:30+5*i)*fat,col,1,countFor(11,8),fat>1.5?1500:230);
      braid(o,A,top,(i===5?82:26+5*i)*fat,i===0?[blue,red]:colors.slice(0,i),T,a);
    }
    const P=lightAt(head);if(head<mile[5]+5000){o.flare(P,520,ivory);o.flare(P,900,head>mile[5]?gold:colors[max(0,mile.findIndex(m=>m>head)-2)]||blue,.6);}
  }
  function ride(b,c,X,Y,T){
    const r=T-RIDE,s=milesOf(r),back=rise(r,14,17.4),lift=rise(r,21.2,25.6);
    const head=s+lerp(150,980,rise(r,0,2.4))+5200*rise(r,13.6,16.2)**2;
    const here=railAt(s),next=railAt(s+620),flatDir=q=>{const a=railAt(q-60),e=railAt(q+60);return Math.atan2(e[0]-a[0],e[2]-a[2]);};
    let bend=flatDir(min(7600,s+330))-flatDir(max(60,s-130));bend=((bend+PI)%tau+tau)%tau-PI;
    const roll=-clamp(bend,-.9,.9)*.62*(1-back);
    const byLens=max(...[1,2,3,4].map(i=>1-rise(abs(s-mile[i]),60,420))),ride1=add(here,[0,lerp(140+16*sin(r*1.7),104,byLens),0]),ahead=add(next,[0,40+60*(1-rise(r,0,1.5)),0]);
    const up1=rise(r,17,21.4),eye=mid(mid(ride1,add(MAP,[0,380*up1,-160*up1]),back),LAST_EYE,lift);
    const tilt=rise(r,21,24.6),target=mid(mid(ahead,[0,0,-1700],rise(r,13.9,16.8)),[0,LAST_EYE[1]+2600,0],tilt);
    const a=roll+.012*sin(T*23)*(1-back),X1=X*cos(a)+Y*abs(sin(a)),Y1=Y*cos(a)+X*abs(sin(a)),life=rise(r,0,16);
    b.save();b.rotate(a);
    const lead=lightAt(min(head,mile[5])),o=stage(b,c,X1,Y1,T,eye,target,lerp(560,692,back),.74,[{at:lead,col:ivory,power:1.2,reach:520},{at:lightAt(clamp(s+200,0,mile[5])),col:hueAt(s),power:.9,reach:520}]);
    const call=callOf();
    if(tilt<.999){
      standing(o,T,{night:.8,life,wide:rise(eye[1],1300,2500),alive:h=>rise(r,call.get(h),call.get(h)+1.1),calm:1-back,lit:i=>rise(head,mile[i+1]-60,mile[i+1]+160)});
      const gone=span(r,13.6,16.8);if(gone<1)pressAt(o,1950,T,gone);
    }else sky(o,.8,0,true);
    // Above the air the blue goes out and the stars are there.
    const high=rise(r,22,25.4);if(high)heavens(b,X1,Y1,high,T);
    const sky0=LAST_EYE[1]-1500;lightRun(o,T,head,1+1.1*back*(1-lift),r>20?sky0+5030:1e5);
    // The fleet hangs right over the city: it comes into sight as the eye turns up.
    if(r>20.6){const was=o.opts.beams;spaceLight(o,0,1-rise(r,22.4,25.8));ship(o,[0,sky0+5320,0],5);for(const d of sides)ship(o,[d*2500,sky0+6050,1900],3.6);escorts(o,T,0,sky0);o.opts.beams=was;}
    for(let i=1;i<=5;i++){const u=span(head,mile[i]-20,mile[i]+1500);o.sparks(way[i],u,760,colors[i-1],countFor(120,80));o.flare(way[i],620,colors[i-1],.75*windowed(head,mile[i]-200,mile[i],mile[i]+900,mile[i]+2200));}
    // Air torn past the eye.
    const fast=(1-back)*rise(r,.3,1.6),dir=norm(sub(next,here)),wx=norm(cross([0,1,0],dir));
    for(let j=0;j<countFor(80,50);j++){
      const z=frac(noise(j)-s/1400)*1400+40,an=j*2.4,q=150+430*noise(j+6),p=add(add(add(ride1,dir,z),wx,q*cos(an)),[0,q*sin(an)*.8+20,0]),e=add(p,dir,70);
      const A=o.P.proj(p),B=o.P.proj(e);if(A&&B&&fast)o.items.push({d:A[2],draw:()=>line(b,[A,B],rgba(j%4?ivory:colors[j%5],.5*fast),min(9,2.4*o.P.f/A[2]))});
    }
    // Torn cloud on the way up.
    const cl=windowed(r,21.6,23,24.2,25.6);if(cl)for(let j=0;j<14;j++){const u=frac(noise(j)+r*.5);glow(b,(noise(j+5)*2-1)*X1*1.2,lerp(-Y1-500,Y1+500,u),380+260*noise(j+2),'#ffd2ae',.3*cl);}
    o.end();b.restore();if(r<21)weather(o);
  }
  // ---- Over the Earth: the fleet arriving, and the same fleet when the light comes up at it. ----
  const starlight=()=>memo('starlight',()=>M.texture(1450,1000,g=>{
    for(let i=0;i<132;i++){const x=noise(i)*1540,y=701-x*.39+(noise(i+1)-.5)*334;glow(g,x,y,82+205*noise(i+47),i%2?'#913979':'#375adb',.083);}
    for(let i=0;i<1120;i++){const x=1450*noise(i),y=1000*noise(i+87),r=.4+1.6*noise(i+18)**4;disc(g,x,y,r,rgba(ivory,.29+noise(i+6)*.71));if(i%23===0)glow(g,x,y,13,'#83caff',.63);}
  }));
  function heavens(b,X,Y,k,T,dx=0,dy=0){
    b.save();b.globalAlpha=k;box(b,-X,-Y,2*X,2*Y,fade(b,0,-Y,0,Y,'#03031a','#0c0c30','#141a48'));
    const w=max(2*X+300,(2*Y+300)*1.45),h=w/1.45;b.drawImage(starlight(),-w/2+dx,-h/2+dy,w,h);b.restore();
  }
  const WORLD=22000;
  // Painted a few rows a frame while the film is still on the ground. Finer weather than a whole globe needs: we only see its top.
  const earthMap=M.raster.slow(640,640,(u,v,q)=>{
    const h=M.fbm(8*u,8*v,5,0,712),cloud=M.fbm(9*u+3.4*h,9*v+2.6*M.fbm(5*u,5*v,3,0,91),5,0,247),dry=rise(h,.5,.56),green=rise(h,.57,.64),k=rise(cloud,.46,.68);
    for(let i=0;i<3;i++)q[i]=lerp(lerp(lerp([.03,.13+h*.42,.6][i],[.74,.5,.24][i],dry),[.3,.48,.26][i],green),[1,.97,.95][i],k);
  },120);
  // Mirrored four ways, so it repeats without a seam, with smaller copies for the distance.
  const seas=()=>memo('seas',()=>{const e=earthMap(),all=[M.texture(1280,1280,c=>{for(const x of [0,1])for(const y of [0,1]){c.save();c.translate(x?1280:0,y?1280:0);c.scale(x?-1:1,y?-1:1);c.drawImage(e,0,0);c.restore();}})];
    for(let i=0;i<4;i++){const p=all[i];all.push(M.texture(p.width/2,p.height/2,c=>c.drawImage(p,0,0,p.width/2,p.height/2)));}return all;});
  const dipAt=P=>Math.acos(WORLD/(WORLD+P.pos[1]));
  // Only the top of the globe is ever in sight from here: its edge is the true curve of the horizon, its seas lie flat under it.
  function earth(o,sunUp,bearing=.3){
    const {b,P,X,Y}=o,dip=dipAt(P),edge=seq(61,i=>{const a=P.yaw+(i/60-.5)*2.2;return P.proj(add(P.pos,[sin(a)*cos(dip),-sin(dip),cos(a)*cos(dip)],1e4));}).filter(Boolean);
    if(edge.length<3)return;const top=min(...edge.map(p=>p[1]));if(top>Y+60)return;
    for(const [w,a] of [[150,.06],[90,.1],[46,.2],[18,.4]])line(b,edge,rgba(tint('#4aa8ff','#ffb877',sunUp*.6),a),w);
    b.save();b.beginPath();edge.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));b.lineTo(X*3,Y*3);b.lineTo(-X*3,Y*3);b.closePath();b.clip();
    box(b,-X,-Y,2*X,2*Y,'#0a2c66');lay(o,seas(),46000,90000,s=>1-.55*rise(s,20000,80000),[17000,9000]);
    // Night lies over it until the sun is up; the air glows along the edge.
    box(b,-X,-Y,2*X,2*Y,fade(b,0,top,0,top+900,rgba(tint('#123a80','#ffb070',sunUp*.75),.5),rgba('#0b1f5a',.62-.34*sunUp),rgba('#060c34',.78-.3*sunUp)));
    for(const [w,a] of [[120,.1],[60,.2],[22,.4],[6,.9]])line(b,edge,rgba(tint('#6cc4ff','#ffe2a6',sunUp),a),w);
    const v=P.view(add(P.pos,[sin(bearing)*cos(dip),-sin(dip),cos(bearing)*cos(dip)],1e4));
    if(v[2]>0&&sunUp>0){const [x,y]=P.screen(v);glow(b,x,y+60,760,'#ffb964',.8*sunUp);}
    b.restore();
  }
  // One half of the flagship, its torn middle at x = 0. d is the side it lies on.
  const halfShip=d=>memo('half ship'+d,()=>{
    const m=(w,h,l,q,x,y=0,z=0,r)=>brick(w,h,l,q,d*x,y,z,r),n=countFor(13,8);
    const plates=seq(countFor(30,16),j=>m(18+46*noise(j),5+9*noise(j+2),26+74*noise(j+4),j%5?(j%2?K:I):A,22+136*noise(j+6),-59,(noise(j+8)*2-1)*300));
    const cut=(w,h,l,q,x,y,lift)=>M.over(join(...seq(6,j=>m(w,h,l/6+.2,q,x,y,(j-2.5)*l/6))),lift);
    return join(M.over(join(...plates),30),cut(176,70,760,K,90,10,0),m(150,40,800,I,92,62),cut(120,34,640,K,84,-38,8),cut(60,26,690,I,30,-46,12),
      ...seq(n,j=>m(168,13,18,j%3?I:A,92,-28,(j-(n-1)/2)*740/n)),
      ...seq(n,j=>m(44,9,26,j%2?R:K,132,-38,(j-(n-1)/2)*740/n)),
      cut(6,8,700,R,66,-60,34),cut(5,7,720,R,176,12,20),m(26,104,300,I,186,20,-60),m(30,18,330,A,188,74,-60),
      ...seq(countFor(5,3),j=>at(drum(21,30,I,countFor(10,6)),d*112,-66,-250+j*countFor(125,250))),
      ...seq(countFor(5,3),j=>at(drum(13,6,R,countFor(10,6)),d*112,-71,-250+j*countFor(125,250))),
      m(70,62,120,K,64,108,180),m(56,10,126,R,64,112,180),m(36,44,76,I,64,160,190),
      ...seq(3,j=>at(drum(25,40,A,8),d*(40+j*50),10,390,flatTurn)),...seq(3,j=>at(drum(19,6,R,8),d*(40+j*50),10,430,flatTurn)));
  });
  // What shows when it is split: glowing decks and torn ends of girders.
  const wound=d=>memo('wound'+d,()=>join(...seq(countFor(26,15),j=>brick(14+50*noise(j),10+12*noise(j+3),30,j%3?I:A,-d*(4+18*noise(j)),-44+118*noise(j+7),(j/countFor(26,15)-.5)*740,[.2*sin(j),0,.5*sin(j*3)])),
    ...seq(countFor(16,10),j=>brick(8,9+12*noise(j),40+70*noise(j+2),j%3?H:R,d*2,-34+92*noise(j+5),(noise(j+9)-.5)*660))));
  function ship(o,at1,s,split=0,roll=0){
    for(const d of sides){
      const r=turn(1.02*split+roll*.3,-d*.3*split,d*(.1+.3*split)*min(1,split*3)),p=add(at1,[d*split*230*s,split*split*-34*s+d*12*split*s,-split*110*s]);
      o.put(halfShip(d),p,r,s);if(split>.004)o.put(wound(d),p,r,s);
    }
  }
  function escorts(o,T,breakup,dy=0){
    for(let j=0;j<countFor(18,10);j++){
      const a=j*2.4+T*.05,r=1500+1400*noise(j),p=[r*sin(a)*(1+breakup*.8),dy+4900+1700*noise(j+4)-700*breakup*noise(j+8),r*cos(a)*.7+500];
      o.put(scout(),p,[breakup*6*noise(j),a+PI/2,breakup*9*(noise(j+2)-.5)],3.1);o.flare(p,190,red,.8*(1-breakup));
    }
  }
  // The fleet slides in over our heads and covers the sun.
  function arrival(b,c,X,Y,T){
    const u=T-SPACE1,o=stage(b,c,X,Y,T,track([[0,-340,4760,-2300],[4,-200,4700,-1700],[8,120,4560,-1300]],u),track([[0,0,4480,0],[4,40,4560,100],[8,60,4760,300]],u),600,.35);
    const day=1-rise(u,2.4,6.6);o.L.sun={dir:norm([.34,.3,.9]),power:.3+1.5*day,col:'#ffd9a8'};o.L.haze=null;o.L.amb=.26;o.L.ground='#241a38';o.opts.beams=M.beams(o.L,o.P.pos);
    heavens(b,X,Y,1,T,20*u);sunrise(o,.25+.75*day,[.25,.11,1]);earth(o,.15+.75*day,.25);
    const z=lerp(-5200,900,rise(u,-.9,8.2));
    ship(o,[90,5230,z],5);
    for(const d of sides)ship(o,[d*1900,5500,z+1500],3.4);
    for(let j=0;j<countFor(16,10);j++){const q=frac(j*.17+u*.1),p=[(noise(j)*2-1)*2100,4950+900*noise(j+4),z+1400-3600*q];o.put(scout(),p,[0,PI,.3*sin(j+u)],2.6);o.flare(add(p,[0,10,60]),150,red);}
    for(let j=0;j<6;j++){const q=span(u,3.2+j*.5,7.5+j*.5);if(q)o.put(press(),[(j%2?1:-1)*(420+j*90),5150-3600*q*q,1600+j*260],[0,u,0],.8);}
    o.end();
  }
  // The sun behind the Earth's edge: a slow swelling, never a flash. way1 is its bearing; its height follows the horizon.
  function sunrise(o,k,way1){
    if(k<=0)return;const {P,b,X,Y}=o,dip=dipAt(P),l=hypot(way1[0],way1[2]),e=-dip+way1[1];
    const v=P.view(add(P.pos,[way1[0]/l*cos(e),sin(e),way1[2]/l*cos(e)],1e5));if(v[2]<10)return;
    const [x,y]=P.screen(v);glow(b,x,y,1150,'#ff8f3c',.55*k);glow(b,x,y,620,'#ffc46b',.75*k);glow(b,x,y,270,ivory,k);disc(b,x,y,64,rgba('#fffbe6',k));
    for(let j=0;j<22;j++){const a=-PI*(.04+.92*j/21)+.02*sin(o.t*.7+j),r=(520+620*noise(j))*k;poly(b,[[x+30*cos(a-.03),y+30*sin(a-.03)],[x+r*cos(a-.022),y+r*sin(a-.022)],[x+r*cos(a+.022),y+r*sin(a+.022)],[x+30*cos(a+.03),y+30*sin(a+.03)]],fade(b,x,y,x+r*cos(a),y+r*sin(a),'#fff0b85c','#ffce7a00'));}
  }
  const scrap=i=>memo('scrap'+i,()=>[join(brick(70,14,120,I),brick(50,18,30,R,0,0,20)),join(brick(40,40,150,K),brick(46,10,60,A,0,20)),at(drum(30,90,I,7),0,-45,0),brick(110,10,84,A),join(brick(24,24,210,I),brick(64,20,20,I,20,0,60))][i]);
  // The light up there: starlight and the beam, until the sun is back. thick is the air still between the eye and the fleet.
  function spaceLight(o,dawn,thick=0){
    o.L.sun={dir:norm([.34,.16-.1*(1-dawn),.9]),power:.25+2.4*dawn,col:tint('#8aa0ff','#ffc98a',dawn)};o.L.haze=thick>0?[tint('#141a48','#8a5470',thick),0,1,.9*thick]:null;o.L.ground='#2a1e44';o.L.sky='#504487';o.L.amb=.34;o.opts.beams=M.beams(o.L,o.P.pos);
  }
  // The beam at full force: a white-hot core whose five colours tear and bleed unevenly along its edges.
  function torrent(o,top,w,k,u){
    const {P,b,items}=o,at=y=>P.proj([0,y,0]),n=countFor(64,44),ys=seq(n+1,j=>P.pos[1]-5200+j*11000/n).filter(y=>y>0&&y<top),pts=ys.map(y=>[y,at(y)]).filter(p=>p[1]);
    if(pts.length<2)return;const f=P.f;
    const ribbon=(side1,wide,col,a)=>{b.beginPath();const L=[],R=[];for(const [y,p] of pts){const m=w*f/p[2],c0=side1(y)*m,h=max(.5,wide(y)*m);L.push([p[0]+c0-h,p[1]]);R.push([p[0]+c0+h,p[1]]);}
      L.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));R.reverse().forEach(p=>b.lineTo(p[0],p[1]));b.closePath();b.fillStyle=rgba(col,a*k);b.fill();};
    items.push({d:pts[0][1][2]-900,draw:()=>{
      b.save();b.globalCompositeOperation='lighter';
      ribbon(()=>0,()=>2.5,gold,.13);ribbon(()=>0,y=>1.55+.12*sin(y*.004-u*9),'#ffb347',.24);
      for(const i of five){
        const q=i*1.7,run=y=>y*.00115*(1+.17*i)-u*(3.4+.5*i)+q,sway=y=>.62*sin(run(y))+.3*sin(run(y)*2.7+i*2)+.12*sin(y*.011-u*13+i);
        const body=y=>.16+.3*max(0,sin(run(y)*1.35+i*2.1))+.1*sin(y*.0052-u*8+q);
        ribbon(sway,y=>body(y)*1.7,colors[i],.22);ribbon(sway,body,colors[i],.5);
      }
      b.globalCompositeOperation='source-over';ribbon(y=>.05*sin(y*.006-u*11),y=>.36+.07*sin(y*.0036-u*10)+.05*sin(y*.013-u*17),'#fff3c4',.92);
      ribbon(()=>0,y=>.2+.05*sin(y*.008-u*14),'#ffffff',1);
      // Knots of light racing up it.
      for(let j=0;j<countFor(26,16);j++){const y=P.pos[1]-4200+frac(noise(j)+u*(.55+.3*noise(j+4)))*9400,p=at(y);if(!p||y<0||y>top)continue;const m=w*f/p[2],x=p[0]+(noise(j+7)*2-1)*m*.95;line(b,[[x,p[1]],[x,p[1]+m*(1.2+2*noise(j+2))]],rgba(j%3?'#fff7d8':colors[j%5],.85*k),max(1,m*.11));}
      b.restore();
    }});
  }
  function breaking(b,c,X,Y,T){
    const u=T-SPACE2,hitAt=1.2,cut=6.2,S1=5,hull=[0,5320,0];
    const eye=track([[0,260,1500,-900],[2.2,250,3150,-820],[4.4,330,3950,-900],[6.4,420,4250,-1500],[9,160,4800,-2700],[12.5,-120,4930,-3050],[17,-260,5010,-3250]],u);
    const target=track([[0,0,4100,0],[2.2,30,5500,60],[4.4,0,5320,120],[6.4,0,5250,0],[9,0,4950,0],[12.5,0,4900,0],[17,0,4930,0]],u);
    const split=.92*(1-Math.exp(-max(0,u-cut)*.15)),hot=rise(u,hitAt,cut),boom=rise(u,cut-.2,cut+.7),kick=u>cut?Math.exp((cut-u)*1.1):hot*.25;
    eye[0]+=kick*26*sin(u*31);eye[1]+=kick*22*sin(u*37+1);
    const dawn=rise(u,7.4,15),f=lerp(692,640,rise(u,4,9));
    const o=stage(b,c,X,Y,T,eye,target,f,.55-.2*dawn,[{at:[0,5000,-120],col:gold,power:.3+2.6*hot,reach:1100},{at:[0,5350,-700],col:'#ffd084',power:7*boom,reach:1700},{at:[-900,5700,-2300],col:'#9db4ff',power:.9,reach:1700}]);
    spaceLight(o,dawn);
    heavens(b,X,Y,1,T,-12*u);sunrise(o,dawn,[.3,.01+.07*dawn,1]);earth(o,dawn);
    ship(o,hull,S1,split);escorts(o,T,rise(u,cut,16));
    // Two more, caught by the wreck of the first.
    for(const d of sides){const s2=1-Math.exp(-max(0,u-cut-2.2-d*.7)*.2);ship(o,[d*2500,6050,1900],3.6,s2);if(s2>0){o.flare([d*2500,6050,1900],1300,'#ff9a4a',(1-s2)*.8);o.sparks([d*2500,6050,1900],span(u,cut+2.2+d*.7,cut+8),2400,gold,countFor(130,80));}}
    // The light from the city: it eats into the belly, then goes through.
    const through=rise(u,cut-.1,cut+1.2),top=hull[1]-290+9000*through,foot=[0,0,0],W1=92+46*boom;
    if(boom<1)shaft(o,foot,[0,top,0],W1,gold,1-boom,countFor(16,11));if(boom>0)torrent(o,top,W1*(1+.55*boom),boom,u);if(boom<1)braid(o,foot,[0,top,0],82*(1-boom)+4,colors,T,0,u<cut-.2);if(through>0&&through<1)o.flare([0,top,0],900,ivory,1-through);
    if(hot>0){
      const y=hull[1]-300,w=1-boom;
      if(w>0){
        for(let j=0;j<26;j++){const a=j*2.4,r=(130+560*hot*noise(j))*(1+.06*sin(u*9+j)),p=[r*sin(a),y-4,r*cos(a)*1.5],q=o.P.proj(p),v=o.P.proj([p[0]*.2,y-4,p[2]*.2]);if(q&&v)o.items.push({d:10,draw:()=>{line(b,[v,q],rgba('#ff8b32',.55*hot*w),30);line(b,[v,q],rgba('#fff0b0',hot*w),9);}});}
        o.flare([0,y-30,0],1000,'#ffb04a',hot*w);
      }
      for(let j=0;j<4;j++)o.sparks([0,y-20,0],u<cut+1?frac(u*.6+j*.25):0,1500,j%2?gold:ivory,countFor(80,46));
      o.sparks(hull,span(u,cut-.1,cut+6),4300,gold,countFor(330,210));o.sparks(hull,span(u,cut+.3,cut+8.5),3000,ivory,countFor(230,150));
      o.flare(hull,1900,'#ffc568',.95*windowed(u,cut-.8,cut+1.2,cut+2,cut+9));
    }
    // Wreckage, a good part of it coming our way.
    const fly=max(0,u-cut);
    if(fly)for(let j=0;j<countFor(120,74);j++){
      const a=j*2.4,near=j%4===0,sp=(near?210:330)*(.5+noise(j)),dir=norm([near?(sin(a)<0?-1:1)*(1.05+.4*abs(sin(a))):(sin(a)<0?-1:1)*max(.55,abs(sin(a))),(noise(j+5)-.45)*1.3,near?-1.3:cos(a)*.8]),p=add([0,hull[1],(noise(j+3)-.5)*3000],dir,sp*fly*(near?1.25:1.1)+80);
      const s=near?1+1.5*noise(j+7):2.4+2.4*noise(j+7);if(o.P.view(p)[2]<150)continue;
      o.put(scrap(j%5),p,[fly*(1+2*noise(j)),j,fly*(2*noise(j+1)-1)*1.6],s);if(j%5===0)o.flare(p,170,'#ff8a3a',.7);
    }
    // One wide ring of dust runs out from the break.
    const wv=span(u,cut,cut+6);if(wv>0&&wv<1){const r=300+5200*(1-(1-wv)**2),p=seq(65,i=>o.P.proj([r*sin(i*tau/64),hull[1],r*cos(i*tau/64)]));for(let i=0;i<64;i++)if(p[i]&&p[i+1])o.items.push({d:p[i][2],draw:()=>{line(b,[p[i],p[i+1]],rgba('#ffbe74',.35*(1-wv)),min(120,170*f/p[i][2]));line(b,[p[i],p[i+1]],rgba(ivory,.8*(1-wv)),min(20,26*f/p[i][2]));}});}
    o.end();
  }
  // ---- The page. ----
  function frameAt(b,c,T,X,Y){
    if(T<SPACE1)ancient(b,c,X,Y,old(T));
    else if(T<DIG)arrival(b,c,X,Y,T);
    else if(T<ACT2){const t=old(T);if(t<55.3)ancient(b,c,X,Y,t);if(t>53.35)descend(b,c,X,Y,t);}
    else if(T<ACT3)canalFlight(b,c,X,Y,T);
    else if(T<STAND)vaultShot(b,c,X,Y,T);
    else if(T<RIDE)standShot(b,c,X,Y,T);
    else if(T<SPACE2)ride(b,c,X,Y,T);
    else breaking(b,c,X,Y,T);
    lens(c,X,Y,T);
  }
  // Models and pictures are made ahead, one a frame, so no cut waits for them.
  const READY=[plan,sandstone,frieze,ripples,papyrus,()=>ridge(0),()=>ridge(1),vapour,carving,intaglio,steps,pylon,canal,palm,starlight,...five.flatMap(i=>[()=>dwelling(i),()=>jewel(i),()=>prism(i)]),
    ()=>ruin(0),()=>ruin(1),()=>ruin(2),()=>halfShip(1),()=>halfShip(-1),()=>wound(1),()=>wound(-1),press,scout,solarKey,pedestal,cradle,gate,callOf,()=>rig(15),()=>rig(16),look];
  let made=0;const make=()=>{if(made<READY.length){try{READY[made]();}catch{/* made again where it is used */}made++;return;}earthMap.steps.pop()?.();};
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
  function play(start,ms,pieces,rate=1){
    const sc=theatre(),{X,Y}=sc;
    for(const p of pieces)p.style.visibility='hidden';
    let last,told=false;
    const job=sc.shoot(ms,(b,c,s)=>{
      if(held){held();held=null;}
      const T=start+s*rate;last=[b,c];make();
      b.save();c.save();
      try{frameAt(b,c,T,X,Y);}catch(e){
        for(const x of [b,c]){for(let i=0;i<64;i++)x.restore();x.save();}
        if(!told){told=true;root.console?.warn?.('Ohranger: skipped a frame',T.toFixed(2),e);}
      }
      b.restore();c.restore();
      b.canvas.style.opacity=c.canvas.style.opacity=String(rise(T,0,1)*(1-rise(T,END-.45,END-.03)));
      kit.canvas.cover(T>1.1&&T<END-.6);
    },()=>{for(const p of pieces)p.style.visibility='';});
    const hold=()=>{if(last)bridge(...last);};
    return {finished:job.finished,stop:()=>{hold();job.stop();},hold};
  }
  async function charge(){
    const job=play(0,ACT2*1000,[]);await job.finished;job.hold();
  }
  const flight={duration:(ACT3-ACT2)*1000,wake:false,trail:({duration,pieces})=>play(ACT2,duration,pieces,(ACT3-ACT2)*1000/duration).stop,
    land:()=>play(ACT3,(END-ACT3)*1000,[]).finished};
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  themes.ohranger={models:lite?'light':'full',bench:{covers:true,moments:[24,66,76,84,95,108,117,130,145,151],ready:()=>{while(made<READY.length)make();}},
    get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
