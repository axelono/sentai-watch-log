import {pilot} from './pilot.js';
import {renderer} from './render.js';
import {film,chapters,duration,actsAt} from './film.js';
import {deck} from './deck.js';
import {overlay,instruments} from './cockpit.js';

import {playback} from './playback.js';
import {outside,backInSeat} from './controls.js';

playback({duration,chapters,actsAt,film,renderer,draw(run,world,clock,size,hud,visor){
    const f=run(clock,size);
    overlay(hud,f,size);
    const front=clock<outside || (clock>backInSeat && clock<173.3) || clock>=216;
    visor.hidden=clock>=outside;
    if(front){
      const depth=world.foreground(clock<outside?instruments(f):null);
      if(clock<outside)deck(world,f,depth);
      pilot(world,f,size,depth);
    }
    world.present(front);
}});
