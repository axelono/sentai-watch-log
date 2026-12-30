import assert from 'node:assert/strict';
import test from 'node:test';
import {levels,elbow,rotate,E,W} from '../arcade/short-circuit/boards.js';
import {Circuit} from '../arcade/short-circuit/power.js';

// Solve with player actions. A reference wiring would be useless if a
// necessary bend were missing or trapped under an immovable instrument.
function wire(board) {
  const game=new Circuit(board);
  const {answer}=board;
  const wrong=(cell,i)=>answer[i]&&elbow(answer[i])!==elbow(cell.mask);
  for(const [i,mask] of answer.entries()){
    if(!mask)continue;
    const a=game.cells[i];
    if(wrong(a,i)){
      const j=game.cells.findIndex((b,j)=>wrong(b,j)&&elbow(b.mask)===elbow(mask));
      assert.ok(j>i&&game.edit(i,j),board.name+' needs a swap at '+i);
    }
    for(let turn=0;turn<3&&a.mask!==mask;turn++)assert.ok(game.edit(i));
    assert.equal(a.mask,mask);
  }
  return game;
}

test('every cabinet puzzle and instrument can be completed with legal moves',()=>{
  assert.equal(levels.length,8);
  for(const board of levels){
    assert.equal(board.n*board.n,board.tiles.length);
    for(const t of board.tiles){
      if(t.kind==='burn'||t.kind==='cut')assert.equal(t.mask,0);
      else assert.ok([3,5,6,9,10,12].includes(t.mask));
    }
    const game=wire(board);
    assert.ok(game.lanes.every(l=>game.connected(l)));
    game.start();
    game.update(125);
    assert.equal(game.phase,'won',board.name);
    assert.equal(game.bulbs,game.cells.filter(t=>t.kind==='bulb').length);
    assert.equal(game.charge,game.cells.filter(t=>t.kind==='cap').length);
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
  game.start();
  assert.equal(game.overcharge(),false);
  game.update(4.6);
  assert.ok(game.lanes.every(l=>l.front&&!l.done));
  assert.ok(game.overcharge());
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

test('rush and small time steps traverse the same contacts including accelerators',()=>{
  for(const board of levels.slice(4)){
    const a=wire(board),b=wire(board);
    a.start();b.start();a.update(3,true);
    for(let i=0;i<720;i++)b.update(1/60);
    assert.deepEqual(a.events,b.events);
    assert.deepEqual(a.cells,b.cells);
    if(board.index===4)assert.equal(a.lanes[0].boost,2);
  }
});
