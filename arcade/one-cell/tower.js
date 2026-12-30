// Coordinates are tile centres. Capital letters mark cameras, lower case their locks.
// The face is the nominal direction of sight in degrees, measured clockwise from east.
// A camera's service contact is always on the opposite side.
export const size = 9;
export const symbols = ['Sun', 'Diamond', 'Triangle', 'Cross', 'Blink'];
export const light = ['#ffcd56', '#48e8ff', '#ff6779', '#d8a2ff', '#b5ff81'];
export const life = ['#ff4b3e', '#ffd23f', '#35d06a', '#3f8cff', '#ff7ec0'];
const lens = (face, pattern, holes, rate, offset=0) => ({face, pattern, holes, rate, offset});
export const floors = [
  {
    title:'First pulse', tip:'Tap the gold A pad behind the eye. Avoid its light.',
    plan:[
      '#...^...#',
      '..#...#..',
      '..o.B.o..',
      '..#...#..',
      '#o##a##o#',
      '#.......#',
      '..A....o.',
      '..#...#..',
      '.o..S....'
    ],
    eyes:{A:lens(0,'0124',[1],1.25), B:lens(90,'1204',[2],1.19,1)}
  },{
    title:'Escapement', tip:'Slip past A. Its gold pad looks straight down the piston lane.',
    plan:[
      '#o.####o#',
      '...###..#',
      '#..###..^',
      '...a.=.B.',
      '#.A####..',
      '#...#o###',
      '##....o..',
      '.o.......',
      '..#..S.o.'
    ],
    eyes:{A:lens(90,'20314',[2],1.05,2), B:lens(180,'30124',[1],1.11)}
  },{
    title:'Crossed signals', tip:'Crossfire. Tap an eye to tune its scan. Time a pulse to slip between them.',
    plan:[
      '#o##o##o#',
      '#..b^c..#',
      '....#....',
      '..B...C..',
      '#..#a#..#',
      '##o#.#o##',
      '#o.....o#',
      '..#.A.#..',
      '...S.....'
    ],
    eyes:{A:lens(90,'23104',[1],1), B:lens(0,'10034',[2],.95,2), C:lens(180,'30141',[0,3],1.03)}
  },{
    title:'The blind train', tip:'Walk under the moving brass shield. Its shadow blocks the beam.',
    plan:[
      '#o.#o#..^',
      '##.#.#...',
      '#......C.',
      '#b##o####',
      '#....o..#',
      '..B.....#',
      '####a####',
      '##....A..',
      '.S.......'
    ],
    rail:[1,6,2,6.8],
    eyes:{A:lens(180,'23014',[0,2],1.05), B:lens(0,'31402',[1,3],.98,3), C:lens(180,'03124',[1,2],.94,1)}
  },{
    title:'Forked roots', tip:'Both roots unlock the wings. Finish on the side you want to climb first.',
    plan:[
      '#..c^d..#',
      '..C#.#D..',
      '...#.#...',
      '#...=...#',
      '#b#####a#',
      '#a.....b#',
      '..A...B..',
      '..#...#..',
      'o...S...o'
    ],
    eyes:{A:lens(0,'13024',[0,3],.97), B:lens(180,'31240',[1,4],.98,2),
      C:lens(90,'21430',[1,2],.9,1), D:lens(90,'42130',[0,3],1,3)}
  },{
    title:'Nerve centre', tip:'Chain the gates. A opens the path past the first flower.',
    plan:[
      '#o###^..#',
      '#.####D.#',
      '#...=...#',
      '##c######',
      '#..C..=.#',
      '##...##b#',
      '####b.B..',
      '..A.a....',
      '#..S#..o.'
    ],
    rail:[1,7,2,5.9],
    eyes:{A:lens(0,'302142',[0,2],.93), B:lens(180,'214032',[1,4],.89,2),
      C:lens(0,'423012',[1,3],.88), D:lens(90,'130421',[0,3,5],.96,4)}
  },{
    title:'The Master Eye', tip:'Both sentries open the way. Save a pulse for the Master Eye.',
    plan:[
      'o.......o',
      '.#.***.#.',
      '#.=*M*=.#',
      '.#b***a#.',
      '##a#.#b##',
      '....=....',
      '..A...B..',
      '.#..o..#.',
      '....S....'
    ],
    rail:[1,7,5,7.2],
    // The upper gate of each pair grows a flower beneath the piston.
    shelter:{A:[6,3],B:[2,3]},
    eyes:{A:lens(0,'431201',[1,4],.95,2), B:lens(180,'032142',[0,3],.93),
      M:lens(90,'2031401',[0,3,5],1.01)}
  }
];
export const totalBefore = level => floors.slice(0,level).reduce((n,f)=>n+Object.keys(f.eyes).length,0);
export const totalEyes = totalBefore(floors.length);
export const id = (x,y) => y*size+x;
export const centre = i => [i%size, Math.floor(i/size)];
export const clamp = n => Math.max(0, Math.min(n,1));
export const smooth = n => clamp(n)**2*(3-2*clamp(n));
const rad = Math.PI/180;
const turn = a => Math.atan2(Math.sin(a),Math.cos(a));
const vector = face => [Math.round(Math.cos(face*rad)),Math.round(Math.sin(face*rad))];
const beats = [-52,0,52,24,0];
const dirs = [[0,-1],[-1,0],[1,0],[0,1]];

export function scan(eye, time) {
  const n=eye.pattern.length, phase=time/eye.rate+eye.offset, step=Math.floor(phase)%n;
  const u=phase%1, code=+eye.pattern[step], prev=+eye.pattern[(step+n-1)%n];
  const start=beats[prev], end=beats[code], master=eye.name==='M';
  const angle=(eye.face+(start+(end-start)*smooth(u/.36))*(master?1.35:1))*rad;
  return {step,code,u,angle,closed:code===4, width:master ? .78 : .56, range:master?10:6.65};
}

// First intersection of a ray with the grid. Both the drawn cone and the detector
// use this walk, including the distance to the travelling overhead shield.
export function trace(eye,a,limit,solid,rail){
  const vx=Math.cos(a), vy=Math.sin(a), sx=Math.sign(vx), sy=Math.sign(vy);
  const dx=1/Math.abs(vx), dy=1/Math.abs(vy);
  let x=eye.x, y=eye.y, tx=dx/2, ty=dy/2;
  if(rail){
    const rx=rail.x-x, ry=rail.y-y, proj=rx*vx+ry*vy;
    const d=.78**2-(rx*vy-ry*vx)**2;
    if(d>0 && proj>0)limit=Math.min(limit,Math.max(0,proj-Math.sqrt(d)));
  }
  while(Math.min(tx,ty)<limit){
    const t=Math.min(tx,ty);
    if(tx<ty){x+=sx;tx+=dx;}else{y+=sy;ty+=dy;}
    if(x<0||x>=size||y<0||y>=size)return t;
    if(solid.has(id(x,y)) && !(eye.name==='M'&&Math.abs(x-eye.x)<=1&&Math.abs(y-eye.y)<=1))return t;
  }
  return limit;
}

export class Tower {
  constructor(level=0,seed=0){
    this.level=level;
    this.floor=floors[level];
    this.tiles=this.floor.plan.join('');
    this.start=this.tiles.indexOf('S');
    this.checkpoint=this.start;
    this.target=this.start;
    [this.x,this.y]=centre(this.start);
    this.eyes=Object.entries(this.floor.eyes).map(([name,data],j)=>{
      const pos=this.tiles.indexOf(name),[x,y]=centre(pos),[dx,dy]=vector(data.face);
      // Replays rewire the signal glyphs, without changing the layout of the floor.
      const shift=(seed+level+j*3)%4;
      const pattern=[...data.pattern].map(s=>s==='4'?4:(+s+shift)%4).join('');
      return {...data,pattern,pos,x,y,name,port:id(x-dx*(name==='M'?2:1),y-dy*(name==='M'?2:1)),
        cover:id(x+dx,y+dy),shelter:this.floor.shelter?.[name] && id(...this.floor.shelter[name]),ally:false};
    });
    this.focus=this.eyes[0];
    this.path=[];this.events=[];
    this.time=this.seconds=this.steps=this.alarm=this.errors=this.caught=this.cool=this.stun=0;
    this.silence=this.lure=0;
    this.started=false;this.done=false;this.puzzle=null;
    this.updateWorld();
  }
  get alive(){return this.eyes.filter(e=>e.ally).length;}
  get count(){return totalBefore(this.level)+this.alive;}
  get here(){return this.eyes.find(e=>e.port===this.target&&!e.ally);}
  get still(){const [x,y]=centre(this.target);return this.x===x&&this.y===y;}
  get blinking(){return this.time<this.silence&&this.time>=this.lure;}
  get canLink(){
    return !!(this.still&&this.here&&!this.stun&&!this.seen&&
      (this.here.name!=='M'||(this.blinking&&this.alive===2)));
  }
  get score(){
    const earned=1000*this.alive;
    const clean=this.caught===0?1000:0;
    const speed=Math.max(0,1800-Math.floor(this.seconds)*12);
    const path=Math.max(0,1600-this.steps*18);
    return Math.max(0,earned+clean+path+speed-200*this.errors-260*this.caught);
  }
  emit(type,eye){this.events.push({type,eye});}
  blocked(i){
    const t=this.tiles[i];
    if(t==='=' )return this.up(i);
    if(/[a-d]/.test(t))return !this.eyes.find(e=>e.name===t.toUpperCase()).ally;
    return '#o*ABCDM'.includes(t);
  }
  pistonPhase(i){return (this.time+i*.43)%4;}
  up(i){return i!==this.target&&this.pistonPhase(i)<1.83;}
  updateWorld(){
    this.solid=new Set();
    this.cover=new Set();
    for(let i=0;i<this.tiles.length;i++)if(this.blocked(i))this.solid.add(i);
    for(const eye of this.eyes){
      if(!eye.ally)continue;
      this.cover.add(eye.cover);
      this.cover.add(eye.port);
      if(eye.shelter!=null)this.cover.add(eye.shelter);
    }
    for(const i of this.cover)this.solid.add(i);
    if(this.floor.rail){
      const [from,to,y,period]=this.floor.rail;
      this.rail={x:from+(to-from)*(.5-.5*Math.cos(2*Math.PI*this.time/period)),y};
    }
    this.seen=false;
    for(const e of this.eyes){
      const s=scan(e,this.time);
      e.scan=s;
      if(e.ally)continue;
      if(e.name==='M'&&this.alive===2){
        // Both shutters rising releases the crown bearing. The sweep reaches the rear now.
        s.angle+=Math.max(0,this.time-Math.max(...this.eyes.filter(o=>o.ally).map(o=>o.born??0)))*.9;
      }
      if(this.time<this.silence){
        const ally=this.eyes.find(q=>q.port===this.checkpoint);
        const a=ally?Math.atan2(ally.y-e.y,ally.x-e.x):-Math.PI/2;
        const u=smooth((this.time-this.lure+.6)/.6);
        s.angle+=turn(a-s.angle)*u;
        s.closed=this.blinking;
      }
      const dx=this.x-e.x, dy=this.y-e.y, distance=Math.hypot(dx,dy);
      const dir=Math.atan2(dy,dx), delta=Math.abs(turn(dir-s.angle));
      s.exposed=!s.closed&&delta<s.width&&distance<trace(e,dir,s.range,this.solid,this.rail);
      if(s.exposed)this.seen=true;
    }
  }
  // A tap plots a physical route. The player still has to choose when to go.
  route(to){
    if(to<0||to>=size*size||!Number.isInteger(to)||this.blocked(to))return [];
    const prev=new Map([[this.target,null]]),q=[this.target];
    for(const n of q){
      if(n===to){
        const path=[];
        for(let p=n;p!==this.target;p=prev.get(p))path.unshift(p);
        return path;
      }
      const [x,y]=centre(n);
      for(const [dx,dy] of dirs){
        if(x+dx<0||x+dx>=size||y+dy<0||y+dy>=size)continue;
        const i=id(x+dx,y+dy);
        if(!prev.has(i)&&!this.blocked(i)){q.push(i);prev.set(i,n);}
      }
    }
    return [];
  }
  go(i){
    if(this.stun||this.puzzle||this.done)return;
    this.path=this.route(i);
    if(this.path.length)this.started=true;
    else if(i!==this.target)this.emit('blocked');
  }
  step(dx,dy){
    if(!this.still||this.path.length)return;
    if(this.x+dx<0||this.y+dy<0||this.x+dx>=size||this.y+dy>=size)return;
    this.go(id(this.x+dx,this.y+dy));
  }
  pulse(){
    if(!this.count||this.cool||this.stun||this.puzzle||this.done)return false;
    this.started=true;
    this.lure=this.time+.6;
    // Enough time for a crossing. Even the full network can't skip the entire last approach.
    this.silence=this.lure+1.35+this.count*.025;
    this.cool=7;
    this.emit('pulse');
    return true;
  }
  link(){
    if(!this.canLink||this.puzzle||this.done)return false;
    this.path=[];
    this.focus=this.here;
    this.puzzle={eye:this.here,answers:[],replay:0};
    this.emit('link');
    return true;
  }
  answer(code){
    const p=this.puzzle;
    if(!p||p.replay||this.done)return;
    p.answers.push(code);
    if(p.answers.length<p.eye.holes.length){this.emit('key');return;}
    this.puzzle=null;
    if(!p.answers.every((a,i)=>a===Number(p.eye.pattern[p.eye.holes[i]]))){
      this.errors++;this.repel('wrong',p.eye);return;
    }
    p.eye.ally=true;p.eye.born=this.time;
    // A converted contact is always under leaf cover. Retry only the unsolved crossing.
    this.checkpoint=p.eye.port;
    this.emit('bloom',p.eye);
    const next=this.eyes.filter(e=>!e.ally);
    // Tune the closer branch of the fork, not always the first letter.
    const distance=e=>Math.abs(e.x-this.x)+Math.abs(e.y-this.y);
    this.focus=next.sort((a,b)=>distance(a)-distance(b))[0]||p.eye;
    this.updateWorld();
    this.alarm=0;
    if(p.eye.name==='M'){this.done=true;this.emit('finish');}
  }
  repel(type,eye){
    this.emit(type,eye);this.stun=1.25;
    this.path=[];this.alarm=0;
  }
  tick(dt){
    if(this.done)return;
    if(this.started)this.seconds+=dt;
    if(this.puzzle){
      this.puzzle.replay=Math.max(0,this.puzzle.replay-dt);
      return;
    }
    // Substeps keep contact tests stable across display refresh rates.
    while(dt>1e-7&&!this.done){
      const d=Math.min(dt,1/60);dt-=d;
      this.time+=d;
      this.cool=Math.max(0,this.cool-d);
      if(this.stun){
        this.stun=Math.max(0,this.stun-d);
        if(!this.stun){
          this.target=this.checkpoint;
          [this.x,this.y]=centre(this.checkpoint);
          this.updateWorld();
        }
        continue;
      }
      if(this.still&&this.path.length){
        const next=this.path.shift();
        if(this.blocked(next)){this.path=[];this.emit('blocked');}
        else{this.target=next;this.steps++;}
      }
      const walking=!this.still;
      const [tx,ty]=centre(this.target);
      const advance=(v,target)=>v+Math.sign(target-v)*Math.min(Math.abs(target-v),d*3.85);
      this.x=advance(this.x,tx);this.y=advance(this.y,ty);
      this.updateWorld();
      if(this.target===this.start&&this.still)this.seen=false;
      const change=this.seen?d*(this.level===0?1.36:this.level<3?1.83:2.3):-d*1.29;
      this.alarm=clamp(this.alarm+change);
      if(this.alarm>=1){this.caught++;this.repel('caught');continue;}
      if(walking&&this.still&&this.here&&!this.path.length)this.focus=this.here;
      if(this.still&&this.tiles[this.target]==='^'&&this.alive===this.eyes.length){
        this.done=true;this.emit('finish');
      }
    }
  }
}
