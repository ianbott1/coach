# The Coach trailer

How `media/coach-trailer.mp4` was made (25 December 2026, 65 seconds, 1080p at 60 pictures a second). Until 28 December these files lived only in a scratch folder.

Run everything from the repository root, with `OV=<an empty working folder>` holding a copy of this folder, `ui/` (three pictures of the games' screens, made by `ui5.js`, `ui6.js`, `ui7.js`)
and `three/package` (three.js 0.170.0 from npm). On this Mac both are kept in `~/.cache/coach-voice/trailer`. Python needs `numpy`, `scipy`, `pillow` and `imageio_ffmpeg`, which brings its own ffmpeg.

1. `DIST=<built pages> node $OV/film.js $OV/shots.js <shot,shot> $OV/hdN 1920 60` films each shot in `shots.js` straight from the 3D canvas, one folder of pictures a shot. The folder must not exist yet.
2. `cuts.json` says which shots each sport uses and when (seconds from the sport's start: `fly_<sport>` runs 0 to 2, then the cuts, 6 in all).
   `checkcuts.py hdN` says whether every cut has enough film, and `jumps.py hdN` finds a change of camera inside a cut. Run both before drawing.
3. `node $OV/comp_run.js $OV/rN <from,to,step> hdN` draws the owl (`owl.js`), the titles and the shots together (`comp.js`). Split 0 to 65 into four pieces to run side by side.
4. Set `FFMPEG` to an ffmpeg program (on this Mac `~/.cache/coach-voice/ffmpeg`), or install `imageio_ffmpeg`. `python aud.py` makes `mix.wav` from `music/ncaab-2.mp3`; `python enc.py rN <name>` writes the 1080p and 720p films into `dist/clips/`.

The second cut put the college band's own tune under a shot of the band; Ian found the cut and the break in the music abrupt. The third cut (28 December, the `N8_` shots) keeps one song all through and tells each sport as one play. Take contact sheets from a shot by its place in the play (`c:[clip,ms]`), and look at the ball in every one.

`scout.js` lists when shots, dunks and blocks happen in a game, to find a moment to film.
