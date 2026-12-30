import {faceplate} from '../instruments.js';
import {levels as standard,hardLevels,N,E,S,W,steps} from './boards.js';
import {Circuit} from './power.js';
import {layout,workroom,fascia,hud} from './cabinet.js';
import {bed,drawGrid,center} from './wiring.js';
import {surface,clamp,max,min,sin,cos,ice,pink} from './paint.js';
import {sparks,particles,cinema} from './show.js';
import {unlock,fx} from './audio.js';

const $=id=>document.getElementById(id);
const art=$('art'),cabinet=$('cabinet'),grid=$('grid'),dialog=$('panel');
const c=art.getContext('2d');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const still=new URLSearchParams(location.search).has('still');
const storage='hq.shortCircuit.1';
// Keep existing saves at the root. Hard has a separate run, table and
// practice unlocks. The sound switch applies to both modes.
function progress(data){
  if(data&&Number.isInteger(data.next)&&standard[data.next]&&Number.isInteger(data.unlocked)&&standard[data.unlocked]
    &&Number.isSafeInteger(data.bank)&&Number.isSafeInteger(data.best)&&Array.isArray(data.table)){
    return {next:data.next,bank:data.bank,unlocked:data.unlocked,best:data.best,
      table:data.table.filter(r=>r&&Number.isSafeInteger(r.score)).slice(0,5)};
  }
  return {next:0,bank:0,unlocked:0,best:0,table:[]};
}
let stored;
try{stored=JSON.parse(localStorage.getItem(storage));}catch{}
const runs=[progress(stored),progress(stored?.hard)],parked=[];
let difficulty=stored?.mode===1?1:0,sound=stored?.sound!==false;
let levels=difficulty?hardLevels:standard,save=runs[difficulty];
const modeName=()=>difficulty?'Hard':'Standard';
const otherMode=()=>difficulty?'Standard':'Hard';
function store(){
  try{localStorage.setItem(storage,JSON.stringify({...runs[0],hard:runs[1],mode:difficulty,sound}));}catch{}
}
const play=name=>{if(sound)fx(name);};
const say=s=>{$('say').textContent=s;};
const pads=n=>String(n).padStart(6,'0');
const letters=s=>String(s).toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,3);
const ui={time:0,clock:0,hover:null,press:null,fx:[],selected:-1,held:null,motion:!preference.matches&&!still};
let L,ratio,bg,game,cells=[],focusAt=0,pointer=null,menu='',practice=false;
let hintUntil=0,notice='',noticeUntil=0,rush=false,ending=-1,score=0,dirty=true;
let last=performance.now(),drawn=0,cue=0;
const controls=['main','reset','help','sound','pause','mode'];
function tell(text,seconds=2.1){
  notice=text;noticeUntil=ui.clock+seconds;say(text);dirty=true;
}
function place(el,[x,y,w,h]){
  Object.assign(el.style,{left:100*x/L.w+'%',top:100*y/L.h+'%',width:100*w/L.w+'%',height:100*h/L.h+'%'});
}
function paintBack(){
  bg=surface(L.w,L.h,ratio);
  fascia(bg,L);bed(bg,L,game.board);
  dirty=true;
}
function resize(){
  const body=getComputedStyle(document.body);
  const w=innerWidth-parseFloat(body.paddingLeft)-parseFloat(body.paddingRight);
  const h=innerHeight-parseFloat(body.paddingTop)-parseFloat(body.paddingBottom);
  L=layout(w/h<.93);
  const scale=min(w/L.w,h/L.h,1.38);
  ratio=min(2.25,Math.max(1,scale*devicePixelRatio));
  cabinet.style.width=L.w*scale+'px';cabinet.style.height=L.h*scale+'px';
  art.width=Math.round(L.w*ratio);art.height=Math.round(L.h*ratio);
  c.setTransform(art.width/L.w,0,0,art.height/L.h,0,0);
  const wall=$('wall');
  wall.width=innerWidth;wall.height=innerHeight;
  workroom(wall.getContext('2d'),wall.width,wall.height);
  const {x,y,side}=L.grid;
  place(grid,[x,y,side,side]);
  for(const id of controls)place($(id),L[id]);
  cancelGrab();paintBack();
}
function cancelGrab(){
  clearTimeout(pointer?.hold);
  ui.held=pointer=ui.press=ui.drag=null;dirty=true;
}
function cellName(i){
  const {mask,owner,kind,relay}=game.cells[i],{n,lanes}=game.board;
  const name={cut:'Outside',burn:'Burnt socket',wire:'Wire',bridge:'Insulated bridge, straight across only',bulb:'Lamp',cap:'Capacitor',boost:'Accelerator'}[kind];
  const faces=['north','east','south','west'].filter((_,j)=>(1<<j)&mask);
  const end=lanes.map(l=>i===l.from?'Source '+(l.id+1):i===l.to?'Terminal '+(l.id+1):'').join('');
  return ['Row '+(1+Math.floor(i/n)), 'column '+(1+i%n),end,name,
    relay?('Lane '+(relay.id+1)+' relay '+relay.order):'',
    game.clamped(i)?'Clamped until relay '+(relay.order-1):game.waiting(i)?'Turn now':'',
    faces.join(' and '),owner>=0?'Powered':''].filter(Boolean).join(', ');
}
function refresh(i){
  const b=cells[i];
  b.setAttribute('aria-label',cellName(i));
  b.setAttribute('aria-disabled',String(!game.canEdit(i)));
}
function focus(i,move=true){
  cells[focusAt].tabIndex=-1;focusAt=i;cells[i].tabIndex=0;
  if(move)cells[i].focus({preventScroll:true});
}
function makeGrid(){
  const {n}=game.board;
  grid.replaceChildren();cells=[];focusAt=game.board.lanes[0].from;
  for(let y=0;y<n;y++){
    const row=document.createElement('div');row.setAttribute('role','row');
    for(let x=0;x<n;x++){
      const i=y*n+x,el=document.createElement('button');
      el.tabIndex=i===focusAt?0:-1;el.dataset.cell=i;el.setAttribute('role','gridcell');
      Object.assign(el.style,{left:x*100/n+'%',top:y*100/n+'%',width:100/n+'%',height:100/n+'%'});
      el.onclick=e=>{if(e.detail===0)tap(i);};
      row.append(el);cells.push(el);refresh(i);
    }
    grid.append(row);
  }
}
function setModeButton(){
  const choose=game.phase==='ready';
  $('mode').disabled=!choose;
  $('mode').ariaLabel=modeName()+' difficulty. '+(choose?'Switch to '+otherMode():'Change in Pause');
}
function showBoard(){
  cancelGrab();ui.selected=-1;ui.hover=ui.slide=ui.spin=ui.error=null;ui.fx=[];
  ending=-1;hintUntil=noticeUntil=cue=0;
  cabinet.classList.remove('show');
  for(const id of controls)$(id).disabled=false;
  setModeButton();makeGrid();if(L)paintBack();
  const b=game.board;
  say(modeName()+'. Stage '+(b.index+1)+'. '+b.name+'. '+b.tip);
  dirty=true;
}
function load(index,isPractice=practice){
  practice=isPractice;
  game=new Circuit(levels[index]);
  score=practice?0:save.bank;
  rush=false;
  showBoard();
}
function switchMode(){
  // Park the actual circuit, including any partially travelled fronts and
  // remaining freeze time. Restore an active run paused so it cannot slip away.
  parked[difficulty]={game,practice,score,rush};
  difficulty=1-difficulty;
  levels=difficulty?hardLevels:standard;save=runs[difficulty];
  const held=parked[difficulty];
  if(held){
    ({game,practice,score,rush}=held);
    showBoard();
    if(game.phase!=='ready')pause();
  }else load(save.next,false);
  store();
}
function cellAt(e){
  const r=grid.getBoundingClientRect(),n=game.board.n;
  const x=Math.floor((e.clientX-r.left)/r.width*n),y=Math.floor((e.clientY-r.top)/r.height*n);
  return x>=0&&x<n&&y>=0&&y<n?y*n+x:-1;
}
function free(i){
  if(game.canEdit(i))return true;
  if(game.active){
    const t=game.cells[i];
    tell(t?.kind==='bridge'?'Bridges carry two straight wires. No turns.':
      game.clamped(i)?'Light relay '+(t.relay.order-1)+' to open this clamp.':
      t?.owner>=0?'Powered tiles are locked.':'Choose a copper conductor.');
  }
  return false;
}
function edit(i,j=i){
  if(ending>=0||menu||!free(i)||!free(j))return;
  if(!game.edit(i,j)){
    tell(!game.loose(i)||!game.loose(j)?'Mounted parts only turn.':'Those ends already match.');return;
  }
  events();refresh(i);refresh(j);dirty=true;
}
function select(i){
  if(!free(i))return;
  if(!game.loose(i)){tell('Mounted parts only turn.');return;}
  ui.selected=ui.selected===i?-1:i;
  tell(ui.selected<0?'Swap cancelled.':'Choose a second wire.');
}
function tap(i){
  if(ui.selected>=0){
    const start=ui.selected;ui.selected=-1;noticeUntil=0;
    if(start!==i)edit(start,i);
  }else edit(i);
}
grid.onpointerdown=e=>{
  if(pointer||menu||!game.active||e.button!==0)return;
  const i=cellAt(e);if(i<0||!free(i))return;
  if(e.shiftKey){select(i);return;}
  grid.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  ui.held=i;ui.hover=i;focus(i,false);dirty=true;
  // Touch users can make a swap without having to drag precisely.
  if(ui.selected<0&&game.loose(i)){
    pointer.hold=setTimeout(()=>{
      pointer.selected=true;
      select(i);
    },480);
  }
};
grid.onpointermove=e=>{
  const i=cellAt(e);
  if(!pointer){if(e.pointerType!=='touch'){ui.hover=i;dirty=true;}return;}
  if(pointer.id!==e.pointerId)return;
  ui.hover=i;
  if(ui.drag||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8){
    clearTimeout(pointer.hold);
    const r=art.getBoundingClientRect();
    ui.drag={x:clamp((e.clientX-r.left)/r.width*L.w,L.grid.x,L.grid.x+L.grid.side),
      y:clamp((e.clientY-r.top)/r.height*L.h,L.grid.y,L.grid.y+L.grid.side)};
    dirty=true;
  }
};
grid.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return;
  const i=cellAt(e),a=ui.held;
  if(ui.drag){
    ui.selected=-1;
    if(i!==a&&i>=0)edit(a,i);
  }else if(i===a&&!pointer.selected)tap(a);
  ui.hover=null;cancelGrab();
};
grid.onpointercancel=grid.onlostpointercapture=cancelGrab;
grid.onpointerleave=()=>{ui.hover=null;dirty=true;};
grid.oncontextmenu=e=>e.preventDefault();
grid.onkeydown=e=>{
  const i=+e.target.dataset.cell,n=game.board.n;
  const key=e.key.toLowerCase();
  if(key==='s'&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();if(ui.selected<0)select(i);else tap(i);
  }else if(key.startsWith('arrow')){
    e.preventDefault();
    const step={arrowup:-n,arrowdown:n,arrowleft:-1,arrowright:1}[key];
    let j=i;
    do{j+=step;}while(game.cells[j]?.kind==='cut');
    if(j>=0&&j<n*n&&(Math.abs(step)>1||Math.floor(j/n)===Math.floor(i/n)))focus(j);
  }
};
function events(){
  if(!$('mode').disabled&&game.phase!=='ready')setModeButton();
  const {grid:g}=L;
  for(const e of game.events){
    play(e.type);
    const stamp={i:e.i,j:e.j,start:ui.clock};
    if(e.type==='turn'||e.type==='swap')ui.click=ui.time;
    if(e.type==='turn')ui.spin=stamp;
    if(e.type==='swap')ui.slide=stamp;
    if(e.type==='start'){hintUntil=0;say('Current released.');}
    if(e.type==='enter'){
      refresh(e.i);
      if(e.i===ui.held)cancelGrab();
      if(e.i===ui.selected)ui.selected=-1;
    }
    if(e.type==='release'){
      rush=false;refresh(e.i);say(turnMessage(game.cells[e.i].relay));
    }
    if(e.type==='bulb')tell('Lamp lit   +500',1.35);
    if(e.type==='boost')tell('Double speed   +250',1.35);
    if(e.type==='cap'){rush=false;tell('Overcharge ready!',1.4);}
    if(e.type==='freeze'){
      rush=false;noticeUntil=0;say('Overcharge. Six seconds to rewire.');
      if(ui.motion)for(const lane of game.lanes){
        if(lane.front&&!lane.done){
          const [x,y]=center(g,game.board.n,lane.front.i);
          sparks(ui,x,y,72,ice);
        }
      }
    }
    if(e.type==='dock')tell('Terminal '+(e.id+1)+' online',1.3);
    if(e.type==='fault'||e.type==='won'){
      ending=0;cancelGrab();ui.selected=-1;
      for(const button of controls)$(button).disabled=true;
      if(e.type==='won'){
        score+=game.points.total;
        const i=game.board.index;
        save.unlocked=max(save.unlocked,min(i+1,7));
        if(!practice){
          save.best=max(save.best,score);save.next=i===7?0:i+1;save.bank=i===7?0:score;
        }
        store();
      }
      if(e.type==='won'&&game.board.index===7){
        cabinet.classList.add('show');$('main').disabled=false;
      }
    }
    if(ui.motion&&e.i!=null&&!['turn','swap'].includes(e.type)){
      let [x,y]=center(g,game.board.n,e.i);
      if(e.edge){
        const d=g.side/game.board.n/2,[a,b]=steps[e.edge];x+=a*d;y+=b*d;
      }
      sparks(ui,x,y,e.type==='fault'?100:e.type==='enter'?7:36,e.type==='fault'?'#ff6922':e.id?pink:ice);
    }
    dirty=true;
  }
  game.events.length=0;
}
function fire(){
  if(menu)return;
  if(ending>=0){if(isFinale())result();return;}
  if(!game.live)game.start();
  else if(game.freeze>0){game.freeze=0;play('resume');}else if(!game.overcharge()){rush=!rush;play('button');}
  events();dirty=true;
}
function guide(){
  show('help',`<h3>Switchboard manual</h3><h2 id="title">Route the spark</h2>
    <div class="tips">
    <p><b>Turn</b> a tile with a tap. <b>Swap</b> any two ordinary tiles by dragging one onto the other, or hold one and tap the other.</p>
    <p><b>Relays.</b> From the left coil, visit the numbers in order and finish on the right. Follow blue squares for I and pink circles for II. Each starts at 1. Any route that does this counts.</p>
    <p><b>Clamps.</b> A padlock opens when the previous relay lights. Turn the flashing wire before the spark arrives. The tester assumes one turn at each lock.</p>
    ${difficulty?'<p><b>Bridges.</b> Two insulated wires cross. Use each once, in either direction. No turns.</p>':''}
    <p>From stage 2 your first move starts the countdown. Send early for a time bonus. You can keep editing ahead of the current. Lit tiles lock.</p>
    <p><b>Burnt sockets</b> block the way. <b>Bulbs</b> earn 500. <b>Red arrows</b> double the pace and earn 250. <b>Green capacitors</b> grant a six-second freeze. These pieces can turn but stay in place.</p>
    </div>
    <p class="note">Arrows move · Enter turns · S selects and swaps · Space uses the gold button · P pauses</p>
    <button data-go="resume" class="primary" autofocus>Back to board</button>
    <button data-go="hint" class="primary">${game.live?'Reset with hint':'Show a route'}</button>`);
}
function show(name,content){
  cancelGrab();menu=name;
  const lit=practice?save.next:game.board.index+Number(game.phase==='won');
  dialog.dataset.screen=name;
  dialog.innerHTML=faceplate('denziman',lit,name==='fault')+content;
  if(!dialog.open)dialog.showModal();
  else dialog.querySelector('button,input')?.focus();
  dialog.scrollTop=0;dirty=true;
}
function close(){
  menu='';dialog.close();last=performance.now();dirty=true;
}
function pause(){
  if(menu||ending>=0)return;
  const rows=save.table.map((r,i)=>'<div>0'+(i+1)+' &nbsp; '+letters(r.tag)+'</div><span>'+pads(+r.score||0)+'</span>').join('');
  const stages=levels.map((l,i)=>`<button title="${l.name}" aria-label="Practice ${l.name}" data-go="${i}" class="${game.board.index===i?'current':''}" ${i>save.unlocked?'disabled':''}>0${i+1}</button>`).join('');
  show('pause',`<h3>${modeName()} • ${practice?'Practice':'Grid • Stage 0'+(game.board.index+1)}</h3>
    <h2 id="title">Paused</h2><button class="primary" data-go="resume" autofocus>Resume</button>
    <div class="row"><button data-go="help">Guide</button><button data-go="motion">${ui.motion?'Reduce motion':'Allow motion'}</button></div>
    <button data-go="mode" class="primary">Switch to ${otherMode()}</button>
    <p class="note">${modeName()} • Your other run stays parked. Separate scores and stages.</p>
    <p>Test bench • Stage select</p><div class="stages">${stages}</div>
    ${practice?'<button data-go="continue">Return to run</button>':''}
    <h3>${modeName()} high scores</h3>${rows?'<div class="facts">'+rows+'</div>':'<p class="note">Clear all eight stages to sign the shift log.</p>'}
    <button data-go="restart" class="primary">New run</button>`);
}
function isFinale(){return game.phase==='won'&&game.board.index===7;}
function result(){
  const {board:b}=game;
  if(game.error){
    show('fault',`<h3 class="fault">${modeName()} • Stage 0${b.index+1} • ${b.name}</h3>
      <h2 id="title">Short circuit!</h2><p>${game.error.message} Try a different connection at the red mark.</p>
      <button data-go="retry" class="primary" autofocus>Try again</button>
      <div class="row"><button data-go="hint">Show a route</button><button data-go="help">Guide</button></div>`);
  }else{
    const p=game.points;
    show('won',`<h3>${modeName()} • ${practice?'Practice • ':''}Stage 0${b.index+1} / 08</h3><h2 id="title">${isFinale()?'Game clear!':'Circuit complete'}</h2>
      <strong class="total">${pads(score)}</strong>
      <div class="facts">Grid and conductors<span>+${p.base+p.wire}</span>Instruments<span>+${p.bonus}</span>Efficiency · ${game.edits} moves<span>+${p.efficiency}</span>Time · ${Math.floor(game.seconds)} s<span>+${p.time}</span></div>
      ${practice?'<button class="primary" data-go="continue" autofocus>Return to run</button><div class="row"><button data-go="retry">Replay</button><button data-go="choose">Stages</button></div>':
        isFinale()?'<form><label>Sign the shift log<input id="initials" pattern="[A-Za-z0-9]{3}" required minlength="3" maxlength="3" placeholder="AAA" autocomplete="off" aria-label="Three initials"></label><button class="primary">Save score</button></form><button class="primary" data-go="continue">Skip</button>':
        '<button class="primary" data-go="continue" autofocus>Next · '+levels[b.index+1].name+'</button>'}
      ${isFinale()?'<button class="primary" data-go="ending">Replay finale</button>':''}`);
  }
}
function retry(){
  const error=game.error;
  load(game.board.index);
  if(error)ui.error={i:error.i,until:ui.clock+2.2};
}
dialog.onsubmit=e=>{
  e.preventDefault();
  const tag=letters($('initials').value);
  if(tag.length!==3)return;
  save.table=[...save.table,{tag,score}].sort((a,b)=>b.score-a.score).slice(0,5);
  store();close();load(0,false);pause();
};
dialog.oncancel=e=>{
  e.preventDefault();if(menu==='help'&&game.error)result();else if(game.active)close();
};
dialog.onclick=e=>{
  const go=e.target.closest('[data-go]')?.dataset.go;
  if(go==null)return;
  play('button');
  if(go==='restart'){
    show('restart','<h2 id="title">Start again?</h2><p>Reset this run to stage 01. Your high scores and practice stages stay unlocked.</p><div class="row"><button data-go="resume">Cancel</button><button data-go="confirm">New run</button></div>');return;
  }
  if(go==='help'){guide();return;}
  close();
  if(go==='mode')switchMode();
  else if(go==='retry')retry();
  else if(go==='continue')load(save.next,false);
  else if(go==='confirm'){save.next=save.bank=0;store();load(0,false);}
  else if(go==='hint'){
    if(game.live||game.error)retry();
    hintUntil=ui.clock+8;tell('Green shows one possible path.',4);
  }else if(go==='ending'){ending=0;cue=0;}
  else if(go==='motion'){ui.motion=!ui.motion;pause();}
  else if(go==='choose'){load(game.board.index,true);pause();}
  else if(go==='resume'&&game.error)result();
  else if(/^\d$/.test(go)&&+go<=save.unlocked)load(+go,true);
};
const actions={main:fire,reset:retry,pause,help:guide,mode(){if(game.phase==='ready')switchMode();},sound(){
  sound=!sound;store();if(sound)unlock();play('turn');dirty=true;
}};
for(const id of controls){
  const b=$(id);
  b.onpointerenter=()=>{ui.hover=id;dirty=true;};
  b.onpointerleave=()=>{ui.hover=ui.press=null;dirty=true;};
  b.onpointerdown=()=>{ui.press=id;dirty=true;};
  b.onpointerup=b.onpointercancel=()=>{ui.press=null;dirty=true;};
  b.onclick=()=>{if(id!=='main'&&id!=='sound')play('button');actions[id]();};
}
document.addEventListener('pointerdown',()=>{if(sound)unlock();},{capture:true});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(sound)unlock();
  if(menu){
    if(menu==='pause'&&e.key.toLowerCase()==='p')close();
    return;
  }
  if(e.key==='Escape')e.preventDefault();
  if(e.key==='Escape'&&ui.selected>=0){ui.selected=-1;noticeUntil=0;dirty=true;return;}
  if(e.key==='Escape'||e.key.toLowerCase()==='p'){pause();return;}
  if(e.key===' '&&(!e.target.classList.contains('key')||e.target===$('main'))){
    e.preventDefault();if(!e.repeat)fire();
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&game?.active&&game.phase!=='ready')pause();
  last=performance.now();
});
preference.addEventListener('change',e=>{ui.motion=!still&&!e.matches;dirty=true;});
function turnMessage(r){
  const channel=game.lanes.length>1?(r.id?'pink ':'blue '):'';
  return 'Turn '+channel+'relay '+r.order+' now!';
}
function info(){
  const b=game.board,active=game.live;
  const timer=b.time?game.remaining/b.time:0;
  const total=game.lanes.reduce((v,l)=>v+l.trail.length,0);
  const frozen=game.freeze>0,ready=active&&game.charge&&!frozen;
  ui.primary=game.error?['bolt','DISCHARGED']:game.phase==='won'&&!isFinale()?['bolt','POWERED']:ending>=0?['rush','SKIP']:ready?['ice','OVERCHARGE']:frozen?['ice','RESUME FLOW']:
    active?['rush',rush?'NORMAL SPEED':'RUSH  ×4']:['bolt','SEND SPARK'];
  const action=ui.primary[1];
  if($('main').ariaLabel!==action)$('main').ariaLabel=action;
  $('sound').setAttribute('aria-pressed',sound);
  ui.title=game.error?'Short circuit!':game.phase==='won'?'Circuit complete':b.name;
  ui.message=game.error?game.error.message:ui.clock<noticeUntil?notice:b.tip;
  ui.status=ending>=0?(game.error?'CHECK CONNECTION':'STAGE CLEAR'):frozen?'FROZEN   '+game.freeze.toFixed(1)+' s':ready?'OVERCHARGE READY':
    active?('CURRENT LIVE   '+(rush?'×4':game.lanes.some(l=>l.boost>1&&!l.done)?'×2':'▶')):
    game.phase==='plan'&&b.time?'AUTO START   '+game.remaining.toFixed(1)+' s':'';
  ui.progress=frozen?game.freeze/6:active?1:timer;
  ui.mode=frozen||ready||game.phase==='won'?'cool':active||timer<.28?'danger':'ready';
  ui.score=score+(game.active?total*50+game.bonus:0);ui.best=save.best;
  ui.sound=sound;ui.stage=b.index;ui.hard=b.hard;
  ui.choose=game.phase==='ready';
  if(active){
    const waiting=game.cells.filter((cell,i)=>game.waiting(i));
    if(waiting.length)ui.message=waiting.map(t=>turnMessage(t.relay)).join(' ');
  }
  if(game.phase==='plan'&&game.lanes.every(l=>game.connected(l,true))&&ui.clock>=noticeUntil){
    ui.message=game.cells.some(t=>t.relay?.clamp)?'Path ready. Send, then turn each clamp as it opens.':'Path complete. Send the spark!';
  }
  ui.hint=hintUntil>ui.clock;
  const kick=ui.motion&&ui.click!=null ? .14*Math.exp(-6*(ui.time-ui.click)) : 0;
  ui.meter=clamp(kick+(active ? .79 : game.phase==='plan'&&b.time ? .22+.65*(1-timer) : .23)+.024*sin(ui.time*3)+.013*cos(ui.time*5));
}
function draw(){
  c.drawImage(bg.canvas,0,0,L.w,L.h);
  info();drawGrid(c,L,game,ui);
  if(ui.error?.until>ui.clock&&game.phase==='ready'){
    const d=L.grid.side/game.board.n,[x,y]=center(L.grid,game.board.n,ui.error.i);
    c.strokeStyle='#ff7055';c.lineWidth=4;c.strokeRect(x-d*.46,y-d*.46,d*.92,d*.92);
  }
  hud(c,L,ui);
  if(ui.motion)particles(c,ui);
  if(isFinale()&&ending>=0)cinema(c,L,ending,ui.motion);
  dirty=false;
}
function tick(now){
  const dt=max(0,min(.25,(now-last)/1000));last=now;
  if(!menu&&!document.hidden){
    ui.clock+=dt;
    if(ending>=0){
      ending+=dt;
      if(isFinale()){
        for(const [i,t] of [1.4,4.05,6.5,9.55].entries()){
          if(cue===i&&ending>=t){play(['storm','freeze','resume','bulb'][i]);cue++;}
        }
        if(ending>11.6)result();
      }else if(ending>(game.error?1.07:1.3))result();
    }else{
      game.update(dt,rush);events();
    }
    if(!game.freeze&&ui.motion)ui.time+=dt;
  }
  const ticking=game.live||ending>=0||game.phase==='plan'&&game.board.time;
  const fading=ui.clock<max(noticeUntil,hintUntil,ui.error?.until??0)+.2;
  if(dirty||(!menu&&!document.hidden&&(ticking||fading||ui.motion)&&now-drawn>=(game.live||ending>=0?15:32))){
    draw();drawn=now;
  }
  requestAnimationFrame(tick);
}
load(save.next);resize();
window.addEventListener('resize',resize);
for(const spec of ['800 43px "Saira Condensed"','700 22px "Saira Condensed"','400 20px "Share Tech Mono"'])
  document.fonts.load(spec).then(paintBack,paintBack);
requestAnimationFrame(tick);
