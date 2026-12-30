import test from 'node:test';
import assert from 'node:assert/strict';
import { courses, build, car, step, finish, ghost, valid, Hz, angle } from '../arcade/notebook-rally/race.js';
import { lesson, approach } from '../arcade/notebook-rally/club.js';

test('Notebook Rally: all club laps earn gold and five stars without touching a barrier', () => {
  for (const i of courses.keys()) {
    const track=build(i), v=car(track), book=lesson(track);
    const [gold,silver,bronze]=track.goals;
    assert.ok(gold<silver && silver<bronze);
    let boost=false,wet=false,kick=false;
    for(const f of book.frames){
      step(track,v,f.turn,f.brake);
      boost ||= v.ruler && v.speed>264;
      wet ||= v.wet>0;
      kick ||= v.kick>0;
      assert.equal(v.stain,0,'the star clears the blot');
    }
    assert.equal(v.finished,true,track.name);
    assert.equal(v.contacts,0,track.name);
    assert.equal(v.stars,31,track.name);
    assert.ok(kick && v.ticks<=gold*Hz,track.name);
    if(track.ruler)assert.ok(boost);
    if(i===4)assert.ok(wet);
    assert.ok(valid(finish(v)));
    const time=v.ticks;
    step(track,v,1,false);
    assert.equal(v.ticks,time);
  }
});

test('Notebook Rally: rolling starts reproduce all 30 sections with the same grip and timing',()=>{
  for(const i of courses.keys()){
    const t=build(i),book=lesson(t);
    for(let j=0;j<5;j++){
      const v=approach(t,book,j);
      assert.equal(v.ticks,book.starts[j]);
      assert.ok(book.marks[j]>=v.ticks && book.marks[j]<book.splits[j]);
      while(v.ticks<book.splits[j]){
        const f=book.frames[v.ticks];
        assert.equal(v.x,f.x);assert.equal(v.y,f.y);
        step(t,v,f.turn,f.brake);
      }
      assert.equal(v.splits[j],book.splits[j]);
      assert.equal(v.stars,(2<<j)-1);
    }
  }
});

test('Notebook Rally: missing a star leaves a real, avoidable ink patch, even at the last point',()=>{
  const t=build(5);
  assert.equal(t.arms.length,5);
  for(const o of t.arms){
    const s=o.end-70;
    for(const [side,stars,wet] of [[1,0,true],[-1,0,false],[1,1<<o.i,false]]){
      const p=t.at(s,side*(t.width-38));
      const v={...car(t),...p,s,best:s,heading:p.a,stars,splits:Array(o.i).fill(1)};
      step(t,v,0,false);
      assert.equal(v.stain>0,wet);
      assert.equal(v.wet>0,wet);
    }
  }
});

test('Notebook Rally: the spring waits for release, then cannot recharge on the same star',()=>{
  const t=build(0),b=lesson(t),v=car(t);
  while(v.ticks<=b.marks[0]){
    const f=b.frames[v.ticks];step(t,v,f.turn,f.brake);
  }
  assert.ok(v.spring>0);
  for(let j=0;j<12;j++)step(t,v,1,true);
  assert.equal(v.kick,0);
  for(let j=0;j<10;j++)step(t,v,0,false);
  assert.ok(v.kick>0);
  assert.equal(v.spring,0);
  step(t,v,0,true);
  assert.equal(v.kick,0);
});

test('Notebook Rally: a short brake input tightens the same turn at speed',()=>{
  const t=build(0),p=t.at(0),v={...car(t),speed:264},w={...car(t),speed:264};
  for(let j=0;j<24;j++){
    step(t,v,1,false);step(t,w,1,true);
  }
  assert.ok(w.a-p.a>1.55*(v.a-p.a));
  assert.ok(w.speed>=150);
});

test('Notebook Rally: skipping the ruler star hits ink but still seals a full lap',()=>{
  const t=build(2),v=car(t);
  // A wide entry on the paper instead of the ruler, with 150 ms holds.
  const inputs='R.L.RLLRRLRLRRRRRR.LRL..R...RRRRRRRR.LRL.L.L.RLLL.RR..RRRRR..R..L.LLLLLL.RRRRR.LRR';
  let stained=false;
  for(const key of inputs){
    for(let j=0;j<18;j++){
      step(t,v,key==='R'?1:key==='L'?-1:0,false);
      stained ||= v.stain>0;
    }
  }
  assert.ok(stained && !(v.stars&1));
  assert.ok(v.finished && valid(finish(v)));
  assert.ok(v.ticks>Hz*t.goals[0]);
});

test('Notebook Rally: riding the edge without steering cannot win a lap', () => {
  for (const i of courses.keys()) {
    const t=build(i), v=car(t);
    for (let j=0; j<30*Hz; j++) step(t,v,0,false);
    assert.ok(!v.finished,t.name);
    assert.ok(v.best<t.length*.7,t.name);
  }
});

test('Notebook Rally: crossing the start backwards and returning earns no seal', () => {
  const t=build(0), v=car(t);
  v.a=v.heading=v.a+Math.PI;
  for(let j=0;j<Hz;j++)step(t,v,0,false);
  assert.ok(v.s<0);
  v.a=v.heading=v.a+Math.PI;
  for(let j=0;j<Hz;j++)step(t,v,0,false);
  assert.ok(v.s>0);
  assert.equal(v.splits.length,0);
});

test('Notebook Rally: ghost position interpolates across the angle seam and stops at the line', () => {
  const r={stride:6,ticks:12,path:[10,50,3130,20,20,-3130],splits:[1,2,6,9,12]};
  assert.ok(valid(r));
  const p=ghost(r,3);
  assert.equal(p.x,1.5);
  assert.equal(p.y,3.5);
  assert.ok(Math.abs(angle(p.a-Math.PI))<.001);
  assert.equal(ghost(r,r.ticks),null);
  assert.ok(!valid({...r,path:[]}));
  assert.ok(!valid({...r,splits:[0,0,0,0,12]}));
});
