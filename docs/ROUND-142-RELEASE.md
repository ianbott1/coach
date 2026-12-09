# Round 142, for the testers

Two things landed, one was reverted after the tier caught it, and three reported items turned out not to need
building at all. Everything below is measured; where a number is quoted, the probe that produced it is named.

## What is new

**Every player page says where he is from.** All seven games. The town is read from the man's own name inside
his known country and is never stored, so the same man always has the same hometown and an old season replays
exactly as it did before. Where the game knows no country (both footballs have no nationality mix, and any man
named before round 115) his league's own country stands in: an NFL man gets an American town, an NHL man a
Canadian one, a Premier League man an English one.
Measured (`test/hometown.js`, in the fast tier, and it fails on the build before this one with "24 of 24 men
show no hometown"): 15 to 26 men a squad, 13 to 23 distinct towns each, every town the same on a second visit.

**Trade lists now carry the nation tag** that roster rows have had since round 115: 14 of 14 rows in pro
basketball, hockey, baseball and soccer, and none in pro football, which is right rather than a miss, because
football has no nationality mix for a tag to read.

## What was built, measured, and taken back out

**The mid-game plan buttons sliding under the action bar.** At 390px, 18 of the 43 mid-game controls have
their own centre covered by one of the fixed bar's own buttons at some point in a game, so a tap meant for
"Balanced" reaches "Next drive" instead. Five versions were built. The one that fixed it completely (0 of 55)
pinned those controls above the bar, and the fast tier then caught what it cost: the pinned block rides over
the highlights pitch. In pro basketball the field sits at 290 to 501 on the screen and the pinned block at 359
to 521, so the celebration banner's middle landed on a plan button where it used to land on the court.
Covering the match is worse than the mis-tap it fixes, so it is reverted. Fixing it properly means making the
highlights pitch shorter so the controls sit below it, which changes the match view in all seven games, and
that is Ian's call rather than a 3am one. The fault is unchanged from the build you have now.

## Three reported items that needed no work

- **"Highlights and speed do not stay where you put them."** Does not reproduce, on three independent paths and
  226 readings: setting the values directly, pressing the panel's own rows then reloading and resuming from the
  slot card, and pressing the live screen's own speed row across 60 calls in all seven games. If you see it
  again, say which control you pressed and on which screen, because all three hold today.
- **"A replay of another game should open on the key moments."** Already built, in rounds 136, 137 and 139, and
  covered by two tests that pass. Your own game still keeps the level you chose, which is deliberate.
- **"Around-the-league scores while you play."** Cannot be done without changing the engine: while your game is
  live, not one of the season's other fixtures has a score yet (they are played when the step advances). Doing
  it means playing them during your game, which changes when the engine rolls its dice and so would change
  results in old careers. It needs its own round with an engine gate.

## The gate this went through

- Fast tier on the released build: **167 passed, 4 failed**, and those four fail on the published build too
  (the soccer scoring band in `longrun`, the college bench men in `polish`, the college three-point leader and
  soccer's deputy keeper in `boxscores`, and `fb-full`'s Clemson case). An earlier tier run caught the pitch
  regression above, which is why there were two.
- Old careers: engines 41 to 45 over all seven games, **30 of 35 fingerprints identical to the published
  build**, and the five that differ are hockey's screen text alone, which is the new hometown line. Nothing the
  engine produces moved.
- Goldens re-recorded for all seven, both the short and the long careers, each proved display-only field by
  field before the re-record.
- 28 of 28 phone screens came up at 390px and were read.
- The root pages are byte-for-byte the build the tests ran, and every build stamp agrees with version.json.
