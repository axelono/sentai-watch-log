// A tuning-fork key. Each tine leaves a different standing wave in the glass blade.
export function resonance(canvas) {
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
  return frame => {
    const w = canvas.width, h = canvas.height;
    g.setTransform(w/416,0,0,h/248,0,0);
    g.fillStyle='#142230'; g.fillRect(0,0,416,248);
    const progress = (start, span) => Math.max(0, Math.min(1, (frame-start)/span));
    const reveal = progress(71,16);
    const travel = progress(88,38);
    const dock = progress(126,10);
    const time = Math.min(frame,71)/12;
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
        const vibration=amp*4*Math.pow(1-x/94,2)*Math.sin(time*17+c+x/45);
        pts.push([13+x,y+vibration+(126-y)*Math.pow(x/94,3)]);
      }
      g.lineCap='round';g.lineJoin='round';
      line(pts,'#0e1620',13);line(pts,shell,9);line(pts,colours[c],2.5);
      const wave=[];
      for(let x=0;x<=193;x+=2){
        const strength=Math.min(1,Math.max(0,(attack*230-x)/25));
        wave.push([120+x,126+Math.sin(x/(12-c*2)-time*6+c)*amp*strength*(9-c)*Math.sin(Math.PI*x/194)]);
      }
      line(wave,colours[c],1.7);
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
        wave.push([x,y+Math.sin(u*Math.PI)*Math.sin(u*23-frame*.38+i*2)*7]);
      }
      g.globalAlpha=(1-dock)*(.30+.35*Math.sin(Math.PI*travel));
      line(wave,colours[i],2);
    }
    g.globalAlpha=1;
    const [x,y]=carrier(travel);
    g.save(); g.translate(x,y+4*dock);
    g.rotate(Math.sin(Math.PI*travel)*.28);
    g.scale(Math.min(1,(frame-83)/5),Math.min(1,(frame-83)/5));
    const rim=[[-21,-12],[-14,-20],[14,-20],[21,-12],[18,10],[10,17],[-10,17],[-18,10],[-21,-12]];
    line(rim,'#0a1721',9); line(rim,shell,6);
    colours.forEach((c,i)=>rounded(-10+i*8,12,5,6,1,c));
    g.restore();
  };
}
