import {c,grad,glow,shine,oval,path,rect,line,at,back,sides,ice,gold,ink,PI,sin,cos,ease,rand,clamp} from './ink.js';
import {blade,jet} from './flight-deck.js';

const deep='#080f26', steel='#8197b4';
function collar(x,y,r){
  for(const [k,p] of [[1,deep],[.92,steel],[.79,ink],[.61,gold],[.52,deep],[.34,steel]])oval(x,y,r*k,p);
  for(let i=0;i<8;i++)oval(x+r*.84*cos(i*PI/4),y+r*.84*sin(i*PI/4),1.6,'#fff6c9');
}
function bone(x,y,X,Y,r){
  const n=Math.hypot(x-X,y-Y);
  at(x,y,1,Math.atan2(y-Y,x-X)+PI/2);
  rect(-r,0,2*r,n,deep);
  for(const d of sides){
    rect(d*r*.6-4,0,10,n,grad(0,n,'#507092','#edf8fc','#526289'));
    rect(d*r*.6+3,0,3,n,'#96aec4');
    line(ink,5,-r,n*.72,r,n*.72);
  }
  rect(-r-3,n*.2,r*2+6,n*.26,'#435474');
  rect(-r-3,n*.2,r*2+6,4,ice);back();
  collar(X,Y,r*1.23);
}

// Draw the same plate twice, first in the canopy mirror and then on its bearing.
// Screen left is the scarred blade. The small jet clears the bearing before it opens.
function socket(t,d) {
  const contact=d<0?177.4:181.6;
  const fold=ease(t,d<0?183:191,d<0?185:193.5);
  const dock=ease(t,contact-4.4,contact);
  const clear=ease(t,contact,contact+1.9);
  at(49*d,4,.68);
  path('M-49 -50L33 -65L53 -42L43 34L-8 64L-52 31Z',deep,gold,5);
  collar(0,-12,24);
  for(let i=0;i<3;i++)rect(-23,16+i*7,45,3,gold);
  if(t>=contact-4.4) {
    const dx=468*(1-dock)*d,dy=-113*(1-dock)+35*sin(PI*dock);
    if(clear<1) {
      jet(t,dx+d*clear*393,dy-75-clear*168,.56-.25*clear,-.3*d*clear,d<0?2:4);
      line(gold,4,dx,dy-62-233*clear,dx,dy-45-228*clear,dx+21,dy-45-228*clear);
    }
    blade(dx+d*26*fold,dy,1,-d*(.14*(1-dock)+.72*fold),d<0);
    if(t>contact&&t<contact+.6)shine(0,-45,70*(1-clear/.24),gold);
  }
  back();
}
export function keeper(t,x,y,s,tilt=0) {
  at(x,y,s,tilt);
  for(const d of sides) {
    const knee=64*d,ankle=d*97;
    bone(39*d,2,knee,106,26);bone(knee,106,ankle,224,21);
    collar(knee,106,31);
    at(ankle,224,d,0,1);
    path('M-26 -14L22 -16L53 7L56 23H-40Z','#475475',ink,6);
    rect(-34,8,79,7,deep);rect(23,7,21,5,gold);back();
    bone(22*d,-12,41*d,-125,13);
  }
  // A submerged foundation anchors the station.
  for(const d of sides) {
    at(96*d,238);
    path('M-75 20L-54 -3H51L72 20Z',ink);
    for(let i=-4;i<=4;i++)rect(i*12,4,7,7,gold);
    line(ice,3,-113,21,69,21,122,16);back();
  }
  // Reach to the bridge on one side. The other hand is the launch deck.
  const grip=ease(t,26,37);
  const reach=grip*(1-ease(t,203,210));
  const handY=-125+159*(1-reach);
  bone(-72,-155,-147,-67,19);bone(-147,-67,-232,handY,16);
  bone(70,-155,150,-39,18);bone(150,-39,177,8,20);
  for(let i=0;i<4;i++){
    rect(-258,handY-28+i*13,38,12,steel);rect(-246,handY-28+i*13,5,12,deep);
  }
  const riding=t<17 || t>=166;
  if(riding) {
    // The eye is on this hand. The forearm widens toward us and exits the gate.
    if(t>=173){
      const arm=path('M154 19L189 -9L679 202L544 389Z',grad(0,225,ink,'#556985',deep),deep,7);
      c.save();c.clip(arm);
      path('M176 7L186 -2L678 211L660 248Z',steel);
      path('M173 27L206 43L575 304L555 361Z',deep);
      for(let i=0;i<5;i++){
        const x=228+i*i*19;
        line(deep,6+i*3,x,9+(x-209)*.42,x-25-i*13,60+(x-209)*.96);
        line(steel,2+i,x+6,11+(x-209)*.42,x-18-i*13,61+(x-209)*.96);
      }
      c.restore();
    }else bone(177,8,259,260,25);
  }else{
  const offer=ease(t,144.2,149.43);
  at(177,8,1+offer*1.17,-.21*offer);c.translate(-177,-8);
  for(let i=0;i<5;i++) {
    const yy=-21+cos(i*1.5)*6-offer*13;
    line(deep,16,152+i*13,7,152+i*13+(i-2)*5*offer,yy);
    line(steel,10,152+i*13,6,152+i*13+(i-2)*5*offer,yy);
  }
  rect(145,-9,66,23,ink);rect(145,-8,60,5,gold);back();
  }
  rect(-13,-232,26,234,deep);
  for(let i=0;i<21;i++)rect(-16,-229+i*11,32,6,grad(-230,-10,steel,'#4c6281'));
  rect(-79,-171,158,25,steel);
  oval(0,-203,12,deep,15,gold,2);shine(0,-203,20,ice);
  for(const d of sides) {
    at(0,0,d,0,1);
    for(let i=0;i<5;i++)line(steel,5,11,-36-i*8,40,-48-i*8);
    path('M44 -176L82 -182L101 -155L92 -118L53 -120L41 -138Z',grad(-180,-116,'#ff8450','#cc202b','#550f31'),deep,5);
    line('#ffbf86',4,45,-174,80,-179,96,-158);
    rect(61,-153,24,11,ink);
    for(let i=0;i<3;i++)rect(61+i*8,-139,6,3,gold);
    collar(60,-116,14);
    path('M0 -166L33 -166L49 -140L29 -87L0 -74Z',grad(-168,-72,d<0?'#479bfc':'#3054c4','#182e80','#0e1d48'),deep,4);
    line(steel,6,0,-129,39,-145);
    line(ice,3,0,-134,39,-150);
    line(steel,5,0,-79,27,-89);
    back();
  }
  rect(-60,-17,120,34,deep);rect(-63,-24,126,8,steel);
  for(const d of sides)socket(t,d);
  path('M-17 -20H17L10 12L0 16L-10 12Z',steel,ink,3);
  line(ice,4,-10,-10,10,-10);
  back();
}

export function palm(x,y,s,curl) {
  at(x,y,s);
  path('M-260 200L-203 -22L165 -16L268 215Z',grad(0,176,ink,'#5c7590','#17203c'),deep,6);
  path('M-220 175L-150 -2L121 -5L227 175Z','#1a2d48',steel,6);
  for(let i=0;i<5;i++){
    const a=i===0?1.09:(2.5-i)*.12;
    at(i*91-196,23+(i===0?93:0),i===0?1.23:1,a*curl,1);
    const h=(i===0?132:212-23*(i-2)**2)*(.32+.68*curl);
    for(let j=0;j<3;j++){
      const k=h/3;
      at(0,-j*k,1-j*.092);
      rect(-42,-k,84,k+9,deep);rect(-37,-k+5,74,k-2,grad(-k,0,ice,'#99aec0','#556b87'));
      rect(-32,-k+6,9,k-6,'#ffe7c7');
      rect(0,-k+5,29,k-5,'#1a3253a8');
      rect(-28,-k+7,51,5,'#fffbdc');rect(-26,-k+14,42,6,ink);
      rect(-31,-9,61,5,gold);
      back();
    }
    collar(0,0,25);back();
  }
  line('#fff9d5',4,-127,21,-200,199);line('#fff9d5',4,111,21,183,195);
  for(let i=0;i<9;i++)rect(-6,38+i*20,12,9,gold);
  back();
}

export function feather(t) {
  const u=ease(t,224,233),z=1-u;
  const x=502+195*z*sin(t*1.9),y=349-477*z;
  const angle=.66+z*2.3*cos(t*1.74);
  function vane(shadow) {
    at(shadow?503+z*143*sin(t*1.9):x,shadow?352+z*98:y,1.2,angle);
    const p='M0 51Q-36 5 -6 -64L-4 -49L-2 -71Q1 -85 14 -99Q34 -60 24 -26L11 -12L23 -18Q22 18 0 51';
    path(p,shadow?'#080a1c8c':grad(-96,42,'#ff7b4a','#ed1326','#881736'));
    if(!shadow){
      for(let i=0;i<26;i++){
        const h=i*4.4-68,w=Math.sqrt(1-((i-13)/16)**2);
        line(i%4?'#8c143777':'#ffb366',1,-14*w+4,h-12*w,6-h*.083,h,5+17*w,h-14*w);
      }
      path('M-3 73Q-1 -2 13 -96',null,'#ffe3a7',2.4);
      glow(2,-44,39,'#ff742d',.35);
    }
    back();
  }
  if(z<.3){c.save();c.globalAlpha*=clamp(1-z/.3);vane(true);c.restore();}
  vane(false);
}
