import {W,H,ink,clamp,ghost} from './race.js';

const {PI,cos,sin}=Math, tau=2*PI;
const blue='#21395b',paper='#fff5d6',red='#d53b31';
function path(c,pts,fill,line,w=1){
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
  if(fill){c.fillStyle=fill;c.closePath();c.fill();}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke();}
}
function box(c,x,y,w,h,r,fill,line,lw=1){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke();}
}
function dot(c,x,y,r,fill,line,lw=1){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill){c.fillStyle=fill;c.fill();}
  if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke();}
}
function grad(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g;
}
function label(c,x,y,s,n,col=blue,font='Caveat'){
  c.textAlign='center';c.textBaseline='middle';c.font='700 '+n+'px '+font;c.fillStyle=col;
  c.fillText(s,x,y);
}
function place(c,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);}
function shade(c,k=1){
  c.shadowBlur=7*k;c.shadowOffsetX=3*k;c.shadowOffsetY=6*k;c.shadowColor='#3118086b';
}
function surface(scale){
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
  const c=canvas.getContext('2d');c.scale(canvas.width/W,canvas.height/H);c.lineCap=c.lineJoin='round';
  return c;
}
function chevron(c,x,y,a,col){
  place(c,x,y,a);
  for(let i=-7;i<15;i+=14)path(c,[[i-7,-12],[i+3,0],[i-7,12]],null,col,5);
  c.restore();
}
function paperClip(c,x,y,a){
  place(c,x,y,a);
  for(const [w,col] of [[7,'#64452655'],[5,'#43424c'],[2.5,'#e3e5db']]){
    c.beginPath();c.moveTo(-36,-10);c.lineTo(29,-10);c.arc(29,0,10,-PI/2,PI/2);
    c.lineTo(-31,10);c.arc(-31,2,8,PI/2,PI*1.5);c.lineTo(21,-6);c.arc(21,-1,5,-PI/2,PI/2);
    c.lineTo(-17,4);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  c.restore();
}
function stationery(c,o){
  const {x,y,w,h,a,kind}=o,L=-w/2,R=-L,T=-h/2,B=-T;
  place(c,x,y,a);
  c.save();shade(c);
  if(kind==='pencil'){
    const shape=[[L,T],[R-46,T],[R,0],[R-46,B],[L,B]];
    path(c,shape,'#f1b72f','#713911',2);c.restore();
    path(c,[[R-46,T],[R,0],[R-46,B],[R-53,B*.44],[R-46,0],[R-55,T*.55]],'#ffe2ae');
    path(c,[[R-15,-5],[R,0],[R-15,5]],blue);
    box(c,L,T,w-54,6,0,'#ffdd52');box(c,L,B-8,w-53,7,0,'#c7630b');
    box(c,L,T,23,h,3,'#e36f62');box(c,L+21,T-1,21,h+2,1,grad(c,0,T,0,B,'#746765','#fff2d2','#aaa599','#3c3b44'));
    for(let i=0;i<4;i++)box(c,L+24+i*5,T,1.6,h,0,'#13133074');
    if(w>147)label(c,-2,0,'TURBO   •   HB',12,'#7c4515','monospace');
  }else if(kind==='eraser'){
    box(c,L,T,w,h,10,'#b0a08f','#7b625a',2);c.restore();
    box(c,L,T-3,w,h-5,9,'#fef4da');
    box(c,L+15,T-5,w-35,h+3,3,grad(c,0,T,0,B,'#369bcb','#185d9d','#234178','#122d56'));
    box(c,L+21,T-4,6,h-3,0,'#e34240');label(c,5,-4,'ABC',20,paper,'monospace');
    for(let j=0;j<9;j++)dot(c,R-13+j%5*2,-10+sin(j*22)*6,1,'#42323855');
  }else if(kind==='fold'){
    const p=[[L,0],[L+12,T+8],[R,T],[R-10,B],[L+25,B-6]];
    path(c,p,'#efe2bf','#967659',1.7);c.restore();
    path(c,[[L,0],[R,T],[R-10,B]],grad(c,0,T,0,B,'#fffffd','#f8eac6','#baa580'));
    path(c,[[L,0],[R,T],[R-31,0]],'#fffef6','#b9a785',1);
    path(c,[[L,0],[R-10,B],[R-34,6]],'#fffef6','#b9a785',1);
    path(c,[[L+28,-3],[R-22,T+6]],null,'#588db8',1.5);
    path(c,[[L+35,5],[R-18,B-6]],null,'#ba3938',2.5);
  }else{
    c.restore();
    const pts=Array.from({length:64},(_,i)=>{
      const d=1+.08*sin(7*i*tau/64)+.07*cos(3*i*tau/64);
      return [d*R*cos(i*tau/64),d*B*sin(i*tau/64)];
    });
    path(c,pts,grad(c,L,0,R,B,'#352870','#251944','#171730'),'#422d6250',6);
    for(let i=0;i<11;i++)dot(c,R*1.29*cos(i*4),B*1.36*sin(i*4),1+i%5,'#262346');
    path(c,[[L*.55,T*.4],[L*.3,T*.7],[0,T*.74]],null,'#a495de',4);
    dot(c,L*.68,T*.16,3,'#dfdeff');
  }
  c.restore();
}
function ruler(c,r){
  const w=r.len,H=r.half;
  place(c,r.x,r.y,r.a);c.save();shade(c);
  box(c,0,-H,w,2*H,5,'#af612b','#653519',2);c.restore();
  box(c,0,-H,w,2*H-6,5,grad(c,0,-H,0,H,'#ffda83','#ecae50','#f6bf66','#dea041'));
  for(let i=0;i<32;i++)box(c,(i*57)%w*.5,H*sin(i*3.7),w*.49,1,0,'#84380920');
  for(let x=8;x<w-5;x+=6){
    const k=(x-8)/6;
    box(c,x,-H+2,1.5,k%10===0?20:k%5?8:13,0,'#573111');
    if(k%10===0)label(c,x+1,-H+30,String(k/10),14,'#653a26','monospace');
  }
  for(let i=52;i<w-20;i+=58)chevron(c,i,9,0,'#914520');
  box(c,3,H-12,w-6,2,0,'#ffdd89');
  c.restore();
}
function sheet(c,t){
  let seed=86+t.index;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  box(c,0,0,W,H,0,grad(c,0,0,W,H,'#d4ae78','#fff8df','#f9f2cd','#d5b87d'));
  box(c,9,4,W-16,H-10,7,'#b9935e');
  box(c,12,2,W-26,H-15,6,'#ffeed0','#997a53');
  box(c,15,0,W-37,H-23,6,grad(c,0,0,W,H,'#fff7da','#fff9e2','#f7eccb','#eed9a7'),'#9b6e3c',2);
  for(let y=48;y<799;y+=32)box(c,18,y,918,1.8,0,'#659fc552');
  for(let x of [80,86])box(c,x,0,1.5,800,0,'#e3565960');
  for(let j=0;j<12500;j++){
    c.fillStyle=j%2?'#ac763315':'#fffffc40';c.fillRect(20+rand()*914,rand()*800,rand()*5,rand()*2.6);
  }
  for(let y=34;y<800;y+=49){
    dot(c,36,y,10,'#58402d','#fffbdf',3);
    box(c,0,y-2,38,11,6,'#3b26124d');
    box(c,0,y-6,39,11,6,grad(c,0,y-6,0,y+5,'#3b2b24','#ffebc2','#a77739','#443320'),'#412e21',1.6);
  }
  // Ink boundaries and paired crayon marks. The ruling shows through the road.
  const line=t.line.map(p=>[p.x,p.y]);line.push(line[0]);
  path(c,line,null,'#705d3d35',2*t.width+14);
  path(c,line,null,blue,2*t.width+8);
  path(c,line,null,'#fffcee',2*t.width+1);
  path(c,line,null,'#f2dfb6',2*t.width-11);
  path(c,line,null,'#f9edce',2*t.width-25);
  // On inside hairpins an offset line doubles back. Cut the inner road
  // out of a separate strip of ink so even the tight bends stay clean.
  const edge=surface(c.canvas.width/W);
  edge.lineCap='butt';
  path(edge,line,null,blue,2*t.width-6);
  path(edge,line,null,'#fff6da',2*t.width-12);
  for(let i=0;i<5;i++){
    const pts=[];
    for(let d=12;d<t.length/5-6;d+=3){
      const p=t.at(i*t.length/5+d);
      pts.push([p.x,p.y]);
    }
    edge.setLineDash([19,10]);path(edge,pts,null,ink[i],2*t.width-15);
  }
  edge.setLineDash([]);
  edge.globalCompositeOperation='destination-out';edge.lineCap='round';
  path(edge,line,null,blue,2*t.width-28);
  c.drawImage(edge.canvas,0,0,W,H);
  for(let i=0;i<420;i++){
    const d=rand()*t.length,p=t.at(d,(rand()-.5)*t.width*1.4);
    path(c,[[p.x,p.y],[p.x+cos(p.a)*13,p.y+sin(p.a)*13]],null,'#74543819',1+rand()*2);
  }
  for(let j=0;j<15;j++){
    const p=t.at((j+.6)/15*t.length);
    chevron(c,p.x,p.y,p.a,'#74664465');
  }
  for(let i=0;i<5;i++){
    const {x,y,a}=t.at(t.length*i/5);
    place(c,x,y,a);
    if(!i){
      const h=(t.width-13)/6;
      for(let j=-6;j<6;j++)for(let k=0;k<3;k++)
        box(c,(k-1.5)*h,j*h,h+.5,h+.5,0,(k+j)%2?'#fffee8':blue);
    }else{
      for(let s of [-1,1])path(c,[[-10,s*(t.width-18)],[0,s*(t.width-30)],[10,s*(t.width-18)]],ink[i]);
    }
    c.restore();
  }
  if(t.bridge)ruler(c,t.bridge);
  for(const prop of t.props)stationery(c,prop);
  // Margin doodles and slightly torn strips of tape.
  for(const [x,y,r] of [[81,742,16],[109,762,9],[78,706,6],[901,87,15],[881,62,7]]){
    const star=Array.from({length:10},(_,j)=>{
      const a=j*PI/5-1.4,d=j%2?r*.51:r;
      return [x+d*cos(a),y+d*sin(a)];
    });
    path(c,star,'#ffcd4c',blue,2.4);
  }
  for(const [x,y,a] of [[322,14,-.04],[626,790,.055]]){
    place(c,x,y,a);
    box(c,-60,-12,120,24,0,'#d2b06766','#b5996030');
    for(let i=-53;i<54;i+=10)path(c,[[i,-11],[i-4,10]],null,'#fffbd960',5);
    c.restore();
  }
  place(c,191,37,-.052);
  label(c,0,0,'Class  1–B   /   1989',26);path(c,[[-91,15],[3,12],[86,16]],null,red,2);
  c.restore();
  label(c,825,37,'No. 0'+(t.index+1),29,blue);
  paperClip(c,700,21,.11);
  place(c,848,753,-.21);label(c,0,0,'Go!!',43,red);
  path(c,[[-48,20],[33,17],[9,26],[48,23]],null,red,3);c.restore();
  path(c,[[877,801],[938,742],[938,802]],'#b18e58');
  path(c,[[877,801],[938,742],[883,749]],grad(c,906,778,884,745,'#d2b574','#fffee7'),'#b49153');
}
function seal(c,t,progress,clock){
  const [x,y,r]=t.seal;
  place(c,x,y);c.scale(r/100,r/100);
  for(const radius of [94,101])dot(c,0,0,radius,null,'#57456365',2);
  for(let j=0;j<5;j++){
    const u=clamp(progress*5-j),pts=[];
    for(let k=0;k<=70;k++){
      const a=-PI/2+tau*j/5+2*tau*k/350,d=90-53*sin(PI*k/70)**2;
      pts.push([cos(a)*d,sin(a)*d]);
    }
    path(c,pts,null,'#654d724d',3.5);
    if(u)path(c,pts.slice(0,1+Math.floor(u*70)),null,ink[j],5);
    dot(c,...pts[0],8,u===1?ink[j]:paper,ink[j],3);
  }
  // The small blot from detention, trapped inside the five interlaced loops.
  c.translate(0,2*sin(clock*2.2));c.rotate(.07*sin(clock*3));
  for(let i=0;i<6;i++){
    c.rotate(PI/3);
    path(c,[[0,15],[8,22],[6,32]],null,blue,3);
    dot(c,6,32,2.7,blue);
  }
  dot(c,0,0,20,blue);
  for(const s of [-1,1])path(c,[[2*s,-1],[14*s,-8],[10*s,4],[3*s,4]],paper);
  c.restore();
}
function toy(c,v,ghosted,brake){
  place(c,v.x,v.y,v.a);c.scale(1.09,1.09);
  if(ghosted)c.globalAlpha=.44;
  else{
    box(c,-24,-11,54,33,10,'#28190445');box(c,-26,-13,54,31,9,'#28190450');
  }
  for(const s of [-1,1]){
    for(let x of [-20,10]){
      box(c,x,12*s-4,13,9,2,'#11162a','#202237',1);
      box(c,x+2,14*s,8,1,0,'#6d7291');
    }
  }
  const body=ghosted?'#117bd4':'#ec3329';
  box(c,-26,-14,53,28,7,grad(c,0,-14,0,14,ghosted?'#9cf8fa':'#ff9771',body,body,ghosted?'#2d4085':'#8a1421'),'#231c2b',2);
  box(c,-24,-3,50,6,0,paper);
  for(let s of [-1,1]){
    box(c,19,s*9-3,6,6,1,'#fff4bd','#462322',1);
    box(c,-26,s*9-3,4,6,1,brake?'#ffffa7':'#ec5333');
    if(brake)dot(c,-26,s*9,6,'#fb392e83');
  }
  path(c,[[-15,-10],[6,-11],[13,-9],[13,9],[6,11],[-15,10],[-19,6],[-19,-6]],'#142d47','#ffdfa0',1.4);
  path(c,[[5,-9],[11,-8],[11,-5],[7,2]],'#88c6e7');
  box(c,-11,-10,15,20,3,body);dot(c,-3,0,7,paper);
  label(c,-3,0,'1',12,blue,'monospace');
  box(c,-27,-16,5.5,32,2,body,blue,1.5);
  c.restore();
}
export function painter(canvas){
  const g=canvas.getContext('2d');
  let track,page,trail,prev;
  function start(t){
    if(!page||track!==t){
      track=t;page=surface(canvas.width/W);sheet(page,t);
    }
    trail=surface(canvas.width/W);prev=null;
  }
  function mark(v){
    if(prev&&Math.hypot(v.x-prev.x,v.y-prev.y)<2.7)return;
    const col=ink[Math.min(4,Math.floor(v.best/track.length*5))];
    if(prev){
      const wheel=(p,s)=>[p.x-15*cos(p.a)-s*sin(p.a),p.y-15*sin(p.a)+s*cos(p.a)];
      for(const s of [-10,10])path(trail,[wheel(prev,s),wheel(v,s)],null,col,4.6);
    }
    prev={x:v.x,y:v.y,a:v.a};
  }
  function draw(v,{race,best,brake,motion,clock,count,stamp}){
    g.drawImage(page.canvas,0,0);g.drawImage(trail.canvas,0,0);
    g.save();g.scale(canvas.width/W,canvas.height/H);
    g.lineJoin=g.lineCap='round';
    const progress=v.best/track.length;
    seal(g,track,progress,motion?clock:0);
    // Quick pen flicks off the tail, and a burst of pencil shavings on contact.
    if(motion&&race&&!v.finished){
      place(g,v.x,v.y,v.a);
      if(v.speed>194)for(const sign of [-1,1]){
        const y=sign*17,run=10*sin(clock*26+sign);
        path(g,[[-32,y],[-55+run,y]],null,v.ruler?'#c87c0c':'#24305287',2.7);
        path(g,[[-24,y*1.28],[-42-run,y*1.28]],null,'#34426170',1.7);
      }
      if(v.hit){
        const u=1-v.hit/.23;
        g.globalAlpha=1-u;
        for(let i=0;i<7;i++){
          const a=i*2.4,d=12+u*(19+i*4);
          path(g,[[17+cos(a)*d,sin(a)*d],[17+cos(a)*(d+10),sin(a)*(d+10)]],null,i%2?red:'#f4ab11',4);
        }
      }
      g.restore();
    }
    const other=race&&ghost(best,v.ticks);
    if(other)toy(g,other,true,false);
    toy(g,v,false,brake);
    if(!race&&count===0&&track.index!==5){
      const q=track.at(0,track.width+37);
      place(g,q.x,q.y,.03);
      label(g,0,-1,'Start  →',36,red);g.restore();
    }
    if(count>0){
      const [x,y]=track.seal;
      dot(g,x,y,52,blue,paper,3);
      label(g,x,y,Math.ceil(count),76,paper,'monospace');
    }
    if(v.finished){
      place(g,track.seal[0],track.seal[1],-.21);
      if(motion){
        const u=clamp((1.15-stamp)*5);
        const z=1+.63*(1-u)**2;
        g.scale(z,z);g.globalAlpha=u;
        if(u===1){
          g.save();
          const burst=clamp((.95-stamp)*1.7);
          g.globalAlpha=1-burst;
          for(let j=0;j<30;j++){
            const a=j*tau/30,d=60+burst*(j%2?98:142);
            path(g,[[cos(a)*d,sin(a)*d],[cos(a)*(d+19),sin(a)*(d+19)]],null,ink[j%5],5);
          }
          g.restore();
        }
      }
      box(g,-106,-35,212,70,5,'#fff4d4ed',red,6);
      label(g,0,3,'SEALED',54,red,'monospace');g.restore();
    }
    g.restore();
  }
  return {start,draw,mark};
}
