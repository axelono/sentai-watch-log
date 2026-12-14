import {harmonicLock} from './harmonics.js';
// A tuning-fork key. Each tine leaves a different standing wave in the glass blade.
export function resonance(canvas, academy) {
  const g = canvas.getContext('2d');
  const colours = ['#ff7969', '#ffd074', '#65e5e1'];
  const line = (points, colour, width) => {
    g.beginPath();
    points.forEach(([x,y], i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.stroke();
  };
  function rounded(x,y,w,h,r,fill) {
    g.beginPath(); g.roundRect(x,y,w,h,r); g.fillStyle = fill; g.fill();
  }
  return (frame, clock) => {
    const w = canvas.width, h = canvas.height;
    g.setTransform(w/416,0,0,h/248,0,0);
    g.fillStyle='#142230'; g.fillRect(0,0,416,248);
    const progress = (start, span) => Math.max(0, Math.min(1, (frame-start)/span));
    const reveal = progress(71,16);
    const travel = progress(88,38);
    const dock = progress(126,10);
    const time = Math.min(frame,71)/12;
    if (reveal) {
      g.save();
      g.globalAlpha=reveal;
      const wall=g.createLinearGradient(0,0,0,248);
      wall.addColorStop(0,'#1d3447'); wall.addColorStop(.65,'#10232e'); wall.addColorStop(1,'#273e49');
      g.fillStyle=wall; g.fillRect(0,0,416,248);
      // Three independently driven speaker diaphragms share a ribbed acoustic chamber.
      for(let c=0;c<3;c++){
        const cx=66+c*137, cy=58, signal=progress(138+c*9,8);
        rounded(cx-44,11,88,91,8,'#101e29');
        const radius=28+2*Math.sin(clock*.47+c)*signal;
        const cone=g.createRadialGradient(cx-4,cy-6,1,cx,cy,radius);
        ['#8ba7a5','#324650','#20313d','#526570','#101c26'].forEach((v,i)=>cone.addColorStop(i/4,v));
        g.fillStyle=cone;g.beginPath();g.arc(cx,cy,radius,0,Math.PI*2);g.fill();
        for(let j=0;j<4;j++){
          g.beginPath();g.arc(cx,cy,12+j*4,0,Math.PI*2);g.strokeStyle='#59727b';g.lineWidth=.7;g.stroke();
        }
        g.beginPath();g.arc(cx,cy,8,0,Math.PI*2);g.fillStyle=signal>.2?colours[c]:'#55717a';g.fill();
        for(let j=0;j<8;j++) rounded(cx-27+j*7,91,4,3,1,j/8<signal?colours[c]:'#314852');
        for(const side of [-1,1]) for(const height of [20,83]) rounded(cx+side*36,height,3,3,1,'#748787');
      }
      for(let y=110;y<170;y+=7)line([[0,y],[416,y]],'#203948',2);
      for(let x=-250;x<680;x+=39)line([[208+(x-208)*.22,170],[x,248]],'#49606a',1);
      for(const y of [173,180,191,208,233])line([[0,y],[416,y]],'#3c5460',1);
      // After contact, successive pressure fronts travel out across the floor.
      for(let c=0;c<3;c++){
        const u=progress(130+c*10,34);
        if(u>0 && u<1){
          g.globalAlpha=(1-u)*.8;
          g.beginPath();g.ellipse(324,215,4+235*u,2+30*u,0,0,Math.PI*2);
          g.strokeStyle=colours[c];g.lineWidth=3-2*u;g.stroke();
        }
      }
      g.restore();
    }
    for(let i=0;i<40;i++) line([[10+i*10,212],[10+i*10, i%5 ? 215 : 218]],'#42616b',1);
    g.save(); g.translate(0,112*reveal); g.scale(1-.60*reveal,1-.60*reveal); g.translate(25,8);
    const shell=g.createLinearGradient(0,78,0,153);
    ['#e4d9ad','#828e89','#364e57','#bbc2aa','#4e6770'].forEach((c,i)=>shell.addColorStop(i/4,c));
    g.shadowColor='#07111b'; g.shadowBlur=5; g.shadowOffsetY=5;
    rounded(99,103,234,47,10,shell);
    g.shadowBlur=0;g.shadowOffsetY=0;
    rounded(113,110,207,32,6,'#07292e');
    for(let i=0;i<9;i++)line([[127+i*21,113],[127+i*21,139]],'#193e42',.8);
    for(let c=0;c<3;c++) {
      const attack=Math.max(0,Math.min(1,(time-.15-c*1.5)*2.4));
      const amp=attack*(frame>64 ? (72-Math.min(frame,71))/8 : 1);
      const y=78+c*37, pts=[];
      for(let x=0;x<=94;x+=2) {
        const vibration=amp*4*Math.pow(1-x/94,2)*Math.sin(clock*1.2+c+x/45);
        pts.push([13+x,y+vibration+(126-y)*Math.pow(x/94,3)]);
      }
      g.lineCap='round';g.lineJoin='round';
      line(pts,'#0e1620',13);line(pts,shell,9);line(pts,colours[c],2.5);
      const wave=[];
      for(let x=0;x<=193;x+=2){
        const strength=Math.min(1,Math.max(0,(attack*230-x)/25));
        wave.push([120+x,126+Math.sin(x/(12-c*2)-clock*.48+c)*amp*strength*(9-c)*Math.sin(Math.PI*x/194)]);
      }
      line(wave,colours[c],1.7);
      const sweep=(frame-[3,23,43][c])/17;
      if(sweep>0 && sweep<1){
        // Follow the pluck through the glass as a bright packet with a long tail.
        const at=Math.min(wave.length-1,Math.floor(sweep*(wave.length-1)));
        g.save();g.globalCompositeOperation='lighter';g.shadowColor=colours[c];g.shadowBlur=8;
        g.globalAlpha=Math.sin(sweep*Math.PI);
        line(wave.slice(Math.max(0,at-14),at+1),colours[c],4);
        const [cx,cy]=wave[at];
        line([[cx-5,cy],[cx+5,cy]],'#ffebc4',2);
        line([[cx,cy-4],[cx,cy+4]],'#ffebc4',1.2);
        g.restore();
      }
      rounded(345,112+c*10,7,6,1,attack>.5?colours[c]:'#3c5359');
    }
    rounded(95,96,15,61,3,shell);
    for(let y=102;y<154;y+=6)line([[98,y],[106,y]],'#3b555a',1);
    for(let i=0;i<3;i++)rounded(230+i*23,147,12,10+i*3,1,shell);
    g.restore();
    if (!reveal) return;
    g.save();
    g.translate(324+175*(1-reveal),134);
    line([[-57,42],[-51,23],[-26,9],[26,9],[51,23],[57,42]],'#8eaaa6',13);
    line([[-40,27],[-24,56],[0,67],[24,56],[40,27]],'#394e5c',16);
    line([[-39,24],[0,41],[39,24]],'#ddb77d',6);
    for (let i=0;i<3;i++) rounded(-18,57+i*8,36,5,2,'#72868b');
    for(const side of [-1,1]){
      line([[side*49,31],[side*53,62],[side*48,79]],'#293d47',12);
      line([[side*49,33],[side*52,59]],shell,6);
      for(let i=0;i<4;i++)line([[side*(27+i*4),22+i],[side*(24+i*4),28+i]],'#71878a',1);
    }
    colours.forEach((c,i)=>rounded(-12+9*i,40,6,4,1,frame>137+i*9?c:'#43595d'));
    rounded(-8,-11,16,27,3,shell);
    const gap=11*(1-dock);
    for (const side of [-1,1]) {
      const x=side*(17+gap);
      line([[x,9],[x,-6],[x-side*4,-10]],'#f0c78b',4);
    }
    g.restore();
    if (frame<84) return;
    function carrier(u) {
      return [146+178*u,164-61*u-67*Math.sin(Math.PI*u)];
    }
    for(let i=0;i<3;i++) {
      const wave=[];
      for(let j=0;j<=64;j++) {
        const u=j/64;
        const [x,y]=carrier(u);
        wave.push([x,y+Math.sin(u*Math.PI)*Math.sin(u*23-clock*.38+i*2)*7]);
      }
      g.globalAlpha=progress([87,103,117][i],4)*(1-dock)*(.30+.35*Math.sin(Math.PI*travel));
      line(wave,colours[i],2);
      // Follow the energy down each open channel as the next animal takes over.
      if(frame>=[87,103,117][i] && frame<126) {
        const dot=wave[(Math.floor(clock*.85)+i*19)%wave.length];
        g.fillStyle=colours[i];g.beginPath();g.arc(dot[0],dot[1],3,0,2*Math.PI);g.fill();
      }
    }
    g.globalAlpha=1;
    const [x,y]=carrier(travel);
    harmonicLock(g,x,y+4*dock,frame,colours);
    g.save(); g.translate(x,y+4*dock);
    g.rotate(Math.sin(Math.PI*travel)*.28);
    g.scale(Math.min(1,(frame-83)/5),Math.min(1,(frame-83)/5));
    const rim=[[-21,-12],[-14,-20],[14,-20],[21,-12],[18,10],[10,17],[-10,17],[-18,10],[-21,-12]];
    line(rim,'#0a1721',9); line(rim,shell,6);
    for(const side of [-1,1]){
      line([[side*12,-18],[side*15,-10],[side*12,9]],'#c4dadd',2);
      rounded(side*22-2,-5,5,11,2,'#899ca0');
    }
    line([[-19,-4],[-15,-6],[15,-6],[19,-4]],'#e1b77b',2);
    colours.forEach((c,i)=>rounded(-10+i*8,12,5,6,1,c));
    g.restore();
    // A wingbeat launches the carrier, a roar braces it, and a sonar return
    // resolves the socket before the clamps close. Each source remains visible.
    const actors = [[x,y-29],[218,137],[301,89]];
    const starts = [87,103,117];
    for(let i=0;i<3;i++){
      const age=frame-starts[i];
      if(age<0) continue;
      const reply=Math.max(0,1-Math.abs(frame-(148+i*15))/6);
      const [ax,ay]=actors[i];
      const height=ay-7*reply;
      const pose=(age<20 || reply>0) ? Math.floor(clock/2)%4 : 0;
      g.drawImage(academy,pose*96,i*80,96,80,ax-26,height-22,52,44);
      if (age<16 || reply>0) {
        const u=reply>0 ? 1-reply : age/16;
        g.globalAlpha=1-u;
        g.beginPath();g.ellipse(ax+8,height+5,5+28*u,3+13*u,0,0,Math.PI*2);
        g.strokeStyle=colours[i];g.lineWidth=2;g.stroke();g.globalAlpha=1;
      }
    }
    if(frame>=139){
      const seals=[146,161,176].filter(start=>frame>=start).length;
      g.drawImage(academy,seals*96,240,96,80,17,17,96,80);
    }
  };
}
