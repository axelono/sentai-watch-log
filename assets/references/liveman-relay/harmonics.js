// Three traces meet at the rim; the lock converts their travelling wave into
// an expanding rosette. The centre stays open around the head frame.
export function harmonicLock(g,x,y,frame,palette){
  if(frame<117 || frame>=145) return;
  const release=Math.max(0,Math.min(1,(frame-126)/18));
  const charge=Math.min(1,(frame-117)/9);
  g.save();
  g.translate(x,y);g.globalCompositeOperation='lighter';
  for(let band=0;band<3;band++){
    const offset=band*2*Math.PI/3;
    const radius=release ? 22+release*(64+band*8) : 22+54*(1-charge)**2;
    const amplitude=release ? 4+16*Math.sin(release*Math.PI) : 9*(1-charge);
    g.globalAlpha=charge*(1-release)**1.2;
    g.strokeStyle=palette[band];g.shadowColor=palette[band];g.shadowBlur=7;
    g.beginPath();
    for(let j=0;j<=144;j++){
      const angle=j*Math.PI/72;
      const r=radius+amplitude*Math.sin(3*angle+offset+release*5);
      const px=Math.cos(angle)*r,py=Math.sin(angle)*r*.78;
      if(j===0) g.moveTo(px,py);else g.lineTo(px,py);
    }
    g.lineWidth=2.3;g.stroke();g.shadowBlur=0;
    for(let j=0;j<6;j++){
      const angle=offset+j*.31-1+release*.30;
      const r=radius+7+release*(12+j*2);
      const tail=r-3-10*Math.sin(release*Math.PI);
      g.beginPath();g.moveTo(Math.cos(angle)*tail,Math.sin(angle)*tail*.78);
      g.lineTo(Math.cos(angle)*r,Math.sin(angle)*r*.78);
      g.lineWidth=1.8;g.stroke();
    }
  }
  g.restore();
}
