import test from 'node:test';
import assert from 'node:assert/strict';
import {Desktop,inside,step,display} from '../arcade/fatal-error/kernel.js';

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
