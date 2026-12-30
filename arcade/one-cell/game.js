import {Tower, floors, id, centre, symbols, light, life, totalEyes} from './tower.js';
import {painter, scope, glyph} from './paint.js';
import {unlock, fx} from '../short-circuit/audio.js';

const $=id=>document.getElementById(id), modal=$('modal'), field=$('map');
const draw=painter($('board')), key='hq.oneCell.1';
const pref=matchMedia('(prefers-reduced-motion:reduce)');
const still=new URLSearchParams(location.search).has('still');
let motion=!still&&!pref.matches;
const defaults={floor:0,bank:0,best:0,scores:[],sound:true,run:0};
let save={...defaults};
try{
  const d=JSON.parse(localStorage.getItem(key));
  if(d&&Number.isInteger(d.floor)&&floors[d.floor]&&Number.isSafeInteger(d.bank)&&Number.isSafeInteger(d.best)
    &&Number.isSafeInteger(d.run)&&Array.isArray(d.scores)){
    save={...defaults,...d,scores:d.scores.filter(v=>v&&Number.isSafeInteger(v.score)).slice(0,5)};
  }
}catch{}
function store(){try{localStorage.setItem(key,JSON.stringify(save));}catch{}}
const play=name=>{if(save.sound)fx(name);};
const digits=n=>String(n).padStart(6,'0');
const pair=n=>String(n).padStart(2,'0');
const clock=n=>pair(Math.floor(n/60))+':'+pair(Math.floor(n%60));
const tag=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);
const dirs=[[0,-1],[-1,0],[0,1],[1,0]];
const moves=['arrowup','arrowleft','arrowdown','arrowright','w','a','s','d'];
let b,menu='',held=-1,last=performance.now(),painted=-1,elapsed=0,ending=-1;
let hint='',until=-1,bank,score,previous='',lastSeen=false;
const tiles=[];
const text=(name,value)=>{if($(name).textContent!==value)$(name).textContent=value;};
function say(s){text('announce',s);}
function tell(s,delay=2.8){hint=s;until=elapsed+delay;}
function start(){
  b=new Tower(save.floor,save.run);
  bank=save.bank;score=bank;until=ending=-1;held=-1;previous='';
  text('name',b.floor.title);
  text('level',pair(save.floor+1)+' / 07');
  $('board').width=$('board').height=Math.min(1080,Math.max(720,Math.ceil(innerWidth*1.8)));
  field.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
  tiles[b.start].tabIndex=0;
  for(let i=0;i<81;i++)describe(i);
  announceFloor();render();
}
function announceFloor(){say('Floor '+(b.level+1)+'. '+b.floor.title+'. '+b.floor.tip);}
function describe(i){
  const [x,y]=centre(i),ch=b.tiles[i],e=b.eyes.find(q=>q.pos===i),contact=b.eyes.find(q=>q.port===i&&!q.ally);
  const name=contact?'Contact '+contact.name:e?(e.ally?'Ally ':'Eye ')+e.name:
    ch==='^'?'Lift':ch==='='?'Timed piston':b.cover.has(i)?'Flower cover':/[a-d]/.test(ch)&&b.blocked(i)?'Gate '+ch.toUpperCase():
    b.blocked(i)?'Wall':ch==='S'?'Entrance':'Walkway';
  tiles[i].setAttribute('aria-label','Row '+(y+1)+', column '+(x+1)+', '+name);
}
function tune(e){
  if(e.ally){tell('Ally '+e.name+' • Pulse to distract the other eyes.');return;}
  b.focus=e;play('button');
  const [x,y]=centre(e.port);
  tell('Eye '+e.name+' • Watch LIVE when the gold frame reaches a ?.');
  say('Contact '+e.name+' at row '+(y+1)+', column '+(x+1));
}
function nextEye(){
  if(b.puzzle||b.done)return;
  const eyes=b.eyes.filter(e=>!e.ally);
  if(eyes.length)tune(eyes[(eyes.indexOf(b.focus)+1)%eyes.length]);
}
function link(){
  if(!b.link())return;
  held=-1;until=0;
  render();
  $('codes').firstElementChild.focus({preventScroll:true});
}
function tap(i){
  if(b.puzzle||b.done||b.stun)return;
  held=-1;
  const e=b.eyes.find(q=>q.pos===i||(q.name==='M'&&b.tiles[i]==='*'));
  if(b.canLink&&(i===b.target||e===b.here)){link();return;}
  if(e){tune(e);return;}
  if(b.tiles[i]==='^'&&b.alive!==b.eyes.length){tell('The lift needs every eye on this floor.');return;}
  until=0;
  b.go(i);
}
for(let y=0;y<9;y++){
  const row=document.createElement('div');row.setAttribute('role','row');
  for(let x=0;x<9;x++){
    const i=id(x,y),el=document.createElement('button');
    el.setAttribute('role','gridcell');el.tabIndex=-1;
    el.style.cssText='left:'+100*x/9+'%;top:'+100*y/9+'%;width:11.112%;height:11.112%;';
    el.onclick=()=>tap(i);
    tiles.push(el);row.append(el);
  }
  field.append(row);
}
function release(){held=-1;}
function hold(i){
  if(menu||b.puzzle||b.done)return;
  held=i;until=0;b.path=[];b.step(...dirs[i]);
}
for(const el of $('pad').querySelectorAll('button')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);hold(+el.dataset.dir);};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
  el.onclick=e=>{if(!e.detail)b.step(...dirs[+el.dataset.dir]);};
}
function answer(code){
  if(!b.puzzle||b.puzzle.replay)return;
  b.answer(code);
  if(!b.puzzle&&!b.done){field.inert=false;tiles[b.target].focus({preventScroll:true});}
}
for(const [i,name] of symbols.entries()){
  const el=document.createElement('button'),art=document.createElement('canvas');
  el.dataset.code=i;
  el.setAttribute('aria-label',(i+1)+' '+name);
  el.style.setProperty('--tone',light[i]);art.width=art.height=96;art.setAttribute('aria-hidden','true');
  const c=art.getContext('2d');c.lineCap='round';glyph(c,48,48,i,36);
  el.append(art,name);el.onclick=()=>answer(i);$('codes').append(el);
}
function replay(){
  const p=b.puzzle;
  if(!p)return;
  p.replay=p.replay?0:p.eye.pattern.length*p.eye.rate;
  play('button');
}
function cancel(){
  b.puzzle=null;until=0;field.inert=false;
  tiles[b.target].focus({preventScroll:true});
}
$('tune').onclick=nextEye;
$('undo').onclick=()=>b.puzzle?.answers.pop();
$('replay').onclick=replay;
$('cancel').onclick=cancel;
$('link').onclick=link;
$('pulse').onclick=()=>b.pulse();
$('pause').onclick=pause;
$('help').onclick=guide;
$('sound').onclick=()=>{
  save.sound=!save.sound;store();
  if(save.sound){unlock();play('turn');}
  $('sound').setAttribute('aria-pressed',save.sound);
};
$('sound').setAttribute('aria-pressed',save.sound);

function dialog(kind,title,content){
  held=-1;menu=kind;
  modal.innerHTML='<small>BIOMAN • ONE CELL</small><h2 id="title">'+title+'</h2>'+content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('input,button')?.focus();
}
const button=(go,title,primary=false)=>'<button data-go="'+go+'" class="'+(primary?'gold':'')+'">'+title+'</button>';
function close(){menu='';modal.close();last=performance.now();}
function pause(){
  if(menu||b.done)return;
  const table=save.scores.map((v,i)=>'<p>'+pair(i+1)+' &nbsp; '+tag(v.name)+' &nbsp; '+digits(v.score)+'</p>').join('');
  dialog('pause','Paused',button('back','Resume',true)+
    '<div class="pair">'+button('help','Field guide')+button('motion',motion?'Reduce motion':'Allow motion')+'</div>'+
    '<p><b>Floor '+(b.level+1)+' • '+b.floor.title+'</b><br>'+b.steps+' moves · '+b.caught+' detections · '+clock(b.seconds)+'</p>'+
    '<small>LOCAL HIGH SCORES</small>'+(table||'<p>Convert the Master Eye to sign the cabinet.</p>')+
    '<div class="pair">'+button('retry','Restart floor')+button('reset','New run')+'</div>');
}
function guide(){
  dialog('guide','Field guide',
    '<p><b>Move.</b> Tap a square to walk or use the direction pad. Avoid light cones. Red means you are seen. Break sight before the meter fills or return to your last converted pad. Your allies stay.</p>'+
    '<p><b>Read.</b> Tap an eye to tune the scope. Watch the LIVE symbol when the gold frame passes a question mark. Closed lashes mean a blink.</p>'+
    '<p><b>Link.</b> Stand on the gold letter behind an eye. Link when hidden. Fill every ? in order. Replay scan repeats the signal safely. A wrong splice trips the alarm.</p>'+
    '<p><b>Grow.</b> Each ally opens matching gates. Its pad and flower stop light. Pulse draws eyes to the last ally, then closes them briefly. Green ticks show how long a piston stays open. Hide under sliding shields.</p>'+
    '<p><b>Ascend.</b> Convert every eye and reach the lift. On floor 7, force the Master Eye shut with a pulse and link at M. Fewer steps, less time, correct answers and clean stealth earn points.</p>'+
    '<p>Arrows or WASD move · Q tunes · Enter links · Space pulses · 1–5 answer · R replays · P pauses</p>'+button('back','Return',true));
}
function result(){
  const final=b.level===floors.length-1;
  const next=final?'<form><label>Sign the cabinet <input id="initials" pattern="[a-zA-Z0-9]{3}" minlength="3" maxlength="3" required placeholder="AAA" autocomplete="off" aria-label="Three initials"></label><button class="gold">Save score</button></form>'+button('next','Play again'):button('next','Ascend • '+floors[b.level+1].title,true);
  dialog('result',final?'The tower lives':'Floor clear',
    '<strong class="total">'+digits(score)+'</strong>'+
    '<p><b>'+(final?totalEyes+' allies across seven floors':b.floor.title+' · +'+b.score)+'</b><br>'+
    b.steps+' steps · '+clock(b.seconds)+' · '+b.errors+' wrong · '+(b.caught?b.caught+' detections':'Clean stealth +1000')+'</p>'+next);
}
modal.onsubmit=e=>{
  e.preventDefault();
  const name=tag($('initials').value);
  if(name.length!==3)return;
  save.scores=[...save.scores,{name,score}].sort((a,bv)=>bv.score-a.score).slice(0,5);
  store();close();start();pause();
};
modal.oncancel=e=>{e.preventDefault();if(menu!=='result')close();};
modal.onclick=e=>{
  const action=e.target.closest('button')?.dataset.go;
  if(!action)return;
  close();
  if(action==='help')guide();
  if(action==='motion'){motion=!motion;pause();}
  if(action==='reset')dialog('confirm','New run?','<p>Start at floor 1 with a new signal sequence. The leaderboard stays.</p>'+button('yes','Start over',true)+button('back','Cancel'));
  if(action==='yes'){save.bank=save.floor=0;save.run++;store();start();}
  if(action==='next'||action==='retry')start();
};

function events(){
  for(const {type,eye} of b.events){
    switch(type){
      case 'caught':play('fault');held=-1;tell(b.alive?'Detected! Returning to your last living pad.':'Detected! Returning to the entrance.',2.7);break;
      case 'wrong':play('fault');held=-1;tell('Wrong signal. Replay the scan and watch each ?.',3.3);break;
      case 'blocked':
        tell(b.tiles.includes('=')?'Path blocked. Check gates or wait for green piston lights.':'Path blocked. Convert the eye marked on the gate.',2);
        break;
      case 'pulse':play('freeze');until=0;break;
      case 'bloom':
        play('bulb');
        for(let i=0;i<81;i++)describe(i);
        tell('Eye '+eye.name+' is alive. Its flower and pad block light.',1.45);
        break;
      case 'finish':{
        play('won');held=-1;ending=0;score=bank+b.score;
        const final=b.level===floors.length-1;
        save.floor=final?0:b.level+1;
        if(final)save.run++;
        save.bank=final?0:score;save.best=Math.max(save.best,score);store();
        break;
      }
      default:play('button');
    }
  }
  b.events.length=0;
}

function message(){
  const q=b.puzzle;
  if(q){
    if(q.replay)return 'Watch LIVE as the frame passes each ?. Remember the symbols in order.';
    return 'Fill ? '+(q.answers.length+1)+' of '+q.eye.holes.length+' from the scan. Replay if you missed it.';
  }
  if(b.done)return b.level===floors.length-1?'One pulse. One living tower.':'Lift rising…';
  if(b.stun)return hint;
  if(b.seen)return 'In sight! Get behind cover before the meter fills.';
  if(b.alive===b.eyes.length)return 'All eyes alive. Reach the glowing lift to ascend.';
  if(elapsed<until&&!(b.still&&b.here&&b.canLink))return hint;
  if(b.still&&b.here){
    if(b.here.name==='M'&&b.alive!==2)return 'Link both sentries before converting the Master Eye.';
    if(b.canLink)return 'Hidden at '+b.here.name+'. Press LINK to fill the missing signal.';
    if(b.here.name==='M')return b.time<b.lure?'The allies are closing the iris. Link on the blink.':b.cool?'Pulse recharging. Stay out of sight until it’s ready.':'Pulse here to close the Master Eye. Link during the blink.';
  }
  if(b.blinking)return 'Eyes closed. Move now or reach a contact to link.';
  if(!b.alive)return b.floor.tip;
  switch(b.level){
    case 0:return 'Gate A opened. Pulse as you cross the beam to B.';
    case 1:return 'Wait on A. Cross to B as the green piston lights come on.';
    case 2:return b.alive===1?'Pulse at the fork. Pick a side before both eyes reopen.':'Rest on the flower. Watch the other eye before crossing.';
    case 3:return b.alive===1?'Slip through A when B looks away.':'Follow the shield east. Duck into a gap if it passes you.';
    case 4:return b.alive===1?'Link the second root to open both wings.':
      b.alive===2?'Climb either wing. The piston connects them.':'Cross the upper piston to the last wing. Watch its sweep.';
    case 5:return b.alive===1?'Cross the flower and slip past B.':
      b.alive===2?'Choose the piston or the lower gate. Watch C.':'Use the moving shield to cross the last piston.';
    default:return b.alive===1?'Cross via the flower. Link the second sentry.':'Rest on a flower below a piston. Pulse on the way to M.';
  }
}
function render(){
  const q=b.puzzle;
  const t=motion?b.time:0;
  draw(b,t,motion,ending);scope($('scope'),b,t);
  const hidden=!q;
  $('walk').hidden=!hidden;$('solve').hidden=hidden;field.inert=!!q;
  if(q){
    for(const el of $('codes').children)el.disabled=!!q.replay;
    $('undo').disabled=!q.answers.length||!!q.replay;
    text('replay',q.replay?'Stop replay':'Replay scan');
  }
  const active=q?.replay?Math.floor((q.eye.pattern.length*q.eye.rate-q.replay)/q.eye.rate):b.focus.scan.step;
  const reading=b.focus.name+' step '+(active+1)+', '+symbols[b.focus.pattern[active]];
  if(previous!==reading&&(!q||q.replay)){
    previous=reading;
    const seq=[...b.focus.pattern].map((c,i)=>b.focus.holes.includes(i)?'missing':symbols[c]).join(', ');
    $('tune').setAttribute('aria-label','Tune eye. '+reading+'. Sequence '+seq);
    if(q)say(reading);
  }
  const danger=b.seen||b.stun;
  document.querySelector('.case').classList.toggle('alert',!!danger);
  $('danger').style.width=(100*b.alarm)+'%';
  $('danger').parentNode.setAttribute('aria-valuenow',Math.round(100*b.alarm));
  text('status',danger?'SEEN':b.blinking?'BLINK':'HIDDEN');
  if(b.seen&&!lastSeen)play('enter');
  lastSeen=b.seen;
  text('points',digits(b.done?score:bank+b.alive*1000));
  text('time',clock(b.seconds));text('eyes',b.alive+' / '+b.eyes.length);
  text('best','BEST '+digits(save.best));
  text('hint',message());
  text('charge',b.cool?Math.ceil(b.cool)+' s':b.count===1?'1 ally':b.count?b.count+' allies':'No allies');
  text('contact',b.here?'Eye '+b.here.name:'On pad');
  $('link').disabled=!b.canLink||b.done;
  $('pulse').disabled=!b.count||!!b.cool||!!b.stun||b.done;
  for(const k of ['help','pause','tune'])$(k).disabled=b.done;
}

function tick(now){
  const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
  if(!menu&&!document.hidden){
    elapsed+=dt;
    if(held>=0&&!b.stun)b.step(...dirs[held]);
    b.tick(dt);events();
    if(ending>=0){
      ending+=dt;
      if(ending>(b.level===floors.length-1?(motion?5.3:1.8):.84))result();
    }
    if(now-painted>=30){painted=now;render();}
  }
  requestAnimationFrame(tick);
}

function wake(){if(save.sound)unlock();}
document.addEventListener('pointerdown',wake,{capture:true});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  wake();
  const k=e.key.toLowerCase();
  if(menu){
    if(k==='p'&&menu==='pause')close();
    return;
  }
  if(b.done)return;
  if(k==='p'){pause();return;}
  if(e.key==='Escape'){
    e.preventDefault();if(b.puzzle)cancel();else pause();return;
  }
  if(b.puzzle){
    if(k==='r'&&!e.repeat)replay();
    if(/^[1-5]$/.test(k)&&!e.repeat)answer(+k-1);
    return;
  }
  const i=moves.indexOf(k);
  if(i>=0){e.preventDefault();if(!e.repeat)hold(i%4);return;}
  if(k==='q'&&!e.repeat)nextEye();
  if((e.target===document.body||field.contains(e.target)||e.target.closest('#pad'))&&!e.repeat){
    if(k===' '){e.preventDefault();b.pulse();}
    if(k==='enter'){e.preventDefault();link();}
  }
});
document.addEventListener('keyup',e=>{if(moves.includes(e.key.toLowerCase()))release();});
document.addEventListener('visibilitychange',()=>{
  release();last=performance.now();
  if(document.hidden&&b.started)pause();
});
window.addEventListener('blur',release);
pref.addEventListener('change',e=>{motion=!still&&!e.matches;});

function logo(){
  const c=$('badge').getContext('2d');
  c.translate(69,69);c.lineCap='round';
  for(const [r,col] of [[64,'#071420'],[60,'#afbbce'],[55,'#51687a'],[52,'#0d1d2e'],[48,'#126258']]){
    c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,7);c.fill();
  }
  c.rotate(.48);
  const wave=y=>22*Math.sin(y*.069);
  for(let y=-35;y<36;y+=7){
    c.strokeStyle='#ffd888';c.lineWidth=3;c.beginPath();c.moveTo(-wave(y),y);c.lineTo(wave(y),y);c.stroke();
  }
  for(const s of [-1,1]){
    c.strokeStyle=s<0?'#8bffcf':'#fffbe4';c.lineWidth=6;c.beginPath();
    for(let y=-36;y<=36;y++)c.lineTo(s*wave(y),y);c.stroke();
  }
}
for(const hue of life){
  const bulb=document.createElement('i');bulb.style.setProperty('--hue',hue);$('lamps').append(bulb);
}
logo();start();requestAnimationFrame(tick);
