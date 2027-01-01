// Coordinates are tile centres. Capital letters mark cameras, lower case their locks.
// The face is the nominal direction of sight in degrees, measured clockwise from east.
// A camera's service contact is always on the opposite side.
export const size = 9;
export const symbols = ['Sun', 'Diamond', 'Triangle', 'Cross', 'Blink'];
export const light = ['#ffcd56', '#48e8ff', '#ff6779', '#d8a2ff', '#b5ff81'];
export const life = ['#ff4b3e', '#ffd23f', '#35d06a', '#3f8cff', '#ff7ec0'];
// A sweep is a loop. Each adjacent pair has exactly one successor, including across the seam.
// Two-dot eyes need a second sample from a fresh trail or a living receiver.
// Each row is one complete revolution of the floor shaft. The same index
// selects the eye commands and the bits in every piston and root window.
const lens = (face, pattern, need=2) => ({face, pattern, need});
export const floors = [
  {
    title:'First pulse', tip:'Step onto a fading mint trail marked A after the beam passes.',
    plan:[
      '#..^....#',
      '..o...#..',
      '...B.....',
      '#....#..o',
      '###aa####',
      '......o..',
      '....A...#',
      '..#....o.',
      '.S....#..'
    ],
    rate:1.45, eyes:{A:lens(180,'0124',1),B:lens(90,'2104',1)}
  },{
    title:'Escapement', tip:'Catch A’s trail. Cross the piston or take the upper path around it.',
    plan:[
      'o.###..o#',
      '#..o#...#',
      '...###..^',
      '##.#.....',
      '...a.=.B.',
      '..A.#...#',
      '#....o###',
      '...#....o',
      '.o...S...'
    ],
    rate:1.34, shutters:['00110'],
    eyes:{A:lens(0,'20134',1),B:lens(180,'13024')}
  },{
    title:'Crossed signals', tip:'Take either side. Hold opens the piston early. Lure turns the other eye.',
    plan:[
      '#o..^..o#',
      '...#..#..',
      '.#..C....',
      '#......o#',
      '###a#b###',
      '......=..',
      '..A...B..',
      '.........',
      '.o..S#.o.'
    ],
    rate:1.28, shutters:['01100'],
    eyes:{A:lens(0,'12034'),B:lens(180,'03124'),C:lens(90,'20314')}
  },{
    title:'The blind train', tip:'Follow the beam west. Time B’s gate with the shield and piston.',
    plan:[
      '#o..#...^',
      '......=C.',
      '###b##b##',
      '....B..o#',
      '#......o#',
      '##aa#####',
      '.A..#..##',
      '....#.o..',
      '#....S...'
    ],
    rail:[1,6,1],
    rate:1.22, shutters:['001100'],
    eyes:{A:lens(0,'210314',1),B:lens(180,'321024'),C:lens(180,'013124')}
  },{
    title:'Forked roots', tip:'Take either side. C opens a shortcut beside D.',
    plan:[
      '#..c^d..#',
      '..C#.#D..',
      '....#..c.',
      '#..a=b..#',
      '#a#####b#',
      '.........',
      '..A...B..',
      '..#...#..',
      'o...S...o'
    ],
    rate:1.2, shutters:['011001'],
    eyes:{A:lens(0,'130214'),B:lens(180,'231042'),C:lens(90,'214301'),D:lens(90,'421302')}
  },{
    title:'Nerve centre', tip:'Hold can open both pistons. Otherwise wait between them.',
    plan:[
      '#o..^...#',
      '#.###D..#',
      '#..=.=..#',
      '#c#c#####',
      '..C..b...',
      '#..b#..B.',
      '###a##a##',
      '....A....',
      '.S......o'
    ],
    rail:[1,7,2],
    rate:1.16, shutters:['100110','011001'],
    eyes:{A:lens(180,'302142'),B:lens(180,'214032'),C:lens(0,'423012'),D:lens(90,'130421')}
  },{
    title:'The Master Eye', tip:'Secure both roots. Check the two paths to M in Plan.',
    plan:[
      'o..=.=..o',
      '.#.***.#.',
      '#.=*M*=.#',
      '.#a***b#.',
      '##a#.#b##',
      '....=....',
      '..A...B..',
      '.#..o..#.',
      '....S....'
    ],
    rail:[1,7,5],
    rate:1.26, shutters:['0001110','1110000','0111000','0000111','1100110'],
    roots:{A:[2,3,'0110000'], B:[6,3,'0000110']},
    eyes:{A:lens(0,'4312013'),B:lens(180,'0321420'),M:lens(90,'2031401')}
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
const beats = [-45,0,45,76,0];
const dirs = [[0,-1],[-1,0],[1,0],[0,1]];

// Scans turn across the first third of a beat, then settle. Cross always
// reaches the same flank, even if the player retraces a different route.
export function scan(eye,time){
  const n=eye.pattern.length, phase=time/eye.rate, beat=Math.floor(phase);
  const step=beat%n, u=phase-beat, code=+eye.pattern[step], prev=+eye.pattern[(step+n-1)%n];
  const master=eye.name==='M', width=master ? .78:.56;
  const angle=(eye.face+(beats[prev]+(beats[code]-beats[prev])*smooth(u/.36))*(master?1.35:1))*rad;
  return {step,beat,code,u,angle,closed:code===4,width,range:master?10:6.65};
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
// never both. An alarm burns loose fragments. Converted allies stay wired.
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
// Replays shift every row together, preserving all relative timing.
const shift=(row,offset)=>row.slice(offset)+row.slice(0,offset);

export class Tower {
  constructor(level=0,seed=0){
    this.level=level;
    this.floor=floors[level];
    this.tiles=this.floor.plan.join('');
    this.start=this.tiles.indexOf('S');
    this.checkpoint=this.start;
    this.target=this.start;
    [this.x,this.y]=centre(this.start);
    this.period=this.floor.eyes.A.pattern.length;
    this.rate=this.floor.rate;
    this.offset=seed%this.period;
    this.shutters=new Map();
    for(const [i,ch] of [...this.tiles].entries())if(ch==='='){
      this.shutters.set(i,shift(this.floor.shutters[this.shutters.size],this.offset));
    }
    this.eyes=Object.entries(this.floor.eyes).map(([name,data])=>{
      const pos=this.tiles.indexOf(name),[x,y]=centre(pos),[dx,dy]=vector(data.face);
      const pattern=shift(data.pattern,this.offset),root=this.floor.roots?.[name];
      const gates=[...this.tiles].flatMap((c,i)=>c===name.toLowerCase()?[i]:[]);
      const e={...data,pattern,pos,x,y,name,rate:this.rate,port:id(x-dx*(name==='M'?2:1),y-dy*(name==='M'?2:1)),
        root:root&&id(...root),window:root&&shift(root[2],this.offset),anchored:false,
        gates,ally:false,slot:-1,action:'',stolen:[],receivers:[],lane:[],tiles:[]};
      for(let i=0;i<this.tiles.length;i++){
        if('#o*ABCDMS^'.includes(this.tiles[i]))continue;
        const cell=sightline(e,i);
        if(cell.distance>(name==='M'?10:6.65))continue;
        cell.dx=i%size-x;cell.dy=Math.floor(i/size)-y;
        e.lane.push(cell);e.tiles[i]=cell;
      }
      return e;
    });
    this.nextSweep=0;this.subframe=0;
    this.focus=this.eyes[0];
    this.path=[];this.events=[];
    this.time=this.seconds=this.steps=this.alarm=this.errors=this.caught=this.stun=0;
    this.started=false;this.done=false;this.puzzle=null;
    this.updateWorld();
  }
  get alive(){return this.eyes.filter(e=>e.ally).length;}
  get count(){return totalBefore(this.level)+this.alive;}
  get here(){return this.eyes.find(e=>e.port===this.target&&!e.ally);}
  get still(){const [x,y]=centre(this.target);return this.x===x&&this.y===y;}
  get beat(){return Math.floor(this.time/this.rate)%this.period;}
  get fraction(){return (this.time/this.rate)%1;}
  get roots(){return this.eyes.filter(e=>e.root!=null&&e.anchored).length;}
  get takeover(){return !!this.floor.roots&&this.alive===2;}
  get firingRoot(){return this.eyes.find(e=>e.anchored&&this.fires(e));}
  get blinking(){return this.takeover&&this.roots===2&&!!this.firingRoot;}
  fires(e,step=this.beat){return e.ally&&e.slot===step;}
  active(e,step=this.beat){
    return this.fires(e,step)||(e.action==='hold'&&this.fires(e,(step+this.period-1)%this.period));
  }
  actions(e){
    if(e.root!=null)return ['anchor'];
    if(!this.level)return ['bloom'];
    const list=['bloom'];
    if(e.gates.length)list.push('hold');
    if(this.level>=2)list.push('lure');
    return list;
  }
  gateOpen(e,step=this.beat){
    if(this.alive===this.eyes.length)return true;
    if(e.root!=null)return e.anchored||(this.takeover&&this.fires(e,step)&&e.window[step]==='1');
    return this.active(e,step);
  }
  pistonOpen(i,step=this.beat){
    if(this.floor.roots&&Math.floor(i/size)===2&&this.roots<2)return false;
    return this.shutters.get(i)[step]==='1'||this.eyes.some(e=>e.action==='hold'&&this.active(e,step));
  }
  get canLink(){
    return !!(this.still&&this.here&&decoded(this.here)&&!this.stun&&!this.seen&&!this.alarm&&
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
    // Teeth wait for a cell already in transit. A closed gate cannot be
    // entered from either side, but never crushes or traps its occupant.
    const t=this.tiles[i];
    if(t==='=')return i!==this.target&&!this.pistonOpen(i);
    if(/[a-d]/.test(t))return i!==this.target&&!this.gateOpen(this.eyes.find(e=>e.name===t.toUpperCase()));
    return '#o*ABCDM'.includes(t);
  }
  // Each gate is also a place to grow a flower. Put a second petal on
  // the incoming side when there is room for one in the patrol lane.
  garden(e){
    const buds=new Set(e.gates);
    const [dx,dy]=vector(e.face);
    const front=id(e.x+dx,e.y+dy);
    if(this.tiles[front]==='.')buds.add(front);
    for(const i of e.gates)if(this.tiles[i-size]==='.')buds.add(i-size);
    return [...buds].filter(i=>!this.eyes.some(q=>q.port===i));
  }
  // The decoy points the nearest hostile lens across its own flank for
  // one beat. Resolve ties by name, consistently in preview and play.
  lureTarget(ally){
    const distance=e=>Math.hypot(e.x-ally.x,e.y-ally.y);
    return this.eyes.filter(e=>!e.ally).sort((a,b)=>distance(a)-distance(b))[0];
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
    const r=this.interception(e);
    if(r){
      e.intercept={...r,step:s.step,time:this.time};
      this.emit('intercept',e);
    }
  }
  interception(e){
    const {angle,width,closed,range}=e.scan;
    if(e.ally||closed||e.need===1||e.intercept||decoded(e))return;
    for(const ally of this.eyes){
      if(!ally.ally||!this.fires(ally)||ally.action!=='bloom')continue;
      for(const r of ally.receivers){
        if(r.eye===e.name&&Math.abs(turn(r.dir-angle))<width&&r.near<trace(e,r.dir,range,this.solid,this.rail))return r;
      }
    }
  }
  steal(){
    if(this.seen||this.alarm||this.solid.has(this.target))return;
    for(const e of this.eyes){
      const tile=e.tiles[this.target];
      if((this.path.length&&!e.stolen.length)||!residue(e,tile,this.time))continue;
      e.stolen.push({at:tile.at,beat:tile.beat,step:tile.step,time:this.time});
      this.focus=e;
      this.emit('steal',e);
    }
  }
  // Derived geometry only. A planning view runs this exact calculation
  // without advancing timers, copying trail samples or triggering events.
  updateWorld(){
    this.solid=new Set();
    // A real shield. Both the cones and detector stop at its edge, even
    // during the first sweep, a return to base or a planning preview.
    this.cover=new Set([this.start]);
    for(let i=0;i<this.tiles.length;i++)if(this.blocked(i))this.solid.add(i);
    const lured=new Set();
    for(const eye of this.eyes){
      if(!eye.ally)continue;
      this.cover.add(eye.port);
      if(eye.anchored||eye.root!=null&&this.gateOpen(eye))this.cover.add(eye.root);
      if(!this.fires(eye))continue;
      if(eye.action==='bloom')for(const at of eye.buds)this.cover.add(at);
      if(eye.action==='lure')lured.add(this.lureTarget(eye));
    }
    for(const i of this.cover)this.solid.add(i);
    if(this.floor.rail){
      const [from,to,y]=this.floor.rail;
      const phase=(this.time/this.rate+this.offset)/this.period;
      const u=.5-.5*Math.cos(2*Math.PI*phase);
      this.rail={x:from+(to-from)*(this.takeover?1-u:u),y};
    }
    this.seen=false;
    const sample=!this.preview&&this.time>=this.nextSweep;
    if(sample)this.nextSweep=this.time+.045;
    for(const e of this.eyes){
      const s=e.scan=scan(e,this.time);
      if(e.ally)continue;
      if(lured.has(e)){
        s.angle=(e.face-105)*rad;s.diverted=true;
      }
      if(e.name==='M'&&this.takeover){
        // The iris reverses its sweep as it seizes the shaft. It guards
        // the rear once both anchors hold. A natural blink never unlocks M.
        s.angle=(this.roots===2?2:1)*Math.PI-s.angle;
        if(this.blinking)s.closed=true;
      }
      if(sample&&!decoded(e))this.sweep(e,s);
      const dx=this.x-e.x,dy=this.y-e.y,distance=Math.hypot(dx,dy);
      const dir=Math.atan2(dy,dx),delta=Math.abs(turn(dir-s.angle));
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
    else if(i!==this.target)this.emit('blocked',this.eyes.find(e=>e.gates.includes(i)));
  }
  step(dx,dy){
    if(!this.still||this.path.length)return;
    if(this.x+dx<0||this.y+dy<0||this.x+dx>=size||this.y+dy>=size)return;
    this.go(id(this.x+dx,this.y+dy));
  }
  // A preview has its own actors and geometry. Trail arrays remain read
  // only. Choosing a beat never moves the cell, ages a trail or plays a pulse.
  forecast(step,setting){
    const view=Object.assign(Object.create(Tower.prototype),this);
    view.preview=true;view.path=[];view.puzzle=null;view.events=[];
    const start=(Math.floor(this.time/this.rate)+(step-this.beat+this.period)%this.period)*this.rate;
    view.eyes=this.eyes.map(e=>({...e,receivers:[...e.receivers]}));
    view.focus=view.eyes.find(e=>e.name===this.focus.name);
    if(setting){
      const eye=view.eyes.find(e=>e.name===setting.name);
      view.program(eye,setting.slot,setting.action);
    }
    view.contacts=new Map();
    if(view.eyes.some(e=>e.ally&&e.slot===step&&e.action==='bloom')){
      // A beam can cross a flower while turning and miss it once settled.
      // Include that arc and moving obstructions in the forecast.
      for(let i=0;i<28;i++){
        view.time=start+(i+.5)*this.rate/28;
        view.updateWorld();
        for(const e of view.eyes){
          if(view.contacts.has(e.name))continue;
          const r=view.interception(e);
          if(r)view.contacts.set(e.name,r);
        }
      }
    }
    view.time=start+.60*this.rate;
    view.updateWorld();
    return view;
  }
  link(){
    if(!this.canLink||this.puzzle||this.done)return false;
    this.path=[];
    const eye=this.focus=this.here;
    // Start at the stolen beat. If this command was just tried, advance
    // through the captured loop to a different check, even on the same tile.
    // Each pair in the cycle has a unique next command, including the wraparound.
    const n=eye.pattern.length;
    let step=eye.stolen[0].step;
    while(+eye.pattern[(step+1)%n]===eye.failed)step=(step+1)%n;
    const pair=[(step+n-1)%n,step],next=+eye.pattern[(step+1)%n];
    this.puzzle={eye,pair,next,trace:this.level===0};
    if(eye.name==='M'){
      this.puzzle.grip=this.firingRoot;
      this.puzzle.age=0;
    }
    this.emit('link');
    return true;
  }
  program(eye,slot,action){
    if(!eye.ally){
      eye.ally=true;eye.born=this.time;
      eye.buds=this.garden(eye);
      for(const other of this.eyes)if(!other.ally){
        for(const at of eye.buds)eye.receivers.push({...sightline(other,at),eye:other.name,source:eye.name});
      }
    }
    eye.slot=slot;eye.action=action;
  }
  // The player can always study the floor. Rewire only from a permanent
  // refuge, so a series of pauses cannot carry a moving shield along a path.
  get canRewire(){
    return this.still&&!this.path.length&&!this.stun&&!this.done&&
      (this.target===this.start||this.eyes.some(e=>e.ally&&(e.port===this.target||e.anchored&&e.root===this.target)));
  }
  schedule(eye,slot,action){
    if(!this.eyes.includes(eye)||this.done||this.stun||eye.anchored||
      (eye.window&&eye.window[slot]!=='1')||
      !Number.isInteger(slot)||slot<0||slot>=this.period||!this.actions(eye).includes(action))return false;
    if(eye.ally){
      if(this.puzzle||!this.canRewire)return false;
      this.program(eye,slot,action);
      this.emit('retime',eye);
      this.updateWorld();
    }else{
      if(!this.puzzle?.solved||this.puzzle.eye!==eye)return false;
      this.convert(eye,slot,action);
    }
    return true;
  }
  answer(code){
    const p=this.puzzle;
    if(!p||p.solved||this.done||!Number.isInteger(code)||code<0||code>=symbols.length)return;
    if(code!==p.next){
      // Losing the second grip breaks both. Don't accept either old
      // command when the player comes back with a fresh capture.
      p.eye.failed=p.first??p.next;
      if(p.reverse)p.eye.failedReverse=p.next;
      this.puzzle=null;this.repel('wrong',p.eye);return;
    }
    if(p.grip&&!p.reverse){
      // The ally forcing the blink now holds the first half of the dial.
      // Walk backwards from the other root's pulse to the first new command.
      const grip=this.eyes.find(e=>e.anchored&&e!==p.grip);
      const {pattern,failedReverse}=p.eye,n=pattern.length;
      let step=grip.slot;
      const back=i=>(i+n-1)%n;
      while([code,failedReverse].includes(+pattern[back(back(step))]))step=back(step);
      this.puzzle={...p,grip,first:code,reverse:true,age:0,
        pair:[step,back(step)],next:+pattern[back(back(step))]};
      this.emit('reverse');
      return;
    }
    if(this.alive+1===this.eyes.length)this.convert(p.eye,-1,'');
    else{p.solved=true;this.emit('key');}
  }
  convert(eye,slot,action){
    this.puzzle=null;
    this.program(eye,slot,action);
    this.checkpoint=eye.port;
    this.emit('bloom',eye);
    const remaining=this.eyes.filter(e=>!e.ally);
    this.focus=remaining[0]||eye;
    this.alarm=0;
    this.updateWorld();
    if(eye.name==='M'){this.done=true;this.emit('finish');}
  }
  repel(type,eye){
    // Old floor residue must not let the player repick the same scan.
    // A bad answer spoils only its own program. Detection wipes every
    // loose sample, including intercepted ones, but never an ally or root.
    let lost=0;
    for(const e of this.eyes){
      if(e.ally||(eye&&eye!==e))continue;
      lost+=samples(e);
      e.stolen=[];e.intercept=null;
      for(const tile of e.lane){
        tile.lit=false;tile.left=null;
      }
    }
    const before=this.score;
    if(type==='caught')this.caught++;else this.errors++;
    this.failure={type,eye,lost,cost:before-this.score};
    this.events.push(this.failure);
    this.stun=1.25;this.path=[];this.alarm=0;
  }
  tick(dt){
    if(this.done)return;
    if(this.started)this.seconds+=dt;
    if(this.puzzle){
      if(this.puzzle.grip)this.puzzle.age+=dt;
      return;
    }
    // Always resolve a footfall, shutter and sweep on the same 60 Hz
    // tick. Fractional frames carry over even on a 120 Hz screen.
    const d=1/60;
    this.subframe+=dt;
    while(this.subframe>=d-1e-9&&!this.done){
      this.subframe-=d;
      this.time+=d;

      if(this.stun){
        this.stun=Math.max(0,this.stun-d);
        if(!this.stun){
          this.failure=null;
          this.target=this.checkpoint;
          [this.x,this.y]=centre(this.checkpoint);
          this.updateWorld();
        }
        continue;
      }
      if(this.still&&this.path.length){
        const next=this.path.shift();
        if(this.blocked(next)){this.path=[];this.emit('blocked',this.eyes.find(e=>e.gates.includes(next)));}
        else{this.target=next;this.steps++;}
      }
      const walking=!this.still;
      const [tx,ty]=centre(this.target);
      const advance=(v,target)=>v+Math.sign(target-v)*Math.min(Math.abs(target-v),d*3.85);
      this.x=advance(this.x,tx);this.y=advance(this.y,ty);
      this.updateWorld();
      // One quick sidestep can escape. Chaining exposed tiles cannot.
      const change=this.seen?d*(this.level===0?1.9:this.level<3?2.3:2.65):-d*1.6;
      this.alarm=clamp(this.alarm+change);
      if(this.alarm>=1){this.repel('caught');continue;}
      if(walking&&this.still){
        const root=this.eyes.find(e=>e.root===this.target&&!e.anchored);
        if(root&&this.takeover){
          root.anchored=true;this.emit('root',root);this.updateWorld();
        }
        this.steal();
        if(this.here&&!this.path.length)this.focus=this.here;
      }
      if(this.still&&this.tiles[this.target]==='^'&&this.alive===this.eyes.length){
        this.done=true;this.emit('finish');
      }
    }
  }
}
