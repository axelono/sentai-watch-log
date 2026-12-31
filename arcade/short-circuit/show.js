import {PI,TAU,sin,cos,abs,min,max,clamp,ease,mix,noise,ice,gold,ink,cream,radial,vert,hor,surface,box,poly,cut,disc,line,glow,type,at,screw,lamp,texture,brass,arc} from './paint.js';

export function sparks(ui,x,y,count,color){
  for(let i=0;i<count;i++){
    const a=Math.random()*TAU,v=(.21+Math.random())*(count>40?365:146);
    ui.fx.push({x,y,vx:v*cos(a),vy:v*sin(a)-v*.35,t:0,life:.29+Math.random()*.55,col:i%4?color:'#fff7dd'});
  }
}
export function particles(c,ui){
  const dt=ui.time-(ui.lastT??ui.time);
  ui.lastT=ui.time;
  c.save();c.globalCompositeOperation='lighter';
  for(const p of ui.fx){
    p.t+=dt;
    if(p.t>=p.life)continue;
    c.globalAlpha=1-p.t/p.life;
    const y=p.y+p.vy*p.t+208*p.t*p.t,x=p.x+p.vx*p.t;
    line(c,x,y,x-p.vx*.028,y-(p.vy+416*p.t)*.028,p.col,2.3);
    disc(c,x,y,1.3,'#fff');
  }
  c.restore();
  ui.fx=ui.fx.filter(p=>p.t<p.life);
}

// The key's eight contacts, blue enamel and brass lightning track. All
// finale positions share this coordinate system, including the flying charge.
const rim=[[-112,-240],[112,-240],[220,-132],[220,132],[112,240],[-112,240],[-220,132],[-220,-132]];
const flash=[[40,-180],[-76,-16],[-12,-16],[-56,92],[88,-68],[20,-68],[76,-180]];
const clock=(t,a,b)=>ease((t-a)/(b-a));
const scale=(pts,k)=>pts.map(([x,y])=>[x*k,y*k]);
let room,face,back;
function build(){
  const c=surface(1120,1120,1.32);c.translate(560,560);
  box(c,-560,-560,1120,1120,0,radial(c,0,-64,650,'#123d65','#0c233e','#030919'));
  for(let j=0;j<32;j++){
    const x=-544+34*j;
    line(c,x,-550,x,420,'#5fbeff23',1);line(c,-560,x,560,x,'#5fbeff23',1);
  }
  for(let j=0;j<36;j++){
    at(c,0,0,1,j*PI/18);
    line(c,0,-319,0,-393,j%3?'#265783':'#5596cb',j%3?2:5);
    if(j%3===0)screw(c,0,-346,8);c.restore();
  }
  for(const r of [289,294,300,320,366,373,379,458])disc(c,0,0,r,null,'#466b937a',r%3?1.5:5);
  for(const s of [-1,1]){
    at(c,0,0);c.scale(s,1);
    // Chalk outline on the drafting board behind the rig.
    const chalk='#acceeb5c';
    for(let j=0;j<3;j++){
      const trace=pts=>poly(c,pts.map(([x,y])=>[x+j*.9,y+noise(x+j)*3]),null,chalk,1,false);
      trace([[0,-235],[48,-235],[60,-210],[46,-161],[109,-157],[141,-182],[199,-163],[218,-96],[172,-89],[160,-10],[179,42],[170,111],[130,97],[117,38],[125,-8],[109,-72],[84,-40],[72,31],[94,86],[118,191],[80,235],[49,220],[29,128],[0,108]]);
      trace([[0,-133],[91,-121],[70,-72],[37,-56],[0,-62]]);
      trace([[0,-214],[40,-214],[35,-192],[0,-188]]);
      trace([[48,104],[86,107],[102,179],[64,186],[46,108]]);
      trace([[0,-172],[46,-161],[83,-130],[88,-81],[118,-62],[167,-112]]);
    }
    for(let j=0;j<9;j++){
      line(c,80,-210+j*51,239,-210+j*51,'#bcdaf02c');
      line(c,230,-214+j*51,239,-206+j*51,chalk);
    }
    // Return pipes, shutoff wheels and gauges.
    for(let j=0;j<4;j++){
      const x=367+j*32;
      box(c,x,-560,24,976,0,hor(c,x,24,'#341e18','#ab5b2c','#e7b879','#5f3127','#140e1a'),ink,4);
      for(let i=-2;i<=2;i++)box(c,x-6,i*162+17*j,36,19,2,brass(c,i*162+17*j,19),ink,3);
    }
    for(const y of [-219,115]){
      disc(c,423,y,61,vert(c,y-61,122,'#919aa2','#263242','#080c18'),ink,6);
      disc(c,423,y,51,'#e3bc80',ink,3);
      for(let j=0;j<18;j++){
        const a=PI*(.83+j*.078);
        line(c,423+42*cos(a),y+42*sin(a),423+36*cos(a),y+36*sin(a),'#442519',2);
      }
      line(c,423,y,447,y-26,'#a73517',4);disc(c,423,y,7,ink);
    }
    c.restore();
  }
  texture(c,-560,-560,1120,1120,.07);
  room=c.canvas;
  const b=surface(660,660,1.5);b.translate(330,330);
  // An octagonal recess matches the shape left by the cut corners.
  poly(b,rim,vert(b,-240,480,'#fce8af','#936020','#f9af50'),ink,8);
  poly(b,scale(rim,.958),radial(b,-70,-110,401,'#2471cb','#153d94','#071341'),ink,10);
  poly(b,scale(rim,.91),null,'#6dbdff',2);
  for(const s of [-1,1]){
    at(b,0,0);b.scale(s,1);
    for(const [j,a] of [106,138,170].entries()){
      const pts=[[a,110-j*17],[a,-59-j*9],[a-22,-81-j*9],[a-22,-155+j*14]];
      poly(b,pts,null,'#0b183d',8,false);poly(b,pts,null,'#edb653',4,false);
      for(const [x,y] of [pts[0],pts[3]])disc(b,x,y,7,'#ffda80',ink,2);
    }
    b.restore();
  }
  for(let j=0;j<5;j++)lamp(b,-80+j*40,165,12,['#ff3c40','#33bcff','#ffd740','#58fa9c','#fc6ab4'][j],true);
  poly(b,flash,brass(b,-180,270),'#101a3c',10);
  poly(b,flash,null,'#ffdf84',3);
  texture(b,-111,-191,222,340,.045);
  face=b.canvas;
  const g=surface(660,660,1.5);g.translate(330,330);
  for(const [x,y] of rim){
    const a=Math.atan2(y,x);
    at(g,x,y,1,a);
    for(let i=-1;i<=1;i++)line(g,12,8*i,100,8*i,'#614834',5);
    for(const [r,col] of [[39,'#291715'],[36,'#be7127'],[32,'#344563'],[28,'#e3c99b'],[23,'#252e44'],[18,'#cca671'],[14,'#0a2135']]){
      disc(g,0,0,r,col,ink,1.5);
    }
    for(let j=0;j<8;j++){screw(g,31*cos(j*PI/4),31*sin(j*PI/4),2.8);}
    lamp(g,0,0,10,ice,true);g.restore();
  }
  back=g.canvas;
}
function bone(c,j,power){
  at(c,0,171-j*30,1-.14*cos(j*.85));
  const shell=[[-23,-13],[23,-13],[39,-8],[50,-15],[61,-13],[54,9],[36,10],[22,15],[-22,15],[-36,10],[-54,9],[-61,-13],[-50,-15],[-39,-8]];
  poly(c,shell,vert(c,-16,30,'#435675','#f2f8ff','#8396ac','#233449','#0a1626'),ink,3);
  box(c,-26,-12,52,25,4,hor(c,-26,52,'#1a2636','#7e94ac','#18283a'),ink,2);
  for(const s of [-1,1]){screw(c,s*36,0,4);line(c,s*44,1,s*50,-5,'#a15b22',3);}
  box(c,-18,-8,36,16,2,ink,'#a6bacd');
  box(c,-14,-4,28,8,2,power?'#ffbd3e':'#2e72ae');
  if(power){
    c.globalAlpha*=power;
    line(c,-12,0,12,0,'#ffffd3',3);glow(c,0,0,54,'#ffab36',.95);
    line(c,-55,0,55,0,'#ffe5997a',1);
  }c.restore();
}
function glass(c,x,y,v){
  at(c,x,y,.83,-1.23);
  c.beginPath();c.moveTo(-15,15);
  c.bezierCurveTo(-19,-12,-40,-6,-40,-43);
  c.bezierCurveTo(-40,-97,40,-97,40,-43);
  c.bezierCurveTo(40,-6,19,-12,15,15);c.closePath();
  c.fillStyle=radial(c,0,-41,53,v?'#fffbe6':'#32506d6a',v?'#fca826':'#a6e4ff23');
  c.fill();c.strokeStyle=v?'#ffe194':'#81c6f0';c.lineWidth=2;c.stroke();
  poly(c,[[-9,19],[-7,-39],[-14,-47],[-5,-43],[0,-49],[6,-42],[14,-47],[8,-40],[9,12]],null,v?'#ffcd54':'#88a0b6',2,false);
  box(c,-13,14,26,31,6,ink);
  for(let j=0;j<5;j++)box(c,-17,12+5*j,34,6,2,brass(c,12+5*j,6),ink);
  disc(c,-21,-59,6,'#fff9');
  glow(c,0,-38,123,'#ffad24',v);glow(c,0,-41,51,'#fff394',v);
  c.restore();
}
export function cinema(c,L,t,motion){
  if(!face)build();
  const {w,h,grid}=L;
  const move=motion ? clock(t,0,1.45) : 1,reveal=clock(t,5.3,6.9),end=clock(t,8,9.8);
  const k=min(w,h)/670,rz=motion?1+.12*clock(t,4.05,5.4)-.12*reveal:1;
  const ox=mix(grid.x+grid.side/2,w*.5,move),oy=mix(grid.y+grid.side/2,h*.5,move);
  const spin=motion ? .09*clock(t,4.05,5.6)*(1-reveal) : 0;
  c.save();c.globalAlpha=clock(t,0,.83);c.fillStyle='#070f1b';c.fillRect(0,0,w,h);
  at(c,ox,oy,k*rz,spin);
  c.drawImage(room,-560,-560,1120,1120);
  c.save();c.globalAlpha*=1-reveal;
  c.drawImage(face,-330,-330,660,660);c.restore();
  c.drawImage(back,-330,-330,660,660);
  const storm=clock(t,1.1,3.65)*(1-clock(t,5.91,7.3));
  const time=motion?min(t,4.05)+max(0,t-5.9):2;
  for(let i=0;i<8;i++){
    const [x,y]=rim[i],[a,b]=rim[(i+1)%8];
    glow(c,x,y,85,ice,.37+storm*.49);
    if(t>1.03+i*.11&&t<7.3){
      c.save();c.globalAlpha*=1-clock(t,6.3,7.3);
      arc(c,x,y,a,b,time+i,ice,9,2);
      const [dx,dy]=flash[i%flash.length];
      arc(c,x,y,mix(dx,0,reveal),mix(dy,0,reveal),time*.78+i,i%3?ice:gold,13,1.6);
      c.restore();
    }
  }
  if(t>1&&t<7.4){
    c.save();c.globalAlpha*=clock(t,1.1,2.36)*(1-reveal);
    poly(c,flash,'#fff6af','#fff',2);
    glow(c,0,-35,182,'#ffa018',.61);
    c.restore();
  }
  if(reveal){
    c.save();c.globalAlpha*=reveal;
    box(c,-21,-221,42,423,9,hor(c,-21,42,'#162537','#e0a64d','#392715','#926932'),ink,3);
    for(let i=0;i<12;i++)bone(c,i,clock(t,6.42+i*.15,6.77+i*.15));
    c.restore();
  }
  // Thousands of motes hang at the same instant. When time resumes their
  // original paths bend inward to the matching contact on each vertebra.
  if(motion&&(storm||t>6&&t<8.42)){
    c.save();c.globalCompositeOperation='lighter';
    const count=L.mobile?940:1840;
    for(let i=0;i<count;i++){
      const [x,y]=rim[i%8],u=(noise(i+21)+time*(.27+.32*noise(304+i)))%1;
      const d=(1-u)*338, a=i*2.399963+.8*u;
      const pull=clock(t,5.95+.15*(i%12),6.87+.15*(i%12));
      const px=mix(x+cos(a)*d,0,pull),py=mix(y+sin(a)*d+91*u*u,171-30*(i%12),pull);
      c.globalAlpha=clamp((1-pull)*clock(t,1.31,3)*sin(PI*u));
      c.fillStyle=pull>.5||i%4===0?'#ffac48':'#8bdfff';
      c.fillRect(px,py,i%4===0?5:2,2.1);
    }c.restore();
  }
  if(end){
    c.save();c.globalAlpha*=end;
    const lit=clock(t,9.48,9.78),s=clock(t,8.16,9.56);
    box(c,-520,242,1040,37,4,vert(c,242,37,'#835131','#1c1d2c','#080e18'),ink,2);
    line(c,-477,244,477,244,'#efae69',2.4);
    glass(c,158,219,lit);
    if(!lit&&motion){
      const px=123*s,py=182+50*sin(s*PI)-40*abs(sin(s*PI*2.45));
      glow(c,px,py,31,gold,.97);disc(c,px,py,4,'#fff');
    }
    c.restore();
  }
  c.restore();c.restore();
  const caption=t<4?'FULL CHARGE':t<5.9?'OVERCHARGE':t<9.55?'SPINE ONLINE':'GAME CLEAR';
  const y=h/2-max(295*k,min(365*k,h/2-49));
  at(c,w/2,y);
  box(c,-119,-22,238,44,5,'#071524eb','#6c819e',2);
  type(c,caption,0,0,24,t>6?gold:ice,{mono:true,space:2});
  c.restore();
  const [x,by,bw,bh]=L.main;
  type(c,'SKIP  ▸',x+bw-65,by+bh/2,22,cream,{mono:true,stroke:ink,lw:5});
}
