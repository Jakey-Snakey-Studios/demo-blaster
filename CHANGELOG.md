# Changelog

## 0.24.0 Cannon (live 2 Jan 2027; Jacob: "the demo blaster gun is messed up, it misses, doesn't feel right, too weak")
- **Every pull is a full blast**, the moment it is pulled. The rapid laser of 0.23.0 needed six pulses on one thing before anything broke, so a single pull did nothing, and a sight that wandered started again from zero.
- **The heavy cannon is back, and faster:** a blast every 0.39 s while the trigger is held (0.62 s in 0.22, 0.6 s of steady aim with the laser). Its flash, shell, recoil, slam and sounds are back too; with Light Gun Mode on the picture shakes a third less.
- **Blasts are a quarter bigger** in the Sandbox and in Rampage Run. Demolition Jobs and Chain Reaction keep the old size, so their stars still add up.
- **Near misses hit.** A shot past the edge of something, or through a gap behind the houses, takes the nearest target within 4.5% of the screen height (6% in Light Gun Mode), never a building that has to stay. A shot into the open sky costs nothing.
- **A pull goes where it was pulled.** One that came while the cannon was loading used to go wherever the sight was a moment later.
- **Checked** with simulated play (`tools/qa/gunfeel.mjs`: single pulls, held trigger, near misses; Rampage, Chain Reaction). `tools/qa/real.mjs` works again: it had not run since 0.23.0. **Not checked:** on the real light gun, and no sound was listened to.
- Quick Loader loads faster again. The X-Gunner kicks with its strong kick, once a blast.

## 0.23.5 Every Edge (live 1 Jan 2027, small fix)
Jacob, 1 Jan 2027: yes to the Gun Range 0.12.4 edge fix in every light gun game.
- **The Menu button at the bottom left can be shot during a job.** It never lit up in Light Gun Mode, and with a gun that reads low the press counted as a shot off the screen.
- **The crosshair reaches every edge of the screen** with a calibrated gun, for the gun and the mouse. The saved calibration used to keep both off the strip at the edge (`lib/jss-lightgun.js`, from the Showcase repo's `studio/`).
- Nothing else changed. **Checked** with a simulated gun on every menu button. **Not checked:** on the real light gun.

## 0.23.4 Several Games Open (live 1 Jan 2027, small fix)
- **With several games open, the gun's kick works in the one you are playing** (`lib/gunlink.js` 1.2, from the Showcase repo's `studio/`). Only one page can hold the gun's port, and the first one opened kept it until its tab was closed. Now the page in front asks for it, a page not in use lets it go, and it comes back when you return.
- On Jacob's word, 1 Jan 2027: "Publish it". A tab that still runs an older version keeps the gun until it is reloaded.
- **Checked** with a simulated gun: `studio/qa/guntabs.mjs` there, and two tabs of Dead Man's Hand in Edge. **Not checked:** the real gun.

## 0.23.3 Bottom Buttons (live 1 Jan 2027, small fix; Jacob: "the bottom buttons on all the games are unselectable by the gun")
- **The bottom buttons can be shot in Light Gun Mode.** A gun that reads a little low, or whose reading stops at the screen's edge, lands below the last row, and that shot was thrown away. In menus it now presses the nearest button above it (`lib/jss-lightgun.js`).
- While playing, a shot off the screen counts as before.
- **Phones:** the Demolition Jobs card no longer runs off the right edge, and Settings shows its heading and the whole Done button.
- 0.23.2, tested after its release with a simulated gun: no neighbour lit up (18 in 170 pulls before).
- **Checked** with a simulated gun that reads 8% low. **Not checked:** on a real light gun. An uncalibrated gun can still press a button one row down, so calibrate in Light Gun Set-Up.

## 0.23.2 Right Button (live 1 Jan 2027, small fix; Jacob: "push all live for testing")
- **The lit button is the one the shot presses.** With a saved calibration the browser's own hover lit a neighbour of the button under the crosshair.
- Nothing else changed. Checked at 1280x600: the page loads, Settings opens, and the aimed button lights with a simulated, calibrated gun. **Not tested yet:** every button and window size, plain mouse hover against the old build, and a real light gun.

## 0.23.1 Gun Connection (live 1 Jan 2027, small fix)
- **Connecting an X-Gunner works** (`lib/jss-lightgun.js` 1.0.1 and `lib/gunlink.js` 1.1, from the Showcase repo's `studio/`). A press on Gun Kick also asked for full screen, which used up the browser's permission, so its list of ports was refused and nothing was said. Now it connects, and the set-up panel says what is wrong when it can't.
- Nothing else changed. **Not checked:** on the real gun.

## 0.23.0 Light Gun Standard (live 1 Jan 2027, Jacob: Claude Desk card 0101-1725)
- **One Light Gun Mode**, the same in all seven shooters (`lib/jss-lightgun.js`, rules in the Showcase repo's `studio/LIGHTGUN.md`): no pointer, one crosshair from the title screen on, full screen with Esc kept for the game, a thin white border, no gun in hand, big buttons that forgive a near miss.
- **Calibration:** five marks in Settings, Light Gun Set-Up. One correction for every shooter on the site.
- **The blaster is a rapid laser:** ten light pulses a second while the trigger is held. Pulses heat what they hit, and the sixth blows it open with the strength one cannon shell had (one shell took 0.62 s, six pulses take 0.6). So every street, limit and star still adds up.
- **Only a blast counts** as a shot; a miss costs nothing. What is left alone for a second cools down. Without a limit, people, cars and helicopters go after two or three pulses.
- The blast shakes the picture about half as much. The laser sound is a recording from the Bunker Zero set (Sonniss).
- **Quick Loader** makes each pulse stronger instead of firing faster. Shells are called blasts now.
- **Impact:** Dead Man's Hand's star, small on a pulse and full size on a blast.
- **X-Gunner kick** (`lib/gunlink.js`, from Gun Range 0.11.0): connect once in Light Gun Set-Up.
- **Not checked:** on a real light gun, and no sound was listened to.

## 0.22.1 Pocket Size (public 29 Dec 2026, Jacob: "Go live on all")
- **Phones and iPads.** The game closed while loading on Jacob's phone (29 Dec). It sent full-size pictures to the graphics chip: about 1,600 MB on a simulated iPhone, where iOS closes a page far below that. Phones and tablets now get smaller pictures, skies and shadows (`src/lowmem.js`): 227 MB at the most, title and one Sandbox street.
- Pictures are unpacked three at a time there, so loading has no spike (770 MB before, 60 MB now).
- Computers are unchanged. `?tier=phone` or `?tier=touch` tests it on a PC.
- **Not checked:** on a real iPhone or iPad.

## 0.22.0 Tower Blocks (public 26 Dec 2026, Jacob: "go live")
- Every district of a Rampage Run now ends at a giant tower: 21 floors in the Suburbs and Old Town, 28 in the Docks, Downtown and at the Army Base. The first one stands on the third street.
- The landmarks (the water tower, the stepped buildings) come one block earlier.
- The Sandbox has a tower too, to knock over at any time.

## 0.21.0 Sky High (public 26 Dec 2026, Jacob: "go live")
- Downtown ends at a giant tower, 28 floors high. Shoot a section to pieces and the whole tower drops three floors with a slam; then the camera climbs to the next one, up into the open sky. After the fourth section it goes over along the street and takes every house still standing with it.
- Up there nobody on the road can see the robot, but the helicopters come up too.
- Streets are longer: two or three stretches one after the other, 15 to 27 buildings each. With one flat, the robot stomps on through the dust and the next one comes up in front of it. A little armour is mended on the way. The bill, the upgrade and the film come at the end of the street.
- 18 new rows of buildings. A landmark always stands at the end of its street.
- The robot walks into a street straight ahead now, not from the side. With Screen Shake or the Film Camera off there is only the dust.

## 0.20.0 Wall To Wall (went public with 0.21.0)
- Every Rampage street is a packed block now: eight or nine buildings instead of three to five, 125 on the fifteen streets where there were 69. Slim towers stand next to low houses, so every row has its own skyline and something to fall on, and every district has a face of its own.
- A slim building takes three shells, and four from the second time round the city. A low one with three floors takes two. A shell's hole stays in the house it hit, so what looks open is open.
- A run starts milder: fewer police, and they hit less hard. A street takes longer now, and somebody slow would not have got past the first one.
- Heavier Falls grows in even steps: falling buildings hit half again as hard, then twice as hard.
- Every street has its own traffic, and gas hides in more buildings.
- Many small houses have a water tank or a cooling unit on the roof as well, a shell that hits one blows it off, and a gunner never stands inside one.
- The landing comes down over a full city block. Brick houses stand at both ends of the street and in a second row behind it, traffic fills the road from end to end, and there is a car park where the robot lands.
- The take-off leaves a full block behind as well.
- Lamps, hydrants, bins and planters along the whole street. On a wet road every house and lamp is mirrored.
- The story is Wrong Address.
- The title screen has the way back to the Showcase, like the public page.

## 0.19.0 Touchdown (went public with 0.21.0)
- Rampage Run starts in the sky. The robot comes in glowing over a sea of clouds, drops through it towards the city and lands in the street so hard that the road breaks under its feet. The first time it is the long way, with something to read; after that a short one. Shoot to skip it.
- With the last district flat it takes off again, up through the clouds, and then comes the news.
- The first headline of a run is now a strip along the bottom after the landing, so there is no screen to click away before the first shot.
- Storms: rain, a wet road that mirrors the houses and lamps for as long as they stand, and lightning behind the city with the thunder a moment later. The first trip through the city has one by day and one by night, every later one has them on other streets, and the sandbox has a Storm button.
- Every word of the story is in one file.
- The slow view of the last building coming down no longer starts while a vault or a power unit lies open and can still be taken.
- Settings: Collapse Camera is now called Film Camera. It switches the landing and the take-off too.

## 0.18.0 Bumper To Bumper (went public with 0.21.0)
- Rampage Run: a bonus street after every district, with no army and nothing to lose. Three shells and a street full of traffic. Every wreck sets off what stands bumper to bumper with it, big vehicles reach over a gap and into the next lane, and the red pickup with the gas tanks reaches furthest.
- Every vehicle pays its number in the count: the first one little, the twentieth a lot. The count keeps going while things still blow up. Wreck the whole street for a Clean Sweep: a big bonus and the armour back in full.
- The traffic is dealt new every time and checked by its own rules first: there is always a first shell worth finding, and never one that takes everything.
- Taxis, ambulances, fire engines, tow trucks, garbage trucks, school buses and vans, there and in the normal streets, with real horns. Parked cars on the far side now face the way they drive.
- After dark only real windows are lit. The light no longer follows the wear on the walls, so the homes that have to stay stand out again.
- The slow view of the last building coming down ends on a shot only after a second without one, so nobody who is still firing shoots it away.

## 0.17.0 What's Inside (went public with 0.21.0)
- Rampage Run: some rooms have something in them, and a light in the window gives it away. The first shell opens the room, the next one gets what is in it. A shell that does also opens the next part of the building over, so it is never wasted.
- A vault pays. Its door is blown out into the street and flattens the police car, tank or parked car it lands on.
- A power unit patches up the robot's armour, or pays when there is nothing to patch.
- Gas tanks take a good part of the building with them, and any other tanks close by.
- They come in one at a time on the first three streets. After that one in four has no light, for a surprise. What is still shut in when its building goes is lost, but a vault in an open room rides down with it and can be taken in the street.
- Whoever comes out of a street hardly scratched meets more units in the next one, and whoever comes out badly meets fewer. A good player's run gets hot too, and a beginner is left alone.

## 0.16.0 One More Street (went public with 0.21.0)
- Endless Chain Reaction: one street after another, each a little harder, until the shells run out. Every street hands out exactly the shells it takes. What you save goes in the bag, and the bag pays for mistakes; dropping a building that has to stay costs two.
- 213 streets in five steps, put in a different order every run. They were made by a program, solved by the rules, and each best opening was played with the real physics until it worked every time.
- The best run is kept, however it ends. Working title: the name is still open.

## 0.15.0 Slow Burn (went public with 0.21.0)
- Night: the last Rampage district and two of the new streets play after dark. Windows are lit and go out as their walls break, street lamps light the pavement until they are knocked over, police lights sweep the road and helicopters search it with a beam. Also a choice in the sandbox.
- Chain Reaction, area four: six streets where fire is a tool. A shell above the ground floors sets a building alight. Any push takes it along from then on, and seven seconds later it drops straight down and touches nobody.
- The label over a building says what a shell up there would do, and Burning while the clock runs. Shells are free while it comes down, but only a paid one starts a fire.

## 0.14.0 Leave That One (went public with 0.21.0)
- Chain Reaction, area three: six streets where a building has to stay standing. Each one asks for something else: push away from it, let a big building stop the chain, let it take one hit, use what is short and what is tall.
- New there: crack a big building as often on its left as on its right and it drops straight down. It touches nobody and pays three times. The finale is The Tall One, thirteen floors between two homes.
- A building that has to stay has lit windows. They go dark as its walls break, half of them when another building hits it, and all of them if it falls.
- When the last building of a street goes, the view cuts to the road in front of it and everything slows for a moment. Aim is never taken away while something can still be shot. A shot ends it, and it can be turned off under Settings.
- When one building hits the next, the view turns a little that way, so a long chain is one slow look along the street.
- No luck in it: rubble sliding along the road no longer pushes the next building over, and the open lots on Two Towers and Smoke Signals are wide enough that the right opening works every time.

## 0.13.0 They Shoot Back (went public with 0.21.0)
- Rampage Run is now a trip through the city: five districts of three streets each, the last with a landmark. Fifteen new streets and three new building fronts.
- A building is a grid of parts, and most of them have to be blown open before it goes. Shooting only the ground floor takes more than twice as many shells. The columns at street level show how much they have left, and the building stands on them until the last one goes. The label over it says how many hits are left.
- How it goes depends on where you hit it: evenly and it drops straight down, on one side and it topples, through the middle and the top comes down on the rest.
- Shells never run out. Police cars, officers, soldiers, rooftop gunners, helicopters and tanks shoot back, and a shell, a blast or a falling building wrecks them. The run is over when the robot's armour is gone. When the last building of a street goes, whoever is left runs for it.
- The robot walks into every street out of the dust. Where a landmark stands it looks up at it first. When its armour is gone it sinks and its head drops.
- A news flash before every new district tells the story so far (first draft of the words), over a helicopter picture of the street you just flattened. When the armour gives out, the results carry the last headline.
- The view follows the sight softly, so a light gun jumping from side to side no longer throws the street about.
- Four new upgrades: Quick Loader, Armour Plate, Field Repairs and Flying Scrap, which sends every wrecked car and tank into the building behind it. There are always three to choose from, however long the run. The best run is kept however it ends. The upgrade screen stamps the street as done.
- The street carries on past both ends of the picture. Glass and concrete fronts break open to concrete, brick ones to brick.
- Officers and soldiers go round the vehicles on the road, and somebody new is always on the way.
- Fixed: the first street with a crane no longer stops for most of a second when it appears.
- Fixed: a burnt-out car or bus comes to rest on its wheels, its roof or its side, never on its nose.
- Fixed: a slab of wall no longer hangs in the air after a stepped tower comes down.
- Fixed: a broad landmark pushed over from one side could count as down and still stand there. It now goes over column by column and hits what is beside it.
- Chain Reaction, area two: six new streets with the new fronts. Two water towers, three smokestacks and a nine-building finale.
- New lighting: burning walls and rubble light up what is around them, and the glow is softer.
- Controller: left stick aims, right trigger or A fires, Start pauses.
- Loads about a quarter less: street props and furniture use pictures that fit their size on screen.

## 0.12.0 Rampage Run (went public with 0.21.0)
- A new way to play, first on the title screen: the six streets back to back. Shells you save come with you, and every flat street brings a few more.
- After each street, shoot one of three upgrades: Bigger Blast, Hotter Fires, Heavier Falls, Extra Shells or Bigger Bill.
- Every time round the six streets the buildings are reinforced and take one more crack. The run is over when the shells are gone and something still stands.
- With Hotter Fires, a fire can bring a building down after your last shell.
- The sound of a chain climbs a whole tone with every building, in every mode.

## 0.11.1 Menus And Messages (went public with 0.21.0)
- Warnings look and sound like warnings: hazard tape, a blink and an alert. New ones for the last shell and for a building that has to stay.
- The loading bar follows the files that have really arrived and the setup after them, says what it is doing, and offers Try Again if a file never comes.
- Titles and messages are set in Bungee.
- Menus slide in, buttons tick and click, Escape works on the results screen, and jobs and streets have a Menu button a light gun can shoot.
- Fires burn orange instead of white, stand taller and reach out of the windows.
- Fixed: the shell counter could show the last street's shells, jobs with a building to keep mixed up two labels, and no damage at all still earned a star.
- Wording: the crane briefing no longer gives a wrong number of hits, and the Gravity Beam runs out of throws, not shots.

## 0.11.0 Burning Buildings (24 Dec 2026)
- A shell sets the room it opens on fire. The fire grows, climbs and spreads to the rooms beside it, windows burst, and smoke rises from the building.
- Things inside go up over time: a flare-up, then a blast that blows out more of the wall. Up to five a building, the last one bigger.
- Fires follow a building down and burn on in the heap.
- Fair: in jobs and Chain Reaction a fire never brings a building down and never touches one that must stay. In the free sandbox the blasts also weaken it.
- Falling buildings are solid to each other and to the heap: they lean, shove and crush instead of passing through.
- Smokestacks topple whole, land across the roofs, knock every building they reach and snap where they hang.
- A stage ends about a second after the last big piece is down.

## 0.10.2 New Look, New Dust (went public with 0.21.0)
- The studio's shared look: contact shadows where things meet, light wear on walls and metal, clean window glass.
- New fire, smoke and dust pictures. Blasts are as big as before; dust boils up in uneven heaps.
- Shadows rest a few seconds after the rubble settles.

## 0.10.1 Faster At Full Size (24 Dec 2026, test page)
- About a fifth less work for the graphics card on Main Street at 1920x1080: fronts are drawn first, so the rooms and road they hide are never painted. The picture is the same.
- Shadows are redrawn 30 times a second while things move, less often when the street is quiet.

## 0.10.0 Six Streets (23 Dec 2026, test page)
- Chain Reaction has its first area: First Push, The Big One, Mind The Gap, Crane Day, The Long Street and Water Tower. Each one adds something.
- New: a steel water tower. One shell at its legs tips it, it reaches across an empty lot, and the tank bursts where it lands.
- Mind The Gap: open ground stops a building, but a smokestack reaches over it.
- Crane Day: two shells for two big buildings, so the second one has to be cracked while things are falling.
- A street picker with stars, your best bill for each street and your total damage. Next Street after two stars or more.
- Short streets are seen from closer.

## 0.9.0 Chain Reaction (23 Dec 2026, test page)
- New way to play, first on the title screen: five shells for a whole street. One finished street to test the idea.
- No luck in it. One shell low down fells a slim tower or cracks a big building; two fell a big one. A falling building fells whatever is slim or cracked, and is stopped by a solid big one (which it cracks).
- The label over a building says what the next shell will do: Cracks, Falls Left or Falls Right.
- Shells are free while anything is falling, so a chain can be kept going.
- The damage bill: the first building in a chain pays once, the second twice, the third three times. Unused shells pay when the street is flat. Three stars for $55M.
- Play Again starts at once.
- Fixed in every mode: some floors left a few pieces hanging in the air after a building came down.

## 0.8.0 The Big Gun (23 Dec 2026, test page)
- The laser is now a cannon: one heavy shell a shot, a little over half a second apart. It punches into the wall, then the wall bursts out.
- You feel it: the arm slams back, the view kicks up, the sight jumps, parked cars hop and dust races across the front.
- New sounds: a howitzer shot, the breech closing, and a deep slam where it lands.
- About a third as many shots as the laser. Star limits are set again for it, and Domino Run allows 20 shells.
- Two hits bring down the crane (was three).

## 0.7.0 Gravity Beam (23 Dec 2026, test page)
- A second tool, picked before a site or job starts: the Gravity Beam. Shoot to grab, shoot again to throw. Still one trigger.
- It pulls whole rooms out of a building, with their floor, ceiling, window wall, a column and the furniture. Take enough and the building comes down.
- It also grabs cars, buses, wrecks, water tanks, street lamps, big pieces from the heap, and balls of rubble off the ground. Three pulls bring down the crane.
- Each job has its own star limits and its own best for each tool.
- Star limits were set from a perfect-aim test player and were far too tight on Normal. They are now set from a loose-aiming one: ordinary play earns two stars, careful play three. Domino Run allows 40 shots (was 16).

## 0.6.0 The Big Collapse (23 Dec 2026, test page)
- Buildings no longer fall as one stiff block. Every room moves on its own and is joined to its neighbours: buildings sag, bend, crack and crush floor by floor, starting where you shot them. Towers lean on their far edge, snap on the way down and land across what is next to them.
- Big pieces can survive the fall. They stay in the heap and can be shot again.
- Broken walls look broken: torn edges instead of a straight cut, dust and scorching round every hole, a different faded paint in each room, and steel rods inside broken columns.
- Building sites look like building sites: tower crane, scaffolding with safety nets, cement mixer truck, digger, pipes, cement, planks and cable reels. Scaffolding comes down when hit. Three hits bring down the crane, through the roof of whatever is beside it.
- New: brick smokestacks that snap and fold over the roofs.
- Two new sites and two new jobs: Under Construction and Smokestacks. Ten of each.
- "Brought Down" waits until the building is down.

## 0.5.0 New Menus And Title (23 Dec 2026, Live)
- First public build. It has its own copy of the code, so work on the test page never changes it.
- Title made from the game's own concrete and brick: a 3D render with the last letters blown apart.
- Sandbox and Demolition Jobs open from pictures of the game. Every site and every job has its own picture; jobs show their stars.
- Job briefs list what each star needs. Back goes one step back, not to the title.
- Jobs show the block drawn to scale at the top left. Each part of a building fills with orange as it gets close to falling, and gets shorter when its top comes off. Green outlines must stay.
- Stars and shots used show live at the top of a job. Results show your best.
- New Settings (sound, music, screen shake, aiming sight) and Credits pages. Settings also opens from pause.
- Easy or Normal, time of day, speed, settings and stars are remembered.
- Own lettering: Gasoek One and Asap Condensed (was Hollis Street's).
- Everything scales with the screen, up to a 4K TV. Arrow keys and Enter work in every menu.
- A trigger still being pulled when a panel opens no longer presses a button.

## 0.4.0 Sandbox (23 Dec 2026, test page)
- Demo Blaster is now a sandbox. Pick from eight sites (one is new every time), morning, midday or sunset, full speed or slow motion, and rebuild whenever you like.
- Eight Demolition Jobs with briefs: level the block, leave the green buildings standing, knock six towers over like dominoes.
- Buildings are held up by columns. Break the wall, then the columns, and only the part above comes down. Cut high and it can crush the floors below.
- New to knock down: parking garages with cars on the decks, building sites, two more office towers, stepped towers, rooftop water tanks, air conditioners, a town bus, hydrants that spray, bins and planters.
- Falling buildings flatten parked cars. Topples go right over when nothing is in the way.
- Factories rebuilt: windows line up and the brick is right. The skyline uses the same walls as the towers in front.
- Gone: power-ups, fuel drums, gas mains, the score and hit chain, and the red ring after explosions. Dust, gun flash and call-outs toned down.

## 0.3.0 Giant Alien Robot (23 Dec 2026, test page)
- You are the giant alien robot: his gun arm follows your aim and kicks when it fires.
- Wrecked cars tumble, land and stay put (they used to jump about for ever when they landed upside down).
- New buildings: three office towers, a brick factory and a stone factory.
- Buildings topple into their neighbours, gas mains rip up the street, and a crate gives nine seconds of Big Blasts.
- Three stars: 36 shots or fewer per street.

## 0.2.0 Three Blocks A Street (23 Dec 2026, test page)
- Named Demo Blaster. Model and music credits on the title screen.
- Every street is now three blocks in a row; the camera drives on through the dust between them.
- Three stars: 54 shots or fewer per street.

## 0.1.0 First Playable (22 Dec 2026, local only)
- Three streets, Easy and Normal, stars, pause and results.
- Fuel drums, furnished rooms, charred wrecks, rock music.
- Loading cut from 12.5 s to 5.6 s; every target building can be reached.

## 0.0.1 Style Frame (22 Dec 2026, local only)
- One street: four breakable buildings, craters, exploding cars, full collapses.
