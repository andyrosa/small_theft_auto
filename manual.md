# Small Theft Auto Player Manual

Small Theft Auto is a third-person 3D driving and city sandbox game set on a coastal island with traffic, pedestrians, timed delivery missions, police pursuits, and an elevated practice raceway.

## Requirements

- Web browser with WebGL 2 and hardware acceleration enabled. If WebGL 2 is unavailable or the graphics context is lost, the game displays an error panel instead of starting.
- Web Audio API support for procedural engine sound, sirens, effects, and car radio. The game remains playable with sound disabled if audio initialization fails.
- Keyboard and mouse on desktop, or a touch screen on mobile and tablet devices.
- Access via https://andyrosa.github.io/small_theft_auto/ or by opening `index.html` directly in a browser.

## Starting and Demo Mode

On load, the game starts in Demo mode, playing a repeating scripted chase along the south shore road. A sports car races east while two police cruisers pursue from the southwest corner turn and a third police cruiser joins from a side street.

- Camera schedule in Demo mode: chase view from ahead of the car at 0 seconds, aerial view at 5.5 seconds, and a fixed roadside camera on the seawall side at 8 seconds.
- Looping: a demo run ends and restarts after every chasing vehicle passes the roadside camera or after 30 seconds.
- Character appearance: in Demo mode, the bottom bar shows `Gent` / `Dame` and `Milk` / `Chocolate` skin tone buttons on the same line as `Play`, where mouse movement does not move the character. To change the appearance during live play, click `Restart` or press `R` to return to Demo mode. The selection persists in `localStorage` across page reloads and restarts.
- Starting live play: click or tap `Play`, or press any key except `M`, `N`, or `L`. Pressing `M` (or tapping `Sound` on a touch screen) activates or mutes audio, pressing `N` changes the radio song, and pressing `L` (or clicking/tapping `Night` / `Day`) toggles day and night while keeping Demo mode active.
- Returning to Demo mode: press `R` or tap `Restart`.
- Updates: the game checks for a newly published version whenever it starts Demo mode, at most once a minute, and whenever its tab or app comes back into view. When a new version exists, the game reloads itself in Demo mode; during live play it waits until the next return to Demo mode.

## The Island

The playable city forms a 10-by-5 city-block grid surrounded by a 43-foot (13 m) perimeter deck, a 2.4-foot (0.72 m) seawall parapet, a sloping sandy beach, shallow turquoise reef water, and deep ocean.

- City district: the western 8 by 5 city blocks hold sidewalks, crosswalks, corner streetlamps, parks with trees, 6.0-foot (1.8 m) narrow alleys on alternating blocks, and taller buildings downtown in the center of the island.
- Landmarks: downtown, a cream stone palace tower with corner turrets, an octagonal tower, a stepped dome, and a lit lantern rises about 230 feet (70 m), far above the rest of the skyline. On the south beach, the five fingertips of a giant concrete hand rise up to 20 feet (6 m) out of the sand.
- Practice raceway: the eastern 2 by 5 city blocks contain an oval raceway with red-and-white rumble curbs, dashed center lines, a grass infield, and a checkered start/finish strip on the west straightaway. The north end rises up to a 25-foot (7.6 m) elevation and the south curve tilts at an 18-degree bank.
- Offshore islets: five small sand-and-grass islets sit in the water beyond the main island beach.
- World population: 30 parked cars (including the starter car across the road from the starting sidewalk), 54 moving traffic cars, 42 walking pedestrians (a mix of `Gent` and `Dame` models with `Milk` and `Chocolate` skin tones), and 8 parked police cruisers stationed around the city. Ten percent of non-starter cars spawn as sports cars on each run.

## On Foot, Ocean, and Islets

The player begins on the west sidewalk facing east across the street toward the parked starter car.

- Movement speeds: walking forward moves at 12 mph (5.4 m/s), walking backward moves at 9.0 mph (4.0 m/s), and sprinting forward moves at 22 mph (9.8 m/s).
- Ocean wading and drowning: walking past the seawall parapet leads down the beach slope and into the ocean up to 1.5 miles (2.4 km) from the island edge. When the ground lies more than 5.8 ft (1.8 m) below the water surface, an `Air` countdown appears in the top-left panel. Remaining underwater for 20 seconds triggers `WASTED`. Underwater, the camera follows below the surface, where the view fades into blue-green murk beyond about 100 ft (30 m).
- Islet auto-jump: walking forward toward an offshore islet automatically jumps onto its higher sand or grass surface.
- Vehicle impacts on foot: a moving car launches an on-foot player into the air, followed by a brief recovery delay after landing. A closing impact speed of 25 mph (11 m/s) or higher triggers `WASTED`.

## Vehicles and Driving

The player can enter any non-wrecked vehicle moving slower than 45 mph (20 m/s) from within 14 ft (4.3 m). Exiting a vehicle requires slowing below 18 mph (8.0 m/s) (or sitting in a totaled wreck) with clear space beside or behind the car.

| Vehicle Class | Top Speed | Tire Grip | Max Steering Lock | Engine Audio |
| --- | --- | --- | --- | --- |
| Family sedan (traffic, parked, police) | 100 mph (45 m/s) | 0.9 g | 29 degrees | 3-speed gearbox |
| Sports car (10% of fleet, Cheat car) | 150 mph (67 m/s) | 1.2 g | 27 degrees | 6-speed gearbox |

- Reverse gear reaches up to 30 mph (13 m/s) in a family sedan and 35 mph (16 m/s) in a sports car.
- Steering and handbrake: steering lock narrows as speed rises, and full lock asks the front tires for 1.5 times their grip, so about two-thirds steering input turns the car as tightly as its tires allow. Steering past that point slides the front tires (understeer): the car turns up to 20% less sharply and scrubs speed at up to 0.3 g, so a steady partial input turns tighter than full lock at speed. A held steering key turns the wheel the way hands do: within 0.15 s to a gentle turn at about two-thirds of the grip limit, then slowly tighter, reaching the grip limit after about 1.2 s and full lock after about 2.9 s; a released key returns the wheel to center within 0.25 s. A short hold turns quietly, and a key held through a long corner slides the front tires and squeals. Holding the handbrake locks the rear wheels, which slide at 80% of their grip while the front wheels still roll and steer at full lock. With the steering and the car straight, the handbrake slows the car at about 0.3 g in a straight line. Steering swings the car's tail out: the rotation builds over about a second, to about 2 rad/s at full steering, and continues after the steering is centered, because the locked rear tires cannot stop it; steering the other way slows it and then turns the car the other way. Releasing the handbrake restores rear grip and straightens the heading toward travel. The tires change the car's rotation rate by at most about 6.5 rad/s per second on the family car and 8.7 rad/s per second on the slick car, so a spin fades over a fraction of a second instead of stopping or reversing at once. Above 3 m/s the tires squeal while the front tires slide, the car drifts, the brakes work near the tires' grip limit, or the handbrake locks the rear wheels; the squeal grows louder as the slide grows, and tires within grip or off the ground are silent. The brake key and the touch joystick pulled down press the brake gradually: 0.3 g at once, building to the full 1.0 g over about 0.9 s, so a short press slows quietly. Braking squeals once it uses 70% of the grip, about 0.4 s into a held brake on the family car and 0.7 s on the slick car. Braking harder than the grip locks the wheels: the car slides at 80% of the grip, the front wheels do not steer, and the tires squeal fully until the brake is released. The family car's 1.0 g brakes exceed its 0.9 g tires, so it locks after about 0.75 s of held brake; the slick car never locks in a straight line and squeals at up to about half volume. Steering uses part of the grip, so braking in a turn squeals and locks sooner. The throttle key and the touch joystick pushed up open the throttle over 0.4 s and close it over 0.2 s. At full throttle from a standstill the drive wheels spin and squeal briefly: faintly for about 0.4 s on the family car, and loudly for about 0.8 s on the slick car. Spinning wheels push at 80% of the grip, so a gentler start is silent. The mouse pedal presses the brake and throttle fully at once.
- Raceway slopes and banking: climbing or descending the raceway slopes alters speed, and driving onto the banked curve assists turning.
- Air time: a car leaves the ground where the road falls away faster than gravity, such as the outer edge of the raised north end of the raceway above about 12 mph (5.6 m/s), and flies with no steering, throttle, or brakes until it lands. An airborne car passes over people, cars, the seawall parapet, buildings, and tree trunks that are lower than it, and it can land on and drive off a roof. Getting out in the air or on a roof is a fatal bail-out.
- Driving into the sea: a car stops at the seawall parapet unless it flies over it. On the beach side, a car can drive into the ocean, where water deeper than 2.3 ft (0.7 m) floods the engine, totals the car without a fine, and stops it; press `E` (or tap `Exit`) to get out and swim.
- Traffic behavior: civilian traffic cars follow lanes, brake to avoid cars and pedestrians ahead, execute U-turns along the seawall and raceway borders, and reverse briefly when stuck for 2.0 seconds.
- Streetlamps and pedestrians: hitting a corner streetlamp faster than 5.0 mph (2.2 m/s) knocks it down, slows the car slightly, and cuts its bulb light; hitting pedestrians launches them into the air.
- Crash damage: colliding with a wall, building, tree, or other vehicle at 35 mph (16 m/s) or faster totals the car into a dark, crooked wreck that can no longer drive. Colliding at 70 mph (31 m/s) or faster triggers `WASTED` immediately.
- Powered paraglider upgrade: the powered paraglider comes with a loud two-stroke motor. While flying it in live play, clicking or tapping `Upgrade to Electric $75` in the top-right bar spends \$75 to replace that motor with an electric one, which makes only a faint whine, for the rest of the run. The button hides once the paraglider is electric. Upgrading requires at least \$75 on hand.

## Delivery Missions, Cash, and Winning

A spinning gold beacon and ground ring mark the active mission objective, while the gold arrow in the top-left HUD points toward it relative to the camera direction.

- Starting a job: drive into the gold pickup ring to start a timed 3-stop or 4-stop delivery route.
- Checkpoints and payout: reaching each checkpoint ring before the countdown reaches zero advances to the next stop. Completing the final stop awards cash (at least \$300, scaled to route distance) and assigns a new mission.
- Time expiry: letting the timer expire cancels the active run and moves the marker back to the pickup ring.
- Persistent cash and win target: cash earned outside Test Mode persists in browser `localStorage` across reloads, restarts, and calendar days until the player reaches \$1,000. The top-left HUD displays the cash on hand (for example, `$450`) alongside the remaining daily play time (for example, `12:30`).
- Celebration scene and 7-day break: reaching \$1,000 without using Test Mode immediately records a 7-day play lock and resets saved cash to \$0, then plays a 10-second 3D celebration scene with an orbiting camera, fireworks, confetti, a victory fanfare, and a `YOU WIN` banner. Once the celebration ends, live play remains locked for 7 days while the lock panel displays the unlock date and countdown.

## Daily Play Limit and Browser Mode Checks

- Daily allowance: live play is limited to 15 minutes per local calendar day. Time counts only during unpaused live play while the browser tab is visible and focused; Demo mode, pauses, background tabs, and the celebration scene do not consume daily time.
- Multi-tab and clock handling: remaining time syncs across open tabs through `localStorage`, and the highest observed wall-clock timestamp is stored so setting the system clock backward does not restore daily time or shorten the 7-day post-win lock.
- Daily lock: when daily time reaches zero, live play ends and returns to the Demo mode background with `Play` hidden until local midnight.
- Private and Guest Mode checks: the game requires working `localStorage` and runs best-effort browser checks for Chromium Guest Mode, Chromium Incognito storage quotas, Safari Private Browsing, and Firefox Private Browsing. When a private, Guest, or storage-blocked session is detected, live play is blocked with a notice to open a regular browser profile.

## Police Pursuit and WASTED

The top-left HUD displays active heat as one to three stars alongside cash, remaining daily time, speed, and distance to target (altitude instead while flying the powered paraglider); in Test Mode it also shows the frame rate and load.

- Gaining heat: commandeering a moving traffic car or any police cruiser adds 1 heat star; colliding with a moving traffic car faster than 40 mph (18 m/s) adds 1 heat star (with a 1.7-second cooldown between reports). Heat caps at 3 stars.
- Pursuit: up to 3 police cruisers from the city fleet activate flashing red-and-blue roof bars and pursue the player along streets using line-of-sight and road waypoints. A pursuing cruiser that gets stuck for 2.0 seconds reverses while steering to clear the obstacle.
- Escaping: staying out of police line of sight for 10 seconds clears all heat stars and ends the pursuit.
- WASTED (Game Over): being caught by a pursuing police cruiser (within 12 ft (3.7 m) while on foot and grounded, or while driving slower than 20 mph (8.9 m/s)), drowning, hitting a dog with a moving car, bailing out of a car above 18 mph, jumping from the powered paraglider above 4.5 m, or crashing at 70 mph (31 m/s) or faster triggers a 2.4-second `WASTED · Game Over` overlay, wipes cash to \$0, and restarts the run from the starting sidewalk. Non-fatal fines deduct \$25 for crash damage, \$50 for hitting a pedestrian or raceway spectator, and \$100 for totaling a car (cash can go below \$0 into debt, though buying a \$1 Coca-Cola requires at least \$1 on hand).

## Cameras

- Chase camera: tracks behind the actor, flips to look ahead when reversing faster than 5.0 mph (2.2 m/s), pulls inward to avoid clipping inside buildings, and stays at least 2.0 ft (0.61 m) above water level, or, while the actor is underwater, at least 2.0 ft (0.61 m) below the surface and 1.3 ft (0.4 m) above the sea floor.
- Aerial camera: looks down at a 45-degree angle from high behind the actor. Height scales with vehicle speed (minimum 80 ft (24 m), reaching 600 ft (180 m) at 100 mph (45 m/s)), the sun, moon, and stars are hidden while clouds remain visible, and distance haze is reduced.
- POV camera: looks out from the actor's eyes: from the player's head on foot, from inside the car cabin over the hood while driving, and from the rider's head on the windsurf board or powered paraglider. The player's own body is hidden, the view always faces the actor's heading, and the rear-view mirror stays on while driving.
- Down camera (only while flying the powered paraglider): looks from the pilot's eyes almost straight down at the ground below, with the heading at the top of the screen, so you can see where you are flying over and where to land. As in the POV camera, the pilot's own body is hidden. Getting off the paraglider returns to the chase camera.
- Day and night mode: on page load, the game chooses day (6:00 AM to 6:00 PM local time) or night (6:00 PM to 6:00 AM local time) from the local clock. While Test Mode is active (or during the Demo loop), press `L` or click/tap `Night` / `Day` in the top-right bar to switch between day and night. Night mode darkens the sky and ambient lighting, displays a low moon above the southeast ocean horizon with a shimmering water reflection and starfield, and highlights glowing building windows, streetlamp pools, car headlight beams, taillights, and police siren ground glow.
- Camera orbit: dragging horizontally rotates the camera around the actor. Releasing the drag smoothly returns the camera behind the actor.

## Audio and Car Radio

- Sound effects: synthesized multi-gear engine pitch with upshift dips, proximity-scaled police sirens, footsteps, car doors, soft and metallic crashes, streetlamp hits and ground impacts, mission/WASTED cues, the powered paraglider's buzzing two-stroke motor, which rises in pitch with airspeed, throttle, and climb, and a gentle, gusting wind while flying the powered paraglider high: it fades in from 12 m above the ground or water, reaches full strength at 45 m, and grows a little louder and brighter with airspeed.
- Procedural car radio: the radio plays synthesized multi-section songs in styles including Roots-Rock Reggae, 70s Funk, Dance-Pop / Disco-Pop, Pop-Rock / Classic Rock, Rap / Hip-Hop, Hard Rock, Latin Pop / Reggaeton, EDM / Progressive House, Alt-Rock / Pop-Punk, Classic Country / Honky-Tonk, Chicago Blues Shuffle, Slow Minor Blues, and Acoustic World / Art-Rock. It also plays Shout (Procedural Mix), whose percussion opening leads to a synth break and a clean electric guitar solo, and Helicopter Flyby, a stereo helicopter soundscape. Entering a working civilian car selects a random song without repeating the song that played last. Entering a police cruiser starts on Kingston Crossroads (Roots-Rock Reggae), and the Demo mode chase plays Westside 808 (Rap / Hip-Hop).
- Changing songs: pressing `N` or clicking or tapping `Next Song` in the top-right bar while driving a working car advances to the next song in the cycle and displays `Radio: <song title>` for 2.2 seconds.
- Volume: `M` turns the sound off and on, and turning it on restores the volume it had. `Shift+M` makes the sound 10% louder per press, up to 100%. While the sound is off, `Shift+M` counts it as 0% and brings it back at 10%, so a player who muted because the sound was too loud gets it back quiet. Each `Shift+M` press shows `Volume: <percent>%` during live play.
- Muffler upgrade: while driving a working car in live play, clicking or tapping `Muffler $50` in the top-right bar spends \$50 to fit that car with a muffler, which silences its engine sound for the rest of the run; sirens, effects, and the radio keep playing. The button hides once the car has a muffler, and a car without one stays loud. Buying requires at least \$50 on hand.
- Automatic silence: audio fades out automatically when the game is paused, muted, in a background tab, or unfocused.

## Controls

| Input Mode | Action | Control |
| --- | --- | --- |
| Keyboard | Forward / gas | `W` or `Up Arrow` |
| Keyboard | Backward / brake / reverse | `S` or `Down Arrow` |
| Keyboard | Steer or turn left / right | `A` / `D` or `Left` / `Right Arrow` |
| Keyboard | Sprint (on foot) | `Shift` |
| Keyboard | Handbrake (in car) | `Space` |
| Keyboard | Enter / exit / commandeer vehicle | `E` |
| Keyboard | Cycle chase / aerial / POV view, plus down while flying the powered paraglider | `C` |
| Keyboard | Toggle mute | `M` |
| Keyboard | 10% louder; while muted, unmute at 10% | `Shift+M` |
| Keyboard | Toggle day / night (in Test Mode or Demo) | `L` |
| Keyboard | Pause / resume (or release pointer lock) | `Esc` |
| Keyboard | Return to Demo mode | `R` |
| Keyboard | Next radio song (in working car) | `N` |
| Mouse | Steer / turn | Move left / right from screen center (or move while captured) |
| Mouse | Gas / brake (walk / back) | Move up / down from screen center (or move while captured) |
| Mouse | Cycle chase / aerial / POV view, plus down while flying the powered paraglider | Left click |
| Mouse | Handbrake | Hold right button |
| Mouse | Orbit camera | Middle-button drag (any button while paused) |
| Mouse | Capture / lock cursor | Double-click canvas (`Esc` releases) |
| Touch | Move / gas / brake / steer | Bottom-left 2D joystick |
| Touch | Sprint / Handbrake | Bottom-right `Sprint` / `Handbrake` hold button |
| Touch | Enter / exit / commandeer | Bottom-right `Enter` / `Exit` / `Commandeer` button |
| Touch | Cycle view | Bottom-right `Aerial` / `POV` / `Down` / `Chase` button (names the next view) |
| Touch | Pause / resume | Top-right `Pause` / `Resume` button |
| Touch | Mute / restart (while paused) | Top-right `Mute` / `Restart` buttons, shown only while paused so the bar stays small during play |
| Touch | 10% louder; while muted, unmute at 10% (same as `Shift+M`) | Top-right `Louder` button (while paused) |
| Mouse / Touch | Next radio song (in working car) | Top-right `Next Song` button |
| Mouse / Touch | Buy muffler to silence the engine (in working car) | Top-right `Muffler $50` button |
| Mouse / Touch | Upgrade the powered paraglider to a quiet electric motor (while flying it) | Top-right `Upgrade to Electric $75` button |
| Mouse / Touch | Toggle day / night (in Test Mode or Demo) | Top-right `Night` / `Day` button (on touch screens, while paused) |

Note on mouse steering: pressing a keyboard steering or throttle key hands that axis back to keyboard control until the mouse moves again.

## Test Mode

- Activating: type `testmode` during play, or tap the top-left mission panel 4 times within 2 seconds.
- Effects: teleports the player into the closest non-wrecked fast (slick) car at its current position, sets cash to \$999, locks wind to 20 mph from the South, removes vehicle max-speed limits, prevents the player from dying or getting `WASTED` (and prevents collisions from totaling cars), displays main-thread CPU load percentage in `#stats`, enables the `Night` / `Day` toggle button (`L` key) and `Music Lab` and `Sail Lab` buttons, allows winning and viewing the celebration scene without triggering the 7-day lock, and disables cash persistence for the rest of that run until the player restarts with Test Mode turned off.
- Persistence and deactivating: Test Mode remains active across restarts. Type `testmode` again or click/tap the `Test Mode` button in the top-right bar to turn it off.
