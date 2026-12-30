import test from 'node:test';
import assert from 'node:assert/strict';
import { Tower, floors, scan, trace, id, samples, program, decoded, residue, totalEyes, totalBefore } from '../arcade/one-cell/tower.js';

const wait = (b, ticks) => { for (let i=0; i<ticks; i++) b.tick(.1); };
function walk(b, to, pulseAt) {
  b.go(to);
  for (let i=0; i<80 && (b.path.length || !b.still); i++) {
    if(i===pulseAt)assert.ok(b.pulse());
    b.tick(.1);
  }
  assert.equal(b.target, to);
  assert.ok(b.still);
}
// Recorded taps. Each tuple is [tile, delay, duration, pulse time, flower command].
// Times in tenths. Negative pulse times are before departure. Allow time to reach Link.
const routes=[
  [[46,0,12],[59,0,18,,0],[30,0,18],[12,0,15,,0],[3,0,3]],
  [[58,6,12,-5],[46,0,15,,0],[40,14,15],[44,4,20,,1],[26,0,6]],
  [[57,8,12,-5],[55,2,15,,1],[61,10,26,,1],[39,2,20],[13,0,20,,1],[4,0,3]],
  [[74,6,12],[54,0,15,,1],[74,0,15],[32,0,26,-5,0],[15,0,12],[14,0,7],[17,0,18,,1],[8,0,3]],
  [[50,0,15,-5],[59,0,7],[61,8,15,,1],[55,16,26,-5,1],[30,12,18],[2,0,20,,0],[52,22,36,-5],[6,2,20,,1],[4,0,6]],
  [[64,8,7],[68,0,20,,1],[42,6,15],[51,4,7],[53,0,15,,1],[44,10,7],[37,0,28,-5,1],[23,14,20],[5,0,15,,0],[4,0,3]],
  [[66,0,10,-5],[55,6,18,,1],[46,0,7],[61,0,23,,1],[40,6,18],[4,22,31,11,0]]
];
function play(b,taps){
  for(const [goal,delay,d,pulse,aim] of taps){
    wait(b,delay);
    if(pulse<0){assert.ok(b.pulse());assert.equal(b.pulse(),false);wait(b,-pulse);}
    b.go(goal);
    for(let i=0;i<d;i++){
      if(i===pulse)assert.ok(b.pulse());
      b.tick(.1);
    }
    assert.equal(b.target,goal);
    assert.ok(b.still);
    if(aim==null)continue;
    assert.ok(b.link());
    const {eye,pair,buds}=b.puzzle;
    assert.ok(eye.stolen.length);
    assert.equal(pair[1],eye.stolen[0].step);
    assert.equal(pair[0],(pair[1]+eye.pattern.length-1)%eye.pattern.length);
    assert.ok(buds.filter(i=>i>=0).length>=2);
    const next=program(eye)[(pair[1]+1)%eye.pattern.length];
    b.answer(next);
    assert.ok(b.puzzle.redirect);
    b.answer(next);
    assert.ok(!eye.ally);
    b.answer(aim);
    assert.ok(eye.ally);
    assert.equal(eye.cover,buds[aim]);
    assert.ok(b.solid.has(eye.port)&&b.solid.has(eye.cover)&&!b.blocked(eye.cover));
    wait(b,6);
  }
}
test('One Cell: every replay has an unambiguous clockwise answer and honest live scan',()=>{
  for(let l=0;l<floors.length;l++)for(let seed=0;seed<4;seed++){
    const b=new Tower(l,seed);
    assert.equal(b.tiles.length,81);
    for(const e of b.eyes){
      assert.equal(b.tiles[e.port],'.');
      const pairs=new Set(),n=e.pattern.length;
      for(let i=0;i<n;i++){
        const s=scan(e,(i+.5+n-e.offset)*e.rate);
        assert.equal(s.step,i);
        assert.equal(s.code,+e.pattern[i]);
        assert.equal(s.closed,s.code===4);
        pairs.add(e.pattern[i]+e.pattern[(i+1)%n]);
      }
      assert.equal(pairs.size,n);
    }
  }
});

test('One Cell: all seven floors can be cleared with legal taps and no alerts',()=>{
  assert.equal(routes.length,floors.length);
  routes.forEach((taps,l)=>{
    const b=new Tower(l);
    assert.equal(b.count,totalBefore(l));
    wait(b,6);
    play(b,taps);
    assert.ok(b.done);
    assert.equal(b.caught+b.errors,0);
    if(l===6){assert.equal(b.count,totalEyes);assert.ok(b.blinking);}
    const score=b.score;wait(b,100);assert.equal(b.score,score);
  });
});

test('One Cell: camping or plotting a direct route to the pad cannot steal the first signal',()=>{
  const b=new Tower(),e=b.focus;
  wait(b,6);walk(b,e.port);wait(b,180);
  assert.equal(b.target,e.port);
  assert.equal(b.caught,0);
  assert.equal(samples(e),0);
  assert.ok(program(e).every(x=>x===null));
  assert.equal(b.link(),false);
});

test('One Cell: only fresh, distinct sweeps on distinct squares count on foot',()=>{
  const b=new Tower(2),e=b.focus;
  wait(b,18);
  const t=e.lane.find(tile=>residue(e,tile,b.time));
  assert.ok(t);
  assert.equal(residue(e,t,b.time+3),0);
  e.stolen.push({at:t.at,step:t.step,beat:t.beat});
  assert.equal(residue(e,{...t,at:t.at+1},b.time),0);
  assert.equal(residue(e,{...t,beat:t.beat+1},b.time),0);
  assert.ok(program(e).includes(null));
});

test('One Cell: wrong predictions leave the lock shut and preserve the stolen pair',()=>{
  const b=new Tower(),[a,z]=b.eyes;
  assert.equal(b.pulse(),false);
  wait(b,6);play(b,[routes[0][0]]);walk(b,a.port);
  assert.ok(b.link());
  const t=b.time;wait(b,10);assert.equal(b.time,t);
  b.answer((b.puzzle.next+1)%5);
  assert.equal(b.errors,1);
  assert.ok(!a.ally&&b.blocked(b.tiles.indexOf('a')));
  assert.deepEqual(b.route(z.port),[]);
  wait(b,14);assert.equal(b.target,b.start);assert.ok(decoded(a));
});

test('One Cell: the first ally in Forked roots determines which gate opens',()=>{
  for(const [name,taps] of [['B',routes[4].slice(0,3)],['A',[[49,6,12],[55,0,15,-5,2]]]]){
    const b=new Tower(4);
    wait(b,6);play(b,taps);
    assert.equal(b.blocked(b.tiles.indexOf('a')),name!=='A');
    assert.equal(b.blocked(b.tiles.indexOf('b')),name!=='B');
  }
});

test('One Cell: flowers on different sides of the piston change the available signal',()=>{
  for(const aim of [0,1]){
    const b=new Tower(1),[a,z]=b.eyes;
    wait(b,6);play(b,[routes[1][0],[46,0,15,,aim]]);
    wait(b,180);
    assert.equal(z.intercept?.at,aim===0?a.cover:undefined);
    assert.equal(samples(z),aim===0?1:0);
    assert.ok(!decoded(z));
  }
});

test('One Cell: rail, wall and petal shadows stop the ray at the actual obstacle', () => {
  const e={x:1,y:2};
  assert.equal(trace(e,0,7,new Set([id(4,2)])),2.5);
  assert.equal(trace(e,0,7,new Set(),{x:3,y:2}),1.22);
  assert.equal(trace(e,0,7,new Set(),{x:3,y:4}),7);
  const b=new Tower(1);
  const piston=b.tiles.indexOf('='),before=b.blocked(piston);
  b.tick(2);
  assert.notEqual(b.blocked(piston),before);
});

test('One Cell: detection after a conversion returns to the last sheltered pad', () => {
  const b=new Tower();
  wait(b,6);play(b,routes[0].slice(0,2));
  walk(b,id(3,3));
  const score=b.score;
  for(let i=0;i<160&&!b.caught;i++)b.tick(.05);
  assert.equal(b.caught,1);
  wait(b,14);
  assert.equal(b.target,b.eyes[0].port);
  assert.equal(b.seen,false);
  assert.equal(b.alive,1);
  assert.ok(b.score<score);
});

test('One Cell: a normal blink cannot open the Master Eye, even with both sentries converted', () => {
  const b=new Tower(6);
  wait(b,6);play(b,routes[6].slice(0,5));
  assert.ok(decoded(b.eyes[2]));
  // Isolate the lock from path timing.
  const e=b.eyes[2];
  b.target=e.port;b.x=4;b.y=0;
  for(let i=0;i<160&&(!e.scan.closed||b.cool);i++)wait(b,1);
  assert.ok(e.scan.closed);
  assert.equal(b.link(),false);
  assert.equal(b.done,false);
  b.pulse();wait(b,7);
  assert.ok(b.link());
  b.answer(b.puzzle.next);
  assert.equal(b.done,false);
});

test('One Cell: the second contact in Escapement requires the piston, even during a pulse', () => {
  const b=new Tower(1), [a,z]=b.eyes;
  wait(b,6);play(b,routes[1].slice(0,2));wait(b,70);
  const piston=b.tiles.indexOf('=');
  assert.ok(b.pulse());
  let open=false,closed=false;
  for(let i=0;i<40;i++){
    if(b.up(piston)){
      closed=true;
      assert.deepEqual(b.route(z.port),[]);
    }else{
      open=true;
      assert.ok(b.route(z.port).includes(piston));
    }
    wait(b,1);
  }
  assert.ok(open&&closed);
});

test('One Cell: both sentries are needed for either side of the iris', () => {
  for(const first of [0,1]){
    const b=new Tower(6),master=b.eyes[2];
    // Isolate line of sight and traversability at every piston phase.
    b.eyes[first].ally=true;
    b.eyes[first].born=0;
    for(let i=0;i<40;i++){
      b.time=i/10;
      b.updateWorld();
      assert.deepEqual(b.route(master.port),[]);
    }
    b.eyes[1-first].ally=true;
    b.eyes[1-first].born=0;
    b.updateWorld();
    for(const x of [2,6]){
      const refuge=id(x,3);
      assert.ok(b.route(refuge).length);
      assert.ok(b.cover.has(refuge));
      assert.ok(!b.blocked(refuge));
    }
  }
});
