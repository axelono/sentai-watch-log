import test from 'node:test';
import assert from 'node:assert/strict';
import { courses, build, car, step, finish, ghost, valid, Hz, angle } from '../arcade/notebook-rally/race.js';

// Recorded controller inputs, one per tenth of a second. L/R steer, . coasts,
// lowercase letters add the brake and _ brakes without steering.
const laps = [
  '........R.L.R..RR.R.RRR..R.R...RR..RR.R.R..R...R...R...R..RRR..RR..RR...R..RRR.R.RR....R....',
  '...RL.R.L.R.....R..R.RRrrrRR...RLLLLLLLL.RRRrrRRRRRR..RRR...RRR..lllLLL..R....RrrRRRRRRR.L..R...RRRR..RR......R.',
  '............RR__RRRRLLRR..LL..RRRRLLrrrrRR....RRRR......llLLLL..RRRRRRRRRR..RRRRRRRRRRllllLLLL....RRrrRRRR..RRRR....LL',
  '................R...RR.rrrRRRR...R..R.lllLLLLLL.R..RrrrRRRRRR.RRR.....LL.LLL...RRRRRRRRRRRRRRRRRRL.LlllLLLLLL.RRRrrrRRRRRR....R.....',
  '.......R.L.R.....R.RrrrR..RRR..R.Lll..lL.LL.R.RR.RRrrrRRRR..R.R...LllLL.LL.R..RR..RR_R.r.R..RrRR...LLLLL.R.RRRRRRRR.R.....R..',
  'RRRL..R....L...LL...RRRRRRRRRRRRR.LLLLLLLRRRRRRRRRRRLLL.LLLL.RRRRRRRRRRRR.L...L..L..L..R.RRRRRRRRRRRRLL.LL.RRRRR',
];

test('Notebook Rally: all six gold times are reachable using just steering and braking', () => {
  assert.equal(laps.length, courses.length);
  let boost = false, ink = false;
  for (const [i, inputs] of laps.entries()) {
    const track = build(i), v = car(track);
    const [gold,silver,bronze] = track.goals;
    assert.ok(gold < silver && silver < bronze);
    for (const button of inputs) {
      const direction = button.toUpperCase();
      for (let frame=0; frame<Hz/10; frame++) {
        step(track,v,direction==='L' ? -1 : direction==='R' ? 1 : 0, /[lr_]/.test(button));
        boost ||= v.ruler && v.speed>235;
        ink ||= v.wet>0;
      }
    }
    assert.ok(v.finished,track.name);
    assert.equal(v.splits.length,5);
    assert.ok(v.ticks<=gold*Hz,track.name);
    assert.ok(valid(finish(v)));
    const time = v.ticks;
    step(track,v,1,false);
    assert.equal(v.ticks,time);
  }
  assert.ok(boost && ink);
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
