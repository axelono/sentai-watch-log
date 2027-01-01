import assert from 'node:assert/strict';
import test from 'node:test';
import {levels,hardLevels,elbow,rotate,N,E,S,W} from '../arcade/short-circuit/boards.js';
import {Circuit} from '../arcade/short-circuit/power.js';

const boards=[...levels,...hardLevels];

// Solve with player actions. A reference wiring would be useless if a
// necessary bend were missing or trapped under an immovable instrument.
function wire(board,turnSeconds=0) {
  const game=new Circuit(board);
  const {answer}=board;
  const wrong=(cell,i)=>answer[i]&&elbow(answer[i])!==elbow(cell.mask);
  for(const [i,mask] of answer.entries()){
    if(!mask||game.clamped(i))continue;
    const a=game.cells[i];
    if(wrong(a,i)){
      const j=game.cells.findIndex((b,j)=>wrong(b,j)&&elbow(b.mask)===elbow(mask));
      assert.ok(j>i&&game.edit(i,j),board.name+' needs a swap at '+i);
      game.update(turnSeconds*2);
    }
    for(let turn=0;turn<3&&a.mask!==mask;turn++){
      assert.ok(game.edit(i));game.update(turnSeconds);
    }
    assert.equal(a.mask,mask);
  }
  return game;
}

test('every cabinet puzzle and instrument can be completed with legal moves',()=>{
  assert.equal(levels.length,8);
  assert.deepEqual(hardLevels.map(b=>b.n),[7,7,7,8,8,8,9,9]);
  for(const board of boards){
    assert.equal(board.n*board.n,board.tiles.length);
    for(const t of board.tiles){
      if(t.kind==='burn'||t.kind==='cut')assert.equal(t.mask,0);
      else if(t.kind==='bridge')assert.equal(t.mask,15);
      else assert.ok([3,5,6,9,10,12].includes(t.mask));
    }
    const game=wire(board,.3);
    assert.equal(game.phase,'plan',board.name);
    assert.ok(game.lanes.every(l=>game.connected(l,true)));
    game.start();
    const waiting=new Map();
    for(let frame=0;frame<1200&&game.active;frame++){
      game.update(.05);
      for(const [i,tile] of game.cells.entries()){
        if(!tile.relay?.clamp||!game.waiting(i))continue;
        if(!waiting.has(i))waiting.set(i,frame);
        // Leave reaction time between the release and a single live turn.
        if(frame-waiting.get(i)===18)assert.ok(game.edit(i));
      }
    }
    assert.equal(game.phase,'won',board.name);
    for(const l of game.lanes){
      assert.equal(l.powered,l.relays.length);
      assert.ok(game.connected(l));
    }
    for(const tile of game.cells)if(tile.kind==='bridge')assert.equal(tile.used,15);
    const used=kind=>game.cells.filter((t,i)=>t.kind===kind&&board.answer[i]).length;
    assert.equal(game.bulbs,used('bulb'));
    assert.equal(game.charge,used('cap'));
    assert.equal(game.events.filter(e=>e.type==='won').length,1);
    const pts=game.points.total;
    game.update(15);
    assert.equal(pts,game.points.total);
  }
});

test('an alternate path wins without copying the hint',()=>{
  const game=new Circuit(levels[0]);
  for(let i=10;i<15;i++){
    if(elbow(game.cells[i].mask)){
      const other=game.cells.findIndex((t,j)=>j<10&&!elbow(t.mask));
      assert.ok(game.edit(i,other));
    }
    if(game.cells[i].mask!==(E|W))game.edit(i);
  }
  assert.ok(game.connected(game.lanes[0]));
  game.start();game.update(10);
  assert.equal(game.phase,'won');
  assert.equal(game.lanes[0].trail.length,5);
});

test('first move arms a timed board, entry locks a wire and first spark waits indefinitely',()=>{
  const first=wire(levels[0]);first.update(99);
  assert.equal(first.phase,'plan');
  const b=levels[1],game=new Circuit(b);
  game.update(300);assert.equal(game.phase,'ready');
  const entry=b.lanes[0].from;
  if(!(game.cells[entry].mask&W))game.edit(entry);
  game.edit(0);game.update(b.time-.1);assert.equal(game.phase,'plan');
  game.update(.2);assert.equal(game.live,true);
  assert.equal(game.edit(entry),false);
  assert.equal(game.edit(0,entry),false);
  assert.equal(game.edit(0),true);
});

test('capacitor stops both fronts but editing unpowered tiles still works',()=>{
  const game=wire(levels[7]);
  const clamp=game.lanes[0].relays[1];
  assert.ok(game.clamped(clamp));
  assert.equal(game.edit(clamp),false);
  assert.equal(game.connected(game.lanes[0]),false);
  game.start();
  assert.equal(game.overcharge(),false);
  game.update(4.6);
  assert.ok(game.lanes.every(l=>l.front&&!l.done));
  assert.ok(game.overcharge());
  assert.ok(game.waiting(clamp));
  assert.ok(game.edit(clamp));
  assert.ok(game.connected(game.lanes[0]));
  const before=JSON.stringify(game.lanes);
  const i=game.cells.findIndex((c,i)=>c.kind==='wire'&&!game.board.answer[i]);
  for(let j=0;j<4;j++)assert.equal(game.edit(i),true);
  assert.equal(game.overcharge(),false);
  game.update(5.95,true);
  assert.equal(JSON.stringify(game.lanes),before);
  game.update(.2);
  assert.notEqual(JSON.stringify(game.lanes),before);
  game.update(99);
  assert.equal(game.phase,'won');
});

test('burnt sockets do not turn, mounted parts do not move and faults stop the simulation',()=>{
  const game=new Circuit(levels[4]);
  const burnt=game.cells.findIndex(t=>t.kind==='burn');
  const red=game.cells.findIndex(t=>t.kind==='boost');
  assert.equal(game.edit(burnt),false);assert.equal(game.edit(red,0),false);
  const old=game.cells[red].mask;
  assert.ok(game.edit(red));assert.equal(game.cells[red].mask,rotate(old));
  const broken=new Circuit(levels[0]);
  broken.start();broken.update(8);broken.update(8);
  assert.equal(broken.phase,'failed');
  assert.equal(broken.events.filter(e=>e.type==='fault').length,1);
  assert.equal(broken.edit(11),false);
  assert.equal(new Circuit(levels[0]).cells[10].owner,-1);
});

test('a continuous wire to the terminal cannot bypass a numbered relay',()=>{
  const game=new Circuit(levels[1]);
  for(const move of [[15],[16],[17,3],[18,4],[19,10],[14,5],[9,0]])assert.ok(game.edit(...move));
  assert.equal(game.connected(game.lanes[0],true),false);
  game.start();game.update(30);
  assert.equal(game.phase,'failed');
  assert.equal(game.error.i,game.lanes[0].relays[0]);
  assert.match(game.error.message,/relay 1/);
});

test('each lane must hit its own relays in order and they cannot be swapped',()=>{
  const game=new Circuit(levels[5]),[blue,pink]=game.lanes;
  assert.equal(game.edit(blue.relays[0],0),false);
  game.enter(blue,pink.relays[0],W);
  assert.match(game.error.message,/Pink/);
  const reverse=new Circuit(levels[5]);
  reverse.enter(reverse.lanes[0],blue.relays[1],W);
  assert.equal(reverse.error.i,blue.relays[0]);
});

test('a bridge carries isolated straight paths and rejects reuse in reverse',()=>{
  const game=new Circuit(hardLevels[3]),i=game.cells.findIndex(t=>t.kind==='bridge');
  assert.equal(game.edit(i),false);
  game.enter(game.lanes[0],i,W);game.enter(game.lanes[1],i,N);
  assert.equal(game.lanes[0].front.out,E);assert.equal(game.lanes[1].front.out,S);
  game.enter(game.lanes[1],i,E);
  assert.match(game.error.message,/same conductor/);
});

test('rush stops at a clamp even within one long frame and an unattended clamp fails',()=>{
  const game=wire(hardLevels[1]);
  game.start();game.update(4,true);
  const i=game.lanes[0].relays[2];
  assert.ok(game.waiting(i));
  assert.equal(game.lanes[0].trail.length,10);
  game.update(30);
  assert.equal(game.error.i,i);
  assert.match(game.error.message,/Turn relay 3/);
});

test('rush and small time steps traverse the same contacts including accelerators',()=>{
  for(const board of boards){
    const a=wire(board),b=wire(board);
    a.start();b.start();a.update(3,true);
    let rush=true;
    for(let i=0;i<1200;i++){
      const from=b.events.length;
      b.update(.0025,rush);
      if(b.events.slice(from).some(e=>e.type==='cap'||e.type==='release'))rush=false;
    }
    assert.deepEqual(a.events,b.events,board.name);
    assert.deepEqual(a.cells,b.cells,board.name);
    if(!board.hard&&board.index===4)assert.equal(a.lanes[0].boost,2);
  }
});
