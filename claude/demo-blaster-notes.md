# Demo Blaster: Notes

Stage: 0.4.0 (menus and HUD), 23 Dec 2026 (Jacob: "Yes, keep building"). Pure demolition for now; he has not ruled on enemies. On the hidden test page `/demo-blaster/next/` (the game is `next/index.html`, sharing `src/` and `assets/`; the root `index.html` is a Coming Soon page). Not in the Showcase.

## Brief (Jacob, 22 Dec 2026)
"Another Lightgun game based around building/city demolition. Shots blast holes in buildings and roads, making craters and causing explosions."

## Theme (Jacob, 23 Dec 2026)
"WOw i love this. it's reminding me of the rampage arcade games." He wants more destruction and more arcade shooter mechanics. Theme, his idea: **"Giant alien robot?"** The player is the robot, seen from inside its head with an arm cannon in view. One trigger, no clock.

**No enemies.** An army (tanks, gunships, rockets, armour) was built and removed the same day: "No no we are turning this into the defense game, back off the enemies" (Jacob, 23 Dec 2026). Bunker Zero is the defense game. Get the arcade feel from destruction.

## Pillars
1. Everything you hit breaks where you hit it.
2. The pieces are the real thing: wall chunks, floor slabs, asphalt plates. No generic cubes.
3. One trigger. Hold it and the city comes apart.
4. Big finishes: undermine a building and it comes down.

## Name
Demo Blaster (Jacob, 23 Dec 2026). Working title was City Demolition. A quick web search found no game with exactly this name.

## Past Complaints And The Answer Here
| Complaint | Here |
|---|---|
| Debris is red cubes | Each flying piece is the exact chunk that left the wall, with its own paint and brick core |
| Too many controls | One trigger |
| Recycled look | Daylight brownstone street. Own lettering (Gasoek One, Asap Condensed) and a broken-concrete title |
| Synthetic sound | Recorded Sonniss explosions and debris only; no music yet |
| Stutter | Every chunk type, blast and wreck material is drawn once behind the loading screen |

## How The Destruction Works
- `tools/blender/fracture.py` breaks Poly Haven facade bays into 25 Voronoi chunks each (skin + 34 cm masonry core, window openings kept) and writes `assets/apartment.glb` plus the break points in `apartment.json`.
- `src/building.js`: bays are instanced; each carries a 32-bit mask of missing chunks that the vertex shader reads (colour and shadow pass), so damage adds no draw calls. Shots are tested against the break points, not the mesh.
- `src/debris.js`: flying and settled chunks in BatchedMesh, at most 2,000 pieces. The oldest go first.
- `src/ground.js`: the street is one deformable sheet with craters, torn asphalt and rubble heaps.
- Bays that lose 60% crumble, and unsupported bays above can follow. A building falls when 85% (Normal) or 60% (Easy) of its on-screen front bays on the lowest two floors are broken (11 of 25 chunks gone), or 42% / 30% of all its chunks are gone.

## Playable (0.1.0)
Three streets of three blocks (`LEVELS` and `LAY` in `src/main.js`; the camera drives on through the dust between blocks, `travel()`), no clock and no way to lose. Stars by shots used. Easy and Normal, pause (Esc, P or losing focus), results, best score saved. Fuel drums and cars chain. Rooms get furniture when a wall opens. Music: 331music, High Energy Rock (Pixabay).

## Measured (22 Dec, headless Edge, RTX 4060, 1920x1080, full bot playthroughs)
- About 6 ms median, 12 ms at the 95th percentile, 12 to 19 ms at the 99th; single worst frames 60 to 82 ms, not yet traced.
- 0.2.0 (23 Dec, 960x540, capped at 60): bot finishes Normal in 46 to 50 shots, 32 to 33 s a street (0.1.0: 9 to 12 s). A second pass after the street-end fix finished all three again (48 and 74 shots on Normal, 27 on Easy) but had stalls up to 715 ms and one 32 s load. Other sessions were on the GPU that morning; not proven to be the cause. Repeat on an idle machine.
- Load about 5.6 s with an empty shader cache.
- An early run showed a freeze of about 0.5 to 0.7 s. It has not come back since audio decoding moved into loading, but that cause is not proven.
- "Target crashed" in test output means the script's time limit killed the browser, not a game crash.

## Tests
All of them go through `tools/qa/gpu.mjs`: 60 fps cap, shared *-gpu.lock, stop at 85 C. `node tools/qa/run.mjs <street> [easy]` plays a street; `shot.mjs` takes stills; `clip.mjs` records.

## Menus (0.4.0)
- All screens are in `next/index.html`; the logic is near the end of `src/main.js` (`show`, `streets`, `settings`, `finish`, `back`). 1rem follows the screen size.
- The title picture is rendered by `tools/blender/title.py` (Blender 5, Cycles). The street pictures in `assets/ui` are photos of the game.
- `b.near` in `building.js` (0 to 1) is how close a building is to falling; the outline at the top left shows it.
