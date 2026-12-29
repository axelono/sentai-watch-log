// Seconds on the flight clock. The pilot, mirror inserts, hinge rig and
// navigation all read the same state, even when seeking into the accident.
import {ease,pulse,bell} from './math.js';
export const jam=66, tailStrike=150.5, outside=162, backInSeat=166;
export const crossingIn=99, crossingOut=144;
export const pickup=s=>s<0?154.1:155.35;
export const docking=s=>s<0?177.4:181.6;
export function controls(t,{damage=true,correct=true}={}){
  const check=pulse(t,5.16,5.85,6.88,7.68)+pulse(t,17.4,18.27,20.68,21.7);
  const left=damage?ease(t,jam,jam+.42):0;
  const match=correct?ease(t,72.28,73.41):0;
  const right=left*match*(1-pulse(t,117.41,118.63,131.71,132.49));
  const shear=ease(t,tailStrike,tailStrike+.25);
  const pull=pulse(t,151.91,152.78,153.5,154.12);
  const grip=pulse(t,149.6,151.76,153.6,154.25);
  const release=s=>ease(t,pickup(s),pickup(s)+1.31);
  const extension=s=>s<0?check+left:check+right;
  const blade=s=>extension(s)*(1-release(s));
  const flaps=s=>ease(t,s<0?183:191,s<0?186.5:194.5)*(1-ease(t,205,212));
  const asymmetric=flaps(-1)-flaps(1);
  const handoff=pulse(t,153.45,154.15,155.51,156.66);
  return {check,left,right,match,shear,pull,grip,extension,release,blade,flaps,asymmetric,handoff,
    lever:pulse(t,70.25,72.1,75,76.64)+pulse(t,116.11,117.37,119.61,120.91)+pulse(t,130,131.46,133.65,134.64),
    mirror: pulse(t,66.63,67.5,68.64,69.64)*.79 + pulse(t,149.56,150.18,151.35,151.97),
    shock:bell(t,jam,.28)+bell(t,tailStrike,.23)+.61*bell(t,134.8,.42)};
}
