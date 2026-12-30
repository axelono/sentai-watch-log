// Page coordinates. Stationery is placed against the local tangent of the same
// curve the car uses. A ruler joins two numbered bends across the inside line.
export const W=960,H=824,Hz=120, interval=6;
export const ink=['#d12f2e','#263249','#1379cd','#e9a00c','#e44189'];
export const courses=[
  {
    name:'First Bell',hint:'Auto throttle. Steer with the arrows or A / D. Space brakes.',
    goals:[10,13,19],width:78,seal:[496,414,123],
    points:[[468,139],[668,145],[802,228],[830,389],[783,568],[638,666],[387,681],[215,620],[150,478],[162,287],[266,165]],
    props:[['pencil',.727,-85,258,29,.13],['eraser',.28,86,106,49,-.05]],
  },{
    name:'Dog Ear',hint:'Cut close to the rubber. Brake before the folded corner.',
    goals:[11.75,15,21],width:72,seal:[460,374,101],
    points:[[431,127],[685,142],[822,236],[739,378],[786,475],[836,610],[695,693],[552,654],[445,547],[324,590],[188,604],[149,444],[201,229]],
    props:[['eraser',.164,79,92,46,.1],['fold',.337,-64,138,65,-.2],['pencil',.684,86,124,30,-.04],['eraser',.835,-65,110,48,.3]]
  },{
    name:'The Short Ruler',hint:'Line up the wooden ruler to cut across the bend.',
    goals:[11.75,14.5,20],width:69,seal:[460,406,110],
    points:[[417,132],[620,135],[821,191],[819,328],[793,463],[825,630],[685,688],[526,613],[361,699],[194,669],[163,535],[252,387],[163,260],[230,152]],
    ruler:[1,4],props:[['eraser',.337,67,99,46,.28],['fold',.525,-70,132,58,.34],['pencil',.759,-61,172,26,.15]]
  },{
    name:'Double Margin',hint:'Brake early for the two hairpins. Turn tightly at low speed.',
    goals:[14,17,23],width:66,seal:[511,423,82],
    points:[[425,125],[678,124],[836,185],[785,311],[649,418],[742,508],[839,624],[705,686],[476,613],[304,698],[158,638],[195,499],[333,360],[203,305],[159,187],[255,130]],
    props:[['pencil',.099,-61,165,25,.08],['fold',.24,74,115,61,.1],['eraser',.422,-56,92,46,.05],['eraser',.656,73,96,50,-.09],['pencil',.869,-60,116,24,-.06]]
  },{
    name:'Ink Blot',hint:'Wet ink steals grip. Take the ruler above the spill.',
    goals:[13.5,16.5,22],width:64,seal:[467,379,83],
    points:[[454,126],[671,136],[824,212],[758,335],[674,405],[817,540],[767,684],[633,644],[475,521],[317,675],[162,668],[169,511],[231,435],[157,305],[207,170]],
    ruler:[8,11], props:[['ink',.128,23,120,66,.17],['pencil',.201,-62,135,25,.18],['fold',.31,-64,116,52,-.1],['eraser',.438,-61,111,46,.25],['ink',.614,-13,132,82,0],['eraser',.815,58,109,44,-.14]]
  },{
    name:'Detention',hint:'Five points, one seal. Brake into the star and straighten on exit.',
    goals:[12.75,15.5,21],width:62,seal:[498,416,96],
    points:[[475,122],[585,188],[662,269],[831,286],[792,404],[688,486],[706,671],[586,663],[487,599],[305,698],[251,612],[268,476],[139,338],[207,259],[345,240]],
    props:[['fold',.095,78,128,56,.24],['eraser',.193,-56,84,44,.23],['ink',.289,30,119,66,-.25],['pencil',.44,-54,129,23,-.22],['eraser',.595,76,90,44,.08],['fold',.739,-53,109,50,.2],['ink',.885,23,97,63,.12]]
  }
];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const {cos,sin,hypot,atan2}=Math;
const delta=(x,y,n)=>x-y-n*Math.round((x-y)/n);
const cubic=(a,b,c,d,t)=>b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-3*c+d-a)));
function segment(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy);
  return {x:a.x,y:a.y,dx:dx/len,dy:dy/len,len,a:atan2(dy,dx)};
}
export function build(index){
  const course=courses[index],p=course.points,line=[],corners=[];
  for(let i=0;i<p.length;i++){
    const at=k=>p[(i+k+p.length)%p.length];
    corners.push(line.length);
    for(let j=0;j<24;j++){
      const v=k=>cubic(at(-1)[k],at(0)[k],at(1)[k],at(2)[k],j/24);
      line.push({x:v(0),y:v(1)});
    }
  }
  let length=0;
  for(let i=0;i<line.length;i++){
    const q=line[i];
    Object.assign(q,segment(q,line[(i+1)%line.length]),{s:length});
    length+=q.len;
  }
  function at(s,off=0){
    s=((s%length)+length)%length;
    let l=0,r=line.length;
    while(r-l>1){
      const i=(l+r)>>1;
      if(line[i].s>s)r=i;else l=i;
    }
    const q=line[l];
    return {x:q.x+q.dx*(s-q.s)-q.dy*off,y:q.y+q.dy*(s-q.s)+q.dx*off,a:q.a};
  }
  const props=course.props.map(([kind,f,off,w,h,tilt])=>{
    const {x,y,a}=at(f*length,off);
    return {kind,x,y,a:a+tilt,w,h};
  });
  const t={...course,index,line,length,at,props};
  if(course.ruler){
    const [a,b]=course.ruler.map(i=>line[corners[i]]);
    t.bridge={...segment(a,b),start:a.s,end:b.s,half:42};
  }
  return t;
}

// Project onto the local ribbon. Unwrap at the starting line, so reversing over
// it and driving forward again earns no distance. The ruler has its own mapping.
function locate(t,v){
  let min=Infinity,point;
  for(const q of t.line){
    const ds=delta(q.s,v.s,t.length);
    if(Math.abs(ds)>155)continue;
    const along=clamp((v.x-q.x)*q.dx+(v.y-q.y)*q.dy,0,q.len);
    const x=q.x+q.dx*along,y=q.y+q.dy*along;
    const d=(x-v.x)**2+(y-v.y)**2;
    if(d<min){min=d;point={x,y,s:v.s+ds+along,a:q.a,width:t.width};}
  }
  const r=t.bridge;
  const crossing=v.ruler;
  v.ruler=false;
  if(r&&Math.abs(delta(v.s,(r.start+r.end)/2,t.length))<(r.end-r.start)/2+45){
    const d=(v.x-r.x)*r.dx+(v.y-r.y)*r.dy;
    const x=r.x+r.dx*d,y=r.y+r.dy*d;
    const dist=hypot(x-v.x,y-v.y);
    const aligned=Math.abs(sin(v.heading-r.a))<.53;
    if(d>=0&&d<=r.len&&((aligned||crossing)&&dist<r.half-12||crossing&&min>t.width**2)){
      v.ruler=true;
      // Blend at the ruler's two ends to avoid jumping between track sectors.
      const s=r.start+d/r.len*(r.end-r.start);
      const k=clamp(Math.min(d,r.len-d)/70);
      return {x,y,s:point.s+delta(s,point.s,t.length)*k,a:r.a,width:r.half+12};
    }
  }
  return point;
}
export function car(t){
  return {...t.at(0),s:0,best:0,speed:0,heading:t.at(0).a,steer:0,wet:0,
    ticks:0,hit:0,ruler:false,finished:false,splits:[],record:[],stride:interval};
}
// Stationery uses rounded ends. Correct penetration along the contact normal
// and slide along the edge, with a speed loss proportional to impact angle.
function bump(v,nx,ny,depth){
  v.x+=nx*depth;v.y+=ny*depth;
  const impact=-(nx*cos(v.heading)+ny*sin(v.heading));
  if(impact<=0)return;
  const edge=atan2(ny,nx)+(ny*cos(v.heading)>nx*sin(v.heading)?-1:1)*1.53;
  if(!v.hit&&impact>.12){v.speed*=.83-.58*impact;v.hit=.23;}
  v.heading+=angle(edge-v.heading)*.82;
  v.speed=Math.max(0,v.speed-4*impact);
}
export function step(t,v,turn,brake){
  if(v.finished)return;
  const dt=1/Hz;
  // Record the actual path, including slides. Thin very long recordings in place.
  if(v.ticks%v.stride===0){
    v.record.push(Math.round(v.x*10),Math.round(v.y*10),Math.round(angle(v.a)*1000));
    if(v.record.length>=18000){
      v.record=v.record.filter((_,i)=>i%6<3);v.stride*=2;
    }
  }
  v.ticks++;
  v.hit=Math.max(0,v.hit-dt);v.wet=Math.max(0,v.wet-dt);
  v.steer+=(turn-v.steer)*.19;
  const max=v.ruler?313:v.wet?148:235;
  v.speed=brake?Math.max(0,v.speed-410*dt):v.speed>max?Math.max(max,v.speed-165*dt):Math.min(max,v.speed+151*dt);
  v.a+=v.steer*dt*(3.45-1.62*clamp(v.speed/235));
  v.heading+=angle(v.a-v.heading)*(v.wet?.038:.123);
  v.x+=cos(v.heading)*v.speed*dt;v.y+=sin(v.heading)*v.speed*dt;
  for(const o of t.props){
    const dx=v.x-o.x,dy=v.y-o.y,c=cos(o.a),s=sin(o.a);
    const x=c*dx+s*dy,y=-s*dx+c*dy;
    if(o.kind==='ink'){
      if((2*x/o.w)**2+(2*y/o.h)**2<1)v.wet=.35;
      continue;
    }
    const h=o.h/2;
    if(Math.abs(y)>h+32||Math.abs(x)>o.w/2+32)continue;
    // Follow the nose and rear separately, so yawing beside a rubber
    // cannot send the front of the toy through it.
    const ca=cos(v.a-o.a),sa=sin(v.a-o.a);
    for(const end of [-12,12]){
      const px=x+ca*end,py=y+sa*end;
      const gap=px-clamp(px,h-o.w/2,o.w/2-h),d=hypot(gap,py);
      if(d<h+16&&d>0)bump(v,(gap*c-py*s)/d,(gap*s+py*c)/d,h+16-d);
    }
  }
  const q=locate(t,v),d=hypot(v.x-q.x,v.y-q.y);
  const radius=15+12*Math.abs(sin(v.a-q.a));
  if(d>q.width-radius)bump(v,(q.x-v.x)/d,(q.y-v.y)/d,d-q.width+radius);
  v.s=q.s;
  v.best=Math.max(v.best,clamp(v.s,0,t.length));
  while(v.splits.length<5&&v.best>=t.length*(v.splits.length+1)/5)v.splits.push(v.ticks);
  v.finished=v.splits.length===5;
}
export function finish(v){
  return {ticks:v.ticks,stride:v.stride,path:v.record,splits:v.splits};
}
export function valid(r){
  return r&&Number.isSafeInteger(r.ticks)&&r.ticks>0&&Number.isSafeInteger(r.stride)&&r.stride>=interval&&
    Array.isArray(r.path)&&r.path.length===3*Math.ceil(r.ticks/r.stride)&&r.path.length<=18000&&
    r.path.every(n=>Number.isFinite(n)&&Math.abs(n)<=11000)&&Array.isArray(r.splits)&&r.splits.length===5&&
    r.splits.every((n,i)=>Number.isSafeInteger(n)&&n>(r.splits[i-1]||0))&&r.splits.at(-1)===r.ticks;
}
export function ghost(r,ticks){
  if(!r||ticks>=r.ticks)return null;
  const n=ticks/r.stride,i=Math.floor(n)*3,j=Math.min(i+3,r.path.length-3),k=n%1;
  const blend=b=>(r.path[i+b]*(1-k)+r.path[j+b]*k)/10;
  return {x:blend(0),y:blend(1),a:(r.path[i+2]+angle((r.path[j+2]-r.path[i+2])/1000)*k*1000)/1000};
}
