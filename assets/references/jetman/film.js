import {crossing} from './breach.js';
import {weather} from './weather.js';
import {rescue,rescueCamera,brakes} from './last.js';
import {PI,abs,max,rot,add,sub,mul,norm,mix,lerp,bell,ease,pulse} from './math.js';
import {flight,flightCamera,passage,returnTime} from './flight.js';

export const duration=236;
export const chapters=[[0,'Ignition'],[10,'Catapult'],[29,'Harbor run'],[46,'Sky fracture'],[63,'The hunt'],[81,'Underpass'],[89,'Negative G'],[104,'Crossing'],[115,'Tide wheels'],[125,'The shipyard'],[136,'Air brakes'],[146,'Breakout'],[158,'Free fall'],[167,'The catch'],[180,'Hip guards'],[199,'Hold the horizon'],[218,'Red feather']];
const dawn=[[.065,.18,.43],[.97,.61,.44],[1,.76,.48],[.38,.16,1]];
const noon=[[.03,.22,.48],[.6,.85,.95],[1,.93,.78],[.51,.31,.81]];
const fold=[[.08,.061,.28],[.32,.39,.69],[.64,.82,1],[-.46,.26,.79]];
const mirror=[[.032,.014,.16],[.99,.32,.39],[1,.55,.37],[-.46,.15,.93]];
const sunset=[[.147,.089,.37],[1,.51,.34],[1,.67,.34],[.14,.111,1]];
const between=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function sky(t){
  let a=between(dawn,noon,ease(t,15,42));
  a=between(a,fold,ease(t,46,62));
  a=between(a,mirror,pulse(t,106,111,145,146));
  a=between(a,sunset,ease(t,197,218));
  const [zenith,horizon,daylight,s]=a;
  s[2]=mix(s[2],-1,ease(t,191,212));
  const ceiling= t>=106&&t<146 ? 30000 : 520+29480*(1-ease(t,59.4,61.2)+ease(t,198,216));
  const surge=bell(t,200.21,1.2);
  const crossing=bell(t,106,1.34)+bell(t,146,.94);
  return {sun:norm(s),zenith,horizon,daylight,ceiling,density:.00046+crossing*.006,
    grade:[crossing*.08+surge*.12,crossing*.14+surge*.21,crossing*.15+surge*.28,.55*(1-ease(t,0,1.28))]};
}
export function film(w,light) {
  return (t,size)=>{
    const portrait=size.w<size.h;
    const f={time:t,light,portrait,...sky(t),...(t>=returnTime ? rescueCamera(t,portrait) : flightCamera(t,portrait))};
    w.begin(f);
    if(t>=returnTime)rescue(w,f);
    else {flight(w,f);brakes(w,f);}
    crossing(w,f);
    weather(w,f);
    w.endWorld();
    return f;
  };
}
