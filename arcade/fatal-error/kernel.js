import {advanceProgram,causes,runPrograms,takeover} from './programs.js';

// All contacts and timers use the same clock, including during slow frames.
// No wall clock or DOM here. The browser, tests and touch controls use one arena.
const {sin,cos,PI,hypot,atan2,min,max,floor}=Math;
export const clamp=(x,a,b)=>min(b,max(a,x));
export const cooldown={min:1.2,close:4,paint:12,bin:18};
export const phaseLength=30;
export const rate=120,step=1/rate;
const tau=2*PI, body=12,edgeInset=21,hit=6;
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const near=(a,b,r)=>Math.abs(a.x-b.x)<b.w/2+r && Math.abs(a.y-b.y)<b.h/2+r;
export const inside=(p,w,r=0)=>!w.sleep&&near(p,w,r);
export const display=t=>[floor(t/60),floor(t%60)].map(v=>(''+v).padStart(2,'0')).join(':')+'.'+floor(t*10)%10;
const icons=['pc','paint','disk','cd','net','folder'];
const fireInterval=d=>max(.82,1.85-.17*d);

export class Desktop {
  constructor(w=720,h=570,seed=1){
    this.w=w;this.h=h;this.seed=seed;
    this.ticks=0;this.time=0;this.balance=0;
    this.hp=3;this.immune=0;
    this.player={x:w*.5,y:h*.78,face:1,moving:false};
    this.boss={x:w/2,y:74};this.orbit=0;
    this.windows=[];this.serial=0;
    this.pixels=[];this.ink=[];this.icons=icons.map(type=>({type}));
    this.layout();
    this.next={shot:1.55,error:4.8,icon:5.55,cursor:9,program:5.4};
    this.sequence=0;this.volley=0;this.echo=null;this.fork=0;this.lastIcon=-1;
    this.ready={close:0,min:0,paint:0,bin:0};
    this.events=[];this.cursor=null;
    this.spawn(w*.245,h*.5,1);
    this.spawn(w*.755,h*.46,-1);
  }
  get phase(){return 1+floor(this.ticks/(phaseLength/step));}
  get dead(){return this.hp===0;}
  get painting(){return this.cool('paint')>cooldown.paint-3;}
  get vacuum(){return this.cool('bin')>cooldown.bin-1.65;}
  cool(key){return max(0,this.ready[key]-this.time);}
  emit(kind,p=this.player){this.events.push({kind,x:p.x,y:p.y});}
  random(){
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  layout(){
    const {w,h}=this;
    this.bin={x:w-41,y:h-43};
    this.icons.forEach((i,j)=>{
      i.x=j%2?w-41:41;
      i.y=h*(.18+.27*floor(j/2));
    });
  }
  // A rotation can change aspect ratio in the middle of a cursor attack.
  resize(w,h){
    const sx=w/this.w,sy=h/this.h;
    const scale=p=>{p.x*=sx;p.y*=sy;};
    for(const p of [this.player,this.boss,...this.pixels,...this.ink,...this.windows])scale(p);
    if(this.echo)scale(this.echo);
    if(this.cursor){
      scale(this.cursor);scale(this.cursor.target);scale(this.cursor.from);
    }
    this.w=w;this.h=h;this.layout();this.limit(this.player);
    for(const win of this.windows){
      win.w=min(this.w*.264,163);win.h=min(82,this.h*.145);
      win.x=clamp(win.x,win.w/2+5,w-win.w/2-5);
      win.y=clamp(win.y,125+win.h/2,h-win.h/2-8);
      if(!win.sleep&&(near(this.player,win,body)||this.overlaps(win)))win.sleep=1;
    }
  }
  overlaps(w){
    return this.windows.some(o=>o!==w&&!o.sleep&&Math.abs(o.x-w.x)<w.w+4&&Math.abs(o.y-w.y)<w.h+4);
  }
  spawn(x,y,dir,delay=0){
    const win={x,y,dir,id:++this.serial,w:min(this.w*.264,163),h:min(82,this.h*.145),
      speed:24+this.random()*14,sleep:delay,born:this.time};
    this.windows.push(win);
    return win;
  }
  multiply(){
    const d=this.phase-1;
    const limit=min(8,3+d);
    // New copies fan out from an existing error. Their outlines always
    // precede the collision, and never deploy over the avatar.
    const parent=this.windows.find(w=>!w.sleep);
    const count=d>0?2:1;
    for(let i=0;i<count && this.windows.length<limit;i++){
      const dir=this.fork++%2?1:-1;
      const x=clamp(parent?parent.x+dir*67:this.player.x,.2*this.w,.8*this.w);
      const y=clamp(this.player.y+dir*90,169,this.h-62);
      const win=this.spawn(x,y,-dir,1.15+.28*i);
      this.emit('fork',win);
    }
    this.next.error=this.time+max(3.6,7.3-.59*d);
  }
  nearest(){
    let best=null;
    for(const w of this.windows){
      if(!w.sleep&&(!best||distance(w,this.player)<distance(best,this.player)))best=w;
    }
    return best;
  }
  action(key,win=this.nearest()){
    if(this.dead||!Object.hasOwn(this.ready,key)||this.cool(key)>0)return false;
    if(key==='close'||key==='min'){
      if(!win||win.sleep||!this.windows.includes(win))return false;
      if(key==='close')this.windows.splice(this.windows.indexOf(win),1);
      else{
        win.sleep=5;
        // Leave enough warning to react after the title bar comes back.
        if(win.job)win.job.left=max(win.job.left,1);
      }
    }else if(key==='bin'){
      if(this.cursor?.mode==='drag')this.escape();
    }else this.brush=null;
    this.ready[key]=this.time+cooldown[key];
    this.emit(key,key==='paint'?this.player:key==='bin'?this.bin:win);
    return true;
  }
  damage(reason){
    if(this.dead||this.immune)return;
    this.hp--;this.immune=1.8;this.cause=reason;
    this.emit('hit');
  }
  limit(p){
    p.x=clamp(p.x,edgeInset,this.w-edgeInset);
    p.y=clamp(p.y,edgeInset,this.h-edgeInset);
  }
  move(ux,uy){
    const p=this.player;
    const speed=step*246/max(1,hypot(ux,uy));
    if(ux)p.face=Math.sign(ux);
    const x=p.x,y=p.y;
    // Sliding along a window edge should never swallow the other axis.
    for(const axis of ['x','y']){
      const prev=p[axis];
      p[axis]+=(axis==='x'?ux:uy)*speed;this.limit(p);
      if(this.windows.some(w=>inside(p,w,body)))p[axis]=prev;
    }
    p.moving=p.x!==x||p.y!==y;
  }
  slide(){
    const d=this.phase-1,p=this.player;
    for(const w of this.windows){
      if(w.sleep){
        w.sleep=max(0,w.sleep-step);
        if(!w.sleep){
          if(near(p,w,body)||this.overlaps(w)){
            // Reroute a blocked restore instead of materializing on the player.
            w.x=this.w*(.18+.64*this.random());w.y=169+(this.h-228)*this.random();w.sleep=1;
          }else this.emit('restore',w);
        }
        continue;
      }
      const old=w.x;
      w.x+=step*w.dir*(w.speed+min(30,5*d));
      const edge=w.w/2+5;
      if(w.x<edge||w.x>this.w-edge||this.windows.some(o=>o!==w&&!o.sleep&&
          Math.abs(o.x-w.x)<(o.w+w.w)/2+4&&Math.abs(o.y-w.y)<w.h+4&&
          Math.abs(o.x-w.x)<Math.abs(o.x-old))){
        w.x=old;w.dir*=-1;continue;
      }
      // A title bar pushes until the next solid surface, then bounces.
      if(near(p,w,body)){
        const dest={x:w.x+w.dir*(w.w/2+body+.01),y:p.y};
        if(dest.x<edgeInset||dest.x>this.w-edgeInset||this.windows.some(o=>o!==w&&inside(dest,o,body))){
          w.x=old;w.dir*=-1;
        }else p.x=dest.x;
      }
    }
  }
  shoot(origin,angle,speed,type){
    this.pixels.push({x:origin.x,y:origin.y,vx:cos(angle)*speed,vy:sin(angle)*speed,type});
  }
  volleyFire(){
    const d=this.phase-1,b=this.boss;
    const aim=atan2(this.player.y-b.y,this.player.x-b.x);
    const speed=137+min(100,d*15),wide=this.volley%3===2;
    const side=wide?6+min(6,d):2+min(4,d);
    for(let j=-side;j<=side;j++){
      const a=wide?PI/2+j*1.46/side:aim+j*(.24-min(6,d)*.014);
      this.shoot(b,a,wide?speed*.84:speed,wide?'gold':'pink');
    }
    if(d>=2&&this.volley%2===1){
      for(let j=-3;j<=3;j++)this.shoot(b,aim+(j+.5)*.34,speed*.66,'pink');
    }
    // In phase two the Glitch copies the broad fan with its gaps shifted.
    // Later, aimed bursts leave a second, delayed row as well.
    if(d>0&&(wide||d>=3)){
      this.echo={x:b.x,y:b.y,at:this.time+.38,aim,wide,side,speed};
    }
    this.volley++;this.emit('shot',b);
    this.next.shot=this.time+fireInterval(d);
  }
  copy(){
    const e=this.echo;
    for(let j=-e.side;j<e.side;j++){
      const a=e.wide?PI/2+(j+.5)*1.46/e.side:e.aim+(j+.5)*.21;
      this.shoot(e,a,e.speed*.86,'pink');
    }
    this.emit('shot',e);this.echo=null;
  }
  corrupt(){
    const d=this.phase-1;
    const choices=this.icons.filter((i,j)=>j!==this.lastIcon&&!i.fuse);
    choices.sort((a,b)=>distance(a,this.player)-distance(b,this.player));
    const target=choices[this.fork%3===0?1:0];
    if(target){
      target.fuse=1.32;
      if(d>=2){
        const opposite=choices.find(i=>i.x!==target.x);
        if(opposite)opposite.fuse=1.7;
      }
      this.lastIcon=this.icons.indexOf(target);
      this.emit('infect',target);
    }
    this.next.icon=this.time+max(1.48,5.8-.72*d);
  }
  explode(i){
    // A shortcut completely buried under a dialog can't ambush the player.
    if(this.windows.some(w=>inside(i,w,0))){this.emit('block',i);return;}
    const d=this.phase-1,n=12+min(16,d*2);
    for(let j=0;j<n;j++)this.shoot(i,tau*j/n+this.time*.45,121+min(92,14*d),'gold');
    i.broken=1.25;this.emit('explode',i);
    if(distance(i,this.player)<40&&!this.vacuum&&!this.windows.some(w=>inside({x:(i.x+this.player.x)/2,y:(i.y+this.player.y)/2},w)))this.damage('Corrupted shortcut');
  }
  pointer(){
    this.cursor={...this.boss,from:{...this.boss},target:{...this.player},mode:'track',age:0};
    this.emit('lock');
  }
  escape(){
    this.emit('free');
    this.cursor=null;
  }
  drag(ux,uy){
    const c=this.cursor,p=this.player;
    c.age+=step;
    if(c.mode==='track'){
      if(c.age<.94)c.target={...p};
      c.x=c.target.x+(c.target.x>this.w/2?-1:1)*65;
      c.y=c.target.y+(c.target.y>this.h/2?-1:1)*75;
      if(c.age>=1.48){c.mode='dive';c.age=0;c.from={x:c.x,y:c.y};}
    }else if(c.mode==='dive'){
      const u=min(1,(c.age/.21)**2);
      c.x=c.from.x+(c.target.x-c.from.x)*u;
      c.y=c.from.y+(c.target.y-c.from.y)*u;
      if(u===1){
        if(distance(c,p)>32||this.immune||this.vacuum){this.escape();return;}
        c.mode='drag';c.age=0;c.from={x:p.x,y:p.y};c.resist=0;
        this.emit('grab');
      }
    }else{
      const dx=this.bin.x-p.x,dy=this.bin.y-p.y;
      const escape=-(ux*dx+uy*dy)/max(1,hypot(dx,dy))/max(1,hypot(ux,uy));
      c.resist=max(0,c.resist+step*(escape>.42?1:-.32));
      if(c.resist>=.46){this.escape();return;}
      // Release on hitting cover, so a saved window can stop a deletion.
      const u=min(1,(c.age/1.65)**1.6);
      const dest={x:c.from.x+(this.bin.x-c.from.x)*u,y:c.from.y+(this.bin.y-c.from.y)*u};
      if(this.windows.some(w=>inside(dest,w,body))){this.escape();return;}
      c.x=p.x=dest.x;c.y=p.y=dest.y;
      if(u===1){this.damage('Dragged to Recycle Bin');this.cursor=null;}
    }
  }
  advancePixels(){
    const p=this.player;
    if(this.painting&&(!this.brush||distance(this.brush,p)>5)){
      this.brush={x:p.x,y:p.y,life:5,order:this.ink.length};
      this.ink.push(this.brush);
    }
    for(const b of this.ink)b.life-=step;
    while(this.ink.length&&this.ink[0].life<=0)this.ink.shift();
    const bursts=[];
    this.pixels=this.pixels.filter(s=>{
      if(this.vacuum||s.recycled){
        s.recycled=true;
        const k=step*6;
        s.x+=(this.bin.x-s.x)*k;s.y+=(this.bin.y-s.y)*k;
        return distance(s,this.bin)>8;
      }
      if(s.r){
        if(!advanceProgram(this,s,step))return false;
      }else{s.x+=s.vx*step;s.y+=s.vy*step;}
      if(s.x<-10||s.x>this.w+10||s.y<-10||s.y>this.h+10)return false;
      const r=s.r||5;
      // Discs and cards can leave their own program, but the very same
      // window will catch them if they bounce back.
      if(s.source&&!this.windows.some(w=>w.id===s.source&&inside(s,w,r)))s.source=null;
      if(this.windows.some(w=>w.id!==s.source&&inside(s,w,r-1))||
         this.ink.some(i=>Math.abs(i.x-s.x)<r+6&&Math.abs(i.y-s.y)<r+6)){
        this.emit('block',s);return false;
      }
      if(s.type==='mine'){
        if(s.age<s.fuse)return true;
        bursts.push(s);this.emit('explode',s);
        if(distance(s,p)<29)this.damage(causes.mine);
        return false;
      }
      if(distance(s,p)<=hit+r){
        this.damage(causes[s.type]??(s.type==='gold'?'Pixel burst':'Virus volley'));return false;
      }
      return true;
    });
    for(const mine of bursts){
      for(let j=0;j<4;j++)this.shoot(mine,j*PI/2,167,'gold');
    }
  }
  tick(x,y){
    this.time=++this.ticks*step;
    const t=this.time,d=this.phase-1;
    if(this.ticks%(phaseLength/step)===0){
      this.emit('phase',this.boss);
      this.sequence=0;this.next.program=t+.85;
      this.next.error=min(t+.6,this.next.error);
    }
    this.orbit+=step*(.73+min(.24,d*.035));
    this.boss.x=this.w*(.5+.324*sin(this.orbit));
    this.boss.y=69+sin(2*t)*11;
    if(t>=this.next.error)this.multiply();
    if(t>=this.next.shot)this.volleyFire();
    if(this.echo&&t>=this.echo.at)this.copy();
    if(t>=this.next.icon)this.corrupt();
    if(t>=this.next.cursor&&!this.cursor){
      this.pointer();this.next.cursor=t+max(5.3,10-d*.95);
    }
    this.slide();
    if(t>=this.next.program)takeover(this);
    runPrograms(this,step);
    if(this.cursor?.mode!=='drag')this.move(x,y);
    if(this.cursor)this.drag(x,y);
    if(distance(this.player,this.boss)<41)this.damage('Contact with the Glitch');
    for(const i of this.icons){
      if(i.broken)i.broken=max(0,i.broken-step);
      if(i.fuse){
        i.fuse=max(0,i.fuse-step);
        if(!i.fuse)this.explode(i);
      }
    }
    this.advancePixels();
    this.immune=max(0,this.immune-step);
  }
  advance(seconds,x=0,y=0){
    this.balance+=seconds;
    while(!this.dead&&this.balance+1e-9>=step){
      this.tick(x,y);this.balance-=step;
    }
  }
}
