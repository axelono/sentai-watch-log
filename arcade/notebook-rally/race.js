// Page coordinates. Stationery is placed against the local tangent of the same
// curve the car uses. A ruler joins two numbered bends across the inside line.
export const W=960,H=824,Hz=120, interval=6;
export const ink=['#d12f2e','#263249','#1379cd','#e9a00c','#e44189'];
export const courses=[
  {
    name:'First Bell',hint:'Follow the stars. Straighten up after each one for a kick.',
    goals:[8.75,11,16],width:78,seal:[492,417,134],
    spills:[0,0,.584,0,0],
    stars:[[655,201],[777,417],[459,635],[219,510],[305,210]],
    points:[[468,139],[628,149],[769,237],[815,398],[752,571],[616,655],[398,679],[242,610],[165,475],[175,304],[290,176]],
    props:[['pencil',.724,-83,244,29,.13],['eraser',.285,89,106,49,-.05]],
  },{
    name:'Dog Ear',hint:'Tap brake before the fold, then unwind the steering.',
    goals:[9.85,13.75,20],width:69,seal:[486,329,117],
    spills:[0,.405,0,0,.938],
    stars:[[799,202],[783,547],[492,597],[187,603],[223,262]],
    points:[[414,124],[681,128],[823,225],[701,380],[760,477],[838,628],[689,697],[535,651],[411,523],[310,600],[167,635],[142,462],[199,225]],
    props:[['eraser',.17,71,99,48,.08],['fold',.337,-59,140,66,-.15],['pencil',.665,75,154,28,.03],['eraser',.835,-65,113,48,.25]]
  },{
    name:'The Short Ruler',hint:'Aim down the ruler. Brake before the eraser at the exit.',
    goals:[10.25,13.75,20],width:65,seal:[493,342,122],
    spills:[.166,0,.57,0,.919],
    stars:[[630,194],[809,578],[516,557],[191,627],[188,261]],
    points:[[389,129],[595,131],[829,167],[826,328],[788,446],[829,646],[693,700],[502,560],[342,688],[177,661],[153,533],[283,382],[153,265],[224,151]],
    ruler:[1,4],props:[['eraser',.37,-56,112,48,.22],['fold',.53,-57,140,61,.23],['pencil',.758,-56,162,26,.11]]
  },{
    name:'Double Margin',hint:'Brake in a straight line. Cut back late at each hairpin.',
    goals:[12.6,16,22],width:62,seal:[478,451,58],
    spills:[0,.30,.565,.70,0],
    stars:[[804,185],[639,407],[480,615],[159,642],[181,202]],
    points:[[427,129],[689,119],[837,182],[769,312],[604,406],[734,491],[838,629],[700,687],[477,585],[315,700],[146,650],[195,502],[361,380],[210,302],[145,189],[256,132]],
    props:[['pencil',.097,-58,156,24,.08],['fold',.237,66,110,57,.08],['eraser',.423,-56,92,46,.05],['eraser',.642,64,96,47,-.09],['pencil',.875,-57,116,24,-.06]]
  },{
    name:'Ink Blot',hint:'Skirt the purple puddles. Cut over the second one by ruler.',
    goals:[11.4,15.25,22],width:60,seal:[449,317,105],
    spills:[.194,0,.56,0,.909],
    stars:[[805,240],[684,403],[485,523],[225,518],[167,278]],
    points:[[451,130],[690,136],[833,210],[755,327],[650,410],[826,555],[780,694],[628,648],[473,506],[312,678],[157,666],[168,505],[259,422],[151,306],[217,160]],
    ruler:[8,11], props:[['ink',.129,21,129,65,.17],['pencil',.194,-56,137,26,.18],['fold',.307,-56,106,54,-.1],['eraser',.447,-55,104,46,.25],['ink',.602,0,151,101,0],['eraser',.822,55,107,44,-.12]]
  },{
    name:'Detention',hint:'Five sharp points. Leave room for the last turn before the line.',
    goals:[10.95,14,20],width:57,seal:[474,386,114],
    spills:[.155,.353,.566,.764,.96],
    stars:[[814,294],[698,668],[313,681],[151,342],[484,139]],
    points:[[620,242],[830,270],[808,362],[679,477],[726,684],[645,688],[486,579],[290,707],[248,636],[267,463],[138,330],[182,265],[348,236],[471,111],[540,141]],
    props:[['eraser',.084,-55,84,44,.23],['pencil',.327,-54,124,23,-.18],['eraser',.481,68,90,44,.08],['fold',.626,-52,109,50,.2]]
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
  const t={...course,index,line,length,at,props,starRadius:34-2*index};
  if(course.ruler){
    const [a,b]=course.ruler.map(i=>line[corners[i]]);
    t.bridge={...segment(a,b),start:a.s,end:b.s,half:42};
  }
  // One target per attacking arm. Give the previous spill time to clear
  // before the next wind-up, even where an exit crosses a sector boundary.
  let last=0;
  t.arms=[];
  for(const [i,f] of course.spills.entries()){
    if(!f)continue;
    const start=Math.max(last,i*length/5),s=f*length;
    const point=at(s,course.width-38);
    last=s+70;
    t.arms.push({...point,i,start,end:last,reach:Math.min(95,(s-start)*.5)});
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
// Distance, never wall time, drives the blot. The same position means
// the same hazard in slow study, a rolling practice start and a timed lap.
export function threat(t,v){
  return t.arms.find(o=>v.best>=o.start&&v.best<o.end&&!(v.stars&(1<<o.i)));
}
export function car(t){
  return {...t.at(0),s:0,best:0,speed:0,heading:t.at(0).a,steer:0,wet:0,
    ticks:0,hit:0,recoilX:0,recoilY:0,ruler:false,stars:0,spring:0,kick:0,contacts:0,snap:0,repelled:null,stain:0,finished:false,splits:[],record:[],stride:interval};
}
// Stationery uses rounded ends. Correct penetration along the contact normal
// and slide along the edge, with a speed loss proportional to impact angle.
function bump(v,nx,ny,depth){
  v.x+=nx*depth;v.y+=ny*depth;
  const impact=-(nx*cos(v.heading)+ny*sin(v.heading));
  if(impact<=0)return;
  const edge=atan2(ny,nx)+(ny*cos(v.heading)>nx*sin(v.heading)?-1:1)*1.53;
  if(!v.hit&&impact>.075&&v.speed>28){
    // The spring bumper leaves a little space to turn out of a crash.
    // Resting against the rail is one contact, not another hit every tick.
    const recoil=Math.min(145,v.speed*impact);
    v.recoilX=recoil*nx;v.recoilY=recoil*ny;
    v.speed*=.46-.34*impact;
    v.hit=.23;v.contacts++;v.kick=v.spring=0;
  }
  // The rail scrubs speed but cannot steer the car through the corner.
  v.heading+=angle(edge-v.heading)*.43;
  v.speed=Math.max(0,v.speed-9*impact);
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
  v.snap=Math.max(0,v.snap-dt);
  v.stain=Math.max(0,v.stain-dt);
  v.kick=Math.max(0,v.kick-dt);
  if(v.spring>0){
    v.spring=Math.max(0,v.spring-dt);
    if(!turn&&!brake&&!v.wet&&Math.abs(v.steer)<.55){
      v.spring=0;v.kick=.32;
    }
  }
  if(brake||v.wet)v.kick=0;
  const max=v.ruler?336:v.wet?159:v.kick?308:264;
  const drive=v.hit?12:v.kick?390:181;
  v.speed=brake?Math.max(0,v.speed-520*dt):v.speed>max?Math.max(max,v.speed-(v.wet?340:165)*dt):Math.min(max,v.speed+drive*dt);
  // Front grip falls off at speed. Loading the nose on entry tightens the
  // turning circle, then releasing the brake lets the car run wide again.
  const load=clamp((v.speed-115)/149);
  const lock=3.7-2.38*load**1.5;
  v.a+=v.steer*dt*lock;
  v.heading+=angle(v.a-v.heading)*(v.wet?.032:brake?.215:.124);
  v.x+=(cos(v.heading)*v.speed+v.recoilX*v.hit/.23)*dt;
  v.y+=(sin(v.heading)*v.speed+v.recoilY*v.hit/.23)*dt;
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
  // One optional star per colour. A roll back over the same star cannot
  // recharge it. Crossing each sector still draws the seal even on a miss.
  const sector=v.splits.length,bit=1<<sector;
  if(!(v.stars&bit)&&!v.hit&&v.s>=sector*t.length/5){
    const [x,y]=t.stars[sector];
    if((v.x-x)**2+(v.y-y)**2<t.starRadius**2){
      v.stars|=bit;v.spring=.72;
      const arm=t.arms.find(o=>o.i===sector);
      if(arm){v.repelled=arm;v.snap=.29;}
    }
  }
  const arm=threat(t,v);
  if(arm&&v.best>=arm.start+arm.reach&&(v.x-arm.x)**2+(v.y-arm.y)**2<32**2){
    v.wet=.35;v.stain=.35;
  }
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
