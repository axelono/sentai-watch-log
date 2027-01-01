// The window owns the attack until launch. Deleting the window deletes
// its pending work. A minimized process sleeps on the same clock as its host.
export const names={cd:'CD Player',mines:'Mines',disk:'Defrag',cards:'Solitaire'};
export const causes={cd:'Ejected disc',mine:'Mine detonation',sector:'Bad sector',card:'Solitaire cascade'};
const sequences=[
  ['cd','mines','cd'],
  ['disk','mines','cd','disk','mines'],
  ['cards','cd','disk','mines','cards','disk'],
  // Alternate a double with a single. Each double introduces two
  // different programs, neither of which repeats on the next beat.
  [['disk','cards'],'cd',['mines','disk'],'cards',['cd','mines'],'disk',['cards','cd'],'mines']
];
const {cos,sin,max,min,round,hypot}=Math;
const cap=(n,a,b)=>max(a,min(b,n));

export function takeover(b){
  const index=b.sequence++,phase=b.phase;
  const row=sequences[min(phase-1,sequences.length-1)];
  const wave=row[index%row.length];
  const interval=phase===1?8.6:phase===2?6:phase===3?5:max(3,4.3-(phase-4)*.32);
  b.next.program=b.time+interval;
  const hijack=(app,delay)=>{
    if(b.windows.some(w=>w.job?.app===app))return;
    const distance=w=>hypot(w.x-b.player.x,w.y-b.player.y);
    const host=b.windows.filter(w=>!w.sleep&&!w.job).sort((a,z)=>distance(z)-distance(a))[0];
    if(!host)return;
    const duration=1.8+delay;
    host.job={app,left:duration,duration};
    if(app==='disk'){
      // Store the gap as a fraction so it follows a rotating phone.
      const vertical=b.h>b.w;
      const pos=vertical?b.player.x/b.w:b.player.y/b.h;
      host.job.gap=cap(pos+(pos<.5 ? .18 : -.18),.18,.82);
      host.job.reverse=vertical?b.player.y<b.h/2:b.player.x<b.w/2;
    }
    b.events.push({kind:'hijack',x:host.x,y:host.y,app});
  };
  if(Array.isArray(wave))wave.forEach((app,i)=>hijack(app,.88*i));
  else hijack(wave,0);
}

// The preview and collision field must always agree about the open lane.
export function sectorLayout(b,job){
  const vertical=b.h>b.w;
  const span=vertical?b.w:b.h,length=vertical?b.h:b.w;
  const count=round(span/19),pitch=span/count,center=round(job.gap*count);
  const inset=job.reverse?length-10:10;
  return {vertical,inset,pitch,count,center};
}
function launch(b,w){
  const {app}=w.job;
  const p=b.player;
  const d=min(6,b.phase-1);
  const push=(type,x,y,vx,vy,r,props)=>b.pixels.push({type,x,y,vx,vy,r,age:0,...props});
  if(app==='cd'){
    const aim=Math.atan2(p.y-w.y,p.x-w.x),speed=191+d*10;
    const n=d<2?1:2;
    for(let i=-n;i<=n;i++){
      const a=aim+i*.54;
      push('cd',w.x,w.y,cos(a)*speed,sin(a)*speed,13,{source:w.id,bounces:2});
    }
  }else if(app==='mines'){
    // Stitch the player's last position to a line of delayed blasts. The
    // nearest flag goes first. A moving window can sweep the whole row.
    const vertical=Math.abs(p.y-w.y)>Math.abs(p.x-w.x);
    const n=d<2?3:5;
    const axis=vertical?p.x:p.y;
    const centre=cap(axis,36*(n-1)+24,(vertical?b.w:b.h)-36*(n-1)-24);
    const positions=Array.from({length:n},(_,i)=>centre+72*(i-(n-1)/2));
    positions.sort((x,y)=>Math.abs(x-axis)-Math.abs(y-axis));
    positions.forEach((v,i)=>push('mine',vertical?v:p.x,vertical?p.y:v,0,0,12,{fuse:1.15+i*.28}));
  }else if(app==='disk'){
    const {vertical,inset,pitch,count,center}=sectorLayout(b,w.job);
    const speed=(204+9*d)*(w.job.reverse?-1:1);
    for(let i=0;i<count;i++){
      if(i>=center-2&&i<center+2)continue;
      const v=(i+.5)*pitch;
      push('sector',vertical?v:inset,vertical?inset:v,vertical?0:speed,vertical?speed:0,9,{index:i});
    }
  }else{
    // Deal four suits along different arcs. Gravity brings even a high
    // deal back down into the playing field.
    const side=p.x<w.x?-1:1;
    for(let i=0;i<4;i++){
      const vx=side*(108+37*i+4*d);
      const vy=-Math.sqrt(2*460*max(20,w.y-42))*(.95-i*.18);
      push('card',w.x,w.y,vx,vy,12,{source:w.id,suit:i,bounces:3});
    }
  }
  b.emit('launch',w);
  w.job=null;
}

export function runPrograms(b,dt){
  for(const w of b.windows){
    if(w.sleep||!w.job)continue;
    w.job.left-=dt;
    if(w.job.left<=0)launch(b,w);
  }
}

// Return false after the last bounce. Old trails never cause collisions.
export function advanceProgram(b,s,dt){
  s.age+=dt;
  if(s.type==='card')s.vy+=460*dt;
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.type!=='cd'&&s.type!=='card')return true;
  const r=s.r;
  const left=s.x<r&&s.vx<0,right=s.x>b.w-r&&s.vx>0;
  const top=s.y<r&&s.vy<0,bottom=s.y>b.h-r&&s.vy>0;
  if(left||right){s.vx=-s.vx;s.x=cap(s.x,r,b.w-r);}
  if(top||bottom){
    s.vy=-s.vy*(s.type==='card'&&bottom ? .82 : 1);
    s.y=cap(s.y,r,b.h-r);
  }
  if(left||right||top||bottom){
    s.bouncedAt=s.age;
    b.emit('bounce',s);
    s.bounces--;
  }
  return s.bounces>=0&&s.age<6;
}
