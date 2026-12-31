import {build,car,step,finish,valid,courses,Hz,angle,ink,threat,W,H} from './race.js';
import {lesson,approach,sectionTime,starCount} from './club.js';
import {painter,gauge,thumbnail,decal} from './paper.js';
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
// Leave the original times in the book. Only the new course geometry
// can share ghosts, and sound, track and ghost preferences still apply.
const recent=[],starBest=courses.map((_,i)=>{
  const n=read('stars.'+i);return Number.isInteger(n)&&n>=0&&n<=5?n:0;
});
let book,section,cursor,playhead,watching=false,slow=true;
const records=courses.map((_,i)=>{const r=read('lap.'+i);return valid(r)?r:null;});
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
  const study=mode==='study',running=mode==='race';
  const sample=study&&book.frames[cursor];
  const view=study?{...sample,ticks:cursor,splits:book.splits.filter(n=>n<=cursor)}:v;
  const brake=study?sample.brake:control('brake');
  pens.draw(view,{race:running||mode==='stamp',best:showGhost?best:null,brake,motion:motion(),clock:anim,
    count,stamp,study,book,index:section,review:recent[track.index]||best});
  gauge($('dial'),view,brake);
  const start=section==null?0:book.starts[section];
  text('clock',format(view.ticks-start));
  $('fill').style.clipPath='inset(0 '+(100-100*view.best/track.length)+'% 0 0)';
  const n=view.splits.length,delta=best&&n?view.splits[n-1]-best.splits[n-1]:null;
  text('stars',ink.map((_,i)=>view.stars&(1<<i)?'★':'☆').join(''));
  text('delta',section==null?'Seal '+n+' / 5':'Turn '+(section+1)+' / 5');
  if(study){
    $('tape').value=cursor;
    text('command',(sample.turn===0?'Straight':sample.turn>0?'Right':'Left')+
      (brake?' + brake':sample.ruler?' • ruler':sample.kick?' • kick':sample.spring?' • wound':' • gas'));
    text('split','Red = brake');
    text('hint',book.notes[section]);
    return;
  }
  text('split',mode==='stamp'?'Sealed!':count>0?'Ready '+Math.ceil(count):running?
    v.hit?'Impact':brake?'Braking':v.ruler?'Ruler boost':v.wet?'Wet ink':v.kick?'Kick!':v.spring?'Wound up':
    section!=null?'Practice':delta!=null?'Split '+diff(delta):'On track':'One lap');
  const arm=threat(track,v);
  const blot=arm&&(arm.i<n?'Dodge the blot’s purple ink!':'Take the '+colors[arm.i].toLowerCase()+' star to pull back the blot’s arm.');
  const backward=running&&Math.abs(angle(v.a-track.at(v.s).a))>2;
  text('hint',mode==='idle'?track.hint:count>0?(section==null?'Auto throttle. Steer with ◀ ▶ or A / D. Space brakes.':book.notes[section]):
    mode==='stamp'?'The seal is complete.':backward?'Wrong way! Hold Brake and steer to turn around.':
    v.stain?'Inked! Straighten the wheels until you have grip.':
    v.hit?'Brake earlier and turn back toward the arrows.':v.wet?'Wet ink! Ease through the slide.':blot||(
    v.spring?'Release steering and brake for a spring kick!':v.ruler?'Ruler boost! Straighten up for the exit.':
    section!=null?book.notes[section]:track.hint));
}
function info(){
  const idle=mode==='idle',study=mode==='study',corner=section!=null;
  document.body.classList.toggle('studying',study);
  document.body.classList.toggle('ready',idle||study);
  $('pause').title=idle||study?'Course book':'Pause and settings';
  $('pause').setAttribute('aria-label',$('pause').title);
  text('number',corner?'Practice • '+(section+1)+' / 5':'Book • '+two(track.index+1)+' / '+two(courses.length));
  text('name',track.name);
  text('timeLabel',study?'Club line':corner?'Practice':'Lap time');
  text('bestLabel',corner?'Club target':'Personal best');
  text('best',corner?format(book.splits[section]-book.starts[section]):best?format(best.ticks):'--:--.--');
  page.setAttribute('aria-label',track.name+(study?'. Trace the line or use the slider. Red means brake.':'. Drive clockwise on the notebook, starting at the chequered line.'));
  document.querySelectorAll('.times span').forEach((el,i)=>{
    el.querySelector('b').textContent=track.goals[i].toFixed(2);
    el.classList.toggle('met',!!best&&best.ticks<=track.goals[i]*Hz);
  });
  for(const id of ['prev','next','name'])$(id).disabled=!idle;
  text('go',study?'Practise turn':corner?'Retry turn':idle?'Start lap':'Restart lap');
  text('study',study?'Back to lap':'Study');
  $('ghost').disabled=corner;
  for(const id of ['go','study'])$(id).disabled=mode==='stamp';
  options();draw();
}
function load(i){
  track=build((i+courses.length)%courses.length);
  store('track',track.index);best=records[track.index];book=lesson(track);
  clear();v=car(track);pens.start(track);mode='idle';count=0;section=null;
  info();
}
function launch(turn=null){
  if(menu||mode==='stamp')return;
  section=turn;clear();best=records[track.index];
  v=turn==null?car(track):approach(track,book,turn);pens.start(track);
  mode='count';count=turn==null?3:2;remainder=0;previous=performance.now();elapsed=0;
  info();play('button');
}
function playback(on){
  watching=on;playhead=cursor;
  text('watch',on?'Pause':'Play');$('watch').setAttribute('aria-pressed',on);
}
function studyTurn(i){
  clear();section=i;mode='study';count=0;pens.start(track);
  const a=book.starts[i],b=book.splits[i];
  cursor=Math.max(a,book.marks[i]-24);playback(false);
  $('tape').min=a;$('tape').max=b-1;
  for(const [j,el] of [...$('sectors').children].entries())el.setAttribute('aria-pressed',j===i);
  info();
}
const colors=['Red','Black','Blue','Gold','Pink'];
for(let j=0;j<5;j++){
  const el=document.createElement('button');
  el.innerHTML=two(j+1)+'<small>'+colors[j]+'</small>';
  el.style.setProperty('--tone',ink[j]);el.onclick=()=>studyTurn(j);$('sectors').append(el);
}
$('tape').oninput=()=>{cursor=+$('tape').value;playback(false);draw();};
$('watch').onclick=()=>{
  if(!watching&&(cursor===Math.max(book.starts[section],book.marks[section]-24)||cursor===book.splits[section]-1))cursor=book.starts[section];
  playback(!watching);draw();
};
$('pace').onclick=()=>{
  slow=!slow;$('pace').setAttribute('aria-pressed',slow);text('pace',slow?'½ pace':'1× pace');
};
// Tap the actual road to open a turn or trace the driver's inputs by hand.
function trace(e){
  const rect=page.getBoundingClientRect();
  const x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
  let distance=Infinity,k=0;
  for(const [i,f] of book.frames.entries()){
    const d=(x-f.x)**2+(y-f.y)**2;
    if(d<distance){k=i;distance=d;}
  }
  if(distance>110**2)return;
  if(k<book.starts[section]||k>=book.splits[section])studyTurn(book.splits.findIndex(n=>n>k));
  cursor=k;playback(false);draw();
}
page.onpointerdown=e=>{if(mode==='study'){page.setPointerCapture(e.pointerId);trace(e);}};
page.onpointermove=e=>{if(mode==='study'&&page.hasPointerCapture(e.pointerId))trace(e);};
$('study').onclick=()=>{
  if(mode==='study')load(track.index);
  else if(mode==='idle'||section!=null)studyTurn(section??0);
  else pause();
};
function dialog(kind,title,contents){
  clear();menu=kind;
  modal.innerHTML='<canvas class="cardMark" aria-hidden="true" width="244" height="98"></canvas>'+
    '<small>Motor club • Class 1–B</small><h2 id="title">'+title+'</h2>'+contents;
  decal(modal.querySelector('canvas').getContext('2d'),135,50,ink[track.index%5],track.index+1,1.14);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;modal.querySelector('button').focus({preventScroll:true});
}
const button=(action,label,primary=false)=>'<button data-act="'+action+'" class="'+(primary?'gold':'')+'">'+label+'</button>';
function pause(){
  if(menu||mode==='stamp')return;
  const running=mode==='race'||mode==='count';
  const cards=courses.map((c,i)=>{
    const record=records[i],legacy=!record&&read(i);
    const medal=record?c.goals.findIndex(sec=>record.ticks<=sec*Hz):-1;
    return '<button data-act="'+i+'" class="'+(starBest[i]===5?'five':'')+'" aria-current="'+(i===track.index)+'">'+two(i+1)+' '+c.name+
      '<canvas width="192" height="165" aria-hidden="true"></canvas><small>'+
      (record?format(record.ticks):valid(legacy)?'Old '+format(legacy.ticks):'Unrun')+
      '</small><span>'+(medals[medal]||'–')+' • '+(starBest[i]===5?'★★★★★':starBest[i]+'/5 ★')+'</span></button>';
  }).join('');
  dialog('pause',running?'Paused':'Course book',button('back',running?'Resume':mode==='study'?'Back to study':'Back to lap',true)+
    '<div class="pair">'+button('help','How to drive')+button('notes',running?'Leave & study':'Study line')+'</div>'+
    '<h3>Best laps • '+starBest.reduce((a,b)=>a+b,0)+' / 30 stars</h3><div class="cards">'+cards+'</div>');
  modal.querySelectorAll('.cards canvas').forEach((c,i)=>thumbnail(c,build(i)));
}
function help(){
  if(mode==='stamp')return;
  dialog('help','Driver’s notes',
    '<p class="tip">One lap. Five inks. Trap the blot!</p>'+
    '<p><b>Drive clockwise.</b> The motor runs on its own. Steer with ◀ ▶ or A / D. Brake with a second thumb, Space, S or ↓. Tap before a bend. Hold and steer to turn around.</p>'+
    '<p><b>Wind the spring.</b> Pass over a star without a bump. Release steering and brake while the gold arc is lit to kick forward. All five stars are optional.</p>'+
    '<p><b>Outsmart the blot.</b> It inks the exit. Get the matching star to pull its arm back, or go around the purple pool. Only the ink slides.</p>'+
    '<p><b>Use the desk.</b> Rulers cut corners. Wet ink slides. Clip the paper or supplies and the spring unwinds.</p>'+
    '<p><b>Study.</b> Pick a turn, drag along the road or play the club lap. Green means drive, red means brake. Blue dashes trace your last lap. Practise with a running start. Half pace affects playback only.</p>'+
    '<p><b>Ghost.</b> Race your best lap. Negative splits mean you’re ahead. Enter starts, R retries, P opens the course book.</p>'+button('back','Return',true));
}
function complete(){
  mode='stamp';stamp=motion()?1.47:.25;
  play('won');clear();
  oldBest=best;isBest=!best||v.ticks<best.ticks;
  const i=track.index;
  recent[i]=finish(v);
  if(isBest){
    records[i]=recent[i];
    persisted=store('lap.'+i,records[i]);
  }
  if(starCount(v.stars)>starBest[i]){
    starBest[i]=starCount(v.stars);store('stars.'+i,starBest[i]);
  }
  info();
}
function result(){
  const grade=rank(v.ticks),higher=grade<0?2:grade-1;
  const line=oldBest?' · '+diff(v.ticks-oldBest.ticks)+' vs best':'';
  const message=isBest?(persisted?'Best lap • Ghost saved':'Best lap • This session only'):'Best '+format(oldBest.ticks);
  const target=oldBest?.splits||book.splits;
  const gaps=v.splits.map((_,i)=>sectionTime(v.splits,i)-sectionTime(target,i));
  const slowest=gaps.indexOf(Math.max(...gaps));
  const legs=gaps.map((gap,i)=>'<button data-act="turn'+i+'" style="--tone:'+ink[i]+'">'+
    (v.stars&1<<i?'★ ':'')+two(i+1)+'<b class="'+(gap<=0?'fast':'')+'">'+diff(gap).replace(' s','')+'</b></button>').join('');
  dialog('result',track.name,
    '<div class="ticket"><strong class="total">'+format(v.ticks)+'</strong><span class="badge">'+(medals[grade]||'Sealed')+'</span></div>'+
    '<p>'+message+line+'</p><p>'+starCount(v.stars)+'/5 stars • '+(v.contacts?v.contacts+' bump'+(v.contacts===1?'':'s'):'Clean lap')+
    (higher<0?'':' • '+medals[higher]+' at '+track.goals[higher].toFixed(2))+'</p>'+
    '<h3>Seconds vs '+(oldBest?'previous best':'club lap')+'</h3><div class="legs">'+legs+'</div>'+
    '<p class="tip">'+(gaps[slowest]>0?'Try turn '+two(slowest+1)+' again. ':'Quick in every section! ')+'Tap a split to study.</p>'+
    button('retry','Race again',true)+'<div class="pair">'+button('book','Course book')+button('next','Next track')+'</div>');
}
function practiceEnd(){
  const n=section,got=v.stars&1<<n;
  const gap=v.ticks-book.splits[n];
  play(got?'cap':'button');
  dialog('drill','Turn '+two(n+1),
    '<div class="ticket"><strong class="total">'+format(v.ticks-book.starts[n])+'</strong><span class="badge">'+(got?'★ Got it':'Missed star')+'</span></div>'+
    '<p>'+diff(gap)+' vs club • Practice only</p><p class="tip">'+book.notes[n]+'</p>'+
    button('retry','Try turn again',true)+'<div class="pair">'+button('notes','Study line')+button('full','Full lap')+'</div>');
}
function close(action){
  const end=menu==='result',drill=menu==='drill';menu='';modal.close();previous=performance.now();
  if(action.startsWith('turn')){studyTurn(+action.at(-1));return;}
  if(action==='notes'||(drill&&action==='back')){studyTurn(section??v.splits.length%5);return;}
  if(action==='retry'){launch(section);return;}
  if(action==='full'){launch();return;}
  if(action==='next'){load(track.index+1);return;}
  if(/^[0-5]$/.test(action)){load(+action);return;}
  if(end)load(track.index);
  if(action==='help')help();
  if(action==='book')pause();
}
modal.onclick=e=>{const a=e.target.closest('button')?.dataset.act;if(a)close(a);};
modal.oncancel=e=>{e.preventDefault();close('back');};
$('pause').onclick=pause;$('help').onclick=help;$('go').onclick=()=>launch(section);$('name').onclick=pause;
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
  if((k==='enter'||(k===' '&&mode==='idle'))&&e.target.closest('#drive button')){
    e.preventDefault();if(!e.repeat)set(k,e.target.id);return;
  }
  if(k==='p'||k==='escape'){e.preventDefault();if(!e.repeat)pause();return;}
  if(mode==='study')return;
  if(k==='r'||(k==='enter'&&mode==='idle'&&e.target===document.body)){
    e.preventDefault();if(!e.repeat)launch(section);return;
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
function away(){clear();if(mode==='study')playback(false);if(mode==='race'||mode==='count')pause();}
addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{previous=performance.now();if(document.hidden)away();});
function frame(now){
  const dt=Math.max(0,(now-previous)/1000);previous=now;
  if(!menu&&!document.hidden){
    anim+=dt;
    if(dt>.5&&(mode==='race'||mode==='count'))pause();
    else if(mode==='study'){
      if(watching){
        playhead+=Math.min(dt,.1)*Hz*(slow?.5:1);
        const end=book.splits[section]-1;
        cursor=Math.min(end,Math.floor(playhead));
        if(cursor===end)playback(false);
        draw();
      }
    }else if(mode==='stamp'){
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
          const n=v.splits.length,hit=v.hit,ruler=v.ruler,kick=v.kick,stars=v.stars,stain=v.stain;
          step(track,v,steer,brake);remainder--;pens.mark(v,brake);
          if(section!=null&&v.splits.length>section){practiceEnd();break;}
          if(v.finished)complete();
          else if(!stain&&v.stain)play('freeze');
          else if(v.hit>hit)play('turn');
          else if((v.ruler&&!ruler)||v.kick>kick)play('boost');
          else if(stars!==v.stars)play('enter');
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
