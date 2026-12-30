// A trace is a known good wiring, written as column-row pairs. It is used
// to wind the initial board and by the optional guide, never to judge play.
export const N=1, E=2, S=4, W=8;
export const dirs=[N,E,S,W];
export const opposite=d=>((d<<2)|(d>>2))&15;
export const rotate=m=>((m<<1)|(m>>3))&15;
export const elbow=m=>m!==5 && m!==10;
export const steps={1:[0,-1],2:[1,0],4:[0,1],8:[-1,0]};
const masks={'─':10,'│':5,'┌':6,'┘':9,'└':3,'┐':12,'#':0,' ':0};
const designs=[
  {
    name:'First Spark', tip:'Connect the blue coil to the gold terminal. Take your time.',
    time:0, speed:1.05,
    field:['┌─┐└┐','│┘─└│','─┌│┘─','┐│└─┐','└─┘┌┘'],
    runs:['02 12 11 21 31 32 42'], turn:'12 11 31 31 32 32'
  },{
    name:'Live Wire', tip:'Move to start the timer. Keep wiring ahead of the spark.',
    time:16, speed:1.58,
    field:['┌┐┌──','││└┘┌','┘└┐─┘','──┐┌│','┌┐└│┘'],
    runs:['03 13 23 22 12 11 21 31 41'], turn:'03 13 23 23 22 12 12 21 31'
  },{
    name:'Blown Fuse', tip:'Go around the burnt sockets. Swap any two wires.',
    time:19, speed:1.53,
    field:['└┐└──┐','│┘#┐└┐','┌#│┘#─','└┐┌#┐│','│└#│┘┘','└─┘└─┘'],
    runs:['01 11 10 20 30 40 41 51 52 53 54'], trade:['10 30','40 52'],
    turn:'01 11 20 30 41 41 51 53 54 54'
  },{
    name:'The Workshop', tip:'Light bulbs for 500 points each. They turn in place.',
    time:21, speed:1.42,
    field:['┌──┘┌┐','│┌┐#─┘','┘│┘┌──','┐└─┘#┐','└#┌│┘│','└─┘└──'],
    runs:['04 03 13 12 11 21 22 32 42 52 51'], lamps:'12 42',
    trade:['13 32','21 52','11 03'],turn:'04 13 12 11 11 21 21 22 32 42 52 51'
  },{
    name:'High Voltage', tip:'Red arrows double the speed. Each earns 250 points.',
    time:23, speed:1.5,
    field:['┌─└┌─┘','│┌┐#┌┘','┘│││┘─','┌┘#─┌┘','└┐│┘#┐','┌└─┘└┘'],
    runs:['02 03 13 12 11 21 22 32 42 43 53 54 55'],lamps:'21 43',fast:'13 32',
    trade:['12 42','03 54'],turn:'02 02 03 13 12 11 21 22 32 42 42 43 53 54 55'
  },{
    name:'Twin Currents', tip:'Match I and II on the right. Pink starts second.',
    time:27, speed:1.6,
    field:['┌┐└┘┌─','─┘│#└┘','┌#└─┘┐','─┐┌#┌┘','│┘┘┌┐└','┌└┘└─┘'],
    runs:['01 11 10 20 30 40 41 42 52','04 14 13 23 24 34 44 54'],lamps:'20 24',
    trade:['10 41','23 44','13 54'], turn:'11 10 10 20 30 40 41 42 14 13 23 23 24 44 54'
  },{
    name:'Overcharge', tip:'Charge a green cell. Overcharge freezes the spark for 6s.',
    time:19, speed:1.35,
    field:['└┐┌─┘┌┐','┘│└┐#│└','│┘#└┐│┌','┘#┘─│#─','─┐│#┌│┘','┐└┘#┘#┐','#─┘└──┘'],
    runs:['05 04 14 15 25 24 23 33 32 31 21 11 10 20 30 40 50 51 52 62 63'],
    caps:'05 31',fast:'25 50',lamps:'23 40',
    trade:['15 24','11 33','52 20'],turn:'04 14 14 15 25 24 23 33 32 31 21 11 10 10 20 40 50 51 52 62 63 63'
  },{
    name:'Loose in the Lab', tip:'Power both sides of the key. One charge freezes both.',
    time:27, speed:1.39,
    field:['  ┐─┐  ',' ┘│#└┐ ','└─┘#─┘└','┌#│─┐#┐','┐└┐#┘─┘',' ┐│#└┐ ','  └─┘  '],
    runs:['02 12 22 21 20 30 40 41 51 52 62','04 14 24 25 26 36 46 45 44 54 64'],
    caps:'12 46',fast:'40 24',lamps:'30 41 36 64',
    trade:['22 21','20 51','26 54'],turn:'02 12 22 22 21 20 30 40 41 51 52 52 62 14 24 25 26 36 46 45 44 44 54 64'
  }
];

function build(d,index) {
  const n=d.field.length;
  const at=code=>Number(code[0])+Number(code[1])*n;
  const list=str=>str?str.split(' ').map(at):[];
  const lamps=list(d.lamps),fast=list(d.fast),caps=list(d.caps);
  const tiles=d.field.join('').split('').map((c,i)=>({
    mask:masks[c],kind:c===' '?'cut':c==='#'?'burn':lamps.includes(i)?'bulb':
      fast.includes(i)?'boost':caps.includes(i)?'cap':'wire'
  }));
  const runs=d.runs.map(list), answer=Array(n*n).fill(0);
  const dir=delta=>delta===1?E:delta===-1?W:delta===n?S:N;
  const lanes=runs.map((run,id)=>{
    run.forEach((i,j)=>{
      const input=j===0?W:dir(run[j-1]-i);
      const output=j===run.length-1?E:dir(run[j+1]-i);
      tiles[i].mask=answer[i]=input|output;
    });
    return {id,from:run[0],to:run.at(-1)};
  });
  for(const swap of d.trade||[]){
    const [a,b]=list(swap);
    [tiles[a].mask,tiles[b].mask]=[tiles[b].mask,tiles[a].mask];
  }
  for(const i of list(d.turn))tiles[i].mask=rotate(tiles[i].mask);
  return {index,n,answer,lanes,tiles,time:d.time,speed:d.speed,name:d.name,tip:d.tip};
}
export const levels=designs.map(build);
