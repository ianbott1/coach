# Drafted players renamed on the roster: the diagnosis

**Reported by BOTH testers, in different sports**, which is why it was picked ahead of everything else:
Grokbot saw "Bo Tate and DeAndre Pettersson appear as Leilani Tate and Caleb Pettersson"; Instinct saw "drafted
Makai became Landon Kariuki".

**The pattern in all three sightings is the tell: the SURNAME survives and the FORENAME is replaced.** That is
exactly what `distinctLeague` does (`src/core/20_engine.js:628-650`): when two men in the league hold the same
name, one keeps it and "the other gets a first name nobody in the league has with his surname", splicing a new
forename onto the kept surname.

## Why the drafted man is the one who loses his name

The sort at `20_engine.js:641` decides who keeps it, and the FIRST key is whether a man has played a season:

    const vet=x=>ENGINE_V>=4&&x.p.peak!==undefined?1:0;
    list.sort((a,b)=>(vet(b)-vet(a))||((mine.has(b.t)?1:0)-(mine.has(a.t)?1:0))||...);
    list.slice(1).forEach(x=>{ /* renamed */ });

A man you have just drafted has never played a season, so `p.peak===undefined` and `vet(x)` is 0, while a veteran
anywhere else in the league scores 1. **`vet` is checked BEFORE whether the man is on a team you coach**, so your
draftee loses to a stranger and he is the one renamed.

`99_app.js:1743` then builds the protected set as "who was on a roster before the summer", and `:1782` runs
`distinctLeague(U); distinctNewcomers(U,known)`. A man drafted DURING the summer is not in `known`, so he is a
newcomer whose name may be taken away, even though the player watched him picked by name on draft night.

## Why the naive fixes are wrong

- **Protect the whole roster.** This undoes round 74 (the comment at `20_engine.js:639`): a keeper you sold was
  renamed at his new club because a squad-filler at yours was drawn with his name. Blanket-protecting your roster
  brings that back, with the squad-filler keeping the name and the man you know being renamed elsewhere.
- **Put the draftee top of the sort.** Then the collision just moves: some veteran the player also knows gets
  renamed instead.

## The fix worth building

A drafted man is marked (`p.drafted`, with `p.draft.year`, used at `nfl/26_offseason.js:356`), so he can be
identified exactly. The real fix is to settle the names BEFORE any screen shows them: the draft class is generated
by `nflDraftClass(U,t)` and drawn on draft night, while the de-duplication does not run until the summer is
committed. Deduplicate the class when it is created, and the player only ever sees final names, with no rename and
no collision moved onto anyone else.

## REPRODUCED, 17 December (`tools/measure/class-vs-roster.js`)

Measured where the player sees it, pro football, Kansas City, seed 5:

- draft night would show **314 prospects**
- **211** men end up on rosters marked drafted in that year
- **48 of those 211 carry a name that was never on the class draft night showed**

That is **23 percent of the class renamed** between the board and the roster, which is why two testers hit it
independently. At roughly 6.6 picks a club, a player should expect about one and a half of his own picks to be
renamed every draft. Examples from the run: Buffalo slot 6 now "Kyler Werner", New England slot 29 now "Makai
Blanc" (Instinct reported a drafted Makai), NY Jets slot 17 now "DeAndre Fowler" (Grokbot reported a DeAndre).

Two further measurements worth keeping, both from `tools/measure/dedupe-who.js`:

- **After the commit there are ZERO duplicate names** across all 1,280 men, so the de-duplication is doing its job
  correctly. The fault is not that it fails; it is that it runs too late, after the names have been shown.
- Run again on the settled rosters it renames nobody, which is why a probe that snapshots after the commit sees
  nothing. The first two versions of the reproduction did exactly that and reported 0 of 7 and 0 of 211.

## Status

**Diagnosed from the source, and now REPRODUCED by measurement (see above).** The diagnosis below was written
before that run. Nothing here is a measurement: it is a reading of the sort and of
the protected set, and it stands or falls on a run. The reproduction has to come first, and the machine was busy
with `sc-watch` when this was written. Do not build from this file until a run shows a drafted man being renamed
and shows which branch did it.
