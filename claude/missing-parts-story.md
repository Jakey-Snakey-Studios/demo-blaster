# Missing Parts: The Story That Was Not Chosen

The game plays **Wrong Address** (Jacob, 25 December 2026). This is the other draft, kept in case it is ever wanted for another game or a special event. It is not in the game. The format is the one of `src/story.js`; it also needs a line on the results page after each district ("Found: Antenna"), which was taken out with it.

```js
const parts = { name: 'Missing Parts',
  news: [['Giant Robot Crashes In Suburbs', 'Some of it is still missing.'], ['City Hides Robot Parts In Landmarks', 'The mayor calls it a very clever plan.'], ['Robot Gets Its Antenna Back', 'It can now hear what people say about it.'], ['One Engine Found, One To Go', 'Office workers are asked to check the basement.'], ['Army Has The Last Part', 'It is not giving it back.']],
  end: [['Robot Shuts Down On Front Lawn', 'It never found the first part.'], ['Robot Shuts Down In Old Town', 'The museum already has a room for it.'], ['Robot Shuts Down At The Docks', 'Two parts found, three still hidden.'], ['Robot Shuts Down Downtown', 'The engine was in the basement after all.'], ['Robot Shuts Down At Army Base', 'The last part was right behind the gate.']],
  laps: [['Robot Crashes Again', 'This time every part fell off.'], ['Robot Crashes Again, Again', 'The city asks it to try a parachute.']],
  down: [['System Check'], ['Power Cell', 'Missing'], ['Antenna', 'Missing'], ['Engines', 'Missing, Both Of Them'], ['Landing', 'Going To Hurt']],
  up: [['System Check'], ['Power Cell', 'Found'], ['Antenna', 'Found'], ['Engines', 'Found, Both Of Them'], ['Next Stop', 'Home']],
  found: ['Power Cell', 'Antenna', 'Left Engine', 'Right Engine', 'Map Home'] };
```
