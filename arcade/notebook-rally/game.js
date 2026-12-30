import {build,car,step,finish,valid,courses,Hz,angle} from './race.js';
import {painter} from './paper.js';
import {unlock,fx} from '../short-circuit/audio.js';

const $=id=>document.getElementById(id), modal=$('modal');
const text=(name,s)=>{if($(name).textContent!==s)$(name).textContent=s;};
const prefix='hq.notebookRally.1.';
const pref=matchMedia('(prefers-reduced-motion: reduce)');
const still=new URLSearchParams(location.search).has('still');
const motion=()=>!pref.matches&&!still;
const two=x=>String(x).padStart(2,'0');
const format=t=>{
  const cs=Math.round(t*100/Hz);
  return two(Math.floor(cs/6000))+':'+two(Math.floor(cs/100)%60)+'.'+two(cs%100);
};
const diff=t=>(t===0?'':t>0?'+':'−')+(Math.abs(t)/Hz).toFixed(2)+' s';
const read=k=>{try{return JSON.parse(localStorage.getItem(prefix+k));}catch{return null;}};
const store=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v));return true;}catch{return false;}};
const records=courses.map((_,i)=>{const r=read(i);return valid(r)?r:null;});
const rank=t=>track.goals.findIndex(sec=>t<=sec*Hz);
const medals=['Gold','Silver','Bronze'];
const page=$('page');
if(innerWidth<750){page.width=960;page.height=824;}
const pens=painter(page);
const held=new Map();
let sound=read('sound')!==false,showGhost=read('ghost')!==false;
let track,v,best,mode='idle',menu='',count=0,elapsed=0,anim=0,stamp=0,oldBest,isBest,persisted;
let previous=performance.now(),remainder=0;
function play(name){if(sound)fx(name);}
function control(key){return Array.from(held.values()).includes(key);}
function set(id,action){
  if(action)held.set(id,action);else held.delete(id);
  for(const a of ['left','right','brake'])$(a).classList.toggle('down',control(a));
}
function clear(){held.clear();set('',null);}
function options(){
  $('sound').setAttribute('aria-pressed',sound);
  $('ghost').setAttribute('aria-pressed',showGhost);
  $('ghost').querySelector('span').textContent=showGhost?'On':'Off';
  $('ghost').title=best?'Race against your personal best':'Set a best lap to record your ghost';
}
function draw(){
  const brake=control('brake'),running=mode==='race';
  pens.draw(v,{race:running||mode==='stamp',best:showGhost?best:null,brake,motion:motion(),clock:anim,count,stamp});
  text('clock',format(v.ticks));
  $('fill').style.clipPath='inset(0 '+(100-100*v.best/track.length)+'% 0 0)';
  const n=v.splits.length,delta=best&&n?v.splits[n-1]-best.splits[n-1]:null;
  text('delta','Seal '+n+' / 5');
  text('split',mode==='stamp'?'Sealed!':count>0?'Ready '+Math.ceil(count):running?
    delta!=null?'Split '+diff(delta):v.ruler?'Ruler boost':v.wet?'Wet ink':brake?'Braking':'On track':'One lap');
  const backward=running&&Math.abs(angle(v.a-track.at(v.s).a))>2;
  text('hint',mode==='idle'?track.hint:count>0?'Auto throttle. Steer left or right. Brake to turn tighter.':
    mode==='stamp'?'The seal is complete.':backward?'Wrong way! Hold Brake and steer to turn around.':
    v.hit?'Slide off the edge. Brake and turn back toward the arrows.':v.ruler?'Ruler boost! Straighten up for the exit.':
    v.wet?'Wet ink! Ease through the slide.':track.hint);
}
function info(){
  text('number','Course '+two(track.index+1)+' / '+two(courses.length));
  text('name',track.name);
  text('best',best?format(best.ticks):'--:--.--');
  page.setAttribute('aria-label',track.name+'. Drive clockwise on the notebook, starting at the chequered line.');
  document.querySelectorAll('.times span').forEach((el,i)=>{
    el.querySelector('b').textContent=track.goals[i].toFixed(2);
    el.classList.toggle('met',!!best&&best.ticks<=track.goals[i]*Hz);
  });
  for(const id of ['prev','next'])$(id).disabled=mode!=='idle';
  text('go',mode==='idle'?'Start lap':'Restart lap');
  options();draw();
}
function load(i){
  track=build((i+courses.length)%courses.length);
  store('track',track.index);best=records[track.index];
  clear();v=car(track);pens.start(track);mode='idle';count=0;
  info();
}
function launch(){
  if(menu||mode==='stamp')return;
  clear();best=records[track.index];v=car(track);pens.start(track);
  mode='count';count=3;remainder=0;previous=performance.now();elapsed=0;
  info();play('button');
}
function dialog(kind,title,contents){
  clear();menu=kind;
  modal.innerHTML='<small>03 • Turboranger / Notebook Rally</small><h2 id="title">'+title+'</h2>'+contents;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;modal.querySelector('button').focus();
}
const button=(action,label,primary=false)=>'<button data-act="'+action+'" class="'+(primary?'gold':'')+'">'+label+'</button>';
function pause(){
  if(menu||mode==='stamp')return;
  const scores=courses.map((c,i)=>'<button data-act="'+i+'">'+two(i+1)+' '+c.name+' &nbsp; '+(records[i]?format(records[i].ticks):'–')+'</button>').join('');
  dialog('pause',mode==='idle'?'Course book':'Paused',button('back',mode==='idle'?'Back':'Resume',true)+
    '<div class="pair">'+button('help','How to drive')+button('retry','Restart lap')+'</div><small>Select a track • personal bests</small>'+scores);
}
function help(){
  if(mode==='stamp')return;
  dialog('help','How to drive','<p>Follow the arrows clockwise for one lap. Each fifth of the circuit draws another loop of the seal. Fastest time wins.</p>'+
    '<p><b>Auto throttle.</b> Steer with ◀ ▶ or A / D. Brake with Space, S or ↓. Brake and steer together to turn on the spot. Release to accelerate.</p>'+
    '<p>Clip the stationery and you lose speed. Wet ink makes the car slide. Aim down a wooden ruler to cut a corner.</p>'+
    '<p>The blue ghost replays your fastest lap here. Drive right through it. A minus sign on a split means you’re ahead.</p>'+
    '<p>Enter starts a lap. R restarts. P pauses and opens the course book.</p>'+button('back','Return',true));
}
function complete(){
  mode='stamp';stamp=motion()?1.15:.25;
  play('won');clear();
  oldBest=best;isBest=!best||v.ticks<best.ticks;
  if(isBest){
    records[track.index]=finish(v);
    persisted=store(track.index,records[track.index]);
  }
}
function result(){
  const grade=rank(v.ticks),higher=grade<0?2:grade-1;
  const line=oldBest?' · '+diff(v.ticks-oldBest.ticks)+' vs best':'';
  const message=isBest?(persisted?'Personal best • Ghost saved':'Personal best • This session only'):'Personal best '+format(oldBest.ticks);
  dialog('result',track.name+' • '+(medals[grade]||'Lap complete'),
    '<strong class="total">'+format(v.ticks)+'</strong><p>'+message+line+'</p>'+
    '<p>Five loops sealed. '+(higher<0?'Gold target beaten!':medals[higher]+' target '+track.goals[higher].toFixed(2)+' s.')+'</p>'+
    button('retry','Race again',true)+'<div class="pair">'+button('book','Course book')+button('next','Next track')+'</div>');
}
function close(action){
  const end=menu==='result';menu='';modal.close();previous=performance.now();
  if(end&&action!=='next')load(track.index);
  if(action==='retry')launch();
  if(action==='next')load(track.index+1);
  if(action==='help')help();
  if(action==='book')pause();
  if(/^[0-5]$/.test(action))load(+action);
}
modal.onclick=e=>{const a=e.target.closest('button')?.dataset.act;if(a)close(a);};
modal.oncancel=e=>{e.preventDefault();close('back');};
$('pause').onclick=pause;$('help').onclick=help;$('go').onclick=launch;
for(const [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{play('swap');load(track.index+d);};
$('ghost').onclick=()=>{showGhost=!showGhost;store('ghost',showGhost);options();play('button');};
$('sound').onclick=()=>{sound=!sound;store('sound',sound);options();if(sound){unlock();play('button');}};
const keys={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'brake',s:'brake',' ':'brake'};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(sound)unlock();
  const k=e.key.toLowerCase();
  if(menu){
    if(k==='p'&&menu==='pause')close('back');
    if(k==='r'&&!e.repeat)close('retry');
    return;
  }
  if((k===' '||k==='enter')&&e.target.closest('#drive button')){
    e.preventDefault();if(!e.repeat)set(k,e.target.id);return;
  }
  if(k==='p'||k==='escape'){e.preventDefault();if(!e.repeat)pause();return;}
  if(k==='r'||(k==='enter'&&mode==='idle'&&e.target===document.body)){
    e.preventDefault();if(!e.repeat)launch();return;
  }
  if(Object.hasOwn(keys,k)&&(k!==' '||mode!=='idle'||e.target===document.body)){
    e.preventDefault();if(!e.repeat)set(k,keys[k]);
  }
});
document.addEventListener('keyup',e=>set(e.key.toLowerCase(),null));
document.addEventListener('pointerdown',()=>{if(sound)unlock();},{capture:true});
const pad=$('drive');
for(const button of pad.children){
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);set(e.pointerId,button.id);};
  button.onpointermove=e=>{
    if(button.hasPointerCapture(e.pointerId)&&button.id!=='brake'){
      const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')?.id;
      if(key==='left'||key==='right')set(e.pointerId,key);
    }
  };
  button.onpointerup=button.onlostpointercapture=button.onpointercancel=e=>set(e.pointerId,null);
}
function away(){clear();if(mode==='race'||mode==='count')pause();}
addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{previous=performance.now();if(document.hidden)away();});
function frame(now){
  const dt=Math.max(0,(now-previous)/1000);previous=now;
  if(!menu&&!document.hidden){
    anim+=dt;
    if(dt>.5&&(mode==='race'||mode==='count'))pause();
    else if(mode==='stamp'){
      stamp-=dt;
      if(stamp<=0)result();else if(motion())draw();
    }else{
      let racingTime=dt;
      if(mode==='count'){
        const n=Math.ceil(count);
        racingTime=Math.max(0,dt-count);
        count=dt+1e-8>=count?0:count-dt;
        if(!count){mode='race';play('start');}
        else if(Math.ceil(count)<n)play('button');
      }
      if(mode==='race'){
        remainder+=racingTime*Hz;
        const steer=Number(control('right'))-Number(control('left')),brake=control('brake');
        while(remainder>=1-1e-8&&!v.finished){
          const n=v.splits.length,hit=v.hit,ruler=v.ruler;
          step(track,v,steer,brake);remainder--;pens.mark(v);
          if(v.finished)complete();
          else if(v.hit>hit)play('turn');
          else if(v.ruler&&!ruler)play('boost');
          else if(v.splits.length>n)play('cap');
        }
      }
      elapsed+=dt;
      if(mode!=='idle'||(motion()&&elapsed>.08)){draw();elapsed=0;}
    }
  }
  requestAnimationFrame(frame);
}
const index=read('track');
await Promise.allSettled([document.fonts.load('700 26px Caveat'),document.fonts.load('800 24px Saira'),document.fonts.load('20px Mono')]);
load(Number.isInteger(index)&&courses[index]?index:0);
requestAnimationFrame(frame);
