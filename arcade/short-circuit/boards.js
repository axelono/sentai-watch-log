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
    name:'Live Wire', tip:'Route through relay 1. Your first move starts the countdown.',
    time:12, speed:1.58, relays:['21'],
    field:['┌┐┌──','││└┘┌','┘└┐─┘','──┐┌│','┌┐└│┘'],
    runs:['03 13 23 22 12 11 21 31 41'], turn:'03 13 23 23 22 12 12 21 31'
  },{
    name:'Blown Fuse', tip:'Hit 1 then 2 around the burns. Swap ordinary wires.',
    time:14, speed:1.53, relays:['20 51'],
    field:['└┐└──┐','│┘#┐└┐','┌#│┘#─','└┐┌#┐│','│└#│┘┘','└─┘└─┘'],
    runs:['01 11 10 20 30 40 41 51 52 53 54'], trade:['10 30','40 52'],
    turn:'01 11 20 30 41 41 51 53 54 54'
  },{
    name:'The Workshop', tip:'Light 1 then 2. Detour to the spare lamp for 500 points.',
    time:15, speed:1.42, relays:['12 20'],
    field:['┌──┘┌┐','│┌┐#─┘','┘│┘┌──','┐└─┘#┐','└#┌│┘│','└─┘└──'],
    runs:['04 03 13 12 11 01 00 10 20 21 22 32 42 52 51'], lamps:'12 20 42',
    trade:['13 32','00 21','11 03'],turn:'04 13 12 11 11 01 00 10 20 20 21 22 32 42 52 51'
  },{
    name:'High Voltage', tip:'Relay 1 doubles the pace. Prepare the far side first.',
    time:14, speed:1.5, relays:['13 21 32'],
    field:['┌─└┌─┘','│┌┐#┌┘','┘│││┘─','┌┘#─┌┘','└┐│┘#┐','┌└─┘└┘'],
    runs:['02 03 13 12 11 21 22 32 42 43 53 54 55'],lamps:'21 43',fast:'13 32',
    trade:['12 42','03 54'],turn:'02 02 03 13 12 11 21 22 32 42 42 43 53 54 55'
  },{
    name:'Twin Currents', tip:'Each colour has its own 1 and 2. Pink starts second.',
    time:18, speed:1.6, relays:['20 42','24 34'],
    field:['┌┐└┘┌─','─┘│#└┘','┌#└─┘┐','─┐┌#┌┘','│┘┘┌┐└','┌└┘└─┘'],
    runs:['01 11 10 20 30 40 41 42 52','04 14 13 23 24 34 44 54'],lamps:'20 24',
    trade:['10 41','23 44','13 54'], turn:'11 10 10 20 30 40 41 42 14 13 23 23 24 44 54'
  },{
    name:'Overcharge', tip:'2 opens clamp 3. Turn 3 live. Overcharge buys 6 seconds.',
    time:17, speed:1.35, relays:['23 31 40!'],
    field:['└┐┌─┘┌┐','┘│└┐#│└','│┘#└┐│┌','┘#┘─│#─','─┐│#┌│┘','┐└┘#┘#┐','#─┘└──┘'],
    runs:['05 04 14 15 25 24 23 33 32 31 21 11 10 20 30 40 50 51 52 62 63'],
    caps:'05 31',fast:'25 50',lamps:'23 40',
    trade:['15 24','11 33','52 20'],turn:'04 14 14 15 25 24 23 33 32 31 21 11 10 10 20 50 51 52 62 63 63'
  },{
    name:'Loose in the Lab', tip:'Blue 1 releases 2. Use Overcharge to freeze both sparks.',
    time:20, speed:1.39, relays:['12 41!', '24 36 64'],
    field:['  ┐─┐  ',' ┘│#└┐ ','└─┘#─┘└','┌#│─┐#┐','┐└┐#┘─┘',' ┐│#└┐ ','  └─┘  '],
    runs:['02 12 22 21 20 30 40 41 51 52 62','04 14 24 25 26 36 46 45 44 54 64'],
    caps:'12 46',fast:'40 24',lamps:'30 41 36 64',
    trade:['22 21','20 51','26 54'],turn:'02 12 22 22 21 20 30 40 51 52 52 62 14 24 25 26 36 46 45 44 44 54 64'
  }
];

// Hard has its own circuit diagrams. Dots are spare copper, spaces are cut
// corners, + is an insulated crossing and ! is a normally clamped relay.
// The digits in each code are x then y, both zero based.
const hard=[
  {
    name:'Induction', tip:'Thread all three relays in order. No timer on this one.',
    time:0, speed:1.32, n:7, burns:'11 23 31 44 52 25 16 56',
    runs:['04 14 13 12 22 21 20 30 40 41 42 43 33 34 35 45 55 54 53 63 62'],
    relays:['12 40 35'], lamps:'12 35 51',
    trade:['14 21','43 54','20 30'],turn:'04 14 13 13 12 22 20 40 40 41 42 43 33 34 35 55 55 53 63 62'
  },{
    name:'Latch Relay', tip:'Relay 2 frees 3. Turn 3 after the brass clamp opens.',
    time:18, speed:1.32, n:7, burns:'00 21 20 40 60 63 34 55 16 46',
    runs:['01 11 12 13 03 04 05 15 25 24 23 33 32 31 41 51 52 42 43 44 54 64 65'],
    relays:['03 25 31! 44'], lamps:'03 25 22 62',
    trade:['11 15','05 32','23 41','42 54'],turn:'01 11 12 13 03 03 04 05 25 24 23 33 33 32 51 52 42 43 44 44 64 65'
  },{
    name:'Figure Eight', tip:'Cross the bridge twice. The two rails run straight through.',
    time:17, speed:1.27, n:7, burns:'02 21 30 44 45 62 15 16', bridges:'33',
    runs:['03 13 23 33 43 53 52 51 41 31 32 33 34 35 36 46 56 55 54 64'],
    relays:['23 51 34 56'], lamps:'51 34 12',fast:'43',
    trade:['53 13','31 52','36 41','54 35'],turn:'03 23 43 51 51 31 31 32 34 36 46 56 55 54 64 64'
  },{
    name:'Changeover', tip:'I exits below II. Cross on the bridge and follow each colour.',
    time:21, speed:1.39, n:8, burns:'02 12 30 33 52 55 36 67 07 73', bridges:'44',
    runs:['01 11 21 22 32 42 43 44 45 46 56 66 76','06 16 15 14 24 34 44 54 64 63 62 61 71'],
    relays:['21 42 46','14 64 61'], lamps:'42 46 14 61 25',
    trade:['22 45','66 32','16 63'],turn:'01 11 21 21 22 42 43 46 46 56 66 06 16 15 14 24 54 64 64 62 61 71'
  },{
    name:'Flyback', tip:'Wind back through the centre. Store a charge at 2 for clamp 3.',
    time:21, speed:1.34, n:8, burns:'02 05 11 23 41 54 61 66 74 37',
    runs:['06 16 26 25 24 14 13 12 22 32 31 30 40 50 51 52 53 43 33 34 35 45 55 65 64 63 62 72'],
    relays:['14 31 53! 35 65'], caps:'31',fast:'24 55',lamps:'14 35 27',
    trade:['26 13','12 51','30 43','33 63'],turn:'06 16 26 25 24 14 14 12 22 32 31 30 40 50 50 52 33 34 35 35 45 55 65 64 62 72'
  },{
    name:'Double Helix', tip:'Weave through both bridges. Each 2 opens its own clamp.',
    time:22, speed:1.43, n:8, burns:'11 03 13 35 45 61 73 67 07 50', bridges:'24 54',
    runs:['02 12 22 23 24 25 26 36 46 56 55 54 53 52 62 72','05 15 14 24 34 33 32 42 43 44 54 64 65 75'],
    relays:['22 36 53!','14 32 65!'], caps:'36 32',fast:'55 44', lamps:'22 14 02',
    trade:['26 12','56 23','52 46','15 43'],turn:'02 12 22 23 25 26 36 55 55 52 62 72 05 15 14 14 34 33 32 42 43 44 64 75'
  },{
    name:'Armature', tip:'Three bridges, two clamps. Save a charge for the return trip.',
    time:23, speed:1.29, n:9, burns:'02 11 13 16 30 33 36 42 43 45 38 66 82 86', bridges:'24 54 73',
    runs:['04 14 24 34 44 54 64 74 73 72 71 61 51 41 31 21 22 23 24 25 26 27 37 47 57 56 55 54 53 52 62 63 73 83'],
    relays:['14 71! 22 47! 55 83'], caps:'14 22', fast:'31 55', lamps:'64 51 83',
    trade:['74 34','21 72','27 41','57 26','52 37','62 56'],turn:'04 14 34 44 64 74 74 72 61 51 31 21 21 22 23 25 26 27 27 57 57 56 55 53 52 62 62 63 63 83'
  },{
    name:'Lightning Seal', tip:'Cross the two halves. Power both 2s to release the final clamps.',
    time:26, speed:1.38,
    field:['   ...   ','  .....  ',' ..#.... ','....#....','.#.#.+..#','...#.....',' ..#.... ','  .....  ','   ...   '],
    runs:['03 13 12 22 21 31 30 40 50 51 52 53 54 55 56 66 65 75 85','05 15 16 26 27 37 38 48 58 57 47 46 45 44 54 64 63 62 72 73 83'],
    relays:['12 30 52! 56','16 38 45! 62'],caps:'30 38',fast:'55 64',lamps:'12 16 56 62',
    trade:['13 40','21 53','50 31','66 75','15 48','27 46','58 37','72 63'],
    turn:'03 13 12 12 22 21 30 51 55 56 56 66 65 75 85 05 15 16 26 27 38 48 57 47 47 44 64 62 72 73 83'
  }
];

function build(d,index,isHard=false) {
  const n=d.n??d.field.length;
  const at=code=>Number(code[0])+Number(code[1])*n;
  const list=str=>str?str.split(' ').map(at):[];
  const lamps=list(d.lamps),fast=list(d.fast),caps=list(d.caps);
  const burns=list(d.burns),bridges=list(d.bridges);
  const field=d.field?.join('')??'.'.repeat(n*n);
  const tiles=Array.from(field,(c,i)=>{
    const kind=c===' '?'cut':c==='#'||burns.includes(i)?'burn':c==='+'||bridges.includes(i)?'bridge':
      lamps.includes(i)?'bulb':fast.includes(i)?'boost':caps.includes(i)?'cap':'wire';
    // Spares stay put between attempts. A reset always restores the same inventory.
    const spare=[3,10,6,12,5,9,10,6,5,12,3][(i*7+Math.floor(i/n)*3+index)%11];
    return {mask:kind==='burn'||kind==='cut'?0:kind==='bridge'?15:masks[c]??spare,kind};
  });
  const answer=Array(n*n).fill(0);
  const dir=delta=>delta===1?E:delta===-1?W:delta===n?S:N;
  const lanes=d.runs.map((str,id)=>{
    const run=list(str),relays=list(d.relays?.[id]);
    d.relays?.[id].split(' ').forEach((code,j)=>{
      tiles[at(code)].relay={id,order:j+1,clamp:code.endsWith('!')};
    });
    run.forEach((i,j)=>{
      const input=j===0?W:dir(run[j-1]-i);
      const output=j===run.length-1?E:dir(run[j+1]-i);
      answer[i]|=input|output;
      tiles[i].mask=answer[i];
    });
    return {id,from:run[0],to:run.at(-1),relays};
  });
  for(const swap of d.trade||[]){
    const [a,b]=list(swap);
    [tiles[a].mask,tiles[b].mask]=[tiles[b].mask,tiles[a].mask];
  }
  for(const i of list(d.turn))tiles[i].mask=rotate(tiles[i].mask);
  // A clamp keeps its live adjustment short and predictable on a phone.
  for(const [i,t] of tiles.entries())if(t.relay?.clamp)t.mask=rotate(rotate(rotate(answer[i])));
  return {index,n,answer,lanes,tiles,time:d.time,speed:d.speed,name:d.name,tip:d.tip,hard:isHard};
}
export const levels=designs.map((d,i)=>build(d,i));
export const hardLevels=hard.map((d,i)=>build(d,i,true));
