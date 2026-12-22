// Sun Vulcan (1981) · Operation Daybreak. All times below are in seconds except play() durations.
(function (root) {
  'use strict';
  const { themes, svgEl, lerp, clamp } = root.SentaiKeyTurnKit;
  const gold = '#ffce72', white = '#f8ffff', aqua = '#8fe2e0', ink = '#04091c';
  const { tau, phase, rise, gate, noise, mix, shift, polar, line, poly, disc, fade, glow } = root.SentaiKeyTurnKit.canvas;
  function star(c, x, y, r, colour) {
    glow(c,x,y,r*1.6,colour,0.82);
    poly(c, [[x-r,y],[x-r*0.1,y-r*0.1],[x,y-r*1.4],[x+r*0.1,y-r*0.1],
      [x+r,y],[x+r*0.1,y+r*0.1],[x,y+r*1.4],[x-r*0.1,y+r*0.1]],white);
  }


  const colours = ['#ff4742', '#37cfff', '#ffd13c'];
  const wrap = n => n - Math.floor(n);
  const both = [-1, 1];
  const spin = (a,x=0,y=0) => ' rotate('+a+' '+x+' '+y+')';
  const set = (g,s) => g.setAttribute('transform',s);

  // Original jointed emblems. Each one faces right, in a roughly 300-unit box.
  // Build the geometry once. Only joints and the shark's flexible skin move.
  function guardian(vector, i) {
    const g = vector();
    const colour = colours[i], rim = ['#ffd5a9','#befaff','#ffef9c'][i];
    const shadow = ['#620f29','#08275e','#59220e'][i];
    const group = parent => svgEl('g',{},parent);
    const id=root.SentaiKeyTurnKit.randomId('sun-wing-');
    const metal=svgEl('linearGradient',{id,x1:0,y1:0,x2:0.24,y2:1},svgEl('defs',{},g));
    for(const [offset,value] of [[0,rim],[0.32,colour],[0.74,shadow],[1,colour]])
      svgEl('stop',{offset,'stop-color':value},metal);
    const path = (parent,d,fill=colour,stroke=rim,width=1.6) =>
      svgEl('path',{d,fill:fill===colour?'url(#'+id+')':fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},parent);
    const eye = (parent,x,y) => {
      svgEl('circle',{cx:x,cy:y,r:4.7,fill:ink},parent);
      svgEl('circle',{cx:x+1,cy:y,r:2.5,fill:white},parent);
    };
    const rootArt = group(g);
    rootArt.style.filter='drop-shadow(0 0 5px '+colour+'aa)';
    const motions = [];
    if (i===0) {
      function wing(far) {
        const arm = group(rootArt), fan = group(arm);
        const fill = far ? shadow : colour;
        path(arm,'M15 8 Q-2 -47 -55 -62 L-85 -28 -41 2 Z',fill);
        for (let j=0;j<11;j++) {
          const x = -30-j*3, y = -24-j*2;
          const feather = path(fan,'M'+x+' '+y+' q-45 17 -83 -25 Q-77 -57 '+x+' '+(y-15)+'Z',
            j%2 ? fill : (far?'#a42241':'#ff7952'));
          const angle = -21+j*6.3;
          motions.push(t=>set(feather,spin(angle+5*Math.sin(t*5-j*0.22),x,y)));
        }
        path(arm,'M12 2 Q-2 -55 -73 -52 L-56 -32 -68 -33 -35 -10 -44 -9Z',fill);
        path(arm,'M-60 -45 Q-21 -31 -3 0 L-39 -21Z',shadow,'none');
        motions.push(t=>{
          const phase = t*5+(far?0.45:0);
          set(arm,spin((far?22:0)+11*Math.cos(phase))+' scale('+(far?0.9:1)+' '+(0.32+0.94*Math.sin(phase))+')');
          set(fan,spin(14*Math.sin(phase-0.7),-48,-37));
        });
      }
      wing(true);
      for (let k=-2;k<=2;k++)
        set(path(rootArt,'M-32 3 L-120 5 -103 22 -37 15Z',k%2?colour:shadow),spin(k*6,-32,4));
      for(const x of [-17,11]) {
        path(rootArt,'M'+x+' 12 l-5 22 16 2 -4 9 11 -9 -5 -6 -9 -1 7 -17Z',gold);
      }
      path(rootArt,'M-73 5 Q-37 -22 25 -17 L60 -26 74 -8 Q34 30 -7 23Z');
      path(rootArt,'M-42 12 Q8 15 47 -3 L21 18 -6 23Z',shadow,'none');
      path(rootArt,'M29 -17 Q49 -47 83 -32 L97 -23 80 -8 56 2 58 -8 41 -2 46 -12Z','#fff1cb');
      path(rootArt,'M81 -24 Q109 -26 103 -6 L97 -14 78 -13Z',gold,shadow);
      eye(rootArt,73,-24);
      path(rootArt,'M50 -32 L80 -28 67 -24Z',shadow,'none');
      wing(false);
    } else if (i===1) {
      const tail = path(rootArt,'M-82 1 Q-109 -28 -140 -60 L-128 -8 -116 2 -140 45 Q-107 32 -82 1Z',shadow);
      const skin = path(rootArt,'');
      const belly = path(rootArt,'','#a6edff','none');
      path(rootArt,'M-26 -25 Q-25 -50 -46 -74 Q-5 -65 16 -20Z',shadow);
      path(rootArt,'M75 13 Q103 6 109 9 L88 18Z',ink,'none');
      for(let j=0;j<4;j++) path(rootArt,'M'+(82+j*6)+' 10 l3 4 2 -5Z',white,'none');
      for(let j=0;j<5;j++) path(rootArt,'M'+(21+j*6)+' -11 q-6 10 0 21','none',shadow,2.5);
      const fin = path(rootArt,'M35 12 Q10 51 -48 64 L-5 9Z','#1264ac');
      eye(rootArt,77,-9);
      motions.push(t=>{
        const s=Math.sin(t*6), a=18*s, b=12*Math.sin(t*6-1);
        set(tail,shift(0,a)+spin(21*Math.cos(t*6),-82,0));
        skin.setAttribute('d','M-94 '+a+' Q-29 '+(-41+b)+' 33 -27 Q92 -25 132 3 Q69 42 -16 '+(21+b)+' L-94 '+(a+5)+'Z');
        belly.setAttribute('d','M-88 '+(a+3)+' Q6 '+(13+b)+' 125 4 Q67 39 -16 '+(20+b)+'Z');
        set(fin,spin(14*s,30,10));
      });
    } else {
      const tail=path(rootArt,'','none',gold,8);
      const leg=(fore,far)=>{
        const x=fore?51:-55;
        const thigh=group(rootArt), shin=group(thigh);
        const paint=far?shadow:'#dd8c16';
        path(thigh,'M-14 -9 Q-26 14 -5 37 L7 40 Q19 4 12 -10Z',paint);
        path(shin,'M-6 31 L-9 69 -5 78 21 78 14 71 2 68 7 32Z',paint);
        motions.push(t=>{
          const a=t*8.5+(far?0.9:0)+(fore?0:Math.PI);
          set(thigh,shift(x,0)+spin(57*Math.sin(a)+(fore?-9:13)));
          set(shin,spin((fore?1:-1)*(24+40*Math.cos(a)),0,35));
        });
      };
      leg(false,true); leg(true,true);
      path(rootArt,'M-86 -9 Q-68 -42 -27 -24 Q-6 -12 39 -24 L81 -24 78 5 Q38 37 -1 11 Q-36 0 -67 19Z','#994b13');
      path(rootArt,'M-80 -12 Q-64 -31 -29 -19 Q20 -4 55 -21 L23 -4 -40 -8Z',gold,'none');
      path(rootArt,'M-53 10 Q-28 -1 20 16 L-11 -10Z',shadow,'none');
      leg(false,false); leg(true,false);
      const head=group(rootArt);
      path(head,'M58 -15 L63 -44 76 -34 Q105 -46 111 -21 L128 -17 120 -2 98 3 78 -2 57 8Z',shadow);
      path(head,'M82 -17 L110 -26 104 -12Z',gold,'none');
      path(head,'M98 -6 L126 -16 118 -3 103 4Z',gold,'none');
      eye(head,102,-18);
      motions.push(t=>{
        set(head,spin(7*Math.sin(t*8.5),69,-16));
        tail.setAttribute('d','M-78 -8 C-110 '+(50*Math.sin(t*5))+' -133 '+(-44+21*Math.cos(t*4))+' -151 -31');
      });
    }
    return (x,y,size,angle,t,opacity=1)=>{
      g.setAttribute('opacity',clamp(opacity,0,1));
      if(opacity<=0) return;
      set(g,shift(x,y)+spin(angle)+' scale('+size/300+')');
      for(const update of motions) update(t);
    };
  }

  // Small, repeatable patches of convection rotate at different rates
  // beneath the prominences. No per-frame pixel readback.
  let plasma;
  function sun(c,x,y,r,t,power=0) {
    if(r<1) return;
    if(!plasma) {
      plasma=document.createElement('canvas');
      plasma.width=plasma.height=420;
      const p=plasma.getContext('2d');
      for(let j=0;j<9000;j++) {
        const a=noise(j)*420,b=noise(2*j+91)*420;
        p.fillStyle=j%3?'#ffdf566c':'#ff46079a';
        p.fillRect(a,b+Math.sin(a/16)*6,1+noise(j+7)*6,3);
      }
    }
    c.save(); c.translate(x,y);
    glow(c,0,0,r*2.4,'#ff6008');
    for(let j=0;j<108;j++) {
      const a=t*0.047+j*tau/108, d=r*(1.08+noise(j)*0.41+power*(j%9===0?2.1:0.67));
      poly(c,[polar(0,0,a-0.043,r*0.92),polar(0,0,a,d*(1+0.1*Math.sin(t*3+j))),polar(0,0,a+0.043,r*0.92)],j%9?'#ff7c1835':'#ffcb54ac');
    }
    for(let j=0;j<20;j++) {
      const a=j*2.4+0.063*t;
      const height=1.12+(0.14+power*0.42)*(1+Math.sin(t*1.7+j));
      c.beginPath(); c.moveTo(...polar(0,0,a,r*0.97));
      c.bezierCurveTo(...polar(0,0,a-0.12,r*height),...polar(0,0,a+0.32,r*height),...polar(0,0,a+0.16,r));
      c.strokeStyle='#ff8d21b5'; c.lineWidth=r*0.014; c.stroke();
      c.strokeStyle='#fff2a7'; c.lineWidth=r*0.004; c.stroke();
    }
    const g=c.createRadialGradient(-r*0.24,-r*0.3,0,0,0,r);
    ['#fff8a9','#ffc343','#ff8b09','#ff5311','#fff892'].forEach((s,j)=>g.addColorStop([0,0.4,0.8,0.973,1][j],s));
    disc(c,0,0,r,g); c.clip();
    for(const side of both) {
      c.rotate(side*t*(side>0?0.19:0.08));
      c.drawImage(plasma,-r,-r,r*2,r*2);
    }
    glow(c,0,0,r*1.3,'#fff9b8',power*0.87);
    c.restore();
  }

  // The key sinks behind the lips of the socket. The key remains one SVG
  // throughout the shot, so the ray burst stays registered to the enamel.
  function socket(c,seat) {
    const top=378-258*seat;
    c.save(); c.translate(0,top);
    const metal=fade(c,-100,0,100,0,'#14101d','#ab6943','#ffdd93','#623e36','#1b1828','#b18459','#fff2c5','#392727');
    poly(c,[[-106,19],[-80,-9],[80,-9],[106,19],[90,77],[-90,77]],metal,gold,1.5);
    poly(c,[[-94,22],[-76,4],[76,4],[94,22],[79,63],[-79,63]],'#141b28','#5c4950',2);
    line(c,[[-50,0],[50,0]],ink,10);
    for(const side of both) {
      for(let k=0;k<4;k++) {
        const x=side*(41+k*11);
        line(c,[[x,39],[x+side*7,22]],gold,5);
      }
    }
    for(let j=0;j<3;j++) {
      const x=(j-1)*22;
      disc(c,x,31,9,'#04050c');
      disc(c,x,31,6,colours[j]);
      glow(c,x,31,20,colours[j],seat);
    }
    c.restore();
  }


  const {theatre,pose,box,ring,rgba,deep,light,path,cloud,curve,ramp,ribbon,space}=root.SentaiKeyTurnKit.canvas;
  const {sin,cos,PI,abs,min,max,hypot,floor,atan2}=Math;
  const {aim,face,seg}=space;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const hot='#ff5725',ice='#b5f4ff',navy='#112447',brass='#cf8435';
  const targets=[-PI/2,5*PI/6,PI/6];
  const tri=(r,a=0)=>targets.map(v=>polar(0,0,v+a,r));
  const skyWash=(c,X,Y,...cols)=>box(c,-X,-Y,2*X,2*Y,fade(c,0,-Y,0,Y,...cols));
  const mixCol=root.SentaiKeyTurnKit.mix;
  const enamel=(c,y,h,col)=>fade(c,0,y,0,y+h,light(col,0.69),col,deep(col,0.69),light(col,0.17));
  function alpha(c,a,draw){
    if(a<=0)return;
    c.save();c.globalAlpha*=min(1,a);draw();c.restore();
  }
  function oval(c,x,y,w,h,col,outline,weight=2){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(col){c.fillStyle=col;c.fill();}
    if(outline){c.strokeStyle=outline;c.lineWidth=weight;c.stroke();}
  }
  function lamp(c,x,y,r,col,a=1){
    disc(c,x,y,r*1.27,ink);
    disc(c,x,y,r,enamel(c,y-r,2*r,col));
    glow(c,x,y,r*4,col,a*0.71);disc(c,x-r*0.25,y-r*0.33,r*0.28,white);
  }
  function beam(c,p,q,w,col,t,a=1){
    if(w<=0.1||a<=0)return;
    alpha(c,a,()=>{
      const dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy);
      pose(c,p[0],p[1],1,atan2(dy,dx));
      box(c,0,-w*3,d,w*6,fade(c,0,-w*3,0,w*3,rgba(col,0),rgba(col,0.92),rgba(col,0)));
      line(c,[[0,0],[d,0]],white,w*0.39);
      for(let j=0;j<9;j++){
        const x=d*wrap(j/9+t*0.81);
        line(c,[[x-w,-w],[x+w,w]],white,max(1,w*0.13));
      }
      c.restore();
    });
  }
  function shatter(c,x,y,t,r,col,gravity=193){
    if(t<=0||t>=2.6)return;
    const u=phase(t,0,2.6);
    alpha(c,(1-u)**1.45,()=>{
      const d=r*(1-(1-u)**4);
      ring(c,x,y,d,col,9*(1-u));
      ring(c,x,y,d*0.88,white,2);
      glow(c,x,y,r,col,max(0,1-t*1.94));
      for(let i=0;i<109;i++){
        const a=i*2.4,z=d*(0.36+noise(i)*1.26);
        const at=f=>polar(x,y+gravity*t*t*noise(i+16)*f,a,z*f);
        line(c,[at(0.81+0.17*noise(i+22)),at(1)],i%3?col:white,1+5*noise(i+4));
        if(i%9===0)star(c,...at(1),18*(1-u),col);
      }
    });
  }
  function squall(c,X,Y,t,strength,col=white){
    alpha(c,strength,()=>{
      for(let i=0;i<161;i++){
        const d=0.24+noise(i+21);
        const x=2*X*(wrap(noise(i)-t*d*0.42)-0.5),y=2*Y*(wrap(noise(i+288)+0.13*t*d)-0.5);
        line(c,[[x,y],[x+d*27,y-7*d]],rgba(col,0.2+0.56*noise(i)),1.6*d);
      }
    });
  }
  function radiance(c,x,y,r,t,strength){
    alpha(c,strength,()=>{
      for(let i=0;i<12;i++){
        const a=i*PI/6+0.15*t;
        const end=r*(i%2?0.82:1.18)*(1+0.06*cos(i+t*6));
        const q=polar(x,y,a,end);
        poly(c,[[x,y],polar(x,y,a-0.081,end*0.42),q,polar(x,y,a+0.081,end*0.42)],'#ffd45888');
        beam(c,[x,y],q,9+15*strength,gold,t);
        star(c,...q,25,gold);
      }
      glow(c,x,y,r*0.51,gold,0.89);
    });
  }

  // The trap. Its black vanes fold over the stolen light like a camera
  // shutter. Each opposing field station releases one bank of four.
  const model=root.SentaiKeyTurnKit.canvas.model;
  const {mats,lathe,plate,move,join}=model;
  const hull=mats.metal('#49506a',{metal:0.48}), trim=mats.metal('#d99259'), vent=mats.glow(hot);
  const steel=()=>lathe([[300,0],[282,18],[184,49],[105,137],[79,193],[60,290],[8,324]],18,hull,{hard:true});
  let keep,blade;
  function fortress(){
    if(keep)return keep;
    const fin=join(
      move(plate([[-8,2],[161,2],[101,48],[64,140],[30,154],[0,71]],44,hull,{bevel:7}),{at:[0,0,-22]}),
      move(plate([[25,22],[126,20],[76,52],[47,119]],7,trim,{bevel:2}),{at:[0,0,-24]}),
      move(plate([[44,27],[111,27],[61,44],[48,88]],4,vent),{at:[0,0,-27]}));
    keep=join(steel(),
      ...[19,57,89,159,204,245].map((y,i)=>{
        const r=[282,182,156,101,81,74][i];
        return lathe([[r,y],[r,y+5],[r+3,y+6],[r+2,y+15],[r-14,y+18]],18,k=>k===0?vent:hull,{hard:true});
      }),
      ...seq(12,i=>{
        const a=tau*i/12;
        return move(fin,{at:[76*cos(a),0,76*sin(a)],turn:[0,-a,0]});
      }));
    return keep;
  }
  function polarLight(t,heat){
    return model.lamps({sun:{dir:[-0.75,0.6,-0.56],col:'#ffdbac',power:1.3},sky:ice,ground:'#6b4262',amb:0.45,
      points:[{at:[124*sin(t),293,-138*cos(t)],col:hot,power:heat*2.8,reach:167}]});
  }
  function citadel(c,x,base,s,t,load,release=0,ruin=0,P){
    const heat=load*(1-ruin);
    if(s<0.004)return;
    // In the flyover the keep shares the ice field's camera. In the two
    // shore views it is a distant, nearly orthographic silhouette.
    if(P) {
      model.draw(c,P,fortress(),{at:[0,-219*ruin,0],scale:1-ruin},polarLight(t,heat));
      const hub=P.proj([0,293*(1-ruin)-219*ruin,0]);
      if(!hub||hub[2]<130)return;
      pose(c,hub[0],hub[1],(1-ruin)*P.f/hub[2]);c.translate(0,293);
    } else {
      pose(c,x,base,s);
      model.draw(c,aim([0,0,-3400],[0,0,0],0,{f:3400}),fortress(),{},polarLight(t,heat));
    }
    pose(c,0,-293,1+0.19*load,t*0.14+release*1.8);
    if(heat>0)sun(c,0,0,86*heat,t,0.44*heat);
    for(let i=0;i<12;i++){
      const q=rise(release*3,i%3,i%3+1);
      pose(c,0,0,1,i*PI/6);
      c.translate(73+30*q+1064*ruin*noise(i+22),536*ruin*sin(3*i));
      c.rotate(-0.52+1.28*q+9*ruin);
      path(c,'M-15 -12L40 -34L153 -26L117 0L60 24L-10 17Z',enamel(c,-32,60,'#30384b'),ink,4);
      path(c,'M20 -12L119 -20L60 6L33 9Z',q?colours[i%3]:'#841931',gold,1);
      line(c,[[29,-7],[80,-13]],q?white:'#ff4e2b',4);
      lamp(c,1,0,9,q?colours[i%3]:hot);
      c.restore();
    }
    c.restore();
    c.restore();
  }
  // One patrol boat, a revolving radar and a moving band of reflected
  // sunlight bookend the operation. Its wake stops when the bay freezes.
  function cutter(c,x,y,s,t,thrust){
    pose(c,x,y,s,sin(t*1.74)*0.048*thrust);
    for(let j=0;j<29;j++){
      const v=wrap(j/29+t*0.79);
      line(c,[[-132-327*v,4+35*v*sin(j)],[-97-311*v,6+35*v*sin(j)]],rgba(white,(1-v)*thrust),5);
    }
    path(c,'M-155 -57L52 -54L82 -69L171 -78L109 0H-118Z',enamel(c,-77,80,'#416789'),ink,4);
    path(c,'M-132 -23L128 -29L107 -1H-116Z',hot);
    path(c,'M-106 -57V-98H-51V-140H50L40 -98H70L77 -56Z',enamel(c,-137,89,'#9fbccc'),ink,4);
    for(let i=0;i<4;i++)box(c,-44+i*22,-129,17,22,i%2?'#102947':'#244164');
    for(let j=-4;j<5;j++)disc(c,j*26,-40,4,j%2?gold:ink);
    for(const d of both)line(c,[[0,-211],[d*94,-55]],ink,2);
    line(c,[[0,-136],[0,-220]],ink,6);
    line(c,[[-38*cos(t*3),-179],[38*cos(t*3),-179]],white,8);
    lamp(c,0,-220,5,hot,0.5+0.49*cos(t*5));
    glow(c,122,-71,82,gold,0.69);
    c.restore();
  }
  function coast(c,X,Y,t,dark,thrust,tower){
    const y=-63;
    skyWash(c,X,Y,mixCol('#2e5998','#050824',dark),mixCol('#ff995b','#352853',dark),'#675286');
    const h=lerp(-234,-172,dark);
    const light=1-dark;
    if(light>0)sun(c,0,h,153*light,t,0.04);
    for(let j=0;j<22;j++){
      const k=j%2;
      cloud(c,2*(X+264)*(wrap(noise(j)+t*(0.004+k*0.009))-0.5),y-226-395*noise(j+35),
        0.53+1.32*noise(j+17),dark>0.7?'#524065':'#ffdaac','#533e66',gold,0.34);
    }
    for(const d of both)for(let j=0;j<12;j++){
      const x=d*(269+j*126),z=75+221*noise(j+121*d);
      poly(c,[[x-d*164,y],[x,y-z],[x+d*228,y]],enamel(c,y-z,z,'#434368'),ink,2);
      poly(c,[[x-d*59,y-z*0.62],[x,y-z],[x+d*71,y-z*0.69],[x+d*13,y-z*0.75]],
        mixCol('#ffddaf','#8ea6e0',dark));
    }
    for(let j=0;j<98;j++){
      const d=j%2?1:-1,x=d*(117+noise(j)*X),h=21+79*noise(j+31)+0.08*abs(x);
      const pts=seq(12,i=>[x+(i-6)*21,y-(1-abs(i-6)/6)*h*(0.62+0.38*noise(i+j))]);
      poly(c,[...pts,[x+138,y]],enamel(c,y-h,h,'#353455'));
      line(c,pts,rgba(ice,0.21),1.5);
    }
    if(tower>0)citadel(c,0,y,0.46*tower,t,dark);
    box(c,-X,y,2*X,Y-y,fade(c,0,y,0,Y,'#4786a5','#143f62','#030f28'));
    for(let i=0;i<283;i++){
      const q=wrap(i*0.618+t*0.041),v=q*q;
      const height=y+(Y-y)*v,x=(noise(i+61)*2-1)*X;
      const spark=sin(3*t+i);
      line(c,[[x,height],[x+21+79*v,height]],rgba(ice,0.12+noise(i)*0.27),1+v*3);
      if(i%2) {
        const w=(44+143*q)*(0.19+0.84*noise(i));
        const x=68*q*spark;
        line(c,[[x-w,height],[x+w,height]],rgba(gold,light*0.86),3+q*9);
      }
    }
    for(let i=0;i<69;i++){
      const f=noise(i+461),a=(noise(i+44)-0.5)*X*2.8,d=63+181*f;
      const z=y+18+f*f*(Y-y);
      const crack=rise(dark,f*0.42,0.56+f*0.44);
      if(crack>0) {
        pose(c,a+(a<0?-1:1)*(1-crack)*X,z,crack,0.08*sin(i));
        floe(c,d,32*f+12);c.restore();
      }
    }
    const bx=-176+thrust*175*sin(t*0.36);
    cutter(c,bx,222+10*thrust*sin(t*2),1.04,t,thrust);
    if(dark>0.35)for(let j=-4;j<=5;j++) {
      const v=rise(dark,0.42+j*0.016,1);
      pose(c,bx+83*j,232+37*sin(j),v);
      floe(c,99,22);c.restore();
    }
    if(dark>0)squall(c,X,Y,t,dark*0.86);
  }
  function floe(c,w,h) {
    poly(c,[[-w,0],[-w*0.73,-h],[w*0.45,-h*0.83],[w,0],[0.67*w,h*0.77],[-0.48*w,h]],
      enamel(c,0,h,'#65afcf'),ice,2);
    poly(c,[[-w,0],[-w*0.73,-h],[0.45*w,-h*0.83],[w,0],[0.42*w,h*0.15]],'#effaff');
  }


  function panel(c,x,y,w,h,col){
    const q=[[x+10,y],[x+w-10,y],[x+w,y+10],[x+w,y+h-10],[x+w-10,y+h],[x+10,y+h],[x,y+h-10],[x,y+10]];
    poly(c,q,enamel(c,y,h,col),ink,5);
    line(c,q.slice(0,3),rgba(white,0.61),3);
    for(const dx of [13,w-13])for(const dy of [13,h-13])disc(c,x+dx,y+dy,3,ink);
  }
  function caption(c,s,x,y,h,col){
    c.font='bold '+h+'px monospace';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=col;c.fillText(s,x,y);
  }
  function scope(c,t,lock=0){
    disc(c,0,0,431,ink);ring(c,0,0,423,brass,12);
    disc(c,0,0,399,fade(c,0,-399,0,399,'#093849','#062125','#071523'));
    c.save();c.beginPath();c.arc(0,0,398,0,tau);c.clip();
    for(let i=-9;i<=9;i++){
      line(c,[[i*45,-410],[i*45,410]],'#91ffe329',2);
      line(c,[[-410,i*45],[410,i*45]],'#91ffe329',2);
    }
    for(let j=0;j<14;j++){
      const a=j*2.4,d=148+174*noise(j);
      const p=polar(0,0,a,d);
      for(let k=0;k<4;k++) {
        const pts=seq(31,i=>polar(...p,i*tau/31,11+noise(i+18*j)*31+10*k));
        poly(c,pts,'#5affbc09','#7ce8b549',2);
      }
    }
    for(let j=0;j<5;j++)ring(c,0,0,79*(j+1),'#6bbcb9',2);
    for(let j=0;j<27;j++){
      const a=t*1.71-j*0.021;
      poly(c,[[0,0],polar(0,0,a,399),polar(0,0,a-0.023,399)],rgba('#42edb4',0.39-j*0.014));
    }
    for(let j=-399;j<399;j+=7)box(c,-405,j,810,2,'#06131b66');
    c.restore();
    for(let j=0;j<120;j++){
      const a=tau*j/120;
      line(c,[polar(0,0,a,j%5?386:371),polar(0,0,a,396)],ice,2.3);
    }
    const q=tri(315);
    q.forEach((p,i)=>{
      const lit=rise(lock,i,i+1);
      if(lit) {
        beam(c,p,mix(p,q[(i+1)%3],lit),6,colours[i],t);
        lamp(c,...p,13,colours[i]);
        ring(c,...p,26+7*sin(6*t),colours[i],4);
      }
    });
    caption(c,'POLAR   /   03',0,298,21,aqua);
  }
  function consoleRoom(c,X,Y,t){
    skyWash(c,X,Y,'#141a30','#314763','#0a101a');
    for(const d of both){
      pose(c,0,0);c.scale(d,1);
      for(let j=0;j<4;j++){
        const x=398+272*j;
        panel(c,x,-448,268,894,'#444d5c');
        for(let k=0;k<4;k++){
          const top=-408+210*k;
          panel(c,x+14,top,239,134,'#132e38');
          line(c,seq(65,i=>[x+25+i*3.36,top+61+27*sin(i*0.27+t*3+k)*cos(i*0.44+k)]),aqua,3);
          for(let i=0;i<7;i++)lamp(c,x+35+i*30,top+163,9,i%3?gold:hot,0.62+0.38*cos(t*6+i));
        }
      }
      for(const sign of both){
        panel(c,-8,sign*531-62,X+79,124,'#5a6877');
        for(let i=0;i<9;i++)line(c,[[151+i*21,sign*531-25],[182+i*21,sign*531+26]],ink,13);
        lamp(c,56,sign*531,27,hot,0.5+0.5*sin(t*5));
      }
      c.restore();
    }
    scope(c,t,rise(t,30,39)*3);
  }
  // Iris shutters fill the screen before the chart replaces the window.
  function blinds(c,X,Y,t){
    const q=gate(t,15.1,16.64,17.63,19.18);
    if(!q)return;
    for(const d of both){
      const x=d*X*(1-q);
      pose(c,x,0);c.scale(d,1);
      box(c,-4,-Y,X+10,2*Y,ink);
      for(let j=-11;j<=11;j++){
        panel(c,5,j*134-65,X+19,130,'#35475f');
        for(let k=0;k<3;k++)line(c,[[33+37*k,j*134-39],[64+37*k,j*134+37]],k%2?ink:gold,19);
      }
      c.restore();
    }
    if(t>16.55 && t<17.73){
      panel(c,-206,-59,412,118,'#8e1224');
      caption(c,'SOLAR ALERT',0,0,49,white);
    }
  }

  async function charge({rotor}){
    const sc=theatre(),{X,Y,k,vector,place,shoot}=sc;
    const boxRect=rotor.getBoundingClientRect();
    const start=[(boxRect.left+boxRect.width/2)/k-X,(boxRect.top+146*boxRect.height/545)/k-Y];
    const key=vector(root.SentaiKeys.renderKey('sunvulcan','after'),-120,-146,240,545);
    // Mask only the blade. The socket lip stays fixed as the key sinks
    // into it, then the emblem turns around the axis of the blade.
    const svg=key.firstElementChild,blade=svg.querySelector('[id$="blade"]');
    const maskId='sun-seat-'+root.SentaiKeyTurnKit.randomId();
    const clip=svgEl('clipPath',{id:maskId,clipPathUnits:'userSpaceOnUse'},svg);
    const slit=svgEl('rect',{x:0,y:0,width:240,height:545},clip);
    if(blade)blade.setAttribute('clip-path','url(#'+maskId+')');
    await shoot(48000,(b,c,t)=>{
      const enter=rise(t,0,1.35),dive=rise(t,42,47.95);
      b.globalAlpha=c.globalAlpha=enter;
      const aimKey=rise(t,19.23,23.98),seat=rise(t,24.12,27.96);
      const z=lerp(boxRect.width/240/k,0.49,enter)+aimKey*0.65+0.53*seat;
      const a=rise(t,28,30.12)*PI;
      const squeeze=1-0.9*sin(a)**2;
      const p=mix(mix(start,[-X+103,-Y+130],enter),[0,207-(378-258*seat)*z],aimKey);
      const visible=1-rise(t,39.41,41.19);
      slit.setAttribute('height',min(545,146+390-258*seat));
      set(key,shift((X+p[0])*k,(Y+p[1])*k)+' scale('+z*k*squeeze+' '+z*k+')');
      key.setAttribute('opacity',visible);
      if(t<17){
        const dark=rise(t,6.9,13.88);
        const push=gate(t,4,10.23,11.27,16.3);
        pose(b,0,107*push,1+0.76*push,0.05*sin(t)*push);
        coast(b,X,Y,t,dark,1-dark,rise(t,4,8.12));
        const height=lerp(-229,-146,dark);
        const steal=gate(t,6.8,8.6,12.9,14.47);
        for(let i=0;i<12;i++){
          const from=[(i-5.5)*48+22*sin(t*2+i),309+87*sin(t*3+i)];
          const to=[0,-177],q=wrap(t*0.47+i/12);
          const pt=f=>curve(from,[(i-5.5)*163,height],to,f);
          if(steal)ribbon(b,seq(17,j=>pt(max(0,q-j*0.013))),11,gold,steal);
        }
        shatter(b,0,-174,t-13.1,319,hot);
        b.restore();
        if(t>10) {
          const close=rise(t,10.14,13.61);
          for(const d of both) {
            const x=d*338;
            line(c,[[x,0],[x,198],[x-d*58,198]],rgba(hot,close),6);
            caption(c,d>0?'NE':'NW',x,-21,21,rgba(ice,close));
          }
          alpha(c,close,()=>{
            panel(c,-166,321,332,66,'#332746');
            caption(c,'SIGNAL LOST',0,356,37,'#ffab76');
          });
        }
      }else{
        pose(b,0,0,1+4*dive,0.23*dive);
        consoleRoom(b,X,Y,t);b.restore();
        if(t>21 && visible){
          pose(c,...p,z,0);
          alpha(c,visible*rise(t,21,23),()=>socket(c,seat));
          if(squeeze<1) {
            const w=21*(1-squeeze);
            poly(c,[[-11*squeeze,-133],[w-11*squeeze,-131],[w+111*squeeze,96],[108*squeeze,105]],
              enamel(c,-120,226,'#78818f'),ink,1.5);
          }
          c.scale(squeeze,1);
          for(let i=0;i<3;i++){
            const power=rise(t,27+i*1.1,28.11+i*1.1);
            lamp(c,(i-1)*22,62,7.1,colours[i],power);
          }
          if(seat)sun(c,0,0,27*seat,t,0.37);
          c.restore();
        }
        for(let i=0;i<3;i++){
          const q=tri(315)[i],on=rise(t,30+i*2.6,31.7+i*2.6);
          const fire=gate(t,30+i*2.6,31.7+i*2.6,38,40);
          const pt=[p[0]+(i-1)*22*z,p[1]+62*z];
          beam(c,pt,mix(pt,q,on),9,colours[i],t,fire);
          shatter(c,...q,t-31.64-i*2.6,153,colours[i]);
        }
        const fire=gate(t,37.8,39.27,40.21,42.38);
        radiance(c,...p,777,0,fire);
        if(fire)sun(c,...p,96*fire,t,fire);
        shatter(c,...p,t-39.1,672,gold);
        streak(c,X,Y,t,dive,gold);
      }
      blinds(c,X,Y,t);
      if(t>45)wash(c,X,Y,ice,rise(t,45.2,48));
    }).finished;
  }
  function wash(c,X,Y,col,a){
    if(a>0)box(c,-X,-Y,X*2,Y*2,rgba(col,a));
  }
  function streak(c,X,Y,t,a,col){
    if(!a)return;
    for(let i=0;i<109;i++){
      const v=wrap(noise(i+391)+t*0.81),r=244+v*(X+Y);
      const angle=tau*noise(i+104);
      line(c,[polar(0,0,angle,r),polar(0,0,angle,r+212*v)],rgba(col,0.58*a*v),2+2*v);
    }
  }


  // The bearing triangle and the fortress use a shared metre grid. Screen
  // positions of the beacons are always projected from the three ice reefs.
  const reefs=tri(810).map(([x,y])=>[x,25,-y]);
  function turret(c,x,y,s,t,on,i) {
    if(s<0.01)return;
    pose(c,x,y,s,0);
    const col=colours[i];
    path(c,'M-103 5L-72 -32L-40 -44L-18 -123H18L43 -43L74 -32L103 5Z',enamel(c,-123,134,'#524163'),ink,5);
    for(let k=0;k<3;k++)box(c,-29-k*8,-65+17*k,58+k*16,8,on?col:hot);
    pose(c,0,-127,1,sin(t*2+i)*0.61*(1-on));
    for(const d of both){
      pose(c,0,0);c.scale(d,1);
      path(c,'M0 21L80 -56L77 -13L32 29Z',enamel(c,-31,67,'#94a1ae'),ink,4);
      line(c,[[0,12],[67,-31]],on?col:hot,6);
      c.restore();
    }
    lamp(c,0,0,22,on?col:hot,1);
    if(on) {
      ring(c,0,0,40+on*12,col,5);
      beam(c,[0,0],[0,-266*on],13,col,t,on);
    }
    c.restore();c.restore();
  }
  function field(c,X,Y,t,P,lit,ruin=0) {
    const hz=P.horizon;
    skyWash(c,X,Y,'#0c092a','#942a43','#ffb356');
    for(let i=0;i<27;i++){
      const x=2*(X+260)*(wrap(noise(i)+t*(0.004+i%2*0.008))-0.5);
      const y=hz-52-407*noise(i+23);
      if(y>-Y-92 && y<Y+155)cloud(c,x,y,1+noise(i+97),'#633f6c','#191d43','#ffa150',0.51);
    }
    // Aurora curtains and two ridges break up the far horizon.
    for(let i=-60;i<=60;i++){
      const x=i*32, y=hz-232+61*sin(i*0.15+t);
      box(c,x,y-231,32,235,fade(c,0,y-231,0,y,'#66e2e000','#43f1ee33','#abefff60'));
    }
    for(let j=0;j<2;j++)for(let i=-12;i<=12;i++){
      const x=182*i+88*j,h=(171+noise(i+j*65)*170)*(1-0.4*j);
      poly(c,[[x-193,hz],[x,hz-h],[x+216,hz]],j?'#383451':'#61435a');
      poly(c,[[x-118,hz-h*0.39],[x,hz-h],[x+44,hz-h*0.45],[x-4,hz-h*0.56]],'#f4beac');
    }
    const cap=max(-Y,hz);
    if(cap<Y)box(c,-X,cap,X*2,Y-cap,fade(c,0,cap,0,Y,'#517a97','#134868','#051730'));
    for(let i=0;i<105;i++){
      const q=wrap(i*0.586+t*0.03),y=cap+q*q*(Y-cap);
      const x=(noise(i+16)*2-1)*X;
      if(cap<Y)line(c,[[x,y],[x+109*q,y-2]],rgba(ice,0.21),2);
    }
    // Low, faceted sea ice. Projected top, shadowed keel and fissures.
    const sort=[];
    for(let j=0;j<164;j++){
      const x=(noise(j+126)*2-1)*3310, z=noise(j+101)*7010-4441;
      const q=P.proj([x,0,z]);
      if(!q || q[2]<71 || abs(q[0])>X+620 || q[1]>Y+418)continue;
      const r=64+noise(j+41)*212,h=12+noise(j+197)*45+abs(x)*0.044;
      const pts=seq(7,i=>[x+cos(i*tau/7)*r,3+h*noise(j*7+i),z+sin(i*tau/7)*r]);
      sort.push({d:q[2],draw:()=>{
        const keel=pt=>[pt[0],-17,pt[2]];
        for(let i=0;i<7;i++){
          const a=pts[i],b=pts[(i+1)%7];
          if((a[0]-P.pos[0])*(b[2]-a[2])-(a[2]-P.pos[2])*(b[0]-a[0])>0)
            face(c,P,[a,b,keel(b),keel(a)],i%2?'#21426d':'#437da2');
        }
        for(let i=0;i<7;i++)face(c,P,[pts[i],pts[(i+1)%7],[x,h,z]],['#b6d7e9','#8aa2c2','#7a9bba','#d7ecf4'][i%4]);
      }});
    }
    reefs.forEach((pt,i)=>{
      const q=P.proj(pt);
      if(!q||q[2]<187)return;
      sort.push({d:q[2],draw:()=>turret(c,q[0],q[1],P.f/q[2],t,lit[i],i)});
    });
    const q=P.proj([0,0,0]);
    if(q && q[2]>196)sort.push({d:q[2],draw:()=>{
      const s=P.f/q[2];
      glow(c,q[0],q[1],620*s,hot,0.48);
      citadel(c,q[0],q[1]+ruin*s*219,s*(1-ruin),t,1,lit.reduce((a,b)=>a+b)/3,ruin,P);
    }});
    space.paint(sort);
    for(let i=0;i<3;i++){
      const a=P.proj(reefs[i]),b=P.proj(reefs[(i+1)%3]);
      if(!a || !b || a[2]<120||b[2]<120||!lit[i])continue;
      beam(c,a,mix(a,b,lit[i]),8,colours[i],t,lit[i]*0.91);
    }
  }

  // The original SVG animals have local joints. Their owners place them in
  // the same coordinates as the canvas so that contrails and impacts follow.
  function squad(sc) {
    return colours.map((_,i)=>{
      const draw=guardian(sc.vector,i);
      return (x,y,w,a,t,on)=>draw((sc.X+x)*sc.k,(sc.Y+y)*sc.k,w*sc.k,a*180/PI,t,on);
    });
  }
  function wake(c,at,t,col,a){
    if(!a)return;
    for(const d of both){
      const pts=seq(37,j=>{
        const q=j/36,[x,y]=at(t-q*0.75);
        return [x-99-548*q,y+d*(17+q*41)+sin(q*9+t*4)*17*q];
      });
      ribbon(c,pts,27,col,0.81*a);
      line(c,pts,rgba(white,a*0.6),2);
    }
  }
  function air(b,c,X,Y,t,bird){
    const descent=rise(t,0,6.2), attack=rise(t,6,16.9);
    const plunge=rise(t,17,22);
    const z=-3144+1794*attack+477*plunge;
    const high=1878-1598*descent+128*sin(attack*PI)-193*plunge;
    const tilt=0.48*sin(t*0.94)*gate(t,3,7,15.5,19)-0.63*plunge;
    const x=283*sin(t*0.61)*(1-plunge);
    const P=aim([x,high,z],[0,67-143*plunge,156-698*plunge],0,{f:644});
    const R=hypot(X,Y);
    pose(b,0,0,1,tilt);
    field(b,R,R,t,P,[rise(t,14.27,17),0,0]);
    // Sweeping flak converges on the decoy. The last salvo follows
    // the banking eagle into the ice, opening the channel below.
    for(let j=0;j<19;j++){
      const u=phase(t,4.5+j*0.52,6.43+j*0.52);
      if(u<=0||u>=1)continue;
      const a=P.proj(reefs[1+j%2]);
      if(!a)continue;
      const hit=[(noise(j)*2-1)*390,-265+sin(j*42)*172];
      beam(b,mix(a,hit,min(1,u*1.38)),mix(a,hit,min(1,u*1.58)),12,hot,t);
      shatter(b,...hit,max(0,(u-0.64)*4.9),218,hot);
    }
    b.restore();
    const fly=u=>{
      const dive=rise(u,11.5,16.81),pull=rise(u,16.76,20.15);
      return [-132+206*sin(u*1.64)+109*dive+pull*(X+551),-90+102*sin(u*2.08)+303*dive-699*pull];
    };
    const [ex,ey]=fly(t);
    const on=gate(t,2.14,5.1,19,20);
    const angle=0.27*cos(t*2.08)+0.53*gate(t,13,15,15.5,16.8)-0.82*rise(t,16.55,18);
    wake(b,fly,t,colours[0],on);
    bird(ex,ey,397+73*sin(t*1.1),angle,t,on);
    const target=[0,194];
    for(let j=0;j<5;j++){
      const q=phase(t,13.3+j*0.37,16.83+j*0.29);
      if(q>0 && q<1) {
        const end=curve([both[j%2]*X,-Y],[ex,ey-170],target,q);
        beam(c,[end[0]+(j-2)*46,end[1]-209],end,13,hot,t);
      }
      shatter(c,...target,t-16.83-j*0.29,368+52*j,ice);
    }
    if(t>16.7){
      const open=rise(t,16.7,21.94);
      const radius=33*open+2.14*R*open**4;
      oval(c,0,194*(1-open),radius,radius*(0.41+open*0.58),ink,ice,9);
      for(let j=0;j<18;j++){
        const v=rise(t,16.7+noise(j)*0.42,18.91+j*0.15);
        const p=polar(0,194-143*v,j*2.4,127+531*v);
        pose(c,...p,(1-v)*1.47,v*j);
        floe(c,61+61*noise(j),36);
        c.restore();
        const start=polar(0,194*(1-open),j*2.4,radius);
        line(c,[start,polar(...start,2.4*j+0.41,128*open),polar(...start,2.4*j,369*open)],ice,4);
      }
    }
    squall(c,X,Y,t,gate(t,1,6,16,20));
    streak(c,X,Y,t,gate(t,0,1,4,7),ice);
  }
  function mine(c,x,y,s,t,id){
    pose(c,x,y,s,t*0.35+id);
    for(let j=0;j<9;j++){
      c.rotate(tau/9);
      poly(c,[[34,-8],[74,-3],[74,3],[34,8]],enamel(c,-8,16,'#786284'),ink,2);
      disc(c,74,0,5,hot);
    }
    lamp(c,0,0,42,'#233754',0.51);
    ring(c,0,0,27,'#b28762',5);
    lamp(c,0,0,15,hot,0.5+0.49*cos(t*8));c.restore();
  }
  function waterway(b,c,X,Y,t,fish){
    const run=rise(t,0,11.5),cut=rise(t,10.2,12.51),surge=rise(t,12.38,18.84);
    skyWash(b,X,Y,'#2ad1da','#0a4e74','#071432','#02091b');
    for(let i=0;i<38;i++) {
      const x=X*2*(wrap(noise(i)-0.076*t)-0.5);
      const h=88+167*noise(18+i);
      poly(b,[[x-152,-Y],[x+95,-Y],[x,-Y+h]],enamel(b,-Y,h,'#296a9b'));
      if(i%3===0)poly(b,[[x,-Y+h],[x+94,-Y],[x+386,Y],[x+213,Y]],'#7afaff12');
      const y=-86+146*sin(i*2.08)+23*sin(t*2+i);
      const dx=X*2*(wrap(noise(i)-t*0.17)-0.5);
      poly(b,[[dx,y],[dx+32,y-7],[dx+26,y+7],[dx+41,y-3]],'#041b32');
    }
    const shift=(1-run)*(X+973);
    const x=shift+106;
    for(const d of both){
      const xx=x+209*d;
      for(let j=-9;j<10;j++){
        const y=j*160+surge*163;
        box(b,xx-74,y,148,162,fade(b,xx-74,0,xx+74,0,ink,'#577796','#14283c',ink));
        panel(b,xx-91,y,182,34,'#43617f');
        for(let i=-1;i<2;i++)box(b,xx-62,y+81+23*i,122,8,'#10182d');
        for(let i=0;i<5;i++)box(b,xx-53+i*22,y+77,11,8,j%2?aqua:hot);
      }
    }
    for(let i=0;i<6;i++){
      const y=i*24-59;
      const dy=sin(i)*cut*131;
      line(b,[[x-139,y],[x-87,y+dy],[x-26-91*cut,y+dy]],ink,24);
      line(b,[[x-139,y],[x-87,y+dy],[x-26-91*cut,y+dy]],'#ea6234',11);
      line(b,[[x+149,y],[x+58,y+dy],[x-27+155*cut,y+dy]],i%2?hot:gold,14);
    }
    const ride=u=>{
      const strike=rise(u,9.86,12.42);
      return [-151+67*sin(u*2.2)+strike*261-66*surge,
        141*cos(u*1.36)*(1-gate(u,9.4,10.9,12.1,13.4))-738*rise(u,13,17)];
    };
    const [fx,fy]=ride(t);
    const on=gate(t,0.56,2.6,15,17);
    wake(b,ride,t,colours[1],on);
    fish(fx,fy,462+69*cos(t),-0.22*sin(t*1.36)-1.24*rise(t,11.95,15),t,on);
    for(let j=0;j<17;j++){
      const v=t-j*0.35;
      const xx=X+167-v*309,yy=322*sin(j*11+0.47*t);
      if(abs(xx)>X+188)continue;
      const layer=j%2?b:c;
      const hit=rise(v,(X+224)/309,(X+334)/309);
      if(j%4 && hit)shatter(layer,-91,yy,(v-(X+224)/309)*1.5,153,hot);
      else mine(layer,xx,yy,0.74+j%3*0.22,t,j);
    }
    for(let i=0;i<6;i++)shatter(c,x,0,t-10.59-i*0.38,278,i%2?ice:hot);
    for(let i=0;i<196;i++){
      const v=wrap(noise(i)+t*(0.14+0.16*noise(i+5)));
      const dx=(noise(i+4)*2-1)*(surge?273:X);
      oval(c,dx+16*sin(t*2+i),Y-2*Y*v,(4+surge*13)*noise(14+i),5+surge*26,'#60def434','#b4f5ff88',2);
    }
    if(surge) {
      const q=gate(t,12.5,14.51,18,19.8);
      beam(c,[109,Y],[109,Y-2*Y*surge],112*q,aqua,t,0.78*q);
      for(let d=-4;d<=4;d++) {
        const a=0.5*t+d*1.2;
        const pts=seq(41,i=>[111+(d*27+83*cos(a+i*0.17))*q,Y-2*Y*i/40]);
        ribbon(c,pts,26,ice,0.65*q);
      }
    }
    wash(c,X,Y,ink,1-rise(t,0,1.1));
    wash(c,X,Y,ice,rise(t,18,20));
  }


  function causeway(b,c,X,Y,t,cat){
    const pan=ramp(t,0.7,3.4)-ramp(t,11.32,13.84);
    const heat=rise(t,3,8),launch=rise(t,12,15.7);
    skyWash(b,X,Y,'#0d0c2c','#943350','#ff5517','#5e0c19');
    for(let i=0;i<34;i++){
      const x=2*(X+224)*(wrap(noise(i)-pan*0.035)-0.5);
      const y=-74+135*noise(i+177);
      if(i%2===0)cloud(b,x,-135-347*noise(i+42),1.17,'#613452','#29152c',hot,0.57);
      poly(b,[[x-193,201],[x,y-287],[x+164,201]],enamel(b,y-287,323,'#393054'));
      poly(b,[[x-65,y-97],[x,y-287],[x+91,y-14],[x+11,y-133]],'#717ea0');
    }
    citadel(b,182+1224*(1-rise(t,3.18,13.51)),102,0.84,t,1,0.66);
    box(b,-X,127,2*X,Y,fade(b,0,127,0,Y,'#ffe35b','#e44d18','#821525',ink));
    for(let j=0;j<117;j++){
      const u=wrap(noise(j+328)+t*(0.17+0.27*noise(j)));
      const x=2*X*(wrap(noise(j)-pan*0.076)-0.5);
      const y=169-u*(133+402*noise(j+107));
      line(b,[[x,y],[x+22*heat,y-34]],rgba(gold,heat*(1-u)),2+9*noise(j+31));
    }
    const step=288,speed=pan*385;
    // Each plateau rises on a vent before the paw lands, then tilts
    // and falls away into the lava behind it.
    for(let i=-7;i<=25;i++){
      const x=i*step-speed;
      if(abs(x)>X+335)continue;
      const h=rise(t,0,1.71)*gate(x,-716,-336,283,668);
      const y=405-231*h-101*launch;
      if(h>0.01) {
        for(let r=0;r<16;r++){
          const pts=seq(12,q=>[x+(r-8)*(7+q*0.56)+8*sin(t*6+q+r),y+q*(Y-y+43)/10]);
          ribbon(b,pts,13,r%2?ice:'#62c6ff',0.37*h);
        }
        beam(b,[x,Y+142],[x,y],23,aqua,t,0.38*h);
        for(let k=0;k<21;k++){
          const v=wrap(noise(k)+t*1.2);
          line(b,[[x+99*sin(k),y+v*314],[x+63*sin(k),y+v*314+57]],'#c8ffffba',4);
        }
      }
      pose(b,x,y,1,0.42*(1-h)*sin(i*2.1));
      floe(b,141,43);b.restore();
    }
    const leap=abs(sin(PI*(speed-91)/step));
    const fly=u=>[-79+43*sin(u*1.19)+193*launch,90-89*leap-271*launch-80*sin(PI*launch)];
    const [x,y]=fly(t),on=gate(t,0.21,1.7,15.48,16.84);
    wake(b,fly,t,colours[2],on);
    cat(x,y,365+88*launch,-0.51*launch+0.13*sin(t*7),pan*0.99+t*0.22,on);
    for(let j=0;j<15;j++){
      const hit=2.02+j*0.76;
      const v=t-hit;
      if(v<0||v>2.51)continue;
      shatter(c,-176-v*219,153,v,155,ice,126);
      if(j%3===0) {
        const dx=447-364*v;
        beam(c,[dx+52,-Y],[dx,lerp(-Y,153,rise(v,0,0.62))],11,hot,t,1-rise(v,0.64,0.87));
        shatter(c,219,151,v-0.59,218,hot);
      }
    }
    squall(c,X,Y,t,0.47,heat>0.55?gold:ice);
    shatter(c,183,-149,t-15.47,651,gold);
    wash(c,X,Y,ice,1-rise(t,0,1.38));
    wash(c,X,Y,gold,rise(t,15.62,17));
  }

  // Seen from above, the points on the radar chart are now firing back.
  function overhead(b,c,X,Y,t,turn,power,loss=0){
    const a=turn;
    const P=aim([sin(a)*749,1288+263*cos(a),-cos(a)*749],[0,48,0],0,{f:714});
    field(b,X,Y,t,P,[1,1,1],loss);
    const core=P.proj([0,273*(1-loss),0]).slice(0,2);
    const points=reefs.map(q=>P.proj(q).slice(0,2));
    points.forEach((p,i)=>{
      const k=rise(power,i*0.18,0.51+i*0.18);
      beam(c,p,mix(p,core,k),21*k,colours[i],t,k);
      glow(c,p[0],p[1],131,colours[i],0.54);
      ring(c,p[0],p[1],49+9*sin(t*4+i),colours[i],4);
    });
    if(power>0) {
      glow(c,core[0],core[1],313,gold,power);
      radiance(c,core[0],core[1],450,t,power*0.53);
    }
    return core;
  }
  const flightMs=66000;
  function trail({pieces,duration,robot}){
    const sc=theatre(),{X,Y,k,shoot,place,vector}=sc;
    const [bird,fish,cat]=squad(sc);
    const part=vector(root.SentaiRobot.render([2],{cradle:false}),-200,-295,400,560);
    const m=robot.getScreenCTM();
    const home=[(m.e+200*m.a)/k-X,(m.f+295*m.d)/k-Y];
    for(const p of pieces)p.style.visibility='hidden';
    const job=shoot(duration,(b,c,clock)=>{
      const t=clock*flightMs/duration;
      for(const a of [bird,fish,cat])a(0,0,1,0,0,0);
      place(part,0,0,1,0,0);
      if(t<22) {
        air(b,c,X,Y,t,bird);
        wash(c,X,Y,ice,1-rise(t,0,1.69));
      }else if(t<42)waterway(b,c,X,Y,t-22,fish);
      else if(t<59)causeway(b,c,X,Y,t-42,cat);
      else{
        const u=t-59,exit=rise(u,4.3,7);
        b.globalAlpha=c.globalAlpha=1-exit;
        const focus=overhead(b,c,X,Y,t,1.62-0.51*u,rise(u,0,4.41));
        const lift=rise(u,2.22,4.2);
        const pos=mix([focus[0],focus[1]-139*lift],home,exit);
        const z=lerp(0.34+4.15*lift,m.a/k,exit);
        place(part,...pos,z,tau*lift,rise(u,2.11,3.28));
        for(const d of both)star(c,pos[0]+d*36*z,pos[1],24*lift,gold);
        wash(c,X,Y,gold,1-rise(u,0,1.13));
      }
    },()=>{for(const p of pieces)p.style.visibility='';});
    return job.stop;
  }

  // The real hip rail closes the triangle between its two rivets and
  // the top of the installed spine. All three stations energise the sight.
  function gantry(b,c,X,Y,t,p,z,heat){
    skyWash(b,X,Y,'#051021','#163e54','#071421');
    const pan=57*sin(t*0.48);
    for(let d of both){
      pose(b,pan*0.28,0);b.scale(d,1);
      for(let j=0;j<5;j++){
        const edge=248+j*174;
        panel(b,edge,-Y-11,142,2*Y+42,'#345269');
        for(let i=-7;i<=7;i++){
          const y=179*i+123*sin(t*0.41+j);
          line(b,[[edge+8,y],[edge+136,y+169]],ink,23);
          line(b,[[edge+8,y],[edge+136,y+169]],'#617582',9);
          lamp(b,edge+46,y+17,9,j%2?aqua:gold);
        }
      }
      b.restore();
      const q=155+165*(1-rise(t,1.5,4))+391*rise(t,12,15.8);
      pose(c,...p,1,0);c.scale(d,1);
      panel(c,q,-58,X+211,105,'#223e5e');
      panel(c,q-23,-23,189,51,'#da922d');
      for(let i=0;i<5;i++)line(c,[[q+i*28,-16],[q+16+i*28,17]],ink,12);
      lamp(c,q-13,0,13,hot);
      c.restore();
    }
    // Circular aiming marks pass behind the real frame and its supports.
    const q=gate(t,0.2,2.51,15,16);
    if(q){
      for(let i=0;i<3;i++){
        const radius=171+i*49;
        ring(b,0,0,radius,rgba(colours[i],0.39*q),3);
        for(let j=0;j<39;j++){
          const a=tau*j/39+t*(i%2?1:-1)*0.34;
          line(b,[polar(0,0,a,radius-8),polar(0,0,a,radius+6)],rgba(colours[i],q*0.41),3);
        }
      }
      for(let j=0;j<116;j++){
        const y=Y*(1-2*wrap(noise(j)+t*0.12));
        const x=(noise(j+2)-0.5)*611;
        glow(b,x,y,noise(j+3)*18,gold,q*0.53);
      }
    }
    const pts=[[p[0],p[1]-z*201],[p[0]-36*z,p[1]],[p[0]+36*z,p[1]]];
    pts.forEach((point,i)=>{
      const q=rise(t,3.22+i*1.52,4.72+i*1.52),col=colours[i];
      beam(b,point,mix(point,pts[(i+1)%3],q),14,col,t,q);
      lamp(c,...point,10*q+0.1,col,q);
      if(q) {
        ring(b,...point,21+7*sin(t*2),col,5);
        shatter(c,...point,t-4.65-i*1.52,166,col);
      }
    });
    if(heat>0){
      const center=[p[0],p[1]-33*z];
      for(let i=0;i<12;i++){
        const q=rise(t,8+i*0.23,9+i*0.23);
        const pt=polar(...center,i*PI/6,142+73*(1-q));
        star(c,...pt,36*q,gold);
        beam(c,pt,center,9*q,gold,t,q);
      }
      sun(c,...center,95*heat,t,heat);
      radiance(c,...center,721,t,gate(t,10.86,13,15,17));
    }
    shatter(c,...p,t-0.17,442,gold);
  }

  // The flat black iris seen from the patrol ship is a cage. Rise with
  // it, pass between the ice and the vanes, then look down on the three
  // bearings again. Split the cage by depth so its own sun stays inside.
  function furnace(c,P,t,altitude,open,broken){
    const center=P.proj([0,altitude,0]);
    const radius=161+55*open,front=[],rear=[];
    for(let j=0;j<12;j++){
      const a=j*PI/6+t*0.4-0.76*ramp(t,5,10);
      const suit=j%3;
      const hit=rise(t,5.69+j*0.29,6.26+j*0.29);
      const peel=rise(t,8+j*0.21,10.8+j*0.21);
      const fly=rise(t,10.04+j*0.15,13.1+j*0.16);
      const bend=1.7*peel+fly*(2+noise(j)*4);
      const r=radius+148*peel+fly*1041;
      const y=altitude-134-110*peel+fly*(621*noise(241+j)-490);
      const point=(v,w,thick=0)=>{
        const d=r+v*sin(bend)+thick*cos(bend);
        return [d*cos(a)-w*sin(a),y+v*cos(bend)-thick*sin(bend),d*sin(a)+w*cos(a)];
      };
      const q=P.proj(point(118,0));
      if(!q||q[2]<135 || fly===1)continue;
      const stack=q[2]<center[2]?front:rear;
      const col=mixCol(hot,colours[suit],hit);
      stack.push({d:q[2],draw:()=>{
        alpha(c,1-fly,()=>{
          // Put the bevels in the rotating tooth's own basis. The
          // coloured strips stay flush against either exposed surface.
          blade ||= plate([[-51,0],[-41,221],[-11,333],[9,336],[45,224],[51,0]],38,hull,{bevel:7,side:trim});
          const R=[-sin(a),sin(bend)*cos(a),-cos(bend)*cos(a),
            0,cos(bend),sin(bend),cos(a),sin(bend)*sin(a),-cos(bend)*sin(a)];
          const L=polarLight(t,0);
          L.points=[{at:[0,altitude,0],col:gold,power:2.2,reach:306},
            {at:point(176,0,80),col,power:0.73,reach:145}];
          model.draw(c,P,blade,{at:point(0,0,19),R},L);
          const side=stack===front?19:-19;
          face(c,P,[[38,-32],[245,-22],[308,0],[218,14],[38,27]].map(p=>point(...p,side)),
            p=>space.vfade(c,p,deep(col),col,ink),ink,4);
          for(let i=0;i<6;i++)seg(c,P,point(61+i*23,-17,side),point(73+i*23,17,side),ice,3);
          seg(c,P,point(6,0,side),point(322,0,side),col,6);
          const lens=P.proj(point(230,0,side));
          if(lens) {
            lamp(c,lens[0],lens[1],min(54,17530/lens[2]),col);
            if(t>5.5){
              const src=P.proj(reefs[suit]);
              const lit=gate(t,5.25+j*0.29,5.75+j*0.29,6.2+j*0.29,6.9+j*0.29);
              if(src&&src[2]>120)beam(c,src,lens,13,colours[suit],t,lit);
              shatter(c,lens[0],lens[1],t-5.76-j*0.29,195,colours[suit]);
            }
            if(t<6) {
              const s=gate(t,2.1,3.57,4.7,5.81);
              const end=polar(lens[0],lens[1],atan2(lens[1]-center[1],lens[0]-center[0]),794*s);
              beam(c,lens,end,9,hot,t,s);
            }
          }
        });
      }});
    }
    const [x,y,d]=center;
    space.paint(rear);
    const r=105*P.f/d+41*open+380*broken;
    sun(c,x,y,r,t,open);
    if(open)ring(c,x,y,r*1.42,rgba(gold,open),3);
    space.paint(front);
    return [x,y];
  }
  function detonation(b,c,X,Y,t){
    const erupt=rise(t,0.95,4.65),close=gate(t,2.27,6.2,8.4,12.55);
    const open=rise(t,7.7,12.51),broken=rise(t,13.7,17.92);
    const a=t*0.54-0.48*ramp(t,7.5,13.8);
    const altitude=259+424*erupt;
    const distance=923-291*close+589*open;
    const P=aim([sin(a)*distance,1216-829*erupt+161*close+1372*open,-cos(a)*distance],
      [0,84+541*erupt,0],0,{f:712});
    const roll=0.32*sin(t*1.2)*gate(t,0,3.5,10,14);
    const R=hypot(X,Y);
    for(const ctx of [b,c])pose(ctx,0,0,1,roll);
    field(b,R,R,t,P,[1,1,1],erupt);
    // Pillars of spray mark the feet of the rising furnace.
    if(t<7.83)for(let j=0;j<18;j++){
      const q=polar(0,0,j*tau/18,262+noise(j)*153);
      const v=wrap(t*0.47+noise(j+63));
      const h=(1-v)*erupt*(1-rise(t,4.3,7.83));
      const pt=P.proj([q[0],63+sin(v*PI)*519*h,q[1]]);
      if(!pt||pt[2]<108)continue;
      const r=77*P.f/pt[2];
      cloud(b,pt[0],pt[1],r/126,'#efffff','#5573a4',ice,0.65*h);
    }
    const center=furnace(b,P,t,altitude,open,broken);
    const wave=phase(t,10.42,15.67);
    if(wave>0 && wave<1) {
      for(let i=0;i<3;i++){
        space.ringOn(c,P,0,0,max(1,wave*2121-i*98),rgba(colours[i],1-wave),9,53,84);
      }
    }
    const pulse=gate(t,11.2,12.66,13.5,16.5);
    radiance(c,...center,1437,t,pulse);
    for(let i=0;i<3;i++)shatter(c,...center,t-10.92-i*0.46,592+i*131,colours[i],83);
    streak(c,X,Y,t,gate(t,10.5,12.6,15.6,18),gold);
    b.restore();c.restore();
    wash(c,X,Y,gold,1-rise(t,0,1.28));
    wash(c,X,Y,white,rise(t,16.13,18));
  }


  async function land({robot}){
    const m=robot.getScreenCTM();
    if(!m)return;
    const sc=theatre(),{X,Y,k,vector,shoot,place}=sc;
    const body=vector(root.SentaiRobot.render(2),-200,-295,400,560);
    const home=[(m.e+200*m.a)/k-X,(m.f+295*m.d)/k-Y];
    const animals=squad(sc);
    await shoot(58000,(b,c,t)=>{
      const enter=rise(t,0,2.61),leave=rise(t,53.32,58);
      const alpha=enter*(1-leave);
      b.globalAlpha=c.globalAlpha=alpha;
      const z=lerp(m.a/k,min(3.14,Y/144),alpha);
      const pos=mix(home,[0,247+25*sin(t*0.48)],alpha);
      for(const a of animals)a(0,0,1,0,0,0);
      const inBay=1-gate(t,14.14,15,47,50);
      place(body,...pos,z,0,inBay);
      if(t<15) {
        gantry(b,c,X,Y,t,pos,z,rise(t,7.7,11.4));
        wash(c,X,Y,gold,rise(t,13.52,15));
      }else if(t<33)detonation(b,c,X,Y,t-15);
      else{
        const u=t-33,back=rise(u,14,17);
        if(back<1)coast(b,X,Y,t,1-rise(u,0.7,8.12),rise(u,6.63,10.1),0);
        wash(c,X,Y,white,1-rise(u,0,1.21));
        const flare=gate(u,4,7.41,7.89,11.4);
        radiance(c,0,-211,1021,0,flare);
        animals.forEach((a,i)=>{
          const q=phase(u,7.12+i*0.51,13.22+i*0.51);
          const x=lerp(-X-206,X+206,q),y=-76+172*i+39*sin(t*3+i);
          const on=gate(q,0,0.12,0.86,1);
          a(x,y,261+32*i,-0.11,t,on);
          if(on)beam(c,[x-76,y],[x-371,y+22],11,colours[i],t,on);
        });
        if(back){
          b.globalAlpha=c.globalAlpha=alpha*back;
          gantry(b,c,X,Y,23+u,pos,z,0);
          const core=rise(u,14,18);
          sun(c,...pos,core*z*9,t,0.28);
          for(let i=0;i<12;i++){
            const q=rise(u,15+0.27*i,15.69+0.27*i);
            glow(c,pos[0],pos[1]-z*(14+i*15),55,gold,0.6*q);
          }
        }
      }
    }).finished;
  }
  const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight={duration:flightMs,wake:false,trail,land};
  themes.sunvulcan={
    get charge(){return reduced()?undefined:charge;},
    get flight(){return reduced()?undefined:flight;}
  };
})(typeof window!=='undefined'?window:globalThis);
