// INET's sprites are drawn on integer grids. Both the box art and the
// live desktop use the same Glitch, courier and shortcut artwork.
const ink='#0b0927',white='#fffeee',aqua='#49ffe8',pink='#ff297e',yellow='#ffcd3d';
export const sin=Math.sin,cos=Math.cos;
export function block(g,x,y,w,h,col){
  g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);
}
export function stamp(w,h,draw){
  const s=document.createElement('canvas');s.width=w;s.height=h;
  const c=s.getContext('2d');
  c.imageSmoothingEnabled=false;draw(c);return s;
}
export function blit(g,s,x,y,k=1){
  const w=Math.round(s.width*k),h=Math.round(s.height*k);
  g.drawImage(s,Math.round(x-w/2),Math.round(y-h/2),w,h);
}
export function line(g,x,y,X,Y,color,width=1){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
  for(let j=0;j<=n;j++)block(g,x+(X-x)*j/n,y+(Y-y)*j/n,width,width,color);
}
export function ramp(g,y,h,...colors){
  const f=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
}
function mirrored(g,draw){
  for(const sign of [1,-1]){g.save();g.scale(sign,1);draw(sign);g.restore();}
}

// Cracked monitor, glass jaw, two independently suspended grabbers.
function head(angry){
  return stamp(64,58,g=>{
    g.translate(32,0);
    const r=(...args)=>block(g,...args);
    mirrored(g,s=>{
      const edge=s===1?'#8654ff':'#5afcff';
      // Antenna and broken fins
      r(17,3,13,4,ink);r(26,1,5,3,ink);r(15,6,15,14,ink);r(24,19,8,4,ink);
      r(19,6,8,7,'#5841ac');r(22,5,6,6,'#9467ec');r(25,4,3,4,edge);
      r(27,21,4,16,ink);r(28,24,2,6,edge);
      for(let i=0;i<4;i++)r(25,28+i*3,5,2,i%2?'#6238ac':'#272058');
      r(0,4,15,7,ink);r(0,6,19,38,ink);r(0,8,25,32,ink);
      r(0,11,27,28,ink);r(0,14,29,17,ink);
      r(0,39,21,6,ink);r(0,42,17,8,ink);r(0,47,13,8,ink);
      r(0,6,14,5,'#7459d5');r(2,7,10,1,'#cecafa');
      r(0,9,22,32,'#39216e');r(0,11,24,29,'#834ce1');r(0,13,26,24,'#6147c0');
      r(0,15,27,17,'#473289');
      r(0,10,21,4,'#ae8fff');r(0,10,20,1,'#eceffe');
      r(17,11,6,3,'#9a70eb');r(21,12,3,2,edge);r(24,14,2,5,edge);
      r(25,16,2,10,edge);r(24,26,2,7,'#e537ae');
      r(0,13,21,24,ink);r(0,15,23,20,ink);r(0,18,24,14,ink);
      r(0,15,20,20,'#261547');r(0,17,22,15,'#190d38');
      r(0,18,17,15,'#150f2e');
      for(let j=17;j<34;j+=3)r(0,j,21,1,'#331645');
      r(5,15,13,1,'#6956ae');r(20,16,1,3,'#7357af');
      // Sloping neon eyes. The colour inverts while a volley charges.
      for(let i=0;i<16;i++){
        const y=25-Math.floor(i*.48),h=Math.min(31-y,4+Math.floor(i*.5));
        r(3+i,y-1,1,h+3,'#690e64');
        r(3+i,y,1,h,angry?'#ff522a':pink);
        r(3+i,y+1,1,h-2,angry?yellow:'#ff78bf');
        r(3+i,y+1,1,Math.max(1,h-4),white);
      }
      r(8,23,4,6,angry?white:'#d41464');r(9,24,2,4,ink);r(8,23,2,2,white);
      r(0,34,3,3,'#ec2080');r(0,32,1,3,'#ffb6eb');
      r(17,35,6,3,'#bc6eef');r(21,33,4,3,'#df399e');
      r(16,37,5,3,'#8c46bc');r(18,37,3,1,'#ff90ca');
      r(14,39,5,4,'#5951bd');r(11,41,5,6,'#382776');
      r(12,42,2,3,'#af78d9');r(8,47,4,4,'#643a96');
      r(0,48,10,5,'#503c96');r(0,51,8,2,'#20184e');
      r(0,48,7,2,'#beb5ff');r(8,48,2,2,edge);
      for(let i=0;i<3;i++){
        r(1+i*4,39-i,3,angry?3:5,'#fce6ff');
        r(1+i*4,44-i,3,2,'#df489f');
      }
      r(3,11,1,2,'#482568');r(17,32,3,1,'#7738a4');
    });
    r(-4,9,8,2,ink);r(-3,10,6,1,'#f56faf');
    r(-22,11,6,1,white);r(-25,15,1,5,white);
    r(-8,10,2,3,ink);r(-10,12,3,2,ink);r(-9,14,2,3,'#7654b3');
    r(-12,16,3,1,'#7654b3');
  });
}
const skull=[head(false),head(true)];
const claw=stamp(24,27,g=>{
  const r=(...args)=>block(g,...args);
  r(4,0,15,5,ink);r(2,3,19,9,ink);r(1,6,22,7,ink);
  r(4,4,15,6,'#7a59d5');r(7,2,10,3,'#b09bea');r(6,5,3,3,'#eee7ff');
  for(let j=0;j<3;j++){
    const x=1+j*7,y=j===1?9:7;
    r(x,y,8,8,ink);r(x+1,y+6,6,7,ink);r(x+3,y+12,3,4,ink);
    r(x+1,y+1,6,5,'#a39bfe');r(x+2,y+6,4,6,'#8036b5');
    r(x+2,y+2,2,4,'#fff');r(x+3,y+6,2,5,'#ff59b1');r(x+4,y+11,1,4,'#fd236a');
  }
});
export function glitch(g,x,y,k,t,hot=false){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(k,k);
  mirrored(g,s=>{
    const a=t*2.5+s*1.8;
    const end=35+sin(a)*4,h=16+5*cos(a);
    for(let j=0;j<=18;j++){
      const u=j/18;
      const X=22+(end-22)*u+sin(u*Math.PI)*13;
      const Y=6+(h-6)*u-15*sin(u*Math.PI);
      block(g,X-3,Y-3,7,7,ink);block(g,X-2,Y-2,5,5,'#50318b');
      block(g,X-1,Y-2,3,1,j%3?'#988bd7':aqua);
    }
    blit(g,claw,end,h);
  });
  blit(g,skull[+hot],0,0);
  for(let i=0;i<15;i++){
    const a=(Math.floor(t*12)+i*29)%23;
    block(g,(i%2?1:-1)*(25+a*.91)-3,(i*23+a)%49-27,1+i%6,1,i%3?pink:aqua);
  }
  g.restore();
}

const palette={k:ink,w:white,r:'#f42944',y:'#ffbe24',c:aqua,b:'#1546ae',v:'#5564bc',d:'#5d122c',p:pink,h:'#97aeff',o:'#ec5c22'};
function sprite(rows){
  return stamp(rows[0].length,rows.length,g=>rows.forEach((row,y)=>{
    for(const [x,i] of [...row].entries())if(palette[i])block(g,x,y,1,1,palette[i]);
  }));
}
const courier=sprite([
'.....kk..........',
'.....kyk.........',
'......kk.kkkk....',
'....kkkkkkrrkk...',
'...kwwrrrrryyrk..',
'..kwwrrrrrrrrrrk.',
'..kwrrrrkkkkkkkk.',
'..krrrrkcccccccwk',
'..kroookcckcckcwk',
'..kdroookhhhhhkk.',
'...kddrrkkwwkkk..',
'....kkkkyyyyk....',
'.kkk..kbbwbbkk...',
'kwhhkkbkwyywwhk..',
'kwwhkkvkwwkkhwk..',
'.kkk.krkkbk.kk...',
'....kkk..kkk.....'
]);
export function avatar(g,x,y,k,t,dir,moving){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(k*dir,k);
  const run=moving?Math.round(2*sin(t*25)):0;
  for(let j=0;j<2;j++){
    const dx=(j?1:-1)*(3+run),dy=j?7:8;
    block(g,dx-3,dy-2,6,5,ink);block(g,dx-2,dy-1,4,3,'#6295ec');
    block(g,dx-2,dy,4,1,white);
  }
  for(let j=0;j<12;j++){
    const dy=sin(t*12-j*.54)*1.15;
    block(g,-3-j,1+dy,1,4,ink);block(g,-3-j,2+dy,1,2,j%4?pink:yellow);
  }
  blit(g,courier,0,-2);g.restore();
}

export const pointer=sprite([
'kw...............','kwk..............','kwwk.............','kwwwk............',
'kwwwwk...........','kwwwwwk..........','kwwwwwwk.........','kwwwwwwwk........',
'kwwwwwwwwk.......','kwwwwwwwwwk......','kwwwwwwwwwwk.....','kwwwwwwwwwwwk....',
'kwwwwwwkkkkkkk...','kwwwkwwwk........','kwwk.kwwk........','kwk..kwwwk.......',
'kk....kwwwk......','k.....kwwwk......','.......kkk.......'
]);

// Desktop shortcuts, also used for taskbar and title bar buttons.
const paper='#f8ffff',shade='#78809d',blue='#2323a9';
function makeIcon(type){
  return stamp(24,24,g=>{
    const r=(...args)=>block(g,...args);
    const box=(x,y,w,h,fill)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,fill);};
    const pc=(x,y)=>{
      box(x,y,16,13,'#cfcec9');r(x+1,y+1,13,1,paper);r(x+1,y+1,1,10,paper);
      box(x+3,y+3,10,7,blue);r(x+4,y+4,8,4,'#1fd8e9');r(x+5,y+4,5,2,aqua);
      box(x-1,y+12,18,4,'#d6d4cd');r(x,y+13,9,1,paper);r(x+11,y+13,3,1,ink);
    };
    if(type==='pc'){pc(4,4);}
    if(type==='net'){
      pc(0,1);pc(8,8);
      r(3,17,2,5,ink);r(4,20,6,2,ink);r(4,20,5,1,yellow);
    }
    if(type==='folder'){
      box(2,4,9,8,yellow);box(2,7,19,13,'#eda426');
      r(3,8,16,1,white);r(3,10,18,1,ink);
      for(let j=0;j<9;j++)r(2+floor((8-j)/3),11+j,18,j===8?1:2,j===8?ink:j===0?white:'#ffe16a');
      r(22,11,1,3,ink);r(21,14,1,3,ink);r(20,17,1,3,ink);
    }
    if(type==='cd'){
      for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
        const d=Math.hypot(x,y),a=Math.atan2(y,x);
        if(d>10||d<2)continue;
        r(12+x,12+y,1,1,d>9||d<3?ink:['#fff','#a7c0e6','#65ecd6','#ffff9f','#ffa7ca','#bdbbf9'][floor((a+Math.PI)*3.82)%6]);
      }
    }
    if(type==='disk'){
      box(3,2,18,20,blue);r(5,3,12,7,shade);r(6,3,9,6,paper);r(12,3,2,5,ink);
      r(6,12,12,9,paper);r(7,13,10,2,'#fc5454');r(8,17,8,1,shade);r(8,19,6,1,shade);
    }
    if(type==='bin'){
      for(let y=3;y<=21;y++){
        const j=floor(y/8);
        r(3+j,y,18-2*j,1,ink);
        if(y<21)r(4+j,y,16-2*j,1,y<6?'#71778d':y===7?paper:'#cedce4');
        if(y>7&&y<20)r(17-j,y,2,1,shade);
      }
      box(2,3,20,4,paper);r(4,4,16,1,shade);
      r(10,9,4,2,'#017b47');r(8,11,3,4,'#017b47');r(12,14,4,3,'#017b47');r(10,16,4,2,'#017b47');
    }
    if(type==='paint'){
      for(let y=-8;y<=8;y++)for(let x=-10;x<=10;x++){
        const d=x*x/100+y*y/64;
        if(d<=1)r(x+11,y+13,1,1,d>.76?ink:'#ffd198');
      }
      ['#fe4932',blue,'#05ab43',yellow].forEach((a,j)=>r(4+3*j,11+Math.round(5*sin(j)),3,3,a));
      line(g,21,1,10,13,ink,3);line(g,21,2,11,13,'#ad7336');r(9,11,4,4,ink);r(9,14,3,2,'#ed1145');
    }
    if(type==='close'||type==='min'){
      box(2,3,20,18,paper);r(3,4,18,4,blue);r(3,8,18,12,'#bfbfc1');
      if(type==='min')r(6,15,11,3,ink);
      else{line(g,7,9,15,17,ink,2);line(g,7,17,15,9,ink,2);}
    }
    if(type==='sound'||type==='mute'){
      box(2,9,9,7,yellow);
      for(let i=0;i<7;i++)r(6+i,8-i,1,9+2*i,ink);
      for(let i=0;i<5;i++)r(7+i,8-i,1,9+2*i,yellow);
      if(type==='mute'){line(g,15,8,21,14,'#a80000',2);line(g,21,8,15,14,'#a80000',2);}
      else for(let j=0;j<2;j++){
        const x=15+j*4;r(x,9-j*3,1,6+j*6,ink);r(x+1,10-j*3,1,4+j*6,ink);
      }
    }
    if(type==='start'){
      ['#fc5154','#55df79','#40a7fd','#ffda4b'].forEach((color,i)=>{
        const x=3+9*(i%2),y=5+8*floor(i/2)-i%2*3;
        box(x,y,9,9,color);r(x+1,y+1,6,1,white);
      });
    }
  });
}
const floor=Math.floor;
export const icons=Object.fromEntries(['pc','net','folder','disk','cd','bin','paint','min','close','sound','mute','start'].map(i=>[i,makeIcon(i)]));

// Two hand-set, slanted rows of embossed arcade lettering.
const letters={
  F:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1100000','1100000'],
  A:['0111110','1111111','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
  T:['1111111','1111111','0011100','0011100','0011100','0011100','0011100','0011100','0011100'],
  L:['1100000','1100000','1100000','1100000','1100000','1100000','1100000','1111111','1111111'],
  E:['1111111','1111111','1100000','1100000','1111110','1100000','1100000','1111111','1111111'],
  R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011'],
  O:['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110']
};
function word(g,x,y,str,colors){
  const rows=Array.from({length:9},(_,j)=>[...str].map(c=>letters[c][j]).join('0'));
  const pixel=(i,j)=>rows[floor(j/5)]?.[floor(i/5)]==='1';
  for(const [off,border,col] of [[6,3,ink],[0,3,ink],[4,1,'#8535da'],[2,1,'#571780'],[0,1,ink],[0,0,null]]){
    for(let j=0;j<45;j++){
      for(let i=0;i<195;i++)if(pixel(i,j)){
        const light=!pixel(i,j-1)||!pixel(i-1,j),dark=!pixel(i,j+1)||!pixel(i+1,j);
        block(g,x+i-floor(j*.2)-border,y+j+off-border,1+border*2,1+border*2,
          col||(light?white:dark?colors.at(-1):colors[floor(j/9)]));
      }
    }
  }
}
const cover=stamp(360,184,g=>{
  block(g,0,0,360,184,ramp(g,0,165,'#080b28','#1c155d','#682282','#f5368e','#301047'));
  for(let j=0;j<175;j++)block(g,(j*239)%361,(j*j*43)%115,1+j%2,1,j%3?'#65beff':'#fff');
  for(let i=0;i<45;i++)line(g,274,110,180+i*5,-20,'#64319f57',2);
  for(let j=0;j<90;j++){
    const x=(j*47)%360,h=floor(16+24*sin(j*65)**4);
    block(g,x,149-h,7+j%8,h,j<35?'#402277':ink);
    for(let i=5;i<h;i+=5)block(g,x+2,149-i,3,2,i%3?pink:'#5dd5ee');
    if(j%8===1){block(g,x+2,136-h,1,14,ink);block(g,x+2,135-h,2,2,pink);}
  }
  block(g,0,147,360,37,ramp(g,147,37,'#004b9e','#161044','#150b2f'));
  for(let j=-12;j<=12;j++)line(g,187+j*8,147,187+j*57,183,'#219df1');
  for(const y of [147,149,153,159,170,183])block(g,0,y,360,1,y===147?aqua:'#2a9bf2');
  for(let j=0;j<15;j++)block(g,j%3*9,15+j*7,170,j%2+1,j%2?pink:'#347eee');
  word(g,26,18,'FATAL',['#fff7cc','#ffee87','#ffcb3e','#ffa021','#fc6a0e','#ba2821']);
  word(g,21,73,'ERROR',['#fff1dd','#ff9e9a','#ff516d','#fc275a','#f51455','#9c0b4b']);
  for(let j=0;j<16;j++)block(g,2+j*8,137,1+j%5,2,j%2?yellow:aqua);
  for(let j=0;j<6;j++)block(g,8+j*11,151+j%3*4,77,1,j%3?pink:aqua);
});
export function poster(g,t){
  g.imageSmoothingEnabled=false;g.drawImage(cover,0,0);
  glitch(g,288,70+3*sin(t*3),1.41,t,cos(t*2)>.68);
  const y=149+2*cos(8*t);
  avatar(g,101+6*sin(t*4),y,1.72,t,1,true);
  for(let j=0;j<12;j++){
    const u=(j/12+t*.42)%1;
    block(g,144+119*u,146-29*u+7*sin(j*5+t*4),j%4+2,3,j%3===0?pink:yellow);
  }
  blit(g,pointer,295+9*sin(t*3),153-4*cos(t*4),2.3);
  for(let y=0;y<184;y+=3)block(g,0,y,360,1,'#050d241c');
}
