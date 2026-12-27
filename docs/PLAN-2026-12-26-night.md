# Overnight plan, 26 to 27 December 2026: bodies that touch, and a career that remembers

Second version. Ian on the first: "not ambitious enough with the timeline". Yesterday ran at about one build every 50 minutes, so the first plan was padded, and it had one line of work. This has two, side by side.
Branch `after-179` (Ian: no new branch). Round 180 (`8579a244`) went live at 23:41, so `after-179` is pushed after each piece. Times are a guide and never a cutoff: start the next as soon as the last is committed.

## Line A, the match (this session; files: the seven `7x_highlights`/match files and the 3D core; at most 3 browsers)

0. First, the ruler. `m3-contact.js` uses 0.24 m for every sport and men are drawn at a scale `k`: print `k`, correct for it, and look at one flagged football picture by eye. Hockey, basketball and soccer barely touch, so for them count how many of
   the game's own hits, tackles, screens and box-outs are drawn with the two bodies meeting. See whether one keep-apart pass in `97_match3d.js` serves all seven; then the sport blocks are poses.
   First reading, not yet corrected for scale, limb through another man's trunk: football 17.2 and 14.7% of pictures, basketball 3.3 and 3.5, hockey 2.4, soccer 0.9, baseball 0.4.
1. 23:35 Football, both: hands on pads, a pocket that bends and breaks by ratings, tackles that wrap and drive, a second man in, a broken tackle seen.
2. 00:30 Basketball, both: box-outs, post-ups that lean, screens that stop a man, drives that take the bump.
3. 01:10 Hockey: digging on the boards, hits that move the man hit, the fight in front of the net.
4. 01:50 Soccer: shoulder to shoulder, shielding, tackles that meet the ball, two men up for a header.
5. 02:30 Baseball: tags at the plate and the bags, the pivot at second with the runner on him.
6. 03:00 Broadcast: walk-outs that name the man and one line of his history; the passer in frame until the throw.
7. 03:45 The moment that proved your call: after the match, the play in 3D where the decision paid off or did not. It never says which plan was best.
8. 04:45 Film all seven games and fix the two worst things in each.

## Line B, the career (a helper in its own worktree on a side branch, one feature a call; files: `92_`, `93_`, `98_trades`, `99_app`; 1 browser)

Before each merge into `after-179`: read the diff and run its test here. Side branches are never pushed.

1. 23:45 The offseason as three meetings, all seven: who you might lose, who you might sign, where your assistant disagrees. Faces, one decision a screen. It must not stop `commitOffseason`: walk a summer in a test before drawing the screens. Read RESUME, "What 18 December afternoon measured", first.
2. 01:15 Players with a memory: about five men a club who remember a benching, a promise, a big night or a trade offer, and bring it up. What they say is for every career; any effect on results waits behind engine 60.
3. 02:45 Deadline day by phone (the five pro games): one call at a time from a club that wants something, and the clock running. The computer's own trades (`cpuDeadline`) and its dice stay as they are.
4. 04:15 Engine 60 on: soccer's second look at a call in slices, and every gated thing measured at `ENGINE_NOW=60`.

## Together

- 06:15 Freeze, build round 181, targeted tests, phone screens. 07:15 The morning report: films before and after, what failed, what is not right yet.
- Each block has a figure before and after, a test that fails on round 180, a film or screen looked at, and sliding feet no worse.
- **Engine 60 goes on in round 181 and the references are recorded again: Ian typed yes at 23:41 on 26 December.** Order: finish what is gated on 60 (soccer's second look in slices, any effect of players' memories), measure it, freeze, turn `ENGINE_NOW` to 60, record each sport once, short and long, then the release checks. Seasons in progress stay on their own engine.
- Eight processes in all. Every background job has an expected end and its output is read then.
- If it ends early: walk on down `docs/FEEDBACK-2026-12-25-round177.md`; the reported cases in `test/run-all.js` through the parts runner.
