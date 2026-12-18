// Liveman (1988) — The Value of Life. A pair of white petals escapes Volt's model.
(function(root){
  'use strict';
  const {themes,lerp,pageLayer,svgEl}=root.SentaiKeyTurnKit;
  const {theatre,pose,box,ring,label,path,tau,phase,rise,gate,noise,mix,polar,line,poly,disc,fade,glow}=root.SentaiKeyTurnKit.canvas;
  const {PI,sin,cos,abs,floor}=Math;
  const lilac='#b490ff',white='#fffceb',ink='#101932',red='#ff5344',blue='#64e1ff',gold='#ffc35e',volt='#ff529f';
  const frac=n=>n-floor(n), sides=[-1,1];
  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  }
  function spark(c,x,y,r,col){
    if(r<=0)return;
    glow(c,x,y,r*2,col);
    poly(c,Array.from({length:8},(_,i)=>polar(x,y,i*PI/4,i%2?r*0.11:r)),white);
  }
  function flower(c,x,y,s,t){
    pose(c,x,y,s,0.08*sin(t*2+x));
    path(c,'M-8 89 Q12 41 0 0',null,'#315443',5);
    path(c,'M1 62 Q-28 61 -32 26 Q-9 31 1 62 M0 45 Q9 16 34 17 Q28 41 0 45','#448e62','#284b46');
    for(let j=0;j<13;j++){
      const a=j*tau/13;
      oval(c,15*cos(a),15*sin(a),18,7,j%2?white:'#e7e6f0',a);
    }
    disc(c,0,0,11,'#ae6537');disc(c,-1,-2,8,gold);c.restore();
  }
  function petal(c,x,y,t,s=1){
    pose(c,x,y,s,t);
    glow(c,0,0,39,white,0.43);
    path(c,'M-18 0 Q-1 -17 18 -3 Q8 12 -18 0',white,'#ffd5c3',1);
    c.restore();
  }
  function butterfly(c,x,y,t,s){
    pose(c,x,y,s,-0.34);
    c.scale(0.16+0.84*abs(cos(t*11)),1);
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      path(c,'M0 0 C20 -48 47 -35 19 0 Q36 34 5 24Z',gold,ink,4);
      path(c,'M2 1 L23 -25 M1 2 L20 1 M1 2 L16 19',null,ink,2);
      disc(c,23,-20,4,white);c.restore();
    }
    oval(c,0,0,4,16,ink);c.restore();
  }
  function coast(c,X,Y,t,level,pan){
    box(c,-X,-Y,2*X,Y+level,fade(c,0,-Y,0,level,'#325693','#8bdaf4','#ffcf98'));
    glow(c,208,-249,322,white,0.73);
    disc(c,208,-249,76,'#fff6d5');
    for(let j=0;j<26;j++){
      const x=(frac(noise(j)-pan/6400-0.007*t)-0.5)*(X*2+510);
      const y=level-noise(j+18)*(level+Y);
      oval(c,x,y,68+113*noise(j+41),7+noise(j)*23,'#fff4e481');
      oval(c,x+59,y-12,58,19,'#fff4e47c');
    }
    for(let j=0;j<2;j++){
      const pts=[[-X,level]];
      for(let x=-X;x<X+45;x+=42){
        const v=x+pan*(0.08+j*0.11);
        pts.push([x,level-95+j*41-49*sin(v/163+j)-18*cos(v/44)-13*sin(v/23)]);
      }
      poly(c,[...pts,[X,level]],j?'#33647a':'#72899c');
    }
    box(c,-X,level,X*2,Y-level+1,fade(c,0,level,0,Y,'#348893','#123461','#080e2b'));
    for(let i=0;i<106;i++){
      const y=level+(Y-level)*noise(i+9),x=X*(2*frac(noise(i+2)-pan/2104)-1);
      line(c,[[x,y],[x+19+54*noise(i)+13*cos(t*2+i),y]],i%4?'#9deaff65':'#fff2c895',1.8);
    }
  }
  function room(c,X,Y,t){
    coast(c,X,Y,t,15,0);
    box(c,-X,92,2*X,Y,'#714736');
    for(let j=-20;j<21;j++){
      const x=j*91;
      poly(c,[[x,95],[x+89,95],[(x+89)*5,Y],[x*5,Y]],j%2?'#a8694d':'#96583f');
    }
    for(let j=-6;j<=6;j++){
      const x=j*289;
      box(c,x-9,-Y,19,Y+104,'#233647');box(c,x-5,-Y,6,Y+104,'#b2c0ba');
    }
    for(const y of [-343,52,88]){
      box(c,-X,y,2*X,24,'#263e46');box(c,-X,y,2*X,5,'#ffe7bd');
    }
    box(c,-X,-Y,2*X,Y-343,fade(c,0,-Y,0,-343,'#352632','#996144'));
    for(const d of sides){
      pose(c,0,0);c.scale(d,1);
      for(let i=0;i<8;i++){
        const x=271+i*60,pts=[];
        for(const s of sides){
          for(let j=0;j<=18;j++){
            const u=s<0?j/18:1-j/18;
            pts.push([x+s*37+u*(56*sin(t*1.7+u*4+i*0.31)-74),-340+u*(490+39*cos(t*2+i))]);
          }
        }
        poly(c,pts,fade(c,x-80,0,x+70,0,'#fff0ccdb','#e2ac8aba','#fff9e5ec'));
      }
      c.restore();
    }
    for(let row=0;row<2;row++)for(const d of sides){
      const x=d*(row?267:183),y=row?205:109,s=row?1:0.68;
      pose(c,x,y,s);
      for(const side of sides){
        box(c,side*104,12,11,195,ink);box(c,side*82,-86,9,121,'#354451');
      }
      box(c,-94,-81,194,57,'#86472d');
      box(c,-127,0,254,49,'#582d2b');
      poly(c,[[-104,-38],[104,-38],[129,6],[-129,6]],'#dd9155','#ffe4af');
      if(row){
        box(c,-45,-14,89,9,'#563535');
        flower(c,0,-104,1,t);
      }
      c.restore();
    }
    box(c,-X,365,2*X,Y,fade(c,0,365,0,601,'#e6a763','#7f462e'));
    for(let i=0;i<59;i++){
      const x=(noise(i)-0.5)*2*X,y=367+noise(i+110)*(Y-367);
      line(c,[[x,y],[x+noise(i+56)*382,y+1]],'#67372562',2);
    }
    // A lab notebook and pencil share the front desk on tall screens.
    pose(c,214,631,1,0.16);
    box(c,-173,-152,347,312,ink);
    box(c,-161,-145,322,292,'#f1dcab');
    for(let j=0;j<15;j++)box(c,-137,-126+j*18,267,1,'#a29b83');
    for(let j=0;j<3;j++)ring(c,-35+j*28,-52,42,'#56546a',2);
    label(c,0,39,'BIOLOGY   /   09',21,'#423c54');
    box(c,92,-107,11,219,'#d06e2d');box(c,99,-107,4,219,'#6a413b');c.restore();
    for(let j=0;j<78;j++){
      const x=(frac(noise(j)+t*0.012)-0.5)*2*X,y=frac(noise(j+11)-t*0.046)*2*Y-Y;
      disc(c,x,y,noise(j+33)*3,'#fff8cdac');
    }
  }
  function portrait(c,x,y,r,t,erase){
    pose(c,x,y,r,-0.09);
    box(c,-231,-145,474,316,'#36233088');box(c,-238,-154,476,316,white);
    box(c,-220,-136,440,244,fade(c,0,-135,0,102,'#65bbdb','#ffe9b6','#4f9381'));
    for(let i=0;i<8;i++){
      const missing=i<3?rise(erase,i/4,i/4+0.5):0;
      const dx=(i%4-1.5)*99,dy=i<4?-61:32;
      pose(c,dx,dy,0.98);
      c.globalAlpha*=1-missing;
      path(c,'M-43 70 L-36 32 L-8 18 H8 L36 32 L43 70Z','#233356');
      path(c,'M-19 26 L0 57 L17 26 L0 20Z',white);
      oval(c,0,0,25,31,ink);oval(c,0,5,20,22,'#ecb483');
      path(c,'M-23 4 Q-27 -31 6 -29 Q27 -25 23 8 L13 -12 L-6 1 L-4 -9Z',ink);
      disc(c,-8,5,2,ink);disc(c,8,5,2,ink);path(c,'M-6 15 Q1 20 7 14',null,ink);
      c.restore();
      if(missing>0)for(let j=0;j<18;j++){
        const w=53+32*sin(j+t*24);
        box(c,dx-w/2,dy-26+5*j,w,3,missing===1?'#37365496':volt);
      }
    }
    label(c,0,145,'ACADEMIA  •  ISLAND',22,ink);
    c.restore();
  }

  // Three independent rhythms. The falcon banks, the dolphin flexes vertically,
  // and the lion's fore and hind paws reach the ground on different beats.
  function beast(c,id,x,y,s,t,a=0){
    if(s<=0)return;
    pose(c,x,y,s,a);
    const col=[red,gold,blue][id];
    glow(c,0,0,179,col,0.45);
    if(id===0){
      for(const d of sides){
        const beat=sin(5*t+0.47*d);
        pose(c,-11,0,1,0.34*d+0.32*beat);
        c.scale(1,d*(0.62+0.26*beat*d));
        for(let j=0;j<12;j++){
          const h=199-6*j+16*sin(t*5-j*0.19);
          const w=-113+10*j;
          poly(c,[[15,0],[w-22,90],[w-48,h],[w-15,h-31],[w+16,85]],
            fade(c,0,0,0,h,'#671b33',red,white),ink,2);
        }
        path(c,'M42 0 Q24 113 -128 130 L-75 97 L-106 89 L-38 70 L-56 62Z',red,white);
        c.restore();
      }
      path(c,'M-39 -14 L-145 -42 L-116 -3 L-149 25 L-32 10Z','#85223c',white);
      path(c,'M-67 0 Q20 -59 62 -32 L108 -9 L63 27 Q12 43 -67 0Z',red,ink,3);
      path(c,'M25 -24 Q81 -62 95 -10 L74 22 L11 19 L46 2Z',white);
      path(c,'M82 -10 Q128 -13 105 20 L96 6 L77 7Z',gold,ink);
      path(c,'M47 -23 L82 -13 L69 -6Z',ink);
    }else if(id===1){
      path(c,'M-79 -13 Q-162 -18 -157 -72 Q-150 -121 -196 -81',null,gold,8);
      oval(c,-195,-78,11,22,'#ab4928',0.6);
      for(let j=0;j<4;j++){
        const v=t*8.5+j*2.41;
        pose(c,j<2?-61:56,2,1,sin(v)*0.99);
        path(c,'M-22 0 Q-17 36 3 47 L-8 89 L12 91 L24 41 L16 -9Z',j%2?gold:'#b46537',ink,3);
        oval(c,11,88,20,9,gold);c.restore();
      }
      oval(c,-8,0,93,39,fade(c,0,-37,0,41,gold,'#cb6131'));
      pose(c,76,-16+7*sin(8.5*t));
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        poly(c,[[0,0],polar(0,0,a,57),polar(0,0,a+0.37,79+12*sin(t*7+i)),polar(0,0,a+0.62,49)],i%2?'#893630':'#b7461d',ink);
      }
      oval(c,16,0,37,41,gold);
      oval(c,2,-31,13,11,'#dc8431');
      path(c,'M11 -16 L37 -8 L29 -1Z',ink);
      path(c,'M36 -6 L61 12 L52 33 L17 26Z',white);
      oval(c,53,12,10,6,ink);c.restore();
    }else{
      const flap=sin(t*6)*49;
      path(c,'M-31 -30 Q-63 -81 -24 -70 L27 -30Z','#217ab2',white);
      pose(c,-108,0,1,flap/76);
      path(c,'M26 3 Q-36 -41 -86 -33 L-56 -1 L-91 26 Q-39 43 26 3Z','#348bca',blue,3);
      c.restore();
      path(c,'M-132 0 Q25 -85 86 -24 L102 -4 L147 1 Q158 24 77 25 Q-7 55 -132 0Z',fade(c,0,-41,0,42,'#104c88',blue,white),ink,3);
      path(c,'M-83 12 Q32 31 117 15 Q51 57 -83 12Z',white);
      path(c,'M28 8 Q-6 69 -49 65 L-8 5Z','#2378ac',blue);
      disc(c,68,-7,6,ink);disc(c,70,-9,2,white);
    }
    c.restore();
  }

  function grid(c,X,Y,t,q){
    if(!q)return;
    c.save();c.globalAlpha*=q;
    box(c,-X,-Y,2*X,2*Y,'#0b132be3');
    for(let j=-16;j<=16;j++){
      line(c,[[j*71,-Y],[j*71,Y]],'#507ea8',1);
      line(c,[[-X,j*71],[X,j*71]],'#507ea8',1);
      const row=floor(t*4)+j;
      label(c,cos(j*2.1)*X*0.66,71*j-12,'Σ '+floor(noise(row)*910)+' × '+floor(noise(row+5)*90),20,blue);
    }
    const y=(frac(t*0.56)-0.5)*2*Y;
    line(c,[[-X,y],[X,y]],volt,4);c.restore();
  }
  function pulse(c,x,y,t,col){
    const pts=[];
    for(let i=-70;i<=70;i++){
      const v=i-62*(frac(t)-0.5);
      pts.push([x+7*i,y+sin(v*0.84)*91*Math.exp(-v*v/12)]);
    }
    line(c,pts,col+'59',14);line(c,pts,white,3);
  }
  async function charge({rotor}){
    const {X,Y,k,place,vector,shoot}=theatre(),rect=rotor.getBoundingClientRect();
    const key=vector(root.SentaiKeys.renderKey('liveman','after'),-120,-126,240,545);
    const start=[(rect.left+rect.width/2)/k-X,(rect.top+rect.height*126/545)/k-Y];
    await shoot(50000,(b,c,t)=>{
      const enter=rise(t,0,2.5),zoom=gate(t,3,7,13,17),corrupt=gate(t,10,18,26,33);
      b.globalAlpha=enter;
      room(b,X,Y,t);
      for(let j=0;j<7;j++){
        const q=frac(noise(j)+t*0.102);
        pose(b,lerp(-X-120,X+120,q),17+106*sin(t*1.4+j),0.59,q*7);
        box(b,-51,-31,102,62,'#fff9da');
        for(let n=0;n<4;n++)box(b,-39,-20+n*11,59,2,'#7c8e99');
        b.restore();
      }
      if(t>24){
        const wave=gate(t,24,33,45,50);
        for(let j=0;j<12;j++){
          const y0=Y-(Y-309)*wave+j*26;
          const edge=Array.from({length:52},(_,i)=>[-X+i*2*X/51,y0+24*sin(t*3+i*0.49+j*0.41)]);
          poly(b,[...edge,[X,Y],[-X,Y]],j%2?'#1a7089':'#185a76');
          line(b,edge,'#adffff90',2);
        }
      }
      grid(b,X,Y,t,corrupt);
      const [x,y]=mix(start,[152*(1-rise(t,18,23))+230*zoom,248-358*rise(t,17,24)+74*zoom],enter);
      const turn=rise(t,43.3,47.35);
      place(key,x,y,lerp(rect.width/240/k,0.53+0.61*rise(t,17,24),enter),-0.21*enter+turn*1.78,1-rise(t,47,49.2));
      const photoFade=1-rise(t,16.3,18.2);
      if(photoFade){
        c.save();c.globalAlpha*=photoFade*enter;
        portrait(c,-152*(1-zoom),lerp(400,-18,zoom),0.41+1.12*zoom,t,rise(t,8,13));c.restore();
      }
      if(corrupt){
        for(const s of sides){
          glow(c,s*267,101,138,white,corrupt*0.52);
          flower(c,s*267,101,1,t);
        }
        if(t>18){
          c.save();c.globalAlpha*=corrupt*rise(t,18,19);
          pulse(c,0,-109,t*1.21,red);c.restore();
        }
      }
      const breakOut=rise(t,24.5,33.1);
      if(breakOut){
        for(let j=0;j<23;j++){
          const points=[];
          for(let i=0;i<=20;i++){
            const q=i/20*breakOut;
            const p=polar(0,-110,j*2.4+0.15*sin(i*0.59+t*0.76),q*843);
            points.push(p);
            if(i>5&&i%2===0)oval(b,...p,28*breakOut,8*breakOut,i%4?'#89d895':'#2a8867',i+j+sin(t*2));
          }
          line(b,points,'#174437',14*breakOut);line(b,points,'#82c75b',3*breakOut);
        }
        for(let j=0;j<65;j++){
          const q=frac(t*0.39+noise(j));
          const p=polar(0,-110,j*2.4,q*720*breakOut);
          oval(c,...p,23*q,4*q,j%2?white:blue,j+t*3);
        }
      }
      for(let i=0;i<3;i++){
        const q=rise(t,27+i*3.9,30+i*3.9),rush=rise(t,42+i*0.9,45+i*0.9);
        if(!q)continue;
        const a=1.13+i*tau/3+0.17*sin(t*1.5+i);
        const [px,py]=polar(0,-68,a,q*288);
        const s=q*(0.76+0.36*sin(q*PI))*(1-rush);
        beast(c,i,px+rush*(X+500),py+17*sin(t*3+i),s,t,0.16*cos(t*3+i));
      }
      if(t>43&&t<49){
        const q=rise(t,43.3,46.2);
        for(const side of sides){
          const v=polar(x,y,side*0.38+turn*1.5-PI/2,65+q*228);
          petal(c,...v,t*4,1.16);
        }
      }
      glow(c,x,y,412,gold,turn);
      if(t>46){
        const q=rise(t,46,50);
        for(let i=0;i<142;i++){
          const x0=noise(i)*2*X-X,h=Y-q*2*Y+63*sin(i+t*6);
          line(c,[[x0,h],[x0,h+65]],blue,9);
        }
        box(c,-X,Y-2*Y*q,2*X,2*Y*q,'#137793');
      }
    }).finished;
    if(rotor.isConnected&&!reduced()){
      const veil=pageLayer();
      svgEl('rect',{width:'100%',height:'100%',fill:'#137793'},veil);
      veil.animate([{opacity:1},{opacity:1,offset:0.58},{opacity:0}],{duration:960}).finished.then(()=>veil.remove(),()=>veil.remove());
    }
  }
  function predator(c,x,y,t,s,open){
    pose(c,x,y,s,0.07*sin(t*5));
    const metal=fade(c,0,-98,0,108,'#f7e4ff','#503c7e','#152344','#76358d');
    for(const d of sides){
      pose(c,0,0);c.scale(1,d);
      for(let j=0;j<3;j++){
        pose(c,-67,22,1,0.13+j*0.32+0.13*sin(t*6+j));
        path(c,'M0 0 L-129 -12 L-222 26 L-125 24 L-31 48Z',metal,ink,4);
        line(c,[[-43,23],[-133,9],[-188,19]],volt,3);
        c.restore();
      }
      pose(c,0,0,1,0.36*open);
      path(c,'M-117 3 L-57 91 L113 78 L188 9 L89 41 L32 25Z',metal,ink,4);
      for(let j=0;j<6;j++){
        const dx=j*18+19;
        poly(c,[[dx,45],[dx+15,12],[dx+18,45]],white,ink);
      }
      line(c,[[19,57],[102,66],[148,41]],volt,5);
      c.restore();c.restore();
    }
    disc(c,-22,0,69,ink);ring(c,-22,0,56,lilac,6);
    for(let j=0;j<12;j++){
      const a=j*PI/6+t*3;
      line(c,[polar(-22,0,a,49),polar(-22,0,a,32)],volt,5);
    }
    glow(c,-22,0,84,volt);oval(c,-22,0,8+open*15,27,white);
    c.restore();
  }
  function lock(c,x,y,r,col,t){
    pose(c,x,y,1,t);
    for(let j=0;j<4;j++){
      c.rotate(PI/2);line(c,[[r*0.48,-r],[r,-r],[r,-r*0.48]],col,3);
    }
    c.restore();
  }
  function depths(c,X,Y,t){
    box(c,-X,-Y,X*2,Y*2,fade(c,0,-Y,0,Y,'#32d0c9','#0a5780','#0c1640','#040925'));
    for(let j=0;j<10;j++){
      const x=noise(j)*X*2-X+51*cos(j+t);
      poly(c,[[x,-Y],[x+45,-Y],[x-358,Y],[x-637,Y]],fade(c,0,-Y,0,Y,'#bdffff3b','#13638100'));
    }
    for(let j=0;j<23;j++){
      const x=2*X*(frac(noise(j)-0.067*t)-0.5),y=Y-110-noise(j+19)*225;
      box(c,x,y,69,Y-y,'#091532');
      box(c,x-9,y,87,22,'#18506a');
      for(let n=0;n<4;n++)box(c,x+n*16,y+28,4,Y-y,'#103656');
      for(let n=0;n<5;n++)line(c,[[x+22,y],[x+n*12,y-22],[x+17*sin(t+n)+14*n,y-51-noise(j+n)*51]],'#105055',7);
    }
    for(let j=0;j<95;j++){
      const x=noise(j)*2*X-X+27*sin(t*1.7+j);
      ring(c,x,Y*(1-2*frac(noise(j+17)+t*0.22)),2+noise(j+9)*6,'#cefaff83',1);
    }
  }
  // A wave of turns moves from the leading fish through each shoal. The
  // hunter tracks their mean position, which becomes the empty centre.
  function school(c,X,Y,t,hx,hy){
    const coil=rise(t,32,38),burst=rise(t,40,44.2);
    for(let j=0;j<644;j++){
      const q=noise(j),id=j%7,depth=noise(j+414);
      const v=frac(q+t*0.23),a=id*tau/7-2.2*t+v*2.7;
      const r=122+87*depth+44*sin(a*3+t)+burst*(X+Y);
      const x=lerp(X*(2*v-1),hx+r*cos(a),coil);
      const y=lerp((id-3)*93+37*sin(v*9+t)+depth*27,hy+r*sin(a),coil);
      const turn=rise(t,30+q*3,31.6+q*3);
      pose(c,x,y,0.47+depth*0.84,lerp(0,a-PI/2,turn));
      const col=j%4?'#a3f7ff':'#ffe7a6';
      poly(c,[[12,0],[2,-4],[-6,-1],[-12,-4],[-12,4],[-6,1],[2,4]],col);
      c.restore();
    }
  }
  function head(vector){
    return vector(root.SentaiRobot.render([9],{cradle:false}),-200,-74,400,560);
  }
  function trail({pieces,duration}){
    const {X,Y,place,vector,shoot}=theatre(),part=head(vector);
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,t)=>{
      const dive=gate(t,18.4,22,44,48),trap=rise(t,28,38),escape=rise(t,40.3,44.3);
      const surface=gate(t,0,2,49.6,52);
      const waterline=135+24*sin(t*2)-dive*(Y+268);
      coast(b,X,Y,t,waterline,t*286);
      if(dive){
        b.save();b.globalAlpha*=dive;depths(b,X,Y,t);b.restore();
      }
      const hx=lerp(-233+62*sin(t*2),-84,trap)-escape*(X+325);
      const hy=-51+85*sin(t*1.4)*(1-trap)+escape*361;
      const launch=rise(t,44.7,49.9);
      const x=159+48*cos(t*1.35)+44*trap,y=lerp(-125+22*sin(1.57*t),111+62*cos(t),dive)-26*launch;
      // The falcon draws the sight up, the lion cuts the causeway, and
      // the dolphin leads the hunter below. No animal carries the frame.
      const leap=gate(t,45,47.2,47.6,50.6);
      const quarry=[[x-137+66*cos(t*1.8),-306+34*sin(2*t)],[x-48,24+13*sin(t*8)],
        [x-48-123*leap,264+49*sin(t*2)-334*dive-333*leap]];
      if(dive<1){
        const h=1-dive;
        b.save();b.globalAlpha*=h;
        const broken=rise(t,14.4,19.4);
        for(let j=-12;j<=12;j++){
          const dx=j*128-frac(t*2)*128,dy=120+broken*(68+91*noise(j)+Y);
          if(t>18)continue;
          pose(b,dx,dy,1,broken*sin(j)*2);
          box(b,-65,-16,130,35,ink);box(b,-65,-16,129,5,gold);box(b,-18,19,36,189,'#222743');
          b.restore();
        }
        b.restore();
        beast(b,0,...quarry[0],0.81*h,t,0.23*sin(t*3));
        if(t<19)beast(b,1,quarry[1][0],quarry[1][1]+(Y+150)*rise(t,14.4,18.6),0.86*h,t);
      }
      beast(b,2,...quarry[2],0.88+0.28*leap,t,0.31*cos(2*t)+leap*0.61*sin((t-47.6)*1.34));
      const index=t<9?0:t<15?1:2;
      const aim=mix([x,y],quarry[index],gate(t,5.4,7,24.5,27));
      if(t>2&&t<41){
        const error=rise(t,30,37),target=mix(aim,[hx+170*cos(t*7),hy+177*sin(t*5)],error);
        const q=frac(t*0.68);
        // Estimate several future positions. The guesses diverge as the school splits.
        for(let j=1;j<=4;j++){
          const f=j*0.19;
          const p=[target[0]+53*j*cos(t*3)*f,target[1]-f*(87+error*j*63*sin(j+t*4))];
          line(b,[target,p],'#ff83c080',2);
          ring(b,...p,7+f*17,'#ff83c099',2);
        }
        const points=Array.from({length:21},(_,i)=>mix([hx,hy],target,i/20));
        for(let j=0;j<20;j+=2)line(b,[points[j],points[j+1]],volt,2.5);
        if(q>0.73)line(b,[[hx,hy],mix([hx,hy],target,(q-0.73)/0.27)],white,5);
        lock(c,...target,91-38*q,volt,t*0.7);
        for(let j=0;j<floor(error*12);j++)lock(c,...polar(hx,hy,t*3+j*2.4,159),31,volt,t);
      }
      predator(b,hx,hy,t,0.94+0.14*sin(t*2),0.5+0.49*cos(4*t));
      if(t>26&&t<44.2){
        b.save();b.globalAlpha*=rise(t,26,30);school(b,X,Y,t,hx,hy);b.restore();
      }
      if(t>40.5&&t<43)spark(c,-84,-51,226*gate(t,40.5,41,41.1,43),blue);
      for(let j=0;j<2;j++)petal(c,...polar(x,y,j*PI+t*2,104),t*3,0.78);
      place(part,x,y,2.49+escape*0.65,0.33*sin(t*3));
      glow(b,x,y,126,gold,0.54);
      if(t>43){
        for(let i=0;i<91;i++){
          const q=phase(t,45+noise(i)*2,49+noise(i)*2);
          if(q>0&&q<1)disc(c,108+q*(noise(i+11)-0.5)*873,211-490*sin(q*PI)*noise(i+5),3+noise(i)*5,white);
        }
      }
      c.save();c.globalAlpha*=1-surface;box(c,-X,-Y,2*X,2*Y,'#137793');c.restore();
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }
  // A symmetric synthetic cortex grows inside the empty head cage. Its
  // regular pulses accelerate until two unmodelled signals enter the circuit.
  function cortex(c,x,y,t,r){
    if(r<=0)return;
    pose(c,x,y,r);
    for(const side of sides){
      pose(c,0,0);c.scale(side,1);
      const points=[];
      for(let i=0;i<74;i++){
        const a=i*2.4;
        const p=[82+cos(a)*73*Math.sqrt(i/74),sin(a)*124*Math.sqrt(i/74)-11];
        points.push(p);
        for(const j of [i-5,i-8,i-13])if(j>=0){
          line(c,[points[j],p],'#f569aea9',2);
          const q=frac(t*1.35+i*0.067);
          disc(c,...mix(points[j],p,q),2.5,white);
        }
        glow(c,...p,18,volt,0.5+0.45*cos(i+t*8));
        disc(c,...p,3.6,white);
      }
      path(c,'M9 -100 Q24 -163 94 -134 Q135 -141 147 -79 Q192 -28 149 20 Q158 85 82 102 Q8 151 9 69Z',null,volt,4);
      c.restore();
    }
    c.restore();
  }
  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const {X,Y,k,place,vector,shoot}=theatre();
    const body=vector(root.SentaiRobot.render(8),-200,-74,400,560),part=head(vector);
    await shoot(54000,(b,c,t)=>{
      const zoom=gate(t,2,8,26,31.4),lockIn=rise(t,30.4,33.5);
      const desk=rise(t,37.3,41.4),restore=rise(t,50.3,54),visible=1-restore;
      b.globalAlpha=c.globalAlpha=visible;
      coast(b,X,Y,t,198,0);
      const deck=359;
      box(b,-X,deck,2*X,Y,fade(b,0,deck,0,Y,'#789395','#28374a','#151f35'));
      for(let i=-24;i<=24;i++)line(b,[[i*46,deck],[i*146,Y]],ink,2);
      grid(b,X,Y,t,gate(t,3.2,7,25.7,29));
      const z=lerp(1.32,m.a/k,restore);
      const x=lerp(-79,(m.e+200*m.a)/k-X,restore);
      const y=lerp(-251,(m.f+74*m.d)/k-Y,restore);
      const px=lerp(175-175*zoom,x,lockIn),py=lerp(-94+41*sin(1.7*t)*(1-zoom),y,lockIn);
      const turn=gate(t,33.9,35.6,37.6,41.3);
      place(body,x,y,z,0,visible*(1-desk)*(1-zoom*0.95));
      place(part,px+6*turn,py,lerp(3.24+5.6*zoom,z,lockIn),0.14*turn,visible*(1-desk));
      if(t<31){
        const size=gate(t,4,10,25.5,29.6);
        cortex(c,px,py-26,t,size);
        if(size){
          c.save();c.globalAlpha*=size;
          box(c,-222,213,444,75,ink);
          label(c,0,261,t<17?'LIFE  =  '+floor(4019*noise(floor(t*11))):'LIFE  =  ?',32,white);
          c.restore();
        }
        for(let i=0;i<3;i++){
          const f=gate(t,10+i*3,11.6+i*3,18.5+i*1.5,22+i);
          beast(c,i,315*cos(i*2.14+t*0.46),-86+255*sin(i*2.14+t*0.46),0.71*f,t);
        }
        const attack=gate(t,19.8,22.4,25.5,28.3);
        if(attack){
          for(let j=0;j<31;j++){
            const a=j*2.4+t*0.28;
            const p=polar(px,py,a,187+(1-attack)*Y);
            line(c,[polar(px,py,a,1970),p],volt,j%4?2:9);
            glow(c,...p,52,volt);
          }
        }
      }
      if(t<33)for(const s of sides){
        const q=rise(t,18.9,24.8),r=rise(t,25,30);
        const wx=px+s*(131+104*q+42*sin(t*1.8)*(1-q))*(1-r);
        const wy=py+73*cos(t*2)*(1-q)+32*r;
        petal(c,wx,wy,t*(1-q),1.28);
        glow(c,wx,wy,87+74*q,white,q);
        if(q>0)flower(c,wx,wy,1.7*q*(1-r),t);
        if(t>24){
          const v=rise(t,24,28);
          c.save();c.globalAlpha*=1-v;
          ring(c,wx,wy,v*1110,white,11);c.restore();
        }
      }
      if(t>26&&t<36){
        c.save();c.globalAlpha*=gate(t,26,28,33.6,36);
        pulse(c,0,97,t,red);c.restore();
        spark(c,px,py+29,131*gate(t,33,33.6,33.7,34.9),gold);
      }
      // Two more unlabelled traces beyond the original three. No identities.
      if(t>33.5&&t<39)for(let j=0;j<5;j++){
        const q=gate(t,33.6+j*0.58,34+j*0.58,37.7,38.7);
        spark(c,65+j*66,147-13*sin(j+t),q*(j<3?24:14),[red,gold,blue,white,white][j]);
      }
      if(t<2){
        c.save();c.globalAlpha*=1-rise(t,0,2);box(c,-X,-Y,2*X,2*Y,'#137793');c.restore();
      }
      if(desk){
        const push=rise(t,42,49),z=1+0.93*push;
        pose(b,-push*342,-push*146,z);
        b.globalAlpha*=desk;
        room(b,X,Y,t);
        portrait(b,-124,391,0.51,t,0);
        const q=rise(t,41.2,48);
        butterfly(b,lerp(-X-90,267,q)+sin(t*3)*87*(1-q),lerp(-399,79,q)+114*sin(t*2)*(1-q),t-0.83*Math.max(0,t-48),0.97);
        b.restore();
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:52000,wake:false,trail,land};
  themes.liveman={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
