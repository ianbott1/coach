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

## The press room's reporters (31 December 2026)
- Eight for America (`us0` to `us7`) and eight for soccer (`uk0` to `uk7`), invented; descriptions in `press/desc.py`, picks in `press/pick.json`, clips in `press/ref/<who>-v<seed>.wav` (all say REF of `desc.py`). `v` is VoxCPM2 voice design, `press/pool.py v 1,2,3`: the seed of a clip is `<seed>*1000 + its place in the list` (us0 to us7 are 0 to 7, uk0 to uk7 are 8 to 15).
- Lines: `q/bin/python press/say.py <us|uk>` (Qwen3-TTS Base copies the picked clip, takes 0 to 2, seed `n*100000 + take*1000 + place`; the calls across the room also by VoxCPM2, takes 7 to 9). `../v/bin/python press/hear.py <side>` writes what whisper hears, `chk/bin/python press/pickt.py <side>` picks the best take of each and lists the failed in `press/redo-<side>.json`; say them again with `q/bin/python press/say.py <side> 3,4,5 press/redo-<side>.json`.
- `press/pickt.py` asks: right words, same person, natural (UTMOS22, MIT), and a yes or no question must climb or stay high at its end.
- Pack: `../v/bin/python press/pack.py <side>`, check with `node press/verify.js <side>` and `chk/bin/python press/loud.py`.

## New desk lines (1 January 2027)
When `phrases3.js` gains lines: `python3 deskmiss.py` lists the missing, `q/bin/python desksay.py 0 3` says each three times (seed (31+take)*10000), `../v/bin/python deskhear.py`, `chk/bin/python deskpick.py`, then `../v/bin/python deskpack.py` adds them to the packed files and leaves every old clip as it was.

## The commentators said again (1 January 2027)
Qwen3-TTS Base (Apache 2.0) copying the same man, in `redo/`. VoxCPM2 was tried and scored lower than the live clips. Every piece is said inside a whole sentence and cut out at the word's edges (`audit/al.py`, wav2vec2 base 960h, MIT weights), so that it joins as speech and not as a list.
- References: `redo/us/ref/us-e0.wav` calm (the old `rc.wav`), `us-e1.wav` warmer, `us-e2.wav` keen; made by `audit/keenref.py` (VoxCPM2, seed 1) and `audit/keenref2.py` (Qwen, seed 3: `qx0` and `qy4`). Britain's are the old `rc.wav` (calm) and `rx.wav` (warmer); his keen one is `audit/keenuk.py`'s `q4` (Qwen, seed 3), since the first try at his goal calls came out flatter than the live ones. Those 29 lines: `again.py uk 4`, then `pick4.py uk again`.
- `node redo/jobs.js <us|uk>`, `q/bin/python redo/gen.py <side> lines|names` (seed take*100000 + liveliness*10000 + place), `chk/bin/python redo/pick.py <side>`, then `redo/hear.py`, `redo/words.py`, `redo/again.py <side> <round>`, `redo/pick2.py <side> again`; all in order in `redo/chain.sh`.
- `v/bin/python redo/pack.py <side>` writes `voice-new/` with exactly the keys of `voice/`, or nothing. `redo/pairs.py` makes the old and new pairs, `redo/pairscore.py` and `redo/oldnew.py` score them.
