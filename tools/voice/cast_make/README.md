# The Coach analysts' voices: how to carry on

Run everything from `~/.cache/coach-voice/cast`. One model at a time (16 GB Mac).

## Where things are
- `q/` environment for making voices (mlx-audio: Qwen3-TTS, VoxCPM2). `chk/` environment for voice checks. `../v/` the older one (Chatterbox Turbo, whisper, lameenc).
- `pick.json`: Ian's picks, 31 December 2026, as reference names. The clip is `ref/<name>.wav` (it says CALM of `common.py`); the excited clip is in `keen/`, listed in `keenpick.json` (it says KEEN). Shouts of Curtis, Dre and Rafael: `shoutref.json`. Do not lose `ref/` and `keen/`: a voice cannot be made again exactly.
- `full/<key>/`: `phrases.json` (the lines), `l/` (the recordings, sha1 of the line, first 10), `rej/` (takes that failed), `calmer/` (shouts before the livelier take), `alt/` (spare shouts).
- `com/w_us`, `com/w_uk`, `com/w_ref`: the commentators' and referee's new lines, same layout.
- The branch is `claude/analyst-voices`, checked out in `../analysts-wt`; copies of the scripts are in `tools/voice/cast_make`.

## Licences
Qwen3-TTS (VoiceDesign, Base) and VoxCPM2: Apache 2.0. Chatterbox Turbo: MIT. OmniVoice was not used: its weights are non-commercial.

## Seeds
Reference `<key>-v<n>`: VoxCPM2, `pool.py v <n>`; `-q<n>`: Qwen VoiceDesign, `pool.py q <n>`; `-x<n>`: `acc.py`; `-z<n>`: `es.py` (a Spanish clip, then English). Full recording: `full.py` seed 1, redone lines seeds 21 and 22. Shouts: `shout.py`.

## Commands
- New analyst lines: write `full/<key>/phrases.json` with `node ../analysts-wt/tools/voice/phrases3.js <key>`, then `q/bin/python full.py <keys, commas>` (does only what is missing).
- Check and say the wrong ones again: `bash redofull.sh <keys> <new seed> <rounds>`
- Pack a league: `../v/bin/python pack1.py <leagues, commas>`; then `bash push.sh "<message>"`
- The commentators' missing lines (soccer's numbers): `bash com/run.sh uk`, then `../v/bin/python com/check.py com/w_uk`, then `../v/bin/python com/packnew.py`

## Known
- Rafael's accent is real, so whisper hears "hitting" as "heating". Those lines are kept.
- "Illegal shift" (referee) is heard as "A legal shift" on every take. Listen to it before it goes out.
