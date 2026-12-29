import {c,grad,glow,shine,oval,path,rect,line,at,back,fade,sides,ice,gold,ink,PI,tau,sin,cos,rand,frac,mix,max,abs} from './ink.js';

// Sky, cut paper ridges, harbour lights, sea, flecks, sun.
const colours=[
  ['#153565','#377b9e','#ffcc8a','#fff2ba','#405479','#352f52','#14657f','#092747','#ffac59'],
  ['#081739','#285990','#5ac5d7','#bbf5ec','#234371','#112548','#168595','#0b2046','#99f9ff'],
  ['#160e37','#483475','#db586e','#ffb466','#753555','#341e45','#863a66','#29173f','#ff9564'],
  ['#182d5a','#875478','#fb8967','#ffdb86','#663959','#372242','#993f5b','#311936','#ffd472']
];

function coast(t,p,parallax) {
  for(let band=0;band<2;band++) {
    at(parallax*(band?.65:.2),0);
    const ridge=new Path2D();
    ridge.moveTo(-1750,2);
    for(let i=-100;i<101;i++) {
      const x=i*17, h=(1.15+cos(i*.23+band*4)+.47*sin(i*.37))*42+rand(3*i)*26;
      ridge.lineTo(x,-h*(band?.53:1)-10);
    }
    ridge.lineTo(1750,2);
    path(ridge,p[4],band?'#ffffff41':p[3],1.2);
    if(!band) fade(.52);
    for(let i=-62;i<65;i++) {
      const x=27*i, n=rand(i+band), h=9+75*n*n, w=15+rand(2*i)*23;
      rect(x,-h,w,h,band?p[5]:p[4]);rect(x,-h,w,2,p[3]+'94');
      rect(x,-h,4,h,'#87c5ed30');
      if(n>.8) {
        rect(x+6,-h-6,11,6,p[5]);line(p[5],1,x+12,-h-6,x+12,-h-22);
        oval(x+12,-h-22,1.6,'#ff8057');
      }
      if(n>.44)for(let j=0;j<5;j++)rect(x+6+4*(j%3),-h*(.19+.74*rand(i*7+j)),w*.28,1.6,p[3]+'ab');
    }
    if(!band)back();
    back();
  }
}
export function water(t,pal,px=0,flow=1) {
  const p=colours[pal];
  rect(-1300,-1,2600,1170,grad(0,140, p[3],p[6],p[7]));
  for(let i=0;i<520;i++) {
    const f=frac(rand(i)+t*(.028+rand(i*7)*.1)*flow), y=1+f*f*f*840;
    const x=frac(rand(i+2230)+px*(1+y*.001)*.00072)*2110-1055;
    const k=rand(i-111),w=(1+y*.19)*(.6+4*k);
    line(i%3===0?p[7]+'a9':p[i%2===0?3:8]+'6c',1+y*.007,x-w*.5,y,x,y-f*2,x+w*.6,y);
    if(i%6===0){
      const r=rand(i+37);
      const v=202+px*.13+(r-.5)*(110+y*.63);
      rect(v-w*.2,y,w*.68,1+f*2,p[3]+'bd');
    }
  }
}
// Origin on horizon. Artwork extends outside the gate for banking shots.
export function vista(t,pal,px=0,flow=1) {
  const p=colours[pal],sx=202+px*.13;
  rect(-1480,-1350,2960,1355,grad(-555,1,...p.slice(0,4)));
  glow(sx,-117,225,p[8]);oval(sx,-117,39,'#fffeed');
  for(let i=0;i<94;i++){
    const x=frac(rand(i*4)+t*.0015+px*.00009)*2300-1150;
    const y=-84-rand(i-214)*630, w=60+rand(i+75)*335;
    at(x,y,w/340,0,.24+rand(i)*.88);
    path('M-180 0L-129 -3L-70 -8L-59 -14L-35 -13L-19 -23L-12 -37L18 -31L60 -11L90 -10L102 -6L199 -5L63 1L9 0L-26 3Z',i%3===0?p[0]+'5e':p[3]+'37');
    line(p[3]+'89',1,-178,1,10,0,66,2);back();
  }
  coast(t,p,px);water(t,pal,px,flow);
}
export function upper(t,y,dx,pal=1) {
  at(dx,y,1,PI);
  water(t,pal,0,.7);
  line(ice,2,-1340,0,1340,0);
  glow(0,0,560,'#7eeaff',.045);
  for(let i=0;i<29;i++) {
    const x=(i-14)*65+rand(i)*30,h=rand(i+234)*98;
    line('#9ff6ff51',i%5===0?5:1,x,0,x,-h);
  }
  back();
}
export function boat(t,x,y,s) {
  at(x,y,s,.032*sin(t*3));
  for(const d of sides){
    at(d*38,0,d,0,1);
    for(let i=0;i<48;i++){
      const k=frac(rand(i)+.9*t);
      line(i%2?ice:'#feffff7a',rand(i)*4+1, (363+44*rand(i+431))*k,k*112+rand(i)*6,k*310,k*98);
    }
    back();
  }
  path('M-47 -21L-32 -1L32 1L62 -25Z','#ffc529',ink,3);
  path('M-40 -11L-32 -1L32 1L46 -11Z','#b75124');
  path('M-27 -22L-23 -47L21 -47L27 -22Z','#fff8df',ink,3);
  rect(-30,-51,54,6,'#c13633');rect(-19,-43,34,12,ink);rect(-2,-44,3,14,'#ffe4ac');
  line(ink,3,-12,-50,-12,-83);
  path('M-12 -82L-52 -73L-12 -68Z','#ff3434');
  line(ice,4,-59,-1,15,1,47,-5,60,-1);back();
}
export function hull(x,y,s,a,t,invert=true) {
  at(x,y,s,a,invert?-s:s);
  path('M-190 -48L208 -64L171 -10L68 13L-136 20L-180 2Z','#17203b','#080e25',4);
  path('M-190 -24L191 -35L176 -14L83 7L-133 13L-180 2Z','#bd4137');
  path('M-173 -12L184 -26L115 6L-146 19Z','#681f36');
  path('M169 -64L208 -64L177 -15L131 -2Z','#f98d4d');
  rect(-179,-109,64,60,'#eee1c6');rect(-190,-106,77,14,ink);
  rect(-158,-135,17,24,ink);rect(-158,-135,17,6,gold);
  for(let j=-2;j<4;j++)for(let k=0;k<(j===3?1:2);k++) {
    at(j*47,-77-k*23);
    rect(0,0,45,22,['#d65a37','#285577','#d29240','#496884'][(j+2+k)%4]);
    line('#ffe6b2',1,0,21,0,1,43,1);
    for(let i=1;i<9;i++)rect(i*5,3,1,18,'#00051e6e');back();
  }
  for(let i=0;i<29;i++)rect(i*12-175,-43,4,3,'#fff391');
  line(ink,5,-128,3,-180,16);
  at(-176,15,1,3*t);
  for(let i=0;i<4;i++){c.rotate(PI/2);oval(0,13,5,gold,15);}
  oval(0,0,6,ink);back();back();
}
export function bridge(x,y,s) {
  at(x,y,s);
  for(const d of sides) {
    at(0,0,d,0,1);
    const cable='M0 -141Q158 -147 271 -357Q348 -176 836 -117';
    path(cable,null,'#432638',8);path(cable,null,'#ffb06e',2.2);
    for(let i=0;i<32;i++) {
      const xx=i*24;
      const yy=xx<270?141+216*(xx/270)**2:120+236*Math.exp((270-xx)/181);
      line('#913b3d',2,xx,-yy,xx,-86);
    }
    path('M220 12L242 -369L299 -369L325 12Z','#6f2535',ink,3);
    path('M220 12L242 -369L256 -374L244 12Z','#ff7d4a');
    path('M257 -350L286 -350L302 10L244 10Z','#bd4134');
    for(let i=0;i<10;i++){
      const yy=-335+i*35;
      line('#692d39',5,254,yy,288,yy+32,289,yy);
      line('#ff9962',2,254,yy,288,yy+32);
    }
    rect(233,-357,75,15,'#953033');shine(272,-372,16,'#ff6429');
    back();
  }
  rect(-1160,-99,2320,34,ink);rect(-1160,-101,2320,7,'#e76a43');
  for(let i=-28;i<29;i++){
    line('#8f3944',5,i*42,-92,i*42+21,-69,i*42+42,-92);
    rect(i*42,-109,4,6,'#ffdf93');
  }
  back();
}
// The striped tooth is identifiable on the wheel, in the air and in the mirror.
export function tooth(x,y,s,a) {
  at(x,y,s,a);
  path('M-85 -13L75 -13L93 -1L80 14L-85 14Z','#7c2d42',ink,3);
  rect(-84,-9,156,7,'#ef563b');
  line('#ffdc86',2,-84,-12,76,-12);
  for(let j=-2;j<=2;j++)line(ink,5,j*31,-11,j*31+5,14);
  for(let j=0;j<3;j++)line('#ffdc54',6,j*13-17,9,j*13-10,-10);
  oval(-75,1,5,ink);oval(76,1,5,ink);back();
}
// One bearing holds the upper sea. Two broken arcs continue on separate trajectories.
export function lock(t,x,y,s,angle,broken=0,cargo=false) {
  at(x,y,s);
  for(const d of sides){
    at(d*173*broken,183*broken,1,angle+d*broken*.65+(d===1?0:PI));
    for(const [r,col,w] of [[222,ink,51],[241,'#b74b52',10],[225,'#33507a',14],[203,'#85d5e5',5],[191,ice,2]]){
      const p=new Path2D();p.arc(0,0,r,-PI*.496,PI*.496);path(p,null,col,w);
    }
    for(let i=0;i<12;i++){
      at(0,0,1,(i-5.5)*PI/12);
      if(i%4===1){
        path('M19 -12L203 -24L213 24L16 10Z','#1b223f',ink,4);
        line('#be7375',4,55,-7,207,-20);
        for(let j=0;j<7;j++)rect(59+21*j,-9,6,17,'#42658a');
      }
      rect(209,-22,48,44,ink);
      rect(218,-21,35,21,'#606683');
      rect(221,-16,24,5,'#ffb057');rect(202,-14,6,24,ice);
      if(i===4 && d===-1 && t<139.5)tooth(226,0,.83,PI/2);
      if(cargo && i%4===1)hull(253,0,.4,PI*.5,t,false);
      back();
    }
    path('M0 -56A56 56 0 0 1 0 56Z',ink,'#d4876b',7);
    path('M0 -38A38 38 0 0 1 0 38Z','#4d2f53','#f4ac7f',4);
    glow(0,0,38,'#ff6651');back();
  }
  back();
}
