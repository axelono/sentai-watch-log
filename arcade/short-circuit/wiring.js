import {N,E,S,W,steps,dirs,opposite} from './boards.js';
import {PI,TAU,sin,cos,abs,min,max,mix,clamp,ease,noise,ink,cream,gold,ice,pink,surface,vert,hor,radial,shade,box,poly,cut,disc,line,glow,type,at,bolt,screw,lamp,texture,well,plate,brass,icon,arc} from './paint.js';
const blue='#39cdff';
const channels=[blue,pink];
export function center(grid,n,i){
  const size=grid.side/n;
  return [grid.x+(i%n+.5)*size,grid.y+(Math.floor(i/n)+.5)*size];
}
// Constant-distance arc around the shared corner for a bent pipe.
export function along(edge,out,t){
  const [a,b]=steps[edge],[x,y]=steps[out];
  if(opposite(edge)===out)return [50*a*(1-2*t),50*b*(1-2*t)];
  const s=1-sin(PI*t/2),q=1-cos(PI*t/2);
  return [50*(a*s+x*q),50*(b*s+y*q)];
}
function conduit(c,edge,out){
  const points=Array.from({length:27},(_,i)=>along(edge,out,i/26));
  const stroke=(w,col,d=0,e=0)=>{
    c.save();c.translate(d,e);poly(c,points,null,col,w,false);c.restore();
  };
  c.save();c.beginPath();c.rect(-50,-50,100,100);c.clip();
  c.lineJoin='round';c.lineCap='butt';
  shade(c,'#000d',6,4,1);
  stroke(33,'#060d18');shade(c,null,0);
  stroke(31,'#4e281a');
  stroke(29,'#cc6635',0,1);stroke(27,'#763117',0,-.3);
  stroke(24,'#ba5323',-.6,-1);
  stroke(21,'#f4873e',-1,-2);stroke(15,'#ffa462',-2.4,-3.3);
  stroke(10,'#ffbf82',-3.6,-4.5);stroke(5,'#ffe5b6',-4.6,-5.2);
  stroke(1.6,'#fff8dd',-4.9,-5.9);
  stroke(5,'#9e461d80',3.7,6.9);
  stroke(1.3,'#ffad5f80',5.1,8.6);
  for(const d of [edge,out]){
    const [x,y]=steps[d];
    at(c,0,0,1,Math.atan2(y,x));
    const cols=['#492510','#ce7231','#ffdf92','#fff8ca','#df8837','#9c4e1e','#54230f','#c07434'];
    if(x<0||y>0)cols.reverse();
    for(const [a,w,h] of [[34.5,3,35],[39,9,38]]){
      box(c,a,-h/2,w,h,1.2,vert(c,-h/2,h,...cols),'#471f10',1);
      line(c,a+.8,-h/2+2,a+.8,h/2-2,'#ffeb9d99',1);
    }
    box(c,48,-13,2.2,26,0,vert(c,-13,26,'#8e5439','#f7c584','#582412'));
    c.restore();
  }
  c.restore();
}
function instrument(c,kind){
  if(kind==='wire')return;
  disc(c,0,0,19,'#12202a','#301708',2);
  disc(c,0,0,17,brass(c,-16,34));disc(c,0,0,14,ink);
  if(kind==='bulb'){
    disc(c,0,-1,12,radial(c,-4,-5,19,'#ffefa2','#d78822','#7c3810'));
    poly(c,[[-5,8],[-5,2],[-8,-3],[-3,0],[0,-5],[3,0],[8,-3],[5,2],[5,8]],null,'#fff4af',1.8,false);
    for(let i=0;i<3;i++)line(c,-5,7+i*2,5,7+i*2,'#463020',1.4);
    disc(c,-6,-6,2.6,'#ffffddd9');
  }else if(kind==='cap'){
    disc(c,0,0,13,'#064645');icon(c,'ice',0,0,.86,'#87ffbe');
  }else{
    disc(c,0,0,13,'#991d10');
    for(const x of [-7,0])poly(c,[[x,-6],[x+6,0],[x,6]],null,'#ffedb9',3,false);
  }
}

const cache=new Map();
function face(mask,kind){
  const key=mask+kind;
  if(cache.has(key))return cache.get(key);
  const c=surface(100,100,2.4);
  c.translate(50,50);
  if(kind==='cut'){
    cache.set(key,c.canvas);return c.canvas;
  }
  cut(c,-49,-49,98,98,6,vert(c,-49,98,'#719eca','#27477d','#051320'),'#050d18',1.7);
  cut(c,-46,-46,92,90,5,vert(c,-46,90,'#204b86','#143669','#142951'),'#1a3665',1.4);
  cut(c,-44,-44,88,85,5,radial(c,-13,-45,99,'#3261a2','#1c427a','#142b54'),'#35639a',1.15);
  line(c,-37,-43,37,-43,'#8cbfea62',1.2);
  texture(c,-43,-43,86,84,.069);
  for(const s of [-1,1])for(const d of [-1,1]){
    disc(c,s*37,d*37,3.8,'#091731','#6793bc99',1);
    disc(c,s*37,d*37,2.1,vert(c,d*37-2,4,'#7288a1','#1b3054'));
    line(c,s*37-1,d*37-1,s*37+1,d*37+1,'#14284d',1);
  }
  if(kind==='burn'){
    cut(c,-46,-46,92,92,5,radial(c,0,0,62,'#070710','#191a22','#34313a'));
    for(let j=0;j<9;j++)for(const s of [-1,1])
      poly(c,[[-39+9*j,s*41],[-34+9*j,s*41],[-29+9*j,s*34],[-34+9*j,s*34]],'#ad5d26');
    disc(c,0,0,26,'#0b0c11','#695345',3);
    for(let j=0;j<9;j++){at(c,0,0,1,j*1.76);poly(c,[[7,0],[27,7],[31,-.3],[42,-4]],null,'#030710',3,false);c.restore();}
    for(const s of [-1,1])line(c,-11,11*s,11,-11*s,'#dd6437',5);
    texture(c,-43,-43,86,86,.1);
  }else if(kind==='bridge'){
    // A porcelain saddle insulates the two straight-through channels.
    conduit(c,N,S);
    cut(c,-29,-30,58,60,7,hor(c,-29,58,'#657383','#fff6d6','#809cac'),ink,3);
    conduit(c,W,E);
    for(const x of [-22,18])box(c,x,-20,5,40,2,'#c6e7f7',ink,1.5);
    for(const y of [-24,24])line(c,-9,y,9,y,ink,3);
  }else{
    const [edge,out]=dirs.filter(d=>d&mask);
    conduit(c,edge,out);
    const p=along(edge,out,.5);
    at(c,...p);instrument(c,kind);c.restore();
  }
  cache.set(key,c.canvas);
  return c.canvas;
}
function coils(c,x,y,k,source,col){
  at(c,x,y,k);
  if(!source)c.scale(-1,1);
  cut(c,-28,-41,55,82,8,'#0a1727','#536277',2);
  // Porcelain neck and stepped copper contacts into the first tile.
  box(c,6,-16,29,32,3,vert(c,-16,32,'#645531','#fff4cf','#baa586','#67533c'),ink,1.5);
  for(let i=0;i<3;i++)box(c,16+6*i,-19,4,38,1,brass(c,-19,38),'#522c15');
  box(c,-18,-34,35,68,5,hor(c,-18,35,'#212f48','#8fa3b5','#233148','#050f1b'),ink,2);
  if(source){
    for(let i=-5;i<=5;i++)box(c,-18.5,i*6-2,37,4,1,hor(c,-18,37,'#455572','#c6d9eb','#ffffff','#91a8c7','#354c66'));
  }
  for(const s of [-1,1])box(c,-21,29*s-4,42,8,2,brass(c,29*s-4,8),ink,1);
  disc(c,-1,0,23,brass(c,-23,46),ink,2);
  disc(c,-1,0,18,radial(c,-7,-8,30,col,source?'#0954a5':'#ad4e0b',ink),'#1a2130',2);
  if(source)bolt(c,-1,0,27,'#fff9cb');
  else {
    disc(c,-1,0,12,'#321905','#ffbe46',2);
    poly(c,[[4,-7],[-4,0],[4,7]],null,'#ffdd81',3.7,false);
  }
  c.restore();
}
export function bed(c,L,board){
  const [x,y,w,h]=L.bay,{x:gx,y:gy,side}=L.grid;
  const n=board.n,d=side/n,k=(gx-x)/68;
  well(c,x,y,w,h,18);
  cut(c,x+7,y+8,w-14,h-16,12,vert(c,y,h,'#283750','#162439','#263852','#111e34'));
  texture(c,x+11,y+11,w-22,h-22,.09);
  for(const s of [-1,1]){
    const u=s<0?gx-34*k:gx+side+34*k;
    for(const p of [-1,1]){
      const a=u+p*11*k;
      box(c,a-4,gy+23,8,side-46,2,hor(c,a-4,8,'#482818','#c38c53','#865026','#32190d'),ink,2);
    }
    for(let j=0;j<2;j++){
      const p=gy+side*j+(j?-1:1)*21;
      box(c,u-15,p-7,30,14,2,vert(c,p-7,14,'#6e8093','#2b3749','#111b2c'),ink,1);
      screw(c,u,p,4.6);
    }
    for(let j=1;j<15;j++){
      const v=gy+side*j/15;
      if(board.lanes.some(l=>abs(v-(gy+(Math.floor((s<0?l.from:l.to)/n)+.5)*d))<51*k))continue;
      box(c,u-14*k,v-7,28*k,14,3,vert(c,v-7,14,'#8696a5','#27354a','#152236'),ink,1.4);
      line(c,u-8*k,v,u+8*k,v,'#101826',4);
      line(c,u-6*k,v,u+6*k,v,s===1?'#d99535':'#55bbd4',2);
    }
  }
  cut(c,gx-9,gy-9,side+18,side+18,8,vert(c,gy,side,'#091329','#697685','#07111c','#8091a0'),ink,2);
  box(c,gx-4,gy-4,side+8,side+8,4,'#040c19','#111e30',2);
  if(board.index===7){
    const bevel=(n-3)*d/2;
    for(const i of [0,1,2,3]){
      at(c,gx+side/2,gy+side/2,1,i*PI/2);
      c.translate(-side/2,-side/2);
      poly(c,[[0,0],[bevel,0],[0,bevel]],vert(c,0,bevel,'#334760','#1d2942'));
      line(c,0,bevel,bevel,0,gold,4);screw(c,16,16,6);
      c.restore();
    }
  }
  for(const l of board.lanes){
    const col=l.id?pink:blue;
    for(const source of [true,false]){
      const u=source?gx-34*k:gx+side+34*k;
      const v=center(L.grid,n,source?l.from:l.to)[1];
      const tint=source?col:l.id?pink:gold;
      coils(c,u,v,k,source,tint);
      if(board.lanes.length>1){
        box(c,u-15,v-59*k,30,19*k,3,ink);
        type(c,l.id?'II':'I',u,v-49*k,17,tint,{mono:true});
      }
    }
  }
}
function pipe(c,tile,k,x,y,angle=0,scale=1){
  at(c,x,y,k*scale,angle);
  c.drawImage(face(tile.mask,tile.kind),-50,-50,100,100);
  c.restore();
}
function relay(c,game,i,t,k,x,y){
  const tile=game.cells[i],r=tile.relay,lane=game.lanes[r.id];
  const lit=lane.powered>=r.order, next=lane.powered+1===r.order;
  const waiting=game.waiting(i),col=lit?'#a1ff9b':r.id?pink:ice;
  at(c,x,y,k);
  if(next&&!game.error){
    const pulse=.5+.5*sin(5*t);
    cut(c,-46,-46,92,92,8,null,waiting?gold:col,waiting?5+2*pulse:2.8);
    if(waiting)glow(c,0,0,58,gold,.25+.25*pulse);
  }
  // Lane shape also tells the two circuits apart without colour.
  at(c,-27,-27);
  if(r.id)disc(c,0,0,21,col,ink,3);
  else cut(c,-20,-20,40,40,6,col,ink,3);
  if(lit)poly(c,[[-11,0],[-3,8],[11,-9]],null,ink,5,false);
  else type(c,String(r.order),0,1,36,ink);
  c.restore();
  if(game.clamped(i)){
    for(const y of [-38,38])cut(c,-28,y-6,56,12,3,brass(c,y-6,12),ink,2);
    at(c,26,25);
    disc(c,0,0,21,ink,gold,2);
    box(c,-7,-13,14,20,7,null,gold,4);
    box(c,-12,-4,24,17,3,gold);disc(c,0,3,3,ink);
    c.restore();
  }else if(waiting){
    disc(c,26,25,21,gold,ink,3);icon(c,'rotate',26,25,1.2,ink);
  }
  c.restore();
}
export function drawGrid(c,L,game,ui){
  const {board,lanes,cells}=game,n=board.n;
  const {grid:g}=L,k=g.side/n/100;
  const {time:t,motion,hover,held,drag,spin,slide,selected,hint,clock}=ui;
  const pos=i=>center(g,n,i);
  const flying=slide&&clock-slide.start<.18&&motion;
  const heldUp=drag&&held!==null;
  for(let i=0;i<cells.length;i++){
    const tile=cells[i];
    if((heldUp&&i===held)||(flying&&(i===slide.i||i===slide.j)))continue;
    const turn=motion&&spin?.i===i?1-ease((clock-spin.start)/.18):0;
    const [x,y]=pos(i);
    pipe(c,tile,k,x,y,-turn*PI*.5,1-.08*sin(turn*PI));
    if(!game.canEdit(i))continue;
    if(i===hover||i===selected){
      const col=i===selected||heldUp?gold:ice;
      cut(c,x-47*k,y-47*k,94*k,94*k,6*k,col+'18',col,2.6);
    }
  }
  if(flying)for(const [a,b] of [[slide.i,slide.j],[slide.j,slide.i]]){
    const [x,y]=pos(a),[u,v]=pos(b);
    const r=ease((clock-slide.start)/.18);
    pipe(c,cells[a],k,mix(u,x,r),mix(v,y,r),0,1-.16*sin(PI*r));
  }
  if(heldUp){
    c.save();shade(c,'#050712d9',13,8);
    pipe(c,cells[held],k,drag.x,drag.y,.04,1.05);c.restore();
  }
  if(hint){
    c.save();c.lineCap=c.lineJoin='round';
    board.answer.forEach((mask,i)=>{
      if(!mask)return;
      if(mask===15){
        at(c,...pos(i),k);
        for(const col of [ink,'#74ffbc']){
          const w=col===ink?12:6;
          line(c,-50,0,50,0,col,w);line(c,0,-50,0,50,col,w);
        }
        c.restore();return;
      }
      const [a,b]=dirs.filter(v=>mask&v);
      at(c,...pos(i),k);
      const curve=Array.from({length:13},(_,j)=>along(a,b,j/12));
      poly(c,curve,null,'#01151f',12,false);poly(c,curve,null,'#74ffbc',6,false);
      c.restore();
    });
    c.restore();
  }
  for(const l of lanes){
    const sy=pos(l.from)[1],ey=pos(l.to)[1],col=channels[l.id],r=(g.x-L.bay[0])/68;
    const pulse=sin(t*4)*.12;
    glow(c,g.x-34*r,sy,54*r,col,.64+pulse);
    const lit=l.done||(!game.live&&game.active&&game.connected(l,true));
    glow(c,g.x+g.side+34*r,ey,lit?60*r:42*r,l.id?pink:gold,lit ? .95 : .3+pulse);
    if(lit){
      arc(c,g.x+g.side-7*r,ey,g.x+g.side+25*r,ey,t,l.id?pink:gold,3*r,2);
      for(const s of [-1,1])lamp(c,g.x+g.side+34*r,ey+s*32*r,5*r,l.id?pink:gold,true);
    }
    for(const s of [-1,1])arc(c,g.x-31*r,sy+s*17*r,g.x-31*r,sy+s*33*r,t+s,col,3*r,.95);
    // Lock the whole tile visibly on entry but fill only the travelled arc.
    for(const f of l.trail){
      at(c,...pos(f.i),k);
      if(cells[f.i].kind!=='bridge')cut(c,-47,-47,94,94,6,col+'30',col+'c0',1.7);
      const points=Array.from({length:20},(_,i)=>along(f.edge,f.out,i/19*f.progress));
      c.lineCap=c.lineJoin='round';
      for(const [a,b] of [[25,col+'70'],[14,col],[6,'#f5ffff']])poly(c,points,null,b,a,false);
      if(f.progress>=1&&!['wire','bridge'].includes(cells[f.i].kind)){
        const [x,y]=along(f.edge,f.out,.5);
        glow(c,x,y,52,cells[f.i].kind==='bulb'?gold:ice,.94);
        disc(c,x,y,9,'#fff7c8');
      }
      c.restore();
    }
    if(l.done)continue;
    const tip=l.front;
    let x=g.x-4,y=sy;
    if(tip){
      const mid=pos(tip.i),[dx,dy]=along(tip.edge,tip.out,tip.progress);
      x=mid[0]+k*dx;y=mid[1]+k*dy;
    }
    glow(c,x,y,48*k,col,.85);disc(c,x,y,5.5*k,'#f5ffff');
    for(let i=0;i<(tip?6:3);i++){
      const a=i*2.39+t*1.5,d=k*(14+6*sin(i+t*11));
      arc(c,x,y,x+cos(a)*d,y+sin(a)*d,t+i,col,3,1.1);
    }
  }
  cells.forEach((tile,i)=>{
    if(tile.relay)relay(c,game,i,t,k,...pos(i));
    if(tile.kind==='bridge'&&tile.used===15){
      // Restore the overpass even if the last current went underneath.
      const upper=lanes.find(l=>l.trail.some(f=>f.i===i&&(f.edge===W||f.edge===E)&&f.progress>=1));
      if(!upper)return;
      at(c,...pos(i),k);
      line(c,-21,0,21,0,ink,23);line(c,-22,0,22,0,channels[upper.id],15);line(c,-23,0,23,0,cream,5);
      c.restore();
    }
  });
  if(board.index===7){
    // Join the bevels at the same eight points as the key in the final shot.
    const a=g.side*(n-3)/(2*n),b=g.side-a,d=g.side;
    const ends=[[a,0],[b,0],[d,a],[d,b],[b,d],[a,d],[0,b],[0,a]];
    const live=lanes.reduce((sum,l)=>sum+(l.done?4:min(3,Math.floor(l.trail.length/(board.hard?5:3)))),0);
    ends.forEach(([x,y],j)=>{
      const u=g.x+x,v=g.y+y;
      disc(c,u,v,10*k,brass(c,v-10*k,20*k),ink,2);
      lamp(c,u,v,5.7*k,j<4?ice:pink,j<live);
    });
  }
  if(game.freeze>0){
    // The discharge hangs in midair. Keep the sockets readable below it.
    const alpha=clamp(game.freeze*2);
    const {x,y,side:d}=g;
    c.save();c.globalAlpha=alpha;
    cut(c,x,y,d,d,4,'#28d6f719','#68ffff',3);
    for(let i=0;i<4;i++){
      at(c,x+d/2,y+d/2,1,PI*i/2);
      c.translate(-d/2,-d/2);
      arc(c,1,1,d,1,t+i,'#54e7ff',6,1.6);
      const a=ice+'68';
      for(let j=0;j<9;j++){
        const r=6+noise(i*27+j)*28,u=noise(i*47+j+805)*d;
        poly(c,[[u-r/3,1],[u+r*.5,r],[u+r/3,1]],a);
      }
      c.restore();
    }
    if(motion)for(let i=0;i<180;i++){
      const u=x+noise(i+441)*d,v=y+noise(i+22)*d;
      disc(c,u,v,noise(i*5)*2+.3,'#edffffc0');
      if(i%9===0)glow(c,u,v,17,ice,.51);
    }
    c.restore();
  }
  if(game.error){
    const {i,edge}=game.error,[x,y]=pos(i),[a,b]=steps[edge]||[0,0];
    cut(c,x-46*k,y-46*k,92*k,92*k,5,'#ff251942','#ff5746',3);
    glow(c,x+a*49*k,y+b*49*k,56*k,'#ff400b',1);
  }
}
