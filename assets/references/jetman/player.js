import {pilot} from './pilot.js';
import {renderer} from './render.js';
import {film,chapters,duration} from './film.js';
import {deck} from './deck.js';
import {overlay,instruments} from './cockpit.js';

import {playback} from './playback.js';

playback({duration,chapters,film,renderer,draw(run,world,clock,size,hud,visor){
    const f=run(clock,size);
    overlay(hud,f,size);
    const front=clock<153.1 || (clock>156.5 && clock<169) || clock>=216;
    visor.hidden=clock>=153.1;
    if(front){
      const depth=world.foreground(clock<153.1?instruments(f):null);
      if(clock<153.1)deck(world,f,depth);
      pilot(world,f,size,depth);
    }
    world.present(front);
}});
