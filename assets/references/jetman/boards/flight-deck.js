import {tooth} from './bay.js';
import {c,grad,glow,shine,oval,path,rect,line,type,at,back,fade,sides,ice,gold,ink,PI,tau,sin,cos,rand,frac,mix,ease,pulse,clamp,max} from './ink.js';

const steel='#728da9', dark='#070e20', vermilion='#f63229';
const team=['#e73327','#186dfa','#ffb51e','#404164','#fef3de'];

export function jet(t,x,y,s,a,id,smoke=false) {
  at(x,y,s,a);
  const paint=team[id];
  for(const d of sides){
    at(0,0,d,0,1);
    path('M3 -12L19 -6L100 21L99 28L33 17L18 24L0 24Z',paint,ink,2);
    path('M20 9L99 24L99 28L32 18L14 24Z','#141a39b3');
    path('M29 -1L96 20L80 18L51 9L48 14L42 12Z','#fff6de');
    path('M10 5L27 -32L33 -32L24 12Z',paint,ink,2);
    line('#d7e7ff',2,23,-24,33,-28);
    oval(98,24,2,ice);
    if(smoke&&d===-1) {
      for(let j=28;j>0;j--){
        const u=frac(t*.71+j/29);
        oval(42-u*363,7+u*(132+rand(j)*73),4+u*22,'#30253684');
      }
      shine(42,8,18,'#ff702e');
    }
    back();
  }
  path('M-22 2L-11 -24L0 -31L11 -24L22 2L15 23L-15 23Z',paint,ink,2);
  oval(0,-14,10,grad(-25,0,ice,ink),14,ink,2);
  rect(-20,6,40,19,dark);
  for(const d of sides) {
    oval(d*10,16,10,dark,10,steel,2);
    shine(d*10,16,22,ice);
    oval(d*10,16,5,'#efffff');
  }
  back();
}
export function foe(t,x,y,s,a,fork=false) {
  at(x,y,s,a);
  for(const d of sides) {
    at(0,0,d,0,1);
    const p=fork?'M0 -21L45 -17L87 -52L135 -57L101 -9L122 22L70 11L40 14L5 36Z':
      'M0 -22L51 -11L148 -38L105 7L44 17L15 31L0 17Z';
    path(p,grad(-45,24,'#b99ad4','#563b70','#171128',dark),ink,3);
    line('#ffd7ef',2,4,-19,47,-10,112,-31);
    path('M13 10L82 -5L54 20L39 18L15 33Z',dark);
    for(let i=0;i<5;i++)line('#ff478f',2,37+i*9,7-i,44+i*9,7-i);
    if(fork)path('M66 -7L87 -42L128 -55L103 -19L120 20Z',dark);
    back();
  }
  path('M-32 -20L0 -42L33 -21L25 21L0 41L-26 24Z','#150e2c','#9a608d',3);
  for(const d of fork?sides:[0]) {
    oval(15*d,-2,fork?12:17,'#8d164f',17,'#ed5b95',3);
    shine(15*d,-2,39,'#ff2783');oval(15*d,-2,6,'#fffbc6',10);
  }
  back();
}
export function tracer(t,start,end,a,b) {
  if(t<start||t>end+.28)return;
  const p=clamp((t-start)/(end-start)),q=clamp((t-start-.28)/(end-start));
  const x=mix(a[0],b[0],p),y=mix(a[1],b[1],p);
  for(const [col,w] of [['#ff124643',29],['#ff3184',9],['#ffe5bf',3]])
    line(col,w,mix(a[0],b[0],q),mix(a[1],b[1],q),x,y);
  shine(x,y,48,'#ff287b');
}
export function blast(t,start,x,y,s=1){
  const k=(t-start)/2.5;
  if(k<0||k>=1)return;
  fade(1-ease(k,.45,1));at(x,y,s);
  glow(0,0,220+180*k,'#ff5f21');
  for(let j=0;j<66;j++) {
    const d=rand(j)*tau,r=(12+Math.sqrt(k)*410)*rand(j+131);
    at(cos(d)*r,sin(d)*r+140*k*k,1,d);
    if(j%3)rect(0,0,rand(j)*48+2,2+rand(j)*7,j%2?gold:ink);
    else oval(0,0,24*rand(j)*k+6,'#201d30c3');
    back();
  }
  for(let i=0;i<21;i++){
    const r=100*rand(i)*Math.sqrt(k);
    oval(r*cos(i*8),r*sin(i*8)-66*k,(1-k)*(16+rand(i+32)*56),i<10?'#ff4d15':i<16?gold:'#fff7d0');
  }
  glow(0,0,420,'#fff9cb',.025);back();back();
}

export function blade(x,y,scale,angle,scar=false,spread=1) {
  at(x,y,scale*spread,angle,scale);
  path('M-49 -50L33 -65L53 -42L43 34L-8 64L-52 31Z',grad(-64,61,ice,'#718eaa','#eefaff','#344867'),dark,6);
  path('M-40 -40L25 -54L42 -38L33 28L-7 51L-43 25Z',grad(-50,50,'#f6fcff','#94b2cd','#536481'),ink,2);
  path('M-40 -26L34 -43L39 -33L-41 -15Z','#db212a');
  path('M-41 -16L-9 -21L-7 48L-43 25Z','#050d2c4d');
  for(let i=0;i<3;i++){
    const v=i*13-3;
    line(ice,4,-23,v+4,21,v-2);
    line(dark,7,-23,v,21,v-6);
  }
  if(scar) {
    path('M-52 -32L-38 -25L-29 -37L-21 -18L-9 -19L1 -7L-25 6L-39 1L-53 6Z',dark,'#cc4928',3);
    line(gold,3,-49,-27,-39,-21,-32,-30,-24,-13,-12,-16,-4,-8,-29,2);
  }
  back();
}

function dial(x,y,value,col,label) {
  at(x,y);
  oval(0,0,49,steel,49,dark,6);
  oval(0,0,44,dark,44,ink,4);
  for(let i=-12;i<=12;i++){
    at(0,0,1,i*.201);
    rect(-1,-40,2,i%3?4:8,i>=10?vermilion:ice);
    back();
  }
  type(label,0,26,9,col);
  at(0,0,1,(value-.5)*4.55);
  path('M-3 8L0 -35L3 8Z',col);back();
  oval(0,0,5,steel);back();
}
export function opened(t,d) {
  // Always show a physical position, even after the airframe loses pressure.
  if(t<66)return pulse(t,4.3,5.3,6.6,7.94)+pulse(t,17.3,18.2,20.4,22);
  if(d===-1)return ease(t,66,66.55);
  return ease(t,72.5,73.5)-ease(t,117.4,118.6)+ease(t,131.7,132.45);
}

function panel(t) {
  at(512,499);
  path('M-265 122L-212 -65L-165 -91L163 -91L209 -65L265 122Z','#304762',dark,9);
  path('M-253 126L-201 -55L-162 -80L162 -80L201 -55L253 126Z',grad(-80,30,'#192840',dark),steel,2);
  rect(-65,-71,130,89,'#020a18');
  for(let i=0;i<5;i++){
    rect(-52+22*i,-63,16,9,t>2+i*.38?team[i]:'#30435a');
    if(t>2+i*.38)glow(-44+i*22,-59,12,team[i],.45);
  }
  const hit=t>=66,armed=t>2, released=t>=157.5;
  const label=!armed?'':t>=150.49?'PITCH  X':hit?'L   JAM':t<9?'TEST':'FIVE LINK';
  type(label,0,-32,13,hit?gold:ice);
  for(const d of sides){
    const lit=d<0&&hit?gold:ice;
    rect(23*d-8,-21,16,31,'#223753');
    for(let j=0;j<5;j++)if(!released&&j<opened(t,d)*5)rect(23*d-7,5-j*6,14,4,lit);
    type(d===-1?'L':'R',d*46,1,10,lit);
    for(let i=0;i<6;i++)rect(d*96+i*13-38,42,10,24,i===0?'#c23131':steel);
    for(let i=0;i<4;i++)oval(d*(i<2?166:73),i%2?42:-58,3,steel);
  }
  const energise=ease(t,2,3.8);
  const velocity=ease(t,13.5,17)*.67-.22*opened(t,1)+.32*ease(t,147,154);
  dial(-129,-7,energise*(.43+.34*sin(t*.4)),ice,'ALT');
  dial(129,-7,velocity+energise*.09,gold,'KTS');
  oval(0,62,39,dark,39,steel,4);
  for(let i=0;i<18;i++){
    at(0,62,1,i*tau/18);rect(-2,-35,4,6,i%4===0?gold:steel);back();
  }
  rect(-6,42,12,39,ink);back();
}

function mirror(t,d) {
  const open=opened(t,d),loss=ease(t,d===-1?154.2:155.5,d===-1?156:157.35);
  at(512+d*282,83,1,.21*d);
  rect(-79,-40,158,80,dark);rect(-76,-37,152,74,steel);
  const shape=path('M-71 -32H71V32H-71Z',grad(-32,32,'#275574',ice,'#426687',ink));
  c.clip(shape);
  path(d===-1?'M79 12L-61 27L-21 34L79 30Z':'M-79 12L61 27L21 34L-79 30Z','#bc2528');
  // Same red tail in both mirrors. The spar leaves in the reflection.
  if(t>149.7&&t<151.5){
    const q=ease(t,149.7,150.55);
    tooth(-d*42,-72+q*83,.48,d*(.64+q*.75));
  }
  const torn=ease(t,150.49,151.66);
  at(-d*(43+17*torn),18-torn*84,1,d*torn*1.5);
  path('M-19 3L-3 -44L5 -44L18 3Z','#d42b30',ink,2);
  line('#ffffff',4,-10,-21,9,-28);back();
  if(t>=150.49 && t<151.66)shine(-d*40,13,24*(1-torn),'#ff9733');
  if(t>=152 && t<=157.35) {
    const v=ease(t,152,154);
    jet(t,54*d*(1-v)+24*d*loss,38-41*v-42*loss,.55-.2*loss,.06*d,d===-1?2:4);
    line(gold,3,15*d,-20-57*loss,10*d,10-62*loss,0,13-62*loss);
  }
  if(loss<1)blade(0,21-open*19-loss*68,.39,-1.38*(1-open),t>=66&&d===-1,.32+open*.66);
  if(t>=66&&d<0&&loss<1)glow(-10,-5-68*loss,18,'#ff6725');
  line('#ffffff55',6,-64,30,-40,-32);back();
}

export function deck(t,zoom=1,head=0,dx=0) {
  const lift=ease(t,159.1,160.7);
  at(512+dx,288+head,zoom);c.translate(-512,-288);
  if(lift<1) {
    at(0,-lift*780);
    const rail='M-54 458C4 90 195 16 512 20C829 16 1020 90 1078 458';
    path(rail,null,dark,25);path(rail,null,steel,3);
    path('M150 156Q512 -34 874 156Q512 -55 150 156','#f4ffff38');
    for(const d of sides){
      line(dark,11,512+d*280,82,512+d*273,48);
      mirror(t,d);
      at(512,0,d,0,1);
      path('M580 209L458 314L425 472L348 550L560 582Z',ink);
      line(steel,7,513,280,467,333,436,489);
      for(let i=0;i<7;i++)line(i%2?gold:dark,12,452+i*4,497-i*20,499+i*4,478-i*20);
      back();
    }
    if(t>=66){
      const p='M51 242L93 250L108 242L138 257L151 230L177 226L254 146M138 257L189 244L223 277L272 275L341 306M138 257L99 303L96 328L55 351M138 257L140 295L157 307L185 399M138 257L110 203L113 190L86 144M166 247L213 228L232 236M211 265L228 256L256 266M106 287L70 290L65 307M152 309L125 316L115 362';
      path(p,null,'#000b2599',5);path(p,null,'#e9ffffcc',1.8);
      oval(136,257,12,'#d1ffff66',9,'#ffffff',2);
    }
    back();
  }
  path('M365 436L485 379L539 379L659 436Z','#b21927',dark,5);
  for(const d of sides) {
    at(512,0,d,0,1);
    path('M510 456L330 473L229 498L190 625L539 625Z','#15253c',dark,8);
    line(steel,4,248,508,366,483,525,480);
    for(let i=0;i<6;i++)rect(291+i*25,503,13,31,i===5?vermilion:steel);
    back();
  }
  // The footwell continues below the gauges, including on the downward look.
  rect(-680,573,1360,440,dark);
  for(const d of sides) {
    at(512,601,d,0,1);
    path('M193 -71L505 -104L635 128L267 206Z',ink,steel,4);
    for(let j=0;j<7;j++)rect(249+j*26,-27,16,34,j===5?gold:steel);
    rect(85,25,109,22,steel);rect(90,28,101,16,dark);
    line(steel,12,14,140,14,64,0,48);
    back();
  }
  panel(t);
  if(t<162){
    const u=ease(t,0,1.8),a=ease(t,1.8,2.8);
    at(632-u*120,435+u*126,.96,a*1.57);
    rect(-7,-23,14,28,gold);
    path('M-66 -92L0 -78L66 -92L53 -47L0 -18L-53 -47Z','#da1b2d','#ffde82',4);
    path('M-53 -81L0 -60L53 -81L0 -33Z','#fff2db');
    path('M-22 -56L0 -68L22 -56L0 -35Z',vermilion);back();
    if(t<4) glove(681-u*119+ease(t,2.65,4)*284,461+u*121+ease(t,2.65,4)*265,.78,-.39+a*.21,true);
  }
  if((t>70&&t<79)||(t>116&&t<121)||(t>130&&t<135)) {
    const pull=pulse(t,70,72,76,79)+pulse(t,116,117.6,119,121)+pulse(t,130,131.4,133,135);
    line(dark,18,795,591,802,436+54*opened(t,1));
    rect(773,422+54*opened(t,1),58,24,gold);
    glove(940-118*pull,713-245*pull+54*opened(t,1),.65,-.19,true);
  }
  if(t>149&&t<155){
    const force=ease(t,151.97,152.64),down=ease(t,153.41,154.3);
    at(511,415+force*55+198*down,1+force*.45);
    rect(-14,0,28,142,dark);rect(-40,-19,80,54,ink);
    rect(-30,-14,26,17,vermilion);rect(10,-14,24,8,steel);
    glove(47,21,.78,-.3,true);back();
  }
  if(t>153&&t<156.4){
    const p=pulse(t,153,154,155.6,156.4);
    rect(293,428,98,49,dark);rect(298,433,88,38,t>154.1?gold:steel);
    type('RELEASE',342,456,16,dark);
    glove(156+145*p,645-133*p,.68,.43,true,-1);
  }
  if(t>157.35 && t<160){
    const rise=ease(t,157.35,158.95),pull=ease(t,159,159.9);
    at(512,685-rise*175+pull*107);
    const p='M-87 120V0Q-87 -36 -54 -36H54Q87 -36 87 0V120';
    path(p,null,dark,24);path(p,null,gold,17);
    for(let i=-3;i<=3;i++)line(dark,9,i*16-4,-45,i*16+4,-27);
    for(const d of sides)glove(d*103,36,.66,d*.3,true,d);
    back();
  }
  back();
}

export function glove(x,y,s,a,grip=false,d=1) {
  at(x,y,s*d,a,s);
  path('M-56 19L45 14L96 265L-49 265Z',grad(0,230,'#6b101f',vermilion,'#95162d'),dark,5);
  line('#ff8471',7,-38,103,-22,260);
  for(let i=0;i<4;i++){
    at(i*32-53,-36,1,(i-1.75)*.124);
    const l=grip?38:92+[1,17,5,-19][i];
    for(const [w,col] of [[35,dark],[29,steel],[23,'#e2ded1']]){
      line(col,w,0,6,-2,-l*.53,4,-l);
      oval(4,-l,w*.5,col);
    }
    for(const f of [.24,.61])line(ink,6,-13,-l*f,12,-l*f+3);
    back();
  }
  path('M-63 -53L-42 -68L53 -56L62 -21L45 45L-39 48L-69 0Z',grad(-59,38,'#7084a2','#24304b','#10172d'),dark,5);
  path('M-54 -43L4 -54L48 -33L31 19L-21 22Z','#404e69',steel,3);
  for(let i=0;i<4;i++)line(ink,4,-46+i*19,-37,-22+i*17,6);
  path('M-42 37Q-101 0 -103 -58Q-92 -83 -75 -66L-63 -34L-27 -13Z','#a8b2bc',dark,5);
  line(ink,6,-94,-38,-73,-43);
  rect(-60,40,113,47,ink);rect(-58,46,110,13,steel);rect(-57,73,109,10,'#e1ddcf');
  path('M-24 52H22V73L0 82L-24 73Z',dark,steel,3);line(gold,5,-13,63,0,69,13,63);
  back();
}
