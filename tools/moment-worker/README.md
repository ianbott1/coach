# The Moment, against everybody else

After today's Moment: "You did better than 72% of coaches today", and the same line in what a player shares (30 December 2026, Ian's yes). No names, no accounts, nothing for careers. The game's half is `src/core/98_moment.js` (`momCmpSay` has the words). **Built, not switched on: the Worker and its database do not exist yet.**

- **What better means:** won in fewer tries. Everybody who won it on the same try is level. The score doesn't count.
- **Few players:** no percentage until 20 others have finished that day's Moment in that game. Before that it says so. Everybody counted is a browser, not a person.
- **What is sent:** a random number made for that one Moment, the game, the day, and the try it was won on (0: not won). It can't be tied to another day or to the play counter. No address is written down. "Don't count me" sends none of it and only reads the totals. Copies of the pages that are not on the published site ask nothing and show nothing.
- **Made-up results:** nobody can be stopped from sending some with a script, and the reward is a wrong percentage for a day, with no name on it. What stands in the way: 30 calls a minute for an address, only today's Moments (a day either side), a win that can't be improved, a first-try win refused after a loss. A try counts from its first call, so walking out of one that is going wrong is a try too.
- **When it is down, slow or full:** the screen is as it was before all this, with an empty line's room. The game never waits for it.
- **The free plan** gives the whole Cloudflare account 100,000 written rows a day, shared with the play counter. A result costs two to five, so no day's Moments keep more than 8,000 browsers (`MOST`). After that the first 8,000 stand for everybody. On the paid plan, raise it.
- When `tools/moments.js` makes new Moments, a page still open from before has another game under the same day's number until it is reloaded.

Check: `DIST=<folder> node test/moment-compare.js` (half a minute; it runs this Worker's code against a database in memory).

## To switch on, in this order, after Ian's yes
0. Off on the pages since 31 December 2026 (Ian wants a new format first): set `on:true` in `MOMC` (`98_moment.js`).
1. Make a D1 database `coach-moment`, put its id in `wrangler.toml`, run `schema.sql` on it.
2. Deploy `worker.js` as the Worker `coach-moment` with the bindings in `wrangler.toml`. No secret. `coach-counts` is not touched.
3. Publish the pages. Pages that go out before the Worker does are safe: no line appears.
4. On the live site, finish today's Moment once from a real browser, then take that row out of `res` and one off `tot`.
