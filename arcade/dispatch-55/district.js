// The same service state drives travel, dispatch, and the lamps on the map.
export const power=2, gate=5, hospital=10, station=14, airport=15;
export const facilities=new Map([
  [power,'Power'],[gate,'Floodgate'],[hospital,'Hospital'],[station,'Fire HQ'],[airport,'Airport']
]);
export const losses=new Map([
  [power,'Short radar'],[gate,'Banks exposed'],[hospital,'Medics slower'],
  [station,'Hoses weaker'],[airport,'Air slowed']
]);

// A runaway fire can cross a street or, in high wind, the river.
// The warning appears before ignition. A break protects the entire front.
export function front(c,wind){
  if(!c.fire||c.break||c.jumped)return null;
  const refinery=c.site===19;
  if(!refinery&&!wind)return null;
  const destinations=refinery?[14,18]:[c.site<10?c.site+10:c.site-10];
  return {sites:destinations,delay:refinery?7:5};
}
export function service(b,site,up){
  if(!facilities.has(site)||up===!b.offline.has(site))return;
  if(up)b.offline.delete(site);
  else b.offline.add(site);
  b.events.push({type:up?'online':'offline',site});
}
export function flashover(b,c){
  c.jumped=true;
  b.impacts.push({site:c.site,time:b.time,targets:c.front.sites});
  b.events.push({type:'blast',c});
  for(const n of c.front.sites){
    b.burning.set(n,b.time+22);
    b.hazards.add(n);
    service(b,n,false);
    const call=b.active.find(other=>other.site===n);
    if(call&&!call.break)call.fire=Math.max(call.fire,4);
  }
}

// Clockwise fork of the eruption front, in street order. The two
// volcanic channels meet at the evacuation pier. Each point is a real
// district with a time of inundation relative to the start of the finale.
export const flows=[
  [[2,5],[7,21],[12,33],[11,48],[16,54],[17,60]],
  [[2,5],[3,16],[4,30],[9,52],[14,56],[13,58]],
  [[2,5],[1,22],[6,32],[5,36],[0,44]],
  [[7,21],[8,28],[13,37]]
];
export const arrival=new Map();
for(const path of flows)for(const [site,t] of path)arrival.set(site,Math.min(t,arrival.get(site)??Infinity));
export function flood(b,now){
  // With gates shut the surge stays in the river. Open banks are
  // impassable to medics until a dozer clears a lane.
  const breached=b.offline.has(gate);
  b.surge={start:now,until:now+(breached?24:7),breached};
  if(breached){
    for(const c of b.active)if(!c.incoming&&c.site>=10){c.flooded=true;c.road=Math.max(c.road,5);}
    b.events.push({type:'overflow'});
  }
}
