// Times name the start of each beat. Several beats can share one camera move.
export const duration = 236;
export const acts = ['The second wake', 'The escape lane', 'Two hands of water'];
export const score = [
  [0, 'The test', 'The key wakes five lamps and flexes the launch fingers. Both silver brakes open in the mirrors, then close together.', 'Look down with the pilot. Hold long enough to count three black vents on each blade.'],
  [8, 'The launch hand', 'The harbour keeper holds us level in its palm beside the bridge. We look left. Two empty hip sockets have the same outline as our brakes.', 'Turn from the keeper’s chest down to the sockets. The gold collars and three slots will have to read twice.'],
  [14, 'Throw', 'The fingers extend out over the bay. We launch off the hand. Blue climbs out on our left.', 'The fingers fall below the nose one after another. Use the red tower to fix the keeper’s position.'],
  [17, 'Give way', 'We spread both brakes to let Blue pass. A yellow fishing boat cuts a clean V in the bay.', 'See the pass and the paired spray in one view. Remember the red pennant.'],
  [26, 'Something rises', 'A second wake runs ahead of the boat. Drops climb the windscreen. Follow one into the sky.', 'The first change in gravity happens at arm’s length.'],
  [34, 'Sky under tension', 'The second wake hooks the cables. The keeper grabs the tower as the sky pulls apart.', 'Keep a tower in sight as the slit opens. Let the pilot look up late.'],
  [44, 'The ocean above', 'The hull of a freighter slides over our heads. A rotating lock is holding an entire sea overhead.', 'Tilt far enough to see the propellers. Let the underside occlude the sun.'],
  [53, 'The high pass', 'A swept wing with one eye dives on Blue. Blue takes the open lane beneath it.', 'Follow the dive. A second pair of lights is already waiting low on the right.'],
  [60, 'The low shot', 'The forked wing fires into that lane. We roll between the shot and Blue.', 'Lead the blue jet with the tracer. Move the canopy across it only after the muzzle lights.'],
  [66, 'One brake out', 'The shot tears the top vent. The left blade sticks open. Drag swings the bridge tower straight at us.', 'Keep the hot notch in the left mirror. The opposite blade is still folded.'],
  [72, 'Match it', 'The pilot pulls the good brake. The tower slides away. We are too low to go over the deck.', 'The right lever moves first. Let the horizon settle a beat later.'],
  [78, 'Under the span', 'A wall of rivets skims the canopy. Blue threads the opening ahead, trailing smoke.', 'One clean pass. Lose the sky entirely under the deck.'],
  [84, 'No lane left', 'The high wing dives again. This time we see the fork waiting. Blue marks a third way through the suspended wake.', 'Follow Blue’s smoke into the vertical. Hold both threats in the lower half.'],
  [92, 'Roll into the wake', 'We roll onto the ceiling. Water folds over the canopy and clears on the other side.', 'Keep the arch upright in frame. The world makes the half turn.'],
  [101, 'A port in the sky', 'A second harbour hangs from the lock. Whole ships ride its teeth. The same wheel we saw through the slit is turning the tide.', 'Travel close beneath one hull. Follow the moving docks down to the axle.'],
  [110, 'The wrong opening', 'Blue tries the gap. The lock advances one tooth and a freighter sweeps it shut. Blue breaks away.', 'Let the mass cross the intended route. Keep the far side of the gap bright.'],
  [117, 'Let it pull', 'We fold just the good blade. The same leftward skid that nearly killed us takes us around the hub.', 'Repeat the bridge drift. This time the pilot initiates it. The hot blade stays out.'],
  [124, 'Offer the lane', 'Blue draws the high wing down the outside. We slip inside Blue’s smoke. The fork commits to the same low shot.', 'Match the silhouettes and screen direction of the first attack. Put the axle beyond the bait.'],
  [131, 'Change the target', 'We throw the right brake. Blue climbs. The pursuer shoots past us into the fork’s shot, directly in front of the axle.', 'Let the tracer travel. Hold on the empty stretch of air between us and the impact.'],
  [138, 'The lock gives', 'The axle shears. The striped tooth breaks loose and the upper sea starts falling through the lock.', 'Keep the broken halves turning at different speeds. Race the flood home.'],
  [144, 'Back at the bridge', 'Through the falling water we spot the keeper. One arm braces the tower. Its launch hand reaches out over the bay.', 'Match the outbound landmark. Gold and White fly out from the empty sockets to meet us.'],
  [149, 'No elevator', 'The striped tooth skims over us. In the mirror, it takes our tail with it. The stick comes all the way back. The nose keeps falling.', 'Give the impact, the pull and the lack of response separate beats. The brakes are still on the wings.'],
  [154, 'Send them home', 'We release both blades to Gold and White. Blue draws a smoke line up to the open hand.', 'The damaged vent goes with Gold. Follow Blue’s climb while the nose keeps falling away.'],
  [158, 'Eject', 'The hand is above our flight path. The pilot grabs the striped handle and pulls.', 'Let the cracked canopy fly away before the seat moves.'],
  [162, 'One breath outside', 'The broken jet plunges into open water. The seat climbs toward the keeper at the bridge.', 'The only exterior view. Keep the seat and the jet in frame until they take separate paths.'],
  [166, 'No canopy', 'Back behind our own hands. Blue and Black dive past. The same five fingers open under us.', 'Reprise the launch in reverse. The roll dies as the palm accelerates to match our fall.'],
  [173, 'The missing pair', 'From the open palm we see the hip sockets. Gold brings the torn blade in first. White locks in its partner.', 'Follow the notch from the hook to the left socket. Two distinct contacts.'],
  [183, 'Pulled sideways', 'The first guard catches the surge. The giant twists toward the bridge. Beneath us, the little yellow boat.', 'Repeat the angle of the damaged cockpit. Frame the red pennant between the legs and the pier.'],
  [191, 'Match it again', 'The other guard opens to match. Both blades bite into the flood. Two white wakes spread around a pocket of still water.', 'Return to level with the machine. Let the hull stay visible inside the V.'],
  [202, 'A roof of rain', 'The tips of the two wakes reach the bridge cables. What unfolded over the harbour comes down as rain.', 'Look back up the same tower. Let sunlight advance across the rain from one side.'],
  [213, 'Five wakes', 'Four jets form up above the fishing boat. Its wake makes the fifth line.', 'Hold back the hand. Give the bay time to become ordinary again.'],
  [224, 'The landing', 'A feather turns in the downwash. Its shadow reaches the glove first.', 'Follow the quill to rest. Leave the last three seconds completely still.']
].map(([start, title, action, direction], i, rows) => ({
  start, title, action, direction, end: rows[i+1]?.[0] ?? duration,
  act: start < 53 ? 0 : start < 144 ? 1 : 2
}));

export const beatAt = time => score.findLastIndex(b => time >= b.start);
export const clock = seconds => String(Math.floor(seconds/60)).padStart(2,'0') + ':' +
  String(Math.floor(seconds%60)).padStart(2,'0');
