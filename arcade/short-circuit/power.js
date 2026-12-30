// Independent of canvas and wall time. Advance all fronts only up to
// the next contact so a long frame can't skip collisions or a terminal.
import {E,W,steps,opposite,rotate} from './boards.js';

export class Circuit {
  constructor(board){
    this.board=board;
    this.cells=board.tiles.map(t=>({...t,owner:-1}));
    this.lanes=board.lanes.map(l=>({...l,trail:[],front:null,done:false,boost:1}));
    this.phase='ready';
    this.remaining=board.time;
    this.seconds=this.edits=this.charge=this.freeze=this.bonus=this.bulbs=0;
    this.events=[];
  }
  emit(type,details={}){ this.events.push({type,...details}); }
  get active(){return !this.error&&this.phase!=='won';}
  get live(){return this.phase==='flow';}
  canEdit(i){
    const t=this.cells[i];
    return !!(this.active&&t?.mask&&t.owner<0);
  }
  edit(i,j=i){
    if(!this.canEdit(i)||!this.canEdit(j))return false;
    const a=this.cells[i],b=this.cells[j];
    if(i===j)a.mask=rotate(a.mask);
    else{
      if(a.kind!=='wire'||b.kind!=='wire'||a.mask===b.mask)return false;
      [a.mask,b.mask]=[b.mask,a.mask];
    }
    this.edits++;
    if(this.phase==='ready')this.phase='plan';
    this.emit(i===j?'turn':'swap',{i,j});
    return true;
  }
  // Continuity tester for the cabinet's socket lights. Trace only real
  // connections, regardless of the reference path offered by the guide.
  connected(lane){
    const {n}=this.board;
    let i=lane.from,edge=W;
    for(let hops=0;hops<n*n;hops++){
      const mask=this.cells[i].mask;
      if(!(mask&edge))return false;
      const out=mask^edge;
      const [dx,dy]=steps[out],x=i%n+dx,y=Math.floor(i/n)+dy;
      if(x<0||x>=n||y<0||y>=n)return i===lane.to&&out===E;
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
    if(cell.owner!==-1)return this.fail(lane,i,edge,'The two currents collided.');
    if(!cell.mask)return this.fail(lane,i,edge,'The spark hit a dead socket.');
    if(!(cell.mask&edge))return this.fail(lane,i,edge,'The copper ends didn’t meet.');
    cell.owner=lane.id;
    lane.front={i,edge,out:cell.mask^edge,progress:0};
    lane.trail.push(lane.front);
    this.emit('enter',{i,id:lane.id});
    if(cell.kind==='boost')lane.boost=2;
  }
  leave(lane){
    const {i,out}=lane.front, {n}=this.board;
    const cell=this.cells[i];
    lane.front.progress=1;
    if(cell.kind!=='wire'){
      if(cell.kind==='bulb'){this.bulbs++;this.bonus+=500;}
      if(cell.kind==='cap')this.charge++;
      if(cell.kind==='boost')this.bonus+=250;
      this.emit(cell.kind,{i,id:lane.id});
    }
    const [dx,dy]=steps[out],x=i%n+dx,y=Math.floor(i/n)+dy;
    if(x>=0&&x<n&&y>=0&&y<n){
      this.enter(lane,y*n+x,opposite(out));
    }else if(out===E&&i===lane.to){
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
    if(rush)delta*=4;
    const moment=l=>l.delay||(1-l.front.progress)*this.board.speed/l.boost;
    while(this.live&&delta>1e-8){
      const moving=this.lanes.filter(l=>!l.done);
      const dt=Math.min(delta,...moving.map(moment));
      delta-=dt;
      for(const l of moving){
        if(l.delay)l.delay=Math.max(0,l.delay-dt);
        else l.front.progress=Math.min(1,l.front.progress+dt*l.boost/this.board.speed);
      }
      for(const l of moving){
        if(!this.live)break;
        if(!l.delay&&!l.front)this.enter(l,l.from,W);
        else if(l.front?.progress>=1-1e-8)this.leave(l);
      }
    }
  }
  get points(){
    const base=1000+200*this.board.index;
    const wire=this.lanes.reduce((n,l)=>n+l.trail.length,0)*50;
    const efficiency=Math.max(0,600-12*this.edits);
    const time=Math.max(0,600-6*Math.floor(this.seconds));
    return {base,wire,efficiency,time,bonus:this.bonus,total:base+wire+efficiency+time+this.bonus};
  }
}
