# The Moment's weekly leaderboard

One board a week for each sport, with nicknames (Ian, 30 December 2026). The game's half is `src/core/98_momboard.js`; the score itself is made in `98_moment.js`. **On since 31 December 2026 with Ian's yes** (`MOMC.on`): the Worker and the database `coach-moment` are on Ian's account, beside the play counter and apart from it. It takes the place of "better than 72% of coaches today", which was never released.

- **What counts:** the first go at each day's Moment, out of 1,000: 600 for the result, up to 400 for the calls. The best five days of a week (Monday to Sunday) add up. Level on points is the same place.
- **Who is on it:** only somebody who typed a nickname and pressed Join. One nickname for all seven games. No accounts: it belongs to that browser, and clearing the browser loses it. "Leave the board" deletes every line.
- **What is sent:** the nickname, a random number that stands for the browser (never shown to anyone), and for each scored day the game, the day, the points and the answers given. No address is written down.
- **Nicknames:** 2 to 14 Latin letters or digits. `names.js` refuses rude ones, also when spaced out, accented or written with digits, and two names that look alike can't both be taken. No list stops everything. To take somebody off by hand: `UPDATE who SET bad=1 WHERE name='...'` in the Cloudflare dashboard (D1, `coach-moment`, Console).
- **Cheating can't be fully stopped.** The dice are the same for everybody, so a friend can pass on the answers, and a new browser gets a new first go. What stands in the way: 30 requests a minute for an address, one score a day that can't be changed, only the last eight days, and the answers themselves. `node tools/moment-worker/check.js <page> <rows.json>` plays them through and names the scores that were never played.
- **The free plan** gives the whole account 100,000 written rows a day, shared with the play counter. A score costs about three. A board holds 2,500 coaches a week in each game (`MOST`); later ones keep their score on their own screen. Raise it on the paid plan.
- **When it is down:** the screen says so in one line and the rest is as it was. Scores that did not get through go the next time.
- When `tools/moments.js` makes new Moments, do it on a Monday: a day's number then stands for another game.

Check: `DIST=<folder> node test/moment-board.js` (about two minutes; it runs this Worker's code against a database in memory, nothing leaves the machine).

## How it was switched on
1. Make a D1 database `coach-moment`, put its id in `wrangler.toml`, run `schema.sql` on it.
2. Deploy `worker.js` with `names.js` as the Worker `coach-moment`, with the bindings in `wrangler.toml`. No secret. `coach-counts` is not touched.
3. Set `on:true` in `MOMC` (`98_momboard.js`). Add to the games page's footer (`src/landing.html`) that a leaderboard keeps the nickname and scores of those who join it.
4. Build, test, publish the pages.
5. On the live site join from a real browser with a test name, finish a day, see it on the board, then "Leave the board".
