// Sand on a driven plate walks toward the nodal lines. The last chord resolves
// into the Academy stamp; every grain is a pure function of the chosen frame.
export function soundstage(canvas,atlas){
  const g=canvas.getContext('2d');
  const palette=['#fa7964','#f5bc5e','#55d6e5'];
  const image=document.createElement('canvas');
  image.width=96;image.height=80;
  const sampler=image.getContext('2d',{willReadFrequently:true});
  const grains=[];
  for(let index=0;index<4;index++){
    sampler.clearRect(0,0,96,80);
    sampler.drawImage(atlas,index===3?288:0,80*index,96,80,0,0,96,80);
    const pixels=sampler.getImageData(0,0,96,80).data, targets=[];
    for(let y=0;y<80;y+=2)for(let x=0;x<96;x+=2){
      const p=4*(y*96+x);
      if(pixels[p+3]>180)targets.push([x-48,y-40,'rgb('+Array.from(pixels.slice(p,p+3)).join(',')+')']);
    }
    grains.push(targets);
  }
  function stroke(points,colour,width){
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=colour;g.lineWidth=width;g.stroke();
  }
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  return (shot,f,u)=>{
    g.setTransform(canvas.width/416,0,0,canvas.height/248,0,0);
    const field=g.createRadialGradient(208,116,10,208,116,229);
    field.addColorStop(0,'#244555');field.addColorStop(1,'#08151e');
    g.fillStyle=field;g.fillRect(0,0,416,248);
    const roll=shot===3;
    const part=roll?Math.min(3,Math.floor(u*4)):shot;
    const local=roll && u<1?(u*4)%1:u;
    const ink=palette[part%3];
    // Eccentrics visibly feed the plate from both ends of the bench.
    for(const side of [-1,1]){
      const x=208+side*176;
      for(let i=0;i<6;i++){
        g.beginPath();g.ellipse(x,118,9+i*3+2*Math.sin(f*.28),31+i*6,0,0,2*Math.PI);
        g.strokeStyle=i===5?ink:'#526a74';g.lineWidth=i===5?2:1;g.stroke();
      }
      const pts=[];
      for(let j=0;j<=44;j++)pts.push([x-side*j,118+8*Math.sin(j*.19-f*.34)*Math.sin(j/44*Math.PI)]);
      stroke(pts,ink,2);
    }
    // Three families of standing waves: feather, mane and fluke.
    for(let k=0;k<8;k++){
      const pts=[];
      for(let j=0;j<=160;j++){
        const a=j*Math.PI/80, r=48+2.7*k+10*Math.cos((part+2)*a+.4*Math.sin(f*.07))+4*Math.sin(5*a-f*.05);
        pts.push([208+1.40*r*Math.cos(a),116+.85*r*Math.sin(a)]);
      }
      stroke(pts,k===7?ink:'#365764',k===7?1.5:.8);
    }
    const assemble=ease((local-.13)/.53);
    for(const [i,[dx,dy,tint]] of grains[part].entries()){
      const a=i*2.39996+f*.021, rad=13+83*((i*89)%257)/256;
      const orbitX=Math.cos(a)*rad, orbitY=Math.sin(a)*rad*.68;
      const shake=Math.sin(f*.48+i)*1.5*(1-assemble);
      const x=208+(1-assemble)*orbitX+assemble*dx*2.35;
      const y=116+(1-assemble)*orbitY+assemble*dy*2.35+shake;
      g.fillStyle=tint;g.fillRect(x,y,2.2+2.0*assemble,2.2+2.0*assemble);
    }
    // Finish with a thin enamel impression across the settled grains.
    const impression=ease((local-.64)/.22);
    if(impression){
      g.globalAlpha=.55*impression;
      g.drawImage(atlas,part===3?288:0,80*part,96,80,208-48*2.35,116-40*2.35,96*2.35,80*2.35);
      g.globalAlpha=1;
    }
    const response=ease((local-.65)/.35);
    if(response>0 && response<1){
      g.globalAlpha=(1-response)*.8;
      g.beginPath();g.ellipse(208,116,73+106*response,54+62*response,0,0,Math.PI*2);
      g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.globalAlpha=1;
    }
    // The impression releases three sheets of luminous sand across the plate.
    if(response>0 && response<1){
      g.save();g.globalCompositeOperation='lighter';
      for(let j=0;j<78;j++){
        const band=j%3;
        const angle=j*2.399963+response*.25;
        const distance=54+response*(40+(j*31)%89);
        const x=208+Math.cos(angle)*distance, y=116+.70*Math.sin(angle)*distance;
        g.globalAlpha=(1-response)*Math.sin(Math.min(1,response*6)*Math.PI/2);
        stroke([[x,y],[x+Math.cos(angle)*(2+7*response),y+.7*Math.sin(angle)*(2+7*response)]],palette[band],1.6);
      }
      g.restore();
    }
    for(let i=0;i<67;i++){
      const base=Math.abs(Math.sin(i*.29+f*.14)*Math.cos(i*.09-f*.06));
      const h=3+base*(10+18*Math.sin(local*Math.PI));
      g.fillStyle=palette[Math.floor(i/23)];g.fillRect(42+i*5,221-h,3,h);
    }
  };
}
