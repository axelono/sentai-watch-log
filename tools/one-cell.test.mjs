import test from 'node:test';
import assert from 'node:assert/strict';
import { Tower, floors, scan, trace, id, totalEyes, totalBefore } from '../arcade/one-cell/tower.js';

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
function convert(b, e) {
  assert.ok(b.link());
  for (const i of e.holes) b.answer(Number(e.pattern[i]));
  assert.equal(e.ally, true);
}

test('One Cell: every monitor replays the same signal the lens uses, even on a new run', () => {
  for (let level=0; level<floors.length; level++) {
    const b = new Tower(level, 3);
    assert.equal(b.tiles.length,81);
    for (const e of b.eyes) {
      assert.equal(b.tiles[e.port], '.');
      assert.ok(e.holes.every(i=>i<e.pattern.length));
      for (let i=0; i<e.pattern.length; i++) {
        const s = scan(e,(i+.5+e.pattern.length-e.offset)*e.rate);
        assert.equal(s.step,i);
        assert.equal(s.code,+e.pattern[i]);
        assert.equal(s.closed,s.code===4);
      }
    }
  }
});

test('One Cell: all seven floors can be cleared with legal moves and no alerts', () => {
  // Each tap has a delay and an optional pulse time relative to departure, in tenths.
  // A negative pulse time lets the lure settle. For M, pulse while crossing the gates.
  const paths = [
    [['A',5],['B',11,-6]],
    [['A',6],['B',31,-6]],
    [['A',5],['B',5,0],['C',5]],
    [['A',7],['B',8,0],['C',15]],
    [['A',5],['B',18],['D',4,0],['C',6]],
    [['A',5],['B',5],['C',5],['D',22,0]],
    [['A',5,0],['B',47,-6],['M',35,7]]
  ];
  assert.equal(paths.length,floors.length);
  paths.forEach((steps, level) => {
    const b = new Tower(level);
    assert.equal(b.count,totalBefore(level));
    wait(b,6);
    for (const [name,delay=0,pulse] of steps) {
      const e = b.eyes.find(e=>e.name===name);
      wait(b,delay);
      if (pulse<0) {
        assert.ok(b.pulse());
        assert.equal(b.pulse(),false);
        wait(b,-pulse);
      }
      walk(b,e.port,pulse);
      wait(b,4); // Leave time to actually tap Link.
      if (name==='M') assert.ok(b.blinking);
      convert(b,e);
      wait(b,6);
    }
    if (b.tiles.includes('^')) {
      const lift=b.tiles.indexOf('^');
      assert.ok(b.route(lift).length<=5);
      walk(b,lift);
    }
    else assert.equal(b.count,totalEyes);
    assert.equal(b.caught,0);
    assert.equal(b.done,true);
    const result=b.score;
    wait(b,100);
    assert.equal(result,b.score);
  });
});

test('One Cell: a wrong splice leaves the gate shut, conversion makes permanent cover', () => {
  const b=new Tower(), [a,z]=b.eyes;
  assert.equal(b.link(),false);
  assert.equal(b.pulse(),false);
  wait(b,6);
  walk(b,a.port);
  assert.ok(b.link());
  const t=b.time;
  wait(b,10);
  assert.equal(b.time,t);
  b.answer((+a.pattern[a.holes[0]]+1)%5);
  assert.equal(b.errors,1);
  assert.ok(!a.ally);
  assert.ok(b.blocked(b.tiles.indexOf('a')));
  assert.deepEqual(b.route(z.port),[]);
  wait(b,14);
  assert.equal(b.target,b.start);
  walk(b,a.port);
  convert(b,a);
  assert.ok(b.route(z.port).length);
  assert.ok(b.solid.has(a.cover)&&b.solid.has(a.port));
  assert.ok(!b.blocked(a.cover));
  assert.ok(!b.blocked(a.port));
});

test('One Cell: the first ally in Forked roots determines which gate opens', () => {
  for (const name of ['A','B']) {
    const b=new Tower(4),e=b.eyes.find(e=>e.name===name);
    wait(b,6);
    walk(b,e.port);
    convert(b,e);
    assert.equal(b.blocked(b.tiles.indexOf('a')),name!=='A');
    assert.equal(b.blocked(b.tiles.indexOf('b')),name!=='B');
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
  wait(b,6);walk(b,b.eyes[0].port);convert(b,b.eyes[0]);
  walk(b,id(4,3));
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
  wait(b,6);
  for(const eye of b.eyes.slice(0,2)){
    walk(b,eye.port);convert(b,eye);wait(b,6);
  }
  // Isolate the lock from path timing.
  const e=b.eyes[2];
  b.target=e.port;b.x=4;b.y=0;
  b.time=(e.pattern.indexOf('4')+.25)*e.rate;b.updateWorld();
  assert.ok(e.scan.closed);
  assert.equal(b.link(),false);
  assert.equal(b.done,false);
  b.pulse();wait(b,7);
  assert.ok(b.link());
  b.answer(+e.pattern[e.holes[0]]);
  assert.equal(b.done,false);
});

test('One Cell: the second contact in Escapement requires the piston, even during a pulse', () => {
  const b=new Tower(1), [a,z]=b.eyes;
  wait(b,12);walk(b,a.port);convert(b,a);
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

test('One Cell: either last approach on Crossed signals passes through the first ally’s flower', () => {
  for(const [first,last] of [[1,2],[2,1]]){
    const b=new Tower(2);
    wait(b,11);walk(b,b.eyes[0].port);convert(b,b.eyes[0]);
    wait(b,15);b.pulse();walk(b,b.eyes[first].port);convert(b,b.eyes[first]);
    const cover=b.eyes[first].cover;
    assert.ok(b.route(b.eyes[last].port).includes(cover));
    assert.ok(b.cover.has(cover));
    assert.ok(b.solid.has(cover));
  }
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
