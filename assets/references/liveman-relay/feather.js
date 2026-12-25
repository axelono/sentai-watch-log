// Pinned official Rive player. The artboard and its three keyed joints are local.
const runtime = 'https://cdn.jsdelivr.net/npm/@rive-app/canvas-lite@2.59.0/';
export async function feather(canvas) {
  if (!window.rive) await new Promise((resolve,reject)=>{
    const script = document.createElement('script');
    script.src=runtime+'rive.js'; script.onload=resolve;
    script.onerror=()=>reject(new Error('Could not load the Rive player. Check your connection and retry.'));
    document.head.append(script);
  });
  rive.RuntimeLoader.setWasmUrl(runtime+'rive.wasm');
  const player = await new Promise((resolve,reject)=>{
    const instance = new rive.Rive({
      src:'feather-lock.riv',canvas,autoplay:false,animations:'Unfold',
      onLoad:()=>resolve(instance),
      onLoadError:()=>reject(new Error('Could not open the Rive key.')),
    });
  });
  return frame=>player.scrub('Unfold',frame/12);
}
