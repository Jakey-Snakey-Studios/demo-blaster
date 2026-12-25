/* Every word of the Rampage story is in this file, and nowhere else. Two DRAFTS: Jacob picks one, or his own. The last line says which one plays; on the test page ?story=parts and ?story=address show either.
   news: headline and the line under it, before the first street of each district (the first one runs along the bottom right after the landing). end: the same for a run that ends in that district.
   laps: the headline when the whole city is flat, the first time and every time after that. down, up: what the robot reads on its way out of the sky and up again. The first line is the title of the card, the last one the punch line.
   found: what the landmark of a district gives back. Leave it out when nothing is found. */
const address = { name: 'Wrong Address',
  news: [['Giant Robot Lands In Suburbs', 'It says it is here about the demolition.'], ['Nobody Ordered A Demolition', 'City Hall is still looking for the paperwork.'], ['Robot Asks For A Signature', 'Nobody stayed long enough to sign.'], ['Mayor Will Sign Anything', 'The robot cannot read the handwriting.'], ['Army Sends A Complaint', 'It is being delivered by tank.']],
  end: [['Robot Shuts Down On Front Lawn', 'The neighbours ask who will collect it.'], ['Robot Shuts Down In Old Town', 'City Hall has no form for this.'], ['Robot Shuts Down At The Docks', 'It never did get that signature.'], ['Robot Shuts Down Downtown', 'It gets a parking ticket.'], ['Robot Shuts Down At Army Base', 'The army marks it Return To Sender.']],
  laps: [['Wrong Planet, Robot Admits', 'It is coming back for the signature.'], ['Signature Was On The Wrong Line', 'Head office wants the whole job done again.']],
  down: [['Work Order 4471'], ['Job', 'Demolish Everything'], ['Address', '14 Elm Street, Kepler 9'], ['Landing At', '14 Elm Street, Earth'], ['Match', 'Close Enough']],
  up: [['Work Order 4471'], ['Job', 'Done'], ['Address', 'Wrong Planet'], ['Signature', 'Missing'], ['Next Stop', 'Kepler 9']] };
const parts = { name: 'Missing Parts',
  news: [['Giant Robot Crashes In Suburbs', 'Some of it is still missing.'], ['City Hides Robot Parts In Landmarks', 'The mayor calls it a very clever plan.'], ['Robot Gets Its Antenna Back', 'It can now hear what people say about it.'], ['One Engine Found, One To Go', 'Office workers are asked to check the basement.'], ['Army Has The Last Part', 'It is not giving it back.']],
  end: [['Robot Shuts Down On Front Lawn', 'It never found the first part.'], ['Robot Shuts Down In Old Town', 'The museum already has a room for it.'], ['Robot Shuts Down At The Docks', 'Two parts found, three still hidden.'], ['Robot Shuts Down Downtown', 'The engine was in the basement after all.'], ['Robot Shuts Down At Army Base', 'The last part was right behind the gate.']],
  laps: [['Robot Goes Home', 'It is coming back for the spare parts.'], ['Robot Loses Another Part', 'The search starts all over again.']],
  down: [['System Check'], ['Power Cell', 'Missing'], ['Antenna', 'Missing'], ['Engines', 'Missing, Both Of Them'], ['Landing', 'Going To Hurt']],
  up: [['System Check'], ['Power Cell', 'Found'], ['Antenna', 'Found'], ['Engines', 'Found, Both Of Them'], ['Next Stop', 'Home']],
  found: ['Power Cell', 'Antenna', 'Left Engine', 'Right Engine', 'Map Home'] };
export const STORIES = { address, parts }, STORY = STORIES[new URLSearchParams(globalThis.location?.search || '').get('story')] || address;
