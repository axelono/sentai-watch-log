// The cabinet is drawn in workshop units. Bake the metalwork, type and
// conductor faces once and keep only light, motion and readouts live.
export const {PI,sin,cos,min,max,abs,sqrt}=Math,TAU=2*PI;
export const mix=(a,b,k)=>a+(b-a)*k, clamp=(k,a=0,b=1)=>min(b,max(a,k));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export function noise(n){const k=sin(n*198.573+72)*84273.539;return k-Math.floor(k);}
export const ink='#080f19',cream='#ffefd1',gold='#ffbd40',ice='#68eeff',pink='#ff81c2';
export const rgb=['#ff364c','#339cff','#ffce29','#40ec92','#ff6cab'];
export const mono='"Share Tech Mono",monospace', bold='"Saira Condensed",sans-serif';
export function surface(w,h,ratio=1){
  const el=document.createElement('canvas');
  el.width=Math.ceil(w*ratio);el.height=Math.ceil(h*ratio);
  const c=el.getContext('2d');
  c.scale(ratio,ratio); return c;
}
export function gradient(g,...colors){
  colors.forEach((col,i)=>Array.isArray(col)?g.addColorStop(...col):g.addColorStop(i/(colors.length-1),col));
  return g;
}
export const vert=(c,y,h,...cs)=>gradient(c.createLinearGradient(0,y,0,y+h),...cs);
export const hor=(c,x,w,...cs)=>gradient(c.createLinearGradient(x,0,x+w,0),...cs);
export const radial=(c,x,y,r,...cs)=>gradient(c.createRadialGradient(x,y,0,x,y,r),...cs);
export function shade(c,color,blur,dy=0,dx=0){
  const m=c.getTransform(),scale=Math.hypot(m.a,m.b);
  c.shadowColor=color||'#0000';c.shadowBlur=blur*scale;
  c.shadowOffsetY=dy*scale;c.shadowOffsetX=dx*scale;
}
export function finish(c,fill,stroke,lw=1){
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
export function box(c,x,y,w,h,r,fill,stroke,lw){
  c.beginPath();c.roundRect(x,y,w,h,r);finish(c,fill,stroke,lw);
}
export function poly(c,points,fill,stroke,lw,closed=true){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  if(closed)c.closePath();finish(c,fill,stroke,lw);
}
export function cut(c,x,y,w,h,b,fill,stroke,lw){
  poly(c,[[x,y+b],[x+b,y],[x+w-b,y],[x+w,y+b],[x+w,y+h-b],[x+w-b,y+h],[x+b,y+h],[x,y+h-b]],fill,stroke,lw);
}
export function disc(c,x,y,r,fill,stroke,lw){
  c.beginPath();c.arc(x,y,r,0,TAU);finish(c,fill,stroke,lw);
}
export function line(c,x,y,u,v,col,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(c,null,col,width);
}
export function glow(c,x,y,r,col,amount=1){
  if(amount<=0||r<=0)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(amount);
  c.fillStyle=radial(c,x,y,r,col,col+'60',col+'15',col+'00');
  c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
export function type(c,s,x,y,px,col,opts={}){
  c.save();c.translate(x,y);if(opts.slant)c.transform(1,0,opts.slant,1,0,0);
  c.font=(opts.weight||(opts.mono?400:800))+' '+px+'px '+(opts.font||(opts.mono?mono:bold));
  c.textAlign=opts.align||'center';c.textBaseline='middle';
  if(opts.space)c.letterSpacing=opts.space+'px';
  if(opts.blur)shade(c,col,opts.blur);
  if(opts.stroke){c.lineWidth=opts.lw||2;c.strokeStyle=opts.stroke;c.strokeText(s,0,0,opts.width);}
  c.fillStyle=col;c.fillText(s,0,0,opts.width);c.restore();
}
export function at(c,x,y,k=1,a=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
}
export function bolt(c,x,y,h,fill,stroke,lw){
  at(c,x,y,h/100);
  poly(c,[[1,-49],[32,-49],[5,-9],[30,-9],[-25,51],[-5,7],[-30,7]],fill,stroke,lw);c.restore();
}
export function screw(c,x,y,r=5){
  at(c,x,y,r/6);
  disc(c,0,1,7,'#050914','#bcd3df4f',1);
  disc(c,0,0,5.5,vert(c,-5,11,'#cbdeea','#6e7a8b','#354152','#71788a'));
  c.rotate((x*.57+y*.923)%PI);
  line(c,-4,.8,4,.8,'#cbe6ff8c',1.8);line(c,-4,0,4,0,'#111923',1.8);
  c.restore();
}
export function lamp(c,x,y,r,col,on){
  disc(c,x,y+1,r+2.7,'#08101b','#617689');
  disc(c,x,y,r+1,vert(c,y-r,r*2,'#dca654','#714423','#ffe18a'));
  disc(c,x,y,r,'#10131b');
  disc(c,x,y,r-1,radial(c,x-r*.32,y-r*.4,r*1.4,...(on?['#fffdf0',col,col+'a0']:['#ffffff46',col+'46','#020710'])));
  if(on)glow(c,x,y,r*3.7,col,.52);
}
let grain;
export function texture(c,x,y,w,h,alpha=.07){
  if(!grain){
    const g=surface(193,191);
    const d=g.createImageData(193,191);
    for(let i=0;i<d.data.length;i+=4){
      d.data[i]=d.data[i+1]=d.data[i+2]=noise(i)*255;
      d.data[i+3]=255;
    }
    g.putImageData(d,0,0);grain=g.canvas;
  }
  c.save();c.globalAlpha*=alpha;c.fillStyle=c.createPattern(grain,'repeat');
  c.fillRect(x,y,w,h);c.restore();
}
export function well(c,x,y,w,h,r=10){
  cut(c,x,y+1,w,h+2,r,'#020610','#778497',1.4);
  cut(c,x,y,w,h,r,vert(c,y,h,'#0a111d','#38475c'),ink,2);
  cut(c,x+5,y+5,w-10,h-10,r-2,'#060d18','#03060f',2);
}
export function plate(c,x,y,w,h,r=8){
  cut(c,x,y,w,h,r,vert(c,y,h,'#718298','#1c2635','#090e18'),ink,2);
  cut(c,x+3,y+3,w-6,h-6,r-1,vert(c,y,h,'#35475e','#25354b','#1d283b'));
  texture(c,x+5,y+5,w-10,h-10,.08);
}
export const brass=(c,y,h)=>vert(c,y,h,'#713919','#ffcb69','#fff3be','#ed9d3a','#a34b15','#582907','#eba34b');
export function icon(c,key,x,y,k=1,col=cream){
  at(c,x,y,k);c.lineWidth=2.5;c.lineJoin=c.lineCap='round';
  const stroke=pts=>poly(c,pts,null,col,2.6,false);
  const arc=(x,r,a,b)=>{c.beginPath();c.arc(x,0,r,a,b);finish(c,null,col,2.5);};
  switch(key){
    case 'pause':for(const x of [-8,2])box(c,x,-10,6,20,1,col);break;
    case 'sound': case 'mute':
      poly(c,[[-12,-4],[-7,-4],[0,-10],[0,10],[-7,4],[-12,4]],col);
      if(key==='sound'){arc(0,6,-.84,.84);arc(0,11,-.8,.8);}
      else{stroke([[5,-4],[13,4]]);stroke([[5,4],[13,-4]]);}break;
    case 'retry':case 'rotate':
      arc(0,9,-2.25,2.75);stroke([[-7,-12],[-8,-5],[-1,-5]]);break;
    case 'swap':stroke([[-11,-5],[11,-5],[6,-10]]);stroke([[11,5],[-11,5],[-6,10]]);break;
    case 'guide':disc(c,0,0,10,null,col,2.4);type(c,'?',0,1,21,col);break;
    case 'rush':for(const i of [-10,1])poly(c,[[i,-9],[i+11,0],[i,9]],col);break;
    case 'ice':for(let i=0;i<6;i++){stroke([[0,0],[0,-12]]);stroke([[-4,-9],[0,-5],[4,-9]]);c.rotate(PI/3);}break;
    default:bolt(c,0,0,28,col);
  }c.restore();
}

// Frayed edges are slow-moving branches of the main discharge.
export function arc(c,x,y,u,v,t,col=ice,amp=5,width=1.5){
  const d=Math.hypot(u-x,v-y)||1,dx=(y-v)/d,dy=(u-x)/d;
  const count=clamp(Math.ceil(d/6),5,66),points=[];
  for(let j=0;j<=count;j++){
    const k=j/count;
    const off=sin(PI*k)*amp*(sin(t*19+8*j)+.68*sin(t*27+j*4.1)+.42*cos(7*t+j));
    points.push([mix(x,u,k)+dx*off,mix(y,v,k)+dy*off]);
  }
  c.save();c.lineJoin='round';
  poly(c,points,null,col+'38',width*5,false);
  poly(c,points,null,col,width*2,false);
  poly(c,points,null,'#f4ffff',width*.78,false);c.restore();
}
