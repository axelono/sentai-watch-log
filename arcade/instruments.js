// Static cartridge faceplates. Repaint on opening a dialog, including
// when play is paused, without running a second clock or animation loop.
function circuit(lit,fault){
  const light=fault?'#ff9675':'#ffcd65';
  const lamps=Array.from({length:8},(_,i)=>{
    const on=i<lit,blown=fault&&i===lit;
    const hue=blown?light:on?'#ffe58b':'#76543a';
    return `<g transform="translate(${208+i*20} 43)">
      <path d="M-10 0h20M0 -17v7" stroke="${hue}" stroke-width="2"/>
      <rect x="-8" y="-11" width="16" height="22" rx="3" fill="#100f14" stroke="#99734a"/>
      <path d="M-5 -7h10v14h-10z" fill="${blown?'#97332a':on?'#ffac25':'#3c3026'}"/>
      <path d="${blown?'M-4 -5l8 10m-8 0l8 -10':'M-3 -6v12h6v-12z'}" fill="none" stroke="${hue}" stroke-width="2"/>
      ${on?'<rect x="-6" y="-8" width="12" height="16" rx="2" fill="#ffcc5660" class="phosphor"/>':''}
    </g>`;
  }).join('');
  return `<g stroke="#bb793b" fill="none" stroke-width="1.5">
    <path d="M9 24h13l8 8h31m-52 12h16l9 -9h27M9 49h17l8 -8h27"/>
    <path d="M197 21h139l9 9h30M198 57h150l8 -8h19"/>
    <path d="M41 6l24 14v28l-24 14-24-14V20z" fill="#7c4b23" stroke="#ffd77d"/>
    <path d="M41 10l20 12v24L41 58 21 46V22z" fill="#0d273d" stroke="#ffab4b"/>
    <path d="M45 15L27 37h12l-5 16 20-24H42z" fill="${light}" stroke="#fff3bf" stroke-linejoin="round"/>
  </g>${lamps}`;
}
function genome(lit){
  // The orbital eye opens into a flower when the last lock is alive.
  const point=(j,side)=>[201+7.7*j,40+side*12*Math.sin(j*Math.PI/6.8)];
  let rungs='',strands='';
  for(let i=1;i<=21;i++){
    const [x,y]=point(i,1),[,v]=point(i,-1);
    const on=i<=lit;
    rungs+=`<path d="M${x} ${y}V${v}" stroke="${on?'#ffe293':'#366e70'}" stroke-width="2.2"/>`;
    for(const side of [-1,1]){
      const hue=on?(side===1?'#aaffdf':'#53d8ff'):'#468986';
      strands+=`<path d="M${point(i-1,side)}L${point(i,side)}" stroke="${hue}" stroke-width="2.5"/>`;
    }
    if(on)rungs+=`<circle cx="${x}" cy="${y}" r="2.8" fill="#baffe4"/>`;
  }
  const spokes=Array.from({length:16},(_,i)=>
    `<path transform="rotate(${i*22.5} 40 34)" d="M40 10v5m0 6v4" stroke="${i%2?'#5eceac':'#b9ffe1'}" stroke-width="2"/>`).join('');
  return `<path d="M8 34h60m126 6h177M192 18h179m-179 42h179" stroke="#34716d" stroke-dasharray="3 3"/>
    <g fill="#062929" stroke="#67eac1"><circle cx="40" cy="34" r="25"/>
    <path d="M12 34Q40 2 68 34Q40 66 12 34Z" fill="#103e40" stroke-width="2"/>
    <circle cx="40" cy="34" r="15" fill="${lit===21?'#e2bb51':'#198980'}"/></g>
    ${spokes}<circle cx="40" cy="34" r="8" fill="#031922"/><circle cx="36" cy="30" r="3" fill="#d5ffed"/>
    ${rungs}${strands}`;
}
export function faceplate(kind,count,fault=false){
  const lab=kind==='bioman';
  const label=lab?'Bioman':'Denziman',unit=lab?'eyes living':'circuits online';
  const readout=String(count).padStart(2,'0')+'/'+(lab?'21':'08');
  return `<div class="instrument" role="img" aria-label="${label}, ${readout} ${unit}">
    <svg viewBox="0 0 384 68" aria-hidden="true" focusable="false">
      ${lab?genome(count):circuit(count,fault)}
      <text x="75" y="25" class="serial">${lab?'02 / BIOMAN':'01 / DENZIMAN'}</text>
      <text x="74" y="51" class="caption">${lab?'ONE CELL':'SHORT CIRCUIT'}</text>
      <text x="368" y="18" text-anchor="end" class="serial">${lab?'LIVING':'ONLINE'} ${readout}</text>
    </svg>
  </div>`;
}
