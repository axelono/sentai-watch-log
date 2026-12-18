// Draw in joint-local coordinates. The installation player supplies absolute poses
// so a scrubbed frame has exactly the same contacts as a played frame.
const plates = new Map();
function plate(g, path, colour, edge='#253341', width=1.15) {
  if (!plates.has(path)) plates.set(path,new Path2D(path));
  const shape = plates.get(path);
  g.fillStyle=colour; g.fill(shape);
  g.lineWidth=width; g.strokeStyle=edge; g.stroke(shape);
}
function enamel(g,top,bottom) {
  const paint=g.createLinearGradient(-5,-14,5,10);
  paint.addColorStop(0,top);paint.addColorStop(1,bottom);
  return paint;
}
function eye(g,x,y) {
  g.beginPath(); g.arc(x,y,1.1,0,Math.PI*2); g.fillStyle='#102132'; g.fill();
  g.fillStyle='#fff3d2';g.fillRect(x-.1,y-.9,.7,.7);
}
function pin(g,x,y) {
  g.beginPath();g.arc(x,y,1.5,0,Math.PI*2);g.fillStyle='#f5d096';g.fill();
}

export function falcon(g,x,y,stroke,cup,grip,bank) {
  g.save();g.translate(x,y);g.rotate(bank);g.lineJoin='round';
  const plumage=enamel(g,'#ffab84','#c83948');
  function wing(far){
    g.save();g.translate(far?3:-2,-2);
    g.rotate((far ? .52 : .83)*stroke+.42*cup-(far ? .38 : .08));
    plate(g,'M0 2 Q-8 -3 -15 -14 L-11 -16 Q-4 -13 4 -4 Z',far?'#934055':plumage);
    g.translate(-12,-13);
    g.rotate(.48*stroke-.82*cup);
    plate(g,'M3 4 Q-7 2 -23 -14 Q-17 -12 -9 -9 L-19 -19 Q-11 -15 -5 -13 L-11 -22 Q-3 -18 4 -8 Z',far?'#ad5262':plumage);
    if(!far)plate(g,'M1 0 L-15 -10 L-3 -5 Z','#ffd5aa','#ffd5aa',.55);
    g.restore();
  }
  wing(true);
  plate(g,'M-6 4 L-26 8 L-23 4 L-28 3 L-8 -1 Z','#b64b55');
  for(const foot of [-4,7]){
    g.save();g.translate(foot,4);
    // Toe rotates in over the rim as the ankle extends.
    g.rotate(.48*(1-grip));
    plate(g,'M-1 -1 L2 0 L1 6 L5 7 Q4 10 1 10 L2 8 L-2 7 Z','#f3bb65');
    g.restore();
  }
  plate(g,'M-15 4 Q-11 -2 -2 -5 Q5 -6 10 -12 Q19 -15 21 -8 L15 -3 Q9 6 -4 8 Z',plumage);
  plate(g,'M16 -11 Q22 -10 24 -6 L22 -3 L21 -6 L16 -6 Z','#ffe19c');
  eye(g,15,-9); wing(false);pin(g,-1,-2);
  g.restore();
}

export function lion(g,x,ground,brace,jaw,stride,breath) {
  g.save();g.translate(x,ground);g.lineJoin='round';
  const gold=enamel(g,'#ffe78e','#da8d36');
  const drop=4*brace+breath;
  // Keep the soles on the deck while the shoulders compress around them.
  for(const [hip,paw,shift] of [[-12,-18,1],[7,10,-1],[-7,-12,-1],[13,19,1]]) {
    const reach=paw+stride*shift*6;
    const lift=Math.max(0,stride*shift)*4;
    g.beginPath();g.moveTo(hip,-15+drop);
    g.quadraticCurveTo(hip-4,-7+drop,reach,-2-lift);
    g.lineTo(reach+4,-2-lift);g.strokeStyle='#5b473a';g.lineWidth=4.3;g.stroke();
    g.strokeStyle='#eeb857';g.lineWidth=2.4;g.stroke();
  }
  g.translate(0,drop);
  plate(g,'M-12 -14 Q-25 -12 -24 -23 Q-29 -23 -28 -29 Q-23 -29 -22 -24 Q-22 -16 -14 -18 Z','#bc813d');
  plate(g,'M-17 -16 Q-16 -24 -3 -23 L10 -23 Q17 -20 12 -13 Q3 -10 -10 -12 Z',gold);
  g.save();g.translate(10,-21);g.rotate(-jaw*.15);
  plate(g,'M-9 -2 L-8 -9 L-4 -7 L0 -12 L4 -10 L9 -11 L12 -6 L10 0 L5 7 L2 4 L-3 9 L-4 5 L-8 5 Z','#b97438');
  g.save();g.translate(4,0);g.rotate(jaw*.66);
  plate(g,'M-1 -1 L12 -1 Q10 4 3 4 Z','#efae55');g.restore();
  plate(g,'M-2 -6 Q4 -10 9 -6 L11 -3 L16 -2 L15 1 L6 1 L2 3 L-1 1 Z',gold);
  eye(g,7,-5);g.restore();g.restore();
}

export function dolphin(g,x,y,pitch,roll,tail) {
  g.save();g.translate(x,y);g.rotate(pitch);g.lineJoin='round';
  const blue=enamel(g,'#93f2fb','#318baa');
  // Foreshorten the dorsal fin and turn the pale belly toward the camera.
  const dorsal=Math.cos(roll);
  g.save();g.translate(-13,1);g.rotate(tail*.46);
  plate(g,'M4 -3 Q-6 1 -16 -3 L-10 2 L-17 6 Q-8 7 3 3 Z','#428ea7');g.restore();
  g.save();g.scale(1,dorsal);
  plate(g,'M-8 -3 L-12 -14 Q-4 -12 2 -5 Z','#4db8d2');g.restore();
  plate(g,'M-18 2 Q-12 -6 0 -8 Q12 -12 18 -3 L26 -1 Q27 2 18 2 Q7 9 -5 7 Q-13 6 -18 2 Z',blue);
  const belly=3+3*Math.sin(roll);
  g.beginPath();g.moveTo(-15,3);g.quadraticCurveTo(2,belly+7,18,0);g.quadraticCurveTo(2,belly,-15,3);
  g.fillStyle='#cdf8ed';g.fill();
  g.save();g.translate(3,2);g.rotate(-.4*Math.sin(roll));g.scale(1,dorsal);
  plate(g,'M-2 0 L7 -1 Q6 4 -3 11 Z','#368aa9');g.restore();
  eye(g,13,-4);g.restore();
}
