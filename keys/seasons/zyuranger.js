// Zyuranger — The Last Two Eggs
(function(root){
  'use strict';
  const {themes,lerp,mix:tint,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow,
    light,deep,frac,ramp,cloud,puffs}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,floor,max,min}=Math;
  const ink='#231627',gold='#ffb633',ivory='#fff1cc',lava='#ff5224',sides=[-1,1];
  const ZY_TEAM = ['#d63a2f', '#2b2b30', '#2f6fd6', '#f2c230', '#ef7fb4'];   // Tyrannosaurus, Mastodon, Triceratops, sabre-tooth, Pteranodon
  const ZY_EDGE = ['#ffb3a0', '#c9c2b4', '#b8d4ff', '#fff0b0', '#ffd0e6'];   // a rim, so the black shows on the dusk and on the rock
  // The five guardian beasts, side on, facing right, feet on 0 0, about 120 long (the Pteranodon is drawn flying,
  // its middle on 0 0). Each is the body in the member's colour with a pale rim; behind it the far legs (and the
  // spines, plates or ear that stick out) a shade darker; inside it, clipped to the body, a darker back, a lighter
  // belly, stripes and patches, and lines for muscles, folds and fur; over it the ivory teeth, horns, fangs and claws,
  // an eye with a brow and a glint.
  const ZY_BEASTS = [
    { // Tyrannosaurus
      body: 'M-70 -36 Q-40 -50 -16 -50 Q4 -58 18 -66 L46 -68 Q60 -66 60 -56 L42 -52 L54 -48 Q38 -38 24 -40 Q18 -30 14 -26 L22 -24 L20 -20 L12 -21 Q8 -14 8 -8 L13 0 L2 0 L-2 -10 L-8 0 L-19 0 Q-16 -16 -24 -26 Q-44 -32 -70 -36 Z',
      far: 'M-58 -40 l4 -5 l3 4 Z M-44 -44 l4 -6 l3 5 Z M-30 -47 l4 -6 l3 5 Z M-16 -50 l4 -6 l3 5 Z M-2 -54 l4 -6 l3 5 Z M10 -60 l4 -6 l3 5 Z',
      back: 'M-70 -37 Q-40 -51 -16 -51 Q4 -59 18 -67 L46 -69 Q60 -67 61 -57',
      belly: 'M24 -40 Q16 -30 10 -14 M8 -10 Q-4 -16 -22 -24 Q-44 -31 -70 -35',
      spots: 'M-48 -45 l3 -2 l2 9 l-3 1 Z M-36 -48 l3 -2 l2 10 l-3 1 Z M-24 -50 l3 -2 l2 10 l-3 1 Z M-12 -51 l3 -2 l2 10 l-3 1 Z M0 -55 l3 -2 l2 9 l-3 1 Z M55.5 -62.5 l2.2 0 l0 1.2 l-2.2 0 Z',
      lines: 'M-22 -24 Q-14 -14 -4 -12 M42 -52.4 L59 -56 M20 -48 q3 4 2 9 M27 -50 q3 4 2 9 M2 -10 l5 -1 M-58 -36 l2 -3 M-48 -33 l2 -3',
      ivory: 'M45 -52.7 l1.2 2.8 l1.2 -3.1 Z M49 -53.6 l1.2 2.8 l1.2 -3.1 Z M53 -54.4 l1.2 2.8 l1.2 -3.1 Z M57 -55.3 l1.1 2.6 l1.1 -2.9 Z M46 -50.6 l1 -2.4 l1 2.7 Z M50 -49.3 l1 -2.4 l1 2.7 Z M22 -24 l2.8 1.4 l-2.9 0.8 Z M13 0 l3.2 -0.3 l-3.2 -2.4 Z M-8 0 l3.2 -0.3 l-3.2 -2.4 Z',
      brow: 'M35 -64 Q40 -68 45 -64', eye: [40, -61], head: [30, -58], len: 130 },
    { // Mastodon
      body: 'M-52 -4 L-52 -30 Q-54 -54 -30 -62 Q-6 -68 14 -60 Q30 -58 36 -46 Q46 -36 44 -20 Q42 -8 48 -2 L42 0 Q35 -8 34 -22 L30 -24 L30 0 L18 0 L17 -20 L-30 -20 L-30 0 L-41 0 L-41 -18 Q-46 -12 -52 -4 Z',
      far: 'M24 -22 L25 -1 L35 -1 L34 -22 Z M-36 -22 L-35 -1 L-25 -1 L-24 -22 Z M-52 -12 q-5 6 -3 12 l3 -1 q-1 -5 2 -8 Z',
      back: 'M-53 -30 Q-54 -55 -30 -63 Q-6 -69 14 -61 Q30 -59 37 -46',
      belly: 'M-41 -19 L17 -20 M-52 -6 L-52 -26',
      spots: 'M6 -56 Q-6 -50 -2 -34 Q8 -28 16 -40 Q15 -51 6 -56 Z',
      lines: 'M-48 -36 l-3 6 M-44 -46 l-3 6 M-36 -54 l-2 7 M-26 -58 l-1 7 M-14 -60 l0 7 M-2 -61 l1 7 M-40 -30 l-2 6 M-30 -38 l-2 7 M-18 -44 l-1 7 M-6 -46 l0 7 M-34 -26 l-1 5 M-22 -30 l-1 6 M-10 -32 l0 6 M2 -26 l1 5 M24 -30 l1 6 M-26 -10 l0 5 M22 -12 l0 5 M37 -30 l6 -1 M38 -22 l6 0 M40 -14 l6 1 M43 -7 l5 1 M4 -50 q3 6 1 12',
      ivory: 'M19 0 q2 -2.6 4 0 Z M24 0 q2 -2.6 4 0 Z M-40 0 q2 -2.6 4 0 Z M-35 0 q2 -2.6 4 0 Z',
      brow: 'M22 -51 Q26 -53.5 30 -50', eye: [26, -48], tusk: 'M34 -30 Q52 -26 58 -42', head: [30, -44], len: 115 },
    { // Triceratops
      body: 'M-64 -22 Q-42 -38 -14 -40 Q6 -42 18 -34 L22 -50 Q26 -64 36 -58 L40 -46 L58 -52 L46 -42 L50 -38 L62 -34 Q54 -24 40 -22 L31 -18 L31 0 L20 0 L18 -16 L-20 -16 L-22 0 L-33 0 L-33 -18 Q-48 -20 -64 -22 Z',
      far: 'M24 -20 L25 -1 L35 -1 L34 -20 Z M-28 -18 L-27 -1 L-17 -1 L-16 -18 Z M-46 -30 l5 -7 l5 4 Z M-34 -35 l5 -7 l5 4 Z M-22 -38 l5 -7 l5 4 Z M-10 -40 l5 -7 l5 4 Z M2 -40 l5 -6 l5 4 Z',
      back: 'M-64 -23 Q-42 -39 -14 -41 Q6 -43 18 -35',
      belly: 'M-33 -17 L18 -15 M31 -19 L40 -22',
      spots: 'M21 -46 Q24 -60 34 -56 Q31 -48 27 -40 Z M-40 -30 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-24 -34 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-8 -35 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z',
      lines: 'M-10 -30 q4 4 0 8 M0 -31 q4 4 0 8 M-26 -24 Q-27 -19 -25 -16 M26 -24 Q29 -20 27 -17 M51 -33 L43 -29 M18 -34 L28 -40',
      ivory: 'M40 -46 L58 -52 L46 -42 Z M52 -37.5 L55 -45 L57.5 -36.5 Z M21 -48 l-4 -2 l4 -2 Z M23 -55 l-3 -4 l4 0 Z M28 -60 l0 -5 l4 3 Z M33 -60 l3 -4 l1 5 Z M21 0 q2 -2.4 4 0 Z M26 0 q2 -2.4 4 0 Z M-32 0 q2 -2.4 4 0 Z M-27 0 q2 -2.4 4 0 Z',
      brow: 'M34 -40 Q38 -42.5 42 -39', eye: [38, -36], marks: 'M24 -48 Q30 -54 34 -46', head: [38, -36], len: 130 },
    { // sabre-toothed tiger
      body: 'M-56 -28 Q-50 -42 -38 -34 Q-20 -38 10 -36 Q22 -46 36 -42 L48 -35 Q50 -28 43 -26 L41 -12 L37 -24 L29 -22 Q24 -16 20 -14 L22 0 L13 0 L12 -12 L-20 -12 L-24 0 L-33 0 L-31 -16 Q-40 -22 -40 -30 Q-46 -34 -56 -28 Z',
      far: 'M16 -16 L18 -1 L26 -1 L24 -16 Z M-28 -14 L-29 -1 L-21 -1 L-20 -14 Z M24 -43 L26 -51 L31 -44 Z',
      back: 'M-38 -35 Q-20 -39 10 -37 Q22 -47 36 -43 L48 -36',
      belly: 'M-31 -13 L12 -13 M20 -15 Q26 -18 30 -22',
      spots: 'M-26 -37 l4 -1 l-1 10 l-2 0 Z M-14 -37.5 l4 -1 l-1 11 l-2 0 Z M-2 -37.5 l4 -1 l-1 11 l-2 0 Z M8 -37 l4 -2 l-1 10 l-2 0 Z M-48 -34 l3 -2 l1 6 l-2 1 Z M-56 -28 Q-54 -33 -50 -34 L-49 -30 Z M46 -36.5 l2 0 l0 1.6 l-2 0 Z',
      lines: 'M43 -31 Q46 -30 48 -33 M37 -24 L43 -26 M14 -30 Q20 -24 18 -16 M-30 -26 Q-26 -20 -28 -14 M30 -40 q2 4 0 8',
      ivory: 'M43 -26 L41 -12 L38.5 -24.5 Z M22 0 l2.6 -0.3 l-2.6 -2.2 Z M-24 0 l2.6 -0.3 l-2.6 -2.2 Z',
      whisk: 'M46 -31 l7 -2 M46 -30 l7 1 M45 -29 l6 3',
      brow: 'M32 -38.5 Q36 -41 40 -38', eye: [36, -35], head: [36, -32], len: 110 },
    { // Pteranodon, flying
      body: 'M-74 6 Q-44 -24 -8 -4 L2 -9 L0 -22 L12 -9 L40 -6 L12 -1 Q44 -24 74 6 Q34 -4 4 7 Q-34 -4 -74 6 Z',
      far: 'M-5 4 l-4 6 l1.6 0.6 l4 -6 Z M-1 5 l-3 6 l1.6 0.6 l3 -6 Z',
      back: 'M-74 5 Q-44 -25 -8 -5 M12 -2 Q44 -25 74 5',
      belly: 'M-74 7 Q-34 -3 4 8 Q34 -3 74 7',
      spots: 'M0 -22 L2 -9 L7 -12 Z M-6 -3 Q2 -8 10 -3 Q2 3 -6 -3 Z',
      lines: 'M-8 -4 Q-30 -12 -60 0 M-10 -2 Q-30 -4 -46 2 M-10 0 Q-24 2 -32 3 M12 -1 Q34 -12 60 0 M12 0 Q30 -4 46 2 M12 2 Q22 2 32 3 M14 -6 L38 -6',
      ivory: 'M-42.5 -11.5 l-2 -3.6 l3.6 1.4 Z M42.5 -11.5 l2 -3.6 l-3.6 1.4 Z',
      eye: [8, -6], head: [10, -6], len: 150, fly: true },
  ];

  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function veil(c,X,Y,q,col=ivory){
    if(q<=0)return;
    c.save();c.globalAlpha*=min(1,q);box(c,-X,-Y,2*X,2*Y,col);c.restore();
  }
  // Reuse the engraved outlines. Bend the legs below the belly in opposing
  // directions, keeping the fur and striping registered to the near side.
  function beast(c,i,x,y,s,t,run=0,angle=0){
    if(!s)return;
    const B=ZY_BEASTS[i],col=ZY_TEAM[i],edge=ZY_EDGE[i],step=sin(t*9+i)*run;
    pose(c,x,y-abs(step)*5*abs(s),abs(s),angle);
    c.scale(Math.sign(s),1);
    const split=B.fly?0:-14;
    for(const far of [true,false]){
      for(const leg of [false,true]){
        c.save();
        c.beginPath();c.rect(-100,leg?split:-100,200,leg?100:100+split+0.3);c.clip();
        if(leg&&!B.fly)c.transform(1,0,step*(far?-0.72:0.72),1,-split*step*(far?-0.72:0.72),0);
        if(B.fly)c.scale(1,1+step*0.44);
        if(far)path(c,B.far,deep(col),edge,1);
        else{
          path(c,B.body,fade(c,0,-57,0,0,light(col,0.29),col,deep(col)),edge,1.35);
          c.save();c.clip(new Path2D(B.body));
          path(c,B.back,null,deep(col),9);path(c,B.belly,null,light(col),7);
          path(c,B.spots,deep(col));path(c,B.lines,null,deep(col),1.2);c.restore();
          if(B.tusk)path(c,B.tusk,null,ivory,4.6);
          if(B.whisk)path(c,B.whisk,null,ivory,0.7);
          if(B.marks)path(c,B.marks,null,edge,2);
          path(c,B.ivory,ivory,ink,0.5);
          if(B.brow)path(c,B.brow,null,deep(col),1.6);
          disc(c,...B.eye,2.9,ivory);disc(c,B.eye[0]+0.7,B.eye[1],1.6,ink);
        }
        c.restore();
      }
    }
    c.restore();
  }
  function egg(c,x,y,s,a,crack=0){
    pose(c,x,y,s,a);
    path(c,'M0 -62 C44 -62 75 58 0 58 C-75 58 -44 -62 0 -62Z',
      fade(c,-46,-12,45,10,'#935237',ivory,'#ffdfa2','#b66943'),ink,3);
    for(let j=0;j<17;j++){
      const p=polar(0,4,j*2.4,7+noise(j)*24);
      oval(c,p[0],p[1]*1.32,2+noise(j+4)*5,3,'#88402388',j);
    }
    oval(c,-13,-36,6,14,'#ffffff9a',0.5);
    if(crack){
      const pts=[[-40,-11],[-23,3],[-12,-17],[6,7],[18,-9],[30,0],[41,-7]];
      line(c,pts.slice(0,2+floor(5*crack)),ink,4);
    }
    c.restore();
  }
  function burst(c,x,y,t,r,col=gold){
    if(t<=0||t>=1)return;
    const q=1-(1-t)**3;
    c.save();c.globalAlpha*=1-t;
    glow(c,x,y,r*(1-t),col);
    for(let j=0;j<60;j++){
      const a=j*2.4,l=r*(0.26+noise(j)*0.85);
      const [u,v]=polar(x,y,a,l*q);
      pose(c,u,v+q*q*r*0.27,0.4+noise(j+1)*1.3,a+q*5);
      poly(c,[[-18,0],[4,-7],[14,3],[-3,8]],j%3?col:ivory,ink,1);
      c.restore();
    }
    c.restore();
  }
  function fern(c,x,y,s,a,t,col){
    pose(c,x,y,s,a+0.09*sin(t*2+x));
    for(let j=0;j<14;j++){
      const h=j*13,b=h*h/440,w=13+33*sin(j*PI/14);
      for(const d of sides)poly(c,[[b,-h],[b+d*w,-h-25],[b+d*w*0.53,-h],[b,-h+6]],
        d<0?deep(col,0.22):col);
    }
    path(c,'M0 0 Q0 -108 74 -185',null,light(col,0.25),4);c.restore();
  }
  // Layered basalt. The fossil spirals use the same coordinates on the
  // excavation wall and during the vertical climb through geological time.
  function strata(c,X,Y,offset){
    const pitch=151;
    for(let j=-Math.ceil(Y/pitch)-2;j<=Math.ceil(Y/pitch)+1;j++){
      const id=j-floor(offset/pitch),y=j*pitch+frac(offset/pitch)*pitch;
      const col=['#623833','#8f5341','#493242','#b87549'][Math.abs(id)%4];
      const pts=[];
      for(let k=-16;k<=16;k++)pts.push([k*X/15,y+29*sin(k*0.56+id)+19*noise(k+id)]);
      poly(c,[...pts,[X*1.1,y+238],[-X*1.1,y+238]],fade(c,0,y,0,y+158,light(col,0.25),col,deep(col)));
      line(c,pts,'#e3a572',4);
      for(let k=0;k<18;k++){
        const x=X*(2*noise(19*id+k)-1);
        line(c,[[x,y+68],[x+35,y+61],[x+72,y+62]],'#29192688',5);
      }
      pose(c,X*(noise(id+14)*1.7-0.85),y+91,0.86,id);
      const spiral=Array.from({length:52},(_,i)=>polar(0,0,i*0.26,i));
      line(c,spiral,'#e8bb8980',14);
      for(let i=15;i<51;i+=2)line(c,[spiral[i],polar(0,0,i*0.26,i+14)],'#2d1c2a99',3);
      c.restore();
    }
  }
  function valley(c,X,Y,t,travel,eruption,day=0){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,190,tint('#33183c','#136193',day),
      tint('#b43b48','#7bdfed',day),tint('#ffd77c',ivory,day)));
    glow(c,-252,-266,268,gold);disc(c,-252,-266,99,ivory);
    for(let i=0;i<9;i++)cloud(c,(frac(noise(i)+t*0.013)-0.5)*(2*X+555),-Y*noise(i+28),
      0.44+noise(i),tint('#fc8a64',ivory,day),tint('#63243c','#5f99bc',day));
    pose(c,126-92*sin(travel*0.0005),-150);
    for(let j=0;j<13;j++){
      const u=frac(t*0.24+j/13);
      const x=256*u*sin(u*2.5)+54*sin(j*5+t)*u;
      const r=(24+u*97)*(0.68+0.6*noise(j));
      disc(c,x,-u*631,r,fade(c,x,-u*631-r,x,-u*631+r,'#cb8263','#70404a','#392237'));
    }
    poly(c,[[-562,393],[-193,143],[-52,0],[48,0],[227,194],[573,393]],
      fade(c,0,0,0,366,'#a93d2f','#492439',ink));
    for(let j=-5;j<=5;j++){
      const x=j*9;
      line(c,[[x,0],[x*2,81],[x*2+23,113],[x*5,253],[x*9,353]],j%2?ink:lava,5+eruption*6);
    }
    if(eruption){
      glow(c,0,0,290*eruption,lava);
      for(let j=0;j<86;j++){
        const u=frac(t*(0.34+noise(j)*0.31)+j/86);
        const pt=v=>[(noise(j+42)-0.5)*1476*v,eruption*v*(v-1)*(760+1466*noise(j))+240*v];
        line(c,[pt(max(0,u-0.064)),pt(u)],lava,7);disc(c,...pt(u),4,ivory);
      }
    }
    c.restore();
    for(let l=0;l<3;l++){
      const pts=[];
      for(let j=-16;j<=16;j++){
        const x=j*X/15;
        pts.push([x,125+l*53+63*sin((x+travel*(0.1+l*0.16))*0.009+l)+29*cos(x*0.026+travel*0.009)]);
      }
      poly(c,[...pts,[X*1.1,Y],[-X*1.1,Y]],['#70404a','#3d3040','#142c32'][l]);
    }
    box(c,-X,238,X*2,Y,fade(c,0,238,0,Y,'#b97743','#542c2b',ink));
    for(let j=0;j<87;j++){
      const z=noise(j+7),x=(frac(noise(j)-travel*(0.6+z)/(2*X))-0.5)*2*X;
      oval(c,x,247+z*(Y-246),9+z*46,3+z*5,j%2?'#f9ab565e':'#260e1b99');
    }
  }
  function amber(c,x,y,s,t){
    pose(c,x,y,s,0.035*sin(t*3));
    const rim=[[-184,-136],[-45,-235],[167,-145],[204,96],[113,276],[-68,313],[-188,201]];
    poly(c,rim,fade(c,-180,-50,165,40,'#aa3515','#ffdc48','#f27915','#9c3119'),ivory,7);
    for(let i=0;i<7;i++)poly(c,[rim[i],rim[(i+1)%7],[0,61]],i%2?'#ffefae55':'#b9261122',gold,3);
    for(let j=0;j<33;j++)disc(c,128*sin(j*7),-107+332*noise(j),3+noise(j+1)*7,'#fff9af77');
    glow(c,0,0,231,gold);c.restore();
  }
  // Claws carve from tip to heel. Both edges taper into the rock.
  function rake(c,X,Y,t){
    for(let i=-1;i<=1;i++){
      const u=phase(t,0.36*(i+1),0.36*(i+1)+0.72);
      if(!u)continue;
      const edge=d=>Array.from({length:28},(_,j)=>{
        const v=u*j/27;
        return [X*(0.56-v*1.16)+i*103+87*sin(v*PI)+d*31*sin(v*PI)**0.68,
          Y*(1.86*v-0.94)+i*31];
      });
      const left=edge(-1),right=edge(1);
      poly(c,left.concat(right.reverse()),ink,lava,8);
      line(c,left,ivory,4);glow(c,...left[27],110,gold);
      burst(c,...left[27],u,174);
    }
  }
  async function charge({rotor}){
    const {X,Y,k,vector,place,shoot}=theatre(),r=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('zyuranger','after'),-120,-116,240,545);
    const start=[(r.left+r.width/2)/k-X,(r.top+r.height*116/545)/k-Y];
    await shoot(45000,(b,c,t)=>{
      const enter=rise(t,0,2.6),sink=rise(t,12.3,17),wake=rise(t,8,12);
      const turn=rise(t,38.2,41.3);
      b.globalAlpha=enter;
      if(sink)valley(b,X,Y,t,0,gate(t,28,34,41,45));
      if(sink<1){
        b.save();b.globalAlpha*=1-sink;
        strata(b,X,Y,(1-enter)*Y+sink*Y*2);
        amber(b,0,-53,enter*(1-rise(t,11.6,12.4)),t);
        b.restore();
      }
      const [x,y]=mix(start,[0,-58-172*sink],enter);
      const size=lerp(r.width/k/240,0.78+0.29*turn,enter);
      place(key,x,y,size,turn*PI/2);
      if(t<13){
        for(let i=0;i<5;i++){
          const a=i*tau/5-PI/2;
          const [u,v]=polar(0,0,a,357);
          const f=rise(t,2+i*1.15,3.4+i*1.15);
          glow(c,u,v,119*f,ZY_EDGE[i]);
          beast(c,i,u,v+(i===4?0:38),1.1*f,t,0.2);
          if(wake){
            const crack=Array.from({length:17},(_,j)=>polar(0,-49,a+0.14*sin(j*31+i),j*22*wake));
            line(c,crack,ink,9);line(c,crack,gold,4);
          }
        }
      }
      burst(c,0,0,phase(t,11.8,15),814);
      veil(c,X,Y,gate(t,11.75,12.1,12.24,13.1));
      if(sink){
        const grow=rise(t,14,19);
        embers(c,X,Y,t,gate(t,19,27,41,44));
        for(const d of sides)for(let j=0;j<7;j++)
          fern(c,d*(X-j*51),Y+15,grow*(1.6+noise(j))*(1+max(0,Y-550)/495),d*(0.16-j*0.21),t,'#40753e');
        for(let j=0;j<5;j++){
          const i=[1,2,3,4,0][j],u=phase(t,15+j*3.2,23+j*3.2);
          if(!u||u===1)continue;
          const x=lerp(-X-570,X+570,u),s=2.6+sin(PI*u)*2.18;
          const y=i===4?-19-97*sin(u*tau):334;
          if(i!==4)puffs(c,x-131,y,168,frac(t*1.4),j);
          beast(c,i,x,y,s,t,1,0.04*sin(t*8));
          glow(c,x,y-46*s,66,ZY_EDGE[i]);
        }
        for(const d of sides){
          const q=rise(t,33.2,36.5);
          egg(c,d*96,187+(1-q)*(Y+120),1.67,d*0.19+sin(t*4)*0.04);
        }
        if(t>40)rake(c,X,Y,t-40);
        veil(c,X,Y,rise(t,43,45));
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const layer=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:ivory},layer);
      layer.animate([{opacity:1},{opacity:1,offset:0.58},{opacity:0}],{duration:980}).finished
        .then(()=>layer.remove(),()=>layer.remove());
    }
  }

  // Part 13 is mirrored about x=200. Keep its actual engraved faces.
  function guards({vector,place}){
    const pair=sides.map(d=>{
      const g=vector(root.SentaiRobot.render([13],{cradle:false}),-27,-50,54,100);
      g.firstElementChild.setAttribute('viewBox',(173+34*d)+' 301 54 100');
      g.firstElementChild.setAttribute('overflow','hidden');
      return g;
    });
    return (d,...args)=>place(pair[d<0?0:1],...args);
  }
  function meteor(c,x,y,r){
    for(let j=16;j>=0;j--){
      const q=j/16;
      const a=x+q*r*4.1,b=y-q*r*6;
      glow(c,a,b,r*(1-q)*1.9,lava);
      disc(c,a,b,r*(1-q),j<5?ivory:j<11?gold:lava);
    }
    const pts=Array.from({length:13},(_,i)=>polar(x,y,i*tau/13,r*(0.69+noise(i)*0.24)));
    poly(c,pts,fade(c,x-r,y-r,x+r,y+r,'#ff9342','#8c3127',ink),gold,4);
    for(let j=0;j<7;j++)line(c,[pts[j*2],[x+sin(j)*r*0.46,y+cos(j)*r*0.42]],lava,r*0.046);
  }
  // The view tips up through a buried rib cage. The ribs share a spine
  // overhead, but the nearest tips pass in front of the cargo.
  function ribs(b,c,X,Y,t,q){
    const vx=143*sin(t*0.91),vy=-147+66*cos(t*1.5);
    const bank=0.52*sin(t*1.16);
    const reach=Math.hypot(X,Y)*1.27;
    for(const ctx of [b,c]){
      pose(ctx,vx,vy,1,bank);ctx.globalAlpha*=q;
    }
    glow(b,0,0,393,gold);
    for(let j=0;j<12;j++){
      const u=(j+frac(t*2.83))/12;
      const r=47+reach*u**2.4;
      const ctx=r>607?c:b;
      pose(ctx,0,0,r/300);
      const bone=fade(ctx,-280,0,280,0,'#804a3a','#e3b778',ivory,'#a56943','#472434');
      for(const d of sides){
        ctx.save();ctx.scale(d,1);
        path(ctx,'M0 -298 C235 -325 416 46 89 279 C339 17 216 -242 0 -237Z',bone,ink,4);
        path(ctx,'M13 -245 Q219 -220 239 -19',null,ivory,4);
        for(let k=1;k<10;k++){
          const a=k*0.26-PI/2;
          line(ctx,[polar(0,0,a,260),polar(0,0,a+0.08,275)],'#7a432f',4);
        }
        ctx.restore();
      }
      path(ctx,'M-34 -307 L0 -362 L34 -307 L44 -252 L0 -219 L-44 -252Z',bone,ink,5);
      disc(ctx,0,-280,16,ink);ctx.restore();
    }
    for(let j=0;j<162;j++){
      const u=frac(noise(j)+t*(0.31+noise(j+5)*0.3));
      const r=reach*u*u;
      line(c,[polar(0,0,j,r),polar(0,0,j,r+116*u*u)],'#ffe09299',u*3+0.2);
    }
    b.restore();c.restore();
  }
  function embers(c,X,Y,t,strength){
    c.save();c.globalAlpha*=strength;
    for(let i=0;i<143;i++){
      const u=frac(noise(i+97)+t*(0.09+noise(i)*0.23));
      const x=(frac(noise(i)+0.04*sin(t*1.5+i)-t*0.03)-0.5)*2*X;
      const y=Y-u*Y*2;
      line(c,[[x,y],[x+8*cos(i+t),y+25*noise(i)]],i%3?'#ffbe5399':'#fffacf99',1+noise(i)*3);
    }
    c.restore();
  }
  function trail({pieces,duration}){
    const sc=theatre(),{X,Y,shoot}=sc,guard=guards(sc);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const bury=rise(t,26,29),exit=rise(t,39,43),impact=phase(t,25.1,28.3);
      const speed=t*195+227*ramp(t,0,6)+61*sin(t*2);
      const leap=gate(t,10,13,13.1,15.8),shield=rise(t,19.5,23);
      const cx=128*sin(t*0.79)*(1-shield)+116*sin(t*0.91)*bury;
      const cy=34-232*leap+93*shield-203*bury+107*exit+31*cos(t*3);
      if(bury<1){
        valley(b,X,Y,t,speed,rise(t,0,5));
        for(let i=0;i<14;i++){
          const u=frac(t*(0.16+noise(i)*0.24)+noise(i+4));
          meteor(b,X*(noise(i)*2-0.42)-721*u,lerp(-Y-61,228,u),9+noise(i)*19);
        }
        for(let i=0;i<5;i++){
          const q=phase(t,i*3.3,8+i*3.3);
          if(q<=0||q>=1)continue;
          const x=lerp(-X-318,X+318,q);
          const y=i===4?-259+58*cos(t*3):313-139*leap;
          const s=1.24+2.3*sin(PI*q);
          if(i!==4)puffs(b,x-138,y,169,frac(t*2),i);
          beast(b,i,x,y,s,t,1,-0.1*sin(t*5));
        }
        for(let j=0;j<14;j++){
          const x=(frac(noise(j)-speed/(2*X+532))-0.5)*(2*X+532);
          fern(c,x,Y+15,(1.45+noise(j))*(1+max(0,Y-550)/466),-0.67,t,'#244532');
        }
        embers(c,X,Y,t,gate(t,3,9,24,26));
        const approach=rise(t,15,25.4);
        meteor(b,(1-approach)*X*0.85,lerp(-Y-220,-41,approach),206*approach+1);
        burst(c,0,0,impact,1022,lava);
        veil(c,X,Y,gate(t,25.1,25.7,26.3,28.7));
      }
      if(bury){
        b.save();b.globalAlpha*=bury;
        strata(b,X,Y,(t-28)*501+109*sin(t*3));
        for(let j=0;j<62;j++){
          const u=frac(noise(j)+t*0.51);
          const x=X*(noise(j+64)*2-1);
          line(b,[[x,2*Y*u-Y],[x,2*Y*u-Y+147*noise(j+1)]],'#ffe69173',4);
        }
        ribs(b,c,X,Y,t,gate(t,28,30,38,41));
        if(exit){
          b.globalAlpha*=exit;valley(b,X,Y,t,0,0,1);
        }
        b.restore();
      }
      for(const d of sides){
        const x=cx+d*78,y=cy+d*21*sin(t*3);
        const shelter=shield*(1-exit);
        const gx=x+d*lerp(86,21,shelter),gy=y-132*shelter;
        glow(b,x,y,169,gold);
        egg(b,x,y,1.38,d*0.18+sin(t*5)*0.08);
        guard(d,gx,gy,2.11,d*(0.17+1.21*shelter+tau*leap));
        if(t>27&&t<42)burst(c,gx,gy-43,frac(t*1.12+d*0.22),171,'#d4894e');
      }
      veil(c,X,Y,1-rise(t,0,1.5)+rise(t,44,46));
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  function dig(c,X,Y,t,open){
    valley(c,X,Y,t,0,0,1);
    c.save();c.beginPath();c.rect(-X,183,2*X,Y);c.clip();
    strata(c,X,Y,0);c.restore();
    for(const d of sides){
      pose(c,d*321,188,1,d*0.06);
      c.scale(d,1);
      box(c,-13,-407,26,428,fade(c,-13,0,13,0,ink,'#afcbcb',ink));
      box(c,-132,-410,310,29,'#605043');
      for(let j=0;j<10;j++)line(c,[[j*30-130,-382],[j*30-115,-410]],gold,12);
      const lift=lerp(0,203,open);
      line(c,[[-107,-410],[-107,19-lift],[97,19-lift],[97,-410]],ink,4);
      box(c,-116,16-lift,225,19,'#8f5739');
      box(c,-116,14-lift,225,6,ivory);
      for(let j=0;j<2;j++){
        const x=j*157-95;
        line(c,[[x,21],[x,353]],'#ffda98',3);
        disc(c,x,21,9,ink);
      }
      c.restore();
    }
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,place,shoot,vector}=sc;
    const body=vector(root.SentaiRobot.render(12),-200,-351,400,560);
    const guard=guards(sc);
    await shoot(44000,(b,c,t)=>{
      const restore=rise(t,40.3,44),show=1-restore;
      const lift=rise(t,2,7.2),arrive=rise(t,6,11.7);
      const x=lerp(0,(m.e+200*m.a)/k-X,restore);
      const y=lerp(23+Y*(1-arrive),(m.f+351*m.d)/k-Y,restore);
      const z=lerp(1.12,m.a/k,restore);
      b.globalAlpha=c.globalAlpha=show;
      dig(b,X,Y,t,lift);
      oval(b,0,232,268,38,ink);
      place(body,x,y,z,0,show*arrive);
      for(const d of sides){
        const u=rise(t,0,2.9);
        const ex=d*lerp(80,307,u);
        const ey=lerp(-69,101,u)-195*sin(u*PI);
        const a=t-(d<0?12:15.2),dock=rise(a,1.53,2.31);
        const gx=lerp(d*lerp(170,315,u),x+d*34*z,dock);
        const gy=lerp(lerp(-81,158,u)-lift*203-107*sin(PI*rise(a,0,2.31)),y,dock);
        const s=lerp(2.1,z,dock);
        guard(d,gx,gy,s,d*0.2*(1-u),show);
        // A stone cast splits along the central seam, exposing the SVG face.
        const fossil=gate(t,1.1,3,8.5+d,10+d);
        if(fossil){
          pose(c,gx,gy,s);c.globalAlpha*=fossil;
          path(c,'M-21 -46 L21 -46 L19 46 L-18 46 L-22 -10Z',
            fade(c,-21,0,21,0,'#764435','#d79c66','#573837'),ink,2);
          for(let j=-3;j<=3;j++)line(c,[[-18,j*11],[2,j*11+3],[18,j*11-2]],'#ffd39d',1.8);
          line(c,[[0,-45],[-8,-9],[4,7],[-5,21],[2,46]],gold,3);c.restore();
        }
        burst(c,gx,gy,phase(t,9+d,11+d),235,'#ac6948');
        const shock=phase(a,2.22,4.1);
        burst(c,gx,gy,shock,286);
        puffs(c,gx,224,262,shock,5+d);
        if(shock>0&&shock<1){
          c.save();c.globalAlpha*=1-shock;
          for(let j=0;j<5;j++){
            const pts=Array.from({length:12},(_,k)=>[gx+shock*k*(j-2)*31+12*sin(k*4+j),219+k*38*shock]);
            line(c,pts,ink,12);line(c,pts,gold,3);
          }
          c.restore();
        }
        const hatch=t-(d<0?24:28);
        // A ring of straw separates each nest from the stone lift.
        if(u){
          oval(b,ex,174,99*u,17,'#592f24');
          for(let j=0;j<32;j++){
            const a=tau*j/32;
            line(b,[[ex+88*cos(a)*u,174+12*sin(a)],[ex+99*cos(a+0.51)*u,159+14*sin(a)]],
              j%2?'#9a5e32':'#f7c350',4);
          }
        }
        const shake=gate(hatch,-4,-1,0,0.6);
        const walk=rise(hatch,1.6,6);
        if(hatch<0.3)egg(c,ex,ey,1.46*(1-rise(hatch,0,0.3)),shake*sin(t*17)*0.22,rise(hatch,-2,0));
        if(hatch>0){
          const f=rise(hatch,0,0.74);
          const bx=ex-d*walk*207;
          const by=ey+73+walk*148-114*sin(f*PI)-88*sin(walk*PI);
          beast(c,d<0?0:2,bx,by,-d*f*1.18,t,0.12+sin(walk*PI)*0.88,-d*0.06*sin(t*4));
          burst(c,ex,ey,phase(hatch,0,1.57),166,ivory);
        }
      }
      // The guardians watch from behind the dig as the hatchlings take
      // their first steps. Leave the centre clear for the installed armour.
      const garden=gate(t,17,27,38,41);
      if(garden){
        for(const d of sides){
          for(let j=0;j<5;j++)fern(c,d*(X-j*48),Y+13,garden*(1.34+noise(j))*(1+max(0,Y-550)/513),d*(0.24-j*0.11),t,'#478346');
          for(let j=0;j<2;j++){
            const q=gate(t,18+j*2,23+j*2,36+j,40+j);
            const bx=d*lerp(X+152,251+j*141,q);
            beast(b,d<0?j:j+2,bx,-92,-d*1.19,t,1-q+0.06,0.09*d*sin(t*2));
          }
        }
        beast(c,4,328*sin(t*0.73),-352+48*sin(t*2),1.56*garden,t,1,0.24*cos(t*0.73));
      }
      veil(c,X,Y,1-rise(t,0,1.5));
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:46000,wake:false,trail,land};
  themes.zyuranger={get charge(){return reduced()?undefined:charge;},get flight(){return reduced()?undefined:flight;}};
})(typeof window!=='undefined'?window:globalThis);
