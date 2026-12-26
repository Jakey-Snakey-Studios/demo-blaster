# Chain Reaction: areas two, three and four

All streets are solved without graphics by `tools/qa/solve.mjs` (numbers count from 0) and pass `tools/qa/layout.mjs`. Names are placeholders.

## Area two (in the game, test build)
| Street | Shells | Three stars | Best found | Idea |
|---|---|---|---|---|
| Both Ways | 3 | $45M | $53M, chain 7, 2 shells | One big building in the middle blocks both sides |
| Two Towers | 2 | $45M | $52M, chain 6, 1 shell | Water towers bridge two empty lots |
| Smoke Signals | 2 | $38M | $43M, chain 7, 2 shells | Three smokestacks reach across the gaps |
| Heavy Middle | 4 | $42M | $47M, chain 6, 3 shells | Two big ones side by side |
| Split Block | 4 | $21M | $23M, two chains of 3, 4 shells | A gap nothing can cross |
| Grand Avenue | 5 | $75M | $89M, chain 9, 4 shells | Nine buildings, three big ones |

## Area three (0.14.0): a building that has to stay
Building numbers count from 0; L and R are the side that is shot; `+` is a free shell while something falls.
| Street | Shells | Three stars | A plan that wins | Idea |
|---|---|---|---|---|
| Hands Off | 2 | $22M | 2L, 4R | Push everything away from it |
| Backstop | 3 | $18M | 0R, 3L, 5R | A big one stops a chain once |
| One Hit Only | 2 | $15M | 0R, 4R | This one can take one hit |
| Short And Tall | 3 | $16M | 0R, 5R, 4R | A short one falls short, a smokestack does not |
| Straight Down | 4 | $18M | 1L, 3L, 3R, 5R | One crack on each side and it drops straight down |
| The Tall One | 7 | $32M | 0R, 1L, 3L, 3R, 3L, 3R, 5R | Four cracks, two on each side, between two homes |

## Area four (0.15.0): fire is a tool
A shell above the ground floors (over 7.5 m) sets a building alight. That is one crack, so any push takes it along from then on, and seven seconds later it drops straight down and touches nobody. `kindle()` in `src/building.js`, `torch()` in `src/blaze.js`. In the plans `3F` lights building 3 and goes on at once, `W` waits until it comes down.
| Street | Shells | Three stars | A plan that wins | Idea |
|---|---|---|---|---|
| Slow Burn | 3 | $10M | 2F, 0L, 4R | Between two homes there is no safe side to push to |
| Firebreak | 2 | $12M | 4F, W, 1R | A home at each end: burn a gap, wait, then push towards it. Pushing too early loses |
| One Shell Each | 3 | $18M | 0F, 2F, 4R | Dropping a big one by hand takes two shells, fire takes one |
| Pick A Side | 3 | $8M | 1R, 4F, W, 5L | One side may lean on the big home, the other needs a gap |
| Long Fuse | 2 | $11M | 4F, W+2R+3R, 1R | The cracks have to be free shells while the burnt one comes down |
| Fire Line | 5 | $27M | 7F, W+2R+6R, 1R, 5R | Three homes, two halves; the big home can take one hit |

Ready but in no menu (`DRAFTS`): Both At Once (one shell, the rest free: 2L+4R+1L+5R) and Last Call (two to keep). An older set without a new rule (One Shot, Twin Blocks, Stepping Stones, Three In The Way, Far Corner) is in the history of `claude/look-fx`.

Money is the bill for the buildings; each shell left over adds $5M.

## What area one and two teach
- Works: a slim one takes the next, big ones have to be cracked first, tall thin things bridge gaps.
- **Weak spot: nearly every street has the same answer.** Crack every big building, then push one end so it all goes one way. Only Split Block breaks the pattern. More streets of this kind add length, not new thinking.
- Each new area needs one new rule that changes the answer. Area three took the building that has to stay (24 Dec 2026, Jacob can still pick another). Area four makes fire a tool (one new move: aim high instead of low). On his list for later: a gas tank that knocks over both neighbours, a street where the chain has to turn round, or a chain that never ends.
- With that rule the old habit (crack every big one, push one end) loses or falls short on all six streets of area three; `streetmath.mjs` prints this for every street.
