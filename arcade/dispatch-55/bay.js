import {evacuation,readyCue,briefing,obstacles,responseGroups} from './briefing.js';
import {City,calls,incident,units,shift,sites,eruption,elements,working,letter,clock,needs,directive,population} from './dispatch.js';
import {facilities,losses} from './district.js';
import {point,projection} from './city.js';
import {rigs} from './models.js';
import {unlock,fx} from '../short-circuit/audio.js';

const $=id=>document.getElementById(id);
const canvas=$('map'), paint=projection(canvas), panel=$('console'), modal=$('manual');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>reduce.matches||new URLSearchParams(location.search).has('still');
const storage='hq.dispatch55.1';
let best=0,sound=true;
try{
  const saved=JSON.parse(localStorage.getItem(storage));
  if(Number.isInteger(saved?.best)&&saved.best>=0&&saved.best<=population)best=saved.best;
  sound=saved?.sound!==false;
}catch{}
function save(){
  try{localStorage.setItem(storage,JSON.stringify({best,sound}));}catch{}
}
function play(effect){if(sound)fx(effect);}
function write(id,value){
  const node=$(id);
  if(node.textContent!==value)node.textContent=value;
}
function speaker(){$('audio').setAttribute('aria-pressed',sound);}
$('audio').onclick=()=>{sound=!sound;save();speaker();if(sound){unlock();play('button');}};
speaker();

let city,chosen=null,focus=null,last=0,blink=0,prior=0,live=false,home=false,msgUntil=0;
let frozen=still(),lastTick=-1;
const team=units.map(([name,role,col],i)=>{
  const btn=document.createElement('button');
  btn.style.setProperty('--c',col);btn.className='unit';
  btn.setAttribute('aria-keyshortcuts',i+1);
  btn.innerHTML='<kbd>'+(i+1)+'</kbd><span><b>'+name+'</b><small>'+role+'</small></span>';
  btn.prepend(rigs[i]);rigs[i].setAttribute('aria-hidden','true');
  btn.onclick=()=>selectUnit(i);
  $('team').append(btn);return btn;
});
const radio=new Map(),justReady=readyCue();
function say(text,seconds=2){
  write('hint',text);write('radio',text);msgUntil=city.time+seconds;
}
function order(i,c){
  if(city.team[i].call===c){say(units[i][0]+' already assigned to '+letter(c.slot));return;}
  if(!needs(c,i)){
    say(letter(c.slot)+' / '+directive(city,c));return;
  }
  const previous=city.team[i].call;
  city.order(i,c);play('enter');
  chosen=null;focus=c;
  if(previous&&previous.tower&&i===1)say(sites[previous.site]+' · Support withdrawn');
}
function selectUnit(i){
  if(!live||modal.open)return;
  msgUntil=0;
  const target=focus||(city.active.length===1?city.active[0]:null);
  if(target&&(focus||needs(target,i)))order(i,target);
  else{chosen=i===chosen?null:i;play('turn');}
  update();draw();
}
function selectCall(c){
  if(!live||modal.open||!c)return;
  msgUntil=0;
  if(chosen!==null)order(chosen,c);
  else{
    // A tap on the already lit first beacon should still let the next
    // switch send its crew, even if the player missed the auto-selection.
    focus=c===focus&&city.targets.length>1?null:c;
    play('turn');
  }
  update();draw();
}
function tap(e){
  if(!live||modal.open)return;
  const r=canvas.getBoundingClientRect();
  const near=city.active.map(c=>{
    const [x,y]=point(c.site);
    const dx=Math.abs(e.clientX-r.left-x*r.width/960),dy=e.clientY-r.top-y*r.height/720;
    const dist=Math.hypot(dx,dy+Math.min(14,r.height*.034));
    return {c,dist,hit:dx<Math.max(26,r.width*.069)&&dy<Math.max(17,r.height*.035)&&dy>-Math.max(30,r.height*.132)};
  }).filter(a=>a.hit).sort((a,b)=>a.dist-b.dist);
  if(near.length)selectCall(near[0].c);
  else{focus=null;chosen=null;msgUntil=0;update();draw();}
}
canvas.addEventListener('click',tap);
const symbols={
  Fire:['#ff714a','M10 1Q19 9 17 14A8 7 0 0 1 3 12L5 6L8 10Z'],
  Tower:['#7dccff','M1 20V17H3L7 3H11L12 0H15L14 3H19L15 17H18V20ZM10 5L9 8H14L15 5ZM9 9L8 12H13L14 9ZM8 13L7 16H12L13 13Z'],
  Rubble:['#ffd353','M1 17L3 10H9L10 17ZM11 17L12 12L17 10L19 17ZM6 8L9 2L15 4L16 8Z'],
  Flood:['#69efff','M1 6L6 3L14 6L19 3V7L14 10L6 7L1 10ZM1 13L6 10L14 13L19 10V14L14 17L6 14L1 17Z']
};
function badges(el,c){
  const labels=obstacles(c),key=labels.join(' + ');
  if(el.dataset.blocks!==key){
    el.dataset.blocks=key;
    el.querySelector('.blocks').innerHTML=labels.map(label=>{
      const [color,d]=symbols[label];
      return '<svg viewBox="0 0 20 20" fill="'+color+'"><path fill-rule="evenodd" d="'+d+'"/></svg>';
    }).join('');
  }
}
function crewLights(c){
  const {required,access,state}=responseGroups(city,c);
  const lamp=i=>'<span class="'+state(i)+'" style="color:'+units[i][2]+'"></span>';
  const safety=required.length?'<b>'+required.map(lamp).join('')+'</b>':'';
  return safety+lamp(2)+'/'+access.map(lamp).join('+');
}
function card(c){
  let el=radio.get(c);
  if(!el){
    el=document.createElement('button');el.className='call';
    el.innerHTML='<strong>'+letter(c.slot)+'</strong><time></time><i aria-hidden="true"></i><span class="sr"></span>';
    const [x,y]=point(c.site,c.bridge);
    if(c.bridge)el.classList.add('bridge');
    else if(c.site>=10)el.classList.add('south');
    el.style.left=(x/960*100)+'%';el.style.top=(y/720*100)+'%';
    if(!c.bridge){
      el.insertAdjacentHTML('beforeend','<span class="blocks" aria-hidden="true"></span>');
      if(c.site%5===4)el.classList.add('east');
      if(c.site===15||c.site===19)el.classList.add('corner');
    }
    el.title=c.bridge?'Repair bridge '+letter(c.slot):sites[c.site];
    el.setAttribute('aria-keyshortcuts',letter(c.slot));el.onclick=()=>selectCall(c);
    $('calls').append(el);radio.set(c,el);
  }
  if(!c.bridge)badges(el,c);
  const seconds=Math.ceil(c.incoming?c.start-city.time:c.left);
  const stamp=c.bridge?Math.ceil(c.left)+'s':(c.incoming?'−':'')+seconds+'s';
  if(el.querySelector('time').textContent!==stamp)el.querySelector('time').textContent=stamp;
  const rescue=evacuation(city,c);
  if(el.dataset.rescue!==rescue)el.dataset.rescue=rescue;
  const details=el.querySelector('.sr');
  const name=c.bridge?'Bridge repair, '+directive(city,c):sites[c.site]+', '+el.dataset.blocks+', '+(c.incoming?'incoming '+elements[c.element]+', ':'')+c.remaining+' left, '+directive(city,c);
  const description=rescue==='waiting'?name+', evacuation needed':name;
  if(details.textContent!==description)details.textContent=description;
  el.classList.toggle('incoming',c.incoming);
  const lamps=c.bridge?[1,3].map(i=>city.team[i].call===c?'':
    '<span style="background:'+units[i][2]+'"></span>').join(''):crewLights(c);
  const lights=el.querySelector('i');
  if(el.lamps!==lamps){el.lamps=lamps;lights.innerHTML=lamps;lights.hidden=!lamps;}
  el.setAttribute('aria-pressed',focus===c);
  el.classList.toggle('urgent',!c.bridge&&c.left<9);
  el.classList.toggle('match',chosen!==null&&needs(c,chosen));
  el.style.setProperty('--progress',100*c.left/c.limit+'%');
}
let lastBrief;
function update(){
  write('time',clock(shift-city.time));write('saved',('00'+city.saved).slice(-3));
  if(!live)return;
  const {time,targets:active}=city;
  if(focus&&!active.includes(focus)){focus=null;msgUntil=0;}
  for(const [c,el] of radio)if(!active.includes(c)){el.remove();radio.delete(c);}
  active.forEach(card);
  const target=focus||(active.length===1?active[0]:null);
  let arrivals={};
  if(target&&!target.bridge&&chosen===null){
    const c=target;
    // Refresh once per second and immediately on orders or changed hazards.
    const key=[Math.floor(time),...obstacles(c),...city.hazards,'closed',...city.closed.keys(),'crews',...city.team.map(u=>u.call?.slot),...city.offline].join('/');
    if(lastBrief?.call!==c||lastBrief.key!==key){
      lastBrief={call:c,key,...briefing(city,c)};
    }
    arrivals=lastBrief.arrivals;
    const [action,options,slow]=lastBrief.lines;
    write('hint',[letter(c.slot)+' '+sites[c.site],c.remaining+' left',...(obstacles(c).length?obstacles(c):c.incoming?[elements[c.element]]:[])].join(' · '));
    write('action',action||directive(city,c));
    write('options',options);
    write('delay',slow?'Slower · '+slow:time<msgUntil?$('radio').textContent:'');
  }else{
    for(const id of ['action','options','delay'])write(id,'');
    if(time>=msgUntil)write('hint',chosen!==null?units[chosen][0]+' · Choose beacon':
      target?'Bridge '+letter(target.slot)+' · '+directive(city,target):active.length?'Tap a beacon for rescue times':'All clear');
  }
  for(const [i,u] of city.team.entries()){
    const btn=team[i],c=u.call;
    const ready=justReady(u,time);
    btn.classList.toggle('released',ready);
    const action=u.to!==null?'Move':!c?'Ready':c.bridge?(working(city,c,i)?'Fix':'Wait'):!working(city,c,i)?'Wait':['Hose','Hold','Lift','Dig','Evac'][i];
    const text=ready?'Ready!':c?action+' '+letter(c.slot):u.to===null&&arrivals[i]?'~'+arrivals[i]+'s':action;
    const status=btn.querySelector('small');
    if(status.textContent!==text)status.textContent=text;
    btn.setAttribute('aria-pressed',chosen===i);
    btn.classList.toggle('needed',!!focus&&needs(focus,i)&&!c&&
      (i!==2&&i!==4||city.team[2].call!==focus&&city.team[4].call!==focus));
  }
}
function process(){
  for(const {type,c,site} of city.events){
    if(type==='offline'){say(facilities.get(site)+' lost · '+losses.get(site));play('fault');}
    if(type==='online'){say(facilities.get(site)+' back online');play('dock');}
    if(type==='repaired'){say('Bridge reopened');play('dock');}
    if(type==='collapse'){say('Bridge out · Brace + Dozer');play('fault');}
    if(type==='overflow'){say('Floodwater across south bank');play('storm');}
    if(type==='break'){say(sites[c.site]+' · Firebreak cut');play('cap');}
    if(type==='blast'){say(sites[c.site]+' · Fire jumped');play('storm');}
    if(type==='eruption'){say('Caldera breach · Final minute',3);play('storm');}
    if(type==='forecast'){
      play('enter');write('radio',elements[c.element]+' at '+sites[c.site]+' in '+c.lead+' seconds');
    }
    if(type==='alarm'){
      play('boost');
      write('radio',letter(c.slot)+' '+sites[c.site]+', '+elements[c.element]+'. '+directive(city,c));
    }
    if(type==='spread'){say(sites[c.site]+' • Fire spreading');play('turn');}
    if(type==='clear'){play('dock');say(sites[c.site]+' clear · '+c.total+' saved',1.45);}
    if(type==='lost'&&!city.done){play('fault');say(sites[c.site]+' • Signal lost');}
  }
  city.events.length=0;
}
function draw(){paint(city,focus,chosen,frozen?0:blink,home);}
function fit(){
  const r=canvas.getBoundingClientRect();
  const scale=Math.min(2,devicePixelRatio,1650/Math.max(1,r.width));
  canvas.width=Math.round(r.width*scale);canvas.height=Math.round(r.height*scale);
  draw();
}
function mode(name){
  for(const id of ['action','options','delay'])write(id,'');
  live=name==='live'; home=name==='home';panel.dataset.mode=name;
  $('menu').hidden=live;$('pause').hidden=!live;
  $('title').hidden=!home;
  for(const [i,btn] of team.entries()){
    btn.disabled=!live;
    btn.classList.remove('released');
    if(!live){
      btn.classList.remove('needed');btn.removeAttribute('aria-pressed');
      btn.querySelector('small').textContent=units[i][1];
    }
  }
  focus=chosen=null;msgUntil=0;
  for(const el of radio.values())el.remove();
  radio.clear();
  write('best',best?best+' / '+population:'—');last=performance.now();
}
function intro(){
  city=new City();mode('home');
  city.active=[incident(0),incident(2),incident(4),incident(7)];
  city.active[3].site=6;city.active[2].site=10;
  city.team.forEach((u,i)=>{
    u.call=city.active[i%4];u.node=[11,7,5,17,13][i];city.depart(u);u.f=.53;
  });
  write('heading','Night shift');write('line','HQ · Cartridge 05');
  write('mission','The city is under attack. Direct five rescue crews and save as many people as you can before sunrise.');
  write('hint','Choose Start shift to take command.');write('start','Start shift');
  write('phase','Holo table');write('forecast','Bay Area 55');
  update();draw();
}
function start(){
  if(sound)unlock();
  city=new City();mode('live');focus=city.active[0];
  process();update();fit();$('pause').focus({preventScroll:true});
}
function dawn(){
  const record=city.saved>best;best=Math.max(best,city.saved);save();mode('dawn');
  write('line','Sunrise · Shift report');write('heading',city.saved+' saved');
  write('mission',city.cleared+' of '+calls.length+' calls clear. '+(population-city.saved)+' people left behind. '+(record?'New rescue record.':''));
  write('start','Next shift');write('forecast','Signal stable');write('phase','Daybreak');
  write('hint','Dawn · '+city.saved+' of '+population+' rescued');
  write('radio',$('hint').textContent);play('won');$('start').focus({preventScroll:true});
  update();draw();
}
function manual(){
  if(modal.open)return;
  const lost=[...city.offline].map(n=>facilities.get(n)+' · '+losses.get(n));
  write('services',lost.length?'Offline — '+lost.join(' / '):'All five facilities online');
  write('book',live?'Shift paused':'Field manual');write('back',live?'Resume':'Back');
  $('exit').hidden=!live;modal.showModal();modal.querySelector('.pages').scrollTop=0;
  $('back').focus({preventScroll:true});
}
function resume(){last=performance.now();modal.close();}
$('back').onclick=resume;$('exit').onclick=()=>{resume();intro();$('start').focus();};
$('pause').onclick=manual;
$('guide').onclick=$('how').onclick=()=>{manual();write('book','Field manual');};
$('start').onclick=start;
modal.oncancel=e=>{e.preventDefault();resume();};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(live&&(k==='p'||k==='escape')){
    e.preventDefault();modal.open?resume():manual();return;
  }
  if(modal.open||!live)return;
  if(/^[1-5]$/.test(k))selectUnit(+k-1);
  if(/^[a-f789]$/.test(k))selectCall(city.targets.find(c=>letter(c.slot)===k.toUpperCase()));
});
function suspend(){if(live)manual();}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();last=performance.now();});
reduce.onchange=()=>{frozen=still();draw();};
function frame(now){
  const dt=(now-last)/1000;last=now;
  if(!document.hidden&&!modal.open){
    if(live){
      city.advance(Math.max(0,Math.min(.25,dt)));
      if(city.events.length)process();
      if(city.done)dawn();
    }
    if(now-prior>=1000/30-1&&(live||home&&!frozen)){
      if(live&&city.ticks!==lastTick){lastTick=city.ticks;update();}
      blink+=Math.min(.15,(now-prior)/1000);prior=now;draw();
    }
  }
  requestAnimationFrame(frame);
}
intro();fit();
new ResizeObserver(fit).observe(canvas);
document.fonts.ready.then(draw);
requestAnimationFrame(frame);
