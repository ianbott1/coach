# Handoff: start here (28 December 2026)

For the Coach project. `CLAUDE.md` has the working rules, `ARCHITECTURE.md` the reference, `docs/RESUME.md` the next action. This page says where things stand.

## Where the work is
- **Round 183 is LIVE** (28 December 2026, `main` at `2307c776`; the site's `version.json` was checked). Ian merges, pushes `main` and publishes. Nobody else does.
- **Cut the next branch from `after-183`** (call it `after-184`) and push it. Never commit to `main`.
- On this Mac the checkout is `.claude/worktrees/match-3d`. `dist/site` is Round 183; the other pages in `dist/` are old: build your own (`bash tools/session/ba.sh <new folder> nfl cfb nba ncaab nhl epl mlb`, which reads `S` for the folder it builds into).
- Leave `after-182` (`a82a409d`) and `linemen` (`c3b6782a`) alone. Everything in them is in `after-183`.
- Small scripts from the last session that never earned a place in the repo: `dist/scratch-after-183/scripts.tgz` on this Mac (not in git).

## What Round 183 has
Ian's 91 notes of 27 December and the two tester reports, item by item in `docs/FEEDBACK-2026-12-27-ian.md`: crowds and bands, coaches reacting, injuries, spoken analysts, passes batted down, the game preview from the schedule, and more. Engine 60.5 is on.

Built, tested and OFF until Ian says yes: the new football linemen (60.7) and coach's challenges (60.8, which needs the linemen).

## Waiting on Ian
1. Whether the linemen and the challenges go on in the round after this one. Recommended: both on. They went out OFF in Round 183 because he wanted it live quickly and off is what had been tested.
2. Not urgent, not asked yet: a post crediting SkillCorner for the movement data; Blender (255 MB) for better models.

Re-recording goldens needs his yes each time. So does any data under a non-commercial licence (OpenBiomechanics, MLSE SPL-Open-Data) and any engine above 60.5.

## What Ian has decided (his words where they matter)
- No real logos, brands or art ("I don't think we can use the exact same logos by the way for copyright reasons"); no real schools' fight songs; no real players' names; voices are synthetic.
- "Every pixel of player movement and action should ultimately be determined by their rating."
- The 3D view leads and the 2D view follows it.
- Load on his Mac: "just monitor the usage and make sure I don't go over what's pretty easy to manage".
- One recommended option when a decision comes up, not a menu. Big builds first, fixes second. Keep working through unattended stretches.
- He did not want the status board page. Don't update or remake it.
- Green Bay is GB on the scoreboard (done).

## In progress
Free to pick up from this branch:
- The dive and the swing are checked (28 December): `fb-miss`, `fb-tackles`, `match-speed football-coach Oregon` (1.52 times), `bs-motion`, `bs-field`, `bs-swing` and `hk-glum` MATCH; `bs-legs` has the 2 failures it had before; football (engines 60.5 and 60.8) and hockey (60.5) fingerprints equal `f2fb70e0`. All seven games' fingerprints at 60.5 equal `f2fb70e0`. `bs-full` MATCH. `bb-moments` MATCH, run alone; the dive looks right in the flat 2D view (three plays, against the build before). Nothing left to run.
- `test/fb-dive.js` ends MISMATCH on one honest count: in half of pro football's recorded misses the man blamed was 7 to 28 m away, so nothing is drawn. The fix is in the record (blame a man who was near), which changes results: next engine, behind its own gate.
- Challenges, part two: a catch at the sideline, in or out of bounds (note 44). Football only, engine 60.9, off. The picture is built (`584d4042`: `mkSl`, `m3Toe`); NOTHING of the call is written yet. The design:
  - Two new calls, on third down only. `out`: ruled incomplete, the side with the ball may challenge; it was good if the drive in fact went on past the spot, out if it died on that third down. `in`: ruled a catch, the other side may challenge; the reverse. A score or a turnover is never a coach's to challenge. Two feet in the pros, one in college.
  - Roll it in `fbcRoll` only when 60.8 made no call, with dice drawn AFTER its `u,v,w`, so 60.8's results do not move (prove it: the 60.8 fingerprints are `c01f9cba6c65d0f0` pro, `4f5490e2940f7f8e` college). The call needs the line of scrimmage as well as the spot: on a drive that died it is `res.stall`, with `res.togo` to go.
  - A right call leaves the drive as rolled. A wrong "catch" left standing goes on from the spot (`on(at)`). A wrong "incomplete" left standing is FOURTH DOWN at the line of scrimmage, not a fresh drive: `rollDrive` cannot give that, so take its stall rules (the end of `rollDrive`, from "the drive stalled") out into a function both use, with the same draws in the same order.
  - Places that assume two kinds of call: `fbcSide`, `fbcOver` (for these two it means "the drive died there", followed by a kick or a punt and not the other side's ball), `fbcSay`, `fbcAsk`, `rvPre` and `rvPlays` (the play must be a third down), `rvParts` and `mkRev` (they call `mkRv`), `rvLag`, `revFrame`, `m3RvDraw`'s label, `m3RvKeep` (it looks for a fall and a change of owner; this needs the `toe` event), `75_screens.js:107`, `50_drives.js:1150` (a pro coach may challenge these), and `test/fb-challenge.js`, which expects `fum` clips.
  - The replay: low and along the line, from each end in turn (eye 3.6 m up or down the field, 1.0 m high, 1.6 m infield, fov 40).
  - Then: replays shown against flags thrown, all four cases counted, and points and punts over 1,000 games against 60.8.

The trailer's fifth cut is approved (Ian, 28 December: "Yes, use it") and is in `media/` on this branch, with its still. It goes live with Round 183. The 1080p file is `dist/clips/coach-v10.mp4` on this Mac. Tools and steps: `tools/trailer/README.md`.

## Next, in order
1. The sideline catch above, and the record blaming a tackler who was near (next engine).
2. The open notes in `docs/FEEDBACK-2026-12-27-ian.md`. Biggest: soccer camera and set pieces, basketball spacing, hockey marks on the ice, hurdles, bench swaps with pictures and ratings.
3. Then film a whole game, find what breaks the illusion, and build that.

Faults seen while filming, not fixed: a hockey man joining a celebration goes from a crouch to arm up in one frame; a football lineman changes stance in one frame after a batted pass; the soccer celebration camera jolts sideways; the college basketball camera whips round at the release until a head fills the picture, and steps about 1.8 s into a celebration; a football runner's closing burst is sometimes over 24 mph (one game in eleven); hockey goalies never play the puck behind the net.

Not looked at yet: challenge clips in 2D, at the fast speeds and at phone width; bands at phone width and without a graphics chip; football 2D thirteen wide; the 390 px conversation card. Nobody but Ian has heard the music or the trailer's sound.

## Working in the cloud (Ian, 28 December: he wants to)
Fine there: engine and rules work, node tests, fingerprints, builds (`python3 build.py`), wording, screens, docs. `node_modules` is not in git: install Playwright for the browser tests.
Not proven there: the 3D picture. It wants a graphics chip; without one it draws in software (`?3d=soft`), slowly and plainer, so a cloud thread must say that it has not seen a 3D change on a real screen, and list it here for a check on the Mac.
Only on the Mac: filming the trailer, recording voices (`~/.cache/coach-voice`), everything in `dist/` (the 1080p trailer, `dist/scratch-after-183`).
Good first pieces for the cloud: the sideline catch's call and flag; the record blaming a tackler who was near; bench swaps with ratings. Leave cameras, basketball spacing and marks on the ice for the Mac.
Push the branch after every piece: a cloud thread's folder is not kept.

Keep the Mac usable: run `tools/session/room.sh` before a batch, use `nice`, and never go over six jobs or four browsers across all threads together. Two threads must never edit the same files.

## Known failures that are not new
`fb-full` on Clemson; `boxscores` in pro basketball, 1 of 17; `call-impact`, 1 of 497; `sc-shot3d`, 1; `match-speed` in pro basketball; the punts in `fb-turns`. `proof-call` in soccer needs ten minutes. `bs-legs`, 2; `fb-dive`, its `seen` count in pro football (above); `confirm-taps` at 427x300 (NEW in Round 183: the Play bar takes 29% of a very short sideways screen, limit 20%; seen in two runs, one of them alone; Round 182 passes. Small, and worth fixing). Compare anything else with a build of `a82a409d` before calling it new.
