import test from 'node:test';
import assert from 'node:assert/strict';
import { Tower, floors, scan, trace, id, samples, program, decoded, residue, totalEyes, totalBefore } from '../arcade/one-cell/tower.js';

const wait = (b, ticks) => { for (let i=0; i<ticks; i++) b.tick(.1); };
function walk(b,to){
  b.go(to);
  for(let i=0;i<80&&(b.path.length||!b.still);i++)b.tick(.1);
  assert.equal(b.target,to);
  assert.ok(b.still);
}

// Recorded legal taps at 300 ms intervals. Numbers are tile indices,
// negatives wait that many intervals. Arrays link with [eye, prediction,
// zero-based beat, effect]. The last link releases the lift immediately.
const routes=[
  [64,55,46,47,48,49,50,59,['A',1,1,'bloom'],-11,50,49,48,39,30,29,30,31,22,13,12,['B',1],3],
  [-3,68,67,58,57,56,55,46,['A',1,3,'bloom'],37,38,39,40,41,42,33,34,35,44,['B',4],35,26],
  [-2,67,58,-1,49,58,67,68,69,68,59,58,57,66,65,64,55,['A',0,1,'lure'],46,47,48,49,50,51,52,61,['B',1,3,'bloom'],52,51,50,49,48,49,50,41,32,23,14,13,['C',3],4],
  [-3,76,75,74,65,64,63,54,['A',0,0,'hold'],-8,63,64,65,56,47,38,-6,39,-3,30,29,30,39,40,41,32,['B',2,3,'bloom'],-15,33,24,15,6,7,8,17,['C',1],8],
  [75,66,57,48,47,46,55,-2,54,45,46,47,48,57,66,75,76,77,78,79,70,61,['B',1,1,'bloom'],-1,52,51,50,49,48,47,46,55,['A',1,1,'hold'],-20,46,-2,37,28,29,20,19,10,1,2,['C',4,2,'bloom'],-11,1,10,19,28,37,-10,46,47,48,49,50,51,52,43,34,33,34,25,16,7,6,['D',1],5,4],
  [-3,64,-1,73,74,75,76,77,68,['A',2,4,'bloom'],-1,69,60,51,50,-7,51,42,43,44,53,['B',3,3,'bloom'],44,43,42,41,40,39,48,47,46,37,['C',1,3,'hold'],-15,28,19,20,21,22,23,-2,24,-7,23,24,15,6,5,['D',4],4],
  [-1,75,66,57,58,-1,57,66,65,74,73,72,63,54,55,['A',1,2,'anchor'],46,-1,47,48,49,58,59,50,51,52,61,['B',2,4,'anchor'],-2,52,51,50,49,48,47,38,29,38,47,48,57,58,59,50,51,42,33,-14,42,51,50,49,48,47,38,29,20,11,2,3,4,['M',[0,2]]]
];
function play(b,taps,hz=20){
  for(const move of taps){
    if(Array.isArray(move)){
      const [name,commands,slot,action]=move;
      const [answer,reverse]=[commands].flat();
      assert.ok(b.link(),b.floor.title+' link '+name);
      const {eye,pair}=b.puzzle;
      assert.equal(eye.name,name);
      assert.equal(pair[1],eye.stolen[0].step);
      assert.equal(program(eye)[(pair[1]+1)%b.period],answer);
      b.answer(answer);
      if(name==='M'){
        assert.equal(b.puzzle.reverse,true);
        assert.equal(program(eye).at(b.puzzle.pair[1]-1),reverse);
        b.answer(reverse);
      }
      if(action){
        assert.ok(b.puzzle.solved);
        assert.equal(eye.ally,false);
        assert.ok(b.schedule(eye,slot,action));
      }
      assert.ok(eye.ally&&b.cover.has(eye.port));
    }else if(move>=0)b.go(move);
    for(let k=0;k<.3*hz*(move<0?-move:1);k++)b.tick(1/hz);
    if(move>=0)assert.equal(b.target,move,b.floor.title+' tile '+move);
    assert.ok(b.still&&!b.caught&&!b.errors,b.floor.title+' after '+move);
  }
}
function after(level,links=1){
  const b=new Tower(level);wait(b,6);
  let remaining=links;
  const end=routes[level].findIndex(m=>Array.isArray(m)&&!--remaining);
  play(b,routes[level].slice(0,end+1));
  return b;
}

test('One Cell: every replay has an unambiguous clockwise answer and honest live scan',()=>{
  for(let l=0;l<floors.length;l++)for(let seed=0;seed<floors[l].eyes.A.pattern.length;seed++){
    const b=new Tower(l,seed);
    assert.equal(b.tiles.length,81);
    for(const e of b.eyes){
      assert.equal(b.tiles[e.port],'.');
      const pairs=new Set(),n=e.pattern.length;
      for(let i=0;i<n;i++){
        assert.equal(e.rate,b.rate);assert.equal(n,b.period);
        const s=scan(e,(i+.5+n)*b.rate);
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
    if(l===6){assert.equal(b.count,totalEyes);assert.equal(b.roots,2);}
    const score=b.score;wait(b,100);assert.equal(b.score,score);
  });
});

test('One Cell: camping or plotting a direct route to the pad cannot steal the first signal',()=>{
  const b=new Tower(),e=b.focus;
  wait(b,10);walk(b,e.port);wait(b,180);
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

test('One Cell: entrance blocks live and forecast beams for every floor and replay offset',()=>{
  for(const [l,f] of floors.entries()){
    for(let seed=0;seed<f.eyes.A.pattern.length;seed++){
      const b=new Tower(l,seed);
      const safe=view=>{
        assert.ok(view.solid.has(view.start)&&!view.blocked(view.start),f.title);
        assert.ok(!view.seen&&!view.eyes.some(e=>e.scan.exposed),f.title);
      };
      safe(b);
      for(let step=0;step<b.period;step++)safe(b.forecast(step));
      for(let tick=0;tick<Math.ceil(b.period*b.rate*60);tick++){
        b.tick(1/60);safe(b);
      }
      assert.equal(b.seconds+b.steps+b.caught+b.alarm,0);
      assert.ok(b.eyes.every(e=>!samples(e)));
    }
  }
});

test('One Cell: fading exposure blocks harvesting and linking until the meter empties',()=>{
  const b=new Tower(),a=b.focus;
  wait(b,6);play(b,[64]);
  b.alarm=.7;
  walk(b,55);
  assert.ok(!b.seen&&b.alarm>0&&residue(a,a.tiles[55],b.time));
  assert.equal(samples(a),0);
  wait(b,5);
  // Hiding on a trail does not auto-collect it after cooling down.
  assert.equal(samples(a),0);
  const atPad=new Tower();
  wait(atPad,6);play(atPad,routes[0].slice(0,8));
  assert.ok(atPad.canLink);
  atPad.alarm=.1;
  assert.equal(atPad.link(),false);
  wait(atPad,1);assert.ok(atPad.link());
});

test('One Cell: detection destroys a captured program, cancels the route and loses the clean bonus once',()=>{
  const b=new Tower(),e=b.focus;
  wait(b,6);play(b,routes[0].slice(0,8));
  assert.ok(decoded(e));
  b.go(54);
  for(let n=0;n<180&&!b.stun;n++)b.tick(1/60);
  assert.equal(b.failure?.type,'caught');
  assert.equal(b.failure.lost,1);
  assert.equal(b.failure.cost,1260);
  assert.equal(b.path.length,0);
  assert.equal(samples(e),0);
  assert.ok(e.lane.every(cell=>!residue(e,cell,b.time)));
  wait(b,14);
  assert.equal(b.target,b.start);
  assert.ok(!b.seen&&b.caught===1);
  b.repel('caught');
  assert.equal(b.failure.cost,260);
});

test('One Cell: wrong predictions require a new theft and a different check on the same pad',()=>{
  const b=new Tower(),[a,z]=b.eyes;
  wait(b,6);play(b,routes[0].slice(0,8));
  assert.ok(b.link());
  const {next,pair}=b.puzzle;
  const t=b.time;wait(b,10);assert.equal(b.time,t);
  b.answer((next+1)%5);
  assert.equal(b.errors,1);
  assert.equal(b.failure.cost,200);
  assert.ok(!a.ally&&b.blocked(b.tiles.indexOf('a')));
  assert.deepEqual(b.route(z.port),[]);
  assert.ok(!decoded(a)&&program(a).every(s=>s===null));
  wait(b,15);assert.equal(b.target,b.start);
  assert.ok(!b.link());
  for(const m of routes[0].slice(0,8)){walk(b,m);}
  assert.ok(b.link());
  assert.notDeepEqual(b.puzzle.pair,pair);
  assert.notEqual(b.puzzle.next,next);
  b.answer(b.puzzle.next);
  assert.ok(b.schedule(a,1,'bloom'));
});

test('One Cell: only detection wipes unrelated samples, including flower intercepts',()=>{
  const b=after(1),[a,z]=b.eyes;
  wait(b,71);
  assert.ok(z.intercept);
  b.repel('caught');
  assert.equal(samples(z),0);
  assert.ok(a.ally&&a.slot===3&&a.action==='bloom');
  const c=new Tower(2);
  wait(c,6);
  play(c,routes[2].slice(0,routes[2].findIndex(Array.isArray)));
  const [first,other]=c.eyes,n=samples(other);
  assert.ok(n&&c.link());
  c.answer((c.puzzle.next+1)%5);
  assert.equal(samples(first),0);
  assert.equal(samples(other),n);
});

test('One Cell: a full turn repeats every row, including moving machinery',()=>{
  for(const [level,f] of floors.entries()){
    const b=new Tower(level);
    for(const shift of b.shutters.values())assert.equal(shift.length,b.period);
    for(let k=0;k<b.period;k++){
      b.time=(k+.62)*b.rate;b.updateWorld();
      const first=b.eyes.map(e=>e.scan.angle),rail=b.rail?.x,solid=b.solid;
      b.time+=b.rate*b.period;b.updateWorld();
      assert.deepEqual(b.eyes.map(e=>e.scan.angle),first,f.title);
      assert.deepEqual(b.solid,solid);
      if(rail!=null)assert.ok(Math.abs(b.rail.x-rail)<1e-8);
      const shifted=new Tower(level,1);
      shifted.time=(k+b.period-1+.62)*b.rate;shifted.updateWorld();
      assert.deepEqual(shifted.eyes.map(e=>e.scan.angle),first);
      assert.deepEqual(shifted.solid,solid);
      if(rail!=null)assert.ok(Math.abs(shifted.rail.x-rail)<1e-8);
    }
  }
});

test('One Cell: preview and draft wiring cannot advance play or collect signals',()=>{
  for(const level of [0,1,2,3,4,5,6]){
    const b=after(level),e=b.eyes.find(e=>e.ally);
    const before=structuredClone(b);
    for(let k=0;k<b.period;k++){
      const view=b.forecast(k);
      assert.equal(view.beat,k);
      const real=Object.assign(Object.create(Tower.prototype),structuredClone(b));
      real.time=view.time;real.updateWorld();
      assert.deepEqual(view.solid,real.solid);
      assert.deepEqual(view.rail,real.rail);
      assert.deepEqual(view.eyes.map(e=>e.scan),real.eyes.map(e=>e.scan));
      b.forecast(k,{name:e.name,slot:k,action:b.actions(e)[0]});
    }
    assert.deepEqual(structuredClone(b),before);
  }
});

test('One Cell: the first ally in Forked roots opens only its branch on the selected beat',()=>{
  const b=after(4),[a,z]=b.eyes;
  assert.ok(z.ally&&!a.ally);
  for(let i=0;i<b.period;i++){
    const view=b.forecast(i);
    assert.ok(a.gates.every(at=>view.blocked(at)));
    assert.ok(z.gates.every(at=>view.blocked(at)===(i!==z.slot)));
  }
  assert.ok(b.schedule(z,4,'hold'));
  assert.ok(!b.forecast(5).blocked(z.gates[0]));
  assert.ok(b.forecast(0).blocked(z.gates[0]));
  b.go(b.target-9);
  assert.equal(b.schedule(z,1,'hold'),false);
});

test('One Cell: two beats on the same circuit produce different crossings',()=>{
  const b=after(1),[a,z]=b.eyes,piston=b.tiles.indexOf('=');
  const gate=a.gates[0];
  assert.equal(trace({x:1,y:2},0,7,new Set([id(4,2)])),2.5);
  assert.equal(trace({x:1,y:2},0,7,new Set(),{x:3,y:2}),1.22);
  const now=b.forecast(3);
  assert.ok(!now.blocked(gate)&&now.cover.has(gate)&&!now.blocked(piston));
  assert.ok(now.route(42).includes(piston));
  assert.ok(now.route(z.port).includes(31));
  assert.ok(b.schedule(a,0,'bloom'));
  assert.deepEqual(b.forecast(3).route(z.port),[]);
  assert.ok(b.forecast(0).blocked(piston));
  assert.ok(b.schedule(a,0,'hold'));
  for(const k of [0,1]){
    const v=b.forecast(k);
    assert.ok(!v.cover.has(gate)&&v.route(42).includes(piston));
  }
});

test('One Cell: Bloom intercepts a real sweep and Lure only redirects one eye for its beat',()=>{
  const b=after(1),[a,z]=b.eyes;
  wait(b,71);
  assert.equal(z.intercept.source,a.name);
  assert.ok(a.buds.includes(z.intercept.at));
  assert.equal(samples(z),1);
  assert.ok(!decoded(z));
  const c=after(2);
  for(let i=0;i<c.period;i++){
    const v=c.forecast(i),active=v.eyes.filter(e=>e.scan.diverted);
    assert.deepEqual(active.map(e=>e.name),i===c.eyes[0].slot?['B']:[]);
  }
});

test('One Cell: detection returns to the living pad and preserves the converted ally',()=>{
  const b=after(0),[a]=b.eyes;
  while(!b.fires(a)||b.fraction>.1)b.tick(.05);
  walk(b,id(2,3));
  const score=b.score;
  for(let i=0;i<200&&!b.caught;i++)b.tick(.05);
  assert.equal(b.caught,1);wait(b,14);
  assert.equal(b.target,a.port);
  assert.equal(b.seen,false);
  assert.ok(a.ally&&decoded(a));
  assert.ok(b.score<score);
});

test('One Cell: both sentries and both physical anchors are needed for the rear approach',()=>{
  const b=after(6);
  for(let i=0;i<b.period;i++)assert.ok(b.forecast(i).blocked(id(2,4)));
  const c=after(6,2),[a,z,m]=c.eyes;
  assert.equal(c.roots,0);
  assert.equal(c.schedule(a,0,'anchor'),false);
  for(let i=0;i<c.period;i++){
    const v=c.forecast(i);
    assert.equal(v.blocked(a.root),i!==a.slot);
    assert.equal(v.blocked(z.root),i!==z.slot);
    assert.ok(v.blocked(id(2,2))&&v.blocked(id(6,2)));
    assert.equal(v.blinking,false);
    assert.deepEqual(v.route(m.port),[]);
  }
  const turns=routes[6];
  play(c,turns.slice(turns.findIndex(t=>t[0]==='B')+1,turns.indexOf(a.root)+1));
  assert.equal(c.roots,1);
  assert.equal(c.schedule(a,1,'anchor'),false);
  assert.ok(c.blocked(id(6,2)));
  play(c,turns.slice(turns.indexOf(a.root)+1,-1));
  assert.ok(c.blinking&&c.canLink);
  // A natural blink at the same pad doesn't release the lock.
  const natural=[...m.pattern].indexOf('4');
  // B can alternatively fire on beat 6, leaving the ordinary blink alone.
  const view=c.forecast(natural,{name:z.name,slot:5,action:"anchor"});
  assert.ok(view.eyes[2].scan.closed&&!view.blinking&&!view.canLink);
});

test('One Cell: the firing root holds the first lock and the other reverses the Master',()=>{
  const b=new Tower(6),m=b.eyes[2];
  wait(b,6);play(b,routes[6].slice(0,-1));
  const time=b.time;
  assert.ok(b.link());
  assert.equal(b.puzzle.grip.name,'B');
  b.puzzle.trace=true;
  b.answer(0);wait(b,30);
  assert.equal(b.time,time);
  assert.ok(!b.done&&!m.ally&&b.puzzle.trace);
  assert.equal(b.puzzle.grip.name,'A');
  assert.deepEqual(b.puzzle.pair,[2,1]);
  assert.equal(b.puzzle.next,2);
  b.answer(2);
  assert.ok(b.done&&m.ally);
  assert.equal(b.events.filter(e=>e.type==='finish').length,1);
});

test('One Cell: losing either grip requires a fresh theft and changed checks without losing roots',()=>{
  for(const reverse of [false,true]){
    const b=new Tower(6),m=b.eyes[2];
    wait(b,6);play(b,routes[6].slice(0,-1));
    assert.ok(b.link());
    const answer=b.puzzle.next;
    if(reverse)b.answer(answer);
    const missed=b.puzzle.next;
    b.answer((missed+1)%5);
    assert.equal(samples(m),0);
    assert.equal(b.roots,2);
    assert.ok(!b.done&&!b.puzzle&&!b.link());
    wait(b,15);
    assert.equal(b.target,b.eyes[1].port);
    for(const at of [52,51,42,33,24,15,6,5,4])walk(b,at);
    wait(b,18);
    assert.ok(b.link());
    assert.notEqual(b.puzzle.next,answer);
    b.answer(b.puzzle.next);
    if(reverse)assert.notEqual(b.puzzle.next,missed);
    assert.ok(b.puzzle.reverse);
    b.answer(b.puzzle.next);
    assert.ok(b.done);
  }
});

test('One Cell: the same taps resolve at the same contacts at 30, 60 and 120 Hz',()=>{
  for(const [level,taps] of routes.entries()){
    let first;
    for(const hz of [30,60,120]){
      const b=new Tower(level);
      wait(b,6);play(b,taps,hz);
      assert.ok(b.done);
      const result={time:b.time,steps:b.steps,events:b.events.map(e=>[e.type,e.eye?.name]),
        signals:b.eyes.map(e=>[e.stolen,e.intercept])};
      first??=result;
      assert.deepEqual(result,first,b.floor.title+' at '+hz+' Hz');
    }
  }
});

test('One Cell: the planning board catches an intercept during the turn into beat four',()=>{
  const b=after(1),view=b.forecast(3);
  assert.equal(view.contacts.get('B')?.source,'A');
  const mistimed=b.forecast(0,{name:'A',slot:0,action:'bloom'});
  assert.equal(mistimed.contacts.has('B'),false);
});

test('One Cell: Hold gets through the Crossed signals piston before the Lure window',()=>{
  const b=new Tower(2),r=routes[2],link=r.findIndex(Array.isArray),pad=r.indexOf(61);
  wait(b,6);play(b,r.slice(0,link));
  assert.ok(b.link());b.answer(0);
  assert.ok(b.schedule(b.eyes[0],0,'hold'));
  assert.ok(b.forecast(0).pistonOpen(51));
  assert.ok(!b.forecast(0,{name:'A',slot:1,action:'lure'}).pistonOpen(51));
  // Leave immediately and spend the saved interval on B's pad.
  play(b,r.slice(link+1,pad+1));wait(b,3);play(b,r.slice(pad+1));
  assert.ok(b.done);
});

test('One Cell: C opens the shortcut to D with cover or a two-beat window',()=>{
  const r=routes[4],link=r.findIndex(m=>m[0]==='C');
  const b=after(4,3);
  assert.ok(b.forecast(2).cover.has(25));
  assert.ok(b.forecast(2,{name:'C',slot:3,action:'lure'}).blocked(25));
  for(const slot of [1,2]){
    const c=new Tower(4);wait(c,6);
    play(c,r.map((m,i)=>i===link?['C',4,slot,'hold']:m));
    assert.ok(c.done);
  }
});

test('One Cell: Lure lets three spaced taps reach D during a later crossing',()=>{
  const b=new Tower(4),r=routes[4],link=r.findIndex(m=>m[0]==='C');
  wait(b,6);
  play(b,r.slice(0,r.indexOf(33)).map((m,i)=>i===link?['C',4,2,'lure']:m));
  assert.ok(b.forecast(2).eyes[3].scan.diverted);
  for(const [tile,ticks] of [[33,6],[16,8],[6,10]]){
    b.go(tile);wait(b,ticks);
    assert.ok(b.still&&b.target===tile&&!b.caught);
  }
  play(b,[['D',1],5,4]);
  assert.ok(b.done);
});

// Each variation shares the opening and link checks of the main recording.
function variation(level,from,until,replacement){
  const b=new Tower(level),r=routes[level];
  assert.ok(from>=0&&until>from);
  wait(b,6);
  play(b,[...r.slice(0,from),...replacement,...r.slice(until)]);
  assert.ok(b.done);
  return b;
}

test('One Cell: the second First pulse gate gives a covered approach from the right',()=>{
  const b=after(0),r=routes[0],view=b.forecast(1);
  for(const tile of [39,40,30,31])assert.ok(view.cover.has(tile));
  for(const delay of [13,14,15]){
    variation(0,r.indexOf(-11),r.length-1,[-delay,50,49,40,31,30,29,30,31,22,13,12,['B',4]]);
  }
});

test('One Cell: Escapement still clears after missing the piston window',()=>{
  const r=routes[1];
  variation(1,r.indexOf(41),r.indexOf(33),[-4,31,32]);
});

test('One Cell: the blind train allows a wider departure window with Hold',()=>{
  const r=routes[3],link=r.findIndex(m=>m[0]==='B');
  for(const delay of [13,14,15,16]){
    variation(3,link,link+2,[['B',2,2,'hold'],-delay]);
  }
});

test('One Cell: wait on the island between pistons instead of holding both open',()=>{
  const r=routes[5],link=r.findIndex(m=>m[0]==='C');
  for(const action of ['lure','bloom']){
    variation(5,link,r.indexOf(24),[['C',1,3,action],-15,28,19,20,21,22,-5,23]);
  }
});

test('One Cell: the right approach can wait on the pad for A to lead instead of B',()=>{
  const r=routes[6];
  for(const delay of [6,7,8]){
    variation(6,r.indexOf(-14),r.length,[-delay,24,15,6,5,4,delay-13,['M',[0,3]]]);
  }
});
