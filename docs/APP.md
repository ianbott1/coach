# Coach on the home screen, and opened games kept on the phone (31 December 2026)

Live since 31 December 2026 (Ian: "they should be able to add coach to Home Screen"). Source: `src/app/`; `build.py` puts `head.html` into every page's head (before the build stamp is
worked out) and writes `sw.js` and `app.webmanifest` into dist/site. Icons: `media/app/`, drawn by `tools/app-icons.js`.

## What a player gets
- "Add to Home Screen" gives Coach its own name and owl icon, opening on the front page with no address bar. One icon
  for all seven games, because on an iPhone each home screen icon has its own separate storage.
- The front page offers it near the bottom: a button on Android, the two taps to make in Safari on an iPhone.
- A game opened once opens from the phone next time. Emulated phone, processor slowed four times, College Football: 5.1 s
  to 2.6 s on typical 4G and 13.9 s to 2.6 s on slow 4G (one run each; the slow line was not applied to the version
  check, so add one round trip). With no connection it opens with its careers; if nothing answers, after 3 s.
- **iPhone: careers started in Safari don't appear in the home screen app.** Apple keeps the two apart. The app says so
  once and points to Back up and Restore. The counter also sees such a player as a new person. On Android they share.

## The rule that keeps pages current
`version.json` is asked first at every opening, never from a cache. The kept game is used only if its own BUILD_ID is
the one named there, or if the site doesn't answer in 2.5 s. Otherwise the new page is fetched there and then. If an old
one is shown because the connection was poor, the game's own "newer version" message appears when the site answers, and
the new page is already being kept. Half a page is never kept. The counter, the leaderboard, voices, music and the
trailer are never touched, and the worker cannot reach localStorage and never opens IndexedDB (careers).

## Releasing it
1. `python3 build.py site`, then `node test/app.js` (about a minute; MATCH both halves).
2. On top of the usual copy: `cp dist/site/sw.js dist/site/app.webmanifest .` and commit `media/app/`. If the build has a
   `data/` folder, copy it **without deleting the old files**: a kept older page asks for the names it was built with.
3. All seven pages change their stamp, so publish them together with version.json and index.html.
4. **A version.json written by hand must keep `"app": "off", "keep": "on"`.** ("keep" is the switch; "app" stays off for good, docs/MOVE.md.) Without it, everybody's kept pages are thrown away at
   their next opening. That is on purpose (going back to an older release switches this off by itself) and harmless, but
   don't do it by accident.
5. Afterwards, on a real iPhone and a real Android phone: open a game, wait ten seconds, turn on airplane mode, open it.

## Releasing everything else without it
Set `APP = "off"` in build.py (or run `APP=off python3 build.py site`). The pages then carry none of it, version.json says
"off" and sw.js is only the off switch, which is safe to publish and does nothing for people who never had it. Setting it
back to "on" and building again is all it takes later.

## Switching it off for everybody
- **Quickest:** in the live version.json change `"keep": "on"` to `"keep": "off"`. Nothing else. At each player's next
  opening the page comes from the site, the kept pages are deleted and the worker removes itself. Careers stay.
- **If sw.js itself is at fault:** also copy `src/app/sw-off.js` over `sw.js` at the root. Leave it there; deleting
  sw.js is slower to reach people.
- Set `APP = "off"` in build.py so the next release doesn't switch it on again.

## Checked, and not checked
`test/app.js`, 71 checks in Chromium on the site's own address with one real career, byte for byte the same throughout:
first visit, second visit, a release, a page that reaches the site after version.json, no connection, a connection that
never answers, a late answer, half a page, both off switches, going back to an older release, and a fault inside sw.js.
Also: the counter's test, the "newer version" test, and hockey's fast golden walk gives the same fingerprint as `after-184`.
Together with the split pages of 0a9e192: the same tests pass, and the data files work offline.

Not checked: Safari or any real phone (only Chromium here); what the icon looks like on a real home screen; a phone that
is nearly full (nothing is kept below 150 MB of room, which was not run). In Chromium a data file asked for with a
waiting XMLHttpRequest offline fails although it is kept; the ordinary request just before it works, so the match has it.
Each kept game takes about 6 MB on the phone.
