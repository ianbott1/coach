# Build 2: the Europa League and the Conference League

Written while Build 1's gate ran, so the tier has the machine to itself. Source only, no builds, no runs.

## What Build 1 leaves in place, and what it does not
Build 1 made the user's own Champions League ties real matches. The machinery it built and measured:
- `Talent.enrol(t,base)` seats a club this engine does not model, without touching `this.rng`
- `euroFit` / `euroEnrol` / `euroSeat`: a fitted strength scale per career (correlation 0.957)
- `euroOpen` / `euroKoOpen`: the user's ties pushed onto `sea.sched`, cup-shaped, with an `euro` key
- the isolation in `_week`, so a European tie moves nothing in the domestic season (+0.00 over 24 paired seeds)
- `LEAGUE.cup` hooks added this round, each defaulting to the old behaviour when a league answers null:
  `tagFor`, `ruleFor`, `inPhrase`, `viewTabFor`, `viewLabelFor`, `knockFor`, and core's `oppLine`
- a reload replays Europe identically, including an answered season

What it does NOT have: any competition besides the Champions League. Finishing fifth or sixth earns nothing,
and the 70-odd clubs of the other two competitions do not exist.

## The shape of Build 2
1. **Clubs.** About 70 more, each a name, a country code and a UEFA-style coefficient, in the same four-field
   shape as `EURO_FIELD`. The coefficient is the only number that matters: `euroFit` turns it into a strength
   per career, so nothing has to be chosen by feel. Countries missing from core's `NAT_NAME` go in the soccer
   layer's own map, as round 146 did for TUR, UKR and AZE.
2. **Three competitions, one engine.** Generalise `sea.euro` from one competition to a record keyed by
   competition: `{ucl:{...}, uel:{...}, uecl:{...}}`, each with its own `fix`, `res`, `ko`, `seed`, `champion`
   and its own `rng`/`lrng`. The `euro` key on a fixture becomes `"<comp>:<i>"` and `"<comp>:ko:<round>:<tie>:<leg>"`,
   so one parser serves all three and a fixture always says which competition it belongs to.
3. **Qualification.** League position decides it: the top four to the Champions League, fifth to the Europa
   League, sixth to the Conference League, and the FA Cup winner to the Europa League (their league place
   passing down if they already qualified). This is the one piece that must be measured rather than assumed:
   run 24 careers and count how often the user reaches each competition, because a build whose Conference
   League is unreachable is not worth its code.
4. **Their own words and trophies.** Each competition needs its own tag ("EUROPE" is wrong once there are
   three), its own stake lines, its own trophy and history entry, and its own tab. The hooks are already
   per-game, so `tagFor` can answer "CHAMPIONS LEAGUE", "EUROPA LEAGUE", "CONFERENCE LEAGUE" from the
   fixture's own key.
5. **The screens.** `euroView` becomes three views behind one tab, or a tab per competition the user is in.
   A career is in at most one, so one tab named for the competition the player is actually in is simpler and
   is what I would build first.

## What to measure, in this order
1. qualification reach over 24 careers: how often each competition is the user's
2. the strength fit on the larger field: correlation, and that no enrolled club reads infinite or NaN
3. neutrality again, paired seeds, now that three competitions can seat clubs
4. a reload replays all three identically
5. every stake line and trophy line read off a real screen, the way round 146 did

## What NOT to do
- Do not play the other clubs' ties. Build 1 plays only the user's, and that is what keeps it fair and fast.
- Do not let Europe tire the squad until it tires every club's squad. Still Ian's call.
- Do not re-record any golden until all three competitions are measured and meant.
