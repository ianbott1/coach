# Round 164, overnight plan (rewritten 22:4x, 15 December 2026, after Ian corrected me)

**The first plan was wrong and is replaced.** I claimed a finished match "is gone and all that remains is a box
score", and used that to justify five and a half hours on a timeline. Ian pointed out there is a Watch Game button.
He is right: `99_app.js:1983` draws "Watch game highlights", it replays the stored record through `startWatch`, and
clicking the canvas calls `hlSkip()` to jump forward a clip. `test/rewatch.js` passes tonight and says so. What is
actually missing is going BACKWARDS and landing on a chosen minute, which is about an hour's work on top of what
exists, not a night's.

## The headline: do the attributes actually drive the match?

The aim of these games is bottom-up play where about 24 attributes per man drive what happens. **This repo already
records that the claim is unmeasured.** CLAUDE.md's own note, from 15 December: setting 76 of the offensive line's
attributes to 99 left the club's blocking shape identical to a thousandth, a man's rating is no lever because
`attrOf` derives the attributes FROM it, and the note says in terms that whether the line's men change a simmed
game is UNMEASURED and that neither conclusion may be quoted.

That is the most important open question in the project and it sits inside the central promise. So:

1. Measure, per sport, whether a club's men change what the simulation produces, by changing what SEEDS the
   attributes rather than the derived attributes, and by comparing clubs whose players genuinely differ.
2. Wherever a position turns out to be decoration, give it real weight, gated on engine 57.

A player notices when signings and development start to change results, and tells a friend. That is the test from
CLAUDE.md, and the scrubber fails it where this passes.

## Order of work

- **Now  Hockey's repair, committed and verified.** The clamp reached only the clock drawn over the play. The feed,
  which is a LIST of timestamped lines and so the surface a tester actually reads, still used the raw formula. Both
  share the helper now. I broke this page once while doing it, so it does not get left unverified.
- **Then  Soccer and baseball.** The two sports whose records I have not checked at all this round. Three of the
  five I did check were lying about who did what, and we know only because Muse told us.
- **The bulk of the night  The attributes question above.** Measurement first. No engine change until a run says
  which positions are decoration.
- **Last, if the night allows  The scrubber, cut to size.** Backwards, and jump to a chosen minute, on top of the
  rewatch that already exists. About an hour, not five and a half.

## Standing rules that hold all night

Never push to main, never publish, never release, never merge: Ian does those. Four workers, two browsers. Nothing
runs beside a tier. Every background wait carries a timeout. Verify by measurement, never by reading code.

## If a phase overruns

Drop scope, not verification. The order above is by value: the three fixes are live faults, the scrubber is the
build. If the scrubber reaches only football and one other sport by 06:45, that ships and the rest follows, rather
than seven half-built ones.
