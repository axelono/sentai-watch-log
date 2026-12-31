import test from 'node:test';
import assert from 'node:assert/strict';
import {City, calls, bridges, route, shift, step, eruption, population, incident, present} from '../arcade/dispatch-55/dispatch.js';

// Hold other calls for isolated rescue drills. Travel, crews, deadlines
// and scoring always use the production clock.
function drill(id){
  const b=new City(), c=incident(id);
  b.active=[c];b.next=calls.length;
  return [b,c];
}

test('Dispatch 55: six seconds of warning permit staging, but no scoring before impact',()=>{
  const b=new City();
  b.advance(9);
  const c=b.active[1];
  assert.equal(c.start-b.time,6);
  assert.ok(c.incoming);
  b.order(1,c);b.order(4,c);
  b.advance(6-step);
  assert.ok(present(b,c,1)&&present(b,c,4));
  assert.equal(c.remaining,c.total);
  b.advance(1);
  assert.ok(!c.incoming);
  assert.equal(c.remaining,c.total-1);
  assert.equal(b.saved,1);
});

test('Dispatch 55: the Engine leaves a safe site, but removing support stops the evacuation',()=>{
  const [b,c]=drill(10), other=incident(1);
  b.active.push(other);
  for(const i of [1,0,4])assert.ok(b.order(i,c));
  b.advance(10);
  assert.equal(b.team[0].call,null);
  assert.ok(b.saved>0&&c.remaining);
  const saved=b.saved;
  assert.equal(b.order(0,c),false);
  assert.ok(b.order(1,other));
  b.advance(5);
  assert.equal(b.saved,saved);
  b.order(1,c);b.advance(15);
  assert.equal(b.saved,c.total);
  assert.equal(b.cleared,1);
});

test('Dispatch 55: ground crews need a cleared approach, but Air can bypass rubble',()=>{
  for(const lift of [true,false]){
    const [b,c]=drill(2);
    b.order(4,c);b.advance(5);
    assert.ok(present(b,c,4)&&!b.saved);
    b.order(lift?2:3,c);
    b.advance(15);
    assert.equal(b.saved,c.total);
    assert.equal(c.road>0,lift);
  }
});

test('Dispatch 55: wind slows the helicopter and fans unattended flames',()=>{
  const make=wind=>{
    const [b,c]=drill(0);b.wind=wind;
    b.order(2,c);b.advance(.5);
    const distance=b.team[2].f;b.advance(5);
    return [distance,c.fire,b.hazards.size];
  };
  const calm=make(0),windy=make(10);
  assert.ok(windy[0]<calm[0]&&windy[1]>calm[1]);
  assert.equal(windy[2],1);
  assert.equal(calm[2],0);
});

test('Dispatch 55: trucks take the one open bridge while the other two are out',()=>{
  for(const open of bridges){
    const closed=new Set(bridges.filter(n=>n!==open));
    const path=[17,...route(17,2,closed,new Set())];
    const i=path.indexOf(open+5);
    assert.ok(i>=0&&path[i+1]===open);
    assert.equal(path.at(-1),2);
  }
});

test('Dispatch 55: no missed calls or overlapping shortcuts, even if the dispatcher does nothing',()=>{
  const b=new City();
  let peak=0;
  while(!b.done){
    b.advance(step);
    const slots=b.active.map(c=>c.slot);
    assert.ok(!slots.includes(-1)&&new Set(slots).size===slots.length);
    assert.equal(new Set(b.active.map(c=>c.site)).size,slots.length);
    assert.ok(b.closed.size<3);
    peak=Math.max(peak,slots.length);
  }
  assert.equal(peak,6);
  assert.equal(b.history.length,calls.length);
  assert.equal(b.saved,0);
  assert.equal(b.events.filter(e=>e.type==='eruption').length,1);
  assert.deepEqual(new Set(b.history.filter(c=>c.start>=eruption).map(c=>c.element)),new Set([0,1,2,3]));
  b.advance(30);
  assert.equal(b.time,shift);
});

test('Dispatch 55: an achievable perfect shift, one order at a time, with no bonus points',()=>{
  // A route through the authored night. Each digit chooses road, air or
  // both for a call. The dispatcher only reacts to currently visible pins.
  const plan='0010010101010101201020222012020101012210';
  const b=new City();
  while(!b.done){
    dispatch:for(const c of b.active){
      const transport=[[3,4],[2],[3,4,2]][plan[c.id]];
      for(const i of [0,1,...transport]){
        if(!b.team[i].call&&b.order(i,c))break dispatch;
      }
    }
    b.advance(.9);
  }
  assert.equal(b.cleared,calls.length);
  assert.equal(b.saved,population);
  assert.ok(!b.active.length);
  assert.equal(b.order(0,b.history[0]),false);
});
