# Chain Reaction: areas two and three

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

## Area three (draft: `DRAFTS` in src/sites.js, in no menu)
| Street | Shells | Three stars | Best found | Idea |
|---|---|---|---|---|
| One Shot | 1 | $30M | $34M, chain 6 | One shell, one right end |
| Twin Blocks | 3 | $27M | $30M, chain 5 | A big one at each end |
| Stepping Stones | 3 | $38M | $38M, chain 6, 2 shells | Only tall things reach |
| Three In The Way | 5 | $46M | $48M, chain 6, 4 shells | Three big ones in a row |
| Far Corner | 2 | $42M | $46M, chain 6 | The tower guards the last two |
| Last Call | 5 | $95M | $108M, chain 10, 4 shells | Ten buildings, four big ones |

Money is the bill for the buildings; each shell left over adds $5M.

## What area one and two teach
- Works: a slim one takes the next, big ones have to be cracked first, tall thin things bridge gaps.
- **Weak spot: nearly every street has the same answer.** Crack every big building, then push one end so it all goes one way. Only Split Block breaks the pattern. More streets of this kind add length, not new thinking.
- Before area three goes in, it needs one new rule that changes the answer. Options that use what the game already has: a building that must stay standing (already in the jobs), a gas tank that knocks over both neighbours, or a street where the chain has to turn round.
