# The play counter

How many people play, for Ian (30 December 2026). Three parts:

- `src/core/15_tally.js`: in every game. On the published site only, sends "this browser opened / played / started a career / finished a season / took over a Moment", once a day for each game, under a random number. `test/tally.js` checks it, and that a counter that refuses or hangs changes nothing.
- `worker.js`, `page.html`, `schema.sql`: the Cloudflare Worker `coach-counts` and its D1 database of the same name, on Ian's account. `POST /p` counts; `/` is the private page.
- Where people came from: noted once, at the first visit, in the table `came`: the sending site's name (never the page or the search), or the word in a link of Ian's own: `https://crunchtimecoach.com/?from=twitter`. Apps often hide where a tap came from, so use such a link in every post. A shared Moment carries `?from=friend`.
- Whether a hand was on the page (2 January 2027): `touch` or `mouse`, once, at the first real tap, click, scroll wheel or key. A browser with a `visit` and neither is probably a robot. **Deploy the Worker before the pages**: an older one refuses the two words.
- Where people stop: `setup`, `pick`, `career`, `play`, `g1`, `g5`, `half`, `season`, `next`, in that order. Only people with a row in `came` are in that picture: the first release (30 December) counted neither.
- `src/landing.html`: the line that says plays are counted, and "Don't count me", which the games read too. Ian presses it on their own devices to stay out of the numbers.

Not counted: pages opened from a file, any other address than crunchtimecoach.com and the old ianbott1.github.io, test browsers (`navigator.webdriver`), known robots.

Kept: day (Central), random number, game, what was done. Never an IP address, a name, an email or anything about a career. An address is used for a minute to stop floods and is not written down; the Worker's logs are off.

The key to the private page is the Worker's secret `KEY`. It is not in this repo, which is public. To change it, give `KEY` a new value: every browser let in with the old one is shut out. The link is `https://coach-counts.limitless-game.workers.dev/#<key>`.

What the words mean: *played* is pressing on in a career or taking over a Moment. *Had a career* includes careers begun before counting did. *First time* is the first day a browser played since counting began.

Try it locally: copy this folder out of the repo, `echo KEY=x > .dev.vars`, `npx wrangler d1 execute coach-counts --local --file schema.sql`, `npx wrangler dev`.
