# Round 164, overnight plan (written 21:50, 15 December 2026, at Ian's request, for 08:00)

Ian asked for this schedule tonight, so the hours below are his ask and not the self-imposed clock he rebuked
earlier in this round. The 06:15 fallback stays deleted.

## The headline: scrub any game you have played

A timeline under the pitch. Drag it to any moment of any game in your save and the pitch, the clock, the box score
and the run of play all redraw at that moment, from the stored record.

Today a game is watched once, live, and afterwards it collapses into a box score and a static summary. After this,
every game in the save becomes something you can explore: jump to the 75th minute, see who was on the pitch, what
the score was, who had just come on, what happened next. **That is the feature a player tells a friend about.**

It is buildable tonight because round 163 built exactly the data it needs. The ledger now holds, per stretch, what
happened and who did it, and the playback machinery already walks a stored game stretch by stretch (`live.pb`,
`live.hold`, `pbUpto`, `replayGame`). What is missing is seeking to an arbitrary position and a control to do it
with. This is the feature the ledger was for.

Gated on engine 57 where behaviour changes; the reading of a stored record is display work and is not gated, so
careers that already exist get the timeline too.

## Order of work

- **21:50-22:20  The basketball dot, which is live and unverified.** I pushed a fix tonight that names the right
  shooter, but `idx` in `mk` is probably a floor spot (0-4) and I passed a roster index. The name is right; the
  DRAWN man may now be wrong, and my probes only read the name. Verify, and if it fails pass the spot as `pbNamed`
  does. This comes first because it is already in the branch.
- **22:20-22:50  Hockey's clock surfaces.** My grep went through `head -6`. List every `hkClk` call site
  untruncated and check the box and feed, not only the drawn clock, or Muse's surface may be untouched.
- **22:50-00:00  Soccer, properly.** Read Muse's own words rather than the paraphrase, look at the screen once per
  highlight mode before asserting anything, then find and fix the leak. Three probes failed tonight because I
  asserted a format I had never seen.
- **00:00-03:00  The scrubber, in football.** Today a match plays forward once and you can only pause it. When it
  ends the match is gone and a box score is all that is left, so a goal you looked away for cannot be seen again.
  This builds the bar under the pitch, like the progress bar on a video: drag it to any minute of the game and the
  pitch redraws at that moment, with the players where they stood and the score as it was then. Backwards as well
  as forwards. Football first because its record is the richest, so a wrong approach breaks there first and cheaply.
- **03:00-05:30  The scrubber across the other six.** The seeking is written once in the shared code; what takes the
  time is teaching each sport's own drawing to rebuild itself at an arbitrary moment rather than only at the next
  one. At the end of it, every game in the save, in all seven sports, is something you can go back into.

  **Why this and not something else:** everything round 163 built is plumbing a player cannot see. The ledger fixed
  wrong names in the highlights, which matters, but nobody will ever say "the record is now the single source of
  truth". The scrubber is the first thing players actually see from it, and the reason the ledger was worth
  building. Against it: it is a navigation feature, not a deeper simulation. It does not make the football better,
  it makes the football rewatchable. On balance it is worth the night, and Ian can redirect it.
- **05:30-06:45  The box and the run of play follow the scrub.** The box shows the game as it stood at that moment,
  not the final one, and the commentary shows what had been said by then.
- **06:45-07:40  Verification.** Targeted tests per sport, the seven fast goldens re-recorded once the build list
  closes, engine 55 and 56 proved untouched for old careers.
- **07:40-08:00  Notes and push.** ARCHITECTURE entry, the tester-facing summary, branch pushed.

## Standing rules that hold all night

Never push to main, never publish, never release, never merge: Ian does those. Four workers, two browsers. Nothing
runs beside a tier. Every background wait carries a timeout. Verify by measurement, never by reading code.

## If a phase overruns

Drop scope, not verification. The order above is by value: the three fixes are live faults, the scrubber is the
build. If the scrubber reaches only football and one other sport by 06:45, that ships and the rest follows, rather
than seven half-built ones.
