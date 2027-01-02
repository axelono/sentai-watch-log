// The artwork is authored against the original 12 fps timeline. The player cuts
// between its poses at 24 fps; raster reels still select whole atlas cells.
const sourceFps=12;
const sourceSeconds=96;
export const fps=24;
const reels=await (await fetch(new URL('./chapters.json',import.meta.url))).json();
let nextFrame=0;
let nextAtlasCell=0;
export const chapters=reels.map((reel,index)=>{
  const sourceCount=((reels[index+1]?.sec ?? sourceSeconds)-reel.sec)*sourceFps;
  const first=nextFrame;
  nextFrame+=reel.seconds*fps;
  const atlasStart=nextAtlasCell;
  if(reel.shot===undefined) nextAtlasCell+=sourceCount;
  return {...reel,first,sec:first/fps,sourceCount,atlasStart};
});
export const total=nextFrame;

export function sceneAt(frame){
  const chapter=chapters.findLast(item=>frame>=item.first);
  const progress=(frame-chapter.first)/(chapter.seconds*fps-1);
  const [start,end]=chapter.trim ?? [0,1];
  const u=start+(end-start)*progress;
  const elapsed=u*(chapter.sourceCount-1);
  const pose=chapter.shot===undefined ? chapter.from+(chapter.to-chapter.from)*u : 0;
  return {chapter,u,elapsed,pose,atlasCell:chapter.atlasStart+Math.round(elapsed)};
}
