import {Tower, floors, id, centre, program, decoded, samples, residue, symbols, light, life, totalEyes} from './tower.js';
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
let b,menu='',held=-1,last=performance.now(),painted=-1,elapsed=0,ending=-1,labelsAt=0;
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
  labelsAt=0;announceFloor();render();
}
function announceFloor(){say('Floor '+(b.level+1)+'. '+b.floor.title+'. '+b.floor.tip);}
function describe(i){
  const [x,y]=centre(i),ch=b.tiles[i],e=b.eyes.find(q=>q.pos===i),contact=b.eyes.find(q=>q.port===i&&!q.ally);
  const name=contact?'Contact '+contact.name:e?(e.ally?'Ally ':'Eye ')+e.name:
    ch==='^'?'Lift':ch==='='?'Timed piston':b.cover.has(i)?'Flower cover':/[a-d]/.test(ch)&&b.blocked(i)?'Gate '+ch.toUpperCase():
    b.blocked(i)?'Wall':ch==='S'?'Entrance':'Walkway';
  const trails=b.eyes.filter(e=>residue(e,e.tiles[i],b.time)>0&&!b.solid.has(i)).map(e=>e.name);
  const label='Row '+(y+1)+', column '+(x+1)+', '+name+(trails.length?', trail '+trails.join(' and '):'');
  if(tiles[i].getAttribute('aria-label')!==label)tiles[i].setAttribute('aria-label',label);
}
function tune(e){
  if(e.ally){tell('Ally '+e.name+' • Pulse to distract the other eyes.');return;}
  b.focus=e;play('button');
  const [x,y]=centre(e.port);
  tell(sampleHint(e));
  say('Contact '+e.name+' at row '+(y+1)+', column '+(x+1));
}
function nextEye(){
  if(b.puzzle||b.done)return;
  const eyes=b.eyes.filter(e=>!e.ally);
  if(eyes.length)tune(eyes[(eyes.indexOf(b.focus)+1)%eyes.length]);
}
function pointName(at){
  const [x,y]=centre(at);return 'row '+(y+1)+', column '+(x+1);
}
function aimLabel(i){
  const p=b.puzzle;
  return ' at '+pointName(p.buds[i])+(p.listeners[i]?', can catch '+[...p.listeners[i]].join(' and '):'');
}
function describeLink(){
  const p=b.puzzle;
  return p.redirect?'Choose where to plant. '+p.buds.map((at,i)=>at>=0?symbols[i]+aimLabel(i):'').filter(Boolean).join('. '):
    'Loop: '+[...p.eye.pattern].map(i=>symbols[i]).join(', ')+'. Which symbol follows '+p.pair.map(i=>symbols[p.eye.pattern[i]]).join(' then ')+'?';
}
function link(){
  if(!b.link())return;
  held=-1;until=0;
  render();say(describeLink());
  $('codes').firstElementChild.focus({preventScroll:true});
}
function tap(i){
  if(b.done||b.stun)return;
  if(b.puzzle){
    if(b.puzzle.redirect)answer(b.puzzle.buds.indexOf(i));
    return;
  }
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
  if(!b.puzzle)return;
  const redirect=b.puzzle.redirect;
  b.answer(code);
  if(b.puzzle&&!redirect){
    render();say(describeLink());
    $('codes').querySelector('button:enabled').focus({preventScroll:true});
  }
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
function tracePair(){
  if(!b.puzzle||b.puzzle.redirect)return;
  b.puzzle.trace=!b.puzzle.trace;
  if(b.puzzle.trace)say('Highlighted beats '+b.puzzle.pair.map(i=>i+1).join(' and '));
  play('button');
}
function cancel(){
  if(b.puzzle?.redirect){
    b.puzzle.redirect=false;render();say(describeLink());
    $('codes').firstElementChild.focus({preventScroll:true});
    return;
  }
  b.puzzle=null;until=0;field.inert=false;
  tiles[b.target].focus({preventScroll:true});
}
$('tune').onclick=nextEye;
$('trace').onclick=tracePair;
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
    '<p><b>Steal.</b> Tap to walk. Stop on a fading mint letter after its eye looks away. Standing still or crossing a lit beam earns nothing. Get out of sight before the red meter fills.</p>'+
    '<p><b>Intercept.</b> Two lights under an eye mean two samples. Cross a fresh square from a different sweep or let that eye scan a living lens or flower. Pulse lures it, then makes it blink. Walls and shields block the signal.</p>'+
    '<p><b>Predict.</b> When the matching gold pad turns green, go there and Link. Find the stolen pair clockwise on the dial. Pick the symbol that follows it, wrapping around if needed. Trace pair highlights the two beats.</p>'+
    '<p><b>Override.</b> Replace the predicted move. Pick a lit symbol to plant its flower on the matching tile. A letter beside a flower shows whose scan it can catch when the lane is clear. A mistake costs points and returns you to your last ally. You keep your samples.</p>'+
    '<p><b>Climb.</b> Green ticks count down an open piston. Hide under the moving shield. Convert each eye to unlock the lift. At the top, force a blink to Link at M.</p>'+
    '<p>Arrows or WASD move · Q tunes · Enter links · Space pulses · 1–5 choose · R traces · P pauses</p>'+button('back','Return',true));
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
      case 'wrong':play('fault');held=-1;tell('Wrong prediction. Samples kept. Try Trace pair.',3.3);break;
      case 'steal':play('turn');tell(sampleHint(eye),1.7);break;
      case 'intercept':play('button');tell('Ally '+eye.intercept.source+' intercepted '+eye.name+'. '+(decoded(eye)?'Program complete.':'Catch its trail.'),2);break;
      case 'blocked':
        tell(b.tiles.includes('=')?'Path blocked. Check gates or wait for green piston lights.':'Path blocked. Convert the eye marked on the gate.',2);
        break;
      case 'pulse':play('freeze');until=0;break;
      case 'bloom':
        play('bulb');
        labelsAt=0;
        tell('Ally '+eye.name+' online. Its flower blocks light and steals scans.',2);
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

function sampleHint(e){
  if(decoded(e))return e.name+' decoded. Reach the glowing '+e.name+' pad and Link.';
  if(e.stolen.length)return 'Cross another '+e.name+' sweep or lure its beam onto an ally.';
  if(e.intercept)return 'Ally '+e.intercept.source+' caught a signal. Stop on a mint '+e.name+' trail.';
  return 'Stop on a fading '+e.name+' after the beam passes. Avoid live light.';
}
function message(){
  const q=b.puzzle;
  if(q){
    if(q.redirect)return 'Override '+symbols[q.next]+'. '+(q.listeners.some(Boolean)?
      'Pick a flower. Its letters show whose scan it can catch.':'Pick a lit symbol to grow cover on its tile.');
    return q.trace?'Read clockwise. What comes after the two gold rings?':'Find the pair on the dial. Pick the next symbol clockwise.';
  }
  if(b.done)return b.level===floors.length-1?'One pulse. One living tower.':'Lift rising…';
  if(b.stun)return hint;
  if(b.seen)return 'In sight! Get behind cover before the meter fills.';
  if(b.alive===b.eyes.length)return 'All eyes alive. Reach the glowing lift to ascend.';
  if(b.still&&b.here){
    if(!decoded(b.here))return sampleHint(b.here);
    if(b.here.name==='M'&&b.alive!==2)return 'Link both sentries before converting the Master Eye.';
    if(b.canLink)return 'Program captured. Press Link on '+b.here.name+' to predict its next move.';
    if(b.here.name==='M')return b.time<b.lure?'The allies are closing the iris. Link on the blink.':b.cool?'Pulse recharging. Get behind cover.':'Pulse to close the Master Eye. Link during the blink.';
  }
  if(elapsed<until)return hint;
  if(b.blinking)return 'Eyes closed. Move now and catch a trail.';
  if(b.level===6&&b.alive===2&&decoded(b.focus))return 'Rest below a piston. Pulse on the way to M.';
  if(b.level===1&&b.alive===1&&!decoded(b.focus))return 'Green ticks show how long the piston stays open. Catch B’s trail.';
  if(!b.alive&&!samples(b.focus)&&b.steps<2)return b.floor.tip;
  return sampleHint(b.focus);
}

function updateScope(q){
  const e=b.focus;
  const reading=q?describeLink():'Eye '+e.name+', '+samples(e)+' of '+e.need+' samples. '+
    (e.ally?'Living.':'Live '+symbols[e.scan.closed?4:e.scan.code]+'. Program '+program(e).map(i=>i==null?'unknown':symbols[i]).join(', '));
  if(previous!==reading){
    previous=reading;
    $('tune').setAttribute('aria-label',q?reading:'Tune eye. '+reading);
  }
  if(q){
    for(const el of $('codes').children){
      const i=+el.dataset.code, at=q.buds[i];
      el.disabled=q.redirect&&!(at>=0);
      const label=(i+1)+' '+symbols[i]+(q.redirect&&at>=0?aimLabel(i):'');
      if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
    }
    $('trace').hidden=q.redirect;
    text('trace',q.trace?'Hide trace':'Trace pair');
    text('cancel',q.redirect?'Back':'Unlink');
  }
}
function render(){
  const q=b.puzzle;
  const t=motion?b.time:0;
  draw(b,t,motion,ending);scope($('scope'),b,t);
  $('walk').hidden=!!q;$('solve').hidden=!q;
  field.inert=!!q&&!q.redirect;
  $('tune').disabled=!!q||b.done;
  if(!q&&b.time>=labelsAt){
    for(let i=0;i<tiles.length;i++)describe(i);
    labelsAt=b.time+.1;
  }
  updateScope(q);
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
  text('contact',b.here?'Eye '+b.here.name:decoded(b.focus)?'Find '+b.focus.name:samples(b.focus)+' / '+b.focus.need);
  $('link').disabled=!b.canLink||b.done;
  $('pulse').disabled=!b.count||!!b.cool||!!b.stun||b.done;
  for(const k of ['help','pause'])$(k).disabled=b.done;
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
    if(k==='r'&&!e.repeat)tracePair();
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
