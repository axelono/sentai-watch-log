// Frame offsets in the 12 fps cut. Key and installation poses retain their original coordinates.
export const fps = 12;
export const total = 96 * fps;
export const chapters = await (await fetch(new URL('./chapters.json',import.meta.url))).json();

export function sceneAt(frame) {
  const index=chapters.findLastIndex(chapter=>frame>=chapter.sec*fps);
  const chapter=chapters[index];
  const end=(chapters[index+1]?.sec ?? 96)*fps;
  const elapsed=frame-chapter.sec*fps;
  const u=elapsed/(end-chapter.sec*fps-1);
  return {chapter,elapsed,u,pose: chapter.from===undefined ? 0 : chapter.from+(chapter.to-chapter.from)*u};
}
