# Rounds 159 and 160, for the testers

Two fixes since the round 156 build. Both are things you can see; neither changes how a season plays, and no career
you have going will shift under you. The engine number is unchanged at 55.

## Pro and college football: the clock on the live header is the clock on the card

When a decision came up in a close game, the header beside the card was building its own time by interpolation while
the card quoted the real one. The two could disagree in the same frame, so the screen told you two different times at
once. The decision now carries the number and the header reads it.

Measured: 418 of 418 cards agree with the header, against 0 of 418 before.

## Every game with a draft: the room stops saying you are up when you are not

Once your class was complete, draft night still said "The draft is under way" and "N picks still to come before you
are up". You were not up again. Both lines now check whether a pick of yours is actually still coming.

Measured before and after in pro football, pro basketball and hockey. The normal flow is unchanged: when you do have
a pick coming, the banner and both buttons behave exactly as before.

## Build stamps

Check the title screen of each game against this list to be sure you are on the new build:

    College Football      d95fee3
    Pro Football          99e31d7
    College Basketball    a7463d2
    Pro Basketball        aa05fd0
    Pro Hockey            9e62071
    Soccer                aa965b7
    Pro Baseball          077f1b1

## What is still open, so you are not reporting what we know

- College basketball: promoting a healthy backup can cost team strength.
- Soccer: the sim-ahead stops have the deadline box already ticked when all five should start clear.
- Pro baseball: the win chance shown can sit a few points off what the engine delivers. We measured this and stopped
  short of a fix, because the cost was high and the gain small.
- Hockey: we spotted the live header possibly disagreeing with the order of its own run-of-play rows. Unverified. If
  you see it, a screenshot would help.

Everything else is fair game, and the thing we most want is what you told us last time: the event ledger. If a stat,
a highlight or a ticker line still contradicts what you watched, that is the report worth writing.
