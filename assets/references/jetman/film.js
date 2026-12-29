import {crossingIn,crossingOut} from './controls.js';
import {score} from './boards/score.js';
import {crossing} from './breach.js';
import {weather} from './weather.js';
import {rescue,rescueCamera} from './last.js';
import {norm,mix,lerp,bell,ease,pulse} from './math.js';
import {flight,flightCamera} from './flight.js';

export {duration} from './boards/score.js';
export const actsAt=[1,2].map(n=>score.find(beat=>beat.act===n).start);
export const chapters=score.map(({start,title})=>[start,title]);
const dawn=[[.065,.18,.43],[.97,.61,.44],[1,.76,.48],[.38,.16,1]];
const noon=[[.03,.22,.48],[.6,.85,.95],[1,.93,.78],[.51,.31,.81]];
const fold=[[.08,.061,.28],[.32,.39,.69],[.64,.82,1],[-.46,.26,.79]];
const mirror=[[.032,.014,.16],[.99,.32,.39],[1,.55,.37],[-.46,.15,.93]];
const sunset=[[.147,.089,.37],[1,.51,.34],[1,.67,.34],[.14,.111,1]];
const between=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function sky(t){
  let a=between(dawn,noon,ease(t,13,38));
  a=between(a,fold,ease(t,34,53));
  a=between(a,mirror,pulse(t,98,102,142,144));
  a=between(a,sunset,ease(t,197,218));
  const [zenith,horizon,daylight,s]=a;
  s[2]=mix(s[2],-1,ease(t,191,212));
  const ceiling= t>=crossingIn&&t<crossingOut ? 30000 : 520+29480*(1-ease(t,48,51)+ease(t,198,216));
  const surge=bell(t,200.21,1.2);
  const crossing=bell(t,crossingIn,1.34)+bell(t,crossingOut,.94);
  return {sun:norm(s),zenith,horizon,daylight,ceiling,density:.00046+crossing*.006,
    grade:[crossing*.08+surge*.12,crossing*.14+surge*.21,crossing*.15+surge*.28,.55*(1-ease(t,0,1.28))]};
}
export function film(w,light) {
  return (t,size)=>{
    const portrait=size.w<size.h;
    const f={time:t,light,portrait,...sky(t),...(t>=crossingOut ? rescueCamera(t,portrait) : flightCamera(t,portrait))};
    w.begin(f);
    if(t>=crossingOut)rescue(w,f);
    else flight(w,f);
    crossing(w,f);
    weather(w,f);
    w.endWorld();
    return f;
  };
}
