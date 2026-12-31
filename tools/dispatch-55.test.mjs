import {evacuation,readyCue,responseGroups,estimate,obstacles,briefing} from '../arcade/dispatch-55/briefing.js';
import test from 'node:test';
import {hospital, gate, power, station, airport, flood, arrival} from '../arcade/dispatch-55/district.js';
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
    b.order(2,c);b.advance(.25);
    const distance=b.team[2].f;b.advance(5.25);
    return [distance,c.fire,b.hazards.size];
  };
  const calm=make(0),windy=make(10);
  assert.ok(windy[0]<calm[0]&&windy[1]>calm[1]);
  assert.equal(windy[2],2); // wind carries a second fire across the river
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
  assert.equal(peak,5); // no power leaves only two seconds of radar
  assert.equal(b.warning,2);
  assert.equal(b.offline.size,5);
  assert.equal(b.history.length,calls.length);
  assert.equal(b.saved,0);
  assert.equal(b.events.filter(e=>e.type==='eruption').length,1);
  assert.deepEqual(new Set(b.history.filter(c=>c.start>=eruption).map(c=>c.element)),new Set([0,1,2,3]));
  b.advance(30);
  assert.equal(b.time,shift);
});

// One idle crew per decision. Both mobile policies take the oldest visible
// call. The deliberate route saves orders by flying over blocked entrances.
function playShift(seconds,{stage=true,bypass=false,skip,plan,delay=0}={}){
  const b=new City();
  b.advance(delay);
  while(!b.done){
    dispatch:for(const c of b.active){
      if((!stage&&c.incoming)||c.id===skip)continue;
      const air=b.team[2].call===c;
      const assigned=air||b.team[4].call===c;
      const rescue=assigned?[]:c.road?[2,4]:[4,2];
      const transport=plan?transports[plan[c.id]]:
        bypass&&c.road?(assigned?[]:[2]):[...(c.road&&!air?[3]:[]),...rescue];
      for(const i of [0,1,...transport]){
        if(!b.team[i].call&&b.order(i,c))break dispatch;
      }
    }
    b.advance(seconds);
  }
  return b;
}

test('Dispatch 55: mobile pace leaves room for mistakes and rewards bypassing rubble',()=>{
  for(const seconds of [4,5]){
    for(let delay=0;delay<seconds;delay++){
      assert.ok(playShift(seconds,{stage:false,delay}).saved>=260);
    }
  }
  const basic=playShift(5),deliberate=playShift(5,{bypass:true});
  assert.ok(basic.saved>=300);
  assert.ok(deliberate.saved>=basic.saved+35);
  assert.ok(deliberate.history.some(c=>c.start>=eruption&&!c.remaining));
});

test('Dispatch 55: losing the first Power call still allows recovery at five seconds per order',()=>{
  const b=playShift(5,{skip:3});
  assert.deepEqual(b.events.filter(e=>e.site===power&&['offline','online'].includes(e.type))
    .map(e=>e.type),['offline','online']);
  assert.equal(b.warning,6);
  assert.ok(b.saved>=300);
  assert.ok(playShift(5,{skip:9,bypass:true}).saved>=280);
});

// Each digit picks a transport order for one visible call.
const transports=[[3,4],[2],[3,4,2],[4,2],[2,3,4],[4]];
test('Dispatch 55: a perfect shift remains achievable',()=>{
  const b=playShift(1.5,{plan:'0010010102230234220424320424025101501022'});
  assert.equal(calls.length,40);
  assert.equal(population,437);
  assert.equal(b.cleared,calls.length);
  assert.equal(b.saved,population);
  assert.ok(!b.active.length);
  assert.equal(b.order(0,b.history[0]),false);
});

test('Dispatch 55: a refinery blast jumps two streets unless crews cut a firebreak',()=>{
  for(const paired of [false,true]){
    const [b,c]=drill(23);
    c.start=0;
    b.advance(5);
    b.team[0].node=b.team[3].node=c.site;
    b.order(0,c);
    if(paired)b.order(3,c);
    b.advance(2.5);
    assert.equal(b.offline.has(station),!paired);
    assert.equal(b.hazards.has(18),!paired);
    assert.equal(!!c.break,paired);
  }
});

test('Dispatch 55: lost facilities affect other sites and a later save restores service',()=>{
  const [b,c]=drill(3);
  c.left=step;b.advance(step);
  assert.ok(b.offline.has(power));assert.equal(b.warning,2);
  const next=incident(22);
  b.active.push(next);
  b.order(1,next);b.order(4,next);b.advance(16);
  assert.equal(b.warning,6);
  const [south,quay]=drill(0);
  flood(south,0);assert.equal(quay.road,0);
  south.offline.add(gate);flood(south,1);
  assert.equal(quay.road,5);
});

test('Dispatch 55: intact services speed final-minute responses with identical orders',()=>{
  function compare(lost){
    const [b,c]=drill(32);
    b.time=eruption;b.ticks=b.time/step;
    if(lost)b.offline=new Set([station,hospital,airport]);
    for(const i of [1,0,2,4])b.order(i,c);
    b.advance(.25);
    const f=b.team[2].f;
    b.advance(5);
    const fire=c.fire;
    b.advance(5);
    return {f,fire,total:b.saved};
  }
  const up=compare(false),down=compare(true);
  assert.ok(up.f>down.f&&up.fire<down.fire&&up.total>down.total);
});

test('Dispatch 55: a fallen tower cuts the span until both crews finish the rebuild',()=>{
  const [b,c]=drill(1);
  c.left=step;b.advance(step);
  const [job]=b.repairs.values();
  assert.equal(b.closed.get(job.site),Infinity);
  b.order(1,job);b.advance(12);
  assert.equal(job.left,4);
  b.order(3,job);b.advance(3);
  assert.equal(b.repairs.size,1);
  b.advance(6);
  assert.equal(b.repairs.size,0);
  assert.equal(b.closed.size,0);
  assert.equal(b.cleared,0);
  assert.ok(b.team.every(u=>!u.call));
});

test('Dispatch 55: volcanic evacuation clocks expire when their street is engulfed',()=>{
  const b=new City();
  b.advance(eruption+21);
  assert.ok(b.lava.has(7)&&b.surge.breached);
  b.advance(shift-b.time);
  for(const c of b.history.filter(c=>c.start>=eruption&&arrival.has(c.site))){
    assert.equal(c.end,eruption+arrival.get(c.site));
  }
});

test('Dispatch 55: selected-call estimates replay travel and rescue without issuing live orders',()=>{
  const b=new City();
  const c=b.active[0],before=structuredClone({...b});
  const arrivals={};
  const predicted=estimate(b,c,[0,4],arrivals);
  assert.deepEqual({...b},before);
  b.order(0,c);b.order(4,c);
  while(!present(b,c,4))b.advance(step);
  assert.equal(arrivals[4],Math.ceil(b.time));
  while(!c.end)b.advance(step);
  assert.equal(predicted,'~'+Math.ceil(c.end)+'s');
});

test('Dispatch 55: access blocks and real route penalties have distinct readouts',()=>{
  const [b,c]=drill(21);
  c.start=0;
  assert.deepEqual(obstacles(c),['Rubble']);
  assert.equal(briefing(b,c).lines[2],'');
  b.offline.add(gate);flood(b,0);
  assert.deepEqual(obstacles(c),['Flood']);
  b.hazards.add(c.site);b.lava.add(c.site);
  assert.match(briefing(b,c).lines[2],/Lava/);
});

test('Dispatch 55: beacon separates safety crews from alternative rescue teams',()=>{
  const [b,c]=drill(10);
  const groups=responseGroups(b,c);
  assert.deepEqual(groups.required,[0,1]);
  assert.deepEqual(groups.access,[4]);
  c.risk=true; // optional firebreak
  assert.deepEqual(responseGroups(b,c).access,[4]);
  c.road=4;
  assert.deepEqual(responseGroups(b,c).access,[3,4]);
  const other=incident(2);
  b.active.push(other);
  assert.equal(groups.state(2),'free');
  b.order(2,other);
  assert.equal(groups.state(2),'busy');
  b.order(2,c);
  assert.equal(groups.state(2),'here');
  b.order(3,c);
  assert.equal(groups.state(3),'here');
  assert.equal(groups.state(4),'free');
  assert.deepEqual(responseGroups(b,other).access,[3,4]);
});

test('Dispatch 55: release cues follow each job once, including simultaneous returns',()=>{
  const [b,c]=drill(0),ready=readyCue();
  const engine=b.team[0],air=b.team[2],medic=b.team[4];
  b.order(0,c);
  assert.ok(!ready(engine,0));
  b.advance(6);
  assert.ok(ready(engine,b.time));
  assert.equal(evacuation(b,c),'waiting');
  for(const u of [air,medic]){
    b.order(u.id,c);
    assert.ok(!ready(u,b.time));
  }
  b.advance(5);
  assert.equal(evacuation(b,c),'');
  assert.ok(!ready(engine,b.time));
  for(const u of [air,medic])assert.ok(ready(u,b.time));
  const next=incident(4);
  b.active.push(next);
  b.order(0,next);
  assert.ok(!ready(engine,b.time));
  b.advance(10);
  assert.ok(ready(engine,b.time));
  assert.ok(!ready(medic,b.time));
});

test('Dispatch 55: redirection, unfinished travel and timed-out calls do not flash ready',()=>{
  const [b,c]=drill(0),ready=readyCue(),u=b.team[0],next=incident(4);
  b.active.push(next);
  b.order(0,c);assert.ok(!ready(u,0));
  b.order(0,next);assert.ok(!ready(u,0));
  next.left=step;
  b.advance(step);
  assert.ok(!u.call&&u.to!==null&&!ready(u,b.time));
  b.advance(5);
  assert.ok(!ready(u,b.time));
});

test('Dispatch 55: evacuation follows support, changing access and diverted rescue crews',()=>{
  const [b,c]=drill(1),other=incident(10);
  b.active.push(other);
  b.order(1,c);
  assert.equal(evacuation(b,c),'');
  b.advance(6);
  assert.equal(evacuation(b,c),'waiting');
  b.order(4,c);
  assert.equal(evacuation(b,c),'covered');
  c.road=4;
  assert.equal(evacuation(b,c),'waiting');
  b.order(2,c);
  assert.equal(evacuation(b,c),'covered');
  b.order(2,other);
  assert.equal(evacuation(b,c),'waiting');
  b.order(3,c);
  assert.equal(evacuation(b,c),'covered');
  b.order(1,other);
  assert.equal(evacuation(b,c),'');
});
