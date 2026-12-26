/* the shared studio lighting. Only the soft patch is used here: blasts already have their own real lights. ?light=0 turns it off */
import { S } from './core.js';
import { createLight } from '../lib/jss-light.js';
export const LT = createLight({ S, base: 'assets/light/', use: ['soft'], flashes: 0 });
