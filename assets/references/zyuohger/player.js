import {renderer as build} from '../jetman/render.js';
import {playback} from '../jetman/playback.js';
import {film,duration,chapters} from './film.js';
import * as programs from './light.js';

playback({actsAt:[43,99],duration,chapters,film,renderer:(canvas,light)=>build(canvas,light,programs),
  draw(run,w,t,size,hud,visor){
    visor.hidden=true;
    run(t,size);
    w.present(false);
  }
});
