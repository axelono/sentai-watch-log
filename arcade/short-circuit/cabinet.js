import {bold,PI,TAU,sin,cos,max,min,mix,clamp,noise,ink,cream,gold,ice,pink,rgb,surface,vert,hor,radial,shade,box,poly,cut,disc,line,glow,type,at,bolt,screw,lamp,texture,well,plate,brass,icon,arc} from './paint.js';

export function layout(mobile){
  const L=mobile?{
    w:610,h:1092,bay:[14,190,582,477],dial:[16,679,204,235],read:[231,679,363,235],
    sound:[451,18,61,61],pause:[524,18,61,61],score:[34,108,542,66],
    main:[17,927,576,77],reset:[17,1015,281,62],help:[308,1015,285,62]
  }:{
    w:1120,h:780,bay:[22,148,705,609],dial:[744,148,354,170],read:[744,331,354,235],
    sound:[941,41,64,65],pause:[1018,41,64,65],score:[553,29,367,86],
    main:[744,581,354,94],reset:[744,689,172,68],help:[926,689,172,68]
  };
  const [x,y,w,h]=L.bay;
  const side=h-(mobile?28:40);
  L.mode=[L.read[0]+L.read[2]-161,L.read[1]+10,148,45];
  L.grid={x:x+(w-side)/2,y:y+(h-side)/2,side};
  L.mobile=mobile;
  return L;
}

// Back wall, cable looms and copper lines around the instrument.
export function workroom(c,w,h){
  const k=min(w/1050,h/750);
  c.fillStyle=radial(c,w*.48,h*.36,max(w,h)*.69,'#30445b','#172238','#070c17','#040711');
  c.fillRect(0,0,w,h);
  at(c,w/2,h/2,k);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const x=552;
    for(let j=0;j<7;j++){
      const a=x+36*j;
      box(c,a,-580,29,1270,3,hor(c,a,29,'#08121d','#1e3549','#111c2b','#080e1c'));
      for(let l=-3;l<=3;l++)screw(c,a+15,139*l,4);
    }
    for(let j=0;j<3;j++){
      const a=x+22+j*29;
      const col=j===1?['#4e2216','#b06837','#422110']:['#111c2c','#405468','#1b2c3c'];
      const g=hor(c,a,19,...col);
      box(c,a,-570,19,1110,4,g,'#050d17',3);
      for(let l=-2;l<=2;l++)for(let v=0;v<2;v++)
        box(c,a-4,l*211+v*17+38,27,11,1,hor(c,a-4,27,...col),ink,1.5);
    }
    for(let j=0;j<7;j++){
      c.beginPath();c.moveTo(492,-309+j*6);
      c.bezierCurveTo(849,-352+j*9,533,-75+j*11,727,156+j*9);
      c.strokeStyle=ink;c.lineWidth=13;c.stroke();
      c.strokeStyle=j===3?'#793e29':'#223449';c.lineWidth=8;c.stroke();
    }
    glow(c,590,side>0?109:-96,330,side>0?'#fc792b':'#2981d6',.25);
    c.restore();
  }
  c.restore();
  c.fillStyle=radial(c,w/2,h*.45,max(w,h)*.62,'#01081f10','#01051650','#000311cc');
  c.fillRect(0,0,w,h);texture(c,0,0,w,h,.045);
}

function crest(c,x,y,r){
  at(c,x,y,r/52);
  for(let i=0;i<3;i++){
    const d=51-6*i;
    cut(c,-d,-d,d*2,d*2,d*.57,i===0?brass(c,-d,d*2):i===1?'#091423':vert(c,-d,2*d,'#3088d3','#153b83','#07173e'),i===2?'#6799cc':ink,2);
  }
  for(const s of [-1,1]){
    poly(c,[[s*27,-19],[s*27,9],[s*17,19],[s*17,26]],null,'#65ddff',1.75,false);
    for(let j=0;j<3;j++)disc(c,s*27,-18+j*8,2,'#b7faff');
  }
  glow(c,0,0,55,'#159fff',.52);
  bolt(c,0,1,74,'#803410',ink,4);
  bolt(c,0,-2,74,vert(c,-38,75,'#fff9ae','#ffc52b','#ff740c'),'#fff9ab',1.75);
  c.restore();
}
function logo(c,x,y,k){
  at(c,x,y,k);
  crest(c,53,54,53);
  const spaced={mono:true,space:4,align:'left'};
  type(c,'DENZIMAN',130,16,21,ice,spaced);
  for(let i=0;i<3;i++)line(c,270+i*9,22,277+i*9,8,gold,4);
  type(c,'1980',312,16,20,'#bccad2',{...spaced,space:3});
  for(let i=0;i<5;i++)lamp(c,402+23*i,15,5.5,rgb[i],true);
  c.save();c.translate(120,69);c.transform(1,0,-.19,1,0,0);
  const word=(s,x,w,col)=>{
    const opts={font:'"DejaVu Sans",sans-serif',align:'left',width:w,space:-2.6,stroke:ink,lw:7};
    c.lineJoin='round';
    type(c,s,x,4,61,'#080d1c',opts);
    for(let j=5;j>=1;j--)type(c,s,x,j,61,col?'#984710':'#5c7592',{...opts,stroke:null});
    type(c,s,x,0,61,col?vert(c,-26,47,'#ffed92','#ffc432','#fb8c14'):vert(c,-26,48,'#ffffff','#f5f9fc','#bfcfe4'),{...opts,stroke:col?'#ffdc72':'#fff7e6',lw:1.15});
  };
  word('SHORT',0,172,false);word('CIRCUIT',182,207,true);
  c.restore();c.restore();
}

// Backlit moving-coil voltmeter with a printed, discoloured scale.
function dial(c,L,needle){
  const [x,y,w,h]=L.dial,m=L.mobile;
  const cx=x+w/2,cy=y+(m?147:128);
  at(c,cx,cy,m ? .74 : 1);
  if(needle===null){
    well(c,-118,-117,236,144,16);
    cut(c,-111,-110,222,129,13,vert(c,-110,130,'#75502e','#f4c482','#ffedb9','#c59152'),'#dbac68',2);
    cut(c,-107,-106,214,121,11,radial(c,0,-29,122,'#fff4da','#f5d79c','#d4a25c','#926434'),'#6b421c',2);
    texture(c,-98,-99,196,106,.105);
    const a=v=>-2.55+v*1.96;
    for(let j=0;j<=40;j++){
      const p=a(j/40),r=j%5===0?76:83;
      line(c,r*cos(p),r*sin(p),90*cos(p),90*sin(p),j<32?'#392d2a':'#be3915',j%5===0?2.5:1.25);
      if(!(j%10))type(c,j*3,64*cos(p),64*sin(p),14,'#302523',{mono:true});
    }
    c.beginPath();c.arc(0,0,93,a(0),a(1));c.lineWidth=1.8;c.strokeStyle='#412c1f';c.stroke();
    c.beginPath();c.arc(0,0,92,a(.79),a(1));c.lineWidth=5;c.strokeStyle='#c83c1f';c.stroke();
    type(c,'V',0,-35,25,'#432d23');
    for(const s of [-1,1])screw(c,s*92,-7,4);
    c.beginPath();c.ellipse(0,14,45,26,0,PI,TAU);c.fillStyle='#362722';c.fill();
    for(let j=-1;j<=1;j+=2)for(let i=0;i<3;i++)line(c,j*74-9,1+i*4,j*74+9,1+i*4,'#a58251',1);
  }else{
    at(c,0,0,1,-2.55+1.96*needle);
    shade(c,'#4c1d1966',2,2,3);
    poly(c,[[-5,-3],[87,-.9],[87,.9],[-5,3]],'#bf351d','#722516',.7);
    c.restore();
    disc(c,0,0,12,brass(c,-12,24),ink,2);screw(c,0,0,6);
    poly(c,[[-98,-97],[18,-103],[-48,11],[-99,11]],'#fffcef20');
    poly(c,[[26,-100],[41,-100],[-25,10],[-39,10]],'#fffcef17');
  }
  c.restore();
}
function tube(c,x,y,col,scale=1){
  at(c,x,y,scale);
  box(c,-16,-60,32,120,15,hor(c,-16,32,'#5b6877','#142435','#090e1a','#263548','#738395'),ink,3);
  for(const dx of [-6,6])line(c,dx,-39,dx,40,'#ac794e',2);
  glow(c,0,1,40,col,.56);
  for(let i=-4;i<=4;i++){
    line(c,-9,i*8+2,8,i*8-1,col,4.3);
    line(c,-9,i*8+2,8,i*8-1,'#fffce2',1.45);
  }
  box(c,-12,-47,4,86,2,'#e2f8ff85');
  for(const j of [-1,1])for(const [a,w] of [[42,32],[49,37],[56,28]])
    box(c,-w/2,j*a-3,w,7,1,hor(c,-w/2,w,'#4d3023','#de9959','#ffffc8','#b27340','#623627'),ink,1.5);
  c.restore();
}
function score(c,L,index,value){
  const [x,y,w,h]=L.score,m=L.mobile;
  const cx=x+w*(.25+.5*index),cy=y+h*.5;
  at(c,cx+(m?42:0),cy+(m?0:10),m ? .87 : 1);
  const col=index?'#72dcff':'#ffbb48';
  type(c,index?'BEST':'SCORE',m?-137:0,m?1:-31,m?24:17,'#c2cfdd',{mono:true,space:2});
  const codes=[63,6,91,79,102,109,125,7,127,111];
  const seg=(x,y,len,r,lit)=>{
    at(c,x,y,1,r);
    poly(c,[[0,0],[2,-2],[len-2,-2],[len,0],[len-2,2],[2,2]],lit?col:'#182536');
    c.restore();
  };
  c.transform(1,0,-.074,1,0,0);
  for(const [i,ch] of String(Math.min(999999,value)).padStart(6,'0').split('').entries()){
    const x=i*24-68,mask=codes[Number(ch)];
    for(const [j,[u,v,a]] of [[1,-17,0],[17,-16,1],[17,1,1],[1,17,0],[0,1,1],[0,-16,1],[1,0,0]].entries())
      seg(x+u,v,15,a*PI/2,mask&1<<j);
  }
  glow(c,0,0,92,col,.09);c.restore();
}
export function fascia(c,L){
  const {w,h,mobile:m}=L;
  cut(c,2,2,w-4,h-4,29,vert(c,2,h,'#54667c','#182435','#050815'),'#050912',4);
  cut(c,7,6,w-14,h-16,24,vert(c,6,h,'#273a54','#18273e','#101a2d'),'#8f9cae',1.3);
  texture(c,11,11,w-22,h-23,.08);
  cut(c,15,14,w-30,m?165:116,19,vert(c,15,114,'#293852','#101b30','#12203b'),'#070d1b',3);
  for(let i=0;i<12;i++){
    const x=44+i*(m?32:41),b=m?103:129;
    poly(c,[[x,b],[x+18,b],[x+73,16],[x+55,16]],'#84a6ff08');
  }
  logo(c,m?29:32,22,m ? .746 : .966);
  well(c,...L.score,9);
  const [sx,sy,sw,sh]=L.score;
  line(c,sx+sw/2,sy+12,sx+sw/2,sy+sh-12,'#2a3a4d',2);
  for(const x of [21,w-21])for(const y of [21,h-21])screw(c,x,y,6);
  if(!m){
    for(let y=0;y<3;y++)line(c,39,131+4*y,w-39,131+4*y,y===1?'#e9a447':'#624026',2);
  }
  plate(c,...L.dial,13);
  const [x,y,d,e]=L.dial;
  dial(c,L,null);
  if(m){
    type(c,'VOLTAGE',x+d/2,y+27,20,'#c1d0db',{mono:true,space:3});
    for(let i=0;i<8;i++)box(c,x+24+i*20,y+186,14,19,3,vert(c,y+186,19,'#050a15','#0e1523'),'#526378',1);
  }else for(const s of [-1,1])tube(c,x+d/2+s*145,y+e/2,s===1?'#ff8b23':'#00cfff');
  for(const u of [x+15,x+d-15])for(const v of [y+14,y+e-14])screw(c,u,v,4);
  well(c,...L.read,11);
  const [a,b,f,j]=L.read;
  box(c,a+9,b+9,f-18,j-18,5,vert(c,b,j,'#112c3b','#071a27','#0a1f30'),'#345268',1.6);
  for(let i=14;i<j-12;i+=4)line(c,a+11,b+i,a+f-11,b+i,'#789cc00c',1.5);
}

export function button(c,rect,key,label,hover=false,press=false,main=false){
  const [x,y,w,h]=rect;
  const drop=press?1:main?8:5;
  const a=h-10-drop;
  at(c,x,y);
  cut(c,0,0,w,h,11,vert(c,0,h,'#040a15','#0b101c','#59677a'),'#050a13',2);
  cut(c,4,4,w-8,h-10,9,main?vert(c,0,h,'#ffd968','#ed8314','#8f360c'):vert(c,0,h,'#4a5465','#101523','#0c1728'));
  const frozen=key==='ice';
  const col=main?(frozen?['#a9ffff','#4dcde0','#56add3']:['#ffdb67','#ffb329','#ee8214']):['#425571','#293c56','#233148'];
  c.translate(0,h-6-drop-a);
  cut(c,5,0,w-10,a,7,vert(c,0,a,...col),main?'#ffe9a2':'#637791',1.7);
  line(c,15,2,w-15,2,main?'#fff0a7':'#a3b0be',1.5);
  cut(c,8,4,w-16,a-8,5,null,main?'#9f520865':'#152339',1);
  if(hover)cut(c,5,0,w-10,a,7,'#ffffff15');
  const fg=main?'#251911':cream;
  const px=main?34:22;
  if(label){
    c.font='800 '+px+'px '+bold;
    const width=min(w-67,c.measureText(label).width);
    const pos=(w-width-39)/2;
    icon(c,key,pos+11,a/2,main?1.31:.93,fg);
    type(c,label,pos+38,a/2+1,px,fg,{align:'left',width:w-67});
  }else icon(c,key,w/2,a/2,1.16,fg);
  c.restore();
}
export function hud(c,L,ui){
  const {stage:i,score:pts,best,meter,title,message,status,progress,sound,primary,hover,press,mode}=ui;
  dial(c,L,meter);
  if(L.mobile)for(let j=0;j<8;j++)
    box(c,L.dial[0]+26+j*20,L.dial[1]+188,10,14,1,j<meter*8?j>=6?gold:ice:'#142230');
  score(c,L,0,pts);score(c,L,1,best);
  const [x,y,w,h]=L.read;
  at(c,x,y);
  type(c,'STAGE 0'+(i+1)+' / 08',25,33,20,ice,{align:'left',mono:true,space:1});
  const hue=ui.hard?'#ffb251':ice;
  const hot=ui.choose&&hover==='mode',left=w-161;
  cut(c,left,10,148,45,7,ink,'#506078',1.6);
  cut(c,left+3,13,142,37,5,ui.hard?'#532527':'#113651',hue,hot?3:1.2);
  if(hot)cut(c,left+3,13,142,37,5,'#ffffff22');
  if(ui.choose)icon(c,'swap',left+25,32,.84,hue);
  type(c,ui.hard?'HARD':'STANDARD',left+(ui.choose?88:74),33,23,hue,{space:.75});
  type(c,title,24,79,39,cream,{align:'left',width:w-48});
  const letters=message.split(' ');
  c.font='700 22px '+bold;
  let rows=[''];
  for(const word of letters){
    const s=(rows.at(-1)+' '+word).trim();
    if(c.measureText(s).width>w-50)rows.push(word);
    else rows[rows.length-1]=s;
  }
  for(const [i,row] of rows.slice(0,3).entries())
    type(c,row,25,112+(rows.length>2?22:25)*i,22,'#cadfe7',{align:'left',weight:700,width:w-50});
  const col=mode==='danger'?'#ff8b73':mode==='ready'?gold:ice;
  if(status){
    box(c,25,h-63,w-50,5,2,'#1c3847');
    box(c,25,h-63,max(2,(w-50)*progress),5,2,col);
    type(c,status,w/2,h-33,21,col,{mono:true,space:.6,width:w-49});
  }else{
    line(c,23,h-63,w-23,h-63,'#396072');
    for(const j of [0,1]){
      const p=25+j*(w/2-17);
      icon(c,j?'swap':'rotate',p+10,h-36,.85,gold);
      type(c,j?'Drag to swap':'Tap to turn',p+30,h-35,21,cream,{align:'left',weight:700});
    }
  }
  c.restore();
  for(const [name,key,text] of [['main',...primary],['help','guide','GUIDE'],['reset','retry','RESET'],['sound',sound?'sound':'mute'],['pause','pause']]){
    button(c,L[name],key,text,hover===name,press===name,name==='main');
  }
}
