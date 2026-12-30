import {car,step,Hz} from './race.js';

// Motor club laps. Each letter holds real controls for 200 ms. Lowercase
// adds the brake, _ brakes straight. Both ink and practice use this drive.
const runs=[
  '....R..RRR.RRRRRR..RRR.Rr.RRRRRR..R',
  'L.R...RR.RRRrR.lL.LRRrRRR.R.LLLLRRrRR.R.R.RRR.R',
  '.....RRR.....rRRrRRR.Ll.LLlRRRrRRRRlLLRRrR.RRR',
  '.LR.....RRrRRR._LLlL.RrRrRR.L..LL..RRrRRR.RrLlLLRRRrRR.R.R',
  '......R.RRRRRL.LlLL.rRrRRR...LLL..rrRrRLLLLRrRRR.R..R',
  '.L.R..RrRR.LlL.rRrR.LLLLL_RRrR.RLlLR.rRRRRLL.RrR.LR',
];
const notes=[
  ['Turn in gently and let the spring pull you out.','Hold a long right arc around the rubber.','Unwind across the bottom of the page.','Tap the brake for a tighter line by the pencil.','Finish the curve early. Roll straight across the flag.'],
  ['Start wide. Turn right just before the rubber.','Flick left, then right. Avoid the folded tip.','Ease left before you reach the pencil.','Brake on entry and hug the inside of the U.','Open up the last bend to let the spring go.'],
  ['Catch red on the ruler. Let the spring pull you across.','Brake off the wood. Turn inside the rubber.','Point left early. Hold the turn through the fold.','Brake before swinging back past the pencil.','Turn in early to avoid running wide at the top.'],
  ['Brake at the pencil. Stay inside the first corner.','Brake straight, hook left, then steer back right.','Keep a little room to swing left around the hump.','Make a tight right and set up the next hairpin.','Turn left, then brake into the final right.'],
  ['The first spill slides. Hit red to clear the next one.','Brake left into the notch. Swing wide of the fold.','Aim left across the blunt end of the ruler.','Brake off the ruler and hold right to recover grip.','Change direction early to miss the last rubber.'],
  ['Tap the brake as you enter the first point.','Brake in two taps. Cut inside the pencil.','Turn hard right and unwind by the rubber.','Go around the fold. Avoid the ink on the exit.','Turn left, then hold right to round the top point.']
];
export function lesson(t){
  const v=car(t),frames=[],starts=[],marks=[];
  // Keep a small lead-in for corners that straddle the coloured boundary.
  for(const key of runs[t.index]){
    const brake='lr_'.includes(key),turn='Ll'.includes(key)?-1:'Rr'.includes(key)?1:0;
    for(let j=0;j<Hz/5&&!v.finished;j++){
      const {x,y,a,speed,stars,ruler,kick,spring,best,stain,snap,repelled}=v;
      frames.push({x,y,a,speed,stars,ruler,kick,spring,best,stain,snap,repelled,turn,brake});
      const i=v.splits.length;
      step(t,v,turn,brake);
      if(v.stars!==stars)marks[i]=v.ticks-1;
    }
  }
  for(let i=0;i<5;i++)starts.push(Math.max(0,(v.splits[i-1]||0)-Hz*.8));
  return {frames,marks,starts,splits:v.splits,notes:notes[t.index]};
}
// Rebuild the exact approach including steering lag, spring and ink state.
// Practice cars never go through the personal-best path.
export function approach(t,book,section){
  const v=car(t);
  for(let j=0;j<book.starts[section];j++){
    const {turn,brake}=book.frames[j];
    step(t,v,turn,brake);
  }
  return v;
}
export const sectionTime=(splits,i)=>splits[i]-(splits[i-1]||0);
export const starCount=bits=>bits.toString(2).split('1').length-1;
