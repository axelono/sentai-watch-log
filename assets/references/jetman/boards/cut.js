// Moving boards. Time is absolute throughout, including spray and reflected
// instruments. A frame selected in the strip must be identical in the film.
import {c,paper,grad,glow,shine,oval,path,rect,line,type,at,back,fade,sides,ice,gold,ink,PI,tau,sin,cos,rand,frac,mix,ease,pulse,clamp,min,max} from './ink.js';
import {vista,water,upper,bridge,boat,lock,hull,tooth} from './bay.js';
import {deck,glove,jet,foe,tracer,blast} from './flight-deck.js';
import {keeper,palm,feather} from './keeper.js';

function speed(t,k,angle=0){
  if(k<=0)return;
  fade(k);at(512,290,1,angle);
  for(let i=0;i<66;i++){
    const a=rand(i)*tau,r=203+frac(t*.96+rand(i+85))*490;
    line('#eeffff73',rand(i)*3,cos(a)*r,sin(a)*r*.61,cos(a)*(r+130),sin(a)*(r+130)*.61);
  }
  back();back();
}
function rain(t,k,reverse=false) {
  if(k<=0)return;
  fade(k);
  for(let i=0;i<205;i++){
    const v=rand(i-240),x=rand(i)*1150-68;
    const y=frac(rand(i+136)+t*(reverse?-.34:1.44)*(.5+.7*v))*732-97;
    line('#cefbff96',.6+1.8*v,x,y,x+6*v,y-(reverse?13:55)*v);
  }
  back();
}
function foam(t,x,y,s,col=ice) {
  at(x,y,s);
  for(let i=0;i<47;i++){
    const u=frac(t*.86+rand(i)),h=rand(i+43)*126;
    const v=(rand(i+2)-.5)*u*238;
    oval(v,-h*4*u*(1-u),2+12*(1-u),i%2?col:'#d3fdff70',3+7*(1-u));
  }
  back();
}
// Spray always spreads from one object. In the last shot the boat sits in its lee.
function wake(t,x,y,s,d,lift=0){
  at(x,y,s*d,0,s);
  path('M0 0Q166 9 460 -139L270 -30Q110 12 0 5Z','#e3ffffa8');
  for(let i=0;i<95;i++){
    const u=frac(rand(i)+t*.69),h=rand(444+i)*44;
    const xx=u*584,yy=-u*u*(155+lift)-h*u;
    line(i%2?ice:'#ffffff76',2+rand(i)*5,xx,yy,xx-61*u,yy+26*u);
  }
  back();
}

function departure(t){
  const lean=pulse(t,7.1,10.3,12.3,14.15), start=ease(t,13.6,17);
  at(512,372-28*start,1,-.13*start);
  vista(t,0,160*lean);
  bridge(-583+374*lean,-1,.89);
  keeper(t,-369+366*lean,-97+50*lean,1.72+.37*lean);
  palm(10+735*lean,38+371*start,1.2-.49*start,.88-.7*start-.4*pulse(t,3.2,5.4,6.3,7.8));
  if(t>=13.5)jet(t,-459+223*start,-72+start*-93,.97-start*.27,-.24*start,1);
  back();
  speed(t,start);
  const look=1-ease(t,3.22,4.74);
  deck(t,1+look*.37,-300*look+17*(1-start)-56*lean,709*lean);
}
function bayRun(t){
  const coast=ease(t,17,26),rise=ease(t,25,33),open=ease(t,34,44),look=ease(t,42,49);
  const y=346+43*rise+132*open+121*look;
  at(512,y,1,-.13*(1-coast)+.055*sin((t-22)*.72));
  vista(t,0,-112*coast);
  const far=1+coast*.39+rise*.33+open*.14;
  const span=far*.72;
  bridge(40-50*coast,11,span);
  // Passing the keeper on the way out. The rising wake pulls on the cables.
  const towerX=40-50*coast-270*span;
  keeper(t,towerX+107*span,-64*span,.46*span);
  if(t>32)shine(towerX,-119*span,21*ease(t,32,35),gold);
  if(t<36) {
    const bx=149-326*coast-119*rise;
    boat(t,bx,22+(1-rise)*28,1.2-.35*rise);
    const pass=ease(t,17,22);
    jet(t,-236+490*pass,-154+74*pass,1.3-.94*pass,-.27+.55*pass,1);
    for(const d of sides)wake(t,d*268,27,1-pass*.74,d);
  }
  if(t>=26&&t<44){
    const slit=ease(t,26,35);
    for(const d of sides){
      at(0,-81*slit,d,0,1);
      const yy=-263*slit;
      line('#8dffff63',15,-105*(1-slit),0,342*slit,yy);
      for(let i=0;i<43;i++){
        const k=frac(i/43+t*.57);
        line(ice,1+rand(i)*3,k*342*slit,yy*k+rand(i)*13,(k-.028)*342*slit,(k-.028)*yy);
      }
      shine(342*slit,yy,51,ice);back();
    }
  }
  if(t>=34) {
    const h=12+open*256+look*515, w=323+open*38+look*451;
    const rot=-t*.19;
    at(0,-345);
    glow(0,0,w+55,'#56ffe7',.19+open*.48);
    const part=oval(0,0,w,'#0b1235',h,ice,7);c.clip(part);
    rect(-w,-h,w*2,h*2,grad(-h,h,'#132546','#392258','#ff6840'));
    upper(t,48+look*-204,0);
    lock(t,126-225*look,6-213*look,.88+look*.69,rot,0,true);
    if(t>=42) {
      const u=ease(t,42,53);
      hull(901-2113*u,-72-159*look,.84+1.88*sin(PI*u),-.09,t);
    }
    back();
  }
  back();
  rain(t,pulse(t,26,31,42,46),true);
  if(t>=26&&t<34){
    const u=ease(t,26,33.9);
    glow(599-82*u,391-331*u,30,'#caffff');
    oval(599-82*u,391-331*u,7,ice,13);
  }
  deck(t,1,138*open+39*look);
}

function ambush(t) {
  const push=ease(t,53,60),fire=ease(t,60,66);
  at(512,365,1,-.19*push+.68*fire);
  vista(t,1,push*70);bridge(-157,3,.69+.42*push);
  upper(t,-306+push*15,0);hull(253-319*push,-305,.6,.06,t);
  lock(t,-355,-319,.49,.14*t);
  const x=-252+325*push,y=-179+134*push;
  const size=.69+.42*push;
  keeper(t,-157-163*size,-64*size,size*.46);
  if(t<60) {
    foe(t,-344+264*push,-276+146*push,.31+push*.72,.39-.52*push);
    tracer(t,55.4,56.8,[-278,-225],[45,-82]);
    jet(t,x,y,.64+.18*push,.15+.52*sin(PI*push),1);
  }else {
    foe(t,-80-674*fire,-130-98*fire,1.03+fire*2.1,-.13-fire);
    const leave=ease(t,62.57,64.78);
    jet(t,x+135*fire+382*leave,y-242*leave,.82+fire*.69,-.55*fire,1,t>=62.56);
  }
  const forkX=368-103*push+fire*20, forkY=-47-fire*99;
  foe(t,forkX,forkY,.22+.44*push+.47*fire,.02,true);
  if(t>=60) {
    shine(forkX,forkY,77*sin(PI*fire)+2,'#ff2470');
    tracer(t,61.4,62.6,[270,-65],[125,-44]);
    blast(t,62.56,120,-44,.38);
  }
  back();
  if(t>62.4) {


    tracer(t,64.42,66,[849,349],[137,253]);
  }
  deck(t,1,-28*fire);
}
function skid(t){
  const hit=ease(t,66,66.4),swing=ease(t,66,72.8),recover=ease(t,72.95,77.8);
  const approach=clamp((t-66)/15);
  const yaw=sin(t*33)*(1-hit)*11;
  at(512+yaw,375-29*swing,1,.49+.18*swing-.67*recover);
  vista(t,1,181*swing-125*recover);
  upper(t,-307,0);
  const s=1.04+.83*approach+1.15*recover;
  // Left tower advances into the windscreen. Right brake recentres the gap.
  const pillar=-412+358*swing-736*recover;
  bridge(270*s+pillar,71,s);
  keeper(t,pillar+107*s,71-65*s,s*.46);
  if(t>74)jet(t,519-528*recover,-90+52*recover,.71-.35*recover,-.13,1,true);
  back();
  const check=pulse(t,66.37,67.43,68.57,69.74);
  deck(t,1+1.24*check,check*436,yaw+check*625);blast(t,66,137,252,.72);
  speed(t,.53);
}
function under(t) {
  const fly=ease(t,78,83),k=ease(t,84,91.5);
  at(512,350+90*k,1,-k*.21);
  vista(t,1,-309*fly);
  upper(t,-260,0);
  if(t<84) {
    hull(305-252*fly,-264,.54,-.12,t);
    bridge(0,59+fly*420,2.94+fly*14);
    if(t>79) {
      const m=clamp((t-79)/3);
      at(0,-980+283*sin(m*PI));
      rect(-1199,0,2300,606,'#0e172f');
      for(let i=0;i<13;i++) {
        const y=598-48*i;
        rect(-1044,y,2100,9,'#742832');
        for(let j=-4;j<5;j++)oval(j*167,y+4,6,gold,3);
      }
      back();
    }
  }else{
    foe(t,-360+172*k,-218+111*k,.56+k*.46,.53-.65*k);
    foe(t,342-64*k,-57,.56+k*.15,-.19,true);
    tracer(t,85,86.4,[-326,-215],[-69,-67]);
    const trail='M-135 -26Q65 -75 56 -245Q50 -299 97 -327';
    path(trail,null,'#b5f8ff64',22*k+1);
    path(trail,null,ice,4*k+1);
    foam(t,54,-257,k*1.18);
  }
  jet(t,-39-86*fly+195*k,-53-254*k,.38+.18*fly-.3*k,-.55*k,1,true);
  back();
  speed(t,.57);
  deck(t,1,86*k);
}

function roll(t){
  const flip=ease(t,92,97),v=ease(t,96,98.9),m=ease(t,98,101);
  at(512,288,1,-.21+flip*(PI+.21));
  const y=147+350*v;
  at(0,y);
  vista(t,1);
  upper(t,-268,0);
  hull(-163,-268,.95,.05,t);
  lock(t,283,-287,.54,t*.17);
  foam(t,45,-268,1.35);
  back();back();
  if(m>0) {
    fade(m);
    at(512,388,1,.04);vista(t,2);
    upper(t,-339,0,2);
    for(let i=-2;i<3;i++)lock(t,i*403,-344,.52,t*.22,0,true);
    lock(t,74,-115,.88,(t-101)*.1,0,true);back();back();
  }
  const wash=pulse(t,96.34,97.66,98.17,100.8);
  fade(wash);
  rect(0,0,1024,576,grad(0,576,'#09233e','#0c6077','#46ceb8'));
  for(let i=0;i<232;i++) {
    const x=(rand(i)-.5)*1201,y=(rand(i+111)-.5)*830;
    at(512+x,255+y,1,Math.atan2(y,x));
    const n=frac(t*1.43+rand(i));
    line('#acfffc8b',1+4*rand(i),0,0,n*100,0);oval(0,0,n*7,'#defdff77');
    back();
  }
  back(); deck(t,1,82-42*flip);
}

function yard(t) {
  const near=ease(t,101,110),shut=ease(t,110,116),swing=ease(t,117.75,123.7);
  const turn=1.24*near+shut*PI/3;
  at(512,388,1,.04-.15*near+.52*swing);
  vista(t,2,177*near+210*swing);
  upper(t,-339,0,2);
  for(let i=0;i<5;i++){
    const x=(i-2)*403-168*near+229*swing;
    lock(t,x,-344,.52,t*.22,0,true);
  }
  lock(t,74-310*near+781*swing,-115,.88+near*.71+.6*shut,turn,0,true);
  if(t<110){
    hull(1045-2204*near,-257,1.84+.67*near,-.09,t);
    jet(t,-149+289*near,-30-85*near,.37+.07*near,-.16,1,true);
  }else {
    const cut=ease(t,110,114.5),pull=ease(t,113.2,116.8);
    hull(948-874*cut+1020*swing,-292+113*cut,1.31,.34-.45*cut,t);
    jet(t,140-73*cut-823*pull,-115+65*cut-245*pull,.44+1.8*pull,-1.29*pull,1,true);
    if(t>=117)hull(-808+523*swing,-271,1.61,-.07,t);
  }
  back();
  speed(t,.41);deck(t,1,41-36*near);
}
function counter(t) {
  const drive=ease(t,124,131),pull=ease(t,131,133.4),brake=ease(t,131.8,134);
  const broken=ease(t,138,143.4);
  at(512,347,1,-.19*drive+.19*brake);
  vista(t,2,drive*96);
  upper(t,-316+158*broken,0,2);
  lock(t,-180+180*drive,-104,.91+.47*drive+broken*2.4,1+t*.145,broken,true);
  if(t<138){
    const u=ease(t,131.7,134.43),go=ease(t,134.43,136);
    foe(t,368-103*drive+143*u+321*go,-47-43*u-28*go,.22+.44*drive+.4*u,.06,true);
    if(t<134.9)jet(t,-252+397*drive+405*pull,-179+125*drive-464*pull,.64+.18*drive+.61*pull,-1.07*pull,1,true);
    if(t<135.1)foe(t,-344+264*drive-612*sin(PI*u)+86*u,-276+146*drive+13*u,.31+drive*.72+sin(PI*u)*2-.56*u,.39-.52*drive+.22*u);
    tracer(t,132.92,134.62,[327,-65],[0,-113]);
    if(t>134.5) {
      blast(t,134.61,0,-112,.78);
      for(let i=0;i<13;i++){
        at(cos(i)*140*go,-107+sin(i)*94*go,1,i+go*7);
        rect(-9,-4,22,9,ink);back();
      }
    }
  }
  if(t>=136) {
    const flow=ease(t,136,143);
    for(let i=-12;i<=12;i++){
      const v=Math.max(0,flow-.041*Math.abs(i));
      rect(i*43*flow-22,-501,47*v,1210*v,grad(-295,83,'#1d698e','#48b7cd','#eeffff9c'));
      line('#a8faff91',1+rand(i)*7,i*43*flow,-420,i*43*flow+9,-436+1125*v);
    }
    blast(t,137.84,0,-105,1.05);
    hull(311-246*broken,-366+950*broken,1.3,broken*1.4,t);
    foam(t,0,15,broken*5.1);
    if(t>=139.5){
      const r=ease(t,139.5,144);
      tooth(-123-161*r,116-420*r,1.14+.66*r,-.52+4.91*r);
    }
  }
  back();
  speed(t,.43-.29*brake);rain(t,broken);deck(t);
}
function home(t) {
  const storm=1-ease(t,144,147),strike=ease(t,148.15,149.83);
  const fail=ease(t,150.49,158),aim=pulse(t,149.36,150.04,151.42,152.07);
  const shake=sin(t*29)*pulse(t,150.39,150.51,150.67,150.99);
  const look=ease(t,155,158.2),leap=ease(t,160,162);
  const v=357-fail*176+52*look+leap*441;
  at(512+8*shake,v,1,.1+.03*shake-.18*fail);
  vista(t,1,48*fail,1.61);
  upper(t,-334+38*fail,0);
  const sx=-23-61*fail,sy=-122+53*fail;
  const bs=.97+fail*.51;
  bridge(sx+38*bs,23,bs);
  keeper(t,sx,sy,bs);
  if(t<149){
    for(const d of sides) {
      const u=ease(t,144,149);
      jet(t,sx+d*(47+591*u),sy-22*u,.09+u*1.32,-d*u*.65,d<0?2:4);
    }
  }
  if(t>153){
    const k=ease(t,153.2,158.6);
    const p=new Path2D();
    p.moveTo(-469,89);p.quadraticCurveTo(-119,94,174,-79);
    c.save();c.setLineDash([748*k+1,1000]);
    path(p,null,'#279ddd',11);path(p,null,'#eeffff',3);c.restore();
    jet(t,-469+646*k,89-168*k*k,.71-.54*k,-.5,1,true);
  }
  back();
  rain(t,.37+storm*.6);
  if(storm>0){
    fade(storm);
    rect(0,0,1024,576,grad(0,576,'#25779e','#c3fbfa'));back();
  }
  if(t<149.83) {
    const u=ease(t,144.5,148.5);
    tooth(228+339*u+224*strike,43+69*u+460*strike-925*strike*strike,
      1.8-.7*u+5.7*strike,1.25+5.2*u-strike*.83);
  }
  speed(t,.42+.3*fail);
  // The pilot looks into the left mirror, then at the stick and the horizon.
  const zoom=1+2.34*aim;
  deck(t,zoom,-leap*677+aim*662+shake*12,aim*919);
  if(aim>0) {
    fade(aim);blast(t,150.49,633,312,.32);back();
  }
}

function bailout(t) {
  const k=(t-162)/4;
  at(512,376,1,.04);
  vista(t,1);upper(t,-299,0);
  bridge(-15,-3,.63);
  keeper(t,-39,-99,.63);
  const x=-203+523*k,y=-90-520*k+428*k*k;
  line('#e2feff9c',3,-203,-90,x,y);
  // Small exposed ejection seat. The cabin arch has already gone.
  at(x,y,1.1-k*.74,k*.47);
  rect(-16,-32,22,47,ink);rect(-18,-30,3,32,gold);
  oval(0,-31,8,'#fff9d8');rect(-3,-32,12,4,ink);
  line('#d92f31',10,0,-22,3,-2,18,0,21,15);
  line(ice,3,-12,15,-18,47);glow(-12,18,18,gold);back();
  if(k<.78) {
    at(-192+k*842,-70+109*k+143*k*k,.97,.15+.85*k);
    path('M-129 -13L62 -17L119 2L56 16L-129 15Z','#b31532',ink,4);
    path('M-154 -7L-128 -12L95 0L-61 11L-120 8Z','#ef4a32');
    path('M22 0L-104 38L-82 12L-35 3Z','#9db6d4');
    for(let j=0;j<16;j++)oval(-130-j*15,-9-j*2,7+j,'#1c2849af');
    shine(-132,1,22,gold);back();
  }
  foam(t,396,9,ease(t,164.65,165.37)*1.89);back();
}

function rescue(t) {
  const fall=ease(t,166,172.6),dip=pulse(t,169,171.45,171.5,172.96);
  at(512,194+167*fall,1,-1.72*(1-fall));
  vista(t,1);bridge(-532,-11,.94);
  keeper(t,-284,-123,1.14);
  for(const d of sides) {
    const f=ease(t,166,169.4);
    jet(t,d*(70+735*f),-85+233*f,.35+1.05*f,d*.68,d===1?1:3);
  }
  palm(115-113*fall,74+21*fall-57*dip,.21+.96*fall,.28+.72*fall);back();
  for(const d of sides)glove(512+d*(401-177*dip),477+fall*92,.95,d*.51,false,d);
  rain(t,.36);
}

function flood(t) {
  const hit=ease(t,182,186),right=ease(t,191.4,195.4),lean=hit-right;
  const wide=ease(t,180.9,187),up=ease(t,201,207),sun=ease(t,204,211);
  const y=563-197*wide+202*up;
  const pan=pulse(t,173,176,177.5,181);
  at(512,y,1,.35*lean);
  vista(t,1,94*wide);
  if(t<211)upper(t,-335+221*hit-472*sun,0);
  const size=2.83-1.9*wide;
  const x=-113+204*pan;
  bridge(x+(38-23*lean)*size,0,size);
  if(hit>0) {
    fade(hit*(1-sun));
    for(let i=-31;i<=31;i++){
      const xx=i*26;
      const h=rand(i+163)*81;
      rect(xx,-151-h,27,186+h,grad(-167,0,'#587fa2','#3fbdca','#ebffff'));
      line(ice,2,xx+6,-h-41,xx+8,-11);
    }
    back();
  }
  keeper(t,x,-113*size,size,.18*lean);
  if(hit>0) {
    for(const d of sides) {
      const scale=d<0?hit:right;
      if(scale>0) {
        const impact=x+d*69;
        at(impact,-101,1,0,1);
        fade(scale*(1-sun));
        path(d<0?'M0 0Q-3 36 -125 147L-29 92Z':'M0 0Q3 36 125 147L29 92Z',
          grad(0,146,'#b1f5ff','#41a4be99','#0c779611'));
        for(let j=0;j<18;j++){
          const p=frac(t*1.4+j/18);
          const z=p*106;
          line('#c6fbffb2',2,d*p*p*93,z,d*(p+.07)**2*93,z+6);
        }
        wake(t,0,0,scale*1.18,d,84*right);
        foam(t,0,0,scale*.36);
        back();back();
        foam(t,impact+d*76,-8,scale*.63);
      }
    }
    // Both blades leave a sheltered V. Its apex must stay above the pennant.
    boat(t,x+4-13*lean,67,.82*hit);
    foam(t,x-212,8,1.08*hit);
  }
  back();
  rain(t,.14+.35*hit+.4*up-.87*sun);
  if(up>0)glow(716,170,up*217,'#ffdd8f');
  if(t>182) {
    const k=ease(t,182.4,185.5)*(1-ease(t,203,206));
    glove(932,821-268*k,1.06,-.55);
  }
}

function homeStretch(t) {
  at(512,357);
  vista(t,3,0,.19);
  bridge(-222,-1,.5);
  const k=ease(t,213,226);
  boat(t,52,12,.81-.36*k);
  for(let j=0;j<4;j++){
    const d=j<2?-1:1,inner=j===1||j===2;
    const x=52+d*(inner?143:294)*(1.6-k),y=-108-(inner?56:11)-k*94;
    line('#ffdfac97',3,x,y,52+d*(inner?336:702),-35);
    jet(t,x,y,.62-.48*k,.014*d,j+1);
  }
  back();
  if(t>=224){
    glove(511,384+414*(1-ease(t,224,228)),1.47,.055);
    feather(t);
  }
}

export function frame(ctx,time) {
  const t=min(time,233.0);
  paper(ctx);
  c.save();c.setTransform(c.canvas.width/1024,0,0,c.canvas.height/576,0,0);
  c.lineJoin='round';c.lineCap='round';
  rect(0,0,1024,576,ink);
  if(t<17)departure(t);
  else if(t<53)bayRun(t);
  else if(t<66)ambush(t);
  else if(t<78)skid(t);
  else if(t<92)under(t);
  else if(t<101)roll(t);
  else if(t<124)yard(t);
  else if(t<144)counter(t);
  else if(t<162)home(t);
  else if(t<166)bailout(t);
  else if(t<173)rescue(t);
  else if(t<213)flood(t);
  else homeStretch(t);
  const shade=c.createRadialGradient(512,285,281,512,285,618);
  shade.addColorStop(0,'#06143000');shade.addColorStop(1,'#02041e99');
  rect(0,0,1024,576,shade);
  c.restore();
}
