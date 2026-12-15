# Round 156, for the testers

Engine **55**. Pro football only, for the new behaviour. A career you are already playing keeps its own engine for
the season in progress and picks 55 up at its next summer, so nothing in a season you have going will change under
you.

## The headline: the last two minutes of a pro football game are now real

Until now the end of a close game spoke in possessions. A card would tell you "Possessions left: 1 for you, 1 for
them", and the clock behind it was not a clock at all, it was a count. One of you caught the older version of this,
where the game said "About 6 minutes" and the figure was a guess laid over that count.

So now it is a real clock. In the last stretch of a pro football game the finish carries seconds, each drive spends
its own time, and **the game ends when the clock runs out, not when the possession count does**. A drive that eats
three and a half minutes really has eaten it.

## The decision we would most like you to push on

When they have the ball late and you are within reach, you get a card of its own:

> **2:15 left, they have the ball**
> You are down 10. Stopping the clock keeps time for a drive of your own; every timeout you spend here is one you
> will not have to stop it with later. You have all three timeouts.
>
> Use your timeouts / Let it run, as your assistant would

It will not tell you which is better, and that is deliberate. What we measured is that it genuinely matters: taking
the timeouts cut the opponent's last drive from about 195 seconds to 81 and spent all three. We also measured that
neither answer wins everywhere, which is the thing we care most about getting right: over 500 games with the same
98 cards both ways, using them won 51.2% and letting it run 50.6%, a gap of three wins in 500. If you find a game
state where one button is obviously always right, that is a bug and we want it.

**What to try.** Take the timeouts when you are two scores down and see whether the extra possession is worth
having. Let it run when you are ahead and see whether you regret the clock you gave away. Watch a finish rather
than simming it, and tell us whether the time the card quotes matches what the game then does.

## What this round does NOT do, so you are not surprised

A rewatch of a finished game still shows a made-up clock. That screen reconstructs the game from its final score
rather than from what the engine actually played, so its times and its drive count can both differ from the real
ones. We know, we measured it (it drew 24 drives for a game played in 20), and fixing it means rebuilding that
screen on the engine's own record, which is its own piece of work. The clock the DECISION quotes is the real one.

## Also in this round

- **The age-1 centre is fixed.** Pro football's roster screen showed a placeholder lineman as "Age 2" and the like.
  It was printing his generation index through a label that formats ages. College was right by accident, because
  there that index really is a class year. A 29-year-old centre now reads "Age 29".
- Two of hockey's internal calibration tools had been crashing on launch and are running again. Nothing you can
  see, but it means we can check hockey's goal rates and decision balance again.

## What is still waiting

Rounds 153 (weather), 154 and 155 are built and are not published yet, so none of what they changed is live for you
either. This round sits on top of them.
