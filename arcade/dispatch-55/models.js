// Original miniature sprites for the switches and the hologram.
// A common chassis, but each rig has its own profile at map scale.
export function sheet(w,h,draw){
  const s=document.createElement('canvas');
  s.width=w;s.height=h;
  const g=s.getContext('2d');g.imageSmoothingEnabled=false;
  draw(g);return s;
}
export function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
export function poly(g,c,...xy){
  g.beginPath();
  for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
  g.closePath();g.fillStyle=c;g.fill();
}
export function stroke(g,c,w,...xy){
  g.beginPath();
  for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
  g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
export function oval(g,x,y,rx,ry,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
}
const navy='#081222',dark='#243445',steel='#627989',chrome='#cbdadd',white='#fffcec',glass='#2ac1d3';
const liveries=[
  ['#e42b22','#ff7153','#7a1820'],['#1674cd','#5ec3ff','#132e70'],['#009975','#64e78c','#00474e'],
  ['#e89314','#ffdf59','#934816'],['#f94d8c','#ffaac8','#a0255d']
];
export const rigs=liveries.map(([color,light,shade],i)=>sheet(92,52,g=>{
  const r=(...a)=>box(g,...a),p=(...a)=>poly(g,...a);
  const beam=(x,y,w,h,c)=>{r(x-1,y-1,w+2,h+2,navy);r(x,y,w,h,c);r(x,y,w,2,light);r(x,y+h-2,w,2,shade);};
  const flasher=(x,y)=>{r(x,y,13,5,navy);r(x+1,y,11,4,'#ff322d');r(x+2,y,5,2,'#ffede6');};
  const wheel=(x,y)=>{
    for(const [s,c] of [[9,navy],[7,dark],[5,chrome],[4,steel],[2,navy]])oval(g,x,y,s,s,c);
    r(x-3,y-4,5,1,white);r(x-3,y-3,1,2,white);
  };
  oval(g,45,46,42,4,'#04071180');
  if(i===2){
    // Twin floats, turbine, folding tail rotor and the belly winch.
    p(navy,2,12,30,21,61,15,78,22,88,31,86,38,64,43,44,43,24,32,5,23);
    p(color,4,15,34,23,58,20,42,32,6,22);
    p(light,6,6,10,6,16,17,5,20);
    r(10,18,16,3,white);r(47,6,4,12,chrome);r(42,4,14,4,dark);
    r(10,4,75,2,navy);r(11,3,71,1,chrome);r(20,2,6,2,'#ffda2c');r(74,2,6,2,'#ffda2c');
    beam(33,12,29,10,color);r(34,14,11,4,navy);r(39,14,2,4,steel);
    p(color,31,23,61,17,78,24,86,34,77,39,40,38,26,30);
    p(white,38,34,85,32,80,37,41,39);p(light,29,23,47,18,65,18,67,20,30,26);
    p(navy,56,21,68,19,77,23,85,32,56,33);
    p(glass,57,22,66,21,69,30,57,31);p('#93ffff',69,21,75,23,83,30,73,30);
    p('#2d749b',57,28,67,25,68,30,57,31);r(42,23,11,9,navy);r(43,24,8,5,glass);
    r(33,29,6,2,white);r(35,27,2,6,white);r(81,33,5,2,'#ffff8b');
    for(const x of [45,65])r(x,39,3,6,steel);
    r(36,44,41,3,navy);r(36,44,40,1,chrome);r(47,40,8,5,shade);
    for(let n=0;n<4;n++){g.translate(9,19);g.rotate(Math.PI*.5);r(-1,-9,2,10,chrome);g.translate(-9,-19);}
    oval(g,9,19,3,3,navy);r(8,18,2,2,'#fff843');return;
  }
  r(8,34,74,8,navy);r(9,37,71,2,steel);
  const cab=i===3?40:58;
  beam(cab,15,16,23,color);
  p(navy,cab+5,14,cab+20,14,cab+28,28,cab+28,40,cab+4,40);
  p(color,cab+3,16,cab+19,16,cab+26,28,cab+26,37,cab+2,37);
  r(cab+1,16,18,2,light);
  p(navy,cab+2,19,cab+18,19,cab+24,29,cab+2,29);
  r(cab+3,20,8,7,glass);r(cab+4,20,6,2,'#a6f5ff');
  p('#88ecff',cab+13,20,cab+17,20,cab+22,27,cab+15,27);
  p('#2675a4',cab+3,26,cab+11,22,cab+11,28,cab+3,28);
  r(cab+23,30,4,5,navy);r(cab+20,35,8,4,chrome);r(cab+18,31,5,3,'#fffbb0');
  r(cab+1,30,15,3,white);r(cab+3,29,4,1,shade);flasher(cab+3,11);
  if(i===0){
    beam(6,17,50,20,color);
    for(let a=0;a<3;a++){
      const x=9+13*a;r(x,20,12,11,navy);
      for(let y=21;y<30;y+=2)r(x+1,y,10,1,chrome);
    }
    r(7,32,49,3,white);r(47,20,7,10,shade);r(48,22,5,5,chrome);
    r(11,10,38,6,dark);beam(4,5,60,7,color);
    for(let j=0;j<10;j++)r(6+j*6,7,4,3,dark);
    r(4,4,61,1,chrome);r(4,11,61,1,white);
  }
  if(i===1){
    beam(6,26,48,11,color);
    r(10,19,21,8,navy);r(11,20,19,5,steel);
    p(navy,13,24,8,20,31,4,64,7,64,12,35,13,26,24);
    p(color,12,20,32,5,62,8,62,11,34,10,21,24);p(light,12,19,30,6,35,5,62,7,62,9,31,8,14,21);
    r(28,13,4,14,chrome);r(31,10,5,16,steel);r(32,11,2,14,white);
    for(const x of [9,48]){r(x,24,6,14,navy);r(x+1,25,4,10,'#ffcb36');r(x+1,29,4,3,dark);}
    r(20,29,21,3,white);r(36,20,13,6,color);
  }
  if(i===3){
    beam(8,23,30,13,color);r(8,26,18,7,dark);
    for(let n=0;n<5;n++)r(9+3*n,26,1,7,steel);
    r(26,13,5,11,navy);r(27,13,2,10,steel);r(24,12,7,2,navy);
    r(12,33,45,14,navy);for(let x=13;x<58;x+=8)wheel(x,40);
    r(9,32,53,3,shade);r(10,32,52,1,light);
    p(navy,48,31,67,25,82,19,80,37,91,47,70,47,60,35,48,36);
    p(color,48,33,68,27,71,34,49,35);p(light,72,24,81,21,79,36,89,45,74,45);
    p(steel,63,26,71,23,74,45,69,43);r(69,44,21,3,chrome);return;
  }
  if(i===4){
    beam(5,13,50,24,color);r(6,14,48,16,white);r(6,13,48,2,light);
    for(let x=9;x<51;x+=30){r(x,18,12,8,navy);r(x+1,19,10,3,glass);}
    r(27,16,5,12,color);r(23,20,13,4,color);r(6,34,49,2,white);flasher(9,8);flasher(38,8);
    r(3,16,2,18,shade);
  }
  r(83,36,5,3,chrome);
  wheel(19,40);if(i<2)wheel(39,40);wheel(68,40);
}));

// Each elemental threat has a different outline, even in silhouette.
// Two poses, with mirrored plates surrounding an independently lit core.
export const tints=['#ff642f','#ffc856','#2cceff','#bd87ff','#ff284b'];
export const beasts=tints.map((tone,k)=>[0,1].map(beat=>sheet(108,104,g=>{
  const low=['#872242','#795338','#13669c','#6447b4','#751043'][k];
  const body=['#401533','#3d3044','#063c64','#281a54','#210f2e'][k];
  const edge=['#ffc255','#fff49c','#95fdfa','#efb6ff','#ff8270'][k];
  const p=(c,...a)=>poly(g,c,...a);
  for(let side of [-1,1]){
    g.save();g.translate(54,0);g.scale(side,1);
    if(k===0||k===4){
      p(low,3,68,12,35,34,26,51,6,48,30,37,46,46,44,28,70);
      p(tone,12,47,20,35,44,22,50,10,46,27,26,38);
      p(body,12,54,45,29,34,47,26,47,31,42);
      p(edge,29,31,51,6,45,21);
    }else if(k===1){
      p(body,8,35,32,24,46,32,52,61,44,77,13,74);
      p(low,16,38,32,25,45,33,46,49,33,56,14,50);
      p(edge,16,38,32,25,45,33,30,32);
      p(tone,32,30,35,38,30,44,38,51,27,45,31,38);
    }else if(k===2){
      for(let j=0;j<3;j++)p(j%2?tone:low,7,61-j*11,10,50-j*11,35+j*3,40-j*12,27,59-j*10);
      p(tone,5,27,4,5,17,26,20,44);
    }else{
      for(let j=0;j<4;j++){
        const y=beat*4+j*10;
        p(low,9,32+y,51-j*3,3+y,41-j*3,27+y,7,51+y);
        p(edge,12,32+y,51-j*3,3+y,31-j*3,24+y);
      }
    }
    p(navy,-1,37,26,45,32,63,21,79,20,98,6,98,3,81,-1,78);
    p(body,-1,41,20,46,28,66,15,85,19,95,8,93,3,72,-1,77);
    p(low,0,46,22,52,13,62,0,73);
    p(tone,0,68,22,52,19,58,0,72);
    if(k!==3){
      const f=beat?4:0;
      p(navy,18,51,36,48,44,59,42,65,50,73-f,40,84-f,26,73,23,60);
      p(low,22,52,34,49,42,60,34,65,23,60);
      p(tone,22,52,34,49,39,55,32,54);
      p(body,33,66,42,64,48,73-f,40,81-f,28,71);
      for(let a=0;a<3;a++)p(edge,29+5*a,71+a-f,32+5*a,74+a-f,30+5*a,80+a-f);
    }
    p(navy,-1,18,14,21,23,35,19,51,9,59,-1,61);
    p(low,-1,21,13,23,21,36,14,42,6,54,-1,56);
    p(body,0,25,13,26,18,34,6,31,1,39);
    p(navy,-1,41,19,34,14,48,5,50,-1,46);
    p(edge,3,41,16,36,11,43,4,45);p(white,4,42,12,39,8,43);
    p(body,0,51,11,49,6,56,-1,57);
    p(tone,15,32,24,26,27,10,19,22,9,25);
    p(edge,15,29,23,23,27,10,21,25);
    p(white,2,50,6,49,4,53);
    if(k===4)p(tone,0,32,0,1,7,17,12,8,9,27);
    g.restore();
  }
  p(white,54,57,60,63,54,70,48,63);p(tone,54,59,57,63,54,67,51,63);
  if(k===3){
    box(g,28,75,52,25,'#201337');
    for(let j=0;j<5;j++){
      const y=71+j*6,span=31-j*5;
      p(j%2?low:tone,54-span,y+2,55+span,y-6,51+span,y,55-span,y+5);
    }
  }
})));
