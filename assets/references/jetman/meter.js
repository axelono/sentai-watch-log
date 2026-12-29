// Count only completed film frames. Pauses, replays, seeks and visibility
// changes cannot create artificial freezes or join two different sample windows.
export function meter(canvas,light,stamp,actsAt=[47,146]) {
  const out=document.createElement('output');
  out.setAttribute('aria-hidden','true');
  out.style.cssText='position:fixed;left:9px;top:max(9px,env(safe-area-inset-top));font:600 12px/1.4 ui-monospace,monospace;pointer-events:none;white-space:pre;color:#e3f8ff;background:#030d20dd;border:1px solid #7393a2;padding:7px 11px;border-radius:7px';
  document.body.append(out);
  const fresh=()=>({ms:0,n:0});
  const fps=q=>q.ms?(1000*q.n/q.ms).toFixed(1):'–';
  let last, segment, total, recent, acts, worst, freeze, shown, start;
  function reset() {
    last=0;recent=fresh();segment=fresh();total=fresh();
    worst=[];freeze={ms:0,t:0};acts=[fresh(),fresh(),fresh()];shown='–';
  }
  function show(t,status) {
    out.textContent=[
      'WEBGL 2    '+(light?'LIGHT':'FULL')+'   '+canvas.width+'×'+canvas.height,
      status==='END'?'FILM OVER':'Now      '+(status||shown+' fps')+'   '+stamp(t),
      'Average  '+fps(total)+' fps',
      ...worst.slice(0,status==='END'?4:1).map((q,i)=>(i?'         ':'Low      ')+fps(q)+' fps at '+stamp(q.start)),
      'Freeze   '+(freeze.ms/1000).toFixed(2)+'s at '+stamp(freeze.t),
      ...(status==='END'?acts.map((a,i)=>'Act '+(i+1)+'    '+fps(a)+' fps'):[])
    ].join('\n');
  }
  function pause(t,mode='Paused') {
    recent=fresh();segment=fresh();last=0;
    show(t,mode);
  }
  function frame(now,t) {
    if(last){
      const ms=now-last;
      if(!segment.n) start=Math.max(0,t-ms/1000);
      for(const a of [segment,recent,total,acts[t<actsAt[0]?0:t<actsAt[1]?1:2]]){a.n++;a.ms+=ms;}
      if(ms>freeze.ms)freeze={ms,t:Math.max(0,t-ms/1000)};
      if(segment.ms>=1000){
        worst.push({...segment,start});
        worst.sort((a,b)=>b.ms/a.n-a.ms/b.n);
        worst=worst.filter((q,i,seq)=>seq.slice(0,i).every(v=>Math.abs(v.start-q.start)>5)).slice(0,5);
        segment=fresh();
      }
      if(recent.ms>=460){shown=fps(recent);recent=fresh();show(t);}
    }else show(t);
    last=now;
  }
  reset();
  return {reset,pause,frame};
}
