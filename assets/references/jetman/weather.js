// The rising sea leaves water in the air in the first two acts. The arrest
// of the rotating sky reverses every drop in the third.
import {PI,tau,rand,cos,sin,abs,max,min,pulse,bell,ease,mix,step,exp,rot,add,point,join,norm,sub} from './math.js';
import {beam} from './aircraft.js';

export function weather(w,f){
  const {time:t, camera:C,light}=f;
  const vortex=pulse(t,191.7,198.1,201.4,207);
  const catchMist=bell(t,167.3,1.7), frost=bell(t,106,3.2)+bell(t,146,2.24);
  const lift=pulse(t,49,55,101,106);
  const down=pulse(t,197.3,203,208.3,215);
  const tail=pulse(t,210,216,223,230);
  const foam=bell(t,32.7,1.75)+bell(t,83.2,1.46)+bell(t,102.86,1.68);
  const wing=bell(t,140.65,.75)+bell(t,33,.65);
  if(vortex>0) {
    const center=[0,0,13239];
    for(let i=0;i<(light?9:15);i++){
      const spin=1.05*i+rand(i)*.42+min(5,t-193)*.81;
      const k=i%2;
      const r=(163+rand(i+312)*148)*vortex;
      const flow=(u)=>{
        const a=spin-2.4*u;
        return [center[0]+cos(a)*r*(.55+u*.66),85+434*u,center[2]+sin(a)*r*(.55+u*.66)];
      };
      for(let j=0;j<18;j++){
        const v=j/18;
        const p=flow(v);
        if(!w.visible(p,54))continue;
        const col=k?0x46d7ff:0xffac5e;
        const alpha=vortex*(.27+.69*bell(v,.78,.19));
        w.sprite(p,88,154,col,alpha*.29);
        if(vortex>.17)beam(w,p,flow(v+1/18),1.22*vortex,col,alpha);
        for(let l=0;l<3;l++){
          const q=(v+(t*.52+rand(l+63*i))%1)%1;
          const pp=flow(q);
          w.sprite(pp,11,18,0xcafaff,vortex);
        }
      }
    }
  }
  // Concentric breaking crests beneath the machine.
  for(const start of [167.28,181.6,187.6,197.14,201.3,204.4]) {
    const d=t-start;
    if(d<0||d>3.3)continue;
    const p=start===181.6||start===187.6 ? [start===181.6?-24:24,143,13306] : [0,start===167.28?209:12,13222];
    const r=(start===181.6||start===187.6?22:149)*d;
    for(let j=0;j<44;j++){
      const a=tau*j/44;
      const q=add(p,[cos(a)*r,9*d+3*rand(j),sin(a)*r]);
      const u=r*.3+2;
      w.sprite(q,u,u*(.31+rand(j+44)*.3),0xb7ebff,.69*(1-d/3.3),3,0,false);
    }
  }
  if(catchMist+foam+frost>.02) {
    const v=catchMist*.38+foam*.49+frost*.65;
    for(let j=0;j<36;j++){
      const a=rand(j*13)*tau,d=(rand(7*j)+t*.55)%1;
      const x=cos(a)*24,z=98*(1-d);
      const p=point(C,[x,sin(a)*14+Math.sign(sin(a))*5,z]);
      w.sprite(p,24,13,0xbbddff,v*(1-d),j%2,a);
    }
  }
  if(wing>.02)for(let j=0;j<42;j++){
    const k=(rand(971+j)+t*3)%1;
    const p=point(C,[(j%2?-1:1)*(1.66+rand(j+182)*3),rand(j)*4-1.4,k*6]);
    w.sprite(p,.56,.045,t>100?0xff882b:0x88edff,wing,3,rand(j+241)*2-1,true);
  }
  if(lift+down+tail<.01)return;
  for(let i=0;i<(light?78:128);i++){
    const v=rand(i+70),r=24+73*rand(607+i);
    const life=(v+t*(.6+.48*rand(i+4)))%1;
    const p=point(C,[r*(rand(i+99)-.5)*2,(life-.5)*r*1.31*(lift?1:-1),r]);
    const alpha=(lift*.37+down*.98+tail*.66)*sin(PI*life);
    if(tail)w.sprite(p,r*.029,r*.031,0xffcf92,alpha);
    else w.sprite(p,r*.0038,r*(lift?.051:.156),0xa6eafa,alpha,3,f.bank-.04,true);
  }
}
