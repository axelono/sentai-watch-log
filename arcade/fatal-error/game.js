import {names as programNames} from './programs.js';
import {Desktop,rate,clamp,cooldown,display,phaseLength} from './kernel.js';
import {board,desktop,controlAt} from './display.js';
import {poster,icons} from './pixels.js';
import {unlock,fx} from '../short-circuit/audio.js';

const $=id=>document.getElementById(id);
const desk=$('desk'),g=desk.getContext('2d'),title=$('poster').getContext('2d');
const modal=$('modal'),pref=matchMedia('(prefers-reduced-motion: reduce)');
const frozen=new URLSearchParams(location.search).has('still');
const still=()=>frozen||pref.matches;
const key='hq.fatalError.1';
let best=0,sound=true;
try{
  const s=JSON.parse(localStorage.getItem(key));
  if(Number.isSafeInteger(s?.ticks)&&s.ticks>0)best=s.ticks;
  sound=s?.sound!==false;
}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify({ticks:best,sound}));}catch{}
}
function play(name){if(sound)fx(name);}
const healthText=hp=>hp===1?'1 life':hp+' lives';
function label(id,s){if($(id).textContent!==s)$(id).textContent=s;}
function paintIcon(c,name){
  c.width=c.height=24;c.getContext('2d').drawImage(icons[name],0,0);c.setAttribute('aria-hidden','true');
}
for(const c of document.querySelectorAll('[data-icon]'))paintIcon(c,c.dataset.icon);
function speaker(){
  $('audio').setAttribute('aria-pressed',String(sound));
  paintIcon($('audio').firstElementChild,sound?'sound':'mute');
}
$('audio').onclick=()=>{sound=!sound;speaker();save();if(sound){unlock();fx('button');}};
speaker();

let state='home',game,particles=[],drag,point,notice=0,last=performance.now(),painted=0,boot=0;
const held=new Set();
const controls=[
  ['z','min','Minimize','Hide the nearest window for 5 seconds'],
  ['x','close','Close','Delete the nearest window'],
  ['c','paint','Paint','Move to draw temporary cover'],
  ['v','bin','Recycle','Vacuum pixels and escape the cursor']
];
const tools=controls.map(([letter,cmd,name,tip])=>{
  const button=document.createElement('button'),pic=document.createElement('canvas');
  const key=document.createElement('kbd'),caption=document.createElement('span'),meter=document.createElement('small');
  paintIcon(pic,cmd);key.textContent=letter.toUpperCase();
  button.title=tip;button.setAttribute('aria-keyshortcuts',letter.toUpperCase());
  button.setAttribute('aria-label',name+' ('+key.textContent+')');
  button.append(pic,caption,key,meter);button.onclick=()=>use(cmd);
  $('tools').append(button);
  return {button,cmd,name,caption,meter};
});
function release(){held.clear();drag=point=null;}
function fit(){
  const top=state==='play'?$('hud').offsetHeight:0;
  desk.style.top=top+'px';desk.style.height='calc(100% - '+top+'px)';
  const {width,height}=desk.getBoundingClientRect();
  if(width<1||height<1)return;
  const ratio=Math.min(2,devicePixelRatio,1800/Math.max(width,height));
  desk.width=Math.round(width*ratio);desk.height=Math.round(height*ratio);
  const scale=Math.sqrt(410000/(width*height));
  const w=Math.round(width*scale),h=Math.round(height*scale);
  if(game&&(game.w!==w||game.h!==h))game.resize(w,h);
  draw();
  return {w,h};
}
function view(next){
  state=next;
  $('hud').hidden=$('tools').hidden=next!=='play';
  $('home').hidden=next!=='home';$('crash').hidden=next!=='crash';
  $('task').hidden=next==='play';
  $('toast').hidden=true;notice=0;
  $('start').lastElementChild.textContent=next==='play'?'Pause':'Start';
  label('best',display(best/rate));desk.tabIndex=next==='play'?0:-1;
  release();return fit();
}
function home(){
  game=null;view('home');$('run').focus({preventScroll:true});
}
function begin(){
  if(state==='play'){pause();return;}
  const {w,h}=view('play');
  game=new Desktop(w,h,Math.floor(Math.random()*0xffffffff));
  particles=[];last=performance.now();
  play('start');desk.focus({preventScroll:true});draw();
  message('Dodge pixels',2.3);
}
function crash(){
  const record=game.ticks>best;
  if(record){best=game.ticks;save();}
  label('final',display(game.time));label('top',display(best/rate));
  label('stats','PHASE   '+String(game.phase).padStart(2,'0'));
  label('reason','Cause — '+game.cause);
  label('new',record?'New uptime record!':'System halted.');
  view('crash');play('fault');$('again').focus({preventScroll:true});
  label('say','System crashed at '+display(game.time)+'. '+game.cause);
}
function pause(){
  if(modal.open||state==='crash')return;
  release();
  const live=state==='play';
  label('caption',live?'MEGA.EXE — Paused':'MEGA.EXE — Controls');
  $('content').innerHTML='<p>Stay online as long as you can. Three hits crash the PC. Every 30 seconds the Glitch takes more control.</p>'+
    '<p><b>Move</b> with arrows, WASD or a drag anywhere. Protect the cyan dot. Avoid the Glitch, pixels and icons with a gold countdown.</p>'+
    '<p><b>Windows block shots.</b> Tap a title bar’s − or ×, or target the gold window with the taskbar. <b>Z</b> hides it for 5 seconds. <b>X</b> deletes it.</p>'+
    '<p><b>C · Paint</b> leaves a shield as you move for 3 seconds. <b>V · Recycle</b> clears pixels and breaks the cursor’s grip. Wait for each tool to recharge.</p>'+
    '<p><b>Hijack.</b> Follow the pink cable. Close the program before its bar fills or minimize to delay it. CD Player launches bouncing discs. Mines fires in four directions. Follow the gap in Defrag. Dodge the bright leading cards in Solitaire.</p>'+
    '<p><b>Cursor</b> locks when the target turns pink. Dodge or pull away from the Bin if caught. A window in the way saves you too.</p>'+
    '<p><b>P</b> pauses and resumes.</p>';
  label('back',live?'End run':'Back');label('resume',live?'Resume':'Run game');
  modal.showModal();$('content').scrollTop=0;$('resume').focus({preventScroll:true});
  play('button');
}
function leaveDialog(){modal.close();release();last=performance.now();}
function resume(){
  leaveDialog();
  if(state==='home')begin();else desk.focus({preventScroll:true});
}
modal.oncancel=e=>{e.preventDefault();leaveDialog();};
$('guide').onclick=$('help').onclick=pause;
$('run').onclick=$('start').onclick=$('again').onclick=begin;
$('resume').onclick=resume;$('back').onclick=()=>{leaveDialog();home();};$('quit').onclick=home;

function message(s,seconds=1.25){
  label('toast',s);notice=game.time+seconds;
}
function use(cmd,w){
  if(state!=='play'||modal.open)return;
  if(game.action(cmd,w))events();
  else if(!game.cool(cmd))message('No windows open',.72);
}
function events(){
  let announced=false;
  for(const e of game.events){
    const k=e.kind;
    if(k==='hit'){
      if(game.hp)play('fault');
      label('say',game.cause+'. '+healthText(game.hp)+' left.');
    }else if(k==='phase'){
      message('PHASE '+game.phase+' • VIRUS',1.6);play('storm');
    }else if(k==='hijack'&&!announced){
      announced=true;
      if(!game.cursor){
        const count=game.windows.filter(w=>w.job&&!w.sleep).length;
        message(count>1?'Double hijack!':programNames[e.app]+'!',1.42);
      }
      play('boost');
    }else if(k==='launch')play('swap');
    else if(k==='bounce')play('turn');
    else if(k==='lock'){play('enter');message('Cursor lock!',1.32);}
    else if(k==='grab'){play('freeze');message('Pull away!',1.6);}
    else if(k==='free'){play('cap');notice=0;}
    else if(k==='shot'||k==='infect')play('enter');
    else if(k==='paint')play('boost');
    else if(k==='bin')play('freeze');
    else if(k==='close'||k==='min'||k==='restore')play('turn');
    else if(k==='explode')play('swap');
    if(still())continue;
    const n={hit:22,block:4,explode:18,close:12,free:11,restore:4,shot:7}[k]||0;
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,d=12+Math.random()*(k==='block'?9:31);
      particles.push({...e,born:game.time,life:.21+Math.random()*.23,
        vx:d*Math.cos(a),vy:d*Math.sin(a)-12,color:['#ffffda','#ff669a','#67ffff'][i%3]});
    }
  }
  game.events.length=0;
}
function draw(){
  if(state==='crash')return;
  const stillFrame=still();
  g.imageSmoothingEnabled=false;
  if(state==='home'){
    const w=desk.clientWidth,h=desk.clientHeight;
    if(!w||!h)return;
    g.setTransform(desk.width/w,0,0,desk.height/h,0,0);
    desktop(g,w,h,stillFrame?0:boot);poster(title,stillFrame?0:boot);return;
  }
  if(!game)return;
  const b=game;
  g.setTransform(desk.width/b.w,0,0,desk.height/b.h,0,0);
  particles=particles.filter(e=>b.time-e.born<e.life);
  board(g,b,stillFrame?[]:particles,stillFrame);
  label('phase','Phase '+String(b.phase).padStart(2,'0'));
  $('unstable').style.setProperty('--phase',(100*(b.time%phaseLength)/phaseLength)+'%');
  label('time',display(b.time));
  for(let i=0;i<3;i++)$('health').children[i].classList.toggle('off',i>=b.hp);
  $('health').setAttribute('aria-label',healthText(b.hp));
  $('toast').hidden=b.time>=notice;
  const open=b.nearest();
  for(const {button,cmd,caption,meter,name} of tools){
    const remaining=b.cool(cmd),active=cmd==='paint'&&b.painting||cmd==='bin'&&b.vacuum;
    const disabled=remaining>0||(!open&&(cmd==='close'||cmd==='min'));
    button.setAttribute('aria-disabled',String(!!disabled));
    button.classList.toggle('lit',active);
    const status=active?'Active':remaining?Math.ceil(remaining)+'s':name;
    if(caption.textContent!==status)caption.textContent=status;
    meter.style.width=remaining?100*(1-remaining/cooldown[cmd])+'%':'0';
  }
}
const vector={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
function frame(now){
  const dt=clamp((now-last)/1000,0,.1);last=now;
  if(!modal.open&&!document.hidden){
    if(state==='play'){
      let x=0,y=0;
      for(const k of held){x+=vector[k][0];y+=vector[k][1];}
      if(point){
        const dx=point.x-game.player.x,dy=point.y-game.player.y;
        const m=Math.max(4,dt*246);
        x=dx/m;y=dy/m;
      }
      game.advance(dt,x,y);events();
      if(game.dead)crash();else draw();
    }else if(state==='home'&&!still()&&now-painted>=66){
      boot+=now-painted>500?0:(now-painted)/1000;painted=now;draw();
    }
  }
  requestAnimationFrame(frame);
}
function coords(e){
  const r=desk.getBoundingClientRect();
  return {x:(e.clientX-r.x)/r.width*game.w,y:(e.clientY-r.y)/r.height*game.h};
}
desk.onpointerdown=e=>{
  if(state!=='play'||drag||modal.open||e.button!==0)return;
  const {x,y}=coords(e);
  drag={id:e.pointerId,x,y,control:controlAt(game,x,y),from:{...game.player}};
  desk.setPointerCapture(e.pointerId);desk.focus({preventScroll:true});
};
desk.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=coords(e),dx=p.x-drag.x,dy=p.y-drag.y;
  if(!point&&Math.hypot(dx,dy)<6)return;
  point={x:drag.from.x+dx*1.36,y:drag.from.y+dy*1.36};
};
desk.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(!point&&drag.control)use(...drag.control);
  drag=point=null;
};
desk.onlostpointercapture=desk.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=point=null;};
function wake(){if(sound)unlock();}
document.addEventListener('pointerdown',wake,{capture:true});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  wake();
  const k=e.key.toLowerCase();
  if(k==='p'&&state==='play'){if(!e.repeat)modal.open?resume():pause();return;}
  if(modal.open)return;
  if(state!=='play'){
    if(k==='enter'&&!e.repeat&&!e.target.closest('button'))begin();
    return;
  }
  if(k==='escape'){e.preventDefault();pause();return;}
  if(Object.hasOwn(vector,k)){held.add(k);point=null;e.preventDefault();return;}
  const match=controls.find(([letter])=>k===letter);
  if(match&&!e.repeat){e.preventDefault();use(match[1]);}
});
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
function suspend(){release();if(state==='play')pause();}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();last=performance.now();});
window.addEventListener('resize',()=>{suspend();fit();});
pref.addEventListener('change',draw);
view('home');document.fonts.ready.then(fit);requestAnimationFrame(frame);
