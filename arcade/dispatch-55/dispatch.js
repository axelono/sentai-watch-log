import {power,hospital,station,airport,front,service,flashover,flood,arrival} from './district.js';
// Bay Area 55. All simulation times are seconds on the dispatch clock.
// Site numbers run west to east, from the ridge to the waterfront.
export const shift = 355, eruption = shift - 60, step = 1/20;
export const sites = ['Ridge','Temple','Power','Summit','Pines',
  'Floodgate','School','Midtown','Stadium','Mill',
  'Hospital','Arcade','Station','Hotel','Fire HQ',
  'Airport','Marina','Pier 55','Aquarium','Refinery'];
export const units = [
  ['Engine','Fire','#ff6253'], ['Brace','Support','#62b6ff'], ['Air','Airlift','#61efa1'],
  ['Dozer','Access','#ffd353'], ['Medic','Rescue','#ff89c6']
];
export const bridges = [5,7,9]; // north ends
export const elements = ['Fire','Quake','Flood','Wind'];
export const letter = n => 'ABCDEF789'[n];
export const clock = t => Math.floor(Math.ceil(t)/60)+':'+String(Math.ceil(t)%60).padStart(2,'0');
const col = n => n%5, row = n => Math.floor(n/5);
export const distance = (a,b) => Math.hypot(col(a)-col(b),row(a)-row(b));

// Time, location, source, people, deadline. A spark, an unstable tower
// and a blocked entrance can coexist. The last column adds secondary damage.
export const calls = [
  [0,12,0,6,42], [15,6,1,8,38], [29,18,2,7,35], [41,2,3,6,34],
  [54,10,0,9,31], [64,8,1,9,34], [73,19,2,8,27,'fire'], [83,3,0,8,31,'road'],
  [90,16,3,9,23], [97,5,2,13,22], [111,1,1,14,35,'fire'], [117,14,0,11,18],
  [128,11,2,14,28], [138,7,3,11,24,'fire'], [149,15,1,14,20], [153,4,2,14,32,'fire'],
  [158,13,1,12,32,'road'], [173,9,0,17,27], [179,0,3,9,18], [188,17,2,14,29],
  [200,6,0,15,34,'tower'], [204,10,3,9,19,'road'], [208,2,1,7,13],
  [222,19,0,13,29,'road'], [228,8,2,12,21], [236,12,3,11,25,'fire'],
  [245,16,1,17,27,'road'], [252,1,0,12,29,'tower'], [256,5,3,10,13],
  [267,14,2,13,32,'tower'], [275,3,1,11,26,'fire'], [282,18,0,10,26],
  [295,7,0,15,29,'tower'], [301,15,2,12,27], [307,4,3,10,25,'fire'],
  [313,13,1,10,29,'road'], [319,0,0,12,29], [325,11,2,9,29],
  [331,9,3,7,24], [337,17,1,9,18,'fire']
];
export const population = calls.reduce((n,c)=>n+c[3],0);
const graph = sites.map((_,i)=>sites.flatMap((_,j)=>
  distance(i,j)===1 && (Math.min(i,j)<5 || Math.min(i,j)>9 || row(i)===row(j) || bridges.includes(Math.min(i,j))) ? [j] : []));

// Ground vehicles route at each junction. A bridge closed behind a
// vehicle cannot teleport it, and at least one crossing stays open.
export function route(start,end,closed,hazards){
  const cost = sites.map(()=>Infinity), prev=[], queue=[start];
  cost[start]=0;
  while(queue.length){
    queue.sort((a,b)=>cost[b]-cost[a]);
    const n=queue.pop();
    if(n===end)break;
    for(const next of graph[n]){
      if(Math.abs(n-next)===5 && closed.has(Math.min(n,next)))continue;
      const alt=cost[n]+1+(hazards.has(next)?3:0);
      if(cost[next]>alt){
        prev[next]=n;cost[next]=alt;
        queue.push(next);
      }
    }
  }
  const path=[];
  for(let n=end;n!==start;n=prev[n])path.unshift(n);
  return path;
}

export function incident(i){
  const [start,site,element,total,limit,extra]=calls[i];
  const deadline=start>=eruption?Math.min(limit,eruption+(arrival.get(site)??Infinity)-start):limit;
  return {id:i,start,site,element,total,limit:deadline,left:deadline,remaining:total,
    fire:element===0||extra==='fire'?4:0, tower:element===1||extra==='tower',
    road:element===2||extra==='road'?4:0, spread:0, lifted:0};
}
export function needs(c,i){
  if(c.bridge)return i===1||i===3;
  return [c.fire>0,c.tower,true,c.road>0||(!c.break&&c.fire>0&&c.risk),true][i];
}
export function present(b,c,i){
  const u=b.team[i];
  return u.call===c && u.node===(c.bridge?u.bank:c.site) && u.to===null;
}
export function safe(b,c){
  return !c.fire && (!c.tower || present(b,c,1));
}
export function working(b,c,i){
  if(c.bridge)return present(b,c,1)&&present(b,c,3);
  return !c.incoming && present(b,c,i) && (i===0||i===1||i===3||(safe(b,c)&&(i===2||!c.road)));
}
export function directive(b,c){
  const available=i=>b.team[i].call===c;
  if(c.bridge)return !available(1)?'Send Brace':!available(3)?'Send Dozer':working(b,c,1)?'Rebuilding':'Crews en route';
  if(c.fire&&!available(0))return 'Send Engine';
  if(c.front&&!c.break&&!c.jumped&&!available(3))return 'Dozer for break';
  if(c.tower&&!available(1))return 'Send Brace';
  if(c.road&&!available(3)&&!available(2))return available(4)?'Send Dozer':'Air or Dozer';
  if(!available(2)&&!available(4))return c.road?'Send Medic':'Medic or Air';
  if(c.incoming)return 'On standby';
  if(!safe(b,c)&&c.fire&&present(b,c,1)&&present(b,c,0))return 'Tower spray';
  if(working(b,c,2)&&working(b,c,4)&&!b.offline.has(hospital))return 'Medevac';
  if(!safe(b,c))return c.fire?'Fighting fire':'Bracing';
  if(working(b,c,2)||working(b,c,4))return 'Evacuating';
  return c.road&&available(3)?'Clearing':'En route';
}

export class City {
  constructor(){
    this.team=units.map((_,id)=>({id,node:17,to:null,f:0,call:null}));
    this.active=[]; this.history=[]; this.events=[];
    this.closed=new Map();this.hazards=new Set();
    this.repairs=new Map();this.offline=new Set();this.burning=new Map();
    this.impacts=[];this.lava=new Set();this.surge=null;
    this.ticks=0;this.time=0;this.saved=0;this.cleared=0;this.wind=0;
    this.next=0;this.balance=0;
    this.forecast();this.open(this.active[0]);
  }
  get warning(){return this.offline.has(power)?2:6;}
  get targets(){return [...this.active,...this.repairs.values()];}
  get done(){return this.time>=shift;}
  get nextCall(){return calls[this.next];}
  forecast(){
    const c=incident(this.next++);
    c.slot='ABCDEF'.split('').findIndex((_,slot)=>!this.active.some(k=>k.slot===slot));
    if(this.burning.has(c.site))c.fire=Math.max(c.fire,4);
    c.risk=!!front(c,c.element===3||this.wind>c.start);
    this.active.push(c);
    c.incoming=c.start>this.time;c.lead=c.start-this.time;
    if(c.incoming)this.events.push({type:'forecast',c});
  }
  open(c){
    c.incoming=false;
    this.events.push({type:'alarm',c});
    if(c.element===3)this.wind=this.time+13;
    if(c.element===2)flood(this,this.time);
    if(this.surge?.breached&&this.surge.until>this.time&&c.site>=10){c.flooded=true;c.road=Math.max(c.road,5);}
    if(c.element===1||c.element===2){
      const near=bridges.find(n=>Math.abs(col(n)-col(c.site))<=1);
      this.closeBridge(near,this.time+16);
    }
  }
  // Never strand a crew. A failed tower can trade a temporary closure
  // for a permanent one, but cannot close the last usable connection.
  closeBridge(n,until=Infinity){
    if(!this.closed.has(n)&&this.closed.size===2){
      const temporary=bridges.find(k=>Number.isFinite(this.closed.get(k)));
      if(!temporary||until!==Infinity)return;
      this.closed.delete(temporary);
    }
    this.closed.set(n,Math.max(until,this.closed.get(n)||0));
    if(until===Infinity&&!this.repairs.has(n)){
      const slot=6+bridges.indexOf(n);
      this.repairs.set(n,{bridge:true,site:n,slot,left:4,limit:4});
      this.events.push({type:'collapse',site:n});
    }
  }
  mend(c){
    if(!working(this,c,1))return;
    c.left-=step;
    if(c.left>1e-6)return;
    this.closed.delete(c.site);
    this.repairs.delete(c.site);
    for(const u of this.team)if(u.call===c)u.call=null;
    this.events.push({type:'repaired',site:c.site});
  }
  order(i,c){
    if(this.done||!this.team[i]||!this.targets.includes(c)||!needs(c,i))return false;
    const u=this.team[i];
    if(u.call===c)return false;
    u.call=c;
    if(c.bridge)u.bank=c.site+((u.to??u.node)>=10?5:0);
    // Finish the current street first. In flight the helicopter can
    // turn immediately from its actual fractional position.
    if(i===2&&u.to!==null){
      const from=u.air||[col(u.node),row(u.node)];
      u.air=from.map((v,j)=>v+([col(u.to),row(u.to)][j]-v)*u.f);
      u.f=0;u.to=null;
    }
    this.depart(u);
    return true;
  }
  depart(u){
    if(!u.call||u.to!==null)return;
    const dest=u.call.bridge?u.bank:u.call.site;
    if(!u.air&&u.node===dest)return;
    if(u.id===2){
      u.to=dest;
      u.length=u.air?Math.hypot(u.air[0]-col(dest),u.air[1]-row(dest)):distance(u.node,dest);
    }else{
      u.to=route(u.node,dest,this.closed,this.hazards)[0];
      u.length=(Math.abs(u.to-u.node)===5&&bridges.includes(Math.min(u.node,u.to)))?1.32:1;
    }
    u.f=0;
  }
  travel(u){
    if(u.to===null)return;
    const airspeed=(this.time<this.wind ? .78:2.12)*(this.offline.has(airport) ? .55:1);
    const clear=u.id===4&&!this.offline.has(hospital)?1.22:1.04;
    const speed=u.id===2?airspeed:this.hazards.has(u.to) ? .56:clear;
    u.f+=step*speed/Math.max(.01,u.length);
    if(u.f>=1){
      u.node=u.to;u.to=null;u.f=0;u.air=null;
      this.depart(u);
    }
  }
  rescue(c){
    const engine=present(this,c,0),dozer=present(this,c,3);
    const supported=present(this,c,1);
    if(c.fire&&!c.front){
      const risk=front(c,this.wind>this.time);
      if(risk){c.risk=true;c.front={...risk,at:this.time+risk.delay};}
    }
    if(engine&&dozer&&c.front&&!c.jumped&&!c.break){
      c.break=true;
      this.events.push({type:'break',c});
    }
    if(engine){
      const flow=this.offline.has(station) ? .63:1;
      c.fire=Math.max(0,c.fire-step*flow*(supported?1.8:1));
      if(!c.fire){
        this.team[0].call=null;
        this.burning.delete(c.site);
        if(!this.lava.has(c.site))this.hazards.delete(c.site);
        if(!c.road&&this.team[3].call===c)this.team[3].call=null;
      }
    }else if(c.fire&&c.spread<2){
      // Uncontained flames jump to adjacent blocks, slowing traffic.
      const age=this.time-c.start;
      if(age>=(c.spread+1)*10 || (this.wind>this.time&&age>=(c.spread+1)*5)){
        c.spread++;c.fire+=1.75;this.hazards.add(c.site);
        this.events.push({type:'spread',c});
      }
    }
    if(c.fire&&c.front&&!c.break&&!c.jumped&&this.time>=c.front.at)flashover(this,c);
    if(dozer&&c.road){
      c.road=Math.max(0,c.road-step);
      if(!c.road&&!needs(c,3))this.team[3].call=null;
    }
    if(safe(this,c)){
      const medic=present(this,c,4)&&!c.road;
      const lift=present(this,c,2);
      const care=!this.offline.has(hospital);
      const transfer=medic&&lift&&care ? .85:0;
      c.lifted+=step*((medic?(care?1.68:.81):0)+(lift?(this.wind>this.time ? .68:1.04):0)+transfer);
      if(c.lifted>=1){c.lifted--;c.remaining--;this.saved++;}
    }
    if(this.time!==c.start)c.left=Math.max(0,c.left-step);
    if(!c.remaining||c.left<1e-6||this.done){
      for(const u of this.team)if(u.call===c)u.call=null;
      if(!this.lava.has(c.site)&&!this.burning.has(c.site))this.hazards.delete(c.site);
      service(this,c.site,!c.remaining);
      if(c.remaining&&c.tower&&!supported)this.closeBridge(bridges[Math.round(col(c.site)/2)]);
      c.end=this.time;
      this.events.push({type:c.remaining?'lost':'clear',c});
      this.history.push(c);
      if(!c.remaining)this.cleared++;
      this.active.splice(this.active.indexOf(c),1);
    }
  }
  tick(){
    this.time=++this.ticks*step;
    for(const [n,t] of this.closed)if(this.time>=t)this.closed.delete(n);
    if(this.time===eruption)this.events.push({type:'eruption'});
    this.impacts=this.impacts.filter(e=>this.time-e.time<2.5);
    for(const [n,t] of this.burning)if(this.time>=t){
      this.burning.delete(n);
      if(!this.lava.has(n))this.hazards.delete(n);
    }
    if(this.time>=eruption){
      const elapsed=this.time-eruption;
      for(const [n,t] of arrival)if(elapsed===t){
        this.lava.add(n);this.hazards.add(n);
        if(bridges.includes(n))this.closeBridge(n);
      }
      if(elapsed===21)flood(this,this.time);
    }
    if(this.nextCall&&this.time>=this.nextCall[0]-this.warning)this.forecast();
    for(const c of this.active)if(c.incoming&&c.start<=this.time)this.open(c);
    for(const u of this.team)this.travel(u);
    for(const c of this.repairs.values())this.mend(c);
    for(const c of [...this.active])if(!c.incoming)this.rescue(c);
  }
  advance(dt){
    this.balance+=dt;
    while(this.balance+1e-9>=step&&!this.done){
      this.balance-=step;
      this.tick();
    }
  }
}
