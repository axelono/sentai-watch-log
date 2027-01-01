import {City,calls,sites,units,needs,route,step,present,safe} from './dispatch.js';
import {losses,front,airport,hospital,station} from './district.js';

export function obstacles(c){
  return [c.fire&&'Fire',c.tower&&'Tower',c.road&&(c.flooded||c.element===2?'Flood':'Rubble')].filter(Boolean);
}

// Replay visible calls only. Keep fractional travel, committed streets,
// closures, service failures and lava. Never issue orders on the live city.
export function estimate(city,call,crew,arrivals={}){
  const b=Object.assign(Object.create(City.prototype),structuredClone({...city,events:[],history:[]}));
  b.next=calls.length;
  const c=b.active.find(k=>k.id===call.id);
  const diverted=crew.some(i=>b.team[i].call&&b.team[i].call!==c);
  for(const i of crew)b.order(i,c);
  const start=b.time;
  while(!b.done&&c.end===undefined){
    for(const i of crew)if(arrivals[i]===undefined&&present(b,c,i)){
      arrivals[i]=Math.ceil(b.time-start);
    }
    b.advance(step);
  }
  return (diverted?'↪':'')+(c.remaining?((call.remaining-c.remaining)+'/'+call.remaining):('~'+Math.ceil(c.end-start)+'s'));
}

function conditions(b,c,crew){
  const reasons=new Set();
  for(const i of crew){
    if(i===2){
      if(b.time<b.wind)reasons.add('Wind');
      if(b.offline.has(airport))reasons.add('Airport out');
      continue;
    }
    const u=b.team[i],from=u.to??u.node;
    const path=route(from,c.site,b.closed,b.hazards);
    if(b.closed.size&&path.length>route(from,c.site,new Set(),b.hazards).length)reasons.add('Bridge detour');
    if(u.to!==null)path.unshift(u.to);
    for(const n of path)if(b.hazards.has(n))reasons.add(b.lava.has(n)?'Lava':'Burns');
    if(i===4&&b.offline.has(hospital))reasons.add('Hospital out');
    if(i===0&&b.offline.has(station))reasons.add('HQ out');
  }
  // Keep route penalties first when a cascade has knocked out several services.
  return ['Bridge detour','Lava','Burns','Wind','Hospital out','HQ out','Airport out']
    .filter(reason=>reasons.has(reason)).slice(0,3).join(' · ');
}

// Safety crews are prerequisites. A blocked entrance affects only the
// ground rescue. A Dozer for an optional firebreak is never a prerequisite.
export function responseGroups(b,c){
  const required=[0,1].filter(i=>needs(c,i));
  const access=c.road?[3,4]:[4];
  const state=i=>b.team[i].call===c?'here':b.team[i].call?'busy':'free';
  return {required,access,state};
}

export function briefing(b,c){
  const {required,access}=responseGroups(b,c);
  const arrivals={};
  const option=(name,ids)=>name+' '+estimate(b,c,[...required,...ids],arrivals);
  const air=b.team[2].call===c,medic=b.team[4].call===c;
  const choices=[];
  if(!medic||c.road)choices.push(option('Air',[2]));
  if(!air||c.road)choices.push(option(c.road?'Dozer+Medic':'Medic',access));
  if(!c.road)choices.push(option('Both',[2,4]));
  const action=required.map(i=>units[i][0]).join('+');
  const risk=c.front||front(c,c.element===3||b.wind>Math.max(b.time,c.start));
  const danger=needs(c,3)&&c.fire&&risk&&!c.break&&!c.jumped;
  const loss=losses.get(c.site);
  const effect=loss?(b.offline.has(c.site)?'Restore service':'Risk: '+loss):
    danger?'Dozer guards '+sites[risk.sites[0]]:c.tower?'Risk to bridge':'';
  const slow=conditions(b,c,[...required,...access,2]);
  return {arrivals,lines:[
    [action&&(c.tower&&c.fire?action+' faster':c.tower?'Hold Brace':'Engine first'),c.road&&!(action&&effect)&&'Air bypasses block',effect].filter(Boolean).join(' · '),
    choices.join('   '),slow
  ]};
}

// Air can always reach a safe site. A stranded Medic alone cannot cover it.
export function evacuation(b,c){
  if(c.bridge||c.incoming||c.end!==undefined||!c.remaining||!safe(b,c))return '';
  const sent=i=>b.team[i].call===c;
  return sent(2)||(sent(4)&&(!c.road||sent(3)))?'covered':'waiting';
}

// Observe the real crews only. Replacement assignments cancel the old cue.
// A released vehicle may still have to finish its current street.
export function readyCue(){
  const jobs=new WeakMap();
  return (u,time)=>{
    if(u.call){
      jobs.set(u,{call:u.call});
      return false;
    }
    const job=jobs.get(u);
    if(!job||u.to!==null)return false;
    if(job.until===undefined){
      if(job.call.end!==undefined&&job.call.remaining){
        jobs.delete(u);
        return false;
      }
      job.until=time+2.4;
    }
    return time<job.until;
  };
}
