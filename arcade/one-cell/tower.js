// Coordinates are tile centres. Capital letters mark cameras, lower case their locks.
// The face is the nominal direction of sight in degrees, measured clockwise from east.
// A camera's service contact is always on the opposite side.
export const size = 9;
export const symbols = ['Sun', 'Diamond', 'Triangle', 'Cross', 'Blink'];
export const light = ['#ffcd56', '#48e8ff', '#ff6779', '#d8a2ff', '#b5ff81'];
export const life = ['#ff4b3e', '#ffd23f', '#35d06a', '#3f8cff', '#ff7ec0'];
// A sweep is a loop. Each adjacent pair has exactly one successor, including across the seam.
// Longer programs need two samples. The second can come from a living receiver.
const lens = (face, pattern, rate, offset=0) => ({face, pattern, rate, offset});
export const floors = [
  {
    title:'First pulse', tip:'Step onto a fading mint trail marked A after the beam passes.',
    plan:[
      '#..^....#',
      '..o...#..',
      '...B.....',
      '#....#..o',
      '###a#####',
      '......o..',
      '....A...#',
      '..#....o.',
      '.S....#..'
    ],
    eyes:{A:lens(180,'0124',1.28), B:lens(90,'21014',1.18,1)}
  },{
    title:'Escapement', tip:'Catch A below the gate. Aim its flower down the piston lane.',
    plan:[
      'o.###..o#',
      '#..o#...#',
      '...###..^',
      '##.###...',
      '...a.=.B.',
      '..A.#...#',
      '#....o###',
      '...#....o',
      '.o...S...'
    ],
    eyes:{A:lens(0,'2014',1.1,2), B:lens(180,'13024',1.12)}
  },{
    title:'Crossed signals', tip:'Steal A or B first. Aim a flower across the gap to intercept its rival.',
    plan:[
      '#o..^..o#',
      '...#..#..',
      '.#..C....',
      '#......o#',
      '###a#b###',
      '.........',
      '..A...B..',
      '.........',
      '.o..S#.o.'
    ],
    eyes:{A:lens(0,'12034',1.09), B:lens(180,'03124',1.05,2), C:lens(90,'20314',1.06,2)}
  },{
    title:'The blind train', tip:'Follow the receding beam west. The brass shield cuts a moving shadow.',
    plan:[
      '#o..#...^',
      '.......C.',
      '###b##b##',
      '....B..o#',
      '#......o#',
      '##aa#####',
      '.A..#..##',
      '....#.o..',
      '#....S...'
    ],
    rail:[1,6,1,6.8],
    eyes:{A:lens(0,'2104',1.06), B:lens(180,'32104',1.03,2), C:lens(180,'013124',.98,1)}
  },{
    title:'Forked roots', tip:'Take either side. Plant toward the middle to listen across the fork.',
    plan:[
      '#..c^d..#',
      '..C#.#D..',
      '....#....',
      '#..a=b..#',
      '#a#####b#',
      '.........',
      '..A...B..',
      '..#...#..',
      'o...S...o'
    ],
    eyes:{A:lens(0,'13024',1.08), B:lens(180,'23104',1,2),
      C:lens(90,'21430',.98,1), D:lens(90,'42130',1.04,3)}
  },{
    title:'Nerve centre', tip:'Cross scans remember your last step. Slip away as the eye turns.',
    plan:[
      '#o..^...#',
      '#.###D..#',
      '#..=....#',
      '#c#c#####',
      '..C..b...',
      '#..b#..B.',
      '###a##a##',
      '....A....',
      '.S......o'
    ],
    rail:[1,7,2,5.9],
    eyes:{A:lens(180,'302142',1.02), B:lens(180,'214032',.98,2),
      C:lens(0,'423012',.97), D:lens(90,'130421',1.02,4)}
  },{
    title:'The Master Eye', tip:'Steal from the sentries and the iris. Both sentries open the way.',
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
    shelter:{A:[6,3],B:[2,3]},
    eyes:{A:lens(0,'431201',.98,2), B:lens(180,'032142',.98),
      M:lens(90,'2031401',1.01)}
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
const beats = [-45,0,45,24,0];
const dirs = [[0,-1],[-1,0],[1,0],[0,1]];

export function scan(eye, time) {
  const n=eye.pattern.length, phase=time/eye.rate+eye.offset, step=Math.floor(phase)%n;
  const u=phase%1, code=+eye.pattern[step], prev=+eye.pattern[(step+n-1)%n];
  const start=prev===3?eye.aim??beats[prev]:beats[prev],end=code===3?eye.aim??beats[code]:beats[code],master=eye.name==='M';
  const angle=(eye.face+(start+(end-start)*smooth(u/.36))*(master?1.35:1))*rad;
  return {step,beat:Math.floor(phase),code,u,angle,closed:code===4, width:master ? .78 : .56, range:master?10:6.65};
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

// The first fragment always comes from a footstep. A receiver can supply the second,
// never both. Stored fragments survive an alarm, but footprints on the floor fade.
export const samples = e => Math.min(e.need,e.stolen.length+Number(!!e.intercept));
export const decoded = e => samples(e)===e.need;
export const program = e => [...e.pattern].map((code,i)=>{
  if(decoded(e))return +code;
  const n=e.pattern.length, fragment=e.stolen[0]||e.intercept;
  if(fragment&&(fragment.step-i+n)%n<Math.ceil(n/2))return +code;
  return null;
});
const lifetime = 2.65;
export function residue(e,tile,now){
  if(e.ally||decoded(e)||!tile||tile.lit||tile.left==null)return 0;
  if(e.stolen.some(s=>s.at===tile.at||s.beat===tile.beat))return 0;
  return clamp(1-(now-tile.left)/lifetime);
}

// Only candidates, not a pre-painted path. Solidity, moving shadows and the true
// cone are sampled together. A relay must be the FIRST blocker along a ray.
function sightline(e,at){
  const [x,y]=centre(at),dx=x-e.x,dy=y-e.y;
  const distance=Math.hypot(dx,dy);
  return {at,dir:Math.atan2(dy,dx),distance,near:distance*(1-.501/Math.max(Math.abs(dx),Math.abs(dy)))};
}
function receiver(e,solid,rail){
  for(const r of e.receivers){
    if(r.near<trace(e,r.dir,e.scan.range,solid,rail))return r;
  }
  return null;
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
    this.eyes=Object.entries(this.floor.eyes).map(([name,data])=>{
      const pos=this.tiles.indexOf(name),[x,y]=centre(pos),[dx,dy]=vector(data.face);
      // Vary the patrol on a replay, keeping the physical commands and blink intact.
      let pattern=data.pattern;
      if(seed%2)pattern=[...pattern].reverse().join('');
      if(seed%4>=2)pattern=pattern.replace(/[02]/g,c=>c==='2'?'0':'2');
      const e={...data,pattern,pos,x,y,name,port:id(x-dx*(name==='M'?2:1),y-dy*(name==='M'?2:1)),
        shelter:this.floor.shelter?.[name] && id(...this.floor.shelter[name]),ally:false,
        need:pattern.length>4?2:1,stolen:[],receivers:[],lane:[],tiles:[]};
      for(let i=0;i<this.tiles.length;i++){
        if('#o*ABCDMS^'.includes(this.tiles[i]))continue;
        const cell=sightline(e,i);
        if(cell.distance>(name==='M'?10:6.65))continue;
        cell.dx=i%size-x;cell.dy=Math.floor(i/size)-y;
        e.lane.push(cell);e.tiles[i]=cell;
      }
      return e;
    });
    this.nextSweep=0;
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
    return !!(this.still&&this.here&&decoded(this.here)&&!this.stun&&!this.seen&&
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
  // In local coordinates Sun, Diamond and Triangle fire left, forward and right.
  // The new root lives on the targeted tile for the rest of the floor.
  buds(e){
    if(e.name==='M')return [id(6,4),id(4,4),id(2,4)];
    const [dx,dy]=vector(e.face);
    return [-1,0,1].map(turn=>{
      const x=e.x+dx-dy*turn,y=e.y+dy+dx*turn;
      if(x<0||x>=size||y<0||y>=size)return -1;
      const at=id(x,y);
      const tile=this.tiles[at];
      const openGate=/[a-d]/.test(tile)&&(tile===e.name.toLowerCase()||!this.blocked(at));
      if(!'.S'.includes(tile)&&!openGate)return -1;
      if(this.cover.has(at)||this.eyes.some(q=>q.port===at))return -1;
      return at;
    });
  }
  // Preview which signals could reach each flower after this lock opens.
  // A piston or train may interrupt these lanes when play resumes.
  listeners(eye,buds){
    const walls=new Set(this.solid);
    walls.add(eye.port);
    if(eye.shelter!=null)walls.add(eye.shelter);
    for(const i of walls){
      if(i!==eye.shelter&&(this.tiles[i]==='='||this.tiles[i]===eye.name.toLowerCase()))walls.delete(i);
    }
    return buds.map(at=>at<0?'':this.eyes.filter(e=>{
      if(e===eye||e.ally||e.need===1||e.intercept||decoded(e))return false;
      const r=sightline(e,at);
      return r.near<trace(e,r.dir,e.scan.range,walls);
    }).map(e=>e.name).join(''));
  }
  wireReceivers(){
    for(const e of this.eyes){
      if(e.ally)continue;
      e.receivers=[];
      for(const q of this.eyes){
        if(!q.ally)continue;
        for(const at of [q.cover,q.pos,q.shelter]){
          if(at==null)continue;
          e.receivers.push({...sightline(e,at),source:q.name});
        }
      }
      e.receivers.sort((a,b)=>a.distance-b.distance);
    }
  }
  sweep(e,s){
    const {angle,width,closed}=s,cos=Math.cos(angle),sin=Math.sin(angle),edge=Math.cos(width);
    for(const cell of e.lane){
      const lit=!closed&&!this.solid.has(cell.at)&&
        cos*cell.dx+sin*cell.dy>edge*cell.distance&&
        cell.distance<trace(e,cell.dir,s.range,this.solid,this.rail);
      if(lit){
        cell.step=s.step;cell.beat=s.beat;
      }else if(cell.lit)cell.left=this.time;
      cell.lit=lit;
    }
    if(closed||e.need===1||e.intercept)return;
    for(const r of e.receivers){
      if(Math.abs(turn(r.dir-angle))>=width||r.near>=trace(e,r.dir,s.range,this.solid,this.rail))continue;
      e.intercept={...r,step:s.step,time:this.time};
      this.emit('intercept',e);
      break;
    }
  }
  steal(){
    if(this.seen||this.alarm>=1||this.solid.has(this.target))return;
    for(const e of this.eyes){
      const tile=e.tiles[this.target];
      if((this.path.length&&!e.stolen.length)||!residue(e,tile,this.time))continue;
      e.stolen.push({at:tile.at,beat:tile.beat,step:tile.step,time:this.time});
      this.focus=e;
      this.emit('steal',e);
    }
  }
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
    const sample=this.time>=this.nextSweep;
    if(sample)this.nextSweep=this.time+.045;
    for(const e of this.eyes){
      let s=scan(e,this.time);
      if(s.code===3&&e.scan?.beat!==s.beat&&e.name!=='M'){
        // Cross turns towards the last footfall. Once committed it cannot follow a dodge.
        const bearing=Math.atan2(this.y-e.y,this.x-e.x);
        e.aim=Math.max(-64,Math.min(64,turn(bearing-e.face*rad)/rad));
        s=scan(e,this.time);
      }
      e.scan=s;
      if(e.ally)continue;
      if(e.name==='M'&&this.alive===2){
        // Both shutters rising releases the crown bearing. The sweep reaches the rear now.
        s.angle+=Math.max(0,this.time-Math.max(...this.eyes.filter(o=>o.ally).map(o=>o.born??0)))*.9;
      }
      if(this.time<this.silence){
        const ally=this.eyes.find(q=>q.port===this.checkpoint);
        const r=receiver(e,this.solid,this.rail);
        const a=r?.dir??(ally?Math.atan2(ally.y-e.y,ally.x-e.x):-Math.PI/2);
        const u=smooth((this.time-this.lure+.6)/.6);
        s.angle+=turn(a-s.angle)*u;
        s.closed=this.blinking;
      }
      if(sample&&!decoded(e))this.sweep(e,s);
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
    const eye=this.focus=this.here;
    // The player reads the two beats that ended at the trail they actually stole.
    // Each pair in the cycle has a unique next command, including the wraparound.
    const n=eye.pattern.length,step=eye.stolen[0].step;
    const pair=[(step+n-1)%n,step],next=+eye.pattern[(step+1)%n];
    const buds=this.buds(eye).map((at,code)=>code===next?-1:at);
    this.puzzle={eye,pair,next,buds,listeners:this.listeners(eye,buds),redirect:false,trace:this.level===0};
    this.emit('link');
    return true;
  }
  answer(code){
    const p=this.puzzle;
    if(!p||this.done||!Number.isInteger(code)||code<0||code>=symbols.length)return;
    if(!p.redirect){
      if(code!==p.next){
        this.puzzle=null;this.errors++;this.repel('wrong',p.eye);return;
      }
      p.redirect=true;
      this.emit('key');
      return;
    }
    if(!(p.buds[code]>=0))return;
    this.puzzle=null;
    p.eye.cover=p.buds[code];
    p.eye.command=code;
    p.eye.ally=true;p.eye.born=this.time;
    this.wireReceivers();
    // A converted contact is always under leaf cover. Retry only the unsolved crossing.
    this.checkpoint=p.eye.port;
    this.emit('bloom',p.eye);
    const next=this.eyes.filter(e=>!e.ally);
    // Follow the closest reachable branch when gates change.
    const distance=e=>this.route(e.port).length||100;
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
    if(this.puzzle)return;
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
      if(walking&&this.still){
        this.steal();
        if(this.here&&!this.path.length)this.focus=this.here;
      }
      if(this.still&&this.tiles[this.target]==='^'&&this.alive===this.eyes.length){
        this.done=true;this.emit('finish');
      }
    }
  }
}
