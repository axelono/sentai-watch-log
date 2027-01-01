import {faceplate} from '../instruments.js';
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
let b,plan=null,menu='',held=-1,last=performance.now(),painted=-1,elapsed=0,ending=-1,labelsAt=0;
let hint='',until=-1,bank,score,previous='',lastSeen=false;
const tiles=[];
const text=(name,value)=>{if($(name).textContent!==value)$(name).textContent=value;};
function say(s){text('announce',s);}
function tell(s,delay=2.8){hint=s;until=elapsed+delay;}
function start(){
  plan=null;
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
    ch==='^'?'Lift':ch==='='?'Timed piston':ch==='S'?'Shielded entrance':b.cover.has(i)?'Flower cover':/[a-d]/.test(ch)&&b.blocked(i)?'Gate '+ch.toUpperCase():
    b.blocked(i)?'Wall':'Walkway';
  const trails=b.eyes.filter(e=>residue(e,e.tiles[i],b.time)>0&&!b.solid.has(i)).map(e=>e.name);
  const label='Row '+(y+1)+', column '+(x+1)+', '+name+(trails.length?', trail '+trails.join(' and '):'');
  if(tiles[i].getAttribute('aria-label')!==label)tiles[i].setAttribute('aria-label',label);
}
function tune(e){
  if(e.ally){
    if(!b.canRewire||e.anchored)tell(e.anchored?'Root secured.':'Return to a living pad to retime your allies.');
    else if(b.alive<b.eyes.length)openPlan(e);
    return;
  }
  b.focus=e;play('button');
  const [x,y]=centre(e.port);
  tell(sampleHint(e));
  say('Contact '+e.name+' at row '+(y+1)+', column '+(x+1));
}
function nextEye(){
  if(b.puzzle||b.done||b.stun)return;
  const eyes=b.eyes.filter(e=>!e.ally);
  if(eyes.length)tune(eyes[(eyes.indexOf(b.focus)+1)%eyes.length]);
}
// Preview the whole floor. The live model is untouched until Set is pressed.
const windows=e=>[...e.window].flatMap((v,i)=>v==='1'?[i+1]:[]).join(' or ');
const pulseList=t=>t.eyes.filter(e=>e.ally&&e.gates.length).map(e=>e.name+' '+(e.slot+1)).join(' / ');
const actionNames={bloom:'Bloom',hold:'Hold',lure:'Lure',anchor:'Anchor'};
const editable=()=>b.canRewire&&b.alive<b.eyes.length?b.eyes.filter(e=>e.ally&&!e.anchored):[];
function gripHint(board){
  const first=board.firingRoot.name;
  const second=board.eyes.find(e=>e.anchored&&e.name!==first).name;
  return 'Root '+first+' forces a blink. '+first+' clockwise, then '+second+' in reverse.';
}
function planHint(){
  const {eye,step,action,view}=plan;
  if(!eye){
    if(view.blinking)return gripHint(view);
    if(b.alive&&!b.canRewire)return 'Check a beat. Return to a living pad to retime an ally.';
    return 'Preview a beat. Gold marks live time. Resume to move.';
  }
  const slot=eye.name+' • '+(step+1)+'   ';
  if(eye.window)return slot+(eye.window[step]==='1'?'Root ready. Step on it after both links.':'Jammed. Pick a green beat, '+windows(eye)+'.');
  if(action==='hold')return slot+'Hold gate'+(view.shutters.size?' and pistons':'')+' open through beat '+((step+1)%b.period+1)+'.';
  if(action==='lure'){
    const mark=view.lureTarget(view.eyes.find(e=>e.name===eye.name));
    return slot+(eye.gates.length?'Open gate and turn ':'Turn ')+mark.name+' aside for one beat.';
  }
  if(!b.level)return slot+'Both A gates bloom together. Cross either one on green.';
  const signal=[...view.contacts.values()].filter(r=>r.source===eye.name).map(r=>r.eye).join(' + ');
  if(signal)return slot+'Bloom can catch '+signal+' here. Follow the dotted line.';
  return slot+(eye.gates.length?'Open gate and grow cover.':'Grow cover.')+' Tap Bloom to change action.';
}
function openPlan(eye=null){
  if(plan||menu||b.done||b.stun)return;
  held=-1;
  plan={eye,step:eye?.slot>=0?eye.slot:b.beat,action:eye?.action|| (eye?b.actions(eye)[0]:null)};
  const buttons=[];
  for(let step=0;step<b.period;step++){
    const key=document.createElement('button');
    key.textContent=step+1;key.classList.toggle('live',step===b.beat);
    key.onclick=()=>chooseBeat(step);buttons.push(key);
  }
  $('beats').replaceChildren(...buttons);
  chooseBeat(plan.step,true);
}
function chooseBeat(step,focus=false){
  const {eye,action}=plan;
  plan.step=step;
  const setting=eye&&{name:eye.name,action,slot:step};
  // Every row, including the shield, is projected with the same draft.
  const rows=Array.from({length:b.period},(_,i)=>b.forecast(i,setting));
  const view=plan.view=Object.assign(Object.create(Tower.prototype),rows[step],{rows,liveBeat:b.beat});
  for(const [i,k] of [...$('beats').children].entries()){
    const frame=view.rows[i],open=[...frame.shutters.keys()].filter(at=>frame.pistonOpen(at));
    const live=frame.eyes.map(e=>e.name+' '+(e.ally?
      (frame.gateOpen(e)?'open':'shut'):e.scan.closed?'blink':e.scan.diverted?'diverted':symbols[e.scan.code]));
    const status=[...live,...open.map(at=>'piston open in column '+(at%9+1))];
    if(frame.blinking)status.push(gripHint(frame));
    for(const r of frame.contacts.values())status.push(r.source+' can intercept '+r.eye);
    if(frame.rail)status.push('shield in column '+(Math.round(frame.rail.x)+1));
    k.ariaLabel='Beat '+(i+1)+(b.beat===i?', live':'')+'. '+status.join(', ');
    k.setAttribute('aria-pressed',String(i===step));
    k.dataset.root=eye?.window?.[i]==='1'?'yes':'no';
  }
  const choices=editable();
  $('source').hidden=!eye&&!choices.length;
  $('source').disabled=!!b.puzzle||!!eye&&choices.length<2;
  text('source',eye?'Ally '+eye.name:'Retime');
  $('action').hidden=!eye;
  $('action').disabled=!eye||b.actions(eye).length===1;
  text('action',actionNames[action]||'');
  $('undo').hidden=!eye;
  text('accept',eye?'Set beat':'Resume');
  $('accept').disabled=!!eye?.window&&eye.window[step]!=='1';
  const label=$('beats').children[step].ariaLabel;
  $('tune').ariaLabel=label;
  render();say(label+' '+planHint());
  if(focus)$('beats').children[step].focus({preventScroll:true});
}
function endPlan(commit){
  if(!plan)return;
  const {eye,step,action}=plan;
  if(commit&&eye&&($('accept').disabled||!b.schedule(eye,step,action)))return;
  plan=null;last=performance.now();previous='';labelsAt=0;
  if(b.puzzle)b.puzzle.solved=false;
  events();render();
  (b.puzzle?$('codes').firstElementChild:tiles[b.target]).focus({preventScroll:true});
}
$('undo').onclick=()=>endPlan(false);
$('accept').onclick=()=>endPlan(true);
$('source').onclick=()=>{
  const list=editable();
  const eye=list[(list.indexOf(plan.eye)+1)%list.length];
  plan.eye=eye;plan.action=eye.action;
  chooseBeat(eye.slot);
};
$('action').onclick=()=>{
  const list=b.actions(plan.eye);
  plan.action=list[(list.indexOf(plan.action)+1)%list.length];
  chooseBeat(plan.step);
};

function describeLink(){
  const p=b.puzzle;
  const lead=p.grip?'Master Eye. Root '+p.grip.name+'. '+(p.reverse?'Reversed. Read counterclockwise. ':'Read clockwise. '):'';
  return lead+'Loop '+[...p.eye.pattern].map(i=>symbols[i]).join(', ')+'. Which symbol follows '+p.pair.map(i=>symbols[p.eye.pattern[i]]).join(' then ')+'?';
}

function link(){
  if(!b.link())return;
  held=-1;until=0;
  render();say(describeLink());
  $('codes').firstElementChild.focus({preventScroll:true});
}
function tap(i){
  if(b.done||b.stun||b.puzzle||plan)return;
  const e=b.eyes.find(q=>q.pos===i||(q.name==='M'&&b.tiles[i]==='*'));
  if(b.canLink&&(i===b.target||e===b.here)){link();return;}
  if(e){tune(e);return;}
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
  if(menu||plan||b.puzzle||b.done||b.stun)return;
  held=i;until=0;b.path=[];b.step(...dirs[i]);
}
for(const el of $('pad').querySelectorAll('button')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);hold(+el.dataset.dir);};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
  el.onclick=e=>{if(!e.detail)b.step(...dirs[+el.dataset.dir]);};
}
function answer(code){
  if(!b.puzzle||plan||(b.puzzle.reverse&&motion&&b.puzzle.age<.4))return;
  b.answer(code);events();
  if(b.puzzle?.solved)openPlan(b.puzzle.eye);
  else if(b.puzzle){
    render();say(describeLink());
  }else if(!b.done){
    field.inert=false;render();tiles[b.target].focus({preventScroll:true});
  }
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
  if(!b.puzzle)return;
  b.puzzle.trace=!b.puzzle.trace;
  if(b.puzzle.trace)say('Highlighted beats '+b.puzzle.pair.map(i=>i+1).join(' and '));
  play('button');
}
function cancel(){
  b.puzzle=null;until=0;field.inert=false;
  tiles[b.target].focus({preventScroll:true});
}
$('tune').onclick=nextEye;
$('trace').onclick=tracePair;
$('cancel').onclick=cancel;
$('link').onclick=link;
$('plan').onclick=()=>openPlan();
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
  const caption={pause:'Scan suspended',guide:'Lab notebook',result:b.level===6?'All systems living':'Tissue restored',confirm:'Reset specimen'};
  modal.dataset.screen=kind;
  modal.innerHTML=faceplate('bioman',b.count)+'<small>'+caption[kind]+'</small><h2 id="title">'+title+'</h2>'+content;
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
    '<small>LAB RECORDS • HIGH SCORES</small>'+(table||'<p>Convert the Master Eye to sign the lab book.</p>')+
    '<div class="pair">'+button('retry','Restart floor')+button('reset','New run')+'</div>');
}
function guide(){
  dialog('guide','Field guide',
    '<p><b>Plan.</b> Time stops. Pick a beat to see the settled beams, shield and gates. Gold marks the live beat. Resume returns to exactly where you paused. The eyes turn at the start of each beat.</p>'+
    '<p><b>Read the CRT.</b> Each column is a beat. A green bar marks an open gate, L a lure. Below, green bars mark open pistons and a moving dot follows the shield. A dotted line on the board previews a catch.</p>'+
    '<p><b>Steal.</b> Tap to walk. Stop unseen on a fading mint letter after its eye turns. For two samples, take another square on a different sweep or intercept with a flower. Let the meter empty before stealing or linking.</p>'+
    '<p><b>Alarm.</b> The entrance shield and living pads stop light. A full meter returns you to safety and wipes every unlinked eye’s samples. Allies and secured roots stay.</p>'+
    '<p><b>Score.</b> Points include the remaining time and movement bonuses. Each detection costs 260 and the first loses the 1,000 clean bonus.</p>'+
    '<p><b>Link.</b> Reach the rear pad when its letter turns green. Read the pair clockwise on the dial. Trace highlights it. A wrong prediction costs 200 and wipes that eye’s samples. Steal again for a different check.</p>'+
    '<p><b>Program.</b> Pick a beat. The ally opens its lettered gates on that beat every loop. Cross while green. Tap the action to cycle through available effects.</p>'+
    '<p><b>Bloom</b> grows cover and catches beams. <b>Hold</b> opens the gate and pistons for two beats. <b>Lure</b> swings the nearest hostile eye aside. Tap an ally from any living pad or the entrance to retime it.</p>'+
    '<p><b>Master.</b> Link both sentries, then match each pulse to a green root beat. Step on each live root above its gate. Link at M during a forced blink. Follow the first pair clockwise. The other root takes over when the dial reverses. Follow its pair counterclockwise. Both must be right.</p>'+
    '<p>Move with arrows or WASD · Q tunes · Enter links · Space plans · Numbers choose · R traces · P pauses</p>'+button('back','Return',true));
}
function result(){
  const final=b.level===floors.length-1;
  const next=final?'<form><label>Sign the lab book <input id="initials" pattern="[a-zA-Z0-9]{3}" minlength="3" maxlength="3" required placeholder="AAA" autocomplete="off" aria-label="Three initials"></label><button class="gold">Save score</button></form>'+button('next','Play again'):button('next','Ascend • '+floors[b.level+1].title,true);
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
  for(const {type,eye,lost,cost} of b.events){
    // A late frame can contain both a pickup and the alarm that erased it.
    if(b.stun&&type!=='caught'&&type!=='wrong')continue;
    switch(type){
      case 'caught':case 'wrong':{
        play('fault');release();labelsAt=0;
        const place=b.alive?'last living pad':'entrance';
        const loss=lost?' Lost '+lost+' sample'+(lost===1?'':'s')+'.':'';
        const note=eye?'Wrong. Steal '+eye.name+' again for a new check.':'Caught!'+loss+' Back to the '+place+'.';
        tell(note,3);say(note+' '+cost+' points lost.');
        break;
      }
      case 'steal':play('turn');tell(sampleHint(eye),1.7);break;
      case 'intercept':play('button');tell('Ally '+eye.intercept.source+' intercepted '+eye.name+'. '+(decoded(eye)?'Program complete.':'Catch its trail.'),2);break;
      case 'blocked':
        if(eye)tell(eye.ally?'Gate '+eye.name+' opens on beat '+(eye.slot+1)+'. Cross while green.':'Convert '+eye.name+' to control this gate.',2);
        else tell('Route blocked. Check the gates and timing in Plan.',2);
        break;
      case 'reverse':play('freeze');break;
      case 'root':play('freeze');tell(b.roots===2?'Both roots secured. Check the top pistons, then Link on a forced blink.':'Root '+eye.name+' secured. Cross to the other root.');break;
      case 'retime':play('button');tell(eye.name+' will pulse on beat '+(eye.slot+1)+'.');break;
      case 'bloom':
        if(!b.done)play('bulb');
        labelsAt=0;
        if(b.takeover)tell('Clock seized! Reach both roots on their green beats.',3);
        else tell(eye.name+' opens on beat '+(eye.slot+1)+'. Tap the ally here to retime.',2.6);
        break;
      case 'finish':{
        held=-1;ending=0;score=bank+b.score;
        const final=b.level===floors.length-1;
        play(final&&motion?'storm':'won');
        if(final)say('Master Eye converted. All '+totalEyes+' eyes are alive. The tower blooms.');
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
  if(e.stolen.length)return 'Catch a new '+e.name+' trail on another tile or intercept with Bloom.';
  if(e.intercept)return 'Ally '+e.intercept.source+' caught a signal. Stop on a mint '+e.name+' trail.';
  return 'Stop on a fading '+e.name+' after the beam passes. Avoid live light.';
}
function message(){
  if(plan)return planHint();
  if(b.puzzle?.grip){
    const name=b.puzzle.grip.name;
    return b.puzzle.reverse?'Dial reversed! Read '+name+'’s pair counterclockwise. What comes next?':
      'Root '+name+' holds the lid. Follow the pair clockwise. What comes next?';
  }
  if(b.puzzle)return b.puzzle.trace?'Read clockwise. What comes after the two gold rings?':'Find the pair on the dial. Pick the next symbol clockwise.';
  if(b.done){
    if(b.level!==floors.length-1)return 'Lift rising…';
    if(motion&&ending<1.25)return 'Both roots locked. The Master Eye is opening…';
    if(motion&&ending<3.6)return 'Heartbeat detected. Restoring life to every floor…';
    return 'One pulse. One living tower.';
  }
  if(b.stun)return hint;
  if(b.seen)return 'In sight! Get behind cover before the meter fills.';
  if(b.alarm)return 'Let the meter empty before stealing or linking.';
  if(b.alive===b.eyes.length)return 'All eyes alive. Reach the glowing lift to ascend.';
  if(b.still&&b.here){
    if(!decoded(b.here))return sampleHint(b.here);
    if(b.here.name==='M'&&b.alive!==2)return 'Link both sentries before converting the Master Eye.';
    if(b.canLink&&b.blinking)return 'Link now! '+gripHint(b);
    if(b.canLink)return 'Program captured. Press Link on '+b.here.name+' to predict its next move.';
    if(b.here.name==='M')return 'Link on a forced blink at beat '+b.eyes.slice(0,2).map(e=>e.slot+1).join(' or ')+'.';
  }
  if(elapsed<until)return hint;
  if(b.takeover){
    const missing=b.eyes.filter(e=>e.root!=null&&!e.anchored);
    if(missing.length){
      const jam=missing.find(e=>e.window[e.slot]!=='1');
      if(jam)return jam.name+' jammed. Retime from a living pad to beat '+windows(jam)+'.';
      return 'Step through the gates onto the roots. '+missing.map(e=>e.name+' on '+(e.slot+1)).join(' • ');
    }
    if(decoded(b.focus))return 'Pass a piston. Reach M and Link on a forced blink.';
  }
  if(b.alive&&b.focus.gates.length===0&&b.eyes.some(e=>e.ally&&e.gates.length))
    return 'Cross on '+pulseList(b)+'. '+(decoded(b.focus)?'Reach the '+b.focus.name+' pad.':'Catch '+b.focus.name+' on a fading tile.');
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
    text('trace',q.trace?'Hide trace':'Trace pair');
  }
}
function render(){
  const q=b.puzzle;
  const view=plan?.view||b,t=motion&&!plan?b.time:0;
  draw(view,t,motion&&!plan,ending);scope($('scope'),view,t);
  const rising=b.done&&b.level===floors.length-1;
  $('recovery').hidden=!rising;
  if(rising)floorLights.forEach((lamp,i)=>lamp.classList.toggle('live',!motion||ending>=1.25+.38*(floors.length-1-i)));
  $('walk').hidden=!!(q||plan||rising);$('solve').hidden=!q||!!plan;
  $('planner').hidden=!plan;
  field.inert=!!(q||plan||b.done);
  $('tune').disabled=!!(q||plan||b.stun)||b.done;
  if(!q&&b.time>=labelsAt){
    for(let i=0;i<tiles.length;i++)describe(i);
    labelsAt=b.time+.1;
  }
  if(!plan)updateScope(q);
  const danger=b.seen||b.stun||b.alarm;
  document.querySelector('.case').classList.toggle('alert',!!danger);
  const meter=b.failure?.type==='caught'?100:Math.ceil(100*b.alarm);
  $('danger').style.width=meter+'%';
  $('danger').parentNode.setAttribute('aria-valuenow',meter);
  text('status',rising?'ALIVE':plan?'PLAN':b.failure?(b.failure.eye?'MISS':'CAUGHT'):b.seen?'SEEN':b.alarm?'FADING':b.blinking?'BLINK':'HIDDEN');
  if(b.seen&&!lastSeen)play('enter');
  lastSeen=b.seen;
  text('points',digits(b.done?score:bank+b.score));
  text('time',clock(b.seconds));text('eyes',b.alive+' / '+b.eyes.length);
  text('best','BEST '+digits(save.best));
  text('hint',message());
  text('phase','Beat '+(b.beat+1));
  text('contact',b.here?'Eye '+b.here.name:decoded(b.focus)?'Find '+b.focus.name:samples(b.focus)+' / '+b.focus.need);
  $('link').disabled=!b.canLink||b.done;
  $('plan').disabled=!!b.stun||b.done;
  for(const k of ['help','pause'])$(k).disabled=b.done;
}

function tick(now){
  const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
  if(!menu&&!document.hidden&&!plan){
    elapsed+=dt;
    if(held>=0&&!b.stun)b.step(...dirs[held]);
    b.tick(dt);events();
    if(ending>=0){
      const final=b.level===floors.length-1;
      if(final&&motion){
        if(ending<1.25&&ending+dt>=1.25)play('won');
        if(ending<3.25&&ending+dt>=3.25)play('boost');
      }
      ending+=dt;
      if(ending>(final?(motion?6.8:1.8):.84))result();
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
  if(plan){
    if(e.repeat&&k===' ')return;
    if(k==='escape'){e.preventDefault();endPlan(false);}
    else if(/^[1-7]$/.test(k)&&+k<=b.period)chooseBeat(+k-1);
    else if(k==='arrowleft'||k==='arrowright'){
      e.preventDefault();chooseBeat((plan.step+(k==='arrowleft'?-1:1)+b.period)%b.period,true);
    }else if(k===' '&&e.target.closest('#beats')){e.preventDefault();endPlan(true);}
    return;
  }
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
    if(k===' '){e.preventDefault();openPlan();}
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
// Each channel on the recovery panel has one lamp per eye on that floor.
const floorLights=floors.map(({eyes},i)=>{
  const lamp=document.createElement('div');
  for(const name of Object.keys(eyes))lamp.append(document.createElement('i'));
  lamp.append(pair(i+1));$('recovery').append(lamp);
  return lamp;
});
logo();start();requestAnimationFrame(tick);
