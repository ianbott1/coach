# Handoff: start here (28 December 2026)

For the Coach project. `CLAUDE.md` has the working rules, `ARCHITECTURE.md` the reference, `docs/RESUME.md` the next action. This page says where things stand.

## Where the work is
- Live: Round 182, `main` at `23bec5cc`. Ian merges, pushes `main` and publishes. Nobody else does.
- **Work from `after-183`, not `main`.** `main` is a whole round behind it. Cut new branches from `after-183` and push them.
- On this Mac the checkout is `.claude/worktrees/match-3d`. The built pages in `dist/` are old: build your own.
- Leave `after-182` (`a82a409d`) and `linemen` (`c3b6782a`) alone. Everything in them is in `after-183`.

## What is in `after-183` and not live
Ian's 91 notes of 27 December and the two tester reports, item by item in `docs/FEEDBACK-2026-12-27-ian.md`: crowds and bands, coaches reacting, injuries, spoken analysts, passes batted down, the game preview from the schedule, and more. Engine 60.5 is on.

Built, tested and OFF until Ian says yes: the new football linemen (60.7) and coach's challenges (60.8, which needs the linemen).

## Waiting on Ian
1. Whether Round 183 goes out with the linemen and the challenges on. Recommended: both on.
2. When to prepare Round 183. The release copy needs `media/`, `voice/`, `music/`, `band/` and `dist/site/media` as well as the pages.

Re-recording goldens needs his yes each time. So do Blender and any data under a non-commercial licence.

## In progress
Free to pick up from this branch:
- The dive and the swing are checked (28 December): `fb-miss`, `fb-tackles`, `match-speed football-coach Oregon` (1.52 times), `bs-motion`, `bs-field`, `bs-swing` and `hk-glum` MATCH; `bs-legs` has the 2 failures it had before; football (engines 60.5 and 60.8) and hockey (60.5) fingerprints equal `f2fb70e0`. Still to run: `bs-full`, the baseball fingerprint (`fa1abdf2aec9f2cb`), the dive in the flat 2D view, `bb-moments` alone.
- `test/fb-dive.js` ends MISMATCH on one honest count: in half of pro football's recorded misses the man blamed was 7 to 28 m away, so nothing is drawn. The fix is in the record (blame a man who was near), which changes results: next engine, behind its own gate.
- Challenges, part two: a catch at the sideline, in or out of bounds (note 44). Football only.

The trailer's fifth cut is approved (Ian, 28 December: "Yes, use it") and is in `media/` on this branch, with its still. It goes live with Round 183. The 1080p file is `dist/clips/coach-v10.mp4` on this Mac. Tools and steps: `tools/trailer/README.md`.

## Next, in order
1. The open notes in `docs/FEEDBACK-2026-12-27-ian.md`. Biggest: soccer camera and set pieces, basketball spacing, hockey marks on the ice, hurdles, bench swaps with pictures.
2. Then film a whole game, find what breaks the illusion, and build that.

## What a cloud thread cannot do
Filming, 3D browser checks and voice recording use this Mac: its graphics chip, `node_modules` in the main folder, and the voice tools in `~/.cache/coach-voice`. Run those threads locally. Node tests, docs and most code changes work anywhere.

Keep the Mac usable: run `tools/session/room.sh` before a batch, use `nice`, and never go over six jobs or four browsers across all threads together. Two threads must never edit the same files.

## Known failures that are not new
`fb-full` on Clemson; `boxscores` in pro basketball, 1 of 17; `call-impact`, 1 of 497; `sc-shot3d`, 1; `match-speed` in pro basketball; the punts in `fb-turns`. `proof-call` in soccer needs ten minutes. Compare anything else with a build of `a82a409d` before calling it new.
