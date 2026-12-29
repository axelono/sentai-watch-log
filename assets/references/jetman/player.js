import {pilot} from './pilot.js';
import {renderer} from './render.js';
import {film,chapters,duration} from './film.js';
import {deck} from './deck.js';
import {overlay,instruments} from './cockpit.js';

const $=id=>document.getElementById(id), stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const query=new URLSearchParams(location.search), motion=matchMedia('(prefers-reduced-motion: reduce)');
const light=query.has('models') ? query.get('models')==='light' : innerWidth<650 || matchMedia('(pointer:coarse)').matches;
const sea=$('sea'), visor=$('visor'), slider=$('scrub'), button=$('play'), jump=$('jump'), nav=document.querySelector('nav');
const hud=visor.getContext('2d');
let meter;
let clock=0, playing=false, ready=false, origin=0, raf, timer, run, world, size;
function fail(msg) {
  cancelAnimationFrame(raf);
  $('start').hidden=false;
  $('start').querySelector('span').textContent=msg;
  nav.hidden=true;
}
function controls() {
  clearTimeout(timer);
  nav.classList.remove('off');
  if(playing)timer=setTimeout(()=>nav.classList.add('off'),2300);
}
function change(t,force=false) {
  clock=Math.max(0,Math.min(t,duration));
  slider.value=clock;
  $('time').textContent=stamp(clock);
  slider.setAttribute('aria-valuetext',stamp(clock)+' of '+stamp(duration));
  if(force) {
    const f=run(clock,size);
    overlay(hud,f,size);
    const front=clock<153.1 || (clock>156.5 && clock<169) || clock>=216;
    visor.hidden=clock>=153.1;
    if(front){
      const depth=world.foreground(clock<153.1?instruments(f):null);
      if(clock<153.1)deck(world,f,depth);
      pilot(world,f,size,depth);
    }
    world.present(front);
  }
}
function resize(){
  const [w,h]=[innerWidth,innerHeight],ratio=Math.min(devicePixelRatio||1,1.8,Math.max(.5,+query.get('res')||2));
  world.resize(w,h,ratio);
  const k=Math.min(ratio,2048/Math.max(w,h));
  size={w,h,k,light};
  visor.width=Math.round(k*w);visor.height=Math.round(k*h);
  if(ready && !playing)change(clock,true);
}
function tick(now){
  if(!playing)return;
  const t=Math.max(clock,(now-origin)/1000);
  change(t,true);
  meter?.frame(now,clock);
  if(clock>=duration){toggle(false);return;}
  raf=requestAnimationFrame(tick);
}
function toggle(on){
  cancelAnimationFrame(raf);
  playing=on;
  if(on){
    if(clock>=duration){meter?.reset();seek(0);}
    origin=performance.now()-clock*1000;
    raf=requestAnimationFrame(tick);
  }
  if(!on)meter?.pause(clock,clock>=duration?'END':'Paused');
  button.textContent=on?'Pause':clock>=duration?'Replay':'Play';
  controls();
}
function seek(t){
  change(t,true);
  meter?.pause(clock);
  origin=performance.now()-clock*1000;
  if(!playing)button.textContent=clock>=duration?'Replay':'Play';
  controls();
}
async function init(){
  world=renderer(sea,light);
  resize();
  run=film(world,light);
  if(query.has("fps"))meter=(await import("./meter.js")).meter(sea,light,stamp);
  slider.max=duration;$('total').textContent=' / '+stamp(duration);
  for(const [t,chapter] of chapters)jump.add(new Option(stamp(t)+' · '+chapter,t));
  const t=(query.get('t')||'0').split(':').reduce((a,b)=>a*60+Number(b),0);
  seek(Number.isFinite(t)?t:0);
  $('start').hidden=true;
  ready=true;
  slider.disabled=button.disabled=jump.disabled=false;
  button.onclick=()=>{button.blur();toggle(!playing);};
  jump.onchange=()=>{seek(+jump.value);jump.value='';jump.blur();};
  slider.oninput=()=>seek(+slider.value);
  slider.onpointerup=()=>slider.blur();
  $('menu').onclick=()=>{if(nav.classList.contains('off'))controls();else toggle(!playing);};
  addEventListener('pointermove',controls);
  addEventListener('keydown',e=>{
    if(e.target.matches('select,input,button:not(#menu)'))return;
    if(e.key===' '){e.preventDefault();toggle(!playing);}
    if(e.key==='Escape')toggle(false);
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')seek(clock+(e.key==='ArrowRight'?5:-5));
  });
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false);});
  motion.addEventListener('change',e=>{if(e.matches)toggle(false);});
  sea.addEventListener('webglcontextlost',e=>{e.preventDefault();toggle(false);fail('Graphics interrupted. Waiting for WebGL…');});
  sea.addEventListener('webglcontextrestored',()=>{world=renderer(sea,light);run=film(world,light);resize();nav.hidden=false;$('start').hidden=true;});
  if(!motion.matches&&!query.has('paused')&&!document.hidden)toggle(true);
}
requestAnimationFrame(()=>init().catch(e=>{fail(e.message);console.error(e);}));
