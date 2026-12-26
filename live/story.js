/* Every word of the Rampage story is in this file, and nowhere else. The story is Wrong Address (Jacob, 25 December 2026): a demolition robot with a work order lands on the wrong planet and flattens it on schedule.
   news: headline and the line under it, before the first street of each district (the first one runs along the bottom right after the landing). end: the same for a run that ends in that district.
   laps: the headline when the whole city is flat, the first time and every time after that. down, up: what the robot reads on its way out of the sky and up again. The first line is the title of the card, the last one the punch line.
   name: remembered with the first landing, so that another story would start with the long way down again. */
export const STORY = { name: 'Wrong Address',
  news: [['Giant Robot Lands In Suburbs', 'It says it is here about the demolition.'], ['Nobody Ordered A Demolition', 'City Hall is still looking for the paperwork.'], ['Robot Asks For A Signature', 'Nobody stayed long enough to sign.'], ['Mayor Will Sign Anything', 'The robot cannot read the handwriting.'], ['Army Sends A Complaint', 'It is being delivered by tank.']],
  end: [['Robot Shuts Down On Front Lawn', 'The neighbours ask who will collect it.'], ['Robot Shuts Down In Old Town', 'City Hall has no form for this.'], ['Robot Shuts Down At The Docks', 'It never did get that signature.'], ['Robot Shuts Down Downtown', 'It gets a parking ticket.'], ['Robot Shuts Down At Army Base', 'The army marks it Return To Sender.']],
  laps: [['Wrong Planet, Robot Admits', 'It is coming back for the signature.'], ['Still No Signature', 'Head office wants the whole job done again.']],
  down: [['Work Order 4471'], ['Job', 'Demolish Everything'], ['Address', '14 Elm Street, Kepler 9'], ['Landing At', '14 Elm Street, Earth'], ['Match', 'Close Enough']],
  up: [['Work Order 4471'], ['Job', 'Done'], ['Address', 'Wrong Planet'], ['Signature', 'Missing'], ['Next Stop', 'Kepler 9']] };
