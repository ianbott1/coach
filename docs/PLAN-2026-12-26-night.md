# Overnight plan, 26 to 27 December 2026: bodies that touch

Ian asked for an ambitious one. Branch `after-179` (Ian: no new branch). Round 180 is commit `8579a244`; push nothing to `after-179` until `origin/main` shows it.

**The headline: contact.** Players run like people now, and then they meet and nothing happens. All three testers of round 177 said bodies pass through each other. Who wins each meeting comes from the two men's ratings;
the result of the play never changes. The 3D view leads and the 2D view follows.

Measured on round 180, 40 s of play a game (`tools/measure/m3-contact.js`), pictures with a limb through another man's trunk: pro football 17.2%, college football 14.7, college basketball 3.5, pro basketball 3.3, hockey 2.4,
soccer 0.9, baseball 0.4. Two trunks in one place: football 2.9 and 1.1%, all others 1.3 or less. So football passes through; the others mostly never touch.

Times are a guide, not a cutoff. Each block has a figure before and after, a test that fails on round 180, a film looked at, and the sliding-feet count no worse. Start the next as soon as the last is committed.

1. 23:35 **Football, both games.** Blockers and rushers lock up with hands on pads; the pocket bends and breaks by their ratings; a tackle wraps, drives and brings the man down, and a second man joins it; a broken tackle is seen.
2. 01:30 **Basketball, both games.** Box-outs with a back into a chest, a post-up that leans, a screen that stops the defender, a drive that takes the bump.
3. 02:45 **Hockey.** Two men digging for a puck on the boards, hits that move the man hit, a fight for the space in front of the net.
4. 03:45 **Soccer.** Shoulder to shoulder in a race, a man shielding the ball, tackles that meet it, two men up for one header.
5. 04:45 **The offseason as three meetings, all seven games.** The man you might lose, the man you might sign, the man your assistant disagrees with you about: one decision to a screen, with his face, before the long page.
   Read RESUME from "What 18 December afternoon measured" first: measure what the long page asks before building.
6. 06:15 **Film all seven games** and fix the worst thing in each. Baseball's tag plays go in here.
7. 07:15 **Round 181 candidate** and the morning report: a film of each sport before and after, what failed, what is not right yet.

**If Ian says yes to engine 60** (built; two testers asked for it): do soccer's second look at a call in slices, measure at `ENGINE_NOW=60`, and turn it on last of all, after everything else is frozen; record the references once.
Without a yes: do the slices, change nothing else, and leave 60 off.

**If the list ends early:** walk-outs that name the man and one line of his history; the camera that keeps the passer in frame until the throw; five players with a memory; `test/run-all.js` runs the reported cases with the parts runner.

**So last night's stall is not repeated:** every background job has an expected end, and its output is read then, not only when a notice comes.
