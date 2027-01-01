// Short switch, contact and discharge sounds. Everything is synthesized
// on the first gesture. No network requests or continuous audio loop.
let ctx,noise;
export function unlock(){
  try{
    if(!ctx){
      ctx=new AudioContext();
      noise=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
}
export function fx(name){
  if(!ctx||ctx.state!=='running')return;
  const sound=(type,Hz,end,length,gain,wait=0)=>{
    const t=ctx.currentTime+wait,g=ctx.createGain();
    let node,control;
    if(type==='noise'){
      node=ctx.createBufferSource();node.buffer=noise;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.93;
      node.connect(filter);filter.connect(g);control=filter.frequency;
    }else{
      node=ctx.createOscillator();node.type=type;node.connect(g);control=node.frequency;
    }
    control.setValueAtTime(Hz,t);control.exponentialRampToValueAtTime(end,t+length);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.007);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    g.connect(ctx.destination);node.start(t);node.stop(t+length+.01);
  };
  switch(name){
    case 'swap':sound('noise',330,3500,.14,.34);break;
    case 'turn':sound('noise',2400,680,.09,.43);sound('triangle',430,128,.085,.14);break;
    case 'start':case 'resume':sound('sawtooth',62,220,.46,.068);sound('noise',140,4100,.4,.19);break;
    case 'enter':sound('sine',685,320,.14,.049);sound('noise',4800,330,.095,.06);break;
    case 'boost':sound('sawtooth',93,610,.28,.065);break;
    case 'cap':case 'bulb':case 'dock':sound('sine',940,1330,.38,.083);break;
    case 'freeze':sound('noise',7200,125,.48,.34);sound('triangle',1700,77,.67,.089);break;
    case 'fault':sound('noise',7900,280,.44,.64);sound('sawtooth',98,26,.76,.114);break;
    case 'won':sound('noise',2600,325,.41,.28);sound('sine',148,593,.81,.112);break;
    case 'storm':for(let i=0;i<6;i++)sound('noise',270+i*610,90,.48,.43,i*.12);break;
    default:sound('triangle',330,99,.09,.122);
  }
}
