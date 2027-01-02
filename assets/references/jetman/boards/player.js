import {frame} from './cut.js';
import {score, duration, acts, clock, beatAt} from './score.js';

const $=id=>document.getElementById(id);
const art=$('art'), ctx=art.getContext('2d',{alpha:false});
const seek=$('seek'),play=$('play'),strip=$('strip'),rate=$('rate');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
const timecode=(params.get('t')||'0').split(':').reduce((s,x)=>60*s+Number(x),0);
let time=0,active=-1,playing=false,previous=0,request=0,speed=1;
const thumbs=[1.92,11,15.26,19,32,39.5,48.46,57.6,62.28,67.99,73.79,81,88.75,94.51,105.49,113,121.39,129.15,134.48,139.48,146.61,150.59,155.34,159,163.47,171,179,188,196,207,218,233];
const names=score.map((beat,i)=>{
  const b=document.createElement('button'),pic=document.createElement('canvas'),num=document.createElement('span');
  num.textContent=String(i+1).padStart(2,'0');
  pic.width=288;pic.height=162;pic.setAttribute('aria-hidden','true');
  b.append(pic,num,beat.title);b.title=clock(beat.start)+' · '+beat.title;
  b.onclick=()=>show(beat.start);
  strip.append(b);
  const mark=document.createElement('i');
  mark.style.left=100*beat.start/duration+'%';$('ticks').append(mark);
  return b;
});
const sections=acts.map((name,i)=>{
  const b=document.createElement('button'),n=document.createElement('b');
  n.textContent='0'+(i+1);b.append(n,name);
  b.onclick=()=>show(score.find(s=>s.act===i).start);
  $('acts').append(b);return b;
});
function centre(i){
  const x=names[i].offsetLeft-strip.offsetLeft;
  strip.scrollLeft=x-(strip.clientWidth-names[i].offsetWidth)/2;
}
function show(t) {
  time=Math.min(duration,Math.max(0,t));
  seek.value=time;
  const stamp=clock(time);
  if($('read').textContent!==stamp)$('read').textContent=stamp;
  seek.setAttribute('aria-valuetext',stamp);
  $('ticks').style.setProperty('--done',100*time/duration+'%');
  const i=beatAt(time);
  if(i!==active) {
    const b=score[i];
    names[active]?.removeAttribute('aria-current');
    names[i].setAttribute('aria-current','step');
    for(const [j,btn] of sections.entries()){
      if(j===b.act)btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    }
    $('number').textContent='Beat '+String(i+1).padStart(2,'0');
    $('range').textContent=clock(b.start)+' – '+clock(b.end);
    $('name').textContent=b.title;
    $('story').textContent=b.action;
    $('direction').textContent=b.direction;
    $('link').href='index.html?t='+b.start;
    $('prev').disabled=i===0;
    $('next').disabled=i===score.length-1;
    centre(i);active=i;
  }
  frame(ctx,time);
}
function tick(now){
  if(!playing)return;
  // The artwork is stepped on twos. Time runs continuously across dropped frames.
  if(now-previous>=1000/24-1) {
    show(time+speed*(now-previous)/1000);previous=now;
  }
  if(time>=duration)pause();
  else request=requestAnimationFrame(tick);
}
function pause(){
  playing=false;cancelAnimationFrame(request);
  play.setAttribute('aria-label','Play');
  play.querySelector('path').setAttribute('d','M6 3L21 12L6 21Z');
}
function toggle(){
  if(playing)return pause();
  if(time===duration)show(0);
  play.setAttribute('aria-label','Pause');
  play.querySelector('path').setAttribute('d','M5 4H10V20H5ZM14 4H19V20H14Z');
  playing=true;previous=performance.now();request=requestAnimationFrame(tick);
}
function cinema(){
  const wide=document.body.classList.toggle('wide');
  $('wide').setAttribute('aria-pressed',String(wide));centre(active);
}
$('count').textContent=score.length+' beats / '+clock(duration);
$('prev').onclick=()=>show(score[Math.max(0,active-1)].start);
$('next').onclick=()=>show(score[Math.min(active+1,score.length-1)].start);
play.onclick=art.onclick=toggle;
$('wide').onclick=cinema;
rate.onclick=()=>{
  speed=speed===1?1.5:speed===1.5?2:speed===2?.5:1;
  rate.textContent=speed+'×';rate.setAttribute('aria-label','Playback speed '+speed+' times');
};
let resume=false;
seek.onpointerdown=()=>{resume=playing;pause();};
seek.oninput=()=>show(seek.valueAsNumber);
seek.onpointercancel=()=>{resume=false;};
window.addEventListener('pointerup',()=>{if(resume&&!playing&&time<duration)toggle();resume=false;});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'&&document.body.classList.contains('wide'))cinema();
  if(e.key==='f')cinema();
  if(e.key==='[')$('prev').click();
  if(e.key===']')$('next').click();
  if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();toggle();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();show(time+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?.1:2));
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=false;pause();}});
motion.addEventListener('change',()=>{if(motion.matches)pause();});
window.addEventListener('resize',()=>centre(active));
show(Number.isFinite(timecode)?timecode:0);
play.disabled=false;
function pictures(i=0){
  if(i>=score.length)return;
  frame(names[i].firstChild.getContext('2d'),thumbs[i]);
  requestAnimationFrame(()=>pictures(i+1));
}
pictures();
