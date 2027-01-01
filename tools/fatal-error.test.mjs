import test from 'node:test';
import assert from 'node:assert/strict';
import {Desktop,inside,step,display} from '../arcade/fatal-error/kernel.js';
import {takeover,runPrograms,sectorLayout} from '../arcade/fatal-error/programs.js';

// Isolate single attacks, with the normal collision and movement clock.
function quiet(){
  const b=new Desktop();
  for(const k in b.next)b.next[k]=Infinity;
  b.windows.length=0;
  return b;
}
test('Fatal Error: only uptime scores and a third hit freezes it permanently',()=>{
  const b=quiet();
  b.advance(1.5);
  b.damage('Test');b.damage('Test');
  assert.equal(b.hp,2);
  b.advance(2);b.damage('Test');
  b.advance(2);b.damage('Test');
  assert.ok(b.dead);
  b.advance(15);
  assert.equal(display(b.time),'00:05.5');
  assert.equal(b.action('paint'),false);
  assert.equal(display(123.45),'02:03.4');
});
test('Fatal Error: the same inputs at 30, 60 and 120 Hz have identical contacts and uptime',()=>{
  const states=[30,60,120].map(hz=>{
    const b=new Desktop(720,570,42);
    for(let i=0;i<90*hz&&!b.dead;i++){
      const sec=Math.floor(i/hz);
      if(i===hz*4)b.action('min');
      if(i===hz*9)b.action('paint');
      b.advance(1/hz,sec%2?1:-1,sec%3-1);
    }
    return [b.ticks,b.player,b.hp,b.events,b.windows,b.pixels];
  });
  assert.deepEqual(states[0],states[1]);
  assert.deepEqual(states[1],states[2]);
});
test('Fatal Error: a window stops both the avatar and the salvo. Closing it opens both paths',()=>{
  const b=quiet(),p=b.player;
  const w=b.spawn(p.x,p.y-95,1);w.speed=0;
  const shoot=()=>b.shoot({x:p.x,y:p.y-180},Math.PI/2,200,'pink');
  shoot();b.advance(1,0,-1);
  assert.equal(b.hp,3);assert.equal(b.pixels.length,0);
  assert.ok(p.y>w.y+40&&!inside(p,w));
  assert.ok(b.action('close',w));
  assert.ok(!b.action('close',w));
  shoot();b.advance(.72,0,-1);
  assert.ok(p.y<w.y);assert.equal(b.hp,2);
});
test('Fatal Error: minimized windows return after five seconds and never close over the player',()=>{
  const b=quiet(),p=b.player,w=b.spawn(150,250,1);
  assert.ok(b.action('min'));
  b.advance(4.9);
  assert.ok(w.sleep>0&&w.sleep<.11);
  b.advance(.11);assert.equal(w.sleep,0);
  b.action('min');
  p.x=w.x;p.y=w.y;
  b.advance(5.05);
  assert.ok(w.sleep>0&&!inside(p,w));
  b.advance(3);assert.equal(w.sleep,0);
  assert.ok(!inside(p,w,12));
});
test('Fatal Error: Paint draws permeable cover that fades and has a cooldown',()=>{
  const b=quiet(),p=b.player;
  b.action('paint');b.advance(.65,1,0);
  assert.ok(b.ink.length>12);
  b.shoot({x:p.x-110,y:p.y},0,200,'gold');
  b.advance(.65);
  assert.equal(b.hp,3);assert.ok(p.x>470);
  b.advance(7);
  assert.equal(b.ink.length,0);
  assert.equal(b.action('paint'),false);
  b.advance(3.7);assert.ok(b.action('paint'));
});
test('Fatal Error: the cursor commits before the dive, and can be dodged, resisted or recycled',()=>{
  const miss=quiet();miss.pointer();miss.advance(1.05);
  const aim={...miss.cursor.target};miss.advance(.78,1,0);
  assert.ok(miss.player.x-aim.x>32&&!miss.cursor);
  for(const defence of ['pull','recycle','window','none']){
    const b=quiet();b.pointer();b.advance(1.8);
    assert.equal(b.cursor.mode,'drag');
    if(defence==='pull')b.advance(.62,-1,0);
    if(defence==='window')b.spawn(525,b.player.y,1);
    if(defence==='recycle'){
      b.shoot({x:b.player.x-40,y:b.player.y},0,200,'gold');
      assert.ok(b.action('bin'));
      assert.equal(b.action('bin'),false);
    }
    b.advance(2);
    assert.ok(!b.cursor);
    assert.equal(b.hp,defence==='none'?2:3,defence);
    assert.equal(b.pixels.length,0);
  }
});
test('Fatal Error: a countdown precedes icon shrapnel, and a covering window contains it',()=>{
  for(const covered of [false,true]){
    const b=quiet();
    b.corrupt();const i=b.icons.find(k=>k.fuse);
    if(covered)b.spawn(i.x+46,i.y,1).speed=0;
    b.advance(1.2);assert.equal(b.pixels.length,0);
    b.advance(.14);assert.equal(b.pixels.length,covered?0:12);
  }
});
test('Fatal Error: each 30-second takeover adds pressure, and the fight has no win state',()=>{
  const b=new Desktop();
  for(let i=0;i<5;i++){
    b.immune=35;
    b.advance(30-step);
    assert.equal(b.phase,i+1);
    b.advance(step);
    assert.equal(b.phase,i+2);
    assert.ok(b.windows.length<=8);
    assert.ok(b.pixels.length<500);
  }
  assert.equal(b.events.filter(e=>e.kind==='phase').length,5);
  assert.ok(b.windows.length>3&&!b.dead);
});
test('Fatal Error: phone rotation and sliding windows cannot crush or strand the courier',()=>{
  const b=new Desktop(470,872,191);
  b.immune=70;
  for(let i=0;i<60*30;i++){
    if(i%180===100)b.resize(...(b.w>500?[470,872]:[845,485]));
    b.advance(1/30,Math.sin(i*.074),Math.cos(i*.042));
    const {x,y}=b.player;
    assert.ok(x>=12&&x<=b.w-12&&y>=12&&y<=b.h-12);
    assert.ok(!b.windows.some(w=>inside(b.player,w,11.99)),'tick '+i);
  }
});

test('Fatal Error: closing cancels a hijack, minimizing delays it and restores a warning',()=>{
  for(const action of ['close','min']){
    const b=quiet(),w=b.spawn(200,225,1);w.speed=0;
    takeover(b);
    b.advance(1.66);
    assert.equal(w.job.app,'cd');
    assert.ok(w.job.left<.15);
    assert.ok(b.action(action));
    b.advance(5.85);
    assert.ok(!b.pixels.length);
    b.advance(.24);
    assert.equal(b.pixels.length,action==='min'?3:0);
    assert.equal(b.events.filter(e=>e.kind==='launch').length,action==='min'?1:0);
  }
});
test('Fatal Error: an ejected CD can ricochet back into the same window',()=>{
  const b=quiet(),w=b.spawn(460,255,1);w.speed=0;
  b.player.x=640;b.player.y=w.y;
  takeover(b);b.advance(1.85);
  const disc=b.pixels.find(p=>p.type==='cd'&&p.vy===0);
  assert.equal(disc.source,w.id);
  b.player.y=500;
  b.advance(1.4);
  assert.equal(disc.source,null);
  assert.ok(disc.vx<0&&b.pixels.includes(disc));
  b.advance(1);
  assert.ok(!b.pixels.includes(disc)&&disc.x>w.x+w.w/2);
  assert.equal(b.hp,3);
});
test('Fatal Error: flagged tiles detonate in sequence unless covered, painted or recycled',()=>{
  for(const counter of ['wait','dodge','paint','bin','window']){
    const b=quiet();b.spawn(248,196,1).speed=0;
    b.sequence=1;takeover(b);
    b.advance(2.1);
    assert.equal(b.pixels.length,3);
    assert.equal(b.hp,3);
    if(counter==='paint'||counter==='bin')b.action(counter);
    const x=b.player.x,y=b.player.y;
    const walk=counter==='dodge'||counter==='window';
    b.advance(.48,walk?1:0,walk?-1:0);
    if(counter==='window')b.spawn(x,y,1).speed=0;
    b.advance(.43);
    assert.equal(b.hp,counter==='wait'?2:3);
    assert.equal(b.pixels.filter(s=>s.type==='gold').length,counter==='dodge'?4:0);
    if(counter==='wait')assert.equal(b.pixels.filter(s=>s.type==='mine').length,2);
  }
});
test('Fatal Error: the Defrag lane is four sectors wide and matches the warning on both axes',()=>{
  for(const [w,h] of [[840,490],[450,910]]){
    const b=quiet();
    b.resize(w,h);
    const host=b.spawn(210,245,1);
    b.ticks=30/step;takeover(b);
    assert.equal(host.job.app,'disk');
    const {vertical,pitch,count,center,inset}=sectorLayout(b,host.job);
    assert.equal(vertical,h>w);
    runPrograms(b,2);
    assert.equal(b.pixels.length,count-4);
    for(const s of b.pixels){
      assert.equal(s.type,'sector');
      assert.equal(vertical?s.y:s.x,inset);
      assert.ok(Math.abs((vertical?s.x:s.y)/pitch-center)>2);
    }
  }
});
test('Fatal Error: Solitaire deals four different suits with gravity and finite bounces',()=>{
  const b=quiet(),host=b.spawn(150,286,1);
  b.ticks=60/step;takeover(b);
  assert.equal(host.job.app,'cards');
  runPrograms(b,2);
  const cards=b.pixels.slice();
  assert.deepEqual(cards.map(s=>s.suit),[0,1,2,3]);
  assert.equal(new Set(cards.map(s=>s.vy)).size,4);
  const original=cards[0].vy;
  b.windows=[];b.immune=10;
  for(let i=0;i<.5/step;i++)b.advancePixels();
  assert.ok(cards[0].vy>original&&cards[0].y<host.y);
  for(let i=0;i<6/step;i++)b.advancePixels();
  assert.ok(cards.every(s=>s.bouncedAt>0));
  assert.equal(b.pixels.length,0);
});
test('Fatal Error: late waves split between hosts with staggered releases and independent counters',()=>{
  const b=quiet(),a=b.spawn(130,185,1),z=b.spawn(420,300,1);
  b.ticks=90/step;takeover(b);
  assert.equal(a.job.app,'disk');assert.equal(z.job.app,'cards');
  assert.ok(b.action('close',a));
  runPrograms(b,1.95);
  assert.equal(b.pixels.length,0);
  runPrograms(b,.75);
  assert.ok(b.pixels.length===4&&b.pixels.every(s=>s.type==='card'));
  takeover(b);
  assert.equal(z.job.app,'cd');
});
