// Independent of canvas and wall time. Advance all fronts only up to
// the next contact so a long frame can't skip collisions or a terminal.
import {E,W,steps,opposite,rotate} from './boards.js';

// The bridge has two independent channels. A normal bend or straight
// consumes the whole tile. Use the same exits for the tester and live sparks.
const exit=(cell,edge)=>cell.kind==='bridge'?opposite(edge):cell.mask^edge;
const laneName=id=>id?'Pink':'Blue';

export class Circuit {
  constructor(board){
    this.board=board;
    this.cells=board.tiles.map(t=>({...t,owner:-1,used:0}));
    this.lanes=board.lanes.map(l=>({...l,powered:0,trail:[],front:null,done:false,boost:1}));
    this.phase='ready';
    this.remaining=board.time;
    this.seconds=this.edits=this.charge=this.freeze=this.bonus=this.bulbs=0;
    this.events=[];
  }
  emit(type,details={}){ this.events.push({type,...details}); }
  get active(){return !this.error&&this.phase!=='won';}
  get live(){return this.phase==='flow';}
  clamped(i){
    const r=this.cells[i]?.relay;
    return !!r?.clamp&&this.lanes[r.id].powered<r.order-1;
  }
  waiting(i){
    const t=this.cells[i];
    return !!t.relay?.clamp&&!this.clamped(i)&&!t.switched;
  }
  loose(i){return this.cells[i].kind==='wire'&&!this.cells[i].relay;}
  canEdit(i){
    const t=this.cells[i];
    return !!(this.active&&t?.mask&&t.kind!=='bridge'&&t.owner<0&&!this.clamped(i));
  }
  edit(i,j=i){
    if(!this.canEdit(i)||!this.canEdit(j))return false;
    const a=this.cells[i],b=this.cells[j];
    if(i===j){
      a.mask=rotate(a.mask);
      if(a.relay?.clamp)a.switched=true;
    }
    else{
      if(!this.loose(i)||!this.loose(j)||a.mask===b.mask)return false;
      [a.mask,b.mask]=[b.mask,a.mask];
    }
    this.edits++;
    if(this.phase==='ready')this.phase='plan';
    this.emit(i===j?'turn':'swap',{i,j});
    return true;
  }
  // Continuity tester for the cabinet's socket lights. Trace only real
  // connections, regardless of the reference path offered by the guide.
  connected(lane,preview=false){
    const {n}=this.board;
    let i=lane.from,edge=W,powered=0;
    for(let hops=0;hops<2*n*n;hops++){
      const cell=this.cells[i],r=cell.relay;
      if(r){
        if(r.id!==lane.id||r.order!==powered+1)return false;
        powered++;
      }
      const pending=r?.clamp&&!cell.switched;
      if(pending&&!preview)return false;
      const mask=pending?rotate(cell.mask):cell.mask;
      if(!(mask&edge))return false;
      const out=pending?mask^edge:exit(cell,edge);
      const [dx,dy]=steps[out],x=i%n+dx,y=Math.floor(i/n)+dy;
      if(x<0||x>=n||y<0||y>=n)return i===lane.to&&out===E&&powered===lane.relays.length;
      i=y*n+x;edge=opposite(out);
    }
    return false;
  }
  start(){
    if(!this.active||this.live)return;
    this.phase='flow';
    this.emit('start');
    for(const lane of this.lanes){
      lane.delay=lane.id*3.5;
      if(!lane.delay)this.enter(lane,lane.from,W);
    }
  }
  overcharge(){
    if(!this.charge||!this.live||this.freeze>0)return false;
    this.charge--;
    this.freeze=6;
    this.emit('freeze');
    return true;
  }
  fail(lane,i,edge,message) {
    if(!this.active)return;
    this.phase='failed';
    this.error={lane:lane.id,i,edge,message};
    this.emit('fault',this.error);
  }
  enter(lane,i,edge){
    if(!this.active)return;
    const cell=this.cells[i];
    if(!cell.mask)return this.fail(lane,i,edge,'The spark hit a dead socket.');
    if(cell.used&edge)return this.fail(lane,i,edge,'Two sparks used the same conductor.');
    const r=cell.relay;
    if(r&&r.id!==lane.id)return this.fail(lane,i,edge,'That relay belongs to '+laneName(r.id)+'.');
    if(r&&r.order!==lane.powered+1)return this.missed(lane);
    if(this.waiting(i)||!(cell.mask&edge))return this.fail(lane,i,edge,r?.clamp?'Turn relay '+r.order+' after the clamp opens.':'The copper ends didn’t meet.');
    const out=exit(cell,edge);
    cell.owner=lane.id;
    cell.used|=edge|out;
    lane.front={i,edge,out,progress:0};
    lane.trail.push(lane.front);
    this.emit('enter',{i,id:lane.id});
    if(cell.kind==='boost')lane.boost=2;
  }
  missed(lane){
    const name=this.lanes.length===1?'Route':laneName(lane.id)+' must go';
    this.fail(lane,lane.relays[lane.powered],0,name+' through relay '+(lane.powered+1)+' first.');
  }
  leave(lane){
    const {i,out}=lane.front, {n}=this.board;
    const cell=this.cells[i];
    lane.front.progress=1;
    if(cell.kind!=='wire'&&cell.kind!=='bridge'){
      if(cell.kind==='bulb'){this.bulbs++;this.bonus+=500;}
      if(cell.kind==='cap')this.charge++;
      if(cell.kind==='boost')this.bonus+=250;
      this.emit(cell.kind,{i,id:lane.id});
    }
    if(cell.relay){
      lane.powered++;
      this.emit('relay',{i,id:lane.id});
      const next=lane.relays[lane.powered];
      if(this.cells[next]?.relay?.clamp)this.emit('release',{i:next,id:lane.id});
    }
    const [dx,dy]=steps[out],x=i%n+dx,y=Math.floor(i/n)+dy;
    if(x>=0&&x<n&&y>=0&&y<n){
      this.enter(lane,y*n+x,opposite(out));
    }else if(out===E&&i===lane.to){
      if(lane.powered<lane.relays.length)return this.missed(lane);
      lane.done=true;
      this.emit('dock',{i,id:lane.id});
      if(this.lanes.every(l=>l.done)){
        this.phase='won';
        this.freeze=0;
        this.emit('won');
      }
    }else this.fail(lane,i,out,'The spark missed its terminal.');
  }
  update(delta,rush=false){
    if(!this.active||this.phase==='ready'||delta<=0)return;
    this.seconds+=delta;
    if(!this.live){
      if(!this.board.time)return;
      const wait=Math.min(this.remaining,delta);
      this.remaining-=wait;
      delta-=wait;
      if(this.remaining>0)return;
      this.start();
    }
    if(this.freeze){
      const frozen=Math.min(delta,this.freeze);
      this.freeze-=frozen;
      delta-=frozen;
      if(this.freeze===0)this.emit('resume');
    }
    let rate=rush?4:1;
    const moment=l=>l.delay||(1-l.front.progress)*this.board.speed/l.boost;
    while(this.live&&delta>1e-8){
      const moving=this.lanes.filter(l=>!l.done);
      const dt=Math.min(delta*rate,...moving.map(moment));
      delta-=dt/rate;
      const eventIndex=this.events.length;
      for(const l of moving){
        if(l.delay)l.delay=Math.max(0,l.delay-dt);
        else l.front.progress=Math.min(1,l.front.progress+dt*l.boost/this.board.speed);
      }
      for(const l of moving){
        if(!this.live)break;
        if(!l.delay&&!l.front)this.enter(l,l.from,W);
        else if(l.front?.progress>=1-1e-8)this.leave(l);
      }
      // A capacitor or a live adjustment always drops out of rush, even
      // if a long display frame still has time left to simulate.
      if(rate>1&&this.events.slice(eventIndex).some(e=>e.type==='release'||e.type==='cap'))rate=1;
    }
  }
  get points(){
    const base=1000+200*this.board.index;
    const wire=this.lanes.reduce((n,l)=>n+l.trail.length,0)*50;
    // Large grids can take over 50 edits even with a clean route.
    const efficiency=Math.max(0,600-(this.board.hard?6:12)*this.edits);
    const time=Math.max(0,600-6*Math.floor(this.seconds));
    return {base,wire,efficiency,time,bonus:this.bonus,total:base+wire+efficiency+time+this.bonus};
  }
}
